import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';
import {
  LOGIN_WINDOW_MS,
  MAX_LOGIN_ATTEMPTS,
  MIME_BY_EXT,
  SAFE_UPLOAD_FILENAME_RE,
  SESSION_TTL_MS,
  constantTimeStringEqual,
  createDefaultListing,
  getEnvAdminPassword,
  hashPasswordScrypt,
  isValidStoredCredential,
  sanitizeListingPayload,
  validateImageDataUrl,
  validateVideoBuffer,
  type ProductConfig,
  type StoredAdminCredential,
} from './server/listing-core.ts';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const ROOT_DIR = process.cwd();
const DATA_DIR = path.resolve(ROOT_DIR, 'server-data');
const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');
const LISTING_FILE = path.resolve(DATA_DIR, 'listing.json');
const ADMIN_AUTH_FILE = path.resolve(DATA_DIR, 'admin-auth.json');

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

interface AdminSession {
  expiresAt: number;
}

const activeSessions = new Map<string, AdminSession>();

// Basic in-memory login attempt throttling per IP
const loginAttempts = new Map<string, { count: number; resetAt: number }>();

function readStoredListing(): ProductConfig {
  const defaults = createDefaultListing();
  try {
    if (!fs.existsSync(LISTING_FILE)) {
      return defaults;
    }
    const raw = fs.readFileSync(LISTING_FILE, 'utf8');
    const parsed = JSON.parse(raw) as unknown;
    const sanitized = sanitizeListingPayload(parsed);
    if (!sanitized.data) {
      return defaults;
    }
    return sanitized.data;
  } catch {
    return defaults;
  }
}

function writeStoredListing(config: ProductConfig): void {
  const tmpPath = `${LISTING_FILE}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(config, null, 2), { encoding: 'utf8', mode: 0o600 });
  fs.renameSync(tmpPath, LISTING_FILE);
}

function readClaimedAdminCredential(): StoredAdminCredential | null {
  try {
    if (!fs.existsSync(ADMIN_AUTH_FILE)) return null;
    const parsed = JSON.parse(fs.readFileSync(ADMIN_AUTH_FILE, 'utf8')) as unknown;
    if (!isValidStoredCredential(parsed)) return null;
    return {
      salt: parsed.salt,
      hash: parsed.hash,
      claimedAt: typeof parsed.claimedAt === 'string' ? parsed.claimedAt : new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

function getAdminAuthMode(): 'env' | 'claimed' | 'unclaimed' {
  if (getEnvAdminPassword()) return 'env';
  if (readClaimedAdminCredential()) return 'claimed';
  return 'unclaimed';
}

async function verifyAdminPassword(candidate: string): Promise<boolean> {
  const envPass = getEnvAdminPassword();
  if (envPass) {
    // Configured process.env ADMIN_PASSWORD always overrides any claimed fallback hash
    return constantTimeStringEqual(candidate, envPass);
  }
  const claimed = readClaimedAdminCredential();
  if (!claimed) return false;
  const derivedHex = await hashPasswordScrypt(candidate, claimed.salt);
  const expectedBuf = Buffer.from(claimed.hash, 'hex');
  const candidateBuf = Buffer.from(derivedHex, 'hex');
  if (expectedBuf.length !== candidateBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, candidateBuf);
}

function pruneExpiredSessions(): void {
  const now = Date.now();
  for (const [token, session] of activeSessions.entries()) {
    if (session.expiresAt <= now) {
      activeSessions.delete(token);
    }
  }
}

function createAdminSession(): { token: string; expiresAt: number } {
  pruneExpiredSessions();
  const token = crypto.randomBytes(32).toString('hex');
  const expiresAt = Date.now() + SESSION_TTL_MS;
  activeSessions.set(token, { expiresAt });
  return { token, expiresAt };
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice('Bearer '.length).trim();
  return /^[a-f0-9]{64}$/.test(token) ? token : null;
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  pruneExpiredSessions();
  const token = extractBearerToken(req);
  if (!token) {
    res.status(401).json({ error: 'Owner authentication is required.' });
    return;
  }
  const session = activeSessions.get(token);
  if (!session || session.expiresAt <= Date.now()) {
    activeSessions.delete(token);
    res.status(401).json({ error: 'Your owner session has expired. Please sign in again.' });
    return;
  }
  next();
}

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = loginAttempts.get(ip);
  if (!entry || entry.resetAt <= now) {
    loginAttempts.set(ip, { count: 1, resetAt: now + LOGIN_WINDOW_MS });
    return true;
  }
  if (entry.count >= MAX_LOGIN_ATTEMPTS) {
    return false;
  }
  entry.count += 1;
  return true;
}

function resetRateLimit(ip: string): void {
  loginAttempts.delete(ip);
}

// Owner-only binary video upload MUST be registered before express.json()
// Supports MP4, WebM, and QuickTime MOV sample clips up to 35 MB with magic-byte validation
app.post(
  '/api/admin/upload-video',
  requireAdmin,
  express.raw({
    type: ['video/mp4', 'video/webm', 'video/quicktime'],
    limit: '35mb',
  }),
  (req: Request, res: Response) => {
    const contentType = req.headers['content-type'] || '';
    const buffer = req.body;

    const validated = validateVideoBuffer(buffer, contentType, 35 * 1024 * 1024);
    if (!validated.ext) {
      res.status(400).json({ error: validated.error || 'Invalid sample video.' });
      return;
    }

    const filename = `${crypto.randomBytes(16).toString('hex')}.${validated.ext}`;
    const destination = path.resolve(UPLOADS_DIR, filename);

    if (!destination.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(403).json({ error: 'Invalid upload destination.' });
      return;
    }

    try {
      fs.writeFileSync(destination, buffer, { mode: 0o600 });
      res.status(201).json({ url: `/uploads/${filename}` });
    } catch {
      res.status(500).json({ error: 'Unable to store uploaded sample video.' });
    }
  }
);

app.use(express.json({ limit: '6mb' }));

// Public storefront listing endpoint (read-only)
app.get('/api/product', (_req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store');
  res.json(readStoredListing());
});

// Safe read-only server-uploaded image & video serving (strict filename + path confinement)
app.get('/uploads/:filename', (req: Request, res: Response) => {
  const filename = typeof req.params.filename === 'string' ? req.params.filename : '';
  if (!SAFE_UPLOAD_FILENAME_RE.test(filename)) {
    res.status(404).end();
    return;
  }

  const resolved = path.resolve(UPLOADS_DIR, filename);
  if (!resolved.startsWith(UPLOADS_DIR + path.sep)) {
    res.status(403).end();
    return;
  }

  if (!fs.existsSync(resolved)) {
    res.status(404).end();
    return;
  }

  const ext = path.extname(filename).toLowerCase();
  const mimeType = MIME_BY_EXT[ext] || 'application/octet-stream';

  res.setHeader('Content-Type', mimeType);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  res.sendFile(resolved);
});

// Admin auth status (only reports mode: 'env' | 'claimed' | 'unclaimed')
app.get('/api/admin/status', (_req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store');
  res.json({ mode: getAdminAuthMode() });
});

// One-time owner password claim (only active if ADMIN_PASSWORD env is unset and no hash exists yet)
app.post('/api/admin/claim', async (req: Request, res: Response) => {
  if (getAdminAuthMode() !== 'unclaimed') {
    res.status(403).json({
      error: 'Owner access has already been configured. Please sign in with your owner password.',
    });
    return;
  }

  const body = req.body as { password?: unknown; confirmPassword?: unknown };
  const password = typeof body.password === 'string' ? body.password : '';
  const confirmPassword = typeof body.confirmPassword === 'string' ? body.confirmPassword : '';

  if (password.length < 8 || password.length > 128) {
    res.status(400).json({ error: 'Choose an owner password between 8 and 128 characters.' });
    return;
  }
  if (confirmPassword && password !== confirmPassword) {
    res.status(400).json({ error: 'Passwords do not match.' });
    return;
  }

  try {
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = await hashPasswordScrypt(password, salt);
    const payload: StoredAdminCredential = {
      salt,
      hash,
      claimedAt: new Date().toISOString(),
    };

    // Atomic create ('wx') so concurrent requests cannot overwrite an already-claimed owner hash
    fs.writeFileSync(ADMIN_AUTH_FILE, JSON.stringify(payload, null, 2), {
      encoding: 'utf8',
      mode: 0o600,
      flag: 'wx',
    });

    const session = createAdminSession();
    res.status(201).json({
      token: session.token,
      expiresAt: session.expiresAt,
      mode: 'claimed',
    });
  } catch (err) {
    const code = (err as NodeJS.ErrnoException)?.code;
    if (code === 'EEXIST') {
      res.status(403).json({
        error: 'Owner access has already been claimed. Please sign in.',
      });
      return;
    }
    res.status(500).json({ error: 'Unable to save owner credentials.' });
  }
});

// Owner sign-in
app.post('/api/admin/login', async (req: Request, res: Response) => {
  const mode = getAdminAuthMode();
  if (mode === 'unclaimed') {
    res.status(409).json({
      error: 'Owner password has not been set up yet. Complete first-time owner setup first.',
    });
    return;
  }

  const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
  if (!checkRateLimit(clientIp)) {
    res.status(429).json({
      error: 'Too many sign-in attempts. Please wait 15 minutes and try again.',
    });
    return;
  }

  const body = req.body as { password?: unknown };
  const password = typeof body.password === 'string' ? body.password : '';
  if (!password || password.length > 128) {
    res.status(400).json({ error: 'Enter your owner password.' });
    return;
  }

  try {
    const ok = await verifyAdminPassword(password);
    if (!ok) {
      res.status(401).json({ error: 'Incorrect owner password.' });
      return;
    }
    resetRateLimit(clientIp);
    const session = createAdminSession();
    res.json({
      token: session.token,
      expiresAt: session.expiresAt,
      mode,
    });
  } catch {
    res.status(500).json({ error: 'Authentication verification failed.' });
  }
});

// Owner sign-out
app.post('/api/admin/logout', (req: Request, res: Response) => {
  const token = extractBearerToken(req);
  if (token) {
    activeSessions.delete(token);
  }
  res.json({ ok: true });
});

// Owner-only: update Bluebloom product listing
app.put('/api/admin/product', requireAdmin, (req: Request, res: Response) => {
  const sanitized = sanitizeListingPayload(req.body);
  if (!sanitized.data) {
    res.status(400).json({ error: sanitized.error || 'Invalid product settings.' });
    return;
  }
  try {
    writeStoredListing(sanitized.data);
    res.json(sanitized.data);
  } catch {
    res.status(500).json({ error: 'Unable to save product settings on the server.' });
  }
});

// Owner-only: reset Bluebloom product listing to defaults
app.post('/api/admin/product/reset', requireAdmin, (_req: Request, res: Response) => {
  try {
    const defaults = createDefaultListing();
    writeStoredListing(defaults);
    res.json(defaults);
  } catch {
    res.status(500).json({ error: 'Unable to reset product settings.' });
  }
});

// Owner-only: upload a 1:1 gallery image (PNG/JPEG/WebP only, <= 4MB)
app.post('/api/admin/upload', requireAdmin, (req: Request, res: Response) => {
  const body = req.body as { dataUrl?: unknown };
  const validated = validateImageDataUrl(body.dataUrl, 4 * 1024 * 1024);
  if (!validated.buffer || !validated.ext) {
    res.status(400).json({ error: validated.error || 'Invalid image upload.' });
    return;
  }

  const filename = `${crypto.randomBytes(16).toString('hex')}.${validated.ext}`;
  const destination = path.resolve(UPLOADS_DIR, filename);

  if (!destination.startsWith(UPLOADS_DIR + path.sep)) {
    res.status(403).json({ error: 'Invalid upload destination.' });
    return;
  }

  try {
    fs.writeFileSync(destination, validated.buffer, { mode: 0o600 });
    res.status(201).json({ url: `/uploads/${filename}` });
  } catch {
    res.status(500).json({ error: 'Unable to store uploaded image.' });
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(ROOT_DIR, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Bluebloom storefront server listening on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

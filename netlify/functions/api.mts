import crypto from 'node:crypto';
import type { Config, Context } from '@netlify/functions';
import { getStore } from '@netlify/blobs';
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
} from '../../server/listing-core.ts';

const STORE_NAME = 'bluebloom-store';
const LISTING_KEY = 'public/listing';
const ADMIN_AUTH_KEY = 'private/admin-auth';
const SESSION_SECRET_KEY = 'private/session-secret';

// Netlify Functions request body cap is 6 MB; keep raw media limits safely under cap
const NETLIFY_MAX_IMAGE_BYTES = 4 * 1024 * 1024;
const NETLIFY_MAX_VIDEO_BYTES = 4.5 * 1024 * 1024;

// Per-container login attempt throttling (in addition to constant-time scrypt delay)
const loginAttempts = new Map<string, { count: number; resetAt: number }>();

function getBlobStore() {
  return getStore({ name: STORE_NAME, consistency: 'strong' });
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

function normalizeRoutePath(reqUrl: string): string {
  const pathname = new URL(reqUrl).pathname;
  const stripped = pathname
    .replace(/^\/\.netlify\/functions\/api(?=\/|$)/, '')
    .replace(/\/+$/, '');
  return stripped || '/';
}

function getClientIp(req: Request): string {
  const nfIp = req.headers.get('x-nf-client-connection-ip')?.trim();
  if (nfIp) return nfIp;
  const forwarded = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  return forwarded || 'unknown';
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

async function getSessionSecret(store: ReturnType<typeof getBlobStore>): Promise<string> {
  const envSecret = process.env.ADMIN_SESSION_SECRET?.trim();
  if (envSecret && envSecret.length >= 32) {
    return envSecret;
  }

  const existing = await store.get(SESSION_SECRET_KEY, { type: 'text' });
  if (typeof existing === 'string' && /^[a-f0-9]{64}$/.test(existing.trim())) {
    return existing.trim();
  }

  const generated = crypto.randomBytes(32).toString('hex');
  await store.set(SESSION_SECRET_KEY, generated, { onlyIfNew: true });

  const persisted = await store.get(SESSION_SECRET_KEY, { type: 'text' });
  if (typeof persisted === 'string' && /^[a-f0-9]{64}$/.test(persisted.trim())) {
    return persisted.trim();
  }
  return generated;
}

interface TokenPayload {
  iat: number;
  exp: number;
  jti: string;
}

async function createSignedAdminToken(
  store: ReturnType<typeof getBlobStore>
): Promise<{ token: string; expiresAt: number }> {
  const secret = await getSessionSecret(store);
  const now = Date.now();
  const expiresAt = now + SESSION_TTL_MS;
  const payload: TokenPayload = {
    iat: now,
    exp: expiresAt,
    jti: crypto.randomBytes(16).toString('hex'),
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sigB64 = crypto
    .createHmac('sha256', secret)
    .update(payloadB64)
    .digest('base64url');
  return { token: `${payloadB64}.${sigB64}`, expiresAt };
}

function extractRawBearerToken(req: Request): string | null {
  const header = req.headers.get('authorization');
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice('Bearer '.length).trim();
  return /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(token) ? token : null;
}

async function verifyAdminBearerToken(
  req: Request,
  store: ReturnType<typeof getBlobStore>
): Promise<{ ok: true; jti: string } | { ok: false; error: string }> {
  const token = extractRawBearerToken(req);
  if (!token) {
    return { ok: false, error: 'Owner authentication is required.' };
  }

  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0 || dotIdx === token.length - 1) {
    return { ok: false, error: 'Owner authentication is required.' };
  }

  const payloadB64 = token.slice(0, dotIdx);
  const sigB64 = token.slice(dotIdx + 1);
  const secret = await getSessionSecret(store);
  const expectedSig = crypto
    .createHmac('sha256', secret)
    .update(payloadB64)
    .digest('base64url');

  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  const providedBuf = Buffer.from(sigB64, 'utf8');
  if (
    expectedBuf.length !== providedBuf.length ||
    !crypto.timingSafeEqual(expectedBuf, providedBuf)
  ) {
    return { ok: false, error: 'Invalid owner session. Please sign in again.' };
  }

  let parsed: Partial<TokenPayload>;
  try {
    parsed = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8')) as Partial<TokenPayload>;
  } catch {
    return { ok: false, error: 'Invalid owner session. Please sign in again.' };
  }

  if (
    typeof parsed.exp !== 'number' ||
    typeof parsed.jti !== 'string' ||
    !/^[a-f0-9]{32}$/.test(parsed.jti) ||
    parsed.exp <= Date.now()
  ) {
    return { ok: false, error: 'Your owner session has expired. Please sign in again.' };
  }

  const revoked = await store.get(`private/revoked/${parsed.jti}`, { type: 'text' });
  if (revoked) {
    return { ok: false, error: 'Your owner session has ended. Please sign in again.' };
  }

  return { ok: true, jti: parsed.jti };
}

async function readClaimedAdminCredential(
  store: ReturnType<typeof getBlobStore>
): Promise<StoredAdminCredential | null> {
  try {
    const raw = await store.get(ADMIN_AUTH_KEY, { type: 'json' });
    if (!isValidStoredCredential(raw)) return null;
    return {
      salt: raw.salt,
      hash: raw.hash,
      claimedAt: typeof raw.claimedAt === 'string' ? raw.claimedAt : new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

async function getAdminAuthMode(
  store: ReturnType<typeof getBlobStore>
): Promise<'env' | 'claimed' | 'unclaimed'> {
  if (getEnvAdminPassword()) return 'env';
  const claimed = await readClaimedAdminCredential(store);
  if (claimed) return 'claimed';
  return 'unclaimed';
}

async function verifyAdminPassword(
  candidate: string,
  store: ReturnType<typeof getBlobStore>
): Promise<boolean> {
  const envPass = getEnvAdminPassword();
  if (envPass) {
    return constantTimeStringEqual(candidate, envPass);
  }
  const claimed = await readClaimedAdminCredential(store);
  if (!claimed) return false;
  const derivedHex = await hashPasswordScrypt(candidate, claimed.salt);
  const expectedBuf = Buffer.from(claimed.hash, 'hex');
  const candidateBuf = Buffer.from(derivedHex, 'hex');
  if (expectedBuf.length !== candidateBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, candidateBuf);
}

async function readStoredListing(store: ReturnType<typeof getBlobStore>): Promise<ProductConfig> {
  const defaults = createDefaultListing();
  try {
    const raw = await store.get(LISTING_KEY, { type: 'json' });
    if (!raw) return defaults;
    const sanitized = sanitizeListingPayload(raw);
    return sanitized.data ?? defaults;
  } catch {
    return defaults;
  }
}

async function handleGetUpload(
  req: Request,
  filename: string,
  store: ReturnType<typeof getBlobStore>
): Promise<Response> {
  if (!SAFE_UPLOAD_FILENAME_RE.test(filename)) {
    return new Response(null, { status: 404 });
  }

  const arrayBuffer = await store.get(`uploads/${filename}`, { type: 'arrayBuffer' });
  if (!arrayBuffer) {
    return new Response(null, { status: 404 });
  }

  const ext = filename.slice(filename.lastIndexOf('.')).toLowerCase();
  const mimeType = MIME_BY_EXT[ext] || 'application/octet-stream';
  const totalSize = arrayBuffer.byteLength;
  const rangeHeader = req.headers.get('range');

  const baseHeaders: Record<string, string> = {
    'Content-Type': mimeType,
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': 'public, max-age=31536000, immutable',
    'Accept-Ranges': 'bytes',
  };

  // Support HTTP byte-range requests so <video> streams smoothly on iOS Safari & Chrome
  if (rangeHeader && /^bytes=\d*-\d*$/.test(rangeHeader.trim())) {
    const [, startStr, endStr] = /^bytes=(\d*)-(\d*)$/.exec(rangeHeader.trim()) || [];
    const start = startStr ? Number.parseInt(startStr, 10) : 0;
    const end = endStr ? Math.min(Number.parseInt(endStr, 10), totalSize - 1) : totalSize - 1;

    if (
      !Number.isFinite(start) ||
      !Number.isFinite(end) ||
      start < 0 ||
      start > end ||
      start >= totalSize
    ) {
      return new Response(null, {
        status: 416,
        headers: { 'Content-Range': `bytes */${totalSize}` },
      });
    }

    const chunk = arrayBuffer.slice(start, end + 1);
    return new Response(chunk, {
      status: 206,
      headers: {
        ...baseHeaders,
        'Content-Range': `bytes ${start}-${end}/${totalSize}`,
        'Content-Length': String(chunk.byteLength),
      },
    });
  }

  return new Response(arrayBuffer, {
    status: 200,
    headers: {
      ...baseHeaders,
      'Content-Length': String(totalSize),
    },
  });
}

export default async function handler(req: Request, _context: Context): Promise<Response> {
  const routePath = normalizeRoutePath(req.url);
  const method = req.method.toUpperCase();
  const store = getBlobStore();

  try {
    // 1. Public read-only uploaded media serving
    if (method === 'GET' && routePath.startsWith('/uploads/')) {
      const filename = routePath.slice('/uploads/'.length);
      return await handleGetUpload(req, filename, store);
    }

    // 2. Public read-only product listing
    if (method === 'GET' && routePath === '/api/product') {
      const listing = await readStoredListing(store);
      return jsonResponse(listing, 200);
    }

    // 3. Admin auth mode status
    if (method === 'GET' && routePath === '/api/admin/status') {
      const mode = await getAdminAuthMode(store);
      return jsonResponse({ mode }, 200);
    }

    // 4. First-run one-time owner password claim
    if (method === 'POST' && routePath === '/api/admin/claim') {
      const mode = await getAdminAuthMode(store);
      if (mode !== 'unclaimed') {
        return jsonResponse(
          {
            error:
              'Owner access has already been configured. Please sign in with your owner password.',
          },
          403
        );
      }

      let body: { password?: unknown; confirmPassword?: unknown };
      try {
        body = (await req.json()) as { password?: unknown; confirmPassword?: unknown };
      } catch {
        return jsonResponse({ error: 'Invalid request body.' }, 400);
      }

      const password = typeof body.password === 'string' ? body.password : '';
      const confirmPassword = typeof body.confirmPassword === 'string' ? body.confirmPassword : '';

      if (password.length < 8 || password.length > 128) {
        return jsonResponse(
          { error: 'Choose an owner password between 8 and 128 characters.' },
          400
        );
      }
      if (confirmPassword && password !== confirmPassword) {
        return jsonResponse({ error: 'Passwords do not match.' }, 400);
      }

      const salt = crypto.randomBytes(16).toString('hex');
      const hash = await hashPasswordScrypt(password, salt);
      const payload: StoredAdminCredential = {
        salt,
        hash,
        claimedAt: new Date().toISOString(),
      };

      const writeResult = await store.setJSON(ADMIN_AUTH_KEY, payload, { onlyIfNew: true });
      if (!writeResult.modified) {
        return jsonResponse(
          { error: 'Owner access has already been claimed. Please sign in.' },
          403
        );
      }

      const session = await createSignedAdminToken(store);
      return jsonResponse(
        {
          token: session.token,
          expiresAt: session.expiresAt,
          mode: 'claimed',
        },
        201
      );
    }

    // 5. Owner sign-in
    if (method === 'POST' && routePath === '/api/admin/login') {
      const mode = await getAdminAuthMode(store);
      if (mode === 'unclaimed') {
        return jsonResponse(
          {
            error:
              'Owner password has not been set up yet. Complete first-time owner setup first.',
          },
          409
        );
      }

      const clientIp = getClientIp(req);
      if (!checkRateLimit(clientIp)) {
        return jsonResponse(
          { error: 'Too many sign-in attempts. Please wait 15 minutes and try again.' },
          429
        );
      }

      let body: { password?: unknown };
      try {
        body = (await req.json()) as { password?: unknown };
      } catch {
        return jsonResponse({ error: 'Invalid request body.' }, 400);
      }

      const password = typeof body.password === 'string' ? body.password : '';
      if (!password || password.length > 128) {
        return jsonResponse({ error: 'Enter your owner password.' }, 400);
      }

      const ok = await verifyAdminPassword(password, store);
      if (!ok) {
        return jsonResponse({ error: 'Incorrect owner password.' }, 401);
      }

      resetRateLimit(clientIp);
      const session = await createSignedAdminToken(store);
      return jsonResponse(
        {
          token: session.token,
          expiresAt: session.expiresAt,
          mode,
        },
        200
      );
    }

    // 6. Owner sign-out (revokes token jti)
    if (method === 'POST' && routePath === '/api/admin/logout') {
      const auth = await verifyAdminBearerToken(req, store);
      if (auth.ok) {
        await store.set(`private/revoked/${auth.jti}`, '1');
      }
      return jsonResponse({ ok: true }, 200);
    }

    // 7. Protected owner mutations
    if (method === 'PUT' && routePath === '/api/admin/product') {
      const auth = await verifyAdminBearerToken(req, store);
      if (!auth.ok) {
        return jsonResponse({ error: auth.error }, 401);
      }

      let body: unknown;
      try {
        body = await req.json();
      } catch {
        return jsonResponse({ error: 'Invalid listing payload.' }, 400);
      }

      const sanitized = sanitizeListingPayload(body);
      if (!sanitized.data) {
        return jsonResponse({ error: sanitized.error || 'Invalid product settings.' }, 400);
      }

      await store.setJSON(LISTING_KEY, sanitized.data);
      return jsonResponse(sanitized.data, 200);
    }

    if (method === 'POST' && routePath === '/api/admin/product/reset') {
      const auth = await verifyAdminBearerToken(req, store);
      if (!auth.ok) {
        return jsonResponse({ error: auth.error }, 401);
      }

      const defaults = createDefaultListing();
      await store.setJSON(LISTING_KEY, defaults);
      return jsonResponse(defaults, 200);
    }

    if (method === 'POST' && routePath === '/api/admin/upload') {
      const auth = await verifyAdminBearerToken(req, store);
      if (!auth.ok) {
        return jsonResponse({ error: auth.error }, 401);
      }

      let body: { dataUrl?: unknown };
      try {
        body = (await req.json()) as { dataUrl?: unknown };
      } catch {
        return jsonResponse({ error: 'Invalid upload payload.' }, 400);
      }

      const validated = validateImageDataUrl(body.dataUrl, NETLIFY_MAX_IMAGE_BYTES);
      if (!validated.buffer || !validated.ext) {
        return jsonResponse({ error: validated.error || 'Invalid image file.' }, 400);
      }

      const filename = `${crypto.randomBytes(16).toString('hex')}.${validated.ext}`;
      const arrayBuf = validated.buffer.buffer.slice(
        validated.buffer.byteOffset,
        validated.buffer.byteOffset + validated.buffer.byteLength
      ) as ArrayBuffer;
      await store.set(`uploads/${filename}`, arrayBuf);

      return jsonResponse({ url: `/uploads/${filename}` }, 201);
    }

    if (method === 'POST' && routePath === '/api/admin/upload-video') {
      const auth = await verifyAdminBearerToken(req, store);
      if (!auth.ok) {
        return jsonResponse({ error: auth.error }, 401);
      }

      const rawArrayBuffer = await req.arrayBuffer();
      const buffer = Buffer.from(rawArrayBuffer);
      const contentType = req.headers.get('content-type') || '';

      const validated = validateVideoBuffer(
        buffer,
        contentType,
        NETLIFY_MAX_VIDEO_BYTES,
        'On Netlify, direct video uploads support clips up to 4.5 MB. For larger videos, paste a direct https:// MP4 video URL in the Sample Video field.'
      );
      if (!validated.ext) {
        return jsonResponse({ error: validated.error || 'Invalid video file.' }, 400);
      }

      const filename = `${crypto.randomBytes(16).toString('hex')}.${validated.ext}`;
      await store.set(`uploads/${filename}`, rawArrayBuffer);

      return jsonResponse({ url: `/uploads/${filename}` }, 201);
    }

    return jsonResponse({ error: 'Not found.' }, 404);
  } catch (err) {
    console.error('Netlify API error:', err);
    return jsonResponse(
      { error: 'Unable to complete request on the storefront backend.' },
      500
    );
  }
}

export const config: Config = {
  path: ['/api/*', '/uploads/*'],
};

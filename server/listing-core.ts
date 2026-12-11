import crypto from 'node:crypto';

export interface GallerySlide {
  id: string;
  mediaType?: 'image' | 'video';
  src: string;
  poster?: string;
  alt: string;
  label: string;
  caption: string;
  isIllustrativeMockup?: boolean;
}

export interface ProductConfig {
  brandName: string;
  brandLogoUrl: string;
  contactEmail: string;
  title: string;
  shortDescription: string;
  superProfileUrl: string;
  sellingPrice: number | null;
  originalPrice: number | null;
  currency: string;
  salesPopupEnabled: boolean;
  salesPopupIntervalSeconds: number;
  gallery: GallerySlide[];
}

export interface StoredAdminCredential {
  salt: string;
  hash: string;
  claimedAt: string;
}

export const ALLOWED_CURRENCIES = new Set(['USD', 'INR', 'EUR', 'GBP', 'CAD', 'AUD']);
export const SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours
export const MAX_LOGIN_ATTEMPTS = 12;
export const LOGIN_WINDOW_MS = 15 * 60 * 1000;
export const SAFE_UPLOAD_FILENAME_RE = /^[a-f0-9]{32}\.(png|jpg|webp|mp4|webm|mov)$/;

export const MIME_BY_EXT: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.mov': 'video/quicktime',
};

export function validateHttpUrl(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 2048) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

export function validateMediaSrc(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 2048) return null;
  if (/^\/(mockups|uploads)\/[a-zA-Z0-9._-]+$/.test(trimmed)) {
    return trimmed;
  }
  return validateHttpUrl(trimmed);
}

export function getDefaultSuperProfileUrl(): string {
  const fromEnv =
    process.env.SUPERPROFILE_CHECKOUT_URL?.trim() ||
    process.env.VITE_SUPERPROFILE_CHECKOUT_URL?.trim() ||
    '';
  return validateHttpUrl(fromEnv) ?? '';
}

export function createDefaultListing(): ProductConfig {
  return {
    brandName: 'Bluebloom',
    brandLogoUrl: '',
    contactEmail: 'support@bluebloom.online',
    title:
      '1500+ Romance Short Drama Videos Bundle | 15+ Mini Series, Vertical Episodes for TikTok, Instagram Reels & YouTube Shorts | PLR + MRR',
    shortDescription: '',
    superProfileUrl: getDefaultSuperProfileUrl(),
    sellingPrice: null,
    originalPrice: null,
    currency: 'USD',
    salesPopupEnabled: true,
    salesPopupIntervalSeconds: 25,
    gallery: [
      {
        id: 'bluebloom-bundle-cover',
        mediaType: 'image',
        src: '/mockups/buildup-01-bundle.svg',
        alt: 'Bluebloom 1500+ Romance Short Drama Videos Bundle illustrative branded product mockup',
        label: 'Bundle Overview',
        caption:
          'Illustrative Bluebloom branded mockup — 1,500+ Romance Short Drama Videos Bundle (9:16 Vertical, PLR + MRR).',
        isIllustrativeMockup: true,
      },
      {
        id: 'bluebloom-whats-included',
        mediaType: 'image',
        src: '/mockups/buildup-02-whats-included.svg',
        alt: 'Illustrative Bluebloom graphic summarizing 1,500+ episodes across 15+ mini-series and PLR + MRR rights',
        label: "What's Included",
        caption:
          'Illustrative overview of 1,500+ individual episodes across 15+ romance mini-series (approx. 52–100 episodes per series).',
        isIllustrativeMockup: true,
      },
      {
        id: 'bluebloom-sample-video',
        mediaType: 'video',
        src: '',
        poster: '/mockups/buildup-03-platforms.svg',
        alt: 'Bluebloom vertical 9:16 romance short drama sample video preview',
        label: 'Sample Video',
        caption:
          'Watch a sample vertical 9:16 romance short drama episode from the Bluebloom bundle.',
        isIllustrativeMockup: false,
      },
      {
        id: 'bluebloom-customization',
        mediaType: 'image',
        src: '/mockups/buildup-04-customization.svg',
        alt: 'Illustrative Bluebloom creative customization diagram showing intros, captions, logos, transitions, and voiceovers',
        label: 'Make It Your Own',
        caption:
          'Illustrative workflow graphic showing custom intros, captions, logos, edits, and voiceovers where permitted.',
        isIllustrativeMockup: true,
      },
      {
        id: 'bluebloom-license-delivery',
        mediaType: 'image',
        src: '/mockups/buildup-05-license-delivery.svg',
        alt: 'Illustrative Bluebloom PLR + MRR license overview and instant digital access delivery card',
        label: 'PLR + MRR & Access',
        caption:
          'Illustrative overview of PLR + MRR license scope and instant digital collection link delivery.',
        isIllustrativeMockup: true,
      },
      {
        id: 'bluebloom-how-to-access',
        mediaType: 'image',
        src: '/mockups/buildup-06-how-to-access.svg',
        alt: 'Illustrative Bluebloom 6-step guide explaining how to access and download the collection',
        label: '6-Step Access',
        caption:
          'Illustrative 6-step overview from confirmed checkout to downloading your selected folders.',
        isIllustrativeMockup: true,
      },
    ],
  };
}

export function sanitizeListingPayload(raw: unknown): { data?: ProductConfig; error?: string } {
  if (!raw || typeof raw !== 'object') {
    return { error: 'Invalid listing payload.' };
  }
  const input = raw as Record<string, unknown>;
  const defaults = createDefaultListing();

  let brandName = defaults.brandName;
  if (input.brandName !== undefined) {
    const trimmedBrand = typeof input.brandName === 'string' ? input.brandName.trim() : '';
    if (!trimmedBrand || trimmedBrand.length > 60) {
      return { error: 'Brand name is required and must be 60 characters or fewer.' };
    }
    brandName = trimmedBrand;
  }

  let brandLogoUrl = '';
  if (typeof input.brandLogoUrl === 'string' && input.brandLogoUrl.trim() !== '') {
    const validLogo = validateMediaSrc(input.brandLogoUrl);
    if (!validLogo) {
      return {
        error: 'Brand logo must be an uploaded image or a valid https:// image URL.',
      };
    }
    brandLogoUrl = validLogo;
  }

  let contactEmail = defaults.contactEmail;
  if (input.contactEmail !== undefined) {
    const trimmedEmail = typeof input.contactEmail === 'string' ? input.contactEmail.trim() : '';
    if (
      !trimmedEmail ||
      trimmedEmail.length > 120 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)
    ) {
      return { error: 'Please enter a valid support email address.' };
    }
    contactEmail = trimmedEmail;
  }

  const title = typeof input.title === 'string' ? input.title.trim() : '';
  if (!title || title.length > 240) {
    return { error: 'Product title is required and must be 240 characters or fewer.' };
  }

  let superProfileUrl = '';
  if (typeof input.superProfileUrl === 'string' && input.superProfileUrl.trim() !== '') {
    const valid = validateHttpUrl(input.superProfileUrl);
    if (!valid) {
      return {
        error: 'SuperProfile checkout URL must be a valid https:// or http:// link.',
      };
    }
    superProfileUrl = valid;
  }

  let sellingPrice: number | null = null;
  if (
    input.sellingPrice !== null &&
    input.sellingPrice !== undefined &&
    input.sellingPrice !== ''
  ) {
    const num = Number(input.sellingPrice);
    if (!Number.isFinite(num) || num <= 0 || num > 1_000_000) {
      return { error: 'Selling price must be a positive number.' };
    }
    sellingPrice = Math.round(num * 100) / 100;
  }

  let originalPrice: number | null = null;
  if (
    input.originalPrice !== null &&
    input.originalPrice !== undefined &&
    input.originalPrice !== ''
  ) {
    const num = Number(input.originalPrice);
    if (!Number.isFinite(num) || num <= 0 || num > 1_000_000) {
      return { error: 'Original price must be a positive number.' };
    }
    originalPrice = Math.round(num * 100) / 100;
  }

  if (sellingPrice !== null && originalPrice !== null && originalPrice <= sellingPrice) {
    return { error: 'Original price must be greater than the selling price.' };
  }

  const rawCurrency =
    typeof input.currency === 'string' ? input.currency.trim().toUpperCase() : 'USD';
  const currency = ALLOWED_CURRENCIES.has(rawCurrency) ? rawCurrency : 'USD';

  const salesPopupEnabled =
    typeof input.salesPopupEnabled === 'boolean'
      ? input.salesPopupEnabled
      : defaults.salesPopupEnabled;

  let salesPopupIntervalSeconds = defaults.salesPopupIntervalSeconds;
  if (input.salesPopupIntervalSeconds !== undefined && input.salesPopupIntervalSeconds !== null) {
    const parsedInterval = Math.round(Number(input.salesPopupIntervalSeconds));
    if (!Number.isFinite(parsedInterval) || parsedInterval < 10 || parsedInterval > 300) {
      return {
        error: 'Popup interval must be between 10 seconds and 5 minutes (300 seconds).',
      };
    }
    salesPopupIntervalSeconds = parsedInterval;
  }

  let gallery: GallerySlide[] = defaults.gallery;
  if (Array.isArray(input.gallery)) {
    if (input.gallery.length === 0 || input.gallery.length > 8) {
      return { error: 'Gallery must contain between 1 and 8 items.' };
    }
    const sanitizedSlides: GallerySlide[] = [];
    for (let i = 0; i < input.gallery.length; i += 1) {
      const slide = input.gallery[i] as Record<string, unknown> | null;
      if (!slide || typeof slide !== 'object') {
        return { error: `Gallery item #${i + 1} is invalid.` };
      }

      const mediaType: 'image' | 'video' = slide.mediaType === 'video' ? 'video' : 'image';

      let validSrc = '';
      const rawSrc = typeof slide.src === 'string' ? slide.src.trim() : '';
      if (mediaType === 'video') {
        if (rawSrc !== '') {
          const checked = validateMediaSrc(rawSrc);
          if (!checked) {
            return {
              error: `Gallery video #${i + 1} must use an uploaded video or valid https:// video URL.`,
            };
          }
          validSrc = checked;
        }
      } else {
        const checked = validateMediaSrc(rawSrc);
        if (!checked) {
          return {
            error: `Gallery image #${i + 1} must use an uploaded image or valid https:// image URL.`,
          };
        }
        validSrc = checked;
      }

      let poster: string | undefined;
      if (typeof slide.poster === 'string' && slide.poster.trim() !== '') {
        const validPoster = validateMediaSrc(slide.poster);
        if (!validPoster) {
          return {
            error: `Gallery poster #${i + 1} must use an uploaded image or valid https:// image URL.`,
          };
        }
        poster = validPoster;
      } else if (mediaType === 'video') {
        poster = '/mockups/buildup-03-platforms.svg';
      }

      const label =
        typeof slide.label === 'string' && slide.label.trim()
          ? slide.label.trim().slice(0, 80)
          : mediaType === 'video'
            ? 'Sample Video'
            : `Slide ${i + 1}`;
      const caption =
        typeof slide.caption === 'string' ? slide.caption.trim().slice(0, 220) : '';
      const alt =
        typeof slide.alt === 'string' && slide.alt.trim()
          ? slide.alt.trim().slice(0, 220)
          : `${brandName} — ${label}`;
      const id =
        typeof slide.id === 'string' && /^[a-zA-Z0-9_-]{1,64}$/.test(slide.id)
          ? slide.id
          : `bluebloom-slide-${i + 1}`;

      sanitizedSlides.push({
        id,
        mediaType,
        src: validSrc,
        ...(poster ? { poster } : {}),
        label,
        caption,
        alt,
        isIllustrativeMockup: mediaType === 'image' && validSrc.startsWith('/mockups/'),
      });
    }
    gallery = sanitizedSlides;
  }

  return {
    data: {
      brandName,
      brandLogoUrl,
      contactEmail,
      title,
      shortDescription: '',
      superProfileUrl,
      sellingPrice,
      originalPrice,
      currency,
      salesPopupEnabled,
      salesPopupIntervalSeconds,
      gallery,
    },
  };
}

export function getEnvAdminPassword(): string | null {
  const value = process.env.ADMIN_PASSWORD?.trim();
  return value && value.length > 0 ? value : null;
}

export function hashPasswordScrypt(password: string, saltHex: string): Promise<string> {
  return new Promise((resolve, reject) => {
    crypto.scrypt(password, saltHex, 64, (err, derivedKey) => {
      if (err) {
        reject(err);
        return;
      }
      resolve(derivedKey.toString('hex'));
    });
  });
}

export function constantTimeStringEqual(a: string, b: string): boolean {
  const digestA = crypto.createHash('sha256').update(a).digest();
  const digestB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(digestA, digestB);
}

export function isValidStoredCredential(value: unknown): value is StoredAdminCredential {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Partial<StoredAdminCredential>;
  return (
    typeof candidate.salt === 'string' &&
    typeof candidate.hash === 'string' &&
    /^[a-f0-9]{32}$/.test(candidate.salt) &&
    /^[a-f0-9]{128}$/.test(candidate.hash)
  );
}

export function validateImageDataUrl(
  dataUrl: unknown,
  maxBytes = 4 * 1024 * 1024
): { buffer?: Buffer; ext?: 'png' | 'jpg' | 'webp'; mimeType?: string; error?: string } {
  if (typeof dataUrl !== 'string') {
    return { error: 'Image file data is required.' };
  }

  const match = /^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
  if (!match) {
    return { error: 'Only PNG, JPG, and WebP images are supported.' };
  }

  const mimeSubtype = match[1];
  const base64Body = match[2];
  const buffer = Buffer.from(base64Body, 'base64');

  if (buffer.length === 0 || buffer.length > maxBytes) {
    const mb = Math.round((maxBytes / (1024 * 1024)) * 10) / 10;
    return { error: `Uploaded image must be smaller than ${mb} MB.` };
  }

  const isPng =
    mimeSubtype === 'png' &&
    buffer.length >= 8 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47;
  const isJpeg =
    mimeSubtype === 'jpeg' &&
    buffer.length >= 3 &&
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff;
  const isWebp =
    mimeSubtype === 'webp' &&
    buffer.length >= 12 &&
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP';

  if (!isPng && !isJpeg && !isWebp) {
    return { error: 'Uploaded file does not match a valid PNG, JPG, or WebP image.' };
  }

  const ext = mimeSubtype === 'png' ? 'png' : mimeSubtype === 'webp' ? 'webp' : 'jpg';
  const mimeType =
    ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : 'image/jpeg';

  return { buffer, ext, mimeType };
}

export function validateVideoBuffer(
  buffer: Buffer,
  rawContentType: string,
  maxBytes: number,
  oversizeError?: string
): { ext?: 'mp4' | 'webm' | 'mov'; mimeType?: string; error?: string } {
  const contentType = rawContentType.split(';')[0].trim().toLowerCase();

  if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
    return { error: 'Video file data is required (MP4, WebM, or MOV).' };
  }

  if (buffer.length > maxBytes) {
    const mb = Math.round((maxBytes / (1024 * 1024)) * 10) / 10;
    return { error: oversizeError || `Sample video must be ${mb} MB or smaller.` };
  }

  const hasIsoBmffFtyp =
    buffer.length >= 12 && buffer.subarray(4, 8).toString('ascii') === 'ftyp';
  const isWebm =
    contentType === 'video/webm' &&
    buffer.length >= 4 &&
    buffer[0] === 0x1a &&
    buffer[1] === 0x45 &&
    buffer[2] === 0xdf &&
    buffer[3] === 0xa3;
  const isMp4 = contentType === 'video/mp4' && hasIsoBmffFtyp;
  const isMov = contentType === 'video/quicktime' && hasIsoBmffFtyp;

  if (!isMp4 && !isWebm && !isMov) {
    return {
      error: 'Uploaded file does not match a valid MP4, WebM, or MOV video file.',
    };
  }

  const ext = isWebm ? 'webm' : isMov ? 'mov' : 'mp4';
  const mimeType =
    ext === 'webm' ? 'video/webm' : ext === 'mov' ? 'video/quicktime' : 'video/mp4';

  return { ext, mimeType };
}

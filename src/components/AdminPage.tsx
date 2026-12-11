import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  Bell,
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  Film,
  Image as ImageIcon,
  KeyRound,
  Link2,
  Loader2,
  Lock,
  LogOut,
  Play,
  RotateCcw,
  Save,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  BRAND,
  calculateDiscountPercent,
  formatIntervalLabel,
  formatMoney,
  getConciseProductName,
  getSafeSuperProfileUrl,
  type EditableProductConfig,
  type GallerySlide,
} from '../data/product';
import { BluebloomMark } from './Header';
import { SafeImage } from './SafeImage';

type AdminAuthMode = 'loading' | 'unclaimed' | 'claimed' | 'env';

const CURRENCY_OPTIONS = [
  { code: 'USD', label: 'USD ($)' },
  { code: 'INR', label: 'INR (₹)' },
  { code: 'EUR', label: 'EUR (€)' },
  { code: 'GBP', label: 'GBP (£)' },
  { code: 'CAD', label: 'CAD ($)' },
  { code: 'AUD', label: 'AUD ($)' },
];

async function safeParseJson<T>(res: Response): Promise<T | null> {
  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    return null;
  }
  try {
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

interface AdminPageProps {
  config: EditableProductConfig;
  adminToken: string | null;
  onSetAdminToken: (token: string | null) => void;
  onConfigUpdated: (next: EditableProductConfig) => void;
  onNavigateStorefront: () => void;
}

export function AdminPage({
  config,
  adminToken,
  onSetAdminToken,
  onConfigUpdated,
  onNavigateStorefront,
}: AdminPageProps) {
  const [authMode, setAuthMode] = useState<AdminAuthMode>('loading');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Listing & brand editor draft state
  const [brandName, setBrandName] = useState(config.brandName || BRAND.name);
  const [brandLogoUrl, setBrandLogoUrl] = useState(config.brandLogoUrl || '');
  const [contactEmail, setContactEmail] = useState(
    config.contactEmail || BRAND.contactEmail
  );
  const [title, setTitle] = useState(config.title);
  const [superProfileUrl, setSuperProfileUrl] = useState(config.superProfileUrl);
  const [currency, setCurrency] = useState(config.currency);
  const [sellingPriceStr, setSellingPriceStr] = useState(
    config.sellingPrice !== null ? String(config.sellingPrice) : ''
  );
  const [originalPriceStr, setOriginalPriceStr] = useState(
    config.originalPrice !== null ? String(config.originalPrice) : ''
  );
  const [salesPopupEnabled, setSalesPopupEnabled] = useState(
    Boolean(config.salesPopupEnabled)
  );
  const [salesPopupIntervalSeconds, setSalesPopupIntervalSeconds] = useState(
    Math.max(10, Math.min(300, Math.round(config.salesPopupIntervalSeconds || 25)))
  );
  const [gallery, setGallery] = useState<GallerySlide[]>(config.gallery);
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);

  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);

  useEffect(() => {
    setBrandName(config.brandName || BRAND.name);
    setBrandLogoUrl(config.brandLogoUrl || '');
    setContactEmail(config.contactEmail || BRAND.contactEmail);
    setTitle(config.title);
    setSuperProfileUrl(config.superProfileUrl);
    setCurrency(config.currency);
    setSellingPriceStr(config.sellingPrice !== null ? String(config.sellingPrice) : '');
    setOriginalPriceStr(config.originalPrice !== null ? String(config.originalPrice) : '');
    setSalesPopupEnabled(Boolean(config.salesPopupEnabled));
    setSalesPopupIntervalSeconds(
      Math.max(10, Math.min(300, Math.round(config.salesPopupIntervalSeconds || 25)))
    );
    setGallery(config.gallery);
  }, [config]);

  useEffect(() => {
    let active = true;
    fetch('/api/admin/status', { cache: 'no-store' })
      .then(async (res) => {
        const data = await safeParseJson<{ mode?: string }>(res);
        if (!res.ok || !data) {
          throw new Error('non-json');
        }
        return data;
      })
      .then((data) => {
        if (!active) return;
        if (data.mode === 'env' || data.mode === 'claimed' || data.mode === 'unclaimed') {
          setAuthMode(data.mode);
        } else {
          setAuthMode('claimed');
        }
      })
      .catch(() => {
        if (active) {
          setAuthMode('claimed');
          setAuthError(
            'Backend API did not respond. On Netlify, deploy the full Git repository (including netlify.toml and netlify/functions), not just the static dist folder.'
          );
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const handleAuthSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setAuthError(null);

    if (authMode === 'unclaimed') {
      if (password.length < 8) {
        setAuthError('Choose a password with at least 8 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setAuthError('Passwords do not match.');
        return;
      }
    } else if (!password) {
      setAuthError('Enter your owner password.');
      return;
    }

    setAuthLoading(true);
    try {
      const endpoint = authMode === 'unclaimed' ? '/api/admin/claim' : '/api/admin/login';
      const body =
        authMode === 'unclaimed'
          ? { password, confirmPassword }
          : { password };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await safeParseJson<{
        token?: string;
        mode?: 'env' | 'claimed';
        error?: string;
      }>(res);

      if (!res.ok || !data?.token) {
        setAuthError(
          data?.error ||
            'Backend API did not respond with JSON. Make sure you deployed the full repo (with netlify.toml and netlify/functions), not just the dist folder.'
        );
        return;
      }

      onSetAdminToken(data.token);
      if (data.mode) setAuthMode(data.mode);
      setPassword('');
      setConfirmPassword('');
    } catch {
      setAuthError('Network error while connecting to the storefront backend.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    if (adminToken) {
      try {
        await fetch('/api/admin/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${adminToken}` },
        });
      } catch {
        // Ignore network errors on logout
      }
    }
    onSetAdminToken(null);
    setSaveSuccess(null);
    setSaveError(null);
  };

  const handleSlideField = (
    index: number,
    field: 'src' | 'label' | 'poster',
    value: string
  ) => {
    setGallery((prev) =>
      prev.map((slide, i) => (i === index ? { ...slide, [field]: value } : slide))
    );
  };

  const handleToggleSlideType = (index: number, nextType: 'image' | 'video') => {
    setGallery((prev) =>
      prev.map((slide, i) => {
        if (i !== index) return slide;
        if (nextType === 'video') {
          return {
            ...slide,
            mediaType: 'video',
            poster:
              slide.poster ||
              (slide.src && !slide.src.endsWith('.mp4')
                ? slide.src
                : '/mockups/buildup-03-platforms.svg'),
            src: slide.mediaType === 'video' ? slide.src : '',
            label: slide.label === 'Vertical 9:16 Format' ? 'Sample Video' : slide.label,
          };
        }
        return {
          ...slide,
          mediaType: 'image',
          src:
            slide.src && !/\.(mp4|webm|mov)(\?|$)/i.test(slide.src)
              ? slide.src
              : slide.poster || '/mockups/buildup-03-platforms.svg',
        };
      })
    );
  };

  const uploadImageFile = async (
    file: File,
    busyKey: string,
    onSuccess: (url: string) => void,
    successMessage: string
  ) => {
    if (!adminToken) return;
    setSaveError(null);
    setSaveSuccess(null);

    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      setSaveError('Please upload a PNG, JPG, or WebP image.');
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setSaveError('Image file must be smaller than 4 MB.');
      return;
    }

    setUploadingKey(busyKey);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === 'string') resolve(reader.result);
          else reject(new Error('Could not read file'));
        };
        reader.onerror = () => reject(new Error('Could not read file'));
        reader.readAsDataURL(file);
      });

      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ dataUrl }),
      });

      const data = await safeParseJson<{ url?: string; error?: string }>(res);
      if (res.status === 401) {
        onSetAdminToken(null);
        setAuthError(data?.error || 'Session expired. Please sign in again.');
        return;
      }
      if (res.status === 413) {
        setSaveError('Image file is too large for upload. Please compress it under 3.5 MB.');
        return;
      }
      if (!res.ok || !data?.url) {
        setSaveError(data?.error || 'Image upload failed.');
        return;
      }

      onSuccess(data.url);
      setSaveSuccess(successMessage);
    } catch {
      setSaveError('Failed to upload image. Please try again.');
    } finally {
      setUploadingKey(null);
    }
  };

  const handleLogoUpload = async (file: File | null) => {
    if (!file) return;
    await uploadImageFile(
      file,
      'brand-logo',
      (url) => setBrandLogoUrl(url),
      'Brand logo uploaded! Click "Save & Publish" to update it across your entire website.'
    );
  };

  const handleImageUpload = async (
    index: number,
    field: 'src' | 'poster',
    file: File | null
  ) => {
    if (!file) return;
    await uploadImageFile(
      file,
      `${index}-${field}`,
      (url) => handleSlideField(index, field, url),
      field === 'poster'
        ? `Video cover thumbnail for slot #${index + 1} uploaded. Click "Save & Publish" to make it live.`
        : `Image #${index + 1} uploaded. Click "Save & Publish" to make it live.`
    );
  };

  const handleVideoUpload = async (index: number, file: File | null) => {
    if (!file || !adminToken) return;
    setSaveError(null);
    setSaveSuccess(null);

    const allowedVideoTypes = ['video/mp4', 'video/webm', 'video/quicktime'];
    const inferredType =
      file.type ||
      (file.name.toLowerCase().endsWith('.webm')
        ? 'video/webm'
        : file.name.toLowerCase().endsWith('.mov')
          ? 'video/quicktime'
          : 'video/mp4');

    if (!allowedVideoTypes.includes(inferredType)) {
      setSaveError('Please upload an MP4, WebM, or MOV sample video.');
      return;
    }
    if (file.size > 35 * 1024 * 1024) {
      setSaveError('Sample video must be 35 MB or smaller.');
      return;
    }

    const key = `${index}-video`;
    setUploadingKey(key);
    try {
      const res = await fetch('/api/admin/upload-video', {
        method: 'POST',
        headers: {
          'Content-Type': inferredType,
          Authorization: `Bearer ${adminToken}`,
        },
        body: file,
      });

      const data = await safeParseJson<{ url?: string; error?: string }>(res);
      if (res.status === 401) {
        onSetAdminToken(null);
        setAuthError(data?.error || 'Session expired. Please sign in again.');
        return;
      }
      if (res.status === 413) {
        setSaveError(
          'Video is larger than Netlify’s direct upload limit (4.5 MB). Upload a clip under 4.5 MB or paste a direct https:// MP4 video URL below.'
        );
        return;
      }
      if (!res.ok || !data?.url) {
        setSaveError(data?.error || 'Sample video upload failed.');
        return;
      }

      setGallery((prev) =>
        prev.map((slide, i) =>
          i === index
            ? {
                ...slide,
                mediaType: 'video',
                src: data.url!,
                poster: slide.poster || '/mockups/buildup-03-platforms.svg',
              }
            : slide
        )
      );
      setSaveSuccess(
        `Sample video uploaded to slot #${index + 1}! Click "Save & Publish" to make it live on your storefront.`
      );
    } catch {
      setSaveError('Failed to upload sample video. Please try again.');
    } finally {
      setUploadingKey(null);
    }
  };

  const handleSave = async (event: FormEvent) => {
    event.preventDefault();
    if (!adminToken) return;
    setSaveError(null);
    setSaveSuccess(null);

    const trimmedBrand = brandName.trim();
    if (!trimmedBrand || trimmedBrand.length > 60) {
      setSaveError('Brand name is required and must be 60 characters or fewer.');
      return;
    }

    const trimmedEmail = contactEmail.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setSaveError('Please enter a valid support email address.');
      return;
    }

    const trimmedTitle = title.trim();
    if (!trimmedTitle || trimmedTitle.length > 240) {
      setSaveError('Product title is required and must be 240 characters or fewer.');
      return;
    }

    const rawUrl = superProfileUrl.trim();
    const normalizedUrl =
      rawUrl && !/^https?:\/\//i.test(rawUrl) ? `https://${rawUrl}` : rawUrl;
    if (normalizedUrl && !getSafeSuperProfileUrl(normalizedUrl)) {
      setSaveError(
        'Enter a valid SuperProfile URL starting with https:// (for example: https://superprofile.bio/vp/...).'
      );
      return;
    }
    if (normalizedUrl !== superProfileUrl) {
      setSuperProfileUrl(normalizedUrl);
    }

    const parsedSelling =
      sellingPriceStr.trim() === '' ? null : Number(sellingPriceStr.trim());
    const parsedOriginal =
      originalPriceStr.trim() === '' ? null : Number(originalPriceStr.trim());

    if (parsedSelling !== null && (!Number.isFinite(parsedSelling) || parsedSelling <= 0)) {
      setSaveError('Selling price must be a positive number (or leave blank).');
      return;
    }
    if (parsedOriginal !== null && (!Number.isFinite(parsedOriginal) || parsedOriginal <= 0)) {
      setSaveError('Original price must be a positive number (or leave blank).');
      return;
    }
    if (
      parsedSelling !== null &&
      parsedOriginal !== null &&
      parsedOriginal <= parsedSelling
    ) {
      setSaveError('Original price must be higher than the selling price.');
      return;
    }

    const clampedPopupInterval = Math.max(
      10,
      Math.min(300, Math.round(salesPopupIntervalSeconds || 25))
    );

    setSaving(true);
    try {
      const res = await fetch('/api/admin/product', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          brandName: trimmedBrand,
          brandLogoUrl: brandLogoUrl.trim(),
          contactEmail: trimmedEmail,
          title: trimmedTitle,
          shortDescription: '',
          superProfileUrl: normalizedUrl,
          sellingPrice: parsedSelling,
          originalPrice: parsedOriginal,
          currency,
          salesPopupEnabled,
          salesPopupIntervalSeconds: clampedPopupInterval,
          gallery,
        }),
      });

      const data = await safeParseJson<EditableProductConfig & { error?: string }>(res);
      if (res.status === 401) {
        onSetAdminToken(null);
        setAuthError(data?.error || 'Session expired. Please sign in again.');
        return;
      }
      if (!res.ok || !data) {
        setSaveError(
          data?.error ||
            'Could not save listing changes. Ensure Netlify Functions are deployed from the full repository.'
        );
        return;
      }

      onConfigUpdated(data);
      setSaveSuccess(`${data.brandName} storefront updated live on the backend.`);
    } catch {
      setSaveError('Network error while saving changes.');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    if (!adminToken) return;
    setSaveError(null);
    setSaveSuccess(null);
    setResetting(true);
    try {
      const res = await fetch('/api/admin/product/reset', {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      const data = await safeParseJson<EditableProductConfig & { error?: string }>(res);
      if (res.status === 401) {
        onSetAdminToken(null);
        setAuthError(data?.error || 'Session expired. Please sign in again.');
        return;
      }
      if (!res.ok || !data) {
        setSaveError(data?.error || 'Could not reset listing.');
        return;
      }
      onConfigUpdated(data);
      setSaveSuccess('Restored default storefront settings.');
    } catch {
      setSaveError('Network error while resetting listing.');
    } finally {
      setResetting(false);
    }
  };

  const activeDisplayBrand = brandName.trim() || BRAND.name;
  const activeWordmark = activeDisplayBrand.toUpperCase();
  const safePreviewUrl = getSafeSuperProfileUrl(superProfileUrl);
  const previewSelling =
    sellingPriceStr.trim() !== '' && Number.isFinite(Number(sellingPriceStr))
      ? Number(sellingPriceStr)
      : null;
  const previewOriginal =
    originalPriceStr.trim() !== '' && Number.isFinite(Number(originalPriceStr))
      ? Number(originalPriceStr)
      : null;
  const previewDiscount = calculateDiscountPercent(previewSelling, previewOriginal);

  // UNAUTHENTICATED VIEW: Private Owner Sign-In / First-Run Owner Setup
  if (!adminToken) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#EAF4FF] via-[#F2F8FF] to-[#F7FBFF] text-[#123461] flex flex-col">
        <header className="border-b border-[#D4E6FA] bg-white/90 backdrop-blur-sm">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
            <div className="inline-flex items-center gap-2.5">
              <BluebloomMark
                size={28}
                logoUrl={config.brandLogoUrl}
                brandName={config.brandName || BRAND.name}
              />
              <span className="font-[var(--font-display)] text-[18px] font-bold tracking-[0.06em] text-[#123461]">
                {(config.brandName || BRAND.name).toUpperCase()}
              </span>
              <span className="text-[11px] font-semibold uppercase tracking-[0.08em] px-2.5 py-0.5 rounded-full bg-[#EDF6FF] border border-[#CDE3FC] text-[#2563B0]">
                Owner Console
              </span>
            </div>

            <button
              type="button"
              onClick={onNavigateStorefront}
              className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#405975] hover:text-[#123461] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Storefront</span>
            </button>
          </div>
        </header>

        <main className="flex-1 flex items-center justify-center p-4 sm:p-6">
          <div className="w-full max-w-md rounded-3xl bg-white border border-[#D4E6FA] p-6 sm:p-8 shadow-[var(--shadow-soft)]">
            <div className="w-12 h-12 rounded-2xl bg-[#EDF6FF] border border-[#CDE3FC] text-[#123461] flex items-center justify-center mb-5">
              <Lock className="w-5 h-5 text-[#2563B0]" aria-hidden="true" />
            </div>

            {authMode === 'loading' ? (
              <div className="py-8 flex items-center justify-center gap-2.5 text-[14px] text-[#405975]">
                <Loader2 className="w-4 h-4 animate-spin text-[#2563B0]" aria-hidden="true" />
                <span>Checking owner access…</span>
              </div>
            ) : (
              <>
                <h1 className="text-[1.45rem] font-bold tracking-[-0.015em] text-[#123461]">
                  {authMode === 'unclaimed'
                    ? 'Claim Owner Access'
                    : 'Private Owner Sign-In'}
                </h1>
                <p className="mt-2 text-[13.5px] leading-relaxed text-[#405975]">
                  {authMode === 'unclaimed'
                    ? 'Set your private owner password to lock this editor so only you can update your brand name, logo, pricing, SuperProfile link, and gallery.'
                    : 'Enter your private owner password to manage your brand name, logo, pricing, SuperProfile checkout URL, 1:1 images, and sample video.'}
                </p>

                <form onSubmit={handleAuthSubmit} className="mt-6 space-y-4">
                  <div>
                    <label
                      htmlFor="owner-password"
                      className="block text-[12.5px] font-semibold text-[#123461] mb-1.5"
                    >
                      {authMode === 'unclaimed' ? 'Create Owner Password' : 'Owner Password'}
                    </label>
                    <div className="relative">
                      <input
                        id="owner-password"
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        autoComplete={
                          authMode === 'unclaimed' ? 'new-password' : 'current-password'
                        }
                        placeholder={
                          authMode === 'unclaimed'
                            ? 'Minimum 8 characters'
                            : 'Enter owner password'
                        }
                        required
                        className="w-full h-11 pl-3.5 pr-11 rounded-xl border border-[#CDE3FC] bg-[#F7FBFF] text-[14px] text-[#123461] focus:outline-none focus:ring-2 focus:ring-[#2563B0]/30 focus:border-[#2563B0]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[#667E99] hover:text-[#123461]"
                      >
                        {showPassword ? (
                          <EyeOff className="w-4 h-4" aria-hidden="true" />
                        ) : (
                          <Eye className="w-4 h-4" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  </div>

                  {authMode === 'unclaimed' && (
                    <div>
                      <label
                        htmlFor="owner-confirm-password"
                        className="block text-[12.5px] font-semibold text-[#123461] mb-1.5"
                      >
                        Confirm Owner Password
                      </label>
                      <input
                        id="owner-confirm-password"
                        type={showPassword ? 'text' : 'password'}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        autoComplete="new-password"
                        placeholder="Re-enter password"
                        required
                        className="w-full h-11 px-3.5 rounded-xl border border-[#CDE3FC] bg-[#F7FBFF] text-[14px] text-[#123461] focus:outline-none focus:ring-2 focus:ring-[#2563B0]/30 focus:border-[#2563B0]"
                      />
                    </div>
                  )}

                  {authError && (
                    <div
                      role="alert"
                      className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-[12.5px] text-red-700"
                    >
                      {authError}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={authLoading}
                    className="w-full h-11 rounded-xl bg-[#123461] hover:bg-[#0B2447] disabled:opacity-60 text-white text-[13.5px] font-semibold inline-flex items-center justify-center gap-2 shadow-sm transition-colors"
                  >
                    {authLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <KeyRound className="w-4 h-4" aria-hidden="true" />
                    )}
                    <span>
                      {authMode === 'unclaimed'
                        ? 'Set Owner Password & Enter'
                        : 'Sign In to Owner Editor'}
                    </span>
                  </button>
                </form>

                <div className="mt-5 pt-4 border-t border-[#E6F1FC] flex items-start gap-2 text-[12px] text-[#667E99]">
                  <ShieldCheck className="w-4 h-4 text-[#2563B0] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    Public storefront visitors cannot see or access any edit buttons. All changes
                    are verified on the backend.
                  </span>
                </div>
              </>
            )}
          </div>
        </main>
      </div>
    );
  }

  // AUTHENTICATED VIEW: Full Backend Brand & Listing Manager
  return (
    <div className="min-h-screen bg-[#F2F8FF] text-[#123461] flex flex-col">
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#D4E6FA]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="inline-flex items-center gap-2.5 min-w-0">
            <BluebloomMark
              size={28}
              logoUrl={brandLogoUrl}
              brandName={activeDisplayBrand}
            />
            <span className="font-[var(--font-display)] text-[18px] font-bold tracking-[0.06em] text-[#123461] truncate">
              {activeWordmark}
            </span>
            <span className="hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#EDF6FF] border border-[#CDE3FC] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#2563B0]">
              Private Admin
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="submit"
              form="admin-storefront-form"
              disabled={saving || resetting || uploadingKey !== null}
              className="h-9 px-3.5 rounded-xl bg-[#123461] hover:bg-[#0B2447] disabled:opacity-60 text-white text-[12.5px] font-semibold inline-flex items-center gap-1.5 shadow-xs transition-colors"
            >
              {saving ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <Save className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>{saving ? 'Saving…' : 'Save & Publish'}</span>
            </button>
            <button
              type="button"
              onClick={onNavigateStorefront}
              className="h-9 px-3.5 rounded-xl bg-[#F2F8FF] border border-[#CDE3FC] text-[12.5px] font-semibold text-[#123461] hover:bg-white inline-flex items-center gap-1.5 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">View Storefront</span>
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="h-9 px-3 rounded-xl bg-white border border-[#D4E6FA] text-[12.5px] font-medium text-[#405975] hover:text-[#123461] hover:border-[#8CBDF5] inline-flex items-center gap-1.5 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden md:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10">
        <div className="mb-6">
          <h1 className="text-[1.6rem] sm:text-[1.9rem] font-bold tracking-[-0.015em] text-[#123461]">
            Storefront Settings
          </h1>
          <p className="mt-1 text-[14px] text-[#405975]">
            Update your brand name, logo, support email, SuperProfile link, pricing, and gallery without touching code.
          </p>
        </div>

        <form id="admin-storefront-form" onSubmit={handleSave} noValidate className="space-y-6">
          {/* Status Banner */}
          {saveSuccess && (
            <div
              role="status"
              className="rounded-2xl bg-[#ECFDF5] border border-[#A7F3D0] px-4 py-3 text-[13.5px] text-[#065F46] flex items-center gap-2.5"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{saveSuccess}</span>
            </div>
          )}

          {saveError && (
            <div
              role="alert"
              className="rounded-2xl bg-red-50 border border-red-200 px-4 py-3 text-[13.5px] text-red-700"
            >
              {saveError}
            </div>
          )}

          {/* 1. Brand Identity: Brand Name, Logo & Support Email */}
          <section className="rounded-3xl bg-white border border-[#D4E6FA] p-5 sm:p-7 shadow-[var(--shadow-card)]">
            <div className="flex items-center gap-2 mb-1">
              <Sparkles className="w-4 h-4 text-[#2563B0]" aria-hidden="true" />
              <h2 className="text-[14px] font-bold text-[#123461]">
                Brand Name, Logo &amp; Support Email
              </h2>
            </div>
            <p className="text-[13px] text-[#667E99] mb-5">
              Changing your Brand Name or Logo updates the header, footer, product specs, descriptions, FAQs, legal policies, and browser tab automatically.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
              {/* Brand Logo Uploader */}
              <div className="md:col-span-5 rounded-2xl bg-[#F6FAFF] border border-[#D4E6FA] p-4">
                <div className="text-[12px] font-bold uppercase tracking-[0.06em] text-[#123461] mb-3">
                  Brand Logo
                </div>
                <div className="flex items-center gap-3.5">
                  <BluebloomMark
                    size={40}
                    logoUrl={brandLogoUrl}
                    brandName={activeDisplayBrand}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#123461] hover:bg-[#0B2447] text-[12px] font-semibold text-white cursor-pointer transition-colors">
                        {uploadingKey === 'brand-logo' ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                        ) : (
                          <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                        <span>
                          {uploadingKey === 'brand-logo'
                            ? 'Uploading…'
                            : brandLogoUrl
                              ? 'Change Logo'
                              : 'Upload Logo'}
                        </span>
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          disabled={uploadingKey !== null}
                          onChange={(e) => {
                            const file = e.target.files?.[0] ?? null;
                            void handleLogoUpload(file);
                            e.target.value = '';
                          }}
                          className="sr-only"
                        />
                      </label>

                      {brandLogoUrl && (
                        <button
                          type="button"
                          onClick={() => setBrandLogoUrl('')}
                          title="Reset to default logo icon"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-[#CDE3FC] text-[11.5px] font-medium text-[#667E99] hover:text-red-600 hover:border-red-300 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Reset</span>
                        </button>
                      )}
                    </div>
                    <p className="mt-1.5 text-[11.5px] text-[#667E99]">
                      PNG, JPG, or WebP (square recommended)
                    </p>
                  </div>
                </div>

                <input
                  type="text"
                  value={brandLogoUrl}
                  onChange={(e) => setBrandLogoUrl(e.target.value)}
                  placeholder="Or paste logo image URL (https://...)"
                  aria-label="Brand logo URL"
                  className="mt-3 w-full h-9 px-3 rounded-lg border border-[#CDE3FC] bg-white text-[12.5px] text-[#405975] focus:outline-none focus:border-[#2563B0]"
                />
              </div>

              {/* Brand Name & Support Email Inputs */}
              <div className="md:col-span-7 space-y-4">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <label
                      htmlFor="admin-brand-name"
                      className="text-[12.5px] font-semibold text-[#123461]"
                    >
                      Brand Name (Updates Everywhere)
                    </label>
                    <span className="text-[11.5px] text-[#667E99]">
                      Header preview: <strong className="text-[#123461]">{activeWordmark}</strong>
                    </span>
                  </div>
                  <input
                    id="admin-brand-name"
                    type="text"
                    maxLength={60}
                    required
                    value={brandName}
                    onChange={(e) => setBrandName(e.target.value)}
                    placeholder="e.g. Bluebloom"
                    className="w-full h-11 px-3.5 rounded-xl border border-[#CDE3FC] bg-[#F7FBFF] text-[14px] text-[#123461] focus:outline-none focus:ring-2 focus:ring-[#2563B0]/30 focus:border-[#2563B0]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="admin-contact-email"
                    className="block text-[12.5px] font-semibold text-[#123461] mb-1.5"
                  >
                    Support Email (Footer &amp; Help Section)
                  </label>
                  <input
                    id="admin-contact-email"
                    type="email"
                    maxLength={120}
                    required
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="support@bluebloom.online"
                    className="w-full h-11 px-3.5 rounded-xl border border-[#CDE3FC] bg-[#F7FBFF] text-[14px] text-[#123461] focus:outline-none focus:ring-2 focus:ring-[#2563B0]/30 focus:border-[#2563B0]"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* 2. SuperProfile Checkout Link */}
          <section className="rounded-3xl bg-white border border-[#D4E6FA] p-5 sm:p-7 shadow-[var(--shadow-card)]">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <label
                htmlFor="admin-superprofile-url"
                className="inline-flex items-center gap-2 text-[14px] font-bold text-[#123461]"
              >
                <Link2 className="w-4 h-4 text-[#2563B0]" aria-hidden="true" />
                <span>SuperProfile Checkout URL</span>
              </label>

              <span
                className={`text-[11.5px] font-semibold px-2.5 py-0.5 rounded-full ${
                  safePreviewUrl
                    ? 'bg-[#DCFCE7] text-[#166534]'
                    : 'bg-[#FEF3C7] text-[#92400E]'
                }`}
              >
                {safePreviewUrl ? 'Active Redirect' : 'Not Configured'}
              </span>
            </div>

            <input
              id="admin-superprofile-url"
              type="url"
              value={superProfileUrl}
              onChange={(e) => setSuperProfileUrl(e.target.value)}
              placeholder="https://superprofile.bio/vp/your-product-link"
              className="w-full h-11 px-3.5 rounded-xl border border-[#CDE3FC] bg-[#F7FBFF] text-[14px] text-[#123461] focus:outline-none focus:ring-2 focus:ring-[#2563B0]/30 focus:border-[#2563B0]"
            />

            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[12.5px] text-[#667E99]">
              <span>
                Every &ldquo;GET INSTANT ACCESS&rdquo; button redirects customers directly to this link in the same tab.
              </span>
              {safePreviewUrl && (
                <a
                  href={safePreviewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-[#2563B0] hover:text-[#123461]"
                >
                  <span>Test link</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              )}
            </div>
          </section>

          {/* 3. Pricing & Currency */}
          <section className="rounded-3xl bg-white border border-[#D4E6FA] p-5 sm:p-7 shadow-[var(--shadow-card)]">
            <h2 className="text-[14px] font-bold text-[#123461] mb-4">
              Pricing &amp; Currency
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label
                  htmlFor="admin-currency"
                  className="block text-[12.5px] font-semibold text-[#123461] mb-1.5"
                >
                  Currency
                </label>
                <select
                  id="admin-currency"
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl border border-[#CDE3FC] bg-[#F7FBFF] text-[14px] text-[#123461] focus:outline-none focus:ring-2 focus:ring-[#2563B0]/30 focus:border-[#2563B0]"
                >
                  {CURRENCY_OPTIONS.map((opt) => (
                    <option key={opt.code} value={opt.code}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="admin-selling-price"
                  className="block text-[12.5px] font-semibold text-[#123461] mb-1.5"
                >
                  Selling Price
                </label>
                <input
                  id="admin-selling-price"
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={sellingPriceStr}
                  onChange={(e) => setSellingPriceStr(e.target.value)}
                  placeholder="e.g. 29 or 269"
                  className="w-full h-11 px-3.5 rounded-xl border border-[#CDE3FC] bg-[#F7FBFF] text-[14px] text-[#123461] focus:outline-none focus:ring-2 focus:ring-[#2563B0]/30 focus:border-[#2563B0]"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-original-price"
                  className="block text-[12.5px] font-semibold text-[#123461] mb-1.5"
                >
                  Original Price (optional)
                </label>
                <input
                  id="admin-original-price"
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={originalPriceStr}
                  onChange={(e) => setOriginalPriceStr(e.target.value)}
                  placeholder="Strikethrough price"
                  className="w-full h-11 px-3.5 rounded-xl border border-[#CDE3FC] bg-[#F7FBFF] text-[14px] text-[#123461] focus:outline-none focus:ring-2 focus:ring-[#2563B0]/30 focus:border-[#2563B0]"
                />
              </div>
            </div>

            {previewSelling !== null && previewSelling > 0 && (
              <div className="mt-4 rounded-xl bg-[#F5FAFF] border border-[#DCEBFF] px-4 py-3 flex items-baseline flex-wrap gap-3">
                <span className="text-[12px] font-semibold uppercase tracking-[0.06em] text-[#667E99]">
                  Live Preview:
                </span>
                <span className="tabular-nums font-[var(--font-display)] text-xl font-bold text-[#123461]">
                  {formatMoney(previewSelling, currency)}
                </span>
                {previewOriginal !== null && previewOriginal > previewSelling && (
                  <span className="tabular-nums text-sm text-[#8AA2BC] line-through">
                    {formatMoney(previewOriginal, currency)}
                  </span>
                )}
                {previewDiscount !== null && (
                  <span className="text-[12px] font-semibold text-[#123461] bg-[#DCEEFF] border border-[#B8D9FA] px-2 py-0.5 rounded-md">
                    Save {previewDiscount}%
                  </span>
                )}
              </div>
            )}
          </section>

          {/* 4. Product Title */}
          <section className="rounded-3xl bg-white border border-[#D4E6FA] p-5 sm:p-7 shadow-[var(--shadow-card)]">
            <div className="flex items-center justify-between gap-2 mb-2">
              <label
                htmlFor="admin-product-title"
                className="text-[14px] font-bold text-[#123461]"
              >
                Product Title
              </label>
              <span className="text-[12px] text-[#667E99] tabular-nums">
                {title.trim().length} / 240
              </span>
            </div>
            <textarea
              id="admin-product-title"
              rows={2}
              maxLength={240}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="w-full rounded-xl border border-[#CDE3FC] bg-[#F7FBFF] px-3.5 py-2.5 text-[14px] text-[#123461] focus:outline-none focus:ring-2 focus:ring-[#2563B0]/30 focus:border-[#2563B0]"
            />
          </section>

          {/* 5. Recent Purchase Corner Popup (ON/OFF + 10 sec to 5 min Timer) */}
          <section className="rounded-3xl bg-white border border-[#D4E6FA] p-5 sm:p-7 shadow-[var(--shadow-card)]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-[#2563B0]" aria-hidden="true" />
                <h2 className="text-[14px] font-bold text-[#123461]">
                  Recent Purchase Corner Popup
                </h2>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={salesPopupEnabled}
                onClick={() => setSalesPopupEnabled((prev) => !prev)}
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-[12px] font-semibold border transition-colors ${
                  salesPopupEnabled
                    ? 'bg-[#123461] border-[#123461] text-white'
                    : 'bg-[#F2F8FF] border-[#CDE3FC] text-[#667E99]'
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    salesPopupEnabled ? 'bg-[#8CC4FF]' : 'bg-[#94A3B8]'
                  }`}
                />
                <span>{salesPopupEnabled ? 'Enabled (ON)' : 'Disabled (OFF)'}</span>
              </button>
            </div>

            <p className="mt-1.5 text-[13px] text-[#667E99]">
              Displays a small bottom-corner notification showing a buyer&apos;s name and your current live product title automatically (updates whenever you change your product).
            </p>

            <div className="mt-5 grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
              <div className="md:col-span-7 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="admin-popup-interval"
                    className="text-[12.5px] font-semibold text-[#123461]"
                  >
                    Popup Timer Interval (10 sec – 5 min)
                  </label>
                  <span className="tabular-nums text-[12.5px] font-bold text-[#2563B0] bg-[#EDF6FF] border border-[#CDE3FC] px-2.5 py-0.5 rounded-lg">
                    Every {formatIntervalLabel(salesPopupIntervalSeconds)}
                  </span>
                </div>

                <input
                  id="admin-popup-interval"
                  type="range"
                  min={10}
                  max={300}
                  step={5}
                  disabled={!salesPopupEnabled}
                  value={salesPopupIntervalSeconds}
                  onChange={(e) =>
                    setSalesPopupIntervalSeconds(
                      Math.max(10, Math.min(300, Number(e.target.value)))
                    )
                  }
                  className="w-full accent-[#123461] disabled:opacity-50"
                />

                <div className="flex flex-wrap items-center gap-1.5">
                  {[
                    { label: '10s', value: 10 },
                    { label: '20s', value: 20 },
                    { label: '30s', value: 30 },
                    { label: '1 min', value: 60 },
                    { label: '2 min', value: 120 },
                    { label: '5 min', value: 300 },
                  ].map((preset) => (
                    <button
                      key={preset.value}
                      type="button"
                      disabled={!salesPopupEnabled}
                      onClick={() => setSalesPopupIntervalSeconds(preset.value)}
                      className={`px-2.5 py-1 rounded-lg text-[11.5px] font-semibold border transition-colors disabled:opacity-50 ${
                        salesPopupIntervalSeconds === preset.value
                          ? 'bg-[#123461] border-[#123461] text-white'
                          : 'bg-[#F7FBFF] border-[#CDE3FC] text-[#405975] hover:border-[#2563B0] hover:text-[#123461]'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}

                  <div className="ml-auto flex items-center gap-1.5 text-[12px] text-[#667E99]">
                    <input
                      type="number"
                      min={10}
                      max={300}
                      disabled={!salesPopupEnabled}
                      value={salesPopupIntervalSeconds}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        if (Number.isFinite(val)) {
                          setSalesPopupIntervalSeconds(Math.max(10, Math.min(300, Math.round(val))));
                        }
                      }}
                      aria-label="Popup interval in seconds"
                      className="w-16 h-7 px-2 rounded-lg border border-[#CDE3FC] bg-[#F7FBFF] text-[12px] font-semibold text-[#123461] text-center disabled:opacity-50"
                    />
                    <span>sec</span>
                  </div>
                </div>
              </div>

              {/* Compact Live Popup Preview */}
              <div className="md:col-span-5 rounded-2xl bg-[#F2F8FF] border border-[#D4E6FA] p-3.5">
                <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#667E99] mb-2">
                  Live Corner Preview
                </div>
                <div
                  className={`rounded-2xl bg-white border border-[#CDE3FC] p-2.5 shadow-sm flex items-center gap-2.5 transition-opacity ${
                    salesPopupEnabled ? 'opacity-100' : 'opacity-45'
                  }`}
                >
                  <div className="w-9 h-9 aspect-square rounded-xl overflow-hidden bg-[#F2F8FF] border border-[#DCEBFF] shrink-0">
                    <SafeImage
                      src={
                        gallery[0]?.mediaType === 'video'
                          ? gallery[0]?.poster || '/mockups/buildup-01-bundle.svg'
                          : gallery[0]?.src || '/mockups/buildup-01-bundle.svg'
                      }
                      alt="Popup preview"
                      fallbackTitle="Preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1 text-[11px] leading-tight text-[#405975]">
                      <CheckCircle2 className="w-3 h-3 text-[#2563B0] shrink-0" aria-hidden="true" />
                      <span className="font-semibold text-[#123461]">Ananya K.</span>
                      <span className="text-[#667E99]">bought</span>
                    </div>
                    <p className="mt-0.5 text-[11px] font-medium text-[#123461] truncate">
                      {getConciseProductName(title)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 5. 1:1 Square Product Gallery (Images + Sample Video at Slot #3) */}
          <section className="rounded-3xl bg-white border border-[#D4E6FA] p-5 sm:p-7 shadow-[var(--shadow-card)]">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
              <div className="flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-[#2563B0]" aria-hidden="true" />
                <h2 className="text-[14px] font-bold text-[#123461]">
                  Product Gallery (1:1 Square Images &amp; Slot #3 Sample Video)
                </h2>
              </div>
              <span className="inline-flex items-center gap-1 text-[11.5px] font-semibold px-2.5 py-0.5 rounded-full bg-[#EDF6FF] border border-[#CDE3FC] text-[#2563B0]">
                <Film className="w-3 h-3" aria-hidden="true" />
                <span>Slot #3 = Sample Video</span>
              </span>
            </div>
            <p className="text-[13px] text-[#667E99] mb-5">
              Upload square PNG/JPG/WebP images (up to 4 MB) or upload an MP4/WebM/MOV sample video (up to 35 MB) into Slot #3.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {gallery.map((slide, idx) => {
                const isVideo = slide.mediaType === 'video';
                const isSlot3 = idx === 2;
                const videoUploadBusy = uploadingKey === `${idx}-video`;
                const imageUploadBusy = uploadingKey === `${idx}-src`;
                const posterUploadBusy = uploadingKey === `${idx}-poster`;

                return (
                  <div
                    key={slide.id}
                    className={`rounded-2xl p-4 flex flex-col gap-3 border ${
                      isVideo
                        ? 'bg-gradient-to-br from-[#EDF6FF] to-[#F7FBFF] border-[#8CBDF5] shadow-xs'
                        : 'bg-[#F6FAFF] border-[#D4E6FA]'
                    }`}
                  >
                    {/* Card Header: Slot Number + Type Toggle */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[11.5px] font-bold uppercase tracking-[0.06em] text-[#123461]">
                          Slot #{idx + 1}
                        </span>
                        {isSlot3 && isVideo && (
                          <span className="text-[10.5px] font-semibold px-2 py-0.5 rounded-full bg-[#123461] text-white">
                            Sample Video
                          </span>
                        )}
                      </div>

                      <div className="inline-flex rounded-lg bg-white border border-[#CDE3FC] p-0.5 text-[11px] font-semibold">
                        <button
                          type="button"
                          onClick={() => handleToggleSlideType(idx, 'image')}
                          className={`px-2 py-0.5 rounded-md transition-colors ${
                            !isVideo
                              ? 'bg-[#123461] text-white'
                              : 'text-[#667E99] hover:text-[#123461]'
                          }`}
                        >
                          Image
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleSlideType(idx, 'video')}
                          className={`px-2 py-0.5 rounded-md transition-colors ${
                            isVideo
                              ? 'bg-[#123461] text-white'
                              : 'text-[#667E99] hover:text-[#123461]'
                          }`}
                        >
                          Video
                        </button>
                      </div>
                    </div>

                    <div className="flex gap-3.5 items-start">
                      {/* Live 1:1 Preview Box */}
                      <div className="relative w-20 h-20 aspect-square rounded-xl overflow-hidden bg-white border border-[#CDE3FC] shrink-0">
                        {isVideo && slide.src ? (
                          <video
                            src={slide.src}
                            poster={slide.poster || '/mockups/buildup-03-platforms.svg'}
                            muted
                            playsInline
                            className="w-full h-full object-cover bg-[#0A1E38]"
                          />
                        ) : (
                          <SafeImage
                            src={
                              isVideo
                                ? slide.poster || '/mockups/buildup-03-platforms.svg'
                                : slide.src
                            }
                            alt={slide.alt}
                            fallbackTitle={slide.label}
                            className="w-full h-full object-cover"
                          />
                        )}
                        {isVideo && (
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 bg-[#0F3057]/35 flex items-center justify-center"
                          >
                            <span className="w-7 h-7 rounded-full bg-white/95 text-[#123461] flex items-center justify-center shadow-xs">
                              <Play className="w-3.5 h-3.5 fill-[#123461] ml-0.5" />
                            </span>
                          </span>
                        )}
                      </div>

                      {/* Controls */}
                      <div className="flex-1 min-w-0 space-y-2">
                        <input
                          type="text"
                          value={slide.label}
                          onChange={(e) => handleSlideField(idx, 'label', e.target.value)}
                          placeholder={isVideo ? 'Sample Video' : 'Slide label'}
                          aria-label={`Slot ${idx + 1} label`}
                          className="w-full h-8 px-2.5 rounded-lg border border-[#CDE3FC] bg-white text-[12.5px] text-[#123461] focus:outline-none focus:border-[#2563B0]"
                        />

                        {isVideo ? (
                          <>
                            <div className="flex flex-wrap items-center gap-1.5">
                              <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#123461] hover:bg-[#0B2447] text-[11.5px] font-semibold text-white cursor-pointer transition-colors">
                                {videoUploadBusy ? (
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                                ) : (
                                  <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                                )}
                                <span>
                                  {videoUploadBusy
                                    ? 'Uploading video…'
                                    : slide.src
                                      ? 'Replace Video'
                                      : 'Upload Video'}
                                </span>
                                <input
                                  type="file"
                                  accept="video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov"
                                  disabled={uploadingKey !== null}
                                  onChange={(e) => {
                                    const file = e.target.files?.[0] ?? null;
                                    void handleVideoUpload(idx, file);
                                    e.target.value = '';
                                  }}
                                  className="sr-only"
                                />
                              </label>

                              <label className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-[#CDE3FC] text-[11.5px] font-semibold text-[#123461] hover:border-[#2563B0] cursor-pointer transition-colors">
                                {posterUploadBusy ? (
                                  <Loader2 className="w-3 h-3 animate-spin text-[#2563B0]" aria-hidden="true" />
                                ) : (
                                  <ImageIcon className="w-3 h-3 text-[#2563B0]" aria-hidden="true" />
                                )}
                                <span>{posterUploadBusy ? 'Uploading…' : 'Cover'}</span>
                                <input
                                  type="file"
                                  accept="image/png,image/jpeg,image/webp"
                                  disabled={uploadingKey !== null}
                                  onChange={(e) => {
                                    const file = e.target.files?.[0] ?? null;
                                    void handleImageUpload(idx, 'poster', file);
                                    e.target.value = '';
                                  }}
                                  className="sr-only"
                                />
                              </label>

                              {slide.src && (
                                <button
                                  type="button"
                                  onClick={() => handleSlideField(idx, 'src', '')}
                                  title="Clear sample video"
                                  aria-label={`Clear sample video in slot ${idx + 1}`}
                                  className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-white border border-[#CDE3FC] text-[#667E99] hover:text-red-600 hover:border-red-300 transition-colors"
                                >
                                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                                </button>
                              )}
                            </div>

                            <input
                              type="text"
                              value={slide.src}
                              onChange={(e) => handleSlideField(idx, 'src', e.target.value)}
                              placeholder="Or paste MP4 / WebM video URL (https://...)"
                              aria-label={`Slot ${idx + 1} video URL`}
                              className="w-full h-8 px-2.5 rounded-lg border border-[#CDE3FC] bg-white text-[12px] text-[#405975] focus:outline-none focus:border-[#2563B0]"
                            />
                          </>
                        ) : (
                          <>
                            <div className="flex items-center gap-2">
                              <label className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-[#CDE3FC] text-[11.5px] font-semibold text-[#123461] hover:border-[#2563B0] cursor-pointer transition-colors">
                                {imageUploadBusy ? (
                                  <Loader2 className="w-3 h-3 animate-spin text-[#2563B0]" aria-hidden="true" />
                                ) : (
                                  <Upload className="w-3 h-3 text-[#2563B0]" aria-hidden="true" />
                                )}
                                <span>{imageUploadBusy ? 'Uploading…' : 'Upload Image'}</span>
                                <input
                                  type="file"
                                  accept="image/png,image/jpeg,image/webp"
                                  disabled={uploadingKey !== null}
                                  onChange={(e) => {
                                    const file = e.target.files?.[0] ?? null;
                                    void handleImageUpload(idx, 'src', file);
                                    e.target.value = '';
                                  }}
                                  className="sr-only"
                                />
                              </label>
                            </div>

                            <input
                              type="text"
                              value={slide.src}
                              onChange={(e) => handleSlideField(idx, 'src', e.target.value)}
                              placeholder="https://... or /uploads/..."
                              aria-label={`Slot ${idx + 1} image URL`}
                              className="w-full h-8 px-2.5 rounded-lg border border-[#CDE3FC] bg-white text-[12px] text-[#405975] focus:outline-none focus:border-[#2563B0]"
                            />
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Bottom Status Banner (always visible right where you click Save) */}
          {saveSuccess && (
            <div
              role="status"
              className="rounded-2xl bg-[#ECFDF5] border border-[#A7F3D0] px-4 py-3 text-[13.5px] text-[#065F46] flex items-center gap-2.5"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{saveSuccess}</span>
            </div>
          )}

          {saveError && (
            <div
              role="alert"
              className="rounded-2xl bg-red-50 border border-red-200 px-4 py-3 text-[13.5px] text-red-700"
            >
              {saveError}
            </div>
          )}

          {/* Bottom Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={handleReset}
              disabled={resetting || saving}
              className="h-11 px-4 rounded-xl bg-white border border-[#D4E6FA] text-[13px] font-medium text-[#405975] hover:text-[#123461] hover:border-[#8CBDF5] disabled:opacity-60 inline-flex items-center gap-2 transition-colors"
            >
              {resetting ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
              )}
              <span>Restore Defaults</span>
            </button>

            <button
              type="submit"
              disabled={saving || resetting || uploadingKey !== null}
              className="h-11 px-6 rounded-xl bg-[#123461] hover:bg-[#0B2447] disabled:opacity-60 text-white text-[13.5px] font-semibold inline-flex items-center gap-2 shadow-sm transition-colors"
            >
              {saving ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <Save className="w-4 h-4" aria-hidden="true" />
              )}
              <span>{saving ? 'Saving…' : 'Save & Publish'}</span>
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}

import { useCallback, useEffect, useState } from 'react';
import { Info, X } from 'lucide-react';
import {
  BRAND,
  DEFAULT_PRODUCT_CONFIG,
  type EditableProductConfig,
} from './data/product';
import { Header } from './components/Header';
import { MainProductSection } from './components/MainProductSection';
import { ProductDescriptionSections } from './components/ConversionSections';
import { FaqSection, FinalCtaSection } from './components/ReviewsAndFaqSection';
import { Footer } from './components/Footer';
import { MobileStickyBar } from './components/MobileStickyBar';
import { PurchasePopup } from './components/PurchasePopup';
import { AdminPage } from './components/AdminPage';

function isAdminPath(pathname: string): boolean {
  const normalized = pathname.replace(/\/+$/, '') || '/';
  return normalized === '/admin';
}

export default function App() {
  const [pathname, setPathname] = useState<string>(() => window.location.pathname);
  const [productConfig, setProductConfig] = useState<EditableProductConfig>(
    DEFAULT_PRODUCT_CONFIG
  );
  // Owner session token kept strictly in React memory (never localStorage/sessionStorage)
  const [adminToken, setAdminToken] = useState<string | null>(null);

  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const safeBrandName = productConfig.brandName?.trim() || BRAND.name;
  const safeBrandLogoUrl = productConfig.brandLogoUrl?.trim() || '';
  const safeContactEmail = productConfig.contactEmail?.trim() || BRAND.contactEmail;

  // Keep browser tab title synchronized with dynamic brand name
  useEffect(() => {
    document.title = `${safeBrandName} — 1500+ Romance Short Drama Videos Bundle (PLR + MRR)`;
  }, [safeBrandName]);

  // Sync SPA pathname on browser back/forward
  useEffect(() => {
    const onPopState = () => setPathname(window.location.pathname);
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Load authoritative storefront product settings from the backend
  useEffect(() => {
    let active = true;
    fetch('/api/product', { cache: 'no-store' })
      .then((res) => {
        const contentType = res.headers.get('content-type') || '';
        if (!res.ok || !contentType.includes('application/json')) {
          return Promise.reject(new Error('Load failed'));
        }
        return res.json();
      })
      .then((data: Partial<EditableProductConfig>) => {
        if (!active || !data || typeof data.title !== 'string') return;
        setProductConfig({
          ...DEFAULT_PRODUCT_CONFIG,
          ...data,
          brandName:
            typeof data.brandName === 'string' && data.brandName.trim()
              ? data.brandName.trim()
              : DEFAULT_PRODUCT_CONFIG.brandName,
          brandLogoUrl:
            typeof data.brandLogoUrl === 'string' ? data.brandLogoUrl.trim() : '',
          contactEmail:
            typeof data.contactEmail === 'string' && data.contactEmail.trim()
              ? data.contactEmail.trim()
              : DEFAULT_PRODUCT_CONFIG.contactEmail,
          salesPopupEnabled:
            typeof data.salesPopupEnabled === 'boolean'
              ? data.salesPopupEnabled
              : DEFAULT_PRODUCT_CONFIG.salesPopupEnabled,
          salesPopupIntervalSeconds:
            typeof data.salesPopupIntervalSeconds === 'number' &&
            Number.isFinite(data.salesPopupIntervalSeconds)
              ? Math.max(10, Math.min(300, Math.round(data.salesPopupIntervalSeconds)))
              : DEFAULT_PRODUCT_CONFIG.salesPopupIntervalSeconds,
        });
      })
      .catch(() => {
        // Fallback gracefully to DEFAULT_PRODUCT_CONFIG
      });
    return () => {
      active = false;
    };
  }, [pathname]);

  // Auto-dismiss transient toast
  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 4800);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const handleOpenLightbox = useCallback((index?: number) => {
    if (typeof index === 'number') {
      setActiveSlideIndex(index);
    }
    setLightboxOpen(true);
  }, []);

  const handleCloseLightbox = useCallback(() => {
    setLightboxOpen(false);
  }, []);

  const handleUnavailableCheckout = useCallback(() => {
    setToastMessage(
      `Checkout link is being updated. Please try again shortly or email ${safeContactEmail}.`
    );
  }, [safeContactEmail]);

  const handleNavigateStorefront = useCallback(() => {
    window.history.pushState({}, '', '/');
    setPathname('/');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Dedicated private owner console route (/admin)
  if (isAdminPath(pathname)) {
    return (
      <AdminPage
        config={productConfig}
        adminToken={adminToken}
        onSetAdminToken={setAdminToken}
        onConfigUpdated={setProductConfig}
        onNavigateStorefront={handleNavigateStorefront}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F2F8FF] text-[#123461]">
      <Header
        brandName={safeBrandName}
        brandLogoUrl={safeBrandLogoUrl}
        superProfileUrl={productConfig.superProfileUrl}
        onUnavailableCheckout={handleUnavailableCheckout}
      />

      <main className="flex-1 pb-16 lg:pb-0">
        <MainProductSection
          productConfig={productConfig}
          activeSlideIndex={activeSlideIndex}
          onChangeSlideIndex={setActiveSlideIndex}
          lightboxOpen={lightboxOpen}
          onOpenLightbox={handleOpenLightbox}
          onCloseLightbox={handleCloseLightbox}
          onUnavailableCheckout={handleUnavailableCheckout}
        />

        <ProductDescriptionSections
          productConfig={productConfig}
          onInspectSlide={handleOpenLightbox}
        />

        <FaqSection brandName={safeBrandName} />

        <FinalCtaSection
          productConfig={productConfig}
          onUnavailableCheckout={handleUnavailableCheckout}
        />
      </main>

      <Footer
        brandName={safeBrandName}
        brandLogoUrl={safeBrandLogoUrl}
        contactEmail={safeContactEmail}
      />

      <MobileStickyBar
        productConfig={productConfig}
        onUnavailableCheckout={handleUnavailableCheckout}
      />

      <PurchasePopup productConfig={productConfig} />

      {/* Non-intrusive Customer Notice Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 lg:bottom-6 right-4 sm:right-6 z-40 max-w-sm rounded-xl bg-[#0F3057] text-white px-4 py-3 shadow-xl border border-[#2563B0]/40 flex items-center gap-3 text-[13px] font-medium"
        >
          <Info className="w-4 h-4 text-[#A9D4FF] shrink-0" aria-hidden="true" />
          <span className="flex-1">{toastMessage}</span>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            aria-label="Dismiss notification"
            className="p-1 text-white/75 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}

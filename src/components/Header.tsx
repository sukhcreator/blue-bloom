import { useEffect, useState } from 'react';
import { ArrowRight, Flame, Menu, X } from 'lucide-react';
import { BRAND, PURCHASE_META } from '../data/product';
import { SuperProfileCta } from './SuperProfileCta';

interface HeaderProps {
  brandName: string;
  brandLogoUrl: string;
  superProfileUrl: string;
  onUnavailableCheckout: () => void;
}

const NAV_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'Product Details', href: '#product-details' },
  { label: "What's Included", href: '#whats-included' },
  { label: 'How to Access', href: '#how-to-access' },
  { label: 'FAQ', href: '#faq' },
];

const TIMER_STORAGE_KEY = 'bluebloom_offer_timer_end_20m_v2';
const TIMER_DURATION_MS = 20 * 60 * 1000; // 20:00

function getInitialRemainingSeconds(): number {
  try {
    const storedEnd = window.sessionStorage.getItem(TIMER_STORAGE_KEY);
    const now = Date.now();
    if (storedEnd) {
      const endMs = Number(storedEnd);
      if (Number.isFinite(endMs) && endMs > now && endMs - now <= TIMER_DURATION_MS) {
        return Math.ceil((endMs - now) / 1000);
      }
    }
    const nextEnd = now + TIMER_DURATION_MS;
    window.sessionStorage.setItem(TIMER_STORAGE_KEY, String(nextEnd));
    return Math.ceil(TIMER_DURATION_MS / 1000);
  } catch {
    return 20 * 60;
  }
}

function formatCountdown(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function BluebloomMark({
  size = 28,
  logoUrl,
  brandName = BRAND.name,
}: {
  size?: 24 | 26 | 28 | 40;
  logoUrl?: string;
  brandName?: string;
}) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [logoUrl]);

  const sizeClass =
    size === 24
      ? 'w-6 h-6'
      : size === 26
        ? 'w-[26px] h-[26px]'
        : size === 40
          ? 'w-10 h-10'
          : 'w-7 h-7';

  if (logoUrl && !imgFailed) {
    return (
      <span
        className={`${sizeClass} rounded-lg overflow-hidden bg-white border border-[#D4E6FA] flex items-center justify-center shrink-0`}
      >
        <img
          src={logoUrl}
          alt={`${brandName} logo`}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-contain"
        />
      </span>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={`${sizeClass} shrink-0`}
    >
      <rect width="28" height="28" rx="8" fill="#123461" />
      <circle cx="14" cy="9.4" r="3.4" fill="#8CC4FF" />
      <circle cx="14" cy="18.6" r="3.4" fill="#8CC4FF" />
      <circle cx="9.4" cy="14" r="3.4" fill="#FFFFFF" />
      <circle cx="18.6" cy="14" r="3.4" fill="#FFFFFF" />
      <circle cx="14" cy="14" r="2.1" fill="#123461" />
    </svg>
  );
}

export function Header({
  brandName,
  brandLogoUrl,
  superProfileUrl,
  onUnavailableCheckout,
}: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(() =>
    getInitialRemainingSeconds()
  );

  const safeBrandName = brandName.trim() || BRAND.name;
  const wordmark = safeBrandName.toUpperCase();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          try {
            window.sessionStorage.setItem(
              TIMER_STORAGE_KEY,
              String(Date.now() + TIMER_DURATION_MS)
            );
          } catch {
            // Ignore storage errors
          }
          return Math.ceil(TIMER_DURATION_MS / 1000);
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  return (
    <>
      {/* Compact Deep Royal Sapphire Countdown Timer Top Bar */}
      <div className="bg-[#0F3057] text-white py-2 px-3 text-center">
        <div className="max-w-7xl mx-auto flex items-center justify-center gap-1.5 sm:gap-2 text-[12px] sm:text-[13px] font-medium tracking-[0.01em] whitespace-nowrap">
          <Flame
            className="w-3.5 h-3.5 text-[#FFB86C] fill-[#FF8A4C] shrink-0"
            aria-hidden="true"
          />
          <span>Limited-time offer ends in</span>
          <span
            aria-live="off"
            className="tabular-nums inline-flex items-center justify-center px-2 py-0.5 rounded-md bg-white text-[#0F3057] font-bold text-[12px] sm:text-[12.5px] leading-tight tracking-[0.03em] shadow-xs"
          >
            {formatCountdown(remainingSeconds)}
          </span>
          <span aria-hidden="true" className="text-[#8CC4FF]">
            ·
          </span>
          <span className="font-semibold text-[#EAF4FF]">Hurry up!</span>
        </div>
      </div>

      <header
        className={`sticky top-0 z-40 transition-[background-color,box-shadow,border-color] duration-200 ${
          scrolled
            ? 'bg-white/95 backdrop-blur-md border-b border-[#D4E6FA] shadow-[0_10px_30px_-18px_rgba(18,52,97,0.18)]'
            : 'bg-[#F2F8FF]/92 backdrop-blur-sm border-b border-[#D9EBFF]'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
          {/* Zone 1: Dynamic Brand Logo & Wordmark */}
          <a
            href="#home"
            className="inline-flex items-center gap-2.5 text-[#123461] font-semibold text-lg tracking-tight whitespace-nowrap shrink-0"
            aria-label={`${safeBrandName} Home`}
          >
            <BluebloomMark size={28} logoUrl={brandLogoUrl} brandName={safeBrandName} />
            <span className="font-[var(--font-display)] text-[19px] font-bold tracking-[0.06em] text-[#123461]">
              {wordmark}
            </span>
          </a>

          {/* Zone 2: Clean Single-Line Navigation Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-[14px] font-medium text-[#405975]"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#123461] after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[1.5px] after:w-0 after:bg-[#2563B0] after:transition-[width] after:duration-200 hover:after:w-full"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Zone 3: Direct SuperProfile CTA & Mobile Menu */}
          <div className="flex items-center gap-2 shrink-0">
            <SuperProfileCta
              superProfileUrl={superProfileUrl}
              onUnavailable={onUnavailableCheckout}
              className="inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-xl bg-[#123461] hover:bg-[#0B2447] text-white text-[12px] sm:text-[12.5px] font-semibold tracking-[0.04em] transition-all duration-150 shadow-sm whitespace-nowrap shrink-0"
            >
              <span>{PURCHASE_META.ctaLabel}</span>
              <ArrowRight className="w-3.5 h-3.5 hidden sm:inline shrink-0" aria-hidden="true" />
            </SuperProfileCta>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl bg-white border border-[#CDE3FC] text-[#123461] transition-colors hover:bg-[#F6FAFF]"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Menu className="w-5 h-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true" aria-label="Mobile menu">
          <div
            className="fixed inset-0 bg-[#0F3057]/35 backdrop-blur-[2px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="fixed top-0 right-0 bottom-0 w-[82%] max-w-[320px] bg-white shadow-2xl border-l border-[#D4E6FA] flex flex-col p-6">
            <div className="flex items-center justify-between pb-5 border-b border-[#D4E6FA]">
              <span className="inline-flex items-center gap-2 font-[var(--font-display)] text-lg font-bold tracking-[0.06em] text-[#123461]">
                <BluebloomMark size={24} logoUrl={brandLogoUrl} brandName={safeBrandName} />
                <span>{wordmark}</span>
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="w-10 h-10 rounded-xl flex items-center justify-center text-[#123461] hover:bg-[#F2F8FF]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="flex flex-col gap-1 py-6" aria-label="Mobile navigation">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-3.5 px-3 rounded-xl text-[15px] font-medium text-[#123461] hover:bg-[#F2F8FF] transition-colors"
                >
                  {link.label}
                </a>
              ))}
            </nav>

            <div className="mt-auto pt-5 border-t border-[#D4E6FA]">
              <SuperProfileCta
                superProfileUrl={superProfileUrl}
                onUnavailable={onUnavailableCheckout}
                onAfterTrigger={() => setMobileMenuOpen(false)}
                className="w-full h-12 rounded-xl bg-[#123461] hover:bg-[#0B2447] text-white text-sm font-semibold tracking-[0.04em] flex items-center justify-center gap-2 shadow-[var(--shadow-cta)]"
              >
                <span>{PURCHASE_META.ctaLabel}</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </SuperProfileCta>
              <p className="mt-2.5 text-center text-[11.5px] text-[#667E99]">
                Secure checkout handled via SuperProfile
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

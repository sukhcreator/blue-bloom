import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  Lock,
  PackageCheck,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import {
  BRAND,
  PURCHASE_META,
  calculateDiscountPercent,
  formatMoney,
  type EditableProductConfig,
} from '../data/product';
import { ProductGallery } from './ProductGallery';
import { SuperProfileCta } from './SuperProfileCta';

interface MainProductSectionProps {
  productConfig: EditableProductConfig;
  activeSlideIndex: number;
  onChangeSlideIndex: (index: number) => void;
  lightboxOpen: boolean;
  onOpenLightbox: (index?: number) => void;
  onCloseLightbox: () => void;
  onUnavailableCheckout: () => void;
}

const CONCISE_HIGHLIGHTS = [
  '1,500+ individual vertical 9:16 short drama episodes',
  '15+ romance mini-series with connected storylines',
  'PLR + MRR rights included (per supplied license terms)',
  'Instant digital access instructions & collection link',
];

export function MainProductSection({
  productConfig,
  activeSlideIndex,
  onChangeSlideIndex,
  lightboxOpen,
  onOpenLightbox,
  onCloseLightbox,
  onUnavailableCheckout,
}: MainProductSectionProps) {
  const [titleExpanded, setTitleExpanded] = useState(false);
  const [titleHasOverflow, setTitleHasOverflow] = useState(false);
  const titleRef = useRef<HTMLHeadingElement | null>(null);

  const discountPercent = calculateDiscountPercent(
    productConfig.sellingPrice,
    productConfig.originalPrice
  );

  useEffect(() => {
    setTitleExpanded(false);
  }, [productConfig.title]);

  useEffect(() => {
    const el = titleRef.current;
    if (!el) return;

    const checkOverflow = () => {
      if (!titleExpanded) {
        setTitleHasOverflow(el.scrollHeight > el.clientHeight + 2);
      }
    };

    checkOverflow();

    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(checkOverflow);
      observer.observe(el);
      return () => observer.disconnect();
    }

    window.addEventListener('resize', checkOverflow);
    return () => window.removeEventListener('resize', checkOverflow);
  }, [productConfig.title, titleExpanded]);

  return (
    <section
      id="home"
      className="relative pt-7 pb-16 sm:pt-10 sm:pb-20 lg:pt-12 lg:pb-24 bg-gradient-to-b from-[#EAF4FF] via-[#F3F9FF] to-[#F7FBFF]"
    >
      {/* Subtle luminous radial glow behind product showcase */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[520px] bg-[radial-gradient(ellipse_at_top,_rgba(255,255,255,0.85),_transparent_70%)]"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* LEFT COLUMN: 1:1 Shopify-Style Interactive Product Gallery */}
          <div className="lg:col-span-7 lg:sticky lg:top-24 min-w-0">
            <ProductGallery
              slides={productConfig.gallery}
              activeIndex={activeSlideIndex}
              onChangeIndex={onChangeSlideIndex}
              lightboxOpen={lightboxOpen}
              onOpenLightbox={onOpenLightbox}
              onCloseLightbox={onCloseLightbox}
            />
          </div>

          {/* RIGHT COLUMN: Clean Boutique Purchase Card (Zero public admin/edit controls) */}
          <div className="lg:col-span-5 min-w-0 rounded-3xl bg-white/95 backdrop-blur-sm border border-[#D4E6FA] p-6 sm:p-7 lg:p-8 shadow-[var(--shadow-soft)]">
            {/* Brand & Format Kicker */}
            <div className="inline-flex items-center gap-2 text-[12px] font-semibold text-[#2563B0] bg-[#EDF6FF] border border-[#D4E6FA] px-3 py-1 rounded-full">
              <span className="tracking-[0.06em] uppercase text-[#123461]">
                {productConfig.brandName || BRAND.name}
              </span>
              <span aria-hidden="true" className="text-[#9AC5F4]">
                ·
              </span>
              <span>Instant Digital Download</span>
            </div>

            {/* Balanced Display Product Title (2-line clamp with Read more toggle) */}
            <div className="mt-4">
              <h1
                ref={titleRef}
                className={`text-[1.5rem] sm:text-[1.75rem] leading-[1.28] font-bold tracking-[-0.015em] text-[#123461] [text-wrap:initial] ${
                  titleExpanded ? '' : 'line-clamp-2'
                }`}
              >
                {productConfig.title}
              </h1>

              {(titleHasOverflow || titleExpanded) && (
                <button
                  type="button"
                  onClick={() => setTitleExpanded((prev) => !prev)}
                  aria-expanded={titleExpanded}
                  className="mt-1.5 inline-flex items-center gap-1 text-[13px] font-semibold text-[#2563B0] hover:text-[#123461] transition-colors"
                >
                  <span>{titleExpanded ? 'Show less' : 'Read more'}</span>
                  {titleExpanded ? (
                    <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                </button>
              )}
            </div>

            {/* Clean Pricing Area (Only renders price once configured by owner on backend) */}
            {productConfig.sellingPrice !== null ? (
              <div className="mt-5 py-4 border-y border-[#E2EFFC]">
                <div className="flex items-baseline flex-wrap gap-3">
                  <span className="tabular-nums font-[var(--font-display)] text-[2rem] font-bold leading-none text-[#123461]">
                    {formatMoney(productConfig.sellingPrice, productConfig.currency)}
                  </span>

                  {productConfig.originalPrice !== null &&
                    productConfig.originalPrice > productConfig.sellingPrice && (
                      <span className="tabular-nums text-[16px] text-[#8AA2BC] line-through">
                        {formatMoney(productConfig.originalPrice, productConfig.currency)}
                      </span>
                    )}

                  {discountPercent !== null && (
                    <span className="text-[12px] font-semibold text-[#123461] bg-[#DCEEFF] border border-[#B8D9FA] px-2.5 py-0.5 rounded-md">
                      Save {discountPercent}%
                    </span>
                  )}

                  <span className="text-[12px] text-[#667E99] ml-auto">
                    {productConfig.currency} · Instant access
                  </span>
                </div>
              </div>
            ) : (
              <div className="mt-5 pt-4 border-t border-[#E2EFFC]" />
            )}

            {/* Clean 4-Point Scannable Value List */}
            <ul className="mt-5 space-y-3" aria-label="Key highlights">
              {CONCISE_HIGHLIGHTS.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 text-[14px] text-[#405975] leading-snug"
                >
                  <span className="mt-0.5 w-5 h-5 rounded-full bg-[#DCEEFF] text-[#2563B0] flex items-center justify-center shrink-0">
                    <Check className="w-3 h-3 stroke-[2.7]" aria-hidden="true" />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            {/* Direct SuperProfile External Checkout CTA (Same Tab, No Independent Cart/Form) */}
            <div className="mt-7">
              <SuperProfileCta
                superProfileUrl={productConfig.superProfileUrl}
                onUnavailable={onUnavailableCheckout}
                className="w-full h-14 px-6 rounded-xl bg-[#123461] hover:bg-[#0B2447] text-white font-semibold text-[14.5px] tracking-[0.05em] flex items-center justify-center gap-2.5 shadow-[var(--shadow-cta)] transition-all duration-150 hover:-translate-y-0.5 active:translate-y-0 whitespace-nowrap"
              >
                <span>{PURCHASE_META.ctaLabel}</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </SuperProfileCta>

              {/* Clear SuperProfile External Checkout Disclosure */}
              <div className="mt-3 flex items-center justify-center gap-1.5 text-[12.5px] text-[#405975] text-center">
                <Lock className="w-3.5 h-3.5 text-[#2563B0] shrink-0" aria-hidden="true" />
                <span>{PURCHASE_META.checkoutProviderNotice}</span>
              </div>
            </div>

            {/* Minimalist Trust Strip Below CTA */}
            <div className="mt-6 rounded-2xl bg-[#F5FAFF] border border-[#DCEBFF] p-4 space-y-2.5 text-[13px] text-[#405975]">
              <div className="flex items-center gap-2.5">
                <Zap className="w-4 h-4 text-[#2563B0] shrink-0" aria-hidden="true" />
                <span className="font-medium text-[#123461]">
                  {PURCHASE_META.trustItems[0]}
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[#2563B0] shrink-0" aria-hidden="true" />
                <span className="font-medium text-[#123461]">
                  {PURCHASE_META.trustItems[1]}
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <PackageCheck className="w-4 h-4 text-[#2563B0] shrink-0" aria-hidden="true" />
                <span className="font-medium text-[#123461]">
                  {PURCHASE_META.trustItems[2]}
                </span>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-end text-[12px]">
              <a
                href="#product-details"
                className="font-semibold text-[#123461] underline decoration-[#9AC5F4] underline-offset-4 hover:text-[#2563B0] transition-colors"
              >
                Read full details &darr;
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

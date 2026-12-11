import { useState } from 'react';
import { ArrowRight, ChevronDown, Lock, Zap } from 'lucide-react';
import {
  BRAND,
  PURCHASE_META,
  calculateDiscountPercent,
  formatMoney,
  getFaqItems,
  type EditableProductConfig,
} from '../data/product';
import { SafeImage } from './SafeImage';
import { SuperProfileCta } from './SuperProfileCta';

export function FaqSection({ brandName }: { brandName: string }) {
  const safeBrandName = brandName.trim() || BRAND.name;
  const faqItems = getFaqItems(safeBrandName);
  const [openId, setOpenId] = useState<string | null>(faqItems[0]?.id ?? null);

  return (
    <section
      id="faq"
      className="py-16 sm:py-24 bg-white border-t border-[#D9EBFF]"
    >
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="inline-flex items-center px-3.5 py-1 rounded-full bg-[#EDF6FF] border border-[#D4E6FA] text-[12px] font-semibold uppercase tracking-[0.08em] text-[#2563B0]">
            {safeBrandName} FAQ
          </span>
          <h2 className="mt-3.5 text-[1.5rem] sm:text-[1.75rem] leading-[1.24] font-bold tracking-[-0.015em] text-[#123461]">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="mt-10 divide-y divide-[#DFEEFD] border-y border-[#DFEEFD]">
          {faqItems.map((item) => {
            const isOpen = openId === item.id;
            const panelId = `faq-panel-${item.id}`;
            const buttonId = `faq-button-${item.id}`;

            return (
              <div key={item.id}>
                <h3>
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenId(isOpen ? null : item.id)}
                    className="w-full py-5 text-left flex items-center justify-between gap-4 text-[15.5px] sm:text-[16.5px] font-semibold text-[#123461] hover:text-[#2563B0] transition-colors"
                  >
                    <span>{item.question}</span>
                    <ChevronDown
                      className={`w-5 h-5 text-[#2563B0] shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : 'rotate-0'
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                </h3>
                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out ${
                    isOpen
                      ? 'grid-rows-[1fr] opacity-100'
                      : 'grid-rows-[0fr] opacity-0'
                  }`}
                >
                  <div className="overflow-hidden">
                    <p className="pb-5 pr-8 text-[14.5px] sm:text-[15px] leading-[1.7] text-[#405975]">
                      {item.answer}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function FinalCtaSection({
  productConfig,
  onUnavailableCheckout,
}: {
  productConfig: EditableProductConfig;
  onUnavailableCheckout: () => void;
}) {
  const safeBrandName = productConfig.brandName?.trim() || BRAND.name;
  const discountPercent = calculateDiscountPercent(
    productConfig.sellingPrice,
    productConfig.originalPrice
  );
  const coverSlide = productConfig.gallery[0];

  return (
    <section className="py-16 sm:py-24 bg-[#EEF6FF] border-t border-[#D9EBFF]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-[32px] bg-gradient-to-br from-white via-[#F6FAFF] to-[#E2F0FF] border border-[#C6DFFA] p-7 sm:p-10 lg:p-14 shadow-[var(--shadow-soft)]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center px-3.5 py-1 rounded-full bg-[#EDF6FF] border border-[#CDE3FC] text-[12px] font-semibold uppercase tracking-[0.08em] text-[#2563B0]">
                {safeBrandName} · Digital Download Collection
              </span>
              <h2 className="mt-3.5 text-[1.5rem] sm:text-[1.75rem] leading-[1.24] font-bold tracking-[-0.015em] text-[#123461]">
                Ready to Get Started?
              </h2>
              <p className="mt-3.5 text-[16px] leading-[1.68] text-[#405975] max-w-lg">
                Get instant digital access to {safeBrandName}&apos;s 1,500+ Romance Short Drama Videos Bundle across 15+ mini-series in vertical 9:16 format.
              </p>

              {productConfig.sellingPrice !== null && (
                <div className="mt-6 flex items-baseline flex-wrap gap-3">
                  <span className="tabular-nums font-[var(--font-display)] text-[2.15rem] font-bold text-[#123461]">
                    {formatMoney(productConfig.sellingPrice, productConfig.currency)}
                  </span>
                  {productConfig.originalPrice !== null &&
                    productConfig.originalPrice > productConfig.sellingPrice && (
                      <span className="tabular-nums text-base text-[#8AA2BC] line-through">
                        {formatMoney(productConfig.originalPrice, productConfig.currency)}
                      </span>
                    )}
                  {discountPercent !== null && (
                    <span className="text-[12.5px] font-semibold text-[#123461] bg-[#DCEEFF] border border-[#B8D9FA] px-2.5 py-0.5 rounded-md">
                      Save {discountPercent}%
                    </span>
                  )}
                </div>
              )}

              <div className="mt-7">
                <SuperProfileCta
                  superProfileUrl={productConfig.superProfileUrl}
                  onUnavailable={onUnavailableCheckout}
                  className="w-full sm:w-auto min-w-[260px] h-14 px-8 rounded-xl bg-[#123461] hover:bg-[#0B2447] text-white font-semibold text-[14.5px] tracking-[0.05em] inline-flex items-center justify-center gap-2.5 shadow-[var(--shadow-cta)] transition-all duration-150 hover:-translate-y-0.5 active:translate-y-0 whitespace-nowrap"
                >
                  <span>{PURCHASE_META.ctaLabel}</span>
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </SuperProfileCta>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[12.5px] font-medium text-[#405975]">
                <span className="inline-flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-[#2563B0]" aria-hidden="true" />
                  Instant Digital Access
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-[#2563B0]" aria-hidden="true" />
                  Secure Checkout via SuperProfile · No Physical Shipping
                </span>
              </div>
            </div>

            <div className="lg:col-span-5 flex justify-center">
              {coverSlide && (
                <div className="w-full max-w-[360px] rounded-3xl bg-white p-2.5 border border-[#CDE3FC] shadow-[var(--shadow-soft)]">
                  <div className="aspect-square rounded-[20px] overflow-hidden bg-[#F2F8FF]">
                    <SafeImage
                      src={
                        coverSlide.mediaType === 'video'
                          ? coverSlide.poster || '/mockups/buildup-01-bundle.svg'
                          : coverSlide.src
                      }
                      alt={coverSlide.alt}
                      fallbackTitle={`${safeBrandName} Romance Short Drama Bundle`}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

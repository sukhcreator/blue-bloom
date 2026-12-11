import { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import {
  PURCHASE_META,
  formatMoney,
  type EditableProductConfig,
} from '../data/product';
import { SuperProfileCta } from './SuperProfileCta';

interface MobileStickyBarProps {
  productConfig: EditableProductConfig;
  onUnavailableCheckout: () => void;
}

export function MobileStickyBar({
  productConfig,
  onUnavailableCheckout,
}: MobileStickyBarProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 560);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!visible) return null;

  return (
    <div className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-[#D4E6FA] px-4 py-2.5 shadow-[0_-10px_28px_-14px_rgba(18,52,97,0.18)]">
      <div className="flex items-center justify-between gap-3 max-w-lg mx-auto">
        <div className="min-w-0">
          <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#2563B0] truncate">
            Secure Checkout · SuperProfile
          </div>
          {productConfig.sellingPrice !== null ? (
            <div className="flex items-baseline gap-1.5">
              <span className="tabular-nums font-[var(--font-display)] text-lg font-bold text-[#123461] leading-none">
                {formatMoney(productConfig.sellingPrice, productConfig.currency)}
              </span>
              {productConfig.originalPrice !== null &&
                productConfig.originalPrice > productConfig.sellingPrice && (
                  <span className="tabular-nums text-xs text-[#8AA2BC] line-through">
                    {formatMoney(productConfig.originalPrice, productConfig.currency)}
                  </span>
                )}
            </div>
          ) : (
            <div className="text-[13px] font-semibold text-[#123461] truncate">
              1,500+ Drama Videos
            </div>
          )}
        </div>

        <SuperProfileCta
          superProfileUrl={productConfig.superProfileUrl}
          onUnavailable={onUnavailableCheckout}
          className="h-11 px-4 rounded-xl bg-[#123461] hover:bg-[#0B2447] text-white text-[12.5px] font-semibold tracking-[0.04em] inline-flex items-center justify-center gap-1.5 shadow-sm whitespace-nowrap shrink-0 active:scale-[0.98] transition-transform"
        >
          <span>{PURCHASE_META.ctaLabel}</span>
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </SuperProfileCta>
      </div>
    </div>
  );
}

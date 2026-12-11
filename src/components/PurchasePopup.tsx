import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import {
  getConciseProductName,
  type EditableProductConfig,
} from '../data/product';
import { SafeImage } from './SafeImage';

const BUYER_NAMES = [
  'Ananya K.',
  'Rohan M.',
  'Priya S.',
  'Aarav P.',
  'Sneha D.',
  'Kabir V.',
  'Meera R.',
  'Devansh T.',
  'Nisha G.',
  'Arjun B.',
  'Sophia L.',
  'Liam R.',
  'Ishaan C.',
  'Kavya N.',
];

const DISPLAY_DURATION_MS = 4600;

interface PurchasePopupProps {
  productConfig: EditableProductConfig;
}

export function PurchasePopup({ productConfig }: PurchasePopupProps) {
  const [visible, setVisible] = useState(false);
  const [buyerIndex, setBuyerIndex] = useState(() =>
    Math.floor(Math.random() * BUYER_NAMES.length)
  );
  const hideTimerRef = useRef<number | null>(null);
  const nextTimerRef = useRef<number | null>(null);
  const scheduleNextRef = useRef<((delayMs: number) => void) | null>(null);

  const enabled = Boolean(productConfig.salesPopupEnabled);
  const intervalSeconds = Math.max(
    10,
    Math.min(300, Math.round(productConfig.salesPopupIntervalSeconds || 25))
  );

  useEffect(() => {
    const clearTimers = () => {
      if (hideTimerRef.current !== null) {
        window.clearTimeout(hideTimerRef.current);
        hideTimerRef.current = null;
      }
      if (nextTimerRef.current !== null) {
        window.clearTimeout(nextTimerRef.current);
        nextTimerRef.current = null;
      }
    };

    if (!enabled) {
      clearTimers();
      scheduleNextRef.current = null;
      setVisible(false);
      return;
    }

    const scheduleCycle = (delayMs: number) => {
      clearTimers();
      nextTimerRef.current = window.setTimeout(() => {
        setBuyerIndex((prev) => (prev + 1) % BUYER_NAMES.length);
        setVisible(true);

        hideTimerRef.current = window.setTimeout(() => {
          setVisible(false);
          scheduleCycle(intervalSeconds * 1000);
        }, DISPLAY_DURATION_MS);
      }, delayMs);
    };

    scheduleNextRef.current = scheduleCycle;
    // First appearance uses min(interval, 10s), subsequent popups use exact configured interval
    scheduleCycle(Math.min(intervalSeconds, 10) * 1000);

    return () => {
      clearTimers();
      scheduleNextRef.current = null;
    };
  }, [enabled, intervalSeconds]);

  const handleDismiss = () => {
    setVisible(false);
    if (enabled && scheduleNextRef.current) {
      scheduleNextRef.current(intervalSeconds * 1000);
    }
  };

  if (!enabled) return null;

  const buyerName = BUYER_NAMES[buyerIndex] ?? BUYER_NAMES[0];
  const productName = getConciseProductName(productConfig.title);
  const coverSlide = productConfig.gallery[0];
  const thumbSrc =
    coverSlide?.mediaType === 'video'
      ? coverSlide.poster || '/mockups/buildup-01-bundle.svg'
      : coverSlide?.src || '/mockups/buildup-01-bundle.svg';

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed left-3 sm:left-4 bottom-[74px] lg:bottom-4 z-30 max-w-[272px] sm:max-w-[288px] transition-all duration-300 ease-out ${
        visible
          ? 'opacity-100 translate-y-0 pointer-events-auto'
          : 'opacity-0 translate-y-3 pointer-events-none'
      }`}
    >
      <div className="rounded-2xl bg-white/96 backdrop-blur-md border border-[#CDE3FC] p-2.5 pr-3 shadow-[0_14px_34px_-12px_rgba(18,52,97,0.24)] flex items-center gap-2.5">
        <div className="w-10 h-10 aspect-square rounded-xl overflow-hidden bg-[#F2F8FF] border border-[#DCEBFF] shrink-0">
          <SafeImage
            src={thumbSrc}
            alt={productName}
            fallbackTitle={productName}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1 text-[11.5px] leading-tight text-[#405975]">
            <CheckCircle2
              className="w-3 h-3 text-[#2563B0] shrink-0"
              aria-hidden="true"
            />
            <span className="font-semibold text-[#123461] truncate">
              {buyerName}
            </span>
            <span className="shrink-0 text-[#667E99]">bought</span>
          </div>
          <p className="mt-0.5 text-[11.5px] font-medium text-[#123461] leading-snug truncate">
            {productName}
          </p>
        </div>

        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Close purchase notification"
          className="self-start -mr-1 -mt-0.5 p-1 rounded-lg text-[#8AA2BC] hover:text-[#123461] hover:bg-[#F2F8FF] transition-colors shrink-0"
        >
          <X className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

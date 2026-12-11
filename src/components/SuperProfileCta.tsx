import type { ReactNode } from 'react';
import { getSafeSuperProfileUrl } from '../data/product';

interface SuperProfileCtaProps {
  superProfileUrl: string;
  onUnavailable?: () => void;
  className: string;
  children: ReactNode;
  ariaLabel?: string;
  onAfterTrigger?: () => void;
}

/**
 * Shared external checkout CTA for all "GET INSTANT ACCESS" buttons across the site.
 * Always navigates directly to the configured SuperProfile URL in the same browser tab.
 * Never opens a fake checkout form or collects payment details on Bluebloom.
 */
export function SuperProfileCta({
  superProfileUrl,
  onUnavailable,
  className,
  children,
  ariaLabel,
  onAfterTrigger,
}: SuperProfileCtaProps) {
  const safeUrl = getSafeSuperProfileUrl(superProfileUrl);

  if (safeUrl) {
    return (
      <a
        href={safeUrl}
        aria-label={ariaLabel}
        onClick={() => onAfterTrigger?.()}
        className={className}
      >
        {children}
      </a>
    );
  }

  return (
    <button
      type="button"
      aria-label={ariaLabel}
      onClick={() => {
        onAfterTrigger?.();
        onUnavailable?.();
      }}
      className={className}
    >
      {children}
    </button>
  );
}

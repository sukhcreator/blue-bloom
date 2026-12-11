import { useEffect, useState } from 'react';
import { Layers } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  loading?: 'eager' | 'lazy';
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackTitle = 'Bluebloom Preview',
  loading = 'eager',
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#DCEEFF] via-[#F4F9FF] to-[#CFE5FC]/70 text-[#123461] p-6 text-center ${className}`}
      >
        <div className="w-11 h-11 rounded-2xl bg-white/90 border border-[#C6DFFA] flex items-center justify-center mb-3 shadow-sm">
          <Layers className="w-5 h-5 text-[#2563B0]" aria-hidden="true" />
        </div>
        <span className="text-sm font-semibold tracking-tight">{fallbackTitle}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

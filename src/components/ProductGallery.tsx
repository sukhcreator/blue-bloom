import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Expand, Film, Play, X, ZoomIn } from 'lucide-react';
import type { GallerySlide } from '../data/product';
import { SafeImage } from './SafeImage';

interface ProductGalleryProps {
  slides: GallerySlide[];
  activeIndex: number;
  onChangeIndex: (index: number) => void;
  lightboxOpen: boolean;
  onOpenLightbox: (index?: number) => void;
  onCloseLightbox: () => void;
}

function getThumbSrc(slide: GallerySlide): string {
  if (slide.mediaType === 'video') {
    return slide.poster || '/mockups/buildup-03-platforms.svg';
  }
  return slide.src;
}

function VideoSlideStage({
  slide,
  compact = false,
}: {
  slide: GallerySlide;
  compact?: boolean;
}) {
  const hasVideo = Boolean(slide.src && slide.src.trim().length > 0);
  const posterSrc = slide.poster || '/mockups/buildup-03-platforms.svg';

  if (hasVideo) {
    return (
      <div className="relative w-full h-full bg-[#0A1E38] flex items-center justify-center">
        <video
          key={slide.src}
          src={slide.src}
          poster={posterSrc}
          controls
          playsInline
          preload="metadata"
          aria-label={slide.alt || slide.label}
          className="w-full h-full object-contain"
        >
          Your browser does not support video playback.
        </video>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full overflow-hidden bg-gradient-to-br from-[#0F3057] via-[#173F73] to-[#2563B0] flex items-center justify-center p-6 text-center select-none">
      <SafeImage
        src={posterSrc}
        alt={slide.alt}
        fallbackTitle={slide.label}
        className="absolute inset-0 w-full h-full object-cover opacity-20 mix-blend-luminosity scale-105"
      />
      <div className="relative z-10 max-w-xs rounded-3xl bg-white/12 backdrop-blur-md border border-white/25 px-6 py-7 shadow-2xl">
        <div
          className={`mx-auto rounded-full bg-white text-[#123461] flex items-center justify-center shadow-lg ${
            compact ? 'w-14 h-14' : 'w-16 h-16'
          }`}
        >
          <Play className="w-6 h-6 fill-[#123461] ml-0.5" aria-hidden="true" />
        </div>
        <div className="mt-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 border border-white/25 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#D9EEFF]">
          <Film className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Vertical 9:16 Sample</span>
        </div>
        <h3 className="mt-3 font-[var(--font-display)] text-[1.25rem] sm:text-[1.4rem] font-bold text-white leading-snug">
          {slide.label || 'Sample Video'}
        </h3>
        <p className="mt-1.5 text-[13px] leading-relaxed text-[#DCEEFF]">
          Romance short drama episode preview — coming soon.
        </p>
      </div>
    </div>
  );
}

export function ProductGallery({
  slides,
  activeIndex,
  onChangeIndex,
  lightboxOpen,
  onOpenLightbox,
  onCloseLightbox,
}: ProductGalleryProps) {
  const [zoomActive, setZoomActive] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });

  const touchStartX = useRef<number | null>(null);
  const touchDeltaX = useRef<number>(0);
  const [dragOffset, setDragOffset] = useState(0);

  const mobileThumbRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const total = slides.length;
  const activeSlide = slides[activeIndex] ?? slides[0];
  const isVideoSlide = activeSlide?.mediaType === 'video';

  const goPrev = useCallback(() => {
    onChangeIndex((activeIndex - 1 + total) % total);
  }, [activeIndex, total, onChangeIndex]);

  const goNext = useCallback(() => {
    onChangeIndex((activeIndex + 1) % total);
  }, [activeIndex, total, onChangeIndex]);

  // Keep mobile active thumbnail centered smoothly when swiping
  useEffect(() => {
    const thumb = mobileThumbRefs.current[activeIndex];
    if (thumb) {
      thumb.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  }, [activeIndex]);

  // Keyboard navigation inside Lightbox
  useEffect(() => {
    if (!lightboxOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCloseLightbox();
      if (event.key === 'ArrowLeft') goPrev();
      if (event.key === 'ArrowRight') goNext();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [lightboxOpen, goPrev, goNext, onCloseLightbox]);

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    if (isVideoSlide) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    setZoomOrigin({
      x: Math.max(0, Math.min(100, x)),
      y: Math.max(0, Math.min(100, y)),
    });
  };

  // Mobile swipe handlers
  const handleTouchStart = (event: React.TouchEvent<HTMLDivElement>) => {
    touchStartX.current = event.touches[0].clientX;
    touchDeltaX.current = 0;
  };

  const handleTouchMove = (event: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null) return;
    const delta = event.touches[0].clientX - touchStartX.current;
    touchDeltaX.current = delta;
    setDragOffset(Math.max(-90, Math.min(90, delta)));
  };

  const handleTouchEnd = () => {
    if (touchStartX.current === null) return;
    const threshold = 42;
    if (touchDeltaX.current <= -threshold) {
      goNext();
    } else if (touchDeltaX.current >= threshold) {
      goPrev();
    }
    touchStartX.current = null;
    touchDeltaX.current = 0;
    setDragOffset(0);
  };

  return (
    <div className="w-full min-w-0">
      {/* DESKTOP GALLERY: 1:1 Vertical left thumbnails + 1:1 Main zoomable square preview */}
      <div className="hidden lg:flex items-start gap-4">
        {/* Vertical Left 1:1 Thumbnails */}
        <div
          className="flex flex-col gap-3 w-[82px] shrink-0"
          role="tablist"
          aria-label="Product preview thumbnails"
        >
          {slides.map((slide, idx) => {
            const isSelected = idx === activeIndex;
            const slideIsVideo = slide.mediaType === 'video';
            return (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-label={`View ${slideIsVideo ? 'sample video' : `image ${idx + 1}`}: ${slide.label}`}
                onClick={() => onChangeIndex(idx)}
                className={`group relative aspect-square w-full rounded-xl overflow-hidden bg-white transition-all duration-150 ${
                  isSelected
                    ? 'border-2 border-[#2563B0] ring-2 ring-[#CFE5FC] shadow-sm'
                    : 'border border-[#D4E6FA] opacity-80 hover:opacity-100 hover:border-[#8CBDF5]'
                }`}
              >
                <SafeImage
                  src={getThumbSrc(slide)}
                  alt={slide.alt}
                  fallbackTitle={slide.label}
                  className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105"
                />
                {slideIsVideo && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 bg-[#0F3057]/40 flex flex-col items-center justify-center gap-0.5"
                  >
                    <span className="w-7 h-7 rounded-full bg-white/95 text-[#123461] flex items-center justify-center shadow-sm">
                      <Play className="w-3.5 h-3.5 fill-[#123461] ml-0.5" />
                    </span>
                    <span className="text-[9px] font-bold uppercase tracking-[0.08em] text-white drop-shadow-xs">
                      Video
                    </span>
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Large 1:1 Square Main Preview Frame */}
        <div className="flex-1 min-w-0 max-w-[580px]">
          <div
            className="group relative aspect-square w-full rounded-2xl overflow-hidden bg-white border border-[#CDE3FC] shadow-[var(--shadow-soft)] select-none"
            onMouseEnter={() => {
              if (!isVideoSlide) setZoomActive(true);
            }}
            onMouseLeave={() => setZoomActive(false)}
            onMouseMove={handleMouseMove}
          >
            {isVideoSlide ? (
              <VideoSlideStage slide={activeSlide} />
            ) : (
              <button
                type="button"
                onClick={() => onOpenLightbox(activeIndex)}
                aria-label={`Open full-screen preview of ${activeSlide.label}`}
                className="block w-full h-full text-left cursor-zoom-in"
              >
                <div
                  key={activeSlide.id}
                  className="w-full h-full transition-transform duration-200 ease-out"
                  style={{
                    transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                    transform: zoomActive ? 'scale(1.6)' : 'scale(1)',
                  }}
                >
                  <SafeImage
                    src={activeSlide.src}
                    alt={activeSlide.alt}
                    fallbackTitle={activeSlide.label}
                    className="w-full h-full object-cover"
                  />
                </div>
              </button>
            )}

            {/* Previous / Next Navigation Arrows */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goPrev();
              }}
              aria-label="Previous product slide"
              className="absolute left-3.5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/95 backdrop-blur-sm border border-[#CDE3FC] text-[#123461] flex items-center justify-center shadow-md opacity-0 group-hover:opacity-100 focus:opacity-100 hover:bg-[#F2F8FF] transition-all duration-150"
            >
              <ChevronLeft className="w-5 h-5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goNext();
              }}
              aria-label="Next product slide"
              className="absolute right-3.5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/95 backdrop-blur-sm border border-[#CDE3FC] text-[#123461] flex items-center justify-center shadow-md opacity-0 group-hover:opacity-100 focus:opacity-100 hover:bg-[#F2F8FF] transition-all duration-150"
            >
              <ChevronRight className="w-5 h-5" aria-hidden="true" />
            </button>

            {/* Subtle Hover Zoom & Counter (hidden on bottom of active video player so native controls stay unobstructed) */}
            {!isVideoSlide ? (
              <div className="pointer-events-none absolute bottom-3.5 left-3.5 right-3.5 flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/94 backdrop-blur-sm text-[12px] font-medium text-[#123461] border border-[#D4E6FA] shadow-sm">
                  <ZoomIn className="w-3.5 h-3.5 text-[#2563B0]" aria-hidden="true" />
                  <span>Hover to zoom · Click to expand</span>
                </span>

                <span className="tabular-nums px-2.5 py-1.5 rounded-lg bg-[#0F3057]/90 backdrop-blur-sm text-[12px] font-medium text-white">
                  {activeIndex + 1} / {total}
                </span>
              </div>
            ) : (
              <div className="pointer-events-none absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-3 z-20">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#0F3057]/85 backdrop-blur-sm text-[11.5px] font-semibold text-white border border-white/15">
                  <Film className="w-3.5 h-3.5 text-[#8CC4FF]" aria-hidden="true" />
                  <span>Sample Video</span>
                </span>
                <span className="tabular-nums px-2.5 py-1 rounded-lg bg-[#0F3057]/85 backdrop-blur-sm text-[12px] font-medium text-white border border-white/15">
                  {activeIndex + 1} / {total}
                </span>
              </div>
            )}
          </div>

          {/* Caption Row below main 1:1 preview */}
          <div className="mt-3 flex items-center justify-between gap-4 px-0.5">
            <p className="text-[12.5px] text-[#667E99] leading-snug truncate">
              <span className="font-semibold text-[#123461]">{activeSlide.label}</span>
              <span aria-hidden="true" className="mx-1.5 text-[#B8D9FA]">
                ·
              </span>
              <span>{activeSlide.caption}</span>
            </p>
            <button
              type="button"
              onClick={() => onOpenLightbox(activeIndex)}
              className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#123461] hover:text-[#2563B0] transition-colors whitespace-nowrap shrink-0"
            >
              <Expand className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Full screen</span>
            </button>
          </div>
        </div>
      </div>

      {/* MOBILE & TABLET GALLERY: 1:1 Touch-swipeable carousel + 1/6 counter + 1:1 horizontal thumbnails */}
      <div className="lg:hidden w-full max-w-[540px] mx-auto">
        <div
          className="relative aspect-square w-full rounded-2xl overflow-hidden bg-white border border-[#CDE3FC] shadow-[var(--shadow-soft)] touch-pan-y"
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          {isVideoSlide ? (
            <div
              className="w-full h-full transition-transform duration-200 ease-out"
              style={{ transform: `translateX(${dragOffset}px)` }}
            >
              <VideoSlideStage slide={activeSlide} compact />
            </div>
          ) : (
            <button
              type="button"
              onClick={() => onOpenLightbox(activeIndex)}
              aria-label={`Expand product image ${activeIndex + 1} of ${total}: ${activeSlide.label}`}
              className="block w-full h-full"
            >
              <div
                className="w-full h-full transition-transform duration-200 ease-out"
                style={{ transform: `translateX(${dragOffset}px)` }}
              >
                <SafeImage
                  src={activeSlide.src}
                  alt={activeSlide.alt}
                  fallbackTitle={activeSlide.label}
                  className="w-full h-full object-cover"
                />
              </div>
            </button>
          )}

          {/* Touch-friendly Prev/Next Controls */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              goPrev();
            }}
            aria-label="Previous slide"
            className="absolute left-2.5 top-[44%] -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/95 border border-[#CDE3FC] text-[#123461] flex items-center justify-center shadow-sm active:scale-95 transition-transform"
          >
            <ChevronLeft className="w-5 h-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              goNext();
            }}
            aria-label="Next slide"
            className="absolute right-2.5 top-[44%] -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/95 border border-[#CDE3FC] text-[#123461] flex items-center justify-center shadow-sm active:scale-95 transition-transform"
          >
            <ChevronRight className="w-5 h-5" aria-hidden="true" />
          </button>

          {/* Mobile Pagination Counter (placed at top on video slides to keep native controls clear) */}
          <div
            className={`pointer-events-none absolute left-3 right-3 flex items-center justify-between z-20 ${
              isVideoSlide ? 'top-3' : 'bottom-3'
            }`}
          >
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/94 backdrop-blur-sm text-[11.5px] font-semibold text-[#123461] border border-[#D4E6FA]">
              {isVideoSlide && <Film className="w-3 h-3 text-[#2563B0]" aria-hidden="true" />}
              <span>{activeSlide.label}</span>
            </span>
            <span className="tabular-nums px-2.5 py-1 rounded-lg bg-[#0F3057]/90 text-[12px] font-semibold text-white">
              {activeIndex + 1}/{total}
            </span>
          </div>
        </div>

        {/* Horizontal Touch-Friendly 1:1 Thumbnail Strip */}
        <div
          className="mt-3 flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-1"
          role="tablist"
          aria-label="Swipe or tap thumbnails"
        >
          {slides.map((slide, idx) => {
            const isSelected = idx === activeIndex;
            const slideIsVideo = slide.mediaType === 'video';
            return (
              <button
                key={slide.id}
                ref={(el) => {
                  mobileThumbRefs.current[idx] = el;
                }}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-label={`Select preview ${idx + 1}: ${slide.label}`}
                onClick={() => onChangeIndex(idx)}
                className={`relative shrink-0 w-[64px] h-[64px] aspect-square rounded-xl overflow-hidden bg-white transition-all duration-150 ${
                  isSelected
                    ? 'border-2 border-[#2563B0] ring-2 ring-[#CFE5FC]'
                    : 'border border-[#D4E6FA] opacity-80'
                }`}
              >
                <SafeImage
                  src={getThumbSrc(slide)}
                  alt={slide.alt}
                  fallbackTitle={slide.label}
                  className="w-full h-full object-cover"
                />
                {slideIsVideo && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 bg-[#0F3057]/40 flex items-center justify-center"
                  >
                    <span className="w-6 h-6 rounded-full bg-white/95 text-[#123461] flex items-center justify-center shadow-sm">
                      <Play className="w-3 h-3 fill-[#123461] ml-0.5" />
                    </span>
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* FULL-SCREEN INTERACTIVE LIGHTBOX */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#0A1E38]/94 backdrop-blur-md flex flex-col justify-between p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Full-screen product gallery viewer"
          onClick={onCloseLightbox}
        >
          {/* Lightbox Top Bar */}
          <div
            className="flex items-center justify-between gap-4 text-white max-w-5xl w-full mx-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2.5 text-sm">
                <span className="tabular-nums font-semibold text-[#A9D4FF]">
                  {activeIndex + 1} / {total}
                </span>
                <span aria-hidden="true" className="text-white/35">
                  ·
                </span>
                <span className="font-semibold truncate">{activeSlide.label}</span>
              </div>
              <p className="text-xs sm:text-sm text-white/75 truncate mt-0.5">
                {activeSlide.caption}
              </p>
            </div>
            <button
              type="button"
              onClick={onCloseLightbox}
              aria-label="Close full-screen viewer"
              className="w-11 h-11 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Lightbox 1:1 Main Preview & Prev/Next Arrows */}
          <div
            className="relative flex-1 flex items-center justify-center my-4 max-w-4xl w-full mx-auto min-h-0"
            onClick={(e) => e.stopPropagation()}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
          >
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous slide in lightbox"
              className="absolute left-0 sm:-left-4 z-20 w-11 h-11 rounded-full bg-white text-[#123461] hover:bg-[#F2F8FF] flex items-center justify-center shadow-lg transition-transform active:scale-95"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <div className="aspect-square h-full max-h-[72vh] max-w-[90vw] rounded-2xl overflow-hidden bg-white shadow-2xl border border-white/15">
              {isVideoSlide ? (
                <VideoSlideStage slide={activeSlide} />
              ) : (
                <SafeImage
                  src={activeSlide.src}
                  alt={activeSlide.alt}
                  fallbackTitle={activeSlide.label}
                  className="w-full h-full object-contain"
                />
              )}
            </div>

            <button
              type="button"
              onClick={goNext}
              aria-label="Next slide in lightbox"
              className="absolute right-0 sm:-right-4 z-20 w-11 h-11 rounded-full bg-white text-[#123461] hover:bg-[#F2F8FF] flex items-center justify-center shadow-lg transition-transform active:scale-95"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          {/* Lightbox Bottom 1:1 Thumbnail Bar */}
          <div
            className="flex items-center justify-center gap-2.5 overflow-x-auto no-scrollbar max-w-2xl mx-auto w-full pb-1"
            onClick={(e) => e.stopPropagation()}
          >
            {slides.map((slide, idx) => {
              const isSelected = idx === activeIndex;
              const slideIsVideo = slide.mediaType === 'video';
              return (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => onChangeIndex(idx)}
                  aria-label={`Jump to slide ${idx + 1}: ${slide.label}`}
                  className={`relative shrink-0 w-14 h-14 aspect-square rounded-lg overflow-hidden transition-all ${
                    isSelected
                      ? 'ring-2 ring-[#8CC4FF] opacity-100 scale-105'
                      : 'opacity-50 hover:opacity-85'
                  }`}
                >
                  <SafeImage
                    src={getThumbSrc(slide)}
                    alt={slide.alt}
                    fallbackTitle={slide.label}
                    className="w-full h-full object-cover"
                  />
                  {slideIsVideo && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 bg-[#0F3057]/45 flex items-center justify-center"
                    >
                      <Play className="w-4 h-4 fill-white text-white ml-0.5" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

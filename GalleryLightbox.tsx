import React, { useEffect } from 'react';
import { X, ChevronLeft, ChevronRight, MapPin } from 'lucide-react';
import type { Destination } from '../data/destinations';

interface GalleryLightboxProps {
  destinations: Destination[];
  activeIndex: number | null;
  onClose: () => void;
  onChangeIndex: (index: number) => void;
  onOpenDetails: (destination: Destination) => void;
}

export const GalleryLightbox: React.FC<GalleryLightboxProps> = ({
  destinations,
  activeIndex,
  onClose,
  onChangeIndex,
  onOpenDetails,
}) => {
  const destination = activeIndex !== null ? destinations[activeIndex] : null;

  useEffect(() => {
    if (activeIndex === null) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
      if (event.key === 'ArrowRight') {
        onChangeIndex((activeIndex + 1) % destinations.length);
      }
      if (event.key === 'ArrowLeft') {
        onChangeIndex((activeIndex - 1 + destinations.length) % destinations.length);
      }
    };
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeIndex, destinations.length, onChangeIndex, onClose]);

  if (activeIndex === null || !destination) return null;

  const goPrev = () =>
    onChangeIndex((activeIndex - 1 + destinations.length) % destinations.length);
  const goNext = () => onChangeIndex((activeIndex + 1) % destinations.length);

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col justify-between bg-[#0B1B16]/97 p-4 backdrop-blur-md sm:p-6 lg:p-8"
      role="dialog"
      aria-modal="true"
      aria-label={`${destination.name} gallery preview`}
      onClick={onClose}
    >
      {/* Top Cinematic Header Bar */}
      <div
        className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 text-xs text-[#D3C9B7]">
          <span className="tabular-nums font-medium tracking-[0.18em] text-[#C6A15B]">
            {String(activeIndex + 1).padStart(2, '0')} / {String(destinations.length).padStart(2, '0')}
          </span>
          <span aria-hidden="true" className="hidden sm:inline">
            ·
          </span>
          <span className="hidden text-[#D3C9B7] sm:inline">
            Use arrow keys to browse · Esc to close
          </span>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close gallery view"
          className="inline-flex h-10 items-center gap-2 border border-[#F3EBDD]/25 bg-[#142D26]/90 px-3.5 text-xs font-medium tracking-wider text-[#F3EBDD] uppercase transition-colors hover:border-[#C6A15B] hover:text-[#C6A15B]"
        >
          <span className="hidden sm:inline">Close</span>
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Centered Uncropped Image Stage */}
      <div
        className="relative mx-auto my-4 flex w-full max-w-6xl flex-1 items-center justify-center gap-3 sm:gap-5"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={goPrev}
          aria-label="Previous photograph"
          className="hidden h-12 w-12 shrink-0 items-center justify-center border border-[#F3EBDD]/22 bg-[#142D26]/85 text-[#F3EBDD] transition-colors hover:border-[#C6A15B] hover:text-[#C6A15B] sm:flex"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        <figure className="flex max-h-[66vh] w-full flex-1 items-center justify-center overflow-hidden">
          <img
            key={destination.image}
            src={destination.image}
            alt={`${destination.name} in ${destination.region}, Maharashtra`}
            referrerPolicy="no-referrer"
            className="max-h-[66vh] w-auto max-w-full border border-[#C6A15B]/35 bg-[#0E211C] object-contain shadow-[0_28px_70px_-16px_rgba(0,0,0,0.92)]"
          />
        </figure>

        <button
          type="button"
          onClick={goNext}
          aria-label="Next photograph"
          className="hidden h-12 w-12 shrink-0 items-center justify-center border border-[#F3EBDD]/22 bg-[#142D26]/85 text-[#F3EBDD] transition-colors hover:border-[#C6A15B] hover:text-[#C6A15B] sm:flex"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      {/* Bottom Caption & Controls */}
      <div
        className="mx-auto w-full max-w-5xl border-t border-[#F3EBDD]/14 pt-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#D3C9B7]">
              <span className="font-medium tracking-[0.14em] text-[#C6A15B] uppercase">
                {destination.category}
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 text-[#F3EBDD]/90">
                <MapPin className="h-3 w-3 text-[#C6A15B]" />
                {destination.region}
              </span>
              <span aria-hidden="true">·</span>
              <span>{destination.duration}</span>
            </div>
            <h3 className="mt-1 font-heading text-2xl font-medium text-[#F3EBDD] sm:text-3xl">
              {destination.name}
            </h3>
            <p className="mt-1 hidden text-xs leading-relaxed text-[#D3C9B7] sm:block">
              {destination.description}
            </p>
          </div>

          <div className="flex w-full items-center justify-between gap-2 sm:w-auto sm:justify-end">
            <div className="flex items-center gap-2 sm:hidden">
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous photograph"
                className="flex h-10 w-10 items-center justify-center border border-[#F3EBDD]/22 bg-[#142D26] text-[#F3EBDD]"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next photograph"
                className="flex h-10 w-10 items-center justify-center border border-[#F3EBDD]/22 bg-[#142D26] text-[#F3EBDD]"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenDetails(destination);
              }}
              className="border border-[#C6A15B] bg-[#C6A15B] px-4 py-2.5 text-xs font-semibold tracking-wide text-[#142D26] transition-colors hover:bg-[#D7B574] whitespace-nowrap shrink-0"
            >
              View Travel Guide
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

import React, { useEffect } from 'react';
import { X, Plus, Check, MapPin, Calendar, Clock, Compass, Heart } from 'lucide-react';
import type { Destination } from '../data/destinations';
import { DestinationArtwork } from './DestinationArtwork';

interface DestinationModalProps {
  destination: Destination | null;
  isInTrip: boolean;
  isFavourite: boolean;
  onClose: () => void;
  onAddToTrip: (destination: Destination) => void;
  onToggleFavourite: (destination: Destination) => void;
}

export const DestinationModal: React.FC<DestinationModalProps> = ({
  destination,
  isInTrip,
  isFavourite,
  onClose,
  onAddToTrip,
  onToggleFavourite,
}) => {
  useEffect(() => {
    if (!destination) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [destination, onClose]);

  if (!destination) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0E211C]/82 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="destination-dialog-title"
      onClick={onClose}
    >
      <div
        className="relative max-h-[88vh] w-full max-w-2xl overflow-y-auto border border-[#C6A15B]/55 bg-[#FFFDF7] text-[#252B27] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close destination details"
          className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center border border-[#F3EBDD]/30 bg-[#142D26]/88 text-[#F3EBDD] transition-colors hover:border-[#C6A15B] hover:text-[#C6A15B]"
        >
          <X className="h-5 w-5" />
        </button>

        <DestinationArtwork destination={destination} className="h-52 w-full sm:h-60" large />

        <div className="p-6 sm:p-8">
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-[#8B6B2E]">
            <span>{destination.category}</span>
            <span aria-hidden="true" className="text-[#4E5650]/50">
              ·
            </span>
            <span className="inline-flex items-center gap-1 text-[#4E5650]">
              <MapPin className="h-3.5 w-3.5 text-[#8B6B2E]" />
              {destination.region}
            </span>
          </div>

          <h2
            id="destination-dialog-title"
            className="text-3xl font-medium text-[#142D26] sm:text-4xl"
          >
            {destination.name}
          </h2>

          <p className="mt-3 text-sm leading-relaxed text-[#4E5650] sm:text-[15px]">
            {destination.description}
          </p>

          <div className="mt-6 grid gap-3 border-y border-[#142D26]/12 py-5 sm:grid-cols-3">
            <div>
              <p className="flex items-center gap-1.5 text-xs text-[#4E5650]">
                <Calendar className="h-3.5 w-3.5 text-[#8B6B2E]" />
                Best Season
              </p>
              <p className="mt-1 text-sm font-semibold text-[#252B27]">
                {destination.visitorInfo.bestSeason}
              </p>
            </div>
            <div>
              <p className="flex items-center gap-1.5 text-xs text-[#4E5650]">
                <Clock className="h-3.5 w-3.5 text-[#8B6B2E]" />
                Duration
              </p>
              <p className="mt-1 text-sm font-semibold text-[#252B27]">
                {destination.visitorInfo.recommendedDuration}
              </p>
            </div>
            <div>
              <p className="flex items-center gap-1.5 text-xs text-[#4E5650]">
                <Compass className="h-3.5 w-3.5 text-[#8B6B2E]" />
                Transport
              </p>
              <p className="mt-1 text-sm font-semibold text-[#252B27]">
                {destination.visitorInfo.transport}
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-6">
            <div>
              <h3 className="text-2xl font-medium text-[#142D26]">How to Reach</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#4E5650]">
                {destination.howToReach}
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <h3 className="text-2xl font-medium text-[#142D26]">Travel Tips</h3>
                <ul className="mt-2 space-y-2 text-sm text-[#4E5650]">
                  {destination.travelTips.map((tip) => (
                    <li key={tip} className="flex items-start gap-2.5">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C6A15B]" />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-2xl font-medium text-[#142D26]">Nearby Attractions</h3>
                <ul className="mt-2 space-y-2 text-sm text-[#4E5650]">
                  {destination.nearbyAttractions.map((place) => (
                    <li key={place} className="flex items-start gap-2.5">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#214638]" />
                      <span>{place}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-[#142D26]/12 pt-6">
            <button
              type="button"
              onClick={() => onAddToTrip(destination)}
              className={`inline-flex items-center gap-2 border px-5 py-2.5 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                isInTrip
                  ? 'border-[#214638] bg-[#214638] text-[#F3EBDD] hover:bg-[#142D26]'
                  : 'border-[#C6A15B] bg-[#C6A15B] text-[#142D26] hover:bg-[#D7B574]'
              }`}
            >
              {isInTrip ? (
                <>
                  <Check className="h-4 w-4" />
                  Added to Trip
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" />
                  Add to My Trip
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => onToggleFavourite(destination)}
              aria-pressed={isFavourite}
              className={`inline-flex items-center gap-2 border px-5 py-2.5 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                isFavourite
                  ? 'border-[#C6A15B] bg-[#142D26] text-[#D7B574] hover:bg-[#214638]'
                  : 'border-[#142D26]/25 bg-transparent text-[#142D26] hover:border-[#C6A15B] hover:bg-[#F3EBDD]'
              }`}
            >
              <Heart
                className={`h-4 w-4 transition-transform duration-200 ${
                  isFavourite ? 'heart-pop fill-current text-[#C6A15B]' : 'text-[#8B6B2E]'
                }`}
              />
              {isFavourite ? 'Saved' : 'Save Favourite'}
            </button>

            <a
              href={`https://www.google.com/maps/dir/?api=1&destination=${destination.coords[0]},${destination.coords[1]}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 border border-[#142D26]/25 px-5 py-2.5 text-sm font-medium text-[#142D26] transition-colors hover:border-[#C6A15B] hover:bg-[#F3EBDD] whitespace-nowrap shrink-0"
            >
              <Compass className="h-4 w-4 text-[#8B6B2E]" />
              Get Directions
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

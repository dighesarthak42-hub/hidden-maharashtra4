import React, { useState } from 'react';
import { MapPin } from 'lucide-react';
import type { Destination } from '../data/destinations';

interface DestinationArtworkProps {
  destination: Destination;
  className?: string;
  showCoords?: boolean;
  large?: boolean;
  variant?: 'main' | 'nearby';
  fit?: 'cover' | 'contain';
}

const HERO_IMAGE_PATH = '/src/assets/images/hero_maharashtra_1798032164838.jpg';

export const HeroBackdrop: React.FC = () => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-br from-[#0E211C] via-[#142D26] to-[#214638]"
      />
    );
  }

  return (
    <img
      src={HERO_IMAGE_PATH}
      alt="Historic hill fort overlooking the Sahyadri mountains of Maharashtra at sunrise"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="absolute inset-0 h-full w-full object-cover object-center"
    />
  );
};

export const DestinationArtwork: React.FC<DestinationArtworkProps> = ({
  destination,
  className = '',
  showCoords = false,
  large = false,
  variant = 'main',
  fit = 'cover',
}) => {
  const [hasError, setHasError] = useState(false);
  const src = variant === 'nearby' ? destination.nearbyImage : destination.image;

  return (
    <div
      className={`relative overflow-hidden bg-[#142D26] select-none ${className}`}
    >
      {!hasError ? (
        <img
          src={src}
          alt={`${destination.name} in ${destination.region}, Maharashtra`}
          loading={large ? 'eager' : 'lazy'}
          referrerPolicy="no-referrer"
          onError={() => setHasError(true)}
          className={`h-full w-full block ${
            fit === 'contain' ? 'object-contain bg-[#0E211C]' : 'object-cover object-center'
          }`}
        />
      ) : (
        <div
          className="flex h-full w-full flex-col items-center justify-center gap-2 p-6 text-center bg-gradient-to-br from-[#214638] to-[#142D26]"
        >
          <MapPin className="h-6 w-6 text-[#C6A15B]" />
          <span className="font-heading text-xl text-[#F3EBDD]">{destination.name}</span>
          <span className="text-xs text-[#D3C9B7]">{destination.region}</span>
        </div>
      )}

      {showCoords && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-[#0E211C]/88 via-[#142D26]/30 to-transparent px-4 py-3 text-[11px] text-[#F3EBDD]/90">
          <span className="font-medium tracking-wide">{destination.elevationOrDetail}</span>
          <span className="tabular-nums text-[#D3C9B7]">
            {destination.coords[0].toFixed(2)}° N, {destination.coords[1].toFixed(2)}° E
          </span>
        </div>
      )}
    </div>
  );
};

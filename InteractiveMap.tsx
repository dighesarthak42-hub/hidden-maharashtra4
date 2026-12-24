import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import {
  MapPin,
  Search,
  Navigation,
  Share2,
  Compass,
  Eye,
  X,
  Loader2,
} from 'lucide-react';
import {
  DESTINATIONS,
  DESTINATION_CATEGORIES,
  type Destination,
  type DestinationCategory,
} from '../data/destinations';
import { DestinationArtwork } from './DestinationArtwork';

interface InteractiveMapProps {
  onOpenDetails: (destination: Destination) => void;
  onNotify: (message: string, tone?: 'info' | 'warning') => void;
}

const CATEGORY_LABELS: Record<'All' | DestinationCategory, string> = {
  All: 'All Places',
  Fort: 'Forts',
  Temple: 'Temples',
  Cave: 'Caves',
  Waterfall: 'Waterfalls',
  Coast: 'Beaches',
  Nature: 'Nature',
  Wildlife: 'Wildlife',
  Lake: 'Lakes',
  'Hill Station': 'Hill Stations',
};

function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const earthRadius = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return earthRadius * c;
}

function createPinIcon(color: string, active = false): L.DivIcon {
  const size = active ? 32 : 26;
  const ringStroke = active ? '#F3EBDD' : '#D7B574';
  return L.divIcon({
    className: 'hm-map-pin',
    html: `
      <svg width="${size}" height="${size + 10}" viewBox="0 0 26 36" fill="none" xmlns="http://www.w3.org/2000/svg" style="filter: drop-shadow(0 4px 8px rgba(10,25,20,0.55));">
        <path d="M13 1C6.37 1 1 6.37 1 13C1 22.2 13 34 13 34C13 34 25 22.2 25 13C25 6.37 19.63 1 13 1Z" fill="${color}" stroke="#0E211C" stroke-width="1.6"/>
        <circle cx="13" cy="12.5" r="5.6" fill="#142D26" stroke="${ringStroke}" stroke-width="1.2" stroke-opacity="0.9"/>
        <circle cx="13" cy="12.5" r="2.2" fill="${color}"/>
      </svg>
    `,
    iconSize: [size, size + 10],
    iconAnchor: [size / 2, size + 10],
    popupAnchor: [0, -(size + 6)],
  });
}

export const InteractiveMap: React.FC<InteractiveMapProps> = ({
  onOpenDetails,
  onNotify,
}) => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerLayerRef = useRef<L.LayerGroup | null>(null);
  const userLayerRef = useRef<L.LayerGroup | null>(null);
  const markersByIdRef = useRef<Map<number, L.Marker>>(new Map());

  const [selectedCategory, setSelectedCategory] = useState<'All' | DestinationCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [locationMessage, setLocationMessage] = useState('');
  const [isLocating, setIsLocating] = useState(false);
  const [tilesLoaded, setTilesLoaded] = useState(false);
  const [referencePoint, setReferencePoint] = useState<{
    lat: number;
    lon: number;
    label: string;
    cityKey?: string;
  } | null>(null);

  // Initialize Leaflet map once
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = L.map(mapContainerRef.current, {
      scrollWheelZoom: false,
    }).setView([19.2, 75.2], 6);

    const tileLayer = L.tileLayer('https://{s}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors, HOT',
      subdomains: 'abc',
      maxZoom: 19,
    });

    tileLayer.on('load', () => setTilesLoaded(true));
    tileLayer.addTo(map);

    mapRef.current = map;
    markerLayerRef.current = L.layerGroup().addTo(map);
    userLayerRef.current = L.layerGroup().addTo(map);

    return () => {
      map.remove();
      mapRef.current = null;
      markerLayerRef.current = null;
      userLayerRef.current = null;
      markersByIdRef.current.clear();
    };
  }, []);

  // Update markers whenever category changes
  useEffect(() => {
    const map = mapRef.current;
    const layer = markerLayerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();
    markersByIdRef.current.clear();

    const filtered =
      selectedCategory === 'All'
        ? DESTINATIONS
        : DESTINATIONS.filter((place) => place.category === selectedCategory);

    filtered.forEach((place) => {
      const marker = L.marker(place.coords, {
        icon: createPinIcon('#C6A15B'),
      });

      const popupContent = document.createElement('div');
      popupContent.style.minWidth = '185px';
      popupContent.style.padding = '2px 0';
      popupContent.innerHTML = `
        <div style="font-size: 10px; letter-spacing: 0.14em; text-transform: uppercase; color: #C6A15B; font-weight: 600;">${place.category}</div>
        <div style="font-family: 'Cormorant Garamond', Georgia, serif; font-size: 22px; color: #F3EBDD; line-height: 1.15; margin-top: 3px;">${place.name}</div>
        <div style="font-size: 12px; color: #D3C9B7; margin-top: 3px;">${place.region} · ${place.duration}</div>
      `;

      const detailsBtn = document.createElement('button');
      detailsBtn.type = 'button';
      detailsBtn.textContent = 'View Travel Guide';
      detailsBtn.style.cssText =
        'margin-top: 12px; width: 100%; padding: 7px 12px; font-size: 11px; font-weight: 600; letter-spacing: 0.04em; background: #C6A15B; color: #142D26; border: none; border-radius: 4px; cursor: pointer;';
      detailsBtn.addEventListener('click', () => onOpenDetails(place));
      popupContent.appendChild(detailsBtn);

      marker.bindPopup(popupContent);
      marker.addTo(layer);
      markersByIdRef.current.set(place.id, marker);
    });

    if (filtered.length === 1) {
      map.setView(filtered[0].coords, 10);
    } else if (filtered.length > 1) {
      const bounds = L.latLngBounds(filtered.map((p) => p.coords));
      map.fitBounds(bounds, { padding: [36, 36] });
    }
  }, [selectedCategory, onOpenDetails]);

  // Update reference location marker
  useEffect(() => {
    const layer = userLayerRef.current;
    if (!layer) return;
    layer.clearLayers();
    if (!referencePoint) return;

    const userMarker = L.marker([referencePoint.lat, referencePoint.lon], {
      icon: createPinIcon('#3D8B6F', true),
    }).addTo(layer);

    userMarker
      .bindPopup(
        `<div style="font-size:12px;color:#F3EBDD;"><strong style="color:#D7B574;">${referencePoint.label}</strong></div>`
      )
      .openPopup();
  }, [referencePoint]);

  const visibleCount = useMemo(
    () =>
      selectedCategory === 'All'
        ? DESTINATIONS.length
        : DESTINATIONS.filter((p) => p.category === selectedCategory).length,
    [selectedCategory]
  );

  const focusPlaceOnMap = (place: Destination) => {
    setSelectedCategory('All');
    setTimeout(() => {
      const map = mapRef.current;
      if (!map) return;
      map.setView(place.coords, 11, { animate: true });
      const marker = markersByIdRef.current.get(place.id);
      if (marker) {
        marker.openPopup();
      }
      document.getElementById('map-section')?.scrollIntoView({ behavior: 'smooth' });
    }, 50);
  };

  const handleMapSearch = (event: React.FormEvent) => {
    event.preventDefault();
    const q = searchQuery.trim().toLowerCase();
    if (!q) {
      setLocationMessage('Please enter a destination name to search.');
      return;
    }

    const match = DESTINATIONS.find(
      (item) =>
        item.name.toLowerCase().includes(q) || item.region.toLowerCase().includes(q)
    );

    if (!match) {
      setLocationMessage('Destination not found. Try another name like "Ajanta Caves" or "Raigad".');
      return;
    }

    setLocationMessage(`Showing ${match.name} (${match.region}) on the map.`);
    focusPlaceOnMap(match);
  };

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      setLocationMessage('Geolocation is not supported by your browser.');
      return;
    }

    setIsLocating(true);
    setLocationMessage('Finding your current location...');

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lon = position.coords.longitude;
        setReferencePoint({ lat, lon, label: 'Your Current Location', cityKey: 'gps' });
        mapRef.current?.setView([lat, lon], 9);
        setLocationMessage('Your location was found. Nearby attractions are sorted below.');
        setIsLocating(false);
      },
      (error) => {
        let message = 'Unable to retrieve your location.';
        if (error.code === 1) {
          message =
            'Location permission denied. Allow location access or choose a reference city below.';
        } else if (error.code === 2) {
          message = 'Your current location is unavailable. Choose a reference city below.';
        } else if (error.code === 3) {
          message = 'Location request timed out. Try again or choose a reference city below.';
        }
        setLocationMessage(message);
        setIsLocating(false);
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 }
    );
  };

  const handleSelectCity = (label: string, lat: number, lon: number) => {
    setReferencePoint({
      lat,
      lon,
      label: `Starting from ${label}`,
      cityKey: label.toLowerCase(),
    });
    mapRef.current?.setView([lat, lon], 8);
    setLocationMessage(`Showing distances measured from ${label}.`);
  };

  const handleShare = async (place: Destination) => {
    const destinationURL = `https://www.google.com/maps/search/?api=1&query=${place.coords[0]},${place.coords[1]}`;
    const shareData = {
      title: `Explore ${place.name}`,
      text: `Discover ${place.name} in ${place.region} with Hidden Maharashtra!`,
      url: destinationURL,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(`${shareData.text}\n${shareData.url}`);
        onNotify(`${place.name} link copied to clipboard.`);
      } else {
        onNotify(`Share link: ${destinationURL}`);
      }
    } catch (err) {
      if (err instanceof Error && err.name !== 'AbortError') {
        onNotify('Unable to share this destination.', 'warning');
      }
    }
  };

  const nearbyPlaces = useMemo(() => {
    if (!referencePoint) return [];
    return DESTINATIONS.map((place) => ({
      ...place,
      distance: calculateDistance(
        referencePoint.lat,
        referencePoint.lon,
        place.coords[0],
        place.coords[1]
      ),
    })).sort((a, b) => a.distance - b.distance);
  }, [referencePoint]);

  return (
    <section
      id="map-section"
      className="border-t border-[#C6A15B]/20 bg-gradient-to-b from-[#142D26] via-[#19382F] to-[#142D26] px-5 py-24 sm:px-6 lg:px-8 lg:py-28"
    >
      <div className="mx-auto max-w-[1200px]">
        {/* Editorial Heading */}
        <div className="flex flex-col gap-5 border-b border-[#F3EBDD]/16 pb-12 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-[0.26em] text-[#C6A15B] uppercase">
              Explore Geographically
            </p>
            <h2 className="mt-4 font-heading text-4xl font-medium leading-[1.05] tracking-tight text-[#F3EBDD] sm:text-5xl lg:text-6xl">
              Explore Maharashtra on Map
            </h2>
          </div>
          <div className="max-w-md space-y-2">
            <p className="text-[15px] leading-relaxed text-[#D3C9B7]">
              Discover the locations of forts, ancient caves, waterfalls, beaches, and hill
              stations across Maharashtra, or find places nearest to your location.
            </p>
            <p className="tabular-nums text-xs text-[#D3C9B7]">
              Showing <span className="font-semibold text-[#C6A15B]">{visibleCount}</span> of{' '}
              {DESTINATIONS.length} mapped destinations
            </p>
          </div>
        </div>

        {/* Map Controls Panel */}
        <div className="mt-10 space-y-4 rounded-xl border border-[#C6A15B]/25 bg-[#214638]/75 p-4 shadow-[0_14px_32px_-20px_rgba(10,25,20,0.75)] sm:p-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <form onSubmit={handleMapSearch} className="flex w-full max-w-lg gap-2">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#C6A15B]" />
                <input
                  id="map-search-input"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search destination (e.g. Ajanta Caves)..."
                  aria-label="Search destination on map"
                  className="w-full rounded-lg border border-[#F3EBDD]/22 bg-[#142D26] py-2.5 pl-10 pr-9 text-sm text-[#F3EBDD] placeholder-[#D3C9B7]/70 transition-colors focus:border-[#C6A15B] focus:outline-none focus:ring-1 focus:ring-[#C6A15B]/35"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear map search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#D3C9B7] transition-colors hover:text-[#F3EBDD]"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
              <button
                id="map-search-button"
                type="submit"
                className="rounded-lg border border-[#C6A15B] bg-[#C6A15B] px-5 py-2.5 text-sm font-semibold text-[#142D26] transition-colors hover:bg-[#D7B574] whitespace-nowrap shrink-0"
              >
                Search
              </button>
            </form>

            <div className="flex flex-wrap items-center gap-2">
              <button
                id="use-my-location"
                type="button"
                onClick={handleUseMyLocation}
                disabled={isLocating}
                className="inline-flex items-center gap-2 rounded-lg border border-[#C6A15B] bg-[#142D26] px-4 py-2.5 text-sm font-medium text-[#F3EBDD] transition-colors hover:bg-[#C6A15B] hover:text-[#142D26] disabled:opacity-65 whitespace-nowrap shrink-0"
              >
                {isLocating ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <MapPin className="h-4 w-4 text-[#C6A15B]" />
                )}
                {isLocating ? 'Locating...' : 'Use My Location'}
              </button>
              <button
                type="button"
                onClick={() => handleSelectCity('Pune', 18.5204, 73.8567)}
                className={`rounded-lg border px-3.5 py-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  referencePoint?.cityKey === 'pune'
                    ? 'border-[#C6A15B] bg-[#C6A15B]/20 text-[#D7B574]'
                    : 'border-[#F3EBDD]/20 bg-[#142D26]/65 text-[#D3C9B7] hover:border-[#C6A15B]/70 hover:text-[#F3EBDD]'
                }`}
              >
                From Pune
              </button>
              <button
                type="button"
                onClick={() => handleSelectCity('Mumbai', 19.076, 72.8777)}
                className={`rounded-lg border px-3.5 py-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  referencePoint?.cityKey === 'mumbai'
                    ? 'border-[#C6A15B] bg-[#C6A15B]/20 text-[#D7B574]'
                    : 'border-[#F3EBDD]/20 bg-[#142D26]/65 text-[#D3C9B7] hover:border-[#C6A15B]/70 hover:text-[#F3EBDD]'
                }`}
              >
                From Mumbai
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 border-t border-[#F3EBDD]/14 pt-4">
            {DESTINATION_CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`rounded-md border px-4 py-2 text-xs font-medium tracking-wide transition-all duration-200 whitespace-nowrap shrink-0 ${
                    active
                      ? 'border-[#C6A15B] bg-[#C6A15B] text-[#142D26] shadow-[0_6px_16px_-8px_rgba(198,161,91,0.8)]'
                      : 'border-[#F3EBDD]/18 bg-[#142D26]/55 text-[#D3C9B7] hover:border-[#C6A15B]/70 hover:text-[#F3EBDD]'
                  }`}
                >
                  {CATEGORY_LABELS[category]}
                </button>
              );
            })}
          </div>

          {locationMessage && (
            <p
              id="location-message"
              aria-live="polite"
              className="flex items-center gap-2 border-t border-[#F3EBDD]/14 pt-3 text-xs font-medium text-[#D7B574]"
            >
              <MapPin className="h-3.5 w-3.5 shrink-0 text-[#C6A15B]" />
              <span>{locationMessage}</span>
            </p>
          )}
        </div>

        {/* Map Canvas Frame */}
        <div className="relative mt-6 overflow-hidden rounded-xl border border-[#C6A15B]/35 bg-[#0E211C] shadow-[0_24px_60px_-24px_rgba(10,25,20,0.92)]">
          {!tilesLoaded && (
            <div
              aria-live="polite"
              className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center gap-2 bg-[#142D26]/90 text-xs text-[#D3C9B7]"
            >
              <Loader2 className="h-5 w-5 animate-spin text-[#C6A15B]" />
              <span>Loading Maharashtra map tiles...</span>
            </div>
          )}
          <div
            id="maharashtra-map"
            ref={mapContainerRef}
            className="relative z-10 h-[360px] w-full sm:h-[460px] lg:h-[520px]"
          />
        </div>

        {/* Nearby Tourist Attractions */}
        <div className="mt-14 rounded-xl border border-[#C6A15B]/32 bg-gradient-to-br from-[#214638]/75 via-[#18352B] to-[#142D26] p-6 shadow-[0_20px_50px_-28px_rgba(10,25,20,0.9)] sm:p-9">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#F3EBDD]/14 pb-6">
            <div>
              <p className="text-[11px] font-medium tracking-[0.22em] text-[#C6A15B] uppercase">
                Distance Ranking
              </p>
              <h3 className="mt-2 font-heading text-3xl font-medium text-[#F3EBDD] sm:text-4xl">
                Nearby Tourist Attractions
              </h3>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#D3C9B7]">
                {referencePoint
                  ? `Destinations ranked by straight-line distance from ${referencePoint.label.replace('Starting from ', '')}.`
                  : `Use your current location or choose a starting city to calculate distances across all ${DESTINATIONS.length} destinations.`}
              </p>
            </div>
            {referencePoint && (
              <span className="tabular-nums rounded-md border border-[#C6A15B]/30 bg-[#142D26]/80 px-3 py-1.5 text-xs text-[#D7B574]">
                {referencePoint.lat.toFixed(2)}° N · {referencePoint.lon.toFixed(2)}° E
              </span>
            )}
          </div>

          <div id="nearby-attractions">
            {nearbyPlaces.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <span className="flex h-12 w-12 items-center justify-center rounded-full border border-[#C6A15B]/40 bg-[#142D26]/80 text-[#C6A15B]">
                  <Compass className="h-5 w-5" strokeWidth={1.5} />
                </span>
                <p className="mt-4 max-w-md text-sm text-[#D3C9B7]">
                  No starting point selected yet. Enable location access or select Pune or
                  Mumbai to rank every attraction by distance.
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleUseMyLocation}
                    className="inline-flex items-center gap-2 rounded-lg border border-[#C6A15B] bg-[#C6A15B] px-4 py-2 text-xs font-semibold text-[#142D26] transition-colors hover:bg-[#D7B574] whitespace-nowrap"
                  >
                    <MapPin className="h-3.5 w-3.5" />
                    Use My Location
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSelectCity('Pune', 18.5204, 73.8567)}
                    className="rounded-lg border border-[#F3EBDD]/25 px-4 py-2 text-xs font-medium text-[#F3EBDD] transition-colors hover:border-[#C6A15B] hover:text-[#D7B574] whitespace-nowrap"
                  >
                    Measure from Pune
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSelectCity('Mumbai', 19.076, 72.8777)}
                    className="rounded-lg border border-[#F3EBDD]/25 px-4 py-2 text-xs font-medium text-[#F3EBDD] transition-colors hover:border-[#C6A15B] hover:text-[#D7B574] whitespace-nowrap"
                  >
                    Measure from Mumbai
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-8 grid items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {nearbyPlaces.map((place) => (
                  <article
                    key={place.id}
                    className="group flex h-full flex-col overflow-hidden rounded-lg border border-[#C6A15B]/25 bg-[#142D26] shadow-[0_14px_30px_-20px_rgba(10,25,20,0.85)] transition-all duration-300 ease-out hover:-translate-y-1 hover:border-[#C6A15B]/75 hover:shadow-[0_22px_40px_-22px_rgba(10,25,20,0.95)]"
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#0E211C]">
                      <DestinationArtwork
                        destination={place}
                        variant="nearby"
                        className="h-full w-full transition-transform duration-500 ease-out group-hover:scale-105"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0E211C]/92 via-[#142D26]/20 to-[#142D26]/20"
                      />
                      <span className="pointer-events-none absolute left-3 top-3 border border-[#C6A15B]/55 bg-[#142D26]/85 px-2.5 py-1 text-[10px] font-semibold tracking-[0.14em] text-[#D7B574] uppercase backdrop-blur-sm">
                        {place.category}
                      </span>
                      <span className="pointer-events-none absolute bottom-3 left-3 inline-flex items-center gap-1.5 tabular-nums text-xs font-medium text-[#F3EBDD]">
                        <MapPin className="h-3.5 w-3.5 text-[#C6A15B]" />
                        {place.distance.toFixed(1)} km away
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col p-5">
                      <h4 className="font-heading text-2xl font-medium leading-tight text-[#F3EBDD] transition-colors group-hover:text-[#D7B574]">
                        {place.name}
                      </h4>
                      <p className="mt-1 text-xs text-[#D3C9B7]">{place.mapRegion}</p>

                      <div className="mt-auto grid grid-cols-2 gap-2 pt-5">
                        <button
                          type="button"
                          onClick={() => onOpenDetails(place)}
                          className="inline-flex items-center justify-center gap-1.5 rounded-md border border-[#C6A15B] bg-[#C6A15B] px-3 py-2 text-xs font-semibold text-[#142D26] transition-colors hover:bg-[#D7B574] whitespace-nowrap"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Details
                        </button>
                        <button
                          type="button"
                          onClick={() => focusPlaceOnMap(place)}
                          className="inline-flex items-center justify-center gap-1.5 rounded-md border border-[#F3EBDD]/20 bg-[#214638]/65 px-3 py-2 text-xs font-medium text-[#F3EBDD] transition-colors hover:border-[#C6A15B] hover:text-[#D7B574] whitespace-nowrap"
                        >
                          <Compass className="h-3.5 w-3.5" />
                          On Map
                        </button>
                        <a
                          href={`https://www.google.com/maps/dir/?api=1&destination=${place.coords[0]},${place.coords[1]}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-1.5 rounded-md border border-[#F3EBDD]/20 bg-[#214638]/65 px-3 py-2 text-xs font-medium text-[#F3EBDD] transition-colors hover:border-[#C6A15B] hover:text-[#D7B574] whitespace-nowrap"
                        >
                          <Navigation className="h-3.5 w-3.5" />
                          Directions
                        </a>
                        <button
                          type="button"
                          onClick={() => handleShare(place)}
                          className="inline-flex items-center justify-center gap-1.5 rounded-md border border-[#F3EBDD]/20 bg-[#214638]/65 px-3 py-2 text-xs font-medium text-[#F3EBDD] transition-colors hover:border-[#C6A15B] hover:text-[#D7B574] whitespace-nowrap"
                        >
                          <Share2 className="h-3.5 w-3.5" />
                          Share
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

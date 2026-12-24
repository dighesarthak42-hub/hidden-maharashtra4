import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowDown,
  Search,
  Plus,
  Check,
  Menu,
  X,
  Mountain,
  Waves,
  Landmark,
  Trees,
  MapPin,
  Calendar,
  Clock,
  Maximize2,
  ArrowUp,
  ArrowUpRight,
  Heart,
  Trash2,
} from 'lucide-react';
import {
  DESTINATIONS,
  DESTINATION_CATEGORIES,
  type Destination,
  type DestinationCategory,
} from './data/destinations';
import { DestinationArtwork, HeroBackdrop } from './components/DestinationArtwork';
import { DestinationModal } from './components/DestinationModal';
import { GalleryLightbox } from './components/GalleryLightbox';
import { InteractiveMap } from './components/InteractiveMap';
import { TripTools } from './components/TripTools';
import { TravelAssistant } from './components/TravelAssistant';

const TRIP_STORAGE_KEY = 'hiddenMaharashtraTrip';
const FAVOURITES_STORAGE_KEY = 'hiddenMaharashtraFavourites';

const CATEGORY_BUTTON_LABELS: Record<'All' | DestinationCategory, string> = {
  All: 'All',
  Fort: 'Forts',
  Temple: 'Temples',
  Cave: 'Caves',
  Waterfall: 'Waterfalls',
  Coast: 'Coast',
  Nature: 'Nature',
  Wildlife: 'Wildlife',
  Lake: 'Lakes',
  'Hill Station': 'Hill Stations',
};

const NAV_LINKS = [
  { href: '#home', label: 'Home' },
  { href: '#explore', label: 'Explore' },
  { href: '#gallery', label: 'Gallery' },
  { href: '#map-section', label: 'Map' },
  { href: '#heritage', label: 'Heritage' },
  { href: '#experiences', label: 'Experiences' },
  { href: '#travel-checklist', label: 'Checklist' },
  { href: '#about', label: 'About' },
];

const HERITAGE_PILLARS = [
  {
    number: '01',
    title: 'Historic Forts',
    kicker: 'Sahyadri & Konkan Strongholds',
    description:
      "Discover the magnificent hill and sea forts that preserve Maharashtra's history and architectural heritage.",
    image: '/assets/nearby/sindhudurg-nearby.jpg',
    imageAlt: 'Sindhudurg sea fort walls rising beside the Arabian Sea in Malvan',
    caption: 'Sindhudurg Fort · Malvan Coast',
    destinationId: 4,
    linkLabel: 'Explore Sindhudurg Fort',
  },
  {
    number: '02',
    title: 'Ancient Caves',
    kicker: 'Monolithic Rock-Cut Sanctuaries',
    description:
      'Explore extraordinary rock-cut architecture, sculptures, and centuries-old artistic traditions carved in basalt.',
    image: '/assets/images/ellora-caves.jpg',
    imageAlt: 'Carved monolithic stone facade of the Ellora Caves temple complex',
    caption: 'Ellora Caves · Chhatrapati Sambhajinagar',
    destinationId: 6,
    linkLabel: 'Explore Ellora Caves',
  },
  {
    number: '03',
    title: 'Living Culture',
    kicker: 'Traditions, Coast & Heritage',
    description:
      'Experience traditional art, local festivals, coastal cuisine, and the enduring cultural identity of Maharashtra.',
    image: '/assets/nearby/tarkarli-nearby.jpg',
    imageAlt: 'Coastal village shoreline and boats along Tarkarli in Sindhudurg',
    caption: 'Tarkarli Coast · Konkan Heritage',
    destinationId: 11,
    linkLabel: 'Explore Tarkarli',
  },
];

const EXPERIENCES: Array<{
  number: string;
  title: string;
  description: string;
  Icon: typeof Mountain;
  image: string;
  imageAlt: string;
  filterCategory: DestinationCategory;
}> = [
  {
    number: '01',
    title: 'Mountain Adventures',
    description: 'Discover scenic Sahyadri trails, trekking routes, and high-altitude ridges.',
    Icon: Mountain,
    image: '/assets/nearby/matheran-nearby.jpg',
    imageAlt: 'Misty Sahyadri mountain ridges and scenic viewpoints near Matheran',
    filterCategory: 'Hill Station',
  },
  {
    number: '02',
    title: 'Coastal Escapes',
    description: 'Experience peaceful beaches, fishing villages, and Konkan coastal beauty.',
    Icon: Waves,
    image: '/assets/images/tarkarli.jpg',
    imageAlt: 'Clear turquoise shoreline and coastal waters along Tarkarli beach',
    filterCategory: 'Coast',
  },
  {
    number: '03',
    title: 'Heritage Exploration',
    description: 'Walk through centuries of history and remarkable stone monuments.',
    Icon: Landmark,
    image: '/assets/images/ajanta-caves.jpg',
    imageAlt: 'Ancient rock-cut Buddhist cave facade at Ajanta Caves',
    filterCategory: 'Cave',
  },
  {
    number: '04',
    title: 'Nature Retreats',
    description: 'Escape into forests, seasonal waterfalls, crater lakes, and quiet plateaus.',
    Icon: Trees,
    image: '/assets/images/lonar-lake.jpg',
    imageAlt: 'Forest-ringed emerald waters of Lonar Crater Lake in Buldhana',
    filterCategory: 'Nature',
  },
];

interface ToastState {
  id: number;
  message: string;
  tone: 'info' | 'warning';
}

export default function App() {
  const [selectedCategory, setSelectedCategory] = useState<'All' | DestinationCategory>('All');
  const [searchText, setSearchText] = useState('');
  const [activeDestination, setActiveDestination] = useState<Destination | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  const [confirmingClearFavs, setConfirmingClearFavs] = useState(false);

  const [tripIds, setTripIds] = useState<number[]>(() => {
    try {
      const saved = localStorage.getItem(TRIP_STORAGE_KEY);
      if (!saved) return [];
      const parsed = JSON.parse(saved) as Array<number | { id: number }>;
      return Array.from(
        new Set(
          parsed
            .map((entry) => (typeof entry === 'number' ? entry : entry.id))
            .filter((id) => typeof id === 'number' && DESTINATIONS.some((d) => d.id === id))
        )
      );
    } catch {
      return [];
    }
  });

  const [favouriteIds, setFavouriteIds] = useState<number[]>(() => {
    try {
      const saved = localStorage.getItem(FAVOURITES_STORAGE_KEY);
      if (!saved) return [];
      const parsed = JSON.parse(saved) as Array<number | { id: number }>;
      return Array.from(
        new Set(
          parsed
            .map((entry) => (typeof entry === 'number' ? entry : entry.id))
            .filter((id) => typeof id === 'number' && DESTINATIONS.some((d) => d.id === id))
        )
      );
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      const savedObjects = DESTINATIONS.filter((d) => tripIds.includes(d.id));
      localStorage.setItem(TRIP_STORAGE_KEY, JSON.stringify(savedObjects));
    } catch {
      // Ignore storage quota issues
    }
  }, [tripIds]);

  useEffect(() => {
    try {
      localStorage.setItem(FAVOURITES_STORAGE_KEY, JSON.stringify(favouriteIds));
    } catch {
      // Ignore storage quota issues
    }
  }, [favouriteIds]);

  const showToast = useCallback((message: string, tone: 'info' | 'warning' = 'info') => {
    const id = Date.now();
    setToast({ id, message, tone });
    window.setTimeout(() => {
      setToast((current) => (current?.id === id ? null : current));
    }, 3200);
  }, []);

  const tripList = useMemo(
    () =>
      tripIds
        .map((id) => DESTINATIONS.find((d) => d.id === id))
        .filter((d): d is Destination => Boolean(d)),
    [tripIds]
  );

  const favouritesList = useMemo(
    () =>
      favouriteIds
        .map((id) => DESTINATIONS.find((d) => d.id === id))
        .filter((d): d is Destination => Boolean(d)),
    [favouriteIds]
  );

  const filteredDestinations = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return DESTINATIONS.filter((destination) => {
      const matchesCategory =
        selectedCategory === 'All' || destination.category === selectedCategory;
      const matchesSearch =
        !q ||
        destination.name.toLowerCase().includes(q) ||
        destination.region.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, searchText]);

  const handleAddToTrip = useCallback(
    (destination: Destination) => {
      setTripIds((prev) => {
        if (prev.includes(destination.id)) {
          showToast(`${destination.name} is already in your trip.`, 'warning');
          return prev;
        }
        showToast(`${destination.name} added to your trip.`);
        return [...prev, destination.id];
      });
    },
    [showToast]
  );

  const handleRemoveFromTrip = useCallback(
    (id: number) => {
      const target = DESTINATIONS.find((d) => d.id === id);
      setTripIds((prev) => prev.filter((itemId) => itemId !== id));
      if (target) {
        showToast(`${target.name} removed from your trip.`);
      }
    },
    [showToast]
  );

  const handleClearTrip = useCallback(() => {
    setTripIds([]);
    showToast('Your itinerary has been cleared.');
  }, [showToast]);

  const handleToggleFavourite = useCallback(
    (destination: Destination) => {
      setFavouriteIds((prev) => {
        if (prev.includes(destination.id)) {
          showToast(`${destination.name} removed from your favourites.`);
          return prev.filter((itemId) => itemId !== destination.id);
        }
        showToast(`${destination.name} saved to your favourites.`);
        return [...prev, destination.id];
      });
    },
    [showToast]
  );

  const handleClearFavourites = useCallback(() => {
    setFavouriteIds([]);
    setConfirmingClearFavs(false);
    showToast('All saved favourites have been cleared.');
  }, [showToast]);

  const handleOpenDetails = useCallback((destination: Destination) => {
    setActiveDestination(destination);
  }, []);

  useEffect(() => {
    const spreads = document.querySelectorAll('#heritage .heritage-spread');
    if (!spreads.length) return;
    if (typeof IntersectionObserver === 'undefined') {
      spreads.forEach((el) => el.classList.add('is-visible'));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14 }
    );
    spreads.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="min-h-screen bg-[#142D26] text-[#F3EBDD]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-[#C6A15B] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-[#142D26]"
      >
        Skip to content
      </a>

      {/* ================= HEADER (3-Zone Contract) ================= */}
      <header className="sticky top-0 z-40 border-b border-[#C6A15B]/25 bg-[#142D26]/95 backdrop-blur-md">
        <div className="mx-auto flex h-[62px] max-w-[1200px] items-center justify-between gap-4 px-5 md:h-[76px] md:gap-8 md:px-6 lg:px-8">
          <a
            href="#home"
            className="font-heading text-[21px] font-semibold tracking-wide text-[#F3EBDD] transition-colors hover:text-[#C6A15B] whitespace-nowrap shrink-0 sm:text-2xl"
          >
            Hidden Maharashtra
          </a>

          <nav className="hidden items-center gap-5 lg:flex xl:gap-6" aria-label="Main navigation">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="relative py-1 text-[13px] text-[#D3C9B7] transition-colors hover:text-[#C6A15B] whitespace-nowrap shrink-0 xl:text-sm after:absolute after:bottom-0 after:left-0 after:h-px after:w-0 after:bg-[#C6A15B] after:transition-all hover:after:w-full"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <a
              href="#favourites"
              aria-label={`My Favourites (${favouritesList.length} saved)`}
              title="My Favourites"
              className="relative inline-flex h-9 items-center gap-1.5 border border-[#C6A15B]/45 bg-[#214638]/75 px-3 text-xs font-medium text-[#F3EBDD] transition-colors hover:border-[#C6A15B] hover:text-[#D7B574] whitespace-nowrap shrink-0"
            >
              <Heart
                className={`h-3.5 w-3.5 ${
                  favouritesList.length > 0 ? 'fill-[#C6A15B] text-[#C6A15B]' : 'text-[#C6A15B]'
                }`}
              />
              <span className="tabular-nums">{favouritesList.length}</span>
            </a>

            <a
              href="#trip-planner"
              className="hidden border border-[#C6A15B] bg-[#C6A15B] px-4 py-2 text-xs font-semibold text-[#142D26] transition-colors hover:bg-[#D7B574] whitespace-nowrap shrink-0 sm:inline-flex"
            >
              Trip Planner ({tripList.length})
            </a>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="flex h-9 w-9 items-center justify-center border border-[#F3EBDD]/25 text-[#F3EBDD] transition-colors hover:border-[#C6A15B] hover:text-[#C6A15B] lg:hidden"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="border-t border-[#C6A15B]/20 bg-[#142D26] px-6 py-4 lg:hidden"
          >
            <div className="flex flex-col space-y-1">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2.5 text-sm text-[#F3EBDD] transition-colors hover:text-[#C6A15B]"
                >
                  {link.label}
                </a>
              ))}
              <a
                href="#favourites"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between py-2.5 text-sm text-[#F3EBDD] transition-colors hover:text-[#C6A15B]"
              >
                <span>My Favourites</span>
                <span className="inline-flex items-center gap-1 tabular-nums text-xs text-[#D7B574]">
                  <Heart
                    className={`h-3.5 w-3.5 ${
                      favouritesList.length > 0 ? 'fill-[#C6A15B] text-[#C6A15B]' : 'text-[#C6A15B]'
                    }`}
                  />
                  {favouritesList.length}
                </span>
              </a>
              <a
                href="#budget-calculator"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2.5 text-sm text-[#F3EBDD] transition-colors hover:text-[#C6A15B]"
              >
                Budget Calculator
              </a>
              <a
                href="#weather-explorer"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2.5 text-sm text-[#F3EBDD] transition-colors hover:text-[#C6A15B]"
              >
                Weather Explorer
              </a>
              <a
                href="#trip-planner"
                onClick={() => setMobileMenuOpen(false)}
                className="mt-2 inline-flex justify-center border border-[#C6A15B] bg-[#C6A15B] px-4 py-2.5 text-sm font-semibold text-[#142D26]"
              >
                Trip Planner ({tripList.length})
              </a>
            </div>
          </nav>
        )}
      </header>

      <main id="main-content">
        {/* ================= HERO ================= */}
        <section
          id="home"
          className="relative flex min-h-[72svh] items-center overflow-hidden border-b border-[#C6A15B]/25 sm:min-h-[82vh]"
        >
          <HeroBackdrop />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0E211C]/78 via-[#142D26]/74 to-[#142D26]/92 md:bg-gradient-to-r md:from-[#0E211C]/94 md:via-[#142D26]/74 md:to-[#142D26]/22"
          />

          <div className="relative z-10 mx-auto w-full max-w-[1200px] px-5 pt-14 pb-16 sm:px-6 sm:py-24 lg:px-8">
            <p className="text-[11px] font-medium tracking-[0.24em] text-[#C6A15B] uppercase sm:text-xs sm:tracking-[0.26em]">
              Discover the Unseen
            </p>
            <h1 className="mt-4 max-w-2xl text-[clamp(2.75rem,12vw,3.75rem)] font-medium leading-[0.98] tracking-tight text-[#F3EBDD] sm:mt-5 sm:text-7xl sm:leading-[0.94] lg:text-[6.2rem]">
              Hidden
              <span className="block text-[#C6A15B]">Maharashtra</span>
            </h1>
            <p className="mt-5 text-base text-[#F3EBDD]/95 sm:mt-6 sm:text-xl">
              Beyond the famous. Into the extraordinary.
            </p>
            <p className="mt-2.5 max-w-lg text-[14px] leading-relaxed text-[#E3DACB] sm:mt-3 sm:text-[15px] sm:text-[#D3C9B7]">
              Explore forgotten forts, ancient caves, peaceful coastal landscapes, and stories
              waiting to be discovered across Maharashtra.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3 sm:mt-9 sm:gap-4">
              <a
                href="#explore"
                className="inline-flex items-center gap-3 border border-[#C6A15B] bg-[#C6A15B] px-5 py-3 text-sm font-semibold text-[#142D26] transition-colors hover:bg-[#D7B574] whitespace-nowrap shrink-0 sm:px-6 sm:py-3.5"
              >
                Explore Destinations
                <ArrowRight className="h-4 w-4" />
              </a>
              <a
                href="#map-section"
                className="inline-flex items-center gap-2 border border-[#F3EBDD]/35 px-5 py-3 text-sm font-medium text-[#F3EBDD] transition-colors hover:border-[#C6A15B] hover:text-[#D7B574] whitespace-nowrap shrink-0 sm:px-6 sm:py-3.5"
              >
                Open Interactive Map
              </a>
            </div>
          </div>

          <a
            href="#explore"
            aria-label="Scroll to explore destinations"
            className="absolute bottom-8 right-8 z-10 hidden flex-col items-center gap-2 text-[10px] tracking-[0.22em] text-[#F3EBDD]/80 transition-colors hover:text-[#C6A15B] sm:flex"
          >
            <span>SCROLL</span>
            <ArrowDown className="h-4 w-4" />
          </a>
        </section>

        {/* ================= EXPLORE (Warm Ivory Editorial Canvas) ================= */}
        <section
          id="explore"
          className="relative bg-[#F3EBDD] px-5 py-20 text-[#252B27] sm:px-6 sm:py-24 lg:px-8"
        >
          <div className="mx-auto max-w-[1200px]">
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="text-xs font-semibold tracking-[0.24em] text-[#8B6B2E] uppercase">
                  Your Journey Starts Here
                </p>
                <h2 className="mt-3 text-4xl font-medium tracking-tight text-[#142D26] sm:text-5xl">
                  Explore Maharashtra
                </h2>
                <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-[#4E5650]">
                  Discover {DESTINATIONS.length} remarkable destinations across the Sahyadri hills, Konkan
                  coastline, and Deccan plateau.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-4 md:flex-col md:items-end md:gap-1.5 md:pb-1">
                <p className="tabular-nums text-xs tracking-wide text-[#4E5650]">
                  Showing{' '}
                  <span className="font-semibold text-[#8B6B2E]">
                    {filteredDestinations.length}
                  </span>{' '}
                  of {DESTINATIONS.length} destinations
                </p>
                <a
                  href="#favourites"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#142D26] transition-colors hover:text-[#8B6B2E]"
                >
                  <Heart
                    className={`h-3.5 w-3.5 ${
                      favouritesList.length > 0
                        ? 'fill-[#C6A15B] text-[#8B6B2E]'
                        : 'text-[#8B6B2E]'
                    }`}
                  />
                  <span className="tabular-nums">My Favourites ({favouritesList.length})</span>
                </a>
              </div>
            </div>

            {/* Search & Category Controls */}
            <div className="mt-10 space-y-5 border-y border-[#142D26]/12 py-6">
              <div className="relative w-full max-w-lg">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8B6B2E]" />
                <input
                  id="destination-search"
                  type="search"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder="Search by destination or region..."
                  aria-label="Search destinations"
                  className="w-full border border-[#142D26]/18 bg-[#FFFDF7] py-3 pl-11 pr-10 text-sm text-[#252B27] placeholder-[#4E5650]/75 shadow-sm transition-colors focus:border-[#C6A15B] focus:outline-none focus:ring-1 focus:ring-[#C6A15B]/45"
                />
                {searchText && (
                  <button
                    type="button"
                    onClick={() => setSearchText('')}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#4E5650] transition-colors hover:text-[#142D26]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div
                id="filter-buttons"
                className="flex flex-wrap gap-2"
                role="tablist"
                aria-label="Filter destinations by category"
              >
                {DESTINATION_CATEGORIES.map((category) => {
                  const isActive = selectedCategory === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setSelectedCategory(category)}
                      className={`border px-4 py-2 text-xs font-medium tracking-wide transition-all duration-200 whitespace-nowrap shrink-0 ${
                        isActive
                          ? 'border-[#142D26] bg-[#142D26] text-[#F3EBDD] shadow-[0_6px_16px_-8px_rgba(20,45,38,0.55)]'
                          : 'border-[#142D26]/18 bg-[#FFFDF7] text-[#252B27] hover:border-[#C6A15B] hover:text-[#142D26]'
                      }`}
                    >
                      {CATEGORY_BUTTON_LABELS[category]}
                    </button>
                  );
                })}
              </div>
            </div>

            {filteredDestinations.length === 0 ? (
              <div
                id="empty-state"
                className="mt-12 border border-[#142D26]/12 bg-[#FFFDF7] p-12 text-center shadow-sm"
              >
                <p className="text-sm text-[#4E5650]">
                  No destinations found matching your filter. Try another search term.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory('All');
                    setSearchText('');
                  }}
                  className="mt-5 border border-[#C6A15B] px-5 py-2.5 text-xs font-semibold text-[#142D26] transition-colors hover:bg-[#C6A15B]"
                >
                  Clear Filters
                </button>
              </div>
            ) : (
              <div
                id="destination-grid"
                className="mt-10 grid items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-7"
              >
                {filteredDestinations.map((destination) => {
                  const inTrip = tripIds.includes(destination.id);
                  const isFavourite = favouriteIds.includes(destination.id);
                  return (
                    <article
                      key={destination.id}
                      className="group flex h-full flex-col overflow-hidden border border-[#142D26]/12 bg-[#FFFDF7] shadow-[0_14px_30px_-20px_rgba(20,45,38,0.22)] transition-all duration-300 ease-out hover:-translate-y-1 hover:border-[#C6A15B] hover:shadow-[0_22px_40px_-22px_rgba(20,45,38,0.32)]"
                    >
                      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#142D26]">
                        <button
                          type="button"
                          onClick={() => handleOpenDetails(destination)}
                          className="block h-full w-full text-left focus-visible:outline-offset-[-2px]"
                          aria-label={`View travel guide for ${destination.name}`}
                        >
                          <DestinationArtwork
                            destination={destination}
                            className="h-full w-full transition-transform duration-500 ease-out group-hover:scale-105"
                          />
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0E211C]/88 via-[#142D26]/18 to-[#142D26]/18 transition-opacity duration-300 group-hover:from-[#0E211C]/78"
                          />
                        </button>

                        <span className="pointer-events-none absolute left-3.5 top-3.5 border border-[#C6A15B]/60 bg-[#142D26]/85 px-2.5 py-1 text-[10px] font-semibold tracking-[0.16em] text-[#D7B574] uppercase backdrop-blur-sm">
                          {destination.category}
                        </span>

                        <button
                          type="button"
                          onClick={() => handleToggleFavourite(destination)}
                          aria-label={
                            isFavourite
                              ? `Remove ${destination.name} from favourites`
                              : `Add ${destination.name} to favourites`
                          }
                          aria-pressed={isFavourite}
                          title={isFavourite ? 'Remove from favourites' : 'Save to favourites'}
                          className={`absolute right-3.5 top-3.5 z-10 flex h-10 w-10 items-center justify-center rounded-full border backdrop-blur-sm transition-all duration-200 focus-visible:outline-offset-2 ${
                            isFavourite
                              ? 'border-[#C6A15B] bg-[#C6A15B] text-[#142D26] shadow-[0_6px_18px_-4px_rgba(198,161,91,0.8)] hover:bg-[#D7B574]'
                              : 'border-[#F3EBDD]/40 bg-[#142D26]/78 text-[#F3EBDD] hover:border-[#C6A15B] hover:bg-[#142D26] hover:text-[#D7B574]'
                          }`}
                        >
                          <Heart
                            key={isFavourite ? `fav-on-${destination.id}` : `fav-off-${destination.id}`}
                            className={`h-[18px] w-[18px] transition-transform duration-200 ${
                              isFavourite ? 'heart-pop fill-current' : 'fill-transparent'
                            }`}
                            strokeWidth={1.9}
                          />
                        </button>

                        <span className="pointer-events-none absolute bottom-3 left-3.5 right-3.5 inline-flex items-center gap-1.5 text-xs font-medium text-[#F3EBDD]">
                          <MapPin className="h-3.5 w-3.5 shrink-0 text-[#C6A15B]" />
                          <span className="truncate">{destination.region}</span>
                        </span>
                      </div>

                      <div className="flex flex-1 flex-col p-6">
                        <h3 className="text-[1.85rem] font-medium leading-tight text-[#142D26] transition-colors group-hover:text-[#214638]">
                          {destination.name}
                        </h3>

                        <p className="mt-2.5 flex-1 text-[13.5px] leading-relaxed text-[#4E5650]">
                          {destination.description}
                        </p>

                        <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[#142D26]/10 pt-4 text-xs text-[#4E5650]">
                          <span className="inline-flex items-center gap-1.5">
                            <Calendar className="h-3.5 w-3.5 text-[#8B6B2E]" />
                            <span className="text-[#252B27]">{destination.bestTime}</span>
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <Clock className="h-3.5 w-3.5 text-[#8B6B2E]" />
                            <span className="tabular-nums text-[#252B27]">
                              {destination.duration}
                            </span>
                          </span>
                        </div>

                        <div className="mt-5 grid grid-cols-2 gap-2.5">
                          <button
                            type="button"
                            onClick={() => handleOpenDetails(destination)}
                            className="border border-[#C6A15B] bg-[#C6A15B] px-3.5 py-2.5 text-xs font-semibold tracking-wide text-[#142D26] transition-colors duration-200 hover:bg-[#D7B574] whitespace-nowrap"
                          >
                            View Details
                          </button>
                          <button
                            type="button"
                            onClick={() => handleAddToTrip(destination)}
                            className={`inline-flex items-center justify-center gap-1.5 border px-3.5 py-2.5 text-xs font-semibold tracking-wide transition-colors duration-200 whitespace-nowrap ${
                              inTrip
                                ? 'border-[#214638] bg-[#214638] text-[#F3EBDD] hover:bg-[#142D26]'
                                : 'border-[#142D26]/22 bg-transparent text-[#142D26] hover:border-[#C6A15B] hover:bg-[#F3EBDD]'
                            }`}
                          >
                            {inTrip ? (
                              <>
                                <Check className="h-3.5 w-3.5 shrink-0" />
                                Added
                              </>
                            ) : (
                              <>
                                <Plus className="h-3.5 w-3.5 shrink-0" />
                                Add to Trip
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* ================= MY FAVOURITES (Deep Forest Showcase) ================= */}
        <section
          id="favourites"
          className="border-t border-[#C6A15B]/35 bg-gradient-to-b from-[#142D26] via-[#1C3B31] to-[#142D26] px-5 py-20 text-[#F3EBDD] sm:px-6 sm:py-24 lg:px-8"
        >
          <div className="mx-auto max-w-[1200px]">
            <div className="flex flex-col gap-5 border-b border-[#F3EBDD]/14 pb-10 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl">
                <p className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.26em] text-[#C6A15B] uppercase">
                  <Heart className="h-3.5 w-3.5 fill-[#C6A15B] text-[#C6A15B]" />
                  <span>Your Saved Collection</span>
                </p>
                <h2 className="mt-4 font-heading text-4xl font-medium leading-[1.05] tracking-tight text-[#F3EBDD] sm:text-5xl">
                  My Favourites
                </h2>
                <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-[#D3C9B7]">
                  Places you&apos;ve saved to revisit anytime. Stored locally in your browser and
                  ready to add straight into your Trip Planner.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-1.5 border border-[#C6A15B]/35 bg-[#214638]/70 px-3.5 py-2 tabular-nums text-xs font-medium text-[#F3EBDD]">
                  <Heart className="h-3.5 w-3.5 fill-[#C6A15B] text-[#C6A15B]" />
                  {favouritesList.length}{' '}
                  {favouritesList.length === 1 ? 'destination' : 'destinations'} saved
                </span>

                {favouritesList.length > 0 &&
                  (!confirmingClearFavs ? (
                    <button
                      type="button"
                      onClick={() => setConfirmingClearFavs(true)}
                      className="inline-flex items-center gap-1.5 border border-[#F3EBDD]/24 bg-transparent px-3.5 py-2 text-xs font-medium text-[#D3C9B7] transition-colors hover:border-[#C6A15B] hover:text-[#F3EBDD]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Clear All
                    </button>
                  ) : (
                    <div className="flex items-center gap-2 border border-[#C6A15B]/45 bg-[#0E211C]/75 px-3 py-1.5">
                      <span className="text-xs text-[#F3EBDD]">Remove all?</span>
                      <button
                        type="button"
                        onClick={handleClearFavourites}
                        className="bg-[#C6A15B] px-2.5 py-1 text-xs font-semibold text-[#142D26] transition-colors hover:bg-[#D7B574]"
                      >
                        Yes
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmingClearFavs(false)}
                        className="border border-[#F3EBDD]/25 px-2.5 py-1 text-xs text-[#F3EBDD] hover:border-[#C6A15B]"
                      >
                        Cancel
                      </button>
                    </div>
                  ))}
              </div>
            </div>

            {favouritesList.length === 0 ? (
              <div
                id="favourites-empty-state"
                className="mt-10 flex flex-col items-center justify-center border border-dashed border-[#C6A15B]/40 bg-[#214638]/40 px-6 py-16 text-center"
              >
                <span className="flex h-14 w-14 items-center justify-center rounded-full border border-[#C6A15B]/45 bg-[#142D26] text-[#C6A15B]">
                  <Heart className="h-6 w-6" strokeWidth={1.5} />
                </span>
                <h3 className="mt-5 font-heading text-3xl font-medium text-[#F3EBDD]">
                  No Saved Destinations Yet
                </h3>
                <p className="mt-2.5 max-w-md text-sm leading-relaxed text-[#D3C9B7]">
                  Tap the heart icon on any destination card above to build your personal list of
                  places across Maharashtra.
                </p>
                <a
                  href="#explore"
                  className="mt-6 inline-flex items-center gap-2 border border-[#C6A15B] bg-[#C6A15B] px-5 py-2.5 text-xs font-semibold tracking-wide text-[#142D26] transition-colors hover:bg-[#D7B574]"
                >
                  <span>Explore Destinations</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </a>
              </div>
            ) : (
              <div
                id="favourites-grid"
                className="mt-10 grid items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-7"
              >
                {favouritesList.map((destination) => {
                  const inTrip = tripIds.includes(destination.id);
                  return (
                    <article
                      key={destination.id}
                      className="favourite-card-enter group flex h-full flex-col overflow-hidden border border-[#C6A15B]/28 bg-[#214638]/85 shadow-[0_18px_38px_-22px_rgba(10,25,20,0.85)] transition-all duration-300 ease-out hover:-translate-y-1 hover:border-[#C6A15B] hover:shadow-[0_24px_46px_-22px_rgba(10,25,20,0.95)]"
                    >
                      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#0E211C]">
                        <button
                          type="button"
                          onClick={() => handleOpenDetails(destination)}
                          className="block h-full w-full text-left focus-visible:outline-offset-[-2px]"
                          aria-label={`View travel guide for ${destination.name}`}
                        >
                          <DestinationArtwork
                            destination={destination}
                            className="h-full w-full transition-transform duration-500 ease-out group-hover:scale-105"
                          />
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0E211C]/88 via-[#142D26]/18 to-[#142D26]/18 transition-opacity duration-300 group-hover:from-[#0E211C]/78"
                          />
                        </button>

                        <span className="pointer-events-none absolute left-3.5 top-3.5 border border-[#C6A15B]/60 bg-[#142D26]/88 px-2.5 py-1 text-[10px] font-semibold tracking-[0.16em] text-[#D7B574] uppercase backdrop-blur-sm">
                          {destination.category}
                        </span>

                        <button
                          type="button"
                          onClick={() => handleToggleFavourite(destination)}
                          aria-label={`Remove ${destination.name} from favourites`}
                          aria-pressed="true"
                          title="Remove from favourites"
                          className="absolute right-3.5 top-3.5 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-[#C6A15B] bg-[#C6A15B] text-[#142D26] shadow-[0_6px_18px_-4px_rgba(198,161,91,0.8)] transition-all duration-200 hover:bg-[#D7B574]"
                        >
                          <Heart className="h-[18px] w-[18px] fill-current" strokeWidth={1.9} />
                        </button>

                        <span className="pointer-events-none absolute bottom-3 left-3.5 right-3.5 inline-flex items-center gap-1.5 text-xs font-medium text-[#F3EBDD]">
                          <MapPin className="h-3.5 w-3.5 shrink-0 text-[#C6A15B]" />
                          <span className="truncate">{destination.region}</span>
                        </span>
                      </div>

                      <div className="flex flex-1 flex-col p-6">
                        <h3 className="font-heading text-[1.8rem] font-medium leading-tight text-[#F3EBDD] transition-colors group-hover:text-[#D7B574]">
                          {destination.name}
                        </h3>

                        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[#F3EBDD]/12 pt-3.5 text-xs text-[#D3C9B7]">
                          <span className="inline-flex items-center gap-1.5">
                            <Calendar className="h-3.5 w-3.5 text-[#C6A15B]" />
                            <span>{destination.bestTime}</span>
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <Clock className="h-3.5 w-3.5 text-[#C6A15B]" />
                            <span className="tabular-nums text-[#F3EBDD]/90">
                              {destination.duration}
                            </span>
                          </span>
                        </div>

                        <div className="mt-5 grid grid-cols-2 gap-2.5 pt-1">
                          <button
                            type="button"
                            onClick={() => handleOpenDetails(destination)}
                            className="border border-[#C6A15B] bg-[#C6A15B] px-3.5 py-2.5 text-xs font-semibold tracking-wide text-[#142D26] transition-colors duration-200 hover:bg-[#D7B574] whitespace-nowrap"
                          >
                            View Details
                          </button>
                          <button
                            type="button"
                            onClick={() => handleAddToTrip(destination)}
                            className={`inline-flex items-center justify-center gap-1.5 border px-3.5 py-2.5 text-xs font-semibold tracking-wide transition-colors duration-200 whitespace-nowrap ${
                              inTrip
                                ? 'border-[#C6A15B]/55 bg-[#142D26] text-[#D7B574] hover:bg-[#0E211C]'
                                : 'border-[#F3EBDD]/28 bg-transparent text-[#F3EBDD] hover:border-[#C6A15B] hover:bg-[#142D26]'
                            }`}
                          >
                            {inTrip ? (
                              <>
                                <Check className="h-3.5 w-3.5 shrink-0" />
                                In Trip
                              </>
                            ) : (
                              <>
                                <Plus className="h-3.5 w-3.5 shrink-0" />
                                Add to Trip
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* ================= PHOTO GALLERY (Deep Forest Darkroom) ================= */}
        <section
          id="gallery"
          className="border-t border-[#C6A15B]/25 bg-gradient-to-b from-[#0E211C] via-[#142D26] to-[#0E211C] px-5 py-24 sm:px-6 lg:px-8 lg:py-28"
        >
          <div className="mx-auto max-w-[1200px]">
            <div className="flex flex-col gap-5 border-b border-[#F3EBDD]/16 pb-12 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl">
                <p className="text-xs font-medium tracking-[0.26em] text-[#C6A15B] uppercase">
                  Visual Journey
                </p>
                <h2 className="mt-4 font-heading text-4xl font-medium leading-[1.05] tracking-tight text-[#F3EBDD] sm:text-5xl lg:text-6xl">
                  Discover Maharashtra Through Photos
                </h2>
              </div>
              <p className="max-w-md text-[15px] leading-relaxed text-[#D3C9B7]">
                Explore the beauty, history, and culture of Maharashtra. Select any photograph
                to view it uncropped in the gallery lightbox.
              </p>
            </div>

            <div
              id="photo-gallery"
              className="mt-12 columns-1 gap-5 space-y-5 sm:columns-2 lg:columns-3"
            >
              {DESTINATIONS.map((destination, index) => {
                const isPortrait =
                  destination.slug === 'raigad' ||
                  destination.slug === 'pratapgad' ||
                  destination.slug === 'sindhudurg';
                const isWide =
                  destination.slug === 'lonar' ||
                  destination.slug === 'tarkarli' ||
                  destination.slug === 'ajanta';
                const aspectClass = isPortrait
                  ? 'aspect-[3/4]'
                  : isWide
                    ? 'aspect-[16/10]'
                    : 'aspect-[4/3]';

                return (
                  <button
                    key={destination.id}
                    type="button"
                    onClick={() => setLightboxIndex(index)}
                    aria-label={`Open ${destination.name} photograph in lightbox`}
                    className="group relative block w-full break-inside-avoid overflow-hidden border border-[#C6A15B]/25 bg-[#214638] text-left shadow-[0_14px_32px_-20px_rgba(10,25,20,0.85)] transition-all duration-300 ease-out hover:border-[#C6A15B] hover:shadow-[0_24px_46px_-22px_rgba(10,25,20,0.95)] focus-visible:outline-offset-2"
                  >
                    <div className={`relative w-full overflow-hidden bg-[#0E211C] ${aspectClass}`}>
                      <DestinationArtwork
                        destination={destination}
                        className="h-full w-full transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0E211C]/92 via-[#142D26]/22 to-[#142D26]/12 transition-opacity duration-300 group-hover:from-[#0E211C]/82"
                      />

                      <span className="pointer-events-none absolute left-4 top-3.5 tabular-nums font-heading text-sm font-medium tracking-[0.14em] text-[#F3EBDD]/90">
                        {String(index + 1).padStart(2, '0')}
                      </span>

                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute right-3.5 top-3.5 flex h-8 w-8 items-center justify-center border border-[#C6A15B]/55 bg-[#142D26]/80 text-[#D7B574] opacity-0 backdrop-blur-sm transition-opacity duration-300 group-hover:opacity-100"
                      >
                        <Maximize2 className="h-3.5 w-3.5" />
                      </span>

                      <div className="pointer-events-none absolute inset-x-0 bottom-0 p-5">
                        <p className="text-[11px] font-medium tracking-[0.16em] text-[#C6A15B] uppercase">
                          {destination.category}
                          <span aria-hidden="true" className="mx-1.5 text-[#D3C9B7]">
                            ·
                          </span>
                          <span className="text-[#F3EBDD]/85">{destination.region}</span>
                        </p>
                        <h3 className="mt-1 font-heading text-2xl font-medium leading-tight text-[#F3EBDD] transition-colors group-hover:text-[#D7B574] sm:text-[1.75rem]">
                          {destination.name}
                        </h3>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* ================= INTERACTIVE MAP ================= */}
        <InteractiveMap onOpenDetails={handleOpenDetails} onNotify={showToast} />

        {/* ================= HERITAGE (Warm Ivory Editorial Spreads) ================= */}
        <section
          id="heritage"
          className="border-t border-[#C6A15B]/30 bg-[#F3EBDD] px-5 py-24 text-[#252B27] sm:px-6 lg:px-8 lg:py-28"
        >
          <div className="mx-auto max-w-[1200px]">
            <div className="flex flex-col gap-6 border-b border-[#142D26]/14 pb-12 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold tracking-[0.26em] text-[#8B6B2E] uppercase">
                  Stories Carved in Time
                </p>
                <h2 className="mt-4 font-heading text-4xl font-medium leading-[1.05] tracking-tight text-[#142D26] sm:text-5xl lg:text-6xl">
                  A Legacy Beyond Centuries
                </h2>
              </div>
              <p className="max-w-md text-[15px] leading-relaxed text-[#4E5650]">
                Maharashtra is a land of remarkable history, architectural wonders, and cultural
                traditions. Every fort, cave, and ancient monument holds a story worth exploring.
              </p>
            </div>

            <div className="mt-14 space-y-12 lg:space-y-16">
              {HERITAGE_PILLARS.map((pillar, index) => {
                const reverse = index % 2 === 1;
                const linkedDestination = DESTINATIONS.find(
                  (item) => item.id === pillar.destinationId
                );

                return (
                  <article
                    key={pillar.number}
                    className="heritage-spread group grid items-stretch overflow-hidden border border-[#142D26]/12 bg-[#FFFDF7] shadow-[0_20px_48px_-28px_rgba(20,45,38,0.28)] transition-colors duration-300 hover:border-[#C6A15B] lg:grid-cols-12"
                    style={{ transitionDelay: `${index * 90}ms` }}
                  >
                    <div
                      className={`relative aspect-[16/10] overflow-hidden bg-[#142D26] lg:col-span-7 lg:aspect-auto lg:min-h-[360px] ${
                        reverse ? 'lg:order-2' : 'lg:order-1'
                      }`}
                    >
                      <img
                        src={pillar.image}
                        alt={pillar.imageAlt}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                      <div
                        aria-hidden="true"
                        className={`pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0E211C]/86 via-[#142D26]/12 to-transparent ${
                          reverse
                            ? 'lg:bg-gradient-to-r lg:from-[#142D26]/45 lg:via-transparent lg:to-transparent'
                            : 'lg:bg-gradient-to-l lg:from-[#142D26]/45 lg:via-transparent lg:to-transparent'
                        }`}
                      />
                      <span className="pointer-events-none absolute bottom-4 left-5 text-xs tracking-wide text-[#F3EBDD]">
                        {pillar.caption}
                      </span>
                    </div>

                    <div
                      className={`flex flex-col justify-between p-7 sm:p-10 lg:col-span-5 lg:p-12 ${
                        reverse ? 'lg:order-1' : 'lg:order-2'
                      }`}
                    >
                      <div>
                        <div className="flex items-baseline justify-between gap-4">
                          <span className="tabular-nums font-heading text-5xl font-medium leading-none text-[#C6A15B]">
                            {pillar.number}
                          </span>
                          <span className="text-[11px] font-semibold tracking-[0.18em] text-[#8B6B2E] uppercase">
                            {pillar.kicker}
                          </span>
                        </div>

                        <div
                          aria-hidden="true"
                          className="my-6 h-px w-16 bg-[#C6A15B]/75 transition-all duration-500 group-hover:w-24 group-hover:bg-[#C6A15B]"
                        />

                        <h3 className="font-heading text-3xl font-medium leading-tight text-[#142D26] sm:text-4xl">
                          {pillar.title}
                        </h3>

                        <p className="mt-4 text-[15px] leading-[1.8] text-[#4E5650]">
                          {pillar.description}
                        </p>
                      </div>

                      {linkedDestination && (
                        <div className="mt-8 border-t border-[#142D26]/10 pt-5">
                          <button
                            type="button"
                            onClick={() => handleOpenDetails(linkedDestination)}
                            className="inline-flex items-center gap-2.5 text-xs font-semibold tracking-[0.14em] text-[#8B6B2E] uppercase transition-colors hover:text-[#142D26]"
                          >
                            <span>{pillar.linkLabel}</span>
                            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                          </button>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* ================= EXPERIENCES (Deep Forest Green Showcase) ================= */}
        <section
          id="experiences"
          className="border-t border-[#C6A15B]/25 bg-gradient-to-b from-[#142D26] via-[#1A392F] to-[#142D26] px-5 py-24 sm:px-6 lg:px-8 lg:py-28"
        >
          <div className="mx-auto max-w-[1200px]">
            <div className="flex flex-col gap-5 border-b border-[#F3EBDD]/16 pb-12 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl">
                <p className="text-xs font-medium tracking-[0.26em] text-[#C6A15B] uppercase">
                  Make Memories
                </p>
                <h2 className="mt-4 font-heading text-4xl font-medium leading-[1.05] tracking-tight text-[#F3EBDD] sm:text-5xl lg:text-6xl">
                  Experiences to Remember
                </h2>
              </div>
              <p className="max-w-md text-[15px] leading-relaxed text-[#D3C9B7]">
                More than sightseeing—discover experiences that bring you closer to the
                geography and spirit of Maharashtra.
              </p>
            </div>

            <div className="mt-12 grid items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {EXPERIENCES.map(
                ({ number, title, description, Icon, image, imageAlt, filterCategory }) => (
                  <article
                    key={title}
                    className="group flex h-full flex-col overflow-hidden border border-[#C6A15B]/22 bg-[#214638] shadow-[0_16px_36px_-22px_rgba(10,25,20,0.85)] transition-all duration-300 ease-out hover:-translate-y-1.5 hover:border-[#C6A15B] hover:shadow-[0_26px_46px_-24px_rgba(10,25,20,0.95)]"
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#0E211C]">
                      <img
                        src={image}
                        alt={imageAlt}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#214638] via-[#142D26]/30 to-[#0E211C]/35"
                      />

                      <span className="pointer-events-none absolute left-4 top-3.5 tabular-nums font-heading text-2xl font-medium leading-none text-[#D7B574]">
                        {number}
                      </span>
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute right-3.5 top-3.5 flex h-8 w-8 items-center justify-center border border-[#C6A15B]/45 bg-[#142D26]/75 text-[#C6A15B] backdrop-blur-sm"
                      >
                        <Icon className="h-4 w-4" strokeWidth={1.6} />
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col p-6">
                      <div
                        aria-hidden="true"
                        className="mb-4 h-px w-10 bg-[#C6A15B]/65 transition-all duration-500 group-hover:w-16 group-hover:bg-[#C6A15B]"
                      />
                      <h3 className="font-heading text-[1.75rem] font-medium leading-tight text-[#F3EBDD] transition-colors group-hover:text-[#D7B574]">
                        {title}
                      </h3>
                      <p className="mt-3 flex-1 text-[13.5px] leading-[1.75] text-[#D3C9B7]">
                        {description}
                      </p>

                      <div className="mt-6 border-t border-[#F3EBDD]/14 pt-4">
                        <a
                          href="#explore"
                          onClick={() => {
                            setSelectedCategory(filterCategory);
                            setSearchText('');
                          }}
                          className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.14em] text-[#D7B574] uppercase transition-colors hover:text-[#F3EBDD]"
                        >
                          <span>Explore Destinations</span>
                          <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                        </a>
                      </div>
                    </div>
                  </article>
                )
              )}
            </div>
          </div>
        </section>

        {/* ================= TRIP PLANNER, BUDGET, CHECKLIST, WEATHER ================= */}
        <TripTools
          tripList={tripList}
          onAddToTrip={handleAddToTrip}
          onRemoveFromTrip={handleRemoveFromTrip}
          onClearTrip={handleClearTrip}
          onOpenDetails={handleOpenDetails}
          onNotify={showToast}
        />

        {/* ================= ABOUT (Warm Ivory Editorial Close) ================= */}
        <section
          id="about"
          className="border-t border-[#C6A15B]/30 bg-[#F3EBDD] px-5 py-24 text-[#252B27] sm:px-6 lg:px-8 lg:py-28"
        >
          <div className="mx-auto max-w-[1200px]">
            <div className="grid items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
              {/* Editorial Narrative */}
              <div className="flex flex-col justify-center lg:col-span-6">
                <p className="text-xs font-semibold tracking-[0.26em] text-[#8B6B2E] uppercase">
                  Our Purpose
                </p>
                <h2 className="mt-4 font-heading text-4xl font-medium leading-[1.06] tracking-tight text-[#142D26] sm:text-5xl lg:text-[3.5rem]">
                  Discover the Maharashtra You Haven&apos;t Seen.
                </h2>

                <div aria-hidden="true" className="my-7 h-px w-16 bg-[#C6A15B]" />

                <p className="text-[15.5px] leading-[1.8] text-[#252B27]">
                  Hidden Maharashtra is a digital tourism experience created to showcase the
                  extraordinary destinations, cultural heritage, and natural beauty of
                  Maharashtra. Our mission is to encourage visitors to explore beyond well-known
                  stops and discover the stories that make this state remarkable.
                </p>

                <p className="mt-4 text-[15px] leading-[1.8] text-[#4E5650]">
                  Designed as an interactive tourism and local heritage guide, the platform aims
                  to promote Maharashtra&apos;s lesser-known destinations, preserve awareness of
                  local heritage, and provide visitors with a practical digital travel-planning
                  experience.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <a
                    href="#explore"
                    className="inline-flex items-center gap-2.5 border border-[#142D26] bg-[#142D26] px-5 py-3 text-xs font-semibold tracking-wide text-[#F3EBDD] transition-colors hover:bg-[#214638] whitespace-nowrap"
                  >
                    <span>Explore Destinations</span>
                    <ArrowRight className="h-3.5 w-3.5 text-[#C6A15B]" />
                  </a>
                  <a
                    href="#trip-planner"
                    className="inline-flex items-center gap-2 border border-[#C6A15B] bg-[#FFFDF7] px-5 py-3 text-xs font-semibold tracking-wide text-[#142D26] transition-colors hover:bg-[#C6A15B] whitespace-nowrap"
                  >
                    Open Trip Planner
                  </a>
                </div>
              </div>

              {/* Editorial Photograph */}
              <div className="group relative aspect-[4/3] overflow-hidden rounded-xl border border-[#C6A15B]/35 bg-[#142D26] shadow-[0_24px_56px_-28px_rgba(20,45,38,0.4)] lg:col-span-6 lg:aspect-auto lg:min-h-[420px]">
                <img
                  src="/assets/images/kaas-plateau.jpg"
                  alt="Seasonal wildflower plateau and misty hills at Kaas Plateau in Satara, Maharashtra"
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0E211C]/88 via-[#142D26]/18 to-transparent"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 p-6">
                  <p className="text-[11px] font-medium tracking-[0.2em] text-[#C6A15B] uppercase">
                    Satara · Sahyadri Highlands
                  </p>
                  <p className="mt-1 font-heading text-2xl font-medium text-[#F3EBDD]">
                    Kaas Plateau
                  </p>
                </div>
              </div>
            </div>

            {/* Project Objectives */}
            <div className="mt-16 grid gap-8 border-t border-[#142D26]/14 pt-12 md:grid-cols-3 lg:gap-10">
              <div>
                <span className="tabular-nums font-heading text-3xl font-medium leading-none text-[#C6A15B]">
                  01
                </span>
                <h3 className="mt-3 font-heading text-2xl font-medium text-[#142D26]">
                  Lesser-Known Destinations
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#4E5650]">
                  Promote remarkable places beyond popular stops across the Sahyadri hills,
                  Konkan coastline, and Deccan plateau.
                </p>
              </div>

              <div>
                <span className="tabular-nums font-heading text-3xl font-medium leading-none text-[#C6A15B]">
                  02
                </span>
                <h3 className="mt-3 font-heading text-2xl font-medium text-[#142D26]">
                  Local Heritage Awareness
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#4E5650]">
                  Encourage appreciation for historic forts, rock-cut caves, living traditions,
                  and the diverse natural landscapes of Maharashtra.
                </p>
              </div>

              <div>
                <span className="tabular-nums font-heading text-3xl font-medium leading-none text-[#C6A15B]">
                  03
                </span>
                <h3 className="mt-3 font-heading text-2xl font-medium text-[#142D26]">
                  Interactive Travel Planning
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#4E5650]">
                  Support visitors with travel guides, an interactive map, a trip planner, a
                  budget calculator, a packing checklist, and weather profiles.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* ================= FOOTER (Deep Forest Green) ================= */}
      <footer className="border-t border-[#C6A15B]/45 bg-gradient-to-b from-[#142D26] to-[#0E211C] px-5 pt-16 pb-12 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[1200px]">
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
            {/* Brand & Description */}
            <div className="sm:col-span-2 lg:col-span-5">
              <a
                href="#home"
                className="inline-block font-heading text-3xl font-medium tracking-wide text-[#F3EBDD] transition-colors hover:text-[#C6A15B]"
              >
                Hidden Maharashtra
              </a>
              <p className="mt-1.5 text-xs font-medium tracking-[0.2em] text-[#C6A15B] uppercase">
                Discover Beyond the Ordinary.
              </p>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-[#D3C9B7]">
                An interactive tourism and local heritage website showcasing Maharashtra&apos;s
                hidden beauty, historical monuments, cultural heritage, and natural attractions.
              </p>

              <a
                href="https://github.com/dighesarthak42-hub/hidden-maharashtra"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex items-center gap-2.5 rounded-lg border border-[#C6A15B]/40 bg-[#214638]/75 px-4 py-2.5 text-xs font-medium text-[#F3EBDD] transition-colors hover:border-[#C6A15B] hover:bg-[#C6A15B] hover:text-[#142D26]"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  className="h-4 w-4 fill-current"
                >
                  <path d="M12 0.3C5.37 0.3 0 5.67 0 12.3c0 5.3 3.44 9.8 8.2 11.39.6.11.82-.26.82-.58 0-.29-.01-1.04-.02-2.04-3.34.73-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.09-.75.08-.73.08-.73 1.2.08 1.84 1.24 1.84 1.24 1.07 1.83 2.81 1.3 3.49 1 .11-.78.42-1.31.76-1.61-2.66-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.12-.3-.54-1.52.12-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.29-1.55 3.3-1.23 3.3-1.23.66 1.66.24 2.88.12 3.18.77.84 1.24 1.91 1.24 3.22 0 4.61-2.81 5.63-5.48 5.92.43.37.81 1.1.81 2.22 0 1.6-.01 2.9-.01 3.29 0 .32.22.7.83.58C20.56 22.1 24 17.6 24 12.3 24 5.67 18.63 0.3 12 0.3Z" />
                </svg>
                <span>View on GitHub</span>
                <ArrowUpRight className="h-3.5 w-3.5 opacity-85" />
              </a>
            </div>

            {/* Navigation Column 1: Discover */}
            <nav aria-label="Footer discover links" className="lg:col-span-2 lg:col-start-7">
              <p className="text-[11px] font-medium tracking-[0.2em] text-[#C6A15B] uppercase">
                Discover
              </p>
              <ul className="mt-4 space-y-2.5 text-sm text-[#D3C9B7]">
                <li>
                  <a href="#home" className="transition-colors hover:text-[#D7B574]">
                    Home
                  </a>
                </li>
                <li>
                  <a href="#explore" className="transition-colors hover:text-[#D7B574]">
                    Explore
                  </a>
                </li>
                <li>
                  <a href="#favourites" className="transition-colors hover:text-[#D7B574]">
                    Favourites
                  </a>
                </li>
                <li>
                  <a href="#gallery" className="transition-colors hover:text-[#D7B574]">
                    Gallery
                  </a>
                </li>
                <li>
                  <a href="#map-section" className="transition-colors hover:text-[#D7B574]">
                    Map
                  </a>
                </li>
              </ul>
            </nav>

            {/* Navigation Column 2: Heritage & Experiences */}
            <nav aria-label="Footer culture links" className="lg:col-span-2">
              <p className="text-[11px] font-medium tracking-[0.2em] text-[#C6A15B] uppercase">
                Culture
              </p>
              <ul className="mt-4 space-y-2.5 text-sm text-[#D3C9B7]">
                <li>
                  <a href="#heritage" className="transition-colors hover:text-[#D7B574]">
                    Heritage
                  </a>
                </li>
                <li>
                  <a href="#experiences" className="transition-colors hover:text-[#D7B574]">
                    Experiences
                  </a>
                </li>
                <li>
                  <a href="#about" className="transition-colors hover:text-[#D7B574]">
                    About
                  </a>
                </li>
              </ul>
            </nav>

            {/* Navigation Column 3: Planning Tools */}
            <nav aria-label="Footer planning links" className="lg:col-span-2">
              <p className="text-[11px] font-medium tracking-[0.2em] text-[#C6A15B] uppercase">
                Plan Trip
              </p>
              <ul className="mt-4 space-y-2.5 text-sm text-[#D3C9B7]">
                <li>
                  <a href="#trip-planner" className="transition-colors hover:text-[#D7B574]">
                    Trip Planner
                  </a>
                </li>
                <li>
                  <a href="#budget-calculator" className="transition-colors hover:text-[#D7B574]">
                    Budget Calculator
                  </a>
                </li>
                <li>
                  <a href="#travel-checklist" className="transition-colors hover:text-[#D7B574]">
                    Checklist
                  </a>
                </li>
                <li>
                  <a href="#weather-explorer" className="transition-colors hover:text-[#D7B574]">
                    Weather Explorer
                  </a>
                </li>
              </ul>
            </nav>
          </div>

          <div className="mt-14 flex flex-col gap-4 border-t border-[#F3EBDD]/14 pt-6 text-xs text-[#D3C9B7] sm:flex-row sm:items-center sm:justify-between">
            <p>© 2026 Hidden Maharashtra. Created for discovery and exploration.</p>

            <div className="flex flex-wrap items-center gap-5">
              <span className="italic text-[#C6A15B]">Explore. Experience. Discover.</span>
              <a
                href="#home"
                className="inline-flex items-center gap-1.5 text-[#F3EBDD] transition-colors hover:text-[#D7B574]"
              >
                <span>Back to top</span>
                <ArrowUp className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      </footer>

      {/* ================= MODALS & TOAST ================= */}
      <DestinationModal
        destination={activeDestination}
        isInTrip={activeDestination ? tripIds.includes(activeDestination.id) : false}
        isFavourite={activeDestination ? favouriteIds.includes(activeDestination.id) : false}
        onClose={() => setActiveDestination(null)}
        onAddToTrip={handleAddToTrip}
        onToggleFavourite={handleToggleFavourite}
      />

      <GalleryLightbox
        destinations={DESTINATIONS}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={setLightboxIndex}
        onOpenDetails={handleOpenDetails}
      />

      <TravelAssistant
        tripIds={tripIds}
        hasActiveModal={Boolean(activeDestination || lightboxIndex !== null)}
        onOpenDetails={handleOpenDetails}
        onAddToTrip={handleAddToTrip}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-6 left-1/2 z-50 -translate-x-1/2 border px-5 py-3 text-sm font-medium shadow-xl transition-opacity ${
            toast.tone === 'warning'
              ? 'border-[#C6A15B] bg-[#214638] text-[#F3EBDD]'
              : 'border-[#C6A15B]/80 bg-[#142D26] text-[#F3EBDD]'
          }`}
        >
          {toast.message}
        </div>
      )}
    </div>
  );
}

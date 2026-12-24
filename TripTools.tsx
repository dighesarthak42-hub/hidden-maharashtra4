import React, { useEffect, useMemo, useState } from 'react';
import { jsPDF } from 'jspdf';
import {
  FileDown,
  Trash2,
  RotateCcw,
  Plus,
  Calendar,
  Clock,
  MapPin,
  Compass,
  Eye,
  Users,
  Car,
  Building2,
  Utensils,
  Receipt,
  Calculator,
  Sun,
  CloudSun,
  Cloud,
  CloudRain,
  Wind,
  Droplets,
  ThermometerSun,
  Briefcase,
  Shirt,
  HeartPulse,
  Backpack,
  Check,
  CheckCircle2,
  ChevronDown,
  Info,
} from 'lucide-react';
import {
  ALL_CHECKLIST_ITEMS,
  CHECKLIST_GROUPS,
  DESTINATIONS,
  type Destination,
  type WeatherInfo,
} from '../data/destinations';

export interface BudgetState {
  travellers: string;
  days: string;
  travelCost: string;
  hotelCost: string;
  foodCost: string;
  otherCost: string;
}

interface ParsedBudget {
  travellers: number;
  days: number;
  totalTravel: number;
  totalHotel: number;
  totalFood: number;
  totalOther: number;
  totalBudget: number;
  perPerson: number;
}

function parseBudget(state: BudgetState): ParsedBudget | null {
  const travellers = Number(state.travellers);
  const days = Number(state.days);
  const travelCost = Number(state.travelCost);
  const hotelCost = Number(state.hotelCost);
  const foodCost = Number(state.foodCost);
  const otherCost = Number(state.otherCost);

  const values = [travellers, days, travelCost, hotelCost, foodCost, otherCost];
  if (
    !values.every(Number.isFinite) ||
    !Number.isInteger(travellers) ||
    !Number.isInteger(days) ||
    travellers < 1 ||
    days < 1 ||
    values.slice(2).some((v) => v < 0)
  ) {
    return null;
  }

  const totalTravel = travelCost;
  const totalHotel = hotelCost * days;
  const totalFood = foodCost * travellers * days;
  const totalOther = otherCost;
  const totalBudget = totalTravel + totalHotel + totalFood + totalOther;
  const perPerson = totalBudget / travellers;

  return {
    travellers,
    days,
    totalTravel,
    totalHotel,
    totalFood,
    totalOther,
    totalBudget,
    perPerson,
  };
}

function formatINR(amount: number): string {
  return `₹${amount.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
}

function formatPDFRupees(amount: number): string {
  return `Rs. ${amount.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
}

const CHECKLIST_STORAGE_KEY = 'hiddenMaharashtraPackingChecklistV2';

function ChecklistCategoryIcon({ groupId }: { groupId: string }) {
  const className = 'h-4 w-4 text-[#8B6B2E]';
  switch (groupId) {
    case 'essentials':
      return <Briefcase className={className} strokeWidth={1.6} />;
    case 'clothing':
      return <Shirt className={className} strokeWidth={1.6} />;
    case 'personal-care':
      return <HeartPulse className={className} strokeWidth={1.6} />;
    case 'adventure':
      return <Backpack className={className} strokeWidth={1.6} />;
    default:
      return <Briefcase className={className} strokeWidth={1.6} />;
  }
}

function WeatherGlyph({
  iconKey,
  className = 'h-14 w-14 text-[#C6A15B]',
  strokeWidth = 1.4,
}: {
  iconKey: WeatherInfo['iconKey'];
  className?: string;
  strokeWidth?: number;
}) {
  switch (iconKey) {
    case 'sun':
      return <Sun className={className} strokeWidth={strokeWidth} />;
    case 'warm':
      return <ThermometerSun className={className} strokeWidth={strokeWidth} />;
    case 'partly-cloudy':
      return <CloudSun className={className} strokeWidth={strokeWidth} />;
    case 'cloudy':
      return <Cloud className={className} strokeWidth={strokeWidth} />;
    case 'rain':
      return <CloudRain className={className} strokeWidth={strokeWidth} />;
    case 'breeze':
      return <Wind className={className} strokeWidth={strokeWidth} />;
  }
}

function parseDurationDays(duration: string): number {
  const lower = duration.toLowerCase();
  if (lower.includes('half')) return 0.5;
  const match = lower.match(/(\d+(\.\d+)?)/);
  return match ? Number(match[1]) : 1;
}

interface TripToolsProps {
  tripList: Destination[];
  onAddToTrip: (destination: Destination) => void;
  onRemoveFromTrip: (id: number) => void;
  onClearTrip: () => void;
  onOpenDetails: (destination: Destination) => void;
  onNotify: (message: string, tone?: 'info' | 'warning') => void;
}

export const TripTools: React.FC<TripToolsProps> = ({
  tripList,
  onAddToTrip,
  onRemoveFromTrip,
  onClearTrip,
  onOpenDetails,
  onNotify,
}) => {
  const [selectedAddId, setSelectedAddId] = useState<string>(String(DESTINATIONS[0].id));
  const [confirmingTripReset, setConfirmingTripReset] = useState(false);
  const [budgetInput, setBudgetInput] = useState<BudgetState>({
    travellers: '2',
    days: '3',
    travelCost: '2000',
    hotelCost: '1500',
    foodCost: '500',
    otherCost: '1000',
  });
  const [calculatedBudget, setCalculatedBudget] = useState<ParsedBudget | null>(() =>
    parseBudget({
      travellers: '2',
      days: '3',
      travelCost: '2000',
      hotelCost: '1500',
      foodCost: '500',
      otherCost: '1000',
    })
  );
  const [budgetError, setBudgetError] = useState('');

  // Packing checklist state synced to localStorage
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem(CHECKLIST_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as Record<string, boolean>) : {};
    } catch {
      return {};
    }
  });
  const [confirmingReset, setConfirmingReset] = useState(false);

  // Weather explorer state
  const [weatherSlug, setWeatherSlug] = useState<string>(DESTINATIONS[0].slug);

  useEffect(() => {
    try {
      localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(checkedItems));
    } catch {
      // Ignore storage quota errors
    }
  }, [checkedItems]);

  const packedCount = useMemo(
    () => ALL_CHECKLIST_ITEMS.filter((item) => checkedItems[item.id]).length,
    [checkedItems]
  );
  const totalChecklistItems = ALL_CHECKLIST_ITEMS.length;
  const packedPercent =
    totalChecklistItems === 0 ? 0 : Math.round((packedCount / totalChecklistItems) * 100);

  const activeWeatherPlace = useMemo(
    () => DESTINATIONS.find((d) => d.slug === weatherSlug) ?? DESTINATIONS[0],
    [weatherSlug]
  );

  const suggestedDaysTotal = useMemo(
    () => tripList.reduce((sum, dest) => sum + parseDurationDays(dest.duration), 0),
    [tripList]
  );

  const availableDestinations = useMemo(
    () => DESTINATIONS.filter((dest) => !tripList.some((added) => added.id === dest.id)),
    [tripList]
  );

  const handleQuickAdd = (event: React.FormEvent) => {
    event.preventDefault();
    const target = DESTINATIONS.find((d) => String(d.id) === selectedAddId);
    if (!target) return;
    onAddToTrip(target);
    const nextAvailable = DESTINATIONS.find(
      (d) => d.id !== target.id && !tripList.some((item) => item.id === d.id)
    );
    if (nextAvailable) {
      setSelectedAddId(String(nextAvailable.id));
    }
  };

  const handleBudgetFieldChange = (field: keyof BudgetState, value: string) => {
    setBudgetInput((prev) => {
      const next = { ...prev, [field]: value };
      const parsed = parseBudget(next);
      if (parsed) {
        setBudgetError('');
        setCalculatedBudget(parsed);
      }
      return next;
    });
  };

  const handleCalculateBudget = (event: React.FormEvent) => {
    event.preventDefault();
    const parsed = parseBudget(budgetInput);
    if (!parsed) {
      setBudgetError(
        'Please enter whole numbers of 1 or more for travellers and days, and non-negative amounts for expenses.'
      );
      setCalculatedBudget(null);
      return;
    }
    setBudgetError('');
    setCalculatedBudget(parsed);
  };

  const handleDownloadPDF = () => {
    if (tripList.length === 0) {
      onNotify('Please add at least one destination to your trip first.', 'warning');
      return;
    }

    const parsed = parseBudget(budgetInput);
    if (!parsed) {
      onNotify('Please enter valid budget details before downloading your plan.', 'warning');
      return;
    }

    const doc = new jsPDF();
    let y = 20;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(22);
    doc.text('HIDDEN MAHARASHTRA', 20, y);
    y += 10;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(12);
    doc.text('Your Personal Travel Plan', 20, y);
    y += 8;

    doc.setFontSize(10);
    doc.text(`Generated on: ${new Date().toLocaleDateString('en-IN')}`, 20, y);
    y += 14;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.text('YOUR SELECTED DESTINATIONS', 20, y);
    y += 8;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(11);
    doc.text(`Total Destinations: ${tripList.length}`, 20, y);
    y += 11;

    tripList.forEach((destination, index) => {
      if (y > 250) {
        doc.addPage();
        y = 20;
      }

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.text(`${index + 1}. ${destination.name}`, 20, y);
      y += 7;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);

      const lines = [
        `Location: ${destination.region}`,
        `Category: ${destination.category}`,
        `Best Time: ${destination.bestTime}`,
        `Suggested Duration: ${destination.duration}`,
      ];

      lines.forEach((line) => {
        const wrapped = doc.splitTextToSize(line, 165) as string[];
        if (y + wrapped.length * 6 > 275) {
          doc.addPage();
          y = 20;
        }
        doc.text(wrapped, 25, y);
        y += wrapped.length * 6;
      });

      y += 5;
      doc.setDrawColor(210, 210, 210);
      doc.line(20, y, 190, y);
      y += 9;
    });

    if (y > 190) {
      doc.addPage();
      y = 20;
    } else {
      y += 8;
    }

    doc.setDrawColor(198, 161, 91);
    doc.line(20, y, 190, y);
    y += 11;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.text('ESTIMATED TRAVEL BUDGET', 20, y);
    y += 11;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(11);

    const rows: Array<[string, string]> = [
      ['Number of Travellers', String(parsed.travellers)],
      ['Number of Days', String(parsed.days)],
      ['Travel Expenses', formatPDFRupees(parsed.totalTravel)],
      ['Hotel Expenses', formatPDFRupees(parsed.totalHotel)],
      ['Food Expenses', formatPDFRupees(parsed.totalFood)],
      ['Other Expenses', formatPDFRupees(parsed.totalOther)],
    ];

    rows.forEach(([label, val]) => {
      if (y > 270) {
        doc.addPage();
        y = 20;
      }
      doc.text(`${label}:`, 20, y);
      doc.text(val, 115, y);
      y += 8;
    });

    y += 4;
    doc.setDrawColor(198, 161, 91);
    doc.line(20, y, 190, y);
    y += 11;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.text(`TOTAL BUDGET: ${formatPDFRupees(parsed.totalBudget)}`, 20, y);
    y += 10;

    doc.setFontSize(12);
    doc.text(`COST PER PERSON: ${formatPDFRupees(parsed.perPerson)}`, 20, y);
    y += 14;

    doc.setFont('helvetica', 'italic');
    doc.setFontSize(9);
    const note = doc.splitTextToSize(
      'Note: This is an estimated budget based on the values entered by the visitor. Actual travel expenses may vary.',
      170
    ) as string[];
    doc.text(note, 20, y);

    doc.save('Hidden-Maharashtra-Travel-Plan.pdf');
    onNotify('Your travel plan PDF has been downloaded.');
  };

  const toggleChecklistItem = (id: string) => {
    setCheckedItems((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleConfirmReset = () => {
    setCheckedItems({});
    setConfirmingReset(false);
    onNotify('Packing checklist reset.');
  };

  return (
    <>
      {/* TRIP PLANNER */}
      <section
        id="trip-planner"
        className="border-t border-[#142D26]/12 bg-[#F3EBDD] px-5 py-24 text-[#252B27] sm:px-6 lg:px-8 lg:py-28"
      >
        <div className="mx-auto max-w-[1200px]">
          <div className="flex flex-col gap-5 border-b border-[#142D26]/14 pb-12 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-medium tracking-[0.26em] text-[#8B6B2E] uppercase">
                Plan Your Next Adventure
              </p>
              <h2 className="mt-4 font-heading text-4xl font-medium leading-[1.05] tracking-tight text-[#142D26] sm:text-5xl lg:text-6xl">
                Create Your Journey
              </h2>
            </div>
            <p className="max-w-md text-[15px] leading-relaxed text-[#4E5650]">
              Build your personal Maharashtra itinerary from any of the {DESTINATIONS.length} curated destinations,
              keep it saved automatically, and export your plan with budget estimates as a PDF.
            </p>
          </div>

          <div className="mt-10 grid items-start gap-6 lg:grid-cols-12 lg:gap-7">
            {/* Planner Controls & Summary Sidebar */}
            <aside className="space-y-5 lg:col-span-4 lg:sticky lg:top-24">
              {/* Quick Destination Selector */}
              <form
                onSubmit={handleQuickAdd}
                className="rounded-xl border border-[#142D26]/12 bg-[#FFFDF7] p-6 shadow-[0_18px_40px_-28px_rgba(20,45,38,0.22)]"
              >
                <p className="text-[11px] font-medium tracking-[0.2em] text-[#8B6B2E] uppercase">
                  Add a Stop
                </p>
                <h3 className="mt-2 font-heading text-2xl font-medium text-[#142D26]">
                  Select Destination
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#4E5650]">
                  Pick a destination below or add stops directly from the Explore section.
                </p>

                <label htmlFor="planner-destination-select" className="mt-5 block text-xs font-medium text-[#252B27]">
                  Destination
                </label>
                <select
                  id="planner-destination-select"
                  value={selectedAddId}
                  onChange={(e) => setSelectedAddId(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#142D26]/20 bg-[#F3EBDD]/55 px-3.5 py-2.5 text-sm text-[#252B27] transition-colors focus:border-[#C6A15B] focus:outline-none focus:ring-1 focus:ring-[#C6A15B]/45"
                >
                  {DESTINATIONS.map((dest) => {
                    const alreadyAdded = tripList.some((item) => item.id === dest.id);
                    return (
                      <option key={dest.id} value={dest.id}>
                        {dest.name} — {dest.region}
                        {alreadyAdded ? ' (Added)' : ''}
                      </option>
                    );
                  })}
                </select>

                <button
                  type="submit"
                  className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[#C6A15B] bg-[#C6A15B] px-4 py-2.5 text-sm font-semibold text-[#142D26] transition-colors hover:bg-[#D7B574]"
                >
                  <Plus className="h-4 w-4" />
                  Add to Itinerary
                </button>

                {availableDestinations.length === 0 && (
                  <p className="mt-3 text-center text-xs font-medium text-[#214638]">
                    All {DESTINATIONS.length} destinations are included in your itinerary.
                  </p>
                )}
              </form>

              {/* Trip Summary & Export Panel */}
              <div
                id="planner-summary"
                className="rounded-xl border border-[#C6A15B]/40 bg-gradient-to-br from-[#214638] to-[#142D26] p-6 shadow-[0_18px_40px_-24px_rgba(14,33,28,0.55)]"
              >
                <p className="text-[11px] font-medium tracking-[0.2em] text-[#C6A15B] uppercase">
                  Itinerary Summary
                </p>

                <div className="mt-5 grid grid-cols-2 gap-3">
                  <div className="rounded-lg border border-[#F3EBDD]/14 bg-[#0E211C]/50 p-4">
                    <span className="block text-[11px] text-[#D3C9B7]">Selected Places</span>
                    <strong
                      id="planner-count"
                      className="mt-1 block tabular-nums font-heading text-3xl font-medium leading-none text-[#C6A15B]"
                    >
                      {tripList.length}
                    </strong>
                  </div>
                  <div className="rounded-lg border border-[#C6A15B]/30 bg-[#0E211C]/50 p-4">
                    <span className="block text-[11px] text-[#D3C9B7]">Suggested Pace</span>
                    <strong className="mt-1 block tabular-nums font-heading text-3xl font-medium leading-none text-[#F3EBDD]">
                      {suggestedDaysTotal === 0
                        ? '0d'
                        : `${Number.isInteger(suggestedDaysTotal) ? suggestedDaysTotal : suggestedDaysTotal.toFixed(1)}d`}
                    </strong>
                  </div>
                </div>

                <div className="mt-5 space-y-2.5 border-t border-[#F3EBDD]/12 pt-5">
                  <button
                    type="button"
                    id="download-travel-plan"
                    onClick={handleDownloadPDF}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[#C6A15B] bg-[#C6A15B] px-4 py-2.5 text-sm font-semibold text-[#142D26] transition-colors hover:bg-[#D7B574]"
                  >
                    <FileDown className="h-4 w-4" />
                    Download Travel Plan PDF
                  </button>

                  {!confirmingTripReset ? (
                    <button
                      type="button"
                      onClick={() => setConfirmingTripReset(true)}
                      disabled={tripList.length === 0}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[#F3EBDD]/22 bg-transparent px-4 py-2 text-xs font-medium text-[#D3C9B7] transition-colors hover:border-[#C6A15B]/70 hover:text-[#F3EBDD] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Reset Itinerary
                    </button>
                  ) : (
                    <div className="rounded-lg border border-[#C6A15B]/45 bg-[#0E211C]/75 p-3 text-center">
                      <p className="text-xs text-[#F3EBDD]">Clear all saved stops?</p>
                      <div className="mt-2.5 flex justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            onClearTrip();
                            setConfirmingTripReset(false);
                          }}
                          className="rounded-md border border-[#C6A15B] bg-[#C6A15B] px-3 py-1.5 text-xs font-semibold text-[#142D26] hover:bg-[#D7B574]"
                        >
                          Yes, Clear
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmingTripReset(false)}
                          className="rounded-md border border-[#F3EBDD]/24 px-3 py-1.5 text-xs font-medium text-[#F3EBDD] hover:border-[#C6A15B]"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                <p className="mt-4 text-[11px] leading-relaxed text-[#D3C9B7]">
                  Saved automatically in your browser. PDF includes your selected destinations
                  and current budget calculator values.
                </p>
              </div>
            </aside>

            {/* Itinerary Cards Column */}
            <div className="rounded-xl border border-[#142D26]/12 bg-[#FFFDF7] p-5 shadow-[0_20px_50px_-30px_rgba(20,45,38,0.22)] sm:p-8 lg:col-span-8">
              <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#142D26]/12 pb-5">
                <div>
                  <h3 className="font-heading text-3xl font-medium text-[#142D26]">
                    Your Travel List
                  </h3>
                  <p className="mt-1 text-xs text-[#4E5650]">
                    {tripList.length === 0
                      ? 'Start by adding stops from the selector or Explore grid.'
                      : 'Stops arranged in the order you added them. Open any card for full travel guidance.'}
                  </p>
                </div>
                {tripList.length > 0 && (
                  <span className="tabular-nums text-xs font-semibold text-[#214638]">
                    {tripList.length} {tripList.length === 1 ? 'stop' : 'stops'} saved
                  </span>
                )}
              </div>

              <div id="planner-list" className="mt-6">
                {tripList.length === 0 ? (
                  <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-[#142D26]/20 bg-[#F3EBDD]/60 px-6 py-16 text-center">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full border border-[#C6A15B]/50 bg-[#FFFDF7] text-[#8B6B2E]">
                      <Compass className="h-5 w-5" strokeWidth={1.5} />
                    </span>
                    <h4 className="mt-4 font-heading text-2xl font-medium text-[#142D26]">
                      Your itinerary is empty
                    </h4>
                    <p className="mt-2 max-w-md text-sm leading-relaxed text-[#4E5650]">
                      Use the destination selector on the left or browse the Explore section to
                      build your Maharashtra travel list and generate a printable PDF plan.
                    </p>
                    <a
                      href="#explore"
                      className="mt-6 inline-flex items-center gap-2 rounded-lg border border-[#142D26] bg-[#142D26] px-5 py-2.5 text-xs font-semibold tracking-wide text-[#F3EBDD] transition-colors hover:border-[#C6A15B] hover:bg-[#214638]"
                    >
                      Browse Destinations
                    </a>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {tripList.map((destination, index) => (
                      <article
                        key={destination.id}
                        className="group relative flex flex-col gap-4 overflow-hidden rounded-xl border border-[#142D26]/12 bg-[#F3EBDD]/55 p-4 shadow-[0_12px_28px_-24px_rgba(20,45,38,0.28)] transition-all duration-300 hover:border-[#C6A15B] hover:bg-[#FFFDF7] sm:flex-row sm:items-center sm:p-5"
                      >
                        <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden rounded-lg bg-[#142D26] sm:w-36">
                          <img
                            src={destination.image}
                            alt={`${destination.name} in ${destination.region}`}
                            loading="lazy"
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                          />
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0E211C]/75 via-transparent to-transparent"
                          />
                          <span className="pointer-events-none absolute left-2 top-2 rounded bg-[#142D26]/90 px-2 py-0.5 tabular-nums text-[10px] font-semibold tracking-[0.12em] text-[#D7B574] uppercase backdrop-blur-sm">
                            Stop {String(index + 1).padStart(2, '0')}
                          </span>
                        </div>

                        <div className="flex flex-1 flex-col justify-between gap-3">
                          <div>
                            <div className="flex flex-wrap items-center gap-2 text-[11px]">
                              <span className="font-semibold tracking-[0.14em] text-[#8B6B2E] uppercase">
                                {destination.category}
                              </span>
                              <span aria-hidden="true" className="text-[#4E5650]/60">
                                ·
                              </span>
                              <span className="inline-flex items-center gap-1 text-[#4E5650]">
                                <MapPin className="h-3 w-3 text-[#214638]" />
                                {destination.region}
                              </span>
                            </div>

                            <button
                              type="button"
                              onClick={() => onOpenDetails(destination)}
                              className="mt-1.5 text-left font-heading text-2xl font-medium leading-tight text-[#142D26] transition-colors hover:text-[#8B6B2E] sm:text-[1.75rem]"
                            >
                              {destination.name}
                            </button>

                            <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#4E5650]">
                              <span className="inline-flex items-center gap-1.5">
                                <Calendar className="h-3.5 w-3.5 text-[#8B6B2E]" />
                                <span>{destination.bestTime}</span>
                              </span>
                              <span className="inline-flex items-center gap-1.5">
                                <Clock className="h-3.5 w-3.5 text-[#214638]" />
                                <span className="tabular-nums font-medium text-[#252B27]">
                                  {destination.duration}
                                </span>
                              </span>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() => onOpenDetails(destination)}
                              className="inline-flex items-center gap-1.5 rounded-md border border-[#142D26]/22 bg-[#FFFDF7] px-3 py-1.5 text-xs font-medium text-[#142D26] transition-colors hover:border-[#C6A15B] hover:bg-[#142D26] hover:text-[#F3EBDD] whitespace-nowrap"
                            >
                              <Eye className="h-3.5 w-3.5" />
                              View Details
                            </button>
                            <button
                              type="button"
                              onClick={() => onRemoveFromTrip(destination.id)}
                              className="inline-flex items-center gap-1.5 rounded-md border border-[#142D26]/16 bg-transparent px-3 py-1.5 text-xs font-medium text-[#4E5650] transition-colors hover:border-[#8B3A2E]/50 hover:text-[#7A271C] whitespace-nowrap"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              Remove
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
        </div>
      </section>

      {/* BUDGET CALCULATOR */}
      <section
        id="budget-calculator"
        className="border-t border-[#C6A15B]/20 bg-gradient-to-b from-[#142D26] via-[#19382F] to-[#142D26] px-5 py-24 text-[#F3EBDD] sm:px-6 lg:px-8 lg:py-28"
      >
        <div className="mx-auto max-w-[1200px]">
          <div className="flex flex-col gap-5 border-b border-[#F3EBDD]/14 pb-12 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-medium tracking-[0.26em] text-[#C6A15B] uppercase">
                Estimate Expenses
              </p>
              <h2 className="mt-4 font-heading text-4xl font-medium leading-[1.05] tracking-tight text-[#F3EBDD] sm:text-5xl lg:text-6xl">
                Smart Travel Budget Calculator
              </h2>
            </div>
            <p className="max-w-md text-[15px] leading-relaxed text-[#D3C9B7]">
              Estimate your Maharashtra trip expenses before you set off. Values entered here
              also carry directly into your downloadable PDF travel plan.
            </p>
          </div>

          <div className="mt-10 grid items-stretch gap-6 lg:grid-cols-12 lg:gap-7">
            {/* Input Panel */}
            <form
              onSubmit={handleCalculateBudget}
              className="flex flex-col justify-between rounded-xl border border-[#F3EBDD]/14 bg-[#214638]/75 p-6 shadow-[0_20px_50px_-28px_rgba(0,0,0,0.6)] sm:p-8 lg:col-span-6"
            >
              <div className="space-y-7">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-[11px] font-medium tracking-[0.2em] text-[#C6A15B] uppercase">
                        Trip Parameters
                      </p>
                      <h3 className="mt-1.5 font-heading text-3xl font-medium text-[#F3EBDD]">
                        Enter Your Trip Details
                      </h3>
                    </div>
                    <span
                      aria-hidden="true"
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#C6A15B]/38 bg-[#142D26]/80 text-[#C6A15B]"
                    >
                      <Calculator className="h-4 w-4" strokeWidth={1.6} />
                    </span>
                  </div>

                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="travellers"
                        className="flex items-center gap-1.5 text-xs font-medium text-[#D3C9B7]"
                      >
                        <Users className="h-3.5 w-3.5 text-[#C6A15B]" />
                        Number of Travellers
                      </label>
                      <input
                        id="travellers"
                        type="number"
                        min={1}
                        step={1}
                        value={budgetInput.travellers}
                        onChange={(e) => handleBudgetFieldChange('travellers', e.target.value)}
                        className="mt-2 w-full rounded-lg border border-[#F3EBDD]/18 bg-[#142D26] px-3.5 py-2.5 text-sm text-[#F3EBDD] tabular-nums transition-colors hover:border-[#F3EBDD]/32 focus:border-[#C6A15B] focus:outline-none focus:ring-1 focus:ring-[#C6A15B]/40"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="days"
                        className="flex items-center gap-1.5 text-xs font-medium text-[#D3C9B7]"
                      >
                        <Calendar className="h-3.5 w-3.5 text-[#C6A15B]" />
                        Number of Days
                      </label>
                      <input
                        id="days"
                        type="number"
                        min={1}
                        step={1}
                        value={budgetInput.days}
                        onChange={(e) => handleBudgetFieldChange('days', e.target.value)}
                        className="mt-2 w-full rounded-lg border border-[#F3EBDD]/18 bg-[#142D26] px-3.5 py-2.5 text-sm text-[#F3EBDD] tabular-nums transition-colors hover:border-[#F3EBDD]/32 focus:border-[#C6A15B] focus:outline-none focus:ring-1 focus:ring-[#C6A15B]/40"
                      />
                    </div>
                  </div>
                </div>

                {/* Expense Categories */}
                <div className="border-t border-[#F3EBDD]/12 pt-6">
                  <p className="text-[11px] font-medium tracking-[0.2em] text-[#C6A15B] uppercase">
                    Expense Categories (INR)
                  </p>

                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="travel-cost"
                        className="flex items-center gap-1.5 text-xs font-medium text-[#D3C9B7]"
                      >
                        <Car className="h-3.5 w-3.5 text-[#C6A15B]" />
                        Travel Cost (Transport)
                      </label>
                      <div className="relative mt-2">
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-[#D3C9B7]/80"
                        >
                          ₹
                        </span>
                        <input
                          id="travel-cost"
                          type="number"
                          min={0}
                          value={budgetInput.travelCost}
                          onChange={(e) => handleBudgetFieldChange('travelCost', e.target.value)}
                          className="w-full rounded-lg border border-[#F3EBDD]/18 bg-[#142D26] py-2.5 pl-8 pr-3.5 text-sm text-[#F3EBDD] tabular-nums transition-colors hover:border-[#F3EBDD]/32 focus:border-[#C6A15B] focus:outline-none focus:ring-1 focus:ring-[#C6A15B]/40"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="hotel-cost"
                        className="flex items-center gap-1.5 text-xs font-medium text-[#D3C9B7]"
                      >
                        <Building2 className="h-3.5 w-3.5 text-[#C6A15B]" />
                        Hotel Cost / Night (Stay)
                      </label>
                      <div className="relative mt-2">
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-[#D3C9B7]/80"
                        >
                          ₹
                        </span>
                        <input
                          id="hotel-cost"
                          type="number"
                          min={0}
                          value={budgetInput.hotelCost}
                          onChange={(e) => handleBudgetFieldChange('hotelCost', e.target.value)}
                          className="w-full rounded-lg border border-[#F3EBDD]/18 bg-[#142D26] py-2.5 pl-8 pr-3.5 text-sm text-[#F3EBDD] tabular-nums transition-colors hover:border-[#F3EBDD]/32 focus:border-[#C6A15B] focus:outline-none focus:ring-1 focus:ring-[#C6A15B]/40"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="food-cost"
                        className="flex items-center gap-1.5 text-xs font-medium text-[#D3C9B7]"
                      >
                        <Utensils className="h-3.5 w-3.5 text-[#C6A15B]" />
                        Food Cost / Person / Day
                      </label>
                      <div className="relative mt-2">
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-[#D3C9B7]/80"
                        >
                          ₹
                        </span>
                        <input
                          id="food-cost"
                          type="number"
                          min={0}
                          value={budgetInput.foodCost}
                          onChange={(e) => handleBudgetFieldChange('foodCost', e.target.value)}
                          className="w-full rounded-lg border border-[#F3EBDD]/18 bg-[#142D26] py-2.5 pl-8 pr-3.5 text-sm text-[#F3EBDD] tabular-nums transition-colors hover:border-[#F3EBDD]/32 focus:border-[#C6A15B] focus:outline-none focus:ring-1 focus:ring-[#C6A15B]/40"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="other-cost"
                        className="flex items-center gap-1.5 text-xs font-medium text-[#D3C9B7]"
                      >
                        <Receipt className="h-3.5 w-3.5 text-[#C6A15B]" />
                        Other Expenses
                      </label>
                      <div className="relative mt-2">
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-[#D3C9B7]/80"
                        >
                          ₹
                        </span>
                        <input
                          id="other-cost"
                          type="number"
                          min={0}
                          value={budgetInput.otherCost}
                          onChange={(e) => handleBudgetFieldChange('otherCost', e.target.value)}
                          className="w-full rounded-lg border border-[#F3EBDD]/18 bg-[#142D26] py-2.5 pl-8 pr-3.5 text-sm text-[#F3EBDD] tabular-nums transition-colors hover:border-[#F3EBDD]/32 focus:border-[#C6A15B] focus:outline-none focus:ring-1 focus:ring-[#C6A15B]/40"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-7">
                {budgetError && (
                  <p
                    role="alert"
                    className="mb-4 rounded-lg border border-[#C6A15B]/55 bg-[#0E211C]/80 px-4 py-2.5 text-xs text-[#F3D9A4]"
                  >
                    {budgetError}
                  </p>
                )}

                <button
                  id="calculate-budget"
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[#C6A15B] bg-[#C6A15B] px-5 py-3 text-sm font-semibold text-[#142D26] shadow-[0_10px_24px_-12px_rgba(198,161,91,0.75)] transition-colors hover:bg-[#D7B574]"
                >
                  <Calculator className="h-4 w-4" />
                  Calculate My Budget
                </button>
              </div>
            </form>

            {/* Results & Breakdown Dashboard */}
            <div
              id="budget-result"
              className="flex flex-col justify-between rounded-xl border border-[#C6A15B]/35 bg-gradient-to-br from-[#214638]/85 via-[#18352B] to-[#0E211C] p-6 shadow-[0_20px_50px_-28px_rgba(0,0,0,0.65)] sm:p-8 lg:col-span-6"
            >
              <div>
                <p className="text-[11px] font-medium tracking-[0.2em] text-[#C6A15B] uppercase">
                  Financial Summary
                </p>
                <h3 className="mt-1.5 font-heading text-3xl font-medium text-[#F3EBDD]">
                  Your Estimated Trip Budget
                </h3>

                {calculatedBudget ? (
                  <>
                    {/* Hero Total & Per Person Readout */}
                    <div className="mt-6 grid gap-4 rounded-xl border border-[#C6A15B]/30 bg-[#142D26]/80 p-5 sm:grid-cols-5 sm:items-end">
                      <div className="sm:col-span-3">
                        <p className="text-[11px] font-medium tracking-[0.14em] text-[#D3C9B7] uppercase">
                          Total Estimated Budget
                        </p>
                        <p className="mt-1.5 tabular-nums font-heading text-5xl font-medium leading-none text-[#C6A15B] sm:text-[3.4rem]">
                          {formatINR(calculatedBudget.totalBudget)}
                        </p>
                      </div>
                      <div className="border-t border-[#F3EBDD]/14 pt-3 sm:col-span-2 sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0">
                        <p className="text-[11px] text-[#D3C9B7]">Cost Per Person</p>
                        <p className="mt-1 tabular-nums text-2xl font-semibold text-[#F3EBDD]">
                          {formatINR(calculatedBudget.perPerson)}
                        </p>
                        <p className="mt-0.5 tabular-nums text-[11px] text-[#D7B574]">
                          {calculatedBudget.travellers}{' '}
                          {calculatedBudget.travellers === 1 ? 'traveller' : 'travellers'} ·{' '}
                          {calculatedBudget.days}{' '}
                          {calculatedBudget.days === 1 ? 'day' : 'days'}
                        </p>
                      </div>
                    </div>

                    {/* 4 Cost Breakdown Cards */}
                    <div className="mt-5 grid gap-3.5 sm:grid-cols-2">
                      {[
                        {
                          label: 'Transport',
                          note: 'Travel expenses',
                          amount: calculatedBudget.totalTravel,
                          Icon: Car,
                        },
                        {
                          label: 'Accommodation',
                          note: `${calculatedBudget.days} ${calculatedBudget.days === 1 ? 'night' : 'nights'}`,
                          amount: calculatedBudget.totalHotel,
                          Icon: Building2,
                        },
                        {
                          label: 'Food',
                          note: `${calculatedBudget.travellers} × ${calculatedBudget.days} ${calculatedBudget.days === 1 ? 'day' : 'days'}`,
                          amount: calculatedBudget.totalFood,
                          Icon: Utensils,
                        },
                        {
                          label: 'Other',
                          note: 'Additional expenses',
                          amount: calculatedBudget.totalOther,
                          Icon: Receipt,
                        },
                      ].map(({ label, note, amount, Icon }) => {
                        const share =
                          calculatedBudget.totalBudget > 0
                            ? Math.round((amount / calculatedBudget.totalBudget) * 100)
                            : 0;
                        return (
                          <div
                            key={label}
                            className="rounded-lg border border-[#F3EBDD]/14 bg-[#142D26]/75 p-4 transition-colors hover:border-[#C6A15B]/55"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="inline-flex items-center gap-2 text-xs font-medium text-[#F3EBDD]">
                                <Icon className="h-3.5 w-3.5 text-[#C6A15B]" />
                                {label}
                              </span>
                              <span className="tabular-nums text-[11px] text-[#D3C9B7]">
                                {share}%
                              </span>
                            </div>
                            <p className="mt-2.5 tabular-nums text-xl font-semibold text-[#F3EBDD]">
                              {formatINR(amount)}
                            </p>
                            <p className="mt-0.5 text-[11px] text-[#D3C9B7]/85">{note}</p>
                            <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-[#F3EBDD]/14">
                              <div
                                className="h-full bg-[#C6A15B] transition-all duration-300"
                                style={{ width: `${share}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </>
                ) : (
                  <div className="mt-8 rounded-lg border border-dashed border-[#F3EBDD]/20 bg-[#142D26]/55 px-6 py-12 text-center">
                    <p className="text-sm text-[#D3C9B7]">
                      Enter valid trip details and select Calculate My Budget to view your
                      cost breakdown.
                    </p>
                  </div>
                )}
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#F3EBDD]/12 pt-4">
                <p className="text-xs text-[#D3C9B7]">
                  This is an estimated budget, not a confirmed travel quotation.
                </p>
                <button
                  type="button"
                  onClick={handleDownloadPDF}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D7B574] transition-colors hover:text-[#F3EBDD] whitespace-nowrap"
                >
                  <FileDown className="h-3.5 w-3.5" />
                  Export in PDF
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TRAVEL CHECKLIST */}
      <section
        id="travel-checklist"
        className="border-t border-[#142D26]/12 bg-[#F3EBDD] px-5 py-24 text-[#252B27] sm:px-6 lg:px-8 lg:py-28"
      >
        <div className="mx-auto max-w-[1200px]">
          <div className="flex flex-col gap-5 border-b border-[#142D26]/14 pb-12 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-medium tracking-[0.26em] text-[#8B6B2E] uppercase">
                Get Ready for Your Adventure
              </p>
              <h2 className="mt-4 font-heading text-4xl font-medium leading-[1.05] tracking-tight text-[#142D26] sm:text-5xl lg:text-6xl">
                Travel Packing Checklist
              </h2>
            </div>
            <p className="max-w-md text-[15px] leading-relaxed text-[#4E5650]">
              Check off each item as you pack for your Maharashtra journey. Your progress saves
              automatically in your browser so you can pick up right where you left off.
            </p>
          </div>

          {/* Progress Overview Bar */}
          <div className="mt-10 rounded-xl border border-[#C6A15B]/45 bg-[#FFFDF7] p-6 shadow-[0_20px_50px_-30px_rgba(20,45,38,0.22)] sm:p-8">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-[11px] font-medium tracking-[0.2em] text-[#8B6B2E] uppercase">
                  Packing Progress
                </p>
                <h3 className="mt-1.5 font-heading text-3xl font-medium text-[#142D26] sm:text-4xl">
                  My Travel Essentials
                </h3>
                <p className="mt-1.5 text-sm text-[#4E5650]">
                  {packedCount === totalChecklistItems && totalChecklistItems > 0 ? (
                    <span className="checklist-complete-banner inline-flex items-center gap-1.5 font-semibold text-[#214638]">
                      <CheckCircle2 className="h-4 w-4 text-[#8B6B2E]" />
                      All items packed and ready for departure.
                    </span>
                  ) : (
                    <span>
                      {totalChecklistItems - packedCount}{' '}
                      {totalChecklistItems - packedCount === 1 ? 'item' : 'items'} remaining
                      across {CHECKLIST_GROUPS.length} categories
                    </span>
                  )}
                </p>
              </div>

              <div className="flex items-end justify-between gap-6 border-t border-[#142D26]/12 pt-4 sm:flex-col sm:items-end sm:gap-1 sm:border-t-0 sm:pt-0">
                <span className="tabular-nums font-heading text-5xl font-medium leading-none text-[#8B6B2E] sm:text-[3.5rem]">
                  {packedPercent}%
                </span>
                <span className="tabular-nums text-xs text-[#4E5650]">
                  {packedCount} of {totalChecklistItems} packed
                </span>
              </div>
            </div>

            <div
              role="progressbar"
              aria-valuenow={packedPercent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Travel packing progress"
              className="mt-6 h-2.5 w-full overflow-hidden rounded-full bg-[#E4DAC7]"
            >
              <div
                className={`h-full rounded-full transition-all duration-500 ease-out ${
                  packedPercent === 100
                    ? 'bg-gradient-to-r from-[#214638] via-[#142D26] to-[#C6A15B]'
                    : 'bg-gradient-to-r from-[#8B6B2E] via-[#C6A15B] to-[#D7B574]'
                }`}
                style={{ width: `${packedPercent}%` }}
              />
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-[#4E5650]">
              <span className="tabular-nums">
                {packedPercent}% Completed
                <span aria-hidden="true" className="mx-2 text-[#142D26]/25">
                  ·
                </span>
                Saved automatically
              </span>
              <span className="tabular-nums font-medium text-[#214638]">
                {
                  CHECKLIST_GROUPS.filter((group) =>
                    group.items.every((item) => Boolean(checkedItems[item.id]))
                  ).length
                }{' '}
                of {CHECKLIST_GROUPS.length} categories complete
              </span>
            </div>
          </div>

          {/* Category Panels */}
          <div className="mt-7 grid items-stretch gap-5 md:grid-cols-2 lg:gap-6">
            {CHECKLIST_GROUPS.map((group) => {
              const groupPacked = group.items.filter((item) =>
                Boolean(checkedItems[item.id])
              ).length;
              const groupTotal = group.items.length;
              const groupPercent =
                groupTotal === 0 ? 0 : Math.round((groupPacked / groupTotal) * 100);
              const isGroupComplete = groupTotal > 0 && groupPacked === groupTotal;

              return (
                <div
                  key={group.id}
                  className={`flex flex-col rounded-xl border bg-[#FFFDF7] p-5 shadow-[0_18px_40px_-28px_rgba(20,45,38,0.2)] transition-colors duration-300 sm:p-6 ${
                    isGroupComplete
                      ? 'border-[#C6A15B]'
                      : 'border-[#142D26]/12 hover:border-[#C6A15B]/60'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span
                        aria-hidden="true"
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#C6A15B]/45 bg-[#F3EBDD]/75"
                      >
                        <ChecklistCategoryIcon groupId={group.id} />
                      </span>
                      <div>
                        <h4 className="font-heading text-2xl font-medium leading-tight text-[#142D26]">
                          {group.title}
                        </h4>
                        <p className="mt-0.5 tabular-nums text-xs text-[#4E5650]">
                          {isGroupComplete ? (
                            <span className="inline-flex items-center gap-1 font-medium text-[#214638]">
                              <Check className="h-3 w-3 text-[#8B6B2E]" strokeWidth={2.4} />
                              Category complete
                            </span>
                          ) : (
                            `${groupTotal - groupPacked} left to pack`
                          )}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`shrink-0 tabular-nums text-sm font-semibold ${
                        isGroupComplete ? 'text-[#8B6B2E]' : 'text-[#4E5650]'
                      }`}
                    >
                      {groupPacked} / {groupTotal}
                    </span>
                  </div>

                  <div className="mt-4 h-1 w-full overflow-hidden rounded-full bg-[#E4DAC7]">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ease-out ${
                        isGroupComplete ? 'bg-[#214638]' : 'bg-[#C6A15B]'
                      }`}
                      style={{ width: `${groupPercent}%` }}
                    />
                  </div>

                  <div className="mt-5 flex-1 divide-y divide-[#142D26]/8">
                    {group.items.map((item) => {
                      const isChecked = Boolean(checkedItems[item.id]);
                      return (
                        <label
                          key={item.id}
                          className={`group flex min-h-[44px] cursor-pointer items-center gap-3.5 rounded-lg px-2.5 py-2.5 transition-colors duration-200 ${
                            isChecked
                              ? 'bg-[#F3EBDD]/70 hover:bg-[#F3EBDD]'
                              : 'hover:bg-[#F3EBDD]/55'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => toggleChecklistItem(item.id)}
                            className="peer sr-only"
                          />
                          <span
                            aria-hidden="true"
                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-all duration-200 peer-focus-visible:ring-2 peer-focus-visible:ring-[#C6A15B] peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-[#FFFDF7] ${
                              isChecked
                                ? 'checklist-pop border-[#142D26] bg-[#142D26] text-[#D7B574] shadow-[0_0_0_3px_rgba(198,161,91,0.24)]'
                                : 'border-[#142D26]/28 bg-[#FFFDF7] text-transparent group-hover:border-[#C6A15B]'
                            }`}
                          >
                            <Check className="h-3.5 w-3.5" strokeWidth={2.8} />
                          </span>
                          <span
                            className={`flex-1 text-sm transition-all duration-200 ${
                              isChecked
                                ? 'text-[#4E5650] line-through decoration-[#8B6B2E]/65 opacity-75'
                                : 'text-[#252B27] group-hover:text-[#142D26]'
                            }`}
                          >
                            {item.label}
                          </span>
                          {isChecked && (
                            <span className="shrink-0 text-[11px] font-medium text-[#214638]">
                              Packed
                            </span>
                          )}
                        </label>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Checklist Footer & Reset */}
          <div className="mt-7 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#142D26]/12 bg-[#FFFDF7] px-5 py-4 shadow-[0_12px_30px_-24px_rgba(20,45,38,0.2)] sm:px-6">
            <p className="tabular-nums text-sm font-medium text-[#252B27]">
              <span className="font-semibold text-[#8B6B2E]">{packedCount}</span> of{' '}
              {totalChecklistItems} items packed
            </p>

            {!confirmingReset ? (
              <button
                type="button"
                onClick={() => setConfirmingReset(true)}
                disabled={packedCount === 0}
                className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-[#142D26]/25 bg-transparent px-4 py-2 text-xs font-semibold text-[#142D26] transition-colors hover:border-[#C6A15B] hover:bg-[#142D26] hover:text-[#F3EBDD] disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Checklist
              </button>
            ) : (
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="text-xs text-[#4E5650]">Clear all checked items?</span>
                <button
                  type="button"
                  onClick={handleConfirmReset}
                  className="rounded-lg border border-[#C6A15B] bg-[#C6A15B] px-3.5 py-1.5 text-xs font-semibold text-[#142D26] transition-colors hover:bg-[#D7B574] whitespace-nowrap"
                >
                  Yes, Reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingReset(false)}
                  className="rounded-lg border border-[#142D26]/22 px-3.5 py-1.5 text-xs font-medium text-[#252B27] transition-colors hover:border-[#C6A15B] whitespace-nowrap"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* WEATHER EXPLORER */}
      <section
        id="weather-explorer"
        className="border-t border-[#C6A15B]/20 bg-gradient-to-b from-[#142D26] via-[#1A392F] to-[#142D26] px-5 py-24 text-[#F3EBDD] sm:px-6 lg:px-8 lg:py-28"
      >
        <div className="mx-auto max-w-[1200px]">
          <div className="flex flex-col gap-5 border-b border-[#F3EBDD]/14 pb-12 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-medium tracking-[0.26em] text-[#C6A15B] uppercase">
                Sample Conditions
              </p>
              <h2 className="mt-4 font-heading text-4xl font-medium leading-[1.05] tracking-tight text-[#F3EBDD] sm:text-5xl lg:text-6xl">
                Maharashtra Weather Explorer
              </h2>
            </div>
            <p className="max-w-md text-[15px] leading-relaxed text-[#D3C9B7]">
              Select any of the {DESTINATIONS.length} destinations to view sample demonstration weather profiles
              across Maharashtra before planning your journey. Not a live forecast.
            </p>
          </div>

          <div className="mt-10 grid items-stretch gap-6 lg:grid-cols-12 lg:gap-7">
            {/* Destination Selector & Quick List */}
            <aside className="flex flex-col justify-between rounded-xl border border-[#F3EBDD]/14 bg-[#214638]/75 p-5 shadow-[0_20px_50px_-28px_rgba(0,0,0,0.6)] sm:p-6 lg:col-span-5">
              <div>
                <p className="text-[11px] font-medium tracking-[0.2em] text-[#C6A15B] uppercase">
                  Choose Location
                </p>
                <label
                  htmlFor="weather-destination"
                  className="mt-1.5 block font-heading text-2xl font-medium text-[#F3EBDD]"
                >
                  Select Tourist Destination
                </label>

                <div className="relative mt-4">
                  <select
                    id="weather-destination"
                    value={weatherSlug}
                    onChange={(e) => setWeatherSlug(e.target.value)}
                    className="w-full appearance-none rounded-lg border border-[#C6A15B]/45 bg-[#142D26] py-3 pl-4 pr-10 text-sm text-[#F3EBDD] transition-colors hover:border-[#C6A15B]/75 focus:border-[#C6A15B] focus:outline-none focus:ring-1 focus:ring-[#C6A15B]/40"
                  >
                    {DESTINATIONS.map((dest) => (
                      <option key={dest.slug} value={dest.slug}>
                        {dest.name} — {dest.region}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    aria-hidden="true"
                    className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#C6A15B]"
                  />
                </div>

                {/* All Destinations Quick Selector */}
                <div className="mt-6 border-t border-[#F3EBDD]/12 pt-5">
                  <div className="flex items-center justify-between gap-2 text-xs text-[#D3C9B7]">
                    <span>All {DESTINATIONS.length} Destinations</span>
                    <span className="tabular-nums text-[#D7B574]">Sample °C</span>
                  </div>

                  <div className="mt-3 grid max-h-[340px] grid-cols-2 gap-2 overflow-y-auto pr-1 [scrollbar-width:thin]">
                    {DESTINATIONS.map((dest) => {
                      const isActive = dest.slug === activeWeatherPlace.slug;
                      return (
                        <button
                          key={dest.slug}
                          type="button"
                          onClick={() => setWeatherSlug(dest.slug)}
                          aria-pressed={isActive}
                          className={`group flex min-h-[44px] items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left transition-all duration-200 ${
                            isActive
                              ? 'border-[#C6A15B] bg-[#C6A15B]/18 text-[#F3EBDD]'
                              : 'border-[#F3EBDD]/12 bg-[#142D26]/65 text-[#F3EBDD]/88 hover:border-[#C6A15B]/55 hover:bg-[#142D26]'
                          }`}
                        >
                          <span className="min-w-0 truncate text-xs font-medium">{dest.name}</span>
                          <span
                            className={`shrink-0 tabular-nums text-xs font-semibold ${
                              isActive ? 'text-[#D7B574]' : 'text-[#D3C9B7] group-hover:text-[#D7B574]'
                            }`}
                          >
                            {dest.weather.temperature}°
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <p className="mt-6 flex items-start gap-2 border-t border-[#F3EBDD]/12 pt-4 text-[11px] leading-relaxed text-[#D3C9B7]">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C6A15B]" />
                <span>
                  Values shown are sample demonstration figures for interface preview, not real-time
                  meteorological forecasts.
                </span>
              </p>
            </aside>

            {/* Featured Weather Card */}
            <div className="relative flex flex-col overflow-hidden rounded-xl border border-[#C6A15B]/35 bg-[#142D26] shadow-[0_24px_56px_-28px_rgba(0,0,0,0.65)] lg:col-span-7">
              {/* Subtle Atmospheric Backdrop from Real Local Destination Photo */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 overflow-hidden"
              >
                <img
                  key={`bg-${activeWeatherPlace.slug}`}
                  src={activeWeatherPlace.image}
                  alt=""
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="weather-card-enter h-full w-full object-cover object-center opacity-24 transition-opacity duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-[#142D26]/72 via-[#18352B]/88 to-[#0E211C]" />
              </div>

              <div
                key={activeWeatherPlace.slug}
                className="weather-card-enter relative z-10 flex h-full flex-col justify-between p-6 sm:p-9"
              >
                {/* Top Metadata Row */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F3EBDD]/14 pb-5">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#D3C9B7]">
                    <span className="font-medium tracking-[0.14em] text-[#C6A15B] uppercase">
                      {activeWeatherPlace.category}
                    </span>
                    <span aria-hidden="true" className="text-[#F3EBDD]/30">
                      ·
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-[#D7B574]" />
                      {activeWeatherPlace.region}
                    </span>
                  </div>

                  <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#D7B574]">
                    <Info className="h-3.5 w-3.5 text-[#C6A15B]" />
                    Sample Demonstration Data
                  </span>
                </div>

                {/* Main Temperature & Icon Readout */}
                <div className="my-8 flex flex-col gap-6 sm:my-10 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h3 className="font-heading text-4xl font-medium leading-tight text-[#F3EBDD] sm:text-5xl">
                      {activeWeatherPlace.name}
                    </h3>
                    <p className="mt-2 text-base font-medium text-[#C6A15B]">
                      {activeWeatherPlace.weather.condition}
                    </p>

                    <div className="mt-5 flex items-baseline gap-2">
                      <span className="tabular-nums font-heading text-7xl font-medium leading-none tracking-tight text-[#F3EBDD] sm:text-[5.5rem]">
                        {activeWeatherPlace.weather.temperature}
                      </span>
                      <span className="tabular-nums font-heading text-4xl font-normal text-[#C6A15B]">
                        °C
                      </span>
                    </div>
                  </div>

                  <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl border border-[#C6A15B]/38 bg-[#0E211C]/72 shadow-[0_14px_30px_-18px_rgba(198,161,91,0.55)] backdrop-blur-sm sm:h-28 sm:w-28">
                    <WeatherGlyph
                      iconKey={activeWeatherPlace.weather.iconKey}
                      className="h-12 w-12 text-[#C6A15B] sm:h-14 sm:w-14"
                      strokeWidth={1.35}
                    />
                  </div>
                </div>

                {/* Organized Weather Details Grid */}
                <div>
                  <div className="grid gap-3.5 sm:grid-cols-3">
                    <div className="rounded-lg border border-[#F3EBDD]/14 bg-[#0E211C]/62 p-4 backdrop-blur-sm">
                      <p className="flex items-center gap-1.5 text-xs text-[#D3C9B7]">
                        <Droplets className="h-3.5 w-3.5 text-[#C6A15B]" />
                        Humidity
                      </p>
                      <p className="mt-2 tabular-nums text-2xl font-semibold text-[#F3EBDD]">
                        {activeWeatherPlace.weather.humidity}%
                      </p>
                      <div className="mt-2.5 h-1 w-full overflow-hidden rounded-full bg-[#F3EBDD]/14">
                        <div
                          className="h-full rounded-full bg-[#3D8B6F] transition-all duration-500 ease-out"
                          style={{ width: `${activeWeatherPlace.weather.humidity}%` }}
                        />
                      </div>
                    </div>

                    <div className="rounded-lg border border-[#F3EBDD]/14 bg-[#0E211C]/62 p-4 backdrop-blur-sm">
                      <p className="flex items-center gap-1.5 text-xs text-[#D3C9B7]">
                        <Wind className="h-3.5 w-3.5 text-[#C6A15B]" />
                        Wind Speed
                      </p>
                      <p className="mt-2 tabular-nums text-2xl font-semibold text-[#F3EBDD]">
                        {activeWeatherPlace.weather.wind}{' '}
                        <span className="text-xs font-normal text-[#D3C9B7]">km/h</span>
                      </p>
                      <p className="mt-2 text-[11px] text-[#D3C9B7]/85">Sample surface breeze</p>
                    </div>

                    <div className="rounded-lg border border-[#F3EBDD]/14 bg-[#0E211C]/62 p-4 backdrop-blur-sm">
                      <p className="flex items-center gap-1.5 text-xs text-[#D3C9B7]">
                        <Calendar className="h-3.5 w-3.5 text-[#C6A15B]" />
                        Best Season
                      </p>
                      <p className="mt-2 text-sm font-semibold leading-snug text-[#F3EBDD]">
                        {activeWeatherPlace.bestTime}
                      </p>
                      <p className="mt-1.5 tabular-nums text-[11px] text-[#D3C9B7]/85">
                        Suggested: {activeWeatherPlace.duration}
                      </p>
                    </div>
                  </div>

                  {/* Clear Disclaimer & Guide Link */}
                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#F3EBDD]/12 pt-4">
                    <p className="text-xs text-[#D3C9B7]">
                      Demonstration data only. Not a live weather forecast.
                    </p>
                    <button
                      type="button"
                      onClick={() => onOpenDetails(activeWeatherPlace)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D7B574] transition-colors hover:text-[#F3EBDD] whitespace-nowrap"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      View Travel Guide
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

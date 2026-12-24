import { DESTINATIONS, type Destination, type DestinationCategory } from '../data/destinations';

export interface ItineraryDay {
  day: number;
  title: string;
  stops: Destination[];
  tip: string;
}

export interface AssistantReply {
  text: string;
  destinations: Destination[];
  itinerary?: ItineraryDay[];
  followUpSuggestions?: string[];
  note?: string;
}

export const WELCOME_MESSAGE = 'Namaskar! Where would you like to explore in Maharashtra?';

const CITY_ANCHORS: Array<{
  label: string;
  aliases: string[];
  coords: [number, number];
}> = [
  { label: 'Pune', aliases: ['pune', 'poona'], coords: [18.5204, 73.8567] },
  { label: 'Mumbai', aliases: ['mumbai', 'bombay', 'thane', 'navi mumbai'], coords: [19.076, 72.8777] },
  {
    label: 'Chhatrapati Sambhajinagar',
    aliases: ['chhatrapati sambhajinagar', 'sambhajinagar', 'aurangabad'],
    coords: [19.8762, 75.3433],
  },
  { label: 'Satara', aliases: ['satara', 'mahabaleshwar', 'panchgani'], coords: [17.6805, 74.0183] },
  { label: 'Nashik', aliases: ['nashik', 'nasik', 'igatpuri'], coords: [19.9975, 73.7898] },
  { label: 'Kolhapur', aliases: ['kolhapur'], coords: [16.705, 74.2433] },
  { label: 'Malvan', aliases: ['malvan', 'sindhudurg', 'kudal', 'tarkarli'], coords: [16.058, 73.465] },
  { label: 'Nagpur', aliases: ['nagpur', 'vidarbha'], coords: [21.1458, 79.0882] },
  { label: 'Raigad', aliases: ['raigad', 'mahad', 'alibaug', 'murud', 'neral'], coords: [18.4, 73.28] },
  { label: 'Bhandardara', aliases: ['bhandardara', 'akole', 'ahmednagar', 'ahilyanagar'], coords: [19.536, 73.753] },
  { label: 'Buldhana', aliases: ['buldhana', 'lonar', 'jalgaon'], coords: [20.53, 76.18] },
  { label: 'Solapur', aliases: ['solapur', 'akkalkot', 'tuljapur', 'dharashiv', 'osmanabad'], coords: [17.6599, 75.9064] },
  { label: 'Amravati', aliases: ['amravati', 'chikhaldara', 'melghat', 'badnera'], coords: [20.9374, 77.7796] },
  { label: 'Chandrapur', aliases: ['chandrapur', 'tadoba'], coords: [19.9615, 79.2961] },
  { label: 'Gondia', aliases: ['gondia', 'navegaon'], coords: [21.4549, 80.1961] },
  {
    label: 'Shirdi',
    aliases: ['shirdi', 'sai baba', 'shani shingnapur', 'shani shinganapur', 'shingnapur', 'shinganapur', 'rahata', 'nevasa'],
    coords: [19.7667, 74.4774],
  },
  { label: 'Konkan', aliases: ['konkan', 'kokan'], coords: [17.4, 73.3] },
];

const BUDGET_SLUGS = new Set(['elephanta', 'raigad', 'matheran', 'ellora', 'kaas', 'randha']);
const FAMILY_SLUGS = new Set(['matheran', 'tarkarli', 'kaas', 'elephanta', 'ellora', 'pratapgad']);

function haversineKm(a: [number, number], b: [number, number]): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b[0] - a[0]);
  const dLon = toRad(b[1] - a[1]);
  const lat1 = toRad(a[0]);
  const lat2 = toRad(b[0]);
  const h =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

function parseTripDays(query: string): number | null {
  const numeric = query.match(/(\d+)\s*[- ]?\s*days?/i);
  if (numeric) {
    const val = Number(numeric[1]);
    if (Number.isFinite(val) && val >= 1) return Math.min(val, 5);
  }
  if (/\bone[- ]day\b|\bday trip\b|\bsingle day\b/i.test(query)) return 1;
  if (/\btwo[- ]day\b|\bweekend\b/i.test(query)) return 2;
  if (/\bthree[- ]day\b|\blong weekend\b/i.test(query)) return 3;
  if (/\bfour[- ]day\b/i.test(query)) return 4;
  if (/\bfive[- ]day\b/i.test(query)) return 5;
  return null;
}

function findDurationHours(duration: string): number {
  const lower = duration.toLowerCase();
  if (lower.includes('half')) return 0.5;
  const match = lower.match(/(\d+(\.\d+)?)/);
  return match ? Number(match[1]) : 1;
}

function matchCityAnchor(query: string) {
  for (const anchor of CITY_ANCHORS) {
    if (anchor.aliases.some((alias) => new RegExp(`\\b${alias}\\b`, 'i').test(query))) {
      return anchor;
    }
  }
  return null;
}

function matchCategories(query: string): DestinationCategory[] {
  const matched: DestinationCategory[] = [];
  if (/\b(fort|forts|killa|shivaji|maratha|sea fort|hill fort|trek|trekking)\b/i.test(query)) {
    matched.push('Fort');
  }
  if (/\b(temple|temples|mandir|shrine|jyotirlinga|jyotirlingas|spiritual|pilgrimage|darshan|math|shakti|shirdi|sai baba|shani|shingnapur|shinganapur)\b/i.test(query)) {
    matched.push('Temple');
  }
  if (/\b(cave|caves|rock-cut|ajanta|ellora|elephanta|karla|bhaja|kanheri|monument|sculpture|unesco)\b/i.test(query)) {
    matched.push('Cave');
  }
  if (/\b(waterfall|waterfalls|falls|cascade|thoseghar)\b/i.test(query)) {
    matched.push('Waterfall');
  }
  if (/\b(beach|beaches|coast|coastal|sea|island|shore|scuba|water activit)/i.test(query)) {
    matched.push('Coast');
  }
  if (/\b(hill|hills|hill station|hill stations|mountain|viewpoint|toy train|cool weather|amboli|chikhaldara)\b/i.test(query)) {
    matched.push('Hill Station');
  }
  if (/\b(wildlife|tiger|safari|forest|national park|sanctuary|bird|tadoba|melghat|navegaon)\b/i.test(query)) {
    matched.push('Wildlife');
  }
  if (/\b(lake|lakes|rankala|promenade|crater lake)\b/i.test(query)) {
    matched.push('Lake');
  }
  if (/\b(nature|wildflower|flower|flowers|plateau|crater|meteorite|ghat|valley|canyon|biodiversity)\b/i.test(query)) {
    matched.push('Nature');
  }
  return matched;
}

function buildDayWiseItinerary(
  ranked: Destination[],
  requestedDays: number,
  originLabel?: string
): { itinerary: ItineraryDay[]; usedDestinations: Destination[] } {
  const days: ItineraryDay[] = [];
  const used: Destination[] = [];
  const pool = [...ranked];

  for (let day = 1; day <= requestedDays; day++) {
    if (pool.length === 0) break;
    const first = pool.shift()!;
    const stops: Destination[] = [first];
    used.push(first);

    // Pair a half-day destination with another nearby half-day stop if within 80 km
    if (findDurationHours(first.duration) <= 0.5 && pool.length > 0) {
      const pairIdx = pool.findIndex(
        (d) => findDurationHours(d.duration) <= 0.5 && haversineKm(first.coords, d.coords) <= 80
      );
      if (pairIdx !== -1) {
        const second = pool.splice(pairIdx, 1)[0];
        stops.push(second);
        used.push(second);
      }
    }

    const nearbyHint = first.nearbyAttractions.slice(0, 2).join(' and ');
    const title =
      stops.length === 1
        ? stops[0].name
        : `${stops[0].name} & ${stops[1].name}`;

    const tip = nearbyHint
      ? `Best season: ${first.bestTime}. If time permits, explore nearby ${nearbyHint}.`
      : `Best season: ${first.bestTime}. Suggested duration: ${first.duration}.`;

    days.push({
      day,
      title,
      stops,
      tip,
    });
  }

  // If the user asked for more days than distinct stops remaining (shouldn't happen for <=5), gracefully cap
  if (originLabel && days.length > 0) {
    days[0] = {
      ...days[0],
      tip: `Start early from ${originLabel}. ${days[0].tip}`,
    };
  }

  return { itinerary: days, usedDestinations: used };
}

function findDirectDestinations(query: string): Destination[] {
  const lower = query.toLowerCase();
  return DESTINATIONS.filter((dest) => {
    const nameMatch = lower.includes(dest.name.toLowerCase());
    const slugMatch = new RegExp(`\\b${dest.slug}\\b`, 'i').test(lower);
    const shortName = dest.name.toLowerCase().replace(/\s+(fort|caves|crater lake|plateau|falls)$/i, '');
    const shortMatch = shortName.length >= 4 && new RegExp(`\\b${shortName}\\b`, 'i').test(lower);
    return nameMatch || slugMatch || shortMatch;
  });
}

export function getTravelAssistantReply(rawInput: string): AssistantReply {
  const query = rawInput.trim();
  const lower = query.toLowerCase();

  if (!query) {
    return {
      text: WELCOME_MESSAGE,
      destinations: [],
      followUpSuggestions: ['Suggest a 2-day trip near Pune', 'Show me famous forts', 'Budget-friendly trips'],
    };
  }

  // 1. Greetings / Help
  if (
    /^(hi|hello|hey|namaskar|namaste|good morning|good afternoon|good evening|help|start)\b[!.,?\s]*$/i.test(
      query
    ) ||
    /\bwhat can you do\b|\bhow does this work\b/i.test(lower)
  ) {
    return {
      text: `Namaskar! I am your rule-based guide for Hidden Maharashtra. I can recommend destinations from our ${DESTINATIONS.length} curated places by category, region, season, budget, or family suitability, and build simple day-wise itineraries.`,
      destinations: DESTINATIONS.filter((d) => ['raigad', 'trimbakeshwar', 'tadoba'].includes(d.slug)),
      followUpSuggestions: [
        'Suggest a 2-day trip near Pune',
        'Show me famous forts',
        'Recommend a family trip',
      ],
    };
  }

  // 2. Direct mention of specific destinations
  const directMatches = findDirectDestinations(query);
  const requestedDays = parseTripDays(query);
  const cityAnchor = matchCityAnchor(query);
  const matchedCats = matchCategories(query);
  const isHeritageQuery = /\b(heritage|history|historic|historical|ancient|culture|cultural|maratha|monument|temple|unesco|legacy)\b/i.test(
    lower
  );
  const isBudgetQuery = /\b(budget|cheap|affordable|low[- ]cost|economical|student|backpack|inexpensive)\b/i.test(
    lower
  );
  const isFamilyQuery = /\b(family|kids|children|parents|senior|elders|relaxed|peaceful|easy|weekend getaway)\b/i.test(
    lower
  );
  const isMonsoonQuery = /\b(monsoon|rain|rainy|july|august|september|lush|green)\b/i.test(lower);
  const isWinterQuery = /\b(winter|october|november|december|january|february|pleasant)\b/i.test(lower);
  const isSummerQuery = /\b(summer|hot|march|april|may)\b/i.test(lower);
  const isWeatherQuery = /\b(weather|temperature|climate|humidity|wind)\b/i.test(lower);

  if (directMatches.length > 0 && !requestedDays && !isBudgetQuery && !isFamilyQuery) {
    const primary = directMatches[0];
    const extraNearby = primary.nearbyAttractions.length
      ? ` Nearby attractions include ${primary.nearbyAttractions.join(', ')}.`
      : '';
    const extraWeather = isWeatherQuery
      ? ` Sample demonstration profile: ${primary.weather.temperature}°C, ${primary.weather.condition}, ${primary.weather.humidity}% humidity (not a live forecast).`
      : '';

    return {
      text: `${primary.name} (${primary.region}) is a ${primary.category.toLowerCase()} destination best visited during ${primary.bestTime}, with a suggested duration of ${primary.duration}. How to reach: ${primary.howToReach}${extraNearby}${extraWeather}`,
      destinations: directMatches,
      note: isWeatherQuery
        ? 'Weather values shown are sample demonstration data, not live forecasts.'
        : undefined,
      followUpSuggestions: [`Suggest a 2-day trip near ${primary.mapRegion}`, 'Budget-friendly destinations', 'Show me heritage sites'],
    };
  }

  // 3. Score and rank all curated destinations based on parsed signals
  const hasAnyTravelIntent =
    Boolean(requestedDays) ||
    Boolean(cityAnchor) ||
    matchedCats.length > 0 ||
    isHeritageQuery ||
    isBudgetQuery ||
    isFamilyQuery ||
    isMonsoonQuery ||
    isWinterQuery ||
    isSummerQuery ||
    /\b(trip|itinerary|plan|suggest|recommend|visit|explore|show|best|places|destinations|maharashtra|weekend|travel|tour|spots|near|around|from)\b/i.test(
      lower
    );

  // Off-topic guard: reject unrelated queries cleanly
  if (!hasAnyTravelIntent) {
    return {
      text: `I couldn't match that question to our curated Maharashtra travel data. I'm a built-in rule-based guide covering ${DESTINATIONS.length} destinations across forts, temples, caves, waterfalls, beaches, nature, wildlife reserves, lakes, and hill stations. Try asking for a category, a city like Pune or Mumbai, a trip duration, or a family or budget trip.`,
      destinations: [],
      followUpSuggestions: [
        'Suggest a 2-day trip near Pune',
        'Show me famous forts in Maharashtra',
        'I want to visit waterfalls',
      ],
    };
  }

  // Handle explicit "Beaches" when only 1 Coast destination exists in dataset: show Coast + coastal sea forts for richness!
  const effectiveCategories = new Set<DestinationCategory>(matchedCats);
  if (isHeritageQuery) {
    effectiveCategories.add('Fort');
    effectiveCategories.add('Cave');
  }

  const scored = DESTINATIONS.map((dest) => {
    let score = 0;

    if (effectiveCategories.has(dest.category)) score += 45;

    // For beach/coast queries, surface island sea forts as bonus coastal stops
    if (
      matchedCats.includes('Coast') &&
      (dest.slug === 'sindhudurg' || dest.slug === 'murud')
    ) {
      score += 32;
    }

    // For waterfall queries, Kaas Plateau pairs closely with Thoseghar Waterfall in Satara data
    if (matchedCats.includes('Waterfall') && dest.slug === 'kaas') {
      score += 22;
    }

    // City proximity boost (real Haversine distance)
    let distanceKm: number | null = null;
    if (cityAnchor) {
      distanceKm = haversineKm(cityAnchor.coords, dest.coords);
      if (distanceKm < 120) score += 35;
      else if (distanceKm < 200) score += 24;
      else if (distanceKm < 280) score += 12;
      else score -= 6;
    }

    if (isBudgetQuery && BUDGET_SLUGS.has(dest.slug)) score += 26;
    if (isFamilyQuery && FAMILY_SLUGS.has(dest.slug)) score += 28;

    if (isMonsoonQuery) {
      if (dest.slug === 'randha' || dest.slug === 'kaas') score += 34;
      if (dest.slug === 'matheran') score += 14;
    }
    if (isWinterQuery) {
      if (/october|november|december|january|february/i.test(dest.bestTime)) score += 20;
    }
    if (isSummerQuery) {
      if (dest.slug === 'matheran') score += 38;
      if (dest.slug === 'pratapgad') score += 12;
    }

    // Ensure direct matches bubble to the top if paired with duration
    if (directMatches.some((d) => d.id === dest.id)) score += 60;

    // Slight tie-breaker preference for closer distance
    if (distanceKm !== null) score += Math.max(0, 10 - distanceKm / 40);

    return { dest, score, distanceKm };
  });

  scored.sort((a, b) => b.score - a.score);

  // Determine how many destination cards to display
  let top = scored.filter((item) => item.score > 12).map((item) => item.dest);
  if (top.length === 0) {
    top = scored.slice(0, 3).map((item) => item.dest);
  }

  // Strictly match category when user asks pure category quick-question without city/duration
  if (
    matchedCats.length === 1 &&
    !cityAnchor &&
    !requestedDays &&
    !isBudgetQuery &&
    !isFamilyQuery &&
    !isHeritageQuery
  ) {
    const pureCat = matchedCats[0];
    if (pureCat === 'Coast') {
      top = ['tarkarli', 'sindhudurg', 'murud']
        .map((slug) => DESTINATIONS.find((d) => d.slug === slug))
        .filter((d): d is Destination => Boolean(d));
    } else if (pureCat === 'Waterfall') {
      top = ['randha', 'thoseghar', 'kaas']
        .map((slug) => DESTINATIONS.find((d) => d.slug === slug))
        .filter((d): d is Destination => Boolean(d));
    } else if (pureCat === 'Lake') {
      top = ['rankala-lake', 'lonar', 'bhandardara']
        .map((slug) => DESTINATIONS.find((d) => d.slug === slug))
        .filter((d): d is Destination => Boolean(d));
    } else {
      top = DESTINATIONS.filter((d) => d.category === pureCat);
    }
  } else if (isHeritageQuery && !requestedDays && !cityAnchor && !isBudgetQuery && !isFamilyQuery) {
    top = ['ajanta', 'ellora', 'elephanta', 'raigad', 'pratapgad']
      .map((slug) => DESTINATIONS.find((d) => d.slug === slug))
      .filter((d): d is Destination => Boolean(d));
  } else if (isBudgetQuery && !requestedDays && !cityAnchor && matchedCats.length === 0) {
    top = DESTINATIONS.filter((d) => BUDGET_SLUGS.has(d.slug)).slice(0, 4);
  } else if (isFamilyQuery && !requestedDays && !cityAnchor && matchedCats.length === 0) {
    top = DESTINATIONS.filter((d) => FAMILY_SLUGS.has(d.slug)).slice(0, 4);
  } else if (!requestedDays) {
    top = top.slice(0, 4);
  }

  // Build day-wise itinerary when duration requested
  if (requestedDays) {
    const { itinerary, usedDestinations } = buildDayWiseItinerary(
      top,
      requestedDays,
      cityAnchor?.label
    );

    const introParts: string[] = [];
    if (cityAnchor) {
      introParts.push(
        `Here is a suggested ${requestedDays}-day itinerary using our closest curated destinations near ${cityAnchor.label}:`
      );
    } else if (isBudgetQuery) {
      introParts.push(
        `Here is a ${requestedDays}-day budget-friendly itinerary focused on accessible, well-connected destinations:`
      );
    } else if (isFamilyQuery) {
      introParts.push(
        `Here is a relaxed ${requestedDays}-day family itinerary chosen from our curated destinations:`
      );
    } else if (matchedCats.length > 0) {
      introParts.push(
        `Here is a ${requestedDays}-day ${matchedCats.join(' & ').toLowerCase()} itinerary built from Hidden Maharashtra's destination data:`
      );
    } else {
      introParts.push(
        `Here is a suggested ${requestedDays}-day Maharashtra itinerary using our curated destinations:`
      );
    }

    return {
      text: introParts.join(' '),
      destinations: usedDestinations.slice(0, 4),
      itinerary,
      note: isBudgetQuery
        ? 'You can estimate exact travel, stay, and food expenses in the Smart Travel Budget Calculator below.'
        : 'Add any stop below directly to your Trip Planner to export it as a PDF.',
      followUpSuggestions: [
        'Budget-friendly destinations',
        'Recommend a family trip',
        'Show me heritage sites',
      ],
    };
  }

  // Non-itinerary descriptive lead sentence
  let text = '';
  let note: string | undefined;

  if (matchedCats.length === 1 && !cityAnchor && !isBudgetQuery && !isFamilyQuery) {
    const cat = matchedCats[0];
    if (cat === 'Fort') {
      text =
        "Here are the historic forts in Hidden Maharashtra's collection, spanning Sahyadri hill forts and Arabian Sea strongholds:";
    } else if (cat === 'Coast') {
      text =
        'For a coastal escape, Tarkarli is our featured beach destination, paired with two remarkable Konkan sea forts nearby:';
    } else if (cat === 'Hill Station') {
      text =
        'Here are the serene hill stations across the Sahyadri and Satpura ridges featured in Hidden Maharashtra:';
    } else if (cat === 'Temple') {
      text =
        'Explore sacred Jyotirlingas, Shakti Peethas, and spiritual maths across Maharashtra:';
    } else if (cat === 'Wildlife') {
      text =
        'Discover Maharashtra’s premier tiger reserves, bird sanctuaries, and urban forest parks:';
    } else if (cat === 'Lake') {
      text =
        'Here are scenic lakefront escapes and geological lake wonders across Maharashtra:';
    } else if (cat === 'Waterfall') {
      text =
        'Here are our featured waterfall destinations—Randha Falls in Bhandardara and Thoseghar Waterfalls in Satara—plus Kaas Plateau nearby:';
    } else if (cat === 'Cave') {
      text =
        'Explore these ancient rock-cut cave sanctuaries known for their monolithic architecture, sculptures, and heritage:';
    } else {
      text =
        "Here are the natural wonders in Hidden Maharashtra's curated guide, from mountain passes and canyons to a crater lake and wildflower plateau:";
    }
  } else if (isBudgetQuery) {
    text =
      'These curated destinations are well-suited for budget-conscious trips, with straightforward public bus or rail connections and compact 1-day or half-day visits:';
    note =
      'Tip: Use the Smart Travel Budget Calculator on this page to estimate transport, stay, and food costs.';
  } else if (isFamilyQuery) {
    text =
      'For a comfortable family trip, these destinations offer scenic viewpoints, gentle pacing, rich heritage, or coastal relaxation:';
  } else if (isHeritageQuery) {
    text =
      "Explore Maharashtra's historic legacy through these iconic rock-cut caves and Maratha-era hill forts:";
  } else if (cityAnchor) {
    text = `Here are the closest curated destinations near ${cityAnchor.label}, ordered from our map coordinates:`;
  } else if (isMonsoonQuery) {
    text =
      'For monsoon scenery and greenery (July to October), these destinations stand out in our seasonal guide:';
  } else if (isSummerQuery) {
    text =
      'For warmer months (March to May), cooler highland spots are the best fit from our curated list:';
  } else {
    text =
      'Based on your request, here are recommended destinations from our Hidden Maharashtra collection:';
  }

  return {
    text,
    destinations: top,
    note,
    followUpSuggestions: cityAnchor
      ? [`Suggest a 2-day trip near ${cityAnchor.label}`, 'Show me famous forts', 'Budget-friendly destinations']
      : ['Suggest a 2-day trip near Pune', 'Recommend a family trip', 'Budget-friendly destinations'],
  };
}

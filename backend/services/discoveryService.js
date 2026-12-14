import { Op } from 'sequelize';
import {
  Property,
  Location,
  Category,
  Amenity,
  Favorite,
  SearchHistory,
  RecentlyViewed,
} from '../models/index.js';
import { buildPropertyQuery, detailIncludes, listIncludes, serializeProperty } from './propertyService.js';

const NUMBER_WORDS = {
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
};

const CATEGORY_HINTS = {
  apartment: ['apartment', 'flat', 'studio', 'penthouse'],
  house: ['house', 'home', 'bungalow'],
  villa: ['villa', 'mansion'],
  townhouse: ['townhouse', 'town house', 'row house'],
  land: ['land', 'plot', 'acre', 'ground'],
  commercial: ['commercial', 'shop', 'retail', 'warehouse'],
  office: ['office', 'workspace', 'coworking'],
  'new-development': ['new development', 'new build', 'off-plan', 'off plan'],
};

const AMENITY_HINTS = {
  parking: ['parking', 'parking space', 'garage', 'car park'],
  pool: ['pool', 'swimming'],
  garden: ['garden', 'yard', 'outdoor space'],
  security: ['security', 'guard', 'gated', 'cctv'],
  furnished: ['furnished', 'furniture'],
  balcony: ['balcony', 'terrace'],
  solar: ['solar', 'backup power', 'generator'],
  water: ['borehole', 'water tank', 'water storage'],
  internet: ['internet', 'fibre', 'fiber', 'wifi'],
};

const SOFT_PREFERENCES = {
  quiet: ['quiet', 'peaceful', 'calm', 'serene'],
  modern: ['modern', 'contemporary', 'newly built', 'new build'],
  family: ['family', 'children', 'kids'],
  view: ['view', 'hill view', 'scenic'],
  accessible: ['accessible', 'wheelchair'],
  investment: ['investment', 'rental income', 'yield'],
};

const normalize = (value) => String(value || '').toLowerCase().replace(/\s+/g, ' ').trim();

const parseAmount = (raw, suffix) => {
  const amount = Number(String(raw).replace(/,/g, ''));
  if (!Number.isFinite(amount)) return null;
  if (suffix?.startsWith('m')) return Math.round(amount * 1_000_000);
  if (suffix?.startsWith('k') || suffix?.startsWith('thousand')) return Math.round(amount * 1_000);
  return Math.round(amount);
};

const extractMoneyRange = (text) => {
  const result = { minPrice: null, maxPrice: null };
  const maxPattern =
    /(?:under|below|less than|max(?:imum)?|up to|not more than|budget(?: of)?|within)\s*(?:rwf|frw)?\s*([\d,.]+)\s*(million|millions|m|thousand|k)?/i;
  const minPattern =
    /(?:above|over|more than|from|min(?:imum)?|at least)\s*(?:rwf|frw)?\s*([\d,.]+)\s*(million|millions|m|thousand|k)?/i;
  const maxMatch = text.match(maxPattern);
  const minMatch = text.match(minPattern);
  if (maxMatch) result.maxPrice = parseAmount(maxMatch[1], normalize(maxMatch[2]));
  if (minMatch) result.minPrice = parseAmount(minMatch[1], normalize(minMatch[2]));
  return result;
};

const extractCount = (text, labels) => {
  const label = labels.join('|');
  const match = text.match(new RegExp(`(\\d+|${Object.keys(NUMBER_WORDS).join('|')})[\\s-]*(?:${label})s?`, 'i'));
  if (!match) return null;
  const raw = normalize(match[1]);
  const value = NUMBER_WORDS[raw] || Number(raw);
  return Number.isFinite(value) ? value : null;
};

const findHint = (text, hints) =>
  Object.entries(hints).find(([, words]) => words.some((word) => text.includes(word)))?.[0] || null;

export const parseSmartQuery = async (rawQuery) => {
  const text = normalize(rawQuery).slice(0, 600);
  if (!text) return null;

  const [locations, categories, amenities] = await Promise.all([
    Location.findAll({ attributes: ['id', 'name', 'slug', 'district', 'city'] }),
    Category.findAll({ attributes: ['id', 'name', 'slug'] }),
    Amenity.findAll({ attributes: ['id', 'name', 'slug'] }),
  ]);

  const location =
    locations.find((item) => text.includes(normalize(item.name))) ||
    locations.find((item) => item.district && text.includes(normalize(item.district))) ||
    null;

  const categoryHint = findHint(text, CATEGORY_HINTS);
  const category =
    categories.find((item) => text.includes(normalize(item.name))) ||
    categories.find((item) => item.slug === categoryHint) ||
    null;

  const amenityTerms = Object.entries(AMENITY_HINTS)
    .filter(([, words]) => words.some((word) => text.includes(word)))
    .map(([key]) => key);

  const matchedAmenities = amenities
    .filter((item) => {
      const name = normalize(item.name);
      return amenityTerms.some((term) => name.includes(term)) || text.includes(name);
    })
    .map((item) => ({ id: item.id, name: item.name }));

  const softPreferences = Object.entries(SOFT_PREFERENCES)
    .filter(([, words]) => words.some((word) => text.includes(word)))
    .map(([key]) => key);

  const money = extractMoneyRange(text);
  const bedrooms = extractCount(text, ['bedroom', 'bed', 'br']);
  const bathrooms = extractCount(text, ['bathroom', 'bath']);
  const rentWords = /\b(rent|rental|monthly|per month|lease)\b/i.test(text);
  const saleWords = /\b(buy|sale|purchase|own)\b/i.test(text);

  const filters = {
    q: !location && !category && !categoryHint ? rawQuery.trim().slice(0, 120) : undefined,
    location: location?.slug,
    category: category?.slug,
    bedrooms: bedrooms ?? undefined,
    bathrooms: bathrooms ?? undefined,
    minPrice: money.minPrice ?? undefined,
    maxPrice: money.maxPrice ?? undefined,
    listingType: rentWords && !saleWords ? 'rent' : saleWords && !rentWords ? 'sale' : undefined,
  };

  const interpreted = [];
  if (filters.listingType) interpreted.push(filters.listingType === 'rent' ? 'For rent' : 'For sale');
  if (category) interpreted.push(category.name);
  if (location) interpreted.push(location.name);
  if (bedrooms) interpreted.push(`${bedrooms}+ bedrooms`);
  if (bathrooms) interpreted.push(`${bathrooms}+ bathrooms`);
  if (filters.maxPrice) interpreted.push(`Up to RWF ${filters.maxPrice.toLocaleString('en-US')}`);
  if (filters.minPrice) interpreted.push(`From RWF ${filters.minPrice.toLocaleString('en-US')}`);
  if (matchedAmenities.length) interpreted.push(matchedAmenities.map((item) => item.name).join(', '));
  softPreferences.forEach((preference) => interpreted.push(preference));

  return {
    filters,
    amenities: matchedAmenities,
    amenityTerms,
    softPreferences,
    interpreted,
    location,
    category,
  };
};

const propertyMatchesAmenities = (property, terms) => {
  if (!terms.length) return [];
  const haystack = [
    property.title,
    property.description,
    property.neighborhood,
    property.address,
    ...(property.amenities || []).map((amenity) => amenity.name),
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
  return terms.filter((term) => {
    if (term === 'parking') return Number(property.parkingSpaces) > 0 || haystack.includes('parking');
    return AMENITY_HINTS[term]?.some((word) => haystack.includes(word)) || haystack.includes(term);
  });
};

const softMatches = (property, softPreferences) => {
  if (!softPreferences.length) return [];
  const haystack = [property.title, property.description, property.neighborhood, property.address]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
  return softPreferences.filter((preference) =>
    SOFT_PREFERENCES[preference]?.some((word) => haystack.includes(word))
  );
};

const scoreProperty = (property, parsed) => {
  const reasons = [];
  let score = 0;
  const filters = parsed.filters;

  if (filters.bedrooms && property.bedrooms >= filters.bedrooms) {
    score += 4;
    reasons.push(`${property.bedrooms} bedrooms`);
  }
  if (filters.bathrooms && property.bathrooms >= filters.bathrooms) {
    score += 2;
    reasons.push(`${property.bathrooms} bathrooms`);
  }
  if (filters.maxPrice && Number(property.price) <= filters.maxPrice) {
    score += 3;
    reasons.push('Within your stated budget');
  }
  if (parsed.location && property.locationId === parsed.location.id) {
    score += 3;
    reasons.push(`In ${parsed.location.name}`);
  }
  if (parsed.category && property.categoryId === parsed.category.id) {
    score += 2;
    reasons.push(parsed.category.name);
  }
  const amenityMatches = propertyMatchesAmenities(property, parsed.amenityTerms);
  if (amenityMatches.length) {
    score += amenityMatches.length * 2;
    reasons.push(`Mentions ${amenityMatches.join(', ')}`);
  }
  const preferenceMatches = softMatches(property, parsed.softPreferences);
  if (preferenceMatches.length) {
    score += preferenceMatches.length;
    reasons.push(`Matches “${preferenceMatches.join('”, “')}”`);
  }
  if (property.verificationStatus === 'verified') {
    score += 0.5;
    reasons.push('Documents reviewed');
  }
  return { score, reasons };
};

export const runSmartSearch = async (rawQuery, { limit = 12, page = 1 } = {}) => {
  const parsed = await parseSmartQuery(rawQuery);
  if (!parsed) return { parsed: null, results: [], meta: { page: 1, limit, total: 0, totalPages: 1 } };

  const { where, order } = await buildPropertyQuery({
    ...parsed.filters,
    page,
    limit: Math.min(48, Math.max(limit, 12)),
  });

  const rows = await Property.findAll({
    where: { ...where, status: 'published' },
    include: detailIncludes(),
    order,
    limit: 60,
  });

  const ranked = rows
    .map((row) => {
      const property = serializeProperty(row);
      const match = scoreProperty(property, parsed);
      return {
        ...property,
        matchScore: Number(match.score.toFixed(2)),
        matchReasons: match.reasons.slice(0, 4),
        matchLabel: 'Suggested from your description — not a verified match.',
      };
    })
    .sort((a, b) => b.matchScore - a.matchScore || Number(b.isFeatured) - Number(a.isFeatured));

  const start = (Math.max(1, page) - 1) * limit;
  const results = ranked.slice(start, start + limit);

  return {
    parsed: {
      interpreted: parsed.interpreted,
      filters: parsed.filters,
      amenities: parsed.amenities,
      softPreferences: parsed.softPreferences,
    },
    results,
    meta: {
      page,
      limit,
      total: ranked.length,
      totalPages: Math.max(1, Math.ceil(ranked.length / limit)),
      note: 'Results are ranked against the words you supplied. Urugo does not treat this as a verified or guaranteed match.',
    },
  };
};

export const recordSearchHistory = async ({ userId = null, sessionId = null, query, parsed, resultCount }) => {
  if (!query || (!userId && !sessionId)) return null;
  return SearchHistory.create({
    userId,
    sessionId,
    query: String(query).slice(0, 600),
    parsedFilters: parsed || {},
    resultCount: Number(resultCount) || 0,
  });
};

export const listSearchHistory = async ({ userId = null, sessionId = null, limit = 12 }) => {
  if (!userId && !sessionId) return [];
  return SearchHistory.findAll({
    where: userId ? { userId } : { sessionId },
    order: [['createdAt', 'DESC']],
    limit: Math.min(30, Math.max(1, Number(limit) || 12)),
  });
};

export const clearSearchHistory = async ({ userId = null, sessionId = null }) => {
  if (!userId && !sessionId) return 0;
  return SearchHistory.destroy({ where: userId ? { userId } : { sessionId } });
};

export const recordRecentlyViewed = async ({ userId = null, sessionId = null, propertyId }) => {
  if (!propertyId || (!userId && !sessionId)) return null;
  const where = userId ? { userId, propertyId } : { sessionId, propertyId };
  const existing = await RecentlyViewed.findOne({ where });
  if (existing) {
    existing.viewedAt = new Date();
    await existing.save();
    return existing;
  }
  return RecentlyViewed.create({ userId, sessionId, propertyId });
};

export const listRecentlyViewed = async ({ userId = null, sessionId = null, limit = 8 }) => {
  if (!userId && !sessionId) return [];
  const rows = await RecentlyViewed.findAll({
    where: userId ? { userId } : { sessionId },
    include: [
      {
        model: Property,
        as: 'property',
        required: true,
        where: { status: 'published' },
        include: listIncludes(),
      },
    ],
    order: [['viewedAt', 'DESC']],
    limit: Math.min(20, Math.max(1, Number(limit) || 8)),
  });
  return rows.map((row) => ({
    viewedAt: row.viewedAt,
    property: serializeProperty(row.property),
  }));
};

export const getPersonalizedRecommendations = async (user, limit = 6) => {
  const safeLimit = Math.min(12, Math.max(1, Number(limit) || 6));
  let favoriteRows = [];
  if (user?.id) {
    favoriteRows = await Favorite.findAll({
      where: { userId: user.id },
      include: [{ model: Property, as: 'property' }],
      limit: 25,
      order: [['createdAt', 'DESC']],
    });
  }
  const favorites = favoriteRows.map((row) => row.property).filter(Boolean);
  const favoriteIds = new Set(favorites.map((property) => property.id));

  const rows = await Property.findAll({
    where: { status: 'published', ...(favoriteIds.size ? { id: { [Op.notIn]: [...favoriteIds] } } : {}) },
    include: [...listIncludes(), { model: Amenity, as: 'amenities', attributes: ['id', 'name'], through: { attributes: [] } }],
    order: [
      ['isFeatured', 'DESC'],
      ['publishedAt', 'DESC'],
    ],
    limit: 90,
  });

  if (!favorites.length) {
    return rows.slice(0, safeLimit).map((row) => ({
      ...serializeProperty(row),
      recommendationReason: 'Popular in the published catalogue.',
    }));
  }

  const categoryCounts = new Map();
  const locationCounts = new Map();
  favorites.forEach((property) => {
    categoryCounts.set(property.categoryId, (categoryCounts.get(property.categoryId) || 0) + 1);
    locationCounts.set(property.locationId, (locationCounts.get(property.locationId) || 0) + 1);
  });
  const prices = favorites.map((property) => Number(property.price)).filter((value) => Number.isFinite(value));
  const averagePrice = prices.length ? prices.reduce((sum, value) => sum + value, 0) / prices.length : null;

  const scored = rows
    .map((row) => {
      const property = serializeProperty(row);
      let score = 0;
      const reasons = [];
      const categoryCount = categoryCounts.get(property.categoryId) || 0;
      const locationCount = locationCounts.get(property.locationId) || 0;
      if (categoryCount) {
        score += categoryCount * 3;
        reasons.push(`Same ${property.category?.name || 'property type'} as a saved home`);
      }
      if (locationCount) {
        score += locationCount * 2;
        reasons.push(`In ${property.location?.name || 'an area'} you saved`);
      }
      if (averagePrice) {
        const difference = Math.abs(Number(property.price) - averagePrice) / averagePrice;
        if (difference <= 0.25) {
          score += 2;
          reasons.push('Close to the price range you saved');
        }
      }
      return {
        ...property,
        recommendationScore: score,
        recommendationReason:
          reasons[0] || 'Similar to listings in your shortlist, based on type and location.',
      };
    })
    .sort((a, b) => b.recommendationScore - a.recommendationScore);

  return scored.slice(0, safeLimit);
};

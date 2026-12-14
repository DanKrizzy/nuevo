import { Op, fn, col } from 'sequelize';
import { Property, Location, NeighborhoodCache } from '../models/index.js';

const OVERPASS_URL =
  process.env.OSM_OVERPASS_URL || 'https://overpass-api.de/api/interpreter';
const CACHE_DAYS = 7;

const GROUPS = {
  education: { label: 'Education', tags: ['school', 'college', 'university'] },
  health: { label: 'Health', tags: ['hospital', 'clinic', 'pharmacy', 'doctors', 'dentist'] },
  shopping: { label: 'Shopping', tags: ['supermarket', 'convenience', 'mall', 'department_store', 'marketplace'] },
  finance: { label: 'Banking', tags: ['bank', 'atm', 'bureaux_de_change'] },
  food: { label: 'Food & drink', tags: ['restaurant', 'cafe'] },
  safety: { label: 'Safety', tags: ['police', 'fire_station'] },
  transport: { label: 'Transport', tags: ['bus_station', 'taxi', 'fuel'] },
  leisure: { label: 'Leisure', tags: ['park', 'playground', 'fitness_centre', 'sports_centre'] },
  worship: { label: 'Worship', tags: ['place_of_worship'] },
};

const tagToGroup = (tags = {}) => {
  const value = tags.amenity || tags.shop || tags.leisure;
  return Object.entries(GROUPS).find(([, group]) => group.tags.includes(value))?.[0] || null;
};

const haversine = (lat1, lon1, lat2, lon2) => {
  const toRad = (value) => (value * Math.PI) / 180;
  const earth = 6371000;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return Math.round(earth * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
};

const toCacheKey = (lat, lng, radius) =>
  `${lat.toFixed(3)}:${lng.toFixed(3)}:${Math.round(radius)}`;

const buildQuery = (lat, lng, radius) => {
  const tags = Object.values(GROUPS).flatMap((group) => group.tags);
  const amenity = tags.filter((tag) =>
    ['school', 'college', 'university', 'hospital', 'clinic', 'pharmacy', 'doctors', 'dentist', 'bank', 'atm', 'restaurant', 'cafe', 'marketplace', 'police', 'fire_station', 'bus_station', 'taxi', 'fuel', 'place_of_worship'].includes(tag)
  );
  const shops = ['supermarket', 'convenience', 'mall', 'department_store'];
  const leisure = ['park', 'playground', 'fitness_centre', 'sports_centre'];
  return `[out:json][timeout:20];
(
  nwr(around:${radius},${lat},${lng})["amenity"~"^(${amenity.join('|')})$"];
  nwr(around:${radius},${lat},${lng})["shop"~"^(${shops.join('|')})$"];
  nwr(around:${radius},${lat},${lng})["leisure"~"^(${leisure.join('|')})$"];
);
out center tags 120;`;
};

const fetchOverpass = async (lat, lng, radius) => {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 18000);
  try {
    const response = await fetch(OVERPASS_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        Accept: 'application/json',
        'User-Agent': 'Urugo/1.0 (neighbourhood context; contact support@urugo.rw)',
      },
      body: new URLSearchParams({ data: buildQuery(lat, lng, radius) }),
      signal: controller.signal,
    });
    if (!response.ok) throw new Error(`Overpass returned ${response.status}`);
    const data = await response.json();
    const grouped = {};
    Object.entries(GROUPS).forEach(([key, group]) => {
      grouped[key] = { label: group.label, count: 0, places: [] };
    });
    (data.elements || []).forEach((element) => {
      const groupKey = tagToGroup(element.tags);
      if (!groupKey || !element.tags?.name) return;
      const pointLat = element.lat ?? element.center?.lat;
      const pointLng = element.lon ?? element.center?.lon;
      if (pointLat === undefined || pointLng === undefined) return;
      const group = grouped[groupKey];
      group.count += 1;
      group.places.push({
        name: element.tags.name,
        category: element.tags.amenity || element.tags.shop || element.tags.leisure,
        distanceM: haversine(lat, lng, Number(pointLat), Number(pointLng)),
        latitude: Number(pointLat),
        longitude: Number(pointLng),
      });
    });
    Object.values(grouped).forEach((group) => {
      group.places.sort((a, b) => a.distanceM - b.distanceM);
      group.places = group.places.slice(0, 5);
    });
    return {
      available: true,
      groups: grouped,
      source: 'OpenStreetMap contributors',
      sourceUrl: 'https://www.openstreetmap.org/copyright',
      license: 'ODbL 1.0',
      fetchedAt: new Date().toISOString(),
      coverageNote:
        'Nearby places come from community-mapped OpenStreetMap data and may be incomplete or out of date. Distances are straight-line estimates.',
    };
  } finally {
    clearTimeout(timeout);
  }
};

const getCachedPlaces = async (lat, lng, radius) => {
  const cacheKey = toCacheKey(lat, lng, radius);
  const cached = await NeighborhoodCache.findOne({ where: { cacheKey } });
  if (cached && new Date(cached.expiresAt) > new Date()) return cached.payload;
  try {
    const payload = await fetchOverpass(lat, lng, radius);
    const expiresAt = new Date(Date.now() + CACHE_DAYS * 24 * 60 * 60 * 1000);
    if (cached) {
      cached.payload = payload;
      cached.expiresAt = expiresAt;
      await cached.save();
    } else {
      await NeighborhoodCache.create({
        cacheKey,
        latitude: lat,
        longitude: lng,
        radiusM: Math.round(radius),
        payload,
        expiresAt,
      });
    }
    return payload;
  } catch (error) {
    if (cached) return cached.payload;
    return {
      available: false,
      reason:
        'Live neighbourhood amenities are temporarily unavailable. The map and area statistics below still come from Urugo records.',
      error: error.message,
      source: 'OpenStreetMap contributors',
    };
  }
};

const areaStats = async (locationId) => {
  if (!locationId) return null;
  const base = { locationId, status: 'published' };
  const [sale, rent, verified, total] = await Promise.all([
    Property.findOne({
      where: { ...base, listingType: 'sale' },
      attributes: [
        [fn('AVG', col('price')), 'averagePrice'],
        [fn('MIN', col('price')), 'minPrice'],
        [fn('MAX', col('price')), 'maxPrice'],
        [fn('COUNT', col('id')), 'count'],
      ],
      raw: true,
    }),
    Property.findOne({
      where: { ...base, listingType: 'rent' },
      attributes: [
        [fn('AVG', col('price')), 'averagePrice'],
        [fn('MIN', col('price')), 'minPrice'],
        [fn('MAX', col('price')), 'maxPrice'],
        [fn('COUNT', col('id')), 'count'],
      ],
      raw: true,
    }),
    Property.count({ where: { ...base, verificationStatus: 'verified' } }),
    Property.count({ where: base }),
  ]);
  const clean = (row) =>
    row
      ? {
          averagePrice: row.averagePrice ? Math.round(Number(row.averagePrice)) : null,
          minPrice: row.minPrice ? Number(row.minPrice) : null,
          maxPrice: row.maxPrice ? Number(row.maxPrice) : null,
          count: Number(row.count) || 0,
        }
      : null;
  return {
    sale: clean(sale),
    rent: clean(rent),
    verifiedListings: verified,
    publishedListings: total,
    note: 'Area statistics are calculated from published Urugo listings only.',
  };
};

export const getPropertyNeighborhood = async (slugOrId, { radius = 1000 } = {}) => {
  const where = /^\d+$/.test(String(slugOrId)) ? { id: Number(slugOrId) } : { slug: String(slugOrId) };
  const property = await Property.findOne({
    where,
    attributes: ['id', 'title', 'slug', 'latitude', 'longitude', 'locationId', 'neighborhood'],
    include: [{ model: Location, as: 'location', attributes: ['id', 'name', 'slug'] }],
  });
  if (!property) return null;

  let latitude = property.latitude ? Number(property.latitude) : null;
  let longitude = property.longitude ? Number(property.longitude) : null;
  if ((latitude === null || longitude === null) && property.location) {
    const location = await Location.findByPk(property.locationId, {
      attributes: ['latitude', 'longitude'],
    });
    latitude = location?.latitude ? Number(location.latitude) : null;
    longitude = location?.longitude ? Number(location.longitude) : null;
  }
  const stats = await areaStats(property.locationId);
  if (latitude === null || longitude === null) {
    return {
      property: { id: property.id, title: property.title, slug: property.slug },
      location: property.location,
      available: false,
      amenities: {
        available: false,
        reason: 'This listing does not have map coordinates, so nearby amenities cannot be plotted.',
      },
      stats,
      disclaimer: 'Area statistics are based on published Urugo listings and are not an appraisal.',
    };
  }

  const safeRadius = Math.min(3000, Math.max(250, Number(radius) || 1000));
  const amenities = await getCachedPlaces(latitude, longitude, safeRadius);
  return {
    property: { id: property.id, title: property.title, slug: property.slug },
    location: property.location,
    coordinates: { latitude, longitude },
    radiusM: safeRadius,
    available: true,
    amenities,
    stats,
    disclaimer:
      'Nearby places and area statistics are informational. Verify schools, services and travel times independently before making a decision.',
  };
};

export const getLocationNeighborhood = async (slug, { radius = 1000 } = {}) => {
  const location = await Location.findOne({ where: { slug: String(slug) } });
  if (!location) return null;
  const latitude = location.latitude ? Number(location.latitude) : null;
  const longitude = location.longitude ? Number(location.longitude) : null;
  const stats = await areaStats(location.id);
  const amenities =
    latitude !== null && longitude !== null
      ? await getCachedPlaces(latitude, longitude, Math.min(3000, Math.max(250, Number(radius) || 1000)))
      : {
          available: false,
          reason: 'This area does not have map coordinates yet.',
          source: 'OpenStreetMap contributors',
        };
  return {
    location: { id: location.id, name: location.name, slug: location.slug },
    coordinates: latitude !== null ? { latitude, longitude } : null,
    amenities,
    stats,
    disclaimer:
      'Nearby places and area statistics are informational. Verify services and travel times independently.',
  };
};

export const findNearbyPublishedListings = async ({ latitude, longitude, radius = 3000, limit = 6, excludeId = null }) => {
  if (!Number.isFinite(Number(latitude)) || !Number.isFinite(Number(longitude))) return [];
  const rows = await Property.findAll({
    where: {
      status: 'published',
      latitude: { [Op.ne]: null },
      longitude: { [Op.ne]: null },
      ...(excludeId ? { id: { [Op.ne]: excludeId } } : {}),
    },
    attributes: ['id', 'slug', 'title', 'price', 'latitude', 'longitude', 'listingType', 'neighborhood'],
    limit: 200,
  });
  return rows
    .map((row) => ({
      ...row.toJSON(),
      distanceM: haversine(
        Number(latitude),
        Number(longitude),
        Number(row.latitude),
        Number(row.longitude)
      ),
    }))
    .filter((row) => row.distanceM <= Number(radius))
    .sort((a, b) => a.distanceM - b.distanceM)
    .slice(0, Math.min(12, Math.max(1, Number(limit) || 6)));
};

import { Op, fn, col } from 'sequelize';
import {
  Property,
  PropertyImage,
  PropertyDocument,
  Location,
  Category,
  User,
  Amenity,
  Favorite,
  PropertyPriceHistory,
} from '../models/index.js';

const AGENT_ATTRIBUTES = [
  'id',
  'firstName',
  'lastName',
  'email',
  'phone',
  'company',
  'licenseNumber',
  'bio',
  'avatarUrl',
  'role',
];

const OWNER_ATTRIBUTES = ['id', 'firstName', 'lastName', 'email', 'phone', 'role'];

export const listIncludes = () => [
  { model: Location, as: 'location', attributes: ['id', 'name', 'slug', 'district', 'city', 'latitude', 'longitude'] },
  { model: Category, as: 'category', attributes: ['id', 'name', 'slug', 'icon'] },
  { model: User, as: 'agent', attributes: AGENT_ATTRIBUTES },
  { model: User, as: 'owner', attributes: OWNER_ATTRIBUTES },
  {
    model: PropertyImage,
    as: 'images',
    attributes: ['id', 'url', 'caption', 'sortOrder', 'isCover'],
  },
];

export const detailIncludes = () => [
  ...listIncludes(),
  {
    model: Amenity,
    as: 'amenities',
    attributes: ['id', 'name', 'slug', 'icon'],
    through: { attributes: [] },
  },
];

export const serializeProperty = (instance) => {
  if (!instance) return null;
  const property = instance.toJSON ? instance.toJSON() : { ...instance };
  if (Array.isArray(property.images)) {
    property.images = [...property.images].sort(
      (a, b) => a.sortOrder - b.sortOrder || Number(b.isCover) - Number(a.isCover)
    );
  }
  property.price = Number(property.price);
  if (property.latitude !== null && property.latitude !== undefined) {
    property.latitude = Number(property.latitude);
  }
  if (property.longitude !== null && property.longitude !== undefined) {
    property.longitude = Number(property.longitude);
  }
  property.coverImage =
    property.images?.find((image) => image.isCover)?.url || property.images?.[0]?.url || null;
  return property;
};

const isNumeric = (value) => /^\d+$/.test(String(value || ''));

const resolveLookup = async (Model, value, extraFields = []) => {
  if (!value) return null;
  const where = isNumeric(value) ? { id: Number(value) } : { slug: String(value) };
  return Model.findOne({ where, attributes: ['id', ...extraFields] });
};

export const buildPropertyQuery = async (query = {}) => {
  const where = {};
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(48, Math.max(1, Number(query.limit) || 12));

  if (query.q) {
    const term = String(query.q).trim().slice(0, 120);
    if (term) {
      where[Op.or] = [
        { title: { [Op.like]: `%${term}%` } },
        { address: { [Op.like]: `%${term}%` } },
        { neighborhood: { [Op.like]: `%${term}%` } },
        { description: { [Op.like]: `%${term}%` } },
      ];
    }
  }

  if (query.listingType && ['sale', 'rent'].includes(query.listingType)) {
    where.listingType = query.listingType;
  }

  if (query.category) {
    const category = await resolveLookup(Category, query.category);
    where.categoryId = category ? category.id : -1;
  }

  if (query.location) {
    const location = await resolveLookup(Location, query.location, ['name', 'city']);
    if (!location) {
      where.locationId = -1;
    } else {
      const cityName = String(location.city || '').toLowerCase();
      const isCity = cityName && String(location.name || '').toLowerCase() === cityName;
      if (isCity) {
        const cityLocations = await Location.findAll({
          where: { city: location.city },
          attributes: ['id'],
        });
        const cityIds = cityLocations.map((item) => item.id);
        where.locationId =
          cityIds.length > 1 ? { [Op.in]: cityIds } : location.id;
      } else {
        where.locationId = location.id;
      }
    }
  }

  if (query.locationId && isNumeric(query.locationId)) where.locationId = Number(query.locationId);
  if (Array.isArray(query.locationIds)) {
    const locationIds = query.locationIds
      .map((value) => Number(value))
      .filter((value) => Number.isInteger(value) && value > 0);
    if (locationIds.length) where.locationId = { [Op.in]: locationIds };
  }
  if (query.categoryId && isNumeric(query.categoryId)) where.categoryId = Number(query.categoryId);

  const minPrice = Number(query.minPrice);
  const maxPrice = Number(query.maxPrice);
  if (Number.isFinite(minPrice) && query.minPrice !== '' && minPrice >= 0) {
    where.price = { ...(where.price || {}), [Op.gte]: minPrice };
  }
  if (Number.isFinite(maxPrice) && query.maxPrice !== '' && maxPrice > 0) {
    where.price = { ...(where.price || {}), [Op.lte]: maxPrice };
  }

  const numericFilters = [
    ['bedrooms', 'bedrooms'],
    ['bathrooms', 'bathrooms'],
  ];
  for (const [key] of numericFilters) {
    if (query[key] !== undefined && query[key] !== '') {
      const value = Number(query[key]);
      if (Number.isFinite(value) && value >= 0) where[key] = { [Op.gte]: value };
    }
  }

  const minSize = Number(query.minSize);
  const maxSize = Number(query.maxSize);
  if (Number.isFinite(minSize) && query.minSize !== '' && minSize > 0) {
    where.sizeSqm = { ...(where.sizeSqm || {}), [Op.gte]: minSize };
  }
  if (Number.isFinite(maxSize) && query.maxSize !== '' && maxSize > 0) {
    where.sizeSqm = { ...(where.sizeSqm || {}), [Op.lte]: maxSize };
  }

  for (const flag of ['isFeatured', 'isLuxury', 'isAffordable', 'isNewDevelopment']) {
    if (query[flag] === 'true' || query[flag] === true) where[flag] = true;
  }

  if (query.verificationStatus && ['pending', 'verified', 'rejected', 'additional_documents'].includes(query.verificationStatus)) {
    where.verificationStatus = query.verificationStatus;
  }

  if (query.excludeId && isNumeric(query.excludeId)) {
    where.id = { ...(where.id || {}), [Op.ne]: Number(query.excludeId) };
  }

  const sortMap = {
    newest: [['publishedAt', 'DESC'], ['createdAt', 'DESC']],
    price_asc: [['price', 'ASC']],
    price_desc: [['price', 'DESC']],
    popular: [['viewCount', 'DESC']],
    featured: [['isFeatured', 'DESC'], ['publishedAt', 'DESC']],
  };

  return {
    where,
    page,
    limit,
    order: sortMap[query.sort] || sortMap.newest,
  };
};

export const findProperties = async (query = {}, options = {}) => {
  const { where, page, limit, order } = await buildPropertyQuery(query);
  const publicOnly = options.publicOnly !== false;
  const finalWhere = { ...where, ...(options.extraWhere || {}) };
  if (publicOnly) finalWhere.status = 'published';

  const { rows, count } = await Property.findAndCountAll({
    where: finalWhere,
    include: listIncludes(),
    order,
    limit,
    offset: (page - 1) * limit,
    distinct: true,
  });

  const total = typeof count === 'number' ? count : count.length;
  return {
    data: rows.map(serializeProperty),
    meta: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
};

export const getPropertyDetails = async (slugOrId, user = null) => {
  const where = isNumeric(slugOrId) ? { id: Number(slugOrId) } : { slug: String(slugOrId) };
  const property = await Property.findOne({ where, include: detailIncludes() });
  if (!property) return null;

  const documentSummary = await PropertyDocument.findAll({
    where: { propertyId: property.id },
    attributes: ['type', [fn('COUNT', col('id')), 'count']],
    group: ['type'],
    raw: true,
  });

  await Property.increment('viewCount', { by: 1, where: { id: property.id } });

  const priceHistory = await PropertyPriceHistory.findAll({
    where: { propertyId: property.id },
    attributes: ['id', 'oldPrice', 'newPrice', 'createdAt'],
    order: [['createdAt', 'DESC']],
    limit: 12,
  });

  let isFavorited = false;
  if (user) {
    const favorite = await Favorite.findOne({
      where: { userId: user.id, propertyId: property.id },
      attributes: ['id'],
    });
    isFavorited = Boolean(favorite);
  }

  const serialized = serializeProperty(property);
  serialized.viewCount += 1;
  serialized.isFavorited = isFavorited;
  serialized.documentsAvailable = documentSummary.map((row) => ({
    type: row.type,
    count: Number(row.count),
  }));
  serialized.priceHistory = priceHistory;
  return serialized;
};

export const findSimilarProperties = async (property, limit = 3) => {
  const { rows } = await Property.findAndCountAll({
    where: {
      id: { [Op.ne]: property.id },
      status: 'published',
      [Op.or]: [{ categoryId: property.categoryId }, { locationId: property.locationId }],
    },
    include: listIncludes(),
    order: [
      ['isFeatured', 'DESC'],
      ['publishedAt', 'DESC'],
    ],
    limit,
    distinct: true,
  });
  return rows.map(serializeProperty);
};

export const getHomeSections = async () => {
  const baseQuery = { limit: 3, sort: 'newest' };
  const [featured, newest, luxury, affordable, land, commercial, stats, locations] = await Promise.all([
    findProperties({ ...baseQuery, isFeatured: 'true', sort: 'featured' }),
    findProperties(baseQuery),
    findProperties({ ...baseQuery, isLuxury: 'true', sort: 'price_desc' }),
    findProperties({ ...baseQuery, isAffordable: 'true', sort: 'price_asc' }),
    findProperties({ ...baseQuery, category: 'land', sort: 'newest' }),
    findProperties({ ...baseQuery, category: 'commercial', sort: 'newest' }),
    (async () => {
      const [published, locationsCount, categoriesCount, verifiedCount] = await Promise.all([
        Property.count({ where: { status: 'published' } }),
        Location.count(),
        Category.count(),
        Property.count({ where: { status: 'published', verificationStatus: 'verified' } }),
      ]);
      return { published, locations: locationsCount, categories: categoriesCount, verified: verifiedCount };
    })(),
    Location.findAll({
      where: { isFeatured: true },
      attributes: ['id', 'name', 'slug', 'district', 'city', 'imageUrl', 'imageCredit'],
      order: [['name', 'ASC']],
      limit: 8,
    }),
  ]);

  return {
    featured: featured.data,
    newest: newest.data,
    luxury: luxury.data,
    affordable: affordable.data,
    land: land.data,
    commercial: commercial.data,
    stats,
    locations,
  };
};

import { Op } from 'sequelize';
import {
  Property,
  PropertyImage,
  Location,
  Category,
  Amenity,
  Favorite,
  Inquiry,
  ViewingAppointment,
  PropertyPriceHistory,
} from '../models/index.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { uniqueSlug } from '../utils/slug.js';
import { toArray } from '../middleware/validate.js';
import {
  findProperties,
  getPropertyDetails,
  findSimilarProperties,
  getHomeSections,
  detailIncludes,
  serializeProperty,
} from '../services/propertyService.js';
import { notifyAdmins, createNotification } from '../services/notificationService.js';
import sequelize from '../config/database.js';

const NUMBER_FIELDS = [
  'price',
  'categoryId',
  'locationId',
  'latitude',
  'longitude',
  'bedrooms',
  'bathrooms',
  'sizeSqm',
  'landSizeSqm',
  'buildingSizeSqm',
  'parkingSpaces',
  'floors',
  'yearBuilt',
];
const BOOLEAN_FIELDS = ['furnished', 'isLuxury', 'isAffordable', 'isNewDevelopment', 'isFeatured'];
const TEXT_FIELDS = [
  'title',
  'description',
  'listingType',
  'pricePeriod',
  'address',
  'neighborhood',
  'contactPhone',
  'videoUrl',
  'tourUrl',
  'floorPlanUrl',
];
const PUBLIC_STATUSES = ['published'];

const canManage = (property, user) =>
  user.role === 'admin' || property.ownerId === user.id || property.agentId === user.id;

const assertCanManage = (property, user) => {
  if (!canManage(property, user)) {
    throw new ApiError(403, 'You do not have permission to manage this listing.');
  }
};

const normalizeImages = (images) => {
  if (!Array.isArray(images)) return [];
  return images
    .map((image, index) => {
      const item = typeof image === 'string' ? { url: image } : image || {};
      if (!item.url || typeof item.url !== 'string') return null;
      return {
        url: item.url.slice(0, 900),
        caption: item.caption ? String(item.caption).slice(0, 200) : null,
        sortOrder: Number.isFinite(Number(item.sortOrder)) ? Number(item.sortOrder) : index,
        isCover: Boolean(item.isCover) || index === 0,
      };
    })
    .filter(Boolean)
    .slice(0, 12);
};

const parseAmenityIds = (amenityIds) =>
  toArray(amenityIds)
    .map((id) => Number(id))
    .filter((id) => Number.isInteger(id) && id > 0);

const assignFields = (property, body, user) => {
  for (const field of TEXT_FIELDS) {
    if (body[field] !== undefined) {
      property[field] = typeof body[field] === 'string' ? body[field].trim() : body[field];
    }
  }
  for (const field of NUMBER_FIELDS) {
    if (body[field] !== undefined && body[field] !== '') {
      const value = Number(body[field]);
      if (Number.isFinite(value)) property[field] = value;
    }
  }
  for (const field of BOOLEAN_FIELDS) {
    if (body[field] !== undefined) {
      if (field === 'isFeatured' && user.role !== 'admin') continue;
      property[field] = body[field] === true || body[field] === 'true' || body[field] === 1;
    }
  }
};

const applyImages = async (propertyId, images, transaction) => {
  const normalized = normalizeImages(images);
  await PropertyImage.destroy({ where: { propertyId }, transaction });
  if (normalized.length === 0) return;
  await PropertyImage.bulkCreate(
    normalized.map((image) => ({ ...image, propertyId })),
    { transaction }
  );
};

const applyAmenities = async (property, amenityIds, transaction) => {
  const ids = parseAmenityIds(amenityIds);
  if (ids.length === 0) {
    await property.setAmenities([], { transaction });
    return;
  }
  const existing = await Amenity.findAll({ where: { id: { [Op.in]: ids } }, attributes: ['id'], transaction });
  await property.setAmenities(existing, { transaction });
};

export const listProperties = asyncHandler(async (req, res) => {
  const result = await findProperties(req.query, { publicOnly: true });
  res.json({ success: true, ...result });
});

export const getHome = asyncHandler(async (_req, res) => {
  const sections = await getHomeSections();
  res.json({ success: true, data: sections });
});

export const getProperty = asyncHandler(async (req, res) => {
  const property = await getPropertyDetails(req.params.slug, req.user);
  if (!property) throw new ApiError(404, 'Listing not found.');
  if (!PUBLIC_STATUSES.includes(property.status) && !canManage(property, req.user || {})) {
    throw new ApiError(404, 'Listing not found.');
  }
  res.json({ success: true, data: { property } });
});

export const getSimilar = asyncHandler(async (req, res) => {
  const property = await Property.findByPk(req.params.id);
  if (!property) throw new ApiError(404, 'Listing not found.');
  const similar = await findSimilarProperties(property);
  res.json({ success: true, data: { properties: similar } });
});

export const myProperties = asyncHandler(async (req, res) => {
  const result = await findProperties(req.query, {
    publicOnly: false,
    extraWhere: { [Op.or]: [{ ownerId: req.user.id }, { agentId: req.user.id }] },
  });
  res.json({ success: true, ...result });
});

export const createProperty = asyncHandler(async (req, res) => {
  if (req.user.role === 'agent' && req.user.agentStatus !== 'approved') {
    throw new ApiError(403, 'Your agent account must be approved before listing properties.');
  }

  const category = await Category.findByPk(req.body.categoryId);
  if (!category) throw new ApiError(422, 'Choose a valid property category.');
  const location = await Location.findByPk(req.body.locationId);
  if (!location) throw new ApiError(422, 'Choose a valid location.');

  const requestedStatus = req.body.status;
  let status = 'draft';
  if (req.user.role === 'admin' && ['draft', 'published', 'pending_review'].includes(requestedStatus)) {
    status = requestedStatus;
  } else if (requestedStatus === 'pending_review') {
    status = 'pending_review';
  }

  const property = await Property.create({
    title: String(req.body.title).trim(),
    slug: await uniqueSlug(Property, req.body.title),
    description: String(req.body.description).trim(),
    listingType: req.body.listingType === 'rent' ? 'rent' : 'sale',
    price: Number(req.body.price),
    pricePeriod: req.body.pricePeriod || (req.body.listingType === 'rent' ? 'month' : 'total'),
    categoryId: category.id,
    locationId: location.id,
    ownerId: req.user.id,
    agentId: req.user.role === 'agent' ? req.user.id : null,
    address: req.body.address || null,
    neighborhood: req.body.neighborhood || null,
    latitude: req.body.latitude || location.latitude || null,
    longitude: req.body.longitude || location.longitude || null,
    contactPhone: req.body.contactPhone || req.user.phone || null,
    bedrooms: Number(req.body.bedrooms) || 0,
    bathrooms: Number(req.body.bathrooms) || 0,
    sizeSqm: Number(req.body.sizeSqm) || null,
    landSizeSqm: Number(req.body.landSizeSqm) || null,
    buildingSizeSqm: Number(req.body.buildingSizeSqm) || null,
    parkingSpaces: Number(req.body.parkingSpaces) || 0,
    floors: Number(req.body.floors) || null,
    yearBuilt: Number(req.body.yearBuilt) || null,
    furnished: req.body.furnished === true || req.body.furnished === 'true',
    videoUrl: req.body.videoUrl || null,
    tourUrl: req.body.tourUrl || null,
    floorPlanUrl: req.body.floorPlanUrl || null,
    isLuxury: req.body.isLuxury === true || req.body.isLuxury === 'true',
    isAffordable: req.body.isAffordable === true || req.body.isAffordable === 'true',
    isNewDevelopment: req.body.isNewDevelopment === true || req.body.isNewDevelopment === 'true',
    isFeatured: req.user.role === 'admin' && (req.body.isFeatured === true || req.body.isFeatured === 'true'),
    status,
    verificationStatus: 'pending',
    isDemo: false,
    publishedAt: status === 'published' ? new Date() : null,
  });

  const transaction = await sequelize.transaction();
  try {
    await applyImages(property.id, req.body.images, transaction);
    await applyAmenities(property, req.body.amenityIds, transaction);
    await transaction.commit();
  } catch (error) {
    await transaction.rollback();
    await property.destroy();
    throw error;
  }

  if (status === 'pending_review') {
    notifyAdmins({
      title: 'New listing submitted for review',
      body: `${property.title} is awaiting publication review.`,
      link: '/dashboard/admin/properties',
    });
  }

  const created = await Property.findByPk(property.id, { include: detailIncludes() });
  res.status(201).json({ success: true, data: { property: serializeProperty(created) } });
});

export const updateProperty = asyncHandler(async (req, res) => {
  const property = await Property.findByPk(req.params.id);
  if (!property) throw new ApiError(404, 'Listing not found.');
  assertCanManage(property, req.user);

  if (property.status === 'archived' && req.user.role !== 'admin') {
    throw new ApiError(422, 'Archived listings must be restored by an administrator.');
  }

  const previousPrice = Number(property.price);
  assignFields(property, req.body, req.user);

  if (req.body.categoryId) {
    const category = await Category.findByPk(req.body.categoryId);
    if (!category) throw new ApiError(422, 'Choose a valid category.');
    property.categoryId = category.id;
  }
  if (req.body.locationId) {
    const location = await Location.findByPk(req.body.locationId);
    if (!location) throw new ApiError(422, 'Choose a valid location.');
    property.locationId = location.id;
  }

  if (req.body.status) {
    const allowed = req.user.role === 'admin' ? ['draft', 'pending_review', 'published', 'archived'] : ['draft', 'pending_review'];
    if (!allowed.includes(req.body.status)) throw new ApiError(403, 'You cannot set this listing status.');
    property.status = req.body.status;
    if (property.status === 'published' && !property.publishedAt) property.publishedAt = new Date();
  }

  if (req.body.agentId !== undefined && req.user.role === 'admin') {
    property.agentId = req.body.agentId ? Number(req.body.agentId) : null;
  }

  await property.save();

  if (Number(property.price) !== previousPrice) {
    await PropertyPriceHistory.create({
      propertyId: property.id,
      oldPrice: previousPrice,
      newPrice: Number(property.price),
      changedById: req.user.id,
    }).catch(() => {});
    const watchers = await Favorite.findAll({
      where: { propertyId: property.id },
      attributes: ['userId'],
    }).catch(() => []);
    const change = Number(property.price) < previousPrice ? 'decreased' : 'increased';
    watchers.forEach((favorite) => {
      createNotification({
        userId: favorite.userId,
        title: 'Price change on a saved property',
        body: `${property.title} ${change} from RWF ${previousPrice.toLocaleString('en-US')} to RWF ${Number(
          property.price
        ).toLocaleString('en-US')}.`,
        type: 'info',
        link: `/properties/${property.slug}`,
      }).catch(() => {});
    });
  }

  if (req.body.images !== undefined || req.body.amenityIds !== undefined) {
    const transaction = await sequelize.transaction();
    try {
      if (req.body.images !== undefined) await applyImages(property.id, req.body.images, transaction);
      if (req.body.amenityIds !== undefined) await applyAmenities(property, req.body.amenityIds, transaction);
      await transaction.commit();
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  if (property.status === 'pending_review') {
    notifyAdmins({
      title: 'Listing submitted for review',
      body: `${property.title} is awaiting publication review.`,
      link: '/dashboard/admin/properties',
    });
  }

  const updated = await Property.findByPk(property.id, { include: detailIncludes() });
  res.json({ success: true, data: { property: serializeProperty(updated) } });
});

export const archiveProperty = asyncHandler(async (req, res) => {
  const property = await Property.findByPk(req.params.id);
  if (!property) throw new ApiError(404, 'Listing not found.');
  assertCanManage(property, req.user);
  property.status = 'archived';
  await property.save();
  res.json({ success: true, message: 'Listing archived.' });
});

export const getPerformance = asyncHandler(async (req, res) => {
  const property = await Property.findByPk(req.params.id, {
    attributes: ['id', 'title', 'slug', 'viewCount', 'status', 'verificationStatus', 'createdAt'],
  });
  if (!property) throw new ApiError(404, 'Listing not found.');
  assertCanManage(property, req.user);

  const [favorites, inquiries, appointments, unreadInquiries] = await Promise.all([
    Favorite.count({ where: { propertyId: property.id } }),
    Inquiry.count({ where: { propertyId: property.id } }),
    ViewingAppointment.count({ where: { propertyId: property.id } }),
    Inquiry.count({ where: { propertyId: property.id, status: 'new' } }),
  ]);

  res.json({
    success: true,
    data: { property, metrics: { favorites, inquiries, appointments, unreadInquiries } },
  });
});



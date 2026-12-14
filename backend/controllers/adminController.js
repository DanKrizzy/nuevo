import { Op } from 'sequelize';
import {
  User,
  Property,
  Inquiry,
  ViewingAppointment,
  VerificationRequest,
  Testimonial,
  SiteSetting,
  Location,
  Category,
} from '../models/index.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { listIncludes, serializeProperty } from '../services/propertyService.js';
import { notifyUser } from '../services/notificationService.js';

const ROLES = ['buyer', 'owner', 'agent', 'admin'];

export const getStats = asyncHandler(async (_req, res) => {
  const [
    users,
    agentsPending,
    properties,
    published,
    pendingReview,
    verificationPending,
    inquiries,
    newInquiries,
    appointments,
    pendingAppointments,
    locations,
    categories,
  ] = await Promise.all([
    User.count(),
    User.count({ where: { role: 'agent', agentStatus: 'pending' } }),
    Property.count(),
    Property.count({ where: { status: 'published' } }),
    Property.count({ where: { status: 'pending_review' } }),
    VerificationRequest.count({ where: { status: 'pending' } }),
    Inquiry.count(),
    Inquiry.count({ where: { status: 'new' } }),
    ViewingAppointment.count(),
    ViewingAppointment.count({ where: { status: 'pending' } }),
    Location.count(),
    Category.count(),
  ]);

  const recentProperties = await Property.findAll({
    include: [
      { model: User, as: 'owner', attributes: ['id', 'firstName', 'lastName', 'email'] },
      { model: Location, as: 'location', attributes: ['id', 'name'] },
    ],
    order: [['createdAt', 'DESC']],
    limit: 6,
  });

  const recentInquiries = await Inquiry.findAll({
    include: [{ model: Property, as: 'property', attributes: ['id', 'title', 'slug'] }],
    order: [['createdAt', 'DESC']],
    limit: 6,
  });

  res.json({
    success: true,
    data: {
      counts: {
        users,
        agentsPending,
        properties,
        published,
        pendingReview,
        verificationPending,
        inquiries,
        newInquiries,
        appointments,
        pendingAppointments,
        locations,
        categories,
      },
      recentProperties: recentProperties.map(serializeProperty),
      recentInquiries,
    },
  });
});

export const listUsers = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
  const where = {};
  if (req.query.role) where.role = req.query.role;
  if (req.query.agentStatus) where.agentStatus = req.query.agentStatus;
  if (req.query.q) {
    where[Op.or] = [
      { firstName: { [Op.like]: `%${req.query.q}%` } },
      { lastName: { [Op.like]: `%${req.query.q}%` } },
      { email: { [Op.like]: `%${req.query.q}%` } },
    ];
  }

  const { rows, count } = await User.findAndCountAll({
    where,
    order: [['createdAt', 'DESC']],
    limit,
    offset: (page - 1) * limit,
  });

  res.json({
    success: true,
    data: { users: rows },
    meta: { page, limit, total: count, totalPages: Math.max(1, Math.ceil(count / limit)) },
  });
});

export const updateUser = asyncHandler(async (req, res) => {
  const user = await User.findByPk(req.params.id);
  if (!user) throw new ApiError(404, 'User not found.');

  if (req.body.role !== undefined) {
    if (!ROLES.includes(req.body.role)) throw new ApiError(422, 'Invalid role.');
    if (user.id === req.user.id && req.body.role !== 'admin') {
      throw new ApiError(422, 'You cannot remove your own administrator role.');
    }
    user.role = req.body.role;
    if (user.role === 'agent' && user.agentStatus === 'pending' && req.body.agentStatus === undefined) {
      user.agentStatus = 'approved';
    }
  }
  if (req.body.agentStatus !== undefined) {
    if (!['pending', 'approved', 'rejected'].includes(req.body.agentStatus)) {
      throw new ApiError(422, 'Invalid agent status.');
    }
    user.agentStatus = req.body.agentStatus;
  }
  if (req.body.isActive !== undefined) {
    if (user.id === req.user.id && req.body.isActive === false) {
      throw new ApiError(422, 'You cannot deactivate your own account.');
    }
    user.isActive = Boolean(req.body.isActive);
  }
  await user.save();

  notifyUser({
    userId: user.id,
    title: 'Account updated',
    body: 'An administrator updated your account settings.',
    type: 'system',
    link: '/dashboard/settings',
  });

  res.json({ success: true, data: { user } });
});

export const listProperties = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
  const where = {};
  if (req.query.status) where.status = req.query.status;
  if (req.query.verificationStatus) where.verificationStatus = req.query.verificationStatus;
  if (req.query.q) {
    where[Op.or] = [
      { title: { [Op.like]: `%${req.query.q}%` } },
      { address: { [Op.like]: `%${req.query.q}%` } },
    ];
  }

  const { rows, count } = await Property.findAndCountAll({
    where,
    include: listIncludes(),
    order: [['createdAt', 'DESC']],
    limit,
    offset: (page - 1) * limit,
    distinct: true,
  });

  res.json({
    success: true,
    data: { properties: rows.map(serializeProperty) },
    meta: { page, limit, total: count, totalPages: Math.max(1, Math.ceil(count / limit)) },
  });
});

export const updateProperty = asyncHandler(async (req, res) => {
  const property = await Property.findByPk(req.params.id);
  if (!property) throw new ApiError(404, 'Listing not found.');

  if (req.body.status !== undefined) {
    if (!['draft', 'pending_review', 'published', 'archived'].includes(req.body.status)) {
      throw new ApiError(422, 'Invalid listing status.');
    }
    property.status = req.body.status;
    if (property.status === 'published' && !property.publishedAt) property.publishedAt = new Date();
  }

  for (const flag of ['isFeatured', 'isLuxury', 'isAffordable', 'isNewDevelopment']) {
    if (req.body[flag] !== undefined) property[flag] = Boolean(req.body[flag]);
  }

  await property.save();

  notifyUser({
    userId: property.agentId || property.ownerId,
    title: 'Listing updated by Urugo',
    body: `“${property.title}” is now ${property.status.replace('_', ' ')}.`,
    type: 'system',
    link: `/properties/${property.slug}`,
  });

  res.json({ success: true, data: { property } });
});

export const listTestimonials = asyncHandler(async (_req, res) => {
  const testimonials = await Testimonial.findAll({ order: [['createdAt', 'DESC']] });
  res.json({ success: true, data: { testimonials } });
});

export const createTestimonial = asyncHandler(async (req, res) => {
  const name = String(req.body.name || '').trim();
  const quote = String(req.body.quote || '').trim();
  if (name.length < 2) throw new ApiError(422, 'Enter the person\u2019s name.');
  if (quote.length < 20) throw new ApiError(422, 'The testimonial must be at least 20 characters.');

  const testimonial = await Testimonial.create({
    name: name.slice(0, 160),
    role: req.body.role ? String(req.body.role).trim().slice(0, 120) : null,
    quote: quote.slice(0, 2000),
    isApproved: Boolean(req.body.isApproved),
    userId: req.body.userId ? Number(req.body.userId) : null,
  });

  res.status(201).json({ success: true, data: { testimonial } });
});

export const updateTestimonial = asyncHandler(async (req, res) => {
  const testimonial = await Testimonial.findByPk(req.params.id);
  if (!testimonial) throw new ApiError(404, 'Testimonial not found.');
  for (const field of ['name', 'role', 'quote']) {
    if (req.body[field] !== undefined) testimonial[field] = String(req.body[field]).trim();
  }
  if (req.body.isApproved !== undefined) testimonial.isApproved = Boolean(req.body.isApproved);
  await testimonial.save();
  res.json({ success: true, data: { testimonial } });
});

export const deleteTestimonial = asyncHandler(async (req, res) => {
  const testimonial = await Testimonial.findByPk(req.params.id);
  if (!testimonial) throw new ApiError(404, 'Testimonial not found.');
  await testimonial.destroy();
  res.json({ success: true, message: 'Testimonial removed.' });
});

export const listSettings = asyncHandler(async (_req, res) => {
  const settings = await SiteSetting.findAll({ order: [['key', 'ASC']] });
  res.json({ success: true, data: { settings } });
});

export const updateSettings = asyncHandler(async (req, res) => {
  const updates = Array.isArray(req.body.settings) ? req.body.settings : [];
  if (updates.length === 0) throw new ApiError(422, 'No settings provided.');

  for (const item of updates) {
    if (!item.key || typeof item.key !== 'string') continue;
    const [setting] = await SiteSetting.findOrCreate({
      where: { key: item.key.slice(0, 120) },
      defaults: { value: '', isPublic: true },
    });
    if (item.value !== undefined) setting.value = String(item.value);
    if (item.isPublic !== undefined) setting.isPublic = Boolean(item.isPublic);
    if (item.label !== undefined) setting.label = String(item.label);
    await setting.save();
  }

  const settings = await SiteSetting.findAll({ order: [['key', 'ASC']] });
  res.json({ success: true, data: { settings } });
});

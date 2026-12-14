import { Op, fn, col } from 'sequelize';
import {
  User,
  Property,
  AgentReview,
  FavoriteAgent,
  Inquiry,
  ViewingAppointment,
  Report,
  SubscriptionPlan,
  AgentSubscription,
} from '../models/index.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { listIncludes, serializeProperty } from '../services/propertyService.js';

const PUBLIC_AGENT_FIELDS = [
  'id',
  'firstName',
  'lastName',
  'company',
  'bio',
  'avatarUrl',
  'licenseNumber',
  'createdAt',
];

const reviewStatsByAgent = async (agentIds) => {
  if (!agentIds.length) return new Map();
  const rows = await AgentReview.findAll({
    where: { agentId: { [Op.in]: agentIds }, status: 'approved' },
    attributes: ['agentId', 'rating', 'verifiedInteraction'],
    raw: true,
  });
  const map = new Map();
  rows.forEach((row) => {
    const entry = map.get(row.agentId) || { count: 0, total: 0, verified: 0 };
    entry.count += 1;
    entry.total += Number(row.rating);
    if (row.verifiedInteraction) entry.verified += 1;
    map.set(row.agentId, entry);
  });
  return new Map(
    [...map.entries()].map(([agentId, entry]) => [
      agentId,
      {
        reviewCount: entry.count,
        averageRating: Number((entry.total / entry.count).toFixed(1)),
        verifiedInteractions: entry.verified,
      },
    ])
  );
};

const listingCounts = async (agentIds) => {
  if (!agentIds.length) return new Map();
  const rows = await Property.findAll({
    where: { agentId: { [Op.in]: agentIds }, status: 'published' },
    attributes: ['agentId', [fn('COUNT', col('id')), 'count']],
    group: ['agentId'],
    raw: true,
  });
  return new Map(rows.map((row) => [row.agentId, Number(row.count)]));
};

export const listAgents = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(24, Math.max(1, Number(req.query.limit) || 12));
  const where = { role: 'agent', agentStatus: 'approved', isActive: true };
  if (req.query.q) {
    const term = String(req.query.q).trim().slice(0, 120);
    where[Op.or] = [
      { firstName: { [Op.like]: `%${term}%` } },
      { lastName: { [Op.like]: `%${term}%` } },
      { company: { [Op.like]: `%${term}%` } },
    ];
  }
  const { count, rows } = await User.findAndCountAll({
    where,
    attributes: PUBLIC_AGENT_FIELDS,
    order: [['createdAt', 'ASC']],
    limit,
    offset: (page - 1) * limit,
    distinct: true,
  });
  const ids = rows.map((row) => row.id);
  const [stats, listings] = await Promise.all([reviewStatsByAgent(ids), listingCounts(ids)]);
  const agents = rows.map((row) => ({
    ...row.toJSON(),
    reviewStats: stats.get(row.id) || { reviewCount: 0, averageRating: null, verifiedInteractions: 0 },
    publishedListings: listings.get(row.id) || 0,
  }));
  res.json({
    success: true,
    data: {
      agents,
      pagination: { page, limit, total: count, totalPages: Math.max(1, Math.ceil(count / limit)) },
      note: 'Ratings reflect approved reviews submitted by Urugo accounts. They are not an endorsement or guarantee.',
    },
  });
});

export const getAgent = asyncHandler(async (req, res) => {
  const agent = await User.findOne({
    where: { id: Number(req.params.id), role: 'agent', agentStatus: 'approved', isActive: true },
    attributes: PUBLIC_AGENT_FIELDS,
  });
  if (!agent) throw new ApiError(404, 'Agent profile not found.');

  const [reviewRows, properties, stats, isFavorite] = await Promise.all([
    AgentReview.findAll({
      where: { agentId: agent.id, status: 'approved' },
      include: [
        { model: User, as: 'author', attributes: ['id', 'firstName', 'lastName', 'avatarUrl'] },
        { model: Property, as: 'property', attributes: ['id', 'title', 'slug'] },
      ],
      order: [['createdAt', 'DESC']],
      limit: 30,
    }),
    Property.findAll({
      where: { agentId: agent.id, status: 'published' },
      include: listIncludes(),
      order: [['isFeatured', 'DESC'], ['publishedAt', 'DESC']],
      limit: 12,
    }),
    reviewStatsByAgent([agent.id]),
    req.user
      ? FavoriteAgent.findOne({ where: { userId: req.user.id, agentId: agent.id } })
      : Promise.resolve(null),
  ]);

  res.json({
    success: true,
    data: {
      agent: {
        ...agent.toJSON(),
        reviewStats: stats.get(agent.id) || { reviewCount: 0, averageRating: null, verifiedInteractions: 0 },
        publishedListings: properties.length,
      },
      properties: properties.map(serializeProperty),
      reviews: reviewRows,
      isFavorite: Boolean(isFavorite),
      note: 'Agent details and reviews are supplied by users and Urugo records. Verify licensing independently.',
    },
  });
});

export const createReview = asyncHandler(async (req, res) => {
  const agentId = Number(req.params.id);
  const rating = Number(req.body.rating);
  const body = String(req.body.body || '').trim();
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    throw new ApiError(422, 'Choose a rating from 1 to 5.');
  }
  if (body.length < 10) throw new ApiError(422, 'Write at least 10 characters about your experience.');
  if (agentId === req.user.id) throw new ApiError(422, 'You cannot review your own profile.');
  const agent = await User.findOne({
    where: { id: agentId, role: 'agent', agentStatus: 'approved', isActive: true },
    attributes: ['id'],
  });
  if (!agent) throw new ApiError(404, 'Agent profile not found.');
  const existing = await AgentReview.findOne({ where: { agentId, userId: req.user.id } });
  if (existing) throw new ApiError(409, 'You have already reviewed this agent.');

  const [inquiries, appointments] = await Promise.all([
    Inquiry.count({ where: { userId: req.user.id, agentId } }),
    ViewingAppointment.count({ where: { userId: req.user.id, agentId } }),
  ]);

  const review = await AgentReview.create({
    agentId,
    userId: req.user.id,
    propertyId: req.body.propertyId || null,
    rating,
    title: req.body.title ? String(req.body.title).trim().slice(0, 160) : null,
    body: body.slice(0, 4000),
    verifiedInteraction: inquiries + appointments > 0,
    status: 'pending',
  });
  res.status(201).json({
    success: true,
    message: 'Review submitted for moderation. It will appear after approval.',
    data: { review },
  });
});

export const listFavoriteAgents = asyncHandler(async (req, res) => {
  const rows = await FavoriteAgent.findAll({
    where: { userId: req.user.id },
    include: [
      {
        model: User,
        as: 'agent',
        attributes: PUBLIC_AGENT_FIELDS,
        where: { agentStatus: 'approved', isActive: true },
      },
    ],
    order: [['createdAt', 'DESC']],
  });
  res.json({ success: true, data: { agents: rows } });
});

export const toggleFavoriteAgent = asyncHandler(async (req, res) => {
  const agentId = Number(req.params.id);
  const agent = await User.findOne({
    where: { id: agentId, role: 'agent', agentStatus: 'approved', isActive: true },
    attributes: ['id'],
  });
  if (!agent) throw new ApiError(404, 'Agent profile not found.');
  const existing = await FavoriteAgent.findOne({ where: { userId: req.user.id, agentId } });
  if (existing) {
    await existing.destroy();
    return res.json({ success: true, data: { favorited: false }, message: 'Removed from favourite agents.' });
  }
  await FavoriteAgent.create({ userId: req.user.id, agentId });
  return res.status(201).json({ success: true, data: { favorited: true }, message: 'Saved to favourite agents.' });
});

export const createReport = asyncHandler(async (req, res) => {
  const targetType = String(req.body.targetType || '').trim();
  const targetId = Number(req.body.targetId);
  const reason = String(req.body.reason || '').trim();
  if (!['listing', 'user', 'review'].includes(targetType)) {
    throw new ApiError(422, 'Choose listing, user or review as the report type.');
  }
  if (!targetId) throw new ApiError(422, 'A target is required.');
  if (!reason) throw new ApiError(422, 'Tell us what is wrong.');
  const report = await Report.create({
    reporterId: req.user?.id || null,
    targetType,
    targetId,
    reason: reason.slice(0, 120),
    details: req.body.details ? String(req.body.details).trim().slice(0, 3000) : null,
  });
  res.status(201).json({
    success: true,
    message: 'Report received. Our moderation team will review it.',
    data: { report },
  });
});

export const adminListReports = asyncHandler(async (req, res) => {
  const where = {};
  if (req.query.status) where.status = String(req.query.status);
  const reports = await Report.findAll({
    where,
    include: [{ model: User, as: 'reporter', attributes: ['id', 'firstName', 'lastName', 'email'] }],
    order: [['createdAt', 'DESC']],
    limit: 100,
  });
  res.json({ success: true, data: { reports } });
});

export const adminUpdateReport = asyncHandler(async (req, res) => {
  const report = await Report.findByPk(Number(req.params.id));
  if (!report) throw new ApiError(404, 'Report not found.');
  if (req.body.status && ['open', 'reviewing', 'resolved', 'dismissed'].includes(req.body.status)) {
    report.status = req.body.status;
    if (['resolved', 'dismissed'].includes(req.body.status)) {
      report.resolvedById = req.user.id;
      report.resolvedAt = new Date();
    }
  }
  if (req.body.adminNote !== undefined) report.adminNote = String(req.body.adminNote).slice(0, 500);
  await report.save();
  res.json({ success: true, data: { report } });
});

export const adminListReviews = asyncHandler(async (req, res) => {
  const where = {};
  if (req.query.status) where.status = String(req.query.status);
  const reviews = await AgentReview.findAll({
    where,
    include: [
      { model: User, as: 'author', attributes: ['id', 'firstName', 'lastName', 'email'] },
      { model: User, as: 'agent', attributes: ['id', 'firstName', 'lastName', 'company'] },
      { model: Property, as: 'property', attributes: ['id', 'title', 'slug'] },
    ],
    order: [['createdAt', 'DESC']],
    limit: 100,
  });
  res.json({ success: true, data: { reviews } });
});

export const adminUpdateReview = asyncHandler(async (req, res) => {
  const review = await AgentReview.findByPk(Number(req.params.id));
  if (!review) throw new ApiError(404, 'Review not found.');
  if (req.body.status && ['pending', 'approved', 'rejected'].includes(req.body.status)) {
    review.status = req.body.status;
  }
  if (req.body.adminNote !== undefined) review.adminNote = String(req.body.adminNote).slice(0, 500);
  await review.save();
  res.json({ success: true, data: { review } });
});

export const listPlans = asyncHandler(async (_req, res) => {
  const plans = await SubscriptionPlan.findAll({
    where: { isActive: true },
    order: [['sortOrder', 'ASC'], ['priceRwf', 'ASC']],
  });
  res.json({
    success: true,
    data: {
      plans,
      paymentsEnabled: false,
      note: 'Payments are not enabled. Joining a plan records interest only; no charge is made.',
    },
  });
});

export const mySubscription = asyncHandler(async (req, res) => {
  const subscriptions = await AgentSubscription.findAll({
    where: { userId: req.user.id },
    include: [{ model: SubscriptionPlan, as: 'plan' }],
    order: [['createdAt', 'DESC']],
  });
  res.json({ success: true, data: { subscriptions } });
});

export const joinPlanWaitlist = asyncHandler(async (req, res) => {
  const plan = await SubscriptionPlan.findByPk(Number(req.params.planId));
  if (!plan || !plan.isActive) throw new ApiError(404, 'Plan not found.');
  if (!['agent', 'owner', 'admin'].includes(req.user.role)) {
    throw new ApiError(403, 'Premium seller tools apply to seller accounts.');
  }
  const existing = await AgentSubscription.findOne({
    where: { userId: req.user.id, planId: plan.id, status: { [Op.in]: ['waitlisted', 'active', 'trialing'] } },
  });
  if (existing) {
    return res.json({ success: true, message: 'You are already on this plan list.', data: { subscription: existing } });
  }
  const subscription = await AgentSubscription.create({
    userId: req.user.id,
    planId: plan.id,
    status: 'waitlisted',
    note: 'Interest recorded from the app. Payments are not enabled.',
  });
  res.status(201).json({
    success: true,
    message: 'Interest recorded. No payment was taken.',
    data: { subscription },
  });
});

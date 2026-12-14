import { Op } from 'sequelize';
import { Property, Location, Category, User } from '../models/index.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { detailIncludes, serializeProperty } from '../services/propertyService.js';
import {
  runSmartSearch,
  recordSearchHistory,
  listSearchHistory,
  clearSearchHistory,
  recordRecentlyViewed,
  listRecentlyViewed,
  getPersonalizedRecommendations,
} from '../services/discoveryService.js';

const sessionFrom = (req) =>
  String(req.body?.sessionId || req.query?.sessionId || req.get('x-session-id') || '')
    .trim()
    .slice(0, 80) || null;

export const smartSearch = asyncHandler(async (req, res) => {
  const query = String(req.body.q || req.query.q || '').trim();
  if (!query) throw new ApiError(422, 'Describe the home you are looking for.');
  const limit = Math.min(24, Math.max(1, Number(req.body.limit || req.query.limit) || 12));
  const page = Math.max(1, Number(req.body.page || req.query.page) || 1);
  const data = await runSmartSearch(query, { limit, page });
  const sessionId = sessionFrom(req);
  if (req.user || sessionId) {
    await recordSearchHistory({
      userId: req.user?.id || null,
      sessionId,
      query,
      parsed: data.parsed,
      resultCount: data.meta.total,
    }).catch(() => {});
  }
  res.json({ success: true, data });
});

export const getSearchHistory = asyncHandler(async (req, res) => {
  const history = await listSearchHistory({
    userId: req.user.id,
    sessionId: sessionFrom(req),
    limit: req.query.limit,
  });
  res.json({ success: true, data: { history } });
});

export const deleteSearchHistory = asyncHandler(async (req, res) => {
  await clearSearchHistory({ userId: req.user.id, sessionId: sessionFrom(req) });
  res.json({ success: true, message: 'Search history cleared.' });
});

export const getRecentlyViewed = asyncHandler(async (req, res) => {
  const recent = await listRecentlyViewed({
    userId: req.user?.id || null,
    sessionId: sessionFrom(req),
    limit: req.query.limit,
  });
  res.json({ success: true, data: { recent } });
});

export const addRecentlyViewed = asyncHandler(async (req, res) => {
  const propertyId = Number(req.body.propertyId);
  if (!propertyId) throw new ApiError(422, 'propertyId is required.');
  const property = await Property.findOne({ where: { id: propertyId, status: 'published' }, attributes: ['id'] });
  if (!property) throw new ApiError(404, 'Published listing not found.');
  const sessionId = sessionFrom(req);
  if (!req.user && !sessionId) {
    return res.status(202).json({ success: true, message: 'Add a session id to keep guest history.' });
  }
  await recordRecentlyViewed({
    userId: req.user?.id || null,
    sessionId,
    propertyId,
  });
  res.status(201).json({ success: true, message: 'Saved to recently viewed.' });
});

export const recommendations = asyncHandler(async (req, res) => {
  const recommendations = await getPersonalizedRecommendations(req.user, req.query.limit);
  res.json({ success: true, data: { recommendations } });
});

export const compareProperties = asyncHandler(async (req, res) => {
  const raw = [req.query.ids, req.body?.ids].filter(Boolean).join(',');
  const ids = [...new Set(raw.split(',').map((value) => Number(value.trim())).filter(Boolean))];
  if (!ids.length) throw new ApiError(422, 'Choose at least one listing to compare.');
  if (ids.length > 4) throw new ApiError(422, 'You can compare up to four listings at a time.');

  const rows = await Property.findAll({
    where: { id: { [Op.in]: ids }, status: 'published' },
    include: detailIncludes(),
  });
  const properties = rows.map(serializeProperty);
  const sortable = [...properties].sort((a, b) => a.price - b.price);
  res.json({
    success: true,
    data: {
      properties,
      summary: {
        count: properties.length,
        lowestPrice: sortable[0]?.price ?? null,
        highestPrice: sortable[sortable.length - 1]?.price ?? null,
        currency: 'RWF',
      },
      note: 'Comparison uses published listing data supplied by the advertiser. Verify details independently.',
    },
  });
});

export const getAgentOptions = asyncHandler(async (_req, res) => {
  const [locations, categories] = await Promise.all([
    Location.findAll({ attributes: ['id', 'name', 'slug', 'district'], order: [['name', 'ASC']] }),
    Category.findAll({ attributes: ['id', 'name', 'slug'], order: [['name', 'ASC']] }),
  ]);
  res.json({ success: true, data: { locations, categories } });
});

export const getFeaturedAgents = asyncHandler(async (_req, res) => {
  const agents = await User.findAll({
    where: { role: 'agent', agentStatus: 'approved', isActive: true },
    attributes: ['id', 'firstName', 'lastName', 'company', 'bio', 'avatarUrl', 'licenseNumber'],
    limit: 8,
    order: [['createdAt', 'ASC']],
  });
  res.json({ success: true, data: { agents } });
});

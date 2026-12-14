import { SavedSearch } from '../models/index.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';

export const listSavedSearches = asyncHandler(async (req, res) => {
  const searches = await SavedSearch.findAll({
    where: { userId: req.user.id },
    order: [['createdAt', 'DESC']],
    limit: 50,
  });
  res.json({ success: true, data: { searches } });
});

export const createSavedSearch = asyncHandler(async (req, res) => {
  const name = String(req.body.name || '').trim();
  if (!name) throw new ApiError(422, 'Give this search a name.');
  const query = req.body.query && typeof req.body.query === 'object' ? req.body.query : {};

  const search = await SavedSearch.create({
    userId: req.user.id,
    name: name.slice(0, 160),
    query,
    notificationsEnabled: Boolean(req.body.notificationsEnabled),
  });
  res.status(201).json({ success: true, data: { search } });
});

export const deleteSavedSearch = asyncHandler(async (req, res) => {
  const search = await SavedSearch.findOne({ where: { id: req.params.id, userId: req.user.id } });
  if (!search) throw new ApiError(404, 'Saved search not found.');
  await search.destroy();
  res.json({ success: true, message: 'Saved search removed.' });
});

import { Favorite, Property } from '../models/index.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { listIncludes, serializeProperty } from '../services/propertyService.js';

export const listFavorites = asyncHandler(async (req, res) => {
  const favorites = await Favorite.findAll({
    where: { userId: req.user.id },
    include: [
      {
        model: Property,
        as: 'property',
        include: listIncludes(),
      },
    ],
    order: [['createdAt', 'DESC']],
  });

  const properties = favorites
    .map((favorite) => favorite.property)
    .filter((property) => property && property.status === 'published')
    .map(serializeProperty);

  res.json({ success: true, data: { properties } });
});

export const listFavoriteIds = asyncHandler(async (req, res) => {
  const favorites = await Favorite.findAll({
    where: { userId: req.user.id },
    attributes: ['propertyId'],
  });
  res.json({ success: true, data: { propertyIds: favorites.map((favorite) => favorite.propertyId) } });
});

export const toggleFavorite = asyncHandler(async (req, res) => {
  const propertyId = Number(req.body.propertyId);
  if (!Number.isInteger(propertyId)) throw new ApiError(422, 'A valid property is required.');

  const property = await Property.findByPk(propertyId, { attributes: ['id'] });
  if (!property) throw new ApiError(404, 'Listing not found.');

  const existing = await Favorite.findOne({ where: { userId: req.user.id, propertyId } });
  if (existing) {
    await existing.destroy();
    return res.json({ success: true, data: { favorited: false } });
  }

  await Favorite.create({ userId: req.user.id, propertyId });
  return res.status(201).json({ success: true, data: { favorited: true } });
});

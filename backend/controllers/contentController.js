import { Location, Category, Amenity, Testimonial, SiteSetting } from '../models/index.js';
import asyncHandler from '../utils/asyncHandler.js';

export const getMeta = asyncHandler(async (_req, res) => {
  const [locations, categories, amenities] = await Promise.all([
    Location.findAll({
      attributes: ['id', 'name', 'slug', 'district', 'city', 'imageUrl', 'imageCredit', 'latitude', 'longitude', 'isFeatured'],
      order: [['name', 'ASC']],
    }),
    Category.findAll({ attributes: ['id', 'name', 'slug', 'icon', 'imageUrl', 'description'], order: [['name', 'ASC']] }),
    Amenity.findAll({ attributes: ['id', 'name', 'slug', 'icon'], order: [['name', 'ASC']] }),
  ]);

  res.json({ success: true, data: { locations, categories, amenities } });
});

export const getTestimonials = asyncHandler(async (_req, res) => {
  const testimonials = await Testimonial.findAll({
    where: { isApproved: true },
    attributes: ['id', 'name', 'role', 'quote', 'createdAt'],
    order: [['createdAt', 'DESC']],
    limit: 12,
  });
  res.json({ success: true, data: { testimonials } });
});

export const getPublicSettings = asyncHandler(async (_req, res) => {
  const settings = await SiteSetting.findAll({
    where: { isPublic: true },
    attributes: ['key', 'value', 'label'],
    order: [['key', 'ASC']],
  });
  res.json({
    success: true,
    data: {
      settings: Object.fromEntries(settings.map((setting) => [setting.key, setting.value])),
    },
  });
});

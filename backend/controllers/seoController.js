import asyncHandler from '../utils/asyncHandler.js';
import { getPropertySeo, buildSitemap, buildRobots } from '../services/seoService.js';

export const propertyMetadata = asyncHandler(async (req, res) => {
  const data = await getPropertySeo(req.params.slugOrId);
  if (!data) {
    return res.status(404).json({ success: false, message: 'Published property not found.' });
  }
  res.json({ success: true, data });
});

export const sitemap = asyncHandler(async (_req, res) => {
  const xml = await buildSitemap();
  res.type('application/xml').send(xml);
});

export const robots = (_req, res) => {
  res.type('text/plain').send(buildRobots());
};

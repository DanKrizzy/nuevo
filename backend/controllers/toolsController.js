import asyncHandler from '../utils/asyncHandler.js';
import { calculateInvestment } from '../services/investmentService.js';
import { getPropertyNeighborhood, getLocationNeighborhood } from '../services/neighborhoodService.js';

export const investmentEstimate = asyncHandler(async (req, res) => {
  const data = calculateInvestment(req.method === 'GET' ? req.query : req.body);
  res.json({ success: true, data });
});

export const propertyNeighborhood = asyncHandler(async (req, res) => {
  const data = await getPropertyNeighborhood(req.params.slugOrId, { radius: req.query.radius });
  if (!data) {
    return res.status(404).json({ success: false, message: 'Property not found.' });
  }
  res.json({ success: true, data });
});

export const locationNeighborhood = asyncHandler(async (req, res) => {
  const data = await getLocationNeighborhood(req.params.slug, { radius: req.query.radius });
  if (!data) {
    return res.status(404).json({ success: false, message: 'Area not found.' });
  }
  res.json({ success: true, data });
});

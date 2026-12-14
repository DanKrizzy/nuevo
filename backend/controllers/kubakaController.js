import asyncHandler from '../utils/asyncHandler.js';
import { assessLand } from '../services/kubakaService.js';

export const assess = asyncHandler(async (req, res) => {
  const result = assessLand(req.body || {});
  res.json({ success: true, data: result });
});

import { Router } from 'express';
import { protect, optionalAuth } from '../middleware/auth.js';
import * as discovery from '../controllers/discoveryController.js';

const router = Router();

router.post('/smart-search', optionalAuth, discovery.smartSearch);
router.get('/smart-search', optionalAuth, discovery.smartSearch);
router.get('/recommendations', optionalAuth, discovery.recommendations);
router.get('/recently-viewed', optionalAuth, discovery.getRecentlyViewed);
router.post('/recently-viewed', optionalAuth, discovery.addRecentlyViewed);
router.get('/compare', optionalAuth, discovery.compareProperties);
router.get('/history', protect, discovery.getSearchHistory);
router.delete('/history', protect, discovery.deleteSearchHistory);

export default router;

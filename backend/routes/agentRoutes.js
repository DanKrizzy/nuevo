import { Router } from 'express';
import { protect, optionalAuth } from '../middleware/auth.js';
import * as agents from '../controllers/agentController.js';

const router = Router();

router.get('/', agents.listAgents);
router.get('/favorites', protect, agents.listFavoriteAgents);
router.get('/:id', optionalAuth, agents.getAgent);
router.post('/:id/reviews', protect, agents.createReview);
router.post('/:id/favorite', protect, agents.toggleFavoriteAgent);

export default router;

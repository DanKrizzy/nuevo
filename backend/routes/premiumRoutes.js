import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import * as agents from '../controllers/agentController.js';

const router = Router();

router.get('/plans', agents.listPlans);
router.get('/subscriptions/me', protect, agents.mySubscription);
router.post('/plans/:planId/join', protect, agents.joinPlanWaitlist);

export default router;

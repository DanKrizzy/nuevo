import { Router } from 'express';
import { optionalAuth } from '../middleware/auth.js';
import * as agents from '../controllers/agentController.js';

const router = Router();

router.post('/', optionalAuth, agents.createReport);

export default router;

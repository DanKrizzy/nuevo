import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import * as assistant from '../controllers/assistantController.js';
import { optionalAuth } from '../middleware/auth.js';

const router = Router();

const chatLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 30,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many assistant requests. Please wait a moment and try again.',
  },
});

router.post('/chat', chatLimiter, optionalAuth, assistant.chat);

export default router;

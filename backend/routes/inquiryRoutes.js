import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import * as inquiries from '../controllers/inquiryController.js';
import { optionalAuth, protect, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();

const formLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 25,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many messages sent. Please try again later.' },
});

router.post(
  '/',
  formLimiter,
  optionalAuth,
  validate({
    name: { required: true, minLength: 2, maxLength: 160 },
    email: { required: true, type: 'email' },
    phone: { type: 'phone' },
    message: { required: true, minLength: 10, maxLength: 4000 },
    type: { enum: ['inquiry', 'viewing', 'investment', 'contact'] },
  }),
  inquiries.createInquiry
);
router.get('/mine', protect, inquiries.myInquiries);
router.get('/received', protect, authorize('owner', 'agent', 'admin'), inquiries.receivedInquiries);
router.patch('/:id/status', protect, authorize('owner', 'agent', 'admin'), inquiries.updateInquiryStatus);

export default router;

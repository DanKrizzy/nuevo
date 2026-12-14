import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import * as auth from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many attempts. Please try again later.' },
});

const registerRules = {
  firstName: { required: true, minLength: 2, maxLength: 80 },
  lastName: { required: true, minLength: 2, maxLength: 80 },
  email: { required: true, type: 'email' },
  phone: { type: 'phone' },
  password: { required: true, minLength: 8, maxLength: 100 },
  role: { enum: ['buyer', 'owner', 'agent'] },
};

const loginRules = {
  email: { required: true, type: 'email' },
  password: { required: true },
};

router.post('/register', authLimiter, validate(registerRules), auth.register);
router.post('/login', authLimiter, validate(loginRules), auth.login);
router.get('/me', protect, auth.me);
router.patch('/me', protect, auth.updateMe);
router.delete('/me', protect, auth.deleteMe);
router.patch(
  '/password',
  protect,
  validate({
    currentPassword: { required: true },
    newPassword: { required: true, minLength: 8, maxLength: 100 },
  }),
  auth.changePassword
);

export default router;

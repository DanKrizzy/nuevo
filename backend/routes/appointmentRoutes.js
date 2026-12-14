import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import * as appointments from '../controllers/appointmentController.js';
import { optionalAuth, protect, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();

const formLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 25,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests. Please try again later.' },
});

router.post(
  '/',
  formLimiter,
  optionalAuth,
  validate({
    propertyId: { required: true, type: 'number' },
    name: { required: true, minLength: 2, maxLength: 160 },
    email: { required: true, type: 'email' },
    phone: { type: 'phone' },
    preferredDate: { required: true, type: 'date' },
    preferredTime: { maxLength: 20 },
    notes: { maxLength: 3000 },
  }),
  appointments.createAppointment
);
router.get('/mine', protect, appointments.myAppointments);
router.get('/received', protect, authorize('owner', 'agent', 'admin'), appointments.receivedAppointments);
router.patch(
  '/:id/status',
  protect,
  authorize('owner', 'agent', 'admin'),
  appointments.updateAppointmentStatus
);

export default router;

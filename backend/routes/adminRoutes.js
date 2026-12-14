import { Router } from 'express';
import * as admin from '../controllers/adminController.js';
import * as moderation from '../controllers/agentController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = Router();

router.use(protect, authorize('admin'));

router.get('/stats', admin.getStats);
router.get('/users', admin.listUsers);
router.patch('/users/:id', admin.updateUser);
router.get('/properties', admin.listProperties);
router.patch('/properties/:id', admin.updateProperty);
router.get('/testimonials', admin.listTestimonials);
router.post('/testimonials', admin.createTestimonial);
router.patch('/testimonials/:id', admin.updateTestimonial);
router.delete('/testimonials/:id', admin.deleteTestimonial);
router.get('/settings', admin.listSettings);
router.put('/settings', admin.updateSettings);
router.get('/reports', moderation.adminListReports);
router.patch('/reports/:id', moderation.adminUpdateReport);
router.get('/reviews', moderation.adminListReviews);
router.patch('/reviews/:id', moderation.adminUpdateReview);

export default router;

import { Router } from 'express';
import * as content from '../controllers/contentController.js';

const router = Router();

router.get('/meta', content.getMeta);
router.get('/testimonials', content.getTestimonials);
router.get('/settings', content.getPublicSettings);

export default router;

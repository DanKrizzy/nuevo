import { Router } from 'express';
import * as seo from '../controllers/seoController.js';

const router = Router();

router.get('/property/:slugOrId', seo.propertyMetadata);
router.get('/sitemap.xml', seo.sitemap);
router.get('/robots.txt', seo.robots);

export default router;

import { Router } from 'express';
import * as properties from '../controllers/propertyController.js';
import { optionalAuth, protect, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();

const createRules = {
  title: { required: true, minLength: 4, maxLength: 200 },
  description: { required: true, minLength: 20, maxLength: 8000 },
  listingType: { required: true, enum: ['sale', 'rent'] },
  price: { required: true, type: 'number', min: 1 },
  categoryId: { required: true, type: 'number' },
  locationId: { required: true, type: 'number' },
  bedrooms: { type: 'number', min: 0 },
  bathrooms: { type: 'number', min: 0 },
};

router.get('/', properties.listProperties);
router.get('/home', properties.getHome);
router.get('/mine', protect, properties.myProperties);
router.get('/:id/similar', properties.getSimilar);
router.get('/:id/performance', protect, properties.getPerformance);
router.get('/:slug', optionalAuth, properties.getProperty);

router.post(
  '/',
  protect,
  authorize('owner', 'agent', 'admin'),
  validate(createRules),
  properties.createProperty
);
router.patch('/:id', protect, properties.updateProperty);
router.delete('/:id', protect, properties.archiveProperty);

export default router;

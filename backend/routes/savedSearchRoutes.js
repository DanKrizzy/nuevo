import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import * as savedSearches from '../controllers/savedSearchController.js';

const router = Router();

router.use(protect);
router.get('/', savedSearches.listSavedSearches);
router.post('/', savedSearches.createSavedSearch);
router.delete('/:id', savedSearches.deleteSavedSearch);

export default router;

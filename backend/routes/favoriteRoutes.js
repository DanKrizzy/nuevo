import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import * as favorites from '../controllers/favoriteController.js';

const router = Router();

router.use(protect);
router.get('/', favorites.listFavorites);
router.get('/ids', favorites.listFavoriteIds);
router.post('/toggle', favorites.toggleFavorite);

export default router;

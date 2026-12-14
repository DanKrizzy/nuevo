import { Router } from 'express';
import * as tools from '../controllers/toolsController.js';

const router = Router();

router.post('/investment', tools.investmentEstimate);
router.get('/investment', tools.investmentEstimate);
router.get('/properties/:slugOrId/neighborhood', tools.propertyNeighborhood);
router.get('/locations/:slug/neighborhood', tools.locationNeighborhood);

export default router;

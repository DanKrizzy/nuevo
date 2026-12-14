import { Router } from 'express';
import { assess } from '../controllers/kubakaController.js';

const router = Router();

router.post('/assess', assess);

export default router;

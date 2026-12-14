import { Router } from 'express';
import authRoutes from './authRoutes.js';
import propertyRoutes from './propertyRoutes.js';
import favoriteRoutes from './favoriteRoutes.js';
import inquiryRoutes from './inquiryRoutes.js';
import appointmentRoutes from './appointmentRoutes.js';
import verificationRoutes from './verificationRoutes.js';
import adminRoutes from './adminRoutes.js';
import uploadRoutes from './uploadRoutes.js';
import contentRoutes from './contentRoutes.js';
import savedSearchRoutes from './savedSearchRoutes.js';
import notificationRoutes from './notificationRoutes.js';
import kubakaRoutes from './kubakaRoutes.js';
import discoveryRoutes from './discoveryRoutes.js';
import agentRoutes from './agentRoutes.js';
import toolsRoutes from './toolsRoutes.js';
import seoRoutes from './seoRoutes.js';
import premiumRoutes from './premiumRoutes.js';
import reportRoutes from './reportRoutes.js';
import assistantRoutes from './assistantRoutes.js';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({ success: true, message: 'Urugo API is running.', timestamp: new Date().toISOString() });
});

router.use('/auth', authRoutes);
router.use('/properties', propertyRoutes);
router.use('/favorites', favoriteRoutes);
router.use('/inquiries', inquiryRoutes);
router.use('/appointments', appointmentRoutes);
router.use('/verification', verificationRoutes);
router.use('/admin', adminRoutes);
router.use('/uploads', uploadRoutes);
router.use('/content', contentRoutes);
router.use('/saved-searches', savedSearchRoutes);
router.use('/notifications', notificationRoutes);
router.use('/kubaka', kubakaRoutes);
router.use('/discover', discoveryRoutes);
router.use('/agents', agentRoutes);
router.use('/tools', toolsRoutes);
router.use('/seo', seoRoutes);
router.use('/premium', premiumRoutes);
router.use('/reports', reportRoutes);
router.use('/assistant', assistantRoutes);

export default router;

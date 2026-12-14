import { Router } from 'express';
import * as verification from '../controllers/verificationController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = Router();

router.use(protect);
router.post('/:propertyId/submit', verification.submitForVerification);
router.get('/mine', verification.myVerificationRequests);
router.get('/property/:propertyId/documents', verification.listPropertyDocuments);
router.get('/property/:propertyId/pending', verification.pendingRequestsForProperty);
router.get('/documents/:id/download', verification.downloadDocument);
router.get('/admin/requests', authorize('admin'), verification.adminListVerification);
router.patch('/admin/requests/:id/review', authorize('admin'), verification.reviewVerification);

export default router;

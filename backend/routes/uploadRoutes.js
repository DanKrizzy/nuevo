import { Router } from 'express';
import * as uploads from '../controllers/uploadController.js';
import { protect, authorize } from '../middleware/auth.js';
import { uploadImages, uploadDocuments } from '../middleware/upload.js';

const router = Router();

router.use(protect);
router.post('/images', authorize('owner', 'agent', 'admin'), uploadImages, uploads.uploadPropertyImages);
router.post('/documents', authorize('owner', 'agent', 'admin'), uploadDocuments, uploads.uploadPropertyDocuments);
router.delete('/images/:id', authorize('owner', 'agent', 'admin'), uploads.deletePropertyImage);
router.delete('/documents/:id', authorize('owner', 'agent', 'admin'), uploads.deletePropertyDocument);

export default router;

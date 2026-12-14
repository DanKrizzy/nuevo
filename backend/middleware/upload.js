import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import multer from 'multer';
import env from '../config/env.js';
import ApiError from '../utils/ApiError.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const uploadRoot = path.resolve(__dirname, '..', env.upload.dirName);
export const imagesDir = path.join(uploadRoot, 'images');
export const documentsDir = path.join(uploadRoot, 'documents');

for (const dir of [imagesDir, documentsDir]) {
  fs.mkdirSync(dir, { recursive: true });
}

const IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif']);
const DOCUMENT_TYPES = new Set([
  'application/pdf',
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]);

const filenameFor = (originalname) => {
  const ext = path.extname(originalname).toLowerCase().slice(0, 10);
  const safeExt = /^\.[a-z0-9]+$/.test(ext) ? ext : '';
  return `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${safeExt}`;
};

const storageFor = (destination) =>
  multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, destination),
    filename: (_req, file, cb) => cb(null, filenameFor(file.originalname)),
  });

const imageUploader = multer({
  storage: storageFor(imagesDir),
  limits: { fileSize: env.upload.maxImageBytes, files: 8 },
  fileFilter: (_req, file, cb) => {
    if (!IMAGE_TYPES.has(file.mimetype)) {
      return cb(new ApiError(422, 'Only JPG, PNG, WebP or AVIF images are allowed.'));
    }
    return cb(null, true);
  },
});

const documentUploader = multer({
  storage: storageFor(documentsDir),
  limits: { fileSize: env.upload.maxDocumentBytes, files: 6 },
  fileFilter: (_req, file, cb) => {
    if (!DOCUMENT_TYPES.has(file.mimetype)) {
      return cb(new ApiError(422, 'Documents must be PDF, Word or image files.'));
    }
    return cb(null, true);
  },
});

export const uploadImages = imageUploader.array('images', 8);
export const uploadDocuments = documentUploader.array('documents', 6);

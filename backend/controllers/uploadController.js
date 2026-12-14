import fs from 'node:fs';
import path from 'node:path';
import { Property, PropertyDocument, PropertyImage } from '../models/index.js';
import env from '../config/env.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';

const publicUrlFor = (filename) => `${env.publicApiUrl}/uploads/images/${filename}`;

export const uploadPropertyImages = asyncHandler(async (req, res) => {
  const files = req.files || [];
  if (files.length === 0) throw new ApiError(422, 'Select at least one image.');
  const images = files.map((file) => ({
    url: publicUrlFor(file.filename),
    filename: file.filename,
    size: file.size,
    mimeType: file.mimetype,
  }));
  res.status(201).json({ success: true, data: { images } });
});

export const uploadPropertyDocuments = asyncHandler(async (req, res) => {
  const files = req.files || [];
  if (files.length === 0) throw new ApiError(422, 'Select at least one document.');

  const propertyId = Number(req.body.propertyId);
  if (!Number.isInteger(propertyId)) throw new ApiError(422, 'A property is required.');

  const property = await Property.findByPk(propertyId);
  if (!property) throw new ApiError(404, 'Listing not found.');
  if (req.user.role !== 'admin' && property.ownerId !== req.user.id && property.agentId !== req.user.id) {
    throw new ApiError(403, 'You cannot upload documents for this listing.');
  }

  const type = ['land_title', 'ownership', 'agent_id', 'other'].includes(req.body.type)
    ? req.body.type
    : 'other';

  const documents = await Promise.all(
    files.map((file) =>
      PropertyDocument.create({
        propertyId: property.id,
        uploadedById: req.user.id,
        type,
        title: path.parse(file.originalname).name.slice(0, 150) || 'Document',
        filePath: path.resolve(file.path),
        mimeType: file.mimetype,
        sizeBytes: file.size,
        isPublic: false,
      })
    )
  );

  res.status(201).json({
    success: true,
    data: {
      documents: documents.map((document) => ({
        id: document.id,
        type: document.type,
        title: document.title,
        sizeBytes: document.sizeBytes,
        createdAt: document.createdAt,
      })),
    },
    message: 'Documents uploaded privately. They are not visible to the public.',
  });
});

export const deletePropertyImage = asyncHandler(async (req, res) => {
  const image = await PropertyImage.findByPk(req.params.id, {
    include: [{ model: Property, as: 'property', attributes: ['id', 'ownerId', 'agentId'] }],
  });
  if (!image) throw new ApiError(404, 'Image not found.');
  const property = image.property;
  const allowed =
    req.user.role === 'admin' || property?.ownerId === req.user.id || property?.agentId === req.user.id;
  if (!allowed) throw new ApiError(403, 'You cannot remove this image.');

  if (image.url?.includes('/uploads/images/')) {
    const filename = image.url.split('/uploads/images/')[1];
    if (filename && !filename.includes('..')) {
      const absolute = path.resolve('uploads/images', filename);
      fs.rm(absolute, { force: true }, () => {});
    }
  }
  await image.destroy();
  res.json({ success: true, message: 'Image removed.' });
});

export const deletePropertyDocument = asyncHandler(async (req, res) => {
  const document = await PropertyDocument.findByPk(req.params.id, {
    include: [{ model: Property, as: 'property', attributes: ['id', 'ownerId', 'agentId'] }],
  });
  if (!document) throw new ApiError(404, 'Document not found.');
  const property = document.property;
  const allowed =
    req.user.role === 'admin' || property?.ownerId === req.user.id || property?.agentId === req.user.id;
  if (!allowed) throw new ApiError(403, 'You cannot remove this document.');

  fs.rm(document.filePath, { force: true }, () => {});
  await document.destroy();
  res.json({ success: true, message: 'Document removed.' });
});

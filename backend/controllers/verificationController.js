import fs from 'node:fs';
import path from 'node:path';
import { Op } from 'sequelize';
import { Property, PropertyDocument, VerificationRequest, User } from '../models/index.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { applyVerificationDecision } from '../services/verificationService.js';
import { notifyAdmins, notifyUser } from '../services/notificationService.js';

const canSubmitFor = (property, user) =>
  user.role === 'admin' || property.ownerId === user.id || property.agentId === user.id;

export const submitForVerification = asyncHandler(async (req, res) => {
  const property = await Property.findByPk(req.params.propertyId);
  if (!property) throw new ApiError(404, 'Listing not found.');
  if (!canSubmitFor(property, req.user)) throw new ApiError(403, 'You cannot submit this listing.');

  const documents = await PropertyDocument.findAll({ where: { propertyId: property.id } });
  if (documents.length === 0) {
    throw new ApiError(422, 'Upload at least one document before requesting verification.');
  }

  const request = await VerificationRequest.create({
    propertyId: property.id,
    submittedById: req.user.id,
    status: 'pending',
    notes: req.body.notes ? String(req.body.notes).trim() : null,
  });

  await PropertyDocument.update(
    { verificationRequestId: request.id },
    { where: { propertyId: property.id } }
  );

  property.verificationStatus = 'pending';
  await property.save();

  notifyAdmins({
    title: 'New verification request',
    body: `${property.title} has submitted ${documents.length} document(s) for review.`,
    link: '/dashboard/admin/verification',
  });

  res.status(201).json({ success: true, data: { request } });
});

export const myVerificationRequests = asyncHandler(async (req, res) => {
  const where = req.user.role === 'admin' ? {} : { submittedById: req.user.id };
  const requests = await VerificationRequest.findAll({
    where,
    include: [
      { model: Property, as: 'property', attributes: ['id', 'title', 'slug', 'verificationStatus'] },
      { model: User, as: 'submitter', attributes: ['id', 'firstName', 'lastName', 'email'] },
    ],
    order: [['createdAt', 'DESC']],
  });
  res.json({ success: true, data: { requests } });
});

export const adminListVerification = asyncHandler(async (req, res) => {
  const where = {};
  if (req.query.status) where.status = req.query.status;
  const requests = await VerificationRequest.findAll({
    where,
    include: [
      { model: Property, as: 'property', attributes: ['id', 'title', 'slug', 'verificationStatus'] },
      { model: User, as: 'submitter', attributes: ['id', 'firstName', 'lastName', 'email'] },
      {
        model: PropertyDocument,
        as: 'documents',
        attributes: ['id', 'type', 'title', 'mimeType', 'sizeBytes', 'createdAt'],
      },
    ],
    order: [['createdAt', 'DESC']],
    limit: 100,
  });
  res.json({ success: true, data: { requests } });
});

export const reviewVerification = asyncHandler(async (req, res) => {
  const request = await VerificationRequest.findByPk(req.params.id, {
    include: [{ model: Property, as: 'property' }],
  });
  if (!request) throw new ApiError(404, 'Verification request not found.');

  await applyVerificationDecision(
    request,
    req.body.decision,
    req.body.notes,
    req.user.id
  );

  const label = req.body.decision.replace('_', ' ');
  notifyUser({
    userId: request.submittedById,
    title: `Verification ${label}`,
    body: `Your verification request for ${request.property?.title || 'a listing'} was updated: ${label}.`,
    type: 'verification',
    link: '/dashboard/agent/properties',
    email: true,
  });

  res.json({ success: true, data: { request } });
});

export const downloadDocument = asyncHandler(async (req, res) => {
  const document = await PropertyDocument.findByPk(req.params.id, {
    include: [{ model: Property, as: 'property' }],
  });
  if (!document) throw new ApiError(404, 'Document not found.');

  const allowed =
    req.user.role === 'admin' ||
    document.uploadedById === req.user.id ||
    document.property?.ownerId === req.user.id ||
    document.property?.agentId === req.user.id;
  if (!allowed) throw new ApiError(403, 'You do not have permission to access this document.');

  const absolute = path.resolve(document.filePath);
  if (!fs.existsSync(absolute)) throw new ApiError(404, 'The stored file could not be found.');

  res.setHeader('Cache-Control', 'private, no-store');
  res.download(absolute, `${document.title.replace(/[^a-z0-9-_]+/gi, '-')}${path.extname(absolute)}`);
});

export const listPropertyDocuments = asyncHandler(async (req, res) => {
  const property = await Property.findByPk(req.params.propertyId);
  if (!property) throw new ApiError(404, 'Listing not found.');
  const allowed = req.user.role === 'admin' || property.ownerId === req.user.id || property.agentId === req.user.id;
  if (!allowed) throw new ApiError(403, 'You cannot view these documents.');

  const documents = await PropertyDocument.findAll({
    where: { propertyId: property.id },
    attributes: ['id', 'type', 'title', 'mimeType', 'sizeBytes', 'verificationRequestId', 'createdAt'],
    order: [['createdAt', 'DESC']],
  });
  res.json({ success: true, data: { documents } });
});

export const pendingRequestsForProperty = asyncHandler(async (req, res) => {
  const property = await Property.findByPk(req.params.propertyId);
  if (!property) throw new ApiError(404, 'Listing not found.');
  const requests = await VerificationRequest.findAll({
    where: { propertyId: property.id, status: { [Op.in]: ['pending', 'additional_documents'] } },
    attributes: ['id', 'status', 'notes', 'createdAt'],
    order: [['createdAt', 'DESC']],
  });
  res.json({ success: true, data: { requests } });
});

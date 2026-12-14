import ApiError from '../utils/ApiError.js';
import { VERIFICATION_DECISIONS } from '../models/VerificationRequest.js';

export const applyVerificationDecision = async (request, decision, reviewNotes, reviewerId) => {
  if (!VERIFICATION_DECISIONS.includes(decision)) {
    throw new ApiError(422, 'Verification decision is invalid.');
  }
  request.status = decision;
  request.decisionNotes = reviewNotes || null;
  request.reviewerId = reviewerId;
  request.reviewedAt = new Date();
  await request.save();

  const property = await request.getProperty();
  if (property) {
    property.verificationStatus = decision;
    await property.save();
  }
  return request;
};

export const verificationLabel = (status) =>
  ({
    pending: 'Pending verification',
    verified: 'Verified documents',
    rejected: 'Verification rejected',
    additional_documents: 'Additional documents required',
  })[status] || 'Pending verification';

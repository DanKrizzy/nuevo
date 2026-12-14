import jwt from 'jsonwebtoken';
import env from '../config/env.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { User } from '../models/index.js';

const extractToken = (req) => {
  const header = req.headers.authorization || '';
  if (header.startsWith('Bearer ')) return header.slice(7).trim();
  return null;
};

const resolveUser = async (token) => {
  const payload = jwt.verify(token, env.jwt.secret);
  const user = await User.findByPk(payload.sub, {
    attributes: [
      'id',
      'firstName',
      'lastName',
      'email',
      'phone',
      'role',
      'agentStatus',
      'company',
      'licenseNumber',
      'bio',
      'avatarUrl',
      'locale',
      'notificationPreferences',
      'marketingConsent',
      'isActive',
      'deletedAt',
    ],
  });
  if (!user) throw new ApiError(401, 'Account no longer exists.');
  if (!user.isActive || user.deletedAt) throw new ApiError(403, 'This account has been deactivated.');
  return user;
};

export const protect = asyncHandler(async (req, _res, next) => {
  const token = extractToken(req);
  if (!token) throw new ApiError(401, 'Sign in to continue.');
  try {
    req.user = await resolveUser(token);
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(401, 'Your session is invalid or has expired.');
  }
  next();
});

export const optionalAuth = asyncHandler(async (req, _res, next) => {
  const token = extractToken(req);
  if (!token) return next();
  try {
    req.user = await resolveUser(token);
  } catch {
    req.user = null;
  }
  return next();
});

export const authorize = (...roles) => (req, _res, next) => {
  if (!req.user) return next(new ApiError(401, 'Sign in to continue.'));
  if (!roles.includes(req.user.role)) {
    return next(new ApiError(403, 'You do not have permission to perform this action.'));
  }
  return next();
};

export const approvedAgentOrOwner = (req, _res, next) => {
  if (req.user.role === 'agent' && req.user.agentStatus !== 'approved') {
    return next(new ApiError(403, 'Your agent account is awaiting approval before you can publish listings.'));
  }
  return next();
};

import bcrypt from 'bcryptjs';
import { User } from '../models/index.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { signToken } from '../services/tokenService.js';
import { notifyAdmins } from '../services/notificationService.js';

const ALLOWED_REGISTRATION_ROLES = ['buyer', 'owner', 'agent'];

const publicUser = (user) => {
  const data = user.toJSON ? user.toJSON() : { ...user };
  delete data.passwordHash;
  return data;
};

export const register = asyncHandler(async (req, res) => {
  const { firstName, lastName, email, phone, password, role = 'buyer', company, licenseNumber } = req.body;

  if (!ALLOWED_REGISTRATION_ROLES.includes(role)) {
    throw new ApiError(422, 'Choose buyer, owner or agent as your account type.');
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const existing = await User.unscoped().findOne({ where: { email: normalizedEmail } });
  if (existing) throw new ApiError(409, 'An account with this email already exists.');

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({
    firstName: String(firstName).trim(),
    lastName: String(lastName).trim(),
    email: normalizedEmail,
    phone: phone ? String(phone).trim() : null,
    passwordHash,
    role,
    agentStatus: role === 'agent' ? 'pending' : 'approved',
    company: company ? String(company).trim() : null,
    licenseNumber: licenseNumber ? String(licenseNumber).trim() : null,
  });

  if (role === 'agent') {
    notifyAdmins({
      title: 'New agent awaiting approval',
      body: `${user.firstName} ${user.lastName} registered as an agent and needs review.`,
      link: '/dashboard/admin/users',
    });
  }

  const token = signToken(user);
  res.status(201).json({ success: true, data: { user: publicUser(user), token } });
});

export const login = asyncHandler(async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const user = await User.unscoped().findOne({ where: { email } });
  if (!user) throw new ApiError(401, 'Email or password is incorrect.');

  const matches = await user.comparePassword(req.body.password);
  if (!matches) throw new ApiError(401, 'Email or password is incorrect.');
  if (!user.isActive || user.deletedAt) throw new ApiError(403, 'This account has been deactivated.');

  user.lastLoginAt = new Date();
  await user.save({ fields: ['lastLoginAt'] });

  const token = signToken(user);
  res.json({ success: true, data: { user: publicUser(user), token } });
});

export const me = asyncHandler(async (req, res) => {
  res.json({ success: true, data: { user: req.user } });
});

export const updateMe = asyncHandler(async (req, res) => {
  const user = await User.findByPk(req.user.id);
  if (!user) throw new ApiError(404, 'Account not found.');

  const fields = ['firstName', 'lastName', 'phone', 'company', 'bio', 'avatarUrl'];
  for (const field of fields) {
    if (req.body[field] !== undefined) {
      user[field] = typeof req.body[field] === 'string' ? req.body[field].trim() : req.body[field];
    }
  }
  if (req.body.locale !== undefined) {
    if (!['en', 'rw', 'fr', 'sw'].includes(req.body.locale)) {
      throw new ApiError(422, 'Choose English, Kinyarwanda, French or Swahili.');
    }
    user.locale = req.body.locale;
  }
  if (req.body.notificationPreferences !== undefined) {
    if (typeof req.body.notificationPreferences !== 'object' || Array.isArray(req.body.notificationPreferences)) {
      throw new ApiError(422, 'Notification preferences must be an object.');
    }
    const allowed = ['inApp', 'email', 'whatsapp', 'matching', 'priceChanges', 'newListings', 'agentReplies'];
    const preferences = { ...(user.notificationPreferences || {}) };
    allowed.forEach((key) => {
      if (req.body.notificationPreferences[key] !== undefined) {
        preferences[key] = Boolean(req.body.notificationPreferences[key]);
      }
    });
    user.notificationPreferences = preferences;
  }
  if (req.body.marketingConsent !== undefined) user.marketingConsent = Boolean(req.body.marketingConsent);
  if (req.body.privacyAccepted === true) user.privacyAcceptedAt = new Date();
  await user.save();
  res.json({ success: true, data: { user } });
});

export const deleteMe = asyncHandler(async (req, res) => {
  const user = await User.unscoped().findByPk(req.user.id);
  if (!user) throw new ApiError(404, 'Account not found.');
  if (user.role === 'admin') {
    throw new ApiError(403, 'Admin accounts must be deactivated by another administrator.');
  }
  const suffix = `${user.id}-${Date.now()}`;
  user.firstName = 'Deleted';
  user.lastName = 'account';
  user.email = `deleted+${suffix}@urugo.invalid`;
  user.phone = null;
  user.bio = null;
  user.avatarUrl = null;
  user.company = null;
  user.licenseNumber = null;
  user.isActive = false;
  user.deletedAt = new Date();
  user.notificationPreferences = {
    inApp: false,
    email: false,
    whatsapp: false,
    matching: false,
    priceChanges: false,
  };
  user.marketingConsent = false;
  await user.save();
  res.json({
    success: true,
    message:
      'Your account has been deactivated and personal profile details anonymised. Records connected to listings and enquiries may be retained where needed for legal, fraud-prevention or transaction-integrity purposes.',
  });
});

export const changePassword = asyncHandler(async (req, res) => {
  const user = await User.unscoped().findByPk(req.user.id);
  if (!user) throw new ApiError(404, 'Account not found.');

  const matches = await user.comparePassword(req.body.currentPassword);
  if (!matches) throw new ApiError(422, 'Your current password is incorrect.', {
    currentPassword: 'Incorrect password.',
  });

  user.passwordHash = await bcrypt.hash(req.body.newPassword, 12);
  await user.save();
  res.json({ success: true, message: 'Password updated.' });
});

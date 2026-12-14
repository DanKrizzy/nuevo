import { Inquiry, Property, User } from '../models/index.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { notifyUser, notifyAdmins } from '../services/notificationService.js';
import { INQUIRY_STATUS } from '../models/Inquiry.js';

export const createInquiry = asyncHandler(async (req, res) => {
  const { propertyId, name, email, phone, message, type = 'inquiry' } = req.body;
  let property = null;
  let agentId = null;

  if (propertyId) {
    property = await Property.findByPk(propertyId, {
      attributes: ['id', 'title', 'slug', 'ownerId', 'agentId', 'status'],
    });
    if (!property) throw new ApiError(404, 'Listing not found.');
    agentId = property.agentId || property.ownerId;
  }

  const inquiry = await Inquiry.create({
    propertyId: property ? property.id : null,
    userId: req.user ? req.user.id : null,
    agentId,
    name: String(name).trim(),
    email: String(email).trim().toLowerCase(),
    phone: phone ? String(phone).trim() : null,
    message: String(message).trim(),
    type: ['inquiry', 'viewing', 'investment', 'contact'].includes(type) ? type : 'inquiry',
    status: 'new',
    source: req.body.source || 'website',
  });

  if (agentId) {
    notifyUser({
      userId: agentId,
      title: property ? `New inquiry about ${property.title}` : 'New inquiry',
      body: `${inquiry.name} (${inquiry.email}) sent a message: ${inquiry.message.slice(0, 140)}`,
      type: 'inquiry',
      link: '/dashboard/agent/inquiries',
      email: true,
    });
  } else {
    notifyAdmins({
      title: `New ${inquiry.type} message`,
      body: `${inquiry.name} (${inquiry.email}): ${inquiry.message.slice(0, 180)}`,
      link: '/dashboard/admin',
    });
  }

  res.status(201).json({
    success: true,
    message: 'Your message has been sent. The listing contact will follow up.',
    data: { inquiry: { id: inquiry.id } },
  });
});

export const myInquiries = asyncHandler(async (req, res) => {
  const inquiries = await Inquiry.findAll({
    where: { userId: req.user.id },
    include: [{ model: Property, as: 'property', attributes: ['id', 'title', 'slug'] }],
    order: [['createdAt', 'DESC']],
  });
  res.json({ success: true, data: { inquiries } });
});

export const receivedInquiries = asyncHandler(async (req, res) => {
  const where = req.user.role === 'admin' ? {} : { agentId: req.user.id };
  const inquiries = await Inquiry.findAll({
    where,
    include: [
      { model: Property, as: 'property', attributes: ['id', 'title', 'slug'] },
      { model: User, as: 'user', attributes: ['id', 'firstName', 'lastName', 'avatarUrl'] },
    ],
    order: [['createdAt', 'DESC']],
    limit: 200,
  });
  res.json({ success: true, data: { inquiries } });
});

export const updateInquiryStatus = asyncHandler(async (req, res) => {
  const inquiry = await Inquiry.findByPk(req.params.id);
  if (!inquiry) throw new ApiError(404, 'Inquiry not found.');
  if (req.user.role !== 'admin' && inquiry.agentId !== req.user.id) {
    throw new ApiError(403, 'You do not have permission to update this inquiry.');
  }
  if (!INQUIRY_STATUS.includes(req.body.status)) {
    throw new ApiError(422, 'Invalid inquiry status.');
  }
  inquiry.status = req.body.status;
  await inquiry.save();

  if (req.body.status === 'responded' && inquiry.userId) {
    notifyUser({
      userId: inquiry.userId,
      title: 'Your inquiry received a response',
      body: 'Open your dashboard to review the latest update on your inquiry.',
      type: 'inquiry',
      link: '/dashboard/inquiries',
    });
  }
  res.json({ success: true, data: { inquiry } });
});

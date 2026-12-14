import { ViewingAppointment, Property } from '../models/index.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { notifyUser } from '../services/notificationService.js';
import { APPOINTMENT_STATUS } from '../models/ViewingAppointment.js';

const todayIso = () => new Date().toISOString().slice(0, 10);

export const createAppointment = asyncHandler(async (req, res) => {
  const { propertyId, name, email, phone, preferredDate, preferredTime, notes } = req.body;

  const property = await Property.findByPk(propertyId, {
    attributes: ['id', 'title', 'slug', 'ownerId', 'agentId'],
  });
  if (!property) throw new ApiError(404, 'Listing not found.');
  if (preferredDate < todayIso()) throw new ApiError(422, 'Choose a date from today onwards.');

  const agentId = property.agentId || property.ownerId;
  const appointment = await ViewingAppointment.create({
    propertyId: property.id,
    userId: req.user ? req.user.id : null,
    agentId,
    name: String(name).trim(),
    email: String(email).trim().toLowerCase(),
    phone: phone ? String(phone).trim() : null,
    preferredDate,
    preferredTime: preferredTime || null,
    notes: notes ? String(notes).trim() : null,
    status: 'pending',
  });

  notifyUser({
    userId: agentId,
    title: `Viewing request for ${property.title}`,
    body: `${appointment.name} requested a viewing on ${preferredDate}${preferredTime ? ` at ${preferredTime}` : ''}.`,
    type: 'viewing',
    link: '/dashboard/agent/appointments',
    email: true,
  });

  res.status(201).json({
    success: true,
    message: 'Viewing request sent. The listing contact will confirm availability.',
    data: { appointment: { id: appointment.id, status: appointment.status } },
  });
});

export const myAppointments = asyncHandler(async (req, res) => {
  const appointments = await ViewingAppointment.findAll({
    where: { userId: req.user.id },
    include: [{ model: Property, as: 'property', attributes: ['id', 'title', 'slug'] }],
    order: [['preferredDate', 'DESC']],
  });
  res.json({ success: true, data: { appointments } });
});

export const receivedAppointments = asyncHandler(async (req, res) => {
  const where = req.user.role === 'admin' ? {} : { agentId: req.user.id };
  const appointments = await ViewingAppointment.findAll({
    where,
    include: [{ model: Property, as: 'property', attributes: ['id', 'title', 'slug'] }],
    order: [['preferredDate', 'ASC']],
    limit: 200,
  });
  res.json({ success: true, data: { appointments } });
});

export const updateAppointmentStatus = asyncHandler(async (req, res) => {
  const appointment = await ViewingAppointment.findByPk(req.params.id, {
    include: [{ model: Property, as: 'property', attributes: ['id', 'title', 'slug'] }],
  });
  if (!appointment) throw new ApiError(404, 'Viewing request not found.');
  if (req.user.role !== 'admin' && appointment.agentId !== req.user.id) {
    throw new ApiError(403, 'You do not have permission to update this viewing request.');
  }
  if (!APPOINTMENT_STATUS.includes(req.body.status)) {
    throw new ApiError(422, 'Invalid appointment status.');
  }
  appointment.status = req.body.status;
  await appointment.save();

  if (appointment.userId && ['confirmed', 'declined', 'cancelled'].includes(appointment.status)) {
    notifyUser({
      userId: appointment.userId,
      title: `Viewing request ${appointment.status}`,
      body: `Your viewing request for ${appointment.property?.title || 'a property'} was ${appointment.status}.`,
      type: 'viewing',
      link: '/dashboard/viewings',
      email: true,
    });
  }

  res.json({ success: true, data: { appointment } });
});

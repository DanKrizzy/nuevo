import { Notification, User } from '../models/index.js';
import { sendMail } from './emailService.js';
import env from '../config/env.js';

export const createNotification = async ({ userId, title, body, type = 'info', link = null }) => {
  if (!userId) return null;
  return Notification.create({ userId, title, body, type, link });
};

export const notifyUser = async ({ userId, title, body, type = 'info', link = null, email = false }) => {
  const notification = await createNotification({ userId, title, body, type, link });
  if (email) {
    const user = await User.findByPk(userId, { attributes: ['email', 'firstName'] });
    if (user) {
      sendMail({
        to: user.email,
        subject: title,
        text: `Hi ${user.firstName},\n\n${body}\n\n— Urugo`,
        html: `<p>Hi ${user.firstName},</p><p>${body}</p><p>— Urugo</p>`,
      }).catch(() => {});
    }
  }
  return notification;
};

export const notifyAdmins = async ({ title, body, link = '/dashboard/admin' }) => {
  const admins = await User.findAll({
    where: { role: 'admin', isActive: true },
    attributes: ['id', 'email', 'firstName'],
  });
  await Promise.all(
    admins.map((admin) =>
      notifyUser({ userId: admin.id, title, body, type: 'system', link, email: true })
    )
  );
  if (env.adminEmail) {
    sendMail({ to: env.adminEmail, subject: title, text: body }).catch(() => {});
  }
};

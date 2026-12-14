import nodemailer from 'nodemailer';
import env from '../config/env.js';

let transporter = null;

const getTransporter = () => {
  if (!env.email.host || !env.email.user) return null;
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: env.email.host,
      port: env.email.port,
      secure: env.email.port === 465,
      auth: { user: env.email.user, pass: env.email.pass },
    });
  }
  return transporter;
};

export const sendMail = async ({ to, subject, text, html }) => {
  if (!to) return { skipped: true };
  const mailer = getTransporter();
  if (!mailer) {
    if (!env.isProduction) {
      console.log(`[email:dev] To: ${to} | ${subject}\n${text || ''}`);
    }
    return { skipped: true };
  }
  try {
    const info = await mailer.sendMail({ from: env.email.from, to, subject, text, html });
    return { sent: true, id: info.messageId };
  } catch (error) {
    console.error('[email] failed', error.message);
    return { sent: false };
  }
};

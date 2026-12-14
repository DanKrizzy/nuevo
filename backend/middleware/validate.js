import ApiError from '../utils/ApiError.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^[+]?[0-9\s()-]{7,20}$/;

export const isEmail = (value) => EMAIL_RE.test(String(value || '').trim());
export const isPhone = (value) => PHONE_RE.test(String(value || '').trim());

export const validate = (rules) => (req, _res, next) => {
  const errors = {};
  for (const [field, rule] of Object.entries(rules)) {
    const raw = req.body?.[field];
    const value = typeof raw === 'string' ? raw.trim() : raw;
    const empty = value === undefined || value === null || value === '';

    if (rule.required && empty) {
      errors[field] = `${rule.label || field} is required.`;
      continue;
    }
    if (empty) continue;

    if (rule.type === 'email' && !isEmail(value)) {
      errors[field] = 'Enter a valid email address.';
    }
    if (rule.type === 'phone' && !isPhone(value)) {
      errors[field] = 'Enter a valid phone number.';
    }
    if (rule.type === 'number' && Number.isNaN(Number(value))) {
      errors[field] = `${rule.label || field} must be a number.`;
    }
    if (rule.type === 'date') {
      const parsed = new Date(value);
      if (Number.isNaN(parsed.getTime())) errors[field] = 'Enter a valid date.';
    }
    if (rule.minLength && String(value).length < rule.minLength) {
      errors[field] = `${rule.label || field} must be at least ${rule.minLength} characters.`;
    }
    if (rule.maxLength && String(value).length > rule.maxLength) {
      errors[field] = `${rule.label || field} must be at most ${rule.maxLength} characters.`;
    }
    if (rule.min !== undefined && Number(value) < rule.min) {
      errors[field] = `${rule.label || field} must be at least ${rule.min}.`;
    }
    if (rule.max !== undefined && Number(value) > rule.max) {
      errors[field] = `${rule.label || field} must be at most ${rule.max}.`;
    }
    if (rule.enum && !rule.enum.includes(value)) {
      errors[field] = `${rule.label || field} is invalid.`;
    }
  }

  if (Object.keys(errors).length > 0) {
    return next(new ApiError(422, 'Please check the highlighted fields.', errors));
  }
  return next();
};

export const toArray = (value) => {
  if (Array.isArray(value)) return value;
  if (typeof value === 'string' && value.trim()) {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : [value];
    } catch {
      return value.split(',').map((item) => item.trim()).filter(Boolean);
    }
  }
  return [];
};

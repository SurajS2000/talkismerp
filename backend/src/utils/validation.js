import { HttpError } from './errors.js';

export const ADMIN_EDITABLE_FIELDS = ['fullName', 'email', 'department', 'designation', 'phone'];
export const SELF_EDITABLE_FIELDS = ['fullName', 'department', 'designation', 'phone'];

export function normalizeEmail(value) {
  return typeof value === 'string' ? value.trim().toLowerCase() : '';
}

export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function validatePassword(password, label = 'Password') {
  if (typeof password !== 'string' || password.length < 8) {
    throw new HttpError(400, `${label} must be at least 8 characters long.`);
  }
  if (password.length > 128) {
    throw new HttpError(400, `${label} must be 128 characters or fewer.`);
  }
}

export function sanitizeFields(source, allowedKeys) {
  const result = {};
  for (const key of allowedKeys) {
    if (!Object.hasOwn(source, key) || source[key] === undefined) continue;
    const raw = source[key];

    if (key === 'email') {
      const email = normalizeEmail(raw);
      if (!isValidEmail(email)) {
        throw new HttpError(400, 'Please provide a valid email address.');
      }
      result.email = email;
    } else if (typeof raw === 'string') {
      result[key] = raw.trim();
    }
  }
  return result;
}

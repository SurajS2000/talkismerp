import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { env } from '../config/env.js';
import { User, serializeUser } from '../models/User.js';
import { requireAuth, signToken } from '../middleware/auth.js';
import { HttpError } from '../utils/errors.js';
import {
  SELF_EDITABLE_FIELDS,
  isValidEmail,
  normalizeEmail,
  sanitizeFields,
  validatePassword,
} from '../utils/validation.js';

const router = Router();

router.post('/check-email', async (req, res) => {
  const email = normalizeEmail(req.body?.email);
  if (!isValidEmail(email)) {
    throw new HttpError(400, 'Please enter a valid email address.');
  }

  const user = await User.findOne({ email }).select('email isPasswordSet');
  if (!user) {
    throw new HttpError(
      404,
      'No account found for this email. Ask your Admin to add your email first.',
      { exists: false }
    );
  }

  res.json({
    exists: true,
    email: user.email,
    requiresPasswordSetup: !user.isPasswordSet,
  });
});

router.post('/setup-password', async (req, res) => {
  const email = normalizeEmail(req.body?.email);
  const password = req.body?.password;

  if (!isValidEmail(email)) {
    throw new HttpError(400, 'Please enter a valid email address.');
  }
  validatePassword(password, 'Password');

  const passwordHash = await bcrypt.hash(password, env.bcryptRounds);
  const updated = await User.findOneAndUpdate(
    { email, role: 'employee', isPasswordSet: false },
    { $set: { passwordHash, isPasswordSet: true } },
    { returnDocument: 'after' }
  );

  if (!updated) {
    const existing = await User.findOne({ email }).select('isPasswordSet');
    if (!existing) {
      throw new HttpError(404, 'No employee account exists for this email.');
    }
    throw new HttpError(409, 'Password is already set. Please sign in with your password.');
  }

  res.json({
    token: signToken(updated),
    user: serializeUser(updated),
  });
});

router.post('/login', async (req, res) => {
  const email = normalizeEmail(req.body?.email);
  const password = req.body?.password;

  if (!isValidEmail(email) || typeof password !== 'string' || !password) {
    throw new HttpError(400, 'Email and password are required.');
  }

  const user = await User.findOne({ email }).select('+passwordHash');
  if (!user) {
    throw new HttpError(401, 'Invalid email or password.');
  }

  if (!user.isPasswordSet || !user.passwordHash) {
    throw new HttpError(409, 'First-time login detected. Please set your password first.', {
      requiresPasswordSetup: true,
    });
  }

  const matches = await bcrypt.compare(password, user.passwordHash);
  if (!matches) {
    throw new HttpError(401, 'Invalid email or password.');
  }

  res.json({
    token: signToken(user),
    user: serializeUser(user),
  });
});

router.get('/me', requireAuth, async (req, res) => {
  res.json({ user: serializeUser(req.user) });
});

router.patch('/me', requireAuth, async (req, res) => {
  const updates = sanitizeFields(req.body || {}, SELF_EDITABLE_FIELDS);

  if (Object.hasOwn(updates, 'fullName') && !updates.fullName) {
    throw new HttpError(400, 'Full name cannot be empty.');
  }
  if (Object.keys(updates).length === 0) {
    throw new HttpError(400, 'No valid fields provided for update.');
  }

  const updated = await User.findByIdAndUpdate(
    req.user._id,
    { $set: updates },
    { returnDocument: 'after', runValidators: true }
  );

  res.json({ user: serializeUser(updated) });
});

export default router;

import { HttpError } from '../utils/errors.js';

export function notFoundHandler(_req, res) {
  res.status(404).json({ message: 'API endpoint not found.' });
}

export function errorHandler(err, _req, res, _next) {
  if (err instanceof HttpError) {
    res.status(err.status).json({ message: err.message, ...err.extra });
    return;
  }

  if (err?.code === 11000) {
    res.status(409).json({ message: 'Email address is already in use.' });
    return;
  }

  if (err?.name === 'ValidationError') {
    const firstError = Object.values(err.errors || {})[0]?.message || 'Validation error.';
    res.status(400).json({ message: firstError });
    return;
  }

  if (err?.name === 'JsonWebTokenError' || err?.name === 'TokenExpiredError') {
    res.status(401).json({ message: 'Invalid or expired authentication token.' });
    return;
  }

  console.error('Unhandled backend error:', err);
  res.status(500).json({ message: 'Internal server error.' });
}

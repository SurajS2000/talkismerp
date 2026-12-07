import 'dotenv/config';

const jwtSecret = process.env.JWT_SECRET;
if (!jwtSecret || jwtSecret.length < 16) {
  console.error('Fatal: JWT_SECRET must be defined in backend/.env and at least 16 characters.');
  process.exit(1);
}

export const env = {
  port: Number(process.env.PORT || 5000),
  mongodbUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/talkism_erp',
  jwtSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  clientOrigins: (process.env.CLIENT_ORIGIN || 'http://localhost:5173,http://127.0.0.1:5173')
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean),
  adminSeed: {
    fullName: (process.env.ADMIN_NAME || 'System Administrator').trim(),
    email: (process.env.ADMIN_EMAIL || 'admin@talkism.erp').trim().toLowerCase(),
    password: process.env.ADMIN_PASSWORD || 'Admin@1234',
  },
  bcryptRounds: 12,
};

import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { env } from './env.js';
import { User } from '../models/User.js';

const SAMPLE_EMPLOYEES = [
  {
    fullName: 'Aarav Nair',
    email: 'aarav@talkism.erp',
    department: 'Engineering',
    designation: 'Backend Developer',
    phone: '+91 98765 43210',
  },
  {
    fullName: 'Priya Sharma',
    email: 'priya@talkism.erp',
    department: 'Human Resources',
    designation: 'HR Coordinator',
    phone: '+91 98765 43211',
  },
  {
    fullName: 'Rahul Verma',
    email: 'rahul@talkism.erp',
    department: 'Sales',
    designation: 'Account Executive',
    phone: '+91 98765 43212',
  },
];

async function seedDefaultData() {
  const existingAdmin = await User.exists({ role: 'admin' });
  if (existingAdmin) return;

  const passwordHash = await bcrypt.hash(env.adminSeed.password, env.bcryptRounds);
  await User.create({
    fullName: env.adminSeed.fullName,
    email: env.adminSeed.email,
    passwordHash,
    isPasswordSet: true,
    role: 'admin',
    department: 'Administration',
    designation: 'ERP Administrator',
  });
  console.log(`Seeded default admin account: ${env.adminSeed.email}`);

  const existingEmployee = await User.exists({ role: 'employee' });
  if (!existingEmployee) {
    await User.insertMany(
      SAMPLE_EMPLOYEES.map((emp) => ({
        ...emp,
        role: 'employee',
        passwordHash: null,
        isPasswordSet: false,
      }))
    );
    console.log(`Seeded ${SAMPLE_EMPLOYEES.length} sample employees.`);
  }
}

export async function connectDatabase() {
  const hasDbInUri = /^mongodb(\+srv)?:\/\/[^/]+\/[^/?]+/.test(env.mongodbUri);
  await mongoose.connect(env.mongodbUri, hasDbInUri ? {} : { dbName: 'talkism_erp' });
  console.log(`Connected to MongoDB database: ${mongoose.connection.db.databaseName}`);

  await User.syncIndexes();
  console.log('Synchronized MongoDB indexes on users collection.');

  await seedDefaultData();
}

export async function closeDatabase() {
  await mongoose.connection.close();
}

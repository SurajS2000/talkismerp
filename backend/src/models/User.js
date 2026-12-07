import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      maxlength: [100, 'Full name cannot exceed 100 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please provide a valid email address'],
    },
    passwordHash: {
      type: String,
      default: null,
      select: false,
    },
    isPasswordSet: {
      type: Boolean,
      default: false,
    },
    role: {
      type: String,
      enum: ['admin', 'employee'],
      default: 'employee',
      required: true,
    },
    department: {
      type: String,
      trim: true,
      default: 'General',
      maxlength: [80, 'Department cannot exceed 80 characters'],
    },
    designation: {
      type: String,
      trim: true,
      default: 'Employee',
      maxlength: [80, 'Designation cannot exceed 80 characters'],
    },
    phone: {
      type: String,
      trim: true,
      default: '',
      maxlength: [30, 'Phone number cannot exceed 30 characters'],
    },
  },
  { timestamps: true }
);

// Compound & text indexes for paginated directory queries and fast search
userSchema.index({ role: 1, createdAt: -1 }, { name: 'role_created_idx' });
userSchema.index({ role: 1, department: 1, createdAt: -1 }, { name: 'role_dept_created_idx' });
userSchema.index({ role: 1, email: 1 }, { name: 'role_email_idx' });
userSchema.index({ role: 1, isPasswordSet: 1 }, { name: 'role_password_state_idx' });
userSchema.index(
  { fullName: 'text', email: 'text', department: 'text', designation: 'text', phone: 'text' },
  {
    name: 'employee_text_search_idx',
    weights: { fullName: 5, email: 4, department: 3, designation: 2, phone: 1 },
  }
);

export const User = mongoose.model('User', userSchema);

export function serializeUser(doc) {
  return {
    id: doc._id.toString(),
    fullName: doc.fullName,
    email: doc.email,
    role: doc.role,
    department: doc.department || 'General',
    designation: doc.designation || 'Employee',
    phone: doc.phone || '',
    isPasswordSet: Boolean(doc.isPasswordSet),
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

import { Router } from 'express';
import mongoose from 'mongoose';
import { User, serializeUser } from '../models/User.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { HttpError } from '../utils/errors.js';
import { ADMIN_EDITABLE_FIELDS, sanitizeFields } from '../utils/validation.js';

const router = Router();

router.use(requireAuth, requireRole('admin'));

router.get('/', async (req, res) => {
  const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
  const department = typeof req.query.department === 'string' ? req.query.department.trim() : '';
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 10));

  const baseFilter = { role: 'employee' };
  if (department && department !== 'All') {
    baseFilter.department = department;
  }

  let queryFilter = baseFilter;
  let sortOrder = { createdAt: -1 };
  let searchMode = 'indexed_list';

  if (search) {
    const isPlainWordQuery = /^[a-zA-Z0-9\s]+$/.test(search);
    if (isPlainWordQuery) {
      const textQuery = search
        .split(/\s+/)
        .filter(Boolean)
        .map((term) => `"${term}"`)
        .join(' ');
      const textFilter = { ...baseFilter, $text: { $search: textQuery } };
      const textMatchCount = await User.countDocuments(textFilter);
      if (textMatchCount > 0) {
        queryFilter = textFilter;
        sortOrder = { score: { $meta: 'textScore' }, createdAt: -1 };
        searchMode = 'text_index';
      }
    }

    if (searchMode !== 'text_index') {
      const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      queryFilter = {
        ...baseFilter,
        $or: [
          { fullName: regex },
          { email: regex },
          { department: regex },
          { designation: regex },
          { phone: regex },
        ],
      };
      searchMode = 'partial_fallback';
    }
  }

  const totalItems = await User.countDocuments(queryFilter);
  const totalPages = Math.max(1, Math.ceil(totalItems / limit));
  const safePage = Math.min(page, totalPages);
  const skip = (safePage - 1) * limit;

  const employeeQuery = User.find(queryFilter);
  if (searchMode === 'text_index') {
    employeeQuery.select({ score: { $meta: 'textScore' } });
  }

  const [employees, distinctDepartments, totalEmployees, activeEmployees] = await Promise.all([
    employeeQuery.sort(sortOrder).skip(skip).limit(limit),
    User.distinct('department', { role: 'employee' }),
    User.countDocuments({ role: 'employee' }),
    User.countDocuments({ role: 'employee', isPasswordSet: true }),
  ]);

  const departments = distinctDepartments.filter(Boolean).sort();

  res.json({
    employees: employees.map(serializeUser),
    departments,
    stats: {
      total: totalEmployees,
      active: activeEmployees,
      pending: Math.max(0, totalEmployees - activeEmployees),
    },
    pagination: {
      page: safePage,
      limit,
      totalItems,
      totalPages,
    },
    searchMode,
  });
});

router.post('/', async (req, res) => {
  const data = sanitizeFields(req.body || {}, ADMIN_EDITABLE_FIELDS);

  if (!data.fullName) {
    throw new HttpError(400, 'Employee full name is required.');
  }
  if (!data.email) {
    throw new HttpError(400, 'Employee email address is required.');
  }

  const created = await User.create({
    ...data,
    role: 'employee',
    passwordHash: null,
    isPasswordSet: false,
  });

  res.status(201).json({ employee: serializeUser(created) });
});

router.patch('/:id', async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    throw new HttpError(400, 'Invalid employee ID.');
  }

  const updates = sanitizeFields(req.body || {}, ADMIN_EDITABLE_FIELDS);
  if (Object.hasOwn(updates, 'fullName') && !updates.fullName) {
    throw new HttpError(400, 'Employee full name cannot be empty.');
  }
  if (Object.keys(updates).length === 0) {
    throw new HttpError(400, 'No valid employee fields provided for update.');
  }

  const updated = await User.findOneAndUpdate(
    { _id: id, role: 'employee' },
    { $set: updates },
    { returnDocument: 'after', runValidators: true }
  );

  if (!updated) {
    throw new HttpError(404, 'Employee not found.');
  }

  res.json({ employee: serializeUser(updated) });
});

router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    throw new HttpError(400, 'Invalid employee ID.');
  }

  const deleted = await User.findOneAndDelete({ _id: id, role: 'employee' });
  if (!deleted) {
    throw new HttpError(404, 'Employee not found.');
  }

  res.json({ message: 'Employee deleted successfully.', id });
});

export default router;

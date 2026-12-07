# Talkism Simple ERP

A role-based Employee & Admin ERP built with **React 19**, **Express 5**, **Node.js**, **MongoDB (Mongoose 9)**, and **JWT authentication**, featuring server-side pagination and MongoDB compound/text indexing.

## Project Structure

```text
talkism erp/
├── backend/
│   ├── server.js                  # Server bootstrap & graceful shutdown
│   ├── package.json
│   ├── .env.example
│   └── src/
│       ├── app.js                 # Express app, Helmet, CORS, and routes
│       ├── config/
│       │   ├── db.js              # MongoDB connection, index sync, starter seed
│       │   └── env.js             # Environment config & validation
│       ├── middleware/
│       │   ├── auth.js            # JWT signing, requireAuth, requireRole
│       │   └── errorHandler.js    # 404 & central Express 5 error handler
│       ├── models/
│       │   └── User.js            # Mongoose User schema, indexes, serializer
│       ├── routes/
│       │   ├── authRoutes.js      # /api/auth/* endpoints
│       │   └── employeeRoutes.js  # /api/employees/* paginated CRUD & search
│       └── utils/
│           ├── errors.js          # HttpError class
│           └── validation.js      # Email, password, and field sanitizers
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── App.jsx                # Root session controller & role router
        ├── main.jsx               # React entry point
        ├── index.css              # Design tokens & responsive styles
        ├── api/
        │   └── client.js          # Fetch wrapper & auth/employee API helpers
        ├── utils/
        │   └── avatar.js          # Monogram initials & deterministic tones
        └── components/
            ├── admin/
            │   ├── AdminPortal.jsx
            │   ├── DeleteEmployeeModal.jsx
            │   ├── EmployeeTable.jsx
            │   └── PaginationBar.jsx
            ├── auth/
            │   ├── AuthView.jsx
            │   └── ProtectedRoute.jsx
            ├── employee/
            │   └── EmployeePortal.jsx
            └── ui/
                ├── AccountStatus.jsx
                ├── AlertBanner.jsx
                ├── AvatarBadge.jsx
                ├── Navbar.jsx
                ├── NativeModal.jsx
                └── PasswordInput.jsx
        └── pages/
            ├── AddEmployeePage.jsx
            ├── AdminDashboardPage.jsx
            ├── EmployeeProfilePage.jsx
            ├── LoginPage.jsx
            └── NotFoundPage.jsx
```

## Quick Start

1. Configure `backend/.env` (see [backend/.env.example](backend/.env.example)) with your `MONGODB_URI` and `JWT_SECRET`.
2. Start the backend (`http://localhost:5000`):
   ```sh
   cd backend
   npm install
   npm start
   ```
3. Start the frontend (`http://localhost:5173`):
   ```sh
   cd frontend
   npm install
   npm run dev
   ```

## Default Admin & Employee Workflow

- **Default Admin Login** (auto-seeded on startup from `backend/.env`):
  - **Email:** `admin@talkism.erp`
  - **Password:** `Admin@1234`
- **Admin Portal:** Create employees (`fullName`, `email`, `department`, `designation`, `phone`), filter by department, search with MongoDB indexes, paginate (`5`/`10`/`25`), edit rows inline, or remove records.
- **Employee Portal:** Log in using the email ID registered by the Admin, create a password on first login, and view or edit your profile details.

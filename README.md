# 💰 Finance Data Processing & Access Control Dashboard

A production-grade REST API for financial data management with full role-based access control (RBAC), JWT authentication, analytics, and soft delete.

---

## 📁 Project Structure

```
finance-dashboard/
├── config/
│   ├── constants.js         # Roles, status, categories enums
│   └── db.js                # MongoDB connection
├── controllers/
│   ├── authController.js    # Register, login, profile
│   ├── userController.js    # Admin user management
│   ├── recordController.js  # Financial record CRUD
│   └── dashboardController.js # Analytics endpoints
├── middleware/
│   ├── auth.js              # JWT protect + signToken
│   ├── rbac.js              # Role-based access control
│   ├── validators.js        # Input validation (express-validator)
│   └── errorHandler.js      # Global error handler
├── models/
│   ├── User.js              # User schema (bcrypt, soft delete)
│   └── FinancialRecord.js   # Financial record schema
├── routes/
│   ├── authRoutes.js
│   ├── userRoutes.js
│   ├── recordRoutes.js
│   └── dashboardRoutes.js
├── utils/
│   ├── response.js          # AppError, successResponse, errorResponse
│   ├── pagination.js        # Paginate + paginationMeta helpers
│   └── seeder.js            # DB seeder with sample data
├── app.js                   # Express app setup
├── server.js                # Entry point
├── package.json
└── .env.example
```

---

## ⚙️ Setup Instructions

### 1. Prerequisites
- Node.js v18+
- MongoDB (local or Atlas)

### 2. Clone & Install

```bash
git clone <repo-url>
cd finance-dashboard
npm install
```

### 3. Configure Environment

```bash
cp .env.example .env
# Edit .env with your values
```

**.env contents:**
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://localhost:27017/finance_dashboard
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRES_IN=7d
DEFAULT_PAGE_SIZE=10
MAX_PAGE_SIZE=100
```

### 4. Seed the Database (optional)

```bash
npm run seed
```

This creates 3 users and ~60 financial records across 6 months.

**Seeded credentials:**
| Role    | Email                  | Password    |
|---------|------------------------|-------------|
| Admin   | admin@finance.com      | Admin@123   |
| Analyst | analyst@finance.com    | Analyst@123 |
| Viewer  | viewer@finance.com     | Viewer@123  |

### 5. Start the Server

```bash
# Development (with auto-reload)
npm run dev

# Production
npm start
```

---

## 🔐 Role-Based Access Control (RBAC)

| Endpoint / Action              | Viewer | Analyst | Admin |
|-------------------------------|--------|---------|-------|
| Login / Register               | ✅     | ✅      | ✅    |
| View financial records         | ✅     | ✅      | ✅    |
| View dashboard summary         | ✅     | ✅      | ✅    |
| View recent transactions       | ✅     | ✅      | ✅    |
| Create financial record        | ❌     | ✅      | ✅    |
| Update financial record        | ❌     | ✅      | ✅    |
| Delete financial record        | ❌     | ❌      | ✅    |
| Category totals (analytics)    | ❌     | ✅      | ✅    |
| Monthly trends (analytics)     | ❌     | ✅      | ✅    |
| Top categories (analytics)     | ❌     | ✅      | ✅    |
| Manage users (list/update/del) | ❌     | ❌      | ✅    |

---

## 📡 API Reference

### Base URL
```
http://localhost:5000/api
```

All protected routes require:
```
Authorization: Bearer <jwt_token>
```

---

### 🔑 Auth

#### Register
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "secret123",
  "role": "Analyst"       // optional: Viewer (default) | Analyst | Admin
}
```

**Response 201:**
```json
{
  "success": true,
  "message": "Registration successful.",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "64abc...",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "Analyst",
    "status": "active"
  }
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "admin@finance.com",
  "password": "Admin@123"
}
```

#### Get My Profile
```http
GET /api/auth/me
Authorization: Bearer <token>
```

---

### 👤 Users (Admin Only)

#### List All Users
```http
GET /api/users?page=1&limit=10&role=Analyst&search=alice
Authorization: Bearer <admin_token>
```

**Query Params:**
| Param   | Type   | Description                        |
|---------|--------|------------------------------------|
| page    | number | Page number (default: 1)           |
| limit   | number | Records per page (default: 10)     |
| role    | string | Filter by role                     |
| status  | string | Filter by status (active/inactive) |
| search  | string | Search by name or email            |

**Response 200:**
```json
{
  "success": true,
  "message": "Users fetched successfully.",
  "users": [...],
  "meta": {
    "total": 3,
    "page": 1,
    "limit": 10,
    "totalPages": 1,
    "hasNextPage": false,
    "hasPrevPage": false
  }
}
```

#### Get User by ID
```http
GET /api/users/:id
Authorization: Bearer <admin_token>
```

#### Update User
```http
PATCH /api/users/:id
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "role": "Analyst",
  "status": "inactive",
  "name": "Updated Name"
}
```

#### Delete User (Soft)
```http
DELETE /api/users/:id
Authorization: Bearer <admin_token>
```

---

### 📊 Financial Records

#### Create Record (Admin / Analyst)
```http
POST /api/records
Authorization: Bearer <analyst_or_admin_token>
Content-Type: application/json

{
  "amount": 2500.00,
  "type": "income",
  "category": "Freelance",
  "date": "2024-03-15",
  "description": "Website design project payment"
}
```

**Response 201:**
```json
{
  "success": true,
  "message": "Financial record created.",
  "record": {
    "_id": "65abc...",
    "amount": 2500,
    "type": "income",
    "category": "Freelance",
    "date": "2024-03-15T00:00:00.000Z",
    "description": "Website design project payment",
    "createdBy": { "name": "Alice Analyst", "email": "analyst@finance.com" },
    "createdAt": "2024-03-15T10:30:00.000Z"
  }
}
```

#### Get All Records (All Roles)
```http
GET /api/records?page=1&limit=10&type=expense&category=Food&startDate=2024-01-01&endDate=2024-03-31&search=groceries
Authorization: Bearer <token>
```

**Query Params:**
| Param     | Type   | Description                        |
|-----------|--------|------------------------------------|
| page      | number | Page number                        |
| limit     | number | Records per page                   |
| type      | string | income \| expense                  |
| category  | string | Filter by category                 |
| startDate | date   | ISO 8601 start date                |
| endDate   | date   | ISO 8601 end date                  |
| search    | string | Search in description/category     |

#### Get Record by ID (All Roles)
```http
GET /api/records/:id
Authorization: Bearer <token>
```

#### Update Record (Admin / Analyst)
```http
PATCH /api/records/:id
Authorization: Bearer <analyst_or_admin_token>
Content-Type: application/json

{
  "amount": 3000.00,
  "description": "Updated description"
}
```

#### Delete Record (Admin Only)
```http
DELETE /api/records/:id
Authorization: Bearer <admin_token>
```

---

### 📈 Dashboard Analytics

#### Summary (All Roles)
```http
GET /api/dashboard/summary?startDate=2024-01-01&endDate=2024-12-31
Authorization: Bearer <token>
```

**Response 200:**
```json
{
  "success": true,
  "message": "Summary fetched.",
  "summary": {
    "totalIncome": 32500.00,
    "totalExpenses": 18200.00,
    "netBalance": 14300.00,
    "incomeCount": 12,
    "expenseCount": 36,
    "totalTransactions": 48,
    "savingsRate": 44.00
  }
}
```

#### Recent Transactions (All Roles)
```http
GET /api/dashboard/recent-transactions?limit=10
Authorization: Bearer <token>
```

#### Category Totals (Analyst / Admin)
```http
GET /api/dashboard/category-totals?type=expense&startDate=2024-01-01
Authorization: Bearer <analyst_or_admin_token>
```

**Response 200:**
```json
{
  "success": true,
  "message": "Category totals fetched.",
  "categoryTotals": [
    {
      "category": "Rent",
      "categoryTotal": 7200.00,
      "breakdown": [
        { "type": "expense", "total": 7200.00, "count": 6, "avgAmount": 1200.00 }
      ]
    }
  ]
}
```

#### Monthly Trends (Analyst / Admin)
```http
GET /api/dashboard/monthly-trends?year=2024
Authorization: Bearer <analyst_or_admin_token>
```

**Response 200:**
```json
{
  "success": true,
  "message": "Monthly trends fetched.",
  "year": 2024,
  "yearTotals": { "income": 62000, "expense": 22000, "net": 40000 },
  "trends": [
    {
      "month": "January", "monthNumber": 1,
      "income": 5500, "incomeCount": 2,
      "expense": 1800, "expenseCount": 5,
      "net": 3700
    }
  ]
}
```

#### Top Categories (Analyst / Admin)
```http
GET /api/dashboard/top-categories?type=expense&limit=5
Authorization: Bearer <analyst_or_admin_token>
```

---

## ❗ Error Responses

| Status | Meaning              |
|--------|----------------------|
| 400    | Bad Request / Validation Error |
| 401    | Unauthorized (missing/invalid token) |
| 403    | Forbidden (insufficient role) |
| 404    | Resource not found   |
| 500    | Internal server error |

**Example validation error (400):**
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    { "field": "amount", "message": "Amount must be a positive number" },
    { "field": "type", "message": "Type must be one of: income, expense" }
  ]
}
```

**Example authorization error (403):**
```json
{
  "success": false,
  "message": "Access denied. Required role(s): Admin. Your role: Viewer"
}
```

---

## 📦 Available Categories

`Salary`, `Freelance`, `Investment`, `Business`, `Food`, `Transport`,
`Utilities`, `Healthcare`, `Entertainment`, `Education`, `Shopping`,
`Rent`, `Insurance`, `Tax`, `Other`

---

## 🛡️ Security Features

- Passwords hashed with **bcryptjs** (salt rounds: 12)
- **JWT** tokens with configurable expiry
- **Soft delete** — no data is permanently destroyed
- Input sanitized via **express-validator**
- Mongoose schema validation as a second layer
- Inactive user accounts rejected at login and token verify
- Admin cannot delete/deactivate their own account

---

## 🧩 Tech Stack

| Layer        | Technology          |
|--------------|---------------------|
| Runtime      | Node.js             |
| Framework    | Express.js          |
| Database     | MongoDB + Mongoose  |
| Auth         | JWT (jsonwebtoken)  |
| Passwords    | bcryptjs            |
| Validation   | express-validator   |
| Logging      | morgan              |

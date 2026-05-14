# Financial Dashboard Backend

Finance Dashboard Backend is a Node.js, Express, and MongoDB API for managing users, financial records, and dashboard analytics with full authentication and role-based access control.

For assignment-specific architecture and file-responsibility notes, see [PROJECT_OVERVIEW.md](PROJECT_OVERVIEW.md).

## Overview

This project's implementation focuses on clean separation of concerns, reliable request validation, role-aware access control, MongoDB-oriented data modeling, and aggregation logic for dashboard views.

## Features

- JWT authentication with access and refresh tokens
- Email verification and forgot/reset password flows
- Role-based access control for `ADMIN`, `ANALYST`, and `VIEWER`
- Admin-only user management and role assignment
- Financial record CRUD with filters, pagination, text search, and soft delete
- MongoDB text index based search on `category` and `notes`
- API rate limiting for abuse prevention
- Dashboard analytics for summary, categories, trends, recent activity, and extra insights
- Modular backend structure with controllers, services, models, middleware, and validators

## Tech Stack

- Node.js
- Express
- MongoDB with Mongoose
- express-validator
- express-rate-limit
- JWT
- Nodemailer with Mailgen

## Project Structure

```text
src/
  config/
  constants/
  controllers/
  db/
  middlewares/
  models/
  routes/
  services/
  utils/
  validators/
```

## Setup

1. Install dependencies.

```bash
npm install
npm run format
```

2. Copy `example.env` to `.env`.

3. Fill in the required environment variables.

4. Start MongoDB locally or point `MONGO_URI` to a running instance.

5. Start the backend.

```bash
npm run dev
```

Default local base URL: `http://localhost:8000`

## Environment Variables

- `PORT`: server port
- `MONGO_URI`: MongoDB connection string
- `CORS_ORIGIN`: allowed frontend origin(s), comma-separated
- `ACCESS_TOKEN_SECRET`: JWT access-token secret
- `ACCESS_TOKEN_EXPIRY`: access-token lifetime
- `REFRESH_TOKEN_SECRET`: JWT refresh-token secret
- `REFRESH_TOKEN_EXPIRY`: refresh-token lifetime
- `MAILTRAP_SMTP_HOST`, `MAILTRAP_SMTP_PORT`, `MAILTRAP_SMTP_USERNAME`, `MAILTRAP_SMTP_PASSWORD`: SMTP credentials
- `MAIL_FROM`: sender address
- `EMAIL_VERIFICATION_BASE_URL`: verification URL prefix
- `FORGOT_PASSWORD_BASE_URL`: reset-password URL prefix

## Roles And Permissions

- `VIEWER`
  Can access dashboard endpoints only.
- `ANALYST`
  Can read records and dashboard analytics.
- `ADMIN`
  Can manage users and perform full record CRUD.

## Security And Abuse Protection

- General API rate limiting is enabled at `100 requests / 15 minutes` per IP.
- Authentication routes use a stricter limiter at `10 requests / 15 minutes` per IP.
- Validation middleware rejects malformed input before business logic runs.
- RBAC middleware restricts protected routes based on user role.
- Record deletion uses soft delete instead of destructive removal.

## API Modules

### Auth

Base path: `/api/v1/auth`

- `POST /register`
  Public self-registration. New public users are always created as `VIEWER`.
- `POST /login`
  Login with email and password.
- `POST /logout`
  Logout the current user.
- `GET /current-user`
  Fetch the authenticated user.
- `POST /change-password`
  Change password for the logged-in user.
- `POST /refresh-token`
  Refresh access token using refresh token.
- `GET /verify-email/:verificationToken`
  Verify email using token.
- `POST /forgot-password`
  Request a reset-password email.
- `POST /reset-password/:resetToken`
  Reset password using token.
- `POST /resend-email-verification`
  Resend verification email for the logged-in user.

### Users

Base path: `/api/v1/users`

All user routes are admin-only.

- `GET /`
  List users.
- `POST /`
  Create a user and assign a role.
- `GET /:id`
  Fetch a single user.
- `PUT /:id`
  Update user profile fields, role, or status.
- `PATCH /:id/status`
  Activate or deactivate a user.

### Records

Base path: `/api/v1/records`

- `POST /`
  Create a record. Admin only.
- `GET /`
  List records with filters, pagination, and MongoDB text search. Admin and Analyst.
- `GET /:id`
  Fetch one record. Admin and Analyst.
- `PUT /:id`
  Update a record. Admin only.
- `DELETE /:id`
  Soft-delete a record. Admin only.

Supported query parameters for `GET /api/v1/records`:

- `page`
- `limit`
- `type`
- `category`
- `startDate`
- `endDate`
- `search`
- `includeDeleted`

Text search uses a MongoDB text index on:

- `category`
- `notes`

### Dashboard

Base path: `/api/v1/dashboard`

Accessible to `ADMIN`, `ANALYST`, and `VIEWER`.

- `GET /summary`
  Total income, total expenses, net balance, recent records, categories, trend series, and extra headline metrics.
- `GET /categories`
  Category-wise totals and top categories.
- `GET /trends`
  Monthly and weekly trend data.
- `GET /recent`
  Recent activity plus highest income and expense records.
- `GET /insights`
  Compact insight payload with counts, averages, top categories, and largest records.

### Healthcheck

Base path: `/api/v1/healthcheck`

- `GET /`
  Returns application health status.

## Request Examples

### Public Register

```http
POST /api/v1/auth/register
Content-Type: application/json

{
  "name": "Alice Viewer",
  "email": "alice@example.com",
  "password": "Password123"
}
```

### Admin Create User

```http
POST /api/v1/users
Authorization: Bearer <admin-access-token>
Content-Type: application/json

{
  "name": "Bob Analyst",
  "email": "bob@example.com",
  "password": "Password123",
  "role": "ANALYST"
}
```

### Create Financial Record

```http
POST /api/v1/records
Authorization: Bearer <admin-access-token>
Content-Type: application/json

{
  "amount": 1250.5,
  "type": "income",
  "category": "Consulting",
  "date": "2026-04-01T00:00:00.000Z",
  "notes": "April consulting invoice"
}
```

### Search Records With Text Index

```http
GET /api/v1/records?search=consulting%20invoice
Authorization: Bearer <analyst-access-token>
```

### Fetch Filtered Records

```http
GET /api/v1/records?page=1&limit=10&type=income&category=Consulting&search=invoice
Authorization: Bearer <analyst-access-token>
```

## Response Shape

Successful responses follow this structure:

```json
{
  "success": true,
  "message": "Human-readable message",
  "data": {}
}
```

Validation or failure responses follow this structure:

```json
{
  "success": false,
  "message": "Error description",
  "errors": []
}
```

## Assumptions

- The system uses a single currency.
- Financial records are system-level records and are attributed to the creating user.
- Soft delete is enabled for records instead of hard delete.
- Public signup is intentionally restricted to creating `VIEWER` accounts.
- Role assignment and privileged account creation are handled only by admins.
- MongoDB is used as the persistence layer for simplicity and strong aggregation support.

## Tradeoffs

- MongoDB was chosen because as it emphasizes flexible schema modeling and dashboard aggregations.
- Text search uses MongoDB text indexes instead of regex-only filtering.
- MongoDB text search is better for indexed keyword queries, but it is less suitable than regex for arbitrary substring matching.
- Rate limiting is implemented in-memory for simplicity. That is fine for a single-instance assignment project, but production deployments would typically use a shared store.
- Email flows depend on SMTP availability, so Mailtrap limits can affect rapid local testing.
- Dashboard endpoints reuse the record service aggregation logic to keep business rules centralized.

## Verification Summary

The backend has been smoke-tested for:

- Healthcheck route
- Public registration and login
- Admin user creation
- Admin record creation
- Analyst record listing
- Viewer dashboard access
- RBAC enforcement for protected routes
- Dashboard summary, trend, and insights endpoints
- Record text search

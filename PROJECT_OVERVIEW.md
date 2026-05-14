# Project Overview

## Purpose

This document explains how the Finance Dashboard Backend is organized, which files are responsible for which parts of the assignment, and how the implementation maps to the expected backend requirements.

This backend was built for the finance dashboard assignment and focuses on:

- clean modular architecture
- authentication and role-based access control
- financial record management
- MongoDB-backed search and analytics
- validation, error handling, and security-aware middleware

## High-Level Architecture

The application follows a layered Express architecture:

1. `routes`
   Define API endpoints and attach middleware.
2. `controllers`
   Handle the request and response cycle.
3. `services`
   Contain business logic and database interaction rules.
4. `models`
   Define MongoDB schemas and indexes using Mongoose.
5. `middlewares`
   Add cross-cutting behavior such as auth, validation, error handling, and rate limiting.
6. `utils`
   Shared helper classes and reusable functions.

This keeps the code easy to read and helps demonstrate separation of concerns, which is one of the important evaluation points in the assignment.

## Entry Flow

### [src/index.js](src/index.js)

This is the backend entry point.

Responsibilities:

- loads the app instance
- connects to MongoDB
- starts the Express server on the configured port

### [src/app.js](src/app.js)

This file creates and configures the Express app.

Responsibilities:

- enables CORS
- enables JSON and URL-encoded body parsing
- enables cookie parsing
- attaches general API rate limiting
- mounts all route groups
- attaches the centralized error handler

## Folder Responsibilities

### [src/config](src/config)

Configuration-related files.

- [env.js](src/config/env.js)
  Loads environment variables and exports the app configuration object.

### [src/constants](src/constants)

Application enums and reusable constant values.

- [app.constants.js](src/constants/app.constants.js)
  Defines:
  - user roles
  - record types
  - user statuses

### [src/db](src/db)

Database connection logic.

- [index.js](src/db/index.js)
  Handles MongoDB connection using Mongoose.

### [src/models](src/models)

Database schemas and indexes.

- [user.model.js](src/models/user.model.js)
  Stores:
  - user profile data
  - password
  - role
  - active/inactive status
  - verification and reset tokens
  - refresh token

  Also contains model methods for:
  - password comparison
  - access token generation
  - refresh token generation
  - temporary token generation for email verification and password reset

- [record.model.js](src/models/record.model.js)
  Stores:
  - amount
  - type
  - category
  - date
  - notes
  - record creator
  - soft-delete fields

  Important database feature:
  - MongoDB text index on `category` and `notes` for full-text search

### [src/routes](src/routes)

Define endpoint groups and attach middleware.

- [auth.routes.js](src/routes/auth.routes.js)
  Authentication routes.
- [user.routes.js](src/routes/user.routes.js)
  Admin-only user-management routes.
- [record.routes.js](src/routes/record.routes.js)
  Financial record routes.
- [dashboard.routes.js](src/routes/dashboard.routes.js)
  Analytics and dashboard routes.
- [healthcheck.routes.js](src/routes/healthcheck.routes.js)
  Healthcheck route.

### [src/controllers](src/controllers)

Controllers translate HTTP requests into service calls and responses.

- [auth.controller.js](src/controllers/auth.controller.js)
  Handles register, login, logout, token refresh, password change, verification, forgot/reset flows.
- [user.controller.js](src/controllers/user.controller.js)
  Handles admin user creation, user listing, user detail fetch, user updates, and status updates.
- [record.controller.js](src/controllers/record.controller.js)
  Handles record CRUD endpoints.
- [dashboard.controller.js](src/controllers/dashboard.controller.js)
  Handles summary, categories, trends, recent activity, and extra insights endpoints.
- [healthcheck.controller.js](src/controllers/healthcheck.controller.js)
  Returns health status.

### [src/services](src/services)

This is where the main business logic lives.

- [auth.service.js](src/services/auth.service.js)
  Responsibilities:
  - create public users
  - create admin-provisioned users
  - login logic
  - token creation and refresh logic
  - logout logic
  - email verification flow
  - forgot/reset password flow
  - password change flow

- [user.service.js](src/services/user.service.js)
  Responsibilities:
  - list users
  - fetch user by ID
  - update user profile fields
  - activate/deactivate user

- [record.service.js](src/services/record.service.js)
  Responsibilities:
  - create records
  - fetch paginated records
  - apply filters
  - apply MongoDB full-text search
  - update records
  - soft-delete records
  - compute dashboard analytics

### [src/middlewares](src/middlewares)

Cross-cutting request handling logic.

- [auth.middleware.js](src/middlewares/auth.middleware.js)
  Responsibilities:
  - verify JWT
  - load authenticated user
  - block inactive users
  - enforce role-based access

- [validator.middleware.js](src/middlewares/validator.middleware.js)
  Collects validation errors and returns structured responses.

- [error.middleware.js](src/middlewares/error.middleware.js)
  Centralized error handling.

- [rate-limit.middleware.js](src/middlewares/rate-limit.middleware.js)
  Implements:
  - general API rate limiting
  - stricter auth rate limiting

### [src/validators](D:\My Projects\Financial Dashboard\src\validators)

Request validation rules using `express-validator`.

- [auth.validator.js](D:\My Projects\Financial Dashboard\src\validators\auth.validator.js)
  Validation for register, login, forgot/reset password, and password change.
- [user.validator.js](D:\My Projects\Financial Dashboard\src\validators\user.validator.js)
  Validation for admin user creation and user updates.
- [record.validator.js](D:\My Projects\Financial Dashboard\src\validators\record.validator.js)
  Validation for record creation and update.

### [src/utils](D:\My Projects\Financial Dashboard\src\utils)

Reusable helpers.

- [api-error.js](D:\My Projects\Financial Dashboard\src\utils\api-error.js)
  Custom error class.
- [api-response.js](D:\My Projects\Financial Dashboard\src\utils\api-response.js)
  Standard success response structure.
- [async-handler.js](D:\My Projects\Financial Dashboard\src\utils\async-handler.js)
  Wraps async controllers to forward errors automatically.
- [cookie-options.js](D:\My Projects\Financial Dashboard\src\utils\cookie-options.js)
  Shared cookie config for auth tokens.
- [mail.js](D:\My Projects\Financial Dashboard\src\utils\mail.js)
  Email transport and Mailgen templates.
- [query.js](D:\My Projects\Financial Dashboard\src\utils\query.js)
  Pagination parsing helper.

## Assignment Requirement Mapping

## 1. User And Role Management

Implemented with:

- [user.model.js](D:\My Projects\Financial Dashboard\src\models\user.model.js)
- [user.routes.js](D:\My Projects\Financial Dashboard\src\routes\user.routes.js)
- [user.controller.js](D:\My Projects\Financial Dashboard\src\controllers\user.controller.js)
- [user.service.js](D:\My Projects\Financial Dashboard\src\services\user.service.js)
- [auth.service.js](D:\My Projects\Financial Dashboard\src\services\auth.service.js)

What is covered:

- create users
- assign roles
- activate/deactivate users
- manage users
- restrict actions by role

Design note:

Public signup creates only `VIEWER` accounts. Role assignment and privileged user creation are admin-only.

## 2. Financial Records Management

Implemented with:

- [record.model.js](D:\My Projects\Financial Dashboard\src\models\record.model.js)
- [record.routes.js](D:\My Projects\Financial Dashboard\src\routes\record.routes.js)
- [record.controller.js](D:\My Projects\Financial Dashboard\src\controllers\record.controller.js)
- [record.service.js](D:\My Projects\Financial Dashboard\src\services\record.service.js)

What is covered:

- create record
- get records
- get single record
- update record
- soft-delete record
- filter by date, category, and type
- pagination
- full-text search on `category` and `notes`

## 3. Dashboard Summary APIs

Implemented with:

- [dashboard.routes.js](D:\My Projects\Financial Dashboard\src\routes\dashboard.routes.js)
- [dashboard.controller.js](D:\My Projects\Financial Dashboard\src\controllers\dashboard.controller.js)
- [record.service.js](D:\My Projects\Financial Dashboard\src\services\record.service.js)

Required analytics covered:

- total income
- total expenses
- net balance
- category-wise totals
- recent activity
- monthly trends
- weekly trends

Additional analytics included:

- total record count
- income count
- expense count
- average record amount
- top categories
- largest income record
- largest expense record

## 4. Access Control Logic

Implemented with:

- [auth.middleware.js](D:\My Projects\Financial Dashboard\src\middlewares\auth.middleware.js)
- route-level protection in:
  - [user.routes.js](D:\My Projects\Financial Dashboard\src\routes\user.routes.js)
  - [record.routes.js](D:\My Projects\Financial Dashboard\src\routes\record.routes.js)
  - [dashboard.routes.js](D:\My Projects\Financial Dashboard\src\routes\dashboard.routes.js)

Role policy:

- `VIEWER`
  Dashboard access only
- `ANALYST`
  Read records and analytics
- `ADMIN`
  Full management access

## 5. Validation And Error Handling

Implemented with:

- [auth.validator.js](D:\My Projects\Financial Dashboard\src\validators\auth.validator.js)
- [user.validator.js](D:\My Projects\Financial Dashboard\src\validators\user.validator.js)
- [record.validator.js](D:\My Projects\Financial Dashboard\src\validators\record.validator.js)
- [validator.middleware.js](D:\My Projects\Financial Dashboard\src\middlewares\validator.middleware.js)
- [error.middleware.js](D:\My Projects\Financial Dashboard\src\middlewares\error.middleware.js)
- [api-error.js](D:\My Projects\Financial Dashboard\src\utils\api-error.js)
- [api-response.js](D:\My Projects\Financial Dashboard\src\utils\api-response.js)

What is covered:

- structured success responses
- structured error responses
- request validation
- proper status codes
- centralized error propagation

## 6. Data Persistence

Implemented with:

- MongoDB
- Mongoose

Files involved:

- [db/index.js](D:\My Projects\Financial Dashboard\src\db\index.js)
- [user.model.js](D:\My Projects\Financial Dashboard\src\models\user.model.js)
- [record.model.js](D:\My Projects\Financial Dashboard\src\models\record.model.js)

Collections used:

- `users`
- `records`

## Security Features Added Beyond Core Requirement

Additional security-aware improvements:

- JWT-based authentication
- refresh token flow
- password hashing with bcrypt
- email verification and password reset flows
- global API rate limiting
- stricter rate limiting on auth routes
- public registration restricted to low-privilege role
- soft-delete strategy for records

## Important Function Responsibilities

Some important functions worth mentioning during submission:

- `registerUser()`
  In [auth.service.js](D:\My Projects\Financial Dashboard\src\services\auth.service.js)
  Handles public registration as `VIEWER`.

- `createUserByAdmin()`
  In [auth.service.js](D:\My Projects\Financial Dashboard\src\services\auth.service.js)
  Handles admin-created users with explicit role assignment.

- `loginUser()`
  In [auth.service.js](D:\My Projects\Financial Dashboard\src\services\auth.service.js)
  Validates credentials and issues access and refresh tokens.

- `generateAccessAndRefreshTokens()`
  In [auth.service.js](D:\My Projects\Financial Dashboard\src\services\auth.service.js)
  Central helper for auth token creation.

- `verifyJWT()`
  In [auth.middleware.js](D:\My Projects\Financial Dashboard\src\middlewares\auth.middleware.js)
  Verifies authentication and blocks inactive users.

- `authorizeRoles()`
  In [auth.middleware.js](D:\My Projects\Financial Dashboard\src\middlewares\auth.middleware.js)
  Enforces role-based access.

- `getRecords()`
  In [record.service.js](D:\My Projects\Financial Dashboard\src\services\record.service.js)
  Handles record listing with filters, pagination, and text search.

- `getDashboardSummary()`
  In [record.service.js](D:\My Projects\Financial Dashboard\src\services\record.service.js)
  Handles all major dashboard aggregations.

## Why This Structure Was Chosen

This structure was chosen to show backend design clarity:

- routes stay small and readable
- controllers stay thin
- services hold business rules
- models focus on schema and indexes
- middleware handles reusable request concerns
- validators keep input rules separate from logic

This makes the codebase easier to explain during submission and better aligned with the objective’s emphasis on maintainability and logical organization.

## Submission Notes

If you submit this project, the recommended files to include are:

- [README.md](D:\My Projects\Financial Dashboard\README.md)
- [SUBMISSION_DOCUMENTATION.md](D:\My Projects\Financial Dashboard\SUBMISSION_DOCUMENTATION.md)
- [.envexample](D:\My Projects\Financial Dashboard\.envexample) or [.env.example](D:\My Projects\Financial Dashboard\.env.example)

For manual evaluation, the reviewer can:

1. start the server
2. use Postman to test the auth flow
3. create or log in as an admin
4. create users and records
5. test role-based restrictions
6. test dashboard endpoints and text search

## Final Summary

This project demonstrates:

- backend architecture
- API organization
- MongoDB data modeling
- business logic separation
- RBAC
- authentication
- validation and error handling
- search and analytics
- security extras like rate limiting

It is designed not just to work, but to clearly show how the backend was structured to satisfy the assignment requirements.

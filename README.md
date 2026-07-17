# 🔐 RBAC with Express

A production-ready **Role-Based Access Control (RBAC)** REST API built with **Express 5**, **TypeScript**, and **MongoDB**. Features JWT-based authentication with access/refresh token rotation, multi-device session management, and role-based route protection.

---

## ✨ Features

- **JWT Authentication** — Short-lived access tokens + long-lived refresh tokens
- **Token Rotation** — Secure refresh token rotation with hashed storage
- **Role-Based Access Control** — Flexible middleware to restrict routes by role (`user`, `admin`)
- **Multi-Device Sessions** — Track and manage sessions across devices (device ID, name, IP, user agent)
- **Input Validation** — Request body validation using Zod schemas
- **Type-Safe Environment** — Zod-validated environment variables with strict TypeScript config
- **Colorized Logging** — HTTP request logger with color-coded methods and status codes via Chalk
- **Password Hashing** — Bcrypt-based password hashing with salt rounds

---

## 🛠️ Tech Stack

| Layer          | Technology                          |
| -------------- | ----------------------------------- |
| Runtime        | Node.js (ESM)                       |
| Framework      | Express 5                           |
| Language       | TypeScript 7 (strict mode)          |
| Database       | MongoDB via Mongoose 9              |
| Authentication | JSON Web Tokens (`jsonwebtoken`)    |
| Validation     | Zod 4                               |
| Password Hash  | Bcrypt                              |
| Dev Tools      | Nodemon, tsx                        |

---

## 📁 Project Structure

```
src/
├── index.ts                  # App entry point — Express setup, DB connect, routes
├── config/
│   ├── database.ts           # MongoDB connection via Mongoose
│   └── env.ts                # Zod-validated environment variables
├── controllers/
│   └── auth.controller.ts    # Signup, signin, refresh, logout, protected routes
├── middlewares/
│   ├── auth.middleware.ts     # Access token verification
│   ├── refresh.middleware.ts  # Refresh token verification + session lookup
│   ├── role.middleware.ts     # Role-based authorization guard
│   ├── validate.middleware.ts # Zod schema validation middleware
│   └── logger.middleware.ts   # Colorized HTTP request logger
├── models/
│   ├── user.model.ts         # User schema (name, email, role, hashedPassword)
│   └── refreshToken.model.ts # Refresh token / session schema with TTL index
├── routes/
│   └── auth.route.ts         # Route definitions for all auth endpoints
├── service/
│   ├── auth.service.ts       # Token generation, signing, user validation
│   └── user.service.ts       # User creation and lookup
├── types/
│   ├── express.d.ts          # Express Request augmentation (req.user)
│   └── user.types.ts         # Role type definition
├── utility/
│   └── jwt.ts                # Access/refresh token verification utilities
└── validators/
    └── auth.validator.ts     # Zod schemas for registration input
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** ≥ 18
- **MongoDB** instance (local or cloud)

### 1. Clone the repository

```bash
git clone <repository-url>
cd "RBAC with express"
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root:

```env
PORT=5000
DATABASE_URL=mongodb://admin:password@localhost:27017/your_db?authSource=admin
NODE_ENV=development

ACCESS_TOKEN_SECRET=<base64-encoded-secret-min-32-chars>
ACCESS_TOKEN_EXPIRES_IN=15m
REFRESH_TOKEN_SECRET=<base64-encoded-secret-min-32-chars>
REFRESH_TOKEN_EXPIRES_IN=7d
```

> **Tip:** Generate secrets with `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"`

### 4. Run the development server

```bash
npm run dev
```

The server will start on `http://localhost:5000` with hot-reload via Nodemon.

### 5. Build for production

```bash
npm run build
npm start
```

---

## 📡 API Endpoints

All endpoints are prefixed with `/api/auth`.

### Public Routes

| Method | Endpoint              | Description                     | Body                                        |
| ------ | --------------------- | ------------------------------- | ------------------------------------------- |
| `GET`  | `/api`                | Health check                    | —                                           |
| `POST` | `/api/auth/signup`    | Register a new user             | `{ name, email, password }`                 |
| `POST` | `/api/auth/signin`    | Sign in with email & password   | `{ email, password }`                       |

### Protected Routes (Access Token Required)

| Method | Endpoint                  | Description                          | Auth Header               |
| ------ | ------------------------- | ------------------------------------ | ------------------------- |
| `GET`  | `/api/auth/protected`     | Access a protected resource          | `Bearer <access_token>`   |
| `POST` | `/api/auth/logout-all`    | Revoke all sessions for the user     | `Bearer <access_token>`   |

### Admin-Only Routes (Access Token + Admin Role)

| Method | Endpoint              | Description              | Auth Header               |
| ------ | --------------------- | ------------------------ | ------------------------- |
| `POST` | `/api/auth/adroute`   | Admin-only resource      | `Bearer <access_token>`   |

### Refresh Token Routes

| Method | Endpoint              | Description                              | Body                                |
| ------ | --------------------- | ---------------------------------------- | ----------------------------------- |
| `POST` | `/api/auth/refresh`   | Rotate tokens (get new access + refresh) | `{ refreshToken: "Bearer <token>" }`|
| `POST` | `/api/auth/logout`    | Revoke current session                   | `{ refreshToken: "Bearer <token>" }`|

---

## 🔄 Authentication Flow

```
┌──────────┐     POST /signup or /signin      ┌──────────┐
│  Client  │ ──────────────────────────────▶  │  Server  │
│          │  ◀──────────────────────────────  │          │
│          │   { accessToken, refreshToken }   │          │
│          │                                   │          │
│          │  GET /protected                   │          │
│          │  Authorization: Bearer <access>   │          │
│          │ ──────────────────────────────▶   │          │
│          │  ◀──────────────────────────────  │          │
│          │   { protected data }              │          │
│          │                                   │          │
│          │  POST /refresh (when expired)     │          │
│          │  body: { refreshToken }           │          │
│          │ ──────────────────────────────▶   │          │
│          │  ◀──────────────────────────────  │          │
│          │   { new accessToken + refresh }   │          │
└──────────┘                                   └──────────┘
```

1. **Sign Up / Sign In** → Receive an access token (15m) and refresh token (7d)
2. **Access Protected Routes** → Send access token in `Authorization: Bearer <token>` header
3. **Token Expired** → Use refresh token to get a new token pair (old refresh token is rotated)
4. **Logout** → Revoke current session or all sessions

---

## 🛡️ Security Details

| Mechanism              | Implementation                                                    |
| ---------------------- | ----------------------------------------------------------------- |
| Password Storage       | Bcrypt hash with 10 salt rounds                                   |
| Access Token           | JWT signed with `ACCESS_TOKEN_SECRET`, 15-minute expiry           |
| Refresh Token          | JWT signed with `REFRESH_TOKEN_SECRET`, 7-day expiry              |
| Refresh Token Storage  | Bcrypt-hashed in DB — raw token is never persisted                |
| Token Rotation         | Old refresh token session is deleted on each refresh              |
| Session TTL            | MongoDB TTL index auto-expires sessions based on `expiresAt`      |
| Env Validation         | Zod enforces minimum 32-char secrets at startup                   |
| Input Validation       | Zod schemas validate and sanitize request bodies                  |

---

## 🧩 Middleware Pipeline

| Middleware      | Purpose                                                |
| --------------- | ------------------------------------------------------ |
| `logger`        | Logs HTTP method, URL, status code, and response time  |
| `validate`      | Validates request body against a Zod schema            |
| `authenticate`  | Verifies JWT access token and attaches `req.user`      |
| `authenticateRefreshToken` | Verifies refresh token and loads session   |
| `authorize`     | Checks `req.user.role` against allowed roles           |

---

## 📜 Available Scripts

| Script          | Command           | Description                                  |
| --------------- | ----------------- | -------------------------------------------- |
| `dev`           | `npm run dev`     | Start dev server with hot-reload (nodemon)   |
| `build`         | `npm run build`   | Compile TypeScript to `dist/`                |
| `start`         | `npm start`       | Run compiled production build                |

---

## 📝 License

ISC

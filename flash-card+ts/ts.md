# Flashcards App API Documentation

Type-safe flashcard application for students with JWT cookie authentication, collections, flashcards (front/back text + optional images), and study test mode using Express 5, TypeScript, Drizzle ORM (PostgreSQL), Zod, Multer, and Tailwind CSS + daisyUI.

## Project Structure

├── .env                       ← DATABASE_URL, PORT, JWT_SECRET, NODE_ENV
├── drizzle.config.ts          ← Drizzle Kit configuration
├── package.json
├── tsconfig.json              ← Server TypeScript config
├── tsconfig.client.json       ← Client TypeScript config
├── uploads/                   ← Uploaded card images land here (served at /uploads)
├── public/                    ← Static HTML pages, CSS, and compiled client JS
│   ├── css/
│   │   └── theme.css          ← Custom theme & design tokens
│   ├── js/                    ← Compiled client & shared TS output
│   ├── index.html             ← Dashboard (collections list, create/rename/delete)
│   ├── login.html             ← User sign-in form
│   ├── register.html          ← User registration form
│   ├── collection.html        ← Single collection view (cards CRUD + image upload)
│   └── test.html              ← Interactive flashcard study / test mode
└── src/
    ├── index.ts               ← Server entry point
    ├── app.ts                 ← Express app setup (middleware, static files, routes, error handler)
    ├── seed.ts                ← Demo user, collections, and flashcards
    ├── db/
    │   ├── index.ts           ← PostgreSQL pool & Drizzle instance
    │   └── schema.ts          ← Drizzle tables (users, collections, flashcards)
    ├── lib/
    │   ├── env.ts             ← Validated environment variables
    │   ├── errors.ts          ← ApplicationError subclasses (401, 403, 404, 409, 422)
    │   ├── mappers.ts         ← DB row → DTO mappers
    │   ├── ownership.ts       ← requireOwnedCollection, requireOwnedFlashcard
    │   └── upload.ts          ← Multer disk storage & image cleanup helpers
    ├── middleware/
    │   ├── checkAuth.ts       ← JWT cookie verification → req.user
    │   ├── validate.ts        ← Zod body & params validation middleware
    │   └── errorHandler.ts    ← Centralized error response handler
    ├── routes/
    │   ├── auth.routes.ts     ← Register, login, logout, me
    │   ├── collections.routes.ts ← Collections CRUD
    │   └── flashcards.routes.ts  ← Flashcards CRUD (with image uploads)
    ├── validation-schemas/
    │   ├── auth.ts            ← Zod schemas for auth & JWT payload
    │   ├── collections.ts     ← Zod schemas for collections & params
    │   └── flashcards.ts      ← Zod schemas for flashcards & params
    ├── shared/
    │   └── types.ts           ← Shared DTO & error response interfaces
    ├── types/
    │   └── express.d.ts       ← Express Request augmentation (req.user)
    └── client/                ← Frontend TypeScript sources

## Packages

npm install bcrypt cookie-parser drizzle-orm express jsonwebtoken multer pg zod
npm install -D @types/bcrypt @types/cookie-parser @types/express @types/jsonwebtoken @types/multer @types/node @types/pg drizzle-kit typescript

---

## Database Schema (`src/db/schema.ts`)

### `users`
- `id`: `serial` (Primary Key)
- `email`: `text` (not null, unique)
- `password_hash`: `text` (not null, bcrypt hashed)
- `created_at`: `timestamp` (with timezone, default `now()`, not null)

### `collections`
- `id`: `serial` (Primary Key)
- `user_id`: `integer` (not null, references `users.id` with `onDelete: "cascade"`)
- `title`: `text` (not null)
- `created_at`: `timestamp` (with timezone, default `now()`, not null)

### `flashcards`
- `id`: `serial` (Primary Key)
- `collection_id`: `integer` (not null, references `collections.id` with `onDelete: "cascade"`)
- `front_text`: `text` (not null)
- `front_image_path`: `text` (nullable, uploaded filename)
- `back_text`: `text` (not null)
- `back_image_path`: `text` (nullable, uploaded filename)
- `created_at`: `timestamp` (with timezone, default `now()`, not null)
- `updated_at`: `timestamp` (with timezone, default `now()`, not null)

---

## Frontend Architecture & Conventions

- **Static Serving**: Express serves `public/` at `/` and `uploads/` at `/uploads`.
- **Client TypeScript**: Client scripts in `src/client/` compile to `public/js/` via `tsconfig.client.json`.
- **Auth Cookie**: Authentication uses an `HttpOnly` JWT cookie named `flashcards_token` (7-day expiry).
- **Error Format**: All API errors return `{ "error": string, "details"?: unknown }`.

---

## Page Routes (`public/`)

| Method | Path | Description |
|---|---|---|
| `GET` | `/` (`index.html`) | User collections dashboard (create, rename, delete collections) |
| `GET` | `/login.html` | User sign-in form |
| `GET` | `/register.html` | User registration form |
| `GET` | `/collection.html?id=:collectionId` | Collection detail view with flashcards list, create/edit/delete modals, and image uploads |
| `GET` | `/test.html?id=:collectionId` | Interactive flashcard study & test mode for a collection |

---

## Detailed API Routes

---

### 1. Auth Routes (`/api/auth`)

#### POST `/api/auth/register`

Register a new user account. Automatically sets the `flashcards_token` HTTP-only JWT cookie upon success.

- **Content-Type**: `application/json`
- **Auth**: None

**Request Body:**

| Field | Type | Required | Description |
|---|---|---|---|
| `email` | string | Yes | Valid email format (trimmed, converted to lowercase) |
| `password` | string | Yes | Min 6 characters, max 128 characters |

{
  "email": "student@example.com",
  "password": "password123"
}

**Success Response (201 Created):**

*Sets Cookie: `flashcards_token=<jwt>; HttpOnly; SameSite=Lax; Max-Age=604800`*

{
  "user": {
    "id": 1,
    "email": "student@example.com",
    "createdAt": "2026-11-23T12:00:00.000Z"
  }
}

**Error Response (409 Conflict):**

{
  "error": "Email is already registered"
}

**Error Response (422 Unprocessable Entity):**

{
  "error": "Invalid request body",
  "details": {
    "errors": [],
    "properties": {
      "password": {
        "errors": ["Password must be at least 6 characters"]
      }
    }
  }
}

---

#### POST `/api/auth/login`

Authenticate with email and password. Sets the `flashcards_token` HTTP-only JWT cookie valid for 7 days.

- **Content-Type**: `application/json`
- **Auth**: None

**Request Body:**

{
  "email": "student@example.com",
  "password": "password123"
}

**Success Response (200 OK):**

*Sets Cookie: `flashcards_token=<jwt>; HttpOnly; SameSite=Lax; Max-Age=604800`*

{
  "user": {
    "id": 1,
    "email": "student@example.com",
    "createdAt": "2026-11-23T12:00:00.000Z"
  }
}

**Error Response (401 Unauthorized):**

{
  "error": "Invalid email or password"
}

---

#### POST `/api/auth/logout`

Clear the `flashcards_token` authentication cookie.

- **Content-Type**: Any
- **Auth**: None

**Success Response (200 OK):**

*Clears Cookie: `flashcards_token`*

{
  "ok": true
}

---

#### GET `/api/auth/me`

Fetch the currently authenticated user's profile from the `flashcards_token` cookie.

- **Content-Type**: None
- **Auth**: Required (`flashcards_token` cookie)

**Success Response (200 OK):**

{
  "user": {
    "id": 1,
    "email": "student@example.com",
    "createdAt": "2026-11-23T12:00:00.000Z"
  }
}

**Error Response (401 Unauthorized):**

{
  "error": "Authentication required"
}

---

### 2. Collections Routes (`/api/collections`)

All collection routes require authentication (`flashcards_token` cookie) and are scoped to the authenticated user.

#### GET `/api/collections`

List all collections owned by the authenticated user, ordered newest first, including `cardCount` for each collection.

- **Auth**: Required (`flashcards_token` cookie)

**Success Response (200 OK):**

{
  "collections": [
    {
      "id": 1,
      "userId": 1,
      "title": "Biology Chapter 1",
      "cardCount": 12,
      "createdAt": "2026-11-23T12:00:00.000Z"
    }
  ]
}

---

#### GET `/api/collections/:collectionId`

Retrieve a single collection owned by the authenticated user, including its `cardCount`.

- **URL Params**: `collectionId` (positive integer)
- **Auth**: Required (`flashcards_token` cookie)

**Success Response (200 OK):**

{
  "collection": {
    "id": 1,
    "userId": 1,
    "title": "Biology Chapter 1",
    "cardCount": 12,
    "createdAt": "2026-11-23T12:00:00.000Z"
  }
}

**Error Response (404 Not Found):**

{
  "error": "Collection not found"
}

**Error Response (422 Unprocessable Entity):**

{
  "error": "Invalid route parameters",
  "details": {
    "errors": [],
    "properties": {
      "collectionId": {
        "errors": ["Invalid collection ID"]
      }
    }
  }
}

---

#### POST `/api/collections`

Create a new flashcard collection for the authenticated user.

- **Content-Type**: `application/json`
- **Auth**: Required (`flashcards_token` cookie)

**Request Body:**

| Field | Type | Required | Description |
|---|---|---|---|
| `title` | string | Yes | Trimmed, min 1 character, max 100 characters |

{
  "title": "Organic Chemistry"
}

**Success Response (201 Created):**

{
  "collection": {
    "id": 2,
    "userId": 1,
    "title": "Organic Chemistry",
    "cardCount": 0,
    "createdAt": "2026-11-23T12:05:00.000Z"
  }
}

**Error Response (422 Unprocessable Entity):**

{
  "error": "Invalid request body",
  "details": {
    "errors": [],
    "properties": {
      "title": {
        "errors": ["Title is required"]
      }
    }
  }
}

---

#### PATCH `/api/collections/:collectionId`

Rename an existing collection owned by the authenticated user.

- **Content-Type**: `application/json`
- **URL Params**: `collectionId` (positive integer)
- **Auth**: Required (`flashcards_token` cookie)

**Request Body:**

| Field | Type | Required | Description |
|---|---|---|---|
| `title` | string | Yes | Trimmed, min 1 character, max 100 characters |

{
  "title": "Organic Chemistry II"
}

**Success Response (200 OK):**

{
  "collection": {
    "id": 2,
    "userId": 1,
    "title": "Organic Chemistry II",
    "cardCount": 0,
    "createdAt": "2026-11-23T12:05:00.000
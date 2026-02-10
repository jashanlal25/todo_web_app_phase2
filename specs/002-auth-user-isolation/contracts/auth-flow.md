# Auth Flow Contract: Authentication, Authorization, and User Isolation

**Branch**: `002-auth-user-isolation` | **Date**: 2026-02-01

## Overview

Authentication is managed by Better Auth on the frontend. The backend
only verifies JWT tokens. This document defines the contract between
frontend and backend for authentication and authorization.

## Authentication Endpoints (Frontend — Better Auth)

Better Auth exposes these endpoints on the Next.js frontend at
`/api/auth/*`. They are NOT on the FastAPI backend.

### Signup

```
POST /api/auth/sign-up/email
```

**Request Body**:
```json
{
  "email": "user@example.com",
  "password": "securepass123",
  "name": "User Name"
}
```

**Success Response**: Better Auth creates user + session, sets session
cookie, returns user object with session token.

**Error Responses**:
- Email already registered → error indicating email in use
- Invalid email format → validation error
- Password too short → validation error

### Sign In

```
POST /api/auth/sign-in/email
```

**Request Body**:
```json
{
  "email": "user@example.com",
  "password": "securepass123"
}
```

**Success Response**: Better Auth verifies credentials, creates session,
returns user object with session token (JWT).

**Error Responses**:
- Invalid credentials → generic "Invalid credentials" error (does not
  reveal whether email or password was wrong)

### Sign Out

```
POST /api/auth/sign-out
```

**Request**: Includes session cookie.

**Success Response**: Session terminated, cookie cleared.

### Get Session

```
GET /api/auth/get-session
```

**Request**: Includes session cookie.

**Success Response**: Returns current session with user info and token.

**Error Response**: No active session → null/empty response.

## Backend Authorization Contract

### Token Transmission

The frontend MUST attach the JWT to every backend API request:

```
Authorization: Bearer <jwt_token>
```

The frontend `lib/api.ts` helper retrieves the token from Better Auth's
session and includes it in the header.

### Token Verification (Backend)

The backend's `get_current_user` dependency performs:

1. Extract `Authorization` header from request
2. Verify format is `Bearer <token>`
3. Decode JWT using `JWT_SECRET` and `JWT_ALGORITHM`
4. Verify signature is valid
5. Verify `exp` claim is in the future
6. Extract `sub` claim as user_id
7. Return user_id string

**On failure at any step**: Raise HTTP 401 with
`{ "detail": "Not authenticated" }`

### User-Scoped Data Access

After `get_current_user` returns the user_id:

1. Service methods receive `user_id` as parameter
2. All database queries include `WHERE user_id = <user_id>`
3. Single-resource lookups (get, update, delete) check ownership
4. If resource belongs to different user → return 404 (not 403)

## Error Response Contract

All auth-related errors follow the project-wide format:

| Scenario                   | Status | Body                                  |
|---------------------------|--------|---------------------------------------|
| No Authorization header    | 401    | `{ "detail": "Not authenticated" }`   |
| Invalid Bearer format      | 401    | `{ "detail": "Not authenticated" }`   |
| Invalid JWT signature      | 401    | `{ "detail": "Not authenticated" }`   |
| Expired JWT                | 401    | `{ "detail": "Not authenticated" }`   |
| Access to other user's resource | 404 | `{ "detail": "Task not found" }`  |

**Security rule**: All token-related failures return the same message
to prevent attackers from distinguishing failure types.

## Frontend Error Handling Contract

The frontend `lib/api.ts` helper MUST:

1. On 401 response from backend → redirect to `/login` with "Session
   expired" message
2. On network error → display "Unable to connect to server" message
3. On 404 → display "Not found" message
4. On 422 → display validation error details from response body

## Shared Secret Contract

| Component | Environment Variable  | Value                |
|-----------|-----------------------|----------------------|
| Frontend  | BETTER_AUTH_SECRET    | Shared secret string |
| Backend   | JWT_SECRET            | Same shared secret   |

These MUST be identical. If they differ, all backend token verification
fails with 401.

## CORS Contract

The backend MUST allow requests from the frontend origin:

- `Access-Control-Allow-Origin`: `http://localhost:3000`
- `Access-Control-Allow-Methods`: `GET, POST, PUT, PATCH, DELETE, OPTIONS`
- `Access-Control-Allow-Headers`: `Authorization, Content-Type`
- `Access-Control-Allow-Credentials`: `true`

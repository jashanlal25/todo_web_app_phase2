# API Contracts: Core Full-Stack Todo Web Application

**Branch**: `001-core-todo-webapp` | **Date**: 2026-02-01
**Base URL**: `http://localhost:8000/api/v1`

## Authentication

All task endpoints require the `Authorization: Bearer <jwt_token>`
header. Auth endpoints (signup/signin) are handled by Better Auth on
the frontend (`/api/auth/*`).

## Endpoints

### Tasks

#### List Tasks

```
GET /api/v1/tasks
```

**Headers**: `Authorization: Bearer <token>`

**Response 200**:
```json
{
  "tasks": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "user_id": "better-auth-user-id",
      "title": "Buy groceries",
      "description": "Milk, eggs, bread",
      "is_completed": false,
      "created_at": "2026-02-01T12:00:00Z",
      "updated_at": "2026-02-01T12:00:00Z"
    }
  ]
}
```

**Response 401**:
```json
{ "detail": "Not authenticated" }
```

**Behavior**: Returns all tasks belonging to the authenticated user,
ordered by `created_at` descending (newest first).

---

#### Get Task

```
GET /api/v1/tasks/{task_id}
```

**Headers**: `Authorization: Bearer <token>`
**Path Parameters**: `task_id` (UUID)

**Response 200**:
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "user_id": "better-auth-user-id",
  "title": "Buy groceries",
  "description": "Milk, eggs, bread",
  "is_completed": false,
  "created_at": "2026-02-01T12:00:00Z",
  "updated_at": "2026-02-01T12:00:00Z"
}
```

**Response 404**:
```json
{ "detail": "Task not found" }
```

**Behavior**: Returns the task if it belongs to the authenticated user.
Returns 404 if the task does not exist OR belongs to another user
(prevents information leakage per edge case spec).

---

#### Create Task

```
POST /api/v1/tasks
```

**Headers**: `Authorization: Bearer <token>`
**Content-Type**: `application/json`

**Request Body**:
```json
{
  "title": "Buy groceries",
  "description": "Milk, eggs, bread"
}
```

| Field       | Type   | Required | Constraints         |
|-------------|--------|----------|---------------------|
| title       | string | Yes      | 1–255 characters    |
| description | string | No       | 0–2000 characters   |

**Response 201**:
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "user_id": "better-auth-user-id",
  "title": "Buy groceries",
  "description": "Milk, eggs, bread",
  "is_completed": false,
  "created_at": "2026-02-01T12:00:00Z",
  "updated_at": "2026-02-01T12:00:00Z"
}
```

**Response 422**:
```json
{
  "detail": [
    {
      "loc": ["body", "title"],
      "msg": "String should have at least 1 character",
      "type": "string_too_short"
    }
  ]
}
```

**Behavior**: Creates a new task assigned to the authenticated user.
Sets `is_completed` to `false`, `created_at` and `updated_at` to
current timestamp.

---

#### Update Task

```
PUT /api/v1/tasks/{task_id}
```

**Headers**: `Authorization: Bearer <token>`
**Content-Type**: `application/json`
**Path Parameters**: `task_id` (UUID)

**Request Body**:
```json
{
  "title": "Buy groceries (updated)",
  "description": "Milk, eggs, bread, butter"
}
```

| Field       | Type   | Required | Constraints         |
|-------------|--------|----------|---------------------|
| title       | string | Yes      | 1–255 characters    |
| description | string | No       | 0–2000 characters   |

**Response 200**:
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "user_id": "better-auth-user-id",
  "title": "Buy groceries (updated)",
  "description": "Milk, eggs, bread, butter",
  "is_completed": false,
  "created_at": "2026-02-01T12:00:00Z",
  "updated_at": "2026-02-01T12:30:00Z"
}
```

**Response 404**:
```json
{ "detail": "Task not found" }
```

**Behavior**: Updates the task if it belongs to the authenticated user.
Updates `updated_at` to current timestamp. Returns 404 if task does not
exist or belongs to another user.

---

#### Toggle Task Completion

```
PATCH /api/v1/tasks/{task_id}/toggle
```

**Headers**: `Authorization: Bearer <token>`
**Path Parameters**: `task_id` (UUID)

**Request Body**: None

**Response 200**:
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "user_id": "better-auth-user-id",
  "title": "Buy groceries",
  "description": "Milk, eggs, bread",
  "is_completed": true,
  "created_at": "2026-02-01T12:00:00Z",
  "updated_at": "2026-02-01T13:00:00Z"
}
```

**Response 404**:
```json
{ "detail": "Task not found" }
```

**Behavior**: Flips `is_completed` from `false` to `true` or vice
versa. Updates `updated_at` to current timestamp.

---

#### Delete Task

```
DELETE /api/v1/tasks/{task_id}
```

**Headers**: `Authorization: Bearer <token>`
**Path Parameters**: `task_id` (UUID)

**Response 204**: No content

**Response 404**:
```json
{ "detail": "Task not found" }
```

**Behavior**: Permanently deletes the task if it belongs to the
authenticated user. Returns 404 if task does not exist or belongs to
another user.

---

### Health Check

#### Health

```
GET /api/v1/health
```

**Headers**: None required

**Response 200**:
```json
{ "status": "healthy" }
```

**Behavior**: Returns health status. Does NOT require authentication.
This is the only unauthenticated endpoint on the backend.

## Error Response Format

All error responses follow this structure:

```json
{
  "detail": "Human-readable error message"
}
```

| Status Code | Meaning                    | When Used                          |
|-------------|----------------------------|------------------------------------|
| 400         | Bad Request                | Malformed request body             |
| 401         | Unauthorized               | Missing or invalid JWT             |
| 404         | Not Found                  | Resource not found or access denied|
| 422         | Unprocessable Entity       | Validation failure (Pydantic)      |
| 500         | Internal Server Error      | Unexpected server error            |

## CORS Configuration

The backend MUST allow requests from the frontend origin
(`http://localhost:3000` in development). CORS headers:

- `Access-Control-Allow-Origin`: `http://localhost:3000`
- `Access-Control-Allow-Methods`: `GET, POST, PUT, PATCH, DELETE, OPTIONS`
- `Access-Control-Allow-Headers`: `Authorization, Content-Type`
- `Access-Control-Allow-Credentials`: `true`

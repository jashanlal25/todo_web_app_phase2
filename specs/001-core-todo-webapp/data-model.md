# Data Model: Core Full-Stack Todo Web Application

**Branch**: `001-core-todo-webapp` | **Date**: 2026-02-01

## Entities

### User

Better Auth manages the user table. The fields below represent what
Better Auth creates and what the backend needs to reference.

| Field        | Type         | Constraints                      |
|-------------|-------------|----------------------------------|
| id          | VARCHAR(36) | PRIMARY KEY (Better Auth ID)     |
| email       | VARCHAR(255)| UNIQUE, NOT NULL                 |
| name        | VARCHAR(255)| NOT NULL                         |
| createdAt   | TIMESTAMP   | NOT NULL, DEFAULT NOW()          |
| updatedAt   | TIMESTAMP   | NOT NULL, DEFAULT NOW()          |

**Note**: Better Auth manages additional fields (emailVerified, image,
etc.) in its own `user` table. The backend reads the user ID from the
JWT token and uses it to filter tasks. The backend does NOT manage the
user table directly.

### Task

| Field        | Type          | Constraints                      |
|-------------|--------------|----------------------------------|
| id          | UUID         | PRIMARY KEY, DEFAULT uuid_generate_v4() |
| user_id     | VARCHAR(36)  | NOT NULL, FK → user.id ON DELETE CASCADE |
| title       | VARCHAR(255) | NOT NULL                         |
| description | VARCHAR(2000)| NULLABLE, DEFAULT NULL           |
| is_completed| BOOLEAN      | NOT NULL, DEFAULT FALSE          |
| created_at  | TIMESTAMP    | NOT NULL, DEFAULT NOW()          |
| updated_at  | TIMESTAMP    | NOT NULL, DEFAULT NOW()          |

### Indexes

| Table | Index Name          | Columns   | Type   | Rationale                     |
|-------|---------------------|-----------|--------|-------------------------------|
| task  | ix_task_user_id     | user_id   | B-tree | Every query filters by user   |
| user  | ix_user_email       | email     | B-tree | Login lookups (Better Auth)   |

### Relationships

```text
User (1) ──── owns ────> (0..*) Task
```

- A user owns zero or more tasks.
- A task belongs to exactly one user.
- Deleting a user cascades to delete all their tasks.

## State Transitions

### Task Completion

```text
        toggle()          toggle()
PENDING ────────> COMPLETED ────────> PENDING
```

- `is_completed = false` → PENDING
- `is_completed = true`  → COMPLETED
- Toggle is idempotent: calling toggle always flips the current state.

## Validation Rules

| Field            | Rule                                    | Source   |
|------------------|-----------------------------------------|----------|
| task.title       | Required, 1–255 characters              | FR-004   |
| task.description | Optional, 0–2000 characters             | FR-004   |
| user.email       | Required, valid email format, unique    | FR-001   |
| user.password    | Required, minimum 8 characters          | Assumption |

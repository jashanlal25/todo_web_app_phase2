# Data Model: Authentication, Authorization, and User Isolation

**Branch**: `002-auth-user-isolation` | **Date**: 2026-02-01

## Entities

### User (Managed by Better Auth)

Better Auth creates and manages the user table. The backend does NOT
write to this table. The backend only reads the user ID from the JWT
token's `sub` claim.

| Field           | Type         | Constraints                      |
|----------------|-------------|----------------------------------|
| id             | VARCHAR(36) | PRIMARY KEY (Better Auth ID)     |
| email          | VARCHAR(255)| UNIQUE, NOT NULL                 |
| name           | VARCHAR(255)| NOT NULL                         |
| emailVerified  | BOOLEAN     | NOT NULL, DEFAULT FALSE          |
| image          | VARCHAR(255)| NULLABLE                         |
| createdAt      | TIMESTAMP   | NOT NULL, DEFAULT NOW()          |
| updatedAt      | TIMESTAMP   | NOT NULL, DEFAULT NOW()          |

**Note**: Better Auth may create additional tables (session, account,
verification) for its internal management. These are opaque to the
backend.

### Session (Managed by Better Auth)

| Field           | Type         | Constraints                      |
|----------------|-------------|----------------------------------|
| id             | VARCHAR(36) | PRIMARY KEY                      |
| userId         | VARCHAR(36) | FK → user.id                     |
| token          | TEXT        | NOT NULL (JWT)                   |
| expiresAt      | TIMESTAMP   | NOT NULL                         |
| ipAddress      | VARCHAR(45) | NULLABLE                         |
| userAgent      | TEXT        | NULLABLE                         |
| createdAt      | TIMESTAMP   | NOT NULL, DEFAULT NOW()          |
| updatedAt      | TIMESTAMP   | NOT NULL, DEFAULT NOW()          |

**Note**: The session table is managed entirely by Better Auth. The
backend never reads or writes to it. It is listed here for completeness.

### JWT Token (Stateless — Not Stored)

The JWT is not a database entity. It is a signed, stateless token
passed in HTTP headers.

| Claim | Type   | Description                        |
|-------|--------|------------------------------------|
| sub   | string | User ID (matches user.id)          |
| iat   | number | Issued-at timestamp (Unix epoch)   |
| exp   | number | Expiration timestamp (Unix epoch)  |

## Relationships

```text
User (1) ──── has ────> (0..*) Session  [managed by Better Auth]
User (1) ──── owns ───> (0..*) Task     [enforced by backend via JWT]
```

- Better Auth manages the User ↔ Session relationship.
- The backend enforces User ↔ Task ownership using the JWT `sub` claim.
- The backend never joins on the session table.

## Authorization Flow (Data Perspective)

```text
1. Frontend: Better Auth creates User + Session rows
2. Frontend: Better Auth issues JWT with sub=user.id
3. Frontend: API helper attaches JWT to request
4. Backend:  get_current_user verifies JWT, extracts sub → user_id
5. Backend:  Service method queries: WHERE task.user_id = user_id
6. Backend:  Returns only matching tasks (or 404 if wrong user)
```

## Validation Rules

| Field         | Rule                                    | Source   |
|---------------|-----------------------------------------|----------|
| user.email    | Required, valid email format, unique    | FR-001   |
| user.password | Required, minimum 8 characters          | FR-001   |
| JWT.sub       | Must be a non-empty string              | FR-007   |
| JWT.exp       | Must be in the future                   | FR-005   |

## Security Constraints

| Constraint                          | Enforcement Point          | Source   |
|------------------------------------|---------------------------|----------|
| User ID from token only            | get_current_user dependency| FR-007   |
| All queries scoped by user_id      | Service layer WHERE clause | FR-008   |
| Cross-user access returns 404      | Service layer              | FR-009   |
| Generic error messages             | HTTPException messages     | FR-003   |
| No sensitive info in errors        | All error responses        | FR-012   |

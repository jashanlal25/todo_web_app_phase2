# Research: Core Full-Stack Todo Web Application

**Branch**: `001-core-todo-webapp` | **Date**: 2026-02-01

## R1: Task Identifier Strategy (UUID vs Numeric ID)

**Decision**: UUID v4 for task identifiers.

**Rationale**: UUIDs prevent enumeration attacks (a user cannot guess
another user's task IDs by incrementing). They are safe for use in URLs
and do not leak creation order or volume. SQLModel and PostgreSQL both
support UUID natively via `uuid.uuid4()` and the `UUID` column type.

**Alternatives considered**:
- Auto-incrementing integer: simpler, but exposes creation order and
  enables ID guessing. Rejected per Constitution Principle III (Security
  by Design).
- ULID/CUID: sortable UUIDs; unnecessary complexity for Phase II where
  tasks are sorted by `created_at` timestamp. Rejected per Principle V
  (Incremental Evolution).

## R2: API Design Style

**Decision**: RESTful JSON API under `/api/v1/` prefix. Resource-based
routes, standard HTTP methods, plural nouns.

**Rationale**: REST is the simplest pattern that satisfies all spec
requirements. The `/v1/` prefix enables future versioning without
breaking Phase II clients. Aligns with Constitution Principle IV
(Deterministic Behavior) — predictable URL patterns.

**Alternatives considered**:
- GraphQL: more flexible querying, but adds complexity beyond Phase II
  needs (only one entity, no relationships to traverse). Rejected per
  Principle V.
- RPC-style (`/createTask`, `/deleteTask`): non-standard, harder to
  document. Rejected per Principle IV.

## R3: Database Schema Design and Indexing

**Decision**: Two tables (`user`, `task`) with indexes on
`task.user_id` and `user.email`. Foreign key from `task.user_id` to
`user.id` with `ON DELETE CASCADE`.

**Rationale**: The spec defines exactly two entities with a one-to-many
relationship. Index on `user_id` is critical because every task query
filters by the authenticated user's ID. Index on `email` supports login
lookups. CASCADE delete ensures orphan tasks are cleaned up if a user
account is removed.

**Alternatives considered**:
- Separate `completed_tasks` table: unnecessary normalization for a
  boolean field. Rejected per Principle VI.
- Soft delete (is_deleted flag): not specified in Phase II scope.
  Rejected per Principle V.

## R4: Error Handling Patterns

**Decision**: Backend returns `{ "detail": "message" }` with
appropriate HTTP status codes. Frontend displays user-friendly messages
mapped from backend error responses.

**Rationale**: Spec FR-011 mandates consistent error format. FastAPI's
`HTTPException` natively produces this format. Frontend catches HTTP
errors and maps status codes to user messages.

**Error code mapping**:
- 400: Validation error (invalid input)
- 401: Unauthorized (missing/expired JWT)
- 404: Resource not found (also used for access-denied per edge case)
- 422: Unprocessable entity (Pydantic validation failure)
- 500: Internal server error

**Alternatives considered**:
- Problem Details RFC 7807: more structured but adds complexity without
  Phase II benefit. Deferred to Phase III.

## R5: Auth Enforcement Location

**Decision**: FastAPI dependency injection middleware. A single
`get_current_user` dependency extracts and verifies the JWT from the
`Authorization: Bearer <token>` header. Applied to all task routes via
router-level dependency.

**Rationale**: Dependency injection is FastAPI's idiomatic pattern. A
router-level dependency ensures no route can accidentally skip auth
(Constitution Principle III). The dependency decodes the JWT using the
shared secret (`JWT_SECRET`) and returns the user ID.

**Alternatives considered**:
- Per-route decorator: error-prone; a developer could forget to apply
  it. Rejected per Principle III.
- Global middleware: would also protect health/docs endpoints
  unnecessarily. Rejected as overly broad.

## R6: Better Auth + JWT Integration Pattern

**Decision**: Better Auth runs on the Next.js frontend and handles
signup/signin, session management, and JWT issuance. The JWT is included
in API requests to the FastAPI backend via `Authorization: Bearer`
header. Backend verifies the JWT signature using the shared secret
(`BETTER_AUTH_SECRET` = `JWT_SECRET`).

**Rationale**: Better Auth is a full-featured auth library for Next.js
that handles password hashing, session storage, and token issuance.
The backend only needs to verify tokens, not manage auth state. This
cleanly separates auth management (frontend) from auth enforcement
(backend), per Constitution Principle II.

**Alternatives considered**:
- Backend-managed auth (FastAPI issues tokens): would duplicate auth
  logic and violate the tech stack constraint (Better Auth specified).
- OAuth2 with external provider: out of scope for Phase II.

## R7: Frontend State Management

**Decision**: React Server Components for initial data fetching, Client
Components with `useState`/`useEffect` for interactive state. No
external state management library.

**Rationale**: The application has a single page (task dashboard) with
straightforward state (list of tasks). React's built-in state is
sufficient. Server Components enable initial server-side rendering.
Adding Redux/Zustand would violate Principle V (no over-engineering).

**Alternatives considered**:
- Redux/Zustand: unnecessary for a single-entity CRUD app. Rejected.
- React Query/SWR: useful for caching but adds dependency; direct
  `fetch` calls are sufficient for Phase II.

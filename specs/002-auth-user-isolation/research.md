# Research: Authentication, Authorization, and User Isolation

**Branch**: `002-auth-user-isolation` | **Date**: 2026-02-01

## R1: JWT Verification Approach

**Decision**: FastAPI dependency injection via `get_current_user`
function applied as a router-level dependency on protected routers.

**Rationale**: Dependency injection is FastAPI's idiomatic auth pattern.
Router-level application ensures every endpoint on the router is
protected without per-route decoration. A single function handles
token extraction, signature verification, and expiration check.

**Alternatives considered**:
- Per-route dependency: requires explicitly adding the dependency to
  each endpoint. Error-prone; a developer could forget one. Rejected
  per Constitution Principle III.
- Global ASGI middleware: would protect all routes including health
  check and docs. Requires exception lists. More complex, less
  targeted. Rejected per Principle V.
- Custom decorator: non-standard for FastAPI; dependency injection is
  the framework's recommended approach. Rejected.

## R2: Token Attachment Method

**Decision**: Frontend API helper (`lib/api.ts`) reads the Better Auth
session, extracts the JWT, and attaches it as an `Authorization: Bearer
<token>` header on every request to the backend.

**Rationale**: Bearer token in the Authorization header is the standard
RFC 6750 pattern. It works with CORS, is framework-agnostic, and is
what FastAPI expects for OAuth2-style authentication.

**Alternatives considered**:
- Cookie-based: requires `httpOnly` cookie configuration, CSRF
  protection, and same-origin or proxy setup. More complex for a
  cross-origin frontend/backend split. Rejected per Principle V.
- Custom header (e.g., `X-Auth-Token`): non-standard, not recognized
  by OpenAPI/Swagger tooling. Rejected per Principle IV.
- Query parameter: exposes token in URLs, logs, and browser history.
  Security risk. Rejected per Principle III.

## R3: JWT Claim Structure

**Decision**: The backend requires the following JWT claims:
- `sub` (subject): The user's unique identifier (Better Auth user ID)
- `iat` (issued at): Token issuance timestamp
- `exp` (expiration): Token expiration timestamp

The backend reads `sub` to identify the user. All other claims are
ignored.

**Rationale**: `sub`, `iat`, and `exp` are standard JWT claims per
RFC 7519. Better Auth includes these by default. The backend only needs
the user identifier to scope queries.

**Alternatives considered**:
- Including `email` in claims: unnecessary; the backend identifies
  users by ID, not email. Adding email would increase token size
  without benefit. Rejected.
- Custom claims (e.g., `role`): out of scope; Phase II has a single
  user role. Rejected per Principle V.

## R4: Error Response Structure for Auth Failures

**Decision**: All auth errors return `{ "detail": "message" }` with
HTTP 401 status code. Error messages are generic and do not reveal
internal details.

**Error messages**:
- Missing token: `{ "detail": "Not authenticated" }` → 401
- Invalid/tampered token: `{ "detail": "Not authenticated" }` → 401
- Expired token: `{ "detail": "Not authenticated" }` → 401
- Login failure: `{ "detail": "Invalid credentials" }` → 401

**Rationale**: Consistent with the project-wide error format (spec
FR-011). Using the same message for all token failures prevents
attackers from distinguishing between token states. FastAPI's
`HTTPException` natively produces this format.

**Alternatives considered**:
- Distinct messages per failure type (e.g., "Token expired" vs "Token
  invalid"): leaks information about token state. Rejected per spec
  FR-012 and Principle III.
- WWW-Authenticate header with error codes: adds complexity without
  Phase II benefit. Deferred.

## R5: Prevention of Client-Controlled Identity Injection

**Decision**: The backend's `get_current_user` dependency is the SOLE
source of user identity. Service methods accept `user_id` as a
parameter that comes exclusively from this dependency. No endpoint
reads `user_id` from request body, path parameters, or query strings
for authorization purposes.

**Enforcement pattern**:
```
Router → get_current_user (from JWT) → user_id → Service method
```

The service method uses `user_id` in its WHERE clause:
```
WHERE task.user_id = <user_id from JWT>
```

**Rationale**: If user_id were accepted from the client, a user could
supply another user's ID and access their data. This pattern ensures
identity is always server-verified (spec FR-007).

**Alternatives considered**:
- URL-based user_id (e.g., `/users/{user_id}/tasks`): requires
  comparing URL user_id with JWT user_id — adds a check that could
  be forgotten. Rejected; simpler to never accept client user_id.
- Request body user_id: same risk. Rejected.

## R6: Better Auth Session-to-JWT Bridge

**Decision**: Better Auth stores session data including a JWT. The
frontend `lib/api.ts` helper retrieves the session token using Better
Auth's `useSession` or `getSession` API, then includes it in the
`Authorization: Bearer` header for backend requests.

**Rationale**: Better Auth manages the full auth lifecycle (signup,
signin, session persistence, token issuance). The frontend only needs
to extract the token from the session object and forward it. This
avoids duplicating any auth logic.

**Alternatives considered**:
- Manual JWT creation on frontend: would bypass Better Auth and require
  implementing signing logic. Violates the tech stack constraint.
- Storing JWT in localStorage manually: Better Auth already handles
  session storage. Manual storage adds complexity and potential
  security issues. Rejected.

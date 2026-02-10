# Implementation Plan: Authentication, Authorization, and User Isolation

**Branch**: `002-auth-user-isolation` | **Date**: 2026-02-01 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/002-auth-user-isolation/spec.md`

## Summary

Implement a JWT-based authentication and authorization system where
Better Auth on the Next.js frontend handles user signup/signin and
issues JWT tokens. The FastAPI backend verifies tokens on every request
via a router-level dependency, derives user identity exclusively from
token claims, and scopes all data queries to the authenticated user.
No endpoint (except health check) is accessible without a valid token.

## Technical Context

**Language/Version**: Python 3.11+ (backend), TypeScript 5.x (frontend)
**Primary Dependencies**: Better Auth (frontend auth), python-jose (backend JWT verification), FastAPI dependency injection
**Storage**: Neon Serverless PostgreSQL (user table managed by Better Auth, task table references user_id)
**Testing**: pytest (backend), manual validation (frontend — Phase II)
**Target Platform**: Web (localhost development)
**Project Type**: Web application (frontend + backend)
**Performance Goals**: Signup <30s, login <10s, token verification adds <50ms per request
**Constraints**: No session-based auth, no anonymous access, no RBAC, no token refresh
**Scale/Scope**: Single-role users, ~4 auth-related files backend, ~5 auth-related files frontend

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| # | Principle | Status | Evidence |
|---|-----------|--------|----------|
| I | Spec-Driven Development | ✅ PASS | Spec 002 defines all auth requirements; plan, research, contracts created before implementation |
| II | Separation of Concerns | ✅ PASS | Auth management (Better Auth, frontend) is separated from auth enforcement (JWT verification, backend) |
| III | Security by Design | ✅ PASS | JWT verified on every route; user ID derived from token only; 404 masks cross-user access; generic error messages prevent info leakage |
| IV | Deterministic Behavior | ✅ PASS | Consistent 401 for all auth failures; error format `{ "detail": "..." }` |
| V | Incremental Evolution | ✅ PASS | No RBAC, no OAuth, no token refresh — Phase II only |
| VI | No Assumptions Beyond Spec | ✅ PASS | All auth behavior traces to spec FR-001 through FR-012; assumptions documented |

All gates pass. No violations to justify.

## Project Structure

### Documentation (this feature)

```text
specs/002-auth-user-isolation/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/
│   └── auth-flow.md     # Phase 1 output
└── tasks.md             # Phase 2 output (/sp.tasks — NOT created by /sp.plan)
```

### Source Code (repository root)

```text
backend/
├── app/
│   ├── middleware/
│   │   └── auth.py          # JWT verification dependency (get_current_user)
│   ├── config.py            # JWT_SECRET, JWT_ALGORITHM from env
│   └── main.py              # CORS config, router mounting
└── .env                     # JWT_SECRET, JWT_ALGORITHM

frontend/
├── app/
│   ├── api/
│   │   └── auth/
│   │       └── [...all]/
│   │           └── route.ts # Better Auth API handler
│   ├── (auth)/
│   │   ├── login/
│   │   │   └── page.tsx     # Login page
│   │   └── signup/
│   │       └── page.tsx     # Signup page
│   └── (dashboard)/
│       └── tasks/
│           └── page.tsx     # Protected dashboard (session check)
├── lib/
│   ├── auth-client.ts       # Better Auth client config
│   ├── auth.ts              # Better Auth server config
│   └── api.ts               # Fetch wrapper attaching Bearer token
└── .env.local               # BETTER_AUTH_SECRET, BETTER_AUTH_URL
```

**Structure Decision**: Web application structure. Auth management lives
entirely in the frontend (Better Auth). Auth enforcement lives entirely
in the backend (JWT verification dependency). The shared secret connects
them. This feature touches files in both `frontend/` and `backend/` but
does not introduce new directories beyond what Spec #1 already defines.

## Architecture Decisions

### AD-1: Better Auth as Sole Auth Provider

Better Auth runs on the Next.js frontend and is the only component that
manages user accounts, password hashing, sessions, and JWT issuance.
The backend never manages user credentials or sessions.

**Rationale**: Clean separation per Constitution Principle II. The
backend only verifies tokens, reducing its auth surface area.

### AD-2: Router-Level JWT Dependency Injection

A single `get_current_user` FastAPI dependency extracts the Bearer
token from the `Authorization` header, verifies it with `python-jose`
using the shared `JWT_SECRET`, and returns the user ID string. This
dependency is applied at the router level to the task router.

**Rationale**: Router-level application ensures no task endpoint can
skip auth (Constitution Principle III). Dependency injection is
FastAPI's idiomatic pattern.

### AD-3: User Identity from Token Only

The backend NEVER reads user_id from request body, query parameters,
or URL path for authorization purposes. The `get_current_user`
dependency returns the user_id from the JWT `sub` claim, and all
service methods accept this as a parameter.

**Rationale**: Prevents client-controlled identity injection (spec
FR-007). The user cannot impersonate another user by manipulating
request parameters.

### AD-4: 404 for Cross-User Access (Not 403)

When a user attempts to access another user's resource, the backend
returns 404 instead of 403. This prevents revealing whether the
resource exists.

**Rationale**: Information leakage prevention per spec FR-009 and
Constitution Principle III.

### AD-5: Generic Auth Error Messages

Login failures return "Invalid credentials" regardless of whether the
email or password was wrong. Signup failures for existing emails return
"Email already in use" (this is acceptable since email uniqueness is
a public constraint).

**Rationale**: Prevents user enumeration attacks per spec FR-003 and
SC-005.

## Complexity Tracking

> No Constitution Check violations detected. Table intentionally empty.

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| (none)    | —          | —                                   |

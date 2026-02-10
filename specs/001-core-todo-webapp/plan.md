# Implementation Plan: Core Full-Stack Todo Web Application

**Branch**: `001-core-todo-webapp` | **Date**: 2026-02-01 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/001-core-todo-webapp/spec.md`

## Summary

Build a full-stack Todo web application with user authentication
(Better Auth + JWT), CRUD task management, and user-isolated data
persistence. The frontend (Next.js 16+) handles auth flows and UI.
The backend (FastAPI) exposes a RESTful API that verifies JWTs and
queries a Neon PostgreSQL database via SQLModel. All task data is
scoped to the authenticated user.

## Technical Context

**Language/Version**: Python 3.11+ (backend), TypeScript 5.x (frontend)
**Primary Dependencies**: FastAPI, SQLModel, Alembic (backend); Next.js 16+, Better Auth, Tailwind CSS (frontend)
**Storage**: Neon Serverless PostgreSQL
**Testing**: pytest (backend), manual validation (frontend — Phase II)
**Target Platform**: Web (localhost development)
**Project Type**: Web application (frontend + backend)
**Performance Goals**: Task list loads in <3s for 100 tasks; CRUD operations reflect in <2s
**Constraints**: No in-memory storage; all routes authenticated; no features beyond Phase II
**Scale/Scope**: Single-user-at-a-time development; ~5 pages, ~6 API endpoints

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| # | Principle | Status | Evidence |
|---|-----------|--------|----------|
| I | Spec-Driven Development | ✅ PASS | Spec, plan, data-model, contracts all created before implementation |
| II | Separation of Concerns | ✅ PASS | Frontend (Next.js) / Backend (FastAPI) / Database (Neon) are separate layers communicating via REST API |
| III | Security by Design | ✅ PASS | JWT verified on every task endpoint via router-level dependency; UUIDs prevent enumeration; 404 masks access-denied |
| IV | Deterministic Behavior | ✅ PASS | REST conventions with consistent error format `{ "detail": "..." }`; API contracts fully defined |
| V | Incremental Evolution | ✅ PASS | Only Phase II features planned; no pagination, search, or advanced features |
| VI | No Assumptions Beyond Spec | ✅ PASS | All entities and endpoints trace to spec requirements; assumptions documented |

All gates pass. No violations to justify.

## Project Structure

### Documentation (this feature)

```text
specs/001-core-todo-webapp/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/
│   └── api.md           # Phase 1 output
└── tasks.md             # Phase 2 output (/sp.tasks — NOT created by /sp.plan)
```

### Source Code (repository root)

```text
backend/
├── app/
│   ├── main.py              # FastAPI app, CORS, router mounting
│   ├── config.py            # Settings from environment variables
│   ├── routers/
│   │   └── tasks.py         # Task CRUD endpoints
│   ├── models/
│   │   └── task.py          # SQLModel Task model
│   ├── schemas/
│   │   └── task.py          # Pydantic request/response schemas
│   ├── services/
│   │   └── task.py          # Task business logic (DB queries)
│   └── middleware/
│       └── auth.py          # JWT verification dependency
├── alembic/                 # Database migrations
│   ├── alembic.ini
│   └── versions/
├── requirements.txt
├── .env                     # DATABASE_URL, JWT_SECRET, JWT_ALGORITHM
└── tests/

frontend/
├── app/
│   ├── layout.tsx           # Root layout (Tailwind, fonts)
│   ├── page.tsx             # Landing/redirect to login
│   ├── (auth)/
│   │   ├── login/
│   │   │   └── page.tsx     # Login page
│   │   └── signup/
│   │       └── page.tsx     # Signup page
│   └── (dashboard)/
│       └── tasks/
│           └── page.tsx     # Task dashboard (protected)
├── components/
│   ├── TaskList.tsx         # Renders list of tasks
│   ├── TaskItem.tsx         # Single task with toggle/edit/delete
│   ├── TaskForm.tsx         # Create/edit task form
│   ├── DeleteConfirm.tsx    # Delete confirmation dialog
│   └── AuthForm.tsx         # Login/signup form component
├── lib/
│   ├── auth-client.ts       # Better Auth client config
│   └── api.ts               # API helper (fetch + auth header)
├── .env.local               # BETTER_AUTH_SECRET, API_URL
├── package.json
├── tailwind.config.ts
└── tsconfig.json
```

**Structure Decision**: Web application structure selected. Frontend and
backend are separate directories at the repository root per the
constitution's monorepo requirement. Backend follows FastAPI conventions
(app/, routers/, models/, services/). Frontend follows Next.js App
Router conventions (app/, components/, lib/).

## Architecture Decisions

### AD-1: UUID for Task Identifiers

Use UUID v4 for all task identifiers. Prevents enumeration attacks,
safe for URLs, natively supported by PostgreSQL and SQLModel.
See [research.md](research.md) R1 for alternatives.

### AD-2: REST API under /api/v1/

Resource-based REST routes with versioned prefix. Six endpoints: list,
get, create, update, toggle, delete. Plus one unauthenticated health
check. See [contracts/api.md](contracts/api.md) for full contract.

### AD-3: Router-Level JWT Dependency

JWT verification applied as a FastAPI router-level dependency on the
task router. Ensures every task endpoint is protected without
per-route decoration. See [research.md](research.md) R5.

### AD-4: Better Auth on Frontend Only

Better Auth manages signup/signin/signout and JWT issuance on the
Next.js frontend. Backend only verifies JWTs — it never manages auth
state. Shared secret enables cross-service token verification.
See [research.md](research.md) R6.

### AD-5: No External State Management

React built-in state (`useState`, `useEffect`) for the single-page
task dashboard. No Redux, Zustand, or React Query for Phase II.
See [research.md](research.md) R7.

## Complexity Tracking

> No Constitution Check violations detected. Table intentionally empty.

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| (none)    | —          | —                                   |

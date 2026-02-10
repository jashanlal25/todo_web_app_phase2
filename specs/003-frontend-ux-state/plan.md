# Implementation Plan: Frontend UX, State Management, and User Experience

**Branch**: `003-frontend-ux-state` | **Date**: 2026-02-01 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/003-frontend-ux-state/spec.md`

## Summary

Design the frontend UI architecture, component hierarchy, state management
strategy, and user interaction patterns for the Todo application. The
frontend (Next.js 16+ App Router) provides an authenticated task dashboard
with CRUD operations, optimistic toggle, pessimistic mutations, loading/
empty/error states, and responsive layout. All data flows through a
centralized API helper that attaches JWT tokens to requests. React built-in
state (`useState`/`useEffect`) manages all UI state without external
libraries.

## Technical Context

**Language/Version**: TypeScript 5.x (Next.js 16+ App Router)
**Primary Dependencies**: Next.js 16+, React 19+, Better Auth, Tailwind CSS
**Storage**: N/A (frontend-only; data persisted via backend API)
**Testing**: Manual validation (Phase II); component behavior verified via acceptance scenarios
**Target Platform**: Web (desktop 1024px+, mobile 375px+)
**Project Type**: Web application — frontend layer only
**Performance Goals**: Dashboard loads in <3s; mutations reflect in <2s; no stale data after operations
**Constraints**: No external state libraries; no animations; no pagination; pessimistic updates (except toggle); inline errors only
**Scale/Scope**: ~3 pages (landing, auth, dashboard), ~8 components, 6 API interactions

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| # | Principle | Status | Evidence |
|---|-----------|--------|----------|
| I | Spec-Driven Development | ✅ PASS | Plan, research, data-model, contracts all created from spec before implementation |
| II | Separation of Concerns | ✅ PASS | Frontend communicates with backend only via REST API; no direct DB access; component responsibilities clearly separated |
| III | Security by Design | ✅ PASS | JWT attached to every API request via centralized helper; unauthenticated users redirected; session expiration handled with redirect |
| IV | Deterministic Behavior | ✅ PASS | UI states (loading, empty, error, loaded) are explicit and predictable; mutations follow defined pessimistic/optimistic patterns |
| V | Incremental Evolution | ✅ PASS | No pagination, drag-and-drop, animations, or keyboard shortcuts; only Phase II features |
| VI | No Assumptions Beyond Spec | ✅ PASS | All components, states, and interactions trace to spec user stories and FRs |

All gates pass. No violations to justify.

## Project Structure

### Documentation (this feature)

```text
specs/003-frontend-ux-state/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output (UI entities)
├── quickstart.md        # Phase 1 output
├── contracts/
│   └── ui-components.md # Phase 1 output (component contracts)
└── tasks.md             # Phase 2 output (/sp.tasks — NOT created by /sp.plan)
```

### Source Code (repository root)

```text
frontend/
├── app/
│   ├── layout.tsx                # Root layout: Tailwind, fonts, metadata
│   ├── page.tsx                  # Landing page: redirect logic
│   ├── (auth)/
│   │   ├── layout.tsx            # Auth layout: centered card
│   │   ├── login/
│   │   │   └── page.tsx          # Login page (AuthForm mode="login")
│   │   └── signup/
│   │       └── page.tsx          # Signup page (AuthForm mode="signup")
│   ├── (dashboard)/
│   │   ├── layout.tsx            # Dashboard layout: header + auth guard
│   │   └── tasks/
│   │       └── page.tsx          # Task dashboard (primary UI)
│   └── api/
│       └── auth/
│           └── [...all]/
│               └── route.ts      # Better Auth API handler
├── components/
│   ├── AuthForm.tsx              # Login/signup form (Client Component)
│   ├── DashboardHeader.tsx       # Header: user identity + sign out
│   ├── TaskList.tsx              # Task list container: loading/empty/error/loaded
│   ├── TaskItem.tsx              # Single task: view mode + edit mode
│   ├── TaskForm.tsx              # Create task form with validation
│   └── DeleteConfirm.tsx         # Delete confirmation dialog
├── lib/
│   ├── auth-client.ts            # Better Auth client configuration
│   └── api.ts                    # Centralized fetch helper with JWT
├── .env.local
├── package.json
├── tailwind.config.ts
└── tsconfig.json
```

**Structure Decision**: Frontend-only source structure within the existing
monorepo. All components are in `frontend/components/`. Pages follow Next.js
App Router conventions with route groups `(auth)` and `(dashboard)`. The
`lib/` directory contains shared utilities (auth client, API helper).

## Architecture Decisions

### AD-1: Pessimistic Updates for Create/Edit/Delete, Optimistic for Toggle

Create, edit, and delete operations wait for the backend response before
updating the UI. Toggle uses optimistic updates (immediate visual change,
revert on failure). This matches the spec assumptions and provides the best
balance between user confidence (mutations confirmed) and responsiveness
(toggle feels instant).
See [research.md](research.md) R1 for alternatives.

### AD-2: Centralized API Helper with JWT Injection

All API calls route through a single `api.ts` helper that reads the JWT
from Better Auth's session and attaches it as `Authorization: Bearer <token>`.
This ensures consistent auth header injection and centralized error handling
(401 → redirect to login).
See [research.md](research.md) R2 for alternatives.

### AD-3: Component Responsibility Boundaries

Each component has a single responsibility: `TaskList` owns the task array
state and data fetching; `TaskItem` owns view/edit mode state;
`TaskForm` owns form input state; `DeleteConfirm` owns confirmation state.
Parent components pass callbacks; children never fetch data directly.
See [research.md](research.md) R3 for alternatives.

### AD-4: Inline Error Display Pattern

Error messages are displayed inline near the control that triggered the
error (e.g., below the form, next to the toggle). No global toast/snackbar
system. This follows the spec assumption and keeps the UI simple for
Phase II.
See [research.md](research.md) R4 for alternatives.

### AD-5: Re-fetch After Every Mutation

After every successful mutation (create, edit, delete), the full task list
is re-fetched from the backend. This ensures the frontend always reflects
the authoritative backend state. No client-side cache or partial state
updates. For toggle (optimistic), the re-fetch happens in the background
after the optimistic update.
See [research.md](research.md) R5 for alternatives.

## Complexity Tracking

> No Constitution Check violations detected. Table intentionally empty.

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| (none)    | —          | —                                   |

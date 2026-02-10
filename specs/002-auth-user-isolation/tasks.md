# Tasks: Authentication, Authorization, and User Isolation

**Input**: Design documents from `/specs/002-auth-user-isolation/`
**Prerequisites**: plan.md (required), spec.md (required), research.md, data-model.md, contracts/auth-flow.md

**Tests**: Not explicitly requested in the feature specification. Test tasks are omitted.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

**Note**: This feature shares files with Spec #1 (Core Full-Stack Todo Web Application). Tasks reference the same file paths. Some files created by Spec #1 tasks are extended here; others are new.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Web app**: `backend/app/`, `frontend/app/`, `frontend/components/`, `frontend/lib/`
- Paths are relative to repository root

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Install auth-related dependencies and configure environment

- [x] T001 Add `better-auth` dependency to `frontend/package.json` and install
- [x] T002 [P] Add `python-jose[cryptography]` dependency to `backend/requirements.txt`
- [x] T003 [P] Add JWT_SECRET and JWT_ALGORITHM to `backend/.env.example` with placeholder values
- [x] T004 [P] Add BETTER_AUTH_SECRET, BETTER_AUTH_URL, and DATABASE_URL to `frontend/.env.local.example` with placeholder values

**Checkpoint**: Auth dependencies installed, environment variable templates ready.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core auth infrastructure that MUST be complete before ANY user story can be implemented

**CRITICAL**: No user story work can begin until this phase is complete

- [x] T005 Create Better Auth server configuration in `frontend/lib/auth.ts`: initialize Better Auth with BETTER_AUTH_SECRET, configure email/password authentication provider, connect to Neon PostgreSQL database for user/session storage, export auth handler
- [x] T006 Create Better Auth client configuration in `frontend/lib/auth-client.ts`: initialize Better Auth client using `createAuthClient`, export `signUp`, `signIn`, `signOut`, `useSession` helpers for frontend components
- [x] T007 Create Better Auth API catch-all route handler in `frontend/app/api/auth/[...all]/route.ts`: import auth from `frontend/lib/auth.ts`, export GET and POST handlers that delegate to Better Auth
- [x] T008 Create JWT verification dependency in `backend/app/middleware/auth.py`: implement `get_current_user` async function that extracts Bearer token from Authorization header, decodes JWT using JWT_SECRET and JWT_ALGORITHM via python-jose, extracts `sub` claim as user_id, returns user_id string. On any failure (missing header, invalid format, bad signature, expired token, missing sub claim) raise HTTPException(status_code=401, detail="Not authenticated")
- [x] T009 Add JWT_SECRET and JWT_ALGORITHM to Settings class in `backend/app/config.py`: load from environment variables, JWT_ALGORITHM defaults to "HS256"
- [x] T010 Create API fetch helper in `frontend/lib/api.ts`: wrapper around fetch that reads Better Auth session token via `getSession()`, attaches `Authorization: Bearer <token>` header to all requests to NEXT_PUBLIC_API_URL, on 401 response redirects to `/login` with "Session expired" query parameter, on network error returns user-friendly error message

**Checkpoint**: Foundation ready — Better Auth configured on frontend, JWT verification dependency on backend, API helper bridges them. User story implementation can now begin.

---

## Phase 3: User Story 1 — User Signup (Priority: P1) MVP

**Goal**: New visitors can create an account with email and password, receiving a token on success.

**Independent Test**: Submit valid email/password on signup form → account created, redirected to dashboard. Submit duplicate email → error displayed. Submit short password → validation error.

### Implementation for User Story 1

- [x] T011 [US1] Create auth layout in `frontend/app/(auth)/layout.tsx`: centered card layout with max-width 400px, responsive padding, Tailwind CSS styling, suitable for both login and signup pages
- [x] T012 [US1] Create AuthForm component in `frontend/components/AuthForm.tsx`: reusable form with email input (required, email format validation), password input (required, min 8 chars), submit button with loading state, error message display area, mode prop ("signup" or "login") that changes button text and heading, link to toggle between login and signup pages
- [x] T013 [US1] Create signup page in `frontend/app/(auth)/signup/page.tsx`: renders AuthForm in signup mode, on submit calls Better Auth `signUp.email` with email, password, and name (derive from email prefix), on success redirects to `/tasks`, on error displays message (e.g., "Email already in use"), validates password minimum 8 characters before submission

**Checkpoint**: User Story 1 complete — visitors can create accounts. Test by submitting the signup form with valid and invalid inputs.

---

## Phase 4: User Story 2 — User Login (Priority: P2)

**Goal**: Registered users can sign in with email and password, receiving a token.

**Independent Test**: Sign up, sign out, sign in with same credentials → redirected to dashboard. Sign in with wrong password → generic "Invalid credentials" error.

### Implementation for User Story 2

- [x] T014 [US2] Create login page in `frontend/app/(auth)/login/page.tsx`: renders AuthForm in login mode, on submit calls Better Auth `signIn.email` with email and password, on success redirects to `/tasks`, on error displays "Invalid credentials" (generic message, never reveals which field is wrong), shows "Session expired" message if redirected from expired token (check URL query parameter)

**Checkpoint**: User Story 2 complete — returning users can sign in. Test by signing up, signing out, then signing in.

---

## Phase 5: User Story 3 — Token-Based API Access (Priority: P3)

**Goal**: Backend verifies JWT on every request. Invalid/missing/expired tokens are rejected with 401.

**Independent Test**: Make API request with valid token → 200. Without token → 401. With tampered token → 401. With expired token → 401.

### Implementation for User Story 3

- [x] T015 [US3] Apply `get_current_user` as router-level dependency on the task router in `backend/app/routers/tasks.py`: add `dependencies=[Depends(get_current_user)]` to the APIRouter constructor so every task endpoint requires a valid JWT without per-route decoration
- [x] T016 [US3] Configure CORS middleware in `backend/app/main.py`: allow origin `http://localhost:3000`, methods GET/POST/PUT/PATCH/DELETE/OPTIONS, headers Authorization/Content-Type, credentials true. Ensure the health check endpoint `GET /api/v1/health` remains accessible without authentication
- [x] T017 [US3] Update API fetch helper in `frontend/lib/api.ts` to handle 401 responses: on receiving HTTP 401 from any backend request, clear local session state and redirect to `/login?expired=true`

**Checkpoint**: User Story 3 complete — backend rejects all unauthenticated requests. Test with curl using valid, invalid, and missing tokens.

---

## Phase 6: User Story 4 — User-Scoped Data Access (Priority: P4)

**Goal**: All data queries are scoped by authenticated user. Cross-user access returns 404.

**Independent Test**: Create tasks as User A, authenticate as User B → User B sees empty list. User B attempts to access User A's task by ID → 404.

### Implementation for User Story 4

- [x] T018 [US4] Update all TaskService methods in `backend/app/services/task.py` to accept `user_id` parameter (from `get_current_user`) and include `WHERE task.user_id == user_id` in all queries: `list_tasks(user_id)`, `get_task(user_id, task_id)`, `create_task(user_id, data)`, `update_task(user_id, task_id, data)`, `toggle_task(user_id, task_id)`, `delete_task(user_id, task_id)`
- [x] T019 [US4] Update all task router endpoints in `backend/app/routers/tasks.py` to inject `user_id` from `get_current_user` dependency and pass it to service methods. The `user_id` parameter MUST come from `current_user: str = Depends(get_current_user)`, NEVER from request body, path, or query params
- [x] T020 [US4] Ensure single-resource operations (get, update, toggle, delete) in `backend/app/services/task.py` return 404 when the task does not exist OR when it belongs to a different user. Use a single query with both `task.id == task_id AND task.user_id == user_id` — if no result, raise HTTPException(status_code=404, detail="Task not found")

**Checkpoint**: User Story 4 complete — users can only access their own tasks. Test with two different users.

---

## Phase 7: User Story 5 — Sign Out (Priority: P5)

**Goal**: Authenticated users can sign out, ending their session.

**Independent Test**: Sign in, sign out → redirected to login. Attempt to access `/tasks` → redirected to login.

### Implementation for User Story 5

- [x] T021 [US5] Add sign-out button to task dashboard in `frontend/app/(dashboard)/tasks/page.tsx`: button in header/nav area, on click calls Better Auth `signOut()`, on success redirects to `/login`
- [x] T022 [US5] Add route protection to dashboard layout in `frontend/app/(dashboard)/layout.tsx` or `frontend/app/(dashboard)/tasks/page.tsx`: check Better Auth session on page load, if no active session redirect to `/login`, ensure unauthenticated users cannot view any dashboard content
- [x] T023 [US5] Create landing page redirect in `frontend/app/page.tsx`: check Better Auth session, if authenticated redirect to `/tasks`, if not redirect to `/login`

**Checkpoint**: User Story 5 complete — sign out works, protected pages redirect unauthenticated users. Test by signing out and attempting to access `/tasks`.

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Error handling, security hardening, and validation

- [x] T024 [P] Add error boundary for auth errors in `frontend/lib/api.ts`: ensure network errors display "Unable to connect to server" instead of blank screen, ensure all error messages are user-friendly and do not expose stack traces
- [x] T025 [P] Verify all backend error responses in `backend/app/middleware/auth.py` use the same generic message "Not authenticated" for all token failures (missing, invalid, expired, tampered) — no differentiation that could aid attackers
- [x] T026 [P] Verify no endpoint in `backend/app/routers/tasks.py` accepts user_id from request body, path parameters, or query strings — all user identity MUST come from `get_current_user` dependency only
- [x] T027 Run quickstart.md validation: follow all 6 steps in `specs/002-auth-user-isolation/quickstart.md` to verify signup, login, error handling, token-based access, user isolation, and sign out

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — can start immediately
- **Foundational (Phase 2)**: Depends on Phase 1 — BLOCKS all user stories
- **User Story 1 (Phase 3)**: Depends on Phase 2 (Better Auth config, auth form)
- **User Story 2 (Phase 4)**: Depends on Phase 2 (Better Auth config, auth form); benefits from US1 (shared AuthForm component)
- **User Story 3 (Phase 5)**: Depends on Phase 2 (JWT verification dependency)
- **User Story 4 (Phase 6)**: Depends on Phase 5 / US3 (JWT must be enforced before scoping data)
- **User Story 5 (Phase 7)**: Depends on Phase 2 (Better Auth signout)
- **Polish (Phase 8)**: Depends on all user stories being complete

### User Story Dependencies

- **US1 (Signup)**: Depends on Foundational only
- **US2 (Login)**: Depends on Foundational; shares AuthForm with US1 but can be built independently
- **US3 (Token Verification)**: Depends on Foundational (get_current_user exists)
- **US4 (User-Scoped Access)**: Depends on US3 (JWT must be enforced on routes first)
- **US5 (Sign Out)**: Depends on Foundational; independent of US3/US4

### Within Each User Story

- Backend infrastructure before frontend integration
- Core implementation before error handling
- Story complete before moving to next priority

### Parallel Opportunities

- Setup: T002, T003, T004 can all run in parallel
- Foundational: T005 + T006 (frontend) can run in parallel with T008 + T009 (backend)
- US1 and US2: Can run in parallel after Foundational (different pages, shared AuthForm)
- US3 and US5: Can run in parallel (different concerns — token verification vs signout)
- Polish: T024, T025, T026 can all run in parallel

---

## Parallel Example: Foundational Phase

```bash
# Frontend auth setup (parallel — different files):
Task: "Create Better Auth server config in frontend/lib/auth.ts"
Task: "Create Better Auth client config in frontend/lib/auth-client.ts"

# Backend auth setup (parallel — different files):
Task: "Create JWT verification dependency in backend/app/middleware/auth.py"
Task: "Add JWT settings to backend/app/config.py"

# After both complete (depends on frontend + backend):
Task: "Create API fetch helper in frontend/lib/api.ts"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (install dependencies)
2. Complete Phase 2: Foundational (CRITICAL — blocks all stories)
3. Complete Phase 3: User Story 1 (signup)
4. **STOP and VALIDATE**: Register new account, verify redirect to dashboard
5. Demo if ready

### Incremental Delivery

1. Complete Setup + Foundational → Auth infrastructure ready
2. Add US1 (Signup) → Test registration → Demo (MVP!)
3. Add US2 (Login) → Test login flow → Demo
4. Add US3 (Token Verification) → Test API access control → Demo
5. Add US4 (User-Scoped Access) → Test data isolation → Demo
6. Add US5 (Sign Out) → Test session termination → Demo
7. Polish → Security validation → Complete

### Recommended Execution Order

Since this is a single-developer project (Claude Code):

1. Phase 1 → Phase 2 → Phase 3 (US1) → Phase 4 (US2) → Phase 5 (US3) → Phase 6 (US4) → Phase 7 (US5) → Phase 8

Each phase builds on the previous. Validate at each checkpoint before proceeding.

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- This feature overlaps with Spec #1 — some files are shared (e.g., tasks.py, api.ts, dashboard page)
- Commit after each task or logical group
- Total tasks: 27

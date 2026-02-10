# Tasks: Core Full-Stack Todo Web Application

**Input**: Design documents from `/specs/001-core-todo-webapp/`
**Prerequisites**: plan.md (required), spec.md (required), research.md, data-model.md, contracts/api.md

**Tests**: Not explicitly requested in the feature specification. Test tasks are omitted.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Web app**: `backend/app/`, `frontend/app/`, `frontend/components/`, `frontend/lib/`
- Paths are relative to repository root

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure for both frontend and backend

- [x] T001 Create backend project directory structure: `backend/app/`, `backend/app/routers/`, `backend/app/models/`, `backend/app/schemas/`, `backend/app/services/`, `backend/app/middleware/`
- [x] T002 Create `backend/requirements.txt` with dependencies: fastapi, uvicorn, sqlmodel, alembic, psycopg2-binary, python-jose, python-dotenv
- [x] T003 [P] Create `backend/app/config.py` with Settings class loading DATABASE_URL, JWT_SECRET, JWT_ALGORITHM from environment variables via python-dotenv
- [x] T004 [P] Initialize Next.js 16+ project in `frontend/` with App Router, TypeScript, and Tailwind CSS
- [x] T005 [P] Create `frontend/.env.local.example` with placeholder values for BETTER_AUTH_SECRET, BETTER_AUTH_URL, NEXT_PUBLIC_API_URL
- [x] T006 [P] Create `backend/.env.example` with placeholder values for DATABASE_URL, JWT_SECRET, JWT_ALGORITHM

**Checkpoint**: Both frontend and backend project skeletons exist with dependencies defined.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**CRITICAL**: No user story work can begin until this phase is complete

- [x] T007 Create SQLModel Task model in `backend/app/models/task.py` with fields: id (UUID, PK), user_id (VARCHAR(36), NOT NULL, indexed), title (VARCHAR(255), NOT NULL), description (VARCHAR(2000), nullable), is_completed (BOOLEAN, default false), created_at (TIMESTAMP, default now), updated_at (TIMESTAMP, default now)
- [x] T008 Create Pydantic request/response schemas in `backend/app/schemas/task.py`: TaskCreate (title required 1–255 chars, description optional 0–2000 chars), TaskUpdate (title required 1–255 chars, description optional 0–2000 chars), TaskResponse (all fields)
- [x] T009 Initialize Alembic in `backend/` and create initial migration for the Task table with index on user_id in `backend/alembic/`
- [x] T010 Create JWT verification dependency in `backend/app/middleware/auth.py`: `get_current_user` function that extracts Bearer token from Authorization header, decodes JWT using JWT_SECRET, returns user ID string. Raises 401 on missing/invalid/expired token
- [x] T011 Create database session dependency in `backend/app/config.py` or `backend/app/database.py`: SQLModel engine from DATABASE_URL, session generator for FastAPI dependency injection
- [x] T012 Create FastAPI application entry point in `backend/app/main.py`: app instance, CORS middleware (allow origin http://localhost:3000, methods GET/POST/PUT/PATCH/DELETE/OPTIONS, headers Authorization/Content-Type, credentials true), health check endpoint `GET /api/v1/health` returning `{"status": "healthy"}`, mount task router
- [x] T013 [P] Configure Better Auth client in `frontend/lib/auth-client.ts`: initialize Better Auth with BETTER_AUTH_SECRET, configure email/password authentication provider
- [x] T014 [P] Create Better Auth API route handler in `frontend/app/api/auth/[...all]/route.ts` to handle all Better Auth endpoints (signup, signin, signout, session)
- [x] T015 [P] Create API helper in `frontend/lib/api.ts`: base fetch wrapper that reads the Better Auth session token and attaches it as `Authorization: Bearer <token>` header to all requests to NEXT_PUBLIC_API_URL, handles 401 responses by redirecting to login

**Checkpoint**: Foundation ready — database model defined, JWT auth dependency created, Better Auth configured, API helper ready. User story implementation can now begin.

---

## Phase 3: User Story 1 — User Registration and Login (Priority: P1) MVP

**Goal**: Users can register with email/password, log in, log out, and land on an empty task dashboard.

**Independent Test**: Register a new account, log in, verify redirect to empty task dashboard. Log out, verify redirect to login page.

### Implementation for User Story 1

- [x] T016 [US1] Create root layout in `frontend/app/layout.tsx` with Tailwind CSS globals, Inter font, html/body wrapper, metadata title "Todo App"
- [x] T017 [US1] Create AuthForm component in `frontend/components/AuthForm.tsx`: reusable form with email input, password input (min 8 chars), submit button, toggle link between login/signup modes, client-side validation, error message display area
- [x] T018 [US1] Create signup page in `frontend/app/(auth)/signup/page.tsx`: renders AuthForm in signup mode, calls Better Auth signup on submit, redirects to `/tasks` on success, displays error on duplicate email
- [x] T019 [US1] Create login page in `frontend/app/(auth)/login/page.tsx`: renders AuthForm in login mode, calls Better Auth signin on submit, redirects to `/tasks` on success, displays "invalid credentials" error on failure
- [x] T020 [US1] Create landing page in `frontend/app/page.tsx`: redirects authenticated users to `/tasks`, unauthenticated users to `/login`
- [x] T021 [US1] Create task dashboard page shell in `frontend/app/(dashboard)/tasks/page.tsx`: protected page that checks auth session (redirects to `/login` if not authenticated), displays "Sign Out" button that calls Better Auth signout and redirects to `/login`, displays empty state message "No tasks yet" with heading showing user email
- [x] T022 [US1] Add responsive styling to auth pages: center form on page, max-width 400px, mobile-friendly padding, Tailwind CSS utility classes in `frontend/app/(auth)/layout.tsx`

**Checkpoint**: User Story 1 fully functional — users can register, log in, see empty dashboard, sign out. Test by creating an account and logging in/out.

---

## Phase 4: User Story 2 — Create and View Tasks (Priority: P2)

**Goal**: Authenticated users can create tasks and view their own task list. Tasks are user-isolated.

**Independent Test**: Log in, create a task with title and description, verify it appears in list. Log in as different user, verify no tasks visible.

### Implementation for User Story 2

- [x] T023 [US2] Create TaskService in `backend/app/services/task.py`: `create_task(user_id, task_data)` inserts a new Task with UUID, sets user_id from auth context; `list_tasks(user_id)` returns all tasks for user ordered by created_at DESC
- [x] T024 [US2] Create list and create endpoints in `backend/app/routers/tasks.py`: `GET /api/v1/tasks` calls `list_tasks` and returns `{"tasks": [...]}`, `POST /api/v1/tasks` calls `create_task` and returns 201 with TaskResponse. Router uses `get_current_user` as dependency for all routes
- [x] T025 [US2] Create TaskForm component in `frontend/components/TaskForm.tsx`: form with title input (required, max 255 chars), description textarea (optional, max 2000 chars), submit button, client-side validation showing error on empty title, calls `POST /api/v1/tasks` via api helper on submit
- [x] T026 [US2] Create TaskItem component in `frontend/components/TaskItem.tsx`: displays task title and description, shows created date, visual layout for a single task card/row
- [x] T027 [US2] Create TaskList component in `frontend/components/TaskList.tsx`: fetches tasks via `GET /api/v1/tasks` on mount using api helper, renders list of TaskItem components, shows "No tasks yet" when list is empty, shows loading state while fetching
- [x] T028 [US2] Update task dashboard page in `frontend/app/(dashboard)/tasks/page.tsx`: integrate TaskForm (create new task) and TaskList (display tasks), refresh task list after successful creation without full page reload

**Checkpoint**: User Story 2 fully functional — users can create tasks and view their list. Tasks are user-isolated via JWT-scoped queries.

---

## Phase 5: User Story 3 — Complete and Uncomplete Tasks (Priority: P3)

**Goal**: Users can toggle task completion status with visual feedback.

**Independent Test**: Create a task, toggle it complete (verify strikethrough/checkbox), toggle it back to pending, reload page to verify persistence.

### Implementation for User Story 3

- [x] T029 [US3] Add `toggle_task(user_id, task_id)` method to TaskService in `backend/app/services/task.py`: flips is_completed, updates updated_at, returns 404 if task not found or belongs to different user
- [x] T030 [US3] Add toggle endpoint in `backend/app/routers/tasks.py`: `PATCH /api/v1/tasks/{task_id}/toggle` calls `toggle_task`, returns updated TaskResponse or 404
- [x] T031 [US3] Update TaskItem component in `frontend/components/TaskItem.tsx`: add checkbox or toggle button that calls `PATCH /api/v1/tasks/{task_id}/toggle` via api helper, apply strikethrough styling and muted color to completed tasks, update local state on successful toggle

**Checkpoint**: User Story 3 fully functional — tasks can be toggled between pending and completed states with visual distinction.

---

## Phase 6: User Story 4 — Edit Tasks (Priority: P4)

**Goal**: Users can edit task title and description with validation.

**Independent Test**: Create a task, edit its title, verify update displays and persists across reload.

### Implementation for User Story 4

- [x] T032 [US4] Add `update_task(user_id, task_id, task_data)` method to TaskService in `backend/app/services/task.py`: updates title and description, sets updated_at to now, returns 404 if task not found or belongs to different user
- [x] T033 [US4] Add update endpoint in `backend/app/routers/tasks.py`: `PUT /api/v1/tasks/{task_id}` calls `update_task`, validates body with TaskUpdate schema, returns updated TaskResponse or 404
- [x] T034 [US4] Add `get_task(user_id, task_id)` method to TaskService in `backend/app/services/task.py`: returns single task by ID if it belongs to user, returns 404 otherwise
- [x] T035 [US4] Add get endpoint in `backend/app/routers/tasks.py`: `GET /api/v1/tasks/{task_id}` calls `get_task`, returns TaskResponse or 404
- [x] T036 [US4] Update TaskItem component in `frontend/components/TaskItem.tsx`: add edit button that toggles inline editing mode, reuse TaskForm fields (title input, description textarea) in edit mode, calls `PUT /api/v1/tasks/{task_id}` via api helper on save, validates non-empty title before submit, exits edit mode on save or cancel

**Checkpoint**: User Story 4 fully functional — tasks can be edited inline with validation preventing empty titles.

---

## Phase 7: User Story 5 — Delete Tasks (Priority: P5)

**Goal**: Users can delete tasks with confirmation to prevent accidents.

**Independent Test**: Create a task, delete it with confirmation, verify it disappears and does not return on reload.

### Implementation for User Story 5

- [x] T037 [US5] Add `delete_task(user_id, task_id)` method to TaskService in `backend/app/services/task.py`: deletes task if it belongs to user, returns 404 if not found or belongs to different user
- [x] T038 [US5] Add delete endpoint in `backend/app/routers/tasks.py`: `DELETE /api/v1/tasks/{task_id}` calls `delete_task`, returns 204 on success or 404
- [x] T039 [US5] Create DeleteConfirm component in `frontend/components/DeleteConfirm.tsx`: modal or inline confirmation dialog with "Are you sure?" message, confirm and cancel buttons
- [x] T040 [US5] Update TaskItem component in `frontend/components/TaskItem.tsx`: add delete button that shows DeleteConfirm dialog, calls `DELETE /api/v1/tasks/{task_id}` via api helper on confirm, removes task from list on successful deletion, does nothing on cancel

**Checkpoint**: User Story 5 fully functional — tasks can be deleted with confirmation. All CRUD operations now complete.

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [x] T041 [P] Add error handling for backend-unreachable state in `frontend/lib/api.ts`: catch network errors and display "Unable to connect to server" message instead of blank screen
- [x] T042 [P] Add JWT expiration handling in `frontend/lib/api.ts`: on 401 response, redirect to `/login` with "Session expired" message
- [x] T043 [P] Add responsive styling review across all pages: verify usability at 375px (mobile) and 1024px+ (desktop) widths, fix any horizontal scrolling or overlapping elements in `frontend/components/*.tsx`
- [x] T044 Run quickstart.md validation: follow all steps in `specs/001-core-todo-webapp/quickstart.md` end-to-end to verify the complete user flow works

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — can start immediately
- **Foundational (Phase 2)**: Depends on Phase 1 completion — BLOCKS all user stories
- **User Story 1 (Phase 3)**: Depends on Phase 2 completion
- **User Story 2 (Phase 4)**: Depends on Phase 2 completion, benefits from Phase 3 (auth pages exist)
- **User Story 3 (Phase 5)**: Depends on Phase 4 (tasks must exist to toggle)
- **User Story 4 (Phase 6)**: Depends on Phase 4 (tasks must exist to edit)
- **User Story 5 (Phase 7)**: Depends on Phase 4 (tasks must exist to delete)
- **Polish (Phase 8)**: Depends on all user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Depends on Foundational only — no other story dependencies
- **User Story 2 (P2)**: Depends on Foundational; benefits from US1 (needs auth pages to test)
- **User Story 3 (P3)**: Depends on US2 (needs tasks to exist for toggle)
- **User Story 4 (P4)**: Depends on US2 (needs tasks to exist for edit); can run in parallel with US3
- **User Story 5 (P5)**: Depends on US2 (needs tasks to exist for delete); can run in parallel with US3 and US4

### Within Each User Story

- Backend service methods before endpoints
- Backend endpoints before frontend integration
- Frontend components before page integration
- Core implementation before polish

### Parallel Opportunities

- Setup: T003, T004, T005, T006 can all run in parallel
- Foundational: T013, T014, T015 can run in parallel (frontend auth setup)
- US3, US4, US5: Backend work for US4 and US5 can run in parallel with US3 (different files)
- Polish: T041, T042, T043 can all run in parallel

---

## Parallel Example: User Story 2

```bash
# Backend tasks (sequential — service before router):
Task: "Create TaskService in backend/app/services/task.py"
Task: "Create list/create endpoints in backend/app/routers/tasks.py"

# Frontend tasks (parallel — different files):
Task: "Create TaskForm component in frontend/components/TaskForm.tsx"
Task: "Create TaskItem component in frontend/components/TaskItem.tsx"
Task: "Create TaskList component in frontend/components/TaskList.tsx"

# Integration (depends on all above):
Task: "Update task dashboard page in frontend/app/(dashboard)/tasks/page.tsx"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL — blocks all stories)
3. Complete Phase 3: User Story 1 (auth flow)
4. **STOP and VALIDATE**: Register, login, see empty dashboard, sign out
5. Deploy/demo if ready

### Incremental Delivery

1. Complete Setup + Foundational → Foundation ready
2. Add User Story 1 → Test auth flow → Demo (MVP!)
3. Add User Story 2 → Test create/view → Demo
4. Add User Story 3 → Test toggle → Demo
5. Add User Story 4 → Test edit → Demo
6. Add User Story 5 → Test delete → Demo
7. Polish → Final validation → Complete

### Recommended Execution Order

Since this is a single-developer project (Claude Code):

1. Phase 1 → Phase 2 → Phase 3 (US1) → Phase 4 (US2) → Phase 5 (US3) → Phase 6 (US4) → Phase 7 (US5) → Phase 8

Each phase builds on the previous. Validate at each checkpoint before proceeding.

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- Total tasks: 44

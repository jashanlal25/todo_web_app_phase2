# Tasks: Frontend UX, State Management, and User Experience

**Input**: Design documents from `/specs/003-frontend-ux-state/`
**Prerequisites**: plan.md (required), spec.md (required), research.md, data-model.md, contracts/ui-components.md, quickstart.md

**Tests**: Not requested in feature specification. Manual validation via quickstart.md.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Web app**: `frontend/` at repository root (Next.js App Router)
- Components: `frontend/components/`
- Pages: `frontend/app/`
- Utilities: `frontend/lib/`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Frontend project initialization, TypeScript types, and environment configuration

- [x] T001 Verify Next.js project structure exists at `frontend/` with App Router, Tailwind CSS, and TypeScript per plan.md. Create missing directories: `frontend/components/`, `frontend/lib/`, `frontend/app/(auth)/login/`, `frontend/app/(auth)/signup/`, `frontend/app/(dashboard)/tasks/`, `frontend/app/api/auth/[...all]/`
- [x] T002 Create `.env.local` template at `frontend/.env.local.example` with `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL=http://localhost:3000`, and `NEXT_PUBLIC_API_URL=http://localhost:8000`
- [x] T003 [P] Define the `Task` TypeScript interface and `DashboardState` discriminated union type in `frontend/lib/types.ts` per data-model.md. Include `CreateTaskInput` and `UpdateTaskInput` types for API call payloads

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core utilities that MUST be complete before ANY user story component can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T004 Implement the centralized API helper in `frontend/lib/api.ts` per contracts/ui-components.md API Helper Contract. Must export `apiFetch<T>()` generic function that reads JWT from Better Auth session and attaches `Authorization: Bearer <token>` header. Must resolve base URL from `NEXT_PUBLIC_API_URL` environment variable. Must handle errors: 401 → redirect to `/login?message=session-expired`; 404 → throw "Task not found"; 422 → throw validation details; 500 → throw "Something went wrong"; network error → throw "Unable to connect to server"
- [x] T005 Implement typed API methods in `frontend/lib/api.ts` (same file as T004): `getTasks()`, `createTask()`, `updateTask()`, `toggleTask()`, `deleteTask()` per contracts/ui-components.md. Each method calls `apiFetch` with the correct HTTP method, path, and body per Spec #1 API contract (`GET /api/v1/tasks`, `POST /api/v1/tasks`, `PUT /api/v1/tasks/{id}`, `PATCH /api/v1/tasks/{id}/toggle`, `DELETE /api/v1/tasks/{id}`)
- [x] T006 [P] Configure Better Auth client in `frontend/lib/auth-client.ts`. Export auth client with `signIn`, `signUp`, `signOut`, and `getSession` methods. Use `BETTER_AUTH_URL` and `BETTER_AUTH_SECRET` from environment
- [x] T007 [P] Create Better Auth API route handler at `frontend/app/api/auth/[...all]/route.ts`. Export GET and POST handlers that delegate to Better Auth server
- [x] T008 Create root layout at `frontend/app/layout.tsx` with Tailwind CSS, base fonts, and HTML metadata. Set page title to "Todo App"
- [x] T009 [P] Create landing page at `frontend/app/page.tsx` that checks auth session: if authenticated redirect to `/tasks`, if unauthenticated redirect to `/login`

**Checkpoint**: Foundation ready — API helper, auth client, root layout, and landing page all functional. User story implementation can now begin.

---

## Phase 3: User Story 6 — Authentication-Aware UI Rendering (Priority: P6, implemented first as prerequisite)

**Goal**: Auth guard, dashboard layout with user identity, and sign-out. Implemented before other stories because all dashboard components depend on auth-aware layout.

**Independent Test**: Navigate to `/tasks` unauthenticated → redirected to `/login`. Navigate authenticated → see user email/name in header. Click Sign Out → redirected to `/login`.

### Implementation for User Story 6

- [x] T010 [US6] Create auth layout at `frontend/app/(auth)/layout.tsx` per contracts/ui-components.md Auth Layout Contract. Render children in a centered container (Tailwind: `flex items-center justify-center min-h-screen`). If user is already authenticated (check via Better Auth `getSession`), redirect to `/tasks`
- [x] T011 [US6] Create `AuthForm` component at `frontend/components/AuthForm.tsx` per contracts/ui-components.md AuthForm contract. Props: `mode: "login" | "signup"`. Internal state: `email`, `password`, `name` (signup only), `error`, `isLoading`. On submit: call Better Auth `signIn.email()` or `signUp.email()` → on success redirect to `/tasks` → on failure show error below form. Submit button disabled while `isLoading`. Include link to switch between `/login` and `/signup`
- [x] T012 [P] [US6] Create login page at `frontend/app/(auth)/login/page.tsx`. Render `<AuthForm mode="login" />`. If URL has `?message=session-expired`, display "Session expired. Please log in again." above the form
- [x] T013 [P] [US6] Create signup page at `frontend/app/(auth)/signup/page.tsx`. Render `<AuthForm mode="signup" />`
- [x] T014 [US6] Create `DashboardHeader` component at `frontend/components/DashboardHeader.tsx` per contracts/ui-components.md DashboardHeader contract. Props: `userEmail: string`, `userName: string | null`, `onSignOut: () => void`. Render: app title (left), user identity — name preferred, fallback to email (right), Sign Out button (right). Use Tailwind for responsive header layout (`flex justify-between items-center`)
- [x] T015 [US6] Create dashboard layout at `frontend/app/(dashboard)/layout.tsx` per contracts/ui-components.md Dashboard Layout Contract. Check auth session via Better Auth client `getSession()`. If unauthenticated → redirect to `/login`. If authenticated → extract user email/name from session → render `DashboardHeader` with user info and `onSignOut` callback that calls Better Auth `signOut()` then redirects to `/login`. Render `{children}` below header in a centered container (`max-w-4xl mx-auto px-4`)

**Checkpoint**: Auth flow complete. Unauthenticated users redirected. Authenticated users see header with identity and can sign out.

---

## Phase 4: User Story 1 — Task List Display and Loading States (Priority: P1) 🎯 MVP

**Goal**: Display the task list with loading, empty, error, and loaded states. Completed tasks visually distinguished.

**Independent Test**: Log in → see loading indicator → then task list (or empty state if no tasks). Stop backend → refresh → see error with retry. Create tasks via API directly → refresh → see them listed with completion status.

### Implementation for User Story 1

- [x] T016 [US1] Create `TaskList` component at `frontend/components/TaskList.tsx` per contracts/ui-components.md TaskList contract. Internal state: `dashboardState: DashboardState` (initial: `{ status: "loading" }`). On mount (`useEffect`): call `getTasks()` from `api.ts`. On success with tasks → set `{ status: "loaded", tasks }`. On success with empty array → set `{ status: "empty" }`. On failure → set `{ status: "error", message }`. Render four states: LOADING (centered spinner), EMPTY ("No tasks yet — create your first task!" message), ERROR (error message + "Retry" button that re-triggers fetch), LOADED (list of `TaskItem` components). Export `refreshTasks()` method for children. Use `key={task.id}` for stable list rendering
- [x] T017 [US1] Create `TaskItem` component (view mode only) at `frontend/components/TaskItem.tsx` per contracts/ui-components.md TaskItem contract. Props: `task: Task`, `onToggle`, `onEdit`, `onDelete` (callbacks — implement handlers in later stories). Render view mode: checkbox/indicator showing `is_completed`, title (strikethrough + `text-gray-400` if completed, normal text if pending), description (if present), formatted creation date (`new Date(task.created_at).toLocaleDateString()`), edit button, delete button. Completed tasks: `line-through text-gray-400` per FR-004
- [x] T018 [US1] Create task dashboard page at `frontend/app/(dashboard)/tasks/page.tsx`. Import and render `TaskList` component. This is the primary authenticated view. Use `"use client"` directive

**Checkpoint**: User Story 1 complete. Task dashboard shows loading → loaded/empty/error states. Completed tasks visually distinguished.

---

## Phase 5: User Story 2 — Task Creation with Immediate Feedback (Priority: P2)

**Goal**: Users can create tasks via a form with client-side validation, loading state, error handling, and list refresh.

**Independent Test**: Enter valid title → submit → see loading on button → task appears in list → form cleared. Submit empty title → see validation error. Stop backend → submit → see error, form retains input.

### Implementation for User Story 2

- [x] T019 [US2] Create `TaskForm` component at `frontend/components/TaskForm.tsx` per contracts/ui-components.md TaskForm contract. Props: `onCreate: (data: { title: string; description?: string }) => Promise<void>`. Internal state: `title`, `description`, `error`, `isSubmitting`. Client-side validation before API call: title required (show "Title is required"), title max 255 chars (show "Title must be 255 characters or fewer"), description max 2000 chars (show "Description must be 2000 characters or fewer"). On submit: validate → set `isSubmitting: true` → call `onCreate` → on success: clear form fields, clear error → on failure: set `error` to message, retain form values. Submit button disabled while `isSubmitting`, shows "Creating..." text. Error displayed inline below form per FR-005, FR-006, FR-007, FR-008
- [x] T020 [US2] Integrate `TaskForm` into `TaskList` component in `frontend/components/TaskList.tsx`. Add `handleCreate` function: call `createTask()` from api.ts → on success call `refreshTasks()` to re-fetch full list (pessimistic update per AD-1) → on failure throw error for TaskForm to display. Render `TaskForm` above the task list when status is "loaded" or "empty". When status is "empty" and a task is created, state transitions to "loaded" after re-fetch

**Checkpoint**: User Story 2 complete. Users can create tasks with validation, loading state, and immediate list refresh.

---

## Phase 6: User Story 3 — Task Completion Toggle (Priority: P3)

**Goal**: Users toggle task completion with optimistic UI update, disabled control during flight, and revert on failure.

**Independent Test**: Click toggle on pending task → immediately shows completed (strikethrough). Click again → shows pending. Stop backend → toggle → reverts to previous state with error.

### Implementation for User Story 3

- [x] T021 [US3] Add optimistic toggle logic to `TaskItem` component in `frontend/components/TaskItem.tsx`. Add internal state: `isToggling: boolean` (initial: false), `optimisticCompleted: boolean | null` (initial: null). On toggle click: set `isToggling: true`, set `optimisticCompleted` to `!task.is_completed` (immediate visual flip). Call `onToggle(task.id)`. On success: clear `optimisticCompleted` (will show actual data after re-fetch). On failure: revert `optimisticCompleted` to null, show inline error below task. Render completion status from `optimisticCompleted ?? task.is_completed`. Toggle control (checkbox/button) disabled while `isToggling` per FR-006
- [x] T022 [US3] Add toggle handler in `TaskList` component in `frontend/components/TaskList.tsx`. Add `handleToggle` function: call `toggleTask(taskId)` from api.ts → on success call `refreshTasks()` in background → on failure throw error for TaskItem to handle. Pass `handleToggle` as `onToggle` prop to each `TaskItem`

**Checkpoint**: User Story 3 complete. Toggle is optimistic with revert on failure and disabled control during flight.

---

## Phase 7: User Story 4 — Inline Task Editing (Priority: P4)

**Goal**: Users edit task title and description inline with save/cancel, validation, loading state, and error handling.

**Independent Test**: Click edit → see pre-filled fields. Change title → save → see updated title. Clear title → save → see validation error. Click cancel → original values restored.

### Implementation for User Story 4

- [x] T023 [US4] Add edit mode to `TaskItem` component in `frontend/components/TaskItem.tsx`. Add internal state: `mode: "view" | "editing"` (initial: "view"), `editTitle: string`, `editDescription: string`, `editError: string | null`, `isSaving: boolean`. On edit button click: set `mode: "editing"`, initialize `editTitle` to `task.title`, `editDescription` to `task.description || ""`. On cancel: set `mode: "view"`, clear `editError`. On save: validate (title required 1–255 chars, description 0–2000 chars) → if invalid show `editError` → if valid: set `isSaving: true` → call `onEdit(task.id, { title: editTitle, description: editDescription })` → on success: set `mode: "view"`, clear errors → on failure: set `editError`, remain in edit mode. Save button disabled while `isSaving`. Render edit mode: title input, description textarea, save button, cancel button, error below fields per FR-009, FR-006, FR-008
- [x] T024 [US4] Add edit handler in `TaskList` component in `frontend/components/TaskList.tsx`. Add `handleEdit` function: call `updateTask(taskId, data)` from api.ts → on success call `refreshTasks()` (pessimistic update) → on failure throw error for TaskItem to display. Pass `handleEdit` as `onEdit` prop to each `TaskItem`

**Checkpoint**: User Story 4 complete. Inline editing with validation, loading, cancel, and error handling.

---

## Phase 8: User Story 5 — Task Deletion with Confirmation (Priority: P5)

**Goal**: Users delete tasks with a confirmation dialog, loading state, and error handling.

**Independent Test**: Click delete → see confirmation dialog. Click cancel → dialog closes, task remains. Click confirm → task removed from list. Stop backend → confirm → see error in dialog, task remains.

### Implementation for User Story 5

- [x] T025 [US5] Create `DeleteConfirm` component at `frontend/components/DeleteConfirm.tsx` per contracts/ui-components.md DeleteConfirm contract. Props: `taskTitle: string`, `onConfirm: () => Promise<void>`, `onCancel: () => void`. Internal state: `isDeleting: boolean`, `error: string | null`. Render: "Are you sure you want to delete '{taskTitle}'?" message, Confirm button (disabled while `isDeleting`, shows "Deleting..." text), Cancel button, error message if present. On confirm: set `isDeleting: true` → call `onConfirm` → on failure: set `error`, remain open. On cancel: call `onCancel` per FR-010, FR-006
- [x] T026 [US5] Add delete interaction to `TaskItem` component in `frontend/components/TaskItem.tsx`. Add internal state: `showDeleteConfirm: boolean` (initial: false). On delete button click: set `showDeleteConfirm: true`. Render `DeleteConfirm` component when `showDeleteConfirm` is true, passing `task.title`, `onConfirm` callback (calls `onDelete(task.id)`), and `onCancel` callback (sets `showDeleteConfirm: false`)
- [x] T027 [US5] Add delete handler in `TaskList` component in `frontend/components/TaskList.tsx`. Add `handleDelete` function: call `deleteTask(taskId)` from api.ts → on success call `refreshTasks()` (pessimistic update — task removed after backend confirms) → on failure throw error for DeleteConfirm to display. Pass `handleDelete` as `onDelete` prop to each `TaskItem` per FR-010, FR-011

**Checkpoint**: User Story 5 complete. Deletion with confirmation dialog, loading state, and error handling.

---

## Phase 9: Polish & Cross-Cutting Concerns

**Purpose**: Responsive layout, 401 handling consistency, and final validation

- [x] T028 [P] Apply responsive Tailwind CSS across all components. Verify: `TaskList` full-width on mobile (375px+), centered `max-w-4xl` on desktop (1024px+). `TaskForm` fields stack on mobile, inline on desktop. `TaskItem` actions wrap on mobile. `DashboardHeader` name/email truncates on mobile. No horizontal scrolling at any breakpoint per FR-017
- [x] T029 [P] Add 401 handling in `api.ts` `apiFetch` function to verify redirect to `/login?message=session-expired` works end-to-end. Ensure `TaskList` clears task data on sign-out (dashboard layout redirects, component unmounts, state is reset) per FR-014, FR-015
- [x] T030 [P] Verify inline error display pattern across all components. Each mutation control (TaskForm submit, TaskItem save, TaskItem toggle, DeleteConfirm confirm) shows error below the relevant control, not as a global toast. Error messages are user-friendly ("Something went wrong", "Unable to connect to server") not stack traces per FR-008, edge case 5
- [x] T031 Run quickstart.md 12-step validation procedure. Verify all steps pass: unauthenticated redirect, signup, empty state, create, validation, toggle, edit, delete, error handling, session expiration, sign out, responsive layout

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion — BLOCKS all user stories
- **US6 Auth-Aware UI (Phase 3)**: Depends on Foundational — BLOCKS dashboard stories (US1–US5 need auth layout)
- **US1 Task List Display (Phase 4)**: Depends on US6 (needs dashboard layout)
- **US2 Task Creation (Phase 5)**: Depends on US1 (TaskForm integrates into TaskList)
- **US3 Toggle (Phase 6)**: Depends on US1 (toggle logic added to TaskItem)
- **US4 Inline Edit (Phase 7)**: Depends on US1 (edit mode added to TaskItem)
- **US5 Delete (Phase 8)**: Depends on US1 (delete interaction added to TaskItem)
- **Polish (Phase 9)**: Depends on all user stories complete

### User Story Dependencies

- **US6 (Auth-Aware UI)**: Implemented first (Phase 3) despite P6 priority because dashboard layout is a prerequisite for all other stories
- **US1 (Task List Display)**: Depends on US6 layout. Establishes TaskList and TaskItem components used by all subsequent stories
- **US2 (Task Creation)**: Depends on US1. Adds TaskForm to TaskList
- **US3 (Toggle)**: Depends on US1. Adds toggle logic to TaskItem. Can run in parallel with US4 and US5 (different state variables in TaskItem)
- **US4 (Inline Edit)**: Depends on US1. Adds edit mode to TaskItem. Can run in parallel with US3 and US5
- **US5 (Delete)**: Depends on US1. Adds DeleteConfirm and delete interaction. Can run in parallel with US3 and US4

### Within Each User Story

- Component creation before integration
- Child components before parent integration (e.g., TaskForm before TaskList integration)
- API helper methods (Phase 2) before any component that calls them

### Parallel Opportunities

- **Phase 1**: T003 can run in parallel with T001/T002
- **Phase 2**: T006, T007, T009 can run in parallel with each other (after T004/T005)
- **Phase 3**: T012 and T013 can run in parallel (different pages)
- **Phase 6–8**: US3, US4, US5 can run in parallel after US1 is complete (they modify different state variables in TaskItem and add different handlers to TaskList)
- **Phase 9**: T028, T029, T030 can all run in parallel

---

## Parallel Example: User Stories 3, 4, 5 (after US1 complete)

```bash
# These can run in parallel since they modify different state/logic in TaskItem:
Task: "T021 [US3] Add optimistic toggle logic to TaskItem"
Task: "T023 [US4] Add edit mode to TaskItem"
Task: "T025 [US5] Create DeleteConfirm component"

# Then integrate handlers in TaskList (can also run in parallel):
Task: "T022 [US3] Add toggle handler in TaskList"
Task: "T024 [US4] Add edit handler in TaskList"
Task: "T027 [US5] Add delete handler in TaskList"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (T001–T003)
2. Complete Phase 2: Foundational (T004–T009)
3. Complete Phase 3: US6 Auth-Aware UI (T010–T015)
4. Complete Phase 4: US1 Task List Display (T016–T018)
5. **STOP and VALIDATE**: Log in → see loading → see task list/empty state → see error with retry
6. Deploy/demo if ready

### Incremental Delivery

1. Setup + Foundational + US6 → Auth flow working
2. Add US1 → Task list visible (MVP!)
3. Add US2 → Can create tasks
4. Add US3 → Can toggle completion
5. Add US4 → Can edit tasks inline
6. Add US5 → Can delete tasks with confirmation
7. Polish → Responsive, consistent errors, final validation
8. Each story adds value without breaking previous stories

### Parallel Team Strategy

With multiple developers after US1 is complete:

- Developer A: US3 (Toggle) — T021, T022
- Developer B: US4 (Inline Edit) — T023, T024
- Developer C: US5 (Delete) — T025, T026, T027

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- US6 is implemented before US1 despite lower priority because it provides the auth-aware dashboard layout that all other stories depend on
- Each user story should be independently completable and testable
- No test tasks generated (tests not requested in spec)
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- All components are Client Components (`"use client"`) per contracts
- All API calls go through `api.ts` helper — components never call `fetch` directly

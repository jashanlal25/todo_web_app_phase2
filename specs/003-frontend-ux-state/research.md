# Research: Frontend UX, State Management, and User Experience

**Branch**: `003-frontend-ux-state` | **Date**: 2026-02-01

## R1: State Update Strategy (Optimistic vs Pessimistic)

**Decision**: Pessimistic updates for create, edit, and delete. Optimistic
updates for toggle only.

**Rationale**: Create, edit, and delete are less frequent and have higher
consequences if they fail silently. Waiting for the backend confirmation
before updating the list ensures the user sees only confirmed state. Toggle
is the most frequent action and benefits from instant visual feedback; if
the API fails, the UI reverts to the previous state with an error message.
This matches the spec assumptions (Section: Assumptions, item 1).

**Alternatives considered**:
- Full optimistic for all mutations: faster perceived UX, but creates
  complexity for error recovery (need to undo list additions, edits, and
  removals). Rejected per Constitution Principle V (Incremental Evolution)
  — unnecessary complexity for Phase II.
- Full pessimistic for all mutations: simplest implementation but toggle
  feels sluggish. Rejected because the spec explicitly calls for optimistic
  toggle (US3 acceptance scenario 1: "immediately shows as completed").

## R2: API Communication Pattern

**Decision**: Centralized `api.ts` helper module that wraps `fetch` with
JWT token injection, base URL resolution, and error handling.

**Rationale**: Every API call requires the same `Authorization: Bearer`
header and the same base URL (`NEXT_PUBLIC_API_URL`). A centralized helper
eliminates duplication and ensures consistent auth handling. On 401
responses, the helper triggers a redirect to the login page. Aligns with
Constitution Principle II (Separation of Concerns) — API communication
logic is isolated in one module.

**Alternatives considered**:
- Axios: adds a dependency; `fetch` is built into Next.js and sufficient
  for Phase II. Rejected per Principle V.
- React Query/SWR: adds caching, deduplication, and automatic refetching.
  Useful but adds a dependency. The spec explicitly states "no client-side
  cache beyond the current page session." Rejected per Principle V.
- Direct `fetch` in each component: duplicates auth header logic and error
  handling. Rejected per Principle II.

## R3: Component Responsibility Boundaries

**Decision**: Single-responsibility components with unidirectional data flow.

| Component | Owns State | Fetches Data | Receives Props |
|-----------|-----------|-------------|---------------|
| TaskList | Task array, loading/error state | Yes (initial fetch + re-fetch) | None |
| TaskItem | View/edit mode toggle, edit form values | No | Task object, callbacks (onToggle, onEdit, onDelete) |
| TaskForm | Form input values, validation errors | No | Callback (onCreate) |
| DeleteConfirm | Visible/hidden state, loading state | No | Task to delete, callbacks (onConfirm, onCancel) |
| DashboardHeader | None | No | User info, callback (onSignOut) |
| AuthForm | Form values, validation errors, loading | No | Mode (login/signup), callback (onSuccess) |

**Rationale**: Each component has a clear single responsibility. `TaskList`
is the only component that fetches data, acting as the state owner. Child
components communicate upward via callbacks. This prevents prop drilling
beyond one level and keeps state ownership clear.

**Alternatives considered**:
- Context API for shared state: adds indirection for a single-page app
  with one stateful list. Rejected per Principle V.
- Lifting all state to the page component: makes the page too complex;
  components become purely presentational and lose encapsulation of their
  own edit/toggle state. Rejected for maintainability.

## R4: Error Display Pattern

**Decision**: Inline error messages displayed adjacent to the triggering
control. No global toast/notification system.

**Rationale**: The spec explicitly states "Error messages are displayed
inline near the relevant control, not as global toast notifications"
(Assumptions, item 6). Inline errors are contextually clear — the user sees
the error next to the action that caused it.

**Error display locations**:
- Task creation form: below the form
- Task edit mode: below the edit fields
- Task toggle: below the task item
- Task deletion: within the confirmation dialog
- Task list fetch: in place of the task list (full-width error state)
- Auth form: below the form

**Alternatives considered**:
- Toast/snackbar: global notification system; requires a toast provider
  and can be missed by the user. Rejected per spec assumption.
- Modal error dialogs: interruptive; excessive for inline operations.
  Rejected per Principle V.

## R5: Data Synchronization Strategy

**Decision**: Re-fetch the full task list from the backend after every
successful mutation. No client-side cache.

**Rationale**: The spec states "The task list MUST update from backend
responses after every mutation to ensure frontend state matches backend
state" (FR-016) and "No client-side cache beyond the current page session"
(Assumption 2). Re-fetching is the simplest strategy to guarantee
consistency. For toggle (optimistic), the re-fetch runs in the background
after the optimistic UI update.

**Flow**:
1. User triggers mutation (create/edit/delete) → disable control → call API
2. On success → re-fetch `GET /api/v1/tasks` → update task list state
3. On failure → show inline error, retain user input
4. Toggle: immediately flip `is_completed` → call API → on failure revert + show error

**Alternatives considered**:
- Patch local state from mutation response: avoids re-fetch but risks
  state divergence if another session modifies data. Rejected per FR-016.
- Stale-while-revalidate: requires SWR/React Query dependency. Rejected
  per Principle V.

## R6: Dashboard Page State Machine

**Decision**: The task dashboard has four explicit UI states managed by
a single state variable.

**States**:
```text
  ┌──────────┐
  │ LOADING  │ ── fetch success (tasks.length > 0) ──> LOADED
  │          │ ── fetch success (tasks.length = 0) ──> EMPTY
  │          │ ── fetch failure ──────────────────────> ERROR
  └──────────┘
  ┌──────────┐
  │ LOADED   │ ── mutation in flight ──> LOADED (controls disabled)
  │          │ ── re-fetch after mutation ──> LOADED (updated list)
  └──────────┘
  ┌──────────┐
  │ EMPTY    │ ── user creates task ──> LOADED
  └──────────┘
  ┌──────────┐
  │ ERROR    │ ── user clicks retry ──> LOADING
  └──────────┘
```

**Rationale**: Explicit state machine prevents impossible states (e.g.,
showing both loading and error). Each state maps to a distinct UI render.
Aligns with FR-001 (loading indicator), FR-002 (empty state), FR-003
(error with retry), and the Key Entity "UI State" in the spec.

**Alternatives considered**:
- Multiple boolean flags (`isLoading`, `isError`, `isEmpty`): can result
  in impossible combinations. Rejected for correctness.
- Finite state machine library (XState): adds dependency for a simple
  4-state flow. Rejected per Principle V.

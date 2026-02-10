# Data Model: Frontend UX, State Management, and User Experience

**Branch**: `003-frontend-ux-state` | **Date**: 2026-02-01

## UI Entities

### Task (Frontend Representation)

The frontend Task type mirrors the backend API response shape. This is
the TypeScript interface used across all components.

| Field        | Type             | Source          | UI Usage                           |
|-------------|-----------------|-----------------|-------------------------------------|
| id          | string (UUID)    | API response    | Key for list rendering, API calls   |
| user_id     | string           | API response    | Not displayed; used for ownership   |
| title       | string           | API response    | Displayed in task list and edit form|
| description | string \| null   | API response    | Displayed below title if present    |
| is_completed| boolean          | API response    | Controls visual styling and toggle  |
| created_at  | string (ISO)     | API response    | Displayed as formatted date         |
| updated_at  | string (ISO)     | API response    | Not displayed in Phase II           |

```typescript
interface Task {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  is_completed: boolean;
  created_at: string;
  updated_at: string;
}
```

### UI State

The dashboard manages a state machine with four distinct states.

| State    | Condition                      | UI Rendering                        |
|----------|-------------------------------|-------------------------------------|
| LOADING  | Initial fetch in progress      | Loading indicator (spinner/skeleton)|
| LOADED   | Fetch succeeded, tasks.length > 0 | Task list with all items         |
| EMPTY    | Fetch succeeded, tasks.length = 0 | Empty state message + create prompt|
| ERROR    | Fetch failed                   | Error message + retry button        |

```typescript
type DashboardState =
  | { status: "loading" }
  | { status: "loaded"; tasks: Task[] }
  | { status: "empty" }
  | { status: "error"; message: string };
```

### TaskItem State

Each task item in the list has its own local state for interactions.

| State       | Condition                      | UI Rendering                       |
|------------|-------------------------------|-------------------------------------|
| VIEW       | Default display mode           | Title, description, status, actions|
| EDITING    | Edit button clicked            | Editable title/description fields  |
| TOGGLING   | Toggle API in flight           | Toggle control disabled            |
| DELETING   | Delete confirmation shown      | Confirmation dialog visible        |
| SAVING     | Edit save API in flight        | Save button disabled/loading       |

### Form State (TaskForm)

| Field       | Type    | Validation Rule          | Error Message                    |
|------------|---------|--------------------------|----------------------------------|
| title      | string  | Required, 1–255 chars    | "Title is required" / "Title must be 255 characters or fewer" |
| description| string  | Optional, 0–2000 chars   | "Description must be 2000 characters or fewer" |
| isSubmitting| boolean| N/A                      | N/A (controls button disabled state) |
| error      | string \| null | N/A              | Backend error message            |

## State Transitions

### Dashboard State Flow

```text
  [Page Load]
      │
      v
  LOADING ──── fetch OK (n > 0) ────> LOADED
      │                                   │
      │── fetch OK (n = 0) ──> EMPTY      │── mutation success ──> re-fetch ──> LOADED
      │                           │       │── mutation failure ──> show inline error
      │── fetch FAIL ──────> ERROR│       │
                              │   │       │── toggle (optimistic) ──> flip state
                              │   │          │── API OK ──> (no change)
                    retry ────┘   │          │── API FAIL ──> revert + error
                                  │
                          create task ──> LOADED
```

### Task Item Interaction Flow

```text
  VIEW ──── click edit ────> EDITING
    │                           │── click save (valid) ──> SAVING ──> VIEW (updated)
    │                           │── click save (invalid) ──> show validation error
    │                           │── click cancel ──> VIEW (unchanged)
    │
    │── click toggle ──> TOGGLING ──> VIEW (flipped)
    │                         │── API fail ──> VIEW (reverted) + error
    │
    │── click delete ──> DELETING (confirmation shown)
                            │── confirm ──> API call ──> (removed from list)
                            │── cancel ──> VIEW
```

## Validation Rules

| Context        | Field       | Rule                     | When Applied          |
|---------------|------------|--------------------------|------------------------|
| Task creation | title      | Required, 1–255 chars    | Before API call (client-side) |
| Task creation | description| Optional, 0–2000 chars   | Before API call (client-side) |
| Task editing  | title      | Required, 1–255 chars    | Before API call (client-side) |
| Task editing  | description| Optional, 0–2000 chars   | Before API call (client-side) |

**Note**: Client-side validation prevents unnecessary API calls. Backend
validation (Pydantic) serves as the authoritative layer. If backend
returns 422, the frontend displays the backend error message.

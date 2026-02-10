# UI Component Contracts: Frontend UX, State Management, and User Experience

**Branch**: `003-frontend-ux-state` | **Date**: 2026-02-01

## Component Hierarchy

```text
(dashboard)/layout.tsx
├── DashboardHeader
│   └── [user email/name] [Sign Out button]
└── (dashboard)/tasks/page.tsx
    ├── TaskForm
    │   └── [title input] [description input] [submit button] [error]
    └── TaskList
        ├── [Loading indicator]     (status: loading)
        ├── [Empty state message]   (status: empty)
        ├── [Error + retry button]  (status: error)
        └── TaskItem[]              (status: loaded)
            ├── [view mode] [toggle] [edit button] [delete button]
            ├── [edit mode] [title input] [desc input] [save] [cancel]
            └── DeleteConfirm
                └── [message] [confirm button] [cancel button]
```

## Component Contracts

### TaskList

**Type**: Client Component (`"use client"`)
**File**: `frontend/components/TaskList.tsx`

**Responsibility**: Owns the task array state. Fetches tasks on mount.
Re-fetches after mutations. Renders loading/empty/error/loaded states.

**Props**: None (self-contained; fetches its own data)

**Internal State**:
| State Variable | Type | Initial | Purpose |
|---------------|------|---------|---------|
| dashboardState | DashboardState | `{ status: "loading" }` | Current UI state |

**Behavior**:
- On mount: call `GET /api/v1/tasks` via api helper
- On success with tasks: set `{ status: "loaded", tasks }`
- On success with empty array: set `{ status: "empty" }`
- On failure: set `{ status: "error", message: "..." }`
- Provides `refreshTasks()` callback to children for post-mutation re-fetch

**Renders**:
- `status === "loading"`: centered loading spinner or skeleton
- `status === "empty"`: "No tasks yet — create your first task!" message
- `status === "error"`: error message + "Retry" button (calls fetch again)
- `status === "loaded"`: `TaskForm` + list of `TaskItem` components

---

### TaskItem

**Type**: Client Component (`"use client"`)
**File**: `frontend/components/TaskItem.tsx`

**Responsibility**: Displays a single task. Manages view/edit mode.
Handles toggle, edit, and delete interactions.

**Props**:
| Prop | Type | Required | Purpose |
|------|------|----------|---------|
| task | Task | Yes | Task data to display |
| onToggle | (taskId: string) => Promise\<void\> | Yes | Toggle callback |
| onEdit | (taskId: string, data: { title: string; description?: string }) => Promise\<void\> | Yes | Edit save callback |
| onDelete | (taskId: string) => Promise\<void\> | Yes | Delete callback |

**Internal State**:
| State Variable | Type | Initial | Purpose |
|---------------|------|---------|---------|
| mode | "view" \| "editing" | "view" | Current display mode |
| isToggling | boolean | false | Toggle API in flight |
| editTitle | string | task.title | Edit form title value |
| editDescription | string | task.description \|\| "" | Edit form description |
| editError | string \| null | null | Edit validation/API error |
| isSaving | boolean | false | Edit save API in flight |
| showDeleteConfirm | boolean | false | Delete dialog visible |

**View Mode Rendering**:
- Checkbox/toggle indicator showing `is_completed` state
- Title (strikethrough + muted color if completed)
- Description (if present, truncated to reasonable length)
- Formatted creation date
- Edit button (icon or text)
- Delete button (icon or text)

**Edit Mode Rendering**:
- Title input (pre-filled with current title)
- Description textarea (pre-filled with current description)
- Save button (disabled while `isSaving`)
- Cancel button
- Validation error (below fields)

---

### TaskForm

**Type**: Client Component (`"use client"`)
**File**: `frontend/components/TaskForm.tsx`

**Responsibility**: Handles new task creation with validation.

**Props**:
| Prop | Type | Required | Purpose |
|------|------|----------|---------|
| onCreate | (data: { title: string; description?: string }) => Promise\<void\> | Yes | Creation callback |

**Internal State**:
| State Variable | Type | Initial | Purpose |
|---------------|------|---------|---------|
| title | string | "" | Title input value |
| description | string | "" | Description input value |
| error | string \| null | null | Validation or API error |
| isSubmitting | boolean | false | Submit API in flight |

**Validation** (client-side, before API call):
- Title: required, 1–255 characters
- Description: optional, 0–2000 characters

**Behavior**:
- On submit: validate → set `isSubmitting: true` → call `onCreate` → on success: clear form → on failure: show error, retain input
- Submit button disabled while `isSubmitting`
- Error displayed below form

---

### DeleteConfirm

**Type**: Client Component (`"use client"`)
**File**: `frontend/components/DeleteConfirm.tsx`

**Responsibility**: Confirmation dialog for task deletion.

**Props**:
| Prop | Type | Required | Purpose |
|------|------|----------|---------|
| taskTitle | string | Yes | Task title for display |
| onConfirm | () => Promise\<void\> | Yes | Confirm deletion callback |
| onCancel | () => void | Yes | Cancel callback |

**Internal State**:
| State Variable | Type | Initial | Purpose |
|---------------|------|---------|---------|
| isDeleting | boolean | false | Delete API in flight |
| error | string \| null | null | API error message |

**Rendering**:
- "Are you sure you want to delete '{taskTitle}'?" message
- Confirm button (disabled while `isDeleting`, shows loading state)
- Cancel button
- Error message (if API fails)

---

### DashboardHeader

**Type**: Client Component (`"use client"`)
**File**: `frontend/components/DashboardHeader.tsx`

**Responsibility**: Displays user identity and sign-out action.

**Props**:
| Prop | Type | Required | Purpose |
|------|------|----------|---------|
| userEmail | string | Yes | User email to display |
| userName | string \| null | No | User name (preferred if available) |
| onSignOut | () => void | Yes | Sign out callback |

**Rendering**:
- App title/logo (left)
- User identity: name (if available) or email (right)
- Sign Out button (right)

---

### AuthForm

**Type**: Client Component (`"use client"`)
**File**: `frontend/components/AuthForm.tsx`

**Responsibility**: Handles login and signup forms.

**Props**:
| Prop | Type | Required | Purpose |
|------|------|----------|---------|
| mode | "login" \| "signup" | Yes | Form mode |

**Internal State**:
| State Variable | Type | Initial | Purpose |
|---------------|------|---------|---------|
| email | string | "" | Email input |
| password | string | "" | Password input |
| name | string | "" | Name input (signup only) |
| error | string \| null | null | Auth error message |
| isLoading | boolean | false | Auth request in flight |

**Behavior**:
- Login: email + password → Better Auth signIn → redirect to dashboard
- Signup: name + email + password → Better Auth signUp → redirect to dashboard
- Error: display below form
- Submit button disabled while `isLoading`
- Link to switch between login/signup

## API Helper Contract

**File**: `frontend/lib/api.ts`

**Exported Functions**:

```typescript
// Base API call with JWT injection
async function apiFetch<T>(
  path: string,
  options?: RequestInit
): Promise<T>;

// Typed API methods
async function getTasks(): Promise<Task[]>;
async function createTask(data: CreateTaskInput): Promise<Task>;
async function updateTask(taskId: string, data: UpdateTaskInput): Promise<Task>;
async function toggleTask(taskId: string): Promise<Task>;
async function deleteTask(taskId: string): Promise<void>;
```

**Error Handling**:
- 401 response → redirect to `/login?message=session-expired`
- 404 response → throw error with "Task not found"
- 422 response → throw error with validation details
- 500 response → throw error with "Something went wrong"
- Network error → throw error with "Unable to connect to server"

## Layout Contracts

### Dashboard Layout (`(dashboard)/layout.tsx`)

**Responsibility**: Auth guard + header wrapper.

**Behavior**:
- Check auth session via Better Auth client
- If unauthenticated → redirect to `/login`
- If authenticated → render `DashboardHeader` + `{children}`

### Auth Layout (`(auth)/layout.tsx`)

**Responsibility**: Centered card layout for auth forms.

**Behavior**:
- Render children in a centered container
- If already authenticated → redirect to `/tasks`

## Responsive Breakpoints

| Breakpoint | Width | Layout Adaptation |
|-----------|-------|-------------------|
| Mobile | 375px – 767px | Single column, full-width task items, stacked form fields |
| Tablet | 768px – 1023px | Single column with padding, wider task items |
| Desktop | 1024px+ | Centered container (max-width), comfortable spacing |

All components use Tailwind CSS responsive utilities (`sm:`, `md:`, `lg:`).
No horizontal scrolling at any breakpoint.

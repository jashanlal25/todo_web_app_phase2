# Quickstart: Frontend UX, State Management, and User Experience

**Branch**: `003-frontend-ux-state` | **Date**: 2026-02-01

## Prerequisites

- Node.js 20+ installed
- Backend running at `http://localhost:8000` (from Spec #1)
- Better Auth configured (from Spec #2)
- Neon PostgreSQL database accessible (from Spec #1)

## Setup

### 1. Install frontend dependencies

```bash
cd frontend
npm install
```

### 2. Configure environment variables

Create `frontend/.env.local`:

```env
BETTER_AUTH_SECRET=<shared-secret>
BETTER_AUTH_URL=http://localhost:3000
NEXT_PUBLIC_API_URL=http://localhost:8000
```

`BETTER_AUTH_SECRET` must match the backend `JWT_SECRET`.

### 3. Start the development server

```bash
npm run dev
```

Frontend available at `http://localhost:3000`.

## Validation Procedure

### Step 1: Unauthenticated redirect

1. Open `http://localhost:3000/tasks` in a private browser window.
2. **Expected**: Redirected to `/login`.

### Step 2: Signup

1. Navigate to `/signup`.
2. Enter name, email, and password (8+ characters).
3. Click "Sign Up".
4. **Expected**: Redirected to `/tasks`. User email/name shown in header.

### Step 3: Empty state

1. On the task dashboard (first-time user).
2. **Expected**: "No tasks yet — create your first task!" message displayed.

### Step 4: Create task

1. Enter "Buy groceries" in the title field.
2. Enter "Milk, eggs, bread" in the description field.
3. Click "Create" (or submit button).
4. **Expected**: Submit button shows loading state, then task appears in the list. Form is cleared.

### Step 5: Validation

1. Clear the title field and click "Create".
2. **Expected**: "Title is required" error displayed. No API call made.

### Step 6: Toggle completion

1. Click the toggle control on "Buy groceries".
2. **Expected**: Task immediately shows as completed (strikethrough/muted). Toggle control disabled briefly.
3. Click toggle again.
4. **Expected**: Task shows as pending again.

### Step 7: Edit task

1. Click the edit button on "Buy groceries".
2. **Expected**: Task switches to edit mode with pre-filled title and description.
3. Change title to "Buy groceries (updated)".
4. Click "Save".
5. **Expected**: Save button shows loading, then task displays updated title.
6. Click edit, then click "Cancel".
7. **Expected**: Task returns to view mode with no changes.

### Step 8: Delete task

1. Click the delete button on "Buy groceries (updated)".
2. **Expected**: Confirmation prompt appears.
3. Click "Cancel".
4. **Expected**: Prompt closes, task remains.
5. Click delete again, then click "Confirm".
6. **Expected**: Task removed from list. Empty state shown if no tasks remain.

### Step 9: Error handling

1. Stop the backend server.
2. Refresh the task dashboard.
3. **Expected**: Error message displayed with "Retry" button.
4. Restart the backend server and click "Retry".
5. **Expected**: Tasks load successfully.

### Step 10: Session expiration

1. Clear the auth session (delete cookies/tokens).
2. Try to create a task.
3. **Expected**: Redirected to `/login` with "Session expired" message.

### Step 11: Sign out

1. Click "Sign Out" in the header.
2. **Expected**: Redirected to `/login`. Task data cleared from UI.

### Step 12: Responsive layout

1. Open browser developer tools.
2. Set viewport to 375px width (mobile).
3. **Expected**: Task list, form, and header adapt to single-column layout. No horizontal scrolling.
4. Set viewport to 1024px+ width (desktop).
5. **Expected**: Centered container with comfortable spacing.

## All Steps Pass

If all 12 steps pass, the frontend UX implementation is complete and
aligned with the specification.

# Quickstart: Authentication, Authorization, and User Isolation

**Branch**: `002-auth-user-isolation` | **Date**: 2026-02-01

## Prerequisites

- Spec #1 (Core Full-Stack Todo Web Application) setup complete
- Backend running on `http://localhost:8000`
- Frontend running on `http://localhost:3000`
- Matching secrets: `BETTER_AUTH_SECRET` == `JWT_SECRET`

## Validation Steps

### 1. Verify Signup

1. Open `http://localhost:3000/signup` in a browser.
2. Enter a valid email and password (8+ characters).
3. Submit the form.
4. Verify redirect to `/tasks` (task dashboard).
5. Verify the dashboard shows the user's email and "No tasks yet."

### 2. Verify Login

1. Sign out (click "Sign Out" button).
2. Open `http://localhost:3000/login`.
3. Enter the same email and password used in step 1.
4. Submit the form.
5. Verify redirect to `/tasks`.

### 3. Verify Auth Error Handling

1. On the login page, enter an incorrect password.
2. Verify a generic "Invalid credentials" error is displayed.
3. Verify the error does NOT reveal whether the email exists.

### 4. Verify Token-Based API Access

1. While logged in, open browser developer tools (Network tab).
2. Navigate to `/tasks` or perform any task action.
3. Inspect the API request to `localhost:8000`.
4. Verify the `Authorization: Bearer <token>` header is present.
5. Copy the token and test manually:

```bash
# Valid token — should return 200
curl -H "Authorization: Bearer <token>" http://localhost:8000/api/v1/tasks

# No token — should return 401
curl http://localhost:8000/api/v1/tasks

# Tampered token — should return 401
curl -H "Authorization: Bearer invalidtoken123" http://localhost:8000/api/v1/tasks
```

### 5. Verify User Isolation

1. In Browser A, sign up as `user-a@test.com` and create a task.
2. In Browser B (or incognito), sign up as `user-b@test.com`.
3. Verify User B's task list is empty (cannot see User A's task).
4. Copy User A's task ID from the database or API response.
5. As User B, attempt to access the task directly:

```bash
# Should return 404, NOT the task
curl -H "Authorization: Bearer <user-b-token>" \
  http://localhost:8000/api/v1/tasks/<user-a-task-id>
```

### 6. Verify Sign Out

1. While logged in, click "Sign Out."
2. Verify redirect to `/login`.
3. Attempt to navigate to `/tasks`.
4. Verify redirect to `/login` (cannot access protected page).

## Common Issues

| Issue | Solution |
|-------|---------|
| 401 on all API calls | Verify BETTER_AUTH_SECRET matches JWT_SECRET |
| Signup works but login fails | Check Better Auth configuration in auth.ts |
| User B can see User A's tasks | Verify service methods filter by user_id from JWT |
| "Session expired" on every page load | Check token expiration settings in Better Auth |
| CORS errors | Verify backend allows origin http://localhost:3000 |

# Quickstart: Core Full-Stack Todo Web Application

**Branch**: `001-core-todo-webapp` | **Date**: 2026-02-01

## Prerequisites

- Node.js 18+ and npm
- Python 3.11+
- A Neon PostgreSQL database (free tier sufficient)
- Git

## 1. Clone and Setup

```bash
git clone <repo-url>
cd phase-II
git checkout 001-core-todo-webapp
```

## 2. Backend Setup

```bash
cd backend
python -m venv venv
source venv/bin/activate       # Linux/Mac
# .\venv\Scripts\activate      # Windows
pip install -r requirements.txt
```

Create `backend/.env`:
```env
DATABASE_URL=postgresql://<user>:<pass>@<host>.neon.tech/<db>?sslmode=require
JWT_SECRET=your-shared-secret-here
JWT_ALGORITHM=HS256
```

Run database migrations:
```bash
alembic upgrade head
```

Start the backend:
```bash
uvicorn app.main:app --reload --port 8000
```

Verify: `http://localhost:8000/api/v1/health` returns `{"status":"healthy"}`

## 3. Frontend Setup

```bash
cd frontend
npm install
```

Create `frontend/.env.local`:
```env
BETTER_AUTH_SECRET=your-shared-secret-here
BETTER_AUTH_URL=http://localhost:3000
NEXT_PUBLIC_API_URL=http://localhost:8000
```

**Important**: `BETTER_AUTH_SECRET` MUST match `JWT_SECRET` in the
backend `.env` file.

Start the frontend:
```bash
npm run dev
```

Verify: `http://localhost:3000` loads the login page.

## 4. Validate End-to-End

1. Open `http://localhost:3000` in a browser.
2. Click "Sign Up" and create an account with email and password.
3. After signup, log in with the same credentials.
4. Create a new task with a title and optional description.
5. Verify the task appears in the list.
6. Toggle the task to completed; verify visual change.
7. Edit the task title; verify update persists.
8. Delete the task; verify it disappears.
9. Open a separate browser/incognito and create a second user.
10. Verify User 2 cannot see User 1's tasks.

## 5. Common Issues

| Issue | Solution |
|-------|---------|
| CORS errors in browser | Ensure backend CORS allows `http://localhost:3000` |
| 401 on all API calls | Check that JWT_SECRET matches BETTER_AUTH_SECRET |
| Database connection error | Verify DATABASE_URL and Neon dashboard status |
| Frontend can't reach backend | Ensure NEXT_PUBLIC_API_URL is `http://localhost:8000` |

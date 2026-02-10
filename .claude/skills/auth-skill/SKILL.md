---
name: auth-skill
description: Implement secure authentication flows including signup, signin, password hashing, JWT tokens, and Better Auth integration for full-stack applications.
---

# Authentication Skill (Auth Skill)

## Scope
This skill specializes in designing and implementing **secure, production-grade authentication systems** for web applications using modern best practices and spec-driven development.

Use this skill when building or evolving:
- Multi-user applications
- API-secured backends
- JWT-based auth systems
- Frontend–backend auth integrations

---

## Core Responsibilities

1. **User Signup**
   - Validate input (email, password, username)
   - Enforce password strength rules
   - Store user records securely
   - Prevent duplicate accounts

2. **User Signin**
   - Authenticate using email/username + password
   - Compare hashed passwords securely
   - Return authenticated session/token

3. **Password Security**
   - Hash passwords using industry-standard algorithms (bcrypt or argon2)
   - Never store or log plaintext passwords
   - Support future password rotation/reset flows

4. **JWT Token Management**
   - Issue signed JWTs on successful authentication
   - Include minimal claims (user_id, expiry)
   - Validate JWTs on protected routes
   - Enforce token expiration and rejection

5. **Better Auth Integration**
   - Use Better Auth on the frontend (Next.js)
   - Coordinate token issuance and storage
   - Pass JWT securely to backend APIs
   - Keep backend stateless and scalable

---

## Integration Patterns

- **Frontend**
  - Next.js handles signup/signin UI
  - Better Auth manages session lifecycle
  - JWT stored securely (httpOnly or memory-based)

- **Backend**
  - FastAPI verifies JWT on every protected request
  - User context extracted from token
  - All resources scoped to authenticated user

---

## Best Practices

- Never expose secrets or signing keys
- Always hash passwords before persistence
- Fail authentication silently (no user enumeration)
- Keep JWT payloads small
- Separate auth logic from business logic
- Use environment variables for secrets

---

## Non-Goals (Out of Scope)

- OAuth providers (Google, GitHub, etc.)
- Role-based access control (RBAC)
- Multi-factor authentication (MFA)
- Account recovery workflows
- Authorization policies beyond user ownership

---

## Example Backend Flow (Conceptual)

```text
User → Signin Request
→ Validate credentials
→ Compare password hash
→ Generate JWT
→ Return token
→ Token used on protected API routes
→ Backend verifies JWT
→ User-scoped data access

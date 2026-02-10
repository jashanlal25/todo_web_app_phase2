<!--
  Sync Impact Report
  ==================
  Version change: 0.0.0 → 1.0.0 (MAJOR — initial ratification)

  Modified principles: N/A (first version)

  Added sections:
    - Principle I: Spec-Driven Development
    - Principle II: Separation of Concerns
    - Principle III: Security by Design
    - Principle IV: Deterministic Behavior
    - Principle V: Incremental Evolution
    - Principle VI: No Assumptions Beyond Spec
    - Section: Technology Constraints
    - Section: Development Workflow
    - Section: Governance

  Removed sections: N/A

  Templates requiring updates:
    - .specify/templates/plan-template.md — ✅ compatible (Constitution Check section present)
    - .specify/templates/spec-template.md — ✅ compatible (requirements and success criteria sections align)
    - .specify/templates/tasks-template.md — ✅ compatible (phase structure supports web app layout)

  Follow-up TODOs: None
-->

# Hackathon II — Phase II Todo Full-Stack Web Application Constitution

## Core Principles

### I. Spec-Driven Development

All implementation MUST strictly follow written specifications. No code
MUST be produced without a corresponding Spec-Kit markdown artifact
(spec, plan, or tasks). Claude Code MUST be able to regenerate the
entire system from specs alone. Features without specs MUST NOT be
implemented.

### II. Separation of Concerns

Clear boundaries MUST exist between frontend, backend, database, and
authentication layers. The frontend MUST NOT access the database
directly. All communication between frontend and backend MUST occur
through defined REST API contracts. Each layer MUST be independently
testable and replaceable without affecting other layers.

### III. Security by Design

Authentication and authorization MUST be enforced at every layer.
Every API endpoint MUST require a valid JWT token. All task data MUST
be user-isolated; users MUST only access their own resources. No
hardcoded user IDs or secrets are permitted. Secrets MUST be stored in
`.env` files and MUST NOT be committed to version control.

### IV. Deterministic Behavior

APIs and UI MUST behave predictably per spec. Given identical inputs,
the system MUST produce identical outputs. REST APIs MUST be explicit,
documented, and testable. The frontend MUST correctly reflect backend
state at all times. Error responses MUST follow a consistent format:
`{ "detail": "message", "status_code": 4xx/5xx }`.

### V. Incremental Evolution

The system MUST be built for Phase II capabilities only. No features
beyond Phase II scope MUST be implemented. The architecture MUST
provide a clear path to Phase III without requiring Phase II
refactoring. Each feature MUST be deliverable as an independent,
testable increment.

### VI. No Assumptions Beyond Spec

No APIs, data models, or contracts MUST be invented without spec
backing. If a requirement is ambiguous, the developer MUST ask
targeted clarifying questions before proceeding. No in-memory storage
is permitted; all data MUST be persisted in the database. The database
schema MUST match specs exactly.

## Technology Constraints

| Layer          | Technology                          |
|----------------|-------------------------------------|
| Frontend       | Next.js 16+ (App Router), TypeScript, Tailwind CSS |
| Backend        | Python FastAPI                      |
| ORM            | SQLModel                            |
| Database       | Neon Serverless PostgreSQL           |
| Authentication | Better Auth with JWT                |
| Spec System    | Claude Code + Spec-Kit Plus         |
| Repository     | Monorepo: `frontend/`, `backend/`, `specs/` |

**Explicit technology constraints:**

- No in-memory storage (all data persisted in Neon PostgreSQL)
- No direct database access from the frontend
- No skipping authentication for any API route
- No features beyond Phase II scope
- No Kubernetes, Docker, event-driven systems, or AI agents

## Development Workflow

1. **Specify**: Every feature MUST begin with a spec (`/sp.specify`).
2. **Plan**: Architecture and design MUST be documented (`/sp.plan`).
3. **Task**: Implementation MUST follow ordered tasks (`/sp.tasks`).
4. **Implement**: Code MUST be produced via Claude Code, following
   tasks in dependency order.
5. **Validate**: Each user story MUST be independently testable and
   demonstrable before moving to the next.
6. **Record**: Every prompt interaction MUST be captured as a PHR.

**Quality gates:**
- Each API endpoint enforces authentication
- Users can only access their own tasks
- Frontend correctly reflects backend state
- Database schema matches specs exactly
- Codebase aligns with Spec-Kit structure
- Smallest viable diff; no unrelated edits

## Governance

This constitution is the authoritative source for project principles
and constraints. All specifications, plans, tasks, and implementations
MUST comply with this document.

**Amendment procedure:**
1. Propose amendment with rationale.
2. Document the change with version bump.
3. Update dependent artifacts (templates, specs) if affected.
4. Record amendment in a PHR.

**Versioning policy:**
- MAJOR: Backward-incompatible principle removal or redefinition.
- MINOR: New principle or materially expanded guidance added.
- PATCH: Clarifications, wording, or non-semantic refinements.

**Compliance review:**
- Every PR and code review MUST verify compliance with this
  constitution.
- Complexity beyond what the constitution permits MUST be justified
  in a Complexity Tracking table within the plan.

**Version**: 1.0.0 | **Ratified**: 2026-02-01 | **Last Amended**: 2026-02-01

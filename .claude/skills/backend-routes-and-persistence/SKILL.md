---
name: backend-routes-and-persistence
description: Generate backend API routes, handle request/response lifecycle, and connect to a relational database. Use for Todo backend development.
---

# Backend Routes & Persistence Skill

## Purpose

This skill specializes in designing and generating **backend logic** for a Todo application, including:
- RESTful API routes
- Request and response handling
- Database persistence using ORM models

It is intended for **Phase I (Console)** evolution awareness and **direct use in Phase II backend generation**, while staying compatible with spec-driven development rules.

---

## Instructions

1. **API Route Design**
   - Define clear, RESTful endpoints
   - Use nouns for resources (e.g., `/tasks`)
   - Map one route per core operation (CRUD + toggle completion)

2. **Request Handling**
   - Validate incoming data
   - Parse request payloads into typed models
   - Handle missing or invalid inputs gracefully

3. **Response Handling**
   - Return structured JSON responses
   - Include meaningful status indicators
   - Ensure consistent response shapes across endpoints

4. **Database Integration**
   - Define ORM models for tasks
   - Use an abstracted database session
   - Persist, query, update, and delete records safely

---

## Supported Core Features (Phase-1 Aligned)

This skill explicitly supports the **five core Todo operations**:

- Add Task
- View Task List
- Update Task
- Delete Task
- Mark Task as Complete / Incomplete

Each feature must:
- Have a single source of truth in the database
- Be accessible through a clearly defined route or command handler
- Follow the spec exactly—no inferred behavior

---

## Best Practices

- Keep business logic out of route definitions
- Use dependency injection for database sessions
- Fail fast with clear error messages
- Never hardcode database credentials
- Follow clean separation:
  - Routes → Services → Models

---

## Example Structure (Illustrative)

```python
@router.post("/tasks")
def add_task(task: TaskCreate, session: Session):
    new_task = Task.from_create(task)
    session.add(new_task)
    session.commit()
    session.refresh(new_task)
    return new_task

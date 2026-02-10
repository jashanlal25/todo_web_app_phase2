---
name: database-skill
description: Design relational database schemas, create tables, and manage migrations for spec-driven applications.
---

# Database Design & Migrations Skill

## Instructions

1. **Schema design**
   - Identify core entities and relationships
   - Define primary keys, foreign keys, and constraints
   - Normalize tables to avoid duplication (at least 3NF where applicable)
   - Explicitly model ownership and multi-user boundaries when required

2. **Table creation**
   - Use clear, consistent naming conventions
   - Define appropriate data types and defaults
   - Add indexes for frequently queried fields
   - Enforce data integrity with constraints (UNIQUE, NOT NULL, CHECK)

3. **Migrations**
   - Generate forward-only, versioned migrations
   - Separate schema changes from data migrations when possible
   - Ensure migrations are idempotent and reversible (when supported)
   - Avoid destructive changes without explicit justification

4. **ORM alignment**
   - Keep database schema consistent with ORM models (e.g., SQLModel)
   - Avoid ORM-only fields that are not reflected in the database
   - Document any intentional divergence between schema and models

## Best Practices
- Prefer explicit schemas over implicit ORM defaults
- Treat migrations as part of the application contract
- Never modify existing migrations after they are applied
- Design schemas to support future phases (scalability, multi-user, cloud)
- Validate schema decisions against application access patterns

## Quality Checks
- All tables have a primary key
- All relationships are enforced via foreign keys
- Migrations apply cleanly on a fresh database
- Schema supports required queries without unnecessary complexity
- No unused tables or columns

## Example Structure
```sql
CREATE TABLE tasks (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  is_completed BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP,

  CONSTRAINT fk_user
    FOREIGN KEY (user_id)
    REFERENCES users(id)
);

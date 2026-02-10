---
name: frontend-ui-builder
description: Design and implement frontend pages, reusable components, layouts, and styling for web applications. Use for building user-facing interfaces.
---

# Frontend UI Builder Skill

## Instructions

1. **Page Construction**
   - Build complete pages based on product requirements
   - Follow App Router or equivalent modern routing patterns
   - Ensure accessibility and responsive behavior

2. **Component Design**
   - Create reusable, composable UI components
   - Separate presentational and stateful logic
   - Use consistent props and naming conventions

3. **Layout & Structure**
   - Implement global and nested layouts
   - Use grid and flexbox appropriately
   - Support responsive breakpoints (mobile, tablet, desktop)

4. **Styling**
   - Apply utility-first styling (e.g., Tailwind CSS)
   - Maintain consistent spacing, typography, and colors
   - Avoid inline styles unless explicitly required

5. **State & Interaction**
   - Handle user interactions (clicks, forms, navigation)
   - Reflect loading, empty, and error states in UI
   - Keep UI state predictable and minimal

---

## Best Practices
- Mobile-first design approach
- Consistent design system usage
- Clear visual hierarchy
- Accessible HTML semantics (ARIA where needed)
- Avoid over-engineering components
- Keep components small and focused

---

## Quality Checklist
- Pages render correctly on all screen sizes
- Components are reusable and documented
- Styling matches design intent and specs
- No hard-coded layout assumptions
- UI behavior matches product requirements

---

## Example Structure
```tsx
// Page
export default function TasksPage() {
  return (
    <MainLayout>
      <Header title="My Tasks" />
      <TaskList />
    </MainLayout>
  );
}

// Component
function TaskItem({ title, completed }) {
  return (
    <div className="flex items-center gap-2 p-2">
      <input type="checkbox" checked={completed} readOnly />
      <span className={completed ? "line-through" : ""}>
        {title}
      </span>
    </div>
  );
}

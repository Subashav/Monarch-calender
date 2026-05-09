# CalendrHub Project Instructions

## Project Overview
CalendrHub is a premium SaaS calendar and task management application built with Next.js 15, TypeScript, Tailwind CSS, and Framer Motion. The application provides real-time collaborative task management with a beautiful, modern UI.

## Tech Stack
- **Frontend**: Next.js 15+, React, TypeScript, Tailwind CSS, Framer Motion
- **Backend**: Node.js, Next.js API Routes, Prisma ORM
- **Database**: PostgreSQL
- **Real-time**: Socket.io
- **Authentication**: NextAuth (stub - implement as needed)
- **Deployment**: Vercel

## Project Structure

```
src/
├── app/                  # Next.js App Router pages and layouts
├── components/           # React components
│   ├── ui/              # Basic UI components (Button, Input, Modal, Badge, Avatar, Card)
│   ├── calendar/        # Calendar component with month view
│   ├── tasks/           # Task-related components (TaskCard, TaskList)
│   └── layout/          # Layout components (Sidebar, Navbar, Layout)
├── lib/                 # Utility functions and helpers
├── config/              # Configuration files (auth, socket)
├── types/               # TypeScript type definitions
├── hooks/               # Custom React hooks
└── contexts/            # React context providers

prisma/
├── schema.prisma        # Database schema definition
└── migrations/          # Database migrations
```

## Component Architecture

### UI Components (`src/components/ui/`)
- **Button.tsx**: Reusable button with variants (primary, secondary, outline, ghost, danger)
- **Form.tsx**: Form components (Input, TextArea, Select)
- **Modal.tsx**: Modal, Alert, Toast components
- **index.tsx**: Badge, Avatar, Card components

### Calendar Component (`src/components/calendar/`)
- **Calendar.tsx**: Main calendar grid showing monthly view with inline tasks

### Task Components (`src/components/tasks/`)
- **TaskCard.tsx**: Individual task card with actions
- **TaskList.tsx**: List of tasks with filtering
- **TaskPreview.tsx**: Task preview component

### Layout Components (`src/components/layout/`)
- **Sidebar.tsx**: Navigation sidebar with user profile
- **Navbar.tsx**: Top navigation bar
- **Layout.tsx**: Main layout wrapper

## Color Palette

```
Primary: #6366F1 (Indigo) → #4F46E5
Secondary: #0F172A (Dark Slate)
Background: #F8FAFC (Light Slate)
Border: #E2E8F0 (Slate 200)

Status Colors:
- Completed: Green (#10B981)
- Pending: Orange (#F59E0B)
- In Progress: Blue (#3B82F6)
- Overdue: Red (#EF4444)
```

## Development Guidelines

### Code Style
- Use TypeScript for all components and utilities
- Functional components with hooks preferred
- Use named exports for components
- Organize imports: React → libraries → local imports

### Component Guidelines
- Create reusable UI components in `src/components/ui/`
- Use composition pattern for complex components
- Pass props with TypeScript interfaces
- Include JSDoc comments for public APIs
- Use Tailwind CSS for all styling

### Database
- Use Prisma for all database operations
- Define all models in `prisma/schema.prisma`
- Run migrations after schema changes: `npx prisma migrate dev`
- Use `prisma.action()` method names consistently

### Real-time Features
- Use Socket.io events for real-time updates
- Prefix events with entity type: `task:created`, `task:updated`, etc.
- Emit events after successful database operations

### Naming Conventions
- Components: PascalCase (e.g., `TaskCard`, `Calendar`)
- Utilities: camelCase (e.g., `formatDate`, `getPriorityColor`)
- Types/Interfaces: PascalCase (e.g., `Task`, `User`)
- Constants: UPPER_SNAKE_CASE (e.g., `MAX_ITEMS`)
- CSS classes: kebab-case (handled by Tailwind)

### File Organization
- One main component per file
- Related utilities in lib/ directory
- Types in types/ directory
- Configuration in config/ directory
- Tests adjacent to source files: `Component.tsx` → `Component.test.tsx`

## Common Tasks

### Adding a New Component
1. Create component file in appropriate `src/components/` subdirectory
2. Define TypeScript interface for props
3. Implement component with Framer Motion animations
4. Export from component file
5. Use in pages or other components

### Adding a Database Model
1. Add model to `prisma/schema.prisma`
2. Run `npx prisma migrate dev --name model_name`
3. Update TypeScript types in `src/types/index.ts`
4. Create API route in `src/app/api/`

### Adding a New Page
1. Create page in `src/app/` following App Router structure
2. Use Layout component for consistent styling
3. Add navigation link in Sidebar

### Real-time Features
1. Define socket event names (prefix with entity, e.g., `task:updated`)
2. Emit event in API route after successful operation
3. Listen for event in component with `onTaskUpdated()` handler
4. Update local state on event received

## Database Schema Overview

### Core Models
- **User**: Authentication and profile
- **Team**: Workspace container
- **TeamMember**: User-Team relationship with roles
- **Task**: Core task entity with status and priority
- **Event**: Calendar events
- **Tag**: Task tags/labels
- **Comment**: Task comments
- **Activity**: Activity log for real-time tracking
- **Notification**: User notifications
- **Attachment**: File attachments on tasks

### Relationships
- Users have many tasks and comments
- Teams have many members and tasks
- Tasks have many comments, attachments, and activities
- Activities track task changes for real-time updates

## API Route Patterns

```typescript
// GET - Fetch resource
export async function GET(request: NextRequest) {
  // Validate authentication
  // Query database
  // Return JSON response
}

// POST - Create resource
export async function POST(request: NextRequest) {
  // Validate authentication
  // Parse request body
  // Validate input
  // Create in database
  // Emit socket event
  // Return 201 with new resource
}

// PUT - Update resource
export async function PUT(request: NextRequest) {
  // Validate authentication
  // Parse request body
  // Update in database
  // Emit socket event
  // Return updated resource
}

// DELETE - Delete resource
export async function DELETE(request: NextRequest) {
  // Validate authentication
  // Delete from database
  // Emit socket event
  // Return 200 success
}
```

## Performance Considerations
- Use React.memo for components that don't need frequent re-renders
- Implement useMemo for expensive calculations
- Lazy load components with React.lazy() when needed
- Optimize calendar grid re-renders with proper key props
- Use Framer Motion's `initial={false}` for performance

## Accessibility
- Use semantic HTML elements
- Add ARIA labels where necessary
- Ensure keyboard navigation works
- Maintain proper color contrast ratios
- Test with screen readers

## Testing
- Unit tests: Jest + React Testing Library
- E2E tests: Playwright or Cypress
- Place tests adjacent to source files
- Test component props, rendering, and user interactions

## Deployment
- Push to GitHub to trigger Vercel deployment
- Environment variables configured in Vercel dashboard
- Database migrations run automatically via Prisma
- Monitor errors in Vercel dashboard

## Future Enhancements
- Dark mode toggle
- Advanced filtering and search
- Task templates and recurring tasks
- Team collaboration features (mentions, reactions)
- Mobile app (React Native)
- Calendar sync with external services (Google, Outlook)
- Advanced analytics and reporting
- Custom workflows and automations

## Resources
- [Next.js Documentation](https://nextjs.org/docs)
- [Tailwind CSS](https://tailwindcss.com)
- [Framer Motion](https://www.framer.com/motion)
- [Prisma](https://www.prisma.io)
- [Socket.io](https://socket.io)
- [TypeScript Handbook](https://www.typescriptlang.org/docs)

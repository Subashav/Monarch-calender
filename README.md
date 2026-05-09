# CalendrHub - Premium Collaborative Calendar & Task Management

A world-class SaaS calendar and task management web application built with modern technologies and premium UI/UX design principles.

## 🎯 Features

### Core Functionality
- **Monthly Calendar View** - Beautiful, interactive calendar grid with tasks displayed inline
- **Task Management** - Create, edit, update, and delete tasks with full details
- **Real-time Collaboration** - Multiple users working simultaneously with live updates
- **Team Workspaces** - Organize teams and manage permissions
- **Task Status Flow** - Pending → In Progress → Review → Completed
- **Priority Levels** - Low, Medium, High, Urgent task prioritization
- **Responsive Design** - Works seamlessly across desktop, tablet, and mobile devices

### Advanced Features
- Real-time task updates via Socket.io
- User authentication and role-based access
- Activity tracking and notifications
- Team member presence indicators
- Task filtering and search
- Comment and activity logs
- File attachments support

### UI/UX
- Modern SaaS aesthetic with minimal, elegant design
- Smooth animations and transitions using Framer Motion
- Professional color palette (Indigo/Blue gradients)
- Soft shadows and rounded corners
- Glassmorphism and neumorphism touches
- Dark mode support (coming soon)

## 🛠 Tech Stack

### Frontend
- **Framework**: Next.js 15+ with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS with custom configuration
- **Animations**: Framer Motion
- **Components**: Custom ShadCN UI-style components
- **State Management**: React Context API
- **Real-time**: Socket.io Client

### Backend
- **Runtime**: Node.js
- **Framework**: Next.js API Routes
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Authentication**: NextAuth / Clerk (configurable)
- **Real-time**: Socket.io

### Deployment
- **Platform**: Vercel
- **CI/CD**: GitHub Actions (optional)

## 📁 Project Structure

```
src/
├── app/                    # Next.js app directory
│   ├── api/               # API routes
│   ├── layout.tsx         # Root layout
│   ├── page.tsx           # Dashboard home page
│   └── globals.css        # Global styles
├── components/
│   ├── ui/                # Reusable UI components
│   │   ├── Button.tsx
│   │   ├── Form.tsx
│   │   ├── Modal.tsx
│   │   └── index.tsx
│   ├── calendar/          # Calendar components
│   │   └── Calendar.tsx
│   ├── tasks/             # Task components
│   │   └── TaskCard.tsx
│   └── layout/            # Layout components
│       └── Sidebar.tsx
├── lib/                   # Utility functions
│   └── utils.ts
├── config/                # Configuration files
│   ├── auth.ts           # Authentication config
│   └── socket.ts         # Socket.io config
├── types/                 # TypeScript type definitions
│   └── index.ts
├── hooks/                 # Custom React hooks
├── contexts/              # React contexts
└── api/                   # API client functions

prisma/
├── schema.prisma          # Database schema
└── migrations/            # Database migrations
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn
- PostgreSQL database

### Installation

1. **Clone and install**
```bash
cd calender
npm install
```

2. **Setup environment variables**
```bash
cp .env.local.example .env.local
```

Update `.env.local` with your database URL and other configuration:
```env
DATABASE_URL=postgresql://user:password@localhost:5432/calendrhub
NEXTAUTH_SECRET=your-secret-key
NEXTAUTH_URL=http://localhost:3000
```

3. **Setup database**
```bash
npx prisma migrate dev
npx prisma db seed  # Optional: seed with demo data
```

4. **Start development server**
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📚 API Routes

### Tasks
- `GET /api/tasks` - Fetch all tasks
- `POST /api/tasks` - Create new task
- `PUT /api/tasks/[id]` - Update task
- `DELETE /api/tasks/[id]` - Delete task

### Authentication (stub)
- `POST /api/auth/signup` - User registration
- `POST /api/auth/signin` - User login
- `POST /api/auth/logout` - User logout

## 🎨 Color Palette

- **Primary Gradient**: `#4F46E5 → #6366F1`
- **Secondary Dark**: `#0F172A`, `#111827`
- **Light**: `#F8FAFC`
- **Border**: `#E2E8F0`

### Status Colors
- **Completed**: Green (`#10b981`)
- **Pending**: Orange (`#f59e0b`)
- **Overdue**: Red (`#ef4444`)
- **In Progress**: Blue (`#3b82f6`)

## 🔐 Authentication

Currently using credentials-based auth stub. For production, implement:
- NextAuth.js with OAuth providers
- Or Clerk for enterprise-grade auth

## 🔄 Real-time Features

Socket.io is configured for:
- Task creation/updates/deletion
- User presence tracking
- Activity logging
- Notification broadcasting

## 📱 Responsive Breakpoints

- **Mobile**: < 640px
- **Tablet**: 640px - 1024px
- **Desktop**: > 1024px
- **Large Desktop**: > 1280px

## 🚢 Deployment

### Deploy to Vercel

```bash
npm i -g vercel
vercel
```

### Docker (optional)
```bash
docker build -t calendrhub .
docker run -p 3000:3000 calendrhub
```

## 📖 Documentation

### Component Guide
Each component in `src/components` is self-documented with TypeScript interfaces and JSDoc comments.

### Database Schema
See `prisma/schema.prisma` for the complete data model including:
- Users and Teams
- Tasks and Events
- Comments and Activity Logs
- Notifications

### Type Definitions
See `src/types/index.ts` for all TypeScript interfaces.

## 🧪 Testing

```bash
npm run test          # Run unit tests
npm run test:e2e      # Run E2E tests
npm run test:coverage # Generate coverage report
```

## 🐛 Troubleshooting

### Database connection issues
- Ensure PostgreSQL is running
- Check DATABASE_URL in `.env.local`
- Run `npx prisma db push` to sync schema

### Socket.io connection fails
- Check `NEXT_PUBLIC_SOCKET_URL` environment variable
- Ensure server and client are on same origin/port

### Build errors
- Clear `.next` folder: `rm -rf .next`
- Reinstall dependencies: `rm -rf node_modules && npm install`

## 📝 License

MIT License - feel free to use this project for personal or commercial use.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📞 Support

For questions or support, please open an issue on GitHub.

---

**Built with ❤️ for modern teams who value productivity and beautiful design.**

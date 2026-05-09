# CalendrHub Database Setup - Complete Guide

## Quick Start (5 minutes)

### Step 1: Create a Free Neon PostgreSQL Database

1. **Go to https://neon.tech**
2. **Sign up** (no credit card required)
3. **Create a new project**
4. **Copy the connection string**:
   - Click "Connection strings" 
   - Select "Node.js"
   - Copy the URL (looks like: `postgresql://user:password@host.neon.tech/dbname?sslmode=require`)

### Step 2: Update Environment Variables

Edit `.env.local` and replace the placeholder:

```env
# Database - Neon PostgreSQL
DATABASE_URL="paste-your-neon-connection-string-here"
```

Example:
```env
DATABASE_URL="postgresql://neondb_owner:ab1234CD5678@ep-cool-wave-12345.us-east-1.aws.neon.tech/neondb?sslmode=require"
```

### Step 3: Create Database Schema

```bash
npm run prisma:migrate
```

This will:
- Create all database tables from the Prisma schema
- Generate TypeScript types for your database

### Step 4: Seed Database with Demo Data

```bash
npm run db:seed
```

This will create:
- 1 demo user (demo@calendrhub.com)
- 4 sample tasks with different statuses

### Step 5: Start the Application

```bash
npm run dev
```

Visit **http://localhost:3000** and start using CalendrHub! ✨

---

## Available Commands

```bash
# Development
npm run dev              # Start development server
npm run build           # Build for production
npm start               # Start production server

# Database
npm run db:migrate      # Run migrations
npm run db:push         # Push schema to database
npm run db:seed         # Populate with demo data
npm run db:studio       # Open Prisma Studio (visual DB browser)
npm run db:reset        # ⚠️ CAUTION: Delete all data and reset

# Aliases
npm run prisma:migrate  # Same as db:migrate (for init)
npm run prisma:generate # Generate Prisma client
```

---

## Database Schema Overview

### Users Table
- `id` - User ID
- `email` - Unique email
- `name` - User name
- `image` - Profile picture URL
- `password` - Hashed password
- `role` - USER or ADMIN
- `createdAt`, `updatedAt` - Timestamps

### Tasks Table
- `id` - Task ID
- `title` - Task name
- `description` - Task details
- `status` - PENDING, IN_PROGRESS, REVIEW, COMPLETED
- `priority` - LOW, MEDIUM, HIGH, URGENT
- `dueDate` - When task is due
- `createdBy` - User who created it (FK → users)
- `assignedToId` - User assigned to task (FK → users)
- `createdAt`, `updatedAt` - Timestamps

### Other Tables
- **Teams** - Workspace containers
- **TeamMembers** - User-team relationships
- **Tags** - Task categories
- **Comments** - Task comments
- **Attachments** - File uploads
- **Activities** - Activity log
- **Notifications** - User notifications

---

## Troubleshooting

### "Connection refused"
**Problem:** Can't connect to database
**Solution:**
- Verify Neon connection string is correct
- Check `.env.local` has no typos
- Try copying connection string again from Neon

### "PrismaClientInitializationError"
**Problem:** Prisma client not found
**Solution:**
```bash
npm run prisma:generate
```

### "ERROR: type "unknown" does not exist"
**Problem:** Schema mismatch
**Solution:**
```bash
# Reset database completely
npm run db:reset
```

### "No such table: User"
**Problem:** Database not migrated yet
**Solution:**
```bash
npm run db:migrate
```

### "Can't find prisma/schema.prisma"
**Problem:** File location issue
**Solution:** Make sure you're running commands from the project root directory:
```bash
cd d:\calender  # Windows
npm run db:migrate
```

---

## Testing the Setup

After migration and seeding:

1. **Visit Prisma Studio** (visual database browser):
```bash
npm run db:studio
```
Open http://localhost:5555 to see all tables and data

2. **Test the application**:
- Start dev server: `npm run dev`
- Open http://localhost:3000
- You should see the dashboard with the 4 demo tasks
- Try creating a new task - it will save to the database
- Refresh the page - the task is still there (proving it's persistent)

3. **Test CRUD operations**:
- ✅ Create: Click "New Task" and create a task
- ✅ Read: All tasks appear on dashboard
- ✅ Update: Click a task to edit it
- ✅ Delete: Delete a task - it removes from database

---

## Environment Variables Reference

```env
# Required - Database connection
DATABASE_URL="postgresql://..."

# Authentication
NEXTAUTH_SECRET=dev-secret-key
NEXTAUTH_URL=http://localhost:3000

# Optional - OAuth providers
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret

# Real-time & API
NEXT_PUBLIC_SOCKET_URL=http://localhost:3000
API_BASE_URL=http://localhost:3000/api
```

---

## Next Steps

After completing database setup:

1. ✅ Database is working
2. ⏳ Implement Socket.io server-side handlers (real-time updates)
3. ⏳ Complete NextAuth configuration
4. ⏳ Create missing pages (Calendar, Tasks, Team, Settings)
5. ⏳ Add error handling and validation

---

## Additional Resources

- **Neon Documentation**: https://neon.tech/docs/introduction
- **Prisma Documentation**: https://www.prisma.io/docs
- **PostgreSQL Docs**: https://www.postgresql.org/docs
- **Next.js Docs**: https://nextjs.org/docs

---

## Support

If you encounter issues:

1. Check the **Troubleshooting** section above
2. Verify `.env.local` is correctly set
3. Try running migrations again: `npm run db:migrate`
4. Reset if needed: `npm run db:reset`
5. Check Prisma Studio: `npm run db:studio`

---

**You're all set! 🚀 Your CalendrHub database is ready to use!**

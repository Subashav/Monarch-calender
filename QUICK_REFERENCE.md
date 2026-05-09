# Production Grade Quick Reference

## 🚀 Quick Start

```bash
# 1. Setup environment
cp .env.production.template .env.production
# Edit .env.production with your values

# 2. Setup database (optional - falls back to in-memory if not configured)
npm run db:migrate
npm run db:seed

# 3. Run development server
npm run dev
# App available at http://localhost:3000

# 4. Build for production
npm run build
npm start
```

## 📋 Key Features

### Error Handling
```
✅ Centralized error classes with HTTP status codes
✅ Standardized error response format {code, message}
✅ Client-side error boundary with recovery
✅ Structured JSON logging for debugging
```

### Security
```
✅ Rate limiting: 100 requests/minute per user/IP
✅ Input validation on all endpoints
✅ Security headers: CORS, X-Frame-Options, XSS protection, etc.
✅ API authentication stub (ready for NextAuth)
```

### Performance
```
✅ Response caching with configurable TTL
✅ Static asset caching
✅ Gzip compression
✅ Image optimization
✅ Vercel Edge Network ready
```

### Database
```
✅ PostgreSQL with Prisma ORM
✅ 11 models with relationships
✅ Automatic fallback to in-memory storage
✅ Migration and seeding scripts included
✅ Ready for Neon, Supabase, or managed PostgreSQL
```

## 🧪 Testing

```bash
# Quick test - create a task
curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"title": "Test Task", "priority": "HIGH"}'

# Get all tasks
curl http://localhost:3000/api/tasks

# Update a task (replace TASK_ID)
curl -X PUT http://localhost:3000/api/tasks/TASK_ID \
  -H "Content-Type: application/json" \
  -d '{"status": "IN_PROGRESS"}'

# Delete a task
curl -X DELETE http://localhost:3000/api/tasks/TASK_ID
```

See TESTING_GUIDE.md for comprehensive testing instructions.

## 📁 Project Structure

```
src/
├── app/                          # Next.js App Router
│   ├── page.tsx                 # Main dashboard
│   ├── layout.tsx               # Root layout
│   └── api/tasks/               # Task API endpoints
├── components/
│   ├── ui/                      # Reusable UI components
│   ├── calendar/                # Calendar component
│   ├── tasks/                   # Task components
│   ├── layout/                  # Layout components
│   └── ErrorBoundary.tsx        # Error boundary
├── lib/
│   ├── db.ts                    # Database service layer (Prisma)
│   ├── task-store.ts            # In-memory fallback storage
│   ├── errors.ts                # Error classes & Logger
│   ├── rate-limit.ts            # Rate limiting middleware
│   ├── cache.ts                 # Response caching utility
│   └── utils.ts                 # Helper utilities
├── types/                       # TypeScript type definitions
├── config/                      # Configuration files
└── contexts/                    # React context providers

prisma/
├── schema.prisma                # Database schema
└── seed.ts                      # Seed script

documentation/
├── PRODUCTION_DEPLOYMENT.md     # Deployment guide
├── PRODUCTION_GRADE_SUMMARY.md  # Feature summary
└── TESTING_GUIDE.md             # Testing procedures
```

## 🔧 API Endpoints

### GET /api/tasks
**Returns:** Array of tasks
**Rate Limit:** 100/min
**Errors:** 429 (rate limit), 500 (server error)
```bash
curl http://localhost:3000/api/tasks
```

### POST /api/tasks
**Creates:** New task
**Rate Limit:** 100/min
**Validates:** title (required), description, priority, status, dueDate
**Errors:** 400 (validation), 429 (rate limit), 500 (server error)
```bash
curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"title": "My Task", "priority": "HIGH"}'
```

### PUT /api/tasks/[id]
**Updates:** Specific task
**Rate Limit:** 100/min
**Validates:** All fields optional (partial updates)
**Errors:** 400 (validation), 404 (not found), 429 (rate limit), 500 (error)
```bash
curl -X PUT http://localhost:3000/api/tasks/task-id \
  -H "Content-Type: application/json" \
  -d '{"status": "IN_PROGRESS"}'
```

### DELETE /api/tasks/[id]
**Deletes:** Specific task
**Rate Limit:** 100/min
**Errors:** 404 (not found), 429 (rate limit), 500 (error)
```bash
curl -X DELETE http://localhost:3000/api/tasks/task-id
```

## 📊 Environment Variables

```env
# Required for production
DATABASE_URL="postgresql://..."
NEXTAUTH_SECRET="at-least-32-characters"
NEXTAUTH_URL="https://yourdomain.com"

# Optional
SENTRY_DSN="https://..."
LOG_LEVEL="info"
ENABLE_ANALYTICS="true"
REDIS_URL="redis://..."
```

## 🐛 Debugging

### View Logs
```bash
# Development logs appear in terminal
# Production logs configured for Sentry/CloudWatch

# Check specific request
# Look for {"timestamp": "...", "level": "info", "message": "..."}
```

### Test Rate Limiting
```bash
# Send 101 requests - 101st should return 429
for i in {1..101}; do
  curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3000/api/tasks
done
```

### Test Validation
```bash
# Missing required field
curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{}' | grep VALIDATION_ERROR

# Invalid priority
curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"title": "Test", "priority": "INVALID"}' | grep VALIDATION_ERROR
```

## 📈 Deployment Checklist

- [ ] Set DATABASE_URL to production PostgreSQL
- [ ] Set NEXTAUTH_SECRET (32+ random characters)
- [ ] Set NEXTAUTH_URL to production domain
- [ ] Run `npm run build` - verify no errors
- [ ] Run `npm run db:migrate` - create tables
- [ ] Setup monitoring (Sentry/CloudWatch)
- [ ] Enable HTTPS/TLS
- [ ] Configure backups
- [ ] Test all endpoints in production
- [ ] Monitor error logs for first 24 hours

## 🔗 Important Links

- **Next.js Docs**: https://nextjs.org/docs
- **Prisma Docs**: https://www.prisma.io/docs
- **Tailwind CSS**: https://tailwindcss.com/docs
- **TypeScript**: https://www.typescriptlang.org/docs
- **Vercel Deployment**: https://vercel.com/docs
- **Neon PostgreSQL**: https://neon.tech/docs

## ✅ Build Status

```
✓ TypeScript: Clean
✓ Next.js: Compiling
✓ Tailwind CSS: Building
✓ Production Build: Ready
✓ Middleware: Configured via next.config.ts
✓ Error Handling: Active
✓ Rate Limiting: Enabled
✓ Logging: Structured JSON
```

## 📞 Quick Help

**"Build failing"**
```bash
rm -rf .next node_modules
npm install
npm run build
```

**"Database not working"**
```bash
# Check connection
psql $DATABASE_URL -c "SELECT 1"

# Run migrations
npm run db:migrate

# Or check if using fallback
# (Works without database)
```

**"Rate limiting not working"**
```bash
# Restart dev server
npm run dev
```

**"Can't create tasks"**
```bash
# Check if DATABASE_URL is set
echo $DATABASE_URL

# If empty, falls back to in-memory (works fine for testing)
```

---

**Version**: 1.0.0 - Production Ready
**Last Updated**: May 2026
**Status**: ✅ All systems operational

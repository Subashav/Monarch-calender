# Database Setup Guide

## Option 1: Docker (Recommended for Local Development)

### Prerequisites
- Docker Desktop installed on your system
- Windows: Download from https://www.docker.com/products/docker-desktop

### Setup Steps

1. **Start PostgreSQL with Docker:**
```bash
docker-compose up -d
```

This will start a PostgreSQL database container with:
- Database: `calendrhub_dev`
- Username: `calendrhub_user`
- Password: `calendrhub_password_dev`
- Port: `5432`

2. **Verify the database is running:**
```bash
docker ps
# Look for the calendrhub-db container
```

3. **Run Prisma migrations:**
```bash
npx prisma migrate dev --name init
```

4. **Generate Prisma Client:**
```bash
npx prisma generate
```

5. **Optional: Seed the database with mock data:**
```bash
npx prisma db seed
```

### Stop the database:
```bash
docker-compose down
```

### Backup/Restore data:
```bash
# Backup
docker-compose exec -T postgres pg_dump -U calendrhub_user calendrhub_dev > backup.sql

# Restore
docker-compose exec -T postgres psql -U calendrhub_user calendrhub_dev < backup.sql
```

---

## Option 2: Cloud Database (Neon PostgreSQL)

### Setup Steps

1. **Create a free account at https://neon.tech**

2. **Create a new project** and copy the connection string

3. **Update `.env.local`:**
```env
DATABASE_URL="your-neon-connection-string-here"
```

4. **Run migrations:**
```bash
npx prisma migrate dev --name init
```

---

## Option 3: Cloud Database (Supabase)

### Setup Steps

1. **Create account at https://supabase.com**

2. **Create new project** and wait for initialization

3. **Copy PostgreSQL connection string** from Settings → Database

4. **Update `.env.local`:**
```env
DATABASE_URL="postgresql://postgres:password@host:5432/postgres"
```

5. **Run migrations:**
```bash
npx prisma migrate dev --name init
```

---

## Troubleshooting

### Connection refused
- Ensure PostgreSQL is running: `docker-compose up -d`
- Check port 5432 is not in use by another service

### "PrismaClientInitializationError"
- Run `npx prisma generate`
- Verify DATABASE_URL in `.env.local`

### Port 5432 already in use
```bash
# Find and stop the container using port 5432
docker ps | grep 5432
docker kill <container_id>
```

### Reset database (CAUTION - deletes all data)
```bash
npx prisma migrate reset
```

---

## Database Schema

The database includes these tables:
- `users` - User accounts and profiles
- `teams` - Team/workspace containers
- `team_members` - User-team relationships
- `tasks` - Task management
- `events` - Calendar events
- `tags` - Task tags/labels
- `comments` - Task comments
- `attachments` - File attachments
- `activities` - Activity logs
- `notifications` - User notifications

---

## Next Steps

After database setup:

1. Configure authentication in `src/config/auth.ts`
2. Create API routes in `src/app/api/`
3. Connect frontend to backend APIs
4. Test with Prisma Studio: `npx prisma studio`

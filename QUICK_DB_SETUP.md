# Database Setup - Quick Start

Since Docker is not installed, here are the easiest options:

## Option 1: Neon PostgreSQL (RECOMMENDED - No Setup Needed)

✅ **Easiest & Fastest**

1. **Go to https://neon.tech and sign up** (free)

2. **Create a new project** - takes 1 minute

3. **Copy your connection string** from the dashboard (looks like):
```
postgresql://user:password@host.neon.tech/dbname?sslmode=require
```

4. **Update `.env.local`:**
```env
DATABASE_URL="your-connection-string-here"
```

5. **Run migrations:**
```bash
npx prisma migrate dev --name init
```

6. **Done!** Your database is live in the cloud ☁️

---

## Option 2: Local SQLite (FOR QUICK TESTING ONLY)

✅ **Works immediately, no setup**
⚠️ **Not recommended for production**

1. **Update `prisma/schema.prisma`** - change first line to:
```prisma
datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}
```

2. **Update `.env.local`:**
```env
DATABASE_URL="file:./dev.db"
```

3. **Run migrations:**
```bash
npx prisma migrate dev --name init
```

---

## Option 3: Install Docker Desktop (Full Setup)

If you prefer local development:

1. Download Docker Desktop: https://www.docker.com/products/docker-desktop
2. Install and restart your computer
3. Follow the Docker setup instructions in `DATABASE_SETUP.md`

---

## My Recommendation 🎯

**Use Neon PostgreSQL:**
- ✅ Free tier with plenty of resources
- ✅ Cloud-based (scalable for production)
- ✅ No local setup or maintenance
- ✅ Real PostgreSQL database (not SQLite)
- ✅ Production-ready

**Steps:**
1. Sign up at neon.tech
2. Get connection string
3. Update .env.local
4. Run migrations

**Takes 5 minutes total!**

---

## Commands Reference

After database setup:

```bash
# Create/update database
npx prisma migrate dev --name init

# View data in browser (Prisma Studio)
npx prisma studio

# Reset database (CAUTION: deletes all data)
npx prisma migrate reset

# Generate Prisma client
npx prisma generate
```

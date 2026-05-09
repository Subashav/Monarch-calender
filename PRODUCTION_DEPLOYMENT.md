# Production Deployment Guide - CalendrHub

## Pre-Deployment Checklist

### ✅ Infrastructure
- [ ] PostgreSQL database configured (Neon, Supabase, or managed RDS)
- [ ] Redis cache layer configured (optional but recommended)
- [ ] CDN configured for static assets (Vercel Edge Network)
- [ ] HTTPS/TLS enabled
- [ ] Domain name configured

### ✅ Security
- [ ] All secrets stored in environment variables
- [ ] NEXTAUTH_SECRET generated (minimum 32 characters)
- [ ] Security headers configured (done via middleware)
- [ ] CORS properly configured
- [ ] Rate limiting enabled
- [ ] Input validation active on all endpoints

### ✅ Performance
- [ ] Build optimized with `npm run build`
- [ ] Database indexes created
- [ ] Caching headers configured
- [ ] Image optimization enabled
- [ ] Font optimization enabled

### ✅ Monitoring
- [ ] Error tracking service configured (Sentry, DataDog, etc.)
- [ ] Performance monitoring enabled
- [ ] Logging configured
- [ ] Uptime monitoring configured
- [ ] Database backups configured

### ✅ Testing
- [ ] All API endpoints tested
- [ ] Error scenarios tested
- [ ] Rate limiting verified
- [ ] Database failover tested

## Environment Variables Template

Create `.env.production` with the following (DO NOT commit secrets):

```env
# Database (Required)
DATABASE_URL="postgresql://user:password@host:5432/dbname?sslmode=require"

# Authentication
NEXTAUTH_SECRET="generate-32-char-random-string-here"
NEXTAUTH_URL="https://yourdomain.com"

# OAuth Providers (Optional)
GOOGLE_CLIENT_ID="your-client-id"
GOOGLE_CLIENT_SECRET="your-client-secret"
GITHUB_CLIENT_ID="your-client-id"
GITHUB_CLIENT_SECRET="your-client-secret"

# Socket.io & API
NEXT_PUBLIC_SOCKET_URL="https://yourdomain.com"
API_BASE_URL="https://yourdomain.com/api"

# Monitoring (Optional)
SENTRY_DSN="https://your-sentry-dsn"
LOG_LEVEL="info"

# Feature Flags
ENABLE_ANALYTICS="true"
ENABLE_ERROR_REPORTING="true"
```

## Deployment Steps

### Option 1: Deploy to Vercel (Recommended)

1. **Push to GitHub**
   ```bash
   git push origin main
   ```

2. **Connect to Vercel**
   - Go to https://vercel.com
   - Import project from GitHub
   - Select `next` framework
   - Configure environment variables

3. **Deploy**
   ```bash
   vercel deploy --prod
   ```

### Option 2: Deploy to Docker

1. **Create Dockerfile**
   ```dockerfile
   FROM node:20-alpine AS builder
   WORKDIR /app
   COPY package*.json ./
   RUN npm ci
   COPY . .
   RUN npm run build

   FROM node:20-alpine
   WORKDIR /app
   ENV NODE_ENV=production
   COPY package*.json ./
   RUN npm ci --only=production
   COPY --from=builder /app/.next ./.next
   COPY --from=builder /app/public ./public

   EXPOSE 3000
   CMD ["npm", "start"]
   ```

2. **Build and push**
   ```bash
   docker build -t calendrhub:latest .
   docker push your-registry/calendrhub:latest
   ```

### Option 3: Deploy to AWS EC2/ECS

1. **Create ECR repository**
   ```bash
   aws ecr create-repository --repository-name calendrhub
   ```

2. **Build and push image**
   ```bash
   aws ecr get-login-password | docker login --username AWS --password-stdin <account>.dkr.ecr.<region>.amazonaws.com
   docker build -t calendrhub:latest .
   docker tag calendrhub:latest <account>.dkr.ecr.<region>.amazonaws.com/calendrhub:latest
   docker push <account>.dkr.ecr.<region>.amazonaws.com/calendrhub:latest
   ```

3. **Configure ECS task and service**

## Database Setup for Production

### 1. Create PostgreSQL Database (Neon)

```bash
# Recommended for small-to-medium projects
1. Go to https://neon.tech
2. Create project
3. Copy connection string
4. Update DATABASE_URL in production environment
```

### 2. Run Migrations

```bash
# Via Vercel CLI
vercel env pull
npm run db:migrate

# Or manually
npx prisma migrate deploy
```

### 3. Backup Strategy

```bash
# Automated backups (configure in Neon dashboard)
# - Frequency: Daily
# - Retention: 30 days

# Manual backup
pg_dump $DATABASE_URL > backup.sql

# Restore
psql $DATABASE_URL < backup.sql
```

## Performance Optimization

### 1. Enable Caching

```typescript
// In next.config.ts
export default {
  onDemandEntries: {
    maxInactiveAge: 60 * 1000,
    pagesBufferLength: 5,
  },
  // Enable SWR for API responses
  swr: 1,
};
```

### 2. Database Optimization

```sql
-- Create indexes for frequently queried fields
CREATE INDEX idx_tasks_created_by ON tasks(created_by);
CREATE INDEX idx_tasks_status ON tasks(status);
CREATE INDEX idx_tasks_due_date ON tasks(due_date);
CREATE INDEX idx_tasks_user_id ON tasks(assigned_to_id);
```

### 3. Image Optimization

- Use Next.js Image component
- Enable automatic image optimization
- Configure CDN caching for `/public` folder

## Monitoring & Error Tracking

### 1. Setup Sentry (Error Tracking)

```bash
npm install @sentry/nextjs

# Configure in next.config.ts
```

### 2. Setup Logging

```bash
# CloudWatch (AWS)
npm install aws-sdk pino-cloudwatch

# Or Datadog
npm install @datadog/browser-rum
```

### 3. Configure Alerts

- CPU usage > 80%
- Memory usage > 85%
- Error rate > 1%
- Response time > 1000ms
- Database connection failures

## Security Hardening

### 1. HTTPS/TLS
- ✅ Configured via Vercel
- ✅ Automatic certificate renewal

### 2. API Security
- ✅ Rate limiting: 100 requests/minute
- ✅ Input validation: All fields validated
- ✅ CORS: Restricted to origin domains
- ✅ Headers: Security headers set

### 3. Data Protection
- ✅ Secrets encrypted at rest
- ✅ Passwords hashed with bcrypt
- ✅ API keys rotated regularly
- ✅ Database backups encrypted

### 4. Access Control
- ✅ Authentication required for all endpoints
- ✅ Authorization checks on resources
- ✅ User isolation (can't access other users' data)

## Rollback Procedure

### Vercel
```bash
# View deployments
vercel deployments list

# Rollback to previous version
vercel rollback
```

### Docker/Kubernetes
```bash
# Rollback to previous image
kubectl set image deployment/calendrhub calendrhub=registry/calendrhub:previous-tag
```

## Maintenance

### Daily Tasks
- Monitor error logs
- Check application performance
- Verify database backups completed

### Weekly Tasks
- Review security logs
- Update dependencies (if security patches)
- Check database size growth

### Monthly Tasks
- Analyze performance metrics
- Review and optimize slow queries
- Update SSL certificate status
- Conduct security review

## Support & Troubleshooting

### Database Connection Issues
```bash
# Test connection
psql $DATABASE_URL -c "SELECT 1"

# View logs
heroku logs -t -a calendrhub
```

### Performance Issues
```bash
# Check slow queries
EXPLAIN ANALYZE SELECT * FROM tasks WHERE status = 'PENDING';

# Monitor real-time queries
SELECT * FROM pg_stat_statements ORDER BY total_time DESC LIMIT 10;
```

### Out of Memory
```bash
# Increase container memory
# Vercel: Increase function timeout and memory
# Docker: Update memory limit in docker-compose.yml
```

## Production SLA

| Metric | Target |
|--------|--------|
| Uptime | 99.9% |
| Response Time (p95) | < 500ms |
| Response Time (p99) | < 1000ms |
| Error Rate | < 0.1% |
| Recovery Time | < 5 minutes |

## Post-Launch

1. **Monitor closely for first 24 hours**
2. **Check error tracking dashboard daily**
3. **Review performance metrics weekly**
4. **Plan capacity based on growth**
5. **Schedule regular security audits**

## Contacts & Resources

- **Error Tracking**: Sentry Dashboard
- **Logs**: Vercel/CloudWatch Dashboard
- **Database**: Neon/Supabase Dashboard
- **Performance**: Vercel Analytics
- **Status**: Status page: `https://yourdomain.com/status`

---

**Last Updated**: May 2026
**Version**: 1.0.0

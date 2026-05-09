# Production Testing Guide - CalendrHub

## Quick Start Testing

```bash
# Start development server
npm run dev

# In another terminal, run tests
npm test

# Or build and test production build
npm run build
npm start
```

## API Testing Guide

### Prerequisites
- Development server running: `npm run dev`
- Optional: Postman or curl installed
- Base URL: `http://localhost:3000/api`

### 1. Test Task Creation (POST /tasks)

```bash
# ✅ Success Case: Create valid task
curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Test Task",
    "description": "This is a test task",
    "priority": "HIGH",
    "status": "PENDING",
    "dueDate": "2026-12-31"
  }'

# Expected: 201 with created task including id, createdAt, updatedAt

# ❌ Error Case 1: Missing required title
curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"priority": "HIGH"}'

# Expected: 400 with code "VALIDATION_ERROR", message about missing title

# ❌ Error Case 2: Invalid priority
curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"title": "Test", "priority": "INVALID"}'

# Expected: 400 with validation error

# ❌ Error Case 3: Invalid date format
curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"title": "Test", "dueDate": "not-a-date"}'

# Expected: 400 with validation error
```

### 2. Test Task Retrieval (GET /tasks)

```bash
# ✅ Success Case: Get all tasks
curl http://localhost:3000/api/tasks

# Expected: 200 with array of tasks
# Should include: id, title, status, priority, dueDate, createdAt, updatedAt

# Check response headers for rate limit info
curl -i http://localhost:3000/api/tasks | grep X-RateLimit

# Expected headers:
# - X-RateLimit-Remaining: 99 (after first request)
```

### 3. Test Task Update (PUT /tasks/[id])

```bash
# First, get a task ID
TASK_ID=$(curl -s http://localhost:3000/api/tasks | jq -r '.[0].id')

# ✅ Success Case: Update task
curl -X PUT http://localhost:3000/api/tasks/$TASK_ID \
  -H "Content-Type: application/json" \
  -d '{"status": "IN_PROGRESS", "priority": "URGENT"}'

# Expected: 200 with updated task

# ❌ Error Case 1: Invalid task ID
curl -X PUT http://localhost:3000/api/tasks/invalid-id \
  -H "Content-Type: application/json" \
  -d '{"status": "IN_PROGRESS"}'

# Expected: 400 or 404 with error

# ❌ Error Case 2: Invalid status
curl -X PUT http://localhost:3000/api/tasks/$TASK_ID \
  -H "Content-Type: application/json" \
  -d '{"status": "INVALID_STATUS"}'

# Expected: 400 with validation error
```

### 4. Test Task Deletion (DELETE /tasks/[id])

```bash
# ✅ Success Case: Delete task
TASK_ID=$(curl -s http://localhost:3000/api/tasks | jq -r '.[0].id')
curl -X DELETE http://localhost:3000/api/tasks/$TASK_ID

# Expected: 200 with success: true

# ❌ Error Case: Delete non-existent task
curl -X DELETE http://localhost:3000/api/tasks/non-existent-id

# Expected: 404 with error
```

## Rate Limiting Testing

### Test Rate Limit Threshold

```bash
# Script to test rate limiting (100 requests per minute)
for i in {1..105}; do
  echo "Request $i"
  response=$(curl -s -w "\n%{http_code}" http://localhost:3000/api/tasks)
  status=$(echo "$response" | tail -n1)
  
  if [ "$status" == "429" ]; then
    echo "✓ Rate limited at request $i"
    break
  fi
  
  sleep 0.1
done

# Expected: Should reach 429 status after 100 requests
```

### Test Rate Limit Reset

```bash
# Send 100 requests to hit limit
for i in {1..100}; do curl -s http://localhost:3000/api/tasks > /dev/null; done

# Check that we're rate limited
curl -i http://localhost:3000/api/tasks 2>&1 | grep -E "HTTP|X-RateLimit|Retry-After"

# Expected: 429 with Retry-After header showing seconds

# Wait for rate limit window to reset (60 seconds)
sleep 61

# Test again - should work
curl -i http://localhost:3000/api/tasks | grep "HTTP"
# Expected: 200
```

## Input Validation Testing

### Comprehensive Validation Test Cases

```bash
# Test 1: Title validation (required, max 255 chars)
curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"title": ""}'
# Expected: 400 - empty title

curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"title": "'$(printf 'x%.0s' {1..256})'"}'
# Expected: 400 - title too long

# Test 2: Description validation (max 5000 chars)
curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"title": "Test", "description": "'$(printf 'x%.0s' {1..5001})'"}'
# Expected: 400 - description too long

# Test 3: Priority validation
for priority in "LOW" "MEDIUM" "HIGH" "URGENT" "INVALID"; do
  echo "Testing priority: $priority"
  curl -s -X POST http://localhost:3000/api/tasks \
    -H "Content-Type: application/json" \
    -d "{\"title\": \"Test\", \"priority\": \"$priority\"}" | jq .code
done
# Expected: Valid priorities return 201, "INVALID" returns 400

# Test 4: Status validation
for status in "PENDING" "IN_PROGRESS" "REVIEW" "COMPLETED" "ARCHIVED" "INVALID"; do
  echo "Testing status: $status"
  curl -s -X POST http://localhost:3000/api/tasks \
    -H "Content-Type: application/json" \
    -d "{\"title\": \"Test\", \"status\": \"$status\"}" | jq .code
done
# Expected: Valid statuses return 201, "INVALID" returns 400

# Test 5: Date validation (ISO 8601 format)
for date in "2026-12-31" "2026-12-31T00:00:00Z" "invalid" "2026-13-01"; do
  echo "Testing date: $date"
  curl -s -X POST http://localhost:3000/api/tasks \
    -H "Content-Type: application/json" \
    -d "{\"title\": \"Test\", \"dueDate\": \"$date\"}" | jq .code
done
# Expected: Valid dates return 201, invalid return 400
```

## Error Handling Testing

### Test All Error Responses

```bash
# Test 1: Validation error response format
response=$(curl -s -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{}')

echo "$response" | jq .
# Expected: {"code": "VALIDATION_ERROR", "message": "..."}

# Test 2: Rate limit response format
# (after 100 requests)
response=$(curl -s http://localhost:3000/api/tasks)
echo "$response" | jq .
# Expected: {"code": "RATE_LIMIT_EXCEEDED", "message": "..."}

# Test 3: Not found response format
response=$(curl -s -X DELETE http://localhost:3000/api/tasks/non-existent)
echo "$response" | jq .
# Expected: {"code": "NOT_FOUND", "message": "..."}

# Test 4: Internal error response format
# (can't easily trigger without modifying code, but should have same format)
# Expected: {"code": "INTERNAL_ERROR", "message": "..."}
```

## Database Integration Testing

### Test with Real PostgreSQL (if configured)

```bash
# Prerequisites:
# 1. Set DATABASE_URL in .env.local
# 2. Run: npm run db:migrate
# 3. Run: npm run db:seed

# Test that data persists across API calls
task_id=$(curl -s -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"title": "Persistence Test", "priority": "HIGH"}' | jq -r .id)

echo "Created task: $task_id"

# Wait a second, then fetch it
sleep 1
curl -s http://localhost:3000/api/tasks | jq ".[] | select(.id == \"$task_id\")"

# Expected: Should return the task we just created

# Restart server and test data still exists
# (Stop with Ctrl+C, then `npm run dev` again)
curl -s http://localhost:3000/api/tasks | jq ".[] | select(.id == \"$task_id\")"

# Expected: Task should still exist in database
```

## Performance Testing

### Load Testing

```bash
# Using Apache Bench (install with: apt-get install apache2-utils)
# Send 1000 requests with 10 concurrent:
ab -n 1000 -c 10 http://localhost:3000/api/tasks

# Expected output shows:
# - Requests per second: > 50
# - Mean response time: < 100ms
# - Percentage served within specified time:
#   - 50%: < 50ms
#   - 90%: < 100ms
#   - 99%: < 500ms

# Or using curl in bash:
time for i in {1..100}; do
  curl -s http://localhost:3000/api/tasks > /dev/null
done

# Expected: Total time < 10 seconds for 100 requests
```

### Response Time Verification

```bash
# Check response times for different operations
echo "=== GET /tasks ==="
curl -w "\nTime: %{time_total}s\n" http://localhost:3000/api/tasks > /dev/null

echo "=== POST /tasks ==="
curl -w "\nTime: %{time_total}s\n" -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"title": "Test"}' > /dev/null

# Expected: All responses < 100ms (development)
```

## UI/UX Testing

### Dashboard Testing

```bash
# 1. Navigate to http://localhost:3000
# 2. Verify UI loads without errors
# 3. Check browser console for errors (F12)
# 4. Verify tasks display correctly
# 5. Test creating a new task via UI
# 6. Test updating a task
# 7. Test deleting a task
# 8. Test error messages appear appropriately
# 9. Check that dates display correctly with calendar icons
# 10. Test responsive design (resize browser window)
```

## Continuous Integration Testing

### GitHub Actions (Optional Setup)

```yaml
# .github/workflows/test.yml
name: Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    services:
      postgres:
        image: postgres:15
        env:
          POSTGRES_DB: test
          POSTGRES_PASSWORD: test
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
        ports:
          - 5432:5432

    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: 20
      
      - run: npm ci
      - run: npm run db:migrate
      - run: npm run build
      - run: npm test
```

## Test Report Checklist

After running all tests, verify:

- ✅ All GET requests return 200
- ✅ All POST requests with valid data return 201
- ✅ All PUT requests with valid data return 200
- ✅ All DELETE requests return 200
- ✅ Invalid input returns 400 with validation error
- ✅ Rate limiting returns 429 after 100 requests
- ✅ Not found cases return 404
- ✅ All errors have `code` and `message` fields
- ✅ All responses have proper HTTP status codes
- ✅ Response times are under 100ms in development
- ✅ UI displays tasks and allows CRUD operations
- ✅ Dates display with calendar icons
- ✅ No errors in browser console
- ✅ Data persists across page reloads (with real DB)

## Troubleshooting

### Issue: Rate limit not working
**Solution**: 
```bash
# Restart dev server - in-memory rate limit map starts fresh
npm run dev
```

### Issue: Database connection errors
**Solution**:
```bash
# Verify DATABASE_URL is set
echo $DATABASE_URL

# Test connection
psql $DATABASE_URL -c "SELECT 1"

# Run migrations
npm run db:migrate
```

### Issue: Task creation returns 500
**Solution**:
```bash
# Check server logs for error message
# Verify all required fields are provided
# Check request body is valid JSON
```

---

**Last Updated**: May 2026
**Version**: 1.0.0

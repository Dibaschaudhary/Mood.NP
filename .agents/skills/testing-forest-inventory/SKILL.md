# Testing Forest Inventory App

## Overview
The Forest Inventory App is a monorepo with `backend/` (Node.js/Express/PostgreSQL) and `mobile/` (React Native/Expo). Testing focuses on the backend API and admin dashboard since the mobile app requires a device/emulator.

## Prerequisites

### Environment Setup
1. PostgreSQL must be running locally
2. Database `forest_inventory` must exist with user `devin`
3. Backend dependencies installed: `cd backend && npm install`
4. Prisma migrations applied: `npx prisma migrate dev --name init` or `npx prisma db push`
5. Database seeded: `npm run db:seed`
6. Start server: `npm run dev` (runs on port 3000)

### Devin Secrets Needed
None — all test credentials are local development passwords hardcoded in the seed script.

### Test Accounts
| Username | Password | Role |
|----------|----------|------|
| admin | admin123 | ADMIN |
| fieldworker1 | worker123 | FIELD_WORKER |

## Testing the Admin Dashboard (Browser)

1. Navigate to `http://localhost:3000/admin`
2. Login with admin/admin123
3. Verify:
   - Stats cards show correct totals (Users, Surveys, Trees)
   - Species Distribution chart renders with bar counts
   - Recent Surveys table shows seeded survey data
   - Tree Records table is populated with paginated rows
4. Test auth guard: logout, login as fieldworker1/worker123 — should show "Admin access required" error

## Testing API Endpoints (curl)

### Authentication
```bash
# Login and get token
TOKEN=$(curl -s -X POST http://localhost:3000/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"username":"fieldworker1","password":"worker123"}' | python3 -c "import sys,json; print(json.load(sys.stdin)['token'])")
```

### Sync Push
```bash
curl -s -X POST http://localhost:3000/api/sync/push \
  -H 'Content-Type: application/json' \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "surveys": [{"clientId": "test-001", "name": "Test Survey", "startDate": "2024-01-01T00:00:00Z", "updatedAt": "2024-01-01T00:00:00Z"}],
    "trees": [{"clientId": "tree-001", "surveyClientId": "test-001", "species": "Douglas Fir", "dbh": 45, "latitude": 48.5, "longitude": -123.4, "updatedAt": "2024-01-01T00:00:00Z"}]
  }'
```
Expect: `action: "created"` for new records, `action: "skipped_server_newer"` for older timestamps (LWW).

### CSV Export
```bash
# Get survey ID first
SURVEY_ID=$(curl -s http://localhost:3000/api/surveys -H "Authorization: Bearer $TOKEN" | python3 -c "import sys,json; print(json.load(sys.stdin)[0]['id'])")
curl -s "http://localhost:3000/api/export/csv/survey/$SURVEY_ID" -H "Authorization: Bearer $TOKEN"
```
Expect: CSV with headers `Tree ID,Species,Species (Other),DBH (cm),Height (m),Latitude,Longitude,GPS Accuracy (m),Notes,Recorded At`.

### Auth Guard
```bash
curl -s -w "\nHTTP:%{http_code}" http://localhost:3000/api/admin/stats -H "Authorization: Bearer $TOKEN"
```
Expect: HTTP 403 with `{"error": "Admin access required"}` when using field worker token.

## Key Testing Flows

1. **End-to-end sync**: Push survey+tree via sync API → verify admin stats increment → verify new data appears in dashboard
2. **LWW conflict resolution**: Push same clientId with older `updatedAt` → verify `action: "skipped_server_newer"`
3. **Role-based access**: Field worker token should get 403 on `/api/admin/*` endpoints
4. **Data export**: CSV should have correct column count and row count matching tree records

## Common Issues
- If PostgreSQL is not running: `sudo systemctl start postgresql`
- If database doesn't exist: `sudo -u postgres psql -c "CREATE DATABASE forest_inventory OWNER devin;"`
- If Prisma client is stale: `npx prisma generate`
- The admin dashboard login form may retain previous credentials in the input fields after logout
- Mobile app testing requires an Android emulator or physical device — not available in standard Devin environments

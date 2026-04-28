# Demo Walkthrough

## Prerequisites
- Backend running on `localhost:3000`
- Database seeded with test data
- Mobile app running on device/emulator

## Step 1: Login

1. Open the app
2. Default credentials:
   - **Admin**: `admin` / `admin123`
   - **Field Worker**: `fieldworker1` / `worker123`
3. Or tap "Continue Offline" to use without server

## Step 2: Create a Survey

1. On the Surveys tab, tap **"+ New Survey"**
2. Enter survey name: "Demo Forest Plot A"
3. Add optional description
4. GPS location auto-fills (or enter manually)
5. Tap **"Create Survey"**
6. Survey appears in list with "Pending" sync badge

## Step 3: Record Trees

1. Tap on the new survey
2. Tap **"Add Tree"**
3. Select species from dropdown (or choose "Other")
4. Enter DBH (e.g., 45.2 cm)
5. Enter height (e.g., 22.5 m)
6. GPS auto-fills from device location
7. Add notes if needed
8. Tap **"Save Tree"**
9. Choose "Add Another" or "Done"
10. Repeat for multiple trees

## Step 4: View on Map

1. Tap **"Map"** button on survey detail, or go to Map tab
2. See all trees plotted as markers
3. Tap a marker to see tree details (species, DBH, height)
4. Green = synced, Yellow = pending sync

## Step 5: Sync Data

1. Go to **Settings** tab
2. See sync status: pending/synced/error counts
3. Tap **"Sync Now"**
4. Wait for sync to complete
5. Pending badges change to "Synced"

## Step 6: Admin Dashboard

1. Open browser to `http://localhost:3000/admin`
2. Login with admin credentials
3. View dashboard:
   - Total users, surveys, trees counts
   - Species distribution bar chart
   - Recent surveys table
   - Tree records with pagination

## Step 7: Export Data

1. From admin dashboard or API:
   - CSV export: `GET /api/export/csv/survey/:id`
   - Report: `GET /api/export/report/survey/:id`

## Offline Testing

1. Put device in airplane mode
2. Create a new survey and add trees
3. Data saves locally without errors
4. Re-enable connectivity
5. Tap "Sync Now" or wait for auto-sync
6. Data appears on server

## Test Accounts

| Username      | Password    | Role         |
|---------------|-------------|--------------|
| admin         | admin123    | ADMIN        |
| fieldworker1  | worker123   | FIELD_WORKER |

## API Endpoints Quick Reference

| Method | Endpoint                      | Description          |
|--------|-------------------------------|----------------------|
| POST   | /api/auth/login               | User login           |
| POST   | /api/auth/register            | User registration    |
| GET    | /api/surveys                  | List surveys         |
| POST   | /api/surveys                  | Create survey        |
| GET    | /api/trees/survey/:id         | List trees           |
| POST   | /api/trees                    | Create tree          |
| POST   | /api/sync/push                | Push sync            |
| GET    | /api/sync/pull                | Pull sync            |
| GET    | /api/export/csv/survey/:id    | Export CSV           |
| GET    | /api/export/report/survey/:id | Survey report        |
| GET    | /api/species                  | List species         |
| GET    | /api/admin/stats              | Admin dashboard data |
| GET    | /api/health                   | Health check         |

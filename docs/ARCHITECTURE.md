# Architecture: Offline-First Forest Inventory App

## Overview

This application follows an **offline-first architecture** designed for forestry field workers operating in remote areas with unreliable connectivity. The system ensures data integrity and availability regardless of network conditions.

## System Architecture

```
┌─────────────────────────────────────────────────┐
│                 Mobile App (React Native/Expo)   │
│  ┌──────────┐  ┌──────────┐  ┌───────────────┐  │
│  │  UI Layer │  │  Store   │  │  Sync Engine  │  │
│  │ (Screens) │──│ (Zustand)│──│  (Background) │  │
│  └──────────┘  └──────────┘  └───────────────┘  │
│        │              │              │           │
│  ┌─────────────────────────────────────────────┐ │
│  │           SQLite (Local Database)            │ │
│  │  surveys | trees | species | sync_queue     │ │
│  └─────────────────────────────────────────────┘ │
└──────────────────────┬──────────────────────────┘
                       │ HTTP (when online)
                       ▼
┌─────────────────────────────────────────────────┐
│              Backend (Node.js + Express)          │
│  ┌──────────┐  ┌──────────┐  ┌───────────────┐  │
│  │  Auth    │  │  Sync    │  │   Export      │  │
│  │  (JWT)   │  │  Engine  │  │   (CSV)       │  │
│  └──────────┘  └──────────┘  └───────────────┘  │
│        │              │              │           │
│  ┌─────────────────────────────────────────────┐ │
│  │         PostgreSQL (Server Database)         │ │
│  │  users | surveys | trees | species          │ │
│  └─────────────────────────────────────────────┘ │
│                                                   │
│  ┌─────────────────────────────────────────────┐ │
│  │       Admin Dashboard (Static HTML)          │ │
│  └─────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────┘
```

## Offline-First Design

### Principles

1. **Local-First Storage**: All data is written to SQLite first, never directly to the server
2. **Sync Status Tracking**: Every record has a `sync_status` field: `pending`, `synced`, or `error`
3. **Background Sync**: Auto-sync runs every 60 seconds when online
4. **Graceful Degradation**: Full functionality without any network connection

### Data Flow

```
User Action → SQLite (immediate) → UI Update → Background Sync → Server
```

1. User creates a survey or records a tree
2. Data is immediately saved to local SQLite with `sync_status = 'pending'`
3. UI updates instantly from local state
4. Sync engine periodically checks for pending records
5. When online, pending records are pushed to the server
6. On success, records are marked as `synced`

### Sync Protocol

#### Push Sync (Client → Server)
```json
POST /api/sync/push
{
  "surveys": [{ "clientId": "uuid", "name": "...", "updatedAt": "..." }],
  "trees": [{ "clientId": "uuid", "surveyClientId": "uuid", "species": "...", "updatedAt": "..." }]
}
```

#### Pull Sync (Server → Client)
```json
GET /api/sync/pull?since=2024-01-01T00:00:00Z
→ { "surveys": [...], "serverTime": "..." }
```

### Conflict Resolution

We use **Last-Write-Wins (LWW)** strategy:
- Each record has an `updatedAt` timestamp
- During sync, the server compares timestamps
- The record with the later timestamp wins
- This is simple and predictable for MVP use

### ID Strategy

- All records use **client-generated UUIDs** (`clientId`)
- This prevents ID conflicts between offline devices
- Server assigns its own `id` but tracks `clientId` for deduplication
- The `clientId` field has a unique constraint on the server

## Data Model

### SQLite (Mobile)
```sql
surveys: id, client_id, name, description, status, start_date, end_date,
         latitude, longitude, sync_status, created_at, updated_at

trees: id, client_id, survey_id, species, species_other, dbh, height,
       latitude, longitude, accuracy, notes, photo_uri,
       sync_status, created_at, updated_at

species: id, common_name, scientific, category
```

### PostgreSQL (Server)
Mirrors the mobile schema via Prisma ORM with additional fields:
- `syncedAt` timestamp for tracking last sync time
- Foreign key relationships
- Indexes on `clientId`, `surveyId`, `species`

## Technical Decisions

### Why Expo + SQLite?
- Expo provides managed workflow for easier builds
- expo-sqlite is well-maintained and supports WAL mode
- No need for external native module compilation

### Why Zustand for State?
- Minimal API, tiny bundle size (~1KB)
- No boilerplate compared to Redux
- Works well with React Native
- Supports selectors for performance

### Why Last-Write-Wins?
- Simple to implement and understand
- Sufficient for MVP where typically one worker per survey
- No complex merge logic needed
- Predictable behavior for field workers

### Battery Optimization
- Sync runs at 60-second intervals (not continuous polling)
- GPS uses `Accuracy.Balanced` for surveys, `Accuracy.High` only for tree recording
- No background services running when app is closed
- Minimal network requests (batched sync)

### GPS Accuracy Handling
- Accuracy value stored with each tree record
- Workers can see accuracy indicator in real-time
- Manual coordinate override available if GPS is poor
- Low-accuracy readings are flagged but not rejected

## Security

- JWT authentication with 30-day expiry
- Passwords hashed with bcrypt (10 rounds)
- Rate limiting on API endpoints
- Helmet.js for HTTP security headers
- Input validation with Zod schemas
- No sensitive data logged

## Scalability Considerations

While this is an MVP, the architecture supports:
- Multiple field workers syncing independently
- Thousands of tree records per survey
- Future photo upload via multipart sync
- Additional sync strategies (e.g., CRDT) if needed
- WebSocket-based real-time sync upgrade path

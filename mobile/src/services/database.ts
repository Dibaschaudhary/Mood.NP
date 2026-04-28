import * as SQLite from 'expo-sqlite';
import uuid from 'react-native-uuid';
import { Survey, Tree, Species, SyncStatus } from '../types';

let db: SQLite.SQLiteDatabase | null = null;

export async function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (!db) {
    db = await SQLite.openDatabaseAsync('forest_inventory.db');
    await initializeDatabase(db);
  }
  return db;
}

async function initializeDatabase(database: SQLite.SQLiteDatabase): Promise<void> {
  await database.execAsync(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS surveys (
      id TEXT PRIMARY KEY,
      client_id TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      description TEXT,
      status TEXT DEFAULT 'IN_PROGRESS',
      start_date TEXT NOT NULL,
      end_date TEXT,
      latitude REAL,
      longitude REAL,
      sync_status TEXT DEFAULT 'pending',
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS trees (
      id TEXT PRIMARY KEY,
      client_id TEXT UNIQUE NOT NULL,
      survey_id TEXT NOT NULL,
      species TEXT NOT NULL,
      species_other TEXT,
      dbh REAL NOT NULL,
      height REAL,
      latitude REAL NOT NULL,
      longitude REAL NOT NULL,
      accuracy REAL,
      notes TEXT,
      photo_uri TEXT,
      sync_status TEXT DEFAULT 'pending',
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (survey_id) REFERENCES surveys(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS species (
      id TEXT PRIMARY KEY,
      common_name TEXT NOT NULL,
      scientific TEXT,
      category TEXT
    );

    CREATE INDEX IF NOT EXISTS idx_trees_survey ON trees(survey_id);
    CREATE INDEX IF NOT EXISTS idx_trees_sync ON trees(sync_status);
    CREATE INDEX IF NOT EXISTS idx_surveys_sync ON surveys(sync_status);
  `);
}

// Survey operations
export async function createSurvey(data: Omit<Survey, 'id' | 'clientId' | 'syncStatus' | 'createdAt' | 'updatedAt'>): Promise<Survey> {
  const database = await getDatabase();
  const id = uuid.v4() as string;
  const clientId = uuid.v4() as string;
  const now = new Date().toISOString();

  await database.runAsync(
    `INSERT INTO surveys (id, client_id, name, description, status, start_date, end_date, latitude, longitude, sync_status, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?, ?)`,
    [id, clientId, data.name, data.description || null, data.status, data.startDate, data.endDate || null,
     data.latitude || null, data.longitude || null, now, now]
  );

  return {
    id, clientId, syncStatus: 'pending', createdAt: now, updatedAt: now,
    name: data.name, description: data.description, status: data.status,
    startDate: data.startDate, endDate: data.endDate,
    latitude: data.latitude, longitude: data.longitude,
  };
}

export async function getSurveys(): Promise<Survey[]> {
  const database = await getDatabase();
  const rows = await database.getAllAsync(
    `SELECT s.*, COUNT(t.id) as tree_count
     FROM surveys s LEFT JOIN trees t ON t.survey_id = s.id
     GROUP BY s.id ORDER BY s.created_at DESC`
  );
  return (rows as Record<string, unknown>[]).map(mapSurveyRow);
}

export async function getSurvey(id: string): Promise<Survey | null> {
  const database = await getDatabase();
  const row = await database.getFirstAsync('SELECT * FROM surveys WHERE id = ?', [id]);
  return row ? mapSurveyRow(row as Record<string, unknown>) : null;
}

export async function updateSurvey(id: string, data: Partial<Survey>): Promise<void> {
  const database = await getDatabase();
  const now = new Date().toISOString();
  await database.runAsync(
    `UPDATE surveys SET name = COALESCE(?, name), description = COALESCE(?, description),
     status = COALESCE(?, status), end_date = COALESCE(?, end_date),
     sync_status = 'pending', updated_at = ? WHERE id = ?`,
    [data.name || null, data.description || null, data.status || null, data.endDate || null, now, id]
  );
}

export async function deleteSurvey(id: string): Promise<void> {
  const database = await getDatabase();
  await database.runAsync('DELETE FROM surveys WHERE id = ?', [id]);
}

// Tree operations
export async function createTree(data: Omit<Tree, 'id' | 'clientId' | 'syncStatus' | 'createdAt' | 'updatedAt'>): Promise<Tree> {
  const database = await getDatabase();
  const id = uuid.v4() as string;
  const clientId = uuid.v4() as string;
  const now = new Date().toISOString();

  await database.runAsync(
    `INSERT INTO trees (id, client_id, survey_id, species, species_other, dbh, height,
     latitude, longitude, accuracy, notes, photo_uri, sync_status, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?, ?)`,
    [id, clientId, data.surveyId, data.species, data.speciesOther || null, data.dbh,
     data.height || null, data.latitude, data.longitude, data.accuracy || null,
     data.notes || null, data.photoUri || null, now, now]
  );

  return {
    id, clientId, syncStatus: 'pending', createdAt: now, updatedAt: now,
    surveyId: data.surveyId, species: data.species, speciesOther: data.speciesOther,
    dbh: data.dbh, height: data.height, latitude: data.latitude, longitude: data.longitude,
    accuracy: data.accuracy, notes: data.notes, photoUri: data.photoUri,
  };
}

export async function getTreesBySurvey(surveyId: string): Promise<Tree[]> {
  const database = await getDatabase();
  const rows = await database.getAllAsync(
    'SELECT * FROM trees WHERE survey_id = ? ORDER BY created_at DESC', [surveyId]
  );
  return (rows as Record<string, unknown>[]).map(mapTreeRow);
}

export async function getAllTrees(): Promise<Tree[]> {
  const database = await getDatabase();
  const rows = await database.getAllAsync('SELECT * FROM trees ORDER BY created_at DESC');
  return (rows as Record<string, unknown>[]).map(mapTreeRow);
}

export async function deleteTree(id: string): Promise<void> {
  const database = await getDatabase();
  await database.runAsync('DELETE FROM trees WHERE id = ?', [id]);
}

// Sync helpers
export async function getPendingSurveys(): Promise<Survey[]> {
  const database = await getDatabase();
  const rows = await database.getAllAsync("SELECT * FROM surveys WHERE sync_status = 'pending'");
  return (rows as Record<string, unknown>[]).map(mapSurveyRow);
}

export async function getPendingTrees(): Promise<Tree[]> {
  const database = await getDatabase();
  const rows = await database.getAllAsync("SELECT * FROM trees WHERE sync_status = 'pending'");
  return (rows as Record<string, unknown>[]).map(mapTreeRow);
}

export async function markSurveySynced(id: string): Promise<void> {
  const database = await getDatabase();
  await database.runAsync("UPDATE surveys SET sync_status = 'synced' WHERE id = ?", [id]);
}

export async function markTreeSynced(id: string): Promise<void> {
  const database = await getDatabase();
  await database.runAsync("UPDATE trees SET sync_status = 'synced' WHERE id = ?", [id]);
}

export async function markSyncError(table: 'surveys' | 'trees', id: string): Promise<void> {
  const database = await getDatabase();
  await database.runAsync(`UPDATE ${table} SET sync_status = 'error' WHERE id = ?`, [id]);
}

export async function getSyncCounts(): Promise<{ pending: number; synced: number; error: number }> {
  const database = await getDatabase();
  const surveyRows = await database.getAllAsync(
    "SELECT sync_status, COUNT(*) as cnt FROM surveys GROUP BY sync_status"
  );
  const treeRows = await database.getAllAsync(
    "SELECT sync_status, COUNT(*) as cnt FROM trees GROUP BY sync_status"
  );

  const counts = { pending: 0, synced: 0, error: 0 };
  for (const row of [...surveyRows, ...treeRows] as { sync_status: SyncStatus; cnt: number }[]) {
    counts[row.sync_status] = (counts[row.sync_status] || 0) + row.cnt;
  }
  return counts;
}

// Species
export async function getSpecies(): Promise<Species[]> {
  const database = await getDatabase();
  const rows = await database.getAllAsync('SELECT * FROM species ORDER BY common_name');
  return (rows as Record<string, unknown>[]).map((r) => ({
    id: r.id as string,
    commonName: r.common_name as string,
    scientific: r.scientific as string | undefined,
    category: r.category as string | undefined,
  }));
}

export async function upsertSpecies(species: Species[]): Promise<void> {
  const database = await getDatabase();
  for (const s of species) {
    await database.runAsync(
      `INSERT OR REPLACE INTO species (id, common_name, scientific, category) VALUES (?, ?, ?, ?)`,
      [s.id, s.commonName, s.scientific || null, s.category || null]
    );
  }
}

// Default species for offline use
export async function seedDefaultSpecies(): Promise<void> {
  const existing = await getSpecies();
  if (existing.length > 0) return;

  const defaults: Species[] = [
    { id: '1', commonName: 'Douglas Fir', scientific: 'Pseudotsuga menziesii', category: 'Conifer' },
    { id: '2', commonName: 'Western Red Cedar', scientific: 'Thuja plicata', category: 'Conifer' },
    { id: '3', commonName: 'Sitka Spruce', scientific: 'Picea sitchensis', category: 'Conifer' },
    { id: '4', commonName: 'Ponderosa Pine', scientific: 'Pinus ponderosa', category: 'Conifer' },
    { id: '5', commonName: 'Lodgepole Pine', scientific: 'Pinus contorta', category: 'Conifer' },
    { id: '6', commonName: 'White Oak', scientific: 'Quercus alba', category: 'Hardwood' },
    { id: '7', commonName: 'Red Maple', scientific: 'Acer rubrum', category: 'Hardwood' },
    { id: '8', commonName: 'Paper Birch', scientific: 'Betula papyrifera', category: 'Hardwood' },
    { id: '9', commonName: 'Trembling Aspen', scientific: 'Populus tremuloides', category: 'Hardwood' },
    { id: '10', commonName: 'Black Walnut', scientific: 'Juglans nigra', category: 'Hardwood' },
    { id: '11', commonName: 'Sugar Maple', scientific: 'Acer saccharum', category: 'Hardwood' },
    { id: '12', commonName: 'Eastern White Pine', scientific: 'Pinus strobus', category: 'Conifer' },
    { id: '13', commonName: 'Balsam Fir', scientific: 'Abies balsamea', category: 'Conifer' },
    { id: '14', commonName: 'Black Spruce', scientific: 'Picea mariana', category: 'Conifer' },
    { id: '15', commonName: 'Yellow Birch', scientific: 'Betula alleghaniensis', category: 'Hardwood' },
  ];
  await upsertSpecies(defaults);
}

// Row mappers
function mapSurveyRow(row: Record<string, unknown>): Survey {
  return {
    id: row.id as string,
    clientId: row.client_id as string,
    name: row.name as string,
    description: row.description as string | undefined,
    status: row.status as Survey['status'],
    startDate: row.start_date as string,
    endDate: row.end_date as string | undefined,
    latitude: row.latitude as number | undefined,
    longitude: row.longitude as number | undefined,
    syncStatus: row.sync_status as SyncStatus,
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
    treeCount: row.tree_count as number | undefined,
  };
}

function mapTreeRow(row: Record<string, unknown>): Tree {
  return {
    id: row.id as string,
    clientId: row.client_id as string,
    surveyId: row.survey_id as string,
    species: row.species as string,
    speciesOther: row.species_other as string | undefined,
    dbh: row.dbh as number,
    height: row.height as number | undefined,
    latitude: row.latitude as number,
    longitude: row.longitude as number,
    accuracy: row.accuracy as number | undefined,
    notes: row.notes as string | undefined,
    photoUri: row.photo_uri as string | undefined,
    syncStatus: row.sync_status as SyncStatus,
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
  };
}

import * as Network from 'expo-network';
import {
  getPendingSurveys,
  getPendingTrees,
  markSurveySynced,
  markTreeSynced,
  markSyncError,
} from './database';
import { pushSync, SyncPayload } from './api';

let isSyncing = false;
let syncInterval: ReturnType<typeof setInterval> | null = null;

export async function isOnline(): Promise<boolean> {
  try {
    const state = await Network.getNetworkStateAsync();
    return state.isConnected === true && state.isInternetReachable === true;
  } catch {
    return false;
  }
}

export async function performSync(): Promise<{
  success: boolean;
  surveysSync: number;
  treesSync: number;
  errors: number;
}> {
  if (isSyncing) return { success: false, surveysSync: 0, treesSync: 0, errors: 0 };

  const online = await isOnline();
  if (!online) return { success: false, surveysSync: 0, treesSync: 0, errors: 0 };

  isSyncing = true;
  try {
    const pendingSurveys = await getPendingSurveys();
    const pendingTrees = await getPendingTrees();

    if (pendingSurveys.length === 0 && pendingTrees.length === 0) {
      return { success: true, surveysSync: 0, treesSync: 0, errors: 0 };
    }

    const payload: SyncPayload = {
      surveys: pendingSurveys.map((s) => ({
        clientId: s.clientId,
        name: s.name,
        description: s.description,
        status: s.status,
        startDate: s.startDate,
        endDate: s.endDate,
        latitude: s.latitude,
        longitude: s.longitude,
        updatedAt: s.updatedAt,
      })),
      trees: pendingTrees.map((t) => ({
        clientId: t.clientId,
        surveyClientId: t.surveyId,
        species: t.species,
        speciesOther: t.speciesOther,
        dbh: t.dbh,
        height: t.height,
        latitude: t.latitude,
        longitude: t.longitude,
        accuracy: t.accuracy,
        notes: t.notes,
        photoUrl: t.photoUri,
        updatedAt: t.updatedAt,
      })),
    };

    const result = await pushSync(payload);

    for (const s of result.details.surveys) {
      const survey = pendingSurveys.find((ps) => ps.clientId === s.clientId);
      if (survey) await markSurveySynced(survey.id);
    }

    for (const t of result.details.trees) {
      const tree = pendingTrees.find((pt) => pt.clientId === t.clientId);
      if (tree) await markTreeSynced(tree.id);
    }

    for (const err of result.details.errors) {
      if (err.type === 'survey') {
        const survey = pendingSurveys.find((ps) => ps.clientId === err.clientId);
        if (survey) await markSyncError('surveys', survey.id);
      } else {
        const tree = pendingTrees.find((pt) => pt.clientId === err.clientId);
        if (tree) await markSyncError('trees', tree.id);
      }
    }

    return {
      success: true,
      surveysSync: result.synced.surveys,
      treesSync: result.synced.trees,
      errors: result.synced.errors,
    };
  } catch (error) {
    console.warn('Sync failed:', error);
    return { success: false, surveysSync: 0, treesSync: 0, errors: 0 };
  } finally {
    isSyncing = false;
  }
}

export function startAutoSync(intervalMs = 60000): void {
  if (syncInterval) return;
  syncInterval = setInterval(() => {
    performSync().catch(console.warn);
  }, intervalMs);
}

export function stopAutoSync(): void {
  if (syncInterval) {
    clearInterval(syncInterval);
    syncInterval = null;
  }
}

import { create } from 'zustand';
import { User, Survey, Tree, Species } from '../types';
import * as db from '../services/database';
import { setAuthToken } from '../services/api';

interface AppState {
  user: User | null;
  surveys: Survey[];
  currentTrees: Tree[];
  species: Species[];
  isLoading: boolean;
  syncPending: number;

  setUser: (user: User | null) => void;
  loadSurveys: () => Promise<void>;
  loadTrees: (surveyId: string) => Promise<void>;
  loadAllTrees: () => Promise<Tree[]>;
  loadSpecies: () => Promise<void>;
  addSurvey: (data: Omit<Survey, 'id' | 'clientId' | 'syncStatus' | 'createdAt' | 'updatedAt'>) => Promise<Survey>;
  addTree: (data: Omit<Tree, 'id' | 'clientId' | 'syncStatus' | 'createdAt' | 'updatedAt'>) => Promise<Tree>;
  updateSurveyStatus: (id: string, status: Survey['status']) => Promise<void>;
  removeSurvey: (id: string) => Promise<void>;
  removeTree: (id: string) => Promise<void>;
  updateSyncCounts: () => Promise<void>;
}

export const useStore = create<AppState>((set, get) => ({
  user: null,
  surveys: [],
  currentTrees: [],
  species: [],
  isLoading: false,
  syncPending: 0,

  setUser: (user) => {
    set({ user });
    setAuthToken(user?.token || null);
  },

  loadSurveys: async () => {
    set({ isLoading: true });
    try {
      const surveys = await db.getSurveys();
      set({ surveys });
    } finally {
      set({ isLoading: false });
    }
  },

  loadTrees: async (surveyId) => {
    const trees = await db.getTreesBySurvey(surveyId);
    set({ currentTrees: trees });
  },

  loadAllTrees: async () => {
    const trees = await db.getAllTrees();
    return trees;
  },

  loadSpecies: async () => {
    await db.seedDefaultSpecies();
    const species = await db.getSpecies();
    set({ species });
  },

  addSurvey: async (data) => {
    const survey = await db.createSurvey(data);
    await get().loadSurveys();
    await get().updateSyncCounts();
    return survey;
  },

  addTree: async (data) => {
    const tree = await db.createTree(data);
    await get().loadTrees(data.surveyId);
    await get().updateSyncCounts();
    return tree;
  },

  updateSurveyStatus: async (id, status) => {
    await db.updateSurvey(id, { status, endDate: status === 'COMPLETED' ? new Date().toISOString() : undefined });
    await get().loadSurveys();
    await get().updateSyncCounts();
  },

  removeSurvey: async (id) => {
    await db.deleteSurvey(id);
    await get().loadSurveys();
  },

  removeTree: async (id) => {
    await db.deleteTree(id);
    await get().updateSyncCounts();
  },

  updateSyncCounts: async () => {
    const counts = await db.getSyncCounts();
    set({ syncPending: counts.pending });
  },
}));

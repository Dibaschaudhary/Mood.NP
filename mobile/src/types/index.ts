export type SyncStatus = 'pending' | 'synced' | 'error';

export interface Survey {
  id: string;
  clientId: string;
  name: string;
  description?: string;
  status: 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
  startDate: string;
  endDate?: string;
  latitude?: number;
  longitude?: number;
  syncStatus: SyncStatus;
  createdAt: string;
  updatedAt: string;
  treeCount?: number;
}

export interface Tree {
  id: string;
  clientId: string;
  surveyId: string;
  species: string;
  speciesOther?: string;
  dbh: number;
  height?: number;
  latitude: number;
  longitude: number;
  accuracy?: number;
  notes?: string;
  photoUri?: string;
  syncStatus: SyncStatus;
  createdAt: string;
  updatedAt: string;
}

export interface Species {
  id: string;
  commonName: string;
  scientific?: string;
  category?: string;
}

export interface User {
  id: string;
  username: string;
  email: string;
  role: string;
  token: string;
}

export type RootStackParamList = {
  Login: undefined;
  Main: undefined;
  NewSurvey: undefined;
  SurveyDetail: { surveyId: string };
  AddTree: { surveyId: string };
  MapView: { surveyId?: string };
};

export type TabParamList = {
  Surveys: undefined;
  Map: undefined;
  Settings: undefined;
};

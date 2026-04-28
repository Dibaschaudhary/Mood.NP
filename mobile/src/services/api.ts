import { User, Species } from '../types';

const DEFAULT_API_URL = 'http://10.0.2.2:3000/api'; // Android emulator localhost

let apiUrl = DEFAULT_API_URL;
let authToken: string | null = null;

export function setApiUrl(url: string): void {
  apiUrl = url;
}

export function setAuthToken(token: string | null): void {
  authToken = token;
}

async function apiFetch(path: string, options: RequestInit = {}): Promise<Response> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {}),
  };
  if (authToken) {
    headers['Authorization'] = `Bearer ${authToken}`;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);

  try {
    const response = await fetch(`${apiUrl}${path}`, {
      ...options,
      headers,
      signal: controller.signal,
    });
    return response;
  } finally {
    clearTimeout(timeout);
  }
}

export async function login(username: string, password: string): Promise<User> {
  const res = await apiFetch('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  });
  if (!res.ok) {
    const data = await res.json();
    throw new Error(data.error || 'Login failed');
  }
  const data = await res.json();
  authToken = data.token;
  return { ...data.user, token: data.token };
}

export async function register(username: string, email: string, password: string): Promise<User> {
  const res = await apiFetch('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ username, email, password }),
  });
  if (!res.ok) {
    const data = await res.json();
    throw new Error(data.error || 'Registration failed');
  }
  const data = await res.json();
  authToken = data.token;
  return { ...data.user, token: data.token };
}

export async function fetchSpecies(): Promise<Species[]> {
  const res = await apiFetch('/species');
  if (!res.ok) throw new Error('Failed to fetch species');
  const data = await res.json();
  return data.map((s: Record<string, string>) => ({
    id: s.id,
    commonName: s.commonName,
    scientific: s.scientific,
    category: s.category,
  }));
}

export interface SyncPayload {
  surveys: Record<string, unknown>[];
  trees: Record<string, unknown>[];
}

export interface SyncResult {
  success: boolean;
  synced: { surveys: number; trees: number; errors: number };
  details: {
    surveys: { clientId: string; serverId: string; action: string }[];
    trees: { clientId: string; serverId: string; action: string }[];
    errors: { type: string; clientId: string; error: string }[];
  };
}

export async function pushSync(payload: SyncPayload): Promise<SyncResult> {
  const res = await apiFetch('/sync/push', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error('Sync push failed');
  return res.json();
}

export async function pullSync(since?: string): Promise<Record<string, unknown>> {
  const query = since ? `?since=${encodeURIComponent(since)}` : '';
  const res = await apiFetch(`/sync/pull${query}`);
  if (!res.ok) throw new Error('Sync pull failed');
  return res.json();
}

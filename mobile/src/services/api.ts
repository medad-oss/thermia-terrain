/**
 * Accès à l'API factice (json-server + middlewares, voir api/server.js).
 * Aucun appel réseau n'est fait depuis un écran : tout passe par ce service.
 */
import { API_BASE_URL, REQUEST_TIMEOUT_MS } from './config';
import type { Intervention, Journee, Mutation, Piece, Technicien } from '../domain/models';

export interface LoginResponse {
  token: string;
  expiresAt: string;
  technicien: Technicien;
}

export interface MutationResult {
  clientMutationId: string;
  status: number;
  message?: string;
  retryable?: boolean;
  intervention?: Intervention;
}

export class ApiError extends Error {
  status: number;

  constructor(message: string, status = 0) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH';
  body?: unknown;
  token?: string;
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      method: options.method ?? 'GET',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
      },
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
      signal: controller.signal,
    });

    const texte = await response.text();
    const data = texte.length > 0 ? JSON.parse(texte) : null;

    if (!response.ok) {
      const message =
        (data && typeof data === 'object' && 'message' in data && typeof data.message === 'string' && data.message) ||
        `Erreur ${response.status}`;
      throw new ApiError(message, response.status);
    }

    return data as T;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError('Pas de réponse du serveur. Vérifiez le réseau.', 0);
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Authentification factice : l'API vérifie le PIN et renvoie un jeton signé
 * côté serveur (voir api/server.js). RG14/RG15.
 */
export function login(technicienId: string, codePin: string): Promise<LoginResponse> {
  return request<LoginResponse>('/auth/login', {
    method: 'POST',
    body: { technicienId, codePin },
  });
}

export function fetchJournee(token: string, date: string): Promise<Journee> {
  return request<Journee>(`/journee?date=${encodeURIComponent(date)}`, { token });
}

export function fetchIntervention(token: string, id: string): Promise<Intervention> {
  return request<Intervention>(`/interventions/${id}`, { token });
}

/** Onglet Calendrier : interventions du technicien à partir de la date donnée. */
export function fetchPlanning(token: string, depuis: string): Promise<{ depuis: string; interventions: Intervention[] }> {
  return request<{ depuis: string; interventions: Intervention[] }>(`/planning?depuis=${encodeURIComponent(depuis)}`, {
    token,
  });
}

export function fetchPieces(token: string): Promise<Piece[]> {
  return request<Piece[]>('/pieces', { token });
}

/** Pousse un lot de mutations horodatées et idempotentes (RG09/RG11). */
export async function pushMutations(token: string, mutations: Mutation[]): Promise<MutationResult[]> {
  const body = {
    mutations: mutations.map((m) => ({
      clientMutationId: m.clientMutationId,
      type: m.type,
      interventionId: m.interventionId,
      payload: m.payload,
      creeLe: m.creeLe,
    })),
  };
  const response = await request<{ results: MutationResult[] }>('/sync', { method: 'POST', body, token });
  return response.results ?? [];
}

export function checkHealth(): Promise<{ ok: boolean }> {
  return request<{ ok: boolean }>('/health');
}

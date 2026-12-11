/**
 * Stockage local (AsyncStorage) — clés documentées dans docs/03-uml/07-coherence-conception-code.md.
 * Toute écriture passe d'abord par ici (RG09) : l'application est hors-ligne d'abord.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Intervention, Mutation, Session } from '../domain/models';

export const KEYS = {
  session: 'therma.session',
  interventions: 'therma.interventions.cache',
  planning: 'therma.planning.cache',
  pieces: 'therma.pieces.cache',
  queue: 'therma.sync.queue',
  draftPrefix: 'therma.draft.',
  loginAttempts: 'therma.login.attempts',
  lastSync: 'therma.last.sync',
  apiUrl: 'therma.api.url',
} as const;

export async function readJson<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export async function writeJson(key: string, value: unknown): Promise<void> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Un quota plein ne doit jamais bloquer le technicien : l'état mémoire reste valide.
  }
}

export async function remove(key: string): Promise<void> {
  try {
    await AsyncStorage.removeItem(key);
  } catch {
    // ignoré : la déconnexion reste possible.
  }
}

export const sessionStore = {
  get: () => readJson<Session | null>(KEYS.session, null),
  save: (session: Session) => writeJson(KEYS.session, session),
  clear: () => remove(KEYS.session),
};

export const cacheStore = {
  get: () => readJson<Intervention[]>(KEYS.interventions, []),
  save: (interventions: Intervention[]) => writeJson(KEYS.interventions, interventions),
  clear: () => remove(KEYS.interventions),
};

export const queueStore = {
  get: () => readJson<Mutation[]>(KEYS.queue, []),
  save: (queue: Mutation[]) => writeJson(KEYS.queue, queue),
};

export interface DraftCompteRendu {
  travauxRealises: string;
  observations: string;
  dureeReelleMin: number;
  lignes: { pieceId: string; reference: string; designation: string; unite: string; quantite: number }[];
  enregistreLe: string;
}

export const draftStore = {
  get: (interventionId: string) => readJson<DraftCompteRendu | null>(`${KEYS.draftPrefix}${interventionId}`, null),
  save: (interventionId: string, draft: DraftCompteRendu) =>
    writeJson(`${KEYS.draftPrefix}${interventionId}`, draft),
  clear: (interventionId: string) => remove(`${KEYS.draftPrefix}${interventionId}`),
};

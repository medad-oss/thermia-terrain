/**
 * Session et connexion — RG14 (jeton 12 h) et RG15 (verrouillage 5 min après 5 échecs).
 */
import type { Session } from '../domain/models';
import { ApiError, login as apiLogin } from './api';
import { API_BASE_URL } from './config';
import { KEYS, readJson, remove, sessionStore, writeJson } from './storage';

export const SESSION_DUREE_MS = 12 * 60 * 60 * 1000;
export const MAX_ESSAIS = 5;
export const VERROU_MS = 5 * 60 * 1000;

interface Tentatives {
  echecs: number;
  verrouJusqua?: string;
}

export class AuthError extends Error {
  code: 'PIN' | 'RESEAU' | 'VERROU' | 'INCONNU';
  essaisRestants?: number;

  constructor(message: string, code: AuthError['code'] = 'INCONNU', essaisRestants?: number) {
    super(message);
    this.name = 'AuthError';
    this.code = code;
    this.essaisRestants = essaisRestants;
  }
}

const tentatives = () => readJson<Tentatives>(KEYS.loginAttempts, { echecs: 0 });

/** Nombre de secondes restantes de verrouillage (0 si le compte est libre). */
export async function secondesDeVerrou(): Promise<number> {
  const etat = await tentatives();
  if (!etat.verrouJusqua) return 0;
  const restant = new Date(etat.verrouJusqua).getTime() - Date.now();
  return restant > 0 ? Math.ceil(restant / 1000) : 0;
}

export async function signIn(technicienId: string, codePin: string): Promise<Session> {
  const verrou = await secondesDeVerrou();
  if (verrou > 0) {
    throw new AuthError(
      `Trop d’essais. Réessayez dans ${Math.ceil(verrou / 60)} min.`,
      'VERROU',
      0,
    );
  }

  try {
    const reponse = await apiLogin(technicienId.trim().toUpperCase(), codePin);
    await remove(KEYS.loginAttempts);
    const session: Session = {
      token: reponse.token,
      technicien: reponse.technicien,
      expiresAt: reponse.expiresAt,
    };
    await sessionStore.save(session);
    return session;
  } catch (error) {
    const etat = await tentatives();
    const echecs = etat.echecs + 1;
    const message = error instanceof Error ? error.message : 'Connexion impossible';
    // Seul un 401 est un refus d'identifiants ; le reste est un problème serveur ou réseau.
    const estIdentifiants = error instanceof ApiError && error.status === 401;

    if (!estIdentifiants) {
      const detail =
        error instanceof ApiError && error.status > 0
          ? `Le serveur a répondu ${error.status} : ${message}`
          : `Serveur injoignable (${API_BASE_URL}). Vérifiez que l'API tourne et que le téléphone est sur le même Wi-Fi.`;
      throw new AuthError(
        `Pas de réseau. La première connexion nécessite une connexion internet. ${detail}`,
        'RESEAU',
      );
    }

    if (echecs >= MAX_ESSAIS) {
      await writeJson(KEYS.loginAttempts, {
        echecs: 0,
        verrouJusqua: new Date(Date.now() + VERROU_MS).toISOString(),
      });
      throw new AuthError('Compte verrouillé pendant 5 minutes.', 'VERROU', 0);
    }

    await writeJson(KEYS.loginAttempts, { echecs });
    throw new AuthError(`Code incorrect. ${MAX_ESSAIS - echecs} essai(s) restant(s).`, 'PIN', MAX_ESSAIS - echecs);
  }
}

export async function signOut(): Promise<void> {
  await sessionStore.clear();
}

/** RG14 : un jeton expiré renvoie à l'écran de connexion, les données locales restent. */
export function isSessionValid(session: Session | null): boolean {
  if (!session?.token) return false;
  return new Date(session.expiresAt).getTime() > Date.now();
}

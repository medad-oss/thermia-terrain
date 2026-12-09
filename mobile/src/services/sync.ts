/**
 * Service de synchronisation : relie la file locale (domain/file.ts) à l'API factice.
 * Les écrans utilisent le contexte, pas ce module.
 */
import { pushMutations } from './api';
import type { Envoyeur, ReponseEnvoi } from '../domain/file';

export {
  MAX_TENTATIVES,
  compterEnAttente,
  creerMutation,
  libelleMutation,
  nouvelId,
  relancerMutation,
  traiterFile,
} from '../domain/file';
export type { Envoyeur, ReponseEnvoi, ResultatFile } from '../domain/file';

/** Envoyeur réel branché sur POST /sync. */
export function creerEnvoyeurApi(token: string): Envoyeur {
  return async (mutation): Promise<ReponseEnvoi> => {
    try {
      const [resultat] = await pushMutations(token, [mutation]);
      if (!resultat) {
        return { ok: false, retryable: true, message: 'Réponse vide du serveur' };
      }
      if (resultat.status >= 200 && resultat.status < 300) {
        return { ok: true, retryable: false, intervention: resultat.intervention };
      }
      // 401 : reconnexion nécessaire, l'élément repartira. Autres 4xx : quarantaine (RG10).
      const retryable = resultat.status === 0 || resultat.status === 401 || resultat.status >= 500;
      return { ok: false, retryable, message: resultat.message ?? `Erreur ${resultat.status}` };
    } catch (error) {
      const statut = (error as { status?: number }).status ?? 0;
      if (statut >= 400 && statut < 500 && statut !== 401) {
        return { ok: false, retryable: false, message: (error as Error).message };
      }
      return { ok: false, retryable: true, message: (error as Error).message };
    }
  };
}

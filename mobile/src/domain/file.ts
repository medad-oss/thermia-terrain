/**
 * Logique pure de la file de synchronisation (RG09, RG10).
 * Séparée de l'API et de React pour être testée sans téléphone.
 */
import type { Intervention, Mutation, TypeMutation } from './models';

export const MAX_TENTATIVES = 3;

export interface ReponseEnvoi {
  ok: boolean;
  retryable: boolean;
  message?: string;
  intervention?: Intervention;
}

export type Envoyeur = (mutation: Mutation) => Promise<ReponseEnvoi>;

export interface ResultatFile {
  queue: Mutation[];
  envoyes: number;
  echecs: number;
  erreurs: string[];
  interventions: Intervention[];
}

export function nouvelId(): string {
  const alea = Math.random().toString(36).slice(2, 10);
  return `${Date.now().toString(36)}-${alea}`;
}

const LABELS: Record<TypeMutation, string> = {
  statut: 'Changement de statut',
  client_absent: 'Client absent',
  photo: 'Photo',
  signature: 'Signature client',
  cloture: 'Clôture',
  sos: 'Alerte SOS',
};

export function libelleMutation(type: TypeMutation, payload?: Record<string, unknown>): string {
  if (type === 'statut' && typeof payload?.statut === 'string') {
    return `Statut : ${payload.statut}`;
  }
  if (type === 'photo' && typeof payload?.typePhoto === 'string') {
    return `Photo (${payload.typePhoto})`;
  }
  return LABELS[type];
}

export function creerMutation(
  type: TypeMutation,
  interventionId: string,
  payload: Record<string, unknown>,
  label?: string,
): Mutation {
  return {
    id: nouvelId(),
    clientMutationId: `cm_${type}_${nouvelId()}`,
    type,
    interventionId,
    label: label ?? libelleMutation(type, payload),
    payload,
    creeLe: new Date().toISOString(),
    statut: 'en_attente',
    tentatives: 0,
  };
}

/**
 * Traite la file dans l'ordre.
 * - Erreur réseau : on garde l'ordre, la file s'arrête et sera rejouée.
 * - Erreur métier : quarantaine de l'élément, les suivants continuent.
 */
export async function traiterFile(queue: Mutation[], envoyer: Envoyeur): Promise<ResultatFile> {
  const restants: Mutation[] = [];
  const interventions: Intervention[] = [];
  const erreurs: string[] = [];
  let envoyes = 0;
  let echecs = 0;

  for (let index = 0; index < queue.length; index += 1) {
    const mutation = queue[index];

    if (mutation.statut === 'echec') {
      restants.push(mutation);
      echecs += 1;
      continue;
    }

    const courante: Mutation = { ...mutation, statut: 'en_cours' };
    let reponse: ReponseEnvoi;
    try {
      reponse = await envoyer(courante);
    } catch {
      reponse = { ok: false, retryable: true, message: 'Pas de réseau' };
    }

    if (reponse.ok) {
      envoyes += 1;
      if (reponse.intervention) interventions.push(reponse.intervention);
      continue;
    }

    const tentatives = courante.tentatives + 1;
    const message = reponse.message ?? 'Envoi impossible';

    if (reponse.retryable && tentatives < MAX_TENTATIVES) {
      restants.push({ ...courante, statut: 'en_attente', tentatives, derniereErreur: message });
      erreurs.push(message);
      restants.push(...queue.slice(index + 1));
      return { queue: restants, envoyes, echecs, erreurs, interventions };
    }

    echecs += 1;
    erreurs.push(message);
    restants.push({ ...courante, statut: 'echec', tentatives, derniereErreur: message });
  }

  return { queue: restants, envoyes, echecs, erreurs, interventions };
}

export function relancerMutation(queue: Mutation[], mutationId: string): Mutation[] {
  return queue.map((m) =>
    m.id === mutationId ? { ...m, statut: 'en_attente', tentatives: 0, derniereErreur: undefined } : m,
  );
}

export function compterEnAttente(queue: Mutation[]): number {
  return queue.filter((m) => m.statut === 'en_attente' || m.statut === 'en_cours').length;
}

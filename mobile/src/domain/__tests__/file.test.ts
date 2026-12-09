/// <reference types="jest" />
import { compterEnAttente, creerMutation, relancerMutation, traiterFile } from '../file';
import type { Mutation } from '../models';

const mutation = (id: string, statut: Mutation['statut'] = 'en_attente', tentatives = 0): Mutation => ({
  id,
  clientMutationId: `cm_${id}`,
  type: 'statut',
  interventionId: 'i02',
  label: `Mutation ${id}`,
  payload: {},
  creeLe: '2026-12-09T08:00:00.000Z',
  statut,
  tentatives,
});

describe('File de synchronisation (RG09, RG10)', () => {
  it('envoie les éléments dans l’ordre et vide la file', async () => {
    const ordre: string[] = [];
    const resultat = await traiterFile(
      [mutation('a'), mutation('b')],
      async (m) => {
        ordre.push(m.id);
        return { ok: true, retryable: false };
      },
    );
    expect(ordre).toEqual(['a', 'b']);
    expect(resultat.envoyes).toBe(2);
    expect(resultat.queue).toHaveLength(0);
  });

  it('garde l’ordre quand une erreur réseau survient', async () => {
    const resultat = await traiterFile([mutation('a'), mutation('b')], async (m) =>
      m.id === 'a'
        ? { ok: false, retryable: true, message: 'Pas de réseau' }
        : { ok: true, retryable: false },
    );
    expect(resultat.envoyes).toBe(0);
    // « a » reste en tête, « b » n'est pas envoyé avant lui.
    expect(resultat.queue.map((m) => m.id)).toEqual(['a', 'b']);
    expect(resultat.queue[0].statut).toBe('en_attente');
    expect(resultat.queue[0].tentatives).toBe(1);
  });

  it('met en quarantaine après trois tentatives', async () => {
    const resultat = await traiterFile([mutation('a', 'en_attente', 2)], async () => ({
      ok: false,
      retryable: true,
      message: 'Serveur indisponible',
    }));
    expect(resultat.queue[0].statut).toBe('echec');
    expect(resultat.queue[0].tentatives).toBe(3);
    expect(resultat.echecs).toBe(1);
  });

  it('met une erreur métier en quarantaine sans bloquer la suite', async () => {
    const resultat = await traiterFile([mutation('a'), mutation('b')], async (m) =>
      m.id === 'a'
        ? { ok: false, retryable: false, message: 'Transition refusée' }
        : { ok: true, retryable: false },
    );
    expect(resultat.envoyes).toBe(1);
    expect(resultat.queue).toHaveLength(1);
    expect(resultat.queue[0].statut).toBe('echec');
    expect(resultat.queue[0].derniereErreur).toBe('Transition refusée');
  });

  it('ne renvoie pas un élément déjà en quarantaine', async () => {
    let appels = 0;
    const resultat = await traiterFile([mutation('a', 'echec', 3)], async () => {
      appels += 1;
      return { ok: true, retryable: false };
    });
    expect(appels).toBe(0);
    expect(resultat.queue).toHaveLength(1);
  });

  it('remet un élément en attente au moment du « Réessayer »', () => {
    const file = relancerMutation([mutation('a', 'echec', 3), mutation('b')], 'a');
    expect(file[0].statut).toBe('en_attente');
    expect(file[0].tentatives).toBe(0);
    expect(file[1].statut).toBe('en_attente');
  });

  it('compte seulement les envois réellement en attente', () => {
    expect(compterEnAttente([mutation('a'), mutation('b', 'echec'), mutation('c', 'en_cours')])).toBe(2);
  });

  it('crée un identifiant d’idempotence unique par mutation', () => {
    const a = creerMutation('cloture', 'i02', { statut: 'terminee' });
    const b = creerMutation('cloture', 'i02', { statut: 'terminee' });
    expect(a.clientMutationId).not.toBe(b.clientMutationId);
    expect(a.label).toBe('Clôture');
  });
});

/**
 * État global de l'application : session, journée, file de synchronisation,
 * connectivité. Les écrans ne parlent jamais directement à l'API ni au stockage.
 *
 * Principe hors-ligne d'abord (RG09) : on écrit en local, on empile une mutation,
 * puis on tente l'envoi si le réseau est disponible.
 */
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import NetInfo from '@react-native-community/netinfo';
import { ApiError, fetchJournee, fetchIntervention, fetchPlanning } from '../services/api';
import type { Position } from '../services/localisation';
import { isSessionValid, signIn, signOut } from '../services/auth';
import { notifierDepart } from '../services/notifications';
import { supprimerPhoto } from '../services/photos';
import {
  KEYS,
  DraftCompteRendu,
  cacheStore,
  draftStore,
  queueStore,
  readJson,
  sessionStore,
  writeJson,
} from '../services/storage';
import {
  compterEnAttente,
  creerEnvoyeurApi,
  creerMutation,
  relancerMutation,
  traiterFile,
} from '../services/sync';
import { todayISO } from '../domain/format';
import { isModifiable, peutChangerStatut } from '../domain/rules';
import { STATUT_LABELS } from '../domain/statuts';
import type {
  CompteRendu,
  Intervention,
  Mutation,
  Photo,
  Piece,
  Session,
  Signature,
  Statut,
} from '../domain/models';

export class RegleError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'RegleError';
  }
}

interface InfosAbsence {
  motif: string;
  commentaire: string;
  photo?: Photo;
}

interface AppContextValue {
  pret: boolean;
  session: Session | null;
  interventions: Intervention[];
  /** Interventions des jours à venir (onglet Calendrier). */
  planning: Intervention[];
  pieces: Piece[];
  queue: Mutation[];
  enLigne: boolean;
  synchronisation: boolean;
  derniereSynchro: string | null;
  derniereMaj: string | null;
  enAttente: number;
  message: string | null;
  erreur: string | null;
  connexion: (identifiant: string, codePin: string) => Promise<void>;
  deconnexion: () => Promise<void>;
  rafraichir: (silencieux?: boolean) => Promise<void>;
  rafraichirPlanning: () => Promise<void>;
  envoyerSos: (id: string, type: 'panne' | 'absent', message: string, position?: Position | null) => Promise<void>;
  lireIntervention: (id: string) => Intervention | undefined;
  changerStatut: (id: string, vers: Statut) => Promise<void>;
  chargerBrouillon: (id: string) => Promise<DraftCompteRendu | null>;
  enregistrerBrouillon: (id: string, brouillon: DraftCompteRendu) => Promise<void>;
  ajouterPhoto: (id: string, photo: Photo) => Promise<void>;
  retirerPhoto: (id: string, photo: Photo) => Promise<void>;
  enregistrerSignature: (id: string, signature: Signature) => Promise<void>;
  cloturer: (id: string, compteRendu: CompteRendu, signature: Signature) => Promise<void>;
  declarerAbsent: (id: string, infos: InfosAbsence) => Promise<void>;
  synchroniser: () => Promise<void>;
  relancer: (mutationId: string) => Promise<void>;
  viderMessage: () => void;
  purgerCache: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [pret, setPret] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [interventions, setInterventions] = useState<Intervention[]>([]);
  const [planning, setPlanning] = useState<Intervention[]>([]);
  const [pieces, setPieces] = useState<Piece[]>([]);
  const [queue, setQueue] = useState<Mutation[]>([]);
  const [enLigne, setEnLigne] = useState(true);
  const [synchronisation, setSynchronisation] = useState(false);
  const [derniereSynchro, setDerniereSynchro] = useState<string | null>(null);
  const [derniereMaj, setDerniereMaj] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);

  const interventionsRef = useRef<Intervention[]>([]);
  const planningRef = useRef<Intervention[]>([]);
  const queueRef = useRef<Mutation[]>([]);
  const sessionRef = useRef<Session | null>(null);
  const enLigneRef = useRef(true);
  const flushing = useRef(false);
  const timerMessage = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    interventionsRef.current = interventions;
  }, [interventions]);
  useEffect(() => {
    sessionRef.current = session;
  }, [session]);
  useEffect(() => {
    enLigneRef.current = enLigne;
  }, [enLigne]);

  const afficherMessage = useCallback((texte: string | null) => {
    setMessage(texte);
    if (timerMessage.current) clearTimeout(timerMessage.current);
    if (texte) {
      timerMessage.current = setTimeout(() => setMessage(null), 6000);
    }
  }, []);

  const stockerFile = useCallback((suivante: Mutation[]) => {
    queueRef.current = suivante;
    setQueue(suivante);
    void queueStore.save(suivante);
  }, []);

  const remplacerInterventions = useCallback((suivantes: Intervention[]) => {
    interventionsRef.current = suivantes;
    setInterventions(suivantes);
    void cacheStore.save(suivantes);
  }, []);

  const mettreAJourLocales = useCallback(
    (id: string, patch: Partial<Intervention>) => {
      const suivantes = interventionsRef.current.map((i) => (i.id === id ? { ...i, ...patch } : i));
      remplacerInterventions(suivantes);
    },
    [remplacerInterventions],
  );

  /** RG10 : un élément en échec pour cette intervention suffit à la marquer « à envoyer ». */
  const aDesEnvoisEnAttente = useCallback((interventionId: string) => {
    return queueRef.current.some((m) => m.interventionId === interventionId && m.statut !== 'echec');
  }, []);

  const appliquerInterventionsServeur = useCallback((maj: Intervention[]) => {
    if (maj.length === 0) return;
    const suivantes = interventionsRef.current.map((locale) => {
      const serveur = maj.find((s) => s.id === locale.id);
      if (!serveur) return locale;
      return { ...locale, ...serveur, aEnvoyer: false };
    });
    remplacerInterventions(suivantes);
  }, [remplacerInterventions]);

  const synchroniser = useCallback(async () => {
    const courante = sessionRef.current;
    if (!courante || flushing.current) return;
    if (!enLigneRef.current) return;
    const aEnvoyer = queueRef.current.filter((m) => m.statut !== 'echec');
    if (aEnvoyer.length === 0) return;

    flushing.current = true;
    setSynchronisation(true);
    try {
      const resultat = await traiterFile(queueRef.current, creerEnvoyeurApi(courante.token));
      stockerFile(resultat.queue);
      appliquerInterventionsServeur(resultat.interventions);
      if (resultat.envoyes > 0) {
        setDerniereSynchro(new Date().toISOString());
        setErreur(null);
      }
      if (resultat.echecs > 0) {
        const motif = resultat.erreurs[0] ?? 'Erreur inconnue';
        setErreur(`${resultat.echecs} envoi(s) à vérifier : ${motif}`);
      } else if (resultat.envoyes > 0) {
        afficherMessage(`${resultat.envoyes} envoi(s) effectué(s).`);
      }
    } finally {
      flushing.current = false;
      setSynchronisation(false);
    }
  }, [afficherMessage, appliquerInterventionsServeur, stockerFile]);

  const empiler = useCallback(
    async (mutations: Mutation[]) => {
      stockerFile([...queueRef.current, ...mutations]);
      if (enLigneRef.current) {
        void synchroniser();
      }
    },
    [stockerFile, synchroniser],
  );

  const rafraichir = useCallback(
    async (silencieux = false) => {
      const courante = sessionRef.current;
      if (!courante) return;
      try {
        const journee = await fetchJournee(courante.token, todayISO());
        const fusion = journee.interventions.map((serveur) => {
          const locale = interventionsRef.current.find((l) => l.id === serveur.id);
          return locale && aDesEnvoisEnAttente(locale.id) ? { ...serveur, ...locale } : serveur;
        });
        remplacerInterventions(fusion);
        setPieces(journee.pieces);
        void writeJson(KEYS.pieces, journee.pieces);
        setDerniereMaj(new Date().toISOString());
        setErreur(null);
        if (!silencieux) afficherMessage('Journée à jour.');
        void synchroniser();
      } catch (error) {
        // RG14 : jeton expiré ou invalide → retour à la connexion, données locales conservées.
        if (error instanceof ApiError && error.status === 401) {
          await signOut();
          sessionRef.current = null;
          setSession(null);
          interventionsRef.current = [];
          setInterventions([]);
          afficherMessage('Session expirée. Reconnectez-vous.');
          return;
        }
        const messageErreur = error instanceof Error ? error.message : 'Serveur injoignable';
        setErreur(`Journée non actualisée : ${messageErreur}`);
      }
    },
    [aDesEnvoisEnAttente, afficherMessage, remplacerInterventions, synchroniser],
  );

  /** Onglet Calendrier : rafraîchit les jours à venir et garde le cache hors ligne. */
  const rafraichirPlanning = useCallback(async () => {
    const courante = sessionRef.current;
    if (!courante) return;
    try {
      const resultat = await fetchPlanning(courante.token, todayISO());
      planningRef.current = resultat.interventions;
      setPlanning(resultat.interventions);
      void writeJson(KEYS.planning, resultat.interventions);
    } catch {
      // Le cache local reste affiché : pas de message d'erreur bloquant.
    }
  }, []);

  const envoyerSos = useCallback(
    async (id: string, type: 'panne' | 'absent', message: string, position?: Position | null) => {
      const cible = interventionsRef.current.find((i) => i.id === id);
      if (!cible) throw new RegleError('Intervention introuvable.');
      await empiler([
        creerMutation(
          'sos',
          id,
          { type, message, position: position ?? null, horodatageLocal: new Date().toISOString() },
          type === 'panne' ? `SOS panne · ${cible.reference}` : `SOS client absent · ${cible.reference}`,
        ),
      ]);
      afficherMessage(
        enLigneRef.current
          ? 'Position et message envoyés au planificateur.'
          : 'Message enregistré. Il partira au retour du réseau.',
      );
    },
    [afficherMessage, empiler],
  );

  const connexion = useCallback(
    async (identifiant: string, codePin: string) => {
      const nouvelle = await signIn(identifiant, codePin);
      sessionRef.current = nouvelle;
      setSession(nouvelle);
      setPret(true);
      // RG02 : ne jamais réutiliser le cache d'un autre technicien.
      const cache = (await cacheStore.get()).filter((i) => i.technicienId === nouvelle.technicien.id);
      remplacerInterventions(cache);
      await draftStore.clear('');
      await rafraichir(true);
    },
    [rafraichir, remplacerInterventions],
  );

  const deconnexion = useCallback(async () => {
    await signOut();
    sessionRef.current = null;
    setSession(null);
    setInterventions([]);
    interventionsRef.current = [];
    await cacheStore.clear();
    afficherMessage('Vous êtes déconnecté.');
  }, [afficherMessage]);

  // Restauration au démarrage.
  useEffect(() => {
    let actif = true;
    (async () => {
      const [sauvee, cache, file, piecesCache, synchro, planningCache] = await Promise.all([
        sessionStore.get(),
        cacheStore.get(),
        queueStore.get(),
        readJson<Piece[]>(KEYS.pieces, []),
        readJson<string | null>(KEYS.lastSync, null),
        readJson<Intervention[]>(KEYS.planning, []),
      ]);
      if (!actif) return;
      const cacheAutorise = sauvee ? cache.filter((i) => i.technicienId === sauvee.technicien.id) : [];
      interventionsRef.current = cacheAutorise;
      setInterventions(cacheAutorise);
      setPieces(piecesCache);
      planningRef.current = planningCache;
      setPlanning(planningCache);
      queueRef.current = file;
      setQueue(file);
      setDerniereSynchro(synchro);
      if (sauvee && isSessionValid(sauvee)) {
        sessionRef.current = sauvee;
        setSession(sauvee);
      } else if (sauvee) {
        await sessionStore.clear();
      }
      setPret(true);
    })();
    return () => {
      actif = false;
    };
  }, []);

  // Suivi du réseau + synchronisation au retour du réseau.
  useEffect(() => {
    const desabonnement = NetInfo.addEventListener((etat) => {
      const connecte = etat.isConnected !== false && etat.isInternetReachable !== false;
      setEnLigne(connecte);
      enLigneRef.current = connecte;
      if (connecte && sessionRef.current && queueRef.current.length > 0) {
        void synchroniser();
      }
    });
    void NetInfo.fetch().then((etat) => {
      const connecte = etat.isConnected !== false && etat.isInternetReachable !== false;
      setEnLigne(connecte);
      enLigneRef.current = connecte;
    });
    return () => desabonnement();
  }, [synchroniser]);

  // Premier chargement de la journée après restauration de la session.
  useEffect(() => {
    if (pret && session && interventions.length === 0) {
      void rafraichir(true);
      void rafraichirPlanning();
    }
  }, [pret, session, interventions.length, rafraichir, rafraichirPlanning]);

  useEffect(() => {
    if (derniereSynchro) void writeJson(KEYS.lastSync, derniereSynchro);
  }, [derniereSynchro]);

  const lireIntervention = useCallback(
    (id: string) => interventionsRef.current.find((i) => i.id === id),
    [],
  );

  const changerStatut = useCallback(
    async (id: string, vers: Statut) => {
      const cible = interventionsRef.current.find((i) => i.id === id);
      if (!cible) throw new RegleError('Intervention introuvable.');
      if (!isModifiable(cible.statut)) {
        throw new RegleError('Intervention terminée : elle ne peut plus être modifiée.');
      }
      if (!peutChangerStatut(cible, vers)) {
        throw new RegleError('Ce changement de statut n’est pas autorisé.');
      }

      const horodatageLocal = new Date().toISOString();
      const historique = [...(cible.historique ?? []), { statut: vers, horodatageLocal }];
      const patch: Partial<Intervention> = { statut: vers, historique, aEnvoyer: true };
      let notification;

      if (vers === 'en_route' && !cible.notificationEnvoyee) {
        notification = notifierDepart(cible.client, cible.creneauDebut);
        patch.notificationEnvoyee = true;
        patch.notificationEnvoyeeLe = notification.envoyeLe;
      }

      mettreAJourLocales(id, patch);
      await empiler([
        creerMutation(
          'statut',
          id,
          {
            statut: vers,
            depuisStatut: cible.statut,
            horodatageLocal,
            ...(notification ? { notification } : {}),
          },
          `Statut : ${STATUT_LABELS[vers]}`,
        ),
      ]);
      if (vers === 'en_route' && notification) {
        afficherMessage('Message au client simulé. Le planificateur voit votre départ.');
      }
    },
    [afficherMessage, empiler, mettreAJourLocales],
  );

  const chargerBrouillon = useCallback((id: string) => draftStore.get(id), []);

  const enregistrerBrouillon = useCallback(async (id: string, brouillon: DraftCompteRendu) => {
    await draftStore.save(id, brouillon);
  }, []);

  const ajouterPhoto = useCallback(
    async (id: string, photo: Photo) => {
      const cible = interventionsRef.current.find((i) => i.id === id);
      if (!cible) throw new RegleError('Intervention introuvable.');
      if (!isModifiable(cible.statut)) {
        throw new RegleError('Intervention terminée : ajout de photo impossible.');
      }
      const photos = [...(cible.photos ?? []), photo];
      mettreAJourLocales(id, { photos, aEnvoyer: true });

      const base64 = photo.uri
        ? await import('../services/photos').then((m) => m.lireBase64(photo.uri)).catch(() => '')
        : '';

      await empiler([
        creerMutation(
          'photo',
          id,
          { photo: { ...photo, synchronisee: false }, typePhoto: photo.type, base64 },
          `Photo (${photo.type})`,
        ),
      ]);
    },
    [empiler, mettreAJourLocales],
  );

  const retirerPhoto = useCallback(
    async (id: string, photo: Photo) => {
      const cible = interventionsRef.current.find((i) => i.id === id);
      if (!cible) return;
      const photos = (cible.photos ?? []).filter((p) => p.id !== photo.id);
      mettreAJourLocales(id, { photos });
      await supprimerPhoto(photo.uri);
    },
    [mettreAJourLocales],
  );

  const enregistrerSignature = useCallback(
    async (id: string, signature: Signature) => {
      mettreAJourLocales(id, { signature, aEnvoyer: true });
      await empiler([
        creerMutation(
          'signature',
          id,
          { signature },
          signature.refus ? 'Refus de signature' : 'Signature client',
        ),
      ]);
    },
    [empiler, mettreAJourLocales],
  );

  const cloturer = useCallback(
    async (id: string, compteRendu: CompteRendu, signature: Signature) => {
      const cible = interventionsRef.current.find((i) => i.id === id);
      if (!cible) throw new RegleError('Intervention introuvable.');
      if (!isModifiable(cible.statut)) {
        throw new RegleError('Intervention déjà clôturée.');
      }
      if (!peutChangerStatut(cible, 'terminee')) {
        throw new RegleError('Passez d’abord le statut à « Sur place ».');
      }

      const horodatageLocal = new Date().toISOString();
      const historique = [...(cible.historique ?? []), { statut: 'terminee' as Statut, horodatageLocal }];

      mettreAJourLocales(id, {
        statut: 'terminee',
        compteRendu: { ...compteRendu, dateRedaction: compteRendu.dateRedaction || horodatageLocal },
        signature,
        dureeReelleMin: compteRendu.dureeReelleMin,
        historique,
        aEnvoyer: true,
      });
      await draftStore.clear(id);

      await empiler([
        creerMutation(
          'cloture',
          id,
          {
            statut: 'terminee',
            depuisStatut: cible.statut,
            horodatageLocal,
            compteRendu: { ...compteRendu, dateRedaction: horodatageLocal },
            dureeReelleMin: compteRendu.dureeReelleMin,
            signatureId: signature.id,
            notification: cible.notificationEnvoyeeLe
              ? { simule: true, envoyeLe: cible.notificationEnvoyeeLe }
              : null,
          },
          `Clôture ${cible.reference}`,
        ),
      ]);
      afficherMessage(enLigneRef.current ? 'Intervention clôturée et envoyée.' : 'Intervention clôturée. Envoi en attente du réseau.');
    },
    [afficherMessage, empiler, mettreAJourLocales],
  );

  const declarerAbsent = useCallback(
    async (id: string, infos: InfosAbsence) => {
      const cible = interventionsRef.current.find((i) => i.id === id);
      if (!cible) throw new RegleError('Intervention introuvable.');
      if (!peutChangerStatut(cible, 'client_absent')) {
        throw new RegleError('Le statut « Client absent » n’est plus possible.');
      }

      const horodatageLocal = new Date().toISOString();
      const historique = [...(cible.historique ?? []), { statut: 'client_absent' as Statut, horodatageLocal }];
      const photos = infos.photo ? [...(cible.photos ?? []), infos.photo] : cible.photos;

      mettreAJourLocales(id, { statut: 'client_absent', historique, photos, aEnvoyer: true });

      await empiler([
        creerMutation(
          'client_absent',
          id,
          {
            statut: 'client_absent',
            depuisStatut: cible.statut,
            motif: infos.motif,
            commentaire: infos.commentaire,
            horodatageLocal,
            ...(infos.photo ? { photo: infos.photo } : {}),
          },
          'Client absent',
        ),
      ]);
      afficherMessage('Absence enregistrée. Le bureau replanifiera le rendez-vous.');
    },
    [afficherMessage, empiler, mettreAJourLocales],
  );

  const relancer = useCallback(
    async (mutationId: string) => {
      stockerFile(relancerMutation(queueRef.current, mutationId));
      await synchroniser();
    },
    [stockerFile, synchroniser],
  );

  const purgerCache = useCallback(async () => {
    await cacheStore.clear();
    await draftStore.clear('');
    remplacerInterventions([]);
    await rafraichir(true);
  }, [rafraichir, remplacerInterventions]);

  const valeur = useMemo<AppContextValue>(
    () => ({
      pret,
      session,
      interventions,
      planning,
      pieces,
      queue,
      enLigne,
      synchronisation,
      derniereSynchro,
      derniereMaj,
      enAttente: compterEnAttente(queue),
      message,
      erreur,
      connexion,
      deconnexion,
      rafraichir,
      rafraichirPlanning,
      envoyerSos,
      lireIntervention,
      changerStatut,
      chargerBrouillon,
      enregistrerBrouillon,
      ajouterPhoto,
      retirerPhoto,
      enregistrerSignature,
      cloturer,
      declarerAbsent,
      synchroniser,
      relancer,
      viderMessage: () => {
        setMessage(null);
        setErreur(null);
      },
      purgerCache,
    }),
    [
      ajouterPhoto,
      changerStatut,
      chargerBrouillon,
      cloturer,
      connexion,
      declarerAbsent,
      deconnexion,
      derniereMaj,
      derniereSynchro,
      enLigne,
      enregistrerBrouillon,
      enregistrerSignature,
      envoyerSos,
      erreur,
      interventions,
      planning,
      lireIntervention,
      message,
      pieces,
      pret,
      purgerCache,
      queue,
      rafraichir,
      rafraichirPlanning,
      relancer,
      retirerPhoto,
      session,
      synchronisation,
      synchroniser,
    ],
  );

  return <AppContext.Provider value={valeur}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const contexte = useContext(AppContext);
  if (!contexte) throw new Error('useApp doit être utilisé dans AppProvider.');
  return contexte;
}

/** Utilitaire : recharge une intervention isolée (utile après un conflit). */
export async function rechargerIntervention(session: Session, id: string): Promise<Intervention> {
  return fetchIntervention(session.token, id);
}

/**
 * Routes typées. La barre du bas (5 rubriques) ouvre une pile par rubrique ;
 * les écrans de la fiche intervention sont présents dans Accueil et Calendrier.
 */
export type RootStackParamList = {
  Login: undefined;
  Today: undefined;
  Calendrier: undefined;
  SOS: undefined;
  Compte: undefined;
  Help: undefined;
  SyncQueue: undefined;
  /** Route de l'onglet : la navigation remonte au parent (barre du bas). */
  Synchronisation: undefined;
  Intervention: { id: string };
  Report: { id: string };
  Photos: { id: string };
  Signature: { id: string };
  Recap: { id: string };
  ClientAbsent: { id: string };
  Success: { id: string; enAttente: number };
};

export type TabParamList = {
  Accueil: undefined;
  Calendrier: undefined;
  SOS: undefined;
  Synchronisation: undefined;
  Compte: undefined;
};

export type Ecran = keyof RootStackParamList;
export type Onglet = keyof TabParamList;

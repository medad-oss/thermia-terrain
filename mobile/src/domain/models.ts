/**
 * Modèles métier — alignés sur docs/03-uml/04-diagramme-classes.puml
 * Ne contiennent aucune dépendance React Native : testables dans Node.
 */

export type Statut = 'planifiee' | 'en_route' | 'sur_place' | 'terminee' | 'client_absent';
export type TypeIntervention = 'entretien' | 'depannage' | 'installation';
export type Priorite = 'normale' | 'haute';
export type TypePhoto = 'avant' | 'apres' | 'plaque' | 'autre';
export type TypeClient = 'particulier' | 'syndic';

export interface Technicien {
  id: string;
  nom: string;
  prenom: string;
  telephone: string;
  actif: boolean;
}

/** Une intervention a un seul technicien responsable et des assistants éventuels. */
export type RoleEquipe = 'responsable' | 'assistant';

export interface MembreEquipe {
  technicienId: string;
  role: RoleEquipe;
  /** Technicien complet quand l'API a enrichi la réponse. */
  technicien?: Technicien;
}

export interface Client {
  id: string;
  nom: string;
  prenom: string;
  telephone: string;
  email?: string;
  typeClient: TypeClient;
}

export interface Adresse {
  id: string;
  rue: string;
  complement?: string;
  codePostal: string;
  ville: string;
  digicode?: string;
  etage?: string;
  acces?: string;
}

export interface Equipement {
  id: string;
  type: string;
  marque: string;
  modele: string;
  numeroSerie?: string;
  anneeInstallation?: number;
}

export interface Piece {
  id: string;
  reference: string;
  designation: string;
  unite: string;
  /** Prix indicatif : jamais affiché dans l'application (revue client #3, RG17). */
  prixUnitaire?: number;
}

export interface LignePiece {
  id: string;
  pieceId: string;
  reference: string;
  designation: string;
  unite: string;
  quantite: number;
}

export interface CompteRendu {
  travauxRealises: string;
  observations: string;
  dureeReelleMin: number;
  dateRedaction: string;
  lignes: LignePiece[];
}

export interface Photo {
  id: string;
  /** Chemin local privé (file://...), jamais la galerie du téléphone. */
  uri: string;
  type: TypePhoto;
  priseLe: string;
  synchronisee: boolean;
}

export interface Signature {
  id: string;
  imageBase64: string;
  nomSignataire: string;
  signeeLe: string;
  refus: boolean;
  motifRefus?: string;
}

export interface EvenementStatut {
  statut: Statut;
  horodatageLocal: string;
  horodatageServeur?: string;
}

export interface Intervention {
  id: string;
  reference: string;
  /** Jour de planification, format AAAA-MM-JJ. */
  date: string;
  creneauDebut: string;
  creneauFin: string;
  type: TypeIntervention;
  priorite: Priorite;
  statut: Statut;
  technicienId: string;
  clientId: string;
  adresseId: string;
  equipementId?: string;
  consignes: string;
  dureeEstimeeMin: number;
  dureeReelleMin?: number;
  /** Champs enrichis par l'API (jointure) ou reconstruits depuis le cache. */
  client?: Client;
  adresse?: Adresse;
  equipement?: Equipement;
  compteRendu?: CompteRendu;
  photos?: Photo[];
  signature?: Signature;
  equipe?: MembreEquipe[];
  historique?: EvenementStatut[];
  notificationEnvoyee?: boolean;
  notificationEnvoyeeLe?: string;
  /** Version serveur : sert à détecter un conflit (409) à la synchronisation. */
  version?: number;
  updatedAt?: string;
  /** Champs locaux (jamais envoyés en l'état). */
  aEnvoyer?: boolean;
}

export type TypeMutation = 'statut' | 'client_absent' | 'photo' | 'signature' | 'cloture' | 'sos';
export type StatutMutation = 'en_attente' | 'en_cours' | 'echec';

export interface Mutation {
  id: string;
  clientMutationId: string;
  type: TypeMutation;
  interventionId: string;
  /** Libellé lisible pour l'écran de synchronisation (Daniel comprend « 3 envois en attente »). */
  label: string;
  payload: Record<string, unknown>;
  creeLe: string;
  statut: StatutMutation;
  tentatives: number;
  derniereErreur?: string;
}

export interface Session {
  token: string;
  technicien: Technicien;
  expiresAt: string;
}

export interface Journee {
  interventions: Intervention[];
  pieces: Piece[];
}

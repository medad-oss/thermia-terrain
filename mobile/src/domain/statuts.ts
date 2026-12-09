/**
 * Cycle de vie d'une intervention — docs/03-uml/05-diagramme-etats-transitions.puml
 * RG01 : « terminee » est final pour le technicien.
 * RG04 : seules les transitions listées sont autorisées.
 */
import type { Statut } from './models';

export const STATUTS: Statut[] = ['planifiee', 'en_route', 'sur_place', 'terminee', 'client_absent'];

export const STATUT_LABELS: Record<Statut, string> = {
  planifiee: 'Planifiée',
  en_route: 'En route',
  sur_place: 'Sur place',
  terminee: 'Terminée',
  client_absent: 'Client absent',
};

export const STATUT_ICONS: Record<Statut, string> = {
  planifiee: 'calendar-outline',
  en_route: 'car-outline',
  sur_place: 'hammer-outline',
  terminee: 'checkmark-circle',
  client_absent: 'person-remove-outline',
};

export interface Transition {
  depuis: Statut;
  vers: Statut;
  evenement: string;
}

/** Table unique des transitions autorisées (RG04). */
export const TRANSITIONS: Transition[] = [
  { depuis: 'planifiee', vers: 'en_route', evenement: 'Le technicien appuie sur « Je pars »' },
  { depuis: 'planifiee', vers: 'client_absent', evenement: 'Absence constatée sans déplacement possible' },
  { depuis: 'en_route', vers: 'sur_place', evenement: 'Le technicien appuie sur « Je suis sur place »' },
  { depuis: 'en_route', vers: 'client_absent', evenement: 'Absence constatée à l’arrivée' },
  { depuis: 'sur_place', vers: 'terminee', evenement: 'Clôture validée depuis le récapitulatif' },
  { depuis: 'sur_place', vers: 'client_absent', evenement: 'Personne ne peut ouvrir ni signer' },
];

export function canTransition(depuis: Statut, vers: Statut): boolean {
  return TRANSITIONS.some((t) => t.depuis === depuis && t.vers === vers);
}

/** RG01 : une intervention terminée n'est plus modifiable par le technicien. */
export function isModifiable(statut: Statut): boolean {
  return statut !== 'terminee' && statut !== 'client_absent';
}

export function isTerminal(statut: Statut): boolean {
  return statut === 'terminee' || statut === 'client_absent';
}

export interface ActionStatut {
  vers: Statut;
  label: string;
  hint: string;
  variant: 'primary' | 'secondary' | 'danger';
}

/**
 * Actions proposées à l'écran. Aucun menu de statut : une seule action
 * principale, dans l'ordre du cycle de vie (revue client).
 */
export function nextActions(statut: Statut): ActionStatut[] {
  switch (statut) {
    case 'planifiee':
      return [
        { vers: 'en_route', label: 'Je pars', hint: 'Prévient le client et le planificateur', variant: 'primary' },
      ];
    case 'en_route':
      return [
        { vers: 'sur_place', label: 'Je suis sur place', hint: 'Enregistre votre heure d’arrivée', variant: 'primary' },
      ];
    default:
      return [];
  }
}

/** Une intervention du jour reste « en cours » tant qu'elle n'est pas terminale. */
export function isEnCours(statut: Statut): boolean {
  return statut === 'en_route' || statut === 'sur_place';
}

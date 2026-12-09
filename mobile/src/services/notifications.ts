/**
 * Notification client — SIMULÉE (hors périmètre MVP, RG13).
 * Aucun SMS réel n'est envoyé : on journalise l'appel et on l'affiche au technicien.
 */
import type { Client } from '../domain/models';

export interface NotificationSimulee {
  canal: 'sms';
  destinataire: string;
  message: string;
  envoyeLe: string;
  simule: true;
}

export function construireMessage(client: Client | undefined, heureArrivee: string): string {
  const prenom = client?.prenom?.trim();
  const debut = prenom ? `Bonjour ${prenom}, ` : 'Bonjour, ';
  return `${debut}votre technicien Thermia est en route pour votre rendez-vous de ${heureArrivee}.`;
}

/**
 * Simule l'appel au système de notification. Le résultat est stocké sur
 * l'intervention (notificationEnvoyee) pour ne l'envoyer qu'une fois (RG13).
 */
export function notifierDepart(
  client: Client | undefined,
  creneauDebut: string,
  maintenant: Date = new Date(),
): NotificationSimulee {
  return {
    canal: 'sms',
    destinataire: client?.telephone ?? '—',
    message: construireMessage(client, creneauDebut),
    envoyeLe: maintenant.toISOString(),
    simule: true,
  };
}

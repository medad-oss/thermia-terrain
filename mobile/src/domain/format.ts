/** Formatage des dates et heures en français, sans dépendance externe. */

const JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
const MOIS = [
  'janvier',
  'février',
  'mars',
  'avril',
  'mai',
  'juin',
  'juillet',
  'août',
  'septembre',
  'octobre',
  'novembre',
  'décembre',
];

export function toISODate(date: Date): string {
  const annee = date.getFullYear();
  const mois = `${date.getMonth() + 1}`.padStart(2, '0');
  const jour = `${date.getDate()}`.padStart(2, '0');
  return `${annee}-${mois}-${jour}`;
}

export function todayISO(): string {
  return toISODate(new Date());
}

export function parseISODate(value: string): Date {
  const [annee, mois, jour] = value.split('-').map(Number);
  return new Date(annee, (mois ?? 1) - 1, jour ?? 1);
}

/** « mercredi 9 décembre » */
export function formatDateLongue(iso: string): string {
  const date = parseISODate(iso);
  return `${JOURS[date.getDay()]} ${date.getDate()} ${MOIS[date.getMonth()]}`;
}

/** « Mercredi 9 décembre » — première lettre en capitale, comme la maquette. */
export function formatDateLongueCapitalisee(iso: string): string {
  const texte = formatDateLongue(iso);
  return texte.charAt(0).toUpperCase() + texte.slice(1);
}

export function formatHeure(isoDateTime: string): string {
  const date = new Date(isoDateTime);
  if (Number.isNaN(date.getTime())) return '--:--';
  return `${`${date.getHours()}`.padStart(2, '0')}:${`${date.getMinutes()}`.padStart(2, '0')}`;
}

/** Accepte « 08:00 » ou un ISO complet. */
export function formatCreneau(value: string): string {
  if (/^\d{2}:\d{2}$/.test(value)) return value;
  return formatHeure(value);
}

export function formatDuree(minutes: number): string {
  if (!Number.isFinite(minutes) || minutes <= 0) return '—';
  const h = Math.floor(minutes / 60);
  const m = Math.round(minutes % 60);
  if (h === 0) return `${m} min`;
  return m === 0 ? `${h} h` : `${h} h ${`${m}`.padStart(2, '0')}`;
}

/** « il y a 2 min » — utilisé pour l'heure de dernière mise à jour. */
export function depuis(iso: string, maintenant: Date = new Date()): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  const diff = Math.max(0, Math.round((maintenant.getTime() - date.getTime()) / 1000));
  if (diff < 60) return 'à l’instant';
  if (diff < 3600) return `il y a ${Math.floor(diff / 60)} min`;
  if (diff < 86400) return `il y a ${Math.floor(diff / 3600)} h`;
  return formatHeure(iso);
}

export function formatPrix(value?: number): string {
  if (value === undefined || value === null) return '—';
  return `${value.toFixed(2).replace('.', ',')} €`;
}

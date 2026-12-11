/**
 * Règles de gestion appliquées côté application — docs/01-analyse/05-regles-de-gestion.md
 * Chaque garde est testée dans mobile/src/domain/__tests__/rules.test.ts.
 */
import { canTransition, isModifiable } from './statuts';

// Réexport pratique : les écrans importent les gardes depuis un seul module.
export { isModifiable };
export { canTransition };
import type { CompteRendu, Intervention, LignePiece, Photo, Signature, Statut, TypePhoto } from './models';

export const MIN_TRAVAUX_CARACTERES = 10; // RG05
export const MIN_COMMENTAIRE_ABSENCE = 5; // RG07
export const MIN_PHOTOS = 2; // 1 avant + 1 après, obligatoires
export const MAX_PHOTOS = 10; // RG16
export const MAX_QUANTITE = 99; // RG11

export interface Manque {
  code: string;
  message: string;
}

/**
 * RG05 + RG06 : conditions de clôture.
 * Les photos ne bloquent pas (revue client #5) ; la signature ou un refus motivé est obligatoire.
 */
export interface ContenuCloture {
  compteRendu?: Pick<CompteRendu, 'travauxRealises' | 'observations' | 'dureeReelleMin' | 'lignes'> | null;
  signature?: Pick<Signature, 'imageBase64' | 'nomSignataire' | 'refus' | 'motifRefus'> | null;
}

export function validateCloture(contenu: ContenuCloture): Manque[] {
  const manques: Manque[] = [];
  const travaux = contenu.compteRendu?.travauxRealises?.trim() ?? '';

  if (travaux.length < MIN_TRAVAUX_CARACTERES) {
    manques.push({
      code: 'CR_TRAVAUX',
      message: `Décrivez les travaux réalisés (au moins ${MIN_TRAVAUX_CARACTERES} caractères).`,
    });
  }

  const duree = contenu.compteRendu?.dureeReelleMin ?? 0;
  if (!Number.isFinite(duree) || duree <= 0) {
    manques.push({ code: 'CR_DUREE', message: 'Indiquez la durée réelle de l’intervention.' });
  }

  const signature = contenu.signature;
  if (!signature) {
    manques.push({ code: 'SIGNATURE', message: 'Faites signer le client sur l’écran.' });
  } else if (signature.refus) {
    if (!signature.nomSignataire?.trim()) {
      manques.push({ code: 'SIGNATURE_NOM', message: 'Indiquez le nom de la personne rencontrée.' });
    }
    if ((signature.motifRefus?.trim().length ?? 0) < MIN_TRAVAUX_CARACTERES) {
      manques.push({ code: 'SIGNATURE_MOTIF', message: 'Expliquez pourquoi le client refuse de signer.' });
    }
  } else if (!signature.imageBase64) {
    manques.push({ code: 'SIGNATURE_VIDE', message: 'La signature est vide. Faites signer à nouveau le client.' });
  }

  return manques;
}

/**
 * Photos obligatoires : une photo « avant » et une photo « après » l'intervention.
 * Contrôle séparé de `validateCloture` pour garder les appels existants inchangés.
 */
export function validatePhotos(photos: Pick<Photo, 'type'>[]): Manque[] {
  const manques: Manque[] = [];
  const types = new Set(photos.map((p) => p.type as TypePhoto));
  if (!types.has('avant')) {
    manques.push({ code: 'PHOTO_AVANT', message: 'Prenez la photo « avant » : elle est obligatoire.' });
  }
  if (!types.has('apres')) {
    manques.push({ code: 'PHOTO_APRES', message: 'Prenez la photo « après » : elle est obligatoire.' });
  }
  return manques;
}

/** RG05 côté saisie : le bouton « Continuer » reste bloqué tant que le minimum n'est pas atteint. */
export function isReportValid(travauxRealises: string, dureeReelleMin: number): boolean {
  return travauxRealises.trim().length >= MIN_TRAVAUX_CARACTERES && dureeReelleMin > 0;
}

/** RG07 : conditions du statut « Client absent » (photo facultative depuis la revue client #5). */
export function validateAbsence(motif: string, commentaire: string): Manque[] {
  const manques: Manque[] = [];
  if (!motif.trim()) {
    manques.push({ code: 'ABS_MOTIF', message: 'Choisissez un motif d’absence.' });
  }
  if (commentaire.trim().length < MIN_COMMENTAIRE_ABSENCE) {
    manques.push({ code: 'ABS_COMMENTAIRE', message: 'Ajoutez un commentaire (au moins 5 caractères).' });
  }
  return manques;
}

/** RG11 : quantité entière entre 1 et 99. */
export function validateQuantite(quantite: number): boolean {
  return Number.isInteger(quantite) && quantite >= 1 && quantite <= MAX_QUANTITE;
}

export function ajouterOuMettreAJourLigne(lignes: LignePiece[], ligne: LignePiece): LignePiece[] {
  const quantite = Math.min(Math.max(Math.trunc(ligne.quantite), 0), MAX_QUANTITE);
  if (quantite === 0) {
    return lignes.filter((l) => l.pieceId !== ligne.pieceId);
  }
  const index = lignes.findIndex((l) => l.pieceId === ligne.pieceId);
  if (index === -1) {
    return [...lignes, { ...ligne, quantite }];
  }
  return lignes.map((l, i) => (i === index ? { ...l, quantite } : l));
}

/** RG01 + RG02 : contrôle des actions autorisées sur une intervention. */
export function peutChangerStatut(intervention: Pick<Intervention, 'statut'>, vers: Statut): boolean {
  return isModifiable(intervention.statut) && canTransition(intervention.statut, vers);
}

/** RG05 : durée réelle en minutes à partir des horodatages locaux. */
export function dureeEnMinutes(debutIso: string | undefined, finIso: string): number {
  if (!debutIso) return 0;
  const debut = new Date(debutIso).getTime();
  const fin = new Date(finIso).getTime();
  if (Number.isNaN(debut) || Number.isNaN(fin) || fin <= debut) return 0;
  return Math.round((fin - debut) / 60000);
}

export interface ConflictInfo {
  message: string;
  statutServeur?: Statut;
}

/** RG08/RG01 : la clôture peut être refusée si le bureau a modifié l'intervention. */
export function describeConflict(statutServeur?: Statut): ConflictInfo {
  if (statutServeur === 'terminee') {
    return { message: 'Intervention déjà clôturée par le bureau.', statutServeur };
  }
  if (statutServeur === 'client_absent') {
    return { message: 'Le bureau a déjà signalé un client absent.', statutServeur };
  }
  return { message: 'Intervention modifiée par le bureau. Contactez le support.', statutServeur };
}

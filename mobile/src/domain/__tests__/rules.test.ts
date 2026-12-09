/// <reference types="jest" />
import {
  ajouterOuMettreAJourLigne,
  dureeEnMinutes,
  isReportValid,
  peutChangerStatut,
  validateAbsence,
  validateCloture,
  validateQuantite,
} from '../rules';
import type { LignePiece } from '../models';

const signature = {
  imageBase64: 'iVBORw0KGgo=',
  nomSignataire: 'Mme Dubois',
  refus: false,
};

const compteRenduValide = {
  travauxRealises: 'Entretien annuel complet effectué.',
  observations: '',
  dureeReelleMin: 45,
  lignes: [],
};

describe('Clôture d’une intervention (RG05, RG06)', () => {
  it('accepte un compte rendu complet et une signature', () => {
    expect(validateCloture({ compteRendu: compteRenduValide, signature })).toHaveLength(0);
  });

  it('refuse un compte rendu absent ou trop court', () => {
    const manques = validateCloture({ compteRendu: null, signature });
    expect(manques.map((m) => m.code)).toContain('CR_TRAVAUX');
    expect(manques.map((m) => m.code)).toContain('CR_DUREE');
    expect(
      validateCloture({
        compteRendu: { ...compteRenduValide, travauxRealises: 'RAS' },
        signature,
      }).map((m) => m.code),
    ).toContain('CR_TRAVAUX');
  });

  it('refuse une durée nulle', () => {
    expect(
      validateCloture({ compteRendu: { ...compteRenduValide, dureeReelleMin: 0 }, signature }).map((m) => m.code),
    ).toContain('CR_DUREE');
  });

  it('refuse une clôture sans signature ni refus motivé', () => {
    expect(validateCloture({ compteRendu: compteRenduValide, signature: null }).map((m) => m.code)).toContain(
      'SIGNATURE',
    );
  });

  it('refuse une signature vide', () => {
    expect(
      validateCloture({
        compteRendu: compteRenduValide,
        signature: { ...signature, imageBase64: '' },
      }).map((m) => m.code),
    ).toContain('SIGNATURE_VIDE');
  });

  it('accepte un refus de signature motivé', () => {
    expect(
      validateCloture({
        compteRendu: compteRenduValide,
        signature: {
          imageBase64: '',
          nomSignataire: 'M. Lemoine',
          refus: true,
          motifRefus: 'Le client demande le bon papier du bureau.',
        },
      }),
    ).toHaveLength(0);
  });

  it('refuse un refus de signature sans motif', () => {
    expect(
      validateCloture({
        compteRendu: compteRenduValide,
        signature: { imageBase64: '', nomSignataire: 'M. Lemoine', refus: true, motifRefus: '' },
      }).map((m) => m.code),
    ).toContain('SIGNATURE_MOTIF');
  });
});

describe('Saisie du compte rendu', () => {
  it('exige 10 caractères et une durée positive', () => {
    expect(isReportValid('Entretien complet.', 30)).toBe(true);
    expect(isReportValid('Court', 30)).toBe(false);
    expect(isReportValid('Entretien complet.', 0)).toBe(false);
  });

  it('calcule la durée réelle entre deux horodatages', () => {
    expect(dureeEnMinutes('2026-12-09T08:00:00.000Z', '2026-12-09T08:45:00.000Z')).toBe(45);
    expect(dureeEnMinutes(undefined, '2026-12-09T08:45:00.000Z')).toBe(0);
  });
});

describe('Client absent (RG07)', () => {
  it('exige un motif et un commentaire', () => {
    expect(validateAbsence('', '')).toHaveLength(2);
    expect(validateAbsence('Client absent', 'ok')).toHaveLength(1);
    expect(validateAbsence('Client absent', 'Personne ne répond après 15 minutes.')).toHaveLength(0);
  });
});

describe('Pièces utilisées (RG11)', () => {
  const ligne: LignePiece = {
    id: 'p04',
    pieceId: 'p04',
    reference: 'CIR-220',
    designation: 'Circulateur',
    unite: 'pièce',
    quantite: 1,
  };

  it('refuse les quantités non entières ou hors bornes', () => {
    expect(validateQuantite(0)).toBe(false);
    expect(validateQuantite(1.5)).toBe(false);
    expect(validateQuantite(100)).toBe(false);
    expect(validateQuantite(3)).toBe(true);
  });

  it('ajoute puis met à jour une ligne existante', () => {
    const une = ajouterOuMettreAJourLigne([], ligne);
    expect(une).toHaveLength(1);
    const trois = ajouterOuMettreAJourLigne(une, { ...ligne, quantite: 3 });
    expect(trois[0].quantite).toBe(3);
  });

  it('supprime la ligne quand la quantité tombe à zéro', () => {
    expect(ajouterOuMettreAJourLigne([ligne], { ...ligne, quantite: 0 })).toHaveLength(0);
  });
});

describe('Garde de statut (RG01, RG04)', () => {
  it('bloque toute action sur une intervention terminée', () => {
    expect(peutChangerStatut({ statut: 'terminee' }, 'en_route')).toBe(false);
  });

  it('accepte seulement la transition suivante', () => {
    expect(peutChangerStatut({ statut: 'sur_place' }, 'terminee')).toBe(true);
    expect(peutChangerStatut({ statut: 'sur_place' }, 'en_route')).toBe(false);
  });
});

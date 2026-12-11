/**
 * Contact du bureau (planificateur de garde) — onglet SOS et écran « Client absent ».
 * Valeurs de secours : elles restent utilisables même sans réseau.
 */
export interface Planificateur {
  id: string;
  nom: string;
  prenom: string;
  telephone: string;
  role?: string;
}

export const PLANIFICATEUR: Planificateur = {
  id: 'pl01',
  nom: 'Laurent',
  prenom: 'Sophie',
  telephone: '0148203310',
  role: 'Planificateur de garde',
};

/** Affichage lisible d'un numéro français : 01 48 20 33 10. */
export function formaterTelephone(numero: string): string {
  const chiffres = numero.replace(/\D/g, '');
  return chiffres.replace(/(\d{2})(?=\d)/g, '$1 ').trim();
}

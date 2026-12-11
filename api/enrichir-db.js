/**
 * Enrichissement ponctuel de db.json : planificateur de garde, équipe sur chaque
 * intervention, et interventions des jours à venir pour l'onglet Calendrier.
 * Script idempotent : peut être relancé sans dupliquer les données.
 */
const fs = require('fs');
const path = require('path');

const chemin = path.join(__dirname, 'db.json');
const db = JSON.parse(fs.readFileSync(chemin, 'utf8'));

// 1. Planificateur de garde (contact SOS).
if (!db.planificateurs) {
  db.planificateurs = [
    { id: 'pl01', nom: 'Laurent', prenom: 'Sophie', telephone: '0148203310', role: 'Planificateur de garde' },
  ];
}

// 2. Équipe : un responsable, zéro ou plusieurs assistants.
db.interventions.forEach((iv, index) => {
  if (iv.equipe && iv.equipe.length > 0) return;
  const equipe = [{ technicienId: iv.technicienId, role: 'responsable' }];
  if (iv.technicienId === 'T-018' && index % 2 === 0) {
    equipe.push({ technicienId: 'T-027', role: 'assistant' });
    if (index % 4 === 0) equipe.push({ technicienId: 'T-004', role: 'assistant' });
  }
  iv.equipe = equipe;
});

// 3. Jours à venir (offset 1 à 4) pour l'onglet Calendrier.
const aVenir = [
  ['i19', 1, '08:00', '09:30', 'entretien', 'normale', 'T-018', 'c04', 'a04', 'e05', 90],
  ['i20', 1, '10:00', '11:00', 'depannage', 'haute', 'T-018', 'c05', 'a05', 'e06', 60],
  ['i21', 1, '14:00', '15:00', 'installation', 'normale', 'T-018', 'c06', 'a06', 'e07', 60],
  ['i22', 2, '08:30', '10:00', 'entretien', 'normale', 'T-018', 'c07', 'a07', 'e08', 90],
  ['i23', 2, '11:00', '12:30', 'depannage', 'haute', 'T-018', 'c08', 'a08', 'e09', 90],
  ['i24', 3, '09:00', '10:00', 'entretien', 'normale', 'T-018', 'c09', 'a09', 'e10', 60],
  ['i25', 4, '08:00', '09:00', 'installation', 'normale', 'T-018', 'c10', 'a10', 'e01', 60],
];

const existants = new Set(db.interventions.map((iv) => iv.id));
aVenir.forEach(([id, offset, debut, fin, type, priorite, technicienId, clientId, adresseId, equipementId, duree]) => {
  if (existants.has(id)) return;
  db.interventions.push({
    id,
    reference: `INT-2026-00${50 + db.interventions.length - 18}`,
    jourOffset: offset,
    creneauDebut: debut,
    creneauFin: fin,
    type,
    priorite,
    statut: 'planifiee',
    technicienId,
    clientId,
    adresseId,
    equipementId,
    consignes:
      type === 'depannage'
        ? 'Panne signalée par le client. Contrôler le circulateur et la pression du circuit avant toute intervention.'
        : type === 'installation'
          ? 'Mise en service demandée par le bureau. Prévoir le matériel de raccordement et la notice à remettre au client.'
          : 'Entretien annuel planifié par le bureau. Vérifier le bon fonctionnement et remplir le compte rendu.',
    dureeEstimeeMin: duree,
    equipe: [{ technicienId, role: 'responsable' }, { technicienId: 'T-027', role: 'assistant' }],
  });
});

fs.writeFileSync(chemin, `${JSON.stringify(db, null, 2)}\n`);
console.log(
  `db.json : ${db.interventions.length} interventions, ${db.planificateurs.length} planificateur(s), équipes complétées.`,
);

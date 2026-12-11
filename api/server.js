/**
 * API factice Thermia Terrain — json-server + middlewares métier.
 *
 * Elle simule le back-office des planificateurs :
 *  - POST /auth/login      : connexion par matricule + code PIN (RG14/RG15)
 *  - GET  /journee         : interventions du technicien connecté pour une date
 *  - GET  /interventions/:id
 *  - GET  /pieces          : catalogue des pièces
 *  - POST /sync            : lot de mutations idempotentes (RG09/RG10)
 *  - GET  /health
 *
 * Le back-office est hors périmètre : aucune création d'intervention n'est exposée (RG03).
 */
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const jsonServer = require('json-server');

const DB_PATH = path.join(__dirname, 'db.json');
const SECRET = process.env.THERMIA_SECRET || 'thermia-demo-secret';
// Port explicite : PORT est parfois déjà utilisé par l'environnement de l'IDE.
const PORT = Number(process.env.THERMIA_API_PORT || 3000);
// 0.0.0.0 : le téléphone doit joindre l'API par l'adresse du poste sur le Wi-Fi.
const HOST = process.env.THERMIA_API_HOST || '0.0.0.0';

const TRANSITIONS = {
  planifiee: ['en_route', 'client_absent'],
  en_route: ['sur_place', 'client_absent'],
  sur_place: ['terminee', 'client_absent'],
  terminee: [],
  client_absent: [],
};

const pad = (n) => String(n).padStart(2, '0');

function isoJour(offset) {
  const d = new Date();
  d.setDate(d.getDate() + (offset || 0));
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function isoHeure(date, heure) {
  const d = new Date(`${date}T${heure || '08:00'}:00`);
  return Number.isNaN(d.getTime()) ? new Date().toISOString() : d.toISOString();
}

/** Les dates sont relatives au jour de lancement : la démonstration reste toujours « aujourd'hui ». */
function normaliser(base) {
  const state = JSON.parse(JSON.stringify(base));
  state.photos = state.photos || [];
  state.signatures = state.signatures || [];
  state.mutations = state.mutations || [];
  state.notifications = state.notifications || [];

  state.interventions.forEach((iv) => {
    const date = isoJour(iv.jourOffset);
    iv.date = date;
    delete iv.jourOffset;
    iv.version = iv.version || 1;
    iv.updatedAt = isoHeure(date, '07:00');
    iv.historique = (iv.historique || []).map((e) => ({
      statut: e.statut,
      horodatageLocal: e.horodatageLocal || isoHeure(date, e.heure),
      ...(e.horodatageServeur ? { horodatageServeur: e.horodatageServeur } : {}),
    }));
    if (iv.compteRendu && !iv.compteRendu.dateRedaction) {
      iv.compteRendu.dateRedaction = isoHeure(date, iv.compteRendu.heureRedaction);
    }
    delete iv.notificationHeure;
    if (iv.notificationEnvoyee) {
      iv.notificationEnvoyeeLe = isoHeure(date, '07:30');
    }
    if (iv.compteRendu) {
      delete iv.compteRendu.heureRedaction;
    }
    iv.photos = undefined;
    delete iv.photos;
  });

  const parSignature = new Map(
    state.interventions.filter((i) => i.signatureId).map((i) => [i.signatureId, i]),
  );
  state.signatures.forEach((sig) => {
    const iv = parSignature.get(sig.id);
    const date = iv ? iv.date : isoJour(0);
    sig.signeeLe = sig.signeeLe || isoHeure(date, sig.heureSignee);
    delete sig.heureSignee;
    if (sig.imageFichier) {
      const fichier = path.join(__dirname, 'seed', sig.imageFichier);
      if (fs.existsSync(fichier)) {
        sig.imageBase64 = fs.readFileSync(fichier).toString('base64');
      }
      delete sig.imageFichier;
    }
    if (sig.refus) sig.imageBase64 = '';
  });

  return state;
}

const state = normaliser(JSON.parse(fs.readFileSync(DB_PATH, 'utf8')));

const server = jsonServer.create();
const router = jsonServer.router(DB_PATH);
const middlewares = jsonServer.defaults({ logger: true });
server.use(middlewares);
server.use(jsonServer.bodyParser);
router.db.setState(state);

const trouver = (collection, id) => state[collection].find((x) => x.id === id) || null;

function signaturePublique(sig) {
  if (!sig) return null;
  return {
    id: sig.id,
    imageBase64: sig.imageBase64 || '',
    nomSignataire: sig.nomSignataire,
    signeeLe: sig.signeeLe,
    refus: !!sig.refus,
    ...(sig.motifRefus ? { motifRefus: sig.motifRefus } : {}),
  };
}

function technicienPublic(t) {
  if (!t) return null;
  return { id: t.id, nom: t.nom, prenom: t.prenom, telephone: t.telephone, actif: t.actif };
}

function populate(iv) {
  if (!iv) return null;
  return {
    ...iv,
    client: trouver('clients', iv.clientId),
    adresse: trouver('adresses', iv.adresseId),
    equipement: trouver('equipements', iv.equipementId),
    // Une intervention a un seul responsable et zéro ou plusieurs assistants.
    equipe: (iv.equipe || [{ technicienId: iv.technicienId, role: 'responsable' }]).map((membre) => ({
      ...membre,
      technicien: technicienPublic(trouver('techniciens', membre.technicienId)),
    })),
    signature: signaturePublique(trouver('signatures', iv.signatureId)),
    photos: state.photos
      .filter((p) => p.interventionId === iv.id)
      .map(({ base64, interventionId, ...meta }) => meta),
    compteRendu: iv.compteRendu || null,
    aEnvoyer: false,
  };
}

const b64 = (obj) => Buffer.from(JSON.stringify(obj)).toString('base64url');
const signer = (payload) =>
  `${b64(payload)}.${crypto.createHmac('sha256', SECRET).update(b64(payload)).digest('base64url')}`;

function verifier(jeton) {
  if (typeof jeton !== 'string' || !jeton.includes('.')) return null;
  const [corps, signature] = jeton.split('.');
  const attendu = crypto.createHmac('sha256', SECRET).update(corps).digest('base64url');
  if (signature !== attendu) return null;
  try {
    const payload = JSON.parse(Buffer.from(corps, 'base64url').toString('utf8'));
    if (!payload.exp || payload.exp < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

server.get('/health', (_req, res) => res.json({ ok: true, interventions: state.interventions.length }));

server.post('/auth/login', (req, res) => {
  const { technicienId, codePin } = req.body || {};
  const identifiant = String(technicienId || '').trim().toUpperCase();
  const technicien = state.techniciens.find((t) => t.id === identifiant && t.actif);
  if (!technicien || technicien.codePin !== String(codePin || '')) {
    return res.status(401).json({ message: 'Identifiant ou code incorrect.' });
  }
  const expiresAt = new Date(Date.now() + 12 * 60 * 60 * 1000).toISOString();
  const token = signer({ t: technicien.id, exp: new Date(expiresAt).getTime() });
  return res.json({
    token,
    expiresAt,
    technicien: {
      id: technicien.id,
      nom: technicien.nom,
      prenom: technicien.prenom,
      telephone: technicien.telephone,
      actif: technicien.actif,
    },
  });
});

// RG03 : le technicien ne crée jamais d'intervention.
server.use((req, res, next) => {
  if (req.method === 'POST' && req.path === '/interventions') {
    return res.status(405).json({ message: 'Création d’intervention réservée au back-office.' });
  }
  return next();
});

server.use((req, res, next) => {
  const header = req.headers.authorization || '';
  const jeton = header.startsWith('Bearer ') ? header.slice(7) : '';
  const session = verifier(jeton);
  if (!session) return res.status(401).json({ message: 'Session expirée. Reconnectez-vous.' });
  req.technicienId = session.t;
  return next();
});

server.get('/journee', (req, res) => {
  const date = typeof req.query.date === 'string' && req.query.date ? req.query.date : isoJour(0);
  const interventions = state.interventions
    .filter((iv) => iv.technicienId === req.technicienId && iv.date === date)
    .sort((a, b) => a.creneauDebut.localeCompare(b.creneauDebut))
    .map(populate);
  res.json({ date, interventions, pieces: state.pieces });
});

// Onglet Calendrier : interventions du technicien à partir d'aujourd'hui.
server.get('/planning', (req, res) => {
  const depuis = typeof req.query.depuis === 'string' && req.query.depuis ? req.query.depuis : isoJour(0);
  const interventions = state.interventions
    .filter((iv) => iv.technicienId === req.technicienId && iv.date > depuis)
    .sort((a, b) => a.date.localeCompare(b.date) || a.creneauDebut.localeCompare(b.creneauDebut))
    .map(populate);
  res.json({ depuis, interventions });
});

// Planificateur de garde : contact de l'onglet SOS.
server.get('/planificateur', (_req, res) => {
  const planificateur = (state.planificateurs || [])[0] || null;
  res.json(planificateur);
});

server.get('/interventions/:id', (req, res) => {
  const iv = trouver('interventions', req.params.id);
  if (!iv) return res.status(404).json({ message: 'Intervention inconnue.' });
  if (iv.technicienId !== req.technicienId) {
    return res.status(403).json({ message: 'Intervention non affectée à ce technicien (RG02).' });
  }
  return res.json(populate(iv));
});

server.get('/pieces', (_req, res) => res.json(state.pieces));

server.get('/notifications', (req, res) => {
  res.json(state.notifications.filter((n) => n.technicienId === req.technicienId));
});

/** Applique une mutation et renvoie le résultat attendu par l'application. */
function traiterMutation(mutation, technicienId) {
  const clientMutationId = mutation && mutation.clientMutationId;
  const vide = { clientMutationId, status: 400, message: 'Mutation invalide.' };
  if (!clientMutationId || !mutation.type || !mutation.interventionId) return vide;

  // RG09 : rejouer un identifiant déjà traité renvoie le résultat du premier envoi.
  const deja = state.mutations.find((m) => m.clientMutationId === clientMutationId);
  if (deja) {
    const iv = trouver('interventions', deja.interventionId);
    return { clientMutationId, status: 200, duplicate: true, intervention: populate(iv) };
  }

  const iv = trouver('interventions', mutation.interventionId);
  if (!iv) return { clientMutationId, status: 404, message: 'Intervention inconnue.' };
  if (iv.technicienId !== technicienId) {
    return { clientMutationId, status: 403, message: 'Intervention non affectée à ce technicien (RG02).' };
  }
  if (iv.statut === 'terminee') {
    return { clientMutationId, status: 409, message: 'Intervention déjà clôturée (RG01).' };
  }

  const payload = mutation.payload || {};
  const horodatageServeur = new Date().toISOString();
  const horodatageLocal = payload.horodatageLocal || horodatageServeur;

  switch (mutation.type) {
    case 'statut': {
      const cible = payload.statut;
      if (!(TRANSITIONS[iv.statut] || []).includes(cible)) {
        return {
          clientMutationId,
          status: 409,
          message: `Transition refusée : ${iv.statut} → ${cible} (RG04).`,
        };
      }
      iv.statut = cible;
      iv.historique.push({ statut: cible, horodatageLocal, horodatageServeur });
      if (payload.notification) {
        state.notifications.push({
          id: `notif_${Date.now()}_${state.notifications.length}`,
          interventionId: iv.id,
          technicienId: iv.technicienId,
          canal: 'sms',
          statut: 'simulee',
          message: payload.notification.message,
          envoyeLe: payload.notification.envoyeLe || horodatageServeur,
        });
        iv.notificationEnvoyee = true;
        iv.notificationEnvoyeeLe = payload.notification.envoyeLe || horodatageServeur;
      }
      break;
    }
    case 'client_absent': {
      if (!(TRANSITIONS[iv.statut] || []).includes('client_absent')) {
        return { clientMutationId, status: 409, message: 'Statut « Client absent » impossible (RG04).' };
      }
      if (!payload.motif || String(payload.commentaire || '').trim().length < 5) {
        return { clientMutationId, status: 400, message: 'Motif et commentaire obligatoires (RG07).' };
      }
      iv.statut = 'client_absent';
      iv.motifAbsence = payload.motif;
      iv.commentaireAbsence = payload.commentaire;
      iv.historique.push({ statut: 'client_absent', horodatageLocal, horodatageServeur });
      if (payload.photo) {
        state.photos.push({ ...payload.photo, interventionId: iv.id, base64: '' });
      }
      break;
    }
    case 'photo': {
      const photo = payload.photo;
      if (!photo || !photo.id) {
        return { clientMutationId, status: 400, message: 'Photo invalide.' };
      }
      state.photos.push({
        id: photo.id,
        interventionId: iv.id,
        uri: photo.uri,
        type: photo.type,
        priseLe: photo.priseLe,
        synchronisee: true,
        base64: payload.base64 || '',
      });
      break;
    }
    // Le technicien prévient le planificateur : panne ou client absent.
    case 'sos': {
      if (!payload.message || String(payload.message).trim().length < 5) {
        return { clientMutationId, status: 400, message: 'Décrivez le problème (au moins 5 caractères).' };
      }
      state.sos = state.sos || [];
      state.sos.push({
        id: `sos_${Date.now()}_${state.sos.length}`,
        interventionId: iv.id,
        technicienId: iv.technicienId,
        type: payload.type || 'panne',
        message: payload.message,
        position: payload.position || null,
        recuLe: horodatageServeur,
      });
      iv.sosDernier = { type: payload.type || 'panne', envoyeLe: horodatageServeur };
      break;
    }
    case 'signature': {
      const signature = payload.signature;
      if (!signature || !signature.id) {
        return { clientMutationId, status: 400, message: 'Signature invalide.' };
      }
      state.signatures.push({ ...signature, interventionId: iv.id });
      iv.signatureId = signature.id;
      break;
    }
    case 'cloture': {
      if (!iv.signatureId) {
        return { clientMutationId, status: 409, message: 'Signature requise avant la clôture (RG06).' };
      }
      const compteRendu = payload.compteRendu;
      if (!compteRendu || String(compteRendu.travauxRealises || '').trim().length < 10) {
        return { clientMutationId, status: 400, message: 'Compte rendu incomplet (RG05).' };
      }
      iv.compteRendu = compteRendu;
      iv.dureeReelleMin = payload.dureeReelleMin || compteRendu.dureeReelleMin;
      iv.statut = 'terminee';
      iv.historique.push({ statut: 'terminee', horodatageLocal, horodatageServeur });
      break;
    }
    default:
      return { clientMutationId, status: 400, message: `Type de mutation inconnu : ${mutation.type}` };
  }

  iv.version = (iv.version || 1) + 1;
  iv.updatedAt = horodatageServeur;

  state.mutations.push({
    clientMutationId,
    interventionId: iv.id,
    type: mutation.type,
    creeLe: mutation.creeLe || horodatageLocal,
    recuLe: horodatageServeur,
    statut: 'envoyee',
  });

  return { clientMutationId, status: 200, intervention: populate(iv) };
}

server.post('/sync', (req, res) => {
  const mutations = Array.isArray(req.body?.mutations) ? req.body.mutations : [];
  if (mutations.length === 0) return res.json({ results: [] });
  const results = mutations.map((m) => traiterMutation(m, req.technicienId));
  return res.json({ results });
});

server.use(router);

server.listen(PORT, HOST, () => {
  console.log(`API Thermia Terrain : http://127.0.0.1:${PORT} (écoute ${HOST})`);
  for (const interfaces of Object.values(require('os').networkInterfaces())) {
    for (const net of interfaces || []) {
      if (net.family === 'IPv4' && !net.internal) {
        console.log(`  -> aussi joignable sur http://${net.address}:${PORT} (adresse réseau local)`);
      }
    }
  }
  console.log('Comptes de démonstration : T-018 / 1842 · T-027 / 2718 · T-004 / 4004');
  console.log('Données réinitialisées à chaque démarrage (dates relatives à aujourd’hui).');
});

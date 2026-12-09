/**
 * Génère une signature de démonstration (PNG) pour le jeu de données factice.
 * Utilisé une seule fois : le serveur lit api/seed/signature-demo.png au démarrage.
 */
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const LARGEUR = 360;
const HAUTEUR = 120;
const pixels = Buffer.alloc(LARGEUR * HAUTEUR * 4, 255);

function point(x, y, couleur) {
  if (x < 0 || y < 0 || x >= LARGEUR || y >= HAUTEUR) return;
  const i = (y * LARGEUR + x) * 4;
  pixels[i] = couleur[0];
  pixels[i + 1] = couleur[1];
  pixels[i + 2] = couleur[2];
  pixels[i + 3] = 255;
}

function trait(x0, y0, x1, y1, couleur, epaisseur = 2) {
  const pas = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
  for (let s = 0; s <= pas; s += 1) {
    const t = s / pas;
    const x = Math.round(x0 + (x1 - x0) * t);
    const y = Math.round(y0 + (y1 - y0) * t);
    for (let dx = -epaisseur; dx <= epaisseur; dx += 1) {
      for (let dy = -epaisseur; dy <= epaisseur; dy += 1) {
        if (dx * dx + dy * dy <= epaisseur * epaisseur) point(x + dx, y + dy, couleur);
      }
    }
  }
}

const encre = [15, 42, 67];

// Tracé manuscrit « D. Moreau » simplifié.
const trace = [
  [30, 82],
  [52, 38],
  [70, 30],
  [82, 46],
  [76, 72],
  [52, 88],
  [40, 84],
  [70, 80],
  [98, 62],
  [108, 40],
  [112, 62],
  [116, 78],
  [96, 84],
  [130, 44],
  [148, 38],
  [150, 62],
  [146, 82],
  [162, 52],
  [176, 46],
  [180, 70],
  [176, 84],
  [194, 58],
  [206, 54],
  [204, 80],
  [222, 60],
  [236, 50],
  [230, 80],
  [246, 84],
  [262, 62],
  [278, 44],
  [286, 52],
  [282, 76],
  [300, 60],
  [320, 48],
];
for (let i = 1; i < trace.length; i += 1) {
  trait(trace[i - 1][0], trace[i - 1][1], trace[i][0], trace[i][1], encre, 2);
}
trait(40, 96, 300, 94, encre, 1);

// Encodage PNG minimal (RGBA, filtre 0).
const tableCrc = (() => {
  const table = new Int32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c;
  }
  return table;
})();

function crc32(buffer) {
  let crc = -1;
  for (let i = 0; i < buffer.length; i += 1) crc = (crc >>> 8) ^ tableCrc[(crc ^ buffer[i]) & 0xff];
  return (crc ^ -1) >>> 0;
}

function chunk(type, data) {
  const longueur = Buffer.alloc(4);
  longueur.writeUInt32BE(data.length, 0);
  const corps = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(corps), 0);
  return Buffer.concat([longueur, corps, crc]);
}

const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(LARGEUR, 0);
ihdr.writeUInt32BE(HAUTEUR, 4);
ihdr[8] = 8; // bits par canal
ihdr[9] = 6; // RGBA
ihdr[10] = 0;
ihdr[11] = 0;
ihdr[12] = 0;

const lignes = Buffer.alloc((LARGEUR * 4 + 1) * HAUTEUR);
for (let y = 0; y < HAUTEUR; y += 1) {
  const offset = y * (LARGEUR * 4 + 1);
  lignes[offset] = 0;
  pixels.copy(lignes, offset + 1, y * LARGEUR * 4, (y + 1) * LARGEUR * 4);
}

const png = Buffer.concat([
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  chunk('IHDR', ihdr),
  chunk('IDAT', zlib.deflateSync(lignes, { level: 9 })),
  chunk('IEND', Buffer.alloc(0)),
]);

const destination = path.join(__dirname, '..', 'seed', 'signature-demo.png');
fs.mkdirSync(path.dirname(destination), { recursive: true });
fs.writeFileSync(destination, png);
console.log(`Signature générée : ${destination} (${png.length} octets)`);

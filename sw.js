// Rend l'application disponible sans réseau.
// À CHAQUE MISE À JOUR : changer VERSION (et ajouter les nouveaux fichiers à la liste).
// Ce fichier ne touche jamais au carnet : les prises et photos sont dans IndexedDB, pas ici.
const VERSION = '11.0.0';
const PREFIXE = 'carnet-de-peche-';
const CACHE = PREFIXE + VERSION;
const FICHIERS = [
  './', 'index.html', 'style.css', 'naturaliste.css', 'manifest.webmanifest',
  'js/app.js', 'js/base.js', 'js/dessins.js', 'js/dessins-aide.js', 'js/donnees.js', 'js/especes.js', 'js/planches.js', 'js/outils.js', 'js/sauvegarde.js',
  'js/conseils.js', 'js/jeu.js', 'js/fetes.js', 'js/page-gants.js', 'js/dessins-coin.js', 'js/page-coin.js', 'js/stats.js', 'js/page-bonus.js', 'js/dessins-jeu.js', 'js/page-jeu.js', 'js/page-aide.js', 'js/page-journal.js', 'js/page-poissons.js', 'js/page-prise.js', 'js/page-reglages.js', 'js/meteo.js', 'js/page-meteo.js', 'js/postes.js', 'js/guide71.js', 'js/ou-aller.js', 'js/dessins-postes.js', 'js/page-ou-aller.js', 'js/image-partage.js', 'js/page-partage.js', 'js/calendrier.js', 'js/dates/2027.js', 'js/page-calendrier.js',
  'polices/garamond.woff2', 'polices/garamond-italique.woff2', 'polices/source-sans.woff2', 'planches/brochet.webp', 'planches/perche.webp', 'planches/sandre.webp', 'planches/silure.webp', 'planches/black-bass.webp', 'planches/carpe.webp', 'planches/tanche.webp', 'planches/gardon.webp', 'planches/rotengle.webp', 'planches/breme.webp', 'planches/ablette.webp', 'planches/goujon.webp', 'planches/chevesne.webp', 'planches/barbeau.webp', 'planches/truite.webp', 'planches/poisson-chat.webp',
  'textures/papier.webp', 'textures/encre.webp',
  'icones/icone-180.png', 'icones/icone-192.png', 'icones/icone-512.png', 'icones/icone-masque-512.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FICHIERS.map((f) => new Request(f, { cache: 'reload' })))));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((l) => Promise.all(l.filter((n) => n.startsWith(PREFIXE) && n !== CACHE).map((n) => caches.delete(n)))).then(() => self.clients.claim()));
});
self.addEventListener('message', (e) => { if (e.data === 'installer') self.skipWaiting(); });
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async (c) => {
    const trouve = await c.match(e.request, { ignoreSearch: true }) || (e.request.mode === 'navigate' && await c.match('index.html'));
    return trouve || fetch(e.request);
  }));
});

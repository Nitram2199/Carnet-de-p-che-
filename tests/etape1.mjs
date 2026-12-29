// Vérifie l'étape 1 sur un écran de téléphone. Deux parties indépendantes, à lancer en même temps :
// node tests/etape1.mjs carnet [dossier-captures] & node tests/etape1.mjs import [dossier-captures]
import { createRequire } from 'module';
import { createServer } from 'http';
import { readFile, readdir, mkdtemp, writeFile } from 'fs/promises';
import { tmpdir } from 'os';
import assert from 'assert/strict';
let chromium; try { ({ chromium } = createRequire('/')('playwright')); } catch { ({ chromium } = createRequire(import.meta.url)('playwright')); }
const racine = new URL('..', import.meta.url).pathname;
const partie = process.argv[2]; const captures = process.argv[3];
assert.ok(['carnet', 'import'].includes(partie), 'préciser : carnet ou import');
const types = { html: 'text/html', js: 'text/javascript', css: 'text/css', png: 'image/png', woff2: 'font/woff2', webmanifest: 'application/manifest+json' };
let versionSW = null; // simule une mise à jour
const serveur = createServer(async (q, r) => {
  let f = new URL(q.url, 'http://x').pathname.replace('/carnet/', '') || 'index.html';
  try { let d = await readFile(racine + f); if (f === 'sw.js' && versionSW) d = String(d).replace(/VERSION = '[^']+'/, `VERSION = '${versionSW}'`); r.writeHead(200, { 'content-type': types[f.split('.').pop()] || 'text/plain' }); r.end(d); } catch { r.writeHead(404); r.end(); }
});
const ecouter = (p) => new Promise((ok) => serveur.listen(p, ok));
await ecouter(0); const port = serveur.address().port; const URL0 = `http://localhost:${port}/carnet/`;
const erreurs = [];
const ouvrir = async (dossier, largeur = 390, hauteur = 844) => {
  const c = await chromium.launchPersistentContext(dossier, { viewport: { width: largeur, height: hauteur }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, locale: 'fr-FR', timezoneId: 'Europe/Paris', acceptDownloads: true });
  await c.clock.setFixedTime(new Date('2026-12-30T10:15:00+01:00'));
  const p = c.pages()[0]; p.setDefaultTimeout(6000);
  p.on('pageerror', (e) => erreurs.push(e.message)); p.on('console', (m) => m.type() === 'error' && erreurs.push(m.text()));
  await p.goto(URL0); await p.waitForSelector('h1'); return [c, p];
};
const photo = async (p, n, full = false) => {
  await p.waitForTimeout(450);
  const debord = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); assert.ok(debord <= 0, `débordement ${n} : ${debord}`);
  if (captures) await p.screenshot({ path: `${captures}/${n}.png`, fullPage: full });
};
const bouton = (p, t) => p.getByRole('button', { name: t });
const ok = (t) => console.log('✓', t);

if (partie === 'carnet') {
// Tous les fichiers sont prévus hors ligne
const sw = await readFile(racine + 'sw.js', 'utf8');
for (const d of ['js', 'polices', 'icones']) for (const f of await readdir(racine + d)) if (!f.endsWith('.txt')) assert.ok(sw.includes(`'${d}/${f}'`), `absent du service worker : ${f}`);
ok('liste hors ligne complète');

const tel = await mkdtemp(tmpdir() + '/tel-');
let [c, p] = await ouvrir(tel);
await p.evaluate(() => navigator.serviceWorker.ready);
assert.match(await p.locator('.compteur').innerText(), /0 \/ 16/); assert.equal(await p.locator('.tuile .gris').count(), 16);
await photo(p, '01-encyclopedie');
await p.goto(URL0 + '#/poisson/poisson-chat'); await p.getByText('À ne pas relâcher', { exact: true }).waitFor(); await photo(p, '02-fiche', true);

// Sortie du jour créée à la main
await p.goto(URL0 + '#/nouvelle-sortie'); await p.fill('[name=lieu]', 'Lac du test'); for (const n of ['Ana', 'Léo']) { await p.fill('#nouveau', n); await p.locator('#ajouter').click(); }
await bouton(p, 'Enregistrer').click(); await p.waitForURL(/#\/sortie\/[\w-]+$/); const idSortie = p.url().split('/').pop(); ok('sortie du jour créée');

// Prise rapide : trois touches
await p.goto(URL0 + '#/poissons'); await p.getByText('J’ai une prise !').click(); await p.waitForSelector('[data-espece=gardon]'); await photo(p, '03-choix-espece');
await p.locator('[data-espece=gardon]').click(); await photo(p, '04-formulaire');
await bouton(p, 'Enregistrer').click(); await p.getByText('Nouvelle espèce : Gardon').waitFor(); await p.waitForTimeout(1700); await photo(p, '05-fete'); await bouton(p, 'Super').click();
await p.waitForURL(new RegExp(idSortie)); assert.equal(await p.locator('.ligne').count(), 1); ok('prise rapide en 3 touches, rangée dans la sortie du jour');

// Prise complète avec photo
const image = tel + '-photo.png';
await writeFile(image, Buffer.from((await p.evaluate(() => { const x = document.createElement('canvas'); x.width = 3000; x.height = 2000; const g = x.getContext('2d'); g.fillStyle = '#4a9'; g.fillRect(0, 0, 3000, 2000); g.fillStyle = '#fc5'; g.fillRect(900, 600, 1200, 800); return x.toDataURL('image/png').split(',')[1]; })), 'base64'));
const mal = '<img src=x onerror=alert(1)>';
await p.getByText('J’ai une prise !').click(); await p.locator('[data-espece=brochet]').click();
await p.fill('[name=taille]', '45,5'); await p.getByText('Sous la taille minimale').waitFor(); await p.fill('[name=taille]', 'abc'); await bouton(p, 'Enregistrer').click(); await p.getByText('Vérifie la taille').waitFor(); await p.fill('[name=taille]', '62,5');
await p.fill('[name=poids]', '1,8'); await p.getByText('Relâché', { exact: true }).click(); await p.locator('[data-pour=pecheur]').getByText('Léo').click(); await p.locator('[data-pour=appat]').getByText('Cuillère').click();
await p.fill('[name=note]', mal); await p.setInputFiles('input[type=file]', image); await p.waitForSelector('.apercu'); await photo(p, '06-formulaire-complet', true);
await bouton(p, 'Enregistrer').click(); await bouton(p, 'Super').click(); await p.waitForURL(new RegExp(idSortie));
await p.locator('.ligne', { hasText: 'Brochet' }).click(); await p.waitForSelector('.grande-photo');
assert.equal(await p.locator('.grande-photo').evaluate(async (i) => { await i.decode(); return i.naturalWidth; }), 1280); assert.equal(await p.locator('dd', { hasText: mal }).count(), 1); await photo(p, '07-prise', true); ok('prise complète, photo réduite à 1280 px, texte protégé');

// Espèce inconnue puis corrigée
await p.getByText('J’ai une prise !').click(); await p.locator('[data-espece=inconnue]').click(); await p.fill('[name=taille]', '20'); await bouton(p, 'Enregistrer').click(); await bouton(p, 'Super').click(); await p.waitForTimeout(300);
await p.goto(URL0 + '#/journal'); await p.getByText('À identifier').waitFor(); await photo(p, '08-journal'); await p.locator('.ligne').first().click(); await p.getByText('Trouver l’espèce').click(); await p.locator('#changer').click(); await p.locator('[data-espece=perche]').click(); await bouton(p, 'Enregistrer').click(); await p.getByText('Nouvelle espèce : Perche').waitFor(); await bouton(p, 'Super').click(); await p.waitForURL(/#\/prise\/[\w-]+$/); ok('espèce inconnue corrigée ensuite');

// Règles modifiables
await p.goto(URL0 + '#/regles/perche'); await p.fill('[name=tailleMin]', '15'); await bouton(p, 'Enregistrer').click(); await p.getByText('15 cm').waitFor(); ok('règles modifiables');

// Sorties : bredouille, modification, résumé
await p.goto(URL0 + '#/nouvelle-sortie'); await p.fill('[name=lieu]', 'Étang du test'); await p.fill('[name=date]', '2026-12-28'); await p.getByText('Gel', { exact: true }).click(); await p.fill('#nouveau', 'Zoé'); await p.fill('[name=temperature]', '-2'); await photo(p, '09-nouvelle-sortie', true); await bouton(p, 'Enregistrer').click(); await p.getByText('Zoé').waitFor(); await p.getByText('Terminer la sortie').click(); await p.getByText('Zéro prise').waitFor(); ok('sortie bredouille');
await p.goto(URL0 + '#/sortie/' + idSortie); await p.getByText('Terminer la sortie').click(); await p.getByText('Plus gros : Brochet').waitFor(); await photo(p, '10-resume', true); ok('résumé de sortie');

// Brouillon repris après fermeture brutale
await p.goto(URL0 + '#/nouvelle-prise'); await p.locator('[data-espece=carpe]').click(); await p.fill('[name=taille]', '51'); await c.close();
[c, p] = await ouvrir(tel); await p.getByText('Tu avais une prise en cours').waitFor(); await bouton(p, 'Oui, terminer').click(); await p.waitForSelector('[name=taille]'); assert.equal(await p.inputValue('[name=taille]'), '51'); await p.locator('#annuler').click(); await p.waitForURL(/#\/poissons/); ok('brouillon repris');
assert.match(await p.locator('.compteur').innerText(), /3 \/ 16/); ok('données présentes après fermeture et réouverture'); await photo(p, '11-decouvertes');

// Export
await p.goto(URL0 + '#/reglages'); await photo(p, '12-reglages', true); const dl = p.waitForEvent('download'); await bouton(p, 'Créer une sauvegarde').click(); await bouton(p, 'Enregistrer le fichier').click(); const fichier = tel + '.json'; await (await dl).saveAs(fichier); await p.waitForTimeout(500);
const s = JSON.parse(await readFile(fichier, 'utf8')); assert.equal(s.prises.length, 3); assert.equal(s.photos.length, 1); ok('export');

// Hors ligne, serveur éteint et application relancée
await c.close(); serveur.closeAllConnections(); await new Promise((r) => serveur.close(r));
[c, p] = await ouvrir(tel); assert.match(await p.locator('.compteur').innerText(), /3 \/ 16/); assert.ok(await p.evaluate(() => document.fonts.ready.then(() => document.fonts.check('600 20px Fredoka'))));
await p.getByText('J’ai une prise !').click(); await p.locator('[data-espece=tanche]').click(); await bouton(p, 'Enregistrer').click(); await bouton(p, 'Super').click(); await p.waitForURL(/#\/(sortie|prise)\/[\w-]+$/); await p.goto(URL0 + '#/poissons'); await p.getByText('4 / 16').waitFor(); ok('ouverture et prise sans réseau');
await c.close(); await ecouter(port); erreurs.splice(0, erreurs.length, ...erreurs.filter((e) => !/ERR_CONNECTION_REFUSED|Hors ligne|Failed to load|fetching the script/.test(e)));

// Mise à jour : les données restent
versionSW = '9.9.9'; [c, p] = await ouvrir(tel); await p.locator('#mise-a-jour button').click(); await p.waitForFunction(async () => { const k = await caches.keys(); return k.length === 1 && k[0].endsWith('9.9.9'); }); await p.waitForSelector('.compteur'); await p.getByText('4 / 16').waitFor(); ok('mise à jour sans perte'); await c.close();

} else {
// Sauvegarde fabriquée -> premier téléphone -> export -> second téléphone (petit écran)
const prise = (id, especeId, plus = {}) => ({ id, especeId, creeLe: 5, modifieLe: 5, date: '2026-12-30T09:00:00.000Z', tailleCm: 30, poidsG: null, appat: 'Ver', pecheur: 'Léo', devenir: 'relache', note: '', sortieId: 'sortie-initiale', photoId: null, ...plus });
const sortie = (id, lieu, date) => ({ id, lieu, date, participants: ['Ana', 'Léo'], meteo: { ciel: ['Gel'], temperature: '-2', texte: '' }, note: '', terminee: true, creeLe: 5, modifieLe: 5 });
const jpeg = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='.split(',')[1];
const source = { application: 'carnet-de-peche', format: 1, prises: [prise('a', 'brochet', { photoId: 'ph' }), prise('b', 'gardon'), prise('c', 'perche')], sorties: [sortie('s2', 'Étang du test', '2026-12-28'), sortie('sortie-initiale', 'Lac du test', '2026-12-30')], especes: [{ id: 'perche', tailleMin: 15, regles: 'x', desequilibre: 'non', modifieLe: 5 }], photos: [{ id: 'ph', type: 'image/png', donnees: jpeg }] };
const origine = tmpdir() + `/origine-${process.pid}.json`; const fichier = tmpdir() + `/export-${process.pid}.json`; await writeFile(origine, JSON.stringify(source));
{ const [c1, p1] = await ouvrir(await mkdtemp(tmpdir() + '/tel1-')); await p1.goto(URL0 + '#/reglages'); await p1.setInputFiles('#importer', origine); await bouton(p1, 'Restaurer').click(); await p1.getByText(/3 prises, 2 sorties et 1 photo/).waitFor(); await bouton(p1, 'D’accord').click();
  const dl = p1.waitForEvent('download'); await bouton(p1, 'Créer une sauvegarde').click(); await bouton(p1, 'Enregistrer le fichier').click(); await (await dl).saveAs(fichier); await c1.close();
  const { creeLe, ...rendu } = JSON.parse(await readFile(fichier, 'utf8')); assert.deepEqual(rendu, source); ok('export identique à ce qui a été importé, photo comprise'); }
const [c2, q] = await ouvrir(await mkdtemp(tmpdir() + '/tel2-'), 320, 568); const tel = await mkdtemp(tmpdir() + '/fichiers-');
const importer = async (f) => { await q.goto(URL0 + '#/reglages'); await q.setInputFiles('#importer', f); };
await writeFile(tel + '-faux.json', '{"a":1}'); await importer(tel + '-faux.json'); await q.getByText('n’est pas une sauvegarde').waitFor(); await bouton(q, 'D’accord').click();
await importer(fichier); await bouton(q, 'Restaurer').click(); await q.getByText(/3 prises, 2 sorties et 1 photo/).waitFor(); await bouton(q, 'D’accord').click(); await q.waitForTimeout(300);
await importer(fichier); await bouton(q, 'Restaurer').click(); await q.getByText(/0 prise, 0 sortie et 0 photo/).waitFor(); await bouton(q, 'D’accord').click();
await q.goto(URL0 + '#/poissons'); await q.getByText('3 / 16').waitFor(); await photo(q, '13-petit-ecran');
await q.goto(URL0 + '#/journal'); await q.locator('.sortie', { hasText: 'Lac du test' }).click(); await q.waitForURL(/sortie-initiale/); await q.getByText('Résumé').waitFor(); await photo(q, '14-petit-sortie'); await q.locator('.ligne', { hasText: 'Brochet' }).click(); await q.waitForSelector('.grande-photo'); await q.goto(URL0 + '#/nouvelle-prise'); await q.waitForSelector('[data-espece=truite]'); await photo(q, '15-petit-choix'); await q.locator('[data-espece=truite]').click(); await photo(q, '16-petit-formulaire', true); await q.goto(URL0 + '#/nouvelle-sortie'); await q.waitForSelector('[name=lieu]'); await photo(q, '17-petit-nouvelle'); ok('import, sans doublon, écran 320 px');
await c2.close();
}
serveur.closeAllConnections(); serveur.close();
assert.deepEqual(erreurs, []); ok('aucune erreur JavaScript'); console.log(`\nÉtape 1, partie ${partie} : tout est bon.`);
process.exit(0);

// Vérifie le décor de fêtes. Deux parties indépendantes, à lancer en même temps :
// node tests/fetes.mjs decor [dossier-captures] & node tests/fetes.mjs maj [dossier-captures]
import { mkdtemp } from 'fs/promises';
import { execSync } from 'child_process';
import { tmpdir } from 'os';
import assert from 'assert/strict';
import { partie, racine, site, serveur, URL0, erreurs, ouvrir, photo, bouton, ok } from './commun.mjs';
import { jourDeFete } from '../js/fetes.js';
assert.ok(['decor', 'maj'].includes(partie), 'préciser : decor ou maj');
const aller = async (p, h, titre) => { await p.goto(URL0 + h); await p.getByRole('heading', { level: 1, name: titre }).waitFor(); };
const visible = (p) => p.evaluate(() => [document.body.classList.contains('noel'), !!document.querySelector('#logo .bonnet'), ['neige', 'guirlande', 'branche', 'paysage'].every((i) => document.getElementById(i).children.length > 0)]);
const OUI = [true, true, true]; const NON = [false, false, false];
const prise = async (p, espece) => { await aller(p, '#/nouvelle-prise', 'J’ai une prise'); await p.locator(`[data-espece=${espece}]`).click(); await bouton(p, 'Enregistrer').click(); await p.locator('dialog .mot').waitFor(); };

if (partie === 'decor') {
  assert.deepEqual(['2026-11-30', '2026-12-01', '2026-12-31', '2027-01-01', '2027-01-06', '2027-01-07', '2026-07-01'].map(jourDeFete), [false, true, true, true, true, false, false]); ok('dates : du 1er décembre au 6 janvier');
  const tel = await mkdtemp(tmpdir() + '/tel-'); let [c, p] = await ouvrir(tel); await p.evaluate(() => navigator.serviceWorker.ready);
  assert.deepEqual(await visible(p), OUI); await p.getByText('Joyeuses fêtes').waitFor(); await photo(p, '80-accueil'); await photo(p, '81-accueil-entier', true);
  // Le décor ne passe jamais devant les pages ni les boutons
  assert.deepEqual(await p.evaluate(() => { const r = []; for (let x = 15; x < innerWidth; x += 25) for (let y = 40; y < innerHeight; y += 20) if (document.elementFromPoint(x, y)?.closest('#neige')) r.push([x, y]); return r; }), []);
  assert.ok(await p.evaluate(() => { const z = (e) => getComputedStyle(e).zIndex; const n = document.getElementById('neige'); return z(n) === 'auto' && !!(n.compareDocumentPosition(document.getElementById('page')) & Node.DOCUMENT_POSITION_FOLLOWING); }), 'neige devant la page'); ok('décor présent, derrière les pages');
  await prise(p, 'carpe'); assert.equal(await p.locator('.festive .bonnet').count(), 1); await p.waitForTimeout(900); await photo(p, '82-capture'); await bouton(p, 'Super').click(); await p.waitForURL(/#\/(journal|prise|sortie|poisson)/); ok('capture de fête');
  await aller(p, '#/reglages', 'Mes réglages'); await photo(p, '83-reglages', true); await p.locator('#fetes').uncheck(); await p.waitForFunction(() => !document.body.classList.contains('noel')); assert.deepEqual(await visible(p), NON); await p.waitForTimeout(300); await c.close();
  [c, p] = await ouvrir(tel); assert.deepEqual(await visible(p), NON); assert.equal(await p.getByText('Joyeuses').count(), 0); await prise(p, 'gardon'); assert.equal(await p.locator('.festive, .bonnet').count(), 0); await bouton(p, 'Super').click(); await p.waitForURL(/#\/(journal|prise|sortie|poisson)/); await aller(p, '#/reglages', 'Mes réglages'); await p.locator('#fetes').check(); await p.waitForFunction(() => document.body.classList.contains('noel')); assert.deepEqual(await visible(p), OUI); ok('réglage conservé après réouverture');
  await aller(p, '#/poissons', 'poissons'); await p.clock.setFixedTime(new Date('2027-01-03T10:00:00+01:00')); await p.reload(); await p.getByText('Bonne année').waitFor(); await p.clock.setFixedTime(new Date('2027-01-07T10:00:00+01:00')); await p.reload(); await p.waitForSelector('.compteur'); assert.deepEqual(await visible(p), NON); await p.clock.setFixedTime(new Date('2027-12-01T10:00:00+01:00')); await p.reload(); await p.getByText('Joyeuses fêtes').waitFor(); ok('bonne année, disparition le 7 janvier, retour en décembre');
  await p.emulateMedia({ reducedMotion: 'reduce' }); await p.reload(); await p.waitForSelector('.compteur'); assert.equal(await p.evaluate(() => getComputedStyle(document.querySelector('#neige i')).display), 'none'); ok('animations réduites respectées'); await c.close();
} else {
  const vieux = (await mkdtemp(tmpdir() + '/v401-')) + '/'; execSync(`git -C '${racine}' archive 5204397 | tar -x -C '${vieux}'`); site.dossier = vieux;
  const tel = await mkdtemp(tmpdir() + '/tel-'); let [c, p] = await ouvrir(tel, 320, 568); await p.evaluate(() => navigator.serviceWorker.ready); await p.reload(); await p.waitForSelector('.compteur');
  await p.goto(URL0 + '#/nouvelle-sortie'); await p.fill('[name=lieu]', 'Lac du test'); await bouton(p, 'Enregistrer').click(); await p.waitForURL(/#\/sortie\/[\w-]+$/); await prise(p, 'perche'); await bouton(p, 'Super').click(); await p.waitForURL(/#\/sortie\/[\w-]+$/); await p.goto(URL0 + '#/nouveau-coin'); await p.fill('[name=nom]', 'Ponton'); await bouton(p, 'Enregistrer').click(); await p.getByRole('heading', { level: 1, name: 'Ponton' }).waitFor(); await p.waitForTimeout(300); await c.close();
  site.dossier = racine; [c, p] = await ouvrir(tel, 320, 568); await p.locator('#mise-a-jour button').click(); await p.waitForFunction(async () => { const k = await caches.keys(); return k.length === 1 && !k[0].endsWith('4.0.1'); }); await p.waitForFunction(() => document.body.classList.contains('noel')); await p.waitForTimeout(600); await p.getByText('1 / 16').waitFor(); await photo(p, '84-petit'); await aller(p, '#/reglages', 'Mes réglages'); await p.getByText('1 prise, 1 sortie').waitFor(); await aller(p, '#/coins', 'Mes coins'); await p.getByText('Ponton').waitFor(); await aller(p, '#/tampons', 'Mes tampons'); await p.locator('.gagne', { hasText: 'Pêche de fête' }).waitFor(); await photo(p, '85-petit', true); ok('mise à jour depuis la version 4.0.1 sans perte');
  await c.close(); serveur.closeAllConnections(); await new Promise((r) => serveur.close(r)); [c, p] = await ouvrir(tel, 320, 568); erreurs.length = 0; assert.deepEqual(await visible(p), OUI); await aller(p, '#/journal', 'Mon journal'); await p.getByText('Lac du test').waitFor(); await photo(p, '86-petit', true); ok('décor et carnet sans réseau'); await c.close();
}
serveur.closeAllConnections(); serveur.close();
assert.deepEqual(erreurs, []); ok('aucune erreur JavaScript'); console.log(`\nDécor de fêtes, partie ${partie} : tout est bon.`);
process.exit(0);

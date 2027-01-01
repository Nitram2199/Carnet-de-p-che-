// Vérifie le style naturaliste : planches, crédits, photo collée, hors ligne, petit écran.
// node tests/naturaliste.mjs pages [dossier-captures]
import { mkdtemp, readFile, readdir } from 'fs/promises';
import { tmpdir } from 'os';
import assert from 'assert/strict';
import { racine, serveur, URL0, erreurs, ouvrir, photo, ok } from './commun.mjs';
import { ESPECES } from '../js/especes.js';
import { PLANCHES } from '../js/planches.js';
const sw = await readFile(racine + 'sw.js', 'utf8');
for (const e of ESPECES) { const p = PLANCHES[e.id]; for (const k of ['auteur', 'annee', 'ouvrage', 'licence', 'legende', 'source']) assert.ok(p[k], `${e.id} : ${k}`); assert.match(p.source, /^https:\/\/archive\.org\/details\//); assert.ok(sw.includes(`'planches/${e.id}.webp'`)); }
assert.equal((await readdir(racine + 'planches')).length, ESPECES.length);
ok('16 planches, chacune avec source, auteur, légende et licence');
const tel = await mkdtemp(tmpdir() + '/tel-'); let [c, p] = await ouvrir(tel, 320, 568);
await p.evaluate(() => navigator.serviceWorker.ready); await p.reload(); await p.waitForSelector('.tuile'); await c.close();
serveur.closeAllConnections(); await new Promise((r) => serveur.close(r)); [c, p] = await ouvrir(tel, 320, 568); erreurs.length = 0; // plus de réseau
const chargees = () => p.waitForFunction(() => [...document.querySelectorAll('.planche')].every((i) => i.complete && i.naturalWidth > 100));
await chargees(); assert.equal(await p.locator('.tuile .planche.gris').count(), 16); await photo(p, 'c1-vide-petit', true);
assert.ok(await p.evaluate(async () => { await document.fonts.ready; return ['Garamond', 'Source Sans'].every((f) => document.fonts.check(`16px "${f}"`) && [...document.fonts].some((x) => x.family.includes(f) && x.status === 'loaded')); }));
await p.evaluate(async () => { const b = await import('./js/base.js'); const v = document.createElement('canvas'); v.width = 400; v.height = 300; v.getContext('2d').fillRect(0, 0, 400, 300); const o = await (await new Promise((r) => v.toBlob(r, 'image/jpeg'))).arrayBuffer(); await b.ecrire([['mettre', 'photos', { id: 'f', type: 'image/jpeg', octets: o }], ['mettre', 'prises', { id: 'x', especeId: 'brochet', creeLe: 1, modifieLe: 1, date: '2026-12-20T09:00:00.000Z', tailleCm: 72, poidsG: null, appat: '', pecheur: '', devenir: '', note: '', sortieId: null, photoId: 'f' }]]); });
await p.reload(); await p.waitForSelector('.tuile.trouve'); assert.equal(await p.locator('.planche.gris').count(), 15);
await p.locator('.tuile.trouve').click(); await p.locator('.revele').waitFor(); await p.locator('.collee img').waitFor(); await p.waitForTimeout(2500); await chargees(); await photo(p, 'c2-brochet-petit', true); ok('hors ligne : silhouettes, planche révélée, photo collée, polices');
await p.locator('.credit a').click(); await p.getByRole('heading', { level: 1, name: 'Crédits' }).waitFor(); assert.equal(await p.locator('.credits li').count(), 16); await photo(p, 'c3-credits-petit', true); await p.emulateMedia({ reducedMotion: 'reduce' });
for (const e of ESPECES) { await p.goto(`${URL0}#/poisson/${e.id}`); await p.getByRole('heading', { level: 1, name: e.nom }).waitFor(); await chargees(); assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), e.id); } ok('crédits et 16 fiches sur petit écran');
for (const r of ['journal', 'aide', 'noeuds', 'montages', 'relacher', 'mord-pas', 'checklist', 'stats', 'coins', 'photos', 'tampons', 'competences', 'boite', 'musee', 'reglages', 'nouvelle-prise', 'nouvelle-sortie', 'gants']) { await p.goto(`${URL0}#/${r}`); await p.waitForFunction((x) => document.querySelector('#page h1') && location.hash === '#/' + x, r); await p.waitForTimeout(150); assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), r); } ok('les autres pages tiennent sur petit écran'); await c.close();
assert.deepEqual(erreurs, []); ok('aucune erreur JavaScript'); console.log('\nStyle naturaliste : tout est bon.'); process.exit(0);

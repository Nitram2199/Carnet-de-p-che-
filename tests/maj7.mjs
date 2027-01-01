// Mise à jour depuis la 6.0.0 (maj) ou la 7.0.0 (maj8) : chaque enregistrement et chaque photo doivent rester identiques, puis tout marcher hors ligne.
// node tests/maj7.mjs maj [dossier-captures]
import { mkdtemp } from 'fs/promises';
import { execSync } from 'child_process';
import { tmpdir } from 'os';
import assert from 'assert/strict';
import { racine, serveur, site, URL0, erreurs, ouvrir, photo, ok } from './commun.mjs';
site.dossier = (await mkdtemp(tmpdir() + '/v6-')) + '/'; execSync(`git -C '${racine}' archive ${{ maj8: '0506d1e', maj9: '4fa9160', maj10: '2a477ea', maj11: '18207a9' }[process.argv[2]] || '3c67bbf'} | tar -x -C '${site.dossier}'`);
const tel = await mkdtemp(tmpdir() + '/tel-'); let [c, p] = await ouvrir(tel);
await p.evaluate(() => navigator.serviceWorker.ready); await p.reload(); await p.waitForSelector('.tuile');
const tout = () => p.evaluate(async () => { const db = await new Promise((r, k) => { const o = indexedDB.open('carnet-de-peche'); o.onsuccess = () => r(o.result); o.onerror = k; }); const s = { version: db.version }; for (const n of [...db.objectStoreNames]) { const t = db.transaction(n).objectStore(n); const lu = (q) => new Promise((r) => { q.onsuccess = () => r(q.result); }); s[n] = [await lu(t.getAllKeys()), (await lu(t.getAll())).map((x) => JSON.stringify(x, (_, v) => (v instanceof ArrayBuffer ? [...new Uint8Array(v)].join() : v)))]; } db.close(); return s; });
await p.evaluate(async () => {
  const b = await import('./js/base.js'); const v = document.createElement('canvas'); v.width = 90; v.height = 60; v.getContext('2d').fillRect(0, 0, 50, 50);
  const o = await (await new Promise((r) => v.toBlob(r, 'image/jpeg'))).arrayBuffer(); const t = { creeLe: 1, modifieLe: 1 };
  const prise = (id, especeId, x) => ['mettre', 'prises', { id, especeId, ...t, date: '2026-12-20T09:00:00.000Z', tailleCm: 41, poidsG: 900, appat: 'Ver', pecheur: 'Ana', devenir: 'relache', note: 'Belle', sortieId: 's', photoId: null, ...x }];
  await b.ecrire([['mettre', 'photos', { id: 'f', type: 'image/jpeg', octets: o }], prise('a', 'carpe', { photoId: 'f' }), prise('b', 'inconnue'), prise('c', 'inconnue', { aCompleter: true }),
    ['mettre', 'sorties', { id: 's', ...t, date: '2026-12-20', lieu: 'Étang', participants: ['Ana'], terminee: true, meteo: '', note: '' }], ['mettre', 'especes', { id: 'carpe', tailleMin: 35, note: 'Propriétaire' }],
    ['mettre', 'lieux', { id: 'l', ...t, nom: 'Ponton', note: '', gps: null }], ['mettre', 'touches', { id: 't', ...t, type: 'touche', date: '2026-12-20T09:10:00.000Z', sortieId: 's' }], ['mettre', 'materiel', { id: 'm', ...t, nom: 'Canne', liste: 'materiel' }]]);
});
await p.reload(); await p.getByText('1 / 16').waitFor(); const avant = await tout(); assert.equal(avant.prises[0].length, 3); await c.close();
site.dossier = racine; [c, p] = await ouvrir(tel); await p.locator('#mise-a-jour button').click();
await p.waitForFunction(async () => { const k = await caches.keys(); return k.length === 1 && k[0].endsWith('11.0.0'); }); await p.locator('.tuile.trouve .planche').waitFor(); await p.getByText('1 / 16').waitFor();
{ const { version, meteo, ...reste } = await tout(); const { version: v0, meteo: _, ...anciens } = avant; assert.deepEqual([v0, version, meteo[0]], [['maj9', 'maj10', 'maj11'].includes(process.argv[2]) ? 5 : 4, 5, []]); assert.deepEqual(reste, anciens); } ok('mise à jour de la base : données et photo identiques, octet par octet'); await c.close();
serveur.closeAllConnections(); await new Promise((r) => serveur.close(r)); [c, p] = await ouvrir(tel); erreurs.length = 0;
await p.goto(`${URL0}#/poisson/carpe`); await p.locator('.collee img').waitFor(); await p.getByText('35 cm').first().waitFor(); await p.waitForTimeout(2300); await photo(p, 'd1-apres-maj');
await p.goto(`${URL0}#/journal`); await p.getByText('Étang').first().waitFor(); assert.deepEqual(await tout().then((x) => [x.prises, x.photos]), [avant.prises, avant.photos]); await c.close();
assert.deepEqual(erreurs, []); ok('tout s’ouvre sans réseau après la mise à jour'); process.exit(0);

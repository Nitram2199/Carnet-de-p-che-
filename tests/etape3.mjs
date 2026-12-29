// Vérifie l'étape 3. Deux parties indépendantes, à lancer en même temps :
// node tests/etape3.mjs jeu [dossier-captures] & node tests/etape3.mjs maj [dossier-captures]
import { mkdtemp } from 'fs/promises';
import { execSync } from 'child_process';
import { tmpdir } from 'os';
import assert from 'assert/strict';
import { partie, racine, site, serveur, URL0, erreurs, ouvrir, photo, bouton, ok } from './commun.mjs';
import { tamponsGagnes, nouveauxTampons, duel, jeuDeMots, scene } from '../js/jeu.js';
import { ESPECES } from '../js/especes.js';
assert.ok(['jeu', 'maj'].includes(partie), 'préciser : jeu ou maj');
const aller = async (p, h, titre) => { await p.goto(URL0 + h); await p.getByRole('heading', { level: 1, name: titre }).waitFor(); };
let minute = 15; // l'horloge du test est figée : on l'avance à chaque prise, comme dans la vraie vie
const prendre = async (p, espece, { taille, pecheur, relache } = {}) => {
  await p.clock.setFixedTime(new Date(`2026-12-30T10:${++minute}:00+01:00`));
  await p.getByRole('link', { name: 'J’ai une prise' }).click(); await p.locator(`[data-espece=${espece}]`).click(); if (taille) await p.fill('[name=taille]', String(taille));
  await p.fill('[name=pecheur]', pecheur || ''); if (relache) await p.getByText('Relâché', { exact: true }).click(); await bouton(p, 'Enregistrer').click(); await p.locator('dialog .mot').waitFor();
};
const fermer = async (p) => { await bouton(p, 'Super').click(); await p.waitForURL(/#\/sortie\/[\w-]+$/); await p.locator('.ligne').first().waitFor(); };

if (partie === 'jeu') {
  // Règles du jeu
  const pr = (x) => ({ especeId: 'gardon', date: '2026-07-01T10:00:00.000Z', creeLe: 1, pecheur: '', sortieId: null, ...x });
  const so = (x) => ({ id: 's', date: '2026-07-01', participants: ['Ana', 'Léo'], terminee: false, ...x });
  const g = (prises, sorties = []) => Object.keys(tamponsGagnes({ prises, sorties })).sort().join();
  assert.equal(g([]), ''); assert.equal(g([], [so({ terminee: true })]), 'bredouille'); assert.equal(g([], [so({ date: '2026-12-30' })]), ''); assert.equal(g([], [so({ date: '2026-12-30', terminee: true })]), 'bredouille,fete,hiver');
  assert.equal(g([pr({ tailleCm: 20 }), pr({ creeLe: 2, tailleCm: 20 })]), 'premiere'); assert.equal(g([pr({ tailleCm: 20 }), pr({ creeLe: 2, tailleCm: 21 })]), 'premiere,record'); assert.equal(g([pr({ tailleCm: 20 }), pr({ creeLe: 2, especeId: 'carpe', tailleCm: 50 })]), 'premiere');
  assert.equal(g(Array.from({ length: 9 }, () => pr())), 'premiere'); assert.equal(g(Array.from({ length: 10 }, () => pr())), 'dix,premiere');
  assert.equal(g(['carpe', 'tanche', 'perche', 'sandre', 'inconnue'].map((e) => pr({ especeId: e }))), 'premiere'); assert.equal(g(['carpe', 'tanche', 'perche', 'sandre', 'gardon'].map((e) => pr({ especeId: e }))), 'especes,premiere');
  assert.deepEqual(nouveauxTampons({ prises: [], sorties: [] }, { prises: [pr({ devenir: 'relache' })], sorties: [] }).map((t) => t.id), ['premiere', 'relache']); ok('règles des 8 tampons');
  let d = duel(so(), [pr({ pecheur: 'ana', tailleCm: 20 }), pr({ pecheur: 'Ana', especeId: 'carpe' }), pr({ pecheur: 'Léo', tailleCm: 30 }), pr({})]);
  assert.deepEqual(d.joueurs.map((j) => [j.nom, j.points]), [['Ana', 2], ['Léo', 1]]); assert.equal(d.vainqueur, 'Ana'); assert.equal(d.sansNom, 1);
  d = duel(so(), [pr({ pecheur: 'Ana' }), pr({ pecheur: 'Léo' })]); assert.equal(d.vainqueur, null); d = duel(so({ participants: ['Ana'] }), [pr({ pecheur: 'Ana' })]); assert.equal(d.vainqueur, null); ok('règles du duel, égalités comprises');
  const mots = [...ESPECES.map((e) => e.id), 'inconnue'].flatMap((e) => [0, 1, 2].map((i) => jeuDeMots(e, i))); assert.equal(new Set(mots).size, 51); assert.ok(ESPECES.every((e) => scene(e.id).taille)); ok('51 jeux de mots, tous différents');

  // Dans l'application
  const tel = await mkdtemp(tmpdir() + '/tel-'); let [c, p] = await ouvrir(tel); await p.evaluate(() => navigator.serviceWorker.ready);
  await aller(p, '#/tampons', 'Mes tampons'); assert.equal(await p.locator('.tampons .gagne').count(), 0);
  await p.goto(URL0 + '#/nouvelle-sortie'); await p.fill('[name=lieu]', 'Lac du test'); await p.fill('#nouveau', 'Ana'); await bouton(p, 'Enregistrer').click(); await p.getByText('Voir le duel').click(); await p.getByText('Il faut être au moins deux').waitFor();
  await p.fill('#prenom', 'Léo'); await bouton(p, 'Ajouter').click(); await p.getByText('Zéro partout').waitFor(); await p.fill('#prenom', 'léo'); await bouton(p, 'Ajouter').click(); await p.getByText('déjà dans le duel').waitFor(); await p.getByRole('link', { name: 'Retour' }).click(); await p.getByText('Pas encore de prise').waitFor();
  await prendre(p, 'truite', { taille: 31, pecheur: 'Ana', relache: true }); await p.getByText('Après la pluie').waitFor(); assert.deepEqual((await p.locator('.gain span').allInnerTexts()).map((t) => t.replace(/\s/g, ' ')), ['Première prise', 'Bon retour !', 'Même pas froid', 'Pêche de fête']); await p.waitForTimeout(1500); await photo(p, '40-truite'); await fermer(p);
  await prendre(p, 'truite', { taille: 35, pecheur: 'Léo' }); await p.getByText('Record : Truite').waitFor(); assert.deepEqual((await p.locator('.gain span').allInnerTexts()).map((t) => t.replace(/\s/g, ' ')), ['Nouveau record']); await p.waitForTimeout(1300); await photo(p, '41-record'); await fermer(p);
  await prendre(p, 'silure', { pecheur: 'Ana' }); await p.waitForTimeout(1700); await photo(p, '42-silure'); await fermer(p); await prendre(p, 'ablette'); assert.equal(await p.locator('.gain').count(), 0); await fermer(p);
  await p.getByText('Voir le duel').click(); await p.getByText('mène le duel').waitFor(); assert.equal(await p.locator('.podium .premier b').innerText(), 'Ana'); await p.getByText('1 prise n’a pas de pêcheur').waitFor(); await p.fill('#prenom', 'Zoé'); await bouton(p, 'Ajouter').click(); await p.locator('.podium li').nth(2).waitFor(); await p.waitForTimeout(3600); await photo(p, '43-duel', true); ok('duel à deux puis trois pêcheurs');
  await aller(p, '#/nouvelle-sortie', 'Nouvelle sortie'); await p.fill('[name=lieu]', 'Bredouille'); await p.fill('[name=date]', '2026-12-28'); await bouton(p, 'Enregistrer').click(); await p.getByText('Terminer la sortie').click(); await p.getByText('Première bredouille').waitFor(); await p.waitForTimeout(900); await photo(p, '44-bredouille'); await bouton(p, 'Super').click(); await p.getByText('Zéro prise').waitFor();
  await aller(p, '#/tampons', 'Mes tampons'); assert.equal(await p.locator('.tampons .gagne').count() / 2, 6); await photo(p, '45-tampons', true); await aller(p, '#/journal', 'Mon journal'); await photo(p, '46-journal', true); ok('6 tampons gagnés et annoncés');
  await c.close(); serveur.closeAllConnections(); await new Promise((r) => serveur.close(r)); [c, p] = await ouvrir(tel); erreurs.length = 0; await aller(p, '#/tampons', 'Mes tampons'); assert.equal(await p.locator('.tampons .gagne').count() / 2, 6); await p.getByRole('link', { name: 'Journal' }).click(); await p.locator('.sortie', { hasText: 'Lac du test' }).click(); await p.getByText('Voir le duel').click(); await p.locator('.podium').waitFor(); ok('tout est là après réouverture, sans réseau'); await c.close();
} else {
  const vieux = (await mkdtemp(tmpdir() + '/v2-')) + '/'; execSync(`git -C '${racine}' archive 9543f58 | tar -x -C '${vieux}'`); site.dossier = vieux;
  const tel = await mkdtemp(tmpdir() + '/tel-'); let [c, p] = await ouvrir(tel, 320, 568); await p.evaluate(() => navigator.serviceWorker.ready); await p.reload(); await p.waitForSelector('.compteur');
  await p.goto(URL0 + '#/nouvelle-sortie'); await p.fill('[name=lieu]', 'Étang'); await p.fill('#nouveau', 'Maximilien-Alexandre'); await p.locator('#ajouter').click(); await p.fill('#nouveau', 'Léo'); await bouton(p, 'Enregistrer').click(); await p.waitForURL(/#\/sortie\/[\w-]+$/); await p.getByText('J’ai une prise !').click(); await p.locator('[data-espece=perche]').click(); await p.fill('[name=taille]', '27'); await p.fill('[name=pecheur]', 'Léo'); await bouton(p, 'Enregistrer').click(); await bouton(p, 'Super').click(); await p.waitForURL(/#\/sortie\//);
  await p.goto(URL0 + '#/checklist'); await p.getByText('Pince', { exact: true }).click(); await p.getByText('1 / 9').waitFor(); await p.waitForTimeout(300); await c.close();
  site.dossier = racine; [c, p] = await ouvrir(tel, 320, 568); await p.locator('#mise-a-jour button').click(); await p.waitForFunction(async () => { const k = await caches.keys(); return k.length === 1 && !k[0].endsWith('2.0.0'); }); await p.waitForTimeout(600); await p.getByText('1 / 16').waitFor();
  await aller(p, '#/journal', 'Mon journal'); await p.getByText('3 sur 8').waitFor(); await photo(p, '50-petit'); await aller(p, '#/tampons', 'Mes tampons'); await photo(p, '51-petit', true); await aller(p, '#/checklist', 'Mes affaires'); await p.getByText('1 / 9').waitFor(); ok('mise à jour depuis l’étape 2 : prises, checklist et tampons rétroactifs');
  await aller(p, '#/journal', 'Mon journal'); await p.locator('.sortie').click(); await p.getByText('Voir le duel').click(); await p.locator('.podium').waitFor(); await photo(p, '52-petit', true); await p.getByRole('link', { name: 'Retour' }).click(); await p.getByText('Voir le duel').waitFor(); await prendre(p, 'silure', { taille: 100 }); await p.waitForTimeout(1700); await photo(p, '53-petit'); await fermer(p); ok('écran 320 px'); await c.close();
}
serveur.closeAllConnections(); serveur.close();
assert.deepEqual(erreurs, []); ok('aucune erreur JavaScript'); console.log(`\nÉtape 3, partie ${partie} : tout est bon.`);
process.exit(0);

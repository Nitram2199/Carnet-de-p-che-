// Vérifie l'étape 2. Deux parties indépendantes, à lancer en même temps :
// node tests/etape2.mjs aide [dossier-captures] & node tests/etape2.mjs maj [dossier-captures]
import { readFile, mkdtemp } from 'fs/promises';
import { execSync } from 'child_process';
import { tmpdir } from 'os';
import assert from 'assert/strict';
import { partie, racine, site, serveur, URL0, erreurs, ouvrir, photo, bouton, ok } from './commun.mjs';
import { QUESTIONS, classer, eauFroide } from '../js/conseils.js';
assert.ok(['aide', 'maj'].includes(partie), 'préciser : aide ou maj');
const aller = async (p, h, titre) => { await p.goto(URL0 + h); await p.getByRole('heading', { level: 1, name: titre }).waitFor(); };

if (partie === 'aide') {
  // Toutes les réponses possibles donnent 3 idées adaptées
  const combis = QUESTIONS.reduce((l, q) => l.flatMap((r) => q.choix.map(([v]) => ({ ...r, [q.id]: v }))), [{}]);
  for (const r of combis) for (const mois of [0, 6]) {
    const l = classer(r, mois); const t = l.slice(0, 3).map((i) => i.titre);
    assert.ok(l.length >= 6, JSON.stringify(r)); assert.equal(new Set(l.map((i) => i.titre)).size, l.length); assert.equal(new Set(l.slice(0, 3).map((i) => i.famille)).size, 3, JSON.stringify([r, t]));
    if (eauFroide(r, mois)) assert.ok(t.some((x) => ['Ralentis beaucoup', 'Mets un appât plus petit'].includes(x)), `eau froide : ${JSON.stringify([r, t])}`);
    if (r.tech === 'leurre') assert.ok(!l.some((i) => /amorce|asticot/.test(i.texte)));
  }
  ok(`${combis.length * 2} situations : 3 idées différentes et adaptées`);
  const tel = await mkdtemp(tmpdir() + '/tel-'); let [c, p] = await ouvrir(tel); await p.evaluate(() => navigator.serviceWorker.ready);
  await p.getByRole('link', { name: 'Aide' }).click(); await p.getByText('Coup de main').waitFor(); await photo(p, '20-aide');
  await p.getByText('Ça ne mord pas').click(); await photo(p, '21-question');
  for (const t of ['Environ une heure', 'Au flotteur', 'Au milieu', 'Froid ou gel']) await p.getByRole('link', { name: t }).click();
  await p.getByText('Essaie ça').waitFor(); assert.equal(await p.locator('.idee').count(), 3); const un = await p.locator('.idee h2').allInnerTexts(); await photo(p, '22-idees', true);
  await p.getByText('Voir 3 autres idées').click(); await p.waitForURL(/p=1/); await p.waitForFunction((t) => document.querySelector('.idee h2').innerText !== t, un[0]); assert.equal((await p.locator('.idee h2').allInnerTexts()).filter((x) => un.includes(x)).length, 0);
  await p.goBack(); await p.goBack(); await p.getByText('Question 4 sur 4').waitFor(); ok('questionnaire et retour en arrière');
  await aller(p, '#/noeuds', 'Trois nœuds'); assert.equal(await p.locator('.schema').count(), 12); await photo(p, '23-noeuds', true); await p.getByRole('button', { name: 'La boucle double' }).click(); await p.waitForFunction(() => document.querySelector('#boucle').getBoundingClientRect().top < 200);
  await aller(p, '#/montages', 'Trois montages'); assert.equal(await p.locator('.schema').count(), 3); await photo(p, '24-montages', true);
  await aller(p, '#/relacher', 'Décrocher'); assert.equal(await p.locator('.etapes .schema').count(), 6); await photo(p, '25-relacher', true); ok('nœuds, montages et gestes illustrés');
  // Checklist
  await aller(p, '#/checklist', 'Mes affaires'); assert.equal(await p.locator('.coches label').count(), 9);
  for (const t of ['Pince', 'Thermos', 'Cannes']) await p.getByText(t, { exact: true }).click(); await p.getByText('3 / 9').waitFor(); await photo(p, '26-checklist', true);
  await bouton(p, 'Modifier la liste').click(); await p.fill('#nouvelle', 'Bonnet <b>'); await bouton(p, 'Ajouter').click(); await p.waitForFunction(() => document.querySelectorAll('.edition li').length === 10); await p.getByRole('button', { name: 'Enlever Mètre' }).click(); await p.locator('.edition input').first().fill('Accord du propriétaire'); await photo(p, '27-modifier', true); await bouton(p, 'C’est fini').click();
  await p.getByText('3 / 9').waitFor(); await p.getByText('Bonnet <b>').waitFor(); await p.getByText('Accord du propriétaire').waitFor(); ok('checklist cochée et modifiée');
  await c.close(); serveur.closeAllConnections(); await new Promise((r) => serveur.close(r));
  [c, p] = await ouvrir(tel); erreurs.length = 0; await aller(p, '#/checklist', 'Mes affaires'); await p.getByText('3 / 9').waitFor(); await aller(p, '#/noeuds', 'Trois nœuds'); await aller(p, '#/mord-pas', 'Ça ne mord pas'); ok('tout est là après réouverture, sans réseau');
  await aller(p, '#/checklist', 'Mes affaires'); await bouton(p, 'Tout décocher').click(); await p.getByText('0 / 9').waitFor(); await bouton(p, 'Modifier la liste').click(); await bouton(p, 'Remettre la liste').click(); await bouton(p, 'Oui, remettre').click(); await p.getByText('Mètre', { exact: true }).waitFor(); assert.equal(await p.getByText('Bonnet').count(), 0); ok('checklist réinitialisée'); await c.close();
} else {
  // Vraie mise à jour : la version de l'étape 1 déjà en ligne, puis celle-ci
  const vieux = (await mkdtemp(tmpdir() + '/v1-')) + '/'; execSync(`git -C '${racine}' archive cbd64b5 | tar -x -C '${vieux}'`); site.dossier = vieux;
  const tel = await mkdtemp(tmpdir() + '/tel-'); let [c, p] = await ouvrir(tel); await p.evaluate(() => navigator.serviceWorker.ready); await p.reload(); await p.waitForSelector('.compteur'); assert.equal(await p.getByRole('link', { name: 'Aide' }).count(), 0);
  await p.goto(URL0 + '#/nouvelle-sortie'); await p.fill('[name=lieu]', 'Étang'); await bouton(p, 'Enregistrer').click(); await p.waitForURL(/#\/sortie\/[\w-]+$/); await p.getByText('J’ai une prise !').click(); await p.locator('[data-espece=perche]').click(); await p.fill('[name=taille]', '27'); await bouton(p, 'Enregistrer').click(); await bouton(p, 'Super').click(); await p.waitForURL(/#\/sortie\//); await c.close();
  site.dossier = racine; [c, p] = await ouvrir(tel); await p.locator('#mise-a-jour button').click(); await p.getByRole('link', { name: 'Aide' }).waitFor(); await p.getByText('1 / 16').waitFor(); await p.goto(URL0 + '#/journal'); await p.locator('.sortie').click(); await p.getByText('27 cm').waitFor(); await p.getByText('Ça ne mord pas').waitFor(); await photo(p, '28-sortie', true); ok('mise à jour depuis l’étape 1 sans perte');
  await aller(p, '#/checklist', 'Mes affaires'); await p.getByText('Pince', { exact: true }).click(); await bouton(p, 'Modifier la liste').click(); await p.fill('#nouvelle', 'Bonnet'); await bouton(p, 'C’est fini').click(); await p.getByText('1 / 10').waitFor();
  await p.goto(URL0 + '#/reglages'); const dl = p.waitForEvent('download'); await bouton(p, 'Créer une sauvegarde').click(); await bouton(p, 'Enregistrer le fichier').click(); const f = tel + '.json'; await (await dl).saveAs(f); await c.close(); assert.equal(JSON.parse(await readFile(f, 'utf8')).checklist.lignes.length, 10);
  const [d, q] = await ouvrir(await mkdtemp(tmpdir() + '/tel2-'), 320, 568);
  for (const attendu of ['1 prise, 1 sortie', '0 prise, 0 sortie']) { await aller(q, '#/journal', 'Mon journal'); await aller(q, '#/reglages', 'Mes réglages'); await q.setInputFiles('#importer', f); await bouton(q, 'Restaurer').click(); await q.getByText(attendu).waitFor(); await bouton(q, 'D’accord').click(); }
  await aller(q, '#/checklist', 'Mes affaires'); await q.getByText('1 / 10').waitFor(); ok('checklist dans la sauvegarde, sans doublon');
  for (const [h, t, n] of [['#/aide', 'Coup de main', '30'], ['#/mord-pas?temps=long&tech=leurre&prof=nsp&meteo=vent', 'Essaie ça', '31'], ['#/noeuds', 'Trois nœuds', '32'], ['#/checklist', 'Mes affaires', '33'], ['#/montages', 'Trois montages', '34'], ['#/relacher', 'Décrocher', '35']]) { await aller(q, h, t); await photo(q, `${n}-petit`); } ok('écran 320 px'); await d.close();
}
serveur.closeAllConnections(); serveur.close();
assert.deepEqual(erreurs, []); ok('aucune erreur JavaScript'); console.log(`\nÉtape 2, partie ${partie} : tout est bon.`);
process.exit(0);

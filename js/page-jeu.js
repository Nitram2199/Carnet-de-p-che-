import { html, brut, bulle, fr, poids, pluriel, belleDate, message, fenetre } from './outils.js';
import { charger } from './donnees.js';
import { especeParId } from './especes.js';
import { TAMPONS, tamponsGagnes, duel } from './jeu.js';
import { tampon, couronne } from './dessins-jeu.js';
import { poisson } from './dessins.js';
import { ecrire } from './base.js';

const jourCourt = (j) => new Date(`${j}T12:00`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });

// Bande de tampons affichée en haut du journal
export function bandeTampons(donnees) {
  const g = tamponsGagnes(donnees); const nb = Object.keys(g).length;
  return html`<a class="bande-tampons" href="#/tampons"><span><b>Mes tampons</b><small>${nb} sur ${TAMPONS.length}</small></span><span class="rang">${TAMPONS.map((t) => brut(tampon(t.id, !!g[t.id])))}</span></a>`;
}
export const annonceTampons = (l) => (l.length ? html`<div class="gains"><p><b>${l.length > 1 ? 'Nouveaux tampons' : 'Nouveau tampon'}</b></p>${l.map((t) => html`<div class="gain">${brut(tampon(t.id, true))}<span>${t.nom}</span></div>`)}</div>` : '');
export const feterTampons = (l) => (l.length ? fenetre({ titre: 'Tamponné !', classe: 'fete', contenu: annonceTampons(l), boutons: [['ok', 'Super !', 'principal']] }) : null);

export async function pageTampons() {
  const g = tamponsGagnes(await charger()); const nb = Object.keys(g).length;
  return {
    onglet: 'journal', titre: 'Mes tampons', retour: '#/journal',
    corps: html`${bulle(nb === TAMPONS.length ? 'Collection complète ! Je n’ai plus d’encre, bravo !' : nb ? 'Tchac ! J’adore tamponner. Il en reste à gagner.' : 'Mon tampon est prêt. Il ne manque que tes aventures !')}
      <ul class="tampons">${TAMPONS.map((t) => html`<li class="${g[t.id] ? 'gagne' : ''}">${brut(tampon(t.id, !!g[t.id]))}<b>${t.nom}</b><small>${g[t.id] ? `Gagné le ${jourCourt(g[t.id])}` : t.aide}</small></li>`)}</ul>`,
  };
}

const TITRES = { prises: 'Le plus de prises', gros: 'Le plus gros poisson', especes: 'Le plus d’espèces' };
export async function pageDuel(id) {
  const { prises, sorties } = await charger();
  const s = sorties.find((x) => x.id === id); if (!s) return null;
  const d = duel(s, prises.filter((p) => p.sortieId === id));
  const seul = d.joueurs.length < 2;
  const vide = d.manches.every((m) => !m.max);
  const verdict = seul ? 'Il faut être au moins deux pour un duel. Ajoute un pêcheur !'
    : vide ? 'Zéro partout ! Le premier poisson va tout changer.'
      : d.vainqueur ? html`<b>${d.vainqueur}</b> ${s.terminee ? 'remporte le duel' : 'mène le duel'}. ${s.terminee ? 'Les autres portent les cannes !' : 'Rien n’est joué !'}`
        : 'Égalité ! Il va falloir vous départager à la belote.';
  const score = (m, j) => {
    const v = j.scores[m.id];
    if (m.id === 'prises') return pluriel(v, 'prise');
    if (m.id === 'especes') return pluriel(v, 'espèce');
    return v ? (d.parTaille ? `${fr(v)} cm` : poids(v)) : 'Pas mesuré';
  };
  return {
    onglet: 'journal', titre: 'Le duel', retour: `#/sortie/${id}`,
    corps: html`<p class="quand">${[s.lieu, belleDate(s.date)].filter(Boolean).join(', ')}</p>${bulle(verdict)}
      ${seul ? '' : html`<ul class="podium">${d.joueurs.map((j) => html`<li class="${j.nom === d.vainqueur ? 'premier' : ''}">${j.nom === d.vainqueur ? brut(couronne()) : ''}<b>${j.nom}</b><small>${pluriel(j.points, 'manche gagnée', 'manches gagnées')}</small></li>`)}</ul>
        ${d.manches.map((m) => html`<section class="carte manche"><h2>${TITRES[m.id]}</h2>${m.premiers.length > 1 ? html`<p class="petit">Égalité, personne ne marque.</p>` : ''}
          ${d.joueurs.map((j) => html`<div class="score ${m.premiers.includes(j.nom) ? 'tete' : ''}"><p><b>${j.nom}</b><span>${score(m, j)}</span></p><div class="jauge" aria-hidden="true"><i style="width:${m.max ? (j.scores[m.id] / m.max) * 100 : 0}%"></i></div>
            ${m.id === 'gros' && j.gros && m.premiers.includes(j.nom) ? html`<p class="trophee">${brut(poisson(j.gros.especeId))}${especeParId(j.gros.especeId).nom}</p>` : ''}</div>`)}</section>`)}`}
      ${d.sansNom ? html`<div class="alerte"><p>${pluriel(d.sansNom, 'prise n’a pas de pêcheur et ne compte pas', 'prises n’ont pas de pêcheur et ne comptent pas')}. Ouvre la prise depuis la sortie pour l’indiquer.</p></div>` : ''}
      <form class="carte" id="ajout-pecheur"><label class="champ" for="prenom">Ajouter un pêcheur</label><div class="ajout"><input id="prenom" autocomplete="off" maxlength="40" placeholder="Prénom"><button class="bouton">Ajouter</button></div></form>`,
    apres(page, aller, recharger) {
      page.querySelector('#ajout-pecheur').addEventListener('submit', async (e) => {
        e.preventDefault();
        const n = page.querySelector('#prenom').value.trim(); if (!n) return;
        if (d.joueurs.some((j) => j.nom.toLocaleLowerCase('fr') === n.toLocaleLowerCase('fr'))) { message(`${n} est déjà dans le duel.`); return; }
        await ecrire([['mettre', 'sorties', { ...s, participants: [...s.participants, n], modifieLe: Date.now() }]]);
        await recharger(); message(`${n} rejoint le duel !`);
      });
    },
  };
}

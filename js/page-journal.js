import { html, brut, bulle, fr, poids, pluriel, belleDate, dateCourte, heure, heureLocale, jourLocal, dateDuJour, nombre, message, uniques, confirmer } from './outils.js';
import { especeParId } from './especes.js';
import { poisson, icone } from './dessins.js';
import { charger, plusGros, pecheursConnus } from './donnees.js';
import { ecrire, lire, nouvelId } from './base.js';
import { nouveauxTampons } from './jeu.js';
import { raccourcis, lireCoins } from './page-bonus.js';
import { ligneTouche, compterTouches, aCompleter, badge, CAUSES } from './page-gants.js';
import { carteBilan, rappelBilan } from './page-coin.js';
import { bandeTampons, feterTampons } from './page-jeu.js';
import { carteMeteo, resumeMeteo, blocLieu, brancherLieu, noterLieu } from './page-meteo.js';
import { sortiePartageable } from './page-partage.js';
import { synchroniser, jourParis, heureParis } from './meteo.js';

const CIELS = ['Soleil', 'Nuages', 'Pluie', 'Vent', 'Brouillard', 'Gel', 'Neige', 'Orage'];

export function lignePrise(p) {
  const e = especeParId(p.especeId);
  const infos = [p.tailleCm && `${fr(p.tailleCm)} cm`, p.poidsG && poids(p.poidsG), p.pecheur].filter(Boolean).join(' · ');
  const temps = resumeMeteo(p);
  return html`<li><a class="ligne" href="#/prise/${p.id}${p.aCompleter ? '/modifier' : ''}">${brut(poisson(p.especeId))}<span><b>${p.aCompleter ? 'Prise' : e.nom}</b>${infos ? html`<small>${infos}</small>` : ''}<small>${dateCourte(p.date)}, ${heure(p.date)}</small>${temps ? html`<small class="temps">${temps}</small>` : ''}${p.aCompleter ? badge : ''}</span></a></li>`;
}

function etat(s) {
  const auj = jourLocal();
  if (s.terminee) return ['fini', 'Terminée'];
  if (s.date > auj) { const j = Math.round((dateDuJour(s.date) - dateDuJour(auj)) / 864e5); return ['futur', j === 1 ? 'Demain' : `Dans ${j} jours`]; }
  return s.date === auj ? ['jour', 'Aujourd’hui'] : ['afinir', 'À terminer'];
}

export async function journal() {
  const donnees = await charger(); const { prises, sorties, touches } = donnees;
  const attente = aCompleter(donnees);
  const connues = new Set(sorties.map((s) => s.id));
  const seules = prises.filter((p) => !connues.has(p.sortieId));
  const touchesSeules = touches.filter((t) => !connues.has(t.sortieId));
  const inconnues = prises.filter((p) => p.especeId === 'inconnue' && !p.aCompleter);
  const auj = sorties.find((s) => s.date === jourLocal() && !s.terminee);
  const mot = auj ? 'C’est le grand jour ! Tes prises iront toutes seules dans la sortie d’aujourd’hui.'
    : sorties.length ? 'Même une sortie sans poisson mérite sa page. Le bon air, ça compte !' : 'Crée ta première sortie, je m’occupe des pages.';
  return {
    onglet: 'journal', titre: 'Mon journal', memoire: true,
    corps: html`${bulle(mot)}
      ${attente.length ? html`<section class="carte" id="a-completer"><h2>${attente.length} à compléter</h2><p>Notées avec le mode gants. Touche une ligne pour ajouter les détails.</p>
        <ul class="liste">${attente.slice(0, 5).map((x) => (x.type ? ligneTouche(x) : lignePrise(x)))}</ul>${attente.length > 5 ? html`<p class="petit">Et ${pluriel(attente.length - 5, 'autre')} ensuite.</p>` : ''}
        ${attente.some((x) => x.type) ? html`<button type="button" class="bouton" id="laisser">Laisser les touches et ratés comme ça</button>` : ''}</section>` : ''}
      <a class="bouton principal" href="#/nouvelle-sortie">${brut(icone('plus'))} Nouvelle sortie</a>
      ${raccourcis()}
      ${bandeTampons({ prises, sorties })}
      ${inconnues.length ? html`<section class="carte"><h2>À identifier</h2><ul class="liste">${inconnues.map(lignePrise)}</ul></section>` : ''}
      <ul class="liste sorties">${sorties.map((s) => {
        const nb = prises.filter((p) => p.sortieId === s.id).length; const tr = touches.filter((x) => x.sortieId === s.id); const reste = attente.filter((x) => x.sortieId === s.id).length; const [c, t] = etat(s);
        return html`<li><a class="carte sortie" href="#/sortie/${s.id}"><span class="etiquette ${c}">${t}</span><b>${s.lieu || 'Sans lieu'}</b><span>${belleDate(s.date)}</span><small>${[s.participants.join(', '), pluriel(nb, 'prise'), compterTouches(tr)].filter(Boolean).join(' · ')}</small>${reste ? html`<span class="etiquette completer">${reste} à compléter</span>` : ''}</a></li>`;
      })}</ul>
      ${seules.length ? html`<h2>Prises hors sortie</h2><ul class="liste">${seules.map(lignePrise)}</ul>` : ''}
      ${touchesSeules.length ? html`<h2>Touches et ratés hors sortie</h2><ul class="liste">${touchesSeules.map(ligneTouche)}</ul>` : ''}`,
    apres(page, aller, recharger) {
      page.querySelector('#laisser')?.addEventListener('click', async () => {
        await ecrire(attente.filter((x) => x.type).map((x) => ['mettre', 'touches', { ...x, aCompleter: false, modifieLe: Date.now() }]));
        await recharger(); message('C’est noté. Tu pourras toujours les modifier.');
      });
    },
  };
}

function resume(s, liste, touches) {
  const causes = Object.entries(CAUSES).map(([c, nom]) => [nom.toLowerCase(), touches.filter((t) => t.cause === c).length]).filter(([, n]) => n);
  const reste = [...liste, ...touches].filter((x) => x.aCompleter).length;
  const suite = html`${touches.length ? html`<li>${compterTouches(touches)}${causes.length ? ` (${causes.map(([nom, n]) => `${nom} : ${n}`).join(', ')})` : ''}</li>` : ''}${reste ? html`<li>${reste} à compléter</li>` : ''}`;
  if (!liste.length) return bulle(html`<b>Résumé</b><p>Zéro prise, mais une sortie de plus au compteur ! ${touches.length ? 'Il y avait du monde sous l’eau, tu les auras.' : 'Les poissons ont eu de la chance aujourd’hui.'}</p><ul class="puces">${suite}</ul>`);
  const especes = uniques(liste.map((p) => p.especeId)).filter((x) => x !== 'inconnue').map((x) => especeParId(x).nom);
  const gros = plusGros(liste);
  const noms = uniques([...s.participants, ...liste.map((p) => p.pecheur)]);
  const rel = liste.filter((p) => p.devenir === 'relache').length; const gar = liste.filter((p) => p.devenir === 'garde').length;
  return bulle(html`<b>Résumé</b><ul class="puces"><li>${pluriel(liste.length, 'prise')}${especes.length ? html` : ${especes.join(', ')}` : ''}</li>
    ${gros ? html`<li>Plus gros : ${especeParId(gros.especeId).nom}, ${gros.tailleCm ? `${fr(gros.tailleCm)} cm` : poids(gros.poidsG)}${gros.pecheur ? ` (${gros.pecheur})` : ''}</li>` : ''}
    ${rel || gar ? html`<li>${[rel && pluriel(rel, 'relâché'), gar && pluriel(gar, 'gardé')].filter(Boolean).join(', ')}</li>` : ''}
    ${noms.map((n) => html`<li>${n} : ${pluriel(liste.filter((p) => p.pecheur.toLocaleLowerCase('fr') === n.toLocaleLowerCase('fr')).length, 'prise')}</li>`)}
    ${noms.length && liste.some((p) => !p.pecheur) ? html`<li>Sans pêcheur noté : ${pluriel(liste.filter((p) => !p.pecheur).length, 'prise')}</li>` : ''}${suite}</ul>`);
}

export async function detailSortie(id) {
  const { prises, sorties, touches } = await charger();
  const tr = touches.filter((t) => t.sortieId === id);
  const s = sorties.find((x) => x.id === id);
  if (!s) return null;
  const liste = prises.filter((p) => p.sortieId === id);
  const [c, t] = etat(s);
  const meteo = [...s.meteo.ciel, s.meteo.texte].filter(Boolean).join(', ');
  const bascule = (terminee) => ecrire([['mettre', 'sorties', { ...s, terminee, modifieLe: Date.now() }]]);
  return {
    onglet: 'journal', titre: s.lieu || 'Sortie', retour: '#/journal', sortie: s.date <= jourLocal() ? id : null,
    corps: html`${carteMeteo(s)}<div class="carte infos"><span class="etiquette ${c}">${t}</span><p class="quand">${belleDate(s.date)}</p>
        ${s.participants.length ? html`<p>${brut(icone('gens'))} ${s.participants.join(', ')}</p>` : ''}
        ${meteo ? html`<p>${brut(icone('meteo'))} ${meteo}</p>` : ''}${s.note ? html`<p class="note">${s.note}</p>` : ''}
        <a class="bouton" href="#/sortie/${id}/modifier">${brut(icone('crayon'))} Modifier</a></div>
      ${s.terminee ? resume(s, liste, tr) : rappelBilan(s, sorties)}
      ${sortiePartageable(s, liste) ? html`<a class="bouton" href="#/partager/sortie/${id}">${brut(icone('partager'))} Partager ma sortie</a>` : ''}
      ${s.terminee ? carteBilan(s) : ''}
      ${!s.terminee && s.date === jourLocal() ? html`<a class="bouton principal" href="#/gants?sortie=${id}">${brut(icone('gants'))} Mode gants</a>` : ''}
      <h2>${liste.length ? pluriel(liste.length, 'prise') : 'Pas encore de prise'}</h2>
      ${liste.length ? html`<ul class="liste">${liste.map(lignePrise)}</ul>` : ''}
      ${tr.length ? html`<h2>Touches et ratés</h2><p class="petit">${compterTouches(tr)}</p><ul class="liste">${tr.map(ligneTouche)}</ul>` : ''}
      ${s.date <= jourLocal() ? html`<a class="bouton" href="#/nouvelle-touche?sortie=${id}">${brut(icone('plus'))} Touche ou raté</a>` : ''}
      ${!s.terminee && s.date === jourLocal() ? html`<a class="bouton" href="#/mord-pas">Ça ne mord pas ?</a>` : ''}
      ${s.date <= jourLocal() || s.participants.length > 1 ? html`<a class="bouton" href="#/duel/${id}">Voir le duel</a>` : ''}
      ${!s.terminee && s.date >= jourLocal() ? html`<a class="bouton" href="#/checklist">Préparer mes affaires</a>` : ''}
      <div class="pile">${s.terminee ? html`<button class="bouton" id="reprendre">Rouvrir la sortie</button>`
        : s.date <= jourLocal() ? html`<button class="bouton principal" id="terminer">Terminer la sortie</button>`
          : html`<p class="petit">Tu pourras terminer la sortie et voir son résumé le jour venu.</p>`}</div>`,
    apres(page, aller, recharger) {
      page.querySelector('#terminer')?.addEventListener('click', async () => { await bascule(true); await recharger(); scrollTo(0, 0);
        const gagnes = nouveauxTampons({ prises, sorties }, { prises, sorties: sorties.map((x) => (x.id === id ? { ...x, terminee: true } : x)) });
        if (gagnes.length) await feterTampons(gagnes); else message('Sortie terminée. Voici ton résumé !'); });
      page.querySelector('#reprendre')?.addEventListener('click', async () => { await bascule(false); recharger(); });
    },
  };
}

// Heure de la première prise ou touche d'une sortie passée, sinon 10 h
const premiereHeure = ({ prises, touches }, s) => { const d = [...prises, ...touches].filter((p) => p.sortieId === s.id && jourParis(Date.parse(p.date)) === s.date).map((p) => p.date).sort()[0]; return d ? heureParis(Date.parse(d)) : '10:00'; };

export async function formulaireSortie(id) {
  const donnees = await charger();
  const s = id ? donnees.sorties.find((x) => x.id === id) : { lieu: '', date: jourLocal(), participants: [], meteo: { ciel: [], temperature: '', texte: '' }, note: '', terminee: false };
  if (!s) return null;
  const noms = uniques([...s.participants, ...pecheursConnus(donnees)]);
  const lieux = uniques([...(await lireCoins()).map((c) => c.nom), ...donnees.sorties.map((x) => x.lieu)]).slice(0, 8);
  const releve = id ? await lire('meteo', id) : null;
  const participant = (n, coche) => html`<label><input type="checkbox" name="participants" value="${n}" ${coche ? 'checked' : ''}><span>${n}</span></label>`;
  return {
    onglet: 'journal', titre: id ? 'Modifier la sortie' : 'Nouvelle sortie', retour: id ? `#/sortie/${id}` : '#/journal', formulaire: true,
    corps: html`<form id="formulaire" novalidate>
      <div class="champ"><label for="lieu">Lieu</label>${lieux.length ? html`<div class="puces-choix" id="lieux">${lieux.map((l) => html`<button type="button">${l}</button>`)}</div>` : ''}<input id="lieu" name="lieu" autocomplete="off" value="${s.lieu}" placeholder="Nom du lac, de l’étang…"></div>
      <label class="champ">Date<input type="date" name="date" value="${s.date}" required></label>
      ${blocLieu}
      <fieldset class="champ"><legend>Participants</legend><div class="choix large" id="noms">${noms.map((n) => participant(n, s.participants.includes(n)))}</div>
        <div class="duo-champ"><input id="nouveau" autocomplete="off" aria-label="Ajouter un pêcheur" placeholder="Ajouter un prénom"><button type="button" class="bouton" id="ajouter">Ajouter</button></div></fieldset>
      <fieldset class="champ"><legend>Ce que tu vois</legend><div class="choix large">${CIELS.map((x) => html`<label><input type="checkbox" name="ciel" value="${x}" ${s.meteo.ciel.includes(x) ? 'checked' : ''}><span>${x}</span></label>`)}</div></fieldset>
      <label class="champ">Température (°C)<input name="temperature" autocomplete="off" value="${s.meteo.temperature}" placeholder="Automatique, ou la tienne"></label>
      <label class="champ">Détails météo<input name="texte" autocomplete="off" value="${s.meteo.texte}" placeholder="Eau trouble, vent du nord…"></label>
      <label class="champ">Note<textarea name="note" rows="3">${s.note}</textarea></label>
      ${id ? html`<button type="button" class="bouton danger" id="supprimer">Supprimer la sortie</button>` : ''}</form>`,
    apres(page, aller) {
      const f = page.querySelector('form'); const nouveau = page.querySelector('#nouveau');
      const ajouter = () => {
        const n = nouveau.value.trim(); if (!n) return;
        const deja = [...f.querySelectorAll('[name=participants]')].find((x) => x.value.toLocaleLowerCase('fr') === n.toLocaleLowerCase('fr'));
        if (deja) deja.checked = true; else page.querySelector('#noms').insertAdjacentHTML('beforeend', participant(n, true));
        nouveau.value = '';
      };
      const marquer = () => page.querySelectorAll('#lieux button').forEach((b) => b.setAttribute('aria-pressed', b.textContent === f.lieu.value));
      page.querySelector('#lieux')?.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { f.lieu.value = b.textContent; marquer(); if (!id) meteoLieu?.suivre(f.lieu.value); } });
      f.lieu.addEventListener('input', marquer); marquer();
      page.querySelector('#ajouter').addEventListener('click', ajouter);
      nouveau.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); ajouter(); } });
      let meteoLieu = null; brancherLieu(page, releve?.lieu).then((z) => { meteoLieu = z; if (!id) z.suivre(f.lieu.value); });
      f.lieu.addEventListener('input', () => { if (!id) meteoLieu?.suivre(f.lieu.value); });
      let occupe = false;
      f.addEventListener('submit', async (ev) => {
        ev.preventDefault(); if (occupe) return;
        ajouter();
        if (!f.date.value) { message('Choisis une date.'); f.date.focus(); return; }
        const temp = f.temperature.value.trim().replace('−', '-');
        if (Number.isNaN(nombre(temp.replace(/^[-+]/, '')))) { message('La température doit être un nombre.'); f.temperature.focus(); return; }
        occupe = true;
        const coches = (nom) => [...f.querySelectorAll(`[name=${nom}]:checked`)].map((x) => x.value);
        const x = { ...s, id: id || nouvelId(), creeLe: s.creeLe ?? Date.now(), lieu: f.lieu.value.trim(), date: f.date.value, participants: coches('participants'), meteo: { ciel: coches('ciel'), temperature: temp, texte: f.texte.value.trim() }, note: f.note.value.trim(), modifieLe: Date.now() };
        try { await ecrire([['mettre', 'sorties', x]]);
          // La météo vient après : si elle échoue, la sortie est déjà à l'abri
          if (meteoLieu) await noterLieu(x.id, 'sortie', meteoLieu.lieu(), releve?.heure || (x.date === jourLocal() ? heureLocale() : premiereHeure(donnees, x))).then(() => { synchroniser({ insister: true }); }, (e) => console.error(e)); message('Sortie enregistrée.'); aller(`#/sortie/${x.id}`); }
        catch (e) { console.error(e); message('Impossible d’enregistrer. Réessaie.'); } finally { occupe = false; }
      });
      page.querySelector('#supprimer')?.addEventListener('click', async () => {
        if (!await confirmer('Supprimer cette sortie ?', 'Ses prises, touches et ratés resteront dans ton carnet, hors sortie.', 'Oui, supprimer')) return;
        const liees = (m) => donnees[m].filter((p) => p.sortieId === id).map((p) => ['mettre', m, { ...p, sortieId: null, modifieLe: Date.now() }]);
        await ecrire([['enlever', 'sorties', id], ['enlever', 'meteo', id], ...liees('prises'), ...liees('touches')]);
        message('Sortie supprimée.'); aller('#/journal');
      });
    },
  };
}

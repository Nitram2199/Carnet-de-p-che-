import { salut } from './fetes.js';
import { html, brut, bulle, fr, poids, pluriel, dateCourte, nombre, message, uniques, confirmer } from './outils.js';
import { ESPECES } from './especes.js';
import { poisson, icone } from './dessins.js';
import { charger, decouvertes, regles, plusGros } from './donnees.js';
import { ecrire } from './base.js';
import { vignetteMusee } from './dessins-coin.js';
import { lignePrise } from './page-journal.js';

export async function encyclopedie() {
  const { prises } = await charger();
  const vus = decouvertes(prises);
  const total = ESPECES.length;
  const mot = vus.size === 0 ? 'Salut, moi c’est Bouchon ! Touche un poisson pour apprendre à le reconnaître. Il prendra ses couleurs à ta première prise.'
    : vus.size === total ? 'Les 16 poissons sont dans ton carnet. Chapeau, l’artiste !'
      : `Déjà ${pluriel(vus.size, 'poisson')} en couleurs. Qui sera le prochain ?`;
  return {
    onglet: 'poissons', titre: 'Mes poissons', memoire: true,
    corps: html`
      <div class="compteur"><strong>${vus.size} / ${total}</strong> ${vus.size > 1 ? 'découverts' : 'découvert'}
        <div class="jauge" aria-hidden="true"><i style="width:${(vus.size / total) * 100}%"></i></div></div>
      ${bulle(html`${salut()}${mot}`)}
      <a class="vers-musee" href="#/musee">${brut(vignetteMusee())}<span><b>Mon musée</b><small>${vus.size ? 'Tes poissons nagent ici' : 'L’aquarium est encore vide'}</small></span></a>
      <ul class="grille">${ESPECES.map((e) => html`<li><a class="tuile ${vus.has(e.id) ? 'trouve' : ''}" href="#/poisson/${e.id}">
        ${brut(poisson(e.id, { gris: !vus.has(e.id) }))}<span>${e.nom}</span><span class="cache-visuel">${vus.has(e.id) ? 'découvert' : 'pas encore découvert'}</span></a></li>`)}</ul>`,
  };
}

const alerte = (r, e) => r.desequilibre === 'non' ? '' : html`<div class="alerte ${r.desequilibre}">${brut(icone('alerte'))}<div>
  <strong>${r.desequilibre === 'oui' ? 'À ne pas relâcher' : 'À ne pas relâcher dans certains bassins'}</strong>
  <p>${e.desequilibreTexte || 'Tu as signalé cette espèce comme susceptible de provoquer des déséquilibres biologiques.'}</p></div></div>`;

export async function fiche(id) {
  const e = ESPECES.find((x) => x.id === id);
  if (!e) return null;
  const { prises, perso } = await charger();
  const miennes = prises.filter((p) => p.especeId === id);
  const r = regles(e, perso);
  const record = plusGros(miennes);
  const mesure = (p) => [p.tailleCm && `${fr(p.tailleCm)} cm`, p.poidsG && poids(p.poidsG)].filter(Boolean).join(' · ');
  const parPecheur = uniques(miennes.map((p) => p.pecheur)).map((n) => [n, plusGros(miennes.filter((p) => p.pecheur === n))]).filter(([, p]) => p);
  return {
    onglet: 'poissons', titre: e.nom, retour: '#/poissons',
    corps: html`
      <div class="vitrine">${brut(poisson(id, { titre: `Dessin : ${e.nom}` }))}<em lang="la">${e.latin}</em>
        ${miennes.length ? '' : html`<span class="etiquette">Pas encore attrapé</span>`}</div>
      ${alerte(r, e)}
      <div class="duo">
        <div class="carte chiffre"><b>${miennes.length}</b>${miennes.length > 1 ? 'prises' : 'prise'}</div>
        <div class="carte chiffre"><b>${record ? mesure(record) : '—'}</b>record personnel${record ? html`<small>${[record.pecheur, dateCourte(record.date)].filter(Boolean).join(', ')}</small>` : ''}</div>
      </div>
      ${parPecheur.length > 1 ? html`<p class="records">${parPecheur.map(([n, p]) => html`<span><b>${n}</b> ${mesure(p)}</span>`)}</p>` : ''}
      <section class="carte"><h2>Comment le reconnaître</h2><ul class="puces">${e.reconnaitre.map((t) => html`<li>${t}</li>`)}</ul></section>
      <section class="carte"><h2>À ne pas confondre</h2><p>${e.confusions}</p></section>
      <section class="carte"><h2>Où le chercher</h2><p>${e.ou}</p></section>
      <section class="carte"><h2>Quelle saison</h2><p>${e.saison}</p></section>
      <section class="carte"><h2>Avec quoi le pêcher</h2>
        <h3>Appâts</h3><p class="pastilles">${e.appats.map((a) => html`<span>${a}</span>`)}</p>
        ${e.leurres.length ? html`<h3>Leurres</h3><p class="pastilles bleu">${e.leurres.map((a) => html`<span>${a}</span>`)}</p>` : ''}
        ${e.appats.includes('Vif') || e.appats.includes('Petit vif') ? html`<p class="petit">Le vif (petit poisson vivant) est interdit à certains endroits : demande avant.</p>` : ''}</section>
      <section class="carte regle"><h2>Taille et règles</h2>
        <p class="tampon-verif">À vérifier selon le lieu</p>
        <p class="taille-min">Taille minimale : <b>${r.tailleMin ? `${fr(r.tailleMin)} cm` : 'non renseignée'}</b></p>
        ${r.tailleNote ? html`<p>${r.tailleNote}</p>` : ''}
        ${r.regles ? html`<p class="note">${r.regles}</p>` : ''}
        <p class="petit">En étang privé, c’est souvent le propriétaire qui fixe les règles : demande-lui.${r.modifie ? ' Ces règles ont été modifiées par toi.' : ''}</p>
        <a class="bouton" href="#/regles/${id}">${brut(icone('crayon'))} Modifier les règles</a></section>
      <section class="carte astuce"><h2>L’astuce de Bouchon</h2><p>${e.conseil}</p></section>
      ${miennes.length ? html`<h2>Mes prises</h2><ul class="liste">${miennes.map((p) => lignePrise(p))}</ul>` : ''}`,
  };
}

export async function modifierRegles(id) {
  const e = ESPECES.find((x) => x.id === id);
  if (!e) return null;
  const { perso } = await charger();
  const r = regles(e, perso);
  const choix = [['non', 'Non'], ['selon', 'Selon le lieu'], ['oui', 'Oui']];
  return {
    onglet: 'poissons', titre: `Règles : ${e.nom}`, retour: `#/poisson/${id}`, formulaire: true,
    corps: html`<form id="formulaire" novalidate>
      <label class="champ">Taille minimale (cm)<input name="tailleMin" inputmode="decimal" autocomplete="off" value="${r.tailleMin ? fr(r.tailleMin) : ''}" placeholder="Laisse vide si tu ne sais pas"></label>
      <label class="champ">Autres règles du lieu<textarea name="regles" rows="4" placeholder="Dates, nombre de poissons, relâcher obligatoire…">${r.regles}</textarea></label>
      <fieldset class="champ"><legend>Peut déséquilibrer le milieu, à ne pas relâcher ?</legend><div class="choix">${choix.map(([v, t]) => html`<label><input type="radio" name="desequilibre" value="${v}" ${r.desequilibre === v ? 'checked' : ''}><span>${t}</span></label>`)}</div></fieldset>
      ${r.modifie ? html`<button type="button" class="bouton" id="origine">Remettre les valeurs d’origine</button>` : ''}</form>`,
    apres(page, aller) {
      const f = page.querySelector('form');
      f.addEventListener('submit', async (ev) => {
        ev.preventDefault();
        const t = nombre(f.tailleMin.value);
        if (Number.isNaN(t) || t > 300) { message('La taille doit être un nombre en centimètres.'); f.tailleMin.focus(); return; }
        await ecrire([['mettre', 'especes', { id, tailleMin: t || null, regles: f.regles.value.trim(), desequilibre: f.desequilibre.value, modifieLe: Date.now() }]]);
        message('Règles enregistrées.'); aller(`#/poisson/${id}`);
      });
      page.querySelector('#origine')?.addEventListener('click', async () => {
        if (!await confirmer('Remettre les valeurs d’origine ?', 'Tes règles pour ce poisson seront effacées.', 'Oui, remettre')) return;
        await ecrire([['enlever', 'especes', id]]); aller(`#/poisson/${id}`);
      });
    },
  };
}

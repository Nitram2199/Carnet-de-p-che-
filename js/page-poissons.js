import { salut } from './fetes.js';
import { PLANCHES, planche, romain } from './planches.js';
import { html, brut, urlPhoto, fr, poids, pluriel, dateCourte, nombre, message, uniques, confirmer } from './outils.js';
import { ESPECES } from './especes.js';
import { icone } from './dessins.js';
import { charger, decouvertes, regles, plusGros } from './donnees.js';
import { ecrire, lire } from './base.js';
import { rappels, brancherRappels, statutFiche } from './page-calendrier.js';
import { lignePrise } from './page-journal.js';

export async function encyclopedie() {
  const { prises } = await charger();
  const vus = decouvertes(prises);
  const total = ESPECES.length;
  const mot = vus.size === 0 ? 'Touche un poisson pour apprendre à le reconnaître. Sa planche prendra ses couleurs à ta première prise.'
    : vus.size === total ? 'Les 16 poissons sont dans ton carnet. Collection complète !'
      : `Déjà ${pluriel(vus.size, 'poisson')} en couleurs. Qui sera le prochain ?`;
  return {
    onglet: 'poissons', titre: 'Mes poissons', memoire: true,
    corps: html`
      <div class="compteur"><strong>${vus.size} / ${total}</strong> ${vus.size > 1 ? 'découverts' : 'découvert'}
        <div class="jauge seize" aria-hidden="true"><i style="width:${(vus.size / total) * 100}%"></i></div></div>
      <p class="marge">${salut()}${mot}</p>
      ${await rappels()}
      <a class="vers-musee" href="#/musee"><span><b>Mon musée</b><small>${vus.size ? 'Tes poissons nagent ici' : 'L’aquarium est encore vide'}</small></span></a>
      <ul class="grille">${ESPECES.map((e, i) => html`<li><a class="tuile ${vus.has(e.id) ? 'trouve' : ''}" href="#/poisson/${e.id}">
        <span class="numero" aria-hidden="true">Pl. ${romain(i)}</span><span class="cadre-planche">${brut(planche(e.id, { encre: !vus.has(e.id) }))}${vus.has(e.id) ? brut('<span class="encre">Observé</span>') : ''}</span><span>${e.nom}</span><em lang="la">${e.latin}</em>${vus.has(e.id) ? '' : brut('<span class="cache-visuel">pas encore découvert</span>')}</a></li>`)}</ul>
      <p class="pied"><a href="#/credits">Crédits des planches</a></p>`,
    apres: brancherRappels,
  };
}

const alerte = (r, e) => r.desequilibre === 'non' ? '' : html`<div class="alerte ${r.desequilibre}">${brut(icone('alerte'))}<div>
  <strong>${r.desequilibre === 'oui' ? 'À ne pas relâcher' : 'À ne pas relâcher dans certains bassins'}</strong>
  <p>${e.desequilibreTexte || 'Tu as signalé cette espèce comme susceptible de provoquer des déséquilibres biologiques.'}</p></div></div>`;

const vues = new Set();
export async function fiche(id) {
  const e = ESPECES.find((x) => x.id === id);
  if (!e) return null;
  const { prises, perso } = await charger();
  const pl = PLANCHES[id]; const numero = romain(ESPECES.indexOf(e));
  const miennes = prises.filter((p) => p.especeId === id);
  const r = regles(e, perso);
  const record = plusGros(miennes);
  const mesure = (p) => [p.tailleCm && `${fr(p.tailleCm)} cm`, p.poidsG && poids(p.poidsG)].filter(Boolean).join(' · ');
  const avecPhoto = miennes.find((p) => p.photoId);
  const photo = avecPhoto && await lire('photos', avecPhoto.photoId);
  const revele = miennes.length && !vues.has(id); if (miennes.length) vues.add(id); // la planche se colore à la première ouverture
  const parPecheur = uniques(miennes.map((p) => p.pecheur)).map((n) => [n, plusGros(miennes.filter((p) => p.pecheur === n))]).filter(([, p]) => p);
  return {
    onglet: 'poissons', titre: e.nom, retour: '#/poissons',
    corps: html`
      <div class="vitrine"><span class="encre">${miennes.length ? 'Observé' : 'Pas encore attrapé'}</span><div class="numero">Pl. ${numero}</div>
        <div class="cadre-planche">${revele && pl ? brut(`<div class="dessous" aria-hidden="true">${planche(id, { encre: true })}</div>`) : ''}<div class="${revele ? 'revele' : ''}">${brut(planche(id, { encre: !miennes.length, titre: `Planche : ${e.nom}` }))}</div></div>
        <em lang="la">${e.latin}</em>${pl ? html`<p class="credit"><a href="#/credits">${pl.auteur}, ${pl.annee}</a></p>` : ''}</div>
      ${alerte(r, e)}
      <dl class="releve"><div><dt>Mes prises</dt><dd>${miennes.length || 'Aucune'}</dd></div>
        <div><dt>Mon record</dt><dd>${record ? mesure(record) : '—'}${record ? html`<small>${[record.pecheur, dateCourte(record.date)].filter(Boolean).join(', ')}</small>` : ''}</dd></div></dl>
      ${photo ? html`<a class="collee" href="#/prise/${avecPhoto.id}"><img src="${urlPhoto(photo)}" alt="Ma prise : ${e.nom}"><span>${[avecPhoto.tailleCm && `${fr(avecPhoto.tailleCm)} cm`, dateCourte(avecPhoto.date)].filter(Boolean).join(', ')}</span></a>` : ''}
      ${parPecheur.length > 1 ? html`<p class="records">${parPecheur.map(([n, p]) => html`<span><b>${n}</b> ${mesure(p)}</span>`)}</p>` : ''}
      <section class="carte"><h2>Comment le reconnaître</h2><ul class="puces">${e.reconnaitre.map((t) => html`<li>${t}</li>`)}</ul></section>
      <section class="carte"><h2>À ne pas confondre</h2><p>${e.confusions}</p></section>
      <section class="carte"><h2>Où le chercher</h2><p>${e.ou}</p><a class="bouton" href="#/postes/${id}">Voir le schéma des postes</a><a class="bouton" href="#/ou-aller?espece=${id}">${brut(icone('boussole'))} Où aller ?</a></section>
      <section class="carte"><h2>Quelle saison</h2><p>${e.saison}</p></section>
      <section class="carte"><h2>Avec quoi le pêcher</h2>
        <h3>Appâts</h3><p class="pastilles">${e.appats.map((a) => html`<span>${a}</span>`)}</p>
        ${e.leurres.length ? html`<h3>Leurres</h3><p class="pastilles bleu">${e.leurres.map((a) => html`<span>${a}</span>`)}</p>` : ''}
        ${e.appats.includes('Vif') || e.appats.includes('Petit vif') ? html`<p class="petit">Le vif (petit poisson vivant) est interdit à certains endroits : demande avant.</p>` : ''}</section>
      <section class="carte regle"><h2>Taille et règles</h2>
        ${await statutFiche(id)}
        <p class="tampon-verif">À vérifier selon le lieu</p>
        <p class="taille-min">Taille minimale : <b>${r.tailleMin ? `${fr(r.tailleMin)} cm` : 'non renseignée'}</b></p>
        ${r.tailleNote ? html`<p>${r.tailleNote}</p>` : ''}
        ${r.regles ? html`<p class="note">${r.regles}</p>` : ''}
        <p class="petit">En étang privé, c’est souvent le propriétaire qui fixe les règles : demande-lui.${r.modifie ? ' Ces règles ont été modifiées par toi.' : ''}</p>
        <a class="bouton" href="#/regles/${id}">${brut(icone('crayon'))} Modifier les règles</a></section>
      <section class="carte astuce"><h2>Conseil de terrain</h2><p>${e.conseil}</p></section>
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

export async function credits() {
  return {
    onglet: 'poissons', titre: 'Crédits', retour: '#/poissons',
    corps: html`<p class="marge">Les planches viennent de livres anciens. Merci à leurs auteurs et aux bibliothèques qui les partagent.</p>
      <ul class="credits">${ESPECES.map((e, i) => { const p = PLANCHES[e.id]; return html`<li><b>Pl. ${romain(i)}. ${e.nom}</b><p><em lang="la">${e.latin}</em></p>${p ? html`<p>Auteur : ${p.auteur}, ${p.annee}</p><p>Ouvrage : ${p.ouvrage}</p><p>Légende d’origine : ${p.legende}</p><p>Licence : ${p.licence}</p><a href="${p.source}" target="_blank" rel="noopener">Voir la source (avec réseau)</a>` : html`<p>Planche à venir.</p>`}</li>`; })}</ul>
      <p class="petit">Images modifiées pour ce carnet : poissons détourés, tournés vers la droite et compressés. Les anciens noms latins ont parfois changé depuis.</p>
      <section class="carte"><h2>Météo</h2><p>Données météo : Open-Meteo</p><p class="petit">Service gratuit, sous licence CC BY 4.0. Valeurs arrondies pour ce carnet.</p><a href="https://open-meteo.com/" target="_blank" rel="noopener">Voir Open-Meteo (avec réseau)</a><br><a href="https://creativecommons.org/licenses/by/4.0/deed.fr" target="_blank" rel="noopener">Voir la licence</a></section>
      <section class="carte"><h2>Carte</h2><p>© OpenStreetMap, ses contributeurs</p><p class="petit">Données sous licence ODbL, demandées par le service Overpass.</p><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">Voir OpenStreetMap (avec réseau)</a></section>
      <section class="carte"><h2>Polices</h2><p>EB Garamond, par Georg Duffner et Octavio Pardo.</p><p>Source Sans 3, par Paul D. Hunt (Adobe).</p><p>Toutes deux sous licence libre SIL Open Font License 1.1.</p></section>`,
  };
}

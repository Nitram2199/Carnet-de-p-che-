// Page « Où aller ? » et fiches de postes.
import { html, brut, message, jourLocal, pluriel, dateCourte } from './outils.js';
import { icone } from './dessins.js';
import { ESPECES, especeParId } from './especes.js';
import { charger } from './donnees.js';
import { lire, ecrire, nouvelId } from './base.js';
import { choixLieu, brancherLieu } from './page-meteo.js';
import { lireCoins } from './page-bonus.js';
import { lireBoite } from './page-coin.js';
import { statistiques, memeLieu } from './stats.js';
import { demanderCarte, lireCarte, classer, DISTANCES, NOM_TYPE } from './ou-aller.js';
import { FICHES, POSTES, SAISONS, saisonDe, MOTS, RISQUE_BROCHET } from './postes.js';
import { FEDERATION, VIGICRUES, dans71, distance } from './guide71.js';
import { avisEspece, leurres, anneeDe } from './calendrier.js';
import { schemaPostes } from './dessins-postes.js';

/* ---------- Dernières recherches, gardées dans ce téléphone et jamais mises dans une sauvegarde ---------- */
const MEMOIRE = 'ou-aller';
const lireMemoire = async () => { const m = await lire('reglages', MEMOIRE).catch(() => null); return { espece: 'brochet', km: 10, depart: null, zones: [], ...m }; };
const garder = (m) => ecrire([['mettre', 'reglages', { ...m, id: MEMOIRE }]]).catch((e) => console.error(e));
const FRAIS = 30 * 864e5; // la carte change peu : on ne la redemande qu'au bout d'un mois
const memePoint = (a, b) => a && b && a.lat === b.lat && a.lon === b.lon;
// Une zone déjà reçue qui contient le cercle demandé
const zoneConnue = (m, depart, km) => depart && m.zones.find((z) => distance(z.depart, depart) + km <= z.km + 0.05);

/* ---------- Morceaux d'affichage ---------- */
const lien = (url, t) => html`<a href="${url}" target="_blank" rel="noopener">${t}</a>`;
const itineraire = (l) => `https://maps.apple.com/?daddr=${l.lat},${l.lon}&dirflg=d`;
const ALERTES = { prive: 'La carte indique un accès privé ou réservé.', interdit: 'La carte indique une interdiction de pêche.', reserve: 'Réserve naturelle ou zone protégée sur la carte.', ouvrage: 'Écluse ou barrage tout près : la pêche y est souvent interdite. Regarde les panneaux.' };
const CONFIANCE = { faible: 1, moyen: 2, bon: 3 };
const RIVIERES = ['fleuve', 'riviere', 'confluence', 'bras', 'canal'];

const auPluriel = (n) => (n === 'poisson-chat' ? 'poissons-chats' : /[sx]$/.test(n) ? n : `${n}s`);
function carteLieu(l, n, espece) {
  const situe = Number.isFinite(l.lat); const e = FICHES[espece]; const m = l.moi;
  const nomEspece = especeParId(espece).nom.toLocaleLowerCase('fr');
  return html`<li class="carte endroit" data-id="${l.id}"><div class="endroit-tete"><b class="numero-lieu" aria-hidden="true">${n}</b><div><h3>${l.nom}</h3><small>${[l.km !== null && `Environ ${Math.max(1, Math.round(l.km))} km`, l.pres && `près ${/^[aeiouyâéèêëîïôœ]/i.test(l.pres) ? 'd’' : 'de '}${l.pres}`, NOM_TYPE[l.type]].filter(Boolean).join(' · ')}</small></div></div>
    <p class="marques">${m.prises ? html`<span class="etiquette pris">Déjà pris ici</span>` : ''}${l.habitat && !l.coin ? html`<span class="etiquette habitat">Habitat favorable</span>` : ''}</p>
    ${m.prises ? html`<p class="mes-donnees"><b>Mes données :</b> ${pluriel(m.prises, nomEspece, auPluriel(nomEspece))} en ${pluriel(m.sorties, 'sortie')} ; la dernière, le ${dateCourte(m.derniere)}.</p>`
      : m.sorties ? html`<p class="mes-donnees"><b>Mes données :</b> ${pluriel(m.sorties, 'sortie')}, pas encore ${/^(l’)/.test(e.le) ? 'd’' : 'de '}${nomEspece}${m.touches ? `, ${pluriel(m.touches, 'touche ou raté', 'touches ou ratés')}` : ''}.</p>` : ''}
    <ul class="puces">${l.raisons.map((r) => html`<li>${r}</li>`)}</ul>
    <p class="confiance c${CONFIANCE[l.confiance]}"><span aria-hidden="true"><i></i><i></i><i></i></span> Niveau de confiance : <b>${l.confiance}</b></p>
    ${[...l.regles, ...l.alertes.map((a) => ALERTES[a]), l.avis && `Écrit sur la carte : « ${l.avis} »`].filter(Boolean).map((t) => html`<p class="attention">${brut(icone('attention'))}<span>${t}</span></p>`)}
    <p class="droit"><b>Accès et droit de pêche à vérifier</b>${l.guide ? ' Eau citée dans le guide 2026, partie exacte à contrôler.' : ''} ${lien(FEDERATION.lien, 'Fédération de pêche de Saône-et-Loire')}${RIVIERES.includes(l.type) || /^darse/i.test(l.nom) ? html`<br>Niveau de l’eau à vérifier : ${lien(VIGICRUES, 'Vigicrues')}` : ''}</p>
    <div class="deux-boutons">${situe ? html`<a class="bouton" href="${itineraire(l)}" target="_blank" rel="noopener">${brut(icone('boussole'))} Itinéraire</a>` : ''}
    ${l.coin || m.coins.length ? html`<a class="bouton" href="#/coin/${(l.coin || m.coins[0]).id}">Voir mon coin</a>` : html`<button type="button" class="bouton" data-ajouter="${l.id}">${brut(icone('plus'))} Ajouter à mes coins</button>`}</div></li>`;
}
const ferme = (espece, f, date) => {
  const autres = ['perche', 'gardon', 'carpe', 'breme', 'brochet', 'sandre'].filter((x) => x !== espece && !avisEspece(x, date)).slice(0, 3);
  if (['verifier', 'absent'].includes(f.genre)) return html`<p class="avis-leger" id="a-verifier">${brut(icone('etat-verifier'))}<span><b>${f.texte}</b> ${lien(FEDERATION.dates, 'Dates officielles')}</span></p>`;
  return html`<div class="alerte oui" id="fermee">${brut(icone('attention'))}<div><strong>${especeParId(espece).nom} : ${f.genre === 'partiel' ? 'fermé en partie' : 'pêche probablement fermée'}</strong><p>${f.texte}</p><p class="petit">Dates ${anneeDe(date)} de Saône-et-Loire, à confirmer : ${lien(FEDERATION.dates, 'dates officielles')}.</p>
    ${f.genre === 'partiel' || !autres.length ? '' : html`<p><b>Choisis plutôt :</b></p><div class="puces-choix">${autres.map((x) => html`<button type="button" data-espece="${x}">${especeParId(x).nom}</button>`)}</div>`}</div></div>`;
};

/* ---------- Page ---------- */
export async function pageOuAller(params) {
  const m = await lireMemoire(); const connue = (x) => (FICHES[x] ? x : null);
  const espece0 = connue(params.get('espece')) || connue(m.espece) || 'brochet';
  const aujourdhui = jourLocal();
  return {
    onglet: 'journal', titre: 'Où aller ?', retour: '#/journal', memoire: true,
    corps: html`<form id="chercher" novalidate>
      <label class="champ">Poisson<select name="espece">${ESPECES.map((e) => html`<option value="${e.id}" ${e.id === espece0 ? 'selected' : ''}>${e.nom}</option>`)}</select></label>
      ${choixLieu('Point de départ', 'Seul un point arrondi (environ 1 km) et la distance partent vers OpenStreetMap. Tes prises et tes coins précis restent dans ce téléphone.')}
      <fieldset class="champ"><legend>Distance maximale</legend><div class="choix distances">${DISTANCES.map((d) => html`<label><input type="radio" name="km" value="${d}" ${d === m.km ? 'checked' : ''}><span>${d} km</span></label>`)}</div></fieldset>
      <label class="champ">Quel jour ?<input type="date" name="date" value="${aujourdhui}"></label>
      <button class="bouton prise">${brut(icone('boussole'))} Chercher</button></form>
      <div id="resultats" aria-live="polite"></div>`,
    apres(page) {
      const f = page.querySelector('#chercher'); const zone = page.querySelector('#resultats'); let lieu = null; let tour = 0; let montres = []; let dernier = null;
      const choix = () => ({ espece: f.espece.value, km: Number(f.km.value) || 10, date: f.date.value || aujourdhui, depart: lieu?.lieu() || null });
      async function montrer(c, { lieux, le, avis }) {
        const moi = tour; const [d, coins] = await Promise.all([charger(), lireCoins()]); if (moi !== tour || !zone.isConnected) return;
        dernier = [c, { lieux, le, avis }]; const ici = !c.depart || dans71(c.depart); const fe = ici ? avisEspece(c.espece, c.date) : null;
        montres = classer(lieux, { espece: c.espece, depart: c.depart, kmMax: c.km, date: c.date, donnees: { ...d, coins } });
        const nom = especeParId(c.espece).nom;
        zone.innerHTML = html`${fe ? ferme(c.espece, fe, c.date) : ''}${avis ? html`<p class="attention">${brut(icone('attention'))}<span>${avis}</span></p>` : ''}
          ${montres.length ? html`<h2>${nom} : ${pluriel(montres.length, 'endroit')}</h2>${c.depart ? html`<p class="petit">${[`Depuis : ${c.depart.nom}`, `${c.km} km au plus, à vol d’oiseau`, le && `carte du ${dateCourte(le)}`].filter(Boolean).join(' · ')}</p>` : ''}
            <ol class="endroits">${montres.map((l, i) => carteLieu(l, i + 1, c.espece))}</ol>
            <section class="carte petit-guide"><p><b>Habitat favorable</b> est déduit de la carte : ce n’est pas la preuve que le poisson est là. <b>Déjà pris ici</b> vient de tes prises.</p><p><b>Confiance</b> bonne : au moins 2 prises à toi. Moyenne : une prise à toi, ou un milieu qui convient dans une eau où la pêche est signalée. Faible : la carte seule.</p>${ici ? '' : html`<p>Ce départ semble hors de Saône-et-Loire : les dates peuvent changer, demande à la fédération du département.</p>`}</section>`
            : html`<div class="carte" id="aucun"><h2>Aucun endroit trouvé</h2><p>${c.km < 30 && navigator.onLine !== false ? 'Je n’invente rien : la carte ne montre pas d’endroit adapté ici. Essaie une distance plus grande ou un autre poisson.' : 'Je n’invente rien : je n’ai pas d’endroit à te proposer. Essaie un autre départ ou un autre poisson, ou enregistre un coin.'}</p>${coins.length ? html`<a class="bouton" href="#/coins">Voir mes coins</a>` : ''}</div>`}
          <section class="carte astuce"><h2>Une fois sur place</h2><p>Les postes à chercher et comment pêcher en ce moment.</p><a class="bouton principal" href="#/postes/${c.espece}?date=${c.date}">Voir les postes : ${nom}</a></section>
          <p class="petit credit-carte">${lien('https://www.openstreetmap.org/copyright', '© OpenStreetMap')}</p>`;
      }
      async function chercher() {
        const moi = ++tour; const c = choix(); const memo = await lireMemoire(); const coins = await lireCoins();
        const horsLigne = navigator.onLine === false; const z = zoneConnue(memo, c.depart, c.km);
        if (!c.depart && !horsLigne) { message('Choisis un point de départ.'); page.querySelector('#lieu-meteo').scrollIntoView({ block: 'center' }); return; }
        const reponse = (lieux, le, avis) => montrer(c, { lieux, le, avis });
        await garder({ ...memo, espece: c.espece, km: c.km, depart: c.depart || memo.depart }); if (moi !== tour) return;
        if (z && (horsLigne || Date.now() - z.le < FRAIS)) { await reponse(z.lieux, z.le, horsLigne ? 'Pas de réseau : voici la dernière carte gardée, avec tes coins.' : ''); return amener(); }
        if (horsLigne) { await reponse([], null, coins.length ? 'Pas de réseau : je te propose tes coins enregistrés.' : 'Pas de réseau, et aucun coin enregistré pour l’instant.'); return amener(); }
        const b = f.querySelector('.prise'); b.disabled = true; zone.innerHTML = html`<div class="carte attente" id="recherche">${brut(icone('sablier'))}<p><b>Je regarde la carte…</b><br>Cela peut prendre une minute. Le service est gratuit et partagé.</p></div>`; amener();
        try {
          const d = await demanderCarte(c.depart, c.km, () => { const t = zone.querySelector('#recherche p'); if (t && moi === tour) t.innerHTML = html`<b>Le service est très demandé…</b><br>Je réessaie tout seul dans quelques secondes. Garde cette page ouverte.`; }); const lieux = lireCarte(d, c.depart, c.km); const le = Date.now();
          const neuf = { depart: c.depart, km: c.km, le, lieux }; const avant = (await lireMemoire());
          await garder({ ...avant, zones: [neuf, ...avant.zones.filter((x) => !(memePoint(x.depart, c.depart) && x.km <= c.km))].slice(0, 3) });
          if (moi === tour) await reponse(lieux, le, '');
        } catch (e) {
          console.warn(e); if (moi !== tour) return;
          if (z) await reponse(z.lieux, z.le, 'La carte ne répond pas : voici la dernière gardée, avec tes coins.');
          else await reponse([], null, `La carte ne répond pas pour l’instant. Réessaie dans quelques minutes${coins.length ? ' : en attendant, voici tes coins' : ''}.`);
        } finally { b.disabled = false; }
      }
      const amener = () => zone.scrollIntoView({ block: 'start', behavior: 'smooth' });
      brancherLieu(page, m.depart, 'Choisis un de tes coins ou une commune.').then((x) => {
        lieu = x;
        // À l'ouverture : les derniers résultats, sans rien redemander
        const c = choix(); const z = zoneConnue(m, c.depart, c.km); if (z && !tour) montrer(c, { lieux: z.lieux, le: z.le, avis: '' });
      });
      f.addEventListener('submit', (e) => { e.preventDefault(); if (lieu) chercher().catch((err) => { console.error(err); message('Recherche impossible. Réessaie.'); }); });
      zone.addEventListener('click', async (e) => {
        const autre = e.target.closest('[data-espece]')?.dataset.espece; if (autre) { f.espece.value = autre; chercher().catch((err) => console.error(err)); return; }
        const b = e.target.closest('[data-ajouter]'); if (!b || b.disabled) return; b.disabled = true;
        const l = montres.find((x) => x.id === b.dataset.ajouter); const coins = await lireCoins(); const libre = (n) => !coins.some((c) => memeLieu(c.nom, n));
        let nom = l.nom; if (!libre(nom) && l.pres) nom = `${l.nom} (${l.pres})`; for (let i = 2; !libre(nom); i++) nom = `${l.nom} ${i}`;
        const t = Date.now();
        try {
          await ecrire([['mettre', 'lieux', { id: nouvelId(), nom: nom.slice(0, 80), note: 'Trouvé avec « Où aller ? » (© OpenStreetMap). Accès et droit de pêche à vérifier.', gps: { lat: l.lat, lon: l.lon, precision: Math.max(50, l.rayon || 0) }, creeLe: t, modifieLe: t }]]);
          message('Ajouté à tes coins.'); await montrer(...dernier);
        } catch (err) { console.error(err); b.disabled = false; message('Impossible d’enregistrer. Réessaie.'); }
      });
    },
  };
}

/* ---------- Une fois sur place ---------- */
export async function pagePostes(id, params) {
  const f = FICHES[id]; if (!f) return null;
  const e = especeParId(id); const jour = /^\d{4}-\d\d-\d\d$/.test(params.get('date') || '') ? params.get('date') : jourLocal();
  const s = ['0', '1', '2', '3'].includes(params.get('saison')) ? Number(params.get('saison')) : saisonDe(jour);
  const [boite, d] = await Promise.all([lireBoite(), charger()]);
  const postes = s === 0 ? f.hiver : f.postes; const [geste, conseils] = f.tech[s];
  const enCours = s === saisonDe(jour); const limite = enCours && leurres(jour).code === 'limite'; const permis = limite ? conseils.filter((a) => !RISQUE_BROCHET.test(a)) : conseils;
  const aMoi = boite.filter((x) => ['moi', 'emprunte'].includes(x.etat)); const trouve = aMoi.filter((x) => permis.some((a) => MOTS[a]?.test(x.nom.toLocaleLowerCase('fr'))));
  const appats = statistiques(d, id).appats.slice(0, 2); const fe = enCours ? avisEspece(id, jour) : null;
  const adresse = (n) => `#/postes/${id}?date=${jour}&saison=${n}`;
  return {
    onglet: 'poissons', titre: `Postes : ${e.nom}`, retour: `#/ou-aller?espece=${id}`,
    corps: html`${!fe ? '' : ['ferme', 'partiel'].includes(fe.genre) ? html`<p class="attention">${brut(icone('attention'))}<span><b>${fe.genre === 'partiel' ? 'Fermé en partie.' : 'Probablement fermé en ce moment.'}</b> ${fe.texte} À vérifier.</span></p>` : html`<p class="avis-leger">${brut(icone('etat-verifier'))}<span>${fe.texte}</span></p>`}
      <nav class="saisons" aria-label="Saison">${SAISONS.map((n, i) => html`<a href="${adresse(i)}" ${i === s ? 'aria-current="true"' : ''}>${n}</a>`)}</nav>
      <figure class="cadre-schema">${brut(schemaPostes(postes))}</figure>
      <ol class="postes">${postes.map((p) => html`<li><b>${POSTES[p][0]}</b><p>${POSTES[p][1]}</p></li>`)}</ol>
      ${s === 0 ? html`<p class="petit">En hiver, commence par les zones les plus profondes et les plus lentes.</p>` : ''}
      <section class="carte"><h2>Comment pêcher</h2><p>${geste}</p>
        ${limite && RISQUE_BROCHET.test(conseils.join()) ? html`<p class="attention">${brut(icone('attention'))}<span>Pendant la fermeture du brochet, le vif, le poisson mort et la plupart des leurres sont interdits en 2e catégorie, même pour un autre poisson. ${lien(FEDERATION.dates, 'À vérifier')}.</span></p>` : ''}
        <h3>Appâts et leurres</h3>${permis.length ? html`<p class="pastilles">${permis.map((a) => html`<span>${a}</span>`)}</p>` : html`<p>Attends la réouverture, ou choisis un autre poisson.</p>`}
        ${permis.includes('Vif') ? html`<p class="petit">Le vif est interdit à certains endroits : demande avant.</p>` : ''}</section>
      <section class="carte" id="mon-materiel"><h2>Avec mon matériel</h2>${trouve.length ? html`<p>Dans ta boîte :</p><ul class="puces">${trouve.map((x) => html`<li>${x.nom}</li>`)}</ul>` : html`<p>${aMoi.length ? 'Rien dans ta boîte ne correspond à ces conseils.' : 'Ta boîte à pêche est vide pour l’instant.'}</p><a class="bouton" href="#/boite">Ouvrir ma boîte</a>`}
        ${appats.length ? html`<p><b>Ce qui a déjà marché pour toi :</b> ${appats.map((a) => `${a.nom} (${pluriel(a.nb, 'prise')})`).join(', ')}.</p>` : ''}</section>
      <p class="petit">Conseils généraux pour l’espèce. Ils ne disent pas si le poisson est présent ici. Ne marche jamais sur une berge glissante ou un étang gelé.</p>
      <a class="bouton" href="#/poisson/${id}">Voir la fiche : ${e.nom}</a>`,
  };
}

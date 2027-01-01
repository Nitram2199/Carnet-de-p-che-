// Tout ce qui montre la météo : carte de la sortie, résumé des prises, alerte, choix du lieu et corrections.
import { html, brut, message, dateCourte, heure as heureTel, fr } from './outils.js';
import { icone } from './dessins.js';
import { toutLire, lire, modifier } from './base.js';
import { meteoDe, panne, synchroniser, chercherCommune, lieuArrondi, heureParis, jourParis, instantParis, alerteDe, sortieEnCours, genreDe, JOURS_PREVUS } from './meteo.js';
import { especeParId } from './especes.js';
import { ERREURS_GPS } from './page-bonus.js';

// Relevés en mémoire, relus par charger() avant chaque page
let tous = new Map();
export const retenirMeteos = (l) => { tous = new Map(l.map((m) => [m.id, m])); return tous; };

const POINTS = ['Nord', 'Nord-est', 'Est', 'Sud-est', 'Sud', 'Sud-ouest', 'Ouest', 'Nord-ouest'];
const pointDe = (deg) => POINTS[Math.round(deg / 45) % 8];
const TENDANCES = { monte: 'monte', stable: 'stable', baisse: 'baisse' };
const COURT = { monte: 'pression en hausse', stable: 'pression stable', baisse: 'pression en baisse' };
const ENTIER = (v) => fr(Math.round(v)).replace(/^-0$/, '0');
// Codes météo internationaux (OMM) utilisés par Open-Meteo
function ciel(code, t) {
  const h = Number(heureParis(t * 1000).slice(0, 2)); const nuit = h < 6 || h >= 22;
  if (code === null) return ['meteo', ''];
  if (code <= 1) return [nuit ? 'lune' : 'soleil', code ? 'Plutôt dégagé' : 'Ciel dégagé'];
  if (code === 2) return ['meteo', 'Quelques nuages']; if (code === 3) return ['nuage', 'Couvert'];
  if (code <= 48) return ['brouillard', code === 48 ? 'Brouillard givrant' : 'Brouillard'];
  if (code <= 57) return ['pluie', [56, 57].includes(code) ? 'Bruine verglaçante' : 'Bruine']; if (code <= 65) return ['pluie', code === 65 ? 'Forte pluie' : code === 61 ? 'Pluie légère' : 'Pluie'];
  if (code <= 67) return ['pluie', 'Pluie verglaçante']; if (code <= 77) return ['neige', 'Neige'];
  if (code <= 82) return ['pluie', code === 82 ? 'Fortes averses' : 'Averses']; if (code <= 86) return ['neige', 'Averses de neige'];
  return ['orage', code === 95 ? 'Orage' : 'Orage avec grêle'];
}

/* ---------- Résumé court ---------- */
export function resumeMeteo(x) {
  const { v, rien, attente, lointain } = meteoDe(x, tous);
  if (rien) return attente && !lointain ? 'Météo en attente' : '';
  return [v.temp !== null && `${ENTIER(v.temp)} °C`, v.vent !== null && `vent ${ENTIER(v.vent)} km/h`, v.tendance && COURT[v.tendance]].filter(Boolean).join(', ') || 'Météo notée';
}
// Pour l'image à partager : le ciel, la température et le vent, sans jamais nommer le lieu
export function meteoPartage(s) {
  const { v, t } = meteoDe(s, tous); const note = s.meteo?.ciel?.join(', ') || s.meteo?.texte || '';
  return [note || ciel(v.code, t)[1], v.temp !== null && `${ENTIER(v.temp)} °C`, v.vent !== null && `vent ${ENTIER(v.vent)} km/h`].filter(Boolean).join(', ');
}
export const lienMeteo = (x) => `#/meteo/${genreDe(x)}/${x.id}`;
export const lireMeteo = (x) => meteoDe(x, tous);

/* ---------- Carte en haut de la sortie ---------- */
const ATTENTE = { reseau: 'Pas de réseau. Elle se remplira toute seule à la prochaine ouverture avec connexion.', service: 'Open-Meteo ne répond pas pour l’instant. Je réessaierai tout seul.', ok: 'Je la demande. Elle s’affichera toute seule.' };
export function carteMeteo(s) {
  const e = meteoDe(s, tous); const { v, main, lieu } = e;
  const modifierLien = (t) => html`<a class="bouton" href="${lienMeteo(s)}">${brut(icone('meteo'))} ${t}</a>`;
  if (!e.auto && !lieu && !main.size) return html`<section class="carte-meteo vide" id="meteo"><p><b>Météo</b><br>Choisis un lieu et je m’occupe du reste.</p>${modifierLien('Compléter la météo')}</section>`;
  const attente = !e.auto ? html`<p class="attente">${brut(icone('sablier'))}<span><b>${e.lointain ? 'Météo à venir' : lieu ? 'Météo en attente' : 'Météo à compléter'}</b><br>${e.lointain ? `La prévision arrivera ${JOURS_PREVUS} jours avant la sortie.` : lieu ? (e.attente ? ATTENTE[panne()] : 'Choisis à nouveau le lieu : sa position n’était pas dans la sauvegarde.') : 'Choisis un lieu pour la remplir automatiquement.'}</span></p>` : '';
  const [ic, mot] = ciel(v.code, e.t); const note = (c) => (main.has(c) ? html` <i class="main" title="Noté à la main">${brut(icone('crayon'))}<span class="cache-visuel">noté à la main</span></i>` : '');
  const cases = [
    ['ressenti', 'Ressenti', 'thermo', v.ressenti !== null && `${ENTIER(v.ressenti)} °C`], ['vent', 'Vent', 'vent', v.vent !== null && `${ENTIER(v.vent)} km/h`], ['rafales', 'Rafales', 'vent', v.rafales !== null && `${ENTIER(v.rafales)} km/h`],
    ['direction', 'Vent de', 'boussole', v.direction !== null && pointDe(v.direction)], ['pluie', 'Pluie', 'goutte', v.pluie !== null && `${fr(v.pluie)} mm`], ['nuages', 'Nuages', 'nuage', v.nuages !== null && `${ENTIER(v.nuages)} %`],
    ['pression', 'Pression', 'pression', v.pression !== null && `${Math.round(v.pression)} hPa`], ['tendance', 'Sur 3 heures', v.tendance || 'stable', v.tendance && TENDANCES[v.tendance]], ['lever', 'Lever', 'lever', v.lever?.replace(':', '\u00a0h\u00a0')], ['coucher', 'Coucher', 'coucher', v.coucher?.replace(':', '\u00a0h\u00a0')],
  ].filter(([, , , t]) => t);
  return html`<section class="carte-meteo" id="meteo" aria-label="Météo de la sortie">
    ${e.rien ? '' : html`<div class="meteo-haut">${brut(icone(ic))}<p>${v.temp !== null ? html`<strong>${ENTIER(v.temp)} °C${note('temp')}</strong>` : ''}<span>${mot}</span><small>${[lieu?.nom, `vers ${Number(heureParis(e.t * 1000).slice(0, 2))}\u00a0h`, e.prevision && 'prévision'].filter(Boolean).join(' · ')}</small></p></div>
    ${cases.length ? html`<dl class="meteo-grille">${cases.map(([c, nom, i, t]) => html`<div>${brut(icone(i))}<dt>${nom}</dt><dd>${t}${note(c)}</dd></div>`)}</dl>` : ''}`}
    ${attente}${modifierLien(e.auto ? 'Corriger la météo' : 'Compléter la météo')}</section>`;
}

/* ---------- Alerte ---------- */
export async function afficherAlerte() {
  const zone = document.getElementById('alerte-meteo');
  const [sorties, releves] = await Promise.all([toutLire('sorties'), toutLire('meteo')]);
  const m = new Map(releves.map((x) => [x.id, x])); const s = sortieEnCours(sorties, m); const a = s && alerteDe(m.get(s.id).previsions);
  const contenu = a ? String(html`${brut(icone(a.orage ? 'orage' : 'vent'))}<div><strong>${[a.orage && `Orage prévu ${a.orage}`, a.rafales && `${a.orage ? 'rafales' : 'Rafales'} jusqu’à ${a.rafales.max} km/h ${a.rafales.quand}`].filter(Boolean).join(', ')}</strong><p>${a.orage ? 'Range ta canne, éloigne-toi de l’eau et des arbres, et mets-toi à l’abri.' : 'Éloigne-toi des arbres et du bord de l’eau.'}</p><small>Prévision Open-Meteo de ${a.le.replace(':', '\u00a0h\u00a0')}. Elle ne remplace pas <a href="https://vigilance.meteofrance.fr/" target="_blank" rel="noopener">Météo-France</a>.</small></div>`) : '';
  if (zone.dataset.contenu !== contenu) { zone.dataset.contenu = contenu; zone.innerHTML = contenu; }
  zone.hidden = !contenu;
}

/* ---------- Choix du lieu (formulaire de sortie et page météo) ---------- */
export const choixLieu = (titre, aide) => html`<div class="champ" id="lieu-meteo"><span>${titre}</span><p class="lieu-choisi" aria-live="polite"></p>
  <button type="button" class="bouton" data-position>${brut(icone('lieu'))} Ma position</button><div class="puces-choix" data-coins></div>
  <div class="ajout"><input data-commune autocomplete="off" enterkeyhint="search" maxlength="80" aria-label="Chercher une commune" placeholder="Ou une commune"><button type="button" class="bouton" data-chercher>Chercher</button></div>
  <ul class="communes" aria-live="polite"></ul><p class="petit">${aide}</p></div>`;
export const blocLieu = choixLieu('Lieu pour la météo', 'Facultatif. Seule une position arrondie (environ 1 km) part vers Open-Meteo. Tes coins précis restent dans ce téléphone.');
const memeNom = (a, b) => (a || '').trim().toLocaleLowerCase('fr') === (b || '').trim().toLocaleLowerCase('fr');

// Renvoie { lieu(), suivre(nom) } : suivre choisit tout seul le coin qui porte le nom tapé
export async function brancherLieu(page, depart, sansLieu = 'Choisis un coin ou une commune, ou continue sans météo.') {
  const z = page.querySelector('#lieu-meteo'); const el = (s) => z.querySelector(s);
  let lieu = depart || null; let suivi = false; let essai = 0;
  const coins = (await toutLire('lieux')).filter((c) => c.gps).sort((a, b) => a.nom.localeCompare(b.nom, 'fr'));
  const depuisCoin = (c) => lieuArrondi({ source: 'coin', nom: c.nom, lat: c.gps.lat, lon: c.gps.lon });
  const montrer = () => {
    el('.lieu-choisi').innerHTML = lieu ? html`${brut(icone('lieu'))} <b>${lieu.nom}</b>${lieu.detail ? html` <small>${lieu.detail}</small>` : ''} <button type="button" class="lien" data-oter>Retirer</button>` : '';
    el('[data-coins]').innerHTML = html`${coins.map((c) => html`<button type="button" data-coin="${c.id}" aria-pressed="${lieu?.source === 'coin' && memeNom(lieu.nom, c.nom)}">${c.nom}</button>`)}`;
  };
  const choisir = (l, auto = false) => { essai++; lieu = l; suivi = auto; el('.communes').innerHTML = ''; montrer(); };
  montrer();
  const chercher = async () => {
    const nom = el('[data-commune]').value.trim(); const liste = el('.communes'); const moi = ++essai;
    if (nom.length < 2) { message('Écris le nom de la commune.'); return; }
    if (navigator.onLine === false) { liste.innerHTML = html`<li>Pas de réseau pour chercher. « Ma position » et tes coins marchent quand même.</li>`; return; }
    liste.innerHTML = html`<li>Je cherche…</li>`;
    try {
      const l = await chercherCommune(nom); if (moi !== essai) return;
      liste.innerHTML = l.length ? html`${l.map((c, i) => html`<li><button type="button" class="bouton" data-i="${i}"><b>${c.nom}</b>${c.detail ? html`<small>${c.detail}</small>` : ''}</button></li>`)}` : html`<li>Aucune commune trouvée. Vérifie l’orthographe.</li>`;
      liste.onclick = (e) => { const b = e.target.closest('[data-i]'); if (b) { choisir(l[b.dataset.i]); el('[data-commune]').value = ''; } };
    } catch (e) { console.warn(e); if (moi === essai) liste.innerHTML = html`<li>La recherche ne répond pas. Réessaie plus tard : tes coins et « Ma position » marchent quand même.</li>`; }
  };
  el('[data-commune]').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); chercher(); } });
  z.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if ('oter' in b.dataset) choisir(null);
    else if (b.dataset.coin) choisir(depuisCoin(coins.find((c) => c.id === b.dataset.coin)));
    else if ('chercher' in b.dataset) chercher();
    else if ('position' in b.dataset) {
      // La position n'est demandée qu'ici, sur appui
      if (!navigator.geolocation) { message('Ce téléphone ne donne pas sa position.'); return; }
      const avant = b.innerHTML; b.disabled = true; b.textContent = 'Je cherche…'; const moi = ++essai; const remettre = () => { b.disabled = false; b.innerHTML = avant; };
      navigator.geolocation.getCurrentPosition(({ coords }) => { remettre(); if (moi === essai) { choisir(lieuArrondi({ source: 'position', nom: 'Ma position', lat: coords.latitude, lon: coords.longitude })); message('Position notée.'); } },
        (err) => { remettre(); message(err.code === 1 ? `Position refusée. ${sansLieu}` : ERREURS_GPS[err.code] || ERREURS_GPS[2]); }, { enableHighAccuracy: false, timeout: 15000, maximumAge: 300000 });
    }
  });
  return { lieu: () => lieu, suivre(nom) { if (lieu && !suivi) return; const c = nom && coins.find((x) => memeNom(x.nom, nom)); if (c) choisir(depuisCoin(c), true); else if (suivi) choisir(null); } };
}
// Range le lieu et l'heure sans toucher aux valeurs saisies
export const noterLieu = (id, genre, lieu, heure) => modifier('meteo', id, (m) => {
  if (!m && !lieu) return null;
  const meme = JSON.stringify([m?.lieu || null, m?.heure]) === JSON.stringify([lieu || null, heure ?? m?.heure]);
  return meme ? null : { ...(m || { id, genre }), lieu: lieu || null, ...(heure && { heure }), modifieLe: Date.now() };
});

/* ---------- Page « Météo » : lieu, heure et corrections ---------- */
const MESURES = [['temp', 'Température (°C)', -60, 60], ['ressenti', 'Ressenti (°C)', -80, 70], ['vent', 'Vent (km/h)', 0, 300], ['rafales', 'Rafales (km/h)', 0, 400], ['pluie', 'Pluie (mm)', 0, 500], ['nuages', 'Nuages (%)', 0, 100], ['pression', 'Pression (hPa)', 850, 1100]];
const lireNombre = (t) => { t = t.trim().replace(',', '.').replace('−', '-'); return t === '' ? null : /^[-+]?(\d+\.?\d*|\.\d+)$/.test(t) ? Number(t) : NaN; };
export async function pageMeteo(genre, id) {
  const magasin = { sortie: 'sorties', prise: 'prises', touche: 'touches' }[genre]; const x = await lire(magasin, id); if (!x) return null;
  const [prises, touches, releves] = await Promise.all(['prises', 'touches', 'meteo'].map(toutLire)); retenirMeteos(releves);
  const sortie = genre === 'sortie'; const m = tous.get(id);
  // Heure proposée : celle de la première prise ou touche, sinon 10 h
  const premiere = sortie && !m?.heure ? [...prises, ...touches].filter((p) => p.sortieId === id && jourParis(Date.parse(p.date)) === x.date).map((p) => p.date).sort()[0] : null;
  const heure0 = m?.heure || (premiere ? heureParis(Date.parse(premiere)) : '10:00');
  const { v, lieu, main, auto } = meteoDe(x, tous); const retour = sortie ? `#/sortie/${id}` : genre === 'prise' ? `#/prise/${id}` : `#/touche/${id}`;
  const depart = Object.fromEntries([...MESURES.map(([c]) => [c, v[c] === null ? '' : fr(v[c]).replace(/\s/g, '')]), ['direction', v.direction === null ? '' : String(Math.round(v.direction / 45) % 8 * 45)], ['tendance', v.tendance || ''], ['lever', v.lever || ''], ['coucher', v.coucher || '']]);
  const aide = (c) => (main.has(c) ? html`<small>Noté par toi${auto?.[c] != null ? '. Vide le champ pour reprendre la valeur automatique' : ''}.</small>` : '');
  const choix = (c, nom, l) => html`<label class="champ">${nom}<select name="${c}"><option value="">${main.has(c) ? 'Valeur automatique' : 'Pas noté'}</option>${l.map(([val, t]) => html`<option value="${val}" ${depart[c] === val ? 'selected' : ''}>${t}</option>`)}</select>${aide(c)}</label>`;
  return {
    onglet: 'journal', titre: 'Météo', retour, formulaire: true,
    corps: html`<form id="formulaire" novalidate><p class="quand">${sortie ? x.lieu || 'Sortie' : genre === 'prise' ? especeParId(x.especeId).nom : x.type === 'rate' ? 'Raté' : 'Touche'}, ${dateCourte(sortie ? `${x.date}T12:00` : x.date)}${sortie ? '' : ` à ${heureTel(x.date)}`}</p>
      ${blocLieu}${sortie ? html`<label class="champ">Heure de la sortie<input type="time" name="heure" value="${heure0}"></label>` : ''}
      <details class="corrections" ${main.size || auto ? 'open' : ''}><summary>Corriger à la main</summary><p class="petit">Ce que tu écris ici ne sera jamais remplacé.</p>
      ${MESURES.map(([c, nom]) => html`<label class="champ">${nom}<input name="${c}" autocomplete="off" value="${depart[c]}" placeholder="Pas noté">${aide(c)}</label>`)}
      ${choix('direction', 'Le vent vient du', POINTS.map((p, i) => [String(i * 45), p]))}${choix('tendance', 'Pression sur 3 heures', [['monte', 'Elle monte'], ['stable', 'Elle est stable'], ['baisse', 'Elle baisse']])}
      ${sortie ? ['lever', 'coucher'].map((c) => html`<label class="champ">${c === 'lever' ? 'Lever' : 'Coucher'} du soleil<input type="time" name="${c}" value="${depart[c]}">${aide(c)}</label>`) : ''}</details>
      <p class="petit">Données météo : Open-Meteo. Heures de Paris.</p></form>`,
    apres(page, aller) {
      const f = page.querySelector('form'); let occupe = false; let zone = null;
      brancherLieu(page, lieu).then((r) => { zone = r; if (sortie && !lieu) r.suivre(x.lieu); });
      f.addEventListener('submit', async (ev) => {
        ev.preventDefault(); if (occupe || !zone) return;
        // Seuls les champs réellement changés deviennent des valeurs « à la main »
        const change = {};
        for (const [c, nom, min, max] of MESURES) {
          if (f[c].value.trim() === depart[c]) continue;
          const n = lireNombre(f[c].value);
          if (Number.isNaN(n) || (n !== null && (n < min || n > max))) { page.querySelector('.corrections').open = true; message(`${nom} : vérifie le nombre.`); f[c].focus(); return; }
          change[c] = n;
        }
        for (const c of ['direction', 'tendance', ...(sortie ? ['lever', 'coucher'] : [])]) if (f[c].value !== depart[c]) change[c] = f[c].value === '' ? null : c === 'direction' ? Number(f[c].value) : f[c].value;
        occupe = true;
        try {
          if (sortie && 'temp' in change) { const t = change.temp; delete change.temp; await modifier('sorties', id, (s) => s && { ...s, meteo: { ...s.meteo, temperature: t === null ? '' : String(t) }, modifieLe: Date.now() }); }
          const choisi = zone.lieu(); const herite = !sortie && JSON.stringify(choisi) === JSON.stringify(lieu) && !m?.lieu;
          if (!herite) await noterLieu(id, genre, choisi, sortie ? f.heure.value || heure0 : null);
          if (Object.keys(change).length) await modifier('meteo', id, (r) => { const s = { ...r?.saisie, ...change }; for (const c in s) if (s[c] === null) delete s[c]; return { ...(r || { id, genre, lieu: null, ...(sortie && { heure: f.heure.value || heure0 }) }), saisie: s, modifieLe: Date.now() }; });
          synchroniser({ insister: true }); message('Météo enregistrée.'); aller(retour);
        } catch (e) { console.error(e); message('Impossible d’enregistrer. Réessaie.'); } finally { occupe = false; }
      });
    },
  };
}

/* ---------- Statistiques ---------- */
const TRANCHES = {
  temp: [['Moins de 5 °C', -99, 5], ['5 à 10 °C', 5, 10], ['10 à 15 °C', 10, 15], ['15 à 20 °C', 15, 20], ['20 à 25 °C', 20, 25], ['25 °C et plus', 25, 99]],
  vent: [['Moins de 10 km/h', 0, 10], ['10 à 20 km/h', 10, 20], ['20 à 30 km/h', 20, 30], ['30 km/h et plus', 30, 999]],
  pression: [['Moins de 1010 hPa', 0, 1010], ['1010 à 1020 hPa', 1010, 1020], ['1020 hPa et plus', 1020, 2000]],
};
export const MINIMUM = 10;
export function statsMeteo(prises, releves = tous) {
  const l = prises.map((p) => meteoDe(p, releves).v); const compte = (c, tr) => { const ok = l.filter((v) => v[c] !== null); return { total: ok.length, lignes: tr.map(([nom, de, a]) => ({ nom, nb: ok.filter((v) => v[c] >= de && v[c] < a).length })) }; };
  const t = l.filter((v) => v.tendance);
  return { temp: compte('temp', TRANCHES.temp), vent: compte('vent', TRANCHES.vent), pression: compte('pression', TRANCHES.pression), tendance: { total: t.length, lignes: [['En hausse', 'monte'], ['Stable', 'stable'], ['En baisse', 'baisse']].map(([nom, k]) => ({ nom, nb: t.filter((v) => v.tendance === k).length })) } };
}
export function cartesStatsMeteo(prises, barres) {
  const s = statsMeteo(prises); const peu = (x) => html`<p>Pas encore assez de données.</p><p class="petit">${x.total} ${x.total > 1 ? 'prises' : 'prise'} avec météo sur ${MINIMUM}.</p>`; const voir = (x) => (x.total < MINIMUM ? peu(x) : barres(x.lignes));
  return html`<section class="carte" id="stats-meteo"><h2>Selon la température</h2>${voir(s.temp)}<h2>Selon le vent</h2>${voir(s.vent)}<h2>Selon la pression</h2>${voir(s.pression)}${s.pression.total >= MINIMUM && s.tendance.total >= MINIMUM ? html`<h3>Et sa tendance sur 3 heures</h3>${barres(s.tendance.lignes)}` : ''}
    <p class="petit">Ces chiffres montrent aussi les jours où tu pêches le plus, pas seulement ceux où ça mord.</p></section>`;
}

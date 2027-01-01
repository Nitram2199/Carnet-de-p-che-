// Calendrier de pêche : aujourd'hui, frise de l'année, mois, rappels, carte de pêche et agenda.
import { html, brut, message, jourLocal, belleDate, pluriel, fr } from './outils.js';
import { icone } from './dessins.js';
import { ESPECES } from './especes.js';
import { lire, ecrire } from './base.js';
import { charger } from './donnees.js';
import { remettreFichier } from './sauvegarde.js';
import { FEDERATION } from './guide71.js';
import { CATEGORIES, ETATS, anneeDe, donneesDe, enMots, sansAnnee, periodes, periodesLeurres, etat, leurres, phrase, detail, changements, verbe, bientot, agenda } from './calendrier.js';

/* ---------- Mes choix : catégorie et cartes prises (jamais le numéro) ---------- */
const MES_CHOIX = 'calendrier';
export const lireChoix = async () => { const c = await lire('reglages', MES_CHOIX).catch(() => null); return { cat: c?.cat === 1 ? 1 : 2, cartes: Array.isArray(c?.cartes) ? c.cartes : [] }; };
const garder = async (f) => { const c = f(await lireChoix()); await ecrire([['mettre', 'reglages', { ...c, id: MES_CHOIX }]]); return c; };
const cocherCarte = (annee, oui) => garder((c) => ({ ...c, cartes: [...c.cartes.filter((a) => a !== annee), ...(oui ? [annee] : [])] }));

const lien = (url, t) => html`<a href="${url}" target="_blank" rel="noopener">${t}</a>`;
export const marqueEtat = (code, mot = ETATS[code]) => html`<span class="etat ${code}">${brut(icone(`etat-${code}`))}<span>${mot}</span></span>`;
const caseCarte = (annee, prise) => html`<label class="case-carte"><input type="checkbox" data-carte="${annee}" ${prise ? 'checked' : ''}><span>J’ai ma carte ${annee}</span></label>`;
const delai = (n) => (n === 0 ? 'aujourd’hui' : n === 1 ? 'demain' : `dans ${n} jours`);

/* ---------- Rappels à l'ouverture de l'application ---------- */
export async function rappels() {
  const c = await lireChoix(); const jour = jourLocal(); const annee = anneeDe(jour); const d = donneesDe(annee); const proches = bientot(jour, c.cat, ESPECES);
  return html`<section class="carte rappels" id="rappels"><h2>À savoir</h2>
    ${c.cartes.includes(annee) ? '' : html`<div class="rappel">${brut(icone('attention'))}<div><b>Carte de pêche ${annee} à prendre</b>${caseCarte(annee, false)}</div></div>`}
    ${proches.map((x) => html`<div class="rappel">${brut(icone('calendrier'))}<div><b>${verbe(x)} ${delai(x.dans)}</b><small>${belleDate(x.jour)}, ${CATEGORIES[c.cat]}</small></div></div>`)}
    <div class="rappel">${brut(icone('etat-verifier'))}<div><b>${d ? (d.statut === 'Confirmé' ? `Dates ${annee} confirmées` : `Dates ${annee} à confirmer`) : `Dates ${annee} non disponibles`}</b></div></div>
    <a class="bouton" href="#/calendrier">${brut(icone('calendrier'))} Calendrier de pêche</a></section>`;
}
export function brancherRappels(page) {
  page.querySelector('#rappels')?.addEventListener('change', async (e) => {
    const a = Number(e.target.dataset.carte); if (!a) return;
    try { await cocherCarte(a, e.target.checked); e.target.closest('.rappel').remove(); message(`Carte ${a} notée. Bonne saison !`); } catch (err) { console.error(err); e.target.checked = false; message('Impossible d’enregistrer. Réessaie.'); }
  });
}

/* ---------- Fiche d'un poisson ---------- */
export async function statutFiche(id) {
  const { cat } = await lireChoix(); const jour = jourLocal(); const annee = anneeDe(jour); const e = etat(id, jour, cat); const d = donneesDe(annee);
  return html`<div class="statut-fiche" id="statut">${marqueEtat(e.code)}<p><b>${phrase(e, detail(id, annee, cat)?.ouvertSur)}</b><br>${detail(id, annee, cat)?.note ? html`${detail(id, annee, cat).note}<br>` : ''}<small>Aujourd’hui, en ${CATEGORIES[cat]}${d ? `. Dates ${annee} : ${(d.especes[id]?.[cat]?.statut || d.statut).toLocaleLowerCase('fr')}` : ` (${annee})`}</small></p></div><a class="bouton" href="#/calendrier">${brut(icone('calendrier'))} Calendrier de pêche</a>`;
}

/* ---------- Lors d'une prise : { graves, legers }, sans jamais bloquer ---------- */
export function avisPrise(id, jour, cat, tailleCm, r) {
  const graves = []; const legers = []; const annee = anneeDe(jour); const e = etat(id, jour, cat);
  if (e.code === 'ferme') graves.push(`Pêche fermée le ${enMots(jour)} en ${CATEGORIES[cat]} (date à confirmer). Remets ce poisson à l’eau tout de suite. En étang privé, demande la règle au propriétaire.`);
  if (e.code === 'lieu') legers.push(`${phrase(e, detail(id, annee, cat).ouvertSur)} (à confirmer). Ailleurs, c’est fermé : remets ce poisson à l’eau.`);
  if (e.code === 'ferme' && detail(id, annee, cat).note) legers.push(detail(id, annee, cat).note);
  if (e.code === 'absent') legers.push(`Dates non disponibles pour ${annee} : vérifie que la pêche est ouverte.`);
  if (e.code === 'verifier') legers.push(`Dates ${annee} à vérifier pour ce poisson en ${CATEGORIES[cat]}.`);
  if (r.tailleMin && tailleCm && tailleCm < r.tailleMin) graves.push(`Trop petit : sous la taille minimale notée (${fr(r.tailleMin)} cm). À relâcher, sauf règle différente du lieu.`);
  if (r.tailleMax && tailleCm > r.tailleMax) legers.push(`Plus de ${fr(r.tailleMax)} cm : selon les lieux, il doit aussi être remis à l’eau.`);
  return { graves, legers };
}

/* ---------- Page ---------- */
const MOIS = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
const ORDRE = ['ouvert', 'ferme', 'lieu', 'verifier', 'absent'];
const joursDans = (annee) => (new Date(Date.UTC(annee, 1, 29)).getUTCMonth() === 1 ? 366 : 365);
const rang = (j) => Math.round((Date.parse(`${j}T12:00:00Z`) - Date.parse(`${j.slice(0, 4)}-01-01T12:00:00Z`)) / 864e5);

function blocAujourdhui(jour, cat) {
  const l = ESPECES.map((e) => ({ e, x: etat(e.id, jour, cat) })); const v = leurres(jour, cat);
  return html`<section class="carte" id="aujourdhui"><h2>Aujourd’hui</h2><p class="petit">${belleDate(jour)}, ${CATEGORIES[cat]}</p>
    ${v.code === 'limite' ? html`<p class="attention">${brut(icone('attention'))}<span><b>Leurres et vif limités jusqu’au ${sansAnnee(v.fin)} inclus.</b> Le vif, le poisson mort et la plupart des leurres sont interdits, même pour un autre poisson. À confirmer.</span></p>` : ''}
    ${ORDRE.map((c) => { const ici = l.filter((y) => y.x.code === c); return ici.length ? html`<div class="groupe-etat" data-etat="${c}">${marqueEtat(c, `${ETATS[c]} (${ici.length})`)}<ul>${ici.map(({ e, x }) => html`<li><a href="#/poisson/${e.id}">${e.nom}</a>${x.suite ? html`<small>${phrase(x, detail(e.id, anneeDe(jour), cat)?.ouvertSur)}</small>` : ''}</li>`)}</ul></div>` : ''; })}</section>`;
}
const ligneFrise = (nom, liste, annee, jour, href, d) => { const n = joursDans(annee);
  return html`<li><p>${href ? html`<a href="${href}">${nom}</a>` : html`<b>${nom}</b>`}<small>${liste.length === 1 ? (liste[0][2] === 'ouvert' ? 'Ouvert toute l’année' : ETATS[liste[0][2]]) : liste.filter(([, , c]) => ['ferme', 'limite', 'lieu'].includes(c)).map(([a, b, c]) => `${c === 'lieu' ? `Ouvert seulement sur ${d.ouvertSur}` : ETATS[c]} du ${sansAnnee(a)} au ${sansAnnee(b)}`).join('. ')}${d?.note ? `. ${d.note}` : ''}</small></p>
    <div class="barre-annee" aria-hidden="true">${liste.map(([a, b, c]) => { const l = ((rang(b) - rang(a) + 1) / n) * 100; return html`<i class="${c}" style="width:${l.toFixed(3)}%">${brut(icone(`etat-${c}`))}${l > 34 ? ETATS[c] : ''}</i>`; })}${anneeDe(jour) === annee ? html`<em style="left:${((rang(jour) + 0.5) / n * 100).toFixed(2)}%"></em>` : ''}</div></li>`; };
function blocFrise(annee, jour, cat) {
  const d = donneesDe(annee);
  return html`<section class="carte" id="frise"><div class="entete-nav"><button type="button" data-annee="-1" aria-label="Année précédente">${brut(icone('retour'))}</button><h2>L’année ${annee}</h2><button type="button" class="suivant" data-annee="1" aria-label="Année suivante">${brut(icone('retour'))}</button></div>
    ${d ? html`<div class="mois-frise" aria-hidden="true">${['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'].map((m) => html`<span>${m}</span>`)}</div>
      <ul class="frise">${ligneFrise('Leurres et vif', periodesLeurres(annee, cat), annee, jour)}${ESPECES.map((e) => ligneFrise(e.nom, periodes(e.id, annee, cat), annee, jour, `#/poisson/${e.id}`, detail(e.id, annee, cat)))}</ul>${anneeDe(jour) === annee ? html`<p class="petit">Le trait rouge marque aujourd’hui.</p>` : ''}`
      : html`<div class="sans-dates">${marqueEtat('absent')}<p>Je n’ai pas les dates ${annee}, et je n’utilise jamais celles d’une autre année.</p></div>`}</section>`;
}
const genreSortie = (s, jour) => (s.date > jour ? 'prevue' : s.date === jour && !s.terminee ? 'jour' : 'passee');
const MOT_SORTIE = { prevue: 'Sortie prévue', jour: 'Sortie du jour', passee: 'Sortie passée' };
function blocMois(mois, jour, cat, sorties) {
  const [a, m] = mois.split('-').map(Number); const premier = `${mois}-01`; const nb = new Date(Date.UTC(a, m, 0)).getUTCDate(); const decalage = (new Date(`${premier}T12:00:00Z`).getUTCDay() + 6) % 7;
  const ici = sorties.filter((s) => s.date.startsWith(mois)).sort((x, y) => x.date.localeCompare(y.date)); const ch = changements(a, cat, ESPECES).filter((x) => x.jour.startsWith(mois));
  const cases = Array.from({ length: nb }, (_, i) => { const j = `${mois}-${String(i + 1).padStart(2, '0')}`; const s = ici.filter((x) => x.date === j); const c = ch.filter((x) => x.jour === j);
    const dit = [belleDate(j), ...s.map((x) => `${MOT_SORTIE[genreSortie(x, jour)]}${x.lieu ? `, ${x.lieu}` : ''}`), ...c.map(verbe)].join('. ');
    const dedans = html`<b>${i + 1}</b><span>${s.length ? brut(icone(genreSortie(s[0], jour) === 'passee' ? 'hamecon' : 'sablier')) : ''}${c.length ? brut(icone('attention')) : ''}</span>`; const classe = ['jour', s.length && genreSortie(s[0], jour), c.length && 'change', j === jour && 'aujourdhui'].filter(Boolean).join(' ');
    return s.length ? html`<a class="${classe}" href="#/sortie/${s[0].id}" aria-label="${dit}">${dedans}</a>` : html`<div class="${classe}" ${c.length || j === jour ? html`role="img" aria-label="${dit}"` : ''}>${dedans}</div>`; });
  return html`<section class="carte" id="mois"><div class="entete-nav"><button type="button" data-mois="-1" aria-label="Mois précédent">${brut(icone('retour'))}</button><h2>${MOIS[m - 1]} ${a}</h2><button type="button" class="suivant" data-mois="1" aria-label="Mois suivant">${brut(icone('retour'))}</button></div>
    <div class="jours" aria-hidden="true">${['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((x) => html`<span>${x}</span>`)}</div><div class="grille-mois">${Array.from({ length: decalage }, () => html`<div class="creux"></div>`)}${cases}</div>
    <p class="legende"><span>${brut(icone('hamecon'))} Sortie passée</span><span>${brut(icone('sablier'))} Sortie prévue</span><span>${brut(icone('attention'))} Date à retenir</span></p>
    ${donneesDe(a) ? '' : html`<p>${marqueEtat('absent')} pour ${a}.</p>`}
    ${ch.length ? html`<h3>Dates à retenir</h3><ul class="puces">${ch.map((x) => html`<li><b>${sansAnnee(x.jour)}</b>, ${verbe(x).replace(/^./, (y) => y.toLocaleLowerCase('fr'))}</li>`)}</ul>` : ''}
    <h3>${ici.length ? pluriel(ici.length, 'sortie') : 'Pas de sortie ce mois-ci'}</h3>${ici.length ? html`<ul class="sorties-mois">${ici.map((s) => html`<li><a href="#/sortie/${s.id}"><b>${sansAnnee(s.date)}</b> ${s.lieu || 'Sans lieu'}<small>${MOT_SORTIE[genreSortie(s, jour)]}</small></a></li>`)}</ul>` : ''}
    <a class="bouton" href="#/nouvelle-sortie">${brut(icone('plus'))} Prévoir une sortie</a></section>`;
}
function blocSources(annee) {
  const d = donneesDe(annee);
  return html`<section class="carte" id="sources"><h2>D’où viennent ces dates ?</h2>${d ? html`<p>${marqueEtat(d.statut === 'Confirmé' ? 'ouvert' : 'verifier', `${d.departement} ${annee} : ${d.statut}`)}</p><p>Vérifié le ${enMots(d.verifieLe)}.</p><ul class="puces">${Object.values(d.sources).map((s) => html`<li>${lien(s.lien, s.nom)}</li>`)}</ul>` : html`<p>Dates non disponibles pour ${annee}.</p>`}
    <p>${lien(FEDERATION.dates, 'Voir les dates de la fédération')} (avec réseau)</p><p class="petit">En étang privé, les règles peuvent être différentes : demande au propriétaire. Certains lieux ont aussi leurs propres réserves et fermetures.</p></section>`;
}
let vueMois = null;
export async function pageCalendrier() {
  const jour = jourLocal(); let annee = anneeDe(jour); let c = await lireChoix(); const { sorties } = await charger(); let mois = vueMois || jour.slice(0, 7); const courante = annee;
  const corps = () => html`${blocAujourdhui(jour, c.cat)}${blocMois(mois, jour, c.cat, sorties)}${blocFrise(annee, jour, c.cat)}`;
  const dispo = donneesDe(courante);
  return {
    onglet: 'journal', titre: 'Calendrier de pêche', retour: '#/journal', memoire: true,
    corps: html`<fieldset class="champ"><legend>Catégorie de l’eau</legend><div class="choix" id="categorie">${[2, 1].map((n) => html`<label><input type="radio" name="cat" value="${n}" ${c.cat === n ? 'checked' : ''}><span>${CATEGORIES[n]}</span></label>`)}</div><p class="petit">La 1re est surtout peuplée de truites. Dans le doute, demande à la fédération.</p></fieldset>
      <div id="vues">${corps()}</div>
      <section class="carte" id="carte-peche"><h2>Ma carte de pêche</h2>${caseCarte(courante, c.cartes.includes(courante))}<p class="petit">À renouveler chaque année. N’écris pas son numéro ici.</p></section>
      ${dispo ? html`<section class="carte" id="agenda"><h2>Être prévenu</h2><p>Ajoute les dates à venir à ton agenda : il te préviendra 7 jours avant et la veille, même application fermée.</p><button type="button" class="bouton principal">${brut(icone('calendrier'))} Ajouter à mon agenda</button><p class="petit">Si Calendrier n’est pas proposé, choisis « Enregistrer dans Fichiers », puis ouvre le fichier. Si une date change, refais-le et efface l’ancienne.</p></section>` : ''}
      ${blocSources(courante)}`,
    apres(page) {
      const vues = page.querySelector('#vues');
      page.querySelector('#categorie').addEventListener('change', async (e) => { const cat = Number(e.target.value); c = { ...c, cat }; vues.innerHTML = corps(); await garder((x) => ({ ...x, cat })).catch((err) => { console.error(err); message('Impossible d’enregistrer ce choix.'); }); });
      vues.addEventListener('click', (e) => {
        const b = e.target.closest('[data-mois],[data-annee]'); if (!b) return; const sens = b.dataset.mois || b.dataset.annee; const nom = b.dataset.mois ? 'mois' : 'annee';
        if (nom === 'mois') { const [a, m] = mois.split('-').map(Number); mois = new Date(Date.UTC(a, m - 1 + Number(sens), 15)).toISOString().slice(0, 7); vueMois = mois; vues.querySelector('#mois').outerHTML = blocMois(mois, jour, c.cat, sorties); }
        else { annee += Number(sens); vues.querySelector('#frise').outerHTML = blocFrise(annee, jour, c.cat); }
        vues.querySelector(`[data-${nom}="${sens}"]`).focus({ preventScroll: true });
      });
      page.querySelector('#carte-peche input').addEventListener('change', async (e) => { try { await cocherCarte(courante, e.target.checked); } catch (err) { console.error(err); e.target.checked = !e.target.checked; message('Impossible d’enregistrer. Réessaie.'); } });
      page.querySelector('#agenda button')?.addEventListener('click', async () => {
        const t = agenda(jour, c.cat, ESPECES);
        try { await remettreFichier(new File([t], `peche-${courante}.ics`, { type: 'text/calendar' })); } catch (err) { console.error(err); message('Le fichier n’a pas pu être créé. Réessaie.'); }
      });
    },
  };
}

// Calendrier de pêche : lit les dates d'une année, et seulement celles-là. Une année sans fichier n'a pas de dates,
// jamais celles de l'année d'avant. Aucun calcul de règle ici : tout vient de js/dates/AAAA.js.
import d2027 from './dates/2027.js';

const ANNEES = { 2027: d2027 };
export const anneeDe = (jour) => Number(jour.slice(0, 4));
export const donneesDe = (annee) => ANNEES[annee] || null;
export const CATEGORIES = { 2: '2e catégorie', 1: '1re catégorie' };
// Un état a toujours un mot et une icône, jamais une couleur seule
export const ETATS = { ouvert: 'Ouvert', ferme: 'Fermé', lieu: 'Selon le lieu', verifier: 'À vérifier', absent: 'Dates non disponibles', limite: 'Limités', libre: 'Autorisés' };

export const ajouter = (jour, n) => new Date(Date.parse(`${jour}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
export const ecart = (de, a) => Math.round((Date.parse(`${a}T12:00:00Z`) - Date.parse(`${de}T12:00:00Z`)) / 864e5);
const ecrire = (j, o) => new Date(`${j}T12:00:00Z`).toLocaleDateString('fr-FR', { timeZone: 'UTC', ...o }).replace(/^1 /, '1er ');
export const enMots = (j) => ecrire(j, { day: 'numeric', month: 'long', year: 'numeric' });
export const sansAnnee = (j) => ecrire(j, { day: 'numeric', month: 'long' });

// Découpe l'année en morceaux [premier jour, dernier jour, état]
function decouper(annee, trous, plein, vide) {
  const l = []; let j = `${annee}-01-01`; const fin = `${annee}-12-31`;
  for (const [a, b, autre] of trous) { if (a > j) l.push([j, ajouter(a, -1), plein]); l.push([a, b, autre || vide]); j = ajouter(b, 1); }
  if (j <= fin) l.push([j, fin, plein]);
  return l;
}
export function periodes(espece, annee, cat) {
  const d = donneesDe(annee); const e = d?.especes[espece]?.[cat]; const tout = (x) => [[`${annee}-01-01`, `${annee}-12-31`, x]];
  return !d ? tout('absent') : !e || e.verifier ? tout('verifier') : decouper(annee, [...e.ferme, ...(e.lieu || []).map(([a, b]) => [a, b, 'lieu'])].sort((x, y) => x[0].localeCompare(y[0])), 'ouvert', 'ferme');
}
export function periodesLeurres(annee, cat) {
  const d = donneesDe(annee); const r = d?.leurres[cat]; const tout = (x) => [[`${annee}-01-01`, `${annee}-12-31`, x]];
  return !d ? tout('absent') : !r ? tout('verifier') : decouper(annee, r.limites, 'libre', 'limite');
}
// { code, mot, fin, suite } : fin = dernier jour de cet état, suite = premier jour du suivant (null s'il sort de l'année connue)
const situer = (liste, jour) => { const i = liste.findIndex(([a, b]) => jour >= a && jour <= b); const [, fin, code] = liste[i]; return { code, mot: ETATS[code], fin, suite: liste[i + 1]?.[0] || null, apres: liste[i + 1]?.[2] }; };
export const etat = (espece, jour, cat) => situer(periodes(espece, anneeDe(jour), cat), jour);
export const leurres = (jour, cat = 2) => situer(periodesLeurres(anneeDe(jour), cat), jour);
export const detail = (espece, annee, cat) => donneesDe(annee)?.especes[espece]?.[cat] || null;
export function phrase(e, sur = '') {
  if (e.code === 'lieu') return `Ouvert seulement sur ${sur} jusqu’au ${sansAnnee(e.fin)} inclus`;
  if (e.code === 'ouvert') return e.suite ? `Ouvert jusqu’au ${sansAnnee(e.fin)} inclus` : 'Ouvert jusqu’à la fin de l’année';
  if (e.code === 'ferme') return e.suite ? `Fermé, ouvre le ${sansAnnee(e.suite)}${e.apres === 'lieu' ? ` sur ${sur}` : ''}` : `Fermé jusqu’à la fin de l’année`;
  return e.mot;
}
export const taille = (espece, annee) => donneesDe(annee)?.tailles[espece] || null;

// Tous les changements d'une année, dans l'ordre : { jour (premier jour du nouvel état), sujet, genre }
export function changements(annee, cat, especes) {
  const l = especes.flatMap(({ id, nom }) => periodes(id, annee, cat).slice(1).map(([jour, , c], i) => ({ jour, id, nom, sur: detail(id, annee, cat).ouvertSur, genre: c === 'ferme' ? 'fermeture' : c === 'lieu' ? 'ouverture-lieu' : periodes(id, annee, cat)[i][2] === 'lieu' ? 'ouverture-reste' : 'ouverture' })));
  l.push(...periodesLeurres(annee, cat).slice(1).map(([jour, , c]) => ({ jour, id: 'leurres', nom: 'Leurres et vif', genre: c === 'limite' ? 'limites' : 'fin-limites' })));
  return l.sort((a, b) => a.jour.localeCompare(b.jour));
}
const VERBES = { fermeture: 'fermeture', ouverture: 'ouverture', limites: 'début des restrictions', 'fin-limites': 'fin des restrictions' };
export const verbe = (x) => `${x.nom} : ${x.genre === 'ouverture-lieu' ? `ouverture sur ${x.sur}` : x.genre === 'ouverture-reste' ? 'ouverture sur les autres eaux' : VERBES[x.genre]}`;
export const bientot = (jour, cat, especes, max = 14) => [anneeDe(jour), anneeDe(jour) + 1].flatMap((a) => changements(a, cat, especes)).map((x) => ({ ...x, dans: ecart(jour, x.jour) })).filter((x) => x.dans >= 0 && x.dans < max);

/* ---------- « Où aller ? » et fiches de postes : une même espèce peut dépendre de la catégorie ---------- */
export function avisEspece(espece, jour) {
  const annee = anneeDe(jour); if (!donneesDe(annee)) return { genre: 'absent', texte: `Dates ${annee} non disponibles dans ce carnet.` };
  const [deux, une] = [2, 1].map((c) => etat(espece, jour, c));
  const reprise = (e) => (e.suite ? `Ouverture prévue le ${enMots(e.suite)}${e.apres === 'lieu' ? ` sur ${detail(espece, annee, 2).ouvertSur}` : ''}.` : `La prochaine ouverture sera dans les dates ${annee + 1}, pas encore disponibles.`);
  if (deux.code === 'ferme') return { genre: 'ferme', texte: `Fermé en 2e catégorie. ${reprise(deux)}` };
  if (deux.code === 'lieu') return { genre: 'partiel', texte: `${phrase(deux, detail(espece, annee, 2).ouvertSur)}. Ailleurs, ouverture prévue le ${enMots(deux.suite)}.` };
  if (une.code === 'ferme') return { genre: 'partiel', texte: `Fermé en 1re catégorie. ${reprise(une)}${deux.code === 'verifier' ? ' En 2e catégorie, les dates sont à vérifier.' : ''}` };
  return deux.code === 'verifier' ? { genre: 'verifier', texte: `Dates ${annee} à vérifier pour cette espèce.` } : null;
}

/* ---------- Fichier d'agenda (.ics) ---------- */
const echapper = (t) => t.replace(/[\\;,]/g, '\\$&').replace(/\n/g, '\\n');
// Le format demande des lignes de 75 octets au plus
function plier(l) { const o = new TextEncoder(); const r = []; let b = ''; for (const c of l) { if (o.encode(b + c).length > 74) { r.push(b); b = ' '; } b += c; } return [...r, b].join('\r\n'); }
const collee = (j) => j.replaceAll('-', '');
export function agenda(jour, cat, especes, maintenant = new Date()) {
  const annee = anneeDe(jour); const d = donneesDe(annee); if (!d) return null;
  const evenements = changements(annee, cat, especes).filter((x) => x.jour >= jour).map((x) => ({ id: `${x.id}-${x.genre}-${x.jour}-${cat}`, jour: x.jour, titre: `${verbe(x)} (${CATEGORIES[cat]})`, texte: `${d.departement}. Statut : ${x.id === 'leurres' ? d.leurres[cat].statut : d.especes[x.id][cat].statut}. ${detail(x.id, annee, cat)?.note ? `${detail(x.id, annee, cat).note} ` : ''}À vérifier avant de pêcher : https://www.peche-saone-et-loire.fr/` }));
  evenements.push({ id: `carte-${annee + 1}`, jour: `${annee + 1}-01-01`, titre: `Carte de pêche ${annee + 1} à prendre`, texte: `Les dates ${annee + 1} sont aussi à vérifier.` });
  const tampon = maintenant.toISOString().replace(/[-:]|\.\d+/g, '');
  const rappel = (quand, titre) => ['BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${echapper(titre)}`, `TRIGGER:${quand}`, 'END:VALARM'];
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Carnet de Peche//Calendrier//FR', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    ...evenements.flatMap((e) => ['BEGIN:VEVENT', `UID:${e.id}@carnet-de-peche`, `DTSTAMP:${tampon}`, `DTSTART;VALUE=DATE:${collee(e.jour)}`, `DTEND;VALUE=DATE:${collee(ajouter(e.jour, 1))}`, `SUMMARY:${echapper(e.titre)}`, `DESCRIPTION:${echapper(e.texte)}`, 'TRANSP:TRANSPARENT',
      ...rappel('-P6DT15H', e.titre), ...rappel('-PT6H', e.titre), 'END:VEVENT']), 'END:VCALENDAR', ''].map(plier).join('\r\n'); // 7 jours avant à 9 h, et la veille à 18 h
}

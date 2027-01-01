// Repères officiels de Saône-et-Loire, lus dans le « Guide de pêche 2026 » de la fédération (consulté en janvier 2027).
// À relire chaque année : les arrêtés changent. L'application dit toujours « à vérifier ».
export const FEDERATION = { nom: 'Fédération de pêche de Saône-et-Loire', lien: 'https://www.peche-saone-et-loire.fr/', dates: 'https://www.peche-saone-et-loire.fr/peche-pratique/periodes-douverture/', reserves: 'https://www.peche-saone-et-loire.fr/peche-pratique/reserve/' };
export const VIGICRUES = 'https://www.vigicrues.gouv.fr/';
// Rectangle qui entoure le département (un peu large)
export const dans71 = (p) => p.lat > 46.15 && p.lat < 47.16 && p.lon > 3.62 && p.lon < 5.47;

/* ---------- Dates : les règles du guide 2026, appliquées à l'année demandée ---------- */
const jour = (a, m, j) => new Date(Date.UTC(a, m, j)).toISOString().slice(0, 10);
const nieme = (a, m, js, n) => { const p = new Date(Date.UTC(a, m, 1)).getUTCDay(); return 1 + ((js - p + 7) % 7) + (n - 1) * 7; };
const dernier = (a, m, js) => { const f = new Date(Date.UTC(a, m + 1, 0)); return f.getUTCDate() - ((f.getUTCDay() - js + 7) % 7); };
const DIM = 0; const SAM = 6;
// Renvoie [dernier jour ouvert, jour de réouverture], ou null si l'espèce n'a pas de fermeture en 2e catégorie dans le guide
export function fermeture(espece, a) {
  if (espece === 'brochet') return [jour(a, 0, dernier(a, 0, DIM)), jour(a, 3, dernier(a, 3, SAM))];
  if (espece === 'sandre') return [jour(a, 2, nieme(a, 2, DIM, 2)), jour(a, 4, nieme(a, 4, SAM, 3))];
  if (espece === 'black-bass') return [jour(a, 3, nieme(a, 3, SAM, 3)), jour(a, 5, nieme(a, 5, SAM, 3))];
  return null;
}
const saoneDoubs = (a) => jour(a, 3, dernier(a, 3, SAM));
const lisible = (j) => new Date(`${j}T12:00:00Z`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).replace(/^1 /, '1er ');
// Espèce probablement fermée ce jour-là ? { texte, partiel } ou null. ici : false hors de Saône-et-Loire.
export function fermee(espece, date, ici = true) {
  const a = Number(date.slice(0, 4));
  if (espece === 'truite') {
    const o = jour(a, 2, nieme(a, 2, SAM, 2)); const f = jour(a, 8, nieme(a, 8, DIM, 3));
    if (date >= o && date <= f) return null;
    return { texte: `La truite fario est fermée jusqu’au ${lisible(date < o ? o : jour(a + 1, 2, nieme(a + 1, 2, SAM, 2)))}, et toute pêche l’est en 1re catégorie.` };
  }
  if (!ici && espece !== 'brochet') return null;
  const f = fermeture(espece, a); if (!f || date <= f[0] || date >= f[1]) return null;
  if (espece === 'sandre' && date >= saoneDoubs(a)) return { partiel: true, texte: `Le sandre est ouvert seulement sur la Saône et le Doubs. Ailleurs, il rouvre le ${lisible(f[1])}.` };
  return { texte: `Réouverture prévue le ${lisible(f[1])}${espece === 'sandre' ? ` (le ${lisible(saoneDoubs(a))} sur la Saône et le Doubs)` : ''}.` };
}
export const brochetFerme = (date) => !!fermee('brochet', date);

/* ---------- Eaux citées dans le guide ---------- */
// [nom sur la carte, lat, lon, rayon en km, phrase, règles particulières]
const TARDIF = { especes: ['brochet', 'sandre'], tardif: true };
const EAUX = [
  [/^(la )?sa[oô]ne$/i, 46.65, 4.95, 70], [/^(le )?doubs$/i, 46.93, 5.15, 25], [/^canal du centre$/i, 46.8, 4.55, 45],
  [/^(la )?dheune$/i, 46.87, 4.77, 22], [/^(la )?corne$/i, 46.75, 4.85, 5], [/^(la )?genise$/i, 46.78, 4.88, 5], [/^(la )?tenarre$/i, 46.68, 4.97, 12], [/^(la )?noue$/i, 46.7, 4.97, 10], [/^(la )?grosne$/i, 46.58, 4.75, 25],
  [/^darse (nord|sud)$/i, 46.761, 4.88, 2, [TARDIF]],
  [/^lac des pr[eé]s saint-jean$/i, 46.795, 4.871, 1],
  [/^lac de droux$/i, 46.7555, 4.84, 1, [{ especes: ['brochet', 'sandre', 'perche', 'black-bass'], texte: 'Le guide cite un parcours « no-kill carnassiers » ici : poissons à relâcher.' }]],
  [/^[eé]tang du mitant$/i, 46.87, 4.94, 12],
  [/^lac des vergettes$/i, 46.93, 5.24, 6, [TARDIF]], [/motrots$/i, 46.94, 5.11, 6, [TARDIF]],
];
const km = (a, b) => { const r = Math.PI / 180; const x = (b.lon - a.lon) * r * Math.cos(((a.lat + b.lat) / 2) * r); const y = (b.lat - a.lat) * r; return Math.hypot(x, y) * 6371; };
export const distance = km;
// noms : le nom d'un plan d'eau, ou ceux des cours d'eau qui passent là
export function dansGuide(noms, p) {
  const l = EAUX.filter(([n, lat, lon, r]) => noms.some((x) => n.test(x.trim())) && km({ lat, lon }, p) <= r);
  return l.length ? { regles: l.flatMap((x) => x[4] || []) } : null;
}
export const regleTardive = (date) => { const a = Number(date.slice(0, 4)); const f = jour(a, 4, nieme(a, 4, SAM, 3)); return date > jour(a, 0, dernier(a, 0, DIM)) && date < f ? `Réserve temporaire brochet et sandre citée ici par le guide, jusqu’au ${lisible(f)} environ.` : null; };

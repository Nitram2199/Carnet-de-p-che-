// Repères officiels de Saône-et-Loire, lus dans le « Guide de pêche 2026 » de la fédération (consulté en janvier 2027).
// Lieux et liens seulement : les dates sont dans js/dates/AAAA.js.
export const FEDERATION = { nom: 'Fédération de pêche de Saône-et-Loire', lien: 'https://www.peche-saone-et-loire.fr/', dates: 'https://www.peche-saone-et-loire.fr/peche-pratique/periodes-douverture/', reserves: 'https://www.peche-saone-et-loire.fr/peche-pratique/reserve/' };
export const VIGICRUES = 'https://www.vigicrues.gouv.fr/';
// Rectangle qui entoure le département (un peu large)
export const dans71 = (p) => p.lat > 46.15 && p.lat < 47.16 && p.lon > 3.62 && p.lon < 5.47;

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
// Réserves temporaires : citées par le guide au printemps. Les dates de l'année restent à vérifier.
export const regleTardive = (date) => (['02', '03', '04', '05'].includes(date.slice(5, 7)) ? `Réserve temporaire brochet et sandre signalée ici au printemps. Dates ${date.slice(0, 4)} à vérifier.` : null);

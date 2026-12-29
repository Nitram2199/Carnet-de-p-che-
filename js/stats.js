// Calculs des statistiques, à partir des prises et des sorties.
const cle = (t) => (t || '').trim().toLocaleLowerCase('fr');
export const HEURES = [['Avant 8 h', 0, 8], ['8 à 10 h', 8, 10], ['10 à 12 h', 10, 12], ['12 à 14 h', 12, 14], ['14 à 16 h', 14, 16], ['16 à 18 h', 16, 18], ['Après 18 h', 18, 24]];
export const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];

// Regroupe sans tenir compte des majuscules, du plus fréquent au moins fréquent
function compter(liste, texte) {
  const m = new Map();
  for (const x of liste) { const t = (texte(x) || '').trim(); if (!t) continue; const k = cle(t); m.set(k, { nom: m.get(k)?.nom || t, nb: (m.get(k)?.nb || 0) + 1 }); }
  return [...m.values()].sort((a, b) => b.nb - a.nb || a.nom.localeCompare(b.nom, 'fr'));
}
// Le premier, seulement s'il est seul en tête
export const meilleur = (l) => { const t = [...l].sort((a, b) => b.nb - a.nb); return t[0]?.nb && t[0].nb !== t[1]?.nb ? t[0].nom : null; };

export function statistiques({ prises, sorties }, espece = '') {
  const l = espece ? prises.filter((p) => p.especeId === espece) : prises;
  const parId = new Map(sorties.map((s) => [s.id, s]));
  const dates = l.map((p) => new Date(p.date));
  return {
    total: l.length,
    appats: compter(l, (p) => p.appat),
    lieux: compter(l, (p) => parId.get(p.sortieId)?.lieu).map((x) => ({ ...x, sorties: sorties.filter((s) => cle(s.lieu) === cle(x.nom)).length })),
    heures: HEURES.map(([nom, de, a]) => ({ nom, nb: dates.filter((d) => d.getHours() >= de && d.getHours() < a).length })),
    mois: MOIS.map((nom, i) => ({ nom, nb: dates.filter((d) => d.getMonth() === i).length })),
    sansAppat: l.filter((p) => !cle(p.appat)).length,
    sansLieu: l.filter((p) => !cle(parId.get(p.sortieId)?.lieu)).length,
  };
}
export const memeLieu = (a, b) => !!cle(a) && cle(a) === cle(b);

// Touches et ratés : comptés à part, jamais mélangés aux prises
export function statsTouches(touches, causes) {
  return {
    touches: touches.filter((t) => t.type === 'touche').length, rates: touches.filter((t) => t.type === 'rate').length,
    causes: compter(touches, (t) => (t.type === 'rate' ? causes[t.cause] : '')), appats: compter(touches, (t) => t.appat),
    heures: HEURES.map(([nom, de, a]) => ({ nom, nb: touches.filter((t) => { const h = new Date(t.date).getHours(); return h >= de && h < a; }).length })),
  };
}

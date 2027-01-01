// Calculs faits à partir des prises : découvertes, records, règles modifiées.
import { toutLire } from './base.js';
import { taille, anneeDe } from './calendrier.js';
import { jourLocal } from './outils.js';
import { ESPECES } from './especes.js';
import { retenirMeteos } from './page-meteo.js';

export async function charger() {
  const [prises, sorties, especes, touches, meteo] = await Promise.all(['prises', 'sorties', 'especes', 'touches', 'meteo'].map(toutLire));
  retenirMeteos(meteo);
  for (const l of [prises, touches]) l.sort((a, b) => b.date.localeCompare(a.date));
  sorties.sort((a, b) => b.date.localeCompare(a.date) || b.creeLe - a.creeLe);
  return { prises, sorties, touches, perso: new Map(especes.map((e) => [e.id, e])) };
}
export const decouvertes = (prises) => { const d = new Set(prises.map((p) => p.especeId)); return new Set(ESPECES.filter((e) => d.has(e.id)).map((e) => e.id)); };

// Règles d'une espèce : taille locale de l'année si elle est connue, sinon minimum national, remplacées par celles de l'utilisateur
export function regles(espece, perso, annee = anneeDe(jourLocal())) {
  const t = taille(espece.id, annee);
  const m = perso.get(espece.id);
  return m
    ? { tailleMin: m.tailleMin, tailleNote: '', regles: m.regles, desequilibre: m.desequilibre, modifie: true }
    : { tailleMin: t?.min ?? espece.tailleMin ?? null, tailleMax: t?.max, tailleNote: t ? `Saône-et-Loire ${annee}, ${t.statut.toLocaleLowerCase('fr')}.${t.note ? ` ${t.note}` : ''}` : espece.tailleMin ? `${espece.tailleNote} Taille locale ${annee} non disponible.` : '', regles: '', desequilibre: espece.desequilibre, modifie: false };
}

// Le plus grand (en cm) ; à défaut de taille, le plus lourd
export function plusGros(prises) {
  const t = prises.filter((p) => p.tailleCm);
  if (t.length) return t.reduce((a, b) => (b.tailleCm > a.tailleCm || (b.tailleCm === a.tailleCm && (b.poidsG || 0) > (a.poidsG || 0)) ? b : a));
  const g = prises.filter((p) => p.poidsG);
  return g.length ? g.reduce((a, b) => (b.poidsG > a.poidsG ? b : a)) : null;
}
export const pecheursConnus = ({ prises, sorties, touches = [] }) => [...sorties.flatMap((s) => s.participants), ...[...prises, ...touches].map((p) => p.pecheur)];

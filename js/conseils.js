// « Ça ne mord pas » : questions et idées. Chaque idée donne une note selon la situation ; 0 = hors sujet.
export const QUESTIONS = [
  { id: 'temps', titre: 'Depuis combien de temps ?', choix: [['court', 'Moins de 30 minutes'], ['moyen', 'Environ une heure'], ['long', 'Plus longtemps']] },
  { id: 'tech', titre: 'Tu pêches comment ?', choix: [['flotteur', 'Au flotteur'], ['plombee', 'Avec un plomb au fond'], ['leurre', 'Avec un leurre']] },
  { id: 'prof', titre: 'Où est ton appât ?', choix: [['haut', 'Près de la surface'], ['milieu', 'Au milieu'], ['fond', 'Près du fond'], ['nsp', 'Je ne sais pas']] },
  { id: 'meteo', titre: 'Quel temps fait-il ?', choix: [['froid', 'Froid ou gel'], ['soleil', 'Soleil doux'], ['gris', 'Nuages ou pluie'], ['vent', 'Beaucoup de vent'], ['chaud', 'Grosse chaleur']] },
];
// L'eau est considérée froide s'il fait froid, ou en décembre, janvier et février
export const eauFroide = (r, mois) => r.meteo === 'froid' || (r.meteo !== 'chaud' && [11, 0, 1].includes(mois));

const temps = { court: 0, moyen: 1, long: 2 };
const naturel = (r) => r.tech !== 'leurre';
export const IDEES = [
  { famille: 'lieu', titre: 'Cherche un coin plus profond', texte: 'En eau froide, les poissons se tiennent souvent dans les zones les plus profondes et les plus calmes. Déplace-toi vers un trou et pose ton appât près du fond.', note: (r, f) => (f ? (r.prof === 'fond' ? 3 : 5) + temps[r.temps] : 0) },
  { famille: 'lieu', titre: 'Change de place', texte: 'Déplace-toi de 10 à 20 mètres, vers un arbre dans l’eau, des roseaux, un ponton ou un changement de profondeur.', note: (r, f) => (f ? 1 : 2) + temps[r.temps] * 1.5 + (r.tech === 'leurre' ? 1 : 0) },
  { famille: 'lieu', titre: 'Essaie la rive où pousse le vent', texte: 'Le vent pousse souvent la nourriture vers une rive. Va pêcher de ce côté, si tu peux lancer en sécurité.', note: (r, f) => (r.meteo === 'vent' && !f ? 5 : 0) },
  { famille: 'lieu', titre: 'Mets-toi à l’abri du vent', texte: 'En eau froide, une zone calme est souvent plus agréable pour les poissons, et pour toi. Tu verras aussi mieux les touches.', note: (r, f) => (r.meteo === 'vent' && f ? 6 : 0) },
  { famille: 'lieu', titre: 'Cherche l’ombre', texte: 'Pêche sous les arbres, près des nénuphars ou d’un ponton. Tôt le matin et le soir sont souvent les meilleurs moments.', note: (r) => (r.meteo === 'chaud' ? 6 : 0) },
  { famille: 'profondeur', titre: 'Mesure la profondeur', texte: 'Accroche un petit plomb à l’hameçon et lance. Si le flotteur coule, ajoute de la longueur sous lui. S’il se couche, enlèves-en. Retire ensuite le plomb.', note: (r) => (r.tech === 'flotteur' ? (r.prof === 'nsp' ? 7 : 1) : 0) },
  { famille: 'profondeur', titre: 'Descends ton appât', texte: 'Remonte le flotteur sur le fil de 20 cm, puis essaie dix minutes. Recommence jusqu’à frôler le fond.', note: (r, f) => (r.tech === 'flotteur' && ['haut', 'milieu'].includes(r.prof) ? (f ? 6 : 4) : 0) },
  { famille: 'profondeur', titre: 'Décolle un peu ton appât', texte: 'Descends le flotteur sur le fil de 5 à 10 cm. L’appât sera juste au-dessus de la vase et des feuilles, bien visible.', note: (r) => (r.tech === 'flotteur' && r.prof === 'fond' ? 3.5 : 0) },
  { famille: 'profondeur', titre: 'Laisse couler jusqu’au fond', texte: 'Après le lancer, laisse descendre ton leurre. Quand le fil se détend, il est posé. Ramène-le ensuite juste au-dessus du fond.', note: (r, f) => (r.tech === 'leurre' && r.prof !== 'fond' ? (f ? 5 : 4) : 0) },
  { famille: 'profondeur', titre: 'Fais nager ton leurre plus haut', texte: 'Commence à ramener avant qu’il touche le fond. Essaie à mi-hauteur, puis près de la surface.', note: (r, f) => (r.tech === 'leurre' && r.prof === 'fond' && !f ? 4 : 0) },
  { famille: 'profondeur', titre: 'Vérifie que ton appât n’est pas caché', texte: 'Il est peut-être enfoui dans la vase ou les herbes. Relance un mètre plus loin, sur un fond plus propre, puis tends doucement le fil.', note: (r) => (r.tech === 'plombee' ? (r.prof === 'nsp' ? 5 : 4) : 0) },
  { famille: 'appat', titre: 'Mets un appât plus petit', texte: 'En eau froide, les poissons mangent peu. Essaie un seul asticot ou un petit bout de ver, sur un petit hameçon.', note: (r, f) => (naturel(r) && f ? 6 : 0) },
  { famille: 'appat', titre: 'Change d’appât', texte: 'Passe du ver au maïs ou aux asticots. Laisse à chaque appât une vingtaine de minutes avant de juger.', note: (r) => (naturel(r) ? 2 + temps[r.temps] : 0) },
  { famille: 'appat', titre: 'Remets un appât tout frais', texte: 'Un ver qui bouge attire mieux qu’un ver délavé. Vérifie aussi que la pointe de l’hameçon pique encore.', note: (r) => (naturel(r) && r.temps === 'court' ? 3.5 : naturel(r) ? 1.5 : 0) },
  { famille: 'geste', titre: 'Ralentis beaucoup', texte: 'En eau froide, les poissons évitent les longues poursuites. Ramène tout doucement près du fond, avec des pauses de 5 secondes.', note: (r, f) => (r.tech === 'leurre' && f ? 7 : 0) },
  { famille: 'geste', titre: 'Change de rythme', texte: 'Alterne trois tours de moulinet et une pause. Beaucoup d’attaques arrivent quand le leurre s’arrête ou redescend.', note: (r, f) => (r.tech === 'leurre' && !f ? 4 : 0) },
  { famille: 'lieu', titre: 'Lance en éventail', texte: 'Lance d’abord à gauche, puis un peu plus à droite à chaque fois. Longe aussi la bordure : les carnassiers y sont souvent.', note: (r) => (r.tech === 'leurre' ? (r.temps === 'court' ? 4 : 2) : 0) },
  { famille: 'appat', titre: 'Change de leurre', texte: 'Prends une taille plus petite. Essaie une couleur naturelle si l’eau est claire, plus vive si elle est trouble.', note: (r, f) => (r.tech === 'leurre' ? 2.5 + temps[r.temps] + (f ? 0.5 : 0) : 0) },
  { famille: 'geste', titre: 'Attire-les avec un peu d’amorce', texte: 'Lance une petite pincée près de ton appât, seulement si le lieu l’autorise. En hiver, mets-en vraiment très peu.', note: (r, f) => (naturel(r) ? (f ? 2 : 3.5) : 0) },
  { famille: 'geste', titre: 'Fais-toi oublier', texte: 'Recule d’un mètre, évite les pas lourds et ne laisse pas ton ombre sur l’eau.', note: (r) => (['soleil', 'chaud'].includes(r.meteo) ? 3.8 : 2.2) },
  { famille: 'geste', titre: 'Allège ta ligne', texte: 'Prends un flotteur plus léger et un bas de ligne plus fin. En eau froide, les touches sont souvent minuscules : ferre au moindre mouvement.', note: (r, f) => (r.tech === 'flotteur' && f ? 4 : 0) },
  { famille: 'moment', titre: 'Garde le meilleur moment', texte: 'Par temps froid, vise la fin de matinée et le début d’après-midi, quand l’eau se réchauffe un peu. Bois quelque chose de chaud en attendant.', note: (r, f) => (f ? 2.8 + temps[r.temps] * 0.4 : 0) },
];

// Classe les idées. Chaque groupe de 3 contient des idées de familles différentes tant que c'est possible.
export function classer(r, mois) {
  const froid = eauFroide(r, mois);
  const reste = IDEES.map((i) => ({ ...i, points: i.note(r, froid) })).filter((i) => i.points > 0).sort((a, b) => b.points - a.points);
  const ordre = [];
  while (reste.length) {
    const familles = new Set(ordre.slice(ordre.length - (ordre.length % 3)).map((i) => i.famille));
    const k = Math.max(0, reste.findIndex((i) => !familles.has(i.famille)));
    ordre.push(...reste.splice(k, 1));
  }
  return ordre;
}

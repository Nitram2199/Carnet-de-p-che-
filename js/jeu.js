// La partie jeu : jeux de mots, tampons et duel. Tout est calculé à partir des prises et des sorties,
// donc rien de plus à enregistrer : les tampons se débloquent aussi pour les prises déjà notées.
import { ESPECES } from './especes.js';
import { plusGros } from './donnees.js';
import { uniques, jourLocal } from './outils.js';
import { jourDeFete } from './fetes.js';

const MOTS = {
  brochet: ['Il a du mordant, ce brochet !', 'Attention, celui-là a les dents longues !', 'Un brochet, et aucune brochette en vue !'],
  perche: ['Tu lui as tendu la perche, il l’a saisie !', 'Rayée sur les flancs, mais pas rayée de la liste !', 'Perchée au bout de ta ligne, quel équilibre !'],
  sandre: ['Sandre-illon a trouvé hameçon à son pied !', 'Il renaît de ses sandres dans ton carnet !', 'Tu mets le feu : il ne reste que des sandres !'],
  silure: ['S’il eût su, silure n’aurait pas mordu !', 'Avec ces moustaches, il a fière silure !', 'Voilà une prise silure-prenante !'],
  'black-bass': ['Monte le son, voilà le bass !', 'Il a mis la barre haut, pour un bass !', 'Ligne de bass impeccable, chef d’orchestre !'],
  carpe: ['Carpe diem ! Et même carpe du jour.', 'Muette comme une carpe ? Toi, raconte tout !', 'Elle en reste bouche bée. Normal, pour une carpe.'],
  tanche: ['Voilà, la question est tanchée !', 'Une belle tanche de vie !', 'Ton panier est peut-être troué, mais ta ligne est é-tanche !'],
  gardon: ['Frais comme un gardon ! Et toi ?', 'Ce moment, gardon-le en mémoire !', 'Restons calmes, gardon notre sang-froid !'],
  rotengle: ['Vu sous cet engle, il est superbe !', 'Tu l’as pris sous le bon rot-engle !', 'Rouge aux nageoires, rouge de plaisir !'],
  breme: ['Brème de plaisanterie, quel poisson !', 'C’est la crème de la brème !', 'Aucun pro-brème, tu gères !'],
  ablette: ['Un moment inoubli-ablette !', 'Petite, mais redout-ablette !', 'Pratique, le format t-ablette !'],
  goujon: ['Goujon qui s’en dédit !', 'Les goujons et les couleurs, ça ne se discute pas !', 'Ça a un petit goujon de victoire !'],
  chevesne: ['Chevesne, vidi, vici !', 'Tu as vraiment de la chevesne !', 'Pas de chance pour lui, tu es en chevesne !'],
  barbeau: ['Il est barbeau, et il le sait !', 'Quatre barbillons : il est au poil !', 'Pas barbant du tout, ce barbeau !'],
  truite: ['Après la pluie, la truite arc-en-ciel !', 'Elle avait pris la truite, tu l’as rattrapée !', 'Tout est bien qui finit truite !'],
  'poisson-chat': ['Chat mord !', 'Pas de quoi fouetter un poisson-chat !', 'Il voulait jouer à chat, tu as gagné !'],
  inconnue: ['Un vrai P.N.I. : Poisson Non Identifié !', 'Incognito jusqu’au bout des nageoires !', 'Il a oublié ses papiers dans la vase !'],
};
export const jeuDeMots = (id, dejaPris) => { const l = MOTS[id] || MOTS.inconnue; return l[dejaPris % l.length]; };

// Façon d'arriver, taille à l'écran et couleurs des bulles, selon l'espèce
const SCENES = {
  brochet: ['fonce', 1.1, '#93bd66', '#d99a55'], perche: ['fretille', 0.85, '#b9c973', '#ee6f4d'], sandre: ['fonce', 1, '#c0b78a', '#8f8a66'], silure: ['ondule', 1.2, '#7d8996', '#39404a'],
  'black-bass': ['saute', 0.95, '#9fbd74', '#668a52'], carpe: ['roule', 1.1, '#d3a254', '#c17a3f'], tanche: ['roule', 0.95, '#8a9444', '#e6cf74'], gardon: ['fretille', 0.85, '#6f9fae', '#f0935a'],
  rotengle: ['fretille', 0.85, '#f0cc62', '#e5432f'], breme: ['roule', 1, '#c9b688', '#6f6a62'], ablette: ['saute', 0.7, '#4fa3a8', '#ffe08a'], goujon: ['fretille', 0.7, '#d9c08a', '#4f5d6e'],
  chevesne: ['saute', 0.95, '#cdd0b4', '#e59a63'], barbeau: ['ondule', 1, '#cdb468', '#ec8a4b'], truite: ['saute', 1, '#ef8fa0', '#7ba08a'], 'poisson-chat': ['ondule', 0.9, '#94745d', '#f4d987'], inconnue: ['ondule', 0.9, '#a9c3c9', '#6b7f86'],
};
export const scene = (id) => { const [allure, taille, c1, c2] = SCENES[id] || SCENES.inconnue; return { allure, taille, couleurs: [c1, c2, '#ffd666'] }; };

export const TAMPONS = [
  { id: 'premiere', nom: 'Première prise', aide: 'Attrape ton premier poisson.' },
  { id: 'relache', nom: 'Bon retour !', aide: 'Relâche ton premier poisson.' },
  { id: 'bredouille', nom: 'Première bredouille', aide: 'Termine une sortie sans aucune prise.' },
  { id: 'hiver', nom: 'Même pas froid', aide: 'Pars pêcher en décembre, janvier ou février.' },
  { id: 'especes', nom: 'Cinq espèces', aide: 'Découvre 5 poissons différents.' },
  { id: 'dix', nom: 'Dix prises', aide: 'Note 10 prises dans ton carnet.' },
  { id: 'record', nom: 'Nouveau record', aide: 'Bats la taille d’un poisson déjà mesuré.' },
  { id: 'fete', nom: 'Pêche de fête', aide: 'Pars pêcher entre le 1er décembre et le 6 janvier.' },
];

// Ce qu'une prise avait d'exceptionnel le jour même : première du carnet, ou taille battue pour l'espèce
export function exploitDe(p, prises) {
  const avant = prises.filter((x) => x.id !== p.id && (x.date.localeCompare(p.date) || x.creeLe - p.creeLe) < 0);
  if (!avant.length) return 'premiere';
  if (p.especeId === 'inconnue' || !p.tailleCm) return null;
  const tailles = avant.filter((x) => x.especeId === p.especeId && x.tailleCm).map((x) => x.tailleCm);
  return tailles.length && p.tailleCm > Math.max(...tailles) ? 'record' : null;
}

// Renvoie { idTampon: 'AAAA-MM-JJ' } pour les tampons gagnés
export function tamponsGagnes({ prises, sorties }) {
  const g = {};
  const gagner = (id, jour) => { if (!g[id] || jour < g[id]) g[id] = jour; };
  const especes = new Set(); const records = new Map(); let nb = 0;
  for (const p of [...prises].sort((a, b) => a.date.localeCompare(b.date) || a.creeLe - b.creeLe)) {
    const jour = jourLocal(new Date(p.date));
    gagner('premiere', jour);
    if (p.devenir === 'relache') gagner('relache', jour);
    if (++nb === 10) gagner('dix', jour);
    if (ESPECES.some((e) => e.id === p.especeId)) {
      especes.add(p.especeId);
      if (especes.size === 5) gagner('especes', jour);
      if (p.tailleCm) {
        const avant = records.get(p.especeId);
        if (avant && p.tailleCm > avant) gagner('record', jour);
        records.set(p.especeId, Math.max(avant || 0, p.tailleCm));
      }
    }
  }
  const avecPrise = new Set(prises.map((p) => p.sortieId));
  for (const s of sorties) {
    if (s.terminee && !avecPrise.has(s.id)) gagner('bredouille', s.date);
    if ((s.terminee || avecPrise.has(s.id)) && jourDeFete(s.date)) gagner('fete', s.date);
    if ((s.terminee || avecPrise.has(s.id)) && ['12', '01', '02'].includes(s.date.slice(5, 7))) gagner('hiver', s.date);
  }
  return g;
}
export function nouveauxTampons(avant, apres) {
  const a = tamponsGagnes(avant); const b = tamponsGagnes(apres);
  return TAMPONS.filter((t) => b[t.id] && !a[t.id]);
}

const cle = (n) => (n || '').trim().toLocaleLowerCase('fr');
export const pecheursDe = (sortie, liste) => uniques([...sortie.participants, ...liste.map((p) => p.pecheur)]);
// Compare les pêcheurs d'une sortie sur trois manches. Une égalité ne donne de point à personne.
export function duel(sortie, liste) {
  const parTaille = liste.some((p) => p.pecheur && p.tailleCm);
  const joueurs = pecheursDe(sortie, liste).map((nom) => {
    const l = liste.filter((p) => cle(p.pecheur) === cle(nom));
    const gros = plusGros(parTaille ? l.filter((p) => p.tailleCm) : l);
    return { nom, points: 0, gros, scores: { prises: l.length, gros: gros ? (parTaille ? gros.tailleCm : gros.poidsG) : 0, especes: new Set(l.map((p) => p.especeId).filter((x) => x !== 'inconnue')).size } };
  });
  const manches = ['prises', 'gros', 'especes'].map((id) => {
    const max = Math.max(0, ...joueurs.map((j) => j.scores[id]));
    const premiers = max ? joueurs.filter((j) => j.scores[id] === max) : [];
    if (premiers.length === 1 && joueurs.length > 1) premiers[0].points++;
    return { id, max, premiers: premiers.map((j) => j.nom) };
  });
  const haut = Math.max(0, ...joueurs.map((j) => j.points));
  const tete = haut ? joueurs.filter((j) => j.points === haut) : [];
  return { joueurs, manches, parTaille, vainqueur: tete.length === 1 ? tete[0].nom : null, sansNom: liste.filter((p) => !cle(p.pecheur)).length };
}

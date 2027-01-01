// Dates de pêche 2027, Saône-et-Loire. Un fichier par année : pour 2028, copier ce fichier, tout revérifier,
// puis l'ajouter dans js/calendrier.js et dans la liste FICHIERS de sw.js. Ne jamais recopier les dates sans les relire.
// Statut : 'À confirmer' ou 'Confirmé' (seulement avec un texte officiel 2027 sous les yeux).
// lieu : périodes où c'est ouvert seulement sur les eaux citées dans ouvertSur.
// ferme : périodes fermées, premier et dernier jour compris. verifier : dates locales inconnues, rien n'est affiché à la place.
const ARRETE = 'arrete'; const NATIONAL = 'national'; const FEDE = 'federation';
const statut = 'À confirmer';
export default {
  annee: 2027, departement: 'Saône-et-Loire', verifieLe: '2027-01-01', statut,
  sources: {
    [ARRETE]: { nom: 'Arrêté préfectoral permanent n° 71-2022-12-22-00001 (règles appliquées à 2027)', lien: 'https://www.peche-saone-et-loire.fr/wp-content/uploads/2022/12/AP-permanent-pêche-2023-VF.pdf' },
    modif: { nom: 'Arrêté modificatif n° 71-2026-01-09-00001 du 9 janvier 2026', lien: 'https://www.saone-et-loire.gouv.fr/contenu/telechargement/35866/301398/file/20260109_AP_Modif.pdf' },
    [FEDE]: { nom: 'Fédération de pêche de Saône-et-Loire, page Réglementation', lien: 'https://www.peche-saone-et-loire.fr/peche-pratique/extrait-de-la-reglementation/' },
    [NATIONAL]: { nom: 'Code de l’environnement, article R436-33, cité par la fédération', lien: 'https://www.peche-saone-et-loire.fr/peche-pratique/extrait-de-la-reglementation/peche-carnassiers-pendant-fermeture-de-peche-brochet/' },
  },
  // especes[id][catégorie]. Une espèce ou une catégorie absente s'affiche « À vérifier ».
  especes: {
    brochet: { 2: { ferme: [['2027-02-01', '2027-04-23']], source: ARRETE, statut } },
    truite: { 1: { ferme: [['2027-01-01', '2027-03-12'], ['2027-09-20', '2027-12-31']], source: ARRETE, statut }, 2: { ferme: [['2027-01-01', '2027-03-12']], note: 'Dates pour les cours d’eau. En étang ou en lac, à vérifier.', source: 'modif', statut } },
    perche: { 2: { ferme: [], source: ARRETE, statut } },
    carpe: { 2: { ferme: [], source: ARRETE, statut } },
    gardon: { 2: { ferme: [], source: ARRETE, statut } },
    tanche: { 2: { ferme: [], source: ARRETE, statut } },
    sandre: { 2: { ferme: [['2027-03-15', '2027-04-23']], lieu: [['2027-04-24', '2027-05-14']], ouvertSur: 'la Saône et le Doubs', source: ARRETE, statut } },
    'black-bass': { 2: { ferme: [['2027-04-18', '2027-06-18']], source: ARRETE, statut } },
  },
  leurres: { 2: { limites: [['2027-02-01', '2027-04-23']], source: NATIONAL, statut } },
  tailles: {
    brochet: { min: 60, max: 80, note: 'Selon les lieux, le brochet doit mesurer entre 60 et 80 cm pour être gardé.', source: FEDE, statut },
    sandre: { min: 50, source: FEDE, statut },
    'black-bass': { min: 40, source: FEDE, statut },
    truite: { min: 23, source: FEDE, statut },
  },
};

// Fiches de postes : où se placer et comment pêcher chaque espèce selon la saison. Tout est dans l'application, donc lisible sans réseau.
// Ce sont des habitudes générales de l'espèce, jamais des promesses sur un lieu précis.
export const POSTES = {
  roseaux: ['Roseaux et bordures', 'Longe la rive à un ou deux mètres du bord, sans marcher lourdement.'],
  arbre: ['Arbres noyés', 'Pose ta ligne juste à côté des branches, pas dedans.'],
  nenuphars: ['Nénuphars', 'Cherche les trous entre les feuilles et la limite de l’eau libre.'],
  herbier: ['Bord des herbiers', 'Passe le long des herbes, là où l’eau redevient libre.'],
  calme: ['Eau calme, à l’abri du courant', 'Cherche un bras, une anse ou l’arrière d’une avancée.'],
  cassure: ['Cassure de profondeur', 'C’est l’endroit où le fond descend d’un coup. Mesure-le avec un petit plomb.'],
  fosse: ['Zone la plus profonde', 'Cherche les trous et les extérieurs de virage, avec peu de courant.'],
  fond: ['Fond plat et mou', 'Pose l’appât au fond, sur une zone propre.'],
  ponton: ['Pontons et piles de pont', 'Pêche à l’ombre, au ras des poteaux, si l’accès est autorisé.'],
  gravier: ['Graviers et courant', 'Place-toi en amont et laisse filer l’appât dans la veine d’eau.'],
  surface: ['Près de la surface', 'Pêche dans les premiers centimètres, loin de ton ombre.'],
};
const e = (le, au, pron, postes, hiver, tech) => ({ le, au, pron, postes, hiver, tech });
// tech : [hiver, printemps, été, automne] ; chaque saison = [geste, appâts ou leurres conseillés]
export const FICHES = {
  brochet: e('le brochet', 'au brochet', 'il', ['roseaux', 'arbre', 'herbier', 'calme', 'cassure'], ['fosse', 'cassure', 'calme', 'arbre'], [
    ['Ramène très lentement près du fond, avec de longues pauses. Ou pose un poisson mort au bord d’une zone profonde.', ['Poisson mort', 'Leurre souple']],
    ['Dès la réouverture, longe les herbiers et les bordures peu profondes, sans te presser.', ['Leurre souple', 'Cuillère']],
    ['Pêche tôt le matin ou le soir, au bord des herbiers et à l’ombre. Évite les fortes chaleurs : il se remet mal d’un combat.', ['Leurre souple', 'Poisson nageur']],
    ['Peigne les bordures en éventail, puis la cassure. Marque des pauses.', ['Poisson nageur', 'Cuillère', 'Vif']]]),
  perche: e('la perche', 'à la perche', 'elle', ['ponton', 'arbre', 'herbier', 'cassure'], ['fosse', 'cassure', 'ponton'], [
    ['Descends un petit leurre ou un ver jusqu’au fond et anime très doucement sur place. Une touche ? Reste au même endroit.', ['Petit leurre souple', 'Ver de terre']],
    ['Cherche les bordures et les branches avec un ver sous un petit flotteur.', ['Ver de terre', 'Petite cuillère']],
    ['Cherche les groupes près des pontons et des herbiers, et guette les petits poissons qui sautent.', ['Petite cuillère', 'Petit leurre souple']],
    ['Explore la cassure et les pontons par petits bonds près du fond.', ['Petit leurre souple', 'Ver de terre']]]),
  sandre: e('le sandre', 'au sandre', 'il', ['cassure', 'fosse', 'ponton', 'gravier'], ['fosse', 'cassure'], [
    ['Fais glisser un leurre souple près du fond, tout doucement, ou pose un poisson mort.', ['Leurre souple', 'Poisson mort']],
    ['Quand la pêche est ouverte, cherche les fonds durs au lever ou au coucher du soleil.', ['Leurre souple', 'Ver de terre']],
    ['Pêche en fin de journée, près du fond, sur les cassures.', ['Leurre souple', 'Ver de terre']],
    ['Suis la cassure par petits bonds, en gardant le contact avec le fond.', ['Leurre souple', 'Vif']]]),
  silure: e('le silure', 'au silure', 'il', ['fosse', 'arbre', 'cassure'], ['fosse'], [
    ['Il bouge peu en eau froide. Concentre-toi sur les trous les plus profonds.', ['Gros vers', 'Poisson mort']],
    ['Quand l’eau se réchauffe, pose un bouquet de gros vers au bord d’un trou.', ['Gros vers', 'Pellets']],
    ['Cherche les bordures profondes et les gros arbres noyés, avec du matériel solide.', ['Gros vers', 'Gros leurre souple']],
    ['Tant que l’eau reste douce, pêche les trous et leurs bords.', ['Poisson mort', 'Gros vers']]]),
  'black-bass': e('le black-bass', 'au black-bass', 'il', ['nenuphars', 'arbre', 'herbier', 'ponton'], ['fosse', 'cassure', 'arbre'], [
    ['Il est très lent. Pose ton leurre près d’un obstacle profond et attends longtemps entre deux mouvements.', ['Leurre souple']],
    ['Hors fermeture, explore doucement les bordures ensoleillées.', ['Leurre souple', 'Spinnerbait']],
    ['Pêche l’ombre des nénuphars et des branches, tôt ou tard dans la journée.', ['Leurre de surface', 'Leurre souple']],
    ['Cherche les herbiers encore verts et leurs bords.', ['Spinnerbait', 'Leurre souple']]]),
  carpe: e('la carpe', 'à la carpe', 'elle', ['herbier', 'roseaux', 'arbre', 'fond'], ['fosse', 'calme', 'fond'], [
    ['Elle mange peu. Pose un petit appât dans une zone calme et profonde, avec très peu d’amorce.', ['Maïs doux', 'Ver de terre']],
    ['Cherche les bordures au soleil et les fonds propres près des herbiers.', ['Maïs doux', 'Ver de terre']],
    ['Pêche près des bordures le matin et le soir. Regarde les bulles et les remous.', ['Maïs doux', 'Bouillette', 'Pain']],
    ['Pose l’appât sur un fond propre, près d’un herbier ou d’une cassure, et amorce modérément.', ['Bouillette', 'Maïs doux']]]),
  tanche: e('la tanche', 'à la tanche', 'elle', ['nenuphars', 'herbier', 'roseaux', 'fond'], ['fosse', 'calme'], [
    ['Elle bouge très peu. Essaie un petit ver dans une zone calme et profonde, aux heures les plus douces.', ['Ver de terre', 'Asticots']],
    ['Pêche au flotteur, au ras du fond, près des herbiers.', ['Ver de terre', 'Asticots']],
    ['Viens tôt le matin et cherche les chapelets de petites bulles.', ['Maïs doux', 'Ver de terre']],
    ['Insiste sur les derniers herbiers, au ras du fond.', ['Ver de terre', 'Maïs doux']]]),
  gardon: e('le gardon', 'au gardon', 'il', ['calme', 'herbier', 'cassure', 'ponton'], ['fosse', 'calme'], [
    ['Ligne fine, petit hameçon, un seul asticot, près du fond et à l’abri du courant.', ['Asticots', 'Ver de vase']],
    ['Cherche les bordures au flotteur, en réglant bien la profondeur.', ['Asticots', 'Pain']],
    ['Pêche entre deux eaux et amorce par petites pincées.', ['Blé cuit', 'Pain']],
    ['Descends peu à peu vers le fond et vers la cassure.', ['Asticots', 'Blé cuit']]]),
  rotengle: e('le rotengle', 'au rotengle', 'il', ['nenuphars', 'surface', 'roseaux', 'herbier'], ['calme', 'cassure'], [
    ['Il est peu actif. Essaie une ligne très légère dans une zone abritée, à l’heure la plus douce.', ['Asticots', 'Pain']],
    ['Laisse descendre très lentement un petit appât près des herbes.', ['Asticots', 'Pain']],
    ['Pêche en surface au bord des nénuphars, avec une ligne sans plomb.', ['Pain', 'Mouche']],
    ['Profite des journées douces, près des derniers herbiers.', ['Asticots', 'Maïs doux']]]),
  breme: e('la brème', 'à la brème', 'elle', ['fond', 'cassure', 'fosse'], ['fosse', 'fond'], [
    ['Pose un petit appât au fond, dans la zone la plus calme et profonde.', ['Asticots', 'Ver de terre']],
    ['Pêche au fond et amorce un peu au même endroit.', ['Ver de terre', 'Asticots']],
    ['Cherche le fond au pied de la cassure, tôt ou tard.', ['Maïs doux', 'Ver de terre']],
    ['Garde l’appât immobile au fond : elle voyage en groupe.', ['Asticots', 'Maïs doux']]]),
  ablette: e('l’ablette', 'à l’ablette', 'elle', ['surface', 'ponton', 'gravier'], ['calme', 'fosse'], [
    ['Cherche une zone calme, un peu plus bas dans l’eau.', ['Asticots']], ['Pêche haut dans l’eau avec une ligne très fine.', ['Asticots', 'Pain']],
    ['Pêche juste sous la surface et lance souvent.', ['Asticots', 'Pain']], ['Descends un peu ta ligne si la surface est vide.', ['Asticots']]]),
  goujon: e('le goujon', 'au goujon', 'il', ['gravier', 'fond'], ['fosse', 'fond'], [
    ['Cherche le fond, dans un creux à l’abri du courant.', ['Ver de vase', 'Ver de terre']], ['Laisse rouler un petit ver sur le sable ou le gravier.', ['Ver de terre', 'Asticots']],
    ['Pêche les graviers peu profonds, l’appât au ras du fond.', ['Ver de terre', 'Asticots']], ['Cherche les graviers un peu plus profonds.', ['Ver de terre', 'Asticots']]]),
  chevesne: e('le chevesne', 'au chevesne', 'il', ['gravier', 'arbre', 'surface'], ['fosse', 'calme'], [
    ['Laisse dériver un appât naturel au fond, à la limite du courant.', ['Pain', 'Ver de terre']], ['Fais dériver ta ligne sous les branches.', ['Ver de terre', 'Petite cuillère']],
    ['Approche-toi sans bruit et pêche en surface, à l’ombre.', ['Pain', 'Cerise', 'Mouche']], ['Passe un petit leurre à la limite du courant.', ['Petite cuillère', 'Ver de terre']]]),
  barbeau: e('le barbeau', 'au barbeau', 'il', ['gravier', 'cassure'], ['fosse'], [
    ['Il mange peu. Cherche un trou calme en bas d’un courant.', ['Ver de terre', 'Asticots']], ['Pêche au fond, à la sortie des courants.', ['Ver de terre', 'Asticots']],
    ['Pose l’appât au fond dans le courant, matin et soir.', ['Asticots', 'Fromage', 'Ver de terre']], ['Cherche les fosses juste après les courants.', ['Ver de terre', 'Fromage']]]),
  truite: e('la truite', 'à la truite', 'elle', ['gravier', 'arbre', 'calme'], ['fosse', 'calme'], [
    ['Hors fermeture, pêche lentement près du fond, à l’abri du courant.', ['Ver de terre', 'Petite cuillère']], ['Laisse dériver un ver derrière les pierres et sous les berges.', ['Ver de terre', 'Petite cuillère']],
    ['Pêche tôt, dans l’eau fraîche et bien oxygénée. Arrête si l’eau est chaude.', ['Mouche', 'Petite cuillère']], ['Cherche les courants, tant que la pêche est ouverte.', ['Petite cuillère', 'Ver de terre']]]),
  'poisson-chat': e('le poisson-chat', 'au poisson-chat', 'il', ['fond', 'herbier', 'calme'], ['fosse', 'fond'], [
    ['Il bouge très peu en hiver. Choisis plutôt un autre poisson.', ['Ver de terre']], ['Pose un ver au fond, dans une zone calme et vaseuse.', ['Ver de terre']],
    ['Pêche au fond, en soirée. Attention aux piquants des nageoires.', ['Ver de terre']], ['Cherche les fonds vaseux encore tièdes.', ['Ver de terre']]]),
};
export const SAISONS = ['Hiver', 'Printemps', 'Été', 'Automne'];
export const saisonDe = (jour) => [0, 0, 1, 1, 1, 2, 2, 2, 3, 3, 3, 0][Number(jour.slice(5, 7)) - 1];
// Mots à chercher dans la boîte à pêche pour reconnaître un appât ou un leurre
export const MOTS = { 'Leurre souple': /leurres? souples?|shad|finesse|grub/, 'Petit leurre souple': /leurres? souples?|shad|finesse|grub/, 'Gros leurre souple': /leurres? souples?|shad/, 'Cuillère': /cuill[eè]re/, 'Petite cuillère': /cuill[eè]re/, 'Poisson nageur': /poissons? nageurs?|crank|jerk|minnow/, Spinnerbait: /spinner/, 'Leurre de surface': /surface|popper|stickbait/, Mouche: /mouche/, 'Ver de terre': /\bvers?\b(?! de vase)|lombric/, 'Gros vers': /\bvers?\b(?! de vase)|lombric/, 'Ver de vase': /vers? de vase/, Asticots: /asticot/, 'Maïs doux': /ma[iï]s/, Bouillette: /bouillette/, Pellets: /pellet/, Pain: /\bpain\b/, 'Blé cuit': /\bbl[eé]/, 'Poisson mort': /poissons? morts?/, Fromage: /fromage/ };
// Ces appâts et leurres peuvent prendre un brochet : interdits en 2e catégorie pendant sa fermeture (article R436-33)
export const RISQUE_BROCHET = /leurre|cuill|nageur|spinner|vif|poisson mort/i;

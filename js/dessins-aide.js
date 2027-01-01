// Dessins de l'aide : nœuds, montages, gestes pour relâcher un poisson. Tous originaux.
import { PLANCHES } from './planches.js';

const N = '#2a190f'; const CORAIL = '#b5492f'; const BLEU = '#2a6a8c'; const METAL = '#c3c0b4';
const cadre = (contenu, titre, h = 130) => `<svg class="schema" viewBox="0 0 200 ${h}" role="img" aria-label="${titre}">${contenu}</svg>`;
// Fil avec contour, pour bien voir ce qui passe dessus ou dessous
const fil = (d, c = CORAIL, e = 5) => `<path d="${d}" fill="none" stroke="${N}" stroke-width="${e + 2.4}"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${e}" stroke-linecap="round"/>`;
const double = (d) => `<path d="${d}" fill="none" stroke="${N}" stroke-width="12.4"/><path d="${d}" fill="none" stroke="${CORAIL}" stroke-width="10" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${N}" stroke-width="2"/>`;
const fleche = (d, x, y, angle) => `<path d="${d}" fill="none" stroke="${BLEU}" stroke-width="4" stroke-dasharray="1 8" stroke-linecap="round"/><path d="M-9 -7L3 0L-9 7Z" transform="translate(${x} ${y}) rotate(${angle})" fill="${BLEU}"/>`;
const trait = (d, c = N, e = 2.2) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${e}" stroke-linecap="round" stroke-linejoin="round"/>`;
const forme = (d, c, e = 2) => `<path d="${d}" fill="${c}" stroke="${N}" stroke-width="${e}" stroke-linejoin="round"/>`;

// Hameçon dont l'anneau est en (x, y) ; la tige part vers la droite (angle 0) ou vers le bas (angle 90)
const tige = (x, y, a, k = 1) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})"><path d="M10 0H34Q48 0 48 13T34 26L27 23" fill="none" stroke="${N}" stroke-width="6.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M10 0H34Q48 0 48 13T34 26L27 23" fill="none" stroke="${METAL}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></g>`;
const anneau = (x, y, r = 10) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${N}" stroke-width="6.6"/><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${METAL}" stroke-width="4"/>`;
// Moitié avant de l'anneau, redessinée par-dessus le fil : le fil semble passer dedans
const anneauAvant = (x, y, r = 10) => `<path d="M${x} ${y - r}A${r} ${r} 0 0 1 ${x} ${y + r}" fill="none" stroke="${N}" stroke-width="6.6"/><path d="M${x} ${y - r - 1}A${r} ${r} 0 0 1 ${x} ${y + r + 1}" fill="none" stroke="${METAL}" stroke-width="4"/>`;

// Spires autour du fil principal : renvoie [derrière, devant]
function spires(x0, x1, y, nb, a) {
  const pas = (x0 - x1) / nb; let arr = ''; let av = '';
  for (let i = 0; i < nb; i++) {
    const x = x0 - i * pas;
    av += fil(`M${x} ${y + a}Q${x - pas * 0.15} ${y} ${x - pas * 0.5} ${y - a}`, BLEU);
    arr += fil(`M${x - pas * 0.5} ${y - a}Q${x - pas * 0.85} ${y} ${x - pas} ${y + a}`, BLEU);
  }
  return [arr, av];
}
function cuillere(etape) {
  const principal = fil('M0 52H150', CORAIL);
  if (etape === 1) return cadre(tige(152, 58, 0, 0.9) + anneau(152, 58) + fil('M0 52H150') + fil('M150 52Q166 60 148 72Q110 88 60 88', BLEU) + anneauAvant(152, 58), 'Le fil passe dans l’anneau et revient');
  const [arr, av] = spires(124, 44, 52, 5, 11);
  const retour = fil('M150 52Q164 62 146 68Q132 71 124 63', BLEU);
  if (etape === 2) return cadre(tige(152, 58, 0, 0.9) + anneau(152, 58) + arr + principal + retour + av + fil('M44 63Q36 80 22 92', BLEU) + anneauAvant(152, 58), 'Le bout du fil fait cinq tours autour du fil');
  if (etape === 3) return cadre(tige(152, 58, 0, 0.9) + anneau(152, 58) + arr + fil('M44 63Q44 104 96 100Q128 96 135 62', BLEU) + principal + retour + av + fil('M135 62Q138 44 146 22', BLEU) + anneauAvant(152, 58) + `<circle cx="137" cy="60" r="19" fill="none" stroke="${N}" stroke-width="2.5" stroke-dasharray="5 5"/>`, 'Le bout repasse dans la petite boucle près de l’anneau');
  const serre = [0, 1, 2, 3, 4].map((i) => fil(`M${100 + i * 8} 44Q${106 + i * 8} 57 ${101 + i * 8} 70`, BLEU, 5)).join('');
  return cadre(tige(152, 57, 0, 0.9) + anneau(152, 57) + fil('M0 57H148') + serre + fil('M138 46L146 32', BLEU) + anneauAvant(152, 57) + fleche('M72 84H28', 24, 84, 180) + trait('M136 24L158 36M158 24L136 36', N, 3), 'Le nœud serré contre l’anneau');
}

// Nœud simple fait avec le fil doublé ; tours = nombre de passages dans la boucle.
// Une seule courbe, dont on redessine des morceaux (en % de sa longueur) pour montrer ce qui passe dessus.
function morceau(d, de, a) {
  const t = `fill="none" pathLength="100" stroke-dasharray="0 ${de} ${a - de} 200"`;
  return `<path d="${d}" ${t} stroke="${N}" stroke-width="12.4"/><path d="${d}" ${t} stroke="${CORAIL}" stroke-width="10"/><path d="${d}" ${t} stroke="${N}" stroke-width="2"/>`;
}
const NOEUD = 'M84 0Q84 60 104 96Q124 110 134 80Q140 40 118 26Q92 12 72 20Q50 30 66 46Q80 56 104 62Q130 67 154 66';
const NOEUD2 = `${NOEUD}Q182 66 170 80Q156 92 130 84Q106 78 108 92Q110 104 118 122`;
function noeudDouble(tours) {
  const d = tours === 2 ? NOEUD2 : NOEUD;
  const k = tours === 2 ? 0.745 : 1; // la courbe à deux tours est plus longue
  const m = (de, a) => morceau(d, de * k, a * k);
  const base = double(d) + m(8, 25) + m(55, 72);
  if (tours === 2) return base + m(90, 101) + morceau(d, 24, 29.5) + morceau(d, 90, 100) + fil('M115 121Q98 142 112 154Q124 160 132 150Q136 136 121 121');
  return base + m(90, 100) + fil('M153 63Q176 50 192 62Q194 72 180 74Q166 74 153 69');
}
function palomar(etape) {
  if (etape === 1) return cadre(tige(112, 60, 0, 1) + anneau(112, 60, 13) + double('M0 60H104') + fil('M103 57Q128 30 150 38Q160 46 146 54Q128 58 103 63') + anneauAvant(112, 60, 13) + fleche('M20 88H70', 74, 88, 0), 'La boucle du fil plié en deux passe dans l’anneau');
  if (etape === 2) return cadre(tige(110, 112, 90, 0.8) + anneau(110, 112) + noeudDouble(1) + `<path d="M100 112A10 10 0 0 0 120 112" fill="none" stroke="${N}" stroke-width="6.6"/><path d="M100 111A10 10 0 0 0 120 111" fill="none" stroke="${METAL}" stroke-width="4"/>`, 'Un nœud simple, sans serrer, avec le fil doublé', 165);
  if (etape === 3) return cadre(fil('M96 40Q40 60 44 112Q56 150 100 146Q150 146 156 110Q156 60 104 40', CORAIL) + double('M100 0V34') + tige(100, 66, 90, 0.9) + anneau(100, 66) + forme('M84 32Q100 22 116 32Q122 44 114 54Q100 60 86 54Q78 44 84 32Z', CORAIL) + trait('M88 38Q100 46 112 38M86 46Q100 54 114 46', N, 2.5) + fleche('M176 126Q186 92 172 64', 170, 60, 245), 'La grande boucle passe par-dessus l’hameçon entier', 165);
  return cadre(tige(130, 60, 0, 1) + anneau(130, 60) + double('M0 60H98') + [0, 1, 2].map((i) => fil(`M${98 + i * 8} 48Q${104 + i * 8} 60 ${99 + i * 8} 72`)).join('') + fil('M100 48L92 34') + anneauAvant(130, 60) + fleche('M74 88H28', 24, 88, 180), 'Le nœud serré contre l’anneau');
}
function boucle(etape) {
  if (etape === 1) return cadre(double('M0 65H112') + fil('M110 62Q150 36 182 56Q190 66 180 76Q150 94 110 68') + fleche('M20 98H70', 74, 98, 0), 'Le fil plié en deux');
  if (etape === 2) return cadre(noeudDouble(1), 'Un nœud simple avec le fil doublé, sans serrer', 130);
  if (etape === 3) return cadre(noeudDouble(2), 'Le bout repasse une deuxième fois', 165);
  return cadre(double('M0 65H76') + fil('M112 60Q150 34 184 55Q192 65 184 75Q150 96 112 70') + [0, 1, 2, 3].map((i) => fil(`M${80 + i * 9} 51Q${88 + i * 9} 65 ${81 + i * 9} 79`)).join('') + fleche('M58 98H20', 16, 98, 180) + fleche('M130 108H172', 176, 108, 0), 'La boucle terminée');
}

const num = (x, y, t) => `<circle cx="${x}" cy="${y}" r="12" fill="#dcb765" stroke="${N}" stroke-width="2.5"/><text x="${x}" y="${y + 5.5}" text-anchor="middle" font-family="Source Sans,sans-serif" font-weight="700" font-size="16" fill="${N}">${t}</text>`;
const eau = (h, surface) => `<rect width="200" height="${h}" rx="2" fill="#f4f1e2"/><path d="M0 ${surface}q12-7 25 0t25 0t25 0t25 0t25 0t25 0t25 0t25 0V${h - 20}H0Z" fill="#c6d6d2"/><path d="M0 ${h - 34}Q50 ${h - 44} 100 ${h - 35}T200 ${h - 36}V${h - 16}V${h}H0Z" fill="#d3bd8c"/><path d="M178 ${h - 36}q-9-22 2-40M186 ${h - 36}q8-16 1-30" stroke="#6c7a45" stroke-width="5" fill="none" stroke-linecap="round"/>`;
const ver = (x, y) => trait(`M${x - 11} ${y + 7}q5-8 10-1t10-1t6-7`, N, 8) + trait(`M${x - 11} ${y + 7}q5-8 10-1t10-1t6-7`, '#b9746a', 4.5);
const plomb = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#7d8791" stroke="${N}" stroke-width="2.5"/>`;
const emerillon = (x, y, a = 90) => `<g transform="translate(${x} ${y}) rotate(${a})"><circle cx="-9" r="4.5" fill="none" stroke="${N}" stroke-width="2.5"/><circle cx="9" r="4.5" fill="none" stroke="${N}" stroke-width="2.5"/><rect x="-5" y="-4" width="10" height="8" rx="3" fill="#dcb765" stroke="${N}" stroke-width="2.2"/></g>`;
const hamecon = (x, y) => trait(`M${x} ${y}v16q0 9-8 9t-8-8l4 2`, N, 3);

const MONTAGES = {
  flotteur: () => cadre(eau(270, 62) + trait('M196 6Q150 14 96 34V210', N, 2.2)
    + `<ellipse cx="96" cy="66" rx="12" ry="20" fill="#fffaf0"/><path d="M84 64Q84 46 96 46T108 64Z" fill="${CORAIL}"/><ellipse cx="96" cy="66" rx="12" ry="20" fill="none" stroke="${N}" stroke-width="2"/>` + trait('M96 46V32', CORAIL, 5)
    + plomb(96, 116, 6) + plomb(96, 134, 5) + plomb(96, 150, 4) + emerillon(96, 173) + hamecon(96, 203) + ver(90, 224)
    + num(136, 30, 1) + num(128, 68, 2) + num(124, 130, 3) + num(124, 173, 4) + num(124, 212, 5), 'Montage au flotteur, de haut en bas : fil, flotteur, plombs, émerillon, hameçon', 270),
  plombee: () => cadre(eau(210, 40) + trait('M0 14L70 150', N, 2.2) + trait('M70 150L172 160', N, 2.2)
    + `<path d="M54 149Q54 141 64 142Q80 144 90 152Q78 160 62 158Q53 157 54 149Z" fill="#7d8791" stroke="${N}" stroke-width="2.8"/>` + `<circle cx="99" cy="153" r="5.5" fill="${CORAIL}" stroke="${N}" stroke-width="2.5"/>` + emerillon(118, 155, 5) + trait('M172 160q10 1 10-6t-7-7l1 5', N, 3) + ver(168, 158)
    + num(24, 92, 1) + num(66, 122, 2) + num(97, 128, 3) + num(122, 130, 4) + num(150, 184, 5) + num(158, 128, 6), 'Montage plombée posé au fond : fil, plomb coulissant, perle, émerillon, bas de ligne, hameçon', 210),
  leurre: () => cadre('<rect width="200" height="150" rx="2" fill="#d5e0da"/>' + trait('M0 22L48 62', N, 2.4)
    + forme('M50 74Q66 54 96 60Q132 62 150 70Q160 60 176 54Q188 58 180 74Q186 92 174 96Q160 90 150 80Q130 92 96 92Q62 94 50 78Z', '#9aa75c')
    + trait('M78 86Q112 90 148 78', '#eee6b4', 5) + trait('M56 74H116Q124 74 124 66V46Q124 34 113 36L108 42', N, 7.5) + trait('M56 74H116Q124 74 124 66V46Q124 34 113 36L108 42', METAL, 3.6)
    + forme('M50 60Q70 58 72 76Q70 94 52 92Q34 90 34 76Q36 62 50 60Z', '#7d8791') + `<circle cx="48" cy="60" r="5" fill="none" stroke="${N}" stroke-width="2"/><circle cx="50" cy="76" r="5" fill="#fff" stroke="${N}" stroke-width="2.5"/><circle cx="49" cy="76" r="2" fill="${N}"/>`
    + num(24, 20, 1) + num(48, 116, 2) + num(110, 116, 3) + num(148, 40, 4) + num(176, 118, 5), 'Leurre souple sur sa tête plombée : fil, tête plombée, corps, pointe de l’hameçon, queue', 150),
};

// Planche retournée, tête à gauche ; l = largeur de la case
const petit = (id, x, y, l) => { const p = PLANCHES[id]; const w = l * 0.96; const h = (w * p.h) / p.l; return `<image href="planches/${id}.webp" width="${w}" height="${h}" transform="translate(${x + w + l * 0.02} ${y + (l * 0.6 - h) / 2}) scale(-1 1)"/>`; };
const goutte = (x, y, k = 1) => `<path d="M0 -10Q9 2 0 9Q-9 2 0 -10Z" transform="translate(${x} ${y}) scale(${k})" fill="#5c93ac" stroke="${N}" stroke-width="2.5"/>`;
const vagues = (y) => `<path d="M0 ${y}q12-8 25 0t25 0t25 0t25 0t25 0t25 0t25 0t25 0V130H0Z" fill="#bcd0cf"/>`;
// Main en coupe, paume vers le haut
const paume = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k} 1)">${forme('M-34 -4Q-36 -12 -28 -12Q-20 -2 0 -2H24Q34 -2 34 8Q30 26 4 26Q-28 26 -34 -4Z', '#dfb48e')}${trait('M-22 10q6 8 16 10M-16 6q7 7 16 9M-6 20q12 3 24-2M22 4q5 2 7 7M14 4q6 3 8 9', N, 1)}${trait('M34 8L58 24', N, 19)}${trait('M34 8L58 24', '#dcb765', 15)}</g>`;
const GESTES = {
  mouiller: () => cadre(vagues(84) + paume(92, 62) + goutte(70, 34, 1.2) + goutte(96, 22, 1.4) + goutte(120, 38, 1.1) + trait('M56 104q12-7 24 0M112 110q12-7 24 0', '#fff', 4), 'Une main mouillée au-dessus de l’eau'),
  epuisette: () => cadre(vagues(40) + trait('M150 60L198 14', N, 9) + trait('M150 60L198 14', '#c98d4e', 5) + '<path d="M22 60Q24 122 88 122T154 60Z" fill="#ffffffaa"/>' + trait('M40 62L70 118M64 62L98 120M90 62L122 112M136 62L104 120M110 62L74 118M84 62L46 104', '#7fa7ae', 2) + petit('gardon', 34, 48, 110) + `<ellipse cx="88" cy="60" rx="66" ry="11" fill="none" stroke="${N}" stroke-width="7"/><ellipse cx="88" cy="60" rx="66" ry="11" fill="none" stroke="#b5492f" stroke-width="3.5"/><path d="M22 60Q24 122 88 122T154 60" fill="none" stroke="${N}" stroke-width="2"/>`, 'Le poisson reste dans l’eau, dans l’épuisette'),
  pince: () => cadre(petit('perche', 66, 22, 142) + trait('M72 76Q84 74 82 86Q74 92 70 84', N, 3.5) + trait('M72 76H44', N, 3.5) + trait('M60 72L6 46M60 80L4 106', N, 12) + trait('M34 61L6 46M34 92L4 106', CORAIL, 7) + trait('M60 72L34 61M60 80L34 92', METAL, 6) + `<circle cx="42" cy="77" r="6" fill="${METAL}" stroke="${N}" stroke-width="2"/>` + fleche('M58 22H24', 20, 22, 180), 'La pince tient l’hameçon et recule'),
  couper: () => cadre(petit('perche', 78, 22, 128) + trait('M0 74H92', CORAIL, 3.5) + trait('M66 60L28 104M66 92L28 46', N, 9) + trait('M66 60L38 93M66 92L38 58', METAL, 4.5) + [['24', '38'], ['24', '112']].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10" fill="none" stroke="${N}" stroke-width="9"/><circle cx="${x}" cy="${y}" r="10" fill="none" stroke="#dcb765" stroke-width="4"/>`).join(''), 'Le fil est coupé au ras de la bouche'),
  porter: () => cadre(vagues(108) + petit('carpe', 26, 4, 148) + paume(66, 78, -1) + paume(132, 78), 'Deux mains sous le ventre du poisson, bien à plat'),
  relacher: () => cadre(vagues(30) + petit('gardon', 34, 34, 118) + paume(112, 100) + fleche('M40 112H16', 12, 112, 180) + trait('M14 54q8-6 16 0M10 74q8-6 16 0', '#fff', 4), 'Le poisson repart tout seul dans l’eau'),
};
export const dessinNoeud = { cuillere, palomar, boucle };
export const dessinMontage = (id) => MONTAGES[id]();
export const dessinGeste = (id) => GESTES[id]();

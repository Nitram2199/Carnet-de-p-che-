// Tous les dessins de l'application (originaux, en SVG). Les poissons regardent vers la gauche.
import { enFete, tenueBouchon, bonnetPoisson } from './fetes.js';

let compteur = 0;
const n = (x) => Math.round(x * 10) / 10;

// Corps simple : x0 = nez, x1 = base de la queue, y = ligne du milieu, h = hauteur du dos, b = hauteur du ventre, p = demi-largeur à la queue
function corps(x0, x1, y, h, b, p, bosse = 0.4) {
  const L = x1 - x0;
  return `M${x0} ${y}C${n(x0 + 5)} ${n(y - h * 0.65)} ${n(x0 + L * bosse * 0.5)} ${y - h} ${n(x0 + L * bosse)} ${y - h}S${n(x0 + L * 0.82)} ${y - p - 1} ${x1} ${y - p}L${x1} ${y + p}C${n(x0 + L * 0.82)} ${y + p + 1} ${n(x0 + L * (bosse + 0.28))} ${y + b} ${n(x0 + L * bosse)} ${y + b}S${n(x0 + 4)} ${n(y + b * 0.7)} ${x0} ${y}Z`;
}
// Queue : creux = profondeur de l'échancrure
function queue(x, y, p, h, long = 32, creux = 14) {
  const e = x + long;
  return `M${x - 6} ${y - p}Q${x + long * 0.4} ${n(y - h * 0.6)} ${e - 3} ${y - h}Q${e + 3} ${y - h + 1} ${e} ${n(y - h * 0.7)}Q${e - creux} ${y} ${e} ${n(y + h * 0.7)}Q${e + 3} ${y + h - 1} ${e - 3} ${y + h}Q${x + long * 0.4} ${n(y + h * 0.6)} ${x - 6} ${y + p}Z`;
}
const points = (liste, r, c) => liste.map(([x, y, k = 1]) => `<circle cx="${x}" cy="${y}" r="${r * k}" fill="${c}"/>`).join('');
const barbillon = (d, c, e = 3) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${e}" stroke-linecap="round"/>`;
function ecailles(x0, x1, y0, y1, pas, c, op = 0.5) {
  let d = '';
  for (let y = y0, i = 0; y <= y1; y += pas * 0.75, i++)
    for (let x = x0 + (i % 2) * pas * 0.5; x <= x1; x += pas) d += `M${n(x)} ${n(y - pas * 0.4)}q${n(-pas * 0.5)} ${n(pas * 0.4)} 0 ${n(pas * 0.8)}`;
  return `<path d="${d}" fill="none" stroke="${c}" stroke-width="1.8" stroke-linecap="round" opacity="${op}"/>`;
}

const DESSINS = {
  brochet: () => ({
    trait: '#3f5a33', dos: '#6f9a4e', flanc: '#93bd66', ventre: '#f3efc4', dy: 7, vy: 20,
    corps: 'M8 60Q10 54 24 53Q38 52 48 46C62 38 100 40 128 45Q146 49 162 54L162 66Q146 72 126 76C96 82 62 80 48 73Q36 68 20 67Q8 66 8 60Z',
    nageoires: '#d99a55',
    derriere: ['M122 46Q126 26 140 26Q152 28 152 50Z', 'M122 74Q128 94 140 92Q150 88 150 70Z', queue(162, 60, 6, 24, 30, 13), 'M88 78Q92 92 104 92Q108 84 102 76Z'],
    motifs: points([[62, 52], [76, 48], [90, 53], [104, 49], [118, 54], [134, 53], [148, 58], [68, 62], [84, 61], [98, 63], [112, 62], [128, 63]], 3.1, '#f6f0ae'),
    devant: ['M56 70Q62 86 74 84Q76 74 68 67Z'],
    bouche: 'M9 61Q24 62 37 62', oeil: [46, 54, 5.5, '#f3c84b'], joue: [50, 65],
  }),
  perche: () => ({
    trait: '#4c5a34', dos: '#83a04f', flanc: '#b9c973', ventre: '#fbf3cf', dy: 9, vy: 32,
    corps: corps(16, 154, 62, 34, 24, 7, 0.38), nageoires: '#ee6f4d',
    derriere: [['M52 34L56 14Q60 20 66 13Q71 20 78 14Q83 22 90 19Q96 26 104 26L108 40Z', '#8fa568'], ['M112 42Q114 26 124 27Q138 32 140 52Z', '#b7bd72'], queue(154, 62, 7, 23, 32, 11), 'M106 80Q112 100 124 96Q130 86 126 74Z', 'M62 84Q64 102 78 101Q84 92 80 82Z'],
    motifs: [58, 76, 94, 112, 130].map((x, i) => `<path d="M${x - 6} 20L${x + 6} 20Q${x + 4} 50 ${x} ${84 - i * 4}Q${x - 5} 50 ${x - 6} 20Z" fill="#47602f" opacity=".85"/>`).join(''),
    devant: [['M54 66Q66 60 72 70Q68 80 56 76Z', '#f0b35c']],
    bouche: 'M18 65Q24 70 32 69', oeil: [36, 54, 7, '#f3c84b'], joue: [42, 69],
  }),
  sandre: () => ({
    trait: '#565243', dos: '#8f8a66', flanc: '#c0b78a', ventre: '#fbf6e3', dy: 7, vy: 20,
    corps: corps(10, 158, 60, 21, 18, 6, 0.38), nageoires: '#d8c795',
    derriere: ['M56 42L60 20Q66 25 72 19Q78 25 85 21Q92 28 99 27L104 42Z', 'M110 44Q111 25 120 25Q138 32 142 53Z', queue(158, 60, 6, 22, 30, 12), 'M112 74Q118 92 128 89Q134 80 130 69Z', 'M62 76Q66 92 78 91Q82 84 78 75Z'],
    motifs: [54, 72, 90, 108, 126, 142].map((x) => `<ellipse cx="${x}" cy="46" rx="5" ry="13" fill="#6d6a49" opacity=".45"/>`).join(''),
    devant: ['M50 64Q62 60 68 69Q62 77 52 73Z'],
    sur: points([[64, 32], [74, 30], [84, 32], [94, 35], [69, 38], [80, 38], [118, 34], [126, 38], [121, 43], [132, 45]], 1.9, '#5f5b41'),
    bouche: 'M12 63Q22 68 36 66', oeil: [32, 52, 8, '#dff1ee'], joue: [44, 67],
    apres: '<path d="M18 65l2 6l3 -5zM25 67l2 5l3 -5z" fill="#fff" stroke="#565243" stroke-width="1"/>',
  }),
  silure: () => ({
    trait: '#39404a', dos: '#5d6875', flanc: '#7d8996', ventre: '#e9e4d6', dy: 9, vy: 26,
    corps: 'M10 60C10 40 32 34 56 36C90 38 130 46 170 54L170 64C140 74 100 86 60 84C30 84 10 78 10 60Z', nageoires: '#6b7683',
    derriere: ['M74 38Q76 24 84 24Q91 28 88 41Z', 'M84 82Q100 98 130 92Q158 86 170 64L160 62Z', queue(170, 59, 6, 14, 20, 1), 'M64 82Q66 95 76 95Q82 90 78 81Z'],
    motifs: points([[60, 46], [74, 54, 1.4], [92, 50], [108, 56, 1.5], [124, 54], [140, 60, 1.2], [84, 64], [100, 66], [118, 66], [152, 59], [66, 62, 1.2]], 4, '#4a5461').replaceAll('/>', ' opacity=".55"/>'),
    devant: ['M54 70Q68 64 76 74Q70 86 58 80Z'],
    bouche: 'M11 63Q26 72 44 67', oeil: [40, 50, 4.6, '#e9d27a'], joue: [48, 60],
    apres: barbillon('M20 50Q6 34 22 12', '#39404a', 3.4) + barbillon('M28 46Q24 26 48 14', '#39404a', 3.4) + barbillon('M22 76Q16 88 22 98', '#39404a') + barbillon('M32 80Q30 92 38 102', '#39404a'),
  }),
  'black-bass': () => ({
    trait: '#3d5236', dos: '#668a52', flanc: '#9fbd74', ventre: '#fbf6dc', dy: 10, vy: 28,
    corps: corps(12, 152, 60, 29, 27, 9, 0.42), nageoires: '#87a667',
    derriere: ['M58 34L62 18Q68 24 75 18Q82 26 92 26L98 36Q102 18 114 20Q130 28 132 48Z', queue(152, 60, 9, 25, 34, 9), 'M106 80Q112 98 124 95Q132 86 128 74Z', 'M64 84Q68 100 80 98Q84 90 80 82Z'],
    motifs: '<path d="M50 60Q60 53 68 60T86 60T104 60T122 60T152 60" fill="none" stroke="#3d5236" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/>' + points([[70, 44], [84, 42], [98, 45], [112, 47]], 2.6, '#4f7040'),
    devant: ['M56 68Q68 64 74 73Q68 82 58 78Z'],
    bouche: 'M13 60Q24 74 46 70', epaisBouche: 3.4, oeil: [38, 50, 6.6, '#e8a03e'], joue: [50, 78],
  }),
  carpe: () => ({
    trait: '#6d4a24', dos: '#a8763a', flanc: '#d3a254', ventre: '#fae6b0', dy: 11, vy: 38,
    corps: corps(16, 152, 62, 36, 30, 9, 0.42), nageoires: '#c17a3f',
    derriere: ['M58 30Q60 10 74 13Q96 20 124 24Q132 30 132 50Z', queue(152, 62, 9, 27, 34, 14), 'M112 82Q116 100 126 98Q132 88 128 74Z', 'M74 88Q78 104 90 102Q94 94 90 86Z'],
    motifs: ecailles(62, 150, 34, 92, 13, '#7d5426', 0.6),
    devant: ['M54 76Q68 72 74 82Q68 92 56 86Z'],
    bouche: 'M18 68Q24 73 30 69', oeil: [38, 54, 6, '#f0cf6b'], joue: [44, 69],
    apres: barbillon('M22 72Q16 78 18 86', '#6d4a24') + barbillon('M30 73Q28 80 32 87', '#6d4a24'),
  }),
  tanche: () => ({
    trait: '#39432a', dos: '#5f7038', flanc: '#8a9444', ventre: '#e6cf74', dy: 10, vy: 34,
    corps: corps(16, 150, 62, 29, 27, 13, 0.42), nageoires: '#4f5a37',
    derriere: ['M76 36Q74 10 90 10Q110 14 108 42Z', 'M144 49Q160 38 176 40Q188 44 187 62Q188 80 176 84Q160 86 144 75Z', 'M108 82Q108 102 120 102Q134 96 130 74Z', 'M70 86Q70 106 84 106Q96 100 90 84Z'],
    motifs: ecailles(64, 146, 42, 84, 7, '#4b5829', 0.4),
    devant: ['M52 72Q68 64 78 76Q74 90 56 84Z'],
    bouche: 'M18 67Q24 71 29 67', oeil: [38, 55, 5, '#e8502f'], joue: [44, 68],
    apres: barbillon('M26 71Q24 76 27 80', '#39432a', 2.6),
  }),
  gardon: () => ({
    trait: '#48636f', dos: '#6f9fae', flanc: '#cfe3e6', ventre: '#ffffff', dy: 11, vy: 34,
    corps: corps(18, 152, 60, 27, 25, 7, 0.42), nageoires: '#f0935a',
    derriere: [['M78 35Q80 12 92 13Q106 22 110 40Z', '#c99a74'], queue(152, 60, 7, 25, 34, 17), 'M106 78Q110 95 118 94Q130 86 130 71Z', 'M76 83Q80 98 90 97Q94 90 90 81Z'],
    motifs: ecailles(62, 148, 44, 80, 11, '#7ba0ab', 0.55),
    devant: ['M54 68Q66 64 72 73Q66 81 56 77Z'],
    bouche: 'M19 62Q24 66 30 65', oeil: [38, 53, 7.5, '#e2432e'], joue: [44, 67],
  }),
  rotengle: () => ({
    trait: '#7a5a22', dos: '#a99540', flanc: '#f0cc62', ventre: '#fff4c4', dy: 9, vy: 38,
    corps: corps(18, 152, 62, 33, 30, 7, 0.44), nageoires: '#e5432f',
    derriere: ['M98 34Q102 12 113 15Q126 26 128 46Z', queue(152, 62, 7, 26, 34, 17), 'M106 84Q110 102 120 100Q132 90 132 73Z', 'M70 90Q74 106 84 104Q90 96 86 88Z'],
    motifs: ecailles(62, 148, 42, 86, 12, '#b98a2e', 0.6),
    devant: ['M54 72Q66 68 72 77Q66 86 56 81Z'],
    bouche: 'M18 60Q25 66 27 72', oeil: [38, 54, 6.8, '#f39a2c'], joue: [45, 69],
  }),
  breme: () => ({
    trait: '#5b5140', dos: '#8b7c5c', flanc: '#c9b688', ventre: '#f6ead0', dy: 12, vy: 58,
    corps: 'M18 62C24 50 34 42 44 32C54 16 76 10 92 16C116 26 134 50 154 56L154 68C140 74 124 88 104 98C82 108 54 102 40 84C32 76 22 72 18 62Z', nageoires: '#6f6a62',
    derriere: ['M92 18Q100 2 108 5Q116 18 120 40Z', 'M154 56Q170 40 186 34Q190 36 187 44Q172 60 190 90Q190 98 184 96Q166 84 154 68Z', 'M92 100Q96 114 106 111Q122 96 150 70L146 66Z', 'M62 98Q66 112 76 111Q80 106 76 98Z'],
    motifs: ecailles(60, 146, 28, 98, 11, '#8a784f', 0.5),
    devant: ['M54 74Q66 72 70 82Q64 90 56 84Z'],
    bouche: 'M19 64Q24 68 30 66', oeil: [40, 54, 6, '#f0dfa0'], joue: [46, 68],
  }),
  ablette: () => ({
    trait: '#3f6678', dos: '#4fa3a8', flanc: '#e3f1f5', ventre: '#ffffff', dy: 9, vy: 22,
    corps: corps(26, 148, 58, 15, 17, 4.5, 0.44), nageoires: '#b9d3d6',
    derriere: ['M94 46Q97 30 105 31Q113 38 114 50Z', queue(148, 58, 4.5, 19, 28, 15), 'M96 72Q100 86 107 84Q124 72 130 62Z', 'M74 73Q78 83 85 82Q88 77 85 72Z'],
    motifs: '<path d="M54 57Q100 54 148 57" stroke="#a9cbd6" stroke-width="3" fill="none"/>' + points([[72, 64, 0.7], [90, 63], [110, 61, 0.7]], 2.2, '#fff'),
    devant: ['M54 63Q66 62 70 68Q62 73 54 69Z'],
    bouche: 'M25 55Q32 58 34 64', oeil: [43, 54, 6.8, '#f4f7f2'], joue: [50, 65],
    apres: '<path d="M150 22l2.5 6l6 2.5l-6 2.5l-2.5 6l-2.5 -6l-6 -2.5l6 -2.5z" fill="#ffe08a"/>',
  }),
  goujon: () => ({
    trait: '#6b5232', dos: '#a68a58', flanc: '#d9c08a', ventre: '#fff6dc', dy: 7, vy: 17,
    corps: 'M22 66C24 54 38 46 58 44C90 42 126 50 152 56L152 66C120 72 90 76 60 76C40 77 24 76 22 66Z', nageoires: '#e6cd98',
    derriere: ['M80 46Q82 28 92 28Q104 36 106 48Z', queue(152, 61, 5, 19, 30, 12), 'M106 72Q110 86 118 84Q124 78 122 69Z', 'M76 75Q80 88 90 86Q92 80 88 74Z'],
    motifs: points([[62, 59], [78, 59], [94, 59], [110, 60], [125, 60, 0.85], [139, 61, 0.7]], 5, '#4f5d6e') + points([[70, 50], [86, 50], [102, 52], [118, 54]], 1.8, '#6b5232'),
    devant: ['M52 70Q64 66 70 74Q62 82 53 77Z'],
    sur: points([[90, 36], [97, 41], [172, 50], [174, 72]], 1.6, '#6b5232'),
    bouche: 'M27 73Q33 77 38 73', oeil: [44, 56, 6.4, '#f3dc8e'], joue: [48, 69],
    apres: barbillon('M31 75Q26 80 28 87', '#6b5232', 2.8),
  }),
  chevesne: () => ({
    trait: '#4b5148', dos: '#7f8a72', flanc: '#cdd0b4', ventre: '#fdf9e8', dy: 8, vy: 28,
    corps: 'M12 58C14 44 32 36 58 36C94 36 128 48 156 53L156 66C128 74 96 84 62 84C34 84 13 76 12 58Z', nageoires: '#e59a63',
    derriere: [['M84 39Q88 20 98 20Q110 28 112 45Z', '#7e8474'], [queue(156, 59.5, 6.5, 22, 32, 9), '#6f776a'], 'M106 78Q108 96 120 96Q134 90 132 71Z', 'M78 83Q80 97 92 97Q98 90 92 81Z'],
    motifs: ecailles(62, 152, 42, 80, 11, '#3f463c', 0.85),
    devant: ['M54 67Q66 62 74 72Q68 80 56 77Z'],
    bouche: 'M13 62Q24 70 38 66', epaisBouche: 5, coulBouche: '#fff3df', oeil: [38, 52, 6, '#f1d88a'], joue: [48, 72],
  }),
  barbeau: () => ({
    trait: '#66512c', dos: '#97803f', flanc: '#cdb468', ventre: '#fff3cf', dy: 8, vy: 22,
    corps: 'M8 70C14 60 30 48 54 42C80 36 126 48 160 55L160 66C130 72 100 79 66 79C40 80 14 80 8 70Z', nageoires: '#ec8a4b',
    derriere: [['M78 41L84 12Q98 24 106 46Z', '#b0843f'], queue(160, 60, 6, 22, 30, 15), 'M118 74Q122 94 130 92Q136 82 134 70Z', 'M82 79Q86 94 96 92Q98 84 94 77Z'],
    motifs: ecailles(62, 156, 48, 74, 9, '#7d6530', 0.55),
    devant: ['M52 72Q66 66 73 76Q66 85 54 80Z'],
    bouche: 'M16 77Q24 82 32 77', oeil: [40, 57, 5.4, '#f0d98a'], joue: [46, 69],
    apres: barbillon('M13 75Q6 82 9 91', '#66512c') + barbillon('M30 79Q27 88 32 95', '#66512c'),
  }),
  truite: () => ({
    trait: '#46605a', dos: '#7ba08a', flanc: '#cfdccb', ventre: '#fffdf2', dy: 11, vy: 28,
    corps: corps(12, 154, 60, 25, 23, 9, 0.42), nageoires: '#9db79c',
    derriere: ['M74 37Q78 16 88 17Q104 24 108 41Z', 'M128 48Q130 36 138 36Q144 40 140 51Z', queue(154, 60, 9, 23, 32, 6), 'M108 78Q114 94 122 92Q130 84 126 73Z', 'M76 81Q80 96 90 94Q94 88 90 80Z'],
    motifs: '<path d="M44 61Q100 54 156 60" stroke="#ef8fa0" stroke-width="12" fill="none" opacity=".85"/>' + points([[48, 42], [58, 47], [68, 41], [78, 47], [88, 42], [98, 48], [108, 45], [118, 51], [128, 52], [140, 54], [64, 53], [84, 53], [104, 54], [72, 70], [92, 70], [112, 68], [132, 65], [146, 62]], 2, '#3a4a45'),
    devant: ['M54 69Q66 65 72 74Q66 82 56 78Z'],
    sur: points([[84, 26], [92, 30], [99, 35], [88, 35], [166, 48], [174, 46], [170, 56], [174, 66], [167, 71], [176, 76]], 1.9, '#3a4a45'),
    bouche: 'M13 63Q22 69 36 67', oeil: [37, 52, 6.4, '#f1e2a2'], joue: [46, 66],
  }),
  'poisson-chat': () => ({
    trait: '#40332c', dos: '#6e5648', flanc: '#94745d', ventre: '#f4d987', dy: 11, vy: 32,
    corps: 'M18 62C18 42 38 34 60 36C94 38 124 48 150 52L150 70C124 78 96 88 62 88C34 88 18 80 18 62Z', nageoires: '#5d4a3f',
    derriere: ['M72 38Q72 14 82 14Q96 22 96 42Z', 'M124 48Q128 32 140 35Q146 42 140 53Z', 'M144 52Q160 38 178 36Q184 38 182 46Q178 61 182 76Q184 84 178 86Q160 84 144 70Z', 'M92 84Q98 102 114 99Q134 90 136 73Z', 'M70 87Q72 100 82 100Q88 95 84 86Z'],
    motifs: '',
    devant: ['M56 74Q70 66 78 78Q72 90 58 85Z'],
    bouche: 'M20 66Q32 74 44 67', oeil: [44, 53, 5.4, '#f4e6b0'], joue: [54, 65],
    apres: ['M28 52Q14 44 8 28', 'M36 45Q32 32 38 18', 'M22 70Q10 70 4 82', 'M28 75Q18 82 16 96', 'M36 77Q32 88 36 100'].map((d) => barbillon(d, '#40332c', 3.2)).join(''),
  }),
  inconnue: () => ({
    trait: '#6b7f86', dos: '#a9c3c9', flanc: '#c9dde0', ventre: '#e9f4f4', dy: 10, vy: 32,
    corps: corps(18, 152, 60, 29, 27, 8, 0.42), nageoires: '#a9c3c9',
    derriere: ['M72 34Q78 14 92 16Q108 24 114 42Z', queue(152, 60, 8, 24, 32, 12), 'M92 84Q98 98 108 96Q116 88 114 79Z'],
    motifs: '<text x="96" y="76" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="46" fill="#3f5a63">?</text>',
    devant: [], bouche: 'M20 64Q26 68 32 66', oeil: [40, 53, 6.5, '#fff'], joue: [46, 68],
  }),
};

export function poisson(id, { gris = false, titre = '', bonnet = false } = {}) {
  const d = (DESSINS[id] || DESSINS.inconnue)();
  const clip = `c${++compteur}`;
  const nag = (f) => {
    const [t, c] = Array.isArray(f) ? f : [f, d.nageoires];
    return `<path d="${t}" fill="${c}" stroke="${d.trait}" stroke-width="3" stroke-linejoin="round"/>`;
  };
  const [ox, oy, r, iris] = d.oeil;
  return `<svg class="poisson${gris ? ' gris' : ''}" viewBox="0 0 200 120" ${titre ? `role="img" aria-label="${titre}"` : 'aria-hidden="true"'}>
<clipPath id="${clip}"><path d="${d.corps}"/></clipPath>
${d.derriere.map(nag).join('')}${d.sur || ''}
<g clip-path="url(#${clip})"><path d="${d.corps}" fill="${d.dos}"/><path d="${d.corps}" transform="translate(-3 ${d.dy})" fill="${d.flanc}"/><path d="${d.corps}" transform="translate(-3 ${d.vy})" fill="${d.ventre}"/>${d.motifs}</g>
<path d="${d.corps}" fill="none" stroke="${d.trait}" stroke-width="3.4" stroke-linejoin="round"/>
${d.devant.map(nag).join('')}
${d.coulBouche ? `<path d="${d.bouche}" fill="none" stroke="${d.trait}" stroke-width="${d.epaisBouche + 4}" stroke-linecap="round"/>` : ''}<path d="${d.bouche}" fill="none" stroke="${d.coulBouche || d.trait}" stroke-width="${d.epaisBouche || 3}" stroke-linecap="round"/>
<ellipse cx="${d.joue[0]}" cy="${d.joue[1]}" rx="4.6" ry="3" fill="#ff9d8a" opacity=".6"/>
<circle cx="${ox}" cy="${oy}" r="${r}" fill="${iris}" stroke="${d.trait}" stroke-width="2.4"/><circle cx="${ox - 0.6}" cy="${oy}" r="${n(r * 0.6)}" fill="#2b221d"/><circle cx="${n(ox - r * 0.32)}" cy="${n(oy - r * 0.3)}" r="${n(r * 0.24)}" fill="#fff"/>
${d.apres || ''}${bonnet ? bonnetPoisson(id) : ''}</svg>`;
}

// Bouchon, le petit flotteur qui accompagne le pêcheur
export const bouchon = () => `<svg class="bouchon" viewBox="0 0 90 112" aria-hidden="true">
<ellipse cx="45" cy="98" rx="38" ry="10" fill="#8fd3d6"/><ellipse cx="45" cy="98" rx="26" ry="6" fill="#c9eeec"/>
<g class="flotte"><path d="M45 22V8" stroke="#6b4a2f" stroke-width="5" stroke-linecap="round"/><circle cx="45" cy="8" r="6" fill="#ffd25a" stroke="#6b4a2f" stroke-width="3"/>
<path d="M45 20C68 20 78 40 76 60C74 84 60 98 45 98S16 84 14 60C12 40 22 20 45 20Z" fill="#fffaf0"/>
<path d="M45 20C68 20 78 40 76 58Q45 68 14 58C12 40 22 20 45 20Z" fill="#ee6f5a"/><path d="M27 32Q31 27 37 26" stroke="#ffc0b2" stroke-width="5" stroke-linecap="round" fill="none"/>
<path d="M45 20C68 20 78 40 76 60C74 84 60 98 45 98S16 84 14 60C12 40 22 20 45 20Z" fill="none" stroke="#6b4a2f" stroke-width="3.6"/>
<circle cx="33" cy="52" r="5.4" fill="#3b2a20"/><circle cx="57" cy="52" r="5.4" fill="#3b2a20"/><circle cx="31.4" cy="50" r="1.8" fill="#fff"/><circle cx="55.4" cy="50" r="1.8" fill="#fff"/>
<path d="M38 70Q45 78 52 70" stroke="#3b2a20" stroke-width="3.6" stroke-linecap="round" fill="none"/><ellipse cx="25" cy="66" rx="5" ry="3.4" fill="#ffb3a3"/><ellipse cx="65" cy="66" rx="5" ry="3.4" fill="#ffb3a3"/>${enFete() ? tenueBouchon() : ''}</g></svg>`;

const ICONES = {
  poissons: '<path d="M3 12q5-6 10-6 4 0 5 6-1 6-5 6-5 0-10-6zM17 12l5-4v8z"/><circle cx="8" cy="11" r="1.2" fill="currentColor" stroke="none"/>',
  journal: '<rect x="5" y="3" width="15" height="18" rx="3"/><path d="M9 3v18M3 7h4M3 12h4M3 17h4M12.5 8h4M12.5 12h4"/>',
  reglages: '<path d="M4 7h9M18 7h2M4 17h2M11 17h9"/><circle cx="15.5" cy="7" r="2.5"/><circle cx="8.5" cy="17" r="2.5"/>',
  hamecon: '<circle cx="15" cy="4" r="2"/><path d="M15 6v9a5 5 0 0 1-10 0v-3l3 3"/>',
  aide: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.6 2.6 0 1 1 3.8 2.3c-.9.5-1.3 1-1.3 2M12 17v.1"/>',
  fermer: '<path d="M5 5l14 14M19 5L5 19"/>',
  gants: '<path d="M8 17v-3.5L4.7 11a1.9 1.9 0 012.5-2.800L8 8.800V7a4.5 4.5 0 019 0v10z"/><path d="M7 17h11v4H7z"/>',
  touche: '<path d="M12 2.500v3M8.5 5.500h7V10a3.5 3.5 0 01-7 0zM8.5 8.500h7"/><path d="M2.5 16.500q3.2-3 6.4 0t6.4 0 6.2 0M6 21q3-2.5 6 0t6 0"/>',
  rate: '<path d="M12.5 2.500V14a4 4 0 01-8 0v-2.500l3 2"/><path d="M15 14.500l6 6M21 14.500l-6 6"/>',
  stats: '<path d="M4 20h16M7 16v-4M12 16V5M17 16V9"/>',
  poubelle: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  retour: '<path d="M14 5l-7 7 7 7"/>',
  lieu: '<path d="M12 21s7-6.5 7-12a7 7 0 0 0-14 0c0 5.5 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/>',
  gens: '<circle cx="9" cy="8" r="3.5"/><path d="M3 20c0-4 2.5-6 6-6s6 2 6 6M16 5a3.3 3.3 0 0 1 0 6.500M18 14.500c2 .8 3 2.7 3 5.5"/>',
  meteo: '<circle cx="8" cy="8" r="3"/><path d="M8 2v1M2 8h1M3.8 3.8l.7.7M12.2 3.8l-.7.7M8 19h9a4 4 0 0 0 .5-8 5.5 5.5 0 0 0-10.3 1.500A3.3 3.3 0 0 0 8 19z"/>',
  crayon: '<path d="M4 20l1-4L16 5l3 3L8 19z"/>',
  photo: '<rect x="3" y="7" width="18" height="13" rx="3"/><path d="M8 7l1.5-3h5L16 7"/><circle cx="12" cy="13.5" r="3.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  alerte: '<path d="M12 4l9 16H3z"/><path d="M12 10v4M12 17v.1"/>',
  etoile: '<path d="M12 3l2.7 5.7 6.3.8-4.6 4.3 1.2 6.200L12 17l-5.6 3 1.2-6.200L3 9.500l6.3-.8z"/>',
};
export const icone = (nom) => `<svg class="icone" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONES[nom] || ''}</svg>`;

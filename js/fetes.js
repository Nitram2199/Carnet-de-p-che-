// Décor de fin d'année : du 1er décembre au 6 janvier, calculé avec la date du téléphone.
// Il ne change que l'apparence. Les prises, les sorties et les photos ne sont jamais touchées.
let coupe = false;
const deux = (n) => String(n).padStart(2, '0');
// jour : 'AAAA-MM-JJ'
export const jourDeFete = (jour) => { const j = jour.slice(5); return j >= '12-01' || j <= '01-06'; };
const aujourdhui = () => { const d = new Date(); return `${d.getFullYear()}-${deux(d.getMonth() + 1)}-${deux(d.getDate())}`; };
export const reglerFetes = (visible) => { coupe = !visible; };
export const fetesVisibles = () => !coupe;
export const enFete = () => !coupe && jourDeFete(aujourdhui());
export const salut = () => (!enFete() ? '' : aujourdhui().slice(5, 7) === '01' ? 'Bonne année\u00a0! ' : 'Joyeuses fêtes\u00a0! ');

/* ---------- Dessins originaux, façon gravure ---------- */
const E = '#2a190f'; const VERT = '#3b4f22'; const BAIE = '#8f2b1b';
const n = (x) => Math.round(x * 10) / 10;
const FEUILLE = 'M0 0Q3 -6 8 -5Q10 -10 15 -7Q19 -11 23 -6Q28 -8 32 0Q28 8 23 6Q19 11 15 7Q10 10 8 5Q3 6 0 0Z';
const feuille = (x, y, a, k = 1) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})"><path d="${FEUILLE}" fill="${VERT}" stroke="${E}" stroke-width="1.6" stroke-linejoin="round"/><path d="M2 0H28M9 0l4-5M9 0l4 5M17 0l4-5M17 0l4 5" fill="none" stroke="#dfe0b4" stroke-width="1.1"/></g>`;
const baie = (x, y, r = 4.5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${BAIE}" stroke="${E}" stroke-width="1.5"/><circle cx="${x - r * 0.3}" cy="${y - r * 0.35}" r="${r * 0.25}" fill="#f6d9c4"/>`;
const brin = feuille(40, 24, 200, 1.1) + feuille(44, 24, -20, 1.1) + feuille(42, 26, 95, 0.75) + baie(38, 21) + baie(46, 19) + baie(43, 27);
export const houx = () => `<svg class="houx" viewBox="0 0 84 54" aria-hidden="true">${brin}</svg>`;
export const branche = houx;

// Rameau de sapin qui suit une courbe, avec ses aiguilles
function rameau(x0, x1, y, creux) {
  let d = ''; const pas = 3.2;
  for (let x = x0 + 2; x < x1 - 1; x += pas) { const t = (x - x0) / (x1 - x0); const h = y + creux * 4 * t * (1 - t); const s = t < 0.5 ? 1 : -1; d += `M${n(x)} ${n(h)}l${s * 4} ${-6.5}M${n(x)} ${n(h)}l${s * 4} ${7.5}`; }
  return `<path d="M${x0} ${y}Q${(x0 + x1) / 2} ${y + creux * 2} ${x1} ${y}" fill="none" stroke="#5b4026" stroke-width="2"/><path d="${d}" stroke="${VERT}" stroke-width="1.5" stroke-linecap="round" fill="none"/>`;
}
const troncon = `<svg viewBox="0 0 120 36" width="120" height="36">${rameau(0, 120, 9, 11)}${feuille(0, 10, 25, 0.62)}${feuille(120, 10, 155, 0.62)}${baie(2, 9, 3.6)}${baie(118, 9, 3.6)}${baie(60, 21, 3.4)}${baie(66, 23, 3)}</svg>`;
export const guirlande = () => troncon.repeat(5);

// Sapin gravé : des branches tombantes, hachurées du côté de l'ombre
function sapin(x, y, h) {
  let d = ''; let ombre = ''; const nb = Math.round(h / 5);
  for (let i = 1; i <= nb; i++) { const yy = y - h + (i * h * 0.9) / nb; const l = (i / nb) * h * 0.3 * (i % 2 ? 1 : 0.8); d += `M${x} ${n(yy - 4)}Q${n(x - l * 0.5)} ${n(yy)} ${n(x - l)} ${n(yy + 3)}M${x} ${n(yy - 4)}Q${n(x + l * 0.5)} ${n(yy)} ${n(x + l)} ${n(yy + 3)}`; for (let k = 0.25; k < 1; k += 0.22) { d += `M${n(x - l * k)} ${n(yy - 1 + k * 3)}l-2 4`; ombre += `M${n(x + l * k)} ${n(yy - 1 + k * 3)}l1 5M${n(x + l * k - 2)} ${n(yy - 1 + k * 3)}l1 5`; } }
  return `<path d="M${x} ${y}V${y - h}" stroke="${E}" stroke-width="2"/><path d="${d}${ombre}" fill="none" stroke="${VERT}" stroke-width="1.3" stroke-linecap="round"/>`;
}
const hachures = (x0, x1, y, nb, pas) => Array.from({ length: nb }, (_, i) => `M${x0 + ((i * 37) % 50)} ${y + i * pas}H${x1 - ((i * 53) % 70)}`).join('');
export const paysage = () => `<svg viewBox="0 0 360 124" aria-hidden="true"><path d="M0 74Q60 50 128 66T250 58T360 70" fill="none" stroke="#7a6444" stroke-width="1.2"/><path d="M150 66l9 7M164 65l10 9M180 63l11 10M198 61l12 11M218 59l12 12M238 58l12 12M258 58l10 10" stroke="#a58c62" stroke-width="1"/>${[[22, 92, 62], [48, 97, 84], [80, 95, 50], [286, 92, 56], [312, 97, 88], [342, 94, 60]].map((a) => sapin(...a)).join('')}<path d="M0 98Q70 88 120 98T240 97T360 96" fill="none" stroke="${E}" stroke-width="1.6"/><path d="${hachures(70, 320, 103, 6, 3.6)}" stroke="#1d506c" stroke-width="1.1"/><g transform="translate(140 62) scale(.95)">${brin}</g></svg>`;

const FLOCON = '<svg viewBox="0 0 24 24"><path d="M12 2V22M3.3 7L20.7 17M20.7 7L3.3 17M9 4l3 3 3-3M9 20l3-3 3 3" fill="none" stroke="#1d506c" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const FEUILLE_SEULE = `<svg viewBox="-2 -12 36 24">${feuille(0, 0, 0)}</svg>`;
export const neige = () => Array.from({ length: 16 }, (_, i) => `<i style="--x:${(i * 61 + 3) % 100}%;--t:${10 + (i % 4) * 4}px;--duree:${11 + ((i * 5) % 8)}s;--d:-${(i * 3.7).toFixed(1)}s">${FLOCON}</i>`).join('');
export const pluieDeFete = () => Array.from({ length: 14 }, (_, i) => `<i style="--x:${(i * 37 + 4) % 96}%;--d:${((i % 5) * 0.12).toFixed(2)}s;--t:${16 + ((i * 7) % 4) * 4}px">${i % 2 ? FLOCON : FEUILLE_SEULE}</i>`).join('');

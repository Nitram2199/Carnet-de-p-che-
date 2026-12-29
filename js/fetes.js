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

/* ---------- Dessins originaux ---------- */
const ENCRE = '#5a2a20';
// Bonnet : l'origine est le milieu du bord
const bonnet = (x, y, a, k) => `<g class="bonnet" transform="translate(${x} ${y}) rotate(${a}) scale(${k})" stroke="${ENCRE}" stroke-width="3.4" stroke-linejoin="round"><path d="M-21 -2C-19 -22 -4 -36 12 -33C26 -31 35 -20 37 -9C29 -17 23 -17 18 -14L21 -2Z" fill="#c62f33"/><path d="M-9 -16Q-3 -26 7 -27" fill="none" stroke="#f08a80" stroke-linecap="round"/><rect x="-26" y="-7" width="52" height="13" rx="6.5" fill="#fffdf6"/><circle cx="37" cy="-6" r="7.5" fill="#fffdf6"/></g>`;
// Place de la tête sur chaque poisson : x, y, inclinaison, taille du bonnet
const TETES = { brochet: [56, 45, -12, 0.6], perche: [44, 32.5, -21], sandre: [40, 41.5, -11], silure: [42, 36, -3], 'black-bass': [40, 35.5, -18], carpe: [43, 32, -23], tanche: [43, 37.5, -20], gardon: [45, 37.5, -18], rotengle: [45, 34.5, -21], breme: [45, 30.5, -34], ablette: [63, 43.5, -6, 0.56], goujon: [57, 43.5, -11, 0.6], chevesne: [41, 37.5, -9], barbeau: [50, 42, -20, 0.62], truite: [40, 39, -17], 'poisson-chat': [44, 36.5, -9], inconnue: [45, 35.5, -20] };
export const bonnetPoisson = (id) => { const [x, y, a, k = 0.72] = TETES[id] || TETES.inconnue; return bonnet(x, y + 1, a, k); };
export const tenueBouchon = () => `<path d="M16 76Q45 92 74 76L71 86Q45 101 19 86Z" fill="#2f7d4f" stroke="${ENCRE}" stroke-width="3" stroke-linejoin="round"/><path d="M58 86L72 84L75 103L62 105Z" fill="#2f7d4f" stroke="${ENCRE}" stroke-width="3" stroke-linejoin="round"/><path d="M61 96L74 94" stroke="#ffd666" stroke-width="4"/>${bonnet(45, 27, 0, 1.05)}`;

const AMPOULES = ['#e5533d', '#ffd666', '#4fb0c6', '#6bbf6a'];
const ampoule = (x, y, i) => `<g class="ampoule a${i % 2}"><rect x="${x - 3}" y="${y - 1}" width="6" height="6" rx="1.5" fill="#3f6b52"/><ellipse cx="${x}" cy="${y + 11}" rx="6" ry="8" fill="${AMPOULES[i % 4]}" stroke="#3b2a20" stroke-width="2"/><ellipse class="eclat" cx="${x - 2}" cy="${y + 8}" rx="1.8" ry="2.8" fill="#fff"/></g>`;
const troncon = `<svg viewBox="0 0 120 36" width="120" height="36"><path d="M0 4Q30 20 60 4" fill="none" stroke="#2f6b4d" stroke-width="3.5"/><path d="M60 4Q90 20 120 4" fill="none" stroke="#2f6b4d" stroke-width="3.5"/>${[[15, 9], [45, 9], [75, 9], [105, 9]].map(([x, y], i) => ampoule(x, y, i)).join('')}</svg>`;
export const guirlande = () => troncon.repeat(5);

export const branche = () => `<svg class="branche" viewBox="0 0 96 44"><g fill="none" stroke-linecap="round"><path d="M94 8Q56 10 8 26" stroke="#6b4a2f" stroke-width="4"/><path d="M82 9L70 0M82 9L74 24M66 11L54 2M66 11L58 28M50 14L38 6M50 14L43 31M34 18L23 11M34 18L28 34M20 22L9 17M20 22L15 35" stroke="#2f7d4f" stroke-width="6"/></g><circle cx="58" cy="30" r="9" fill="#e5533d" stroke="#3b2a20" stroke-width="2.5"/><circle cx="55" cy="27" r="2.5" fill="#ffc0b2"/><circle cx="32" cy="34" r="7" fill="#ffd666" stroke="#3b2a20" stroke-width="2.5"/></svg>`;

const sapin = (x, k) => `<g transform="translate(${x} 104) scale(${k})" stroke="#24503a" stroke-width="3" stroke-linejoin="round"><path d="M-5 0V-14H5V0Z" fill="#7a5a3a"/><path d="M-32 -12Q0 -4 32 -12L14 -40H-14Z" fill="#3f8f61"/><path d="M-25 -36Q0 -29 25 -36L10 -62H-10Z" fill="#4a9d6c"/><path d="M-18 -58Q0 -52 18 -58L0 -88Z" fill="#59ad7a"/><path d="M-9 -73Q0 -66 9 -73L0 -88Z" fill="#fff" stroke="none"/><g stroke="none"><circle cx="-12" cy="-19" r="4" fill="#e5533d"/><circle cx="11" cy="-22" r="4" fill="#ffd666"/><circle cx="2" cy="-43" r="4" fill="#8fd3dc"/><circle cx="-6" cy="-60" r="3.5" fill="#ffd666"/></g></g>`;
const cadeau = (x, y, l, c, r) => `<g stroke="#3b2a20" stroke-width="2.5" stroke-linejoin="round"><path d="M${x + l / 2} ${y}Q${x + l / 2 - 14} ${y - 13} ${x + l / 2 - 13} ${y - 3}ZM${x + l / 2} ${y}Q${x + l / 2 + 14} ${y - 13} ${x + l / 2 + 13} ${y - 3}Z" fill="${r}"/><rect x="${x}" y="${y}" width="${l}" height="${l * 0.8}" rx="4" fill="${c}"/></g><path d="M${x + l / 2} ${y + 1.5}V${y + l * 0.8 - 1.5}" stroke="${r}" stroke-width="6"/>`;
export const paysage = () => `<svg viewBox="0 0 360 124" aria-hidden="true">${sapin(58, 1)}${sapin(112, 0.68)}${sapin(306, 0.86)}<path d="M0 124V102Q50 88 110 99T220 98T360 94V124Z" fill="#fff"/><path d="M0 124V112Q90 102 180 111T360 107V124Z" fill="#e4f5f3"/>${cadeau(166, 78, 34, '#e5533d', '#ffd666')}${cadeau(206, 86, 26, '#5fb4c4', '#fff2cc')}</svg>`;

const FLOCON = '<svg viewBox="0 0 24 24"><path d="M12 2V22M3.3 7L20.7 17M20.7 7L3.3 17M9 4l3 3 3-3M9 20l3-3 3 3" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const ETOILE = '<svg viewBox="0 0 24 24"><path d="M12 2l3 6.5 7 .8-5.2 4.8 1.4 7L12 17.6 5.8 21.100l1.4-7L2 9.300l7-.8Z" fill="#ffd666" stroke="#a8761a" stroke-width="1.6" stroke-linejoin="round"/></svg>';
export const neige = () => Array.from({ length: 16 }, (_, i) => `<i style="--x:${(i * 61 + 3) % 100}%;--t:${10 + (i % 4) * 4}px;--duree:${11 + ((i * 5) % 8)}s;--d:-${(i * 3.7).toFixed(1)}s">${i % 3 ? '' : FLOCON}</i>`).join('');
export const pluieDeFete = () => Array.from({ length: 14 }, (_, i) => `<i style="--x:${(i * 37 + 4) % 96}%;--d:${((i % 5) * 0.12).toFixed(2)}s;--t:${16 + ((i * 7) % 4) * 4}px">${i % 2 ? FLOCON : ETOILE}</i>`).join('');

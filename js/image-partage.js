// Dessine les images à partager (prise et sortie) dans le téléphone, sans réseau.
// Une seule règle : une information absente n'est pas dessinée, et la feuille raccourcit d'autant.
import { PLANCHES } from './planches.js';
import { poisson } from './dessins.js';
import { tampon, couronne } from './dessins-jeu.js';

const L = 1080; const M = 72; const I = L - 2 * M; const H_MAX = 3600;
const ENCRE = '#2a190f'; const DOUX = '#58432f'; const LAITON = '#a37c2f'; const ROUGE = '#8a2b1c'; const MOUSSE = '#3b4f22'; const CREME = '#fffcf2';
const titre = (t, g = 600, it = '') => `${it}${g} ${t}px Garamond, Georgia, serif`;
const corps = (t, g = 500) => `${g} ${t}px "Source Sans", system-ui, sans-serif`;
const ITALIQUE = 'italic ';

/* ---------- Images ---------- */
const charger = (url) => new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ko(new Error('image illisible')); i.src = url; });
const depuisSvg = (svg, l, h) => charger(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.replace('<svg ', `<svg xmlns="http://www.w3.org/2000/svg" width="${l}" height="${h}" `))}`);
async function depuisPhoto(p) {
  const u = URL.createObjectURL(new Blob([p.octets], { type: p.type }));
  try { const i = await charger(u); await i.decode?.().catch(() => {}); return i; } finally { setTimeout(() => URL.revokeObjectURL(u), 20000); }
}
// Une photo abîmée ne doit pas empêcher de partager le reste
const photoOuRien = (p) => depuisPhoto(p).catch((e) => { console.warn(e); return null; });
const dessinPoisson = async (id) => (PLANCHES[id] ? { img: await charger(`planches/${id}.webp`), l: PLANCHES[id].l, h: PLANCHES[id].h } : { img: await depuisSvg(poisson('inconnue'), 1000, 460), l: 1000, h: 460 });

// Vieille botte au bout de la ligne, poissons hilares. Dessin original.
const moqueur = (x, y, k, c, sens = 1) => `<g transform="translate(${x} ${y}) scale(${k * sens} ${k})"><path d="M-92 0C-62 -44 2 -52 52 -16L92 -42Q80 0 92 42L52 16C2 52 -62 44 -92 0Z" fill="${c}"/><path d="M-10 -38Q14 -66 34 -28M-8 36Q8 58 26 27" fill="${c}"/><path d="M-34 -34Q-18 0 -34 34" fill="none"/><path d="M-70 -14q8 -12 16 0" fill="none"/><path d="M-86 6Q-64 30 -44 8Q-64 12 -86 6Z" fill="#8a2b1c"/><path d="M-4 -10q8 7 0 14M14 -12q8 7 0 14M32 -8q7 6 0 12" fill="none" stroke-width="3"/></g>`;
const BREDOUILLE = `<svg viewBox="0 0 936 470"><path d="M0 150q39-20 78 0t78 0 78 0 78 0 78 0 78 0 78 0 78 0 78 0 78 0 78 0 78 0V470H0Z" fill="#cfe0dc"/><g stroke="#2a190f" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
<path d="M0 150q39-20 78 0t78 0 78 0 78 0 78 0 78 0 78 0 78 0 78 0 78 0 78 0 78 0" fill="none" stroke="#1d506c"/><path d="M40 200h70M800 230h80M90 420h60M770 430h90" fill="none" stroke="#1d506c" stroke-width="3"/>
<path d="M470 0V196" fill="none" stroke-width="3"/><path d="M458 116Q458 92 470 92T482 116Z" fill="#a5402a"/><path d="M458 116Q459 144 470 144T482 116Z" fill="#fffcf2"/>
<path d="M470 196v22q0 18-16 18t-16-16" fill="none"/><g transform="rotate(7 470 300)"><path d="M420 222H506V320Q520 338 562 346Q594 354 594 390H420Z" fill="#8a6a3c"/><path d="M420 390H594V410H548V402H474V410H420Z" fill="#4a3626"/><path d="M420 248H506M436 222v-16q0-10 10-10t10 10v16" fill="none"/><path d="M500 300l-26 10M504 318l-28 10" fill="none" stroke="#fffcf2"/><path d="M436 350q14 -14 28 0t28 0" fill="none" stroke-width="3"/></g>
<g fill="none" stroke="#1d506c" stroke-width="3"><circle cx="400" cy="250" r="8"/><circle cx="384" cy="222" r="5"/><circle cx="610" cy="300" r="7"/><circle cx="624" cy="270" r="5"/></g>
${moqueur(212, 300, 1.15, '#c9b27c', -1)}${moqueur(742, 320, 0.95, '#b7c29a')}</g><g font-family="Georgia,serif" font-style="italic" font-weight="700" font-size="40" fill="#8a2b1c"><text x="300" y="222" transform="rotate(-8 300 222)">ha !</text><text x="648" y="246" transform="rotate(9 648 246)">hi hi !</text></g></svg>`;

/* ---------- Feuille : on place d'abord, on dessine ensuite ---------- */
function couper(x, police, texte, large, max = 99) {
  x.font = police; const mots = String(texte).trim().split(/\s+/).flatMap((m) => (x.measureText(m).width > large ? m.split(/(?<=-)/) : [m]).map((b, i, t) => [b, i < t.length - 1])).flatMap(([m, colle]) => {
    const bouts = []; let b = ''; for (const c of m) { if (x.measureText(b + c).width > large) { bouts.push(b); b = ''; } b += c; } return [...bouts, b].map((v, i, t) => [v, colle || i < t.length - 1]);
  });
  const lignes = []; let l = ''; let suite = false; // suite : le mot précédent continue, donc pas d'espace
  for (const [m, colle] of mots) { const e = l ? `${l}${suite ? '' : ' '}${m}` : m; suite = colle; if (l && x.measureText(e).width > large) { lignes.push(l); l = m; } else l = e; }
  if (l) lignes.push(l);
  if (lignes.length <= max) return lignes;
  let fin = [...lignes[max - 1]]; while (fin.length && x.measureText(`${fin.join('')}…`).width > large) fin.pop();
  return [...lignes.slice(0, max - 1), `${fin.join('').trimEnd()}…`];
}
class Feuille {
  constructor() { this.x = document.createElement('canvas').getContext('2d'); this.ops = []; this.y = 0; }
  faire(f) { this.ops.push(f); }
  // Écrit un texte et renvoie la hauteur prise ; la position ne bouge que si l'on ne donne pas de coordonnées
  texte(t, { police, taille, x = L / 2, y = null, large = I, max = 99, couleur = ENCRE, align = 'center', inter = 1.2 }) {
    let lignes = couper(this.x, police, t, large, max);
    if (align === 'center' && lignes.length > 1) for (let w = large - 30; w > large / 2; w -= 30) { const e = couper(this.x, police, t, w, max); if (e.length > lignes.length || e.at(-1).endsWith('…')) break; lignes = e; } // lignes équilibrées
    const h = taille * inter; const haut = y ?? this.y;
    this.faire((c) => { c.font = police; c.fillStyle = couleur; c.textAlign = align; c.textBaseline = 'alphabetic'; lignes.forEach((l, i) => c.fillText(l, x, haut + h * i + taille * 0.9)); });
    if (y === null) this.y += h * lignes.length;
    return h * lignes.length;
  }
  trait(y = this.y, x1 = M, x2 = L - M, couleur = LAITON, ep = 2) { this.faire((c) => { c.strokeStyle = couleur; c.lineWidth = ep; c.beginPath(); c.moveTo(x1, y); c.lineTo(x2, y); c.stroke(); }); }
  cadre(x, y, l, h, fond = CREME) { this.faire((c) => { c.fillStyle = fond; c.fillRect(x, y, l, h); c.strokeStyle = ENCRE; c.lineWidth = 3; c.strokeRect(x, y, l, h); }); }
  // Photo : remplit le cadre sans être déformée
  photo(img, x, y, l, h) {
    const k = Math.max(l / img.naturalWidth, h / img.naturalHeight); const sl = l / k; const sh = h / k;
    this.faire((c) => { c.drawImage(img, (img.naturalWidth - sl) / 2, (img.naturalHeight - sh) / 2, sl, sh, x, y, l, h); c.strokeStyle = ENCRE; c.lineWidth = 3; c.strokeRect(x, y, l, h); });
  }
  planche({ img, l: pl, h: ph }, x, y, l, h) { const k = Math.min(l / pl, h / ph); this.faire((c) => { c.globalCompositeOperation = 'multiply'; c.drawImage(img, x + (l - pl * k) / 2, y + (h - ph * k) / 2, pl * k, ph * k); c.globalCompositeOperation = 'source-over'; }); }
  entete() {
    this.y = 62; const p = titre(42, 600); this.x.font = p; const l = this.x.measureText('Carnet de Pêche').width / 2 + 28;
    this.trait(this.y + 26, M, L / 2 - l); this.trait(this.y + 26, L / 2 + l, L - M); this.texte('Carnet de Pêche', { police: p, taille: 42 }); this.y += 30;
  }
  // Petites fiches « nom : valeur », deux par ligne, la dernière seule prend toute la largeur
  details(liste) {
    for (let i = 0; i < liste.length; i += 2) {
      const paire = liste.slice(i, i + 2); const large = paire.length === 2 ? (I - 40) / 2 : I; this.trait(); const haut = this.y + 16;
      const hs = paire.map(([nom, v], j) => { const x = M + j * (large + 40); this.texte(nom, { police: corps(30, 600), taille: 30, x, y: haut, large, align: 'left', couleur: DOUX }); return 40 + this.texte(v, { police: corps(42, 650), taille: 42, x, y: haut + 40, large, align: 'left', max: 3 }); });
      this.y = haut + Math.max(...hs) + 18;
    }
  }
  async fichier(nom) {
    const h = Math.round(Math.min(H_MAX, this.y + 64)); const v = document.createElement('canvas'); v.width = L; v.height = h; const c = v.getContext('2d');
    c.fillStyle = '#f3ead5'; c.fillRect(0, 0, L, h);
    const grain = await charger('textures/papier.webp').catch(() => null); if (grain) { c.globalCompositeOperation = 'multiply'; c.fillStyle = c.createPattern(grain, 'repeat'); c.fillRect(0, 0, L, h); c.globalCompositeOperation = 'source-over'; }
    c.strokeStyle = ENCRE; c.lineWidth = 3; c.strokeRect(22, 22, L - 44, h - 44); c.strokeStyle = LAITON; c.lineWidth = 2; c.strokeRect(32, 32, L - 64, h - 64);
    for (const f of this.ops) f(c);
    const b = await new Promise((r) => v.toBlob(r, 'image/jpeg', 0.9)); v.width = v.height = 0; if (!b) throw new Error('image impossible');
    return new File([b], nom, { type: 'image/jpeg' });
  }
}
const polices = () => Promise.all([titre(40), titre(40, 600, ITALIQUE), corps(40)].map((p) => document.fonts.load(p, 'Éà'))).catch(() => {});

/* ---------- Une prise ---------- */
// { nom, especeId, mesures: [], details: [[nom, valeur]], tampon: 'record' | 'premiere' | null, photo }
export async function imagePrise({ nom, especeId, mesures, details, exploit, photo, fichier }) {
  await polices(); const f = new Feuille(); f.entete();
  const img = photo && await photoOuRien(photo); const haut = f.y; let h;
  if (img) { h = Math.round(Math.min(1170, Math.max(600, (I * img.naturalHeight) / img.naturalWidth))); f.photo(img, M, haut, I, h); }
  else { const d = await dessinPoisson(especeId); h = Math.round(((I - 80) * d.h) / d.l + (exploit ? 190 : 110)); f.cadre(M, haut, I, h); f.planche(d, M + 40, haut + 50, I - 80, h - (exploit ? 190 : 100)); }
  f.y = haut + h;
  if (exploit) {
    const t = await depuisSvg(tampon(exploit, true), 220, 220); const texte = exploit === 'record' ? 'Nouveau record' : 'Première prise'; const y = f.y - 20;
    f.faire((c) => {
      c.save(); c.translate(L - M - 190, y - 70); c.rotate(-0.1); c.beginPath(); c.arc(0, 0, 122, 0, 7); c.fillStyle = CREME; c.fill(); c.drawImage(t, -110, -110, 220, 220);
      c.font = corps(36, 750); const l = c.measureText(texte).width + 44; c.fillStyle = ROUGE; c.fillRect(-l / 2, 88, l, 58); c.strokeStyle = CREME; c.lineWidth = 3; c.strokeRect(-l / 2 + 6, 94, l - 12, 46); c.fillStyle = CREME; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText(texte, 0, 130); c.restore();
    });
    f.y += 74;
  }
  f.y += 34; f.texte(nom, { police: titre(100, 600), taille: 100, max: 2, inter: 1.02 });
  if (mesures.length) { f.y += 14; f.texte(mesures.join('  ·  '), { police: corps(64, 700), taille: 64, couleur: MOUSSE }); }
  f.y += 32; f.details(details);
  return f.fichier(fichier);
}

/* ---------- Une sortie ---------- */
// { bredouille, date, details, comptes: [[nombre, mot]], gros: { especeId, nom, mesure, pecheur }, duel: { titre, detail }, photos, phrase }
export async function imageSortie({ bredouille, date, details, comptes, gros, duel, photos, phrase, fichier }) {
  await polices(); const f = new Feuille(); f.entete();
  f.texte(bredouille ? 'Bredouille, mais heureux' : 'Ma sortie de pêche', { police: titre(86), taille: 86, max: 2, inter: 1.04 });
  f.y += 8; f.texte(date, { police: titre(46, 500, ITALIQUE), taille: 46, couleur: DOUX }); f.y += 26;
  if (bredouille) { const d = await depuisSvg(BREDOUILLE, 936, 470); const y = f.y; f.cadre(M, y, I, 470); f.faire((c) => c.drawImage(d, M + 2, y + 2, I - 4, 466)); f.y += 470 + 30; }
  if (comptes.length) {
    const large = I / comptes.length; const y = f.y; comptes.forEach(([n, mot], i) => { const x = M + large * (i + 0.5); f.texte(n, { police: titre(104, 700), taille: 104, x, y, couleur: MOUSSE }); f.texte(mot, { police: corps(36, 600), taille: 36, x, y: y + 112, large: large - 10 }); });
    f.y += 112 + 62;
  }
  const imgs = (await Promise.all(photos.map(photoOuRien))).filter(Boolean);
  if (imgs.length) {
    const e = 16; const d = (I - e) / 2; const y = f.y;
    if (imgs.length === 1) { const h = Math.round(Math.min(936, Math.max(520, (I * imgs[0].naturalHeight) / imgs[0].naturalWidth))); f.photo(imgs[0], M, y, I, h); f.y += h; }
    else if (imgs.length === 3) { const g = Math.round(I * 0.6); const p = I - g - e; f.photo(imgs[0], M, y, g, 620); f.photo(imgs[1], M + g + e, y, p, 302); f.photo(imgs[2], M + g + e, y + 302 + e, p, 302); f.y += 620; }
    else { const h = imgs.length === 2 ? 540 : 350; imgs.forEach((im, i) => f.photo(im, M + (i % 2) * (d + e), y + Math.floor(i / 2) * (h + e), d, h)); f.y += imgs.length === 2 ? h : 2 * h + e; }
    f.y += 30;
  }
  if (gros) {
    const d = await dessinPoisson(gros.especeId); const y = f.y; const h = 264; f.cadre(M, y, I, h); f.planche(d, M + 24, y + 24, 430, h - 48);
    const x = M + 486; const large = I - 486 - 24; let b = y + 24; const t = (v, o) => { b += f.texte(v, { x, y: b, large, align: 'left', ...o }); };
    t('Le plus gros', { police: corps(32, 650), taille: 32, couleur: ROUGE }); t(gros.nom, { police: titre(58), taille: 58, max: 1, inter: 1.1 }); t(gros.mesure, { police: corps(50, 700), taille: 50, max: 1, couleur: MOUSSE }); if (gros.pecheur) t(gros.pecheur, { police: corps(36), taille: 36, max: 1 });
    f.y += h + 30;
  }
  if (duel) {
    const c0 = duel.gagnant && await depuisSvg(couronne(), 120, 90); const y = f.y; const x = c0 ? M + 150 : M; if (c0) f.faire((c) => c.drawImage(c0, M + 8, y + 4, 112, 84));
    const h = f.texte(duel.titre, { police: titre(54), taille: 54, x, y, large: L - M - x, align: 'left', max: 2, inter: 1.1 }); f.y += Math.max(h + (duel.detail ? f.texte(duel.detail, { police: corps(36), taille: 36, x, y: y + h + 2, large: L - M - x, align: 'left', max: 3 }) : 0), c0 ? 92 : 0) + 30;
  }
  f.details(details);
  if (phrase) { f.trait(); f.y += 34; f.texte(phrase, { police: titre(56, 500, ITALIQUE), taille: 56, large: I - 40, max: 5, inter: 1.16 }); }
  return f.fichier(fichier);
}

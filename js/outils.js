// Petits outils partagés : HTML sûr, dates, nombres, fenêtres, messages, photos.
import { bouchon } from './dessins.js';

class Sur { constructor(t) { this.t = t; } toString() { return this.t; } }
export const brut = (t) => new Sur(t);
const echapper = (v) => String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const valeur = (v) => (v === null || v === undefined || v === false ? '' : Array.isArray(v) ? v.map(valeur).join('') : v instanceof Sur ? v.t : echapper(v));
// html`...` protège automatiquement tout ce que l'utilisateur a tapé
export const html = (s, ...v) => new Sur(s.reduce((t, m, i) => t + valeur(v[i - 1]) + m));

const deux = (x) => String(x).padStart(2, '0');
export const jourLocal = (d = new Date()) => `${d.getFullYear()}-${deux(d.getMonth() + 1)}-${deux(d.getDate())}`;
export const heureLocale = (d = new Date()) => `${deux(d.getHours())}:${deux(d.getMinutes())}`;
export const dateDuJour = (j) => new Date(`${j}T12:00`);
export const belleDate = (j) => { const d = dateDuJour(j); return isNaN(d) ? 'Sans date' : d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); };
export const dateCourte = (iso) => new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
export const heure = (iso) => new Date(iso).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });

// Renvoie null si vide, NaN si illisible
export const nombre = (t) => { t = String(t ?? '').trim().replace(',', '.'); return t === '' ? null : /^\d*\.?\d+$|^\d+\.$/.test(t) ? Number(t) : NaN; };
export const fr = (x) => x.toLocaleString('fr-FR', { maximumFractionDigits: 2 });
export const poids = (g) => (g >= 1000 ? `${fr(g / 1000)} kg` : `${fr(g)} g`);
export const pluriel = (x, mot, mots = `${mot}s`) => `${x} ${x > 1 ? mots : mot}`;
export const uniques = (l) => { const vus = new Set(); return l.filter((x) => { const k = (x || '').trim().toLocaleLowerCase('fr'); return k && !vus.has(k) && vus.add(k); }); };

export const bulle = (contenu) => html`<div class="parole">${brut(bouchon())}<div class="bulle">${contenu}</div></div>`;

export function fenetre({ titre, contenu = '', boutons = [['ok', 'D’accord', 'principal']], classe = '' }) {
  return new Promise((ok) => {
    document.getElementById('message').classList.remove('visible');
    const d = document.createElement('dialog');
    d.className = `fenetre ${classe}`;
    d.setAttribute('aria-label', titre);
    d.innerHTML = html`<h2>${titre}</h2>${contenu}<div class="pile">${boutons.map(([v, t, c]) => html`<button type="button" class="bouton ${c || ''}" data-v="${v}">${t}</button>`)}</div>`;
    let rep = null;
    d.addEventListener('click', (e) => { const b = e.target.closest('[data-v]'); if (b) { rep = b.dataset.v; d.close(); } });
    d.addEventListener('close', () => { d.remove(); ok(rep); });
    document.body.append(d);
    d.showModal();
  });
}
export const confirmer = async (titre, texte, oui, danger = true) =>
  (await fenetre({ titre, contenu: html`<p>${texte}</p>`, boutons: [['non', 'Non, revenir', ''], ['oui', oui, danger ? 'danger' : 'principal']] })) === 'oui';

let minuteur;
export function message(texte) {
  const m = document.getElementById('message');
  m.textContent = texte; m.classList.add('visible');
  clearTimeout(minuteur); minuteur = setTimeout(() => m.classList.remove('visible'), 3500);
}

// Réduit une photo : 1280 px au plus, en JPEG
export async function compresser(fichier) {
  const url = URL.createObjectURL(fichier);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const k = Math.min(1, 1280 / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(img.naturalWidth * k)); c.height = Math.max(1, Math.round(img.naturalHeight * k));
    const x = c.getContext('2d');
    x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
    x.drawImage(img, 0, 0, c.width, c.height);
    const blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.75));
    if (!blob) throw new Error('compression impossible');
    return { type: 'image/jpeg', octets: await blob.arrayBuffer() };
  } finally { URL.revokeObjectURL(url); }
}

let urls = [];
export const urlPhoto = (p) => { const u = URL.createObjectURL(new Blob([p.octets], { type: p.type })); urls.push(u); return u; };
export const oublierUrl = (u) => { URL.revokeObjectURL(u); urls = urls.filter((x) => x !== u); };
// Libère la mémoire des photos qui ne sont plus à l'écran
export const libererPhotos = (page) => {
  const visibles = new Set([...page.querySelectorAll('img')].map((i) => i.src));
  urls = urls.filter((u) => visibles.has(u) || URL.revokeObjectURL(u));
};

// « Où aller ? » : question posée à OpenStreetMap, lecture de la réponse et classement. Aucun affichage ici.
// Seuls un point arrondi (2 décimales) et une distance partent. Le classement se fait dans le téléphone.
import { distance, dansGuide, regleTardive } from './guide71.js';
import { FICHES, saisonDe } from './postes.js';
import { memeLieu } from './stats.js';

const SERVEURS = ['https://overpass.private.coffee/api/interpreter', 'https://overpass-api.de/api/interpreter'];
export const DISTANCES = [5, 10, 20, 30];
export const requete = ({ lat, lon }, kmMax) => {
  const z = `(around:${kmMax * 1000},${lat.toFixed(2)},${lon.toFixed(2)})`;
  return `[out:json][timeout:40][maxsize:134217728];
(way${z}[natural=water][water!~"^(basin|wastewater|lock|ditch|moat|stream|river|canal|pool|fountain|reflecting_pool)$"](if:length()>300);relation${z}[natural=water][water!~"^(basin|wastewater|lock|ditch|moat|stream|river|canal|pool|fountain|reflecting_pool)$"];nwr${z}[leisure=fishing];nwr${z}[leisure=slipway];nwr${z}[fishing];nwr${z}[man_made=pier];nwr${z}[natural=wetland];nwr${z}[waterway~"^(lock_gate|weir|dam)$"];node${z}[place~"^(city|town|village)$"];);out tags center bb qt;
(way${z}[waterway~"^(river|canal)$"];way${z}[leisure=nature_reserve];relation${z}[leisure=nature_reserve];way${z}[boundary=protected_area][protect_class~"^(1|1a|1b|2|3|4)$"];relation${z}[boundary=protected_area][protect_class~"^(1|1a|1b|2|3|4)$"];);out geom qt;`;
};

const attendre = (ms) => new Promise((ok) => setTimeout(ok, ms));
export async function demanderCarte(point, kmMax, patienter = () => {}) {
  let erreur;
  // Les serveurs sont gratuits et partagés : quatre essais au plus. Saturé, le serveur demande d'attendre 10 secondes
  for (const [url, pause] of [[SERVEURS[0], 0], [SERVEURS[1], 0], [SERVEURS[0], 12000], [SERVEURS[0], 15000]]) {
    if (navigator.onLine === false) throw new TypeError('Pas de réseau');
    if (pause) { patienter(); await attendre(pause); }
    const stop = new AbortController(); const minuteur = setTimeout(() => stop.abort(), 50000);
    try {
      const r = await fetch(url, { method: 'POST', body: new URLSearchParams({ data: requete(point, kmMax) }), signal: stop.signal, credentials: 'omit' });
      if (!r.ok) throw new Error(`Overpass : ${r.status}`);
      const d = await r.json();
      // Réponse coupée en route : mieux vaut réessayer que montrer une carte incomplète
      if (!Array.isArray(d.elements) || /error|timed out/i.test(d.remark || '')) throw new Error(`Overpass : ${d.remark || 'réponse illisible'}`);
      return d;
    } catch (e) { console.warn('Carte', e); erreur = e; } finally { clearTimeout(minuteur); }
  }
  throw erreur;
}

/* ---------- Lecture de la carte ---------- */
const centre = (e) => e.center || (Number.isFinite(e.lat) ? { lat: e.lat, lon: e.lon } : e.bounds && { lat: (e.bounds.minlat + e.bounds.maxlat) / 2, lon: (e.bounds.minlon + e.bounds.maxlon) / 2 });
const hectares = (b) => (b ? (b.maxlat - b.minlat) * 111 * (b.maxlon - b.minlon) * 111 * Math.cos((b.minlat * Math.PI) / 180) * 100 : 0);
// Distance (km) d'un point au rectangle d'un objet
const auBord = (p, e) => (e.bounds ? distance(p, { lat: Math.min(Math.max(p.lat, e.bounds.minlat), e.bounds.maxlat), lon: Math.min(Math.max(p.lon, e.bounds.minlon), e.bounds.maxlon) }) : distance(p, centre(e)));
function surTrait(p, g) {
  let mieux = { d: Infinity }; const k = Math.cos((p.lat * Math.PI) / 180);
  for (let i = 1; i < g.length; i++) {
    const a = g[i - 1]; const b = g[i]; const dx = (b.lon - a.lon) * k; const dy = b.lat - a.lat; const n = dx * dx + dy * dy;
    const t = n ? Math.max(0, Math.min(1, ((p.lon - a.lon) * k * dx + (p.lat - a.lat) * dy) / n)) : 0;
    const q = { lat: a.lat + (b.lat - a.lat) * t, lon: a.lon + (b.lon - a.lon) * t }; const d = distance(p, q);
    if (d < mieux.d) mieux = { d, q };
  }
  return mieux;
}
const contient = (e, p) => { // règle pair-impair, sur tous les bords extérieurs
  let dedans = false; const traits = e.geometry ? [e.geometry] : (e.members || []).filter((m) => m.geometry && m.role !== 'inner').map((m) => m.geometry);
  for (const g of traits) for (let i = 1; i < g.length; i++) { const a = g[i - 1]; const b = g[i]; if (!a || !b) continue; if ((a.lat > p.lat) !== (b.lat > p.lat) && p.lon < ((b.lon - a.lon) * (p.lat - a.lat)) / (b.lat - a.lat) + a.lon) dedans = !dedans; }
  return dedans;
};
const BRAS = /(^|[\s'’-])(l[oô]ne|losne|morte|bras|ancien lit)([\s'’-]|$)/i;
const NON = /^(private|no|customers|permit|residents|members)$/;
const de = (n) => (/^(le|les) /i.test(n) ? n.replace(/^le /i, 'du ').replace(/^les /i, 'des ') : /^(canal|bras|ruisseau)/i.test(n) ? `du ${n}` : /^la /i.test(n) ? `de ${n.replace(/^La /, 'la ')}` : `de ${n}`);

// Réponse d'OpenStreetMap vers une courte liste d'endroits, gardée hors ligne. Ne contient que ce qui est écrit sur la carte.
export function lireCarte(d, depart, kmMax) {
  const t = (e) => e.tags || {}; const el = d.elements.filter((e) => centre(e) || e.geometry || e.members);
  const communes = el.filter((e) => e.type === 'node' && t(e).place && t(e).name);
  const reserves = el.filter((e) => (e.geometry || e.members) && (t(e).leisure === 'nature_reserve' || t(e).boundary === 'protected_area'));
  const eaux = el.filter((e) => t(e).natural === 'water' && !t(e).waterway && !e.geometry && !e.members);
  const traits = el.filter((e) => e.geometry && /^(river|canal)$/.test(t(e).waterway) && t(e).name && !t(e).tunnel);
  const marais = el.filter((e) => t(e).natural === 'wetland'); const pontons = el.filter((e) => t(e).man_made === 'pier');
  const ouvrages = el.filter((e) => /^(lock_gate|weir|dam)$/.test(t(e).waterway)); const zones = el.filter((e) => !e.geometry && !e.members && (t(e).leisure === 'fishing' || t(e).fishing));
  const grand = new Map(); for (const w of traits) if (t(w).CEMT || t(w).motorboat === 'yes' || t(w).boat === 'yes') grand.set(t(w).name, true);
  const lieux = [];
  const ajouter = (x, e, bouts = {}) => {
    const p = { lat: x.lat, lon: x.lon }; const pres = (l, dMax) => l.filter((o) => (e?.bounds ? Math.min(auBord(centre(o), e), auBord(p, o)) : auBord(p, o)) <= dMax);
    const tags = { ...bouts, ...(e ? t(e) : {}) }; const autour = pres(zones, 0.1).map(t); const tous = [tags, ...autour];
    const village = communes.map((c) => ({ nom: t(c).name, d: distance(p, c) })).sort((a, b) => a.d - b.d)[0];
    const alertes = [];
    if (tous.some((o) => NON.test(o.access) || o.fishing === 'private' || NON.test(o['access:fishing']))) alertes.push('prive');
    if (tous.some((o) => o.fishing === 'no')) alertes.push('interdit');
    const reserve = reserves.find((r) => contient(r, p)) || (tags.leisure === 'nature_reserve' ? e : null); if (reserve) alertes.push('reserve');
    if (pres(ouvrages, 0.3).length) alertes.push('ouvrage');
    const avis = [tags.description, tags.note].find((s) => s && /p[eê]che|interdi|r[eé]serv|priv/i.test(s));
    lieux.push({ ...x, lat: Math.round(p.lat * 1e5) / 1e5, lon: Math.round(p.lon * 1e5) / 1e5, pres: village && village.d < 8 ? village.nom : '', alertes, ...(reserve && t(reserve).name && { reserve: t(reserve).name }), ...(avis && { avis: avis.slice(0, 200) }),
      peche: tous.some((o) => o.leisure === 'fishing' || /^(yes|permissive|designated)$/.test(o.fishing || '')), marais: pres(marais, 0.15).length > 0, ponton: pres(pontons, 0.1).length > 0 });
  };
  // Plans d'eau. Les petits sans nom et sans signe de pêche sont écartés : trop souvent des mares de jardin
  for (const e of eaux) {
    const ha = hectares(e.bounds); const nom = t(e).name || ''; const bras = t(e).water === 'oxbow' || BRAS.test(nom);
    if (!nom && !bras && ha < 3 && t(e).leisure !== 'fishing') continue;
    if (/bassin de|lavoir|mare |lagunage|station|piscine|[eé]cluse/i.test(nom) || t(e).amenity || t(e).landuse === 'basin') continue;
    ajouter({ id: `${e.type[0]}${e.id}`, type: bras ? 'bras' : ha >= 6 ? 'lac' : 'etang', nom: nom || (bras ? 'Bras mort sans nom sur la carte' : 'Plan d’eau sans nom sur la carte'), anonyme: !nom, eaux: nom ? [nom] : [], ...centre(e), rayon: Math.round(Math.sqrt(ha * 1e4) / 2) }, e);
  }
  // Cours d'eau : confluences, accès dessinés sur la carte, puis le point le plus proche du départ
  const noms = [...new Set(traits.map((w) => t(w).name))]; const cle = (p) => `${p.lat},${p.lon}`; const points = new Map();
  for (const w of traits) for (const p of w.geometry) { const k = cle(p); if (!points.has(k)) points.set(k, new Set()); points.get(k).add(t(w).name); }
  const genre = (n) => (/canal/i.test(n) || traits.some((w) => t(w).name === n && t(w).waterway === 'canal') ? 'canal' : BRAS.test(n) ? 'bras' : grand.has(n) ? 'fleuve' : 'riviere');
  const vus = new Set();
  for (const w of traits) for (const p of [w.geometry[0], w.geometry.at(-1)]) {
    const l = [...points.get(cle(p))]; if (l.length < 2) continue; const k = l.sort().join('|'); if (vus.has(k) || l.some((n) => /d[eé]rivation|ancien|[eé]cluse|pont/i.test(n))) continue; vus.add(k);
    const [a, b] = l.sort((x, y) => Number(grand.has(y)) - Number(grand.has(x)));
    ajouter({ id: `c${cle(p)}`, type: 'confluence', grand: grand.has(a), nom: `${/canal/i.test(a + b) ? 'Jonction' : 'Confluence'} ${de(a)} et ${de(b)}`, eaux: l, lat: p.lat, lon: p.lon });
  }
  const acces = el.filter((e) => /^(fishing|slipway)$/.test(t(e).leisure) && t(e).natural !== 'water');
  for (const e of acces) {
    const p = centre(e); if (!p) continue;
    let m = { d: Infinity }; for (const w of traits) { const s = surTrait(p, w.geometry); if (s.d < m.d) m = { ...s, n: t(w).name }; }
    if (m.d > 0.15) { const e0 = eaux.find((o) => auBord(p, o) < 0.05); if (!e0) continue; const l = lieux.find((x) => x.id === `${e0.type[0]}${e0.id}`); if (l) l.acces = true; continue; }
    const type = genre(m.n); const quoi = t(e).leisure === 'slipway' ? 'près de la mise à l’eau' : 'poste de pêche';
    if (lieux.some((l) => l.acces && l.eaux[0] === m.n && distance(l, p) < 0.5)) continue;
    ajouter({ id: `a${e.type[0]}${e.id}`, type, nom: t(e).name || `${m.n}, ${quoi}`, acces: true, eaux: [m.n], lat: p.lat, lon: p.lon }, null, t(e));
  }
  for (const n of noms) {
    if (/[eé]cluse|pont |d[eé]rivation/i.test(n)) continue;
    let m = { d: Infinity }; for (const w of traits) if (t(w).name === n) { const s = surTrait(depart, w.geometry); if (s.d < m.d) m = { ...s, w }; }
    if (m.d <= kmMax && !lieux.some((l) => l.eaux.includes(n) && distance(l, m.q) < 0.5)) ajouter({ id: `r${n}`, type: genre(n), nom: n, proche: true, eaux: [n], ...m.q }, null, t(m.w));
  }
  return lieux.filter((l) => distance(depart, l) <= kmMax);
}

/* ---------- Classement ---------- */
// Habitat de 0 (peu probable) à 3 (très favorable) : bras mort, grand plan d'eau, étang, grande rivière, petite rivière, confluence, canal
const TYPES = ['bras', 'lac', 'etang', 'fleuve', 'riviere', 'confluence', 'canal'];
const HABITAT = { brochet: [3, 2.5, 2, 2, 1.7, 2.5, 1.2], perche: [2, 2.5, 1.5, 2.5, 1.5, 2.5, 2.5], sandre: [1, 2.5, 0.5, 3, 1, 2.5, 2], silure: [1.5, 1.5, 0.3, 3, 0.8, 2.8, 1], 'black-bass': [3, 2.5, 2, 1.5, 0.5, 1, 2], carpe: [2.5, 3, 2.5, 2.5, 1, 2, 2], tanche: [3, 2, 3, 0.7, 0.5, 0.7, 2], gardon: [2, 2, 2, 2, 2, 2.5, 2.5], rotengle: [3, 2, 3, 0.7, 0.5, 0.7, 1.5], breme: [2, 2.5, 1.5, 3, 1, 2.5, 2.5], ablette: [1, 2, 1, 3, 2, 2.5, 2], goujon: [0.3, 0.5, 0.5, 1.5, 3, 2, 1], chevesne: [0.5, 0.2, 0, 2.5, 3, 2.5, 0.5], barbeau: [0, 0, 0, 2.5, 3, 2.5, 0], truite: [0, 0.3, 0, 0.5, 2, 1, 0], 'poisson-chat': [2.5, 2, 2.5, 1, 0.5, 1, 2] };
const HERBES = ['brochet', 'black-bass', 'tanche', 'rotengle', 'carpe']; const POTEAUX = ['perche', 'black-bass', 'sandre', 'gardon'];
const PROFOND = ['brochet', 'perche', 'sandre', 'silure', 'black-bass', 'carpe', 'tanche', 'gardon', 'breme', 'ablette', 'poisson-chat'];
export const NOM_TYPE = { bras: 'Bras mort', lac: 'Grand plan d’eau', etang: 'Étang', fleuve: 'Grande rivière', riviere: 'Rivière', confluence: 'Confluence', canal: 'Canal', coin: 'Mon coin' };
const MILIEU = { bras: 'Bras mort : eau calme, à l’abri du courant', lac: 'Grand plan d’eau : bordures, cassures et eau libre à explorer', etang: 'Étang : eau calme et bordures faciles à suivre', fleuve: 'Grande rivière : des courants, des zones calmes et des creux', riviere: 'Rivière : du courant, des virages et des bordures', confluence: 'Confluence : deux eaux se rencontrent, avec des zones plus calmes', canal: 'Canal : eau lente et bordures régulières' };

const normal = (s) => (s || '').trim().toLocaleLowerCase('fr').replace(/^(le|la|les) /, '');
// Mes sorties à cet endroit : par mes coins (à moins de 300 m), ou par le même nom de plan d'eau
function miens(l, espece, { coins, sorties, prises, touches }, tousNoms) {
  const proches = l.coin ? [l.coin] : coins.filter((c) => c.gps && distance(c.gps, l) * 1000 <= 300 + (l.rayon || 0));
  const unique = !l.anonyme && !l.coin && tousNoms.filter((n) => normal(n) === normal(l.nom)).length === 1;
  const la = sorties.filter((s) => proches.some((c) => memeLieu(c.nom, s.lieu)) || (unique && normal(s.lieu) === normal(l.nom)));
  const ids = new Set(la.map((s) => s.id)); const p = prises.filter((x) => ids.has(x.sortieId)); const e = p.filter((x) => x.especeId === espece);
  return { coins: proches, sorties: la.length, prises: e.length, derniere: e.map((x) => x.date).sort().at(-1) || null, autres: p.length - e.length, touches: touches.filter((x) => ids.has(x.sortieId)).length };
}

export function classer(lieux, { espece, depart, kmMax, date, donnees }) {
  const f = FICHES[espece]; const saison = saisonDe(date); const h = HABITAT[espece]; const noms = lieux.map((l) => l.nom); const { coins } = donnees;
  // Mes coins sont des endroits comme les autres, sauf s'ils tombent sur un lieu de la carte
  const aMoi = coins.filter((c) => !c.gps || !depart || !lieux.some((l) => distance(c.gps, l) * 1000 <= 300 + (l.rayon || 0))).map((c) => ({ id: `m${c.id}`, type: 'coin', nom: c.nom, coin: c, alertes: [], eaux: [], ...(c.gps && { lat: c.gps.lat, lon: c.gps.lon }) }));
  const notes = [...lieux, ...aMoi].map((l) => {
    const km = depart && Number.isFinite(l.lat) ? distance(depart, l) : null; if (km !== null && km > kmMax) return null;
    const moi = miens(l, espece, donnees, noms); const guide = l.coin ? null : dansGuide(l.eaux, l); const raisons = []; const i = TYPES.indexOf(l.type);
    const milieu = /^darse/i.test(l.nom) ? 'Darse : un bassin calme, à l’abri du courant' : MILIEU[l.type];
    let base = i < 0 ? 1 : h[i]; let note = 0;
    if (l.type === 'confluence' && !l.grand) base -= 0.8;
    if (i >= 0) { raisons.push([base >= 2 ? 3 : 0.5, base >= 2 ? `${milieu}. Un milieu qui convient ${f.au}.` : `${milieu}. Un milieu moyen pour ${f.le}.`]); }
    if (HERBES.includes(espece) && l.marais) { note += 1; raisons.push([2.6, `Zone humide dessinée juste à côté : des herbes et des bordures où ${f.pron} aime se tenir.`]); }
    if (POTEAUX.includes(espece) && l.ponton) { note += 0.8; raisons.push([2.5, `Un ponton est dessiné ici : ${f.le} se tient souvent autour des poteaux.`]); }
    if (saison === 0 && PROFOND.includes(espece) && ['lac', 'fleuve'].includes(l.type)) { note += 0.8; raisons.push([2.4, `En hiver, ${f.pron} cherche le profond et le lent : plus de chances d’en trouver ici. La carte ne donne pas la profondeur.`]); }
    if (saison === 0 && PROFOND.includes(espece) && ['etang', 'riviere'].includes(l.type)) note -= 0.5;
    if (guide) note += 2.2;
    if (l.peche) { note += 1.5; raisons.push([2.45, 'La pêche est indiquée sur la carte à cet endroit.']); }
    if (l.acces) { note += 0.6; raisons.push([1.6, 'Un accès à l’eau est dessiné sur la carte.']); }
    if (!guide && !l.peche && ['lac', 'etang', 'bras'].includes(l.type)) { note -= 1.5; }
    if (l.anonyme) note -= 1.2;
    if (km !== null) { note -= 2.5 * (km / kmMax); raisons.push([km < 5 ? 1.5 : 1, `À environ ${Math.max(1, Math.round(km))} km de ton départ.`]); }
    if (l.alertes.includes('prive') || l.avis) note -= 5; if (l.alertes.includes('reserve')) note -= 3; if (l.alertes.includes('ouvrage')) note -= 0.6;
    if (moi.prises) note += 4 + Math.min(4, moi.prises - 1); if (moi.autres) note += 0.5; if (moi.touches) note += 0.8;
    if (moi.sorties && !moi.prises) note -= Math.min(2.5, moi.sorties * 0.6);
    if (l.coin) { raisons.push([2, 'C’est un de tes coins enregistrés.']); if (!Number.isFinite(l.lat)) raisons.push([1, 'Sa position n’est pas notée : la distance est inconnue.']); if (moi.sorties) raisons.push([1.8, `Tu y as déjà noté ${moi.sorties} ${moi.sorties > 1 ? 'sorties' : 'sortie'}.`]); raisons.push([0.2, 'La carte ne dit rien de plus sur cet endroit.']); }
    const confiance = moi.prises >= 2 ? 'bon' : moi.prises === 1 || (base >= 2 && (guide || l.peche) && espece !== 'truite') ? 'moyen' : 'faible';
    const regles = (guide?.regles || []).filter((r) => r.especes.includes(espece)).map((r) => r.texte || regleTardive(date)).filter(Boolean);
    return { ...l, km, note: note + base * 1.6, habitat: base >= 2, moi, guide: !!guide, regles, confiance, raisons: raisons.sort((a, b) => b[0] - a[0]).slice(0, 2).map((x) => x[1]) };
  }).filter((l) => l && !(l.alertes.includes('interdit') && !l.coin && !l.moi.coins.length) && (l.coin || l.moi.prises || l.habitat || h[TYPES.indexOf(l.type)] >= 1.5));
  // Jusqu'à 5 endroits variés : deux au plus sur le même cours d'eau, et jamais deux presque au même endroit
  const choisis = [];
  for (const l of notes.sort((a, b) => b.note - a.note || (a.km ?? 99) - (b.km ?? 99))) {
    if (choisis.length === 5) break;
    if (l.eaux.some((n) => choisis.filter((c) => c.eaux.includes(n)).length >= (['lac', 'etang'].includes(l.type) ? 1 : 2))) continue;
    if (Number.isFinite(l.lat) && choisis.some((c) => Number.isFinite(c.lat) && distance(c, l) < (c.eaux.some((n) => l.eaux.includes(n)) ? 3 : 0.4))) continue;
    choisis.push(l);
  }
  return choisis;
}

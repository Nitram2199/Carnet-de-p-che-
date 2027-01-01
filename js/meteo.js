// Météo automatique (Open-Meteo, sans compte ni clé). Calculs, demandes au service et rattrapage.
// Chaque relevé est rangé dans son propre magasin « meteo », sous le même identifiant que la sortie, la prise ou la touche.
// { id, genre, lieu, heure, auto, saisie, previsions, modifieLe } : « saisie » (corrections à la main) gagne toujours sur « auto ».
import { toutLire, modifier } from './base.js';

/* ---------- Heures de Paris ---------- */
const FUSEAU = 'Europe/Paris';
const format = new Intl.DateTimeFormat('fr-FR', { timeZone: FUSEAU, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
const morceaux = (ms) => Object.fromEntries(format.formatToParts(ms).map((p) => [p.type, p.value]));
export const jourParis = (ms) => { const m = morceaux(ms); return `${m.year}-${m.month}-${m.day}`; };
export const heureParis = (ms) => { const m = morceaux(ms); return `${m.hour}:${m.minute}`; };
// Jour et heure de Paris vers un instant (en millisecondes), heure d'été comprise
export function instantParis(jour, heure) {
  const voulu = Date.parse(`${jour}T${heure}:00Z`); let t = voulu;
  for (let i = 0; i < 2; i++) t += voulu - Date.parse(`${jourParis(t)}T${heureParis(t)}:00Z`);
  return t;
}
const plusJours = (jour, n) => new Date(Date.parse(`${jour}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
const HEURE = 3600;
const debutHeure = (ms) => Math.floor(ms / 1000 / HEURE) * HEURE; // en secondes, comme Open-Meteo

/* ---------- Lieu : deux décimales, soit environ un kilomètre ---------- */
const arrondi = (x) => Math.round(x * 100) / 100 + 0;
export const lieuArrondi = ({ lat, lon, ...reste }) => ({ ...reste, lat: arrondi(lat), lon: arrondi(lon) });
const situe = (l) => Number.isFinite(l?.lat) && Number.isFinite(l?.lon);
const point = (l) => `${l.lat.toFixed(2)},${l.lon.toFixed(2)}`;

/* ---------- Le service ---------- */
const VARIABLES = ['temperature_2m', 'apparent_temperature', 'precipitation', 'weather_code', 'cloud_cover', 'pressure_msl', 'wind_speed_10m', 'wind_direction_10m', 'wind_gusts_10m'];
const JOURS_RECENTS = 60; // au-delà, on interroge les archives
export const JOURS_PREVUS = 14;
async function demander(url) {
  const stop = new AbortController(); const minuteur = setTimeout(() => stop.abort(), 12000);
  try {
    const r = await fetch(url, { signal: stop.signal, credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store' });
    if (!r.ok) throw Object.assign(new Error(`Open-Meteo : ${r.status}`), { quota: r.status === 429 });
    return await r.json();
  } finally { clearTimeout(minuteur); }
}
// La veille sert à la tendance de la pression, le lendemain à la dernière heure du jour
export function adresse(lieu, jour, maintenant = Date.now()) {
  const age = (Date.parse(jourParis(maintenant)) - Date.parse(jour)) / 864e5;
  const base = age > JOURS_RECENTS ? 'https://archive-api.open-meteo.com/v1/archive' : 'https://api.open-meteo.com/v1/forecast';
  const { lat, lon } = lieuArrondi(lieu);
  return `${base}?${new URLSearchParams({ latitude: lat.toFixed(2), longitude: lon.toFixed(2), hourly: VARIABLES.join(','), daily: 'sunrise,sunset', timezone: FUSEAU, timeformat: 'unixtime', temperature_unit: 'celsius', wind_speed_unit: 'kmh', precipitation_unit: 'mm', start_date: plusJours(jour, -1), end_date: plusJours(jour, 1) })}`;
}
export async function chercherCommune(nom) {
  const d = await demander(`https://geocoding-api.open-meteo.com/v1/search?${new URLSearchParams({ name: nom, count: 8, language: 'fr', format: 'json' })}`);
  return (d.results || []).filter(situeBrut).map((r) => lieuArrondi({ source: 'commune', nom: r.name, detail: [r.admin2 || r.admin1, r.country_code === 'FR' ? '' : r.country].filter(Boolean).join(', '), lat: r.latitude, lon: r.longitude }));
}
const situeBrut = (r) => r.name && Number.isFinite(r.latitude) && Number.isFinite(r.longitude);

/* ---------- Lecture d'une réponse ---------- */
const fini = (v) => (Number.isFinite(v) ? v : null);
export const tendanceDe = (ecart) => (ecart === null ? null : ecart >= 1 ? 'monte' : ecart <= -1 ? 'baisse' : 'stable');
// t : début de l'heure voulue, en secondes. Pluie et rafales sont données « pour l'heure écoulée » : on les lit une heure plus loin.
export function extraire(d, t, avecSoleil = false) {
  const h = d?.hourly; const i = h?.time?.indexOf(t) ?? -1;
  if (i < 0) return null;
  const v = (nom, k = i) => fini(h[nom]?.[k]);
  if (v('temperature_2m') === null) return null;
  const pression = v('pressure_msl'); const avant = i >= 3 ? v('pressure_msl', i - 3) : null;
  const a = { temp: v('temperature_2m'), ressenti: v('apparent_temperature'), vent: v('wind_speed_10m'), rafales: v('wind_gusts_10m', i + 1), direction: v('wind_direction_10m'), pluie: v('precipitation', i + 1), nuages: v('cloud_cover'), pression, tendance: pression === null || avant === null ? null : tendanceDe(Math.round((pression - avant) * 10) / 10), code: v('weather_code') };
  if (avecSoleil) for (const [cle, nom] of [['lever', 'sunrise'], ['coucher', 'sunset']]) { const s = (d.daily?.[nom] || []).find((x) => jourParis(x * 1000) === jourParis(t * 1000)); a[cle] = s ? heureParis(s * 1000) : null; }
  return a;
}
const previsionsDe = (d, maintenant) => { const de = debutHeure(maintenant); return d.hourly.time.flatMap((t, i) => (t >= de && t <= de + 24 * HEURE ? [[t, fini(d.hourly.weather_code?.[i]), fini(d.hourly.wind_gusts_10m?.[i])]] : [])); };

/* ---------- Valeurs affichées ---------- */
export const CHAMPS = ['temp', 'ressenti', 'vent', 'rafales', 'direction', 'pluie', 'nuages', 'pression', 'tendance', 'lever', 'coucher'];
// La température d'une sortie a toujours été notée dans la sortie elle-même : elle y reste, et elle gagne
const tempNotee = (x) => { const t = parseFloat(String(x.meteo?.temperature ?? '').replace(',', '.').replace('−', '-')); return Number.isFinite(t) ? t : null; };
export const genreDe = (x) => ('participants' in x ? 'sortie' : 'type' in x ? 'touche' : 'prise');
export const debutDe = (x, m) => debutHeure(genreDe(x) === 'sortie' ? instantParis(x.date, m?.heure || '10:00') : Date.parse(x.date));

// Tout ce qu'il faut savoir pour afficher la météo d'une entrée. tous : Map des relevés.
export function meteoDe(x, tous) {
  const m = tous.get(x.id); const genre = genreDe(x); const t = debutDe(x, m);
  const lieu = m?.lieu || (genre === 'sortie' ? null : tous.get(x.sortieId)?.lieu) || null;
  const bon = m?.auto && m.auto.t === t && (!m.auto.pt || !situe(lieu) || m.auto.pt === point(lieu));
  const auto = bon ? m.auto : null; const saisie = { ...m?.saisie };
  if (genre === 'sortie' && tempNotee(x) !== null) saisie.temp = tempNotee(x);
  const v = { code: auto?.code ?? null }; const main = new Set();
  for (const c of CHAMPS) { const s = saisie[c] ?? null; v[c] = s ?? auto?.[c] ?? null; if (s !== null) main.add(c); }
  const rien = CHAMPS.every((c) => v[c] === null);
  return { genre, t, lieu, auto, v, main, heure: m?.heure, rien, attente: !auto && situe(lieu), prevision: !!auto && m.auto.le < t * 1000, lointain: !auto && situe(lieu) && t * 1000 > Date.now() + JOURS_PREVUS * 864e5 };
}

// À (re)demander : jamais reçu, ou reçu avant que l'heure soit passée
function aDemander(x, tous, maintenant) {
  const m = tous.get(x.id); const e = meteoDe(x, tous);
  if (!situe(e.lieu) || !Number.isFinite(e.t) || e.lointain) return null;
  const a = e.auto;
  if (a && a.pt === point(e.lieu)) {
    const passe = (e.t + HEURE) * 1000;
    if (a.le >= passe || (maintenant < passe && maintenant - a.le < 3 * 36e5)) return null;
  }
  return { x, e, m };
}

/* ---------- Alerte orage et rafales ---------- */
export const RAFALES_FORTES = 50; const HEURES_ALERTE = 6; const ORAGES = [95, 96, 99];
export const sortieEnCours = (sorties, tous, maintenant = Date.now()) => sorties.find((s) => !s.terminee && s.date === jourParis(maintenant) && situe(tous.get(s.id)?.lieu)) || null;
export function alerteDe(previsions, maintenant = Date.now()) {
  const de = debutHeure(maintenant); const l = (previsions?.h || []).filter(([t]) => t >= de && t <= de + HEURES_ALERTE * HEURE);
  const orage = l.find(([, c]) => ORAGES.includes(c)); const vent = l.filter(([, , r]) => r >= RAFALES_FORTES);
  if (!orage && !vent.length) return null;
  const heure = (t) => `${Number(heureParis(t * 1000).slice(0, 2))}\u00a0h`; const quand = (t) => (t <= de ? 'en ce moment' : `vers ${heure(t)}`);
  return { orage: orage ? quand(orage[0]) : null, rafales: vent.length ? { max: Math.round(Math.max(...vent.map((x) => x[2]))), quand: quand(vent[0][0]) } : null, le: heureParis(previsions.le) };
}

/* ---------- Rattrapage automatique ---------- */
export const signaler = () => document.dispatchEvent(new Event('meteo'));
let enCours = null; let pause = 0; let etatService = 'ok'; // ok, reseau ou service
export const panne = () => (navigator.onLine === false ? 'reseau' : etatService);

// Ne lance jamais d'erreur et n'est jamais attendu par un enregistrement
export function synchroniser({ insister = false } = {}) {
  if (insister) pause = 0;
  if (enCours) return enCours;
  if (navigator.onLine === false || Date.now() < pause) return Promise.resolve(false);
  enCours = rattraper().catch((e) => { console.warn('Météo remise à plus tard', e); etatService = navigator.onLine === false || e instanceof TypeError ? 'reseau' : 'service'; pause = Date.now() + (e.quota ? 30 : 1) * 60000; signaler(); // trop de demandes : on laisse le service souffler
    return false; }).finally(() => { enCours = null; });
  return enCours;
}
async function rattraper() {
  const maintenant = Date.now();
  const [sorties, prises, touches, releves] = await Promise.all(['sorties', 'prises', 'touches', 'meteo'].map(toutLire));
  const tous = new Map(releves.map((m) => [m.id, m]));
  const travail = [...sorties, ...prises, ...touches].map((x) => aDemander(x, tous, maintenant)).filter(Boolean);
  const surveillee = sortieEnCours(sorties, tous, maintenant);
  const surveiller = surveillee && maintenant - (tous.get(surveillee.id).previsions?.le || 0) > 30 * 6e4;
  // Une seule demande par lieu et par jour, la plus récente d'abord
  const groupes = new Map();
  const ranger = (lieu, jour) => { const k = `${point(lieu)} ${jour}`; if (!groupes.has(k)) groupes.set(k, { lieu, jour, entrees: [] }); return groupes.get(k); };
  if (surveiller) ranger(tous.get(surveillee.id).lieu, surveillee.date).surveillee = surveillee.id;
  for (const w of travail.sort((a, b) => b.e.t - a.e.t)) ranger(w.e.lieu, jourParis(w.e.t * 1000)).entrees.push(w);
  if (!groupes.size) return false;
  let erreur = null; let recus = 0;
  for (const g of groupes.values()) {
    let d;
    try { d = await demander(adresse(g.lieu, g.jour, maintenant)); if (!Array.isArray(d?.hourly?.time)) throw new Error('Open-Meteo : réponse illisible'); } catch (e) { erreur = e; if (e.quota || e instanceof TypeError || e.name === 'AbortError') break; continue; }
    const le = Date.now();
    for (const { x, e } of g.entrees) {
      const a = extraire(d, e.t, e.genre === 'sortie'); if (!a) continue;
      // L'heure ou le lieu a pu changer pendant l'attente : meteoDe écarte alors ce relevé, qui sera redemandé
      await modifier('meteo', x.id, (m) => ({ ...(m || { id: x.id, genre: e.genre, modifieLe: 0 }), auto: { ...a, t: e.t, pt: point(e.lieu), le } })); recus++;
    }
    if (g.surveillee) { await modifier('meteo', g.surveillee, (m) => m && { ...m, previsions: { le, h: previsionsDe(d, le) } }); recus++; }
  }
  if (recus) signaler();
  if (erreur) throw erreur;
  etatService = 'ok'; if (!recus) pause = Date.now() + 10 * 6e4; // le service n'a pas encore ces heures : inutile d'insister
  return recus > 0;
}

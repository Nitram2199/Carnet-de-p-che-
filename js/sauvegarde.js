// Export et import du carnet dans un fichier.
import { toutLire, cles, lire, ecrire } from './base.js';
import { jourLocal } from './outils.js';

const FORMAT = 1;
const enBase64 = (tampon) => new Promise((ok, ko) => {
  const r = new FileReader();
  r.onload = () => ok(r.result.slice(r.result.indexOf(',') + 1));
  r.onerror = () => ko(r.error);
  r.readAsDataURL(new Blob([tampon], { type: 'application/octet-stream' }));
});
const depuisBase64 = (t) => Uint8Array.from(atob(t), (c) => c.charCodeAt(0)).buffer;

// Même arrondie, une position prise sur place ou venant d'un coin reste dans le téléphone ; celle d'une commune est publique
function sansPosition(m) {
  const { pt, ...auto } = m.auto || {}; const { lat, lon, ...lieu } = m.lieu || {};
  return m.lieu?.source === 'commune' ? m : { ...m, ...(m.lieu && { lieu }), ...(m.auto && { auto }) };
}
// Les positions GPS ne sortent du téléphone que si l'utilisateur le demande
export async function creerSauvegarde(avecGps = false) {
  const [prises, sorties, especes, coins, touches, competences, materiel, releves] = await Promise.all(['prises', 'sorties', 'especes', 'lieux', 'touches', 'competences', 'materiel', 'meteo'].map(toutLire));
  const meteo = releves.map(({ previsions, ...m }) => (avecGps ? m : sansPosition(m)));
  const lieux = coins.map(({ gps, ...c }) => (avecGps && gps ? { ...c, gps } : c));
  const checklist = await lire('reglages', 'checklist');
  const debut = JSON.stringify({ application: 'carnet-de-peche', format: FORMAT, creeLe: new Date().toISOString(), prises, sorties, especes, ...(lieux.length && { lieux }), ...(touches.length && { touches }), ...(competences.length && { competences }), ...(materiel.length && { materiel }), ...(meteo.length && { meteo }), ...(checklist && { checklist }) });
  // Les photos sont ajoutées une par une pour ne pas remplir la mémoire du téléphone
  const morceaux = [debut.slice(0, -1), ',"photos":['];
  let premiere = true;
  for (const id of await cles('photos')) {
    const p = await lire('photos', id);
    if (!p) continue;
    morceaux.push((premiere ? '' : ',') + JSON.stringify({ id: p.id, type: p.type, donnees: await enBase64(p.octets) }));
    premiere = false;
  }
  morceaux.push(']}');
  return new File(morceaux, `carnet-de-peche-${jourLocal()}.json`, { type: 'application/json' });
}

// iPhone : feuille de partage (« Enregistrer dans Fichiers »). Ailleurs : téléchargement.
export async function remettreFichier(fichier) {
  if (navigator.canShare?.({ files: [fichier] })) {
    try { await navigator.share({ files: [fichier] }); return true; }
    catch (e) { if (e.name === 'AbortError') return false; }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(fichier); a.download = fichier.name;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  return true;
}

const ID = /^[\w-]{1,80}$/;
const texte = (v, max = 5000) => (typeof v === 'string' ? v.slice(0, max) : '');
const nb = (v) => (typeof v === 'number' && isFinite(v) && v >= 0 ? v : null);
const refId = (v) => (typeof v === 'string' && ID.test(v) ? v : null);
const gpsValide = (g) => (Number.isFinite(g?.lat) && Math.abs(g.lat) <= 90 && Number.isFinite(g?.lon) && Math.abs(g.lon) <= 180 ? { lat: g.lat, lon: g.lon, precision: nb(g.precision) || 0 } : null);
const jour = (v) => (/^\d{4}-\d\d-\d\d$/.test(v) && !isNaN(Date.parse(v)) ? v : null);
const reel = (v, min, max) => (typeof v === 'number' && v >= min && v <= max ? v : null);
const horaire = (v) => (/^([01]\d|2[0-3]):[0-5]\d$/.test(v) ? v : null);
const BORNES = { temp: [-60, 60], ressenti: [-80, 70], vent: [0, 300], rafales: [0, 400], direction: [0, 360], pluie: [0, 500], nuages: [0, 100], pression: [850, 1100], code: [0, 99] };
const valeurs = (v) => ({ ...Object.fromEntries(Object.entries(BORNES).map(([c, b]) => [c, reel(v[c], ...b)])), tendance: ['monte', 'stable', 'baisse'].includes(v.tendance) ? v.tendance : null, lever: horaire(v.lever), coucher: horaire(v.coucher) });
const remplies = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== null));
function nettoyerMeteo(m) {
  if (!['sortie', 'prise', 'touche'].includes(m.genre)) return null;
  const g = gpsValide(m.lieu); const l = m.lieu && texte(m.lieu.nom, 80) ? { source: ['position', 'coin', 'commune'].includes(m.lieu.source) ? m.lieu.source : 'commune', nom: texte(m.lieu.nom, 80), ...(texte(m.lieu.detail, 120) && { detail: texte(m.lieu.detail, 120) }), ...(g && { lat: Math.round(g.lat * 100) / 100, lon: Math.round(g.lon * 100) / 100 }) } : null;
  const a = m.auto && Number.isFinite(m.auto.t) && Number.isFinite(m.auto.le) ? { ...valeurs(m.auto), t: m.auto.t, le: m.auto.le, ...(/^-?\d+\.\d\d,-?\d+\.\d\d$/.test(m.auto.pt) && { pt: m.auto.pt }) } : null;
  return { id: m.id, genre: m.genre, lieu: l, ...(horaire(m.heure) && { heure: m.heure }), auto: a, saisie: remplies(valeurs(m.saisie || {})) };
}
const NETTOYER = {
  prises: (p) => (isNaN(Date.parse(p.date)) ? null : { ...p, especeId: refId(p.especeId) || 'inconnue', date: new Date(p.date).toISOString(), tailleCm: nb(p.tailleCm), poidsG: nb(p.poidsG), appat: texte(p.appat), pecheur: texte(p.pecheur), note: texte(p.note), devenir: ['relache', 'garde'].includes(p.devenir) ? p.devenir : '', sortieId: refId(p.sortieId), photoId: refId(p.photoId), ...('aCompleter' in p && { aCompleter: p.aCompleter === true }) }),
  touches: (t) => (isNaN(Date.parse(t.date)) || !['touche', 'rate'].includes(t.type) ? null : { ...t, date: new Date(t.date).toISOString(), cause: ['decroche', 'casse', 'ferrage'].includes(t.cause) ? t.cause : '', appat: texte(t.appat), pecheur: texte(t.pecheur), note: texte(t.note), sortieId: refId(t.sortieId), aCompleter: t.aCompleter === true }),
  sorties: (s) => (!/^\d{4}-\d\d-\d\d$/.test(s.date) ? null : { ...s, lieu: texte(s.lieu), note: texte(s.note), participants: Array.isArray(s.participants) ? s.participants.filter((x) => typeof x === 'string') : [], meteo: { ciel: Array.isArray(s.meteo?.ciel) ? s.meteo.ciel.filter((x) => typeof x === 'string') : [], temperature: texte(s.meteo?.temperature, 10), texte: texte(s.meteo?.texte) }, terminee: !!s.terminee, ...(s.bilan && { bilan: { marche: texte(s.bilan.marche), rate: texte(s.bilan.rate), tester: texte(s.bilan.tester) } }), ...('phrase' in s && { phrase: texte(s.phrase, 160) }), ...('dureeMin' in s && { dureeMin: Math.min(1440, Math.round(nb(s.dureeMin) || 0)) }) }),
  competences: (c) => ({ id: c.id, date: jour(c.date) }),
  materiel: (x) => (!texte(x.nom).trim() ? null : { ...x, nom: texte(x.nom, 80), etat: ['moi', 'prete', 'emprunte', 'achat'].includes(x.etat) ? x.etat : 'moi', personne: texte(x.personne, 80), depuis: jour(x.depuis), note: texte(x.note) }),
  lieux: (l) => (!texte(l.nom).trim() ? null : { ...l, nom: texte(l.nom, 80), note: texte(l.note), gps: gpsValide(l.gps) }),
  meteo: nettoyerMeteo,
  especes: (e) => ({ ...e, tailleMin: nb(e.tailleMin), regles: texte(e.regles), desequilibre: ['oui', 'selon', 'non'].includes(e.desequilibre) ? e.desequilibre : 'non' }),
};

export async function lireSauvegarde(fichier) {
  let d;
  try { d = JSON.parse(await fichier.text()); } catch { throw new Error('Ce fichier est illisible ou abîmé.'); }
  if (d?.application !== 'carnet-de-peche' || !Array.isArray(d.prises) || !Array.isArray(d.sorties)) throw new Error('Ce fichier n’est pas une sauvegarde du Carnet de Pêche.');
  if (!(d.format <= FORMAT)) throw new Error('Cette sauvegarde vient d’une version plus récente. Mets d’abord l’application à jour.');
  return d;
}

// Fusion : rien n'est effacé. Si une fiche existe des deux côtés, la plus récemment modifiée gagne.
export async function fusionner(d) {
  const operations = [];
  const bilan = { prises: 0, sorties: 0, photos: 0, touches: 0, competences: 0, materiel: 0, ignorees: 0 };
  const photosUtiles = new Set();
  for (const m of ['sorties', 'especes', 'lieux', 'prises', 'touches', 'competences', 'materiel', 'meteo']) {
    const ici = new Map((await toutLire(m)).map((x) => [x.id, x]));
    for (const x of Array.isArray(d[m]) ? d[m] : []) {
      const propre = x && refId(x.id) ? NETTOYER[m](x) : null;
      if (!propre) { bilan.ignorees++; continue; }
      propre.modifieLe = nb(x.modifieLe) || 0;
      const local = ici.get(x.id);
      // Un coin dont la position avait été laissée hors de la sauvegarde garde ou retrouve sa position
      if (m === 'lieux' && local) {
        if (local.modifieLe >= propre.modifieLe) { if (!local.gps && propre.gps && local.modifieLe === propre.modifieLe) operations.push(['mettre', m, { ...local, gps: propre.gps }]); continue; }
        propre.gps ||= local.gps;
      }
      // Météo : on complète ce qui manque d'un côté avec l'autre, les corrections les plus récentes gagnent
      if (m === 'meteo' && local) {
        const [neuf, vieux] = local.modifieLe >= propre.modifieLe ? [local, propre] : [propre, local];
        const complet = { ...neuf, auto: neuf.auto || vieux.auto || null }; if (neuf.lieu && vieux.lieu && neuf.lieu.lat === undefined && neuf.lieu.nom === vieux.lieu.nom) complet.lieu = vieux.lieu;
        if (JSON.stringify(complet) !== JSON.stringify(local)) operations.push(['mettre', m, complet]);
        continue;
      }
      if (local && local.modifieLe >= propre.modifieLe) continue;
      if (local?.photoId && local.photoId !== propre.photoId) operations.push(['enlever', 'photos', local.photoId]);
      if (propre.photoId) photosUtiles.add(propre.photoId);
      operations.push(['mettre', m, propre]);
      ici.set(x.id, propre);
      if (m in bilan) bilan[m]++;
    }
  }
  for (const p of Array.isArray(d.photos) ? d.photos : []) {
    if (!photosUtiles.has(p?.id)) continue;
    try {
      operations.push(['mettre', 'photos', { id: p.id, type: /^image\/(jpeg|png|webp)$/.test(p.type) ? p.type : 'image/jpeg', octets: depuisBase64(p.donnees) }]);
      bilan.photos++;
    } catch { bilan.ignorees++; }
  }
  // Checklist : on ajoute seulement les lignes qui manquent
  if (Array.isArray(d.checklist?.lignes)) {
    const ici = await lire('reglages', 'checklist');
    const venues = d.checklist.lignes.filter((l) => refId(l?.id) && texte(l.texte).trim()).map((l) => ({ id: l.id, texte: texte(l.texte, 120), coche: !!l.coche }));
    const lignes = ici ? [...ici.lignes] : [];
    const connus = new Set(lignes.flatMap((l) => [l.id, l.texte.toLocaleLowerCase('fr')]));
    for (const l of venues) if (!connus.has(l.id) && !connus.has(l.texte.toLocaleLowerCase('fr'))) { lignes.push(l); connus.add(l.id); }
    if (lignes.length > (ici?.lignes.length || 0)) operations.push(['mettre', 'reglages', { id: 'checklist', lignes }]);
  }
  await ecrire(operations);
  return bilan;
}

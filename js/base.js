// Base de données du téléphone (IndexedDB).
// RÈGLE D'OR : une mise à jour ne supprime jamais un magasin ni un champ. Pour évoluer,
// augmenter VERSION_BASE et ajouter un bloc « if (ancienne < N) » qui ne fait qu'ajouter.
export const NOM_BASE = 'carnet-de-peche';
const VERSION_BASE = 5;
export const MAGASINS = ['prises', 'sorties', 'especes', 'photos', 'reglages', 'lieux', 'touches', 'competences', 'materiel', 'meteo'];

let ouverture;
export function ouvrir() {
  ouverture ??= new Promise((ok, ko) => {
    const r = indexedDB.open(NOM_BASE, VERSION_BASE);
    r.onupgradeneeded = (e) => {
      const db = r.result;
      const ancienne = e.oldVersion;
      if (ancienne < 1) {
        db.createObjectStore('prises', { keyPath: 'id' });
        db.createObjectStore('sorties', { keyPath: 'id' });
        db.createObjectStore('especes', { keyPath: 'id' }); // règles modifiées à la main
        db.createObjectStore('photos', { keyPath: 'id' });
        db.createObjectStore('reglages', { keyPath: 'id' });
      }
      if (ancienne < 2) db.createObjectStore('lieux', { keyPath: 'id' }); // « Mes coins »
      if (ancienne < 3) db.createObjectStore('touches', { keyPath: 'id' }); // touches et ratés, à part des prises
      if (ancienne < 4) for (const m of ['competences', 'materiel']) db.createObjectStore(m, { keyPath: 'id' }); // médailles et boîte à pêche
      if (ancienne < 5) db.createObjectStore('meteo', { keyPath: 'id' }); // relevés météo, à part : les fiches existantes ne changent pas
    };
    r.onsuccess = () => {
      r.result.onversionchange = () => { r.result.close(); ouverture = null; };
      ok(r.result);
    };
    r.onerror = () => { ouverture = null; ko(r.error); };
  });
  return ouverture;
}

const promesse = (r) => new Promise((ok, ko) => { r.onsuccess = () => ok(r.result); r.onerror = () => ko(r.error); });

export async function lire(magasin, id) { return promesse((await ouvrir()).transaction(magasin).objectStore(magasin).get(id)); }
export async function toutLire(magasin) { return promesse((await ouvrir()).transaction(magasin).objectStore(magasin).getAll()); }
export async function cles(magasin) { return promesse((await ouvrir()).transaction(magasin).objectStore(magasin).getAllKeys()); }

// Écrit tout ou rien : operations = [['mettre', magasin, objet], ['enlever', magasin, id], ...]
export async function ecrire(operations) {
  if (!operations.length) return;
  const db = await ouvrir();
  await new Promise((ok, ko) => {
    const t = db.transaction([...new Set(operations.map((o) => o[1]))], 'readwrite');
    t.oncomplete = ok;
    t.onabort = () => ko(t.error || new Error('Écriture annulée'));
    try {
      for (const [quoi, magasin, val] of operations) {
        if (quoi === 'mettre') t.objectStore(magasin).put(val);
        else t.objectStore(magasin).delete(val);
      }
    } catch (e) { t.abort(); ko(e); }
  });
}

// Relit et réécrit un objet d'un seul tenant : deux changements simultanés ne s'effacent pas. f renvoie null pour ne rien changer.
export async function modifier(magasin, id, f) {
  const t = (await ouvrir()).transaction(magasin, 'readwrite'); const m = t.objectStore(magasin);
  await new Promise((ok, ko) => {
    t.oncomplete = ok; t.onabort = () => ko(t.error || new Error('Écriture annulée'));
    const q = m.get(id); q.onsuccess = () => { const x = f(q.result); if (x) m.put(x); };
  });
}

export const nouvelId = () => crypto.randomUUID?.() || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;

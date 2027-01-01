// « Partager ma prise » et « Partager ma sortie » : l'image est créée ici, puis confiée à la feuille de partage du téléphone.
// Ni le lieu ni la position ne sont écrits sur l'image.
import { html, brut, fr, poids, pluriel, belleDate, jourLocal, heure, message, uniques, urlPhoto, compresser } from './outils.js';
import { icone } from './dessins.js';
import { lire, modifier } from './base.js';
import { charger, plusGros } from './donnees.js';
import { especeParId } from './especes.js';
import { duel, exploitDe } from './jeu.js';
import { meteoPartage } from './page-meteo.js';
import { imagePrise, imageSortie } from './image-partage.js';
import { remettreFichier } from './sauvegarde.js';

const MAX_PHOTOS = 4; const DEVENIR = { relache: 'Relâché', garde: 'Gardé' };
const jourEnMots = (j) => majuscule(belleDate(j)).replace(/ 1 /, ' 1er ');
const majuscule = (t) => t.charAt(0).toLocaleUpperCase('fr') + t.slice(1);
const mesuresDe = (p) => [p.tailleCm && `${fr(p.tailleCm)} cm`, p.poidsG && poids(p.poidsG)].filter(Boolean);
const dureeEnMots = (m) => [m >= 60 && `${Math.floor(m / 60)} h`, m % 60 && (m >= 60 ? String(m % 60).padStart(2, '0') : `${m} min`)].filter(Boolean).join(' ');
const DUREES = Array.from({ length: 24 }, (_, i) => (i + 1) * 30);
export const sortiePartageable = (s, liste) => s.date <= jourLocal() && (s.terminee || liste.length > 0);

const peutPartager = () => { try { return !!navigator.canShare?.({ files: [new File([''], 'a.jpg', { type: 'image/jpeg' })] }); } catch { return false; } };
const apercu = (quoi) => html`<div class="vue-partage" aria-busy="true"><p class="petit">Je prépare l’image…</p><img alt="Aperçu de l’image : ${quoi}" hidden></div>
  <button type="button" class="bouton principal" id="partager" disabled>${brut(icone('partager'))} ${peutPartager() ? 'Partager l’image' : 'Enregistrer l’image'}</button>`;

// L'image est prête AVANT l'appui : l'iPhone refuse un partage qui tarde après le doigt
function atelier(page, dessiner) {
  const zone = page.querySelector('.vue-partage'); const img = zone.querySelector('img'); const mot = zone.querySelector('p'); const b = page.querySelector('#partager');
  let tour = 0; let fichier = null; let attente;
  const refaire = async () => {
    const moi = ++tour; clearTimeout(attente); fichier = null; b.disabled = true; zone.setAttribute('aria-busy', 'true');
    try {
      const f = await dessiner(); if (moi !== tour || !page.contains(zone)) return;
      if (img.src) URL.revokeObjectURL(img.src); img.src = URL.createObjectURL(f); await img.decode().catch(() => {}); if (moi !== tour) return;
      img.hidden = false; mot.hidden = true; fichier = f; b.disabled = false;
    } catch (e) { if (moi !== tour) return; console.error(e); mot.textContent = 'Impossible de créer l’image. Essaie avec moins de photos.'; mot.hidden = false; img.hidden = true; } finally { if (moi === tour) zone.removeAttribute('aria-busy'); }
  };
  const bientot = () => { ++tour; clearTimeout(attente); fichier = null; b.disabled = true; attente = setTimeout(refaire, 450); };
  b.addEventListener('click', async () => {
    if (!fichier) return; const feuille = peutPartager();
    try { if (await remettreFichier(fichier) && !feuille) message('Image enregistrée.'); } catch (e) { console.error(e); message('Le partage n’a pas marché. Réessaie.'); }
  });
  addEventListener('hashchange', () => { ++tour; clearTimeout(attente); if (img.src) URL.revokeObjectURL(img.src); }, { once: true });
  refaire();
  return { refaire, bientot };
}

/* ---------- Ma prise ---------- */
export async function partagerPrise(id) {
  const { prises } = await charger(); const p = prises.find((x) => x.id === id); if (!p) return null;
  const e = especeParId(p.especeId); const jour = jourLocal(new Date(p.date)); const photo = p.photoId ? await lire('photos', p.photoId) : null;
  const details = [['Date', jourEnMots(jour)], ['Pêcheur', p.pecheur], ['Appât ou leurre', p.appat], ['Ensuite', DEVENIR[p.devenir]]].filter(([, v]) => v);
  const image = { nom: e.nom, especeId: e.id, mesures: mesuresDe(p), details, exploit: exploitDe(p, prises), photo, fichier: `prise-${e.id}-${jour}.jpg` };
  return {
    onglet: 'journal', titre: 'Partager ma prise', retour: `#/prise/${id}`,
    corps: html`${apercu([e.nom, ...image.mesures].join(', '))}<p class="petit">L’image est créée dans ton téléphone. Le lieu n’y est pas écrit.</p>`,
    apres(page) { atelier(page, () => imagePrise(image)); },
  };
}

/* ---------- Ma sortie ---------- */
const PHRASES_BREDOUILLE = ['Les poissons ont gagné cette manche. On demande la revanche !', 'Zéro poisson, mais un grand bol d’air.', 'Aucun poisson n’a été dérangé pendant cette sortie.'];
function phraseDeBase(s, liste, touches, especes) {
  if (!liste.length) return touches.length ? 'Ça a mordu, mais ils ont négocié leur liberté.' : PHRASES_BREDOUILLE[[...s.id].reduce((t, c) => t + c.codePointAt(0), 0) % PHRASES_BREDOUILLE.length];
  return liste.length === 1 ? 'Un poisson, et déjà une belle histoire à raconter.' : especes >= 3 ? 'Une belle variété au bout de la ligne !' : 'Une belle sortie, et de quoi la raconter longtemps.';
}
function resultatDuel(s, liste) {
  if (!liste.length) return null;
  const d = duel(s, liste); if (d.joueurs.length < 2 || d.manches.every((m) => !m.max)) return null;
  const detail = d.joueurs.map((j) => (j.scores.prises ? `${j.nom} : ${pluriel(j.scores.prises, 'prise')}` : j.nom)).join(', ');
  if (!d.vainqueur) return { titre: 'Duel : égalité !', detail, gagnant: false };
  const points = d.joueurs.find((j) => j.nom === d.vainqueur).points;
  return { titre: `${d.vainqueur} ${s.terminee ? 'remporte' : 'mène'} le duel`, detail: `${pluriel(points, 'manche gagnée', 'manches gagnées')}. ${detail}`, gagnant: true };
}
export async function partagerSortie(id) {
  const { prises, sorties, touches } = await charger(); const s = sorties.find((x) => x.id === id); if (!s) return null;
  const liste = prises.filter((p) => p.sortieId === id); if (!sortiePartageable(s, liste)) return null;
  const tr = touches.filter((t) => t.sortieId === id); const rates = tr.filter((t) => t.type === 'rate').length; const nTouches = tr.length - rates;
  const especes = new Set(liste.map((p) => p.especeId).filter((x) => x !== 'inconnue')).size; const g = plusGros(liste);
  const photos = (await Promise.all(liste.filter((p) => p.photoId).reverse().map(async (p) => ({ photo: await lire('photos', p.photoId), nom: especeParId(p.especeId).nom })))).filter((x) => x.photo);
  const choisies = new Set(photos.slice(0, MAX_PHOTOS)); const base = phraseDeBase(s, liste, tr, especes);
  let phrase = s.phrase ?? base; let duree = s.dureeMin || 0;
  const heures = [...liste, ...tr].map((x) => x.date).sort();
  const dessiner = () => imageSortie({
    bredouille: !liste.length, date: jourEnMots(s.date), photos: [...choisies].map((x) => x.photo), phrase: phrase.trim(), fichier: `sortie-${s.date}.jpg`,
    details: [['Durée', duree && dureeEnMots(duree)], [s.participants.length > 1 ? 'Participants' : 'Participant', uniques(s.participants).join(', ')], ['Météo', meteoPartage(s)]].filter(([, v]) => v),
    comptes: [[liste.length, 'prise'], [especes, 'espèce'], [nTouches, 'touche'], [rates, 'raté']].filter(([n]) => n).map(([n, mot]) => [n, n > 1 ? `${mot}s` : mot]),
    gros: g && { especeId: g.especeId, nom: especeParId(g.especeId).nom, mesure: mesuresDe(g).join(' · '), pecheur: g.pecheur }, duel: resultatDuel(s, liste),
  });
  const tuile = (x, i) => html`<label class="photo-choix"><input type="checkbox" value="${i}" ${choisies.has(x) ? 'checked' : ''}><img src="${urlPhoto(x.photo)}" alt="${x.nom}"></label>`;
  return {
    onglet: 'journal', titre: 'Partager ma sortie', retour: `#/sortie/${id}`,
    corps: html`${apercu(liste.length ? `sortie du ${belleDate(s.date)}` : 'Bredouille, mais heureux')}<p class="petit">L’image est créée dans ton téléphone. Le lieu n’y est pas écrit.</p>
      <div class="champ"><label for="phrase">Phrase de bilan</label><textarea id="phrase" rows="3" maxlength="160">${phrase}</textarea></div>
      <div class="champ"><label for="duree">Durée de la sortie</label><select id="duree"><option value="0">Ne pas l’afficher</option>${uniques([...DUREES, duree].filter(Boolean).sort((a, b) => a - b).map(String)).map((m) => html`<option value="${m}" ${Number(m) === duree ? 'selected' : ''}>${dureeEnMots(Number(m))}</option>`)}</select></div>
      ${heures.length > 1 && heure(heures[0]) !== heure(heures.at(-1)) ? html`<p class="petit">Repère : tes notes vont de ${heure(heures[0])} à ${heure(heures.at(-1))}.</p>` : ''}
      <fieldset class="champ"><legend>Photos sur l’image (${MAX_PHOTOS} au plus)</legend><div class="photos-choix">${photos.map(tuile)}</div>
        <label class="bouton ajouter-photo">${brut(icone('photo'))} Ajouter une photo<input type="file" accept="image/*" multiple class="cache-visuel"></label><p class="petit">Une photo ajoutée ici sert à cette image. Elle n’entre pas dans ton carnet.</p></fieldset>`,
    apres(page) {
      const a = atelier(page, dessiner); const zone = page.querySelector('.photos-choix'); const texte = page.querySelector('#phrase');
      const garder = (x) => modifier('sorties', id, (v) => v && { ...v, ...x, modifieLe: Date.now() }).catch((e) => { console.error(e); message('Impossible d’enregistrer ce choix.'); });
      texte.addEventListener('input', () => { phrase = texte.value; a.bientot(); });
      texte.addEventListener('change', () => garder({ phrase: texte.value.trim() }));
      page.querySelector('#duree').addEventListener('change', (e) => { duree = Number(e.target.value); garder({ dureeMin: duree }); a.refaire(); });
      zone.addEventListener('change', (e) => {
        const x = photos[e.target.value]; if (!x) return;
        if (e.target.checked && choisies.size >= MAX_PHOTOS) { e.target.checked = false; message(`${MAX_PHOTOS} photos au plus. Retires-en une d’abord.`); return; }
        if (e.target.checked) choisies.add(x); else choisies.delete(x); a.refaire();
      });
      page.querySelector('.ajouter-photo input').addEventListener('change', async (e) => {
        const fichiers = [...e.target.files].slice(0, MAX_PHOTOS); e.target.value = ''; let trop = false;
        for (const f of fichiers) {
          try { const x = { photo: await compresser(f), nom: 'Photo ajoutée' }; photos.push(x); if (choisies.size < MAX_PHOTOS) choisies.add(x); else trop = true; zone.insertAdjacentHTML('beforeend', tuile(x, photos.length - 1)); }
          catch (err) { console.warn(err); message('Cette photo est illisible. Essaie avec une autre.'); }
        }
        if (trop) message(`${MAX_PHOTOS} photos au plus. Retires-en une pour choisir la nouvelle.`); a.refaire();
      });
    },
  };
}

import { avisPrise, lireChoix } from './page-calendrier.js';
import { html, brut, bulle, fr, poids, nombre, message, uniques, confirmer, fenetre, compresser, urlPhoto, jourLocal, heureLocale, belleDate, heure, dateCourte } from './outils.js';
import { ESPECES, INCONNUE, especeParId } from './especes.js';
import { poisson, icone } from './dessins.js';
import { charger, decouvertes, regles, plusGros, pecheursConnus } from './donnees.js';
import { ecrire, lire, nouvelId } from './base.js';
import { apresCompletion } from './page-gants.js';
import { resumeMeteo, lienMeteo } from './page-meteo.js';
import { enFete, pluieDeFete, houx } from './fetes.js';
import { jeuDeMots, scene, nouveauxTampons } from './jeu.js';
import { annonceTampons, feterTampons } from './page-jeu.js';

// Brouillon : si le téléphone ferme l'application pendant la photo, la saisie n'est pas perdue
const CLE = 'carnet-de-peche-brouillon';
export const brouillon = {
  lire() { try { const b = JSON.parse(localStorage.getItem(CLE)); return b && Date.now() - b.quand < 3 * 3600e3 ? b : null; } catch { return null; } },
  garder(b) { try { localStorage.setItem(CLE, JSON.stringify({ ...b, quand: Date.now() })); } catch { /* tant pis */ } },
  jeter() { try { localStorage.removeItem(CLE); } catch { /* tant pis */ } },
};

const nomDevenir = { relache: 'Relâché', garde: 'Gardé' };

export async function formulairePrise(id, params) {
  const donnees = await charger();
  const { prises, sorties, perso } = donnees;
  const existante = id ? prises.find((p) => p.id === id) : null;
  if (id && !existante) return null;
  const auj = jourLocal();
  const reprise = !id && params.get('reprise') ? brouillon.lire() : null;
  // Sortie proposée : celle d'où l'on vient, sinon celle du jour
  const demandee = sorties.find((s) => s.id === params.get('sortie') && s.date <= auj);
  const sortieAuto = demandee || sorties.find((s) => s.date === auj && !s.terminee);
  const b = existante
    ? { ...existante, taille: existante.tailleCm ? fr(existante.tailleCm) : '', poids: existante.poidsG ? fr(existante.poidsG >= 1000 ? existante.poidsG / 1000 : existante.poidsG) : '', unite: existante.poidsG && existante.poidsG < 1000 ? 'g' : 'kg', date: `${jourLocal(new Date(existante.date))}T${heureLocale(new Date(existante.date))}` }
    : reprise || {
      especeId: null, taille: '', poids: '', unite: 'kg', appat: '', devenir: '', note: '', photoId: null,
      sortieId: sortieAuto?.id || null,
      date: demandee && demandee.date !== auj ? `${demandee.date}T${heureLocale()}` : '',
    };
  if (b.pecheur === undefined) {
    const s = sorties.find((x) => x.id === b.sortieId);
    const dernier = prises.length ? prises.reduce((x, y) => (y.creeLe > x.creeLe ? y : x)).pecheur : '';
    b.pecheur = !s || !s.participants.length || s.participants.includes(dernier) ? dernier : s.participants.length === 1 ? s.participants[0] : '';
  }
  // Prise du mode gants : on commence par choisir le poisson
  const aFinir = !!existante?.aCompleter;
  if (aFinir) b.especeId = null;
  const { cat } = await lireChoix(); // catégorie choisie dans le calendrier
  const anciennePhoto = existante?.photoId ? await lire('photos', existante.photoId) : null;
  let photo = anciennePhoto ? { ...anciennePhoto } : null; // photo à garder
  let photoEnCours = null; let occupe = false;

  const tuiles = (choisie) => html`<ul class="grille serree">${[...ESPECES, INCONNUE].map((e) => html`<li><button type="button" class="tuile trouve ${choisie === e.id ? 'choisie' : ''}" data-espece="${e.id}">${brut(poisson(e.id))}<span>${e.nom}</span></button></li>`)}</ul>`;

  return {
    onglet: null, titre: aFinir ? 'Compléter la prise' : existante ? 'Modifier la prise' : 'J’ai une prise !', formulaire: true,
    retour: aFinir ? (sorties.some((s) => s.id === existante.sortieId) ? `#/sortie/${existante.sortieId}` : '#/journal') : existante ? `#/prise/${id}` : (demandee ? `#/sortie/${demandee.id}` : '#/poissons'),
    corps: html`<div id="etape-espece" ${b.especeId ? 'hidden' : ''}>${bulle('Bravo ! C’est quel poisson ? Si tu hésites, choisis « Espèce inconnue ».')}${tuiles(b.especeId)}${aFinir ? html`<button type="button" class="bouton danger" data-supprimer>Supprimer cette prise</button>` : ''}</div>
      <form id="formulaire" novalidate ${b.especeId ? '' : 'hidden'}>
      <button type="button" class="espece-choisie" id="changer"></button><div id="avis" aria-live="polite"></div>
      <label class="champ">Taille (cm)<input name="taille" inputmode="decimal" autocomplete="off" value="${b.taille}" placeholder="Facultatif"></label>
      <fieldset class="champ"><legend>Relâché ou gardé ?</legend><div class="choix">${Object.entries(nomDevenir).map(([v, t]) => html`<label><input type="checkbox" name="devenir" value="${v}" ${b.devenir === v ? 'checked' : ''}><span>${t}</span></label>`)}</div></fieldset>
      <div class="champ"><label for="pecheur">Pêcheur</label><div class="puces-choix" data-pour="pecheur"></div><input id="pecheur" name="pecheur" autocomplete="off" value="${b.pecheur}" placeholder="Ou écris un prénom"></div>
      <div class="champ"><label for="appat">Appât ou leurre</label><div class="puces-choix" data-pour="appat"></div><input id="appat" name="appat" autocomplete="off" value="${b.appat}" placeholder="Ou écris-le ici"></div>
      <div class="champ"><span>Photo</span><div id="zone-photo"></div></div>
      <div class="champ"><label for="poids">Poids</label><div class="duo-champ"><input id="poids" name="poids" inputmode="decimal" autocomplete="off" value="${b.poids}" placeholder="Facultatif">
        <div class="choix">${['kg', 'g'].map((u) => html`<label><input type="radio" name="unite" value="${u}" ${b.unite === u ? 'checked' : ''}><span>${u}</span></label>`)}</div></div></div>
      <label class="champ">Note<textarea name="note" rows="2" placeholder="Facultatif">${b.note}</textarea></label>
      <label class="champ">Sortie<select name="sortieId"><option value="">Aucune sortie</option>${sorties.map((s) => html`<option value="${s.id}" ${s.id === b.sortieId ? 'selected' : ''}>${s.lieu || 'Sans lieu'} (${dateCourte(`${s.date}T12:00`)})</option>`)}</select></label>
      <label class="champ">Date et heure<input type="datetime-local" name="date" value="${b.date}"><small>${existante ? '' : 'Laisse vide : je note l’heure tout seul.'}</small></label>
      ${existante ? html`<button type="button" class="bouton danger" data-supprimer>Supprimer cette prise</button>` : ''}</form>`,
    apres(page, aller) {
      const f = page.querySelector('form');
      const etape = page.querySelector('#etape-espece');
      const zonePhoto = page.querySelector('#zone-photo');
      const valider = document.getElementById('valider');
      let espece = b.especeId;

      const garder = () => { if (!existante && espece) brouillon.garder({ especeId: espece, taille: f.taille.value, poids: f.poids.value, unite: f.unite.value, appat: f.appat.value, pecheur: f.pecheur.value, devenir: devenir(), note: f.note.value, sortieId: f.sortieId.value || null, date: f.date.value }); };
      const devenir = () => f.querySelector('[name=devenir]:checked')?.value || '';
      const puces = () => {
        const e = especeParId(espece);
        const s = sorties.find((x) => x.id === f.sortieId.value);
        const listes = {
          pecheur: uniques([...(s?.participants || []), ...pecheursConnus(donnees)]).slice(0, 6),
          appat: uniques([...prises.map((p) => p.appat).filter(Boolean).slice(0, 2), ...e.appats, ...e.leurres]).slice(0, 8),
        };
        for (const [nom, l] of Object.entries(listes)) {
          page.querySelector(`[data-pour=${nom}]`).innerHTML = html`${l.map((x) => html`<button type="button" aria-pressed="${f[nom].value === x}">${x}</button>`)}`;
        }
      };
      const avis = () => {
        const e = especeParId(espece);
        const quand = f.date.value ? f.date.value.slice(0, 10) : jourLocal(); const r = espece === 'inconnue' ? null : regles(e, perso, Number(quand.slice(0, 4)));
        const t = nombre(f.taille.value);
        const l = [];
        if (r && r.desequilibre !== 'non') l.push(r.desequilibre === 'oui' ? 'Cette espèce peut déséquilibrer le milieu : ne la relâche pas.' : 'Cette espèce est à ne pas relâcher dans certains bassins : demande la règle du lieu.');
        const { graves, legers } = r ? avisPrise(espece, quand, cat, t, r) : { graves: [], legers: [] }; l.push(...graves);
        page.querySelector('#avis').innerHTML = l.length ? html`<div class="alerte oui">${brut(icone('alerte'))}<div>${l.map((x) => html`<p>${x}</p>`)}</div></div>` : ''; page.querySelector('#avis').insertAdjacentHTML('beforeend', html`${legers.map((x) => html`<p class="avis-leger">${brut(icone('etat-verifier'))}<span>${x}</span></p>`)}`);
      };
      const choisir = (v) => {
        espece = v;
        etape.hidden = true; f.hidden = false; valider.hidden = false;
        page.querySelector('#changer').innerHTML = html`${brut(poisson(v))}<span><b>${especeParId(v).nom}</b><small>Toucher pour changer</small></span>`;
        etape.querySelectorAll('[data-espece]').forEach((x) => x.classList.toggle('choisie', x.dataset.espece === v));
        puces(); avis(); garder();
      };
      const montrerPhoto = () => {
        zonePhoto.innerHTML = photo
          ? html`<img class="apercu" src="${urlPhoto(photo)}" alt="Photo de la prise"><button type="button" class="bouton" id="oter-photo">Retirer la photo</button>`
          : html`<label class="bouton bouton-photo">${brut(icone('photo'))} Ajouter une photo<input type="file" accept="image/*"></label>`;
      };
      montrerPhoto();
      if (espece) choisir(espece); else valider.hidden = true;

      etape.addEventListener('click', (ev) => { const t = ev.target.closest('[data-espece]'); if (t) { choisir(t.dataset.espece); scrollTo(0, 0); } });
      page.querySelector('#changer').addEventListener('click', () => { etape.hidden = false; f.hidden = true; valider.hidden = true; scrollTo(0, 0); });
      f.addEventListener('click', (ev) => {
        const p = ev.target.closest('.puces-choix button');
        if (p) { const ch = f[p.parentNode.dataset.pour]; ch.value = ch.value === p.textContent ? '' : p.textContent; puces(); garder(); }
        if (ev.target.closest('#oter-photo')) { photo = null; montrerPhoto(); }
      });
      f.addEventListener('input', () => { puces(); avis(); garder(); });
      f.addEventListener('change', async (ev) => {
        if (ev.target.name === 'devenir' && ev.target.checked) f.querySelectorAll('[name=devenir]').forEach((c) => { if (c !== ev.target) c.checked = false; });
        if (ev.target.type === 'file' && ev.target.files[0]) {
          const fichier = ev.target.files[0];
          zonePhoto.innerHTML = '<p>Je prépare la photo…</p>';
          photoEnCours = compresser(fichier).then((p) => { photo = { id: nouvelId(), ...p }; }, () => message('Cette photo n’a pas pu être lue. Essaie avec une autre.')).finally(() => { photoEnCours = null; montrerPhoto(); });
        }
        garder();
      });

      f.addEventListener('submit', async (ev) => {
        ev.preventDefault();
        if (occupe || !espece) return;
        const taille = nombre(f.taille.value); const pd = nombre(f.poids.value);
        if (Number.isNaN(taille) || taille > 300) { message('Vérifie la taille : un nombre en centimètres.'); f.taille.focus(); return; }
        const grammes = pd === null ? null : Math.round(pd * (f.unite.value === 'kg' ? 1000 : 1));
        if (Number.isNaN(pd) || grammes > 200000) { message('Vérifie le poids : un nombre, et la bonne unité.'); f.poids.focus(); return; }
        occupe = true;
        try {
          await photoEnCours;
          const d = f.date.value ? new Date(f.date.value) : new Date();
          // Date non touchée : on garde les secondes d'origine
          const date = existante && f.date.value === b.date ? existante.date : d.toISOString();
          const prise = {
            ...(existante || { id: nouvelId(), creeLe: Date.now() }), especeId: espece, tailleCm: taille || null, poidsG: grammes || null,
            appat: f.appat.value.trim(), pecheur: f.pecheur.value.trim(), devenir: devenir(), note: f.note.value.trim(),
            sortieId: f.sortieId.value || null, date, photoId: photo?.id || null, modifieLe: Date.now(), aCompleter: false,
          };
          const op = [['mettre', 'prises', prise]];
          if (photo && photo.id !== anciennePhoto?.id) op.push(['mettre', 'photos', photo]);
          if (anciennePhoto && photo?.id !== anciennePhoto.id) op.push(['enlever', 'photos', anciennePhoto.id]);
          await ecrire(op);
          brouillon.jeter();
          navigator.storage?.persist?.().catch(() => {});
          const autres = prises.filter((p) => p.id !== prise.id);
          const nouvelle = espece !== 'inconnue' && !decouvertes(autres).has(espece) && existante?.especeId !== espece;
          const tampons = nouveauxTampons({ prises: aFinir ? autres : prises, sorties }, { prises: [...autres, prise], sorties });
          if (!existante || aFinir || nouvelle) await feter(prise, autres, nouvelle, tampons);
          else if (tampons.length) await feterTampons(tampons);
          else message('Prise modifiée.');
          aller((aFinir && apresCompletion(donnees, prise)) || (existante ? `#/prise/${id}` : prise.sortieId ? `#/sortie/${prise.sortieId}` : `#/prise/${prise.id}`));
        } catch (e) {
          console.error(e);
          await fenetre({ titre: 'La prise n’est pas enregistrée', contenu: html`<p>${e?.name === 'QuotaExceededError' ? 'Le téléphone n’a plus assez de place. Libère de l’espace ou enregistre sans la photo.' : 'Un problème est survenu. Ta saisie est toujours là : réessaie, ou retire la photo.'}</p>` });
        } finally { occupe = false; }
      });
      page.querySelectorAll('[data-supprimer]').forEach((x) => x.addEventListener('click', async () => {
        if (!await confirmer('Supprimer cette prise ?', 'Elle disparaîtra du carnet avec sa photo.', 'Oui, supprimer')) return;
        await ecrire([['enlever', 'prises', id], ['enlever', 'meteo', id], ...(existante.photoId ? [['enlever', 'photos', existante.photoId]] : [])]);
        message('Prise supprimée.'); aller(existante.sortieId ? `#/sortie/${existante.sortieId}` : '#/journal');
      }));
    },
    annuler: () => { if (!existante) brouillon.jeter(); },
  };
}

function feter(prise, autres, nouvelle, tampons) {
  const e = especeParId(prise.especeId);
  const avant = plusGros(autres.filter((p) => p.especeId === e.id));
  const record = e !== INCONNUE && avant?.tailleCm && prise.tailleCm > avant.tailleCm;
  const phrase = e === INCONNUE ? 'Mystère au bout de la ligne ! Tu pourras changer l’espèce plus tard, depuis la prise.'
    : nouvelle ? 'Il prend ses couleurs dans ton carnet.'
      : record ? `Ton plus grand était à ${fr(avant.tailleCm)} cm. Record battu !` : 'C’est noté dans ton carnet.';
  const noel = enFete();
  const { allure, taille, couleurs } = scene(e.id);
  const bulles = Array.from({ length: 14 }, (_, i) => html`<i style="--x:${(i * 37) % 100}%;--d:${(i % 5) * 0.12}s;--t:${10 + ((i * 7) % 5) * 4}px;background:${couleurs[i % 3]}"></i>`);
  const mot = jeuDeMots(e.id, autres.filter((p) => p.especeId === e.id).length);
  return fenetre({
    titre: nouvelle ? `Nouvelle espèce : ${e.nom} !` : record ? `Record : ${e.nom} !` : e === INCONNUE ? 'Prise enregistrée !' : `${e.nom}, bien joué !`,
    classe: 'fete', contenu: html`<div class="scene ${noel ? 'festive' : ''} ${allure} ${nouvelle ? 'decouverte' : ''}" style="--taille:${taille}">${noel ? brut(houx()) : ''}<div class="bulles" aria-hidden="true">${noel ? brut(pluieDeFete()) : bulles}</div><div class="acteur">${brut(poisson(e.id))}</div></div><p class="mot">${mot}</p><p>${phrase}</p>${annonceTampons(tampons)}`,
    boutons: [['ok', 'Super !', 'principal']],
  });
}

export async function detailPrise(id) {
  const { prises, sorties } = await charger();
  const p = prises.find((x) => x.id === id);
  if (!p) return null;
  const e = especeParId(p.especeId);
  const s = sorties.find((x) => x.id === p.sortieId);
  const photo = p.photoId ? await lire('photos', p.photoId) : null;
  const lignes = [['Taille', p.tailleCm && `${fr(p.tailleCm)} cm`], ['Poids', p.poidsG && poids(p.poidsG)], ['Pêcheur', p.pecheur], ['Appât ou leurre', p.appat], ['Ensuite', nomDevenir[p.devenir]], ['Météo', resumeMeteo(p)], ['Note', p.note]].filter(([, v]) => v);
  return {
    onglet: 'journal', titre: e.nom, retour: s ? `#/sortie/${s.id}` : '#/journal',
    corps: html`${photo ? html`<img class="grande-photo" src="${urlPhoto(photo)}" alt="Photo : ${e.nom}">` : html`<div class="vitrine">${brut(poisson(e.id))}</div>`}
      <p class="quand">${belleDate(jourLocal(new Date(p.date)))} à ${heure(p.date)}</p>
      ${lignes.length ? html`<dl class="carte">${lignes.map(([k, v]) => html`<div><dt>${k}</dt><dd>${v}</dd></div>`)}</dl>` : ''}
      <div class="pile"><a class="bouton principal" href="#/prise/${id}/modifier">${brut(icone('crayon'))} ${e === INCONNUE ? 'Trouver l’espèce ou modifier' : 'Modifier'}</a>
      <a class="bouton" href="#/partager/prise/${id}">${brut(icone('partager'))} Partager ma prise</a>
      ${s ? html`<a class="bouton" href="#/sortie/${s.id}">Voir la sortie</a>` : ''}
      <a class="bouton" href="${lienMeteo(p)}">${brut(icone('meteo'))} ${resumeMeteo(p) ? 'Corriger la météo' : 'Compléter la météo'}</a>
      ${e === INCONNUE ? '' : html`<a class="bouton" href="#/poisson/${e.id}">Voir la fiche du poisson</a>`}</div>`,
  };
}

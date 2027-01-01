// Étape 4 : statistiques, « Mes coins » et galerie de photos.
import { html, brut, bulle, pluriel, dateCourte, belleDate, message, confirmer, uniques, urlPhoto, oublierUrl } from './outils.js';
import { charger } from './donnees.js';
import { ESPECES, INCONNUE, especeParId } from './especes.js';
import { icone, poisson } from './dessins.js';
import { CAUSES } from './page-gants.js';
import { statistiques, statsTouches, meilleur, memeLieu } from './stats.js';
import { toutLire, lire, ecrire, nouvelId } from './base.js';
import { cartesStatsMeteo } from './page-meteo.js';

export const raccourcis = () => html`<a class="bouton principal ou-aller" href="#/ou-aller">${brut(icone('boussole'))} Où aller ?</a><a class="bouton" href="#/calendrier">${brut(icone('calendrier'))} Calendrier de pêche</a><div class="raccourcis">${[['coins', 'lieu', 'Mes coins'], ['photos', 'photo', 'Photos'], ['stats', 'stats', 'Bilan']].map(([h, i, t]) => html`<a href="#/${h}">${brut(icone(i))}<span>${t}</span></a>`)}</div>`;

/* ---------- Statistiques ---------- */
const barres = (l, detail, mot = 'prise', mots) => { const max = l[0]?.nb || 1; return html`<ul class="barres">${l.slice(0, 5).map((x) => html`<li><p><b>${x.nom}</b><span>${pluriel(x.nb, mot, mots)}</span></p><i style="width:${(x.nb / max) * 100}%"></i>${detail ? html`<small>${detail(x)}</small>` : ''}</li>`)}</ul>`; };
const colonnes = (l, court, mot = 'prise', mots) => { const max = Math.max(1, ...l.map((x) => x.nb)); return html`<ul class="colonnes">${l.map((x) => html`<li><span class="cache-visuel">${x.nom} : ${pluriel(x.nb, mot, mots)}</span><b aria-hidden="true">${x.nb || ''}</b><i style="height:${(x.nb / max) * 110}px"></i><small aria-hidden="true">${court(x.nom)}</small></li>`)}</ul>`; };

const barresMeteo = (l) => { const max = Math.max(1, ...l.map((x) => x.nb)); return html`<ul class="barres">${l.map((x) => html`<li><p><b>${x.nom}</b><span>${pluriel(x.nb, 'prise')}</span></p>${x.nb ? html`<i style="width:${(x.nb / max) * 100}%"></i>` : ''}</li>`)}</ul>`; };
const heureCourte = (n) => n.replace(' à ', '-').replace('Avant ', '<').replace('Après ', '>').replace(' h', '');
const bilanTouches = (touches, prises) => {
  if (!touches.length) return '';
  const t = statsTouches(touches, CAUSES);
  return html`<section class="carte" id="bilan-touches"><h2>Touches et ratés</h2>
    <div class="trois">${[[prises, prises > 1 ? 'prises' : 'prise'], [t.touches, t.touches > 1 ? 'touches' : 'touche'], [t.rates, t.rates > 1 ? 'ratés' : 'raté']].map(([n, m]) => html`<p class="chiffre"><b>${n}</b><small>${m}</small></p>`)}</div>
    ${t.causes.length ? html`<h3>Causes des ratés</h3>${barres(t.causes, null, 'raté')}` : ''}
    ${t.appats.length ? html`<h3>Appâts qui les attirent</h3>${barres(t.appats, null, 'fois', 'fois')}` : ''}
    <h3>À quelles heures</h3>${colonnes(t.heures, heureCourte, 'touche ou raté', 'touches ou ratés')}</section>`;
};

export async function pageStats(params) {
  const donnees = await charger();
  const presentes = [...ESPECES, INCONNUE].filter((e) => donnees.prises.some((p) => p.especeId === e.id));
  const espece = presentes.some((e) => e.id === params.get('espece')) ? params.get('espece') : '';
  const s = statistiques(donnees, espece);
  if (!donnees.prises.length) return { onglet: 'journal', titre: 'Mon bilan', retour: '#/journal', corps: html`${bulle('Pas encore de prise à compter. Reviens me voir après ton premier poisson !')}${bilanTouches(donnees.touches, 0)}` };
  const appat = meilleur(s.appats); const h = meilleur(s.heures);
  const phrase = s.total < 5 ? 'Encore peu de prises : prends ces résultats comme un début de piste.'
    : appat && h ? html`Ce qui marche le mieux pour l’instant : <b>${appat}</b>, <b>${h.toLowerCase()}</b>.`
      : appat ? html`Ton meilleur appât pour l’instant : <b>${appat}</b>.` : h ? html`Ton meilleur moment pour l’instant : <b>${h.toLowerCase()}</b>.` : 'Rien ne se détache encore. Continue de noter tes prises !';
  return {
    onglet: 'journal', titre: 'Mon bilan', retour: '#/journal',
    corps: html`<label class="champ">Poisson<select id="espece"><option value="">Tous les poissons</option>${presentes.map((e) => html`<option value="${e.id}" ${e.id === espece ? 'selected' : ''}>${e.nom}</option>`)}</select></label>
      <p class="compteur"><strong>${s.total}</strong> ${s.total > 1 ? 'prises' : 'prise'}</p>${bulle(phrase)}
      <section class="carte"><h2>Meilleurs appâts</h2>${s.appats.length ? barres(s.appats) : html`<p>Aucun appât noté.</p>`}${s.appats.length && s.sansAppat ? html`<p class="petit">${pluriel(s.sansAppat, 'prise')} sans appât noté.</p>` : ''}</section>
      <section class="carte"><h2>Meilleures heures</h2><p class="petit">« 8-10 » veut dire entre 8 h et 10 h.</p>${colonnes(s.heures, heureCourte)}</section>
      <section class="carte"><h2>Meilleurs lieux</h2>${s.lieux.length ? barres(s.lieux, (x) => `en ${pluriel(x.sorties, 'sortie')}`) : html`<p>Aucune prise rangée dans une sortie avec un lieu.</p>`}${s.lieux.length && s.sansLieu ? html`<p class="petit">${pluriel(s.sansLieu, 'prise')} sans lieu.</p>` : ''}</section>
      <section class="carte"><h2>Meilleurs mois</h2>${colonnes(s.mois, (n) => n[0].toUpperCase())}</section>${cartesStatsMeteo(espece ? donnees.prises.filter((p) => p.especeId === espece) : donnees.prises, barresMeteo)}${espece ? '' : bilanTouches(donnees.touches, s.total)}`,
    apres(page, aller) { page.querySelector('#espece').addEventListener('change', (e) => aller(`#/stats${e.target.value ? `?espece=${e.target.value}` : ''}`)); },
  };
}

/* ---------- Mes coins ---------- */
export const lireCoins = async () => (await toutLire('lieux')).sort((a, b) => a.nom.localeCompare(b.nom, 'fr'));
const position = (g) => `${g.lat.toFixed(5)}, ${g.lon.toFixed(5)}`;

export async function pageCoins() {
  const [coins, { prises, sorties }] = await Promise.all([lireCoins(), charger()]);
  const autres = uniques(sorties.map((s) => s.lieu)).filter((n) => !coins.some((c) => memeLieu(c.nom, n)));
  return {
    onglet: 'journal', titre: 'Mes coins', retour: '#/journal',
    corps: html`${bulle('Tes coins secrets restent dans ce téléphone. Personne d’autre ne peut les voir.')}
      <a class="bouton principal" href="#/nouveau-coin">${brut(icone('plus'))} Ajouter un coin</a>
      <ul class="liste sorties">${coins.map((c) => { const la = sorties.filter((s) => memeLieu(s.lieu, c.nom)); const nb = prises.filter((p) => la.some((s) => s.id === p.sortieId)).length;
        return html`<li><a class="carte sortie" href="#/coin/${c.id}"><b>${c.nom}</b><small>${pluriel(la.length, 'sortie')} · ${pluriel(nb, 'prise')}${c.gps ? ' · Position notée' : ''}</small></a></li>`; })}</ul>
      ${autres.length ? html`<h2>Lieux de tes sorties</h2><p class="petit">Touche un lieu pour l’ajouter à tes coins.</p><div class="puces-choix">${autres.map((n) => html`<a class="puce" href="#/nouveau-coin?nom=${encodeURIComponent(n)}">${n}</a>`)}</div>` : ''}`,
  };
}

export async function detailCoin(id) {
  const c = await lire('lieux', id); if (!c) return null;
  const { prises, sorties } = await charger();
  const la = sorties.filter((s) => memeLieu(s.lieu, c.nom));
  const l = prises.filter((p) => la.some((s) => s.id === p.sortieId));
  const especes = uniques(l.map((p) => p.especeId)).filter((x) => x !== 'inconnue');
  return {
    onglet: 'journal', titre: c.nom, retour: '#/coins',
    corps: html`<div class="carte infos">${c.note ? html`<p class="note">${c.note}</p>` : html`<p class="petit">Pas encore de note.</p>`}
        ${c.gps ? html`<p>${brut(icone('lieu'))} <b class="gps">${position(c.gps)}</b><br><small>À ${pluriel(Math.max(1, Math.round(c.gps.precision)), 'mètre')} près</small></p><button type="button" class="bouton" id="copier">Copier la position</button>` : ''}
        <a class="bouton" href="#/coin/${id}/modifier">${brut(icone('crayon'))} Modifier</a></div>
      ${especes.length ? html`<h2>Poissons pris ici</h2><ul class="grille serree">${especes.map((e) => html`<li><a class="tuile trouve" href="#/poisson/${e}">${brut(poisson(e))}<span>${especeParId(e).nom}</span></a></li>`)}</ul>` : ''}
      <h2>${la.length ? pluriel(la.length, 'sortie') : 'Pas encore de sortie ici'}</h2>
      <ul class="liste">${la.map((s) => html`<li><a class="carte sortie" href="#/sortie/${s.id}"><b>${belleDate(s.date)}</b><small>${pluriel(l.filter((p) => p.sortieId === s.id).length, 'prise')}</small></a></li>`)}</ul>`,
    apres(page) {
      page.querySelector('#copier')?.addEventListener('click', async () => {
        try { await navigator.clipboard.writeText(position(c.gps)); message('Position copiée.'); } catch { message('Copie impossible. Garde le doigt sur les chiffres pour les copier.'); }
      });
    },
  };
}

export const ERREURS_GPS = { 1: 'La position est refusée. Autorise-la dans les réglages du téléphone, puis réessaie.', 2: 'Position introuvable. Va à ciel ouvert et réessaie.', 3: 'Le téléphone cherche trop longtemps. Va à ciel ouvert et réessaie.' };
export async function formulaireCoin(id, params) {
  const c = id ? await lire('lieux', id) : { nom: params.get('nom') || '', note: '', gps: null };
  if (!c) return null;
  return {
    onglet: 'journal', titre: id ? 'Modifier le coin' : 'Nouveau coin', retour: id ? `#/coin/${id}` : '#/coins', formulaire: true,
    corps: html`<form id="formulaire" novalidate>
      <label class="champ">Nom<input name="nom" maxlength="80" autocomplete="off" value="${c.nom}" placeholder="Le ponton du fond…"></label>
      <label class="champ">Note<textarea name="note" rows="4" placeholder="Accès, profondeur, ce qui marche…">${c.note}</textarea></label>
      <div class="champ"><span>Position GPS</span><div id="gps" aria-live="polite"></div><p class="petit">Facultatif. Elle reste dans ce téléphone. Elle n’entre dans une sauvegarde que si tu coches la case.</p></div>
      ${id ? html`<button type="button" class="bouton danger" id="supprimer">Supprimer ce coin</button>` : ''}</form>`,
    apres(page, aller) {
      const f = page.querySelector('form'); const zone = page.querySelector('#gps'); let gps = c.gps; let occupe = false;
      const montrer = () => { zone.innerHTML = gps ? html`<p><b class="gps">${position(gps)}</b> <small>(à ${Math.max(1, Math.round(gps.precision))} m près)</small></p><button type="button" class="bouton" id="prendre">Reprendre ma position</button><button type="button" class="bouton" id="oter">Effacer la position</button>` : html`<button type="button" class="bouton" id="prendre">${brut(icone('lieu'))} Noter ma position ici</button>`; };
      montrer();
      zone.addEventListener('click', (e) => {
        if (e.target.closest('#oter')) { gps = null; montrer(); return; }
        const b = e.target.closest('#prendre'); if (!b) return;
        if (!navigator.geolocation) { message('Ce téléphone ne donne pas sa position.'); return; }
        b.disabled = true; b.textContent = 'Je cherche…';
        navigator.geolocation.getCurrentPosition(
          ({ coords }) => { gps = { lat: coords.latitude, lon: coords.longitude, precision: coords.accuracy }; montrer(); message('Position notée. Pense à enregistrer.'); },
          (err) => { montrer(); message(ERREURS_GPS[err.code] || ERREURS_GPS[2]); }, { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 });
      });
      f.addEventListener('submit', async (e) => {
        e.preventDefault(); if (occupe) return;
        const nom = f.nom.value.trim();
        if (!nom) { message('Donne un nom à ton coin.'); f.nom.focus(); return; }
        if ((await lireCoins()).some((x) => x.id !== id && memeLieu(x.nom, nom))) { message('Tu as déjà un coin avec ce nom.'); f.nom.focus(); return; }
        occupe = true;
        const t = Date.now(); const x = { ...c, id: id || nouvelId(), creeLe: c.creeLe ?? t, nom, note: f.note.value.trim(), gps, modifieLe: t };
        const op = [['mettre', 'lieux', x]];
        // Nouveau nom : les sorties faites ici suivent
        if (id && c.nom !== nom) for (const s of await toutLire('sorties')) if (memeLieu(s.lieu, c.nom)) op.push(['mettre', 'sorties', { ...s, lieu: nom, modifieLe: t }]);
        try { await ecrire(op); message('Coin enregistré.'); aller(`#/coin/${x.id}`); } catch (err) { console.error(err); message('Impossible d’enregistrer. Réessaie.'); } finally { occupe = false; }
      });
      page.querySelector('#supprimer')?.addEventListener('click', async () => {
        if (!await confirmer('Supprimer ce coin ?', 'Sa note et sa position seront effacées. Tes sorties et tes prises restent.', 'Oui, supprimer')) return;
        await ecrire([['enlever', 'lieux', id]]); message('Coin supprimé.'); aller('#/coins');
      });
    },
  };
}

/* ---------- Galerie ---------- */
export async function galerie() {
  const avec = (await charger()).prises.filter((p) => p.photoId);
  return {
    onglet: 'journal', titre: 'Mes photos', retour: '#/journal', memoire: true,
    corps: avec.length ? html`<p class="petit">${pluriel(avec.length, 'photo')}. Touche une photo pour voir la prise.</p>
      <ul class="galerie">${avec.map((p) => html`<li><a href="#/prise/${p.id}"><span class="cadre" data-photo="${p.photoId}"></span><b>${especeParId(p.especeId).nom}</b><small>${[p.pecheur, dateCourte(p.date)].filter(Boolean).join(', ')}</small></a></li>`)}</ul>`
      : html`${bulle('L’album est vide. Ajoute une photo en notant une prise, je la collerai ici.')}`,
    // Les photos sont chargées seulement près de l'écran, pour ménager la mémoire du téléphone
    apres(page) {
      const voir = new IntersectionObserver((l) => l.forEach(async ({ target, isIntersecting }) => {
        target.dataset.visible = isIntersecting ? '1' : '';
        const img = target.querySelector('img');
        if (!isIntersecting) { if (img) { oublierUrl(img.src); img.remove(); } return; }
        if (img) return;
        const photo = await lire('photos', target.dataset.photo).catch(() => null);
        if (!target.dataset.visible || !target.isConnected || target.querySelector('img')) return;
        if (photo) { const i = new Image(); i.alt = ''; i.src = urlPhoto(photo); target.append(i); } else target.innerHTML = icone('photo');
      }), { rootMargin: '700px' });
      page.querySelectorAll('[data-photo]').forEach((x) => voir.observe(x));
    },
  };
}

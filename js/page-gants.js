// Mode gants (trois très gros boutons) et touches ou ratés.
// Les touches et ratés ont leur propre magasin : ils ne comptent jamais comme des prises.
import { html, brut, pluriel, message, uniques, confirmer, jourLocal, heureLocale, belleDate, heure, dateCourte } from './outils.js';
import { icone } from './dessins.js';
import { charger, pecheursConnus } from './donnees.js';
import { ESPECES } from './especes.js';
import { ecrire, nouvelId } from './base.js';
import { resumeMeteo, lienMeteo } from './page-meteo.js';

export const CAUSES = { decroche: 'Décroché', casse: 'Casse', ferrage: 'Ferrage raté' };
const TYPES = { touche: 'Touche', rate: 'Raté' };
export const jourDe = (x) => jourLocal(new Date(x.date));
export const compterTouches = (l) => { const t = l.filter((x) => x.type === 'touche').length; const r = l.length - t; return [t && pluriel(t, 'touche'), r && pluriel(r, 'raté')].filter(Boolean).join(', '); };
export const badge = html`<span class="etiquette completer">À compléter</span>`;

export function ligneTouche(t) {
  const infos = [CAUSES[t.cause], t.appat, t.pecheur].filter(Boolean).join(' · ');
  const temps = resumeMeteo(t);
  return html`<li><a class="ligne ${t.type}" href="#/touche/${t.id}"><span class="rond-icone">${brut(icone(t.type))}</span><span><b>${TYPES[t.type]}</b>${infos ? html`<small>${infos}</small>` : ''}<small>${dateCourte(t.date)}, ${heure(t.date)}</small>${temps ? html`<small class="temps">${temps}</small>` : ''}${t.aCompleter ? badge : ''}</span></a></li>`;
}

/* ---------- Mode gants ---------- */
const BOUTONS = [['prise', 'Prise', 'poissons', 'e'], ['touche', 'Touche', 'touche', 'e'], ['rate', 'Raté', 'rate', '']];
let faites = []; // entrées de cette ouverture de l'application, pour pouvoir annuler

export async function modeGants(params) {
  const voulue = params.get('sortie');
  const enCours = (sorties) => { const l = sorties.filter((s) => s.date === jourLocal() && !s.terminee); return l.find((s) => s.id === voulue) || l[0] || null; };
  const etat = async () => {
    const d = await charger(); const s = enCours(d.sorties); const connues = new Set(d.sorties.map((x) => x.id));
    const ici = (x) => (s ? x.sortieId === s.id : !connues.has(x.sortieId) && jourDe(x) === jourLocal());
    const nb = { prise: d.prises.filter(ici).length, touche: 0, rate: 0 };
    for (const t of d.touches.filter(ici)) nb[t.type]++;
    // On n'annule que ce qui existe encore et n'a pas été complété entre-temps
    const restent = new Set([...d.prises, ...d.touches].filter((x) => x.aCompleter).map((x) => x.id));
    faites = faites.filter((x) => restent.has(x.id));
    return { d, s, nb, ici };
  };
  const debut = await etat();
  return {
    onglet: 'journal', titre: 'Mode gants', plein: true,
    corps: html`<div class="gants-haut"><p id="gants-sortie"></p><a class="bouton rond" id="gants-fermer" href="${debut.s ? `#/sortie/${debut.s.id}` : '#/journal'}" aria-label="Fermer le mode gants">${brut(icone('fermer'))}</a></div>
      <button type="button" class="bouton" id="gants-creer" hidden>Créer la sortie du jour</button>
      ${BOUTONS.map(([type, nom, ic]) => html`<button type="button" class="geant ${type}" data-type="${type}">${brut(icone(ic))}<b>${nom}</b><span class="nb"></span></button>`)}
      <div class="gants-bas"><p role="status" id="gants-etat">Un appui, c’est noté.</p><button type="button" class="bouton" id="gants-annuler" disabled>Annuler</button></div>`,
    apres(page) {
      const el = (id) => page.querySelector(id);
      const dire = (t) => { el('#gants-etat').textContent = t; };
      const montrer = ({ s, nb }) => {
        el('#gants-sortie').innerHTML = s ? html`<small>Sortie en cours</small><b>${s.lieu || 'Sans lieu'}</b>` : html`<b>Pas de sortie en cours</b><small>Noté quand même, hors sortie.</small>`;
        el('#gants-creer').hidden = !!s;
        el('#gants-fermer').href = s ? `#/sortie/${s.id}` : '#/journal';
        page.querySelectorAll('.geant').forEach((b) => { const n = nb[b.dataset.type]; b.querySelector('.nb').textContent = n || ''; });
        el('#gants-annuler').disabled = !faites.length;
      };
      montrer(debut);
      // Avec des gants, le doigt rebondit : un même bouton est ignoré pendant presque une seconde
      const verrous = new Set();
      const protege = (cle, action) => async () => {
        if (verrous.has(cle)) return;
        verrous.add(cle); setTimeout(() => verrous.delete(cle), 900);
        try { await action(); } catch (e) { console.error(e); dire('Pas enregistré. Réessaie.'); }
      };
      for (const [type, nom, , accord] of BOUTONS) {
        const b = page.querySelector(`[data-type=${type}]`);
        b.addEventListener('click', protege(type, async () => {
          const maintenant = new Date(); const t = Date.now();
          const { s } = await etat();
          const x = { id: nouvelId(), creeLe: t, modifieLe: t, date: maintenant.toISOString(), sortieId: s?.id || null, pecheur: s?.participants.length === 1 ? s.participants[0] : '', appat: '', note: '', aCompleter: true };
          if (type === 'prise') Object.assign(x, { especeId: 'inconnue', tailleCm: null, poidsG: null, devenir: '', photoId: null }); else Object.assign(x, { type, cause: '' });
          await ecrire([['mettre', type === 'prise' ? 'prises' : 'touches', x]]);
          faites.push({ id: x.id, type, nom, accord });
          b.classList.remove('note'); void b.offsetWidth; b.classList.add('note');
          navigator.vibrate?.(60); navigator.storage?.persist?.().catch(() => {});
          dire(`${nom} noté${accord} à ${heure(x.date)}.`); montrer(await etat());
        }));
      }
      el('#gants-annuler').addEventListener('click', protege('annuler', async () => {
        const x = faites.at(-1); if (!x) return;
        await ecrire([['enlever', x.type === 'prise' ? 'prises' : 'touches', x.id], ['enlever', 'meteo', x.id]]);
        faites.pop(); dire(`${x.nom} annulé${x.accord}.`); montrer(await etat());
      }));
      el('#gants-creer').addEventListener('click', protege('creer', async () => {
        const { d, s, ici } = await etat(); if (s) { montrer(await etat()); return; }
        const t = Date.now(); const id = nouvelId();
        const sortie = { id, creeLe: t, modifieLe: t, lieu: '', date: jourLocal(), participants: [], meteo: { ciel: [], temperature: '', texte: '' }, note: '', terminee: false };
        // Ce qui a déjà été noté aujourd'hui hors sortie rejoint la nouvelle sortie
        await ecrire([['mettre', 'sorties', sortie], ...['prises', 'touches'].flatMap((m) => d[m].filter(ici).map((x) => ['mettre', m, { ...x, sortieId: id, modifieLe: t }]))]);
        dire('Sortie créée. Tu ajouteras le lieu plus tard.'); montrer(await etat());
      }));
    },
  };
}

/* ---------- Fiche d'une touche ou d'un raté ---------- */
export async function formulaireTouche(id, params) {
  const donnees = await charger(); const { prises, sorties, touches } = donnees;
  const ancienne = id ? touches.find((x) => x.id === id) : null;
  if (id && !ancienne) return null;
  const s0 = sorties.find((s) => s.id === params.get('sortie'));
  const t0 = ancienne || { type: 'touche', cause: '', pecheur: '', appat: '', note: '', sortieId: s0?.id || null, date: s0 && s0.date !== jourLocal() ? new Date(`${s0.date}T${heureLocale()}`).toISOString() : new Date().toISOString() };
  const d0 = `${jourDe(t0)}T${heureLocale(new Date(t0.date))}`;
  const retour = t0.sortieId && sorties.some((s) => s.id === t0.sortieId) ? `#/sortie/${t0.sortieId}` : '#/journal';
  const appats = uniques([...[...touches, ...prises].map((x) => x.appat).filter(Boolean).slice(0, 4), ...ESPECES.slice(0, 6).flatMap((e) => [e.appats[0], e.leurres[0]]).filter(Boolean)]).slice(0, 8);
  return {
    onglet: null, titre: id ? (t0.aCompleter ? 'Compléter' : 'Modifier') : 'Touche ou raté', formulaire: true, retour,
    corps: html`<form id="formulaire" novalidate><p class="quand">${belleDate(jourDe(t0))} à ${heure(t0.date)}</p>
      <fieldset class="champ"><legend>C’était…</legend><div class="choix">${Object.entries(TYPES).map(([v, t]) => html`<label><input type="radio" name="type" value="${v}" ${t0.type === v ? 'checked' : ''}><span>${t}</span></label>`)}</div><p class="petit">Touche : ça a mordu, sans suite. Raté : tu l’avais, il est parti.</p></fieldset>
      <fieldset class="champ" id="causes"><legend>Pourquoi ? (facultatif)</legend><div class="choix large">${Object.entries(CAUSES).map(([v, t]) => html`<label><input type="checkbox" name="cause" value="${v}" ${t0.cause === v ? 'checked' : ''}><span>${t}</span></label>`)}</div></fieldset>
      ${[['pecheur', 'Pêcheur', 'Ou écris un prénom'], ['appat', 'Appât ou leurre', 'Ou écris-le ici']].map(([n, t, aide]) => html`<div class="champ"><label for="${n}">${t}</label><div class="puces-choix" data-pour="${n}"></div><input id="${n}" name="${n}" autocomplete="off" value="${t0[n]}" placeholder="${aide}"></div>`)}
      <label class="champ">Note<textarea name="note" rows="2" placeholder="Facultatif">${t0.note}</textarea></label>
      <label class="champ">Sortie<select name="sortieId"><option value="">Aucune sortie</option>${sorties.map((s) => html`<option value="${s.id}" ${s.id === t0.sortieId ? 'selected' : ''}>${s.lieu || 'Sans lieu'} (${dateCourte(`${s.date}T12:00`)})</option>`)}</select></label>
      <label class="champ">Date et heure<input type="datetime-local" name="date" value="${d0}"></label>
      ${id ? html`<a class="bouton" href="${lienMeteo(t0)}">Météo : ${resumeMeteo(t0) || 'à compléter'}</a>` : ''}
      ${id ? html`<button type="button" class="bouton danger" id="supprimer">Supprimer</button>` : ''}</form>`,
    apres(page, aller) {
      const f = page.querySelector('form'); let occupe = false;
      const type = () => f.querySelector('[name=type]:checked').value;
      const rafraichir = () => {
        page.querySelector('#causes').hidden = type() !== 'rate';
        const s = sorties.find((x) => x.id === f.sortieId.value);
        const listes = { pecheur: uniques([...(s?.participants || []), ...pecheursConnus(donnees)]).slice(0, 6), appat: appats };
        for (const [n, l] of Object.entries(listes)) page.querySelector(`[data-pour=${n}]`).innerHTML = html`${l.map((x) => html`<button type="button" aria-pressed="${f[n].value === x}">${x}</button>`)}`;
      };
      rafraichir();
      f.addEventListener('click', (e) => { const b = e.target.closest('.puces-choix button'); if (b) { const c = f[b.parentNode.dataset.pour]; c.value = c.value === b.textContent ? '' : b.textContent; rafraichir(); } });
      f.addEventListener('input', rafraichir);
      f.addEventListener('change', (e) => { if (e.target.name === 'cause' && e.target.checked) f.querySelectorAll('[name=cause]').forEach((c) => { if (c !== e.target) c.checked = false; }); });
      f.addEventListener('submit', async (e) => {
        e.preventDefault(); if (occupe) return;
        if (!f.date.value) { message('Choisis une date.'); f.date.focus(); return; }
        occupe = true; const t = Date.now();
        const x = { ...t0, id: id || nouvelId(), creeLe: t0.creeLe ?? t, modifieLe: t, type: type(), cause: type() === 'rate' ? f.querySelector('[name=cause]:checked')?.value || '' : '', pecheur: f.pecheur.value.trim(), appat: f.appat.value.trim(), note: f.note.value.trim(), sortieId: f.sortieId.value || null, date: f.date.value === d0 ? t0.date : new Date(f.date.value).toISOString(), aCompleter: false };
        try { await ecrire([['mettre', 'touches', x]]); message('C’est noté.'); aller(apresCompletion(donnees, x) || (x.sortieId ? `#/sortie/${x.sortieId}` : '#/journal')); }
        catch (err) { console.error(err); message('Impossible d’enregistrer. Réessaie.'); } finally { occupe = false; }
      });
      page.querySelector('#supprimer')?.addEventListener('click', async () => {
        if (!await confirmer(`Supprimer ${t0.type === 'touche' ? 'cette touche' : 'ce raté'} ?`, 'Tes prises ne changent pas.', 'Oui, supprimer')) return;
        await ecrire([['enlever', 'touches', id], ['enlever', 'meteo', id]]); message('Supprimé.'); aller(retour);
      });
    },
  };
}

// Entrées du mode gants encore à compléter, la plus récente d'abord
export const aCompleter = ({ prises, touches }) => [...prises, ...touches].filter((x) => x.aCompleter).sort((a, b) => b.date.localeCompare(a.date));
// S'il en reste d'autres, on retourne au journal où elles attendent
export const apresCompletion = (donnees, x) => {
  const l = aCompleter(donnees);
  return l.some((y) => y.id === x.id) && l.length > 1 ? '#/journal' : null;
};

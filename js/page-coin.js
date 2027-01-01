// Étape 5, points 3 à 6 : bilan de sortie, compétences, boîte à pêche et musée.
import { html, brut, bulle, fr, poids, pluriel, message, confirmer, fenetre, uniques, dateCourte, jourLocal, belleDate } from './outils.js';
import { icone, poisson } from './dessins.js';
import { ESPECES } from './especes.js';
import { charger, plusGros, decouvertes, pecheursConnus } from './donnees.js';
import { toutLire, lire, ecrire, nouvelId } from './base.js';
import { enFete, houx } from './fetes.js';
import { scene } from './jeu.js';
import { medaille, fond } from './dessins-coin.js';

/* ---------- Bilan de sortie ---------- */
const QUESTIONS_BILAN = [['marche', 'Ce qui a marché', 'Le ver près des roseaux…'], ['rate', 'Ce qui a raté', 'Trop de bruit au bord…'], ['tester', 'À tester la prochaine fois', 'Partir plus tôt…']];
export const bilanRempli = (s) => QUESTIONS_BILAN.some(([c]) => s.bilan?.[c]);
const reponses = (s, ordre = QUESTIONS_BILAN) => html`<dl>${ordre.filter(([c]) => s.bilan?.[c]).map(([c, t]) => html`<div><dt>${t}</dt><dd>${s.bilan[c]}</dd></div>`)}</dl>`;
export const carteBilan = (s) => (bilanRempli(s)
  ? html`<section class="carte" id="bilan"><h2>Mon bilan</h2>${reponses(s)}<a class="bouton" href="#/sortie/${s.id}/bilan">${brut(icone('crayon'))} Modifier mon bilan</a></section>`
  : html`<section class="carte astuce" id="bilan"><h2>Et si tu notais ton bilan ?</h2><p>3 questions, toutes facultatives. Je te le rappellerai à la prochaine sortie.</p><a class="bouton principal" href="#/sortie/${s.id}/bilan">Faire mon bilan</a></section>`);
// Au début d'une sortie : le dernier bilan écrit, avec « à tester » en premier
export function rappelBilan(s, sorties) {
  const avant = sorties.filter((x) => x.id !== s.id && bilanRempli(x) && (x.date < s.date || (x.date === s.date && x.creeLe < s.creeLe)));
  if (!avant.length) return '';
  const d = avant.reduce((a, b) => (b.date > a.date || (b.date === a.date && b.creeLe > a.creeLe) ? b : a));
  return html`<section class="carte astuce" id="rappel"><h2>La dernière fois</h2><p class="petit">${[d.lieu, dateCourte(`${d.date}T12:00`)].filter(Boolean).join(', ')}</p>${reponses(d, [2, 0, 1].map((i) => QUESTIONS_BILAN[i]))}</section>`;
}
export async function formulaireBilan(id) {
  const s = await lire('sorties', id); if (!s) return null;
  return {
    onglet: 'journal', titre: 'Mon bilan de sortie', retour: `#/sortie/${id}`, formulaire: true,
    corps: html`<form id="formulaire" novalidate><p class="quand">${[s.lieu, belleDate(s.date)].filter(Boolean).join(', ')}</p><p class="petit">Tout est facultatif : réponds à ce que tu veux.</p>
      ${QUESTIONS_BILAN.map(([c, t, ex]) => html`<label class="champ">${t}<textarea name="${c}" rows="3" maxlength="1000" placeholder="${ex}">${s.bilan?.[c] || ''}</textarea></label>`)}</form>`,
    apres(page, aller) {
      const f = page.querySelector('form'); let occupe = false;
      f.addEventListener('submit', async (e) => {
        e.preventDefault(); if (occupe) return; occupe = true;
        const bilan = Object.fromEntries(QUESTIONS_BILAN.map(([c]) => [c, f[c].value.trim()]));
        try { await ecrire([['mettre', 'sorties', { ...s, bilan, modifieLe: Date.now() }]]); message('Bilan enregistré.'); aller(`#/sortie/${id}`); }
        catch (err) { console.error(err); message('Impossible d’enregistrer. Réessaie.'); } finally { occupe = false; }
      });
    },
  };
}

/* ---------- Compétences ---------- */
export const COMPETENCES = [
  ['noeud', 'Nœud fait seul', 'Attache un hameçon sans aide, et tire dessus : il tient.', 'noeuds', 'Revoir les nœuds'],
  ['lancer', 'Lancer réussi', 'Envoie ta ligne là où tu voulais, sans emmêler le fil.'],
  ['ligne', 'Ligne montée', 'Monte une ligne complète, du moulinet à l’hameçon.', 'montages', 'Revoir les montages'],
  ['decrocher', 'Poisson décroché', 'Retire l’hameçon en douceur, les mains mouillées.', 'relacher', 'Revoir les gestes'],
  ['relacher', 'Poisson relâché proprement', 'Soutiens-le dans l’eau jusqu’à ce qu’il reparte seul.', 'relacher', 'Revoir les gestes'],
];
export const lireCompetences = async () => new Map((await toutLire('competences')).filter((c) => c.date).map((c) => [c.id, c]));
export async function pageCompetences() {
  const ok = await lireCompetences(); const nb = COMPETENCES.filter(([id]) => ok.has(id)).length;
  return {
    onglet: 'aide', titre: 'Mes compétences', retour: '#/aide',
    corps: html`${bulle(nb === COMPETENCES.length ? 'Les 5 médailles ! Tu peux donner des cours, maintenant.' : nb ? `Déjà ${pluriel(nb, 'médaille')} ! Continue à ton rythme.` : 'Quand tu sais faire un geste tout seul, valide-le. Je m’occupe des médailles !')}
      <div class="compteur"><strong>${nb} / ${COMPETENCES.length}</strong> ${nb > 1 ? 'validées' : 'validée'}</div>
      <ul class="competences">${COMPETENCES.map(([id, nom, texte, lien, revoir]) => html`<li class="carte ${ok.has(id) ? 'validee' : ''}"><div class="tete-comp">${brut(medaille(id, ok.has(id)))}<div><h2>${nom}</h2><p>${ok.has(id) ? html`Validée le <b>${dateCourte(`${ok.get(id).date}T12:00`)}</b>` : texte}</p></div></div>
        ${ok.has(id) ? html`<button type="button" class="bouton" data-retirer="${id}">Retirer la médaille</button>` : html`<button type="button" class="bouton principal" data-valider="${id}">Je sais le faire</button>${lien ? html`<a class="bouton" href="#/${lien}">${revoir}</a>` : ''}`}</li>`)}</ul>`,
    apres(page, aller, recharger) {
      page.querySelector('.competences').addEventListener('click', async (e) => {
        const v = e.target.closest('[data-valider]')?.dataset.valider; const r = e.target.closest('[data-retirer]')?.dataset.retirer;
        if (!v && !r) return;
        const nom = COMPETENCES.find(([id]) => id === (v || r))[1];
        if (r && !await confirmer('Retirer cette médaille ?', `« ${nom} » redeviendra à valider.`, 'Oui, retirer')) return;
        // On garde la fiche, sans date : la fusion des sauvegardes sait ainsi quel choix est le plus récent
        await ecrire([['mettre', 'competences', { id: v || r, date: v ? jourLocal() : null, modifieLe: Date.now() }]]);
        await recharger();
        if (v) await fenetre({ titre: nb + 1 === COMPETENCES.length ? 'Toutes les médailles !' : 'Compétence validée !', classe: 'fete', contenu: html`<div class="grande-medaille">${brut(medaille(v, true))}</div><p class="mot">${nom}</p>`, boutons: [['ok', 'Super !', 'principal']] });
      });
    },
  };
}

/* ---------- Boîte à pêche ---------- */
// etat : moi (à moi), prete (à moi, chez quelqu'un), emprunte (à quelqu'un, chez moi), achat (à acheter)
const ETATS = { moi: 'À moi', prete: 'Je l’ai prêté', emprunte: 'On me l’a prêté', achat: 'À acheter' };
const cle = (t) => t.trim().toLocaleLowerCase('fr');
const objet = (x) => ({ id: nouvelId(), creeLe: Date.now(), modifieLe: Date.now(), nom: '', etat: 'moi', personne: '', depuis: null, note: '', ...x });
const erreur = (e) => { console.error(e); message('Impossible d’enregistrer. Réessaie.'); };
export const lireBoite = async () => (await toutLire('materiel')).sort((a, b) => a.nom.localeCompare(b.nom, 'fr'));

export async function pageBoite() {
  const l = await lireBoite(); const de = (...e) => l.filter((x) => e.includes(x.etat));
  const ligne = (x, action) => html`<li class="objet"><a href="#/materiel/${x.id}"><b>${x.nom}</b>${[x.personne && (x.etat === 'prete' ? `Prêté à ${x.personne}` : x.etat === 'emprunte' ? `À rendre à ${x.personne}` : ''), !x.personne && x.etat === 'prete' && 'Prêté', !x.personne && x.etat === 'emprunte' && 'À rendre', x.note].filter(Boolean).map((t) => html`<small>${t}</small>`)}</a>${action ? html`<button type="button" class="bouton" data-action="${x.id}" aria-label="${action} : ${x.nom}">${action}</button>` : ''}</li>`;
  const section = (id, titre, liste, vide, action, ajout) => html`<section class="carte" id="${id}"><h2>${titre}${liste.length ? html` <small>(${liste.length})</small>` : ''}</h2>${liste.length ? html`<ul class="objets">${liste.map((x) => ligne(x, action))}</ul>` : html`<p class="petit">${vide}</p>`}${ajout}</section>`;
  const champ = (etat, exemple) => html`<form class="ajout" data-etat="${etat}"><input maxlength="80" autocomplete="off" aria-label="Ajouter : ${ETATS[etat]}" placeholder="${exemple}"><button class="bouton">Ajouter</button></form>`;
  return {
    onglet: 'aide', titre: 'Ma boîte à pêche', retour: '#/aide', memoire: true,
    corps: html`${bulle(de('emprunte').length ? 'N’oublie pas de rendre ce qu’on t’a prêté !' : l.length ? 'Tout est bien rangé. Touche un objet pour le modifier.' : 'On range ? Note ton matériel, tes prêts et ce qu’il faut acheter.')}
      ${section('a-moi', 'Mon matériel', de('moi'), 'Rien pour l’instant.', '', champ('moi', 'Canne 3 m…'))}
      ${section('prets', 'Matériel prêté', de('prete', 'emprunte'), 'Aucun prêt en cours.', 'Rendu', html`<a class="bouton" href="#/nouveau-materiel">${brut(icone('plus'))} Noter un prêt</a>`)}
      ${section('achats', 'Liste d’achats', de('achat'), 'Rien à acheter.', 'Acheté', champ('achat', 'Hameçons n° 14…'))}`,
    apres(page, aller, recharger) {
      page.querySelectorAll('form.ajout').forEach((f) => f.addEventListener('submit', async (e) => {
        e.preventDefault(); const i = f.querySelector('input'); const nom = i.value.trim(); const { etat } = f.dataset;
        if (!nom) return;
        if (l.some((x) => x.etat === etat && cle(x.nom) === cle(nom))) { message('C’est déjà dans la liste.'); return; }
        i.value = '';
        try { await ecrire([['mettre', 'materiel', objet({ nom, etat })]]); } catch (err) { i.value = nom; erreur(err); return; }
        await recharger(); document.querySelector(`form[data-etat=${etat}] input`)?.focus({ preventScroll: true });
      }));
      page.querySelectorAll('.objets').forEach((u) => u.addEventListener('click', async (e) => {
        const b = e.target.closest('[data-action]'); if (!b) return;
        const x = l.find((y) => y.id === b.dataset.action); if (!x || b.disabled) return; b.disabled = true;
        try {
          if (x.etat === 'emprunte') {
            if (!await confirmer('C’est rendu ?', `« ${x.nom} » quittera ta boîte.`, 'Oui, rendu', false)) { b.disabled = false; return; }
            await ecrire([['enlever', 'materiel', x.id]]); message('Rendu !');
          } else {
            await ecrire([['mettre', 'materiel', { ...x, etat: 'moi', personne: '', depuis: null, modifieLe: Date.now() }]]);
            message(x.etat === 'achat' ? 'Acheté ! C’est dans ta boîte.' : 'De retour dans ta boîte.');
          }
          await recharger();
        } catch (err) { b.disabled = false; erreur(err); }
      }));
    },
  };
}
export async function formulaireMateriel(id) {
  const x = id ? await lire('materiel', id) : objet({ etat: 'prete' }); if (!x) return null;
  const noms = uniques([...(await lireBoite()).map((y) => y.personne), ...pecheursConnus(await charger())]).slice(0, 6);
  return {
    onglet: 'aide', titre: id ? 'Modifier l’objet' : 'Noter un prêt', retour: '#/boite', formulaire: true,
    corps: html`<form id="formulaire" novalidate><label class="champ">Objet<input name="nom" maxlength="80" autocomplete="off" value="${x.nom}" placeholder="Épuisette…"></label>
      <fieldset class="champ"><legend>Où en est-il ?</legend><div class="choix deux">${Object.entries(ETATS).filter(([v]) => id || ['prete', 'emprunte'].includes(v)).map(([v, t]) => html`<label><input type="radio" name="etat" value="${v}" ${x.etat === v ? 'checked' : ''}><span>${t}</span></label>`)}</div></fieldset>
      <div class="champ" id="avec"><label for="personne">Avec qui ?</label><div class="puces-choix">${noms.map((n) => html`<button type="button">${n}</button>`)}</div><input id="personne" name="personne" maxlength="80" autocomplete="off" value="${x.personne}" placeholder="Prénom (facultatif)">${x.depuis ? html`<p class="petit">Depuis le ${dateCourte(`${x.depuis}T12:00`)}</p>` : ''}</div>
      <label class="champ">Note<textarea name="note" rows="2" placeholder="Taille, magasin, prix…">${x.note}</textarea></label>
      ${id ? html`<button type="button" class="bouton danger" id="supprimer">Supprimer cet objet</button>` : ''}</form>`,
    apres(page, aller) {
      const f = page.querySelector('form'); let occupe = false;
      const etat = () => f.querySelector('[name=etat]:checked').value; const pret = () => ['prete', 'emprunte'].includes(etat());
      const voir = () => { page.querySelector('#avec').hidden = !pret(); page.querySelectorAll('#avec button').forEach((b) => b.setAttribute('aria-pressed', b.textContent === f.personne.value)); };
      voir(); f.addEventListener('input', voir);
      page.querySelector('#avec').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { f.personne.value = f.personne.value === b.textContent ? '' : b.textContent; voir(); } });
      f.addEventListener('submit', async (e) => {
        e.preventDefault(); if (occupe) return; const nom = f.nom.value.trim();
        if (!nom) { message('Donne un nom à l’objet.'); f.nom.focus(); return; }
        occupe = true;
        const y = { ...x, nom, etat: etat(), personne: pret() ? f.personne.value.trim() : '', depuis: pret() ? (x.etat === etat() && x.depuis) || jourLocal() : null, note: f.note.value.trim(), modifieLe: Date.now() };
        try { await ecrire([['mettre', 'materiel', y]]); message('C’est rangé.'); aller('#/boite'); } catch (err) { erreur(err); } finally { occupe = false; }
      });
      page.querySelector('#supprimer')?.addEventListener('click', async () => {
        if (!await confirmer('Supprimer cet objet ?', `« ${x.nom} » disparaîtra de ta boîte.`, 'Oui, supprimer')) return;
        await ecrire([['enlever', 'materiel', id]]); message('Objet supprimé.'); aller('#/boite');
      });
    },
  };
}

/* ---------- Musée ---------- */
// De la surface au fond
const NIVEAUX = ['ablette', 'truite', 'chevesne', 'rotengle', 'black-bass', 'gardon', 'perche', 'brochet', 'sandre', 'breme', 'silure', 'carpe', 'tanche', 'barbeau', 'poisson-chat', 'goujon'];
export async function musee() {
  const { prises } = await charger(); const vus = decouvertes(prises); const la = ESPECES.filter((e) => vus.has(e.id)); const reste = ESPECES.length - la.length;
  const premiere = (id) => prises.filter((p) => p.especeId === id).at(-1);
  const record = (id) => { const g = plusGros(prises.filter((p) => p.especeId === id)); return g ? (g.tailleCm ? `${fr(g.tailleCm)} cm` : poids(g.poidsG)) : ''; };
  const fete = enFete();
  return {
    onglet: 'poissons', titre: 'Mon musée', retour: '#/poissons', memoire: true,
    corps: html`<div class="aquarium">${fete ? brut(houx()) : ''}${brut('<div class="rayons" aria-hidden="true"></div>')}${brut(fond())}
        ${brut(Array.from({ length: 9 }, (_, i) => `<i class="bulle-eau" aria-hidden="true" style="--x:${(i * 41 + 12) % 94}%;--t:${6 + (i % 4) * 4}px;--duree:${5 + (i % 4)}s;--d:-${(i * 1.7).toFixed(1)}s"></i>`).join(''))}
        ${la.map((e, i) => { const k = scene(e.id).taille; return html`<div class="nageur" style="--l:${Math.round(31 * k)}%;--y:${(NIVEAUX.indexOf(e.id) / (NIVEAUX.length - 1)).toFixed(3)};--p:${((i * 0.37 + 0.2) % 1).toFixed(2)};--duree:${22 + ((i * 7) % 14)}s;--d:-${(i * 5.3 + 3).toFixed(1)}s"><button type="button" data-espece="${e.id}" aria-label="${e.nom}">${brut(poisson(e.id))}</button></div>`; })}
        ${la.length ? '' : html`<p class="vide">L’aquarium attend son premier poisson.</p>`}</div>
      ${bulle(!la.length ? 'Chaque espèce que tu attrapes viendra nager ici. En dessin, bien sûr !' : reste ? `${pluriel(la.length, 'espèce')} dans l’eau. Il reste ${pluriel(reste, 'place')} ! Touche un poisson pour le saluer.` : 'Aquarium complet ! Les 16 espèces nagent ensemble.')}
      ${la.length ? html`<h2>Les pensionnaires</h2><ul class="liste">${la.map((e) => html`<li><a class="ligne" href="#/poisson/${e.id}">${brut(poisson(e.id))}<span><b>${e.nom}</b><small>Arrivée le ${dateCourte(premiere(e.id).date)}</small>${record(e.id) ? html`<small>Record : ${record(e.id)}</small>` : ''}</span></a></li>`)}</ul>` : ''}`,
    apres(page, aller) {
      page.querySelector('.aquarium').addEventListener('click', async (e) => {
        const id = e.target.closest('[data-espece]')?.dataset.espece; if (!id) return;
        const esp = ESPECES.find((x) => x.id === id);
        const r = await fenetre({ titre: esp.nom, classe: 'fete', contenu: html`<div class="vitrine">${brut(poisson(id))}</div><p>Arrivée le ${dateCourte(premiere(id).date)}.${record(id) ? ` Ton record : ${record(id)}.` : ''}</p>`, boutons: [['fiche', 'Voir sa fiche', 'principal'], ['non', 'Retour à l’aquarium', '']] });
        if (r === 'fiche') location.hash = `#/poisson/${id}`;
      });
    },
  };
}

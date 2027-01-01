import { html, brut, bulle, message, confirmer } from './outils.js';
import { flotteur, icone } from './dessins.js';
import { dessinNoeud, dessinMontage, dessinGeste } from './dessins-aide.js';
import { medailleMenu, boite } from './dessins-coin.js';
import { COMPETENCES, lireCompetences, lireBoite } from './page-coin.js';
import { QUESTIONS, classer, eauFroide } from './conseils.js';
import { lire, ecrire, nouvelId } from './base.js';

const ORIGINE = ['Carte de pêche ou accord du propriétaire', 'Règles du lieu', 'Cannes', 'Pince', 'Épuisette', 'Mètre', 'Vêtements chauds', 'Thermos', 'Téléphone chargé'];
const listeOrigine = () => ORIGINE.map((texte, i) => ({ id: `origine-${i + 1}`, texte, coche: false }));
const lireListe = async () => (await lire('reglages', 'checklist'))?.lignes || listeOrigine();
const garderListe = (lignes) => ecrire([['mettre', 'reglages', { id: 'checklist', lignes }]]);

export async function aide() {
  const [l, faites, objets] = await Promise.all([lireListe(), lireCompetences(), lireBoite()]);
  const achats = objets.filter((x) => x.etat === 'achat').length;
  const entree = (h, dessin, titre, texte, c = '') => html`<a class="${c}" href="#/${h}">${brut(dessin)}<span><b>${titre}</b><small>${texte}</small></span></a>`;
  return {
    onglet: 'aide', titre: 'Coup de main', memoire: true,
    corps: html`<div class="menu">
      ${entree('mord-pas', flotteur(), 'Ça ne mord pas ?', '4 questions, 3 idées à essayer', 'vedette')}
      ${entree('checklist', dessinGeste('epuisette'), 'Préparer mes affaires', `${l.filter((x) => x.coche).length} sur ${l.length} dans le sac`)}
      ${entree('boite', boite(), 'Ma boîte à pêche', achats ? `${achats} à acheter` : 'Matériel, prêts et achats')}
      ${entree('competences', medailleMenu(), 'Mes compétences', `${faites.size} sur ${COMPETENCES.length} validées`)}
      ${entree('relacher', dessinGeste('relacher'), 'Décrocher et relâcher', 'Sans abîmer le poisson')}
      ${entree('noeuds', dessinNoeud.boucle(4), 'Trois nœuds faciles', 'Pas à pas')}
      ${entree('montages', dessinMontage('leurre'), 'Trois montages', 'Flotteur, plombée, leurre souple')}</div>`,
  };
}

const sommaire = (l) => html`<div class="sommaire">${l.map(([id, t]) => html`<button type="button" data-vers="${id}">${t}</button>`)}</div>`;
const brancherSommaire = (page) => page.querySelectorAll('[data-vers]').forEach((b) => b.addEventListener('click', () => {
  const doux = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  page.querySelector(`#${b.dataset.vers}`).scrollIntoView({ behavior: doux ? 'smooth' : 'auto' });
}));

const NOEUDS = [
  ['palomar', 'Le Palomar', 'Pour attacher un hameçon ou un leurre. Simple et très solide.', ['Plie le fil en deux sur 15 cm. Passe la boucle dans l’anneau.', 'Fais un nœud simple avec le fil doublé. Ne serre pas encore.', 'Ouvre la boucle et passe l’hameçon entier dedans.', 'Mouille le nœud, tire doucement, puis coupe le bout.']],
  ['cuillere', 'Le nœud de cuillère', 'Pour attacher un émerillon, un hameçon ou une cuillère.', ['Passe le fil dans l’anneau et garde 15 cm de libre.', 'Enroule le bout 5 fois autour du fil.', 'Repasse le bout dans la petite boucle, tout près de l’anneau.', 'Mouille, tire doucement sur le fil, puis coupe le bout en trop.']],
  ['boucle', 'La boucle double', 'Pour faire une boucle au bout du fil et y accrocher un bas de ligne.', ['Plie le bout du fil en deux.', 'Fais un nœud simple avec le fil doublé. Ne serre pas.', 'Repasse le bout une deuxième fois dans le nœud.', 'Mouille, puis tire des deux côtés pour serrer.']],
];
export async function noeuds() {
  return {
    onglet: 'aide', titre: 'Trois nœuds faciles', retour: '#/aide',
    corps: html`${bulle('Entraîne-toi à la maison avec une ficelle. Au bord de l’eau, mouille toujours le fil avant de serrer : à sec, il s’abîme.')}
      ${sommaire(NOEUDS.map(([id, t]) => [id, t]))}
      ${NOEUDS.map(([id, t, pour, etapes]) => html`<section class="carte" id="${id}"><h2>${t}</h2><p>${pour}</p><ol class="etapes">${etapes.map((x, i) => html`<li>${brut(dessinNoeud[id](i + 1))}<p>${x}</p></li>`)}</ol></section>`)}
      <section class="carte astuce"><h2>Le bon test</h2><p>Tire fort sur le nœud avant de pêcher, en tenant l’hameçon avec la pince. S’il glisse, recommence.</p></section>`,
    apres: brancherSommaire,
  };
}

const MONTAGES = [
  ['flotteur', 'Au flotteur', 'Le plus simple pour débuter. Idéal pour gardon, rotengle, tanche ou perche.',
    ['Le fil, qui vient de la canne', 'Le flotteur : il plonge quand un poisson mord', 'Des petits plombs pincés, les plus gros en haut', 'L’émerillon, qui évite que le fil vrille', 'Le bas de ligne, plus fin, avec l’hameçon et l’appât'],
    'Ajoute des petits plombs jusqu’à ce que seul le haut coloré du flotteur dépasse.'],
  ['plombee', 'Plombée au fond', 'Pour poser l’appât au fond. Idéal pour carpe, brème, tanche ou barbeau.',
    ['Le fil, qui vient de la canne', 'Un plomb percé, qui coulisse sur le fil', 'Une perle, qui protège le nœud', 'L’émerillon, qui arrête le plomb', 'Le bas de ligne, de 30 à 50 cm', 'L’hameçon et l’appât'],
    'Pose la canne sur un support, tends un peu le fil et surveille la pointe. Ne laisse jamais ta canne sans surveillance.'],
  ['leurre', 'Leurre souple', 'Pour chercher les carnassiers : perche, sandre, brochet ou black-bass.',
    ['Le fil, attaché à l’anneau', 'La tête plombée, dont le poids fait couler le leurre', 'Le corps, enfilé bien droit sur l’hameçon', 'La pointe, qui ressort sur le dos', 'La queue, qui vibre dans l’eau'],
    'S’il y a des brochets, ajoute un bas de ligne en acier : leurs dents coupent le nylon.'],
];
export async function montages() {
  return {
    onglet: 'aide', titre: 'Trois montages', retour: '#/aide',
    corps: html`${sommaire(MONTAGES.map(([id, t]) => [id, t]))}
      ${MONTAGES.map(([id, t, pour, legende, astuce]) => html`<section class="carte" id="${id}"><h2>${t}</h2><p>${pour}</p>${brut(dessinMontage(id))}<ol class="legende">${legende.map((x) => html`<li>${x}</li>`)}</ol><p><b>L’astuce :</b> ${astuce}</p></section>`)}
      <a class="bouton" href="#/noeuds">Voir les nœuds</a>`,
    apres: brancherSommaire,
  };
}

const GESTES = [
  ['mouiller', 'Mouille tes mains. Des mains sèches abîment la couche qui protège sa peau.'],
  ['epuisette', 'Garde-le dans l’eau, dans l’épuisette. Prépare la pince avant de le sortir.'],
  ['pince', 'Tiens l’hameçon avec la pince et recule-le par où il est entré.'],
  ['couper', 'L’hameçon est avalé profond ? Ne tire pas. Coupe le fil au plus près de la bouche.'],
  ['porter', 'Pour une photo, tiens-le à plat à deux mains, près du sol ou de l’eau, quelques secondes. Ne le tiens jamais par les ouïes.'],
  ['relacher', 'Soutiens-le dans l’eau, ventre en bas. Ouvre les mains quand il repart tout seul.'],
];
export async function relacher() {
  return {
    onglet: 'aide', titre: 'Décrocher et relâcher', retour: '#/aide',
    corps: html`${bulle('Vite, mouillé et en douceur : voilà le secret pour qu’il reparte en pleine forme.')}
      <section class="carte"><ol class="etapes">${GESTES.map(([d, t]) => html`<li>${brut(dessinGeste(d))}<p>${t}</p></li>`)}</ol></section>
      <section class="carte astuce"><h2>Quand il gèle</h2><p>Garde le poisson dans l’eau : l’air glacé peut abîmer ses yeux et ses branchies. Oublie la photo hors de l’eau.</p></section>
      <div class="alerte oui">${brut(icone('alerte'))}<div><strong>Tous les poissons ne se relâchent pas</strong><p>C’est le cas du poisson-chat. Regarde la fiche du poisson et la règle du lieu.</p></div></div>
      <section class="carte"><h2>Attention à toi</h2><p>Brochet et sandre ont des dents. Perche et poisson-chat ont des piquants. Si un hameçon est planté profondément dans ta peau, ne l’arrache pas : va voir un médecin.</p></section>`,
  };
}

// Les réponses sont dans l'adresse : le bouton « retour » du téléphone revient à la question d'avant
export async function mordPas(params) {
  const r = {};
  for (const q of QUESTIONS) { const v = params.get(q.id); if (q.choix.some(([c]) => c === v)) r[q.id] = v; else break; }
  const n = Object.keys(r).length;
  const lien = (o) => `#/mord-pas?${new URLSearchParams(o)}`;
  if (n < QUESTIONS.length) {
    const q = QUESTIONS[n];
    const avant = Object.fromEntries(Object.entries(r).slice(0, -1));
    return {
      onglet: 'aide', titre: 'Ça ne mord pas ?', retour: n ? lien(avant) : '#/aide',
      corps: html`<p class="petit">Question ${n + 1} sur ${QUESTIONS.length}</p>${bulle(html`<b>${q.titre}</b>`)}
        <div class="reponses">${q.choix.map(([v, t]) => html`<a class="bouton" href="${lien({ ...r, [q.id]: v })}">${t}</a>`)}</div>`,
    };
  }
  const mois = new Date().getMonth(); const froid = eauFroide(r, mois);
  const idees = classer(r, mois);
  const pages = Math.ceil(idees.length / 3);
  const p = Math.min(Math.max(parseInt(params.get('p'), 10) || 0, 0), pages - 1);
  // Toujours 3 idées, même sur le dernier groupe
  const trois = idees.slice(Math.min(p * 3, idees.length - 3)).slice(0, 3);
  return {
    onglet: 'aide', titre: 'Essaie ça !', retour: '#/aide',
    corps: html`${bulle(froid ? 'L’eau est froide, les poissons économisent leurs forces. Doucement, petit et près du fond !' : 'Une chose à la fois, une quinzaine de minutes chacune. Comme ça, tu sauras ce qui a marché.')}
      ${trois.map((i, k) => html`<section class="carte idee"><b>${k + 1}</b><div><h2>${i.titre}</h2><p>${i.texte}</p></div></section>`)}
      ${froid ? html`<div class="alerte">${brut(icone('alerte'))}<div><p>Ne marche jamais sur la glace. Fais une pause au chaud si tu trembles ou si tu ne sens plus tes doigts.</p></div></div>` : ''}
      <a class="bouton principal" href="${lien({ ...r, p: (p + 1) % pages })}">Voir 3 autres idées</a>
      <a class="bouton" href="#/mord-pas">Recommencer</a>`,
  };
}

let edition = false;
export async function checklist() {
  const lignes = await lireListe();
  const faites = lignes.filter((l) => l.coche).length;
  const mode = edition; edition = false;
  return {
    onglet: 'aide', titre: mode ? 'Modifier ma liste' : 'Mes affaires', retour: '#/aide',
    corps: mode ? html`<ul class="edition">${lignes.map((l) => html`<li><input data-id="${l.id}" value="${l.texte}" maxlength="120" autocomplete="off" aria-label="Nom de l’affaire"><button type="button" data-oter="${l.id}" aria-label="Enlever ${l.texte}">${brut(icone('poubelle'))}</button></li>`)}</ul>
        <form class="ajout"><input id="nouvelle" maxlength="120" autocomplete="off" aria-label="Ajouter une affaire" placeholder="Ajouter…"><button class="bouton">Ajouter</button></form>
        <div class="pile"><button type="button" class="bouton principal" id="fini">C’est fini</button><button type="button" class="bouton danger" id="origine">Remettre la liste d’origine</button></div>`
      : html`<div class="compteur"><strong id="compte">${faites} / ${lignes.length}</strong> dans le sac<div class="jauge" aria-hidden="true"><i style="width:${lignes.length ? (faites / lignes.length) * 100 : 0}%"></i></div></div>
        <div class="coches">${lignes.map((l) => html`<label><input type="checkbox" value="${l.id}" ${l.coche ? 'checked' : ''}><span>${l.texte}</span></label>`)}</div>
        <div class="pile"><button type="button" class="bouton" id="decocher">Tout décocher</button><button type="button" class="bouton" id="modifier">${brut(icone('crayon'))} Modifier la liste</button></div>`,
    apres(page, aller, recharger) {
      const editer = () => { edition = true; return recharger(); };
      // Les écritures passent l'une après l'autre, même si on touche vite
      let file = Promise.resolve();
      const garder = () => { file = file.catch(() => {}).then(() => garderListe(lignes)); return file.catch((e) => { console.error(e); message('Impossible d’enregistrer. Réessaie.'); }); };
      if (!mode) {
        page.querySelector('.coches').addEventListener('change', (e) => {
          lignes.find((l) => l.id === e.target.value).coche = e.target.checked;
          const f = lignes.filter((l) => l.coche).length;
          page.querySelector('#compte').textContent = `${f} / ${lignes.length}`;
          page.querySelector('.jauge i').style.width = `${(f / lignes.length) * 100}%`;
          if (f === lignes.length) message('Tout est prêt. Bonne pêche !');
          garder();
        });
        page.querySelector('#decocher').addEventListener('click', async () => { lignes.forEach((l) => { l.coche = false; }); await garder(); recharger(); });
        page.querySelector('#modifier').addEventListener('click', async () => { await editer(); scrollTo(0, 0); });
        return;
      }
      page.querySelector('.edition').addEventListener('change', (e) => {
        const l = lignes.find((x) => x.id === e.target.dataset.id); if (!l) return;
        if (e.target.value.trim()) { l.texte = e.target.value.trim(); garder(); } else e.target.value = l.texte;
      });
      page.querySelector('.edition').addEventListener('click', async (e) => {
        const b = e.target.closest('[data-oter]'); if (!b) return;
        lignes.splice(lignes.findIndex((l) => l.id === b.dataset.oter), 1); b.closest('li').remove(); await garder();
      });
      const nouvelle = page.querySelector('#nouvelle');
      const ajouter = async () => { const t = nouvelle.value.trim(); if (!t) return; nouvelle.value = ''; lignes.push({ id: nouvelId(), texte: t, coche: false }); await garder(); };
      page.querySelector('.ajout').addEventListener('submit', async (e) => { e.preventDefault(); if (!nouvelle.value.trim()) return; await ajouter(); await editer(); });
      page.querySelector('#fini').addEventListener('click', async () => { await ajouter(); await file; await recharger(); scrollTo(0, 0); });
      page.querySelector('#origine').addEventListener('click', async () => {
        if (!await confirmer('Remettre la liste d’origine ?', 'Tes ajouts et tes modifications seront effacés.', 'Oui, remettre')) return;
        await garderListe(listeOrigine()); await recharger(); scrollTo(0, 0);
      });
    },
  };
}

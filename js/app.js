// Démarrage et navigation entre les pages.
import { html, brut, libererPhotos, fenetre } from './outils.js';
import { icone } from './dessins.js';
import { lire } from './base.js';
import { enFete, reglerFetes, neige, guirlande, branche, paysage } from './fetes.js';
import { encyclopedie, fiche, modifierRegles, credits } from './page-poissons.js';
import { formulairePrise, detailPrise, brouillon } from './page-prise.js';
import { journal, detailSortie, formulaireSortie } from './page-journal.js';
import { aide, noeuds, montages, relacher, mordPas, checklist } from './page-aide.js';
import { pageStats, pageCoins, detailCoin, formulaireCoin, galerie } from './page-bonus.js';
import { modeGants, formulaireTouche } from './page-gants.js';
import { formulaireBilan, pageCompetences, pageBoite, formulaireMateriel, musee } from './page-coin.js';
import { pageTampons, pageDuel } from './page-jeu.js';
import { pageReglages } from './page-reglages.js';
import { pageMeteo, afficherAlerte } from './page-meteo.js';
import { synchroniser } from './meteo.js';
import { partagerPrise, partagerSortie } from './page-partage.js';
import { pageCalendrier } from './page-calendrier.js';
import { pageOuAller, pagePostes } from './page-ou-aller.js';

const ONGLETS = [['poissons', 'Poissons'], ['journal', 'Journal'], ['aide', 'Aide'], ['reglages', 'Réglages']];
const ROUTES = [
  [/^poissons$/, () => encyclopedie()],
  [/^poisson\/([\w-]+)$/, (i) => fiche(i)],
  [/^credits$/, () => credits()],
  [/^regles\/([\w-]+)$/, (i) => modifierRegles(i)],
  [/^nouvelle-prise$/, (_, q) => formulairePrise(null, q)],
  [/^prise\/([\w-]+)$/, (i) => detailPrise(i)],
  [/^prise\/([\w-]+)\/modifier$/, (i, q) => formulairePrise(i, q)],
  [/^gants$/, (_, q) => modeGants(q)],
  [/^nouvelle-touche$/, (_, q) => formulaireTouche(null, q)],
  [/^touche\/([\w-]+)$/, (i, q) => formulaireTouche(i, q)],
  [/^journal$/, () => journal()],
  [/^nouvelle-sortie$/, () => formulaireSortie(null)],
  [/^sortie\/([\w-]+)$/, (i) => detailSortie(i)],
  [/^sortie\/([\w-]+)\/modifier$/, (i) => formulaireSortie(i)],
  [/^sortie\/([\w-]+)\/bilan$/, (i) => formulaireBilan(i)],
  [/^competences$/, () => pageCompetences()],
  [/^boite$/, () => pageBoite()],
  [/^nouveau-materiel$/, () => formulaireMateriel(null)],
  [/^materiel\/([\w-]+)$/, (i) => formulaireMateriel(i)],
  [/^musee$/, () => musee()],
  [/^aide$/, () => aide()],
  [/^noeuds$/, () => noeuds()],
  [/^montages$/, () => montages()],
  [/^relacher$/, () => relacher()],
  [/^mord-pas$/, (_, q) => mordPas(q)],
  [/^checklist$/, () => checklist()],
  [/^stats$/, (_, q) => pageStats(q)],
  [/^coins$/, () => pageCoins()],
  [/^nouveau-coin$/, (_, q) => formulaireCoin(null, q)],
  [/^coin\/([\w-]+)$/, (i) => detailCoin(i)],
  [/^coin\/([\w-]+)\/modifier$/, (i, q) => formulaireCoin(i, q)],
  [/^photos$/, () => galerie()],
  [/^tampons$/, () => pageTampons()],
  [/^duel\/([\w-]+)$/, (i) => pageDuel(i)],
  [/^meteo\/(sortie|prise|touche)\/([\w-]+)$/, (g, q, i) => pageMeteo(g, i)],
  [/^ou-aller$/, (_, q) => pageOuAller(q)],
  [/^postes\/([\w-]+)$/, (i, q) => pagePostes(i, q)],
  [/^partager\/prise\/([\w-]+)$/, (i) => partagerPrise(i)],
  [/^partager\/sortie\/([\w-]+)$/, (i) => partagerSortie(i)],
  [/^calendrier$/, () => pageCalendrier()],
  [/^reglages$/, () => pageReglages()],
];
const page = document.getElementById('page');
const barre = document.getElementById('barre');
const positions = new Map();
let figee = false; let attenteMeteo; let actuelle = null; let tour = 0;

// Remplace la page en cours, pour que « retour » ne ramène pas à un formulaire déjà enregistré
const aller = (h) => (location.hash === h ? afficher() : location.replace(h));

async function afficher() {
  const moi = ++tour;
  const chemin = location.hash.replace(/^#\/?/, '') || 'poissons';
  const [route, requete] = chemin.split('?');
  if (actuelle?.memoire && actuelle.route !== route) positions.set(actuelle.route, actuelle.defilement);
  let vue = null;
  try {
    for (const [r, f] of ROUTES) { const m = route.match(r); if (m) { vue = await f(m[1], new URLSearchParams(requete), m[2]); break; } }
  } catch (e) {
    console.error(e);
    vue = { onglet: null, titre: 'Oups', corps: html`<div class="carte"><p>Le carnet n’a pas pu s’ouvrir. Tes données ne sont pas effacées. Ferme l’application et rouvre-la.</p><p>Si tu es en navigation privée, ouvre une fenêtre normale.</p></div>` };
  }
  if (moi !== tour) return;
  if (!vue) { location.replace('#/poissons'); return; }
  const memePage = actuelle?.route === route && actuelle.requete === requete;
  page.innerHTML = html`<h1 tabindex="-1">${vue.titre}</h1>${vue.corps}`;
  page.className = memePage ? '' : 'entree';
  document.title = `${vue.titre} · Carnet de Pêche`;
  document.body.classList.toggle('gants', !!vue.plein);
  barre.innerHTML = vue.plein ? '' : vue.formulaire
    ? html`<div class="actions"><button type="button" class="bouton" id="annuler">Annuler</button><button type="submit" form="formulaire" class="bouton prise" id="valider">Enregistrer</button></div>`
    : html`<div class="actions">${vue.retour ? html`<a class="bouton rond" href="${vue.retour}" aria-label="Retour">${brut(icone('retour'))}</a>` : ''}
        <a class="bouton prise" href="#/nouvelle-prise${vue.sortie ? `?sortie=${vue.sortie}` : ''}">${brut(icone('hamecon'))} J’ai une prise !</a>
        ${vue.retour ? '' : html`<a class="bouton rond gants-lien" href="#/gants" aria-label="Mode gants">${brut(icone('gants'))}<small aria-hidden="true">Gants</small></a>`}</div>
      <nav aria-label="Onglets du carnet">${ONGLETS.map(([id, nom]) => html`<a href="#/${id}" class="${id}" ${vue.onglet === id ? 'aria-current="page"' : ''}>${brut(icone(id))}<span>${nom}</span></a>`)}</nav>`;
  barre.querySelector('#annuler')?.addEventListener('click', () => { vue.annuler?.(); aller(vue.retour); });
  vue.apres?.(page, aller, afficher);
  libererPhotos(page);
  figee = !!(vue.formulaire || vue.plein);
  afficherAlerte().catch((e) => console.error(e));
  clearTimeout(attenteMeteo); attenteMeteo = setTimeout(synchroniser, 250); // après l'affichage, sans jamais le retarder
  actuelle = { route, requete, memoire: vue.memoire, defilement: 0 };
  if (!memePage) {
    scrollTo(0, vue.memoire ? positions.get(route) || 0 : 0);
    page.querySelector('h1').focus({ preventScroll: true });
  }
}
addEventListener('scroll', () => { if (actuelle) actuelle.defilement = scrollY; }, { passive: true });
addEventListener('hashchange', () => { document.querySelectorAll('dialog[open]').forEach((d) => d.close()); afficher(); });

// Météo : reçue en arrière-plan. On ne redessine jamais une page où l'on est en train d'écrire.
document.addEventListener('meteo', () => { if (figee || document.querySelector('dialog[open]')) afficherAlerte().catch((e) => console.error(e)); else if (/^(journal|sortie|prise|stats)/.test(actuelle?.route)) afficher(); else afficherAlerte().catch((e) => console.error(e)); });
addEventListener('online', () => synchroniser({ insister: true }));
const surveiller = () => { if (!document.hidden) { synchroniser(); afficherAlerte().catch((e) => console.error(e)); } };
document.addEventListener('visibilitychange', surveiller); setInterval(surveiller, 10 * 60000);

// Pose ou retire le décor de fin d'année
let decor = null;
function decorer() {
  const f = enFete(); if (f === decor) return false;
  decor = f;
  document.body.classList.toggle('noel', f);
  for (const [id, dessin] of Object.entries({ neige, guirlande, branche, paysage })) document.getElementById(id).innerHTML = f ? dessin() : '';
  return true;
}
document.addEventListener('decor', () => { if (decorer()) afficher(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) decorer(); });

async function demarrer() {
  const choix = await lire('reglages', 'fetes').catch(() => null);
  if (choix) reglerFetes(choix.visible);
  decorer();
  const enCours = brouillon.lire();
  await afficher();
  if (enCours && !location.hash.startsWith('#/nouvelle-prise')) {
    const r = await fenetre({ titre: 'Tu avais une prise en cours', contenu: html`<p>Veux-tu la terminer ? Seule la photo est à reprendre.</p>`, boutons: [['oui', 'Oui, terminer', 'principal'], ['non', 'Non, l’oublier', '']] });
    if (r === 'oui') location.hash = '#/nouvelle-prise?reprise=1'; else if (r === 'non') brouillon.jeter();
  } else if (enCours && !location.hash.includes('reprise')) location.replace('#/nouvelle-prise?reprise=1');
}
demarrer();

// Fonctionnement hors ligne et mises à jour
if ('serviceWorker' in navigator) {
  let demande = false;
  const proposer = (sw) => {
    const z = document.getElementById('mise-a-jour');
    z.hidden = false;
    z.querySelector('button').onclick = () => { demande = true; sw.postMessage('installer'); };
  };
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (demande) location.reload(); });
  navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).then((r) => {
    if (r.waiting && navigator.serviceWorker.controller) proposer(r.waiting);
    r.addEventListener('updatefound', () => {
      const sw = r.installing;
      sw.addEventListener('statechange', () => { if (sw.state === 'installed' && r.active) proposer(sw); });
    });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) r.update().catch(() => {}); });
  }).catch((e) => console.error('Hors ligne indisponible', e));
}

// Icônes et petits dessins de l'application (originaux). Les poissons sont des planches anciennes : voir planches.js.
import { planche } from './planches.js';

const INCONNUE = (titre) => `<svg class="planche inconnue" viewBox="0 0 200 92" ${titre ? `role="img" aria-label="${titre}"` : 'aria-hidden="true"'}><path d="M14 48Q52 8 112 20Q142 27 160 42L188 20Q181 46 189 74L160 54Q138 72 106 76Q50 82 14 48Z" fill="none" stroke="#4a3626" stroke-width="2.6" stroke-dasharray="7 6" stroke-linejoin="round"/><text x="94" y="65" text-anchor="middle" font-family="Garamond,serif" font-weight="600" font-size="52" fill="#2a190f">?</text></svg>`;
export const poisson = (id, { titre = '' } = {}) => id === 'inconnue' ? INCONNUE(titre) : planche(id, { titre });

// Flotteur, façon gravure
export const flotteur = () => `<svg class="schema" viewBox="0 0 96 96" aria-hidden="true"><g fill="none" stroke="#2a190f" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M48 4V24M48 74V82"/><path d="M34 50Q34 24 48 24T62 50Z" fill="#a5402a"/><path d="M34 50Q36 74 48 74T62 50Z" fill="#fffcf2"/><path d="M56 32Q59 40 59 48M53 30Q56 40 56 48M57 54Q55 64 51 70M53 54Q52 64 49 71" stroke-width="1.3"/><path d="M6 58q7-5 14 0t14 0M62 58q7-5 14 0t14 0M14 70q7-5 14 0M66 70q7-5 14 0M30 84q6-4 12 0t12 0 12 0" stroke="#1d506c"/></g></svg>`;

const ICONES = {
  poissons: '<path d="M3 12q5-6 10-6 4 0 5 6-1 6-5 6-5 0-10-6zM17 12l5-4v8z"/><circle cx="8" cy="11" r="1.2" fill="currentColor" stroke="none"/>',
  journal: '<rect x="5" y="3" width="15" height="18" rx="3"/><path d="M9 3v18M3 7h4M3 12h4M3 17h4M12.5 8h4M12.5 12h4"/>',
  reglages: '<path d="M4 7h9M18 7h2M4 17h2M11 17h9"/><circle cx="15.5" cy="7" r="2.5"/><circle cx="8.5" cy="17" r="2.5"/>',
  hamecon: '<circle cx="15" cy="4" r="2"/><path d="M15 6v9a5 5 0 0 1-10 0v-3l3 3"/>',
  aide: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.6 2.6 0 1 1 3.8 2.3c-.9.5-1.3 1-1.3 2M12 17v.1"/>',
  fermer: '<path d="M5 5l14 14M19 5L5 19"/>',
  gants: '<path d="M8 17v-3.5L4.7 11a1.9 1.9 0 012.5-2.8L8 8.8V7a4.5 4.5 0 019 0v10z"/><path d="M7 17h11v4H7z"/>',
  touche: '<path d="M12 2.5v3M8.5 5.5h7V10a3.5 3.5 0 01-7 0zM8.5 8.5h7"/><path d="M2.5 16.5q3.2-3 6.4 0t6.4 0 6.2 0M6 21q3-2.5 6 0t6 0"/>',
  rate: '<path d="M12.5 2.5V14a4 4 0 01-8 0v-2.5l3 2"/><path d="M15 14.5l6 6M21 14.5l-6 6"/>',
  stats: '<path d="M4 20h16M7 16v-4M12 16V5M17 16V9"/>',
  poubelle: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  retour: '<path d="M14 5l-7 7 7 7"/>',
  lieu: '<path d="M12 21s7-6.5 7-12a7 7 0 0 0-14 0c0 5.5 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/>',
  gens: '<circle cx="9" cy="8" r="3.5"/><path d="M3 20c0-4 2.5-6 6-6s6 2 6 6M16 5a3.3 3.3 0 0 1 0 6.5M18 14.5c2 .8 3 2.7 3 5.5"/>',
  meteo: '<circle cx="8" cy="8" r="3"/><path d="M8 2v1M2 8h1M3.8 3.8l.7.7M12.2 3.8l-.7.7M8 19h9a4 4 0 0 0 .5-8 5.5 5.5 0 0 0-10.3 1.5A3.3 3.3 0 0 0 8 19z"/>',
  soleil: '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.7M12 18.8v2.7M2.5 12h2.7M18.8 12h2.7M5.3 5.3l1.9 1.9M16.8 16.8l1.9 1.9M18.7 5.3l-1.9 1.9M7.2 16.8l-1.9 1.9"/>',
  lune: '<path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z"/><path d="M16 4v3M14.5 5.5h3"/>',
  nuage: '<path d="M6.5 18.5h10.5a4 4 0 0 0 .5-8 6 6 0 0 0-11.3 1.3 3.4 3.4 0 0 0 .3 6.7z"/>',
  brouillard: '<path d="M6.8 12h10a3.5 3.5 0 0 0 .4-7 5.3 5.3 0 0 0-10 1.2A3 3 0 0 0 6.8 12zM3 16h13M19 16h2M6 20h15"/>',
  pluie: '<path d="M6.8 13.5h10a3.6 3.6 0 0 0 .4-7.2A5.5 5.5 0 0 0 6.9 7.5a3 3 0 0 0-.1 6zM8 17l-1 3M12.5 17l-1 3M17 17l-1 3"/>',
  neige: '<path d="M6.8 13h10a3.6 3.6 0 0 0 .4-7.2A5.5 5.5 0 0 0 6.9 7a3 3 0 0 0-.1 6zM7.5 17v.1M12 17v.1M16.5 17v.1M9.7 20.5v.1M14.2 20.5v.1"/>',
  orage: '<path d="M6.8 13h10a3.6 3.6 0 0 0 .4-7.2A5.5 5.5 0 0 0 6.9 7a3 3 0 0 0-.1 6zM13 12l-3 5h4l-3 5"/>',
  vent: '<path d="M3 9h11a2.7 2.7 0 1 0-2.7-2.7M3 13h15.5a2.8 2.8 0 1 1-2.8 2.8M3 17h8a2.2 2.2 0 1 1-2.2 2.2"/>',
  thermo: '<path d="M14 14V5a2 2 0 0 0-4 0v9a4 4 0 1 0 4 0zM12 9v8"/>',
  goutte: '<path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z"/>',
  attention: '<path d="M12 3.5L21.5 20h-19z"/><path d="M12 10v4.5M12 17.3v.1"/>',
  partager: '<path d="M12 15V3.5M7.5 7.5L12 3l4.5 4.5"/><path d="M7 11H5v9.5h14V11h-2"/>',
  calendrier: '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 2.5v4M16 2.5v4M8 14h.1M12 14h.1M16 14h.1M8 17h.1M12 17h.1"/>',
  'etat-ouvert': '<path d="M4.5 12.5l5 5L19.5 7"/>', 'etat-libre': '<path d="M4.5 12.5l5 5L19.5 7"/>', 'etat-ferme': '<path d="M6 6l12 12M18 6L6 18"/>', 'etat-limite': '<path d="M12 4v10M12 19v.1"/>',
  'etat-lieu': '<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><path d="M12 10h.1"/>',
  'etat-verifier': '<path d="M8.5 8.5a3.6 3.6 0 1 1 5.2 3.2c-1.2.7-1.7 1.4-1.7 2.8M12 19v.1"/>', 'etat-absent': '<path d="M5 12h14"/>',
  boussole: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
  pression: '<circle cx="12" cy="13" r="8.5"/><path d="M12 13l3.5-4M7 13h.1M17 13h.1M12 8v.1M9 20h6"/>',
  monte: '<path d="M4 18L18 6M10 6h8v8"/>', stable: '<path d="M3 12h17M14 6l6 6-6 6"/>', baisse: '<path d="M4 6l14 12M10 18h8v-8"/>',
  lever: '<path d="M3 19h18M6.5 15.5a5.5 5.5 0 0 1 11 0M12 7V2.5M9.5 5L12 2.5 14.5 5"/>',
  coucher: '<path d="M3 19h18M6.5 15.5a5.5 5.5 0 0 1 11 0M12 2.5V7M9.5 4.5L12 7l2.5-2.5"/>',
  sablier: '<path d="M6 3h12M6 21h12M8 3c0 5 8 5 8 9s-8 4-8 9M16 3c0 5-8 5-8 9s8 4 8 9"/>',
  crayon: '<path d="M4 20l1-4L16 5l3 3L8 19z"/>',
  photo: '<rect x="3" y="7" width="18" height="13" rx="3"/><path d="M8 7l1.5-3h5L16 7"/><circle cx="12" cy="13.5" r="3.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  alerte: '<path d="M12 4l9 16H3z"/><path d="M12 10v4M12 17v.1"/>',
  etoile: '<path d="M12 3l2.7 5.7 6.3.8-4.6 4.3 1.2 6.2L12 17l-5.6 3 1.2-6.2L3 9.5l6.3-.8z"/>',
};
export const icone = (nom) => `<svg class="icone" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONES[nom] || ''}</svg>`;

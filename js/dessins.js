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
  gants: '<path d="M8 17v-3.5L4.7 11a1.9 1.9 0 012.5-2.800L8 8.800V7a4.5 4.5 0 019 0v10z"/><path d="M7 17h11v4H7z"/>',
  touche: '<path d="M12 2.500v3M8.5 5.500h7V10a3.5 3.5 0 01-7 0zM8.5 8.500h7"/><path d="M2.5 16.500q3.2-3 6.4 0t6.4 0 6.2 0M6 21q3-2.5 6 0t6 0"/>',
  rate: '<path d="M12.5 2.500V14a4 4 0 01-8 0v-2.500l3 2"/><path d="M15 14.500l6 6M21 14.500l-6 6"/>',
  stats: '<path d="M4 20h16M7 16v-4M12 16V5M17 16V9"/>',
  poubelle: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  retour: '<path d="M14 5l-7 7 7 7"/>',
  lieu: '<path d="M12 21s7-6.5 7-12a7 7 0 0 0-14 0c0 5.5 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/>',
  gens: '<circle cx="9" cy="8" r="3.5"/><path d="M3 20c0-4 2.5-6 6-6s6 2 6 6M16 5a3.3 3.3 0 0 1 0 6.500M18 14.500c2 .8 3 2.7 3 5.5"/>',
  meteo: '<circle cx="8" cy="8" r="3"/><path d="M8 2v1M2 8h1M3.8 3.8l.7.7M12.2 3.8l-.7.7M8 19h9a4 4 0 0 0 .5-8 5.5 5.5 0 0 0-10.3 1.500A3.3 3.3 0 0 0 8 19z"/>',
  crayon: '<path d="M4 20l1-4L16 5l3 3L8 19z"/>',
  photo: '<rect x="3" y="7" width="18" height="13" rx="3"/><path d="M8 7l1.5-3h5L16 7"/><circle cx="12" cy="13.5" r="3.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  alerte: '<path d="M12 4l9 16H3z"/><path d="M12 10v4M12 17v.1"/>',
  etoile: '<path d="M12 3l2.7 5.7 6.3.8-4.6 4.3 1.2 6.200L12 17l-5.6 3 1.2-6.200L3 9.500l6.3-.8z"/>',
};
export const icone = (nom) => `<svg class="icone" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONES[nom] || ''}</svg>`;

// Tampons encreurs et couronne. Dessins originaux.
const ENCRES = { premiere: '#12697a', relache: '#2f7d4f', bredouille: '#7a5a22', hiver: '#2c6fa8', especes: '#a8352a', dix: '#7b3f8c', record: '#a65f00', fete: '#1f6e46' };
const mini = (x, y, k, a = 0) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})"><path d="M-20 0Q-8 -14 10 0L22 -10V10L10 0Q-8 14 -20 0Z"/><circle cx="-10" cy="-2" r="2.4" fill="#fff9e6" stroke="none"/></g>`;
const chiffre = (t, y = 62) => `<text x="60" y="${y}" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="42" stroke="none">${t}</text>`;
const MOTIFS = {
  fete: '<path d="M60 28L72 46H67L79 62H73L86 80H34L47 62H41L53 46H48Z" stroke-linejoin="round"/><path d="M60 82V91" fill="none"/><g fill="#fff9e6" stroke="none"><circle cx="60" cy="46" r="3.4"/><circle cx="53" cy="60" r="3.4"/><circle cx="67" cy="62" r="3.4"/><circle cx="49" cy="74" r="3.4"/><circle cx="63" cy="75" r="3.4"/></g>',
  premiere: mini(56, 66, 1.25) + '<path d="M36 62Q24 48 34 28" fill="none"/><path d="M80 34l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" stroke="none"/>',
  relache: mini(60, 44, 1.1, -8) + '<path d="M26 68q8.5-8 17 0t17 0 17 0 17 0M34 82q8.5-8 17 0t17 0 17 0" fill="none"/>',
  bredouille: '<path d="M46 28H68V60Q84 62 90 74V84H46Z" stroke-linejoin="round"/><path d="M46 40H68" stroke="#fff9e6"/><path d="M32 40v8M27 52v8M80 32v8" fill="none"/>',
  hiver: '<path d="M60 28V92M32 44L88 76M88 44L32 76M52 34l8 8 8-8M52 86l8-8 8 8M34 55l11-3-3-11M86 65l-11 3 3 11M78 41l-3 11 11 3M42 79l3-11-11-3" fill="none" stroke-linejoin="round"/>',
  especes: chiffre(5) + mini(40, 80, 0.7) + mini(80, 80, 0.7),
  dix: chiffre(10) + '<path d="M34 78H86" fill="none"/>' + mini(60, 88, 0.6),
  record: '<path d="M34 46L46 58L60 36L74 58L86 46L82 74H38Z" stroke-linejoin="round"/><path d="M38 84H82" fill="none"/>',
};
export function tampon(id, gagne) {
  const c = gagne ? ENCRES[id] : '#a2947a';
  const bord = Array.from({ length: 24 }, (_, i) => { const a = (i * Math.PI) / 12; return `<circle cx="${(60 + 54 * Math.cos(a)).toFixed(1)}" cy="${(60 + 54 * Math.sin(a)).toFixed(1)}" r="5"/>`; }).join('');
  return `<svg class="tampon ${gagne ? 'gagne' : ''}" viewBox="0 0 120 120" aria-hidden="true">${gagne
    ? `<g fill="${c}">${bord}<circle cx="60" cy="60" r="54"/></g><circle cx="60" cy="60" r="47" fill="#fff9e6"/><circle cx="60" cy="60" r="42" fill="none" stroke="${c}" stroke-width="2.5" stroke-dasharray="1 6" stroke-linecap="round"/><g fill="${c}" stroke="${c}" stroke-width="4.5" stroke-linecap="round">${MOTIFS[id]}</g>`
    : `<circle cx="60" cy="60" r="52" fill="#f3ead0" stroke="${c}" stroke-width="4" stroke-dasharray="9 8" stroke-linecap="round"/><g fill="${c}" stroke="${c}" stroke-width="4.5" stroke-linecap="round" opacity=".45">${MOTIFS[id]}</g>`}</svg>`;
}
export const couronne = () => '<svg class="couronne" viewBox="0 0 40 30" aria-hidden="true"><path d="M4 8l8 7 8-12 8 12 8-7-4 18H8z" fill="#ffd666" stroke="#3b2a20" stroke-width="3" stroke-linejoin="round"/></svg>';

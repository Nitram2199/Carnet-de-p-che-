// Coupe d'un bord de l'eau, avec les postes numérotés. Dessin original.
const T = 'stroke="#2a190f" stroke-linejoin="round" stroke-linecap="round"';
// Où poser chaque numéro sur la coupe
const PLACES = { roseaux: [46, 92], calme: [92, 84], nenuphars: [136, 84], surface: [212, 80], arbre: [88, 134], herbier: [150, 146], cassure: [184, 176], fosse: [238, 218], fond: [286, 222], ponton: [338, 132], gravier: [374, 126] };
const plantes = (x, y, h, n, pas) => Array.from({ length: n }, (_, i) => `M${x + i * pas} ${y}q${i % 2 ? 4 : -4} ${-h / 2} ${i % 2 ? -1 : 2} ${-h + (i % 3) * 5}`).join('');
export function schemaPostes(postes) {
  return `<svg class="schema-postes" viewBox="0 0 400 262" role="img" aria-label="Coupe d’un bord de l’eau avec les postes numérotés">
<rect width="400" height="262" fill="#f6efdc"/>
<path d="M30 66H400V262H0V96Q20 90 30 66Z" fill="#c9dbdb"/><path d="M150 130Q190 190 220 226H320Q340 170 400 138V262H150Z" fill="#9dbcc0" opacity=".7"/>
<path d="M0 60Q24 62 34 82Q60 128 104 150T160 164Q184 176 204 218Q214 238 246 238H300Q318 236 328 200Q342 160 400 142V262H0Z" fill="#d9c79c" ${T} stroke-width="2"/>
<path d="M14 120h22M40 160h34M16 200h40M90 190h44M120 226h50M230 250h60M340 220h36M350 184h30" stroke="#8d7448" stroke-width="1.3"/>
<path d="M36 66H400" ${T} stroke-width="1.6"/><path d="M178 72h22M232 72h28M280 71h16" stroke="#1d506c" stroke-width="1.3"/>
<path d="${plantes(34, 90, 62, 6, 5)}" fill="none" stroke="#3b4f22" stroke-width="2.6" stroke-linecap="round"/><path d="M38 32v12M49 30v12M58 34v11" stroke="#6a4522" stroke-width="5" stroke-linecap="round"/>
<path d="M20 74Q70 96 126 128M62 92l10-16M80 102l24-6M96 110l-4 18M108 118l18-8" fill="none" stroke="#2a190f" stroke-width="9" stroke-linecap="round"/><path d="M20 74Q70 96 126 128M62 92l10-16M80 102l24-6M96 110l-4 18M108 118l18-8" fill="none" stroke="#8a6440" stroke-width="5.5" stroke-linecap="round"/>
<path d="M118 66q12-7 24 0zM146 66q10-6 20 0z" fill="#6c7a45" ${T} stroke-width="1.5"/><path d="M130 66Q126 110 120 152M156 66Q158 110 150 160" fill="none" stroke="#3b4f22" stroke-width="1.5"/>
<path d="${plantes(134, 161, 34, 8, 5)}" fill="none" stroke="#3b4f22" stroke-width="2.4" stroke-linecap="round"/>
<path d="M312 50H366V58H312Z" fill="#a67c50" ${T} stroke-width="1.8"/><path d="M322 58V212M354 58V160" stroke="#2a190f" stroke-width="7"/><path d="M322 58V210M354 58V159" stroke="#8a6440" stroke-width="4"/>
<g fill="#b4ae9c" ${T} stroke-width="1.3"><ellipse cx="364" cy="152" rx="7" ry="4"/><ellipse cx="379" cy="147" rx="6" ry="4"/><ellipse cx="392" cy="143" rx="6" ry="4"/><ellipse cx="372" cy="158" rx="5" ry="3"/></g><path d="M368 92h22l-6-5M390 92l-6 5M366 104h18l-5-4M384 104l-5 4" fill="none" stroke="#1d506c" stroke-width="1.8"/>
${postes.map((p, i) => { const [x, y] = PLACES[p]; return `<g><circle cx="${x}" cy="${y}" r="14.5" fill="#8a2b1c" stroke="#fffdf4" stroke-width="2.5"/><text x="${x}" y="${y + 6.5}" text-anchor="middle" font-family="Source Sans, sans-serif" font-weight="700" font-size="19" fill="#fffdf4">${i + 1}</text></g>`; }).join('')}</svg>`;
}

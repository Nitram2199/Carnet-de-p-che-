// Outils communs aux tests : petit serveur, téléphone simulé, captures.
import { createRequire } from 'module';
import { createServer } from 'http';
import { readFile, readdir, mkdtemp, writeFile } from 'fs/promises';
import { tmpdir } from 'os';
import assert from 'assert/strict';
let chromium; try { ({ chromium } = createRequire('/')('playwright')); } catch { ({ chromium } = createRequire(import.meta.url)('playwright')); }
export const racine = new URL('..', import.meta.url).pathname;
export const partie = process.argv[2]; export const captures = process.argv[3];
const types = { html: 'text/html', js: 'text/javascript', css: 'text/css', png: 'image/png', webp: 'image/webp', woff2: 'font/woff2', webmanifest: 'application/manifest+json' };
export const site = { versionSW: null, dossier: racine }; // modifiables pour simuler une mise à jour
export const serveur = createServer(async (q, r) => {
  let f = new URL(q.url, 'http://x').pathname.replace('/carnet/', '') || 'index.html';
  try { let d = await readFile(site.dossier + f); if (f === 'sw.js' && site.versionSW) d = String(d).replace(/VERSION = '[^']+'/, `VERSION = '${site.versionSW}'`); r.writeHead(200, { 'content-type': types[f.split('.').pop()] || 'text/plain' }); r.end(d); } catch { r.writeHead(404); r.end(); }
});
export const ecouter = (p) => new Promise((ok) => serveur.listen(p, ok));
await ecouter(0); export const port = serveur.address().port; export const URL0 = `http://localhost:${port}/carnet/`;
export const erreurs = [];
export const ouvrir = async (dossier, largeur = 390, hauteur = 844) => {
  const c = await chromium.launchPersistentContext(dossier, { viewport: { width: largeur, height: hauteur }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, locale: 'fr-FR', timezoneId: 'Europe/Paris', acceptDownloads: true });
  await c.clock.setFixedTime(new Date('2026-12-30T10:15:00+01:00'));
  const p = c.pages()[0]; p.setDefaultTimeout(6000);
  p.on('pageerror', (e) => erreurs.push(e.message)); p.on('console', (m) => m.type() === 'error' && erreurs.push(m.text()));
  await p.goto(URL0); await p.waitForSelector('h1'); return [c, p];
};
export const photo = async (p, n, full = false) => {
  await p.waitForTimeout(450);
  const debord = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); assert.ok(debord <= 0, `débordement ${n} : ${debord}`);
  if (captures) await p.screenshot({ path: `${captures}/${n}.png`, fullPage: full });
};
export const bouton = (p, t) => p.getByRole('button', { name: t });
export const ok = (t) => console.log('✓', t);

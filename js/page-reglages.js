import { html, bulle, pluriel, dateCourte, message, fenetre } from './outils.js';
import { cles, lire, toutLire, ecrire } from './base.js';
import { enFete, fetesVisibles, reglerFetes } from './fetes.js';
import { creerSauvegarde, remettreFichier, lireSauvegarde, fusionner } from './sauvegarde.js';

export async function pageReglages() {
  const [nbT, nbP, nbS, nbF, derniere] = [(await cles('touches')).length, (await cles('prises')).length, (await cles('sorties')).length, (await cles('photos')).length, await lire('reglages', 'sauvegarde')];
  const aGps = (await toutLire('lieux')).some((c) => c.gps) || (await toutLire('meteo')).some((m) => m.lieu && m.lieu.source !== 'commune');
  const pret = !!navigator.serviceWorker?.controller;
  const version = pret ? (await caches.keys()).find((c) => c.startsWith('carnet-de-peche-'))?.replace('carnet-de-peche-', '') : null;
  return {
    onglet: 'reglages', titre: 'Mes réglages',
    corps: html`${bulle('Ton carnet vit seulement dans ce téléphone. Fais une sauvegarde de temps en temps, surtout après une belle sortie !')}
      <section class="carte"><h2>Sauvegarder</h2>
        <p>${pluriel(nbP, 'prise')}, ${pluriel(nbS, 'sortie')}, ${pluriel(nbF, 'photo')}${nbT ? `, ${pluriel(nbT, 'touche ou raté', 'touches et ratés')}` : ''}.<br>Dernière sauvegarde : <b>${derniere ? dateCourte(derniere.quand) : 'jamais'}</b></p>
        ${aGps ? html`<label class="case"><input type="checkbox" id="avec-gps"><span>Inclure les positions GPS de mes coins et de mes sorties<small>À cocher pour toi seul, pas pour un fichier à partager.</small></span></label>` : ''}
        <button class="bouton principal" id="exporter">Créer une sauvegarde</button></section>
      <section class="carte"><h2>Restaurer</h2>
        <p>Choisis un fichier de sauvegarde. Il s’ajoute à ton carnet : rien n’est effacé.</p>
        <label class="bouton">Choisir un fichier<input type="file" id="importer" accept=".json,application/json"></label></section>
      <section class="carte"><h2>Décor de fêtes</h2>
        <label class="case"><input type="checkbox" id="fetes" ${fetesVisibles() ? 'checked' : ''}><span>Afficher le décor de fin d’année<small>Du 1er décembre au 6 janvier, tous les ans.${enFete() ? '' : ' Il n’est pas affiché en ce moment.'}</small></span></label></section>
      <section class="carte"><h2>État de l’application</h2>
        <p>${pret ? 'Prête à fonctionner sans réseau.' : 'Pas encore prête hors ligne. Reste connecté, ferme puis rouvre l’application.'}</p>
        ${version ? html`<p class="petit">Version ${version}</p>` : ''}</section>
      <p class="petit">Planches anciennes et polices libres : <a href="#/credits">voir les crédits</a>. Autres dessins originaux. Les règles de pêche sont données à titre indicatif : vérifie toujours sur place.</p>`,
    apres(page, aller, recharger) {
      page.querySelector('#fetes').addEventListener('change', async (e) => {
        const visible = e.target.checked; reglerFetes(visible);
        try { await ecrire([['mettre', 'reglages', { id: 'fetes', visible }]]); } catch (err) { console.error(err); message('Ce choix n’a pas pu être enregistré.'); }
        document.dispatchEvent(new Event('decor'));
      });
      page.querySelector('#exporter').addEventListener('click', async (e) => {
        const b = e.currentTarget; b.disabled = true; b.textContent = 'Je prépare…';
        try {
          const fichier = await creerSauvegarde(!!page.querySelector('#avec-gps')?.checked);
          const rep = await fenetre({ titre: 'Sauvegarde prête', contenu: html`<p>Range ce fichier en lieu sûr : Fichiers, Drive ou un message à toi-même.</p><p class="petit">${fichier.name}</p>`, boutons: [['ok', 'Enregistrer le fichier', 'principal'], ['non', 'Annuler', '']] });
          if (rep === 'ok' && await remettreFichier(fichier)) {
            await ecrire([['mettre', 'reglages', { id: 'sauvegarde', quand: Date.now() }]]);
            message('Fichier de sauvegarde transmis.');
          }
        } catch (err) { console.error(err); await fenetre({ titre: 'Sauvegarde impossible', contenu: html`<p>Un problème est survenu. Tes données sont intactes : réessaie.</p>` }); }
        recharger();
      });
      page.querySelector('#importer').addEventListener('change', async (e) => {
        const f = e.target.files[0]; if (!f) return;
        try {
          const d = await lireSauvegarde(f);
          const rep = await fenetre({ titre: 'Restaurer cette sauvegarde ?', contenu: html`<p>Elle contient ${pluriel(d.prises.length, 'prise')} et ${pluriel(d.sorties.length, 'sortie')}. Rien ne sera effacé de ton carnet.</p>`, boutons: [['ok', 'Restaurer', 'principal'], ['non', 'Annuler', '']] });
          if (rep === 'ok') {
            const r = await fusionner(d);
            await fenetre({ titre: 'C’est restauré !', contenu: html`<p>${pluriel(r.prises, 'prise')}, ${pluriel(r.sorties, 'sortie')} et ${pluriel(r.photos, 'photo')} ${r.prises + r.sorties + r.photos > 1 ? 'ajoutées ou mises à jour' : 'ajoutée ou mise à jour'}.</p>${r.touches ? html`<p>Et aussi ${pluriel(r.touches, 'touche ou raté', 'touches et ratés')}.</p>` : ''}${r.materiel || r.competences ? html`<p>Plus ${[r.materiel && pluriel(r.materiel, 'objet'), r.competences && pluriel(r.competences, 'compétence')].filter(Boolean).join(' et ')}.</p>` : ''}${r.ignorees ? html`<p>${pluriel(r.ignorees, 'élément illisible ignoré', 'éléments illisibles ignorés')}.</p>` : ''}` });
          }
        } catch (err) { if (err.name !== 'Error') console.error(err); await fenetre({ titre: 'Restauration impossible', contenu: html`<p>${err.name === 'QuotaExceededError' ? 'Le téléphone n’a plus assez de place.' : err.name === 'Error' ? err.message : 'Un problème est survenu.'} Ton carnet n’a pas changé.</p>` }); }
        recharger();
      });
    },
  };
}

# Carnet de Pêche

Journal de pêche pour téléphone, utilisable sans réseau. Aucun compte : le carnet reste dans le téléphone. Seule la météo est demandée à Open-Meteo, avec une position arrondie à deux décimales.

- **Mettre à jour** : modifier les fichiers, puis changer `VERSION` dans `sw.js` (ajouter tout nouveau fichier à `FICHIERS`). L'application propose alors la mise à jour.
- **Dates de pêche** : un fichier par année dans `js/dates/`. Copier, tout revérifier dans un texte officiel, puis l'ajouter à `js/calendrier.js` et à `FICHIERS`.
- **Ne jamais** renommer la base ni supprimer un magasin dans `js/base.js`, et garder la même adresse de site : le carnet est lié à cette adresse.
- **Tester** (Node et Playwright) : `node tests/etape1.mjs carnet & node tests/etape1.mjs import & node tests/etape2.mjs aide & node tests/etape2.mjs maj & node tests/etape3.mjs jeu & node tests/etape3.mjs maj & node tests/etape4.mjs bonus & node tests/etape4.mjs maj & node tests/fetes.mjs decor & node tests/fetes.mjs maj & node tests/etape5.mjs gants & node tests/etape5.mjs maj & node tests/etape5b.mjs coin & node tests/etape5b.mjs maj & node tests/naturaliste.mjs & node tests/maj7.mjs maj & node tests/maj7.mjs maj8 & node tests/meteo.mjs reseau & node tests/meteo.mjs carnet & node tests/maj7.mjs maj9 & node tests/ou-aller.mjs carte & node tests/ou-aller.mjs reseau & node tests/maj7.mjs maj10 & node tests/partage.mjs prise & node tests/partage.mjs sortie & node tests/maj7.mjs maj11 & node tests/calendrier.mjs dates & node tests/calendrier.mjs prise & wait`

Planches de poissons du domaine public (sources dans `js/planches.js` et la page Crédits), autres dessins originaux. Polices EB Garamond et Source Sans 3 : licence SIL OFL (voir `polices/`).

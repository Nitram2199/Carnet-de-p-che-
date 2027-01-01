# Carnet de Pêche

Journal de pêche pour téléphone, utilisable sans réseau. Aucun compte, aucun serveur : le carnet reste dans le téléphone.

- **Mettre à jour** : modifier les fichiers, puis changer `VERSION` dans `sw.js` (ajouter tout nouveau fichier à `FICHIERS`). L'application propose alors la mise à jour.
- **Ne jamais** renommer la base ni supprimer un magasin dans `js/base.js`, et garder la même adresse de site : le carnet est lié à cette adresse.
- **Tester** (Node et Playwright) : `node tests/etape1.mjs carnet & node tests/etape1.mjs import & node tests/etape2.mjs aide & node tests/etape2.mjs maj & node tests/etape3.mjs jeu & node tests/etape3.mjs maj & node tests/etape4.mjs bonus & node tests/etape4.mjs maj & node tests/fetes.mjs decor & node tests/fetes.mjs maj & node tests/etape5.mjs gants & node tests/etape5.mjs maj & node tests/etape5b.mjs coin & node tests/etape5b.mjs maj & node tests/naturaliste.mjs & node tests/maj7.mjs maj & wait`

Planches de poissons du domaine public (sources dans `js/planches.js` et la page Crédits), autres dessins originaux. Polices EB Garamond et Source Sans 3 : licence SIL OFL (voir `polices/`).

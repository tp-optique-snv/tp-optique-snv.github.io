# TP SNV L1

Trois TP d’optique de première année SNV à préparer en ligne : réflexion, réfraction, goniomètre à prisme. En français et en anglais.

Site d’entraînement préparé par un enseignant de TP. Ce n’est pas un site officiel de l’université. Ces simulations ne remplacent pas les TP au laboratoire.

## Organisation

- `index.html`, `tp1.html`, `tp2.html`, `tp3.html` : les quatre pages
- `css/style.css` : toute la mise en page
- `js/common.js` : langue, en-tête, dessins simples, loupes, graphiques
- `js/lab.js` : étapes, consignes, vérification, calculatrice, cahier
- `js/scene.js` : la table en 3D des TP 1 et 2, calculée rayon par rayon (WebGL 2)
- `js/goni.js` : le goniomètre en 3D du TP 3 (three.js, dans `js/lib`)
- `js/tp1.js`, `js/tp2.js`, `js/tp3.js` : la physique et les textes de chaque TP
- `img/logo-usthb.png` : logo affiché dans l’en-tête

Aucune installation : ce sont des fichiers statiques. Pour modifier un texte, cherchez la phrase dans le fichier du TP ; chaque texte s’écrit `_('français', 'english')`. Sans WebGL, les pages affichent une vue simple de dessus.

Lien direct vers un TP : `#tp1`, `#tp2-en`…

Police Zilla Slab, licence SIL Open Font (`fonts/LICENSE.txt`). three.js, licence MIT (`js/lib/three-LICENSE.txt`).

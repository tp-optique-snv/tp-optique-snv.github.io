# TP SNV L1

Trois TP d’optique de première année SNV à préparer en ligne : réflexion, réfraction, goniomètre à prisme. En français et en anglais.

Chaque page contient une simulation à manipuler, un cahier de mesures, puis le cours : les lois, la démonstration de chaque formule, des figures à faire bouger, des exemples et des exercices dont les nombres changent.

Site d’entraînement préparé par un enseignant de TP. Ce n’est pas un site officiel de l’université. Ces simulations ne remplacent pas les TP au laboratoire.

## Organisation

- `index.html`, `tp1.html`, `tp2.html`, `tp3.html` : les quatre pages
- `css/style.css` : toute la mise en page
- `js/common.js` : langue, en-tête, équations, dessins simples, loupes, graphiques
- `js/lab.js` : étapes, consignes, réglages, tableaux, vérification, calculatrice, cahier
- `js/scene.js` : la table en 3D des TP 1 et 2, calculée rayon par rayon (WebGL 2)
- `js/goni.js` : le goniomètre en 3D du TP 3 (three.js, dans `js/lib`)
- `js/tp1.js`, `js/tp2.js`, `js/tp3.js` : la physique et les textes de chaque simulation
- `js/cours.js` : les blocs du cours (paragraphes, équations numérotées, figures, exercices)
- `js/cours1.js`, `js/cours2.js`, `js/cours3.js` : le cours de chaque TP
- `img/logo-usthb.png` : logo affiché dans l’en-tête

Aucune installation : ce sont des fichiers statiques. Sans WebGL, les pages affichent une vue simple de dessus.

## Modifier un texte

Cherchez la phrase dans le fichier du TP ou du cours. Chaque texte s’écrit `_('français', 'english')`. Dans le cours, une formule s’écrit entre deux `$`, en LaTeX : `$\\sin i = n \\sin r$`. Dans ces fichiers, chaque `\` est doublé. `[[nom]]` écrit le numéro de l’équation qui porte ce nom.

Après une modification d’un fichier `.js` ou `.css`, augmentez le numéro `?v=…` dans les quatre pages `.html` : sinon les navigateurs gardent l’ancienne version pendant quelques minutes.

Lien direct vers un TP : `#tp1`, `#tp2-en`… Lien direct vers un cours : `tp1.html?cours`.

## Licences

Police Zilla Slab, licence SIL Open Font (`fonts/LICENSE.txt`). three.js, licence MIT (`js/lib/three-LICENSE.txt`). KaTeX, licence MIT (`js/lib/katex/LICENSE.txt`).

# TP SNV L1

Quatre TP d’optique de première année SNV à préparer en ligne : réflexion, réfraction, goniomètre à prisme, suite du goniomètre. En français et en anglais.

Chaque page contient trois parties, dans cet ordre :

1. une **simulation** à manipuler, dont les étapes suivent l’énoncé du TP ;
2. l’**énoncé**, avec ses figures, ses tableaux et ses questions : les mesures de la simulation le remplissent, l’étudiant écrit ses réponses dessous et peut l’imprimer ;
3. le **cours** : les lois, la démonstration de chaque formule, des figures à faire bouger, des exemples et des exercices dont les nombres changent.

Site d’entraînement préparé par un enseignant de TP. Ce n’est pas un site officiel de l’université. Ces simulations ne remplacent pas les TP au laboratoire.

## Organisation

- `index.html`, `tp1.html`, `tp2.html`, `tp3.html`, `tp4.html` : les cinq pages
- `css/style.css` : toute la mise en page
- `js/common.js` : langue, en-tête, équations, dessins simples, loupes, graphiques
- `js/lab.js` : étapes, consignes, réglages, tableaux, graphes à placer, vérification, calculatrice, énoncé
- `js/scene.js` : la table en 3D des TP 1 et 2, calculée rayon par rayon (WebGL 2)
- `js/goni.js` : le goniomètre en 3D du TP 3 (three.js, dans `js/lib`)
- `js/figures.js` : degrés et minutes, vernier, figures de l’énoncé des TP 3 et 4
- `js/tp1.js` à `js/tp4.js` : la physique, les étapes et le texte de l’énoncé de chaque TP
- `js/cours.js` : les blocs du cours (paragraphes, équations numérotées, figures, exercices)
- `js/cours1.js` à `js/cours4.js` : le cours de chaque TP
- `img/logo-usthb.png` : logo affiché dans l’en-tête
- `img/filigrane-fr.svg`, `img/filigrane-en.svg` : filigrane « USTHB, Faculté de Physique » derrière les pages et à l’impression ; il se règle au début de `css/style.css` (`--fili`, `--fac`)

Aucune installation : ce sont des fichiers statiques. Sans WebGL, les pages affichent une vue simple de dessus.

## Modifier un texte

Cherchez la phrase dans le fichier du TP ou du cours. Chaque texte s’écrit `_('français', 'english')`. L’énoncé d’un TP est dans `sheet`, à la fin du fichier du TP. Une formule s’écrit entre deux `$`, en LaTeX : `$\\sin i = n \\sin r$`. Dans ces fichiers, chaque `\` est doublé. Dans le cours, `[[nom]]` écrit le numéro de l’équation qui porte ce nom.

Après une modification d’un fichier `.js` ou `.css`, augmentez le numéro `?v=…` dans les cinq pages `.html` : sinon les navigateurs gardent l’ancienne version pendant quelques minutes.

Lien direct vers un TP : `#tp1`, `#tp2-en`… Lien direct vers un cours : `tp1.html?cours`.

## Licences

Police Zilla Slab, licence SIL Open Font (`fonts/LICENSE.txt`). three.js, licence MIT (`js/lib/three-LICENSE.txt`). KaTeX, licence MIT (`js/lib/katex/LICENSE.txt`).

/* Accueil : un seul réglage, l'angle i, déplace un point sur les trois courbes. Verre n = 1,5 ; prisme A = 60°. */
{
  const m = location.hash.match(/^#(tp[123])(?:-(?:fr|en))?$/); if (m) location.replace(m[1] + '.html' + location.hash);
  const N = 1.5, A = 60; let ang = 45;
  const dev = i => { const q = N * sin(A - asin(sin(i) / N)); return q > 1 ? null : i + asin(q) - A; };
  const X1 = i => 80 + i * 240 / 90, Y1 = i => 320 - i * 240 / 90, X2 = s => 80 + s * 200, Y2 = s => 320 - s * 200, X3 = i => 80 + (i - 30) * 4, Y3 = d => 320 - (d - 30) * 8;
  const axes = (y, x) => line([80, 320], [350, 320], INK, 2.4) + line([80, 320], [80, 60], INK, 2.4) + text([92, 70], y, INK, 21, 'text-anchor="start"') + text([350, 350], x, INK, 21, 'text-anchor="end"');
  const note = (x, y, s) => text([x, y], s, RED, 27);
  const mark = (x, y) => `<path d="M${r1(x)} 320V${r1(y)}H80" fill="none" stroke="${RED}" stroke-width="1.8" ${DASH}/><circle cx="${r1(x)}" cy="${r1(y)}" r="9" fill="${RED}" stroke="#fff" stroke-width="2.5"/>`;
  const svg = (label, s) => `<svg viewBox="0 0 400 400" role="img" aria-label="${label}">${s}</svg>`;
  let curve = ''; for (let i = 28; i <= 90; i += .5) { const d = dev(i); if (d && Y3(d) > 70 && i >= 30) curve += (curve ? 'L' : 'M') + r1(X3(i)) + ' ' + r1(Y3(d)); }

  function strip() {
    const i = ang, r = asin(sin(i) / N), d = dev(i), u = _('degrés', 'degrees');
    $('.strip').innerHTML =
      svg(_('i’ en fonction de i : une droite', 'i’ against i: a straight line'), mm(400, 400) + axes(`i’ (${u})`, `i (${u})`) + line([80, 320], [320, 80], INK, 3) + mark(X1(i), Y1(i)) + note(270, 240, `i’ = ${num(i)}°`)) +
      svg(_('sin i en fonction de sin r : une droite de pente n', 'sin i against sin r: a line of slope n'), mm(400, 400) + axes('sin i', 'sin r') + line([80, 320], [X2(1 / N), Y2(1)], INK, 3) + mark(X2(sin(r)), Y2(sin(i))) + note(290, 240, `r = ${num(r, 1)}°`)) +
      svg(_('D en fonction de i : une courbe qui a un minimum', 'D against i: a curve with a minimum'), mm(400, 400) + axes(`D (${u})`, `i (${u})`) + `<path d="${curve}" fill="none" stroke="${INK}" stroke-width="3"/>` + (d && i >= 30 ? mark(X3(i), Y3(d)) + note(200, 130, `D = ${num(d, 1)}°`) : text([215, 130], _('le rayon ne sort pas', 'the ray does not leave'), RED, 21) + text([215, 156], _('du prisme', 'the prism'), RED, 21)));
    $('.knob output').textContent = num(i) + '°'; $('#ang').value = i;
  }
  /* Étapes déjà faites, gardées dans ce navigateur */
  const prog = k => { const p = (store.get('tp-snv-fait') || {})[k]; return p && p[0] ? p : null; };
  const adv = k => { const p = prog(k); return p ? `<p class="adv">${p[0] === p[1] ? _('TP terminé ✓', 'TP finished ✓') : _(`${p[0]} étapes faites sur ${p[1]}`, `${p[0]} of ${p[1]} steps done`)}</p>` : ''; };
  function render() {
    document.title = _('TP SNV L1, Faculté de Physique, USTHB', 'TP SNV L1, Faculty of Physics, USTHB');
    const li = a => a.map(x => `<li>${x}</li>`).join('');
    const tp = [
      [_('TP 1 : Réflexion', 'TP 1: Reflection'), _('Vous regardez dans un miroir plan et vous alignez des épingles avec l’image. Ensuite, vous tournez le miroir.', 'You look into a plane mirror and align pins with the image. Then you turn the mirror.'), _('Vous mesurez les angles i et i’, la position de l’image et la déviation du rayon.', 'You measure the angles i and i’, the position of the image and the deviation of the ray.')],
      [_('TP 2 : Réfraction', 'TP 2: Refraction'), _('Vous visez des épingles à travers un bloc demi-cylindrique, puis à travers un prisme.', 'You sight pins through a semicylindrical block, then through a prism.'), _('Vous mesurez les angles i et r, l’angle limite et l’indice n.', 'You measure the angles i and r, the critical angle and the index n.')],
      [_('TP 3 : Goniomètre', 'TP 3: Goniometer'), _('Vous tournez un goniomètre en 3D, vous visez des raies de couleur et vous lisez le vernier.', 'You turn a 3D goniometer, aim at coloured lines and read the vernier.'), _('Vous mesurez l’angle A du prisme, la déviation minimale D<sub>m</sub> et l’indice n. La courbe D(i) du TP 4 y est aussi.', 'You measure the prism angle A, the minimum deviation D<sub>m</sub> and the index n. The D(i) graph of TP 4 is there too.')]];
    const pas = [
      [_('Lisez le texte du TP', 'Read the TP text'), _('C’est celui que votre enseignant vous a donné. La simulation suit les mêmes étapes.', 'Use the one your teacher gave you. The simulation follows the same steps.')],
      [_('Lisez le cours', 'Read the lesson'), _('Il est sous chaque simulation : les lois, d’où vient chaque formule, des figures à manipuler et des exercices.', 'It is below each simulation: the laws, where each formula comes from, figures to handle and exercises.')],
      [_('Faites la simulation', 'Do the simulation'), _('Attrapez les objets et déplacez-les. Si vous êtes bloqué, « Me montrer » fait le geste devant vous.', 'Grab the objects and move them. If you are stuck, “Show me” does the move in front of you.')],
      [_('Venez au laboratoire', 'Come to the laboratory'), _('Faites le TP avec vos mains et vos yeux. Apportez vos questions, et comparez avec ce que vous aviez prévu.', 'Do the TP with your hands and your eyes. Bring your questions, and compare with what you expected.')]];
    $('#home').innerHTML = `
    <div class="wrap intro"><h1>${_('Trois TP d’optique, trois courbes à tracer', 'Three optics labs, three curves to plot')}</h1><p>${_('Chaque TP a une simulation à manipuler et un cours avec toutes les équations. <b>Cela ne remplace pas le TP</b> : la vraie pratique se fait au laboratoire.', 'Each TP has a simulation to handle and a lesson with all the equations. <b>This does not replace the TP</b>: the real practice takes place in the laboratory.')}</p></div>
    <div class="play"><div class="strip"></div>
    <div class="knob"><div class="wrap"><label for="ang">${_('Changez l’angle i :', 'Change the angle i:')} <output for="ang"></output></label><input type="range" id="ang" min="0" max="89" step="1" value="${ang}"></div></div></div>
    <div class="wrap tps"><div class="three">${tp.map(([h, a, b], i) => `<div><h2>${h}</h2><p>${a}</p><p class="meas">${b}</p>${adv(i + 1)}<p class="links"><a class="go" href="${link(i + 1)}">${prog(i + 1) ? _('Continuer le TP ' + (i + 1), 'Continue TP ' + (i + 1)) : _('Ouvrir le TP ' + (i + 1), 'Open TP ' + (i + 1))}</a><a href="tp${i + 1}.html?cours#tp${i + 1}-${lang}">${_('Lire le cours', 'Read the lesson')}</a></p></div>`).join('')}</div></div>
    <section class="band"><div class="wrap">
      <div><h2>${_('Chez vous, avec la simulation', 'At home, with the simulation')}</h2><ul>${li([_('Découvrir le montage et le vocabulaire du TP.', 'Discover the set-up and the vocabulary of the TP.'), _('Répéter les étapes dans l’ordre, autant de fois que vous voulez.', 'Rehearse the steps in order, as many times as you like.'), _('S’entraîner à lire un rapporteur, une règle ou un vernier.', 'Practise reading a protractor, a ruler or a vernier.'), _('Comprendre d’où vient chaque formule, puis faire les exercices.', 'Understand where each formula comes from, then do the exercises.')])}</ul></div>
      <div><h2>${_('Au laboratoire, pour de vrai', 'In the laboratory, for real')}</h2><ul>${li([_('Manipuler : piquer une épingle bien droite, poser le miroir exactement sur la ligne.', 'Handle: insert a pin perfectly upright, place the mirror exactly on the line.'), _('Observer : juger un alignement avec ses propres yeux.', 'Observe: judge an alignment with your own eyes.'), _('Mesurer : estimer la précision et chercher d’où viennent les erreurs.', 'Measure: estimate the precision and find where the errors come from.'), _('Travailler en groupe et poser vos questions à l’enseignant.', 'Work in a group and ask your teacher questions.')])}</ul></div>
      <p class="cr">${_('Pour votre compte rendu, utilisez seulement les mesures faites au laboratoire. Les valeurs de ces pages ont été inventées pour l’entraînement.', 'For your lab report, use only the measurements made in the laboratory. The values on these pages were invented for practice.')}</p>
    </div></section>
    <section class="wrap prep"><h2>${_('Comment préparer votre TP', 'How to prepare your TP')}</h2><ol>${pas.map(([a, b]) => `<li><b>${a}</b>${b}</li>`).join('')}</ol></section>`;
    $('#ang').oninput = e => { ang = +e.target.value; strip(); }; strip();
  }
  chrome(); render(); onLang.push(render);
}

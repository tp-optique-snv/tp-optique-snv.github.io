/* Le cours, sous la simulation : du texte, des équations numérotées, des figures à manipuler et des exercices.
   Dans un texte, $...$ est une formule et [[nom]] renvoie au numéro d'une équation.
   COURS[n]() renvoie { title, lead, parts } ; FIGS[nom] décrit une figure ; chaque partie commence par sec(id, titre). */
const COURS = {}, FIGS = {};
const COUR = (() => {
  let ref = {}, n = 0, secs = [], sk = 0; const st = {}, exo = {}; // st : état des figures, gardé quand on change de langue

  /* ---------- Blocs ---------- */
  const B = {
    sec(id, h, ...b) { secs.push([id, h]); return `<section class="part" id="c-${id}"><h3><span>${++sk}.</span> ${rich(h)}</h3>${b.join('')}</section>`; },
    p: (...t) => t.map(s => `<p>${rich(s)}</p>`).join(''),
    ul: (...t) => `<ul>${t.map(s => `<li>${rich(s)}</li>`).join('')}</ul>`,
    ol: (...t) => `<ol>${t.map(s => `<li>${rich(s)}</li>`).join('')}</ol>`,
    /* équation centrée ; avec un nom, elle est numérotée ; key : formule à retenir */
    eq(t, name = '', key = false) { if (name) ref[name] = ++n; return `<div class="eqn${key ? ' key' : ''}"><div class="ef">${tex(t, true)}</div>${name ? `<span class="en">(${n})</span>` : ''}</div>`; },
    key: (t, name) => B.eq(t, name, true),
    ex: (...b) => `<div class="exe">${b.join('')}</div>`,
    fig: (name, cap = '') => `<figure class="fig" data-fig="${name}"><div class="draw"></div><div class="live" aria-live="off"></div><div class="fset"></div>${cap ? `<figcaption>${rich(cap)}</figcaption>` : ''}</figure>`,
    tab: (head, rows) => `<div class="tw"><table class="ct1"><tr>${head.map(h => `<th>${rich(h)}</th>`).join('')}</tr>${rows.map(r => `<tr>${r.map(c => `<td>${rich(String(c))}</td>`).join('')}</tr>`).join('')}</table></div>`,
    /* formules à retenir : nom à gauche, équation à droite */
    sum: rows => `<dl class="sum">${rows.map(([a, t]) => `<div><dt>${rich(a)}</dt><dd>${tex(t, true)}</dd></div>`).join('')}</dl>`,
    /* renvoi vers une étape de la simulation */
    go: (x, s, label) => `<button class="golab" data-gx="${x}" data-gs="${s}">${label}</button>`,
    exos: list => `<div class="exos">${list.map((e, k) => `<div class="exo" data-exo="${k}"></div>`).join('')}</div>`
  };

  /* ---------- Figures ----------
     { W, H, s() : état de départ, svg(s), drag(s, nom, p), ctl(s) : curseurs, tog(s) : boutons, live(s) : équations avec les valeurs du moment, say(s) : phrase }
     set(s, bouton, paint) : paint() redessine, pour un bouton qui lance une animation */
  let HOT = null;
  /* poignée orange : repère l'objet à saisir ; r = rayon en unités du dessin */
  const hot = (p, name, r = 20, tip = '') => { HOT.push([p, name, r]); return `<circle cx="${r1(p[0])}" cy="${r1(p[1])}" r="${r}" fill="#e07b00" fill-opacity=".14" stroke="#e07b00" stroke-width="2.6" stroke-dasharray="6 4"/>` + (tip ? text([p[0], p[1] + r + 21], tip, '#b85f00', 18) : ''); };
  /* petits dessins communs aux figures */
  const D = {
    /* rayon avec une flèche au milieu */
    ray(a, b, c, w = 3, at = .55, x = '') { const u = unit(sub2(b, a)), m = add(a, sub2(b, a), at), k = 9; return line(a, b, c, w, x) + `<path d="M${r1(m[0] + u[0] * k)} ${r1(m[1] + u[1] * k)}L${r1(m[0] - u[0] * k - u[1] * k * .75)} ${r1(m[1] - u[1] * k + u[0] * k * .75)}L${r1(m[0] - u[0] * k + u[1] * k * .75)} ${r1(m[1] - u[1] * k - u[0] * k * .75)}Z" fill="${c}"/>`; },
    /* épingle vue de dessus : la tête et son ombre ; at = place du nom */
    pin: (p, c, name = '', at = [-42, 8]) => line(p, add(p, [13, 12]), INK, 5, 'stroke-opacity=".2"') + dot(p, 9, c, 'stroke="#fff" stroke-width="2.4"') + dot(add(p, [-2.6, -2.8]), 2.3, '#fff', 'fill-opacity=".8"') + (name ? text(add(p, at), name, c, 24) : ''),
    /* collimateur du goniomètre : la lumière des TP 3 et 4 en sort */
    tube: (p, to) => `<g transform="translate(${r1(p[0])} ${r1(p[1])}) rotate(${r1(atan2(to[1] - p[1], to[0] - p[0]))})"><rect x="-34" y="-11" width="48" height="22" rx="2" fill="${INK}" stroke="#fff" stroke-width="2"/><rect x="12" y="-15" width="10" height="30" rx="2" fill="#dfe6ee" stroke="${INK}" stroke-width="2"/><path d="M-34 -3V3" stroke="#ffd36b" stroke-width="4"/></g>`,
    /* miroir vu de dessus : p = milieu, u = direction, b = côté du dos */
    mirror(p, u, b, len, c = INK) { let s = '', q = add(p, u, -len / 2); for (let k = 6; k < len; k += 14) { const a = add(q, u, k); s += `M${r1(a[0])} ${r1(a[1])}l${r1(b[0] * 13 + u[0] * 7)} ${r1(b[1] * 13 + u[1] * 7)}`; } return `<path d="${s}" stroke="${c}" stroke-width="1.6" opacity=".7"/>` + line(q, add(q, u, len), c, 5); },
    /* angle : arc coloré et son nom, entre deux directions en degrés de l'écran */
    ang(o, r, a, b, name, c, k = 22, w = 3) { const m = (a + b) / 2; return arc(o, r, a, b, c, w) + (name ? text([o[0] + (r + k) * cos(m), o[1] + (r + k) * sin(m) + 7], name, c, 23) : ''); },
    /* angle droit en p, entre u et v */
    right: (p, u, v, c = GREY) => { const a = add(p, u, 13), b = add(a, v, 13), d = add(p, v, 13); return `<path d="M${r1(a[0])} ${r1(a[1])}L${r1(b[0])} ${r1(b[1])}L${r1(d[0])} ${r1(d[1])}" fill="none" stroke="${c}" stroke-width="1.8"/>`; }
  };
  function mount(el) {
    const name = el.dataset.fig, F = FIGS[name], s = st[name] || (st[name] = F.s()), box = $('.draw', el), lv = $('.live', el), set = $('.fset', el); let hands = [], sig = '';
    box.style.maxWidth = `max(320px, calc((100vh - 240px) * ${(F.W / F.H).toFixed(3)}))`; // écran peu haut : le dessin et ses curseurs se voient ensemble
    const C = () => F.ctl ? F.ctl(s) : [], G = () => F.tog ? F.tog(s) : [];
    function panel() {
      const c = C(), g = G(), k = c.map(x => x.id).join() + '|' + g.map(x => x[0] + (x[2] ? 1 : 0)).join(); if (k !== sig) { sig = k; set.innerHTML = c.map(x => `<label class="fs"><span>${rich(x.label)}</span><input type="range" data-f="${x.id}" min="${x.min}" max="${x.max}" step="${x.step || 1}"><output></output></label>`).join('') + (g.length ? `<div class="ftog">${g.map(x => `<button data-t="${x[0]}" aria-pressed="${!!x[2]}">${x[1]}</button>`).join('')}</div>` : ''); }
      c.forEach(x => { const e = $(`[data-f="${x.id}"]`, set); e.value = x.v; e.nextElementSibling.textContent = x.out ?? num(x.v, x.d || 0) + (x.u ?? '°'); });
    }
    function paint() {
      HOT = []; const g = F.svg(s); hands = HOT; HOT = null; box.innerHTML = `<svg viewBox="0 0 ${F.W} ${F.H}" role="img" aria-label="${esc(F.alt())}">${g}</svg>`;
      const L = (F.live ? F.live(s) : []).map(t => `<div class="ef">${tex(t, true)}</div>`).join('') + (F.say ? `<p>${rich(F.say(s))}</p>` : ''); if (lv.dataset.k !== L) { lv.innerHTML = L; lv.dataset.k = L; fitEq(lv); } panel();
    }
    const u = () => F.W / box.clientWidth, near = (q, touch) => { const k = u(), p = [q[0] * k, q[1] * k]; let b = null, d = 1e9; for (const [c, nm, r] of hands) { const e = Math.hypot(c[0] - p[0], c[1] - p[1]) - r - (touch ? 16 : 6) * k; if (e < 0 && e < d) { d = e; b = nm; } } return b; };
    let off = [0, 0]; grab(box, { pick: near, start(nm, q) { if (F.tap) { F.tap(s, nm); paint(); } const c = (hands.find(h => h[1] === nm) || [[0, 0]])[0], k = u(); off = [c[0] - q[0] * k, c[1] - q[1] * k]; }, move(nm, q) { if (!F.drag) return; const k = u(); F.drag(s, nm, [q[0] * k + off[0], q[1] * k + off[1]]); paint(); } });
    set.addEventListener('input', e => { const f = e.target.dataset.f; if (f) { const c = C().find(x => x.id === f); c.set(+e.target.value); paint(); } });
    set.addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (b) { F.set(s, b.dataset.t, paint); paint(); } });
    paint();
  }

  /* ---------- Exercices : { t, gen() -> { q, ask: [[nom, unité, valeur, tolérance, décimales]], sol: [textes ou équations] } } ---------- */
  let list = [];
  function exoHtml(k) { const e = exo[k]; return `<h4>${rich(list[k].t)}</h4><p>${rich(e.d.q())}</p><div class="fields">${e.d.ask.map(([a, u], i) => `<div class="eq">${a ? `<label for="x-${k}-${i}">${rich(a)} =</label>` : ''}<input aria-label="${a ? '' : 'minutes'}" class="n ${e.ok[i] === true ? 'ok' : e.ok[i] === false ? 'no' : ''}" id="x-${k}-${i}" data-xi="${i}" value="${esc(e.v[i] || '')}" inputmode="decimal" autocomplete="off">${u ? `<span>${u}</span>` : ''}</div>`).join('')}</div><div class="acts"><button class="btn main" data-x-do="ok">${_('Vérifier', 'Check')}</button><button class="btn" data-x-do="sol" aria-expanded="${!!e.sol}">${e.sol ? _('Cacher la solution', 'Hide the solution') : _('Voir la solution', 'See the solution')}</button><button class="btn" data-x-do="new">${_('Autre exercice', 'Another exercise')}</button></div><p class="fb ${e.m ? e.m[0] : ''}" role="status">${e.m ? e.m[1]() : ''}</p>${e.sol ? `<div class="sol">${e.d.sol().map(x => x[0] === '=' ? B.eq(x.slice(1)) : B.p(x)).join('')}</div>` : ''}`; }
  const fresh = k => { exo[k] = { d: list[k].gen(), v: [], ok: [] }; };
  function exos(root, l) {
    list = l; $$('.exo', root).forEach(el => { const k = +el.dataset.exo; if (!exo[k]) fresh(k); const show = () => { el.innerHTML = exoHtml(k); fitEq(el); }; show();
      const verify = () => { const e = exo[k]; e.d.ask.forEach((a, i) => { const v = parse(e.v[i]); e.ok[i] = v == null ? null : Math.abs(v - a[2]) <= a[3]; }); const none = e.ok.every(x => x == null); e.m = none ? ['n', () => _('Écrivez d’abord votre réponse.', 'Type your answer first.')] : e.ok.every(x => x === true) ? ['y', () => _('Juste !', 'Correct!')] : ['n', () => _('Pas encore. Refaites le calcul, ou regardez la solution.', 'Not yet. Do the calculation again, or look at the solution.')]; show(); };
      el.addEventListener('input', e => { const i = e.target.dataset.xi; if (i != null) exo[k].v[i] = e.target.value; });
      el.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.dataset.xi != null) verify(); });
      el.addEventListener('click', e => { const d = e.target.closest('button')?.dataset.xDo; if (d === 'ok') verify(); else if (d === 'sol') { exo[k].sol = !exo[k].sol; show(); } else if (d === 'new') { fresh(k); show(); } }); });
  }

  /* ---------- Page ---------- */
  /* La figure reste à l'écran pendant la lecture ; plus haute que l'écran, c'est son bas qui reste visible */
  const stick = () => $$('.cours .fig').forEach(f => { f.style.top = Math.min(14, innerHeight - f.offsetHeight - 14) + 'px'; });
  let rt = 0; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { fitEq($('.cours')); stick(); }, 150); });
  function render(el) {
    ref = {}; n = 0; secs = []; sk = 0; const c = COURS[PAGE](), body = c.parts.join('');
    el.innerHTML = `<h2>${c.title}</h2><p class="lead">${rich(c.lead)}</p><ol class="toc">${secs.map(([id, h]) => `<li><a href="#c-${id}">${rich(h)}</a></li>`).join('')}</ol>${body.replace(/\[\[(\w+)\]\]/g, (_m, k) => `(${ref[k] || '?'})`)}<p class="cprint"><button class="btn" data-do="print">${_('Imprimer le cours ou l’enregistrer en PDF', 'Print the lesson or save it as a PDF')}</button></p>`;
    /* la figure tient à côté du texte sans écarter les paragraphes : la dernière rangée absorbe la différence */
    $$('.part', el).forEach(s => { const k = [...s.children].filter(c => !c.matches('h3,.fig')).length; s.style.setProperty('--n', k); s.style.setProperty('--m', k + 1); });
    $$('.fig', el).forEach(mount); if (c.exos) exos(el, c.exos); fitEq(el); stick(); document.fonts?.ready.then(() => { fitEq(el); stick(); });
    el.onclick = e => { const a = e.target.closest('.toc a'); if (a) { e.preventDefault(); $(a.getAttribute('href')).scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); } };
  }
  return { ...B, hot, render, state: st, ...D };
})();

/* ---------- Figure commune aux TP 2 et 3 : le prisme et sa courbe D(i) ---------- */
{
const { hot, ray, pin, tube, ang } = COUR, V = '#8a3fc0', G = '#1c7a3e', pol = (o, r, a) => [o[0] + r * cos(a), o[1] + r * sin(a)];
/* angles dans le prisme : r à l'entrée, r' à la sortie, i' dans l'air (null : la lumière ne sort pas) */
const depth = A => clamp(64 / sin(A / 2), 108, 184); // le rayon entre plus bas dans un prisme étroit
const path = (i, A, n) => { const r = asin(sin(i) / n), q = A - r, x = n * sin(q); return { r, q, j: Math.abs(x) < 1 ? asin(x) : null }; }, dMin = (A, n) => 2 * asin(n * sin(A / 2)) - A;
/* pins : au TP 2, le rayon est marqué par deux épingles, en P et en I, et l'œil les voit alignées à travers le prisme */
const fig = (start, pins) => ({
  W: 560, H: 540, alt: () => _('Un rayon traverse un prisme ; courbe de la déviation D en fonction de i', 'A ray crosses a prism; graph of the deviation D against i'), s: start,
  svg(s) {
    const h = s.A / 2, L = 250, P = [280, 26], t1 = [-sin(h), cos(h)], n1 = [-cos(h), -sin(h)], t2 = [sin(h), cos(h)], n2 = [cos(h), -sin(h)], q = depth(s.A), I = add(P, t1, q), k = path(s.i, s.A, s.n), S0 = add(add(I, n1, 150 * cos(s.i)), t1, 150 * sin(s.i)), O = add(P, t2, q * cos(k.r) / cos(k.q)), inn = unit(sub2(I, S0)), dg = v => atan2(v[1], v[0]);
    let o = mm(560, 540) + poly([P, add(P, t1, L), add(P, t2, L)], `fill="#a9cbe0" fill-opacity=".55" stroke="${INK}" stroke-width="3"`) + line(add(I, n1, 74), add(I, n1, -46), GREY, 1.8, DASH) + ang(P, 44, dg(t2), dg(t1), 'A', V, 18) + line(I, add(I, inn, 270), RED, 1.8, DASH) + ray(S0, I, RED, 4, .6) + ray(I, O, G, 4, .4) + ang(I, 40, dg(n1), dg(n1) - s.i, 'i', RED, 17);
    if (Math.abs(k.r) > 8) o += ang(I, 34, dg(n1) + 180 - k.r, dg(n1) + 180, 'r', G, 15); o += line(add(O, n2, 74), add(O, n2, -46), GREY, 1.8, DASH); if (Math.abs(k.q) > 8) o += ang(O, 34, 180 + dg(n2), 180 + dg(n2) + k.q, 'r’', G, 15);
    if (k.j != null) { const e = add([n2[0] * cos(k.j), n2[1] * cos(k.j)], t2, sin(k.j)), w = [-e[1], e[0]], X = add(I, inn, dotp(sub2(O, I), w) / dotp(inn, w)); o += ray(O, add(O, e, 176), BLUE, 4, .6) + line(O, X, BLUE, 1.8, DASH) + (Math.abs(k.j) > 6 ? ang(O, 40, dg(n2), dg(n2) + k.j, 'i’', BLUE, 19) : '') + ang(X, 98, dg(inn), dg(e), 'D', '#c26400', 17, 3.4); } else o += text([400, 60], _('Réflexion totale', 'Total reflection'), RED, 22);
    /* courbe */
    const m = dMin(s.A, s.n), X = a => 64 + (a - 20) * 6.6, y0 = m - 4, Y = d => 512 - (d - y0) * 5.2; o += `<rect x="0" y="336" width="560" height="204" fill="#fff" fill-opacity=".72"/>` + line([64, 512], [540, 512], INK, 2.2) + line([64, 512], [64, 352], INK, 2.2) + text([76, 364], 'D', '#c26400', 23, 'text-anchor="start"') + text([536, 502], 'i', RED, 23, 'text-anchor="end"'); let d = ''; for (let a = 20; a <= 90; a += .5) { const c = path(a, s.A, s.n); if (c.j == null) continue; const y = Y(a + c.j - s.A); if (y > 356) d += (d ? 'L' : 'M') + r1(X(a)) + ' ' + r1(y); }
    const im = (s.A + m) / 2; o += `<path d="${d}" fill="none" stroke="${INK}" stroke-width="3"/>` + line([64, Y(m)], [X(im), Y(m)], G, 1.8, DASH) + text([58, Y(m) + 6], sb('D', 'm'), G, 20, 'text-anchor="end"'); for (const a of [30, 45, 60, 75, 90]) o += line([X(a), 512], [X(a), 518], INK, 2) + text([X(a), 534], a + '°', INK, 16);
    if (k.j != null) { const D = s.i + k.j - s.A, p = [X(Math.max(20, s.i)), clamp(Y(D), 350, 512)]; o += line(p, [p[0], 512], '#e07b00', 1.8, DASH) + dot(p, 7, '#e07b00') + hot(p, 'c', 20); }
    return o + (pins ? pin(I, INK, 'I', [16, -12]) + pin(S0, RED, 'P') + (k.j != null ? eyeTop(add(O, add([n2[0] * cos(k.j), n2[1] * cos(k.j)], t2, sin(k.j)), 188), dg([-n2[0] * cos(k.j) - t2[0] * sin(k.j), -n2[1] * cos(k.j) - t2[1] * sin(k.j)])) : '') : tube(S0, I)) + hot(S0, 'i', pins ? 26 : 34);
  },
  drag(s, n, q) { if (n === 'c') s.i = clamp(20 + (q[0] - 64) / 6.6, 5, 89); else { const h = s.A / 2, I = add([280, 26], [-sin(h), cos(h)], depth(s.A)), v = sub2(q, I); s.i = clamp(atan2(dotp(v, [-sin(h), cos(h)]), dotp(v, [-cos(h), -sin(h)])), 5, 89); } this.snap(s); },
  snap(s) { const a = (s.A + dMin(s.A, s.n)) / 2; if (Math.abs(s.i - a) < .7) s.i = a; },
  ctl(s) { return [{ id: 'i', label: _('Angle $i$', 'Angle $i$'), min: 5, max: 89, step: .5, d: 1, v: s.i, set: v => { s.i = v; this.snap(s); } }, { id: 'A', label: _('Prisme $A$', 'Prism $A$'), min: 30, max: 66, v: s.A, set: v => { s.A = v; } }, { id: 'n', label: _('Indice $n$', 'Index $n$'), min: 1.3, max: 1.75, step: .01, d: 2, u: '', v: s.n, set: v => { s.n = v; } }]; },
  tog: () => [['m', _('Aller au minimum', 'Go to the minimum'), 0]], set(s) { s.i = (s.A + dMin(s.A, s.n)) / 2; },
  live: s => { const k = path(s.i, s.A, s.n); return k.j == null ? [`n \\sin r' = ${tn(s.n, 2)} \\times ${tn(sin(k.q), 3)} = ${tn(s.n * sin(k.q), 2)} > 1`] : [`\\kg{r} + \\kg{r'} = ${tn(k.r, 1)}^\\circ + ${tn(s.A - +k.r.toFixed(1), 1)}^\\circ = ${tn(s.A)}^\\circ = \\kv{A}`, `\\ko{D} ¦= \\kr{i} + \\kb{i'} - \\kv{A} ¦= ${tn(s.i, 1)}^\\circ + ${tn(k.j, 1)}^\\circ - ${tn(s.A)}^\\circ = ${tn(+s.i.toFixed(1) + +k.j.toFixed(1) - s.A, 1)}^\\circ`]; },
  say: s => { const k = path(s.i, s.A, s.n), m = dMin(s.A, s.n); return k.j == null ? _('La lumière ne sort pas par cette face. Augmentez $i$.', 'The light does not leave by this face. Increase $i$.') : Math.abs(s.i + k.j - s.A - m) < .012 ? _('<b>Déviation minimale</b> : $i = i\'$, $r = r\' = A/2$. Le trajet est symétrique.', '<b>Minimum deviation</b>: $i = i\'$, $r = r\' = A/2$. The path is symmetrical.') : pins ? _('Déplacez l’épingle P, ou le point sur la courbe, jusqu’au creux.', 'Move the pin P, or the point on the graph, to the dip.') : _('Changez l’angle $i$, ou déplacez le point sur la courbe, jusqu’au creux.', 'Change the angle $i$, or move the point on the graph, to the dip.'); }
});
FIGS.prisme = fig(() => ({ i: 72, A: 60, n: 1.52 })); FIGS.prisme42 = fig(() => ({ i: 62, A: 42, n: 1.62 }), 1);

/* Le trajet symétrique, au minimum de déviation */
const same = (A, D) => ({
  W: 560, H: 350, alt: () => _('Trajet symétrique dans le prisme au minimum de déviation', 'Symmetrical path in the prism at minimum deviation'), s: () => ({ A, D }),
  svg(s) {
    const h = s.A / 2, i = (s.A + s.D) / 2, P = [280, 40], L = 292, t1 = [-sin(h), cos(h)], t2 = [sin(h), cos(h)], I = add(P, t1, 188), O = add(P, t2, 188), a1 = 180 - h, S0 = pol(I, 150, 180 + h - i), E = pol(O, 150, i - h);
    return mm(560, 350) + poly([P, add(P, t1, L), add(P, t2, L)], `fill="#a9cbe0" fill-opacity=".55" stroke="${INK}" stroke-width="3"`) + line([280, 40], [280, 330], GREY, 1.8, DASH) + line(pol(I, 84, 180 + h), pol(I, 60, h), GREY, 1.8, DASH) + line(pol(O, 84, -h), pol(O, 60, 180 - h), GREY, 1.8, DASH) + ray(S0, I, RED, 4, .55) + ray(I, O, G, 4, .5) + ray(O, E, RED, 4, .55)
      + ang(I, 46, 180 + h - i, 180 + h, 'i', RED, 17) + ang(O, 46, -h, i - h, 'i', RED, 17) + ang(I, 36, 0, h, 'r', G, 14) + ang(O, 36, 180 - h, 180, 'r', G, 14) + ang(P, 44, 90 - h, 90 + h, 'A', V, 18);
  },
  ctl: s => [{ id: 'A', label: _('Prisme $A$', 'Prism $A$'), min: 40, max: 70, step: .5, d: 1, v: s.A, set: v => { s.A = v; } }, { id: 'D', label: _('Déviation $D_m$', 'Deviation $D_m$'), min: 15, max: 65, step: .5, d: 1, v: s.D, set: v => { s.D = v; } }],
  live: s => [`n = \\dfrac{\\sin ${tn((s.A + s.D) / 2, 2)}^\\circ}{\\sin ${tn(s.A / 2, 2)}^\\circ} = \\dfrac{${tn(sin((s.A + s.D) / 2), 4)}}{${tn(sin(s.A / 2), 4)}} = ${tn(sin((s.A + s.D) / 2) / sin(s.A / 2), 3)}`], say: s => { const n = sin((s.A + s.D) / 2) / sin(s.A / 2); return n < 1.45 ? _('Un indice si petit serait celui d’un liquide, comme l’eau (1,33).', 'Such a small index would be that of a liquid, like water (1.33).') : n < 1.9 ? _('C’est l’indice d’un verre. Plus $D_m$ est grand, plus $n$ est grand.', 'This is the index of a glass. The larger $D_m$ is, the larger $n$ is.') : _('Aucun verre courant n’a un indice si grand.', 'No common glass has such a large index.'); }
});
FIGS.sym = same(60, 39); FIGS.sym42 = same(42, 29);
}

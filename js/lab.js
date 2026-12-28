/* Moteur commun aux trois TP. L'écran montre une seule consigne, la scène, et seulement les réglages utiles maintenant.
   Une étape est un objet :
     tab, h, ref, li : nom court, titre, référence dans le texte du TP, consignes complètes
     task()          : la consigne du moment ; win() : ce qu'il faut retenir quand l'étape est réussie
     scene()         : { cam: { pts, el }, world, over(o) } pour la paillasse en 3D ; svg() : un graphique ; mount(boite) : une scène à part
     views()         : ce que voit l'œil ({ cap, eye, meter, flat }) ou une loupe ({ cap, svg })
     ctl(), drag()   : réglages et objets à faire glisser ; pts() : points à faire ; acts() : boutons
     form(), check(), after() : champs à remplir, vérification, suite automatique ; show() : « Me montrer » ; done() */
let S = null, LAB = null;
const step = () => LAB.exps[S.x].steps[S.st[S.x]];

const inp = (id, label) => `<input class="n ${S.ok[id] === true ? 'ok' : S.ok[id] === false ? 'no' : ''}" id="in-${id}" data-in="${id}" value="${S.v[id] ?? ''}" inputmode="decimal" enterkeyhint="go" autocomplete="off" aria-label="${label}">`;
const frac = (a, b) => `<span class="frac"><span>${a}</span><span>${b}</span></span>`;
/* Une ligne « nom = [ ] unité », puis le bouton Vérifier */
const ask = (name, id, unit = '', c = '') => `<div class="eq"${c ? ` style="--c:${c}"` : ''}><label for="in-${id}">${name} =</label>${inp(id, name.replace(/<[^>]+>/g, ''))}${unit ? `<span>${unit}</span>` : ''}</div>`;
const verify = () => `<button class="btn main" data-do="verify">${_('Vérifier', 'Check')}</button>`;
const quiz = (id, q, opts, good, note) => { const c = S.qz[id]; return `<div class="qz"><p>${q}</p><div>${opts.map((o, i) => `<button data-qz="${id}" data-c="${i}" data-g="${good}" class="${c === i ? (i === good ? 'ok' : 'no') : ''}">${o}</button>`).join('')}</div>${c != null ? `<p class="c">${note}</p>` : ''}</div>`; };
const has = id => S.ok[id] === true, val = id => parse(S.v[id]);
const helped = (...ids) => ids.some(i => (S.bad[i] || 0) >= 2); // deux erreurs : la loupe donne plus d'aide

function say(m = '', ok = null) { const f = $('.fb'); f.innerHTML = m; f.className = 'fb' + (ok === true ? ' y' : ok === false ? ' n' : ''); }

function start(def) {
  LAB = def; const old = store.get(def.key); S = old && old.ver === def.ver ? old : fresh();
  const m = document.createElement('main'); m.className = 'lab'; $('.site').after(m); page();
  onLang.push(() => { for (const k in S.v) S.v[k] = lang === 'fr' ? S.v[k].replace('.', ',') : S.v[k].replace(',', '.'); page(); });
  document.addEventListener('click', click);
  document.addEventListener('input', e => { const d = e.target.dataset || {}; if (d.ctl) setCtl(d.ctl, +e.target.value); if (d.in) { S.v[d.in] = e.target.value.trim(); if (S.ok[d.in] != null) { delete S.ok[d.in]; e.target.className = 'n'; } } });
  document.addEventListener('focusin', e => { if (e.target.dataset?.in) lastIn = e.target.dataset.in; });
  document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.dataset?.in) verifyAll(e.target.dataset.in); if (e.key === 'Escape') $('.calc').hidden = true; });
  drags(); addEventListener('pagehide', save); new ResizeObserver(() => { camKey = ''; draw(); }).observe($('main')); document.fonts?.load('600 40px "Zilla Slab"').then(() => { SCENE.forget(); draw(); });
}
const fresh = () => ({ ver: LAB.ver, x: 0, st: LAB.exps.map(() => 0), v: {}, ok: {}, bad: {}, qz: {}, seen: S?.seen || {}, flat: false, light: false, ...LAB.fresh() });
const save = () => { store.set(LAB.key, S); const all = LAB.exps.flatMap(x => x.steps), p = store.get('tp-snv-fait') || {}; p[PAGE] = [all.filter(s => s.done()).length, all.length]; store.set('tp-snv-fait', p); };

/* ---------- Page ---------- */
function page() {
  const d = LAB.text(); document.title = d.title + ', TP SNV L1'; vsig = null; camKey = '';
  $('main').innerHTML = `<div class="wrap"><div class="head"><h1>${d.title}</h1><div class="pick" role="group"></div><button class="btn ico" data-do="calc"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><rect x="5" y="3" width="14" height="18"/><path d="M8 7h8M8 12h2M14 12h2M8 16h2M14 16h2"/></svg><span>${_('Calculatrice', 'Calculator')}</span></button><button class="btn ico" data-do="reset"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M5 12a7 7 0 1 0 2.4-5.3M7 3v4h4"/></svg><span>${_('Recommencer', 'Start again')}</span></button></div>
  <ol class="tabs"></ol>
  <div class="task"><p class="big" aria-live="polite"></p><div class="ptsw"></div></div>
  <div class="bench"><div class="stage"><canvas class="c3" role="img"></canvas><svg class="over"></svg><div class="plain" hidden></div><div class="own" hidden></div></div>
   <div class="low"><div class="ctl"></div><div class="opts"></div></div><div class="views"></div><div class="panel"><div class="see"></div><div class="form"></div><div class="dock"><p class="fb" role="status"></p><div class="acts"></div></div></div></div>
  <details class="full"><summary>${_('Toutes les consignes de cette étape', 'All the instructions for this step')}</summary><div class="do"></div></details>
  <section class="sect"><h2>${_('Cahier de mesures', 'Lab book')}</h2><div class="book"></div><p style="margin-top:14px"><button class="btn" data-do="copy">${_('Copier le cahier', 'Copy the lab book')}</button></p></section>
  <section class="sect"><h2>${_('Comprendre en partant de zéro', 'Understand it from the beginning')}</h2><dl class="words">${d.words.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl><div class="why"></div>
  <div class="notes"><div><h3>${_('Ce qui est réel, ce qui est simplifié', 'What is real, what is simplified')}</h3><p>${_('Entraînement virtuel : le vrai TP se fait au laboratoire, avec vos propres mesures. ', 'Virtual practice: the real TP is done in the laboratory, with your own measurements. ')}${d.real}</p></div><div><h3>Sources</h3><p>${d.src}</p></div></div></section></div>${calcHtml()}`;
  build();
}
function build() {
  const s = step(), X = LAB.exps[S.x]; busy = 0;
  $('.pick').innerHTML = LAB.exps.length > 1 ? LAB.exps.map((x, i) => `<button data-x="${i}" aria-pressed="${i === S.x}">${x.name()}</button>`).join('') : ''; $('.pick').hidden = LAB.exps.length < 2;
  $('.do').innerHTML = `<h3>${s.h()}</h3><p class="ref">${s.ref()}</p><ol>${s.li().map(t => `<li>${t}</li>`).join('')}</ol>`;
  $('.why').innerHTML = X.why().map(([h, ...p]) => `<div><h3>${h}</h3>${p.map(q => `<p>${q}</p>`).join('')}</div>`).join('');
  if (s.mount) s.mount();
  say(''); refresh();
}
/* Tout sauf le dessin */
function refresh() { controls(); form(); tabs(); draw(); book(); }
function tabs() {
  $('.tabs').innerHTML = LAB.exps[S.x].steps.map((s, i) => `<li><button data-st="${i}" class="${s.done() ? 'ok' : ''}"${i === S.st[S.x] ? ' aria-current="step"' : ''}>${i + 1}. ${s.tab()}</button></li>`).join('');
  const a = $('.tabs [aria-current]'), t = $('.tabs'); if (t.scrollWidth > t.clientWidth) t.scrollLeft = a.offsetLeft - t.offsetLeft - 60; acts();
}
function acts() {
  const s = step(), n = LAB.exps[S.x].steps.length, i = S.st[S.x], d = s.done(), a = s.acts ? s.acts() : [];
  $('.panel .acts').innerHTML = a.map(b => `<button class="btn ${b.main ? 'main' : ''}" data-act="${b.id}">${b.label}</button>`).join('') + (d && i < n - 1 ? `<button class="btn main" data-do="next">${_('Étape suivante', 'Next step')}</button>` : d && S.x < LAB.exps.length - 1 ? `<button class="btn main" data-do="nextx">${LAB.exps[S.x + 1].name()}</button>` : '') + (s.show && !d ? `<button class="btn help" data-do="show">${_('Me montrer', 'Show me')}</button>` : '');
  $('.opts').innerHTML = (s.scene && s.scene().cam.el !== 90 && SCENE.ok ? `<button data-do="flat" aria-pressed="${!!S.flat}">${S.flat ? _('Vue 3D', '3D view') : _('Vue de dessus', 'Top view')}</button>` : '') + (s.light ? `<button data-do="light" aria-pressed="${!!S.light}">${S.light ? _('Cacher la lumière', 'Hide the light') : _('Montrer la lumière', 'Show the light')}</button>` : '') + (s.opts ? s.opts() : '');
}
function form() {
  const s = step(), p = s.pts && s.pts();
  $('.ptsw').innerHTML = p ? `<div class="pts" role="group">${Array.from({ length: p.n }, (_u, k) => `<button data-pt="${k}" class="${p.ok(k) ? 'ok' : ''}" aria-pressed="${k === p.cur}">${p.label(k)}</button>`).join('')}</div>` : '';
  lastForm = s.form ? s.form() : ''; $('.form').innerHTML = lastForm; const f = $$('.form input[data-in]'), v = $('.form [data-do=verify]'); if (v && f.length && f.every(e => has(e.dataset.in))) v.hidden = true; words();
}
let lastForm = '';
/* Consigne du moment */
function words() { const s = step(), t = s.done() && s.win ? s.win() : s.task(), b = $('.task .big'); if (b.innerHTML !== t) b.innerHTML = t; $('.task').classList.toggle('won', !!(s.done() && s.win)); }
let ctlSig = '';
function controls() {
  const c = step().ctl ? step().ctl() : []; ctlSig = c.map(k => k.id).join();
  $('.ctl').innerHTML = c.map(k => `<div class="row"><label for="c-${k.id}">${k.label}</label><button data-nudge="${k.id}" data-d="-1" aria-label="${k.label}, ${_('moins', 'less')}">−</button><input type="range" id="c-${k.id}" data-ctl="${k.id}" min="${k.min}" max="${k.max}" step="${k.step}" value="${k.get()}"><button data-nudge="${k.id}" data-d="1" aria-label="${k.label}, ${_('plus', 'more')}">+</button></div>`).join('');
}
const ctl = id => step().ctl && step().ctl().find(c => c.id === id);
function setCtl(id, v) { const c = ctl(id); if (!c) return; c.set(clamp(v, c.min, c.max)); moved(); }
function sync() { const c = step().ctl ? step().ctl() : []; if (c.map(k => k.id).join() !== ctlSig) return controls(); c.forEach(k => { const e = $('#c-' + k.id); if (e) e.value = k.get(); }); }
/* Après un mouvement : dessin, consigne, et étape réussie s'il y a lieu */
let wasDone = false;
function moved() { sync(); draw(); words(); const d = step().done(); if (d !== wasDone || step().live) { wasDone = d; tabs(); if (step().form && step().form() !== lastForm) form(); } }

/* ---------- Dessin ---------- */
let pend = 0, busyT = 0, fast = false, camKey = '', camA = null, camB = null, camT = 0, vsig = null, HAND = [], slow = 0;
function draw() { fast = true; clearTimeout(busyT); busyT = setTimeout(() => { fast = false; if (!pend) pend = requestAnimationFrame(frame); }, 170); if (!pend) pend = requestAnimationFrame(frame); }
function frame() { pend = 0; paint(); }
const quality = () => { const d = Math.min(devicePixelRatio || 1, 2); return fast ? [slow > 3 ? .6 : Math.min(d, 1.25), 1] : [slow > 3 ? Math.min(d, 1.5) : d, slow > 3 ? 1 : 2]; };
function camera(sc, W, H) {
  const el = S.flat || !SCENE.ok ? 90 : sc.cam.el ?? 54, k = [W, H, el, sc.cam.az || 0, JSON.stringify(sc.cam.pts)].join('|');
  if (k !== camKey) { const c = SCENE.fit(sc.cam.pts, el, W, H, sc.cam.az || 0); camA = camKey && !calm.matches && camB ? camNow() : c; camB = c; camT = performance.now(); camKey = k; }
  const c = camNow(); if (performance.now() - camT < 520) draw(); return SCENE.tableCam(c);
}
function camNow() { const u = clamp((performance.now() - camT) / 500, 0, 1), q = u * u * (3 - 2 * u), m = (a, b) => a + (b - a) * q; return { t: [m(camA.t[0], camB.t[0]), m(camA.t[1], camB.t[1])], el: m(camA.el, camB.el), az: m(camA.az, camB.az), D: m(camA.D, camB.D) }; }
function paint() {
  const s = step(), sc = s.scene && s.scene(), st = $('.stage'), c3 = $('.c3'), ov = $('.over'), pl = $('.plain'), t0 = performance.now(); if (!st) return;
  c3.hidden = !sc; ov.style.display = sc || (s.mount && !s.svgNow?.()) ? '' : 'none'; const svg = s.svg && (!s.svgNow || s.svgNow()); pl.hidden = !svg; $('.own').hidden = !s.mount || !!svg; st.classList.toggle('graph', !!svg);
  if (sc) {
    SCENE.init(); const W = st.clientWidth, H = st.clientHeight, [q, ns] = quality(), cam = camera(sc, W, H); VC = { cam, W, H }; if (!(SCENE.ok && SCENE.render(c3, W * q, H * q, cam, sc.world, ns))) SCENE.flat(c3, W * q, H * q, cam, sc.world);
    HAND = []; ov.setAttribute('viewBox', `0 0 ${W} ${H}`); ov.innerHTML = sc.over ? sc.over(overlay(cam, W, H)) : ''; c3.setAttribute('aria-label', s.h().replace(/<[^>]+>/g, ''));
  } else if (svg) pl.innerHTML = s.svg(); else if (s.draw) s.draw(st.clientWidth, st.clientHeight, quality()[0]);
  const V = s.views ? s.views() : [], sig = V.map(v => (v.eye ? 'e' : 's') + (v.meter ? 'm' : '')).join(); $('.bench').classList.toggle('aim', V.some(v => v.eye || v.top)); $('.bench').classList.toggle('solo', !V.length); st.classList.toggle('own3', !!s.mount); if (sig !== vsig) { vsig = sig; $('.views').innerHTML = V.map(v => `<figure class="view"><figcaption></figcaption>${v.eye ? '<canvas role="img"></canvas>' : ''}<div class="body"></div>${v.meter ? '<div class="meter"><i></i><b></b><span></span></div>' : ''}</figure>`).join(''); }
  V.forEach((v, i) => {
    const f = $$('.view')[i]; $('figcaption', f).innerHTML = v.cap;
    if (v.eye) { const cv = $('canvas', f), W = f.clientWidth, H = Math.round(W * .56), [q, ns] = quality(); cv.style.height = H + 'px'; cv.setAttribute('aria-label', v.cap.replace(/<[^>]+>/g, '')); if (SCENE.ok) { SCENE.render(cv, W * q, H * q, SCENE.eyeCam(v.eye.E, v.eye.F, v.eye.zoom), v.eye.world, ns); $('.body', f).innerHTML = ''; } else { cv.hidden = true; $('.body', f).innerHTML = v.flat(); } }
    else $('.body', f).innerHTML = v.svg;
    if (v.meter) { const m = $('.meter', f), k = v.meter; m.className = 'meter' + (k.ok ? ' ok' : ''); $('b', m).style.left = 50 + 46 * clamp(k.v ?? 0, -1, 1) + '%'; $('b', m).hidden = k.v == null; $('span', m).textContent = k.txt; }
  });
  const see = s.see ? s.see() : ''; if ($('.see').innerHTML !== see) $('.see').innerHTML = see;
  if (sc && fast) { const d = performance.now() - t0; slow = clamp(slow + (d > 70 ? 1 : -.5), 0, 8); }
}
/* Dessins posés par-dessus la scène : poignées, rayons, angles */
let VC = null;
function overlay(cam, W, H, Pf) {
  const P = Pf || ((p, z = 0) => SCENE.project(cam, W, H, [p[0], p[1], z])), k = clamp(W / 620, .62, 1.15);
  const o = {
    P, k,
    line: (a, b, c = RED, w = 3, x = '') => line(P(a), P(b), c, w * k, x),
    /* rayon lumineux : halo, trait, grains de lumière qui avancent */
    beam: (pts, c = '#e8411f', w = 3.2, z = .15) => { const d = 'M' + pts.map(p => { const q = P(p, z); return r1(q[0]) + ' ' + r1(q[1]); }).join('L'); return `<path d="${d}" fill="none" stroke="${c}" stroke-opacity=".28" stroke-width="${3.2 * w * k}" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w * k}" stroke-linejoin="round" stroke-linecap="round"/><path class="flow" d="${d}" fill="none" stroke="#fff" stroke-width="${w * .62 * k}" stroke-dasharray="3 24" stroke-linecap="round"/>`; },
    arc: (c, r, a, b, s, w = 3) => { let d = ''; const n = 24; for (let i = 0; i <= n; i++) { const g = a + (b - a) * i / n, q = P([c[0] + r * cos(g), c[1] + r * sin(g)]); d += (i ? 'L' : 'M') + r1(q[0]) + ' ' + r1(q[1]); } return `<path d="${d}" fill="none" stroke="#fff" stroke-width="${(w + 3) * k}" stroke-opacity=".8"/><path d="${d}" fill="none" stroke="${s}" stroke-width="${w * k}"/>`; },
    text: (p, s, c = INK, h = 22, z = 0) => { const q = Array.isArray(p) ? P(p, z) : p; return text([q[0], q[1] + h * k * .34], s, c, h * k); },
    /* étiquette remplie, toujours lisible */
    tag: (p, s, c = INK, z = 0, dx = 0, dy = 0) => { const q = P(p, z), h = 26 * k, w = s.replace(/<[^>]+>/g, '').length * 10.4 * k + 18 * k, x = clamp(q[0] + dx * k, w / 2 + 4, W - w / 2 - 4), y = clamp(q[1] + dy * k, h / 2 + 4, H - h / 2 - 4); return `<g pointer-events="none"><rect x="${r1(x - w / 2)}" y="${r1(y - h / 2)}" width="${r1(w)}" height="${r1(h)}" fill="${c}" stroke="#fff" stroke-opacity=".55" rx="3"/><text x="${r1(x)}" y="${r1(y + 6.5 * k)}" font-size="${r1(18 * k)}" font-weight="600" fill="#fff" text-anchor="middle">${s}</text></g>`; },
    eye: (p, d) => { const q = P(p, 1), u = P([p[0] + d[0], p[1] + d[1]], 1); return `<g transform="translate(${r1(q[0])} ${r1(q[1])}) rotate(${r1(atan2(u[1] - q[1], u[0] - q[0]))}) scale(${r1(1.25 * k * 10) / 10})" pointer-events="none"><path d="M18 0Q4-17-15-14Q-8 0-15 14Q4 17 18 0Z" fill="#fff" stroke="${INK}" stroke-width="2.6"/><ellipse cx="8" cy="0" rx="4.6" ry="7.6" fill="#2f7fb8"/><ellipse cx="10" cy="0" rx="2.4" ry="4" fill="#0b1322"/></g>`; },
    /* poignée à faire glisser, avec une aide la première fois */
    handle: (p, name, tip = '', z = 0, r = 30) => { const q = P(p, z); HAND.push([q, name]); const R = Math.max(24, r * k); let s = `<circle cx="${r1(q[0])}" cy="${r1(q[1])}" r="${r1(R)}" fill="#fff" fill-opacity=".001" stroke="#e07b00" stroke-width="${3 * k}" stroke-dasharray="7 5" data-drag="${name}"/>`; if (tip && !S.seen[name]) { const up = q[1] > H * .74, y = q[1] + (up ? -1 : 1) * (R + 26 * k), w = tip.length * 8.6 * k + 26 * k, x = clamp(q[0], w / 2 + 6, W - w / 2 - 6); s += `<circle class="ping" cx="${r1(q[0])}" cy="${r1(q[1])}" r="${r1(R)}" fill="none" stroke="#e07b00" stroke-width="4" pointer-events="none"/><g class="tip" pointer-events="none"><path d="M${r1(q[0] - 8)} ${r1(y)}L${r1(q[0])} ${r1(q[1] + (up ? -1 : 1) * (R + 5))}L${r1(q[0] + 8)} ${r1(y)}Z" fill="#e07b00"/><rect x="${r1(x - w / 2)}" y="${r1(y - 17 * k)}" width="${r1(w)}" height="${r1(34 * k)}" rx="4" fill="#e07b00"/><text x="${r1(x)}" y="${r1(y + 6 * k)}" font-size="${r1(17.5 * k)}" font-weight="600" fill="#fff" text-anchor="middle">${tip}</text></g>`; } return s; }
  }; return o;
}
function book() { $('.book').innerHTML = LAB.book() || `<p class="c">${_('Vos mesures et le détail des calculs s’écriront ici.', 'Your measurements and the calculations will be written here.')}</p>`; save(); }

/* ---------- Actions ---------- */
let busy = 0;
function later(f, t = 900) { const k = ++busy; setTimeout(() => { if (k === busy) { f(); refresh(); } }, calm.matches ? 30 : t); }
function click(e) {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.x != null) go(+d.x, null); else if (d.st != null) { S.st[S.x] = +d.st; stopShow(); build(); $(`[data-st="${d.st}"]`).focus({ preventScroll: true }); }
  else if (d.pt != null) { stopShow(); step().pts().pick(+d.pt); say(''); refresh(); $(`[data-pt="${d.pt}"]`)?.focus({ preventScroll: true }); }
  else if (d.nudge) { const c = ctl(d.nudge); if (c) setCtl(d.nudge, +(c.get() + d.d * (c.fine || c.step)).toFixed(6)); }
  else if (d.act) { stopShow(); (step().acts().find(a => a.id === d.act) || {}).run?.(); refresh(); }
  else if (d.opt) { stopShow(); step().opt(d.opt); refresh(); }
  else if (d.qz) { S.qz[d.qz] = +d.c; refresh(); }
  else if (d.do === 'verify') verifyAll();
  else if (d.do === 'reset') { S = fresh(); stopShow(); build(); }
  else if (d.do === 'next') { S.st[S.x]++; stopShow(); build(); up(); } else if (d.do === 'nextx') { go(S.x + 1, 0); up(); }
  else if (d.do === 'show') show(); else if (d.do === 'flat') { S.flat = !S.flat; acts(); draw(); } else if (d.do === 'light') { S.light = !S.light; acts(); draw(); }
  else if (d.do === 'copy') navigator.clipboard?.writeText($('.book').innerText).then(() => { b.textContent = _('Cahier copié', 'Lab book copied'); }, () => { b.textContent = _('Copie bloquée : sélectionnez le texte', 'Copy blocked: select the text'); });
  else if (d.do === 'calc') { const c = $('.calc'); c.hidden = !c.hidden; if (!c.hidden) $('.calc input').focus(); } else if (d.k != null) key(d.k);
}
const go = (x, st) => { S.x = x; if (st != null) S.st[x] = st; stopShow(); build(); };
const up = () => { const t = $('.tabs').getBoundingClientRect().top; if (t < 0 || t > innerHeight * .5) $('.head').scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth' }); };

/* Vérifie tous les champs visibles. Un champ vide : on y place le curseur. */
function verifyAll(from) {
  const f = $$('.form input[data-in]'); if (from) { const e = f.find(x => x.dataset.in === from), n = f[f.indexOf(e) + 1]; if (e.value.trim() && n && !n.value.trim()) return n.focus(); }
  say(''); let last = null, bad = null, empty = null; for (const e of f) { if (!e.value.trim()) { empty = empty || e; continue; } if (S.ok[e.dataset.in] !== true) { check(e.dataset.in, e.value); if (S.ok[e.dataset.in] !== true) bad = bad || e; last = e; } }
  if (!last && empty) say(_('Écrivez d’abord votre valeur.', 'Type your value first.'), false); const t = [$('.fb').innerHTML, $('.fb').className]; refresh(); if (last) { $('.fb').innerHTML = t[0]; $('.fb').className = t[1]; }
  const id = (bad || empty)?.dataset.in; if (id && !matchMedia('(pointer:coarse)').matches) $('#in-' + id)?.focus({ preventScroll: true }); if (!bad && !empty && step().after) later(() => step().after());
}
function check(id, raw) {
  S.v[id] = String(raw).trim(); if (!S.v[id]) { delete S.ok[id]; return; } const v = parse(raw); if (v == null) { S.ok[id] = false; return say(_('Écrivez un nombre, par exemple 12,5.', 'Type a number, for example 12.5.'), false); }
  const r = step().check(id, v); if (r.ok == null) delete S.ok[id]; else S.ok[id] = r.ok; if (r.ok === false) S.bad[id] = (S.bad[id] || 0) + 1; if (r.ok !== true || $('.fb').className !== 'fb n') say(r.msg, r.ok);
}

/* « Me montrer » : fait devant l'étudiant la suite de l'étape, pour le point en cours seulement */
let anim = 0; const calm = matchMedia('(prefers-reduced-motion:reduce)'), stopShow = () => { anim++; busy++; };
const wait = t => new Promise(r => setTimeout(r, calm.matches ? 20 : t));
async function glide(id, to, my, T = 1100) {
  const c = ctl(id); if (!c) return; const a = c.get(), t0 = performance.now(); if (calm.matches) T = 1;
  while (my === anim) { const k = clamp((performance.now() - t0) / T, 0, 1), q = k * k * (3 - 2 * k); ctl(id).set(a + (to - a) * q); sync(); draw(); words(); if (k === 1) break; await new Promise(r => setTimeout(r, 16)); }
}
async function show() { stopShow(); const my = anim; say(''); await step().show(my, () => my === anim); if (my === anim) refresh(); }
function fill(id, v) { check(id, lang === 'fr' ? String(v).replace('.', ',') : String(v)); const t = [$('.fb').innerHTML, $('.fb').className]; refresh(); $('.fb').innerHTML = t[0]; $('.fb').className = t[1]; }

/* ---------- Glisser dans la scène ---------- */
function drags() {
  let on = null, grab = [0, 0];
  const at = e => { const r = $('.stage').getBoundingClientRect(); return [e.clientX - r.left - $('.stage').clientLeft, e.clientY - r.top - $('.stage').clientTop]; };
  const plain = e => { const s = $('.plain svg'), m = s.getScreenCTM().inverse(), p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m); return [p.x, p.y]; };
  const move = e => { if (on.svg) step().drag(on.n, plain(e)); else if (step().px && !on.svg) step().px(on.n, at(e), on); else { const q = at(e); step().drag(on.n, SCENE.unproject(VC.cam, VC.W, VC.H, [q[0] - grab[0], q[1] - grab[1]])); } moved(); };
  document.addEventListener('pointerdown', e => {
    if (!e.target.closest('.stage') || e.target.closest('button')) return; let n = e.target.dataset?.drag; const inPlain = !!e.target.closest('.plain'); if (!n && inPlain) return; if (!n && step().orbit) { const q = at(e), h = HAND.map(([p, k]) => [Math.hypot(p[0] - q[0], p[1] - q[1]), k]).sort((a, b) => a[0] - b[0])[0]; n = h && h[0] < 44 ? h[1] : 'orbit'; }
    if (!n && step().scene && e.pointerType === 'mouse') { const q = at(e), h = HAND.map(([p, k]) => [Math.hypot(p[0] - q[0], p[1] - q[1]), k, p]).sort((a, b) => a[0] - b[0])[0]; if (h && h[0] < 60) n = h[1]; } if (!n) return;
    on = { n, svg: inPlain, q: at(e) }; if (!inPlain) { const q = at(e), h = HAND.find(x => x[1] === n); grab = h ? [q[0] - h[0][0], q[1] - h[0][1]] : [0, 0]; } S.seen[n] = 1; stopShow(); if (step().px && !inPlain) step().px(n, at(e), on, true); e.preventDefault(); document.body.classList.add('drag');
  });
  addEventListener('pointermove', e => { if (on) move(e); }); document.addEventListener('touchmove', e => { if (on) e.preventDefault(); }, { passive: false });
  for (const t of ['pointerup', 'pointercancel']) addEventListener(t, () => { if (on) { on = null; document.body.classList.remove('drag'); if (step().drop) step().drop(); refresh(); } });
}

/* ---------- Calculatrice en degrés ---------- */
let lastIn = null;
const KEYS = ['sin(', 'asin(', '√(', '(', ')', '7', '8', '9', '÷', '⌫', '4', '5', '6', '×', 'C', '1', '2', '3', '−', '²', '0', ',', '+', '='];
const calcHtml = () => `<div class="calc" hidden role="dialog" aria-label="${_('Calculatrice en degrés', 'Calculator in degrees')}"><div class="ct"><b>${_('Calculatrice (degrés)', 'Calculator (degrees)')}</b><button data-do="calc" aria-label="${_('Fermer', 'Close')}">✕</button></div><input aria-label="${_('Calcul', 'Calculation')}" autocomplete="off" spellcheck="false"><p class="cr" aria-live="polite">&nbsp;</p><div class="ck">${KEYS.map(k => `<button data-k="${k}">${k === ',' && lang === 'en' ? '.' : k}</button>`).join('')}<button data-k="put" class="put">${_('Mettre dans la case', 'Put in the box')}</button></div></div>`;
/* Analyse l'expression : + − × ÷ ² √ sin cos tan asin acos atan, angles en degrés */
function calc(s) {
  const t = s.toLowerCase().replace(/\s/g, '').replace(/,/g, '.').replace(/[−–]/g, '-').replace(/[×x]/g, '*').replace(/[÷:]/g, '/').replace(/°/g, '').match(/asin|acos|atan|sin|cos|tan|√|\d*\.?\d+|[-+*/()²^]/g); if (!t || t.join('') !== s.toLowerCase().replace(/\s/g, '').replace(/,/g, '.').replace(/[−–]/g, '-').replace(/[×x]/g, '*').replace(/[÷:]/g, '/').replace(/°/g, '')) return null; let i = 0;
  const F = { sin, cos, tan, asin, acos: x => Math.acos(x) / RAD, atan, '√': Math.sqrt }, sum = () => { let v = mul(); while (t[i] === '+' || t[i] === '-') v = t[i++] === '+' ? v + mul() : v - mul(); return v; }, mul = () => { let v = un(); while (t[i] === '*' || t[i] === '/' || (t[i] && /^[(√a-z\d]/.test(t[i]))) v = t[i] === '/' ? (i++, v / un()) : (t[i] === '*' && i++, v * un()); return v; };
  const un = () => t[i] === '-' ? (i++, -un()) : pw(), pw = () => { let v = at(); while (t[i] === '²' || t[i] === '^') v = t[i++] === '²' ? v * v : v ** un(); return v; }, at = () => { const k = t[i++]; if (k === '(') { const v = sum(); if (t[i] === ')') i++; return v; } if (F[k]) { if (t[i] === '(') { i++; const v = sum(); if (t[i] === ')') i++; return F[k](v); } return F[k](at()); } return parseFloat(k); };
  const v = sum(); return i === t.length && isFinite(v) ? v : null;
}
const res = v => num(+v.toPrecision(7), Math.min(5, (String(+v.toPrecision(7)).split('.')[1] || '').length));
function key(k) {
  const e = $('.calc input'), r = $('.cr'), p = e.selectionStart ?? e.value.length;
  if (k === 'C') { e.value = ''; r.innerHTML = '&nbsp;'; } else if (k === '⌫') { const m = e.value.slice(0, p).match(/(asin\(|sin\(|√\(|.)$/); if (m) { e.value = e.value.slice(0, p - m[0].length) + e.value.slice(p); e.setSelectionRange(p - m[0].length, p - m[0].length); } }
  else if (k === '=' || k === 'put') { const v = calc(e.value); r.textContent = v == null ? _('Calcul incomplet', 'Incomplete calculation') : '= ' + res(v); if (k === 'put' && v != null) { const f = $(`.form input[data-in="${lastIn}"]`) || $$('.form input[data-in]').find(x => !x.value) || $('.form input[data-in]'); if (f) { f.value = num(+v.toFixed(PAGE === 3 ? 4 : 2), PAGE === 3 ? 4 : 2).replace('−', '-'); S.v[f.dataset.in] = f.value; f.focus(); $('.calc').hidden = true; } } }
  else { const c = k === ',' ? (lang === 'fr' ? ',' : '.') : k; e.setRangeText(c, p, e.selectionEnd ?? p, 'end'); } if (!matchMedia('(pointer:coarse)').matches && k !== 'put') e.focus(); else if (k !== 'put') e.blur();
}
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.closest?.('.calc')) key('='); });

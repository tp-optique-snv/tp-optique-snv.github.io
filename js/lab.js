/* Moteur commun aux trois TP : étapes, réglages, tableau à remplir, vérification, cahier.
   Une étape est un objet : tab, h, ref, li, stage, views, see, ctl, pts, acts, form, check, show, drag, done. */
let S = null, LAB = null;
const step = () => LAB.exps[S.x].steps[S.st[S.x]];

/* Champ à remplir ; sa vérification se fait dans step().check */
const inp = (id, label) => `<input class="n ${S.ok[id] === true ? 'ok' : S.ok[id] === false ? 'no' : ''}" data-in="${id}" value="${S.v[id] ?? ''}" inputmode="decimal" autocomplete="off" aria-label="${label}">`;
const frac = (a, b) => `<span class="frac"><span>${a}</span><span>${b}</span></span>`;
const quiz = (id, q, opts, good, note) => { const c = S.qz[id]; return `<div class="qz"><p>${q}</p><div>${opts.map((o, i) => `<button data-qz="${id}" data-c="${i}" data-g="${good}" class="${c === i ? (i === good ? 'ok' : 'no') : ''}">${o}</button>`).join('')}</div>${c != null ? `<p class="c">${note}</p>` : ''}</div>`; };
const has = id => S.ok[id] === true, val = id => parse(S.v[id]);

function say(m = '', ok = null) { const f = $('.fb'); f.innerHTML = m; f.className = 'fb' + (ok === true ? ' y' : ok === false ? ' n' : ''); }

function start(def) {
  LAB = def;
  const old = store.get(def.key); S = old && old.ver === def.ver ? old : fresh();
  const m = document.createElement('main'); $('.site').after(m); page(); onLang.push(() => { for (const k in S.v) S.v[k] = lang === 'fr' ? S.v[k].replace('.', ',') : S.v[k].replace(',', '.'); page(); });
  document.addEventListener('click', click); document.addEventListener('change', change);
  document.addEventListener('input', e => { const c = e.target.dataset?.ctl; if (c) setCtl(c, +e.target.value); });
  document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches?.('input.n')) e.target.blur(); });
  drags(); addEventListener('pagehide', save);
}
const fresh = () => ({ ver: LAB.ver, x: 0, st: LAB.exps.map(() => 0), v: {}, ok: {}, qz: {}, ...LAB.fresh() });
const save = () => store.set(LAB.key, S);

/* Page complète : reconstruite au chargement et au changement de langue */
function page() {
  const d = LAB.text();
  document.title = d.title + ', TP SNV L1';
  $('main').innerHTML = `<p class="rappel"><span class="wrap" style="display:block">${_('<b>Entraînement virtuel</b> pour préparer la séance. Le vrai TP se fait au laboratoire, avec vos propres mesures.', '<b>Virtual practice</b> to prepare the session. The real TP is done in the laboratory, with your own measurements.')}</span></p>
  <div class="wrap"><div class="head"><h1>${d.title}</h1><div class="pick" role="group"></div><button class="btn" data-do="reset">${_('Recommencer', 'Start again')}</button></div>
  <ol class="tabs"></ol>
  <div class="bench"><div class="stage"></div><div class="side"><div class="do"></div><div class="ptsw"></div><div class="vtop"></div><p class="see"></p><div class="ctl"></div><div class="tools acts"></div><div class="views"></div><div class="form"></div><div class="last acts"></div><p class="fb" role="status"></p></div></div>
  <section class="sect"><h2>${_('Cahier de mesures', 'Lab book')}</h2><div class="book"></div><p style="margin-top:14px"><button class="btn" data-do="copy">${_('Copier le cahier', 'Copy the lab book')}</button></p></section>
  <section class="sect"><h2>${_('Comprendre en partant de zéro', 'Understand it from the beginning')}</h2><dl class="words">${d.words.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl><div class="why"></div>
  <div class="notes"><div><h3>${_('Ce qui est réel, ce qui est simplifié', 'What is real, what is simplified')}</h3><p>${d.real}</p></div><div><h3>Sources</h3><p>${d.src}</p></div></div></section></div>`;
  build();
}

/* Tout ce qui dépend de l'étape */
function build(keep) {
  const s = step(), X = LAB.exps[S.x];
  $('.pick').innerHTML = LAB.exps.length > 1 ? LAB.exps.map((x, i) => `<button data-x="${i}" aria-pressed="${i === S.x}">${x.name()}</button>`).join('') : ''; $('.pick').hidden = LAB.exps.length < 2;
  $('.do').innerHTML = `<h2>${s.h()}</h2><p class="ref">${s.ref()}</p><ol>${s.li().map(t => `<li>${t}</li>`).join('')}</ol>`;
  $('.why').innerHTML = X.why().map(([h, ...p]) => `<div><h3>${h}</h3>${p.map(q => `<p>${q}</p>`).join('')}</div>`).join('');
  controls(); form(); tabs(); draw(); book(); if (!keep) say(s.hint ? s.hint() : '');
}
function tabs() {
  const st = LAB.exps[S.x].steps;
  $('.tabs').innerHTML = st.map((s, i) => `<li><button data-st="${i}" class="${s.done() ? 'ok' : ''}"${i === S.st[S.x] ? ' aria-current="step"' : ''}>${i + 1}. ${s.tab()}</button></li>`).join('');
  acts();
}
function acts() {
  const s = step(), n = LAB.exps[S.x].steps.length, i = S.st[S.x], a = (s.acts ? s.acts() : []);
  $('.tools').innerHTML = a.map(b => `<button class="btn ${b.main ? 'main' : ''}" data-act="${b.id}">${b.label}</button>`).join('');
  $('.last').innerHTML =
    (s.show && !s.done() ? `<button class="btn" data-do="show">${_('Me montrer', 'Show me')}</button>` : '') + (s.done() && i < n - 1 ? `<button class="btn main" data-do="next">${_('Étape suivante', 'Next step')}</button>` : '');
}
function form() {
  const s = step(), p = s.pts && s.pts();
  $('.ptsw').innerHTML = p ? `<div class="pts" role="group">${Array.from({ length: p.n }, (_u, k) => `<button data-pt="${k}" class="${p.ok(k) ? 'ok' : ''}" aria-pressed="${k === p.cur}">${p.label(k)}</button>`).join('')}</div>` : '';
  $('.form').innerHTML = s.form ? s.form() : '';
}
function controls() {
  const c = step().ctl ? step().ctl() : [];
  $('.ctl').innerHTML = c.map(k => `<div class="row"><label for="c-${k.id}">${k.label}</label><button data-nudge="${k.id}" data-d="-1" aria-label="${k.label}, ${_('moins', 'less')}"${k.off ? ' disabled' : ''}>−</button><input type="range" id="c-${k.id}" data-ctl="${k.id}" min="${k.min}" max="${k.max}" step="${k.step}" value="${k.get()}"${k.off ? ' disabled' : ''}><button data-nudge="${k.id}" data-d="1" aria-label="${k.label}, ${_('plus', 'more')}"${k.off ? ' disabled' : ''}>+</button></div>`).join('');
}
const ctl = id => step().ctl().find(c => c.id === id);
function setCtl(id, v) { const c = ctl(id); if (!c || c.off) return; c.set(clamp(v, c.min, c.max)); sync(); draw(); }
function sync() { (step().ctl ? step().ctl() : []).forEach(c => { const e = $('#c-' + c.id); if (e) e.value = c.get(); }); }

/* Dessins : refaits à chaque mouvement */
let pend = 0;
function draw() { if (!pend) pend = requestAnimationFrame(() => { pend = 0; paint(); }); }
function paint() {
  const s = step(); $('.stage').innerHTML = s.stage(); $('.stage').className = 'stage';
  const V = s.views ? s.views() : [], fig = v => `<figure class="view"><figcaption>${v.cap}</figcaption>${v.svg}</figure>`;
  $('.vtop').innerHTML = V.filter(v => v.top).map(fig).join(''); $('.views').innerHTML = V.filter(v => !v.top).map(fig).join('');
  const t = s.see ? s.see() : ''; $('.see').hidden = !t; if ($('.see').innerHTML !== t) $('.see').innerHTML = t;
}
function book() { $('.book').innerHTML = LAB.book() || `<p class="c">${_('Vos mesures et le détail des calculs s’écriront ici.', 'Your measurements and the calculations will be written here.')}</p>`; save(); }

function click(e) {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.x != null) { S.x = +d.x; anim++; build(); }
  else if (d.st != null) { S.st[S.x] = +d.st; anim++; build(); $(`[data-st="${d.st}"]`).focus(); }
  else if (d.pt != null) { anim++; step().pts().pick(+d.pt); form(); draw(); $(`[data-pt="${d.pt}"]`)?.focus(); say(''); }
  else if (d.nudge) { const c = ctl(d.nudge); if (c) { setCtl(d.nudge, +(c.get() + d.d * (c.fine || c.step)).toFixed(6)); } }
  else if (d.act) { step().acts().find(a => a.id === d.act)?.run(); refresh(); }
  else if (d.qz) { S.qz[d.qz] = +d.c; form(); tabs(); book(); }
  else if (d.do === 'reset') { S = fresh(); anim++; build(); }
  else if (d.do === 'next') { S.st[S.x]++; build(); $('.tabs').scrollIntoView({ block: 'nearest' }); }
  else if (d.do === 'show') show();
  else if (d.do === 'copy') navigator.clipboard?.writeText($('.book').innerText).then(() => { b.textContent = _('Cahier copié', 'Lab book copied'); }, () => { b.textContent = _('Copie bloquée : sélectionnez le texte', 'Copy blocked: select the text'); });
}
/* Après une action : garde le message affiché */
function refresh() { controls(); form(); tabs(); draw(); book(); }
function change(e) {
  const id = e.target.dataset?.in; if (!id) return; check(id, e.target.value);
  const i = e.target; i.className = 'n ' + (S.ok[id] === true ? 'ok' : S.ok[id] === false ? 'no' : ''); tabs(); draw(); book();
}
function check(id, raw) {
  S.v[id] = String(raw).trim(); if (!S.v[id]) { delete S.ok[id]; say(''); return; }
  const v = parse(raw); if (v == null) { S.ok[id] = false; say(_('Écrivez un nombre, par exemple 12,5.', 'Type a number, for example 12.5.'), false); return; }
  const r = step().check(id, v); if (r.ok == null) delete S.ok[id]; else S.ok[id] = r.ok; say(r.msg, r.ok);
}

/* « Me montrer » : l'étape renvoie une liste d'actions ; glide déplace un réglage doucement */
let anim = 0;
const calm = matchMedia('(prefers-reduced-motion:reduce)');
const wait = t => new Promise(r => setTimeout(r, calm.matches ? 60 : t));
async function glide(id, to, my) {
  const c = ctl(id), a = c.get(), t0 = performance.now(), T = calm.matches ? 1 : 900;
  while (my === anim) { const k = clamp((performance.now() - t0) / T, 0, 1), q = k * k * (3 - 2 * k); ctl(id).set(a + (to - a) * q); sync(); paint(); if (k === 1) break; await new Promise(r => setTimeout(r, 16)); }
}
async function show() { const my = ++anim; await step().show(my, () => my === anim); if (my === anim) refresh(); }
/* Remplit un champ comme le ferait l'étudiant */
function fill(id, v) { check(id, lang === 'fr' ? String(v).replace('.', ',') : String(v)); form(); tabs(); draw(); book(); }

/* Glisser directement sur le dessin */
function drags() {
  let on = null; const at = e => { const s = $('.stage svg'), m = s.getScreenCTM().inverse(), p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m); return [p.x, p.y]; };
  document.addEventListener('pointerdown', e => { const d = e.target.dataset?.drag; if (!d || !e.target.closest('.stage')) return; on = d; anim++; e.preventDefault(); });
  addEventListener('pointermove', e => { if (!on) return; step().drag(on, at(e)); sync(); draw(); });
  document.addEventListener('touchmove', e => { if (on) e.preventDefault(); }, { passive: false });
  for (const t of ['pointerup', 'pointercancel']) addEventListener(t, () => { if (on) { on = null; save(); } });
}

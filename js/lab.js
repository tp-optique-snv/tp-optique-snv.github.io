/* Moteur commun aux quatre TP : phrase de l'énoncé, consigne du moment, scène, réglages, mesures, énoncé à remplir.
   Tous les réglages de l'étape restent affichés ; celui dont on a besoin maintenant est signalé en orange.
   Une étape est un objet :
     num, tab, h, ref, li : numéro de l'énoncé, nom court, titre, référence dans le texte du TP, consignes complètes
     en()            : la phrase de l'énoncé qui correspond au geste du moment
     task()          : la consigne du moment ; win() : ce qu'il faut retenir quand l'étape est réussie ; now() : réglages à signaler
     scene()         : { cam: { pts, el }, world, over(o) } pour la paillasse en 3D ; svg() : un graphique
     views()         : ce que voit l'œil ({ cap, eye, meter, flat }) ou une loupe ({ cap, svg })
     ctl(), drag()   : réglages et objets à faire glisser ; pts() : points à faire ; acts() : boutons ; opts() : affichage
     form(), check(), after() : champs à remplir, vérification, suite automatique ; show() : « Me montrer » ; done()
   Un TP fournit aussi sheet() : le texte de l'énoncé, et live() : ce qui s'y remplit tout seul ;
   bar() : choix en haut de page ; bench() et paint() : sa propre paillasse (TP 3). */
let S = null, LAB = null;
const step = () => LAB.exps[S.x].steps[S.st[S.x]];

const inp = (id, label, x = '') => `<input class="n ${S.ok[id] === true ? 'ok' : S.ok[id] === false ? 'no' : ''}" id="in-${id}" data-in="${id}" value="${esc(S.v[id] ?? '')}" inputmode="decimal" enterkeyhint="go" autocomplete="off" aria-label="${label}"${x}>`;
/* Une ligne « nom = [ ] unité », puis le bouton Vérifier */
const ask = (name, id, unit = '', c = '') => `<div class="eq"${c ? ` style="--c:${c}"` : ''}><label for="in-${id}">${name} =</label>${inp(id, name.replace(/<[^>]+>/g, ''))}${unit ? `<span>${unit}</span>` : ''}</div>`;
const verify = () => `<button class="btn main" data-do="verify">${_('Vérifier', 'Check')}</button>`;
const quiz = (id, q, opts, good, note) => { const c = S.qz[id]; return `<div class="qz"><p>${q}</p><div>${opts.map((o, i) => `<button data-qz="${id}" data-c="${i}" data-g="${good}" class="${c === i ? (i === good ? 'ok' : 'no') : ''}">${o}</button>`).join('')}</div>${c === good ? `<p class="c">${note}</p>` : c != null ? `<p class="c">${_('Pas encore : regardez de nouveau le dessin et vos mesures.', 'Not yet: look at the drawing and your measurements again.')}</p>` : ''}</div>`; };
const has = id => S.ok[id] === true, val = id => parse(S.v[id]);
const helped = (...ids) => ids.some(i => (S.bad[i] || 0) >= 2); // deux erreurs : la loupe donne plus d'aide
/* Équation avec les valeurs de l'étudiant */
const calcul = t => `<div class="ef">${tex(t, true)}</div>`, tv = id => String(S.v[id] ?? '').replace(',', '{,}');
/* Choix entre plusieurs boutons : [[valeur, texte], …] ; id sert aussi à signaler le réglage */
const seg = (id, label, list, cur) => `<div class="grp" data-seg="${id}">${label ? `<span>${label}</span>` : ''}<div class="seg" role="group"${label ? ` aria-label="${label.replace(/<[^>]+>/g, '')}"` : ''}>${list.map(([v, t]) => `<button data-opt="${id}${v}" aria-pressed="${String(v) === String(cur)}">${t}</button>`).join('')}</div></div>`;
/* Tableau de mesures : une ligne par point ; on peut écrire dans n'importe quelle case, le dessin suit */
const table = ({ n, cur, lab, cols, more }) => `<table class="tm"><tr><th></th>${cols.map(c => `<th${c.c ? ` style="--c:${c.c}"` : ''}>${c.h}</th>`).join('')}${more ? `<th>${more.h}</th>` : ''}</tr>${Array.from({ length: n }, (_u, k) => `<tr data-row="${k}"${k === cur ? ' class="on"' : ''}><th><button data-pt="${k}">${lab(k)}</button></th>${cols.map(c => `<td>${c.id ? inp(c.id(k), lab(k).replace(/<[^>]+>/g, '') + ', ' + c.h.replace(/<[^>]+>/g, ''), ` data-k="${k}"`) : c.v(k)}</td>`).join('')}${more ? `<td>${more.v(k)}</td>` : ''}</tr>`).join('')}</table>`;

/* Tableau de l'énoncé : une colonne par point, une ligne par grandeur. rows : { h : nom dans l'énoncé, s : nom court pour téléphone, c : couleur, id(k) : case à remplir, ou v(k) : valeur affichée } */
const plain = t => t.replace(/<[^>]+>/g, ''), cells = (n, f) => Array.from({ length: n }, (_u, k) => f(k)).join('');
const grid = ({ n, cur, lab, head, rows }) => `<div class="hzw"><table class="tm hz"><tr><th>${head}</th>${cells(n, k => `<th data-col="${k}"${k === cur ? ' class="on"' : ''}><button data-pt="${k}">${lab(k)}</button></th>`)}</tr>${rows.map(r => `<tr><th${r.c ? ` style="--c:${r.c}"` : ''}><span class="lg">${r.h}</span><span class="sm">${r.s || r.h}</span></th>${cells(n, k => `<td data-col="${k}"${k === cur ? ' class="on"' : ''}>${r.id ? inp(r.id(k), plain(lab(k)) + ', ' + plain(r.s || r.h), ` data-k="${k}"`) : r.v(k)}</td>`)}</tr>`).join('')}</table></div>`;
/* Le même tableau dans l'énoncé, rempli avec les mesures ; une case vide reste vide */
const filled = ({ n, lab, head, rows }) => `<div class="hzw"><table class="hz rd1"><tr><th>${head}</th>${cells(n, k => `<th>${lab(k)}</th>`)}</tr>${rows.map(r => `<tr><th><span class="lg">${r.h}</span><span class="sm">${r.s || r.h}</span></th>${cells(n, k => `<td>${r.id ? has(r.id(k)) ? S.v[r.id(k)] : '' : r.v(k)}</td>`)}</tr>`).join('')}</table></div>`;
/* Plusieurs bonnes réponses : chaque choix est corrigé tout de suite. S.qm[id] = choix déjà faits */
const multi = (id, q, opts, good, note) => { const c = S.qm[id] || [], left = good.filter(i => !c.includes(i)).length; return `<div class="qz mq"><p>${q}</p><div>${opts.map((o, i) => `<button data-qm="${id}" data-c="${i}" class="${c.includes(i) ? (good.includes(i) ? 'ok' : 'no') : ''}">${o}</button>`).join('')}</div><p class="c">${!left ? note : c.length ? _(`Encore ${left} à trouver.`, `${left} more to find.`) : _(`Il y a ${good.length} bonnes réponses.`, `There are ${good.length} correct answers.`)}</p></div>`; };
const multiOk = (id, good) => good.every(i => (S.qm[id] || []).includes(i));

/* ---------- Placer des points sur le papier millimétré ----------
   o = { id, X(), Y() : axes de graph() ; data() : [[nom, x, y, texte de x, texte de y], …], ou null s'il manque des mesures ; need() : consigne dans ce cas ;
         more(x, y, fini) : dessin en plus ; top() : réglages au-dessus ; le reste comme une étape }
   S.pl[id] = { k : point en cours, at : [cm, cm] depuis l'origine, ok : points déjà placés } */
const grad = (v, d) => num(v, Math.abs(v * 10 ** d - Math.round(v * 10 ** d)) > 1e-6 ? d + 1 : d); // une décimale de plus si la graduation tombe entre deux
const PL = id => S.pl[id] || (S.pl[id] = { k: 0, at: null, ok: {}, n: 0, bad: 0 });
function plotStep(o) {
  const D = () => o.data() || [], key = d => d[1] + '|' + d[2], pl = () => PL(o.id), placed = k => !!D()[k] && pl().ok[k] === key(D()[k]), all = () => !!o.data() && D().every((_d, k) => placed(k)), cur = () => clamp(pl().k, 0, Math.max(0, D().length - 1));
  const G = () => ({ x: o.X(), y: o.Y() }), at = () => { const g = G(), p = pl(); if (!p.at) p.at = [Math.round(g.x.n * .6), Math.round(g.y.n * .35)]; return [clamp(p.at[0], 0, g.x.n), clamp(p.at[1], 0, g.y.n)]; }, good = k => { const g = G(), d = D()[k]; return [(d[1] - g.x.from) / g.x.per, (d[2] - g.y.from) / g.y.per]; };
  const next = () => { const j = D().findIndex((_d, i) => !placed(i)); if (j >= 0) pl().k = j; }, put = k => { pl().ok[k] = key(D()[k]); next(); };
  function mark() {
    const p = pl(), k = cur(), g = G(), d = D()[k], [x, y] = good(k), [a, b] = at(), ex = Math.abs(a - x) > .11, ey = Math.abs(b - y) > .11; if (!ex && !ey) { p.n++; p.bad = 0; put(k); return say(all() ? '' : _('Bien placé !', 'Well placed!'), true); } p.bad++;
    const say1 = (t, v, u, ax) => p.bad < 2 ? _(`${t} n’est pas au bon endroit. Regardez l’échelle : 1 cm vaut ${num(ax.per, ax.dp ?? 0)}${u}, donc 1 mm vaut ${num(ax.per / 10, ax.dp2 ?? 1)}${u}.`, `${t} is not in the right place. Look at the scale: 1 cm is ${num(ax.per, ax.dp ?? 0)}${u}, so 1 mm is ${num(ax.per / 10, ax.dp2 ?? 1)}${u}.`) : _(`${t} doit être à ${num(v, 1)} cm du début de l’axe.`, `${t} must be ${num(v, 1)} cm from the start of the axis.`);
    say(ex ? say1(_('L’abscisse', 'The horizontal position'), x, o.u ?? '°', g.x) : say1(_('L’ordonnée', 'The vertical position'), y, o.u ?? '°', g.y), false);
  }
  /* autour de la croix, à la loupe : chaque millimètre se voit */
  const loupe = () => { const g = G(), [a, b] = at(), u = 104, W = 480, H = 212, X = c => W / 2 + (c - a) * u, Y = c => H / 2 - (c - b) * u; let s = `<rect width="${W}" height="${H}" fill="#fff"/>`, t = ''; for (let m = Math.max(0, Math.ceil((a - 2.4) * 10)); m <= Math.min(g.x.n * 10, (a + 2.4) * 10); m++) { s += line([X(m / 10), 0], [X(m / 10), H], m % 10 ? '#f3cdb4' : '#d98a5a', m % 10 ? m % 5 ? 1 : 2 : 3.4); if (m % 10 === 0) t += text([X(m / 10), H - 9], grad(g.x.from + m / 10 * g.x.per, g.x.d || 0), INK, 20); } for (let m = Math.max(0, Math.ceil((b - 1.1) * 10)); m <= Math.min(g.y.n * 10, (b + 1.1) * 10); m++) { s += line([0, Y(m / 10)], [W, Y(m / 10)], m % 10 ? '#f3cdb4' : '#d98a5a', m % 10 ? m % 5 ? 1 : 2 : 3.4); if (m % 10 === 0) t += text([8, Y(m / 10) + 7], grad(g.y.from + m / 10 * g.y.per, g.y.d || 0), INK, 20, 'text-anchor="start"'); }
    D().forEach((d, k) => { if (placed(k)) { const q = good(k), p = [X(q[0]), Y(q[1])]; if (p[0] > -20 && p[0] < W + 20 && p[1] > -20 && p[1] < H + 20) s += plus(p, RED, 15); } }); return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${_('Le papier millimétré à la loupe', 'The graph paper, magnified')}">${s}${t}<path d="M${W / 2} 0V${H}M0 ${H / 2}H${W}" stroke="#e07b00" stroke-width="2" ${DASH}/><path d="M${W / 2 - 17} ${H / 2}h34M${W / 2} ${H / 2 - 17}v34" stroke="#e07b00" stroke-width="4.4"/></svg>`; };
  const cm = o.comment, ready = () => !!o.data() && !all() && !(o.wait && o.wait()), st = {
    live: true, plot: true,
    task: () => !o.data() ? o.need() : o.wait && o.wait() ? o.wait() : cm && all() ? cm.task() : (d => _(`Placez le point ${d[0]} : ${d[3]} en abscisse, ${d[4]} en ordonnée.`, `Place the point ${d[0]}: ${d[3]} on the horizontal axis, ${d[4]} on the vertical axis.`))(D()[cur()]),
    svg: () => { const g = G(), fin = all(); return graph({ label: o.label, x: g.x, y: g.y, body: (x, y, W, H) => { let s = o.more ? o.more(x, y, fin) : ''; D().forEach((d, k) => { if (placed(k)) s += plus([x(d[1]), y(d[2])]); }); if (!ready()) return s; const [a, b] = at(), p = [80 + 40 * a, H - 80 - 40 * b]; return s + `<path d="M${r1(p[0])} ${H - 80}V${r1(p[1])}H80" fill="none" stroke="#e07b00" stroke-width="1.8" ${DASH}/>` + plus(p, '#e07b00', 10) + handle(p, 'pt', 27); } }).svg; },
    views: () => ready() ? [{ cap: _('Autour de la croix, à la loupe', 'Around the cross, magnified'), svg: loupe() }] : [],
    ctl: () => ready() ? [{ id: 'gx', label: _('Croix : gauche, droite', 'Cross: left, right'), min: 0, max: G().x.n, step: .05, fine: .1, get: () => at()[0], set: v => { pl().at = [v, at()[1]]; } }, { id: 'gy', label: _('Croix : bas, haut', 'Cross: down, up'), min: 0, max: G().y.n, step: .05, fine: .1, get: () => at()[1], set: v => { pl().at = [at()[0], v]; } }] : [],
    drag(_n, q) { const g = G(); pl().at = [clamp((q[0] - 80) / 40, 0, g.x.n), clamp((120 + g.y.n * 40 - 80 - q[1]) / 40, 0, g.y.n)]; },
    pts: () => ({ n: D().length, cur: cur(), hide: !ready(), ok: placed, pick: k => { pl().k = k; }, label: k => D()[k][0] }),
    acts: () => !ready() ? [] : [{ id: 'mark', main: true, label: _('Marquer le point', 'Mark the point'), run: mark }, ...(pl().n > 1 ? [{ id: 'rest', label: _('Placer les autres points', 'Place the other points'), run: () => { D().forEach((_d, k) => { if (!placed(k)) pl().ok[k] = key(D()[k]); }); } }] : [])],
    form: () => cm && all() ? quiz(cm.id, cm.q(), cm.opts(), cm.good, cm.note()) : '', check: () => ({ ok: null, msg: '' }), done: () => all() && !(o.wait && o.wait()) && (!cm || S.qz[cm.id] === cm.good),
    async show(my, ok) { if (!o.data()) return; if (o.wait && o.wait()) return o.showWait(my, ok); if (cm && all()) { S.qz[cm.id] = cm.good; return; } if (placed(cur())) next(); refresh(); const [x, y] = good(cur()); await glide('gx', x, my, 700); await glide('gy', y, my, 700); await wait(250); if (ok()) mark(); }
  };
  const out = { ...st, ...o }; for (const k of ['X', 'Y', 'data', 'need', 'more', 'wait', 'showWait', 'id', 'label', 'u', 'comment']) delete out[k]; out.placed = all; return out;
}

function say(m = '', ok = null) { const f = $('.fb'); f.innerHTML = m; f.className = 'fb' + (ok === true ? ' y' : ok === false ? ' n' : ''); }

function start(def) {
  LAB = def; const old = store.get(def.key); S = old && old.ver === def.ver ? old : fresh();
  const m = document.createElement('main'); m.className = 'lab'; $('.site').after(m); page();
  onLang.push(() => { for (const v of [S.v, ...Object.values(S.mem || {}).map(x => x.v || {})]) for (const k in v) v[k] = lang === 'fr' ? v[k].replace('.', ',') : v[k].replace(',', '.'); page(); });
  document.addEventListener('click', click);
  document.addEventListener('input', e => { const d = e.target.dataset || {}; if (d.note) { S.note[d.note] = e.target.value; grow1(e.target); save(); } if (d.ctl) { stopShow(); setCtl(d.ctl, +e.target.value); } if (d.in) { S.v[d.in] = e.target.value.trim(); if (S.ok[d.in] != null) { delete S.ok[d.in]; e.target.className = 'n'; if (LAB.dirty) LAB.dirty(d.in); tabs(); words(); book(); } } });
  document.addEventListener('focusin', e => { const d = e.target.dataset || {}; if (d.in) lastIn = d.in; if (!refocus && d.in && d.k != null && step().pts && step().pts().cur !== +d.k) { step().pts().pick(+d.k); repick(); } });
  document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.dataset?.in) verifyAll(e.target.dataset.in); if (e.key === 'Escape') $('.calc').hidden = true; });
  wheels(); addEventListener('pagehide', save); narrow.addEventListener('change', () => { LAB.seeing = null; refresh(); lesson(); }); new ResizeObserver(() => { camKey = ''; draw(); }).observe($('main')); document.fonts?.load('600 40px "Zilla Slab"').then(() => { SCENE.forget(); draw(); });
}
const fresh = () => ({ ver: LAB.ver, x: 0, st: LAB.exps.map(() => 0), v: {}, ok: {}, bad: {}, qz: {}, qm: {}, pl: {}, note: S?.note || {}, seen: S?.seen || {}, flat: false, light: false, az: 0, tilt: 0, mem: {}, ...LAB.fresh() });
const save = () => { store.set(LAB.key, S); const all = LAB.exps.flatMap(x => x.steps), p = store.get('tp-snv-fait') || {}; p[PAGE] = [all.filter(s => s.done()).length, all.length]; store.set('tp-snv-fait', p); };

/* ---------- Page ---------- */
const ICO = { calc: '<rect x="5" y="3" width="14" height="18"/><path d="M8 7h8M8 12h2M14 12h2M8 16h2M14 16h2"/>', reset: '<path d="M5 12a7 7 0 1 0 2.4-5.3M7 3v4h4"/>' }, ico = k => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">${ICO[k]}</svg>`;
function page() {
  const d = LAB.text(); document.title = plain(d.title) + ', TP SNV L1'; vsig = null; camKey = ''; LAB.seeing = null;
  $('main').innerHTML = `<div class="wrap" id="simu"><div class="head"><h1><span class="lg">${d.mid ? `<span class="w1">${d.title}</span><span class="w2">${d.mid}</span>` : d.title}</span><span class="sm">${d.short || NAMES()[PAGE - 1]}</span></h1><nav class="sub" aria-label="${_('Dans cette page', 'On this page')}"><a href="#enonce">${_('Énoncé', 'TP text')}</a><a href="#cours">${_('Cours', 'Lesson')}</a></nav><button class="btn ico" data-do="calc">${ico('calc')}<span>${_('Calculatrice', 'Calculator')}</span></button><button class="btn ico" data-do="reset">${ico('reset')}<span>${_('Recommencer', 'Start again')}</span></button></div>
  <div class="tabrow${LAB.exps.length > 1 ? '' : ' one'}"><div class="bar"></div><ol class="tabs"></ol></div>
  <div class="task"><p class="enon"></p><p class="big" aria-live="polite"></p><div class="ptsw"></div></div>
  ${LAB.bench ? LAB.bench() : `<div class="bench"><div class="stage"><canvas class="c3" role="img"></canvas><svg class="over"></svg><div class="plain" hidden></div></div>
   <div class="low"><div class="ctl"></div><div class="opts"></div></div><div class="side"><div class="views"></div>${panelHtml()}</div></div>`}
  <details class="full"><summary>${_('Toutes les consignes de cette étape', 'All the instructions for this step')}</summary><div class="do"></div></details></div>
  <section class="wrap enonce" id="enonce">${sheetHtml()}</section>
  <section class="wrap cours" id="cours"></section>
  <section class="wrap notes"><div><h3>${_('Ce qui est réel, ce qui est simplifié', 'What is real, what is simplified')}</h3><p>${_('Entraînement virtuel : le vrai TP se fait au laboratoire, avec vos propres mesures. ', 'Virtual practice: the real TP is done in the laboratory, with your own measurements. ')}${d.real}</p></div><div><h3>Sources</h3><p>${d.src}</p></div></section>${calcHtml()}`;
  /* hauteur de ce qui est placé sous la scène : la scène laisse la place, tout tient sur un écran */
  const low = $('.bench > .low'); if (low) { const p = $('.bench .panel'), o = new ResizeObserver(fitLow); o.observe(low); o.observe(p); } $$('.enonce textarea').forEach(grow1);
  if (LAB.mounted) LAB.mounted(); stageGrab(); build(); lesson();
}
const fitLow = () => { const b = $('.bench'), e = b && $(b.classList.contains('tri') ? '.panel' : '.low', b); if (e) b.style.setProperty('--low', e.offsetHeight + (e.offsetHeight ? 14 : 0) + 'px'); };
/* place prise au-dessus de la scène, mesurée quand on change d'étape */
const fitTop = () => { const b = $('.bench,.gon'); if (b) b.style.setProperty('--top', Math.round(b.getBoundingClientRect().top + scrollY + 16) + 'px'); };
const grow1 = e => { e.style.height = 'auto'; e.style.height = Math.max(58, e.scrollHeight + 4) + 'px'; };
const panelHtml = () => '<div class="panel"><div class="see"></div><div class="form"></div><div class="dock"><p class="fb" role="status"></p><div class="acts"></div></div></div>';
/* Le cours attend sa bibliothèque d'équations, la simulation non */
let first = true;
function lesson() { if (!(window.katex && typeof COURS !== 'undefined' && COURS[PAGE])) return; COUR.render($('#cours')); if (first && location.search === '?cours') $('#cours').scrollIntoView(); first = false; }
function build() {
  const s = step(), X = LAB.exps; busy = 0; ctlSig = null;
  $('.bar').innerHTML = (X.length > 1 ? `<div class="seg pick" role="group" aria-label="${_('Partie du TP', 'Part of the TP')}">${X.map((x, i) => `<button data-x="${i}" aria-pressed="${i === S.x}">${x.name()}</button>`).join('')}</div>` : '') + (LAB.bar ? LAB.bar() : '');
  $('.do').innerHTML = `<h3>${s.h()}</h3>${s.ref ? `<p class="ref">${s.ref()}</p>` : ''}<ol>${s.li().map(t => `<li>${t}</li>`).join('')}</ol>`;
  if (s.mount) s.mount();
  say(''); refresh(); fitTop();
}
/* Tout sauf le dessin */
function refresh() { controls(); form(); tabs(); draw(); book(); }
function tabs() {
  $('.tabs').innerHTML = LAB.exps[S.x].steps.map((s, i) => `<li><button data-st="${i}" class="${s.done() ? 'ok' : ''}"${i === S.st[S.x] ? ' aria-current="step"' : ''}>${s.done() ? `<b aria-label="${_('faite', 'done')}">✓</b> ` : ''}${s.num != null ? (s.num ? s.num + ' ' : '') : s.done() ? '' : i + 1 + '. '}${s.tab()}</button></li>`).join('');
  const a = $('.tabs [aria-current]'), t = $('.tabs'); if (t.scrollWidth > t.clientWidth) t.scrollLeft = a.offsetLeft - t.offsetLeft - 60; acts();
}
/* Il manque une étape précédente : un seul bouton, qui y mène. LAB.miss() renvoie [partie, étape] ou null */
const nameOf = (x, i) => { const s = LAB.exps[x].steps[i]; return `${s.num ?? i + 1 + '.'} ${s.tab()}`.trim(); };
function acts() {
  const s = step(), n = LAB.exps[S.x].steps.length, i = S.st[S.x], d = s.done(), m = !d && LAB.miss ? LAB.miss() : null, a = s.acts ? s.acts() : [];
  $('.panel .acts').innerHTML = m ? `<button class="btn main" data-do="miss">${_('Aller à « ' + nameOf(...m) + ' »', 'Go to “' + nameOf(...m) + '”')}</button>` : a.map(b => `<button class="btn ${b.main ? 'main' : ''}" data-act="${b.id}">${b.label}</button>`).join('') + (d && i < n - 1 ? `<button class="btn main" data-do="next">${_('Étape suivante', 'Next step')}</button>` : d && S.x < LAB.exps.length - 1 ? `<button class="btn main" data-do="nextx">${LAB.exps[S.x + 1].name()}</button>` : '') + (s.show && !d ? `<button class="btn help" data-do="show">${_('Me montrer', 'Show me')}</button>` : '');
  const tog = (id, on, t) => `<button data-do="${id}" aria-pressed="${!!on}">${t}</button>`;
  if (!LAB.controls) $('.opts').innerHTML = (s.scene && s.scene().cam.el !== 90 && SCENE.ok ? tog('flat', S.flat, _('Vue de dessus', 'Top view')) + (S.az || S.tilt ? `<button data-do="front">${_('Remettre la vue', 'Reset the view')}</button>` : '') : '') + (s.light ? tog('light', S.light, _('Montrer le rayon', 'Show the ray')) : '') + (s.opts ? s.opts() : '');
}
function form() {
  const s = step(), old = document.activeElement?.dataset?.in, sel = old && [document.activeElement.selectionStart, document.activeElement.selectionEnd]; points();
  lastForm = s.form ? s.form() : ''; $('.form').innerHTML = lastForm; fitEq($('.form')); const f = $$('.form input[data-in]'), v = $('.form [data-do=verify]'); if (v && f.length && f.every(e => has(e.dataset.in))) v.hidden = true;
  if (old) { const e = $('#in-' + old); if (e) { refocus = true; e.focus({ preventScroll: true }); refocus = false; try { e.setSelectionRange(...sel); } catch (x) { } } } words();
}
function points() { const s = step(), p = s.pts && s.pts(); $('.ptsw').innerHTML = p && !p.hide ? `<div class="pts" role="group">${Array.from({ length: p.n }, (_u, k) => `<button data-pt="${k}" class="${p.ok(k) ? 'ok' : ''}" aria-pressed="${k === p.cur}">${p.label(k)}</button>`).join('')}</div>` : ''; }
/* Changement de point sans refaire le tableau : le curseur reste dans sa case */
function repick() { points(); const c = step().pts().cur; $$('.form [data-row],.form [data-col]').forEach(r => r.classList.toggle('on', +(r.dataset.row ?? r.dataset.col) === c)); controls(); acts(); words(); draw(); }
let lastForm = '', refocus = false; // refocus : la case reprend le curseur après un nouveau dessin, sans changer de point
/* Consigne du moment, et réglage à utiliser maintenant */
function words() {
  const s = step(), won = s.done() && s.win, t = won ? s.win() : s.task(), b = $('.task .big'); if (b.innerHTML !== t) b.innerHTML = t; $('.task').classList.toggle('won', !!won);
  const e = $('.enon'), q = s.en ? `<b>${_('Énoncé', 'TP text')}${CO()}</b> ${s.en()}` : ''; if (e.dataset.k !== q) { e.dataset.k = q; e.innerHTML = q; e.hidden = !q; }
  const now = !won && s.now ? s.now() : []; $$('[data-wh],[data-seg]').forEach(e => e.classList.toggle('now', now.includes(e.dataset.wh || e.dataset.seg)));
}

/* ---------- Réglages : curseurs et molettes ---------- */
let ctlSig = null;
const PITCH = 9; // largeur d'une strie, en pixels
/* k = { id, label, hint, min, max, step, fine, px : valeur pour un pixel de molette, get, set } */
const range = k => `<div class="row" data-wh="${k.id}"><label for="c-${k.id}">${k.label}${k.hint ? ` <em>${k.hint}</em>` : ''}</label><button data-nudge="${k.id}" data-d="-1" aria-label="${_('moins', 'less')}">−</button><input type="range" id="c-${k.id}" data-ctl="${k.id}" min="${k.min}" max="${k.max}" step="${k.step}" value="${k.get()}"><button data-nudge="${k.id}" data-d="1" aria-label="${_('plus', 'more')}">+</button></div>`;
const wheel = k => `<div class="wh" data-wh="${k.id}"><div class="wl"><span>${k.label}</span><em>${k.hint || ''}</em></div><div class="wr"><button data-nudge="${k.id}" data-d="-1" aria-label="${k.label}, ${_('moins', 'less')}">‹</button><div class="wheel${k.slow ? ' slow' : ''}" role="slider" tabindex="0" data-w="${k.id}" aria-label="${k.label}${k.hint ? ', ' + k.hint : ''}" aria-valuemin="${k.min}" aria-valuemax="${k.max}"></div><button data-nudge="${k.id}" data-d="1" aria-label="${k.label}, ${_('plus', 'more')}">›</button></div></div>`;
/* Un réglage précis a un curseur (rapide) et une molette (lente) */
function allCtl() { const c = LAB.ctl ? LAB.ctl() : step().ctl ? step().ctl() : [], out = []; for (const k of c) { out.push(k); if (k.slow && !k.wheel) out.push({ ...k, id: k.id + '~', label: k.label, hint: _('lent', 'slow'), px: k.slow, fine: k.fine2 || k.slow * 6, wheel: true, slow: true }); } return out; }
const ctl = id => allCtl().find(c => c.id === id);
function controls() {
  if (LAB.controls) { LAB.controls(); return sync(); } const c = allCtl(), k = c.map(x => x.id).join() + lang + S.x + S.st[S.x]; if (k === ctlSig) return sync(); ctlSig = k;
  $('.ctl').innerHTML = c.map(x => x.wheel ? wheel(x) : range(x.slow ? { ...x, hint: _('rapide', 'fast') } : x)).join(''); sync();
}
function setCtl(id, v) { const c = ctl(id); if (!c) return; c.set(clamp(v, c.min, c.max)); moved(); }
function sync() {
  const c = allCtl(); if (!LAB.controls && c.map(x => x.id).join() + lang + S.x + S.st[S.x] !== ctlSig) return controls();
  c.forEach(k => { const v = k.get(), e = $('#c-' + CSS.escape(k.id)), w = $(`[data-w="${k.id}"]`); if (e) e.value = v; if (w) { w.style.setProperty('--p', r1((v / k.px) % PITCH) + 'px'); w.setAttribute('aria-valuenow', +v.toFixed(3)); } const o = $(`[data-wh="${k.id}"]`); if (o) { o.classList.toggle('off', !!(k.off && k.off())); const m = $('em', o); if (m && k.out) m.textContent = k.out(); } });
}
/* Après un mouvement : dessin, consigne, et étape réussie s'il y a lieu */
let wasDone = false;
function moved() { sync(); draw(); words(); const d = step().done(); if (d !== wasDone || step().live) { wasDone = d; tabs(); if (step().form && step().form() !== lastForm) form(); } }
/* Molettes : on les fait rouler au doigt, à la souris ou avec les flèches. Boutons − et + : un appui long répète. */
function wheels() {
  let on = null, h = 0; const turn = (id, d) => { stopShow(); const c = ctl(id); if (!c) return; if (c.off && c.off()) return c.no && c.no(); setCtl(id, c.get() + d); }, stop = () => { clearTimeout(h); h = 0; };
  document.addEventListener('pointerdown', e => {
    const w = e.target.closest('.wheel'), b = e.target.closest('[data-nudge]'); if (w && !e.button) { on = { id: w.dataset.w, x: e.clientX }; w.setPointerCapture(e.pointerId); w.focus({ preventScroll: true }); e.preventDefault(); }
    if (b && !e.button) { const id = b.dataset.nudge, d = +b.dataset.d, go = () => { const c = ctl(id); if (c) turn(id, d * (c.fine || c.step)); }; go(); stop(); h = setTimeout(function r() { go(); h = setTimeout(r, 60); }, 380); }
  });
  document.addEventListener('pointermove', e => { if (on) { const d = e.clientX - on.x; on.x = e.clientX; const c = ctl(on.id); if (d && c) turn(on.id, d * c.px); } });
  for (const t of ['pointerup', 'pointercancel']) document.addEventListener(t, () => { if (on || h) { on = null; stop(); acts(); save(); } });
  document.addEventListener('pointerout', e => { if (h && e.target.closest('[data-nudge]') && !e.relatedTarget?.closest?.('[data-nudge]')) stop(); });
  document.addEventListener('contextmenu', e => { if (e.target.closest('[data-nudge],.wheel')) e.preventDefault(); });
  document.addEventListener('keydown', e => { const w = e.target.closest?.('.wheel'), s = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 8, PageDown: -8 }[e.key]; if (w && s) { e.preventDefault(); const c = ctl(w.dataset.w); turn(w.dataset.w, s * (c.fine || c.step) * (e.shiftKey ? 5 : 1)); } });
}

/* ---------- Dessin ---------- */
let pend = 0, busyT = 0, fast = false, camKey = '', camA = null, camB = null, camT = 0, vsig = null, HAND = [], slow = 0;
function draw() { fast = true; clearTimeout(busyT); busyT = setTimeout(() => { fast = false; if (!pend) pend = requestAnimationFrame(frame); }, 170); if (!pend) pend = requestAnimationFrame(frame); }
function frame() { pend = 0; if (LAB.paint) LAB.paint(); else paint(); }
const quality = () => { const d = Math.min(devicePixelRatio || 1, 2); return fast ? [slow > 3 ? .6 : Math.min(d, 1.25), 1] : [slow > 3 ? Math.min(d, 1.5) : d, slow > 3 ? 1 : 2]; };
let camJump = false;
function camera(sc, W, H) {
  const base = S.flat || !SCENE.ok ? 90 : sc.cam.el ?? 54, open = base !== 90, el = open ? clamp(base + S.tilt, 24, 86) : 90, az = (sc.cam.az || 0) + (open ? S.az : 0), k = [W, H, el, az, JSON.stringify(sc.cam.pts)].join('|');
  if (k !== camKey) { const c = SCENE.fit(sc.cam.pts, el, W, H, az); camA = camKey && !calm.matches && camB && !camJump ? camNow() : c; camB = c; camT = performance.now(); camKey = k; camJump = false; }
  const c = camNow(); if (performance.now() - camT < 520 && camA !== camB) draw(); return SCENE.tableCam(c);
}
function camNow() { const u = clamp((performance.now() - camT) / 500, 0, 1), q = u * u * (3 - 2 * u), m = (a, b) => a + (b - a) * q; return { t: [m(camA.t[0], camB.t[0]), m(camA.t[1], camB.t[1])], el: m(camA.el, camB.el), az: m(camA.az, camB.az), D: m(camA.D, camB.D) }; }
/* Poignées d'un graphique SVG, en pixels de la scène */
function svgHands(box) { const o = box.getBoundingClientRect(); return $$('[data-drag]', box).map(e => { const p = new DOMPoint(+e.getAttribute('cx'), +e.getAttribute('cy')).matrixTransform(e.getScreenCTM()); return [[p.x - o.left, p.y - o.top], e.dataset.drag, 34]; }); }
function paint() {
  const s = step(), sc = s.scene && s.scene(), st = $('.stage'), c3 = $('.c3'), ov = $('.over'), pl = $('.plain'), t0 = performance.now(); if (!st) return;
  c3.hidden = !sc; ov.style.display = sc ? '' : 'none'; pl.hidden = !s.svg; st.classList.toggle('graph', !!s.svg);
  if (sc) {
    SCENE.init(); const W = st.clientWidth, H = st.clientHeight, [q, ns] = quality(), cam = camera(sc, W, H); VC = { cam, W, H }; if (!(SCENE.ok && SCENE.render(c3, W * q, H * q, cam, sc.world, ns))) SCENE.flat(c3, W * q, H * q, cam, sc.world);
    HAND = []; ov.setAttribute('viewBox', `0 0 ${W} ${H}`); ov.innerHTML = sc.over ? sc.over(overlay(cam, W, H)) : ''; c3.setAttribute('aria-label', s.h().replace(/<[^>]+>/g, ''));
  } else if (s.svg) { pl.innerHTML = s.svg(); HAND = svgHands(pl); }
  const V = s.views ? s.views() : [], sig = V.map(v => (v.eye ? 'e' : 's') + (v.meter ? 'm' : '')).join(); $('.bench').classList.toggle('aim', V.some(v => v.eye || v.top)); $('.bench').classList.toggle('solo', !V.length); if ($('.bench').classList.contains('tri') !== !!(s.tri && V.length)) { $('.bench').classList.toggle('tri', !!(s.tri && V.length)); fitLow(); } if (sig !== vsig) { vsig = sig; $('.views').innerHTML = V.map(v => `<figure class="view"><figcaption></figcaption>${v.eye ? '<canvas role="img"></canvas>' : ''}<div class="body"></div>${v.meter ? '<div class="meter"><i></i><b></b><span></span></div>' : ''}</figure>`).join(''); }
  V.forEach((v, i) => {
    const f = $$('.view')[i]; $('figcaption', f).innerHTML = v.cap;
    if (v.eye) { const cv = $('canvas', f), W = f.clientWidth, H = Math.round(W * .56), [q, ns] = quality(); cv.style.height = H + 'px'; cv.setAttribute('aria-label', v.cap.replace(/<[^>]+>/g, '')); if (SCENE.ok) { SCENE.render(cv, W * q, H * q, SCENE.eyeCam(v.eye.E, v.eye.F, v.eye.zoom), v.eye.world, ns); $('.body', f).innerHTML = ''; } else { cv.hidden = true; $('.body', f).innerHTML = v.flat(); } }
    else $('.body', f).innerHTML = v.svg;
    if (v.meter) meter($('.meter', f), v.meter);
  });
  const see = s.see ? s.see() : ''; if (LAB.seeing !== see) { LAB.seeing = see; $('.see').innerHTML = see; fitEq($('.see')); }
  if (sc && fast) { const d = performance.now() - t0; slow = clamp(slow + (d > 70 ? 1 : -.5), 0, 8); }
}
/* Jauge : k = { v entre −1 et 1, ok, txt } */
function meter(m, k) { m.className = 'meter' + (k.ok ? ' ok' : ''); $('b', m).style.left = 50 + 46 * clamp(k.v ?? 0, -1, 1) + '%'; $('b', m).hidden = k.v == null; $('span', m).textContent = k.txt; }
/* Dessins posés par-dessus la scène : poignées, rayons, angles */
let VC = null;
function overlay(cam, W, H, Pf) {
  const P = Pf || ((p, z = 0) => SCENE.project(cam, W, H, [p[0], p[1], z])), k = clamp(W / 620, .62, 1.15);
  const o = {
    P, k,
    line: (a, b, c = RED, w = 3, x = '') => line(P(a), P(b), c, w * k, x),
    /* rayon tracé au crayon : un trait et une flèche par segment */
    ray: (pts, c = RED, w = 3, z = .04) => pts.slice(1).map((b, j) => { const a = P(pts[j], z), q = P(b, z), u = unit(sub2(q, a)), m = add(a, sub2(q, a), .56), h = 9 * k, e = h * .7; return line(a, q, '#fff', (w + 2.6) * k, 'stroke-opacity=".6" stroke-linecap="round"') + line(a, q, c, w * k, 'stroke-linecap="round"') + `<path d="M${r1(m[0] + u[0] * h)} ${r1(m[1] + u[1] * h)}L${r1(m[0] - u[0] * h - u[1] * e)} ${r1(m[1] - u[1] * h + u[0] * e)}L${r1(m[0] - u[0] * h + u[1] * e)} ${r1(m[1] - u[1] * h - u[0] * e)}Z" fill="${c}"/>`; }).join(''),
    arc: (c, r, a, b, s, w = 3) => { let d = ''; const n = 24; for (let i = 0; i <= n; i++) { const g = a + (b - a) * i / n, q = P([c[0] + r * cos(g), c[1] + r * sin(g)]); d += (i ? 'L' : 'M') + r1(q[0]) + ' ' + r1(q[1]); } return `<path d="${d}" fill="none" stroke="#fff" stroke-width="${(w + 3) * k}" stroke-opacity=".8"/><path d="${d}" fill="none" stroke="${s}" stroke-width="${w * k}"/>`; },
    text: (p, s, c = INK, h = 22, z = 0) => { const q = Array.isArray(p) ? P(p, z) : p; return text([q[0], q[1] + h * k * .34], s, c, h * k); },
    /* étiquette remplie, toujours lisible */
    tag: (p, s, c = INK, z = 0, dx = 0, dy = 0) => { const q = P(p, z), h = 26 * k, w = s.replace(/<[^>]+>/g, '').length * 10.4 * k + 18 * k, x = clamp(q[0] + dx * k, w / 2 + 4, W - w / 2 - 4), y = clamp(q[1] + dy * k, h / 2 + 4, H - h / 2 - 4); return `<g><rect x="${r1(x - w / 2)}" y="${r1(y - h / 2)}" width="${r1(w)}" height="${r1(h)}" fill="${c}" stroke="#fff" stroke-opacity=".55" rx="3"/><text x="${r1(x)}" y="${r1(y + 6.5 * k)}" font-size="${r1(18 * k)}" font-weight="600" fill="#fff" text-anchor="middle">${s}</text></g>`; },
    eye: (p, d) => { const q = P(p, 1), u = P([p[0] + d[0], p[1] + d[1]], 1); return `<g transform="translate(${r1(q[0])} ${r1(q[1])}) rotate(${r1(atan2(u[1] - q[1], u[0] - q[0]))}) scale(${r1(1.25 * k * 10) / 10})"><path d="M18 0Q4-17-15-14Q-8 0-15 14Q4 17 18 0Z" fill="#fff" stroke="${INK}" stroke-width="2.6"/><ellipse cx="8" cy="0" rx="4.6" ry="7.6" fill="#2f7fb8"/><ellipse cx="10" cy="0" rx="2.4" ry="4" fill="#0b1322"/></g>`; },
    /* poignée à faire glisser, avec une aide la première fois ; [aide] : l'aide se place vers le bord ; soft : simple point, pour ne pas charger le dessin */
    handle: (p, name, tip = '', z = 0, r = 30, soft = false) => { const q = P(p, z), R = Math.max(24, r * k); HAND.push([q, name, R + 14]); if (soft) return `<circle cx="${r1(q[0])}" cy="${r1(q[1])}" r="${r1(6.5 * k)}" fill="#e07b00" stroke="#fff" stroke-width="${r1(2.2 * k)}"/>`; let s = `<circle cx="${r1(q[0])}" cy="${r1(q[1])}" r="${r1(R)}" fill="none" stroke="#e07b00" stroke-width="${3 * k}" stroke-dasharray="7 5"/>`; if (tip && !S.seen[name]) { const out = Array.isArray(tip), t = out ? tip[0] : tip, w = t.length * 8.6 * k + 18 * k, sd = q[0] < W / 2 ? -1 : 1, lat = out && (sd < 0 ? q[0] : W - q[0]) > R + 9 * k + w + 4, up = q[1] > H * .74 || (out && q[1] > R + 42 * k), y = lat ? q[1] : q[1] + (up ? -1 : 1) * (R + (out ? 22 : 26) * k), x = lat ? q[0] + sd * (R + 9 * k + w / 2) : clamp(q[0], w / 2 + 6, W - w / 2 - 6), tri = lat ? `M${r1(x - sd * w / 2)} ${r1(y - 8)}L${r1(q[0] + sd * (R + 4))} ${r1(y)}L${r1(x - sd * w / 2)} ${r1(y + 8)}Z` : `M${r1(q[0] - 8)} ${r1(y)}L${r1(q[0])} ${r1(q[1] + (up ? -1 : 1) * (R + 5))}L${r1(q[0] + 8)} ${r1(y)}Z`; s += `<circle class="ping" cx="${r1(q[0])}" cy="${r1(q[1])}" r="${r1(R)}" fill="none" stroke="#e07b00" stroke-width="4"/><g class="tip"><path d="${tri}" fill="#e07b00"/><rect x="${r1(x - w / 2)}" y="${r1(y - 17 * k)}" width="${r1(w)}" height="${r1(34 * k)}" rx="4" fill="#e07b00"/><text x="${r1(x)}" y="${r1(y + 6 * k)}" font-size="${r1(17.5 * k)}" font-weight="600" fill="#fff" text-anchor="middle">${t}</text></g>`; } return s; }
  }; return o;
}
/* ---------- L'énoncé, qui se remplit avec les mesures ----------
   Les morceaux data-live viennent de LAB.live() ; les réponses écrites sont gardées dans S.note */
const FE = {
  h: t => `<h3>${t}</h3>`, h4: t => `<h4>${t}</h4>`, p: (...t) => t.map(x => `<p>${rich(x)}</p>`).join(''), live: n => `<div class="lv" data-live="${n}"></div>`,
  fig: (svg, cap) => `<figure class="efig">${svg}${cap ? `<figcaption>${cap}</figcaption>` : ''}</figure>`,
  go: (x, s, t) => `<button class="golab" data-gx="${x}" data-gs="${s}">${t || _('Faire dans la simulation', 'Do it in the simulation')}</button>`,
  /* mode opératoire : [texte de l'énoncé, partie, étape] */
  li: rows => `<ul class="proc">${rows.map(([t, x, s]) => `<li>${rich(t)}${x == null ? '' : ' ' + FE.go(x, s, _('Faire', 'Do it'))}</li>`).join('')}</ul>`,
  /* question : numéro et texte de l'énoncé, étape de la simulation, ce qu'elle a donné, réponse de l'étudiant, réponse possible */
  q: (n, t, o) => `<div class="quest"><p class="qt"><b>${n}</b> <span>${rich(t)} ${o.x == null ? '' : FE.go(o.x, o.s)}</span></p>${o.live ? FE.live(o.live) : ''}<textarea data-note="${o.id}" rows="2" aria-label="${_('Votre réponse', 'Your answer')}, ${esc(n)}" placeholder="${_('Votre réponse…', 'Your answer…')}">${esc(S.note[o.id] || '')}</textarea>${o.rep ? `<details class="rep"><summary>${_('Voir une réponse possible', 'See a possible answer')}</summary>${o.rep.map(x => x[0] === '=' ? `<div class="ef">${tex(x.slice(1), true)}</div>` : `<p>${rich(x)}</p>`).join('')}</details>` : ''}</div>`
};
const sheetHtml = () => `<p class="hint">${_('Voici le texte du TP. Les tableaux et les résultats se remplissent avec la simulation. Écrivez vos réponses sous chaque question : elles restent dans ce navigateur.', 'Here is the text of the TP. The tables and results are filled in by the simulation. Write your answers under each question: they stay in this browser.')}</p>${LAB.sheet()}<p class="eprint"><button class="btn" data-do="printe">${_('Imprimer l’énoncé avec mes réponses', 'Print the TP text with my answers')}</button></p>`;
function book() { const L = LAB.live ? LAB.live() : {}; $$('[data-live]').forEach(e => { const h = L[e.dataset.live] || ''; if (e.dataset.k !== h) { e.dataset.k = h; e.innerHTML = h; fitEq(e); } }); save(); }

/* ---------- Glisser dans la scène ---------- */
/* La poignée la plus proche du doigt ; ailleurs, on fait tourner la vue */
const nearHand = (q, touch) => { let b = null, d = 1e9; for (const [p, n, r] of HAND) { const e = Math.hypot(p[0] - q[0], p[1] - q[1]); if (e < (r || 40) + (touch ? 8 : 0) && e < d) { d = e; b = n; } } return b; };
function stageGrab() {
  let off = [0, 0]; const st = $('.stage'), plain = q => { const s = $('.plain svg'), o = st.getBoundingClientRect(), p = new DOMPoint(q[0] + o.left + st.clientLeft, q[1] + o.top + st.clientTop).matrixTransform(s.getScreenCTM().inverse()); return [p.x, p.y]; };
  grab(st, {
    pick: nearHand, back: () => LAB.orbit ? LAB.orbit() : step().scene && step().scene().cam.el !== 90 && !S.flat && SCENE.ok ? 'orbit' : null,
    start(n, q) { stopShow(); if (n !== 'orbit') S.seen[n] = 1; const h = HAND.find(x => x[1] === n); off = h ? [q[0] - h[0][0], q[1] - h[0][1]] : [0, 0]; if (LAB.px) LAB.px(n, q, null); },
    move(n, q, d) { if (LAB.px) return LAB.px(n, q, d); if (n === 'orbit') { S.az = clamp(S.az - d[0] * .35, -70, 70); S.tilt = clamp(S.tilt + d[1] * .3, -35, 34); camJump = true; return draw(); } const p = [q[0] - off[0], q[1] - off[1]]; step().drag(n, step().svg ? plain(p) : SCENE.unproject(VC.cam, VC.W, VC.H, p)); moved(); },
    end(n, tap) { if (LAB.drop) LAB.drop(n, tap); refresh(); }
  });
}

/* ---------- Actions ---------- */
let busy = 0;
function later(f, t = 900) { const k = ++busy; setTimeout(() => { if (k === busy) { f(); refresh(); } }, calm.matches ? 30 : t); }
const slide = e => e && e.scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth', block: 'start' });
function click(e) {
  const j = e.target.closest('[data-jump]'); if (j) { const t = $(j.dataset.jump), st = $('.gon .stage'); return scrollBy({ top: t.getBoundingClientRect().top - (getComputedStyle(st).position === 'sticky' && t !== st ? st.offsetHeight + 8 : 8), behavior: calm.matches ? 'auto' : 'smooth' }); }
  const n = e.target.closest('.enon'); if (n) return n.classList.toggle('all');
  const a = e.target.closest('.sub a,.how'); if (a) { e.preventDefault(); return slide($(a.getAttribute('href'))); }
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.x != null) go(+d.x, null); else if (d.st != null) { S.st[S.x] = +d.st; stopShow(); build(); $(`[data-st="${d.st}"]`).focus({ preventScroll: true }); }
  else if (d.gx) { go(+d.gx, +d.gs); slide($('#simu')); }
  else if (d.pt != null) { stopShow(); step().pts().pick(+d.pt); say(''); if (b.closest('.tm')) { repick(); $(`#in-${CSS.escape($(`.form [data-row="${d.pt}"] input,.form [data-col="${d.pt}"] input`)?.dataset.in || 'x')}`)?.focus({ preventScroll: true }); } else { refresh(); $(`.ptsw [data-pt="${d.pt}"]`)?.focus({ preventScroll: true }); } }
  else if (d.nudge) { if (!e.detail) { const c = ctl(d.nudge); if (c && c.off && c.off()) c.no && c.no(); else if (c) setCtl(d.nudge, c.get() + d.d * (c.fine || c.step)); } }
  else if (d.act) { stopShow(); (step().acts().find(x => x.id === d.act) || {}).run?.(); refresh(); }
  else if (d.opt) { stopShow(); if (!(LAB.opt && LAB.opt(d.opt)) && step().opt) step().opt(d.opt); build2(); $(`[data-opt="${d.opt}"]`)?.focus({ preventScroll: true }); }
  else if (d.qz) { S.qz[d.qz] = +d.c; refresh(); }
  else if (d.qm) { const c = S.qm[d.qm] || (S.qm[d.qm] = []); if (!c.includes(+d.c)) c.push(+d.c); refresh(); }
  else if (d.do === 'verify') verifyAll();
  else if (d.do === 'reset') { S = fresh(); stopShow(); build(); }
  else if (d.do === 'next') { S.st[S.x]++; stopShow(); build(); up(); } else if (d.do === 'nextx') { go(S.x + 1, 0); up(); } else if (d.do === 'miss') { const m = LAB.miss(); if (m) { go(...m); up(); } }
  else if (d.do === 'show') show(); else if (d.do === 'flat') { S.flat = !S.flat; acts(); draw(); } else if (d.do === 'light') { S.light = !S.light; acts(); draw(); } else if (d.do === 'front') { S.az = S.tilt = 0; acts(); draw(); }
  else if (d.do === 'print') print();
  else if (d.do === 'printe') { const h = document.documentElement; h.dataset.print = 'enonce'; $$('.enonce details').forEach(e => { e.open = false; }); print(); addEventListener('afterprint', () => delete h.dataset.print, { once: true }); }
  else if (d.do === 'calc') { const c = $('.calc'); c.hidden = !c.hidden; if (!c.hidden) $('.calc input').focus(); } else if (d.k != null) key(d.k);
}
/* Après un choix en haut de page : les boutons du haut changent aussi, le message reste */
function build2() { const t = [$('.fb').innerHTML, $('.fb').className]; build(); $('.fb').innerHTML = t[0]; $('.fb').className = t[1]; }
const go = (x, st) => { S.x = x; if (st != null) S.st[x] = st; stopShow(); build(); };
const up = () => { const t = $('.tabrow').getBoundingClientRect().top; if (t < 0 || t > innerHeight * .5) slide($('.head')); };

/* Vérifie tous les champs visibles. Un champ vide : on y place le curseur. */
function verifyAll(from) {
  const f = $$('.form input[data-in]'); if (from) { const e = f.find(x => x.dataset.in === from), n = f[f.indexOf(e) + 1], g = e.closest('.lec,table'); if (e.value.trim() && n && !n.value.trim() && g && g.contains(n)) return n.focus(); } /* Entrée : case suivante dans un tableau ou une lecture, sinon on vérifie */
  say(''); let last = null, bad = null, empty = null; for (const e of f) { if (!e.value.trim()) { empty = empty || e; continue; } if (S.ok[e.dataset.in] !== true) { check(e.dataset.in, e.value); if (S.ok[e.dataset.in] !== true) bad = bad || e; last = e; } }
  if (!last && empty) say(_('Écrivez d’abord votre valeur.', 'Type your value first.'), false); const t = [$('.fb').innerHTML, $('.fb').className], id = (bad || empty)?.dataset.in; if (id) document.activeElement?.blur?.(); refresh(); if (last) { $('.fb').innerHTML = t[0]; $('.fb').className = t[1]; }
  if (id && !matchMedia('(pointer:coarse)').matches) $('#in-' + id)?.focus({ preventScroll: true }); if (!bad && !empty && step().after) later(() => step().after());
}
function check(id, raw) {
  S.v[id] = String(raw).trim(); if (!S.v[id]) { delete S.ok[id]; return; } const v = parse(raw); if (v == null) { S.ok[id] = false; return say(_('Écrivez un nombre, par exemple 12,5.', 'Type a number, for example 12.5.'), false); }
  const r = step().check(id, v); if (r.ok == null) delete S.ok[id]; else S.ok[id] = r.ok; if (r.ok === false) S.bad[id] = (S.bad[id] || 0) + 1; if (r.ok !== true || $('.fb').className !== 'fb n') say(r.msg, r.tone ?? r.ok);
}

/* « Me montrer » : fait devant l'étudiant la suite de l'étape, pour le point en cours seulement */
let anim = 0; const calm = matchMedia('(prefers-reduced-motion:reduce)'), stopShow = () => { anim++; busy++; };
const wait = t => new Promise(r => setTimeout(r, calm.matches ? 20 : t));
async function glide(id, to, my, T = 1100) {
  const c = ctl(id); if (!c) return; const a = c.get(), t0 = performance.now(); if (calm.matches) T = 1;
  while (my === anim) { const k = clamp((performance.now() - t0) / T, 0, 1), q = k * k * (3 - 2 * k); ctl(id).set(a + (to - a) * q); sync(); draw(); words(); if (k === 1) break; await new Promise(r => setTimeout(r, 16)); }
}
async function show() { stopShow(); const my = anim; document.activeElement?.matches('input[data-in]') && document.activeElement.blur(); say(''); await step().show(my, () => my === anim); if (my === anim) refresh(); }
/* Gestes sur la feuille : S[key] compte ceux qui sont faits, un bouton par geste de l'énoncé */
let grow = 1; // fraction du trait en cours
async function gesture(key, anime, pas = .06) { const my = anim; S[key]++; if (anime && !calm.matches) for (grow = 0; grow < 1 && my === anim; grow = Math.min(1, grow + pas)) { draw(); await new Promise(r => setTimeout(r, 32)); } grow = 1; if (step().done()) S.seen['tout-' + key] = 1; refresh(); }
const doing = key => S[key] - (grow < 1 ? 1 : 0); // le geste montré : celui qui se dessine, sinon le suivant
/* feuille déjà préparée une fois : on peut refaire tous les gestes d'un coup */
const again = (key, run) => S.seen['tout-' + key] ? [{ id: 'tout', label: _('Tout préparer d’un coup', 'Prepare everything at once'), run }] : [];
const AWAY = { key: 'vide', rect: [90, 90.01, 90, 90.01], draw() { } }; // pas encore de feuille
function fill(id, v) { check(id, lang === 'fr' ? String(v).replace('.', ',') : String(v)); const t = [$('.fb').innerHTML, $('.fb').className]; refresh(); $('.fb').innerHTML = t[0]; $('.fb').className = t[1]; }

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
  else if (k === '=' || k === 'put') { const v = calc(e.value); r.textContent = v == null ? _('Calcul incomplet', 'Incomplete calculation') : '= ' + res(v); if (k === 'put' && v != null) { const f = $(`.form input[data-in="${lastIn}"]`) || $$('.form input[data-in]').find(x => !x.value) || $('.form input[data-in]'); if (f) { { const d = PAGE > 2 ? 4 : 3, t = String(+v.toFixed(d)); f.value = lang === 'fr' ? t.replace('.', ',') : t; } S.v[f.dataset.in] = f.value; f.focus(); $('.calc').hidden = true; } } }
  else { const c = k === ',' ? (lang === 'fr' ? ',' : '.') : k; e.setRangeText(c, p, e.selectionEnd ?? p, 'end'); } if (!matchMedia('(pointer:coarse)').matches && k !== 'put') e.focus(); else if (k !== 'put') e.blur();
}
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.closest?.('.calc')) key('='); });

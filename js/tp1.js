/* TP 1, réflexion. Feuille en cm : x vers la droite, y vers l'étudiant ; H = (0, 0), droite (Δ) : y = 0, A = (0, 10).
   Miroir : passe par (−3, 0), tourné de al degrés. Angles en degrés, comptés à partir de la normale. */
{
const A = [0, 10], OX = -3, LM = 10.5, EYE = 11.5, HM = 2.9, U = 30;
const X = p => [(p[0] + 5) * U, (p[1] + 4.8) * U], VBOX = `0 0 ${19.5 * U} ${17.3 * U}`;
const mir = al => ({ al, o: [OX, 0], u: [cos(al), -sin(al)], n: [sin(al), cos(al)] });
const meet = (m, x) => { const d = unit([x, -10]), t = dotp(sub2(m.o, A), m.n) / dotp(d, m.n); return add(A, d, t); };
const inc = (m, P) => { const v = sub2(A, P); return atan2(-dotp(v, m.u), dotp(v, m.n)); };
const out = (m, f) => add([m.n[0] * cos(f), m.n[1] * cos(f)], m.u, sin(f));
const image = m => add(A, m.n, -2 * dotp(sub2(A, m.o), m.n));
const pn = (k, d = '') => `P${d}<sub>${k + 1}</sub>`, pt = (k, d = '') => sb('P' + d, k + 1);
const PB = [1, 5]; // P2 et P6 servent dans la deuxième position

const m2 = () => mir(S.al), second = () => S.x === 1;
const M = () => second() ? m2() : mir(0), cur = () => second() ? PB[S.bk] : S.k, rec = () => second() ? S.bq : S.q, slot = () => second() ? S.bk : S.k;
const P = (k = cur(), m = M()) => meet(m, S.px[k]);
const offset = () => { const m = M(), p = P(), e = add(p, out(m, S.eye), EYE), F = unit(sub2(p, e)), q = seen(e, F)(image(m)); return atan2(q[0], q[1]); };

/* Croisement des rayons prolongés, au sens des moindres carrés */
function cross() { let a = 0, b = 0, c = 0, e = 0, f = 0; const m = mir(0); S.q.forEach((r, k) => { if (r == null) return; const p = P(k, m), d = out(m, r), n = [-d[1], d[0]], h = dotp(n, p); a += n[0] * n[0]; b += n[0] * n[1]; c += n[1] * n[1]; e += n[0] * h; f += n[1] * h; }); const D = a * c - b * b; return D ? [(c * e - b * f) / D, (a * f - b * e) / D] : [0, -10]; }

/* ---------- La feuille ---------- */
const ln = (a, b, c, w, x) => line(X(a), X(b), c, w, x);
function mirrorTop(m) {
  const a = m.o, b = add(a, m.u, LM), q = (s, t) => X(add(add(a, m.u, s), m.n, -t)); let s = poly([q(0, 0), q(LM, 0), q(LM, .35), q(0, .35)], `fill="#a9cbe0" stroke="${INK}" stroke-width="1.5"`);
  for (let k = .2; k < LM; k += .5) s += line(q(k, .35), q(k + .3, .7), GREY, 1.5); return s + line(X(a), X(b), INK, 3.5);
}
function base(n = 4) {
  let s = `<rect width="100%" height="100%" fill="#fff"/>`;
  s += ln([-4.6, 0], [14, 0], INK, 2) + text(X([13.6, -.5]), '(Δ)', INK, 21);
  if (n > 0) S.px.forEach((x, k) => { s += dot(X([x, 0]), 4, INK); });
  if (n > 1) s += ln([0, -4.4], [0, 10.6], GREY, 1.5, DASH) + dot(X(A), 5, RED) + text(X([-.7, 10.3]), 'A', RED, 24) + text(X([-.6, .8]), 'H', INK, 20) + text(X([-1.5, 5.3]), '10 cm', GREY, 18);
  return s;
}
const names = (ks, m, d = '') => ks.map(k => text(add(X(P(k, m)), [8, -28]), pt(k, d), INK, 18)).join('');
function normal(p, m, a = 5, b = 1.4) { return ln(add(p, m.n, -b), add(p, m.n, a), GREY, 1.6, DASH); }
const wrap = (s, alt) => `<svg viewBox="${VBOX}" role="img" aria-label="${alt}">${s}</svg>`;
const ALT = () => _('La feuille du TP vue de dessus', 'The lab sheet seen from above');

function stageAim() {
  const m = M(), k = cur(), p = P(), d = out(m, S.eye), e = add(p, d, EYE), done = rec()[slot()]; let s = base();
  if (second()) s += ln(add(m.o, m.u, -1), add(m.o, m.u, 16), INK, 2) + text(add(X(add(m.o, m.u, 15.6)), [10, -14]), '(Δ’)', INK, 21);
  s += ln(A, p, RED, 2.6) + mirrorTop(m) + normal(p, m) + names([k], m, second() ? '’' : '');
  s += ln(p, e, BLUE, 2, DASH);
  if (done != null) { const q = out(m, done); s += ln(p, add(p, q, 9.5), BLUE, 2.6) + pinTop(X(add(p, q, 4)), BLUE) + pinTop(X(add(p, q, 8)), BLUE); }
  s += pinTop(X(A), RED) + pinTop(X(p), '#1b2a41') + eyeTop(X(e), atan2(-d[1], -d[0])) + handle(X(e), 'eye');
  return wrap(s, ALT());
}
function stageRead() {
  const m = M(), k = cur(), p = P(), r = rec()[slot()]; let s = base(); if (second()) s += ln(add(m.o, m.u, -1), add(m.o, m.u, 16), INK, 2) + text(add(X(add(m.o, m.u, 15.6)), [10, -14]), '(Δ’)', INK, 21);
  s += protN(X(p), 4.2 * U, 90 - m.al) + normal(p, m, 7) + ln(A, p, RED, 3) + names([k], m, second() ? '’' : '');
  if (r != null) { const i = inc(m, p); s += ln(p, add(p, out(m, r), 10.5), BLUE, 3); const b = 90 - m.al; s += arc(X(p), 62, b, b + i, RED, 3) + arc(X(p), 62, b, b - r, BLUE, 3) + text(add(X(p), [84 * cos(b + i / 2), 84 * sin(b + i / 2) + 7]), 'i', RED, 24) + text(add(X(p), [84 * cos(b - r / 2), 84 * sin(b - r / 2) + 7]), 'i’', BLUE, 24); }
  return wrap(s + dot(X(p), 5, INK), ALT());
}

/* ---------- Ce que voit l'œil ---------- */
function eyeView() {
  const m = M(), p = P(), e = add(p, out(m, S.eye), EYE), F = unit(sub2(p, e)), see = seen(e, F), im = image(m), a = m.o, b = add(a, m.u, LM); let s = '';
  const lo = groundLine(see, a, b), hi = groundLine(see, a, b, HM), seg = (g, c, w, x = '') => g ? line(g[0], g[1], c, w, x) : '';
  s += seg(groundLine(see, add(m.o, m.u, -30), add(m.o, m.u, 40)), INK, 2.5) + seg(groundLine(see, A, p), RED, 3);
  if (lo && hi) { const box = [lo[0], lo[1], hi[1], hi[0]]; s += `<clipPath id="mc">${poly(box)}</clipPath>` + poly(box, 'fill="#c4d9e6"'); s += `<g clip-path="url(#mc)"><rect y="${VIEW.yh}" width="480" height="200" fill="#e2e4dd"/>` + seg(groundLine(see, im, p), RED, 3);
    const v = see(im); s += pinView(atan2(v[0], v[1]), v[1], '#c4352c') + '</g>' + poly(box, `fill="none" stroke="${INK}" stroke-width="3"`); }
  const d = see(A); if (d[1] > 2) s += pinView(atan2(d[0], d[1]), d[1], RED);
  s += pinView(0, EYE, '#1b2a41');
  return { top: 1, cap: _('Ce que voit votre œil', 'What your eye sees'), svg: viewBox(s, _('Vue dans le miroir', 'View in the mirror')) };
}
const dir = l => l ? _('gauche', 'left') : _('droite', 'right');
function aimSay() { const o = offset(); return Math.abs(o) < .3 ? _('L’image de A est cachée derrière l’épingle noire : votre œil reçoit le rayon réfléchi. Vous pouvez piquer.', 'The image of A is hidden behind the black pin: your eye receives the reflected ray. You can insert the pins.') : _(`L’image rouge de A est à ${dir(o < 0)} de l’épingle noire. Déplacez l’œil vers la ${dir(S.eye > inc(M(), P()))}.`, `The red image of A is to the ${dir(o < 0)} of the black pin. Move your eye to the ${dir(S.eye > inc(M(), P()))}.`); }

const eyeCtl = () => [{ id: 'eye', label: _('Votre œil', 'Your eye'), min: -5, max: 62, step: .1, fine: .2, get: () => S.eye, set: v => S.eye = v }];
const eyeDrag = (_n, q) => { const m = M(), v = sub2(q, X(P())); S.eye = clamp(atan2(dotp(v, m.u), dotp(v, m.n)), -5, 62); };
function stick() {
  if (Math.abs(offset()) >= .3) { say(aimSay(), false); return; }
  rec()[slot()] = S.eye; const n = rec().filter(x => x == null).length;
  if (n) { const j = rec().findIndex(x => x == null); second() ? S.bk = j : S.k = j; S.eye = clamp(S.eye + rnd(7, 12) * (Math.random() < .5 ? -1 : 1), 0, 58); say(_(`C’est fait. Encore ${n}.`, `Done. ${n} to go.`), true); }
  else say(_('Tous les points sont faits. Retirez le miroir et mesurez.', 'All the points are done. Remove the mirror and measure.'), true);
}
const aim = (n, li) => ({
  tab: () => _('Visée', 'Sighting'), h: () => _('Tracer le rayon réfléchi', 'Trace the reflected ray'), li, stage: stageAim, views: () => [eyeView()], see: aimSay, ctl: eyeCtl, drag: eyeDrag,
  pts: () => ({ n, cur: slot(), ok: k => rec()[k] != null, pick: k => { second() ? S.bk = k : S.k = k; }, label: k => second() ? pn(PB[k], '’') : pn(k) }),
  acts: () => [{ id: 'stick', main: rec().some(x => x == null), label: _('Piquer les deux épingles bleues', 'Insert the two blue pins'), run: stick }], done: () => rec().every(x => x != null),
  async show(my, ok) { while (ok() && rec().some(x => x == null)) { const j = rec().findIndex(x => x == null); second() ? S.bk = j : S.k = j; form(); const i = inc(M(), P()); await glide('eye', i + rnd(-.4, .4), my); if (Math.abs(offset()) >= .3) S.eye = i; await wait(500); if (!ok()) return; stick(); refresh(); if (rec()[j] == null) return; } }
});

/* Tableau i, i' */
const readForm = (ks, pre) => () => `<table><thead><tr><th></th><th>i (°)</th><th>i’ (°)</th></tr></thead><tbody>${ks.map((k, j) => `<tr class="${j === slot() ? 'on' : ''}"><th><button data-pt="${j}">${pn(k, pre === 'b' ? '’' : '')}</button></th><td>${inp(pre + 'i' + j, 'i, P' + (k + 1))}</td><td>${inp(pre + 'r' + j, 'i’, P' + (k + 1))}</td></tr>`).join('')}</tbody></table>`;
const read = (ks, pre, refs) => ({
  tab: () => _('i et i’', 'i and i’'), h: () => _('Mesurer i et i’', 'Measure i and i’'), ref: refs,
  li: () => pre === 'a' ? [_('On retire le miroir et on trace les rayons.', 'The mirror is removed and the rays are drawn.'), _('Lisez <b>i</b>, l’angle d’incidence, et <b>i’</b>, l’angle de réflexion. Les deux se comptent à partir de la normale.', 'Read <b>i</b>, the angle of incidence, and <b>i’</b>, the angle of reflection. Both are measured from the normal.')] : [_('La normale a tourné avec le miroir : le rapporteur se pose sur (Δ’).', 'The normal has turned with the mirror: the protractor stands on (Δ’).'), _('Lisez <b>i</b> et <b>i’</b> pour les deux rayons.', 'Read <b>i</b> and <b>i’</b> for the two rays.')],
  stage: stageRead, see: () => rec()[slot()] == null ? _('Visez d’abord ce point avec les épingles.', 'First sight this point with the pins.') : _('Le 0 est sur la normale. Lisez au milieu du trait, à 1° près.', '0 is on the normal. Read at the middle of the line, within 1°.'),
  views: () => { const r = rec()[slot()]; return r == null ? [] : [{ cap: _('Rapporteur à la loupe : i', 'Magnified protractor: i'), svg: angleLoupe(inc(M(), P()), RED, -1) }, { cap: _('Rapporteur à la loupe : i’', 'Magnified protractor: i’'), svg: angleLoupe(r, BLUE, 1) }]; },
  pts: () => ({ n: ks.length, cur: slot(), ok: k => has(pre + 'i' + k) && has(pre + 'r' + k), pick: k => { second() ? S.bk = k : S.k = k; }, label: k => pn(ks[k], pre === 'b' ? '’' : '') }), form: readForm(ks, pre),
  check(id, v) {
    const j = +id.slice(2), r = rec()[j]; if (r == null) return { ok: null, msg: _('Visez d’abord ce point avec les épingles.', 'First sight this point with the pins.') };
    const t = id[1] === 'i' ? inc(M(), P(ks[j])) : r; if (Math.abs(v - t) <= 1.05) return { ok: true, msg: _('Lecture juste.', 'Correct reading.') };
    return { ok: false, msg: Math.abs(90 - v - t) < 2 ? _('Vous avez peut-être mesuré l’angle avec le miroir : comptez à partir de la normale.', 'You may have measured the angle with the mirror: count from the normal.') : _('Relisez : placez-vous au milieu du trait et comptez les petits traits (1° chacun).', 'Read again: look at the middle of the line and count the small marks (1° each).') };
  },
  done: () => ks.every((_k, j) => has(pre + 'i' + j) && has(pre + 'r' + j)),
  async show(my, ok) { for (let j = 0; j < ks.length && ok(); j++) { if (rec()[j] == null) { say(_('Finissez d’abord la visée.', 'Finish the sighting first.'), false); return; } second() ? S.bk = j : S.k = j; form(); paint(); if (!has(pre + 'i' + j)) fill(pre + 'i' + j, Math.round(inc(M(), P(ks[j])))); if (!has(pre + 'r' + j)) fill(pre + 'r' + j, Math.round(rec()[j])); await wait(700); } }
});

/* Préparation de la feuille, un trait à la fois */
const caps = [() => _('Tracer (Δ) et marquer les points P', 'Draw (Δ) and mark the points P'), () => _('Tracer la perpendiculaire et marquer A', 'Draw the perpendicular and mark A'), () => _('Tracer les rayons qui partent de A', 'Draw the rays from A'), () => _('Poser le miroir sur (Δ)', 'Stand the mirror on (Δ)')];
const prep = {
  tab: () => _('Feuille', 'Sheet'), h: () => _('Préparer la feuille', 'Prepare the sheet'), ref: () => _('TP 1, procédure', 'TP 1, procedure'),
  li: () => [_('Tracez la droite <b>(Δ)</b> et marquez-y P<sub>1</sub> à P<sub>6</sub>.', 'Draw the line <b>(Δ)</b> and mark P<sub>1</sub> to P<sub>6</sub> on it.'), _('Tracez la perpendiculaire en H, puis marquez <b>A</b> à 10 cm de H.', 'Draw the perpendicular at H, then mark <b>A</b>, 10 cm from H.'), _('Avec la règle, tracez les rayons qui partent de A et passent par P<sub>1</sub> à P<sub>6</sub>.', 'With the ruler, draw the rays from A through P<sub>1</sub> to P<sub>6</sub>.'), _('Posez le miroir debout, sa face réfléchissante sur (Δ), tournée vers A.', 'Stand the mirror up, its reflecting surface on (Δ), facing A.')],
  stage() { const m = mir(0), n = S.pr; let s = n ? base(n) : `<rect width="100%" height="100%" fill="#fff"/>`; if (n > 2) S.px.forEach(x => s += ln(A, [x, 0], RED, 2)); if (n > 0) S.px.forEach((x, k) => s += text(X([x, n > 3 ? -1.15 : -.55]), pt(k), INK, 18)); if (n > 3) s += mirrorTop(m); return wrap(s, ALT()); },
  acts: () => S.pr < 4 ? [{ id: 'pr', main: true, label: caps[S.pr](), run: () => { S.pr++; } }] : [], done: () => S.pr > 3,
  async show(my, ok) { while (ok() && S.pr < 4) { S.pr++; refresh(); await wait(700); } }
};

/* Graphique i'(i) */
const lsq = () => { let a = 0, b = 0; for (let j = 0; j < 6; j++) { const x = val('ai' + j), y = val('ar' + j); a += x * x; b += x * y; } return b / a; };
const law = {
  tab: () => _('Loi', 'Law'), h: () => _('Trouver la loi', 'Find the law'), ref: () => _('TP 1, partie a, questions 1 à 3', 'TP 1, part a, questions 1 to 3'),
  li: () => [_('Réglez la <b>droite</b> : elle part de 0 et passe au milieu des points.', 'Adjust the <b>line</b>: it starts at 0 and passes through the middle of the points.'), _('Calculez i’ / i au point orange. Que remarquez-vous ?', 'Calculate i’ / i at the orange point. What do you notice?')],
  stage: () => graph({ label: 'i’(i)', x: { from: 0, per: 5, n: 8, name: _('i (degrés)', 'i (degrees)') }, y: { from: 0, per: 5, n: 9, name: _('i’ (degrés)', 'i’ (degrees)') }, body: (x, y) => { let s = line([x(0), y(0)], [x(40), y(40 * S.h)], INK, 3); for (let j = 0; j < 6; j++) if (has('ai' + j) && has('ar' + j)) s += plus([x(val('ai' + j)), y(val('ar' + j))]); return s + dot([x(30), y(30 * S.h)], 9, '#e07b00') + handle([x(30), y(30 * S.h)], 'h'); } }).svg,
  see: () => _(`Point orange : i = 30°, i’ = ${num(30 * S.h, 1)}°.`, `Orange point: i = 30°, i’ = ${num(30 * S.h, 1)}°.`),
  ctl: () => [{ id: 'h', label: _('Droite', 'Line'), min: .6, max: 1.35, step: .005, get: () => S.h, set: v => S.h = v }], drag: (_n, q) => { S.h = clamp((80 + 9 * 40 + 40 - 80 - q[1]) / 40 * 5 / 30, .6, 1.35); },
  form: () => `<div class="eq">${frac('i’', 'i')} = ${inp('k', 'i’ / i')}</div>`,
  check(id, v) { if (!steps1[2].done()) return { ok: null, msg: _('Il manque des mesures : finissez d’abord le tableau.', 'Some measurements are missing: finish the table first.') }; if (Math.abs(S.h - lsq()) > .025) return { ok: false, msg: _('La droite ne passe pas encore au milieu des points.', 'The line does not pass through the middle of the points yet.') }; return Math.abs(v - S.h) <= .012 ? { ok: true, msg: _('Les deux angles sont égaux, à l’erreur de lecture près. La loi est i’ = i.', 'The two angles are equal, within the reading error. The law is i’ = i.') } : { ok: false, msg: _('Divisez i’ par i au point orange.', 'Divide i’ by i at the orange point.') }; },
  done: () => has('k'), async show(my, ok) { if (!steps1[2].done()) { say(_('Finissez d’abord le tableau.', 'Finish the table first.'), false); return; } await glide('h', lsq(), my); if (ok()) fill('k', S.h.toFixed(2)); }
};

/* Image de A */
const Z = 34, XI = p => [(p[0] + 5.2) * Z, (p[1] + 13) * Z];
const img = {
  tab: () => _('Image', 'Image'), h: () => _('Construire l’image de A', 'Construct the image of A'), ref: () => _('TP 1, partie a, questions 4 à 6', 'TP 1, part a, questions 4 to 6'),
  li: () => [_('On prolonge les rayons réfléchis derrière le miroir, en pointillés.', 'The reflected rays are extended behind the mirror with dashed lines.'), _('Placez le repère là où ils se croisent : c’est <b>A’</b>, l’image de A.', 'Put the marker where they cross: this is <b>A’</b>, the image of A.'), _('Lisez HA’ sur la règle et comparez avec HA = 10 cm.', 'Read HA’ on the ruler and compare it with HA = 10 cm.')],
  stage() {
    const m = mir(0); let s = `<rect width="100%" height="100%" fill="#fff"/>` + line(XI([-5, 0]), XI([10.5, 0]), INK, 3) + text(XI([9.8, .9]), '(Δ)', INK, 20) + line(XI([0, -12.6]), XI([0, 3]), GREY, 1.5, DASH) + text(XI([-.5, .9]), 'H', INK, 20);
    S.q.forEach((r, k) => { if (r == null) return; const p = P(k, m), d = out(m, r); s += line(XI(p), XI(add(p, d, 4)), BLUE, 2.4) + line(XI(p), XI(add(p, d, -13.6)), BLUE, 1.6, DASH); });
    if (S.mkd) { s += poly([[0, 0], [-1.3, 0], [-1.3, -12], [0, -12]].map(XI), 'fill="#ffd9a8" fill-opacity=".45" stroke="#9a5a2a"'); for (let c = 0; c <= 12; c++) { s += line(XI([0, -c]), XI([-.45, -c]), '#7a4218', 1.6); if (c % 2 === 0) s += `<text x="${XI([-.9, 0])[0]}" y="${XI([0, -c])[1] + 5}" font-size="16" fill="#7a4218" text-anchor="middle">${c}</text>`; } }
    const c = XI(S.mk); s += `<path d="M${c[0] - 16} ${c[1]}h32M${c[0]} ${c[1] - 16}v32" stroke="${RED}" stroke-width="2.6"/>` + (S.mkd ? text(add(c, [26, -12]), 'A’', RED, 24) : '') + handle(c, 'mk', 24); return `<svg viewBox="0 0 ${16 * Z} ${17 * Z}" role="img" aria-label="${ALT()}">${s}</svg>`;
  },
  views() { if (S.mkd) return [{ cap: _('La règle à la loupe, le 0 est en H', 'The magnified ruler, 0 is at H'), svg: rulerLoupe(-S.mk[1]) }]; const m = mir(0), k = 70, q = p => [240 + (p[0] - S.mk[0]) * k, 90 + (p[1] - S.mk[1]) * k]; let s = '<rect width="480" height="180" fill="#fff"/>'; S.q.forEach((r, j) => { if (r != null) { const p = P(j, m), d = out(m, r); s += line(q(add(p, d, -5)), q(add(p, d, -16)), BLUE, 3, DASH); } }); return [{ top: 1, cap: _('Le croisement, à la loupe', 'The crossing, magnified'), svg: `<svg viewBox="0 0 480 180" role="img" aria-label="${_('Croisement des rayons', 'Crossing of the rays')}">${s}<path d="M214 90h52M240 64v52" stroke="${RED}" stroke-width="3"/></svg>` }]; },
  ctl: () => [{ id: 'mx', label: _('Repère ↔', 'Marker ↔'), min: -4, max: 6, step: .05, get: () => S.mk[0], set: v => { S.mk[0] = v; S.mkd = 0; } }, { id: 'my', label: _('Repère ↕', 'Marker ↕'), min: 4, max: 12.5, step: .05, get: () => -S.mk[1], set: v => { S.mk[1] = -v; S.mkd = 0; } }],
  drag: (_n, q) => { S.mk = [clamp(q[0] / Z - 5.2, -4, 6), clamp(q[1] / Z - 13, -12.5, -4)]; S.mkd = 0; },
  acts: () => S.mkd ? [] : [{ id: 'mark', main: true, label: _('Marquer A’ ici', 'Mark A’ here'), run() { if (S.q.some(r => r == null)) return say(_('Finissez d’abord la visée.', 'Finish the sighting first.'), false); if (Math.hypot(...sub2(S.mk, cross())) > .4) return say(_('Le repère n’est pas au croisement : regardez la loupe et rapprochez-le.', 'The marker is not at the crossing: look at the magnifier and bring it closer.'), false); S.mkd = 1; say(_('A’ est marqué. Lisez HA’ sur la règle, à 1 mm près.', 'A’ is marked. Read HA’ on the ruler, within 1 mm.'), true); } }],
  form: () => S.mkd ? `<div class="eq">HA’ = ${inp('ha', 'HA’')} cm</div>` + (has('ha') ? QZ().map((z, i) => quiz('z' + i, ...z)).join('') : '') : '',
  check: (id, v) => { if (Math.abs(v + S.mk[1]) <= .105) { setTimeout(form); return { ok: true, msg: _('Lecture juste. Répondez maintenant aux trois questions.', 'Correct reading. Now answer the three questions.') }; } return { ok: false, msg: v > 20 ? _('Écrivez la distance en centimètres, par exemple 9,7.', 'Type the distance in centimetres, for example 9.7.') : _('Relisez HA’ : chaque petit trait vaut 1 mm.', 'Read HA’ again: each small mark is 1 mm.') }; },
  done: () => S.mkd && has('ha') && [1, 0, 1].every((g, i) => S.qz['z' + i] === g),
  async show(my, ok) { if (S.q.some(r => r == null)) { say(_('Finissez d’abord la visée.', 'Finish the sighting first.'), false); return; } const c = cross(); await glide('mx', c[0], my); await glide('my', -c[1], my); if (!ok()) return; S.mkd = 1; refresh(); await wait(600); fill('ha', (-S.mk[1]).toFixed(1)); [1, 0, 1].forEach((g, i) => S.qz['z' + i] = g); }
};
const QZ = () => [
  [_('Les rayons prolongés se coupent :', 'The extended rays cross:'), [_('en des points éloignés', 'at points far apart'), _('presque au même point', 'almost at the same point')], 1, _('Les croisements tiennent dans quelques millimètres : c’est l’erreur normale de la visée.', 'The crossings lie within a few millimetres: this is the normal error of the sighting.')],
  [_('La lumière passe-t-elle vraiment par A’ ?', 'Does light really pass through A’?'), [_('non : A’ est virtuelle', 'no: A’ is virtual'), _('oui : A’ est réelle', 'yes: A’ is real')], 0, _('Il n’y a pas de lumière derrière le miroir : les rayons semblent seulement venir de A’.', 'There is no light behind the mirror: the rays only seem to come from A’.')],
  [_('Par rapport au miroir, A et A’ sont :', 'With respect to the mirror, A and A’ are:'), [_('à des distances différentes', 'at different distances'), _('symétriques', 'symmetrical')], 1, _('HA’ et HA = 10 cm sont égales, à l’erreur de mesure près.', 'HA’ and HA = 10 cm are equal, within the measurement error.')]];

/* ---------- Deuxième position ---------- */
const turn = {
  tab: () => 'α', h: () => _('Tourner le miroir de α', 'Turn the mirror by α'), ref: () => _('TP 1, procédure, deuxième position', 'TP 1, procedure, second position'),
  li: () => [_('On trace une autre droite <b>(Δ’)</b>, qui fait un petit angle α avec (Δ).', 'Another line <b>(Δ’)</b> is drawn, at a small angle α with (Δ).'), _('On prolonge les rayons AP<sub>2</sub> et AP<sub>6</sub> jusqu’à (Δ’) : ils la coupent en P’<sub>2</sub> et P’<sub>6</sub>.', 'The rays AP<sub>2</sub> and AP<sub>6</sub> are extended to (Δ’): they meet it at P’<sub>2</sub> and P’<sub>6</sub>.'), _('Lisez l’angle <b>α</b> au rapporteur.', 'Read the angle <b>α</b> with the protractor.')],
  stage() { const m = m2(); let s = base(); s += protractor(X(m.o), 5.2 * U, 0, -1) + ln(add(m.o, m.u, -1), add(m.o, m.u, 16), INK, 3) + text(add(X(add(m.o, m.u, 15.6)), [10, -14]), '(Δ’)', INK, 21); PB.forEach(k => { s += ln(A, P(k, m), RED, 2.2) + dot(X(P(k, m)), 4.5, INK) + text(add(X(P(k, m)), [4, -14]), pt(k, '’'), INK, 18); }); return wrap(s, ALT()); },
  views: () => [{ cap: _('Le rapporteur à la loupe, le 0 est sur (Δ)', 'The magnified protractor, 0 is on (Δ)'), svg: angleLoupe(S.al, INK, -1) }], form: () => `<div class="eq">α = ${inp('al', 'α')} °</div>`,
  check: (id, v) => Math.abs(v - S.al) <= 1.05 ? { ok: true, msg: _('Lecture juste. Passez à la visée.', 'Correct reading. Go to the sighting.') } : { ok: false, msg: _('Relisez α : le 0 est sur (Δ), on lit là où passe (Δ’).', 'Read α again: 0 is on (Δ), read where (Δ’) passes.') },
  done: () => has('al'), async show() { fill('al', Math.round(S.al)); }
};
const base1 = j => ['ai' + PB[j], 'ar' + PB[j]], sum1 = j => base1(j).reduce((a, i) => a + val(i), 0), sum2 = j => val('bi' + j) + val('br' + j);
const ready1 = j => base1(j).every(has), ready2 = j => has('bi' + j) && has('br' + j);
const missing = () => ({ ok: null, msg: _('Il manque des mesures : faites d’abord P₂ et P₆ dans les deux positions du miroir.', 'Some measurements are missing: first do P₂ and P₆ in the two positions of the mirror.') });
function devStage(j = S.bk) {
  const a = mir(0), b = m2(), k = PB[j]; let s = base(0), p = P(k, a), q = P(k, b), i = inc(a, p); s += ln(A, q, RED, 2.6) + ln(q, add(A, unit(sub2(q, A)), 20), RED, 1.6, DASH) + ln(a.o, add(a.o, a.u, LM), INK, 3) + ln(b.o, add(b.o, b.u, LM), GREY, 3) + dot(X(A), 5, RED) + text(X([-.7, 10.3]), 'A', RED, 24);
  s += ln(p, add(p, out(a, S.q[k] ?? i), 11), BLUE, 2.8) + ln(q, add(q, out(b, S.bq[j] ?? i + S.al), 11), '#e07b00', 2.8);
  s += text(add(X(add(p, out(a, S.q[k] ?? i), 10)), [-26, 26]), _('avant', 'before'), BLUE, 20) + text(add(X(add(q, out(b, S.bq[j] ?? i + S.al), 9)), [0, -18]), _('après', 'after'), '#b86400', 20); return wrap(s, _('Le même rayon avant et après la rotation du miroir', 'The same ray before and after the rotation of the mirror'));
}
const ptsB = () => ({ n: 2, cur: S.bk, ok: () => false, pick: k => S.bk = k, label: k => _('Rayon ', 'Ray ') + 'AP<sub>' + (PB[k] + 1) + '</sub>' });
const dev = {
  tab: () => 'D', h: () => _('Calculer les déviations', 'Calculate the deviations'), ref: () => _('TP 1, partie b, question 1', 'TP 1, part b, question 1'),
  li: () => [_('La déviation est l’angle dont le miroir fait tourner le rayon : <b>D = 180° − (i + i’)</b>.', 'The deviation is the angle by which the mirror turns the ray: <b>D = 180° − (i + i’)</b>.'), _('Calculez-la pour les deux rayons, dans les deux positions du miroir.', 'Calculate it for the two rays, in the two positions of the mirror.')],
  stage: () => devStage(), pts: ptsB, see: () => ready1(S.bk) && ready2(S.bk) ? `i + i’ = ${num(sum1(S.bk), 1)}° ${_('avant', 'before')}, ${num(sum2(S.bk), 1)}° ${_('après la rotation', 'after the rotation')}.` : missing().msg,
  form: () => `<table><thead><tr><th></th><th>${_('D, position 1', 'D, position 1')} (°)</th><th>${_('D’, position 2', 'D’, position 2')} (°)</th></tr></thead><tbody>${PB.map((k, j) => `<tr><th>AP<sub>${k + 1}</sub></th><td>${inp('c1' + j, 'D')}</td><td>${inp('c2' + j, 'D’')}</td></tr>`).join('')}</tbody></table>`,
  check(id, v) { const j = +id[2]; if (!ready1(j) || !ready2(j)) return missing(); return Math.abs(v - (180 - (id[1] === '1' ? sum1(j) : sum2(j)))) <= .55 ? { ok: true, msg: _('Calcul juste.', 'Correct calculation.') } : { ok: false, msg: _('Refaites le calcul avec vos angles : 180° − (i + i’).', 'Calculate again with your angles: 180° − (i + i’).') }; },
  done: () => ['c10', 'c11', 'c20', 'c21'].every(has), async show(my, ok) { for (const j of [0, 1]) { if (!ready1(j) || !ready2(j)) { say(missing().msg, false); return; } S.bk = j; fill('c1' + j, +(180 - sum1(j)).toFixed(1)); fill('c2' + j, +(180 - sum2(j)).toFixed(1)); await wait(700); if (!ok()) return; } }
};
const dd = j => Math.abs(val('c1' + j) - val('c2' + j));
const comp = {
  tab: () => 'ΔD', h: () => _('Comparer ΔD et α', 'Compare ΔD and α'), ref: () => _('TP 1, partie b, questions 2 et 3', 'TP 1, part b, questions 2 and 3'),
  li: () => [_('Calculez <b>ΔD</b>, la différence entre les deux déviations.', 'Calculate <b>ΔD</b>, the difference between the two deviations.'), _('Faites la moyenne des deux ΔD et divisez-la par α. Quelle relation trouvez-vous ?', 'Take the average of the two ΔD and divide it by α. Which relation do you find?')],
  stage: () => devStage(), pts: ptsB, see: () => dev.done() ? '' : _('Calculez d’abord les quatre déviations.', 'First calculate the four deviations.'),
  form: () => PB.map((k, j) => `<div class="eq"><span>ΔD (AP<sub>${k + 1}</sub>) =</span> ${inp('d' + j, 'ΔD')} °</div>`).join('') + `<div class="eq">${frac(_('moyenne de ΔD', 'average ΔD'), 'α')} = ${inp('kk', 'ΔD / α')}</div>`,
  check(id, v) { if (!dev.done() || !has('al')) return { ok: null, msg: _('Calculez d’abord les quatre déviations.', 'First calculate the four deviations.') }; if (id === 'kk') { const t = (dd(0) + dd(1)) / 2 / val('al'); return Math.abs(v - t) < .06 ? { ok: true, msg: _('ΔD ≈ 2 α : le rayon réfléchi tourne deux fois plus que le miroir.', 'ΔD ≈ 2 α: the reflected ray turns twice as much as the mirror.') } : { ok: false, msg: _('Ajoutez les deux ΔD, divisez par 2, puis divisez par α.', 'Add the two ΔD, divide by 2, then divide by α.') }; } return Math.abs(v - dd(+id[1])) <= .25 ? { ok: true, msg: _('Calcul juste.', 'Correct calculation.') } : { ok: false, msg: _('Faites la différence entre les deux déviations du même rayon.', 'Take the difference between the two deviations of the same ray.') }; },
  done: () => ['d0', 'd1', 'kk'].every(has), async show(my, ok) { if (!dev.done()) { say(_('Calculez d’abord les quatre déviations.', 'First calculate the four deviations.'), false); return; } fill('d0', +dd(0).toFixed(1)); await wait(500); fill('d1', +dd(1).toFixed(1)); await wait(500); if (ok()) fill('kk', ((dd(0) + dd(1)) / 2 / val('al')).toFixed(2)); }
};

const steps1 = [prep, { ...aim(6, () => [_('Une épingle rouge est piquée en A, une noire au point visé, contre le miroir.', 'A red pin is at A and a black one at the chosen point, against the mirror.'), _('Fermez un œil et regardez dans le miroir. Déplacez l’<b>œil</b> jusqu’à ce que l’image de A se cache derrière l’épingle noire.', 'Close one eye and look into the mirror. Move your <b>eye</b> until the image of A hides behind the black pin.'), _('Piquez les deux épingles bleues devant elles : elles marquent le rayon réfléchi.', 'Insert the two blue pins in front of them: they mark the reflected ray.')]), ref: () => _('TP 1, procédure, figure 2', 'TP 1, procedure, figure 2') },
  read([0, 1, 2, 3, 4, 5], 'a', () => _('TP 1, tableau de mesures', 'TP 1, data table')), law, img];
const p2 = () => _('TP 1, procédure, deuxième position', 'TP 1, procedure, second position');
const steps2 = [turn, { ...aim(2, () => [_('Le miroir est posé sur (Δ’). L’épingle rouge reste en A.', 'The mirror stands on (Δ’). The red pin stays at A.'), _('Comme avant, déplacez l’<b>œil</b> jusqu’à ce que l’image de A se cache derrière l’épingle noire.', 'As before, move your <b>eye</b> until the image of A hides behind the black pin.'), _('Piquez les deux épingles bleues.', 'Insert the two blue pins.')]), ref: p2 }, read(PB, 'b', p2), dev, comp];

start({
  key: 'tp-snv-1', ver: 1,
  fresh: () => ({ px: [6, 11, 16, 21, 26, 30].map(a => 10 * tan(a + rnd(-1.2, 1.2))), al: Math.round(rnd(6, 9) * 2) / 2, pr: 0, k: 0, eye: 20, q: Array(6).fill(null), h: .75, mk: [3.5, -6.5], mkd: 0, bk: 0, bq: [null, null], qz: {} }),
  exps: [{ name: () => _('Position 1', 'Position 1'), steps: steps1, why: () => [
      [_('Pourquoi viser dans le miroir', 'Why we look into the mirror'), _('La lumière part de A, frappe le miroir en P et repart vers votre œil.', 'Light leaves A, hits the mirror at P and goes on to your eye.'), _('Si l’image de A se cache derrière l’épingle P, le rayon réfléchi en P arrive droit dans votre œil. Les épingles bleues le marquent.', 'If the image of A hides behind the pin at P, the ray reflected at P goes straight into your eye. The blue pins mark it.')],
      [_('La première loi', 'The first law'), _('Le rayon rebondit comme une balle sur un mur : il repart aussi penché qu’il est arrivé.', 'The ray bounces like a ball on a wall: it leaves at the same angle as it arrived.'), _('C’est la loi de Snell-Descartes pour la réflexion : <b>i’ = i</b>.', 'This is Snell-Descartes’ law for reflection: <b>i’ = i</b>.')],
      [_('Pourquoi A’ est derrière', 'Why A’ is behind the mirror'), _('Votre œil croit que la lumière vient tout droit. Il place donc A sur le prolongement des rayons réfléchis.', 'Your eye assumes that light travels in a straight line. So it places A on the extension of the reflected rays.'), _('Comme i’ = i, tous ces prolongements se coupent en A’, à la même distance du miroir que A.', 'Because i’ = i, all these extensions cross at A’, at the same distance from the mirror as A.')]] },
    { name: () => _('Position 2 : miroir tourné', 'Position 2: turned mirror'), steps: steps2, why: () => [
      [_('La déviation D', 'The deviation D'), _('Sans miroir, le rayon continuerait tout droit. Avec le miroir, il change de direction : cet angle est la déviation.', 'Without the mirror, the ray would go straight on. With the mirror, it changes direction: this angle is the deviation.'), _('i et i’ occupent le reste du demi-tour : <b>D = 180° − (i + i’)</b>.', 'i and i’ take up the rest of the half-turn: <b>D = 180° − (i + i’)</b>.')],
      [_('Quand le miroir tourne', 'When the mirror turns'), _('Si le miroir tourne de α, sa normale tourne aussi de α.', 'If the mirror turns by α, its normal also turns by α.'), _('Ici, l’angle d’incidence devient i + α. Le rayon réfléchi suit la loi : i’ devient aussi i + α.', 'Here, the angle of incidence becomes i + α. The reflected ray follows the law: i’ also becomes i + α.')],
      [_('Pourquoi 2 α', 'Why 2 α'), _('La somme i + i’ a augmenté de 2 α, donc la déviation a diminué d’autant.', 'The sum i + i’ has increased by 2 α, so the deviation has decreased by the same amount.'), _('Le rayon réfléchi tourne deux fois plus que le miroir : <b>ΔD = 2 α</b>.', 'The reflected ray turns twice as much as the mirror: <b>ΔD = 2 α</b>.')]] }],
  text: () => ({ title: _('TP 1 : Réflexion', 'TP 1: Reflection'),
    words: [[_('Miroir plan', 'Plane mirror'), _('Une surface lisse et plate qui renvoie presque toute la lumière.', 'A smooth, flat surface that sends back almost all the light.')], [_('Normale', 'Normal'), _('La perpendiculaire au miroir. Tous les angles se mesurent à partir d’elle.', 'The perpendicular to the mirror. All angles are measured from it.')], [_('Angle i', 'Angle i'), _('L’angle d’incidence : entre le rayon qui arrive et la normale.', 'The angle of incidence: between the incoming ray and the normal.')], [_('Angle i’', 'Angle i’'), _('L’angle de réflexion : entre le rayon renvoyé et la normale.', 'The angle of reflection: between the ray sent back and the normal.')], [_('Image virtuelle', 'Virtual image'), _('Un point d’où la lumière semble venir, sans jamais y passer.', 'A point from which light seems to come, without ever passing through it.')]],
    real: _('La position de l’image dans le miroir est calculée avec la loi de la réflexion : elle bouge comme dans un vrai miroir quand l’œil se déplace. Simplifié : les épingles sont parfaitement verticales, les couleurs sont schématiques et le miroir renvoie la lumière par sa face avant. Un miroir argenté au dos ajoute un petit décalage dû à l’épaisseur du verre. Les points changent à chaque « Recommencer » : ces résultats ne remplacent pas vos mesures au laboratoire.', 'The position of the image in the mirror is calculated with the law of reflection: it moves as in a real mirror when your eye moves. Simplified: the pins are perfectly vertical, the colours are schematic and the mirror reflects light from its front face. A mirror silvered on the back adds a small shift caused by the thickness of the glass. The points change with each “Start again”: these results do not replace your measurements in the laboratory.'),
    src: _('Méthode, tableau et questions : texte du TP 1, « Property of a mirror and verification of Snell-Descartes’ 1st law ». Loi de la réflexion : OpenStax, <i>University Physics</i>, vol. 3, chapitre 1.', 'Method, table and questions: TP 1 text, “Property of a mirror and verification of Snell-Descartes’ 1st law”. Law of reflection: OpenStax, <i>University Physics</i>, vol. 3, chapter 1.') }),
  book() {
    const J = [0, 1, 2, 3, 4, 5].filter(j => has('ai' + j) && has('ar' + j)); let l = '', r = '';
    if (J.length) l += `<h3>${_('Loi de la réflexion', 'Law of reflection')}</h3><table><tr><th></th><th>i (°)</th><th>i’ (°)</th><th>i’ − i (°)</th></tr>${J.map(j => `<tr><th>${pn(j)}</th><td>${S.v['ai' + j]}</td><td>${S.v['ar' + j]}</td><td>${num(val('ar' + j) - val('ai' + j), 1)}</td></tr>`).join('')}</table>`;
    if (has('k')) r += `<h3>${_('Pente', 'Slope')}</h3><p>i’ / i = <b>${S.v.k}</b></p><p class="c">${_('Une lecture au rapporteur se fait à 1° près : les deux angles sont donc égaux. Sources d’erreur au laboratoire : épingles penchées, trait trop épais, miroir mal posé sur (Δ).', 'A protractor is read within 1°, so the two angles are equal. Sources of error in the laboratory: tilted pins, a thick pencil line, a mirror not exactly on (Δ).')}</p>`;
    if (has('ha')) r += `<h3>${_('Image de A', 'Image of A')}</h3><p>HA’ = <b>${S.v.ha} cm</b>, HA = 10 cm. ${_('Écart :', 'Difference:')} ${num(Math.abs(val('ha') - 10), 1)} cm.</p>${img.done() ? `<p class="c">${_('Le miroir plan est <b>stigmatique</b> : à un point objet, il fait correspondre un seul point image. A’ est <b>virtuelle</b> et <b>symétrique</b> de A.', 'The plane mirror is <b>stigmatic</b>: one object point gives one image point. A’ is <b>virtual</b> and <b>symmetrical</b> to A.')}</p>` : ''}`;
    if (has('al')) { l += `<h3>${_('Rotation du miroir', 'Rotation of the mirror')}</h3><p>α = <b>${S.v.al}°</b></p>`; const K = [0, 1].filter(ready2); if (K.length) l += `<table><tr><th></th><th>i (°)</th><th>i’ (°)</th></tr>${K.map(j => `<tr><th>${pn(PB[j], '’')}</th><td>${S.v['bi' + j]}</td><td>${S.v['br' + j]}</td></tr>`).join('')}</table>`; }
    [0, 1].forEach(j => { if (has('d' + j)) r += `<p>AP<sub>${PB[j] + 1}</sub>${CO()} D = ${S.v['c1' + j]}°, D’ = ${S.v['c2' + j]}°, ΔD = <b>${S.v['d' + j]}°</b></p>`; });
    if (has('kk')) r += `<p>ΔD / α = <b>${S.v.kk}</b>. ${_('La théorie donne 2.', 'Theory gives 2.')}</p><p class="c">${_('Chaque angle est lu à 1° près et ΔD en utilise quatre : un écart de 1° à 3° est normal.', 'Each angle is read within 1° and ΔD uses four of them: a difference of 1° to 3° is normal.')}</p>`;
    return l || r ? `<div>${l}</div><div>${r}</div>` : '';
  }
});
}

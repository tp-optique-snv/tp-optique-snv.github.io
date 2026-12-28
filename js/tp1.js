/* TP 1, réflexion. Feuille en cm : x vers la droite, y vers l'étudiant ; H = (0, 0), droite (Δ) : y = 0, A = (0, 10).
   Miroir : passe par (−3, 0), tourné de al degrés. Angles en degrés, comptés à partir de la normale. */
{
const A = [0, 10], OX = -3, LM = 10.5, EYE = 11.5, RECT = [-6, 15, -14.7, 15], ORA = '#e07b00', GRN = '#1c7a3e';
const mir = al => ({ al, o: [OX, 0], u: [cos(al), -sin(al)], n: [sin(al), cos(al)] });
const meet = (m, x) => { const d = unit([x, -10]), t = dotp(sub2(m.o, A), m.n) / dotp(d, m.n); return add(A, d, t); };
const inc = (m, P) => { const v = sub2(A, P); return atan2(-dotp(v, m.u), dotp(v, m.n)); };
const out = (m, f) => add([m.n[0] * cos(f), m.n[1] * cos(f)], m.u, sin(f));
const image = m => add(A, m.n, -2 * dotp(sub2(A, m.o), m.n));
const pn = (k, d = '') => `P${d}<sub>${k + 1}</sub>`, pt = (k, d = '') => 'P' + d + '_' + (k + 1);
const PB = [1, 5]; // P2 et P6 servent dans la deuxième position
const m2 = () => mir(S.al), second = () => S.x === 1, M = () => second() ? m2() : mir(0), cur = () => second() ? PB[S.bk] : S.k, rec = () => second() ? S.bq : S.q, slot = () => second() ? S.bk : S.k, setSlot = j => { if (second()) S.bk = j; else S.k = j; };
const P = (k = cur(), m = M()) => meet(m, S.px[k]);
const eyeAt = () => { const p = P(), E = add(p, out(M(), S.eye), EYE); return { E, F: unit(sub2(p, E)) }; };
const offset = () => { const { E, F } = eyeAt(), q = seen(E, F)(image(M())); return atan2(q[0], q[1]); };
/* Croisement des rayons prolongés, au sens des moindres carrés */
function cross() { let a = 0, b = 0, c = 0, e = 0, f = 0; const m = mir(0); S.q.forEach((r, k) => { if (r == null) return; const p = P(k, m), d = out(m, r), n = [-d[1], d[0]], h = dotp(n, p); a += n[0] * n[0]; b += n[0] * n[1]; c += n[1] * n[1]; e += n[0] * h; f += n[1] * h; }); const D = a * c - b * b; return D ? [(c * e - b * f) / D, (a * f - b * e) / D] : [0, -10]; }

/* ---------- La feuille ---------- */
let grow = 1; // fraction du trait en cours
const paper = (key, draw) => ({ key: 'tp1' + key, rect: RECT, draw });
function delta(p, f = 1) { p.line([-5.6, 0], [14.6, 0], INK, .08, 0, f); if (f === 1) p.text([14, -.8], '(Δ)'); }
function perp(p, f = 1) { p.line([0, -4.2], [0, 11], GREY, .055, 1, f); if (f === 1) p.dot(A, .13, RED).text([-.95, 10.2], 'A', RED, 1.15).text([-.75, .85], 'H').text([-1.35, 5.4], '10 cm', GREY, .75); }
const points = p => S.px.forEach((x, k) => p.dot([x, 0]).text([x, .85], pt(k), INK, .72));
const world = (key, draw, pins = [], body = null) => ({ paper: paper(key, draw), pins, body });
const body = m => SCENE.mirrorBody(m.o, m.u, m.n, LM);
const delta2 = p => { const m = m2(); p.line(add(m.o, m.u, -1.5), add(m.o, m.u, 16.5), INK, .08).text(add(add(m.o, m.u, 15.4), [0, -.9]), '(Δ’)'); };

/* ---------- Découvrir : toucher la cible ---------- */
const C0 = [4.5, 0], dm = () => { const a = S.d.m; return { al: a, u: [cos(a), -sin(a)], n: [sin(a), cos(a)], o: [C0[0] - cos(a) * LM / 2, sin(a) * LM / 2] }; };
const lamp = () => [C0[0] - S.d.r * sin(S.d.a), S.d.r * cos(S.d.a)], ray = () => S.d.a + 2 * S.d.m, goal = () => [C0[0] + 7.6 * sin(S.d.g), 7.6 * cos(S.d.g)], hit = () => Math.abs(ray() - S.d.g) < 1.7;
const newGoal = () => { let g; do g = Math.round(rnd(-25, 66)); while (Math.abs(g - ray()) < 14 || Math.abs(g + S.d.a) < 16); S.d.g = g; S.d.hit = 0; };
const tog = (id, on, t) => `<button data-opt="${id}" aria-pressed="${!!on}">${t}</button>`, inF = () => S.d.a + S.d.m;
const free = {
  live: true, tab: () => _('Découvrir', 'Discover'), h: () => _('Découvrir la réflexion', 'Discover reflection'), ref: () => _('Pour commencer, sans rien mesurer', 'To begin, with nothing to measure'),
  li: () => [_('Déplacez la lampe et regardez le rayon rebondir.', 'Move the lamp and watch the ray bounce.'), _('Tournez le miroir : le rayon réfléchi tourne aussi.', 'Turn the mirror: the reflected ray turns too.'), _('Posez le rapporteur et comparez les deux angles i et i’.', 'Put the protractor down and compare the two angles i and i’.'), _('Montrez l’image : les rayons réfléchis semblent venir de derrière le miroir.', 'Show the image: the reflected rays seem to come from behind the mirror.')],
  task: () => _('Envoyez la lumière sur l’épingle verte : déplacez la lampe ou tournez le miroir.', 'Send the light onto the green pin: move the lamp or turn the mirror.'),
  win: () => _('Touché ! Bougez encore la lampe : i et i’ restent toujours égaux.', 'Hit! Move the lamp again: i and i’ always stay equal.'),
  scene: () => { const m = dm(), i = inF(), f = ray(), end = add(C0, [sin(f), cos(f)], hit() ? 7.5 : 16), L = lamp(), I = add(L, m.n, -2 * dotp(sub2(L, C0), m.n)), y0 = S.d.im ? -9.5 : -2; return { cam: { pts: [[-5.5, y0], [14.5, y0], [-5.5, 10.6], [14.5, 10.6]], el: 50 }, world: world(`d${S.d.pr}${S.d.pr ? m.al : ''}`, p => { if (S.d.pr) p.prot(C0, 4.7, 90 - m.al); }, [[...goal(), 3]], SCENE.mirrorBody(m.o, m.u, m.n, LM)),
    over: o => { const b = 90 - m.al, an = Math.abs(i) > 4 && S.d.no; return (S.d.no ? o.line(C0, add(C0, m.n, 8.6), GREY, 2.4, DASH) : '') + (S.d.im ? o.line(C0, I, BLUE, 2.6, DASH) + o.line(L, I, GREY, 2, DASH) + o.tag(I, _('image', 'image'), BLUE, 0, 0, -22) + `<circle cx="${r1(o.P(I)[0])}" cy="${r1(o.P(I)[1])}" r="${r1(8 * o.k)}" fill="#fff" stroke="${BLUE}" stroke-width="3"/>` : '') + o.beam([L, C0, end]) + (an ? o.arc(C0, 2.6, b, b + i, RED) + o.arc(C0, 2.6, b, b - i, BLUE) : '') + (an ? o.tag(add(C0, [sin(m.al - i / 2 * 1.15), cos(m.al - i / 2 * 1.15)], 4.5), `i = ${num(Math.abs(i))}°`, RED, 0, i >= 0 ? -26 : 26) + o.tag(add(C0, [sin(m.al + i / 2 * 1.15), cos(m.al + i / 2 * 1.15)], 4.5), `i’ = ${num(Math.abs(i))}°`, BLUE, 0, i >= 0 ? 26 : -26) : '') + torch(o, L, C0) + o.handle(add(C0, m.u, LM / 2 + .3), 'mir', _('Tournez le miroir', 'Turn the mirror'), 1.4, 24) + o.handle(L, 'las', _('Déplacez la lampe', 'Move the lamp'), 0, 32) + (hit() ? o.tag(goal(), _('Touché !', 'Hit!'), GRN, 3.6, 0, -24) : ''); } }; },
  opts: () => tog('dno', S.d.no, _('Normale et angles', 'Normal and angles')) + tog('dpr', S.d.pr, _('Rapporteur', 'Protractor')) + tog('dim', S.d.im, _('Image de la lampe', 'Image of the lamp')), opt: k => { S.d[k.slice(1)] = S.d[k.slice(1)] ? 0 : 1; },
  see: () => { const i = tn(Math.abs(inF())) + '^\\circ'; return calcul(`\\kr{i} = ${i} \\qquad \\kb{i'} = ${i}`) + calcul(`\\ko{D} = 180^\\circ - (\\kr{${i}} + \\kb{${i}}) = ${tn(180 - 2 * Math.abs(inF()))}^\\circ`) + `<p>${_('Le trait pointillé est la <b>normale</b> : la perpendiculaire au miroir. On mesure toujours les angles à partir d’elle. D est la déviation : l’angle dont le rayon a tourné.', 'The dashed line is the <b>normal</b>: the perpendicular to the mirror. Angles are always measured from it. D is the deviation: the angle by which the ray has turned.')}</p>`; },
  ctl: () => [{ id: 'la', label: _('Lampe : angle', 'Lamp: angle'), min: -10, max: 72, step: .5, fine: 1, get: () => S.d.a, set: v => { S.d.a = clamp(v, -78 - S.d.m, 78 - S.d.m); if (hit()) S.d.hit = 1; } }, { id: 'lr', label: _('Lampe : distance', 'Lamp: distance'), min: 5, max: 10, step: .1, fine: .5, get: () => S.d.r, set: v => S.d.r = v }, { id: 'mi', label: _('Miroir', 'Mirror'), min: -22, max: 22, step: .5, get: () => S.d.m, set: v => { S.d.m = v; if (hit()) S.d.hit = 1; } }],
  drag(n, q) { const v = sub2(q, C0); if (n === 'las') { ctl('la').set(clamp(atan2(-v[0], v[1]), -10, 72)); S.d.r = clamp(Math.hypot(...v), 5, 10); } else ctl('mi').set(clamp(atan2(-v[1], v[0]), -22, 22)); },
  acts: () => [{ id: 'new', label: _('Autre cible', 'Another target'), run: newGoal }], done: () => !!S.d.hit,
  async show(my) { await glide('mi', 0, my, 500); await glide('la', clamp(S.d.g, -10, 72), my); if (!hit()) await glide('mi', clamp((S.d.g - S.d.a) / 2, -22, 22), my); }
};
/* Petite lampe posée sur la table, tournée vers p */
const torch = (o, L, p) => { const a = o.P(L, .4), b = o.P(p, .4), g = atan2(b[1] - a[1], b[0] - a[0]); return `<g transform="translate(${r1(a[0])} ${r1(a[1])}) rotate(${r1(g)}) scale(${o.k})" pointer-events="none"><rect x="-30" y="-12" width="40" height="24" rx="4" fill="${INK}" stroke="#fff" stroke-width="2"/><path d="M10-15L22-18V18L10 15Z" fill="#dfe6ee" stroke="${INK}" stroke-width="2"/><ellipse cx="22" cy="0" rx="4" ry="17" fill="#ffd36b"/><rect x="-22" y="-4" width="12" height="8" rx="2" fill="#e8411f"/></g>`; };

/* ---------- Préparer la feuille ---------- */
const caps = [() => _('Tracer (Δ) et les points P', 'Draw (Δ) and the points P'), () => _('Tracer la perpendiculaire et A', 'Draw the perpendicular and A'), () => _('Tracer les rayons', 'Draw the rays'), () => _('Poser le miroir', 'Stand the mirror up')];
const says = [() => _('La feuille est vide. Commencez par la droite (Δ) : le miroir ira dessus.', 'The sheet is empty. Start with the line (Δ): the mirror will stand on it.'), () => _('Tracez maintenant la perpendiculaire, et marquez A à 10 cm.', 'Now draw the perpendicular, and mark A at 10 cm.'), () => _('Tracez les rayons qui partent de A et passent par P₁ à P₆.', 'Draw the rays that start at A and pass through P₁ to P₆.'), () => _('Posez le miroir debout sur (Δ), sa face brillante vers A.', 'Stand the mirror up on (Δ), its shiny side facing A.')];
async function trace() { const my = anim; S.pr++; if (S.pr < 4 && !calm.matches) for (grow = 0; grow < 1 && my === anim; grow = Math.min(1, grow + .07)) { draw(); await new Promise(r => setTimeout(r, 32)); } grow = 1; refresh(); }
const prep = {
  tab: () => _('Feuille', 'Sheet'), h: () => _('Préparer la feuille', 'Prepare the sheet'), ref: () => _('TP 1, procédure', 'TP 1, procedure'),
  li: () => [_('Tracez la droite <b>(Δ)</b> et marquez-y P<sub>1</sub> à P<sub>6</sub>.', 'Draw the line <b>(Δ)</b> and mark P<sub>1</sub> to P<sub>6</sub> on it.'), _('Tracez la perpendiculaire en H, puis marquez <b>A</b> à 10 cm de H.', 'Draw the perpendicular at H, then mark <b>A</b>, 10 cm from H.'), _('Avec la règle, tracez les rayons qui partent de A et passent par P<sub>1</sub> à P<sub>6</sub>.', 'With the ruler, draw the rays from A through P<sub>1</sub> to P<sub>6</sub>.'), _('Posez le miroir debout, sa face réfléchissante sur (Δ), tournée vers A.', 'Stand the mirror up, its reflecting surface on (Δ), facing A.')],
  task: () => says[Math.min(3, S.pr)](), win: () => _('La feuille est prête, comme au laboratoire.', 'The sheet is ready, as in the laboratory.'),
  scene: () => { const n = S.pr, f = grow, g = k => n > k ? 1 : n === k ? f : 0; return { cam: { pts: [[-4.5, -3], [14, -3], [-4.5, 12.4], [14, 12.4]], el: 54 }, world: world(`p${n},${f.toFixed(2)}`, p => { if (n) { delta(p, g(1)); if (g(1) === 1) points(p); } if (n > 1) perp(p, g(2)); if (n > 2) S.px.forEach(x => p.line(A, [x, 0], RED, .06, 0, g(3))); }, n > 3 ? [[0, 10, 0]] : [], n > 3 ? body(mir(0)) : null) }; },
  acts: () => S.pr < 4 ? [{ id: 'pr', main: true, label: caps[S.pr](), run: trace }] : [], done: () => S.pr > 3 && grow === 1
};

/* ---------- Viser ---------- */
const dir = l => l ? _('gauche', 'left') : _('droite', 'right');
const aimKey = m => `a${second()}${cur()}${rec()[slot()] != null}`;
function aimScene() {
  const m = M(), k = cur(), p = P(), q = rec()[slot()], d = q == null ? null : out(m, q), { E, F } = eyeAt(), i = inc(m, p), r = out(m, i);
  return { cam: { pts: [[-2.5, -3], [14.5, -3], [-2.5, 12.4], [14.5, 12.4]], el: 54 }, E, F,
    world: world(aimKey(m), s => { delta(s); perp(s); if (second()) delta2(s); S.px.forEach((x, j) => s.dot([x, 0])); s.line(A, p, RED, .07); if (d) s.line(p, add(p, d, 9.6), BLUE, .07); s.text(add(p, [0, second() ? 1 : .95]), pt(k, second() ? '’' : ''), INK, .85); }, [[...A, 0], [...add(p, m.n, .1), 1], ...(d ? [[...add(p, d, 3.4), 2], [...add(p, d, 6.8), 2]] : [])], body(m)),
    over: o => (S.light ? o.beam([A, p, add(p, r, 15)]) : '') + o.line(E, p, BLUE, 2.4, DASH) + o.eye(E, F) + (q == null ? o.handle(E, 'eye', _('Faites glisser l’œil', 'Drag the eye'), 1) : '') };
}
const aimMeter = () => { if (rec()[slot()] != null) return { v: 0, ok: true, txt: _('Épingles piquées', 'Pins inserted') }; const o = offset(); return Math.abs(o) < .32 ? { v: o / 7, ok: true, txt: _('Aligné : une seule épingle visible', 'Aligned: only one pin visible') } : { v: o / 7, ok: false, txt: Math.abs(o) < 1.3 ? _('Presque…', 'Almost…') : _(`L’image rouge est à ${dir(o < 0)}`, `The red image is on the ${dir(o < 0)}`) }; };
/* Repli sans WebGL : la même vue en dessin simple */
function flatEye() {
  const m = M(), p = P(), { E, F } = eyeAt(), see = seen(E, F), im = image(m), a = m.o, b = add(a, m.u, LM), lo = groundLine(see, a, b), hi = groundLine(see, a, b, 2.9), seg = (g, c, w) => g ? line(g[0], g[1], c, w) : ''; let s = seg(groundLine(see, A, p), RED, 3);
  if (lo && hi) { const box = [lo[0], lo[1], hi[1], hi[0]], v = see(im); s += `<clipPath id="mc">${poly(box)}</clipPath>${poly(box, 'fill="#c4d9e6"')}<g clip-path="url(#mc)"><rect y="${VIEW.yh}" width="480" height="200" fill="#e2e4dd"/>${seg(groundLine(see, im, p), RED, 3)}${pinView(atan2(v[0], v[1]), v[1], '#c4352c')}</g>${poly(box, `fill="none" stroke="${INK}" stroke-width="3"`)}`; }
  return viewBox(s + pinView(0, EYE, '#1b2a41'), _('Vue dans le miroir', 'View in the mirror'));
}
function stick() {
  if (rec()[slot()] != null) return; if (Math.abs(offset()) >= .32) { say(_(`Pas encore aligné : déplacez l’œil vers la ${dir(S.eye > inc(M(), P()))}.`, `Not aligned yet: move your eye to the ${dir(S.eye > inc(M(), P()))}.`), false); return; }
  rec()[slot()] = S.eye; const n = rec().filter(x => x == null).length; say(n ? _(`Bien visé ! Encore ${n}.`, `Well aimed! ${n} to go.`) : '', true); if (n) later(() => { setSlot(rec().findIndex(x => x == null)); S.eye = clamp(S.eye + rnd(8, 14) * (S.eye > 26 ? -1 : 1), 0, 58); say(''); }, 1300);
}
const aim = (n, li, ref) => ({
  light: true, live: true, tab: () => _('Visée', 'Sighting'), h: () => _('Tracer le rayon réfléchi', 'Trace the reflected ray'), li, ref, scene: aimScene,
  task: () => { const d = second() ? '’' : ''; return rec()[slot()] != null ? _('Les épingles bleues marquent le rayon réfléchi.', 'The blue pins mark the reflected ray.') : Math.abs(offset()) < .32 ? _('C’est aligné ! Piquez les épingles bleues.', 'Aligned! Insert the blue pins.') : _(`Point ${pn(cur(), d)} : déplacez l’œil pour cacher l’épingle rouge derrière la noire.`, `Point ${pn(cur(), d)}: move your eye to hide the red pin behind the black one.`); },
  win: () => _('Tous les rayons réfléchis sont marqués. On peut mesurer les angles.', 'All the reflected rays are marked. We can measure the angles.'),
  views: () => { const { E, F } = eyeAt(); return [{ cap: _('Ce que voit votre œil dans le miroir', 'What your eye sees in the mirror'), eye: { E, F, world: aimScene().world }, meter: aimMeter(), flat: flatEye }]; },
  ctl: () => [{ id: 'eye', label: _('Votre œil', 'Your eye'), min: -4, max: 62, step: .1, fine: .5, slow: .012, get: () => S.eye, set: v => { if (rec()[slot()] == null) S.eye = v; } }],
  now: () => rec()[slot()] == null && Math.abs(offset()) >= .32 ? [Math.abs(offset()) > 2.5 ? 'eye' : 'eye~'] : [],
  drag: (_n, q) => { const m = M(), v = sub2(q, P()); S.eye = clamp(atan2(dotp(v, m.u), dotp(v, m.n)), -4, 62); },
  pts: () => ({ n, cur: slot(), ok: k => rec()[k] != null, pick: k => { setSlot(k); if (rec()[k] != null) S.eye = rec()[k]; }, label: k => second() ? pn(PB[k], '’') : pn(k) }),
  acts: () => rec()[slot()] == null ? [{ id: 'stick', main: true, label: _('Piquer les épingles', 'Insert the pins'), run: stick }] : rec().every(x => x != null) ? [] : [{ id: 'redo', label: _('Refaire ce point', 'Redo this point'), run: () => { rec()[slot()] = null; } }], done: () => rec().every(x => x != null),
  async show(my, ok) { const j = rec()[slot()] == null ? slot() : rec().findIndex(x => x == null); setSlot(j); refresh(); const i = inc(M(), P()); await glide('eye', i + rnd(-.35, .35), my); if (Math.abs(offset()) >= .32) S.eye = i; await wait(500); if (ok()) stick(); }
});

/* ---------- Lire les angles ---------- */
function readScene() {
  const m = M(), k = cur(), p = P(), r = rec()[slot()], i = inc(m, p), b = 90 - m.al;
  return { cam: { pts: [add(p, [-4.9, -1.5]), add(p, [4.9, -1.5]), add(p, [-4.9, 5.9]), add(p, [4.9, 5.9])], el: 90 }, world: world(`r${second()}${k}${r}`, s => { delta(s); perp(s); if (second()) delta2(s); s.prot(p, 4.6, b).line(p, add(p, m.n, 6.6), GREY, .05, 1).line(A, p, RED, .075); if (r != null) s.line(p, add(p, out(m, r), 9), BLUE, .075); s.dot(p, .1).text(add(p, [0, -.75]), pt(k, second() ? '’' : ''), INK, .8); }),
    over: o => r == null ? '' : o.arc(p, 2.1, b, b + i, RED) + o.arc(p, 2.1, b, b - r, BLUE) + o.tag(add(p, [cos(b + i / 2), sin(b + i / 2)], 2.9), 'i', RED, 0, i < 14 ? -14 : 0) + o.tag(add(p, [cos(b - r / 2), sin(b - r / 2)], 2.9), 'i’', BLUE, 0, r < 14 ? 14 : 0) };
}
const need = () => ({ ok: null, msg: _('Visez d’abord ce point avec les épingles.', 'First sight this point with the pins.') });
const read = (ks, pre, ref) => ({
  tri: true, tab: () => _('i et i’', 'i and i’'), h: () => _('Mesurer i et i’', 'Measure i and i’'), ref, scene: readScene,
  li: () => pre === 'a' ? [_('On retire le miroir et on trace les rayons.', 'The mirror is removed and the rays are drawn.'), _('Lisez <b>i</b>, l’angle d’incidence, et <b>i’</b>, l’angle de réflexion. Les deux se comptent à partir de la normale.', 'Read <b>i</b>, the angle of incidence, and <b>i’</b>, the angle of reflection. Both are measured from the normal.')] : [_('La normale a tourné avec le miroir : le rapporteur se pose sur (Δ’).', 'The normal has turned with the mirror: the protractor stands on (Δ’).'), _('Lisez <b>i</b> et <b>i’</b> pour les deux rayons.', 'Read <b>i</b> and <b>i’</b> for the two rays.')],
  task: () => rec()[slot()] == null ? need().msg : _(`Point ${pn(cur(), pre === 'b' ? '’' : '')} : lisez les deux angles dans les loupes, puis remplissez le tableau.`, `Point ${pn(cur(), pre === 'b' ? '’' : '')}: read the two angles in the magnifiers, then fill in the table.`),
  win: () => _('Tableau complet. Comparez les deux colonnes dans le cahier, plus bas.', 'The table is complete. Compare the two columns in the lab book below.'),
  views: () => { const r = rec()[slot()], j = slot(), h = helped(pre + 'i' + j, pre + 'r' + j); return r == null ? [] : [{ cap: `${pn(cur(), pre === 'b' ? '’' : '')}${CO()} ` + _('i à la loupe, en rouge', 'i magnified, in red'), svg: angleLoupe(inc(M(), P()), RED, -1, h) }, { cap: `${pn(cur(), pre === 'b' ? '’' : '')}${CO()} ` + _('i’ à la loupe, en bleu', 'i’ magnified, in blue'), svg: angleLoupe(r, BLUE, 1, h) }]; },
  pts: () => ({ hide: true, n: ks.length, cur: slot(), ok: k => has(pre + 'i' + k) && has(pre + 'r' + k), pick: setSlot, label: k => pn(ks[k], pre === 'b' ? '’' : '') }),
  form: () => table({ n: ks.length, cur: slot(), lab: k => pn(ks[k], pre === 'b' ? '’' : ''), cols: [{ id: k => pre + 'i' + k, h: 'i (°)', c: RED }, { id: k => pre + 'r' + k, h: 'i’ (°)', c: BLUE }] }) + verify(),
  check(id, v) {
    const j = +id.slice(2), r = rec()[j]; if (r == null) return need(); const t = id[1] === 'i' ? inc(M(), P(ks[j])) : r; if (Math.abs(v - t) <= 1.05) return { ok: true, msg: _('Juste !', 'Correct!') };
    return { ok: false, msg: Math.abs(90 - v - t) < 2 ? _('Vous avez mesuré l’angle avec le miroir : comptez à partir de la normale, au 0.', 'You measured the angle with the mirror: count from the normal, at 0.') : (S.bad[id] || 0) >= 1 ? _('Presque : regardez la loupe, tous les degrés y sont maintenant écrits.', 'Not quite: look at the magnifier, all the degrees are now written there.') : _('Pas encore : comptez les petits traits dans la loupe, 1° chacun.', 'Not yet: count the small marks in the magnifier, 1° each.') };
  },
  after() { const j = ks.findIndex((_k, i) => !(has(pre + 'i' + i) && has(pre + 'r' + i))); if (j >= 0) { setSlot(j); say(''); } }, done: () => ks.every((_k, j) => has(pre + 'i' + j) && has(pre + 'r' + j)),
  async show(my, ok) { const j = slot(); if (rec()[j] == null) return say(need().msg, false); if (!has(pre + 'i' + j)) { fill(pre + 'i' + j, Math.round(inc(M(), P(ks[j])))); await wait(600); } if (ok() && !has(pre + 'r' + j)) fill(pre + 'r' + j, Math.round(rec()[j])); await wait(700); if (ok()) this.after(); }
});

/* ---------- La loi ---------- */
const lsq = () => { let a = 0, b = 0; for (let j = 0; j < 6; j++) { const x = val('ai' + j), y = val('ar' + j); a += x * x; b += x * y; } return b / a; };
const tableOk = () => steps1[3].done(), fitOk = () => tableOk() && Math.abs(S.h - lsq()) < .025;
const law = {
  live: true, tab: () => _('Loi', 'Law'), h: () => _('Trouver la loi', 'Find the law'), ref: () => _('TP 1, partie a, questions 1 à 3', 'TP 1, part a, questions 1 to 3'),
  li: () => [_('Réglez la <b>droite</b> : elle part de 0 et passe au milieu des points.', 'Adjust the <b>line</b>: it starts at 0 and passes through the middle of the points.'), _('Calculez i’ / i au point orange. Que remarquez-vous ?', 'Calculate i’ / i at the orange point. What do you notice?')],
  task: () => !tableOk() ? _('Il manque des mesures : finissez d’abord l’étape « i et i’ ».', 'Some measurements are missing: finish the step “i and i’” first.') : fitOk() ? _('La droite passe bien. Divisez maintenant i’ par i au point orange.', 'The line fits. Now divide i’ by i at the orange point.') : _('Tirez le point orange pour que la droite passe au milieu des croix rouges.', 'Pull the orange point until the line passes through the middle of the red crosses.'),
  win: () => _('i’ / i vaut 1 : les deux angles sont égaux. C’est la loi de la réflexion, i’ = i.', 'i’ / i is 1: the two angles are equal. This is the law of reflection, i’ = i.'),
  svg: () => graph({ label: 'i’(i)', x: { from: 0, per: 5, n: 8, name: _('i (degrés)', 'i (degrees)') }, y: { from: 0, per: 5, n: 9, name: _('i’ (degrés)', 'i’ (degrees)') }, body: (x, y) => { let s = line([x(0), y(0)], [x(40), y(40 * S.h)], fitOk() ? GRN : INK, 3.4); for (let j = 0; j < 6; j++) if (has('ai' + j) && has('ar' + j)) s += plus([x(val('ai' + j)), y(val('ar' + j))]); return s + dot([x(30), y(30 * S.h)], 10, ORA) + handle([x(30), y(30 * S.h)], 'h', 30); } }).svg,
  see: () => `<p>${_('Au point orange :', 'At the orange point:')}</p>` + calcul(`\\kr{i} = 30^\\circ \\qquad \\kb{i'} = ${tn(30 * S.h, 1)}^\\circ`),
  now: () => fitOk() ? [] : ['h'], ctl: () => [{ id: 'h', label: _('Droite', 'Line'), min: .6, max: 1.35, step: .005, get: () => S.h, set: v => S.h = v }], drag: (_n, q) => { S.h = clamp((400 - q[1]) / 40 * 5 / 30, .6, 1.35); },
  form: () => fitOk() ? `<div class="fields"><div class="eq">${tex(`\\dfrac{\\kb{i'}}{\\kr{i}} = \\dfrac{${tn(30 * S.h, 1)}}{30} =`)} ${inp('k', 'i’ / i')}</div>${verify()}</div>` : '',
  check: (_id, v) => !fitOk() ? { ok: null, msg: _('Placez d’abord la droite au milieu des croix.', 'First put the line through the middle of the crosses.') } : Math.abs(v - S.h) <= .012 ? { ok: true, msg: '' } : { ok: false, msg: _(`Tapez ${num(30 * S.h, 1)} ÷ 30 dans la calculatrice.`, `Type ${num(30 * S.h, 1)} ÷ 30 in the calculator.`) },
  done: () => has('k'), async show(my, ok) { if (!tableOk()) return; if (!fitOk()) { await glide('h', lsq(), my); return; } if (ok()) fill('k', S.h.toFixed(2)); }
};

/* ---------- L'image de A ---------- */
const QZ = () => [
  [_('Les rayons prolongés se coupent :', 'The extended rays cross:'), [_('en des points éloignés', 'at points far apart'), _('presque au même point', 'almost at the same point')], 1, _('Les croisements tiennent dans quelques millimètres : c’est l’erreur normale de la visée.', 'The crossings lie within a few millimetres: this is the normal error of the sighting.')],
  [_('La lumière passe-t-elle vraiment par A’ ?', 'Does light really pass through A’?'), [_('non : A’ est virtuelle', 'no: A’ is virtual'), _('oui : A’ est réelle', 'yes: A’ is real')], 0, _('Il n’y a pas de lumière derrière le miroir : les rayons semblent seulement venir de A’.', 'There is no light behind the mirror: the rays only seem to come from A’.')],
  [_('Par rapport au miroir, A et A’ sont :', 'With respect to the mirror, A and A’ are:'), [_('à des distances différentes', 'at different distances'), _('symétriques', 'symmetrical')], 1, _('HA’ et HA = 10 cm sont égales, à l’erreur de mesure près.', 'HA’ and HA = 10 cm are equal, within the measurement error.')]], GOOD = [1, 0, 1];
const aimed = () => S.q.every(r => r != null);
const mark = () => { if (Math.hypot(...sub2(S.mk, cross())) > .42) return say(_('Pas tout à fait : mettez la croix là où les traits se coupent, dans la loupe.', 'Not quite: put the cross where the lines meet, in the magnifier.'), false); S.mkd = 1; say(''); };
const img = {
  live: true, tab: () => _('Image', 'Image'), h: () => _('Construire l’image de A', 'Construct the image of A'), ref: () => _('TP 1, partie a, questions 4 à 6', 'TP 1, part a, questions 4 to 6'),
  li: () => [_('On prolonge les rayons réfléchis derrière le miroir, en pointillés.', 'The reflected rays are extended behind the mirror with dashed lines.'), _('Placez le repère là où ils se croisent : c’est <b>A’</b>, l’image de A.', 'Put the marker where they cross: this is <b>A’</b>, the image of A.'), _('Lisez HA’ sur la règle et comparez avec HA = 10 cm.', 'Read HA’ on the ruler and compare it with HA = 10 cm.')],
  task: () => !aimed() ? _('Finissez d’abord la visée des six points.', 'Finish sighting the six points first.') : !S.mkd ? _('Les rayons réfléchis semblent venir d’un même point. Glissez la croix rouge dessus.', 'The reflected rays seem to come from one point. Drag the red cross onto it.') : !has('ha') ? _('Lisez sur la règle la distance entre H et A’.', 'Read on the ruler the distance between H and A’.') : _('Dernières questions : cliquez sur la bonne réponse.', 'Last questions: click the right answer.'),
  win: () => _('A’ est l’image virtuelle de A, symétrique par rapport au miroir.', 'A’ is the virtual image of A, symmetrical with respect to the mirror.'),
  scene: () => { const m = mir(0); return { cam: { pts: [[-5.4, -13], [11, -13], [-5.4, 2.6], [11, 2.6]], el: 90 }, world: world(`i${S.mkd}${S.q.join()}`, s => { delta(s); s.line([0, -14], [0, 10], GREY, .05, 1).text([-.75, .85], 'H'); S.q.forEach((r, k) => { if (r == null) return; const p = P(k, m), d = out(m, r); s.line(p, add(p, d, 9), BLUE, .07).line(p, add(p, d, -14), BLUE, .045, 1); }); if (S.mkd) ruler(s); }), over: o => { const c = o.P(S.mk), w = 17 * o.k; return `<path d="M${r1(c[0] - w)} ${r1(c[1])}h${2 * w}M${r1(c[0])} ${r1(c[1] - w)}v${2 * w}" stroke="${RED}" stroke-width="3.4" pointer-events="none"/>` + (S.mkd ? o.tag(S.mk, 'A’', RED, 0, 34, -20) : aimed() ? o.handle(S.mk, 'mk', _('Glissez la croix', 'Drag the cross')) : ''); } }; },
  views() { if (!aimed()) return []; if (S.mkd) return [{ cap: _('La règle à la loupe (le 0 est en H)', 'The magnified ruler (0 is at H)'), svg: rulerLoupe(-S.mk[1]) }]; const m = mir(0), k = 66, q = p => [240 + (p[0] - S.mk[0]) * k, 105 + (p[1] - S.mk[1]) * k]; let s = '<rect width="480" height="210" fill="#fdfcf9"/>'; S.q.forEach((r, j) => { const p = P(j, m), d = out(m, r); s += line(q(add(p, d, -4)), q(add(p, d, -17)), BLUE, 3, DASH); }); return [{ cap: _('Autour de la croix, à la loupe', 'Around the cross, magnified'), svg: `<svg viewBox="0 0 480 210" role="img" aria-label="${_('Croisement des rayons', 'Crossing of the rays')}">${s}<path d="M210 105h60M240 75v60" stroke="${RED}" stroke-width="3.4"/></svg>` }]; },
  ctl: () => S.mkd || !aimed() ? [] : [{ id: 'mx', label: _('Croix : gauche, droite', 'Cross: left, right'), min: -4, max: 8, step: .05, fine: .1, slow: .006, get: () => S.mk[0], set: v => S.mk[0] = v }, { id: 'my', label: _('Croix : bas, haut', 'Cross: down, up'), min: 3, max: 12.5, step: .05, fine: .1, slow: .006, get: () => -S.mk[1], set: v => S.mk[1] = -v }],
  drag: (_n, q) => { S.mk = [clamp(q[0], -4, 8), clamp(q[1], -12.5, -3)]; }, acts: () => !aimed() ? [] : S.mkd ? (has('ha') ? [] : [{ id: 'mv', label: _('Déplacer la croix', 'Move the cross'), run: () => { S.mkd = 0; } }]) : [{ id: 'mark', main: true, label: _('Marquer A’ ici', 'Mark A’ here'), run: mark }],
  form: () => !S.mkd ? '' : !has('ha') ? `<div class="fields">${ask('HA’', 'ha', 'cm')}${verify()}</div>` : calcul(`HA' = ${tv('ha')}\\ \\text{cm} \\qquad HA = 10\\ \\text{cm}`) + QZ().map((z, i) => i === 0 || S.qz['z' + (i - 1)] === GOOD[i - 1] ? quiz('z' + i, ...z) : '').join(''),
  check: (_id, v) => Math.abs(v + S.mk[1]) <= .105 ? { ok: true, msg: '' } : { ok: false, msg: v > 20 ? _('Écrivez la distance en centimètres, par exemple 9,7.', 'Type the distance in centimetres, for example 9.7.') : _('Pas encore : chaque petit trait vaut 1 mm, soit 0,1 cm.', 'Not yet: each small mark is 1 mm, that is 0.1 cm.') },
  done: () => S.mkd && has('ha') && GOOD.every((g, i) => S.qz['z' + i] === g),
  async show(my, ok) { if (!aimed()) return; if (!S.mkd) { const c = cross(); await glide('mx', c[0], my, 700); await glide('my', -c[1], my, 700); if (ok()) mark(); } else if (!has('ha')) fill('ha', (-S.mk[1]).toFixed(1)); else { const i = GOOD.findIndex((g, j) => S.qz['z' + j] !== g); S.qz['z' + i] = GOOD[i]; } }
};
/* Règle en papier posée le long de HA', le 0 en H */
function ruler(s) { const g = s; g.line([-.55, .2], [-.55, -12.4], '#ffe1b8', 1.1); g.line([0, .2], [0, -12.4], '#9a5a2a', .05).line([-1.1, .2], [-1.1, -12.4], '#9a5a2a', .04); for (let k = 0; k <= 120; k++) g.line([0, -k / 10], [k % 10 ? k % 5 ? -.18 : -.28 : -.42, -k / 10], '#7a4218', k % 10 ? .02 : .04); for (let c = 0; c <= 12; c++) g.text([-.76, -c], c, '#7a4218', .5); }

/* ---------- Deuxième position ---------- */
const turn = {
  tab: () => 'α', h: () => _('Tourner le miroir de α', 'Turn the mirror by α'), ref: () => _('TP 1, procédure, deuxième position', 'TP 1, procedure, second position'),
  li: () => [_('On trace une autre droite <b>(Δ’)</b>, qui fait un petit angle α avec (Δ).', 'Another line <b>(Δ’)</b> is drawn, at a small angle α with (Δ).'), _('On prolonge les rayons AP<sub>2</sub> et AP<sub>6</sub> jusqu’à (Δ’) : ils la coupent en P’<sub>2</sub> et P’<sub>6</sub>.', 'The rays AP<sub>2</sub> and AP<sub>6</sub> are extended to (Δ’): they meet it at P’<sub>2</sub> and P’<sub>6</sub>.'), _('Lisez l’angle <b>α</b> au rapporteur.', 'Read the angle <b>α</b> with the protractor.')],
  task: () => _('Choisissez de combien tourner le miroir, puis lisez l’angle α entre (Δ) et (Δ’).', 'Choose how much to turn the mirror, then read the angle α between (Δ) and (Δ’).'), win: () => _('Vous connaissez α. Le miroir est maintenant posé sur (Δ’).', 'You know α. The mirror now stands on (Δ’).'),
  scene: () => { const m = m2(); return { cam: { pts: [[-4, -4], [8, -4], [-4, 1.6], [8, 1.6]], el: 90 }, world: world('t', s => { delta(s); s.prot(m.o, 4.3, 0, 0, 90, -1); delta(s); delta2(s); s.dot(m.o); PB.forEach(k => s.line(A, P(k, m), RED, .05).dot(P(k, m)).text(add(P(k, m), [.1, -.8]), pt(k, '’'), INK, .7)); }), over: o => o.arc(m.o, 2.6, 0, -m.al, '#8a3fc0', 4) + o.tag(add(m.o, [cos(m.al / 2), -sin(m.al / 2)], 6.6), 'α', '#8a3fc0') }; },
  ctl: () => [{ id: 'al', label: _('Tourner le miroir', 'Turn the mirror'), min: 4, max: 11, step: .5, get: () => S.al, set: v => { v = Math.round(v * 2) / 2; if (v !== S.al) { S.al = v; S.bq = [null, null]; for (const k of ['al', 'bi0', 'br0', 'bi1', 'br1', 'c20', 'c21', 'd0', 'd1', 'kk']) { delete S.v[k]; delete S.ok[k]; } form(); } } }],
  views: () => [{ cap: _('Le rapporteur à la loupe (le 0 est sur (Δ))', 'The magnified protractor (0 is on (Δ))'), svg: angleLoupe(S.al, INK, -1, helped('al')) }], form: () => `<div class="fields">${ask('α', 'al', '°')}${verify()}</div>`,
  check: (_id, v) => Math.abs(v - S.al) <= 1.05 ? { ok: true, msg: _('Juste !', 'Correct!') } : { ok: false, msg: _('Pas encore : lisez là où (Δ’) coupe le rapporteur.', 'Not yet: read where (Δ’) crosses the protractor.') }, done: () => has('al'), async show() { fill('al', Math.round(S.al)); }
};
const base1 = j => ['ai' + PB[j], 'ar' + PB[j]], sum1 = j => base1(j).reduce((a, i) => a + val(i), 0), sum2 = j => val('bi' + j) + val('br' + j), ready1 = j => base1(j).every(has), ready2 = j => has('bi' + j) && has('br' + j), dd = j => Math.abs(val('c1' + j) - val('c2' + j)), D2OK = () => ['c10', 'c11', 'c20', 'c21'].every(has);
const missing = () => !ready1(0) || !ready1(1) ? _('Il manque des mesures : faites d’abord P₂ et P₆ avec le miroir en position 1.', 'Some measurements are missing: first do P₂ and P₆ with the mirror in position 1.') : _('Il manque des mesures : finissez d’abord l’étape « i et i’ ».', 'Some measurements are missing: finish the step “i and i’” first.');
const allIn = () => [0, 1].every(j => ready1(j) && ready2(j));
function devScene() {
  const j = S.bk, a = mir(0), b = m2(), k = PB[j], p = P(k, a), q = P(k, b), i = inc(a, p), u = out(a, S.q[k] ?? i), v = out(b, S.bq[j] ?? i + S.al);
  return { cam: { pts: [[-4.5, -3.4], [14.2, -3.4], [-4.5, 11.2], [14.2, 11.2]], el: 90 }, world: world(`v${j}`, s => { delta(s); delta2(s); s.dot(A, .13, RED).text([-.95, 10.2], 'A', RED, 1.1).line(A, add(A, unit(sub2(q, A)), 24), RED, .04, 1); }), over: o => o.beam([A, p, add(p, u, 11)], BLUE) + o.beam([A, q, add(q, v, 11)], ORA) + o.tag(add(p, u, 7), _('avant', 'before'), BLUE) + o.tag(add(q, v, 7), _('après', 'after'), '#b85f00') };
}
const ptsB = ok => () => ({ n: 2, cur: S.bk, ok, pick: k => S.bk = k, label: k => _('Rayon ', 'Ray ') + 'AP<sub>' + (PB[k] + 1) + '</sub>' });
const dev = {
  tab: () => 'D', h: () => _('Calculer les déviations', 'Calculate the deviations'), ref: () => _('TP 1, partie b, question 1', 'TP 1, part b, question 1'),
  li: () => [_('La déviation est l’angle dont le miroir fait tourner le rayon : <b>D = 180° − (i + i’)</b>.', 'The deviation is the angle by which the mirror turns the ray: <b>D = 180° − (i + i’)</b>.'), _('Calculez-la pour les deux rayons, dans les deux positions du miroir.', 'Calculate it for the two rays, in the two positions of the mirror.')],
  task: () => allIn() ? _('La déviation D dit de combien le miroir fait tourner le rayon. Calculez-la avant et après la rotation.', 'The deviation D says how much the mirror turns the ray. Calculate it before and after the rotation.') : missing(), win: () => _('Les déviations ont changé quand le miroir a tourné. De combien ?', 'The deviations changed when the mirror turned. By how much?'),
  scene: devScene, pts: ptsB(j => has('c1' + j) && has('c2' + j)),
  form: () => { const j = S.bk; return allIn() ? calcul('D = 180^\\circ - (\\kr{i} + \\kb{i\'})') + `<div class="eq"><label for="in-c1${j}" style="color:var(--kb)">${_('Avant', 'Before')}${CO()}</label>${tex(`D = 180 - (${tv(base1(j)[0])} + ${tv(base1(j)[1])}) =`)}${inp('c1' + j, 'D')}°</div><div class="eq"><label for="in-c2${j}" style="color:var(--ko)">${_('Après', 'After')}${CO()}</label>${tex(`D' = 180 - (${tv('bi' + j)} + ${tv('br' + j)}) =`)}${inp('c2' + j, 'D’')}°</div>${verify()}` : ''; },
  check(id, v) { const j = +id[2]; return Math.abs(v - (180 - (id[1] === '1' ? sum1(j) : sum2(j)))) <= .55 ? { ok: true, msg: _('Juste !', 'Correct!') } : { ok: false, msg: _('Additionnez d’abord les deux angles, puis enlevez la somme de 180.', 'First add the two angles, then take the sum away from 180.') }; },
  after() { if (!D2OK()) { S.bk = has('c10') && has('c20') ? 1 : 0; say(''); } }, done: D2OK, async show(my, ok) { if (!allIn()) return; const j = S.bk; fill('c1' + j, +(180 - sum1(j)).toFixed(1)); await wait(600); if (ok()) fill('c2' + j, +(180 - sum2(j)).toFixed(1)); await wait(700); if (ok()) this.after(); }
};
const comp = {
  tab: () => 'ΔD', h: () => _('Comparer ΔD et α', 'Compare ΔD and α'), ref: () => _('TP 1, partie b, questions 2 et 3', 'TP 1, part b, questions 2 and 3'),
  li: () => [_('Calculez <b>ΔD</b>, la différence entre les deux déviations.', 'Calculate <b>ΔD</b>, the difference between the two deviations.'), _('Faites la moyenne des deux ΔD et divisez-la par α. Quelle relation trouvez-vous ?', 'Take the average of the two ΔD and divide it by α. Which relation do you find?')],
  task: () => !D2OK() || !has('al') ? _('Calculez d’abord les quatre déviations.', 'First calculate the four deviations.') : !has('d0') || !has('d1') ? _('De combien le rayon réfléchi a-t-il tourné ? Faites la différence entre D et D’.', 'How much has the reflected ray turned? Take the difference between D and D’.') : _('Comparez avec l’angle du miroir : divisez la moyenne de ΔD par α.', 'Compare with the mirror angle: divide the average ΔD by α.'),
  win: () => _('ΔD ≈ 2 α : le rayon réfléchi tourne deux fois plus que le miroir.', 'ΔD ≈ 2 α: the reflected ray turns twice as much as the mirror.'), scene: devScene, pts: ptsB(j => has('d' + j)),
  form: () => !D2OK() || !has('al') ? '' : [0, 1].map(j => `<div class="eq"><label for="in-d${j}">AP<sub>${PB[j] + 1}</sub>${CO()}</label>${tex(`\\ko{\\Delta D} = |${tv('c1' + j)} - ${tv('c2' + j)}| =`)}${inp('d' + j, 'ΔD')}°</div>`).join('') + (has('d0') && has('d1') ? `<div class="eq">${tex(`\\dfrac{\\ko{\\Delta D}}{\\kv{\\alpha}} = \\dfrac{(${tv('d0')} + ${tv('d1')}) / 2}{${tv('al')}} =`)}${inp('kk', 'ΔD / α')}</div>` : '') + verify(),
  check(id, v) { if (id === 'kk') { const t = (dd(0) + dd(1)) / 2 / val('al'); return Math.abs(v - t) < .06 ? { ok: true, msg: '' } : { ok: false, msg: _('Tapez le calcul dans la calculatrice, avec les parenthèses.', 'Type the calculation in the calculator, with the brackets.') }; } return Math.abs(v - dd(+id[1])) <= .25 ? { ok: true, msg: _('Juste !', 'Correct!') } : { ok: false, msg: _('Refaites la soustraction.', 'Do the subtraction again.') }; },
  done: () => ['d0', 'd1', 'kk'].every(has), async show() { if (!D2OK()) return; const k = ['d0', 'd1', 'kk'].find(x => !has(x)); fill(k, k === 'kk' ? ((dd(0) + dd(1)) / 2 / val('al')).toFixed(2) : +dd(+k[1]).toFixed(1)); }
};

const p2 = () => _('TP 1, procédure, deuxième position', 'TP 1, procedure, second position');
const steps1 = [free, prep, aim(6, () => [_('Une épingle rouge est piquée en A, une noire au point visé, contre le miroir.', 'A red pin is at A and a black one at the chosen point, against the mirror.'), _('Fermez un œil et regardez dans le miroir. Déplacez l’<b>œil</b> jusqu’à ce que l’image de A se cache derrière l’épingle noire.', 'Close one eye and look into the mirror. Move your <b>eye</b> until the image of A hides behind the black pin.'), _('Piquez les deux épingles bleues devant elles : elles marquent le rayon réfléchi.', 'Insert the two blue pins in front of them: they mark the reflected ray.')], () => _('TP 1, procédure, figure 2', 'TP 1, procedure, figure 2')), read([0, 1, 2, 3, 4, 5], 'a', () => _('TP 1, tableau de mesures', 'TP 1, data table')), law, img];
const steps2 = [turn, aim(2, () => [_('Le miroir est posé sur (Δ’). L’épingle rouge reste en A.', 'The mirror stands on (Δ’). The red pin stays at A.'), _('Comme avant, déplacez l’<b>œil</b> jusqu’à ce que l’image de A se cache derrière l’épingle noire.', 'As before, move your <b>eye</b> until the image of A hides behind the black pin.'), _('Piquez les deux épingles bleues.', 'Insert the two blue pins.')], p2), read(PB, 'b', p2), dev, comp];

start({
  key: 'tp-snv-1', ver: 3,
  fresh: () => ({ d: { a: 38, m: 0, r: 9, no: 1, pr: 0, im: 0, g: 58 - Math.round(rnd(0, 3)) * 24 + 1, hit: 0 }, px: [6, 11, 16, 21, 26, 30].map(a => 10 * tan(a + rnd(-1.2, 1.2))), al: Math.round(rnd(6, 9) * 2) / 2, pr: 0, k: 0, eye: 22, q: Array(6).fill(null), h: .75, mk: [4.5, -6], mkd: 0, bk: 0, bq: [null, null] }),
  exps: [{ name: () => _('Position 1', 'Position 1'), steps: steps1 },
    { name: () => _('Position 2 : miroir tourné', 'Position 2: turned mirror'), steps: steps2 }],
  text: () => ({ title: _('TP 1 : Réflexion', 'TP 1: Reflection'),
    real: _('Le reflet dans le miroir est calculé rayon par rayon avec la loi de la réflexion : il bouge comme dans un vrai miroir quand l’œil se déplace. Simplifié : les épingles sont parfaitement verticales et le miroir renvoie la lumière par sa face avant. Un miroir argenté au dos ajoute un petit décalage dû à l’épaisseur du verre. Les points changent à chaque « Recommencer » : ces résultats ne remplacent pas vos mesures.', 'The reflection in the mirror is calculated ray by ray with the law of reflection: it moves as in a real mirror when your eye moves. Simplified: the pins are perfectly vertical and the mirror reflects light from its front face. A mirror silvered on the back adds a small shift caused by the thickness of the glass. The points change with each “Start again”: these results do not replace your measurements.'),
    src: _('Méthode, tableau et questions : texte du TP 1, « Property of a mirror and verification of Snell-Descartes’ 1st law ». Loi de la réflexion : OpenStax, <i>University Physics</i>, vol. 3, chapitre 1.', 'Method, table and questions: TP 1 text, “Property of a mirror and verification of Snell-Descartes’ 1st law”. Law of reflection: OpenStax, <i>University Physics</i>, vol. 3, chapter 1.') }),
  book() {
    const J = [0, 1, 2, 3, 4, 5].filter(j => has('ai' + j) && has('ar' + j)); let l = '', r = '';
    if (J.length) l += `<h3>${_('Loi de la réflexion', 'Law of reflection')}</h3><table><tr><th></th><th>i (°)</th><th>i’ (°)</th><th>i’ − i (°)</th></tr>${J.map(j => `<tr><th>${pn(j)}</th><td>${S.v['ai' + j]}</td><td>${S.v['ar' + j]}</td><td>${num(val('ar' + j) - val('ai' + j), 1)}</td></tr>`).join('')}</table>`;
    if (has('k')) r += `<h3>${_('Pente', 'Slope')}</h3>${calcul(`\\dfrac{\\kb{i'}}{\\kr{i}} = \\dfrac{${tn(30 * val("k"), 1)}^\\circ}{30^\\circ} = ${tv("k")}`)}<p class="c">${_('Une lecture au rapporteur se fait à 1° près : les deux angles sont donc égaux. Sources d’erreur au laboratoire : épingles penchées, trait trop épais, miroir mal posé sur (Δ).', 'A protractor is read within 1°, so the two angles are equal. Sources of error in the laboratory: tilted pins, a thick pencil line, a mirror not exactly on (Δ).')}</p>`;
    if (has('ha')) r += `<h3>${_('Image de A', 'Image of A')}</h3>${calcul(`HA' = ${tv('ha')}\\ \\text{cm} \\qquad HA = 10\\ \\text{cm}`)}<p>${_('Écart :', 'Difference:')} ${num(Math.abs(val('ha') - 10), 1)} cm.</p>${img.done() ? `<p class="c">${_('Le miroir plan est <b>stigmatique</b> : à un point objet, il fait correspondre un seul point image. A’ est <b>virtuelle</b> et <b>symétrique</b> de A.', 'The plane mirror is <b>stigmatic</b>: one object point gives one image point. A’ is <b>virtual</b> and <b>symmetrical</b> to A.')}</p>` : ''}`;
    if (has('al')) { l += `<h3>${_('Rotation du miroir', 'Rotation of the mirror')}</h3><p>α = <b>${S.v.al}°</b></p>`; const K = [0, 1].filter(ready2); if (K.length) l += `<table><tr><th></th><th>i (°)</th><th>i’ (°)</th></tr>${K.map(j => `<tr><th>${pn(PB[j], '’')}</th><td>${S.v['bi' + j]}</td><td>${S.v['br' + j]}</td></tr>`).join('')}</table>`; }
    [0, 1].forEach(j => { if (has('d' + j)) r += `<h3>${_('Rayon', 'Ray')} AP<sub>${PB[j] + 1}</sub></h3>` + calcul(`\\begin{aligned} D &= 180^\\circ - (${tv(base1(j)[0])}^\\circ + ${tv(base1(j)[1])}^\\circ) = ${tv('c1' + j)}^\\circ \\\\ D' &= 180^\\circ - (${tv('bi' + j)}^\\circ + ${tv('br' + j)}^\\circ) = ${tv('c2' + j)}^\\circ \\\\ \\ko{\\Delta D} &= ${tv('d' + j)}^\\circ \\end{aligned}`); });
    if (has('kk')) r += `${calcul(`\\dfrac{\\ko{\\Delta D}}{\\kv{\\alpha}} = \\dfrac{(${tv('d0')} + ${tv('d1')}) / 2}{${tv('al')}} = ${tv('kk')}`)}<p>${_('La théorie donne 2.', 'Theory gives 2.')}</p><p class="c">${_('Chaque angle est lu à 1° près et ΔD en utilise quatre : un écart de 1° à 3° est normal.', 'Each angle is read within 1° and ΔD uses four of them: a difference of 1° to 3° is normal.')}</p>`;
    return l || r ? `<div>${l}</div><div>${r}</div>` : '';
  }
});
}

/* Cours du TP 1 : réflexion, image dans un miroir plan, miroir qui tourne. */
{
const { sec, p, ul, ol, eq, key, ex, fig, sum, go, exos, hot, ray, pin, mirror, ang, right } = COUR;
const VIO = '#8a3fc0', ORA = '#c26400', GRN = '#1c7a3e';
const dir = a => [cos(a), sin(a)], pol = (o, r, a) => [o[0] + r * cos(a), o[1] + r * sin(a)]; // angles en degrés de l'écran, y vers le bas

/* ---------- Figure 1 : la loi ---------- */
FIGS.refl = {
  W: 560, H: 400, alt: () => _('Un rayon se réfléchit sur un miroir plan', 'A ray is reflected by a plane mirror'), s: () => ({ a: 40, m: 0, rap: 0, err: 0 }),
  svg(s) {
    const O = [280, 92], i = s.a + s.m, aL = 90 + s.a, aN = 90 - s.m, aR = 90 - s.a - 2 * s.m, L = pol(O, 236, aL), E = pol(O, Math.min(262, 240 / Math.max(.3, cos(aR))), aR), u = [cos(s.m), -sin(s.m)], b = [-sin(s.m), -cos(s.m)], e = add(O, u, 210);
    return mm(560, 400) + (s.rap ? protN(O, 150, aN) : '') + mirror(O, u, b, 420) + line(O, pol(O, 270, aN), GREY, 2.2, DASH) + text(add(pol(O, 270, aN), [0, 24]), _('normale', 'normal'), GREY, 19)
      + ray(L, O, RED, 4, .55) + ray(O, E, BLUE, 4, .5) + (i > 3 ? ang(O, 78, aL, aN, 'i', RED, 20) + ang(O, 78, aN, aR, 'i’', BLUE, 20) : '')
      + (s.err ? ang(O, 118, aL, 180 - s.m, '', ORA) + text(add(pol(O, 118, (aL + 180 - s.m) / 2), [-44, 10]), '90° − i', ORA, 21) : '') + pin(O, INK, 'P', [b[0] * 32, b[1] * 32 + 8]) + pin(L, RED, 'A', [Math.max(14 - L[0], 40 * cos(aL)), 40 * sin(aL) + 8]) + eyeTop(E, aR + 180) + hot(L, 'a', 26) + hot(e, 'm', 20);
  },
  drag(s, n, q) { const O = [280, 92]; if (n === 'a') s.a = clamp(atan2(q[1] - O[1], q[0] - O[0]) - 90, 4 - Math.min(0, s.m), 78 - Math.max(0, s.m)); else s.m = clamp(-atan2(q[1] - O[1], q[0] - O[0]), Math.max(-20, 4 - s.a), Math.min(20, 78 - s.a)); },
  ctl: s => [{ id: 'a', label: _('Épingle A', 'Pin A'), min: 4, max: 78, v: s.a, set: v => s.a = clamp(v, 4 - Math.min(0, s.m), 78 - Math.max(0, s.m)) }, { id: 'm', label: _('Miroir', 'Mirror'), min: -20, max: 20, v: s.m, set: v => s.m = clamp(v, Math.max(-20, 4 - s.a), Math.min(20, 78 - s.a)) }],
  tog: s => [['rap', _('Rapporteur', 'Protractor'), s.rap], ['err', _('L’erreur à éviter', 'The mistake to avoid'), s.err]], set: (s, k) => { s[k] = s[k] ? 0 : 1; },
  live: s => { const i = tn(s.a + s.m) + '^\\circ'; return [`\\kr{i} = ${i} \\qquad \\kb{i'} = ${i}`]; },
  say: s => s.err ? _(`Mesuré depuis le miroir, l’angle vaudrait ${num(90 - s.a - s.m)}° : ce n’est pas $i$.`, `Measured from the mirror, the angle would be ${num(90 - s.a - s.m)}°: this is not $i$.`) : _('Déplacez l’épingle A et tournez le miroir : les deux angles restent égaux.', 'Move the pin A and turn the mirror: the two angles stay equal.')
};

/* ---------- Figure : viser avec des épingles ---------- */
const VP = [300, 56], VI = s => [s.A[0], 2 * VP[1] - s.A[1]], turnOf = (E, X, Y) => { const u = unit(sub2(X, E)), v = unit(sub2(Y, E)); return asin(clamp(u[0] * v[1] - u[1] * v[0], -1, 1)); }, eyeOf = s => pol(VP, 330, 90 - s.e), inc = s => atan2(VP[0] - s.A[0], s.A[1] - VP[1]);
FIGS.visee = {
  W: 560, H: 520, alt: () => _('L’œil aligne l’image de l’épingle A et l’épingle P', 'The eye lines up the image of pin A and pin P'), s: () => ({ A: [175, 285], e: 6 }),
  svg(s) {
    const { A } = s, E = eyeOf(s), I = VI(s), g = turnOf(E, VP, I), ok = Math.abs(s.e - inc(s)) < .8, z = 330 / Math.hypot(...sub2(I, E)), X = 150 + clamp(g * 7, -118, 118), h = 104, f = unit(sub2(E, VP)); let o = mm(560, 520) + mirror(VP, [1, 0], [0, -1], 470) + line(VP, [VP[0], 330], GREY, 2, DASH);
    o += ok ? ray(A, VP, RED, 4, .55) + ray(VP, E, BLUE, 4, .3) + pin(add(VP, f, 165), BLUE) + pin(add(VP, f, 245), BLUE) : line(E, VP, GREY, 2.2, DASH); o += pin(VP, INK, 'P', [0, -24]) + pin(A, RED, 'A') + eyeTop(E, atan2(-f[1], -f[0]));
    /* ce que voit l'œil : l'épingle noire et, dans le miroir, l'image de la rouge */
    o += `<rect x="20" y="374" width="260" height="${h + 28}" fill="#dbe6ee" stroke="${INK}" stroke-width="3"/>` + line([X, 496], [X, 496 - h * z], RED, 6) + dot([X, 496 - h * z], 11 * z + 2, RED) + (ok ? line([150, 503], [150, 398], BLUE, 9) + dot([150, 394], 9, BLUE) : line([150, 500], [150, 500 - h], INK, 7)) + text([150, 366], _('Ce que voit l’œil', 'What the eye sees'), INK, 19);
    return o + hot(A, 'A', 24) + hot(E, 'E', 28);
  },
  drag(s, n, q) { if (n === 'A') s.A = [clamp(q[0], 60, 250), clamp(q[1], 170, 310)]; else s.e = clamp(atan2(q[0] - VP[0], q[1] - VP[1]), -8, 42); this.snap(s); }, snap(s) { const i = inc(s); if (Math.abs(s.e - i) < .8) s.e = i; },
  ctl(s) { return [{ id: 'e', label: _('Votre œil', 'Your eye'), min: -8, max: 42, step: .2, v: s.e, out: '', set: v => { s.e = v; this.snap(s); } }]; },
  say(s) { return Math.abs(s.e - inc(s)) < .8 ? _('<b>Alignées.</b> Les deux épingles bleues marquent le rayon réfléchi.', '<b>Aligned.</b> The two blue pins mark the reflected ray.') : _('Déplacez l’œil jusqu’à ce que l’épingle rouge se cache derrière la noire.', 'Move the eye until the red pin hides behind the black one.'); }
};

/* ---------- Figure : la droite de pente 1 ---------- */
const IP = [12, 24, 36, 48, 60, 72], draws = () => IP.map(() => [rnd(-1, 1), rnd(-1, 1)]), meas = s => IP.map((i, k) => [i + s.z[k][0] * s.e, i + s.z[k][1] * s.e]), fitP = s => { const m = meas(s); let a = 0, b = 0; for (const [x, y] of m) { a += x * x; b += x * y; } return b / a; }, gapP = s => meas(s).reduce((t, [x, y]) => t + Math.abs(y - s.m * x), 0) / 6;
FIGS.pente = {
  W: 560, H: 500, alt: () => _('Graphique de i’ en fonction de i', 'Graph of i’ against i'), s: () => ({ m: .72, e: 1, z: [[.3, -.7], [-.8, .4], [.5, .9], [-.2, -.6], [.9, .1], [-.5, .5]] }),
  svg(s) {
    const X = v => 78 + v * 5, Y = v => 440 - v * 5, on = Math.abs(s.m - fitP(s)) < .012; let o = mm(560, 500) + line([78, 440], [540, 440], INK, 2.2) + line([78, 440], [78, 30], INK, 2.2) + text([92, 44], _('i’ (degrés)', 'i’ (degrees)'), BLUE, 22, 'text-anchor="start"') + text([540, 488], _('i (degrés)', 'i (degrees)'), RED, 22, 'text-anchor="end"');
    for (let k = 10; k <= 80; k += 10) o += line([X(k), 440], [X(k), 447], INK, 2) + text([X(k), 465], k, INK, 16) + line([71, Y(k)], [78, Y(k)], INK, 2) + text([66, Y(k) + 6], k, INK, 16, 'text-anchor="end"');
    const f = Math.min(80, 80 / s.m); for (const [x, y] of meas(s)) o += line([X(x), Y(y)], [X(x), Y(s.m * x)], ORA, 2);
    o += line([X(0), Y(0)], [X(f), Y(f * s.m)], on ? GRN : INK, 3.4); for (const [x, y] of meas(s)) o += plus([X(x), Y(y)]); const p = [X(50), Y(50 * s.m)]; return o + line(p, [p[0], 440], '#e07b00', 1.8, DASH) + line(p, [78, p[1]], '#e07b00', 1.8, DASH) + dot(p, 7, '#e07b00') + hot(p, 'm', 22);
  },
  drag(s, _n, q) { s.m = clamp((440 - q[1]) / 250, .5, 1.5); this.snap(s); }, snap(s) { const b = fitP(s); if (Math.abs(s.m - b) < .008) s.m = b; },
  ctl(s) { return [{ id: 'm', label: _('Droite', 'Line'), min: .5, max: 1.5, step: .005, d: 2, u: '', v: s.m, set: v => { s.m = v; this.snap(s); } }, { id: 'e', label: _('Erreurs', 'Errors'), min: 0, max: 4, step: .1, d: 1, v: s.e, set: v => { s.e = v; } }]; },
  tog: () => [['new', _('Nouvelles mesures', 'New measurements'), 0], ['fit', _('Meilleure droite', 'Best line'), 0]], set(s, k) { if (k === 'new') s.z = draws(); else s.m = fitP(s); },
  live: s => [_(`\\text{pente} = \\dfrac{\\kb{i'}}{\\kr{i}} = \\dfrac{\\kb{${tn(50 * s.m, 1)}}}{\\kr{50}} = ${tn(s.m, 2)}`, `\\text{slope} = \\dfrac{\\kb{i'}}{\\kr{i}} = \\dfrac{\\kb{${tn(50 * s.m, 1)}}}{\\kr{50}} = ${tn(s.m, 2)}`)],
  say: s => Math.abs(s.m - fitP(s)) < .012 ? _(`La droite passe au milieu des points. Sa pente vaut ${num(s.m, 2)}, ${Math.abs(s.m - 1) < .005 ? 'exactement ce que dit la loi' : 'très près de 1'}.`, `The line passes through the middle of the points. Its slope is ${num(s.m, 2)}, ${Math.abs(s.m - 1) < .005 ? 'exactly what the law says' : 'very close to 1'}.`) : _(`Écart moyen entre la droite et les points : ${num(gapP(s), 1)}°. Tirez le point orange pour le réduire.`, `Mean gap between the line and the points: ${num(gapP(s), 1)}°. Pull the orange point to reduce it.`)
};

/* ---------- Figure 2 : le chemin le plus court ---------- */
const FM = 40, len = (s, x) => (Math.hypot(x - s.A[0], s.A[1] - 60) + Math.hypot(s.B[0] - x, s.B[1] - 60)) / FM, best = s => s.A[0] + (s.B[0] - s.A[0]) * (s.A[1] - 60) / (s.A[1] + s.B[1] - 120);
FIGS.fermat = {
  W: 560, H: 500, alt: () => _('Chemin de A à B en passant par le miroir', 'Path from A to B by way of the mirror'), s: () => ({ x: 120, A: [110, 250], B: [450, 200] }),
  svg(s) {
    const P = [s.x, 60], ok = Math.abs(s.x - best(s)) < 5, c = ok ? GRN : RED, L0 = len(s, best(s)), Y = L => 470 - (L - L0 + .25) * 34; let d = ''; for (let x = 50; x <= 510; x += 5) d += (d ? 'L' : 'M') + x + ' ' + r1(Math.max(292, Y(len(s, x))));
    const i = atan2(s.x - s.A[0], s.A[1] - 60), j = atan2(s.B[0] - s.x, s.B[1] - 60);
    return mm(560, 500) + mirror([280, 60], [1, 0], [0, -1], 480) + line(P, [s.x, 180], GREY, 2, DASH) + ray(s.A, P, c, 4, .5) + ray(P, s.B, c, 4, .5) + (Math.abs(i) > 5 ? ang(P, 50, 90 + i, 90, 'i', RED, 18) : '') + (Math.abs(j) > 5 ? ang(P, 50, 90, 90 - j, 'i’', BLUE, 18) : '')
      + text(add(s.A, [-26, 8]), 'A', INK, 25) + text(add(s.B, [26, 8]), 'B', INK, 25) + dot(s.A, 6, INK) + dot(s.B, 6, INK)
      + line([50, 480], [520, 480], INK, 2) + line([50, 480], [50, 288], INK, 2) + text([60, 304], _('longueur A P B', 'length A P B'), INK, 18, 'text-anchor="start"') + `<path d="${d}" fill="none" stroke="${INK}" stroke-width="3"/>` + line([s.x, 180], [s.x, Y(len(s, s.x))], GREY, 1.6, DASH) + dot([s.x, Y(len(s, s.x))], 8, c)
      + text([s.x, 29], 'P', INK, 23) + hot(P, 'x', 24) + hot(s.A, 'A', 20) + hot(s.B, 'B', 20);
  },
  drag(s, n, q) { if (n === 'x') s.x = clamp(q[0], 55, 505); else if (n === 'A') s.A = [clamp(q[0], 60, 240), clamp(q[1], 120, 260)]; else s.B = [clamp(q[0], 320, 500), clamp(q[1], 120, 260)]; if (Math.abs(s.x - best(s)) < 4) s.x = best(s); },
  ctl: s => [{ id: 'x', label: _('Point P', 'Point P'), min: 55, max: 505, v: s.x, out: '', set: v => { s.x = v; if (Math.abs(v - best(s)) < 4) s.x = best(s); } }],
  live: s => { const i = Math.abs(atan2(s.x - s.A[0], s.A[1] - 60)), j = Math.abs(atan2(s.B[0] - s.x, s.B[1] - 60)); return [`AP + PB = ${tn(len(s, s.x), 2)}\\ \\text{cm} \\qquad \\kr{i} = ${tn(i)}^\\circ \\quad \\kb{i'} = ${tn(j)}^\\circ`]; },
  say: s => Math.abs(s.x - best(s)) < 5 ? _('<b>Ici le chemin est le plus court</b>, et les deux angles sont égaux.', '<b>Here the path is the shortest</b>, and the two angles are equal.') : _('Glissez P sur le miroir et cherchez le point le plus bas de la courbe.', 'Slide P along the mirror and look for the lowest point of the curve.')
};

/* ---------- Figure 3 : l'image d'un point ---------- */
const MY = 250;
FIGS.image = {
  W: 560, H: 510, alt: () => _('Image A’ du point A dans un miroir plan', 'Image A’ of the point A in a plane mirror'), s: () => ({ A: [190, 390], E: [455, 455], all: 0, tri: 0 }),
  svg(s) {
    const { A, E } = s, I = [A[0], 2 * MY - A[1]], H = [A[0], MY], hit = e => [I[0] + (e[0] - I[0]) * (MY - I[1]) / (e[1] - I[1]), MY], P = hit(E); let o = '';
    if (s.tri) o += poly([A, H, P], `fill="${RED}" fill-opacity=".13"`) + poly([I, H, P], `fill="${BLUE}" fill-opacity=".13"`);
    if (s.all) [250, 320, 390].forEach(x => { const q = [x, MY], u = unit(sub2(q, I)); o += line(A, q, RED, 1.8) + line(q, add(q, u, (500 - MY) / Math.max(.3, u[1]) * .8), BLUE, 1.8) + line(q, I, BLUE, 1.6, DASH); });
    const i = atan2(P[0] - A[0], A[1] - MY), u = P[0] > A[0] ? 1 : -1;
    return mm(560, 510) + o + mirror([280, MY], [1, 0], [0, -1], 470) + line(A, I, GREY, 2, DASH) + right(H, [u, 0], [0, 1]) + line(P, [P[0], MY + 130], GREY, 2, DASH) + ray(A, P, RED, 4, .55) + ray(P, E, BLUE, 4, .5) + line(P, I, BLUE, 3, DASH)
      + (Math.abs(i) > 6 ? ang(P, 58, 90 + i, 90, 'i', RED, 18) + ang(P, 58, 90, 90 - i, 'i’', BLUE, 18) + (s.tri ? ang(A, 52, -90, -90 + i, 'i', RED, 17) + ang(I, 52, 90, 90 - i, 'i’', BLUE, 17) : '') : '')
      + dot(H, 5, INK) + text(add(H, [-20 * u, -12]), 'H', INK, 22) + text(add(P, [16 * u, -14]), 'P', INK, 22) + dot(I, 8, '#fff', `stroke="${BLUE}" stroke-width="3" stroke-dasharray="4 3"`) + text(add(I, [-30, 8]), 'A’', BLUE, 25) + dot(A, 8, RED) + text(add(A, [-30, 10]), 'A', RED, 25) + eyeTop(E, atan2(P[1] - E[1], P[0] - E[0])) + hot(A, 'A', 22) + hot(E, 'E', 28);
  },
  drag(s, n, q) { if (n === 'A') s.A = [clamp(q[0], 90, 470), clamp(q[1], 290, 470)]; else s.E = [clamp(q[0], 40, 525), clamp(q[1], 320, 480)]; },
  ctl: s => [{ id: 'd', label: _('Distance HA', 'Distance HA'), min: 40, max: 220, v: s.A[1] - MY, out: num((s.A[1] - MY) / 40, 1) + ' cm', set: v => s.A[1] = MY + v }, { id: 'e', label: _('Votre œil', 'Your eye'), min: 40, max: 525, v: s.E[0], out: '', set: v => s.E[0] = v }],
  tog: s => [['all', _('Plusieurs rayons', 'Several rays'), s.all], ['tri', _('Les deux triangles', 'The two triangles'), s.tri]], set: (s, k) => { s[k] = s[k] ? 0 : 1; },
  live: s => { const h = tn((s.A[1] - MY) / 40, 1); return [`HA = ${h}\\ \\text{cm} \\qquad HA' = ${h}\\ \\text{cm}`]; },
  say: s => s.all ? _('Tous les rayons réfléchis, prolongés, se coupent au même point $A\'$.', 'All the reflected rays, extended, cross at the same point $A\'$.') : _('Déplacez votre œil : le rayon change, mais $A\'$ ne bouge pas.', 'Move your eye: the ray changes, but $A\'$ does not move.')
};

/* ---------- Figure : la déviation complète le demi-tour ---------- */
const slice = (o, r, a, b, c) => { const p = pol(o, r, a), q = pol(o, r, b); return `<path d="M${o[0]} ${o[1]}L${r1(p[0])} ${r1(p[1])}A${r} ${r} 0 ${Math.abs(b - a) > 180 ? 1 : 0} ${b > a ? 1 : 0} ${r1(q[0])} ${r1(q[1])}Z" fill="${c}" fill-opacity=".2"/>`; };
FIGS.devi = {
  W: 560, H: 450, alt: () => _('La déviation D entre le prolongement du rayon et le rayon réfléchi', 'The deviation D between the extended ray and the reflected ray'), s: () => ({ a: 35 }),
  svg(s) {
    const O = [280, 205], i = s.a, L = pol(O, 215, 90 + i), a = [90 + i, 90, 90 - i, -90 + i], mid = (x, y, r) => add(pol(O, r, (x + y) / 2), [0, 8]);
    return mm(560, 450) + mirror(O, [1, 0], [0, -1], 470) + slice(O, 104, a[0], a[1], RED) + slice(O, 104, a[1], a[2], BLUE) + slice(O, 104, a[2], a[3], ORA) + line(O, [280, 420], GREY, 2, DASH) + text([280, 442], _('normale', 'normal'), GREY, 18) + line(O, pol(O, 190, a[3]), RED, 2.4, DASH) + text(add(pol(O, 190, a[3]), [i > 50 ? -30 : 74, i > 50 ? -12 : 6]), _('sans miroir', 'without mirror'), RED, 18)
      + ray(L, O, RED, 4, .4) + ray(O, pol(O, 210, a[2]), BLUE, 4, .72) + (i > 3 ? ang(O, 104, a[0], a[1], '', RED) + ang(O, 104, a[1], a[2], '', BLUE) : '') + ang(O, 104, a[2], a[3], '', ORA, 0, 4) + (i > 9 ? text(mid(a[0], a[1], 78), 'i', RED, 23) + text(mid(a[1], a[2], 78), 'i’', BLUE, 23) : '') + text(mid(a[2], a[3], 132), 'D', ORA, 27) + pin(O, INK) + pin(L, RED, 'A') + (i > 4 ? eyeTop(pol(O, 224, a[2]), a[2] + 180) : '') + hot(L, 'a', 26);
  },
  drag(s, _n, q) { s.a = clamp(atan2(q[1] - 205, q[0] - 280) - 90, 0, 80); }, ctl: s => [{ id: 'a', label: _('Angle $i$', 'Angle $i$'), min: 0, max: 80, v: s.a, set: v => { s.a = v; } }],
  live: s => { const i = Math.round(s.a); return [`\\kr{${i}^\\circ} + \\kb{${i}^\\circ} + \\ko{${180 - 2 * i}^\\circ} = 180^\\circ`]; }, say: s => s.a < 1 ? _('Le rayon revient sur lui-même : c’est la plus grande déviation possible, 180°.', 'The ray comes back on itself: this is the largest possible deviation, 180°.') : _('Les trois secteurs remplissent toujours le demi-tour. Quand $i$ grandit, $D$ diminue.', 'The three sectors always fill the half-turn. When $i$ grows, $D$ shrinks.')
};

/* ---------- Figure 4 : le miroir tourne ---------- */
FIGS.rota = {
  W: 560, H: 460, alt: () => _('Le miroir tourne, le rayon réfléchi tourne deux fois plus', 'The mirror turns, the reflected ray turns twice as much'), s: () => ({ a: 30, m: 12, dev: 0 }),
  svg(s) {
    const O = [235, 146], L = pol(O, 220, 90 + s.a), u = [cos(s.m), -sin(s.m)], b = [-sin(s.m), -cos(s.m)], R1 = 90 - s.a, R2 = 90 - s.a - 2 * s.m, back = pol(O, 90, -90 + s.a);
    return mm(560, 460) + line([25, 146], [445, 146], GREY, 3, 'stroke-dasharray="10 7"') + line(O, pol(O, 250, 90), GREY, 2, DASH) + mirror(O, u, b, 420) + line(O, pol(O, 250, 90 - s.m), VIO, 2, DASH) + ray(L, O, RED, 4, .55)
      + ray(O, pol(O, 285, R1), BLUE, 3.4, .72, 'opacity=".55"') + ray(O, pol(O, 272, R2), ORA, 4.4, .72) + (s.m > 1 ? ang(O, 150, 90, 90 - s.m, 'α', VIO, 18) + ang(O, 226, R1, R2, 'ΔD', ORA, 28, 4) : '') + (s.dev ? line(O, back, RED, 2, DASH) + ang(O, 62, -90 + s.a, R2, 'D₂', '#5a4a2a', 24) : '')
      + text(add(pol(O, 285, R1), [0, 22]), _('avant', 'before'), BLUE, 19) + text(add(pol(O, 285, R2), R2 < 20 ? [0, -26] : [8, 38]), _('après', 'after'), ORA, 19) + pin(O, INK) + pin(L, RED, 'A') + eyeTop(pol(O, 285, R2), R2 + 180) + hot(L, 'a', 26) + hot(add(O, u, 205), 'm', 22);
  },
  drag(s, n, q) { const O = [235, 146]; if (n === 'a') s.a = clamp(atan2(q[1] - O[1], q[0] - O[0]) - 90, 8, 45); else s.m = clamp(-atan2(q[1] - O[1], q[0] - O[0]), 0, 30); },
  ctl: s => [{ id: 'm', label: _('Miroir : $\\alpha$', 'Mirror: $\\alpha$'), min: 0, max: 30, step: .5, d: 1, v: s.m, set: v => s.m = v }, { id: 'a', label: _('Angle $i$', 'Angle $i$'), min: 8, max: 45, v: s.a, set: v => s.a = v }],
  tog: s => [['dev', _('Montrer la déviation', 'Show the deviation'), s.dev]], set: (s, k) => { s[k] = s[k] ? 0 : 1; },
  live: s => { const d1 = 180 - 2 * s.a, d2 = d1 - 2 * s.m; return [`D_1 = 180^\\circ - 2 \\times ${tn(s.a)}^\\circ = ${tn(d1)}^\\circ`, `D_2 = 180^\\circ - 2 \\times ${tn(s.a + s.m, 1)}^\\circ = ${tn(d2)}^\\circ`, `\\ko{\\Delta D} = ${tn(d1)}^\\circ - ${tn(d2)}^\\circ = ${tn(2 * s.m)}^\\circ = 2 \\times \\kv{${tn(s.m, 1)}^\\circ}`]; }
};

/* ---------- Le texte ---------- */
const R = (a, b) => Math.round(rnd(a, b));
COURS[1] = () => ({
  title: _('Le cours : réflexion et miroir plan', 'The lesson: reflection and the plane mirror'),
  lead: _('Voici tout ce qu’il faut pour comprendre le TP 1 : les mots, les lois, et d’où vient chaque formule. Dans les figures, attrapez les cercles orange : le dessin et les équations changent ensemble.', 'Here is everything you need to understand TP 1: the words, the laws, and where each formula comes from. In the figures, grab the orange circles: the drawing and the equations change together.'),
  parts: [
    sec('but', _('Le but du TP', 'The aim of the TP'),
      p(_('Le TP vérifie la première loi de Snell-Descartes et la propriété d’un miroir plan. Vous regardez dans le miroir et vous marquez les rayons de lumière avec des épingles. Il répond à trois questions.', 'The TP verifies Snell-Descartes’ 1st law and the property of a plane mirror. You look into the mirror and mark the light rays with pins. It answers three questions.')),
      ol(_('Quel est le lien entre l’angle d’arrivée $\\kr{i}$ et l’angle de départ $\\kb{i\'}$ ?', 'What is the link between the angle of arrival $\\kr{i}$ and the angle of departure $\\kb{i\'}$?'), _('Où se trouve l’image du point objet $A$ dans le miroir, et quelles sont ses particularités ?', 'Where is the image of the object point $A$ in the mirror, and what are its particular features?'), _('De combien tourne le rayon réfléchi quand on tourne le miroir ?', 'How much does the reflected ray turn when we turn the mirror?'))),

    sec('angles', _('Le rayon, la normale et les angles', 'The ray, the normal and the angles'),
      p(_('Dans l’air, la lumière va tout droit. On la dessine par une droite avec une flèche : c’est un <b>rayon lumineux</b>. Par deux points passe une seule droite, donc deux épingles suffisent pour marquer un rayon sur une feuille.', 'In air, light travels in a straight line. We draw it as a line with an arrow: this is a <b>light ray</b>. Only one straight line passes through two points, so two pins are enough to mark a ray on a sheet of paper.')),
      p(_('Au point où le rayon touche le miroir, on trace la <b>normale</b> : la droite perpendiculaire au miroir. Tous les angles se mesurent à partir de la normale.', 'At the point where the ray hits the mirror, we draw the <b>normal</b>: the line perpendicular to the mirror. All angles are measured from the normal.')),
      ul(_('$\\kr{i}$ est l’<b>angle d’incidence</b>, entre le rayon qui arrive et la normale.', '$\\kr{i}$ is the <b>angle of incidence</b>, between the incoming ray and the normal.'), _('$\\kb{i\'}$ est l’<b>angle de réflexion</b>, entre le rayon qui repart et la normale.', '$\\kb{i\'}$ is the <b>angle of reflection</b>, between the outgoing ray and the normal.')),
      fig('refl'),
      p(_('L’erreur la plus fréquente est de mesurer l’angle à partir du miroir. On trouve alors :', 'The most common mistake is to measure the angle from the mirror. We then find:')), eq(_('\\text{angle avec le miroir} = 90^\\circ - \\kr{i}', '\\text{angle with the mirror} = 90^\\circ - \\kr{i}'))),

    sec('epingles', _('Marquer un rayon avec des épingles', 'Marking a ray with pins'),
      p(_('Dans ce TP, on travaille seulement avec des épingles. La lumière de la salle éclaire l’épingle rouge plantée en $A$, et cette épingle renvoie de la lumière dans toutes les directions. Un de ces rayons touche le miroir en $P$, puis arrive dans votre œil.', 'In this TP, we work only with pins. The light of the room falls on the red pin at $A$, and this pin sends light in all directions. One of these rays hits the mirror at $P$, then reaches your eye.')), fig('visee'),
      p(_('Pour trouver ce rayon, une épingle noire est piquée en $P$. Fermez un œil et déplacez la tête jusqu’à ce que l’image de l’épingle rouge se cache derrière la noire. Votre œil est alors sur le rayon réfléchi.', 'To find this ray, a black pin is inserted at $P$. Close one eye and move your head until the image of the red pin hides behind the black one. Your eye is then on the reflected ray.')),
      p(_('Piquez deux autres épingles devant la noire, pour qu’elles la cachent à leur tour. Retirez-les : leurs deux trous et le point $P$ sont sur une même droite. C’est le rayon réfléchi, il reste à le tracer à la règle.', 'Insert two more pins in front of the black one, so that they hide it in turn. Take them out: their two holes and the point $P$ are on the same straight line. This is the reflected ray: just draw it with the ruler.')),
      p(_('Regardez le pied des épingles, au ras de la feuille, et pas leur tête. Une épingle un peu penchée fausse la visée.', 'Look at the foot of the pins, close to the sheet, and not at their heads. A slightly tilted pin spoils the sighting.'))),

    sec('loi', _('La loi de la réflexion', 'The law of reflection'),
      p(_('Le rayon réfléchi reste dans le plan formé par le rayon incident et la normale. Dans ce TP, ce plan est la feuille de papier. Et il repart aussi penché qu’il est arrivé :', 'The reflected ray stays in the plane formed by the incident ray and the normal. In this TP, this plane is the sheet of paper. And it leaves at the same angle as it arrived:')), key('\\kb{i\'} = \\kr{i}', 'loi'),
      p(_('C’est la loi de Snell-Descartes pour la réflexion. Pour la vérifier, on mesure $\\kr{i}$ et $\\kb{i\'}$ en six points, puis on trace $\\kb{i\'}$ en fonction de $\\kr{i}$. Si la loi est vraie, les points s’alignent sur une droite qui passe par 0, et sa pente vaut 1 :', 'This is Snell-Descartes’ law for reflection. To check it, we measure $\\kr{i}$ and $\\kb{i\'}$ at six points, then plot $\\kb{i\'}$ against $\\kr{i}$. If the law is true, the points lie on a straight line through 0, and its slope is 1:')), eq(_('\\text{pente} = \\frac{\\kb{i\'}}{\\kr{i}} = 1', '\\text{slope} = \\frac{\\kb{i\'}}{\\kr{i}} = 1'), 'pente'), fig('pente'),
      ex(p(_(`<b>Exemple.</b> Sur la droite tracée, on lit $i = 30^\\circ$ et $i' = ${tn(30.6, 1)}^\\circ$. La pente vaut :`, `<b>Example.</b> On the line we drew, we read $i = 30^\\circ$ and $i' = ${tn(30.6, 1)}^\\circ$. The slope is:`)), eq(`\\frac{${tn(30.6, 1)}}{30} = ${tn(1.02, 2)}`), p(_('L’écart avec 1 est de 2 %. Une erreur de lecture de 1° sur 30° fait déjà 3 % : le résultat est donc en accord avec la loi.', 'The difference from 1 is 2%. A reading error of 1° in 30° is already 3%, so the result agrees with the law.')))),

    sec('fermat', _('Pourquoi la lumière suit cette loi', 'Why light follows this law'),
      p(_('Entre deux points, la lumière prend le chemin le plus rapide : c’est le <b>principe de Fermat</b>. Dans l’air seul, le plus rapide est aussi le plus court.', 'Between two points, light takes the fastest path: this is <b>Fermat’s principle</b>. In air alone, the fastest path is also the shortest.')),
      p(_('Prenons $A$ à la distance $a$ du miroir et $B$ à la distance $b$. Vus le long du miroir, ils sont séparés de $d$. Si le rayon touche le miroir en $P$, à la distance $x$ de $A$ le long du miroir, le chemin $APB$ mesure :', 'Take $A$ at a distance $a$ from the mirror and $B$ at a distance $b$. Along the mirror, they are separated by $d$. If the ray hits the mirror at $P$, at a distance $x$ from $A$ along the mirror, the path $APB$ measures:')), eq('L(x) = \\sqrt{a^2 + x^2} + \\sqrt{b^2 + (d - x)^2}', 'chemin'), fig('fermat'),
      p(_('Le chemin est le plus court quand la dérivée est nulle :', 'The path is shortest when the derivative is zero:')), eq('\\begin{aligned} \\frac{dL}{dx} &= \\frac{x}{\\sqrt{a^2 + x^2}} - \\frac{d - x}{\\sqrt{b^2 + (d - x)^2}} \\\\[4pt] &= \\sin \\kr{i} - \\sin \\kb{i\'} = 0 \\end{aligned}', 'derivee'), p(_('Donc $\\sin \\kr{i} = \\sin \\kb{i\'}$, et on retrouve la loi [[loi]] : $\\kb{i\'} = \\kr{i}$.', 'So $\\sin \\kr{i} = \\sin \\kb{i\'}$, and we find the law [[loi]] again: $\\kb{i\'} = \\kr{i}$.'))),

    sec('image', _('L’image d’un point', 'The image of a point'),
      p(_('Votre œil croit que la lumière arrive toujours tout droit. Il place donc le point $A$ sur le prolongement du rayon réfléchi, <b>derrière</b> le miroir, en $A\'$.', 'Your eye assumes that light always arrives in a straight line. So it places the point $A$ on the extension of the reflected ray, <b>behind</b> the mirror, at $A\'$.')),
      p(_('Où se trouve $A\'$ exactement ? Soit $H$ le pied de la perpendiculaire au miroir qui passe par $A$, et $P$ le point où un rayon touche le miroir. Le triangle $AHP$ est rectangle en $H$ et son angle en $A$ vaut $\\kr{i}$ :', 'Where exactly is $A\'$? Let $H$ be the foot of the perpendicular to the mirror through $A$, and $P$ the point where a ray hits the mirror. The triangle $AHP$ has a right angle at $H$, and its angle at $A$ is $\\kr{i}$:')), eq('\\tan \\kr{i} = \\frac{HP}{HA}', 'tri1'), fig('image'),
      p(_('On prolonge le rayon réfléchi derrière le miroir. Il coupe la droite $(AH)$ en $A\'$. Le triangle $A\'HP$ est aussi rectangle en $H$ et son angle en $A\'$ vaut $\\kb{i\'}$ :', 'Extend the reflected ray behind the mirror. It meets the line $(AH)$ at $A\'$. The triangle $A\'HP$ also has a right angle at $H$, and its angle at $A\'$ is $\\kb{i\'}$:')), eq('\\tan \\kb{i\'} = \\frac{HP}{HA\'}', 'tri2'),
      p(_('Comme $\\kb{i\'} = \\kr{i}$, les deux fractions sont égales. Donc :', 'Since $\\kb{i\'} = \\kr{i}$, the two fractions are equal. So:')), key('HA\' = HA', 'sym'),
      p(_('Le résultat ne dépend pas de $P$ : tous les rayons réfléchis semblent venir du même point $A\'$. On dit que le miroir plan est <b>stigmatique</b>.', 'The result does not depend on $P$: all the reflected rays seem to come from the same point $A\'$. We say that the plane mirror is <b>stigmatic</b>.')),
      p(_('L’image d’un miroir plan a donc trois particularités :', 'So the image in a plane mirror has three particular features:')), ul(_('elle est <b>symétrique</b> de l’objet par rapport au miroir, donc aussi loin derrière que l’objet est devant ;', 'it is <b>symmetrical</b> to the object with respect to the mirror, so as far behind as the object is in front;'), _('elle est <b>virtuelle</b> : aucune lumière ne passe derrière le miroir, les rayons semblent seulement en venir ;', 'it is <b>virtual</b>: no light passes behind the mirror, the rays only seem to come from there;'), _('elle a la <b>même taille</b> que l’objet.', 'it has the <b>same size</b> as the object.'))),

    sec('dev', _('La déviation du rayon', 'The deviation of the ray'),
      p(_('Sans miroir, le rayon continuerait tout droit. Avec le miroir, il part dans une autre direction. L’angle entre ces deux directions est la <b>déviation</b> $\\ko{D}$.', 'Without the mirror, the ray would go straight on. With the mirror, it leaves in another direction. The angle between these two directions is the <b>deviation</b> $\\ko{D}$.')),
      p(_('Le rayon incident et son prolongement forment une ligne droite, c’est-à-dire un angle de 180°. Les angles $\\kr{i}$, $\\kb{i\'}$ et $\\ko{D}$ remplissent ensemble ce demi-tour :', 'The incident ray and its extension form a straight line, that is an angle of 180°. Together, the angles $\\kr{i}$, $\\kb{i\'}$ and $\\ko{D}$ fill this half-turn:')), eq('\\kr{i} + \\kb{i\'} + \\ko{D} = 180^\\circ', 'demi'), fig('devi'), key('\\ko{D} = 180^\\circ - (\\kr{i} + \\kb{i\'})', 'devi'),
      p(_('Avec la loi [[loi]], on peut aussi écrire $\\ko{D} = 180^\\circ - 2\\kr{i}$.', 'With the law [[loi]], we can also write $\\ko{D} = 180^\\circ - 2\\kr{i}$.')),
      ex(p(_('<b>Exemple.</b> On mesure $i = 35^\\circ$ et $i\' = 36^\\circ$ :', '<b>Example.</b> We measure $i = 35^\\circ$ and $i\' = 36^\\circ$:')), eq('D = 180^\\circ - (35^\\circ + 36^\\circ) = 109^\\circ'))),

    sec('rotation', _('Quand le miroir tourne', 'When the mirror turns'),
      p(_('On garde le même rayon incident et on tourne le miroir d’un angle $\\kv{\\alpha}$, entre 5° et 30° dans ce TP. La normale est fixée au miroir, donc elle tourne aussi de $\\kv{\\alpha}$. L’angle d’incidence passe de $\\kr{i}$ à $\\kr{i} + \\kv{\\alpha}$.', 'We keep the same incident ray and turn the mirror by an angle $\\kv{\\alpha}$, between 5° and 30° in this TP. The normal is fixed to the mirror, so it also turns by $\\kv{\\alpha}$. The angle of incidence goes from $\\kr{i}$ to $\\kr{i} + \\kv{\\alpha}$.')),
      p(_('Écrivons la déviation avant et après :', 'Let us write the deviation before and after:')), eq('\\begin{aligned} D_1 &= 180^\\circ - 2\\kr{i} \\\\ D_2 &= 180^\\circ - 2(\\kr{i} + \\kv{\\alpha}) = D_1 - 2\\kv{\\alpha} \\end{aligned}', 'd1d2'), fig('rota'), key('\\ko{\\Delta D} = |D_1 - D_2| = 2\\kv{\\alpha}', 'double'),
      p(_('Le rayon réfléchi tourne <b>deux fois plus</b> que le miroir. Si on tourne le miroir dans l’autre sens, $\\kr{i}$ diminue et $D$ augmente, mais $\\ko{\\Delta D}$ vaut toujours $2\\kv{\\alpha}$.', 'The reflected ray turns <b>twice as much</b> as the mirror. If we turn the mirror the other way, $\\kr{i}$ decreases and $D$ increases, but $\\ko{\\Delta D}$ is still $2\\kv{\\alpha}$.')),
      p(_('Vous retrouverez ce facteur 2 dans le TP 3, où une face du prisme sert de miroir.', 'You will meet this factor of 2 again in TP 3, where a face of the prism acts as a mirror.'))),

    sec('erreurs', _('Erreurs de mesure', 'Measurement errors'),
      p(_('Au rapporteur, un angle se lit à 1° près. Les angles $\\kr{i}$ et $\\kb{i\'}$ ont chacun cette erreur. On accepte donc la loi si :', 'With a protractor, an angle is read to within 1°. The angles $\\kr{i}$ and $\\kb{i\'}$ each have this error. So we accept the law if:')), eq('|\\kb{i\'} - \\kr{i}| \\le 1^\\circ + 1^\\circ = 2^\\circ', 'tol'),
      p(_('$\\Delta D$ utilise quatre lectures. Au pire, les erreurs s’ajoutent et donnent 4°. En général, elles se compensent en partie, et l’erreur est plutôt de 2°.', '$\\Delta D$ uses four readings. At worst, the errors add up to 4°. In general they partly cancel out, and the error is closer to 2°.')),
      ex(p(_('<b>Exemple.</b> On trouve $\\Delta D = 40^\\circ$ à 2° près, avec $\\alpha = 20^\\circ$ à 1° près. Les erreurs relatives s’ajoutent :', '<b>Example.</b> We find $\\Delta D = 40^\\circ$ within 2°, with $\\alpha = 20^\\circ$ within 1°. The relative errors add up:')), eq(`\\frac{2}{40} + \\frac{1}{20} = ${tn(.1, 1)} \\qquad \\frac{\\Delta D}{\\alpha} = ${tn(2, 1)} \\pm ${tn(.2, 1)}`), p(_(`Un résultat entre ${num(1.8, 1)} et ${num(2.2, 1)} confirme donc la loi [[double]]. Avec un petit angle, l’erreur serait plus grande.`, `A result between ${num(1.8, 1)} and ${num(2.2, 1)} therefore confirms the law [[double]]. With a small angle, the error would be larger.`))),
      p(_('Au laboratoire, les erreurs viennent surtout d’une épingle penchée, d’un trait trop épais, ou d’un miroir mal posé sur la ligne.', 'In the laboratory, the errors mostly come from a tilted pin, a thick pencil line, or a mirror not exactly on the line.'))),

    sec('tp', _('Le TP, étape par étape', 'The TP, step by step'),
      `<div class="two"><div>${p(_('<b>I) Manipulation.</b> 1<sup>re</sup> position du miroir, puis 2<sup>e</sup> position.', '<b>I) Procedure.</b> 1st position of the mirror, then 2nd position.'))}${ol(_('Tracez le segment $(\\Delta)$ au milieu de la feuille, marquez $P_1$ à $P_6$, tracez la perpendiculaire en $H$ et marquez $A$ à environ 10 cm de $H$. Tracez les rayons qui partent de $A$. ', 'Draw the segment $(\\Delta)$ in the middle of the sheet, mark $P_1$ to $P_6$, draw the perpendicular at $H$ and mark $A$ about 10 cm from $H$. Draw the rays coming from $A$. ') + go(0, 0, _('Préparer la feuille', 'Prepare the sheet')),
        _('Posez le miroir debout, sa surface réfléchissante sur les points $P_i$. Une épingle est en $A$. Avec les trois autres, tracez chaque rayon réfléchi : la première en $P_i$, puis deux épingles alignées avec elle et avec l’image de $A$. ', 'Stand the mirror up, its reflecting surface on the points $P_i$. One pin is at $A$. With the other three, trace each reflected ray: the first at $P_i$, then two pins in line with it and with the image of $A$. ') + go(0, 1, _('Tracer les rayons réfléchis', 'Trace the reflected rays')),
        _('Mesurez $i_1$ et $i_1\'$ au rapporteur et remplissez le tableau. ', 'Measure $i_1$ and $i_1\'$ with the protractor and fill in the table. ') + go(0, 2, _('Remplir le tableau', 'Fill in the table')),
        _('Tracez l’autre segment, qui fait un angle $\\alpha$ avec le premier. Prolongez $AP_2$ et $AP_6$ jusqu’à $P\'_2$ et $P\'_6$. ', 'Draw the other segment, at an angle $\\alpha$ with the first. Extend $AP_2$ and $AP_6$ to $P\'_2$ and $P\'_6$. ') + go(0, 3, _('Tourner le miroir', 'Turn the mirror')),
        _('Posez le miroir dans la 2<sup>e</sup> position, tracez les deux rayons réfléchis et mesurez leurs angles. ', 'Put the mirror in the 2nd position, trace the two reflected rays and measure their angles. ') + go(0, 4, _('Viser', 'Sight')) + ' ' + go(0, 5, _('Mesurer', 'Measure')))}</div><div>${p(_('<b>II) a)</b> Pour la première position du miroir.', '<b>II) a)</b> For the first position of the mirror.'))}${ol(_('Tracez $i\'$ en fonction de $i$. ', 'Plot $i\'$ as a function of $i$. ') + go(1, 0, _('Tracer', 'Plot')), _('Cherchez la loi, avec la pente [[pente]]. ', 'Look for the law, with the slope [[pente]]. ') + go(1, 1, _('Trouver la loi', 'Find the law')), _('Vérifiez-la en tenant compte des erreurs [[tol]]. ', 'Verify it, taking the errors [[tol]] into account. ') + go(1, 2, _('Vérifier', 'Verify')), _('Construisez l’image de $A$ et comparez avec [[sym]]. ', 'Construct the image of $A$ and compare with [[sym]]. ') + go(1, 3, _('Construire l’image', 'Construct the image')), _('Dites si le miroir est stigmatique. ', 'Say whether the mirror is stigmatic. ') + go(1, 4, _('Répondre', 'Answer')), _('Donnez les particularités de l’image. ', 'Give the particular features of the image. ') + go(1, 5, _('Répondre', 'Answer')))}${p(_('<b>II) b)</b> Pour les deux positions du miroir.', '<b>II) b)</b> For the two positions of the mirror.'))}${ol(_('Calculez la déviation des rayons $AP_2$ et $AP_6$ avec [[devi]]. ', 'Calculate the deviation of the rays $AP_2$ and $AP_6$ with [[devi]]. ') + go(2, 0, _('Calculer', 'Calculate')), _('Calculez la différence $\\Delta D$. ', 'Calculate the difference $\\Delta D$. ') + go(2, 1, _('Calculer', 'Calculate')), _('Comparez $\\Delta D$ avec $2\\alpha$, équation [[double]]. ', 'Compare $\\Delta D$ with $2\\alpha$, equation [[double]]. ') + go(2, 2, _('Comparer', 'Compare')))}</div></div>`),

    sec('retenir', _('À retenir', 'Remember'),
      sum([[_('Loi de la réflexion', 'Law of reflection'), '\\kb{i\'} = \\kr{i}'], [_('Image dans un miroir plan', 'Image in a plane mirror'), 'HA\' = HA'], [_('Déviation', 'Deviation'), '\\ko{D} = 180^\\circ - (\\kr{i} + \\kb{i\'})'], [_('Miroir qui tourne de $\\alpha$', 'Mirror turned by $\\alpha$'), '\\ko{\\Delta D} = 2\\kv{\\alpha}']])),

    sec('exercices', _('Exercices', 'Exercises'), p(_('Les nombres changent à chaque fois. Faites le calcul sur papier, puis vérifiez.', 'The numbers change every time. Do the calculation on paper, then check.')), exos([0, 1, 2, 3]))
  ],
  exos: [
    { t: _('Lire un rapporteur', 'Read a protractor'), gen() { let a; do a = R(11, 79); while (a % 5 === 0); return { q: () => _('Le trait rouge fait un angle $i$ avec la normale. Combien ?', 'The red line makes an angle $i$ with the normal. How much?') + `<span class="exv">${angleLoupe(a, RED)}</span>`, ask: [['$i$', '°', a, .55]], sol: () => { const b = Math.floor(a / 5) * 5; return [_(`Le trait rouge a dépassé la graduation ${b}° de ${a - b} petit${a - b > 1 ? 's' : ''} trait${a - b > 1 ? 's' : ''}. Chaque petit trait vaut 1°.`, `The red line is ${a - b} small mark${a - b > 1 ? 's' : ''} past the ${b}° mark. Each small mark is 1°.`), `=i = ${b}^\\circ + ${a - b}^\\circ = ${a}^\\circ`]; } }; } },
    { t: _('Le piège du miroir', 'The mirror trap'), gen() { const x = R(20, 70), i = 90 - x; return { q: () => _(`Un rayon fait un angle de ${x}° <b>avec le miroir</b>. Calculez $i$, $i'$ et $D$.`, `A ray makes an angle of ${x}° <b>with the mirror</b>. Calculate $i$, $i'$ and $D$.`), ask: [['$i$', '°', i, .1], ['$i\'$', '°', i, .1], ['$D$', '°', 180 - 2 * i, .1]], sol: () => [`=i = 90^\\circ - ${x}^\\circ = ${i}^\\circ`, `=i' = i = ${i}^\\circ`, `=D = 180^\\circ - (${i}^\\circ + ${i}^\\circ) = ${180 - 2 * i}^\\circ`] }; } },
    { t: _('La distance de l’image', 'The distance of the image'), gen() { const h = R(12, 60) / 2; return { q: () => _(`Une épingle est à ${num(h, 1)} cm d’un miroir plan. Quelle distance sépare l’épingle de son image ?`, `A pin is ${num(h, 1)} cm from a plane mirror. What is the distance between the pin and its image?`), ask: [[_('distance', 'distance'), 'cm', 2 * h, .06]], sol: () => [_('L’image est aussi loin derrière le miroir que l’épingle devant.', 'The image is as far behind the mirror as the pin is in front.'), `=AA' = HA + HA' = 2 \\times ${tn(h, 1)} = ${tn(2 * h)}\\ \\text{cm}`] }; } },
    { t: _('Le miroir tourne', 'The mirror turns'), gen() { const i = R(15, 45), a = R(5, 30); return { q: () => _(`Un rayon arrive sur un miroir avec $i = ${i}^\\circ$. On tourne le miroir de $\\alpha = ${a}^\\circ$ et l’angle d’incidence augmente. Calculez le nouvel angle d’incidence, la nouvelle déviation et $\\Delta D$.`, `A ray hits a mirror with $i = ${i}^\\circ$. The mirror is turned by $\\alpha = ${a}^\\circ$ and the angle of incidence increases. Calculate the new angle of incidence, the new deviation and $\\Delta D$.`), ask: [['$i_2$', '°', i + a, .1], ['$D_2$', '°', 180 - 2 * (i + a), .1], ['$\\Delta D$', '°', 2 * a, .1]], sol: () => [`=i_2 = ${i}^\\circ + ${a}^\\circ = ${i + a}^\\circ`, `=D_2 = 180^\\circ - 2 \\times ${i + a}^\\circ = ${180 - 2 * (i + a)}^\\circ`, `=D_1 = 180^\\circ - 2 \\times ${i}^\\circ = ${180 - 2 * i}^\\circ`, `=\\Delta D = ${180 - 2 * i}^\\circ - ${180 - 2 * (i + a)}^\\circ = ${2 * a}^\\circ = 2\\alpha`] }; } }
  ]
});
}

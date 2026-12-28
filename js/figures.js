/* Partagé par les TP 3 et 4 : angles en degrés et minutes, dessin du vernier, figures de l'énoncé (goniomètre vu de dessus, faisceau vers le bas). */

/* ---------- Degrés et minutes : m = angle en minutes ---------- */
const two = m => String(m).padStart(2, '0'), split = m => { const t = Math.round(m); return [Math.floor(t / 60), t - 60 * Math.floor(t / 60)]; };
const dm = m => { const [d, k] = split(m); return `${d}° ${two(k)}’`; }, tdm = m => { const [d, k] = split(m); return `${d}^\\circ\\,${two(k)}'`; };
const borrow = () => _('S’il manque des minutes, empruntez 1° : il vaut 60’.', 'If there are not enough minutes, borrow 1°: it is worth 60’.');
/* deux cases, degrés (b + 'd') et minutes (b + 'm') */
const pair = (b, t, name) => `<div class="lec">${tex(t + ' =')}<span class="nw">${inp(b + 'd', name + ', ' + _('degrés', 'degrees'))}<span>°</span> ${inp(b + 'm', name + ', minutes', ' style="width:70px"')}<span>’</span></span></div>`;
/* Vérifie un couple degrés, minutes contre une valeur en minutes ; fn(v) : message d'erreur */
function pairCheck(id, want, fn, tol = 1.1) { const b = id.slice(0, -1), o = b + (id.endsWith('d') ? 'm' : 'd'), set = k => { if (k == null) delete S.ok[o]; else S.ok[o] = k; }; if (val(o) == null) return { ok: null, msg: '' }; if (val(b + 'm') >= 60) { set(null); return { ok: false, msg: _('Les minutes vont de 0 à 59 : 60’ font 1°.', 'Minutes go from 0 to 59: 60’ make 1°.') }; } const v = 60 * val(b + 'd') + val(b + 'm'), ok = Math.abs(v - want) <= tol; set(ok); return ok ? { ok, msg: _('Juste !', 'Correct!') } : { ok, msg: fn(v) }; }
const pairFill = (b, m) => { const [d, k] = split(m); S.v[b + 'm'] = String(k); delete S.ok[b + 'm']; fill(b + 'd', d); };

/* Les deux formules de l'énoncé pour A, à choisir : m = 0 : |L2 − L1| / 2 ; 1 : (|L2 − L0| + |L1 − L0|) / 2 */
const pickA = m => `<div class="fa"><span>${tex('\\kv{A} =')}</span><div class="seg" role="group" aria-label="${_('Formule', 'Formula')}"><button data-opt="fA0" aria-pressed="${!m}">${tex('\\dfrac{|L_2 - L_1|}{2}')}</button><button data-opt="fA1" aria-pressed="${!!m}">${tex('\\dfrac{|L_2 - L_0| + |L_1 - L_0|}{2}')}</button></div></div>`;

/* ---------- Vernier : tout le vernier, puis deux loupes, au 0 et au trait aligné. m : lecture en minutes ; show : montrer les traits à lire ---------- */
function vernSvg(m, show, W = 560) {
  const GRN = '#1c7a3e', VIO = '#8a3fc0', r = m / 60, base = Math.floor(m / 30) * 30, k = m - base; let s = '', C0 = r - .55, X = v => (v - C0) * 36.5; s += `<rect width="${W}" height="92" fill="#fdfcf9"/><rect y="44" width="${W}" height="48" fill="#ffe9cf"/>`;
  for (let h = Math.ceil(C0 * 2); X(h / 2) < W; h++) { const x = X(h / 2); s += line([x, 44], [x, 44 - (h % 2 ? 11 : 20)], INK, h % 2 ? 1.2 : 1.8); if (h % 4 === 0 && x > 16 && x < W - 14) s += `<text x="${r1(x)}" y="17" font-size="15" font-weight="600" fill="${INK}" text-anchor="middle">${h / 2}°</text>`; } for (let j = 0; j <= 30; j++) { const x = X(r + j * 29 / 60); s += line([x, 44], [x, 44 + (j % 5 ? 12 : 21)], j ? '#7a4218' : RED, j ? 1.3 : 3.4); if (j % 5 === 0) s += `<text x="${r1(x)}" y="83" font-size="16" font-weight="600" fill="${j ? '#7a4218' : RED}" text-anchor="middle">${j}</text>`; }
  const lens = (x0, c, cap, col, part) => { const w = 268, U = 128, id = 'v' + part + Math.round(x0) + (++gid), Z = v => w / 2 + (v - c) * U; let g = `<rect width="${w}" height="150" fill="#fdfcf9"/><rect y="76" width="${w}" height="74" fill="#ffe9cf"/>`; for (let h = Math.floor((c - 1.2) * 2); h <= (c + 1.2) * 2; h++) { const x = Z(h / 2), hit = show && (part ? Math.abs(h / 2 - (r + k * 29 / 60)) < .004 : h * 30 === base); g += line([x, 76], [x, 76 - (h % 2 ? 26 : 40)], hit ? col : INK, hit ? 5.5 : 2.2) + `<text x="${r1(x)}" y="${h % 2 ? 38 : 26}" font-size="${h % 2 ? 15 : 20}" font-weight="700" fill="${hit ? col : INK}" text-anchor="middle">${h % 2 ? '30’' : h / 2 + '°'}</text>`; } for (let j = 0; j <= 30; j++) { const x = Z(r + j * 29 / 60); if (x < -20 || x > w + 20) continue; const hit = show && part && j === k; g += line([x, 76], [x, 112], hit ? col : j ? '#7a4218' : RED, hit ? 5.5 : j ? 2.2 : 5) + `<text x="${r1(x)}" y="136" font-size="21" font-weight="700" fill="${hit ? col : j ? '#7a4218' : RED}" text-anchor="middle">${j}</text>`; } return `<defs><clipPath id="${id}"><rect width="${w}" height="150"/></clipPath></defs><g transform="translate(${x0} 128)"><g clip-path="url(#${id})">${g}</g><rect width="${w}" height="150" fill="none" stroke="${INK}" stroke-width="2.4"/><text x="0" y="-10" font-size="17.5" font-weight="600" fill="${show ? col : INK}">${cap}</text></g>`; };
  return s + lens(2, r, _('Au 0 rouge', 'At the red 0'), GRN, 0) + (show ? lens(290, r + k * 29 / 60, _('Au trait aligné', 'At the aligned mark'), VIO, 1) : '');
}

/* ---------- Figures de l'énoncé ----------
   T : direction de la lunette en degrés, 0 vers le bas, positive vers la droite.
   o = { fig : 1 sans prisme, 2 réflexion sur les deux faces, 3 déviation ; lun : [{ T, name, on }] lunettes ; D : déviations des raies (figure 3) ; hand : lunette à saisir ; label } */
const GF = (() => {
  const C = [280, 190], R = 84, pt = (r, a) => [C[0] + r * sin(a), C[1] + r * cos(a)], BL = '#2f7fc4', VIO = '#8a3fc0', GRN = '#1c7a3e';
  const LINES = ['#c22e20', '#1c7a3e', '#1470b8', '#4a55d0'];
  /* lunette : un tube, avec l'objectif rond du côté du prisme */
  const tube = (a, on = true) => { const u = [sin(a), cos(a)], n = [cos(a), -sin(a)], p = pt(108, a), q = pt(182, a), w = 15, k = (o, s, t) => { const z = add(add(o, n, s * w), u, t); return r1(z[0]) + ' ' + r1(z[1]); }; return `<g opacity="${on ? 1 : .4}"><path d="M${k(p, 1, 0)}L${k(q, 1, 0)}Q${k(q, 1, 15)} ${k(q, 0, 15)}Q${k(q, -1, 15)} ${k(q, -1, 0)}L${k(p, -1, 0)}Z" fill="#e6ebf2" stroke="${INK}" stroke-width="2.4"/><circle cx="${r1(p[0])}" cy="${r1(p[1])}" r="${w}" fill="#fff" stroke="${INK}" stroke-width="2.4"/></g>`; };
  /* ce qu'on voit dans la lunette : la raie sur le réticule */
  const field = (p, c) => `<circle cx="${p[0]}" cy="${p[1]}" r="31" fill="#fff" stroke="${INK}" stroke-width="2.2"/>` + line([p[0] - 31, p[1]], [p[0] + 31, p[1]], INK, 1.8) + line([p[0], p[1] - 31], [p[0], p[1] + 31], INK, 1.8) + line([p[0], p[1] - 20], [p[0], p[1] + 20], c, 6);
  const arrow = (a, b, c, w = 3) => { const u = unit(sub2(b, a)), k = 9; return line(a, add(b, u, -6), c, w) + `<path d="M${r1(b[0])} ${r1(b[1])}L${r1(b[0] - u[0] * 15 - u[1] * k * .8)} ${r1(b[1] - u[1] * 15 + u[0] * k * .8)}L${r1(b[0] - u[0] * 15 + u[1] * k * .8)} ${r1(b[1] - u[1] * 15 - u[0] * k * .8)}Z" fill="${c}"/>`; };
  const lead = (a, b, name) => line(a, b, INK, 1.7, DASH) + text(add(a, [-8, 5]), name, INK, 18.5, 'text-anchor="end"'), read = i => _('Lecture de ', 'Reading of ') + i;
  function draw(o) {
    const lun = o.lun || [], reach = o.fig === 1 ? 108 : 0; let s = `<rect x="${C[0] - 17}" y="10" width="34" height="70" fill="#e6ebf2" stroke="${INK}" stroke-width="2.4"/>` + text([C[0] + 28, 46], _('Collimateur', 'Collimator'), INK, 19.5, 'text-anchor="start"') + `<circle cx="${C[0]}" cy="${C[1]}" r="${R}" fill="#fff" stroke="${INK}" stroke-width="2.4"/>`;
    if (o.fig === 1) s += line([C[0], 80], pt(reach - 14, 0), BL, 9) + lead([170, 76], [C[0] - 6, 128], _('Faisceau incident', 'Incident beam'));
    if (o.fig === 2) {
      const A = [C[0], C[1] - 74], h = 128; s += poly([A, [A[0] - h * tan(30), A[1] + h], [A[0] + h * tan(30), A[1] + h]], `fill="#a9cbe0" fill-opacity=".7" stroke="${INK}" stroke-width="2"`) + line(A, [C[0], 372], BL, 1.8, DASH) + arrow([C[0], 80], [C[0], A[1] - 1], BL, 7) + text([C[0], 394], sb('L', 0), INK, 22); for (const d of [-1, 1]) s += arrow([A[0] + d * 17, A[1] + 29], add([A[0] + d * 17, A[1] + 29], [sin(60) * d, cos(60)], 88), BL, 3.4);
      s += lead([170, 46], [C[0] - 5, 98], _('Faisceau incident', 'Incident beam')) + lead([144, 98], [C[0] - 62, A[1] + 53], _('Faisceau réfléchi', 'Reflected beam')) + text([A[0] + 24, A[1] + 88], 'A', VIO, 24);
    }
    if (o.fig === 3) {
      const D = o.D || [47.9, 49.2, 49.8, 50.4], I = [C[0] - 12, C[1] - 22], P = [[C[0] - 60, C[1] + 48], [C[0] + 14, C[1] - 76], [C[0] + 78, C[1] + 38]]; s += poly(P, `fill="#a9cbe0" fill-opacity=".7" stroke="${INK}" stroke-width="2"`) + line([I[0], 80], I, BL, 5) + line(I, [I[0], 372], BL, 1.8, DASH) + text([I[0], 394], sb('L', 0), INK, 22);
      D.forEach((d, k) => { const X = [I[0] + 26 + k * 8, P[0][1] - (P[0][1] - P[2][1]) * ((I[0] + 26 + k * 8 - P[0][0]) / (P[2][0] - P[0][0]))], on = o.ray == null || o.ray === k; s += line(I, X, LINES[k], on ? 2.6 : 1.4) + line(X, pt(on ? 104 : 160, d), LINES[k], on ? 3.4 : 1.8); });
      s += lead([166, 60], [I[0] - 4, 108], _('Faisceau incident', 'Incident beam')); { const a = o.T ?? 48, r = 150; let e = ''; for (let i = 0; i <= 20; i++) { const p = add(I, [sin(a * i / 20), cos(a * i / 20)], r); e += (i ? 'L' : 'M') + r1(p[0]) + ' ' + r1(p[1]); } const q = add(I, [sin(a / 2.3), cos(a / 2.3)], r + 22); s += `<path d="${e}" fill="none" stroke="${GRN}" stroke-width="3"/>` + text([q[0], q[1] + 7], sb('D', 'm'), GRN, 23); }
    }
    for (const l of lun) s += tube(l.T, l.on !== false); return s + (o.more ? o.more(pt) : '');
  }
  const svg = (o, H = 410) => `<svg viewBox="0 0 560 ${H}" role="img" aria-label="${o.label || ''}">${draw(o)}</svg>`;
  /* les figures telles qu'elles sont dans l'énoncé ; sw : L₁ à droite (énoncé anglais du TP 3) */
  const fig1 = () => svg({ fig: 1, label: _('Lecture de L0 : faisceau direct dans la lunette', 'Reading of L0: direct beam in the telescope'), lun: [{ T: 0 }], more: () => text([306, 340], _('Lunette', 'Telescope'), INK, 19.5, 'text-anchor="start"') + field([150, 296], BL) + text([150, 352], read(sb('L', 0)), INK, 19) });
  const fig2 = sw => svg({ fig: 2, label: _('Lecture de L1 et L2 : réflexion sur les deux faces du prisme', 'Reading of L1 and L2: reflection on the two faces of the prism'), lun: [{ T: -60 }, { T: 60 }], more: () => text([452, 196], _('Lunette', 'Telescope'), INK, 19.5) + field([46, 252], BL) + field([514, 252], BL) + text([92, 342], read(sb('L', sw ? 2 : 1)), INK, 19) + text([468, 342], read(sb('L', sw ? 1 : 2)), INK, 19) });
  const fig3 = () => svg({ fig: 3, ray: 0, T: 47.9, label: _('Lecture de Lm : spectre de raies au minimum de déviation', 'Reading of Lm: spectrum of lines at minimum deviation'), lun: [{ T: 47.9 }], more: () => text([470, 262], _('Lunette', 'Telescope'), INK, 19.5) + field([110, 268], '#c22e20') + text([446, 372], read(sb('L', 'm')), INK, 19) });
  return { draw, svg, fig1, fig2, fig3, pt, field, C };
})();

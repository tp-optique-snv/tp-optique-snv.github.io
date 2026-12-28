/* La paillasse en 3D, calculée rayon par rayon sur la carte graphique (WebGL 2).
   Chaque pixel remonte la lumière : elle se réfléchit sur le miroir avec i’ = i, se réfracte dans le verre avec sin i = n sin r.
   Le même calcul sert à la vue de la table et à ce que voit l'œil. Longueurs en cm : x à droite, y vers l'étudiant, z vers le haut. */
const SCENE = (() => {
  const FRAG = `#version 300 es
precision highp float; precision highp int;
out vec4 col;
uniform vec2 res, off; uniform float foc, hz; uniform vec4 mt; uniform int ns;
uniform vec3 cp, cr, cu, cf;
uniform sampler2D pap; uniform vec4 pr;
uniform vec4 pin[8]; uniform int np;
uniform vec3 bp[4]; uniform float br, bh; uniform int bt; uniform vec3 gn; uniform vec4 mf;
const float HT = 3.1, PR = .062; const vec3 L = vec3(-.4, -.42, .814);
bool touched;
bool conv(vec3 o, vec3 d, out float a, out float b, out vec3 na, out vec3 nb) {
  a = -1e8; b = 1e8; na = vec3(0.); nb = vec3(0.);
  for (int i = 0; i < 4; i++) { vec3 q = bp[i]; float e = dot(q.xy, d.xy), h = q.z - dot(q.xy, o.xy); if (abs(e) < 1e-7) { if (h < 0.) return false; } else { float t = h / e; if (e < 0.) { if (t > a) { a = t; na = vec3(q.xy, 0.); } } else if (t < b) { b = t; nb = vec3(q.xy, 0.); } } }
  if (abs(d.z) < 1e-7) { if (o.z < 0. || o.z > bh) return false; } else { float t0 = -o.z / d.z, t1 = (bh - o.z) / d.z; vec3 n0 = vec3(0., 0., -1.), n1 = vec3(0., 0., 1.); if (t0 > t1) { float s = t0; t0 = t1; t1 = s; n0 = n1; n1 = vec3(0., 0., -1.); } if (t0 > a) { a = t0; na = n0; } if (t1 < b) { b = t1; nb = n1; } }
  if (br > 0.) { float A = dot(d.xy, d.xy), B = dot(o.xy, d.xy), C = dot(o.xy, o.xy) - br * br; if (A < 1e-9) { if (C > 0.) return false; } else { float D = B * B - A * C; if (D < 0.) return false; D = sqrt(D); float t0 = (-B - D) / A, t1 = (-B + D) / A; if (t0 > a) { a = t0; na = vec3((o.xy + d.xy * t0) / br, 0.); } if (t1 < b) { b = t1; nb = vec3((o.xy + d.xy * t1) / br, 0.); } } }
  return a < b;
}
/* Distance à l'arête la plus proche : sert à éclaircir les bords polis */
float edge(vec3 p) { float a = 1e3, b = 1e3, h; for (int i = 0; i < 6; i++) { if (i < 4) { if (dot(bp[i].xy, bp[i].xy) < .5) continue; h = abs(bp[i].z - dot(bp[i].xy, p.xy)); } else if (i == 4) h = bh - p.z; else h = br > 0. ? br - length(p.xy) : 1e3; h = abs(h); if (h < a) { b = a; a = h; } else if (h < b) b = h; } return b; }
vec3 pc(float c) { return c < .5 ? vec3(.80, .12, .09) : c < 1.5 ? vec3(.10, .12, .16) : c < 2.5 ? vec3(.10, .40, .86) : vec3(.10, .62, .32); }
/* La salle : mur clair et fenêtre, derrière l'étudiant */
vec3 room(vec3 d) {
  float z = d.z / max(.05, length(d.xy)), az = atan(d.x, d.y); vec3 c = mix(vec3(.80, .83, .87), vec3(.93, .94, .95), smoothstep(-.02, .45, z));
  vec2 q = vec2(az + .52, z - .02); if (q.x > -.24 && q.x < .24 && q.y > 0. && q.y < .30) { vec2 g = abs(vec2(mod(q.x + .24, .16) - .08, mod(q.y, .15) - .075)); float f = step(g.x, .070) * step(g.y, .066); c = mix(vec3(.97, .96, .93), mix(vec3(.80, .91, 1.), vec3(.94, .97, 1.), q.y * 3.), f); }
  return c;
}
float shade(vec3 p) {
  float s = 1.; vec2 k = -L.xy / L.z;
  for (int i = 0; i < 8; i++) { if (i >= np) break; vec2 v = p.xy - pin[i].xy, e = k * HT; float u = clamp(dot(v, e) / dot(e, e), 0., 1.), w = length(v - e * u); s *= 1. - .42 * (1. - smoothstep(.03, .10 + .14 * u, w)); s *= 1. - .34 * (1. - smoothstep(pin[i].w * .6, pin[i].w * 1.6, length(v - e))); }
  if (bt > 0) { float a, b; vec3 n, m; if (conv(p + vec3(0., 0., .002), L, a, b, n, m) && b > .01) s *= bt == 1 ? .85 : .94; }
  return s;
}
vec3 ground(vec3 p, vec3 d, float dist) {
  float px = dist / foc, zz = max(abs(d.z), .02); vec3 c;
  vec2 uv = (p.xy - pr.xz) / (pr.yw - pr.xz), sz = 1. / (pr.yw - pr.xz);
  if (uv.x > 0. && uv.x < 1. && uv.y > 0. && uv.y < 1.) { vec2 h = normalize(d.xy + 1e-5); c = textureGrad(pap, uv, h * sz * px / zz, vec2(-h.y, h.x) * sz * px).rgb; }
  else {
    float e = max(max(pr.x - p.x, p.x - pr.y), max(pr.z - p.y, p.y - pr.w)); c = vec3(.13, .27, .46); float w = px / zz; vec2 g = abs(fract(p.xy / 5. + .5) - .5) * 5.; float l = 1. - smoothstep(.02, .05 + w, min(g.x, g.y)); c = mix(c, vec3(.34, .50, .70), l * .55 / (1. + w * 5.));
    vec2 o = max(mt.xz - p.xy, p.xy - mt.yw); float m = max(o.x, o.y); if (m > 0.) c = vec3(.80, .74, .66) * (1. - .3 * exp(-5. * m)); c *= 1. - .35 * exp(-max(0., e) * 3.) * step(0., e);
  }
  c *= shade(p); return mix(c, vec3(.82, .85, .89), smoothstep(45. + hz, 110. + 2. * hz, dist));
}
vec3 trace(vec3 o, vec3 d, float n) {
  vec3 att = vec3(1.), acc = vec3(0.); bool in_ = false; float dist = 0.;
  for (int k = 0; k < 9; k++) {
    float a, b; vec3 na, nb;
    if (in_) {
      if (!conv(o, d, a, b, na, nb)) return acc + att * room(d); vec3 p = o + d * b; dist += b; att *= exp(-vec3(.020, .007, .010) * b);
      if (nb.z < -.5) return acc + att * ground(p, d, dist) * .97; vec3 r = refract(d, -nb, n); float e = 1. - smoothstep(.02, .07, edge(p)); acc += att * e * vec3(.30, .42, .46); att *= 1. - .5 * e;
      if (dot(r, r) < .1) d = reflect(d, nb); else { d = r; in_ = false; } o = p + d * 1e-3; continue;
    }
    float t = 1e8; int h = 0; vec3 N = vec3(0.); float c = 0.;
    if (d.z < -1e-5) { t = -o.z / d.z; h = 1; }
    for (int i = 0; i < 8; i++) { if (i >= np) break; vec2 q = o.xy - pin[i].xy; float A = dot(d.xy, d.xy), B = dot(q, d.xy), C = dot(q, q) - PR * PR, D = B * B - A * C; if (D > 0.) { float s = (-B - sqrt(D)) / A, z = o.z + d.z * s; if (s > 1e-3 && s < t && z > 0. && z < HT) { t = s; h = 2; N = vec3((q + d.xy * s) / PR, 0.); c = pin[i].z; } }
      vec3 w = o - vec3(pin[i].xy, HT); float hr = pin[i].w; B = dot(w, d); D = B * B - dot(w, w) + hr * hr; if (D > 0.) { float s = -B - sqrt(D); if (s > 1e-3 && s < t) { t = s; h = 2; N = (w + d * s) / hr; c = pin[i].z; } } }
    if (bt > 0 && conv(o, d, a, b, na, nb) && a > 1e-3 && a < t) { t = a; h = 3; N = na; }
    if (h == 0) return acc + att * room(d);
    vec3 p = o + d * t; dist += t;
    if (h == 1) return acc + att * ground(p, d, dist);
    if (h == 2) { float f = .42 + .62 * max(0., dot(N, L)) + .12 * N.z; vec3 r = reflect(d, N); float sp = pow(max(0., dot(r, L)), 38.) * .9 + .10 * pow(1. - max(0., -dot(d, N)), 3.); return acc + att * (pc(c) * f * 1.18 + sp); }
    float e = 1. - smoothstep(.02, .06 + dist / foc, edge(p));
    if (bt == 1) {
      if (dot(N.xy, mf.xy) > .99) { acc += att * mix(vec3(.010, .016, .020), vec3(.55, .66, .70), e); att *= vec3(.91, .935, .93) * (1. - .75 * e); d = reflect(d, N); o = p + d * 1e-3; continue; }
      float f = .55 + .4 * max(0., dot(N, L)); return acc + att * (N.z > .5 ? vec3(.72, .80, .85) : vec3(.36, .45, .56) * f * 1.5);
    }
    touched = true; float cs = max(0., -dot(d, N)), F = .05 + .95 * pow(1. - cs, 5.); acc += att * (F * room(reflect(d, N)) * .9 + e * vec3(.34, .46, .50)); att *= (1. - F) * (1. - .55 * e) * vec3(.93, .975, .975);
    d = refract(d, N, 1. / n); o = p + d * 1e-3; in_ = true;
  }
  return acc + att * vec3(.6, .7, .75);
}
void main() {
  vec3 s = vec3(0.); float m = 0.;
  for (int j = 0; j < 9; j++) { if (j >= ns * ns) break; vec2 q = ns == 1 ? vec2(.5) : (vec2(float(j % ns), float(j / ns)) + .5) / float(ns); vec2 f = floor(gl_FragCoord.xy) + q - res * .5 - off; vec3 d = normalize(cf * foc + cr * f.x + cu * f.y);
    touched = false; vec3 c = trace(cp, d, gn.y); if (touched && gn.x != gn.z) { c.r = trace(cp, d, gn.x).r; c.b = trace(cp, d, gn.z).b; } s += min(c, 1.); m += 1.; }
  col = vec4(s / m, 1.);
}`;
  let cv, gl, U = {}, tex, key = null, state = 0; // 0 : pas encore essayé, 1 : prêt, -1 : indisponible
  function init() {
    if (state) return state > 0; state = -1;
    try {
      cv = document.createElement('canvas'); gl = cv.getContext('webgl2', { antialias: false, alpha: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' }); if (!gl) return false;
      const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); return o; }, p = gl.createProgram();
      gl.attachShader(p, sh(gl.VERTEX_SHADER, '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}')); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p)); gl.useProgram(p);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const a = gl.getAttribLocation(p, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
      for (const k of ['res', 'off', 'foc', 'hz', 'mt', 'ns', 'cp', 'cr', 'cu', 'cf', 'pap', 'pr', 'pin', 'np', 'bp', 'br', 'bh', 'bt', 'gn', 'mf']) U[k] = gl.getUniformLocation(p, k);
      tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      const x = gl.getExtension('EXT_texture_filter_anisotropic'); if (x) gl.texParameterf(gl.TEXTURE_2D, x.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(x.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
      cv.addEventListener('webglcontextlost', () => { state = -1; }); state = 1;
    } catch (e) { console.warn('WebGL', e); state = -1; }
    return state > 0;
  }
  /* La feuille : dessinée en cm sur un canvas, puis posée sur la table */
  const sheet = document.createElement('canvas'); let SZ = 2048;
  function paper(w) { if (w.key === key) return; paper2d(w); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sheet); gl.generateMipmap(gl.TEXTURE_2D); }
  function paper2d(w) {
    if (w.key === key) return; key = w.key; if (sheet.width !== SZ) sheet.width = sheet.height = SZ; const g = sheet.getContext('2d'), [x0, x1, y0, y1] = w.rect, sx = SZ / (x1 - x0), sy = SZ / (y1 - y0);
    g.setTransform(sx, 0, 0, sy, -x0 * sx, -y0 * sy); g.fillStyle = '#fdfcf9'; g.fillRect(x0, y0, x1 - x0, y1 - y0);
    for (const [st, c, l] of [[.5, '#f7dfce', .022], [1, '#f0c3a5', .035]]) { g.strokeStyle = c; g.lineWidth = l; g.beginPath(); for (let x = Math.ceil(x0); x <= x1; x += st) { g.moveTo(x, y0); g.lineTo(x, y1); } for (let y = Math.ceil(y0); y <= y1; y += st) { g.moveTo(x0, y); g.lineTo(x1, y); } g.stroke(); }
    w.draw(pen(g));
  }
  /* Outils pour écrire sur la feuille, en cm et en degrés */
  function pen(g) {
    const P = {
      line(a, b, c = INK, w = .07, dash, f = 1, cap = 'round') { if (f <= 0) return P; g.save(); g.strokeStyle = c; g.lineWidth = w; g.lineCap = cap; g.setLineDash(dash ? [.32, .26] : []); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f); g.stroke(); g.restore(); return P; },
      dot(p, r = .11, c = INK) { g.fillStyle = c; g.beginPath(); g.arc(p[0], p[1], r, 0, 7); g.fill(); return P; },
      circle(o, r, c = GREY, w = .05, f = 1) { if (f <= 0) return P; g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(o[0], o[1], r, -Math.PI / 2, -Math.PI / 2 + 2 * Math.PI * f); g.stroke(); return P; },
      arc(o, r, a, b, c = INK, w = .07) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(o[0], o[1], r, a * RAD, b * RAD, b < a); g.stroke(); return P; },
      /* s peut contenir un indice : 'P_1' */
      text(p, s, c = INK, h = .85) { const [a, b] = String(s).split('_'); g.save(); g.translate(p[0], p[1]); g.scale(h / 40, h / 40); g.textBaseline = 'middle'; g.textAlign = 'left'; g.font = '600 40px "Zilla Slab",Georgia,serif'; const w = g.measureText(a).width; let w2 = 0; if (b) { g.font = '600 27px "Zilla Slab",Georgia,serif'; w2 = g.measureText(b).width; } const x = -(w + w2) / 2; g.lineJoin = 'round'; g.strokeStyle = 'rgba(253,252,249,.95)'; g.lineWidth = 11; g.fillStyle = c; g.font = '600 40px "Zilla Slab",Georgia,serif'; g.strokeText(a, x, 0); if (b) { g.font = '600 27px "Zilla Slab",Georgia,serif'; g.strokeText(b, x + w, 13); g.fillText(b, x + w, 13); g.font = '600 40px "Zilla Slab",Georgia,serif'; } g.fillText(a, x, 0); g.restore(); return P; },
      /* Rapporteur : centre, rayon, direction du 0, bornes ; |angle| écrit de part et d'autre du 0 */
      prot(o, r, dir, lo = -90, hi = 90, sens = 1) {
        const at = (q, a) => [o[0] + q * cos(dir + sens * a), o[1] + q * sin(dir + sens * a)]; g.fillStyle = 'rgba(255,214,160,.42)'; g.strokeStyle = '#9a5a2a'; g.lineWidth = .05; g.beginPath(); g.moveTo(...o); g.arc(o[0], o[1], r, (dir + sens * lo) * RAD, (dir + sens * hi) * RAD, sens < 0); g.closePath(); g.fill(); g.stroke();
        for (let a = lo; a <= hi; a++) { const l = a % 10 ? a % 5 ? .16 : .26 : .4; P.line(at(r, a), at(r - l, a), '#7a4218', a % 10 ? .022 : .04); if (a % 10 === 0 && Math.abs(a) < 90 && a > lo && a < hi || a === 0) { const p = at(r - .72, a); g.save(); g.translate(...p); g.scale(.013, .013); g.fillStyle = '#7a4218'; g.font = '600 34px "Zilla Slab",serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(Math.abs(a), 0, 0); g.restore(); } } return P;
      }
    }; return P;
  }
  const u3 = (k, v) => gl.uniform3f(U[k], ...v), MAT = [-26, 26, -21, 21]; // le tapis : x et y extrêmes ; tout autour, la table
  /* Dessine le monde w dans le canvas 2D cible, W x H pixels ; ns = finesse des bords (1 à 3) */
  function render(target, W, H, cam, w, ns = 1) {
    if (!init()) return false; W = Math.max(2, Math.round(W)); H = Math.max(2, Math.round(H)); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } paper(w.paper);
    gl.viewport(0, 0, W, H); gl.uniform2f(U.res, W, H); gl.uniform2f(U.off, 0, cam.oy * H); gl.uniform1f(U.foc, cam.foc * W); gl.uniform1f(U.hz, cam.hz || 0); gl.uniform4f(U.mt, ...(w.mat || MAT)); gl.uniform1i(U.ns, ns); u3('cp', cam.p); u3('cr', cam.r); u3('cu', cam.u); u3('cf', cam.f);
    const [x0, x1, y0, y1] = w.paper.rect; gl.uniform4f(U.pr, x0, x1, y0, y1); const q = new Float32Array(32); w.pins.slice(0, 8).forEach((p, i) => q.set([p[0], p[1], p[2], p[2] === 1 ? .1 : .21], i * 4)); gl.uniform4fv(U.pin, q); gl.uniform1i(U.np, Math.min(8, w.pins.length));
    const b = w.body, pl = new Float32Array(12); for (let i = 0; i < 4; i++) pl.set(b && b.planes[i] || [0, 0, 1], i * 3); gl.uniform3fv(U.bp, pl); gl.uniform1f(U.br, b?.R || 0); gl.uniform1f(U.bh, b?.H || 1); gl.uniform1i(U.bt, b ? b.type : 0); u3('gn', b?.n || [1, 1, 1]); gl.uniform4f(U.mf, ...(b?.front || [0, 0]), 0, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3); if (target.width !== W || target.height !== H) { target.width = W; target.height = H; } target.getContext('2d').drawImage(cv, 0, 0); return true;
  }
  /* Sans WebGL : la même feuille, vue de dessus */
  const PCOL = ['#b3261e', '#1b2a41', '#1f6fc4', '#1c7a3e'];
  function flat(target, W, H, cam, w) {
    W = Math.round(W); H = Math.round(H); if (gl == null || state < 0) paper2d(w.paper); if (target.width !== W || target.height !== H) { target.width = W; target.height = H; } const g = target.getContext('2d'), P = p => project(cam, W, H, p), [x0, x1, y0, y1] = w.paper.rect, a = P([x0, y0]), b = P([x1, y1]);
    const M = w.mat || MAT, m0 = P([M[0], M[2]]), m1 = P([M[1], M[3]]); g.fillStyle = '#ccbda8'; g.fillRect(0, 0, W, H); g.fillStyle = '#234775'; g.fillRect(m0[0], m0[1], m1[0] - m0[0], m1[1] - m0[1]); g.drawImage(sheet, a[0], a[1], b[0] - a[0], b[1] - a[1]); if (w.body?.outline) { g.beginPath(); w.body.outline.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...P(p))); g.closePath(); g.fillStyle = 'rgba(150,195,220,.55)'; g.fill(); g.strokeStyle = INK; g.lineWidth = W / 300; g.stroke(); }
    for (const p of w.pins) { const q = P(p); g.fillStyle = PCOL[p[2]]; g.beginPath(); g.arc(q[0], q[1], W / 85, 0, 7); g.fill(); } return true;
  }
  /* ---------- Caméras ---------- */
  /* Œil : à 2 cm au-dessus de la table, il regarde à l'horizontale */
  const eyeCam = (E, F, zoom = 1) => ({ p: [E[0], E[1], 2], r: [-F[1], F[0], 0], u: [0, 0, 1], f: [F[0], F[1], 0], foc: zoom * 850 / 480, oy: .115 });
  /* Caméra de la table : t = point visé, el = hauteur en degrés (90 = vue de dessus), az = rotation, D = distance */
  function tableCam({ t, el, az = 0, D }) { const g = [sin(az), -cos(az)], f = [g[0] * cos(el), g[1] * cos(el), -sin(el)]; return { p: [t[0] - f[0] * D, t[1] - f[1] * D, -f[2] * D], r: [cos(az), sin(az), 0], u: [g[0] * sin(el), g[1] * sin(el), cos(el)], f, foc: 2.7, oy: 0, hz: D }; } // hz : la brume des lointains commence derrière la table
  const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const project = (c, W, H, p) => { const v = [p[0] - c.p[0], p[1] - c.p[1], (p[2] || 0) - c.p[2]], z = dot3(v, c.f), k = c.foc * W / z; return [W / 2 + dot3(v, c.r) * k, H / 2 - c.oy * H - dot3(v, c.u) * k]; };
  /* Du pixel à la table (z = h) */
  const unproject = (c, W, H, q, h = 0) => { const x = (q[0] - W / 2) / (c.foc * W), y = -(q[1] - H / 2 + c.oy * H) / (c.foc * W), d = [0, 1, 2].map(i => c.f[i] + c.r[i] * x + c.u[i] * y), k = (h - c.p[2]) / d[2]; return [c.p[0] + d[0] * k, c.p[1] + d[1] * k]; };
  /* Distance et centre pour que tous les points tiennent dans l'image */
  function fit(pts, el, W, H, az = 0, m = 14) {
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]); let t = [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2], D = 40;
    for (let k = 0; k < 14; k++) { const c = tableCam({ t, el, az, D }), q = pts.map(p => project(c, W, H, p)), a = Math.min(...q.map(p => p[0])), b = Math.max(...q.map(p => p[0])), e = Math.min(...q.map(p => p[1])), f = Math.max(...q.map(p => p[1])); D *= Math.max((b - a) / (W - 2 * m), (f - e) / (H - 2 * m)); const u = unproject(c, W, H, [(a + b) / 2, (e + f) / 2]); t = [t[0] + (u[0] - t[0]) * .9, t[1] + (u[1] - t[1]) * .9]; }
    return { t, el, az, D };
  }
  /* ---------- Corps : miroir ou verre ---------- */
  const pl = (n, p) => [n[0], n[1], n[0] * p[0] + n[1] * p[1]];
  const mirrorBody = (o, u, n, len, H = 2.9) => ({ type: 1, H, front: n, outline: [o, [o[0] + u[0] * len, o[1] + u[1] * len], [o[0] + u[0] * len - n[0] * .4, o[1] + u[1] * len - n[1] * .4], [o[0] - n[0] * .4, o[1] - n[1] * .4]], planes: [pl(n, o), pl([-n[0], -n[1]], [o[0] - n[0] * .4, o[1] - n[1] * .4]), pl(u, [o[0] + u[0] * len, o[1] + u[1] * len]), pl([-u[0], -u[1]], o)] });
  /* demi-cylindre : face plane sur y = 0, matière du côté y < 0 (loin de l'étudiant) */
  const halfBody = (R, n, H = 3.5) => ({ type: 2, H, R, n, outline: Array.from({ length: 41 }, (_u, i) => [R * cos(i * 4.5), -R * sin(i * 4.5)]), planes: [[0, 1, 0]] });
  /* prisme d'arête ap, coupé près de l'arête : faces de directions t1 et t2, de normales sortantes n1 et n2, matière entre a et b cm de l'arête */
  const prismBody = (ap, g, a, b, n, H = 3.5) => { const at = (t, q) => [ap[0] + t[0] * q, ap[1] + t[1] * q], w = Math.hypot(g.t1[0] + g.t2[0], g.t1[1] + g.t2[1]), m = [(g.t1[0] + g.t2[0]) / w, (g.t1[1] + g.t2[1]) / w]; return { type: 2, H, n, outline: [at(g.t1, a), at(g.t1, b), at(g.t2, b), at(g.t2, a)], planes: [pl(g.n1, ap), pl(g.n2, ap), pl([-m[0], -m[1]], at(g.t1, a)), pl(m, at(g.t1, b))] }; };
  return { init, render, flat, eyeCam, tableCam, project, unproject, fit, mirrorBody, halfBody, prismBody, forget: () => { key = null; }, size: s => { SZ = s; key = null; }, off: () => { state = -1; }, get ok() { return state > 0; } };
})();

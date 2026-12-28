/* Le goniomètre en 3D (three.js). Axes : le faisceau va vers +x, y vers le haut ; T > 0 = à gauche du faisceau, donc vers −z.
   Appareil imaginé pour cette page : pied, cercle gradué en demi-degrés, collimateur, plateau avec prisme, lunette et vernier sur un bras tournant.
   Les graduations sont exactes : on peut lire le vernier directement sur l'appareil, avec la vue « Vernier ». */
const GONI = (() => {
  let T3, R, sc, cam, cv, arm, table, disc, prism, rays, lampGlow, lockLed, K = {}, st = 0, wait = null; const Y = 9.4, TOP = 4.78, RG = 8.95;
  /* view.m : '' = vue libre (az, el), 'vern' = au-dessus du vernier. az = 0 : l'œil est derrière la lunette, le collimateur est au fond, comme sur les figures de l'énoncé */
  const view = { m: '', az: 15, el: 36 };
  function load(cb) { if (st) return st > 0; if (window.THREE) return build(); if (!wait) { wait = document.createElement('script'); wait.src = 'js/lib/three.min.js'; wait.onload = () => { build(); cb(); }; wait.onerror = () => { st = -1; cb(); }; document.head.append(wait); } return false; }
  function build() {
    st = -1;
    try {
      T3 = THREE; cv = document.createElement('canvas'); R = new T3.WebGLRenderer({ canvas: cv, antialias: true }); R.outputEncoding = T3.sRGBEncoding; R.toneMapping = T3.ACESFilmicToneMapping; R.toneMappingExposure = 1.08; R.shadowMap.enabled = true; R.shadowMap.type = T3.PCFSoftShadowMap;
      const lin = c => new T3.Color(c).convertSRGBToLinear(); sc = new T3.Scene(); sc.background = lin(0x1c3a63); sc.fog = new T3.Fog(sc.background, 110, 210); cam = new T3.PerspectiveCamera(28, 1, 1.5, 400);
      /* reflets : une salle claire avec de grandes fenêtres */
      const es = new T3.Scene(); es.background = lin(0x6f7f95); const pan = (w, h, x, y, z, c, k) => { const m = new T3.Mesh(new T3.PlaneGeometry(w, h), new T3.MeshBasicMaterial({ color: lin(c).multiplyScalar(k), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); es.add(m); }; pan(14, 7, -6, 10, 7, 0xffffff, 5); pan(4, 10, 12, 4, 2, 0xdfeaff, 3); pan(16, 3, 0, 3, -13, 0xfff0dc, 2.4);
      const pm = new T3.PMREMGenerator(R); sc.environment = pm.fromScene(es, .04).texture; pm.dispose();
      sc.add(new T3.HemisphereLight(0xdfe8f5, 0x35507a, .45)); const sun = new T3.DirectionalLight(0xffffff, 1.1); sun.position.set(-26, 60, 34); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -44, right: 44, top: 44, bottom: -44, near: 10, far: 140 }); sun.shadow.bias = -.0005; sun.shadow.normalBias = .05; sc.add(sun);
      const mat = (c, m, r, o) => new T3.MeshStandardMaterial({ color: lin(c), metalness: m, roughness: r, ...o }), M = { ink: mat(0x1d4480, .25, .38), steel: mat(0xd5dae0, .95, .28), white: mat(0xf4f5f6, .1, .5), dark: mat(0x20262f, .5, .45), ora: mat(0xe07b00, .15, .42), red: mat(0xb3261e, .2, .4) };
      const put = (g, m, p, x = 0, y = 0, z = 0) => { const o = new T3.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
      const cyl = (r, h, m, p, x, y, z, ax = 'y', r2 = r, n = 56) => { const o = put(new T3.CylinderGeometry(r2, r, h, n), m, p, x, y, z); if (ax === 'x') o.rotation.z = -Math.PI / 2; if (ax === 'z') o.rotation.x = Math.PI / 2; return o; };
      /* molette striée : elle tourne autour de son axe quand on règle l'appareil */
      const knob = (r, h, p, x, y, z, ax) => { const g = new T3.Group(); g.position.set(x, y, z); p.add(g); cyl(r, h, M.ora, g, 0, 0, 0, ax); for (let i = 0; i < 18; i++) { const a = i / 18 * 2 * Math.PI, o = put(new T3.BoxGeometry(...(ax === 'x' ? [h, .16, .16] : ax === 'z' ? [.16, .16, h] : [.16, h, .16])), M.dark, g), c = Math.cos(a) * r, s = Math.sin(a) * r; if (ax === 'x') o.position.set(0, c, s); else if (ax === 'z') o.position.set(c, s, 0); else o.position.set(c, 0, s); } g.ax = ax; return g; };
      const tex = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.anisotropy = 8; return t; };
      /* tapis de table quadrillé */
      const mt = tex(1024, 1024, (g, w) => { g.fillStyle = '#1b3a66'; g.fillRect(0, 0, w, w); g.strokeStyle = 'rgba(150,185,225,.20)'; for (let k = 0; k <= 32; k++) { g.lineWidth = k % 4 ? 1 : 2.4; g.beginPath(); g.moveTo(k * w / 32, 0); g.lineTo(k * w / 32, w); g.moveTo(0, k * w / 32); g.lineTo(w, k * w / 32); g.stroke(); } }); mt.wrapS = mt.wrapT = T3.RepeatWrapping; mt.repeat.set(6, 6); const fl = put(new T3.PlaneGeometry(320, 320), new T3.MeshStandardMaterial({ map: mt, roughness: 1, color: 0x8a8a8a, envMapIntensity: .5 }), sc); fl.rotation.x = -Math.PI / 2; fl.castShadow = false;

      /* traits de graduation : rectangles posés à plat ; l = [[angle, rayon 1, rayon 2, largeur], …] */
      const marks = (l, y, c, p) => { const v = [], id = []; l.forEach(([a, r0, r1, w], i) => { const u = [cos(a), -sin(a)], n = [-u[1] * w / 2, u[0] * w / 2]; for (const [r, s] of [[r0, 1], [r0, -1], [r1, -1], [r1, 1]]) v.push(u[0] * r + n[0] * s, y, u[1] * r + n[1] * s); const k = i * 4; id.push(k, k + 1, k + 2, k, k + 2, k + 3); }); const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(v, 3)); g.setIndex(id); p.add(new T3.Mesh(g, new T3.MeshBasicMaterial({ color: lin(c), side: 2, toneMapped: false }))); };
      /* nombre gravé, le haut tourné vers le centre */
      const engrave = (s, a, r, h, y, c, p) => { const t = tex(192, 96, (g, w, H) => { g.fillStyle = c; g.font = '700 84px "Zilla Slab",Georgia,serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, w / 2, H / 2 + 5); }), o = new T3.Mesh(new T3.PlaneGeometry(2 * h, h), new T3.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false })); o.rotation.order = 'YXZ'; o.rotation.set(-Math.PI / 2, (a + 90) * RAD, 0); o.position.set(r * cos(a), y, -r * sin(a)); p.add(o); };

      /* pied, cercle gradué */
      const G = new T3.Group(); sc.add(G); cyl(5.2, 1.6, M.ink, G, 0, 1.3, 0, 'y', 4.2); for (let i = 0; i < 3; i++) { const a = i * 2 * Math.PI / 3 + .5, f = new T3.Group(); f.rotation.y = a; G.add(f); put(new T3.BoxGeometry(9, .9, 1.7), M.ink, f, 6.4, 1.1, 0); cyl(.95, 1, M.dark, f, 10.4, .5, 0); knob(.8, .7, f, 10.4, 1.95, 0, 'y'); }
      cyl(1.7, 4, M.steel, G, 0, 3.6, 0); disc = new T3.Group(); G.add(disc); cyl(RG + .02, .5, M.steel, disc, 0, 4.5, 0, 'y', RG + .02, 180);
      const face = new T3.Mesh(new T3.RingGeometry(3, RG, 200, 1), mat(0xfbfaf7, .05, .55)); face.rotation.x = -Math.PI / 2; face.position.y = TOP; face.receiveShadow = true; disc.add(face);
      marks(Array.from({ length: 720 }, (_u, h) => { const a = h / 2, k = h % 20 === 0 ? [.62, .026] : h % 10 === 0 ? [.52, .02] : h % 2 === 0 ? [.4, .016] : [.24, .011]; return [a, RG - .01, RG - k[0], k[1]]; }), TOP + .006, 0x17386b, disc);
      for (let a = 0; a < 360; a += 10) engrave(a, a, RG - .85, .3, TOP + .008, '#17386b', disc); for (let a = 0; a < 360; a += 30) engrave(a, a, 6.35, 1.35, TOP + .008, '#17386b', disc);

      /* lampe et collimateur */
      const C = new T3.Group(); sc.add(C); put(new T3.BoxGeometry(7, 9.5, 7), M.ink, C, -28.5, 7.2, 0); put(new T3.BoxGeometry(7.6, .8, 7.6), M.dark, C, -28.5, 12.2, 0); put(new T3.BoxGeometry(5, 2.5, 5), M.dark, C, -28.5, 1.25, 0); lampGlow = new T3.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }); const w1 = new T3.Mesh(new T3.PlaneGeometry(2.2, 3), lampGlow); w1.rotation.y = Math.PI / 2; w1.position.set(-24.9, Y, 0); C.add(w1); put(new T3.BoxGeometry(3.4, 4.4, .2), M.dark, C, -28.5, 7.6, 3.52); const w2 = new T3.Mesh(new T3.PlaneGeometry(2.6, 3.6), lampGlow); w2.position.set(-28.5, 7.6, 3.64); C.add(w2);
      cyl(1.75, 10, M.white, C, -17, Y, 0, 'x'); cyl(2.1, 1, M.steel, C, -12.2, Y, 0, 'x'); cyl(2.1, 1, M.steel, C, -21.8, Y, 0, 'x'); cyl(1.3, 1.4, M.dark, C, -23, Y, 0, 'x'); K.slit = knob(.62, .9, C, -23, Y + 1.7, 0, 'y'); K.col = knob(1.1, 1, C, -18.4, Y, 2.3, 'z'); put(new T3.BoxGeometry(3, 1, 2.4), M.ink, C, -17, Y - 2.1, 0); cyl(.95, 6.4, M.steel, C, -17, 4.3, 0); put(new T3.BoxGeometry(15, 1, 2), M.ink, C, -10.5, 1.4, 0);

      /* plateau : le repère blanc montre qu'il tourne */
      table = new T3.Group(); sc.add(table); cyl(.9, 2, M.steel, table, 0, 5.7, 0); cyl(4.9, .5, M.ink, table, 0, 6.6, 0, 'y', 4.9, 90); cyl(4.92, .16, M.ora, table, 0, 6.42, 0, 'y', 4.92, 90); marks([[-60, 3.3, 4.8, .22], [60, 4.3, 4.8, .1], [180, 4.3, 4.8, .1]], 6.86, 0xffffff, table); prism = new T3.Group(); prism.position.y = 6.86; sc.add(prism);

      /* lunette et vernier sur le bras */
      arm = new T3.Group(); sc.add(arm); put(new T3.BoxGeometry(19, .8, 2.4), M.ink, arm, 9.2, 3.2, 0); cyl(.95, 5.6, M.steel, arm, 17.6, 5.6, 0); put(new T3.BoxGeometry(3, 1, 2.4), M.ink, arm, 17.6, Y - 2.1, 0); cyl(1.75, 12, M.white, arm, 17.6, Y, 0, 'x'); cyl(2.15, 1.1, M.steel, arm, 12, Y, 0, 'x'); cyl(1.35, 2.4, M.dark, arm, 24.6, Y, 0, 'x'); K.eye = knob(1.55, 1, arm, 24.2, Y, 0, 'x'); cyl(1.05, .8, M.dark, arm, 26, Y, 0, 'x', 1.5);
      K.lock = knob(.8, 1.3, arm, 12.6, 3.2, 2, 'z'); K.mic = knob(.62, 2, arm, 15.8, 3.2, 2.2, 'z'); lockLed = put(new T3.SphereGeometry(.42, 20, 14), new T3.MeshStandardMaterial({ color: lin(0xb3261e), emissive: lin(0xb3261e), emissiveIntensity: .2 }), arm, 12.6, 3.9, 0);
      const a0 = -1.6 * RAD, a1 = 16.1 * RAD, sh = new T3.Shape(); sh.absarc(0, 0, 10.35, a0, a1, false); sh.absarc(0, 0, RG + .05, a1, a0, true); const vg = new T3.ExtrudeGeometry(sh, { depth: .5, bevelEnabled: false, curveSegments: 40 }); vg.rotateX(-Math.PI / 2); put(vg, mat(0xffe3bd, .05, .5), arm, 0, TOP - .5, 0); put(new T3.BoxGeometry(.8, 1.2, 1.2), M.steel, arm, 9.9, 3.9, 0);
      marks(Array.from({ length: 31 }, (_u, k) => [k * 29 / 60, RG + .06, RG + (k % 5 ? .3 : .46), k ? .012 : .03]).slice(1), TOP + .006, 0x7a4218, arm); marks([[0, RG + .06, RG + .56, .03]], TOP + .007, 0xb3261e, arm); for (let k = 0; k <= 30; k += 5) engrave(k, k * 29 / 60, RG + .72, .23, TOP + .008, k ? '#7a4218' : '#b3261e', arm);
      rays = new T3.Group(); sc.add(rays); st = 1;
    } catch (e) { console.warn('three', e); st = -1; } return st > 0;
  }
  /* Rayon lumineux : cœur vif et halo ; o = éclat */
  function beam(a, b, c, r = .09, o = 1) { const v = new T3.Vector3(b[0] - a[0], 0, b[1] - a[1]), l = v.length(); if (l < .01) return; for (const [k, h] of [[1, o], [3, .3 * o]]) { const m = new T3.Mesh(new T3.CylinderGeometry(r * k, r * k, l, 10, 1, true), new T3.MeshBasicMaterial({ color: new T3.Color(c).convertSRGBToLinear(), transparent: true, opacity: h, blending: k > 1 ? T3.AdditiveBlending : T3.NormalBlending, depthWrite: k === 1 && o > .8, toneMapped: false })); m.position.set((a[0] + b[0]) / 2, Y, (a[1] + b[1]) / 2); m.quaternion.setFromUnitVectors(new T3.Vector3(0, 1, 0), v.normalize()); rays.add(m); } }

  /* ---------- Caméra : on passe d'une vue à l'autre en glissant ---------- */
  let from = null, now = null, t0 = 0, vk = '';
  function pose(s) {
    if (view.m === 'vern') { const a = s.T + 6.9, c = cos(a), d = -sin(a), w = clamp(s.W / s.H, .7, 2.2); return { p: [10.6 * c, 14.6, 10.6 * d], t: [8.88 * c, TOP, 8.88 * d], u: [-c, .02, -d], f: 19.6 / w }; }
    const w = clamp(s.W / s.H, .7, 2.2), D = Math.max((57 * sin(view.el) + 13 * cos(view.el) + 4) / .4986, 99 / w), x = -2.5 - 3.5 * cos(view.el), h = 3.4; return { p: [x + D * cos(view.el) * cos(view.az), h + D * sin(view.el), D * cos(view.el) * sin(view.az)], t: [x, h, 0], u: [0, 1, 0], f: 28 };
  }
  function place(s) {
    const g = pose(s), k = view.m + view.go; if (k !== vk) { vk = k; from = now; t0 = from && !s.calm ? performance.now() : 0; } const u = t0 ? clamp((performance.now() - t0) / 650, 0, 1) : 1, q = u * u * (3 - 2 * u); if (u >= 1) t0 = 0;
    const m = (a, b) => a.map((x, i) => x + (b[i] - x) * q); now = u < 1 ? { p: m(from.p, g.p), t: m(from.t, g.t), u: m(from.u, g.u), f: from.f + (g.f - from.f) * q } : g;
    cam.aspect = s.W / s.H; cam.fov = now.f; cam.position.set(...now.p); cam.up.set(...now.u).normalize(); cam.lookAt(...now.t); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  }
  let pk = '';
  /* s = { W, H, T, phi, c0, lock, set : { eye, col, slit, mic }, lamp : couleur, tri : sommets du prisme [x, z] ou null, beams : [[a, b, couleur, rayon, éclat]] } */
  function render(target, s, q) {
    if (st < 1) return false; const { W, H } = s; if (cv.parentNode !== target) target.replaceChildren(cv); R.setPixelRatio(q); const z = R.getSize(new T3.Vector2()); if (z.x !== W || z.y !== H) { R.setSize(W, H, false); cv.style.cssText = 'width:100%;height:100%;display:block'; }
    place(s); arm.rotation.y = s.T * RAD; disc.rotation.y = -s.c0 * RAD; table.rotation.y = s.phi * RAD; lockLed.material.emissiveIntensity = s.lock ? 2.4 : .1; lampGlow.color.set(s.lamp).convertSRGBToLinear().multiplyScalar(1.6);
    K.eye.rotation.x = s.set.eye * .7; K.col.rotation.z = s.set.col * .7; K.slit.rotation.y = s.set.slit * 5; K.mic.rotation.z = -s.set.mic * 12; K.lock.rotation.z = s.lock ? 1.2 : 0;
    const k = JSON.stringify(s.tri); if (k !== pk) { pk = k; prism.children.forEach(m => m.geometry.dispose()); prism.clear(); if (s.tri) { const sh = new T3.Shape(s.tri.map(p => new T3.Vector2(p[0], -p[1]))), g = new T3.ExtrudeGeometry(sh, { depth: 5.2, bevelEnabled: false }); g.rotateX(-Math.PI / 2); const m = new T3.Mesh(g, new T3.MeshPhysicalMaterial({ color: 0xcfe9f5, metalness: 0, roughness: .03, transparent: true, opacity: .34, envMapIntensity: 2.2, side: T3.DoubleSide, depthWrite: false })); m.renderOrder = 2; prism.add(m); const e = new T3.LineSegments(new T3.EdgesGeometry(g), new T3.LineBasicMaterial({ color: 0xeaf7ff })); prism.add(e); } }
    rays.children.forEach(m => { m.geometry.dispose(); m.material.dispose(); }); rays.clear(); if (view.m !== 'vern') for (const b of s.beams) beam(...b); R.render(sc, cam); return t0 > 0;
  }
  /* point 3D -> pixel ; derrière la caméra : null */
  const P = (p, W, H) => { const v = new T3.Vector3(...p).project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; };
  /* Pixel -> angle autour de l'axe, sur le plan de hauteur h */
  function angle(q, W, H, h) { const v = new T3.Vector3(q[0] / W * 2 - 1, 1 - q[1] / H * 2, .5).unproject(cam).sub(cam.position), k = (h - cam.position.y) / v.y; return atan2(-(cam.position.z + v.z * k), cam.position.x + v.x * k); }
  return { load, render, P, angle, view, Y, TOP, RG, get ok() { return st > 0; }, get dead() { return st < 0; }, off() { st = -1; } };
})();

/* Partie commune : langue, en-tête, pied de page, petites fonctions de calcul et de dessin.
   Chaque texte s'écrit _('français', 'english'). */
const RAD = Math.PI / 180;
const sin = a => Math.sin(a * RAD), cos = a => Math.cos(a * RAD), tan = a => Math.tan(a * RAD);
const asin = x => Math.asin(x) / RAD, atan = x => Math.atan(x) / RAD, atan2 = (y, x) => Math.atan2(y, x) / RAD;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), rnd = (a, b) => a + Math.random() * (b - a);
const $ = (s, p = document) => p.querySelector(s), $$ = (s, p = document) => [...p.querySelectorAll(s)];
const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } } };

const PAGE = +(document.documentElement.dataset.tp || 0);
let lang = (location.hash.match(/^#(?:tp[1-4]-)?(fr|en)$/) || [])[1] || store.get('tp-snv-langue') || 'fr';
if (lang !== 'en') lang = 'fr';

/* Espaces insécables du français, puis choix de la langue */
const typo = s => lang === 'fr' ? String(s).replace(/ ([:;?!»%])/g, '\u00a0$1').replace(/« /g, '«\u00a0') : String(s);
const _ = (fr, en) => typo(lang === 'fr' ? fr : en);
const CO = () => lang === 'fr' ? '\u00a0:' : ':';
const num = (x, d = 0) => { const s = x.toFixed(d).replace(/^-(0(\.0+)?)$/, '$1').replace('-', '−'); return lang === 'fr' ? s.replace('.', ',') : s; };
const parse = s => { const t = String(s ?? '').trim().replace(',', '.').replace('−', '-'); return /^-?\d*\.?\d+$|^-?\d+\.$/.test(t) ? parseFloat(t) : null; };

/* ---------- Équations (KaTeX, dans js/lib/katex) ----------
   \\kr rouge, \\kb bleu, \\kg vert, \\kv violet, \\ko orange : la même grandeur garde la même couleur dans le texte et dans la figure. */
const MAC = Object.fromEntries(['kr', 'kb', 'kg', 'kv', 'ko'].map(k => ['\\' + k, `\\htmlClass{${k}}{#1}`]));
const esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
/* Petit écran : on va à la ligne à chaque \\qquad, et aux marques ¦ placées avant un signe = */
const narrow = matchMedia('(max-width:559px)');
const foldTex = s => { const m = s.split('¦'); if (narrow.matches && m.length > 2) return `\\begin{aligned}${m[0]} &${m.slice(1).join('\\\\[4pt] &')}\\end{aligned}`; s = m.join(''); return narrow.matches && s.includes('\\qquad') && !s.includes('{aligned}') ? `\\begin{gathered}${s.split('\\qquad').join('\\\\[5pt]')}\\end{gathered}` : s; };
/* Une équation encore trop large est un peu réduite */
const fitEq = (root = document) => $$('.ef', root).forEach(e => { e.style.fontSize = ''; const k = e.clientWidth / e.scrollWidth; if (k < .995) e.style.fontSize = Math.max(.72, k * .975).toFixed(3) + 'em'; });
const tex = (s, big = false) => window.katex ? katex.renderToString(big ? foldTex(s) : s.replace(/¦/g, ''), { displayMode: big, throwOnError: false, trust: true, strict: false, macros: { ...MAC } }) : `<span data-tex="${esc(s)}"${big ? ' data-big' : ''}></span>`;
const texUp = () => { $$('[data-tex]').forEach(e => { e.outerHTML = tex(e.dataset.tex, 'big' in e.dataset); }); fitEq(); };
/* Nombre écrit pour KaTeX : 1{,}50 en français, 1.50 en anglais */
const tn = (x, d = 0) => num(x, d).replace(',', '{,}').replace('−', '-');
/* Texte avec des formules entre $...$ */
/* la ponctuation qui suit reste collée à la formule */
const rich = s => String(s).replace(/\$([^$]+)\$([\u00a0]?[.,;:?!)»]+)?/g, (_m, f, q) => q ? `<span class="nw">${tex(f)}${q}</span>` : tex(f));

/* ---------- Saisir un objet, au doigt ou à la souris ----------
   el : élément fixe (jamais redessiné) ; o.pick(q, doigt) : nom de l'objet sous le point ; o.move(nom, q, d) ; o.start, o.end(nom, tapé) */
function grab(el, o) {
  let on = null, far = 0; const at = e => { const r = el.getBoundingClientRect(); return [e.clientX - r.left - el.clientLeft, e.clientY - r.top - el.clientTop]; }, skip = e => e.target.closest('button,input,select,a');
  el.addEventListener('touchstart', e => { if (e.touches.length === 1 && !skip(e) && o.pick(at(e.touches[0]), true)) e.preventDefault(); }, { passive: false });
  el.addEventListener('pointerdown', e => { if (e.button || skip(e)) return; const q = at(e), n = o.pick(q, e.pointerType !== 'mouse') || (o.back && o.back(q, e.pointerType !== 'mouse')); if (!n) return; on = { n, q, id: e.pointerId }; far = 0; try { el.setPointerCapture(e.pointerId); } catch (x) { } document.body.classList.add('drag'); if (o.start) o.start(n, q); });
  el.addEventListener('pointermove', e => { const q = at(e); if (!on) { if (e.pointerType === 'mouse') { const n = skip(e) ? null : o.pick(q); el.classList.toggle('can', !!n); if (o.over) o.over(n); } return; } if (e.pointerId !== on.id) return; const d = [q[0] - on.q[0], q[1] - on.q[1]]; far += Math.hypot(...d); o.move(on.n, q, d); on.q = q; });
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(t, () => { if (!on) return; const n = on.n; on = null; document.body.classList.remove('drag'); if (o.end) o.end(n, far < 5 && t === 'pointerup'); });
}

const NAMES = () => [_('Réflexion', 'Reflection'), _('Réfraction', 'Refraction'), _('Goniomètre', 'Goniometer'), _('Suite', 'Continued')];
const link = k => k ? `tp${k}.html#tp${k}-${lang}` : `index.html#${lang}`;

function chrome() {
  document.documentElement.lang = lang;
  let h = $('.site'), f = $('.foot');
  if (!h) { h = document.createElement('header'); h.className = 'site'; document.body.prepend(h); }
  if (!f) { f = document.createElement('footer'); f.className = 'foot'; document.body.append(f); }
  h.innerHTML = `<div class="wrap"><a class="brand" href="${link(0)}"><img src="img/logo-usthb.png" width="306" height="164" alt="USTHB"><span>TP SNV L1<small>${_('Faculté de Physique', 'Faculty of Physics')}</small></span></a>
   <nav aria-label="${_('Travaux pratiques', 'Lab work')}">${NAMES().map((n, i) => `<a href="${link(i + 1)}"${PAGE === i + 1 ? ' aria-current="page"' : ''}>TP&nbsp;${i + 1}<span class="nm">&nbsp;${n}</span></a>`).join('')}</nav>
   <div class="lang" role="group" aria-label="${_('Langue', 'Language')}">${['fr', 'en'].map(l => `<button data-lang="${l}" aria-pressed="${l === lang}" aria-label="${l === 'fr' ? 'Français' : 'English'}">${l.toUpperCase()}</button>`).join('')}</div></div>`;
  f.innerHTML = `<div class="wrap"><p>${_('Support d’entraînement préparé par un enseignant de TP pour les étudiants de première année SNV.', 'Practice material prepared by a lab teacher for first-year SNV students.')}</p><p>${_('Ce n’est pas un site officiel de l’université.', 'This is not an official website of the university.')}</p><p class="by">${_('Site créé par Kiouche Amina, enseignante-chercheur à l’USTHB, le 28 décembre 2026.', 'Website created by Kiouche Amina, lecturer and researcher at USTHB, on 28 December 2026.')}</p></div>`;
}
const onLang = [];
document.addEventListener('click', e => {
  const b = e.target.closest('.lang button'); if (!b) return;
  lang = b.dataset.lang; store.set('tp-snv-langue', lang);
  try { history.replaceState(null, '', PAGE ? `#tp${PAGE}-${lang}` : '#' + lang); } catch (x) { }
  chrome(); onLang.forEach(f => f()); $(`.lang [data-lang=${lang}]`).focus();
});
store.set('tp-snv-langue', lang);

/* ---------- Dessin en SVG ---------- */
const INK = '#17386b', RED = '#b3261e', BLUE = '#1f6fc4', GREY = '#6b7790';
const r1 = x => Math.round(x * 10) / 10;
const line = (a, b, c = INK, w = 2, x = '') => `<path d="M${r1(a[0])} ${r1(a[1])}L${r1(b[0])} ${r1(b[1])}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" ${x}/>`;
const poly = (p, x = '') => `<path d="M${p.map(q => r1(q[0]) + ' ' + r1(q[1])).join('L')}Z" stroke-linejoin="round" ${x}/>`;
const DASH = 'stroke-dasharray="8 7"';
const sb = (s, i) => `${s}<tspan font-size="70%" dy=".28em">${i}</tspan>`;
/* Texte avec un contour blanc, pour rester lisible sur les traits */
const text = (p, s, c = INK, size = 20, x = 'text-anchor="middle"') => `<text x="${r1(p[0])}" y="${r1(p[1])}" font-size="${size}" font-weight="600" fill="${c}" stroke="#fff" stroke-width="5" paint-order="stroke" stroke-linejoin="round" ${x}>${s}</text>`;
const dot = (p, r, c, x = '') => `<circle cx="${r1(p[0])}" cy="${r1(p[1])}" r="${r}" fill="${c}" ${x}/>`;
const add = (p, d, k = 1) => [p[0] + d[0] * k, p[1] + d[1] * k], sub2 = (a, b) => [a[0] - b[0], a[1] - b[1]], dotp = (a, b) => a[0] * b[0] + a[1] * b[1];
const unit = v => { const l = Math.hypot(...v); return [v[0] / l, v[1] / l]; };
/* Arc de cercle entre deux directions (degrés, sens de l'écran) */
const arc = (o, r, a0, a1, c = INK, w = 2) => { const p = [o[0] + r * cos(a0), o[1] + r * sin(a0)], q = [o[0] + r * cos(a1), o[1] + r * sin(a1)]; return `<path d="M${r1(p[0])} ${r1(p[1])}A${r} ${r} 0 ${Math.abs(a1 - a0) > 180 ? 1 : 0} ${a1 > a0 ? 1 : 0} ${r1(q[0])} ${r1(q[1])}" fill="none" stroke="${c}" stroke-width="${w}"/>`; };
const pinTop = (p, c, x = '') => `<circle cx="${r1(p[0] + 3)}" cy="${r1(p[1] + 4)}" r="8" fill="#1b2a41" opacity=".22"/><circle cx="${r1(p[0])}" cy="${r1(p[1])}" r="8" fill="${c}" stroke="#fff" stroke-width="1.5" ${x}/><circle cx="${r1(p[0] - 2.5)}" cy="${r1(p[1] - 2.5)}" r="2.2" fill="#fff" opacity=".75"/>`;
const handle = (p, name, r = 26) => `<circle cx="${r1(p[0])}" cy="${r1(p[1])}" r="${r}" fill="#e07b00" fill-opacity=".16" stroke="#e07b00" stroke-width="2" stroke-dasharray="4 4" data-drag="${name}"/>`;
const eyeTop = (p, dir) => `<g transform="translate(${r1(p[0])} ${r1(p[1])}) rotate(${r1(dir)})" pointer-events="none"><path d="M17 0Q4-16-14-13Q-8 0-14 13Q4 16 17 0Z" fill="#fff" stroke="${INK}" stroke-width="2.5"/><ellipse cx="8" cy="0" rx="4" ry="6.5" fill="${INK}"/></g>`;

/* Rapporteur posé sur la feuille : centre, direction du 0, sens */
function protractor(o, r, a0, sens = 1) {
  const P = (q, a) => [o[0] + q * cos(a0 + sens * a), o[1] + q * sin(a0 + sens * a)], A = P(r, 0), B = P(r, 180); let s = `<path d="M${r1(A[0])} ${r1(A[1])}A${r} ${r} 0 0 ${sens > 0 ? 1 : 0} ${r1(B[0])} ${r1(B[1])}Z" fill="#ffd9a8" fill-opacity=".35" stroke="#9a5a2a" stroke-width="1.5"/>`, d = '';
  for (let a = 0; a <= 180; a += 2) { const l = a % 10 ? 7 : 14, p = P(r, a), q = P(r - l, a); d += `M${r1(p[0])} ${r1(p[1])}L${r1(q[0])} ${r1(q[1])}`; }
  s += `<path d="${d}" stroke="#7a4218" stroke-width="1"/>`;
  for (let a = 0; a <= 180; a += 30) { const p = P(r - 27, a); s += `<text x="${r1(p[0])}" y="${r1(p[1] + 5)}" font-size="14" fill="#7a4218" text-anchor="middle">${a}</text>`; }
  return s;
}
/* Le même rapporteur à la loupe : on lit au milieu du trait */
function angleLoupe(ang, c, sens = 1, help = false) {
  const W = 480, H = 170, pd = 34, R = pd / RAD, mid = Math.round(ang / 5) * 5, cy = 30 + R, P = (q, a) => [W / 2 + q * sin(sens * (a - mid)), cy - q * cos(a - mid)];
  let s = `<rect width="${W}" height="${H}" fill="#fff"/><circle cx="${W / 2}" cy="${cy}" r="${R}" fill="#fdeedd" stroke="#9a5a2a" stroke-width="2"/>`;
  s += line(P(R + 30, ang), P(R - H, ang), c, 9, 'opacity=".25"') + line(P(R + 30, ang), P(R - H, ang), c, 3.4);
  for (let a = mid - 8; a <= mid + 8; a++) { const k = Math.abs(a), l = k % 10 === 0 ? 46 : k % 5 === 0 ? 38 : 24; s += line(P(R, a), P(R - l, a), '#3a1f0b', k % 5 ? 1.6 : 2.8); if (k % 5 === 0) s += text(add(P(R - l - 24, a), [0, 7]), k + '°', '#3a1f0b', 24); else if (help) s += text(add(P(R - l - 16, a), [0, 6]), k, '#9a5a2a', 16); }
  return `<svg viewBox="0 10 ${W} 138" role="img" aria-label="${_('Rapporteur à la loupe', 'Magnified protractor')}">${s}</svg>`;
}
/* La règle à la loupe, v en cm */
function rulerLoupe(v, c = RED) {
  const W = 480, H = 150, u = 130, mid = Math.round(v * 2) / 2, X = x => W / 2 + (x - mid) * u; let s = `<rect width="${W}" height="${H}" fill="#fff"/><rect y="28" width="${W}" height="${H}" fill="#fdeedd"/>` + line([0, 28], [W, 28], '#9a5a2a', 2);
  s += line([X(v), 0], [X(v), H], c, 9, 'opacity=".25"') + line([X(v), 0], [X(v), H], c, 3.2);
  for (let m = Math.round(mid * 10) - 20; m <= mid * 10 + 20; m++) { const l = m % 10 === 0 ? 50 : m % 5 === 0 ? 38 : 22; s += line([X(m / 10), 28], [X(m / 10), 28 + l], '#3a1f0b', m % 5 ? 1.5 : 2.6); if (m % 10 === 0) s += text([X(m / 10), 28 + l + 26], m / 10 + ' cm', '#3a1f0b', 22); }
  return `<svg viewBox="0 8 ${W} 116" role="img" aria-label="${_('Règle à la loupe', 'Magnified ruler')}">${s}</svg>`;
}

/* Papier millimétré : 1 cm = 40 unités. o = { W, H, x0, y0 (origine en unités), X, Y (valeur -> unités), body } */
let gid = 0;
const mm = (W, H, s = 40) => { const i = 'mm' + (++gid), k = s / 5; let d = ''; for (let q = 1; q < 5; q++) d += `M${q * k} 0V${s}M0 ${q * k}H${s}`; return `<defs><pattern id="${i}" width="${s}" height="${s}" patternUnits="userSpaceOnUse"><path d="${d}" stroke="#f3cdb4" stroke-width=".7"/><path d="M0 0H${s}M0 0V${s}" stroke="#e39b70" stroke-width="1.5"/></pattern></defs><rect width="${W}" height="${H}" fill="#fff"/><rect width="${W}" height="${H}" fill="url(#${i})"/>`; };
/* Graphique : axes avec un nombre par cm. x, y = { from, per (valeur par cm), n (cm), name, d } */
function graph({ x, y, body, label }) {
  const L = 80, B = 80, W = L + x.n * 40 + 40, H = B + y.n * 40 + 40, X = v => L + (v - x.from) / x.per * 40, Y = v => H - B - (v - y.from) / y.per * 40;
  let s = mm(W, H) + line([L, H - B], [L + x.n * 40 + 20, H - B], INK, 2.4) + line([L, H - B], [L, 24], INK, 2.4);
  const every = (o) => o.skip || 1;
  for (let k = 0; k <= x.n; k += every(x)) s += line([L + k * 40, H - B], [L + k * 40, H - B + 7], INK, 2) + text([L + k * 40, H - B + 27], num(x.from + k * x.per, x.d || 0), INK, 18);
  for (let k = 0; k <= y.n; k += every(y)) s += line([L, H - B - k * 40], [L - 7, H - B - k * 40], INK, 2) + text([L - 12, H - B - k * 40 + 6], num(y.from + k * y.per, y.d || 0), INK, 18, 'text-anchor="end"');
  s += text([W - 14, H - 18], x.name, INK, 20, 'text-anchor="end"') + text([L + 14, 30], y.name, INK, 20, 'text-anchor="start"');
  return { W, H, X, Y, svg: `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}">${s}${body(X, Y, W, H)}</svg>` };
}
const plus = (p, c = RED, s = 7) => `<path d="M${r1(p[0] - s)} ${r1(p[1])}h${2 * s}M${r1(p[0])} ${r1(p[1] - s)}v${2 * s}" stroke="${c}" stroke-width="2.8"/>`;

/* ---------- Ce que voit l'œil : perspective simple ----------
   L'œil est à HE cm au-dessus de la table. Un point est donné par [distance latérale, profondeur, hauteur]. */
const VIEW = { W: 480, H: 270, yh: 104, f: 850, HE: 2, HT: 3.1 };
const proj = (lat, dep, h) => [VIEW.W / 2 + VIEW.f * lat / dep, VIEW.yh + VIEW.f * (VIEW.HE - h) / dep];
/* Épingle vue : déviation apparente en degrés, distance parcourue par la lumière */
function pinView(ang, d, c) { const lat = d * tan(ang), a = proj(lat, d, 0), b = proj(lat, d, VIEW.HT), w = VIEW.f * .09 / d, r = VIEW.f * .2 / d; return `<path d="M${r1(a[0])} ${r1(a[1])}L${r1(b[0])} ${r1(b[1])}" stroke="${c}" stroke-width="${r1(w)}"/><circle cx="${r1(b[0])}" cy="${r1(b[1])}" r="${r1(r)}" fill="${c}"/><circle cx="${r1(b[0] - r * .3)}" cy="${r1(b[1] - r * .3)}" r="${r1(r * .28)}" fill="#fff" opacity=".8"/>`; }
const viewBox = (s, label) => `<svg viewBox="0 0 ${VIEW.W} ${VIEW.H}" role="img" aria-label="${label}"><rect width="${VIEW.W}" height="${VIEW.H}" fill="#d9e0e8"/><rect y="${VIEW.yh}" width="${VIEW.W}" height="${VIEW.H}" fill="#f4efe6"/>${s}</svg>`;
/* Points et segments de la table vus par l'œil : E = œil, F = direction du regard */
const seen = (E, F) => p => { const v = sub2(p, E); return [-v[0] * F[1] + v[1] * F[0], dotp(v, F)]; };
function groundLine(see, a, b, h0 = 0, h1 = h0) { let p = see(a), q = see(b); if (p[1] < 1.5 && q[1] < 1.5) return null; const cut = (u, w) => { const k = (1.5 - u[1]) / (w[1] - u[1]); return [u[0] + (w[0] - u[0]) * k, 1.5]; }; if (p[1] < 1.5) p = cut(p, q); if (q[1] < 1.5) q = cut(q, p); return [proj(...p, h0), proj(...q, h1)]; }
/* Rapporteur gradué de part et d'autre de la normale (0 sur la normale, de −90 à 90) */
function protN(o, r, dir) {
  const P = (q, a) => [o[0] + q * cos(dir + a), o[1] + q * sin(dir + a)], A = P(r, -90), B = P(r, 90); let d = '', s = `<path d="M${r1(A[0])} ${r1(A[1])}A${r} ${r} 0 0 1 ${r1(B[0])} ${r1(B[1])}Z" fill="#ffd9a8" fill-opacity=".35" stroke="#9a5a2a" stroke-width="1.5"/>`;
  for (let a = -90; a <= 90; a += 2) { const l = a % 10 ? 6 : 13, p = P(r, a), q = P(r - l, a); d += `M${r1(p[0])} ${r1(p[1])}L${r1(q[0])} ${r1(q[1])}`; }
  s += `<path d="${d}" stroke="#7a4218" stroke-width="1"/>`;
  for (let a = -60; a <= 60; a += 30) { const p = P(r - 25, a); s += `<text x="${r1(p[0])}" y="${r1(p[1] + 5)}" font-size="15" fill="#7a4218" text-anchor="middle">${Math.abs(a)}</text>`; }
  return s;
}

/* P4 Light: first look. Seven teaching scenes, then a light-sprint finale.
   1 Night campsite · 2 How we see · 3 Three cards · 4 Shadow test bench · 5 Predict, then test · 6 Shadow lab · 7 Mystery shadow
   Same system as the P3 first looks. Activity state is in memory; scored answers go through PSLE.Q. */
(function () {
  'use strict';
  var P = window.PSLE, $ = P.$, $$ = P.$$, esc = P.esc;
  var PAGE = 'P4-light-first-look';
  /* light, clean look: show this page in the lab palette (the saved palette choice is not changed) */
  document.documentElement.setAttribute('data-theme', 'lab');

  function qById(id) { return (P.data.questions || []).filter(function (q) { return q.id === PAGE + '.' + id; })[0]; }
  function qset(host, ids) {
    var list = ids.map(qById).filter(Boolean);
    if (list.length) P.Q.set($(host), list, { brief: true });
  }

  /* ---------- drawing helpers ---------- */
  function n(v) { return Math.round(v * 10) / 10; }
  function E(cx, cy, rx, ry, f, x) { return '<ellipse cx="' + n(cx) + '" cy="' + n(cy) + '" rx="' + n(rx) + '" ry="' + n(ry) + '" fill="' + f + '"' + (x || '') + '/>'; }
  function C(cx, cy, r, f, x) { return '<circle cx="' + n(cx) + '" cy="' + n(cy) + '" r="' + n(r) + '" fill="' + f + '"' + (x || '') + '/>'; }
  function R(x0, y0, w, h, f, rx, x) { return '<rect x="' + n(x0) + '" y="' + n(y0) + '" width="' + n(w) + '" height="' + n(h) + '" rx="' + (rx || 0) + '" fill="' + f + '"' + (x || '') + '/>'; }
  function Pa(d, f, x) { return '<path d="' + d + '" fill="' + f + '"' + (x || '') + '/>'; }
  function St(d, s, w, x) { return '<path d="' + d + '" fill="none" stroke="' + s + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"' + (x || '') + '/>'; }
  function G(x, y, k, inner, rot) { return '<g transform="translate(' + n(x) + ' ' + n(y) + ')' + (k && k !== 1 ? ' scale(' + k + ')' : '') + (rot ? ' rotate(' + n(rot) + ')' : '') + '">' + inner + '</g>'; }
  function grid(w, h) {
    return '<defs><pattern id="g' + w + 'x' + h + '" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" class="gridln"/></pattern></defs>' +
      '<rect width="' + w + '" height="' + h + '" fill="url(#g' + w + 'x' + h + ')" class="gridbg"/>';
  }
  function tag(x, y, s, anchor) { return '<text class="tagtxt" x="' + n(x) + '" y="' + n(y) + '"' + (anchor ? ' text-anchor="' + anchor + '"' : '') + '>' + s + '</text>'; }
  function pill(x, y, w, s, kind) {
    return '<g class="vpill ' + (kind || '') + '"><rect x="' + n(x - w / 2) + '" y="' + n(y - 13) + '" width="' + w + '" height="26" rx="13"/><text x="' + n(x) + '" y="' + n(y + 4.5) + '" text-anchor="middle">' + s + '</text></g>';
  }
  function lerp(a, b, p) { return a + (b - a) * p; }
  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function seg(p, a, b) { return clamp01((p - a) / (b - a)); }
  function ease(p) { return p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; }

  /* one animation loop shared by the scenes; only one runs at a time */
  var raf = 0;
  function stopAnim() { cancelAnimationFrame(raf); raf = 0; }
  function runAnim(dur, frame, done) {
    stopAnim();
    if (P.reduced) dur = Math.min(dur, 250);
    var t0 = null;
    function f(ts) {
      if (t0 == null) t0 = ts;
      var p = Math.min(1, (ts - t0) / dur);
      frame(p);
      if (p < 1) raf = requestAnimationFrame(f); else { raf = 0; if (done) done(); }
    }
    raf = requestAnimationFrame(f);
  }

  /* ---------- shared drawings ---------- */
  function T(x, y, s, cls, anchor) { return '<text class="' + (cls || 'vt') + '" x="' + n(x) + '" y="' + n(y) + '" text-anchor="' + (anchor || 'middle') + '">' + s + '</text>'; }
  function press(sel, attr, val) { $$(sel).forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute(attr) === String(val))); }); }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function tasks(host, list) {
    $(host).innerHTML = list.map(function (t, i) { return '<li class="' + (t[1] ? 'done' : '') + '"><span class="tk">' + (t[1] ? '✓' : i + 1) + '</span><span class="do">' + t[0] + '</span></li>'; }).join('');
  }
  function tabs(host, list, sel) {
    $(host).innerHTML = list.map(function (t) { return '<button type="button" class="lab-tab' + (t[0] === sel ? ' cur' : '') + '" data-tab="' + t[0] + '" aria-pressed="' + (t[0] === sel) + '">' + t[1] + (t[2] ? ' <span class="tick">✓</span>' : '') + '</button>'; }).join('');
  }
  /* tree and cat: same drawings as the P3 Living Things park */
  function tree(x, base) {
    var C = [[0, -150, 44], [-36, -124, 33], [36, -124, 33], [-20, -178, 29], [22, -176, 29]], s = '';
    s += '<path class="f-trunk ol" d="M' + (x - 11) + ' ' + base + ' L' + (x - 8) + ' ' + (base - 80) + ' Q' + (x - 22) + ' ' + (base - 98) + ' ' + (x - 34) + ' ' + (base - 108) +
      ' L' + (x - 28) + ' ' + (base - 114) + ' Q' + (x - 14) + ' ' + (base - 102) + ' ' + (x - 5) + ' ' + (base - 94) + ' L' + (x - 4) + ' ' + (base - 130) + ' L' + (x + 5) + ' ' + (base - 130) +
      ' L' + (x + 6) + ' ' + (base - 92) + ' Q' + (x + 18) + ' ' + (base - 104) + ' ' + (x + 30) + ' ' + (base - 112) + ' L' + (x + 35) + ' ' + (base - 106) + ' Q' + (x + 20) + ' ' + (base - 96) + ' ' + (x + 10) + ' ' + (base - 78) + ' L' + (x + 13) + ' ' + base + 'Z"/>';
    C.forEach(function (c) { s += '<circle class="f-canopy canopy-o" cx="' + (x + c[0]) + '" cy="' + (base + c[1]) + '" r="' + c[2] + '"/>'; });
    C.forEach(function (c) { s += '<circle class="f-canopy" cx="' + (x + c[0]) + '" cy="' + (base + c[1]) + '" r="' + c[2] + '"/>'; });
    C.forEach(function (c) { s += '<circle class="f-canopyhl" cx="' + (x + c[0] - c[2] * .35) + '" cy="' + (base + c[1] - c[2] * .35) + '" r="' + n(c[2] * .38) + '"/>'; });
    s += '<path class="f-canopydk" d="M' + (x - 40) + ' ' + (base - 112) + ' q40 22 80 0 q-40 12 -80 0Z"/>';
    return s;
  }  function cat(x, y, k, o) {
    o = o || {};
    var F = o.toy ? 'f-toy' : 'f-fur', s = '';
    if (o.toy) s += '<path class="toytail" d="M28 -4 L44 -22"/>';
    else s += '<path class="tail-o" d="M28 -2 C46 -4 52 -26 42 -38"/><path class="tail-i" d="M28 -2 C46 -4 52 -26 42 -38"/>';
    [-24, -12, 10, 20].forEach(function (lx, i) {
      s += '<rect class="' + F + (i % 2 ? '' : ' dk') + ' ol" x="' + lx + '" y="4" width="9" height="' + (o.toy ? 16 : 21) + '" rx="4"/>';
      if (!o.toy) s += '<ellipse class="' + F + ' ol" cx="' + (lx + 4.5) + '" cy="25" rx="6" ry="3"/>';
    });
    if (o.toy) s += '<circle class="f-wheel ol" cx="-16" cy="24" r="6"/><circle class="f-wheel ol" cx="16" cy="24" r="6"/><circle class="f-hub" cx="-16" cy="24" r="2"/><circle class="f-hub" cx="16" cy="24" r="2"/>';
    var fat = o.fat || 0;
    s += '<g' + (fat ? ' transform="translate(2 0) scale(' + (1 + .22 * fat).toFixed(3) + ' ' + (1 + .2 * fat).toFixed(3) + ') translate(-2 0)"' : '') + '>';
    s += '<path class="' + F + ' ol' + (o.breathe ? ' breathe' : '') + '" d="M-30 -2 C-30 -16 -12 -20 6 -19 C24 -18 34 -11 34 1 C34 13 22 17 4 17 C-14 17 -30 13 -30 -2Z"/>';
    s += '<path class="f-belly" d="M-22 9 C-8 15 12 15 24 8 C14 14 -10 15 -22 9Z"/>';
    if (o.toy) s += '<path class="seam" d="M-28 0 C-10 3 14 3 32 0"/><g class="key"><line x1="4" y1="-19" x2="4" y2="-30"/><ellipse cx="-3" cy="-34" rx="6" ry="4"/><ellipse cx="11" cy="-34" rx="6" ry="4"/></g>';
    else s += '<path class="stripe" d="M-6 -18 q3 6 0 11 M5 -19 q3 7 0 12 M16 -17 q3 6 0 11"/>';
    s += '</g>';
    var h = '<path class="' + F + ' ol" d="M-49 -27 L-51 -45 L-39 -34Z M-33 -34 L-21 -45 L-23 -27Z"/>' +
      (o.toy ? '' : '<path class="f-pink" d="M-47 -30 L-48 -40 L-42 -34Z M-30 -34 L-24 -40 L-25 -31Z"/>') +
      '<circle class="' + F + ' ol" cx="-36" cy="-21" r="15"/>';
    if (o.toy) h += '<circle class="f-button" cx="-42" cy="-23" r="3"/><circle class="f-button" cx="-30" cy="-23" r="3"/><path class="stitch" d="M-41 -12 h10"/>';
    else h += '<ellipse class="f-eye ol thin" cx="-42" cy="-23" rx="3.3" ry="4"/><ellipse class="f-eye ol thin" cx="-30" cy="-23" rx="3.3" ry="4"/>' +
      '<ellipse class="f-pupil" cx="-42" cy="-23" rx="1.2" ry="3"/><ellipse class="f-pupil" cx="-30" cy="-23" rx="1.2" ry="3"/>' +
      '<path class="f-pink ol thin" d="M-38.5 -16 h5 l-2.5 3Z"/><path class="mouth" d="M-36 -13 q-2 3 -5 2 M-36 -13 q2 3 5 2"/>' +
      '<path class="whisk" d="M-45 -15 l-14 -2 M-45 -13 l-13 3 M-27 -15 l12 -3"/>';
    var tv = typeof o.turn === 'number' ? o.turn : (o.turn ? 1 : 0);
    s += tv ? '<g transform="rotate(' + (-22 * tv).toFixed(1) + ' -36 -21) translate(0 ' + (-4 * tv).toFixed(1) + ')">' + h + '</g>' : h;
    return G(x, y, k, s);
  }
  function poly(pts, f, x) { return Pa('M' + pts.map(function (p) { return n(p[0]) + ' ' + n(p[1]); }).join(' L') + 'Z', f, x); }
  function arrow(x1, y1, x2, y2, col) {
    var a = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
    return St('M' + n(x1) + ' ' + n(y1) + ' L' + n(x2) + ' ' + n(y2), col, 4) + '<g transform="translate(' + n((x1 + x2) / 2) + ' ' + n((y1 + y2) / 2) + ') rotate(' + n(a) + ')">' + Pa('M-9 -9 L11 0 L-9 9Z', col) + '</g>';
  }
  /* torch with its bulb end at (x, y), pointing right */
  function torch(x, y, on) {
    return R(x - 58, y - 9, 40, 18, '#334155', 4) + R(x - 46, y - 13, 14, 5, '#E11D48', 2) + Pa('M' + (x - 20) + ' ' + (y - 9) + ' L' + (x - 4) + ' ' + (y - 17) + ' V' + (y + 17) + ' L' + (x - 20) + ' ' + (y + 9) + 'Z', '#64748B') +
      R(x - 5, y - 17, 6, 34, on === false ? '#94A3B8' : '#FDE047', 2);
  }
  function flame(x, y, k) { return G(x, y, k || 1, Pa('M0 -44 C18 -22 20 -10 14 2 C8 12 -8 12 -14 2 C-20 -10 -8 -20 0 -44Z', '#F97316') + Pa('M0 -24 C9 -12 10 -4 7 2 C3 8 -3 8 -7 2 C-10 -4 -4 -12 0 -24Z', '#FDE047')); }
  function candle(x, y) { return R(x - 11, y, 22, 74, '#F8FAFC', 3, ' stroke="#CBD5E1" stroke-width="2"') + St('M' + x + ' ' + y + ' v-6', '#334155', 2.5) + flame(x, y - 10, .8); }
  /* head looking left; the eye is at (x - 22, y - 2) */
  function head(x, y) {
    return R(x - 14, y + 26, 28, 26, '#E5AE86') + Pa('M' + (x - 46) + ' ' + (y + 96) + ' C' + (x - 44) + ' ' + (y + 52) + ' ' + (x + 44) + ' ' + (y + 52) + ' ' + (x + 46) + ' ' + (y + 96) + 'Z', '#0D9488') +
      E(x, y, 34, 38, '#F2C4A0') + Pa('M' + (x - 33) + ' ' + (y + 2) + ' l-9 11 l11 3Z', '#F2C4A0') +
      Pa('M' + (x - 30) + ' ' + (y - 17) + ' C' + (x - 28) + ' ' + (y - 52) + ' ' + (x + 42) + ' ' + (y - 52) + ' ' + (x + 37) + ' ' + (y + 8) + ' C' + (x + 32) + ' ' + (y + 26) + ' ' + (x + 20) + ' ' + (y + 22) + ' ' + (x + 20) + ' ' + (y - 4) + ' C' + (x + 4) + ' ' + (y - 8) + ' ' + (x - 12) + ' ' + (y - 12) + ' ' + (x - 30) + ' ' + (y - 17) + 'Z', '#334155') +
      E(x + 17, y + 6, 6, 9, '#E5AE86') + E(x - 21, y - 2, 6, 7, '#FFFFFF') + C(x - 23, y - 2, 3.6, '#0F172A') + St('M' + (x - 27) + ' ' + (y + 21) + ' q7 4 13 0', '#B45309', 2.5);
  }
  function boy(x, base) {
    return R(x - 11, base - 32, 9, 32, '#334155', 3) + R(x + 2, base - 32, 9, 32, '#334155', 3) + R(x - 15, base - 62, 30, 34, '#0D9488', 8) +
      St('M' + (x - 15) + ' ' + (base - 54) + ' l-6 20 M' + (x + 15) + ' ' + (base - 54) + ' l6 20', '#F2C4A0', 6) + C(x, base - 75, 14, '#F2C4A0') + Pa('M' + (x - 14) + ' ' + (base - 76) + ' a14 14 0 0 1 28 0 q-14 -8 -28 0Z', '#334155');
  }
  function beach(x, y, r) { return C(x, y, r, '#F43F5E') + (r > 5 ? E(x - r * .35, y - r * .4, r * .25, r * .18, '#FFFFFF', ' fill-opacity=".7"') : ''); }

  /* Side view with a point of light: the straight edges of the light past the object set the size of the shadow.
     o = {tx, y, bx, r, sx, half, obj(x,y,r), dark, dot} ; returns the drawing and the half height of the shadow */
  var LIT = '#FEF9C3', DARK = '#475569';
  function shadowHalf(o) { return o.r * (o.sx - o.tx) / (o.bx - o.tx); }
  function optics(o) {
    var H = shadowHalf(o), hf = o.half || 84, bh = Math.min(hf, (o.spread || .318) * (o.sx - o.tx)), s = '';
    s += poly([[o.tx, o.y], [o.sx, o.y - bh], [o.sx, o.y + bh]], '#FEF08A', ' fill-opacity=".75"');
    s += poly([[o.bx, o.y - o.r], [o.sx, o.y - H], [o.sx, o.y + H], [o.bx, o.y + o.r]], o.dark || DARK, ' fill-opacity="' + (o.fade == null ? .55 : o.fade) + '"');
    if (!o.plain) s += St('M' + o.tx + ' ' + o.y + ' L' + n(o.sx) + ' ' + n(o.y - H) + ' M' + o.tx + ' ' + o.y + ' L' + n(o.sx) + ' ' + n(o.y + H), '#D97706', 1.8, ' stroke-dasharray="6 5"');
    s += R(o.sx, o.y - hf - 6, 8, hf * 2 + 12, '#94A3B8', 2) + R(o.sx, o.y - H, 8, H * 2, o.shade || '#1E293B');
    s += torch(o.tx, o.y) + o.obj(o.bx, o.y, o.r);
    return s;
  }
  function front(x, y, w, h, inner) { return R(x, y, w, h, LIT, 8, ' stroke="#94A3B8" stroke-width="3"') + inner + tag(x + w / 2, y - 8, 'SHADOW ON SCREEN', 'middle'); }

  var ART = {
    sun: C(60, 45, 20, '#FACC15') + St('M60 8 v10 M60 72 v10 M23 45 h10 M87 45 h10 M34 19 l7 7 M79 64 l7 7 M86 19 l-7 7 M41 64 l-7 7', '#F59E0B', 5),
    star: Pa('M60 8 L70 34 L98 35 L76 52 L84 79 L60 63 L36 79 L44 52 L22 35 L50 34Z', '#FACC15'),
    candle: G(60, 42, .55, R(-14, 0, 28, 74, '#FFFFFF', 3, ' stroke="#CBD5E1" stroke-width="3"') + flame(0, -8, 1)),
    torch: G(66, 45, 1, torch(0, 0) + poly([[2, -14], [44, -30], [44, 30], [2, 14]], '#FEF08A')),
    fly: E(60, 48, 9, 18, '#334155') + C(60, 66, 13, '#FDE047') + E(46, 42, 14, 7, '#CBD5E1') + E(74, 42, 14, 7, '#CBD5E1') + C(60, 28, 7, '#1E293B'),
    moon: C(60, 45, 32, '#E2E8F0') + C(48, 36, 7, '#CBD5E1') + C(70, 54, 9, '#CBD5E1') + C(68, 28, 4, '#CBD5E1'),
    mirror: E(60, 38, 25, 31, '#92400E') + E(60, 38, 19, 25, '#BAE6FD') + St('M52 34 l12 -14 M56 46 l14 -17', '#FFFFFF', 4) + R(56, 68, 8, 18, '#92400E', 2),
    spoon: E(60, 26, 15, 21, '#94A3B8') + E(56, 21, 5, 9, '#E2E8F0') + R(57, 44, 6, 42, '#94A3B8', 3),
    book: R(28, 20, 64, 54, '#2563EB', 4) + R(36, 20, 5, 54, '#1D4ED8') + R(50, 32, 32, 10, '#E2E8F0', 2),
    cat: cat(66, 50, .85, {}),
    wood: Pa('M30 36 L48 22 H98 L80 36Z', '#E2A76A') + R(30, 36, 50, 40, '#C2691B') + Pa('M80 36 L98 22 V62 L80 76Z', '#9A4F12'),
    tracing: R(30, 12, 60, 68, '#F1F5F9', 2, ' stroke="#94A3B8" stroke-width="2.5"') + St('M40 28 h40 M40 40 h40 M40 52 h26', '#CBD5E1', 3),
    frosted: R(24, 14, 72, 62, '#CFE5EE', 5, ' stroke="#64748B" stroke-width="3"') + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(function (i) { return C(36 + (i % 4) * 16, 28 + Math.floor(i / 4) * 17, 3, '#FFFFFF'); }).join(''),
    clearp: R(30, 12, 60, 68, '#E0F2FE', 4, ' stroke="#38BDF8" stroke-width="2.5"') + St('M42 38 l18 -16 M46 56 l30 -28', '#FFFFFF', 5),
    glass: Pa('M38 12 H82 L77 82 H43Z', '#E0F2FE', ' stroke="#38BDF8" stroke-width="2.5"') + St('M50 24 l3 40', '#FFFFFF', 5),
    ball: C(60, 45, 32, '#F43F5E') + E(49, 32, 8, 6, '#FFFFFF', ' fill-opacity=".7"'),
    tin: R(36, 20, 48, 52, '#94A3B8') + E(60, 72, 24, 8, '#64748B') + R(36, 34, 48, 24, '#E11D48') + E(60, 20, 24, 8, '#CBD5E1'),
    plate: E(60, 48, 46, 22, '#F8FAFC', ' stroke="#94A3B8" stroke-width="2.5"') + E(60, 48, 28, 12, '#DBEAFE'),
    cone: Pa('M34 26 L60 86 L86 26Z', '#F59E0B') + St('M44 48 L66 28 M52 66 L80 40 M76 48 L54 28', '#B45309', 2) + E(60, 26, 26, 9, '#B45309'),
    toBig: G(26, 45, .5, torch(0, 0)) + poly([[27, 45], [104, 16], [104, 74]], '#FEF08A') + C(46, 45, 7, '#F43F5E') + R(104, 12, 5, 66, '#94A3B8') + St('M74 45 H58 M64 39 L58 45 L64 51', '#0F172A', 3.5),
    toSmall: G(26, 45, .5, torch(0, 0)) + poly([[27, 45], [104, 16], [104, 74]], '#FEF08A') + C(84, 45, 7, '#F43F5E') + R(104, 12, 5, 66, '#94A3B8') + St('M52 45 H70 M64 39 L70 45 L64 51', '#0F172A', 3.5),
    scrFar: G(26, 45, .5, torch(0, 0)) + poly([[27, 45], [104, 16], [104, 74]], '#FEF08A') + C(48, 45, 7, '#F43F5E') + R(104, 12, 5, 66, '#94A3B8') + St('M76 45 H98 M91 39 L98 45 L91 51', '#0F172A', 3.5),
    scrNear: G(26, 45, .5, torch(0, 0)) + poly([[27, 45], [76, 26], [76, 64]], '#FEF08A') + C(48, 45, 7, '#F43F5E') + R(76, 12, 5, 66, '#94A3B8') + St('M112 45 H90 M97 39 L90 45 L97 51', '#0F172A', 3.5),
    bigBall: C(38, 60, 12, '#FDA4AF') + St('M52 48 L62 40', '#0F172A', 3) + C(84, 42, 28, '#F43F5E'),
    smallBall: C(38, 42, 28, '#FDA4AF') + St('M66 54 L76 60', '#0F172A', 3) + C(92, 64, 11, '#F43F5E')
  };
  function art(id, cls) { return '<svg class="' + (cls || 'sp-art') + '" viewBox="0 0 120 90" aria-hidden="true">' + ART[id] + '</svg>'; }


  /* =================================================================
     Scene navigation
     ================================================================= */
  var scenes = $$('.scene'), NS = scenes.length - 1, cur = 0, openers = {}, leave = {};
  function paintNav() {
    $('#sceneNav').innerHTML = scenes.map(function (s, i) {
      var label = i < NS ? String(i + 1) : 'Finale';
      return '<button type="button" class="scene-pill' + (i === cur ? ' cur' : '') + (i === NS ? ' wide' : '') + '" data-scene="' + i + '"' +
        (i === cur ? ' aria-current="step"' : '') + ' aria-label="' + (i < NS ? 'Scene ' + (i + 1) + ': ' : '') + esc(s.getAttribute('data-title')) + '">' + label + '</button>';
    }).join('');
    $('#sceneCount').textContent = cur < NS ? 'Scene ' + (cur + 1) + ' of ' + NS : 'Finale';
    $('#prevScene').disabled = cur === 0;
    $('#nextScene').disabled = cur === scenes.length - 1;
    $('#nextScene').textContent = cur === NS - 1 ? 'Finale →' : 'Next →';
  }
  function go(i, scroll) {
    var prev = scenes[cur] && scenes[cur].id, nxt = Math.max(0, Math.min(scenes.length - 1, i));
    if (prev && nxt !== cur) { stopAnim(); if (leave[prev]) leave[prev](); }
    cur = nxt;
    scenes.forEach(function (s, k) { s.hidden = k !== cur; });
    paintNav();
    var id = scenes[cur].id;
    if (openers[id]) openers[id]();
    try { if (history.replaceState) history.replaceState(null, '', '#' + id); } catch (e) { /* file:// in some browsers */ }
    if (scroll) { var nav = $('#sceneNav'); if (nav && nav.scrollIntoView) nav.scrollIntoView({ behavior: P.reduced ? 'auto' : 'smooth', block: 'start' }); }
  }
  $('#sceneNav').addEventListener('click', function (e) { var b = e.target.closest('[data-scene]'); if (b) go(+b.getAttribute('data-scene'), false); });
  $('#prevScene').addEventListener('click', function () { go(cur - 1, true); });
  $('#nextScene').addEventListener('click', function () { go(cur + 1, true); });
  function fromHash() {
    var h = (location.hash || '').slice(1), i = scenes.map(function (s) { return s.id; }).indexOf(h);
    return i >= 0 ? i : 0;
  }
  window.addEventListener('hashchange', function () { var i = fromHash(); if (i !== cur) go(i, false); });

  /* =================================================================
     Scene 1 · Night campsite
     ================================================================= */
  function glow(x, y, r, col) { return C(x, y, r, col, ' fill-opacity=".10"') + C(x, y, r * .68, col, ' fill-opacity=".14"') + C(x, y, r * .4, col, ' fill-opacity=".2"'); }
  function starAt(x, y, r) { return Pa('M' + x + ' ' + (y - r) + ' L' + n(x + r * .28) + ' ' + n(y - r * .28) + ' L' + (x + r) + ' ' + y + ' L' + n(x + r * .28) + ' ' + n(y + r * .28) + ' L' + x + ' ' + (y + r) + ' L' + n(x - r * .28) + ' ' + n(y + r * .28) + ' L' + (x - r) + ' ' + y + ' L' + n(x - r * .28) + ' ' + n(y - r * .28) + 'Z', '#FEF9C3'); }
  function firefly(x, y) { return glow(x, y, 20, '#FDE047') + E(x - 5, y - 5, 5, 2.6, '#CBD5E1') + E(x + 1, y - 6, 5, 2.6, '#CBD5E1') + E(x - 3, y, 7, 3.4, '#0F172A') + C(x + 5, y + 1, 4.2, '#FDE047'); }
  var CAMP = [
    { id: 'star', name: 'stars', src: true, draw: starAt(262, 52, 13) + starAt(300, 82, 9) + starAt(338, 40, 11) + starAt(226, 92, 7) + starAt(374, 78, 7), hit: [210, 20, 180, 88], lx: 300, ly: 118,
      yes: 'Stars give off their own light.' },
    { id: 'moon', name: 'Moon', src: false, draw: glow(540, 74, 66, '#E2E8F0') + C(540, 74, 36, '#F1F5F9') + C(527, 62, 8, '#CBD5E1') + C(552, 84, 10, '#CBD5E1') + C(550, 56, 5, '#CBD5E1'), hit: [494, 28, 92, 92], lx: 540, ly: 130,
      yes: 'The Moon gives off no light. It reflects light from the Sun.' },
    { id: 'tree', name: 'tree', src: false, draw: tree(82, 286), hit: [16, 88, 134, 200], lx: 82, ly: 300,
      yes: 'The tree gives off no light. It reflects light from the fire and the Moon.' },
    { id: 'fly', name: 'fireflies', src: true, draw: firefly(186, 168) + firefly(216, 206) + firefly(172, 222), hit: [150, 142, 92, 104], lx: 196, ly: 258,
      yes: 'Fireflies give off their own light.' },
    { id: 'tent', name: 'tent', src: false, draw: Pa('M362 270 L444 154 L540 270Z', '#F97316') + Pa('M444 154 L540 270 H566 L470 160Z', '#C2410C') + Pa('M416 270 L446 192 L474 270Z', '#7C2D12') + St('M444 154 l14 -10', '#92400E', 4), hit: [358, 142, 212, 132], lx: 520, ly: 178,
      yes: 'The tent gives off no light. It reflects light from the fire.' },
    { id: 'cat', name: 'cat', src: false, draw: cat(236, 306, 1.05, {}), hit: [178, 254, 108, 82], lx: 232, ly: 350,
      yes: 'The cat gives off no light. It reflects light from the fire.' },
    { id: 'fire', name: 'campfire', src: true, draw: glow(338, 300, 74, '#FB923C') + flame(338, 304, 1.25) + flame(322, 312, .75) + flame(356, 312, .75) + G(338, 322, 1, '<g transform="rotate(10)">' + R(-34, -5, 68, 11, '#92400E', 5) + '</g><g transform="rotate(-10)">' + R(-34, -5, 68, 11, '#B45309', 5) + '</g>'), hit: [296, 242, 86, 94], lx: 338, ly: 350,
      yes: 'The fire gives off its own light.' },
    { id: 'torch', name: 'torch (on)', src: true, draw: poly([[520, 314], [630, 284], [630, 344]], '#FEF08A', ' fill-opacity=".55"') + torch(520, 314), hit: [454, 288, 130, 52], lx: 494, ly: 289,
      yes: 'A torch that is switched on gives off its own light.' }
  ];
  var campSel = null, campAns = {}, campMiss = {};
  function campObj(id) { return CAMP.filter(function (o) { return o.id === id; })[0]; }
  function drawCamp() {
    var s = R(0, 0, 640, 360, '#1E293B') + Pa('M0 214 C90 168 190 176 280 206 C360 166 480 160 640 206 V270 H0Z', '#334155') +
      Pa('M0 252 C140 242 280 254 420 246 C520 241 590 248 640 245 V360 H0Z', '#166534') + Pa('M280 360 C296 336 390 330 420 360Z', '#15803D');
    CAMP.forEach(function (o) {
      var h = o.hit, d = campAns[o.id];
      s += '<g class="obj' + (campSel === o.id ? ' sel' : '') + '" data-o="' + o.id + '" tabindex="0" role="button" aria-label="' + o.name + (d ? (o.src ? ', source of light' : ', not a source') : '') + '">' + o.draw +
        '<rect class="hit" x="' + h[0] + '" y="' + h[1] + '" width="' + h[2] + '" height="' + h[3] + '" rx="10"/>' + (d ? pill(o.lx, o.ly - 6, o.src ? 68 : 80, o.src ? '✓ source' : 'reflects', o.src ? 'ok' : '') : '') + '</g>';
    });
    $('#campSvg').innerHTML = s;
    $('#campChips').innerHTML = CAMP.map(function (o) { return '<button type="button" class="chip-btn" data-o="' + o.id + '" aria-pressed="' + (campSel === o.id) + '">' + (campAns[o.id] ? '✓ ' : '') + o.name + '</button>'; }).join('');
    var k = Object.keys(campAns).length;
    $('#campMsg').innerHTML = k === CAMP.length ? '<b>All 8 done.</b> Four sources of light: stars, fireflies, campfire, torch. We see the other four because they reflect light.' : k + ' of 8 done.';
  }
  function paintCampPanel(wrong) {
    var o = campObj(campSel), d = campAns[o.id];
    $('#campPanel').innerHTML = '<p><b>' + cap(o.name) + '.</b> ' + (d ? '' : (o.id === 'star' || o.id === 'fly' ? 'Do they' : 'Does it') + ' give off light?') + '</p>' +
      (d ? '<p class="fbline ok">✓ ' + o.yes + '</p>' : '<div class="ctl"><button type="button" class="btn primary" data-a="1">Source of light</button><button type="button" class="btn primary" data-a="0">Only reflects light</button></div>' + (wrong ? '<p class="fbline no">✗ Look again. Would it still give off light if every other light was gone?</p>' : ''));
  }
  function pickCamp(id) { campSel = id; paintCampPanel(); drawCamp(); }
  $('#campSvg').addEventListener('click', function (e) { var g = e.target.closest('.obj'); if (g) pickCamp(g.getAttribute('data-o')); });
  $('#campSvg').addEventListener('keydown', function (e) { var g = e.target.closest('.obj'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pickCamp(g.getAttribute('data-o')); } });
  $('#campChips').addEventListener('click', function (e) { var b = e.target.closest('[data-o]'); if (b) pickCamp(b.getAttribute('data-o')); });
  $('#campPanel').addEventListener('click', function (e) {
    var b = e.target.closest('[data-a]'); if (!b || !campSel) return;
    var ok = (b.getAttribute('data-a') === '1') === campObj(campSel).src;
    if (ok) campAns[campSel] = 1;
    paintCampPanel(!ok); drawCamp();
  });
  drawCamp();
  qset('#qs1', ['q1', 'q2']);

  /* =================================================================
     Scene 2 · How we see
     ================================================================= */
  var see = { on: true, at: 'ball', fold: false, done: {} };
  function drawSee(p) {
    var on = see.on, s = R(0, 0, 400, 270, on ? '#FEF9C3' : '#0F172A') + R(0, 232, 400, 38, on ? '#E2E8F0' : '#0B1220');
    var room = St('M84 0 V34', '#475569', 3) + Pa('M56 62 L70 34 H98 L112 62Z', '#0D9488') + C(84, 66, 11, on ? '#FDE047' : '#94A3B8') +
      R(120, 192, 124, 9, '#B45309', 2) + R(132, 201, 9, 40, '#92400E') + R(223, 201, 9, 40, '#92400E') + beach(182, 170, 22) + head(338, 126) + (see.fold ? R(304, 114, 68, 20, '#7C3AED', 4) : '');
    s += on ? room : '<g opacity=".16">' + room + '</g>' + T(182, 128, 'completely dark', 'vt on');
    if (on) {
      s += glow(84, 66, 46, '#FACC15');
      var A = [84, 70], B = [182, 150], Z = [see.fold ? 303 : 313, 124];
      if (see.at === 'ball') {
        var a = seg(p, 0, .5), b = seg(p, .5, 1);
        if (a > 0) s += arrow(A[0], A[1], lerp(A[0], B[0], a), lerp(A[1], B[1], a), '#D97706');
        if (b > 0) s += arrow(B[0], B[1], lerp(B[0], Z[0], b), lerp(B[1], Z[1], b), '#D97706');
      } else if (p > 0) s += arrow(A[0], A[1], lerp(A[0], Z[0], p), lerp(A[1], Z[1], p), '#D97706');
      if (see.fold && p === 1) s += T(258, 88, '✗ blocked', 'vt b');
    }
    s += T(84, 22, '', 'vt');
    $('#seeSvg').innerHTML = s;
  }
  function seeEnd() {
    drawSee(1);
    var m;
    if (!see.on) { m = '<b>He sees nothing.</b> There is no source of light, so no light enters his eyes.'; see.done.dark = 1; }
    else if (see.fold) { m = '<b>He sees nothing.</b> The blindfold stops light from entering his eyes.'; see.done.fold = 1; }
    else if (see.at === 'lamp') { m = '<b>He sees the lamp.</b> It is a source. Its own light enters his eyes.'; see.done.lamp = 1; }
    else { m = '<b>He sees the ball.</b> Lamp → ball → eyes. The ball <b>reflects</b> light from the lamp into his eyes.'; see.done.ball = 1; }
    $('#seeMsg').innerHTML = m; paintSee();
  }
  function paintSee() {
    press('#seeCtl [data-l]', 'data-l', see.on ? 'on' : 'off'); press('#seeCtl [data-at]', 'data-at', see.at); press('#seeCtl [data-f]', 'data-f', see.fold ? 'yes' : 'no');
    tasks('#seeTasks', [['See the ball', see.done.ball], ['See the lamp', see.done.lamp], ['Switch the lamp off', see.done.dark], ['Lamp on, blindfold on', see.done.fold]]);
  }
  function runSee() { paintSee(); $('#seeMsg').textContent = ''; if (!see.on) { stopAnim(); seeEnd(); return; } runAnim(see.at === 'ball' ? 1700 : 1100, drawSee, seeEnd); }
  $('#seeCtl').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-l')) see.on = b.getAttribute('data-l') === 'on';
    if (b.hasAttribute('data-at')) see.at = b.getAttribute('data-at');
    if (b.hasAttribute('data-f')) see.fold = b.getAttribute('data-f') === 'yes';
    runSee();
  });
  openers.s2 = function () { if (!Object.keys(see.done).length) runSee(); };
  leave.s2 = function () { if (raf) { stopAnim(); seeEnd(); } };
  drawSee(0); paintSee();
  qset('#qs2', ['q3', 'q4']);

  /* =================================================================
     Scene 3 · Three cards
     ================================================================= */
  var cards = [0, 1, 0], cardDone = {}, CX = [210, 320, 430];
  function drawCards() {
    var y = 104, s = grid(640, 230) + R(0, 204, 640, 26, '#E2E8F0'), stop = -1;
    cards.forEach(function (c, i) { if (stop < 0 && c) stop = i; });
    var end = stop < 0 ? 555 : CX[stop] - 5;
    s += glow(90, y, 44, '#FACC15') + candle(90, y + 26);
    s += St('M96 ' + y + ' H' + end, '#F59E0B', 5);
    CX.forEach(function (x, i) {
      var hy = y - (cards[i] ? 34 : 0), top = hy - 58, bot = hy + 58;
      s += R(x - 5, top, 10, hy - 9 - top, '#2563EB', 2) + R(x - 5, hy + 9, 10, bot - hy - 9, '#2563EB', 2) + St('M' + (x - 5) + ' ' + (hy - 9) + ' h10 M' + (x - 5) + ' ' + (hy + 9) + ' h10', '#1E3A8A', 2);
      s += R(x - 13, bot, 26, 204 - bot, '#64748B', 2) + T(x, 222, 'Card ' + 'ABC'[i], 'vt b');
    });
    s += head(578, 106);
    if (stop >= 0) s += C(end - 2, y, 10, '#E11D48') + T(end - 2, y + 5, '✗', 'pl');
    $('#cardSvg').innerHTML = s;
    $('#cardBtns').innerHTML = cards.map(function (c, i) { return '<button type="button" class="chip-btn" data-c="' + i + '" aria-pressed="' + !!c + '">Card ' + 'ABC'[i] + (c ? ': move down ▼' : ': move up ▲') + '</button>'; }).join('');
    if (stop < 0) cardDone.see = 1; else if (cardDone.see) cardDone.block = 1;
    $('#cardMsg').innerHTML = stop < 0 ? '✓ <b>She sees the flame.</b> The three holes are in one straight line with the flame.' : '✗ <b>She cannot see the flame.</b> Card ' + 'ABC'[stop] + ' blocks the light. The light does not bend to find the hole.';
    tasks('#cardTasks', [['Let her see the flame', cardDone.see], ['Now block the light with one card', cardDone.block]]);
  }
  $('#cardBtns').addEventListener('click', function (e) { var b = e.target.closest('[data-c]'); if (b) { var i = +b.getAttribute('data-c'); cards[i] = cards[i] ? 0 : 1; drawCards(); } });
  drawCards();
  qset('#qs3', ['q5']);

  /* =================================================================
     Scene 4 · Shadow test bench
     ================================================================= */
  var SH = [
    ['wood', 'wooden block', 0], ['book', 'book', 0], ['tracing', 'tracing paper', 1], ['frosted', 'frosted glass', 1], ['clearp', 'clear plastic', 2], ['glass', 'clear glass', 2]
  ];
  var LET = ['no light', 'some light', 'most light'], SHW = ['dark shadow', 'lighter shadow', 'almost no shadow'], SHC = ['#334155', '#A8A690', '#F3ECB4'], FADE = [.6, .3, .06];
  var OBJC = { wood: ['#C2691B', '#9A4F12'], book: ['#2563EB', '#1D4ED8'], tracing: ['#F1F5F9', '#94A3B8'], frosted: ['#CFE5EE', '#64748B'], clearp: ['#E0F2FE', '#38BDF8'], glass: ['#E0F2FE', '#38BDF8'] };
  var bench = { on: null, seen: {} };
  function drawBench(p) {
    var it = SH.filter(function (x) { return x[0] === bench.on; })[0], s = grid(480, 230), y = 122;
    if (!it) { $('#shSvg').innerHTML = s + torch(76, y, false) + R(320, 32, 8, 180, '#94A3B8', 2) + front(356, 62, 108, 120, '') + T(200, y + 5, 'Tap an object to test it', 'vt'); return; }
    var k = it[2], col = OBJC[it[0]], sx = 320, lit = ease(p);
    var o = { tx: 76, y: y, bx: 180, r: 23, sx: sx, half: 84, dark: '#1E293B', fade: FADE[k], shade: SHC[k], plain: true,
      obj: function (x, yy, r) { return R(x - 7, yy - r, 14, r * 2, col[0], 2, ' stroke="' + col[1] + '" stroke-width="2.5"') + R(x - 2, yy + r, 4, 212 - yy - r, '#64748B'); } };
    var H = shadowHalf(o);
    if (p < 1) {
      s += '<defs><clipPath id="shclip"><rect x="0" y="0" width="' + n(lerp(76, 330, lit)) + '" height="230"/></clipPath></defs><g clip-path="url(#shclip)">' + optics(o) + '</g>' + torch(76, y) + o.obj(180, y, 23) + R(sx, 32, 8, 180, '#94A3B8', 2);
      s += R(356, 62, 108, 120, '#CBD5E1', 8, ' stroke="#94A3B8" stroke-width="3"') + tag(410, 54, 'SHADOW ON SCREEN', 'middle');
    } else s += optics(o) + front(356, 62, 108, 120, R(410 - 36, 122 - 40, 72, 80, SHC[k], 3)) + T(410, 204, SHW[k], 'vt b');
    s += T(180, 60, cap(it[1]), 'vt b');
    $('#shSvg').innerHTML = s;
  }
  function paintBench(done) {
    $('#shBtns').innerHTML = SH.map(function (x) { return '<button type="button" class="mat-btn" data-m="' + x[0] + '" aria-pressed="' + (bench.on === x[0]) + '">' + art(x[0], 'mini-art') + '<span>' + cap(x[1]) + '</span>' + (bench.seen[x[0]] ? '<span class="tick">✓</span>' : '') + '</button>'; }).join('');
    var rows = SH.filter(function (x) { return bench.seen[x[0]]; });
    $('#shLog').innerHTML = '<h4 class="mini">My results</h4>' + (rows.length ? '<div class="scroll"><table class="data"><thead><tr><th scope="col">Object</th><th scope="col">Light it lets through</th><th scope="col">Shadow</th></tr></thead><tbody>' + rows.map(function (x) { return '<tr><td class="rowname">' + cap(x[1]) + '</td><td>' + LET[x[2]] + '</td><td>' + SHW[x[2]] + '</td></tr>'; }).join('') + '</tbody></table></div>' : '<p class="muted">No results yet.</p>');
    if (done) { var it = SH.filter(function (x) { return x[0] === bench.on; })[0]; $('#shMsg').innerHTML = '<p class="fbline">' + cap(it[1]) + ' lets <b>' + LET[it[2]] + '</b> through: <b>' + SHW[it[2]] + '</b>.</p>'; }
  }
  function benchEnd() { bench.seen[bench.on] = 1; drawBench(1); paintBench(true); }
  $('#shBtns').addEventListener('click', function (e) { var b = e.target.closest('[data-m]'); if (!b) return; bench.on = b.getAttribute('data-m'); $('#shMsg').innerHTML = ''; paintBench(); runAnim(900, drawBench, benchEnd); });
  leave.s4 = function () { if (raf) { stopAnim(); benchEnd(); } };
  drawBench(0); paintBench();
  qset('#qs4', ['q6', 'q7']);

  /* =================================================================
     Scene 5 · Predict, then test
     ================================================================= */
  function ballRound(bx, sx) {
    var o = { tx: 66, y: 118, bx: bx, r: 13, sx: sx, half: 84, obj: beach };
    return grid(480, 230) + optics(o) + tag(sx + 4, 20, 'SCREEN', 'middle') + front(368, 60, 100, 116, C(418, 118, shadowHalf(o), DARK));
  }
  function plateRound(p) {
    var a = ease(p) * Math.PI / 2, o = { tx: 66, y: 118, bx: 190, r: 24, sx: 310, half: 84, obj: function (x, y, r) { return E(x, y, Math.max(3, r * Math.sin(a)), r, '#F8FAFC', ' stroke="#64748B" stroke-width="2.5"') + (p > .5 ? E(x, y, r * Math.sin(a) * .6, r * .6, '#DBEAFE') : ''); } };
    var H = shadowHalf(o);
    return grid(480, 230) + optics(o) + tag(314, 20, 'SCREEN', 'middle') + front(362, 60, 110, 116, E(417, 118, Math.max(3, H * Math.cos(a)), H, DARK));
  }
  function lampRound(p) {
    var lx = lerp(120, 360, ease(p)), base = 196, h = 88, lampH = 172, tip = 240 + h * (240 - lx) / (lampH - h);
    return R(0, 0, 480, 230, '#1E293B') + R(0, base - 6, 480, 40, '#64748B') + poly([[lx, base - lampH], [lx - 250, 230], [lx + 250, 230]], '#FEF08A', ' fill-opacity=".28"') +
      poly([[232, base - 2], [248, base + 6], [tip, base + 17], [tip, base + 1]], '#0F172A') + E(tip, base + 9, 15, 8, '#0F172A') + boy(240, base + 2) +
      St('M' + n(lx) + ' 0 V14', '#94A3B8', 3) + Pa('M' + n(lx - 20) + ' 26 L' + n(lx - 10) + ' 12 H' + n(lx + 10) + ' L' + n(lx + 20) + ' 26Z', '#0D9488') + C(lx, 28, 7, '#FDE047');
  }
  var ROUNDS = [
    { title: 'Round 1 · Move the ball', setup: 'A torch shines on a ball. The ball moves closer to the torch. Nothing else moves.',
      opts: ['The shadow gets smaller.', 'The shadow gets bigger.', 'The shadow stays the same size.'], ans: 1,
      result: '<b>Closer to the torch: bigger shadow.</b> The ball blocks more of the light.',
      draw: function (p) { return ballRound(lerp(230, 145, ease(p)), 330); } },
    { title: 'Round 2 · Move the screen', setup: 'The torch and the ball stay still. The screen moves further from the ball.',
      opts: ['The shadow gets smaller.', 'The shadow stays the same size.', 'The shadow gets bigger.'], ans: 2,
      result: '<b>Screen further away: bigger shadow.</b> The light keeps spreading out in straight lines.',
      draw: function (p) { return ballRound(150, lerp(205, 330, ease(p))); } },
    { title: 'Round 3 · Turn the plate', setup: 'A round plate faces the torch. It is turned until its edge faces the torch.',
      opts: ['The shadow becomes a thin straight line.', 'The shadow stays round.', 'The shadow becomes a triangle.'], ans: 0,
      result: '<b>Turn the object and the shape of its shadow can change.</b>',
      draw: plateRound },
    { title: 'Round 4 · Move the lamp', setup: 'A lamp hangs to the left of the boy, so his shadow is on the right. The lamp moves over to the right.',
      opts: ['The shadow stays on the right.', 'The shadow moves to the left.', 'There is no shadow.'], ans: 1,
      result: '<b>The shadow is on the side away from the light.</b>',
      draw: lampRound }
  ];
  var pr = 0, prPick = null, prDone = false, prHist = [], prEnd = false;
  function paintPredict() {
    var Rd = ROUNDS[pr];
    $('#prTitle').textContent = Rd.title; $('#prSetup').textContent = Rd.setup;
    $('#prInstr').style.display = prDone ? 'none' : '';
    if (!prDone || prEnd) $('#prSvg').innerHTML = Rd.draw(prDone ? 1 : 0);
    $('#prOpts').innerHTML = Rd.opts.map(function (o, i) {
      var cls = prDone ? (i === Rd.ans ? ' right' : (i === prPick ? ' wrong' : ' dim')) : (i === prPick ? ' sel' : '');
      return '<button type="button" class="pr-opt' + cls + '" data-p="' + i + '"' + (prDone ? ' disabled' : '') + ' aria-pressed="' + (i === prPick) + '">' +
        (prDone && i === Rd.ans ? '✓ ' : prDone && i === prPick ? '✗ ' : '') + o + '</button>';
    }).join('') + (prDone ? '' : '<button type="button" class="btn primary" id="prGo"' + (prPick == null ? ' disabled' : '') + '>Run the test ▶</button>');
    var h = '';
    if (prDone && prEnd) {
      var ok = prPick === Rd.ans;
      h = '<p class="fbline ' + (ok ? 'ok' : 'no') + '">' + (ok ? '✓ <b>Your prediction was right.</b> ' : '✗ <b>Not what you predicted.</b> ') + Rd.result + '</p>' +
        '<div class="actions">' + (pr < ROUNDS.length - 1 ? '<button type="button" class="btn primary" id="prNext">Next round →</button>' : '<button type="button" class="btn" id="prAgain">Play again</button>') + '</div>';
    }
    $('#prResult').innerHTML = h;
    $('#prTrack').innerHTML = ROUNDS.map(function (r, i) {
      var v = prHist[i]; return '<span class="dot' + (v === true ? ' ok' : v === false ? ' no' : i === pr ? ' cur' : '') + '">' + (v === true ? '✓' : v === false ? '✗' : i + 1) + '</span>';
    }).join('') + '<span class="muted small">' + prHist.filter(Boolean).length + ' of ' + ROUNDS.length + ' predicted right</span>';
  }
  function runPredict() {
    var Rd = ROUNDS[pr]; prDone = true; prEnd = false; prHist[pr] = prPick === Rd.ans; paintPredict();
    runAnim(2600, function (p) { $('#prSvg').innerHTML = Rd.draw(p); }, function () { prEnd = true; paintPredict(); });
  }
  $('#prOpts').addEventListener('click', function (e) {
    if (e.target.id === 'prGo') { runPredict(); return; }
    var b = e.target.closest('[data-p]'); if (b && !prDone) { prPick = +b.getAttribute('data-p'); paintPredict(); }
  });
  $('#prResult').addEventListener('click', function (e) {
    if (e.target.id === 'prNext') { pr++; prPick = null; prDone = false; prEnd = false; paintPredict(); }
    if (e.target.id === 'prAgain') { pr = 0; prPick = null; prDone = false; prEnd = false; prHist = []; paintPredict(); }
  });
  leave.s5 = function () { if (prDone && !prEnd) { prEnd = true; paintPredict(); } };
  paintPredict();
  qset('#qs5', ['q8', 'q9']);

  /* =================================================================
     Scene 6 · Shadow lab
     ================================================================= */
  var lab = { ball: 5, d: 40, s: 80, log: [], done: {} };
  function labH() { return lab.ball * lab.s / lab.d; }
  function fmt(v) { return String(Math.round(v * 10) / 10); }
  function drawLab() {
    var k = 3.9, tx = 74, y = 134, o = { tx: tx, y: y, bx: tx + lab.d * k, r: lab.ball * k / 2 * .62, sx: tx + lab.s * k, half: 104, spread: .267, obj: beach };
    var s = grid(560, 270) + optics(o) + St('M' + tx + ' 252 H' + (tx + 100 * k), '#94A3B8', 2);
    for (var c = 0; c <= 100; c += 20) s += St('M' + (tx + c * k) + ' 248 v8', '#94A3B8', 2) + T(tx + c * k, 268, c + (c === 100 ? ' cm' : ''), 'vt sm');
    s += T(o.sx + 16, y + 5, fmt(labH()) + ' cm', 'vt b', 'start');
    $('#labSvg').innerHTML = s;
    press('#labBall [data-ball]', 'data-ball', lab.ball);
    $('#labD').value = lab.d; $('#labS').value = lab.s;
    $('#labDv').textContent = lab.d + ' cm'; $('#labSv').textContent = lab.s + ' cm';
    $('#labOut').innerHTML = '<span class="score-pill">Shadow: ' + fmt(labH()) + ' cm tall</span>';
  }
  function checkLab() {
    if (lab.ball === 5 && labH() === 20) lab.done.a = 1;
    if (lab.ball === 10 && lab.d === 50 && lab.s === 60) lab.done.b = 1;
    var L = lab.log.slice(-3);
    if (L.length === 3 && L.every(function (r) { return r[0] === L[0][0] && r[2] === L[0][2]; }) && L[0][1] !== L[1][1] && L[1][1] !== L[2][1] && L[0][1] !== L[2][1]) lab.done.c = 1;
    paintLabTasks();
  }
  function paintLabTasks() {
    tasks('#labTasks', [['Small ball: make a shadow 20 cm tall', lab.done.a], ['Big ball: make the smallest shadow you can', lab.done.b], ['Fair test: record 3 results in a row. Move <b>only the ball</b>', lab.done.c]]);
    $('#labLog').innerHTML = lab.log.length ? '<div class="scroll"><table class="data"><thead><tr><th scope="col">Ball</th><th scope="col">Torch to ball</th><th scope="col">Torch to screen</th><th scope="col">Shadow</th></tr></thead><tbody>' + lab.log.slice(-5).map(function (r) { return '<tr><td>' + (r[0] === 5 ? 'small' : 'big') + '</td><td>' + r[1] + ' cm</td><td>' + r[2] + ' cm</td><td>' + fmt(r[3]) + ' cm</td></tr>'; }).join('') + '</tbody></table></div>' : '<p class="muted">No results yet.</p>';
  }
  $('#labBall').addEventListener('click', function (e) { var b = e.target.closest('[data-ball]'); if (b) { lab.ball = +b.getAttribute('data-ball'); drawLab(); checkLab(); } });
  $('#labD').addEventListener('input', function () { lab.d = +this.value; drawLab(); checkLab(); });
  $('#labS').addEventListener('input', function () { lab.s = +this.value; drawLab(); checkLab(); });
  $('#labRec').addEventListener('click', function () {
    lab.log.push([lab.ball, lab.d, lab.s, labH()]);
    var a = lab.log[lab.log.length - 2], b = lab.log[lab.log.length - 1], ch = a ? [a[0] !== b[0], a[1] !== b[1], a[2] !== b[2]].filter(Boolean).length : 0;
    checkLab();
    $('#labMsg').innerHTML = !a ? 'First result recorded. Now change one thing.' : ch === 0 ? 'Nothing changed. Move something, then record.' : ch === 1 ? '✓ One thing changed. You can tell what changed the shadow.' : '✗ More than one thing changed. You cannot tell which one changed the shadow.';
  });
  drawLab(); paintLabTasks();
  qset('#qs6', ['q10', 'q11']);

  /* =================================================================
     Scene 7 · Mystery shadow
     ================================================================= */
  var ONAME = { ball: 'Ball', tin: 'Tin', plate: 'Plate', cone: 'Cone', wood: 'Wooden block' };
  function shp(kind, x, y) {
    return kind === 'round' ? C(x, y, 44, DARK) : kind === 'line' ? R(x - 4, y - 44, 8, 88, DARK, 3) : kind === 'tri' ? Pa('M' + (x - 44) + ' ' + (y - 44) + ' H' + (x + 44) + ' L' + x + ' ' + (y + 50) + 'Z', DARK) : R(x - 30, y - 48, 60, 96, DARK);
  }
  var CASES = [
    { id: 'A', ans: 'tin', two: 'rect', txt: 'Turned: a <b>rectangle</b>.' },
    { id: 'B', ans: 'plate', two: 'line', txt: 'Turned: a <b>thin straight line</b>.' },
    { id: 'C', ans: 'ball', two: 'round', txt: 'Turned: still <b>round</b>. It is round every way.' },
    { id: 'D', ans: 'cone', two: 'tri', txt: 'Turned: a <b>triangle</b>.' }
  ];
  var FACT = { ball: 'A ball is round every way you turn it.', tin: 'Turned on its side, a tin makes a rectangle.', plate: 'Turned on its edge, a plate makes a thin straight line.', cone: 'Turned on its side, a cone makes a triangle.' };
  var mys = 'A', mysOpen = {}, mysWrong = {}, mysSolved = {};
  CASES.forEach(function (c) { mysOpen[c.id] = 1; mysWrong[c.id] = []; });
  function K() { return CASES.filter(function (c) { return c.id === mys; })[0]; }
  function paintMys() {
    var c = K(), two = mysOpen[c.id] > 1, solved = mysSolved[c.id];
    $('#mysCases').innerHTML = CASES.map(function (x) { return '<button type="button" class="spec-btn' + (x.id === mys ? ' cur' : '') + '" data-case="' + x.id + '" aria-pressed="' + (x.id === mys) + '"><span class="spec-id">' + x.id + '</span><span class="spec-look">' + (mysSolved[x.id] ? ONAME[x.ans] : '2 shadows') + '</span>' + (mysSolved[x.id] ? '<span class="stamp">' + '★'.repeat(mysSolved[x.id]) + '</span>' : '') + '</button>'; }).join('');
    var s = grid(320, 200) + tag(12, 20, 'CASE ' + c.id) + R(16, 34, 138, 122, LIT, 8, ' stroke="#94A3B8" stroke-width="3"') + shp('round', 85, 95) + T(85, 178, 'shadow 1', 'vt b');
    s += R(166, 34, 138, 122, two ? LIT : '#E2E8F0', 8, ' stroke="#94A3B8" stroke-width="3"') + (two ? shp(c.two, 235, 95) : '<text class="mysq" x="235" y="118" text-anchor="middle">?</text>') + T(235, 178, 'shadow 2: turned', 'vt b');
    $('#mysSvg').innerHTML = s;
    $('#mysClues').innerHTML = '<li class="clue"><span class="ev-badge">1</span><span>One way: a <b>round</b> shadow.</span></li>' + (two ? '<li class="clue' + (solved ? '' : ' fresh') + '"><span class="ev-badge">2</span><span>' + c.txt + '</span></li>' : '<li class="clue locked"><span class="ev-badge">2</span><span class="muted">Turn the object to see.</span></li>');
    $('#mysNext').disabled = two; $('#mysNext').textContent = two ? 'Object turned' : 'Turn the object ↻';
    $('#mysCands').innerHTML = ['ball', 'tin', 'plate', 'cone'].map(function (m) { var w = mysWrong[c.id].indexOf(m) >= 0, r = solved && m === c.ans; return '<button type="button" class="mat-btn big' + (w ? ' tried' : '') + (r ? ' right' : '') + '" data-cand="' + m + '"' + (w || solved ? ' disabled' : '') + '>' + art(m, 'mini-art') + '<span>' + (w ? '✗ ' : r ? '✓ ' : '') + ONAME[m] + '</span></button>'; }).join('');
    var k = Object.keys(mysSolved);
    $('#mysScore').innerHTML = '<span class="score-pill">Cases solved: ' + k.length + ' / 4 · ★ ' + k.reduce(function (a, x) { return a + mysSolved[x]; }, 0) + '</span>';
  }
  $('#mysCases').addEventListener('click', function (e) { var b = e.target.closest('[data-case]'); if (b) { mys = b.getAttribute('data-case'); $('#mysMsg').innerHTML = ''; paintMys(); } });
  $('#mysNext').addEventListener('click', function () { mysOpen[mys] = 2; $('#mysMsg').innerHTML = ''; paintMys(); });
  $('#mysCands').addEventListener('click', function (e) {
    var b = e.target.closest('[data-cand]'); if (!b) return;
    var c = K(), m = b.getAttribute('data-cand');
    if (mysOpen[c.id] < 2) { $('#mysMsg').innerHTML = '<p class="fbline">All four objects can make a round shadow. <b>One shadow is not enough.</b> Turn the object first.</p>'; return; }
    if (m === c.ans) { mysSolved[c.id] = Math.max(1, 3 - mysWrong[c.id].length); $('#mysMsg').innerHTML = '<p class="fbline ok">✓ <b>Case ' + c.id + ' solved: ' + ONAME[m].toLowerCase() + '.</b> ' + FACT[m] + '</p>'; }
    else { mysWrong[c.id].push(m); $('#mysMsg').innerHTML = '<p class="fbline no">✗ <b>Not the ' + ONAME[m].toLowerCase() + '.</b> ' + FACT[m] + '</p>'; }
    paintMys();
  });
  paintMys();
  qset('#qs7', ['q12']);

  /* =================================================================
     Finale · Light sprint
     ================================================================= */
  var DECKS = {
    l1: { name: 'Level 1 · source of light?', groups: ['Source of light', 'Only reflects light'], cards: [
      ['the Sun', 'in the day', 0, 'sun'], ['a star', 'at night', 0, 'star'], ['a candle', 'lit', 0, 'candle'], ['a torch', 'switched on', 0, 'torch'], ['a firefly', 'glowing', 0, 'fly'],
      ['the Moon', 'at night', 1, 'moon'], ['a mirror', 'on a wall', 1, 'mirror'], ['a metal spoon', 'shiny', 1, 'spoon'], ['a book', 'on a desk', 1, 'book'], ['a cat', 'in the garden', 1, 'cat']] },
    l2: { name: 'Level 2 · how dark?', groups: ['Dark shadow', 'Lighter shadow', 'Almost no shadow'], cards: [
      ['wooden block', 'lets no light through', 0, 'wood'], ['book', 'lets no light through', 0, 'book'], ['metal tin', 'lets no light through', 0, 'tin'],
      ['tracing paper', 'lets some light through', 1, 'tracing'], ['frosted glass', 'lets some light through', 1, 'frosted'],
      ['clear plastic', 'lets most light through', 2, 'clearp'], ['clear glass', 'lets most light through', 2, 'glass']] },
    l3: { name: 'Level 3 · bigger or smaller?', groups: ['Bigger shadow', 'Smaller shadow'], cards: [
      ['Move the ball', 'closer to the torch', 0, 'toBig'], ['Move the screen', 'further from the ball', 0, 'scrFar'], ['Change the ball', 'to a bigger ball', 0, 'bigBall'],
      ['Move the ball', 'closer to the screen', 1, 'toSmall'], ['Move the screen', 'closer to the ball', 1, 'scrNear'], ['Change the ball', 'to a smaller ball', 1, 'smallBall']] }
  };
  var deck = 'l1', sp = null, best = { l1: 0, l2: 0, l3: 0 }, spTimer = null, LEN = 45;
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function paintModes() {
    $('#spModes').innerHTML = Object.keys(DECKS).map(function (k) {
      return '<button type="button" class="chip-btn" data-deck="' + k + '" aria-pressed="' + (deck === k) + '"' + (sp && sp.live ? ' disabled' : '') + '>' + DECKS[k].name + '</button>';
    }).join('');
  }
  function paintSprint(flash) {
    paintModes();
    var D = DECKS[deck];
    if (!sp) {
      $('#spHud').innerHTML = '';
      $('#spStage').innerHTML = '<div class="sp-card intro"><p class="sp-big">Ready?</p><p class="muted">Each right answer scores. Three in a row doubles your points.</p>' +
        (best[deck] ? '<p class="muted small">Best this session: ' + best[deck] + '</p>' : '') + '<button type="button" class="btn primary" id="spStart">Start ▶</button></div>';
      $('#spAnswers').innerHTML = ''; return;
    }
    var left = Math.max(0, sp.time);
    $('#spHud').innerHTML = '<div class="timebar"><span style="width:' + (left / LEN * 100) + '%"></span></div>' +
      '<div class="hud-row"><span class="score-pill">Score ' + sp.score + '</span><span class="lives" aria-label="' + sp.lives + ' lives left">' +
      [0, 1, 2].map(function (i) { return '<span class="life' + (i < sp.lives ? '' : ' lost') + '">♥</span>'; }).join('') + '</span>' +
      '<span class="streak' + (sp.streak >= 3 ? ' hot' : '') + '">Streak ' + sp.streak + (sp.streak >= 3 ? ' · ×2' : '') + '</span><span class="muted small" id="spSec">' + Math.ceil(left) + 's</span></div>';
    if (!sp.live) {
      if (sp.score > best[deck]) best[deck] = sp.score;
      var miss = sp.misses.filter(function (m, i, a) { return a.indexOf(m) === i; });
      $('#spStage').innerHTML = '<div class="sp-card intro"><p class="sp-big">' + (sp.lives ? 'Time!' : 'Out of lives') + '</p><p>Score <b>' + sp.score + '</b> · ' + sp.right + ' right · best ' + best[deck] + '</p>' +
        (miss.length ? '<h4 class="mini">To remember</h4><ul class="miss">' + miss.map(function (m) { return '<li>' + m + '</li>'; }).join('') + '</ul>' : '<p class="fbline ok">✓ No mistakes.</p>') +
        '<button type="button" class="btn primary" id="spStart">Play again ▶</button></div>';
      $('#spAnswers').innerHTML = ''; paintModes(); return;
    }
    var c = sp.q[sp.i % sp.q.length];
    $('#spStage').innerHTML = '<div class="sp-card live' + (flash ? ' ' + flash.cls : '') + '"><span class="sp-no">#' + String(sp.i + 1).padStart(2, '0') + '</span>' +
      art(c[3]) + '<p class="sp-big">' + c[0] + '</p><p class="sp-hint">' + c[1] + '</p>' + (flash ? '<p class="sp-flash">' + flash.msg + '</p>' : '') + '</div>';
    $('#spAnswers').innerHTML = D.groups.map(function (g, i) { return '<button type="button" class="sp-ans" data-g="' + i + '"' + (sp.lock ? ' disabled' : '') + '>' + '<span>' + g + '</span></button>'; }).join('');
    $('#spAnswers').className = 'sp-answers n' + D.groups.length;
  }
  function startSprint() {
    clearInterval(spTimer);
    sp = { q: shuffle(DECKS[deck].cards), i: 0, score: 0, lives: 3, streak: 0, right: 0, time: LEN, live: true, lock: false, misses: [] };
    paintSprint();
    spTimer = setInterval(function () {
      sp.time -= 0.25;
      if (sp.time <= 0) { sp.live = false; clearInterval(spTimer); paintSprint(); return; }
      var bar = document.querySelector('.timebar span'); if (bar) bar.style.width = (sp.time / LEN * 100) + '%';
      var sec = $('#spSec'); if (sec) sec.textContent = Math.ceil(sp.time) + 's';
    }, 250);
  }
  function answer(g) {
    if (!sp || !sp.live || sp.lock) return;
    var D = DECKS[deck], c = sp.q[sp.i % sp.q.length], ok = g === c[2];
    if (ok) {
      sp.streak++; sp.right++; sp.score += 10 * (sp.streak >= 3 ? 2 : 1); sp.lock = true;
      paintSprint({ cls: 'ok', msg: '✓ ' + D.groups[c[2]] });
      var run = sp; setTimeout(function () { if (sp !== run) return; sp.lock = false; sp.i++; if (sp.live) paintSprint(); }, 420);
    } else {
      sp.streak = 0; sp.lives--; sp.lock = true;
      var line = c[0] + ' → ' + D.groups[c[2]] + ' (' + c[1] + ')';
      sp.misses.push(line);
      paintSprint({ cls: 'no', msg: '✗ ' + line });
      var run2 = sp;
      setTimeout(function () {
        if (sp !== run2) return;
        sp.lock = false; sp.i++;
        if (sp.lives <= 0) { sp.live = false; clearInterval(spTimer); }
        paintSprint();
      }, 1500);
    }
  }
  $('#spModes').addEventListener('click', function (e) { var b = e.target.closest('[data-deck]'); if (b && !(sp && sp.live)) { deck = b.getAttribute('data-deck'); sp = null; paintSprint(); } });
  $('#spStage').addEventListener('click', function (e) { if (e.target.id === 'spStart') startSprint(); });
  $('#spAnswers').addEventListener('click', function (e) { var b = e.target.closest('[data-g]'); if (b) answer(+b.getAttribute('data-g')); });
  leave.s8 = function () { if (sp && sp.live) { clearInterval(spTimer); sp = null; paintSprint(); } };
  paintSprint();

  /* =================================================================
     Recap · score from the attempt log
     ================================================================= */
  function paintRecap() {
    var qs = (P.data.questions || []).filter(function (q) { return q.pool !== 'recap'; }), first = {};
    P.attempts().forEach(function (r) { if (r.page === PAGE && r.mode === 'page' && !first[r.q]) first[r.q] = r; });
    var done = qs.filter(function (q) { return first[q.id]; }), right = done.filter(function (q) { return first[q.id].ok; });
    var missed = done.filter(function (q) { return !first[q.id].ok; });
    var h = '<h4>Your questions</h4><p><b>' + right.length + ' of ' + qs.length + '</b> right first time. ' +
      (done.length < qs.length ? (qs.length - done.length) + ' not answered yet.' : 'All answered.') + '</p>';
    if (missed.length) h += '<p>These come back as recap questions over the next days:</p><ul>' + missed.map(function (q) { return '<li>' + esc(q.title) + '</li>'; }).join('') + '</ul>';
    else if (done.length) h += '<p>No mistakes so far. Well done.</p>';
    $('#recapScore').innerHTML = h;
  }
  openers.s8 = paintRecap;
  P.onChange(function () { if (cur === NS) paintRecap(); });

  $$('details[open]').forEach(function (d) { d.removeAttribute('open'); });
  go(fromHash(), false);
})();


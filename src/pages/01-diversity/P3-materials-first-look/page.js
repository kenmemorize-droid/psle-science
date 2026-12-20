/* P3 Materials: first look. Seven teaching scenes with hands-on activities, then a material-sprint finale.
   1 Objects and materials · 2 Five properties · 3 Test bench · 4 Predict, then test · 5 Seven materials
   6 Design challenge · 7 Mystery material · Finale: material sprint + recap.
   Activity state is in memory; scored answers go through PSLE.Q. */
(function () {
  'use strict';
  var P = window.PSLE, $ = P.$, $$ = P.$$, esc = P.esc;
  var PAGE = 'P3-materials-first-look';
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
  function txt(x, y, s, cls) { return '<text class="vt' + (cls ? ' ' + cls : '') + '" x="' + n(x) + '" y="' + n(y) + '" text-anchor="middle">' + s + '</text>'; }
  function pill(x, y, w, s, kind) {
    return '<g class="vpill ' + (kind || '') + '"><rect x="' + n(x - w / 2) + '" y="' + n(y - 13) + '" width="' + w + '" height="26" rx="13"/><text x="' + n(x) + '" y="' + n(y + 4.5) + '" text-anchor="middle">' + s + '</text></g>';
  }
  function lerp(a, b, p) { return a + (b - a) * p; }
  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function seg(p, a, b) { return clamp01((p - a) / (b - a)); }
  function ease(p) { return p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; }
  function drop(cx, cy, r, f) { r = r || 6; return Pa('M' + n(cx) + ' ' + n(cy - r * 1.7) + ' C' + n(cx + r * .4) + ' ' + n(cy - r) + ' ' + n(cx + r) + ' ' + n(cy - r * .4) + ' ' + n(cx + r) + ' ' + n(cy + r * .2) + ' A' + r + ' ' + r + ' 0 0 1 ' + n(cx - r) + ' ' + n(cy + r * .2) + ' C' + n(cx - r) + ' ' + n(cy - r * .4) + ' ' + n(cx - r * .4) + ' ' + n(cy - r) + ' ' + n(cx) + ' ' + n(cy - r * 1.7) + 'Z', f || '#38BDF8'); }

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

  /* ---------- the seven materials ---------- */
  var MATS = [
    { id: 'wood', name: 'Wood' }, { id: 'metal', name: 'Metal' }, { id: 'ceramic', name: 'Ceramic' }, { id: 'rubber', name: 'Rubber' },
    { id: 'glass', name: 'Glass' }, { id: 'plastic', name: 'Plastic' }, { id: 'fabric', name: 'Fabric' }
  ];
  function matName(id) { return MATS.filter(function (m) { return m.id === id; })[0].name; }
  /* a small swatch that shows what the material looks like (24 x 24) */
  function swatchInner(id) {
    switch (id) {
      case 'wood': return R(1, 1, 22, 22, '#C2691B', 5) + St('M4 7 q8 -3 16 0 M4 12 q8 3 16 0 M4 17 q8 -3 16 0', '#8A4310', 1.4);
      case 'metal': return R(1, 1, 22, 22, '#A6B3C3', 5) + Pa('M1 15 L15 1 H21 L1 21Z', '#E2E8F0') + St('M7 21 L21 7', '#CBD5E1', 2);
      case 'ceramic': return R(1, 1, 22, 22, '#F8FAFC', 5, ' stroke="#CBD5E1" stroke-width="1.5"') + C(12, 12, 6, 'none', ' stroke="#2563EB" stroke-width="2"') + C(12, 12, 1.8, '#2563EB');
      case 'rubber': return R(1, 1, 22, 22, '#334155', 5) + St('M5 8 h14 M5 12 h14 M5 16 h14', '#475569', 2);
      case 'glass': return R(1, 1, 22, 22, '#BAE6FD', 5, ' fill-opacity=".8" stroke="#7DD3FC" stroke-width="1.5"') + St('M6 15 L15 6 M10 18 L18 10', '#FFFFFF', 2);
      case 'plastic': return R(1, 1, 22, 22, '#0EA5E9', 5) + R(4, 4, 6, 16, '#7DD3FC', 3, ' fill-opacity=".7"');
      case 'fabric': return R(1, 1, 22, 22, '#F472B6', 5) + St('M5 1 v22 M10 1 v22 M15 1 v22 M20 1 v22', '#FBCFE8', 1.2) + St('M1 6 h22 M1 12 h22 M1 18 h22', '#DB2777', 1.2, ' stroke-dasharray="2 3"');
    }
    return '';
  }
  function swatch(id, cls) { return '<svg class="sw' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true">' + swatchInner(id) + '</svg>'; }

  /* ---------- icons for the five properties ---------- */
  var ICON = {
    strong: '<path d="M5 9h14"/><path d="M7 9v4h10V9"/><path d="M9 13v6M15 13v6"/><path d="M9 5h6v4H9z"/>',
    flex: '<path d="M4 17c4-10 12-10 16 0"/><path d="M3 15l1 2 2-1M21 15l-1 2-2-1"/>',
    float: '<path d="M3 13c2 1.5 4 1.5 6 0s4-1.5 6 0 4 1.5 6 0"/><rect x="8" y="7" width="8" height="5" rx="1"/><path d="M3 18c2 1.5 4 1.5 6 0s4-1.5 6 0 4 1.5 6 0"/>',
    water: '<path d="M12 3c3 4 5 7 5 10a5 5 0 0 1-10 0c0-3 2-6 5-10z"/><path d="M3 21h18"/>',
    light: '<path d="M3 10h4v4H3z"/><path d="M7 9l6-3v12l-6-3"/><path d="M16 8l4-2M16 12h5M16 16l4 2"/>'
  };
  function icon(k, cls) { return '<svg class="ico' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true">' + ICON[k] + '</svg>'; }

  /* =================================================================
     Object pictures (flat, viewBox 0 0 120 90), shared by scenes 1, 5, 6 and the sprint
     ================================================================= */
  var ART = {
    window: function () { return R(18, 6, 84, 78, '#CBD5E1', 4) + R(24, 12, 34, 32, '#BAE6FD') + R(62, 12, 34, 32, '#BAE6FD') + R(24, 48, 34, 30, '#BAE6FD') + R(62, 48, 34, 30, '#BAE6FD') + St('M30 36 l14 -14 M68 70 l18 -18 M36 40 l8 -8', '#FFFFFF', 3) + R(14, 82, 92, 6, '#94A3B8', 2); },
    beaker: function () { return Pa('M38 14 H82 V76 a8 8 0 0 1 -8 8 H46 a8 8 0 0 1 -8 -8Z', '#E0F2FE', ' fill-opacity=".9"') + Pa('M38 46 H82 V76 a8 8 0 0 1 -8 8 H46 a8 8 0 0 1 -8 -8Z', '#7DD3FC') + Pa('M34 12 H86 L84 16 H36Z', '#BAE6FD') + St('M46 24 v44', '#FFFFFF', 3) + St('M72 34 h10 M72 46 h10 M72 58 h10', '#38BDF8', 2); },
    pot: function () { return R(24, 34, 72, 42, '#94A3B8', 8) + R(24, 34, 72, 10, '#CBD5E1', 4) + R(8, 40, 18, 7, '#64748B', 3) + R(94, 40, 18, 7, '#64748B', 3) + E(60, 32, 38, 7, '#64748B') + R(54, 20, 12, 8, '#475569', 3) + St('M32 52 v16', '#E2E8F0', 4); },
    wire: function () { return St('M6 60 C30 20 50 80 76 44', '#F97316', 12) + St('M76 44 C86 30 96 30 108 34', '#94A3B8', 4) + St('M76 44 C86 34 98 38 110 44', '#CBD5E1', 3) + St('M76 44 C88 40 98 46 108 54', '#94A3B8', 3) + St('M10 54 C30 22 48 74 70 46', '#FDBA74', 3); },
    bench: function () { return R(14, 30, 92, 9, '#C2691B', 3) + R(14, 42, 92, 9, '#B45309', 3) + R(10, 56, 100, 10, '#C2691B', 3) + R(20, 66, 8, 20, '#92400E', 2) + R(92, 66, 8, 20, '#92400E', 2) + R(22, 30, 6, 28, '#92400E', 2) + R(92, 30, 6, 28, '#92400E', 2) + St('M30 61 h30 M70 34 h24', '#92400E', 1.4); },
    box: function () { return R(22, 34, 76, 48, '#D6A35C', 3) + Pa('M22 34 L10 22 H50 L60 34Z', '#E8BE7C') + Pa('M98 34 L110 22 H70 L60 34Z', '#C99248') + R(54, 34, 12, 48, '#C99248') + St('M30 70 h20', '#B07A35', 2); },
    flowerpot: function () { return St('M60 50 V20', '#16A34A', 4) + E(50, 30, 10, 5, '#22C55E', ' transform="rotate(-25 50 30)"') + E(70, 24, 10, 5, '#22C55E', ' transform="rotate(25 70 24)"') + C(60, 16, 7, '#F472B6') + C(60, 16, 3, '#FACC15') + Pa('M34 50 H86 L80 86 H40Z', '#EA580C') + R(30, 46, 60, 10, '#F97316', 3); },
    vase: function () { return St('M54 30 V8 M62 30 V4 M70 30 V10', '#16A34A', 3) + C(54, 8, 5, '#F472B6') + C(62, 5, 5, '#FACC15') + C(70, 10, 5, '#F472B6') + Pa('M50 30 H74 C74 40 90 46 90 64 C90 80 78 86 62 86 C46 86 34 80 34 64 C34 46 50 40 50 30Z', '#F8FAFC', ' stroke="#CBD5E1" stroke-width="2"') + St('M40 60 q22 10 44 0', '#2563EB', 3) + C(62, 72, 4, '#2563EB') + C(50, 70, 2.5, '#2563EB') + C(74, 70, 2.5, '#2563EB'); },
    brick: function () { var s = ''; [[10, 62, 48], [62, 62, 48], [36, 40, 48], [88, 40, 24], [10, 40, 22], [24, 18, 48], [76, 18, 30]].forEach(function (b) { s += R(b[0], b[1], b[2] - 2, 20, '#C2410C', 2) + R(b[0], b[1], b[2] - 2, 5, '#EA580C', 2); }); return s; },
    bottle: function () { return R(52, 6, 16, 10, '#1D4ED8', 3) + Pa('M50 16 H70 V24 C82 28 84 36 84 44 V80 a6 6 0 0 1 -6 6 H42 a6 6 0 0 1 -6 -6 V44 C36 36 38 28 50 24Z', '#7DD3FC', ' fill-opacity=".85"') + R(36, 50, 48, 18, '#0EA5E9') + St('M44 30 v12 M44 72 v8', '#FFFFFF', 3) + St('M36 58 h48', '#38BDF8', 2); },
    cup: function () { return Pa('M34 14 H86 L76 86 H44Z', '#FFFFFF', ' stroke="#CBD5E1" stroke-width="2"') + R(30, 10, 60, 8, '#F1F5F9', 4, ' stroke="#CBD5E1" stroke-width="2"') + St('M40 32 h40 M42 48 h36 M44 64 h32', '#E2E8F0', 2); },
    boots: function () { return Pa('M22 14 H48 V62 L66 66 C72 68 72 82 66 84 H22Z', '#FACC15') + Pa('M58 10 H84 V58 L102 62 C108 64 108 78 102 80 H58Z', '#EAB308') + R(20, 80, 48, 6, '#334155', 3) + R(56, 76, 50, 6, '#334155', 3) + R(22, 14, 26, 7, '#CA8A04') + R(58, 10, 26, 7, '#A16207'); },
    eraser: function () { return Pa('M18 50 L58 22 H102 L62 50Z', '#F9A8D4') + Pa('M18 50 H62 V72 H18Z', '#F472B6') + Pa('M62 50 L102 22 V44 L62 72Z', '#DB2777') + R(28, 50, 26, 22, '#E2E8F0'); },
    tyre: function () { return C(60, 46, 38, '#1E293B') + C(60, 46, 20, '#F8FAFC') + C(60, 46, 6, '#94A3B8') + St('M60 26 V40 M60 52 V66 M40 46 H54 M66 46 H80', '#CBD5E1', 2) + St('M60 8 v6 M60 78 v6 M22 46 h6 M92 46 h6 M33 19 l4 4 M83 69 l4 4 M33 73 l4 -4 M83 23 l4 -4', '#475569', 3); },
    towel: function () { return R(10, 10, 100, 6, '#94A3B8', 3) + Pa('M24 14 H96 V82 H24Z', '#F472B6') + R(24, 64, 72, 6, '#FBCFE8') + R(24, 74, 72, 3, '#FBCFE8') + Pa('M24 14 H96 V26 H24Z', '#DB2777', ' fill-opacity=".35"') + St('M30 82 v4 M38 82 v4 M46 82 v4 M54 82 v4 M62 82 v4 M70 82 v4 M78 82 v4 M86 82 v4', '#F472B6', 2); },
    scarf: function () { return Pa('M30 14 C50 6 70 6 90 14 C92 22 88 28 82 30 C66 24 54 24 38 30 C32 28 28 22 30 14Z', '#8B5CF6') + Pa('M70 28 L82 30 L90 80 H74Z', '#7C3AED') + St('M72 40 h14 M74 54 h14 M75 68 h14', '#C4B5FD', 3) + St('M76 80 v6 M82 80 v6 M88 80 v6', '#8B5CF6', 2); },
    sock: function () { return Pa('M44 8 H74 V54 C74 60 78 62 84 64 C98 68 100 86 86 86 H50 C40 86 40 76 44 70Z', '#22C55E') + R(44, 8, 30, 10, '#16A34A') + Pa('M84 64 C98 68 100 86 86 86 H76 C80 78 80 70 84 64Z', '#15803D') + St('M48 30 h22 M48 40 h22', '#86EFAC', 3); },
    shelf: function () { return R(8, 60, 104, 8, '#B45309', 2) + R(14, 68, 8, 18, '#92400E') + R(98, 68, 8, 18, '#92400E') + R(18, 22, 12, 38, '#2563EB', 2) + R(31, 28, 10, 32, '#F59E0B', 2) + R(42, 18, 14, 42, '#DC2626', 2) + R(57, 26, 11, 34, '#16A34A', 2) + Pa('M70 60 L78 26 L88 28 L80 60Z', '#7C3AED') + R(88, 34, 12, 26, '#0EA5E9', 2); },
    band: function () { return E(60, 46, 44, 22, 'none', ' stroke="#F59E0B" stroke-width="7"') + St('M20 40 q-10 -2 -14 -8 M100 52 q10 2 14 8', '#D97706', 3); },
    cork: function () { return R(0, 56, 120, 34, '#7DD3FC') + St('M0 56 q15 -5 30 0 t30 0 t30 0 t30 0', '#38BDF8', 3) + St('M60 2 V22', '#64748B', 2) + Pa('M48 30 C48 22 72 22 72 30 V58 C72 66 48 66 48 58Z', '#D6A35C') + R(48, 30, 24, 10, '#DC2626', 3) + St('M60 66 V88', '#64748B', 1.5, ' stroke-dasharray="3 3"'); },
    board: function () { return R(0, 52, 120, 38, '#7DD3FC') + St('M0 52 q15 -5 30 0 t30 0 t30 0 t30 0', '#38BDF8', 3) + R(18, 40, 84, 16, '#FFFFFF', 8, ' stroke="#CBD5E1" stroke-width="2"') + C(36, 48, 3, '#38BDF8') + C(84, 48, 3, '#38BDF8'); },
    raincoat: function () { var s = Pa('M44 10 C44 0 76 0 76 10 L80 20 H40Z', '#FACC15') + Pa('M40 20 H80 L96 40 L88 46 L82 38 L86 86 H34 L38 38 L32 46 L24 40Z', '#FACC15') + St('M60 22 V86', '#CA8A04', 2) + C(56, 34, 2, '#CA8A04') + C(56, 50, 2, '#CA8A04') + C(56, 66, 2, '#CA8A04'); [[14, 14], [104, 22], [20, 66], [102, 70]].forEach(function (d) { s += drop(d[0], d[1], 4); }); return s; },
    umbrella: function () { return Pa('M8 46 C8 14 112 14 112 46 C104 40 94 40 86 46 C78 40 68 40 60 46 C52 40 42 40 34 46 C26 40 16 40 8 46Z', '#DC2626') + Pa('M60 18 C46 24 38 34 34 46 C42 40 52 40 60 46Z', '#EF4444') + Pa('M60 18 C74 24 82 34 86 46 C78 40 68 40 60 46Z', '#B91C1C') + St('M60 16 V78 q0 8 -8 8 q-6 0 -6 -6', '#334155', 3) + drop(20, 6, 4) + drop(100, 4, 4); },
    tank: function () { return R(12, 14, 96, 70, '#E0F2FE', 6, ' stroke="#7DD3FC" stroke-width="3"') + R(15, 26, 90, 55, '#7DD3FC', 4, ' fill-opacity=".7"') + Pa('M44 52 C52 42 68 42 74 52 C68 62 52 62 44 52Z', '#F97316') + Pa('M74 52 L84 44 V60Z', '#F97316') + C(52, 50, 2, '#1E293B') + St('M24 80 q4 -14 0 -24 M96 80 q-4 -10 0 -20', '#16A34A', 3) + C(30, 40, 2.5, '#FFFFFF') + C(34, 33, 2, '#FFFFFF'); },
    glasses: function () { return C(36, 46, 22, '#E0F2FE', ' stroke="#334155" stroke-width="5"') + C(84, 46, 22, '#E0F2FE', ' stroke="#334155" stroke-width="5"') + St('M58 44 q2 -6 4 0', '#334155', 5) + St('M14 42 L4 34 M106 42 L116 34', '#334155', 5) + St('M26 40 l10 -10 M74 40 l10 -10', '#FFFFFF', 3); },
    bridge: function () { return R(0, 66, 120, 24, '#7DD3FC') + R(4, 38, 112, 10, '#64748B', 2) + R(18, 48, 8, 30, '#94A3B8') + R(94, 48, 8, 30, '#94A3B8') + St('M26 48 q34 26 68 0', '#94A3B8', 5) + R(40, 26, 26, 12, '#DC2626', 3) + C(46, 38, 4, '#1E293B') + C(60, 38, 4, '#1E293B'); },
    chair: function () { return R(34, 6, 52, 8, '#C2691B', 3) + R(34, 18, 52, 8, '#C2691B', 3) + R(36, 6, 7, 46, '#92400E', 2) + R(77, 6, 7, 46, '#92400E', 2) + R(28, 48, 64, 9, '#B45309', 3) + R(32, 57, 7, 30, '#92400E', 2) + R(81, 57, 7, 30, '#92400E', 2); },
    spoon: function () { return E(32, 46, 20, 13, '#94A3B8') + E(30, 43, 12, 7, '#E2E8F0') + R(48, 42, 62, 8, '#94A3B8', 4) + St('M56 44 h48', '#E2E8F0', 2); }
  };
  function art(id, cls) { return '<svg class="' + (cls || 'sp-art') + '" viewBox="0 0 120 90" aria-hidden="true">' + (ART[id] ? ART[id]() : '') + '</svg>'; }
  function artIn(id, x, y, k) { return G(x, y, k, ART[id] ? ART[id]() : ''); }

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
     Scene 1 · What is it made of?
     ================================================================= */
  var ROOM = [
    { id: 'window', name: 'window pane', mat: 'glass', hint: 'You can see through it.', more: 'Windows are made of glass so we can see outside.',
      draw: function () { return G(48, 34, 1.75, ART.window()); }, hit: [70, 40, 166, 152], lx: 152, ly: 212 },
    { id: 'chair', name: 'chair', mat: 'wood', hint: 'It is brown and hard, and it came from a tree.', more: 'Chairs can also be made of plastic or metal. The same object can be made of different materials.',
      draw: function () { return G(228, 168, 1.4, ART.chair()); }, hit: [262, 168, 100, 128], lx: 312, ly: 312 },
    { id: 'pot', name: 'cooking pot', mat: 'metal', hint: 'It is shiny, hard and heavy.', more: 'Cooking pots are made of metal.',
      draw: function () { return G(402, 145, .78, ART.pot()); }, hit: [404, 150, 92, 56], lx: 450, ly: 138 },
    { id: 'vase', name: 'vase', mat: 'ceramic', hint: 'It is made from baked clay. It breaks if you drop it.', more: 'Vases and flower pots are made of ceramic.',
      draw: function () { return G(492, 127, .9, ART.vase()); }, hit: [520, 124, 60, 80], lx: 548, ly: 112 },
    { id: 'bottle', name: 'water bottle', mat: 'plastic', hint: 'It is light and does not break when dropped.', more: 'Bottles are often made of plastic.',
      draw: function () { return G(330, 236, .78, ART.bottle()); }, hit: [352, 236, 52, 72], lx: 392, ly: 330 },
    { id: 'boots', name: 'rain boots', mat: 'rubber', hint: 'They bend when you walk and keep your feet dry.', more: 'Rain boots are made of rubber.',
      draw: function () { return G(458, 246, .9, ART.boots()); }, hit: [470, 250, 96, 82], lx: 520, ly: 242 },
    { id: 'towel', name: 'towel', mat: 'fabric', hint: 'It is soft and soaks up water.', more: 'Towels are made of fabric.',
      draw: function () { return G(560, 30, .66, ART.towel()); }, hit: [566, 30, 70, 64], lx: 524, ly: 62 }
  ];
  var roomAns = {}, roomTry = {}, roomSel = null;
  function roomObj(id) { return ROOM.filter(function (o) { return o.id === id; })[0]; }
  function drawRoom() {
    var s = R(0, 0, 640, 240, '#F1F5F9') + R(0, 240, 640, 120, '#E2E8F0') + St('M0 240 H640', '#CBD5E1', 2) +
      R(396, 204, 186, 10, '#CBD5E1', 3) + R(404, 214, 170, 86, '#F8FAFC', 4, ' stroke="#E2E8F0" stroke-width="2"') + St('M489 220 V292', '#E2E8F0', 2) + C(478, 256, 3, '#CBD5E1') + C(500, 256, 3, '#CBD5E1') +
      '';
    ROOM.forEach(function (o) {
      var a = roomAns[o.id], h = o.hit;
      s += '<g class="obj' + (roomSel === o.id ? ' sel' : '') + '" data-o="' + o.id + '" tabindex="0" role="button" aria-label="' + o.name + (a ? ', made of ' + matName(o.mat).toLowerCase() : '') + '">' +
        o.draw() + '<rect class="hit" x="' + h[0] + '" y="' + h[1] + '" width="' + h[2] + '" height="' + h[3] + '" rx="10"/>' +
        (a ? '<g class="mbadge"><rect x="' + (o.lx - 38) + '" y="' + (o.ly - 13) + '" width="76" height="26" rx="13"/><text x="' + o.lx + '" y="' + (o.ly + 5) + '" text-anchor="middle">✓ ' + matName(o.mat) + '</text></g>' : '') +
        '</g>';
    });
    $('#roomSvg').innerHTML = s;
    $('#roomChips').innerHTML = ROOM.map(function (o) {
      return '<button type="button" class="chip-btn" data-o="' + o.id + '" aria-pressed="' + (roomSel === o.id) + '">' + (roomAns[o.id] ? '✓ ' : '') + o.name + '</button>';
    }).join('');
    $('#matStrip').innerHTML = MATS.map(function (m) {
      var found = ROOM.some(function (o) { return roomAns[o.id] && o.mat === m.id; });
      return '<span class="mat-chip' + (found ? ' found' : '') + '">' + swatch(m.id) + m.name + (found ? ' ✓' : '') + '</span>';
    }).join('');
    var done = Object.keys(roomAns).length;
    $('#roomMsg').innerHTML = done === ROOM.length
      ? '<b>All 7 found.</b> Seven objects, seven materials. The object is the thing. The material is what it is made of.'
      : done + ' of 7 found.';
  }
  function pickRoom(id) {
    roomSel = id; paintRoomPanel(); drawRoom();
  }
  function paintRoomPanel(picked) {
    var o = roomObj(roomSel); if (!o) return;
    var h = '<div class="room-pick">' + art(o.id, 'room-art') + '<div><p><b>Object: the ' + o.name + '.</b></p>';
    if (roomAns[o.id]) h += '<p class="fbline ok">✓ <b>Material: ' + matName(o.mat).toLowerCase() + '.</b> ' + o.more + '</p>';
    else {
      h += '<p class="instr">What material is the ' + o.name + ' made of?</p>';
      if (picked) h += '<p class="fbline no">✗ Not ' + matName(picked).toLowerCase() + '. Clue: ' + o.hint + '</p>';
    }
    h += '</div></div>';
    if (!roomAns[o.id]) h += '<div class="mat-pick" role="group" aria-label="Materials">' + MATS.map(function (m) {
      var tried = (roomTry[o.id] || []).indexOf(m.id) >= 0;
      return '<button type="button" class="mat-btn' + (tried ? ' tried' : '') + '" data-m="' + m.id + '"' + (tried ? ' disabled' : '') + '>' + swatch(m.id) + '<span>' + (tried ? '✗ ' : '') + m.name + '</span></button>';
    }).join('') + '</div>';
    $('#roomPanel').innerHTML = h;
  }
  $('#roomSvg').addEventListener('click', function (e) { var g = e.target.closest('.obj'); if (g) pickRoom(g.getAttribute('data-o')); });
  $('#roomSvg').addEventListener('keydown', function (e) {
    var g = e.target.closest('.obj'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pickRoom(g.getAttribute('data-o')); }
  });
  $('#roomChips').addEventListener('click', function (e) { var b = e.target.closest('[data-o]'); if (b) pickRoom(b.getAttribute('data-o')); });
  $('#roomPanel').addEventListener('click', function (e) {
    var b = e.target.closest('[data-m]'); if (!b || !roomSel) return;
    var m = b.getAttribute('data-m'), o = roomObj(roomSel);
    if (m === o.mat) { roomAns[o.id] = true; paintRoomPanel(); }
    else { (roomTry[o.id] = roomTry[o.id] || []).push(m); paintRoomPanel(m); }
    drawRoom();
  });
  drawRoom();
  qset('#qs1', ['q1']);

  /* =================================================================
     Shared test drawings (scenes 2, 3 and 4)
     ================================================================= */
  /* water tank: x, top y of tank, width, height; water surface sits 30 below the top */
  function tank(x, y, w, h) {
    return R(x, y + 30, w, h - 30, '#BAE6FD', 0, ' fill-opacity=".75"') + St('M' + x + ' ' + (y + 30) + ' h' + w, '#38BDF8', 2.5) +
      St('M' + x + ' ' + y + ' V' + (y + h) + ' H' + (x + w) + ' V' + y, '#94A3B8', 3);
  }
  /* things that go in the tank; drawn centred on (0,0) */
  var TANK_OBJ = {
    cork: { name: 'cork', floats: true, w: 22, h: 26, draw: function () { return Pa('M-11 -13 H11 L9 13 H-9Z', '#D6A35C') + C(-3, -4, 1.6, '#B07A35') + C(4, 5, 1.6, '#B07A35'); } },
    styro: { name: 'Styrofoam', floats: true, w: 40, h: 22, draw: function () { return R(-20, -11, 40, 22, '#FFFFFF', 3, ' stroke="#CBD5E1" stroke-width="1.5"') + C(-10, -2, 1.5, '#E2E8F0') + C(4, 4, 1.5, '#E2E8F0') + C(10, -4, 1.5, '#E2E8F0'); } },
    block: { name: 'wooden block', floats: true, w: 36, h: 24, draw: function () { return R(-18, -12, 36, 24, '#C2691B', 3) + St('M-14 -4 q14 -4 28 0 M-14 4 q14 4 28 0', '#92400E', 1.4); } },
    log: { name: 'large wooden log', floats: true, w: 110, h: 34, draw: function () { return R(-55, -17, 104, 34, '#B45309', 6) + E(49, 0, 8, 17, '#D97706') + E(49, 0, 4, 9, 'none', ' stroke="#92400E" stroke-width="1.5"') + St('M-48 -6 h70 M-40 6 h60', '#92400E', 1.5); } },
    spoon: { name: 'metal spoon', floats: false, w: 60, h: 14, draw: function () { return E(-20, 0, 12, 7, '#94A3B8') + R(-10, -3, 40, 6, '#94A3B8', 3) + E(-21, -2, 6, 3, '#E2E8F0'); } },
    nail: { name: 'small steel nail', floats: false, w: 26, h: 8, draw: function () { return R(-11, -2, 22, 4, '#64748B', 1) + R(-13, -4, 3, 8, '#64748B', 1) + Pa('M11 -2 L15 0 L11 2Z', '#64748B'); } },
    marble: { name: 'glass marble', floats: false, w: 18, h: 18, draw: function () { return C(0, 0, 9, '#7DD3FC') + Pa('M-6 2 C-2 -4 4 -2 6 4 C2 0 -2 0 -6 2Z', '#2563EB') + C(-3, -4, 2.2, '#FFFFFF'); } },
    clay: { name: 'clay ball', floats: false, w: 22, h: 22, draw: function () { return C(0, 0, 11, '#C2410C') + C(-4, -4, 3, '#EA580C'); } },
    rock: { name: 'rock', floats: false, w: 32, h: 20, draw: function () { return Pa('M-16 10 C-18 -2 -8 -10 2 -10 C12 -10 18 -2 16 10Z', '#94A3B8') + Pa('M-8 -4 q6 -4 12 -2 q-6 1 -10 4Z', '#CBD5E1'); } }
  };
  /* object k dropped into a tank whose water surface is at sy and bottom at by; p = 0..1 */
  function tankDrop(k, cx, sy, by, p) {
    var o = TANK_OBJ[k], start = sy - 70, endY = o.floats ? sy + o.h * .15 : by - o.h / 2 - 2;
    var e = p < .45 ? ease(seg(p, 0, .45)) : 1, y = lerp(start, sy, e);
    if (p >= .45) y = o.floats ? lerp(sy, endY, ease(seg(p, .45, .7))) + Math.sin(seg(p, .45, 1) * Math.PI * 3) * 3 * (1 - seg(p, .45, 1)) : lerp(sy, endY, ease(seg(p, .45, .95)));
    var s = G(cx, y, 1, o.draw());
    if (p > .44 && p < .8) s += St('M' + (cx - 18) + ' ' + (sy - 3) + ' q-6 -8 -12 -4 M' + (cx + 18) + ' ' + (sy - 3) + ' q6 -8 12 -4', '#38BDF8', 2, ' opacity="' + n(1 - seg(p, .44, .8)) + '"');
    if (!o.floats && p > .5 && p < 1) for (var b = 0; b < 3; b++) s += C(cx - 6 + b * 6, lerp(y, sy, seg(p, .5 + b * .08, 1)), 2.5, '#FFFFFF', ' stroke="#38BDF8" stroke-width="1" opacity="' + n(1 - seg(p, .8, 1)) + '"');
    return s;
  }
  /* a strip held at the left, bent by a hand; amt 0..1; snapped = breaks in two */
  var STRIP = {
    rubber: { name: 'rubber strip', col: '#334155', bends: true },
    fabric: { name: 'fabric strip', col: '#F472B6', bends: true },
    ceramic: { name: 'ceramic tile', col: '#F8FAFC', bends: false },
    glass: { name: 'glass strip', col: '#BAE6FD', bends: false }
  };
  /* a strip held at both ends by two hands, pushed together; flexible strips arch, stiff ones snap in the middle */
  function bendStrip(k, cx, y, len, p) {
    var o = STRIP[k], half = len / 2, e = ease(p), s = '';
    var edge = o.col === '#F8FAFC' ? '#CBD5E1' : null;
    function bar(x1, y1, x2, y2) {
      return (edge ? '<path d="M' + n(x1) + ' ' + n(y1) + ' L' + n(x2) + ' ' + n(y2) + '" stroke="' + edge + '" stroke-width="14"/>' : '') +
        '<path d="M' + n(x1) + ' ' + n(y1) + ' L' + n(x2) + ' ' + n(y2) + '" stroke="' + o.col + '" stroke-width="' + (edge ? 11 : 12) + '"/>';
    }
    if (o.bends) {
      var hw = half * (1 - .3 * e), h = len * .22 * e, lx = cx - hw, rx = cx + hw;
      var d = 'M' + n(lx) + ' ' + y + ' Q' + n(cx) + ' ' + n(y - 2 * h) + ' ' + n(rx) + ' ' + y;
      s += St(d, o.col, 12) + (k === 'fabric' ? St(d, '#FBCFE8', 2, ' stroke-dasharray="3 4"') : '');
      s += fist(lx, y, -1, -e * 30) + fist(rx, y, 1, e * 30);
    } else if (p < .45) {
      var t = ease(p / .45), hw2 = half * (1 - .03 * t), h2 = 5 * t;
      var d2 = 'M' + n(cx - hw2) + ' ' + y + ' Q' + n(cx) + ' ' + n(y - 2 * h2) + ' ' + n(cx + hw2) + ' ' + y;
      s += (edge ? St(d2, edge, 14) : '') + St(d2, o.col, edge ? 11 : 12);
      s += fist(cx - hw2, y, -1, -t * 8) + fist(cx + hw2, y, 1, t * 8);
    } else {
      var f = ease(seg(p, .45, 1)), gap = 6 + 10 * f, ang = 14 + 10 * f, lift = 10 * f, rad = ang * Math.PI / 180;
      var lx2 = cx - gap - half * Math.cos(rad) * .96, ly2 = y + Math.sin(rad) * half * .96 - lift;
      s += bar(lx2, ly2, cx - gap, y - lift) + bar(cx + gap, y - lift, 2 * cx - lx2, ly2);
      s += St('M' + n(cx - 4) + ' ' + n(y - 22 - lift) + ' l5 6 l-5 5 l6 7', '#E11D48', 2.5) + St('M' + n(cx + 10) + ' ' + n(y - 24 - lift) + ' l4 6', '#E11D48', 2.5);
      var chip = edge || o.col;
      s += C(cx - 2, y + 8 + 26 * f, 2.6, chip) + C(cx + 5, y + 12 + 20 * f, 2, chip) + C(cx - 8, y + 6 + 30 * f, 1.8, chip);
      s += fist(lx2, ly2, -1, -ang) + fist(2 * cx - lx2, ly2, 1, ang);
    }
    return s;
  }
  /* a fist holding the end of a strip; dir 1 = right hand, -1 = left hand */
  function fist(x, y, dir, rot) {
    return G(x, y, 1, '<g transform="scale(' + dir + ' 1)">' + R(-2, -13, 24, 26, '#F2C4A0', 10) + R(-8, -12, 12, 8, '#E5AE86', 4) + R(-8, -3, 12, 7, '#E5AE86', 3) + R(-8, 5, 12, 7, '#E5AE86', 3) + '</g>', rot);
  }
  /* a drop of water on a sheet: soaks = fabric/towel style */
  function dripOn(x, y, w, col, soaks, p, label) {
    var s = R(x - w / 2, y, w, 14, col, 3, col === '#F8FAFC' || col === '#FFFFFF' ? ' stroke="#CBD5E1" stroke-width="1.5"' : '');
    if (soaks === 'fabric') s += St('M' + (x - w / 2 + 6) + ' ' + (y + 7) + ' h' + (w - 12), '#FBCFE8', 1.5, ' stroke-dasharray="3 3"');
    s += R(x - 6, y - 92, 12, 30, '#E2E8F0', 3, ' stroke="#94A3B8" stroke-width="1.5"') + R(x - 9, y - 102, 18, 12, '#334155', 5) + Pa('M' + (x - 3) + ' ' + (y - 62) + ' h6 l-1 8 h-4Z', '#94A3B8');
    var fall = ease(seg(p, 0, .45)), dy = lerp(y - 52, y - 7, fall);
    if (p < .45) s += drop(x, dy, 7);
    else if (soaks) {
      var sp = ease(seg(p, .45, 1));
      s += E(x, y + 7, 10 + sp * 26, 4 + sp * 3, '#1E3A8A', ' fill-opacity="' + n(.12 + sp * .2) + '"');
      if (sp < .7) s += E(x, y - 3, 8 * (1 - sp), 5 * (1 - sp), '#38BDF8');
    } else s += E(x, y - 4, 11, 7, '#38BDF8') + E(x - 3, y - 6, 3.5, 2, '#FFFFFF');
    if (label) s += txt(x, y + 32, label, 'sm');
    return s;
  }
  /* torch -> sheet -> screen; amount 2 most, 1 some, 0 none */
  function torchRow(y, sheetCol, amount, p, name) {
    var on = p > 0, beam = ease(seg(p, 0, .5)), after = ease(seg(p, .4, 1));
    var s = R(14, y - 12, 34, 24, '#334155', 5) + Pa('M48 ' + (y - 16) + ' L60 ' + (y - 20) + ' V' + (y + 20) + ' L48 ' + (y + 16) + 'Z', '#475569') + C(57, y, 5, on ? '#FDE68A' : '#94A3B8');
    if (on) s += Pa('M60 ' + (y - 16) + ' L' + n(60 + 100 * beam) + ' ' + (y - 24) + ' V' + (y + 24) + ' L60 ' + (y + 16) + 'Z', '#FDE68A', ' opacity=".75"');
    var op = [0, .35, .8][amount];
    if (on && amount > 0 && after > 0) s += Pa('M168 ' + (y - 24) + ' L' + n(168 + 120 * after) + ' ' + (y - 30) + ' V' + (y + 30) + ' L168 ' + (y + 24) + 'Z', '#FDE68A', ' opacity="' + n(op * .9) + '"');
    s += R(160, y - 30, 10, 60, sheetCol, 2, sheetCol === '#F8FAFC' ? ' stroke="#CBD5E1" stroke-width="1.5"' : '');
    var glow = on && after > .7 ? ['#334155', '#94A3B8', '#FEF3C7'][amount] : '#475569';
    s += R(296, y - 34, 14, 68, glow, 3);
    if (name) s += tag(165, y - 33, name, 'middle');
    return s;
  }
  /* strip hanging from a stand with weights; tears at 'tearAt' weights (0 = never) */
  function hangStrip(x, col, tearAt, p, name, stripe) {
    var shown = Math.min(5, Math.ceil(p * 5.2)), torn = tearAt && shown >= tearAt && p > .25;
    var s = R(x - 34, 26, 68, 10, '#64748B', 3) + R(x - 12, 18, 24, 14, '#475569', 3);
    var fall = torn ? ease(seg(p, .25, .6)) : 0;
    if (!torn) {
      s += R(x - 9, 34, 18, 96, col, 2, col === '#FFFFFF' ? ' stroke="#CBD5E1" stroke-width="1.5"' : '') + (stripe ? St('M' + (x - 5) + ' 40 v86 M' + (x + 3) + ' 40 v86', stripe, 1.2) : '');
      s += St('M' + x + ' 130 v10', '#64748B', 2) + R(x - 14, 140, 28, 4, '#64748B', 2);
      for (var i = 0; i < shown; i++) s += R(x - 13, 144 + i * 13, 26, 11, '#475569', 3) + St('M' + (x - 8) + ' ' + (148 + i * 13) + ' h16', '#64748B', 1.5);
    } else {
      s += R(x - 9, 34, 18, 52, col, 2, ' stroke="#CBD5E1" stroke-width="1.5"') + Pa('M' + (x - 9) + ' 86 l4 6 l4 -5 l4 6 l5 -7 V86Z', col, ' stroke="#CBD5E1" stroke-width="1"');
      var dy = fall * 54;
      s += G(x, 96 + dy, 1, Pa('M-9 0 l4 6 l4 -5 l4 6 l5 -7 V40 H-9Z', col, ' stroke="#CBD5E1" stroke-width="1"') + St('M0 40 v10', '#64748B', 2) + R(-14, 50, 28, 4, '#64748B', 2) + R(-13, 54, 26, 11, '#475569', 3), fall * 18);
      s += St('M' + (x - 14) + ' 86 l-6 -4 M' + (x + 14) + ' 86 l6 -4', '#E11D48', 2.5);
    }
    s += R(x - 40, 212, 80, 6, '#CBD5E1', 3);
    if (name) s += tag(x, 12, name.toUpperCase(), 'middle');
    return s;
  }

  /* =================================================================
     Scene 2 · Five properties
     ================================================================= */
  var PROPS = [
    { id: 'strong', name: 'Strength', ico: 'strong', mean: '<b>Strong</b>: can hold a load <b>without breaking</b>.',
      btn: 'Hang the weights ▶', after: 'The paper tears with one weight. The wood holds all five. <b>Wood is stronger than paper.</b>',
      frame: function (p) { return grid(360, 220) + hangStrip(110, '#FFFFFF', 1, p, 'paper', null) + hangStrip(250, '#C2691B', 0, p, 'wood', '#92400E'); } },
    { id: 'flex', name: 'Flexibility', ico: 'flex', mean: '<b>Flexible</b>: can <b>bend without breaking</b>.',
      btn: 'Bend them ▶', after: 'The rubber strip bends and does not break. The ceramic tile breaks. <b>Rubber is flexible. Ceramic is not.</b>',
      frame: function (p) { return grid(360, 220) + tag(14, 22, 'RUBBER STRIP') + bendStrip('rubber', 180, 84, 200, p) + tag(14, 130, 'CERAMIC TILE') + bendStrip('ceramic', 180, 186, 200, p); } },
    { id: 'float', name: 'Floats or sinks', ico: 'float', mean: '<b>Floats</b>: stays on or near the surface of water. <b>Sinks</b>: goes down to the bottom.',
      btn: 'Drop them in ▶', after: 'The wooden block floats. The metal spoon sinks.',
      frame: function (p) { return grid(360, 220) + tank(40, 70, 280, 130) + tankDrop('block', 120, 100, 200, p) + tankDrop('spoon', 240, 100, 200, p) + (p >= 1 ? pill(120, 52, 84, 'floats') + pill(240, 52, 84, 'sinks') : ''); } },
    { id: 'water', name: 'Waterproof', ico: 'water', mean: '<b>Waterproof</b>: does <b>not soak up</b> water.',
      btn: 'Drip the water ▶', after: 'On plastic, the drop stays on top: <b>plastic is waterproof</b>. The cotton cloth soaks it up: <b>fabric is not waterproof</b>.',
      frame: function (p) { return grid(360, 220) + dripOn(110, 150, 140, '#0EA5E9', false, p, p >= 1 ? 'stays on top' : 'plastic') + dripOn(260, 150, 140, '#F472B6', 'fabric', p, p >= 1 ? 'soaks in' : 'cotton cloth'); } },
    { id: 'light', name: 'Lets light through', ico: 'light', mean: 'A material can let <b>most</b>, <b>some</b> or <b>no</b> light pass through.',
      btn: 'Switch on the torches ▶', after: 'Clear glass lets <b>most</b> light through. Tracing paper lets <b>some</b> through. Wood lets <b>none</b> through.',
      frame: function (p) {
        return grid(360, 220) + torchRow(46, '#BAE6FD', 2, p, 'CLEAR GLASS') + torchRow(116, '#F1F5F9', 1, p, 'TRACING PAPER') + torchRow(186, '#C2691B', 0, p, 'WOOD') +
          (p >= 1 ? pill(336, 46, 44, 'most') + pill(336, 116, 44, 'some') + pill(336, 186, 44, 'none') : '');
      } }
  ];
  var propSel = null, propSeen = {}, propDone = {};
  function paintProps() {
    $('#propBtns').innerHTML = PROPS.map(function (c) {
      return '<button type="button" class="btn prop-btn" data-c="' + c.id + '" aria-pressed="' + (propSel === c.id) + '">' + icon(c.ico) + '<span>' + c.name + '</span>' + (propSeen[c.id] ? '<span class="tick">✓</span>' : '') + '</button>';
    }).join('');
    var nseen = Object.keys(propDone).length;
    $('#propSeen').innerHTML = nseen >= PROPS.length ? '<b>All five seen.</b>' : 'You have seen ' + nseen + ' of 5.';
  }
  function paintPropPanel(play) {
    var c = PROPS.filter(function (x) { return x.id === propSel; })[0]; if (!c) return;
    $('#propPanel').innerHTML = '<h4>' + c.name + '</h4><p>' + c.mean + '</p>' +
      '<div class="row"><button type="button" class="btn small primary" data-play="1">' + (propDone[c.id] ? 'Again ↻' : c.btn) + '</button></div>' +
      '<div class="stage prop-stage viewer"><svg id="propSvg" viewBox="0 0 360 220" role="img" aria-label="' + esc(c.name) + ' test">' + c.frame(propDone[c.id] ? 1 : 0) + '</svg></div>' +
      '<p class="stage-msg" id="propMsg" aria-live="polite">' + (propDone[c.id] && !play ? c.after : '') + '</p>';
    if (play) runAnim(2600, function (p) { var el = $('#propSvg'); if (el) el.innerHTML = c.frame(p); }, function () {
      propDone[c.id] = 1; var m = $('#propMsg'); if (m) m.innerHTML = c.after; paintProps();
    });
  }
  $('#propBtns').addEventListener('click', function (e) { var b = e.target.closest('[data-c]'); if (b) { propSel = b.getAttribute('data-c'); propSeen[propSel] = 1; stopAnim(); paintPropPanel(false); paintProps(); } });
  $('#propPanel').addEventListener('click', function (e) { if (e.target.closest('[data-play]')) paintPropPanel(true); });
  paintProps();
  qset('#qs2', ['q2', 'q3']);

  /* =================================================================
     Scene 3 · Test bench
     ================================================================= */
  var BENCH = [
    { id: 'strong', name: 'Strength', ico: 'strong', how: 'Hang weights on a strip, one at a time, until it breaks.',
      items: [
        { id: 'paper', name: 'paper', res: 'tears with 1 weight', ok: false },
        { id: 'wood', name: 'wood', res: 'holds all 5 weights', ok: true },
        { id: 'metal', name: 'metal', res: 'holds all 5 weights', ok: true }
      ],
      draw: function (it, p) { var c = { paper: ['#FFFFFF', null, 1], wood: ['#C2691B', '#92400E', 0], metal: ['#A6B3C3', '#E2E8F0', 0] }[it.id]; return grid(360, 230) + hangStrip(180, c[0], c[2], p, it.name, c[1]) + (p >= 1 ? pill(290, 110, 116, it.ok ? 'strong' : 'not strong') : ''); } },
    { id: 'flex', name: 'Flexibility', ico: 'flex', how: 'Bend each strip and see if it breaks.',
      items: [
        { id: 'rubber', name: 'rubber', res: 'bends, does not break', ok: true },
        { id: 'fabric', name: 'fabric', res: 'bends, does not break', ok: true },
        { id: 'ceramic', name: 'ceramic', res: 'breaks', ok: false },
        { id: 'glass', name: 'glass', res: 'breaks', ok: false }
      ],
      draw: function (it, p) { return grid(360, 230) + tag(14, 22, STRIP[it.id].name.toUpperCase()) + bendStrip(it.id, 180, 140, 220, p) + (p >= 1 ? pill(180, 206, 140, it.ok ? 'flexible' : 'not flexible') : ''); } },
    { id: 'float', name: 'Floats or sinks', ico: 'float', how: 'Put each object in the tank of water.',
      items: ['cork', 'styro', 'block', 'log', 'spoon', 'nail', 'marble', 'clay', 'rock'].map(function (k) { var o = TANK_OBJ[k]; return { id: k, name: o.name, res: o.floats ? 'floats' : 'sinks', ok: o.floats }; }),
      draw: function (it, p) { return grid(360, 230) + tank(30, 76, 300, 140) + tankDrop(it.id, 180, 106, 216, p) + (p >= 1 ? pill(180, 40, 90, it.ok ? 'floats' : 'sinks') : ''); } },
    { id: 'water', name: 'Waterproof', ico: 'water', how: 'Drip one drop of water on each material. Does it soak in?',
      items: [
        { id: 'plastic', name: 'plastic', res: 'stays on top: waterproof', ok: true, col: '#0EA5E9' },
        { id: 'rubber', name: 'rubber', res: 'stays on top: waterproof', ok: true, col: '#334155' },
        { id: 'glass', name: 'glass', res: 'stays on top: waterproof', ok: true, col: '#BAE6FD' },
        { id: 'cotton', name: 'cotton fabric', res: 'soaks in: not waterproof', ok: false, col: '#F472B6' }
      ],
      draw: function (it, p) { return grid(360, 230) + dripOn(180, 160, 200, it.col, it.ok ? false : 'fabric', p, it.name) + (p >= 1 ? pill(180, 214, 150, it.ok ? 'waterproof' : 'soaks up water') : ''); } },
    { id: 'light', name: 'Lets light through', ico: 'light', how: 'Shine a torch through each sheet. How bright is the screen?',
      items: [
        { id: 'cglass', name: 'clear glass', amt: 2, col: '#BAE6FD' },
        { id: 'wrap', name: 'clear plastic food wrap', amt: 2, col: '#E0F2FE' },
        { id: 'frost', name: 'frosted glass', amt: 1, col: '#E2E8F0' },
        { id: 'trace', name: 'tracing paper', amt: 1, col: '#F1F5F9' },
        { id: 'wood', name: 'wood', amt: 0, col: '#C2691B' },
        { id: 'rubber', name: 'rubber', amt: 0, col: '#334155' },
        { id: 'metal', name: 'metal', amt: 0, col: '#A6B3C3' }
      ].map(function (it) { it.res = ['dark: no light', 'dim: some light', 'bright: most light'][it.amt]; it.ok = it.amt; return it; }),
      draw: function (it, p) { return grid(360, 230) + G(0, 2, 1, torchRow(110, it.col, it.amt, p, it.name.toUpperCase())) + tag(303, 164, 'SCREEN', 'middle') + (p >= 1 ? pill(180, 200, 150, ['no light', 'some light', 'most light'][it.amt]) : ''); } }
  ];
  var bTab = 'strong', bSel = {}, bRes = {};
  BENCH.forEach(function (b) { bRes[b.id] = {}; });
  function bench(id) { return BENCH.filter(function (b) { return b.id === id; })[0]; }
  function paintBench() {
    var B = bench(bTab), sel = bSel[bTab], it = B.items.filter(function (x) { return x.id === sel; })[0];
    $('#benchTabs').innerHTML = BENCH.map(function (b) {
      var all = b.items.every(function (x) { return bRes[b.id][x.id]; });
      return '<button type="button" role="tab" class="lab-tab' + (b.id === bTab ? ' cur' : '') + '" data-tab="' + b.id + '" aria-selected="' + (b.id === bTab) + '">' + icon(b.ico) + '<span>' + b.name + '</span>' + (all ? '<span class="tick">✓</span>' : '') + '</button>';
    }).join('');
    $('#benchHow').innerHTML = '<b>Test:</b> ' + B.how;
    $('#benchMats').innerHTML = B.items.map(function (x) {
      return '<button type="button" class="chip-btn' + (bRes[bTab][x.id] ? ' done' : '') + '" data-it="' + x.id + '" aria-pressed="' + (x.id === sel) + '">' + (bRes[bTab][x.id] ? '✓ ' : '') + x.name + '</button>';
    }).join('');
    if (!it) $('#benchSvg').innerHTML = grid(360, 230) + txt(180, 120, 'Tap a material to test it');
    var log = B.items.filter(function (x) { return bRes[bTab][x.id]; });
    var h = '<h4 class="mini">My results · ' + B.name + '</h4>';
    h += log.length ? '<div class="scroll"><table class="data"><thead><tr><th scope="col">Material</th><th scope="col">Result</th></tr></thead><tbody>' +
      log.map(function (x) { return '<tr><th scope="row">' + x.name + '</th><td class="rowname">' + x.res + '</td></tr>'; }).join('') + '</tbody></table></div>' : '<p class="muted">No results yet.</p>';
    if (bTab === 'float' && bRes.float.log && bRes.float.nail) h += '<p class="fbline ok"><b>The big log floats and the tiny nail sinks.</b> Whether something floats depends on what it is made of, not on how big it is.</p>';
    if (bTab === 'flex' && log.length === B.items.length) h += '<p class="fbline ok"><b>Rubber and fabric bend without breaking: they are flexible.</b> Ceramic and glass break when bent: they are not flexible.</p>';
    if (bTab === 'light' && log.length === B.items.length) h += '<p class="fbline ok"><b>Most light:</b> clear glass, food wrap. <b>Some light:</b> frosted glass, tracing paper. <b>No light:</b> wood, rubber, metal.</p>';
    $('#benchLog').innerHTML = h;
  }
  function runBench(id) {
    var B = bench(bTab), it = B.items.filter(function (x) { return x.id === id; })[0];
    bSel[bTab] = id; paintBench();
    $('#benchMsg').innerHTML = '';
    var tabAt = bTab;
    runAnim(2400, function (p) { $('#benchSvg').innerHTML = B.draw(it, p); }, function () {
      if (bTab !== tabAt) return;
      bRes[tabAt][id] = true;
      $('#benchMsg').innerHTML = '<p class="fbline res"><span class="ev-badge">Result</span> <b>' + it.name.charAt(0).toUpperCase() + it.name.slice(1) + ':</b> ' + it.res + '.</p>';
      paintBench();
    });
  }
  $('#benchTabs').addEventListener('click', function (e) { var b = e.target.closest('[data-tab]'); if (b) { stopAnim(); bTab = b.getAttribute('data-tab'); $('#benchMsg').innerHTML = ''; paintBench(); var sel = bSel[bTab], B = bench(bTab), it = B.items.filter(function (x) { return x.id === sel; })[0]; if (it) $('#benchSvg').innerHTML = B.draw(it, 1); } });
  $('#benchMats').addEventListener('click', function (e) { var b = e.target.closest('[data-it]'); if (b) runBench(b.getAttribute('data-it')); });
  paintBench();
  qset('#qs3', ['q4', 'q5']);

  /* =================================================================
     Scene 4 · Predict, then test
     ================================================================= */
  var ROUNDS = [
    { title: 'Round 1 · The log and the nail', setup: 'A big wooden log and a small steel nail are dropped into a tank of water.',
      opts: ['The log sinks. The nail floats.', 'Both sink.', 'The log floats. The nail sinks.'], ans: 2,
      result: 'The big log floats and the small nail sinks. <b>What it is made of decides, not its size.</b>',
      draw: function (p) { return grid(480, 220) + tank(30, 60, 420, 150) + tankDrop('log', 150, 90, 210, p) + tankDrop('nail', 340, 90, 210, p) + tag(150, 30, 'BIG WOODEN LOG', 'middle') + tag(340, 30, 'SMALL STEEL NAIL', 'middle'); } },
    { title: 'Round 2 · Towel or rubber mat?', setup: 'One drop of water falls on a cotton towel. Another falls on a rubber mat.',
      opts: ['The drop soaks into the towel. It stays on top of the rubber mat.', 'Both soak it up.', 'The drop soaks into the rubber mat. It stays on top of the towel.'], ans: 0,
      result: 'The towel soaks up the water. The rubber mat does not. <b>Rubber is waterproof. Fabric soaks up water.</b>',
      draw: function (p) { return grid(480, 220) + dripOn(140, 160, 180, '#F472B6', 'fabric', p, 'cotton towel') + dripOn(340, 160, 180, '#334155', false, p, 'rubber mat'); } },
    { title: 'Round 3 · Tracing paper', setup: 'A torch shines on a sheet of tracing paper. There is a screen behind it.',
      opts: ['The screen is bright: most light gets through.', 'The screen is dim: some light gets through.', 'The screen is dark: no light gets through.'], ans: 1,
      result: 'The screen is dim. <b>Tracing paper lets some light through.</b>',
      draw: function (p) { return grid(480, 220) + G(60, 0, 1, torchRow(110, '#F1F5F9', 1, p, 'TRACING PAPER')) + tag(363, 164, 'SCREEN', 'middle'); } },
    { title: 'Round 4 · Bend test', setup: 'You bend a ceramic tile and a rubber strip.',
      opts: ['Both break.', 'Both bend without breaking.', 'The tile bends. The rubber breaks.', 'The tile breaks. The rubber bends without breaking.'], ans: 3,
      result: 'The tile breaks. The rubber bends without breaking. <b>Rubber is flexible. Ceramic is not.</b>',
      draw: function (p) { return grid(480, 220) + tag(20, 24, 'CERAMIC TILE') + bendStrip('ceramic', 240, 84, 240, p) + tag(20, 130, 'RUBBER STRIP') + bendStrip('rubber', 240, 190, 240, p); } }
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
  leave.s4 = function () { if (prDone && !prEnd) { prEnd = true; paintPredict(); } };
  paintPredict();
  qset('#qs4', ['q6', 'q7']);

  /* =================================================================
     Scene 5 · Seven materials
     ================================================================= */
  var MATINFO = {
    wood: { props: [['✓', 'strong'], ['✓', 'most wood floats']], uses: 'benches, chairs, cardboard, paper', arts: ['bench', 'box'] },
    metal: { props: [['✓', 'strong'], ['✗', 'sinks']], uses: 'electric wires, cooking pots, spoons', arts: ['pot', 'wire'] },
    ceramic: { props: [['✗', 'not flexible: breaks when bent'], ['✗', 'sinks']], uses: 'vases, flower pots, bricks', arts: ['vase', 'flowerpot'] },
    rubber: { props: [['✓', 'flexible'], ['✓', 'waterproof'], ['✗', 'lets no light through']], uses: 'gloves, erasers, rain boots, tyres', arts: ['boots', 'tyre'] },
    glass: { props: [['✓', 'clear glass lets most light through'], ['✓', 'waterproof'], ['✗', 'not flexible: breaks when bent'], ['✗', 'sinks']], uses: 'windows, laboratory beakers', arts: ['window', 'beaker'] },
    plastic: { props: [['✓', 'waterproof'], ['', 'different plastics let most, some or no light through']], uses: 'bottles, bags, chairs; Styrofoam cups (Styrofoam floats)', arts: ['bottle', 'cup'] },
    fabric: { props: [['✓', 'flexible'], ['✗', 'not waterproof: soaks up water']], uses: 'towels, scarves, socks, clothes, jackets', arts: ['towel', 'scarf'] }
  };
  var matSel = null, matSeen = {};
  function paintMats() {
    $('#matBtns').innerHTML = MATS.map(function (m) {
      return '<button type="button" class="mat-btn big" data-mat="' + m.id + '" aria-pressed="' + (matSel === m.id) + '">' + swatch(m.id) + '<span>' + m.name + '</span>' + (matSeen[m.id] ? '<span class="tick">✓</span>' : '') + '</button>';
    }).join('');
    var k = Object.keys(matSeen).length;
    $('#matSeen').innerHTML = k >= 7 ? '<b>All 7 looked at.</b>' : 'You have looked at ' + k + ' of 7.';
    if (!matSel) return;
    var I = MATINFO[matSel];
    $('#matPanel').innerHTML = '<div class="vgrid"><div class="stage viewer"><svg viewBox="0 0 260 120" role="img" aria-label="Objects made of ' + matName(matSel).toLowerCase() + '">' +
      R(0, 0, 260, 120, '#F8FAFC') + artIn(I.arts[0], 8, 12, 1) + artIn(I.arts[1], 132, 12, 1) + '</svg></div>' +
      '<div><h4>' + swatch(matSel) + ' ' + matName(matSel) + '</h4><ul class="prop-list">' + I.props.map(function (p) {
        return '<li class="' + (p[0] === '✓' ? 'yes' : p[0] === '✗' ? 'no' : '') + '"><span class="ev-badge">' + (p[0] || '•') + '</span>' + p[1] + '</li>';
      }).join('') + '</ul><p><b>Used for:</b> ' + I.uses + '.</p></div></div>';
  }
  $('#matBtns').addEventListener('click', function (e) { var b = e.target.closest('[data-mat]'); if (b) { matSel = b.getAttribute('data-mat'); matSeen[matSel] = 1; paintMats(); } });
  paintMats();
  qset('#qs5', ['q8']);

  /* =================================================================
     Scene 6 · Design challenge
     ================================================================= */
  var NEED = { water: 'waterproof', flex: 'flexible', float: 'able to float', strong: 'strong', light: 'able to let most light through' };
  var LACK = { water: 'is not waterproof', flex: 'is not flexible', float: 'does not float', strong: 'is not strong', light: 'does not let most light through' };
  var JOBS = [
    { id: 'coat', name: 'Raincoat', needs: ['water', 'flex'], why: 'It must keep you dry, and bend when you move your arms.',
      opts: {
        plastic: { has: { water: 1, flex: 1 }, res: 'The rain runs off, and the coat bends as you move. You stay dry.' },
        fabric: { has: { water: 0, flex: 1 }, res: 'The coat soaks up the rain. You get wet.' },
        glass: { has: { water: 1, flex: 0 }, res: 'The rain runs off, but the coat cracks when you bend your arm.' },
        wood: { has: { water: null, flex: 0 }, res: 'The coat cannot bend. You cannot move your arms.' }
      } },
    { id: 'raft', name: 'Toy raft', needs: ['float', 'strong'], why: 'It must float, and hold the toy without breaking.',
      opts: {
        wood: { has: { float: 1, strong: 1 }, res: 'The raft floats and holds the toy.' },
        metal: { has: { float: 0, strong: 1 }, res: 'The flat metal sheet is strong, but it sinks.' },
        glass: { has: { float: 0, strong: null }, res: 'The glass sheet sinks.' },
        ceramic: { has: { float: 0, strong: null }, res: 'The ceramic tile sinks.' }
      } },
    { id: 'win', name: 'Window', needs: ['light', 'water'], why: 'You must see outside clearly, and the rain must stay out.',
      opts: {
        glass: { has: { light: 1, water: 1 }, res: 'Most light comes in, and the rain stays out.' },
        wood: { has: { light: 0, water: 1 }, res: 'No light comes in. The room is dark.' },
        metal: { has: { light: 0, water: 1 }, res: 'No light comes in. The room is dark.' },
        fabric: { has: { light: 0, water: 0 }, res: 'The cloth soaks up the rain, and you cannot see outside clearly.' }
      } },
    { id: 'boot', name: 'Rain boots', needs: ['water', 'flex'], why: 'They must keep your feet dry, and bend when you walk.',
      opts: {
        rubber: { has: { water: 1, flex: 1 }, res: 'The boots bend as you walk and keep your feet dry.' },
        fabric: { has: { water: 0, flex: 1 }, res: 'The boots soak up the puddle water. Your feet get wet.' },
        ceramic: { has: { water: 1, flex: 0 }, res: 'The boots crack when your foot bends.' },
        glass: { has: { water: 1, flex: 0 }, res: 'The boots crack when your foot bends.' }
      } }
  ];
  var job = 'coat', jobPick = {}, jobDone = {}, jobTried = {}, jobShown = {};
  function J() { return JOBS.filter(function (j) { return j.id === job; })[0]; }
  function jobOk(j, m) { return j.needs.every(function (k) { return j.opts[m].has[k] === 1; }); }
  /* the job picture for material m at progress p (m null = empty outline) */
  function matFill(m) { return { wood: '#C2691B', metal: '#A6B3C3', glass: '#BAE6FD', plastic: '#FACC15', fabric: '#F472B6', rubber: '#334155', ceramic: '#F8FAFC' }[m] || '#E2E8F0'; }
  function drawJob(j, m, p) {
    var s = grid(360, 240), f = matFill(m), ok = m ? jobOk(j, m) : false, o = m ? j.opts[m] : null, st = m === 'ceramic' ? ' stroke="#CBD5E1" stroke-width="2"' : '';
    if (j.id === 'coat' || j.id === 'boot') {
      for (var d = 0; d < 14; d++) { var dx = (d * 53) % 340 + 10, dy = ((d * 37) % 200 + p * 260) % 240; s += drop(dx, dy, 3.5, '#7DD3FC'); }
    }
    if (j.id === 'coat') {
      var arm = m && o.has.flex ? Math.sin(p * Math.PI * 3) * 26 : 0;
      s += C(180, 44, 18, '#F2C4A0') + Pa('M162 40 C162 16 198 16 198 40 L204 56 H156Z', f, st);
      s += Pa('M150 58 H210 L214 196 H146Z', f, st) + St('M180 62 V196', 'rgba(0,0,0,.18)', 2);
      s += G(150, 66, 1, R(-14, -6, 18, 80, f, 8, st), 14 + arm) + G(210, 66, 1, R(-4, -6, 18, 80, f, 8, st), -14 - arm);
      s += R(152, 196, 18, 30, '#334155', 4) + R(190, 196, 18, 30, '#334155', 4);
      if (m && p > .5) {
        if (o.has.water === 0) s += E(180, 130, 30 * seg(p, .5, 1), 46 * seg(p, .5, 1), '#1E3A8A', ' fill-opacity=".22"') + drop(170, 210 + 12 * seg(p, .6, 1), 4) + drop(192, 214 + 10 * seg(p, .7, 1), 4);
        if (!o.has.flex && m !== 'wood') s += St('M164 84 l10 12 l-8 8 l12 14 M196 120 l-10 10 l8 6', '#E11D48', 3);
        if (m === 'wood') s += tag(180, 236, 'CANNOT BEND', 'middle');
      }
    } else if (j.id === 'raft') {
      var sy = 140, sink = m && !o.has.float ? ease(seg(p, .2, .9)) : 0, bob = m && o.has.float ? Math.sin(p * Math.PI * 4) * 3 : 0;
      s += R(0, sy, 360, 100, '#BAE6FD', 0, ' fill-opacity=".8"') + St('M0 ' + sy + ' q22 -6 45 0 t45 0 t45 0 t45 0 t45 0 t45 0 t45 0 t45 0', '#38BDF8', 2.5);
      var ry = sy - 6 + bob + sink * 80;
      s += R(110, ry - 8, 140, 16, f, 3, st) + (m === 'wood' ? St('M120 ' + n(ry - 2) + ' h120 M120 ' + n(ry + 3) + ' h120', '#92400E', 1.3) : '');
      s += G(180, ry - 8, 1, R(-16, -34, 32, 34, '#DC2626', 6) + C(0, -44, 11, '#FACC15') + C(-4, -46, 1.8, '#1E293B') + C(4, -46, 1.8, '#1E293B'));
      if (sink > .1) for (var b = 0; b < 4; b++) s += C(150 + b * 20, lerp(ry, sy, seg(p, .3 + b * .1, 1)), 3, '#FFFFFF', ' stroke="#38BDF8" stroke-width="1"');
    } else if (j.id === 'win') {
      var amt = m ? (o.has.light ? 2 : 0) : 0;
      s += R(0, 0, 360, 240, amt === 2 && p > .3 ? '#FFFBEB' : (m && p > .3 ? '#CBD5E1' : '#F1F5F9'));
      s += R(36, 40, 120, 110, '#E2E8F0', 4) + R(46, 50, 100, 90, f, 2, st) + (m === 'glass' ? St('M60 120 l40 -40 M80 128 l30 -30', '#FFFFFF', 4) : '') + (m === 'fabric' ? St('M56 50 v90 M70 50 v90 M84 50 v90 M98 50 v90 M112 50 v90 M126 50 v90', '#FBCFE8', 1.5) : '');
      s += C(26, 26, 14, '#FBBF24');
      if (amt === 2 && p > .3) s += Pa('M146 52 L330 120 V230 L146 140Z', '#FDE68A', ' opacity="' + n(.55 * seg(p, .3, .7)) + '"');
      for (var rd = 0; rd < 6; rd++) s += drop(54 + rd * 16, ((rd * 29 + p * 180) % 60) + 20, 3, '#7DD3FC');
      if (m === 'fabric' && p > .5) s += drop(96, 150 + 30 * seg(p, .5, 1), 4) + drop(118, 150 + 24 * seg(p, .6, 1), 4) + E(100, 196, 26 * seg(p, .6, 1), 5, '#38BDF8', ' fill-opacity=".5"');
      s += R(0, 196, 360, 44, '#E2E8F0') + R(230, 150, 90, 46, '#94A3B8', 4);
    } else {
      var bend = m && o.has.flex ? Math.abs(Math.sin(p * Math.PI * 2)) * 18 : 0;
      s += E(180, 214, 150, 12, '#7DD3FC', ' fill-opacity=".7"');
      s += Pa('M146 60 H196 V160 L' + n(250 - bend * .4) + ' ' + n(170 + bend * .5) + ' C266 176 266 206 250 210 H146Z', f, st) + R(140, 52, 62, 14, f, 4, st);
      s += R(144, 206, 112, 8, '#1E293B', 3);
      if (m && p > .5) {
        if (o.has.water === 0) s += E(196, 180, 40 * seg(p, .5, 1), 22 * seg(p, .5, 1), '#1E3A8A', ' fill-opacity=".22"');
        if (!o.has.flex) s += St('M200 160 l10 10 l-8 8 l12 12', '#E11D48', 3);
      }
    }
    if (m && p >= 1) s += pill(180, 20, 120, ok ? '✓ it works' : '✗ it fails', ok ? 'ok' : 'no');
    return s;
  }
  function paintJob(play) {
    var j = J(), m = jobPick[job];
    $('#jobTabs').innerHTML = JOBS.map(function (x) {
      return '<button type="button" class="chip-btn" data-job="' + x.id + '" aria-pressed="' + (x.id === job) + '">' + (jobDone[x.id] ? '✓ ' : '') + x.name + '</button>';
    }).join('');
    $('#jobNeeds').innerHTML = '<h4 class="mini">The job · ' + j.name + '</h4><p class="job-why">' + j.why + '</p><ul class="needs">' + j.needs.map(function (k) {
      var shown = jobShown[job] && m, has = shown ? j.opts[m].has[k] : null;
      return '<li class="' + (has === 1 ? 'yes' : has === 0 ? 'no' : '') + '"><span class="ev-badge">' + (has === 1 ? '✓' : has === 0 ? '✗' : shown ? '–' : '?') + '</span>' + icon(k) + '<span>must be <b>' + NEED[k] + '</b>' + (shown && has == null ? ' <span class="muted small">(not checked)</span>' : '') + '</span></li>';
    }).join('') + '</ul>';
    $('#jobMats').innerHTML = Object.keys(j.opts).map(function (k) {
      var tried = (jobTried[job] || []).indexOf(k) >= 0, good = tried && jobOk(j, k);
      return '<button type="button" class="mat-btn' + (tried && !good ? ' tried' : '') + '" data-jm="' + k + '" aria-pressed="' + (m === k) + '">' + swatch(k) + '<span>' + (tried ? (good ? '✓ ' : '✗ ') : '') + matName(k) + '</span></button>';
    }).join('');
    $('#jobRun').disabled = !m;
    if (!play) $('#jobSvg').innerHTML = drawJob(j, jobShown[job] ? m : m || null, jobShown[job] ? 1 : 0);
    var solved = Object.keys(jobDone).length;
    $('#jobScore').innerHTML = '<span class="score-pill">Jobs done: ' + solved + ' / ' + JOBS.length + '</span>' + (solved === JOBS.length ? ' <span class="muted">All done. Each job needed every property on its list.</span>' : '');
  }
  $('#jobTabs').addEventListener('click', function (e) { var b = e.target.closest('[data-job]'); if (b) { stopAnim(); job = b.getAttribute('data-job'); $('#jobMsg').innerHTML = ''; paintJob(false); } });
  $('#jobMats').addEventListener('click', function (e) {
    var b = e.target.closest('[data-jm]'); if (!b) return;
    stopAnim(); jobPick[job] = b.getAttribute('data-jm'); jobShown[job] = false; $('#jobMsg').innerHTML = ''; paintJob(false);
  });
  $('#jobRun').addEventListener('click', function () {
    var j = J(), m = jobPick[job]; if (!m) return;
    var at = job;
    jobShown[job] = false; paintJob(true);
    runAnim(2600, function (p) { $('#jobSvg').innerHTML = drawJob(j, m, p); }, function () {
      if (job !== at) return;
      jobShown[at] = true;
      (jobTried[at] = jobTried[at] || []).indexOf(m) < 0 && jobTried[at].push(m);
      var ok = jobOk(j, m), miss = j.needs.filter(function (k) { return j.opts[m].has[k] === 0; }).map(function (k) { return LACK[k]; });
      if (ok) jobDone[at] = true;
      $('#jobMsg').innerHTML = '<p class="fbline ' + (ok ? 'ok' : 'no') + '">' + (ok ? '✓ <b>It works.</b> ' : '✗ <b>It fails.</b> ') + j.opts[m].res +
        (ok ? ' ' + matName(m) + ' has every property the job needs.' : ' ' + matName(m) + ' ' + miss.join(' and ') + '. Try another material.') + '</p>';
      paintJob(false);
    });
  });
  leave.s6 = function () { paintJob(false); };
  paintJob(false);
  qset('#qs6', ['q9', 'q10']);

  /* =================================================================
     Scene 7 · Mystery material
     ================================================================= */
  var CASES = [
    { id: 'A', ans: 'rubber', cands: ['fabric', 'rubber', 'glass', 'wood'], obj: 'an eraser',
      clues: [['flex', 'It bends without breaking.'], ['water', 'A drop of water stays on top. It does not soak in.'], ['light', 'No light passes through it.']] },
    { id: 'B', ans: 'glass', cands: ['wood', 'ceramic', 'glass', 'metal'], obj: 'a laboratory beaker',
      clues: [['light', 'Most light passes through it.'], ['flex', 'It breaks when bent.'], ['float', 'It sinks in water.']] },
    { id: 'C', ans: 'fabric', cands: ['rubber', 'plastic', 'wood', 'fabric'], obj: 'a scarf',
      clues: [['flex', 'It bends without breaking.'], ['water', 'A drop of water soaks into it.']] },
    { id: 'D', ans: 'wood', cands: ['wood', 'metal', 'glass', 'fabric'], obj: 'a bench seat',
      clues: [['strong', 'It holds heavy loads without breaking.'], ['float', 'It floats in water.'], ['light', 'No light passes through it.']] },
    { id: 'E', ans: 'metal', cands: ['wood', 'glass', 'metal', 'fabric'], obj: 'a cooking pot',
      clues: [['strong', 'It holds heavy loads without breaking.'], ['light', 'No light passes through it.'], ['float', 'It sinks in water.']] },
    { id: 'F', ans: 'ceramic', cands: ['rubber', 'glass', 'wood', 'ceramic'], obj: 'a flower pot',
      clues: [['flex', 'It breaks when bent.'], ['light', 'No light passes through it.'], ['float', 'It sinks in water.']] }
  ];
  /* what each candidate would show for each clue, used to say which clue rules it out */
  var FACT = {
    rubber: { flex: 'Rubber bends without breaking.', water: 'Rubber is waterproof.', light: 'Rubber lets no light through.', float: null, strong: null },
    fabric: { flex: 'Fabric bends without breaking.', water: 'Fabric soaks up water.', light: null, float: null, strong: 'Fabric cannot hold heavy loads.' },
    glass: { flex: 'Glass breaks when bent.', water: 'Glass is waterproof.', light: 'Clear glass lets most light through.', float: 'Glass sinks.', strong: null },
    wood: { flex: 'Wood is not flexible.', water: null, light: 'Wood lets no light through.', float: 'Most wood floats.', strong: 'Wood is strong.' },
    metal: { flex: null, water: 'Metal is waterproof.', light: 'Metal lets no light through.', float: 'Metal sinks.', strong: 'Metal is strong.' },
    plastic: { flex: null, water: 'Plastic is waterproof.', light: null, float: null, strong: null },
    ceramic: { flex: 'Ceramic breaks when bent.', water: null, light: 'Ceramic lets no light through.', float: 'Ceramic sinks.', strong: null }
  };
  /* the clue that rules out a wrong candidate (first opened clue it contradicts) */
  var RULEOUT = {
    A: { fabric: 1, glass: 0, wood: 0 }, B: { wood: 0, ceramic: 0, metal: 0 }, C: { rubber: 1, plastic: 1, wood: 0 },
    D: { metal: 1, glass: 1, fabric: 0 }, E: { wood: 2, glass: 1, fabric: 0 }, F: { rubber: 0, glass: 1, wood: 2 }
  };
  var mys = 'A', mysOpen = {}, mysWrong = {}, mysSolved = {};
  CASES.forEach(function (c) { mysOpen[c.id] = 1; mysWrong[c.id] = []; });
  function K() { return CASES.filter(function (c) { return c.id === mys; })[0]; }
  function stars(c) { var used = mysOpen[c.id] + mysWrong[c.id].length; return Math.max(1, 4 - used); }
  function drawMys(c) {
    var s = grid(320, 200) + tag(12, 20, 'CASE ' + c.id);
    if (mysSolved[c.id]) {
      s += artIn({ rubber: 'eraser', glass: 'beaker', fabric: 'scarf', wood: 'bench', metal: 'pot', ceramic: 'flowerpot' }[c.ans], 70, 26, 1.5) +
        pill(160, 184, 170, matName(c.ans) + ': ' + c.obj, 'ok');
    } else {
      s += G(160, 104, 1, R(-56, -52, 112, 104, '#E2E8F0', 14) + R(-56, -52, 112, 20, '#CBD5E1', 14) + '<text class="mysq" x="0" y="26" text-anchor="middle">?</text>');
      s += tag(160, 186, 'SAMPLE ' + c.id + ' · MATERIAL UNKNOWN', 'middle');
    }
    return s;
  }
  function paintMys() {
    var c = K(), open = mysOpen[c.id], solved = mysSolved[c.id];
    $('#mysCases').innerHTML = CASES.map(function (x) {
      return '<button type="button" class="spec-btn' + (x.id === mys ? ' cur' : '') + '" data-case="' + x.id + '" aria-pressed="' + (x.id === mys) + '">' +
        '<span class="spec-id">' + x.id + '</span><span class="spec-look">' + (mysSolved[x.id] ? matName(x.ans) : x.clues.length + ' clues') + '</span>' +
        (mysSolved[x.id] ? '<span class="stamp">' + '★'.repeat(mysSolved[x.id]) + '</span>' : '') + '</button>';
    }).join('');
    $('#mysSvg').innerHTML = drawMys(c);
    $('#mysClues').innerHTML = c.clues.map(function (cl, i) {
      return i < open || solved ? '<li class="clue' + (i === open - 1 && !solved ? ' fresh' : '') + '"><span class="ev-badge">' + (i + 1) + '</span>' + icon(cl[0]) + '<span>' + cl[1] + '</span></li>'
        : '<li class="clue locked"><span class="ev-badge">' + (i + 1) + '</span><span class="muted">Clue ' + (i + 1) + ' is closed.</span></li>';
    }).join('');
    $('#mysNext').disabled = solved || open >= c.clues.length;
    $('#mysNext').textContent = open >= c.clues.length || solved ? 'All clues open' : 'Open clue ' + (open + 1);
    $('#mysCands').innerHTML = c.cands.map(function (m) {
      var wrong = mysWrong[c.id].indexOf(m) >= 0, right = solved && m === c.ans;
      return '<button type="button" class="mat-btn big' + (wrong ? ' tried' : '') + (right ? ' right' : '') + '" data-cand="' + m + '"' + (wrong || solved ? ' disabled' : '') + '>' + swatch(m) + '<span>' + (wrong ? '✗ ' : right ? '✓ ' : '') + matName(m) + '</span></button>';
    }).join('');
    var done = Object.keys(mysSolved).length, total = Object.keys(mysSolved).reduce(function (a, k) { return a + mysSolved[k]; }, 0);
    $('#mysScore').innerHTML = '<span class="score-pill">Cases solved: ' + done + ' / ' + CASES.length + ' · ★ ' + total + '</span>' + (done === CASES.length ? ' <span class="muted">All solved.</span>' : '');
  }
  $('#mysCases').addEventListener('click', function (e) { var b = e.target.closest('[data-case]'); if (b) { mys = b.getAttribute('data-case'); $('#mysMsg').innerHTML = ''; paintMys(); } });
  $('#mysNext').addEventListener('click', function () { var c = K(); if (mysOpen[c.id] < c.clues.length) { mysOpen[c.id]++; $('#mysMsg').innerHTML = ''; paintMys(); } });
  $('#mysCands').addEventListener('click', function (e) {
    var b = e.target.closest('[data-cand]'); if (!b) return;
    var c = K(), m = b.getAttribute('data-cand');
    if (m === c.ans) {
      var st = stars(c); mysSolved[c.id] = st;
      $('#mysMsg').innerHTML = '<p class="fbline ok">✓ <b>Case ' + c.id + ' solved: ' + matName(m).toLowerCase() + '.</b> It was ' + c.obj + '. ' + '★'.repeat(st) + '</p>';
    } else {
      mysWrong[c.id].push(m);
      var idx = RULEOUT[c.id][m], opened = idx >= mysOpen[c.id], fact = FACT[m][c.clues[idx][0]];
      if (opened) mysOpen[c.id] = Math.min(c.clues.length, idx + 1);
      $('#mysMsg').innerHTML = '<p class="fbline no">✗ <b>Not ' + matName(m).toLowerCase() + '.</b> ' + (opened ? 'Clue ' + (idx + 1) + ' is now open. ' : '') +
        'Clue ' + (idx + 1) + ': "' + c.clues[idx][1] + '"' + (fact ? ' But ' + fact.charAt(0).toLowerCase() + fact.slice(1) : '') + '</p>';
    }
    paintMys();
  });
  paintMys();
  qset('#qs7', ['q11', 'q12']);

  /* =================================================================
     Finale · Material sprint
     ================================================================= */
  var DECKS = {
    l1: { name: 'Level 1 · which material?', groups: MATS.map(function (m) { return m.name; }), cards: [
      ['window pane', 'you can see through it', 4, 'window'], ['laboratory beaker', 'see-through, holds liquids', 4, 'beaker'],
      ['cooking pot', 'strong and shiny', 1, 'pot'], ['electric wire', 'inside the coloured cover', 1, 'wire'], ['spoon', 'hard and shiny', 1, 'spoon'],
      ['park bench', 'strong, from trees', 0, 'bench'], ['cardboard box', 'made from wood', 0, 'box'], ['chair', 'brown, from trees', 0, 'chair'],
      ['flower pot', 'baked clay', 2, 'flowerpot'], ['vase', 'breaks if you drop it', 2, 'vase'], ['brick', 'baked clay, builds walls', 2, 'brick'],
      ['water bottle', 'light, keeps water in', 5, 'bottle'], ['Styrofoam cup', 'light, floats', 5, 'cup'],
      ['rain boots', 'waterproof, bend when you walk', 3, 'boots'], ['eraser', 'rubs out pencil', 3, 'eraser'], ['bicycle tyre', 'bends, waterproof', 3, 'tyre'],
      ['towel', 'soaks up water', 6, 'towel'], ['scarf', 'soft, wraps round your neck', 6, 'scarf'], ['sock', 'soft, bends with your foot', 6, 'sock']] },
    l2: { name: 'Level 2 · which property?', groups: ['Strong', 'Flexible', 'Floats', 'Waterproof', 'Lets light through'], cards: [
      ['bench seat', 'holds people up', 0, 'bench'], ['bookshelf', 'holds heavy books', 0, 'shelf'], ['bridge', 'holds up cars', 0, 'bridge'],
      ['rubber band', 'stretches and bends', 1, 'band'], ['scarf', 'wraps around your neck', 1, 'scarf'], ['sock', 'bends with your foot', 1, 'sock'],
      ['fishing float', 'stays on top of the water', 2, 'cork'], ['float board', 'keeps you up in the pool', 2, 'board'],
      ['raincoat', 'keeps you dry', 3, 'raincoat'], ['umbrella', 'keeps the rain off', 3, 'umbrella'], ['water bottle', 'holds water without leaking', 3, 'bottle'],
      ['window pane', 'lets you see outside', 4, 'window'], ['fish tank', 'you can see the fish', 4, 'tank'], ['spectacles', 'you see through the lenses', 4, 'glasses']] }
  };
  var deck = 'l1', sp = null, best = { l1: 0, l2: 0 }, spTimer = null, LEN = 45;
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
    $('#spAnswers').innerHTML = D.groups.map(function (g, i) { return '<button type="button" class="sp-ans" data-g="' + i + '"' + (sp.lock ? ' disabled' : '') + '>' + (deck === 'l1' ? swatch(MATS[i].id) : '') + '<span>' + g + '</span></button>'; }).join('');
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

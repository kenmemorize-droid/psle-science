/* P3 Magnets: first look. Seven teaching scenes with hands-on activities, then a magnet-sprint finale.
   1 Push or pull (magnet car) · 2 What a magnet attracts (belt) · 3 Two poles · 4 North-South · 5 Make a magnet
   6 Magnets around us · 7 Mystery bars · Finale: magnet sprint + recap.
   Activity state is in memory; scored answers go through PSLE.Q. */
(function () {
  'use strict';
  var P = window.PSLE, $ = P.$, $$ = P.$$, esc = P.esc;
  var PAGE = 'P3-magnets-first-look';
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

  /* ---------- magnets and other shared drawings ---------- */
  var NC = '#DC2626', SC = '#2563EB';
  function opp(p) { return p === 'N' ? 'S' : 'N'; }
  function poleTag(p) { return '<span class="pole ' + p + '">' + p + '</span>'; }
  function T(x, y, s, cls, anchor) { return '<text class="' + cls + '" x="' + n(x) + '" y="' + n(y) + '" text-anchor="' + (anchor || 'middle') + '">' + s + '</text>'; }
  /* a bar magnet lying flat; left = pole at its left end */
  function bar(x, y, w, h, left) {
    var lc = left === 'N' ? NC : SC, rc = left === 'N' ? SC : NC, m = x + w / 2, r = 4;
    return Pa('M' + n(m) + ' ' + n(y) + ' H' + n(x + r) + ' a' + r + ' ' + r + ' 0 0 0 -' + r + ' ' + r + ' V' + n(y + h - r) + ' a' + r + ' ' + r + ' 0 0 0 ' + r + ' ' + r + ' H' + n(m) + 'Z', lc) +
      Pa('M' + n(m) + ' ' + n(y) + ' H' + n(x + w - r) + ' a' + r + ' ' + r + ' 0 0 1 ' + r + ' ' + r + ' V' + n(y + h - r) + ' a' + r + ' ' + r + ' 0 0 1 -' + r + ' ' + r + ' H' + n(m) + 'Z', rc) +
      R(x + 4, y + 3, w - 8, Math.max(2, h * .14), '#FFFFFF', 2, ' fill-opacity=".35"') +
      T(x + w * .22, y + h / 2 + 6, left, 'pl') + T(x + w * .78, y + h / 2 + 6, opp(left), 'pl');
  }
  /* a plain bar: steel, aluminium, wood, plastic */
  var PLAIN = { steel: ['#94A3B8', '#CBD5E1'], iron: ['#64748B', '#94A3B8'], alu: ['#CBD5E1', '#F1F5F9'], copper: ['#C2703D', '#E7A07A'], wood: ['#C2691B', '#E29A54'], plastic: ['#0EA5E9', '#7DD3FC'] };
  function plain(x, y, w, h, k) { var c = PLAIN[k]; return R(x, y, w, h, c[0], 4) + R(x + 4, y + 3, w - 8, Math.max(2, h * .16), c[1], 2); }
  function clip(x, y, rot) { return '<g transform="translate(' + n(x) + ' ' + n(y) + ') rotate(' + (rot || 0) + ')">' + St('M3 3 V13 a3 3 0 0 1 -6 0 V3 a3 3 0 0 1 6 0 M0 4 V11', '#64748B', 1.7) + '</g>'; }
  function arrow(x1, x2, y, col) { var d = x2 > x1 ? -8 : 8; return St('M' + n(x1) + ' ' + y + ' H' + n(x2) + ' M' + n(x2 + d) + ' ' + (y - 6) + ' L' + n(x2) + ' ' + y + ' L' + n(x2 + d) + ' ' + (y + 6), col || '#0F172A', 3); }
  /* a hand holding something from the left */
  function hand(x, y) { return Pa('M' + n(x - 70) + ' ' + n(y - 14) + ' H' + n(x - 22) + ' C' + n(x - 8) + ' ' + n(y - 22) + ' ' + n(x + 10) + ' ' + n(y - 24) + ' ' + n(x + 18) + ' ' + n(y - 17) + ' V' + n(y + 17) + ' C' + n(x + 8) + ' ' + n(y + 24) + ' ' + n(x - 10) + ' ' + n(y + 22) + ' ' + n(x - 22) + ' ' + n(y + 16) + ' H' + n(x - 70) + 'Z', '#F2C4A0') + R(x - 84, y - 18, 26, 38, '#0D9488', 5) + St('M' + n(x + 2) + ' ' + n(y - 7) + ' h14 M' + n(x + 2) + ' ' + n(y + 1) + ' h14 M' + n(x + 2) + ' ' + n(y + 9) + ' h14', '#DDA47C', 2); }
  function press(sel, attr, val) { $$(sel).forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute(attr) === String(val))); }); }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function tasks(host, list) {
    $(host).innerHTML = list.map(function (t, i) { return '<li class="' + (t[1] ? 'done' : '') + '"><span class="tk">' + (t[1] ? '✓' : i + 1) + '</span><span class="do">' + t[0] + '</span></li>'; }).join('');
  }
  function tabs(host, list, sel) {
    $(host).innerHTML = list.map(function (t) { return '<button type="button" class="lab-tab' + (t[0] === sel ? ' cur' : '') + '" data-tab="' + t[0] + '" aria-pressed="' + (t[0] === sel) + '">' + t[1] + (t[2] ? ' <span class="tick">✓</span>' : '') + '</button>'; }).join('');
  }
  /* pointer position in an svg's own units */
  function svgX(svg, e) { var b = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal; return (e.clientX - b.left) / b.width * vb.width; }

  /* =================================================================
     Object pictures (flat, viewBox 0 0 120 90)
     ================================================================= */
  var ART = {
    nail: function () { return G(60, 45, 1, R(-42, -5, 78, 10, '#64748B', 1) + R(-50, -14, 9, 28, '#475569', 2) + Pa('M36 -5 L52 0 L36 5Z', '#64748B') + St('M-36 -2 H30', '#CBD5E1', 2), -18); },
    clip: function () { return G(60, 45, 1, St('M-30 -10 H24 a11 11 0 0 1 0 22 H-22 a8 8 0 0 1 0 -16 H20', '#64748B', 5) + St('M-28 -11 H20', '#CBD5E1', 1.5), -14); },
    screw: function () { return G(60, 45, 1, Pa('M-46 -14 H-36 L-28 -7 V7 L-36 14 H-46Z', '#475569') + R(-28, -7, 60, 14, '#94A3B8') + Pa('M32 -7 L48 0 L32 7Z', '#94A3B8') + St('M-20 -8 l6 16 M-9 -8 l6 16 M2 -8 l6 16 M13 -8 l6 16 M24 -8 l6 16', '#475569', 2.5), -14); },
    scan: function () { return R(34, 12, 52, 68, '#94A3B8', 5) + E(60, 13, 26, 6, '#CBD5E1') + E(60, 13, 20, 4, '#94A3B8') + R(34, 28, 52, 38, '#16A34A') + E(60, 47, 14, 11, '#FDE68A') + C(56, 46, 4, '#F97316') + C(65, 48, 4, '#F97316') + St('M40 32 v30', '#86EFAC', 3); },
    acan: function () { return Pa('M40 10 H80 L86 18 V74 L80 82 H40 L34 74 V18Z', '#0EA5E9') + Pa('M40 10 H80 L86 18 H34Z', '#E2E8F0') + Pa('M34 74 H86 L80 82 H40Z', '#CBD5E1') + St('M34 50 q13 -14 26 0 t26 0', '#FFFFFF', 5) + St('M42 24 v44', '#7DD3FC', 4) + E(60, 12, 9, 2.5, '#94A3B8'); },
    foil: function () { return Pa('M20 34 L92 16 L104 58 L34 80Z', '#CBD5E1') + Pa('M20 34 L56 25 L46 52Z', '#F1F5F9') + Pa('M92 16 L70 44 L104 58Z', '#E2E8F0') + Pa('M46 52 L70 44 L62 71 L34 80Z', '#94A3B8') + St('M20 34 L46 52 L34 80 M56 25 L70 44 L104 58 M70 44 L62 71', '#F8FAFC', 1.5); },
    copper: function () { var s = ''; for (var i = 0; i < 4; i++) s += E(60, 30 + i * 10, 32, 13, 'none', ' stroke="' + (i % 2 ? '#C2703D' : '#D98A5B') + '" stroke-width="5"'); return s + St('M92 60 q14 6 16 20 M28 30 q-14 -4 -16 -18', '#C2703D', 5); },
    ruler: function () { return G(60, 45, 1, R(-52, -12, 104, 24, '#E0A458', 2) + St('M-44 -12 v10 M-33 -12 v6 M-22 -12 v10 M-11 -12 v6 M0 -12 v10 M11 -12 v6 M22 -12 v10 M33 -12 v6 M44 -12 v10', '#7C4A14', 2), -16); },
    bottle: function () { return R(52, 6, 16, 10, '#1D4ED8', 3) + Pa('M50 16 H70 V24 C82 28 84 36 84 44 V80 a6 6 0 0 1 -6 6 H42 a6 6 0 0 1 -6 -6 V44 C36 36 38 28 50 24Z', '#7DD3FC', ' fill-opacity=".85"') + R(36, 50, 48, 18, '#0EA5E9') + St('M44 30 v12 M44 72 v8', '#FFFFFF', 3); },
    marble: function () { return C(60, 47, 30, '#7DD3FC') + Pa('M38 56 C48 30 70 40 82 62 C68 52 52 52 38 56Z', '#2563EB') + Pa('M44 34 C56 26 72 34 80 40 C66 40 54 40 44 34Z', '#F472B6') + E(50, 32, 8, 5, '#FFFFFF', ' fill-opacity=".9" transform="rotate(-30 50 32)"'); },
    eraser: function () { return Pa('M18 50 L58 22 H102 L62 50Z', '#F9A8D4') + Pa('M18 50 H62 V72 H18Z', '#F472B6') + Pa('M62 50 L102 22 V44 L62 72Z', '#DB2777') + R(28, 50, 26, 22, '#E2E8F0'); },
    needle: function () { return G(60, 45, 1, Pa('M-50 0 L-36 -4 H40 a6 4 0 0 1 0 8 H-36Z', '#94A3B8') + E(38, 0, 6, 1.6, '#F8FAFC') + St('M44 0 q14 -18 4 -30 q-14 -10 -30 0', '#DB2777', 2), -14); },
    scissors: function () { return St('M44 60 L92 14', '#94A3B8', 8) + St('M76 60 L28 14', '#CBD5E1', 8) + C(60, 45, 3, '#475569') + C(36, 70, 12, 'none', ' stroke="#F97316" stroke-width="7"') + C(84, 70, 12, 'none', ' stroke="#F97316" stroke-width="7"'); },
    pan: function () { return E(48, 48, 38, 20, '#334155') + E(48, 45, 38, 19, '#475569') + E(48, 46, 30, 14, '#1E293B') + R(82, 36, 34, 9, '#334155', 4) + C(110, 40, 2, '#94A3B8'); },
    book: function () { return Pa('M60 22 C46 12 26 12 14 18 V74 C26 68 46 68 60 78Z', '#F8FAFC', ' stroke="#94A3B8" stroke-width="2"') + Pa('M60 22 C74 12 94 12 106 18 V74 C94 68 74 68 60 78Z', '#F1F5F9', ' stroke="#94A3B8" stroke-width="2"') + St('M22 30 q16 -4 30 4 M22 42 q16 -4 30 4 M22 54 q16 -4 30 4 M98 30 q-16 -4 -30 4 M98 42 q-16 -4 -30 4 M98 54 q-16 -4 -30 4', '#CBD5E1', 2.5); },
    glassjar: function () { return R(38, 8, 44, 12, '#F59E0B', 3) + Pa('M40 20 H80 C88 26 88 32 88 38 V76 a8 8 0 0 1 -8 8 H40 a8 8 0 0 1 -8 -8 V38 C32 32 32 26 40 20Z', '#E0F2FE', ' stroke="#7DD3FC" stroke-width="2.5"') + St('M42 34 V70', '#FFFFFF', 5); },
    /* everyday uses */
    fridge: function () { return R(34, 4, 52, 82, '#E2E8F0', 5, ' stroke="#94A3B8" stroke-width="2"') + St('M34 34 H86', '#94A3B8', 2.5) + R(40, 14, 5, 14, '#64748B', 2) + R(40, 42, 5, 22, '#64748B', 2) + R(66, 44, 12, 9, '#F59E0B', 1) + C(72, 43, 2.5, '#DC2626'); },
    crane: function () { return St('M22 84 V12 H92', '#F59E0B', 6) + St('M22 32 L42 12', '#F59E0B', 4) + R(10, 80, 26, 6, '#475569', 2) + St('M84 12 V38', '#334155', 2.5) + R(66, 38, 36, 10, '#475569', 4) + R(70, 48, 11, 14, '#94A3B8', 2) + R(86, 48, 11, 12, '#94A3B8', 2) + R(60, 76, 12, 10, '#0EA5E9', 2) + R(78, 74, 12, 12, '#0EA5E9', 2); },
    pcase: function () { return Pa('M12 44 L26 14 H108 L100 44Z', '#A78BFA') + R(12, 44, 90, 32, '#8B5CF6', 4) + R(24, 38, 66, 6, '#FACC15', 1) + St('M30 38 V30 M48 38 V28', '#16A34A', 5) + R(90, 52, 8, 14, '#CBD5E1', 2); },
    compass: function () { return C(60, 46, 38, '#F8FAFC', ' stroke="#B45309" stroke-width="6"') + Pa('M60 14 L67 46 H53Z', NC) + Pa('M60 78 L67 46 H53Z', '#94A3B8') + C(60, 46, 4, '#0F172A'); },
    train: function () { return Pa('M8 62 C10 34 28 28 48 28 H112 V62Z', '#F1F5F9', ' stroke="#94A3B8" stroke-width="2"') + Pa('M18 46 C22 36 32 35 40 35 V46Z', '#0EA5E9') + R(48, 35, 16, 11, '#0EA5E9', 2) + R(70, 35, 16, 11, '#0EA5E9', 2) + R(92, 35, 16, 11, '#0EA5E9', 2) + St('M8 54 H112', '#DC2626', 3) + R(0, 72, 120, 9, '#64748B', 1); },
    ufo: function () { return Pa('M42 30 a18 16 0 0 1 36 0Z', '#BAE6FD', ' stroke="#7DD3FC" stroke-width="2"') + C(60, 24, 5, '#22C55E') + E(60, 34, 38, 9, '#8B5CF6') + C(38, 35, 2.5, '#FDE047') + C(52, 38, 2.5, '#FDE047') + C(68, 38, 2.5, '#FDE047') + C(82, 35, 2.5, '#FDE047') + St('M46 52 v6 M60 54 v6 M74 52 v6', '#94A3B8', 2.5) + R(24, 68, 72, 16, '#334155', 6); }
  };
  /* two things facing each other, for the sprint: 'N','S' = magnet with that pole facing in; else a plain bar */
  function facing(a, b) {
    var l = a === 'N' || a === 'S' ? bar(2, 30, 52, 30, opp(a)) : plain(2, 30, 52, 30, a);
    var r = b === 'N' || b === 'S' ? bar(66, 30, 52, 30, b) : plain(66, 30, 52, 30, b);
    return l + r;
  }
  function art(id, cls) { return '<svg class="' + (cls || 'sp-art') + '" viewBox="0 0 120 90" aria-hidden="true">' + (Array.isArray(id) ? facing(id[0], id[1]) : ART[id]()) + '</svg>'; }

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
     Scene 1 · Magnet car (a small live simulation)
     ================================================================= */
  var REACH = 150, PULLF = 185, PUSHF = 565, CARW = 120;
  var car = {}, carRaf = 0;
  function carNew() { car = { h: 130, x: 300, pole: 'N', want: 130, drag: false, off: 0, last: 0, stuck: false, pulled: car.pulled || false, pushed: car.pushed || false, free: car.free || false, state: 'far' }; }
  function drawCar() {
    var s = grid(640, 220) + R(0, 172, 640, 6, '#94A3B8') + R(0, 178, 640, 42, '#E2E8F0');
    function flag(x, col, lab) { return St('M' + x + ' 172 V22', '#64748B', 3) + Pa('M' + x + ' 22 h58 l-10 12 l10 12 h-58Z', col) + T(x + 24, 39, lab, 'pl sm'); }
    s += flag(PULLF, '#0D9488', 'PULL') + flag(PUSHF, '#B45309', 'PUSH');
    /* car: a cart that carries a bar magnet; its S pole faces the hand */
    var x = car.x;
    s += R(x + 6, 136, CARW - 12, 22, '#F59E0B', 6) + Pa('M' + n(x + 66) + ' 136 l8 -14 h26 l10 14Z', '#FDE68A') + R(x + 6, 136, CARW - 12, 5, '#FCD34D', 3) +
      C(x + 30, 160, 12, '#1E293B') + C(x + 30, 160, 5, '#CBD5E1') + C(x + 90, 160, 12, '#1E293B') + C(x + 90, 160, 5, '#CBD5E1');
    s += R(x + 14, 118, 8, 20, '#B45309') + R(x + 50, 118, 8, 20, '#B45309') + bar(x, 96, 84, 26, 'S');
    s += bar(car.h - 128, 96, 128, 26, opp(car.pole)) + hand(car.h - 134, 109);
    if (car.state === 'pull') s += arrow(x + 66, x + 18, 82) + T(x + 42, 72, 'pull', 'vt b');
    if (car.state === 'push') s += arrow(x + 18, x + 66, 82) + T(x + 42, 72, 'push', 'vt b');
    $('#carSvg').innerHTML = s;
  }
  function paintCarText() {
    tasks('#carTasks', [['Pull the car back to the PULL flag.', car.pulled], ['Flip your magnet. Push the car to the PUSH flag.', car.pushed]]);
    var m = { far: 'Your magnet is too far away. Nothing happens yet.', pull: 'Your magnet <b>pulls</b> the car.', push: 'Your magnet <b>pushes</b> the car away. They never touch.', stuck: 'The magnets pulled together and stuck.' }[car.stuck ? 'stuck' : car.state];
    if (car.pulled && car.pushed) m = '<b>Both done.</b> The same two magnets can pull or push. The car starts to move before your magnet touches it.';
    if ($('#carMsg').innerHTML !== m) $('#carMsg').innerHTML = m;
  }
  function carStep(ts) {
    var dt = Math.min(.04, car.last ? (ts - car.last) / 1000 : .016); car.last = ts;
    var dh = car.want - car.h, mv = Math.max(-420 * dt, Math.min(420 * dt, dh)), moving = Math.abs(dh) > .3;
    car.h += mv;
    var pullOn = car.pole === 'N', gap = car.x - car.h;
    if (pullOn) {
      if (gap < 0) { car.x = car.h; gap = 0; }
      if (gap < REACH) {
        if (car.stuck) car.x = car.h;
        else { var v = 60 + 380 * Math.pow(1 - gap / REACH, 1.6); car.x = Math.max(car.h, car.x - v * dt); car.state = 'pull'; moving = true; if (car.x - car.h < .5) { car.stuck = true; } }
      } else car.state = 'far';
      if (car.stuck) { car.x = car.h; car.state = 'pull'; }
    } else {
      car.stuck = false;
      if (gap < REACH) { car.x += (30 + 430 * Math.pow(1 - Math.max(0, gap) / REACH, 1.4)) * dt; car.state = 'push'; moving = true; if (car.x - car.h < 16) car.x = car.h + 16; }
      else car.state = 'far';
    }
    if (car.x > 640 - CARW - 2) { car.x = 640 - CARW - 2; if (!pullOn && car.h > car.x - 24) { car.h = car.x - 24; car.want = Math.min(car.want, car.h); } if (Math.abs(car.want - car.h) < .3) moving = false; }
    if (pullOn && car.x <= PULLF) car.pulled = true;
    if (!pullOn && car.x + CARW >= PUSHF) car.pushed = true;
    drawCar(); paintCarText();
    if (moving || car.drag) carRaf = requestAnimationFrame(carStep); else { carRaf = 0; car.last = 0; }
  }
  function carWake() { if (!carRaf) { car.last = 0; carRaf = requestAnimationFrame(carStep); } }
  function carWant(v) { car.want = Math.max(104, Math.min(500, v)); carWake(); }
  (function () {
    var svg = $('#carSvg');
    svg.addEventListener('pointerdown', function (e) { car.drag = true; car.off = car.h - svgX(svg, e); if (svg.setPointerCapture) try { svg.setPointerCapture(e.pointerId); } catch (x) { /* synthetic pointer */ } carWake(); });
    svg.addEventListener('pointermove', function (e) { if (car.drag) carWant(svgX(svg, e) + car.off); });
    ['pointerup', 'pointercancel'].forEach(function (t) { svg.addEventListener(t, function () { car.drag = false; }); });
  })();
  $('#carL').addEventListener('click', function () { carWant(car.want - 45); });
  $('#carR').addEventListener('click', function () { carWant(car.want + 45); });
  $('#carFlip').addEventListener('click', function () { car.pole = opp(car.pole); car.stuck = false; carWake(); });
  $('#carReset').addEventListener('click', function () { var p = car.pulled, q = car.pushed; carNew(); car.pulled = p; car.pushed = q; drawCar(); paintCarText(); });
  leave.s1 = function () { cancelAnimationFrame(carRaf); carRaf = 0; car.drag = false; };
  carNew(); drawCar(); paintCarText();
  qset('#qs1', ['q1']);

  /* =================================================================
     Scene 2 · The sorting belt
     ================================================================= */
  var OBJ = [
    { id: 'nail', name: 'nail', mat: 'iron', on: 1 }, { id: 'ruler', name: 'ruler', mat: 'wood' }, { id: 'acan', name: 'drink can', mat: 'aluminium', metal: 1 },
    { id: 'clip', name: 'paper clip', mat: 'steel', on: 1 }, { id: 'bottle', name: 'bottle', mat: 'plastic' }, { id: 'copper', name: 'wire', mat: 'copper', metal: 1 },
    { id: 'scan', name: 'food can', mat: 'steel', on: 1 }, { id: 'marble', name: 'marble', mat: 'glass' }, { id: 'foil', name: 'foil', mat: 'aluminium', metal: 1 }, { id: 'screw', name: 'screw', mat: 'steel', on: 1 }
  ];
  /* lowest and highest point of each picture, so objects sit on the belt and cling to the magnet */
  var BOT = { nail: 73, ruler: 71, acan: 82, clip: 66, bottle: 86, copper: 82, scan: 80, marble: 77, foil: 80, screw: 70 }, TOP = { nail: 27, clip: 28, scan: 8, screw: 20 };
  var ADJ = { wood: 'wooden' };
  function oname(o) { return (ADJ[o.mat] || o.mat) + ' ' + o.name; }
  var guess = {}, beltState = 'pick', PITCH = 118, PICKX = 240, X0 = 540, TRAVEL = X0 + 9 * PITCH + 70;
  function paintTiles() {
    $('#beltTiles').innerHTML = OBJ.map(function (o) {
      var g = !!guess[o.id], done = beltState === 'done', ok = g === !!o.on;
      return '<button type="button" class="tile' + (done ? (ok ? ' ok' : ' no') : '') + '" data-o="' + o.id + '" aria-pressed="' + (g && !done) + '"' + (beltState !== 'pick' ? ' disabled' : '') + '>' + art(o.id) + '<span>' + oname(o) + '</span>' +
        '<span class="st">' + (done ? (ok ? '✓ ' : '✗ ') + (o.on ? 'attracted' : 'not attracted') : g ? 'I think: attracted' : '') + '</span></button>';
    }).join('');
    var k = Object.keys(guess).filter(function (i) { return guess[i]; }).length;
    $('#beltCount').textContent = beltState === 'pick' ? k + ' chosen' : '';
    $('#beltGo').textContent = beltState === 'done' ? 'Try again' : 'Start the belt ▶';
    $('#beltGo').disabled = beltState === 'run' || (beltState === 'pick' && !k);
  }
  function drawBelt(p) {
    var d = p * TRAVEL, s = grid(480, 250), lab = '';
    s += R(0, 196, 480, 14, '#475569', 0);
    for (var i = -1; i < 17; i++) { var bx = ((i * 32 - d) % 512 + 512) % 512 - 16; s += R(bx, 199, 14, 8, '#94A3B8', 2); }
    s += St('M240 0 V22', '#334155', 4) + bar(96, 22, 288, 36, 'N');
    var slot = 0, hang = '', move = '';
    OBJ.forEach(function (o, k) {
      var x = X0 + k * PITCH - d, on = o.on, past = PICKX - x;
      if (Math.abs(past) < 48 && p > 0 && p < 1) lab = pill(240, 232, 230, cap(oname(o)) + ': ' + (past < -8 ? '…' : on ? 'attracted' : 'not attracted'), past < -8 ? '' : on ? 'ok' : '');
      if (on) {
        var sx = 132 + slot * 72; slot++;
        if (past > 0) { var e = ease(clamp01(past / 70)); hang += G(lerp(PICKX, sx, e) - 60 * lerp(.72, .56, e), lerp(196 - BOT[o.id] * .72, 59 - TOP[o.id] * .56, e), lerp(.72, .56, e), ART[o.id]()); return; }
      }
      if (x > -60 && x < 540) move += G(x - 43, 196 - BOT[o.id] * .72, .72, ART[o.id]());
    });
    s += move + hang;
    if (p === 0) s += pill(240, 130, 230, 'Belt stopped');
    if (p >= 1) s += pill(240, 150, 300, '4 attracted. 6 not attracted.', 'ok') + T(240, 180, 'The other six moved on along the belt.', 'vt');
    $('#beltSvg').innerHTML = s + lab;
  }
  $('#beltTiles').addEventListener('click', function (e) { var b = e.target.closest('[data-o]'); if (b && beltState === 'pick') { var id = b.getAttribute('data-o'); guess[id] = !guess[id]; paintTiles(); var nb = $('#beltTiles [data-o="' + id + '"]'); if (nb) nb.focus({ preventScroll: true }); } });
  function beltEnd() {
    beltState = 'done'; drawBelt(1); paintTiles();
    var right = OBJ.filter(function (o) { return !!guess[o.id] === !!o.on; }).length, metalMiss = OBJ.some(function (o) { return o.metal && guess[o.id]; });
    $('#beltMsg').innerHTML = '<p class="fbline ' + (right === 10 ? 'ok' : 'hint') + '"><b>' + right + ' of 10 predicted right.</b> ' + (metalMiss ? 'Aluminium and copper are metals, but a magnet does not attract them.' : 'The four that were attracted are made of iron or steel. Aluminium and copper are metals too, but they were not attracted.') + '</p>';
  }
  $('#beltGo').addEventListener('click', function () {
    if (beltState === 'done') { guess = {}; beltState = 'pick'; $('#beltMsg').innerHTML = ''; drawBelt(0); paintTiles(); return; }
    beltState = 'run'; paintTiles();
    var v = $('#beltSvg'); if (v.scrollIntoView) v.scrollIntoView({ behavior: P.reduced ? 'auto' : 'smooth', block: 'center' });
    runAnim(11000, drawBelt, beltEnd);
  });
  leave.s2 = function () { if (beltState === 'run') beltEnd(); };
  drawBelt(0); paintTiles();
  qset('#qs2', ['q2', 'q3']);

  /* =================================================================
     Scene 3 · Pole lab
     ================================================================= */
  var poleTab = 'A', la = 'N', lb = 'N', pairSeen = {}, poleBusy = false, ringDone = false;   /* la, lb = pole at the LEFT end of A and B */
  function paintPoleTabs() { tabs('#poleTabs', [['A', 'Two bar magnets', Object.keys(pairSeen).length === 4], ['B', 'Floating rings', ringDone]], poleTab); $('#poleA').hidden = poleTab !== 'A'; $('#poleB').hidden = poleTab !== 'B'; }
  var ax = 60, bx = 290;
  function drawPoles(extra, ra, rb) {
    var s = grid(480, 170) + R(0, 122, 480, 5, '#94A3B8');
    s += '<g transform="rotate(' + n(ra || 0) + ' ' + (ax + 65) + ' 98)">' + bar(ax, 80, 130, 38, la) + '</g><g transform="rotate(' + n(rb || 0) + ' ' + n(bx + 65) + ' 98)">' + bar(bx, 80, 130, 38, lb) + '</g>';
    s += T(ax + 65, 148, 'magnet A', 'vt') + T(bx + 65, 148, 'magnet B', 'vt');
    $('#poleSvg').innerHTML = s + (extra || '');
  }
  function poleHome() {
    bx = 290; drawPoles();
    $('#poleMsg').innerHTML = Object.keys(pairSeen).length === 4 ? '<b>All four pairs tested.</b> Different letters attract. Same letters repel.' : 'Facing each other: ' + poleTag(opp(la)) + ' and ' + poleTag(lb);
  }
  function paintPairs() {
    $('#polePairs').innerHTML = [['N', 'S'], ['S', 'N'], ['N', 'N'], ['S', 'S']].map(function (q) {
      var r = pairSeen[q[0] + q[1]];
      return '<div class="pair' + (r ? (r === 'attract' ? ' a' : ' r') : '') + '">' + poleTag(q[0]) + ' ' + poleTag(q[1]) + '<b>' + (r || '?') + '</b></div>';
    }).join('');
  }
  function flipBar(which) {
    if (poleBusy) return; poleBusy = true; bx = 290;
    runAnim(420, function (p) { drawPoles('', which === 'A' ? 180 * ease(p) : 0, which === 'B' ? 180 * ease(p) : 0); }, function () { if (which === 'A') la = opp(la); else lb = opp(lb); poleBusy = false; poleHome(); });
  }
  $('#flipA').addEventListener('click', function () { flipBar('A'); });
  $('#flipB').addEventListener('click', function () { flipBar('B'); });
  $('#bring').addEventListener('click', function () {
    if (poleBusy) return; poleBusy = true;
    var f = opp(la), att = f !== lb;
    runAnim(1500, function (p) {
      if (att) bx = p < .5 ? lerp(290, 250, ease(p / .5)) : lerp(250, 190, Math.pow(seg(p, .5, .72), 2));
      else bx = p < .5 ? lerp(290, 214, ease(p / .5)) : lerp(214, 316, 1 - Math.pow(1 - seg(p, .5, 1), 3));
      var x = '';
      if (p > .6) x = att ? arrow(110, 160, 56) + arrow(bx + 80, bx + 30, 56) + pill(190, 28, 110, 'attract', 'ok') : arrow(150, 100, 56) + arrow(bx + 30, bx + 80, 56) + pill(240, 28, 110, 'repel');
      drawPoles(x);
    }, function () {
      poleBusy = false; pairSeen[f + lb] = att ? 'attract' : 'repel'; paintPairs(); paintPoleTabs();
      var left = 4 - Object.keys(pairSeen).length;
      $('#poleMsg').innerHTML = poleTag(f) + ' and ' + poleTag(lb) + (att ? ' are <b>unlike</b> poles. They <b>attract</b>.' : ' are <b>like</b> poles. They <b>repel</b>.') + (left ? ' ' + left + ' more pair' + (left > 1 ? 's' : '') + ' to test.' : ' <b>All four pairs tested.</b> Different letters attract. Same letters repel.');
    });
  });
  /* rings: each has a pole on its top face; r1 stays on the base with N on top */
  var r2 = 'S', r3 = 'S', ringY = { a: 78, b: 38 }, ringState = 'up';
  function ring(cx, y, top) {
    var tc = top === 'N' ? NC : SC, bc = top === 'N' ? SC : NC, w = 66, h = 18;
    function band(y0, y1, c) { return Pa('M' + (cx - w) + ' ' + n(y0) + ' V' + n(y1) + ' A' + w + ' 12 0 0 0 ' + (cx + w) + ' ' + n(y1) + ' V' + n(y0) + 'Z', c); }
    return band(y, y + 2 * h, bc) + band(y, y + h, tc) + E(cx, y, w, 12, tc) + E(cx, y, w, 12, '#FFFFFF', ' fill-opacity=".22"') + E(cx, y, 18, 4, '#F8FAFC') +
      T(cx - 30, y + 25, top, 'pl sm') + T(cx - 30, y + 43, opp(top), 'pl sm');
  }
  function drawRings() {
    var cx = 240, s = grid(480, 290) + R(cx - 90, 262, 180, 14, '#C2691B', 4);
    var on = ringState !== 'up';
    var back = R(cx - 5, 28, 10, 230, '#D6A35C', 4);
    s += back + ring(cx, 214, 'N');
    if (on) s += ring(cx, ringY.a, r2) + ring(cx, ringY.b, r3) + R(cx - 5, 28, 10, Math.max(0, ringY.b - 26), '#D6A35C', 4);
    else s += ring(88, 60, r3) + ring(88, 158, r2) + T(88, 126, 'top ring', 'vt') + T(88, 224, 'middle ring', 'vt') + T(cx + 78, 246, 'bottom ring', 'vt', 'start');
    if (ringState === 'done') {
      /* a ring floats when its underside is the same pole as the top of the ring below */
      var fa = opp(r2) === 'N', fb = opp(r3) === r2;
      s += T(cx + 82, ringY.a + 26, fa ? '← floats' : '← stuck', 'vt b', 'start') + T(cx + 82, ringY.b + 26, fb ? '← floats' : '← stuck', 'vt b', 'start');
    }
    $('#ringSvg').innerHTML = s;
  }
  function ringUp() { ringState = 'up'; $('#ringMsg').innerHTML = ''; drawRings(); }
  $('#flipR2').addEventListener('click', function () { if (ringState === 'drop') return; r2 = opp(r2); ringUp(); });
  $('#flipR3').addEventListener('click', function () { if (ringState === 'drop') return; r3 = opp(r3); ringUp(); });
  $('#dropR').addEventListener('click', function () {
    if (ringState === 'drop') return;
    ringState = 'drop'; $('#ringMsg').innerHTML = '';
    var fa = opp(r2) === 'N', fb = opp(r3) === r2, ya = fa ? 214 - 36 - 34 : 214 - 36, yb = fb ? ya - 36 - 38 : ya - 36;
    function fall(y0, y1, p, fl) { var a = p < .5 ? lerp(y0, y1, Math.pow(p / .5, 2)) : y1; return p >= .5 && fl ? y1 + Math.sin((p - .5) * 26) * 9 * (1 - seg(p, .5, 1)) : a; }
    runAnim(1700, function (p) { ringY.a = fall(ya - 120, ya, clamp01(p / .8), fa); ringY.b = Math.min(ringY.a - 36, fall(yb - 120, yb, clamp01((p - .15) / .85), fb)); drawRings(); }, function () {
      ringY.a = ya; ringY.b = yb; ringState = 'done'; drawRings();
      if (fa && fb) { ringDone = true; paintPoleTabs(); }
      $('#ringMsg').innerHTML = fa && fb ? '<p class="fbline ok">✓ <b>Both rings float.</b> Like poles face each other in both gaps, so the rings repel.</p>'
        : '<p class="fbline hint"><b>' + (!fa && !fb ? 'Both rings are stuck.' : !fa ? 'The middle ring is stuck.' : 'The top ring is stuck.') + '</b> Unlike poles are touching there. <span class="instr">Flip a ring so that like poles face each other.</span></p>';
    });
  });
  $('#poleTabs').addEventListener('click', function (e) { var b = e.target.closest('[data-tab]'); if (b) { stopAnim(); leave.s3(); poleTab = b.getAttribute('data-tab'); paintPoleTabs(); } });
  leave.s3 = function () { poleBusy = false; poleHome(); if (ringState === 'drop') ringUp(); };
  paintPoleTabs(); paintPairs(); poleHome(); drawRings();
  qset('#qs3', ['q4', 'q5']);

  /* =================================================================
     Scene 4 · North-South
     ================================================================= */
  var nsTab = 'A', spinBar = 'mag', spinAng = 38, spins = [], spinBusy = false, walkDone = false;
  function paintNsTabs() { tabs('#nsTabs', [['A', 'Hang and spin', spins.filter(function (x) { return x.k === 'mag'; }).length >= 3 && spins.some(function (x) { return x.k === 'steel'; })], ['B', 'Use a compass', walkDone]], nsTab); $('#nsA').hidden = nsTab !== 'A'; $('#nsB').hidden = nsTab !== 'B'; }
  /* top view: a bar pointing up the page = north. ang in degrees clockwise from north */
  function vbar(k, len, w) {
    if (k === 'steel') return R(-w / 2, -len / 2, w, len, '#94A3B8', 4) + R(-w / 2 + 3, -len / 2 + 4, 4, len - 8, '#CBD5E1', 2);
    return R(-w / 2, -len / 2, w, len / 2 + 1, NC, 4) + R(-w / 2, 0, w, len / 2, SC, 4) + R(-w / 2, -3, w, 6, SC) + R(-w / 2, -5, w, 5, NC);
  }
  function drawSpin(done) {
    var cx = 335, cy = 148, s = grid(480, 306), a = spinAng * Math.PI / 180;
    s += tag(16, 22, 'HOW IT HANGS') + R(24, 226, 150, 9, '#C2691B', 3) + R(36, 48, 9, 178, '#B45309', 2) + R(36, 48, 84, 9, '#B45309', 2) + St('M104 57 V140', '#64748B', 2);
    /* side view: the bar looks shorter as it turns away from us */
    var hw = Math.max(9, Math.abs(Math.sin(a)) * 48), nRight = Math.sin(a) >= 0;
    if (spinBar === 'mag') s += R(104 - hw, 140, hw, 18, nRight ? SC : NC, 3) + R(104, 140, hw, 18, nRight ? NC : SC, 3); else s += R(104 - hw, 140, hw * 2, 18, '#94A3B8', 3) + R(104 - hw + 3, 143, hw * 2 - 6, 3, '#CBD5E1', 1);
    s += T(132, 100, 'thread', 'vt sm');
    s += tag(228, 22, 'SEEN FROM ABOVE') + C(cx, cy, 92, '#FFFFFF', ' stroke="#CBD5E1" stroke-width="2"');
    s += St('M' + cx + ' ' + (cy - 90) + ' V' + (cy + 90), '#94A3B8', 1.5, ' stroke-dasharray="5 5"');
    s += T(cx, cy - 98, 'North', 'vt b') + T(cx, cy + 112, 'South', 'vt b') + T(cx + 98, cy + 5, 'East', 'vt sm', 'start') + T(cx - 98, cy + 5, 'West', 'vt sm', 'end');
    s += '<g transform="translate(' + cx + ' ' + cy + ') rotate(' + n(spinAng) + ')">' + vbar(spinBar, 140, 30) + '</g>';
    if (spinBar === 'mag') s += T(cx + Math.sin(a) * 50, cy - Math.cos(a) * 50 + 6, 'N', 'pl') + T(cx - Math.sin(a) * 50, cy + Math.cos(a) * 50 + 6, 'S', 'pl');
    s += C(cx, cy, 4, '#0F172A');
    if (done) s += pill(cx, 286, 230, done, spinBar === 'mag' ? 'ok' : '');
    $('#spinSvg').innerHTML = s;
  }
  function paintSpin() {
    var m = spins.filter(function (x) { return x.k === 'mag'; }), st = spins.filter(function (x) { return x.k === 'steel'; });
    $('#spinLog').innerHTML = '<h4 class="mini">My results</h4>' + (spins.length ? '<div class="scroll"><table class="data"><thead><tr><th scope="col">Spin</th><th scope="col">Bar</th><th scope="col">Comes to rest pointing</th></tr></thead><tbody>' +
      spins.map(function (x, i) { return '<tr><th scope="row">' + (i + 1) + '</th><td>' + (x.k === 'mag' ? 'Bar magnet' : 'Steel bar') + '</td><td>' + x.r + '</td></tr>'; }).join('') + '</tbody></table></div>' : '<p class="muted">No results yet.</p>');
    $('#spinMsg').innerHTML = m.length >= 3 && st.length ? '<b>The magnet always comes to rest North-South. The steel bar can stop in any direction.</b>'
      : m.length >= 3 ? 'North-South every time. Now spin the steel bar.' : m.length ? m.length + ' of 3 magnet spins done.' : '';
    paintNsTabs();
  }
  var STEELREST = [62, 118, 27, 145, 80], steelI = 0;
  $('#spinGo').addEventListener('click', function () {
    if (spinBusy) return; spinBusy = true; this.disabled = true;
    var self = this, k = spinBar, start = spinAng, whirl = 360 * 3 + 40 + Math.random() * 200, end;
    if (k === 'steel') end = STEELREST[steelI++ % STEELREST.length];
    runAnim(4200, function (p) {
      if (k === 'mag') {
        /* whirls round, then swings to and fro about north with smaller and smaller swings */
        if (p < .3) spinAng = start + whirl * (p / .3);
        else { var q = (p - .3) / .7, a0 = ((start + whirl + 180) % 360 + 360) % 360 - 180; spinAng = (a0 || 40) * Math.exp(-3.6 * q) * Math.cos(q * Math.PI * 7) * (1 - q * q); }
      } else { var e = 1 - Math.pow(1 - p, 3); spinAng = lerp(start, 1080 + end, e); }
      drawSpin();
    }, function () {
      spinAng = k === 'mag' ? 0 : end; spinBusy = false; self.disabled = false;
      spins.push({ k: k, r: k === 'mag' ? 'North-South' : end > 70 && end < 110 ? 'East-West' : 'Another direction' });
      if (spins.length > 8) spins.shift();
      drawSpin(k === 'mag' ? 'Rests North-South' : 'Rests in another direction'); paintSpin();
    });
  });
  $$('#nsA [data-bar]').forEach(function (b) { b.addEventListener('click', function () { if (spinBusy) return; spinBar = b.getAttribute('data-bar'); press('#nsA [data-bar]', 'data-bar', spinBar); spinAng = spinBar === 'mag' ? 38 : 100; drawSpin(); }); });
  /* compass walk: the map is not drawn with north at the top */
  var PLACES = [{ n: 'Playground', a: 0 }, { n: 'Pond', a: 90 }, { n: 'Library', a: 180 }, { n: 'Food stall', a: 270 }];
  var WALK = [{ ask: 'north', north: 90 }, { ask: 'south', north: 0 }, { ask: 'north', north: 270 }, { ask: 'south', north: 270 }];
  var wk = 0, wkAng = 300, wkRight = 0, wkOver = false;
  function placeArt(i, x, y) {
    if (i === 0) return G(x, y, 1, St('M-30 16 L-14 -18 L2 16 M-14 -18 H20 M20 -18 L34 16 M20 -18 L8 16', '#F97316', 4) + St('M-2 -18 V2 M10 -18 V2', '#64748B', 2) + R(-6, 2, 20, 4, '#2563EB', 2));
    if (i === 1) return G(x, y, 1, E(0, 6, 36, 15, '#7DD3FC') + E(-4, 3, 22, 6, '#BAE6FD') + E(16, 8, 8, 4, '#22C55E') + C(17, 5, 3, '#F472B6'));
    if (i === 2) return G(x, y, 1, Pa('M-34 -8 L0 -24 L34 -8Z', '#B45309') + R(-28, -8, 56, 28, '#FDE68A') + R(-6, 2, 12, 18, '#92400E') + R(-22, -2, 11, 10, '#0EA5E9') + R(11, -2, 11, 10, '#0EA5E9'));
    return G(x, y, 1, R(-28, -4, 56, 24, '#FDA4AF', 2) + Pa('M-34 -4 L-26 -20 H26 L34 -4Z', '#E11D48') + Pa('M-12 -4 L-9 -20 H9 L12 -4Z', '#FFFFFF') + R(-20, 4, 40, 5, '#9F1239'));
  }
  function drawWalk() {
    var cx = 240, cy = 165, s = R(0, 0, 480, 330, '#DCFCE7') + St('M240 40 V290 M70 165 H410', '#FDE68A', 22) + St('M240 40 V290 M70 165 H410', '#FEF9C3', 14);
    [[240, 48], [414, 162], [240, 282], [66, 162]].forEach(function (q, i) { s += C(q[0], q[1], 42, '#F0FDF4') + placeArt(i, q[0], q[1] - 6) + T(q[0], q[1] + 32, PLACES[i].n, 'vt b'); });
    s += C(cx, cy, 56, '#B45309') + C(cx, cy, 49, '#FFFFFF');
    for (var t = 0; t < 12; t++) { var a = t * Math.PI / 6; s += St('M' + n(cx + Math.sin(a) * 47) + ' ' + n(cy - Math.cos(a) * 47) + ' L' + n(cx + Math.sin(a) * 42) + ' ' + n(cy - Math.cos(a) * 42), '#CBD5E1', 2); }
    var r = wkAng * Math.PI / 180;
    s += '<g transform="translate(' + cx + ' ' + cy + ') rotate(' + n(wkAng) + ')">' + Pa('M0 -40 L11 0 H-11Z', NC) + Pa('M0 40 L11 0 H-11Z', SC) + '</g>' + C(cx, cy, 4, '#FFFFFF') +
      T(cx + Math.sin(r) * 17, cy - Math.cos(r) * 17 + 5, 'N', 'pl sm');
    $('#walkSvg').innerHTML = s;
  }
  function paintWalk() {
    $('#walkAsk').innerHTML = 'Walk ' + (wk + 1) + ' of ' + WALK.length + ': go <b>' + WALK[wk].ask + '</b>. Which place will you reach?';
    $('#walkBtns').innerHTML = PLACES.map(function (p, i) { return '<button type="button" class="btn" data-w="' + i + '"' + (wkOver ? ' disabled' : '') + '>' + p.n + '</button>'; }).join('');
  }
  function startWalk(i, anim) {
    wk = i; wkOver = false; $('#walkMsg').innerHTML = ''; paintWalk();
    var from = wkAng, to = WALK[wk].north, amp = ((from - to + 540) % 360) - 180;
    if (!anim) { wkAng = to; drawWalk(); return; }
    runAnim(1800, function (p) { wkAng = to + amp * Math.exp(-3.4 * p) * Math.cos(p * Math.PI * 6) * (1 - p * p); drawWalk(); }, function () { wkAng = to; drawWalk(); });
  }
  $('#walkBtns').addEventListener('click', function (e) {
    var b = e.target.closest('[data-w]'); if (!b || wkOver) return;
    var W = WALK[wk], goal = ((W.ask === 'north' ? W.north : W.north + 180) % 360) / 90, pick = +b.getAttribute('data-w');
    if (pick === goal) {
      wkOver = true; paintWalk();
      if (wk === WALK.length - 1) { walkDone = true; paintNsTabs(); }
      $('#walkMsg').innerHTML = '<p class="fbline ok">✓ <b>' + PLACES[goal].n + '.</b> The red N end of the needle points north' + (W.ask === 'south' ? ', so south is the opposite way.' : '.') + '</p><div class="actions"><button type="button" class="btn primary" id="walkNext">' + (wk < WALK.length - 1 ? 'Next walk →' : 'Walk again') + '</button></div>';
    } else $('#walkMsg').innerHTML = '<p class="fbline no">✗ <b>Not the ' + PLACES[pick].n.toLowerCase() + '.</b> Look at the red N end of the needle. It points north.' + (W.ask === 'south' ? ' South is the opposite way.' : '') + '</p>';
  });
  $('#walkMsg').addEventListener('click', function (e) { if (e.target.id === 'walkNext') startWalk((wk + 1) % WALK.length, true); });
  $('#nsTabs').addEventListener('click', function (e) { var b = e.target.closest('[data-tab]'); if (b) { stopAnim(); leave.s4(); nsTab = b.getAttribute('data-tab'); paintNsTabs(); if (nsTab === 'B') startWalk(wk, true); } });
  leave.s4 = function () { if (spinBusy) { spinBusy = false; $('#spinGo').disabled = false; spinAng = spinBar === 'mag' ? 0 : 100; drawSpin(); } wkAng = WALK[wk].north; drawWalk(); };
  paintNsTabs(); drawSpin(); paintSpin(); startWalk(0, false);
  qset('#qs4', ['q6']);

  /* =================================================================
     Scene 5 · Magnet workshop
     ================================================================= */
  var mkTab = 'A', stObj = 'steel', stPole = 'N', stM = 0, stN = 0, stX = 90, stDown = false, stLift = 1, stLast = '', stTask = {}, stBusy = false;
  var SOBJ = { steel: ['steel bar', 1], iron: ['iron bar', 1], alu: ['aluminium bar', 0], plastic: ['plastic bar', 0] };
  var NX0 = 90, NX1 = 390, FULL = 8;
  function emBest() { return emRuns.some(function (r) { return r.n > 0; }); }
  function paintMakeTabs() { tabs('#makeTabs', [['A', 'Stroke method', stTask.make && stTask.undo && stTask.other], ['B', 'Electrical method', emBest()]], mkTab); $('#mkA').hidden = mkTab !== 'A'; $('#mkB').hidden = mkTab !== 'B'; }
  function stClips() { return Math.floor(Math.abs(stM) / 2); }
  function drawStroke() {
    var y = 138, s = grid(480, 280), k = stClips(), i;
    s += R(80, 244, 320, 26, '#E2E8F0', 5, ' stroke="#CBD5E1" stroke-width="2"');
    for (i = 0; i < 14 - k; i++) s += clip(106 + i * 21, 246, i % 2 ? 62 : -58);
    s += plain(NX0, y, NX1 - NX0, 20, stObj) + T(240, y + 40, SOBJ[stObj][0], 'vt b');
    [[NX0 + 9, 0], [NX1 - 9, 1], [NX0 + 24, 2], [NX1 - 24, 3]].forEach(function (q) { if (q[1] < k) s += clip(q[0], y + 18); });
    /* the magnet stands upright; its lower pole touches the bar */
    var my = y - 92 - 34 * stLift, x = stX;
    s += '<g transform="rotate(8 ' + n(x) + ' ' + n(my + 90) + ')">' + R(x - 17, my, 34, 46, stPole === 'N' ? SC : NC, 4) + R(x - 17, my + 45, 34, 46, stPole === 'N' ? NC : SC, 4) + T(x, my + 29, opp(stPole), 'pl') + T(x, my + 76, stPole, 'pl') + '</g>';
    s += tag(16, 226, 'STROKES ' + stN) + tag(464, 226, 'PAPER CLIPS ' + k, 'end');
    $('#strokeSvg').innerHTML = s;
  }
  function strokeText() {
    var m;
    if (!stN) m = 'The bar picks up no paper clips yet.';
    else if (!SOBJ[stObj][1]) m = '<b>Still 0 paper clips.</b> ' + (stObj === 'alu' ? 'Aluminium' : 'Plastic') + ' is not a magnetic material. It cannot be made into a magnet.';
    else if (stLast === 'undo') m = '<b>That undid some of your work.</b> ' + (Math.abs(stM) ? 'The bar is weaker now. ' : 'The bar is not a magnet now. ') + 'Keep to the same direction and the same pole.';
    else if (Math.abs(stM) >= FULL) m = '<b>The ' + SOBJ[stObj][0] + ' is a magnet.</b> It picks up 4 steel paper clips.';
    else m = stClips() ? 'It is turning into a magnet: ' + stClips() + ' paper clip' + (stClips() > 1 ? 's' : '') + '. Keep stroking the same way.' : 'Not enough strokes yet. Keep stroking the same way.';
    $('#strokeMsg').innerHTML = m;
    tasks('#strokeTasks', [['Make a steel or iron bar pick up 4 paper clips.', stTask.make], ['Then stroke backwards, or use the other pole. See what happens.', stTask.undo], ['Try an aluminium or plastic bar.', stTask.other]]);
  }
  /* every full stroke adds or takes away: direction and pole together decide which */
  function countStroke(dir) {
    stN++;
    var d = dir * (stPole === 'N' ? 1 : -1), before = Math.abs(stM);
    if (SOBJ[stObj][1]) { stM = Math.max(-FULL, Math.min(FULL, stM + d)); stLast = Math.abs(stM) < before ? 'undo' : 'add'; if (Math.abs(stM) >= FULL) stTask.make = 1; if (stLast === 'undo' && before >= 2) stTask.undo = 1; }
    else { stLast = 'none'; if (stN >= 4) stTask.other = 1; }
    strokeText(); paintMakeTabs();
  }
  function autoStroke(dir) {
    if (stBusy || stDown) return; stBusy = true;
    var a = dir > 0 ? NX0 + 8 : NX1 - 8, b = dir > 0 ? NX1 - 8 : NX0 + 8, from = stX, counted = false;
    runAnim(900, function (p) {
      if (p < .25) { stX = lerp(from, a, ease(p / .25)); stLift = 1; }
      else if (p < .35) { stX = a; stLift = 1 - seg(p, .25, .35); }
      else if (p < .85) { stLift = 0; stX = lerp(a, b, (p - .35) / .5); }
      else { stX = b; stLift = seg(p, .85, 1); if (!counted) { counted = true; countStroke(dir); } }
      drawStroke();
    }, function () { stBusy = false; if (!counted) countStroke(dir); stLift = 1; drawStroke(); });
  }
  (function () {
    var svg = $('#strokeSvg'), from = 0, peak = 0, dir = 0, used = false;
    svg.addEventListener('pointerdown', function (e) {
      if (stBusy) return; stDown = true; stLift = 0; stX = Math.max(60, Math.min(420, svgX(svg, e))); from = peak = stX; dir = 0; used = false;
      try { svg.setPointerCapture(e.pointerId); } catch (x) { /* synthetic pointer */ }
      drawStroke();
    });
    svg.addEventListener('pointermove', function (e) {
      if (!stDown) return;
      var x = Math.max(60, Math.min(420, svgX(svg, e))); stX = x;
      if (!dir) { if (Math.abs(x - from) > 6) { dir = x > from ? 1 : -1; peak = x; } }
      else if ((x - peak) * dir > 0) peak = x;
      else if ((peak - x) * dir > 14) { from = peak; dir = -dir; peak = x; used = false; }   /* turned back without lifting */
      if (dir && !used && Math.abs(peak - from) >= 200) { used = true; countStroke(dir); }
      drawStroke();
    });
    ['pointerup', 'pointercancel'].forEach(function (t) { svg.addEventListener(t, function () { if (!stDown) return; stDown = false; stLift = 1; drawStroke(); }); });
  })();
  function newBar() { stM = 0; stN = 0; stLast = ''; stLift = 1; stX = 90; drawStroke(); strokeText(); }
  $('#stR').addEventListener('click', function () { autoStroke(1); });
  $('#stL').addEventListener('click', function () { autoStroke(-1); });
  $('#stFlip').addEventListener('click', function () { if (stBusy) return; stPole = opp(stPole); drawStroke(); $('#strokeMsg').innerHTML = 'You are now stroking with the ' + poleTag(stPole) + ' pole.'; });
  $('#stNew').addEventListener('click', function () { if (!stBusy) newBar(); });
  $('#strokeObj').innerHTML = '<span class="g-lab">Stroke a</span>' + Object.keys(SOBJ).map(function (k) { return '<button type="button" class="chip-btn" data-so="' + k + '" aria-pressed="' + (k === stObj) + '">' + SOBJ[k][0] + '</button>'; }).join('');
  $('#strokeObj').addEventListener('click', function (e) { var b = e.target.closest('[data-so]'); if (b && !stBusy) { stObj = b.getAttribute('data-so'); press('#strokeObj [data-so]', 'data-so', stObj); newBar(); } });

  /* electrical method: 10 coils and 1 battery hold 3 clips; clips go up with coils and with batteries */
  var emC = 0, emB = 0, emOn = false, emRuns = [];
  function emClips() { return emC / 10 * 3 * emB; }
  function chips(host, vals, cur, attr) { $(host).innerHTML = vals.map(function (v) { return '<button type="button" class="chip-btn" ' + attr + '="' + v + '" aria-pressed="' + (v === cur) + '">' + v + '</button>'; }).join(''); }
  function batt(x, y) { return R(x, y, 78, 34, '#1E293B', 5) + R(x + 54, y, 24, 34, '#F59E0B', 5) + R(x + 54, y, 10, 34, '#F59E0B') + R(x + 78, y + 10, 7, 14, '#94A3B8', 2) + T(x + 16, y + 23, '−', 'pl') + T(x + 66, y + 23, '+', 'pl'); }
  function drawEM(p) {
    var y = 62, s = grid(480, 280), cl = emOn ? emClips() : 0, i, wire = '#EA580C';
    p = p == null ? 1 : p;
    s += T(240, 30, 'iron nail', 'vt b');
    if (emC) {
      s += St('M150 ' + (y + 8) + ' V214 H' + (emB ? (emB === 2 ? 152 : 196) : 190), wire, 3.5);
      s += St('M330 ' + (y + 8) + ' V136', wire, 3.5) + St('M330 176 V214 H' + (emB ? (emB === 2 ? 322 : 282) : 292), wire, 3.5);
      /* switch in the right-hand wire */
      s += C(330, 138, 4.5, '#0F172A') + C(330, 174, 4.5, '#0F172A') + (emOn ? St('M330 138 V174', '#0F172A', 5) : St('M330 174 L352 144', '#0F172A', 5)) + T(364, 162, 'switch ' + (emOn ? 'on' : 'off'), 'vt', 'start');
    }
    s += R(112, y, 262, 16, '#64748B', 1) + R(102, y - 9, 11, 34, '#475569', 2) + Pa('M374 ' + y + ' L396 ' + (y + 8) + ' L374 ' + (y + 16) + 'Z', '#64748B') + St('M120 ' + (y + 4) + ' H370', '#CBD5E1', 2);
    if (emC) { var step = 180 / emC; for (i = 0; i <= emC; i++) s += St('M' + n(150 + i * step - 2) + ' ' + (y + 19) + ' L' + n(150 + i * step + 2) + ' ' + (y - 3), wire, emC > 20 ? 3 : 3.8); s += T(240, y + 40, emC + ' coils of wire', 'vt'); }
    if (emB === 1) s += batt(198, 197); if (emB === 2) s += batt(154, 197) + batt(239, 197);
    if (!emB) s += T(240, 219, emC ? 'no battery' : '', 'vt sm');
    /* tray and clips; half the clips go to each end of the nail */
    s += R(20, 248, 110, 22, '#E2E8F0', 4, ' stroke="#CBD5E1" stroke-width="2"') + R(356, 248, 110, 22, '#E2E8F0', 4, ' stroke="#CBD5E1" stroke-width="2"');
    for (i = 0; i < 18; i++) {
      var leftSide = i % 2 === 0, j = Math.floor(i / 2), tx = (leftSide ? 32 : 368) + j * 10.5, ty = 250, up = i < cl;
      var row = Math.floor(j / 3), ex = (leftSide ? 101 : 368) + (j % 3) * 9 + (row % 2 ? 4 : 0), ey = y + 15 + row * 8, e = ease(p), tilt = [0, 16, -16][(j + row) % 3];
      s += up ? clip(lerp(tx, ex, e), lerp(ty, ey, e), lerp(50, tilt, e)) : clip(tx, ty, j % 2 ? 55 : -55);
    }
    if (emOn) s += pill(436, 30, 76, cl + ' clips', cl ? 'ok' : '');
    $('#emSvg').innerHTML = s;
  }
  function paintEM() {
    chips('#emCoils', [0, 10, 20, 30], emC, 'data-c'); chips('#emBatt', [0, 1, 2], emB, 'data-b');
    $('#emGo').textContent = emOn ? 'Switch off' : 'Switch on';
    $('#emLog').innerHTML = '<h4 class="mini">My results</h4>' + (emRuns.length ? '<div class="scroll"><table class="data"><thead><tr><th scope="col">Coils</th><th scope="col">Batteries</th><th scope="col">Paper clips picked up</th></tr></thead><tbody>' + emRuns.map(function (r) { return '<tr><td>' + r.c + '</td><td>' + r.b + '</td><td>' + r.n + '</td></tr>'; }).join('') + '</tbody></table></div>' : '<p class="muted">No results yet.</p>');
  }
  function emSet(c, b) { emC = c; emB = b; emOn = false; $('#emMsg').innerHTML = ''; stopAnim(); drawEM(); paintEM(); }
  $('#emCoils').addEventListener('click', function (e) { var b = e.target.closest('[data-c]'); if (b) emSet(+b.getAttribute('data-c'), emB); });
  $('#emBatt').addEventListener('click', function (e) { var b = e.target.closest('[data-b]'); if (b) emSet(emC, +b.getAttribute('data-b')); });
  $('#emGo').addEventListener('click', function () {
    if (emOn) { emOn = false; stopAnim(); drawEM(); paintEM(); $('#emMsg').innerHTML = '<p class="fbline">Switched off. The paper clips drop.</p>'; return; }
    if (!emC || !emB) { $('#emMsg').innerHTML = '<p class="fbline no">✗ <b>Nothing happens.</b> ' + (!emC && !emB ? 'The nail has no wire around it and no battery.' : !emC ? 'There is no wire around the nail.' : 'There is no battery joined to the wire.') + '</p>'; return; }
    emOn = true; var run = { c: emC, b: emB, n: emClips() }, prev = emRuns[emRuns.length - 1], msg = '<b>The nail is a magnet.</b> It picks up ' + run.n + ' paper clips.';
    if (prev && (prev.c !== run.c || prev.b !== run.b)) {
      if (prev.c !== run.c && prev.b !== run.b) msg += ' You changed the coils <b>and</b> the batteries, so you cannot tell which one made the difference. Change only one.';
      else if (prev.c !== run.c) msg += ' You changed only the coils. <b>More coils make the magnet stronger.</b>';
      else msg += ' You changed only the batteries. <b>More batteries make the magnet stronger.</b>';
    }
    if (!emRuns.some(function (r) { return r.c === run.c && r.b === run.b; })) emRuns.push(run); else { emRuns = emRuns.filter(function (r) { return !(r.c === run.c && r.b === run.b); }); emRuns.push(run); }
    paintEM(); paintMakeTabs(); $('#emMsg').innerHTML = '<p class="fbline ok">✓ ' + msg + '</p>';
    runAnim(600, drawEM, function () { drawEM(1); });
  });
  $('#makeTabs').addEventListener('click', function (e) { var b = e.target.closest('[data-tab]'); if (b) { stopAnim(); leave.s5(); mkTab = b.getAttribute('data-tab'); paintMakeTabs(); } });
  leave.s5 = function () { stBusy = false; stDown = false; stLift = 1; drawStroke(); drawEM(1); };
  paintMakeTabs(); newBar(); emSet(0, 0);
  qset('#qs5', ['q7', 'q8', 'q9']);

  /* =================================================================
     Scene 6 · Magnets around us
     ================================================================= */
  var POWER = [['att', 'Attracts magnetic materials'], ['rep', 'Repels another magnet'], ['ns', 'Points North-South']];
  function lbl(x, y, s, a) { return T(x, y, s, 'vt', a); }
  var USES = [
    { id: 'fridge', name: 'Fridge door', pow: 'att', hint: 'The door frame is made of steel. The door must stay shut.', why: 'There is a magnet in the rim of the door. It attracts the steel frame, so the door stays shut.',
      draw: function (p) { var a = 34 * (1 - ease(p)), s = grid(360, 210) + tag(14, 20, 'SEEN FROM ABOVE');
        s += R(100, 32, 160, 58, '#E2E8F0', 4, ' stroke="#CBD5E1" stroke-width="2"') + lbl(180, 64, 'inside the fridge') + R(100, 84, 160, 12, '#94A3B8') + lbl(270, 95, 'steel frame', 'start');
        s += '<g transform="rotate(' + n(a) + ' 100 104)">' + R(100, 104, 160, 20, '#F8FAFC', 3, ' stroke="#94A3B8" stroke-width="2"') + R(100, 96, 80, 8, NC) + R(180, 96, 80, 8, SC) + '</g>';
        return s + (p >= 1 ? pill(180, 170, 230, 'magnet attracts steel frame', 'ok') : p === 0 ? lbl(80, 160, 'open door') : ''); } },
    { id: 'crane', name: 'Scrap crane', pow: 'att', hint: 'It lifts steel cans and leaves aluminium cans behind.', why: 'The magnet attracts the steel cans. Aluminium is not a magnetic material, so those cans stay behind.',
      draw: function (p) { var my = p < .4 ? lerp(40, 96, ease(p / .4)) : lerp(96, 40, ease(seg(p, .5, 1))), s = grid(360, 210) + St('M180 0 V' + n(my), '#334155', 4) + R(98, my, 164, 22, '#475569', 6) + T(180, my + 16, 'magnet', 'pl sm');
        s += R(20, 176, 320, 8, '#94A3B8'); function c(x, y, col) { return R(x - 13, y, 26, 40, '#CBD5E1', 4) + R(x - 13, y + 9, 26, 22, col); }
        var up = p > .4 ? my + 22 : 136; [120, 180, 240].forEach(function (x) { s += c(x, p > .4 ? Math.min(136, up) : 136, '#16A34A'); }); s += c(60, 136, '#0EA5E9') + c(150, 136, '#0EA5E9') + c(210, 136, '#0EA5E9') + c(300, 136, '#0EA5E9');
        return s + C(80, 199, 6, '#16A34A') + lbl(92, 204, 'steel', 'start') + C(200, 199, 6, '#0EA5E9') + lbl(212, 204, 'aluminium', 'start'); } },
    { id: 'pcase', name: 'Pencil case', pow: 'att', hint: 'The lid has a magnet. The box has a steel strip.', why: 'The magnet in the lid attracts the steel strip, so the lid stays shut.',
      draw: function (p) { var a = 34 * (1 - ease(p)), s = grid(360, 210) + tag(14, 20, 'SEEN FROM THE SIDE');
        s += R(90, 124, 160, 48, '#8B5CF6', 4) + R(224, 118, 26, 10, '#94A3B8', 1) + lbl(258, 130, 'steel strip', 'start');
        s += '<g transform="rotate(' + n(-a) + ' 90 118)">' + R(90, 96, 160, 13, '#A78BFA', 4) + R(224, 109, 13, 9, NC) + R(237, 109, 13, 9, SC) + '</g>';
        return s + (p >= 1 ? pill(180, 194, 220, 'magnet attracts steel strip', 'ok') : p === 0 ? lbl(170, 198, 'lid open') : ''); } },
    { id: 'compass', name: 'Compass', pow: 'ns', hint: 'A hiker uses it to find the way.', why: 'The needle is a small magnet that is free to turn. It comes to rest pointing North-South.',
      draw: function (p) { var a = p >= 1 ? 0 : 130 * Math.exp(-3.4 * p) * Math.cos(p * Math.PI * 6) * (1 - p * p), s = grid(360, 210) + C(180, 92, 76, '#B45309') + C(180, 92, 68, '#FFFFFF') + T(180, 42, 'N', 'vt b') + T(180, 154, 'S', 'vt b') + T(234, 97, 'E', 'vt b') + T(126, 97, 'W', 'vt b');
        s += '<g transform="translate(180 92) rotate(' + n(a) + ')">' + Pa('M0 -44 L10 0 H-10Z', NC) + Pa('M0 44 L10 0 H-10Z', SC) + '</g>' + C(180, 92, 4, '#FFFFFF'); return s + (p >= 1 ? pill(180, 192, 190, 'rests North-South', 'ok') : ''); } },
    { id: 'train', name: 'Magnetic train', pow: 'rep', hint: 'It floats above its track.', why: 'Magnets in the train and in the track have like poles facing. They repel, so the train floats above the track.',
      draw: function (p) { var lift = 20 * ease(clamp01(p / .4)), x = p > .45 ? lerp(0, 60, ease(seg(p, .45, 1))) : 0, y = 134 - lift, s = grid(360, 210), i;
        s += G(x, 0, 1, Pa('M30 ' + n(y) + ' C34 ' + n(y - 56) + ' 70 ' + n(y - 66) + ' 104 ' + n(y - 66) + ' H270 V' + n(y) + 'Z', '#F8FAFC', ' stroke="#94A3B8" stroke-width="2"') + Pa('M52 ' + n(y - 32) + ' C60 ' + n(y - 50) + ' 76 ' + n(y - 54) + ' 92 ' + n(y - 54) + ' V' + n(y - 32) + 'Z', '#0EA5E9') + R(110, y - 54, 34, 22, '#0EA5E9', 3) + R(154, y - 54, 34, 22, '#0EA5E9', 3) + R(198, y - 54, 34, 22, '#0EA5E9', 3) + R(50, y - 16, 210, 14, NC, 2) + T(80, y - 4, 'N', 'pl sm') + T(230, y - 4, 'N', 'pl sm'));
        s += R(0, 138, 360, 14, NC) + R(0, 152, 360, 14, SC); for (i = 0; i < 4; i++) s += T(40 + i * 94, 150, 'N', 'pl sm') + T(40 + i * 94, 164, 'S', 'pl sm');
        return s + (p >= 1 ? pill(180, 190, 200, 'like poles repel', 'ok') : lbl(180, 192, 'track')); } },
    { id: 'ufo', name: 'Floating toy', pow: 'rep', hint: 'Nothing holds the toy up, but it does not fall. A rod stops it sliding off.', why: 'The toy and the base both have magnets. Like poles face each other and repel, so the toy floats.',
      draw: function (p) { var y = p >= 1 ? 84 : lerp(118, 84, ease(clamp01(p / .5))) + Math.sin(p * 20) * 6 * (1 - p), s = grid(360, 210) + R(110, 150, 140, 14, NC, 3) + R(110, 164, 140, 12, SC, 3) + T(180, 162, 'N', 'pl sm') + St('M180 150 V26', '#CBD5E1', 4);
        s += Pa('M146 ' + n(y - 6) + ' a34 30 0 0 1 68 0Z', '#BAE6FD', ' stroke="#7DD3FC" stroke-width="2"') + C(180, y - 16, 9, '#22C55E') + C(177, y - 18, 1.8, '#0F172A') + C(184, y - 18, 1.8, '#0F172A') + E(180, y, 74, 15, '#8B5CF6') + R(130, y + 9, 100, 13, NC, 5) + T(180, y + 20, 'N', 'pl sm');
        return s + (p >= 1 ? pill(180, 196, 180, 'like poles repel', 'ok') : ''); } }
  ];
  var use = null, useOk = {}, useTry = {};
  function U() { return USES.filter(function (u) { return u.id === use; })[0]; }
  function paintUseBtns() {
    $('#useBtns').innerHTML = USES.map(function (u) { return '<button type="button" class="tile" data-u="' + u.id + '" aria-pressed="' + (use === u.id) + '">' + art(u.id) + '<span>' + u.name + '</span><span class="st">' + (useOk[u.id] ? '✓' : '') + '</span></button>'; }).join('');
    var k = Object.keys(useOk).length;
    $('#useSeen').innerHTML = k === 6 ? '<b>All six done.</b> Three things a magnet can do, many uses.' : k + ' of 6 done.';
  }
  function paintUse(play) {
    var u = U(); if (!u) return;
    var ok = useOk[u.id], tr = useTry[u.id] || [];
    $('#usePanel').innerHTML = '<div class="use-wrap"><div class="viewer"><svg id="useSvg" viewBox="0 0 360 210" role="img" aria-label="' + u.name + '">' + u.draw(ok && !play ? 1 : 0) + '</svg></div><div><h4>' + u.name + '</h4><p>' + u.hint + '</p>' +
      (ok ? '' : '<p class="instr">What does its magnet do?</p>') + '<div class="pick">' + POWER.map(function (w) {
        var t = tr.indexOf(w[0]) >= 0, r = ok && w[0] === u.pow;
        return ok && !r ? '' : '<button type="button" class="' + (t ? 'tried' : r ? 'right' : '') + '" data-pw="' + w[0] + '"' + (t || ok ? ' disabled' : '') + '>' + (t ? '✗ ' : r ? '✓ ' : '') + w[1] + '</button>';
      }).join('') + '</div>' + (ok ? '<p class="fbline ok">' + u.why + '</p><button type="button" class="btn small" id="useAgain">Watch again</button>' : tr.length ? '<p class="fbline no">✗ Not that one. Read the clue again.</p>' : '') + '</div></div>';
    if (play) runAnim(2400, function (p) { var v = $('#useSvg'); if (v) v.innerHTML = u.draw(p); });
  }
  $('#useBtns').addEventListener('click', function (e) { var b = e.target.closest('[data-u]'); if (b) { stopAnim(); use = b.getAttribute('data-u'); paintUseBtns(); paintUse(); } });
  $('#usePanel').addEventListener('click', function (e) {
    if (e.target.id === 'useAgain') { paintUse(true); return; }
    var b = e.target.closest('[data-pw]'); if (!b || useOk[use]) return;
    var w = b.getAttribute('data-pw'), u = U();
    if (w === u.pow) { useOk[use] = 1; paintUseBtns(); paintUse(true); } else { (useTry[use] = useTry[use] || []).push(w); paintUse(); }
  });
  leave.s6 = function () { if (use) paintUse(); };
  paintUseBtns();
  qset('#qs6', ['q10']);

  /* =================================================================
     Scene 7 · Mystery bars: only the tests decide
     ================================================================= */
  var KIND = { mag: 'Magnet', sm: 'Magnetic material', non: 'Non-magnetic material' };
  var CASES = [
    { id: '1', t: 'sm', look: 'steel', name: 'a steel bar' }, { id: '2', t: 'mag', a: 'N' }, { id: '3', t: 'non', look: 'wood', name: 'a wooden bar' },
    { id: '4', t: 'mag', a: 'S' }, { id: '5', t: 'non', look: 'alu', name: 'an aluminium bar' }, { id: '6', t: 'sm', look: 'iron', name: 'an iron bar' }
  ];
  var TESTS = [['N', 'A'], ['N', 'B'], ['S', 'A'], ['S', 'B']];
  var mys = '1', log = {}, solved = {}, slips = {}, mBusy = false;
  CASES.forEach(function (c) { log[c.id] = {}; slips[c.id] = 0; });
  function K() { return CASES.filter(function (c) { return c.id === mys; })[0]; }
  function outcome(c, pole, end) { if (c.t === 'non') return 'none'; if (c.t === 'sm') return 'attract'; return (end === 'A' ? c.a : opp(c.a)) === pole ? 'repel' : 'attract'; }
  /* which answers still fit the evidence */
  function fits(c) {
    var L = log[c.id], r = Object.keys(L);
    if (!r.length) return ['mag', 'sm', 'non'];
    if (r.some(function (k) { return L[k] === 'repel'; })) return ['mag'];
    if (r.some(function (k) { return L[k] === 'none'; })) return ['non'];
    if ((L.NA && L.NB) || (L.SA && L.SB) || (L.NA && L.SA) || (L.NB && L.SB)) return ['sm'];
    return ['mag', 'sm'];
  }
  function drawMys(c, pole, end, p, res) {
    var s = grid(480, 170) + tag(14, 22, 'BAR ' + c.id) + R(0, 120, 480, 5, '#94A3B8');
    var hx = 170, wx = 262, w = 150;
    if (pole) { var near = ease(clamp01(p / .5)); hx = lerp(150, 212, near); if (p > .5) { var q = ease(seg(p, .5, .9)); if (res === 'attract') wx = lerp(262, 212, q); if (res === 'repel') wx = lerp(262, 312, q); } }
    var done = solved[c.id], left = end || 'A';
    if (done && !pole) s += c.t === 'mag' ? bar(wx, 82, w, 36, c.a) : plain(wx, 82, w, 36, c.look);
    else { s += R(wx, 82, w, 36, '#E7D3B0', 3) + St('M' + n(wx + 26) + ' 82 l10 36 M' + n(wx + 62) + ' 82 l10 36 M' + n(wx + 98) + ' 82 l10 36', '#CBB287', 2) + T(wx + w / 2, 107, '?', 'vt b'); }
    s += T(wx + 12, 142, 'end ' + left, 'vt', 'start') + T(wx + w - 8, 142, 'end ' + (left === 'A' ? 'B' : 'A'), 'vt', 'end');
    s += bar(hx - 136, 82, 136, 36, opp(pole || 'N')) + hand(hx - 142, 100);
    if (pole && p >= .9) s += pill(res === 'attract' ? 240 : 300, 46, res === 'none' ? 150 : 110, res === 'none' ? 'nothing happens' : res, res === 'attract' ? 'ok' : '');
    if (done && !pole) s += pill(300, 46, 210, cap(c.t === 'mag' ? 'a bar magnet' : c.name), 'ok');
    $('#mysSvg').innerHTML = s;
  }
  var RES = { attract: 'attracts', repel: 'repels', none: 'nothing happens' };
  function paintMys(fresh) {
    var c = K(), L = log[c.id], sv = solved[c.id];
    $('#mysCases').innerHTML = CASES.map(function (x) {
      return '<button type="button" class="spec-btn' + (x.id === mys ? ' cur' : '') + '" data-case="' + x.id + '" aria-pressed="' + (x.id === mys) + '"><span class="spec-id">' + x.id + '</span><span class="spec-look">' + (solved[x.id] ? KIND[x.t] : Object.keys(log[x.id]).length + ' tests') + '</span>' + (solved[x.id] ? '<span class="stamp">' + '★'.repeat(solved[x.id]) + '</span>' : '') + '</button>';
    }).join('');
    $('#mysTests').innerHTML = TESTS.map(function (t) { return '<button type="button" class="btn" data-t="' + t[0] + t[1] + '"' + (mBusy ? ' disabled' : '') + '>' + poleTag(t[0]) + '&nbsp;pole to end ' + t[1] + '</button>'; }).join('');
    var ks = Object.keys(L);
    $('#mysEv').innerHTML = ks.length ? ks.map(function (k) { return '<li class="' + (k === fresh ? 'fresh' : '') + '"><span class="ev-badge">' + k.charAt(0) + '→' + k.charAt(1) + '</span><span>' + k.charAt(0) + ' pole near end ' + k.charAt(1) + ': <b>' + RES[L[k]] + '</b></span></li>'; }).join('') : '<li><span class="muted">No tests yet.</span></li>';
    $('#mysCands').innerHTML = Object.keys(KIND).map(function (k) { var r = sv && k === c.t; return '<button type="button" class="' + (r ? 'right' : '') + '" data-v="' + k + '"' + (sv || mBusy ? ' disabled' : '') + '>' + (r ? '✓ ' : '') + KIND[k] + '</button>'; }).join('');
    var d = Object.keys(solved).length, tot = Object.keys(solved).reduce(function (a, k) { return a + solved[k]; }, 0);
    $('#mysScore').innerHTML = '<span class="score-pill">Bars solved: ' + d + ' / 6 · ★ ' + tot + '</span>' + (d === 6 ? ' <span class="muted">All solved.</span>' : '');
  }
  $('#mysCases').addEventListener('click', function (e) { var b = e.target.closest('[data-case]'); if (b && !mBusy) { mys = b.getAttribute('data-case'); $('#mysMsg').innerHTML = ''; drawMys(K()); paintMys(); } });
  $('#mysTests').addEventListener('click', function (e) {
    var b = e.target.closest('[data-t]'); if (!b || mBusy) return;
    var c = K(), k = b.getAttribute('data-t'), po = k.charAt(0), en = k.charAt(1), res = outcome(c, po, en);
    mBusy = true; $('#mysMsg').innerHTML = ''; paintMys();
    var wasSolved = solved[c.id]; if (wasSolved) delete solved[c.id];
    runAnim(1300, function (p) { drawMys(c, po, en, p, res); }, function () { if (wasSolved) solved[c.id] = wasSolved; mBusy = false; log[c.id][k] = res; paintMys(k); });
    if (wasSolved) solved[c.id] = wasSolved;
  });
  $('#mysCands').addEventListener('click', function (e) {
    var b = e.target.closest('[data-v]'); if (!b || mBusy) return;
    var c = K(), v = b.getAttribute('data-v'), f = fits(c), L = log[c.id], seen = Object.keys(L).map(function (k) { return L[k]; }), m;
    if (!seen.length) m = '<p class="fbline hint"><b>Test it first.</b> You have no evidence yet.</p>';
    else if (f.indexOf(v) < 0) {
      slips[c.id]++;
      m = seen.indexOf('repel') >= 0 ? 'One end was repelled. Only a magnet can be repelled.' : seen.indexOf('none') >= 0 ? 'Nothing happened. A magnet or a magnetic material would have moved.' : v === 'non' ? 'It was attracted. A non-magnetic material is never attracted.' : 'It was attracted every time. A magnet would have been repelled in one of those tests.';
      m = '<p class="fbline no">✗ <b>Your tests do not fit that.</b> ' + m + '</p>';
    } else if (f.length > 1) m = '<p class="fbline hint"><b>It could be, but you have not proved it.</b> Magnets and magnetic materials are both attracted. <span class="instr">Test the other end with the same pole.</span></p>';
    else {
      solved[c.id] = Math.max(1, 3 - slips[c.id] - (seen.length > 2 ? 1 : 0)); drawMys(c);
      m = '<p class="fbline ok">✓ <b>Proved: bar ' + c.id + ' is a ' + KIND[c.t].toLowerCase() + '.</b> ' + { mag: 'One end was repelled, so it must be a magnet.', sm: 'It was attracted every time and never repelled.', non: 'The magnet did nothing to it.' }[c.t] + (c.look === 'alu' ? ' Aluminium is a metal, but it is not magnetic.' : '') + ' ' + '★'.repeat(solved[c.id]) + '</p>';
    }
    paintMys(); $('#mysMsg').innerHTML = m;
  });
  leave.s7 = function () { mBusy = false; drawMys(K()); paintMys(); };
  drawMys(K()); paintMys();
  qset('#qs7', ['q11', 'q12']);

  /* =================================================================
     Finale · Magnet sprint
     ================================================================= */
  var DECKS = {
    l1: { name: 'Level 1 · magnetic or not?', groups: ['Magnetic material', 'Non-magnetic material'], cards: [
      ['nail', 'made of iron', 0, 'nail'], ['paper clip', 'made of steel', 0, 'clip'], ['screw', 'made of steel', 0, 'screw'], ['food can', 'made of steel', 0, 'scan'],
      ['needle', 'made of steel', 0, 'needle'], ['scissors', 'blades made of steel', 0, 'scissors'], ['frying pan', 'made of iron', 0, 'pan'],
      ['drink can', 'made of aluminium', 1, 'acan'], ['foil', 'made of aluminium', 1, 'foil'], ['wire', 'made of copper', 1, 'copper'], ['ruler', 'made of wood', 1, 'ruler'],
      ['bottle', 'made of plastic', 1, 'bottle'], ['marble', 'made of glass', 1, 'marble'], ['eraser', 'made of rubber', 1, 'eraser'], ['book', 'made of paper', 1, 'book'], ['jar', 'made of glass', 1, 'glassjar']] },
    l2: { name: 'Level 2 · what happens?', groups: ['Attract', 'Repel', 'Nothing happens'], cards: [
      ['N faces S', 'two magnets', 0, ['N', 'S']], ['S faces N', 'two magnets', 0, ['S', 'N']], ['N faces N', 'two magnets', 1, ['N', 'N']], ['S faces S', 'two magnets', 1, ['S', 'S']],
      ['N faces steel', 'magnet and steel bar', 0, ['N', 'steel']], ['S faces steel', 'magnet and steel bar', 0, ['S', 'steel']], ['S faces iron', 'magnet and iron bar', 0, ['S', 'iron']],
      ['N faces copper', 'magnet and copper bar', 2, ['N', 'copper']], ['S faces wood', 'magnet and wooden bar', 2, ['S', 'wood']], ['N faces plastic', 'magnet and plastic bar', 2, ['N', 'plastic']], ['S faces aluminium', 'magnet and aluminium bar', 2, ['S', 'alu']],
      ['steel faces steel', 'two steel bars, no magnet', 2, ['steel', 'steel']]] }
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

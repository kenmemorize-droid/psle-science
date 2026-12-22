/* P3 Life cycles: first look. Seven teaching scenes with hands-on activities, then a life-cycle sprint finale.
   1 What is a life cycle · 2 A plant's life cycle (time-lapse + growth record) · 3 Grow it fairly (fair test)
   4 Three stages or four (time-lapse + sort) · 5 Young and adult · 6 Build the cycle · 7 Mystery case (mosquitoes)
   Finale: life-cycle sprint + recap. Activity state is in memory; scored answers go through PSLE.Q. */
(function () {
  'use strict';
  var P = window.PSLE, $ = P.$, $$ = P.$$, esc = P.esc;
  var PAGE = 'P3-life-cycles-first-look';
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
  function G(x, y, k, inner, rot) { return '<g transform="translate(' + n(x) + ' ' + n(y) + ')' + (k && k !== 1 ? ' scale(' + n(k * 100) / 100 + ')' : '') + (rot ? ' rotate(' + n(rot) + ')' : '') + '">' + inner + '</g>'; }
  function rot(a, cx, cy) { return ' transform="rotate(' + a + ' ' + cx + ' ' + cy + ')"'; }
  function grid(w, h) {
    return '<defs><pattern id="g' + w + 'x' + h + '" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" class="gridln"/></pattern></defs>' +
      '<rect width="' + w + '" height="' + h + '" fill="url(#g' + w + 'x' + h + ')" class="gridbg"/>';
  }
  function tag(x, y, s, anchor) { return '<text class="tagtxt" x="' + n(x) + '" y="' + n(y) + '"' + (anchor ? ' text-anchor="' + anchor + '"' : '') + '>' + s + '</text>'; }
  function txt(x, y, s, cls, anchor) { return '<text class="vt' + (cls ? ' ' + cls : '') + '" x="' + n(x) + '" y="' + n(y) + '" text-anchor="' + (anchor || 'middle') + '">' + s + '</text>'; }
  function pill(x, y, w, s, kind) {
    return '<g class="vpill ' + (kind || '') + '"><rect x="' + n(x - w / 2) + '" y="' + n(y - 13) + '" width="' + w + '" height="26" rx="13"/><text x="' + n(x) + '" y="' + n(y + 4.5) + '" text-anchor="middle">' + s + '</text></g>';
  }
  function lerp(a, b, p) { return a + (b - a) * p; }
  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function yn(v) { return v === 1 ? '<span class="yn y">✓ Yes</span>' : v === 0 ? '<span class="yn n">✗ No</span>' : '<span class="yn">–</span>'; }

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

  /* =================================================================
     Stage pictures (flat, viewBox 0 0 120 90), shared by every scene and the sprint
     ================================================================= */
  function water(y) { return R(0, y, 120, 90 - y, '#BAE6FD') + St('M0 ' + y + ' q10 -4 20 0 t20 0 t20 0 t20 0 t20 0 t20 0', '#38BDF8', 2.5); }
  function soil(y) { return R(0, y, 120, 90 - y, '#D6A35C') + R(0, y, 120, 4, '#B45309') + C(20, y + 18, 2, '#B45309') + C(70, y + 26, 2.5, '#B45309') + C(100, y + 14, 2, '#B45309'); }
  function leaf(cx, cy, rx, ry, a, f) { return E(cx, cy, rx, ry, f || '#22C55E', rot(a || 0, cx, cy)) + St('M' + n(cx - rx * .8 * Math.cos(a * Math.PI / 180)) + ' ' + n(cy - rx * .8 * Math.sin(a * Math.PI / 180)) + ' L' + n(cx + rx * .8 * Math.cos(a * Math.PI / 180)) + ' ' + n(cy + rx * .8 * Math.sin(a * Math.PI / 180)), '#15803D', 1.2); }
  /* an insect seen from above: k scale; o.col body colour; o.wings adds wing covers */
  function insectTop(x, y, k, o) {
    var s = St('M-8 -6 l-10 -10 M0 -7 l-4 -16 M8 -6 l12 -12 M-8 6 l-10 10 M0 7 l-4 16 M8 6 l12 12', '#451A03', 2.2) +
      St('M24 -3 q12 -10 22 -14 M24 3 q12 10 22 14', '#451A03', 1.6) +
      E(-2, 0, 22, 11, o.col) + E(18, 0, 7, 7, o.head || '#451A03') + C(21, -3, 1.4, '#FDE68A') + C(21, 3, 1.4, '#FDE68A');
    if (o.wings) s += Pa('M14 0 C6 -14 -20 -14 -28 -3 C-30 0 -30 0 -28 3 C-20 14 6 14 14 0Z', o.wingCol, ' fill-opacity=".92"') + St('M14 0 H-28', '#451A03', 1.2, ' stroke-opacity=".5"');
    else s += St('M-14 -8 v16 M-6 -10 v20 M2 -10 v20', '#451A03', 1, ' stroke-opacity=".35"');
    return G(x, y, k, s);
  }
  /* a grasshopper seen from the side; wings adds wings along the back */
  function hopper(x, y, k, wings) {
    var s = St('M10 4 l4 14 M2 4 l-2 14', '#3F6212', 2.4) +
      St('M-16 0 L-6 -16 L4 2', '#4D7C0F', 5) + St('M4 2 l2 0', '#4D7C0F', 3) +
      E(-6, 0, 24, 8, '#84CC16') + E(20, -2, 9, 8, '#65A30D') + C(23, -4, 2.4, '#1E293B') +
      St('M24 -9 q10 -14 22 -16', '#3F6212', 1.6) + St('M-26 2 h-4', '#65A30D', 3);
    if (wings) s += Pa('M14 -6 C0 -12 -20 -12 -34 -4 C-20 -4 0 -2 14 -2Z', '#4D7C0F');
    else s += St('M8 -6 q-6 -3 -12 0', '#4D7C0F', 2.5);
    return G(x, y, k, s);
  }
  function tadpoleArt(lg) {
    var s = water(8) + St('M60 48 q14 -8 22 0 t24 -2', '#475569', 7) + E(48, 48, 17, 13, '#334155') + C(41, 44, 2.6, '#F8FAFC') + C(41, 44, 1.2, '#0F172A');
    if (lg > 0) s += St('M62 56 l' + n(6 * lg) + ' ' + n(8 * lg) + ' l' + n(5 * lg) + ' 0', '#334155', 3.4);
    if (lg > .6) s += St('M40 58 l-2 ' + n(8 * (lg - .6) / .4), '#334155', 3);
    return s;
  }
  var ART = {
    hen_egg: function () { return Pa('M18 70 C30 56 90 56 102 70 C98 84 22 84 18 70Z', '#D6A35C') + St('M24 68 l14 6 M44 64 l10 10 M68 64 l-8 10 M92 68 l-14 6', '#B07A35', 2) + E(60, 46, 17, 22, '#FEF3C7', ' stroke="#E7C98F" stroke-width="2"') + E(53, 38, 4, 7, '#FFFFFF', ' fill-opacity=".8"'); },
    chick: function () { return St('M52 74 v10 l-5 2 M62 74 v10 l5 2', '#F97316', 3) + C(56, 56, 21, '#FACC15') + E(50, 58, 11, 8, '#EAB308', rot(-15, 50, 58)) + C(76, 34, 13, '#FDE047') + C(80, 31, 2.2, '#1E293B') + Pa('M88 33 L97 36 L88 39Z', '#F97316'); },
    hen: function () {
      return St('M50 72 v12 l-6 2 M62 72 v12 l6 2', '#F59E0B', 3.4) + Pa('M30 46 C14 30 14 22 22 18 C26 30 32 36 38 40Z', '#E2E8F0') + Pa('M32 44 C22 26 28 18 34 18 C34 30 38 38 42 40Z', '#CBD5E1') +
        E(56, 52, 30, 22, '#FFFFFF', ' stroke="#CBD5E1" stroke-width="2"') + E(52, 54, 16, 10, '#F1F5F9', ' stroke="#CBD5E1" stroke-width="1.5"') +
        Pa('M74 40 C76 30 78 24 82 22 L88 36Z', '#FFFFFF') + C(84, 26, 11, '#FFFFFF', ' stroke="#CBD5E1" stroke-width="2"') + Pa('M78 16 q2 -7 6 -2 q3 -6 6 0 q4 -3 4 4 Z', '#DC2626') + Pa('M90 32 q4 8 -2 9 q-3 -4 -1 -9Z', '#DC2626') + Pa('M94 25 L102 28 L94 31Z', '#F59E0B') + C(87, 24, 2, '#1E293B');
    },
    frog_eggs: function () { var s = water(10), pts = [[30, 40], [44, 34], [58, 42], [72, 36], [86, 44], [38, 54], [52, 58], [66, 54], [80, 58], [94, 52], [46, 70], [60, 72], [74, 70], [88, 68], [32, 68]]; pts.forEach(function (p) { s += C(p[0], p[1], 7, '#E0F2FE', ' stroke="#93C5FD" stroke-width="1.5"') + C(p[0], p[1], 2.4, '#1E293B'); }); return s; },
    tadpole: function () { return tadpoleArt(0); },
    tadpole_legs: function () { return tadpoleArt(1); },
    frog: function () {
      return Pa('M22 72 C18 60 30 54 38 62 L48 70Z', '#16A34A') + Pa('M98 72 C102 60 90 54 82 62 L72 70Z', '#16A34A') + Pa('M24 70 C24 44 40 30 60 30 C80 30 96 44 96 70 Z', '#22C55E') + Pa('M38 70 C40 54 50 48 60 48 C70 48 80 54 82 70Z', '#BBF7D0') +
        C(46, 30, 9, '#22C55E') + C(74, 30, 9, '#22C55E') + C(46, 29, 5, '#FEF9C3') + C(74, 29, 5, '#FEF9C3') + C(46, 29, 2.6, '#0F172A') + C(74, 29, 2.6, '#0F172A') + St('M50 44 q10 6 20 0', '#15803D', 2) +
        St('M44 70 l-4 10 l-6 2 M76 70 l4 10 l6 2', '#16A34A', 4) + R(14, 80, 92, 4, '#16A34A', 2);
    },
    roach_egg: function () { var s = R(28, 34, 64, 24, '#7C2D12', 12) + St('M28 40 h64', '#9A3412', 2); for (var i = 0; i < 7; i++) s += St('M' + (38 + i * 7.5) + ' 40 v14', '#9A3412', 1.6); return soil(70) + s; },
    roach_nymph: function () { return insectTop(56, 46, .78, { col: '#B45309' }); },
    roach: function () { return insectTop(54, 46, 1, { col: '#92400E', wings: true, wingCol: '#B45309' }); },
    gh_eggs: function () { var s = Pa('M0 34 l6 -10 l4 10 l6 -14 l4 14 l6 -8 l4 8 l8 -12 l2 12 l8 -10 l4 10 l6 -14 l4 14 l8 -10 l2 10 l8 -12 l4 12 l6 -8 l4 8 l10 -12 l2 12 l6 -6 V40 H0Z', '#4ADE80') + soil(36); for (var i = 0; i < 6; i++) s += E(46 + (i % 3) * 12, 56 + Math.floor(i / 3) * 12, 5, 8, '#FDE68A', ' stroke="#CA8A04" stroke-width="1.2"' + rot(-20, 46 + (i % 3) * 12, 56 + Math.floor(i / 3) * 12)); return s; },
    gh_nymph: function () { return hopper(64, 50, .8, false); },
    grasshopper: function () { return hopper(66, 50, 1.15, true); },
    beetle_eggs: function () { var s = leaf(60, 50, 52, 26, -8); [[46, 46], [54, 42], [62, 46], [50, 52], [58, 52], [66, 50], [70, 44]].forEach(function (p) { s += E(p[0], p[1], 3.4, 4.6, '#FDE047', ' stroke="#CA8A04" stroke-width="1"'); }); return s; },
    grub: function () { var s = soil(0) + St('M84 36 C80 20 56 14 40 24 C22 36 24 64 46 70 C62 74 74 66 78 56', '#FEF3C7', 20) + St('M84 36 C80 20 56 14 40 24 C22 36 24 64 46 70 C62 74 74 66 78 56', '#FDE68A', 20, ' stroke-dasharray="2 9"'); return s + C(80, 54, 10, '#B45309') + St('M72 46 l-6 -6 M76 62 l-6 4 M70 56 l-8 0', '#92400E', 2) + C(83, 51, 1.6, '#1E293B'); },
    beetle_pupa: function () { return soil(0) + E(60, 46, 34, 26, '#B45309', ' fill-opacity=".4"') + E(60, 46, 15, 25, '#FEF3C7', ' stroke="#E7C98F" stroke-width="2"') + C(60, 22, 9, '#FEF3C7', ' stroke="#E7C98F" stroke-width="2"') + St('M52 34 q-6 10 -2 20 M68 34 q6 10 2 20 M56 30 q-4 12 0 26 M64 30 q4 12 0 26', '#D6A35C', 1.6) + St('M60 56 v12', '#E7C98F', 1.4); },
    beetle: function () { return St('M44 36 l-14 -8 M44 46 l-16 0 M44 56 l-14 8 M76 36 l14 -8 M76 46 l16 0 M76 56 l14 8 M54 20 q-4 -10 -10 -12 M66 20 q4 -10 10 -12', '#0F172A', 2.4) + E(60, 50, 22, 26, '#1E3A8A') + St('M60 28 V76', '#0F172A', 2) + E(52, 42, 5, 10, '#60A5FA', ' fill-opacity=".45"') + E(60, 24, 11, 8, '#0F172A'); },
    bfly_egg: function () { return leaf(60, 54, 54, 28, -6) + E(62, 46, 5.5, 7, '#FEF9C3', ' stroke="#EAB308" stroke-width="1.6"') + St('M60 41 v10 M64 41 v10', '#EAB308', .8); },
    caterpillar: function () {
      var s = leaf(60, 72, 56, 14, 0), i;
      for (i = 0; i < 7; i++) s += C(26 + i * 10, 52 - Math.sin(i / 6 * Math.PI) * 10, 8, i === 6 ? '#4D7C0F' : '#84CC16');
      for (i = 0; i < 6; i++) s += St('M' + (26 + i * 10) + ' ' + n(46 - Math.sin(i / 6 * Math.PI) * 10) + ' v10', '#1E293B', 2) + C(26 + i * 10, 54 - Math.sin(i / 6 * Math.PI) * 10, 1.8, '#FACC15');
      return s + C(89, 49, 1.8, '#FEF9C3') + St('M90 44 l4 -6 M86 44 l0 -7', '#1E293B', 1.4);
    },
    chrysalis: function () { return St('M10 12 H110', '#92400E', 5) + St('M60 12 v8', '#CBD5E1', 1.5) + Pa('M60 20 C74 26 76 44 70 60 C66 72 62 80 60 84 C58 80 54 72 50 60 C44 44 46 26 60 20Z', '#65A30D') + Pa('M60 22 C68 30 70 46 66 60 C64 70 62 78 60 84Z', '#4D7C0F', ' fill-opacity=".55"') + St('M50 30 h20', '#CA8A04', 2.2); },
    butterfly: function () {
      return Pa('M60 44 C46 20 20 10 14 22 C8 36 26 46 58 48Z', '#F97316', ' stroke="#1E293B" stroke-width="3"') + Pa('M60 44 C74 20 100 10 106 22 C112 36 94 46 62 48Z', '#F97316', ' stroke="#1E293B" stroke-width="3"') +
        Pa('M58 50 C40 52 26 62 32 74 C38 82 52 70 58 54Z', '#FB923C', ' stroke="#1E293B" stroke-width="3"') + Pa('M62 50 C80 52 94 62 88 74 C82 82 68 70 62 54Z', '#FB923C', ' stroke="#1E293B" stroke-width="3"') +
        C(20, 22, 2.2, '#F8FAFC') + C(100, 22, 2.2, '#F8FAFC') + C(28, 18, 1.8, '#F8FAFC') + C(92, 18, 1.8, '#F8FAFC') + E(60, 50, 3.6, 18, '#1E293B') + St('M58 34 q-6 -12 -12 -16 M62 34 q6 -12 12 -16', '#1E293B', 1.6);
    },
    mos_eggs: function () { var s = water(46); for (var i = 0; i < 14; i++) s += E(32 + i * 4.2, 45 - Math.sin(i / 13 * Math.PI) * 2, 1.8, 4, '#1E293B'); for (var j = 0; j < 12; j++) s += E(36 + j * 4.2, 49 - Math.sin(j / 11 * Math.PI) * 2, 1.8, 4, '#334155'); return s; },
    mos_larva: function () { var s = water(14), i; s += St('M80 14 L74 24', '#334155', 2.6); for (i = 0; i < 8; i++) s += E(lerp(72, 38, i / 7), lerp(28, 66, i / 7), 4.6 - i * .2, 3.4, '#475569', rot(48, lerp(72, 38, i / 7), lerp(28, 66, i / 7))); for (i = 1; i < 7; i++) s += St('M' + n(lerp(72, 38, i / 7)) + ' ' + n(lerp(28, 66, i / 7)) + ' l6 -5 M' + n(lerp(72, 38, i / 7)) + ' ' + n(lerp(28, 66, i / 7)) + ' l-6 5', '#64748B', 1); return s + C(34, 71, 6, '#334155'); },
    mos_pupa: function () { return water(14) + St('M54 14 l2 10 M66 14 l-2 10', '#334155', 2.2) + C(60, 34, 13, '#334155') + St('M60 46 C48 58 54 72 68 70', '#475569', 9) + St('M66 70 l8 4 M66 70 l6 -4', '#475569', 2) + C(56, 31, 2, '#E2E8F0'); },
    mosquito: function () { return St('M54 46 L30 78 M60 48 L52 82 M66 46 L84 80 M56 44 L22 64 M64 44 L100 62', '#334155', 1.6) + E(44, 30, 26, 8, '#E2E8F0', ' fill-opacity=".85" stroke="#94A3B8" stroke-width="1"' + rot(-20, 44, 30)) + E(78, 28, 24, 8, '#E2E8F0', ' fill-opacity=".85" stroke="#94A3B8" stroke-width="1"' + rot(18, 78, 28)) + E(60, 44, 7, 6, '#334155') + E(40, 50, 18, 4.5, '#475569', rot(14, 40, 50)) + St('M24 46 h-0 M28 48 v4 M34 50 v4 M40 51 v4', '#94A3B8', 1.2) + C(70, 40, 4.6, '#1E293B') + St('M74 39 L96 32', '#1E293B', 1.6) + St('M72 36 q4 -6 10 -6', '#334155', 1); },
    seed: function () { return soil(30) + Pa('M42 52 C40 40 56 36 62 44 C68 36 84 40 80 54 C76 66 46 66 42 52Z', '#7C2D12') + E(62, 46, 5, 2.2, '#FEF3C7') + E(54, 50, 6, 3, '#9A3412', ' fill-opacity=".6"'); },
    young_plant: function () { return soil(66) + St('M60 66 V30', '#16A34A', 4) + leaf(46, 50, 14, 6, -20) + leaf(74, 44, 14, 6, 20) + leaf(48, 32, 11, 5, -30, '#4ADE80') + leaf(72, 28, 11, 5, 30, '#4ADE80') + St('M60 70 v12 M60 74 l-8 10 M60 76 l8 8', '#92400E', 1.8); },
    adult_plant: function () { return soil(76) + St('M60 76 V12', '#16A34A', 4) + leaf(44, 62, 15, 6, -15) + leaf(76, 56, 15, 6, 15) + leaf(44, 42, 14, 6, -25) + leaf(76, 36, 14, 6, 25) + leaf(48, 22, 11, 5, -30, '#4ADE80') + flower(72, 48) + flower(46, 32) + flower(66, 18); },
    adult_pods: function () { return soil(76) + St('M60 76 V12', '#16A34A', 4) + leaf(44, 62, 15, 6, -15) + leaf(76, 56, 15, 6, 15) + leaf(44, 40, 14, 6, -25) + leaf(76, 34, 14, 6, 25) + pod(64, 42, 1, '#65A30D') + pod(58, 26, -1, '#65A30D') + pod(64, 58, 1, '#65A30D'); },
    flower: function () { return St('M60 86 V40', '#16A34A', 4) + leaf(48, 66, 13, 5, -20) + G(60, 34, 2.2, flowerIn()); }
  };
  function flowerIn() { return C(0, -5, 4.4, '#E9D5FF') + C(5, -1, 4.4, '#E9D5FF') + C(-5, -1, 4.4, '#E9D5FF') + C(3, 5, 4.4, '#E9D5FF') + C(-3, 5, 4.4, '#E9D5FF') + C(0, 0, 2.6, '#A855F7'); }
  function flower(x, y) { return G(x, y, 1, flowerIn()); }
  function pod(x, y, dir, col) { return Pa('M0 0 C' + 4 * dir + ' 6 ' + 6 * dir + ' 18 ' + 4 * dir + ' 26 C' + 2 * dir + ' 28 ' + 0 + ' 26 ' + 0 + ' 22 C' + 1 * dir + ' 14 ' + 0 + ' 6 0 0Z', col).replace('<path', '<path transform="translate(' + x + ' ' + y + ')"'); }
  function art(id, cls) { return '<svg class="' + (cls || 'sp-art') + '" viewBox="0 0 120 90" aria-hidden="true">' + (ART[id] ? ART[id]() : '') + '</svg>'; }
  function artIn(id, x, y, k) { return G(x, y, k, ART[id] ? ART[id]() : ''); }
  /* a picture clipped into a circle (for the rings) */
  function disc(id, cx, cy, r, uid) {
    var k = (2 * r) / 100;
    return '<clipPath id="cp' + uid + '"><circle cx="' + n(cx) + '" cy="' + n(cy) + '" r="' + n(r - 2) + '"/></clipPath>' +
      '<g clip-path="url(#cp' + uid + ')">' + C(cx, cy, r, '#F8FAFC') + artIn(id, cx - 60 * k, cy - 45 * k, k) + '</g>';
  }

  /* =================================================================
     The living things: stages and what each one is like
     look: young looks like the adult (1/0, null for eggs/seeds) · feed · water: lives in water
     ================================================================= */
  var ANI = [
    { id: 'chicken', name: 'Chicken', n: 3, s: [
      { k: 'Egg', art: 'hen_egg', look: null, feed: null, water: 0, say: 'The hen lays an egg. A chick grows inside it.' },
      { k: 'Young (chick)', art: 'chick', look: 1, feed: 1, water: 0, say: 'The chick hatches. It looks like a small adult covered in soft, fluffy feathers.' },
      { k: 'Adult', art: 'hen', look: null, feed: 1, water: 0, say: 'The chick grows into an adult. The hen lays eggs, so the stages start again.' }] },
    { id: 'frog', name: 'Frog', n: 3, s: [
      { k: 'Egg', art: 'frog_eggs', look: null, feed: null, water: 1, say: 'The frog lays many eggs in water. Each egg has a black dot in a clear jelly.' },
      { k: 'Young (tadpole)', art: 'tadpole', art2: 'tadpole_legs', look: 0, feed: 1, water: 1, say: 'A tadpole hatches. It lives in water and has a tail. Slowly it grows legs and its tail gets shorter.' },
      { k: 'Adult', art: 'frog', look: null, feed: 1, water: 0, say: 'The adult frog has four legs and no tail. It lives on land and in water, and lays eggs in water.' }] },
    { id: 'cockroach', name: 'Cockroach', n: 3, s: [
      { k: 'Egg', art: 'roach_egg', look: null, feed: null, water: 0, say: 'The cockroach lays its eggs inside a hard egg case.' },
      { k: 'Nymph', art: 'roach_nymph', look: 1, feed: 1, water: 0, say: 'A nymph hatches. It looks like the adult, but it is smaller and has no wings.' },
      { k: 'Adult', art: 'roach', look: null, feed: 1, water: 0, say: 'The adult has wings. It lays eggs, so the stages start again.' }] },
    { id: 'grasshopper', name: 'Grasshopper', n: 3, s: [
      { k: 'Egg', art: 'gh_eggs', look: null, feed: null, water: 0, say: 'The grasshopper lays its eggs in the soil.' },
      { k: 'Nymph', art: 'gh_nymph', look: 1, feed: 1, water: 0, say: 'A nymph hatches. It looks like the adult, but it is smaller and has no wings.' },
      { k: 'Adult', art: 'grasshopper', look: null, feed: 1, water: 0, say: 'The adult has wings. It lays eggs in the soil.' }] },
    { id: 'beetle', name: 'Beetle', n: 4, s: [
      { k: 'Egg', art: 'beetle_eggs', look: null, feed: null, water: 0, say: 'The beetle lays its eggs.' },
      { k: 'Larva', art: 'grub', look: 0, feed: 1, water: 0, say: 'A larva hatches. It looks very different from the adult and eats a lot.' },
      { k: 'Pupa', art: 'beetle_pupa', look: 0, feed: 0, water: 0, say: 'The larva becomes a pupa. The pupa does not feed or move. The adult forms inside.' },
      { k: 'Adult', art: 'beetle', look: null, feed: 1, water: 0, say: 'The adult beetle comes out of the pupa. It lays eggs.' }] },
    { id: 'butterfly', name: 'Butterfly', n: 4, s: [
      { k: 'Egg', art: 'bfly_egg', look: null, feed: null, water: 0, say: 'The butterfly lays its eggs on a leaf.' },
      { k: 'Larva', art: 'caterpillar', look: 0, feed: 1, water: 0, say: 'A larva (caterpillar) hatches. It eats leaves and grows quickly.' },
      { k: 'Pupa', art: 'chrysalis', look: 0, feed: 0, water: 0, say: 'The larva becomes a pupa in a hard case. It does not feed or move. The adult forms inside.' },
      { k: 'Adult', art: 'butterfly', look: null, feed: 1, water: 0, say: 'The adult butterfly comes out. It drinks nectar from flowers and lays eggs on leaves.' }] },
    { id: 'mosquito', name: 'Mosquito', n: 4, s: [
      { k: 'Egg', art: 'mos_eggs', look: null, feed: null, water: 1, say: 'The mosquito lays its eggs on stagnant water: still water left standing.' },
      { k: 'Larva', art: 'mos_larva', look: 0, feed: 1, water: 1, say: 'A larva hatches. It lives in the water, feeds, and swims up to the surface to breathe.' },
      { k: 'Pupa', art: 'mos_pupa', look: 0, feed: 0, water: 1, say: 'The larva becomes a pupa. It does not feed. It stays in the water and can still tumble about. The adult forms inside.' },
      { k: 'Adult', art: 'mosquito', look: null, feed: 1, water: 0, say: 'The adult flies out of the water. It lays eggs on stagnant water.' }] }
  ];
  function ani(id) { return ANI.filter(function (a) { return a.id === id; })[0]; }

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

  /* ring geometry shared by scenes 1 and 6: node i of N, clockwise from the top */
  function ringPts(N, cx, cy, r) { var a = []; for (var i = 0; i < N; i++) { var t = (-90 + i * 360 / N) * Math.PI / 180; a.push([cx + r * Math.cos(t), cy + r * Math.sin(t), t]); } return a; }
  function ringArrow(cx, cy, r, t1, t2, gap, cls) {
    var a1 = t1 + gap, a2 = t2 - gap; if (a2 < a1) a2 += Math.PI * 2;
    var x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1), x2 = cx + r * Math.cos(a2), y2 = cy + r * Math.sin(a2);
    var tx = -Math.sin(a2), ty = Math.cos(a2), px = -ty, py = tx, bx = x2 - tx * 10, by = y2 - ty * 10;
    return '<g class="rarrow ' + (cls || '') + '"><path d="M' + n(x1) + ' ' + n(y1) + ' A' + r + ' ' + r + ' 0 ' + (a2 - a1 > Math.PI ? 1 : 0) + ' 1 ' + n(x2) + ' ' + n(y2) + '"/>' +
      '<path class="head" d="M' + n(bx + px * 6) + ' ' + n(by + py * 6) + ' L' + n(x2) + ' ' + n(y2) + ' L' + n(bx - px * 6) + ' ' + n(by - py * 6) + '"/></g>';
  }

  /* =================================================================
     Scene 1 · Stages that go round
     ================================================================= */
  var RINGS = [
    { id: 'chicken', name: 'Chicken', back: 'lays eggs', nodes: [['hen_egg', 'Egg'], ['chick', 'Young (chick)'], ['hen', 'Adult']] },
    { id: 'butterfly', name: 'Butterfly', back: 'lays eggs', nodes: [['bfly_egg', 'Egg'], ['caterpillar', 'Larva'], ['chrysalis', 'Pupa'], ['butterfly', 'Adult']] },
    { id: 'bean', name: 'Green bean plant', back: 'makes seeds', nodes: [['seed', 'Seed'], ['young_plant', 'Young plant'], ['adult_pods', 'Adult plant']] }
  ];
  var BEAN_SAY = ['A seed is planted in the soil.', 'A young plant grows roots, a stem and leaves. It has no flowers yet.', 'The adult plant has flowers. The flowers become fruits (pods) with seeds inside, and each seed can grow into a new plant.'];
  var rg = 'chicken', rIdx = 0, rLoops = {}, rSeen = {};
  function RG() { return RINGS.filter(function (r) { return r.id === rg; })[0]; }
  function ringSay(r, i) { if (r.id === 'bean') return BEAN_SAY[i]; return ani(r.id).s[i].say; }
  function paintRing(flashBack) {
    var r = RG(), N = r.nodes.length, cx = 260, cy = 162, rad = 106, NR = 46, pts = ringPts(N, cx, cy, rad), s = grid(520, 340), gap = (NR + 8) / rad;
    rSeen[rg] = rSeen[rg] || {}; rSeen[rg][rIdx] = 1;
    for (var i = 0; i < N; i++) s += ringArrow(cx, cy, rad, pts[i][2], pts[(i + 1) % N][2], gap, (i === N - 1 ? 'back' : '') + (i === N - 1 && flashBack ? ' flash' : '') + (i === rIdx - 1 || (rIdx === 0 && i === N - 1 && flashBack) ? ' on' : ''));
    var bt = (pts[N - 1][2] + pts[0][2] + Math.PI * 2) / 2, bx = cx + (rad - 30) * Math.cos(bt), by = cy + (rad - 30) * Math.sin(bt);
    s += txt(bx, by + 4, r.back, 'sm back-lbl' + (flashBack ? ' flash' : ''));
    s += txt(cx, cy - 6, r.name, 'big') + txt(cx, cy + 14, N + ' stages', 'sm');
    pts.forEach(function (p, j) {
      var hi = j === rIdx;
      s += '<g class="rnode' + (hi ? ' cur' : '') + '" data-node="' + j + '" tabindex="0" role="button" aria-label="' + esc(r.nodes[j][1]) + '">' +
        disc(r.nodes[j][0], p[0], p[1], NR, 'r' + j) + C(p[0], p[1], NR, 'none', ' class="rim"') +
        pill(p[0], p[1] + NR + 2, Math.max(64, r.nodes[j][1].length * 7.4 + 18), r.nodes[j][1], hi ? 'cur' : 'soft') + '</g>';
    });
    $('#ringSvg').innerHTML = s;
    $('#ringTabs').innerHTML = RINGS.map(function (x) {
      var done = rLoops[x.id] > 0;
      return '<button type="button" class="lab-tab' + (x.id === rg ? ' cur' : '') + '" data-ring="' + x.id + '" aria-pressed="' + (x.id === rg) + '">' + art(x.nodes[x.nodes.length - 1][0], 'tab-art') + x.name + (done ? ' <span class="tick">✓</span>' : '') + '</button>';
    }).join('');
    $('#ringPanel').innerHTML = '<p class="mini">Stage ' + (rIdx + 1) + ' of ' + N + '</p><h4>' + r.nodes[rIdx][1] + '</h4><p>' + ringSay(r, rIdx) + '</p>';
    var done = RINGS.filter(function (x) { return rLoops[x.id] > 0; }).length;
    $('#ringMsg').innerHTML = flashBack ? '<span class="fbline ok inline">✓ Round and round: the adult ' + r.back + ', so the stages start again.</span>'
      : done === RINGS.length ? 'All three cycles done. A chicken has 3 stages, a butterfly has 4. Different living things, different life cycles.'
        : 'Grow through every stage until you get back to the start.';
  }
  $('#ringTabs').addEventListener('click', function (e) { var b = e.target.closest('[data-ring]'); if (b) { rg = b.getAttribute('data-ring'); rIdx = 0; paintRing(); } });
  $('#ringGrow').addEventListener('click', function () {
    var N = RG().nodes.length;
    if (rIdx === N - 1) { rIdx = 0; rLoops[rg] = (rLoops[rg] || 0) + 1; paintRing(true); } else { rIdx++; paintRing(); }
  });
  function ringPick(e) { var g = e.target.closest('[data-node]'); if (g) { rIdx = +g.getAttribute('data-node'); paintRing(); } }
  $('#ringSvg').addEventListener('click', ringPick);
  $('#ringSvg').addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ringPick(e); } });
  paintRing();
  qset('#qs1', ['q1', 'q2']);

  /* =================================================================
     Scene 2 · Grow a green bean plant (time-lapse + growth record)
     ================================================================= */
  var GROUND = 226, CM = 5.6, day = 0, plantLog = {}, playing = false;
  function heightCm(d) {
    if (d < 5) return 0;
    if (d < 8) return lerp(0, 4, (d - 5) / 3);
    if (d < 30) return lerp(4, 26, (d - 8) / 22);
    if (d < 42) return lerp(26, 31, (d - 30) / 12);
    return lerp(31, 32, clamp01((d - 42) / 14));
  }
  function stageOf(d) { return d < 5 ? 0 : d < 33 ? 1 : 2; }
  var PSTAGE = ['Seed', 'Young plant', 'Adult plant'];
  function leafCount(d) { return d < 7 ? 0 : Math.min(7, 2 + Math.floor((d - 7) / 4)); }
  function seeText(d) {
    if (d < 5) return 'a seed in the soil';
    if (d < 7) return 'a small shoot';
    if (d < 33) return 'a stem and ' + leafCount(d) + ' leaves, no flowers';
    if (d < 42) return 'flowers';
    if (d < 52) return 'green pods (fruits)';
    return 'dry pods with seeds';
  }
  function drawPlant(d) {
    var s = grid(360, 300), h = Math.round(heightCm(d)), hp = heightCm(d) * CM, x0 = 200, top = GROUND - hp, i;
    /* ruler */
    s += R(28, GROUND - 32 * CM - 6, 30, 32 * CM + 12, '#FFFFFF', 4, ' stroke="#CBD5E1"');
    for (i = 0; i <= 32; i += 2) s += St('M58 ' + n(GROUND - i * CM) + ' h' + (i % 10 === 0 ? -12 : -6), '#94A3B8', 1.2) + (i % 10 === 0 ? '<text class="ruler" x="34" y="' + n(GROUND - i * CM + 4) + '">' + i + '</text>' : '');
    s += tag(28, GROUND - 32 * CM - 12, 'cm');
    if (hp > 0) s += St('M64 ' + n(top) + ' H' + (x0 - 10), '#0D9488', 1.4, ' stroke-dasharray="4 4"') + '<g class="hbadge"><rect x="62" y="' + n(top - 24) + '" width="58" height="20" rx="10"/><text x="91" y="' + n(top - 10) + '" text-anchor="middle">' + h + ' cm</text></g>';
    /* soil */
    s += R(70, GROUND, 280, 300 - GROUND, '#D6A35C') + R(70, GROUND, 280, 5, '#B45309') + C(110, GROUND + 30, 3, '#B45309') + C(300, GROUND + 22, 3, '#B45309') + C(250, GROUND + 50, 2.5, '#B45309');
    /* roots */
    if (d >= 4) { var rl = Math.min(56, (d - 3) * 4); s += St('M' + x0 + ' ' + (GROUND + 14) + ' v' + n(rl), '#92400E', 2.4) + (d >= 8 ? St('M' + x0 + ' ' + (GROUND + 24) + ' l-' + n(rl * .4) + ' ' + n(rl * .45) + ' M' + x0 + ' ' + (GROUND + 30) + ' l' + n(rl * .4) + ' ' + n(rl * .4), '#92400E', 1.8) : ''); }
    /* seed (stays until the young plant is established) */
    if (d < 12) s += G(x0, GROUND + 16, 1 + Math.min(d, 5) * .04, Pa('M-14 0 C-15 -9 -3 -12 0 -6 C3 -12 15 -9 14 0 C12 9 -12 9 -14 0Z', '#7C2D12', d >= 7 ? ' fill-opacity="' + n(1 - (d - 7) / 5) + '"' : '') + E(0, -4, 3.4, 1.6, '#FEF3C7'));
    /* stem and leaves */
    if (d >= 5) {
      if (d < 7) { var hk = (d - 5) / 2; s += St('M' + x0 + ' ' + (GROUND + 8) + ' V' + n(GROUND - 14 * hk) + ' q0 -8 -8 -6', '#16A34A', 4); }
      else {
        s += St('M' + x0 + ' ' + (GROUND + 6) + ' C' + (x0 - 4) + ' ' + n(GROUND - hp * .4) + ' ' + (x0 + 4) + ' ' + n(GROUND - hp * .7) + ' ' + x0 + ' ' + n(top), '#16A34A', 4.4);
        var L = leafCount(d);
        for (i = 0; i < L; i++) {
          var f = L === 1 ? 1 : .2 + .8 * (i / (L - 1)), ly = GROUND - hp * f, side = i % 2 ? 1 : -1, age = clamp01((d - 7 - i * 4) / 8), sz = lerp(6, 20, age) * (i === 0 ? .8 : 1);
          s += St('M' + x0 + ' ' + n(ly) + ' l' + n(side * sz * .5) + ' ' + n(-sz * .3), '#16A34A', 2) + leaf(x0 + side * sz * 1.1, ly - sz * .45, sz, sz * .42, side * 18, i === L - 1 ? '#4ADE80' : '#22C55E');
        }
      }
    }
    /* flowers, then pods, then seeds */
    var spots = [[.86, 1], [.66, -1], [.48, 1], [.94, -1]];
    if (d >= 33) spots.forEach(function (sp, k) {
      var on = d - 33 - k * 2; if (on < 0) return;
      var fx = x0 + sp[1] * 10, fy = GROUND - hp * sp[0];
      if (d < 42 + k) s += G(fx, fy, lerp(.6, 1.6, clamp01(on / 3)), flowerIn());
      else {
        var pl = clamp01((d - 42 - k) / 6), col = d >= 52 ? '#D6A35C' : '#65A30D';
        s += G(fx + sp[1] * 4, fy, lerp(.6, 2.1, pl), Pa('M0 0 C' + 4 * sp[1] + ' 6 ' + 6 * sp[1] + ' 18 ' + 4 * sp[1] + ' 26 C' + 2 * sp[1] + ' 28 0 26 0 22 C' + sp[1] + ' 14 0 6 0 0Z', col));
      }
    });
    if (d >= 55) s += C(150, GROUND - 4, 5, '#7C2D12') + C(256, GROUND - 4, 5, '#7C2D12') + C(286, GROUND - 4, 5, '#7C2D12') + tag(300, GROUND + 44, 'NEW SEEDS FALL', 'middle');
    s += tag(132, 22, 'DAY ' + d) + pill(290, 22, 112, PSTAGE[stageOf(d)], stageOf(d) === 2 ? 'ok' : '');
    return s;
  }
  function paintPlant() {
    var st = stageOf(day);
    $('#plantSvg').innerHTML = drawPlant(day);
    $('#plantDay').value = day;
    $('#plantDots').innerHTML = PSTAGE.map(function (nm, i) { return '<span class="sdot' + (i === st ? ' cur' : i < st ? ' past' : '') + '">' + nm + '</span>' + (i < 2 ? '<span class="sarrow">→</span>' : ''); }).join('') + '<span class="sarrow">→ seeds again</span>';
    $('#plantRead').innerHTML = '<div class="read-row"><span class="mini">Day</span><b>' + day + '</b></div><div class="read-row"><span class="mini">Height</span><b>' + Math.round(heightCm(day)) + ' cm</b></div>' +
      '<div class="read-row"><span class="mini">You see</span><b>' + seeText(day) + '</b></div>';
    $('#plantRec').textContent = plantLog[day] ? 'Day ' + day + ' recorded ✓' : 'Record Day ' + day;
    $('#plantRec').disabled = !!plantLog[day];
    var days = Object.keys(plantLog).map(Number).sort(function (a, b) { return a - b; });
    $('#plantLog').innerHTML = '<tr><th>Day</th><th>Height (cm)</th><th>What you see</th><th>Stage</th></tr>' +
      (days.length ? days.map(function (dd) { return '<tr><td>' + dd + '</td><td>' + Math.round(heightCm(dd)) + '</td><td class="rowname">' + seeText(dd) + '</td><td>' + PSTAGE[stageOf(dd)] + '</td></tr>'; }).join('')
        : '<tr><td colspan="4" class="muted">No records yet. Move the slider and press Record.</td></tr>');
    var stages = {}; days.forEach(function (dd) { stages[stageOf(dd)] = 1; });
    var got = Object.keys(stages).length;
    $('#plantMsg').innerHTML = got === 3 ? '<span class="fbline ok inline">✓ You recorded all three stages. Look at your table: the plant became an adult plant on the first day with flowers.</span>'
      : 'Record at least one day in each stage: seed, young plant, adult plant (' + got + ' of 3).';
  }
  function setPlayBtn(b, on) { b.textContent = on ? '❚❚ Pause' : '▶ Play'; b.setAttribute('aria-label', on ? 'Pause' : 'Play'); }
  function stopPlant() { if (playing) { playing = false; stopAnim(); setPlayBtn($('#plantPlay'), false); } }
  $('#plantDay').addEventListener('input', function () { stopPlant(); day = +this.value; paintPlant(); });
  $('#plantPlay').addEventListener('click', function () {
    if (playing) { stopPlant(); return; }
    if (day >= 56) day = 0;
    var d0 = day; playing = true; setPlayBtn(this, true);
    runAnim((56 - d0) * 160, function (p) { var d = Math.round(lerp(d0, 56, p)); if (d !== day) { day = d; paintPlant(); } }, function () { playing = false; setPlayBtn($('#plantPlay'), false); });
  });
  $('#plantRec').addEventListener('click', function () { plantLog[day] = 1; paintPlant(); });
  leave.s2 = stopPlant;
  paintPlant();
  qset('#qs2', ['q3', 'q4']);

  /* =================================================================
     Scene 3 · Grow it fairly
     ================================================================= */
  var FVARS = [
    { id: 'water', name: 'Water each day', a: '50 ml', b: '100 ml' },
    { id: 'soil', name: 'Type of soil', a: 'Garden soil', b: 'Sand' },
    { id: 'seed', name: 'Type of seed', a: 'Green bean', b: 'Balsam' },
    { id: 'place', name: 'Place', a: 'Sunny window', b: 'Shady corner' },
    { id: 'pot', name: 'Size of pot', a: 'Small', b: 'Large' }
  ];
  var FTESTS = [
    { id: 'water', what: 'amount of water', q: 'Does the <b>amount of water</b> given each day affect how tall a green bean plant grows?', start: { water: 0, seed: 1, pot: 1 }, res: [12, 16] },
    { id: 'soil', what: 'type of soil', q: 'Does the <b>type of soil</b> affect how tall a green bean plant grows?', start: { water: 1, soil: 0, place: 1 }, res: [16, 9] }
  ];
  var ft = 'water', ftB = {}, ftOk = {}, ftDone = {}, ftGrew = {};
  function FT() { return FTESTS.filter(function (t) { return t.id === ft; })[0]; }
  function ftReset() { var t = FT(); ftB = {}; FVARS.forEach(function (v) { ftB[v.id] = t.start[v.id] ? 1 : 0; }); ftOk[ft] = false; ftGrew[ft] = 0; }
  function potArt(x, v, g, label) {
    /* v: values of the pot; g: growth 0..1 of the final height in px */
    var big = v.pot ? 1.18 : 1, sand = v.soil, s = '', w = 64 * big, top = 182;
    s += Pa('M' + n(x - w / 2) + ' ' + top + ' H' + n(x + w / 2) + ' L' + n(x + w * .38) + ' 228 H' + n(x - w * .38) + 'Z', '#EA580C') + R(x - w / 2 - 4, top - 6, w + 8, 10, '#F97316', 3) + E(x, top - 1, w / 2, 4, sand ? '#FDE68A' : '#92400E');
    if (g > 0) {
      var hp = g, sp = v.seed ? '#DB2777' : '#16A34A';
      s += St('M' + x + ' ' + (top - 2) + ' V' + n(top - 2 - hp), sp === '#DB2777' ? '#15803D' : '#16A34A', 3.4);
      for (var i = 1; i <= Math.min(4, Math.floor(hp / 18)); i++) s += leaf(x + (i % 2 ? -12 : 12), top - 2 - i * 18 + 4, 10, 4.2, i % 2 ? -20 : 20);
      if (v.seed && hp > 30) s += C(x, top - 4 - hp, 4, '#F472B6');
    }
    s += '<text class="vt b" x="' + x + '" y="246" text-anchor="middle">' + label + '</text>';
    return s;
  }
  function drawFt(g) {
    var t = FT(), va = {}, vb = {};
    FVARS.forEach(function (v) { va[v.id] = 0; vb[v.id] = ftB[v.id]; });
    var s = grid(360, 250), res = t.res;
    if (vb.place) s += R(180, 0, 180, 250, '#E2E8F0', 0, ' fill-opacity=".7"');
    else s += C(338, 26, 12, '#FDE047');
    s += C(160, 26, 12, '#FDE047') + St('M180 8 V200', '#CBD5E1', 1.4, ' stroke-dasharray="5 5"');
    s += tag(16, 24, 'POT A') + tag(196, 24, 'POT B');
    s += potArt(90, va, g * res[0] * 7, 'A') + potArt(270, vb, g * (ftOk[ft] ? res[1] : res[0]) * 7, 'B');
    if (g >= 1) s += pill(90, 166 - res[0] * 7, 70, res[0] + ' cm', '') + pill(270, 166 - res[1] * 7, 70, res[1] + ' cm', '');
    return s;
  }
  function paintFt() {
    var t = FT();
    $('#ftTabs').innerHTML = FTESTS.map(function (x) { return '<button type="button" class="chip-btn" data-ft="' + x.id + '" aria-pressed="' + (x.id === ft) + '">Test ' + FVARS.filter(function (v) { return v.id === x.id; })[0].name.toLowerCase() + (ftDone[x.id] ? ' ✓' : '') + '</button>'; }).join('');
    $('#ftQ').innerHTML = '<span class="mini">Question</span> ' + t.q;
    $('#ftRows').innerHTML = '<div class="ft-row head"><span></span><span>Pot A</span><span>Pot B</span></div>' + FVARS.map(function (v) {
      var diff = ftB[v.id] === 1;
      return '<div class="ft-row"><span class="ft-name">' + v.name + '</span><span class="ft-a">' + v.a + '</span>' +
        '<button type="button" class="ft-b' + (diff ? ' diff' : '') + '" data-var="' + v.id + '" aria-label="Pot B ' + esc(v.name) + ': ' + (diff ? v.b : v.a) + '. Tap to change.">' +
        '<span>' + (diff ? v.b : v.a) + '</span><span class="ft-tag">' + (diff ? 'changed' : 'same') + '</span></button></div>';
    }).join('');
    $('#ftGrow').disabled = !ftOk[ft];
    $('#ftSvg').innerHTML = drawFt(ftGrew[ft] || 0);
  }
  $('#ftTabs').addEventListener('click', function (e) { var b = e.target.closest('[data-ft]'); if (b) { stopAnim(); ft = b.getAttribute('data-ft'); ftReset(); $('#ftMsg').innerHTML = ''; paintFt(); } });
  $('#ftRows').addEventListener('click', function (e) {
    var b = e.target.closest('[data-var]'); if (!b) return;
    var k = b.getAttribute('data-var'); ftB[k] = ftB[k] ? 0 : 1; ftOk[ft] = false; ftGrew[ft] = 0; $('#ftMsg').innerHTML = ''; paintFt();
  });
  $('#ftCheck').addEventListener('click', function () {
    var t = FT(), changed = FVARS.filter(function (v) { return ftB[v.id]; }), test = FVARS.filter(function (v) { return v.id === t.id; })[0];
    var others = changed.filter(function (v) { return v.id !== t.id; });
    if (!ftB[t.id]) {
      ftOk[ft] = false;
      $('#ftMsg').innerHTML = '<p class="fbline no">✗ <b>' + test.name + ' is the same in both pots.</b> That is the thing you are testing, so it must be <b>changed</b> in Pot B.' + (others.length ? ' Also put back: ' + others.map(function (v) { return v.name.toLowerCase(); }).join(', ') + '.' : '') + '</p>';
    } else if (others.length) {
      ftOk[ft] = false;
      $('#ftMsg').innerHTML = '<p class="fbline no">✗ <b>Not fair yet.</b> You also changed: ' + others.map(function (v) { return '<b>' + v.name.toLowerCase() + '</b>'; }).join(', ') +
        '. If the plants grow differently, you could not tell which change caused it. Keep ' + (others.length > 1 ? 'these' : 'it') + ' the same.</p>';
    } else {
      ftOk[ft] = true;
      $('#ftMsg').innerHTML = '<p class="fbline ok">✓ <b>Fair test.</b> Changed: ' + test.name.toLowerCase() + '. Kept the same: ' + FVARS.filter(function (v) { return v.id !== t.id; }).map(function (v) { return v.name.toLowerCase(); }).join(', ') + '. Measure: the height of each plant after 14 days. Press Grow.</p>';
    }
    paintFt();
  });
  $('#ftGrow').addEventListener('click', function () {
    if (!ftOk[ft]) return;
    var t = FT(), me = ft, test = FVARS.filter(function (v) { return v.id === t.id; })[0];
    runAnim(1800, function (p) { ftGrew[me] = p; if (ft === me) $('#ftSvg').innerHTML = drawFt(p); }, function () {
      ftDone[me] = 1; ftGrew[me] = 1;
      var taller = t.res[1] > t.res[0] ? 'B' : 'A';
      $('#ftMsg').innerHTML = '<p class="fbline ok">✓ After 14 days: Pot A ' + t.res[0] + ' cm, Pot B ' + t.res[1] + ' cm. Only the ' + t.what + ' was different, so the difference in height came from the ' + t.what + '. In this test, the plant in Pot ' + taller + ' grew taller.</p>';
      paintFt();
    });
  });
  ftReset(); paintFt();
  qset('#qs3', ['q5', 'q6']);

  /* =================================================================
     Scene 4 · Three stages or four? (time-lapse + sort)
     ================================================================= */
  var aid = 'chicken', at = 0, aSorted = {}, aTried = {}, aPlaying = false;
  function aStage(a, t) { var w = 100 / a.n; return { i: Math.min(a.n - 1, Math.floor(t / w)), p: clamp01((t - Math.min(a.n - 1, Math.floor(t / w)) * w) / w) }; }
  function drawAni(a, t) {
    var st = aStage(a, t), S = a.s[st.i], k = lerp(1.7, 2.05, st.p), s = grid(360, 250);
    var id = S.art2 && st.p > .5 ? S.art2 : S.art;
    s += artIn(id, 180 - 60 * k, 134 - 45 * k, k);
    s += tag(14, 22, 'STAGE ' + (st.i + 1) + ' OF ' + a.n) + pill(180, 236, Math.max(96, S.k.length * 8 + 24), S.k, st.i === a.n - 1 ? 'ok' : '');
    /* progress ticks along the top */
    for (var i = 0; i < a.n; i++) s += R(150 + i * (196 / a.n), 12, 196 / a.n - 6, 6, i < st.i ? '#0F172A' : i === st.i ? '#0D9488' : '#E2E8F0', 3);
    return s;
  }
  function paintAni() {
    var a = ani(aid), st = aStage(a, at), S = a.s[st.i];
    $('#aniTabs').innerHTML = ANI.map(function (x) {
      return '<button type="button" class="ani-tab' + (x.id === aid ? ' cur' : '') + '" data-ani="' + x.id + '" aria-pressed="' + (x.id === aid) + '">' + art(x.s[x.n - 1].art, 'tab-art') + '<span>' + x.name + '</span>' + (aSorted[x.id] ? '<span class="tick">✓</span>' : '') + '</button>';
    }).join('');
    $('#aniSvg').innerHTML = drawAni(a, at);
    $('#aniT').value = at;
    $('#aniStrip').innerHTML = a.s.map(function (x, i) {
      return (i ? '<span class="sarrow">→</span>' : '') + '<button type="button" class="strip-btn' + (i === st.i ? ' cur' : '') + '" data-stage="' + i + '" aria-label="' + esc(x.k) + '">' + art(x.art, 'strip-art') + '<span>' + x.k.replace(/ \(.*/, '') + '</span></button>';
    }).join('');
    $('#aniRead').innerHTML = '<h4>' + a.name + ': ' + S.k + '</h4><p>' + S.say + '</p>' +
      '<div class="facts"><span><span class="mini">Looks like the adult?</span>' + yn(S.look) + '</span><span><span class="mini">Feeds?</span>' + yn(S.feed) + '</span><span><span class="mini">Lives in water?</span>' + yn(S.water) + '</span></div>';
    $('#aniSort').innerHTML = [3, 4].map(function (k) {
      var tried = (aTried[aid] || []).indexOf(k) >= 0;
      return '<button type="button" class="btn sort-btn' + (aSorted[aid] === k ? ' right' : tried ? ' tried' : '') + '" data-sort="' + k + '"' + (aSorted[aid] || tried ? ' disabled' : '') + '>' + (aSorted[aid] === k ? '✓ ' : tried ? '✗ ' : '') + k + ' stages</button>';
    }).join('');
    [3, 4].forEach(function (k) {
      $('#bin' + k).innerHTML = ANI.filter(function (x) { return aSorted[x.id] === k; }).map(function (x) { return '<span class="bin-item">' + art(x.s[x.n - 1].art, 'bin-art') + x.name + '</span>'; }).join('') || '<span class="muted small">Nothing sorted yet.</span>';
    });
  }
  function stopAni() { if (aPlaying) { aPlaying = false; stopAnim(); setPlayBtn($('#aniPlay'), false); } }
  $('#aniTabs').addEventListener('click', function (e) { var b = e.target.closest('[data-ani]'); if (b) { stopAni(); aid = b.getAttribute('data-ani'); at = 0; $('#aniMsg').innerHTML = ''; paintAni(); } });
  $('#aniT').addEventListener('input', function () { stopAni(); at = +this.value; paintAni(); });
  $('#aniStrip').addEventListener('click', function (e) { var b = e.target.closest('[data-stage]'); if (b) { stopAni(); var a = ani(aid); at = Math.round((+b.getAttribute('data-stage') + .5) * 100 / a.n); paintAni(); } });
  $('#aniPlay').addEventListener('click', function () {
    if (aPlaying) { stopAni(); return; }
    if (at >= 100) at = 0;
    var t0 = at; aPlaying = true; setPlayBtn(this, true);
    runAnim((100 - t0) * 70, function (p) { at = Math.round(lerp(t0, 100, p)); paintAni(); }, function () { aPlaying = false; setPlayBtn($('#aniPlay'), false); });
  });
  $('#aniSort').addEventListener('click', function (e) {
    var b = e.target.closest('[data-sort]'); if (!b) return;
    var a = ani(aid), k = +b.getAttribute('data-sort'), list = a.s.map(function (x) { return x.k.replace(/ \(.*/, '').toLowerCase(); }).join(' → ');
    if (k === a.n) {
      aSorted[aid] = k;
      var left = ANI.filter(function (x) { return !aSorted[x.id]; });
      $('#aniMsg').innerHTML = '<p class="fbline ok">✓ <b>' + a.name + ': ' + k + ' stages.</b> ' + list + '.' + (left.length ? ' Next: ' + left[0].name.toLowerCase() + '.' : ' All seven sorted.') + '</p>';
    } else {
      (aTried[aid] = aTried[aid] || []).push(k);
      $('#aniMsg').innerHTML = '<p class="fbline no">✗ <b>Not ' + k + '.</b> Count the stages on the strip: ' + list + '. ' + (a.n === 4 ? 'It has a larva and a pupa.' : 'It has no pupa.') + '</p>';
      aSorted[aid] = a.n;
    }
    paintAni();
  });
  leave.s4 = stopAni;
  paintAni();
  qset('#qs4', ['q7', 'q8']);

  /* =================================================================
     Scene 5 · Young and adult
     ================================================================= */
  var YOUNG = [
    { id: 'chick', name: 'Chick', of: 'chicken', art: 'chick', adult: 'hen', a: [1, 1, 0],
      why: ['Same shape as a hen, just smaller and fluffy.', 'It pecks at food.', 'It lives on land.'] },
    { id: 'tadpole', name: 'Tadpole', of: 'frog', art: 'tadpole', adult: 'frog', a: [0, 1, 1],
      why: ['It has a tail and no legs at first. A frog has four legs and no tail.', 'It eats and grows.', 'It lives in water.'] },
    { id: 'rnymph', name: 'Cockroach nymph', of: 'cockroach', art: 'roach_nymph', adult: 'roach', a: [1, 1, 0],
      why: ['Same body shape as the adult, smaller, with no wings.', 'It feeds.', 'It lives on land.'] },
    { id: 'gnymph', name: 'Grasshopper nymph', of: 'grasshopper', art: 'gh_nymph', adult: 'grasshopper', a: [1, 1, 0],
      why: ['Same body shape as the adult, smaller, with no wings.', 'It eats plants.', 'It lives on land.'] },
    { id: 'cat', name: 'Caterpillar', of: 'butterfly', art: 'caterpillar', adult: 'butterfly', a: [0, 1, 0],
      why: ['It is a larva: a long, soft body with no wings.', 'It eats leaves, a lot.', 'It lives on plants.'] },
    { id: 'grub', name: 'Beetle larva', of: 'beetle', art: 'grub', adult: 'beetle', a: [0, 1, 0],
      why: ['It is a larva: a soft, curled body, very different from the adult.', 'It eats a lot.', 'It lives on land.'] },
    { id: 'wrig', name: 'Mosquito larva', of: 'mosquito', art: 'mos_larva', adult: 'mosquito', a: [0, 1, 1],
      why: ['It is a larva: no wings, a long thin body.', 'It feeds in the water.', 'It lives in water.'] },
    { id: 'bpupa', name: 'Butterfly pupa', of: 'butterfly', art: 'chrysalis', adult: 'butterfly', a: [0, 0, 0],
      why: ['It is a pupa: a hard case, very different from the adult.', 'A pupa does not feed.', 'It hangs from a plant.'] },
    { id: 'mpupa', name: 'Mosquito pupa', of: 'mosquito', art: 'mos_pupa', adult: 'mosquito', a: [0, 0, 1],
      why: ['It is a pupa: comma-shaped, very different from the adult.', 'A pupa does not feed.', 'It lives in water.'] }
  ];
  var YQ = ['Looks like the adult?', 'Feeds?', 'Lives in water?'];
  var yg = 'chick', yAns = {};
  function Y() { return YOUNG.filter(function (y) { return y.id === yg; })[0]; }
  function yDone(y) { var a = yAns[y.id]; return a && [0, 1, 2].every(function (i) { return a[i] && a[i].ok; }); }
  function paintYoung() {
    var y = Y(), A = yAns[y.id] || (yAns[y.id] = {});
    $('#ygBtns').innerHTML = YOUNG.map(function (x) {
      return '<button type="button" class="yg-btn' + (x.id === yg ? ' cur' : '') + '" data-yg="' + x.id + '" aria-pressed="' + (x.id === yg) + '">' + art(x.art, 'yg-art') + '<span>' + x.name + '</span>' + (yDone(x) ? '<span class="tick">✓</span>' : '') + '</button>';
    }).join('');
    var pics = '<div class="pair"><figure>' + art(y.art, 'pair-art') + '<figcaption>' + y.name + '</figcaption></figure><span class="pair-arrow" aria-hidden="true">→</span><figure>' + art(y.adult, 'pair-art') + '<figcaption>Adult ' + y.of + '</figcaption></figure></div>';
    var rows = YQ.map(function (q, i) {
      var r = A[i], tried = (r && r.tried) || [];
      return '<div class="yq"><span class="yq-q">' + q + '</span><span class="yq-btns">' + [1, 0].map(function (v) {
        var isT = tried.indexOf(v) >= 0, right = r && r.ok && y.a[i] === v;
        return '<button type="button" class="yq-btn' + (right ? ' right' : isT ? ' tried' : '') + '" data-q="' + i + '" data-v="' + v + '"' + (r && r.ok || isT ? ' disabled' : '') + '>' + (right ? '✓ ' : isT ? '✗ ' : '') + (v ? 'Yes' : 'No') + '</button>';
      }).join('') + '</span>' + (r ? '<span class="yq-why ' + (r.ok ? 'ok' : 'no') + '">' + (r.ok ? '' : '✗ Not quite. ') + y.why[i] + '</span>' : '') + '</div>';
    }).join('');
    $('#ygPanel').innerHTML = pics + rows;
    var done = YOUNG.filter(yDone);
    $('#ygTable').innerHTML = '<tr><th>Young stage</th><th>Looks like the adult?</th><th>Feeds?</th><th>Lives in water?</th></tr>' +
      (done.length ? done.map(function (x) { return '<tr><td class="rowname">' + x.name + '</td>' + x.a.map(function (v) { return '<td>' + yn(v) + '</td>'; }).join('') + '</tr>'; }).join('')
        : '<tr><td colspan="4" class="muted">Answer all three questions for a young stage to add it here.</td></tr>');
  }
  $('#ygBtns').addEventListener('click', function (e) { var b = e.target.closest('[data-yg]'); if (b) { yg = b.getAttribute('data-yg'); paintYoung(); } });
  $('#ygPanel').addEventListener('click', function (e) {
    var b = e.target.closest('[data-q]'); if (!b) return;
    var y = Y(), i = +b.getAttribute('data-q'), v = +b.getAttribute('data-v'), A = yAns[y.id], r = A[i] || (A[i] = { tried: [] });
    if (v === y.a[i]) r.ok = true; else r.tried.push(v);
    paintYoung();
  });
  paintYoung();
  qset('#qs5', ['q9', 'q10']);

  /* =================================================================
     Scene 6 · Build the cycle (drag or tap cards into a ring)
     ================================================================= */
  var ROUNDS = [
    { id: 'butterfly', name: 'Butterfly', back: 'The adult lays eggs.', cards: [['bfly_egg', 'Egg'], ['caterpillar', 'Larva'], ['chrysalis', 'Pupa'], ['butterfly', 'Adult']], odd: ['gh_nymph', 'Nymph', 'A butterfly has no nymph. Its young is a larva.'] },
    { id: 'grasshopper', name: 'Grasshopper', back: 'The adult lays eggs in the soil.', cards: [['gh_eggs', 'Egg'], ['gh_nymph', 'Nymph'], ['grasshopper', 'Adult']], odd: ['chrysalis', 'Pupa', 'A grasshopper has no pupa. It has 3 stages.'] },
    { id: 'frog', name: 'Frog', back: 'The adult lays eggs in water.', cards: [['frog_eggs', 'Egg'], ['tadpole', 'Tadpole'], ['frog', 'Adult']], odd: ['mos_larva', 'Larva', 'A frog has no larva. Its young is a tadpole.'] },
    { id: 'bean', name: 'Green bean', back: 'The adult plant makes seeds.', cards: [['seed', 'Seed'], ['young_plant', 'Young plant'], ['adult_plant', 'Adult plant']], odd: ['flower', 'Flower', 'A flower is a part of the adult plant, not a stage.'] },
    { id: 'mosquito', name: 'Mosquito', back: 'The adult lays eggs on stagnant water.', cards: [['mos_eggs', 'Egg'], ['mos_larva', 'Larva'], ['mos_pupa', 'Pupa'], ['mosquito', 'Adult']], odd: ['roach_nymph', 'Nymph', 'A mosquito has no nymph. Its young is a larva.'] },
    { id: 'chicken', name: 'Chicken', back: 'The hen lays eggs.', cards: [['hen_egg', 'Egg'], ['chick', 'Chick'], ['hen', 'Adult']], odd: ['tadpole', 'Tadpole', 'A tadpole is a young frog, not a young chicken.'] },
    { id: 'beetle', name: 'Beetle', back: 'The adult lays eggs.', cards: [['beetle_eggs', 'Egg'], ['grub', 'Larva'], ['beetle_pupa', 'Pupa'], ['beetle', 'Adult']], odd: ['roach_nymph', 'Nymph', 'A beetle has no nymph. Its young is a larva.'] },
    { id: 'cockroach', name: 'Cockroach', back: 'The adult lays eggs in an egg case.', cards: [['roach_egg', 'Egg'], ['roach_nymph', 'Nymph'], ['roach', 'Adult']], odd: ['grub', 'Larva', 'A cockroach has no larva. Its young is a nymph.'] }
  ];
  var bc = 'butterfly', bcSlots = [], bcDeck = [], bcSel = null, bcSolved = {}, bcBad = [], bcMiss = {};
  function BC() { return ROUNDS.filter(function (r) { return r.id === bc; })[0]; }
  function bcReset() {
    var r = BC(), d = r.cards.map(function (c, i) { return { art: c[0], name: c[1], pos: i }; });
    d.push({ art: r.odd[0], name: r.odd[1], pos: -1 });
    bcDeck = shuffle(d).map(function (c, i) { c.uid = i; return c; });
    bcSlots = r.cards.map(function () { return null; }); bcSel = null; bcBad = [];
    if (bcSolved[bc]) bcSlots = r.cards.map(function (c, i) { return bcDeck.filter(function (x) { return x.pos === i; })[0].uid; });
  }
  function bcCard(uid) { return bcDeck.filter(function (c) { return c.uid === uid; })[0]; }
  function bcGeom() { var N = BC().cards.length; return { N: N, cx: 200, cy: 160, r: 104, NR: 42, pts: ringPts(N, 200, 160, 104) }; }
  function drawBc() {
    var r = BC(), g = bcGeom(), s = grid(400, 330), solved = !!bcSolved[bc], gap = (g.NR + 8) / g.r;
    for (var i = 0; i < g.N; i++) s += ringArrow(g.cx, g.cy, g.r, g.pts[i][2], g.pts[(i + 1) % g.N][2], gap, solved ? 'on' : '');
    s += txt(g.cx, g.cy - 4, r.name, 'big') + txt(g.cx, g.cy + 16, solved ? '✓ Solved' : g.N + ' gaps', 'sm');
    g.pts.forEach(function (p, j) {
      var uid = bcSlots[j], c = uid != null ? bcCard(uid) : null, bad = bcBad.indexOf(j) >= 0;
      s += '<g class="slot' + (c ? ' full' : '') + (bad ? ' bad' : '') + (solved ? ' good' : '') + (bcSel != null && !c ? ' ready' : '') + '" data-slot="' + j + '" tabindex="0" role="button" aria-label="Gap ' + (j + 1) + (c ? ': ' + esc(c.name) : ', empty') + '">';
      if (c) s += disc(c.art, p[0], p[1], g.NR, 'b' + j) + C(p[0], p[1], g.NR, 'none', ' class="rim"') + pill(p[0], p[1] + g.NR + 2, Math.max(60, c.name.length * 7.4 + 18), (bad ? '✗ ' : solved ? '✓ ' : '') + c.name, bad ? 'no' : solved ? 'ok' : 'soft');
      else s += C(p[0], p[1], g.NR, '#FFFFFF', ' class="gap"') + '<text class="gapn" x="' + n(p[0]) + '" y="' + n(p[1] + 7) + '" text-anchor="middle">' + (j + 1) + '</text>';
      s += '</g>';
    });
    s += tag(g.pts[0][0] + g.NR + 8, g.pts[0][1] - 20, 'START');
    return s;
  }
  function paintBc(msg) {
    var r = BC(), used = bcSlots.filter(function (u) { return u != null; });
    $('#bcTitle').textContent = 'Build the cycle: ' + r.name.toLowerCase();
    $('#bcTabs').innerHTML = ROUNDS.map(function (x) {
      return '<button type="button" class="ani-tab' + (x.id === bc ? ' cur' : '') + '" data-bc="' + x.id + '" aria-pressed="' + (x.id === bc) + '">' + art(x.cards[x.cards.length - 1][0], 'tab-art') + '<span>' + x.name + '</span>' + (bcSolved[x.id] ? '<span class="tick">✓</span>' : '') + '</button>';
    }).join('');
    $('#bcSvg').innerHTML = drawBc();
    $('#bcCards').innerHTML = bcDeck.map(function (c) {
      var placed = used.indexOf(c.uid) >= 0;
      return '<button type="button" class="bc-card' + (bcSel === c.uid ? ' sel' : '') + (placed ? ' placed' : '') + '" data-card="' + c.uid + '"' + (placed || bcSolved[bc] ? ' disabled' : '') + ' aria-pressed="' + (bcSel === c.uid) + '">' + art(c.art, 'bc-art') + '<span>' + c.name + '</span></button>';
    }).join('');
    if (msg != null) $('#bcMsg').innerHTML = msg;
    var done = Object.keys(bcSolved).length;
    $('#bcScore').innerHTML = '<span class="score-pill">Cycles built: ' + done + ' / ' + ROUNDS.length + '</span>' + (bcMiss[bc] != null && bcSolved[bc] ? ' <span class="muted">' + (bcMiss[bc] ? bcMiss[bc] + ' fix' + (bcMiss[bc] > 1 ? 'es' : '') + ' needed' : 'First try!') + '</span>' : '');
  }
  function bcPlace(uid, j) {
    if (bcSolved[bc]) return;
    var k = bcSlots.indexOf(uid); if (k >= 0) bcSlots[k] = null;
    bcSlots[j] = uid; bcSel = null; bcBad = [];
    if (bcSlots.every(function (u) { return u != null; })) bcCheck(); else paintBc('');
  }
  function bcCheck() {
    var r = BC(), N = r.cards.length, pos = bcSlots.map(function (u) { return bcCard(u).pos; });
    var odd = pos.indexOf(-1), rotOk = -1;
    if (odd < 0) for (var s0 = 0; s0 < N && rotOk < 0; s0++) { var ok = true; for (var i = 0; i < N; i++) if (pos[(s0 + i) % N] !== i) ok = false; if (ok) rotOk = s0; }
    if (rotOk >= 0) {
      bcSolved[bc] = 1; if (bcMiss[bc] == null) bcMiss[bc] = 0;
      paintBc('<p class="fbline ok">✓ <b>' + r.name + ': ' + r.cards.map(function (c) { return c[1].toLowerCase(); }).join(' → ') + '.</b> ' + r.back + ' The stages start again.</p>');
      return;
    }
    bcMiss[bc] = (bcMiss[bc] || 0) + 1;
    if (odd >= 0) { bcBad = [odd]; paintBc('<p class="fbline no">✗ <b>One card does not belong.</b> ' + r.odd[2] + ' Tap it to take it out.</p>'); return; }
    /* order wrong: mark the gaps that do not follow the egg (or seed) clockwise */
    var e0 = pos.indexOf(0); bcBad = [];
    for (var j = 0; j < N; j++) if (pos[(e0 + j) % N] !== j) bcBad.push((e0 + j) % N);
    paintBc('<p class="fbline no">✗ <b>The order is not right.</b> Start at the ' + r.cards[0][1].toLowerCase() + ' and go clockwise: what comes next? Tap a card marked ✗ to take it out.</p>');
  }
  $('#bcTabs').addEventListener('click', function (e) { var b = e.target.closest('[data-bc]'); if (b) { bc = b.getAttribute('data-bc'); bcReset(); paintBc(''); } });
  $('#bcClear').addEventListener('click', function () { if (bcSolved[bc]) { delete bcSolved[bc]; delete bcMiss[bc]; } bcReset(); paintBc(''); });
  var bcDrag = null, bcJustDragged = false;
  $('#bcCards').addEventListener('click', function (e) {
    if (bcJustDragged) { bcJustDragged = false; return; }
    var b = e.target.closest('[data-card]'); if (!b || b.disabled) return;
    var uid = +b.getAttribute('data-card'); bcSel = bcSel === uid ? null : uid; paintBc();
  });
  function slotTap(e) {
    var g = e.target.closest('[data-slot]'); if (!g || bcSolved[bc]) return;
    var j = +g.getAttribute('data-slot');
    if (bcSlots[j] != null && bcSel == null) { bcSlots[j] = null; bcBad = []; paintBc(''); return; }
    if (bcSel != null) bcPlace(bcSel, j);
  }
  $('#bcSvg').addEventListener('click', slotTap);
  $('#bcSvg').addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); slotTap(e); } });
  /* pointer dragging: a ghost follows the finger; dropping on a gap places the card */
  $('#bcCards').addEventListener('pointerdown', function (e) {
    var b = e.target.closest('[data-card]'); if (!b || b.disabled) return;
    bcDrag = { uid: +b.getAttribute('data-card'), x: e.clientX, y: e.clientY, ghost: null, el: b, id: e.pointerId };
  });
  document.addEventListener('pointermove', function (e) {
    if (!bcDrag || e.pointerId !== bcDrag.id) return;
    if (!bcDrag.ghost) {
      if (Math.abs(e.clientX - bcDrag.x) + Math.abs(e.clientY - bcDrag.y) < 8) return;
      var gh = bcDrag.el.cloneNode(true); gh.className = 'bc-card ghost'; gh.removeAttribute('data-card'); document.body.appendChild(gh); bcDrag.ghost = gh;
      try { bcDrag.el.setPointerCapture(e.pointerId); } catch (er) { /* older browsers */ }
    }
    e.preventDefault();
    bcDrag.ghost.style.left = (e.clientX - 50) + 'px'; bcDrag.ghost.style.top = (e.clientY - 40) + 'px';
    $$('#bcSvg .slot').forEach(function (s) { s.classList.remove('over'); });
    var under = document.elementFromPoint(e.clientX, e.clientY), sl = under && under.closest ? under.closest('[data-slot]') : null;
    if (sl) sl.classList.add('over');
  }, { passive: false });
  function endDrag(e) {
    if (!bcDrag || e.pointerId !== bcDrag.id) return;
    var d = bcDrag; bcDrag = null;
    if (!d.ghost) return;
    d.ghost.parentNode.removeChild(d.ghost); bcJustDragged = true;
    var under = document.elementFromPoint(e.clientX, e.clientY), sl = under && under.closest ? under.closest('[data-slot]') : null;
    if (sl) bcPlace(d.uid, +sl.getAttribute('data-slot')); else paintBc();
    setTimeout(function () { bcJustDragged = false; }, 50);
  }
  document.addEventListener('pointerup', endDrag);
  document.addEventListener('pointercancel', endDrag);
  bcReset(); paintBc('');
  qset('#qs6', ['q11', 'q12']);

  /* =================================================================
     Scene 7 · Mystery case: who is growing here?
     ================================================================= */
  var CAND = {
    'mos-egg': ['Mosquito', 'egg', 'mos_eggs'], 'mos-larva': ['Mosquito', 'larva', 'mos_larva'], 'mos-pupa': ['Mosquito', 'pupa', 'mos_pupa'],
    'bfly-egg': ['Butterfly', 'egg', 'bfly_egg'], 'bfly-larva': ['Butterfly', 'larva', 'caterpillar'], 'bfly-pupa': ['Butterfly', 'pupa', 'chrysalis'], 'bfly-adult': ['Butterfly', 'adult', 'butterfly'],
    'frog-young': ['Frog', 'young (tadpole)', 'tadpole_legs'], 'frog-adult': ['Frog', 'adult', 'frog'],
    'roach-nymph': ['Cockroach', 'nymph', 'roach_nymph'], 'roach-adult': ['Cockroach', 'adult', 'roach'],
    'beetle-larva': ['Beetle', 'larva', 'grub'], 'beetle-pupa': ['Beetle', 'pupa', 'beetle_pupa']
  };
  function cName(k) { return CAND[k][0] + ' · ' + CAND[k][1]; }
  var CASES = [
    { id: 'A', ans: 'mos-larva', place: 'a flower-pot tray', cands: ['bfly-larva', 'mos-larva', 'frog-young', 'mos-pupa'],
      clues: ['Found in still water in a flower-pot tray.', 'Tiny and wriggly. It feeds, and keeps swimming up to the surface.', 'Days later, insects that fly and bite came out of the tray.'],
      rule: { 'bfly-larva': [0, 'A caterpillar lives on leaves, not in water.'], 'mos-pupa': [1, 'A pupa does not feed. This one feeds.'], 'frog-young': [2, 'A tadpole grows into a frog, not a flying insect.'] },
      act: { q: 'What should the family do with the tray?', opts: [['Empty the water and turn the tray over', 1, 'No water: the larvae cannot become adults, and no new eggs can be laid there.'], ['Spray the leaves of the plant', 0, 'The young mosquitoes are in the water, not on the leaves.'], ['Add more water to the tray', 0, 'More stagnant water gives mosquitoes more places to lay eggs.'], ['Leave it, because larvae do not bite', 0, 'Larvae do not bite, but they become adults that do.']] } },
    { id: 'B', ans: 'bfly-larva', place: 'a lime plant', cands: ['bfly-pupa', 'roach-nymph', 'bfly-adult', 'bfly-larva'],
      clues: ['Found on a leaf, eating it quickly.', 'A long, soft body. It looks nothing like the adult.', 'Later, it hangs still inside a hard case.'],
      rule: { 'bfly-pupa': [0, 'A pupa does not feed. This one is eating.'], 'roach-nymph': [1, 'A nymph looks like its adult.'], 'bfly-adult': [1, 'This one looks nothing like the adult.'] } },
    { id: 'C', ans: 'roach-nymph', place: 'a kitchen', cands: ['roach-adult', 'beetle-larva', 'roach-nymph', 'beetle-pupa'],
      clues: ['Found in a kitchen at night, feeding on crumbs.', 'Same body shape as an adult cockroach, but smaller.', 'It has no wings.'],
      rule: { 'beetle-pupa': [0, 'A pupa does not feed. This one feeds.'], 'beetle-larva': [1, 'A larva looks very different from its adult.'], 'roach-adult': [2, 'An adult cockroach has wings.'] } },
    { id: 'D', ans: 'bfly-pupa', place: 'a garden', cands: ['bfly-larva', 'mos-pupa', 'bfly-egg', 'bfly-pupa'],
      clues: ['Hanging under a leaf by a thread of silk.', 'It does not move or feed.', 'Days later, a butterfly came out of it.'],
      rule: { 'mos-pupa': [0, 'A mosquito pupa lives in water.'], 'bfly-larva': [1, 'A larva moves and eats a lot.'], 'bfly-egg': [2, 'A larva hatches from an egg. A butterfly comes out of a pupa.'] } },
    { id: 'E', ans: 'frog-young', place: 'a pond', cands: ['frog-adult', 'frog-young', 'mos-larva', 'mos-pupa'],
      clues: ['Swimming in a pond. It has a tail.', 'It eats and grows. Small back legs are starting to grow.', 'Weeks later, it has lost its tail and hops onto land.'],
      rule: { 'frog-adult': [0, 'An adult frog has no tail.'], 'mos-pupa': [1, 'A pupa does not eat.'], 'mos-larva': [1, 'A mosquito larva does not grow legs.'] } },
    { id: 'F', ans: 'mos-pupa', place: 'a pail outside', cands: ['mos-pupa', 'bfly-pupa', 'mos-larva', 'mos-egg'],
      clues: ['In a pail of rainwater left outside for a week.', 'Comma-shaped. It does not feed.', 'When the pail is tapped, it tumbles down into the water.'],
      rule: { 'bfly-pupa': [0, 'A butterfly pupa hangs from a plant, not in water.'], 'mos-larva': [1, 'A larva feeds. This one does not.'], 'mos-egg': [2, 'An egg cannot move. This one tumbles.'] },
      act: { q: 'What should be done with the pail?', opts: [['Pour the water away and turn the pail over', 1, 'No water: the pupae cannot become adults, and no new eggs can be laid there.'], ['Cover the pail with a cloth and leave the water in it', 0, 'Pupae already in the water can still become adults.'], ['Kill the mosquitoes flying around the house', 0, 'That does not stop the pupae in the pail from becoming new adults.'], ['Wait for the pupae to fly away', 0, 'They fly away as adults, which then bite and lay more eggs.']] } }
  ];
  var mys = 'A', mysOpen = {}, mysWrong = {}, mysSolved = {}, mysAct = {};
  CASES.forEach(function (c) { mysOpen[c.id] = 1; mysWrong[c.id] = []; });
  function K() { return CASES.filter(function (c) { return c.id === mys; })[0]; }
  function stars(c) { var used = mysOpen[c.id] + mysWrong[c.id].length; return Math.max(1, 4 - used); }
  function drawMys(c) {
    var s = grid(320, 200) + tag(12, 20, 'CASE ' + c.id);
    if (mysSolved[c.id]) s += artIn(CAND[c.ans][2], 70, 26, 1.5) + pill(160, 184, Math.max(170, cName(c.ans).length * 8), cName(c.ans), 'ok');
    else {
      s += G(160, 100, 1, R(-56, -52, 112, 104, '#E2E8F0', 14) + R(-56, -52, 112, 20, '#CBD5E1', 14) + '<text class="mysq" x="0" y="26" text-anchor="middle">?</text>');
      s += tag(160, 186, 'FOUND IN ' + c.place.toUpperCase(), 'middle');
    }
    return s;
  }
  function paintMys() {
    var c = K(), open = mysOpen[c.id], solved = mysSolved[c.id];
    $('#mysCases').innerHTML = CASES.map(function (x) {
      return '<button type="button" class="spec-btn' + (x.id === mys ? ' cur' : '') + '" data-case="' + x.id + '" aria-pressed="' + (x.id === mys) + '">' +
        '<span class="spec-id">' + x.id + '</span><span class="spec-look">' + (mysSolved[x.id] ? CAND[x.ans][0] : x.place) + '</span>' +
        (mysSolved[x.id] ? '<span class="stamp">' + '★'.repeat(mysSolved[x.id]) + '</span>' : '') + '</button>';
    }).join('');
    $('#mysSvg').innerHTML = drawMys(c);
    $('#mysClues').innerHTML = c.clues.map(function (cl, i) {
      return i < open || solved ? '<li class="clue' + (i === open - 1 && !solved ? ' fresh' : '') + '"><span class="ev-badge">' + (i + 1) + '</span><span>' + cl + '</span></li>'
        : '<li class="clue locked"><span class="ev-badge">' + (i + 1) + '</span><span class="muted">Clue ' + (i + 1) + ' is closed.</span></li>';
    }).join('');
    $('#mysNext').disabled = solved || open >= c.clues.length;
    $('#mysNext').textContent = open >= c.clues.length || solved ? 'All clues open' : 'Open clue ' + (open + 1);
    $('#mysCands').innerHTML = c.cands.map(function (m) {
      var wrong = mysWrong[c.id].indexOf(m) >= 0, right = solved && m === c.ans;
      return '<button type="button" class="mat-btn big' + (wrong ? ' tried' : '') + (right ? ' right' : '') + '" data-cand="' + m + '"' + (wrong || solved ? ' disabled' : '') + '>' + art(CAND[m][2], 'cand-art') + '<span>' + (wrong ? '✗ ' : right ? '✓ ' : '') + cName(m) + '</span></button>';
    }).join('');
    /* the "break the cycle" follow-up for the mosquito cases */
    if (solved && c.act) {
      var pick = mysAct[c.id];
      $('#mysAct').innerHTML = '<div class="act box"><h4 class="mini">Break the cycle</h4><p><b>' + c.act.q + '</b></p><div class="act-opts">' + c.act.opts.map(function (o, i) {
        var chosen = pick && pick.indexOf(i) >= 0, done = pick && pick.some(function (k) { return c.act.opts[k][1]; });
        return '<button type="button" class="pr-opt' + (chosen ? (o[1] ? ' right' : ' wrong') : done ? ' dim' : '') + '" data-act="' + i + '"' + (chosen || done ? ' disabled' : '') + '>' + (chosen ? (o[1] ? '✓ ' : '✗ ') : '') + o[0] + (chosen ? '<span class="act-why">' + o[2] + '</span>' : '') + '</button>';
      }).join('') + '</div></div>';
    } else $('#mysAct').innerHTML = '';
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
      $('#mysMsg').innerHTML = '<p class="fbline ok">✓ <b>Case ' + c.id + ' solved: ' + cName(m).toLowerCase() + '.</b> ' + '★'.repeat(st) + (c.act ? ' Now break the cycle below.' : '') + '</p>';
    } else {
      mysWrong[c.id].push(m);
      var rl = c.rule[m], idx = rl[0], opened = idx >= mysOpen[c.id];
      if (opened) mysOpen[c.id] = Math.min(c.clues.length, idx + 1);
      $('#mysMsg').innerHTML = '<p class="fbline no">✗ <b>Not ' + cName(m).toLowerCase() + '.</b> ' + (opened ? 'Clue ' + (idx + 1) + ' is now open. ' : '') + 'Clue ' + (idx + 1) + ': "' + c.clues[idx] + '" ' + rl[1] + '</p>';
    }
    paintMys();
  });
  $('#mysAct').addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]'); if (!b) return;
    var c = K(); (mysAct[c.id] = mysAct[c.id] || []).push(+b.getAttribute('data-act')); paintMys();
  });
  paintMys();
  qset('#qs7', ['q13', 'q14']);

  /* =================================================================
     Finale · Life cycle sprint
     ================================================================= */
  var DECKS = {
    l1: { name: 'Level 1 · 3 or 4 stages?', groups: ['3 stages', '4 stages'], cards: [
      ['butterfly', 'its young is a caterpillar', 1, 'butterfly'], ['beetle', 'its young is a larva', 1, 'beetle'], ['mosquito', 'its young wriggles in water', 1, 'mosquito'],
      ['chicken', 'the chick looks like the hen', 0, 'hen'], ['frog', 'its young is a tadpole', 0, 'frog'], ['cockroach', 'its young has no wings', 0, 'roach'], ['grasshopper', 'its young has no wings', 0, 'grasshopper'],
      ['caterpillar', 'a young butterfly', 1, 'caterpillar'], ['tadpole', 'a young frog', 0, 'tadpole'], ['grasshopper nymph', 'smaller, no wings', 0, 'gh_nymph'],
      ['mosquito larva', 'wriggles in water', 1, 'mos_larva'], ['beetle larva', 'soft, curled body', 1, 'grub'], ['chick', 'a young chicken', 0, 'chick'], ['cockroach nymph', 'smaller, no wings', 0, 'roach_nymph'],
      ['butterfly pupa', 'still, in a hard case', 1, 'chrysalis'], ['mosquito pupa', 'comma-shaped, in water', 1, 'mos_pupa']] },
    l2: { name: 'Level 2 · which stage?', groups: ['Egg', 'Larva', 'Pupa', 'Nymph', 'Young', 'Adult'], cards: [
      ['chicken', 'a chick grows inside', 0, 'hen_egg'], ['frog', 'black dots in clear jelly', 0, 'frog_eggs'], ['mosquito', 'tiny, on still water', 0, 'mos_eggs'],
      ['butterfly', 'eats leaves, no wings', 1, 'caterpillar'], ['beetle', 'soft, curled, eats a lot', 1, 'grub'], ['mosquito', 'wriggles, feeds in water', 1, 'mos_larva'],
      ['butterfly', 'hangs still, does not feed', 2, 'chrysalis'], ['beetle', 'still, does not feed', 2, 'beetle_pupa'], ['mosquito', 'comma-shaped, does not feed', 2, 'mos_pupa'],
      ['cockroach', 'smaller, no wings', 3, 'roach_nymph'], ['grasshopper', 'smaller, no wings', 3, 'gh_nymph'],
      ['frog', 'has a tail, swims', 4, 'tadpole'], ['chicken', 'small and fluffy', 4, 'chick'],
      ['butterfly', 'drinks nectar, lays eggs', 5, 'butterfly'], ['frog', 'four legs, no tail', 5, 'frog'], ['mosquito', 'flies and bites', 5, 'mosquito'], ['chicken', 'lays eggs', 5, 'hen']] }
  };
  var deck = 'l1', sp = null, best = { l1: 0, l2: 0 }, spTimer = null, LEN = 45;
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
    $('#spAnswers').innerHTML = D.groups.map(function (g, i) { return '<button type="button" class="sp-ans" data-g="' + i + '"' + (sp.lock ? ' disabled' : '') + '><span>' + g + '</span></button>'; }).join('');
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
      var line = c[0] + ' (' + c[1] + ') → ' + D.groups[c[2]].toLowerCase();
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

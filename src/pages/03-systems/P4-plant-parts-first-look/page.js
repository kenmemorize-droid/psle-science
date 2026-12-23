/* P4 Plant parts: first look. Seven teaching scenes, then a plant-sprint finale.
   1 Garden hunt · 2 Look closer · 3 Roots · 4 Leaves · 5 Stem · 6 What if? · 7 Plant doctor
   Only content named in the P4 Plant parts learning outcomes; food- and water-carrying tubes are left to P5.
   Activity state is in memory; scored answers go through PSLE.Q. */
(function () {
  'use strict';
  var P = window.PSLE, $ = P.$, $$ = P.$$, esc = P.esc;
  var PAGE = 'P4-plant-parts-first-look';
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
  var raf = 0, fin = null;
  function stopAnim() { cancelAnimationFrame(raf); raf = 0; fin = null; }
  /* jump a running animation to its end state */
  function settle() { var f = fin; stopAnim(); if (f) f(); }
  function runAnim(dur, frame, done) {
    settle();
    if (P.reduced) dur = Math.min(dur, 250);
    var t0 = null;
    fin = function () { frame(1); if (done) done(); };
    function f(ts) {
      if (t0 == null) t0 = ts;
      var p = Math.min(1, (ts - t0) / dur);
      if (p < 1) { frame(p); raf = requestAnimationFrame(f); } else settle();
    }
    raf = requestAnimationFrame(f);
  }

  /* ---------- plant drawings ---------- */
  var GR = '#22C55E', GD = '#15803D', ST = '#16A34A', RT = '#FDE7C3', SOIL = '#A9713F', SOILD = '#8A5A30';
  function mix(a, b, p) {
    var o = '#'; for (var i = 1; i < 7; i += 2) o += ('0' + Math.round(lerp(parseInt(a.substr(i, 2), 16), parseInt(b.substr(i, 2), 16), p)).toString(16)).slice(-2);
    return o;
  }
  /* one leaf from its stalk (0,0) along +x */
  function leafShape(L, d) {
    var w = L * .36, c = mix(GR, '#B6A544', d * .8), k = mix(GD, '#857424', d * .8);
    return Pa('M0 0C' + n(L * .25) + ' ' + n(-w) + ' ' + n(L * .75) + ' ' + n(-w) + ' ' + L + ' 0C' + n(L * .75) + ' ' + n(w) + ' ' + n(L * .25) + ' ' + n(w) + ' 0 0Z', c) +
      Pa('M0 0C' + n(L * .25) + ' ' + n(w) + ' ' + n(L * .75) + ' ' + n(w) + ' ' + L + ' 0Z', k, ' fill-opacity=".35"') + St('M0 0H' + (L - 6), k, 2);
  }
  var ROOTP = {
    full: 'M0 0C-2 22 -14 40 -32 62M0 0C2 24 16 42 34 60M0 0V70M-4 20C-16 24 -28 28 -40 40M5 22C18 26 30 30 42 42M0 38L-12 58M0 40L13 60',
    short: 'M0 0C-2 8 -6 12 -11 17M0 0C2 8 6 12 11 16M0 0V19', none: ''
  };
  function roots(kind, w, hl) { var p = ROOTP[kind || 'full']; if (!p) return ''; return (hl ? St(p, '#FDE047', (w || 4) + 8, ' stroke-opacity=".9"') : '') + St(p, RT, w || 4); }
  function flower(x, y, r) { var s = ''; for (var k = 0; k < 5; k++) { var a = (k * 72 - 90) * Math.PI / 180; s += C(x + r * Math.cos(a), y + r * Math.sin(a), r * .85, '#F472B6'); } return s + C(x, y, r * .7, '#FACC15'); }
  var LV = [[.3, 1, 44], [.4, -1, 46], [.56, 1, 44], [.66, -1, 42], [.84, 1, 38], [.9, -1, 36]];
  /* whole plant, base of the stem at (0,0) · H height · d droop 0–1 · lv leaves · from/to part of the stem to draw */
  function plant(o) {
    var H = o.H || 120, d = o.d || 0, lv = o.lv || LV, ex = 34 * d, ey = -H * (1 - .1 * d), cy = -H * .62;
    function at(t) { return [2 * (1 - t) * t * 0 + t * t * ex, 2 * (1 - t) * t * cy + t * t * ey]; }
    var s = '', pts = '', a = o.from || 0, b = o.to || 1;
    if (o.roots) s += roots(o.roots, 4, o.hl === 'root');
    for (var i = 0; i <= 12; i++) { var q = at(lerp(a, b, i / 12)); pts += (i ? 'L' : 'M') + n(q[0]) + ' ' + n(q[1]); }
    if (o.hl === 'stem') s += St(pts, '#FDE047', 16);
    s += St(pts, mix(ST, '#7C8A2E', d * .7), 7);
    lv.forEach(function (l, i) {
      if (l[0] < a || l[0] > b || (o.skip && o.skip.indexOf(i) >= 0)) return;
      var q = at(l[0]), dd = o.dl ? o.dl(l[0]) : d, ang = lerp(-28, 62, dd);
      s += '<g transform="translate(' + n(q[0]) + ' ' + n(q[1]) + ') scale(' + l[1] + ' 1) rotate(' + n(ang) + ')">' + (o.hl === 'leaf' ? E(l[2] / 2, 0, l[2] / 2 + 6, l[2] * .36 + 3, '#FDE047') : '') + leafShape(l[2], dd) + '</g>';
    });
    if (b === 1) { var tp = at(1); if (o.flower) s += flower(tp[0], tp[1] - 6, 9); else if (!o.bare) s += '<g transform="translate(' + n(tp[0]) + ' ' + n(tp[1]) + ') rotate(' + n(lerp(-90, 40, d)) + ')">' + leafShape(28, d) + '</g>'; }
    return s;
  }
  function ground(w, h, y) {
    var s = R(0, 0, w, h, '#E0F2FE') + R(0, y, w, h - y, SOIL) + R(0, y, w, 8, '#65A30D');
    for (var i = 0; i < w / 26; i++) s += E(12 + i * 27, y + 22 + (i * 37) % Math.max(10, h - y - 30), 4, 2.6, SOILD);
    return s;
  }
  function pot(x, y) { return Pa('M' + (x - 34) + ' ' + y + ' H' + (x + 34) + ' L' + (x + 26) + ' ' + (y + 46) + ' H' + (x - 26) + 'Z', '#EA580C') + R(x - 39, y - 8, 78, 13, '#C2410C', 3) + E(x, y - 7, 33, 4, SOILD); }
  function room(w, h, y) { return R(0, 0, w, h, '#F0F9FF') + R(0, y, w, h - y, '#E2B47E') + R(0, y, w, 5, '#C08A50'); }
  function sun(x, y, r) { var s = ''; for (var k = 0; k < 8; k++) { var a = k * Math.PI / 4; s += St('M' + n(x + (r + 5) * Math.cos(a)) + ' ' + n(y + (r + 5) * Math.sin(a)) + 'L' + n(x + (r + 13) * Math.cos(a)) + ' ' + n(y + (r + 13) * Math.sin(a)), '#F59E0B', 3.5); } return s + C(x, y, r, '#FDE047', ' stroke="#F59E0B" stroke-width="2"'); }
  function drop(x, y, k) { return G(x, y, k || 1, Pa('M0 -9 C5 -2 7 1 7 4 A7 7 0 0 1 -7 4 C-7 1 -5 -2 0 -9Z', '#0EA5E9', ' stroke="#fff" stroke-width="1.5"')); }
  function food(x, y, k) { return G(x, y, k || 1, R(-7, -7, 14, 14, '#F97316', 3, ' stroke="#fff" stroke-width="1.5"')); }
  function T(x, y, s, cls, anchor) { return '<text class="' + (cls || 'vt') + '" x="' + n(x) + '" y="' + n(y) + '" text-anchor="' + (anchor || 'middle') + '">' + s + '</text>'; }
  function lab(x, y, s) { var w = s.length * 8 + 20; return R(x - w / 2, y - 14, w, 26, '#FFFFFF', 13, ' stroke="#CBD5E1"') + T(x, y + 4.5, s, 'vt b'); }
  function press(sel, attr, val) { $$(sel).forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute(attr) === String(val))); }); }
  function tabs(host, list, sel) {
    $(host).innerHTML = list.map(function (t) { return '<button type="button" class="lab-tab' + (t[0] === sel ? ' cur' : '') + '" data-tab="' + t[0] + '" aria-pressed="' + (t[0] === sel) + '">' + t[1] + (t[2] ? ' <span class="tick">✓</span>' : '') + '</button>'; }).join('');
  }
  function table(head, rows) { return '<div class="scroll"><table class="data"><thead><tr>' + head.map(function (h) { return '<th scope="col">' + h + '</th>'; }).join('') + '</tr></thead><tbody>' + rows.map(function (r) { return '<tr>' + r.map(function (c, i) { return i ? '<td>' + c + '</td>' : '<td class="rowname">' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>'; }

  function arrow(x, y, up, col) { return up ? St('M' + x + ' ' + (y + 24) + 'V' + (y - 20) + 'M' + (x - 9) + ' ' + (y - 10) + 'L' + x + ' ' + (y - 22) + 'L' + (x + 9) + ' ' + (y - 10), col, 5) : St('M' + x + ' ' + (y - 22) + 'V' + (y + 22) + 'M' + (x - 9) + ' ' + (y + 12) + 'L' + x + ' ' + (y + 24) + 'L' + (x + 9) + ' ' + (y + 12), col, 5); }
  function mini(o, extra, before) { return (before || '') + G(o.x || 60, o.y || 66, o.k || .5, plant(o)) + (extra || ''); }
  var SO = R(0, 62, 120, 28, SOIL) + R(0, 62, 120, 4, '#65A30D');
  var ART = {
    leaf1: G(20, 62, 1.6, '<g transform="rotate(-24)">' + leafShape(54, 0) + '</g>'),
    grass: Pa('M44 84 C40 50 30 28 14 14 C40 24 54 50 54 84Z', '#22C55E') + Pa('M54 84 C54 44 60 22 72 6 C70 34 68 56 66 84Z', '#16A34A') + Pa('M64 84 C68 56 82 38 106 28 C90 44 80 62 76 84Z', '#4ADE80'),
    canopy: C(40, 48, 24, '#16A34A') + C(80, 48, 24, '#16A34A') + C(60, 32, 25, '#22C55E') + C(60, 54, 22, '#22C55E') + C(48, 36, 6, '#4ADE80') + C(76, 50, 6, '#4ADE80'),
    trunk: Pa('M40 90 C50 64 50 40 46 4 H76 C70 40 72 64 82 90Z', '#92602C') + St('M56 14 V46 M66 30 V74 M56 60 V80', '#6B4218', 3),
    stem1: St('M60 88 V6', ST, 13) + G(60, 30, 1, '<g transform="rotate(-28)">' + leafShape(36, 0) + '</g>') + G(60, 52, 1, '<g transform="scale(-1 1) rotate(-28)">' + leafShape(36, 0) + '</g>'),
    vine: R(56, 2, 8, 86, '#B08358', 2) + St('M44 86 C44 74 78 76 76 62 C74 50 44 56 44 42 C44 30 78 34 76 20 C75 12 66 10 60 6', ST, 6),
    root1: R(0, 0, 120, 90, SOIL) + G(60, 8, 1.1, roots('full', 5)),
    rootT: R(0, 26, 120, 64, SOIL) + Pa('M46 0 H74 L78 30 C92 40 104 48 116 70 C96 56 84 52 74 48 L70 84 L60 50 L48 82 L44 46 C32 50 20 58 6 70 C16 50 30 40 42 30Z', '#92602C'),
    hairs: C(60, 45, 42, '#E0F2FE', ' stroke="#334155" stroke-width="4"') + St('M60 10 V80', '#E9C893', 9) + St('M56 22 L38 14 M56 34 L34 30 M56 46 L36 48 M56 58 L38 66 M64 22 L82 14 M64 34 L86 30 M64 46 L84 48 M64 58 L82 66', '#E9C893', 2.5),
    make: sun(22, 22, 11) + G(40, 74, 1.3, '<g transform="rotate(-24)">' + leafShape(54, 0) + '</g>') + food(100, 24, 1),
    drink: SO.replace('62', '20').replace('28', '70').replace('62', '20') + G(60, 22, .85, roots('full', 5)) + drop(22, 56) + drop(98, 56) + drop(36, 80, .8),
    hold: mini({ x: 60, y: 40, k: .36, roots: 'full' }, St('M4 14 H26 M2 24 H30 M6 34 H24', '#64748B', 3), R(0, 38, 120, 52, SOIL)),
    up: mini({ H: 120, k: .6, y: 82 }, sun(100, 20, 9)),
    wup: mini({ x: 44, y: 78, k: .55 }, arrow(94, 44, true, '#0284C7') + drop(112, 44, .8)),
    fdn: mini({ x: 44, y: 78, k: .55 }, arrow(94, 44, false, '#EA580C') + food(112, 44, .7)),
    salt: R(0, 0, 120, 90, SOIL) + G(60, 6, 1, roots('full', 5)) + [[18, 40], [30, 74], [96, 44], [88, 76], [16, 62], [106, 66]].map(function (p) { return C(p[0], p[1], 4, '#FFFFFF'); }).join(''),
    fflow: mini({ x: 46, y: 84, k: .6, flower: 1 }, arrow(94, 40, true, '#EA580C') + food(112, 40, .7)),
    lens: St('M74 58 L100 82', '#92602C', 9) + C(54, 38, 28, '#E0F2FE', ' stroke="#334155" stroke-width="6"') + St('M40 32 q6 -12 18 -10', '#FFFFFF', 5),
    ruler: R(6, 32, 108, 28, '#FDE68A', 3, ' stroke="#B45309" stroke-width="2"') + St('M16 32 v14 M26 32 v8 M36 32 v14 M46 32 v8 M56 32 v14 M66 32 v8 M76 32 v14 M86 32 v8 M96 32 v14 M106 32 v8', '#78350F', 2),
    bal: R(26, 52, 68, 28, '#64748B', 6) + R(34, 46, 52, 8, '#94A3B8', 2) + R(44, 60, 32, 12, '#CCFBF1', 2),
    therm: R(53, 6, 14, 62, '#FFFFFF', 7, ' stroke="#475569" stroke-width="2.5"') + R(57, 34, 6, 38, '#E11D48') + C(60, 74, 11, '#E11D48', ' stroke="#475569" stroke-width="2.5"')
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
    if (prev && nxt !== cur) { settle(); if (leave[prev]) leave[prev](); }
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
     Scene 1 · Garden hunt
     ================================================================= */
  var PART = { leaf: 'leaf', stem: 'stem', root: 'root' };
  var SP = [
    ['the green top of the tree', 74, 62, 'leaf', 'A tree has many leaves high up in the sunlight.', 'canopy'],
    ['the tree trunk', 76, 134, 'stem', 'The trunk is the stem of the tree. It joins the roots to the leaves.', 'trunk'],
    ['the thick parts under the tree', 34, 220, 'root', 'Tree roots can be thick and brown. They are in the soil.', 'rootT'],
    ['the flat green part', 232, 116, 'leaf', 'Flat and green: a leaf.', 'leaf1'],
    ['the green upright part', 206, 142, 'stem', 'It joins the roots to the leaves. It is the stem.', 'stem1'],
    ['the thin white parts', 206, 226, 'root', 'These thin parts are in the soil. They are roots.', 'root1'],
    ['the thin green part of the tiny seedling', 300, 142, 'stem', 'Even a tiny seedling has a stem.', 'stem1'],
    ['the long green blade of grass', 368, 118, 'leaf', 'Leaves can be long and thin. A blade of grass is a leaf.', 'grass']
  ];
  var gd = { cur: null, done: {} };
  function seedling(k) { return St(ROOTP.short, RT, 3.5) + St('M0 0 V-34', ST, 5) + G(0, -34, k || 1, '<g transform="rotate(-30)">' + leafShape(24, 0) + '</g><g transform="scale(-1 1) rotate(-30)">' + leafShape(24, 0) + '</g>'); }
  function paintGarden() {
    var s = ground(400, 270, 164) + sun(366, 32, 15);
    s += Pa('M60 172 C46 184 26 194 12 218 C32 204 48 200 58 194 L50 244 L72 198 L86 246 L92 194 C104 202 118 208 136 226 C126 200 108 186 90 172Z', '#92602C') + Pa('M58 176 C66 148 66 124 64 96 H86 C84 124 84 148 92 176Z', '#92602C') + St('M72 108 V130 M79 126 V160', '#6B4218', 3);
    s += C(44, 78, 32, '#15803D') + C(108, 78, 32, '#15803D') + C(58, 46, 32, '#16A34A') + C(96, 46, 32, '#16A34A') + C(76, 74, 34, '#22C55E') + C(52, 58, 7, '#4ADE80') + C(104, 62, 8, '#4ADE80') + C(80, 38, 7, '#4ADE80');
    s += G(206, 166, 1, plant({ H: 124, roots: 'full', flower: 1 })) + G(300, 166, 1, seedling()) + G(356, 170, .95, St('M-4 0 C-6 14 -14 22 -18 34 M0 0 V38 M4 0 C6 14 14 22 18 32', RT, 3) + Pa('M-6 2 C-8 -34 -18 -52 -30 -66 C-8 -54 4 -30 4 2Z', '#22C55E') + Pa('M-2 2 C0 -40 10 -62 22 -76 C18 -44 14 -20 8 2Z', '#16A34A') + Pa('M4 2 C8 -20 20 -34 40 -42 C26 -28 18 -14 12 2Z', '#4ADE80'));
    s += SP.map(function (p, i) { var d = gd.done[i]; return '<g class="gd-spot' + (gd.cur === i ? ' cur' : '') + (d ? ' ' + d : '') + '" data-sp="' + i + '"><circle cx="' + p[1] + '" cy="' + p[2] + '" r="24" fill="transparent"/><circle class="n" cx="' + p[1] + '" cy="' + p[2] + '" r="13"/><text x="' + p[1] + '" y="' + (p[2] + 5) + '" text-anchor="middle">' + (i + 1) + '</text></g>'; }).join('');
    $('#gdSvg').innerHTML = s;
    $('#gdChips').innerHTML = SP.map(function (p, i) { var d = gd.done[i]; return '<button type="button" class="chip-btn" data-sp="' + i + '" aria-pressed="' + (gd.cur === i) + '" aria-label="Part ' + (i + 1) + (d ? ', done' : '') + '">' + (i + 1) + (d ? (d === 'ok' ? ' ✓' : ' ✗') : '') + '</button>'; }).join('');
    var c = SP[gd.cur], k = Object.keys(gd.done), right = k.filter(function (x) { return gd.done[x] === 'ok'; }).length;
    if (c) {
      var d2 = gd.done[gd.cur];
      $('#gdPanel').innerHTML = '<div class="room-pick"><svg class="room-art" viewBox="0 0 120 90" aria-hidden="true">' + ART[c[5]] + '</svg><div><p><b>' + (gd.cur + 1) + '.</b> Look at ' + c[0] + '.</p>' +
        (d2 ? '<p>' + (d2 === 'ok' ? '✓ ' : '✗ ') + '<b>' + PART[c[3]].charAt(0).toUpperCase() + PART[c[3]].slice(1) + '.</b> ' + c[4] + '</p>' : '<div class="ctl tight">' + Object.keys(PART).map(function (p) { return '<button type="button" class="chip-btn" data-pt="' + p + '">' + p.charAt(0).toUpperCase() + p.slice(1) + '</button>'; }).join('') + '</div>') + '</div></div>';
    }
    $('#gdMsg').innerHTML = k.length === 8 ? '<b>All 8 found. ' + right + ' right first time.</b>' : k.length + ' of 8 done.';
  }
  $('#s1').addEventListener('click', function (e) {
    var s = e.target.closest('[data-sp]'), p = e.target.closest('[data-pt]');
    if (s) { gd.cur = +s.getAttribute('data-sp'); paintGarden(); }
    else if (p && !gd.done[gd.cur]) { gd.done[gd.cur] = p.getAttribute('data-pt') === SP[gd.cur][3] ? 'ok' : 'no'; paintGarden(); }
  });
  paintGarden();
  qset('#qs1', ['q1', 'q2']);

  /* =================================================================
     Scene 2 · Hand lens, then tools
     ================================================================= */
  var LK = {
    leaf: { at: [122, 72], name: 'Leaf', t: 'The leaf is <b>flat and green</b>. You can see thin lines on it.' },
    stem: { at: [96, 128], name: 'Stem', t: 'The stem is <b>long and green</b>. It joins the roots to the leaves.' },
    root: { at: [96, 206], name: 'Root', t: 'The roots are <b>thin</b>. They have many <b>tiny hairs</b>.' }
  };
  var lk = { tab: 'A', on: null, seen: {}, job: 0, x: 40, y: 40 };
  function drawLens() {
    var s = R(0, 0, 400, 260, '#F0F9FF') + G(96, 170, 2, seedling()) ;
    s = s.replace(new RegExp(RT, 'g'), '#D9A860');
    var z = '', L = LK[lk.on];
    if (lk.on === 'leaf') z = R(0, 0, 400, 260, '#22C55E') + R(0, 130, 400, 130, '#1DB954') + St('M190 130 H390', GD, 7) + St('M220 130 L250 70 M260 130 L292 62 M300 130 L332 66 M340 130 L368 78 M220 130 L250 190 M260 130 L292 198 M300 130 L332 194 M340 130 L368 182', GD, 3);
    if (lk.on === 'stem') z = R(180, 0, 220, 260, '#F0F9FF') + R(262, 20, 50, 220, '#16A34A') + R(296, 20, 16, 220, '#15803D') + St('M274 40 V220 M286 30 V230', '#4ADE80', 2.5);
    if (lk.on === 'root') { z = R(180, 0, 220, 260, '#F0F9FF') + R(276, 20, 22, 190, '#D9A860', 11); for (var i = 0; i < 11; i++) { var y = 44 + i * 15; z += St('M278 ' + y + ' q-22 ' + (i % 2 ? -10 : 2) + ' -40 ' + (i % 3 ? 6 : -6) + 'M296 ' + (y + 6) + ' q22 ' + (i % 2 ? 6 : -8) + ' 40 ' + (i % 3 ? -5 : 7), '#D9A860', 2.5); } }
    if (!L) z = R(180, 0, 220, 260, '#FFFFFF') + T(287, 126, 'Nothing here.', 'vt') + T(287, 146, 'Pick a part.', 'vt');
    s += '<defs><clipPath id="lkc"><circle cx="287" cy="126" r="92"/></clipPath></defs>';
    if (L) s += St('M' + n(lk.x + 22) + ' ' + n(lk.y - 14) + ' L230 54 M' + n(lk.x + 22) + ' ' + n(lk.y + 14) + ' L230 198', '#94A3B8', 1.5, ' stroke-dasharray="5 5"') + St('M' + n(lk.x - 17) + ' ' + n(lk.y + 17) + ' l-20 20', '#92602C', 7) + C(lk.x, lk.y, 25, '#FFFFFF', ' fill-opacity=".35" stroke="#334155" stroke-width="4"');
    s += '<g clip-path="url(#lkc)">' + z + '</g>' + C(287, 126, 92, 'none', ' stroke="#334155" stroke-width="7"') + (L ? T(287, 246, L.name + ', bigger', 'vt b') : '');
    $('#lkSvg').innerHTML = s;
  }
  function paintLk() {
    var all = Object.keys(lk.seen).length === 3;
    tabs('#lkTabs', [['A', 'Hand lens', all], ['B', 'Which tool?', lk.job >= 4]], lk.tab);
    $('#lkA').hidden = lk.tab !== 'A'; $('#lkB').hidden = lk.tab !== 'B';
    $('#lkBtns').innerHTML = Object.keys(LK).map(function (k) { return '<button type="button" class="chip-btn" data-lk="' + k + '" aria-pressed="' + (lk.on === k) + '">' + LK[k].name + (lk.seen[k] ? ' ✓' : '') + '</button>'; }).join('');
    $('#lkMsg').innerHTML = (lk.on ? LK[lk.on].t : '') + (all ? ' <b>All three seen.</b> Put the seedling back in the soil and water it.' : '');
  }
  $('#lkTabs').addEventListener('click', function (e) { var b = e.target.closest('[data-tab]'); if (b) { settle(); lk.tab = b.getAttribute('data-tab'); paintLk(); } });
  $('#lkBtns').addEventListener('click', function (e) {
    var b = e.target.closest('[data-lk]'); if (!b) return; settle();
    var k = b.getAttribute('data-lk'), x0 = lk.x, y0 = lk.y, to = LK[k].at; lk.on = k; lk.seen[k] = 1; paintLk();
    runAnim(450, function (p) { p = ease(p); lk.x = lerp(x0, to[0], p); lk.y = lerp(y0, to[1], p); drawLens(); });
  });
  var JOBS = [['see the tiny hairs on a root', 'lens'], ['find how long a leaf is', 'ruler'], ['see the thin lines on a small leaf', 'lens'], ['find how tall a seedling is', 'ruler']];
  var TOOL = { lens: ['Hand lens', 'makes small things look bigger'], ruler: ['Ruler', 'measures length'], bal: ['Balance', 'measures mass'], therm: ['Thermometer', 'measures temperature'] };
  function paintTool() {
    var done = lk.job >= 4;
    $('#tlAsk').innerHTML = done ? '<b>All four jobs done.</b>' : 'Job ' + (lk.job + 1) + ' of 4: <b>' + JOBS[lk.job][0] + '</b>.';
    $('#tlBtns').innerHTML = Object.keys(TOOL).map(function (k) { return '<button type="button" class="tile" data-tl="' + k + '"' + (done ? ' disabled' : '') + '>' + art(k) + '<span>' + TOOL[k][0] + '</span></button>'; }).join('');
  }
  $('#tlBtns').addEventListener('click', function (e) {
    var b = e.target.closest('[data-tl]'); if (!b || lk.job >= 4) return;
    var t = b.getAttribute('data-tl'), j = JOBS[lk.job], ok = t === j[1];
    $('#tlMsg').innerHTML = (ok ? '✓ Yes. ' : '✗ Try again. ') + 'A ' + TOOL[t][0].toLowerCase() + ' <b>' + TOOL[t][1] + '</b>.';
    if (ok) { lk.job++; paintTool(); if (lk.job >= 4) paintLk(); }
  });
  drawLens(); paintLk(); paintTool();
  qset('#qs2', ['q3', 'q4']);

  /* =================================================================
     Scene 3 · Roots: wind test and water test
     ================================================================= */
  var rt = { tab: 'A', g: null, wind: 0, blown: false, day: 0, lev: 0 };
  function paintRt() {
    tabs('#rtTabs', [['A', 'Wind test', rt.blown], ['B', 'Water test', rt.day >= 3]], rt.tab);
    $('#rtA').hidden = rt.tab !== 'A'; $('#rtB').hidden = rt.tab !== 'B';
  }
  $('#rtTabs').addEventListener('click', function (e) { var b = e.target.closest('[data-tab]'); if (b) { settle(); rt.tab = b.getAttribute('data-tab'); paintRt(); } });
  function drawWind(p) {
    var a = p >= 1 ? 0 : 11 * Math.sin(Math.min(1, p * 1.6) * Math.PI) * (1 + .3 * Math.sin(p * 30)), b = 74 * ease(seg(p, .25, .8));
    var s = ground(400, 240, 150);
    if (p > 0 && p < 1) for (var i = 0; i < 6; i++) { var x = ((p * 2.2 + i / 6) % 1) * 460 - 60; s += St('M' + n(x) + ' ' + (28 + i * 19) + ' q22 -8 44 0 t44 0', '#64748B', 3, ' stroke-opacity=".7"'); }
    s += G(106, 152, 1, roots('full')) + G(106, 152, 1, plant({ H: 108 }), a) + (b ? E(246, 154, 16, 6, SOILD) : '') + G(246, 152 - 8 * seg(b, 0, 60), 1, plant({ H: 108, roots: 'short' }), b);
    $('#wdSvg').innerHTML = s + lab(40, 226, 'A') + lab(184, 226, 'B');
  }
  function windEnd() {
    rt.blown = true; paintRt(); $('#wdGo').disabled = true;
    $('#wdMsg').innerHTML = (rt.g === 'A' ? '✓ Good guess. ' : '✗ Not what happened. ') + 'A has long roots that <b>hold it firmly in the ground</b>. B has short roots, so it fell over.';
  }
  $('#wdPick').addEventListener('click', function (e) { var b = e.target.closest('[data-g]'); if (b && !$('#wdGo').disabled) { settle(); if ($('#wdGo').disabled) return; rt.g = b.getAttribute('data-g'); press('#wdPick [data-g]', 'data-g', rt.g); $('#wdMsg').textContent = ''; } });
  $('#wdGo').addEventListener('click', function () { if (!rt.g) { $('#wdMsg').textContent = 'Make a guess first.'; return; } $('#wdGo').disabled = true; runAnim(2600, drawWind, windEnd); });
  $('#wdReset').addEventListener('click', function () { stopAnim(); rt.g = null; press('#wdPick [data-g]', 'data-g', ''); $('#wdGo').disabled = false; $('#wdMsg').textContent = ''; drawWind(0); });
  function drawJars(l) {
    var s = room(400, 250, 222);
    function jar(x, ml, pl) {
      var top = 210 - ml * .5, g = R(x - 48, top, 96, 212 - top, '#7DD3FC');
      if (pl) g += G(x, 100, 1, St(ROOTP.full, '#D9A860', 4) + St('M0 70 V92 M-32 62 L-36 84 M34 60 L38 84', '#D9A860', 3));
      g += St('M' + (x - 50) + ' 92 V214 H' + (x + 50) + ' V92', '#475569', 4) + R(x - 56, 84, 112, 12, '#475569', 4);
      if (pl) g += G(x, 90, .62, plant({ H: 120 }));
      for (var v = 50; v <= 200; v += 50) g += St('M' + (x + 36) + ' ' + (210 - v * .5) + ' h12', '#334155', 2);
      return g + lab(x, 238, pl ? 'Jar 1' : 'Jar 2') + T(x + 58, top + 5, n(Math.round(ml)) + ' mL', 'vt b', 'start');
    }
    $('#jrSvg').innerHTML = s + jar(100, 200 - 20 * l, true) + jar(280, 200, false);
  }
  function paintJr() {
    var rows = [['Jar 1 (plant)'], ['Jar 2 (no plant)']];
    for (var i = 0; i <= rt.day; i++) { rows[0].push((200 - 20 * i) + ' mL'); rows[1].push('200 mL'); }
    $('#jrLog').innerHTML = table(['Jar'].concat(rows[0].slice(1).map(function (x, i) { return 'Day ' + i; })), rows);
    $('#jrGo').disabled = rt.day >= 3;
    $('#jrMsg').innerHTML = rt.day >= 3 ? 'Only jar 1 lost water. The <b>roots took in the water</b>.' : rt.day ? 'Day ' + rt.day + '. Look at both jars.' : '';
    paintRt();
  }
  $('#jrGo').addEventListener('click', function () { if (rt.day >= 3) return; settle(); var a = rt.day; rt.day++; paintJr(); runAnim(700, function (p) { drawJars(a + ease(p)); }); });
  $('#jrReset').addEventListener('click', function () { stopAnim(); rt.day = 0; drawJars(0); paintJr(); });
  drawWind(0); drawJars(0); paintJr();
  qset('#qs3', ['q5', 'q6']);

  /* =================================================================
     Scene 4 · Leaves: a fair test
     ================================================================= */
  var lf = { off: false, wk: 0, ans: null };
  var HA = [20, 24, 28, 32];
  function drawLf(w, fall) {
    var s = room(400, 250, 214) + sun(200, 34, 16);
    function one(x, name, H, o) { o.H = H; return G(x, 172, 1, plant(o)) + pot(x, 176) + lab(x, 238, name); }
    s += one(98, 'Plant A', lerp(80, 128, w / 3), {});
    s += one(302, 'Plant B', 80, lf.off ? { lv: [], bare: 1, d: w / 3 * .5 } : {});
    if (lf.off && fall < 1) LV.forEach(function (l, i) { s += '<g transform="translate(' + n(302 + l[1] * (6 + 40 * fall)) + ' ' + n(lerp(172 - 80 * l[0], 212, fall * fall)) + ') scale(' + l[1] + ' 1) rotate(' + n(-28 + 60 * fall + i * 8 * fall) + ')" opacity="' + n(1 - fall * .9) + '">' + leafShape(l[2], 0) + '</g>'; });
    s += T(200, 84, 'Week ' + Math.round(w), 'vt b');
    $('#lfSvg').innerHTML = s;
  }
  function paintLf() {
    $('#lfPick').disabled = lf.off; $('#lfGo').disabled = !lf.off || lf.wk >= 3;
    var a = ['Plant A' + (lf.off ? ' (leaves)' : '')], b = ['Plant B' + (lf.off ? ' (no leaves)' : '')];
    for (var i = 0; i <= lf.wk; i++) { a.push(HA[i] + ' cm'); b.push('20 cm'); }
    $('#lfLog').innerHTML = table(['Height'].concat(a.slice(1).map(function (x, i) { return 'Week ' + i; })), [a, b]);
    $('#lfMsg').innerHTML = !lf.off ? 'Both plants are the same kind and the same height.' : lf.wk >= 3 ? 'A grew. B did <b>not</b> grow and is dying. With no leaves, <b>no food was made</b>.' : lf.wk ? 'Week ' + lf.wk + '. New leaves on B are picked off too.' : 'Same water, same soil, same sunlight for both.';
    $('#lfAsk').innerHTML = lf.wk < 3 ? '' : '<p class="instr">What was the one thing we made different?</p><div class="ctl">' + [['w', 'The water'], ['l', 'The leaves'], ['s', 'The sunlight']].map(function (x) { return '<button type="button" class="chip-btn" data-lf="' + x[0] + '" aria-pressed="' + (lf.ans === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div>' +
      (lf.ans ? '<p class="stage-msg">' + (lf.ans === 'l' ? '✓ <b>Yes.</b> Only the leaves were different, so it is a fair test.' : '✗ That was the same for both plants. Try again.') + '</p>' : '');
  }
  $('#lfPick').addEventListener('click', function () { if (lf.off) return; lf.off = true; paintLf(); runAnim(900, function (p) { drawLf(0, p); }); });
  $('#lfGo').addEventListener('click', function () { if (!lf.off || lf.wk >= 3) return; settle(); var a = lf.wk; lf.wk++; paintLf(); runAnim(800, function (p) { drawLf(a + ease(p), 1); }); });
  $('#lfReset').addEventListener('click', function () { stopAnim(); lf = { off: false, wk: 0, ans: null }; drawLf(0, 1); paintLf(); });
  $('#lfAsk').addEventListener('click', function (e) { var b = e.target.closest('[data-lf]'); if (b) { lf.ans = b.getAttribute('data-lf'); paintLf(); } });
  drawLf(0, 1); paintLf();
  qset('#qs4', ['q7', 'q8']);

  /* =================================================================
     Scene 5 · Stem: hold up, carry
     ================================================================= */
  var sm = { tab: 'A', hd: 'up', bend: 0, seen: { up: 1 }, job: 'water', step: 0, done: {}, flow: null };
  function paintSm() {
    tabs('#smTabs', [['A', 'Hold it up', sm.seen.down], ['B', 'Carry it', sm.done.water && sm.done.food]], sm.tab);
    $('#smA').hidden = sm.tab !== 'A'; $('#smB').hidden = sm.tab !== 'B';
  }
  $('#smTabs').addEventListener('click', function (e) { var b = e.target.closest('[data-tab]'); if (b) { settle(); sm.tab = b.getAttribute('data-tab'); paintSm(); } });
  var HLV = [[.55, 1, 40], [.6, -1, 40], [.74, 1, 38], [.8, -1, 38], [.93, 1, 34], [.97, -1, 34]];
  function bush(x) { return C(x - 30, 176, 26, '#0F766E') + C(x + 30, 176, 26, '#0F766E') + C(x, 162, 32, '#0D9488') + R(x - 54, 176, 108, 28, '#0F766E'); }
  function drawHold(b) {
    var s = R(0, 0, 400, 240, '#E0F2FE') + R(0, 204, 400, 36, SOIL) + R(0, 204, 400, 7, '#65A30D') + sun(44, 38, 17);
    s += Pa('M70 20 L400 20 V128 H60Z', '#FEF08A', ' fill-opacity=".6"') + R(0, 128, 400, 76, '#334155', 0, ' fill-opacity=".22"');
    s += T(394, 44, 'sunlight', 'vt b', 'end') + T(394, 146, 'shade', 'vt b', 'end');
    s += (b > .02 ? bush(110) + bush(318) + G(150 + 40 * (1 - b), 206, 1, plant({ H: 168, lv: HLV }), 72 * b) : G(190, 206, 1, plant({ H: 168, lv: HLV })) + bush(110) + bush(318));
    $('#hdSvg').innerHTML = s;
  }
  function paintHd() {
    press('[data-hd]', 'data-hd', sm.hd);
    $('#hdMsg').innerHTML = sm.hd === 'up' ? 'The stem holds the plant <b>upright</b>. All its leaves are in the sunlight, so they can make food.' : 'The stem is bent. The leaves are in the <b>shade</b>, so they get little sunlight to make food.';
    paintSm();
  }
  $('#smA').addEventListener('click', function (e) {
    var b = e.target.closest('[data-hd]'); if (!b) return; settle();
    sm.hd = b.getAttribute('data-hd'); sm.seen[sm.hd] = 1; paintHd();
    var a = sm.bend, z = sm.hd === 'up' ? 0 : 1; if (a !== z) runAnim(900, function (p) { sm.bend = lerp(a, z, ease(p)); drawHold(sm.bend); });
  });
  var ORD = { water: ['root', 'stem', 'leaf'], food: ['leaf', 'stem', 'root'] };
  var PN = { root: 'Roots', stem: 'Stem', leaf: 'Leaves' };
  function drawCarry(p) {
    var o = ORD[sm.job], s = ground(400, 270, 172) + sun(350, 38, 16), i, q, y;
    var big = { x: 200, y: 176 };
    s += '<g class="tap">' + G(big.x, big.y, 1.12, plant({ H: 134, roots: 'full', flower: 1, hl: p == null && sm.step ? o[sm.step - 1] : null })) + '</g>';
    if (p != null) for (i = 0; i < 9; i++) {
      q = (p * 2 + i / 9) % 1;
      if (sm.job === 'water') { y = lerp(236, 60, q); s += drop(200 + (q < .3 ? (i % 3 - 1) * 30 * (1 - q / .3) : q > .55 && i % 3 ? (i % 3 === 1 ? 1 : -1) * 46 * (q - .55) / .45 : 0), y); }
      else { var sd = i % 2 ? 1 : -1; if (i % 3 === 0) { y = lerp(96, 40, q); s += food(200, y, .9); } else { y = lerp(80, 226, q); s += food(200 + sd * (q < .25 ? 44 * (1 - q / .25) : q > .75 ? 30 * (q - .75) / .25 : 0), y, .9); } }
    }
    s += [['leaf', 82, 78], ['stem', 82, 146], ['root', 82, 226]].map(function (l) {
      var k = o.indexOf(l[0]), on = k < sm.step;
      return '<g class="tap" data-pt="' + l[0] + '">' + R(l[1] - 58, l[2] - 20, 116, 40, on ? '#0F172A' : '#FFFFFF', 20, ' stroke="#0F172A" stroke-width="1.5"') + '<text x="' + l[1] + '" y="' + (l[2] + 5) + '" text-anchor="middle" style="font:700 15px system-ui,sans-serif;fill:' + (on ? '#fff' : '#0F172A') + '">' + (on ? (k + 1) + ' · ' : '') + PN[l[0]] + '</text></g>';
    }).join('');
    s += sm.job === 'water' ? drop(300, 222) + T(316, 227, 'water', 'vt b w', 'start') : food(300, 222) + T(316, 227, 'food', 'vt b w', 'start');
    $('#crSvg').innerHTML = s;
  }
  function paintCr() {
    $('#crJobs').innerHTML = [['water', 'Water and mineral salts'], ['food', 'Food']].map(function (j) { return '<button type="button" class="chip-btn" data-job="' + j[0] + '" aria-pressed="' + (sm.job === j[0]) + '">' + j[1] + (sm.done[j[0]] ? ' ✓' : '') + '</button>'; }).join('');
    $('#crBtns').innerHTML = ['leaf', 'stem', 'root'].map(function (k) { return '<button type="button" class="chip-btn" data-pt="' + k + '"' + (sm.step >= 3 ? ' disabled' : '') + '>' + PN[k] + '</button>'; }).join('');
    $('#crAsk').textContent = sm.step >= 3 ? 'Now try the other one.' : sm.job === 'water' ? 'Send water through the plant. Tap the three parts in order.' : 'Send food through the plant. Tap the three parts in order. Where does it start?';
    if (sm.done.water && sm.done.food) $('#crAsk').textContent = 'Both sent. Tap one to watch it again.';
    paintSm();
  }
  function flowEnd() { drawCarry(.37); }
  function carry(k) {
    if (sm.step >= 3) return;
    var o = ORD[sm.job];
    if (k !== o[sm.step]) {
      $('#crMsg').innerHTML = '✗ ' + (sm.step === 0 ? (sm.job === 'water' ? 'Which part takes in water from the soil?' : k === 'root' ? 'Roots do not take in food. Which part <b>makes</b> food?' : 'Which part makes food?') : 'What joins the leaves to the roots?'); return;
    }
    sm.step++;
    if (sm.step < 3) { drawCarry(null); $('#crMsg').innerHTML = '✓ ' + PN[k] + '. What comes next?'; return; }
    sm.done[sm.job] = 1; paintCr();
    $('#crMsg').innerHTML = sm.job === 'water' ? '✓ Roots → stem → leaves. The stem carries water and mineral salts <b>up</b>.' : '✓ Leaves → stem → roots. The stem carries food <b>to every part</b>, up to the flower and down to the roots.';
    runAnim(4200, drawCarry, flowEnd);
  }
  $('#smB').addEventListener('click', function (e) {
    var j = e.target.closest('[data-job]'), p = e.target.closest('[data-pt]');
    if (j) { stopAnim(); sm.job = j.getAttribute('data-job'); sm.step = 0; $('#crMsg').textContent = ''; if (sm.done[sm.job]) { sm.step = 2; carry(ORD[sm.job][2]); } else { paintCr(); drawCarry(null); } }
    else if (p) carry(p.getAttribute('data-pt'));
  });
  drawHold(0); paintHd(); drawCarry(null); paintCr();
  qset('#qs5', ['q9', 'q10']);

  /* =================================================================
     Scene 6 · What if one part is hurt?
     ================================================================= */
  var PR = [
    { t: 'Round 1 · Pulled out', s: 'A plant is pulled out of the soil and left on a table for one day.', ask: ['The leaves stay fresh.', 'The leaves droop.', 'The leaves grow bigger.'], a: 1, why: 'The roots are not in the soil. They cannot take in water, so no water reaches the leaves.',
      draw: function (p) { return room(400, 230, 170) + G(120, 158, 1, plant({ H: 170, roots: 'full', d: p }).replace(new RegExp(RT, 'g'), '#D9A860'), 88); } },
    { t: 'Round 2 · Cut in two', s: 'The stem is cut in the middle. The top part is left on the table for one day. The soil is wet.', ask: ['The top part droops.', 'The top part stays fresh.', 'The top part grows taller.'], a: 0, why: 'Water from the roots cannot pass the cut, so none reaches the top part.',
      draw: function (p) { return room(400, 230, 184) + G(110, 140, 1, plant({ H: 120, to: .5 })) + pot(110, 144) + G(212, 172, 1, G(0, 0, 1, plant({ H: 150, from: .3, d: p })), 88); } },
    { t: 'Round 3 · One leaf', s: 'Only one leaf is picked off a plant with many leaves. It gets water and sunlight for two weeks.', ask: ['The plant dies.', 'The roots start to make food.', 'The plant keeps growing.'], a: 2, why: 'The other leaves still make food, so the plant can keep growing.',
      draw: function (p) { return room(400, 230, 184) + sun(340, 36, 15) + G(200, 140, 1, plant({ H: lerp(82, 106, p), skip: [2] })) + pot(200, 144); } },
    { t: 'Round 4 · No leaves', s: 'All the leaves are picked off, again and again. What happens to the roots after some weeks?', ask: ['Nothing. Only the leaves were hurt.', 'The roots take in food from the soil.', 'The roots get no food and start to die.'], a: 2, why: 'Leaves make food for the whole plant. With no leaves, the roots get no food.',
      draw: function (p) { return ground(400, 230, 126) + G(200, 128, 1, plant({ H: 92, lv: [], bare: 1, d: p * .7 })) + G(200, 128, 1.2 , St(ROOTP.full, mix(RT, '#5B3A1E', p * .85), 4)); } }
  ];
  var pr = { i: 0, pick: null, state: 'ask', res: {} };
  function paintPr() {
    var r = PR[pr.i], done = pr.state === 'done';
    $('#prTitle').textContent = r.t; $('#prSetup').textContent = r.s;
    $('#prOpts').innerHTML = r.ask.map(function (o, i) { return '<button type="button" class="pr-opt' + (done ? (i === r.a ? ' right' : i === pr.pick ? ' wrong' : ' dim') : i === pr.pick ? ' sel' : '') + '" data-i="' + i + '" aria-pressed="' + (i === pr.pick) + '"' + (pr.state !== 'ask' ? ' disabled' : '') + '>' + (done && i === r.a ? '✓ ' : done && i === pr.pick ? '✗ ' : '') + o + '</button>'; }).join('');
    $('#prRun').hidden = done; $('#prRun').disabled = pr.pick == null || pr.state !== 'ask';
    $('#prNext').hidden = !done; $('#prNext').textContent = pr.i < PR.length - 1 ? 'Next round →' : 'Play again';
    $('#prResult').innerHTML = done ? '<p class="fbline ' + (pr.pick === r.a ? 'ok' : 'no') + '"><b>' + (pr.pick === r.a ? '✓ You got it.' : '✗ Not this time.') + '</b> ' + r.why + '</p>' : '';
    var k = Object.keys(pr.res);
    $('#prTrack').innerHTML = '<span class="muted small">' + k.filter(function (x) { return pr.res[x]; }).length + ' of ' + PR.length + ' guessed right</span>';
  }
  function prStart(i) { pr.i = i; pr.pick = null; pr.state = 'ask'; $('#prSvg').innerHTML = PR[i].draw(0); paintPr(); }
  $('#prOpts').addEventListener('click', function (e) { var b = e.target.closest('[data-i]'); if (b && pr.state === 'ask') { pr.pick = +b.getAttribute('data-i'); paintPr(); } });
  $('#prRun').addEventListener('click', function () {
    if (pr.pick == null || pr.state !== 'ask') return; pr.state = 'run'; paintPr();
    runAnim(2000, function (p) { $('#prSvg').innerHTML = PR[pr.i].draw(ease(p)); }, function () { pr.state = 'done'; pr.res[pr.i] = pr.pick === PR[pr.i].a; paintPr(); });
  });
  $('#prNext').addEventListener('click', function () { if (pr.i < PR.length - 1) prStart(pr.i + 1); else { pr.res = {}; prStart(0); } });
  prStart(0);
  qset('#qs6', ['q11']);

  /* =================================================================
     Scene 7 · Plant doctor
     ================================================================= */
  var CAND = { food: 'Leaves: cannot make enough food', carry: 'Stem: cannot carry water to the top', water: 'Roots: cannot take in enough water', hold: 'Roots: cannot hold the plant firmly' };
  var CASES = [
    { id: 'A', ans: 'water', story: 'All the leaves are drooping. The soil is wet.', c: { leaf: 'All there, but drooping.', stem: 'Whole. No breaks.', root: 'Most have been eaten.' }, why: 'With few roots, little water is taken in. So all the leaves droop.', o: { d: .9, roots: 'short' } },
    { id: 'B', ans: 'carry', story: 'Only the top leaves are drooping. The soil is wet.', c: { leaf: 'Top ones droop. Bottom ones are fresh.', stem: 'Broken in the middle.', root: 'Long and healthy.' }, why: 'Water cannot pass the break in the stem, so only the top droops.', o: { roots: 'full', broke: 1 } },
    { id: 'C', ans: 'food', story: 'It has not grown for weeks. It has water and sunlight.', c: { leaf: 'Nearly all eaten.', stem: 'Whole. No breaks.', root: 'Long and healthy.' }, why: 'With few leaves, little food is made. So the plant cannot grow.', o: { roots: 'full', skip: [0, 1, 2, 3, 5], bare: 1 } },
    { id: 'D', ans: 'hold', story: 'It fell over in the wind this morning. Its leaves are still fresh.', c: { leaf: 'All there and green.', stem: 'Whole and straight.', root: 'Few and very short.' }, why: 'Few short roots cannot hold the plant firmly in the ground.', o: { roots: 'short', fall: 1 } }
  ];
  var mys = 'A', mysSeen = {}, mysWrong = {}, mysSolved = {}, CK = { leaf: 'Leaves', stem: 'Stem', root: 'Roots' };
  CASES.forEach(function (c) { mysWrong[c.id] = []; mysSeen[c.id] = {}; });
  function K() { return CASES.filter(function (c) { return c.id === mys; })[0]; }
  function drawMys(c) {
    var o = c.o, seen = mysSeen[c.id], s = ground(400, 270, 176), g, hidden = !seen.root;
      if (o.broke) g = G(200, 178, 1, plant({ H: 144, to: .5, roots: 'full' })) + G(200, 104, 1, G(0, 78, 1, plant({ H: 156, from: .5, d: .75 })), 58);
    else g = G(o.fall ? 150 : 200, o.fall ? 170 : 178, 1, plant({ H: 136, d: o.d, roots: o.roots, skip: o.skip, bare: o.bare }), o.fall ? 70 : 0);
    s += g;
    if (hidden) s += o.fall ? R(112, 184, 66, 40, SOIL) + lab(200, 236, 'roots: not checked') + E(140, 172, 26, 14, '#65A30D') : R(120, 184, 160, 86, SOIL) + lab(200, 236, 'roots: not checked');
    $('#mysSvg').innerHTML = s + T(388, 24, 'CASE ' + c.id, 'vt b', 'end');
  }
  function paintMys() {
    var c = K(), seen = mysSeen[c.id], solved = mysSolved[c.id];
    $('#mysCases').innerHTML = CASES.map(function (x) { return '<button type="button" class="spec-btn' + (x.id === mys ? ' cur' : '') + '" data-case="' + x.id + '" aria-pressed="' + (x.id === mys) + '"><span class="spec-id">' + x.id + '</span><span class="spec-look">' + (mysSolved[x.id] ? '✓ solved' : 'sick plant') + '</span>' + (mysSolved[x.id] ? '<span class="stamp">' + '★'.repeat(mysSolved[x.id]) + '</span>' : '') + '</button>'; }).join('');
    drawMys(c);
    $('#mysStory').innerHTML = '<b>' + c.story + '</b>';
    $('#mysChecks').innerHTML = Object.keys(CK).map(function (k) { return '<button type="button" class="chip-btn" data-ck="' + k + '"' + (seen[k] ? ' disabled' : '') + '>Check ' + CK[k].toLowerCase() + '</button>'; }).join('');
    $('#mysClues').innerHTML = Object.keys(CK).filter(function (k) { return seen[k]; }).map(function (k) { return '<li class="clue"><span class="ev-badge">' + CK[k] + '</span><span>' + c.c[k] + '</span></li>'; }).join('') || '<li class="clue"><span class="muted">Nothing checked yet.</span></li>';
    $('#mysCands').innerHTML = Object.keys(CAND).map(function (m) { var w = mysWrong[c.id].indexOf(m) >= 0, r = solved && m === c.ans; return '<button type="button" class="mat-btn big' + (w ? ' tried' : '') + (r ? ' right' : '') + '" data-cand="' + m + '"' + (w || solved ? ' disabled' : '') + '><span>' + (w ? '✗ ' : r ? '✓ ' : '') + CAND[m] + '</span></button>'; }).join('');
    var k = Object.keys(mysSolved);
    $('#mysScore').innerHTML = '<span class="score-pill">Cases solved: ' + k.length + ' / 4 · ★ ' + k.reduce(function (a, x) { return a + mysSolved[x]; }, 0) + '</span>';
  }
  $('#mysCases').addEventListener('click', function (e) { var b = e.target.closest('[data-case]'); if (b) { mys = b.getAttribute('data-case'); $('#mysMsg').innerHTML = ''; paintMys(); } });
  $('#mysChecks').addEventListener('click', function (e) { var b = e.target.closest('[data-ck]'); if (b) { mysSeen[mys][b.getAttribute('data-ck')] = 1; $('#mysMsg').innerHTML = ''; paintMys(); } });
  $('#mysCands').addEventListener('click', function (e) {
    var b = e.target.closest('[data-cand]'); if (!b) return;
    var c = K(), m = b.getAttribute('data-cand');
    if (Object.keys(mysSeen[c.id]).length < 3) { $('#mysMsg').innerHTML = '<p class="fbline"><b>Not enough clues yet.</b> Check all three parts first.</p>'; return; }
    if (m === c.ans) { mysSolved[c.id] = Math.max(1, 3 - mysWrong[c.id].length); $('#mysMsg').innerHTML = '<p class="fbline ok">✓ <b>Case ' + c.id + ' solved.</b> ' + c.why + '</p>'; }
    else { mysWrong[c.id].push(m); $('#mysMsg').innerHTML = '<p class="fbline no">✗ <b>Not that.</b> Which part is damaged? What is its job?</p>'; }
    paintMys();
  });
  paintMys();
  qset('#qs7', ['q12']);

  /* =================================================================
     Finale · Plant sprint
     ================================================================= */
  var DECKS = {
    l1: { name: 'Level 1 · which part?', groups: ['Leaf', 'Stem', 'Root'], cards: [
      ['flat and green', 'on a small plant', 0, 'leaf1'], ['blade of grass', 'long and thin', 0, 'grass'], ['green top of a tree', 'many of them', 0, 'canopy'],
      ['tree trunk', 'joins roots to leaves', 1, 'trunk'], ['green and upright', 'joins roots to leaves', 1, 'stem1'], ['winds round a pole', 'joins roots to leaves', 1, 'vine'],
      ['thin and white', 'in the soil', 2, 'root1'], ['thick and brown', 'in the soil under a tree', 2, 'rootT'], ['has tiny hairs', 'seen with a hand lens', 2, 'hairs']] },
    l2: { name: 'Level 2 · whose job?', groups: ['Leaf', 'Stem', 'Root'], cards: [
      ['makes food', 'needs sunlight', 0, 'make'], ['feeds the whole plant', 'food is made here', 0, 'leaf1'],
      ['holds plant upright', 'towards the sunlight', 1, 'up'], ['carries water up', 'to the leaves', 1, 'wup'], ['carries food', 'to all other parts', 1, 'fdn'],
      ['takes in water', 'from the soil', 2, 'drink'], ['takes in mineral salts', 'from the soil', 2, 'salt'], ['holds plant in ground', 'even in strong wind', 2, 'hold']] },
    l3: { name: 'Level 3 · water or food?', groups: ['Water', 'Food'], cards: [
      ['taken in by roots', 'from the soil', 0, 'drink'], ['goes from roots to leaves', 'through the stem', 0, 'wup'], ['drooping leaves need it', 'they have too little', 0, 'droop'],
      ['made in the leaves', 'not from the soil', 1, 'leaf1'], ['made with sunlight', 'in the leaves', 1, 'make'], ['goes from leaves to roots', 'through the stem', 1, 'fdn'], ['goes from leaves to flower', 'through the stem', 1, 'fflow']] }
  };
  ART.droop = mini({ x: 56, y: 86, k: .62, d: 1 });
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



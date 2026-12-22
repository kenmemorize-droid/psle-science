/* P4 Heat: first look. Seven teaching scenes, then a heat-sprint finale.
   1 Heat hunt · 2 How hot? · 3 Heat or temperature? · 4 Predict, then test · 5 Expand, contract, change state · 6 Conductor test bench · 7 Mystery graphs
   Same system as the Light and P3 first looks. Activity state is in memory; scored answers go through PSLE.Q. */
(function () {
  'use strict';
  var P = window.PSLE, $ = P.$, $$ = P.$$, esc = P.esc;
  var PAGE = 'P4-heat-first-look';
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

  /* ---------- shared drawings (flame: Light first look; drop and sprint art: Materials first look) ---------- */
  function T(x, y, s, cls, anchor) { return '<text class="vt' + (cls ? ' ' + cls.replace(/^(hot|cold)$/, 't-$1') : '') + '" x="' + n(x) + '" y="' + n(y) + '" text-anchor="' + (anchor || 'middle') + '">' + s + '</text>'; }
  function press(sel, attr, val) { $$(sel).forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute(attr) === String(val))); }); }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function tasks(host, list) {
    $(host).innerHTML = list.map(function (t, i) { return '<li class="' + (t[1] ? 'done' : '') + '"><span class="tk">' + (t[1] ? '✓' : i + 1) + '</span><span class="do">' + t[0] + '</span></li>'; }).join('');
  }
  function tabs(host, list, sel) {
    $(host).innerHTML = list.map(function (t) { return '<button type="button" class="lab-tab' + (t[0] === sel ? ' cur' : '') + '" data-tab="' + t[0] + '" aria-pressed="' + (t[0] === sel) + '">' + t[1] + (t[2] ? ' <span class="tick">✓</span>' : '') + '</button>'; }).join('');
  }
  function chips(host, list, sel, attr) {
    $(host).innerHTML = list.map(function (t) { return '<button type="button" class="chip-btn" data-' + attr + '="' + t[0] + '" aria-pressed="' + (t[0] === sel) + '">' + t[1] + '</button>'; }).join('');
  }
  function table(head, rows) {
    return rows.length ? '<div class="scroll"><table class="data"><thead><tr>' + head.map(function (h) { return '<th scope="col">' + h + '</th>'; }).join('') + '</tr></thead><tbody>' +
      rows.map(function (r) { return '<tr>' + r.map(function (c, i) { return '<td' + (i ? '' : ' class="rowname"') + '>' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>' : '<p class="muted">No results yet.</p>';
  }
  function drop(cx, cy, r, f) { r = r || 6; return Pa('M' + n(cx) + ' ' + n(cy - r * 1.7) + ' C' + n(cx + r * .4) + ' ' + n(cy - r) + ' ' + n(cx + r) + ' ' + n(cy - r * .4) + ' ' + n(cx + r) + ' ' + n(cy + r * .2) + ' A' + r + ' ' + r + ' 0 0 1 ' + n(cx - r) + ' ' + n(cy + r * .2) + ' C' + n(cx - r) + ' ' + n(cy - r * .4) + ' ' + n(cx - r * .4) + ' ' + n(cy - r) + ' ' + n(cx) + ' ' + n(cy - r * 1.7) + 'Z', f || '#38BDF8'); }
  function flame(x, y, k) { return G(x, y, k || 1, Pa('M0 -44 C18 -22 20 -10 14 2 C8 12 -8 12 -14 2 C-20 -10 -8 -20 0 -44Z', '#F97316') + Pa('M0 -24 C9 -12 10 -4 7 2 C3 8 -3 8 -7 2 C-10 -4 -4 -12 0 -24Z', '#FDE047')); }
  function glow(x, y, r, col) { return C(x, y, r, col, ' fill-opacity=".10"') + C(x, y, r * .68, col, ' fill-opacity=".14"') + C(x, y, r * .4, col, ' fill-opacity=".2"'); }
  /* arrow from (x1,y1) to (x2,y2) with its head at the end: shows which way heat flows */
  function harrow(x1, y1, x2, y2, w, col) {
    var a = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
    return St('M' + n(x1) + ' ' + n(y1) + ' L' + n(x2) + ' ' + n(y2), col || '#EA580C', w || 5) + '<g transform="translate(' + n(x2) + ' ' + n(y2) + ') rotate(' + n(a) + ')">' + Pa('M-6 -8 L9 0 L-6 8Z', col || '#EA580C') + '</g>';
  }
  /* glass or beaker holding water; level is the water height */
  function beaker(x, y, w, h, level, col) {
    return R(x + 3, y + h - level, w - 6, level - 3, col || '#BAE6FD', 3) +
      St('M' + n(x) + ' ' + n(y) + ' V' + n(y + h - 6) + ' q0 6 6 6 H' + n(x + w - 6) + ' q6 0 6 -6 V' + n(y), '#475569', 3);
  }
  /* small stick thermometer, bulb at the bottom; frac 0..1 */
  function stick(x, top, h, frac) {
    var f = h * clamp01(frac);
    return R(x - 5, top, 10, h, '#FFFFFF', 5, ' stroke="#475569" stroke-width="2"') + R(x - 2, top + h - f, 4, f + 3, '#E11D48') + C(x, top + h + 6, 9, '#E11D48', ' stroke="#475569" stroke-width="2"');
  }
  function burner(cx, y, on) {
    return (on ? flame(cx, y + 2, .6) : '') + R(cx - 30, y + 14, 60, 12, '#64748B', 4) + R(cx - 7, y + 8, 14, 8, '#334155', 2);
  }
  /* graph frame: time across, temperature up */
  function frame(tMax, yMax, step) {
    var s = grid(400, 250), v;
    for (v = 0; v <= yMax; v += step) s += St('M56 ' + n(200 - v / yMax * 170) + ' H376', '#CBD5E1', 1) + T(48, 205 - v / yMax * 170, v, 'sm', 'end');
    for (v = 0; v <= tMax; v += tMax / 4) s += T(56 + v / tMax * 320, 219, v, 'sm');
    return s + St('M56 22 V200 H384', '#475569', 2.5) + T(12, 16, '°C', 'sm', 'start') + T(216, 240, 'time (min)', 'sm');
  }
  function plot(pts, tMax, yMax, col) {
    var q = pts.map(function (p) { return [56 + p[0] / tMax * 320, 200 - p[1] / yMax * 170]; });
    return St('M' + q.map(function (p) { return n(p[0]) + ' ' + n(p[1]); }).join(' L'), col || '#E11D48', 3.5) + q.map(function (p) { return C(p[0], p[1], 4.5, col || '#E11D48'); }).join('');
  }

  var ART = {
    pot: function () { return R(24, 34, 72, 42, '#94A3B8', 8) + R(24, 34, 72, 10, '#CBD5E1', 4) + R(8, 40, 18, 7, '#64748B', 3) + R(94, 40, 18, 7, '#64748B', 3) + E(60, 32, 38, 7, '#64748B') + R(54, 20, 12, 8, '#475569', 3) + St('M32 52 v16', '#E2E8F0', 4); },
    cup: function () { return Pa('M34 14 H86 L76 86 H44Z', '#FFFFFF', ' stroke="#CBD5E1" stroke-width="2"') + R(30, 10, 60, 8, '#F1F5F9', 4, ' stroke="#CBD5E1" stroke-width="2"') + St('M40 32 h40 M42 48 h36 M44 64 h32', '#E2E8F0', 2); },
    bottle: function () { return R(52, 6, 16, 10, '#1D4ED8', 3) + Pa('M50 16 H70 V24 C82 28 84 36 84 44 V80 a6 6 0 0 1 -6 6 H42 a6 6 0 0 1 -6 -6 V44 C36 36 38 28 50 24Z', '#7DD3FC', ' fill-opacity=".85"') + R(36, 50, 48, 18, '#0EA5E9') + St('M44 30 v12 M44 72 v8', '#FFFFFF', 3) + St('M36 58 h48', '#38BDF8', 2); },
    spoon: function () { return E(32, 46, 20, 13, '#94A3B8') + E(30, 43, 12, 7, '#E2E8F0') + R(48, 42, 62, 8, '#94A3B8', 4) + St('M56 44 h48', '#E2E8F0', 2); },
    wire: function () { return St('M6 60 C30 20 50 80 76 44', '#F97316', 12) + St('M76 44 C86 30 96 30 108 34', '#94A3B8', 4) + St('M76 44 C86 34 98 38 110 44', '#CBD5E1', 3) + St('M76 44 C88 40 98 46 108 54', '#94A3B8', 3) + St('M10 54 C30 22 48 74 70 46', '#FDBA74', 3); },
    boots: function () { return Pa('M22 14 H48 V62 L66 66 C72 68 72 82 66 84 H22Z', '#FACC15') + Pa('M58 10 H84 V58 L102 62 C108 64 108 78 102 80 H58Z', '#EAB308') + R(20, 80, 48, 6, '#334155', 3) + R(56, 76, 50, 6, '#334155', 3) + R(22, 14, 26, 7, '#CA8A04') + R(58, 10, 26, 7, '#A16207'); },
    chair: function () { return R(34, 6, 52, 8, '#C2691B', 3) + R(34, 18, 52, 8, '#C2691B', 3) + R(36, 6, 7, 46, '#92400E', 2) + R(77, 6, 7, 46, '#92400E', 2) + R(28, 48, 64, 9, '#B45309', 3) + R(32, 57, 7, 30, '#92400E', 2) + R(81, 57, 7, 30, '#92400E', 2); },
    scarf: function () { return Pa('M30 14 C50 6 70 6 90 14 C92 22 88 28 82 30 C66 24 54 24 38 30 C32 28 28 22 30 14Z', '#8B5CF6') + Pa('M70 28 L82 30 L90 80 H74Z', '#7C3AED') + St('M72 40 h14 M74 54 h14 M75 68 h14', '#C4B5FD', 3) + St('M76 80 v6 M82 80 v6 M88 80 v6', '#8B5CF6', 2); },
    bridge: function () { return R(0, 66, 120, 24, '#7DD3FC') + R(4, 38, 112, 10, '#64748B', 2) + R(18, 48, 8, 30, '#94A3B8') + R(94, 48, 8, 30, '#94A3B8') + St('M26 48 q34 26 68 0', '#94A3B8', 5) + R(40, 26, 26, 12, '#DC2626', 3) + C(46, 38, 4, '#1E293B') + C(60, 38, 4, '#1E293B'); },
    sun: function () { return C(60, 45, 20, '#FACC15') + St('M60 8 v10 M60 72 v10 M23 45 h10 M87 45 h10 M34 19 l7 7 M79 64 l7 7 M86 19 l-7 7 M41 64 l-7 7', '#F59E0B', 5); },
    candle: function () { return R(48, 44, 24, 42, '#FFFFFF', 3, ' stroke="#CBD5E1" stroke-width="3"') + flame(60, 38, .8); },
    stove: function () { return R(16, 62, 88, 24, '#64748B', 5) + flame(46, 54, .7) + flame(74, 54, .7); },
    iron: function () { return Pa('M16 72 C20 48 48 34 98 36 L104 72Z', '#38BDF8') + R(14, 72, 92, 8, '#64748B', 3) + St('M48 40 C52 20 84 20 90 36', '#334155', 7) + C(86, 56, 5, '#EF4444'); },
    toaster: function (off) { return R(20, 30, 80, 52, '#94A3B8', 14) + R(36, 30, 48, 6, '#334155', 3) + C(86, 62, 5, off ? '#475569' : '#EF4444') + R(34, 82, 12, 6, '#334155') + R(74, 82, 12, 6, '#334155') + (off ? '' : R(40, 14, 14, 18, '#D97706', 4) + R(66, 14, 14, 18, '#D97706', 4)); },
    toasterOff: function () { return ART.toaster(true); },
    hands: function () { return Pa('M22 66 C22 46 30 30 44 20 C52 14 58 20 54 28 L48 40 C58 44 58 60 50 74 L32 80Z', '#F2C4A0') + Pa('M98 66 C98 46 90 30 76 20 C68 14 62 20 66 28 L72 40 C62 44 62 60 70 74 L88 80Z', '#E5AE86') + St('M60 8 v10 M46 6 l4 9 M74 6 l-4 9', '#EA580C', 3.5); },
    ice: function () { var one = function (x, y) { return R(x, y, 32, 30, '#E0F2FE', 6, ' stroke="#38BDF8" stroke-width="3"') + St('M' + (x + 7) + ' ' + (y + 8) + ' h10', '#FFFFFF', 3); }; return one(26, 52) + one(62, 52) + one(44, 22); },
    icecream: function () { return Pa('M42 44 L60 86 L78 44Z', '#D6A35C') + C(60, 34, 22, '#F9A8D4') + drop(40, 58, 5, '#F472B6') + drop(82, 66, 4, '#F472B6'); },
    soup: function () { return Pa('M20 46 H100 C98 72 82 84 60 84 C38 84 22 72 20 46Z', '#38BDF8') + E(60, 46, 40, 8, '#FDBA74') + St('M46 34 q-6 -8 0 -16 M62 32 q-6 -8 0 -16 M78 34 q-6 -8 0 -16', '#94A3B8', 3); },
    chocolate: function () { return R(26, 20, 68, 48, '#7C3A12', 5) + St('M49 22 v44 M71 22 v44 M28 44 h64', '#5C2A0B', 3) + Pa('M26 68 C34 86 46 66 56 80 C66 92 76 66 94 68Z', '#7C3A12'); },
    balloon: function () { return E(60, 32, 24, 28, '#F43F5E') + Pa('M54 58 H66 L63 66 H57Z', '#E11D48') + R(46, 66, 28, 22, '#BAE6FD', 6); },
    airlayer: function () { return R(26, 14, 68, 74, '#E0F2FE', 8, ' stroke="#475569" stroke-width="4"') + R(42, 14, 36, 58, '#FDBA74', 4, ' stroke="#475569" stroke-width="4"'); },
    freezer: function () { return R(30, 8, 60, 76, '#E2E8F0', 6, ' stroke="#94A3B8" stroke-width="3"') + St('M30 40 h60 M40 22 v12 M40 48 v18', '#64748B', 4) + St('M66 56 v20 M57 61 l18 10 M75 61 l-18 10', '#38BDF8', 3); }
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
     Scene 1 · Heat hunt
     ================================================================= */
  var KIT = [
    { id: 'sun', name: 'Sun', src: true, x: 14, y: 16, art: 'sun', yes: 'The Sun gives out heat.' },
    { id: 'hands', name: 'rubbing hands', src: true, x: 108, y: 16, art: 'hands', yes: 'Rubbing two things together gives out heat.' },
    { id: 'ice', name: 'ice cubes', src: false, x: 202, y: 16, art: 'ice', yes: 'Ice gives out no heat. It feels cold because it takes heat from your hand.' },
    { id: 'spoon', name: 'spoon', src: false, x: 296, y: 16, art: 'spoon', yes: 'A spoon does not make heat.' },
    { id: 'stove', name: 'lit stove', src: true, x: 14, y: 134, art: 'stove', yes: 'Something burning gives out heat.' },
    { id: 'toast', name: 'toaster (off)', src: false, x: 108, y: 134, art: 'toasterOff', yes: 'A toaster gives out heat only when it is switched on.' },
    { id: 'iron', name: 'iron (on)', src: true, x: 202, y: 134, art: 'iron', yes: 'A switched-on appliance gives out heat.' },
    { id: 'water', name: 'cup of water', src: false, x: 296, y: 134, art: 'cup', yes: 'A cup of water from the tap is not a source of heat.' }
  ];
  var kitSel = null, kitAns = {};
  function kitObj(id) { return KIT.filter(function (o) { return o.id === id; })[0]; }
  function drawKit() {
    var s = R(0, 0, 400, 260, '#FFFBEB') + R(0, 108, 400, 8, '#D6A35C') + R(0, 222, 400, 10, '#B45309') + R(0, 232, 400, 28, '#FDE68A');
    KIT.forEach(function (o) {
      var d = kitAns[o.id];
      s += '<g class="obj' + (kitSel === o.id ? ' sel' : '') + '" data-o="' + o.id + '" tabindex="0" role="button" aria-label="' + o.name + (d ? (o.src ? ', source of heat' : ', not a source of heat') : '') + '">' +
        artIn(o.art, o.x + 3, o.y + 8, .72) + '<rect class="hit" x="' + o.x + '" y="' + o.y + '" width="90" height="88" rx="10"/>' +
        (d ? pill(o.x + 45, o.y + 4, o.src ? 74 : 66, o.src ? '✓ source' : '✗ not', o.src ? 'ok' : '') : '') + '</g>';
    });
    $('#kitSvg').innerHTML = s;
    $('#kitChips').innerHTML = KIT.map(function (o) { return '<button type="button" class="chip-btn" data-o="' + o.id + '" aria-pressed="' + (kitSel === o.id) + '">' + (kitAns[o.id] ? '✓ ' : '') + o.name + '</button>'; }).join('');
    var k = Object.keys(kitAns).length;
    $('#kitMsg').innerHTML = k === KIT.length ? '<b>All 8 done.</b> Four sources of heat: the Sun, rubbing hands, the lit stove and the switched-on iron.' : k + ' of 8 done.';
  }
  function paintKitPanel(wrong) {
    var o = kitObj(kitSel), d = kitAns[o.id];
    $('#kitPanel').innerHTML = '<p><b>' + cap(o.name) + '.</b> ' + (d ? '' : 'Is it a source of heat?') + '</p>' +
      (d ? '<p class="fbline ok">✓ ' + (o.src ? 'Source of heat. ' : 'Not a source of heat. ') + o.yes + '</p>' : '<div class="ctl"><button type="button" class="btn primary" data-a="1">Source of heat</button><button type="button" class="btn primary" data-a="0">Not a source</button></div>' + (wrong ? '<p class="fbline no">✗ Look again. Does it give out heat by itself, right now?</p>' : ''));
  }
  function pickKit(id) { kitSel = id; paintKitPanel(); drawKit(); }
  $('#kitSvg').addEventListener('click', function (e) { var g = e.target.closest('.obj'); if (g) pickKit(g.getAttribute('data-o')); });
  $('#kitSvg').addEventListener('keydown', function (e) { var g = e.target.closest('.obj'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pickKit(g.getAttribute('data-o')); } });
  $('#kitChips').addEventListener('click', function (e) { var b = e.target.closest('[data-o]'); if (b) pickKit(b.getAttribute('data-o')); });
  $('#kitPanel').addEventListener('click', function (e) {
    var b = e.target.closest('[data-a]'); if (!b || !kitSel) return;
    var ok = (b.getAttribute('data-a') === '1') === kitObj(kitSel).src;
    if (ok) kitAns[kitSel] = 1;
    paintKitPanel(!ok); drawKit();
  });
  drawKit();
  qset('#qs1', ['q1', 'q2']);

  /* =================================================================
     Scene 2 · How hot? thermometer and datalogger
     ================================================================= */
  var CUPS = { a: { name: 'Cup A', what: 'hot tea', t: 72, col: '#D97706', opts: [70, 72, 71, 82] },
    b: { name: 'Cup B', what: 'tap water', t: 28, col: '#BAE6FD', opts: [24, 20, 28, 38] },
    c: { name: 'Cup C', what: 'iced water', t: 6, col: '#E0F2FE', opts: [6, 3, 10, 16] } };
  var mTab = 'thermo', cup = 'a', cupRead = {}, cupBad = null, dlDone = false, dlN = 0;
  var DL = [[0, 60], [5, 50], [10, 42], [15, 36], [20, 32]];
  function thY(v) { return 232 - v * 2.1; }
  function drawThermo() {
    var c = CUPS[cup], s = grid(400, 270), v, i;
    s += beaker(46, 110, 96, 124, 92, c.col) + (cup === 'c' ? R(62, 150, 24, 22, '#FFFFFF', 4, ' stroke="#38BDF8" stroke-width="2"') + R(96, 160, 24, 22, '#FFFFFF', 4, ' stroke="#38BDF8" stroke-width="2"') : '') +
      (cup === 'a' ? St('M76 98 q-8 -10 0 -22 M106 98 q-8 -10 0 -22', '#94A3B8', 3) : '') + T(94, 256, c.name + ': ' + c.what, 'big');
    /* large thermometer: 0 to 100 °C, small marks every 2 °C */
    s += R(232, 14, 22, 228, '#FFFFFF', 11, ' stroke="#475569" stroke-width="2.5"') + R(238, thY(c.t), 10, 244 - thY(c.t), '#E11D48') + C(243, 248, 17, '#E11D48', ' stroke="#475569" stroke-width="2.5"');
    for (i = 0; i <= 50; i++) { v = i * 2; var big = v % 10 === 0; s += St('M254 ' + n(thY(v)) + ' h' + (big ? 22 : 11), '#334155', big ? 2 : 1); if (big) s += T(284, thY(v) + 5, v, 'sm', 'start'); }
    s += T(316, thY(100) + 5, '°C', 'sm', 'start');
    $('#thSvg').innerHTML = s;
  }
  function paintThermo() {
    var c = CUPS[cup];
    drawThermo();
    chips('#cupBtns', [['a', (cupRead.a ? '✓ ' : '') + 'Cup A'], ['b', (cupRead.b ? '✓ ' : '') + 'Cup B'], ['c', (cupRead.c ? '✓ ' : '') + 'Cup C']], cup, 'cup');
    $('#thChips').innerHTML = c.opts.map(function (o) { return '<button type="button" class="chip-btn" data-v="' + o + '" aria-pressed="' + (cupRead[cup] === 1 && o === c.t) + '">' + o + ' °C</button>'; }).join('');
    $('#thMsg').innerHTML = cupRead[cup] ? '✓ <b>' + c.t + ' °C.</b> Each small mark is 2 °C.' : cupBad === cup ? '✗ Find what one small mark is worth. 5 small steps make 10 °C.' : 'What does the thermometer show for ' + c.name + '?';
    $('#thLog').innerHTML = '<h4 class="mini">My readings</h4>' + table(['Cup', 'Temperature'], ['a', 'b', 'c'].filter(function (k) { return cupRead[k]; }).map(function (k) { return [CUPS[k].name + ': ' + CUPS[k].what, CUPS[k].t + ' °C']; }));
  }
  function drawLogger() {
    var s = frame(20, 80, 20) + plot(DL.slice(0, dlN), 20, 80);
    if (!dlN) s = frame(20, 80, 20) + T(216, 112, 'Press Record.', 'big');
    s += R(268, 26, 108, 46, '#0F172A', 8) + '<text x="322" y="56" text-anchor="middle" style="fill:#4ADE80;font:700 20px ui-monospace,monospace">' + (dlN ? DL[dlN - 1][1] + ' °C' : '-- °C') + '</text>' + T(322, 90, 'datalogger', 'sm');
    $('#dlSvg').innerHTML = s;
    $('#dlLog').innerHTML = '<h4 class="mini">Datalogger readings</h4>' + table(['Time', 'Temperature'], DL.slice(0, dlN).map(function (r) { return [r[0] + ' min', r[1] + ' °C']; }));
  }
  function paintM() {
    tabs('#mTabs', [['thermo', 'Thermometer', cupRead.a && cupRead.b && cupRead.c], ['logger', 'Datalogger', dlDone]], mTab);
    $('#mThermo').hidden = mTab !== 'thermo'; $('#mLogger').hidden = mTab !== 'logger';
    tasks('#mTasks', [['Read Cup A', cupRead.a], ['Read Cup B', cupRead.b], ['Read Cup C', cupRead.c], ['Record with the datalogger', dlDone]]);
  }
  function dlEnd() {
    dlN = DL.length; dlDone = true; drawLogger(); paintM();
    $('#dlMsg').innerHTML = '<b>The datalogger recorded the warm water by itself.</b> The temperature fell, so the water <b>lost heat</b>.';
  }
  $('#mTabs').addEventListener('click', function (e) { var b = e.target.closest('[data-tab]'); if (b) { mTab = b.getAttribute('data-tab'); paintM(); } });
  $('#cupBtns').addEventListener('click', function (e) { var b = e.target.closest('[data-cup]'); if (b) { cup = b.getAttribute('data-cup'); cupBad = null; paintThermo(); } });
  $('#thChips').addEventListener('click', function (e) { var b = e.target.closest('[data-v]'); if (!b) return; if (+b.getAttribute('data-v') === CUPS[cup].t) { cupRead[cup] = 1; cupBad = null; } else if (!cupRead[cup]) cupBad = cup; paintThermo(); paintM(); });
  $('#dlBtn').addEventListener('click', function () {
    dlN = 1; $('#dlMsg').textContent = 'Recording…'; drawLogger();
    runAnim(3200, function (p) { var k = 1 + Math.min(DL.length - 1, Math.floor(p * DL.length)); if (k !== dlN) { dlN = k; drawLogger(); } }, dlEnd);
  });
  leave.s2 = function () { if (raf) { stopAnim(); dlEnd(); } };
  paintThermo(); drawLogger(); paintM();
  qset('#qs2', ['q3']);

  /* =================================================================
     Scene 3 · Heat or temperature?
     ================================================================= */
  var hTab = 'same', bkP = 0, bkRan = false, bkDone = {}, bkPick = null;
  function drawBeakers() {
    var s = grid(400, 250), B;
    if (hTab === 'same') {
      var mins = bkP * 6, ta = 30 + Math.min(1, mins / 3) * 30, tb = 30 + Math.min(1, mins / 6) * 30, on = bkP > 0 && bkP < 1;
      B = [{ cx: 110, w: 76, level: 46, t: ta, lab: 'A · 100 mL', flame: on && mins < 3, time: Math.min(3, mins) }, { cx: 290, w: 104, level: 70, t: tb, lab: 'B · 200 mL', flame: on && mins < 6, time: Math.min(6, mins) }];
    } else B = [{ cx: 110, w: 90, level: 60, t: 40, lab: 'C · 100 mL' }, { cx: 290, w: 90, level: 60, t: 80, lab: 'D · 100 mL' }];
    B.forEach(function (b) {
      s += T(b.cx, 24, b.lab, 'big') + T(b.cx, 48, Math.round(b.t) + ' °C', 'hot');
      s += beaker(b.cx - b.w / 2, 70, b.w, 96, b.level, '#BAE6FD') + stick(b.cx + b.w / 2 + 14, 74, 84, b.t / 100);
      if (hTab === 'same') s += burner(b.cx, 196, b.flame) + T(b.cx, 243, 'on the flame: ' + Math.floor(b.time + 1e-6) + ' min', 'sm');
      else s += R(b.cx - 60, 170, 120, 8, '#94A3B8', 3);
    });
    $('#bkSvg').innerHTML = s;
  }
  function paintBeakers() {
    drawBeakers();
    tabs('#hTabs', [['same', 'Same temperature', bkDone.same], ['amount', 'Same amount', bkDone.amount]], hTab);
    var h = '', ready = hTab === 'amount' || (bkRan && bkP === 1);
    if (hTab === 'same') h += '<button type="button" class="btn primary" id="bkGo"' + (bkP > 0 && bkP < 1 ? ' disabled' : '') + '>' + (bkRan ? 'Heat again ▶' : 'Heat both to 60 °C ▶') + '</button>';
    if (ready) h += '<span class="ctl" role="group" aria-label="Which has more heat?"><b>Which has more heat?</b>' + (hTab === 'same' ? [['a', 'A'], ['b', 'B'], ['s', 'Same']] : [['c', 'C'], ['d', 'D'], ['s', 'Same']]).map(function (o) { return '<button type="button" class="chip-btn" data-h="' + o[0] + '" aria-pressed="' + (bkPick === o[0]) + '">' + o[1] + '</button>'; }).join('') + '</span>';
    $('#bkCtl').innerHTML = h;
    var m = '';
    if (bkPick && ready) {
      var right = hTab === 'same' ? 'b' : 'd';
      if (bkPick === right) m = hTab === 'same' ? '✓ <b>B.</b> Both are at 60 °C, but B has more water. It needed longer on the same flame, so it took in <b>more heat</b>.' : '✓ <b>D.</b> Same amount of water. D is hotter, so D has <b>more heat</b>.';
      else m = hTab === 'same' ? '✗ Look at the time on the flame. Which beaker needed more heat to reach 60 °C?' : '✗ The amounts are the same. Which beaker is hotter?';
    } else if (hTab === 'same') m = bkP === 1 ? 'Both reached <b>60 °C</b>. A took 3 min. B took 6 min.' : bkP > 0 ? 'Heating…' : 'Same flame under each beaker. Both start at 30 °C.';
    else m = 'Two beakers with the same amount of water.';
    $('#bkMsg').innerHTML = m;
    tasks('#bkTasks', [['Same temperature: which has more heat?', bkDone.same], ['Same amount: which has more heat?', bkDone.amount]]);
  }
  function bkEnd() { bkP = 1; bkRan = true; paintBeakers(); }
  $('#hTabs').addEventListener('click', function (e) { var b = e.target.closest('[data-tab]'); if (!b) return; if (raf) { stopAnim(); bkEnd(); } hTab = b.getAttribute('data-tab'); bkPick = null; paintBeakers(); });
  $('#bkCtl').addEventListener('click', function (e) {
    if (e.target.id === 'bkGo') { bkPick = null; bkP = 0.001; paintBeakers(); runAnim(4200, function (p) { bkP = Math.max(.001, p); drawBeakers(); }, bkEnd); return; }
    var b = e.target.closest('[data-h]'); if (!b) return;
    bkPick = b.getAttribute('data-h');
    if (bkPick === (hTab === 'same' ? 'b' : 'd')) bkDone[hTab] = 1;
    paintBeakers();
  });
  leave.s3 = function () { if (raf) { stopAnim(); bkEnd(); } };
  paintBeakers();
  qset('#qs3', ['q4']);

  /* =================================================================
     Scene 4 · Predict, then test
     ================================================================= */
  function cupRound(p) {
    var e = ease(p), hot = lerp(80, 35, e), cold = lerp(20, 35, e), s = grid(400, 240);
    s += beaker(70, 80, 260, 130, 90, '#BAE6FD') + beaker(160, 56, 80, 128, 104, '#FDBA74');
    s += stick(188, 34, 104, hot / 100) + stick(296, 66, 104, cold / 100);
    s += T(200, 24, 'cup: ' + Math.round(hot) + ' °C', 'hot') + T(316, 56, 'basin: ' + Math.round(cold) + ' °C', 'cold');
    if (p > 0 && p < 1) { var w = 7 * (1 - e) + 2; s += harrow(166, 150, 122, 150, w) + harrow(234, 150, 278, 150, w) + T(110, 134, 'heat', 'hot'); }
    if (p === 1) s += pill(200, 225, 180, 'same temperature', 'ok');
    return s;
  }
  function iceRound(p) {
    var e = ease(p), juice = lerp(30, 10, e), k = lerp(56, 20, e), s = grid(400, 240);
    s += beaker(130, 46, 140, 160, lerp(112, 124, e), '#FDBA74') + R(200 - k / 2, 118 - k / 2, k, k, '#E0F2FE', 8, ' stroke="#38BDF8" stroke-width="3"');
    s += stick(300, 66, 104, juice / 100) + T(300, 52, 'juice: ' + Math.round(juice) + ' °C', 'hot') + T(200, 30, 'ice cube in juice', 'big');
    if (p > 0 && p < 1) s += harrow(140, 118, 196 - k / 2 - 8, 118, 6) + harrow(260, 118, 204 + k / 2 + 8, 118, 6) + harrow(200, 196, 200, 126 + k / 2 + 8, 6) + T(92, 122, 'heat', 'hot');
    return s;
  }
  function canRound(p) {
    var e = ease(p), can = lerp(5, 30, e), s = grid(400, 240);
    s += R(60, 196, 280, 12, '#B45309', 3) + R(168, 92, 64, 104, '#E11D48', 10) + E(200, 92, 32, 7, '#CBD5E1') + R(168, 126, 64, 30, '#FFFFFF');
    s += T(200, 146, 'drink', '') + stick(262, 82, 92, can / 50) + T(300, 70, 'can: ' + Math.round(can) + ' °C', 'cold') + T(92, 40, 'room: 30 °C', 'big');
    if (p > 0 && p < 1) { var w = 7 * (1 - e) + 2; s += harrow(104, 104, 154, 132, w) + harrow(104, 178, 154, 160, w) + harrow(200, 42, 200, 74, w) + T(78, 144, 'heat', 'hot'); }
    if (p === 1) s += pill(92, 66, 160, 'same temperature', 'ok');
    return s;
  }
  var ROUNDS = [
    { title: 'Round 1 · Hot cup in cold water', setup: 'A cup of hot water at 80 °C stands in a basin of water at 20 °C. It is left for a long time.',
      opts: ['The cup stays at 80 °C.', 'The two swap: the cup becomes 20 °C.', 'Both end at the same temperature, between 20 °C and 80 °C.'], ans: 2,
      result: '<b>Heat flowed from the hot cup to the cold water</b> until both were the same temperature. Then it stopped.', draw: cupRound },
    { title: 'Round 2 · Ice in juice', setup: 'An ice cube is put into a glass of juice.',
      opts: ['Cold flows from the ice into the juice.', 'Heat flows from the juice into the ice.', 'Heat flows from the ice into the juice.'], ans: 1,
      result: '<b>The juice is hotter, so heat flows from the juice into the ice.</b> The juice loses heat and gets colder. The ice gains heat and melts.', draw: iceRound },
    { title: 'Round 3 · A cold can', setup: 'A can of drink at 5 °C is taken out of the fridge. It is left in a room at 30 °C for a long time.',
      opts: ['It ends at 30 °C.', 'It stays at 5 °C.', 'It ends hotter than 30 °C.'], ans: 0,
      result: '<b>The can gained heat from the room</b> until it reached 30 °C. Then heat stopped flowing into it.', draw: canRound }
  ];
  var pr = 0, prPick = null, prDone = false, prHist = [], prEnd = false;
  function paintPredict() {
    var Rd = ROUNDS[pr];
    $('#prTitle').textContent = Rd.title; $('#prSetup').textContent = Rd.setup;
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
    runAnim(3000, function (p) { $('#prSvg').innerHTML = Rd.draw(p); }, function () { prEnd = true; paintPredict(); });
  }
  $('#prOpts').addEventListener('click', function (e) {
    if (e.target.id === 'prGo') { runPredict(); return; }
    var b = e.target.closest('[data-p]'); if (b && !prDone) { prPick = +b.getAttribute('data-p'); paintPredict(); }
  });
  $('#prResult').addEventListener('click', function (e) {
    if (e.target.id === 'prNext') { pr++; prPick = null; prDone = false; prEnd = false; paintPredict(); }
    if (e.target.id === 'prAgain') { pr = 0; prPick = null; prDone = false; prEnd = false; prHist = []; paintPredict(); }
  });
  leave.s4 = function () { if (prDone && !prEnd) { stopAnim(); prEnd = true; paintPredict(); } };
  paintPredict();
  qset('#qs4', ['q5', 'q6']);

  /* =================================================================
     Scene 5 · Expand, contract, change state
     ================================================================= */
  var THINGS = { ball: { name: 'Solid: ball', row: 'Metal ball (solid)', hot: 'It <b>gained heat and expanded</b>. Now it is too big to pass through the ring.', cold: 'It <b>lost heat and contracted</b>. It passes through easily.', start: 'The metal ball just passes through the ring.' },
    water: { name: 'Liquid: water', row: 'Water (liquid)', hot: 'The water <b>gained heat and expanded</b>. It rose up the straw.', cold: 'The water <b>lost heat and contracted</b>. It fell down the straw.', start: 'Coloured water fills a bottle and part of the straw.' },
    air: { name: 'Gas: air', row: 'Air (gas)', hot: 'The air <b>gained heat and expanded</b>. It filled up the balloon.', cold: 'The air <b>lost heat and contracted</b>. The balloon was pulled into the bottle a little.', start: 'A balloon is on an empty bottle. The bottle has air in it.' },
    rail: { name: 'Railway track', row: 'Railway track (solid)', hot: 'On a hot day the rails <b>gain heat and expand</b>. The gap gets smaller, so the rails do not bend.', cold: 'On a cool night the rails <b>lose heat and contract</b>. The gap gets bigger.', start: 'There is a small gap between two rails.' } };
  var xTab = 'size', xThing = 'ball', xState = 'start', xSeen = {};
  function basin(x, y, w, h, st) {
    var col = st === 'hot' ? '#FDBA74' : st === 'cold' ? '#BAE6FD' : null;
    if (!col) return '';
    var s = R(x + 3, y + 12, w - 6, h - 15, col, 4) + St('M' + x + ' ' + y + ' V' + (y + h) + ' H' + (x + w) + ' V' + y, '#475569', 3);
    if (st === 'cold') s += R(x + 14, y + 18, 18, 16, '#FFFFFF', 3, ' stroke="#38BDF8" stroke-width="2"') + R(x + w - 34, y + 22, 18, 16, '#FFFFFF', 3, ' stroke="#38BDF8" stroke-width="2"');
    return s;
  }
  function drawSize() {
    var s = grid(400, 250), st = xState;
    if (xThing === 'ball') {
      var r = st === 'hot' ? 40 : st === 'cold' ? 29 : 32;
      s += E(200, 130, 36, 9, 'none', ' stroke="#475569" stroke-width="7"') + St('M164 130 H86 M86 130 V232 M60 232 H116', '#475569', 6);
      if (st === 'hot') s += C(200, 130 - r + 6, r, '#F97316', ' stroke="#7C2D12" stroke-width="2"') + T(300, 80, 'stuck on top', 'hot');
      else s += C(200, 192, r, st === 'cold' ? '#60A5FA' : '#94A3B8', ' stroke="#334155" stroke-width="2"') + E(188, 180, 9, 6, '#FFFFFF', ' fill-opacity=".6"') + T(300, 196, 'passed through', 'cold') + St('M200 98 V142', '#94A3B8', 3, ' stroke-dasharray="5 5"');
      s += T(86, 116, 'ring', 'sm');
    } else if (xThing === 'water') {
      var top = st === 'hot' ? 40 : st === 'cold' ? 112 : 78;
      s += basin(110, 160, 180, 80, st) + Pa('M160 140 H184 V128 H216 V140 H240 V228 H160Z', '#F472B6', ' fill-opacity=".85" stroke="#475569" stroke-width="3"') +
        R(193, 16, 14, 114, '#FFFFFF', 3, ' stroke="#475569" stroke-width="2"') + R(195, top, 10, 132 - top, '#DB2777') +
        St('M213 78 h16', '#64748B', 2, ' stroke-dasharray="4 3"') + T(232, 83, 'start level', 'sm', 'start') + T(346, 214, st === 'hot' ? 'hot water' : st === 'cold' ? 'iced water' : '', st === 'hot' ? 'hot' : 'cold');
    } else if (xThing === 'air') {
      s += basin(110, 160, 180, 80, st) + Pa('M176 112 H224 V132 Q250 144 250 164 V228 H150 V164 Q150 144 176 132Z', '#E0F2FE', ' fill-opacity=".55" stroke="#475569" stroke-width="3"');
      if (st === 'hot') s += E(200, 60, 46, 54, '#F43F5E') + E(182, 38, 10, 15, '#FFFFFF', ' fill-opacity=".45"') + R(176, 108, 48, 10, '#E11D48', 3);
      else if (st === 'cold') s += Pa('M180 112 C178 132 184 156 200 156 C216 156 222 132 220 112Z', '#F43F5E') + R(176, 108, 48, 8, '#E11D48', 3);
      else s += Pa('M176 112 C170 96 176 84 192 80 C214 76 240 88 252 108 C258 122 246 128 240 118 C236 106 228 102 224 112Z', '#F43F5E');
      s += T(200, 198, 'air', '') + T(346, 214, st === 'hot' ? 'hot water' : st === 'cold' ? 'iced water' : '', st === 'hot' ? 'hot' : 'cold');
    } else {
      var g = st === 'hot' ? 6 : st === 'cold' ? 36 : 22, i;
      s += R(0, 168, 400, 40, '#D6A35C');
      for (i = 0; i < 9; i++) s += R(14 + i * 45, 146, 16, 62, '#92400E', 2);
      s += R(12, 132, 188 - g / 2, 22, '#64748B', 3) + R(200 + g / 2, 132, 188 - g / 2, 22, '#64748B', 3) + St('M200 96 V124', '#0F172A', 3) + Pa('M194 118 L200 130 L206 118Z', '#0F172A') + T(200, 86, g < 10 ? 'small gap' : g > 30 ? 'big gap' : 'gap', 'big');
      if (st === 'hot') s += C(340, 52, 22, '#FACC15') + T(340, 96, 'hot day', 'hot');
      if (st === 'cold') s += C(340, 52, 22, '#CBD5E1') + C(350, 44, 18, '#F8FAFC') + T(340, 96, 'cool night', 'cold');
    }
    $('#xSvg').innerHTML = s;
  }
  function paintSize() {
    chips('#xThings', Object.keys(THINGS).map(function (k) { return [k, (xSeen[k + 'hot'] && xSeen[k + 'cold'] ? '✓ ' : '') + THINGS[k].name]; }), xThing, 'th');
    press('#xSize [data-x]', 'data-x', xState);
    drawSize();
    $('#xMsg').innerHTML = THINGS[xThing][xState];
    var rows = Object.keys(THINGS).filter(function (k) { return xSeen[k + 'hot'] || xSeen[k + 'cold']; }).map(function (k) {
      return [THINGS[k].row, xSeen[k + 'hot'] ? 'expands' : '?', xSeen[k + 'cold'] ? 'contracts' : '?'];
    });
    $('#xLog').innerHTML = '<h4 class="mini">My results</h4>' + table(['Thing', 'Heated', 'Cooled'], rows);
  }
  /* state: 0 ice, 1 water, 2 gas */
  var st = 1 - 1, stSeen = {}, stText = 'A block of ice is in the pot. Heat it.';
  var STNAME = ['solid (ice)', 'liquid (water)', 'gas (water vapour)'];
  function drawState() {
    var s = grid(400, 250);
    s += Pa('M112 96 H288 V180 q0 14 -14 14 H126 q-14 0 -14 -14Z', '#E2E8F0', ' stroke="#475569" stroke-width="4"') + R(84, 106, 28, 10, '#64748B', 4) + R(288, 106, 28, 10, '#64748B', 4) + R(96, 196, 208, 14, '#64748B', 4);
    if (st === 0) s += R(150, 122, 46, 44, '#E0F2FE', 8, ' stroke="#38BDF8" stroke-width="3"') + R(204, 134, 44, 42, '#E0F2FE', 8, ' stroke="#38BDF8" stroke-width="3"') + St('M160 132 h14 M214 144 h14', '#FFFFFF', 4);
    else if (st === 1) s += R(116, 140, 168, 50, '#7DD3FC', 6) + St('M116 142 q21 -8 42 0 t42 0 t42 0 t42 0', '#38BDF8', 3);
    else s += R(116, 178, 168, 12, '#7DD3FC', 4) + C(150, 156, 7, '#BAE6FD') + C(198, 142, 9, '#BAE6FD') + C(240, 160, 6, '#BAE6FD') +
      St('M150 90 q-14 -16 0 -32 t0 -30 M200 86 q-14 -16 0 -32 t0 -30 M250 90 q-14 -16 0 -32 t0 -30', '#94A3B8', 5);
    s += T(200, 236, STNAME[st], 'big');
    $('#stSvg').innerHTML = s;
  }
  function paintState() {
    drawState();
    $('#stHot').disabled = st === 2; $('#stCold').disabled = st === 0;
    $('#stMsg').innerHTML = stText;
    tasks('#stTasks', [['Ice melts', stSeen.melt], ['Water boils', stSeen.boil], ['Gas turns back into water', stSeen.back], ['Water freezes', stSeen.freeze]]);
  }
  function paintX() {
    tabs('#xTabs', [['size', 'Expand and contract', ['ball', 'water', 'air', 'rail'].every(function (k) { return xSeen[k + 'hot'] && xSeen[k + 'cold']; })], ['state', 'Change of state', stSeen.melt && stSeen.boil && stSeen.back && stSeen.freeze]], xTab);
    $('#xSize').hidden = xTab !== 'size'; $('#xState').hidden = xTab !== 'state';
  }
  $('#xTabs').addEventListener('click', function (e) { var b = e.target.closest('[data-tab]'); if (b) { xTab = b.getAttribute('data-tab'); paintX(); } });
  $('#xThings').addEventListener('click', function (e) { var b = e.target.closest('[data-th]'); if (b) { xThing = b.getAttribute('data-th'); xState = 'start'; paintSize(); } });
  $('#xSize').addEventListener('click', function (e) { var b = e.target.closest('[data-x]'); if (b) { xState = b.getAttribute('data-x'); if (xState !== 'start') xSeen[xThing + xState] = 1; paintSize(); paintX(); } });
  $('#stHot').addEventListener('click', function () {
    if (st === 0) { st = 1; stSeen.melt = 1; stText = 'The ice <b>gained heat and melted</b> into water. Butter does this in a hot pan.'; }
    else if (st === 1) { st = 2; stSeen.boil = 1; stText = 'The water <b>gained heat and boiled</b>. It became a gas.'; }
    paintState(); paintX();
  });
  $('#stCold').addEventListener('click', function () {
    if (st === 2) { st = 1; stSeen.back = 1; stText = 'The gas <b>lost heat</b> and turned <b>back into water</b>. Drops form under a pot lid.'; }
    else if (st === 1) { st = 0; stSeen.freeze = 1; stText = 'The water <b>lost heat and froze</b> into ice. This happens in a freezer.'; }
    paintState(); paintX();
  });
  paintSize(); paintState(); paintX();
  qset('#qs5', ['q7', 'q8', 'q9']);

  /* =================================================================
     Scene 6 · Conductor test bench
     ================================================================= */
  var COND = { metal: { name: 'metal spoon', col: '#94A3B8', good: true }, plastic: { name: 'plastic spoon', col: '#22C55E' }, wood: { name: 'wooden spoon', col: '#C2691B' }, rubber: { name: 'rubber spoon', col: '#475569' }, air: { name: 'layer of air' } };
  var cd = 'metal', cdP = 0, cdSeen = {};
  function drawCond() {
    var s = grid(400, 250), c = COND[cd], e = ease(cdP);
    if (cd === 'air') {
      [[110, false, 'one wall'], [290, true, 'air layer']].forEach(function (k) {
        var x = k[0], t = Math.round(lerp(80, k[1] ? 62 : 44, e));
        if (k[1]) s += beaker(x - 50, 70, 100, 128, 112, '#F1F5F9');
        s += beaker(x - 34, 78, 68, 112, 80, '#FDBA74') + stick(x, 50, 112, t / 100) + T(x, 26, t + ' °C', 'hot') + T(x, 222, k[2], 'big');
      });
      s += T(200, 244, cdP ? 'after 20 minutes (both started at 80 °C)' : 'both start at 80 °C', 'sm');
    } else {
      var reach = c.good ? e : e * .22, tipY = 34, baseY = 180, hy = baseY - (baseY - tipY) * reach;
      s += beaker(130, 124, 140, 108, 78, '#FDBA74') + T(300, 196, 'hot water', 'hot', 'start');
      s += '<g transform="rotate(12 200 180)">' + R(192, tipY, 16, 160, c.col, 7) + E(200, 200, 18, 24, c.col) + R(194, hy, 12, baseY - hy, '#EF4444', 5, ' fill-opacity=".75"') + '</g>';
      var fell = c.good && cdP > .85, bx = 244, by = 52;
      if (fell) s += C(318, 222, 9, '#7C3AED') + St('M306 232 h26', '#FACC15', 7) + T(318, 160, 'bead fell', 'big');
      else s += C(bx - 6, by, 10, '#FACC15') + C(bx + 8, by - 3, 9, '#7C3AED');
      s += T(70, 40, cap(c.name), 'big') + T(70, 62, cdP ? 'after 3 minutes' : 'wax holds a bead', 'sm');
    }
    $('#cdSvg').innerHTML = s;
  }
  function paintCond(done) {
    chips('#cdBtns', Object.keys(COND).map(function (k) { return [k, (cdSeen[k] ? '✓ ' : '') + cap(COND[k].name)]; }), cd, 'cd');
    var rows = Object.keys(COND).filter(function (k) { return cdSeen[k]; }).map(function (k) {
      return [cap(COND[k].name), k === 'air' ? 'water stayed warmer' : COND[k].good ? 'bead fell' : 'bead still stuck', COND[k].good ? 'good' : 'poor'];
    });
    $('#cdLog').innerHTML = '<h4 class="mini">My results</h4>' + table(['Tested', 'What happened', 'Conductor of heat'], rows);
    if (done) $('#cdMsg').innerHTML = cd === 'air' ? 'The cup with a layer of air stayed warmer. Heat passed through the <b>air</b> slowly: a <b>poor</b> conductor.' : COND[cd].good ? 'Heat passed up the metal spoon and melted the wax. Metal is a <b>good</b> conductor of heat.' : 'The wax is still solid. Heat passes through the ' + cd.replace('wood', 'wooden') + ' spoon slowly: a <b>poor</b> conductor.';
    else $('#cdMsg').textContent = '';
  }
  function cdEnd() { cdP = 1; cdSeen[cd] = 1; drawCond(); paintCond(true); }
  $('#cdBtns').addEventListener('click', function (e) { var b = e.target.closest('[data-cd]'); if (!b) return; stopAnim(); cd = b.getAttribute('data-cd'); cdP = 0; paintCond(); runAnim(2600, function (p) { cdP = p; drawCond(); }, cdEnd); });
  var tc = null;
  function drawTouch() {
    var s = grid(400, 180), col = tc === 'wood' ? '#C2691B' : tc === 'metal' ? '#94A3B8' : null;
    [[110, '#94A3B8', 'metal', 'metal spoon'], [290, '#C2691B', 'wood', 'wooden spoon']].forEach(function (k) {
      var x = k[0];
      s += R(x - 70, 128, 120, 14, k[1], 7) + E(x + 62, 135, 26, 17, k[1]) + T(x, 170, k[3] + ': 25 °C', '');
      if (tc === k[2]) {
        s += R(x - 40, 54, 62, 44, '#F2C4A0', 18) + R(x - 4, 80, 18, 50, '#F2C4A0', 9) + T(x - 9, 42, 'hand: warm', 'hot');
        var w = k[2] === 'metal' ? 9 : 3;
        s += harrow(x + 30, 82, x + 30, 116, w) + (k[2] === 'metal' ? harrow(x - 52, 82, x - 52, 116, w) : '') + T(x + 64, 100, k[2] === 'metal' ? 'fast' : 'slow', 'hot');
      }
    });
    $('#tcSvg').innerHTML = s;
    press('[data-tc]', 'data-tc', tc);
  }
  $$('[data-tc]').forEach(function (b) { b.addEventListener('click', function () {
    tc = b.getAttribute('data-tc'); drawTouch();
    $('#tcMsg').innerHTML = tc === 'metal' ? 'Metal is a <b>good</b> conductor. It takes heat from your hand <b>fast</b>, so it feels <b>colder</b>, even though both spoons are at 25 °C.' : 'Wood is a <b>poor</b> conductor. It takes heat from your hand <b>slowly</b>, so it does not feel so cold.';
  }); });
  leave.s6 = function () { if (raf) { stopAnim(); cdEnd(); } };
  drawCond(); paintCond(); drawTouch();
  qset('#qs6', ['q10', 'q11']);

  /* =================================================================
     Scene 7 · Mystery graphs
     ================================================================= */
  var STORY = { hot: 'Hot water left in the room', cold: 'Iced water left in the room', same: 'Water at 30 °C left in the room', fridge: 'Water at 30 °C put in the fridge' };
  var CASES = [
    { id: 'A', ans: 'cold', pts: [5, 14, 22, 30, 30], why: 'It starts cold and rises to 30 °C: the water gained heat from the room.' },
    { id: 'B', ans: 'fridge', pts: [30, 18, 11, 7, 5], why: 'It starts at 30 °C and falls: the water lost heat in the fridge.' },
    { id: 'C', ans: 'hot', pts: [80, 52, 38, 30, 30], why: 'It starts hot and falls to 30 °C: the water lost heat to the room.' },
    { id: 'D', ans: 'same', pts: [30, 30, 30, 30, 30], why: 'The water and the room are both at 30 °C, so the temperature stays the same.' }
  ];
  var mys = 'A', mysOpen = {}, mysWrong = {}, mysSolved = {};
  CASES.forEach(function (c) { mysWrong[c.id] = []; });
  function K() { return CASES.filter(function (c) { return c.id === mys; })[0]; }
  function graph(c, k) { return plot(c.pts.slice(0, k).map(function (v, i) { return [i * 10, v]; }), 40, 80, '#2563EB'); }
  function paintMys() {
    var c = K(), open = !!mysOpen[c.id], solved = mysSolved[c.id];
    $('#mysCases').innerHTML = CASES.map(function (x) { return '<button type="button" class="spec-btn' + (x.id === mys ? ' cur' : '') + '" data-case="' + x.id + '" aria-pressed="' + (x.id === mys) + '"><span class="spec-id">' + x.id + '</span><span class="spec-look">' + (mysSolved[x.id] ? '✓ solved' : 'graph') + '</span>' + (mysSolved[x.id] ? '<span class="stamp">' + '★'.repeat(mysSolved[x.id]) + '</span>' : '') + '</button>'; }).join('');
    $('#mysSvg').innerHTML = frame(40, 80, 20) + T(372, 18, 'CASE ' + c.id, 'sm', 'end') + graph(c, open ? 5 : 1);
    $('#mysClues').innerHTML = '<li class="clue"><span class="ev-badge">1</span><span>At the start: <b>' + c.pts[0] + ' °C</b>.</span></li>' + (open ? '<li class="clue' + (solved ? '' : ' fresh') + '"><span class="ev-badge">2</span><span>After 40 min: <b>' + c.pts[4] + ' °C</b>.</span></li>' : '<li class="clue locked"><span class="ev-badge">2</span><span class="muted">Run the datalogger to see.</span></li>');
    $('#mysNext').disabled = open; $('#mysNext').textContent = open ? 'Graph recorded' : 'Run the datalogger ▶';
    $('#mysCands').innerHTML = Object.keys(STORY).map(function (m) { var w = mysWrong[c.id].indexOf(m) >= 0, r = solved && m === c.ans; return '<button type="button" class="mat-btn big' + (w ? ' tried' : '') + (r ? ' right' : '') + '" data-cand="' + m + '"' + (w || solved ? ' disabled' : '') + '><span>' + (w ? '✗ ' : r ? '✓ ' : '') + STORY[m] + '</span></button>'; }).join('');
    var k = Object.keys(mysSolved);
    $('#mysScore').innerHTML = '<span class="score-pill">Cases solved: ' + k.length + ' / 4 · ★ ' + k.reduce(function (a, x) { return a + mysSolved[x]; }, 0) + '</span>';
  }
  $('#mysCases').addEventListener('click', function (e) { var b = e.target.closest('[data-case]'); if (b) { mys = b.getAttribute('data-case'); $('#mysMsg').innerHTML = ''; paintMys(); } });
  $('#mysNext').addEventListener('click', function () { mysOpen[mys] = 1; $('#mysMsg').innerHTML = ''; paintMys(); });
  $('#mysCands').addEventListener('click', function (e) {
    var b = e.target.closest('[data-cand]'); if (!b) return;
    var c = K(), m = b.getAttribute('data-cand');
    if (!mysOpen[c.id]) { $('#mysMsg').innerHTML = '<p class="fbline"><b>One reading is not enough.</b> Run the datalogger first.</p>'; return; }
    if (m === c.ans) { mysSolved[c.id] = Math.max(1, 3 - mysWrong[c.id].length); $('#mysMsg').innerHTML = '<p class="fbline ok">✓ <b>Case ' + c.id + ' solved.</b> ' + c.why + '</p>'; }
    else { mysWrong[c.id].push(m); $('#mysMsg').innerHTML = '<p class="fbline no">✗ <b>Not that cup.</b> Check where the line starts, and whether it goes up, down or stays flat.</p>'; }
    paintMys();
  });
  paintMys();
  qset('#qs7', ['q12']);

  /* =================================================================
     Finale · Heat sprint
     ================================================================= */
  var DECKS = {
    l1: { name: 'Level 1 · source of heat?', groups: ['Source of heat', 'Not a source'], cards: [
      ['the Sun', 'in the day', 0, 'sun'], ['a candle', 'lit', 0, 'candle'], ['a stove', 'flame on', 0, 'stove'], ['an iron', 'switched on', 0, 'iron'], ['your hands', 'rubbing together', 0, 'hands'], ['a toaster', 'switched on', 0, 'toaster'],
      ['ice cubes', 'from the freezer', 1, 'ice'], ['a toaster', 'switched off', 1, 'toasterOff'], ['a metal spoon', 'on the table', 1, 'spoon'], ['a woollen scarf', 'in a drawer', 1, 'scarf'], ['a cup of water', 'from the tap', 1, 'cup']] },
    l2: { name: 'Level 2 · good or poor conductor?', groups: ['Good conductor', 'Poor conductor'], cards: [
      ['metal spoon', 'made of metal', 0, 'spoon'], ['cooking pot', 'made of metal', 0, 'pot'], ['wire', 'made of metal', 0, 'wire'], ['metal bridge', 'made of metal', 0, 'bridge'],
      ['wooden chair', 'made of wood', 1, 'chair'], ['plastic bottle', 'made of plastic', 1, 'bottle'], ['rubber boots', 'made of rubber', 1, 'boots'], ['layer of air', 'inside a double wall', 1, 'airlayer']] },
    l3: { name: 'Level 3 · gain or lose heat?', groups: ['Gains heat', 'Loses heat'], cards: [
      ['ice cream', 'melting', 0, 'icecream'], ['chocolate', 'turning runny', 0, 'chocolate'], ['a pot of water', 'starting to boil', 0, 'pot'], ['air in a balloon', 'expanding', 0, 'balloon'],
      ['hot soup', 'cooling down', 1, 'soup'], ['water', 'freezing', 1, 'freezer'], ['a metal bridge', 'contracting', 1, 'bridge'], ['a warm bottle', 'put in the freezer', 1, 'bottle']] }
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


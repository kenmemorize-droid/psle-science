/* P4 Matter: first look. Seven teaching scenes, then a matter-sprint finale.
   1 Matter or not · 2 Air has mass · 3 Air takes up space · 4 Shape and volume · 5 Mass · 6 Big or heavy · 7 Volume
   Only content named in the P4 Matter learning outcomes. Activity state is in memory; scored answers go through PSLE.Q. */
(function () {
  'use strict';
  var P = window.PSLE, $ = P.$, $$ = P.$$, esc = P.esc;
  var PAGE = 'P4-matter-first-look';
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
  var ART = {
    stone: Pa('M24 66 L36 34 L62 22 L90 36 L100 62 L80 76 L42 76Z', '#94A3B8') + St('M40 42 L62 32 M70 62 L88 56', '#CBD5E1', 4),
    water: Pa('M36 14 H84 L78 80 H42Z', '#E0F2FE', ' stroke="#64748B" stroke-width="2.5"') + Pa('M39 40 H81 L77 77 H43Z', '#38BDF8'),
    balloon: E(60, 38, 28, 33, '#F472B6') + E(50, 26, 6, 9, '#FFFFFF', ' fill-opacity=".6"') + Pa('M55 70 H65 L60 78Z', '#DB2777') + St('M60 78 q-8 5 0 10', '#64748B', 2),
    block: Pa('M30 36 L48 22 H98 L80 36Z', '#E2A76A') + R(30, 36, 50, 40, '#C2691B') + Pa('M80 36 L98 22 V62 L80 76Z', '#9A4F12'),
    milk: R(44, 30, 32, 52, '#F8FAFC', 3, ' stroke="#64748B" stroke-width="2.5"') + Pa('M44 30 L52 14 H68 L76 30Z', '#2563EB') + R(48, 46, 24, 18, '#BFDBFE', 2),
    light: C(60, 45, 17, '#FDE047') + St('M60 8 v12 M60 70 v12 M23 45 h12 M85 45 h12 M34 19 l9 9 M77 62 l9 9 M86 19 l-9 9 M43 62 l-9 9', '#F59E0B', 5),
    sound: Pa('M42 58 C42 22 78 22 78 58 L86 66 H34Z', '#FBBF24') + C(60, 73, 6, '#B45309') + St('M22 30 q-9 14 0 28 M98 30 q9 14 0 28 M10 22 q-14 22 0 44 M110 22 q14 22 0 44', '#64748B', 3),
    shadow: C(48, 24, 10, '#F2C4A0') + R(40, 34, 17, 26, '#0D9488', 5) + St('M44 60 v16 M53 60 v16', '#334155', 5) + Pa('M46 76 L112 62 L104 78 L56 82Z', '#334155', ' fill-opacity=".55"'),
    apple: C(52, 52, 24, '#DC2626') + C(68, 52, 24, '#DC2626') + St('M60 32 q0 -12 8 -18', '#78350F', 4) + E(76, 20, 11, 6, '#16A34A'),
    book: R(28, 22, 64, 52, '#2563EB', 4) + R(36, 22, 5, 52, '#1D4ED8') + R(48, 34, 34, 10, '#E2E8F0', 2),
    rice: Pa('M38 22 H82 L94 80 H26Z', '#FEF3C7', ' stroke="#B45309" stroke-width="2.5"') + St('M42 22 q18 10 36 0', '#B45309', 3) + T(60, 58, 'RICE', 'vt b'),
    clip: St('M32 36 H82 a12 12 0 0 1 0 26 H40 a9 9 0 0 1 0 -18 H76', '#64748B', 6),
    ball: C(60, 45, 38, '#FFFFFF', ' stroke="#64748B" stroke-width="2"') + Pa('M60 7 C38 25 38 65 60 83 C82 65 82 25 60 7Z', '#F97316') + C(60, 45, 6, '#2563EB'),
    sponge: R(14, 16, 92, 62, '#FDE047', 14) + C(34, 34, 6, '#EAB308') + C(62, 52, 8, '#EAB308') + C(88, 32, 5, '#EAB308') + C(40, 62, 4, '#EAB308'),
    iron: C(60, 60, 18, '#475569') + E(54, 53, 6, 4, '#CBD5E1'),
    pebble: Pa('M42 74 L48 56 L64 50 L78 60 L80 72 L62 80Z', '#78716C'),
    boxa: R(30, 26, 60, 52, '#D6A266', 3) + St('M30 42 H90 M60 26 V42', '#92602C', 3) + T(60, 66, 'A', 'vt b'),
    boxb: R(30, 26, 60, 52, '#D6A266', 3) + St('M30 42 H90 M60 26 V42', '#92602C', 3) + T(60, 66, 'B', 'vt b'),
    bal: R(26, 52, 68, 28, '#64748B', 6) + R(34, 46, 52, 8, '#94A3B8', 2) + R(44, 60, 32, 12, '#CCFBF1', 2),
    cyl: R(46, 10, 28, 70, '#E0F2FE', 3, ' stroke="#64748B" stroke-width="2.5"') + R(48, 42, 24, 36, '#38BDF8') + St('M62 22 h10 M66 32 h6 M62 42 h10 M66 52 h6 M62 62 h10', '#334155', 2) + R(36, 80, 48, 6, '#64748B', 2)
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
     Scene 1 · Matter scanner
     ================================================================= */
  var TH = [
    ['stone', 'a stone', 1], ['light', 'light from a lamp', 0], ['balloon', 'air in a balloon', 1], ['sound', 'sound of a bell', 0],
    ['water', 'water', 1], ['shadow', 'a shadow', 0], ['block', 'a wooden block', 1], ['milk', 'milk', 1]
  ];
  var scanCur = null, scanned = {}, scanGuess = {};
  function thing(id) { return TH.filter(function (t) { return t[0] === id; })[0]; }
  function paintScan() {
    $('#scanTiles').innerHTML = TH.map(function (t) {
      var d = scanned[t[0]];
      return '<button type="button" class="tile' + (d ? (t[2] ? ' ok' : ' no') : '') + (scanCur === t[0] ? ' cur' : '') + '" data-o="' + t[0] + '">' + art(t[0]) + '<span>' + cap(t[1]) + '</span><span class="st">' + (d ? (t[2] ? '● matter' : '○ not matter') : '') + '</span></button>';
    }).join('');
    var t = scanCur && thing(scanCur), done = t && scanned[t[0]];
    function lamp(y, label, on) {
      var f = on == null ? '#CBD5E1' : on ? '#16A34A' : '#E11D48';
      return C(290, y, 20, f) + T(290, y + 7, on == null ? '?' : on ? '✓' : '✗', 'pl') + T(322, y + 5, label, 'vt b', 'start');
    }
    $('#scanSvg').innerHTML = grid(480, 200) + R(40, 24, 160, 152, '#FFFFFF', 14, ' stroke="#94A3B8" stroke-width="2"') +
      (t ? G(60, 50, 1, ART[t[0]]) + T(120, 162, cap(t[1]), 'vt') : T(120, 105, 'Tap a thing', 'vt')) +
      lamp(70, 'Has mass?', done ? !!t[2] : null) + lamp(130, 'Takes up space?', done ? !!t[2] : null);
    $('#scanYes').disabled = $('#scanNo').disabled = !t || !!done;
    $('#scanCount').textContent = Object.keys(scanned).length + ' of ' + TH.length + ' scanned';
  }
  $('#scanTiles').addEventListener('click', function (e) {
    var b = e.target.closest('[data-o]'); if (!b) return;
    scanCur = b.getAttribute('data-o'); paintScan();
    $('#scanMsg').textContent = scanned[scanCur] ? 'Already scanned. Try another.' : 'Is it matter? Make your guess.';
  });
  function scanAnswer(yes) {
    var t = thing(scanCur); if (!t || scanned[t[0]]) return;
    scanned[t[0]] = 1; scanGuess[t[0]] = yes === !!t[2]; paintScan();
    var right = Object.keys(scanGuess).filter(function (k) { return scanGuess[k]; }).length;
    $('#scanMsg').innerHTML = (scanGuess[t[0]] ? '✓ Good guess. ' : '✗ Not quite. ') + cap(t[1]) + (t[2] ? ' has mass and takes up space: <b>matter</b>.' : ' has no mass and takes up no space: <b>not matter</b>.') +
      (Object.keys(scanned).length === TH.length ? ' <b>All scanned: ' + right + ' of ' + TH.length + ' guesses right.</b>' : '');
  }
  $('#scanYes').addEventListener('click', function () { scanAnswer(true); });
  $('#scanNo').addEventListener('click', function () { scanAnswer(false); });
  paintScan();
  qset('#qs1', ['q1', 'q2']);

  /* =================================================================
     Scene 2 · Balloon balance
     ================================================================= */
  var beam = { g: null, done: false, busy: false };
  function drawBeam(p) {
    var ang = -11 * ease(seg(p, .45, 1)), out = ease(seg(p, 0, .6)), rad = ang * Math.PI / 180;
    var lx = 240 - 170 * Math.cos(rad), ly = 60 - 170 * Math.sin(rad), rx = 240 + 170 * Math.cos(rad), ry = 60 + 170 * Math.sin(rad);
    var k = 1 - .62 * out;
    var s = grid(480, 250) + St('M240 8 V60', '#64748B', 3) + R(205, 0, 70, 9, '#475569', 2);
    s += St('M' + n(lx) + ' ' + n(ly) + ' L' + n(rx) + ' ' + n(ry), '#92602C', 8) + C(240, 60, 7, '#334155');
    function balloon(x, y, sc, col, lab) {
      return St('M' + n(x) + ' ' + n(y) + ' v50', '#64748B', 2) + Pa('M' + n(x - 6) + ' ' + n(y + 58) + ' h12 l-6 -9Z', col) + E(x, y + 58 + 40 * sc, 32 * sc, 40 * sc, col) + T(x, y + 154, lab, 'vt b');
    }
    s += balloon(lx, ly, 1, '#0D9488', 'A') + balloon(rx, ry, k, '#F472B6', 'B');
    if (p > 0 && p < .7) s += St('M' + n(rx + 20) + ' ' + n(ry + 60) + ' q14 -4 24 2 M' + n(rx + 20) + ' ' + n(ry + 74) + ' q16 0 28 8', '#94A3B8', 2.5);
    $('#beamSvg').innerHTML = s;
  }
  $('#beamPick').addEventListener('click', function (e) { var b = e.target.closest('[data-g]'); if (b && !beam.done && !beam.busy) { beam.g = b.getAttribute('data-g'); press('#beamPick [data-g]', 'data-g', beam.g); $('#beamMsg').textContent = 'Now let the air out.'; } });
  function beamEnd() {
    beam.busy = false; beam.done = true; drawBeam(1);
    $('#beamMsg').innerHTML = (beam.g === 'up' ? '✓ You guessed it. ' : '✗ Not what happened. ') + '<b>End B went up</b> and end A went down. A still has all its air, so A has <b>more mass</b> than B now. That shows air has mass.';
  }
  $('#beamGo').addEventListener('click', function () {
    if (beam.busy || beam.done) return;
    if (!beam.g) { $('#beamMsg').textContent = 'Make a guess first.'; return; }
    beam.busy = true; runAnim(2200, drawBeam, beamEnd);
  });
  $('#beamReset').addEventListener('click', function () { stopAnim(); beam = { g: null, done: false, busy: false }; press('#beamPick [data-g]', 'data-g', ''); drawBeam(0); $('#beamMsg').textContent = ''; });
  leave.s2 = function () { if (beam.busy) beamEnd(); };
  drawBeam(0);
  qset('#qs2', ['q3', 'q4']);

  /* =================================================================
     Scene 3 · Upside-down cup
     ================================================================= */
  var cup = { down: 0, tilt: 0, state: 'up' };
  function drawCup() {
    var y = lerp(14, 122, cup.down), tilt = cup.tilt, water = 110;
    var s = grid(480, 270) + R(70, water, 340, 150, '#BAE6FD') + St('M70 70 V260 H410 V70', '#64748B', 4) + St('M70 ' + water + ' H410', '#0284C7', 2.5);
    var top = y, bot = y + 120, inner = '';
    /* inside of the cup: air, plus water that has got in */
    if (bot > water) inner += R(198, Math.max(water, top + 4), 84, bot - Math.max(water, top + 4), '#FFFFFF');
    if (tilt > 0) { var h = 112 * tilt; inner += R(198, bot - h, 84, h, '#7DD3FC'); }
    var paper = Pa('M214 ' + n(top + 8) + ' l12 -3 l10 8 l14 -7 l16 9 l-8 14 l-18 -4 l-14 6 l-14 -9Z', tilt > .85 ? '#64748B' : '#FEF9C3', ' stroke="#A16207" stroke-width="1.5"');
    var body = inner + paper + St('M196 ' + n(bot) + ' V' + n(top) + ' H284 V' + n(bot), '#334155', 4) + (tilt < .85 && cup.down > .9 ? T(240, top + 70, 'air', 'vt b') : '');
    s += '<g transform="rotate(' + n(22 * tilt) + ' 240 ' + n(y + 60) + ')">' + body + '</g>';
    if (tilt > 0 && tilt < 1) for (var i = 0; i < 6; i++) { var by = lerp(y + 110, water + 4, (tilt * 3 + i / 6) % 1); s += C(176 - (i % 3) * 9, by, 5 + i % 3, '#FFFFFF', ' stroke="#0284C7" stroke-width="1.5"'); }
    s += T(440, 30, tilt > .85 ? 'paper: wet' : 'paper: dry', 'vt b', 'end');
    $('#cupSvg').innerHTML = s;
  }
  function cupBtns() { $('#cupDown').disabled = cup.state !== 'up'; $('#cupTilt').disabled = cup.state !== 'down'; }
  function cupDownEnd() { cup.down = 1; cup.state = 'down'; drawCup(); cupBtns(); $('#cupMsg').innerHTML = 'The paper is still <b>dry</b>. Air fills the cup, so the water cannot go in. <span class="instr">Now tilt the cup.</span>'; }
  function cupTiltEnd() { cup.tilt = 1; cup.state = 'tilted'; drawCup(); cupBtns(); $('#cupMsg').innerHTML = '<b>Bubbles!</b> Air got out, so water took its space and the paper is <b>wet</b>.'; }
  $('#cupDown').addEventListener('click', function () { if (cup.state !== 'up') return; cup.state = 'moving'; cupBtns(); runAnim(1500, function (p) { cup.down = ease(p); drawCup(); }, cupDownEnd); });
  $('#cupTilt').addEventListener('click', function () { if (cup.state !== 'down') return; cup.state = 'tilting'; cupBtns(); runAnim(2400, function (p) { cup.tilt = p; drawCup(); }, cupTiltEnd); });
  function cupReset() { stopAnim(); cup = { down: 0, tilt: 0, state: 'up' }; drawCup(); cupBtns(); $('#cupMsg').textContent = ''; }
  $('#cupReset').addEventListener('click', cupReset);
  leave.s3 = function () { if (cup.state === 'moving') cupDownEnd(); else if (cup.state === 'tilting') cupTiltEnd(); };
  cupReset();
  qset('#qs3', ['q5']);

  /* =================================================================
     Scene 4 · Pour lab
     ================================================================= */
  var CONT = { tall: { x: 230, y: 40, w: 80, h: 180, name: 'tall jar' }, wide: { x: 140, y: 160, w: 260, h: 60, name: 'wide dish' }, box: { x: 120, y: 90, w: 300, h: 130, name: 'big box' } };
  var pour = { s: 'block', c: 'tall', seen: {} };
  function drawPour() {
    var K = CONT[pour.c], bottom = K.y + K.h, s = grid(540, 240), msg, i;
    if (pour.s === 'water') {
      var wh = 8800 / K.w;
      s += R(K.x, bottom - wh, K.w, wh, '#7DD3FC') + T(K.x + K.w + 12, bottom - wh / 2 + 5, '200 mL', 'vt b', 'start');
      msg = 'The water takes the shape of the ' + K.name + '. It is still <b>200 mL</b>.';
    } else if (pour.s === 'gas') {
      s += R(K.x, K.y, K.w, K.h, '#FBCFE8');
      for (i = 1; i < 4; i++) { var gy = K.y + K.h * i / 4, q = K.w / 6; s += St('M' + (K.x + 14) + ' ' + gy + ' q' + q / 2 + ' -9 ' + q + ' 0 t' + q + ' 0 t' + q + ' 0 t' + q + ' 0 t' + q + ' 0', '#F472B6', 3); }
      msg = 'The gas spreads to fill the <b>whole ' + K.name + '</b>. Its shape and its volume both changed.';
    } else {
      s += R(240, bottom - 46, 60, 46, '#C2691B', 3) + St('M250 ' + (bottom - 30) + ' h36 M248 ' + (bottom - 16) + ' h28', '#E29A54', 3);
      msg = 'The block keeps <b>its own shape and volume</b> in the ' + K.name + '.';
    }
    s += St('M' + K.x + ' ' + K.y + ' V' + bottom + ' H' + (K.x + K.w) + ' V' + K.y, '#334155', 3.5) + St('M' + (K.x - 6) + ' ' + (K.y - 2) + ' H' + (K.x + K.w + 6), '#334155', 6) + T(K.x + K.w / 2, K.y - 12, 'lid', 'vt');
    $('#pourSvg').innerHTML = s;
    pour.seen[pour.s + pour.c] = 1;
    var cnt = Object.keys(pour.seen).filter(function (k) { return k.indexOf(pour.s) === 0; }).length;
    $('#pourMsg').innerHTML = msg + ' <span class="muted small">(' + cnt + ' of 3 containers tried)</span>';
  }
  $('#s4').addEventListener('click', function (e) {
    var s = e.target.closest('[data-s]'), c = e.target.closest('[data-c]');
    if (s) { pour.s = s.getAttribute('data-s'); press('[data-s]', 'data-s', pour.s); drawPour(); }
    if (c) { pour.c = c.getAttribute('data-c'); press('[data-c]', 'data-c', pour.c); drawPour(); }
  });
  drawPour();
  qset('#qs4', ['q6', 'q7']);

  /* =================================================================
     Scene 5 · Electronic balance
     ================================================================= */
  var WT = [['clip', 'paper clip', '1 g'], ['apple', 'apple', '150 g'], ['book', 'book', '400 g'], ['stone', 'stone', '900 g'], ['rice', 'bag of rice', '2 kg']];
  var bal = { on: null, done: {}, ans: false };
  function balance(cx, reading, thingId, label) {
    var s = R(cx - 70, 138, 140, 12, '#94A3B8', 3) + R(cx - 90, 150, 180, 46, '#64748B', 8) + R(cx - 40, 160, 80, 26, '#CCFBF1', 4) + T(cx, 179, reading, 'vt b');
    if (thingId) s = G(cx - 60, 138 - 80, 1, ART[thingId]) + s;
    return s + (label ? T(cx, 214, label, 'vt') : '');
  }
  function paintBal() {
    $('#balBtns').innerHTML = WT.map(function (w) { return '<button type="button" class="chip-btn" data-w="' + w[0] + '" aria-pressed="' + (bal.on === w[0]) + '">' + cap(w[1]) + (bal.done[w[0]] ? ' ✓' : '') + '</button>'; }).join('');
    var w = WT.filter(function (x) { return x[0] === bal.on; })[0];
    $('#balSvg').innerHTML = grid(480, 220) + balance(240, w ? w[2] : '0 g', w && w[0], w ? cap(w[1]) : 'electronic balance');
    var got = WT.filter(function (x) { return bal.done[x[0]]; });
    $('#balLog').innerHTML = got.length ? '<div class="scroll"><table class="data"><thead><tr><th scope="col">Thing</th><th scope="col">Mass</th></tr></thead><tbody>' + got.map(function (x) { return '<tr><td class="rowname">' + cap(x[1]) + '</td><td>' + x[2] + '</td></tr>'; }).join('') + '</tbody></table></div>' : '';
    if (got.length === WT.length && !bal.ans) {
      bal.ans = true;
      $('#balMission').innerHTML = '<p class="instr">Mission: which thing has a mass of 2000 g?</p><div class="ctl">' + ['book', 'stone', 'rice'].map(function (id) { return '<button type="button" class="chip-btn" data-m="' + id + '">' + cap(WT.filter(function (x) { return x[0] === id; })[0][1]) + '</button>'; }).join('') + '</div><p class="stage-msg" id="balAns"></p>';
    }
  }
  $('#balBtns').addEventListener('click', function (e) { var b = e.target.closest('[data-w]'); if (!b) return; bal.on = b.getAttribute('data-w'); bal.done[bal.on] = 1; paintBal(); });
  $('#balMission').addEventListener('click', function (e) {
    var b = e.target.closest('[data-m]'); if (!b) return;
    $('#balAns').innerHTML = b.getAttribute('data-m') === 'rice' ? '✓ <b>Yes.</b> 2 kg is the same as 2000 g.' : '✗ Read the unit. 1 kg = 1000 g, so 2000 g is 2 kg.';
  });
  paintBal();
  qset('#qs5', ['q8', 'q9']);

  /* =================================================================
     Scene 6 · Big or heavy?
     ================================================================= */
  var PAIRS = [
    { a: ['ball', 'beach ball', 100], b: ['pebble', 'small stone', 300], why: 'The beach ball takes up more space, but the small stone has more mass.' },
    { a: ['iron', 'small iron ball', 500], b: ['sponge', 'big sponge', 20], why: 'The big sponge takes up more space, but the iron ball has much more mass.' },
    { a: ['boxa', 'box A', 100], b: ['boxb', 'box B', 800], why: 'The boxes are the same size, yet their masses are different.' }
  ];
  var big = { i: 0, pick: null };
  function paintBig() {
    var p = PAIRS[big.i], shown = !!big.pick;
    $('#bigSvg').innerHTML = grid(480, 240) + balance(130, shown ? p.a[2] + ' g' : '? g', p.a[0], cap(p.a[1])) + balance(350, shown ? p.b[2] + ' g' : '? g', p.b[0], cap(p.b[1]));
    $('#bigPick').innerHTML = [p.a, p.b].map(function (t) { return '<button type="button" class="chip-btn" data-b="' + t[0] + '" aria-pressed="' + (big.pick === t[0]) + '"' + (shown ? ' disabled' : '') + '>' + cap(t[1]) + '</button>'; }).join('');
    $('#bigCount').textContent = 'Pair ' + (big.i + 1) + ' of ' + PAIRS.length;
    if (!shown) { $('#bigMsg').textContent = ''; return; }
    var win = p.a[2] > p.b[2] ? p.a : p.b;
    $('#bigMsg').innerHTML = (big.pick === win[0] ? '✓ Right. ' : '✗ Not this time. ') + p.why;
  }
  $('#bigPick').addEventListener('click', function (e) { var b = e.target.closest('[data-b]'); if (b && !big.pick) { big.pick = b.getAttribute('data-b'); paintBig(); } });
  $('#bigNext').addEventListener('click', function () { big.i = (big.i + 1) % PAIRS.length; big.pick = null; paintBig(); });
  paintBig();
  qset('#qs6', ['q10', 'q11']);

  /* =================================================================
     Scene 7 · Tools, then the measuring cylinder
     ================================================================= */
  var JOBS = [['the mass of an apple', 'bal'], ['the volume of some milk', 'cyl'], ['the mass of a school bag', 'bal'], ['the volume of some juice', 'cyl']];
  var TOOL = { bal: 'Electronic balance', cyl: 'Measuring cylinder' };
  var vol = { tab: 'A', job: 0, ri: 0, eye: 'above', toolsDone: false, readDone: false, wait: null };
  function paintVolTabs() { tabs('#volTabs', [['A', 'Pick a tool', vol.toolsDone], ['B', 'Read it', vol.readDone]], vol.tab); $('#volA').hidden = vol.tab !== 'A'; $('#volB').hidden = vol.tab !== 'B'; }
  $('#volTabs').addEventListener('click', function (e) { var b = e.target.closest('[data-tab]'); if (b) { vol.tab = b.getAttribute('data-tab'); paintVolTabs(); } });
  function paintTool() {
    var done = vol.job >= JOBS.length;
    $('#toolAsk').innerHTML = done ? '<b>All four jobs done.</b> Balance for mass. Measuring cylinder for the volume of a liquid.' : 'Job ' + (vol.job + 1) + ' of 4: find <b>' + JOBS[vol.job][0] + '</b>.';
    $('#toolBtns').innerHTML = done ? '<button type="button" class="btn" data-t="again">Do them again</button>' : Object.keys(TOOL).map(function (k) { return '<button type="button" class="tile" data-t="' + k + '">' + art(k) + '<span>' + TOOL[k] + '</span></button>'; }).join('');
  }
  $('#toolBtns').addEventListener('click', function (e) {
    var b = e.target.closest('[data-t]'); if (!b) return;
    var t = b.getAttribute('data-t');
    if (t === 'again') { vol.job = 0; $('#toolMsg').textContent = ''; paintTool(); return; }
    if (t === JOBS[vol.job][1]) {
      $('#toolMsg').innerHTML = '✓ ' + TOOL[t] + ' for ' + JOBS[vol.job][0] + '.';
      vol.job++; if (vol.job >= JOBS.length) { vol.toolsDone = true; paintVolTabs(); }
      paintTool();
    } else $('#toolMsg').innerHTML = '✗ A ' + TOOL[t].toLowerCase() + ' measures <b>' + (t === 'bal' ? 'mass' : 'volume') + '</b>. What does this job need?';
  });
  var LEVELS = [[40, [30, 40, 50, 60]], [65, [55, 60, 65, 70]], [80, [70, 75, 80, 90]]];
  function drawEye() {
    var lv = LEVELS[vol.ri][0], base = 240, wy = base - 2 * lv;
    var s = grid(480, 270) + R(120, 248, 300, 8, '#92602C', 2) + R(280, wy, 70, base - wy, '#7DD3FC') + St('M278 24 V' + base + ' H352 V24', '#334155', 3.5) + R(258, base, 114, 8, '#475569', 2);
    for (var v = 0; v <= 100; v += 5) { var y = base - 2 * v, b = v % 10 === 0; s += St('M' + (b ? 330 : 339) + ' ' + y + ' H350', '#334155', 1.5); if (v % 20 === 0) s += T(360, y + 5, String(v), 'vt', 'start'); }
    s += T(315, 18, 'mL', 'vt');
    var ey = vol.eye === 'level' ? wy : vol.eye === 'above' ? Math.max(30, wy - 70) : Math.min(232, wy + 70);
    var seenAt = wy + (wy - ey) * .2;
    s += St('M90 ' + n(ey) + ' L350 ' + n(seenAt), vol.eye === 'level' ? '#16A34A' : '#E11D48', 2.5, ' stroke-dasharray="7 6"');
    s += E(66, ey, 24, 14, '#FFFFFF', ' stroke="#334155" stroke-width="3"') + C(74, ey, 7, '#0F172A');
    s += T(66, ey - 22, 'your eye', 'vt');
    $('#eyeSvg').innerHTML = s;
  }
  function paintRead() {
    drawEye(); press('[data-eye]', 'data-eye', vol.eye);
    var r = LEVELS[vol.ri];
    $('#readChips').innerHTML = r[1].map(function (v) { return '<button type="button" class="chip-btn" data-v="' + v + '">' + v + ' mL</button>'; }).join('');
    $('#readMsg').innerHTML = vol.eye === 'level' ? 'Your line of sight is flat. Now read the water.' : 'Your line of sight slants, so the mark you see is <b>not the true reading</b>.';
  }
  $('#volB').addEventListener('click', function (e) {
    var ey = e.target.closest('[data-eye]'), v = e.target.closest('[data-v]');
    if (ey) { vol.eye = ey.getAttribute('data-eye'); paintRead(); return; }
    if (!v) return;
    if (vol.eye !== 'level') { $('#readMsg').innerHTML = '✗ Move your eye level with the water first.'; return; }
    var ok = +v.getAttribute('data-v') === LEVELS[vol.ri][0];
    $('#readMsg').innerHTML = ok ? '✓ <b>' + LEVELS[vol.ri][0] + ' mL.</b> The water lines up with that mark.' : '✗ Each long mark is 10 mL and each short mark is 5 mL. Count again.';
    if (ok) { vol.readDone = true; paintVolTabs(); }
  });
  $('#readNext').addEventListener('click', function () { vol.ri = (vol.ri + 1) % LEVELS.length; vol.eye = vol.ri % 2 ? 'below' : 'above'; paintRead(); });
  paintVolTabs(); paintTool(); paintRead();
  qset('#qs7', ['q12']);

  /* =================================================================
     Finale · Matter sprint
     ================================================================= */
  var DECKS = {
    l1: { name: 'Level 1 · matter or not?', groups: ['Matter', 'Not matter'], cards: [
      ['stone', 'has mass, takes up space', 0, 'stone'], ['water', 'in a cup', 0, 'water'], ['air', 'in a balloon', 0, 'balloon'], ['wooden block', 'on a table', 0, 'block'],
      ['milk', 'in a carton', 0, 'milk'], ['apple', 'on a plate', 0, 'apple'], ['book', 'on a desk', 0, 'book'],
      ['light', 'from a lamp', 1, 'light'], ['sound', 'of a bell', 1, 'sound'], ['shadow', 'of a boy', 1, 'shadow']] },
    l2: { name: 'Level 2 · which state?', groups: ['Solid', 'Liquid', 'Gas'], cards: [
      ['stone', 'keeps its shape and volume', 0, 'stone'], ['wooden block', 'keeps its shape and volume', 0, 'block'], ['book', 'keeps its shape and volume', 0, 'book'], ['iron ball', 'keeps its shape and volume', 0, 'iron'],
      ['water', 'same volume, new shape', 1, 'water'], ['milk', 'same volume, new shape', 1, 'milk'], ['air', 'fills any container', 2, 'balloon']] },
    l3: { name: 'Level 3 · mass or volume?', groups: ['About mass', 'About volume'], cards: [
      ['electronic balance', 'what does it measure?', 0, 'bal'], ['150 g', 'look at the unit', 0, 'apple'], ['2 kg', 'look at the unit', 0, 'rice'], ['400 g', 'look at the unit', 0, 'book'],
      ['measuring cylinder', 'what does it measure?', 1, 'cyl'], ['200 mL', 'look at the unit', 1, 'water'], ['50 mL', 'look at the unit', 1, 'milk'], ['space taken up', 'a meaning', 1, 'ball']] }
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



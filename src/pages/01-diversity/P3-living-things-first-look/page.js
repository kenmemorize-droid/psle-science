/* P3 Living things: first look. A guided first lesson in seven scenes plus a recap.
   Scene state lives in memory only; scored answers go through PSLE.Q (attempt log). */
(function () {
  'use strict';
  var P = window.PSLE, $ = P.$, $$ = P.$$, esc = P.esc;
  var PAGE = 'P3-living-things-first-look';

  function T(x, y, s, cls, anchor) { return '<text class="lbl' + (cls ? ' ' + cls : '') + '" x="' + x + '" y="' + y + '" text-anchor="' + (anchor || 'middle') + '">' + s + '</text>'; }
  function press(list, on) { list.forEach(function (b) { b.setAttribute('aria-pressed', String(on(b))); }); }
  function qById(id) { return (P.data.questions || []).filter(function (q) { return q.id === PAGE + '.' + id; })[0]; }
  function qset(host, ids) {
    var list = ids.map(qById).filter(Boolean);
    if (list.length) P.Q.set($(host), list, {});
  }

  /* =================================================================
     Drawing kit (2px strokes, palette tokens via classes in page.css)
     ================================================================= */
  function leaf(cx, cy, rx, ry, rot) { return '<ellipse class="d-leaf" cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" transform="rotate(' + rot + ' ' + cx + ' ' + cy + ')"/>'; }
  function flowerHead(cx, cy, r) {
    var s = '';
    for (var i = 0; i < 6; i++) {
      var a = i * Math.PI / 3, px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r;
      s += '<circle class="d-petal" cx="' + px.toFixed(1) + '" cy="' + py.toFixed(1) + '" r="' + (r * 0.75).toFixed(1) + '"/>';
    }
    return s + '<circle class="d-centre" cx="' + cx + '" cy="' + cy + '" r="' + (r * 0.6).toFixed(1) + '"/>';
  }
  function pot(x, y) { return '<path class="d-pot" d="M' + (x - 30) + ' ' + y + ' h60 l-8 36 h-44 Z"/><rect class="d-soil" x="' + (x - 28) + '" y="' + (y - 2) + '" width="56" height="7" rx="3"/>'; }
  /* a potted plant: h = stem height; lean = sideways bend; wilt = droop */
  function plant(x, base, h, o) {
    o = o || {};
    var lean = o.lean || 0, top = base - h, s = '';
    var cx = x + lean, path = 'M' + x + ' ' + base + ' Q' + (x + lean * 0.2) + ' ' + (base - h * 0.6) + ' ' + cx + ' ' + top;
    if (o.wilt) { cx = x + 30; top = base - h * 0.55; path = 'M' + x + ' ' + base + ' Q' + (x + 4) + ' ' + (base - h * 0.9) + ' ' + cx + ' ' + top; }
    s += '<path class="d-stem" d="' + path + '"/>';
    var n = o.leaves || 2;
    for (var i = 0; i < n; i++) {
      var t = (i + 1) / (n + 1), ly = base - h * t * (o.wilt ? 0.7 : 1), lx = x + (o.wilt ? 4 * t : lean * t * t);
      var side = i % 2 ? 1 : -1;
      s += leaf(lx + side * 14, ly, 15, 6, o.wilt ? side * 60 : side * -25);
    }
    if (o.flower) s += flowerHead(cx, top, o.wilt ? 6 : 8);
    if (o.pods) s += '<ellipse class="d-pod" cx="' + (cx - 10) + '" cy="' + (top + 8) + '" rx="5" ry="12" transform="rotate(20 ' + (cx - 10) + ' ' + (top + 8) + ')"/>' +
      '<ellipse class="d-pod" cx="' + (cx + 10) + '" cy="' + (top + 10) + '" rx="5" ry="12" transform="rotate(-20 ' + (cx + 10) + ' ' + (top + 10) + ')"/>';
    return s;
  }
  function seedling(x, base, k) { k = k || 1; return '<path class="d-stem thin" d="M' + x + ' ' + base + ' v-' + (18 * k) + '"/>' + leaf(x - 6 * k, base - 18 * k, 7 * k, 3 * k, -25) + leaf(x + 6 * k, base - 18 * k, 7 * k, 3 * k, 25); }
  function sun(x, y) {
    var s = '<circle class="d-sun" cx="' + x + '" cy="' + y + '" r="14"/>';
    for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4; s += '<line class="d-ray" x1="' + (x + Math.cos(a) * 19).toFixed(1) + '" y1="' + (y + Math.sin(a) * 19).toFixed(1) + '" x2="' + (x + Math.cos(a) * 26).toFixed(1) + '" y2="' + (y + Math.sin(a) * 26).toFixed(1) + '"/>'; }
    return s;
  }
  /* a cat facing left; k = size; o.turn = head turned up; o.toy = wind-up toy */
  function cat(x, y, k, o) {
    o = o || {}; k = k || 1;
    var c = o.toy ? 'd-toy' : 'd-fur';
    var s = '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')">';
    s += '<path class="d-tail ' + c + '" d="M26 -6 q22 -4 18 -26" fill="none"/>';
    s += '<ellipse class="' + c + '" cx="0" cy="0" rx="30" ry="16"/>';
    s += '<line class="ln" x1="-18" y1="12" x2="-18" y2="24"/><line class="ln" x1="-6" y1="14" x2="-6" y2="24"/><line class="ln" x1="10" y1="14" x2="10" y2="24"/><line class="ln" x1="20" y1="12" x2="20" y2="24"/>';
    var hx = -30, hy = o.turn ? -30 : -18;
    s += '<g transform="rotate(' + (o.turn ? -20 : 0) + ' ' + hx + ' ' + hy + ')">';
    s += '<path class="' + c + '" d="M' + (hx - 12) + ' ' + (hy - 6) + ' l2 -14 l8 9 Z M' + (hx + 4) + ' ' + (hy - 8) + ' l8 -12 l3 15 Z"/>';
    s += '<circle class="' + c + '" cx="' + hx + '" cy="' + hy + '" r="13"/>';
    s += '<circle class="d-eye" cx="' + (hx - 5) + '" cy="' + (hy - 2) + '" r="2"/><circle class="d-eye" cx="' + (hx + 4) + '" cy="' + (hy - 2) + '" r="2"/>';
    s += '</g>';
    if (o.toy) s += '<circle class="d-wheel" cx="-16" cy="26" r="5"/><circle class="d-wheel" cx="16" cy="26" r="5"/><path class="ln" d="M4 -16 v-8 m-6 0 h12"/>';
    if (o.breathe) s = s.replace('<ellipse class="' + c + '"', '<ellipse class="' + c + ' breathe"');
    return s + '</g>';
  }
  function soundLines(x, y) { return '<path class="ln" d="M' + x + ' ' + y + ' q6 8 0 16 M' + (x + 8) + ' ' + (y - 4) + ' q9 12 0 24"/>'; }
  function wool(x, y, w) { return '<rect class="d-wool" x="' + (x - w / 2) + '" y="' + y + '" width="' + w + '" height="18" rx="8"/><rect class="d-wet" x="' + (x - w / 2 + 3) + '" y="' + (y + 3) + '" width="' + (w - 6) + '" height="12" rx="6"/>'; }
  function pebble(x, y) { return '<path class="d-rock" d="M' + (x - 20) + ' ' + y + ' l6 -16 l18 -5 l15 7 l3 14 Z"/>'; }
  function mushroom(x, y, k) {
    k = k || 1;
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')"><rect class="d-stalk" x="-6" y="-24" width="12" height="24" rx="4"/>' +
      '<path class="d-cap" d="M-22 -22 Q0 -50 22 -22 Z"/><circle class="d-dot" cx="-8" cy="-32" r="3"/><circle class="d-dot" cx="7" cy="-35" r="2.5"/></g>';
  }

  /* =================================================================
     Scene navigation
     ================================================================= */
  var scenes = $$('.scene'), cur = 0, openers = {};
  function paintNav() {
    $('#sceneNav').innerHTML = scenes.map(function (s, i) {
      var label = i < 7 ? String(i + 1) : 'Recap';
      return '<button type="button" class="scene-pill' + (i === cur ? ' cur' : '') + (i === 7 ? ' wide' : '') + '" data-scene="' + i + '"' +
        (i === cur ? ' aria-current="step"' : '') + ' aria-label="' + (i < 7 ? 'Scene ' + (i + 1) + ': ' : '') + esc(s.getAttribute('data-title')) + '">' + label + '</button>';
    }).join('');
    $('#sceneCount').textContent = cur < 7 ? 'Scene ' + (cur + 1) + ' of 7' : 'Recap';
    $('#prevScene').disabled = cur === 0;
    $('#nextScene').disabled = cur === scenes.length - 1;
    $('#nextScene').textContent = cur === 6 ? 'Recap →' : 'Next →';
  }
  function go(i, scroll) {
    cur = Math.max(0, Math.min(scenes.length - 1, i));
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

  /* teacher notes toggle */
  $('#noteToggle').addEventListener('click', function () {
    var on = !document.body.classList.contains('show-notes');
    document.body.classList.toggle('show-notes', on);
    this.setAttribute('aria-pressed', String(on));
    this.textContent = on ? 'Hide teacher notes' : 'Show teacher notes';
  });

  /* =================================================================
     Scene 1 · What is around us?
     ================================================================= */
  var PARK = [
    { id: 'tree', name: 'tree', live: true, see: 'It is tall, with a brown trunk and many green leaves. It stays in one place.',
      draw: '<rect class="d-trunk" x="68" y="140" width="24" height="110" rx="4"/><circle class="d-canopy" cx="80" cy="118" r="52"/><circle class="d-canopy" cx="50" cy="140" r="30"/><circle class="d-canopy" cx="112" cy="138" r="30"/>',
      hit: [20, 60, 125, 195], lx: 80, ly: 270 },
    { id: 'bird', name: 'bird', live: true, see: 'It sits on a high branch and sings. When a dog barks, it flies away.',
      draw: '<ellipse class="d-bird" cx="232" cy="92" rx="22" ry="12"/><circle class="d-bird" cx="252" cy="80" r="9"/><path class="d-beak" d="M260 78 l10 3 l-10 4 Z"/><path class="d-wing" d="M222 88 q8 -22 22 -4 Z"/><circle class="d-eye" cx="254" cy="78" r="1.8"/><line class="ln" x1="160" y1="104" x2="280" y2="104"/>',
      hit: [195, 55, 95, 65], lx: 232, ly: 128 },
    { id: 'cloud', name: 'cloud', live: false, see: 'It is high up in the sky. It moves slowly and changes shape.',
      draw: '<g class="d-cloud"><circle cx="440" cy="66" r="24"/><circle cx="470" cy="54" r="30"/><circle cx="502" cy="68" r="22"/><rect x="430" y="64" width="84" height="26" rx="12"/></g>',
      hit: [405, 18, 135, 85], lx: 470, ly: 116 },
    { id: 'cat', name: 'cat', live: true, see: 'It lies in the sun. Its body goes up and down as it breathes. It eats from a bowl.',
      draw: cat(310, 268, 1.1, {}),
      hit: [250, 210, 110, 90], lx: 305, ly: 312 },
    { id: 'bench', name: 'bench', live: false, see: 'It is made of wood. It stays the same, day after day.',
      draw: '<rect class="d-bench" x="430" y="236" width="110" height="12" rx="3"/><rect class="d-bench" x="430" y="212" width="110" height="10" rx="3"/><line class="ln" x1="442" y1="248" x2="442" y2="276"/><line class="ln" x1="528" y1="248" x2="528" y2="276"/>',
      hit: [420, 195, 130, 90], lx: 485, ly: 296 },
    { id: 'ball', name: 'ball', live: false, see: 'It rolls when someone kicks it. Then it stops.',
      draw: '<circle class="d-ball" cx="395" cy="318" r="18"/><path class="ln" d="M378 312 q17 10 34 0"/>',
      hit: [365, 290, 60, 60], lx: 395, ly: 352 },
    { id: 'mush', name: 'mushroom', live: true, see: 'It is small. It came up from the damp ground under the tree after the rain.',
      draw: mushroom(170, 312, 1.1),
      hit: [135, 250, 70, 70], lx: 170, ly: 336 },
    { id: 'rock', name: 'rock', live: false, see: 'It is hard and grey. It stays the same.',
      draw: '<path class="d-rock" d="M560 320 l10 -26 l28 -8 l24 12 l4 22 Z"/>',
      hit: [550, 275, 85, 55], lx: 594, ly: 342 }
  ];
  var guesses = {}, parkSel = null;
  function parkObj(id) { return PARK.filter(function (o) { return o.id === id; })[0]; }
  function drawPark() {
    var s = '<rect class="d-sky" x="0" y="0" width="640" height="240"/><rect class="d-ground" x="0" y="230" width="640" height="130"/>';
    PARK.forEach(function (o) {
      var g = guesses[o.id], h = o.hit;
      s += '<g class="obj' + (parkSel === o.id ? ' sel' : '') + '" data-o="' + o.id + '" tabindex="0" role="button" aria-label="' + o.name + (g ? (g === 'y' ? ', you said it looks alive' : ', you said it does not look alive') : '') + '">' +
        o.draw + '<rect class="hit" x="' + h[0] + '" y="' + h[1] + '" width="' + h[2] + '" height="' + h[3] + '" rx="10"/>' +
        (g ? '<g class="gbadge ' + (g === 'y' ? 'y' : 'n') + '"><circle cx="' + o.lx + '" cy="' + (o.ly - 4) + '" r="15"/>' + T(o.lx, o.ly + 3, g === 'y' ? '✓' : '✗', 'gmark') + '</g>' : '') +
        '</g>';
    });
    $('#parkSvg').innerHTML = s;
    $('#parkChips').innerHTML = PARK.map(function (o) {
      return '<button type="button" class="chip-btn" data-o="' + o.id + '" aria-pressed="' + (parkSel === o.id) + '">' + (guesses[o.id] ? '✓ ' : '') + o.name + '</button>';
    }).join('');
    var a = PARK.filter(function (o) { return guesses[o.id] === 'y'; }), n = PARK.filter(function (o) { return guesses[o.id] === 'n'; });
    $('#gAlive').innerHTML = a.length ? a.map(function (o) { return '<li>' + o.name + '</li>'; }).join('') : '<li class="empty">None yet</li>';
    $('#gNot').innerHTML = n.length ? n.map(function (o) { return '<li>' + o.name + '</li>'; }).join('') : '<li class="empty">None yet</li>';
    var done = a.length + n.length;
    $('#parkMsg').innerHTML = done === PARK.length
      ? '<b>All 8 guessed.</b> These are only guesses. In Scene 4 you will check them using evidence.'
      : done + ' of 8 guessed.';
  }
  function pickPark(id) {
    parkSel = id; var o = parkObj(id);
    $('#parkPanel').innerHTML = '<p><b>The ' + o.name + '.</b> What you notice: ' + o.see + '</p>' +
      '<p class="instr">Does the ' + o.name + ' look alive?</p>' +
      '<div class="row"><button type="button" class="btn" data-g="y" aria-pressed="' + (guesses[id] === 'y') + '">Looks alive</button>' +
      '<button type="button" class="btn" data-g="n" aria-pressed="' + (guesses[id] === 'n') + '">Does not look alive</button></div>';
    drawPark();
  }
  $('#parkSvg').addEventListener('click', function (e) { var g = e.target.closest('.obj'); if (g) pickPark(g.getAttribute('data-o')); });
  $('#parkSvg').addEventListener('keydown', function (e) {
    var g = e.target.closest('.obj'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pickPark(g.getAttribute('data-o')); }
  });
  $('#parkChips').addEventListener('click', function (e) { var b = e.target.closest('[data-o]'); if (b) pickPark(b.getAttribute('data-o')); });
  $('#parkPanel').addEventListener('click', function (e) {
    var b = e.target.closest('[data-g]'); if (!b || !parkSel) return;
    guesses[parkSel] = b.getAttribute('data-g');
    pickPark(parkSel);
  });
  drawPark();

  /* =================================================================
     Scene 2 · Spot the difference
     ================================================================= */
  var PAIRS = [
    { id: 'flower', name: 'Flower and paper flower', live: 'B',
      a: 'paper flower', b: 'balsam plant',
      tests: [
        { id: 'grow', btn: 'Water both and wait 2 weeks', A: 'No change. The paper is soggy.', B: 'It is taller and has new leaves. <b>It grows.</b>' },
        { id: 'resp', btn: 'Put both near a sunny window for some days', A: 'No change.', B: 'Its stem bends towards the light. <b>It responds.</b>' },
        { id: 'repro', btn: 'Wait a few months', A: 'No change. The colour has faded.', B: 'Its flowers made seed pods. Young plants grew from the seeds. <b>It reproduces.</b>' }
      ] },
    { id: 'kitten', name: 'Kitten and toy kitten', live: 'A',
      a: 'kitten', b: 'toy kitten',
      tests: [
        { id: 'resp', btn: 'Clap your hands', A: 'It turns its head and its ears move. <b>It responds.</b>', B: 'Nothing happens.' },
        { id: 'grow', btn: 'Give both food and water, and wait some months', A: 'It eats and drinks. It has grown into a bigger cat. <b>It grows.</b>', B: 'It does not eat or drink. It stays the same size.' },
        { id: 'repro', btn: 'Wait until the kitten is fully grown', A: 'The cat has kittens of its own. <b>It reproduces.</b>', B: 'The toy has no young.' }
      ] },
    { id: 'seed', name: 'Bean seed and pebble', live: 'A',
      a: 'bean seed', b: 'pebble',
      tests: [
        { id: 'grow', btn: 'Put both on wet cotton wool and wait 1 week', A: 'A root and a shoot came out. <b>It grows.</b>', B: 'No change.' },
        { id: 'resp', btn: 'Shine light from one side for some days', A: 'The young shoot bends towards the light. <b>It responds.</b>', B: 'No change.' },
        { id: 'repro', btn: 'Plant it and wait a few months', A: 'The bean plant has pods with new seeds inside. <b>It reproduces.</b>', B: 'No change. A pebble never makes new pebbles.' }
      ] }
  ];
  var pairSel = 0, pairState = PAIRS.map(function () { return { done: [], last: null, answer: null }; });
  function drawPair() {
    var p = PAIRS[pairSel], st = pairState[pairSel], t = st.last, s = '';
    s += T(130, 22, 'A: ' + p.a, '') + T(390, 22, 'B: ' + p.b, '') + '<line class="ln faint" x1="260" y1="34" x2="260" y2="230"/>';
    if (p.id === 'flower') {
      s += pot(130, 180) + '<path class="ln" d="M130 178 v-80"/>' + '<path class="d-paper" d="M118 92 l12 -14 l12 14 l-12 14 Z"/><path class="ln" d="M120 104 l-12 6 M140 104 l12 6"/>';
      if (t === 'resp') s += sun(500, 56);
      var o = { flower: t !== 'repro', leaves: t === 'grow' || t === 'repro' ? 4 : 2, lean: t === 'resp' ? 34 : 0, pods: t === 'repro' };
      s += pot(390, 180) + plant(390, 178, t === 'grow' || t === 'repro' ? 120 : 80, o);
      if (t === 'repro') s += seedling(455, 216) + seedling(478, 216, 0.8);
    } else if (p.id === 'kitten') {
      var big = t === 'grow' || t === 'repro';
      s += cat(140, 186, big ? 1.35 : 0.9, { turn: t === 'resp' });
      if (t === 'resp') s += soundLines(60, 120) + T(60, 108, 'clap!', 'sm');
      if (t === 'repro') s += cat(70, 212, 0.45, {}) + cat(210, 212, 0.45, {});
      s += cat(400, 186, 0.9, { toy: true });
    } else {
      s += wool(130, 196, 150) + wool(390, 196, 150);
      if (t === 'resp') s += sun(30, 60);
      if (t === 'grow') s += '<ellipse class="d-seed" cx="130" cy="190" rx="18" ry="12"/><path class="d-root" d="M134 200 q6 14 2 26"/>' + plant(130, 186, 46, { leaves: 2 });
      else if (t === 'resp') s += '<ellipse class="d-seed" cx="130" cy="190" rx="18" ry="12"/><path class="d-root" d="M134 200 q6 14 2 26"/>' + plant(130, 186, 60, { leaves: 2, lean: -36 });
      else if (t === 'repro') s += plant(130, 196, 140, { leaves: 6, pods: true });
      else s += '<ellipse class="d-seed" cx="130" cy="188" rx="15" ry="10"/>';
      s += pebble(390, 198);
    }
    $('#pairSvg').innerHTML = s;
    $('#pairSvg').setAttribute('aria-label', 'A: ' + p.a + '. B: ' + p.b + '.' + (t ? ' After the test: A, ' + p.tests.filter(function (x) { return x.id === t; })[0].A.replace(/<[^>]+>/g, '') + ' B, ' + p.tests.filter(function (x) { return x.id === t; })[0].B.replace(/<[^>]+>/g, '') : ''));
  }
  function paintPair() {
    var p = PAIRS[pairSel], st = pairState[pairSel];
    $('#pairBtns').innerHTML = PAIRS.map(function (x, i) {
      var ok = pairState[i].answer === x.live;
      return '<button type="button" class="chip-btn" data-pair="' + i + '" aria-pressed="' + (i === pairSel) + '">' + (ok ? '✓ ' : '') + x.name + '</button>';
    }).join('');
    $('#testBtns').innerHTML = '<span class="muted small">Tests:</span>' + p.tests.map(function (t) {
      return '<button type="button" class="btn small" data-test="' + t.id + '" aria-pressed="' + (st.last === t.id) + '">' + (st.done.indexOf(t.id) >= 0 ? '✓ ' : '') + t.btn + '</button>';
    }).join('');
    var rows = p.tests.filter(function (t) { return st.done.indexOf(t.id) >= 0; });
    $('#pairLog').innerHTML = rows.length
      ? '<div class="scroll"><table class="data"><thead><tr><th scope="col">Test</th><th scope="col">A: ' + p.a + '</th><th scope="col">B: ' + p.b + '</th></tr></thead><tbody>' +
        rows.map(function (t) { return '<tr><th scope="row">' + t.btn + '</th><td class="rowname">' + t.A + '</td><td class="rowname">' + t.B + '</td></tr>'; }).join('') + '</tbody></table></div>'
      : '<p class="empty">No tests yet. Your results will appear here.</p>';
    var ask = '';
    if (st.done.length >= 2) {
      ask = '<p class="instr">Which one is living?</p><div class="row">' +
        ['A', 'B'].map(function (k) { return '<button type="button" class="btn" data-ans="' + k + '" aria-pressed="' + (st.answer === k) + '">' + k + ': ' + (k === 'A' ? p.a : p.b) + '</button>'; }).join('') + '</div>';
      if (st.answer) {
        var right = st.answer === p.live, liveName = p.live === 'A' ? p.a : p.b;
        ask += '<p class="fbline ' + (right ? 'ok' : 'no') + '">' + (right
          ? '✓ <b>Yes.</b> The ' + liveName + ' grows, responds and reproduces. That is your evidence that it is living. The other one does none of these.'
          : '✗ <b>Look at your results again.</b> Which one changed in the tests? That one grows, responds and reproduces.') + '</p>';
      }
    } else ask = '<p class="note-s">Run at least 2 tests before you decide.</p>';
    $('#pairAsk').innerHTML = ask;
    drawPair();
  }
  $('#pairBtns').addEventListener('click', function (e) { var b = e.target.closest('[data-pair]'); if (b) { pairSel = +b.getAttribute('data-pair'); paintPair(); } });
  $('#testBtns').addEventListener('click', function (e) {
    var b = e.target.closest('[data-test]'); if (!b) return;
    var st = pairState[pairSel], id = b.getAttribute('data-test');
    st.last = id; if (st.done.indexOf(id) < 0) st.done.push(id);
    paintPair();
  });
  $('#pairAsk').addEventListener('click', function (e) { var b = e.target.closest('[data-ans]'); if (b) { pairState[pairSel].answer = b.getAttribute('data-ans'); paintPair(); } });
  paintPair();
  qset('#qs2', ['q1', 'q4']);

  /* =================================================================
     Scene 3 · What living things do
     ================================================================= */
  var CHARS = [
    { id: 'water', name: 'Needs water', text: 'Living things need <b>water</b> to survive. A plant takes in water from the soil. A cat drinks water.', btn: ['Stop watering the plant for a week', 'Water it again'],
      draw: function (on) { return pot(110, 150) + plant(110, 148, 80, { leaves: 4, flower: true, wilt: on }) + T(110, 212, on ? 'no water for a week' : 'watered', 'sm') + cat(260, 160, 0.9, {}) + '<path class="d-bowl" d="M196 178 h34 l-5 12 h-24 Z"/><rect class="d-water" x="199" y="179" width="28" height="4" rx="2"/>'; },
      after: ['', 'Without water, the plant wilts. If it gets no water for too long, it dies.'] },
    { id: 'food', name: 'Needs food', text: 'Living things need <b>food</b> to survive. A cat eats food. A plant makes its own food.', btn: ['Feed the cat', 'Fill the bowl again'],
      draw: function (on) { return pot(110, 150) + plant(110, 148, 80, { leaves: 4, flower: true }) + cat(270, 160, 0.9, {}) + '<path class="d-bowl" d="M196 178 h34 l-5 12 h-24 Z"/>' + (on ? '' : '<circle class="d-food" cx="206" cy="176" r="4"/><circle class="d-food" cx="214" cy="174" r="4"/><circle class="d-food" cx="221" cy="177" r="4"/>'); },
      after: ['', 'The cat ate the food. Food helps it stay alive and grow. Without food, it would become weak and die.'] },
    { id: 'air', name: 'Needs air', text: 'Living things need <b>air</b> to survive. A cat breathes in air. A plant needs air too, even though we cannot see it.', btn: ['Watch the cat breathe', 'Stop'],
      draw: function (on) { return pot(110, 150) + plant(110, 148, 80, { leaves: 4, flower: true }) + cat(260, 160, 1, { breathe: on }); },
      after: ['', 'See its body go up and down? The cat is breathing in air. Without air, it would die in a few minutes.'] },
    { id: 'grow', name: 'Grows', text: 'Living things <b>grow</b>: they get bigger over time. A seed grows into a plant. A kitten grows into a cat.', slider: true },
    { id: 'resp', name: 'Responds', text: 'Living things <b>respond</b>: they react to changes around them, such as a touch, a sound or light.', btns: [['touch', 'Touch the touch-me-not plant'], ['clap', 'Clap your hands near the cat']] },
    { id: 'repro', name: 'Reproduces', text: 'Living things <b>reproduce</b>: they make young of their own kind. A plant makes seeds that grow into new plants. A cat has kittens.', btn: ['Wait some months', 'Go back'],
      draw: function (on) {
        return on
          ? pot(80, 150) + plant(80, 148, 80, { leaves: 4, pods: true }) + seedling(140, 186) + seedling(160, 186, 0.8) + cat(280, 160, 1, {}) + cat(220, 182, 0.4, {}) + cat(330, 182, 0.4, {})
          : pot(80, 150) + plant(80, 148, 80, { leaves: 4, flower: true }) + cat(280, 160, 1, {});
      },
      after: ['', 'The plant made seeds, and young plants grew from them. The cat had kittens. Each one made young of its own kind.'] }
  ];
  var charSel = null, charSeen = {}, charOn = {}, growStage = 0, respShow = null;
  function touchMeNot(x, y, folded) {
    var s = '<path class="d-stem" d="M' + x + ' ' + (y + 80) + ' v-80"/>';
    for (var i = 0; i < 4; i++) {
      var ly = y + 6 + i * 18;
      s += folded
        ? '<ellipse class="d-leaf" cx="' + (x - 5) + '" cy="' + (ly - 6) + '" rx="12" ry="3" transform="rotate(-70 ' + (x - 5) + ' ' + (ly - 6) + ')"/>' +
          '<ellipse class="d-leaf" cx="' + (x + 5) + '" cy="' + (ly - 6) + '" rx="12" ry="3" transform="rotate(70 ' + (x + 5) + ' ' + (ly - 6) + ')"/>'
        : leaf(x - 18, ly, 16, 6, -8) + leaf(x + 18, ly, 16, 6, 8);
    }
    return s + '<rect class="d-pot" x="' + (x - 24) + '" y="' + (y + 80) + '" width="48" height="26" rx="4"/>';
  }
  var GROW = [
    { p: '<ellipse class="d-seed" cx="110" cy="146" rx="9" ry="6"/>', k: 0.5, lab: 'seed and new-born kitten' },
    { p: seedling(110, 150, 1.2), k: 0.65, lab: 'young plant and kitten' },
    { p: plant(110, 148, 60, { leaves: 2 }), k: 0.85, lab: 'bigger plant and young cat' },
    { p: plant(110, 148, 100, { leaves: 4, flower: true }), k: 1.15, lab: 'adult plant and adult cat' }
  ];
  function paintChar() {
    $('#charBtns').innerHTML = CHARS.map(function (c) {
      return '<button type="button" class="btn char-btn" data-c="' + c.id + '" aria-pressed="' + (charSel === c.id) + '">' + (charSeen[c.id] ? '✓ ' : '') + c.name + '</button>';
    }).join('');
    var n = Object.keys(charSeen).length;
    $('#charSeen').innerHTML = n === 6 ? '<b>All six looked at.</b> A living thing does all six.' : 'You have looked at ' + n + ' of 6.';
    if (!charSel) return;
    var c = CHARS.filter(function (x) { return x.id === charSel; })[0], h = '<h4>' + c.name + '</h4><p>' + c.text + '</p>', svg = '', msg = '';
    if (c.slider) {
      var g = GROW[growStage];
      svg = '<path class="d-pot" d="M80 150 h60 l-8 36 h-44 Z"/>' + g.p + cat(270, 160, g.k, {});
      h += '<label class="slide"><span>Time passes →</span><input type="range" min="0" max="3" step="1" value="' + growStage + '" id="growRange" aria-label="Time passes" aria-valuetext="' + g.lab + '"></label>';
      msg = '<b>Now:</b> ' + g.lab + '.';
    } else if (c.btns) {
      svg = touchMeNot(100, 70, respShow === 'touch') + T(100, 206, 'touch-me-not plant', 'sm') + cat(270, 160, 1, { turn: respShow === 'clap' }) + (respShow === 'clap' ? soundLines(330, 110) : '');
      if (respShow === 'touch') svg += '<rect class="d-finger" x="128" y="92" width="38" height="14" rx="7"/>' + T(160, 84, 'touch', 'sm');
      h += '<div class="row">' + c.btns.map(function (b) { return '<button type="button" class="btn small" data-r="' + b[0] + '" aria-pressed="' + (respShow === b[0]) + '">' + b[1] + '</button>'; }).join('') + '</div>';
      msg = respShow === 'touch' ? 'The touch is a change. The plant reacts by folding its leaves. <b>It responds.</b>'
        : respShow === 'clap' ? 'The sound is a change. The cat reacts by turning its head. <b>It responds.</b>' : '';
    } else {
      var on = !!charOn[c.id];
      svg = c.draw(on);
      h += '<div class="row"><button type="button" class="btn small" data-t="1" aria-pressed="' + on + '">' + c.btn[on ? 1 : 0] + '</button></div>';
      msg = c.after[on ? 1 : 0];
    }
    $('#charPanel').innerHTML = h + '<div class="stage char-stage"><svg viewBox="0 0 360 220" role="img" aria-label="' + esc(c.name) + '">' + svg + '</svg></div><p class="stage-msg" aria-live="polite">' + msg + '</p>';
  }
  $('#charBtns').addEventListener('click', function (e) { var b = e.target.closest('[data-c]'); if (b) { charSel = b.getAttribute('data-c'); charSeen[charSel] = 1; paintChar(); } });
  $('#charPanel').addEventListener('click', function (e) {
    var t = e.target.closest('[data-t]'), r = e.target.closest('[data-r]');
    if (t) { charOn[charSel] = !charOn[charSel]; paintChar(); }
    if (r) { respShow = r.getAttribute('data-r'); paintChar(); }
  });
  $('#charPanel').addEventListener('input', function (e) {
    if (e.target.id === 'growRange') { growStage = +e.target.value; paintChar(); var r = $('#growRange'); if (r) r.focus(); }
  });
  paintChar();
  qset('#qs3', ['q2', 'q3']);

  /* =================================================================
     Scene 4 · Living or non-living?
     ================================================================= */
  P.widgets.classify($('#livSort'), {
    prompt: 'Tap a card, then tap Living or Non-living.',
    bins: [{ id: 'liv', label: 'Living' }, { id: 'non', label: 'Non-living' }],
    items: [
      { id: 'cat', label: 'a cat', bin: 'liv', why: 'It needs water, food and air. It grows, responds and reproduces.' },
      { id: 'fern', label: 'a fern', bin: 'liv', why: 'A plant is living. It grows, responds and reproduces, even though it stays in one place.' },
      { id: 'seed', label: 'a bean seed', bin: 'liv', why: 'A seed is living. Give it water and it grows into a new plant.' },
      { id: 'mush', label: 'a mushroom', bin: 'liv', why: 'A mushroom is a fungus. It grows and reproduces: it is living.' },
      { id: 'mould', label: 'mould on bread', bin: 'liv', why: 'Mould is a fungus. It grows and spreads over the bread: it is living.' },
      { id: 'grass', label: 'a grasshopper', bin: 'liv', why: 'It needs water, food and air. It grows, responds and reproduces.' },
      { id: 'cloud', label: 'a cloud', bin: 'non', why: 'It moves and changes shape only because of the wind. It does not need food, grow by itself, respond or reproduce.' },
      { id: 'flame', label: 'a candle flame', bin: 'non', why: 'It flickers and needs air to burn, but it does not need food or water, respond or make young of its own kind.' },
      { id: 'car', label: 'a remote-control car', bin: 'non', why: 'It moves only when someone controls it. It does not need food, water and air, grow or reproduce.' },
      { id: 'paper', label: 'a paper flower', bin: 'non', why: 'It looks like a flower, but it does not grow, respond or reproduce.' },
      { id: 'balloon', label: 'a balloon being blown up', bin: 'non', why: 'It gets bigger only because air is pushed in. It cannot grow by itself.' },
      { id: 'pebble', label: 'a pebble', bin: 'non', why: 'It stays the same. It does not grow, respond or reproduce.' }
    ]
  });
  P.widgets.classify($('#charSort'), {
    prompt: 'Tap a card, then tap the characteristic it shows.',
    bins: [{ id: 'need', label: 'Needs water, food or air' }, { id: 'grow', label: 'Grows' }, { id: 'resp', label: 'Responds' }, { id: 'repro', label: 'Reproduces' }],
    items: [
      { id: 'tall', label: 'a young plant gets taller', bin: 'grow', why: 'Getting bigger over time is growing.' },
      { id: 'chick', label: 'a chick becomes a hen', bin: 'grow', why: 'Getting bigger over time is growing.' },
      { id: 'snail', label: 'a snail pulls into its shell when touched', bin: 'resp', why: 'It reacts to a change, the touch. That is responding.' },
      { id: 'light', label: 'a plant bends towards the light', bin: 'resp', why: 'It reacts to a change, the light. That is responding.' },
      { id: 'egg', label: 'a hen lays eggs that hatch into chicks', bin: 'repro', why: 'Making young of its own kind is reproducing.' },
      { id: 'wilt', label: 'a plant wilts when it gets no water', bin: 'need', why: 'It needs water to survive.' },
      { id: 'drink', label: 'a dog drinks from its bowl', bin: 'need', why: 'It needs water to survive.' }
    ]
  });
  function paintGuessCheck() {
    var any = PARK.some(function (o) { return guesses[o.id]; });
    if (!any) { $('#guessCheck').innerHTML = '<p class="empty">You did not make any guesses in Scene 1. You can go back and try.</p>'; return; }
    $('#guessCheck').innerHTML = '<div class="scroll"><table class="data"><thead><tr><th scope="col">Thing</th><th scope="col">Your guess</th><th scope="col">What it is</th><th scope="col">Match?</th></tr></thead><tbody>' +
      PARK.map(function (o) {
        var g = guesses[o.id], gt = g ? (g === 'y' ? 'looks alive' : 'does not look alive') : '(no guess)';
        var match = !g ? '—' : (g === 'y') === o.live ? '✓ yes' : '✗ no';
        return '<tr><th scope="row">' + o.name + '</th><td>' + gt + '</td><td>' + (o.live ? '<b>living</b>' : 'non-living') + '</td><td>' + match + '</td></tr>';
      }).join('') + '</tbody></table></div>' +
      '<p class="note-s">The cloud moves and the mushroom stays still, but the mushroom is the living one. Evidence beats a first look.</p>';
  }
  openers.s4 = paintGuessCheck;
  qset('#qs4', ['q5']);

  /* =================================================================
     Scene 5 · Groups of living things
     ================================================================= */
  function pic(id) {
    switch (id) {
      case 'flowering': return pot(120, 100) + plant(120, 98, 70, { leaves: 4, flower: true }) + '<circle class="d-petal" cx="96" cy="60" r="5"/>';
      case 'nonflowering': {
        var s = '<path class="d-stem" d="M120 140 Q118 80 140 30"/>';
        for (var i = 0; i < 7; i++) { var y = 130 - i * 14, x = 119 + i * 2.6; s += leaf(x - 12, y, 12, 4, 20) + leaf(x + 12, y, 12, 4, -20); }
        return s + '<path class="d-moss" d="M40 140 q10 -14 20 0 q10 -14 20 0 Z"/>' + T(60, 150, 'moss', 'sm') + T(170, 150, 'fern', 'sm');
      }
      case 'mammal': return cat(130, 90, 1.3, {}) + T(120, 145, 'fur all over its body', 'sm');
      case 'bird': return '<ellipse class="d-bird" cx="120" cy="80" rx="40" ry="22"/><circle class="d-bird" cx="158" cy="58" r="15"/><path class="d-beak" d="M171 55 l16 4 l-16 6 Z"/><path class="d-wing" d="M100 74 q16 -34 40 -6 Z"/><circle class="d-eye" cx="161" cy="55" r="2.4"/><line class="ln" x1="112" y1="100" x2="108" y2="124"/><line class="ln" x1="128" y1="100" x2="132" y2="124"/>' + T(120, 145, 'feathers, beak, 2 wings, 2 legs', 'sm');
      case 'fish': return '<ellipse class="d-fish" cx="115" cy="75" rx="50" ry="26"/><path class="d-fish" d="M163 75 l30 -22 v44 Z"/><path class="d-fin" d="M100 50 q12 -18 26 2 Z"/><circle class="d-eye" cx="84" cy="70" r="3"/><path class="ln faint" d="M108 62 q6 13 0 26 M122 60 q6 15 0 30 M136 62 q6 13 0 26"/>' + T(120, 140, 'scales and fins', 'sm');
      case 'amphibian': return '<ellipse class="d-frog" cx="120" cy="88" rx="40" ry="24"/><circle class="d-frog" cx="100" cy="62" r="10"/><circle class="d-frog" cx="140" cy="62" r="10"/><circle class="d-eye" cx="100" cy="61" r="3"/><circle class="d-eye" cx="140" cy="61" r="3"/><path class="ln" d="M84 104 q-20 12 -30 2 M156 104 q20 12 30 2 M104 92 q16 8 32 0"/>' + T(120, 140, 'moist, smooth skin, no scales', 'sm');
      case 'reptile': return '<path class="d-lizard" d="M50 80 q30 -16 70 -6 q40 8 60 -2 q20 -4 30 6 q-12 8 -30 6 q-20 0 -60 10 q-40 6 -70 -14 Z"/><circle class="d-eye" cx="196" cy="80" r="2.2"/><path class="ln" d="M90 86 l-8 20 M110 88 l-4 20 M150 84 l4 20 M168 84 l8 18"/><path class="ln faint" d="M80 80 h4 M96 78 h4 M112 78 h4 M128 80 h4 M144 80 h4"/>' + T(120, 140, 'dry, scaly skin', 'sm');
      case 'insect': return '<ellipse class="d-ins" cx="72" cy="80" rx="14" ry="12"/><ellipse class="d-ins" cx="110" cy="80" rx="20" ry="13"/><ellipse class="d-ins" cx="160" cy="80" rx="32" ry="14"/>' +
        '<path class="ln" d="M100 92 l-14 22 M110 93 l0 24 M120 92 l14 22 M100 68 l-14 -20 M110 67 l0 -22 M120 68 l14 -20"/><path class="ln" d="M62 72 q-12 -20 -24 -22 M64 70 q-4 -22 -14 -28"/>' +
        T(72, 132, 'head', 'sm') + T(110, 132, 'thorax', 'sm') + T(160, 132, 'abdomen', 'sm') + T(120, 148, '3 body parts, 6 legs', 'sm');
      case 'mould': return '<path class="d-bread" d="M40 120 v-60 q0 -30 40 -30 h80 q40 0 40 30 v60 Z"/><circle class="d-mould" cx="90" cy="70" r="14"/><circle class="d-mould" cx="104" cy="80" r="9"/><circle class="d-mould" cx="150" cy="96" r="12"/><circle class="d-mould" cx="80" cy="100" r="6"/>' + T(120, 140, 'mould on old bread', 'sm');
      case 'mushroom': return mushroom(120, 125, 2.2);
      case 'yeast': return '<path class="d-bread" d="M50 120 q-10 -60 70 -66 q80 6 70 66 Z"/><circle class="d-bubble" cx="96" cy="96" r="6"/><circle class="d-bubble" cx="130" cy="84" r="8"/><circle class="d-bubble" cx="150" cy="104" r="5"/><circle class="d-bubble" cx="110" cy="76" r="4"/>' + T(120, 140, 'yeast makes bread dough rise', 'sm');
      case 'bacteria': return '<circle class="d-scope" cx="120" cy="72" r="58"/>' +
        '<rect class="d-bact" x="88" y="52" width="22" height="9" rx="4.5" transform="rotate(20 99 56)"/><rect class="d-bact" x="128" y="86" width="22" height="9" rx="4.5" transform="rotate(-30 139 90)"/><circle class="d-bact" cx="104" cy="94" r="5"/><circle class="d-bact" cx="146" cy="56" r="5"/><circle class="d-bact" cx="152" cy="62" r="5"/>' +
        T(120, 146, 'seen through a microscope', 'sm');
    }
    return '';
  }
  var GROUPS = [
    { id: 'plants', name: 'Plants', intro: 'Plants are living things. Most have roots, stems and leaves. Plants make their own food.',
      subs: [
        { id: 'flowering', name: 'Flowering plants', text: '<b>Flowering plants</b> make flowers. Examples: hibiscus, sunflower, balsam, the mango tree.' },
        { id: 'nonflowering', name: 'Non-flowering plants', text: '<b>Non-flowering plants</b> never make flowers. Examples: fern and moss. They are still plants.' }
      ] },
    { id: 'animals', name: 'Animals', intro: 'There are six groups of animals in this topic. Group an animal by what you can <b>see</b> on its body.',
      subs: [
        { id: 'mammal', name: 'Mammals', text: '<b>Mammals</b> have hair or fur on their bodies. Examples: cat, dog, human.' },
        { id: 'bird', name: 'Birds', text: '<b>Birds</b> have feathers, a beak, two wings and two legs. Examples: sparrow, chicken.' },
        { id: 'fish', name: 'Fish', text: '<b>Fish</b> have scales and fins, and live in water. Example: goldfish.' },
        { id: 'amphibian', name: 'Amphibians', text: '<b>Amphibians</b> have moist, smooth skin with no scales. Examples: frog, toad.' },
        { id: 'reptile', name: 'Reptiles', text: '<b>Reptiles</b> have dry, scaly skin. Examples: lizard, snake, turtle.' },
        { id: 'insect', name: 'Insects', text: '<b>Insects</b> have 6 legs and 3 body parts. Most have wings. Examples: ant, butterfly, grasshopper.' }
      ] },
    { id: 'fungi', name: 'Fungi', intro: '<b>Fungi</b> are not plants and not animals. They cannot make their own food. They feed on other things.',
      subs: [
        { id: 'mould', name: 'Mould', text: '<b>Mould</b> grows on old bread and fruit. It is a fungus.' },
        { id: 'mushroom', name: 'Mushroom', text: '<b>Mushrooms</b> grow from damp ground or old wood. A mushroom is a fungus.' },
        { id: 'yeast', name: 'Yeast', text: '<b>Yeast</b> is a fungus. It is used to make bread dough rise.' }
      ] },
    { id: 'bacteria', name: 'Bacteria', intro: '<b>Bacteria</b> are living things that are too small to see with our eyes alone. We need a microscope to see them.',
      subs: [{ id: 'bacteria', name: 'Bacteria', text: '<b>Bacteria</b> are too small to see with our eyes alone. We need a microscope to see them.' }] }
  ];
  var grpSeen = {}, grpSel = null;
  var NSUB = GROUPS.reduce(function (n, g) { return n + g.subs.length; }, 0);
  function paintTree() {
    $('#treeBranches').innerHTML = GROUPS.map(function (g) {
      return '<div class="branch"><button type="button" class="btn branch-btn" data-g="' + g.id + '" aria-pressed="' + (grpSel === 'g:' + g.id) + '">' + g.name + '</button>' +
        '<div class="subs">' + g.subs.map(function (s) {
          return '<button type="button" class="chip-btn" data-s="' + s.id + '" aria-pressed="' + (grpSel === 's:' + s.id) + '">' + (grpSeen[s.id] ? '✓ ' : '') + s.name + '</button>';
        }).join('') + '</div></div>';
    }).join('');
    var n = Object.keys(grpSeen).length;
    $('#grpSeen').innerHTML = n >= NSUB ? '<b>All ' + NSUB + ' looked at.</b>' : 'You have looked at ' + n + ' of ' + NSUB + '.';
  }
  function showGroup(kind, id) {
    var h = '';
    GROUPS.forEach(function (g) {
      if (kind === 'g' && g.id === id) h = '<h4>' + g.name + '</h4><p>' + g.intro + '</p><p class="instr">Now tap each smaller group under ' + g.name + '.</p>';
      g.subs.forEach(function (s) {
        if (kind === 's' && s.id === id) {
          grpSeen[s.id] = 1;
          h = '<div class="vgrid"><div class="stage"><svg viewBox="0 0 240 160" role="img" aria-label="' + esc(s.name) + '">' + pic(s.id) + '</svg></div>' +
            '<div><p class="muted small">' + g.name + ' →</p><h4>' + s.name + '</h4><p>' + s.text + '</p>' +
            (g.id === 'animals' ? '<p class="note-s">You do not need to remember the names of particular animals. Look at their body features.</p>' : '') + '</div></div>';
        }
      });
    });
    grpSel = kind + ':' + id;
    $('#grpPanel').innerHTML = h;
    paintTree();
  }
  $('#treeBranches').addEventListener('click', function (e) {
    var g = e.target.closest('[data-g]'), s = e.target.closest('[data-s]');
    if (g) showGroup('g', g.getAttribute('data-g'));
    if (s) showGroup('s', s.getAttribute('data-s'));
  });
  paintTree();
  qset('#qs5', ['q6']);

  /* =================================================================
     Scene 6 · Plant or animal?
     ================================================================= */
  P.widgets.classify($('#paSort'), {
    prompt: 'Tap a card, then tap Plant or Animal.',
    bins: [{ id: 'plant', label: 'Plant' }, { id: 'animal', label: 'Animal' }],
    items: [
      { id: 'sun', label: 'sunflower: leaves, stem, roots, flowers', bin: 'plant', why: 'It has leaves, a stem and roots: a plant (a flowering plant).' },
      { id: 'fern', label: 'fern: leaves, stem, roots, no flowers', bin: 'plant', why: 'It has leaves, a stem and roots: a plant (a non-flowering plant).' },
      { id: 'mango', label: 'mango tree: leaves, trunk, roots, flowers', bin: 'plant', why: 'A tree is a plant. Its trunk is its stem.' },
      { id: 'grass', label: 'grass: thin leaves, roots', bin: 'plant', why: 'It has leaves and roots: a plant.' },
      { id: 'moss', label: 'moss: tiny leaves, no flowers', bin: 'plant', why: 'It has tiny leaves: a plant (a non-flowering plant).' },
      { id: 'cat', label: 'cat: fur, eyes, mouth, 4 legs', bin: 'animal', why: 'It has no leaves, stem or roots. It has fur, eyes and a mouth: an animal.' },
      { id: 'goldfish', label: 'goldfish: scales, fins, eyes, mouth', bin: 'animal', why: 'It has no leaves, stem or roots: an animal (a fish).' },
      { id: 'frog', label: 'frog: smooth skin, eyes, 4 legs', bin: 'animal', why: 'It has no leaves, stem or roots: an animal (an amphibian).' },
      { id: 'ant', label: 'ant: 6 legs, 3 body parts', bin: 'animal', why: 'It has no leaves, stem or roots: an animal (an insect).' },
      { id: 'snake', label: 'snake: scaly skin, eyes, mouth, no legs', bin: 'animal', why: 'It has no legs, but it has eyes, a mouth and scaly skin: an animal (a reptile).' }
    ]
  });
  P.widgets.classify($('#animalSort'), {
    prompt: 'Tap a card, then tap its group.',
    bins: [{ id: 'mam', label: 'Mammals' }, { id: 'bird', label: 'Birds' }, { id: 'fish', label: 'Fish' }, { id: 'amph', label: 'Amphibians' }, { id: 'rep', label: 'Reptiles' }, { id: 'ins', label: 'Insects' }],
    items: [
      { id: 'dog', label: 'dog: fur', bin: 'mam', why: 'Fur on its body: a mammal.' },
      { id: 'bat', label: 'bat: fur, wings, it flies', bin: 'mam', why: 'It flies, but it has fur: a mammal. Flying does not make it a bird.' },
      { id: 'sparrow', label: 'sparrow: feathers, beak', bin: 'bird', why: 'Feathers and a beak: a bird.' },
      { id: 'penguin', label: 'penguin: feathers, beak, cannot fly', bin: 'bird', why: 'It cannot fly, but it has feathers and a beak: a bird.' },
      { id: 'gfish', label: 'goldfish: scales, fins', bin: 'fish', why: 'Scales and fins: a fish.' },
      { id: 'frog', label: 'frog: moist, smooth skin', bin: 'amph', why: 'Moist, smooth skin with no scales: an amphibian.' },
      { id: 'toad', label: 'toad: moist skin, no scales', bin: 'amph', why: 'Moist skin with no scales: an amphibian.' },
      { id: 'lizard', label: 'lizard: dry, scaly skin', bin: 'rep', why: 'Dry, scaly skin: a reptile.' },
      { id: 'turtle', label: 'sea turtle: dry, scaly skin, lives in the sea', bin: 'rep', why: 'It lives in the sea, but it has dry, scaly skin: a reptile. Where it lives does not decide its group.' },
      { id: 'grasshopper', label: 'grasshopper: 6 legs, 3 body parts, wings', bin: 'ins', why: '6 legs and 3 body parts: an insect.' },
      { id: 'ant', label: 'ant: 6 legs, 3 body parts, no wings', bin: 'ins', why: '6 legs and 3 body parts: an insect, even without wings.' }
    ]
  });
  qset('#qs6', ['q7', 'q8']);

  /* =================================================================
     Scene 7 · Looking after living things (practice, not logged)
     ================================================================= */
  var CARE = [
    { story: 'Your plant\'s leaves are drooping. The soil in the pot is dry.',
      opts: [['Water the plant.', true, 'The plant needs water to survive. Watering it helps it stand up again.'],
             ['Put it in a dark cupboard.', false, 'That does not give it the water it needs.'],
             ['Pull it out to look at the roots.', false, 'That can hurt the plant. It needs water.']] },
    { story: 'You find a snail on the footpath.',
      opts: [['Keep it in a closed box at home.', false, 'A closed box has no food, and little air and water. The snail could die.'],
             ['Gently move it onto the grass and leave it there.', true, 'It is safe from feet, and it can find food, water and air where it lives.'],
             ['Poke it to see what it does.', false, 'Poking can hurt it. Be gentle with living things.']] },
    { story: 'Pretty flowers are growing in the park.',
      opts: [['Pick them all to take home.', false, 'Picked flowers die. They can no longer make seeds for new plants.'],
             ['Pick just one or two.', false, 'Even one picked flower can no longer make seeds. Others want to see them too.'],
             ['Look at them and leave them to grow.', true, 'The flowers can make seeds, and new plants can grow.']] }
  ];
  var careAns = {};
  function paintCare() {
    $('#careHost').innerHTML = CARE.map(function (c, i) {
      var a = careAns[i];
      return '<div class="box care"><p><b>Story ' + (i + 1) + '.</b> ' + c.story + '</p><div class="care-opts">' +
        c.opts.map(function (o, k) { return '<button type="button" class="btn" data-care="' + i + ':' + k + '" aria-pressed="' + (a === k) + '">' + o[0] + '</button>'; }).join('') +
        '</div>' + (a != null ? '<p class="fbline ' + (c.opts[a][1] ? 'ok' : 'no') + '" aria-live="polite">' + (c.opts[a][1] ? '✓ ' : '✗ ') + c.opts[a][2] + '</p>' : '') + '</div>';
    }).join('');
  }
  $('#careHost').addEventListener('click', function (e) {
    var b = e.target.closest('[data-care]'); if (!b) return;
    var p = b.getAttribute('data-care').split(':'); careAns[+p[0]] = +p[1]; paintCare();
  });
  paintCare();

  /* =================================================================
     Recap · score from the attempt log
     ================================================================= */
  function paintRecap() {
    var qs = (P.data.questions || []), first = {};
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
  P.onChange(function () { if (cur === 7) paintRecap(); });

  go(fromHash(), false);
})();

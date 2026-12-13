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
     Drawing kit: natural colours (classes in page.css), 2px outlines
     ================================================================= */
  function n(v) { return Math.round(v * 10) / 10; }
  function G(x, y, k, inner, rot) { return '<g transform="translate(' + n(x) + ' ' + n(y) + ')' + (k && k !== 1 ? ' scale(' + k + ')' : '') + (rot ? ' rotate(' + rot + ')' : '') + '">' + inner + '</g>'; }
  /* a leaf from its base (x,y), pointing at angle rot (degrees, 0 = right) */
  function leaf(x, y, len, w, rot, cls) {
    var d = 'M0 0 C' + n(len * .3) + ' ' + n(-w) + ' ' + n(len * .75) + ' ' + n(-w) + ' ' + n(len) + ' 0 C' + n(len * .75) + ' ' + n(w) + ' ' + n(len * .3) + ' ' + n(w) + ' 0 0Z';
    return '<g transform="translate(' + n(x) + ' ' + n(y) + ') rotate(' + rot + ')"><path class="' + (cls || 'f-leaf') + ' ol" d="' + d + '"/><path class="vein" d="M' + n(len * .08) + ' 0 L' + n(len * .82) + ' 0"/></g>';
  }
  function flowerHead(cx, cy, r, cls) {
    var s = '';
    for (var i = 0; i < 5; i++) s += '<ellipse class="' + (cls || 'f-petal') + ' ol" cx="' + n(cx) + '" cy="' + n(cy - r * .62) + '" rx="' + n(r * .48) + '" ry="' + n(r * .62) + '" transform="rotate(' + (i * 72) + ' ' + n(cx) + ' ' + n(cy) + ')"/>';
    return s + '<circle class="f-centre ol" cx="' + n(cx) + '" cy="' + n(cy) + '" r="' + n(r * .34) + '"/>';
  }
  /* terracotta pot; y = soil level */
  function pot(x, y) {
    return '<path class="f-pot ol" d="M' + (x - 26) + ' ' + (y + 8) + ' L' + (x + 26) + ' ' + (y + 8) + ' L' + (x + 21) + ' ' + (y + 42) + ' L' + (x - 21) + ' ' + (y + 42) + 'Z"/>' +
      '<rect class="f-potrim ol" x="' + (x - 31) + '" y="' + (y - 1) + '" width="62" height="11" rx="3"/>' +
      '<ellipse class="f-soil" cx="' + x + '" cy="' + (y + 1) + '" rx="27" ry="3.5"/>';
  }
  /* a plant growing from (x, base): h = height; o.lean bends the top sideways; o.wilt droops it */
  function plant(x, base, h, o) {
    o = o || {};
    var lean = o.lean || 0, tx = x + lean, ty = base - h, s = '';
    if (o.wilt) { tx = x + h * .42; ty = base - h * .5; }
    var c1x = x + (o.wilt ? 2 : lean * .1), c1y = base - h * (o.wilt ? .75 : .45), c2x = o.wilt ? x + h * .35 : x + lean * .7, c2y = o.wilt ? base - h * .8 : base - h * .85;
    function pt(t) { var u = 1 - t; return [u * u * u * x + 3 * u * u * t * c1x + 3 * u * t * t * c2x + t * t * t * tx, u * u * u * base + 3 * u * u * t * c1y + 3 * u * t * t * c2y + t * t * t * ty]; }
    var nl = o.leaves || 2, leaves = '';
    for (var i = 0; i < nl; i++) {
      var t = .25 + .6 * i / Math.max(1, nl - 1), p = pt(t), side = i % 2 ? 1 : -1, L = (o.leafLen || 22) - i * 1.5;
      var rot = o.wilt ? (side < 0 ? 120 : 60) : (side < 0 ? 205 : -25);
      leaves += leaf(p[0], p[1], L, 8, rot);
    }
    s += '<path class="stem" d="M' + x + ' ' + base + ' C' + n(c1x) + ' ' + n(c1y) + ' ' + n(c2x) + ' ' + n(c2y) + ' ' + n(tx) + ' ' + n(ty) + '"/>' + leaves;
    if (o.flower) s += flowerHead(tx, ty - 4, o.wilt ? 9 : 12);
    if (o.pods) s += pod(tx - 10, ty + 6, 25) + pod(tx + 10, ty + 10, -25);
    return s;
  }
  function pod(x, y, rot) { return '<g transform="translate(' + n(x) + ' ' + n(y) + ') rotate(' + rot + ')"><path class="f-pod ol" d="M-4 -14 C3 -14 6 -4 5 6 C4 14 -2 16 -4 12 C-2 4 -6 -6 -4 -14Z"/><path class="vein" d="M0 -10 v4 M1 -2 v4 M1 6 v3"/></g>'; }
  function seedling(x, base, k) { k = k || 1; return '<path class="stem thin" d="M' + x + ' ' + base + ' q-1 ' + n(-10 * k) + ' 0 ' + n(-20 * k) + '"/>' + leaf(x, base - 20 * k, 11 * k, 4 * k, 215) + leaf(x, base - 20 * k, 11 * k, 4 * k, -35); }
  function sun(x, y) {
    var s = '';
    for (var i = 0; i < 12; i++) { var a = i * Math.PI / 6; s += '<line class="ray" x1="' + n(x + Math.cos(a) * 19) + '" y1="' + n(y + Math.sin(a) * 19) + '" x2="' + n(x + Math.cos(a) * 27) + '" y2="' + n(y + Math.sin(a) * 27) + '"/>'; }
    return s + '<circle class="f-sun ol" cx="' + x + '" cy="' + y + '" r="15"/>';
  }
  /* a cat, body facing left, face towards us. o.turn: head turned up to a sound; o.toy: wind-up toy; o.breathe */
  function cat(x, y, k, o) {
    o = o || {};
    var F = o.toy ? 'f-toy' : 'f-fur', s = '';
    if (o.toy) s += '<path class="toytail" d="M28 -4 L44 -22"/>';
    else s += '<path class="tail-o" d="M28 -2 C46 -4 52 -26 42 -38"/><path class="tail-i" d="M28 -2 C46 -4 52 -26 42 -38"/>';
    [-24, -12, 10, 20].forEach(function (lx, i) {
      s += '<rect class="' + F + (i % 2 ? '' : ' dk') + ' ol" x="' + lx + '" y="4" width="9" height="' + (o.toy ? 16 : 21) + '" rx="4"/>';
      if (!o.toy) s += '<ellipse class="' + F + ' ol" cx="' + (lx + 4.5) + '" cy="25" rx="6" ry="3"/>';
    });
    if (o.toy) s += '<circle class="f-wheel ol" cx="-16" cy="24" r="6"/><circle class="f-wheel ol" cx="16" cy="24" r="6"/><circle class="f-hub" cx="-16" cy="24" r="2"/><circle class="f-hub" cx="16" cy="24" r="2"/>';
    s += '<path class="' + F + ' ol' + (o.breathe ? ' breathe' : '') + '" d="M-30 -2 C-30 -16 -12 -20 6 -19 C24 -18 34 -11 34 1 C34 13 22 17 4 17 C-14 17 -30 13 -30 -2Z"/>';
    s += '<path class="f-belly" d="M-22 9 C-8 15 12 15 24 8 C14 14 -10 15 -22 9Z"/>';
    if (o.toy) s += '<path class="seam" d="M-28 0 C-10 3 14 3 32 0"/><g class="key"><line x1="4" y1="-19" x2="4" y2="-30"/><ellipse cx="-3" cy="-34" rx="6" ry="4"/><ellipse cx="11" cy="-34" rx="6" ry="4"/></g>';
    else s += '<path class="stripe" d="M-6 -18 q3 6 0 11 M5 -19 q3 7 0 12 M16 -17 q3 6 0 11"/>';
    var h = '<path class="' + F + ' ol" d="M-49 -27 L-51 -45 L-39 -34Z M-33 -34 L-21 -45 L-23 -27Z"/>' +
      (o.toy ? '' : '<path class="f-pink" d="M-47 -30 L-48 -40 L-42 -34Z M-30 -34 L-24 -40 L-25 -31Z"/>') +
      '<circle class="' + F + ' ol" cx="-36" cy="-21" r="15"/>';
    if (o.toy) h += '<circle class="f-button" cx="-42" cy="-23" r="3"/><circle class="f-button" cx="-30" cy="-23" r="3"/><path class="stitch" d="M-41 -12 h10"/>';
    else h += '<ellipse class="f-eye ol thin" cx="-42" cy="-23" rx="3.3" ry="4"/><ellipse class="f-eye ol thin" cx="-30" cy="-23" rx="3.3" ry="4"/>' +
      '<ellipse class="f-pupil" cx="-42" cy="-23" rx="1.2" ry="3"/><ellipse class="f-pupil" cx="-30" cy="-23" rx="1.2" ry="3"/>' +
      '<path class="f-pink ol thin" d="M-38.5 -16 h5 l-2.5 3Z"/><path class="mouth" d="M-36 -13 q-2 3 -5 2 M-36 -13 q2 3 5 2"/>' +
      '<path class="whisk" d="M-45 -15 l-14 -2 M-45 -13 l-13 3 M-27 -15 l12 -3"/>';
    s += o.turn ? '<g transform="rotate(-22 -36 -21) translate(0 -4)">' + h + '</g>' : h;
    return G(x, y, k, s);
  }
  function soundLines(x, y) { return '<path class="sound" d="M' + x + ' ' + y + ' q7 9 0 18 M' + (x + 9) + ' ' + (y - 5) + ' q11 14 0 28 M' + (x + 18) + ' ' + (y - 10) + ' q15 19 0 38"/>'; }
  /* wet cotton wool on a dish, centred on x, top at y */
  function wool(x, y, w) {
    var s = '<ellipse class="f-dish ol" cx="' + x + '" cy="' + (y + 18) + '" rx="' + (w / 2 + 6) + '" ry="7"/>', b = '';
    var nb = Math.round(w / 18), x0 = x - w / 2;
    for (var i = 0; i < nb; i++) b += ' a' + n(w / nb / 2) + ' 8 0 0 1 ' + n(w / nb) + ' 0';
    return s + '<path class="f-wool ol" d="M' + n(x0) + ' ' + (y + 16) + ' v-6' + b + ' v6Z"/><path class="wet" d="M' + n(x0 + 8) + ' ' + (y + 13) + ' h' + (w - 16) + '"/>';
  }
  function pebble(x, y) { return '<path class="f-rock ol" d="M' + (x - 24) + ' ' + y + ' C' + (x - 26) + ' ' + (y - 14) + ' ' + (x - 8) + ' ' + (y - 22) + ' ' + (x + 6) + ' ' + (y - 20) + ' C' + (x + 22) + ' ' + (y - 18) + ' ' + (x + 28) + ' ' + (y - 6) + ' ' + (x + 24) + ' ' + y + 'Z"/><path class="f-rockhl" d="M' + (x - 12) + ' ' + (y - 14) + ' q8 -5 16 -3 q-8 1 -14 6Z"/>'; }
  function bean(x, y, k) {
    return G(x, y, k || 1, '<path class="f-bean ol" d="M-16 2 C-17 -9 -7 -12 0 -7 C6 -12 17 -9 16 2 C15 11 -15 12 -16 2Z"/><ellipse class="f-hilum" cx="0" cy="-5" rx="4" ry="1.8"/>');
  }
  function mushroom(x, y, k) {
    return G(x, y, k || 1,
      '<path class="f-stalk ol" d="M-7 0 L-6 -22 C-6 -25 6 -25 6 -22 L7 0Z"/>' +
      '<path class="f-cap ol" d="M-26 -22 C-26 -48 26 -48 26 -22 C14 -18 -14 -18 -26 -22Z"/>' +
      '<path class="gill" d="M-20 -21 Q0 -16 20 -21"/><circle class="f-spot" cx="-11" cy="-33" r="3.8"/><circle class="f-spot" cx="6" cy="-38" r="3"/><circle class="f-spot" cx="15" cy="-28" r="2.4"/><circle class="f-spot" cx="-2" cy="-27" r="2"/>');
  }
  function bird(x, y, k) {
    return G(x, y, k || 1,
      '<path class="leg" d="M-2 13 L-4 22 M7 13 L7 22"/>' +
      '<path class="f-birddk ol" d="M-18 2 L-36 -8 L-33 3 L-38 10 L-18 8Z"/>' +
      '<path class="f-bird ol" d="M-22 4 C-22 -10 -6 -16 8 -12 C18 -9 23 0 18 8 C12 16 -10 16 -22 4Z"/>' +
      '<path class="f-birdbelly" d="M-14 9 C-4 15 10 13 17 6 C11 15 -6 17 -14 9Z"/>' +
      '<path class="f-birddk ol" d="M-15 -3 C-7 -12 8 -11 11 0 C3 5 -8 5 -15 -3Z"/><path class="feather" d="M-8 -2 l6 -5 M-2 0 l6 -6 M4 1 l5 -5"/>' +
      '<circle class="f-bird ol" cx="18" cy="-12" r="10"/><ellipse class="f-birdbelly" cx="21" cy="-7" rx="5" ry="3.5"/>' +
      '<path class="f-beak ol thin" d="M27 -14 L36 -11 L27 -8Z"/><circle class="f-pupil" cx="21" cy="-14" r="2.2"/><circle class="f-glint" cx="21.8" cy="-14.8" r=".8"/>');
  }
  function cloud(x, y, k) {
    return G(x, y, k || 1, '<path class="f-cloud" d="M-60 20 A20 20 0 0 1 -50 -16 A28 28 0 0 1 0 -26 A22 22 0 0 1 40 -10 A18 18 0 0 1 40 20Z"/>');
  }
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
  }
  function tuft(x, y) { return '<path class="tuft" d="M' + x + ' ' + y + ' l3 -9 l2 9 l3 -12 l2 12 l3 -8 l2 8"/>'; }
  function touchMeNot(x, y, folded) {
    var s = '<path class="stem" d="M' + x + ' ' + (y + 84) + ' C' + (x - 2) + ' ' + (y + 50) + ' ' + (x + 2) + ' ' + (y + 30) + ' ' + x + ' ' + (y - 6) + '"/>';
    for (var i = 0; i < 4; i++) {
      var ly = y + 4 + i * 18;
      for (var j = 0; j < 3; j++) {
        var off = j * 7;
        s += folded
          ? leaf(x - 2, ly + off * .4, 12, 3.2, -100 + j * 4) + leaf(x + 2, ly + off * .4, 12, 3.2, -80 - j * 4)
          : leaf(x - 2 - off, ly + off * .3, 11, 4.5, 190 + j * 6) + leaf(x + 2 + off, ly + off * .3, 11, 4.5, -10 - j * 6);
      }
    }
    return s + '<path class="f-pot ol" d="M' + (x - 22) + ' ' + (y + 88) + ' L' + (x + 22) + ' ' + (y + 88) + ' L' + (x + 18) + ' ' + (y + 112) + ' L' + (x - 18) + ' ' + (y + 112) + 'Z"/><rect class="f-potrim ol" x="' + (x - 26) + '" y="' + (y + 80) + '" width="52" height="10" rx="3"/>';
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
      draw: tree(85, 262),
      hit: [20, 60, 125, 195], lx: 80, ly: 270 },
    { id: 'bird', name: 'bird', live: true, see: 'It sits on a high branch and sings. When a dog barks, it flies away.',
      draw: '<path class="wire" d="M150 106 C200 101 260 101 300 104"/>' + bird(232, 82, 1.1),
      hit: [195, 55, 95, 65], lx: 232, ly: 128 },
    { id: 'cloud', name: 'cloud', live: false, see: 'It is high up in the sky. It moves slowly and changes shape.',
      draw: cloud(470, 70, 1.05),
      hit: [405, 18, 135, 85], lx: 470, ly: 116 },
    { id: 'cat', name: 'cat', live: true, see: 'It lies in the sun. Its body goes up and down as it breathes. It eats from a bowl.',
      draw: cat(312, 270, 1.1, {}),
      hit: [250, 210, 110, 90], lx: 305, ly: 312 },
    { id: 'bench', name: 'bench', live: false, see: 'It is made of wood. It stays the same, day after day.',
      draw: '<rect class="f-benchdk ol" x="440" y="200" width="8" height="76" rx="2"/><rect class="f-benchdk ol" x="522" y="200" width="8" height="76" rx="2"/>' +
        '<rect class="f-bench ol" x="428" y="200" width="114" height="10" rx="3"/><rect class="f-bench ol" x="428" y="214" width="114" height="10" rx="3"/><rect class="f-bench ol" x="422" y="236" width="126" height="12" rx="3"/>' +
        '<rect class="f-benchdk ol" x="428" y="248" width="8" height="30" rx="2"/><rect class="f-benchdk ol" x="534" y="248" width="8" height="30" rx="2"/>',
      hit: [420, 195, 130, 90], lx: 485, ly: 296 },
    { id: 'ball', name: 'ball', live: false, see: 'It rolls when someone kicks it. Then it stops.',
      draw: '<circle class="f-ball ol" cx="395" cy="314" r="18"/><path class="f-patch" d="M395 306 l7.6 5.5 l-2.9 9 h-9.4 l-2.9 -9Z"/><path class="seam" d="M395 306 v-10 M402.6 311.5 l9.5 -3 M399.7 320.5 l5.8 8 M390.3 320.5 l-5.8 8 M387.4 311.5 l-9.5 -3"/>',
      hit: [365, 290, 60, 60], lx: 395, ly: 352 },
    { id: 'mush', name: 'mushroom', live: true, see: 'It is small. It came up from the damp ground under the tree after the rain.',
      draw: mushroom(170, 316, 1.15),
      hit: [135, 250, 70, 70], lx: 170, ly: 336 },
    { id: 'rock', name: 'rock', live: false, see: 'It is hard and grey. It stays the same.',
      draw: '<path class="f-rock ol" d="M560 322 C558 304 574 290 594 292 C616 290 630 306 626 322Z"/><path class="f-rockhl" d="M572 304 q12 -9 26 -7 q-14 2 -22 10Z"/>',
      hit: [550, 275, 85, 55], lx: 594, ly: 342 }
  ];
  var guesses = {}, parkSel = null;
  function parkObj(id) { return PARK.filter(function (o) { return o.id === id; })[0]; }
  function drawPark() {
    var s = '<rect class="f-sky" x="0" y="0" width="640" height="250"/>' +
      '<path class="f-hill" d="M0 200 C80 150 170 160 250 190 C330 150 450 140 640 190 V250 H0Z"/>' +
      '<path class="f-grass" d="M0 232 C120 224 260 236 400 228 C500 222 580 230 640 226 V360 H0Z"/>' +
      '<path class="f-path" d="M300 360 C330 320 420 300 640 292 V318 C470 326 380 340 360 360Z"/>' +
      tuft(30, 300) + tuft(220, 252) + tuft(250, 340) + tuft(470, 340) + tuft(600, 252) + tuft(120, 330);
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
    s += '<rect class="f-backdrop" x="0" y="0" width="520" height="240" rx="10"/><path class="ground" d="M12 212 H508"/>' +
      T(130, 26, 'A: ' + p.a, '') + T(390, 26, 'B: ' + p.b, '') + '<line class="divider" x1="260" y1="40" x2="260" y2="226"/>';
    var leanSide = t === 'resp';
    if (p.id === 'flower') {
      /* A: paper flower in a glass vase */
      s += '<path class="wire" d="M130 168 C129 140 131 120 130 98"/>' +
        '<path class="f-paperleaf ol" d="M130 140 L104 128 L112 142Z"/><path class="crease" d="M130 140 L110 133"/>' +
        '<path class="f-paper ol" d="M130 70 L139 84 L156 82 L146 96 L154 111 L137 106 L130 120 L123 106 L106 111 L114 96 L104 82 L121 84Z"/>' +
        '<path class="crease" d="M130 70 L130 120 M106 111 L154 82 M104 82 L154 111"/><circle class="f-paperc ol thin" cx="130" cy="95" r="7"/>' +
        '<path class="f-vase ol" d="M112 212 C106 190 114 176 119 166 L141 166 C146 176 154 190 148 212Z"/><path class="vasehl" d="M120 178 C117 188 117 198 119 206"/>';
      if (leanSide) s += sun(492, 64);
      var o = { flower: t !== 'repro', leaves: t === 'grow' || t === 'repro' ? 4 : 2, lean: leanSide ? 42 : 0, pods: t === 'repro' };
      s += pot(390, 170) + plant(390, 170, t === 'grow' || t === 'repro' ? 118 : 80, o);
      if (t === 'repro') s += seedling(458, 212, 1.1) + seedling(484, 212, 0.9);
    } else if (p.id === 'kitten') {
      var big = t === 'grow' || t === 'repro', k = big ? 1.3 : 0.9;
      s += cat(150, 212 - 26 * k, k, { turn: t === 'resp' });
      if (t === 'resp') s += soundLines(194, 92) + T(214, 76, 'clap!', 'sm');
      if (t === 'repro') s += cat(62, 200, 0.45, {}) + cat(232, 200, 0.45, {});
      s += cat(408, 212 - 30 * 0.9, 0.9, { toy: true });
    } else {
      s += wool(130, 190, 150) + wool(390, 190, 150);
      if (leanSide) s += sun(38, 70);
      if (t === 'grow') s += '<path class="root" d="M132 190 C136 200 134 212 138 224"/><path class="roothair" d="M135 204 l5 -2 M135 212 l-5 1 M137 219 l5 0"/>' + bean(128, 184) + seedling(130, 178, 1.5);
      else if (t === 'resp') s += '<path class="root" d="M132 190 C136 200 134 212 138 224"/>' + bean(128, 184) + plant(130, 178, 58, { leaves: 2, lean: -40, leafLen: 16 });
      else if (t === 'repro') s += '<path class="root" d="M128 192 C124 204 132 214 126 226 M134 192 C140 204 136 214 144 224"/>' + plant(130, 192, 150, { leaves: 6, pods: true, leafLen: 18 });
      else s += bean(130, 186);
      s += pebble(390, 192);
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
      draw: function (on) { return pot(110, 150) + plant(110, 150, 82, { leaves: 4, flower: true, wilt: on }) + T(110, 212, on ? 'no water for a week' : 'watered', 'sm') + cat(275, 168, 0.95, {}) + '<path class="f-bowl ol" d="M186 184 h38 l-5 9 h-28Z"/><ellipse class="f-water" cx="205" cy="185" rx="17" ry="2.5"/>'; },
      after: ['', 'Without water, the plant wilts. If it gets no water for too long, it dies.'] },
    { id: 'food', name: 'Needs food', text: 'Living things need <b>food</b> to survive. A cat eats food. A plant makes its own food.', btn: ['Feed the cat', 'Fill the bowl again'],
      draw: function (on) { return pot(110, 150) + plant(110, 150, 82, { leaves: 4, flower: true }) + cat(278, 168, 0.95, {}) + '<path class="f-bowl ol" d="M186 184 h38 l-5 9 h-28Z"/>' + (on ? '' : '<circle class="f-kibble ol thin" cx="196" cy="182" r="4"/><circle class="f-kibble ol thin" cx="205" cy="180" r="4"/><circle class="f-kibble ol thin" cx="214" cy="182" r="4"/>'); },
      after: ['', 'The cat ate the food. Food helps it stay alive and grow. Without food, it would become weak and die.'] },
    { id: 'air', name: 'Needs air', text: 'Living things need <b>air</b> to survive. A cat breathes in air. A plant needs air too, even though we cannot see it.', btn: ['Watch the cat breathe', 'Stop'],
      draw: function (on) { return pot(110, 150) + plant(110, 150, 82, { leaves: 4, flower: true }) + cat(268, 167, 1, { breathe: on }) + (on ? '<path class="airflow" d="M196 140 q-12 -4 -22 2 M196 150 q-14 0 -24 6"/>' : ''); },
      after: ['', 'See its body go up and down? The cat is breathing in air. Without air, it would die in a few minutes.'] },
    { id: 'grow', name: 'Grows', text: 'Living things <b>grow</b>: they get bigger over time. A seed grows into a plant. A kitten grows into a cat.', slider: true },
    { id: 'resp', name: 'Responds', text: 'Living things <b>respond</b>: they react to changes around them, such as a touch, a sound or light.', btns: [['touch', 'Touch the touch-me-not plant'], ['clap', 'Clap your hands near the cat']] },
    { id: 'repro', name: 'Reproduces', text: 'Living things <b>reproduce</b>: they make young of their own kind. A plant makes seeds that grow into new plants. A cat has kittens.', btn: ['Wait some months', 'Go back'],
      draw: function (on) {
        return on
          ? pot(80, 150) + plant(80, 150, 82, { leaves: 4, pods: true }) + seedling(142, 193, 1.1) + seedling(164, 193, 0.9) + cat(285, 167, 1, {}) + cat(226, 181, 0.45, {}) + cat(336, 181, 0.45, {})
          : pot(80, 150) + plant(80, 150, 82, { leaves: 4, flower: true }) + cat(285, 167, 1, {});
      },
      after: ['', 'The plant made seeds, and young plants grew from them. The cat had kittens. Each one made young of its own kind.'] }
  ];
  var charSel = null, charSeen = {}, charOn = {}, growStage = 0, respShow = null;
  var GROW = [
    { p: bean(110, 146, 0.7), k: 0.5, lab: 'seed and new-born kitten' },
    { p: seedling(110, 150, 1.3), k: 0.65, lab: 'young plant and kitten' },
    { p: plant(110, 150, 56, { leaves: 2, leafLen: 16 }), k: 0.85, lab: 'bigger plant and young cat' },
    { p: plant(110, 150, 96, { leaves: 4, flower: true }), k: 1.1, lab: 'adult plant and adult cat' }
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
      svg = pot(110, 150) + g.p + cat(275, 193 - 26 * g.k, g.k, {});
      h += '<label class="slide"><span>Time passes →</span><input type="range" min="0" max="3" step="1" value="' + growStage + '" id="growRange" aria-label="Time passes" aria-valuetext="' + g.lab + '"></label>';
      msg = '<b>Now:</b> ' + g.lab + '.';
    } else if (c.btns) {
      svg = touchMeNot(100, 80, respShow === 'touch') + T(100, 212, 'touch-me-not plant', 'sm') + cat(275, 167, 1, { turn: respShow === 'clap' }) + (respShow === 'clap' ? soundLines(296, 96) + T(330, 84, 'clap!', 'sm') : '');
      if (respShow === 'touch') svg += '<path class="f-finger ol" d="M164 108 H128 C121 108 121 98 128 98 H164Z"/><path class="nail" d="M129 100 q-4 3 0 6"/>' + T(150, 90, 'touch', 'sm');
      h += '<div class="row">' + c.btns.map(function (b) { return '<button type="button" class="btn small" data-r="' + b[0] + '" aria-pressed="' + (respShow === b[0]) + '">' + b[1] + '</button>'; }).join('') + '</div>';
      msg = respShow === 'touch' ? 'The touch is a change. The plant reacts by folding its leaves. <b>It responds.</b>'
        : respShow === 'clap' ? 'The sound is a change. The cat reacts by turning its head. <b>It responds.</b>' : '';
    } else {
      var on = !!charOn[c.id];
      svg = c.draw(on);
      h += '<div class="row"><button type="button" class="btn small" data-t="1" aria-pressed="' + on + '">' + c.btn[on ? 1 : 0] + '</button></div>';
      msg = c.after[on ? 1 : 0];
    }
    $('#charPanel').innerHTML = h + '<div class="stage char-stage"><svg viewBox="0 0 360 220" role="img" aria-label="' + esc(c.name) + '"><rect class="f-backdrop" x="0" y="0" width="360" height="220" rx="10"/><path class="ground" d="M10 193 H350"/>' + svg + '</svg></div><p class="stage-msg" aria-live="polite">' + msg + '</p>';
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
      case 'flowering': return '<path class="ground" d="M10 162 H230"/>' + pot(120, 120) + plant(120, 120, 82, { leaves: 4, flower: true }) + plant(118, 120, 52, { leaves: 0, flower: true, lean: -34 });
      case 'nonflowering': {
        var s = '<path class="ground" d="M10 150 H230"/>', fr = [[-50, .95], [-18, 1], [16, 1.02], [48, .9]];
        fr.forEach(function (f) {
          var a = f[0] * Math.PI / 180, L = 95 * f[1], ex = 150 + Math.sin(a) * L, ey = 150 - Math.cos(a) * L, cx = 150 + Math.sin(a) * L * .5 + 8, cy = 150 - Math.cos(a) * L * .6;
          s += '<path class="stem thin" d="M150 150 Q' + n(cx) + ' ' + n(cy) + ' ' + n(ex) + ' ' + n(ey) + '"/>';
          for (var t = .22; t < .95; t += .15) {
            var u = 1 - t, px = u * u * 150 + 2 * u * t * cx + t * t * ex, py = u * u * 150 + 2 * u * t * cy + t * t * ey, ln = 15 * (1 - t * .6), dir = f[0] - 90;
            s += leaf(px, py, ln, 4.6, dir - 65, 'f-fern thin') + leaf(px, py, ln, 4.6, dir + 245, 'f-fern thin');
          }
        });
        s += '<path class="f-moss ol" d="M22 150 q4 -16 12 -14 q6 -14 14 -4 q8 -10 14 2 q10 -2 10 16Z"/>';
        for (var i = 0; i < 6; i++) s += '<path class="stem thin" d="M' + (32 + i * 6) + ' 142 v-' + (8 + (i % 3) * 4) + '"/><circle class="f-mosscap" cx="' + (32 + i * 6) + '" cy="' + (134 - (i % 3) * 4) + '" r="1.8"/>';
        return s + T(48, 166, 'moss', 'sm') + T(150, 166, 'fern', 'sm');
      }
      case 'mammal': return '<path class="ground" d="M10 140 H230"/>' + cat(140, 98, 1.6, {}) + T(120, 162, 'fur all over its body', 'sm');
      case 'bird': return '<path class="branch" d="M20 124 C80 118 160 120 225 112"/>' + bird(118, 72, 2.2) + T(120, 160, 'feathers, beak, 2 wings, 2 legs', 'sm');
      case 'fish': {
        var sc = '';
        for (var r = 0; r < 3; r++) for (var c = 0; c < 4; c++) sc += '<path class="scale" d="M' + (96 + c * 12 + (r % 2) * 6) + ' ' + (62 + r * 10) + ' q5 4 0 9"/>';
        return '<path class="f-water" d="M0 30 H240 V150 H0Z" opacity=".35"/>' +
          '<path class="f-fin ol" d="M146 66 C166 48 190 42 198 46 C190 62 190 88 198 104 C190 108 166 100 146 84Z"/><path class="finline" d="M160 66 L192 52 M162 75 L192 75 M160 84 L192 98"/>' +
          '<path class="f-fin ol" d="M92 52 C102 32 126 32 136 56Z"/><path class="f-fin ol" d="M100 94 C104 110 116 112 124 98Z"/>' +
          '<path class="f-fish ol" d="M54 75 C64 48 118 44 150 62 C160 68 160 82 150 88 C118 106 64 102 54 75Z"/>' + sc +
          '<path class="gill" d="M80 60 Q72 75 80 90"/><circle class="f-eyew ol thin" cx="68" cy="70" r="6"/><circle class="f-pupil" cx="67" cy="70" r="3"/><path class="mouth" d="M55 77 q4 1 6 -1"/>' +
          T(120, 140, 'scales and fins; lives in water', 'sm');
      }
      case 'amphibian': return '<path class="f-pad ol" d="M30 128 C30 112 210 112 210 128 C210 140 30 140 30 128Z"/>' +
        '<ellipse class="f-frog dk ol" cx="80" cy="112" rx="26" ry="13"/><ellipse class="f-frog dk ol" cx="160" cy="112" rx="26" ry="13"/>' +
        '<ellipse class="f-frog ol" cx="120" cy="96" rx="42" ry="30"/><ellipse class="f-frogbelly" cx="120" cy="108" rx="25" ry="14"/>' +
        '<circle class="f-frog dk" cx="104" cy="86" r="4"/><circle class="f-frog dk" cx="140" cy="82" r="3"/><circle class="f-frog dk" cx="132" cy="96" r="2.5"/>' +
        '<path class="f-frog ol" d="M96 118 l-4 10 h14 l-4 -10Z M144 118 l-4 10 h14 l-4 -10Z"/>' +
        '<circle class="f-frog ol" cx="98" cy="66" r="13"/><circle class="f-frog ol" cx="142" cy="66" r="13"/><circle class="f-eyew" cx="98" cy="65" r="8"/><circle class="f-eyew" cx="142" cy="65" r="8"/>' +
        '<ellipse class="f-pupil" cx="98" cy="65" rx="5" ry="3"/><ellipse class="f-pupil" cx="142" cy="65" rx="5" ry="3"/><path class="mouth" d="M96 92 Q120 104 144 92"/>' +
        T(120, 158, 'moist, smooth skin, no scales', 'sm');
      case 'reptile': {
        var dots = '';
        for (var i = 0; i < 9; i++) dots += '<ellipse class="f-lizdk" cx="' + (66 + i * 13) + '" cy="' + (88 - i * .6) + '" rx="3.2" ry="2.2"/>';
        return '<path class="f-rock ol" d="M20 130 C24 110 70 104 120 106 C170 104 214 110 220 130Z"/>' +
          '<path class="limb-o" d="M168 82 L178 64 L188 60 M168 94 L178 112 L190 114 M104 86 L94 66 L84 62 M104 98 L94 116 L82 118"/>' +
          '<path class="limb-i" d="M168 82 L178 64 L188 60 M168 94 L178 112 L190 114 M104 86 L94 66 L84 62 M104 98 L94 116 L82 118"/>' +
          '<path class="f-liz ol" d="M18 96 C50 100 76 92 100 88 C126 84 152 80 172 80 C190 76 208 80 214 88 C208 96 190 100 172 96 C152 98 126 100 100 98 C76 96 50 104 18 96Z"/>' + dots +
          '<circle class="f-pupil" cx="200" cy="84" r="2.4"/>' + T(120, 152, 'dry, scaly skin', 'sm');
      }
      case 'insect': return '<path class="legfar" d="M150 94 L156 116 L164 118 M142 96 L138 118 L144 120 M128 90 L96 76 L90 120"/>' +
        '<path class="f-wing ol" d="M134 72 C110 62 80 64 60 76 C84 72 110 74 134 80Z"/>' +
        '<path class="f-ins ol" d="M58 84 C60 72 92 70 132 74 L132 96 C92 100 62 96 58 84Z"/><path class="seg" d="M76 74 v22 M92 72 v26 M108 72 v26"/>' +
        '<path class="f-ins dk ol" d="M130 70 C140 63 160 63 166 72 L166 95 C158 101 140 101 130 97Z"/>' +
        '<path class="f-ins ol" d="M164 70 C176 61 196 67 198 82 C198 95 185 101 170 97 L164 95Z"/><ellipse class="f-pupil" cx="184" cy="77" rx="4" ry="5"/><path class="antenna" d="M184 66 C190 46 200 34 214 28 M180 66 C182 48 188 36 198 28"/>' +
        '<path class="f-ins dk ol" d="M138 92 C124 84 104 74 90 72 C86 72 85 78 89 80 C104 84 122 92 134 98Z"/><path class="legnear" d="M90 76 L84 120 L76 122"/>' +
        '<path class="legnear" d="M158 96 L166 116 L174 118 M148 98 L146 118 L152 120"/>' +
        '<path class="brace" d="M60 106 v4 h70 v-4 M132 106 v4 h32 v-4 M166 106 v4 h32 v-4 M95 110 v8 M148 110 v20 M182 110 v8"/>' +
        T(95, 132, 'abdomen', 'sm') + T(148, 146, 'thorax', 'sm') + T(190, 132, 'head', 'sm') + T(120, 166, '3 body parts, 6 legs, wings', 'sm');
      case 'mould': {
        var sp = function (x, y, r) { return '<circle class="f-mould" cx="' + x + '" cy="' + y + '" r="' + r + '"/><circle class="fuzz" cx="' + x + '" cy="' + y + '" r="' + (r + 2) + '"/><circle class="f-mouldw" cx="' + (x - r * .3) + '" cy="' + (y - r * .3) + '" r="' + n(r * .35) + '"/>'; };
        return '<path class="f-crust ol" d="M44 140 V66 C44 34 80 26 120 26 C160 26 196 34 196 66 V140Z"/><path class="f-bread" d="M54 132 V68 C54 44 84 36 120 36 C156 36 186 44 186 68 V132Z"/>' +
          sp(92, 70, 15) + sp(110, 84, 9) + sp(152, 106, 13) + sp(80, 110, 7) + sp(140, 60, 5) + T(120, 160, 'mould growing on old bread', 'sm');
      }
      case 'mushroom': return '<path class="f-soilg ol" d="M10 140 C60 128 180 128 230 140 V150 H10Z"/>' + mushroom(100, 136, 2) + mushroom(165, 136, 1.2) + T(120, 164, 'mushrooms', 'sm');
      case 'yeast': {
        var cells = '<circle class="f-scope ol" cx="176" cy="74" r="50"/>';
        [[160, 58, 0], [190, 64, 30], [170, 92, -20], [198, 92, 10]].forEach(function (c) { cells += '<ellipse class="f-yeast ol thin" cx="' + c[0] + '" cy="' + c[1] + '" rx="11" ry="8" transform="rotate(' + c[2] + ' ' + c[0] + ' ' + c[1] + ')"/>'; });
        cells += '<circle class="f-yeast ol thin" cx="173" cy="51" r="4.5"/>';
        return '<path class="f-bowl ol" d="M14 96 H112 C110 124 92 138 63 138 C34 138 16 124 14 96Z"/><path class="f-dough ol" d="M20 96 C20 60 106 60 106 96Z"/>' +
          '<circle class="f-bubble" cx="50" cy="84" r="4"/><circle class="f-bubble" cx="72" cy="76" r="5"/><circle class="f-bubble" cx="88" cy="88" r="3.5"/>' +
          '<path class="look-line" d="M96 80 L128 72"/>' + cells + T(63, 156, 'dough rises', 'sm') + T(176, 140, 'yeast (magnified)', 'sm');
      }
      case 'bacteria': {
        var b = '<circle class="f-scope ol" cx="164" cy="76" r="56"/>';
        [[140, 56, 20], [178, 96, -30], [190, 60, 60], [150, 100, 0]].forEach(function (r) { b += '<rect class="f-bact ol thin" x="' + (r[0] - 11) + '" y="' + (r[1] - 4) + '" width="22" height="8" rx="4" transform="rotate(' + r[2] + ' ' + r[0] + ' ' + r[1] + ')"/>'; });
        [[128, 82], [134, 88], [196, 84], [168, 40], [174, 44]].forEach(function (c) { b += '<circle class="f-bact ol thin" cx="' + c[0] + '" cy="' + c[1] + '" r="4"/>'; });
        var scope = '<path class="f-scopebody ol" d="M24 140 H84 V132 H24Z"/><path class="f-scopebody ol" d="M62 132 V96 C62 80 54 70 48 62 L56 56 C64 66 72 80 72 98 V132Z"/>' +
          '<rect class="f-scopebody ol" x="30" y="30" width="14" height="40" rx="3" transform="rotate(-25 37 50)"/><rect class="f-stage ol" x="26" y="100" width="40" height="6" rx="2"/>';
        return scope + '<path class="look-line" d="M50 40 L108 60"/>' + b + T(120, 162, 'seen through a microscope', 'sm');
      }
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
          h = '<div class="vgrid"><div class="stage"><svg viewBox="0 0 240 170" role="img" aria-label="' + esc(s.name) + '">' + pic(s.id) + '</svg></div>' +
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

  $$('details[open]').forEach(function (d) { d.removeAttribute('open'); });
  go(fromHash(), false);
})();

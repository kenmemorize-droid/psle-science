/* Stroking with the opposite pole: stroke lab, compass test, pair picker, questions. */
(function () {
  'use strict';
  var P = window.PSLE;
  var NS = 'http://www.w3.org/2000/svg';
  var REDUCE = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function el(name, attrs, parent) {
    var n = document.createElementNS(NS, name), st = '';
    for (var k in attrs) {
      if (!Object.prototype.hasOwnProperty.call(attrs, k) || attrs[k] == null) continue;
      var v = String(attrs[k]);
      if ((k === 'fill' || k === 'stroke' || k === 'font-family') && v.indexOf('var(') === 0) st += k + ':' + v + ';';
      else n.setAttribute(k, v);
    }
    if (st) n.setAttribute('style', st + (n.getAttribute('style') || ''));
    if (parent) parent.appendChild(n);
    return n;
  }
  function txt(parent, x, y, s, attrs) {
    var a = { x: x, y: y, 'text-anchor': 'middle', 'dominant-baseline': 'middle', 'font-family': 'var(--f-label)', 'font-size': 15, fill: 'var(--ink)' };
    for (var k in (attrs || {})) a[k] = attrs[k];
    var t = el('text', a, parent); t.textContent = s; return t;
  }
  function poleColor(p) { return p === 'N' ? 'var(--npole)' : 'var(--spole)'; }
  function other(p) { return p === 'N' ? 'S' : 'N'; }
  function arrowLeft(parent, x1, x2, y) {
    el('line', { x1: x1, y1: y, x2: x2, y2: y, stroke: 'var(--ink)', 'stroke-width': 2.5, 'stroke-dasharray': '7 5' }, parent);
    el('polygon', { points: x2 + ',' + y + ' ' + (x2 + 11) + ',' + (y - 7) + ' ' + (x2 + 11) + ',' + (y + 7), fill: 'var(--ink)' }, parent);
  }

  /* ---------- 1. the stroke lab ---------- */
  (function () {
    var svg = document.getElementById('labSvg'); if (!svg) return;
    var BX = 120, BY = 190, BW = 300, BH = 50, X0 = 400, X1 = 140, LIFT = 40;
    var START = [40, 200, 300, 110, 250, 20, 160, 330, 75, 215, 285, 130];
    var pole = 'S', strokes = 0, busy = false, magnetised = null, compassDone = false;

    el('rect', { x: BX, y: BY, width: BW, height: BH, rx: 6, fill: 'var(--card)', stroke: 'var(--stroke)', 'stroke-width': 2 }, svg);
    txt(svg, BX + BW / 2, BY + BH + 24, 'steel bar', { 'font-size': 15, fill: 'var(--muted)' });

    var doms = [];
    START.forEach(function (a, i) {
      var cx = BX + 25 + (i % 6) * 50, cy = i < 6 ? BY + 14 : BY + 36;
      var g = el('g', {}, svg);
      el('rect', { x: cx - 17, y: cy - 7, width: 17, height: 14, fill: 'var(--spole)' }, g);
      el('rect', { x: cx, y: cy - 7, width: 17, height: 14, fill: 'var(--npole)' }, g);
      el('rect', { x: cx - 17, y: cy - 7, width: 34, height: 14, fill: 'none', stroke: 'var(--stroke)', 'stroke-width': 1.5 }, g);
      doms.push({ g: g, cx: cx, cy: cy, ang: a, start: a, done: false });
    });
    function drawDoms() { doms.forEach(function (d) { d.g.setAttribute('transform', 'rotate(' + d.ang + ' ' + d.cx + ' ' + d.cy + ')'); }); }
    drawDoms();

    var endL = el('g', { opacity: 0 }, svg), endR = el('g', { opacity: 0 }, svg);
    function endLabel(g, cx) {
      el('circle', { cx: cx, cy: BY + BH / 2, r: 19, fill: 'var(--card)', stroke: 'var(--stroke)', 'stroke-width': 2 }, g);
      return txt(g, cx, BY + BH / 2 + 1, '', { 'font-size': 20, 'font-weight': '700', fill: '#fff' });
    }
    var tL = endLabel(endL, BX - 28), tR = endLabel(endR, BX + BW + 28);

    var arrG = el('g', {}, svg);
    arrowLeft(arrG, X0 + 10, X1 - 10, 66);
    txt(arrG, (X0 + X1) / 2, 44, 'stroke direction: right to left', { 'font-size': 16 });

    var magG = el('g', {}, svg);
    var mTop = el('rect', { x: -18, y: BY - 100, width: 36, height: 50 }, magG);
    var mBot = el('rect', { x: -18, y: BY - 50, width: 36, height: 50 }, magG);
    el('rect', { x: -18, y: BY - 100, width: 36, height: 100, fill: 'none', stroke: 'var(--stroke)', 'stroke-width': 2 }, magG);
    var mTopT = txt(magG, 0, BY - 75, '', { 'font-size': 18, 'font-weight': '700', fill: '#fff' });
    var mBotT = txt(magG, 0, BY - 25, '', { 'font-size': 18, 'font-weight': '700', fill: '#fff' });
    function paintMagnet() {
      mBot.setAttribute('style', 'fill:' + poleColor(pole)); mTop.setAttribute('style', 'fill:' + poleColor(other(pole)));
      mBotT.textContent = pole; mTopT.textContent = other(pole);
    }
    function placeMagnet(x, lift) { magG.setAttribute('transform', 'translate(' + x + ' ' + (-lift) + ')'); }
    paintMagnet(); placeMagnet(X0, LIFT);

    var cmp = el('g', {}, svg), CCX = 42, CCY = BY + BH / 2, CR = 28;
    el('circle', { cx: CCX, cy: CCY, r: CR, fill: 'var(--card)', stroke: 'var(--stroke)', 'stroke-width': 2 }, cmp);
    var needle = el('g', {}, cmp);
    el('polygon', { points: CCX + ',' + (CCY - 22) + ' ' + (CCX - 7) + ',' + CCY + ' ' + (CCX + 7) + ',' + CCY, fill: 'var(--npole)', stroke: 'var(--stroke)', 'stroke-width': 2, 'stroke-linejoin': 'round' }, needle);
    el('polygon', { points: CCX + ',' + (CCY + 22) + ' ' + (CCX - 7) + ',' + CCY + ' ' + (CCX + 7) + ',' + CCY, fill: 'var(--needle-s)', stroke: 'var(--stroke)', 'stroke-width': 2, 'stroke-linejoin': 'round' }, needle);
    txt(cmp, CCX, CCY + CR + 20, 'compass', { 'font-size': 14, fill: 'var(--muted)' });
    var needleAng = 0;
    function setNeedle(a) { needleAng = a; needle.setAttribute('transform', 'rotate(' + a + ' ' + CCX + ' ' + CCY + ')'); }

    function tween(dur, step, done) {
      if (REDUCE) dur = 1;
      var t0 = null;
      function f(ts) {
        if (t0 == null) t0 = ts;
        var u = Math.min(1, (ts - t0) / dur);
        step(u);
        if (u < 1) requestAnimationFrame(f); else if (done) done();
      }
      requestAnimationFrame(f);
    }
    function target() { return pole === 'S' ? 180 : 0; }
    function diff(a, t) { var d = ((t - a) % 360 + 540) % 360 - 180; return d; }
    function allAligned() {
      var t = target();
      return doms.every(function (d) { return Math.abs(diff(d.ang, t)) < 10; });
    }

    var $ = function (id) { return document.getElementById(id); };
    var btnStroke = $('btnStroke'), btnCompass = $('btnCompass'), btnReset = $('btnReset');
    function updateText() {
      $('pillStrokes').textContent = 'Strokes: ' + strokes;
      $('pillPoles').textContent = magnetised ? 'Poles: left end ' + magnetised.left + ', right end ' + magnetised.right : 'Poles: none yet';
      var m = $('labMsg');
      if (!strokes) { m.innerHTML = 'Press <b>Stroke once</b>. Every stroke goes from right to left.'; return; }
      if (!magnetised) { m.innerHTML = 'The tiny magnets are lining up, but not all of them yet. Keep stroking in the same direction with the same pole.'; return; }
      m.innerHTML = 'All the tiny magnets point the same way. The stroke finished at the <b>left</b> end, and you used the <b>' + pole + '</b> pole, so the left end is <b>' + magnetised.left + '</b>: the <b>opposite</b> pole.' + (compassDone ? '' : ' Now test the left end with the compass.');
    }
    function setLabels() {
      if (!magnetised) { endL.setAttribute('opacity', 0); endR.setAttribute('opacity', 0); return; }
      endL.setAttribute('opacity', 1); endR.setAttribute('opacity', 1);
      tL.textContent = magnetised.left; tR.textContent = magnetised.right;
      tL.setAttribute('style', 'fill:#fff'); tR.setAttribute('style', 'fill:#fff');
      var cs = endL.getElementsByTagName('circle');
      cs[0].setAttribute('style', 'fill:' + poleColor(magnetised.left) + ';stroke:var(--stroke)');
      endR.getElementsByTagName('circle')[0].setAttribute('style', 'fill:' + poleColor(magnetised.right) + ';stroke:var(--stroke)');
    }
    function lock(b) { busy = b; btnStroke.disabled = b; btnReset.disabled = b; $('poleS').disabled = b; $('poleN').disabled = b; btnCompass.disabled = b || !magnetised; }

    function strokeOnce() {
      if (busy) return;
      lock(true);
      magnetised = null; setLabels(); compassDone = false; setNeedle(0);
      doms.forEach(function (d) { d.done = false; });
      placeMagnet(X0, 0);
      tween(950, function (u) {
        var x = X0 + (X1 - X0) * u; placeMagnet(x, 0);
        doms.forEach(function (d) {
          if (!d.done && x <= d.cx + 6) { d.done = true; var t = target(); d.ang += diff(d.ang, t) * 0.5; if (Math.abs(diff(d.ang, t)) < 6) d.ang = t; }
        });
        drawDoms();
      }, function () {
        strokes++;
        tween(260, function (u) { placeMagnet(X1, LIFT * u); }, function () {
          tween(520, function (u) { placeMagnet(X1 + (X0 - X1) * u, LIFT); }, function () {
            magnetised = allAligned() ? { left: pole === 'S' ? 'N' : 'S', right: pole === 'S' ? 'S' : 'N' } : null;
            setLabels(); lock(false); updateText();
            if (P && P.announce) { try { P.announce($('labMsg').textContent); } catch (e) {} }
          });
        });
      });
    }
    function compassTest() {
      if (busy || !magnetised) return;
      lock(true);
      var from = needleAng, to = magnetised.left === 'S' ? 90 : -90;
      tween(700, function (u) { setNeedle(from + (to - from) * u); }, function () {
        compassDone = true; lock(false);
        var m = $('labMsg');
        m.innerHTML = magnetised.left === 'S'
          ? 'The needle\'s N end is <b>pulled towards</b> the left end, because unlike poles attract. So the left end is <b>S</b>.'
          : 'The needle\'s N end is <b>pushed away</b> from the left end, because like poles repel. So the left end is <b>N</b>.';
      });
    }
    function reset() {
      if (busy) return;
      doms.forEach(function (d) { d.ang = d.start; d.done = false; });
      drawDoms(); strokes = 0; magnetised = null; compassDone = false; setNeedle(0); setLabels(); placeMagnet(X0, LIFT); updateText(); lock(false);
    }
    function choose(p) {
      if (busy) return;
      pole = p; paintMagnet();
      $('poleS').setAttribute('aria-pressed', p === 'S'); $('poleN').setAttribute('aria-pressed', p === 'N');
      $('labMsg').innerHTML = 'Using the <b>' + p + '</b> pole. Keep stroking the same bar, from right to left.';
    }
    btnStroke.addEventListener('click', strokeOnce);
    btnCompass.addEventListener('click', compassTest);
    btnReset.addEventListener('click', reset);
    $('poleS').addEventListener('click', function () { choose('S'); });
    $('poleN').addEventListener('click', function () { choose('N'); });
    updateText();
  })();

  /* ---------- 2. pair picker ---------- */
  (function () {
    var list = document.getElementById('pairList'), panel = document.getElementById('pairPanel'); if (!list) return;
    var SETS = { A: { pole: 'S', left: 'S' }, B: { pole: 'S', left: 'N' }, C: { pole: 'N', left: 'S' }, D: { pole: 'N', left: 'N' } };
    var picked = [];

    function miniSetup(pole) {
      var s = el('svg', { viewBox: '0 0 220 110', role: 'img', 'aria-label': 'Magnet with its ' + pole + ' pole on the steel bar, stroking from right to left' });
      el('rect', { x: 20, y: 58, width: 180, height: 26, rx: 4, fill: 'var(--card)', stroke: 'var(--stroke)', 'stroke-width': 2 }, s);
      el('rect', { x: 148, y: 6, width: 28, height: 26, fill: poleColor(other(pole)) }, s);
      el('rect', { x: 148, y: 32, width: 28, height: 26, fill: poleColor(pole) }, s);
      el('rect', { x: 148, y: 6, width: 28, height: 52, fill: 'none', stroke: 'var(--stroke)', 'stroke-width': 2 }, s);
      txt(s, 162, 19, other(pole), { fill: '#fff', 'font-size': 20, 'font-weight': '700' });
      txt(s, 162, 45, pole, { fill: '#fff', 'font-size': 20, 'font-weight': '700' });
      arrowLeft(s, 150, 40, 98);
      return s;
    }
    function miniOut(left) {
      var s = el('svg', { viewBox: '0 0 220 110', role: 'img', 'aria-label': 'Steel bar with ' + left + ' at the left end and ' + other(left) + ' at the right end' });
      el('rect', { x: 20, y: 40, width: 180, height: 30, rx: 4, fill: 'var(--card)', stroke: 'var(--stroke)', 'stroke-width': 2 }, s);
      txt(s, 42, 56, left, { 'font-size': 26, 'font-weight': '700', fill: poleColor(left) });
      txt(s, 178, 56, other(left), { 'font-size': 26, 'font-weight': '700', fill: poleColor(other(left)) });
      return s;
    }
    ['A', 'B', 'C', 'D'].forEach(function (k) {
      var b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-pressed', 'false'); b.setAttribute('data-k', k);
      b.setAttribute('aria-label', 'Set-up ' + k + ': magnet ' + SETS[k].pole + ' pole, left end of the bar becomes ' + SETS[k].left);
      b.className = 'pairbtn';
      var l = document.createElement('span'); l.className = 'pl'; l.textContent = k; b.appendChild(l);
      b.appendChild(miniSetup(SETS[k].pole)); b.appendChild(miniOut(SETS[k].left));
      var sl = document.createElement('span'); sl.className = 'sel'; sl.textContent = ''; b.appendChild(sl);
      b.addEventListener('click', function () {
        var i = picked.indexOf(k);
        if (i >= 0) picked.splice(i, 1); else { picked.push(k); if (picked.length > 2) picked.shift(); }
        render();
      });
      list.appendChild(b);
    });

    function row(ok, text) {
      return '<div class="checkrow ' + (ok ? 'ok' : 'no') + '"><b class="v">' + (ok ? '✓ Yes' : '✗ No') + '</b> ' + text + '</div>';
    }
    function render() {
      var bs = list.querySelectorAll('.pairbtn');
      for (var i = 0; i < bs.length; i++) {
        var k = bs[i].getAttribute('data-k'), on = picked.indexOf(k) >= 0;
        bs[i].setAttribute('aria-pressed', on); bs[i].querySelector('.sel').textContent = on ? '✓ picked' : '';
      }
      if (picked.length < 2) { panel.innerHTML = '<p class="note-s">' + (picked.length ? 'Pick one more set-up.' : 'Tap two set-ups to compare them.') + '</p>'; return; }
      var a = SETS[picked[0]], b = SETS[picked[1]], A = picked[0], B = picked[1];
      var c1 = a.pole !== b.pole, c2 = a.left !== b.left;
      var ra = other(a.pole) === a.left, rb = other(b.pole) === b.left;
      var h = '<h3>Checks for ' + A + ' and ' + B + '</h3>';
      h += row(c1, 'Is a <b>different pole</b> of the magnet used? (' + A + ': ' + a.pole + ', ' + B + ': ' + b.pole + ')');
      h += row(c2, 'Are the <b>outcomes opposite</b> at the left end? (' + A + ': ' + a.left + ', ' + B + ': ' + b.left + ')');
      h += row(ra && rb, 'Does each outcome follow the rule you found, that the end where the stroke finishes (the left end) gets the <b>opposite</b> pole to the one used? (' + A + ': ' + (ra ? 'yes' : 'no') + ', ' + B + ': ' + (rb ? 'yes' : 'no') + ')');
      var all = c1 && c2 && ra && rb, why;
      if (!c1) why = 'the same pole was used, so nothing was changed to test her conclusion.';
      else if (!c2) why = 'the pole was changed but the bar\'s poles did not swap, so this contradicts her conclusion.';
      else why = 'one of the outcomes does not follow the stroke rule, so it cannot be trusted as a result of stroking in this way.';
      h += all ? '<p class="verdict ok">✓ ' + A + ' and ' + B + ' support her conclusion. The only thing changed is the pole of the magnet, and the poles of the bar swap.</p>'
               : '<p class="verdict no">✗ ' + A + ' and ' + B + ' do not support her conclusion: ' + why + '</p>';
      panel.innerHTML = h;
    }
    render();
  })();

  P.Q.set(document.getElementById('qs'), P.data.questions, {});
})();

/* P3 Living things lab (sample): four interaction types on one idea.
   1 Mystery case · 2 Predict then test · 3 Care simulation · 4 Group sprint, then a brief-feedback quick check.
   Activity state is in memory; scored questions go through PSLE.Q. */
(function () {
  'use strict';
  var P = window.PSLE, $ = P.$, $$ = P.$$, esc = P.esc;
  /* this sample is designed light-only: show it in the lab palette whatever the saved choice (the choice itself is not changed) */
  document.documentElement.setAttribute('data-theme', 'lab');

  /* ---------- shared bits ---------- */
  var ICON = {
    need: '<path d="M12 3c3 4 5 7 5 10a5 5 0 0 1-10 0c0-3 2-6 5-10z"/>',
    grow: '<path d="M4 20h16"/><path d="M7 16l4-4 3 3 5-6"/><path d="M15 9h4v4"/>',
    resp: '<circle cx="12" cy="12" r="2.5"/><path d="M7.5 7.5a6.4 6.4 0 0 0 0 9M16.5 7.5a6.4 6.4 0 0 1 0 9M4.6 4.6a10.5 10.5 0 0 0 0 14.8M19.4 4.6a10.5 10.5 0 0 1 0 14.8"/>',
    repro: '<circle cx="7" cy="12" r="3.5"/><circle cx="17" cy="8" r="2.5"/><circle cx="17" cy="16" r="2.5"/><path d="M10.5 11l4-2M10.5 13l4 2"/>',
    water: '<path d="M12 3c3 4 5 7 5 10a5 5 0 0 1-10 0c0-3 2-6 5-10z"/>',
    food: '<path d="M4 13h16a8 8 0 0 1-16 0z"/><circle cx="9" cy="10" r="1.6"/><circle cx="13" cy="9" r="1.6"/><circle cx="16" cy="11" r="1.4"/>',
    air: '<path d="M3 9h11a3 3 0 1 0-3-3"/><path d="M3 15h15a3 3 0 1 1-3 3"/><path d="M3 12h7"/>',
    wheel: '<circle cx="12" cy="12" r="8"/><path d="M12 4v16M4 12h16M6.3 6.3l11.4 11.4M17.7 6.3L6.3 17.7"/>',
    lamp: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z"/>'
  };
  function icon(k, cls) { return '<svg class="ico' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true">' + ICON[k] + '</svg>'; }
  function grid(w, h) {
    return '<defs><pattern id="g' + w + '" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" class="gridln"/></pattern></defs>' +
      '<rect width="' + w + '" height="' + h + '" fill="url(#g' + w + ')" class="gridbg"/>';
  }
  function tag(x, y, s) { return '<text class="tagtxt" x="' + x + '" y="' + y + '">' + s + '</text>'; }
  function txt(x, y, s, cls) { return '<text class="vt' + (cls ? ' ' + cls : '') + '" x="' + x + '" y="' + y + '" text-anchor="middle">' + s + '</text>'; }

  /* ---------- tabs ---------- */
  var tabs = $$('.lab-tab'), panels = $$('.lab-panel'), cur = 'case', leave = {};
  function show(id) {
    if (leave[cur] && cur !== id) leave[cur]();
    cur = id;
    panels.forEach(function (p) { p.hidden = p.id !== id; });
    tabs.forEach(function (t) { var on = t.getAttribute('data-tab') === id; t.classList.toggle('cur', on); t.setAttribute('aria-current', on ? 'page' : 'false'); });
    try { if (history.replaceState) history.replaceState(null, '', '#' + id); } catch (e) { /* file:// */ }
  }
  $('#labTabs').addEventListener('click', function (e) { var b = e.target.closest('[data-tab]'); if (b) show(b.getAttribute('data-tab')); });

  /* =================================================================
     1 · Mystery case
     ================================================================= */
  var TESTS = [
    { id: 'need', name: 'Needs water, food, air?' },
    { id: 'grow', name: 'Grows by itself?' },
    { id: 'resp', name: 'Responds?' },
    { id: 'repro', name: 'Reproduces?' }
  ];
  var SPECS = [
    { id: 'A', name: 'Specimen A', look: 'small, hard, brown', live: true, real: 'a bean seed',
      res: { need: [1, 'Given water and air, it swells up.'], grow: [1, 'A root and a shoot come out and get longer.'], resp: [1, 'The young shoot bends towards light.'], repro: [1, 'The plant it becomes makes new seeds.'] } },
    { id: 'B', name: 'Specimen B', look: 'hard, white, sparkly', live: false, real: 'a salt crystal',
      res: { need: [0, 'Water, food and air make no difference.'], grow: [0, 'It gets bigger in salty water, but only because salt sticks on. It does not grow by itself.'], resp: [0, 'Light, touch, warmth: no reaction.'], repro: [0, 'It never makes young of its own kind.'] } },
    { id: 'C', name: 'Specimen C', look: 'fine, pale powder', live: true, real: 'yeast',
      res: { need: [1, 'In warm water with sugar, its food, it makes bubbles.'], grow: [1, 'Under a microscope, each tiny cell gets bigger.'], resp: [1, 'Warm water: lots of bubbles. Cold water: very few.'], repro: [1, 'Each cell buds off new yeast cells.'] } }
  ];
  var caseSel = 'A', caseRun = {}, caseLast = {}, verdict = {};
  SPECS.forEach(function (s) { caseRun[s.id] = []; });
  function spec(id) { return SPECS.filter(function (s) { return s.id === id; })[0]; }

  function drawSpec(id, test) {
    var s = grid(320, 200) + tag(12, 20, 'SPECIMEN ' + id) + '<path class="scalebar" d="M262 186h40M262 182v8M302 182v8"/>' + tag(266, 178, '1 cm');
    if (id === 'A') {
      s += '<ellipse class="c-dish" cx="160" cy="160" rx="90" ry="12"/>';
      if (test === 'grow' || test === 'resp') {
        s += '<path class="c-root draw" d="M164 156 C170 170 166 180 172 192"/>';
        s += test === 'grow'
          ? '<path class="c-shoot draw d2" d="M158 146 C156 120 160 100 158 84"/><path class="c-leaf pop d3" d="M158 86 C144 76 136 82 134 90 C144 92 152 90 158 86Z"/><path class="c-leaf pop d3" d="M158 86 C172 76 180 82 182 90 C172 92 164 90 158 86Z"/>'
          : '<polygon class="c-beam" points="0,40 0,110 150,92 150,72"/><path class="c-shoot draw d2" d="M158 146 C158 120 150 100 128 88"/><path class="c-leaf pop d3" d="M130 88 C118 76 110 80 106 86 C116 92 124 92 130 88Z"/>' + tag(14, 34, 'LIGHT');
      }
      if (test === 'repro') {
        s += '<path class="c-shoot draw" d="M160 154 C160 120 162 80 160 40"/>';
        [[146, 120, -1], [174, 100, 1], [146, 78, -1]].forEach(function (l) { s += '<path class="c-leaf pop d2" d="M160 ' + l[1] + ' q' + (l[2] * 22) + ' -12 ' + (l[2] * 30) + ' -2 q' + (l[2] * -14) + ' 8 ' + (l[2] * -30) + ' 2Z"/>'; });
        s += '<path class="c-pod pop d3" d="M162 52 q14 4 14 30 q-8 -4 -14 -30Z"/>';
        [[210, 156], [228, 158], [246, 156]].forEach(function (p, i) { s += '<ellipse class="c-seed pop d' + (4 + i) + '" cx="' + p[0] + '" cy="' + p[1] + '" rx="8" ry="5"/>'; });
        s += txt(228, 140, 'new seeds', 'sm');
      } else {
        var sw = test === 'need' ? ' swell' : '';
        s += '<g class="' + sw + '"><path class="c-seed" d="M138 152 C136 134 152 128 162 136 C172 128 188 134 186 152 C184 166 140 168 138 152Z"/><ellipse class="c-hilum" cx="162" cy="139" rx="6" ry="2.4"/></g>';
        if (test === 'need') [130, 160, 192].forEach(function (x, i) { s += '<path class="c-drop drip d' + (i + 1) + '" d="M' + x + ' 40c4 6 7 10 7 14a7 7 0 0 1-14 0c0-4 3-8 7-14z"/>'; });
      }
    } else if (id === 'B') {
      var big = test === 'grow';
      s += '<g class="' + (big ? 'enlarge' : '') + '" style="transform-origin:160px 130px"><polygon class="c-cry1" points="160,90 200,110 160,130 120,110"/><polygon class="c-cry2" points="120,110 160,130 160,172 120,152"/><polygon class="c-cry3" points="160,130 200,110 200,152 160,172"/></g>';
      if (big) {
        [[40, 40], [280, 50], [60, 170], [270, 160], [160, 30]].forEach(function (p, i) { s += '<rect class="c-salt fly d' + (i + 1) + '" x="' + (p[0] - 3) + '" y="' + (p[1] - 3) + '" width="6" height="6" style="--dx:' + (160 - p[0]) + 'px;--dy:' + (125 - p[1]) + 'px"/>'; });
        s += txt(160, 196, 'salt sticks on from the water', 'sm');
      }
      if (test === 'need') s += '<path class="c-drop fadeout" d="M70 70c4 6 7 10 7 14a7 7 0 0 1-14 0c0-4 3-8 7-14z"/>' + txt(160, 196, 'no change', 'sm');
      if (test === 'resp') s += '<polygon class="c-beam" points="0,40 0,120 120,120 120,96"/>' + tag(14, 34, 'LIGHT') + txt(160, 196, 'no reaction', 'sm');
      if (test === 'repro') s += '<rect class="ghost" x="226" y="104" width="56" height="56" rx="6"/><path class="nope" d="M242 120l24 24M266 120l-24 24"/>' + txt(254, 176, 'no young', 'sm');
    } else {
      if (test === 'grow' || test === 'repro') {
        s += '<circle class="c-lens" cx="160" cy="110" r="74"/>' + tag(196, 40, 'MICROSCOPE');
        s += test === 'grow'
          ? '<ellipse class="c-cell enlarge" cx="160" cy="110" rx="26" ry="20"/>'
          : '<ellipse class="c-cell" cx="150" cy="116" rx="28" ry="22"/><circle class="c-cell bud" cx="184" cy="92" r="13"/>';
      } else if (test === 'resp') {
        [[100, 'WARM', 8], [220, 'COLD', 2]].forEach(function (j) {
          s += '<rect class="c-jar" x="' + (j[0] - 34) + '" y="70" width="68" height="100" rx="10"/><rect class="c-liquid" x="' + (j[0] - 30) + '" y="110" width="60" height="56" rx="6"/>' + tag(j[0] - 18, 62, j[1]);
          for (var b = 0; b < j[2]; b++) s += '<circle class="c-bub rise d' + (b % 6 + 1) + '" cx="' + (j[0] - 18 + (b * 7) % 36) + '" cy="160" r="' + (3 + b % 3) + '"/>';
        });
      } else {
        s += '<rect class="c-jar" x="110" y="60" width="100" height="116" rx="14"/>';
        if (test === 'need') {
          s += '<rect class="c-liquid" x="116" y="100" width="88" height="70" rx="8"/>';
          for (var i = 0; i < 9; i++) s += '<circle class="c-bub rise d' + (i % 6 + 1) + '" cx="' + (126 + (i * 11) % 68) + '" cy="162" r="' + (3 + i % 3) + '"/>';
          s += '<rect class="c-sugar drop-in" x="220" y="40" width="16" height="16" rx="3"/>' + txt(228, 32, 'sugar', 'sm');
        }
        for (var k = 0; k < 14; k++) s += '<circle class="c-grain" cx="' + (124 + (k * 13) % 72) + '" cy="' + (166 - (k % 3) * 4) + '" r="3"/>';
      }
    }
    return s;
  }
  function paintCase() {
    var sp = spec(caseSel), runs = caseRun[caseSel];
    $('#caseSpecs').innerHTML = SPECS.map(function (s) {
      var v = verdict[s.id], done = v && v.ok;
      return '<button type="button" class="spec-btn' + (s.id === caseSel ? ' cur' : '') + '" data-spec="' + s.id + '" aria-pressed="' + (s.id === caseSel) + '">' +
        '<span class="spec-id">' + s.id + '</span><span class="spec-look">' + s.look + '</span>' + (done ? '<span class="stamp">✓ solved</span>' : '') + '</button>';
    }).join('');
    $('#caseSvg').innerHTML = drawSpec(caseSel, caseLast[caseSel]);
    $('#caseTests').innerHTML = TESTS.map(function (t) {
      var ran = runs.indexOf(t.id) >= 0;
      return '<button type="button" class="test-btn' + (ran ? ' ran' : '') + '" data-test="' + t.id + '">' + icon(t.id) + '<span>' + t.name + '</span>' + (ran ? '<span class="tick">done</span>' : '') + '</button>';
    }).join('');
    $('#caseEvidence').innerHTML = runs.length ? '<h4 class="mini">Evidence</h4><ul class="ev">' + runs.map(function (id) {
      var r = sp.res[id], t = TESTS.filter(function (x) { return x.id === id; })[0];
      return '<li class="' + (r[0] ? 'yes' : 'no') + '"><span class="ev-badge">' + (r[0] ? '✓ Yes' : '✗ No') + '</span><span><b>' + t.name + '</b> ' + r[1] + '</span></li>';
    }).join('') + '</ul>' : '<p class="muted">No tests yet.</p>';
    var v = verdict[caseSel], h = '';
    if (runs.length >= 2) {
      h = '<div class="verdict"><span class="vq">Your verdict for ' + sp.name + ':</span>' +
        ['Living', 'Non-living'].map(function (lab, i) { return '<button type="button" class="btn" data-v="' + (i === 0 ? 1 : 0) + '" aria-pressed="' + (v ? String((v.pick === 1) === (i === 0)) : 'false') + '">' + lab + '</button>'; }).join('') + '</div>';
      if (v) h += v.ok
        ? '<p class="fbline ok">✓ <b>Case closed.</b> It was ' + sp.real + '. ' + (sp.live ? 'It passed every test you ran.' : 'It failed the tests. Getting bigger alone does not make it living.') + '</p>'
        : '<p class="fbline no">✗ <b>Look at your evidence again.</b> ' + (sp.live ? 'Every result so far is a yes.' : 'A living thing must pass all the tests.') + (runs.length < 4 ? ' Run another test.' : '') + '</p>';
    } else h = '<p class="muted small">Run at least 2 tests to give a verdict.</p>';
    $('#caseVerdict').innerHTML = h;
    var solved = SPECS.filter(function (s) { return verdict[s.id] && verdict[s.id].ok; }).length;
    $('#caseScore').innerHTML = '<span class="score-pill">Cases solved: ' + solved + ' / 3</span>' + (solved === 3 ? ' <span class="muted">All solved. Try Predict next.</span>' : '');
  }
  $('#caseSpecs').addEventListener('click', function (e) { var b = e.target.closest('[data-spec]'); if (b) { caseSel = b.getAttribute('data-spec'); paintCase(); } });
  $('#caseTests').addEventListener('click', function (e) {
    var b = e.target.closest('[data-test]'); if (!b) return;
    var id = b.getAttribute('data-test'), r = caseRun[caseSel];
    if (r.indexOf(id) < 0) r.push(id);
    caseLast[caseSel] = id; paintCase();
  });
  $('#caseVerdict').addEventListener('click', function (e) {
    var b = e.target.closest('[data-v]'); if (!b) return;
    var pick = +b.getAttribute('data-v'), sp = spec(caseSel);
    verdict[caseSel] = { pick: pick, ok: (pick === 1) === sp.live };
    paintCase();
  });
  paintCase();

  /* =================================================================
     2 · Predict, then test
     ================================================================= */
  var ROUNDS = [
    { title: 'Round 1 · The plant in the box', setup: 'A young plant sits in a closed box. Light gets in through one hole. You wait 5 days.',
      opts: ['It grows straight up.', 'It bends towards the hole.', 'It stops growing.'], ans: 1, unit: 'Day', steps: 5,
      result: 'It bends towards the light. <b>Plants respond to light.</b>' },
    { title: 'Round 2 · The snail', setup: 'A snail is crawling. You gently touch its feelers.',
      opts: ['It pulls its feelers in.', 'Nothing happens.', 'It grows bigger.'], ans: 0, unit: 'Second', steps: 3,
      result: 'It pulls its feelers in. <b>Animals respond to touch.</b>' },
    { title: 'Round 3 · The kitten', setup: 'A kitten gets water, food and air every day for 6 months.',
      opts: ['It stays the same size.', 'It has kittens straight away.', 'It grows bigger.'], ans: 2, unit: 'Month', steps: 6,
      result: 'It grows bigger. <b>Living things grow.</b>' }
  ];
  var pr = 0, prPick = null, prDone = false, prHist = [], prTimer = null, prTick = 0;
  function drawRound(i, after, t) {
    var s = grid(480, 220);
    if (i === 0) {
      s += '<rect class="box" x="120" y="30" width="240" height="170" rx="6"/><rect class="hole" x="356" y="70" width="10" height="30"/>' +
        '<polygon class="c-beam" points="366,70 366,100 200,150 200,120"/>' + tag(380, 64, 'LIGHT') + '<path class="arrow" d="M440 85h-60M388 79l-8 6 8 6"/>' +
        '<path class="pot" d="M210 196h60l-6-30h-48z"/><rect class="potrim" x="206" y="160" width="68" height="8" rx="2"/>';
      if (!after) s += '<path class="c-shoot" d="M240 160v-34"/><path class="c-leaf" d="M240 130 q-14 -10 -22 -4 q8 8 22 4Z"/><path class="c-leaf" d="M240 130 q14 -10 22 -4 q-8 8 -22 4Z"/>';
      else s += '<path class="c-shoot draw" d="M240 160 C240 120 262 92 300 82"/><path class="c-leaf pop d2" d="M298 82 q-6 -16 -18 -16 q2 12 18 16Z"/><path class="c-leaf pop d2" d="M272 104 q-18 -4 -24 6 q12 6 24 -6Z"/>';
    } else if (i === 1) {
      var shrink = after ? ' retract' : '';
      s += '<path class="ground2" d="M20 190h440"/>' +
        '<path class="snailbody" d="M130 188 C130 170 170 168 250 170 C290 170 320 160 334 150 C346 144 356 150 352 164 C346 182 320 188 300 188Z"/>' +
        '<g class="feelers' + shrink + '" style="transform-origin:338px 150px"><path class="feeler" d="M336 150 L330 112 M344 150 L356 114"/><circle class="eyeball" cx="330" cy="110" r="5"/><circle class="eyeball" cx="356" cy="112" r="5"/></g>' +
        '<circle class="shell" cx="220" cy="140" r="42"/><path class="spiral" d="M220 140 m0 -6 a6 6 0 1 1 -6 6 a12 12 0 1 1 12 12 a20 20 0 1 1 -20 -20 a30 30 0 1 1 30 30"/>' +
        '<path class="finger' + (after ? ' poke' : '') + '" d="M430 100 H370 C362 100 362 112 370 112 H430Z"/>';
    } else {
      var k = after ? 0.55 + 0.45 * Math.min(1, t / 6) : 0.55;
      s += '<path class="ground2" d="M20 192h440"/>' + '<g transform="translate(240 192) scale(' + k.toFixed(2) + ')">' +
        '<path class="cat-tail" d="M56 -54 C86 -60 96 -98 80 -116"/><rect class="catb" x="-60" y="-80" width="124" height="54" rx="27"/>' +
        '<rect class="catl" x="-50" y="-34" width="14" height="34" rx="6"/><rect class="catl" x="-26" y="-34" width="14" height="34" rx="6"/><rect class="catl" x="22" y="-34" width="14" height="34" rx="6"/><rect class="catl" x="44" y="-34" width="14" height="34" rx="6"/>' +
        '<circle class="catb" cx="-66" cy="-94" r="30"/><path class="catb" d="M-92 -110 L-94 -140 L-72 -120Z M-62 -122 L-42 -140 L-44 -110Z"/><circle class="cateye" cx="-76" cy="-98" r="4"/><circle class="cateye" cx="-56" cy="-98" r="4"/></g>' +
        '<path class="ruler" d="M440 192V40"/>';
      for (var m = 0; m <= 6; m++) s += '<path class="rulertick" d="M434 ' + (192 - m * 25) + 'h12"/>';
    }
    if (after) s += '<rect class="counter" x="10" y="12" width="98" height="28" rx="14"/>' + '<text class="countertxt" x="59" y="31" text-anchor="middle">' + ROUNDS[i].unit + ' ' + t + '</text>';
    return s;
  }
  function paintPredict() {
    var R = ROUNDS[pr];
    $('#prTitle').textContent = R.title; $('#prSetup').textContent = R.setup;
    $('#prInstr').style.display = prDone ? 'none' : '';
    $('#prSvg').innerHTML = drawRound(pr, prDone, prTick);
    $('#prOpts').innerHTML = R.opts.map(function (o, i) {
      var cls = prDone ? (i === R.ans ? ' right' : (i === prPick ? ' wrong' : ' dim')) : (i === prPick ? ' sel' : '');
      return '<button type="button" class="pr-opt' + cls + '" data-p="' + i + '"' + (prDone ? ' disabled' : '') + ' aria-pressed="' + (i === prPick) + '">' +
        (prDone && i === R.ans ? '✓ ' : prDone && i === prPick ? '✗ ' : '') + o + '</button>';
    }).join('') + (prDone ? '' : '<button type="button" class="btn primary" id="prGo"' + (prPick == null ? ' disabled' : '') + '>Run the test ▶</button>');
    var h = '';
    if (prDone && prTick >= R.steps) {
      var ok = prPick === R.ans;
      h = '<p class="fbline ' + (ok ? 'ok' : 'no') + '">' + (ok ? '✓ <b>Your prediction was right.</b> ' : '✗ <b>Not what you predicted.</b> ') + R.result + '</p>' +
        '<div class="actions">' + (pr < ROUNDS.length - 1 ? '<button type="button" class="btn primary" id="prNext">Next round →</button>' : '<button type="button" class="btn" id="prAgain">Play again</button>') + '</div>';
    }
    $('#prResult').innerHTML = h;
    $('#prTrack').innerHTML = ROUNDS.map(function (r, i) {
      var v = prHist[i]; return '<span class="dot' + (v === true ? ' ok' : v === false ? ' no' : i === pr ? ' cur' : '') + '">' + (v === true ? '✓' : v === false ? '✗' : i + 1) + '</span>';
    }).join('') + '<span class="muted small">' + prHist.filter(Boolean).length + ' of ' + ROUNDS.length + ' predicted right</span>';
  }
  function runTest() {
    var R = ROUNDS[pr]; prDone = true; prTick = 0; prHist[pr] = prPick === R.ans;
    clearInterval(prTimer);
    prTick = 1; paintPredict();
    prTimer = setInterval(function () { prTick++; paintPredict(); if (prTick >= R.steps) clearInterval(prTimer); }, P.reduced ? 120 : 500);
  }
  $('#prOpts').addEventListener('click', function (e) {
    if (e.target.id === 'prGo') { runTest(); return; }
    var b = e.target.closest('[data-p]'); if (b && !prDone) { prPick = +b.getAttribute('data-p'); paintPredict(); }
  });
  $('#prResult').addEventListener('click', function (e) {
    if (e.target.id === 'prNext') { pr++; prPick = null; prDone = false; prTick = 0; paintPredict(); }
    if (e.target.id === 'prAgain') { pr = 0; prPick = null; prDone = false; prTick = 0; prHist = []; paintPredict(); }
  });
  leave.predict = function () { clearInterval(prTimer); if (prDone) prTick = ROUNDS[pr].steps; };
  paintPredict();

  /* =================================================================
     3 · Simulation: hamster care
     ================================================================= */
  var ITEMS = [
    { id: 'water', name: 'Water bottle', need: true },
    { id: 'food', name: 'Food bowl', need: true },
    { id: 'air', name: 'Air holes in lid', need: true },
    { id: 'wheel', name: 'Exercise wheel', need: false },
    { id: 'lamp', name: 'Sunlight lamp', need: false }
  ];
  var cage = { water: true, food: true, air: true, wheel: true, lamp: false }, simTimer = null, simDay = 0, simHealth = 100, simState = 'idle', simRuns = [], found = {};
  function drawCage(tired) {
    var s = grid(320, 220);
    s += '<rect class="cagefloor" x="20" y="176" width="280" height="24" rx="4"/>';
    for (var x = 30; x <= 290; x += 20) s += '<path class="bar" d="M' + x + ' 44V176"/>';
    s += '<rect class="lid" x="16" y="30" width="288" height="16" rx="4"/>';
    if (cage.air) for (var h = 0; h < 10; h++) s += '<circle class="airhole" cx="' + (44 + h * 26) + '" cy="38" r="3.5"/>';
    else s += tag(120, 26, 'NO AIR HOLES');
    if (cage.lamp) s += '<path class="lamp" d="M40 46 v10 h-12 l-6 14 h36 l-6 -14 h-12"/><polygon class="glow" points="22,70 58,70 90,170 -10,170"/>';
    if (cage.wheel) { s += '<circle class="wheel" cx="236" cy="128" r="40"/><circle class="wheelhub" cx="236" cy="128" r="5"/><path class="spoke" d="M236 88v80M196 128h80M208 100l56 56M264 100l-56 56"/><path class="stand" d="M236 128l-20 48M236 128l20 48"/>'; }
    if (cage.water) s += '<rect class="bottle" x="282" y="54" width="18" height="70" rx="6"/><rect class="waterlvl" x="285" y="74" width="12" height="46" rx="4"/><path class="spout" d="M291 124v18h-10"/>';
    if (cage.food) s += '<path class="bowl" d="M50 176h56l-6-16H56z"/><circle class="pellet" cx="66" cy="158" r="4"/><circle class="pellet" cx="78" cy="156" r="4"/><circle class="pellet" cx="90" cy="158" r="4"/>';
    var ham = '<ellipse class="hbody" cx="0" cy="0" rx="34" ry="24"/><ellipse class="hbelly" cx="-6" cy="8" rx="20" ry="12"/>' +
      '<circle class="hbody" cx="-26" cy="-18" r="9"/><circle class="hear" cx="-26" cy="-18" r="4.5"/><circle class="hbody" cx="-2" cy="-22" r="8"/><circle class="hear" cx="-2" cy="-22" r="4"/>' +
      (tired ? '<path class="heye-c" d="M-26 -4 q4 3 8 0"/>' : '<circle class="heye" cx="-22" cy="-5" r="3.4"/><circle class="hglint" cx="-21" cy="-6" r="1"/>') +
      '<circle class="hnose" cx="-34" cy="2" r="3"/><ellipse class="hfoot" cx="-16" cy="24" rx="6" ry="3"/><ellipse class="hfoot" cx="12" cy="24" rx="6" ry="3"/>';
    s += '<g transform="translate(150 ' + (tired ? 160 : 152) + ')' + (tired ? ' scale(1 .9)' : '') + '"><g class="' + (tired ? 'hamster tired' : 'hamster hop') + '">' + ham + '</g></g>';
    return s;
  }
  function paintSim() {
    $('#simSvg').innerHTML = drawCage(simState === 'weak');
    $('#simItems').innerHTML = ITEMS.map(function (it) {
      return '<button type="button" class="item-btn' + (cage[it.id] ? ' on' : '') + '" data-item="' + it.id + '" aria-pressed="' + cage[it.id] + '"' + (simState === 'running' ? ' disabled' : '') + '>' +
        icon(it.id) + '<span>' + it.name + '</span><span class="sw">' + (cage[it.id] ? 'IN' : 'OUT') + '</span></button>';
    }).join('');
    var bar = $('#simBar'); bar.style.width = simHealth + '%'; bar.className = simHealth > 60 ? 'good' : simHealth > 25 ? 'mid' : 'low';
    $('#simDay').textContent = simState === 'idle' ? 'Ready' : 'Day ' + simDay + ' · health ' + Math.round(simHealth) + '%';
    $('#simRun').disabled = simState === 'running';
    $('#simRun').textContent = simState === 'idle' ? '▶ Run 10 days' : '↻ Run again';
    var goals = ['water', 'food', 'air'];
    $('#simLog').innerHTML = '<h4 class="mini">Find what it needs</h4><ul class="goals">' + goals.map(function (g) {
      return '<li class="' + (found[g] ? 'yes' : '') + '"><span class="ev-badge">' + (found[g] ? '✓' : '○') + '</span> Test without the ' + (g === 'air' ? 'air holes' : g === 'water' ? 'water bottle' : 'food bowl') + ', everything else in</li>';
    }).join('') + '</ul>' + (goals.every(function (g) { return found[g]; })
      ? '<p class="fbline ok">✓ <b>You found it.</b> A hamster needs <b>water, food and air</b>. The lamp and the wheel are not needs.</p>' : '') +
      (simRuns.length ? '<div class="scroll"><table class="data runs"><thead><tr><th scope="col">Run</th>' + ITEMS.map(function (i) { return '<th scope="col">' + i.name.split(' ')[0] + '</th>'; }).join('') + '<th scope="col">Result</th></tr></thead><tbody>' +
        simRuns.map(function (r, n) { return '<tr><th scope="row">' + (n + 1) + '</th>' + ITEMS.map(function (i) { return '<td>' + (r.cage[i.id] ? '✓' : '—') + '</td>'; }).join('') + '<td class="rowname">' + r.res + '</td></tr>'; }).join('') + '</tbody></table></div>' : '');
  }
  function endRun(msg, ok) {
    clearInterval(simTimer); simState = ok ? 'done' : 'weak';
    var missing = ITEMS.filter(function (i) { return i.need && !cage[i.id]; }).map(function (i) { return i.id; });
    var extrasOff = ITEMS.filter(function (i) { return !i.need && !cage[i.id]; }).length, extrasOn = ITEMS.filter(function (i) { return !i.need && cage[i.id]; }).length;
    if (missing.length === 1) found[missing[0]] = true;
    simRuns.push({ cage: JSON.parse(JSON.stringify(cage)), res: ok ? '✓ healthy' : '✗ weak: no ' + missing.join(', no ') });
    var tip = missing.length > 1 ? '<p class="muted small">Tip: take out one thing at a time. Then you know which one mattered.</p>' : '';
    var extra = ok && (extrasOff || extrasOn) ? ' The ' + ITEMS.filter(function (i) { return !i.need; }).map(function (i) { return i.name.toLowerCase(); }).join(' and the ') + ' made no difference.' : '';
    $('#simMsg').innerHTML = '<p class="fbline ' + (ok ? 'ok' : 'no') + '">' + msg + extra + '</p>' + tip;
    paintSim();
  }
  $('#simItems').addEventListener('click', function (e) {
    var b = e.target.closest('[data-item]'); if (!b || simState === 'running') return;
    var id = b.getAttribute('data-item'); cage[id] = !cage[id];
    simState = 'idle'; simDay = 0; simHealth = 100; $('#simMsg').innerHTML = ''; paintSim();
  });
  $('#simRun').addEventListener('click', function () {
    clearInterval(simTimer); simDay = 0; simHealth = 100; simState = 'running'; $('#simMsg').innerHTML = ''; paintSim();
    if (!cage.air) {
      simHealth = 5; simDay = 0;
      setTimeout(function () { endRun('✗ <b>No air!</b> Without air, it would be in danger within minutes. Open the air holes.', false); }, P.reduced ? 50 : 700);
      return;
    }
    var weakDay = !cage.water ? 3 : !cage.food ? 6 : 99;
    simTimer = setInterval(function () {
      simDay++;
      if (weakDay < 99) simHealth = Math.max(8, 100 - (simDay / weakDay) * 85);
      if (simDay >= weakDay) {
        var need = !cage.water ? 'water' : 'food';
        endRun('✗ <b>By day ' + simDay + ' it is weak.</b> It needs ' + need + '. Put it back in!', false); return;
      }
      if (simDay >= 10) { endRun('✓ <b>Day 10: healthy.</b> It had water, food and air.', true); return; }
      paintSim();
    }, P.reduced ? 80 : 420);
  });
  leave.sim = function () { if (simState === 'running') { clearInterval(simTimer); simState = 'idle'; simDay = 0; simHealth = 100; paintSim(); } };
  paintSim();

  /* =================================================================
     4 · Group sprint
     ================================================================= */
  var DECKS = {
    l1: { name: 'Level 1 · 4 groups', groups: ['Plants', 'Animals', 'Fungi', 'Bacteria'], cards: [
      ['sunflower', 'has flowers', 0], ['fern', 'leaves, no flowers', 0], ['moss', 'tiny leaves', 0], ['mango tree', 'leaves, trunk, roots', 0], ['grass', 'thin leaves, roots', 0],
      ['bat', 'fur, wings', 1], ['penguin', 'feathers, cannot fly', 1], ['sea turtle', 'dry, scaly skin', 1], ['ant', '6 legs', 1], ['frog', 'moist, smooth skin', 1], ['goldfish', 'scales, fins', 1], ['snake', 'scaly skin, no legs', 1],
      ['mushroom', 'grows on damp wood', 2], ['mould', 'fuzzy patch on old bread', 2], ['yeast', 'makes bread dough rise', 2],
      ['bacteria in yoghurt', 'seen only with a microscope', 3], ['rod-shaped cells', 'seen only with a microscope', 3]] },
    l2: { name: 'Level 2 · animal groups', groups: ['Mammals', 'Birds', 'Fish', 'Amphibians', 'Reptiles', 'Insects'], cards: [
      ['dog', 'fur', 0], ['bat', 'fur, it flies', 0], ['sparrow', 'feathers, beak', 1], ['penguin', 'feathers, cannot fly', 1], ['goldfish', 'scales, fins', 2],
      ['frog', 'moist, smooth skin', 3], ['toad', 'moist skin, no scales', 3], ['lizard', 'dry, scaly skin', 4], ['sea turtle', 'dry, scaly skin, lives in the sea', 4], ['snake', 'dry, scaly skin, no legs', 4],
      ['grasshopper', '6 legs, 3 body parts', 5], ['ant', '6 legs, 3 body parts, no wings', 5], ['butterfly', '6 legs, 3 body parts, wings', 5]] }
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
      '<span class="streak' + (sp.streak >= 3 ? ' hot' : '') + '">Streak ' + sp.streak + (sp.streak >= 3 ? ' · ×2' : '') + '</span><span class="muted small">' + Math.ceil(left) + 's</span></div>';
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
      '<p class="sp-big">' + c[0] + '</p><p class="sp-hint">' + c[1] + '</p>' + (flash ? '<p class="sp-flash">' + flash.msg + '</p>' : '') + '</div>';
    $('#spAnswers').innerHTML = D.groups.map(function (g, i) { return '<button type="button" class="sp-ans" data-g="' + i + '"' + (sp.lock ? ' disabled' : '') + '>' + g + '</button>'; }).join('');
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
      var sec = document.querySelector('.hud-row .small'); if (sec) sec.textContent = Math.ceil(sp.time) + 's';
    }, 250);
  }
  function answer(g) {
    if (!sp || !sp.live || sp.lock) return;
    var D = DECKS[deck], c = sp.q[sp.i % sp.q.length], ok = g === c[2];
    if (ok) {
      sp.streak++; sp.right++; sp.score += 10 * (sp.streak >= 3 ? 2 : 1); sp.lock = true;
      paintSprint({ cls: 'ok', msg: '✓ ' + D.groups[c[2]] });
      setTimeout(function () { sp.lock = false; sp.i++; if (sp.live) paintSprint(); }, 420);
    }
    else {
      sp.streak = 0; sp.lives--; sp.lock = true;
      var line = c[0] + ' → ' + D.groups[c[2]] + ' (' + c[1] + ')';
      sp.misses.push(line);
      paintSprint({ cls: 'no', msg: '✗ ' + line });
      setTimeout(function () {
        sp.lock = false; sp.i++;
        if (sp.lives <= 0) { sp.live = false; clearInterval(spTimer); }
        paintSprint();
      }, 1500);
    }
  }
  $('#spModes').addEventListener('click', function (e) { var b = e.target.closest('[data-deck]'); if (b && !(sp && sp.live)) { deck = b.getAttribute('data-deck'); sp = null; paintSprint(); } });
  $('#spStage').addEventListener('click', function (e) { if (e.target.id === 'spStart') startSprint(); });
  $('#spAnswers').addEventListener('click', function (e) { var b = e.target.closest('[data-g]'); if (b) answer(+b.getAttribute('data-g')); });
  leave.sprint = function () { if (sp && sp.live) { clearInterval(spTimer); sp = null; paintSprint(); } };
  paintSprint();

  /* =================================================================
     Quick check (brief feedback)
     ================================================================= */
  P.Q.set($('#qs'), P.data.questions || [], { brief: true });

  /* close the syllabus panel; open on the tab named in the hash */
  $$('details[open]').forEach(function (d) { d.removeAttribute('open'); });
  var h = (location.hash || '').slice(1);
  show(panels.some(function (p) { return p.id === h; }) ? h : 'case');
})();

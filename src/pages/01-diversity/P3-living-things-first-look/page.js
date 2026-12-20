/* P3 Living things: first look. Seven teaching scenes with hands-on activities, then a group-sprint finale.
   1 Observe · 2 Characteristics · 3 Hamster care (needs) · 4 Predict (grow, respond) · 5 Mystery case (infer)
   6 Groups · 7 Care · Finale: group sprint + recap. Activity state is in memory; scored answers go through PSLE.Q. */
(function () {
  'use strict';
  var P = window.PSLE, $ = P.$, $$ = P.$$, esc = P.esc;
  var PAGE = 'P3-living-things-first-look';
  /* light, clean look: show this page in the lab palette (the saved palette choice is not changed) */
  document.documentElement.setAttribute('data-theme', 'lab');

  function T(x, y, s, cls, anchor) { return '<text class="lbl' + (cls ? ' ' + cls : '') + '" x="' + x + '" y="' + y + '" text-anchor="' + (anchor || 'middle') + '">' + s + '</text>'; }
  function qById(id) { return (P.data.questions || []).filter(function (q) { return q.id === PAGE + '.' + id; })[0]; }
  function qset(host, ids) {
    var list = ids.map(qById).filter(Boolean);
    if (list.length) P.Q.set($(host), list, { brief: true });
  }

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

  /* ---------- specimen pictures for sprint cards (flat, viewBox 0 0 120 90) ---------- */
  function E(cx, cy, rx, ry, f, extra) { return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="' + f + '"' + (extra || '') + '/>'; }
  function C(cx, cy, r, f, extra) { return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + f + '"' + (extra || '') + '/>'; }
  function Pa(d, f, extra) { return '<path d="' + d + '" fill="' + f + '"' + (extra || '') + '/>'; }
  function St(d, s, w, extra) { return '<path d="' + d + '" fill="none" stroke="' + s + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"' + (extra || '') + '/>'; }
  function scopeView(inner) { return C(60, 45, 36, '#F0F9FF', ' stroke="#334155" stroke-width="3"') + inner + St('M86 71 l14 14', '#334155', 5); }
  var ART = {
    sunflower: function () {
      var s = St('M60 88 V40', '#15803D', 4) + Pa('M60 70 C46 62 40 66 38 72 C46 74 54 74 60 70Z', '#22C55E') + Pa('M60 58 C74 50 80 54 82 60 C74 62 66 62 60 58Z', '#22C55E');
      for (var i = 0; i < 12; i++) s += E(60, 16, 4.5, 10, '#FACC15', ' transform="rotate(' + i * 30 + ' 60 28)"');
      return s + C(60, 28, 9, '#78350F') + C(57, 25, 1.6, '#A16207') + C(63, 29, 1.6, '#A16207') + C(59, 32, 1.4, '#A16207');
    },
    fern: function () {
      var s = '';
      [[-30, 1], [0, 1.1], [30, .95]].forEach(function (f) {
        var a = f[0] * Math.PI / 180, L = 70 * f[1], ex = 60 + Math.sin(a) * L, ey = 88 - Math.cos(a) * L;
        s += St('M60 88 Q' + (60 + Math.sin(a) * L * .4 + 6) + ' ' + (88 - Math.cos(a) * L * .6) + ' ' + ex.toFixed(1) + ' ' + ey.toFixed(1), '#15803D', 2.4);
        for (var t = .2; t < .95; t += .13) {
          var px = 60 + (ex - 60) * t, py = 88 + (ey - 88) * t, len = 11 * (1 - t * .6);
          s += E(px - len * .6, py, len * .7, 2.6, '#22C55E', ' transform="rotate(' + (f[0] - 25) + ' ' + px.toFixed(1) + ' ' + py.toFixed(1) + ')"') + E(px + len * .6, py, len * .7, 2.6, '#16A34A', ' transform="rotate(' + (f[0] + 25) + ' ' + px.toFixed(1) + ' ' + py.toFixed(1) + ')"');
        }
      });
      return s;
    },
    moss: function () {
      var s = Pa('M14 88 C16 64 36 60 46 68 C52 54 72 54 78 66 C90 58 108 66 106 88Z', '#4D7C0F') + Pa('M24 88 C26 72 40 70 48 76 C56 66 70 68 74 78 C84 72 96 78 96 88Z', '#65A30D');
      for (var i = 0; i < 7; i++) { var x = 30 + i * 10, h = 14 + (i % 3) * 6; s += St('M' + x + ' 70 v-' + h, '#A16207', 1.6) + E(x, 70 - h, 2, 3.2, '#B45309'); }
      return s;
    },
    tree: function () {
      return Pa('M54 88 L56 58 L44 48 L48 45 L58 53 L60 40 L64 40 L65 54 L74 46 L77 49 L66 60 L68 88Z', '#92400E') +
        C(60, 32, 24, '#15803D') + C(40, 42, 16, '#16A34A') + C(80, 42, 16, '#16A34A') + C(50, 22, 14, '#22C55E') + C(72, 22, 14, '#22C55E') +
        E(44, 50, 4, 6, '#F59E0B') + E(76, 48, 4, 6, '#FBBF24') + E(62, 46, 4, 6, '#F59E0B');
    },
    grass: function () {
      var s = '';
      for (var i = 0; i < 9; i++) { var x = 20 + i * 10, h = 40 + (i * 37) % 30, bend = (i % 2 ? 1 : -1) * (6 + i % 3 * 3); s += Pa('M' + (x - 3) + ' 88 Q' + (x + bend * .3) + ' ' + (88 - h * .6) + ' ' + (x + bend) + ' ' + (88 - h) + ' Q' + (x + 2) + ' ' + (88 - h * .5) + ' ' + (x + 3) + ' 88Z', i % 2 ? '#22C55E' : '#16A34A'); }
      return s;
    },
    bat: function () {
      return Pa('M60 40 C44 24 22 22 6 34 C14 36 16 42 14 48 C22 44 28 48 30 54 C38 48 48 50 52 54Z', '#475569') +
        Pa('M60 40 C76 24 98 22 114 34 C106 36 104 42 106 48 C98 44 92 48 90 54 C82 48 72 50 68 54Z', '#475569') +
        E(60, 48, 10, 14, '#334155') + C(60, 32, 9, '#334155') + Pa('M53 28 L52 16 L58 25Z M67 28 L68 16 L62 25Z', '#334155') +
        C(57, 31, 1.8, '#FDE68A') + C(63, 31, 1.8, '#FDE68A') + St('M54 46 q6 4 12 0 M54 52 q6 4 12 0', '#64748B', 1.2);
    },
    penguin: function () {
      return E(60, 52, 22, 32, '#1E293B') + E(60, 58, 14, 24, '#F8FAFC') + C(60, 24, 14, '#1E293B') + C(55, 22, 2.4, '#fff') + C(65, 22, 2.4, '#fff') +
        Pa('M56 28 L64 28 L60 35Z', '#F97316') + Pa('M38 46 C30 56 32 68 36 74 C40 64 42 56 42 48Z', '#1E293B') + Pa('M82 46 C90 56 88 68 84 74 C80 64 78 56 78 48Z', '#1E293B') +
        E(52, 86, 7, 3, '#F97316') + E(68, 86, 7, 3, '#F97316');
    },
    turtle: function () {
      return Pa('M26 52 C14 44 6 50 4 56 C12 58 20 58 28 56Z', '#65A30D') + Pa('M94 52 C106 44 114 50 116 56 C108 58 100 58 92 56Z', '#65A30D') +
        Pa('M34 64 C24 72 22 80 26 84 C32 78 38 72 42 66Z', '#65A30D') + Pa('M86 64 C96 72 98 80 94 84 C88 78 82 72 78 66Z', '#65A30D') +
        E(60, 54, 34, 24, '#166534') + Pa('M60 34 L72 42 L72 58 L60 66 L48 58 L48 42Z', '#15803D') + St('M48 42 L34 40 M72 42 L86 40 M48 58 L34 64 M72 58 L86 64 M60 66 V78 M60 34 V30', '#14532D', 1.6) +
        C(60, 26, 9, '#65A30D') + C(57, 24, 1.6, '#0F172A');
    },
    ant: function () {
      return St('M44 48 L30 36 M44 50 L28 50 M46 52 L32 66 M58 50 L56 30 M60 52 L62 72 M62 50 L74 34', '#1C1917', 2.4) +
        E(30, 50, 10, 8, '#44403C') + E(52, 50, 10, 6, '#292524') + E(82, 50, 18, 12, '#44403C') + St('M24 44 C18 34 14 30 8 30 M28 43 C26 32 24 26 18 22', '#1C1917', 1.6) + C(26, 48, 1.8, '#fff');
    },
    frog: function () {
      return E(34, 72, 16, 8, '#15803D') + E(86, 72, 16, 8, '#15803D') + E(60, 60, 28, 20, '#22C55E') + E(60, 68, 16, 9, '#BBF7D0') +
        C(46, 40, 9, '#22C55E') + C(74, 40, 9, '#22C55E') + C(46, 39, 5.5, '#fff') + C(74, 39, 5.5, '#fff') + E(46, 39, 3.4, 2, '#0F172A') + E(74, 39, 3.4, 2, '#0F172A') +
        St('M46 58 Q60 66 74 58', '#14532D', 1.6) + C(52, 52, 2.2, '#15803D') + C(70, 50, 1.8, '#15803D');
    },
    goldfish: function () {
      return Pa('M80 44 C92 30 108 26 114 28 C108 40 108 52 114 64 C108 66 92 62 80 50Z', '#FDBA74') + Pa('M46 32 C52 18 66 18 72 32Z', '#FDBA74') +
        E(54, 46, 30, 18, '#F97316') + C(36, 42, 4, '#fff') + C(35, 42, 2, '#0F172A') + St('M44 34 Q40 46 44 58', '#C2410C', 1.4) +
        St('M56 36 q4 4 0 8 M64 38 q4 4 0 8 M56 48 q4 4 0 8 M64 50 q4 4 0 8', '#EA580C', 1.2);
    },
    snake: function () {
      return St('M14 74 C30 86 46 80 50 66 C54 52 38 40 48 28 C58 16 80 20 84 34 C88 48 74 58 84 68 C92 76 104 72 108 64', '#15803D', 12) +
        St('M14 74 C30 86 46 80 50 66 C54 52 38 40 48 28 C58 16 80 20 84 34 C88 48 74 58 84 68 C92 76 104 72 108 64', '#4ADE80', 3, ' stroke-dasharray="4 8"') +
        E(110, 61, 8, 6, '#15803D') + C(112, 58, 1.6, '#FDE68A') + St('M117 63 l4 2 m-4 -2 l4 -1', '#E11D48', 1.2);
    },
    mushroom: function () {
      return Pa('M50 88 L52 56 C52 52 68 52 68 56 L70 88Z', '#F5F5F4', ' stroke="#D6D3D1" stroke-width="1.5"') + Pa('M24 58 C24 22 96 22 96 58 C80 64 40 64 24 58Z', '#DC2626') +
        C(46, 40, 6, '#fff') + C(70, 34, 5, '#fff') + C(82, 50, 4, '#fff') + C(58, 52, 3.4, '#fff') + St('M30 58 Q60 66 90 58', '#991B1B', 1.4);
    },
    mould: function () {
      var spot = function (x, y, r) { return C(x, y, r + 3, '#86EFAC', ' opacity=".55"') + C(x, y, r, '#15803D') + C(x - r * .3, y - r * .3, r * .35, '#DCFCE7'); };
      return Pa('M18 86 V36 C18 12 42 6 60 6 C78 6 102 12 102 36 V86Z', '#C2803F') + Pa('M26 80 V38 C26 20 44 14 60 14 C76 14 94 20 94 38 V80Z', '#FDE7B0') +
        spot(46, 36, 9) + spot(58, 46, 5) + spot(76, 60, 8) + spot(40, 64, 4);
    },
    yeast: function () {
      return scopeView(E(46, 38, 10, 7.5, '#FCD34D', ' stroke="#B45309" stroke-width="1.4"') + C(55, 30, 4, '#FCD34D', ' stroke="#B45309" stroke-width="1.4"') +
        E(70, 50, 10, 7.5, '#FCD34D', ' stroke="#B45309" stroke-width="1.4" transform="rotate(30 70 50)"') + E(50, 58, 9, 7, '#FCD34D', ' stroke="#B45309" stroke-width="1.4"'));
    },
    yoghurt: function () {
      return Pa('M8 40 H44 L40 84 H12Z', '#E0F2FE') + Pa('M6 34 H46 V42 H6Z', '#38BDF8') + E(26, 34, 18, 4, '#F8FAFC') +
        St('M44 46 L62 40', '#94A3B8', 1.4, ' stroke-dasharray="3 3"') +
        C(86, 44, 28, '#F0F9FF', ' stroke="#334155" stroke-width="3"') + C(76, 36, 3.5, '#A78BFA') + C(83, 38, 3.5, '#A78BFA') + C(92, 52, 3.5, '#A78BFA') + C(80, 56, 3.5, '#A78BFA') + C(96, 34, 3.5, '#A78BFA') + C(88, 46, 3.5, '#A78BFA');
    },
    rods: function () {
      var s = '';
      [[48, 36, 20], [70, 54, -30], [74, 30, 60], [50, 58, 0], [62, 44, 80]].forEach(function (r) { s += '<rect x="' + (r[0] - 10) + '" y="' + (r[1] - 3.5) + '" width="20" height="7" rx="3.5" fill="#A78BFA" transform="rotate(' + r[2] + ' ' + r[0] + ' ' + r[1] + ')"/>'; });
      return scopeView(s);
    },
    dog: function () {
      return St('M88 46 C98 40 102 30 98 24', '#B45309', 6) + '<rect x="36" y="38" width="56" height="28" rx="14" fill="#D97706"/>' +
        '<rect x="40" y="58" width="9" height="26" rx="4" fill="#B45309"/><rect x="54" y="58" width="9" height="26" rx="4" fill="#D97706"/><rect x="72" y="58" width="9" height="26" rx="4" fill="#B45309"/><rect x="84" y="58" width="9" height="26" rx="4" fill="#D97706"/>' +
        C(30, 34, 15, '#D97706') + E(17, 38, 9, 7, '#D97706') + C(10, 36, 3.2, '#1C1917') + Pa('M34 22 C44 22 46 40 40 46 C36 40 32 32 34 22Z', '#92400E') + C(26, 30, 2.2, '#1C1917');
    },
    sparrow: function () {
      return St('M8 76 C40 70 80 72 114 66', '#78350F', 5) + St('M54 62 l-2 10 M64 62 l1 10', '#C0874A', 2) +
        Pa('M40 50 L18 42 L22 52 L16 58 L40 56Z', '#7C4A1E') + Pa('M34 52 C34 36 52 28 68 32 C80 36 86 46 80 56 C72 66 46 66 34 52Z', '#B07A44') +
        Pa('M44 58 C56 64 72 62 80 54 C72 64 52 66 44 58Z', '#EEDCBD') + Pa('M42 46 C50 36 66 38 70 48 C62 54 50 54 42 46Z', '#8A5A2E') + C(78, 32, 11, '#B07A44') + E(82, 37, 6, 4, '#EEDCBD') +
        Pa('M88 30 L98 33 L88 37Z', '#F2B33D') + C(81, 30, 2.2, '#1C1917');
    },
    toad: function () {
      return E(32, 72, 16, 8, '#854D0E') + E(88, 72, 16, 8, '#854D0E') + E(60, 60, 30, 20, '#A16207') + E(60, 68, 16, 8, '#FDE68A') +
        C(46, 42, 8, '#A16207') + C(74, 42, 8, '#A16207') + C(46, 41, 4.5, '#FACC15') + C(74, 41, 4.5, '#FACC15') + E(46, 41, 3, 1.6, '#0F172A') + E(74, 41, 3, 1.6, '#0F172A') +
        C(48, 54, 2.6, '#854D0E') + C(70, 52, 3, '#854D0E') + C(60, 48, 2, '#854D0E') + C(80, 60, 2.4, '#854D0E') + C(40, 62, 2.2, '#854D0E') + St('M46 60 Q60 66 74 60', '#713F12', 1.4);
    },
    lizard: function () {
      return St('M44 52 L36 70 L30 72 M54 52 L58 70 L64 72 M78 50 L72 68 L66 70 M88 50 L96 66 L102 66', '#4D7C0F', 4) +
        Pa('M6 60 C24 60 34 52 50 48 C66 44 86 42 98 44 C108 42 116 46 118 50 C114 54 106 56 98 54 C86 56 66 58 50 58 C34 62 20 66 6 60Z', '#65A30D') +
        C(108, 47, 1.8, '#0F172A') + St('M54 52 h3 M64 50 h3 M74 49 h3 M84 48 h3', '#3F6212', 1.6);
    },
    grasshopper: function () {
      return St('M70 56 L76 72 L82 74 M62 58 L60 74 L64 76', '#4D7C0F', 2.4) + Pa('M66 46 C50 40 30 42 18 50 C34 48 50 48 66 52Z', '#D9F99D', ' opacity=".9"') +
        Pa('M16 54 C18 46 40 44 66 46 L66 60 C40 62 18 62 16 54Z', '#84CC16') + Pa('M64 44 C72 40 84 40 88 46 L88 60 C82 64 72 64 64 60Z', '#65A30D') +
        Pa('M86 44 C94 38 106 42 108 52 C108 60 100 64 92 62 L86 60Z', '#84CC16') + E(98, 49, 3, 4, '#1C2E05') + St('M98 42 C104 28 110 20 118 16 M95 42 C96 30 100 22 106 16', '#4D7C0F', 1.4) +
        Pa('M70 56 C60 50 46 42 36 40 C33 40 32 44 35 45 C46 48 60 56 68 62Z', '#4D7C0F') + St('M36 42 L30 74 L24 76', '#3F6212', 2.6);
    },
    butterfly: function () {
      return Pa('M58 44 C44 20 18 14 12 28 C8 40 26 48 58 48Z', '#F97316') + Pa('M62 44 C76 20 102 14 108 28 C112 40 94 48 62 48Z', '#F97316') +
        Pa('M58 50 C40 52 26 60 30 74 C36 82 50 72 58 56Z', '#FB923C') + Pa('M62 50 C80 52 94 60 90 74 C84 82 70 72 62 56Z', '#FB923C') +
        C(30, 30, 5, '#1C1917') + C(90, 30, 5, '#1C1917') + C(40, 66, 3.5, '#FDE68A') + C(80, 66, 3.5, '#FDE68A') +
        E(60, 50, 3.4, 18, '#1C1917') + St('M58 33 C54 22 50 18 46 16 M62 33 C66 22 70 18 74 16', '#1C1917', 1.4);
    }
  };
  function art(id) { return '<svg class="sp-art" viewBox="0 0 120 90" aria-hidden="true">' + (ART[id] ? ART[id]() : '') + '</svg>'; }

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
    var fat = o.fat || 0;
    s += '<g' + (fat ? ' transform="translate(2 0) scale(' + (1 + .22 * fat).toFixed(3) + ' ' + (1 + .2 * fat).toFixed(3) + ') translate(-2 0)"' : '') + '>';
    s += '<path class="' + F + ' ol' + (o.breathe ? ' breathe' : '') + '" d="M-30 -2 C-30 -16 -12 -20 6 -19 C24 -18 34 -11 34 1 C34 13 22 17 4 17 C-14 17 -30 13 -30 -2Z"/>';
    s += '<path class="f-belly" d="M-22 9 C-8 15 12 15 24 8 C14 14 -10 15 -22 9Z"/>';
    if (o.toy) s += '<path class="seam" d="M-28 0 C-10 3 14 3 32 0"/><g class="key"><line x1="4" y1="-19" x2="4" y2="-30"/><ellipse cx="-3" cy="-34" rx="6" ry="4"/><ellipse cx="11" cy="-34" rx="6" ry="4"/></g>';
    else s += '<path class="stripe" d="M-6 -18 q3 6 0 11 M5 -19 q3 7 0 12 M16 -17 q3 6 0 11"/>';
    s += '</g>';
    var h = '<path class="' + F + ' ol" d="M-49 -27 L-51 -45 L-39 -34Z M-33 -34 L-21 -45 L-23 -27Z"/>' +
      (o.toy ? '' : '<path class="f-pink" d="M-47 -30 L-48 -40 L-42 -34Z M-30 -34 L-24 -40 L-25 -31Z"/>') +
      '<circle class="' + F + ' ol" cx="-36" cy="-21" r="15"/>';
    if (o.toy) h += '<circle class="f-button" cx="-42" cy="-23" r="3"/><circle class="f-button" cx="-30" cy="-23" r="3"/><path class="stitch" d="M-41 -12 h10"/>';
    else h += '<ellipse class="f-eye ol thin" cx="-42" cy="-23" rx="3.3" ry="4"/><ellipse class="f-eye ol thin" cx="-30" cy="-23" rx="3.3" ry="4"/>' +
      '<ellipse class="f-pupil" cx="-42" cy="-23" rx="1.2" ry="3"/><ellipse class="f-pupil" cx="-30" cy="-23" rx="1.2" ry="3"/>' +
      '<path class="f-pink ol thin" d="M-38.5 -16 h5 l-2.5 3Z"/><path class="mouth" d="M-36 -13 q-2 3 -5 2 M-36 -13 q2 3 5 2"/>' +
      '<path class="whisk" d="M-45 -15 l-14 -2 M-45 -13 l-13 3 M-27 -15 l12 -3"/>';
    var tv = typeof o.turn === 'number' ? o.turn : (o.turn ? 1 : 0);
    s += tv ? '<g transform="rotate(' + (-22 * tv).toFixed(1) + ' -36 -21) translate(0 ' + (-4 * tv).toFixed(1) + ')">' + h + '</g>' : h;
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
  var scenes = $$('.scene'), cur = 0, openers = {}, leave = {};
  function paintNav() {
    $('#sceneNav').innerHTML = scenes.map(function (s, i) {
      var label = i < 7 ? String(i + 1) : 'Finale';
      return '<button type="button" class="scene-pill' + (i === cur ? ' cur' : '') + (i === 7 ? ' wide' : '') + '" data-scene="' + i + '"' +
        (i === cur ? ' aria-current="step"' : '') + ' aria-label="' + (i < 7 ? 'Scene ' + (i + 1) + ': ' : '') + esc(s.getAttribute('data-title')) + '">' + label + '</button>';
    }).join('');
    $('#sceneCount').textContent = cur < 7 ? 'Scene ' + (cur + 1) + ' of 7' : 'Finale';
    $('#prevScene').disabled = cur === 0;
    $('#nextScene').disabled = cur === scenes.length - 1;
    $('#nextScene').textContent = cur === 6 ? 'Finale →' : 'Next →';
  }
  function go(i, scroll) {
    var prev = scenes[cur] && scenes[cur].id, nxt = Math.max(0, Math.min(scenes.length - 1, i));
    if (prev && leave[prev] && nxt !== cur) leave[prev]();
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
     Scene 2 · What living things do
     ================================================================= */
  /* ---------- scene 2 drawings that move ---------- */
  function lerp2(a, b, p) { return a + (b - a) * p; }
  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function seg(p, a, b) { return clamp01((p - a) / (b - a)); }
  function easeIO(p) { return p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; }
  /* a wide pot that holds a parent plant and its seedlings; y = soil level */
  function potWide(x, y, w) {
    var h = w / 2;
    return '<path class="f-pot ol" d="M' + (x - h + 4) + ' ' + (y + 8) + ' L' + (x + h - 4) + ' ' + (y + 8) + ' L' + (x + h - 10) + ' ' + (y + 42) + ' L' + (x - h + 10) + ' ' + (y + 42) + 'Z"/>' +
      '<rect class="f-potrim ol" x="' + (x - h) + '" y="' + (y - 1) + '" width="' + w + '" height="11" rx="3"/><ellipse class="f-soil" cx="' + x + '" cy="' + (y + 1) + '" rx="' + (h - 3) + '" ry="3.5"/>';
  }
  /* touch-me-not: three compound leaves; fold[i] 0 = open, 1 = folded */
  function mimosa(x, y, fold) {
    var s = '<path class="stem" d="M' + x + ' ' + (y + 96) + ' C' + (x - 2) + ' ' + (y + 60) + ' ' + (x + 2) + ' ' + (y + 30) + ' ' + x + ' ' + y + '"/>';
    [[y + 6, -1], [y + 34, 1], [y + 62, -1]].forEach(function (L, i) {
      var f = fold[i] || 0, side = L[1], ang = side < 0 ? lerp2(-150, -205, f) : lerp2(-30, 25, f);
      s += '<g transform="translate(' + x + ' ' + L[0] + ') rotate(' + ang.toFixed(1) + ')"><path class="petiole" d="M0 0 H46"/>';
      for (var k = 0; k < 6; k++) {
        var px = 14 + k * 6, open = lerp2(78, 14, f), len = 9 - k * .5;
        s += '<ellipse class="f-leaf" cx="' + px + '" cy="' + (-len / 2) + '" rx="2.4" ry="' + (len / 2).toFixed(1) + '" transform="rotate(' + (90 - open).toFixed(1) + ' ' + px + ' 0)"/>' +
             '<ellipse class="f-leaf" cx="' + px + '" cy="' + (len / 2) + '" rx="2.4" ry="' + (len / 2).toFixed(1) + '" transform="rotate(' + (-(90 - open)).toFixed(1) + ' ' + px + ' 0)"/>';
      }
      s += '</g>';
    });
    return s + potWide(x, y + 96, 56);
  }
  /* a pointing finger whose tip is at (tx, ty), coming in from the right */
  function finger(tx, ty) {
    return '<g transform="translate(' + tx.toFixed(1) + ' ' + ty.toFixed(1) + ')">' +
      '<path class="f-skin" d="M0 0 C0 -6 4 -9 9 -9 H58 C66 -9 72 -14 84 -16 H140 V20 H84 C72 18 66 9 58 9 H9 C4 9 0 6 0 0Z"/>' +
      '<path class="f-skin2" d="M84 -16 H140 V20 H84 C76 19 70 14 66 9 C74 6 80 -2 84 -16Z"/>' +
      '<path class="f-nail" d="M3 -5 C3 -7 5 -8 8 -8 H18 V7 H8 C5 7 3 6 3 4Z"/><path class="crease" d="M34 -8 q2 8 0 16 M48 -8 q2 8 0 16"/></g>';
  }
  function hands(x, y, p) {
    var gap = lerp2(16, 1, easeIO(seg(p, 0, .3))), rot = lerp2(18, 4, seg(p, 0, .3));
    function hand(dir) {
      return '<g transform="translate(' + (x + dir * gap) + ' ' + y + ') rotate(' + (dir * rot) + ') scale(' + dir + ' 1)">' +
        '<path class="f-skin" d="M0 -8 V24 C0 30 4 32 10 32 C16 32 20 28 20 22 V-6Z"/>' +
        '<rect class="f-skin" x="0" y="-30" width="5" height="26" rx="2.5"/><rect class="f-skin" x="5" y="-33" width="5" height="29" rx="2.5"/><rect class="f-skin" x="10" y="-31" width="5" height="27" rx="2.5"/><rect class="f-skin" x="15" y="-26" width="5" height="22" rx="2.5"/>' +
        '<path class="f-skin2" d="M18 8 C26 4 30 -4 28 -10 C24 -8 20 -2 18 2Z"/><path class="crease" d="M5 -8 v4 M10 -8 v4 M15 -8 v4"/></g>';
    }
    var arcs = p > .3 ? '<g opacity="' + (1 - seg(p, .6, 1)).toFixed(2) + '">' + soundLines(x + 22, y - 18) + '</g>' : '';
    return hand(-1) + hand(1) + arcs;
  }
  function puffs(nx, ny) {
    var s = '<g class="puffs">';
    for (var i = 0; i < 3; i++) s += '<circle class="puff in d' + (i + 1) + '" cx="' + (nx - 34 + i * 6) + '" cy="' + (ny - 6 + i * 4) + '" r="' + (3 + i) + '"/>' +
      '<circle class="puff out d' + (i + 1) + '" cx="' + (nx - 6) + '" cy="' + (ny + 2 + i * 3) + '" r="' + (3 + i) + '"/>';
    return s + '</g><text class="airlbl in" x="' + (nx - 86) + '" y="' + (ny - 12) + '">air in →</text><text class="airlbl out" x="' + (nx - 92) + '" y="' + (ny + 22) + '">← air out</text>';
  }
  function growFrame(p) {
    var s = pot(110, 150), k = lerp2(.5, 1.1, easeIO(p)), month = Math.round(p * 6);
    if (p < .12) s += bean(110, 147, lerp2(.7, .85, p / .12));
    else if (p < .32) s += seedling(110, 150, lerp2(.5, 1.6, (p - .12) / .2));
    else {
      var q = (p - .32) / .68, h = lerp2(32, 96, q), nl = h < 60 ? 2 : 4;
      s += plant(110, 150, h, { leaves: nl, leafLen: lerp2(13, 22, q), flower: p > .9 });
    }
    s += cat(275, 193 - 26 * k, k, {});
    return s + '<rect class="counter" x="10" y="10" width="96" height="26" rx="13"/><text class="countertxt" x="58" y="28" text-anchor="middle">Month ' + month + '</text>';
  }
  function reproFrame(p) {
    var s = potWide(96, 150, 128), parentX = 70, podStage = p > .25;
    s += plant(parentX, 150, 86, { leaves: 4, flower: !podStage, pods: podStage });
    if (p > .3 && p < .62) {
      var d = seg(p, .3, .62);
      s += '<ellipse class="f-bean" cx="' + lerp2(parentX + 8, 116, d).toFixed(1) + '" cy="' + lerp2(78, 148, easeIO(d)).toFixed(1) + '" rx="3.5" ry="2.4"/>' +
           '<ellipse class="f-bean" cx="' + lerp2(parentX + 10, 138, d).toFixed(1) + '" cy="' + lerp2(80, 148, easeIO(d)).toFixed(1) + '" rx="3.5" ry="2.4"/>';
    }
    if (p >= .62) { var g = seg(p, .62, 1); s += seedling(116, 150, lerp2(.3, 1.2, g)) + seedling(138, 150, lerp2(.3, 1, g)); }
    s += cat(285, 167, 1, {});
    if (p > .5) { var kk = lerp2(.2, .45, seg(p, .5, .8)); s += cat(232, 193 - 26 * kk, kk, {}) + cat(338, 193 - 26 * kk, kk, {}); }
    return s;
  }
  function touchFrame(p) {
    var order = [1, 0, 2], fold = [0, 0, 0];
    order.forEach(function (leaf, k) { fold[leaf] = easeIO(seg(p, .3 + k * .17, .55 + k * .17)); });
    var fx = lerp2(220, 140, easeIO(seg(p, 0, .3)));
    return mimosa(100, 70, fold) + finger(fx, 77) + (p > .3 ? T(176, 60, 'touch', 'sm') : '');
  }
  function clapFrame(p) {
    return mimosa(100, 70, [0, 0, 0]) + cat(275, 167, 1, { turn: easeIO(seg(p, .35, .6)) }) + hands(318, 80, p);
  }

  var CHARS = [
    { id: 'water', name: 'Needs water', text: 'Living things need <b>water</b> to survive. A plant takes in water from the soil. A cat drinks water.', btn: ['Stop watering the plant for a week', 'Water it again'],
      draw: function (on) { return pot(110, 150) + plant(110, 150, 82, { leaves: 4, flower: true, wilt: on }) + T(110, 212, on ? 'no water for a week' : 'watered', 'sm') + cat(275, 168, 0.95, {}) + '<path class="f-bowl ol" d="M186 184 h38 l-5 9 h-28Z"/><ellipse class="f-water" cx="205" cy="185" rx="17" ry="2.5"/>'; },
      after: ['', 'Without water, the plant wilts. If it gets no water for too long, it dies.'] },
    { id: 'food', name: 'Needs food', text: 'Living things need <b>food</b> to survive. A cat eats food. A plant makes its own food.', btn: ['Feed the cat', 'Fill the bowl again'], anim: 2200,
      frame: function (p) {
        var s = pot(110, 150) + plant(110, 150, 82, { leaves: 4, flower: true }) + '<path class="f-bowl ol" d="M186 184 h38 l-5 9 h-28Z"/>';
        [196, 205, 214].forEach(function (x, i) {
          var e = seg(p, i * .15, i * .15 + .3);
          if (e < 1) s += '<circle class="f-kibble" cx="' + lerp2(x, 241, e).toFixed(1) + '" cy="' + lerp2(i === 1 ? 180 : 182, 152, e).toFixed(1) + '" r="' + lerp2(4, 2, e).toFixed(1) + '"/>';
        });
        return s + cat(278, 168, 0.95, { fat: easeIO(seg(p, .55, 1)) });
      },
      after: ['', 'The cat ate the food. Food gives it energy and helps it grow. Without food, it would become weak and die.'] },
    { id: 'air', name: 'Needs air', text: 'Living things need <b>air</b> to survive. A cat breathes in air. A plant needs air too, even though we cannot see it.', btn: ['Watch the cat breathe', 'Stop'],
      draw: function (on) { return pot(110, 150) + plant(110, 150, 82, { leaves: 4, flower: true }) + cat(268, 167, 1, { breathe: on }) + (on ? puffs(232, 152) : ''); },
      after: ['', 'The cat breathes air in and out through its nose. Its chest rises and falls. Without air, it would die in a few minutes.'] },
    { id: 'grow', name: 'Grows', text: 'Living things <b>grow</b>: they get bigger over time. A seed grows into a plant. A kitten grows into a cat.', btn: ['▶ Play time-lapse', '↻ Play again'], anim: 4200, frame: growFrame, replay: true,
      after: ['', 'Over 6 months, the seed grew into a flowering plant and the kitten grew into a cat.'] },
    { id: 'resp', name: 'Responds', text: 'Living things <b>respond</b>: they react to changes around them, such as a touch, a sound or light.', btns: [['touch', 'Touch the touch-me-not plant', touchFrame, 2600], ['clap', 'Clap your hands near the cat', clapFrame, 1800]] },
    { id: 'repro', name: 'Reproduces', text: 'Living things <b>reproduce</b>: they make young of their own kind. A plant makes seeds that grow into new plants. A cat has kittens.', btn: ['Wait some months', 'Go back'], anim: 3200, frame: reproFrame,
      after: ['', 'The flowers became pods with seeds. Seeds fell into the pot and grew into young plants. The cat had kittens. Each made young of its own kind.'] }
  ];
  var charSel = null, charSeen = {}, charOn = {}, respShow = null, cRaf = 0;
  var BG = '<rect class="f-backdrop" x="0" y="0" width="360" height="220" rx="10"/><path class="ground" d="M10 193 H350"/>';
  function stopAnim() { cancelAnimationFrame(cRaf); cRaf = 0; }
  function runAnim(dur, frame, done) {
    stopAnim();
    var t0 = null, svg = $('#charSvg');
    dur = P.reduced ? 200 : dur;
    function f(ts) {
      if (t0 == null) t0 = ts;
      var p = Math.min(1, (ts - t0) / dur);
      if (svg.isConnected) svg.innerHTML = BG + frame(p);
      if (p < 1) cRaf = requestAnimationFrame(f); else { cRaf = 0; if (done) done(); }
    }
    cRaf = requestAnimationFrame(f);
  }
  function paintChar(animate) {
    $('#charBtns').innerHTML = CHARS.map(function (c) {
      return '<button type="button" class="btn char-btn" data-c="' + c.id + '" aria-pressed="' + (charSel === c.id) + '">' + (charSeen[c.id] ? '✓ ' : '') + c.name + '</button>';
    }).join('');
    var n = Object.keys(charSeen).length;
    $('#charSeen').innerHTML = n === 6 ? '<b>All six looked at.</b> A living thing does all six.' : 'You have looked at ' + n + ' of 6.';
    if (!charSel) return;
    stopAnim();
    var c = CHARS.filter(function (x) { return x.id === charSel; })[0], h = '<h4>' + c.name + '</h4><p>' + c.text + '</p>', svg = '', msg = '', anim = null;
    if (c.btns) {
      var b = c.btns.filter(function (x) { return x[0] === respShow; })[0];
      svg = b ? b[2](animate ? 0 : 1) : mimosa(100, 70, [0, 0, 0]) + cat(275, 167, 1, {});
      if (b && animate) anim = [b[3], b[2]];
      h += '<div class="row">' + c.btns.map(function (x) { return '<button type="button" class="btn small" data-r="' + x[0] + '" aria-pressed="' + (respShow === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div>';
      msg = respShow === 'touch' ? 'The touch is a change. The plant reacts by folding its leaves. <b>It responds.</b>'
        : respShow === 'clap' ? 'The sound is a change. The cat reacts by turning its head. <b>It responds.</b>' : '';
    } else {
      var on = !!charOn[c.id];
      if (c.frame) { svg = c.frame(on && !animate ? 1 : 0); if (on && animate) anim = [c.anim, c.frame]; }
      else svg = c.draw(on);
      var label = c.replay ? c.btn[on ? 1 : 0] : c.btn[on ? 1 : 0];
      h += '<div class="row"><button type="button" class="btn small" data-t="1" aria-pressed="' + on + '">' + label + '</button></div>';
      msg = c.after[on ? 1 : 0];
    }
    $('#charPanel').innerHTML = h + '<div class="stage char-stage"><svg id="charSvg" viewBox="0 0 360 220" role="img" aria-label="' + esc(c.name) + '">' + BG + svg + '</svg></div><p class="stage-msg" id="charMsg" aria-live="polite">' + (anim ? '' : msg) + '</p>';
    if (anim) runAnim(anim[0], anim[1], function () { var m = $('#charMsg'); if (m) m.innerHTML = msg; });
  }
  $('#charBtns').addEventListener('click', function (e) { var b = e.target.closest('[data-c]'); if (b) { charSel = b.getAttribute('data-c'); charSeen[charSel] = 1; paintChar(false); } });
  $('#charPanel').addEventListener('click', function (e) {
    var t = e.target.closest('[data-t]'), r = e.target.closest('[data-r]');
    if (t) {
      var c = CHARS.filter(function (x) { return x.id === charSel; })[0];
      charOn[charSel] = c.replay ? true : !charOn[charSel];
      paintChar(true);
    }
    if (r) { respShow = r.getAttribute('data-r'); paintChar(true); }
  });
  leave.s2 = stopAnim;
  paintChar(false);
  qset('#qs2', ['q2', 'q3']);

  /* =================================================================
     Scene 3 · Hamster care (needs)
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
    if (cage.wheel) { s += '<path class="stand" d="M236 128l-20 48M236 128l20 48"/><g class="' + (simState === 'running' ? 'spin' : '') + '"><circle class="wheel" cx="236" cy="128" r="40"/><path class="spoke" d="M236 88v80M196 128h80M208 100l56 56M264 100l-56 56"/></g><circle class="wheelhub" cx="236" cy="128" r="5"/>'; }
    if (cage.water) s += '<rect class="bottle" x="282" y="54" width="18" height="70" rx="6"/><rect class="waterlvl" x="285" y="74" width="12" height="46" rx="4"/><path class="spout" d="M291 124v18h-10"/>';
    if (cage.food) s += '<path class="bowl" d="M50 176h56l-6-16H56z"/><circle class="pellet" cx="66" cy="158" r="4"/><circle class="pellet" cx="78" cy="156" r="4"/><circle class="pellet" cx="90" cy="158" r="4"/>';
    var ham = '<ellipse class="hbody" cx="0" cy="0" rx="34" ry="24"/><ellipse class="hbelly" cx="-6" cy="8" rx="20" ry="12"/>' +
      '<circle class="hbody" cx="-26" cy="-18" r="9"/><circle class="hear" cx="-26" cy="-18" r="4.5"/><circle class="hbody" cx="-2" cy="-22" r="8"/><circle class="hear" cx="-2" cy="-22" r="4"/>' +
      (tired ? '<path class="heye-c" d="M-26 -4 q4 3 8 0"/>' : '<circle class="heye" cx="-22" cy="-5" r="3.4"/><circle class="hglint" cx="-21" cy="-6" r="1"/>') +
      '<circle class="hnose" cx="-34" cy="2" r="3"/><ellipse class="hfoot" cx="-16" cy="24" rx="6" ry="3"/><ellipse class="hfoot" cx="12" cy="24" rx="6" ry="3"/>';
    s += '<g transform="translate(150 ' + (tired ? 160 : 152) + ')' + (tired ? ' scale(1 .9)' : '') + '"><g class="' + (tired ? 'hamster tired' : 'hamster hop') + '">' + ham + '</g></g>';
    if (simState === 'running') s += '<rect class="nightfx" x="0" y="0" width="320" height="220"/><g class="sunmoon"><circle class="sm-sun" cx="300" cy="16" r="8"/></g>';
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
  qset('#qs3', ['q9']);
  leave.s3 = function () { if (simState === 'running') { clearInterval(simTimer); simState = 'idle'; simDay = 0; simHealth = 100; paintSim(); } };
  paintSim();

  /* =================================================================
     Scene 4 · Predict, then test (grow, respond)
     ================================================================= */
  var ROUNDS = [
    { title: 'Round 1 · The plant in the box', setup: 'A young plant sits in a closed box. Light gets in through one hole. You wait 5 days.',
      opts: ['It grows straight up.', 'It bends towards the hole.', 'It stops growing.'], ans: 1, unit: 'Day', steps: 5,
      result: 'It bends towards the light. <b>Plants respond to light.</b>' },
    { title: 'Round 2 · The snail', setup: 'A snail is crawling. You gently touch its feelers.',
      opts: ['It pulls its feelers in and hides in its shell.', 'Nothing happens.', 'It grows bigger.'], ans: 0, unit: 'Second', steps: 3,
      result: 'It pulls its feelers into its head, then pulls its body into its shell. <b>Animals respond to touch.</b>' },
    { title: 'Round 3 · The kitten', setup: 'A kitten gets water, food and air every day for 6 months.',
      opts: ['It stays the same size.', 'It has kittens straight away.', 'It grows bigger.'], ans: 2, unit: 'Month', steps: 6,
      result: 'It grows bigger. <b>Living things grow.</b>' }
  ];
  var pr = 0, prPick = null, prDone = false, prHist = [], prTimer = null, prTick = 0;
  function lerp(a, b, p) { return a + (b - a) * p; }
  function ease(p) { return p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; }
  /* p = progress of the time-lapse, 0 to 1 */
  function drawRound(i, after, t, p) {
    var s = grid(480, 220), e = ease(p || 0);
    if (i === 0) {
      s += '<rect class="box" x="120" y="30" width="240" height="170" rx="6"/><rect class="hole" x="356" y="70" width="10" height="30"/>' +
        '<polygon class="c-beam" points="366,70 366,100 200,150 200,120"/>' + tag(380, 64, 'LIGHT') + '<path class="arrow" d="M440 85h-60M388 79l-8 6 8 6"/>' +
        '<path class="pot" d="M210 196h60l-6-30h-48z"/><rect class="potrim" x="206" y="160" width="68" height="8" rx="2"/>';
      var c1y = lerp(140, 120, e), c2x = lerp(240, 262, e), c2y = lerp(130, 92, e), tx = lerp(240, 300, e), ty = lerp(126, 82, e);
      s += '<path class="c-shoot" d="M240 160 C240 ' + c1y.toFixed(1) + ' ' + c2x.toFixed(1) + ' ' + c2y.toFixed(1) + ' ' + tx.toFixed(1) + ' ' + ty.toFixed(1) + '"/>';
      var ang = lerp(0, -40, e), lk = lerp(1, 1.25, e);
      s += '<g transform="translate(' + tx.toFixed(1) + ' ' + ty.toFixed(1) + ') rotate(' + (-ang).toFixed(1) + ') scale(' + lk.toFixed(2) + ')"><path class="c-leaf" d="M0 4 q-14 -10 -22 -4 q8 8 22 4Z"/><path class="c-leaf" d="M0 4 q14 -10 22 -4 q-8 8 -22 4Z"/></g>';
    } else if (i === 1) {
      /* touch at p≈.25; feelers pull into the head (.25–.5); body slides back into the shell (.55–.95) */
      var ft = after ? p : 0, stalk = 34 * (1 - easeIO(seg(ft, .25, .5))), back = easeIO(seg(ft, .55, .95));
      var hx = lerp2(336, 232, back), tx = lerp2(132, 196, back);
      s += '<path class="ground2" d="M20 192h440"/>';
      if (hx > 236) {
        s += '<path class="snail-foot" d="M' + tx.toFixed(1) + ' 191 C' + (tx + 6).toFixed(1) + ' 180 ' + (tx + 40).toFixed(1) + ' 176 ' + (hx - 50).toFixed(1) + ' 174 C' + (hx - 26).toFixed(1) + ' 173 ' + (hx - 16).toFixed(1) + ' 152 ' + (hx - 2).toFixed(1) + ' 148 C' + (hx + 12).toFixed(1) + ' 144 ' + (hx + 22).toFixed(1) + ' 154 ' + (hx + 20).toFixed(1) + ' 168 C' + (hx + 18).toFixed(1) + ' 184 ' + (hx + 4).toFixed(1) + ' 191 ' + (hx - 10).toFixed(1) + ' 191Z"/>' +
          '<path class="snail-sheen" d="M' + (tx + 24).toFixed(1) + ' 186 C' + (tx + 60).toFixed(1) + ' 182 ' + (hx - 60).toFixed(1) + ' 182 ' + (hx - 20).toFixed(1) + ' 184"/>';
        if (stalk > .5) {
          var ex1 = hx + 2 + stalk * .25, ey1 = 150 - stalk, ex2 = hx + 14 + stalk * .5, ey2 = 152 - stalk * .92;
          s += '<path class="snail-stalk" d="M' + hx + ' 152 L' + ex1.toFixed(1) + ' ' + ey1.toFixed(1) + ' M' + (hx + 10) + ' 154 L' + ex2.toFixed(1) + ' ' + ey2.toFixed(1) + '"/>' +
            '<circle class="snail-eye" cx="' + ex1.toFixed(1) + '" cy="' + ey1.toFixed(1) + '" r="3.6"/><circle class="snail-eye" cx="' + ex2.toFixed(1) + '" cy="' + ey2.toFixed(1) + '" r="3.6"/>';
        }
        s += '<path class="snail-stalk short" d="M' + (hx + 16) + ' 166 l9 2 M' + (hx + 14) + ' 172 l9 3"/>';
      }
      /* coiled shell drawn over the body */
      s += '<circle class="shell1" cx="220" cy="136" r="46"/><circle class="shell2" cx="225" cy="134" r="35"/><circle class="shell3" cx="229" cy="132" r="24"/><circle class="shell4" cx="232" cy="131" r="13"/><circle class="shell5" cx="233" cy="130" r="5"/>' +
        '<path class="shell-line" d="M233 130 m0 -5 a5 5 0 1 1 -5 6 a13 13 0 1 1 15 13 a24 24 0 1 1 -27 -24"/><path class="shell-hl" d="M190 120 a36 36 0 0 1 26 -24"/>' +
        '<path class="shell-lip" d="M262 160 C268 172 266 184 258 190"/>';
      var fxx = after ? lerp2(80, 0, easeIO(seg(ft, 0, .25))) - lerp2(0, 30, seg(ft, .5, .9)) : 80;
      s += finger(378 + fxx, 112);
    } else {
      var kc = lerp2(.95, 1.9, e), top = 192 - (26 + 45) * kc;
      s += '<path class="ground2" d="M20 192h440"/>' + cat(250, 192 - 26 * kc, kc, {}) + '<path class="ruler" d="M440 192V40"/>';
      for (var m = 0; m <= 6; m++) s += '<path class="rulertick" d="M434 ' + (192 - m * 25) + 'h12"/>';
      s += '<path class="heightline" d="M200 ' + top.toFixed(1) + ' H446"/>';
    }
    if (after) s += '<rect class="counter" x="10" y="12" width="98" height="28" rx="14"/>' + '<text class="countertxt" x="59" y="31" text-anchor="middle">' + ROUNDS[i].unit + ' ' + t + '</text>';
    return s;
  }
  function paintPredict() {
    var R = ROUNDS[pr];
    $('#prTitle').textContent = R.title; $('#prSetup').textContent = R.setup;
    $('#prInstr').style.display = prDone ? 'none' : '';
    $('#prSvg').innerHTML = drawRound(pr, prDone, prTick, prDone ? prP : 0);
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
  var prP = 0, prRaf = 0;
  function runTest() {
    var R = ROUNDS[pr], dur = P.reduced ? 300 : 2800, t0 = null;
    prDone = true; prHist[pr] = prPick === R.ans; prP = 0; prTick = 0;
    cancelAnimationFrame(prRaf); paintPredict();
    function frame(ts) {
      if (t0 == null) t0 = ts;
      prP = Math.min(1, (ts - t0) / dur);
      prTick = Math.max(1, Math.ceil(prP * R.steps));
      if (prP < 1) { $('#prSvg').innerHTML = drawRound(pr, true, prTick, prP); prRaf = requestAnimationFrame(frame); }
      else { prTick = R.steps; paintPredict(); }
    }
    prRaf = requestAnimationFrame(frame);
  }
  $('#prOpts').addEventListener('click', function (e) {
    if (e.target.id === 'prGo') { runTest(); return; }
    var b = e.target.closest('[data-p]'); if (b && !prDone) { prPick = +b.getAttribute('data-p'); paintPredict(); }
  });
  $('#prResult').addEventListener('click', function (e) {
    if (e.target.id === 'prNext') { pr++; prPick = null; prDone = false; prTick = 0; prP = 0; paintPredict(); }
    if (e.target.id === 'prAgain') { pr = 0; prPick = null; prDone = false; prTick = 0; prP = 0; prHist = []; paintPredict(); }
  });
  qset('#qs4', ['q10', 'q4']);
  leave.s4 = function () { cancelAnimationFrame(prRaf); if (prDone) { prTick = ROUNDS[pr].steps; prP = 1; paintPredict(); } };
  paintPredict();

  /* =================================================================
     Scene 5 · Mystery case (infer living or not)
     ================================================================= */
  var TESTS = [
    { id: 'need', tool: 'Water, food & air', icon: 'need', name: 'Needs water, food, air?' },
    { id: 'grow', tool: 'Wait 2 weeks', icon: 'grow', name: 'Grows by itself?' },
    { id: 'resp', tool: 'Light & touch', icon: 'resp', name: 'Responds?' },
    { id: 'repro', tool: 'Wait for young', icon: 'repro', name: 'Reproduces?' }
  ];
  var SPECS = [
    { id: 'A', look: 'small, hard, brown', live: true, real: 'a bean seed',
      res: { need: [1, 'Given water and air, it swells up.'], grow: [1, 'A root and a shoot come out and get longer.'], resp: [1, 'The young shoot bends towards light.'], repro: [1, 'The plant it becomes makes new seeds.'] },
      report: [['It is living: it grows, responds and reproduces.', 1], ['It is non-living: it does not move.', 0], ['It is living: it is brown like soil.', 0]] },
    { id: 'B', look: 'hard, white, sparkly', live: false, real: 'a salt crystal',
      res: { need: [0, 'Water, food and air make no difference.'], grow: [0, 'It gets bigger in salty water, but only because salt sticks on. It does not grow by itself.'], resp: [0, 'Light, touch, warmth: no reaction.'], repro: [0, 'It never makes young of its own kind.'] },
      report: [['It is living: it gets bigger.', 0], ['It is non-living: it only gets bigger because salt sticks on, and it does not respond or reproduce.', 1], ['It is non-living: it is shiny.', 0]] },
    { id: 'C', look: 'fine, pale powder', live: true, real: 'yeast',
      res: { need: [1, 'In warm water with sugar, its food, it makes bubbles.'], grow: [1, 'Under a microscope, each tiny cell gets bigger.'], resp: [1, 'Warm water: lots of bubbles. Cold water: very few.'], repro: [1, 'Each cell buds off new yeast cells.'] },
      report: [['It is non-living: it is a powder.', 0], ['It is living: bread is made with it.', 0], ['It is living: it needs food, grows, responds and reproduces.', 1]] },
    { id: 'D', look: 'shiny, 6 legs, has a key', live: false, real: 'a wind-up toy beetle',
      res: { need: [0, 'It needs no water, food or air. It needs winding up.'], grow: [0, 'Two weeks later it is exactly the same size.'], resp: [0, 'It walks only after you wind it up. It does not react to light or touch by itself.'], repro: [0, 'It never makes young.'] },
      report: [['It is non-living: it moves only when wound up, and it does not grow or reproduce.', 1], ['It is living: it walks.', 0], ['It is living: it looks like an insect.', 0]] }
  ];
  var caseSel = 'A', caseRun = {}, caseLast = {}, verdict = {}, report = {};
  SPECS.forEach(function (s) { caseRun[s.id] = []; });
  function spec(id) { return SPECS.filter(function (s) { return s.id === id; })[0]; }

  function beetle(x, y, cls) {
    return '<g class="' + (cls || '') + '"><g transform="translate(' + x + ' ' + y + ')">' +
      '<path class="c-bleg" d="M-14 -4 L-26 -14 M-16 4 L-30 4 M-14 12 L-26 22 M14 -4 L26 -14 M16 4 L30 4 M14 12 L26 22"/>' +
      '<ellipse class="c-beetle" cx="0" cy="4" rx="18" ry="24"/><path class="c-bline" d="M0 -18 V28"/><circle class="c-bhead" cx="0" cy="-22" r="9"/>' +
      '<circle class="c-shine" cx="-7" cy="-4" r="4"/><g class="c-key"><path d="M0 -6 h-14"/><circle cx="-20" cy="-6" r="5"/></g></g></g>';
  }
  function drawSpec(id, test) {
    var micro = id === 'C' && (test === 'grow' || test === 'repro');
    var s = grid(320, 200) + tag(12, 20, 'SPECIMEN ' + id) + (micro ? tag(12, 36, 'UNDER A MICROSCOPE') : '<path class="scalebar" d="M262 186h40M262 182v8M302 182v8"/>' + tag(266, 178, '1 cm'));
    if (test === 'grow' || test === 'repro') s += '<rect class="badge" x="206" y="8" width="104" height="22" rx="11"/>' + '<text class="badgetxt" x="258" y="23" text-anchor="middle">' + (test === 'grow' ? '2 WEEKS LATER' : 'MONTHS LATER') + '</text>';
    if (id === 'A') {
      s += '<ellipse class="c-dish" cx="160" cy="160" rx="90" ry="12"/>';
      if (test === 'grow' || test === 'resp') {
        s += '<path class="c-root draw" d="M164 156 C170 170 166 180 172 192"/>';
        s += test === 'grow'
          ? '<path class="c-shoot draw d2" d="M158 146 C156 120 160 100 158 84"/><path class="c-leaf pop d3" d="M158 86 C144 76 136 82 134 90 C144 92 152 90 158 86Z"/><path class="c-leaf pop d3" d="M158 86 C172 76 180 82 182 90 C172 92 164 90 158 86Z"/>'
          : '<polygon class="c-beam" points="0,40 0,110 150,92 150,72"/><path class="c-shoot draw d2" d="M158 146 C158 120 150 100 128 88"/><path class="c-leaf pop d3" d="M130 88 C118 76 110 80 106 86 C116 92 124 92 130 88Z"/>' + tag(8, 128, 'LIGHT');
      }
      if (test === 'repro') {
        s += '<path class="c-shoot draw" d="M160 154 C160 120 162 80 160 40"/>';
        [[120, -1], [100, 1], [78, -1]].forEach(function (l) { s += '<path class="c-leaf pop d2" d="M160 ' + l[0] + ' q' + (l[1] * 22) + ' -12 ' + (l[1] * 30) + ' -2 q' + (l[1] * -14) + ' 8 ' + (l[1] * -30) + ' 2Z"/>'; });
        s += '<path class="c-pod pop d3" d="M162 52 q14 4 14 30 q-8 -4 -14 -30Z"/>';
        [[210, 156], [228, 158], [246, 156]].forEach(function (p, i) { s += '<ellipse class="c-seed pop d' + (4 + i) + '" cx="' + p[0] + '" cy="' + p[1] + '" rx="8" ry="5"/>'; });
        s += txt(228, 140, 'new seeds', 'sm');
      } else if (test !== 'grow' && test !== 'resp') {
        s += '<g class="' + (test === 'need' ? 'swell' : '') + '"><path class="c-seed" d="M138 152 C136 134 152 128 162 136 C172 128 188 134 186 152 C184 166 140 168 138 152Z"/><ellipse class="c-hilum" cx="162" cy="139" rx="6" ry="2.4"/></g>';
        if (test === 'need') [130, 160, 192].forEach(function (x, i) { s += '<path class="c-drop drip d' + (i + 1) + '" d="M' + x + ' 40c4 6 7 10 7 14a7 7 0 0 1-14 0c0-4 3-8 7-14z"/>'; });
      } else s += '<path class="c-seed" d="M138 152 C136 134 152 128 162 136 C172 128 188 134 186 152 C184 166 140 168 138 152Z"/>';
    } else if (id === 'B') {
      var big = test === 'grow';
      s += '<g class="' + (big ? 'enlarge' : '') + '"><polygon class="c-cry1" points="160,90 200,110 160,130 120,110"/><polygon class="c-cry2" points="120,110 160,130 160,172 120,152"/><polygon class="c-cry3" points="160,130 200,110 200,152 160,172"/></g>';
      if (big) {
        [[40, 40], [280, 60], [60, 170], [270, 160], [160, 30], [30, 110]].forEach(function (p, i) { s += '<rect class="c-salt fly d' + (i % 6 + 1) + '" x="' + (p[0] - 3) + '" y="' + (p[1] - 3) + '" width="6" height="6" style="--dx:' + (160 - p[0]) + 'px;--dy:' + (125 - p[1]) + 'px"/>'; });
        s += txt(160, 196, 'salt sticks on from the water', 'sm');
      }
      if (test === 'need') s += '<path class="c-drop fadeout" d="M70 70c4 6 7 10 7 14a7 7 0 0 1-14 0c0-4 3-8 7-14z"/>' + txt(160, 196, 'no change', 'sm');
      if (test === 'resp') s += '<polygon class="c-beam" points="0,40 0,120 120,120 120,96"/>' + tag(8, 128, 'LIGHT') + txt(160, 196, 'no reaction', 'sm');
      if (test === 'repro') s += '<rect class="ghost" x="206" y="96" width="52" height="52" rx="6"/><path class="nope" d="M220 110l24 24M244 110l-24 24"/>' + txt(232, 164, 'no young', 'sm');
    } else if (id === 'C') {
      if (test === 'grow' || test === 'repro') {
        s += '<circle class="c-lens" cx="160" cy="112" r="74"/>';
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
          s += '<rect class="c-sugar drop-in" x="150" y="94" width="14" height="14" rx="3"/>' + txt(244, 104, '← sugar added', 'sm');
        }
        for (var k = 0; k < 14; k++) s += '<circle class="c-grain" cx="' + (124 + (k * 13) % 72) + '" cy="' + (166 - (k % 3) * 4) + '" r="3"/>';
      }
    } else {
      if (test === 'resp') s += beetle(110, 120, 'walk') + txt(160, 196, 'moves only after winding', 'sm');
      else s += beetle(160, 118, '');
      if (test === 'need') s += '<path class="c-drop fadeout" d="M70 70c4 6 7 10 7 14a7 7 0 0 1-14 0c0-4 3-8 7-14z"/>' + txt(160, 196, 'no change', 'sm');
      if (test === 'grow') s += '<rect class="ghost" x="130" y="80" width="60" height="78" rx="30"/>' + txt(160, 196, 'same size', 'sm');
      if (test === 'repro') s += '<rect class="ghost" x="210" y="92" width="48" height="54" rx="20"/><path class="nope" d="M222 107l24 24M246 107l-24 24"/>' + txt(234, 164, 'no young', 'sm');
    }
    return s;
  }
  function paintCase() {
    var sp = spec(caseSel), runs = caseRun[caseSel];
    $('#caseSpecs').innerHTML = SPECS.map(function (s) {
      var closed = report[s.id] && report[s.id].ok;
      return '<button type="button" class="spec-btn' + (s.id === caseSel ? ' cur' : '') + '" data-spec="' + s.id + '" aria-pressed="' + (s.id === caseSel) + '">' +
        '<span class="spec-id">' + s.id + '</span><span class="spec-look">' + s.look + '</span>' + (closed ? '<span class="stamp">✓ closed</span>' : '') + '</button>';
    }).join('');
    $('#caseSvg').innerHTML = drawSpec(caseSel, caseLast[caseSel]);
    $('#caseTests').innerHTML = TESTS.map(function (t) {
      var ran = runs.indexOf(t.id) >= 0;
      return '<button type="button" class="tool' + (ran ? ' ran' : '') + '" data-test="' + t.id + '">' + icon(t.icon) + '<span>' + t.tool + '</span>' + (ran ? '<span class="tick">✓</span>' : '') + '</button>';
    }).join('');
    $('#caseEvidence').innerHTML = runs.length ? '<h4 class="mini">Evidence</h4><ul class="ev">' + runs.map(function (id) {
      var r = sp.res[id], t = TESTS.filter(function (x) { return x.id === id; })[0];
      return '<li class="' + (r[0] ? 'yes' : 'no') + (id === freshEv ? ' fresh' : '') + '"><span class="ev-badge">' + (r[0] ? '✓ Yes' : '✗ No') + '</span><span><b>' + t.name + '</b> ' + r[1] + '</span></li>';
    }).join('') + '</ul>' : '<p class="muted">No evidence yet.</p>';
    var v = verdict[caseSel], rp = report[caseSel], h = '';
    if (runs.length >= 2) {
      h = '<div class="verdict"><span class="vq">Verdict for specimen ' + sp.id + ':</span>' +
        ['Living', 'Non-living'].map(function (lab, i) { return '<button type="button" class="btn" data-v="' + (i === 0 ? 1 : 0) + '" aria-pressed="' + (v ? String((v.pick === 1) === (i === 0)) : 'false') + '">' + lab + '</button>'; }).join('') + '</div>';
      if (v && !v.ok) h += '<p class="fbline no">✗ <b>Look at your evidence again.</b> ' + (sp.live ? 'Every result is a yes.' : 'A living thing must pass all the tests.') + (runs.length < 4 ? ' Run another test.' : '') + '</p>';
      if (v && v.ok) {
        h += '<div class="report"><h4 class="mini">Case report · which reason is best?</h4><div class="rep-opts">' + sp.report.map(function (r, i) {
          var cls = rp ? (r[1] ? ' right' : i === rp.pick ? ' wrong' : ' dim') : '';
          return '<button type="button" class="pr-opt' + cls + '" data-r="' + i + '"' + (rp && rp.ok ? ' disabled' : '') + '>' + (rp && rp.ok && r[1] ? '✓ ' : rp && i === rp.pick && !r[1] ? '✗ ' : '') + r[0] + '</button>';
        }).join('') + '</div>';
        if (rp && !rp.ok) h += '<p class="fbline no">✗ That reason does not use the characteristics of living things. Try again.</p>';
        if (rp && rp.ok) h += '<p class="fbline ok">✓ <b>Case closed.</b> Specimen ' + sp.id + ' was ' + sp.real + '.</p>';
        h += '</div>';
      }
    } else h = '<p class="muted small">Run at least 2 tests to give a verdict.</p>';
    $('#caseVerdict').innerHTML = h;
    var closed = SPECS.filter(function (s) { return report[s.id] && report[s.id].ok; }).length;
    $('#caseScore').innerHTML = '<span class="score-pill">Cases closed: ' + closed + ' / ' + SPECS.length + '</span>' + (closed === SPECS.length ? ' <span class="muted">All closed. Try Predict next.</span>' : '');
  }
  var freshEv = null;
  function runTool(id) {
    var r = caseRun[caseSel];
    freshEv = r.indexOf(id) < 0 ? id : null;
    if (freshEv) r.push(id);
    caseLast[caseSel] = id; paintCase(); freshEv = null;
  }
  /* drag a tool onto the viewer; a tap works too */
  (function () {
    var drag = null, viewer = $('#caseViewer');
    $('#caseTests').addEventListener('pointerdown', function (e) {
      var b = e.target.closest('[data-test]'); if (!b) return;
      e.preventDefault();
      drag = { id: b.getAttribute('data-test'), x: e.clientX, y: e.clientY, moved: false, ghost: null, src: b };
      try { b.setPointerCapture(e.pointerId); } catch (err) { /* old browsers */ }
    });
    document.addEventListener('pointermove', function (e) {
      if (!drag) return;
      if (!drag.moved && Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y) > 8) {
        drag.moved = true;
        try { window.getSelection().removeAllRanges(); } catch (err) { /* ignore */ }
        drag.ghost = drag.src.cloneNode(true); drag.ghost.className = 'tool ghost-tool'; document.body.appendChild(drag.ghost);
      }
      if (drag.moved) {
        drag.ghost.style.left = (e.clientX - 60) + 'px'; drag.ghost.style.top = (e.clientY - 26) + 'px';
        var r = viewer.getBoundingClientRect(), over = e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom;
        viewer.classList.toggle('drop-hot', over); drag.over = over;
      }
    });
    function end() {
      if (!drag) return;
      var d = drag; drag = null;
      if (d.ghost) d.ghost.remove();
      viewer.classList.remove('drop-hot');
      if (!d.moved || d.over) runTool(d.id);
    }
    document.addEventListener('pointerup', end);
    document.addEventListener('selectstart', function (e) { if (drag) e.preventDefault(); });
    document.addEventListener('pointercancel', function () { if (drag && drag.ghost) drag.ghost.remove(); drag = null; viewer.classList.remove('drop-hot'); });
    $('#caseTests').addEventListener('keydown', function (e) {
      var b = e.target.closest('[data-test]'); if (b && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); runTool(b.getAttribute('data-test')); }
    });
  })();
  $('#caseSpecs').addEventListener('click', function (e) { var b = e.target.closest('[data-spec]'); if (b) { caseSel = b.getAttribute('data-spec'); paintCase(); } });
  $('#caseVerdict').addEventListener('click', function (e) {
    var b = e.target.closest('[data-v]'), r = e.target.closest('[data-r]'), sp = spec(caseSel);
    if (b) { var pick = +b.getAttribute('data-v'); verdict[caseSel] = { pick: pick, ok: (pick === 1) === sp.live }; if (!verdict[caseSel].ok) delete report[caseSel]; paintCase(); }
    if (r) { var i = +r.getAttribute('data-r'); report[caseSel] = { pick: i, ok: !!sp.report[i][1] }; paintCase(); }
  });
  paintCase();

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
  openers.s5 = paintGuessCheck;
  qset('#qs5', ['q1', 'q11', 'q5']);

  /* =================================================================
     Scene 6 · Groups of living things
     ================================================================= */
  /* group pictures reuse the sprint-card art (120x90) scaled into a 240x170 viewer */
  function artIn(id, x, y, k) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')">' + (ART[id] ? ART[id]() : '') + '</g>'; }
  function pic(id) {
    var cap = {
      flowering: 'flowering plant: has flowers', nonflowering: 'non-flowering plants: no flowers', mammal: 'hair or fur', bird: 'feathers, beak, 2 wings, 2 legs',
      fish: 'scales and fins; lives in water', amphibian: 'moist, smooth skin, no scales', reptile: 'dry, scaly skin', insect: '6 legs, 3 body parts, wings',
      mould: 'mould on old bread', mushroom: 'mushroom', yeast: 'yeast cells (microscope)', bacteria: 'seen only with a microscope'
    }[id] || '';
    var map = { flowering: 'sunflower', mammal: 'dog', bird: 'sparrow', fish: 'goldfish', amphibian: 'frog', reptile: 'lizard', mould: 'mould', mushroom: 'mushroom', yeast: 'yeast', bacteria: 'rods' };
    var s = '';
    if (id === 'nonflowering') s = artIn('fern', 118, 4, 1.2) + artIn('moss', 0, 40, .95) + T(57, 146, 'moss', 'sm') + T(190, 146, 'fern', 'sm');
    else if (id === 'insect') s = artIn('grasshopper', 20, -10, 1.5) + '<path class="brace" d="M44 110 v4 h74 v-4 M120 110 v4 h30 v-4 M152 110 v4 h30 v-4 M81 114 v4 M135 114 v16 M167 114 v4"/>' +
      T(81, 132, 'abdomen', 'sm') + T(135, 146, 'thorax', 'sm') + T(175, 132, 'head', 'sm');
    else s = artIn(map[id], 20, 0, 1.67);
    return s + T(120, 164, cap, 'sm');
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
  qset('#qs6', ['q6', 'q7', 'q8']);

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
     Finale · Group sprint
     ================================================================= */
  var DECKS = {
    l1: { name: 'Level 1 · 4 groups', groups: ['Plants', 'Animals', 'Fungi', 'Bacteria'], cards: [
      ['sunflower', 'has flowers', 0, 'sunflower'], ['fern', 'leaves, no flowers', 0, 'fern'], ['moss', 'tiny leaves, no flowers', 0, 'moss'], ['mango tree', 'leaves, trunk, roots', 0, 'tree'], ['grass', 'thin leaves, roots', 0, 'grass'],
      ['bat', 'fur, wings', 1, 'bat'], ['penguin', 'feathers, cannot fly', 1, 'penguin'], ['sea turtle', 'dry, scaly skin', 1, 'turtle'], ['ant', '6 legs', 1, 'ant'], ['frog', 'moist, smooth skin', 1, 'frog'], ['goldfish', 'scales, fins', 1, 'goldfish'], ['snake', 'scaly skin, no legs', 1, 'snake'],
      ['mushroom', 'grows on damp wood', 2, 'mushroom'], ['mould', 'fuzzy patch on old bread', 2, 'mould'], ['yeast', 'makes bread dough rise', 2, 'yeast'],
      ['bacteria in yoghurt', 'seen only with a microscope', 3, 'yoghurt'], ['rod-shaped cells', 'seen only with a microscope', 3, 'rods']] },
    l2: { name: 'Level 2 · animal groups', groups: ['Mammals', 'Birds', 'Fish', 'Amphibians', 'Reptiles', 'Insects'], cards: [
      ['dog', 'fur', 0, 'dog'], ['bat', 'fur, it flies', 0, 'bat'], ['sparrow', 'feathers, beak', 1, 'sparrow'], ['penguin', 'feathers, cannot fly', 1, 'penguin'], ['goldfish', 'scales, fins', 2, 'goldfish'],
      ['frog', 'moist, smooth skin', 3, 'frog'], ['toad', 'moist skin, no scales', 3, 'toad'], ['lizard', 'dry, scaly skin', 4, 'lizard'], ['sea turtle', 'dry, scaly skin, lives in the sea', 4, 'turtle'], ['snake', 'dry, scaly skin, no legs', 4, 'snake'],
      ['grasshopper', '6 legs, 3 body parts', 5, 'grasshopper'], ['ant', '6 legs, 3 body parts, no wings', 5, 'ant'], ['butterfly', '6 legs, 3 body parts, wings', 5, 'butterfly']] }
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
      art(c[3]) + '<p class="sp-big">' + c[0] + '</p><p class="sp-hint">' + c[1] + '</p>' + (flash ? '<p class="sp-flash">' + flash.msg + '</p>' : '') + '</div>';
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
      var run = sp; setTimeout(function () { if (sp !== run) return; sp.lock = false; sp.i++; if (sp.live) paintSprint(); }, 420);
    }
    else {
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

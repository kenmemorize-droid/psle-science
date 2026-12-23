/* P4 Digestive system: first look. Seven teaching scenes, then a food-sprint finale.
   1 Five body systems · 2 Five parts · 3 Mouth and gullet · 4 Stomach · 5 Small intestine · 6 Large intestine · 7 Food detectives
   Only content named in P4.DIG.C1 and C2; no names of bones or muscles.
   Activity state is in memory; scored answers go through PSLE.Q. */
(function () {
  'use strict';
  var P = window.PSLE, $ = P.$, $$ = P.$$, esc = P.esc;
  var PAGE = 'P4-digestive-system-first-look';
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

  /* ---------- body drawings ---------- */
  function mix(a, b, p) {
    var o = '#'; p = clamp01(p); for (var i = 1; i < 7; i += 2) o += ('0' + Math.round(lerp(parseInt(a.substr(i, 2), 16), parseInt(b.substr(i, 2), 16), p)).toString(16)).slice(-2);
    return o;
  }
  function rnd(seed) { var s = seed; return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
  function lg(id, a, x2, y2) { return '<linearGradient id="' + id + '" x1="0" y1="0" x2="' + x2 + '" y2="' + y2 + '">' + a.map(function (s) { return '<stop offset="' + s[0] + '" stop-color="' + s[1] + '"/>'; }).join('') + '</linearGradient>'; }
  var DEFS = '<defs>' + lg('dgBg', [[0, '#E4F2F7'], [1, '#F7FBFC']], 0, 1) + lg('dgSkin', [[0, '#F8D9BD'], [.5, '#F3CBA8'], [1, '#E3AE86']], 1, .25) + lg('dgHair', [[0, '#4A342B'], [1, '#241814']], .5, 1) +
    lg('dgStom', [[0, '#F4A596'], [.5, '#E27F71'], [1, '#BC5149']], 1, .8) + lg('dgLung', [[0, '#F7B9B5'], [.6, '#E58C8B'], [1, '#C96A6E']], .6, 1) + lg('dgHeart', [[0, '#E8574F'], [1, '#A3242B']], .8, 1) +
    lg('dgBone', [[0, '#FFFDF4'], [1, '#E4D7B6']], 1, .4) + lg('dgMus', [[0, '#E77464'], [.5, '#CF4F45'], [1, '#A83232']], 1, .3) + lg('dgTooth', [[0, '#FFFFFF'], [1, '#E6E3D6']], .6, 1) +
    lg('dgCav', [[0, '#8E2F38'], [1, '#B9545A']], 0, 1) + lg('dgTong', [[0, '#F08F92'], [1, '#CC5A63']], 0, 1) + lg('dgWood', [[0, '#D9A066'], [1, '#B97E46']], 0, 1) + lg('dgWall', [[0, '#FBF3E4'], [1, '#F3E6CF']], 0, 1) +
    lg('dgBlood', [[0, '#D9534F'], [.5, '#C23A3C'], [1, '#98282E']], 0, 1) + lg('dgShort', [[0, '#5B8DEF'], [1, '#2F5FC4']], 1, .6) + '</defs>';
  /* smooth line through points of any size [x, y, r …], m samples between two points */
  function spl(P0, m) {
    var o = [], i, j, k, N = P0.length;
    for (i = 0; i < N - 1; i++) for (j = 0; j < m; j++) {
      var a = P0[Math.max(0, i - 1)], b = P0[i], c = P0[i + 1], d = P0[Math.min(N - 1, i + 2)], t = j / m, q = [];
      for (k = 0; k < b.length; k++) q.push(.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t));
      o.push(q);
    }
    o.push(P0[N - 1].slice()); return o;
  }
  function line(Q) { return 'M' + Q.map(function (q) { return n(q[0]) + ' ' + n(q[1]); }).join('L'); }
  /* a point a fraction t of the way along a sampled line */
  function along(Q, t) { var v = clamp01(t) * (Q.length - 1), i = Math.min(Q.length - 2, Math.floor(v)), f = v - i; return Q[i].map(function (x, k) { return lerp(x, Q[i + 1][k], f); }); }
  function nrm(Q, i) { var a = Q[Math.max(0, i - 1)], b = Q[Math.min(Q.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.sqrt(dx * dx + dy * dy) || 1; return [dy / l, -dx / l]; }
  function side(Q, k, add) { return Q.map(function (q, i) { var v = nrm(Q, i), r = (q[2] + (add || 0)) * k; return [q[0] + v[0] * r, q[1] + v[1] * r]; }); }
  /* outline of a tube whose width changes along its length; round ends */
  function sweep(Q, add, flat) {
    var a = side(Q, 1, add), b = side(Q, -1, add).reverse(), r1 = n(Q[Q.length - 1][2] + (add || 0)), r0 = n(Q[0][2] + (add || 0));
    return line(a) + (flat ? 'L' : 'A' + r1 + ' ' + r1 + ' 0 0 1 ') + line(b).slice(1) + (flat ? 'Z' : 'A' + r0 + ' ' + r0 + ' 0 0 1 ' + n(a[0][0]) + ' ' + n(a[0][1]) + 'Z');
  }
  function tube(Q, f, e, h) { var r = Q[Q.length >> 1][2]; return Pa(sweep(Q, r > 5 ? 1.2 : .8), e) + Pa(sweep(Q), f) + St(line(side(Q, .4)), h, n(r * .42), ' stroke-opacity=".6"'); }

  /* ----- digestive organs, in the space of the cut-open body (360 × 440) ----- */
  var GUL = spl([[178, 101, 5], [187, 112, 5.5], [189, 140, 5.5], [189, 180, 5.5], [191, 214, 5.5], [200, 241, 6]], 8);
  var STO = spl([[222, 226, 13], [231, 242, 22], [227, 262, 22.5], [212, 279, 17], [190, 286, 11], [171, 281, 7.5], [162, 283, 7]], 8);
  var SMI = spl([[162, 283, 7], [152, 291, 7], [147, 305, 7.4], [152, 321, 7.6], [170, 326, 7.8], [184, 334, 7.8], [201, 326, 7.8], [220, 327, 7.8], [229, 338, 7.8], [217, 347, 7.8], [198, 343, 7.8], [180, 350, 7.8], [161, 342, 7.8], [146, 347, 7.8], [147, 361, 7.8], [164, 362, 7.8], [181, 367, 7.8], [200, 360, 7.8], [220, 361, 7.8], [228, 373, 7.8], [213, 381, 7.8], [194, 377, 7.8], [174, 383, 7.8], [156, 376, 7.6], [140, 379, 7]], 7);
  var LGI = spl([[127, 397, 10], [124, 376, 11.5], [122, 350, 11.5], [121, 324, 11.5], [129, 307, 11.5], [154, 308, 11], [186, 314, 11], [220, 309, 11], [246, 299, 11], [255, 316, 11], [256, 346, 11], [254, 374, 10.5], [243, 394, 10], [222, 396, 9.5], [203, 397, 9.5], [193, 410, 9], [190, 428, 8]], 7);
  function gulletArt(Q) { Q = Q || GUL; return Pa(sweep(Q, 1.2, 1), '#A3544A') + Pa(sweep(Q, 0, 1), '#E69C8C') + St(line(side(Q, .45)), '#FAD0C3', 2, ' stroke-opacity=".8"') + St(line(side(Q, -.5)), '#B9685C', 1.4, ' stroke-opacity=".6"'); }
  var STP = 'M193 231C197 236 203 239 207 236C208 221 216 211 228 212C247 214 255 236 253 257C251 281 235 297 212 299C197 300 187 294 177 291C170 289 164 292 160 292C154 288 153 277 158 273C166 269 178 274 188 271C200 267 203 257 201 247C199 242 194 240 190 234Z';
  function stomachArt() {
    var s = Pa(STP, 'url(#dgStom)', ' stroke="#8E3A36" stroke-width="1.5" stroke-linejoin="round"');
    s += St('M226 218C242 220 248 240 246 256C244 272 232 286 214 290', '#FBC9BC', 5, ' stroke-opacity=".55"') + St('M213 226C214 246 218 262 206 274C198 282 188 284 176 282M221 222C226 242 228 262 214 279C206 288 196 290 184 286M206 244C208 256 206 268 194 275', '#A8443E', 1.2, ' stroke-opacity=".6"');
    return s + St('M162 277C160 281 160 286 163 289', '#8E3A36', 1.4);
  }
  function smallArt() {
    var s = '', i, L = SMI.length, w = 6;
    for (i = 0; i < L - 1; i += w) {
      var q = SMI.slice(i, Math.min(L, i + w + 3)); if (q.length < 3) q = SMI.slice(L - 4);
      s += St(line(q), '#9E4F41', 17.6) + St(line(q), '#EDA58F', 15) + St(line(side(q, .38)), '#FBD6C6', 3.6, ' stroke-opacity=".85"') + St(line(side(q, -.62)), '#C9705C', 2.4, ' stroke-opacity=".6"');
    }
    for (i = 4; i < L - 2; i += 5) { var a = side(SMI, .8)[i], b = side(SMI, .1)[i]; s += St(line([a, b]), '#C9705C', 1, ' stroke-opacity=".55"'); }
    return s;
  }
  function beads(Q, gap) {
    var o = [], d = 0, i; o.push(Q[0].concat([0]));
    for (i = 1; i < Q.length; i++) { d += Math.sqrt(Math.pow(Q[i][0] - Q[i - 1][0], 2) + Math.pow(Q[i][1] - Q[i - 1][1], 2)); if (d >= gap) { o.push(Q[i].concat([i])); d = 0; } }
    return o;
  }
  function largeArt() {
    var B = beads(LGI, 11), s = '';
    s += B.map(function (b) { return C(b[0], b[1], b[2] + 1.8, '#74402B'); }).join('') + Pa(sweep(LGI, -1), '#74402B') + B.map(function (b) { return C(b[0], b[1], b[2] + .3, '#CB8B66'); }).join('') + Pa(sweep(LGI, -2), '#CB8B66');
    B.forEach(function (b, k) { if (!k) return; var i = b[3], j = Math.max(0, i - 3), p = side(LGI, .95)[j], m = LGI[j], q = side(LGI, -.95)[j]; s += St('M' + n(p[0]) + ' ' + n(p[1]) + 'Q' + n(m[0] + (m[0] - b[0]) * .25) + ' ' + n(m[1] + (m[1] - b[1]) * .25) + ' ' + n(q[0]) + ' ' + n(q[1]), '#8A5036', 1.3, ' stroke-opacity=".75"'); });
    var h = side(LGI, .45); B.forEach(function (b) { s += C(h[b[3]][0], h[b[3]][1], 2.9, '#EFC3A2', ' fill-opacity=".85"'); });
    return s + St(line(side(LGI, -.35)), '#E6B48F', 2, ' stroke-opacity=".55"');
  }
  /* side view of the mouth, inside the head */
  function mouthArt() {
    var s = Pa('M127 91.5C135 84 152 79 166 82C176 85 183 96 184 107L174 108C160 107 140 104 128 94Z', 'url(#dgCav)', ' stroke="#8E2F38" stroke-width="1"');
    s += Pa('M136 101C140 94 154 91 164 95C172 99 175 105 175 109C160 110 144 107 136 101Z', 'url(#dgTong)');
    [[131, 86.5], [136, 84.6], [141.4, 83.2], [147.4, 82.2]].forEach(function (p, i) { s += R(p[0], p[1], 4.6 + (i > 1 ? 1 : 0), 6, '#FFFFFF', 1.5, ' stroke="#C9BFA8" stroke-width=".5"'); });
    [[131, 95.4], [136, 97.4], [141.4, 99.2], [147.4, 100.4]].forEach(function (p, i) { s += R(p[0], p[1], 4.6 + (i > 1 ? 1 : 0), 5.6, '#FFFFFF', 1.5, ' stroke="#C9BFA8" stroke-width=".5"'); });
    return s;
  }
  var HEADP = 'M222 128C238 104 250 82 245 54C240 24 212 8 181 10C153 12 139 27 137 46C137 54 133 59 129 65C125 70 120 73 121 77C122 81 128 80 129 82C128 85 123 86 123 89C123 92 127 92 128 93C124 94 123 97 126 100C130 103 126 106 127 110C129 120 141 122 151 122C161 122 166 124 167 134';
  function bodyShape() {
    var t = HEADP + 'C167 150 158 156 136 161C104 167 84 176 78 204C70 244 60 300 54 440H86C90 380 96 320 102 262C106 296 108 320 104 350C99 380 96 410 96 440H282C282 410 279 380 274 350C270 320 272 296 276 262C282 320 288 380 292 440H324C318 300 308 244 300 204C294 176 274 167 246 161C228 157 219 148 222 128Z';
    var s = Pa(t, 'url(#dgSkin)', ' stroke="#B98560" stroke-width="1.6"');
    s += St('M102 262C104 246 102 230 98 214M276 262C274 246 276 230 280 214', '#C08C66', 1.6) + St('M150 172C160 176 172 177 184 176M228 172C218 176 206 177 196 176', '#D29F78', 1.6, ' stroke-opacity=".8"') + St('M112 228C130 246 160 246 180 232M266 228C250 244 224 246 204 232', '#D29F78', 1.4, ' stroke-opacity=".5"');
    s += Pa('M222 128C238 104 250 82 245 54C240 24 212 6 179 8C152 10 137 26 137 44C146 42 156 36 164 30C168 42 182 48 192 50C190 60 192 68 198 72C206 66 214 74 210 84C208 90 203 92 202 96C206 108 212 118 222 128Z', 'url(#dgHair)') + St('M170 14C196 14 224 26 234 52M186 24C206 28 222 42 228 64M214 100C224 92 232 82 236 70', '#7A5A4A', 1.4, ' stroke-opacity=".6"');
    s += Pa('M199 72C206 66 214 74 210 84C208 91 202 93 200 88Z', '#F0C29C', ' stroke="#B98560" stroke-width="1.2"') + St('M203 76C207 76 207 83 203 85', '#B98560', 1.1);
    s += St('M143 53C147 49 153 49 157 51', '#3A2820', 2.4) + Pa('M144 61C147 57 153 57 156 61C152 64 147 64 144 61Z', '#FFFFFF') + C(148.4, 60.8, 2.4, '#2B1B14') + St('M143.6 61C147 56.6 153 56.6 156.6 60.6', '#3A2820', 1.4) + St('M126 77C128 75 131 76 131 79', '#B98560', 1.2);
    return s + E(160, 76, 8, 4.5, '#EFA58C', ' fill-opacity=".4"');
  }
  var ORG = { mouth: 'Mouth', gullet: 'Gullet', stomach: 'Stomach', small: 'Small intestine', large: 'Large intestine' };
  var OK5 = ['mouth', 'gullet', 'stomach', 'small', 'large'];
  /* the cut-open body. hl: keys that stay bright (null = all); gul: another gullet shape */
  function bodyCut(o) {
    o = o || {}; var hl = o.hl;
    function g(k, s, halo) { var on = !hl || hl.indexOf(k) >= 0; return '<g data-org="' + k + '"' + (on ? '' : ' opacity=".28"') + '>' + (hl && on ? halo : '') + s + '</g>'; }
    function hp(Q, w) { return Pa(sweep(Q, w), '#FDE047', ' fill-opacity=".95"'); }
    var s = bodyShape();
    s += Pa('M118 196C150 184 228 184 260 196C270 236 268 300 270 340C272 380 268 408 258 428C220 440 160 440 120 428C110 404 108 372 108 340C110 300 108 236 118 196Z', '#F6DDCB', ' fill-opacity=".75" stroke="#D9A583" stroke-width="1.2" stroke-dasharray="4 4"');
    s += g('gullet', gulletArt(o.gul), hp(GUL, 6));
    s += g('small', smallArt(), St(line(SMI), '#FDE047', 26));
    s += g('large', largeArt(), hp(LGI, 6)) + g('stomach', stomachArt(), '<path d="' + STP + '" fill="#FDE047" stroke="#FDE047" stroke-width="12" stroke-linejoin="round"/>');
    s += g('mouth', mouthArt(), E(156, 95, 36, 21, '#FDE047'));
    return s;
  }

  /* ----- food ----- */
  function blob(x, y, r, seed, c) {
    if (r < .6) return ''; var q = rnd(seed * 97 + 13), p = [], i, N = 8, a0 = q() * 6;
    for (i = 0; i < N; i++) { var a = a0 + i / N * 6.283, k = r * (.78 + .34 * q()); p.push(n(x + k * Math.cos(a)) + ' ' + n(y + k * Math.sin(a) * .86)); }
    var d = 'M' + p.join('L') + 'Z';
    return Pa(d, c[0], ' stroke="' + c[1] + '" stroke-width="' + n(Math.max(.7, r * .13)) + '" stroke-linejoin="round"') + (r > 3 ? E(x - r * .22, y - r * .28, r * .36, r * .2, c[2], ' fill-opacity=".9"') : '');
  }
  var FC = [['#F28A35', '#B75A12', '#FFC48C'], ['#F3E3BC', '#B99B5C', '#FFFBEA'], ['#6FAE45', '#3F7424', '#B6DE94'], ['#C98B57', '#86542B', '#EBC096']];
  function skinBit(x, y, k, rot) { return G(x, y, k || 1, Pa('M-10 3C-9 -8 8 -10 11 1C6 -3 -4 -3 -10 3Z', '#F6CF3E', ' stroke="#A87B0C" stroke-width="1.2"') + St('M-6 -1C-2 -5 4 -5 8 -2', '#FFF0A8', 1.4), rot); }
  function dig(x, y, r) { return C(x, y, r || 3.4, '#FFD84D', ' stroke="#9A6400" stroke-width="1"') + C(x - 1, y - 1, (r || 3.4) * .35, '#FFF6CC'); }
  function drop(x, y, k) { return G(x, y, k || 1, Pa('M0 -9C5 -2 7 1 7 4A7 7 0 0 1 -7 4C-7 1 -5 -2 0 -9Z', '#1E9BE0', ' stroke="#fff" stroke-width="1.5"') + St('M-3 4q0 3 3 4', '#CDEBFB', 1.6)); }
  function juice(x, y, k) { return G(x, y, k || 1, Pa('M0 -8C4 -2 6 1 6 3.6A6 6 0 0 1 -6 3.6C-6 1 -4 -2 0 -8Z', '#9BD13C', ' stroke="#4F7A10" stroke-width="1.2"') + St('M-2.6 3.4q0 2.4 2.4 3.2', '#EAF8CB', 1.4)); }

  /* ----- front view of a child, 300 × 440, for the five systems ----- */
  function mir(P0) { return P0.map(function (p) { return [-p[0], p[1]]; }); }
  var HALF = [[10, 76], [11, 92], [24, 100], [46, 106], [56, 122], [61, 150], [66, 182], [73, 214], [79, 232], [80, 243], [74, 248], [67, 244], [64, 232], [57, 212], [50, 184], [44, 158], [39, 140], [37, 166], [36, 190], [41, 218], [43, 248], [40, 288], [34, 322], [35, 350], [29, 392], [31, 408], [36, 419], [24, 424], [13, 419], [14, 396], [11, 356], [12, 322], [8, 286], [1, 246]];
  function frontBody(dim) {
    var a = spl(HALF, 5), s = '', fg = 'M78 240L82.5 260M75 242L77.5 265M71.5 242L72 264M68.5 241L67 259M66 234L59.5 246L60 250';
    [1, -1].forEach(function (d) { s += '<g transform="scale(' + d + ' 1)">' + St(fg, '#B98560', 6.6) + St(fg, d > 0 ? '#E8B690' : '#F6D3B4', 4.2) + '</g>'; });
    s += Pa(line(a) + 'L' + line(mir(a).reverse()).slice(1) + 'Z', 'url(#dgSkin)', ' stroke="#B98560" stroke-width="1.5" stroke-linejoin="round"');
    s += St('M-8 162C-20 168 -30 164 -34 156M8 162C20 168 30 164 34 156', '#D29F78', 1.3, ' stroke-opacity=".5"') + C(0, 200, 1.6, '#B98560');
    s += Pa('M-39 212C-20 218 20 218 39 212C44 232 46 262 42 288C32 293 18 293 8 289L1 254H-1L-8 289C-18 293 -32 293 -42 288C-46 262 -44 232 -39 212Z', 'url(#dgShort)', ' stroke="#234A9C" stroke-width="1.3"') + St('M-38 220C-18 226 18 226 38 220M0 226V252', '#234A9C', 1.2, ' stroke-opacity=".6"');
    s += St('M14 326C18 331 26 331 31 327M-14 326C-18 331 -26 331 -31 327M20 422v-4M26 422v-4M-20 422v-4M-26 422v-4', '#C08C66', 1.2);
    return dim ? '<g opacity=".42">' + s + '</g>' : s;
  }
  function frontHead(dim) {
    var s = E(-26, 50, 5, 8, '#EDBE98', ' stroke="#B98560" stroke-width="1.2"') + E(26, 50, 5, 8, '#EDBE98', ' stroke="#B98560" stroke-width="1.2"');
    s += Pa('M-25 42C-25 14 25 14 25 42C26 64 14 81 0 81C-14 81 -26 64 -25 42Z', 'url(#dgSkin)', ' stroke="#B98560" stroke-width="1.4"');
    s += Pa('M-27 46C-32 10 -10 4 2 6C24 6 31 22 27 46C25 38 22 33 17 30C6 34 -8 33 -15 27C-20 32 -25 38 -27 46Z', 'url(#dgHair)') + St('M-18 18C-8 10 10 10 20 20', '#7A5A4A', 1.4, ' stroke-opacity=".6"');
    s += E(-10, 49, 4.4, 3.4, '#FFFFFF') + E(10, 49, 4.4, 3.4, '#FFFFFF') + C(-10, 49.2, 2.5, '#2B1B14') + C(10, 49.2, 2.5, '#2B1B14') + C(-9.2, 48.4, .8, '#fff') + C(10.8, 48.4, .8, '#fff') + St('M-15 42q5 -3 10 0M5 42q5 -3 10 0', '#3A2820', 2) + St('M-1 50C-3 56 -4 59 0 60C2 60 3 59 3 58', '#B98560', 1.4) + St('M-8 67C-4 71 4 71 8 67', '#B4474A', 2.2) + E(-16, 60, 4.5, 3, '#EFA58C', ' fill-opacity=".5"') + E(16, 60, 4.5, 3, '#EFA58C', ' fill-opacity=".5"');
    return dim ? '<g opacity=".5">' + s + '</g>' : s;
  }
  function lungs() {
    var one = 'M-6 126C-10 108 -20 104 -27 118C-35 136 -37 160 -34 178C-26 172 -14 171 -7 175C-5 160 -4 142 -6 126Z', two = 'M6 126C10 108 20 104 27 118C35 136 37 160 34 178C27 173 20 172 15 174C16 164 6 158 6 146Z', s = '';
    s += St('M0 62V74', '#E9B7B0', 4) + Pa('M-4.4 74H4.4V118H-4.4Z', '#F5E6DA', ' stroke="#A06A5A" stroke-width="1.2"');
    for (var i = 0; i < 8; i++) s += St('M-4 ' + (78 + i * 5) + 'Q0 ' + (80.6 + i * 5) + ' 4 ' + (78 + i * 5), '#B98474', 1.5);
    s += St('M0 116C-2 124 -8 126 -14 132M0 116C2 124 8 126 14 132', '#A06A5A', 7) + St('M0 116C-2 124 -8 126 -14 132M0 116C2 124 8 126 14 132', '#F5E6DA', 4.6);
    s += Pa(one, 'url(#dgLung)', ' stroke="#9E4A50" stroke-width="1.4"') + Pa(two, 'url(#dgLung)', ' stroke="#9E4A50" stroke-width="1.4"');
    s += St('M-34 146C-26 142 -16 146 -6 154M34 150C28 144 20 142 8 144', '#A9535A', 1.3) + St('M-26 122C-31 134 -32 146 -31 156M24 118C29 126 31 136 31 146', '#FBDAD6', 3, ' stroke-opacity=".7"');
    return s + Pa('M-3 52C-4 57 -6 60 0 61C6 60 4 57 3 52Z', '#EFA58C', ' stroke="#9E4A50" stroke-width="1.2"');
  }
  function heart(x, y, k) {
    return G(x, y, k, St('M-3 -12C-4 -22 4 -27 9 -22C13 -18 11 -13 10 -10', '#7F1D22', 8) + St('M-3 -12C-4 -22 4 -27 9 -22C13 -18 11 -13 10 -10', '#D8463F', 5.4) + St('M-9 -22V-8', '#22408A', 6.6) + St('M-9 -22V-8', '#4C78D0', 4.2) + Pa('M-2 -10C-14 -16 -20 -4 -15 6C-10 15 2 20 10 25C17 16 20 4 15 -6C11 -14 3 -14 -2 -10Z', 'url(#dgHeart)', ' stroke="#7F1D22" stroke-width="1.6"') + St('M0 -8C2 2 6 12 9 20M3 4C-2 7 -6 7 -9 5', '#F2A49A', 1.6, ' stroke-opacity=".8"') + E(-9, -3, 3, 5, '#F7A79D', ' fill-opacity=".7"'));
  }
  function vessels() {
    var red = [[[3, 130], [2, 104], [4, 84], [9, 62], [6, 34]], [[4, 104], [22, 106], [46, 116], [54, 150], [60, 188], [70, 222], [75, 246]], [[3, 106], [-20, 105], [-44, 116], [-51, 150], [-57, 188], [-67, 222], [-73, 246]], [[4, 160], [3, 190], [3, 214], [12, 236], [24, 280], [22, 326], [24, 370], [22, 412]], [[2, 208], [-9, 236], [-21, 280], [-19, 326], [-21, 370], [-19, 412]]];
    var small = ['M52 142C46 150 45 158 47 168M57 172C64 182 64 190 65 198M-50 142C-44 150 -43 158 -45 168M-55 172C-62 182 -62 190 -63 198', 'M3 180C16 180 26 186 32 196M3 180C-12 180 -22 186 -30 196M3 196C12 200 22 204 32 214M3 196C-10 200 -20 204 -30 214', 'M20 262C32 270 36 280 36 292M-17 262C-29 270 -33 280 -33 292M23 300C14 308 12 318 14 328M-20 300C-11 308 -9 318 -11 328M23 346C31 354 31 368 30 378M-20 346C-28 354 -28 368 -27 378', 'M8 66C15 58 18 48 16 38M4 84C-10 66 -14 52 -10 34M6 42C0 34 -2 30 0 24', 'M12 136C22 134 28 142 30 156M-6 136C-18 134 -24 142 -28 156'], s = '';
    small.forEach(function (d) { s += '<g transform="translate(-2.4 1.4)">' + St(d, '#4C78D0', 1.3) + '</g>' + St(d, '#D8463F', 1.4); });
    red.forEach(function (p) { var d = line(spl(p, 6)); s += '<g transform="translate(-4 1)">' + St(d, '#22408A', 3.8) + St(d, '#5C88E0', 2.2) + '</g>' + St(d, '#8A1F22', 4.2) + St(d, '#E25A50', 2.6); });
    return s + heart(4, 143, .95);
  }
  function bone(x1, y1, x2, y2, w, k) {
    var L = Math.sqrt((x2 - x1) * (x2 - x1) + (y2 - y1) * (y2 - y1)), a = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI; k = k || 1.6;
    var h = w * k, d = 'M0 0C' + n(-h * .7) + ' ' + n(-h * 1.1) + ' ' + n(h * .6) + ' ' + n(-h * 1.4) + ' ' + n(h * 1.3) + ' ' + n(-w * .6) + 'C' + n(L * .35) + ' ' + n(-w * .42) + ' ' + n(L * .65) + ' ' + n(-w * .42) + ' ' + n(L - h * 1.3) + ' ' + n(-w * .6) + 'C' + n(L - h * .6) + ' ' + n(-h * 1.4) + ' ' + n(L + h * .7) + ' ' + n(-h * 1.1) + ' ' + n(L) + ' 0C' + n(L + h * .7) + ' ' + n(h * 1.1) + ' ' + n(L - h * .6) + ' ' + n(h * 1.4) + ' ' + n(L - h * 1.3) + ' ' + n(w * .6) + 'C' + n(L * .65) + ' ' + n(w * .42) + ' ' + n(L * .35) + ' ' + n(w * .42) + ' ' + n(h * 1.3) + ' ' + n(w * .6) + 'C' + n(h * .6) + ' ' + n(h * 1.4) + ' ' + n(-h * .7) + ' ' + n(h * 1.1) + ' 0 0Z';
    return '<g transform="translate(' + n(x1) + ' ' + n(y1) + ') rotate(' + n(a) + ')">' + Pa(d, 'url(#dgBone)', ' stroke="#8C7A4E" stroke-width="1"') + '</g>';
  }
  function bones() {
    var s = '', i, b = ' stroke="#8C7A4E" stroke-width="1"';
    for (i = 0; i < 22; i++) { var y = 84 + i * 5.9, w = 5.4 + i * .16; s += St('M' + n(-w * .9 - 1.6) + ' ' + n(y + 1.6) + 'H' + n(w * .9 + 1.6), '#B7A67C', 1.4) + R(-w / 2, y - 1.8, w, 4.8, 'url(#dgBone)', 1.6, ' stroke="#8C7A4E" stroke-width=".8"'); }
    for (i = 0; i < 9; i++) {
      var y0 = 108 + i * 7, wd = 17 + 15 * Math.sin(Math.min(1, (i + 1) / 6) * 1.57), yb = y0 + 7, ye = y0 + 13 + i * .9, xe = i < 7 ? 3.4 + i * .9 : 15 + (i - 7) * 5;
      [1, -1].forEach(function (d) { var p = 'M' + d * 3 + ' ' + y0 + 'C' + n(d * wd * .8) + ' ' + n(y0 - 5) + ' ' + n(d * (wd + 4)) + ' ' + n(yb + 2) + ' ' + n(d * wd * .86) + ' ' + n(ye - 1) + 'Q' + n(d * wd * .6) + ' ' + n(ye + 3) + ' ' + n(d * xe) + ' ' + n(ye); s += St(p, '#8C7A4E', 4) + St(p, '#FBF4DD', 2.5); });
    }
    s += Pa('M-3.6 110H3.6L2.8 160L0 168L-2.8 160Z', 'url(#dgBone)', b);
    [1, -1].forEach(function (d) {
      s += '<g transform="scale(' + d + ' 1)">' + Pa('M34 110C44 116 42 134 34 142C30 132 28 120 34 110Z', 'url(#dgBone)', b) + bone(4, 107, 45, 109, 3.2, 1.1) + bone(50, 118, 55, 170, 5.2) + bone(56, 180, 65, 224, 3) + bone(60, 178, 71, 223, 3.2);
      for (var f = 0; f < 4; f++) s += St('M' + (68 + f * 2.7) + ' 231L' + n(67.5 + f * 3.5) + ' ' + n(252 - Math.abs(f - 1.5) * 2.4), '#8C7A4E', 3.1) + St('M' + (68 + f * 2.7) + ' 231L' + n(67.5 + f * 3.5) + ' ' + n(252 - Math.abs(f - 1.5) * 2.4), '#FBF4DD', 1.8);
      s += E(70, 229, 5.4, 3.4, 'url(#dgBone)', b) + Pa('M3 214C10 206 26 196 35 204C39 214 32 228 26 238C22 244 14 246 12 238C10 232 6 232 3 236Z', 'url(#dgBone)', b) + E(17, 236, 3.4, 4.4, '#D9C79C', b);
      s += bone(29, 232, 23, 316, 6.6) + bone(20, 329, 21, 400, 5.4) + bone(28, 332, 27, 398, 2.4, 1.3) + E(23, 322, 5.2, 5.4, 'url(#dgBone)', b);
      s += Pa('M17 404C22 400 28 402 31 408C36 414 38 419 34 421C28 423 18 423 15 419C14 414 14 408 17 404Z', 'url(#dgBone)', b) + St('M20 412L18 420M25 411L25 421M30 412L31 420', '#8C7A4E', 1) + '</g>';
    });
    s += Pa('M0 12C18 12 25 26 24 42C24 52 20 56 18 60C17 70 10 80 0 80C-10 80 -17 70 -18 60C-20 56 -24 52 -24 42C-25 26 -18 12 0 12Z', 'url(#dgBone)', ' stroke="#8C7A4E" stroke-width="1.4"');
    s += E(-9.4, 46, 6, 6.4, '#5B4B30') + E(9.4, 46, 6, 6.4, '#5B4B30') + Pa('M0 53L-3.6 61H3.6Z', '#5B4B30') + R(-9, 65.4, 18, 7, '#FFFFFF', 2, b) + St('M-9 69H9M-6 65.4v7M-3 65.4v7M0 65.4v7M3 65.4v7M6 65.4v7', '#8C7A4E', .9) + St('M-19 58C-16 62 -13 63 -11 63M19 58C16 62 13 63 11 63', '#B7A67C', 1.4);
    return s;
  }
  function spin(x1, y1, x2, y2, w) {
    var L = Math.sqrt((x2 - x1) * (x2 - x1) + (y2 - y1) * (y2 - y1)), a = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI, s = '', i;
    s = Pa('M0 0C' + n(L * .2) + ' ' + n(-w * .75) + ' ' + n(L * .6) + ' ' + n(-w * .7) + ' ' + n(L) + ' 0C' + n(L * .6) + ' ' + n(w * .7) + ' ' + n(L * .2) + ' ' + n(w * .75) + ' 0 0Z', 'url(#dgMus)', ' stroke="#7A1F22" stroke-width="1.1"');
    for (i = -1; i <= 1; i++) s += St('M' + n(L * .1) + ' ' + n(i * w * .1) + 'C' + n(L * .3) + ' ' + n(i * w * .34) + ' ' + n(L * .6) + ' ' + n(i * w * .32) + ' ' + n(L * .88) + ' ' + n(i * w * .06), '#F2A99B', .9, ' stroke-opacity=".7"');
    return '<g transform="translate(' + n(x1) + ' ' + n(y1) + ') rotate(' + n(a) + ')">' + s + '</g>';
  }
  function muscles() {
    var s = '', b = ' stroke="#7A1F22" stroke-width="1.1"';
    [1, -1].forEach(function (d) {
      s += '<g transform="scale(' + d + ' 1)">' + Pa('M3 80L9 78C10 90 14 97 30 102L4 106Z', 'url(#dgMus)', b) + St('M5 84C6 94 10 100 20 102', '#F2A99B', .9);
      s += Pa('M2 110C14 104 30 106 40 116C42 128 34 142 20 144C10 144 3 140 2 134Z', 'url(#dgMus)', b) + St('M4 114C16 112 28 114 38 120M4 122C16 121 28 122 38 124M4 130C14 131 24 132 34 130M5 137C14 139 20 139 28 137', '#F2A99B', .9, ' stroke-opacity=".75"');
      s += Pa('M36 108C48 102 60 114 59 134C56 140 52 142 50 146C46 134 42 122 36 108Z', 'url(#dgMus)', b) + St('M42 110C50 116 53 128 51 140M47 108C55 116 57 126 55 136', '#F2A99B', .9);
      s += spin(45, 134, 54, 186, 15) + spin(56, 140, 62, 184, 10) + spin(53, 178, 66, 236, 11) + spin(62, 178, 73, 236, 12);
      s += Pa('M21 146C30 144 36 140 37 142C36 164 35 190 38 212C32 214 26 214 21 212Z', 'url(#dgMus)', b) + St('M35 150L23 160M35 164L23 174M35 178L23 188M36 192L23 202', '#F2A99B', .9, ' stroke-opacity=".75"');
      for (var i = 0; i < 4; i++) s += R(1.4, 147 + i * 16.6, 17.4, 15, 'url(#dgMus)', 4.6, b) + St('M4 ' + (151 + i * 16.6) + 'v7M8 ' + (150 + i * 16.6) + 'v9M12 ' + (150 + i * 16.6) + 'v9M15.6 ' + (151 + i * 16.6) + 'v7', '#F2A99B', .8, ' stroke-opacity=".7"');
      s += spin(38, 218, 27, 320, 17) + spin(8, 236, 18, 318, 16) + spin(22, 216, 23, 322, 18) + spin(31, 334, 27, 402, 13) + spin(15, 332, 19, 400, 12) + spin(23, 330, 23, 404, 10) + E(23, 325, 5.4, 5, '#F3DFC7', b) + '</g>';
    });
    s += St('M0 146V212', '#F3DFC7', 1.8);
    s += '<g opacity=".95">' + Pa('M-22 34C-22 18 22 18 22 34C12 28 -12 28 -22 34Z', 'url(#dgMus)', b) + [1, -1].map(function (d) { return '<g transform="scale(' + d + ' 1)">' + Pa('M12 58C18 54 24 56 23 62C20 70 15 74 10 72Z', 'url(#dgMus)', b) + '</g>'; }).join('') + '</g>';
    return s;
  }
  function digFront() {
    return G(-89.5, 32, .48, gulletArt(spl([[186, 70, 6], [187, 112, 6], [189, 160, 5.5], [191, 214, 5.5], [200, 241, 6]], 8)) + smallArt() + largeArt() + stomachArt()) + E(0, 67, 9, 4.4, 'url(#dgCav)', ' stroke="#8E2F38" stroke-width="1.2"') + E(0, 69, 6, 2.2, '#F08F92') + R(-6, 63.6, 12, 2.6, '#FFFFFF', 1);
  }
  var SYS = {
    dig: { n: 'Digestive', art: digFront, job: '<b>breaks down food</b> so that it can pass into the blood', parts: 'mouth, gullet, stomach, small intestine, large intestine' },
    res: { n: 'Respiratory', art: lungs, job: 'takes in <b>oxygen</b> and removes <b>carbon dioxide</b>', parts: 'nose, windpipe, lungs' },
    cir: { n: 'Circulatory', art: vessels, job: '<b>carries</b> digested food, water and oxygen to <b>all parts of the body</b>, and carries waste away', parts: 'heart, blood, blood vessels' },
    ske: { n: 'Skeletal', art: bones, job: '<b>supports</b> the body, gives it <b>shape</b> and <b>protects</b> the soft parts inside', parts: 'bones' },
    mus: { n: 'Muscular', art: muscles, job: 'works with the bones to <b>move</b> the body', parts: 'muscles' }
  };
  var SK = ['dig', 'res', 'cir', 'ske', 'mus'];
  function front(k) { return '<g transform="translate(150 6)">' + frontBody(!!k) + frontHead(!!k) + (k ? SYS[k].art() : '') + '</g>'; }

  /* ----- labels ----- */
  function T(x, y, s, cls, anchor) { return '<text class="' + (cls || 'vt') + '" x="' + n(x) + '" y="' + n(y) + '" text-anchor="' + (anchor || 'middle') + '">' + s + '</text>'; }
  function lab(x, y, s) { var w = s.length * 7.7 + 20; return R(x - w / 2, y - 14, w, 26, '#FFFFFF', 13, ' stroke="#CBD5E1"') + '<text x="' + n(x) + '" y="' + n(y + 4) + '" text-anchor="middle" style="font:700 14px system-ui,sans-serif;fill:#0F172A">' + s + '</text>'; }
  function flag(x, y, s, kind) { var w = s.length * 7.4 + 20, c = kind === 'no' ? '#BE123C' : kind === 'ok' ? '#15803D' : '#0F172A'; return R(x - w / 2, y - 13, w, 25, c, 12.5) + '<text x="' + n(x) + '" y="' + n(y + 4.5) + '" text-anchor="middle" style="font:700 13.5px system-ui,sans-serif;fill:#fff">' + s + '</text>'; }
  function lead(x1, y1, x2, y2, c) { return St('M' + n(x1) + ' ' + n(y1) + 'L' + n(x2) + ' ' + n(y2), '#FFFFFF', 4.5) + St('M' + n(x1) + ' ' + n(y1) + 'L' + n(x2) + ' ' + n(y2), c || '#0F172A', 1.8) + C(x2, y2, 3.2, c || '#0F172A', ' stroke="#fff" stroke-width="1"'); }
  function ar(x1, y1, x2, y2, c, w) { var a = Math.atan2(y2 - y1, x2 - x1), h = 8; w = w || 4; return St('M' + n(x1) + ' ' + n(y1) + 'L' + n(x2) + ' ' + n(y2) + 'M' + n(x2 - h * Math.cos(a - .6)) + ' ' + n(y2 - h * Math.sin(a - .6)) + 'L' + n(x2) + ' ' + n(y2) + 'L' + n(x2 - h * Math.cos(a + .6)) + ' ' + n(y2 - h * Math.sin(a + .6)), c, w); }
  function bg(w, h) { return R(0, 0, w, h, 'url(#dgBg)'); }
  (function () { var d = document.createElement('div'); d.setAttribute('aria-hidden', 'true'); d.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden'; d.innerHTML = '<svg width="0" height="0">' + DEFS + '</svg>'; document.body.insertBefore(d, document.body.firstChild); })();
  function press(sel, attr, val) { $$(sel).forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute(attr) === String(val))); }); }
  function tabs(host, list, sel) {
    $(host).innerHTML = list.map(function (t) { return '<button type="button" class="lab-tab' + (t[0] === sel ? ' cur' : '') + '" data-tab="' + t[0] + '" aria-pressed="' + (t[0] === sel) + '">' + t[1] + (t[2] ? ' <span class="tick">✓</span>' : '') + '</button>'; }).join('');
  }
  function table(head, rows) { return '<div class="scroll"><table class="data"><thead><tr>' + head.map(function (h) { return '<th scope="col">' + h + '</th>'; }).join('') + '</tr></thead><tbody>' + rows.map(function (r) { return '<tr>' + r.map(function (c, i) { return i ? '<td>' + c + '</td>' : '<td class="rowname">' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>'; }

  /* =================================================================
     Close-up drawings
     ================================================================= */
  /* mouth, side view cut open. a: jaw angle · chew 0–4: how far the food is broken down · t: time for small movements */
  var MP = (function () { var q = rnd(23), o = [], i; for (i = 0; i < 22; i++) o.push([q(), q(), q(), i]); return o; })();
  function toothRow(up) {
    var t = [[88, 11, 'f'], [100, 11, 'f'], [112, 11, 'f'], [124, 13, 'c'], [139, 21, 'm'], [161, 22, 'm'], [184, 23, 'm'], [208, 22, 'm']], s = '';
    t.forEach(function (p) {
      var x = p[0], w = p[1], h = p[2] === 'c' ? 23 : p[2] === 'f' ? 21 : 19, d;
      if (p[2] === 'f') d = 'M' + x + ' 0C' + (x - 1) + ' 8 ' + (x - .5) + ' 14 ' + (x + .6) + ' ' + h + 'H' + (x + w - .6) + 'C' + (x + w + .5) + ' 14 ' + (x + w + 1) + ' 8 ' + (x + w) + ' 0Z';
      else if (p[2] === 'c') d = 'M' + x + ' 0C' + (x - 1) + ' 9 ' + (x + 1) + ' 15 ' + (x + w / 2) + ' ' + h + 'C' + (x + w - 1) + ' 15 ' + (x + w + 1) + ' 9 ' + (x + w) + ' 0Z';
      else d = 'M' + (x + 1) + ' 0C' + (x - 1.5) + ' 8 ' + (x - .5) + ' 14 ' + (x + 1) + ' ' + (h - 2) + 'Q' + (x + w * .25) + ' ' + (h + 4) + ' ' + (x + w * .5) + ' ' + (h - 3) + 'Q' + (x + w * .75) + ' ' + (h + 4) + ' ' + (x + w - 1) + ' ' + (h - 2) + 'C' + (x + w + .5) + ' 14 ' + (x + w + 1.5) + ' 8 ' + (x + w - 1) + ' 0Z';
      s += Pa(d, 'url(#dgTooth)', ' stroke="#A79F86" stroke-width="1"') + St('M' + n(x + w * .28) + ' 5V' + (h - 7), '#FFFFFF', 2.4);
    });
    return '<g' + (up ? '' : ' transform="translate(0 0) scale(1 -1)"') + '>' + s + '</g>';
  }
  function foodAt(chew, t, gone) {
    var s = '', k = clamp01(chew / 4), i, r = lerp(17, 3.2, Math.pow(k, .7)), N = chew < .5 ? 3 : chew < 1.5 ? 6 : chew < 2.5 ? 11 : chew < 3.5 ? 17 : 22;
    if (gone) return '';
    if (k >= 1) { s += E(244, 137, 25, 13, '#D8B377', ' stroke="#96703A" stroke-width="1.4"'); for (i = 0; i < 22; i++) { var a = i * 2.4, d = Math.sqrt(i / 22) * .8; s += blob(244 + 24 * d * Math.cos(a), 137 + 12 * d * Math.sin(a), 2.9, i + 3, FC[i % 3]); } return s + St('M225 130Q238 122 256 127', '#FFFFFF', 2.4, ' stroke-opacity=".75"'); }
    for (i = 0; i < N; i++) { var p = MP[i], j = Math.sin(t * 9 + i * 1.7) * 3 * (t ? 1 : 0); s += blob(chew < .5 ? 142 + i * 30 : 132 + p[0] * 92 + j, chew < .5 ? 143 + (i % 2) * 3 : 136 + p[1] * 15 + j * .6, r * (.75 + .5 * p[2]), i + 3, FC[chew < .5 ? i % 3 : i % 3]); }
    return s;
  }
  function chewArt(o) {
    var a = o.a, w = o.wet || 0, s = bg(400, 260), i;
    s += Pa('M91 90H314V260H272V190L91 150Z', '#96363F') + Pa('M176 214C206 228 226 240 230 262H284V190H200Z', '#F0C6A1') + St('M184 222C208 230 226 242 229 262', '#B98560', 1.6);
    s += '<g transform="rotate(' + n(-a) + ' 300 130)">' + Pa('M91 128H292V196L91 160Z', '#96363F') + '</g>';
    s += '<g transform="rotate(' + n(-a) + ' 300 130)">' + Pa('M150 190C150 160 176 146 210 146C246 146 276 158 284 190Z', 'url(#dgTong)', ' stroke="#9C3C46" stroke-width="1.2"') + St('M172 160C190 151 222 150 246 157', '#FBC3C2', 4, ' stroke-opacity=".6"') + '</g>';
    s += '<g transform="rotate(' + n(-a * (o.chew >= 4 ? 1 : .5)) + ' 300 130)">' + foodAt(o.chew, o.t || 0, o.gone) + '</g>';
    for (i = 0; i < Math.round(w * 9); i++) { var u = ((o.t || 0) * .9 + i * .37) % 1; s += G(118 + (i * 31) % 134, lerp(122, 150, u), .62, drop(0, 0)); }
    /* lower jaw */
    s += '<g transform="rotate(' + n(-a) + ' 300 130)">' + Pa('M84 146C74 141 56 144 56 154C56 162 64 164 65 170C66 178 60 184 62 194C66 214 92 226 118 226C160 226 214 224 262 236L286 236L290 190C284 178 270 176 250 176C200 176 150 172 100 160Z', '#F0C6A1') + St('M84 146C74 141 56 144 56 154C56 162 64 164 65 170C66 178 60 184 62 194C66 214 92 226 118 226C150 226 176 224 204 226', '#B98560', 1.6) +
      Pa('M84 146C92 150 96 156 108 160C150 168 200 170 236 172C256 173 270 176 280 190C240 184 160 186 110 176C94 172 84 160 84 146Z', '#E5848A', ' stroke="#A8464F" stroke-width="1"') + G(0, 164, 1, toothRow(false)) + St('M92 162C130 170 190 171 234 172', '#F3A9AB', 5) + St('M60 150C66 146 76 146 84 149', '#D98C80', 4) + '</g>';
    /* head, roof of the mouth and back of the throat */
    s += Pa('M400 0H100C92 14 90 26 84 38C74 54 54 64 48 74C44 82 52 90 66 90C72 90 74 92 72 97C68 104 56 104 54 113C53 121 66 125 84 121C98 104 130 96 180 96C236 96 268 102 288 118C304 132 306 160 306 190V260H400Z', 'url(#dgSkin)', ' stroke="#B98560" stroke-width="1.6"');
    s += Pa('M84 121C98 104 130 96 180 96C236 96 268 102 288 118C304 132 306 160 306 190V260H318V190C318 154 312 128 296 112C270 90 230 84 180 84C130 84 96 92 78 110Z', '#E5848A', ' stroke="#A8464F" stroke-width="1"') + G(0, 113, 1, toothRow(true)) + St('M88 112C130 106 190 106 232 113', '#F3A9AB', 5);
    s += St('M62 84C66 78 74 80 74 87', '#B98560', 1.8) + St('M58 108C66 104 76 106 84 111', '#D98C80', 4) + Pa('M110 26C120 16 140 16 150 27C138 34 122 34 110 26Z', '#FFFFFF') + C(124, 25, 7.5, '#6B4226') + C(124, 25, 4, '#1B110C') + C(121.6, 22.6, 1.6, '#FFFFFF') + St('M108 26C118 14 140 14 152 26', '#3A2820', 3) + St('M106 7C120 -1 140 0 154 7', '#3A2820', 5) + E(196, 52, 26, 13, '#EFA58C', ' fill-opacity=".35"');
    s += '<g transform="rotate(' + n(-a) + ' 300 130)">' + Pa('M246 204H284V280H246Z', '#F0C6A1') + St('M292 197C284 214 280 230 280 270', '#A8464F', 9) + St('M292 197C284 214 280 230 280 270', '#E5848A', 7) + '</g>';
    return s;
  }

  /* gullet squeezing, in the body and close up · u: how far the food ball has gone 0–1 · lie */
  function gulBulge(u) { var L = GUL.length; return GUL.map(function (q, i) { var d = i / L - u; return [q[0], q[1], u < 0 || u > 1 ? q[2] : q[2] + 6.2 * Math.exp(-d * d * 160) - 3 * Math.exp(-(d + .13) * (d + .13) * 200)]; }); }
  /* every drawing gets its own clip id: a copy in a hidden scene must never be the one that is used */
  var CID = 0;
  function swallowArt(u, rot) {
    var id = ++CID;
    var inn = bodyCut({ hl: ['gullet', 'stomach'], gul: u > 0 && u < 1 ? gulBulge(u) : null }), p = along(GUL, u), s = bg(400, 260);
    if (u > 0 && u < 1) inn += blob(p[0], p[1], 7, 4, FC[3]); else if (u >= 1) inn += blob(214, 268, 8, 4, FC[3]); else inn += blob(160, 91, 7, 4, FC[3]);
    s += '<defs><clipPath id="swc' + id + '"><rect x="8" y="8" width="236" height="244" rx="12"/></clipPath><clipPath id="swd' + id + '"><circle cx="322" cy="118" r="70"/></clipPath></defs>';
    s += '<g clip-path="url(#swc' + id + ')">' + (rot > .5 ? R(8, 8, 236, 244, 'url(#dgWall)') : R(8, 8, 236, 244, '#DCEFF6')) + '<g transform="rotate(' + n(rot * 90) + ' 126 130)">' + G(126 - 188 * .77, 130 - 162 * .77, .77, inn) + '</g></g>' + R(8, 8, 236, 244, 'none', 12, ' stroke="#CBD5E1" stroke-width="1.5"');
    /* close-up */
    var end = u >= 1, v = clamp01(u), y = end ? 400 : lerp(-52, 46, v), Q = [], i, z;
    for (i = 0; i <= 44; i++) { var yy = -88 + i * 4, d1 = yy - y, d2 = yy - (y - 34); Q.push([0, yy, 13 + 13 * Math.exp(-d1 * d1 / 420) - 9.5 * Math.exp(-d2 * d2 / 300)]); }
    z = Pa(sweep(Q, 15, 1), '#D9796B', ' stroke="#8E3A36" stroke-width="1.6"');
    for (i = 2; i < 43; i += 2) { var r = Q[i][2]; z += St('M' + n(r + 3) + ' ' + n(Q[i][1]) + 'H' + n(r + 13) + 'M' + n(-r - 3) + ' ' + n(Q[i][1]) + 'H' + n(-r - 13), '#A84C44', 1.7, ' stroke-opacity=".75"'); }
    z += Pa(sweep(Q, 0, 1), '#FBE3DA', ' stroke="#B9685C" stroke-width="1.4"') + blob(0, y, 18, 4, FC[3]) + blob(-5, y - 3, 4, 9, FC[2]) + blob(6, y + 5, 4, 5, FC[0]) + ar(-58, y - 34, -26, y - 34, '#1D4ED8', 5) + ar(58, y - 34, 26, y - 34, '#1D4ED8', 5) + ar(47, y - 2, 47, y + 30, '#15803D', 5);
    s += C(322, 118, 70, '#FFFFFF') + '<g clip-path="url(#swd' + id + ')"><g transform="translate(322 118) rotate(' + n(rot * 90) + ')">' + z + '</g></g>' + C(322, 118, 70, 'none', ' stroke="#334155" stroke-width="5"');
    s += T(322, 208, 'Gullet, bigger', 'vt b') + ar(262, 226, 280, 226, '#1D4ED8', 3.5) + T(288, 231, 'muscles squeeze', 'vt sm', 'start') + ar(262, 245, 280, 245, '#15803D', 3.5) + T(288, 250, 'food moves', 'vt sm', 'start');
    return s;
  }

  /* stomach cut open · h: hours 0–3 · t: churning time */
  var SBIG = [[196, 66, 34], [246, 92, 52], [252, 146, 54], [206, 190, 40], [146, 196, 24], [104, 186, 15], [72, 184, 13]];
  var SB = spl(SBIG, 9), SF = (function () { var q = rnd(7), o = []; for (var i = 0; i < 18; i++) o.push([q(), q(), q()]); return o; })();
  function stomachBig(h, t, moving) {
    var id = ++CID;
    var L = SB.length, w = t % 1, Q = SB.map(function (q, i) { var u = i / L, d = u - (w * 1.3 - .1); return [q[0], q[1], q[2] * (moving ? 1 - .2 * Math.exp(-d * d * 90) - .1 * Math.exp(-(d + .5) * (d + .5) * 90) - .1 * Math.exp(-(d - .5) * (d - .5) * 90) : 1)]; }), i, s = bg(400, 270), k = h / 3;
    /* cavity as round slices joined together, so it stays smooth on the inside bend */
    function shape(add, f) { var o = ''; for (var j = 0; j < Q.length - 1; j++) { var a = Q[j], b = Q[j + 1]; for (var m = 0; m < 3; m++) o += C(lerp(a[0], b[0], m / 3), lerp(a[1], b[1], m / 3), lerp(a[2], b[2], m / 3) + add, f); } return o; }
    var gl = [[158, -8, 13], [160, 20, 13], [172, 48, 13]], gq = spl(gl, 6);
    s += Pa(sweep(gq, 15, 1), '#8E3A36') + shape(17, '#8E3A36') + Pa(sweep(gq, 13, 1), '#D9796B') + shape(15.4, '#D9796B') + shape(9, '#C96458') + shape(6.5, '#E89A8C') + Pa(sweep(gq, 5, 1), '#E89A8C') + Pa(sweep(gq, 0, 1), '#FBE3DA') + shape(0, '#FBE3DA');
    for (i = 5; i < L - 4; i += 3) { var v = nrm(Q, i), q = Q[i]; [1, -1].forEach(function (d) { if (d < 0 && i < 39) return; if (d > 0 && i < 8) return; s += St('M' + n(q[0] + d * v[0] * (q[2] + 10)) + ' ' + n(q[1] + d * v[1] * (q[2] + 10)) + 'L' + n(q[0] + d * v[0] * (q[2] + 14.6)) + ' ' + n(q[1] + d * v[1] * (q[2] + 14.6)), '#A84C44', 2); }); }
    /* what is inside */
    var cl = '<clipPath id="stc' + id + '">' + shape(-.5, '#000') + '</clipPath>', lv = lerp(150, 122, clamp01(h * .7)), wob = moving ? Math.sin(t * 12) * 5 : 0, col = mix('#EFE7A8', '#D2A565', Math.min(1, k * 1.1)), c2 = mix('#DCD07A', '#A97B40', k), inn = '';
    inn += Pa('M40 ' + n(lv + wob) + 'Q110 ' + n(lv - 9 - wob) + ' 180 ' + n(lv + 2) + 'T320 ' + n(lv + wob * .6) + 'V260H40Z', col) + St('M40 ' + n(lv + wob) + 'Q110 ' + n(lv - 9 - wob) + ' 180 ' + n(lv + 2) + 'T320 ' + n(lv + wob * .6), '#FFFBE0', 2.4, ' stroke-opacity=".8"');
    for (i = 0; i < 16; i++) inn += E(120 + (i * 61) % 180, 162 + (i * 37) % 74, 7 + i % 5, 2, c2, ' fill-opacity="' + n(.2 + k * .4) + '"');
    SF.forEach(function (p, j) { var r = lerp(12.5, .9, Math.pow(k, .75)) * (.75 + .5 * p[2]), a = p[0] * 6.283 + (moving ? t * 5 * (j % 2 ? 1 : -1) : 0) * .5, d = Math.sqrt(p[1]) * 46; inn += blob(238 + d * Math.cos(a) * 1.05 - (j % 4 === 0 ? 14 : 0), Math.max(lv + 6, 170 + d * .85 * Math.sin(a)), r, j + 2, FC[j % 4]); });
    s += '<defs>' + cl + '</defs><g clip-path="url(#stc' + id + ')">' + inn + '</g>';
    if (h > 0) [[214, 56, 0], [262, 70, .3], [286, 100, .6], [184, 88, .8], [234, 60, .5]].forEach(function (p) { var u = moving ? (t * 1.6 + p[2]) % 1 : p[2] * .5; s += juice(p[0], p[1] + u * 24, .78); });
    return s;
  }

  /* model stomach: two zip bags, each with a biscuit and water · p: how broken B is */
  function bagsArt(p, sq) {
    var s = R(0, 0, 400, 176, 'url(#dgWall)') + R(0, 176, 400, 74, 'url(#dgWood)') + R(0, 176, 400, 4, '#EBC08F') + St('M0 200Q100 196 200 200T400 200M0 226Q100 222 200 226T400 226', '#9C6533', 1, ' stroke-opacity=".45"');
    function bag(x, nm, q, k) {
      var i, d, l = -56 + 7 * k, r = 56 - 7 * k, b = 'M' + (x - 56) + ' 34H' + (x + 56) + 'C' + (x + 58) + ' 80 ' + n(x + r + 2) + ' 120 ' + (x + 58) + ' 186Q' + x + ' 198 ' + (x - 58) + ' 186C' + n(x + l - 2) + ' 120 ' + (x - 58) + ' 80 ' + (x - 56) + ' 34Z', g = E(x, 195, 62, 6, '#7A4B22', ' fill-opacity=".3"') + Pa(b, '#EAF6FB', ' stroke="#7C9BAD" stroke-width="2" fill-opacity=".9"');
      g += Pa('M' + (x - 55) + ' 122Q' + (x - 25) + ' ' + n(116 + 5 * k) + ' ' + x + ' 122T' + (x + 55) + ' 122L' + (x + 56) + ' 184Q' + x + ' 195 ' + (x - 56) + ' 184Z', mix('#BFE6F7', '#D9BC8A', q)) + St('M' + (x - 55) + ' 122Q' + (x - 25) + ' ' + n(116 + 5 * k) + ' ' + x + ' 122T' + (x + 55) + ' 122', '#FFFFFF', 2.4);
      if (q < .25) { g += C(x, 154, 27, '#D9A35C', ' stroke="#94631F" stroke-width="2"') + C(x, 154, 21.5, '#E8BC79') + St('M' + (x - 14) + ' 142A20 20 0 0 1 ' + (x + 4) + ' 135', '#F8DDAE', 3); for (i = 0; i < 9; i++) g += C(x - 11 + (i % 3) * 11, 143 + Math.floor(i / 3) * 11, 1.7, '#94631F'); if (q > .05) g += St('M' + (x - 20) + ' 146L' + (x - 4) + ' 152L' + (x + 2) + ' 168L' + (x + 14) + ' 176M' + (x - 4) + ' 152L' + (x + 10) + ' 134', '#6E4714', 2.4); }
      else for (i = 0; i < 40; i++) { d = SF[i % 18]; g += blob(x - 44 + ((i * 37 + d[0] * 30) % 88), 132 + ((i * 23 + d[1] * 20) % 50), lerp(9.5, 2.1, q) * (.6 + .6 * d[2]), i + 4, FC[3]); }
      g += R(x - 58, 30, 116, 9, '#2563EB', 4) + St('M' + (x - 54) + ' 33H' + (x + 54), '#93C5FD', 1.8) + St('M' + (x - 44) + ' 52C' + (x - 46) + ' 78 ' + (x - 42) + ' 96 ' + (x - 45) + ' 112', '#FFFFFF', 4);
      return g + lab(x, 220, 'Bag ' + nm);
    }
    s += bag(108, 'A', 0, 0) + bag(292, 'B', p, sq);
    if (sq) s += ar(214, 140, lerp(226, 236, sq), 140, '#1D4ED8', 6) + ar(370, 140, lerp(358, 348, sq), 140, '#1D4ED8', 6) + flag(292, 16, 'squeeze, squeeze');
    if (p >= 1) s += flag(108, 16, 'still one big piece') + flag(292, 16, 'broken into tiny bits', 'ok');
    return s;
  }

  /* small intestine wall close-up with blood beside it */
  function wallBase(t) {
    var s = bg(400, 280), i, x, top = 'M0 62', bot = 'M0 150';
    for (x = 0; x < 400; x += 25) { top += 'q6 15 12.5 15t12.5 -15'; bot += 'q6 -17 12.5 -17t12.5 17'; }
    s += R(0, 30, 400, 40, '#D9796B') + St('M0 30H400', '#8E3A36', 3) + R(0, 34, 400, 10, '#C96458');
    s += R(0, 60, 400, 92, '#FCEDE3') + Pa(top + 'V44H0Z', '#EDA08F', ' stroke="#B9685C" stroke-width="1.4"');
    for (x = 12; x < 400; x += 25) s += St('M' + n(x + .5) + ' 52V70M' + n(x + .5) + ' 141V164', '#F9CBBE', 3.4);
    s += Pa(bot + 'V178H0Z', '#EDA08F', ' stroke="#B9685C" stroke-width="1.4"') + R(0, 166, 400, 10, '#D9796B') + St('M0 178H400', '#8E3A36', 2.4);
    for (x = 12; x < 400; x += 25) s += St('M' + n(x + .5) + ' 141V160', '#F9CBBE', 3.4);
    s += R(0, 184, 400, 62, 'url(#dgBlood)') + St('M0 184H400M0 246H400', '#7F1D22', 4) + St('M0 192H400', '#F09A90', 3, ' stroke-opacity=".6"');
    for (i = 0; i < 17; i++) { x = ((i * 53 + t * 120) % 440) - 20; var y = 201 + (i * 29) % 36; s += E(x, y, 9.5, 6, '#B3262C', ' stroke="#7F1D22" stroke-width="1"') + E(x, y, 4.4, 2.3, '#8A1A20') + E(x - 3.5, y - 3, 3, 1.1, '#F2948A'); }
    return s;
  }
  function wallLabels() { return lab(70, 18, 'small intestine') + lab(332, 164, 'wall') + lab(44, 266, 'blood'); }
  /* kind: big | dig | skin · p 0–1 */
  function wallArt(kind, p, t) {
    var s = wallBase(t), i, x, y, a, b;
    if (kind === 'dig') for (i = 0; i < 12; i++) { a = clamp01(p * 1.5 - i * .035); x = 34 + (i % 6) * 15 + 150 * ease(seg(a, 0, .45)); y = 92 + Math.floor(i / 6) * 17 + (i % 3) * 5; b = ease(seg(a, .45, .85)); y = lerp(y, 206 + (i * 11) % 28, b); x += b * 26 + 76 * seg(a, .8, 1); s += dig(x, y, 4.6); }
    if (kind === 'big') {
      b = seg(p, .5, .72);
      if (p < .7) { x = 60 + 120 * ease(seg(p, 0, .22)); y = 100 + (p < .4 ? 22 * Math.abs(Math.sin(seg(p, .16, .4) * Math.PI * 2)) : 0); if (b > 0) for (i = 0; i < 9; i++) { a = i * 2.4; s += blob(x + 24 * b * Math.sqrt(i / 9) * Math.cos(a) * 1.5, y + 20 * b * Math.sqrt(i / 9) * Math.sin(a), lerp(13, 4, b), i + 3, FC[3]); } else s += blob(x, y, 24, 5, FC[3]) + (p > .2 && p < .5 ? St('M' + n(x - 24) + ' 136l-6 -7M' + n(x + 24) + ' 136l6 -7', '#BE123C', 3) : ''); if (p > .4) for (i = 0; i < 6; i++) s += juice(x - 44 + i * 18, lerp(74, 112, (t * 2 + i * .29) % 1), .7); }
      else for (i = 0; i < 12; i++) { b = ease(seg(p, .7 + i * .008, .9 + i * .008)); s += dig(150 + (i % 6) * 13 + b * 70, lerp(90 + (i % 4) * 8, 204 + (i * 11) % 30, b), 4.6); }
    }
    if (kind === 'skin') { x = 60 + 120 * ease(seg(p, 0, .3)) + 160 * ease(seg(p, .6, 1)); y = 102 + (p < .6 ? 24 * Math.abs(Math.sin(seg(p, .25, .6) * Math.PI * 2)) : 0); s += skinBit(x, y, 1.7, p * 60) + skinBit(x - 34, y - 8, 1.4, 50 - p * 90) + skinBit(x + 22, y + 9, 1.3, -30 + p * 40); if (p >= 1) s += ar(362, 86, 392, 86, '#0F172A', 4); }
    return s;
  }

  /* large intestine opened up · m: ok | wet | dry · p: how far the food has gone */
  var LP = spl([[116, 230, 19], [106, 206, 22], [104, 170, 22], [104, 124, 22], [112, 80, 22], [150, 66, 21], [200, 74, 21], [250, 66, 21], [288, 64, 21], [304, 100, 21], [304, 146, 21], [298, 190, 20], [272, 214, 19], [234, 212, 18], [212, 228, 17], [207, 262, 16], [207, 292, 16]], 8);
  function largeBig(m, p, t) {
    var s = bg(400, 290), B = beads(LP, 22), i, u, q, v, fin = p >= 1;
    s += St('M-6 238C30 226 44 214 90 222', '#9E4F41', 25) + St('M-6 238C30 226 44 214 90 222', '#EDA58F', 22) + St('M-6 233C30 221 44 209 88 216', '#FBD6C6', 4, ' stroke-opacity=".8"');
    s += B.map(function (b) { return C(b[0], b[1], b[2] + 7.5, '#74402B'); }).join('') + Pa(sweep(LP, 2.5, 1), '#74402B') + B.map(function (b) { return C(b[0], b[1], b[2] + 5.8, '#C98A65'); }).join('') + Pa(sweep(LP, 1, 1), '#C98A65') + B.map(function (b) { return C(b[0], b[1], b[2] + 1, '#F4D3BC'); }).join('') + Pa(sweep(LP, -3, 1), '#F4D3BC');
    var L = LP.length, end = Math.round(p * (L - 1)), dry = m === 'wet' ? .22 : m === 'dry' ? 1.35 : 1;
    if (end > 1) {
      for (i = 0; i <= end; i++) { u = i / (L - 1); q = LP[i]; var k = clamp01(u * dry), r = (q[2] - 3) * lerp(1, m === 'dry' ? .6 : .74, k); if (m === 'dry' && u > .55 && i % 4 > 1) continue; if (m !== 'wet' && u > .72 && m !== 'dry' && i % 13 > 11) continue; s += C(q[0], q[1], r + .8, mix('#B98B4A', '#4E3015', k)); }
      for (i = 0; i <= end; i++) { u = i / (L - 1); q = LP[i]; k = clamp01(u * dry); r = (q[2] - 3) * lerp(1, m === 'dry' ? .6 : .74, k); if (m === 'dry' && u > .55 && i % 4 > 1) continue; if (m !== 'wet' && u > .72 && m !== 'dry' && i % 13 > 11) continue; s += C(q[0], q[1], r - .8, mix('#DDB873', '#7A5028', k)); }
      for (i = 0; i <= end; i += 2) { u = i / (L - 1); q = LP[i]; k = clamp01(u * dry); v = nrm(LP, i); if (m === 'dry' && u > .55 && i % 4 > 1) continue; var o2 = ((i * 7) % 11 - 5) * 1.5 * (1 - k * .4); if (k < .75) s += C(q[0] + v[0] * o2, q[1] + v[1] * o2, 2.3 * (1 - k * .6), '#8CCBEA', ' stroke="#4C9CC4" stroke-width=".6"'); s += C(q[0] - v[0] * 5 - 1, q[1] - v[1] * 5 - 2, 1.8, mix('#F6DDA4', '#A87A48', k)); if (i % 12 === 0) s += skinBit(q[0] + v[0] * 5, q[1] + v[1] * 5, .5, i * 20); }
    }
    /* water going out through the wall */
    var nd = m === 'wet' ? 3 : m === 'dry' ? 13 : 9;
    for (i = 0; i < nd; i++) { var j = Math.round(lerp(.08, .74, (i + .5) / nd) * (L - 1)); if (j > end) break; q = LP[j]; v = nrm(LP, j); u = fin && P.reduced ? .8 : (t * .8 + i * .21) % 1; var out = -1; var d = q[2] + 14 + u * 12; s += drop(q[0] + out * -v[0] * d, q[1] + out * -v[1] * d, .95); }
    return s;
  }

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

  var LOW = { mouth: 'mouth', gullet: 'gullet', stomach: 'stomach', small: 'small intestine', large: 'large intestine' };
  function fb(ok, html) { return '<p class="fbline ' + (ok ? 'ok' : 'no') + '">' + (ok ? '✓ ' : '✗ ') + html + '</p>'; }

  /* =================================================================
     Scene 1 · Five body systems
     ================================================================= */
  var WJ = [['Breaks down the rice you eat', 'dig'], ['Takes in oxygen from the air', 'res'], ['Holds you up and gives you shape', 'ske'], ['Carries digested food to your toes', 'cir'], ['Moves your leg to kick a ball, together with the bones', 'mus'], ['Protects your brain and heart', 'ske']];
  var bs = { tab: 'A', on: null, seen: {}, job: 0, miss: null };
  function paintBs() {
    var all = Object.keys(bs.seen).length === 5, done = bs.job >= WJ.length;
    tabs('#bsTabs', [['A', 'Look inside', all], ['B', 'Whose job?', done]], bs.tab);
    $('#bsA').hidden = bs.tab !== 'A'; $('#bsB').hidden = bs.tab !== 'B';
    $('#bsSvg').innerHTML = bg(300, 440) + E(150, 430, 74, 7, '#5B7C8D', ' fill-opacity=".25"') + front(bs.on);
    $('#bsBtns').innerHTML = SK.map(function (k) { return '<button type="button" class="chip-btn" data-sys="' + k + '" aria-pressed="' + (bs.on === k) + '">' + SYS[k].n + (bs.seen[k] ? ' ✓' : '') + '</button>'; }).join('');
    var c = SYS[bs.on];
    $('#bsInfo').innerHTML = c ? '<h4>' + c.n + ' system</h4><p><b class="tg">Job</b> It ' + c.job + '.</p><p><b class="tg">Parts</b> ' + c.parts + '</p>' : '<p class="muted">Nothing chosen yet.</p>';
    $('#bsMsg').innerHTML = all ? '<b>All five seen.</b> Now try <b>Whose job?</b>' : Object.keys(bs.seen).length + ' of 5 seen.';
    $('#wjAsk').innerHTML = done ? '<b>All ' + WJ.length + ' jobs done.</b>' : 'Job ' + (bs.job + 1) + ' of ' + WJ.length + ': <b>' + WJ[bs.job][0] + '</b>';
    $('#wjBtns').innerHTML = SK.map(function (k) { return '<button type="button" class="tile" data-wj="' + k + '"' + (done ? ' disabled' : '') + '><svg viewBox="60 0 180 430" aria-hidden="true">' + front(k) + '</svg><span>' + SYS[k].n + '</span></button>'; }).join('');
  }
  $('#bsTabs').addEventListener('click', function (e) { var b = e.target.closest('[data-tab]'); if (b) { bs.tab = b.getAttribute('data-tab'); paintBs(); } });
  $('#bsBtns').addEventListener('click', function (e) { var b = e.target.closest('[data-sys]'); if (b) { bs.on = b.getAttribute('data-sys'); bs.seen[bs.on] = 1; paintBs(); } });
  $('#wjBtns').addEventListener('click', function (e) {
    var b = e.target.closest('[data-wj]'); if (!b || bs.job >= WJ.length) return;
    var k = b.getAttribute('data-wj'), j = WJ[bs.job];
    if (k === j[1]) { $('#wjMsg').innerHTML = fb(true, '<b>' + SYS[k].n + ' system.</b> ' + j[0] + '.'); bs.job++; paintBs(); }
    else $('#wjMsg').innerHTML = fb(false, '<b>Try again.</b> The ' + SYS[k].n.toLowerCase() + ' system ' + SYS[k].job + '.');
  });
  paintBs();
  qset('#qs1', ['q1', 'q2']);

  /* =================================================================
     Scene 2 · Name the five parts, then put them in order
     ================================================================= */
  var SPOT = { mouth: [58, 98, 134, 94], gullet: [262, 142, 192, 150], stomach: [318, 236, 246, 250], small: [34, 346, 158, 346], large: [322, 398, 256, 352] };
  var NUM = ['stomach', 'large', 'mouth', 'small', 'gullet'];
  var HOW = { mouth: 'Teeth and tongue are here.', gullet: 'A long tube from the mouth to the stomach.', stomach: 'A bag shaped like the letter J.', small: 'A long, thin tube with many folds.', large: 'A wider tube. It goes round the small intestine.' };
  var fd = { tab: 'A', cur: null, done: {}, step: 0, u: -1 };
  /* the whole path of the food, from mouth to large intestine; STOP: where each part ends */
  var PATH = [[134, 92], [156, 92]].concat(GUL.filter(function (q, i) { return i % 4 === 0; }), STO.filter(function (q, i) { return i > 6 && i % 4 === 0; }), SMI.filter(function (q, i) { return i % 3 === 0; }), LGI.filter(function (q, i) { return i > 4 && i % 3 === 0; })).map(function (q) { return [q[0], q[1]]; });
  var STOP = (function () { var a = 2, b = a + Math.ceil(GUL.length / 4), c = b + STO.filter(function (q, i) { return i > 6 && i % 4 === 0; }).length, d = c + Math.ceil(SMI.length / 3), L = PATH.length; return { mouth: 1 / (L - 1), gullet: (b - 2) / (L - 1), stomach: (c - 3) / (L - 1), small: (d - 3) / (L - 1), large: 1 }; })();
  function drawFd() {
    var B = fd.tab === 'B', s = R(-40, 0, 440, 440, 'url(#dgBg)'), cur = B && fd.step ? OK5[fd.step - 1] : null;
    s += bodyCut({ hl: B ? (cur ? [cur] : null) : fd.cur != null ? [NUM[fd.cur]] : null });
    if (B) {
      if (fd.u >= 0) { var p = along(PATH, fd.u); s += C(p[0], p[1], 8.5, '#FFFFFF', ' stroke="#0F172A" stroke-width="2"') + blob(p[0], p[1], 6, 4, FC[0]); }
      s += OK5.map(function (k, i) { if (i >= fd.step) return ''; var q = SPOT[k], x = q[0]; return lead(x, q[1], q[2], q[3]) + flag(x, q[1], (i + 1) + ' · ' + LOW[k], i === fd.step - 1 ? 'ok' : ''); }).join('');
    } else s += NUM.map(function (k, i) { var q = SPOT[k], d = fd.done[i]; return '<g class="gd-spot' + (fd.cur === i ? ' cur' : '') + (d ? ' ' + d : '') + '" data-sp="' + i + '">' + lead(q[0], q[1], q[2], q[3]) + '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="26" fill="transparent"/><circle class="n" cx="' + q[0] + '" cy="' + q[1] + '" r="15"/><text x="' + q[0] + '" y="' + (q[1] + 5) + '" text-anchor="middle">' + (i + 1) + '</text></g>'; }).join('');
    $('#fdSvg').innerHTML = s;
  }
  function paintFd() {
    var k = Object.keys(fd.done), B = fd.tab === 'B', right = k.filter(function (x) { return fd.done[x] === 'ok'; }).length, h = '';
    tabs('#fdTabs', [['A', 'Name them', k.length === 5], ['B', 'In order', fd.step >= 5]], fd.tab);
    $('#fdAsk').textContent = B ? (fd.step >= 5 ? 'Press Start again to send the food once more.' : 'Where does the food go? Tap the parts in order.') : 'Tap each number. Then pick its name.';
    if (B) {
      h = '<div class="ctl">' + ['small', 'gullet', 'large', 'mouth', 'stomach'].map(function (o) { return '<button type="button" class="chip-btn" data-od="' + o + '"' + (OK5.indexOf(o) < fd.step ? ' disabled' : '') + '>' + ORG[o] + '</button>'; }).join('') + '</div>';
      if (fd.step >= 5) h += '<div class="ctl"><button type="button" class="btn" id="odAgain">Start again</button></div>';
    } else {
      h = '<div class="ctl">' + NUM.map(function (o, i) { var d = fd.done[i]; return '<button type="button" class="chip-btn" data-sp="' + i + '" aria-pressed="' + (fd.cur === i) + '" aria-label="Part ' + (i + 1) + '">' + (i + 1) + (d ? (d === 'ok' ? ' ✓' : ' ✗') : '') + '</button>'; }).join('') + '</div>';
      if (fd.cur != null) h += fd.done[fd.cur] ? '<p class="fbline ' + fd.done[fd.cur] + '">' + (fd.done[fd.cur] === 'ok' ? '✓' : '✗') + ' <b>' + ORG[NUM[fd.cur]] + '.</b> ' + HOW[NUM[fd.cur]] + '</p>' : '<p class="stage-msg"><b>What is part ' + (fd.cur + 1) + '?</b></p><div class="ctl">' + OK5.map(function (o) { return '<button type="button" class="chip-btn" data-nm="' + o + '">' + ORG[o] + '</button>'; }).join('') + '</div>';
      h += '<p class="stage-msg">' + (k.length === 5 ? '<b>All 5 named. ' + right + ' right first time.</b>' : k.length + ' of 5 named.') + '</p>';
    }
    $('#fdPanel').innerHTML = h;
  }
  $('#s2').addEventListener('click', function (e) {
    var t = e.target.closest('#fdTabs [data-tab]'), s = e.target.closest('[data-sp]'), m = e.target.closest('[data-nm]'), o = e.target.closest('[data-od]'), g;
    if (t) { settle(); fd.tab = t.getAttribute('data-tab'); $('#fdMsg').innerHTML = ''; }
    else if (s) fd.cur = +s.getAttribute('data-sp');
    else if (m && !fd.done[fd.cur]) fd.done[fd.cur] = m.getAttribute('data-nm') === NUM[fd.cur] ? 'ok' : 'no';
    else if (e.target.id === 'odAgain') { settle(); fd.step = 0; fd.u = -1; $('#fdMsg').innerHTML = ''; }
    else if (o) {
      settle(); g = o.getAttribute('data-od');
      if (g !== OK5[fd.step]) { $('#fdMsg').innerHTML = fb(false, fd.step ? 'Not yet. Which part is joined to the end of the <b>' + LOW[OK5[fd.step - 1]] + '</b>?' : 'Not yet. Where does food go <b>in</b>?'); return; }
      var a = fd.step ? STOP[OK5[fd.step - 1]] : 0, z = STOP[g]; fd.step++;
      $('#fdMsg').innerHTML = fb(true, fd.step >= 5 ? '<b>Mouth → gullet → stomach → small intestine → large intestine.</b>' : '<b>' + ORG[g] + '.</b> What comes next?');
      paintFd(); runAnim(700 + 2600 * (z - a), function (p) { fd.u = lerp(a, z, p); drawFd(); }); return;
    } else return;
    paintFd(); drawFd();
  });
  paintFd(); drawFd();
  qset('#qs2', ['q3', 'q4']);

  /* =================================================================
     Scene 3 · Mouth and gullet
     ================================================================= */
  var CH = ['Three big pieces go in.', 'The teeth <b>cut and grind</b> the food.', 'The pieces get smaller. <b>Saliva</b> mixes in.', 'Saliva is a digestive juice. It <b>starts to digest</b> the food.', 'Now the food is small, soft and wet. It is ready to swallow.'];
  var mg = { tab: 'A', c: 0, lie: null, u: -1, rot: 0, done: false };
  function paintMg() {
    tabs('#mgTabs', [['A', 'Mouth: chew', mg.c >= 4], ['B', 'Gullet: swallow', mg.done]], mg.tab);
    $('#mgA').hidden = mg.tab !== 'A'; $('#mgB').hidden = mg.tab !== 'B';
    $('#chGo').disabled = mg.c >= 4; $('#chMsg').innerHTML = CH[mg.c];
  }
  function drawCh(a, c, t) { $('#chSvg').innerHTML = chewArt({ a: a, chew: c, wet: c >= 1.5 ? clamp01((c - 1) / 3) : 0, t: t }) + (c >= 1.8 ? drop(262, 121, .9) + lead(352, 168, 270, 124, '#1E9BE0') + lab(364, 170, 'saliva') : '') + lab(366, 128, 'teeth') + lead(338, 126, 224, 118); }
  $('#mgTabs').addEventListener('click', function (e) { var b = e.target.closest('[data-tab]'); if (b) { settle(); mg.tab = b.getAttribute('data-tab'); paintMg(); } });
  $('#chGo').addEventListener('click', function () {
    if (mg.c >= 4) return; settle(); var c0 = mg.c; mg.c++; paintMg();
    runAnim(1500, function (p) { drawCh(8 - 7 * Math.abs(Math.sin(p * Math.PI * 3)), p >= 1 ? c0 + 1 : c0 + p * .98, p); });
  });
  $('#chReset').addEventListener('click', function () { stopAnim(); mg.c = 0; drawCh(8, 0, 0); paintMg(); });
  function drawSw() { $('#swSvg').innerHTML = swallowArt(mg.u, mg.rot) + (mg.u >= 1 ? flag(126, 236, 'in the stomach', 'ok') : ''); }
  $('#swPick').addEventListener('click', function (e) { var b = e.target.closest('[data-g]'); if (b && !$('#swGo').disabled) { mg.lie = b.getAttribute('data-g'); press('#swPick [data-g]', 'data-g', mg.lie); $('#swMsg').textContent = ''; } });
  $('#swGo').addEventListener('click', function () {
    if (!mg.lie) { $('#swMsg').textContent = 'Make a guess first.'; return; }
    settle(); $('#swGo').disabled = true; mg.rot = 1;
    runAnim(4600, function (p) { mg.u = p; drawSw(); }, function () { mg.done = true; paintMg(); $('#swMsg').innerHTML = fb(mg.lie === 'yes', 'The food <b>does</b> reach the stomach. It does not just fall down. The <b>muscles in the gullet</b> squeeze it along.'); });
  });
  $('#swSit').addEventListener('click', function () { stopAnim(); mg.rot = 0; $('#swGo').disabled = false; $('#swMsg').textContent = ''; runAnim(4600, function (p) { mg.u = p; drawSw(); }, function () { $('#swMsg').innerHTML = 'The muscles squeeze <b>behind</b> the food. They push it down to the stomach.'; }); });
  $('#swLie').addEventListener('click', function () { stopAnim(); mg.rot = 1; mg.u = -1; mg.lie = null; press('#swPick [data-g]', 'data-g', ''); $('#swGo').disabled = false; $('#swMsg').textContent = ''; drawSw(); });
  drawCh(8, 0, 0); drawSw(); paintMg();
  qset('#qs3', ['q5', 'q6']);

  /* =================================================================
     Scene 4 · Stomach
     ================================================================= */
  var ST = ['The food has just come in.', 'The muscles in the stomach wall <b>squeeze and mix</b> the food. <b>Digestive juice</b> pours in.', 'The pieces are getting smaller.', 'Now it is a <b>thick liquid</b>. It is only <b>partly digested</b>. Next stop: the small intestine.'];
  var sc = { tab: 'A', h: 0, p: 0, ans: null, run: false };
  function paintSc() {
    tabs('#scTabs', [['A', 'Inside the stomach', sc.h >= 3], ['B', 'Bag test', sc.p >= 1]], sc.tab);
    $('#scA').hidden = sc.tab !== 'A'; $('#scB').hidden = sc.tab !== 'B';
    $('#scGo').disabled = sc.h >= 3; $('#scMsg').innerHTML = '<b>Hour ' + sc.h + '.</b> ' + ST[sc.h];
    $('#bgGo').disabled = sc.p >= 1 || sc.run;
    $('#bgLog').innerHTML = table(['', 'Bag A', 'Bag B'], [['Biscuit', '1', '1'], ['Water', '100 mL', '100 mL'], ['Squeezed?', 'No', 'Yes'], ['After 1 minute', sc.p >= 1 ? 'one big piece' : '?', sc.p >= 1 ? 'tiny bits' : '?']]);
    $('#bgAsk').innerHTML = sc.p < 1 ? '' : '<p class="instr">What was the one thing we made different?</p><div class="ctl">' + [['b', 'The biscuit'], ['w', 'The water'], ['s', 'The squeezing']].map(function (x) { return '<button type="button" class="chip-btn" data-bg="' + x[0] + '" aria-pressed="' + (sc.ans === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div>' + (sc.ans ? fb(sc.ans === 's', sc.ans === 's' ? 'Only the squeezing was different, so it is a fair test. <b>Squeezing helps to break up food.</b>' : 'That was the same in both bags. Try again.') : '');
  }
  function drawSc(h, t, mv) {
    var s = stomachBig(h, t, mv);
    if (h > 0) s += lead(330, 30, 290, 64, '#4F7A10') + lab(326, 24, 'digestive juice') + lead(340, 232, 296, 190) + lab(338, 236, 'muscle wall');
    if (mv) s += ar(330, 150, 306, 150, '#1D4ED8', 6) + ar(150, 128, 172, 136, '#1D4ED8', 6) + ar(180, 262, 186, 240, '#1D4ED8', 6);
    if (h >= 3) s += lead(70, 238, 120, 198) + flag(72, 244, 'thick liquid', 'ok');
    $('#scSvg').innerHTML = s + lab(66, 24, 'from gullet') + ar(118, 24, 142, 24, '#0F172A', 3);
  }
  $('#scTabs').addEventListener('click', function (e) { var b = e.target.closest('[data-tab]'); if (b) { settle(); sc.tab = b.getAttribute('data-tab'); paintSc(); } });
  $('#scGo').addEventListener('click', function () { if (sc.h >= 3) return; settle(); var a = sc.h; sc.h++; paintSc(); runAnim(3400, function (p) { drawSc(a + p, p * 2.4, p < 1); }); });
  $('#scReset').addEventListener('click', function () { stopAnim(); sc.h = 0; drawSc(0, 0); paintSc(); });
  $('#bgGo').addEventListener('click', function () { if (sc.p >= 1 || sc.run) return; sc.run = true; paintSc(); runAnim(3000, function (p) { $('#bgSvg').innerHTML = bagsArt(p, p < 1 ? Math.abs(Math.sin(p * Math.PI * 5)) : 0); }, function () { sc.p = 1; sc.run = false; paintSc(); }); });
  $('#bgReset').addEventListener('click', function () { stopAnim(); sc.p = 0; sc.run = false; sc.ans = null; $('#bgSvg').innerHTML = bagsArt(0, 0); paintSc(); });
  $('#bgAsk').addEventListener('click', function (e) { var b = e.target.closest('[data-bg]'); if (b) { sc.ans = b.getAttribute('data-bg'); paintSc(); } });
  drawSc(0, 0); $('#bgSvg').innerHTML = bagsArt(0, 0); paintSc();
  qset('#qs4', ['q7', 'q8']);

  /* =================================================================
     Scene 5 · Small intestine
     ================================================================= */
  var WL = {
    big: { n: 'Partly digested food', ok: false, r: 'It was <b>too big</b>. Digestive juices finished digesting it. <b>Then</b> it could pass through.' },
    dig: { n: 'Digested food', ok: true, r: 'It is small enough to <b>pass through the wall into the blood</b>.' },
    skin: { n: 'Corn skin', ok: false, r: 'Corn skin <b>cannot be digested</b>. It moves on to the large intestine.' }
  };
  var sw = { k: 'big', g: null, st: 'ask', done: {}, right: 0 };
  function drawSw5(p) {
    var s = wallArt(sw.k, p, p * 1.4);
    if (sw.k === 'big' && p > .4 && p < .72) s += lead(262, 18, 206, 78, '#4F7A10') + lab(290, 16, 'digestive juice');
    if (p >= 1) s += sw.k === 'skin' ? flag(298, 17, 'to the large intestine') : flag(222, 266, 'digested food in the blood', 'ok');
    $('#siSvg').innerHTML = s + wallLabels();
  }
  function paintSi() {
    $('#siItems').innerHTML = Object.keys(WL).map(function (k) { return '<button type="button" class="chip-btn" data-si="' + k + '" aria-pressed="' + (sw.k === k) + '">' + WL[k].n + (sw.done[k] ? ' ✓' : '') + '</button>'; }).join('');
    $('#siAsk').innerHTML = 'Can <b>' + WL[sw.k].n.toLowerCase() + '</b> pass through the wall?';
    $('#siYN').innerHTML = [['y', 'Yes, now'], ['n', 'No, not like this']].map(function (x) { return '<button type="button" class="chip-btn" data-yn="' + x[0] + '" aria-pressed="' + (sw.g === x[0]) + '"' + (sw.st !== 'ask' ? ' disabled' : '') + '>' + x[1] + '</button>'; }).join('');
    $('#siGo').disabled = !sw.g || sw.st !== 'ask'; var all = Object.keys(sw.done).length === 3;
    $('#siMsg').innerHTML = sw.st === 'done' ? fb((sw.g === 'y') === WL[sw.k].ok, WL[sw.k].r) + (all ? '<p class="stage-msg"><b>All three tested.</b></p>' : '<p class="stage-msg">Now test another one.</p>') : '';
  }
  $('#siItems').addEventListener('click', function (e) { var b = e.target.closest('[data-si]'); if (b) { stopAnim(); sw.k = b.getAttribute('data-si'); sw.g = null; sw.st = 'ask'; drawSw5(0); paintSi(); } });
  $('#siYN').addEventListener('click', function (e) { var b = e.target.closest('[data-yn]'); if (b && sw.st === 'ask') { sw.g = b.getAttribute('data-yn'); paintSi(); } });
  $('#siGo').addEventListener('click', function () { if (!sw.g || sw.st !== 'ask') return; sw.st = 'run'; paintSi(); runAnim(sw.k === 'big' ? 6500 : 3800, drawSw5, function () { sw.st = 'done'; sw.done[sw.k] = 1; paintSi(); }); });
  drawSw5(0); paintSi();
  qset('#qs5', ['q9', 'q10']);

  /* =================================================================
     Scene 6 · Large intestine
     ================================================================= */
  var LM = {
    ok: { n: 'Enough water taken in', end: 'soft and solid', t: 'Enough water is taken in. The faeces are <b>soft and solid</b>.' },
    wet: { n: 'Too little water taken in', end: 'watery', t: 'Too much water is left behind. The faeces are <b>watery</b>.' },
    dry: { n: 'Too much water taken in', end: 'hard and dry', t: 'Too little water is left. The faeces are <b>hard and dry</b>.' }
  };
  var lg6 = { m: 'ok', seen: {} };
  function drawLi(p) {
    var s = largeBig(lg6.m, p, p * 2.6);
    s += lab(90, 275, 'from small intestine');
    if (p > .2) s += lead(206, 122, 262, 80) + lab(204, 126, 'undigested food');
    s += drop(150, 158, 1) + T(163, 163, 'water taken in', 'vt b', 'start');
    if (p >= 1) s += lead(290, 262, 216, 262) + flag(312, 262, LM[lg6.m].end, lg6.m === 'ok' ? 'ok' : 'no');
    $('#liSvg').innerHTML = s;
  }
  function paintLi(done) {
    $('#liBtns').innerHTML = Object.keys(LM).map(function (k) { return '<button type="button" class="chip-btn" data-li="' + k + '" aria-pressed="' + (lg6.on && lg6.m === k) + '">' + LM[k].n + (lg6.seen[k] ? ' ✓' : '') + '</button>'; }).join('');
    $('#liMsg').innerHTML = done ? LM[lg6.m].t + (Object.keys(lg6.seen).length === 3 ? ' <b>All three seen.</b>' : '') : '';
  }
  $('#liBtns').addEventListener('click', function (e) { var b = e.target.closest('[data-li]'); if (!b) return; stopAnim(); lg6.m = b.getAttribute('data-li'); lg6.on = 1; paintLi(); runAnim(4200, drawLi, function () { lg6.seen[lg6.m] = 1; paintLi(true); }); });
  drawLi(.12); paintLi();
  qset('#qs6', ['q11']);

  /* =================================================================
     Scene 7 · Food detectives
     ================================================================= */
  var CAND = { mouth: 'Mouth: did not cut and grind the food', gullet: 'Gullet: did not push the food down', small: 'Small intestine: did not pass digested food into the blood', large: 'Large intestine: did not take in enough water' };
  var CK = { mouth: 'Food leaving the mouth', stomach: 'Stomach', blood: 'Blood', faeces: 'Faeces' };
  var CASES = [
    { id: 'A', who: 'Ravi', ans: 'mouth', story: 'Ravi gobbles his lunch in a hurry.', c: { mouth: 'Big lumps. Hardly chewed.', stomach: 'Big lumps inside.', blood: 'Gets digested food, but slowly.', faeces: 'Soft and solid.' }, why: 'The lumps were already big when they left the mouth. Ravi must chew more.' },
    { id: 'B', who: 'Mei', ans: 'large', story: 'Mei goes to the toilet many times today.', c: { mouth: 'Small and wet.', stomach: 'Thick liquid.', blood: 'A lot of digested food.', faeces: 'Very watery.' }, why: 'Too much water was left in the undigested food. The large intestine takes in that water.' },
    { id: 'C', who: 'Dan', ans: 'gullet', story: 'Dan feels food stuck in his chest.', c: { mouth: 'Small and wet.', stomach: 'Empty.', blood: 'No food from this meal yet.', faeces: 'None from this meal yet.' }, why: 'Food left the mouth but did not reach the stomach. The gullet is between them.' },
    { id: 'D', who: 'Siti', ans: 'small', story: 'Siti eats well but feels weak.', c: { mouth: 'Small and wet.', stomach: 'Thick liquid.', blood: 'Very little digested food.', faeces: 'Solid, with a lot of food left in them.' }, why: 'Food left the stomach as usual, but little got into the blood. That is the job of the small intestine.' }
  ];
  var mys = 'A', mysSeen = {}, mysWrong = {}, mysSolved = {};
  CASES.forEach(function (c) { mysWrong[c.id] = []; mysSeen[c.id] = {}; });
  function K() { return CASES.filter(function (c) { return c.id === mys; })[0]; }
  function bubble(x, y, r, id, inner, name) { return '<defs><clipPath id="bb' + id + '"><circle cx="' + x + '" cy="' + y + '" r="' + r + '"/></clipPath></defs>' + C(x, y, r, '#FFFFFF') + '<g clip-path="url(#bb' + id + ')">' + inner + '</g>' + C(x, y, r, 'none', ' stroke="#334155" stroke-width="4"') + lab(x, y + r + 8, name); }
  function drawMys(c) {
    var seen = mysSeen[c.id], s = bg(400, 440) + G(20, 0, 1, bodyCut()), i, z;
    if (c.ans === 'gullet' && (seen.mouth || seen.stomach)) s += blob(209, 186, 9, 4, FC[3]) + blob(211, 200, 8, 6, FC[0]) + E(210, 193, 20, 24, 'none', ' stroke="#BE123C" stroke-width="3" stroke-dasharray="7 5"');
    if (seen.mouth) { z = R(10, 10, 100, 100, 'url(#dgTong)'); if (c.ans === 'mouth') z += blob(42, 60, 19, 5, FC[3]) + blob(76, 52, 17, 6, FC[0]) + blob(64, 82, 15, 8, FC[2]); else for (i = 0; i < 40; i++) z += blob(28 + (i * 29) % 66, 32 + (i * 17) % 56, 4.2, i + 2, FC[i % 4]); s += lead(94, 74, 150, 98) + bubble(58, 58, 36, 'm', z, 'from mouth'); }
    if (seen.stomach) { z = R(290, 190, 100, 100, '#FBE3DA'); if (c.ans === 'mouth') z += R(290, 250, 100, 50, '#E4D28E') + blob(328, 248, 16, 5, FC[3]) + blob(356, 252, 15, 6, FC[0]) + blob(344, 226, 13, 8, FC[2]); else if (c.ans !== 'gullet') z += Pa('M290 232Q316 224 342 232T394 232V300H290Z', '#D2A565') + St('M290 232Q316 224 342 232T394 232', '#FFFBE0', 2) + [0, 1, 2, 3, 4, 5].map(function (k) { return E(316 + k * 11, 246 + (k * 7) % 20, 5, 1.6, '#A97B40'); }).join(''); s += lead(306, 246, 262, 250) + bubble(342, 240, 36, 's', z, 'stomach'); }
    if (seen.blood) { z = R(10, 240, 100, 110, 'url(#dgBlood)'); for (i = 0; i < 9; i++) z += E(24 + (i * 31) % 74, 268 + (i * 19) % 56, 8, 5, '#B3262C', ' stroke="#7F1D22" stroke-width="1"') + E(24 + (i * 31) % 74, 268 + (i * 19) % 56, 3.4, 1.8, '#8A1A20'); var nb = { mouth: 5, large: 16, gullet: 0, small: 2 }[c.ans]; for (i = 0; i < nb; i++) z += dig(30 + (i * 23) % 60, 270 + (i * 13) % 52, 4); s += lead(94, 304, 172, 340) + bubble(58, 296, 36, 'b', z, 'blood'); }
    if (seen.faeces) { z = R(290, 320, 110, 110, '#F1F5F9'); if (c.ans === 'large') z += Pa('M290 372Q318 364 342 372T396 370V420H290Z', '#C79A55') + St('M290 372Q318 364 342 372T396 370', '#E9CF9A', 2.4) + drop(328, 356, .8) + drop(352, 352, .8); else if (c.ans !== 'gullet') { z += St('M318 378C330 368 350 386 366 372', '#4E3015', 25) + St('M318 378C330 368 350 386 366 372', '#7A5028', 22) + St('M316 372C330 361 350 379 364 366', '#A87A48', 4); if (c.ans === 'small') for (i = 0; i < 6; i++) z += blob(320 + i * 9, 374 + (i % 3) * 3, 4, i + 2, FC[i % 4]); } s += lead(306, 388, 214, 418) + bubble(342, 370, 36, 'f', z, 'faeces'); }
    $('#mysSvg').innerHTML = s + T(388, 26, 'CASE ' + c.id, 'vt b', 'end');
  }
  function paintMys() {
    var c = K(), seen = mysSeen[c.id], solved = mysSolved[c.id];
    $('#mysCases').innerHTML = CASES.map(function (x) { return '<button type="button" class="spec-btn' + (x.id === mys ? ' cur' : '') + '" data-case="' + x.id + '" aria-pressed="' + (x.id === mys) + '"><span class="spec-id">' + x.id + '</span><span class="spec-look">' + (mysSolved[x.id] ? '✓ solved' : x.who) + '</span>' + (mysSolved[x.id] ? '<span class="stamp">' + '★'.repeat(mysSolved[x.id]) + '</span>' : '') + '</button>'; }).join('');
    drawMys(c);
    $('#mysStory').innerHTML = '<b>' + c.story + '</b>';
    $('#mysChecks').innerHTML = Object.keys(CK).map(function (k) { return '<button type="button" class="chip-btn" data-ck="' + k + '"' + (seen[k] ? ' disabled' : '') + '>' + CK[k] + '</button>'; }).join('');
    $('#mysClues').innerHTML = Object.keys(CK).filter(function (k) { return seen[k]; }).map(function (k) { return '<li class="clue"><span class="ev-badge">' + { mouth: 'Mouth', stomach: 'Stomach', blood: 'Blood', faeces: 'Faeces' }[k] + '</span><span>' + c.c[k] + '</span></li>'; }).join('') || '<li class="clue"><span class="muted">Nothing checked yet.</span></li>';
    $('#mysCands').innerHTML = Object.keys(CAND).map(function (m) { var w = mysWrong[c.id].indexOf(m) >= 0, r = solved && m === c.ans; return '<button type="button" class="mat-btn big' + (w ? ' tried' : '') + (r ? ' right' : '') + '" data-cand="' + m + '"' + (w || solved ? ' disabled' : '') + '><span>' + (w ? '✗ ' : r ? '✓ ' : '') + CAND[m] + '</span></button>'; }).join('');
    var k = Object.keys(mysSolved);
    $('#mysScore').innerHTML = '<span class="score-pill">Cases solved: ' + k.length + ' / 4 · ★ ' + k.reduce(function (a, x) { return a + mysSolved[x]; }, 0) + '</span>';
  }
  $('#mysCases').addEventListener('click', function (e) { var b = e.target.closest('[data-case]'); if (b) { mys = b.getAttribute('data-case'); $('#mysMsg').innerHTML = ''; paintMys(); } });
  $('#mysChecks').addEventListener('click', function (e) { var b = e.target.closest('[data-ck]'); if (b) { mysSeen[mys][b.getAttribute('data-ck')] = 1; $('#mysMsg').innerHTML = ''; paintMys(); } });
  $('#mysCands').addEventListener('click', function (e) {
    var b = e.target.closest('[data-cand]'); if (!b) return;
    var c = K(), m = b.getAttribute('data-cand');
    if (Object.keys(mysSeen[c.id]).length < 4) { $('#mysMsg').innerHTML = '<p class="fbline"><b>Not enough clues yet.</b> Check all four places first.</p>'; return; }
    if (m === c.ans) { mysSolved[c.id] = Math.max(1, 3 - mysWrong[c.id].length); $('#mysMsg').innerHTML = fb(true, '<b>Case ' + c.id + ' solved.</b> ' + c.why); }
    else { mysWrong[c.id].push(m); $('#mysMsg').innerHTML = fb(false, '<b>Not that.</b> Follow the food from the mouth. Where is the <b>first</b> thing that looks wrong?'); }
    paintMys();
  });
  paintMys();
  qset('#qs7', ['q12']);

  /* =================================================================
     Finale · Food sprint
     ================================================================= */
  function view(x, y, w, inner) { return '<svg x="0" y="0" width="120" height="90" viewBox="' + x + ' ' + y + ' ' + w + ' ' + n(w * .75) + '">' + R(x, y, w, w, '#EAF5F9') + inner + '</svg>'; }
  function only(k) { return bodyCut({ hl: [k] }); }
  var ART = {
    mouth: function () { return view(92, 48, 116, bodyCut()); }, gullet: function () { return view(78, 74, 230, only('gullet')); }, stomach: function () { return view(110, 200, 150, stomachArt()); },
    small: function () { return view(106, 280, 150, smallArt()); }, large: function () { return view(92, 286, 190, largeArt()); },
    ring: function () { return view(76, 270, 224, only('large')); }, coil: function () { return view(76, 270, 224, only('small')); }, bagIn: function () { return view(66, 190, 240, only('stomach')); }, tube: function () { return view(20, 60, 320, only('gullet')); },
    chew: function () { return view(56, 40, 270, chewArt({ a: 6, chew: 2, wet: .5, t: .3 })); }, spit: function () { return view(56, 40, 270, chewArt({ a: 8, chew: 4, wet: 1, t: .2 })); },
    push: function () { return view(250, 65, 144, swallowArt(.5, 0)); }, churn: function () { return view(20, 0, 330, stomachBig(1.2, .5, true)); }, thick: function () { return view(20, 0, 330, stomachBig(3, 0)); },
    pass: function () { return view(90, 70, 220, wallArt('dig', .55, .2)); }, fin: function () { return view(90, 40, 200, wallArt('big', .6, .3)); }, dry: function () { return view(30, 6, 350, largeBig('ok', 1, .3)); }, fae: function () { return view(150, 170, 150, largeBig('ok', 1, .3)); },
    sDig: function () { return view(70, 90, 160, front('dig')); }, sRes: function () { return view(70, 60, 160, front('res')); }, sCir: function () { return view(70, 80, 160, front('cir')); }, sSke: function () { return view(70, 86, 160, front('ske')); }, sMus: function () { return view(70, 86, 160, front('mus')); },
    sHead: function () { return view(100, 0, 104, front('ske')); }, sHeart: function () { return view(104, 112, 92, front('cir')); }, sLeg: function () { return view(66, 210, 170, front('mus')); }, sUp: function () { return view(-140, -4, 580, front('ske')); }, sAll: function () { return view(-140, -4, 580, front('cir')); }
  };
  function art(id, cls) { return '<svg class="' + (cls || 'sp-art') + '" viewBox="0 0 120 90" aria-hidden="true">' + ART[id]() + '</svg>'; }
  var PT = ['Mouth', 'Gullet', 'Stomach', 'Small intestine', 'Large intestine'], SG = ['Digestive', 'Respiratory', 'Circulatory', 'Skeletal', 'Muscular'];
  var DECKS = {
    l1: { name: 'Level 1 · which part?', groups: PT, cards: [
      ['teeth and tongue', 'food goes in here', 0, 'mouth'], ['a long, straight tube', 'mouth to stomach', 1, 'gullet'], ['a bag shaped like J', 'after the gullet', 2, 'stomach'],
      ['long, thin and folded', 'in the middle', 3, 'small'], ['wide, with bumps', 'the last part', 4, 'large'], ['goes down the neck', 'after the mouth', 1, 'tube'], ['before the small intestine', 'it holds food', 2, 'bagIn'], ['comes after the stomach', 'many folds', 3, 'coil'], ['goes round the outside', 'after the small intestine', 4, 'ring']] },
    l2: { name: 'Level 2 · whose job?', groups: PT, cards: [
      ['cuts and grinds food', 'with teeth', 0, 'chew'], ['starts digestion', 'with saliva', 0, 'spit'], ['pushes food to stomach', 'no digestion here', 1, 'push'], ['mixes food with juice', 'squeezes and squeezes', 2, 'churn'], ['makes a thick liquid', 'partly digested', 2, 'thick'],
      ['finishes digestion', 'with more juices', 3, 'fin'], ['passes food into blood', 'digested food only', 3, 'pass'], ['takes in water', 'from undigested food', 4, 'dry'], ['faeces are formed', 'after water is taken in', 4, 'fae']] },
    l3: { name: 'Level 3 · which system?', groups: SG, cards: [
      ['breaks down food', 'mouth to large intestine', 0, 'sDig'], ['takes in oxygen', 'nose, windpipe, lungs', 1, 'sRes'], ['removes carbon dioxide', 'out through the nose', 1, 'sRes'], ['carries digested food', 'to all parts of the body', 2, 'sAll'], ['heart and blood', 'carry things around', 2, 'sHeart'],
      ['gives the body shape', 'made of bones', 3, 'sSke'], ['protects the brain', 'hard bones', 3, 'sHead'], ['holds the body up', 'made of bones', 3, 'sUp'], ['moves the body', 'works with bones', 4, 'sMus'], ['moves the legs to run', 'works with bones', 4, 'sLeg']] }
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



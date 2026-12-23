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
  function mix(a, b, p) {
    var o = '#'; p = clamp01(p); for (var i = 1; i < 7; i += 2) o += ('0' + Math.round(lerp(parseInt(a.substr(i, 2), 16), parseInt(b.substr(i, 2), 16), p)).toString(16)).slice(-2);
    return o;
  }
  function rnd(seed) { var s = seed; return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
  function lg(id, a, x2, y2) { return '<linearGradient id="' + id + '" x1="0" y1="0" x2="' + x2 + '" y2="' + y2 + '">' + a.map(function (s) { return '<stop offset="' + s[0] + '" stop-color="' + s[1] + '"/>'; }).join('') + '</linearGradient>'; }
  var DEFS = '<defs>' + lg('ppSky', [[0, '#BFE3F7'], [1, '#F1FAFE']], 0, 1) + lg('ppSoil', [[0, '#7A4E2C'], [.25, '#94623A'], [1, '#B98656']], 0, 1) +
    lg('ppWall', [[0, '#FBF3E4'], [1, '#F3E6CF']], 0, 1) + lg('ppWood', [[0, '#D9A066'], [1, '#B97E46']], 0, 1) + lg('ppPot', [[0, '#E98A5B'], [.35, '#D96F3F'], [1, '#A94A22']], 1, 0) +
    lg('ppBark', [[0, '#A9774A'], [.4, '#8A5B35'], [1, '#5F3C20']], 1, 0) + lg('ppWater', [[0, '#A5DCF5'], [1, '#5DB7E4']], 0, 1) + '</defs>';
  /* one leaf from its stalk (0,0) along +x: pointed, toothed, curved; d droops and curls it; bite = eaten */
  function leafShape(L, d, o) {
    o = o || {}; d = d || 0; var c = Math.max(d * .36, o.dry || 0);
    var W = L * (o.w || .23) * (1 - .42 * d), x1 = L * .5, y1 = -L * .13 * (1 - .35 * d), x2 = L * (1 - .04 * d), y2 = L * (.04 + .06 * d), N = 14, i, t, up = [], dn = [], mid = [];
    var dk = o.tone || 0, cT = mix(mix('#6CC551', '#3E9A45', dk), '#CDB95A', c), cB = mix(mix('#3FA34A', '#2A7A3B', dk), '#A08D3C', c), cL = mix(mix('#D3EFB4', '#8CCB7E', dk), '#EADFA0', c), cE = mix('#1F6B35', '#6F5F22', c);
    function m(t) { return [2 * (1 - t) * t * x1 + t * t * x2, 2 * (1 - t) * t * y1 + t * t * y2]; }
    function nrm(t) { var dx = 2 * (1 - t) * x1 + 2 * t * (x2 - x1), dy = 2 * (1 - t) * y1 + 2 * t * (y2 - y1), l = Math.sqrt(dx * dx + dy * dy) || 1; return [dy / l, -dx / l]; }
    function off(t, k) { var q = m(t), v = nrm(t); return [q[0] + v[0] * k, q[1] + v[1] * k]; }
    function wd(t) { var u = clamp01((t - .12) / .88); return W * Math.pow(Math.sin(Math.PI * Math.pow(u, .78)), .9); }
    function p(q) { return n(q[0]) + ' ' + n(q[1]); }
    for (i = 0; i <= N; i++) {
      t = .12 + .88 * i / N; var w = wd(t) * (i % 2 ? 1.05 : .95), wu = w, wl = w;
      if (o.bite) { if (i > 3 && i < 9) wu = w * .12; if (i > 6) wl = w * .1; if (i > 10) wu = 0; }
      up.push(p(off(t, wu))); dn.push(p(off(t, -wl))); mid.push(p(m(t)));
    }
    var all = 'M' + up.join('L') + 'L' + dn.slice().reverse().join('L') + 'Z';
    var s = o.halo ? '<path d="' + all + '" fill="#FDE047" stroke="#FDE047" stroke-width="9" stroke-linejoin="round"/>' : '';
    s += St('M0 0L' + p(m(.14)), mix('#5E9E45', '#8E8038', c), Math.max(1.6, L * .055));
    s += Pa('M' + up.join('L') + 'L' + mid.slice().reverse().join('L') + 'Z', cT) + Pa('M' + dn.join('L') + 'L' + mid.slice().reverse().join('L') + 'Z', cB) + '<path d="' + all + '" fill="none" stroke="' + cE + '" stroke-width="' + n(Math.max(.7, L * .02)) + '" stroke-opacity=".55" stroke-linejoin="round"/>';
    var v = '';
    if (!o.bite && L > 20) for (i = 0; i < 5; i++) { t = .24 + i * .14; v += 'M' + p(m(t)) + 'L' + p(off(t + .1, wd(t + .1) * .8)) + 'M' + p(m(t)) + 'L' + p(off(t + .1, -wd(t + .1) * .8)); }
    return s + (v ? St(v, cL, Math.max(.6, L * .016), ' stroke-opacity=".75"') : '') + St('M' + mid.slice(0, o.bite ? 12 : N).join('L'), cL, Math.max(1, L * .032));
  }
  /* roots: a main root with side roots that branch again, and fine hairs · rot = dying */
  var RC = {};
  function rootSet(kind) {
    if (RC[kind]) return RC[kind];
    var full = kind === 'full', r = rnd(full ? 77 : 31), D = full ? 72 : 17, cnt = full ? 11 : 4, thick = '', mid = '', fine = '', hair = '', i, j;
    thick = 'M0 -3Q' + (full ? '-3 ' + D * .4 + ' 1 ' + D * .62 : '-1 8 0 12'); mid = 'M' + (full ? '1 ' + n(D * .6) + 'Q3 ' + n(D * .82) + ' 0 ' + D : '0 11L1 ' + D);
    for (i = 0; i < cnt; i++) {
      var sd = i % 2 ? 1 : -1, y0 = full ? 3 + i * 5.2 + r() * 5 : 2 + i * 3, len = full ? 46 * (1 - i / 15) * (.5 + .52 * r()) : 11 - i, ex = sd * len, ey = y0 + len * (.25 + .95 * r()) + (full ? 4 : 2), cx = sd * len * .5, cy = y0 + (r() - .2) * 9;
      mid += 'M0 ' + n(y0) + 'Q' + n(cx) + ' ' + n(cy) + ' ' + n(ex) + ' ' + n(ey);
      for (j = 0; j < (full ? 3 : 1); j++) {
        var u = .38 + j * .22, qx = 2 * (1 - u) * u * cx + u * u * ex, qy = (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * cy + u * u * ey, l2 = (full ? 15 : 5) * (1 - u * .5) * (.8 + .4 * r()), a = (j % 2 ? 1.9 : .75) + r() * .3;
        fine += 'M' + n(qx) + ' ' + n(qy) + 'q' + n(sd * l2 * .2) + ' ' + n(l2 * .5) + ' ' + n(sd * l2 * Math.cos(a)) + ' ' + n(l2);
      }
      for (j = 0; j < (full ? 8 : 4); j++) { u = .45 + j * .55 / (full ? 8 : 4); qx = 2 * (1 - u) * u * cx + u * u * ex; qy = (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * cy + u * u * ey; hair += 'M' + n(qx) + ' ' + n(qy) + 'l' + n(sd * .8) + ' ' + (j % 2 ? 3.2 : -3.2); }
    }
    return RC[kind] = { t: thick, m: mid, f: fine, h: hair };
  }
  function roots(kind, o) {
    if (!kind) return ''; o = o || {};
    var q = rootSet(kind), k = kind === 'full' ? 1 : .8, rot = o.rot || 0, a = mix('#FBE7C2', '#5A3A20', rot), b = mix('#A87743', '#3B2513', rot);
    return (o.halo ? St(q.t + q.m, '#FDE047', 11) + St(q.f, '#FDE047', 7) : '') + (rot > .3 ? '' : St(q.h, a, .7, ' stroke-opacity=".8"')) +
      St(q.f, b, 2.4 * k, rot ? ' stroke-opacity="' + n(1 - rot * .7) + '"' : '') + St(q.m, b, 4.2 * k) + St(q.t, b, 7.6 * k) + St(q.f, a, 1.2 * k, rot ? ' stroke-opacity="' + n(1 - rot * .7) + '"' : '') + St(q.m, a, 2.5 * k) + St(q.t, a, 5.4 * k);
  }
  function flower(x, y, r) {
    var s = ''; for (var k = 0; k < 5; k++) s += '<g transform="translate(' + n(x) + ' ' + n(y) + ') rotate(' + (k * 72 - 90) + ')">' + Pa('M0 0C' + n(r * .5) + ' ' + n(-r * 1.1) + ' ' + n(r * 1.7) + ' ' + n(-r * .9) + ' ' + n(r * 1.6) + ' 0C' + n(r * 1.7) + ' ' + n(r * .9) + ' ' + n(r * .5) + ' ' + n(r * 1.1) + ' 0 0Z', k % 2 ? '#EC6AA5' : '#F58ABB') + St('M' + n(r * .4) + ' 0H' + n(r * 1.1), '#C93D80', 1) + '</g>';
    return s + C(x, y, r * .42, '#FBD24E') + C(x - 1, y - 1, r * .16, '#FFF3B8');
  }
  /* [height on stem 0–1, side, length, angle, behind the stem] */
  var LV = [[.3, 1, 48, -14], [.42, -1, 47, -20], [.57, 1, 45, -24], [.68, -1, 42, -28], [.84, 1, 36, -36], [.91, -1, 32, -42], [.36, -1, 36, 8, 1], [.63, 1, 34, 2, 1], [.77, -1, 30, -6, 1]];
  /* whole plant, base of the stem at (0,0). The stem is a chain that bends smoothly and leaves hang by gravity.
     H length · d limp 0–1 · dry 0–1 · base lean in degrees · arch: weak stem bending over · sway: wind · kink {t,a}: snapped stem
     lie: lying on a table · floor: lowest y a leaf may reach · lv leaves · from/to part of the stem to draw */
  function plant(o) {
    var H = o.H || 120, d = o.d || 0, dry = o.dry || 0, lv = o.lv || LV, a = o.from || 0, b = o.to || 1, base = o.base || 0, N = 60, s = '', i, L = '', R2 = '', M = '', pt = [], RAD = Math.PI / 180;
    function sm(v) { v = clamp01(v); return v * v * (3 - 2 * v); }
    function th(t) {
      var v = base + (o.sway || 0) * t * 1.7 + (o.arch || 0) * (38 + 50 * sm(t / .62) + 34 * sm((t - .55) / .45)) + Math.sin(t * 9) * 3;
      if (o.lie) v += d * (6 * Math.sin(t * 7 + 1) + 16 * t * t); else v += d * 158 * sm((t - .42) / .5);
      if (o.kink && t > o.kink.t) v += o.kink.a * sm((t - o.kink.t) / .04);
      return v;
    }
    pt.push([0, 0]);
    for (i = 1; i <= N; i++) { var h0 = th((i - .5) / N) * RAD; pt.push([pt[i - 1][0] + Math.sin(h0) * H / N, pt[i - 1][1] - Math.cos(h0) * H / N]); }
    function raw(t) { var k = Math.min(N - 1, Math.floor(t * N)), f = t * N - k; return [lerp(pt[k][0], pt[k + 1][0], f), lerp(pt[k][1], pt[k + 1][1], f)]; }
    var o0 = a ? raw(a) : [0, 0];
    function at(t) { var q = raw(t); return [q[0] - o0[0], q[1] - o0[1]]; }
    function limp(t) { return o.dl ? o.dl(t) : d; }
    /* direction of a leaf: held out from the stem when fresh, hanging straight down (or lying flat) when limp */
    function dir(t, sd, out, dd, v) {
      var hd = th(t) - 90, fresh = hd + sd * out, to = o.lie ? (sd < 0 ? hd - 1 + v * 6 : hd + 26 + v * 13) : 90 - sd * (7 + v * 6), df = ((to - fresh) % 360 + 540) % 360 - 180;
      return fresh + df * dd;
    }
    function leafAt(t, sd, out, len, dd, v, lo) {
      var q = at(t), w = dir(t, sd, out, dd, v), pw = dir(t, sd, out, dd * .45, v) * RAD, pl = len * .2 * dd, x = q[0] + Math.cos(pw) * pl, y = q[1] + Math.sin(pw) * pl, k;
      if (o.floor != null) for (k = 0; k < 40 && y + Math.sin(w * RAD) * len > o.floor; k++) w += Math.cos(w * RAD) >= 0 ? -4 : 4;
      return (pl > 1 ? St('M' + n(q[0]) + ' ' + n(q[1]) + 'Q' + n(lerp(q[0], x, .7)) + ' ' + n(lerp(q[1], y, .3)) + ' ' + n(x) + ' ' + n(y), mix('#5E9E45', '#8E8038', dry), Math.max(1.6, len * .055)) : '') +
        '<g transform="translate(' + n(x) + ' ' + n(y) + ') rotate(' + n(w) + ') scale(1 ' + sd + ')">' + leafShape(len, dd, lo) + '</g>';
    }
    if (o.roots) s += '<g transform="rotate(' + n(base) + ')">' + roots(o.roots, { halo: o.hl === 'root', rot: o.rot }) + '</g>';
    function one(l, i) {
      if (l[0] < a || l[0] > b || (o.skip && o.skip.indexOf(i) >= 0)) return '';
      return leafAt(l[0], l[1], 90 + l[3], l[2] * (o.lk || 1), limp(l[0]), i % 3, { halo: o.hl === 'leaf', bite: o.bite && i !== 4, dry: dry, tone: l[4] ? .85 : (i % 3) * .16 });
    }
    lv.forEach(function (l, i) { if (l[4]) s += one(l, i); });
    var st = Math.max(12, Math.round((b - a) * 44));
    for (i = 0; i <= st; i++) {
      var t = lerp(a, b, i / st), q = at(t), w = lerp(4.6, 2, t), hh = th(t) * RAD, nx = Math.cos(hh), ny = Math.sin(hh);
      L += (i ? 'L' : 'M') + n(q[0] - nx * w) + ' ' + n(q[1] - ny * w); M += (i ? 'L' : 'M') + n(q[0] + nx * w * .25) + ' ' + n(q[1] + ny * w * .25); R2 = 'L' + n(q[0] + nx * w) + ' ' + n(q[1] + ny * w) + R2;
    }
    if (o.hl === 'stem') s += St(M, '#FDE047', 18);
    s += Pa(L + R2 + 'Z', mix('#4C8F3C', '#7D7A33', dry)) + St(L, mix('#9CCB74', '#B9B163', dry), 1.5) + St(M, mix('#6DAE52', '#96903F', dry), 1.8);
    lv.forEach(function (l) { if (l[0] >= a && l[0] <= b) { var q = at(l[0]); s += '<ellipse cx="' + n(q[0]) + '" cy="' + n(q[1]) + '" rx="' + n(lerp(4.9, 2.4, l[0])) + '" ry="1.6" fill="' + mix('#5E9E45', '#8E8038', dry) + '" transform="rotate(' + n(th(l[0])) + ' ' + n(q[0]) + ' ' + n(q[1]) + ')"/>'; } });
    lv.forEach(function (l, i) { if (!l[4]) s += one(l, i); });
    if (b === 1) {
      var tp = at(1);
      if (o.flower) s += flower(tp[0], tp[1] - 5, 9);
      else if (!o.bare) s += leafAt(1, -1, 22, 20, limp(1), 0, { dry: dry }) + leafAt(1, 1, 18, 23, limp(1), 1, { dry: dry });
    }
    return s;
  }
  function seedling() {
    return G(0, 0, .4, roots('full')) + Pa('M-2.6 0L-1.8 -34H1.8L2.6 0Z', '#5FA64A') + St('M-1.6 0L-1.1 -34', '#A9D486', 1) + G(0, -34, 1, '<g transform="rotate(-108)">' + leafShape(13, 0) + '</g><g transform="rotate(-70)">' + leafShape(14, 0) + '</g><g transform="rotate(-24)">' + leafShape(25, 0, { w: .3 }) + '</g><g transform="scale(-1 1) rotate(-24)">' + leafShape(25, 0, { w: .3, tone: .3 }) + '</g>');
  }
  function tuft(x, y, k) { return G(x, y, k || 1, Pa('M-6 1Q-7 -6 -11 -9Q-4 -7 -3 1Z', '#5E9E3A') + Pa('M-3 1Q-2 -9 1 -14Q3 -6 2 1Z', '#7BBF4B') + Pa('M1 1Q4 -6 10 -9Q6 -3 6 1Z', '#4F8C33')); }
  /* leafy clump used for trees and bushes */
  function clump(x, y, r, c, seed) {
    var s = '', q = rnd(seed || 5), i, k;
    for (i = 0; i < 14; i++) { k = i / 14 * 6.283; s += '<ellipse cx="' + n(x + r * .86 * Math.cos(k)) + '" cy="' + n(y + r * .86 * Math.sin(k)) + '" rx="' + n(r * .3) + '" ry="' + n(r * .17) + '" fill="' + c[1] + '" transform="rotate(' + n(k * 57.3 + 25) + ' ' + n(x + r * .86 * Math.cos(k)) + ' ' + n(y + r * .86 * Math.sin(k)) + ')"/>'; }
    s += C(x, y, r * .9, c[1]);
    for (i = 0; i < 13; i++) { var a = q() * 6.283, d = Math.sqrt(q()) * r * .72, lx = x + d * Math.cos(a) - r * .1, ly = y + d * Math.sin(a) - r * .12; s += '<ellipse cx="' + n(lx) + '" cy="' + n(ly) + '" rx="' + n(r * .2) + '" ry="' + n(r * .1) + '" fill="' + (ly < y ? c[2] : c[0]) + '" transform="rotate(' + n(q() * 120 - 60) + ' ' + n(lx) + ' ' + n(ly) + ')"/>'; }
    return s;
  }
  var CG = ['#2F8A3E', '#3F9F48', '#7CC95C'], CD = ['#1E6B35', '#2A7D3E', '#4FA651'];
  function sky(w, y) {
    return R(0, 0, w, y, 'url(#ppSky)') + G(w * .62, 30, 1, E(0, 0, 24, 8, '#FFFFFF', ' fill-opacity=".85"') + C(-8, -6, 8, '#FFFFFF') + C(5, -8, 10, '#FFFFFF')) +
      Pa('M0 ' + (y - 26) + 'Q' + w * .2 + ' ' + (y - 54) + ' ' + w * .45 + ' ' + (y - 24) + 'T' + w + ' ' + (y - 34) + 'V' + y + 'H0Z', '#CFE8C6') + Pa('M0 ' + (y - 8) + 'Q' + w * .3 + ' ' + (y - 32) + ' ' + w * .62 + ' ' + (y - 10) + 'T' + w + ' ' + (y - 14) + 'V' + y + 'H0Z', '#B2DAA3');
  }
  function soil(w, h, y) {
    var q = rnd(19), s = R(0, y, w, h - y, 'url(#ppSoil)'), i, x, yy, r;
    for (i = 0; i < w * (h - y) / 1100; i++) {
      x = q() * w; yy = y + 14 + q() * (h - y - 18); r = 2 + q() * 3.4;
      s += q() > .3 ? E(x, yy, r * 1.3, r * .7, q() > .5 ? '#6E4526' : '#C79A6C', ' fill-opacity=".55"') : E(x, yy, r * 1.5, r * 1.1, '#A8A29A') + E(x - r * .4, yy - r * .4, r * .6, r * .35, '#D6D1CA');
    }
    s += Pa('M0 ' + (y - 3) + 'H' + w + 'V' + (y + 5) + 'Q' + w * .87 + ' ' + (y + 10) + ' ' + w * .75 + ' ' + (y + 5) + 'T' + w * .5 + ' ' + (y + 5) + 'T' + w * .25 + ' ' + (y + 5) + 'T0 ' + (y + 5) + 'Z', '#6BA53F') + R(0, y - 3, w, 3, '#8CC657');
    for (i = 0; i < w / 34; i++) s += tuft(10 + i * 34 + q() * 14, y - 1, .5 + q() * .35);
    return s;
  }
  function ground(w, h, y) { return sky(w, y) + soil(w, h, y); }
  function pot(x, y) {
    return E(x, y + 47, 40, 5, '#7A4B22', ' fill-opacity=".35"') + Pa('M' + (x - 34) + ' ' + y + 'H' + (x + 34) + 'L' + (x + 25) + ' ' + (y + 43) + 'Q' + x + ' ' + (y + 49) + ' ' + (x - 25) + ' ' + (y + 43) + 'Z', 'url(#ppPot)') + Pa('M' + (x - 34) + ' ' + (y + 5) + 'H' + (x + 34) + 'L' + (x + 33) + ' ' + (y + 11) + 'H' + (x - 33) + 'Z', '#7E3415', ' fill-opacity=".4"') +
      R(x - 39, y - 8, 78, 14, 'url(#ppPot)', 4) + R(x - 33, y - 5, 5, 8, '#F7B48F', 2, ' fill-opacity=".8"') + E(x, y - 8, 36, 5, '#8E3F1B') + E(x, y - 7.5, 33, 4, '#5B3A20') + E(x - 12, y - 8, 5, 1.6, '#80552F') + E(x + 14, y - 7, 6, 1.6, '#80552F');
  }
  function win(x, y) { return R(x - 42, y - 32, 84, 66, '#FFFFFF', 4, ' stroke="#D3BD95" stroke-width="2"') + R(x - 36, y - 26, 72, 54, 'url(#ppSky)') + sun(x, y, 13) + St('M' + x + ' ' + (y - 26) + 'V' + (y - 24) + 'M' + (x - 36) + ' ' + (y + 28) + 'H' + (x + 36), '#FFFFFF', 3) + R(x - 47, y + 32, 94, 6, '#E8D5B0', 2); }
  function room(w, h, y) {
    var s = R(0, 0, w, y, 'url(#ppWall)') + R(0, y, w, h - y, 'url(#ppWood)') + R(0, y, w, 4, '#EBC08F');
    for (var i = 1; i < 4; i++) { var g = y + (h - y) * i / 4; s += St('M0 ' + n(g) + 'Q' + w * .25 + ' ' + n(g - 4) + ' ' + w * .5 + ' ' + n(g) + 'T' + w + ' ' + n(g), '#9C6533', 1, ' stroke-opacity=".45"'); }
    return s;
  }
  function sun(x, y, r) { var s = C(x, y, r + 9, '#FDE68A', ' fill-opacity=".45"'); for (var k = 0; k < 12; k++) { var a = k * Math.PI / 6, l = k % 2 ? 8 : 13; s += St('M' + n(x + (r + 4) * Math.cos(a)) + ' ' + n(y + (r + 4) * Math.sin(a)) + 'L' + n(x + (r + l) * Math.cos(a)) + ' ' + n(y + (r + l) * Math.sin(a)), '#F5A524', 2.6); } return s + C(x, y, r, '#FBC93D') + C(x - r * .25, y - r * .25, r * .55, '#FFE38A', ' fill-opacity=".8"'); }
  function drop(x, y, k) { return G(x, y, k || 1, Pa('M0 -9 C5 -2 7 1 7 4 A7 7 0 0 1 -7 4 C-7 1 -5 -2 0 -9Z', '#1E9BE0', ' stroke="#fff" stroke-width="1.5"') + St('M-3 4 q0 3 3 4', '#CDEBFB', 1.6)); }
  function salt(x, y) { return C(x, y, 3.2, '#FFFFFF', ' stroke="#64748B" stroke-width="1"'); }
  function food(x, y, k) { return G(x, y, k || 1, R(-7, -7, 14, 14, '#F97316', 3, ' stroke="#fff" stroke-width="1.5"') + R(-4, -4, 4, 3, '#FDBA74', 1)); }
  function tree() {
    var t = 'M58 176C66 150 66 126 63 92H89C86 126 86 150 94 176C104 188 120 192 138 214C120 204 108 200 100 198C104 214 114 226 118 246C106 232 96 216 90 204C88 222 84 240 76 262C72 240 68 222 64 204C58 220 50 234 38 248C44 230 48 214 50 200C36 204 24 212 10 228C20 204 40 190 58 176Z';
    var s = Pa(t, 'url(#ppBark)') + St('M100 198Q116 206 126 224M50 202Q38 214 32 232M76 206Q78 226 72 246', '#5F3C20', 1.6) + St('M118 246l6 12M38 248l-6 10M138 214l12 4M10 228l-6 8M76 262l2 6', '#8A5B35', 3);
    s += St('M76 100Q66 76 46 66M76 100Q88 74 106 66M76 104V50', '#7A5030', 8) + St('M70 104Q73 130 68 166M78 98Q81 128 80 172M84 112Q84 140 88 166M72 130l-3 10M82 146l3 9', '#5F3C20', 1.7) + St('M67 108Q69 134 63 168', '#C79A6C', 1.6);
    return s + clump(42, 76, 31, CD, 3) + clump(110, 76, 31, CD, 8) + clump(56, 44, 30, CG, 11) + clump(98, 44, 30, CG, 21) + clump(76, 72, 33, CG, 41) + clump(76, 32, 22, CG, 51);
  }
  function grassPlant() {
    function bl(x, tx, ty, w, a, b) { var cx = lerp(x, tx, .15), cy = ty * .7; return Pa('M' + (x - w) + ' 2Q' + n(cx - w) + ' ' + n(cy) + ' ' + tx + ' ' + ty + 'Q' + n(cx + w) + ' ' + n(cy) + ' ' + (x + w) + ' 2Z', a) + Pa('M' + x + ' 2Q' + n(cx) + ' ' + n(cy) + ' ' + tx + ' ' + ty + 'Q' + n(cx + w) + ' ' + n(cy) + ' ' + (x + w) + ' 2Z', b); }
    var rt = 'M-7 0Q-12 16 -22 32M-4 0Q-6 20 -10 42M0 0Q1 20 -1 46M4 0Q8 20 12 40M7 0Q14 14 24 30';
    return St(rt, '#A87743', 3) + St(rt, '#FBE7C2', 1.6) + bl(-8, -40, -44, 4, '#5FAE46', '#3F8E3A') + bl(8, 40, -48, 4, '#5FAE46', '#3F8E3A') + bl(-4, -26, -76, 5, '#7CC95C', '#4FA651') + bl(5, 24, -72, 5, '#6CC551', '#3E9A45') + bl(1, 6, -88, 5, '#8AD268', '#57AE50');
  }
  function plantLabel(x, y, s, kind) { var w = s.length * 7.4 + 20, c = kind === 'no' ? '#BE123C' : kind === 'ok' ? '#15803D' : '#0F172A'; return R(x - w / 2, y - 13, w, 25, c, 12.5) + '<text x="' + n(x) + '" y="' + n(y + 4.5) + '" text-anchor="middle" style="font:700 13.5px system-ui,sans-serif;fill:#fff">' + s + '</text>'; }
  function cross(x, y) { return C(x, y, 11, '#FFFFFF', ' stroke="#BE123C" stroke-width="2.5"') + St('M' + (x - 4.5) + ' ' + (y - 4.5) + 'l9 9m0 -9l-9 9', '#BE123C', 3); }
  function ring(x, y, rx, ry) { return E(x, y, rx, ry, 'none', ' stroke="#2563EB" stroke-width="3" stroke-dasharray="7 5"'); }
  function T(x, y, s, cls, anchor) { return '<text class="' + (cls || 'vt') + '" x="' + n(x) + '" y="' + n(y) + '" text-anchor="' + (anchor || 'middle') + '">' + s + '</text>'; }
  function lab(x, y, s) { var w = s.length * 8 + 20; return R(x - w / 2, y - 14, w, 26, '#FFFFFF', 13, ' stroke="#CBD5E1"') + T(x, y + 4.5, s, 'vt b'); }
  (function () { var d = document.createElement('div'); d.setAttribute('aria-hidden', 'true'); d.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden'; d.innerHTML = '<svg width="0" height="0">' + DEFS + '</svg>'; document.body.insertBefore(d, document.body.firstChild); })();
  function press(sel, attr, val) { $$(sel).forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute(attr) === String(val))); }); }
  function tabs(host, list, sel) {
    $(host).innerHTML = list.map(function (t) { return '<button type="button" class="lab-tab' + (t[0] === sel ? ' cur' : '') + '" data-tab="' + t[0] + '" aria-pressed="' + (t[0] === sel) + '">' + t[1] + (t[2] ? ' <span class="tick">✓</span>' : '') + '</button>'; }).join('');
  }
  function table(head, rows) { return '<div class="scroll"><table class="data"><thead><tr>' + head.map(function (h) { return '<th scope="col">' + h + '</th>'; }).join('') + '</tr></thead><tbody>' + rows.map(function (r) { return '<tr>' + r.map(function (c, i) { return i ? '<td>' + c + '</td>' : '<td class="rowname">' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>'; }

  function arrow(x, y, up, col) { return up ? St('M' + x + ' ' + (y + 24) + 'V' + (y - 20) + 'M' + (x - 9) + ' ' + (y - 10) + 'L' + x + ' ' + (y - 22) + 'L' + (x + 9) + ' ' + (y - 10), col, 5) : St('M' + x + ' ' + (y - 22) + 'V' + (y + 22) + 'M' + (x - 9) + ' ' + (y + 12) + 'L' + x + ' ' + (y + 24) + 'L' + (x + 9) + ' ' + (y + 12), col, 5); }
  function mini(o, extra, before) { return (before || '') + G(o.x || 60, o.y || 66, o.k || .5, plant(o)) + (extra || ''); }
  var SO = R(0, 0, 120, 90, 'url(#ppSoil)') + E(20, 30, 4, 2, '#6E4526') + E(100, 24, 4, 2, '#6E4526') + E(14, 78, 5, 3, '#A8A29A') + E(106, 82, 5, 3, '#A8A29A');
  var ART = {
    leaf1: G(14, 62, 1.7, '<g transform="rotate(-22)">' + leafShape(56, 0) + '</g>'),
    grass: G(60, 86, .95, grassPlant()),
    canopy: St('M60 60V90', '#7A5030', 9) + clump(36, 52, 23, CD, 3) + clump(84, 52, 23, CD, 8) + clump(60, 30, 25, CG, 11) + clump(60, 54, 23, CG, 41),
    trunk: Pa('M36 90C48 64 50 40 45 0H77C71 40 72 64 86 90Z', 'url(#ppBark)') + St('M55 4Q58 40 50 80M63 0Q66 40 62 88M70 8Q67 46 74 82M57 34l-2 12M67 56l2 12', '#5F3C20', 2.2) + St('M50 6Q53 40 44 78', '#C79A6C', 2),
    stem1: G(60, 40, 1, '<g transform="rotate(-24)">' + leafShape(46, 0) + '</g>') + G(60, 62, 1, '<g transform="scale(-1 1) rotate(-20)">' + leafShape(46, 0, { tone: .3 }) + '</g>') + R(54, 0, 12, 90, '#5FA64A') + R(54, 0, 3, 90, '#9CCB74') + R(62, 0, 4, 90, '#3F7F34') + E(60, 40, 8, 3, '#4C8F3C') + E(60, 62, 8, 3, '#4C8F3C'),
    vine: R(56, 0, 9, 90, '#B08358', 2) + R(56, 0, 3, 90, '#D0A67A', 1) + St('M44 90 C44 74 78 76 76 62 C74 50 44 56 44 42 C44 30 78 34 76 20 C75 12 66 10 60 4', '#3F7F34', 7) + St('M44 90 C44 74 78 76 76 62 C74 50 44 56 44 42 C44 30 78 34 76 20 C75 12 66 10 60 4', '#7BBF5E', 3.5) + G(76, 60, 1, '<g transform="rotate(-20)">' + leafShape(28, 0) + '</g>') + G(44, 42, 1, '<g transform="scale(-1 1) rotate(-20)">' + leafShape(28, 0) + '</g>'),
    root1: SO + G(60, 8, 1.1, roots('full')),
    rootT: SO + Pa('M44 0H76L80 24C94 34 106 42 118 62C98 50 86 46 76 44L82 86L62 50L42 88L46 44C32 48 18 56 2 66C14 46 28 34 40 24Z', 'url(#ppBark)') + St('M54 0Q56 24 50 60M66 0Q66 26 72 64M84 38Q98 44 108 56M34 40Q20 48 10 58', '#5F3C20', 2),
    hairs: C(60, 45, 42, '#F1FAFE', ' stroke="#334155" stroke-width="4"') + St('M54 22l-20 -7M54 32l-23 1M54 42l-21 5M54 52l-22 0M54 62l-17 8M66 22l20 -7M66 32l22 -2M66 42l22 4M66 52l21 0M66 62l17 8', '#C99A5B', 1.8) + R(53, 8, 14, 74, '#F6DDB0', 7, ' stroke="#A87743" stroke-width="1.6"'),
    make: sun(22, 20, 11) + G(30, 74, 1.35, '<g transform="rotate(-20)">' + leafShape(56, 0) + '</g>') + food(100, 20, 1),
    drink: SO + G(60, 4, 1.05, roots('full')) + drop(14, 48) + drop(106, 50) + drop(30, 82, .8) + drop(92, 84, .8),
    hold: R(0, 0, 120, 40, 'url(#ppSky)') + G(0, 38, 1, SO) + St('M4 8H26M2 18H30M6 28H24', '#64748B', 2.6) + G(66, 38, .62, plant({ H: 58, lk: .8, roots: 'full' }), 10),
    up: mini({ H: 128, k: .62, y: 88 }, sun(102, 18, 9)),
    wup: mini({ x: 44, y: 84, k: .62 }, arrow(94, 44, true, '#0284C7') + drop(112, 44, .8)),
    fdn: mini({ x: 44, y: 84, k: .62 }, arrow(94, 44, false, '#EA580C') + food(112, 44, .7)),
    salt: SO + G(60, 4, 1.05, roots('full')) + [[16, 44], [28, 80], [102, 46], [92, 82], [8, 64], [112, 68]].map(function (p) { return salt(p[0], p[1]); }).join(''),
    fflow: mini({ x: 46, y: 86, k: .62, flower: 1 }, arrow(94, 40, true, '#EA580C') + food(112, 40, .7)),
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
    ['the flat green part', 236, 122, 'leaf', 'Flat and green: a leaf.', 'leaf1'],
    ['the green upright part', 206, 148, 'stem', 'It joins the roots to the leaves. It is the stem.', 'stem1'],
    ['the thin white parts', 206, 226, 'root', 'These thin parts are in the soil. They are roots.', 'root1'],
    ['the thin green part of the tiny seedling', 300, 142, 'stem', 'Even a tiny seedling has a stem.', 'stem1'],
    ['the long green blade of grass', 366, 108, 'leaf', 'Leaves can be long and thin. A blade of grass is a leaf.', 'grass']
  ];
  var gd = { cur: null, done: {} };
  function paintGarden() {
    var s = ground(400, 270, 164) + sun(368, 30, 14);
    s += tree() + G(206, 166, 1, plant({ H: 124, roots: 'full', flower: 1 })) + G(300, 166, 1.05, seedling()) + G(360, 167, .95, grassPlant());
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
    var L = LK[lk.on], z = '', i, y, s = R(0, 0, 400, 260, 'url(#ppWall)') + R(18, 16, 156, 228, '#FFFFFF', 6, ' stroke="#E3D2AE" stroke-width="2"') + G(96, 170, 2, seedling());
    if (lk.on === 'leaf') {
      z = R(0, 0, 400, 260, '#57B24B') + R(0, 130, 400, 130, '#439C45');
      for (i = 0; i < 60; i++) z += C(188 + (i * 53) % 206, 30 + (i * 37) % 200, 5 + i % 4, i % 2 ? '#6CC551' : '#3A8F40', ' fill-opacity=".35"');
      for (i = 0; i < 6; i++) { y = 186 + i * 36; z += St('M' + y + ' 130Q' + (y + 16) + ' 90 ' + (y + 48) + ' 34M' + y + ' 130Q' + (y + 16) + ' 170 ' + (y + 48) + ' 226', '#CDEBAE', 3) + St('M' + (y + 14) + ' 96l24 6M' + (y + 26) + ' 70l24 6M' + (y + 14) + ' 164l24 -6M' + (y + 26) + ' 190l24 -6M' + (y + 38) + ' 100l-4 -26M' + (y + 38) + ' 160l-4 26', '#CDEBAE', 1.2, ' stroke-opacity=".8"'); }
      z += St('M180 130H400', '#E4F6CF', 8);
    }
    if (lk.on === 'stem') { z = R(180, 0, 220, 260, '#F1FAFE') + R(252, 0, 70, 260, '#5FA64A') + R(252, 0, 16, 260, '#8CC76B') + R(300, 0, 22, 260, '#3F7F34'); for (i = 0; i < 5; i++) z += St('M' + (264 + i * 11) + ' 0q' + (i % 2 ? 4 : -4) + ' 130 0 260', i > 2 ? '#2F6B2A' : '#B7DD98', 1.6); for (i = 0; i < 14; i++) z += St('M252 ' + (36 + i * 14) + 'l-9 -4M322 ' + (42 + i * 14) + 'l9 -4', '#A9C99A', 1.6); }
    if (lk.on === 'root') { z = R(180, 0, 220, 260, '#F1FAFE'); for (i = 0; i < 26; i++) { y = 34 + i * 6.6; z += St('M276 ' + n(y) + 'q-22 ' + (i % 2 ? -9 : 3) + ' -' + (34 + i * 7 % 20) + ' ' + (i % 3 ? 5 : -7) + 'M298 ' + n(y + 3) + 'q22 ' + (i % 2 ? 6 : -8) + ' ' + (32 + i * 11 % 22) + ' ' + (i % 3 ? -5 : 7), '#C99A5B', 1.5); } z += Pa('M272 0H302V186Q300 214 287 216Q274 214 272 186Z', '#F6DDB0', ' stroke="#A87743" stroke-width="2"') + St('M278 4V184', '#FFF3DA', 4) + St('M292 6V190', '#E2BE86', 2); }
    if (!L) z = R(180, 0, 220, 260, '#FFFFFF') + T(287, 126, 'Nothing here.', 'vt') + T(287, 146, 'Pick a part.', 'vt');
    s += '<defs><clipPath id="lkc"><circle cx="287" cy="126" r="92"/></clipPath></defs>';
    if (L) s += St('M' + n(lk.x + 22) + ' ' + n(lk.y - 14) + ' L230 54 M' + n(lk.x + 22) + ' ' + n(lk.y + 14) + ' L230 198', '#94A3B8', 1.5, ' stroke-dasharray="5 5"') + St('M' + n(lk.x - 17) + ' ' + n(lk.y + 17) + ' l-20 20', '#92602C', 7) + C(lk.x, lk.y, 25, '#FFFFFF', ' fill-opacity=".35" stroke="#334155" stroke-width="4"');
    s += '<g clip-path="url(#lkc)">' + z + '</g>' + C(287, 126, 92, 'none', ' stroke="#334155" stroke-width="8"') + St('M222 92A74 74 0 0 1 262 58', '#FFFFFF', 5, ' stroke-opacity=".7"') + (L ? T(287, 246, L.name + ', bigger', 'vt b') : '');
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
    if (p >= 1) s += E(106, 190, 56, 44, '#5B3A20', ' fill-opacity=".45"');
    s += G(106, 152, 1, roots('full')) + G(106, 152, 1, plant({ H: 108, sway: a })) + (b ? E(246, 154, 17, 6, '#4A2E17') : '') + G(246, 152 - 8 * seg(b, 0, 60), 1, plant({ H: 108, roots: 'short', base: b, floor: 4 })) + (b > 40 ? E(232, 151, 4, 3, '#6E4526') + E(224, 154, 3, 2, '#6E4526') + E(262, 156, 4, 2.5, '#6E4526') : '');
    if (p >= 1) s += ring(106, 190, 56, 44) + plantLabel(258, 200, 'long roots grip the soil', 'ok') + plantLabel(262, 30, 'short roots came out', 'no') + St('M250 44Q222 90 228 136', '#BE123C', 2, ' stroke-dasharray="5 4"');
    $('#wdSvg').innerHTML = s + lab(24, 226, 'A') + lab(p >= 1 ? 376 : 246, 226, 'B');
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
      var top = 210 - ml * .5, k, g = E(x, 217, 56, 5, '#7A4B22', ' fill-opacity=".3"') + R(x - 50, 92, 100, 122, '#FFFFFF', 8, ' fill-opacity=".55"') + Pa('M' + (x - 48) + ' ' + n(top) + 'H' + (x + 48) + 'V206Q' + (x + 48) + ' 212 ' + (x + 42) + ' 212H' + (x - 42) + 'Q' + (x - 48) + ' 212 ' + (x - 48) + ' 206Z', 'url(#ppWater)') + E(x, top, 48, 3.5, '#D3F0FC');
      if (pl) {
        g += G(x, 97, 1.02, roots('full'));
        if (l > 0) for (k = 0; k < 6; k++) { var u = (l * 1.7 + k / 6) % 1, sx = k % 2 ? 1 : -1; g += drop(x + sx * lerp(42, 14, u), Math.max(top + 10, 200 - (k % 3) * 20 - 10 * u), .62); }
      }
      g += R(x - 50, 92, 100, 122, 'none', 8, ' stroke="#64748B" stroke-width="3"') + St('M' + (x - 41) + ' 104V198', '#FFFFFF', 4, ' stroke-opacity=".75"') + R(x - 56, 82, 112, 14, '#64748B', 4) + R(x - 56, 82, 112, 4, '#94A3B8', 2);
      if (pl) g += G(x, 88, .56, plant({ H: 118 }));
      g += St('M' + (x - 48) + ' 110H' + (x + 54), '#BE123C', 2, ' stroke-dasharray="5 4"') + (ml < 192 || !pl ? '' : '');
      for (var v = 50; v <= 200; v += 50) g += St('M' + (x + 36) + ' ' + (210 - v * .5) + ' h12', '#334155', 1.8);
      if (pl && ml < 190) g += T(x + 58, 114, 'start', 'vt', 'start');
      return g + lab(x, 238, pl ? 'Jar 1' : 'Jar 2') + T(x + 58, (ml < 200 ? top : 110) + 5, n(Math.round(ml)) + ' mL', 'vt b', 'start');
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
    var s = room(400, 250, 214) + win(200, 38);
    function one(x, name, H, o) { o.H = H; return G(x, 172, 1, plant(o)) + pot(x, 176) + lab(x, 238, name); }
    s += one(98, 'Plant A', lerp(72, 112, w / 3), {});
    s += one(302, 'Plant B', 72, lf.off ? { lv: [], bare: 1, d: w / 3 * .12, sway: w / 3 * 20, dry: w / 3 * .75 } : {});
    if (lf.off && fall < 1) LV.forEach(function (l, i) { s += '<g transform="translate(' + n(302 + l[1] * (6 + 40 * fall)) + ' ' + n(lerp(172 - 72 * l[0], 212, fall * fall)) + ') scale(' + l[1] + ' 1) rotate(' + n(-28 + 60 * fall + i * 8 * fall) + ')" opacity="' + n(1 - fall * .9) + '">' + leafShape(l[2], 0) + '</g>'; });
    s += T(200, 98, 'Week ' + Math.round(w), 'vt b');
    if (w > 0) { s += St('M170 50L132 74M230 50L282 84', '#F5A524', 3, ' stroke-dasharray="7 6"'); [[128, 84], [66, 92], [132, 112], [62, 124]].slice(0, 1 + Math.ceil(w)).forEach(function (q) { s += food(q[0], q[1], .85); }); s += plantLabel(98, 14, 'food made', 'ok') + plantLabel(312, 14, 'no food made', 'no'); }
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
  var HLV = [[.55, 1, 44, -16], [.62, -1, 44, -20], [.74, 1, 41, -24], [.81, -1, 39, -28], [.92, 1, 35, -36], [.96, -1, 33, -42]];
  function bush(x) { return E(x, 205, 58, 5, '#2F5A26', ' fill-opacity=".5"') + clump(x - 30, 180, 27, CD, 4) + clump(x + 30, 180, 27, CD, 9) + clump(x, 168, 34, CD, 14); }
  function drawHold(b) {
    var s = ground(400, 240, 206) + sun(44, 34, 16), i;
    for (i = 0; i < 5; i++) s += Pa('M' + (62 + i * 6) + ' ' + (44 - i * 4) + 'L' + (100 + i * 66) + ' 128H' + (140 + i * 66) + 'L' + (66 + i * 6) + ' ' + (40 - i * 4) + 'Z', '#FDE68A', ' fill-opacity=".5"');
    s += R(0, 128, 400, 78, '#1E293B', 0, ' fill-opacity=".3"') + St('M0 128H400', '#1E293B', 1.5, ' stroke-dasharray="6 5" stroke-opacity=".6"');
    s += T(394, 118, 'sunlight', 'vt b', 'end') + T(394, 146, 'shade', 'vt b', 'end');
    s += (b > .02 ? bush(110) + bush(318) + G(150 + 40 * (1 - b), 206, 1, plant({ H: lerp(168, 156, b), lv: HLV, arch: b, d: .22 * b, floor: -2 })) : G(190, 206, 1, plant({ H: 168, lv: HLV })) + bush(110) + bush(318));
    if (b < .03) s += plantLabel(306, 24, 'leaves in sunlight', 'ok'); if (b > .97) s += plantLabel(306, 24, 'leaves in shade', 'no');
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
    var o = ORD[sm.job], s = ground(400, 270, 172) + sun(362, 34, 14), i, q, y;
    var big = { x: 200, y: 176 };
    s += '<g class="tap">' + G(big.x, big.y, 1.12, plant({ H: 134, roots: 'full', flower: 1, hl: p == null && sm.step ? o[sm.step - 1] : null })) + '</g>';
    if (p != null) for (i = 0; i < 9; i++) {
      q = (p * 2 + i / 9) % 1;
      if (sm.job === 'water') { y = lerp(236, 60, q); var wx = 200 + (q < .3 ? (i % 3 - 1) * 30 * (1 - q / .3) : q > .55 && i % 3 ? (i % 3 === 1 ? 1 : -1) * 46 * (q - .55) / .45 : 0); s += drop(wx, y) + salt(wx + 10, y + 9); }
      else { var sd = i % 2 ? 1 : -1; if (i % 3 === 0) { y = lerp(96, 40, q); s += food(200, y, .9); } else { y = lerp(80, 226, q); s += food(200 + sd * (q < .25 ? 44 * (1 - q / .25) : q > .75 ? 30 * (q - .75) / .25 : 0), y, .9); } }
    }
    s += [['leaf', 82, 78], ['stem', 82, 146], ['root', 82, 226]].map(function (l) {
      var k = o.indexOf(l[0]), on = k < sm.step;
      return '<g class="tap" data-pt="' + l[0] + '">' + R(l[1] - 58, l[2] - 20, 116, 40, on ? '#0F172A' : '#FFFFFF', 20, ' stroke="#0F172A" stroke-width="1.5"') + '<text x="' + l[1] + '" y="' + (l[2] + 5) + '" text-anchor="middle" style="font:700 15px system-ui,sans-serif;fill:' + (on ? '#fff' : '#0F172A') + '">' + (on ? (k + 1) + ' · ' : '') + PN[l[0]] + '</text></g>';
    }).join('');
    s += sm.job === 'water' ? R(262, 204, 130, 54, '#FFFFFF', 8, ' fill-opacity=".94"') + drop(278, 219) + T(292, 224, 'water', 'vt b', 'start') + salt(278, 244) + T(292, 249, 'mineral salts', 'vt', 'start') : R(300, 206, 80, 34, '#FFFFFF', 8, ' fill-opacity=".94"') + food(318, 223) + T(334, 228, 'food', 'vt b', 'start');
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
  var BARE = [];
  function when(p, a, b) { var t = p < .5 ? a : b; return lab(t.length * 4 + 18, 22, t); }
  var PR = [
    { t: 'Round 1 · Pulled out', s: 'A plant is pulled out of the soil and left on a table for one day.', ask: ['The leaves stay fresh.', 'The leaves droop.', 'The leaves grow bigger.'], a: 1, why: 'The roots are not in the soil. They cannot take in water, so no water reaches the leaves.',
draw: function (p) { return room(400, 230, 160) + E(205, 182, 118, 8, '#7A4B22', ' fill-opacity=".25"') + G(120, 172, 1, plant({ H: 176, roots: 'full', base: 88, lie: 1, d: p, floor: 40 })) + when(p, 'Start', '1 day later') + (p >= 1 ? plantLabel(92, 104, 'no soil, no water', 'no') + St('M92 118V140', '#BE123C', 2) : ''); } },
    { t: 'Round 2 · Cut in two', s: 'The stem is cut in the middle. The top part is left on the table for one day. The soil is wet.', ask: ['The top part droops.', 'The top part stays fresh.', 'The top part grows taller.'], a: 0, why: 'Water from the roots cannot pass the cut, so none reaches the top part.',
draw: function (p) { return room(400, 230, 176) + G(110, 140, 1, plant({ H: 128, to: .5 })) + pot(110, 148) + E(110, 74, 4.4, 2, '#D9EDBE') + E(270, 202, 82, 7, '#7A4B22', ' fill-opacity=".25"') + G(206, 194, 1, plant({ H: 156, from: .3, base: 88, lie: 1, d: p, floor: 24 })) + when(p, 'Start', '1 day later') + (p >= 1 ? drop(110, 122, .7) + drop(110, 100, .7) + cross(110, 64) + St('M124 62L160 56', '#BE123C', 2) + plantLabel(244, 54, 'water stops at the cut', 'no') : ''); } },
    { t: 'Round 3 · One leaf', s: 'Only one leaf is picked off a plant with many leaves. It gets water and sunlight for two weeks.', ask: ['The plant dies.', 'The roots start to make food.', 'The plant keeps growing.'], a: 2, why: 'The other leaves still make food, so the plant can keep growing.',
draw: function (p) { return room(400, 230, 184) + win(336, 44) + G(170, 140, 1, plant({ H: lerp(84, 108, p), skip: [2, 7] })) + G(170, 140 - lerp(84, 108, p) * .57, 1, '<path transform="rotate(-24)" d="M4 0Q22 -13 44 0Q22 12 4 0Z" fill="none" stroke="#BE123C" stroke-width="2" stroke-dasharray="4 4"/>') + pot(170, 148) + when(p, 'Start', '2 weeks later') + (p >= 1 ? food(116, 84, .8) + food(122, 60, .8) + food(226, 88, .8) + plantLabel(292, 122, 'still makes food', 'ok') : ''); } },
    { t: 'Round 4 · No leaves', s: 'All the leaves are picked off, again and again. What happens to the roots after some weeks?', ask: ['Nothing. Only the leaves were hurt.', 'The roots take in food from the soil.', 'The roots get no food and start to die.'], a: 2, why: 'Leaves make food for the whole plant. With no leaves, the roots get no food.',
draw: function (p) { return ground(400, 230, 126) + G(200, 128, 1.15, plant({ H: 78, lv: BARE, bare: 1, d: p * .14, sway: p * 22, dry: p * .85, roots: 'full', rot: p })) + when(p, 'Start', 'Some weeks later') + (p >= 1 ? plantLabel(306, 54, 'no food made', 'no') + St('M262 70L226 160', '#BE123C', 2, ' stroke-dasharray="5 4"') + plantLabel(310, 196, 'roots are dying', 'no') : ''); } }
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
    { id: 'A', ans: 'water', story: 'All the leaves are drooping. The soil is wet.', c: { leaf: 'All there, but drooping.', stem: 'Whole. No breaks.', root: 'Most have been eaten.' }, why: 'With few roots, little water is taken in. So all the leaves droop.', o: { d: 1, roots: 'short' } },
    { id: 'B', ans: 'carry', story: 'Only the top leaves are drooping. The soil is wet.', c: { leaf: 'Top ones droop. Bottom ones are fresh.', stem: 'Broken in the middle.', root: 'Long and healthy.' }, why: 'Water cannot pass the break in the stem, so only the top droops.', o: { roots: 'full', broke: 1 } },
    { id: 'C', ans: 'food', story: 'It has not grown for weeks. It has water and sunlight.', c: { leaf: 'Nearly all eaten.', stem: 'Whole. No breaks.', root: 'Long and healthy.' }, why: 'With few leaves, little food is made. So the plant cannot grow.', o: { roots: 'full', bite: 1, bare: 1 } },
    { id: 'D', ans: 'hold', story: 'It fell over in the wind this morning. Its leaves are still fresh.', c: { leaf: 'All there and green.', stem: 'Whole and straight.', root: 'Few and very short.' }, why: 'Few short roots cannot hold the plant firmly in the ground.', o: { roots: 'short', fall: 1 } }
  ];
  var mys = 'A', mysSeen = {}, mysWrong = {}, mysSolved = {}, CK = { leaf: 'Leaves', stem: 'Stem', root: 'Roots' };
  CASES.forEach(function (c) { mysWrong[c.id] = []; mysSeen[c.id] = {}; });
  function K() { return CASES.filter(function (c) { return c.id === mys; })[0]; }
  function drawMys(c) {
    var o = c.o, seen = mysSeen[c.id], s = ground(400, 270, 176), rt = seen.root ? o.roots : null;
    if (o.broke) s += G(190, 178, 1, plant({ H: 168, roots: rt, kink: { t: .53, a: 140 }, floor: -2, dl: function (t) { return t > .53 ? 1 : 0; } })) + Pa('M187 93l1 -8 3 4 2 -7 3 6 3 -3 0 8Z', '#E4F2CF', ' stroke="#6B8F4E" stroke-width="1"');
    else s += G(o.fall ? 150 : o.d ? 190 : 200, o.fall ? 170 : 178, 1, plant({ H: o.d ? 172 : 136, d: o.d, roots: rt, bite: o.bite, bare: o.bare, base: o.fall ? 72 : 0, floor: o.fall ? 8 : -2 }));
    if (o.bite) s += G(238, 116, 1, [0, 1, 2, 3, 4].map(function (k) { return C(k * 6, k % 2 ? -2 : 0, 4.6, k % 2 ? '#B6D94C' : '#9CC23A', ' stroke="#5E7A1E" stroke-width="1"'); }).join('') + C(30, -2, 5, '#E8B84A', ' stroke="#8A6414" stroke-width="1"') + C(32, -3, 1.1, '#111827'));
    if (o.roots === 'short' && !o.fall && rt) s += St('M166 214q8 6 4 14M212 210q-6 8 0 16M190 222q6 6 2 14', '#FBE7C2', 2.5) + plantLabel(190, 252, 'eaten pieces');
    if (!seen.root) s += (o.fall ? tuft(142, 176, 1.9) + tuft(156, 178, 1.6) : '') + lab(200, 236, 'roots: not checked');
    if (seen.stem) s += o.broke ? ring(194, 90, 20, 18) : '';
    if (seen.root) s += o.fall ? ring(146, 170, 22, 20) : o.roots === 'short' ? ring(190, 190, 24, 18) : '';
    if (seen.leaf && o.bite) s += ring(200, 104, 62, 60);
    if (seen.leaf && o.broke) s += T(296, 132, 'drooping', 'vt b') + T(108, 128, 'fresh', 'vt b');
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



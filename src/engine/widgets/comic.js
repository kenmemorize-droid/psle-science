/* =====================================================================
   PSLE Science engine — comic (meta.uses: ["comic"])
   Notebook-doodle comics: one drawing kit, the same characters (Kai and
   Tess) and one stop-and-do player for every topic.

   PSLE.Comic.kit            drawing helpers; every panel is a 400 x 300 drawing
   PSLE.Comic.run(config)    cover, player, questions and sprint. config:
     { page, key, cover:{title,lead}, episodes:[...], sprint:{...} }
   episode: { time, title, key, qs:[question ids], see:[panel index per question], thumb, panels:[...] }
   panel:   { w: word count (sets the time on screen), alt, d(o) -> svg, shake?, stop? }
     o = { a: action 0..1, b: speech-bubble clock 0..1.5, t: seconds, live, s: stop state, mem }
   stop types (the story waits until the student has done it):
     guess  { ask, opts:[[key,label]], reply }                 any choice is accepted
     tap    { ask, items:[[key,label]], ms, req:{key:[keys]}, need:[keys], reply:{key:html|fn}, end }
     slide  { ask, label, say(v), need, rub }                  rub = count movement, not position
     rounds { ask, rounds:[{q,opts,ans,why}] }                 one small question after another
   ===================================================================== */
(function () {
  'use strict';
  const Z = window.PSLE; if (!Z) return;

  /* ---------- drawing kit ---------- */
  const INK = '#33415C', SW = 2.4, PAPER = '#FFFDF6', FONT = '"Comic Sans MS","Chalkboard SE","Comic Neue",system-ui,sans-serif';
  const HATCH = { counter: '#C79A5B', shirt: '#F0A030', metal: '#93A3B8', wood: '#B4692A', plastic: '#2F9E5B', rubber: '#4B5563', pot: '#D9503A', soup: '#EFA04B',
    water: '#6DB7DD', robot: '#5B8FD6', cup: '#5FA8A0', ice: '#A9DDF3', flame: '#F0702A', sun: '#F5B82E', pink: '#F28FA5', brown: '#8A5A35', purple: '#9A7BD0', leaf: '#7DB56A', lime: '#B5CF4B', brick: '#C98B6B' };
  const FLAT = { skin: PAPER, screen: PAPER, heat: '#D92D20', cold: '#2B7FC4', wax: '#FFF2B8', bead: '#7C4DDB', hair: INK };
  const css = `
.cm{--cm-line:#33415C;padding-top:16px;overflow-x:clip}
.cm-cover{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}
.cm-card{padding:0;text-align:left;border:2.4px solid var(--cm-line);border-radius:14px 5px 16px 6px/6px 15px 5px 14px;overflow:hidden;background:var(--card);color:var(--ink);display:flex;flex-direction:column}
.cm-card svg{display:block;width:100%;height:auto;background:${PAPER}}
.cm-card span{padding:10px 12px;display:block}.cm-card b{display:block;font:700 18px/1.2 var(--f-display)}
.cm-card small{font-size:14px;color:var(--muted)}.cm-card .cm-done{color:var(--ok);font-weight:700}
.cm-sprintcard{margin-top:14px;width:100%;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding:14px 16px}
.cm-top{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:12px}.cm-top h2{font-size:23px;flex:1 1 260px}
.cm-narrow{max-width:760px;margin:auto}
.cm-frame{border:2.5px solid var(--cm-line);border-radius:14px 5px 16px 6px/6px 15px 5px 14px;overflow:hidden;background:${PAPER}}
.cm-frame svg{display:block;width:100%;height:auto;user-select:none;-webkit-user-select:none}.cm-frame [data-hit]{cursor:pointer}
.cm-in{animation:cm-in .35s ease-out}@keyframes cm-in{from{transform:translateX(7%);opacity:0}}
.cm-shake{animation:cm-sh .4s}@keyframes cm-sh{25%{transform:translate(-6px,3px)}50%{transform:translate(6px,-3px)}75%{transform:translate(-3px,2px)}}
.cm-dots{display:flex;gap:4px;margin:4px 0}
.cm-dots button{flex:1;min-width:0;padding:0;border:0;background:none;min-height:44px;display:grid;align-items:center;border-radius:4px}
.cm-dots i{display:block;height:9px;border-radius:5px;background:var(--line);overflow:hidden}.cm-dots i b{display:block;height:100%;width:0;background:var(--primary)}
.cm-dots .st i{height:17px;border:2px solid var(--instr);border-radius:9px;background:var(--card)}
.cm-panel{background:var(--card);border:var(--bw) solid var(--line);border-radius:12px;padding:14px 16px}
.cm-do{color:var(--instr);font-weight:700;margin:0}
.cm-ctl{display:flex;flex-wrap:wrap;gap:9px;margin-top:11px;align-items:center}
.cm-ctl button,.cm-nav button{min-height:46px;padding:9px 14px;border:2px solid var(--line);border-radius:10px;background:var(--card);color:var(--ink);font-weight:600}
.cm-ctl button[aria-pressed=true]{border-color:var(--primary);background:var(--primary-soft)}
.cm-ctl button:disabled,.cm-nav button:disabled{opacity:.42;cursor:default}
.cm-nav{display:flex;gap:9px;justify-content:space-between;margin-top:12px}.cm-nav button{white-space:nowrap}
.cm-nav .go{flex:1;max-width:300px}.cm-nav .go,.cm-go{background:var(--primary)!important;border-color:var(--primary)!important;color:var(--primary-ink)!important}
.cm-say{margin:10px 0 0;padding:9px 12px;border-radius:10px;background:var(--accent-soft)}.cm-say.ok{background:var(--ok-soft)}
.cm input[type=range]{width:100%;height:46px;accent-color:var(--primary)}
.cm-check{padding-top:26px}.cm-check>h2{font-size:24px;margin-bottom:4px}
.cm-sp{text-align:center;background:${PAPER};color:${INK};border:2.5px solid var(--cm-line);border-radius:14px 5px 16px 6px/6px 15px 5px 14px;padding:14px;min-height:290px;display:grid;align-content:center;justify-items:center;gap:4px}
.cm-sp svg{width:190px;height:auto}.cm-sp p{margin:0}.cm-sp .big{font:700 23px/1.2 var(--f-display)}
.cm-sp.ok{background:#E3F4E6}.cm-sp.no{background:#FBE6E2}.cm-sp ul{text-align:left;margin:4px 0;padding-left:20px}
.cm-ans{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px}.cm-ans button{min-height:60px;border:2px solid var(--primary);border-radius:12px;background:var(--card);color:var(--ink);font-weight:700}
.cm-hud{display:flex;justify-content:space-between;gap:10px;font-weight:600;margin:10px 0 6px}.cm-bar{height:9px;border-radius:5px;background:var(--line);overflow:hidden}.cm-bar i{display:block;height:100%;background:var(--primary)}
@media(max-width:760px){.cm-cover{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:480px){.cm-cover{gap:10px}.cm-card b{font-size:16px}.cm-nav button{padding-inline:11px}}
@media(prefers-reduced-motion:reduce){.cm-in,.cm-shake{animation:none}}`;
  document.head.appendChild(Object.assign(document.createElement('style'), { textContent: css }));

  let defs = [4, 5.6].map((v, i) => `<filter id="cm-w${i}" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".022" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="${v}" xChannelSelector="R" yChannelSelector="G"/></filter>`).join('');
  for (const k in HATCH) defs += `<pattern id="cm-${k}" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-38)"><rect width="6" height="6" fill="${PAPER}"/><path d="M0 3H6" stroke="${HATCH[k]}" stroke-width="3" opacity=".72"/></pattern>`;
  defs += `<pattern id="cm-paper" width="24" height="24" patternUnits="userSpaceOnUse"><rect width="24" height="24" fill="${PAPER}"/><path d="M0 23H24" stroke="#CFE0F2" stroke-width="1.4"/></pattern>`;
  document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${defs}</defs></svg>`);

  /* text is collected here and drawn on top, outside the wobble, so it stays easy to read */
  let top = [];
  const F = c => HATCH[c] ? `url(#cm-${c})` : FLAT[c] || c;
  const ln = `stroke-linejoin="round" stroke-linecap="round"`;
  const P = (d, f = 'none', x = '') => `<path d="${d}" fill="${F(f)}" stroke="${INK}" stroke-width="${SW}" ${ln} ${x}/>`;
  const R = (x, y, w, h, f, r = 0, e = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${F(f)}" stroke="${INK}" stroke-width="${SW}" ${e}/>`;
  const E = (x, y, a, b, f, e = '') => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${F(f)}" stroke="${INK}" stroke-width="${SW}" ${e}/>`;
  const dot = (x, y, a, b, f) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${F(f)}"/>`;
  const box = (x, y, w, h, f, o = 1) => `<rect x="${x}" y="${y}" width="${Math.max(0, w)}" height="${Math.max(0, h)}" fill="${F(f)}" opacity="${o}"/>`;
  const L = (d, w = SW, c = INK) => `<path d="${d}" fill="none" stroke="${F(c)}" stroke-width="${w}" ${ln}/>`;
  const dash = (d, c = INK) => `<path d="${d}" fill="none" stroke="${F(c)}" stroke-width="2" stroke-dasharray="6 6" ${ln}/>`;
  const G = (x, y, s, b, rot = 0) => `<g transform="translate(${x} ${y})${rot ? ` rotate(${rot})` : ''} scale(${s})">${b}</g>`;
  const clamp = v => Math.max(0, Math.min(1, v)), mix = (a, b, t) => a + (b - a) * t;
  const cv = document.createElement('canvas').getContext('2d');
  const wid = (s, z, w = 600) => { cv.font = `${w} ${z}px ${FONT}`; return cv.measureText(s).width; };
  const TX = (x, y, s, z = 15, o = {}) => { top.push(`<text x="${x}" y="${y}" font-size="${z}" font-family='${FONT}' font-weight="600" text-anchor="${o.a || 'middle'}" fill="${F(o.c || INK)}">${s}</text>`); return ''; };
  const tag = (x, y, s, c) => { const w = wid(s, 14) + 10; return `<rect x="${x - w / 2}" y="${y - 15}" width="${w}" height="21" rx="2" fill="#fff" stroke="${F(c || INK)}" stroke-width="1.6"/>` + TX(x, y, s, 14, { c }); };
  const hit = (x, y, w, h, k) => { top.push(`<rect data-hit="${k}" x="${x}" y="${y}" width="${w}" height="${h}" fill="transparent"/>`); return ''; };
  /* caption strip (top left) and speech bubble (centre x, top y, tail tip) */
  function cap(lines, y = 8) {
    const w = Math.max(...lines.map(l => wid(l, 15))) + 22;
    return `<rect x="8" y="${y}" width="${w}" height="${lines.length * 19 + 11}" fill="#FFF3A6"/>` + lines.map((l, i) => TX(19, y + 20 + i * 19, l, 15, { a: 'start' })).join('');
  }
  function say(cx, y, lines, tx, ty) {
    const w = Math.max(...lines.map(l => wid(l, 15))) + 26, h = lines.length * 19 + 15, r = Math.min(18, h / 2), b = y + h;
    const x = Math.max(6, Math.min(394 - w, cx - w / 2)), m = Math.max(x + r + 9, Math.min(x + w - r - 9, tx));
    return P(`M${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${b - r}Q${x + w} ${b} ${x + w - r} ${b}H${m + 8}L${tx} ${ty}L${m - 8} ${b}H${x + r}Q${x} ${b} ${x} ${b - r}V${y + r}Q${x} ${y} ${x + r} ${y}Z`, '#fff') +
      lines.map((l, i) => TX(x + w / 2, y + 22 + i * 19, l)).join('');
  }
  const later = (o, at, f) => o.b > at ? f() : '';
  function sfx(s, x, y, z = 42, rot = -10) {
    const w = wid(s, z, 900);
    return `<g transform="translate(${x} ${y}) rotate(${rot})">${L(`M${-w / 2} 10q${w / 4} 7 ${w / 2} 0t${w / 2} 0`, 3, '#F0A030')}<text text-anchor="middle" font-size="${z}" font-weight="900" paint-order="stroke" stroke-linejoin="round" font-family='${FONT}' fill="${PAPER}" stroke="#D92D20" stroke-width="4">${s}</text></g>`;
  }
  /* backgrounds: room, lab, out (outdoors), action */
  function bg(kind, o = {}) {
    let s = `<rect width="400" height="300" fill="url(#cm-paper)"/>`;
    if (kind === 'room') {
      const x = o.win === undefined ? 272 : o.win;
      if (x !== null) s += L(`M${x} 64h92v74h-92zM${x + 46} 64v74M${x} 101h92`, 1.6, '#93A3B8');
      if (o.rain) for (let i = 0; i < 14; i++) { const q = ((o.t || 0) * .9 + i * .37) % 1; s += L(`M${x + 8 + (i * 29) % 78} ${68 + q * 56}l-3 10`, 2.2, '#6DB7DD'); }
      s += R(-6, 236, 412, 80, 'counter');
    }
    if (kind === 'lab') s += R(-6, 266, 412, 50, 'counter');
    if (kind === 'out') s += R(-6, 236, 412, 80, 'leaf') + (o.sun === false ? '' : sun(o.sx || 350, o.sy || 46, 1));
    if (kind === 'action') { const cx = o.x || 120, cy = o.y || 170; for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283, r = i % 2 ? 150 : 172; s += L(`M${cx + Math.cos(a) * r} ${cy + Math.sin(a) * r}L${cx + Math.cos(a) * (r + 34)} ${cy + Math.sin(a) * (r + 34)}`, 2.4, '#F0A030'); } }
    return s;
  }
  function sun(x, y, s) { let r = ''; for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; r += L(`M${Math.cos(a) * 27} ${Math.sin(a) * 27}L${Math.cos(a) * 37} ${Math.sin(a) * 37}`, 3, '#F5B82E'); } return G(x, y, s, r + E(0, 0, 20, 20, 'sun')); }

  /* characters: x,y is the centre of the head */
  function kai(x, y, m = 'happy', o = {}) {
    let s = L('M0 32V110M0 48L-22 84', 3);
    if (o.sweater) s = L('M0 100V126', 3) + P('M-14 31H14L34 48L44 88L28 94L20 70V106H-20V70L-28 94L-44 88L-34 48Z', 'purple') + L('M-20 98H20', 2);
    if (o.shiver) s += L('M-46-10q-6 8 0 16t0 16M46-10q6 8 0 16t0 16', 2.4, '#6DB7DD');
    s += E(0, 0, 32, 32, 'skin');
    s += o.dad ? L('M-30-12Q-26-34 0-33Q26-34 30-12M-20-28l6 7M-6-32l4 8M10-32l2 8', 3.6) + E(-11, 2, 9, 9, 'none') + E(11, 2, 9, 9, 'none') + L('M-2 2h4', 2)
      : L('M-28-16C-26-34-18-24-16-40C-10-26-6-34 0-44C2-28 10-34 16-40C16-24 24-32 29-15', 3.4);
    const big = m === 'wow' ? 5 : 3.6;
    s += m === 'ouch' ? L('M-18-3l9 5l-9 5M18-3l-9 5l9 5') : dot(-11, 2, 3, big, INK) + dot(11, 2, 3, big, INK);
    s += { happy: P('M-9 16Q0 28 9 16Z', '#B4232A'), ouch: P('M-10 23Q-10 12 0 12T10 23Z', '#B4232A'), wow: P('M-5 19a5 6 0 1 0 10 0a5 6 0 1 0-10 0', '#B4232A'), think: L('M-7 21Q0 16 8 19'), sad: L('M-9 23Q0 14 9 23') }[m];
    return G(x, y, o.s || 1, s);
  }
  function tess(x, y, m = 'talk', s = 1) {
    return G(x, y, s, L('M0-24V-38') + E(0, -43, 6, 6, 'heat') + R(-22, 26, 44, 60, 'robot', 9) + L('M-22 42L-36 58M22 42L36 58', 5) + R(-33, -25, 66, 52, 'robot', 14) + R(-25, -17, 50, 34, 'screen', 9) +
      (m === 'happy' ? L('M-15-1q5-7 10 0M5-1q5-7 10 0', 3.2) : dot(-10, -2, 3.6, 5, INK) + dot(10, -2, 3.6, 5, INK)) + L('M-6 8q6 5 12 0', 2.6) + R(-7, 44, 14, 24, '#fff', 5) + box(-2, 51, 4, 14, 'heat'));
  }
  /* an arm from the body line to a hand */
  const arm = (x, y, hx, hy, bend = 26) => L(`M${x} ${y}Q${(x + hx) / 2} ${(y + hy) / 2 + bend} ${hx} ${hy}`, 3) + E(hx, hy, 7, 7, 'skin');
  const hand = (x, y, f = 'skin') => P(`M${x - 24} ${y - 62}V${y - 22}Q${x - 28} ${y - 8} ${x - 18} ${y - 5}L${x - 12} ${y + 3}Q${x - 7} ${y + 8} ${x - 2} ${y + 3}Q${x + 3} ${y + 9} ${x + 8} ${y + 3}Q${x + 14} ${y + 7} ${x + 18} ${y}L${x + 24} ${y - 20}V${y - 62}`, f) + L(`M${x - 2} ${y + 2}V${y - 12}M${x + 8} ${y + 2}V${y - 12}`, 1.8);

  /* arrows: dir 0 up, 90 right, 180 down, 270 left. red = heat */
  const arrow = (x, y, dir = 0, s = 1, c = 'heat') => `<g transform="translate(${x} ${y}) rotate(${dir}) scale(${s})"><path d="M0-13L10 0H4V12H-4V0H-10Z" fill="${F(c)}" stroke="#fff" stroke-width="1.6"/></g>`;
  function waves(x, y, t, c = '#93A3B8', n = 3) { let s = ''; for (let i = 0; i < n; i++) { const q = (t * .35 + i / n) % 1, yy = y - q * 38; s += `<path d="M${x - 12 * (n - 1) + i * 24} ${yy}q-7-8 0-15t0-15" fill="none" stroke="${F(c)}" stroke-width="5" stroke-linecap="round" opacity="${(Math.sin(q * 3.14) * .95).toFixed(2)}"/>`; } return s; }
  const flame = (x, y, s = 1) => G(x, y, s, P('M0 0C-17-5-11-20-4-26C-3-19 1-19 2-34C12-24 17-6 0 0Z', 'flame'));
  /* a thermometer with its bulb at x,y; f = how full, 0..1 */
  const thermo = (x, y, h, f, w = 12) => R(x - w / 2, y - h, w, h, '#fff', w / 2) + box(x - w / 4.8, y - 6 - (h - 14) * clamp(f), w / 2.4, (h - 14) * clamp(f) + 6, 'heat') + E(x, y, w * .75, w * .75, 'heat');
  const tick = (x, y, ok) => TX(x, y, ok ? '✓' : '✗', 26, { c: ok ? '#15803D' : 'heat' });
  const kit = { INK, F, P, R, E, dot, box, L, dash, G, TX, tag, hit, cap, say, later, sfx, bg, sun, kai, tess, arm, hand, arrow, waves, flame, thermo, tick, mix, clamp };

  function svg(draw, o, alt, vb = '0 0 400 300') {
    top = []; const s = draw(o);
    return `<svg viewBox="${vb}" role="img" aria-label="${Z.esc(alt)}"><g filter="url(#cm-w${o.live ? Math.floor(o.t * 5) % 2 : 0})">${s}</g>${top.join('')}</svg>`;
  }

  /* ---------- the page: cover, player, questions, sprint ---------- */
  function run(C) {
    const still = Z.reduced, EPS = C.episodes, N = EPS.length, $ = s => document.querySelector(s);
    const key = 'psle-sci:' + C.key, seen = Object.assign({}, Z.read(key, {}));
    const mark = k => { if (!seen[k]) { seen[k] = 1; Z.write(key, seen); } };
    const qOf = id => (Z.data.questions || []).find(q => q.id === C.page + '.' + id);
    const root = $('#comic'); root.classList.add('cm');
    root.innerHTML = `<section id="cm-cover"></section><section id="cm-ep" hidden><div class="cm-narrow"><div class="cm-top"><button type="button" class="btn" data-go="cover">← All episodes</button><h2 id="cm-title"></h2></div>
<div class="cm-frame" id="cm-frame"></div><div class="cm-dots" id="cm-dots"></div>
<div class="cm-panel"><p class="cm-do" id="cm-do" aria-live="polite"></p><div id="cm-act"></div><div class="cm-nav"><button type="button" id="cm-bk">◀ Back</button><button type="button" id="cm-pp" class="go">Play</button><button type="button" id="cm-nx">Skip ▶</button></div></div>
<div class="cm-check" id="cm-check" hidden></div></div></section><section id="cm-sprint" hidden></section>`;

    /* one episode at a time */
    let e = 0, i = 0, c = 0, on = false, raf = 0, ar = 0, last = 0, shook = false, did = [], mem = {}, st = null, onHit = null;
    const fr = $('#cm-frame'), pn = () => EPS[e].panels[i], D = () => 2.6 + pn().w * .42;
    const put = o => { fr.innerHTML = svg(pn().d, Object.assign({ a: 1, b: 2, t: .6, s: st || {}, mem }, o), pn().alt); };
    const cls = n => { fr.classList.remove('cm-in', 'cm-shake'); void fr.offsetWidth; fr.classList.add(n); };
    const atStop = () => !!pn().stop && c >= D(), end = () => i === EPS[e].panels.length - 1;
    function bars() { [...$('#cm-dots').children].forEach((b, k) => { b.querySelector('b').style.width = (k < i ? 100 : k > i ? 0 : Math.min(1, c / D()) * 100) + '%'; }); }
    function paint() {
      const p = c / D();
      if (!atStop()) put(p >= 1 && !on ? {} : { a: clamp((p - .2) / .45), b: p * 1.5, t: c, live: on });
      if (pn().shake && !shook && on && p > .2 + .45 * pn().shake) { shook = true; cls('cm-shake'); }
      bars();
    }
    function nav() {
      const s = atStop(), pp = $('#cm-pp');
      $('#cm-bk').disabled = !i; $('#cm-nx').hidden = end();
      pp.disabled = s && !did[i];
      pp.textContent = s ? (did[i] ? 'Go on ▶' : 'Do this first') : end() && c >= D() ? 'Watch again' : on ? 'Pause' : still && c >= D() ? 'Next ▶' : '▶ Play';
      if (!s) $('#cm-do').textContent = on ? 'Watch the story. Tap Pause if you need more time.' : end() && c >= D() ? 'The story is done. Do the questions below.' : still && c >= D() ? 'Read the panel. Then tap Next.' : 'Tap Play to start the story.';
    }
    const halt = () => { on = false; cancelAnimationFrame(raf); };
    function finish() { mark('e' + (e + 1)); $('#cm-check').hidden = false; }
    function tick(n) {
      if (!on) return;
      if (n - last > 45) {
        c += Math.min(.12, (n - last) / 1000); last = n;
        if (c >= D()) { c = D(); if (pn().stop) { halt(); bars(); openStop(); return; } if (end()) { halt(); paint(); nav(); finish(); return; } show(i + 1); play(); return; }
        paint();
      }
      raf = requestAnimationFrame(tick);
    }
    function play() {
      if (still) { c = D(); if (pn().stop) openStop(); else { put({}); bars(); nav(); if (end()) finish(); } return; }
      halt(); on = true; last = performance.now(); nav(); raf = requestAnimationFrame(tick);
    }
    function show(k) { halt(); cancelAnimationFrame(ar); i = k; c = 0; shook = false; st = mem['s' + i] || null; onHit = null; $('#cm-act').innerHTML = ''; cls('cm-in'); paint(); nav(); }
    $('#cm-pp').onclick = () => { if (on) { halt(); paint(); nav(); } else if (atStop()) { show(i + 1); play(); } else if (c >= D()) { show(end() ? 0 : i + 1); play(); } else play(); };
    $('#cm-bk').onclick = () => { show(i - 1); play(); }; $('#cm-nx').onclick = () => { show(i + 1); play(); };
    $('#cm-dots').onclick = ev => { const b = ev.target.closest('button'); if (b) { show([...$('#cm-dots').children].indexOf(b)); play(); } };
    const tapped = ev => { const b = ev.target.closest('[data-hit]'); if (b && atStop() && !b.disabled && onHit) onHit(b.dataset.hit); };
    fr.onclick = tapped; $('#cm-act').onclick = tapped;

    /* the student's turns */
    function anim(ms, step, done) {
      cancelAnimationFrame(ar); if (still || !ms) { step(1, .6, false); done(); return; }
      let s = null, l = 0; const f = n => { if (s === null) s = n; const p = Math.min(1, (n - s) / ms); if (n - l > 45 || p === 1) { l = n; step(p, (n - s) / 1000, p < 1); } if (p < 1) ar = requestAnimationFrame(f); else done(); }; ar = requestAnimationFrame(f);
    }
    const done = () => { did[i] = true; nav(); };
    const btns = a => `<div class="cm-ctl">${a.map(([k, t]) => `<button type="button" data-hit="${k}">${t}</button>`).join('')}</div><div id="cm-out" aria-live="polite"></div>`;
    const out = (h, ok) => { $('#cm-out').innerHTML = h ? `<p class="cm-say${ok ? ' ok' : ''}">${h}</p>` : ''; };
    const press = k => $('#cm-act').querySelectorAll('[data-hit]').forEach(b => b.setAttribute('aria-pressed', b.dataset.hit === k));
    const TURN = {
      guess(q) {
        $('#cm-act').innerHTML = btns(q.opts); put({});
        const f = () => { if (st.pick) { press(st.pick); out(q.reply || 'Good. Now find out.'); } }; f();
        onHit = k => { st.pick = k; mem[q.id || 'guess'] = k; put({}); f(); done(); };
      },
      tap(q) {
        st.on = st.on || {}; $('#cm-act').innerHTML = btns(q.items);
        const need = q.need || q.items.map(x => x[0]), ok = k => !(q.req && q.req[k]) || q.req[k].every(r => st.on[r]);
        const full = () => need.every(k => st.on[k]);
        const lock = () => $('#cm-act').querySelectorAll('[data-hit]').forEach(b => { b.disabled = !ok(b.dataset.hit); b.setAttribute('aria-pressed', !!st.on[b.dataset.hit]); });
        const text = () => { const v = r => typeof r === 'function' ? r(mem, st) : r; let h = st.last ? v(q.reply[st.last]) || '' : ''; if (full() && q.end) h = (h ? h + '<br>' : '') + v(q.end); out(h, full() && !!q.end); };
        put({}); lock(); if (st.last) text();
        onHit = k => { if (!ok(k)) return; if (st.last !== k) st.prev = st.last; st.last = k; st.on[k] = 1; st.p = 0; lock(); if (q.now) text(); else out('');
          anim(q.ms, (p, t, live) => { st.p = p; put({ t, live }); }, () => { text(); if (full()) done(); }); };
      },
      slide(q) {
        $('#cm-act').innerHTML = `<input type="range" id="cm-sl" min="0" max="100" value="${st.at || 0}" aria-label="${q.label}"><div id="cm-out" aria-live="polite"></div>`;
        const el = $('#cm-sl'); let was = +el.value;
        const f = () => { const v = +el.value; st.at = v; if (q.rub) { st.v = Math.min(1, (st.v || 0) + Math.abs(v - was) / 400); was = v; } else st.v = v / 100; put({ t: st.v * 4 }); out(q.say(st.v), st.v >= q.need); if (st.v >= q.need && !did[i]) done(); };
        el.oninput = f; f();
      },
      rounds(q) {
        st.n = st.n || 0; st.res = st.res || [];
        const draw = () => { const r = q.rounds[Math.min(st.n, q.rounds.length - 1)]; $('#cm-do').textContent = r.q || q.ask; $('#cm-act').innerHTML = btns(r.opts.map((t, k) => [k, t])); put({});
          if (st.res[st.n] !== undefined) after(); };
        const after = () => { const r = q.rounds[st.n], good = st.res[st.n] === r.ans, more = st.n < q.rounds.length - 1; press(String(st.res[st.n]));
          $('#cm-act').querySelectorAll('[data-hit]').forEach(b => { b.disabled = true; });
          $('#cm-out').innerHTML = `<p class="cm-say${good ? ' ok' : ''}">${good ? '✓ Yes. ' : `✗ Not quite. The answer is <b>${r.opts[r.ans]}</b>. `}${r.why}</p>` + (more ? '<div class="cm-ctl"><button type="button" class="cm-go" data-hit="more">Next one ▶</button></div>' : ''); put({}); if (!more) done(); };
        onHit = k => { if (k === 'more') { st.n++; draw(); return; } if (st.res[st.n] !== undefined) return; st.res[st.n] = +k; after(); };
        draw();
      }
    };
    function openStop() { const q = pn().stop; st = mem['s' + i] || (mem['s' + i] = {}); $('#cm-do').textContent = q.ask; TURN[q.type](q); nav(); }

    function openEp(k) {
      halt(); e = k; mem = {}; did = EPS[e].panels.map(p => !p.stop); const E1 = EPS[e];
      $('#cm-title').textContent = `Episode ${e + 1}: ${E1.title}`;
      $('#cm-dots').innerHTML = E1.panels.map((p, n) => `<button type="button" class="${p.stop ? 'st' : ''}" aria-label="Panel ${n + 1}${p.stop ? ', your turn' : ''}"><i><b></b></i></button>`).join('');
      const ck = $('#cm-check'); ck.hidden = !seen['e' + (e + 1)];
      ck.innerHTML = `<div class="key"><b>Key idea.</b> ${E1.key}</div><h2>Check what you know</h2><div id="cm-qs"></div><div class="actions"><button type="button" class="btn" id="cm-see">Look at the panel for this question</button><button type="button" class="btn primary" data-go="${e < N - 1 ? 'e' + (e + 2) : 'sprint'}">${e < N - 1 ? `Episode ${e + 2}: ${EPS[e + 1].title}` : C.sprint.title} →</button></div>`;
      Z.Q.set($('#cm-qs'), E1.qs.map(qOf).filter(Boolean), { brief: true });
      $('#cm-see').onclick = () => { const cur = ck.querySelector('.qpill.cur'), n = cur ? +cur.dataset.go : 0; show(E1.see[n]); play(); fr.scrollIntoView({ block: 'start', behavior: still ? 'auto' : 'smooth' }); };
      show(0);
    }

    /* cover */
    function paintCover() {
      const first = {}; Z.attempts().forEach(r => { if (r.page === C.page && r.mode === 'page' && !first[r.q]) first[r.q] = r; });
      $('#cm-cover').innerHTML = `<p class="cm-do">${C.cover}</p><div class="cm-cover" style="margin-top:12px">${EPS.map((x, k) => {
        const n = x.qs.filter(q => first[C.page + '.' + q]).length, ok = x.qs.filter(q => (first[C.page + '.' + q] || {}).ok).length;
        const s = n === x.qs.length ? `<small class="cm-done">✓ Done · ${ok} of ${n} right first time</small>` : seen['e' + (k + 1)] ? `<small>Story done · ${n} of ${x.qs.length} questions</small>` : `<small>${x.time}</small>`;
        return `<button type="button" class="cm-card" data-go="e${k + 1}">${svg(x.panels[x.thumb].d, { a: 1, b: 0, t: .6, s: {}, mem: {} }, x.panels[x.thumb].alt)}<span><b>${k + 1}. ${x.title}</b>${s}</span></button>`; }).join('')}</div>
<button type="button" class="cm-card cm-sprintcard" style="flex-direction:row" data-go="sprint"><b>${C.sprint.title}</b><small>${C.sprint.lead}</small></button>`;
    }

    /* sprint */
    const SP = C.sprint, LEN = 45; let deck = 0, sp = null, timer = 0; const best = SP.decks.map(() => 0);
    function stopSprint() { clearInterval(timer); if (sp && sp.live) sp = null; }
    function paintSprint(fl) {
      const K = SP.decks[deck], live = sp && sp.live; let hud = '', stage, ans = '', kind = '';
      if (sp) hud = `<div class="cm-hud"><span>Score ${sp.score}</span><span aria-label="${sp.lives} lives left">${'♥'.repeat(sp.lives)}${'♡'.repeat(3 - sp.lives)}</span><span id="cm-sec">${Math.ceil(Math.max(0, sp.time))} s</span></div><div class="cm-bar"><i style="width:${Math.max(0, sp.time) / LEN * 100}%"></i></div>`;
      if (!sp) stage = `<p class="big">Ready?</p><p>Sort each card into the right group. You have ${LEN} seconds and 3 lives.</p>${best[deck] ? `<p>Best so far: ${best[deck]}</p>` : ''}<button type="button" class="btn primary" data-sp="start">Start ▶</button>`;
      else if (!live) { best[deck] = Math.max(best[deck], sp.score); const m = [...new Set(sp.miss)];
        stage = `<p class="big">${sp.lives ? 'Time!' : 'Out of lives'}</p><p>Score ${sp.score} · ${sp.right} right · best ${best[deck]}</p>${m.length ? `<p><b>Remember these:</b></p><ul>${m.map(x => `<li>${x}</li>`).join('')}</ul>` : '<p>✓ No mistakes.</p>'}<button type="button" class="btn primary" data-sp="start">Play again ▶</button>`; }
      else { const q = sp.q[sp.n % sp.q.length]; kind = fl ? fl[0] : ''; stage = svg(() => G(70, 58, 1, SP.art(q[3])), { t: .6 }, q[0], '0 0 140 112') + `<p class="big">${q[0]}</p><p>${q[1]}</p>${fl ? `<p><b>${fl[1]}</b></p>` : ''}`;
        ans = `<div class="cm-ans">${K.groups.map((g, k) => `<button type="button" data-ans="${k}"${sp.lock ? ' disabled' : ''}>${g}</button>`).join('')}</div>`; }
      $('#cm-sprint').innerHTML = `<div class="cm-narrow"><div class="cm-top"><button type="button" class="btn" data-go="cover">← All episodes</button><h2>${SP.title}</h2></div><p class="cm-do">${live ? 'Tap the right group.' : 'Pick a level. Then tap Start.'}</p>
<div class="cm-ctl">${SP.decks.map((x, k) => `<button type="button" data-deck="${k}" aria-pressed="${k === deck}"${live ? ' disabled' : ''}>${x.name}</button>`).join('')}</div>${hud}<div class="cm-sp ${kind}" style="margin-top:10px" aria-live="polite">${stage}</div>${ans}</div>`;
    }
    function start() {
      clearInterval(timer); sp = { q: Z.shuffle(SP.decks[deck].cards), n: 0, score: 0, right: 0, lives: 3, time: LEN, live: true, lock: false, miss: [] }; paintSprint();
      timer = setInterval(() => { sp.time -= .25; if (sp.time <= 0) { sp.live = false; clearInterval(timer); mark('sprint'); paintSprint(); return; } const b = $('.cm-bar i'), s = $('#cm-sec'); if (b) b.style.width = sp.time / LEN * 100 + '%'; if (s) s.textContent = Math.ceil(sp.time) + ' s'; }, 250);
    }
    function answer(k) {
      if (!sp || !sp.live || sp.lock) return; const K = SP.decks[deck], q = sp.q[sp.n % sp.q.length], ok = k === q[2], mine = sp; sp.lock = true;
      if (ok) { sp.right++; sp.score += 10; } else { sp.lives--; sp.miss.push(`${q[0]}: ${K.groups[q[2]].toLowerCase()}. ${q[4] || K.why[q[2]]}`); }
      paintSprint([ok ? 'ok' : 'no', (ok ? '✓ ' : '✗ ') + K.groups[q[2]] + (ok ? '' : '. ' + (q[4] || K.why[q[2]]))]);
      setTimeout(() => { if (sp !== mine) return; sp.lock = false; sp.n++; if (!sp.lives) { sp.live = false; clearInterval(timer); mark('sprint'); } if (sp.live || !sp.lives) paintSprint(); }, ok ? 450 : 1900);
    }
    $('#cm-sprint').onclick = ev => { const b = ev.target.closest('button'); if (!b) return; if (b.dataset.deck) { deck = +b.dataset.deck; sp = null; paintSprint(); } else if (b.dataset.sp) start(); else if (b.dataset.ans) answer(+b.dataset.ans); };

    /* views follow the address: #e1 … #e6, #sprint, anything else is the cover */
    function view() {
      const h = location.hash.slice(1), m = /^e(\d+)$/.exec(h), k = m ? +m[1] - 1 : -1, ep = k >= 0 && k < N;
      halt(); cancelAnimationFrame(ar); stopSprint();
      $('#cm-cover').hidden = ep || h === 'sprint'; $('#cm-ep').hidden = !ep; $('#cm-sprint').hidden = h !== 'sprint';
      if (ep) openEp(k); else if (h === 'sprint') paintSprint(); else paintCover();
    }
    root.addEventListener('click', ev => { const b = ev.target.closest('[data-go]'); if (!b || b.classList.contains('qpill')) return; const to = b.dataset.go; try { history.pushState(null, '', '#' + to); } catch (x) { location.hash = to; } view(); root.scrollIntoView({ block: 'start' }); });
    addEventListener('hashchange', view); addEventListener('popstate', view);
    view();
  }
  Z.Comic = { kit, run };
})();

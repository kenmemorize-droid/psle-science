/* P4 Heat comic: one day with Kai and Tess in six episodes, then a sprint.
   The player, characters and drawing kit are in src/engine/widgets/comic.js. */
(function () {
  'use strict';
  const { INK, F, P, R, E, dot, box, L, dash, G, TX, tag, hit, cap, say, later, sfx, bg, sun, kai, tess, arm, hand, arrow, waves, flame, thermo, tick, mix, clamp } = PSLE.Comic.kit;
  const DEG = n => Math.round(n) + ' °C';

  /* ---------- props ---------- */
  const spoon = (x, y, len, role, rot = 0, hot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot})">${R(-6, 0, 12, len, role, 5)}${E(0, len + 13, 13, 18, role)}${hot > 0 ? box(-4, len * (1 - hot), 8, len * hot, 'heat', .85) : ''}</g>`;
  const pot = (x, y, inside = '', handle = 'pot') => R(x - 88, y - 55, 28, 13, handle, 5) + R(x + 60, y - 55, 28, 13, handle, 5) + E(x, y - 66, 64, 15, 'pot') + E(x, y - 64, 53, 10, 'soup') + inside +
    P(`M${x - 64} ${y - 66}C${x - 64} ${y - 46} ${x + 64} ${y - 46} ${x + 64} ${y - 66}V${y - 14}Q${x + 62} ${y} ${x + 44} ${y}H${x - 44}Q${x - 62} ${y} ${x - 64} ${y - 14}Z`, 'pot');
  const cube = (x, y, s = 1, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${R(-11, -11, 22, 22, 'ice', 4)}${L('M-5-5h6', 2, '#fff')}</g>`;
  /* an open container cut in half: liquid of colour f up to level lv (0..1) */
  const vessel = (x, y, w, h, lv, f = 'water', r = 12) => box(x - w / 2 + 2, y - h * lv, w - 4, h * lv - 2, f) + (lv ? L(`M${x - w / 2 + 2} ${y - h * lv}H${x + w / 2 - 2}`, 2) : '') + L(`M${x - w / 2 - 4} ${y - h - 4}Q${x - w / 2} ${y - h - 4} ${x - w / 2} ${y - h + 4}V${y - r}Q${x - w / 2} ${y} ${x - w / 2 + r} ${y}H${x + w / 2 - r}Q${x + w / 2} ${y} ${x + w / 2} ${y - r}V${y - h + 4}Q${x + w / 2} ${y - h - 4} ${x + w / 2 + 4} ${y - h - 4}`);
  const pail = (x, y, s = 1) => G(x, y, s, P('M-52-80H52L40 0H-40Z', 'cup') + E(0, -80, 52, 11, 'water') + L('M-52-80Q0-150 52-80', 2.4));
  const mug = (x, y, s = 1, f = 'pink') => G(x, y, s, L('M20-34q18 2 14 16t-16 10', 4) + P('M-22-44H22L18 0H-18Z', f) + E(0, -44, 22, 6, 'water'));
  const glass = (x, y, o = {}) => { const s = o.s || 1; return G(x, y, s, P('M-27-78H27L21 0H-21Z', '#fff') + `<path d="M-25-62H25L20.5-2H-20.5Z" fill="${F('lime')}"/>` + (o.ice ? cube(-8, -56, .8, 12) + cube(9, -50, .75, -14) : '') + L('M-27-78H27L21 0H-21Z') + L('M8-66L18-100', 4, '#D9503A')); };
  const jar = (x, y, o = {}) => { const s = o.s || 1, up = o.up || 0; return G(x, y, s, R(-34, -76, 68, 76, '#fff', 12) + E(-12, -14, 13, 9, 'brown') + E(12, -14, 13, 9, 'brown') + E(0, -28, 13, 9, 'brown') + G(0, -78 - up, 1, R(-31 - (o.big || 0), -16, 62 + 2 * (o.big || 0), 18, 'metal', 3), up / 3)); };
  const bowl = (x, y, f, s = 1) => G(x, y, s, E(0, -34, 40, 9, f) + P('M-40-34C-38-8-20 0 0 0S38-8 40-34C30-24-30-24-40-34Z', 'pink'));
  const cone = (x, y, s = 1, melt = 0) => G(x, y, s, P('M-15 0H15L0 46Z', 'wood') + P(`M-20 2C-26-34 26-34 20 2${melt ? `C18 ${2 + 30 * melt} 10 ${2 + 24 * melt} 10 4C8 ${4 + 40 * melt} -2 ${4 + 34 * melt} -2 4C-6 ${4 + 22 * melt} -16 ${4 + 28 * melt} -20 2` : ''}Z`, 'pink'));
  const balloon = (x, y, r) => P(`M${x - 5} ${y}h10l-5-9z`, 'pink') + E(x, y - 7 - r * 1.1, r, r * 1.1, 'pink');
  const tap = (x, y, c) => R(x - 5, y - 26, 10, 14, c, 2) + P(`M${x - 24} ${y - 12}H${x + 4}Q${x + 12} ${y - 12} ${x + 12} ${y - 2}V${y + 8}H${x}V${y + 2}H${x - 24}Z`, 'metal') + L(`M${x + 3} ${y + 14}V${y + 44}M${x + 9} ${y + 14}V${y + 44}`, 2.6, c);
  const graph = (x, y, w, h, xl) => L(`M${x} ${y - h}V${y}H${x + w}`, 2.6) + TX(x + w / 2, y + 17, xl || 'time', 13) + TX(x - 2, y - h - 7, '°C', 13);
  const line = (pts, c, w = 3.4) => L('M' + pts.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L'), w, c);
  const at = (pts, t, k) => { for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) { const a = pts[i - 1], b = pts[i]; return mix(a[k], b[k], (t - a[0]) / (b[0] - a[0])); } return pts[pts.length - 1][k]; };
  /* thermometer with a scale, drawn large: lo to hi, one small mark = minor */
  function scale(x, y0, y1, lo, hi, minor, val) {
    const Y = v => mix(y1, y0, (v - lo) / (hi - lo)); let s = R(x - 10, y0 - 16, 20, y1 - y0 + 34, '#fff', 10) + box(x - 4, Y(val), 8, y1 + 26 - Y(val), 'heat') + E(x, y1 + 28, 15, 15, 'heat');
    for (let v = lo; v <= hi; v += minor) { const big = v % 10 === 0; s += L(`M${x + 12} ${Y(v)}h${big ? 18 : 10}`, big ? 2.4 : 1.6); if (big) TX(x + 48, Y(v) + 5, v, 15); }
    return s + TX(x + 48, y0 - 14, '°C', 14);
  }

  /* small pictures, about 80 x 70 around 0,0: used in the heat hunt and the sprint */
  const waveUp = L('M-14-30q-5-6 0-11M0-30q-5-6 0-11M14-30q-5-6 0-11', 3, 'heat');
  const ART = {
    sun: () => sun(0, 0, 1.1),
    candle: () => R(-10, -6, 20, 38, 'wax', 3) + L('M0-6v-6') + flame(0, -10, .8),
    stove: () => R(-34, 4, 68, 28, 'metal', 4) + E(-18, 18, 5, 5, '#fff') + E(18, 18, 5, 5, '#fff') + L('M-22 2H22', 4) + flame(-13, 0, .6) + flame(1, 0, .75) + flame(15, 0, .6),
    toaster: () => R(-17, -26, 34, 24, 'wood', 6) + R(-32, -8, 64, 38, 'metal', 9) + E(20, 12, 4, 4, 'heat') + waveUp,
    toasterOff: () => R(-32, -8, 64, 38, 'metal', 9) + E(20, 12, 4, 4, '#fff') + L('M-20-8H12', 5),
    kettle: () => L('M-14-18C-14-38 18-38 18-18', 4) + P('M24 2L40-12L36-18L20-8Z', 'cup') + P('M-24 30C-28-6-18-20 2-20S30-6 26 30Z', 'cup') + E(-2, 20, 4, 4, '#fff'),
    iron: () => L('M-14-10C-10-26 22-26 26-8', 6) + P('M-38 22C-34-2-14-10 8-10H30L36 22Z', 'robot') + E(16, 6, 4, 4, 'heat') + L('M-24 29v8M-4 29v8M16 29v8', 3, 'heat'),
    hands: () => G(-8, -6, 1, P('M-32-10H4Q22-10 22 0T4 10H-32Z', 'skin')) + G(8, 12, 1, P('M32-10H-4Q-22-10-22 0T-4 10H32Z', 'skin')) + L('M-30-26q8-6 16 0M14 32q8 6 16 0', 2.4, 'heat'),
    ice: () => cube(-14, 12, 1.2, 6) + cube(16, 14, 1.15, -10) + cube(2, -14, 1.15, 14),
    spoon: () => G(-38, 4, .72, '<g transform="rotate(-90)">' + R(-6, 0, 12, 74, 'metal', 5) + E(0, 87, 13, 18, 'metal') + '</g>'),
    sweater: () => P('M-16-28H16L38-12L34 16L20 12V32H-20V12L-34 16L-38-12Z', 'purple') + L('M-8-28Q0-18 8-28', 2),
    scarf: () => P('M-34-14Q-10-28 14-12T36-10V8Q18 12 6 2T-34 6Z', 'purple') + P('M-30 2H-10V34H-30Z', 'purple') + L('M-27 34v6M-20 34v6M-13 34v6', 2),
    cup: () => mug(-4, 24, 1),
    pot: () => R(-44, -10, 16, 8, 'metal', 3) + R(28, -10, 16, 8, 'metal', 3) + P('M-30-16H30V20Q30 28 22 28H-22Q-30 28-30 20Z', 'metal') + R(-33, -22, 66, 8, 'metal', 3) + E(0, -26, 5, 4, 'metal'),
    wire: () => ['M-38 14C-34-30-14-30-10 6S14 40 16 2S36-28 38-4'].map(d => L(d, 9) + L(d, 4.6, '#B9C4D2')).join(''),
    bridge: () => P('M-42-2H42V8H-42Z', 'metal') + L('M-42-2Q-21-34 0-2Q21-34 42-2M-21-2V-18M21-2V-18') + R(-30, 8, 8, 22, 'metal') + R(22, 8, 8, 22, 'metal'),
    chair: () => R(-20, -34, 7, 68, 'wood', 2) + R(-20, 0, 42, 8, 'wood', 2) + R(15, 8, 7, 26, 'wood', 2),
    bottle: () => R(-7, -38, 14, 9, 'heat', 2) + P('M-7-28H7V-20Q17-14 17-4V30Q17 36 11 36H-11Q-17 36-17 30V-4Q-17-14-7-20Z', 'plastic'),
    boots: () => [-20, 14].map(x => G(x, 0, 1, P('M-12-30H8V12Q24 14 22 28H-12Z', 'rubber'))).join(''),
    airlayer: () => P('M-34-28V22Q-34 32-24 32H24Q34 32 34 22V-28H26V24H-26V-28Z', 'cup') + P('M-18-28V10Q-18 16-12 16H12Q18 16 18 10V-28H12V10H-12V-28Z', 'cup'),
    icecream: () => cone(0, -6, .95, .8),
    chocolate: () => R(-26, -24, 52, 34, 'brown', 4) + L('M-9-24v34M9-24v34M-26-7h52', 1.8) + P('M-26 8C-24 30-14 30-14 14C-10 26 2 38 4 14C10 26 24 28 26 8Z', 'brown'),
    boil: () => R(-30, -14, 60, 36, 'metal', 6) + E(-12, -20, 6, 6, '#fff') + E(8, -24, 8, 8, '#fff') + E(20, -14, 5, 5, '#fff') + flame(-12, 42, .5) + flame(12, 42, .5),
    balloon: () => balloon(0, 26, 24) + arrow(-34, 0, 270, .8) + arrow(34, 0, 90, .8),
    soup: () => bowl(0, 28, 'soup') + L('M-12-14q-5-6 0-11M2-14q-5-6 0-11M16-14q-5-6 0-11', 3, '#93A3B8'),
    freezer: () => R(-28, -34, 56, 68, 'robot', 6) + R(-20, -26, 40, 52, '#fff', 3) + cube(-6, 14, .8) + cube(10, 14, .7, 8) + L('M0-20v18M-8-16l16 10M8-16l-16 10', 2.2, 'cold'),
    bridgeCold: () => ART.bridge() + arrow(-50, 2, 90, .8, 'cold') + arrow(50, 2, 270, .8, 'cold'),
    coldbottle: () => ART.bottle() + L('M30-24v18M22-20l16 10M38-20l-16 10', 2.2, 'cold')
  };
  /* =================================================================
     Episode 1 · Heat hunt
     ================================================================= */
  const HUNT = [['stove', 'stove, lit', 1, 'It is burning. Burning gives out heat.'], ['toaster', 'toaster, on', 1, 'It is switched on, so it gives out heat.'], ['iron', 'iron, on', 1, 'It is switched on, so it gives out heat.'], ['candle', 'candle, lit', 1, 'It is burning. Burning gives out heat.'],
    ['kettle', 'kettle, off', 0, 'It gives out heat only when it is switched on.'], ['ice', 'ice cubes', 0, 'Ice does not give out heat. It takes heat from your hand.'], ['sweater', 'sweater', 0, 'It does not give out heat. You will see how it keeps Kai warm.'], ['spoon', 'metal spoon', 0, 'It is not being heated, so it gives out no heat of its own.']];
  const ep1 = [
    { w: 16, alt: 'It is raining. Kai is shivering. Tess the robot wants to find some heat.', d: o => bg('room', { win: 154, rain: 1, t: o.t }) + kai(76, 178, 'sad', { shiver: 1 }) + tess(334, 178) + cap(['7 a.m. It is raining.']) + later(o, .25, () => say(80, 48, ['Brr! I feel cold.'], 78, 124)) + later(o, .6, () => say(320, 62, ["Let's find", 'some heat!'], 334, 128)) },
    { w: 18, alt: 'Kai and Tess stand at the kitchen door.', d: o => bg('room', { win: null }) + R(146, 78, 104, 158, '#FFF3A6', 4) + G(198, 186, .9, ART.stove()) + kai(70, 184) + tess(330, 178) + cap(['Something that gives out heat is a source of heat.']) + later(o, .5, () => say(318, 58, ['How many can', 'you find?'], 330, 128)) },
    { w: 8, alt: 'Eight things on two kitchen shelves: a lit stove, a toaster that is on, an iron that is on, a lit candle, a kettle that is off, ice cubes, a sweater and a metal spoon.', d: o => {
      let s = bg('lab') + cap(['Which things give out heat?']) + L('M10 146H390', 4) + L('M10 266H390', 3);
      HUNT.forEach(([k, n, ok], j) => { const x = 54 + (j % 4) * 97, y = j < 4 ? 108 : 226; s += G(x, y, .88, ART[k]()) + tag(x, y + (j < 4 ? 59 : 61), n); if ((o.s.on || {})[k]) s += tick(x + 32, y - 22, ok); hit(x - 46, y - 46, 92, 116, k); }); return s; },
      stop: { type: 'tap', ask: 'Tap the things that give out heat. Find all four.', now: 1, items: HUNT.map(h => [h[0], h[1][0].toUpperCase() + h[1].slice(1)]), need: HUNT.filter(h => h[2]).map(h => h[0]), reply: Object.fromEntries(HUNT.map(h => [h[0], (h[2] ? '✓ <b>Source of heat.</b> ' : '✗ <b>Not a source of heat.</b> ') + h[3]])), end: 'You found all four sources of heat!' } },
    { w: 14, alt: 'Kai puts on a sweater and feels warm.', d: o => bg('room', { win: 20 }) + kai(170, 172, 'happy', { sweater: 1, s: 1.1 }) + tess(340, 178) + later(o, .25, () => say(196, 44, ['My sweater makes me warm.', 'So it must give out heat!'], 176, 118)),
      stop: { type: 'guess', id: 'sweater', ask: 'Your guess: is the sweater a source of heat?', opts: [['yes', 'Yes'], ['no', 'No']], reply: 'Good. See what Tess says next.' } },
    { w: 20, alt: 'Small heat arrows leave Kai slowly through the sweater.', d: o => { const m = (o.t * 7) % 12; return bg('room', { win: null }) + kai(104, 164, 'wow', { sweater: 1, s: 1.1 }) + (o.a > .2 ? arrow(50 - m, 226, 270, .9) + arrow(158 + m, 226, 90, .9) : '') + tess(332, 196) + cap(['Your body gives out the heat.']) + later(o, .35, () => say(290, 52, ['No. The sweater does not', 'give out heat. It slows', 'down the heat loss.'], 330, 146)); } },
    { w: 8, alt: 'Two hands being rubbed together.', d: o => { const v = o.s.v || 0, q = Math.sin((o.s.at || 0) / 6) * 26; return bg('lab') + `<g opacity="${v}">${waves(200, 118, v * 5, 'heat', 5)}</g>` + G(180 + q, 150, 1.5, P('M-90-17H24Q46-17 46 0T24 17H-90Z', 'skin') + L('M14-6H36M14 5H36', 1.8)) + G(220 - q, 200, 1.5, P('M90-17H-24Q-46-17-46 0T-24 17H90Z', 'skin') + L('M-14-6H-36M-14 5H-36', 1.8)) + cap(['Rub your hands together.']); },
      stop: { type: 'slide', rub: 1, need: 1, label: 'Rub the hands', ask: 'Slide left and right many times to rub the hands.', say: v => v < .4 ? 'Keep rubbing!' : v < 1 ? 'The hands are getting warm.' : '✓ Rubbing gives out heat. It is a source of heat too.' } },
    { w: 14, alt: 'The rain has stopped. The Sun shines on Kai and on wet clothes on a line.', d: o => bg('out', { sx: 340, sy: 74 }) + L('M150 128Q230 146 300 128', 2) + L('M150 128V236M300 128V236', 3) + G(192, 172, .85, ART.sweater()) + G(256, 170, .7, ART.sweater()) + kai(76, 180) + cap(['The rain stops. The Sun is a source of heat.']) + later(o, .5, () => say(76, 62, ['So warm!'], 76, 126)) },
    { w: 20, alt: 'Tess stands between toast, dry clothes and hot soup.', d: o => bg('room', { win: null }) + G(66, 206, 1, ART.toaster()) + G(312, 206, 1, ART.soup()) + G(130, 118, .7, ART.sweater()) + tess(200, 176, 'happy') + cap(['Heat is a form of energy.']) + later(o, .4, () => say(270, 50, ['It can toast bread, dry', 'clothes and cook food.'], 206, 124)) }
  ];

  /* =================================================================
     Episode 2 · How hot is it?
     ================================================================= */
  const READ = [[28, 20, 40, 2], [36, 30, 50, 1], [54, 40, 60, 2]];
  const LOG = [[0, 60], [5, 52], [10, 46], [15, 42], [20, 39], [25, 37], [30, 36]];
  const two = (x1, x2) => pail(x1, 252, .95) + mug(x2, 252, 1);
  const ep2 = [
    { w: 14, alt: 'Kai stands beside a pail of water with Tess.', d: o => bg('room', { win: 160 }) + pail(200, 266, .9) + kai(74, 182, 'think') + tess(338, 180) + cap(['9 a.m. Bath time.']) + later(o, .25, () => say(80, 48, ['Is the water', 'too hot?'], 76, 128)) + later(o, .6, () => say(322, 74, ["Let's find out."], 338, 130)) },
    { w: 8, alt: 'Three bowls of water: cool, middle and warm. Two hands can be put in them.', d: o => { const on = o.s.on || {}, m = o.s.last === 'mid', p = o.s.p === undefined ? 1 : o.s.p; let s = bg('lab') + cap(['Three bowls of water']);
      const xs = [[70, 'water'], [200, 'cup'], [330, 'soup']]; xs.forEach(([x, f]) => s += E(x, 214, 56, 12, f));
      if (on.side) { const a = m ? mix(70, 178, p) : 70, b = m ? mix(330, 222, p) : 330, y = m ? 214 - Math.sin(p * 3.14) * 60 : mix(120, 214, p); s += hand(a, y) + hand(b, y); if (m && p === 1) s += tag(132, 128, 'feels warm', 'heat') + tag(272, 128, 'feels cool', 'cold'); }
      xs.forEach(([x, f], j) => s += P(`M${x - 56} 214C${x - 52} 256 ${x - 28} 264 ${x} 264S${x + 52} 256 ${x + 56} 214C${x + 40} 230 ${x - 40} 230 ${x - 56} 214Z`, f) + tag(x, 288, ['cool', 'middle', 'warm'][j])); return s; },
      stop: { type: 'tap', ask: 'Put the hands in the side bowls first. Then move both to the middle bowl.', items: [['side', 'Side bowls'], ['mid', 'Middle bowl']], req: { mid: ['side'] }, ms: 1500, reply: { side: 'One hand is in cool water. One hand is in warm water.', mid: 'The same water feels <b>warm</b> to one hand and <b>cool</b> to the other!' } } },
    { w: 22, alt: 'Kai looks surprised. Tess explains.', d: o => bg('room', { win: null }) + kai(100, 184, 'wow') + arm(100, 232, 56, 190, 10) + arm(100, 232, 146, 190, 10) + tess(328, 200) + say(100, 8, ['One hand says warm.', 'One hand says cool!'], 100, 132) + later(o, .45, () => say(276, 80, ['So touch cannot tell', 'us the temperature.'], 326, 148)) },
    { w: 20, alt: 'A thermometer with a scale in degrees Celsius.', d: o => bg('lab') + scale(120, 90, 224, 20, 40, 2, 30) + tess(320, 196) + cap(['Temperature tells us how hot something is.', 'We measure it in degrees Celsius (°C).']) + later(o, .5, () => say(300, 80, ['We measure it with', 'a thermometer.'], 320, 146)) },
    { w: 8, alt: 'A large thermometer to read.', d: o => { const n = Math.min(o.s.n || 0, 2), [v, lo, hi, m] = READ[n]; return bg('lab') + scale(150, 62, 222, lo, hi, m, v) + tag(300, 80, 'Reading ' + (n + 1) + ' of 3') + tess(320, 196) + cap(['Read the thermometer.']); },
      stop: { type: 'rounds', ask: 'Read the thermometer.', rounds: [
        { q: 'What is the temperature? First, find what one small mark is worth.', opts: ['24 °C', '28 °C', '32 °C'], ans: 1, why: 'There are 5 small spaces from 20 to 30, so each one is 2 °C. Four marks above 20 is 28.' },
        { q: 'What is the temperature now? Check the small marks again.', opts: ['36 °C', '42 °C', '34 °C'], ans: 0, why: 'Now there are 10 small spaces from 30 to 40, so each one is 1 °C. Six marks above 30 is 36.' },
        { q: 'One more. What is the temperature?', opts: ['52 °C', '56 °C', '54 °C'], ans: 2, why: 'Each small mark is 2 °C here. Two marks above 50 is 54.' }] } },
    { w: 8, alt: 'A temperature sensor in a beaker of hot water, joined to a datalogger that draws a graph.', d: o => { const p = o.s.last ? o.s.p : 0, t = p * 30, X = v => 226 + v * 4.9, Y = v => 244 - (v - 30) * 4.6, pts = [];
      for (let v = 0; v <= t + .01; v += 1) pts.push([X(v), Y(at(LOG, v, 1))]); const now = at(LOG, t, 1);
      return bg('lab') + vessel(74, 266, 84, 82, .75, 'water') + waves(74, 176, o.t) + R(68, 130, 9, 110, 'metal', 4) + L('M72 130C74 84 128 96 140 122', 3.4) + R(120, 122, 66, 52, 'robot', 6) + R(127, 130, 52, 24, '#fff', 3) + TX(153, 148, DEG(now), 14) + tag(74, 288, 'sensor in hot water') + tag(153, 192, 'datalogger') + graph(222, 246, 160, 150, 'time (min)') + (pts.length > 1 ? line(pts, 'heat') : '') + cap(['A datalogger with a temperature sensor']); },
      stop: { type: 'tap', ask: 'Tap Record. Watch the graph.', items: [['rec', 'Record ▶']], ms: 3600, reply: { rec: 'A datalogger measures again and again by itself. The line goes down, so the water is cooling.' } } },
    { w: 14, alt: 'A pail of water and a cup of water are both at 40 degrees Celsius.', d: o => bg('room', { win: null }) + two(216, 340) + tag(216, 144, '40 °C') + tag(340, 188, '40 °C') + kai(66, 182, 'happy') + tag(216, 282, 'pail') + tag(340, 282, 'cup') + say(100, 40, ['Same temperature,', 'so same heat!'], 70, 128),
      stop: { type: 'guess', id: 'more', ask: 'Your guess: which has more heat?', opts: [['pail', 'The pail'], ['cup', 'The cup'], ['same', 'They have the same heat']], reply: 'Good. Now test it with ice.' } },
    { w: 8, alt: 'Five ice cubes are added to the pail and five to the cup.', d: o => { const p = o.s.last ? o.s.p : 0, drop = clamp(p / .25), m = clamp((p - .25) / .7); let s = bg('lab') + vessel(124, 262, 170, 130, .8, 'water', 18) + vessel(318, 262, 74, 80, .75, 'water');
      for (let k = 0; k < 5; k++) { s += cube(66 + k * 29, mix(76, 160, drop), Math.max(.001, 1 - m), k * 14); s += cube(294 + (k % 3) * 24, mix(76, 200, drop) + Math.floor(k / 3) * 22, .95 - .4 * m, k * 11); }
      return s + tag(124, 288, 'pail, 40 °C at first') + tag(318, 288, 'cup, 40 °C at first') + cap(['Five ice cubes for each']); },
      stop: { type: 'tap', ask: 'Tap Add ice. Watch which one melts more ice.', items: [['ice', 'Add ice']], ms: 4200, reply: { ice: m => (m.more === 'pail' ? '✓ You guessed the pail, and you were right. ' : '') + 'The pail melted all its ice. The cup did not. The pail has <b>more heat</b>.' } } },
    { w: 22, alt: 'Tess compares the pail and the cup.', d: o => bg('room', { win: null }) + pail(80, 262, .9) + mug(196, 262, 1) + tag(80, 288, 'more heat', 'heat') + tag(196, 288, 'less heat') + tess(330, 200) + cap(['Same temperature, but more water has more heat.']) + later(o, .4, () => say(276, 52, ['Temperature is how hot.', 'Heat is energy.'], 328, 148)) }
  ];

  /* =================================================================
     Episode 3 · The warm drink
     ================================================================= */
  const MEET = [[0, 70, 30], [5, 54, 38.6], [10, 47, 42.4], [15, 44, 44], [20, 44, 44]];
  const juiceT = v => 8 + 22 * (1 - Math.exp(-4 * v)) / (1 - Math.exp(-4));
  function tin(t, live, clock) {
    const a = at(MEET, t, 1), b = at(MEET, t, 2), X = v => 236 + v * 7.2, Y = v => 236 - (v - 20) * 2.6, up1 = [], up2 = [];
    for (let v = 0; v <= t + .01; v += .5) { up1.push([X(v), Y(at(MEET, v, 1))]); up2.push([X(v), Y(at(MEET, v, 2))]); }
    const m = (clock * 12) % 9, gap = clamp((a - b) / 40);
    let s = R(8, 104, 194, 170, 'wood', 8) + R(18, 114, 174, 150, '#fff', 4) + vessel(105, 260, 156, 92, .8, 'water', 14) + R(76, 176, 58, 76, 'metal', 6) + box(82, 190, 46, 56, 'soup');
    if (gap > .03) s += arrow(66 - m, 214, 270, .7 + gap * .5) + arrow(144 + m, 214, 90, .7 + gap * .5);
    s += tag(105, 164, DEG(a), 'heat') + tag(50, 250, DEG(b), 'cold') + graph(230, 238, 154, 146, 'time (min)');
    if (up1.length > 1) s += line(up1, 'heat') + line(up2, 'cold');
    return s + TX(340, 92, 'can of hot water', 13, { c: 'heat' }) + TX(336, 226, 'basin of water', 13, { c: 'cold' });
  }
  const PICS = [
    ['a bowl of hot noodles, left on the table', () => bowl(200, 222, 'soup', 2.1) + L('M150 146q16-14 30 0t30 0t30 0', 4, '#C79A5B')],
    ['a cold drink, left on the table', () => glass(200, 232, { s: 1.7 })],
    ['a cold can in a warm hand', () => R(168, 100, 64, 120, 'cup', 10) + R(168, 100, 64, 14, 'metal', 5) + P('M96 236V160Q96 140 116 140H236Q248 140 248 151T236 162H190Q248 162 248 174T236 186H190Q242 186 242 197T230 208H180Q170 236 150 240Z', 'skin')],
    ['a hot forehead under a cool, wet towel', () => kai(200, 176, 'sad', { s: 1.6 }) + P('M150 118Q200 100 250 118V146Q200 130 150 146Z', 'water')]
  ];
  const ep3 = [
    { w: 16, alt: 'Kai has an iced lime juice at lunch.', d: o => bg('room', { win: 20 }) + glass(212, 256, { ice: 1, s: 1.1 }) + kai(110, 184) + tess(334, 180) + cap(['12 noon. Lunch time.']) + later(o, .3, () => say(130, 48, ['So cold! I will', 'save it for later.'], 112, 130)) },
    { w: 16, alt: 'One hour later the ice is gone and Kai is unhappy.', d: o => bg('room', { win: 20 }) + glass(212, 256, { s: 1.1 }) + kai(110, 184, 'sad') + tess(334, 180) + cap(['One hour later']) + later(o, .3, () => say(140, 48, ['It is not cold any more!', 'Did the cold escape?'], 112, 130)) },
    { w: 8, alt: 'A glass of juice with two arrows and question marks.', d: o => bg('lab') + glass(200, 262, { s: 1.9 }) + arrow(104, 180, 270, 2.1, 'cold') + TX(100, 226, 'cold out?', 15, { c: 'cold' }) + arrow(296, 180, 270, 2.1) + TX(300, 226, 'heat in?', 15, { c: 'heat' }) + cap(['Why did the juice become warm?']),
      stop: { type: 'guess', id: 'juice', ask: 'Your guess: what moved?', opts: [['cold', 'Cold went out'], ['heat', 'Heat went in'], ['none', 'Nothing moved']], reply: 'Good. Now look closer.' } },
    { w: 8, alt: 'Inside view of the juice. Heat arrows go from the air into the juice.', d: o => { const v = o.s.v || 0, T = juiceT(v), g = (30 - T) / 22, m = (o.t * 10) % 10; let s = bg('lab') + glass(200, 262, { s: 1.9 });
      if (g > .03) for (const y of [150, 196, 238]) s += arrow(118 + m, y, 90, .8 + g * .7) + arrow(282 - m, y, 270, .8 + g * .7);
      return s + tag(200, 190, DEG(T), T < 18 ? 'cold' : 'heat') + tag(60, 110, 'air 30 °C', 'heat') + cap(['Heat goes into the juice.']); },
      stop: { type: 'slide', need: 1, label: 'Time', ask: 'Slide to make time pass. Go all the way to the end.', say: v => v < 1 ? 'The air is hotter than the juice. Heat flows from the <b>hotter air</b> into the <b>colder juice</b>.' : '✓ The juice and the air are both 30 °C. Heat stops flowing between them.' } },
    { w: 16, alt: 'A blue cold arrow is crossed out. A red heat arrow has a tick.', d: o => bg('lab') + arrow(84, 176, 90, 3, 'cold') + tag(84, 226, 'cold flows', 'cold') + (o.a > .3 ? L('M44 136L124 214M124 136L44 214', 7, 'heat') : '') + arrow(204, 176, 90, 3) + tag(204, 226, 'heat flows', 'heat') + (o.a > .6 ? tick(204, 130, 1) : '') + tess(334, 198) + cap(['Cold does not flow. Only heat flows.']) + later(o, .6, () => say(300, 62, ['Heat flows from', 'hotter to colder.'], 332, 146)) },
    { w: 16, alt: 'A can of hot water stands in a basin of cooler water, inside a box that keeps heat in.', d: o => bg('lab') + tin(0, 0, 0) + cap(['A hot can in cooler water. The box keeps heat in.']),
      stop: { type: 'guess', id: 'meet', ask: 'Your guess: how will the temperatures end?', opts: [['stay', 'Can 70, water 30'], ['swap', 'They swap'], ['same', 'Both the same']], reply: 'Good. Now test it.' } },
    { w: 6, alt: 'Two lines on a graph move towards each other and meet.', d: o => bg('lab') + tin(o.s.last ? o.s.p * 20 : 0, 0, o.t) + cap(['Watch the two lines on the graph.']),
      stop: { type: 'tap', ask: 'Tap Start. Watch both temperatures.', items: [['go', 'Start ▶']], ms: 5000, reply: { go: m => (m.meet === 'same' ? '✓ You were right. ' : '') + 'The can lost heat. The basin water gained heat. Both ended at <b>44 °C</b>.' } } },
    { w: 14, alt: 'Both lines are now one flat line at 44 degrees Celsius.', d: o => bg('lab') + graph(40, 238, 180, 130, 'time (min)') + line([[40, 122], [76, 164], [112, 182], [148, 190], [216, 190]], 'heat') + line([[40, 226], [76, 204], [112, 194], [148, 190], [216, 190]], 'cold') + kai(320, 186) + cap(['Heat flows until both reach', 'the same temperature.']) + later(o, .5, () => say(316, 72, ['Then it stops!'], 320, 132)) },
    { w: 6, alt: 'Four pictures, one at a time.', d: o => { const n = Math.min(o.s.n || 0, 3); return bg('lab') + PICS[n][1]() + tag(200, 288, PICS[n][0]) + cap(['Picture ' + (n + 1) + ' of 4']); },
      stop: { type: 'rounds', ask: 'Gain heat or lose heat?', rounds: [
        { q: 'Do the noodles gain heat or lose heat?', opts: ['Gain heat', 'Lose heat'], ans: 1, why: 'The noodles are hotter than the air. They lose heat and become cooler.' },
        { q: 'Does the drink gain heat or lose heat?', opts: ['Gain heat', 'Lose heat'], ans: 0, why: 'The air is hotter than the drink. The drink gains heat and becomes warmer.' },
        { q: 'Does the can gain heat or lose heat?', opts: ['Gain heat', 'Lose heat'], ans: 0, why: 'The hand is hotter than the can. The can gains heat from the hand.' },
        { q: 'Does the forehead gain heat or lose heat?', opts: ['Gain heat', 'Lose heat'], ans: 1, why: 'The forehead is hotter than the towel. It loses heat to the towel.' }] } },
    { w: 18, alt: 'Two thermometers. One goes up when heat is gained. One goes down when heat is lost.', d: o => { const q = o.live ? .5 + .5 * Math.sin(o.t * 1.6) : 1; return bg('lab') + thermo(74, 236, 130, mix(.25, .85, q), 18) + arrow(112, 176, 0, 2.2) + tag(84, 288, 'gains heat', 'heat') + thermo(194, 236, 130, mix(.85, .25, q), 18) + arrow(232, 176, 180, 2.2, 'cold') + tag(204, 288, 'loses heat', 'cold') + tess(334, 198, 'happy') + cap(['Temperature goes up: heat gained.', 'Temperature goes down: heat lost.']); } }
  ];

  /* =================================================================
     Episode 4 · The stuck lid
     ================================================================= */
  const lv = s => ({ hot: 1, cold: -1 }[s] || 0);
  const move = o => o.s.last ? mix(lv(o.s.prev), lv(o.s.last), clamp(o.s.p)) : 0;
  const bath = (x, m) => vessel(x, 264, 150, 62, .75, m > .05 ? 'soup' : 'water', 14) + (m < -.4 ? cube(x - 58, 226, .8, 10) + cube(x + 58, 228, .8, -8) : '') + (m > .4 ? waves(x + 58, 204, m * 3, '#93A3B8', 1) : '');
  const HC = [['hot', 'Put in hot water'], ['cold', 'Put in iced water']];
  function ballRing(o) {
    const k = o.s.last, p = o.s.p || 0, hot = k === 'heat' ? p : k === 'try1' ? 1 : k === 'cool' ? 1 - p : 0, r = 15 + 8 * hot; let x = 80, y = 150;
    if (k === 'try1' || k === 'try2') { x = mix(80, 220, clamp(p / .5)); y = mix(120, k === 'try1' ? 158 : 226, clamp((p - .5) / .5)); } else if (k === 'cool') { x = mix(220, 330, clamp(p / .4)); y = mix(158, 222, clamp((p - .4) / .3)); }
    if (!k || k === 'heat') y = 178;
    const ring = f => L(f ? 'M200 178A20 7 0 0 0 240 178' : 'M200 178A20 7 0 0 1 240 178', 6);
    const ball = L(`M${x} ${y - r}V${Math.min(y - r - 34, 90)}`, 2.4) + E(x, y, r, r, 'metal') + `<circle cx="${x}" cy="${y}" r="${r - 1}" fill="${F('heat')}" opacity="${hot * .55}"/>`;
    return R(66, 236, 28, 30, 'metal', 3) + (!k || k === 'heat' ? flame(80, 236, 1) : '') + L('M240 178H262V264', 5) + R(246, 258, 32, 8, 'metal', 2) + vessel(330, 264, 78, 66, .8, 'water') + ring(0) + ball + ring(1) + tag(80, 288, 'burner') + tag(226, 288, 'ring') + tag(330, 288, 'tap water');
  }
  const ep4 = [
    { w: 12, alt: 'Kai cannot open a jar with a metal lid.', d: o => bg('room', { win: 280 }) + jar(204, 262, { s: 1.15 }) + kai(96, 184, 'ouch') + arm(96, 232, 176, 162, 20) + tess(342, 180) + cap(['3 p.m. Snack time.']) + later(o, .3, () => say(120, 52, ['The lid is stuck!'], 98, 130)) },
    { w: 8, alt: 'The jar stands between a hot tap and a cold tap.', d: o => bg('lab') + jar(200, 262, { s: 1.2 }) + tap(80, 130, 'heat') + tap(330, 130, 'cold') + tag(80, 206, 'hot water', 'heat') + tag(330, 206, 'cold water', 'cold') + cap(['How can Kai open it?']) + hit(30, 80, 110, 150, 'hot') + hit(275, 80, 110, 150, 'cold'),
      stop: { type: 'guess', id: 'lid', ask: 'Your guess: what will help to loosen the lid?', opts: [['hot', 'Hot water on the lid'], ['cold', 'Cold water on the lid']], reply: 'Good. See what happens next.' } },
    { w: 16, shake: .9, alt: 'Dad pours hot water over the lid. The lid pops open.', d: o => { const pop = clamp((o.a - .8) / .2); return bg('room', { win: null }) + jar(206, 264, { s: 1.1, up: pop * 34 }) + kai(70, 188, pop ? 'wow' : 'happy') + kai(346, 176, 'happy', { dad: 1 }) + arm(346, 222, 288, 128, 24) + `<g transform="translate(270 112) scale(-.95 .95)">${ART.kettle()}</g>` + (o.a < .8 ? L('M232 116Q218 130 214 160', 5, '#6DB7DD') + waves(206, 150, o.t) : '') + tag(346, 288, 'Dad') + cap(['Dad pours hot water on the lid.']) + (pop ? sfx('POP!', 206, 82, 34) : '') + later(o, .95, () => say(80, 60, ['It opened!', 'But why?'], 72, 132)); } },
    { w: 6, alt: 'A metal ball on a chain, a ring on a stand, a burner and a beaker of tap water.', d: o => bg('lab') + ballRing(o) + cap(['When cool, the ball just passes through the ring.']),
      stop: { type: 'tap', ask: 'Do the four steps. Watch the size of the ball.', items: [['heat', '1 Heat the ball'], ['try1', '2 Try the ring'], ['cool', '3 Cool the ball'], ['try2', '4 Try again']], req: { try1: ['heat'], cool: ['try1'], try2: ['cool'] }, ms: 2000, reply: { heat: 'The ball gained heat. It <b>expanded</b>: it is bigger now.', try1: 'The hot ball is too big. It cannot pass through.', cool: 'The ball lost heat. It <b>contracted</b>: it is smaller now.', try2: '✓ It passes through again.' } } },
    { w: 20, alt: 'A close-up of the lid. A dotted line shows its size before it was heated.', d: o => bg('lab') + jar(100, 262, { s: 1.6, big: 5 * o.a }) + dash('M50 112H150V141H50Z') + (o.a > .3 ? arrow(24, 126, 270, 1) + arrow(176, 126, 90, 1) : '') + tag(100, 100, 'size before') + tess(330, 200) + cap(['Why did the lid become loose?']) + later(o, .4, () => say(302, 48, ['The metal lid gained', 'heat. It expanded more', 'than the glass jar.'], 330, 148)) },
    { w: 6, alt: 'A bottle of coloured water with a thin tube, standing in a basin.', d: o => { const m = move(o), y = 138 - m * 44; return bg('lab') + bath(150, m) + box(147, y, 7, 200 - y, 'pot') + L('M145 60V196M155 60V196', 2) + P('M138 176H162V190Q182 196 182 214V256H118V214Q118 196 138 190Z', 'pot') + R(136, 168, 28, 12, 'wood', 3) + dash('M166 138H230') + tag(262, 144, 'start') + (Math.abs(m) > .1 ? arrow(186, mix(138, y, .5), m > 0 ? 0 : 180, 1, m > 0 ? 'heat' : 'cold') : '') + tag(320, 250, m > .05 ? 'hot water' : m < -.05 ? 'iced water' : 'tap water') + cap(['Coloured water in a bottle with a thin tube']); },
      stop: { type: 'tap', ask: 'Try both. Watch the level in the tube.', items: HC, ms: 2000, reply: { hot: 'The coloured water gained heat and <b>expanded</b>. The level went up.', cold: 'The coloured water lost heat and <b>contracted</b>. The level went down.' }, end: '✓ Liquids expand and contract too.' } },
    { w: 6, alt: 'A balloon fixed over the mouth of an empty bottle, standing in a basin.', d: o => { const m = move(o); return bg('lab') + bath(180, m) + balloon(180, 158, 22 + 13 * m) + P('M171 154H189V180Q206 188 206 206V256H154V206Q154 188 171 180Z', '#fff') + tag(320, 250, m > .05 ? 'hot water' : m < -.05 ? 'iced water' : 'tap water') + cap(['A bottle of air with a balloon on top']); },
      stop: { type: 'tap', ask: 'Try both. Watch the balloon.', items: HC, ms: 2000, reply: { hot: 'The air gained heat and <b>expanded</b>. The balloon became bigger.', cold: 'The air lost heat and <b>contracted</b>. The balloon became smaller.' }, end: '✓ Gases expand and contract too.' } },
    { w: 22, alt: 'Kai and Tess look at a gap in a metal bridge on a hot day.', d: o => { const g = mix(11, 5, o.a); return bg('out', { sx: 196, sy: 142 }) + box(0, 236, 400, 66, 'water') + P(`M-6 238H${200 - g}V256H-6Z`, 'metal') + P(`M${200 + g} 238H406V256H${200 + g}Z`, 'metal') + dash('M200 210V234', 'heat') + tag(200, 206, 'gap') + kai(76, 128) + tess(320, 152) + later(o, .15, () => say(80, 8, ['Why is there', 'a gap?'], 78, 76)) + later(o, .5, () => say(300, 8, ['The bridge expands on a', 'hot day. The gap gives', 'it room to expand.'], 320, 102)); } },
    { w: 16, alt: 'A metal ball, coloured water and a balloon all become bigger and smaller.', d: o => { const q = o.live ? .5 + .5 * Math.sin(o.t * 2) : 1; return bg('lab') + E(56, 220, 26 + 9 * q, 26 + 9 * q, 'metal') + vessel(158, 262, 74, 96, .55 + .22 * q, 'pot') + balloon(258, 258, 24 + 14 * q) + tag(56, 288, 'solid') + tag(158, 288, 'liquid') + tag(258, 288, 'gas') + tess(344, 200) + cap(['Gain heat: expand. Lose heat: contract.']) + later(o, .4, () => say(290, 56, ['Solids, liquids and', 'gases all do this!'], 342, 148)); } }
  ];

  /* =================================================================
     Episode 5 · The melting ice cream
     ================================================================= */
  /* one pot: v = 0 ice, 1 water, 2 some of the water is now a gas */
  function states(v, t, heating) {
    const melt = clamp(v), gas = clamp(v - 1), s0 = 70 * (1 - melt); let s = '';
    s += vessel(170, 226, 150, 110, .02 + .55 * melt - .25 * gas, 'water', 14);
    if (s0 > 3) s += R(170 - s0 / 2 - 8 * (1 - melt), 224 - s0, s0 + 16 * (1 - melt), s0, 'ice', 8);
    if (gas > .05) for (let i = 0; i < 9; i++) { const q = (t * .4 + i / 9) % 1; s += `<circle cx="${112 + (i * 41) % 118}" cy="${(150 - q * 92).toFixed(1)}" r="5" fill="none" stroke="#93A3B8" stroke-width="2" stroke-dasharray="3 3" opacity="${gas}"/>`; if (heating) s += `<circle cx="${120 + (i * 37) % 100}" cy="${(218 - q * 32).toFixed(1)}" r="4" fill="#fff" stroke="${INK}" stroke-width="1.6"/>`; }
    return s;
  }
  const CH = [
    ['candle wax becoming runny', () => R(170, 130, 60, 124, 'wax', 5) + P('M170 136C160 160 158 214 166 254H156C148 214 154 160 170 136Z', 'wax') + L('M200 130v-14') + flame(200, 122, 1.4)],
    ['water becoming ice cubes', () => R(96, 170, 208, 70, 'robot', 10) + [0, 1, 2, 3].map(k => R(110 + k * 47, 180, 38, 48, 'ice', 5)).join('') + G(200, 126, 1.6, L('M0-16v32M-14-8l28 16M14-8l-28 16', 2.4, 'cold'))],
    ['water boiling in a pot', () => G(200, 176, 2.2, ART.boil())],
    ['runny chocolate becoming hard', () => R(104, 176, 192, 60, 'brown', 6) + L('M152 176v60M200 176v60M248 176v60M104 206h192', 2) + G(200, 126, 1.6, L('M0-16v32M-14-8l28 16M14-8l-28 16', 2.4, 'cold'))]
  ];
  const GL = ['Gain heat', 'Lose heat'];
  const ep5 = [
    { w: 16, alt: 'Kai walks home on a hot afternoon holding an ice cream.', d: o => bg('out', { sy: 70 }) + kai(120, 180) + cone(196, 180, 1.1) + arm(120, 228, 190, 214, 14) + cap(['4.30 p.m. Walking home.']) + later(o, .35, () => say(130, 48, ['I will share this', 'with Tess.'], 122, 126)) },
    { w: 14, shake: .8, alt: 'The ice cream drips and falls on the ground.', d: o => bg('out', { sy: 70 }) + kai(110, 184, o.a > .5 ? 'ouch' : 'wow') + cone(196, 176, 1.15, .3 + .9 * o.a) + arm(110, 232, 190, 212, 14) + (o.a > .5 ? P('M160 268Q176 254 200 260T244 266Q230 280 200 278T160 268Z', 'pink') + sfx('SPLAT!', 300, 236, 32) : '') + later(o, .7, () => say(130, 14, ['Oh no! It is turning', 'into a liquid!'], 112, 130)) },
    { w: 6, alt: 'A dripping ice cream in the hot sun.', d: o => bg('out', { sy: 70 }) + cone(190, 176, 2, .9) + cap(['Why is it melting?']),
      stop: { type: 'guess', id: 'melt', ask: 'Your guess: what is happening to the ice cream?', opts: [['cold', 'It loses its cold'], ['gain', 'It gains heat'], ['lose', 'It loses heat']], reply: 'Good. Test it with ice.' } },
    { w: 6, alt: 'A block of ice in a pot over a flame.', d: o => { const k = o.s.last, p = o.s.p || 0, v = k === 'h1' ? p : k === 'h2' ? 1 + p : 0; return bg('lab') + R(110, 240, 120, 26, 'metal', 4) + (k ? flame(140, 246, .7) + flame(170, 246, .8) + flame(200, 246, .7) : '') + states(v, o.t, 1) + tag(320, 210, v < .5 ? 'ice' : v < 1.4 ? 'water' : 'water and gas') + (k ? arrow(82, 236, 45, 1.3) : '') + cap(['Heat the ice.']); },
      stop: { type: 'tap', ask: 'Tap Heat it. Then heat it more.', items: [['h1', 'Heat it'], ['h2', 'Heat it more']], req: { h2: ['h1'] }, ms: 3000, reply: { h1: 'The ice gained heat and <b>melted</b>. The solid changed into a liquid.', h2: 'The water gained heat and <b>boiled</b>. Some of the liquid changed into a gas.' } } },
    { w: 6, alt: 'Gas above water in a pot. It can be cooled.', d: o => { const k = o.s.last, p = o.s.p || 0, v = k === 'c1' ? 2 - p : k === 'c2' ? 1 - p : 2; return bg('lab') + R(104, 226, 132, 40, 'wood', 4) + states(v, o.t, 0) + (k === 'c1' ? R(92, 60, 156, 12, 'metal', 5) + [0, 1, 2, 3, 4].map(j => `<path d="M${116 + j * 27} ${76 + (p * 60 + j * 9) % 26}q-5 8 0 11q5-3 0-11" fill="${F('water')}" stroke="${INK}" stroke-width="1.6"/>`).join('') + tag(320, 72, 'cold lid', 'cold') : '') + (k === 'c2' ? tag(320, 130, 'in the freezer', 'cold') : '') + (k ? arrow(272, 176, 90, 1.3) + tag(330, 176, 'heat out', 'heat') : '') + tag(320, 220, v < .5 ? 'ice' : v < 1.4 ? 'water' : 'water and gas') + cap(['Now cool it.']); },
      stop: { type: 'tap', ask: 'Tap Cool it. Then cool it more.', items: [['c1', 'Cool it'], ['c2', 'Cool it more']], req: { c2: ['c1'] }, ms: 3000, reply: { c1: 'The gas lost heat to the cold lid. It changed back into water.', c2: 'The water lost heat and <b>froze</b>. The liquid changed into a solid.' } } },
    { w: 16, alt: 'Heat arrows go from the warm air into the ice cream.', d: o => { const m = (o.t * 10) % 10; return bg('out', { sy: 70, sx: 60 }) + cone(140, 160, 1.7, .9) + arrow(70 + m, 150, 90, 1.3) + arrow(212 - m, 150, 270, 1.3) + arrow(78 + m, 196, 90, 1.1) + arrow(204 - m, 196, 270, 1.1) + tess(330, 180) + later(o, .2, () => say(290, 34, ['Your ice cream gained', 'heat from the warm', 'air, so it melted.'], 330, 128)); } },
    { w: 16, alt: 'The melted ice cream goes into the freezer.', d: o => bg('room', { win: null }) + R(142, 92, 108, 164, 'robot', 8) + R(152, 102, 88, 144, '#fff', 4) + bowl(196, 214, 'pink', .9) + L('M196 116v28M184 122l24 16M208 122l-24 16', 2.4, 'cold') + (o.a > .5 ? arrow(196, 162, 0, 1.2) + tag(196, 234, 'heat out', 'heat') : '') + kai(72, 184, 'think') + tess(334, 196) + say(76, 30, ['Can we fix it?'], 74, 130) + later(o, .45, () => say(306, 62, ['In the freezer it loses', 'heat and freezes.'], 334, 144)) },
    { w: 6, alt: 'Four pictures, one at a time.', d: o => { const n = Math.min(o.s.n || 0, 3); return bg('lab') + CH[n][1]() + tag(200, 288, CH[n][0]) + cap(['Picture ' + (n + 1) + ' of 4']); },
      stop: { type: 'rounds', ask: 'Gain heat or lose heat?', rounds: [
        { q: 'Does the wax gain heat or lose heat?', opts: GL, ans: 0, why: 'The solid wax gains heat from the flame and melts.' },
        { q: 'Does the water gain heat or lose heat?', opts: GL, ans: 1, why: 'The water loses heat in the freezer and changes into ice.' },
        { q: 'Does the water in the pot gain heat or lose heat?', opts: GL, ans: 0, why: 'The water gains heat from the fire and boils.' },
        { q: 'Does the chocolate gain heat or lose heat?', opts: GL, ans: 1, why: 'The runny chocolate loses heat and changes into a solid.' }] } },
    { w: 20, alt: 'Kai and Tess with a bowl of lumpy frozen ice cream.', d: o => bg('room', { win: 154 }) + bowl(200, 262, 'pink', 1.3) + E(180, 214, 14, 12, 'pink') + E(204, 208, 16, 14, 'pink') + E(226, 215, 12, 10, 'pink') + kai(80, 186) + tess(330, 184, 'happy') + cap(['Gain heat: ice melts, water boils.', 'Lose heat: gas changes into water, water freezes.']) + later(o, .5, () => say(100, 74, ['Lumpy, but yummy!'], 84, 134)) }
  ];

  /* =================================================================
     Episode 6 · The hot spoon mystery
     ================================================================= */
  const MATS = [['metal', 56], ['wood', 114], ['plastic', 172], ['rubber', 230]];
  function bench(h) {
    let s = ''; MATS.forEach(([m, x]) => { const g = h[m] || 0, q = m === 'metal' ? clamp((g - .8) / .2) : 0; s += spoon(x, 92, 130, m, 0, g * (m === 'metal' ? .9 : .24)); if (q < .05) s += E(x - 11, 112, 8, 9, 'wax'); s += E(x - 23, Math.min(112 + q * q * 142, 254), 8, 8, 'bead'); });
    s += `<path d="M12 178V252Q12 266 26 266H246Q260 266 260 252V178" fill="${F('water')}" fill-opacity=".5"/>` + L('M6 164Q12 164 12 172V252Q12 266 26 266H246Q260 266 260 252V172Q260 164 266 164') + L('M12 178H260', 2);
    MATS.forEach(([m, x]) => { s += tag(x, 288, m); }); return s;
  }
  function cup(x, air, t, on, clock) {
    let s = ''; if (air) s += P(`M${x - 54} 170V252Q${x - 54} 266 ${x - 40} 266H${x + 40}Q${x + 54} 266 ${x + 54} 252V170H${x + 47}V250Q${x + 47} 259 ${x + 38} 259H${x - 38}Q${x - 47} 259 ${x - 47} 250V170Z`, 'cup');
    s += box(x - 30, 196, 60, 48, 'soup') + L(`M${x - 30} 196H${x + 30}`, 2) + P(`M${x - 37} 170V240Q${x - 37} 250 ${x - 27} 250H${x + 27}Q${x + 37} 250 ${x + 37} 240V170H${x + 30}V238Q${x + 30} 243 ${x + 25} 243H${x - 25}Q${x - 30} 243 ${x - 30} 238V170Z`, 'cup') + thermo(x, 222, 134, mix(.3, .82, (t - 40) / 40), 12);
    if (on) { const m = (clock * (air ? 6 : 16)) % 12, e = air ? 62 : 46; for (const y of air ? [222] : [200, 232]) for (const d of [-1, 1]) s += arrow(x + d * (e + m), y, d * 90, .8); }
    return s + tag(x + (air ? -38 : 36), 112, DEG(t)) + tag(x, 288, air ? 'two walls, air between' : 'one wall');
  }
  const heatOf = o => { const h = {}; for (const k in o.s.on || {}) h[k] = k === o.s.last ? o.s.p : 1; return h; };
  const ep6 = [
    { w: 18, alt: 'Kai has left a metal spoon standing in a pot of hot soup. Tess is next to him.', d: o => bg('room') + kai(72, 190) + tess(352, 172) + pot(212, 254, spoon(236, 96, 86, 'metal', 9)) + waves(190, 174, o.t) + cap(['7 p.m. Dinner time. The metal spoon was', 'left in the hot soup.']) + later(o, .4, () => say(88, 66, ['Time to stir', 'the soup!'], 76, 136)) },
    { w: 14, shake: .5, alt: 'Kai touches the handle of the metal spoon and shouts ouch.', d: o => { const q = clamp(o.a / .5), on = q >= 1; return bg(on ? 'action' : 'room') + kai(92, 190, on ? 'ouch' : 'happy', { s: 1.12 }) + pot(292, 306, spoon(282, 120, 108, 'metal', -6, on ? .9 : 0)) + arm(94, 246, mix(168, 272, q), mix(236, 146, q)) + (on ? sfx('OUCH!', 300, 82) : '') + (o.a >= 1 ? say(108, 12, ['The handle is not', 'in the soup. Why', 'is it so hot?'], 98, 122) : ''); } },
    { w: 6, alt: 'Inside view of the pot. Heat travels from the hot soup up the metal spoon to the handle.', d: o => { const v = o.s.v || 0; let s = bg('lab') + `<path d="M34 176V252Q34 266 48 266H232Q246 266 246 252V176Z" fill="${F('soup')}"/>` + spoon(140, 56, 176, 'metal', 0, .95 * v) + P('M24 146V252Q24 276 50 276H230Q256 276 256 252V146H246V252Q246 266 230 266H50Q34 266 34 252V146Z', 'pot');
      for (let i = 0; i < 4; i++) { const y = 206 - i * 38; if (v * 150 > i * 38) s += arrow(114, y - (o.t * 14 % 8)) + arrow(166, y - (o.t * 14 % 8)); }
      return s + tag(78, 246, 'hot soup', 'heat') + tess(334, 194) + say(305, 54, v > .9 ? ['Metal lets heat', 'pass through', 'easily!'] : ['Heat flows from', 'the hot soup up', 'the metal spoon.'], 332, 146) + cap(['Look inside the pot.']); },
      stop: { type: 'slide', need: .9, label: 'Time in the soup', ask: 'Slide to leave the spoon in the soup for longer.', say: v => v < .35 ? 'The handle is still cool.' : v < .9 ? 'Heat is moving up the spoon.' : '✓ The handle is hot now. That is why Kai said ouch!' } },
    { w: 22, alt: 'Metal, wooden, plastic and rubber spoons stand in hot water. A bead is stuck near the top of each with wax.', d: o => bg('lab') + bench({}) + tess(330, 196) + cap(['Do other spoons do this too? A fair test: same hot', 'water, same size spoons, same amount of wax.']) + later(o, .4, () => say(326, 82, ['Which bead', 'will drop?'], 330, 146)),
      stop: { type: 'guess', id: 'bead', ask: 'Your guess: which bead will drop?', opts: MATS.map(([m]) => [m, m[0].toUpperCase() + m.slice(1)]), reply: 'Good. Now test your guess.' } },
    { w: 8, alt: 'The wax test. Red bars show how far heat has travelled up each spoon.', d: o => { const h = heatOf(o); MATS.forEach(([m, x]) => hit(x - 29, 80, 58, 218, m)); return bg('lab') + bench(h) + kai(332, 204, h.metal > .98 ? 'wow' : 'think', { s: .92 }) + cap(['When the wax melts, the bead drops.']) + (h.metal > .98 ? sfx('PLOP!', 326, 112, 28, -6) : ''); },
      stop: { type: 'tap', ask: 'Tap each spoon to heat it. Watch its bead.', items: MATS.map(([m]) => [m, m[0].toUpperCase() + m.slice(1)]), ms: 1900, reply: { metal: 'Metal: the wax melted and the bead dropped. <b>Good</b> conductor of heat.', wood: 'Wood: the bead is still stuck. <b>Poor</b> conductor of heat.', plastic: 'Plastic: the bead is still stuck. <b>Poor</b> conductor of heat.', rubber: 'Rubber: the bead is still stuck. <b>Poor</b> conductor of heat.' }, end: m => m.bead === 'metal' ? '✓ You guessed metal, and you were right.' : `You guessed ${m.bead || 'another spoon'}. Only the metal spoon let heat through easily.` } },
    { w: 18, alt: 'Tess explains that metal is a good conductor of heat, and wood, plastic and rubber are poor conductors.', d: o => bg('room') + kai(66, 186) + tess(344, 176) + G(126, 150, .7, spoon(0, 0, 86, 'metal', 0, .9)) + [['wood', 200], ['plastic', 238], ['rubber', 276]].map(([m, x]) => G(x, 150, .7, spoon(0, 0, 86, m, 0, .2))).join('') + tag(126, 266, 'metal') + tag(238, 266, 'wood, plastic, rubber') + cap(['Metal is a good conductor of heat.']) + later(o, .4, () => cap(['Wood, plastic and rubber are poor conductors.'], 44)) + later(o, .75, () => say(270, 84, ['Heat passes through', 'them slowly.'], 330, 126)) },
    { w: 20, alt: 'Later, Kai touches a metal spoon and a wooden spoon on the table. The metal one feels cold.', d: o => bg('room') + kai(88, 160, 'wow') + tess(340, 170) + spoon(118, 262, 80, 'metal', -90) + spoon(236, 262, 80, 'wood', -90) + arm(88, 208, 150, 254) + tag(168, 290, 'metal') + tag(288, 290, 'wood') + say(92, 8, ['Brr! The metal', 'spoon is colder!'], 92, 110) + later(o, .45, () => say(296, 46, ['Is it? Both spoons were', 'in this room all day.'], 338, 126)),
      stop: { type: 'guess', id: 'touch', ask: 'Your guess: which spoon has the lower temperature?', opts: [['metal', 'The metal spoon'], ['wood', 'The wooden spoon'], ['same', 'They are the same']], reply: 'Good. Now touch and measure to find out.' } },
    { w: 8, alt: 'A hand can touch a metal spoon and a wooden spoon. Thermometers measure both.', d: o => { const on = o.s.on || {}, T = on.temp; let s = bg('lab') + L('M194 62V262', 2.5); [['metal', 88], ['wood', 302]].forEach(([m, x]) => { s += R(x - 76, 206, 152, 22, m, 9); if (T) s += thermo(x + 58, 200, 54, .45) + tag(x + 34, 136, '25 °C');
      if (on[m]) { s += hand(x - 22, 198); const n = m === 'metal' ? 3 : 1; for (let i = 0; i < n; i++) { const q = o.live ? (o.t * (m === 'metal' ? 1.1 : .35) + i * .2) % 1 : .55; s += arrow(x - 22 + (n === 1 ? 0 : (i - 1) * 24), 186 + q * 38, 180, .95); } }
      s += tag(x, 254, on[m] ? `${m}: heat leaves ${m === 'metal' ? 'fast' : 'slowly'}` : m); hit(x - 90, 90, 180, 180, m); });
      return s + cap(T ? ['Same temperature! Metal takes heat from', 'your hand faster, so it feels colder.'] : ['Are the spoons at the same temperature?']); },
      stop: { type: 'tap', ask: 'Touch both spoons. Then measure them.', items: [['metal', 'Touch metal'], ['wood', 'Touch wood'], ['temp', 'Measure both']], req: { temp: ['metal', 'wood'] }, ms: 1800, reply: { metal: 'It feels <b>cold</b>. Heat leaves your hand fast.', wood: 'It does <b>not feel so cold</b>. Heat leaves your hand slowly.', temp: m => (m.touch === 'same' ? '✓ You were right. ' : '') + 'Both spoons are at <b>25 °C</b>. Feeling cold does not mean a lower temperature.' } } },
    { w: 8, alt: 'Two cups of hot soup cut open. One has one wall. The other has two walls with air between them.', d: o => { const a = o.s.last ? o.s.p : 0; return bg('lab') + cup(80, false, mix(80, 44, a), o.live, o.t) + cup(218, true, mix(80, 62, a), o.live, o.t) + tess(346, 196) + cap(a >= 1 ? ['20 minutes later: the soup in the cup', 'with air between its walls is hotter.'] : ['Which cup keeps soup hot for longer?', 'Same amount of soup. Both start at 80 °C.']) + (a >= 1 ? say(332, 84, ['Air is a poor', 'conductor too!'], 346, 146) : ''); },
      stop: { type: 'tap', ask: 'Tap Wait 20 minutes. Watch both thermometers.', items: [['go', 'Wait 20 minutes']], ms: 3600, reply: { go: 'Heat passes through the layer of <b>air</b> slowly. So the soup loses heat more slowly.' } } },
    { w: 16, alt: 'Kai stirs the soup with a wooden spoon. A summary of good and poor conductors is shown.', d: o => bg('room') + kai(72, 194) + tess(352, 176) + pot(212, 262, `<g transform="rotate(${o.live ? Math.sin(o.t * 4) * 5 : 0} 212 200)">${spoon(196, 112, 80, 'wood', -7)}</g>`, 'plastic') + arm(72, 242, 194, 130) + waves(236, 178, o.t) + cap(['Good conductors: metals', 'Poor conductors: wood, plastics, air, rubber']) + later(o, .3, () => say(76, 64, ['Wooden spoon,', 'cool hand!'], 76, 130)) }
  ];

  PSLE.Comic.run({
    page: 'P4-heat-comic', key: 'heat-comic', cover: 'Pick an episode. Start from episode 1, or go to the one you need.',
    episodes: [
      { time: '7 a.m.', title: 'Heat hunt', thumb: 0, panels: ep1, qs: ['q1', 'q2', 'q3', 'q4'], see: [2, 4, 2, 7], key: 'A <b>source of heat</b> gives out heat. Heat is a <b>form of energy</b>.' },
      { time: '9 a.m.', title: 'How hot is it?', thumb: 0, panels: ep2, qs: ['q5', 'q6', 'q7', 'q8'], see: [2, 4, 8, 5], key: '<b>Temperature</b> is how hot something is. <b>Heat</b> is energy. Use a thermometer or a datalogger to measure temperature.' },
      { time: '12 noon', title: 'The warm drink', thumb: 1, panels: ep3, qs: ['q9', 'q10', 'q11', 'q12'], see: [4, 7, 6, 9], key: 'Heat flows from <b>hotter</b> to <b>colder</b> until both are at the <b>same temperature</b>.' },
      { time: '3 p.m.', title: 'The stuck lid', thumb: 0, panels: ep4, qs: ['q13', 'q14', 'q15', 'q16'], see: [6, 3, 8, 7], key: 'Things <b>expand</b> when they gain heat and <b>contract</b> when they lose heat.' },
      { time: '4.30 p.m.', title: 'The melting ice cream', thumb: 1, panels: ep5, qs: ['q17', 'q18', 'q19', 'q20'], see: [6, 5, 8, 4], key: 'Gaining or losing heat can <b>change the state</b> of a thing.' },
      { time: '7 p.m.', title: 'The hot spoon mystery', thumb: 1, panels: ep6, qs: ['q21', 'q22', 'q23', 'q24'], see: [7, 5, 8, 3], key: '<b>Good</b> conductors of heat: metals. <b>Poor</b> conductors: wood, plastics, air, rubber.' }
    ],
    sprint: { title: 'Heat sprint', lead: 'Sort the cards in 45 seconds. Three levels.', art: k => ART[k](), decks: [
      { name: '1 · Source of heat?', groups: ['Source of heat', 'Not a source'], why: ['It gives out heat.', 'It does not give out heat of its own.'], cards: [['the Sun', 'in the day', 0, 'sun'], ['a candle', 'lit', 0, 'candle'], ['a stove', 'flame on', 0, 'stove'], ['an iron', 'switched on', 0, 'iron'], ['your hands', 'rubbing together', 0, 'hands', 'Rubbing gives out heat.'], ['a toaster', 'switched on', 0, 'toaster'],
        ['ice cubes', 'from the freezer', 1, 'ice'], ['a toaster', 'switched off', 1, 'toasterOff', 'It gives out heat only when it is switched on.'], ['a metal spoon', 'on the table', 1, 'spoon'], ['a woollen scarf', 'in a drawer', 1, 'scarf', 'It only slows down the heat you lose.'], ['a cup of water', 'from the tap', 1, 'cup']] },
      { name: '2 · Good or poor conductor?', groups: ['Good conductor', 'Poor conductor'], why: ['Metals are good conductors of heat.', 'Heat passes through it slowly.'], cards: [['a metal spoon', 'made of metal', 0, 'spoon'], ['a cooking pot', 'made of metal', 0, 'pot'], ['a wire', 'made of metal', 0, 'wire'], ['a metal bridge', 'made of metal', 0, 'bridge'], ['a wooden chair', 'made of wood', 1, 'chair'], ['a plastic bottle', 'made of plastic', 1, 'bottle'], ['rubber boots', 'made of rubber', 1, 'boots'], ['a layer of air', 'inside a double wall', 1, 'airlayer']] },
      { name: '3 · Gain or lose heat?', groups: ['Gains heat', 'Loses heat'], why: ['It gets hotter, expands, melts or boils when it gains heat.', 'It cools, contracts or freezes when it loses heat.'], cards: [['ice cream', 'melting', 0, 'icecream'], ['chocolate', 'turning runny', 0, 'chocolate'], ['a pot of water', 'starting to boil', 0, 'boil'], ['air in a balloon', 'expanding', 0, 'balloon'], ['hot soup', 'cooling down', 1, 'soup'], ['water', 'freezing', 1, 'freezer'], ['a metal bridge', 'contracting', 1, 'bridgeCold'], ['a warm bottle', 'put in the freezer', 1, 'coldbottle']] }] }
  });
})();

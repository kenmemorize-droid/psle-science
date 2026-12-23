/* P3 Materials comic: one day with Kai and Tess in six episodes, then a sprint.
   The player, characters and drawing kit are in src/engine/widgets/comic.js. */
(function () {
  'use strict';
  const { INK, F, P, R, E, dot, box, L, dash, G, TX, tag, hit, cap, say, later, sfx, bg, sun, kai, tess, arm, hand, arrow, tick, mix, clamp } = PSLE.Comic.kit;
  const GLASS = '#DDF1FA', FROST = '#EDF2F5', PAPERW = '#FFFFFF';

  /* ---------- props ---------- */
  const flat = (d, f, o = 1) => `<path d="${d}" fill="${F(f)}" opacity="${o}"/>`;
  const drop = (x, y, s = 1) => G(x, y, s, P('M0-12C6-3 9 2 9 6A9 9 0 0 1-9 6C-9 2-6-3 0-12Z', 'water'));
  const dome = (x, y, s = 1) => G(x, y, s, P('M-16 4C-16-14 16-14 16 4Q0 10-16 4Z', '#BFE6F7') + L('M-8-4q3-5 9-5', 2, '#fff'));
  const puddle = (x, y, a, b, o = .75) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="#6DB7DD" opacity="${o}"/>`;
  const vessel = (x, y, w, h, lv, f = 'water', r = 12) => box(x - w / 2 + 2, y - h * lv, w - 4, h * lv - 2, f) + (lv ? L(`M${x - w / 2 + 2} ${y - h * lv}H${x + w / 2 - 2}`, 2) : '') + L(`M${x - w / 2 - 4} ${y - h - 4}Q${x - w / 2} ${y - h - 4} ${x - w / 2} ${y - h + 4}V${y - r}Q${x - w / 2} ${y} ${x - w / 2 + r} ${y}H${x + w / 2 - r}Q${x + w / 2} ${y} ${x + w / 2} ${y - r}V${y - h + 4}Q${x + w / 2} ${y - h - 4} ${x + w / 2 + 4} ${y - h - 4}`);
  /* a flat piece of material seen from the front and a little above, centre x,y */
  const piece = (x, y, f, s = 1) => G(x, y, s, P('M-30-18H46L30 18H-46Z', f) + P('M-46 18H30V24H-46Z', f) + P('M30 18L46-18V-12L30 24Z', f));

  /* jacket and towel go over Kai, drawn in Kai's own coordinates */
  const jacket = (x, y, wet, s = 1) => G(x, y, s, P('M-14 31H14L34 48L44 88L28 94L20 70V106H-20V70L-28 94L-44 88L-34 48Z', 'shirt') + L('M0 33V106M-14 31L0 46L14 31', 2) +
    (wet ? flat('M-14 31H14L34 48L44 88L28 94L20 70V106H-20V70L-28 94L-44 88L-34 48Z', '#2B7FC4', .34) + [[-36, 100], [-8, 114], [22, 118], [38, 100]].map(p => drop(p[0], p[1], .55)).join('') : ''));
  const towelShape = (x, y, s = 1) => G(x, y, s, P('M-28-44H28V40H-28Z', 'purple') + L('M-28-26H28M-28 26H28', 4, '#fff') + L('M-24 40v7M-12 40v7M0 40v7M12 40v7M24 40v7', 2));

  const mug = (x, y, f, s = 1) => G(x, y, s, L('M20-40q20 2 16 18t-18 12', 5) + P('M-22-52H22L18 0H-18Z', f) + E(0, -52, 22, 6, f) + (f === GLASS ? L('M-14-40V-12', 3, '#fff') : ''));
  const OBJ = {
    bowl: () => E(0, -12, 34, 9, 'pink') + P('M-34-12C-32 12-16 22 0 22S32 12 34-12C24-3-24-3-34-12Z', 'pink'),
    spoon: () => G(0, 0, 1, R(-5, -8, 10, 40, 'metal', 5) + E(0, -20, 14, 19, 'metal'), 35),
    table: () => R(-36, -16, 72, 11, 'wood', 3) + R(-30, -5, 9, 32, 'wood', 2) + R(21, -5, 9, 32, 'wood', 2),
    window: () => R(-28, -30, 56, 58, GLASS, 3) + L('M0-30V28M-28-1H28', 2.4) + L('M-20-20l10-4M8-20l12-5', 3, '#fff'),
    bottle: () => R(-7, -36, 14, 10, 'metal', 2) + P('M-7-26H7V-18Q16-12 16-3V24Q16 30 10 30H-10Q-16 30-16 24V-3Q-16-12-7-18Z', 'plastic') + R(-16, 2, 32, 13, '#fff'),
    slipper: () => P('M-36 6C-36-10-14-12 6-10S38-6 36 8S10 20-10 18S-36 18-36 6Z', 'rubber') + L('M14-9Q0-24-16 2M14-9Q22-22 24 6', 5, '#D9503A'),
    napkin: () => P('M-30-24H30V24H-30Z', 'purple') + P('M30-24V24L-4-2Z', '#fff') + L('M-24-18H20M-24 18H20', 1.6, '#fff')
  };
  const MATS7 = [['wood', 'wood'], ['metal', 'metal'], ['ceramic', 'pink'], ['rubber', 'rubber'], ['glass', GLASS], ['plastic', 'plastic'], ['fabric', 'purple']];
  const paper = (x, y, w, h) => R(x, y, w, h, PAPERW, 4) + L(Array.from({ length: Math.floor((h - 30) / 26) }, (_, i) => `M${x + 10} ${y + 40 + i * 26}H${x + w - 10}`).join(''), 1.2, '#CFE0F2');

  /* =================================================================
     Episode 1 · What is it made of?
     ================================================================= */
  const THINGS = [['bowl', 'bowl', 'ceramic'], ['spoon', 'spoon', 'metal'], ['table', 'table', 'wood'], ['window', 'window', 'glass'], ['bottle', 'bottle', 'plastic'], ['slipper', 'slipper', 'rubber'], ['napkin', 'napkin', 'fabric']];
  const THINGPOS = [[56, 100], [153, 100], [250, 100], [347, 100], [105, 214], [202, 214], [299, 214]];
  const WORDS = ['rubber', 'window', 'fabric'];
  const scissors = o => bg('lab') +
    G(118, 196, 1, G(0, 0, 1, P('M0-7L142-4L150 0L142 5L0 9Z', 'metal'), 12) + G(0, 0, 1, P('M0-9L142-5L150 0L142 4L0 7Z', 'metal'), -12) +
      L('M0 0L-22 24M0 0L-22-24', 12, 'plastic') + `<ellipse cx="-40" cy="36" rx="27" ry="19" fill="none" stroke="${F('plastic')}" stroke-width="13"/><ellipse cx="-40" cy="-36" rx="27" ry="19" fill="none" stroke="${F('plastic')}" stroke-width="13"/>` +
      E(-40, 36, 34, 26, 'none') + E(-40, 36, 20, 12, 'none') + E(-40, -36, 34, 26, 'none') + E(-40, -36, 20, 12, 'none') + E(0, 0, 5, 5, '#fff')) +
    tag(74, 280, 'plastic handles') + tag(214, 246, 'metal blades') + tess(346, 194);

  const ep1 = [
    { w: 12, alt: 'Kai holds his homework sheet at the breakfast table. Tess is beside him.', d: o => bg('room', { win: 170 }) + kai(104, 176, 'think') + arm(104, 224, 156, 224, 20) + paper(150, 180, 62, 78) + G(270, 266, 1, OBJ.bowl()) + G(230, 276, .8, OBJ.spoon()) + tess(340, 178) + cap(['7 a.m. Homework at breakfast.']) + later(o, .35, () => say(112, 50, ['Name the', 'materials here.'], 104, 128)) },
    { w: 10, alt: 'Kai’s list says bowl, spoon and table.', d: o => bg('lab') + paper(176, 52, 194, 206) + TX(273, 80, 'Materials', 19) + TX(273, 132, '1. bowl', 18) + TX(273, 162, '2. spoon', 18) + TX(273, 192, '3. table', 18) + kai(84, 188, 'happy') + later(o, .25, () => say(92, 46, ['Easy! Bowl,', 'spoon and table.'], 86, 140)),
      stop: { type: 'guess', id: 'names', ask: 'Your guess: did Kai name materials?', opts: [['yes', 'Yes'], ['no', 'No']], reply: 'Good. See what Tess says.' } },
    { w: 16, alt: 'Tess points at a ceramic bowl.', d: o => bg('lab') + G(116, 238, 2.2, OBJ.bowl()) + tag(116, 292, 'an object') + tess(322, 196) + L('M302 236Q264 236 222 214', 5) + E(218, 212, 8, 8, 'robot') + later(o, .2, () => say(264, 26, ['Those are objects.', 'A material is what', 'an object is made of.'], 318, 140)) },
    { w: 8, alt: 'Seven objects: a bowl, a spoon, a table, a window, a bottle, a slipper and a napkin.', d: o => {
      let s = bg('lab') + cap(['What is each object made of?']);
      THINGS.forEach(([k, n, m], j) => { const [x, y] = THINGPOS[j]; s += G(x, y, .95, OBJ[k]()) + tag(x, y + 50, n); if ((o.s.on || {})[k]) s += tag(x, y + 72, m, 'heat'); hit(x - 44, y - 40, 88, 104, k); }); return s; },
      stop: { type: 'tap', ask: 'Tap each object. Find its material.', now: 1, items: THINGS.map(t => [t[0], t[1][0].toUpperCase() + t[1].slice(1)]), reply: Object.fromEntries(THINGS.map(t => [t[0], `The ${t[1]} is made of <b>${t[2]}</b>.`])), end: 'Seven objects, seven materials!' } },
    { w: 14, alt: 'Seven squares, one for each material.', d: o => { let s = bg('lab') + cap(['Seven materials: wood, metal, ceramic,', 'rubber, glass, plastic, fabric.']);
      MATS7.forEach(([n, f], j) => { const x = j < 4 ? 50 + j * 100 : 190 + (j - 4) * 80, y = j < 4 ? 66 : 150; s += R(x - 30, y, 60, 44, f, 6) + (f === GLASS ? L(`M${x - 20} ${y + 16}l16-9M${x - 20} ${y + 30}l30-17`, 3, '#fff') : '') + tag(x, y + 63, n); });
      return s + kai(70, 238, 'wow') + later(o, .45, () => say(92, 134, ['So “spoon” is', 'not a material!'], 74, 192)); } },
    { w: 8, alt: 'Four cups made of ceramic, glass, plastic and metal.', d: o => bg('lab') + [['ceramic', 'pink'], ['glass', GLASS], ['plastic', 'plastic'], ['metal', 'metal']].map(([n, f], j) => mug(44 + j * 72, 266, f) + tag(44 + j * 72, 290, n)).join('') + tess(354, 192, 'talk', .9) + later(o, .2, () => say(270, 62, ['Same object,', 'different materials.'], 350, 138)) },
    { w: 12, alt: 'A pair of scissors with metal blades and plastic handles.', d: o => {
      if (o.s.res && !o.live) { const w = WORDS[Math.min(o.s.n || 0, 2)]; return bg('lab') + R(92, 92, 216, 116, PAPERW, 14) + TX(200, 164, '“' + w + '”', 34) + tag(200, 236, 'object or material?') + tess(346, 196); }
      return scissors(o) + later(o, .2, () => say(250, 34, ['One object can', 'use two materials.'], 340, 142)); },
      stop: { type: 'rounds', ask: 'Object or material?', rounds: [
        { q: 'Is “rubber” an object or a material?', opts: ['Object', 'Material'], ans: 1, why: 'Rubber is a material. Things are made of it.' },
        { q: 'Is “window” an object or a material?', opts: ['Object', 'Material'], ans: 0, why: 'A window is an object. It is a thing.' },
        { q: 'Is “fabric” an object or a material?', opts: ['Object', 'Material'], ans: 1, why: 'Fabric is a material. Things are made of it.' }] } },
    { w: 16, alt: 'Kai’s new list: bowl, ceramic. Spoon, metal. Table, wood.', d: o => bg('lab') + paper(166, 72, 220, 196) + TX(222, 100, 'object', 16) + TX(330, 100, 'material', 16, { c: 'heat' }) + [['bowl', 'ceramic'], ['spoon', 'metal'], ['table', 'wood']].map(([a, b], j) => TX(222, 148 + j * 44, a, 18) + L(`M254 ${142 + j * 44}h30m-9-6l9 6l-9 6`, 2) + TX(330, 148 + j * 44, b, 18, { c: 'heat' })).join('') + kai(76, 188, 'happy') + cap(['Object: the thing.', 'Material: what it is made of.']) + later(o, .5, () => say(82, 66, ['Now my list', 'is right!'], 78, 140)) }
  ];

  /* =================================================================
     Episode 2 · The wet walk
     ================================================================= */
  const SHEETS = [['cotton', 'purple', 'cotton cloth', 72], ['plastic', 'plastic', 'plastic sheet', 200], ['rubber', 'rubber', 'rubber sheet', 328]];
  const dropper = (x, y) => P(`M${x - 8} ${y - 44}H${x + 8}V${y - 8}L${x + 3} ${y + 6}H${x - 3}L${x - 8} ${y - 8}Z`, GLASS) + E(x, y - 50, 11, 11, 'rubber');
  /* a balance with a piece of material on its pan */
  const balance = (x, y, f, g, wet) => R(x - 56, y - 30, 112, 40, 'robot', 9) + R(x - 34, y - 24, 68, 27, PAPERW, 4) + TX(x, y - 4, g, 17) + R(x - 44, y - 39, 88, 8, 'metal', 3) + piece(x, y - 50, f, .62) + (wet ? [[-22, -52], [4, -48], [24, -54]].map(p => drop(x + p[0], y + p[1], .45)).join('') : '');

  const ep2 = [
    { w: 16, alt: 'It is raining. Kai puts on a cotton jacket.', d: o => bg('room', { win: 190, rain: 1, t: o.t }) + kai(96, 176, 'happy', { sweater: 1 }) + jacket(96, 176) + tess(336, 180) + cap(['8 a.m. It is raining.']) + later(o, .3, () => say(128, 44, ['My cotton jacket', 'covers me. I will', 'stay dry!'], 100, 128)) },
    { w: 8, alt: 'Kai stands at the open door. Rain falls outside. Tess asks him a question.', d: o => { let s = bg('room', { win: null }) + R(34, 66, 128, 190, '#C9DCEB', 4); for (let i = 0; i < 18; i++) { const q = (o.t * .9 + i * .37) % 1; s += L(`M${48 + (i * 29) % 108} ${72 + q * 168}l-4 13`, 2.4, '#4E9CCB'); } return s + kai(210, 168, 'happy', { sweater: 1 }) + jacket(210, 168) + tess(336, 184) + later(o, .2, () => say(306, 64, ['Are you sure?'], 334, 130)); },
      stop: { type: 'guess', id: 'jacket', ask: 'Your guess: will the cotton jacket keep Kai dry?', opts: [['yes', 'Yes'], ['no', 'No']], reply: 'Good. Watch what happens.' } },
    { w: 16, shake: .5, alt: 'Kai is back, dripping wet. Tess wants to test some materials.', d: o => bg('room', { win: 154, rain: 1, t: o.t }) + puddle(92, 284, 66, 11) + kai(92, 176, 'sad', { sweater: 1, shiver: 1 }) + jacket(92, 176, 1) + [[-24, -42], [18, -40], [34, -6], [-34, 4]].map(p => drop(92 + p[0], 176 + p[1] + (o.t * 22) % 9, .6)).join('') + tess(338, 184) + later(o, .2, () => say(92, 36, ['Yuck! Wet right', 'through.'], 90, 126)) + later(o, .6, () => say(316, 62, ['Let’s test some', 'materials.'], 336, 130)) },
    { w: 6, alt: 'A cotton cloth, a plastic sheet and a rubber sheet, with a dropper of water.', d: o => { const on = o.s.on || {}; let s = bg('lab') + cap(['A drop of water on each.']);
      SHEETS.forEach(([k, f, n, x]) => { const k1 = o.s.last === k, p = on[k] ? (k1 ? o.s.p : 1) : 0, fall = clamp(p / .4), after = clamp((p - .4) / .6);
        s += piece(x, 226, f, 1.15) + tag(x, 286, n);
        if (p > 0 && p <= .4) s += drop(x, mix(152, 220, fall), 1);
        if (p > .4) s += k === 'cotton' ? puddle(x, 224, 12 + 22 * after, 5 + 9 * after, .9) + (after < .6 ? puddle(x, 224, 8, 4, 1 - after) : '') : dome(x, 222, 1.15);
        s += dropper(x, 134); hit(x - 60, 80, 120, 214, k); });
      return s; },
      stop: { type: 'tap', ask: 'Tap each one to drip water on it.', items: SHEETS.map(([k, , n]) => [k, n[0].toUpperCase() + n.slice(1)]), ms: 1400, reply: { cotton: 'Cotton: the water <b>soaks in</b>.', plastic: 'Plastic: the drop <b>stays on top</b>.', rubber: 'Rubber: the drop <b>stays on top</b>.' } } },
    { w: 18, alt: 'A cotton piece and a plastic piece of the same size, two bowls of water, a timer and a balance.', d: o => bg('lab') + [[62, 'purple', 'cotton'], [156, 'plastic', 'plastic']].map(([x, f, n]) => vessel(x, 266, 84, 44, .7) + piece(x, 196, f, .7) + arrow(x, 214, 180, .8, 'cold') + tag(x, 290, n)).join('') + E(228, 244, 22, 22, PAPERW) + L('M228 244V228M228 244H241', 3) + R(223, 214, 10, 8, 'metal', 2) + tag(228, 290, 'timer') + R(258, 240, 56, 26, 'robot', 6) + R(264, 232, 44, 8, 'metal', 3) + R(268, 243, 36, 19, PAPERW, 2) + TX(286, 258, '0 g', 13) + tag(288, 290, 'balance') + tess(356, 186, 'talk', .9) + cap(['A fair test.']) + later(o, .3, () => say(262, 40, ['Same size, same', 'water, same time.', 'Weigh before and after.'], 352, 136)) },
    { w: 8, alt: 'Balance readings. Cotton was 20 grams, then 55 grams. Plastic was 30 grams, then 30 grams.', d: o => bg('lab') + cap(['Drops on top are wiped off first.']) + tag(36, 122, 'before') + tag(36, 228, 'after') + tag(136, 62, 'cotton') + tag(296, 62, 'plastic') + balance(136, 134, 'purple', '20 g') + balance(296, 134, 'plastic', '30 g') + balance(136, 240, 'purple', '55 g') + balance(296, 240, 'plastic', '30 g'),
      stop: { type: 'rounds', ask: 'Read the balances.', rounds: [
        { q: 'How much water did the cotton soak up?', opts: ['55 g', '35 g', '75 g'], ans: 1, why: '55 g after, take away 20 g before, is 35 g.' },
        { q: 'How much water did the plastic soak up?', opts: ['0 g', '30 g', '60 g'], ans: 0, why: '30 g after, take away 30 g before, is 0 g.' },
        { q: 'Which one is waterproof?', opts: ['Cotton', 'Plastic'], ans: 1, why: 'The plastic took in no water.' }] } },
    { w: 16, alt: 'Tess stands between a wet cotton piece and a plastic piece with a drop on top.', d: o => bg('lab') + piece(66, 236, 'purple', 1.05) + puddle(66, 234, 30, 12, .9) + tag(66, 284, 'absorbent') + piece(334, 236, 'plastic', 1.05) + dome(334, 232, 1.2) + tag(334, 284, 'waterproof') + tess(200, 196) + later(o, .2, () => say(200, 26, ['Waterproof: does', 'not soak up water.', 'Absorbent: soaks it up.'], 200, 142)) },
    { w: 10, alt: 'Kai has wet hair and looks at a towel.', d: o => bg('room', { win: 154 }) + kai(100, 180, 'think') + [[-28, -34], [2, -46], [28, -32], [36, 6]].map(p => drop(100 + p[0], 180 + p[1] + (o.t * 20) % 8, .7)).join('') + L('M270 112H372', 6) + towelShape(322, 160, 1.2) + later(o, .25, () => say(108, 50, ['So soaking up', 'water is bad?'], 100, 128)),
      stop: { type: 'guess', id: 'absorb', ask: 'Your guess: is there a job that needs an absorbent material?', opts: [['yes', 'Yes'], ['no', 'No']], reply: 'Good. Look at Kai’s hair.' } },
    { w: 14, alt: 'Kai dries his hair with a towel. A plastic raincoat hangs ready.', d: o => { const q = o.live ? Math.sin(o.t * 9) * 4 : 0; return bg('room', { win: null }) + kai(110, 180, 'happy') + G(110 + q, 146, 1, P('M-38 14Q-42-22 0-22T38 14L28 20Q18-4 0-4T-28 20Z', 'purple') + L('M-30 4Q0-18 30 4', 3, '#fff')) + arm(110, 228, 76 + q, 160, 16) + L('M306 96v18', 3) + E(306, 92, 5, 5, 'metal') + P('M286 114H326L352 144L340 154L328 140V232H284V140L272 154L260 144Z', 'plastic') + L('M306 122V232', 2) + P('M290 114Q306 96 322 114Q306 130 290 114Z', 'plastic') + tag(306, 256, 'raincoat') + cap(['Rain: waterproof. Drying: absorbent.']) + later(o, .35, () => say(150, 48, ['Raincoat outside,', 'towel inside!'], 118, 122)); } }
  ];

  /* =================================================================
     Episode 3 · The torn bag
     ================================================================= */
  const book = (x, y, f, r = 0, w = 46, h = 32) => G(x, y, 1, R(-w / 2, -h / 2, w, h, f, 3) + box(-w / 2 + 4, h / 2 - 8, w - 8, 4, PAPERW), r);
  const bag = (x, y, f, s = 1) => G(x, y, s, L('M-18-56Q-18-84 0-84T18-56', 5) + P('M-34-56H34L30 0H-30Z', f));
  const STRIPS = [['paper', PAPERW, 56, 2], ['plastic', 'plastic', 136, 5], ['cloth', 'purple', 216, 99]];
  const weight = (x, y) => P(`M${x - 17} ${y}L${x - 13} ${y - 10}H${x + 13}L${x + 17} ${y}Z`, 'metal');
  function rig(n) {
    let s = R(14, 62, 252, 10, 'wood', 3) + R(14, 70, 8, 196, 'wood', 2) + R(258, 70, 8, 196, 'wood', 2);
    STRIPS.forEach(([name, f, x, lim]) => {
      const broke = n >= lim, w = Math.min(n, lim);
      if (!broke) { s += R(x - 9, 72, 18, 90, f, 2) + L(`M${x} 162v8q0 7 7 5`, 3) + L(`M${x - 17} ${180}h34`, 2.4) + L(`M${x} 170v10`, 2.4); for (let i = 0; i < w; i++) s += weight(x, 192 + i * 9); }
      else { s += P(`M${x - 9} 72H${x + 9}V112L${x + 3} 106L${x - 2} 116L${x - 9} 108Z`, f) + P(`M${x - 24} 266L${x - 30} 254L${x - 6} 250L${x - 10} 258L${x - 2} 266Z`, f); for (let i = 0; i < w; i++) s += weight(x + (i % 2 ? 12 : -2), 266 - Math.floor(i / 2) * 10); }
      s += tag(x, 290, name) + tag(x, 56, broke ? 'broke at ' + lim : w + (w === 1 ? ' weight' : ' weights'), broke ? 'heat' : undefined);
    });
    return s;
  }
  const clampPost = x => R(x - 6, 208, 12, 58, 'metal', 2);
  function bend(o) {
    const on = o.s.on || {}, at = k => on[k] ? (o.s.last === k ? o.s.p : 1) : 0; let s = '';
    [['cloth', 'purple', 62], ['paper', PAPERW, 164]].forEach(([k, f, x]) => { const d = 40 * at(k); s += clampPost(x - 38) + clampPost(x + 38) + P(`M${x - 44} 200Q${x} ${200 + d * 2} ${x + 44} 200V210Q${x} ${210 + d * 2} ${x - 44} 210Z`, f) + arrow(x, 176 + d, 180, 1.1, 'cold') + tag(x, 290, k); hit(x - 50, 120, 100, 170, k); });
    const p = at('tile'), x = 266, broke = p > .5, a = broke ? clamp((p - .5) / .4) : 0;
    s += clampPost(x - 38) + clampPost(x + 38);
    if (!broke) s += P(`M${x - 44} 197H${x + 44}V211H${x - 44}Z`, 'pink');
    else s += G(x - 38, 204, 1, P('M-6-7H40L34 0L42 7H-6Z', 'pink'), 42 * a) + G(x + 38, 204, 1, P('M6-7H-36L-42 0L-34 7H6Z', 'pink'), -42 * a) + sfx('SNAP!', x, 148, 24, -6);
    s += arrow(x, 172 + 30 * clamp(p * 2), 180, 1.1, 'cold') + tag(x, 290, 'ceramic tile'); hit(x - 50, 120, 100, 170, 'tile');
    return s;
  }
  function ticks(rows, cols, data, y0 = 66) {
    const x0 = 20, w0 = 120, cw = (360 - w0) / cols.length, rh = 46; let s = R(x0, y0, 360, rh * (rows.length + 1), PAPERW, 6);
    for (let r = 1; r <= rows.length; r++) s += L(`M${x0} ${y0 + r * rh}h360`, 2);
    cols.forEach((c, k) => { s += L(`M${x0 + w0 + k * cw} ${y0}v${rh * (rows.length + 1)}`, 2) + TX(x0 + w0 + k * cw + cw / 2, y0 + 29, c, 15); });
    rows.forEach(([n, f], r) => { const y = y0 + (r + 1) * rh; s += R(x0 + 8, y + 12, 26, 22, f, 3) + TX(x0 + 40, y + 29, n, 15, { a: 'start' }); data[r].forEach((v, k) => { if (v !== null) s += tick(x0 + w0 + k * cw + cw / 2, y + 33, v); }); });
    return s;
  }

  const ep3 = [
    { w: 12, shake: .7, alt: 'In the library, Kai’s paper bag rips and his books fall.', d: o => { const q = clamp(o.a / .7); let s = bg('room', { win: null }) + R(196, 68, 190, 150, 'wood', 4) + L('M196 143H386', 4); for (let i = 0; i < 9; i++) s += R(206 + i * 19, 88 + (i % 3) * 6, 14, 54 - (i % 3) * 6, ['cup', 'pink', 'shirt'][i % 3], 2) + R(206 + i * 19, 160 + ((i + 1) % 3) * 6, 14, 56 - ((i + 1) % 3) * 6, ['shirt', 'cup', 'pink'][i % 3], 2);
      s += kai(92, 176, q > .4 ? 'ouch' : 'happy') + arm(92, 224, 150, 190, 10) + (q > .4 ? L('M136 210Q136 182 154 182T172 210', 5) + P('M120 208H188L184 262L174 246L166 258L158 232L148 256L138 244L130 262L124 250Z', PAPERW) + L('M158 232l-4-16l6-6', 2) : bag(154, 264, PAPERW)) + book(mix(152, 196, q), mix(216, 272, q), 'cup', q * 80) + book(mix(156, 124, q), mix(212, 280, q), 'shirt', -q * 50) + book(mix(150, 244, q), mix(206, 270, q), 'pink', q * 25);
      return s + (q > .5 ? sfx('RIP!', 262, 242, 30) : '') + cap(['12 noon. At the library.']) + later(o, .7, () => say(100, 48, ['Oh no! My', 'paper bag tore!'], 94, 128)); } },
    { w: 14, alt: 'Kai holds a hard book and has an idea.', d: o => bg('room', { win: 272 }) + kai(120, 186, 'think') + arm(120, 234, 178, 214, 16) + R(170, 172, 62, 80, 'cup', 5) + R(222, 177, 10, 70, PAPERW, 2) + L('M181 172V252M225 184v56M229 184v56', 1.6) + R(188, 186, 28, 14, PAPERW, 2) + tess(336, 186) + later(o, .25, () => say(130, 44, ['I need a bag', 'that never bends.', 'Then it is strong!'], 122, 138)),
      stop: { type: 'guess', id: 'stiff', ask: 'Your guess: is something that does not bend always strong?', opts: [['yes', 'Yes'], ['no', 'No']], reply: 'Good. Now test it.' } },
    { w: 8, alt: 'Strips of paper, thin plastic and cloth of the same size hang from a rail with hooks for weights.', d: o => bg('lab') + rig(Math.round((o.s.v || 0) * 8)) + cap(['Which strip holds the most?']) + kai(336, 190, (o.s.v || 0) >= 1 ? 'wow' : 'think', { s: .85 }),
      stop: { type: 'slide', need: .99, label: 'Number of weights', ask: 'Slide to add weights to all three strips.', say: v => { const n = Math.round(v * 8); return n < 2 ? 'All three strips are holding.' : n < 5 ? 'The paper broke at 2 weights.' : n < 8 ? 'The plastic broke at 5 weights.' : '✓ The cloth held the most.'; } } },
    { w: 10, alt: 'The paper and plastic strips have broken. The cloth strip still holds eight weights.', d: o => bg('lab') + rig(8) + tess(334, 196) + later(o, .2, () => say(318, 70, ['Strong means', 'holding a load', 'without breaking.'], 334, 146)) },
    { w: 10, alt: 'A cloth strip, a paper strip and a thin ceramic tile, each resting on two posts.', d: o => bg('lab') + bend(o) + tess(358, 206, 'talk', .82) + later(o, .2, () => say(214, 24, ['Now bend them.', 'Flexible means bending', 'without breaking.'], 354, 162)),
      stop: { type: 'tap', ask: 'Tap each one to bend it.', items: [['cloth', 'Cloth'], ['paper', 'Paper'], ['tile', 'Tile']], ms: 1500, reply: { cloth: 'Cloth: it bends. <b>Flexible</b>.', paper: 'Paper: it bends. <b>Flexible</b>.', tile: 'Tile: SNAP! It breaks. <b>Not flexible</b>.' } } },
    { w: 18, alt: 'Kai stands on floor tiles. Tess answers him.', d: o => { let s = bg('lab'); for (let i = 0; i < 6; i++) s += R(-10 + i * 72, 262, 70, 20, 'pink', 2) + R(-46 + i * 72, 284, 70, 20, 'pink', 2);
      return s + kai(96, 152, 'happy') + tess(326, 190) + later(o, .15, () => say(100, 22, ['But I can stand', 'on floor tiles!'], 96, 104)) + later(o, .55, () => say(292, 56, ['Yes. A tile is', 'strong but not', 'flexible.'], 326, 138)); } },
    { w: 8, alt: 'A table. Cloth is strong and flexible. Paper is flexible only. Tile is strong only.', d: o => bg('lab') + cap(['Two tests, two ticks.']) + ticks([['cloth', 'purple'], ['paper', PAPERW], ['tile', 'pink']], ['strong', 'flexible'], [[1, 1], [0, 1], [1, 0]]),
      stop: { type: 'rounds', ask: 'Read the table.', rounds: [
        { q: 'Which is flexible but not strong?', opts: ['Cloth', 'Paper', 'Tile'], ans: 1, why: 'Paper bends without breaking, but it broke under a small load.' },
        { q: 'Which is strong but not flexible?', opts: ['Tile', 'Paper', 'Cloth'], ans: 0, why: 'The tile holds a load, but it breaks when you bend it.' },
        { q: 'A book bag must hold books and fold. Which is best?', opts: ['Paper', 'Tile', 'Cloth'], ans: 2, why: 'Cloth is strong and flexible.' }] } },
    { w: 14, alt: 'Kai carries a full cloth bag.', d: o => bg('room', { win: 20 }) + book(206, 190, 'cup', -78) + book(228, 186, 'shirt', 82) + book(248, 194, 'pink', 100) + kai(112, 178, 'happy') + arm(112, 226, 210, 184, 34) + bag(228, 268, 'purple', 1.2) + tess(346, 190, 'happy') + cap(['Strong and flexible are different.']) + later(o, .35, () => say(130, 48, ['My new bag is', 'strong and flexible!'], 114, 130)) }
  ];

  /* =================================================================
     Episode 4 · The ball in the pond
     ================================================================= */
  const ball = (x, y, r) => E(x, y, r, r, 'wood') + L(`M${x - r * .7} ${y - r * .3}Q${x} ${y - r * .65} ${x + r * .7} ${y - r * .3}M${x - r * .8} ${y + r * .25}Q${x} ${y - r * .1} ${x + r * .8} ${y + r * .25}`, 1.6);
  const key = (x, y, s = 1) => G(x, y, s, `<circle cx="-12" cy="0" r="9" fill="none" stroke="${F('metal')}" stroke-width="7"/>` + E(-12, 0, 12.5, 12.5, 'none') + E(-12, 0, 5.5, 5.5, 'none') + P('M0-4H26V11H20V4H16V9H10V4H0Z', 'metal'));
  const marble = (x, y, r) => E(x, y, r, r, GLASS) + L(`M${x - r * .5} ${y + r * .3}Q${x} ${y - r * .5} ${x + r * .5} ${y + r * .1}`, r / 3.5, '#2F9E5B') + dot(x - r * .35, y - r * .4, r * .18, r * .18, PAPERW);
  const brick = (x, y, s = 1) => G(x, y, s, R(-27, -14, 54, 28, 'brick', 3) + L('M-12-6h6M8 4h8', 3));
  const bead = (x, y, r = 8) => E(x, y, r, r, 'wood') + dot(x, y, r * .28, r * .28, INK);
  /* a tank with water from y=top down to y=262 */
  const tank = (x1, x2, top, things = '') => box(x1, top, x2 - x1, 262 - top, 'water', .7) + things + box(x1, top, x2 - x1, 262 - top, 'water', .2) + L(`M${x1} ${top}H${x2}`, 2) + L(`M${x1} ${top - 26}V262Q${x1} 266 ${x1 + 6} 266H${x2 - 6}Q${x2} 266 ${x2} 262V${top - 26}`, 3);
  const DROPS = [['key', 'key', 0, 'The small key sinks.', (x, y) => key(x, y, .9), 250], ['marble', 'marble', 0, 'The marble sinks.', (x, y) => marble(x, y, 12), 251], ['brick', 'brick', 0, 'The brick sinks.', (x, y) => brick(x, y), 249], ['bead', 'wooden bead', 1, 'The tiny bead floats.', (x, y) => bead(x, y), 0], ['ball', 'big ball', 1, 'The big ball floats.', (x, y) => ball(x, y, 30), 0]];
  const inTank = (xs, top) => DROPS.map(([k, , fl, , d, yb], j) => d(xs[j], fl ? top + (k === 'ball' ? -4 : 1) : yb)).join('');

  const ep4 = [
    { w: 14, shake: .8, alt: 'Kai’s big wooden ball rolls into a pond.', d: o => { const q = clamp(o.a / .75), x = mix(178, 300, q); return bg('out', { sx: 352, sy: 62 }) + E(300, 262, 100, 26, 'water') + kai(78, 178, q > .6 ? 'sad' : 'wow') + ball(x, 244 + (q > .7 ? (q - .7) * 40 : 0), 34) + (q > .7 ? sfx('SPLASH!', 298, 200, 30) : L(`M${x - 62} 232h16M${x - 70} 248h22M${x - 62} 264h16`, 2.4)) + cap(['3 p.m. At the pond.']) + later(o, .35, () => say(108, 48, ['My big ball! It', 'is heavy. It', 'will sink!'], 82, 130)); } },
    { w: 8, alt: 'The ball is in the air above the water.', d: o => { const y = 108 + (o.live ? Math.sin(o.t * 3) * 3 : 0); return bg('out', { sx: 60, sy: 56 }) + box(0, 236, 400, 70, 'water') + L('M0 236H400', 2.4) + ball(176, y, 36) + L(`M152 ${y - 58}v16M176 ${y - 68}v18M200 ${y - 58}v16`, 2.4) + dash(`M176 ${y + 48}V232`) + tess(338, 182) + later(o, .25, () => say(320, 66, ['Will it?'], 336, 128)); },
      stop: { type: 'guess', id: 'ball', ask: 'Your guess: what will the ball do?', opts: [['float', 'Float'], ['sink', 'Sink']], reply: 'Good. Watch the splash.' } },
    { w: 18, alt: 'The ball bobs on the surface of the water.', d: o => { const y = 214 + Math.sin(o.t * 2.6) * 4; return bg('out', { sx: 60, sy: 56 }) + ball(150, y, 36) + box(0, 222, 400, 80, 'water', .82) + L('M0 222q25-7 50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0', 2.4) + tag(150, 270, 'floats') + tess(336, 170) + later(o, .2, () => say(264, 22, ['Floats: stays on', 'or near the surface.', 'Sinks: goes down.'], 334, 116)); } },
    { w: 6, alt: 'A tank of water. Above it are a steel key, a glass marble, a brick, a wooden bead and a big wooden ball.', d: o => { const on = o.s.on || {}, XS = [40, 104, 176, 262, 346], top = 144; let s = bg('lab') + cap(['Drop each one in.']), things = '';
      DROPS.forEach(([k, n, fl, , d, yb], j) => { const p = on[k] ? (o.s.last === k ? o.s.p : 1) : 0, end = fl ? top + (k === 'ball' ? -4 : 1) : yb; let y = 88;
        if (p > 0) y = p < .45 ? mix(88, fl ? end + 34 : top + 20, p / .45) : mix(fl ? end + 34 : top + 20, end, clamp((p - .45) / .55));
        things += d(XS[j], y) + (p > .3 && p < .8 ? drop(XS[j] - 30, top - 14, .7) + drop(XS[j] + 30, top - 14, .7) : ''); s += tag(XS[j], 290, n); hit(XS[j] - 33, 58, 66, 210, k); });
      return s + tank(14, 386, top, things); },
      stop: { type: 'tap', ask: 'Tap each thing to drop it in.', items: DROPS.map(([k, n]) => [k, n[0].toUpperCase() + n.slice(1)]), ms: 1500, reply: Object.fromEntries(DROPS.map(d => [d[0], d[3]])) } },
    { w: 16, alt: 'The big ball and the bead float. The key, the marble and the brick are at the bottom.', d: o => bg('lab') + kai(58, 188, 'think') + tank(128, 390, 136, inTank([156, 196, 248, 302, 354], 136)) + cap(['Big ball: floats. Small key: sinks.']) + later(o, .35, () => say(84, 54, ['So size does', 'not decide it?'], 62, 138)) },
    { w: 8, alt: 'A wooden block and a saw beside a tank of water.', d: o => { const v = o.s.v || 0, n = 1 + Math.round(v * 5), w = mix(120, 22, v); let s = bg('lab') + cap(['Make the wood smaller.']);
      s += G(96, 76, 1, P('M-46-14H40L52 2H-46Z', 'metal') + L('M-44 2l6 8l6-8l6 8l6-8l6 8l6-8l6 8l6-8l6 8l6-8l6 8l6-8l6 8l6-8', 2) + R(40, -20, 30, 28, 'shirt', 8));
      if (v === 0) s += R(140, 148, 120, 58, 'wood', 4);
      else for (let i = 0; i < n; i++) { const x = 200 + (i - (n - 1) / 2) * Math.min(62, w + 14), h = mix(58, 20, v); s += R(x - w / 2, 158 - h / 2 + 2, w, h, 'wood', 3); }
      return s + box(34, 164, 332, 98, 'water', .72) + L('M34 164H366', 2) + L('M34 126V262Q34 266 40 266H360Q366 266 366 262V126', 3) + tag(200, 290, n === 1 ? 'one big block' : n + ' small pieces'); },
      stop: { type: 'slide', need: .99, label: 'Size of the wood pieces', ask: 'Slide to cut the block smaller and smaller.', say: v => v < .99 ? 'The wood still floats.' : '✓ A tiny piece of wood still floats.' } },
    { w: 16, alt: 'A log, a ruler, a wooden spoon, small wood chips and a ball all float.', d: o => { const b = k => Math.sin(o.t * 2.4 + k) * 3; return bg('lab') + R(24, 200 + b(0), 108, 36, 'wood', 17) + E(120, 218 + b(0), 9, 15, 'wax') + R(150, 208 + b(1), 70, 14, 'wood', 2) + L(`M160 ${208 + b(1)}v6M172 ${208 + b(1)}v6M184 ${208 + b(1)}v6M196 ${208 + b(1)}v6M208 ${208 + b(1)}v6`, 1.6) + ball(254, 212 + b(2), 22) + bead(288, 216 + b(3), 7) + bead(304, 218 + b(4), 5) + box(12, 218, 320, 44, 'water', .8) + L('M12 218H332', 2) + L('M12 180V262Q12 266 18 266H326Q332 266 332 262V180', 3) + tag(172, 290, 'all wood, all floating') + tess(364, 176, 'talk', .85) + later(o, .2, () => say(236, 34, ['For a solid thing,', 'what it is made of', 'decides it.'], 360, 130)); } },
    { w: 10, alt: 'The glass marble and the metal key lie at the bottom of the tank.', d: o => bg('lab') + kai(64, 184, 'think') + tank(150, 388, 150, marble(218, 249, 14) + key(316, 250, 1.1)) + tag(218, 290, 'sinks') + tag(316, 290, 'sinks') + later(o, .25, () => say(128, 40, ['They both sink.', 'Are they the same', 'material?'], 70, 136)),
      stop: { type: 'guess', id: 'same', ask: 'Your guess: must two things that sink be the same material?', opts: [['yes', 'Yes'], ['no', 'No']], reply: 'Good. Look closely at them.' } },
    { w: 14, alt: 'A close-up of the glass marble and the metal key.', d: o => bg('lab') + marble(72, 202, 42) + key(206, 204, 2.6) + tag(72, 278, 'glass') + tag(206, 278, 'metal') + tess(346, 190) + cap(['Same result, different materials.']) + later(o, .35, () => say(306, 58, ['One is glass.', 'One is metal.'], 344, 136)) }
  ];

  /* =================================================================
     Episode 5 · The glaring lamp
     ================================================================= */
  const bulb = (x, y) => R(x - 9, y + 12, 18, 14, 'metal', 2) + E(x, y, 17, 19, '#FFE36E');
  const lampStand = x => E(x, 236, 30, 7, 'metal') + L(`M${x} 234V176`, 6, 'metal') + L(`M${x} 234V176`, 1.6);
  const rays = (x, y, a, b, w = 3.4, c = '#F5B82E') => Array.from({ length: 12 }, (_, i) => { const t = i / 12 * 6.283; return L(`M${x + Math.cos(t) * a} ${y + Math.sin(t) * a}L${x + Math.cos(t) * b} ${y + Math.sin(t) * b}`, w, c); }).join('');
  const openBook = (x, y) => P(`M${x} ${y}Q${x - 24} ${y - 12} ${x - 48} ${y - 2}V${y + 14}Q${x - 24} ${y + 6} ${x} ${y + 18}Q${x + 24} ${y + 6} ${x + 48} ${y + 14}V${y - 2}Q${x + 24} ${y - 12} ${x} ${y}Z`, PAPERW) + L(`M${x} ${y}V${y + 18}M${x - 38} ${y + 2}h26M${x + 12} ${y + 2}h26`, 1.6);
  const woodBox = (x, y, w = 80, h = 86) => R(x - w / 2, y - h, w, h, 'wood', 3) + L(`M${x - w / 2} ${y - h + 12}h${w}M${x - w / 2} ${y - 12}h${w}`, 1.6);
  const torch = (x, y) => R(x - 34, y - 11, 44, 22, 'cup', 5) + P(`M${x + 10} ${y - 11}L${x + 28} ${y - 20}V${y + 20}L${x + 10} ${y + 11}Z`, 'metal') + R(x - 20, y - 15, 12, 6, 'metal', 2);
  const screenAt = (x, y, lit) => R(x - 34, y - 56, 68, 112, '#56627A', 4) + `<circle cx="${x}" cy="${y}" r="27" fill="#FFF3A6" opacity="${lit}"/>` + L(`M${x} ${y + 56}v24M${x - 22} ${y + 80}h44`, 3);
  const beam = (x1, x2, y, h1, h2, o) => `<path d="M${x1} ${y - h1}L${x2} ${y - h2}V${y + h2}L${x1} ${y + h1}Z" fill="#F5B82E" opacity="${o}"/>`;
  const holder = (x, y, f) => (f ? R(x - 9, y - 56, 18, 112, f, 3) : '') + L(`M${x} ${y + 56}v24M${x - 22} ${y + 80}h44M${x - 13} ${y + 58}h26`, 3);
  const TEST = { clear: [GLASS, 'clear plastic', 1, 'Bright screen. <b>Most</b> light gets through.'], frosted: [FROST, 'frosted plastic', .42, 'Dim screen. <b>Some</b> light gets through.'], board: ['wood', 'wooden board', 0, 'Dark screen. <b>No</b> light gets through.'] };
  const speckle = (x, y, w, h, n = 14) => Array.from({ length: n }, (_, i) => dot(x + (i * 37 + i * i * 11) % w, y + (i * 53 + i * i * 7) % h, 1.8, 1.8, '#93A3B8')).join('');
  const tree = (x, y, o = 1) => `<g opacity="${o}">` + R(x - 6, y, 12, 40, 'brown', 2) + E(x, y - 14, 30, 28, 'leaf') + '</g>';
  const THROUGH = [['window glass', 66], ['frosted glass', 200], ['metal tray', 334]];
  const desk = () => R(-6, 244, 412, 70, 'counter');

  const ep5 = [
    { w: 14, alt: 'Kai sits at his desk. A bare lamp glares.', d: o => bg('room', { win: null }) + kai(90, 180, 'ouch') + desk() + openBook(132, 252) + lampStand(236) + bulb(236, 154) + rays(236, 154, 28, 46 + Math.sin(o.t * 6) * 4) + rays(236, 154, 54, 66, 2) + cap(['5 p.m. Reading time.']) + later(o, .3, () => say(108, 48, ['Ow! This lamp', 'is too bright', 'for my eyes.'], 92, 130)) },
    { w: 12, alt: 'Kai lifts a wooden box over the lamp.', d: o => { const q = clamp(o.a); const y = mix(128, 152, q); return bg('room', { win: null }) + kai(126, 180, 'happy') + desk() + openBook(146, 252) + lampStand(266) + bulb(266, 154) + rays(266, 154, 26, 42) + woodBox(228, y - 4, 74, 76) + arm(126, 228, 193, y - 30, 24) + later(o, .25, () => say(126, 50, ['I will cover', 'it with a box!'], 126, 128)); },
      stop: { type: 'guess', id: 'box', ask: 'Your guess: will Kai be able to read?', opts: [['yes', 'Yes'], ['no', 'No']], reply: 'Good. See what happens.' } },
    { w: 20, alt: 'The box covers the lamp and the room is dark.', d: o => bg('room', { win: null }) + kai(90, 180, 'sad') + desk() + openBook(146, 252) + lampStand(236) + woodBox(236, 210) + box(-12, -12, 424, 324, '#1F2A44', .52) + tess(346, 188) + later(o, .15, () => say(92, 36, ['Now I cannot', 'see my book!'], 90, 130)) + later(o, .55, () => say(304, 40, ['Let’s test how', 'much light', 'gets through.'], 344, 134)) },
    { w: 8, alt: 'A torch, a holder for a sheet and a screen.', d: o => { const k = o.s.last, t = TEST[k], p = k ? o.s.p : 0, lit = t ? t[2] * clamp((p - .4) / .5) : 0; let s = bg('lab') + cap(['Same torch, same distances.']);
      s += (k && p > .2 ? beam(84, 186, 154, 16, 30, .5) + (t[2] ? beam(196, 300, 154, 30, 44, .5 * lit) : '') : '') + torch(56, 154) + L('M46 165V266', 4) + holder(190, 154, t && t[0]) + (k === 'frosted' ? speckle(183, 102, 14, 104) : '') + (k === 'clear' ? L('M186 112l8-6M186 136l8-6', 3, '#fff') : '') + screenAt(334, 154, lit);
      return s + tag(58, 290, 'torch') + tag(190, 290, t ? t[1] : 'sheet holder') + tag(334, 290, 'screen'); },
      stop: { type: 'tap', ask: 'Tap each sheet to test it.', items: [['clear', 'Clear plastic'], ['frosted', 'Frosted plastic'], ['board', 'Wooden board']], ms: 1500, reply: { clear: TEST.clear[3], frosted: TEST.frosted[3], board: TEST.board[3] } } },
    { w: 14, alt: 'Three screens side by side: bright, dim and dark.', d: o => bg('lab') + [['clear plastic', 'most light', 1, 50], ['frosted plastic', 'some light', .42, 160], ['wooden board', 'no light', 0, 270]].map(([n, m, lit, x]) => screenAt(x, 184, lit) + tag(x, 116, m) + tag(x, 290, n)).join('') + tess(362, 200, 'talk', .75) + later(o, .2, () => say(280, 20, ['Most, some or', 'no light. That is', 'a property too.'], 360, 158)) },
    { w: 8, alt: 'Sheets of tracing paper in front of a torch and a screen.', d: o => { const v = o.s.v || 0, n = 1 + Math.round(v * 7), lit = Math.max(.05, 1 - n * .12); let s = bg('lab') + cap(['Add more sheets.']) + beam(84, 176, 154, 16, 30, .5) + beam(212, 300, 154, 30, 44, .5 * lit) + torch(56, 154) + L('M46 165V266', 4) + screenAt(334, 154, lit);
      for (let i = 0; i < n; i++) s += R(191.5 - (n - 1) * 2.5 + i * 5, 98, 5, 112, FROST, 1);
      return s + L('M194 210v56M172 266h44', 3) + tag(58, 290, 'torch') + tag(194, 290, n === 1 ? '1 sheet' : n + ' sheets') + tag(334, 290, 'screen'); },
      stop: { type: 'slide', need: .99, label: 'Number of sheets', ask: 'Slide to add more sheets.', say: v => v < .99 ? 'The screen gets dimmer.' : '✓ Thicker means less light. In a fair test, keep the thickness the same.' } },
    { w: 8, alt: 'Window glass, frosted glass and a metal tray, each held in front of a tree.', d: o => { const n = o.s.res ? Math.min(o.s.n || 0, 2) : -1; let s = bg('lab') + cap(['How much light gets through?']);
      THROUGH.forEach(([name, x], j) => { s += tree(x, 164); if (j === 0) s += `<rect x="${x - 48}" y="96" width="96" height="140" fill="#DDF1FA" opacity=".28"/>` + L(`M${x - 48} 96h96v140h-96z`, 3) + L(`M${x - 36} 122l18-16M${x - 36} 144l32-28`, 3, '#fff'); else if (j === 1) s += `<rect x="${x - 48}" y="96" width="96" height="140" fill="#EDF2F5" opacity=".8"/>` + L(`M${x - 48} 96h96v140h-96z`, 3) + speckle(x - 42, 102, 86, 128, 34); else s += R(x - 48, 96, 96, 140, 'metal', 16) + R(x - 38, 108, 76, 116, 'none', 10);
        s += tag(x, 288, name) + (j === n ? L(`M${x - 58} 86h116v156h-116z`, 4, 'heat') : ''); });
      return s; },
      stop: { type: 'rounds', ask: 'How much light gets through?', rounds: [
        { q: 'Window glass: most, some or none?', opts: ['Most', 'Some', 'None'], ans: 0, why: 'You can see the tree clearly. Most light gets through.' },
        { q: 'Frosted glass: most, some or none?', opts: ['Most', 'Some', 'None'], ans: 1, why: 'The tree is not clear. Some light gets through.' },
        { q: 'Metal tray: most, some or none?', opts: ['Most', 'Some', 'None'], ans: 2, why: 'You cannot see the tree at all. No light gets through.' }] } },
    { w: 10, alt: 'Three lamp shades to choose from: clear plastic, frosted plastic and a wooden box.', d: o => bg('room', { win: null }) + kai(64, 180, 'think') + desk() + P('M136 250L150 188H186L200 250Z', GLASS) + L('M152 204l8-10', 3, '#fff') + P('M214 250L228 188H264L278 250Z', FROST) + speckle(230, 196, 34, 50) + woodBox(334, 250, 66, 66) + tag(168, 278, 'clear') + tag(246, 278, 'frosted') + tag(334, 278, 'wooden box') + later(o, .25, () => say(92, 52, ['Which shade', 'lets me read?'], 68, 130)),
      stop: { type: 'guess', id: 'shade', ask: 'Your guess: pick the best shade.', opts: [['clear', 'Clear plastic'], ['frosted', 'Frosted plastic'], ['box', 'Wooden box']], reply: 'Good. Let’s try it.' } },
    { w: 16, alt: 'A frosted plastic shade gives a soft light. Kai reads his book.', d: o => bg('room', { win: null }) + `<ellipse cx="226" cy="200" rx="${130 * clamp(o.a * 1.4)}" ry="96" fill="#FFF3A6" opacity=".55"/>` + kai(90, 180, 'happy') + desk() + openBook(146, 252) + lampStand(250) + bulb(250, 154) + `<path d="M212 190L228 128H272L288 190Z" fill="#EDF2F5" opacity=".86"/>` + L('M212 190L228 128H272L288 190Z', 2.4) + speckle(230, 138, 40, 46) + cap(['Use only a shade made for the lamp.']) + later(o, .4, () => say(102, 50, ['Soft light.', 'Now I can read!'], 92, 130)) }
  ];

  /* =================================================================
     Episode 6 · Camp tomorrow
     ================================================================= */
  const grass = (x, y, n) => Array.from({ length: n }, (_, i) => L(`M${x + i * 12} ${y}l-4-14M${x + i * 12} ${y}l3-18M${x + i * 12} ${y}l8-11`, 2, '#3F8A3A')).join('');
  const plank = (x, y, s = 1) => G(x, y, s, P('M-30-78H30V60H-30Z', 'wood') + P('M30-78L42-86V52L30 60Z', 'wood') + P('M-30-78L-18-86H42L30-78Z', 'wood') + L('M-14-70V50M8-60Q14-10 8 44', 1.6));
  const JOBS = [['Kai sits on it', 'strong', 'Strong', 1], ['Kai rolls it up', 'flexible', 'Flexible', 2], ['The grass is wet', 'waterproof', 'Waterproof', 0]];
  function card(filled) {
    let s = R(56, 66, 250, 204, PAPERW, 8) + TX(181, 92, 'The job needs', 17);
    JOBS.forEach(([what, prop], j) => { const y = 108 + j * 52; s += R(68, y, 36, 36, PAPERW, 4) + (filled > j ? tick(86, y + 28, 1) : '') + TX(116, y + 14, filled < 0 ? '' : what, 14, { a: 'start' }) + TX(116, y + 34, filled > j ? prop : '______', 17, { a: 'start', c: 'heat' }); });
    return s;
  }
  const MATS4 = [['board', 'wooden board', 'wood', [1, 0, 0]], ['cotton', 'cotton sheet', 'purple', [1, 1, 0]], ['paper', 'paper', PAPERW, [0, 1, 0]], ['plastic', 'plastic sheet', 'plastic', [1, 1, 1]]];
  function table4(on, y0 = 138) {
    const rh = 31; let s = R(14, y0, 372, rh * 5, PAPERW, 6); for (let r = 1; r < 5; r++) s += L(`M14 ${y0 + r * rh}h372`, 1.8);
    ['holds', 'rolls', 'stays dry'].forEach((c, k) => { s += L(`M${158 + k * 76} ${y0}v${rh * 5}`, 1.8) + TX(196 + k * 76, y0 + 21, c, 14); });
    MATS4.forEach(([k, n, f, v], r) => { const y = y0 + (r + 1) * rh; s += R(22, y + 7, 20, 17, f, 3) + TX(48, y + 21, n, 14, { a: 'start' }); if (on[k]) v.forEach((ok, c) => { if (on[k] > (c + 1) / 3.5) s += tick(196 + c * 76, y + 25, ok); }); });
    return s;
  }
  function tests(k, p) {
    let s = tag(66, 122, 'weight') + tag(200, 122, 'roll') + tag(334, 122, 'water');
    if (!k) return s + R(34, 82, 64, 9, 'metal', 2) + R(168, 82, 64, 9, 'metal', 2) + R(302, 82, 64, 9, 'metal', 2);
    const [, , f, v] = MATS4.find(m => m[0] === k), a = clamp(p * 3), b = clamp(p * 3 - 1), c = clamp(p * 3 - 2);
    /* weight */
    s += R(24, 96, 8, 14, 'metal', 2) + R(100, 96, 8, 14, 'metal', 2);
    if (!v[0] && a >= 1) s += P('M28 90L62 100L56 92Z', f) + P('M104 90L72 100L76 92Z', f) + R(54, 84, 24, 18, 'metal', 3);
    else s += R(26, 90, 80, 8, f, 2) + R(54, mix(38, 72, a), 24, 18, 'metal', 3) + L(`M60 ${mix(38, 72, a)}q6-9 12 0`, 3);
    /* roll */
    const roll = v[1] && b > 0;
    s += roll ? R(mix(168, 196, b), 86, Math.max(6, mix(64, 26, b)), 8, f, 2) + (b > .3 ? E(mix(168, 196, b) + Math.max(6, mix(64, 26, b)), 82, 6 + 8 * b, 6 + 8 * b, f) + L(`M${mix(168, 196, b) + Math.max(6, mix(64, 26, b))} 82q6-4 3 3t-8 1`, 1.6) : '') : R(168, 86, 64, 9, f, 2) + (b > .5 ? tag(200, 60, 'will not roll', 'heat') : '');
    /* water */
    s += R(300, 88, 68, 14, f, 3) + (c < .4 ? drop(334, mix(44, 80, c / .4), .9) : v[2] ? dome(334, 86, .9) : puddle(334, 95, 10 + 20 * c, 3 + 4 * c, .95));
    return s;
  }
  const RESULT = { board: 'Wooden board: holds the load. Will not roll. Soaks up water.', cotton: 'Cotton: holds. Rolls. Soaks up water.', paper: 'Paper: tears under the load. Rolls. Soaks up water.', plastic: 'Plastic: holds. Rolls. Water stays on top.' };
  const mini = (x, y, b) => R(x - 30, y - 28, 60, 56, PAPERW, 8) + G(x, y, 1, b);

  const ep6 = [
    { w: 16, alt: 'Kai packs a bag. A picture shows wet grass.', d: o => bg('room', { win: null }) + R(230, 74, 144, 104, '#DDF1FA', 4) + box(233, 150, 138, 26, 'leaf') + grass(242, 172, 11) + [[252, 112], [288, 98], [322, 120], [354, 102]].map(p => drop(p[0], p[1] + (o.t * 14) % 26, .6)).join('') + tag(302, 196, 'wet grass') + kai(84, 176, 'think') + arm(84, 224, 160, 228, 14) + bag(182, 268, 'cup', 1.2) + cap(['8 p.m. Camp tomorrow.']) + later(o, .3, () => say(122, 44, ['I need a sheet', 'to put on the', 'wet grass.'], 90, 128)) },
    { w: 12, alt: 'Kai hugs a thick wooden board.', d: o => bg('room', { win: 272 }) + kai(120, 182, 'happy') + plank(186, 208) + arm(120, 230, 196, 224, 26) + E(196, 224, 7, 7, 'skin') + tess(344, 188) + later(o, .25, () => say(124, 44, ['I will take', 'a wooden board.', 'It is strong!'], 120, 134)),
      stop: { type: 'guess', id: 'board', ask: 'Your guess: is the board the best choice?', opts: [['yes', 'Yes'], ['no', 'No']], reply: 'Good. Now check the job.' } },
    { w: 8, alt: 'An empty job card with three boxes.', d: o => bg('lab') + card(-1) + tess(352, 196, 'talk', .9) + later(o, .2, () => say(300, 10, ['First list what', 'the job needs.'], 352, 144)) },
    { w: 8, alt: 'The job card: Kai sits on it, rolls it up, and the grass is wet.', d: o => { const r = o.s.res || []; let n = 0; while (r[n] !== undefined) n++; return bg('lab') + cap(['What must the sheet do?']) + card(n) + kai(354, 180, n >= 3 ? 'happy' : 'think', { s: .85 }); },
      stop: { type: 'rounds', ask: 'Which property does it need?', rounds: JOBS.map(([what, , , ans], j) => ({ q: what + '. Which property does it need?', opts: ['Waterproof', 'Strong', 'Flexible'], ans, why: ['It must hold his weight without breaking.', 'It must bend without breaking.', 'It must not soak up water.'][j] })) } },
    { w: 6, alt: 'A wooden board, a cotton sheet, paper and a plastic sheet are tested with a weight, a roller and a dropper.', d: o => { const on = o.s.on || {}, seen = {}; for (const k in on) seen[k] = k === o.s.last ? o.s.p : 1;
      return bg('lab') + cap(['Test every one.']) + (o.s.last ? tag(300, 26, MATS4.find(m => m[0] === o.s.last)[1]) : '') + tests(o.s.last, o.s.p || 0) + table4(seen) + MATS4.map(([k], r) => { hit(14, 169 + r * 31, 372, 31, k); return ''; }).join(''); },
      stop: { type: 'tap', ask: 'Tap each material to run all three tests.', items: MATS4.map(([k, n]) => [k, n[0].toUpperCase() + n.slice(1)]), ms: 2600, reply: RESULT } },
    { w: 8, alt: 'The full table of ticks. Only the plastic sheet has three ticks.', d: o => bg('lab') + table4({ board: 1, cotton: 1, paper: 1, plastic: 1 }) + tess(350, 60, 'talk', .9) + later(o, .2, () => say(218, 24, ['Now read across.'], 320, 68)),
      stop: { type: 'guess', id: 'all', ask: 'Which has a tick for every property?', opts: [['board', 'Board'], ['cotton', 'Cotton'], ['paper', 'Paper'], ['plastic', 'Plastic']], reply: 'Count the ticks. Plastic has all three.' } },
    { w: 12, alt: 'Kai rolls up the plastic sheet and puts it into his bag.', d: o => { const q = clamp(o.a); return bg('room', { win: 20 }) + kai(100, 178, 'happy') + R(mix(128, 196, q), 218, mix(84, 16, q), 12, 'plastic', 3) + E(mix(212, 212, q), 218, 8 + 16 * q, 8 + 16 * q, 'plastic') + L(`M212 ${218}q${10 * q} ${-6 * q} ${4 * q} ${8 * q}t${-12 * q} 0`, 2) + arm(100, 226, mix(130, 188, q), 222, 16) + bag(256, 272, 'cup', 1.2) + tess(346, 188) + later(o, .35, () => say(284, 56, ['One missing tick', 'and it will not do.'], 342, 136)); } },
    { w: 16, alt: 'Small pictures from all six episodes. Kai is ready for camp.', d: o => bg('lab') + mini(206, 98, G(0, 0, .7, OBJ.bowl())) + mini(276, 98, drop(0, 2, 1.6)) + mini(346, 98, bag(0, 22, PAPERW, .5)) + mini(206, 166, ball(0, -4, 17) + L('M-24 10q12-8 24 0t24 0', 3, '#6DB7DD')) + mini(276, 166, rays(0, 0, 14, 22, 2.6) + bulb(0, -2)) + mini(346, 166, P('M-22 20L0-20L22 20Z', 'plastic') + L('M0-20V20', 2)) + kai(78, 204, 'happy') + bag(152, 274, 'cup', .9) + tess(356, 232, 'happy', .75) + cap(['Choose a material for the', 'properties the job needs.']) + later(o, .45, () => say(84, 90, ['I am ready', 'for camp!'], 78, 156)) }
  ];

  /* ---------- sprint pictures, about 80 x 70 around 0,0 ---------- */
  const ART = {
    cork: () => P('M-14-26H14L10 26H-10Z', 'shirt') + E(0, -26, 14, 5, 'shirt') + L('M-5-10h2M4 4h2M-3 14h2', 3),
    ruler: () => G(0, 0, 1, R(-42, -10, 84, 20, 'wood', 3) + L('M-32-10v8M-20-10v8M-8-10v8M4-10v8M16-10v8M28-10v8', 1.8), -18),
    wspoon: () => G(0, 0, 1, R(-5, -8, 10, 40, 'wood', 5) + E(0, -20, 14, 19, 'wood'), 35),
    foam: () => P('M-30-12H20V26H-30Z', PAPERW) + P('M20-12L34-24V14L20 26Z', PAPERW) + P('M-30-12L-16-24H34L20-12Z', PAPERW) + speckle(-26, -6, 42, 28, 9),
    door: () => R(-24, -36, 48, 72, 'wood', 3) + R(-15, -28, 30, 24, 'none', 2) + R(-15, 4, 30, 24, 'none', 2) + E(16, 2, 3.5, 3.5, 'metal'),
    coin: () => E(0, 0, 28, 28, 'metal') + E(0, 0, 20, 20, 'none') + TX(70, 66, '1', 22),
    key: () => key(-6, 0, 1.6),
    marble: () => marble(0, 0, 26),
    brick: () => brick(0, 0, 1.3),
    tile: () => R(-30, -30, 60, 60, 'pink', 3) + L('M-30 0H30M0-30V30', 2, '#fff'),
    pane: () => R(-30, -32, 60, 64, GLASS, 3) + L('M-20-14l16-12M-20 4l32-24', 3, '#fff'),
    wrap: () => R(-38, -18, 34, 36, 'metal', 16) + P('M-20-18H30Q38 0 30 18H-20Z', GLASS) + L('M0-8l14-8M6 6l14-8', 3, '#fff'),
    lens: () => E(0, 0, 30, 24, GLASS) + L('M30-2h12M-30-2h-12', 4) + L('M-16-6q6-10 18-10', 3, '#fff'),
    frosted: () => R(-30, -32, 60, 64, FROST, 3) + speckle(-26, -28, 52, 56, 22),
    tracing: () => P('M-26-32H16L28-20V32H-26Z', FROST) + P('M16-32V-20H28Z', PAPERW) + L('M-16-14q10-10 20 0t18 0', 2, '#93A3B8'),
    folder: () => P('M-32-22H-10L-4-30H32V30H-32Z', FROST) + R(-32, -12, 64, 42, FROST, 3) + speckle(-26, -6, 52, 30, 14),
    tray: () => R(-42, -22, 84, 44, 'metal', 14) + R(-32, -14, 64, 28, 'none', 8),
    swing: () => L('M-30-34H30', 5) + [-18, 18].map(x => [0, 1, 2, 3, 4].map(i => `<ellipse cx="${x}" cy="${-26 + i * 9}" rx="${i % 2 ? 2 : 4.5}" ry="7" fill="none" stroke="${INK}" stroke-width="2.6"/>`).join('')).join('') + R(-26, 14, 52, 10, 'wood', 3),
    bench: () => R(-40, -8, 80, 12, 'wood', 3) + R(-32, 4, 10, 28, 'metal', 2) + R(22, 4, 10, 28, 'metal', 2) + [-24, 0, 24].map(x => E(x, -22, 8, 8, 'skin') + R(x - 7, -15, 14, 8, 'shirt', 3)).join(''),
    belt: () => R(-42, -8, 84, 16, 'brown', 5) + R(-14, -13, 26, 26, 'none', 4) + L('M-2 0h16', 4) + dot(24, 0, 2.5, 2.5, INK) + dot(34, 0, 2.5, 2.5, INK),
    sole: () => P('M-36 4C-38-14-10-18 6-6S36-22 40-8S20 18-6 18S-35 18-36 4Z', 'rubber') + L('M-22-4l6 16M-8-6l6 18M22-12l6 14', 2, '#fff'),
    raincoat: () => P('M-14-24H14L34-2L24 8L16-2V32H-16V-2L-24 8L-34-2Z', 'plastic') + P('M-12-24Q0-44 12-24Q0-12-12-24Z', 'plastic') + drop(-34, -26, .7) + drop(34, -28, .7),
    glove: () => P('M-16 32V0L-28-12Q-30-22-20-20L-14-14V-28Q-9-38-4-28V-14V-34Q1-44 6-34V-14V-30Q11-40 16-30V32Z', 'shirt') + L('M-16 22H16', 2) + drop(32, 18, .8),
    towel: () => towelShape(0, -4, .78),
    wipe: () => puddle(16, 20, 26, 9) + P('M-36-4Q-20-24 2-14T20 8Q4 24-14 16T-36-4Z', 'purple') + L('M-22-6q14-8 28 4', 2, '#fff')
  };

  const see = l => l.map(n => n - 1);   /* panel numbers as in the script */
  PSLE.Comic.run({
    page: 'P3-materials-comic', key: 'materials-comic', cover: 'Pick an episode. Start from episode 1, or go to the one you need.',
    episodes: [
      { time: '7 a.m.', title: 'What is it made of?', thumb: 0, panels: ep1, qs: ['q1', 'q2', 'q3', 'q4'], see: see([3, 6, 8, 7]), key: 'An <b>object</b> is a thing. A <b>material</b> is what it is made of.' },
      { time: '8 a.m.', title: 'The wet walk', thumb: 2, panels: ep2, qs: ['q5', 'q6', 'q7', 'q8'], see: see([9, 6, 5, 9]), key: '<b>Waterproof</b> does not soak up water. <b>Absorbent</b> soaks it up. Choose what the job needs.' },
      { time: '12 noon', title: 'The torn bag', thumb: 0, panels: ep3, qs: ['q9', 'q10', 'q11', 'q12'], see: see([8, 7, 6, 3]), key: '<b>Strong</b> holds a load without breaking. <b>Flexible</b> bends without breaking. Test each one.' },
      { time: '3 p.m.', title: 'The ball in the pond', thumb: 0, panels: ep4, qs: ['q13', 'q14', 'q15', 'q16'], see: see([5, 3, 3, 9]), key: 'Whether a solid thing <b>floats</b> or <b>sinks</b> depends on what it is made of, not on how big or heavy it is.' },
      { time: '5 p.m.', title: 'The glaring lamp', thumb: 0, panels: ep5, qs: ['q17', 'q18', 'q19', 'q20'], see: see([5, 4, 7, 9]), key: 'A material lets <b>most</b>, <b>some</b> or <b>no light</b> through. Choose what the job needs.' },
      { time: '8 p.m.', title: 'Camp tomorrow', thumb: 0, panels: ep6, qs: ['q21', 'q22', 'q23', 'q24'], see: see([6, 4, 8, 7]), key: 'List every property the job needs. Then pick the material that has <b>all</b> of them.' }
    ],
    sprint: { title: 'Material sprint', lead: 'Sort the cards. Three levels.', art: k => ART[k](), decks: [
      { name: '1 · Floats or sinks?', groups: ['Floats', 'Sinks'], why: ['This material floats.', 'This material sinks.'], cards: [['a cork', 'from a bottle', 0, 'cork'], ['a ruler', 'made of wood', 0, 'ruler'], ['a spoon', 'made of wood', 0, 'wspoon'], ['a block', 'made of Styrofoam', 0, 'foam'], ['a door', 'made of wood', 0, 'door'], ['a coin', 'made of steel', 1, 'coin'], ['a key', 'made of metal', 1, 'key'], ['a marble', 'made of glass', 1, 'marble'], ['a brick', 'from a wall', 1, 'brick'], ['a tile', 'made of ceramic', 1, 'tile']] },
      { name: '2 · How much light?', groups: ['Most', 'Some', 'None'], why: ['You can see clearly through it.', 'Light gets through, but the view is not clear.', 'It blocks all the light.'], cards: [['window glass', 'clear', 0, 'pane'], ['food wrap', 'clear', 0, 'wrap'], ['a lens', 'from spectacles', 0, 'lens'], ['frosted glass', 'in a door', 1, 'frosted'], ['tracing paper', 'one sheet', 1, 'tracing'], ['a folder', 'frosted plastic', 1, 'folder'], ['a door', 'made of wood', 2, 'door'], ['a tray', 'made of metal', 2, 'tray'], ['a brick', 'from a wall', 2, 'brick']] },
      { name: '3 · Which property does the job use?', groups: ['Strong', 'Flexible', 'Waterproof', 'Absorbent'], why: ['It must hold a load without breaking.', 'It must bend without breaking.', 'It must not soak up water.', 'It must soak up water.'], cards: [['a chain', 'holding a swing', 0, 'swing'], ['a bench leg', 'holding three people', 0, 'bench'], ['a belt', 'going round a waist', 1, 'belt'], ['a shoe sole', 'bending as you walk', 1, 'sole'], ['a raincoat', 'in the rain', 2, 'raincoat'], ['a washing-up glove', 'in the sink', 2, 'glove'], ['a towel', 'after a bath', 3, 'towel'], ['a cloth', 'wiping a spill', 3, 'wipe']] }] }
  });
})();

// Volt Labs, episode 21: "Rent Is Due" (length_test: current). On the landing outside the landlord's door, Vera in a pair of
// spinning hypno goggles (a dial box on a cord in her hand): "Rent is due. So I built hypno goggles!" Cleo: "Or we could just pay
// it." "Pay? Like a peasant?" She knocks; the landlord opens: "Rent's due Friday. What's with the goggles?" "Look deep into my
// goggles... You will forget all the rent we owe!" Spirals swim in his glasses: "I forget... all the rent you owe." "It works!"
// Cleo: "Also, fix the hot water." "I fix... the hot water." Vera, greedy: "And bow to Queen Vera!" The goggles fizz and pop (a
// lens springs out on a coil). He snaps awake: "Queen who? Rent. Friday." "Just this month?" "What else would you owe?" Cleo:
// "Nothing at all." He shuts the door. Tail, on the lab's board: a cardigan sleeve chalks circle 22 round PAY RENT, Cleo wipes the
// lot and draws circle 1.
// Script: channel/scripts/VL21_rent_is_due.md. Look 2 (TL.LOOK = 2, TL.ACT, SHOT2 cameras; vmkit.js how-to). Original season-1 style.
// Camera/lighting (channel/CAMERA_LIGHTING.md, the VL18 engine): a pinhole camera with parallax over four depth planes (the landing:
// the city at dusk through the stair window / the wallpapered wall, the landlord's door and the landlord / the cast behind the
// banister / a blurred newel post and a fern in front), drawings on 2s under a camera that moves every frame, a cool top rim and a
// warm key on the cast, bloom on the sconces, the goggles and the doorway, a light vignette and a fixed-seed grain. The landing,
// the landlord, the goggles' lenses and the board's circles are drawn here; Vera and Cleo are channel/brand/lab.js (unchanged; the
// goggles' lens fill is swapped for the hypno lens below). Deterministic: render(t) draws frame t; window.EV lists the sound cues.
'use strict';
const cv = document.getElementById('c'), OUT = cv.getContext('2d', { alpha: false });
const SC = document.createElement('canvas'); SC.width = W; SC.height = H;
const c = SC.getContext('2d', { alpha: false });
const DUR = TL.DUR; window.DUR = DUR;
const V = Object.fromEntries(TL.VO.map(v => [v.id, v]));
V.L1.s0 = -.1;                                     // the first caption is up on frame 1 (the hook reads with the sound off)
const smooth = (a, b, t) => ease(clamp((t - a) / (b - a)));
const bump = (a, b, c2, d, t) => smooth(a, b, t) * (1 - smooth(c2, d, t));
const ON2 = t => Math.floor(t * 12 + 1e-6) / 12;
VERA.x = 345; CLEO.x = 735;                        // the landlord's door between them, behind the banister
const S = 190, K9 = S / 100, VX = VERA.x, CX = CLEO.x;
const shotT = n => TL.SHOTS.find(s => s[0] === n);
const hash = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
function w2(k, word) { const v = TL.W[k + ':' + word]; if (v == null) throw new Error('no word cue ' + k + ':' + word); return v; }
const lr = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) });
const endOf = k => V[k].t + V[k].dur;

// ---------------------------------------------------------------- indoor light: warm sconces, a cool top rim from the stair window
K2.LIGHT.vl = Object.assign({}, K2.LIGHT.vl, {
  rims: { left: [[-.6, -.78], '#dfe8ff', .26], right: [[-.6, -.78], '#dfe8ff', .26] },
  amb: ['#6a3a2a', .05], vig: .32, fall: .16, haze: ['#2a1418', .14], shade: '#c9bfd6',
});

// ---------------------------------------------------------------- the pinhole camera: one world per set, four depth planes (VL18)
const REF = { x: 540, y: 1000 }, D0 = 1600, FOC = 1.65 * D0;
const ZD = { far: 420, mid: 140, cast: 0, fg: -300 };
function plane(cam, zd) {
  const Dc = FOC / cam.z, d = Dc + zd; if (d < 200) return null;
  const sz = FOC / d, k = (D0 + zd) / D0, Z = sz * k;
  return { Z, ex: 540 + sz * (REF.x * (1 - k) - cam.x), ey: 960 + sz * (REF.y * (1 - k) - cam.y), sz };
}
const setPlane = (g, P) => g.setTransform(P.Z, 0, 0, P.Z, P.ex, P.ey);
function coc(cam, zd) {
  const a = plane(cam, zd), b = plane(cam, 0); if (!a) return 0;
  return Math.min(26, .8 * 27 * Math.abs(a.Z - b.Z) / Math.max(.6, b.Z));
}
const KM = (D0 + ZD.mid) / D0;
const camMid = (X, Y, z0, z1) => [KM * X + REF.x * (1 - KM), KM * Y + REF.y * (1 - KM), z0, z1];   // aim at a point on the mid plane

// ---------------------------------------------------------------- cameras: [x, y, zoom at start, zoom at end]; .k = keyed moves
const LX = 540, LY = 860, LS = 160;                                              // the landlord (mid plane): x, head centre, scale
const CAM = {
  OPEN: [540, 1010, 1.85, 1.9],                                                  // frame 1: the goggles spinning, the dial box, Cleo, the notice
  GOGGLES: [385, 880, 4.0, 4.3],                                                 // INSERT: the spirals, her grin, the box in her hand
  CLEO_CU: SHOT2.cu('CLEO', { eyeAt: 760, dx: -30 }),                            // "Or we could just pay it."
  VERA_CU: SHOT2.cu('VERA', { fill: .42, dx: 40, eyeAt: 760 }),                  // "Pay? Like a peasant?"
  KNOCK: camMid(560, 840, 2.3, 2.38),                                            // INSERT: the door, her fist, three knocks
  LORD_MED: [540, 990, 1.45, 1.5],                                               // the door opens: the three of them
  VERA_PUSH: SHOT2.push(SHOT2.cu('VERA', { fill: .46, dx: 20, eyeAt: 780 }), .2),// "Look deep into my goggles..."
  LORD_CU: camMid(LX, 850, 3.0, 3.25),                                           // "You will forget..." the spirals take him
  LORD_ECU: camMid(LX, 846, 4.2, 4.45),                                          // "I forget... all the rent you owe."
  TWO: SHOT2.two('VERA', 'CLEO', { eyeAt: 820, fill: .95 }),                     // "It works!"
  CLEO_CU2: SHOT2.cu('CLEO', { eyeAt: 780, fill: .5, push: 0 }),                 // "Also, fix the hot water."
  LORD_OTS: camMid(565, 880, 2.4, 2.5),                                          // "I fix... the hot water." (her head blurred, lower left)
  VERA_CU2: SHOT2.cu('VERA', { fill: .44, dx: 50, eyeAt: 800 }),                 // "And bow to Queen Vera!" the goggles pop
  LORD_CU2: camMid(LX, 850, 3.15, 3.05),                                         // "Queen who? Rent. Friday."
  VERA_MED: SHOT2.med('VERA', { dx: 110, eyeAt: 620, fill: .3 }),                // "Just this month?"
  LORD_MED2: camMid(LX, 900, 2.0, 2.08),                                         // "What else would you owe?"
  END: SHOT2.two('VERA', 'CLEO', { eyeAt: 1000, fill: .95 }),                    // "Nothing at all." the door shuts
  BOARD: [270, 297, 2.25, 2.3],                                                  // the lab's board under the end card
};
const SET = n => n === 'BOARD' ? 'lab' : 'hall';
const CASTLESS = new Set(['KNOCK', 'LORD_CU', 'LORD_ECU', 'LORD_OTS', 'LORD_CU2', 'LORD_MED2']);   // reverse cheats: the girls are behind the lens
const shotOf = t => { for (const s of TL.SHOTS) if (t >= s[1] && t < s[2]) return s; return TL.SHOTS[TL.SHOTS.length - 1]; };
const KH = [TL.KN1, TL.KN1 + .21, TL.KN1 + .44];                                 // the knocks (the sample's three hits)
function shake(t) {
  let a = 0;
  for (const [t0, m] of [[KH[0], 3], [KH[1], 3], [KH[2], 3.5], [TL.POP, 8], [TL.BUTTON, 4]]) if (t >= t0 && t < t0 + .3) a = Math.max(a, m * (1 - (t - t0) / .3));
  return [a * Math.sin(t * 93), a * .7 * Math.cos(t * 71)];
}
function camAt(t) {
  const sh = shotOf(t), n = sh[0], C = CAM[n], sk = (t - sh[1]) / Math.max(.01, sh[2] - sh[1]), [jx, jy] = shake(t);
  return { n, sh, x: C[0] + jx, y: C[1] + jy, z: lerp(C[2], C[3], ease(clamp(sk))) };
}

// ---------------------------------------------------------------- toon helpers kept apart from the rig (the audit never takes them for arms)
function rTube(g, pts, w, fill, shade) {
  const run = () => { g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 4) g.quadraticCurveTo(pts[i], pts[i + 1], pts[i + 2], pts[i + 3]); };
  g.lineCap = 'round'; g.lineJoin = 'round';
  run(); g.lineWidth = w + TOON.LW * 2; g.strokeStyle = TOON.ink; g.stroke();
  run(); g.lineWidth = w; g.strokeStyle = fill; g.stroke();
  if (shade) { run(); g.lineWidth = w * .34; g.strokeStyle = shade; g.save(); g.translate(w * .2, w * .08); g.stroke(); g.restore(); }
}
function blobs(g, list, fill, shade, lw = TOON.LW) {            // a puffy union of circles: one outline around all, a shaded underside
  g.save(); g.lineWidth = lw * 2; g.strokeStyle = TOON.ink;
  for (const [x, y, r] of list) { g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.stroke(); }
  g.fillStyle = fill; for (const [x, y, r] of list) { g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.fill(); }
  if (shade) {
    g.beginPath(); for (const [x, y, r] of list) { g.moveTo(x + r, y); g.arc(x, y, r, 0, 6.2832); } g.clip();
    g.fillStyle = shade; for (const [x, y, r] of list) { g.beginPath(); g.arc(x + r * .12, y + r * .42, r * .82, 0, 6.2832); g.fill(); }
    g.fillStyle = fill; for (const [x, y, r] of list) { g.beginPath(); g.arc(x - r * .1, y - r * .16, r * .8, 0, 6.2832); g.fill(); }
  }
  g.restore();
}
function puff(g, x, y, r, a, col = '#d9dce6') {               // one soft smoke puff
  if (a <= 0 || r <= 0) return;
  g.save(); g.globalAlpha = a; blobs(g, [[x - r * .45, y + r * .1, r * .62], [x + r * .4, y + r * .05, r * .66], [x, y - r * .3, r * .7]], col, '#aeb3c2', 3); g.restore();
}
const GLOWS = [];
function glow(g, x, y, r, col) { const T = g.getTransform(); GLOWS.push([T.a, T.e, T.f, x, y, r, col]); }
// a two-armed hypno spiral (centre x, y; radius r; turned rot), clipped by the caller
function spiral(g, x, y, r, rot, col, lw) {
  g.save(); g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round';
  for (const arm of [0, Math.PI]) {
    g.beginPath();
    for (let i = 0; i <= 60; i++) { const q = i / 60, a = rot + arm + q * 9.4, rr = r * q; g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    g.stroke();
  }
  g.restore();
}

// ---------------------------------------------------------------- the hypno goggles: lab.js draws plain goggles (o.goggles); their lens
// fill is swapped here for a spinning spiral lens, and after the pop for a burnt, cracked one (one lens springs out on a coil)
const GOG = { i: 0, t: 0, spin: 2, burnt: false, pop: 0, spark: 0 };
const LENS_FILL = 'rgba(190,255,120,.55)';
const _tShape = tShape;
tShape = function (g, fill, path, lw) {
  if (fill !== LENS_FILL) return _tShape(g, fill, path, lw);
  const sx = GOG.i++ % 2 ? 1 : -1, cx = sx * 18, cy = -222;
  if (GOG.burnt) {
    const ext = sx > 0 ? GOG.pop : 0;
    if (ext > 0) {                                            // the right lens on its coil, bobbing out towards the lens
      const ox = cx + 34 * ext, oy = cy - 34 * ext, sc = 1 + .12 * ext;
      g.save(); g.strokeStyle = '#c9cdd8'; g.lineWidth = 2.6; g.beginPath();
      for (let i = 0; i <= 24; i++) { const q = i / 24, px = lerp(cx, ox, q) + Math.sin(q * 6.2832 * 4) * 5, py = lerp(cy, oy, q) + Math.cos(q * 6.2832 * 4) * 3; g[i ? 'lineTo' : 'moveTo'](px, py); }
      g.stroke(); g.restore();
      g.save(); g.translate(ox, oy); g.scale(sc, sc); g.translate(-cx, -cy);
      _tShape(g, '#2b2a2e', path, lw); burnt(g, cx, cy); g.restore();
      return;
    }
    _tShape(g, '#2b2a2e', path, lw); burnt(g, cx, cy); return;
  }
  _tShape(g, '#16301a', path, lw);
  g.save(); g.beginPath(); path(g); g.clip();
  spiral(g, cx, cy, 20, GOG.t * GOG.spin * sx, '#b6ff3b', 3.2);
  g.fillStyle = 'rgba(214,255,150,' + (.12 + .18 * GOG.glow) + ')'; g.fillRect(cx - 20, cy - 16, 40, 32);
  g.restore();
  _tShape(g, null, path, lw);
};
function burnt(g, cx, cy) {
  g.save(); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1.6; g.lineCap = 'round';
  g.beginPath(); g.moveTo(cx - 9, cy - 8); g.lineTo(cx - 1, cy - 1); g.lineTo(cx - 5, cy + 6); g.moveTo(cx - 1, cy - 1); g.lineTo(cx + 9, cy + 2); g.stroke();
  g.restore();
}
function gogState(t) {
  GOG.t = t; GOG.burnt = t >= TL.POP;
  const hyp = smooth(V.L5.t - .2, V.L5.t + .3, t) * (1 - smooth(TL.POP - .01, TL.POP, t));
  GOG.spin = 2.2 + 6 * hyp + 14 * smooth(TL.FIZZ, TL.POP, t);
  GOG.glow = .35 + .65 * hyp;
  const u = t - TL.POP - .04;
  GOG.pop = u < 0 ? 0 : 1 - Math.exp(-u * 5) * Math.cos(u * 26) * .45;
}

// ---------------------------------------------------------------- the dial box on a cord ("HYPNO 3000"): over her hand, a cord to the goggles
function dialBox(g, hx, hy, t, k = 1) {
  const x = hx, y = hy - 8 * K9 * k;                          // the box sits on her fingers
  g.save(); g.translate(x, y); g.scale(k, k);
  const box = gg => gg.roundRect(-46, -64, 92, 64, 12);
  tShape(g, GOG.burnt ? '#3d3a44' : '#5a6078', box, 4); tShade(g, box, GOG.burnt ? '#2a2830' : '#454a60', gg => gg.rect(26, -70, 30, 80));
  tShape(g, GOG.burnt ? '#5a5560' : '#b6ff3b', gg => gg.roundRect(-38, -58, 76, 18, 5), 2.4);
  tText(g, 'HYPNO 3000', 0, -45, 12, TOON.ink, '"Bungee"', 'center', 400);
  tShape(g, '#2b2842', gg => gg.arc(-14, -20, 15, 0, 6.2832), 3);
  if (!GOG.burnt) { g.save(); g.beginPath(); g.arc(-14, -20, 13, 0, 6.2832); g.clip(); spiral(g, -14, -20, 14, t * GOG.spin, '#b6ff3b', 2.4); g.restore(); }
  const on = !GOG.burnt && Math.floor(t * 3) % 2 === 0;
  tShape(g, on ? '#ff5a6a' : '#5a2a30', gg => gg.arc(24, -22, 8, 0, 6.2832), 2.4);
  if (on) glow(g, 24, -22, 18, '#ff6a7a');
  if (!GOG.burnt) glow(g, -14, -20, 20 + 14 * GOG.glow, '#b6ff3b');
  g.restore();
  return { x, y: y - 64 * k };
}
function cord(g, a, b, t) {                                    // from the box's top to the goggles' strap at her right temple
  g.save(); g.lineCap = 'round';
  const mx = (a.x + b.x) / 2 + 40, my = Math.max(a.y, b.y) + 30 + 6 * Math.sin(t * 2);
  for (const [w, col] of [[9, TOON.ink], [4.5, '#3b3f52']]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(a.x, a.y); g.quadraticCurveTo(mx, my, b.x, b.y); g.stroke(); }
  g.restore();
}

// ---------------------------------------------------------------- the rent notice (from VL7), local size 180 x 230
function drawNotice(g, x, y, sc, rot = 0) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(sc, sc);
  tShape(g, '#fbfaf2', gg => gg.rect(-90, -115, 180, 230), 3 / sc);
  tText(g, 'RENT DUE', 0, -80, 30, TOON.ink, '"Bungee"', 'center', 400);
  tText(g, '$1,200', 0, -20, 50, '#c2233a', '"Bungee"', 'center', 400);
  tText(g, 'FRIDAY', 0, 34, 30, TOON.ink, '"Bungee"', 'center', 400);
  for (let i = 0; i < 3; i++) tLine(g, [-64, 62 + i * 11, 64 - (i % 2) * 30, 62 + i * 11], 2.2);
  g.save(); g.translate(28, 96); g.rotate(-.16); g.strokeStyle = '#c2233a'; g.lineWidth = 4; g.strokeRect(-54, -15, 108, 30);
  tText(g, 'FINAL NOTICE', 0, 1, 16, '#c2233a', '"Bungee"', 'center', 400); g.restore();
  for (const [tx, tr] of [[-70, -.5], [70, .5]]) { g.save(); g.translate(tx, -112); g.rotate(tr); g.fillStyle = 'rgba(240,230,190,.85)'; g.fillRect(-22, -8, 44, 16); g.restore(); }
  g.restore();
}

// ---------------------------------------------------------------- the landlord (from VL7): comb-over, thick glasses, mustard cardigan
// drawn waist-up in his doorway at (x, y = head centre); o.mood 'suspicious' | 'dazed' | 'awake' | 'puzzled', o.spiral 0..1 (the
// spirals in his glasses), o.mouth, o.blink, o.rot (a dazed sway), o.jolt (snapping awake). His arms hang by his sides, down behind
// the banister and out of every frame.
function drawLandlord(g, x, y, s, t, o = {}) {
  g.save(); g.translate(x, y + (o.jolt || 0) * -10); g.rotate(o.rot || 0); g.scale(s / 100, s / 100);
  const skin = '#e9b996', skinS = '#d39c78', card = '#c99a3a', cardS = '#a87d26', mood = o.mood || 'suspicious';
  const torso = gg => { gg.moveTo(-70, 420); gg.lineTo(-74, 84); gg.bezierCurveTo(-74, 54, -50, 42, -22, 40); gg.lineTo(22, 40); gg.bezierCurveTo(50, 42, 74, 54, 74, 84); gg.lineTo(70, 420); gg.closePath(); };
  tShape(g, card, torso); tShade(g, torso, cardS, gg => gg.rect(34, 40, 60, 400));
  tShape(g, '#fbf7ff', gg => { gg.moveTo(-18, 44); gg.lineTo(0, 78); gg.lineTo(18, 44); gg.closePath(); }, 2.4);
  tLine(g, [0, 78, 0, 400], 2.4);
  for (const by of [110, 160, 210, 260]) tEllipse(g, 8, by, 4, 4, '#6b4a1c', 1.8);
  for (const sx of [-1, 1]) {                                   // the arms, down by his sides to below the frame
    tTube(g, [sx * 62, 66, sx * 84, 90, sx * 82, 220, sx * 78, 330, sx * 74, 440], 26, card, sx > 0 ? cardS : null);
  }
  const face = gg => gg.ellipse(0, -2, 50, 54, 0, 0, 6.2832);
  tShape(g, '#e9b996', gg => gg.rect(-14, 20, 28, 30), 3);      // neck
  tShape(g, skin, face); tShade(g, face, skinS, gg => gg.ellipse(28, 8, 30, 56, 0, 0, 6.2832));
  g.save(); face(g); g.clip(); g.fillStyle = 'rgba(80,60,60,.18)'; g.fillRect(-50, 18, 100, 40); g.restore();
  for (const [x0, x1] of [[-40, 30], [-38, 34], [-36, 36]]) tCurve(g, x0, -30 + (x1 - 30) * .8, -4, -66 + (x1 - 30), x1, -38 + (x1 - 30) * .6, 2.6, '#6b5a4a');
  for (const sx of [-1, 1]) tShape(g, '#8a7a6a', gg => gg.ellipse(sx * 50, -2, 7, 14, 0, 0, 6.2832), 2.4);
  const sp = o.spiral || 0;
  for (const sx of [-1, 1]) {
    const ex = sx * 20, ey = -8;
    if (sp > .02) {                                             // the hypno spirals fill the lenses
      tEllipse(g, ex, ey, 17, 16, '#f4fbff', 2);
      g.save(); g.beginPath(); g.arc(ex, ey, 17, 0, 6.2832); g.clip(); g.globalAlpha = sp;
      spiral(g, ex, ey, 22, -t * 7 * sx, '#6a2fc0', 5);
      g.restore();
      if (sp > .5) glow(g, ex, ey, 12 * sp, '#c8a0ff');
    } else {
      const wide = mood === 'awake' ? 1.15 : 1, sq = mood === 'suspicious' && sx < 0 ? .55 : 1;
      tEllipse(g, ex, ey, 14 * wide, 12 * wide * sq, '#f4fbff', 3);
      const lk = mood === 'puzzled' ? 0 : -.4;
      g.fillStyle = TOON.ink; g.beginPath(); g.arc(ex + lk * 4, ey + (mood === 'puzzled' ? -2 : 0), mood === 'awake' ? 3.4 : 4.2, 0, 6.2832); g.fill();
      if (o.blink) { tShape(g, skin, gg => gg.ellipse(ex, ey, 15, 13, 0, 0, 6.2832), 0); tLine(g, [ex - 11, ey, ex + 11, ey], 2.6); }
    }
    // the thick glasses rims
    g.save(); g.lineWidth = 7.5; g.strokeStyle = TOON.ink; g.beginPath(); g.arc(ex, ey, 19, 0, 6.2832); g.stroke();
    g.lineWidth = 3.6; g.strokeStyle = '#4a3a52'; g.beginPath(); g.arc(ex, ey, 19, 0, 6.2832); g.stroke(); g.restore();
    g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(ex - 7, ey - 9, 5, 2.6, -.5, 0, 6.2832); g.fill();
    // brows
    if (mood === 'suspicious') tLine(g, sx < 0 ? [ex - 13, -26, ex + 12, -22] : [ex - 12, -36, ex + 13, -32], 5.2);
    else if (mood === 'dazed') tLine(g, [ex - 12, -30, ex + 12, -30], 4.4);
    else if (mood === 'awake') tLine(g, [ex - sx * 12, -36, ex + sx * 13, -26], 5.6);
    else tCurve(g, ex - 13, -32, ex, -40, ex + 13, -33, 5);
    tLine(g, [sx * 50, -10, sx * 39, -9], 3.4);                // the arms of the glasses to the ears
  }
  tLine(g, [-1, -9, 1, -9], 5);                                 // the bridge
  tShape(g, '#e7a07f', gg => gg.ellipse(2, 12, 9, 7, 0, 0, 6.2832), 2.4);
  // a moustache
  tShape(g, '#6b5a4a', gg => { gg.moveTo(-20, 24); gg.quadraticCurveTo(0, 14, 20, 24); gg.quadraticCurveTo(10, 28, 0, 24); gg.quadraticCurveTo(-10, 28, -20, 24); gg.closePath(); }, 2.4);
  const m = o.mouth && o.mouth.a > .06 ? o.mouth.a : 0;
  if (m) talkMouth(g, 0, 34, m, o.mouth.shape, .9);
  else if (mood === 'dazed') { tShape(g, '#5a2030', gg => gg.ellipse(0, 36, 8, 6, 0, 0, 6.2832), 2.6); }
  else if (mood === 'puzzled') tCurve(g, -12, 36, 0, 32, 12, 37, 3.2, TOON.ink);
  else if (mood === 'awake') tLine(g, [-14, 36, 14, 36], 3.6);
  else tCurve(g, -14, 34, 0, 38, 14, 33, 3.2, TOON.ink);
  g.restore();
}
function landState(n, t) {
  const o = { mouth: mouthFor('LANDLORD', t), blink: blinkAt(2, t) };
  const sp = smooth(TL.HYP0 - .05, w2('L6', 'forget') + .1, t) * (1 - smooth(TL.POP, TL.POP + .12, t));
  o.spiral = sp;
  if (t < TL.HYP0) o.mood = 'suspicious';
  else if (t < TL.POP) o.mood = sp > .45 ? 'dazed' : 'suspicious';
  else if (t < V.L14.t - .1) o.mood = 'awake';
  else o.mood = 'puzzled';
  if (o.mood === 'dazed') { o.rot = .05 * Math.sin(t * 2.1); o.blink = false; }
  if (t >= TL.POP && t < TL.POP + .5) o.jolt = Math.sin(clamp((t - TL.POP) / .5) * 3.1416);
  if (o.mood === 'puzzled') o.rot = -.06 * smooth(V.L14.t - .1, V.L14.t + .2, t);
  return o;
}

// ---------------------------------------------------------------- the landing: the city at dusk (far), the wall and the door (mid)
const FARPAD = 320, MIDX = 800, ST = {};
const DOOR = { x0: 425, x1: 655, y0: 560, y1: 1780 };
function buildHallFar() {
  const b = document.createElement('canvas'); b.width = W + FARPAD * 2; b.height = H + 200; const g = b.getContext('2d'), R = mulberry32(21);
  const sky = g.createLinearGradient(0, 0, 0, 1100); sky.addColorStop(0, '#2b2d6e'); sky.addColorStop(.55, '#a0569a'); sky.addColorStop(1, '#ffb07a');
  g.fillStyle = sky; g.fillRect(0, 0, b.width, b.height);
  for (let x = -30; x < b.width; x += 110 + R() * 70) {
    const h = 260 + R() * 420, w = 110 + R() * 80, y0 = 1200 - h;
    tShape(g, ['#3a2f5a', '#32284e', '#44365e'][(R() * 3) | 0], gg => gg.rect(x, y0, w, h + 900), 3);
    for (let wy = y0 + 24; wy < 1180; wy += 50) for (let wx = x + 14; wx < x + w - 20; wx += 32) if (R() < .45) { g.fillStyle = R() < .7 ? '#ffd98a' : '#9ad8ff'; g.fillRect(wx, wy, 14, 20); }
  }
  k2Haze(b);
  return b;
}
function buildHallMid() {
  const b = document.createElement('canvas'); b.width = 2700; b.height = 2000; const g = b.getContext('2d'), R = mulberry32(22);
  g.translate(MIDX, 0);
  // ceiling and crown molding
  g.fillStyle = '#24161c'; g.fillRect(-MIDX, 0, 2700, 220);
  tShape(g, '#5a3a2e', gg => gg.rect(-MIDX - 10, 196, 2720, 30), 3.4);
  // the wallpaper: burgundy with thin gold stripes and a little damask dot
  g.fillStyle = '#6e2a33'; g.fillRect(-MIDX, 226, 2700, 930);
  for (let x = -MIDX; x < 1900; x += 64) { g.fillStyle = '#7e3540'; g.fillRect(x, 226, 22, 930); g.fillStyle = 'rgba(214,170,90,.55)'; g.fillRect(x + 26, 226, 3, 930); }
  for (let y = 270; y < 1140; y += 76) for (let x = -MIDX + 43 + ((y / 76) % 2) * 32; x < 1900; x += 64) { g.fillStyle = 'rgba(214,170,90,.35)'; g.beginPath(); g.ellipse(x, y, 5, 8, 0, 0, 6.2832); g.fill(); }
  const shade = g.createLinearGradient(0, 226, 0, 1156); shade.addColorStop(0, 'rgba(20,6,12,.45)'); shade.addColorStop(.4, 'rgba(20,6,12,0)'); g.fillStyle = shade; g.fillRect(-MIDX, 226, 2700, 930);
  // chair rail and the dark wainscot
  tShape(g, '#5a3424', gg => gg.rect(-MIDX - 10, 1140, 2720, 26), 3.4);
  g.fillStyle = '#3a1e1a'; g.fillRect(-MIDX, 1166, 2700, 840);
  for (let x = -MIDX + 30; x < 1900; x += 220) tShape(g, '#43231e', gg => gg.roundRect(x, 1200, 180, 340, 8), 3);
  // the stair window, upper left: a hole the far plane shows through
  g.save(); g.globalCompositeOperation = 'destination-out'; g.fillRect(90, 360, 170, 260); g.restore();
  tShape(g, null, gg => gg.rect(90, 360, 170, 260), 4);
  tShape(g, '#4a2e1e', gg => { gg.rect(70, 340, 210, 20); }, 3); tShape(g, '#4a2e1e', gg => gg.rect(70, 620, 210, 24), 3);
  tShape(g, '#4a2e1e', gg => gg.rect(70, 340, 20, 300), 3); tShape(g, '#4a2e1e', gg => gg.rect(260, 340, 20, 300), 3);
  tShape(g, '#4a2e1e', gg => gg.rect(168, 360, 14, 260), 2.6); tShape(g, '#4a2e1e', gg => gg.rect(90, 484, 170, 12), 2.6);
  // a framed picture, right (a lighthouse), and a second door further down the landing, left
  tShape(g, '#b8863a', gg => gg.rect(860, 400, 170, 210), 4); tShape(g, '#9ad0e8', gg => gg.rect(876, 416, 138, 178), 3);
  tShape(g, '#6a8a5a', gg => gg.rect(876, 540, 138, 54), 2.4); tShape(g, '#fbf7ff', gg => gg.rect(930, 450, 26, 96), 2.6); tShape(g, '#e04a4a', gg => gg.rect(930, 470, 26, 16), 2);
  tShape(g, '#4a2e1e', gg => gg.rect(-420, 520, 250, 1300), 4); tShape(g, '#6a3e26', gg => gg.rect(-400, 540, 210, 1280), 3);
  tText(g, '1B', -295, 640, 40, '#d9b46a', '"Bungee"', 'center', 400); tShape(g, '#d9b46a', gg => gg.arc(-215, 1020, 12, 0, 6.2832), 2.6);
  // the landlord's door frame (the door, the room behind it and the man are drawn per frame)
  tShape(g, '#4a2e1e', gg => gg.rect(DOOR.x0 - 24, DOOR.y0 - 24, DOOR.x1 - DOOR.x0 + 48, DOOR.y1 - DOOR.y0 + 60), 4);
  g.save(); g.globalCompositeOperation = 'destination-out'; g.fillRect(DOOR.x0, DOOR.y0, DOOR.x1 - DOOR.x0, DOOR.y1 - DOOR.y0 + 40); g.restore();
  tShape(g, null, gg => gg.rect(DOOR.x0, DOOR.y0, DOOR.x1 - DOOR.x0, DOOR.y1 - DOOR.y0 + 40), 3);
  // the sconces (their glow is added per frame)
  for (const sx of [350, 730]) {
    tShape(g, '#b8863a', gg => gg.roundRect(sx - 14, 660, 28, 56, 6), 3);
    tShape(g, '#ffe2a8', gg => { gg.moveTo(sx - 34, 660); gg.lineTo(sx - 20, 600); gg.lineTo(sx + 20, 600); gg.lineTo(sx + 34, 660); gg.closePath(); }, 3.4);
  }
  k2Haze(b);
  return b;
}
function drawRoom(g, t) {                                         // inside the landlord's flat: warm lamp light, a TV's blue flicker
  const { x0, x1, y0, y1 } = DOOR;
  const gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, '#f2b878'); gr.addColorStop(1, '#a8603a');
  g.fillStyle = gr; g.fillRect(x0, y0, x1 - x0, y1 - y0 + 40);
  tShape(g, '#c98a5a', gg => gg.rect(x0 + 20, y0 + 70, 70, 90), 3); tShape(g, '#8ab8d8', gg => gg.rect(x0 + 30, y0 + 80, 50, 70), 2);   // a picture
  tShape(g, '#5a3a2a', gg => gg.rect(x1 - 70, y0 + 210, 10, 260), 2.6); tShape(g, '#ffe6a8', gg => { gg.moveTo(x1 - 100, y0 + 210); gg.lineTo(x1 - 84, y0 + 150); gg.lineTo(x1 - 46, y0 + 150); gg.lineTo(x1 - 30, y0 + 210); gg.closePath(); }, 3);
  glow(g, x1 - 65, y0 + 185, 60, '#ffd08a');
  const fl = .5 + .5 * Math.sin(t * 23) * Math.sin(t * 7.3);
  g.fillStyle = `rgba(120,170,255,${.12 + .12 * fl})`; g.fillRect(x0, y0, 70, y1 - y0);
}
function drawDoor(g, t, open) {                                   // hinged on the left; swings out towards the landing
  const { x0, x1, y0, y1 } = DOOR, w = (x1 - x0) * (1 - .86 * clamp(open));
  g.save(); g.beginPath(); g.rect(x0 - 2, y0 - 2, x1 - x0 + 4, y1 - y0 + 44); g.clip();
  const panel = gg => gg.rect(x0, y0, w, y1 - y0 + 40);
  tShape(g, open > .02 ? '#6a3e22' : '#7a4a2a', panel, 3.4);
  g.save(); g.translate(x0, 0); g.scale(w / (x1 - x0), 1); g.translate(-x0, 0);
  for (const [yy, hh] of [[y0 + 130, 360], [y0 + 560, 520]]) for (const xx of [x0 + 26, x0 + 124]) tShape(g, '#6a3e22', gg => gg.roundRect(xx, yy, 80, hh, 6), 3);
  tShape(g, '#d9b46a', gg => gg.roundRect(x0 + 40, y0 + 40, 150, 46, 6), 3);
  tText(g, 'LANDLORD', x0 + 115, y0 + 63, 24, '#3a2414', '"Bungee"', 'center', 400);
  tShape(g, '#2b2420', gg => gg.arc(x0 + 115, y0 + 110, 8, 0, 6.2832), 2.4);
  tShape(g, '#d9b46a', gg => gg.arc(x1 - 28, y0 + 470, 16, 0, 6.2832), 3); glow(g, x1 - 28, y0 + 470, 14, '#ffe6a8');
  g.restore();
  g.restore();
}
function doorOpen(t) {
  const o = t < TL.DOOR ? 0 : ease(clamp((t - TL.DOOR) / .32));
  return o * (1 - Math.pow(clamp((t - (TL.BUTTON - .16)) / .16), 2));
}
function drawMid(g, t, n) {
  g.drawImage(ST.hallMid, -MIDX, 0);
  for (const sx of [350, 730]) glow(g, sx, 630, 60, '#ffd890');
  const op = doorOpen(t);
  if (op > 0) {
    drawRoom(g, t);
    g.save(); g.beginPath(); g.rect(DOOR.x0, DOOR.y0, DOOR.x1 - DOOR.x0, DOOR.y1 - DOOR.y0 + 40); g.clip();
    drawLandlord(g, LX, LY, LS, t, landState(n, t));
    g.restore();
  }
  drawDoor(g, t, op);
}

// ---------------------------------------------------------------- the banister (cast plane, in front of the girls' waists)
let RAIL = null;
function buildRail() {
  const f = document.createElement('canvas'); f.width = 2600; f.height = 700; const h = f.getContext('2d');
  h.fillStyle = '#26404a'; h.fillRect(0, 30, f.width, f.height);
  for (let x = 30; x < f.width; x += 260) { tShape(h, '#2d4a55', gg => gg.roundRect(x, 70, 220, 300, 10), 3); }
  const sh = h.createLinearGradient(0, 30, 0, 140); sh.addColorStop(0, 'rgba(10,10,30,.45)'); sh.addColorStop(1, 'rgba(10,10,30,0)'); h.fillStyle = sh; h.fillRect(0, 30, f.width, 110);
  tShape(h, '#6a4228', gg => gg.roundRect(-10, 0, f.width + 20, 34, 10), 4);
  h.fillStyle = 'rgba(255,220,170,.35)'; h.fillRect(0, 6, f.width, 5);
  RAIL = f;
}
const RAILX = -760;
function drawRail(g) {
  g.drawImage(RAIL, RAILX, LCT - 24);
  drawNotice(g, 640, 1418, .7, .04);
  // the sign for the basement: VOLT LABS, an arrow down
  g.save(); g.translate(420, 1405); g.rotate(-.05);
  tShape(g, '#fff6c8', gg => gg.roundRect(-82, -40, 164, 80, 8), 3.4);
  tText(g, 'VOLT LABS', 0, -12, 24, TOON.ink, '"Bungee"', 'center', 400);
  tShape(g, '#b6ff3b', gg => { gg.moveTo(-10, 4); gg.lineTo(10, 4); gg.lineTo(10, 16); gg.lineTo(22, 16); gg.lineTo(0, 34); gg.lineTo(-22, 16); gg.lineTo(-10, 16); gg.closePath(); }, 2.4);
  g.restore();
}

// ---------------------------------------------------------------- Vera: the dial box in her right hand, the knock, the cheer
const REM = { x: 58, y: -150 }, REMUP = { x: 72, y: -176 }, KNOCKH = { x: 96, y: -236 };
const vo = (expr, t, x = {}) => Object.assign({ expr, mouth: mouthFor('VERA', t), blink: blinkAt(0, t), goggles: true }, x);
function veraState(n, t) {
  if (n === 'OPEN' || n === 'GOGGLES') return vo(t < w2('L1', 'so') - .05 ? 'scheme' : 'laugh', t, { reachR: REM });
  if (n === 'VERA_CU') return vo(t < w2('L3', 'peasant') - .2 ? 'cool' : 'scheme', t, { reachR: REM });
  if (n === 'LORD_MED') return vo(t < V.L4.t + .6 ? 'scheme' : 'cool', t, { reachR: lr(KNOCKH, REM, smooth(TL.DOOR + .1, TL.DOOR + .5, t)) });
  if (n === 'VERA_PUSH') return vo('scheme', t, { reachR: lr(REM, REMUP, smooth(V.L5.t, V.L5.t + .4, t)) });
  if (n === 'TWO') return vo(t < V.L8.t - .05 ? 'scheme' : 'laugh', t, { reachR: REMUP });
  if (n === 'VERA_CU2') return t < TL.POP ? vo(t < TL.FIZZ ? 'laugh' : 'scheme', t, { cheer: true }) : vo('fluster', t, { reachR: REM });
  if (n === 'VERA_MED' || n === 'END') return vo('fluster', t, { reachR: REM });
  return vo(t >= TL.POP ? 'fluster' : 'cool', t, { reachR: REM });
}
// where the box is (world) for a pose: over her right hand; in the cheer, over her raised right hand
function boxAt(o) {
  if (o.cheer) return { x: VX + 86 * K9, y: LCT - 262 * K9 - 8 * K9 };
  const r = o.reachR || REM; return { x: VX + r.x * K9, y: LCT + r.y * K9 };
}
function drawVera(g, n, t) {
  const o = veraState(n, t);
  GOG.i = 0;
  drawVera2(g, VX, LCT, S, o);
  const h = boxAt(o), top = dialBox(g, h.x, h.y, t, 1.0);
  cord(g, top, { x: VX + 50 * K9, y: LCT - 234 * K9 }, t);
  if (!GOG.burnt) for (const sx of [-1, 1]) glow(g, VX + sx * 18 * K9, LCT - 222 * K9, 26 + 30 * GOG.glow, '#b6ff3b');
  if (t >= TL.FIZZ && t < TL.POP) {                               // sparks off the goggles and the box
    for (let i = 0; i < 10; i++) {
      const q = (t * 6 + hash(i)) % 1, a = hash(i + 3) * 6.28, hx = i % 2 ? VX + (i % 4 < 2 ? -1 : 1) * 30 * K9 : h.x, hy = i % 2 ? LCT - 230 * K9 : h.y - 60;
      g.save(); g.strokeStyle = '#fff6a0'; g.lineWidth = 4; g.lineCap = 'round'; g.globalAlpha = 1 - q;
      g.beginPath(); g.moveTo(hx + Math.cos(a) * 20 * q, hy + Math.sin(a) * 20 * q); g.lineTo(hx + Math.cos(a) * (20 + 50 * q), hy + Math.sin(a) * (20 + 50 * q)); g.stroke(); g.restore();
    }
    glow(g, VX, LCT - 222 * K9, 70, '#fff6a0');
  }
  if (t >= TL.POP) {                                             // the pop: a puff off her head, then thin smoke
    const u = t - TL.POP;
    if (u < .7) for (let i = 0; i < 5; i++) puff(g, VX + (i - 2) * 40, LCT - 300 * K9 - 80 * u - (i % 2) * 24, 28 + 40 * u, .9 * (1 - u / .7), '#9a9aa6');
    for (let i = 0; i < 3; i++) { const q = (u * .5 + i / 3) % 1; puff(g, VX - 20 + i * 24 + 20 * Math.sin(u * 2 + i), LCT - 290 * K9 - 160 * q, 14 + 26 * q, .55 * (1 - q) * Math.min(1, u * 3), '#b4b4be'); }
    if (u < .15) glow(g, VX, LCT - 222 * K9, 160 * (1 - u / .15), '#fff2c0');
  }
}

// ---------------------------------------------------------------- Cleo: deadpan; one hand up for the hot water
const GREST = { x: -20, y: -40 }, HANDUP = { x: -62, y: -176 };
function cleoState(n, t) {
  const o = { expr: 'deadpan', mouth: mouthFor('CLEO', t), blink: blinkAt(1, t), look: -1, remote: false };
  if (n === 'OPEN' || n === 'GOGGLES') o.look = -1;
  if (n === 'LORD_MED' || n === 'TWO') o.look = -.3;
  if (n === 'CLEO_CU2') { const k = bump(V.L9.t - .15, V.L9.t + .2, endOf('L9') + .2, endOf('L9') + .5, t); if (k > 0) o.reachL = lr(GREST, HANDUP, k); o.look = 0; }
  if (n === 'END') { o.expr = 'smug'; o.look = 0; }
  return o;
}

// ---------------------------------------------------------------- foreground (blurred, nearest plane): a newel post and a fern
const FG_SCREEN = [[40, 1930, 1.2, 'newel'], [1075, 1935, 1.25, 'fern']];
let FGW = [];
function fgProp(g, x, y, k, kind) {
  g.save(); g.translate(x, y); g.scale(k, k);
  if (kind === 'newel') {
    tShape(g, '#5a3a22', gg => gg.rect(-50, -150, 100, 200), 4);
    tShape(g, '#6a4228', gg => gg.roundRect(-62, -170, 124, 30, 8), 4);
    tShape(g, '#7a4e2e', gg => gg.arc(0, -214, 52, 0, 6.2832), 4);
    g.fillStyle = 'rgba(255,220,170,.45)'; g.beginPath(); g.ellipse(-16, -232, 16, 10, -.5, 0, 6.2832); g.fill();
  } else {
    tShape(g, '#b8603a', gg => { gg.moveTo(-60, 0); gg.lineTo(-50, -100); gg.lineTo(50, -100); gg.lineTo(60, 0); gg.closePath(); }, 4);
    for (let i = 0; i < 7; i++) { const a = -2.6 + i * .36; rTube(g, [0, -100, Math.cos(a) * 90, -100 + Math.sin(a) * 120, Math.cos(a) * 170, -80 + Math.sin(a) * 180], 20, '#4f9e48'); }
  }
  g.restore();
}
function drawFG(g, t, P) {
  for (const [x, y, k, kind] of FGW) {
    const top = P.ey + (y - 230 * k) * P.Z, sx = P.ex + x * P.Z;
    if (top < H * .7 || sx < -260 || sx > W + 260) continue;                       // only ever in the lower 30% of the frame
    fgProp(g, x, y, k, kind);
  }
}

// ---------------------------------------------------------------- the knock insert: her fist on the door, from the lower left edge
function knockFist(g, t) {
  const sh = shotT('KNOCK'); if (t < sh[1] || t >= sh[2]) return;
  let d = 0; for (const k of KH) { const u = t - k; if (u > -.09 && u < .1) d = Math.max(d, u < 0 ? 1 + u / .09 : 1 - u / .1); }
  const inK = smooth(sh[1], sh[1] + .12, t);
  const fx = lerp(-80, 470, inK), fy = 960 - 40 * d, sc = 1.7 - .25 * d;
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  rTube(g, [-140, 1500, 120, 1260, fx - 70 * sc, fy + 70 * sc], 70 * sc, LAB.coat, LAB.coatS);
  g.translate(fx, fy); g.scale(sc * 4.4, sc * 4.4); tHand(g, 0, 0, 12, LAB2.vera.skin, LAB2.vera.skinS); g.restore();
  if (d > .7) {                                                 // impact ticks
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.strokeStyle = '#fff6d8'; g.lineWidth = 7; g.lineCap = 'round';
    for (let i = 0; i < 6; i++) { const a = -2.4 + i * .5; g.beginPath(); g.moveTo(fx + 60 + Math.cos(a) * 90, fy - 30 + Math.sin(a) * 90); g.lineTo(fx + 60 + Math.cos(a) * 140, fy - 30 + Math.sin(a) * 140); g.stroke(); }
    g.restore();
  }
}
// over her shoulder (LORD_OTS): the back of her head and the goggles' strap, blurred, lower left
function otsHead(g, t) {
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.filter = 'blur(10px)';
  blobs(g, [[150, 1560, 250], [10, 1700, 260], [260, 1800, 220]], LAB2.vera.hair, LAB2.vera.hairS, 4);
  rTube(g, [-40, 1480, 150, 1420, 380, 1530], 34, '#3b3f52');
  g.fillStyle = 'rgba(182,255,59,.5)'; g.beginPath(); g.arc(395, 1520, 30, 0, 6.2832); g.fill();
  g.restore();
}

// ---------------------------------------------------------------- the board (tail): 21 circles round PAY RENT, the 22nd, the wipe, circle 1
const CIRC = document.createElement('canvas'); CIRC.width = 600; CIRC.height = 420; const cc = CIRC.getContext('2d');
const COX = -30, COY = 300;                                        // the circle canvas's world offset
const RC = { x: 208, y: 550 };
const ring = i => ({ rx: 112 + i * 1.7, ry: 26 + i * 1.35, a0: -2.6 + i * .5, rot: -.03 + .012 * Math.sin(i * 1.7), dx: 5 * Math.sin(i * 2.3), dy: 3 * Math.cos(i * 1.9) });
const R22 = { rx: 160, ry: 66, a0: -2.2, rot: -.05, dx: 0, dy: 2 }, R1 = { rx: 116, ry: 30, a0: -2.6, rot: -.03, dx: 0, dy: 0 };
const ptOn = (r, a) => ({ x: RC.x + r.dx + Math.cos(r.rot) * r.rx * Math.cos(a) - Math.sin(r.rot) * r.ry * Math.sin(a), y: RC.y + r.dy + Math.sin(r.rot) * r.rx * Math.cos(a) + Math.cos(r.rot) * r.ry * Math.sin(a) });
function strokeRing(g, r, frac, col, lw) {
  if (frac <= 0) return;
  g.save(); g.strokeStyle = col; g.lineCap = 'round'; g.lineWidth = lw; g.beginPath(); g.ellipse(RC.x + r.dx - COX, RC.y + r.dy - COY, r.rx, r.ry, r.rot, r.a0, r.a0 + frac * 6.6); g.stroke(); g.restore();
}
const WSTROKES = [[60, 498, 372, 506], [372, 552, 50, 548], [60, 600, 372, 596]];   // the eraser's three passes (world)
function eraserAt(k) {                                             // k 0..1 over the three passes
  const q = clamp(k) * 3, i = Math.min(2, Math.floor(q)), f = q - i, s = WSTROKES[i];
  return { x: lerp(s[0], s[2], f), y: lerp(s[1], s[3], f), i, f };
}
function drawCircles(t) {
  cc.setTransform(1, 0, 0, 1, 0, 0); cc.clearRect(0, 0, CIRC.width, CIRC.height);
  for (let i = 0; i < 21; i++) strokeRing(cc, ring(i), 1, '#ff8fb1', 4.5);
  strokeRing(cc, R22, clamp((t - TL.C22) / .5), '#f4f1e8', 6);
  const we = clamp((t - TL.WIPE0) / .7);
  if (we > 0) {                                                     // the wipe: destination-out along the passes so far
    cc.save(); cc.globalCompositeOperation = 'destination-out'; cc.lineCap = 'round'; cc.lineWidth = 78; cc.strokeStyle = '#000';
    const e = eraserAt(we); cc.beginPath();
    for (let i = 0; i <= e.i; i++) { const s = WSTROKES[i], f = i < e.i ? 1 : e.f; cc.moveTo(s[0] - COX, s[1] - COY); cc.lineTo(lerp(s[0], s[2], f) - COX, lerp(s[1], s[3], f) - COY); }
    cc.stroke(); cc.restore();
    cc.save(); cc.globalAlpha = .1 * Math.min(1, we * 3); cc.fillStyle = '#eef3ea';      // the smudge it leaves
    for (let i = 0; i <= e.i; i++) { const s = WSTROKES[i]; cc.fillRect(Math.min(s[0], s[2]) - COX, s[1] - 30 - COY, Math.abs(s[2] - s[0]) * (i < e.i ? 1 : e.f), 60); }
    cc.restore();
  }
  strokeRing(cc, R1, clamp((t - TL.C1) / .45), '#ff8fb1', 4.5);
}
function drawBoardShot(cam, t) {
  c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#0d241e'; c.fillRect(0, 0, W, H);
  const P = plane(cam, 0); setPlane(c, P);
  c.drawImage(LAB_STATIC.lab, 0, 0);
  drawCircles(t); c.drawImage(CIRC, COX, COY);
  // the landlord's sleeve and his chalk: in from the right, round circle 22, out
  const a = clamp((t - TL.C22) / .5), inn = smooth(TL.C22 - .3, TL.C22, t), out = smooth(TL.C22 + .55, TL.C22 + .9, t);
  if (inn > 0 && out < 1) {
    const p = ptOn(R22, R22.a0 + a * 6.6), off = { x: 620, y: 800 }, h = lr(lr(off, p, inn), off, out);
    rTube(c, [off.x + 80, off.y + 80, (h.x + off.x) / 2 + 40, (h.y + off.y) / 2 + 30, h.x + 16, h.y + 12], 34, '#c99a3a', '#a87d26');
    tShape(c, '#f4f1e8', gg => gg.roundRect(h.x - 22, h.y - 5, 20, 9, 3), 2);
    tHand(c, h.x + 6, h.y + 2, 12, '#e9b996', '#d39c78');
  }
  // Cleo's sleeve, her glove: the eraser over the lot, then the chalk for circle 1
  const ci = smooth(TL.WIPE0 - .3, TL.WIPE0, t), co = smooth(TL.C1 + .5, TL.C1 + .85, t);
  if (ci > 0 && co < 1) {
    let p;
    if (t < TL.WIPE0 + .7) p = eraserAt((t - TL.WIPE0) / .7);
    else if (t < TL.C1) p = lr(eraserAt(1), ptOn(R1, R1.a0), smooth(TL.WIPE0 + .7, TL.C1, t));
    else p = ptOn(R1, R1.a0 + clamp((t - TL.C1) / .45) * 6.6);
    const off = { x: -120, y: 820 }, h = lr(lr(off, p, ci), off, co);
    rTube(c, [off.x - 80, off.y + 80, (h.x + off.x) / 2 - 30, (h.y + off.y) / 2 + 40, h.x - 14, h.y + 14], 32, LAB2.cleo.tee, '#d8d2e8');
    if (t < TL.WIPE0 + .85) {
      tShape(c, '#c9a27a', gg => gg.roundRect(h.x - 40, h.y - 20, 80, 26, 6), 3); tShape(c, '#5a4a3a', gg => gg.roundRect(h.x - 40, h.y + 4, 80, 14, 4), 2.6);
    } else tShape(c, '#ff8fb1', gg => gg.roundRect(h.x - 4, h.y - 4, 22, 9, 3), 2);
    tHand(c, h.x - 4, h.y + 6, 12, LAB2.cleo.glove, '#8fd02a');
  }
}

// ---------------------------------------------------------------- transitions through an object: the goggles' spiral into his face
const WIPES = [[TL.HYP0, 'spiral']];
function wipes(g, t) {
  for (const [b] of WIPES) {
    const k = (t - (b - .25)) / .45; if (k < 0 || k > 1) continue;
    const a = Math.sin(k * 3.1416);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = .92 * a;
    g.fillStyle = '#16301a'; g.beginPath(); g.arc(540, 900, 1400 * a, 0, 6.2832); g.fill();
    g.beginPath(); g.arc(540, 900, 1400 * a, 0, 6.2832); g.clip();
    spiral(g, 540, 900, 1500, -t * 9, '#b6ff3b', 70);
    g.restore();
  }
}

// ---------------------------------------------------------------- light: emitters for the bloom, the cool top rim and the key (VL18)
const EM = document.createElement('canvas'); EM.width = W / 2; EM.height = H / 2; const em = EM.getContext('2d');
function bloom(g) {
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'lighter';
  g.filter = 'blur(7px)'; g.globalAlpha = .28; g.drawImage(EM, 0, 0, W, H);
  g.filter = 'blur(20px)'; g.globalAlpha = .18; g.drawImage(EM, 0, 0, W, H);
  g.restore();
}
const _k2Shade = k2Shade;
k2Shade = function (L, rx, ry, rw, rh, u2, side) {          // + a cool top rim (about 5 px, soft) and a warm key on top (VL18)
  _k2Shade(L, rx, ry, rw, rh, u2, side);
  const Lt = k2Light(), lc = L.getContext('2d'), M = k2Layer(L, 1), mc = M.getContext('2d');
  const d1 = Lt.ink * u2 + .5, d2 = d1 + clamp(1.5 * u2, 4, 6);
  mc.setTransform(1, 0, 0, 1, 0, 0); mc.globalAlpha = 1; mc.globalCompositeOperation = 'source-over'; mc.clearRect(rx, ry, rw, rh);
  mc.drawImage(L, rx, ry, rw, rh, rx, ry, rw, rh);
  mc.globalCompositeOperation = 'source-in'; mc.fillStyle = '#e4f0ff'; mc.fillRect(rx, ry, rw, rh);
  mc.globalCompositeOperation = 'destination-out'; mc.drawImage(L, rx, ry, rw, rh, rx, ry + d2, rw, rh);
  mc.globalCompositeOperation = 'destination-in'; mc.drawImage(L, rx, ry, rw, rh, rx, ry + d1, rw, rh);
  const fo = mc.createLinearGradient(0, ry, 0, ry + rh); fo.addColorStop(0, 'rgba(0,0,0,1)'); fo.addColorStop(.3, 'rgba(0,0,0,.6)'); fo.addColorStop(.6, 'rgba(0,0,0,0)');
  mc.fillStyle = fo; mc.fillRect(rx, ry, rw, rh);
  lc.save(); lc.setTransform(1, 0, 0, 1, 0, 0); lc.globalAlpha = .28; lc.globalCompositeOperation = 'screen'; lc.drawImage(M, rx, ry, rw, rh, rx, ry, rw, rh);
  lc.globalAlpha = 1; lc.globalCompositeOperation = 'source-atop';
  const kf = lc.createLinearGradient(0, ry, 0, ry + rh); kf.addColorStop(0, 'rgba(255,226,180,.12)'); kf.addColorStop(.4, 'rgba(255,226,180,0)');
  lc.fillStyle = kf; lc.fillRect(rx, ry, rw, rh); lc.restore();
};
const GRAIN = [0, 1, 2, 3].map(i => {
  const cvs = document.createElement('canvas'); cvs.width = cvs.height = 256; const g = cvs.getContext('2d'), im = g.createImageData(256, 256), r = mulberry32(2100 + i);
  for (let p = 0; p < im.data.length; p += 4) { const v = 128 + (r() - .5) * 120; im.data[p] = im.data[p + 1] = im.data[p + 2] = v; im.data[p + 3] = 255; }
  g.putImageData(im, 0, 0); return cvs;
});
function grain(g, t) {
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'overlay'; g.globalAlpha = .06;
  g.fillStyle = g.createPattern(GRAIN[Math.floor(t * 12) % 4], 'repeat'); g.fillRect(0, 0, W, H); g.restore();
}
function emitters() {
  em.setTransform(1, 0, 0, 1, 0, 0); em.clearRect(0, 0, EM.width, EM.height);
  for (const [a, e, f, x, y, r, col] of GLOWS) {
    em.setTransform(a / 2, 0, 0, a / 2, e / 2, f / 2);
    em.fillStyle = col; em.beginPath(); em.arc(x, y, r, 0, 6.2832); em.fill();
  }
}

// ---------------------------------------------------------------- frame
function farLayer(cam, img, pad, minBlur) {
  const far = plane(cam, ZD.far);
  c.save(); setPlane(c, far); c.filter = `blur(${Math.max(minBlur, coc(cam, ZD.far)).toFixed(2)}px)`; c.drawImage(img, -pad, 0); c.restore();
}
function midLayer(cam, fn, blur) {
  const mid = plane(cam, ZD.mid);
  c.save(); setPlane(c, mid); c.filter = `blur(${blur.toFixed(2)}px)`; fn(c); c.restore();
}
function castPlane(cam) { const P = plane(cam, 0); setPlane(c, P); if (K2.on) { K2.angle = CAM[cam.n].angle || 0; k2HookCtx(c); } return P; }
function drawHallShot(cam, t) {
  const n = cam.n, lord = CASTLESS.has(n);                       // on him: focus on the mid plane
  farLayer(cam, ST.hallFar, FARPAD, lord ? 3 : 1.2);
  midLayer(cam, g => drawMid(g, t, n), lord ? .3 : Math.max(.6, coc(cam, ZD.mid)));
  castPlane(cam);
  if (!lord) {
    drawVera(c, n, t);
    drawCleo2(c, CX, LCT, S, cleoState(n, t));
    drawRail(c);
    const fg = plane(cam, ZD.fg);
    if (fg) {
      const L = k2Layer(SC, 3), lc = L.getContext('2d'); lc.setTransform(1, 0, 0, 1, 0, 0); lc.clearRect(0, 0, W, H); lc.filter = 'none'; setPlane(lc, fg); drawFG(lc, t, fg);
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.filter = `blur(${Math.max(8, coc(cam, ZD.fg)).toFixed(1)}px)`; c.drawImage(L, 0, 0); c.restore();
    }
  }
  if (n === 'KNOCK') knockFist(c, t);
}
function drawScene(t) {
  shotAt(t); const tq = ON2(t), cam = camAt(t); k2Tick(tq);
  GLOWS.length = 0; gogState(tq);
  c.setTransform(1, 0, 0, 1, 0, 0); c.filter = 'none'; c.globalAlpha = 1; c.fillStyle = '#24161c'; c.fillRect(0, 0, W, H);
  if (SET(cam.n) === 'lab') drawBoardShot(cam, tq); else drawHallShot(cam, tq);
  c.setTransform(1, 0, 0, 1, 0, 0);
  emitters(); bloom(c);
  wipes(c, t);
  grain(c, t);
}
// a dark plate behind each caption, the same for all of them (item 17b: Cleo's box as dark as Vera's)
function plates(g, t) {
  for (const v of TL.VO) {
    if (t < v.s0 || t > v.s1) continue;
    const ls = v.sub.split('\n'), a = clamp((t - v.s0) / .08) * clamp((v.s1 - t) / .08);
    g.save(); let size = 62; g.font = `600 ${size}px "Fredoka"`;
    while (size > 46 && ls.some(s => g.measureText(s).width > 840)) { size -= 4; g.font = `600 ${size}px "Fredoka"`; }
    const lh = Math.round(size * 1.23), wmax = Math.max(...ls.map(s => g.measureText(s).width));
    const y0 = 1470 - (ls.length - 1) * lh - size * .62 - 14, y1 = 1470 + size * .62 + 14;
    g.globalAlpha = a; g.fillStyle = 'rgba(18,10,42,.8)'; g.beginPath(); g.roundRect(540 - wmax / 2 - 34, y0, wmax + 68, y1 - y0, 26); g.fill();
    g.restore();
  }
}
function render(t) {
  t = clamp(t, 0, DUR - 1e-3); drawScene(t);
  OUT.setTransform(1, 0, 0, 1, 0, 0);
  if (K2.on) k2Post(c, t);
  OUT.drawImage(SC, 0, 0); plates(OUT, t); subtitle(OUT, t);
  endCard(OUT, t, 'vl');
}
window.render = render;

// ---------------------------------------------------------------- sound cues (what we see, where we see it)
const panX = x => Math.max(-1, Math.min(1, (x - 540) / 540));
const BX = VX + REM.x * K9;
window.EV = [
  { type: 'whir', t: 0, dur: V.L2.t - .1, pan: panX(BX) },                                         // the goggles spin
  { type: 'cloth', t: .12, gdb: -6, pan: panX(VX) },
  { type: 'whoosh', t: TL.CUT1 - .05, gdb: -8, pan: -.2 },
  { type: 'hypno', t: TL.CUT1 + .05, gdb: -6, pan: -.1 },                                          // the spiral insert
  { type: 'cloth', t: w2('L3', 'pay') - .1, gdb: -8, pan: panX(VX) },
  { type: 'cloth', t: TL.KNOCK0 + .02, gdb: -4, pan: -.3 },
  { type: 'knock', t: KH[0], pan: 0 },                                                             // three knocks
  { type: 'door_open', t: TL.DOOR, pan: 0 },
  { type: 'cloth', t: TL.DOOR + .15, gdb: -8, pan: panX(VX) },
  { type: 'whir', t: V.L5.t - .1, dur: TL.HYP0 - V.L5.t + .2, gdb: 3, pan: panX(BX) },
  { type: 'hypno', t: V.L5.t + .1, pan: -.1 },
  { type: 'swish', t: TL.HYP0 - .2, gdb: -2, pan: 0 },                                             // the spiral wipe
  { type: 'hypno', t: TL.HYP0 + .3, gdb: -4, pan: 0 },                                             // the spirals take him
  { type: 'cloth', t: V.L8.t - .1, gdb: -6, pan: panX(VX) },
  { type: 'cloth', t: V.L9.t - .1, gdb: -8, pan: panX(CX) },
  { type: 'cloth', t: V.L11.t - .1, gdb: -4, pan: panX(VX) },
  { type: 'fizz', t: TL.FIZZ, dur: TL.POP - TL.FIZZ, gdb: 2, pan: panX(VX) },
  { type: 'zap', t: TL.POP, pan: panX(VX) },                                                       // the pop
  { type: 'puff', t: TL.POP + .02, pan: panX(VX) },
  { type: 'boing', t: TL.POP + .06, pan: panX(VX + 40) },                                          // the lens on its coil
  { type: 'powerdown', t: TL.POP + .1, gdb: -2, pan: panX(BX) },
  { type: 'cloth', t: V.L13.t - .1, gdb: -8, pan: panX(VX) },
  { type: 'door_shut', t: TL.BUTTON, pan: 0 },                                                     // he shuts the door
  { type: 'chalk', t: TL.C22, dur: .55, gdb: -2, pan: .25 },                                       // circle 22
  { type: 'eraser', t: TL.WIPE0, dur: .75, pan: 0 },                                               // the wipe
  { type: 'chalk', t: TL.C1, dur: .5, gdb: -3, pan: -.1 },                                         // circle 1
];
(async () => {
  try {
    await toonFonts('../channel/brand/fonts/');
    ST.hallFar = buildHallFar(); ST.hallMid = buildHallMid(); buildRail(); buildLab();
    const P0 = plane(camAt(0), ZD.fg);                          // the newel post and the fern sit where frame 1 wants them (screen), on the fg plane
    FGW = FG_SCREEN.map(([sx, sy, k, kind]) => [(sx - P0.ex) / P0.Z, (sy - P0.ey) / P0.Z, k / P0.Z, kind]);
    if (typeof lintShots === 'function') lintShots(TL.SHOTS, CAM);
    render(0);
    window.READY = true;
  } catch (e) { window.INIT_ERROR = String(e && e.stack || e); }
})();

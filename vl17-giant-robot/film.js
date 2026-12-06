// Volt Labs, episode 17: "Giant Robot". In the backyard Vera orders her giant robot (DOOM-BOT, 50 FT on its chest, a tiny pink
// watering can in its claw, a daisy clipped to its head): "Fifty-foot doom robot! Crush their flowers!" It strides off across the
// street and gently waters a wilted pot; the flower blooms. "Not water! CRUSH!" It blooms the whole row. "It's very gentle."
// "I said DESTROY!" It walks back, pours the can over Vera and sets a giant flower pot down in front of her. "It thinks you're
// wilting." "...I am wilting." It pokes a plant tag into her pot: VERA: WATER DAILY.
// Script: channel/scripts/VL17_giant_robot.md. Look 2 (TL.LOOK = 2, TL.ACT, SHOT2 cameras; vmkit.js how-to).
// Vera and Cleo: channel/brand/lab.js (unchanged); lip sync, subtitles, shots, end card: channel/brand/vmkit.js. The yard, the
// street, the robot, the pots, the can and the tag are drawn here. The workbench (later the pot) hides them from the waist down.
'use strict';
const cv = document.getElementById('c'), OUT = cv.getContext('2d', { alpha: false });
const SC = document.createElement('canvas'); SC.width = W; SC.height = H;
const c = SC.getContext('2d', { alpha: false });
const DUR = TL.DUR; window.DUR = DUR;
const V = Object.fromEntries(TL.VO.map(v => [v.id, v]));
const smooth = (a, b, t) => ease(clamp((t - a) / (b - a)));
const S = 190, K9 = S / 100, VX = VERA.x, CX = CLEO.x;
const wld = (x0, l) => [x0 + l.x * K9, LCT + l.y * K9];
const rnd = (s => () => (s = s * 16807 % 2147483647) / 2147483647);
const lerp2 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
const bez = (p0, p1, p2, k) => [(1 - k) * (1 - k) * p0[0] + 2 * (1 - k) * k * p1[0] + k * k * p2[0], (1 - k) * (1 - k) * p0[1] + 2 * (1 - k) * k * p1[1] + k * k * p2[1]];
const WW = 2160;                                                          // the world: the yard (x < 1120) and the street beside it
const FENCE = 1040, WALL = 1190, GROUND = 1330;                           // the yard fence top, the street's garden wall top, the ground

// Look 2 light for outdoors: the sun upper left, a warm rim, a sky-blue haze on the back sets
K2.LIGHT.vl = Object.assign({}, K2.LIGHT.vl, {
  rims: { left: [[-.7, -.72], '#fff0c4', .32], right: [[-.7, -.72], '#fff0c4', .32] },
  amb: ['#4f86c6', .04], vig: .22, haze: ['#bfe0ff', .12], shade: '#c6cfe2',
});

// ---------------------------------------------------------------- the set (static): sky, the houses across the street; the yard fence
// and the street's garden wall in front of the robot's legs; the workbench in front of Vera and Cleo
const ST = {};
function buildSet() {
  const b = document.createElement('canvas'); b.width = WW; b.height = H; const g = b.getContext('2d'), R = rnd(17);
  const sky = g.createLinearGradient(0, 0, 0, GROUND); sky.addColorStop(0, '#7fc6ff'); sky.addColorStop(.6, '#c9ecff'); sky.addColorStop(1, '#ffe6c2');
  g.fillStyle = sky; g.fillRect(0, 0, WW, H);
  const sg = g.createRadialGradient(150, 230, 30, 150, 230, 230); sg.addColorStop(0, 'rgba(255,246,190,.9)'); sg.addColorStop(1, 'rgba(255,246,190,0)');
  g.fillStyle = sg; g.fillRect(0, 0, 500, 600); tEllipse(g, 150, 230, 60, 60, '#fff4b4', 3);
  for (const [x, y, k] of [[420, 170, 1], [1350, 120, 1.2], [1900, 260, .9]]) {                     // a few soft clouds
    g.save(); g.translate(x, y); g.scale(k, k);
    tShape(g, '#ffffff', gg => { gg.moveTo(-110, 30); gg.bezierCurveTo(-120, -10, -70, -30, -50, -10); gg.bezierCurveTo(-40, -50, 30, -55, 40, -15); gg.bezierCurveTo(80, -30, 120, 0, 105, 30); gg.closePath(); }, 3);
    g.restore();
  }
  // the houses across the street: pastel facades, gabled roofs, windows with white frames
  const HC = [['#ffd6a5', '#e8b57f'], ['#bde0fe', '#94bfe6'], ['#cdb4db', '#ad92c0'], ['#caffbf', '#9ed99a'], ['#ffc8dd', '#e59fbc']];
  for (let x = -60, i = 0; x < WW; i++) {
    const w = 300 + R() * 90, top = 860 + R() * 60, [col, colS] = HC[i % HC.length];
    tShape(g, col, gg => gg.rect(x, top, w, GROUND - top), 4);
    tShade(g, gg => gg.rect(x, top, w, GROUND - top), colS, gg => gg.rect(x + w * .72, top, w, GROUND));
    tShape(g, ['#c4536a', '#5b6fa8', '#7a5b9e', '#c9773f'][i % 4], gg => { gg.moveTo(x - 24, top + 4); gg.lineTo(x + w / 2, top - 150 - R() * 40); gg.lineTo(x + w + 24, top + 4); gg.closePath(); }, 4);
    for (const wx of [x + w * .2, x + w * .62]) { tShape(g, '#fffaf0', gg => gg.rect(wx, top + 40, 70, 86), 3.4); tShape(g, '#9bd2f0', gg => gg.rect(wx + 9, top + 49, 52, 68), 2.4); tLine(g, [wx + 35, top + 49, wx + 35, top + 117], 2.4); }
    tShape(g, '#fffaf0', gg => gg.rect(x + w * .42, top + 170, 64, 140), 3);
    x += w + 10;
  }
  if (typeof k2Haze === 'function') k2Haze(b);
  ST.back = b;
  // the middle layer, in front of the robot's legs: the yard fence (left), the garden wall and the sidewalk (right), the ground
  const m = document.createElement('canvas'); m.width = WW; m.height = H; const h = m.getContext('2d');
  for (let x = -20; x < 1130; x += 62) tShape(h, (x / 62) % 2 < 1 ? '#c98f5a' : '#c18651', gg => { gg.moveTo(x + 3, GROUND); gg.lineTo(x + 3, FENCE + 24); gg.lineTo(x + 30, FENCE); gg.lineTo(x + 57, FENCE + 24); gg.lineTo(x + 57, GROUND); gg.closePath(); }, 3.4);
  tShape(h, '#a9733f', gg => gg.rect(-10, FENCE + 70, 1140, 20), 3); tShape(h, '#a9733f', gg => gg.rect(-10, FENCE + 220, 1140, 20), 3);
  tShape(h, '#b55d45', gg => gg.rect(1120, WALL, WW - 1110, GROUND - WALL), 4);                   // the street's low brick garden wall
  for (let r = 0, y = WALL + 22; y < GROUND; r++, y += 34) for (let x = 1124 + (r % 2) * 40; x < WW; x += 80) { h.fillStyle = R() < .5 ? '#c26a50' : '#a8543e'; h.fillRect(x, y, 74, 28); }
  tShape(h, '#d9cfbf', gg => gg.rect(1110, WALL - 14, WW - 1100, 22), 3.4);
  tShape(h, '#79c46b', gg => gg.rect(-10, GROUND, 1130, H), 4);                                    // the yard's grass
  for (let i = 0; i < 70; i++) { const x = R() * 1000, y = GROUND + 20 + R() * 560; tLine(h, [x, y, x - 6, y - 16], 2.4); tLine(h, [x + 6, y, x + 9, y - 14], 2.4); }
  tShape(h, '#c9c3bb', gg => gg.rect(1040, GROUND, WW - 1030, 150), 3.4);                          // the sidewalk
  for (let x = 1180; x < WW; x += 150) tLine(h, [x, GROUND + 6, x - 20, GROUND + 146], 2.2);
  tShape(h, '#6d6a78', gg => gg.rect(1040, GROUND + 150, WW - 1030, H), 3.4);                      // the road
  for (let x = 1160; x < WW; x += 220) tShape(h, '#f6f0d8', gg => gg.rect(x, GROUND + 380, 120, 18), 2);
  ST.mid = m;
  // the workbench (front): a thick wooden top at LCT, a front panel with the DOOM-BOT control box
  const f = document.createElement('canvas'); f.width = W; f.height = H - LCT + 60; const k = f.getContext('2d');
  tShape(k, '#9a6a3e', gg => gg.rect(-10, 40, W + 20, f.height), 4);
  for (let y = 80; y < f.height; y += 70) tLine(k, [0, y, W, y + 4], 2.4);
  tShape(k, '#c08a55', gg => gg.rect(-10, 0, W + 20, 46), 4);
  tShape(k, '#40476a', gg => gg.roundRect(600, 90, 380, 190, 18), 4);                             // the control box
  tText(k, 'DOOM-BOT', 790, 128, 34, '#ffd23f', '"Bungee"', 'center', 400);
  for (let i = 0; i < 4; i++) { tLine(k, [650 + i * 46, 230, 650 + i * 46, 180], 6); tEllipse(k, 650 + i * 46, 176, 9, 9, ['#ff5a6a', '#ffd23f', '#7dfcff', '#b6ff3b'][i], 3); }
  tEllipse(k, 900, 210, 40, 30, '#ff3355', 4); tShape(k, '#b8b2c8', gg => gg.roundRect(60, 110, 260, 120, 10), 4);
  tText(k, 'PLANS', 190, 170, 30, '#40476a', '"Bungee"', 'center', 400);
  ST.front = f;
}

// ---------------------------------------------------------------- the flower pots on the street's garden wall (and the bloom)
const POTS = [{ x: 1250, col: '#ff5a7a' }, { x: 1450, col: '#ffd23f' }, { x: 1650, col: '#ff7ad9' }, { x: 1850, col: '#9b7bff' }, { x: 2050, col: '#ff9a3c' }];
// the first pot blooms on BLOOM; the rest bloom as the can sweeps right to left during ROW
const SWEEP = t => lerp(2120, 1180, smooth(TL.ROW0 + .2, TL.ROW1 - .1, t));
function bloomAt(i, t) {
  const p = POTS[i];
  if (p.x === 1650) return TL.BLOOM;
  const k = (2120 - p.x) / (2120 - 1180), u = TL.ROW0 + .2 + (TL.ROW1 - .3 - TL.ROW0) * (k < .5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k));
  return u + .12;
}
function flower(g, x, y, col, b, t, seed) {
  // b < 0: wilted (drooping stem, closed bud); b in [0, 1]: blooming with an overshoot
  const k = b < 0 ? 0 : b, pop = k < 1 ? 1 + .35 * Math.sin(k * 3.1416) : 1, up = ease(clamp(k * 2.5));
  const sway = .04 * Math.sin(t * 2 + seed);
  const tip = [x + lerp(46, 0, up) + sway * 40, y - lerp(48, 88, up)], mid = [x + lerp(6, 4, up), y - lerp(50, 50, up)];
  g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(mid[0], mid[1], tip[0], tip[1]); g.lineWidth = 11; g.strokeStyle = TOON.ink; g.lineCap = 'round'; g.stroke();
  g.lineWidth = 5.5; g.strokeStyle = up > .5 ? '#5fbf4a' : '#9a9a5a'; g.stroke();
  for (const sx of [-1, 1]) tShape(g, up > .5 ? '#6fd25a' : '#a8a86a', gg => gg.ellipse(x + sx * 14, y - 18, 14, 6, sx * (lerp(.9, .4, up)), 0, 6.2832), 3);
  if (k <= 0) {                                                              // the wilted bud, hanging
    tShape(g, '#8f7a5a', gg => gg.ellipse(tip[0] + 4, tip[1] + 12, 9, 14, .3, 0, 6.2832), 3);
    return;
  }
  g.save(); g.translate(tip[0], tip[1]); g.scale(pop * up + .2 * (1 - up), pop * up + .2 * (1 - up));
  for (let i = 0; i < 6; i++) { g.save(); g.rotate(i * 1.0472 + seed); tShape(g, col, gg => gg.ellipse(0, -22, 13, 21, 0, 0, 6.2832), 3.4); g.restore(); }
  tEllipse(g, 0, 0, 13, 13, '#ffe066', 3.4);
  g.restore();
}
function drawPots(t) {
  POTS.forEach((p, i) => {
    const tb = bloomAt(i, t), b = t < tb ? -1 : clamp((t - tb) / .35);
    const y = WALL - 8;
    flower(c, p.x - 14, y - 52, p.col, b, t, i * 1.3);
    flower(c, p.x + 16, y - 50, p.col, b < 0 ? -1 : clamp(b * 1.2 - .1), t, i * 1.3 + 2);
    tShape(c, '#d0703f', gg => { gg.moveTo(p.x - 48, y - 62); gg.lineTo(p.x + 48, y - 62); gg.lineTo(p.x + 36, y); gg.lineTo(p.x - 36, y); gg.closePath(); }, 4);
    tShade(c, gg => { gg.moveTo(p.x - 48, y - 62); gg.lineTo(p.x + 48, y - 62); gg.lineTo(p.x + 36, y); gg.lineTo(p.x - 36, y); gg.closePath(); }, '#b55a2f', gg => gg.rect(p.x + 14, y - 70, 60, 80));
    tShape(c, '#e08450', gg => gg.rect(p.x - 54, y - 74, 108, 18), 4);
    if (t >= tb && t < tb + .5) sparkles(c, p.x, y - 150, (t - tb) / .5);
  });
}
function sparkles(g, x, y, k) {
  g.save(); g.globalAlpha = 1 - k * k;
  for (let a = 0; a < 5; a++) { const an = -2.6 + a * .55, r = 50 + 70 * k; star(g, x + Math.cos(an) * r, y + Math.sin(an) * r * .8, 11 * (1 - .4 * k)); }
  g.restore();
}
function star(g, x, y, r) { tShape(g, '#ffe066', gg => { for (let i = 0; i < 10; i++) { const a = -1.5708 + i * .6283, rr = i % 2 ? r * .45 : r; gg.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } gg.closePath(); }, 3); }

// ---------------------------------------------------------------- DOOM-BOT: a boxy steel-blue giant, seen from the front. (x, y) = the hip
// centre (behind the fence/wall), s = scale. Its own left claw (screen left) holds the tiny pink watering can.
const RB = { body: '#7f97c2', bodyS: '#5d739c', bodyL: '#b5c6e6', dark: '#3b4566', plate: '#2b2842' };
const RS = 1.35;
// the robot's limbs: the same ink-and-fill tube as toon.js tTube, kept apart from it so the Look 2 audit does not take a robot leg for a
// cast member's arm
function rTube(g, pts, w, fill, shade) {
  const run = () => { g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 4) g.quadraticCurveTo(pts[i], pts[i + 1], pts[i + 2], pts[i + 3]); };
  g.lineCap = 'round'; g.lineJoin = 'round';
  run(); g.lineWidth = w + TOON.LW * 2; g.strokeStyle = TOON.ink; g.stroke();
  run(); g.lineWidth = w; g.strokeStyle = fill; g.stroke();
  if (shade) { run(); g.lineWidth = w * .34; g.strokeStyle = shade; g.save(); g.translate(w * .2, w * .08); g.stroke(); g.restore(); }
}
function robotPose(t) {
  // where it is (hip x), how it walks, where its claws are (world), its eyes
  const P = { x: 560, y: 1060, lean: 0, bob: 0, walk: 0, eye: 'red', canTilt: 0, pour: 0, pourTo: null, armL: null, armR: null, pot: null, tag: null, front: false };
  const walkSeg = (t0, t1, x0, x1) => { const k = smooth(t0, t1, t); P.x = lerp(x0, x1, k); if (t > t0 && t < t1) { P.walk = (t - t0) / .42; P.bob = -14 * Math.abs(Math.sin(P.walk * 3.1416)); } };
  if (t < TL.TURN) { P.eye = t > TL.CRUSH - .05 && t < TL.CRUSH + .5 ? 'flash' : 'red'; P.armL = [205, 545 + 6 * Math.sin(t * 3)]; }   // the can held up, dainty
  else if (t < TL.WATER0) { P.eye = 'happy'; walkSeg(TL.TURN, TL.WALK1, 560, 1980); P.armL = lerp2([205, 545], rpt(P, -250, -330), smooth(TL.TURN, TL.TURN + .4, t)); }
  else if (t < TL.ROW0) {                                                     // bends over pot 3 and waters it, then keeps sprinkling
    P.x = 1980; P.eye = 'happy'; const k = smooth(TL.WATER0 - .1, TL.WATER0 + .3, t);
    P.lean = -.12 * k; P.armL = lerp2([1980 - 1.35 * 250, 1060 - 1.35 * 330], [1720, 1000], k); P.canTilt = .9 * k; P.pour = k; P.pourTo = [1650, 1080];
  } else if (t < TL.BACK0) {                                                  // sweeps the row right to left, then stands there
    const sx = SWEEP(t); P.x = clamp(sx + 330, 1520, 2400); P.eye = t > TL.ROW0 + .3 && t < TL.ROW1 + .4 ? 'heart' : 'happy';
    const on = t < TL.ROW1 ? 1 : 1 - smooth(TL.ROW1, TL.ROW1 + .3, t);
    P.lean = -.1 * on; P.armL = [sx + 70, 1000 - 40 * (1 - on)]; P.canTilt = .9 * on; P.pour = on; P.pourTo = [sx, 1080];
    if (t > TL.ROW0 && t < TL.ROW1) { P.walk = (t - TL.ROW0) / .5; P.bob = -8 * Math.abs(Math.sin(P.walk * 3.1416)); }
  } else {
    P.eye = 'happy'; walkSeg(TL.BACK0, TL.BACK1, 1600, 620);
    const pin = smooth(TL.BACK1 - .15, TL.BACK1 + .3, t), pout = smooth(TL.POT0 - .3, TL.POT0, t);
    const HEAD = [VX + 6, 735];                                              // the top of her head
    if (t < TL.POT0) { P.armL = lerp2(rpt(P, -250, -330), [HEAD[0] + 80, 560], pin); P.canTilt = 1.15 * pin * (1 - pout); P.pour = t > TL.BACK1 + .1 && t < TL.POT0 - .2 ? 1 : 0; P.pourTo = HEAD; }
    else if (t < TL.TAG0) {                                                  // the drizzle while she stands in her pot
      P.armL = [HEAD[0] + 90, 470 + 10 * Math.sin(t * 2)]; const d = t > V.L6.t + .2 && t < V.L6.t + 1.4; P.canTilt = d ? .9 : .2; P.pour = d ? .55 : 0; P.pourTo = HEAD;
    } else { P.armL = [HEAD[0] + 90, 470]; P.canTilt = .9; P.pour = t < TL.TAG1 + 1.2 ? .4 : 0; P.pourTo = HEAD; }
    // the giant pot: lowered in by its right claw, set down in front of her
    if (t >= TL.POT0 - .1) {
      const k = smooth(TL.POT0, TL.POT1, t), rest = LCT - 90;
      P.pot = { x: VX, y: lerp(-260, rest, k * k) };
      if (t < TL.POT1 + .45) { P.armR = [VX + 120, P.pot.y - 34 - 60 * smooth(TL.POT1 + .05, TL.POT1 + .45, t)]; P.front = true; }
    }
    if (t >= TL.TAG0 - .4) {                                                 // the plant tag: down from above, into the soil left of her
      const k = smooth(TL.TAG0 - .3, TL.TAG1, t), up = smooth(TL.TAG1 + .25, TL.TAG1 + .8, t);
      P.tag = { x: VX + 185, y: lerp(520, 1060, k) };
      P.armR = [P.tag.x + 10, lerp(P.tag.y - 70, 420, up)]; P.front = false; P.tagHeld = k < 1 || up < .05;
      if (up >= 1) P.armR = null;
    }
  }
  return P;
}
function rpt(P, lx, ly) {                                                     // robot local → world
  const a = P.lean, s = RS; return [P.x + s * (lx * Math.cos(a) - ly * Math.sin(a)), P.y + P.bob + s * (lx * Math.sin(a) + ly * Math.cos(a))];
}
function drawRobotBody(g, P, t) {
  const s = RS, lw = 4.6 / s;
  // legs (mostly behind the fence / wall): thighs swing as it walks
  for (const sx of [-1, 1]) {
    const sw = P.walk ? 26 * Math.sin(P.walk * 3.1416 + (sx > 0 ? 3.1416 : 0)) : 0;
    const [hx, hy] = rpt(P, sx * 78, 10), [kx, ky] = rpt(P, sx * 84 + sw, 230 - Math.abs(sw) * .6), [fx, fy] = rpt(P, sx * 82 + sw * .4, 430);
    rTube(g, [hx, hy, kx, ky, fx, fy], 96, RB.body, RB.bodyS);
  }
  g.save(); g.translate(P.x, P.y + P.bob); g.rotate(P.lean); g.scale(s, s);
  // pelvis, torso
  tShape(g, RB.dark, gg => gg.roundRect(-118, -50, 236, 82, 18), lw);
  const torso = gg => { gg.moveTo(-160, -40); gg.lineTo(-205, -420); gg.quadraticCurveTo(-200, -470, -150, -478); gg.lineTo(150, -478); gg.quadraticCurveTo(200, -470, 205, -420); gg.lineTo(160, -40); gg.closePath(); };
  tShape(g, RB.body, torso, lw); tShade(g, torso, RB.bodyS, gg => gg.rect(110, -500, 120, 480)); tShade(g, torso, RB.bodyL, gg => gg.rect(-210, -480, 30, 440));
  for (const [rx, ry] of [[-180, -440], [180, -440], [-150, -70], [150, -70]]) tEllipse(g, rx, ry, 7, 7, RB.bodyL, lw);
  // the chest plate: DOOM-BOT / 50 FT
  tShape(g, RB.plate, gg => gg.roundRect(-150, -430, 300, 230, 16), lw);
  tText(g, 'DOOM-BOT', 0, -378, 50, '#ff4d5e', '"Bungee"', 'center', 400);
  tText(g, '50 FT', 0, -292, 74, '#ffd23f', '"Bungee"', 'center', 400);
  tShape(g, RB.bodyS, gg => gg.roundRect(-70, -170, 140, 70, 10), lw);                          // a vent
  for (let i = 0; i < 4; i++) tLine(g, [-50 + i * 33, -158, -50 + i * 33, -112], lw);
  // neck, head
  tShape(g, RB.dark, gg => gg.rect(-46, -520, 92, 50), lw);
  const head = gg => gg.roundRect(-140, -735, 280, 222, 34);
  tShape(g, RB.body, head, lw); tShade(g, head, RB.bodyS, gg => gg.rect(90, -740, 70, 240));
  for (const sx of [-1, 1]) tShape(g, RB.dark, gg => gg.roundRect(sx * 140 - (sx > 0 ? 0 : 26), -660, 26, 80, 8), lw);       // ear bolts
  tLine(g, [0, -735, 0, -800], lw * 1.6); tEllipse(g, 0, -808, 14, 14, '#ff4d5e', lw);
  // the daisy clipped to its head (frame 1's clue: it was always a gardener)
  g.save(); g.translate(108, -735); g.rotate(.4);
  tLine(g, [0, 0, 0, 40], lw * 1.2);
  for (let i = 0; i < 8; i++) { g.save(); g.rotate(i * .785); tShape(g, '#ffffff', gg => gg.ellipse(0, -20, 8, 16, 0, 0, 6.2832), lw * .8); g.restore(); }
  tEllipse(g, 0, 0, 10, 10, '#ffd23f', lw * .8); g.restore();
  // eyes: two lamps (red: menacing; flash: brighter on "Crush"; happy: ^ ^; heart)
  for (const sx of [-1, 1]) {
    const ex = sx * 62, ey = -640;
    tShape(g, '#1f2238', gg => gg.ellipse(ex, ey, 44, 40, 0, 0, 6.2832), lw);
    if (P.eye === 'red' || P.eye === 'flash') {
      g.save(); g.shadowColor = '#ff2a3a'; g.shadowBlur = P.eye === 'flash' ? 60 : 22; tShape(g, P.eye === 'flash' ? '#ffb0b0' : '#ff3b3b', gg => gg.ellipse(ex, ey + 4, 30, 24, 0, 0, 6.2832), lw * .6); g.restore();
      tShape(g, RB.body, gg => { gg.moveTo(ex - sx * 48, ey - 46); gg.lineTo(ex + sx * 48, ey - 18); gg.lineTo(ex + sx * 48, ey - 50); gg.closePath(); }, lw);   // angry brow plates
    } else if (P.eye === 'heart') {
      g.save(); g.shadowColor = '#ff6fa8'; g.shadowBlur = 18; g.beginPath(); heartPath(g, ex, ey + 2, 22); g.fillStyle = '#ff6fa8'; g.fill(); g.restore();
    } else {
      g.save(); g.shadowColor = '#7dfcff'; g.shadowBlur = 16; g.beginPath(); g.moveTo(ex - 24, ey + 10); g.quadraticCurveTo(ex, ey - 26, ex + 24, ey + 10);
      g.lineWidth = 11; g.strokeStyle = '#7dfcff'; g.lineCap = 'round'; g.stroke(); g.restore();
    }
  }
  tShape(g, '#1f2238', gg => gg.roundRect(-70, -580, 140, 38, 8), lw);                          // the grille mouth
  for (let i = 0; i < 6; i++) tLine(g, [-50 + i * 20, -576, -50 + i * 20, -546], lw * .7);
  if (P.eye === 'happy' || P.eye === 'heart') for (const sx of [-1, 1]) { g.fillStyle = 'rgba(255,120,160,.45)'; g.beginPath(); g.ellipse(sx * 104, -586, 18, 10, 0, 0, 6.2832); g.fill(); }
  // shoulders
  for (const sx of [-1, 1]) tEllipse(g, sx * 205, -425, 58, 58, RB.bodyS, lw);
  g.restore();
}
function heartPath(g, x, y, r) { g.moveTo(x, y + r * .9); g.bezierCurveTo(x - r * 1.6, y - r * .1, x - r * .8, y - r * 1.3, x, y - r * .45); g.bezierCurveTo(x + r * .8, y - r * 1.3, x + r * 1.6, y - r * .1, x, y + r * .9); g.closePath(); }
// an arm from its shoulder to a world point, the claw at the end (open: it lets go)
function robotArm(g, P, sx, to, open) {
  const [sxw, syw] = rpt(P, sx * 205, -425);
  const tgt = to || rpt(P, sx * 250, -40);                                   // at rest: hanging by its side
  const mx = (sxw + tgt[0]) / 2, my = (syw + tgt[1]) / 2, dx = tgt[0] - sxw, dy = tgt[1] - syw, L = Math.hypot(dx, dy) || 1;
  const bend = Math.max(0, 520 - L) * .45 * sx;                              // the elbow bows outward when the claw is close
  const ex = mx + (-dy / L) * bend * -1, ey = my + (dx / L) * bend * -1;
  rTube(g, [sxw, syw, (sxw + ex) / 2, (syw + ey) / 2, ex, ey], 70, RB.body, RB.bodyS);
  tEllipse(g, ex, ey, 34, 34, RB.dark, 4.4);
  rTube(g, [ex, ey, (ex + tgt[0]) / 2, (ey + tgt[1]) / 2, tgt[0], tgt[1]], 62, RB.body, RB.bodyS);
  const an = Math.atan2(tgt[1] - ey, tgt[0] - ex);
  g.save(); g.translate(tgt[0], tgt[1]); g.rotate(an - 1.5708);
  tShape(g, RB.dark, gg => gg.roundRect(-40, -12, 80, 36, 10), 4.4);                         // the wrist
  const o = open ? .5 : 0;
  for (const s2 of [-1, 1]) tShape(g, RB.bodyS, gg => { gg.moveTo(s2 * 34, 18); gg.quadraticCurveTo(s2 * (52 + 30 * o), 60, s2 * (16 + 20 * o), 92); gg.lineTo(s2 * (8 + 18 * o), 80); gg.quadraticCurveTo(s2 * (30 + 24 * o), 56, s2 * 16, 22); gg.closePath(); }, 4.4);
  g.restore();
  return [tgt[0], tgt[1]];
}
// the tiny pink watering can, held by its handle at (x, y); tilt 0..1.2 (spout to the left, toward what it waters)
function wateringCan(g, x, y, tilt) {
  const SCN = 1.3; g.save(); g.translate(x, y + 70 * SCN); g.rotate(-tilt * .9); g.scale(SCN, SCN);
  tShape(g, '#ff8fc0', gg => { gg.moveTo(-40, -30); gg.lineTo(-96, -66); gg.lineTo(-92, -76); gg.lineTo(-34, -46); gg.closePath(); }, 4);   // spout
  tShape(g, '#ff8fc0', gg => gg.ellipse(-100, -72, 14, 10, -.6, 0, 6.2832), 4);                                                    // rose
  tShape(g, '#ff8fc0', gg => gg.roundRect(-46, -50, 92, 78, 16), 4.4); tShade(g, gg => gg.roundRect(-46, -50, 92, 78, 16), '#e0679f', gg => gg.rect(18, -60, 40, 100));
  tShape(g, null, gg => { gg.moveTo(-30, -50); gg.quadraticCurveTo(0, -96, 30, -50); }, 8);                                        // the handle
  tShape(g, '#fff4fa', gg => gg.ellipse(-8, -10, 14, 10, 0, 0, 6.2832), 2.4);
  g.restore();
  // the spout's rose, in world space (for the water)
  const a = -tilt * .9, rx = -100 * SCN, ry = -72 * SCN, oy = 70 * SCN;
  return [x + rx * Math.cos(a) - ry * Math.sin(a), y + oy + rx * Math.sin(a) + ry * Math.cos(a)];
}
function water(g, from, to, amt, t) {
  if (amt <= 0) return;
  const mid = [(from[0] + to[0]) / 2 - 20, Math.min(from[1], to[1]) - 10];
  g.save(); g.globalAlpha = .85 * amt; g.lineCap = 'round';
  for (let i = -1; i <= 1; i++) {
    g.beginPath(); g.moveTo(from[0] + i * 6, from[1]); g.quadraticCurveTo(mid[0] + i * 10, mid[1] + 40, to[0] + i * 18, to[1]);
    g.setLineDash([26, 14]); g.lineDashOffset = -t * 420 + i * 9; g.lineWidth = 7; g.strokeStyle = '#8fd8ff'; g.stroke();
  }
  g.setLineDash([]);
  for (let i = 0; i < 5; i++) { const ph = (t * 3.1 + i * .2) % 1, px = to[0] + (i - 2) * 16 + ph * (i - 2) * 22, py = to[1] - ph * 30 + ph * ph * 60; tEllipse(g, px, py, 5, 7, '#bfeaff', 2); }
  g.restore();
}
// the giant terracotta pot (front), set down in front of Vera: (x, y) = the rim top centre
function giantPot(g, x, y) {
  const w = 230;
  tShape(g, '#d0703f', gg => { gg.moveTo(x - w, y + 40); gg.lineTo(x + w, y + 40); gg.lineTo(x + w * .78, y + 720); gg.lineTo(x - w * .78, y + 720); gg.closePath(); }, 5);
  tShade(g, gg => { gg.moveTo(x - w, y + 40); gg.lineTo(x + w, y + 40); gg.lineTo(x + w * .78, y + 720); gg.lineTo(x - w * .78, y + 720); gg.closePath(); }, '#b55a2f', gg => gg.rect(x + w * .4, y, w, 760));
  tShape(g, '#6b4a2e', gg => gg.rect(x - w + 14, y + 8, 2 * w - 28, 22), 3);                          // the soil, round her waist
  tShape(g, '#e08450', gg => gg.roundRect(x - w - 16, y + 20, 2 * w + 32, 58, 10), 5);              // the rim
}
function plantTag(g, x, y) {
  tShape(g, '#f6f0d8', gg => gg.rect(x - 5, y, 10, 150), 3);
  tShape(g, '#ffffff', gg => gg.roundRect(x - 86, y - 74, 172, 92, 10), 4);
  tText(g, 'VERA', x, y - 46, 32, '#2b7a3a', '"Bungee"', 'center', 400);
  tText(g, 'WATER DAILY', x, y - 10, 22, '#2b7a3a', '"Bungee"', 'center', 400);
}

// ---------------------------------------------------------------- Vera's wet hair and the drips ride her head group (lab.js calls l2End
// twice per draw; the second call closes the head group)
let HEADFX = null, HEADN = 0;
const _l2End = l2End;
l2End = function (g, on) { if (HEADFX && (++HEADN % 2 === 0)) HEADFX(g); return _l2End(g, on); };
function headFx(t) {
  if (t < TL.SPLASH) return null;
  const wet = clamp((t - TL.SPLASH) / .15);
  return g => {
    g.save(); g.globalAlpha = .9 * wet;
    for (const [x0, y0, x1, y1, x2, y2] of [[-34, -282, -40, -250, -42, -214], [-12, -288, -14, -262, -18, -236], [14, -286, 18, -258, 20, -234], [36, -270, 44, -240, 46, -206]]) tCurve(g, x0, y0, x1, y1, x2, y2, 3, '#7fc4f0');
    for (const [x, y, ph] of [[-46, -166, 0], [44, -168, .37], [-30, -168, .71], [2, -176, .2], [48, -204, .55]]) {        // drips falling off the hair ends
      const k = ((t - TL.SPLASH) * 1.4 + ph) % 1; tShape(g, '#9fe0ff', gg => { gg.moveTo(x, y + k * 60 - 8); gg.quadraticCurveTo(x + 6, y + k * 60 + 4, x, y + k * 60 + 8); gg.quadraticCurveTo(x - 6, y + k * 60 + 4, x, y + k * 60 - 8); gg.closePath(); }, 1.8);
    }
    g.restore();
  };
}

// ---------------------------------------------------------------- who does what
function veraState(t) {
  const o = { expr: 'scheme', mouth: mouthFor('VERA', t), blink: blinkAt(0, t), tube: false };
  if (t < TL.TURN + .3) o.point = 1;                                                            // frame 1: commanding the robot
  else if (t < V.L3.t) { o.expr = 'fluster'; o.point = .5 + .5 * smooth(V.L2.t + .2, V.L2.t + .45, t); }   // "Not water! CRUSH!"
  else if (t < V.L4.t) o.expr = 'fluster';                                                      // "It's very gentle."
  else if (t < TL.SPLASH) { o.expr = 'scheme'; o.point = 1 - smooth(TL.BACK1 - .3, TL.BACK1, t); }        // "I said DESTROY!"
  else if (t < TL.SPLASH + .9) { o.expr = 'fluster'; }                                           // soaked
  else { o.expr = 'cool'; o.blink = o.blink || (t > V.L6.t + .2 && t < V.L6.t + 2.0 && (t * 10 | 0) % 7 === 0); }   // wilting
  return o;
}
function cleoState(t) {
  const o = { expr: 'deadpan', mouth: mouthFor('CLEO', t), blink: blinkAt(1, t) };
  if (t < TL.TURN) o.look = -.6;                                                                 // up at the robot
  if (t >= TL.SPLASH - .2 && t < V.L5.t) o.look = -1;                                            // at Vera, soaked
  if (t >= TL.TAG0) o.look = -1;                                                                 // at the tag
  return o;
}
function drawWorld(t) {
  const P = robotPose(t);
  c.drawImage(ST.back, 0, 0);
  drawRobotBody(c, P, t);
  if (!P.front) robotArm(c, P, 1, P.armR, false);                           // its right claw: at rest, or behind her
  c.drawImage(ST.mid, 0, 0);
  drawPots(t);
  const holdCan = robotArm(c, P, -1, P.armL, false);
  const rose = wateringCan(c, holdCan[0], holdCan[1], P.canTilt);
  if (P.pourTo && P.pour > 0 && P.pourTo[0] > 1100) water(c, rose, P.pourTo, P.pour, t);
  // the cast (the yard only), the bench in front
  c.save(); c.beginPath(); c.rect(-400, -400, 1120 + 400, LCT + 400); c.clip();
  HEADFX = headFx(t); HEADN = 0;
  drawVera2(c, VX, LCT, S, veraState(t));
  HEADFX = null;
  drawCleo2(c, CX, LCT, S, cleoState(t));
  c.restore();
  c.drawImage(ST.front, 0, LCT - 40);
  if (P.pourTo && P.pour > 0 && P.pourTo[0] < 1100) water(c, rose, P.pourTo, P.pour, t);
  if (t >= TL.SPLASH && t < TL.SPLASH + .45) {                              // the splash on her head
    const k = (t - TL.SPLASH) / .45, [hx, hy] = [VX, 740]; c.save(); c.globalAlpha = 1 - k;
    for (let a = 0; a < 9; a++) { const an = -3.0 + a * .37, r = 40 + 120 * k; tShape(c, '#9fe0ff', gg => gg.ellipse(hx + Math.cos(an) * r, hy + Math.sin(an) * r * .7 + 40 * k * k, 9, 13, an, 0, 6.2832), 2.4); }
    c.restore();
  }
  if (P.tag && !P.tagHeld) plantTag(c, P.tag.x, P.tag.y);
  if (P.pot) giantPot(c, P.pot.x, P.pot.y);
  if (P.tag && P.tagHeld) plantTag(c, P.tag.x, P.tag.y);
  if (P.front) robotArm(c, P, 1, P.armR, t > TL.POT1 + .05 && P.tag == null);
  if (t >= TL.POT1 && t < TL.POT1 + .3) {                                   // the thud: dust
    const k = (t - TL.POT1) / .3; c.save(); c.globalAlpha = 1 - k;
    for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) tEllipse(c, VX + sx * (220 + 60 * k + i * 30), LCT + 120 - i * 40 - 30 * k, 26 + 20 * k, 18 + 10 * k, '#e8dcc6', 2.4);
    c.restore();
  }
}

// ---------------------------------------------------------------- cameras (SHOT2, Look 2): [centre x, centre y, zoom at start, at end]
const cam = (x, y, z0, z1, ww = W) => [clamp(x, 540 / z0, ww - 540 / z0), y, z0, z1];
const CAM = {
  OPEN: cam(540, 880, 1.15, 1.19),                                      // frame 1: DOOM-BOT 50 FT with a tiny pink can, Vera commanding
  STREET: cam(1620, 960, 1.0, 1.03, WW),                                // it strides across the street and waters one pot
  INSERT: SHOT2.insert(1650, 1095, 300, { fill: .85, push: .06 }),      // the wilted flower blooms
  VERA_CU: SHOT2.cu('VERA', { eyeAt: 820, push: .04 }),
  STREET2: cam(1660, 980, 1.05, 1.08, WW),                              // the whole row blooms
  CLEO_CU: SHOT2.cu('CLEO', { eyeAt: 800, push: .04 }),
  VERA_PUSH: SHOT2.push(SHOT2.cu('VERA', { eyeAt: 820 }), .14),         // the biggest punchline
  WIDE_BACK: cam(540, 900, 1.12, 1.16),                                 // it walks back, the can over her head, the giant pot
  OTS_VERA: SHOT2.fx('OTS_VERA', SHOT2.ots('VERA', 'CLEO', { fill: .36, eyeAt: 760, shoulderX: 430, shoulderY: 1400, shoulderS: 280 })),
  VERA_MED: SHOT2.med('VERA', { dx: 60, eyeAt: 900 }),                  // "...I am wilting." (the drizzle from above)
  END: SHOT2.two('VERA', 'CLEO', { eyeAt: 1030 }),                      // the plant tag; faces under y 780 for the card
};

// ---------------------------------------------------------------- frame
const STOMPS = [];
function drawScene(t) {
  const shot = shotAt(t), n = shot[0], sk = (t - shot[1]) / Math.max(.01, shot[2] - shot[1]);
  c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#7fc6ff'; c.fillRect(0, 0, W, H);
  let shake = 0; for (const s of STOMPS) if (t >= s && t < s + .25) shake = 7 * Math.sin((t - s) * 70) * (1 - (t - s) / .25);
  if (t >= TL.POT1 && t < TL.POT1 + .3) shake = 9 * Math.sin((t - TL.POT1) * 70) * (1 - (t - TL.POT1) / .3);
  applyCam(c, CAM[n], sk, shake);
  drawWorld(t);
}
function render(t) {
  t = clamp(t, 0, DUR - 1e-3);
  drawScene(t);
  composeFrame(OUT, SC, t);
  endCard(OUT, t, 'vl');   // owner 11/9 + 11/13 + 11/16: the cast, NEW EPISODE EVERY DAY, 2.5 s (TL.ENDCARD), and TL.ASK under it
}
window.render = render;

// ---------------------------------------------------------------- sound cues (tools/mix.py): every action on its frame, in its space
const panX = x => Math.max(-1, Math.min(1, (x - 540) / 540));
for (const [t0, t1] of [[TL.TURN, TL.WALK1], [TL.BACK0, TL.BACK1]]) for (let s = t0 + .42; s < t1 - .05; s += .42) STOMPS.push(+s.toFixed(3));
window.EV = [
  { type: 'hum', t: 0, dur: DUR - TL.ENDCARD + .4, pan: 0 },                          // the robot idles
  { type: 'cloth', t: .05, gdb: -8, pan: panX(VX) },
  { type: 'servo', t: TL.CRUSH, pan: 0 },                                             // "Crush": its eyes flash
  { type: 'servo', t: TL.TURN, gdb: -4, pan: .3 },                                    // it turns
  ...STOMPS.map(s => ({ type: 'stomp', t: s, gdb: s < TL.WALK0 || s > TL.BACK0 ? 0 : -2, pan: s > TL.BACK0 ? -.2 : .3 })),
  { type: 'pour', t: TL.WATER0 + .2, pan: .3 },                                       // the first pot
  { type: 'bloom', t: TL.BLOOM, pan: .2 },
  { type: 'sparkle', t: TL.BLOOM + .05, gdb: -2, pan: .2 },
  { type: 'cloth', t: V.L2.t + .15, gdb: -6, pan: panX(VX) },                         // "Not water! CRUSH!"
  { type: 'pour', t: TL.ROW0 + .15, gdb: -2, pan: .4 },                               // the row
  ...POTS.map((p, i) => ({ type: 'bloom', t: bloomAt(i, 1e9) })).filter(e => e.t > TL.ROW0).map((e, i) => ({ ...e, gdb: -1 + i * .5, pan: .6 - i * .3 })),
  { type: 'sparkle', t: TL.ROW1 - .3, gdb: -3, pan: 0 },
  { type: 'cloth', t: V.L4.t + .1, gdb: -6, pan: panX(VX) },                          // "I said DESTROY!"
  { type: 'pour', t: TL.BACK1 + .15, gdb: 1, pan: panX(VX) },                         // the can over her head
  { type: 'splash', t: TL.SPLASH, pan: panX(VX) },
  { type: 'whoosh', t: TL.POT0 + .1, pan: panX(VX) },                                 // the giant pot comes down
  { type: 'pot_thud', t: TL.POT1, pan: panX(VX) },
  { type: 'pour', t: V.L6.t + .2, gdb: -9, pan: panX(VX) },                           // the drizzle
  { type: 'servo', t: TL.TAG0 - .3, gdb: -6, pan: panX(VX) },                         // the tag
  { type: 'blip', t: TL.TAG1, pan: panX(VX) },
];

(async () => {
  try {
    await toonFonts('../channel/brand/fonts/');
    buildSet();
    render(0);
    window.READY = true;
  } catch (e) { window.INIT_ERROR = String(e && e.stack || e); }
})();

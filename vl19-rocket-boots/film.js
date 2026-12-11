// Volt Labs, episode 19: "Rocket Boots" (length_test: current). On the roof Vera holds up a fizzing, smoking rocket boot and grins:
// "Rocket boots! Zero brakes! Brakes are for quitters!" Cleo, with a sandwich: "How do you land?" "Landing is a future problem."
// She stomps, the boots ignite, and she takes off over the parapet. "I'm flying! Cleo, I'm flying!" On her lap round the roof she
// flies through the washing line and comes out wearing the bedsheet as a cape (the left boot sputters once). "Cleo! How do I stop?!"
// "Sounds like a future problem." "When does the fuel run out?!" "Tuesday." "It's Monday!" She swoops past: "Cleo! Throw me
// something!" Cleo throws her sandwich; Vera catches it on the next pass. "...Thanks." Cleo: "See you Tuesday." Vera keeps circling
// the neighborhood with her smoke trail. (A hairline crack in the left nozzle, for episode 43.)
// Script: channel/scripts/VL19_rocket_boots.md. Look 2 (TL.LOOK = 2, TL.ACT, SHOT2 cameras; vmkit.js how-to). Original season-1 style.
// Camera/lighting (channel/CAMERA_LIGHTING.md, the VL18 engine): a pinhole camera with parallax over four depth planes per set (the
// roof: sky and city / water tower, chimney / the cast at the parapet / blurred roof junk in front; the sky: the far neighborhood /
// clouds / Vera / nothing), drawings on 2s under a camera that moves every frame, a cool top rim and a warm key on the cast, bloom on
// the sun and the flames, a light vignette and a fixed-seed grain. The roof, the boots, the smoke, the sheet and the sandwich are drawn
// here; Vera and Cleo are channel/brand/lab.js (unchanged). Deterministic: render(t) draws frame t; window.EV lists the sound cues.
'use strict';
const cv = document.getElementById('c'), OUT = cv.getContext('2d', { alpha: false });
const SC = document.createElement('canvas'); SC.width = W; SC.height = H;
const c = SC.getContext('2d', { alpha: false });
const DUR = TL.DUR; window.DUR = DUR;
const V = Object.fromEntries(TL.VO.map(v => [v.id, v]));
V.L1.s0 = -.1;                                     // the first caption is up on frame 1 (the hook reads with the sound off)
const endOf = k => V[k].t + V[k].dur;
const smooth = (a, b, t) => ease(clamp((t - a) / (b - a)));
const bump = (a, b, c2, d, t) => smooth(a, b, t) * (1 - smooth(c2, d, t));
const ON2 = t => Math.floor(t * 12 + 1e-6) / 12;
const S = 190, K9 = S / 100, VX = VERA.x, CX = CLEO.x;
const bez = (p0, p1, p2, k) => [(1 - k) * (1 - k) * p0[0] + 2 * (1 - k) * k * p1[0] + k * k * p2[0], (1 - k) * (1 - k) * p0[1] + 2 * (1 - k) * k * p1[1] + k * k * p2[1]];
const shotT = n => TL.SHOTS.find(s => s[0] === n);
const hash = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// ---------------------------------------------------------------- outdoor light: the sun upper left, a warm rim, a sky-blue haze (VL15)
K2.LIGHT.vl = Object.assign({}, K2.LIGHT.vl, {
  rims: { left: [[-.7, -.72], '#fff0c4', .32], right: [[-.7, -.72], '#fff0c4', .32] },
  amb: ['#4f86c6', .04], vig: .26, fall: .18, haze: ['#bfe0ff', .12], shade: '#c6cfe2',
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
const toScr = (P, x, y) => [P.ex + x * P.Z, P.ey + y * P.Z];
function coc(cam, zd) {
  const a = plane(cam, zd), b = plane(cam, 0); if (!a) return 0;
  return Math.min(26, .8 * 27 * Math.abs(a.Z - b.Z) / Math.max(.6, b.Z));
}

// ---------------------------------------------------------------- cameras: [x, y, zoom at start, zoom at end]; .k = keyed moves
const CAM = {
  OPEN: SHOT2.cu('VERA', { fill: .29, dx: 90, eyeAt: 660, push: .03 }),      // frame 1: her grin and the smoking boot, both big
  CLEO_CU: SHOT2.cu('CLEO', { eyeAt: 760, dx: -30 }),                           // "How do you land?"
  VERA_CU: SHOT2.cu('VERA', { fill: .4, dx: 60, eyeAt: 780 }),                  // "Landing is a future problem."
  BOOTS: [540, 960, 1, 1.04],                                                   // the boots on the gravel: stomp, ignition, up
  LIFTOFF: [545, 960, 1.24, 1.24],                                              // she rises over the parapet (tilt up with her)
  SKY_CU: SHOT2.cu('VERA', { x: 540, eyeAt: 760, fill: .42 }),                  // "I'm flying! Cleo, I'm flying!"
  LAP: [150, 530, 1.9, 1.9],                                                    // the lap: through the washing line (pan with her)
  SKY_PUSH: SHOT2.push(SHOT2.cu('VERA', { x: 540, eyeAt: 780, fill: .44 }), .14),   // "Cleo! How do I stop?!"
  CLEO_UP: SHOT2.cu('CLEO', { eyeAt: 820, fill: .4, angle: 'low' }),            // "Sounds like a future problem."
  SKY_MED: SHOT2.med('VERA', { x: 540, eyeAt: 640 }),                           // "When does the fuel run out?!"
  CLEO_CU2: SHOT2.cu('CLEO', { eyeAt: 780, fill: .48, push: 0 }),               // "Tuesday." (held)
  SKY_CU2: SHOT2.cu('VERA', { x: 540, eyeAt: 800, fill: .52, push: .06 }),      // "It's Monday!"
  PASS: SHOT2.med('CLEO', { dx: -170, eyeAt: 1120 }),                           // two passes, the throw, the catch
  SKY_MED2: SHOT2.med('VERA', { x: 540, eyeAt: 700, fill: .28 }),               // "...Thanks."
  END: SHOT2.med('CLEO', { dx: -150, eyeAt: 1060, fill: .26 }),                 // "See you Tuesday." she circles behind
};
CAM.LIFTOFF.k = [[TL.RISE0 - .1, { x: 545, y: 960, z: 1.24 }], [shotT('LIFTOFF')[2] - .3, { x: 520, y: 640, z: 1.18 }]];
CAM.LAP.k = [[TL.LAP0, { x: 150, y: 530, z: 1.9 }], [shotT('LAP')[2], { x: 1100, y: 530, z: 1.9 }], 'lin'];
const SET = { OPEN: 'roof', CLEO_CU: 'roof', VERA_CU: 'roof', BOOTS: 'floor', LIFTOFF: 'roof', SKY_CU: 'sky', LAP: 'roof', SKY_PUSH: 'sky',
  CLEO_UP: 'roof', SKY_MED: 'sky', CLEO_CU2: 'roof', SKY_CU2: 'sky', PASS: 'roof', SKY_MED2: 'sky', END: 'roof' };
const shotOf = t => { for (const s of TL.SHOTS) if (t >= s[1] && t < s[2]) return s; return TL.SHOTS[TL.SHOTS.length - 1]; };
function shake(t) {                                                   // the ignition rattles the camera; the sputter jolts it
  let a = 0;
  if (t >= TL.IGN && t < TL.UP + .9) a = 9 * (1 - smooth(TL.UP + .2, TL.UP + .9, t)) * smooth(TL.IGN, TL.IGN + .08, t);
  if (t >= TL.SPUT && t < TL.SPUT + .4) a = 6 * (1 - (t - TL.SPUT) / .4);
  return [a * Math.sin(t * 93), a * .7 * Math.cos(t * 71)];
}
function camAt(t) {
  const sh = shotOf(t), n = sh[0], C = CAM[n], sk = (t - sh[1]) / Math.max(.01, sh[2] - sh[1]), [jx, jy] = shake(t);
  if (C.k) {
    const [[ta, A], [tb, B], mode] = C.k, e = mode === 'lin' ? clamp((t - ta) / (tb - ta)) : smooth(ta, tb, t);
    return { n, sh, x: lerp(A.x, B.x, e) + jx, y: lerp(A.y, B.y, e) + jy, z: lerp(A.z, B.z, e) };
  }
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
function puff(g, x, y, r, a, col = '#e9ecf3') {               // one soft smoke puff
  if (a <= 0 || r <= 0) return;
  g.save(); g.globalAlpha = a; blobs(g, [[x - r * .45, y + r * .1, r * .62], [x + r * .4, y + r * .05, r * .66], [x, y - r * .3, r * .7]], col, '#c3c9d6', 3); g.restore();
}

// ---------------------------------------------------------------- the rocket boot (origin: the top of the chrome cuff), toe toward dir
const FLAMES = [];
function flame(g, x, y, len, w, t, seed = 0) {
  if (len <= 2) return;
  const fl = 1 + .14 * Math.sin(t * 61 + seed * 3) + .08 * Math.sin(t * 37 + seed);
  const L = len * fl;
  const drop = (l, ww, col) => { g.beginPath(); g.moveTo(x - ww, y); g.bezierCurveTo(x - ww * 1.1, y + l * .45, x - ww * .25, y + l * .8, x, y + l); g.bezierCurveTo(x + ww * .25, y + l * .8, x + ww * 1.1, y + l * .45, x + ww, y); g.closePath(); g.fillStyle = col; g.fill(); };
  g.save(); g.lineWidth = TOON.LW * 1.4; g.strokeStyle = '#7a2a10';
  g.beginPath(); g.moveTo(x - w, y); g.bezierCurveTo(x - w * 1.1, y + L * .45, x - w * .25, y + L * .8, x, y + L); g.bezierCurveTo(x + w * .25, y + L * .8, x + w * 1.1, y + L * .45, x + w, y); g.stroke();
  drop(L, w, '#ff7a1a'); drop(L * .72, w * .7, '#ffd23f'); drop(L * .4, w * .38, '#fffbe6');
  g.restore();
  const T = g.getTransform(); FLAMES.push([T.a, T.e, T.f, x, y, len, w]);
}
function sparks(g, x, y, t, n, r, seed = 0) {
  g.save(); g.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const ph = (t * 3.1 + hash(i + seed * 17)) % 1, a = -1.57 + (hash(i * 3 + seed) - .5) * 3.4, d = r * (.3 + ph);
    g.globalAlpha = 1 - ph; g.strokeStyle = i % 2 ? '#ffd23f' : '#fff3a0'; g.lineWidth = 4;
    g.beginPath(); g.moveTo(x + Math.cos(a) * d, y + Math.sin(a) * d + ph * ph * r * .6); g.lineTo(x + Math.cos(a) * (d + 14), y + Math.sin(a) * (d + 14) + ph * ph * r * .6); g.stroke();
  }
  g.restore();
}
function boot(g, x, y, k, o = {}) {
  const dir = o.dir || 1;
  g.save(); g.translate(x, y); g.scale(k * dir, k);
  if (o.fire) flame(g, -8, 252, o.fire, 22, o.t || 0, o.seed || 0);
  const shaft = gg => gg.roundRect(-46, 0, 92, 178, 18);
  const foot = gg => { gg.moveTo(-46, 140); gg.lineTo(-48, 232); gg.lineTo(126, 232); gg.quadraticCurveTo(140, 232, 138, 212); gg.quadraticCurveTo(132, 168, 46, 150); gg.closePath(); };
  tShape(g, '#ff6a2a', foot, 3.6); tShade(g, foot, '#d9501a', gg => gg.rect(-60, 206, 210, 40));
  tShape(g, '#ff6a2a', shaft, 3.6); tShade(g, shaft, '#d9501a', gg => gg.rect(22, -10, 40, 200));
  tShape(g, '#2b2842', gg => gg.roundRect(-54, 226, 196, 20, 8), 3);                                 // the sole
  tShape(g, '#3b3f52', gg => gg.roundRect(-36, 238, 56, 16, 6), 3);                                   // the nozzle in the heel
  tEllipse(g, -8, 248, 18, 5, '#120d1e', 2);
  if (o.crack) { g.save(); g.strokeStyle = '#fff6d6'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(-24, 240); g.lineTo(-17, 246); g.lineTo(-21, 252); g.stroke(); g.restore(); }
  tShape(g, '#b6ff3b', gg => { gg.moveTo(-8, 40); gg.lineTo(22, 40); gg.lineTo(4, 88); gg.lineTo(24, 88); gg.lineTo(-14, 150); gg.lineTo(-2, 102); gg.lineTo(-20, 102); gg.closePath(); }, 2.6);
  const cuff = gg => gg.roundRect(-54, -10, 108, 36, 12);
  tShape(g, '#dfe6f0', cuff, 3.6); tShade(g, cuff, '#a9b3c6', gg => gg.rect(-60, 14, 120, 16));
  g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(-38, -4, 30, 6);
  g.restore();
}

// ---------------------------------------------------------------- the sandwich
function sandwich(g, x, y, k, rot = 0, bitten = false) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(k, k);
  const bread = (yy, h) => gg => gg.roundRect(-40, yy, 80, h, 10);
  tShape(g, '#c98b3a', bread(8, 16), 3);
  tShape(g, '#7ed957', gg => { gg.moveTo(-46, 6); for (let i = 0; i <= 8; i++) gg.lineTo(-46 + i * 11.5, i % 2 ? 12 : 2); gg.lineTo(46, 8); gg.lineTo(-46, 10); gg.closePath(); }, 2.4);
  tShape(g, '#ff5a4a', gg => gg.roundRect(-34, -4, 68, 8, 4), 2.4);
  tShape(g, '#ffd23f', gg => { gg.moveTo(-40, -6); gg.lineTo(40, -6); gg.lineTo(30, 4); gg.lineTo(-40, 0); gg.closePath(); }, 2.4);
  tShape(g, '#f2c77a', bread(-24, 18), 3); tShade(g, bread(-24, 18), '#c98b3a', gg => gg.rect(-44, -12, 90, 10));
  if (bitten) { g.save(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(44, -8, 13, 0, 6.2832); g.arc(40, 8, 11, 0, 6.2832); g.fill(); g.restore(); tShape(g, null, gg => { gg.arc(44, -8, 13, 2.2, 4.4); }, 2.4); }
  g.restore();
}

// ---------------------------------------------------------------- the roof set: sky and city (far), water tower and chimney (mid)
const FARPAD = 320, ST = {};
function buildRoofFar() {
  const b = document.createElement('canvas'); b.width = W + FARPAD * 2; b.height = H + 200; const g = b.getContext('2d'), R = mulberry32(31);
  const sky = g.createLinearGradient(0, 0, 0, LCT); sky.addColorStop(0, '#86cbff'); sky.addColorStop(.65, '#cdeeff'); sky.addColorStop(1, '#ffe8c6');
  g.fillStyle = sky; g.fillRect(0, 0, b.width, b.height);
  const sx = FARPAD + 150, sg = g.createRadialGradient(sx, 250, 30, sx, 250, 220); sg.addColorStop(0, 'rgba(255,246,190,.9)'); sg.addColorStop(1, 'rgba(255,246,190,0)');
  g.fillStyle = sg; g.fillRect(sx - 260, 0, 520, 600); tEllipse(g, sx, 250, 62, 62, '#fff4b4', 3);
  for (let x = -30; x < b.width; x += 120 + R() * 70) {
    const h = 150 + R() * 260, w = 110 + R() * 70, y0 = LCT - h;
    tShape(g, ['#b9a9cc', '#ab9dc3', '#c6b8d6'][(R() * 3) | 0], gg => gg.rect(x, y0, w, h + 260), 3);
    for (let wy = y0 + 30; wy < LCT - 30; wy += 62) for (let wx = x + 18; wx < x + w - 26; wx += 40) tShape(g, R() < .25 ? '#fff2b0' : '#8f82aa', gg => gg.rect(wx, wy, 18, 26), 2);
  }
  k2Haze(b);
  return b;
}
function buildParapet() {                                 // the brick parapet up to their waists, a stone cap; wide for the pans
  const PX = 900, f = document.createElement('canvas'); f.width = W + PX * 2; f.height = H - LCT + 300; const h = f.getContext('2d'), R = mulberry32(19);
  h.fillStyle = '#a8604a'; h.fillRect(0, 0, f.width, f.height);
  for (let r = 0, y = 26; y < f.height; r++, y += 46) for (let x = (r % 2) * -55; x < f.width; x += 110) { h.fillStyle = R() < .5 ? '#b56c52' : '#9c5843'; h.fillRect(x + 3, y + 3, 104, 40); }
  tShape(h, '#cfc8b8', gg => gg.rect(-10, 0, f.width + 20, 28), 4); tLine(h, [0, 28, f.width, 28], 3);
  return [f, PX];
}
function drawRoofMid(g, t) {
  // the water tower, left
  const wx = 30;
  for (const dx of [-70, 70]) rTube(g, [wx + dx, 760, wx + dx * 1.1, 1020, wx + dx * 1.2, LCT], 12, '#6b4f3e');
  rTube(g, [wx - 80, 900, wx, 905, wx + 80, 910], 8, '#6b4f3e');
  const tank = gg => gg.roundRect(wx - 120, 520, 240, 250, 20);
  tShape(g, '#9a6f50', tank, 4); tShade(g, tank, '#7b553b', gg => gg.rect(wx + 50, 510, 90, 270));
  for (const y of [580, 690]) tLine(g, [wx - 120, y, wx + 120, y], 3.4);
  tShape(g, '#7b553b', gg => { gg.moveTo(wx - 136, 524); gg.lineTo(wx, 430); gg.lineTo(wx + 136, 524); gg.closePath(); }, 4);
  // the chimney, right, with a thin curl of smoke
  const cx = 1060, chim = gg => gg.rect(cx - 60, 860, 120, LCT - 860);
  tShape(g, '#b0654c', chim, 4); tShade(g, chim, '#8e4d39', gg => gg.rect(cx + 20, 850, 50, 460));
  for (let y = 900; y < LCT; y += 44) tLine(g, [cx - 60, y, cx + 60, y], 2);
  tShape(g, '#cfc8b8', gg => gg.rect(cx - 74, 836, 148, 30), 4);
  for (let i = 0; i < 3; i++) { const k = (t * .35 + i / 3) % 1; puff(g, cx + Math.sin(k * 6 + i) * 20, 820 - k * 260, 18 + 26 * k, .5 * (1 - k)); }
  // a TV antenna on the next roof
  tLine(g, [820, 640, 820, 860], 5); for (let i = 0; i < 3; i++) tLine(g, [786 + i * 6, 660 + i * 30, 854 - i * 6, 660 + i * 30], 3.4);
}

// ---------------------------------------------------------------- the washing line (cast plane, behind the parapet) and the snag
const LINE = { x0: 400, x1: 680, y: 342 }, SHEET = { x0: 446, x1: 634, y0: 346, y1: 554 };
function drawLine(g, t) {
  if (t < TL.LAP0 - .01) return;
  for (const x of [LINE.x0, LINE.x1]) { rTube(g, [x, LINE.y - 20, x, 900, x, LCT], 10, '#8a8f9e'); tShape(g, '#6b7080', gg => gg.roundRect(x - 26, LINE.y - 26, 52, 14, 5), 3); }
  if (t < TL.SNAG) {
    const sag = 16, mid = (LINE.x0 + LINE.x1) / 2;
    tShape(g, null, gg => { gg.moveTo(LINE.x0, LINE.y - 12); gg.quadraticCurveTo(mid, LINE.y + sag, LINE.x1, LINE.y - 12); }, 3);
    const sw = Math.sin(t * 2.6) * 8, pull = clamp((t - (TL.SNAG - .12)) / .12);
    const sheet = gg => { gg.moveTo(SHEET.x0, SHEET.y0); gg.lineTo(SHEET.x1, SHEET.y0); gg.quadraticCurveTo(SHEET.x1 + sw + 8, (SHEET.y0 + SHEET.y1) / 2, SHEET.x1 + sw + 70 * pull, SHEET.y1 - 40 * pull); gg.quadraticCurveTo((SHEET.x0 + SHEET.x1) / 2 + sw, SHEET.y1 + 14, SHEET.x0 + sw * .6 + 70 * pull, SHEET.y1 - 30 * pull); gg.quadraticCurveTo(SHEET.x0 - 6, (SHEET.y0 + SHEET.y1) / 2, SHEET.x0, SHEET.y0); gg.closePath(); };
    tShape(g, '#ff9ec8', sheet, 3.6);
    g.save(); g.beginPath(); sheet(g); g.clip(); g.fillStyle = '#fff4fa'; for (let yy = SHEET.y0 + 26; yy < SHEET.y1; yy += 44) for (let xx = SHEET.x0 + 22 + (yy % 88 ? 22 : 0); xx < SHEET.x1 + 40; xx += 44) { g.beginPath(); g.arc(xx + sw * (yy - SHEET.y0) / 200, yy, 7, 0, 6.2832); g.fill(); }
    g.fillStyle = '#e874a8'; g.fillRect(SHEET.x1 - 40, SHEET.y0, 120, 260); g.restore();
    for (const x of [SHEET.x0 + 18, (SHEET.x0 + SHEET.x1) / 2, SHEET.x1 - 18]) tShape(g, '#f6d37a', gg => gg.roundRect(x - 5, LINE.y - 6, 10, 22, 3), 2);
  } else {                                                         // snapped: two ends dangling from the poles
    const k = clamp((t - TL.SNAG) / .5), sw = Math.sin((t - TL.SNAG) * 7) * 14 * (1 - k * .7);
    tShape(g, null, gg => { gg.moveTo(LINE.x0, LINE.y - 12); gg.quadraticCurveTo(LINE.x0 + 40, LINE.y + 60, LINE.x0 + 30 + sw, LINE.y + 120); }, 3);
    tShape(g, null, gg => { gg.moveTo(LINE.x1, LINE.y - 12); gg.quadraticCurveTo(LINE.x1 - 40, LINE.y + 60, LINE.x1 - 30 - sw, LINE.y + 120); }, 3);
  }
}

// ---------------------------------------------------------------- the flyer: Vera above a puffy cloud of boot smoke (the cloud hides where
// her rig ends), the boots under it with their flames, the bedsheet cape after the snag, the sandwich once she has it
function cape(g, x, y, k, dir, t) {
  const L = 250 * k, ph = t * 9, wv = i => Math.sin(ph + i * 1.7) * 18 * k;
  const sx = -dir, a = [x - 54 * k, y - 128 * k], b = [x + 54 * k, y - 128 * k];
  const p = gg => {
    gg.moveTo(a[0], a[1]); gg.lineTo(b[0], b[1]);
    gg.quadraticCurveTo(x + sx * L * .6, y - 150 * k + wv(1), x + sx * L, y - 120 * k + wv(2));
    gg.quadraticCurveTo(x + sx * (L + 20 * k), y - 40 * k + wv(3), x + sx * L * .92, y + 10 * k + wv(4));
    gg.quadraticCurveTo(x + sx * L * .5, y - 10 * k + wv(5), x, y - 20 * k);
    gg.closePath();
  };
  tShape(g, '#ff9ec8', p, 3.6);
  g.save(); g.beginPath(); p(g); g.clip(); g.fillStyle = '#e874a8'; g.fillRect(x + sx * L * .55 - 200 * k, y - 60 * k, 400 * k, 120 * k);
  g.fillStyle = '#fff4fa'; for (let i = 0; i < 9; i++) { const u = .25 + (i % 3) * .26, v = Math.floor(i / 3); g.beginPath(); g.arc(x + sx * L * u, y - 120 * k + v * 44 * k + wv(i) * .6, 7 * k, 0, 6.2832); g.fill(); }
  g.restore();
}
function smokeCloud(g, x, y, k, t) {
  const w = Math.sin(t * 5) * 4 * k;
  blobs(g, [[x - 110 * k, y + 52 * k, 44 * k], [x - 64 * k, y + 20 * k + w, 58 * k], [x, y + 8 * k, 66 * k], [x + 64 * k, y + 22 * k - w, 58 * k],
    [x + 112 * k, y + 54 * k, 42 * k], [x - 40 * k, y + 66 * k, 50 * k], [x + 38 * k, y + 68 * k, 52 * k]], '#eef1f6', '#c8cfdc', TOON.LW * Math.max(.6, k * .55));
}
function flyer(g, x, y, s, o, t, f = {}) {
  const k = s / 100, dir = f.dir || 1;
  if (f.trail !== false) for (let i = 0; i < 7; i++) {                                       // the trail behind her
    const q = (t * 1.6 + i / 7) % 1; puff(g, x - dir * (90 + 520 * q) * k, y + (110 + 40 * Math.sin(i * 2.1 + q * 3)) * k, (30 + 50 * q) * k, .75 * (1 - q));
  }
  if (f.cape) cape(g, x, y, k, dir, t);
  const fl = f.flame ?? 1;
  for (const [sx, on, seed] of [[-1, f.jetL ?? 1, 1], [1, f.jetR ?? 1, 2]]) {
    boot(g, x + sx * 30 * k, y + 70 * k, .42 * k, { dir: sx, fire: fl * on * (110 + 18 * Math.sin(t * 13 + seed)), t, seed, crack: sx < 0 });
  }
  drawVera2(g, x, y, s, o);
  smokeCloud(g, x, y, k, t);
  if (f.sandwich && o.reachR) { const hx = x + o.reachR.x * k, hy = y + o.reachR.y * k; sandwich(g, hx + 4 * k, hy - 14 * k, .62 * k, -.15, f.sandwich > 1); }
}

// ---------------------------------------------------------------- Vera
const HOLD0 = { x: 95, y: -215 }, HOLD1 = { x: 100, y: -170 }, CATCHR = { x: 95, y: -200 }, EAT = { x: 70, y: -175 };
const vo = (expr, t, x = {}) => Object.assign({ expr, mouth: mouthFor('VERA', t), blink: blinkAt(0, t) }, x);
function veraGround(t) {                                       // on the roof, before the take-off
  if (t < V.L2.t) return vo(t < w2('L1', 'quitters') - .1 ? 'laugh' : 'scheme', t, { reachR: HOLD0, tube: false });
  if (t < TL.BOOT0) return vo(t < V.L3.t ? 'cool' : 'scheme', t, { reachR: HOLD1, tube: false });
  return vo(t < TL.RISE0 + .5 ? 'fluster' : 'laugh', t, t < TL.RISE0 + .5 ? { armsDown: true } : { cheer: true });
}
function w2(k, word) { const v = TL.W[k + ':' + word]; if (v == null) throw new Error('no word cue ' + k + ':' + word); return v; }
const bob = t => 14 * Math.sin(t * 2.4);
const hasCape = t => t >= TL.SNAG;
// the boot she holds up on the roof (frame 1): fizzing, smoking, a spark now and then
function heldBoot(g, t) {
  const r = t < V.L2.t ? HOLD0 : HOLD1, hx = VX + r.x * K9, hy = LCT + r.y * K9;
  const sw = Math.sin(t * 3.2) * .04;
  g.save(); g.translate(hx, hy); g.rotate(sw);
  boot(g, 0, -4, 1, { dir: 1, crack: true, fire: (Math.floor(t * 12) % 5 === 0) ? 26 : 0, t, seed: 3 });
  sparks(g, -8, 262, t, 8, 70, 2);
  g.restore();
  for (let i = 0; i < 5; i++) { const q = (t * .55 + i / 5) % 1; puff(g, hx - 8 + Math.sin(q * 5 + i) * 30 - q * 60, hy + 250 - q * 420, 16 + 40 * q, .7 * (1 - q) * (q > .04 ? 1 : q / .04)); }
}

// ---------------------------------------------------------------- Cleo (a sandwich in her hands; she throws it on the pass)
const GREST = { x: -20, y: -40 }, THROW = { x: -70, y: -250 };
const lr = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) });
function cleoState(t) {
  const o = { expr: 'deadpan', mouth: mouthFor('CLEO', t), blink: blinkAt(1, t), look: -1, remote: false };
  const n = shotOf(t)[0];
  if (n === 'LIFTOFF') o.look = -.6;
  if (n === 'LAP') o.look = clamp((lapX(t) - CX) / 300, -1, 1);
  if (n === 'PASS') { const x = passX(t); o.look = clamp((x - CX) / 260, -1, 1); }
  const wind = bump(TL.TOSS - .32, TL.TOSS - .12, TL.TOSS + .3, TL.TOSS + .75, t), down = bump(TL.TOSS - .55, TL.TOSS - .35, TL.TOSS - .3, TL.TOSS - .12, t);
  if (wind > 0 || down > 0) o.reachL = lr(lr(GREST, { x: -50, y: -20 }, down), THROW, wind);
  if (t >= TL.TOSS - .2 && t < TL.TOSS + .6) o.expr = 'smug';
  if (t >= V.L12.t - .2) o.expr = 'smug';
  if (n === 'END') o.look = clamp((endFly(t)[0] - CX) / 300, -1, 1) * .6;
  return o;
}
function cleoSandwich(g, t) {                                   // in her hands (local 0, -56), then thrown
  if (t >= TL.TOSS) return;
  const o = cleoState(t), hand = o.reachL ? { x: (o.reachL.x + 20) / 2, y: (o.reachL.y - 40) / 2 - 16 } : { x: 0, y: -56 };
  const p = o.reachL && o.reachL.y < -60 ? { x: o.reachL.x + 4, y: o.reachL.y - 14 } : hand;
  sandwich(g, CX + p.x * K9, LCT + p.y * K9, .62 * K9, -.05);
}
const TOSSP = () => [CX + (THROW.x + 4) * K9, LCT + (THROW.y - 14) * K9];

// ---------------------------------------------------------------- where she flies in the roof world
const LAP = { s: 165, y: 515, v: 480 };
const lapX = t => -200 + LAP.v * (t - TL.LAP0);
const lapY = t => LAP.y + 30 * Math.sin((t - TL.LAP0) * 2.2) + (t > TL.SPUT ? 46 * bump(TL.SPUT, TL.SPUT + .1, TL.SPUT + .3, TL.SPUT + .7, t) : 0);
const PASSY = 600, PS = 110;
const P1 = [shotT('PASS')[1], 30.9], P2 = [31.3, 33.3];
function passX(t) { return t < P2[0] - .2 ? lerp(1150, 100, (t - P1[0]) / (P1[1] - P1[0])) : lerp(100, 1150, (t - P2[0]) / (P2[1] - P2[0])); }
const CATCHP = () => [passX(TL.CATCH) + CATCHR.x * PS / 100 + 4 * PS / 100, PASSY + CATCHR.y * PS / 100 - 14 * PS / 100];
function endFly(t) { const a = (t - V.L12.t) * 1.5 + 2.2; return [640 + 230 * Math.cos(a), 580 + 60 * Math.sin(a), Math.sin(a) > 0 ? 1 : -1, -Math.sin(a)]; }

// ---------------------------------------------------------------- the boots on the gravel (BOOTS): stomp, ignition, up
function drawFloorFar(g) {
  const sky = g.createLinearGradient(0, 0, 0, 420); sky.addColorStop(0, '#86cbff'); sky.addColorStop(1, '#d6f0ff');
  g.fillStyle = sky; g.fillRect(-FARPAD, -100, W + FARPAD * 2, 520);
  const R = mulberry32(5);
  g.fillStyle = '#9c5843'; g.fillRect(-FARPAD, 420, W + FARPAD * 2, 420);
  for (let r = 0, y = 446; y < 840; r++, y += 46) for (let x = -FARPAD + (r % 2) * -55; x < W + FARPAD; x += 110) { g.fillStyle = R() < .5 ? '#a8604a' : '#94523f'; g.fillRect(x + 3, y + 3, 104, 40); }
  tShape(g, '#cfc8b8', gg => gg.rect(-FARPAD - 10, 400, W + FARPAD * 2 + 20, 32), 4);
  g.fillStyle = '#8d8a92'; g.fillRect(-FARPAD, 840, W + FARPAD * 2, H);
}
function drawGravel(g) {
  const R = mulberry32(77); g.fillStyle = '#8d8a92'; g.fillRect(-300, 780, W + 600, H + 400);
  const grd = g.createLinearGradient(0, 780, 0, 1000); grd.addColorStop(0, 'rgba(40,30,60,.35)'); grd.addColorStop(1, 'rgba(40,30,60,0)'); g.fillStyle = grd; g.fillRect(-300, 780, W + 600, 220);
  for (let i = 0; i < 900; i++) { const x = -300 + R() * (W + 600), y = 800 + R() * 1300, r = 3 + R() * (5 + (y - 800) / 140); g.fillStyle = ['#a7a3ab', '#77737d', '#b9b4bd', '#6a6672'][(R() * 4) | 0]; g.beginPath(); g.ellipse(x, y, r * 1.3, r, R() * 3, 0, 6.2832); g.fill(); }
}
const BOOTX = [400, 680], BOOTY = 880, BK = 2;
function drawBootsShot(g, t) {
  drawGravel(g);
  const up = t > TL.UP ? 2600 * (t - TL.UP) * (t - TL.UP) : 0;
  const lift = [0, t < TL.STOMP ? 70 * bump(7.86, 8.02, 8.06, TL.STOMP, t) : 0];
  const ign = smooth(TL.IGN + .05, TL.IGN + .3, t);
  // contact shadows, the scorch after the ignition
  for (let i = 0; i < 2; i++) { g.save(); k2Contact(g, BOOTX[i] + (i ? 40 : -40) * BK, BOOTY + 244 * BK, 170 * BK / 2, 14 * BK, .55 * (1 - clamp(up / 300))); g.restore(); }
  if (t > TL.UP) { g.save(); g.globalAlpha = .55; for (const x of BOOTX) { g.fillStyle = '#2b2333'; g.beginPath(); g.ellipse(x - 16, BOOTY + 252 * BK, 90, 22, 0, 0, 6.2832); g.fill(); } g.restore(); }
  // smoke billows along the gravel once they fire
  if (t > TL.IGN) for (let i = 0; i < 10; i++) { const q = ((t - TL.IGN) * .9 + i / 10) % 1, side = i % 2 ? 1 : -1; puff(g, 540 + side * (120 + 420 * q) + (i - 5) * 12, BOOTY + 480 - 60 * q, 40 + 90 * q, .8 * (1 - q) * smooth(TL.IGN, TL.IGN + .2, t)); }
  for (let i = 0; i < 2; i++) {
    const x = BOOTX[i], y = BOOTY - lift[i] - up, sx = i ? 1 : -1;
    rTube(g, [x - 4, y + 10, x - 10 * sx, y - 500, x - 26 * sx, -400], 84, '#2a1f3a', '#1d1530');          // black tights up into the coat
    boot(g, x, y, BK, { dir: sx, crack: i === 0, fire: t > TL.IGN ? (60 + 140 * ign) * (1 + .6 * clamp((t - TL.UP) * 3)) : 0, t, seed: i });
    if (t > TL.IGN && t < TL.IGN + .5) sparks(g, x - 8 * BK * sx, y + 252 * BK, t, 12, 120, i + 4);
  }
  // the coat hem across the top of the frame
  const hy = -40 - up;
  const hem = gg => { gg.moveTo(180, hy - 300); gg.lineTo(900, hy - 300); gg.lineTo(930, hy + 150); gg.quadraticCurveTo(540, hy + 175, 150, hy + 150); gg.closePath(); };
  tShape(g, LAB.coat, hem, 4); tShade(g, hem, LAB.coatS, gg => gg.rect(700, hy - 320, 260, 500));
  // the stomp: dust; the ignition: gravel flying
  if (t >= TL.STOMP && t < TL.STOMP + .5) { const q = (t - TL.STOMP) / .5; for (const s of [-1, 1]) puff(g, BOOTX[1] + 40 * BK + s * (80 + 120 * q), BOOTY + 236 * BK - 30 * q, 26 + 40 * q, .8 * (1 - q), '#c9c2b6'); }
  if (t > TL.IGN && t < TL.UP + .6) {
    const R = mulberry32(9);
    for (let i = 0; i < 26; i++) { const t0 = TL.IGN + R() * .9, q = (t - t0) / .6; if (q < 0 || q > 1) continue; const a = -1.57 + (R() - .5) * 2.6, v = 500 + R() * 600, bx = BOOTX[i % 2];
      g.fillStyle = ['#a7a3ab', '#77737d', '#6a6672'][i % 3]; g.beginPath(); g.ellipse(bx + Math.cos(a) * v * q, BOOTY + 500 + Math.sin(a) * v * q + 900 * q * q, 9, 7, 0, 0, 6.2832); g.fill(); }
  }
}

// ---------------------------------------------------------------- the sky set: far neighborhood, clouds (mid), speed lines
function buildSkyFar() {
  const b = document.createElement('canvas'); b.width = W + FARPAD * 2; b.height = H + 400; const g = b.getContext('2d'), R = mulberry32(41);
  const sky = g.createLinearGradient(0, 0, 0, 1700); sky.addColorStop(0, '#5fb2ff'); sky.addColorStop(.6, '#bfe6ff'); sky.addColorStop(1, '#ffe9cc');
  g.fillStyle = sky; g.fillRect(0, 0, b.width, b.height);
  const sx = FARPAD + 140, sg = g.createRadialGradient(sx, 260, 30, sx, 260, 240); sg.addColorStop(0, 'rgba(255,246,190,.9)'); sg.addColorStop(1, 'rgba(255,246,190,0)');
  g.fillStyle = sg; g.fillRect(sx - 280, 0, 560, 620); tEllipse(g, sx, 260, 66, 66, '#fff4b4', 3);
  // the neighborhood far below: rows of little houses and trees in the haze
  for (let row = 0, y = 1640; y < b.height; row++, y += 46 + row * 6) {
    for (let x = -20 + R() * 40; x < b.width; x += 40 + R() * 50 + row * 6) {
      const s = .5 + row * .14, v = R();
      if (v < .25) { g.fillStyle = '#9fd28a'; g.beginPath(); g.arc(x, y - 8 * s, 14 * s, 0, 6.2832); g.fill(); continue; }
      g.fillStyle = ['#e9d8c4', '#d8c6e0', '#f0e2c8'][(v * 9 | 0) % 3]; g.fillRect(x - 16 * s, y - 16 * s, 32 * s, 18 * s);
      g.fillStyle = ['#c9776a', '#8d7aa8', '#b8865a'][(v * 13 | 0) % 3]; g.beginPath(); g.moveTo(x - 20 * s, y - 15 * s); g.lineTo(x, y - 30 * s); g.lineTo(x + 20 * s, y - 15 * s); g.closePath(); g.fill();
    }
  }
  const hz = g.createLinearGradient(0, 1600, 0, b.height); hz.addColorStop(0, 'rgba(220,236,255,.75)'); hz.addColorStop(1, 'rgba(220,236,255,.35)');
  g.fillStyle = hz; g.fillRect(0, 1560, b.width, b.height);
  k2Haze(b);
  return b;
}
const CLOUDS = Array.from({ length: 9 }, (_, i) => [hash(i + 1) * 2600, 120 + hash(i + 40) * 1700, 70 + hash(i + 80) * 90]);
function drawSkyMid(g, t, dir = 1) {
  for (const [x0, y, r] of CLOUDS) {
    const x = ((x0 - dir * t * 900) % 2600 + 2600) % 2600 - 760;
    blobs(g, [[x - r, y + r * .25, r * .7], [x, y, r], [x + r, y + r * .2, r * .75], [x + r * .4, y - r * .45, r * .6]], '#ffffff', '#d9e4f2', 3);
  }
}
function speedLines(g, t, dir = 1) {
  g.save(); g.lineCap = 'round'; g.strokeStyle = 'rgba(255,255,255,.7)';
  for (let i = 0; i < 14; i++) {
    const y = 300 + hash(i + 7) * 1600, L = 160 + hash(i + 9) * 320, x = (((hash(i + 3) * 3000) - dir * t * 2600) % 3000 + 3000) % 3000 - 900;
    g.lineWidth = 3 + hash(i) * 4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + L, y); g.stroke();
  }
  g.restore();
}

// ---------------------------------------------------------------- foreground (blurred, nearest plane): roof junk in the lower corners
const FG_SCREEN = [[110, 1900, 1.25, 'pot'], [975, 1905, 1.3, 'cone'], [330, 1960, 1.0, 'can']];
let FGW = [];
function fgProp(g, x, y, k, kind) {
  g.save(); g.translate(x, y); g.scale(k, k);
  if (kind === 'pot') {
    for (const [dx, h] of [[-30, 150], [0, 190], [32, 140]]) { tShape(g, '#5fbf5a', gg => gg.ellipse(dx, -110 - h * .3, 22, h * .45, dx / 120, 0, 6.2832), 4); }
    tShape(g, '#c96a3e', gg => { gg.moveTo(-70, -110); gg.lineTo(70, -110); gg.lineTo(52, 0); gg.lineTo(-52, 0); gg.closePath(); }, 4);
    tShape(g, '#b85a32', gg => gg.roundRect(-78, -126, 156, 26, 6), 4);
  } else if (kind === 'cone') {
    tShape(g, '#ff7a1a', gg => { gg.moveTo(-16, -200); gg.lineTo(16, -200); gg.lineTo(66, -10); gg.lineTo(-66, -10); gg.closePath(); }, 4);
    tShape(g, '#ffffff', gg => { gg.moveTo(-36, -120); gg.lineTo(36, -120); gg.lineTo(46, -82); gg.lineTo(-46, -82); gg.closePath(); }, 3);
    tShape(g, '#3b3f52', gg => gg.roundRect(-90, -14, 180, 18, 4), 4);
  } else {
    tShape(g, '#7ef0ff', gg => gg.roundRect(-60, -130, 120, 130, 10), 4);
    tShape(g, '#dfe6f0', gg => gg.ellipse(0, -130, 60, 14, 0, 0, 6.2832), 4);
    g.fillStyle = '#ff5fa2'; g.fillRect(-58, -70, 116, 26);
  }
  g.restore();
}
function drawFG(g, t, P) {
  for (let i = 0; i < FGW.length; i++) {
    const [x, y, k, kind] = FGW[i], top = P.ey + (y - 230 * k) * P.Z, sx = P.ex + x * P.Z;
    if (top < H * .7 || sx < -260 || sx > W + 260) continue;                       // only ever in the lower 30% of the frame
    fgProp(g, x, y, k, kind);
  }
}
// transitions through an object: the ignition smoke across the lens into the lift-off; a cloud into the sky
const WIPES = [[shotT('LIFTOFF')[1], 'smoke'], [shotT('SKY_CU')[1], 'cloud']];
function wipes(g, t) {
  for (const [b, kind] of WIPES) {
    const k = (t - (b - .2)) / .4; if (k < 0 || k > 1) continue;
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.filter = 'blur(14px)';
    if (kind === 'smoke') for (let i = 0; i < 5; i++) puff(g, 100 + i * 220, lerp(2700, -700, k) + (i % 2) * 300, 360, 1);
    else blobs(g, [[lerp(-900, 1980, k), 900, 520], [lerp(-600, 2280, k), 1300, 560], [lerp(-1100, 1780, k), 1500, 480]], '#ffffff', null, 0);
    g.restore();
  }
}

// ---------------------------------------------------------------- light: emitters for the bloom, the cool top rim and the key (VL18)
const EM = document.createElement('canvas'); EM.width = W / 2; EM.height = H / 2; const em = EM.getContext('2d');
function emitters(cam, set) {
  em.setTransform(1, 0, 0, 1, 0, 0); em.clearRect(0, 0, EM.width, EM.height);
  const P = plane(cam, ZD.far);
  if (set !== 'floor') { em.setTransform(P.Z / 2, 0, 0, P.Z / 2, P.ex / 2, P.ey / 2); em.fillStyle = '#fff6d0'; em.beginPath(); em.arc(set === 'sky' ? 140 : 150, set === 'sky' ? 260 : 250, 60, 0, 6.2832); em.fill(); }
  for (const [a, e, f, x, y, len, w] of FLAMES) {
    em.setTransform(a / 2, 0, 0, a / 2, e / 2, f / 2);
    em.fillStyle = '#ffb347'; em.beginPath(); em.ellipse(x, y + len * .35, w * .8, len * .4, 0, 0, 6.2832); em.fill();
  }
}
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
  const kf = lc.createLinearGradient(0, ry, 0, ry + rh); kf.addColorStop(0, 'rgba(255,236,210,.1)'); kf.addColorStop(.4, 'rgba(255,236,210,0)');
  lc.fillStyle = kf; lc.fillRect(rx, ry, rw, rh); lc.restore();
};
const GRAIN = [0, 1, 2, 3].map(i => {
  const cvs = document.createElement('canvas'); cvs.width = cvs.height = 256; const g = cvs.getContext('2d'), im = g.createImageData(256, 256), r = mulberry32(1900 + i);
  for (let p = 0; p < im.data.length; p += 4) { const v = 128 + (r() - .5) * 120; im.data[p] = im.data[p + 1] = im.data[p + 2] = v; im.data[p + 3] = 255; }
  g.putImageData(im, 0, 0); return cvs;
});
function grain(g, t) {
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'overlay'; g.globalAlpha = .06;
  g.fillStyle = g.createPattern(GRAIN[Math.floor(t * 12) % 4], 'repeat'); g.fillRect(0, 0, W, H); g.restore();
}

// ---------------------------------------------------------------- frame
function farLayer(cam, img, pad) {
  const far = plane(cam, ZD.far);
  c.save(); setPlane(c, far); c.filter = `blur(${Math.max(1.2, coc(cam, ZD.far)).toFixed(2)}px)`; c.drawImage(img, -pad, 0); c.restore();
}
function midLayer(cam, fn) {
  const mid = plane(cam, ZD.mid);
  c.save(); setPlane(c, mid); c.filter = `blur(${Math.max(.6, coc(cam, ZD.mid)).toFixed(2)}px)`; fn(c); c.restore();
}
function castPlane(cam) { const P = plane(cam, 0); setPlane(c, P); if (K2.on) { K2.angle = CAM[cam.n].angle || 0; k2HookCtx(c); } return P; }
function drawRoofShot(cam, t) {
  const n = cam.n;
  farLayer(cam, ST.roofFar, FARPAD);
  midLayer(cam, g => drawRoofMid(g, t));
  castPlane(cam);
  drawLine(c, t);
  // Vera: on the roof (before she rises), or flying
  if (n === 'OPEN' || n === 'VERA_CU' || n === 'CLEO_CU') { heldBoot(c, t); drawVera2(c, VX, LCT, S, veraGround(t)); }
  if (n === 'LIFTOFF') {
    const q = clamp((t - TL.RISE0) / 2.0), y = LCT - 2000 * Math.pow(q, 1.6);
    for (let i = 0; i < 8; i++) { const qq = ((t - TL.LIFT0) * .8 + i / 8) % 1; puff(c, VX + (i - 4) * 50 + (i % 2 ? 1 : -1) * 200 * qq, LCT + 20 - 220 * qq, 40 + 80 * qq, .85 * (1 - qq)); }
    if (t < TL.RISE0) drawVera2(c, VX, LCT, S, veraGround(t));
    else flyer(c, VX, y, S, veraGround(t), t, { trail: false, flame: 1.3 });
  }
  if (n === 'LAP') {
    const x = lapX(t), y = lapY(t), snag = t >= TL.SNAG;
    const o = vo(snag ? 'fluster' : 'laugh', t, { cheer: true });
    flyer(c, x, y, LAP.s, o, t, { dir: 1, cape: snag, jetL: t >= TL.SPUT && t < TL.SPUT + .25 ? 0 : 1 });
    if (t >= TL.SPUT && t < TL.SPUT + .6) puff(c, x - 30 * LAP.s / 100 - 120 * (t - TL.SPUT), y + 190 * LAP.s / 100 + 60 * (t - TL.SPUT), 30 + 60 * (t - TL.SPUT), .9 * (1 - (t - TL.SPUT) / .6), '#8a8794');
  }
  if (n === 'PASS') {
    const x = passX(t), dir = t < P2[0] - .2 ? -1 : 1, caught = t >= TL.CATCH;
    const o = t < P2[0] - .2 ? vo('fluster', t, { cheer: true }) : vo(caught ? 'scheme' : 'fluster', t, { reachR: caught ? EAT : lr(EAT, CATCHR, smooth(TL.CATCH - .7, TL.CATCH - .25, t)), tube: false });
    flyer(c, x, PASSY + bob(t) * .5, PS, o, t, { dir, cape: true, sandwich: caught ? 1 : 0 });
  }
  if (n === 'END') {
    const [x, y, dir] = endFly(t), o = vo('laugh', t, { cheer: true, mouth: null });
    flyer(c, x, y, 56, o, t, { dir, cape: true });
  }
  drawCleo2(c, CX, LCT, S, cleoState(t));
  cleoSandwich(c, t);
  c.drawImage(ST.parapet, -ST.px, LCT);
  if (n === 'PASS' && t >= TL.TOSS && t < TL.CATCH) {                          // the sandwich in the air, tumbling
    const k = (t - TL.TOSS) / (TL.CATCH - TL.TOSS), p0 = TOSSP(), p2 = CATCHP(), p = bez(p0, [(p0[0] + p2[0]) / 2 + 30, Math.min(p0[1], p2[1]) - 420], p2, k);
    sandwich(c, p[0], p[1], .62 * K9 * lerp(1, PS / 100 / K9, k), k * 9.4);
  }
  // fg: roof junk, blurred, nearest the lens
  const fg = plane(cam, ZD.fg);
  if (fg) {
    const L = k2Layer(SC, 3), lc = L.getContext('2d'); lc.setTransform(1, 0, 0, 1, 0, 0); lc.clearRect(0, 0, W, H); lc.filter = 'none'; setPlane(lc, fg); drawFG(lc, t, fg);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.filter = `blur(${Math.max(8, coc(cam, ZD.fg)).toFixed(1)}px)`; c.drawImage(L, 0, 0); c.restore();
  }
}
function skyVera(n, t) {
  if (n === 'SKY_CU') return vo('laugh', t, { cheer: true });
  if (n === 'SKY_PUSH') return vo('fluster', t, { cheer: true });
  if (n === 'SKY_MED') return vo('fluster', t, { armsDown: true });
  if (n === 'SKY_CU2') return vo('fluster', t, { cheer: true });
  return vo(t < V.L11.t + .5 ? 'cool' : 'fluster', t, { reachR: EAT, tube: false });   // SKY_MED2: the sandwich, "...Thanks."
}
function drawSkyShot(cam, t) {
  const n = cam.n;
  farLayer(cam, ST.skyFar, FARPAD);
  midLayer(cam, g => drawSkyMid(g, t));
  castPlane(cam);
  speedLines(c, t);
  flyer(c, 540, LCT + bob(t), S, skyVera(n, t), t, { dir: 1, cape: hasCape(t), sandwich: n === 'SKY_MED2' ? 2 : 0, flame: 1.2 });
}
function drawFloorShot(cam, t) {
  const far = plane(cam, ZD.far);
  c.save(); setPlane(c, far); c.filter = `blur(${Math.max(1.2, coc(cam, ZD.far)).toFixed(2)}px)`; drawFloorFar(c); c.restore();
  castPlane(cam);
  drawBootsShot(c, t);
}
function drawScene(t) {
  shotAt(t); const tq = ON2(t), cam = camAt(t); k2Tick(tq);
  FLAMES.length = 0;
  c.setTransform(1, 0, 0, 1, 0, 0); c.filter = 'none'; c.globalAlpha = 1; c.fillStyle = '#86cbff'; c.fillRect(0, 0, W, H);
  const set = SET[cam.n];
  if (set === 'roof') drawRoofShot(cam, tq); else if (set === 'sky') drawSkyShot(cam, tq); else drawFloorShot(cam, tq);
  c.setTransform(1, 0, 0, 1, 0, 0);
  emitters(cam, set); bloom(c);
  wipes(c, t);
  grain(c, t);
}
// a dark plate behind each caption (it reads over sky, smoke and flames)
function plates(g, t) {
  for (const v of TL.VO) {
    if (t < v.s0 || t > v.s1) continue;
    const ls = v.sub.split('\n'), a = clamp((t - v.s0) / .08) * clamp((v.s1 - t) / .08);
    g.save(); let size = 62; g.font = `600 ${size}px "Fredoka"`;
    while (size > 46 && ls.some(s => g.measureText(s).width > 840)) { size -= 4; g.font = `600 ${size}px "Fredoka"`; }
    const lh = Math.round(size * 1.23), wmax = Math.max(...ls.map(s => g.measureText(s).width));
    const y0 = 1470 - (ls.length - 1) * lh - size * .62 - 14, y1 = 1470 + size * .62 + 14;
    g.globalAlpha = a; g.fillStyle = 'rgba(18,10,42,.55)'; g.beginPath(); g.roundRect(540 - wmax / 2 - 34, y0, wmax + 68, y1 - y0, 26); g.fill();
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
const SKY = TL.SHOTS.filter(s => SET[s[0]] === 'sky');
window.EV = [
  { type: 'fizz', t: 0, dur: TL.BOOT0 - .05, pan: .25 },                                          // the boot in her hand fizzes
  { type: 'cloth', t: .08, gdb: -6, pan: panX(VX) },
  { type: 'cloth', t: w2('L1', 'quitters') - .2, gdb: -8, pan: panX(VX) },
  { type: 'cloth', t: V.L3.t - .25, gdb: -8, pan: panX(VX) },
  { type: 'thud', t: TL.STOMP, pan: .2 },                                                           // the stomp
  { type: 'ignite', t: TL.IGN, pan: 0 },
  { type: 'rocket', t: TL.IGN + .05, pan: 0 },                                                    // the motor catches (crackle and roar)
  { type: 'machine', kind: 'rocket', t: TL.IGN + .15, t1: TL.LIFT0 + .1, g: -30, space: 'street', pan: 0 },
  { type: 'launch', t: TL.UP, pan: 0 },                                                             // up
  { type: 'machine', kind: 'rocket', t: TL.LIFT0, t1: shotT('LIFTOFF')[2] + .05, g: -32, space: 'street', pan: panX(VX) },
  { type: 'whoosh', t: TL.RISE0 + .1, gdb: -2, pan: -.3 },
  ...SKY.map(s => ({ type: 'machine', kind: 'rocket', t: s[1], t1: s[2] + .05, g: -33, space: 'close', pan: 0 })),
  { type: 'machine', kind: 'rocket', t: TL.LAP0, t1: shotT('LAP')[2] + .05, g: -32, space: 'street', pan: 0 },
  { type: 'whoosh', t: TL.LAP0 + .55, gdb: -2, pan: -.4 },
  { type: 'cloth_flutter', t: TL.SNAG - .03, gdb: 2, pan: 0 },                                      // through the washing line
  { type: 'swish', t: TL.SNAG + .02, gdb: -3, pan: .1 },
  { type: 'puff', t: TL.SPUT, pan: .4 },                                                            // the left boot sputters
  ...SKY.filter(s => s[1] > TL.SNAG).flatMap(s => { const o = []; for (let t = s[1] + .1; t < s[2] - .2; t += .62) o.push({ type: 'cloth_flutter', t: +t.toFixed(3), gdb: -9, pan: -.3 }); return o; }),
  { type: 'machine', kind: 'rocket', t: shotT('CLEO_UP')[1], t1: shotT('CLEO_UP')[2] + .05, g: -44, space: 'street', pan: -.2 },
  { type: 'machine', kind: 'rocket', t: shotT('CLEO_CU2')[1], t1: shotT('CLEO_CU2')[2] + .05, g: -44, space: 'street', pan: -.2 },
  { type: 'machine', kind: 'rocket', t: shotT('PASS')[1], t1: shotT('PASS')[2] + .05, g: -33, space: 'street', pan: 0 },
  { type: 'whoosh', t: 29.7, gdb: 0, pan: -.2 },                                                    // pass one, right to left
  { type: 'swish', t: TL.TOSS - .02, gdb: -2, pan: panX(CX) },                                      // the throw
  { type: 'whoosh', t: 32.1, gdb: -1, pan: .1 },                                                    // pass two, left to right
  { type: 'catch', t: TL.CATCH, pan: panX(CATCHP()[0]) },
  { type: 'machine', kind: 'rocket', t: shotT('END')[1], t1: DUR - TL.ENDCARD + .4, g: -42, space: 'street', pan: .2 },
];
(async () => {
  try {
    await toonFonts('../channel/brand/fonts/');
    ST.roofFar = buildRoofFar(); ST.skyFar = buildSkyFar(); [ST.parapet, ST.px] = buildParapet();
    const P0 = plane(camAt(0), ZD.fg);                          // the roof junk sits where frame 1 wants it (screen), on the fg plane
    FGW = FG_SCREEN.map(([sx, sy, k, kind]) => [(sx - P0.ex) / P0.Z, (sy - P0.ey) / P0.Z, k / P0.Z, kind]);
    if (typeof lintShots === 'function') lintShots(TL.SHOTS, CAM);
    render(0);
    window.READY = true;
  } catch (e) { window.INIT_ERROR = String(e && e.stack || e); }
})();

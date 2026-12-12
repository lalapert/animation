// Volt Labs, episode 20: "The Death Satellite" (length_test: current). In the back yard Vera has her hand over a big red button,
// a steaming red rocket behind her: "Behold my death satellite! Zero testing! Launch!" She slams the button and the rocket goes up.
// Cleo, holding a slice of bread: "Have you seen the toaster?" "Who needs toast? Soon I'll rule the world!" In orbit the nose cone
// opens and out drifts a chrome toaster. "Satellite deployed! Arming the death ray!" On the console screen: "Why does my death ray
// have a crumb tray?" "That's the toaster." "I launched the toaster?!" "With my bread in it." "Fine! Death ray... fire!" The
// toaster glows, dings, and two slices pop out and fall through the clouds; one lands on Cleo's plate. "Perfect toast." "...Can I
// have one?" "Incoming." The second lands on Vera's head. (The toaster has a "PROPERTY OF VERA" sticker.)
// Script: channel/scripts/VL20_death_satellite.md. Look 2 (TL.LOOK = 2, TL.ACT, SHOT2 cameras; vmkit.js how-to). Original season-1 style.
// Camera/lighting (channel/CAMERA_LIGHTING.md, the VL18 engine): a pinhole camera with parallax over four depth planes per set (the
// yard: sky and roofs / the lab wall, fence and tree / the cast at the picnic table / blurred garden junk in front; orbit: stars /
// the Earth / the rocket and the toaster; the sky: sky / clouds / the toast), drawings on 2s under a camera that moves every frame,
// a cool top rim and a warm key on the cast, bloom on the sun, the flames and the toaster's slots, a light vignette and a fixed-seed
// grain. The yard, the rocket, the console, the toaster and the toast are drawn here; Vera and Cleo are channel/brand/lab.js
// (unchanged). Deterministic: render(t) draws frame t; window.EV lists the sound cues.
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
VERA.x = 330; CLEO.x = 700;                        // the rocket stands between them, behind the picnic table
const S = 190, K9 = S / 100, VX = VERA.x, CX = CLEO.x;
const shotT = n => TL.SHOTS.find(s => s[0] === n);
const hash = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
function w2(k, word) { const v = TL.W[k + ':' + word]; if (v == null) throw new Error('no word cue ' + k + ':' + word); return v; }
const lr = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) });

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
function coc(cam, zd) {
  const a = plane(cam, zd), b = plane(cam, 0); if (!a) return 0;
  return Math.min(26, .8 * 27 * Math.abs(a.Z - b.Z) / Math.max(.6, b.Z));
}

// ---------------------------------------------------------------- cameras: [x, y, zoom at start, zoom at end]; .k = keyed moves
const RX = 515;                                                                  // the rocket (world x)
const CAM = {
  OPEN: [RX, 1028, 2.0, 2.06],                                                   // frame 1: her grin, the hand over the button, the rocket, Cleo
  BUTTON: [560, 1120, 3.2, 3.3],                                                 // INSERT: the big red button, the slam
  LAUNCH: [RX, 860, 1.12, 1.12],                                                 // WIDE: ignition, up out of the top of the frame
  CLEO_CU: SHOT2.cu('CLEO', { eyeAt: 760, dx: -30 }),                            // "Have you seen the toaster?"
  VERA_CU: SHOT2.cu('VERA', { fill: .42, dx: 40, eyeAt: 760 }),                  // "Who needs toast? Soon I'll rule the world!"
  ORBIT: [540, 960, 1, 1],                                                       // INSERT: orbit, the nose opens, the toaster
  VERA_MED: SHOT2.med('VERA', { dx: 110, eyeAt: 620, fill: .3 }),                // "Satellite deployed! Arming the death ray!"
  SCREEN: [540, 960, 1, 1.06],                                                   // INSERT: the console screen, the crumb tray
  OTS: SHOT2.fx('OTS', SHOT2.ots('VERA', 'CLEO', { fill: .36, eyeAt: 620, shoulderX: 430, shoulderY: 1400, shoulderS: 280 })),
  VERA_PUSH: SHOT2.push(SHOT2.cu('VERA', { fill: .46, dx: 20, eyeAt: 780 }), .15), // "I launched the toaster?!"
  CLEO_CU2: SHOT2.cu('CLEO', { eyeAt: 780, fill: .5, push: 0 }),                 // "With my bread in it." (held)
  SLAM: SHOT2.cu('VERA', { fill: .4, dx: 70, eyeAt: 700 }),                     // "Fine! Death ray... fire!"
  ORBIT2: [540, 500, 1.75, 1.85],                                                // INSERT: glow, ding, two slices pop
  FALL: [540, 960, 1.2, 1.25],                                                   // the sky: two slices tumble down
  CATCH: SHOT2.cu('CLEO', { eyeAt: 700, fill: .36, dx: -60 }),                   // one lands on her plate. "Perfect toast."
  VERA_CU2: SHOT2.cu('VERA', { fill: .44, dx: 50, eyeAt: 800 }),                 // "...Can I have one?"
  END: SHOT2.two('VERA', 'CLEO', { eyeAt: 1060, fill: .95 }),                    // "Incoming." the second slice lands on her head
};
CAM.LAUNCH.k = [[TL.LIFT, { x: RX, y: 860, z: 1.12 }], [shotT('LAUNCH')[2] - .2, { x: RX, y: 640, z: 1.06 }]];
CAM.ORBIT.k = [[TL.ORB0 + .1, { x: 540, y: 960, z: 1.0 }], [shotT('ORBIT')[2] - .1, { x: 540, y: 500, z: 1.8 }]];
const SET = { OPEN: 'yard', BUTTON: 'yard', LAUNCH: 'yard', CLEO_CU: 'yard', VERA_CU: 'yard', ORBIT: 'space', VERA_MED: 'yard', SCREEN: 'screen',
  OTS: 'yard', VERA_PUSH: 'yard', CLEO_CU2: 'yard', SLAM: 'yard', ORBIT2: 'space', FALL: 'sky', CATCH: 'yard', VERA_CU2: 'yard', END: 'yard' };
const shotOf = t => { for (const s of TL.SHOTS) if (t >= s[1] && t < s[2]) return s; return TL.SHOTS[TL.SHOTS.length - 1]; };
const SLAM1 = w2('L1', 'launch'), SLAM2 = w2('L9', 'fire');
function shake(t) {                                                   // the ignition rattles the camera; the slams and the bonk jolt it
  let a = 0;
  if (t >= TL.IGN && t < TL.LIFT + 1.2) a = 10 * (1 - smooth(TL.LIFT + .3, TL.LIFT + 1.2, t)) * smooth(TL.IGN, TL.IGN + .08, t);
  for (const [t0, m] of [[SLAM1, 6], [SLAM2, 7], [TL.BONK, 4]]) if (t >= t0 && t < t0 + .3) a = Math.max(a, m * (1 - (t - t0) / .3));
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


// ---------------------------------------------------------------- flames (they feed the bloom), glows, colour mixing
const FLAMES = [], GLOWS = [];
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
function glow(g, x, y, r, col) { const T = g.getTransform(); GLOWS.push([T.a, T.e, T.f, x, y, r, col]); }
const hex = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16));
const mix = (a, b, k) => { const A = hex(a), B = hex(b); return 'rgb(' + A.map((v, i) => Math.round(lerp(v, B[i], clamp(k)))).join(',') + ')'; };

// ---------------------------------------------------------------- the death satellite (origin: the bottom of the body), k = scale
function rocket(g, x, y, k, t, o = {}) {
  g.save(); g.translate(x, y); g.scale(k, k);
  if (o.fire) flame(g, 0, 30, o.fire, 36, t, 1);
  for (const s of [-1, 1]) {
    const fin = gg => { gg.moveTo(s * 60, -210); gg.quadraticCurveTo(s * 128, -120, s * 128, 34); gg.lineTo(s * 60, 0); gg.closePath(); };
    tShape(g, '#ff3b4a', fin, 4); if (s > 0) tShade(g, fin, '#c9202f', gg => gg.rect(90, -220, 60, 260));
  }
  tShape(g, '#3b3f52', gg => gg.roundRect(-44, -6, 88, 40, 8), 3.4);
  const body = gg => gg.roundRect(-64, -560, 128, 566, 18);
  tShape(g, '#f4f1fb', body, 4); tShade(g, body, '#cfd5e6', gg => gg.rect(30, -570, 50, 590));
  g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(-48, -520, 12, 420);
  for (const [yy, h] of [[-90, 26], [-546, 22]]) tShape(g, '#ff3b4a', gg => gg.rect(-64, yy, 128, h), 3);
  // the porthole: something chrome inside (the toaster)
  tShape(g, '#a9b3c6', gg => gg.arc(0, -440, 38, 0, 6.2832), 3.4); tShape(g, '#7fd6ff', gg => gg.arc(0, -440, 27, 0, 6.2832), 2.6);
  g.save(); g.beginPath(); g.arc(0, -440, 27, 0, 6.2832); g.clip(); tShape(g, '#dfe6f0', gg => gg.roundRect(-20, -446, 40, 40, 8), 2); g.fillStyle = '#fffbe6'; g.fillRect(-14, -452, 10, 8); g.fillRect(4, -452, 10, 8); g.restore();
  g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.ellipse(-10, -452, 8, 4, -.6, 0, 6.2832); g.fill();
  tText(g, 'DEATH', 0, -330, 31, TOON.ink, '"Bungee"', 'center', 400); tText(g, 'SAT', 0, -292, 31, '#ff3b4a', '"Bungee"', 'center', 400);
  tShape(g, '#b6ff3b', gg => { gg.moveTo(-6, -250); gg.lineTo(20, -250); gg.lineTo(4, -206); gg.lineTo(22, -206); gg.lineTo(-14, -130); gg.lineTo(-4, -186); gg.lineTo(-22, -186); gg.closePath(); }, 2.6);
  const op = o.open || 0;
  for (const s of [-1, 1]) {                                   // the nose cone: two halves on hinges at the body's top corners
    g.save(); g.translate(s * 64, -560); g.rotate(s * op * 1.35);
    const half = gg => { gg.moveTo(0, 0); gg.quadraticCurveTo(-s * 4, -100, -s * 64, -160); gg.lineTo(-s * 64, 0); gg.closePath(); };
    tShape(g, '#ff3b4a', half, 4); if (s > 0) tShade(g, half, '#c9202f', gg => gg.rect(-40, -170, 50, 180));
    g.restore();
  }
  if (op < .2) {                                               // the blinking light on the tip
    const on = Math.floor(t * 2.5) % 2 === 0;
    tShape(g, on ? '#ff5a5a' : '#7a1a22', gg => gg.arc(0, -726, 11, 0, 6.2832), 3);
    if (on) glow(g, 0, -726, 26, '#ff6a6a');
  }
  if (o.steam) for (let i = 0; i < 6; i++) {                   // steam from the vents
    const s = i % 2 ? 1 : -1, q = (t * .9 + i / 6) % 1;
    puff(g, s * (72 + 110 * q), -330 - 160 * q - (i % 3) * 30, 14 + 34 * q, .75 * (1 - q) * Math.min(1, q * 8));
  }
  g.restore();
}

// ---------------------------------------------------------------- the toaster (origin: bottom centre), the bread, the plate
function slice(g, x, y, k, rot = 0, toast = 0, o = {}) {       // origin: the bottom centre of the slice
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(k * (o.sx || 1), k * (o.sy || 1));
  const p = gg => { gg.moveTo(-50, 0); gg.lineTo(-50, -92); gg.bezierCurveTo(-74, -112, -62, -150, -30, -146); gg.quadraticCurveTo(0, -162, 30, -146); gg.bezierCurveTo(62, -150, 74, -112, 50, -92); gg.lineTo(50, 0); gg.closePath(); };
  tShape(g, mix('#ecc888', '#9a5a22', toast), p, 3.6);
  g.save(); g.translate(0, -74); g.scale(.8, .8); g.translate(0, 74);
  g.fillStyle = mix('#fffaf0', '#e8a24a', toast); g.beginPath(); p(g); g.fill();
  if (toast > .5) { g.fillStyle = 'rgba(255,240,200,.55)'; g.beginPath(); g.ellipse(-16, -110, 14, 8, -.5, 0, 6.2832); g.fill(); }
  g.restore();
  g.restore();
}
function steam(g, x, y, k, t, n = 3) {
  g.save(); g.lineCap = 'round'; g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 5 * k;
  for (let i = 0; i < n; i++) {
    const q = (t * .8 + i / n) % 1, xx = x + (i - (n - 1) / 2) * 26 * k;
    g.globalAlpha = Math.sin(q * 3.14); g.beginPath(); g.moveTo(xx, y - 60 * k * q);
    g.bezierCurveTo(xx + 14 * k, y - (60 * q + 25) * k, xx - 14 * k, y - (60 * q + 50) * k, xx, y - (60 * q + 75) * k); g.stroke();
  }
  g.restore();
}
function plate(g, x, y, k) {
  g.save(); g.translate(x, y); g.scale(k, k);
  tShape(g, '#f4f6fb', gg => gg.ellipse(0, 0, 100, 24, 0, 0, 6.2832), 3.4);
  g.strokeStyle = '#8fb8e8'; g.lineWidth = 4; g.beginPath(); g.ellipse(0, -2, 70, 14, 0, 0, 6.2832); g.stroke();
  g.restore();
}
function toaster(g, x, y, k, t, o = {}) {
  g.save(); g.translate(x, y); g.rotate(o.rot || 0); g.scale(k, k);
  if (o.cord) { tShape(g, null, gg => { gg.moveTo(-168, -70); gg.bezierCurveTo(-260, -40 + 20 * Math.sin(t * 2), -230, 90, -330, 60 + 16 * Math.sin(t * 2.4)); }, 5);
    tShape(g, '#3b3f52', gg => gg.roundRect(-372, 40 + 16 * Math.sin(t * 2.4), 48, 36, 6), 3); tLine(g, [-372, 50 + 16 * Math.sin(t * 2.4), -396, 50 + 16 * Math.sin(t * 2.4)], 4); tLine(g, [-372, 66 + 16 * Math.sin(t * 2.4), -396, 66 + 16 * Math.sin(t * 2.4)], 4); }
  if (!o.popped) for (const sx of [-62, 62]) slice(g, sx, -170, .9, 0, o.toast || 0);       // Cleo's bread in the slots
  const tr = o.tray || 0;
  if (tr > 0) { tShape(g, '#a9b3c6', gg => gg.roundRect(20 + 200 * tr, -46, 150, 26, 6), 3.4); tShape(g, '#3b3f52', gg => gg.roundRect(164 + 200 * tr, -50, 16, 34, 5), 3); }
  for (const s of [-1, 1]) tShape(g, '#3b3f52', gg => gg.roundRect(s * 125 - 25, -8, 50, 16, 6), 3);
  const body = gg => gg.roundRect(-170, -300, 340, 300, 56);
  tShape(g, '#dfe6f0', body, 4.4); tShade(g, body, '#a9b3c6', gg => gg.rect(100, -310, 90, 320));
  g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.roundRect(-140, -262, 24, 190, 12); g.fill();
  const gl = o.glow || 0;
  for (const sx of [-62, 62]) {
    tShape(g, '#2b2842', gg => gg.roundRect(sx - 54, -312, 108, 24, 10), 3.4);
    if (gl > 0) { g.save(); g.globalAlpha = gl; g.fillStyle = '#ff8a2a'; g.beginPath(); g.roundRect(sx - 48, -308, 96, 14, 7); g.fill(); g.restore(); glow(g, sx, -300, 70 * gl, '#ffa040'); }
  }
  const lv = o.lever ?? 0;
  tShape(g, '#3b3f52', gg => gg.roundRect(166, -250, 12, 170, 5), 2.6);
  tShape(g, '#2b2842', gg => gg.roundRect(170, -246 + 130 * lv, 44, 24, 8), 3);
  tShape(g, '#3b3f52', gg => gg.arc(112, -86, 24, 0, 6.2832), 3); tLine(g, [112, -86, 124, -100], 4);
  tShape(g, '#b6ff3b', gg => gg.roundRect(-136, -170, 196, 64, 10), 3);
  tText(g, 'PROPERTY', -38, -146, 23, TOON.ink, '"Bungee"', 'center', 400); tText(g, 'OF VERA', -38, -118, 23, TOON.ink, '"Bungee"', 'center', 400);
  g.restore();
}

// ---------------------------------------------------------------- the picnic table, the console and its big red button
const BTN = { x: 545, y: LCT - 104 };
function consoleBox(g, t, press) {
  tLine(g, [628, LCT - 100, 640, LCT - 176], 4); tShape(g, '#ff3b4a', gg => gg.arc(640, LCT - 182, 9, 0, 6.2832), 2.6);
  const box = gg => gg.roundRect(440, LCT - 100, 210, 92, 14);
  tShape(g, '#5a6078', box, 4); tShade(g, box, '#454a60', gg => gg.rect(610, LCT - 110, 50, 110));
  tShape(g, '#0b2a1c', gg => gg.roundRect(458, LCT - 78, 64, 46, 6), 3);
  g.fillStyle = '#5dff9a'; for (let i = 0; i < 3; i++) if ((Math.floor(t * 4) + i) % 3) g.fillRect(466 + i * 18, LCT - 60 + (i % 2) * 8, 10, 6);
  tShape(g, '#b6ff3b', gg => gg.roundRect(560, LCT - 58, 76, 26, 6), 2.6); tText(g, 'LAUNCH', 598, LCT - 39, 15, TOON.ink, '"Bungee"', 'center', 400);
  tShape(g, '#2b2842', gg => gg.ellipse(BTN.x, BTN.y + 6, 50, 14, 0, 0, 6.2832), 3);
  const dy = 12 * press, dome = gg => { gg.moveTo(BTN.x - 40, BTN.y + 2); gg.bezierCurveTo(BTN.x - 40, BTN.y - 40 + dy, BTN.x + 40, BTN.y - 40 + dy, BTN.x + 40, BTN.y + 2); gg.closePath(); };
  tShape(g, '#ff2a3a', dome, 3.6); tShade(g, dome, '#c41a2a', gg => gg.rect(BTN.x + 14, BTN.y - 50, 40, 60));
  g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.ellipse(BTN.x - 14, BTN.y - 20 + dy, 10, 5, -.4, 0, 6.2832); g.fill();
  glow(g, BTN.x, BTN.y - 14, 40 + 30 * press, '#ff5060');
}
let CLOTH = null;
function buildCloth() {                                         // the blue gingham cloth over the picnic table, down to the grass
  const f = document.createElement('canvas'); f.width = 2400; f.height = 420; const h = f.getContext('2d');
  h.fillStyle = '#fbfbff'; h.fillRect(0, 0, f.width, f.height);
  h.fillStyle = 'rgba(79,134,220,.42)';
  for (let x = 0; x < f.width; x += 92) h.fillRect(x, 0, 46, f.height);
  for (let y = 30; y < f.height; y += 92) h.fillRect(0, y, f.width, 46);
  const sh = h.createLinearGradient(0, 0, 0, 90); sh.addColorStop(0, 'rgba(30,40,80,.28)'); sh.addColorStop(1, 'rgba(30,40,80,0)'); h.fillStyle = sh; h.fillRect(0, 28, f.width, 90);
  tShape(h, null, gg => gg.rect(-10, 0, f.width + 20, 28), 4); tLine(h, [0, 28, f.width, 28], 3);
  CLOTH = f;
}
const drawTable = g => g.drawImage(CLOTH, -700, LCT - 26);

// ---------------------------------------------------------------- the yard: sky and roofs (far), the lab wall, fence and tree (mid)
const FARPAD = 320, MIDX = 700, ST = {};
function buildYardFar() {
  const b = document.createElement('canvas'); b.width = W + FARPAD * 2; b.height = H + 200; const g = b.getContext('2d'), R = mulberry32(23);
  const sky = g.createLinearGradient(0, 0, 0, 1150); sky.addColorStop(0, '#7ec8f5'); sky.addColorStop(.7, '#cdeeff'); sky.addColorStop(1, '#ffe8c6');
  g.fillStyle = sky; g.fillRect(0, 0, b.width, b.height);
  const sx = FARPAD + 150, sg = g.createRadialGradient(sx, 250, 30, sx, 250, 220); sg.addColorStop(0, 'rgba(255,246,190,.9)'); sg.addColorStop(1, 'rgba(255,246,190,0)');
  g.fillStyle = sg; g.fillRect(sx - 260, 0, 520, 600); tEllipse(g, sx, 250, 62, 62, '#fff4b4', 3);
  for (let x = -30; x < b.width; x += 140 + R() * 80) {
    const h = 120 + R() * 200, w = 130 + R() * 70, y0 = 1080 - h;
    tShape(g, ['#b9a9cc', '#ab9dc3', '#c6b8d6'][(R() * 3) | 0], gg => gg.rect(x, y0, w, h + 400), 3);
    tShape(g, ['#c9776a', '#8d7aa8', '#b8865a'][(R() * 3) | 0], gg => { gg.moveTo(x - 14, y0 + 2); gg.lineTo(x + w / 2, y0 - 60); gg.lineTo(x + w + 14, y0 + 2); gg.closePath(); }, 3);
    for (let wy = y0 + 30; wy < 1060; wy += 62) for (let wx = x + 18; wx < x + w - 26; wx += 40) tShape(g, R() < .25 ? '#fff2b0' : '#8f82aa', gg => gg.rect(wx, wy, 18, 26), 2);
  }
  k2Haze(b);
  return b;
}
function buildYardMid() {
  const b = document.createElement('canvas'); b.width = 2500; b.height = 2700; const g = b.getContext('2d'), R = mulberry32(20);
  g.translate(MIDX, 0);
  tShape(g, '#79c46b', gg => gg.rect(-MIDX - 10, 1170, 2520, 1540), 4);                                  // the lawn
  for (let i = 0; i < 260; i++) { const x = -MIDX + R() * 2500, y = 1200 + R() * 1400; tLine(g, [x, y, x - 4, y - 14], 2.4); }
  for (let x = 120; x < 1800; x += 64) tShape(g, '#c98f5a', gg => { gg.moveTo(x + 4, 1230); gg.lineTo(x + 4, 960); gg.lineTo(x + 32, 934); gg.lineTo(x + 60, 960); gg.lineTo(x + 60, 1230); gg.closePath(); }, 3);
  tShape(g, '#a9733f', gg => gg.rect(120, 1000, 1700, 22), 3); tShape(g, '#a9733f', gg => gg.rect(120, 1160, 1700, 22), 3);
  // the tree, right
  tShape(g, '#8a5a3a', gg => { gg.moveTo(980, 1220); gg.lineTo(996, 700); gg.lineTo(1030, 700); gg.lineTo(1050, 1220); gg.closePath(); }, 4);
  blobs(g, [[900, 640, 120], [1010, 560, 150], [1120, 650, 120], [1000, 720, 120], [1150, 520, 90], [870, 520, 90]], '#6cbf5a', '#4f9e48', 4);
  // the lab building's back wall, left: bricks, a lit window, the drainpipe
  g.save(); g.beginPath(); g.rect(-MIDX, 240, MIDX + 150, 1060); g.clip();
  g.fillStyle = '#9a5a46'; g.fillRect(-MIDX, 240, MIDX + 150, 1060);
  for (let r = 0, y = 240; y < 1300; r++, y += 44) for (let x = -MIDX + (r % 2) * -50; x < 150; x += 100) { g.fillStyle = R() < .5 ? '#a8634d' : '#8f533f'; g.fillRect(x + 3, y + 3, 94, 38); }
  g.restore();
  tShape(g, null, gg => gg.rect(-MIDX, 240, MIDX + 150, 1060), 4);
  tShape(g, '#2b2f3e', gg => gg.rect(-170, 560, 230, 250), 4); tShape(g, '#b9f5d0', gg => gg.rect(-158, 572, 206, 226), 2.6);
  tLine(g, [-55, 572, -55, 798], 3); tLine(g, [-158, 685, 48, 685], 3);
  tShape(g, '#9aa1b5', gg => gg.rect(112, 240, 22, 1060), 3);
  tShape(g, '#fff6c8', gg => gg.rect(-420, 900, 180, 44), 2.6); tText(g, 'VOLT LABS', -330, 923, 22, TOON.ink, '"Bungee"', 'center', 400);
  k2Haze(b);
  return b;
}
// the launch smoke: billows along the table at the ignition, then a column that drifts and thins
function launchSmoke(g, t) {
  if (t < TL.IGN) return;
  const a0 = smooth(TL.IGN, TL.IGN + .25, t), fade = 1 - smooth(TL.LIFT + 3, TL.LIFT + 9, t);
  for (let i = 0; i < 12; i++) {
    const q = ((t - TL.IGN) * .5 + i / 12) % 1, side = i % 2 ? 1 : -1;
    puff(g, RX + side * (90 + 520 * q) + (i - 6) * 10, LCT - 30 - 120 * q, 50 + 110 * q, .9 * (1 - q) * a0 * fade);
  }
  if (t > TL.LIFT) for (let i = 0; i < 10; i++) {               // the column the rocket leaves
    const y = LCT - 120 - i * 190, born = TL.LIFT + Math.sqrt(Math.max(0, (LCT - y)) / 900);
    if (t < born) continue;
    const age = t - born, r = 60 + 40 * Math.min(age, 2) + i * 6;
    puff(g, RX + Math.sin(i * 1.7 + age * .6) * 30 * Math.min(age, 2), y - age * 20, r, .85 * (1 - smooth(1.5, 9, age)));
  }
}

// ---------------------------------------------------------------- orbit: stars (far), the Earth (mid); the rocket and the toaster (cast)
function buildStars() {
  const b = document.createElement('canvas'); b.width = W + FARPAD * 2; b.height = H + 400; const g = b.getContext('2d'), R = mulberry32(88);
  const sky = g.createLinearGradient(0, 0, 0, b.height); sky.addColorStop(0, '#070a1f'); sky.addColorStop(1, '#22185a');
  g.fillStyle = sky; g.fillRect(0, 0, b.width, b.height);
  for (let i = 0; i < 420; i++) { const r = R() < .1 ? 3.4 : 1.6; g.fillStyle = R() < .2 ? '#ffe9a8' : '#e8f0ff'; g.globalAlpha = .5 + R() * .5; g.beginPath(); g.arc(R() * b.width, R() * b.height, r, 0, 6.2832); g.fill(); }
  g.globalAlpha = 1;
  return b;
}
function drawEarth(g, t) {
  const ex = 540, ey = 2850, r = 1400;
  g.save(); const at = g.createRadialGradient(ex, ey, r * .96, ex, ey, r * 1.08); at.addColorStop(0, 'rgba(140,210,255,.9)'); at.addColorStop(1, 'rgba(140,210,255,0)');
  g.fillStyle = at; g.beginPath(); g.arc(ex, ey, r * 1.08, 0, 6.2832); g.fill(); g.restore();
  tShape(g, '#3f8ff0', gg => gg.arc(ex, ey, r, 0, 6.2832), 5);
  g.save(); g.beginPath(); g.arc(ex, ey, r, 0, 6.2832); g.clip();
  const R = mulberry32(3), sp = t * 12;
  for (let i = 0; i < 9; i++) { const x = ((R() * 2400 - sp) % 2400 + 2400) % 2400 - 700, y = 1500 + R() * 500; blobs(g, [[x, y, 90 + R() * 80], [x + 110, y + 40, 80 + R() * 60], [x - 90, y + 50, 70]], '#7ed36a', '#5bb04f', 3); }
  for (let i = 0; i < 7; i++) { const x = ((R() * 2400 - sp * 1.6) % 2400 + 2400) % 2400 - 700, y = 1470 + R() * 520; g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.ellipse(x, y, 140, 26, 0, 0, 6.2832); g.fill(); }
  const sh = g.createLinearGradient(0, 1450, 0, 1900); sh.addColorStop(0, 'rgba(10,20,60,0)'); sh.addColorStop(1, 'rgba(10,20,60,.35)'); g.fillStyle = sh; g.fillRect(-800, 1400, 2700, 600);
  g.restore();
}
const RS = 2.0, RBASE = 1900, RTOP = RBASE - 560 * RS;       // the rocket in orbit; its open top (world y)
const TOAST_Y = 720, TK = 1.5;                               // where the toaster floats in orbit, its scale
function drawSpace(g, t, n) {
  const drift = 6 * Math.sin(t * 1.3);
  rocket(g, 540, RBASE + drift, RS, t, { open: smooth(TL.NOSE, TL.NOSE + .3, t) });
  if (t < TL.DEPLOY) return;
  const e = smooth(TL.DEPLOY, TL.DEPLOY + .8, t), y = lerp(1060, TOAST_Y, e) + 8 * Math.sin(t * 1.7), k = lerp(.55, TK, ease(clamp((t - TL.DEPLOY) / .6)));
  const o = { cord: true, rot: .04 * Math.sin(t * 1.1) };
  if (n === 'ORBIT2') { o.glow = smooth(TL.ORB2 + .05, TL.DING, t) * (1 - smooth(TL.POP, TL.POP + .4, t)); o.toast = smooth(TL.ORB2, TL.DING, t); o.lever = t < TL.POP ? 1 : 1 - smooth(TL.POP, TL.POP + .08, t); o.popped = t >= TL.POP; }
  else o.lever = 1;
  if (e < 1) { g.save(); g.beginPath(); g.rect(-2000, -2000, 5000, RTOP + drift + 2000); g.clip(); }
  toaster(g, 540, y, k, t, o);
  if (e < 1) g.restore();
  if (n === 'ORBIT2' && t >= TL.POP) {                         // the two slices pop up and tumble down towards the Earth
    const u = t - TL.POP;
    for (const s of [-1, 1]) slice(g, 540 + s * (62 * TK + 150 * u), y - 170 * TK - 1100 * u + 1900 * u * u, TK * .95, s * u * 7, 1);
  }
  if (n === 'ORBIT2' && t >= TL.DING && t < TL.DING + .6) {   // ding!
    const q = (t - TL.DING) / .6, R = 90 + 60 * ease(q);
    g.save(); g.globalAlpha = 1 - q * q; g.translate(690, 340);
    tShape(g, '#ffd23f', gg => { for (let i = 0; i < 16; i++) { const a = i / 16 * 6.2832, rr = i % 2 ? R : R * .62; gg[i ? 'lineTo' : 'moveTo'](Math.cos(a) * rr * 1.4, Math.sin(a) * rr); } gg.closePath(); }, 4);
    tText(g, 'DING!', 0, 18, 56, TOON.ink, '"Bungee"', 'center', 400);
    g.restore();
  }
}

// ---------------------------------------------------------------- the console screen insert (SCREEN): the toaster on a green CRT
function drawScreen(g, t) {
  g.fillStyle = '#20263a'; g.fillRect(-400, -400, 1900, 2800);
  const box = gg => gg.roundRect(20, 150, 1040, 1560, 70);
  tShape(g, '#5d6478', box, 6); tShade(g, box, '#454b5e', gg => gg.rect(900, 140, 200, 1600));
  tShape(g, '#0b2a1c', gg => gg.roundRect(76, 212, 928, 1250, 44), 5);
  for (let i = 0; i < 4; i++) tShape(g, ['#ff3b4a', '#ffd23f', '#5dff9a', '#7fd6ff'][i], gg => gg.arc(170 + i * 90, 1560, 22, 0, 6.2832), 3);
  tShape(g, '#2b2842', gg => gg.roundRect(620, 1540, 320, 40, 12), 3);
  g.save(); g.beginPath(); g.roundRect(76, 212, 928, 1250, 44); g.clip();
  g.strokeStyle = 'rgba(93,255,154,.14)'; g.lineWidth = 2;
  for (let x = 76; x < 1004; x += 58) { g.beginPath(); g.moveTo(x, 212); g.lineTo(x, 1462); g.stroke(); }
  for (let y = 212; y < 1462; y += 58) { g.beginPath(); g.moveTo(76, y); g.lineTo(1004, y); g.stroke(); }
  const cr = w2('L5', 'crumb'), tray = smooth(cr - .25, cr + .1, t);
  toaster(g, 430, 1250 + 6 * Math.sin(t * 1.7), 2.3, t, { lever: 1, tray: tray * .5, rot: .02 * Math.sin(t * 1.3) });
  if (tray > 0) for (let i = 0; i < 14; i++) {                // crumbs floating out of the tray
    const q = clamp((t - cr - hash(i) * .4) / 1.6); if (q <= 0) continue;
    g.fillStyle = '#ecc888'; g.beginPath(); g.ellipse(960 - q * (100 + hash(i + 5) * 300), 1180 - q * (100 + hash(i + 9) * 260) + Math.sin(t * 3 + i) * 10, 7, 5, i, 0, 6.2832); g.fill();
  }
  g.globalCompositeOperation = 'multiply'; g.fillStyle = '#6dff9e'; g.fillRect(76, 212, 928, 1250);
  g.globalCompositeOperation = 'source-over';
  g.fillStyle = 'rgba(0,0,0,.16)'; for (let y = 212 + (Math.floor(t * 24) % 4); y < 1462; y += 6) g.fillRect(76, y, 928, 2);
  g.font = '64px "VT323"'; g.fillStyle = '#7dffaa'; g.textAlign = 'left';
  g.fillText('SAT-1: IN ORBIT', 120, 300); g.fillText('DEATH RAY: ARMING', 120, 366);
  g.strokeStyle = '#7dffaa'; g.lineWidth = 4; g.strokeRect(120, 392, 420, 34); g.fillRect(126, 398, 408 * clamp((t - V.L5.t + .4) / 2.6), 22);
  if (t > cr && Math.floor(t * 4) % 2 === 0) { g.fillStyle = '#ffe36a'; g.fillText('CRUMB TRAY DETECTED', 120, 470); }
  const vg = g.createRadialGradient(540, 840, 300, 540, 840, 820); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.45)'); g.fillStyle = vg; g.fillRect(76, 212, 928, 1250);
  g.restore();
  g.fillStyle = 'rgba(255,255,255,.08)'; g.beginPath(); g.ellipse(330, 420, 260, 120, -.4, 0, 6.2832); g.fill();
}

// ---------------------------------------------------------------- the sky (FALL): clouds rushing up, the two slices tumbling down
function buildSkyFar() {
  const b = document.createElement('canvas'); b.width = W + FARPAD * 2; b.height = H + 400; const g = b.getContext('2d');
  const sky = g.createLinearGradient(0, 0, 0, b.height); sky.addColorStop(0, '#5fb2ff'); sky.addColorStop(1, '#d8f0ff');
  g.fillStyle = sky; g.fillRect(0, 0, b.width, b.height);
  k2Haze(b);
  return b;
}
const CLOUDS = Array.from({ length: 9 }, (_, i) => [hash(i + 1) * 1500 - 200, hash(i + 40) * 2600, 70 + hash(i + 80) * 100]);
function drawSkyMid(g, t) {
  for (const [x, y0, r] of CLOUDS) {
    const y = ((y0 - t * 1500) % 2600 + 2600) % 2600 - 400;
    blobs(g, [[x - r, y + r * .25, r * .7], [x, y, r], [x + r, y + r * .2, r * .75], [x + r * .4, y - r * .45, r * .6]], '#ffffff', '#d9e4f2', 3);
  }
}
function speedLines(g, t) {
  g.save(); g.lineCap = 'round'; g.strokeStyle = 'rgba(255,255,255,.75)';
  for (let i = 0; i < 16; i++) {
    const x = 40 + hash(i + 7) * 1000, L = 160 + hash(i + 9) * 320, y = (((hash(i + 3) * 3000) - t * 3200) % 3000 + 3000) % 3000 - 700;
    g.lineWidth = 3 + hash(i) * 4; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + L); g.stroke();
  }
  g.restore();
}
function drawFall(g, t) {
  for (const [x, d, s] of [[380, 0, 1], [720, .32, -1]]) {
    const u = t - TL.FALL0 - d, y = -400 + 1700 * u;
    slice(g, x + 30 * Math.sin(u * 4) * s, y, 2.6, s * u * 5, 1);
    steam(g, x, y - 420, 2, t);
  }
}

// ---------------------------------------------------------------- foreground (blurred, nearest plane): garden junk in the lower corners
const FG_SCREEN = [[105, 1905, 1.2, 'gnome'], [985, 1910, 1.25, 'flamingo'], [345, 1965, 1.0, 'can']];
let FGW = [];
function fgProp(g, x, y, k, kind) {
  g.save(); g.translate(x, y); g.scale(k, k);
  if (kind === 'gnome') {
    tShape(g, '#3f6fd8', gg => { gg.moveTo(-70, 0); gg.lineTo(-50, -120); gg.lineTo(50, -120); gg.lineTo(70, 0); gg.closePath(); }, 4);
    tShape(g, '#f3cdb5', gg => gg.arc(0, -140, 36, 0, 6.2832), 4);
    tShape(g, '#ffffff', gg => { gg.moveTo(-36, -140); gg.quadraticCurveTo(0, -40, 36, -140); gg.closePath(); }, 3);
    tShape(g, '#ff3b4a', gg => { gg.moveTo(-44, -160); gg.lineTo(0, -280); gg.lineTo(44, -160); gg.closePath(); }, 4);
  } else if (kind === 'flamingo') {
    for (const dx of [-10, 12]) tLine(g, [dx, 0, dx, -110], 5);
    tShape(g, '#ff7ab8', gg => gg.ellipse(0, -150, 80, 46, -.2, 0, 6.2832), 4);
    rTube(g, [50, -170, 90, -240, 60, -300], 18, '#ff7ab8');
    tShape(g, '#ff7ab8', gg => gg.arc(54, -310, 24, 0, 6.2832), 3); tShape(g, '#2b2842', gg => { gg.moveTo(30, -312); gg.lineTo(6, -296); gg.lineTo(34, -298); gg.closePath(); }, 2);
  } else {
    tShape(g, '#4fbf6a', gg => gg.roundRect(-60, -130, 120, 130, 16), 4);
    rTube(g, [50, -90, 110, -130, 150, -180], 16, '#4fbf6a');
    tShape(g, null, gg => { gg.moveTo(-50, -130); gg.quadraticCurveTo(0, -210, 50, -130); }, 6);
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
// transitions through an object: the launch smoke across the lens into Cleo; a cloud into the fall
const WIPES = [[shotT('CLEO_CU')[1], 'smoke'], [shotT('FALL')[1], 'cloud']];
function wipes(g, t) {
  for (const [b, kind] of WIPES) {
    const k = (t - (b - .2)) / .4; if (k < 0 || k > 1) continue;
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.filter = 'blur(14px)';
    if (kind === 'smoke') for (let i = 0; i < 5; i++) puff(g, 100 + i * 220, lerp(2700, -700, k) + (i % 2) * 300, 360, 1);
    else blobs(g, [[900, lerp(-900, 2900, k), 520], [300, lerp(-600, 3200, k), 560], [600, lerp(-1200, 2600, k), 480]], '#ffffff', null, 0);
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

function emitters(cam, set) {
  em.setTransform(1, 0, 0, 1, 0, 0); em.clearRect(0, 0, EM.width, EM.height);
  const P = plane(cam, ZD.far);
  if (set === 'yard') { em.setTransform(P.Z / 2, 0, 0, P.Z / 2, P.ex / 2, P.ey / 2); em.fillStyle = '#fff6d0'; em.beginPath(); em.arc(150, 250, 60, 0, 6.2832); em.fill(); }
  for (const [a, e, f, x, y, len, w] of FLAMES) {
    em.setTransform(a / 2, 0, 0, a / 2, e / 2, f / 2);
    em.fillStyle = '#ffb347'; em.beginPath(); em.ellipse(x, y + len * .35, w * .8, len * .4, 0, 0, 6.2832); em.fill();
  }
  for (const [a, e, f, x, y, r, col] of GLOWS) {
    em.setTransform(a / 2, 0, 0, a / 2, e / 2, f / 2);
    em.fillStyle = col; em.beginPath(); em.arc(x, y, r, 0, 6.2832); em.fill();
  }
}

// ---------------------------------------------------------------- Vera: the hand over the button, the slams
const HOVER = { x: 113, y: -100 }, UP = { x: 124, y: -186 }, PRESS = { x: 113, y: -74 }, ASK = { x: 120, y: -138 };
const vo = (expr, t, x = {}) => Object.assign({ expr, mouth: mouthFor('VERA', t), blink: blinkAt(0, t) }, x);
function slamHand(t, slam) {
  if (t < slam - .5) return { x: HOVER.x, y: HOVER.y + 3 * Math.sin(t * 9) };
  if (t < slam - .18) return lr(HOVER, UP, smooth(slam - .5, slam - .22, t));
  if (t < slam) return lr(UP, PRESS, Math.pow(clamp((t - slam + .18) / .16), 2));
  return PRESS;
}
const pressAt = t => { for (const s of [SLAM1, SLAM2]) if (t >= s - .02 && t < s + .45) return 1 - smooth(s + .3, s + .45, t); return 0; };
function veraState(n, t) {
  if (n === 'OPEN' || n === 'BUTTON') return vo(t < w2('L1', 'zero') - .1 ? 'laugh' : 'scheme', t, { reachR: slamHand(t, SLAM1), tube: false });
  if (n === 'LAUNCH') return t < TL.LIFT - .1 ? vo('scheme', t, { reachR: PRESS, tube: false }) : vo('laugh', t, { cheer: true });
  if (n === 'VERA_CU') return t < w2('L3', 'soon') - .1 ? vo('cool', t, { tube: false }) : vo('laugh', t, { cheer: true });
  if (n === 'VERA_MED') return t < w2('L4', 'arming') - .15 ? vo('laugh', t, { point: smooth(V.L4.t, V.L4.t + .3, t) }) : vo('scheme', t, { reachR: HOVER, tube: false });
  if (n === 'VERA_PUSH') return vo('fluster', t, { cheer: true });
  if (n === 'SLAM') return vo(t < SLAM2 ? 'scheme' : 'laugh', t, { reachR: slamHand(t, SLAM2), tube: false });
  if (n === 'VERA_CU2') return vo('fluster', t, { reachR: ASK, tube: false });
  if (n === 'END') return vo(t < TL.BONK ? 'fluster' : 'laugh', t, { tube: false });
  return vo('cool', t, { tube: false });
}

// ---------------------------------------------------------------- Cleo: the bread, later the plate and the toast
const GREST = { x: -20, y: -40 }, SHOWB = { x: -58, y: -150 }, PLATE = { x: -92, y: -112 }, POINT = { x: -64, y: -262 };
function cleoState(n, t) {
  const o = { expr: 'deadpan', mouth: mouthFor('CLEO', t), blink: blinkAt(1, t), look: -1, remote: false };
  if (n === 'LAUNCH') o.look = -.5;
  if (n === 'CLEO_CU2') { const k = smooth(V.L8.t - .1, V.L8.t + .25, t); if (k > 0) o.reachL = lr(GREST, SHOWB, k); }
  if (n === 'CATCH') { o.reachL = PLATE; if (t >= V.L10.t - .1) o.expr = 'smug'; }
  if (n === 'END') {
    o.expr = 'smug';
    const k = bump(w2('L12', 'incoming') - .2, w2('L12', 'incoming') + .05, TL.BONK + .1, TL.BONK + .4, t);
    if (k > 0) o.reachL = lr(GREST, POINT, k);
  }
  return o;
}
function cleoProps(g, n, t, o) {                                // what is in her hands
  if (t < TL.ORB2) {
    const p = o.reachL ? { x: o.reachL.x + 2, y: o.reachL.y + 30 } : { x: 0, y: -36 };
    slice(g, CX + p.x * K9, LCT + p.y * K9, .75, -.04, 0);
    return;
  }
  if (n === 'CATCH') {
    const px = CX + PLATE.x * K9, py = LCT + PLATE.y * K9 + 6;
    plate(g, px, py, 1.15);
    const land = TL.LAND, q = clamp((t - (land - .38)) / .38);
    if (q > 0) {
      const y = lerp(py - 760, py - 4, q * q), sq = t >= land ? 1 - .25 * Math.exp(-(t - land) * 14) * Math.cos((t - land) * 40) : 1;
      slice(g, px, t >= land ? py - 4 : y, 1.35, t >= land ? .06 : (1 - q) * 6.3 + .06, 1, { sy: sq, sx: 2 - sq });
      if (t >= land) steam(g, px, py - 220, 1.4, t);
      if (t >= land && t < land + .5) { const k = (t - land) / .5; for (const s of [-1, 1]) puff(g, px + s * (60 + 80 * k), py - 10 - 30 * k, 16 + 20 * k, .8 * (1 - k), '#ecc888'); }
    }
    return;
  }
  if (n === 'END' || n === 'VERA_CU2' || n === 'OTS') {
    const px = CX + 22 * K9, py = LCT - 44 * K9;
    plate(g, px, py, 1.0); slice(g, px, py - 4, 1.0, .06, 1); steam(g, px, py - 160, 1, t);
  }
}
const TOAST2 = () => [VX + 6, LCT - 292 * K9 + 6];             // the top of Vera's head (world)
function headToast(g, t) {
  const [hx, hy] = TOAST2(), q = clamp((t - (TL.BONK - .42)) / .42);
  if (q <= 0) return;
  if (t < TL.BONK) { slice(g, hx, lerp(hy - 820, hy + 40, q * q), 1.25, (1 - q) * 7, 1); return; }
  const u = t - TL.BONK, sq = .5 + .12 * Math.exp(-u * 10) * Math.cos(u * 40);
  slice(g, hx, hy + 44, 1.25, -.12, 1, { sy: sq });
  steam(g, hx, hy - 40, 1.2, t);
  if (u < .5) for (const s of [-1, 1]) puff(g, hx + s * (90 + 100 * u), hy - 10 - 40 * u, 18 + 24 * u, .8 * (1 - u / .5), '#ecc888');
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
function rocketY(t) { return t < TL.LIFT ? 0 : -900 * (t - TL.LIFT) * (t - TL.LIFT) - 60 * (t - TL.LIFT); }
function drawYardShot(cam, t) {
  const n = cam.n;
  farLayer(cam, ST.yardFar, FARPAD);
  midLayer(cam, g => g.drawImage(ST.yardMid, -MIDX, 0));
  castPlane(cam);
  if (t < TL.LIFT + 1.6) {                                      // the death satellite on its pad behind the table
    const sh = t < TL.LIFT ? 2.5 * Math.sin(t * 47) * (t > TL.IGN ? 2.4 : 1) : 0;
    const fire = t < TL.IGN ? 0 : t < TL.LIFT ? 60 + 200 * smooth(TL.IGN, TL.LIFT, t) : 300 + 160 * clamp(t - TL.LIFT);
    rocket(c, RX + sh, LCT + 40 + rocketY(t), 1.0, t, { steam: t < TL.IGN, fire });
  }
  launchSmoke(c, t);
  drawVera2(c, VX, LCT, S, veraState(n, t));
  drawCleo2(c, CX, LCT, S, cleoState(n, t));
  cleoProps(c, n, t, cleoState(n, t));
  drawTable(c);
  consoleBox(c, t, pressAt(t));
  if (t < TL.CATCH0) plate(c, 880, LCT - 22, 1.0);              // Cleo's plate on the table, waiting
  if (n === 'END') headToast(c, t);
  // fg: garden junk, blurred, nearest the lens
  const fg = plane(cam, ZD.fg);
  if (fg) {
    const L = k2Layer(SC, 3), lc = L.getContext('2d'); lc.setTransform(1, 0, 0, 1, 0, 0); lc.clearRect(0, 0, W, H); lc.filter = 'none'; setPlane(lc, fg); drawFG(lc, t, fg);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.filter = `blur(${Math.max(8, coc(cam, ZD.fg)).toFixed(1)}px)`; c.drawImage(L, 0, 0); c.restore();
  }
}
function drawSpaceShot(cam, t) {
  farLayer(cam, ST.stars, FARPAD);
  midLayer(cam, g => drawEarth(g, t));
  castPlane(cam);
  drawSpace(c, t, cam.n);
}
function drawScreenShot(cam, t) { castPlane(cam); drawScreen(c, t); }
function drawSkyShot(cam, t) {
  farLayer(cam, ST.skyFar, FARPAD);
  midLayer(cam, g => drawSkyMid(g, t));
  castPlane(cam);
  speedLines(c, t);
  drawFall(c, t);
}
function drawScene(t) {
  shotAt(t); const tq = ON2(t), cam = camAt(t); k2Tick(tq);
  FLAMES.length = 0; GLOWS.length = 0;
  c.setTransform(1, 0, 0, 1, 0, 0); c.filter = 'none'; c.globalAlpha = 1; c.fillStyle = '#86cbff'; c.fillRect(0, 0, W, H);
  const set = SET[cam.n];
  if (set === 'yard') drawYardShot(cam, tq); else if (set === 'space') drawSpaceShot(cam, tq); else if (set === 'screen') drawScreenShot(cam, tq); else drawSkyShot(cam, tq);
  c.setTransform(1, 0, 0, 1, 0, 0);
  emitters(cam, set); bloom(c);
  wipes(c, t);
  grain(c, t);
}
// a dark plate behind each caption, the same for both of them (item 17b: Cleo's box as dark as Vera's, over sky, smoke or cloth)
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
window.EV = [
  { type: 'fizz', t: 0, dur: TL.IGN - .02, pan: 0 },                                               // the rocket's vents hiss on the pad
  { type: 'cloth', t: .1, gdb: -6, pan: panX(VX) },
  { type: 'whoosh', t: TL.CUT1 - .05, gdb: -8, pan: .2 },
  { type: 'cloth', t: SLAM1 - .45, gdb: -6, pan: .1 },
  { type: 'slam', t: SLAM1, pan: .05 },                                                             // the big red button
  { type: 'ignite', t: TL.IGN, pan: 0 },
  { type: 'rocket', t: TL.IGN + .05, pan: 0 },
  { type: 'machine', kind: 'rocket', t: TL.IGN + .15, t1: shotT('LAUNCH')[2] + .05, g: -30, space: 'street', pan: 0 },
  { type: 'launch', t: TL.LIFT + .05, pan: 0 },
  { type: 'whoosh', t: TL.LIFT + .6, gdb: -2, pan: 0 },
  { type: 'cloth', t: w2('L3', 'soon') - .15, gdb: -8, pan: panX(VX) },
  { type: 'hum', t: TL.ORB0, dur: shotT('ORBIT')[2] - TL.ORB0 + .05, pan: 0 },                      // orbit: the satellite's hum
  { type: 'puff', t: TL.NOSE, gdb: -2, pan: 0 },                                                    // the nose cone opens
  { type: 'whoosh', t: TL.DEPLOY, gdb: -6, pan: 0 },
  { type: 'cloth', t: w2('L4', 'deployed') - .2, gdb: -8, pan: panX(VX) },
  { type: 'hum', t: shotT('SCREEN')[1], dur: shotT('SCREEN')[2] - shotT('SCREEN')[1] + .05, gdb: -6, pan: 0 },
  { type: 'swish', t: w2('L5', 'crumb') - .2, gdb: -6, pan: .3 },                                   // the crumb tray slides out
  { type: 'cloth', t: V.L7.t, gdb: -6, pan: panX(VX) },
  { type: 'cloth', t: V.L8.t - .05, gdb: -9, pan: panX(CX) },
  { type: 'cloth', t: SLAM2 - .45, gdb: -6, pan: .1 },
  { type: 'slam', t: SLAM2, pan: .05 },
  { type: 'hum', t: TL.ORB2, dur: TL.FALL0 - TL.ORB2 + .05, gdb: 2, pan: 0 },                      // the toaster heats up
  { type: 'desk_bell', t: TL.DING, pan: .2 },                                                       // ding
  { type: 'toaster_pop', t: TL.POP, pan: 0 },
  { type: 'fall', t: TL.FALL0 + .05, pan: 0 },                                                      // the slices whistle down
  { type: 'plop', t: TL.LAND, pan: panX(CX - 170) },                                                // onto Cleo's plate
  { type: 'cloth', t: w2('L12', 'incoming') - .2, gdb: -8, pan: panX(CX) },
  { type: 'fall', t: TL.BONK - .5, gdb: -4, pan: -.2 },
  { type: 'plop', t: TL.BONK, gdb: 2, pan: panX(VX) },                                              // onto Vera's head
];
(async () => {
  try {
    await toonFonts('../channel/brand/fonts/');
    ST.yardFar = buildYardFar(); ST.yardMid = buildYardMid(); ST.stars = buildStars(); ST.skyFar = buildSkyFar(); buildCloth();
    const P0 = plane(camAt(0), ZD.fg);                          // the garden junk sits where frame 1 wants it (screen), on the fg plane
    FGW = FG_SCREEN.map(([sx, sy, k, kind]) => [(sx - P0.ex) / P0.Z, (sy - P0.ey) / P0.Z, k / P0.Z, kind]);
    if (typeof lintShots === 'function') lintShots(TL.SHOTS, CAM);
    render(0);
    window.READY = true;
  } catch (e) { window.INIT_ERROR = String(e && e.stack || e); }
})();

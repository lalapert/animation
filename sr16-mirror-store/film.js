// STILL RECORDING, tape 16: "Mirror Store". Deterministic: render(t) draws frame t; window.EV lists the sound cues.
// Engine: channel/brand/tapekit.js (CCTV in black and white, TK.Scene, TK.ghost 'dropout'). Script: channel/scripts/SR16_mirror_store.md
// THE MIRROR STORE, second floor, December 11, 1999, 1:50 A.M. Frame 1: his own fist at the big full-length mirror knocks twice;
// his reflection's fist knocks twice half a second later, on its own (TL.LAG). He waves; it waves late. CAM 11 shows him in
// front of the mirror and nobody in it. He holds still; the reflection lowers its camcorder first, and there is no face under
// it. Near silence; then in one frame every reflection in every mirror in the store has its camera down and its head tilted
// the same way, and the mirrors shake on their hooks. CAM 11 again: the mirror empty, and for four frames a person-shaped tear
// in the tape (E, The Dropout) stands in it, its torn edge drawn.
// Scare type: THE LEAD (the reflection moves before him) and THE CHORUS (every mirror at once). Not a lunge (6), not a hand over
// the lens (10), not a palm on glass (15): nothing comes at the camera. The camera never turns round.
// Owner 11/20 (tape 8 test): the first 3 s fill the 9:16 frame, then the archive zooms out; TL.OPEN.on = false switches it off.
'use strict';
const cv = document.getElementById('c'), OUT = cv.getContext('2d', { alpha: false });
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const W = TK.TW, H = TK.TH;
const RAW = mk(W, H), RG = RAW.getContext('2d'), NZ = mk(W, H), NZG = NZ.getContext('2d'), LMAP = mk(W, H), LG = LMAP.getContext('2d');
const WORK = mk(W, H), WK = WORK.getContext('2d'), WIN = mk(W, H), WG = WIN.getContext('2d'), RF = mk(W, H), RFG = RF.getContext('2d');
const DUR = TL.DUR; window.DUR = DUR;
const clamp = TK.clamp, lerp = (a, b, k) => a + (b - a) * k, ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const FPS_CCTV = 6, TAU = Math.PI * 2, PI = Math.PI;
const qf = t => Math.floor(t * FPS_CCTV + 1e-6) / FPS_CCTV;
const shotAt = t => TL.SHOTS.find(s => t >= s[1] && t < s[2]);
const SH = Object.fromEntries(TL.SHOTS.map(s => [s[0], s]));
const inR = (t, a) => t >= a[0] && t < a[1];
const kOf = (t, a) => clamp((t - a[0]) / (a[1] - a[0]));
const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
function project(cam, p) { const q = cam.toCam(p); return q[2] > .05 ? [cam.W / 2 + cam.f * q[0] / q[2], cam.H / 2 - cam.f * q[1] / q[2], q[2]] : null; }
const poly = (g, pts, fill) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } };
const ell = (g, x, y, rx, ry, fill, rot = 0) => { g.beginPath(); g.ellipse(x, y, Math.max(1e-4, rx), Math.max(1e-4, ry), rot, 0, 6.2832); g.fillStyle = fill; g.fill(); };
const rgb = (c, k = 1) => `rgb(${Math.min(255, c[0] * k) | 0},${Math.min(255, c[1] * k) | 0},${Math.min(255, c[2] * k) | 0})`;
const p2 = n => String(n).padStart(2, '0');
const lookAt = (from, to, fov) => { const d = sub3(to, from); return { x: from[0], y: from[1], z: from[2], yaw: Math.atan2(d[0], d[2]), pitch: Math.atan2(d[1], Math.hypot(d[0], d[2])), fov }; };
function handheld(t, nerve) {
  const n = k => Math.sin(t * 1.3 * k + k) * .6 + Math.sin(t * 2.9 * k + 2 * k) * .3 + Math.sin(t * 7.1 * k) * .1;
  const amp = .01 + .02 * nerve;
  return { y: n(1.1) * amp * .5, yaw: n(.9) * amp * .8, pitch: n(1.7) * amp * .5, roll: n(.7) * amp * .6 };
}
function glow(g, x, y, r, a, c = '255,226,176') {
  if (a <= 0 || r <= 0) return;
  g.save(); g.globalCompositeOperation = 'lighter';
  const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${c},${a})`); gr.addColorStop(.35, `rgba(${c},${a * .35})`); gr.addColorStop(1, `rgba(${c},0)`);
  g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.restore();
}
function pool(g, cam, c, ax, ay, a, rgbS = '255,232,190') {
  const add3 = (p, q) => [p[0] + q[0], p[1] + q[1], p[2] + q[2]];
  const p0 = project(cam, c), pu = project(cam, add3(c, ax)), pv = project(cam, add3(c, ay));
  if (!p0 || !pu || !pv || a <= 0) return;
  g.save(); g.setTransform(pu[0] - p0[0], pu[1] - p0[1], pv[0] - p0[0], pv[1] - p0[1], p0[0], p0[1]);
  const gr = g.createRadialGradient(0, 0, 0, 0, 0, 1); gr.addColorStop(0, `rgba(${rgbS},${a})`); gr.addColorStop(.45, `rgba(${rgbS},${a * .5})`); gr.addColorStop(1, `rgba(${rgbS},0)`);
  g.fillStyle = gr; g.fillRect(-1, -1, 2, 2); g.restore();
}

// ================================================================ Leon from behind (CAM 11), as tapes 12-15
const SHIRT = [140, 156, 182], TROUS = [34, 38, 52], CAP = [28, 32, 50], SKIN = [182, 140, 112];
function leonBack(g, cam, x, z, k, o = {}) {
  const feet = project(cam, [x, 0, z]), head = project(cam, [x, 1.8, z]); if (!feet || !head) return null;
  const u = (feet[1] - head[1]) / 1.8, C = (c, m = 1) => `rgb(${c.map(v => Math.min(255, v * k * m) | 0).join(',')})`;
  g.save(); g.translate(feet[0], feet[1]); g.scale(u, u);
  ell(g, 0, 0, .3, .06, 'rgba(0,0,0,.3)');
  poly(g, [[-.19, -.94], [-.02, -.94], [-.04, -.02], [-.17, -.02]], C(TROUS)); poly(g, [[.02, -.94], [.19, -.94], [.17, -.02], [.04, -.02]], C(TROUS, .9));
  poly(g, [[-.22, -.97], [.22, -.97], [.22, -.9], [-.22, -.9]], 'rgb(18,18,20)');
  poly(g, [[-.25, -1.47], [.25, -1.47], [.27, -1.3], [.23, -.96], [-.23, -.96], [-.27, -1.3]], C(SHIRT));
  poly(g, [[-.25, -1.47], [-.02, -1.47], [-.02, -.96], [-.23, -.96], [-.27, -1.3]], C(SHIRT, .9));
  g.lineCap = 'round'; g.strokeStyle = C(SHIRT, .88); g.lineWidth = .1;
  g.beginPath(); g.moveTo(-.21, -1.42); g.lineTo(-.34, -1.0); g.stroke(); ell(g, -.34, -.96, .04, .04, C(SKIN, .8));
  if (o.camUp) { g.beginPath(); g.moveTo(.21, -1.42); g.lineTo(.2, -1.6); g.stroke(); g.fillStyle = 'rgb(20,20,24)'; g.fillRect(.05, -1.7, .2, .13); }
  else { g.beginPath(); g.moveTo(.21, -1.42); g.lineTo(.3, -1.05); g.stroke(); g.fillStyle = 'rgb(20,20,24)'; g.fillRect(.2, -1.08, .2, .13); }
  poly(g, [[-.05, -1.58], [.05, -1.58], [.058, -1.47], [-.058, -1.47]], C(SKIN, .7));
  ell(g, -.1, -1.655, .02, .034, C(SKIN, .85)); ell(g, .1, -1.655, .02, .034, C(SKIN, .85));
  ell(g, 0, -1.665, .1, .1, C([24, 20, 18]));
  g.beginPath(); g.moveTo(-.118, -1.69); g.bezierCurveTo(-.122, -1.86, .122, -1.86, .118, -1.69); g.closePath(); g.fillStyle = C(CAP); g.fill();
  g.restore();
  if (u > 60) { g.save(); g.font = `${Math.round(.068 * u)}px "Special Elite"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = C([30, 34, 52]); g.fillText('SECURITY', feet[0], feet[1] - 1.33 * u); g.restore(); }
  return { feet, u };
}

// ================================================================ THE STORE WALL (world px: a flat plate, 2600 x 1800)
const BGW = 2600, BGH = 1800, SHOPBG = mk(BGW, BGH);
const MX0 = 940, MX1 = 1660, MY0 = 320, MY1 = 1680, MCX = 1300;     // the big mirror's glass
const EYE = 606, SR = 358, FEET = EYE + 1.6 * SR;                    // the reflection: eye level, px per metre, its feet
const KN = [1170, 713], REST = [1193, 839], OFFR = [760, 1980];     // where the knuckles meet the glass; its hand hanging; his, off frame
// the side mirrors: [kind, cx, cy, half-width, half-height, where his reflection stands in it, scale]
const SIDE = [['rect', 700, 800, 130, 360, 770, .5], ['rect', 1900, 800, 130, 360, 1835, .5], ['oval', 330, 790, 150, 230, 395, .42], ['oval', 2270, 790, 150, 230, 2200, .42]];
const stockNo = t => inR(t, [TL.EGG.t, TL.EGG.t + TL.EGG.dur]) ? 'STOCK No. 16' : 'STOCK No. 1';
function framePath(g, s, pad = 0) {
  const [kind, cx, cy, hw, hh] = s; g.beginPath();
  if (kind === 'oval') g.ellipse(cx, cy, hw + pad, hh + pad, 0, 0, TAU); else g.rect(cx - hw - pad, cy - hh - pad, 2 * (hw + pad), 2 * (hh + pad));
}
function buildWall() {
  const g = SHOPBG.getContext('2d');
  g.fillStyle = '#2c3034'; g.fillRect(0, 0, BGW, BGH);
  for (let x = 0; x < BGW; x += 60) { g.fillStyle = x / 60 % 2 ? '#30343a' : '#2a2e33'; g.fillRect(x, 0, 58, BGH); g.fillStyle = '#1c1f22'; g.fillRect(x + 58, 0, 2, BGH); }   // slat wall
  // the sign
  g.fillStyle = '#161616'; g.fillRect(780, 80, 1040, 170); g.strokeStyle = '#a8a8b0'; g.lineWidth = 6; g.strokeRect(792, 92, 1016, 146);
  g.fillStyle = '#e8e8ee'; g.font = '104px "Special Elite"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('THE MIRROR STORE', 1300, 168);
  // the floor and the skirting
  g.fillStyle = '#1e1c1c'; g.fillRect(0, 1720, BGW, 80); g.fillStyle = '#3a3a40'; g.fillRect(0, 1700, BGW, 22);
  // the side mirrors' frames
  for (const s of SIDE) { framePath(g, s, 26); g.fillStyle = s[0] === 'oval' ? '#8a7440' : '#d8d8dc'; g.fill(); framePath(g, s, 10); g.fillStyle = 'rgba(0,0,0,.35)'; g.fill(); }
  // hooks and their wires
  g.strokeStyle = 'rgba(200,200,210,.5)'; g.lineWidth = 3;
  for (const s of SIDE) { g.beginPath(); g.moveTo(s[1] - 60, s[2] - s[4] - 26); g.lineTo(s[1], s[2] - s[4] - 80); g.lineTo(s[1] + 60, s[2] - s[4] - 26); g.stroke(); ell(g, s[1], s[2] - s[4] - 82, 8, 8, '#9a9aa4'); }
  // the big mirror's frame (dark wood, a thin gold lip)
  g.fillStyle = '#3a2618'; g.fillRect(MX0 - 44, MY0 - 44, MX1 - MX0 + 88, MY1 - MY0 + 88);
  g.strokeStyle = '#a88c4c'; g.lineWidth = 6; g.strokeRect(MX0 - 8, MY0 - 8, MX1 - MX0 + 16, MY1 - MY0 + 16);
  g.fillStyle = 'rgba(255,255,255,.06)'; g.fillRect(MX0 - 44, MY0 - 44, MX1 - MX0 + 88, 14);
}
// the price tag taped on the glass (the title's "Mirror Store" and "16" are on it, in the first frame)
function drawTag(g) {
  g.save(); g.translate(1340, 935); g.rotate(-.045);
  g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(-96, -66, 200, 140);
  g.fillStyle = '#f2efe4'; g.fillRect(-100, -70, 200, 140); g.fillStyle = '#b02a24'; g.fillRect(-100, -70, 200, 34);
  g.fillStyle = 'rgba(230,230,210,.55)'; g.fillRect(-30, -82, 60, 22);                                           // tape
  g.fillStyle = '#ffffff'; g.font = '21px "Special Elite"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('THE MIRROR STORE', 0, -52);
  g.fillStyle = '#1a1a1e'; g.font = '24px "Special Elite"'; g.fillText('FULL LENGTH', 0, -12); g.font = '52px "Special Elite"'; g.fillText('$16', 0, 34);
  g.restore();
}
function drawStock(g, t) {
  g.save(); g.translate(1018, 1636); g.rotate(.03);
  g.fillStyle = '#eeeef2'; g.fillRect(-70, -20, 140, 40); g.fillStyle = '#2a4c8c'; g.fillRect(-70, -20, 10, 40);
  g.fillStyle = '#1a1a1e'; g.font = '22px "Special Elite"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(stockNo(t), 5, 1);
  g.restore();
}

// ================================================================ his hand and its hand
// his left arm: k 0 hanging .. 1 knuckles on the glass; target point on the glass; open palm for the wave
const ARMK = [[-.45, 0], [0, .9], [.1, 1], [.2, .86], [.3, 1], [.45, .84], [1.0, .84], [1.8, 0], [TL.WAVE[0], 0], [TL.WAVE[0] + .35, .72], [TL.WAVE[1] - .3, .72], [TL.WAVE[1] + .3, 0]];
function armAt(t) {
  let k = 0;
  if (t <= ARMK[0][0]) k = 0; else if (t >= ARMK[ARMK.length - 1][0]) k = 0;
  else for (let i = 0; i < ARMK.length - 1; i++) { const a = ARMK[i], b = ARMK[i + 1]; if (t >= a[0] && t < b[0]) { const u = (t - a[0]) / (b[0] - a[0]); k = lerp(a[1], b[1], b[1] === 1 || a[1] === 1 ? u : ease(u)); break; } }
  const palm = t > TL.WAVE[0] - .1 && t < TL.WAVE[1] + .4;
  const sway = palm ? Math.sin((t - TL.WAVE[0]) * TAU * 1.6) * ease(kOf(t, [TL.WAVE[0] + .2, TL.WAVE[0] + .5])) : 0;
  return { k, palm, sway, tx: KN[0] + (palm ? 120 * sway - 20 : 0), ty: palm ? 650 : KN[1] };
}
function fist(g, x, y, r, a, k, palm, flip) {
  const sk = rgb(SKIN, k), dk = rgb(SKIN, k * .7);
  g.save(); g.translate(x, y); if (flip) g.scale(-1, 1); g.rotate(a);
  if (palm) {
    ell(g, 0, .15 * r, .75 * r, .85 * r, sk);
    g.lineCap = 'round'; g.strokeStyle = sk;
    for (const [ang, L] of [[-.5, 1.25], [-.17, 1.45], [.15, 1.4], [.45, 1.15]]) { g.lineWidth = .32 * r; g.beginPath(); g.moveTo(Math.sin(ang) * .5 * r, -.3 * r); g.lineTo(Math.sin(ang) * 1.1 * r, -.3 * r - L * r); g.stroke(); }
    g.lineWidth = .34 * r; g.beginPath(); g.moveTo(-.55 * r, .25 * r); g.lineTo(-1.15 * r, -.25 * r); g.stroke();
  } else {
    ell(g, 0, 0, r, .82 * r, sk);
    for (let i = 0; i < 4; i++) ell(g, (-.62 + i * .41) * r, -.55 * r, .23 * r, .2 * r, dk);
    for (let i = 0; i < 4; i++) ell(g, (-.62 + i * .41) * r, -.6 * r, .19 * r, .15 * r, sk);
    g.strokeStyle = dk; g.lineWidth = .06 * r; g.beginPath(); for (let i = 0; i < 3; i++) { g.moveTo((-.42 + i * .41) * r, -.5 * r); g.lineTo((-.42 + i * .41) * r, .1 * r); } g.stroke();
  }
  g.restore();
}
function sleeve(g, x0, y0, w0, x1, y1, w1, k) {
  const a = Math.atan2(y1 - y0, x1 - x0), nx = -Math.sin(a), ny = Math.cos(a);
  poly(g, [[x0 + nx * w0, y0 + ny * w0], [x1 + nx * w1, y1 + ny * w1], [x1 - nx * w1, y1 - ny * w1], [x0 - nx * w0, y0 - ny * w0]], rgb(SHIRT, k));
  poly(g, [[x0 + nx * w0 * .3, y0 + ny * w0 * .3], [x1 + nx * w1 * .3, y1 + ny * w1 * .3], [x1 - nx * w1, y1 - ny * w1], [x0 - nx * w0, y0 - ny * w0]], rgb(SHIRT, k * .82));
}
// his own arm, from below the frame to his knuckles (near the lens: big, bright in his camcorder's lamp)
function realArm(g, t) {
  const A = armAt(t); if (A.k <= .02) return;
  const kk = Math.pow(A.k, .75), x = lerp(OFFR[0], A.tx, kk), y = lerp(OFFR[1], A.ty, kk), r = lerp(150, 34, A.k) * (A.palm ? 1.25 : 1);
  const lit = .95 + .2 * A.k;
  sleeve(g, x - .3 * r, y + .9 * r, .75 * r, x - 300 - 2 * r, y + 900, 2.2 * r, lit * .9);
  poly(g, [[x - .9 * r, y + .4 * r], [x + .7 * r, y + .5 * r], [x + .3 * r, y + 1.3 * r], [x - 1.1 * r, y + 1.2 * r]], rgb(SKIN, lit * .85));
  fist(g, x, y, r, -.25, lit, A.palm, false);
}

// ================================================================ the reflection: him, facing us, his camcorder at his face
// o: arm (armAt of half a second ago), cam 0 at the face .. 1 lowered to the chest, tilt (rad), k light, step (scale)
function reflLeon(g, X, Y, u, o, t) {
  const k = o.k ?? .8, C = (c, m = 1) => rgb(c, k * m);
  g.save(); g.translate(X, Y); g.scale(u, u);
  // legs, belt, shirt (the SECURITY patch reads backwards)
  poly(g, [[-.19, -.94], [-.02, -.94], [-.04, -.02], [-.17, -.02]], C(TROUS)); poly(g, [[.02, -.94], [.19, -.94], [.17, -.02], [.04, -.02]], C(TROUS, .9));
  ell(g, -.11, 0, .09, .035, 'rgb(14,14,16)'); ell(g, .11, 0, .09, .035, 'rgb(14,14,16)');
  poly(g, [[-.22, -.97], [.22, -.97], [.22, -.9], [-.22, -.9]], 'rgb(18,18,20)'); g.fillStyle = C([150, 140, 100]); g.fillRect(-.03, -.965, .06, .05);
  poly(g, [[-.25, -1.47], [.25, -1.47], [.27, -1.3], [.23, -.96], [-.23, -.96], [-.27, -1.3]], C(SHIRT));
  g.strokeStyle = C(SHIRT, .7); g.lineWidth = .008; g.beginPath(); g.moveTo(0, -1.45); g.lineTo(0, -.97); g.stroke();
  g.fillStyle = C([200, 200, 205]); for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(0, -1.4 + i * .1, .008, 0, TAU); g.fill(); }
  g.fillStyle = C([40, 46, 70]); g.fillRect(.06, -1.36, .14, .07);
  g.save(); g.translate(.13, -1.325); g.scale(-1, 1); g.fillStyle = C([210, 210, 200]); g.font = '.04px "Special Elite"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SECURITY', 0, 0); g.restore();
  // the neck and the head (cap on). Under the camera there is no face: black, and the tape smears there
  poly(g, [[-.05, -1.58], [.05, -1.58], [.058, -1.47], [-.058, -1.47]], C(SKIN, .55));
  g.save(); g.translate(0, -1.58); g.rotate(o.tilt || 0); g.translate(0, 1.58);
  ell(g, 0, -1.665, .1, .12, 'rgb(7,7,9)');
  ell(g, -.1, -1.655, .018, .032, 'rgb(12,11,12)'); ell(g, .1, -1.655, .018, .032, 'rgb(12,11,12)');
  if (o.cam > .05) { const R = TK.rng(Math.floor(t * 30) * 7 + 3); for (let i = 0; i < 3; i++) { g.fillStyle = `rgba(${R() < .5 ? '200,200,205' : '0,0,0'},${(.3 + R() * .4) * clamp(o.cam * 2)})`; g.fillRect(-.14 + R() * .05, -1.75 + R() * .17, .22 + R() * .1, .006 + R() * .008); } }
  g.beginPath(); g.moveTo(-.118, -1.71); g.bezierCurveTo(-.122, -1.88, .122, -1.88, .118, -1.71); g.closePath(); g.fillStyle = C(CAP); g.fill();
  poly(g, [[-.13, -1.72], [.13, -1.72], [.15, -1.69], [-.15, -1.69]], C(CAP, .8));
  g.restore();
  // the camera arm (image right) and the camcorder: at the face, or lowered
  const cy = lerp(-1.63, -1.18, o.cam || 0), cx = lerp(0, .1, o.cam || 0);
  g.lineCap = 'round'; g.strokeStyle = C(SHIRT, .85); g.lineWidth = .1;
  g.beginPath(); g.moveTo(.22, -1.42); g.quadraticCurveTo(.3, lerp(-1.3, -1.12, o.cam || 0), cx + .12, cy + .04); g.stroke();
  g.fillStyle = 'rgb(22,22,26)'; g.fillRect(cx - .13, cy - .085, .26, .17);
  g.fillStyle = 'rgb(46,46,52)'; g.fillRect(cx - .13, cy - .085, .26, .03);
  ell(g, cx - .02, cy + .01, .06, .06, 'rgb(10,10,12)'); ell(g, cx - .02, cy + .01, .038, .038, 'rgb(34,40,56)'); ell(g, cx - .035, cy - .005, .012, .012, 'rgba(230,236,255,.8)');
  ell(g, cx + .09, cy - .05, .012, .012, Math.floor(t * 1.6) % 2 === 0 ? 'rgb(255,60,50)' : 'rgb(80,20,20)');
  g.restore();
  // the knocking arm (image left): from its shoulder toward the glass, foreshortened, the fist growing as it nears the glass
  const A = o.arm, sh = [X - .22 * u, Y - 1.42 * u];
  if (!A || A.k < .06) { g.save(); g.translate(X, Y); g.scale(u, u); g.lineCap = 'round'; g.strokeStyle = C(SHIRT, .88); g.lineWidth = .1; g.beginPath(); g.moveTo(-.21, -1.42); g.lineTo(-.33, -1.0); g.stroke(); ell(g, -.33, -.96, .045, .045, C(SKIN, .7)); g.restore(); return lens(X, Y, u, o); }
  const hx = lerp(X - .33 * u, A.tx, A.k), hy = lerp(Y - .96 * u, A.ty, A.k), r = lerp(.045 * u, 34, A.k) * (A.palm ? 1.25 : 1);
  sleeve(g, sh[0], sh[1], .05 * u, hx, hy + .5 * r, .8 * r, k * .95);
  fist(g, hx, hy, r, .25, k * 1.05, A.palm, true);
  return lens(X, Y, u, o);
}
function lens(X, Y, u, o) { const cy = lerp(-1.63, -1.18, o.cam || 0), cx = lerp(0, .1, o.cam || 0); return [X + (cx - .02) * u, Y + (cy + .01) * u]; }

// what the reflections are doing at time t
function reflState(t, side) {
  const s = { arm: armAt(t - TL.LAG), cam: 0, tilt: 0, step: 1 };
  if (t >= TL.LOWER[0] && !side) { s.cam = ease(kOf(t, TL.LOWER)); s.tilt = .1 * ease(kOf(t, [TL.LOWER[1], TL.QUIET[0]])); }
  if (t >= TL.STING) { s.cam = 1; s.tilt = side ? -.62 : -.55; s.step = 1.22; }
  return s;
}
// the mirror's world: the dark store behind him, the shutter lit from the corridor, his reflection
function reflRoom(g, x0, y0, x1, y1, cx, eye, s) {
  g.fillStyle = '#121418'; g.fillRect(x0, y0, x1 - x0, y1 - y0);
  const fy = eye + 1.6 * 120 * s;
  const fl = g.createLinearGradient(0, fy, 0, y1); fl.addColorStop(0, '#24221f'); fl.addColorStop(1, '#151413'); g.fillStyle = fl; g.fillRect(x0, fy, x1 - x0, y1 - fy);
  const sx = cx - 120 * s;                                     // the store's front, 9 m away in the glass: the shutter, lit through its slats
  const sw = 2 * 120 * s, shh = 2.6 * 120 * s, st = fy - shh;
  g.fillStyle = '#2a2e36'; g.fillRect(sx - sw, st, 2 * sw, shh);
  for (let y = st + 6 * s; y < fy - 4; y += 13 * s) { g.fillStyle = `rgba(190,205,230,${(.35 + .2 * Math.sin(y)).toFixed(3)})`; g.fillRect(sx - sw + 4, y, 2 * sw - 8, 3 * s); }
  glow(g, sx, fy - shh * .4, sw * 1.4, .18, '170,190,230');
  g.fillStyle = 'rgba(160,170,190,.18)'; for (const dx of [-1.9, 1.9]) g.fillRect(sx + dx * sw - 30 * s, eye - 140 * s, 60 * s, 200 * s);      // two more mirrors, far
}

// ================================================================ the camcorder: a flat plate, a zoom and a hand
const K1 = [[0, 1300, 800, 1.0], [3.6, 1300, 790, 1.0], [6.6, 1300, 880, .58], [TL.TILT[0], 1300, 870, .7], [TL.TILT[1], 1030, 1590, 2.1], [TL.BACK[0], 1030, 1590, 2.1], [TL.BACK[1], 1300, 830, 1.08], [SH.cam1[2], 1300, 830, 1.1]];
const K2 = [[SH.cam2[1], 1300, 860, .66], [TL.LOWER[0], 1300, 850, .72], [TL.QUIET[0], 1300, 840, .76], [TL.RECOIL[0], 1300, 840, .76]];
function keyAt(K, t) {
  let i = 0; while (i < K.length - 2 && t >= K[i + 1][0]) i++;
  const a = K[i], b = K[i + 1], k = ease(kOf(t, [a[0], b[0]]));
  return { cx: lerp(a[1], b[1], k), cy: lerp(a[2], b[2], k), z: lerp(a[3], b[3], k), fast: b[0] - a[0] < 1.3 && t > a[0] && t < b[0] ? Math.sin(PI * kOf(t, [a[0], b[0]])) : 0 };
}
function nerveAt(t) {
  if (t < SH.cam1[2]) return t < 3.6 ? .2 : .3;
  if (t < TL.LOWER[0]) return .12;
  if (t < TL.QUIET[0]) return .2 + .35 * kOf(t, [TL.LOWER[0], TL.QUIET[0]]);
  if (t < TL.STING) return .04;
  return lerp(1.3, .5, kOf(t, [TL.STING, TL.STING + 2]));
}
function poseCam(t, shot) {
  let P = keyAt(shot === 'cam1' ? K1 : K2, shot === 'cam1' ? t : Math.min(t, TL.RECOIL[0]));
  if (shot === 'cam2' && t >= TL.RECOIL[0]) { const r = ease(kOf(t, TL.RECOIL)); P = { cx: lerp(P.cx, 1300, r), cy: lerp(P.cy, 900, r), z: lerp(P.z, .6, r), fast: Math.sin(PI * kOf(t, TL.RECOIL)) }; }
  const h = handheld(t, nerveAt(t));
  let dx = h.yaw * 900, dy = h.pitch * 900, roll = h.roll;
  if (t < .5) { dx += 6 * Math.sin(t * 40) * (t < .35 ? 1 : 0); }                               // the knocks shake his arm
  if (shot === 'cam2' && t >= TL.STING) { const u = t - TL.STING; dx += 70 * Math.sin(u * 31) * Math.exp(-u * 4); dy += 50 * Math.sin(u * 27) * Math.exp(-u * 5); roll += .06 * Math.sin(u * 23) * Math.exp(-u * 3); }
  if (shot === 'cam2' && t >= TL.RECOIL[0]) roll -= .16 * Math.sin(PI * kOf(t, TL.RECOIL));
  return { cx: P.cx - dx / P.z, cy: P.cy - dy / P.z, z: P.z, roll, fast: P.fast };
}
// the mirrors shake on their hooks at the sting
const shakeAt = (t, i) => t < TL.STING ? [0, 0, 0] : (u => { const e = Math.exp(-u * 3.2); return [9 * Math.sin(u * 47 + i * 2) * e, 4 * Math.sin(u * 39 + i) * e, .02 * Math.sin(u * 43 + i * 3) * e]; })(t - TL.STING);
function sideMirror(g, s, i, t) {
  const [kind, cx, cy, hw, hh, rx, sc] = s, [dx, dy, rot] = shakeAt(t, i + 1);
  g.save(); g.translate(cx + dx, cy + dy); g.rotate(rot); g.translate(-cx, -cy);
  framePath(g, s, 26); g.fillStyle = kind === 'oval' ? '#8a7440' : '#c8c8cc'; g.fill();
  framePath(g, s); g.save(); g.clip();
  reflRoom(g, cx - hw, cy - hh, cx + hw, cy + hh, cx + (cx < MCX ? 60 : -60), EYE + 30, sc * .9);
  const R = reflState(t, true), u = SR * sc * R.step, Y = cy + hh * .85 + (R.step - 1) * 80;
  const ls = reflLeon(g, rx + (R.step - 1) * (MCX - rx) * .1, Y, u, { arm: null, cam: R.cam, tilt: R.tilt, k: 1.0 }, t);
  glow(g, ls[0], ls[1], 30 * sc, .5, '255,240,220');
  g.fillStyle = 'rgba(120,140,170,.08)'; g.fillRect(cx - hw, cy - hh, 2 * hw, 2 * hh);
  g.strokeStyle = 'rgba(230,236,246,.12)'; g.lineWidth = 10; g.beginPath(); g.moveTo(cx - hw * .6, cy - hh); g.lineTo(cx - hw * .9, cy + hh); g.stroke();
  g.restore(); g.restore();
}
function bigMirror(g, t) {
  const [dx, dy, rot] = shakeAt(t, 0);
  g.save(); g.translate(MCX + dx * .5, 1000 + dy * .5); g.rotate(rot * .4); g.translate(-MCX, -1000);
  g.fillStyle = '#3a2618'; g.fillRect(MX0 - 44, MY0 - 44, MX1 - MX0 + 88, MY1 - MY0 + 88);
  g.strokeStyle = '#a88c4c'; g.lineWidth = 6; g.strokeRect(MX0 - 8, MY0 - 8, MX1 - MX0 + 16, MY1 - MY0 + 16);
  g.save(); g.beginPath(); g.rect(MX0, MY0, MX1 - MX0, MY1 - MY0); g.clip();
  reflRoom(g, MX0, MY0, MX1, MY1, MCX, EYE, 1);
  const R = reflState(t, false), u = SR * R.step, Y = FEET + (R.step - 1) * 260;
  const ls = reflLeon(g, MCX, Y, u, { arm: R.arm, cam: R.cam, tilt: R.tilt, k: .78 }, t);
  // the one-frame tear on the reflection when it starts to lower its camera (tape 16: the Dropout is close)
  if (inR(t, [TL.LOWER[0], TL.LOWER[0] + 1 / 30]) || inR(t, [TL.LAG + .1, TL.LAG + .1 + 1 / 30])) tearBand(g, MCX, Y - 1.65 * u, u, t);
  g.fillStyle = 'rgba(120,140,170,.07)'; g.fillRect(MX0, MY0, MX1 - MX0, MY1 - MY0);
  g.strokeStyle = 'rgba(230,236,246,.07)'; g.lineWidth = 60; g.beginPath(); g.moveTo(MX0 + 120, MY0); g.lineTo(MX0 - 60, MY1); g.stroke();
  g.strokeStyle = 'rgba(230,236,246,.05)'; g.lineWidth = 24; g.beginPath(); g.moveTo(MX1 - 90, MY0); g.lineTo(MX1 - 220, MY1); g.stroke();
  g.restore();
  drawTag(g); drawStock(g, t);
  g.restore();
  return ls;
}
// one frame of torn tape across the reflection's head: rows shifted sideways, a ragged white edge
function tearBand(g, x, y, u, t) {
  const snap = tearBand.c || (tearBand.c = mk(BGW, BGH)), R = TK.rng(Math.floor(t * 60) + 11);
  const sg = snap.getContext('2d'); sg.setTransform(1, 0, 0, 1, 0, 0); sg.clearRect(0, 0, BGW, BGH);
  const m = g.getTransform(); sg.setTransform(1, 0, 0, 1, 0, 0);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); sg.drawImage(g.canvas, 0, 0);
  const sy = m.d * y + m.f, hh = .5 * u * m.d;
  for (let yy = sy - hh; yy < sy + hh; yy += 4) { const d = (R() - .5) * 120 * m.a; g.drawImage(snap, 0, yy, W, 4, d, yy, W, 4); }
  g.fillStyle = 'rgba(245,245,245,.85)'; for (const e of [sy - hh, sy + hh]) { g.beginPath(); g.moveTo(0, e); for (let xx = 0; xx <= W; xx += 18) g.lineTo(xx, e + (R() - .5) * 10); g.lineTo(W, e + 3); g.lineTo(0, e + 3); g.closePath(); g.fill(); }
  g.restore();
}
function camcorder(shot, t, opening) {
  const P = poseCam(t, shot), z = P.z, S = (x, y) => [540 + (x - P.cx) * z, 405 + (y - P.cy) * z];
  RG.setTransform(1, 0, 0, 1, 0, 0); RG.globalCompositeOperation = 'source-over'; RG.fillStyle = '#000'; RG.fillRect(0, 0, W, H);
  RG.setTransform(z, 0, 0, z, 540 - P.cx * z, 405 - P.cy * z); RG.drawImage(SHOPBG, 0, 0);
  SIDE.forEach((s, i) => sideMirror(RG, s, i, t));
  const ls = bigMirror(RG, t);
  RG.setTransform(1, 0, 0, 1, 0, 0);
  // the light: the store's dim night lights, and his camcorder's lamp (where the camera looks)
  LG.setTransform(1, 0, 0, 1, 0, 0); LG.globalCompositeOperation = 'source-over'; LG.fillStyle = 'rgb(66,68,80)'; LG.fillRect(0, 0, W, H);
  glow(LG, 540, 420, 640 * Math.sqrt(z), .95, '255,236,206');
  RG.globalCompositeOperation = 'multiply'; RG.drawImage(LMAP, 0, 0); RG.globalCompositeOperation = 'source-over';
  // the lamp's glare in the glass: on its camcorder (it moves when its camera moves, not when his does)
  const [lx, ly] = S(ls[0], ls[1]);
  glow(RG, lx, ly, 46 * z, .85, '255,246,230'); glow(RG, lx, ly, 150 * z, .22, '255,236,206');
  // his own arm, over everything, near the lens
  RG.setTransform(z, 0, 0, z, 540 - P.cx * z, 405 - P.cy * z); realArm(RG, t); RG.setTransform(1, 0, 0, 1, 0, 0);
  // the frame
  let blur = .5 + 3.2 * P.fast;
  if (shot === 'cam2' && t >= TL.STING && t < TL.STING + .18) blur += 2.5;
  if (shot === 'cam2' && inR(t, TL.RECOIL)) blur += 6 * Math.sin(PI * kOf(t, TL.RECOIL));
  WK.setTransform(1, 0, 0, 1, 0, 0); WK.fillStyle = '#000'; WK.fillRect(0, 0, W, H);
  WK.translate(540, 405); WK.rotate(P.roll || 0); WK.scale(1.05, 1.05); WK.translate(-540, -405);
  WK.filter = `blur(${blur.toFixed(2)}px)`; WK.drawImage(RAW, 0, 0); WK.filter = 'none'; WK.setTransform(1, 0, 0, 1, 0, 0);
  let br = 1.12 + .03 * Math.sin(t * 1.7);
  if (shot === 'cam2' && t >= TL.STING && t < TL.STING + .12) br *= 1.35;                      // the auto-iris jumps at the hit
  TK.grade(WG, WORK, t, 'camcorder', { brightness: br });
  gainNoise(WG, t, shot === 'cam2' && t >= TL.STING ? .24 : .08);
  const gk = glitchAt(t); TK.vhs(WG, t, gk ? 2.2 : .9, 7);
  if (!opening) TK.osd(WG, 'camcorder', t, { time: shot === 'cam1' ? 'AM 1:50' : 'AM 1:52', date: 'DEC.11.1999', battery: 1 });
}
function gainNoise(g, t, a) { TK.statics(NZG, t * 1.37 + 3, 1); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a * .42; g.drawImage(NZ, 0, 0); g.restore(); }
function glitchAt(t) { for (let i = 0; i < TL.GLITCH.length; i++) { const [t0, d] = TL.GLITCH[i]; if (t >= t0 && t < t0 + d) return [(t - t0) / d, i]; } return null; }
function trackingRoll(g, t, k) {
  const off = Math.floor((1 - ease(k)) * H * .9), snap = trackingRoll.c || (trackingRoll.c = mk(W, H)), sg = snap.getContext('2d');
  sg.drawImage(g.canvas, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  g.drawImage(snap, 0, off); g.drawImage(snap, 0, off - H);
  g.fillStyle = 'rgba(0,0,0,.9)'; g.fillRect(0, off - 18, W, 36); TK.statics(g, t, .35 * (1 - k));
}

// ================================================================ CAM 11: the mirror store from its corner (black and white, 6 fps)
const ZM = 5.98, MIR = [-.5, .5, .1, 2.0], SMIR = [[-1.75, -1.25, .5, 1.9], [1.25, 1.75, .5, 1.9]];
const CAM11 = lookAt([2.5, 2.6, .5], [-.1, 1.0, 5.6], 62);
let ROOM = null, REFL = null, GL11 = [540, 405];
function roomQuads(S, z0, z1, flip) {
  const Z = z => flip ? 2 * ZM - z : z;
  S.quad([[-3, 0, Z(z0)], [3, 0, Z(z0)], [3, 0, Z(z1)], [-3, 0, Z(z1)]], [70, 66, 64], { floor: true });
  S.quad([[-3, 2.8, Z(z0)], [3, 2.8, Z(z0)], [3, 2.8, Z(z1)], [-3, 2.8, Z(z1)]], [60, 60, 62]);
  for (const zc of [1.2, 2.9, 4.6]) S.quad([[-.9, 2.79, Z(zc)], [.9, 2.79, Z(zc)], [.9, 2.79, Z(zc + .5)], [-.9, 2.79, Z(zc + .5)]], [230, 236, 240], { emit: .5, light: true });   // night lights
  S.quad([[-3, 0, Z(z0)], [-3, 0, Z(z1)], [-3, 2.8, Z(z1)], [-3, 2.8, Z(z0)]], [92, 96, 100]);
  S.quad([[3, 0, Z(z0)], [3, 0, Z(z1)], [3, 2.8, Z(z1)], [3, 2.8, Z(z0)]], [92, 96, 100]);
  for (const sx of [-3, 3]) for (let i = 0; i < 3; i++) { const za = 1 + i * 1.5, s = Math.sign(sx) * -.01; S.quad([[sx + s, .4, Z(za)], [sx + s, .4, Z(za + .9)], [sx + s, 2.0, Z(za + .9)], [sx + s, 2.0, Z(za)]], [150, 156, 166]); }
  // the store's front: the shutter, lit from the corridor
  S.quad([[-3, 0, Z(z0)], [3, 0, Z(z0)], [3, 2.8, Z(z0)], [-3, 2.8, Z(z0)]], [80, 80, 84]);
  S.quad([[-2, 0, Z(z0) + (flip ? -.01 : .01)], [2, 0, Z(z0) + (flip ? -.01 : .01)], [2, 2.5, Z(z0) + (flip ? -.01 : .01)], [-2, 2.5, Z(z0) + (flip ? -.01 : .01)]], [190, 196, 210], { emit: .55 });
}
function buildRoom() {
  const S = new TK.Scene(); roomQuads(S, 0, ZM, false);
  S.quad([[-3, 0, ZM], [3, 0, ZM], [3, 2.8, ZM], [-3, 2.8, ZM]], [84, 86, 90]);                      // the back wall
  S.box(MIR[0] - .07, MIR[2] - .07, ZM - .05, MIR[1] + .07, MIR[3] + .07, ZM, [70, 50, 36]);
  for (const m of SMIR) S.box(m[0] - .05, m[2] - .05, ZM - .03, m[1] + .05, m[3] + .05, ZM, [170, 170, 176]);
  S.quad([[-1.2, 2.25, ZM - .01], [1.2, 2.25, ZM - .01], [1.2, 2.6, ZM - .01], [-1.2, 2.6, ZM - .01]], [26, 26, 26], { text: 'THE MIRROR STORE', textCol: [220, 220, 226] });
  ROOM = S;
  const Rf = new TK.Scene(); roomQuads(Rf, 0, ZM, true); REFL = Rf;
}
function mirrorPolys(cam) {
  const out = [];
  for (const [x0, x1, y0, y1] of [MIR, ...SMIR]) {
    const p = [[x0, y0, ZM - .051], [x1, y0, ZM - .051], [x1, y1, ZM - .051], [x0, y1, ZM - .051]].map(q => project(cam, q));
    if (p.every(Boolean)) out.push(p);
  }
  return out;
}
// placed so that, from CAM 11, his reflection would be in the big mirror (it is not)
const LEON11 = shot => shot === 'cctv1' ? { x: -.3, z: 4.3, up: true } : { x: -.6, z: 3.6, up: false };
function cctv11(g, tq, shot, t) {
  const L = LEON11(shot);
  const cam = TK.render(g, ROOM, CAM11, { ambient: .62, fog: .02, bg: [6, 6, 8], grid: false });
  TK.render(RFG, REFL, CAM11, { ambient: .5, fog: .03, bg: [6, 6, 8], grid: false });
  // the mirrors show the room. Not him
  g.save(); g.beginPath(); for (const p of mirrorPolys(cam)) { p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); } g.clip();
  g.filter = 'brightness(1.15)'; g.drawImage(RF, 0, 0); g.filter = 'none';
  g.fillStyle = 'rgba(170,180,200,.06)'; g.fillRect(0, 0, W, H);
  if (shot === 'cctv2' && inR(tq + 1e-6, TL.DROP)) dropoutIn(g, cam, L, tq);
  g.restore();
  // the camcorder lamp's spot on the mirror wall
  g.save(); g.globalCompositeOperation = 'lighter';
  pool(g, cam, [L.x - .05, 1.4, ZM - .06], [.6, 0, 0], [0, .5, 0], L.up ? .22 : .12);
  pool(g, cam, [L.x, .01, L.z + .4], [.7, 0, 0], [0, 0, .8], .25);
  g.restore();
  leonBack(g, cam, L.x, L.z, 1.05, { camUp: L.up });
  return cam;
}
// E, The Dropout: a person-shaped tear in the tape where his reflection should be, its torn edge drawn (ragged, curled)
const HUMAN = [[-.05, -1.55], [.05, -1.55], [.21, -1.47], [.26, -1.38], [.28, -.88], [.22, -.86], [.2, -1.2], [.17, -.9], [.15, -.05], [.03, -.05], [0, -.82], [-.03, -.05], [-.15, -.05], [-.17, -.9], [-.2, -1.2], [-.22, -.86], [-.28, -.88], [-.26, -1.38], [-.21, -1.47]];
function dropoutIn(g, cam, L, tq) {
  const x = L.x, z = 2 * ZM - L.z, seed = 16 + Math.floor(tq * 6);
  const hit = TK.ghost(g, cam, 'dropout', x, z, { seed, alpha: 1 });
  if (!hit) return;
  const [fx, fy] = hit.feet, u = hit.u, R = TK.rng(seed * 31);
  const pts = [];
  const ring = HUMAN.concat([[-.21, -1.47]]);
  for (let i = 0; i < ring.length - 1; i++) { const a = ring[i], b = ring[i + 1]; for (let k = 0; k < 4; k++) { const v = k / 4; pts.push([fx + (a[0] + (b[0] - a[0]) * v) * u + (R() - .5) * .035 * u, fy + (a[1] + (b[1] - a[1]) * v) * u + (R() - .5) * .035 * u]); } }
  const hd = []; for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; hd.push([fx + Math.cos(a) * (.1 + (R() - .5) * .04) * u, fy - 1.66 * u + Math.sin(a) * (.125 + (R() - .5) * .04) * u]); }
  g.save(); g.lineJoin = 'miter';
  for (const P of [pts, hd]) {
    g.beginPath(); P.forEach(([px, py], i) => i ? g.lineTo(px + 2, py + 2) : g.moveTo(px + 2, py + 2)); g.closePath(); g.strokeStyle = 'rgba(0,0,0,.85)'; g.lineWidth = Math.max(2, .018 * u); g.stroke();
    g.beginPath(); P.forEach(([px, py], i) => i ? g.lineTo(px, py) : g.moveTo(px, py)); g.closePath(); g.strokeStyle = 'rgba(250,250,250,.95)'; g.lineWidth = Math.max(1.5, .011 * u); g.stroke();
  }
  // a curled flap at the shoulder: the tape peeled back
  const sx = fx + .24 * u, sy = fy - 1.36 * u;
  poly(g, [[sx, sy], [sx + .16 * u, sy - .1 * u], [sx + .1 * u, sy + .14 * u]], 'rgba(205,205,210,.9)');
  poly(g, [[sx, sy], [sx + .1 * u, sy + .14 * u], [sx + .03 * u, sy + .2 * u]], 'rgba(20,20,22,.9)');
  g.restore();
}
function stampAt(shot, tq) {
  const base = shot === 'cctv1' ? TL.STAMP1 : TL.STAMP2;
  const s = base[0] * 3600 + base[1] * 60 + base[2] + Math.floor(tq - SH[shot][1]);
  return `${TL.DATE}  ${p2(Math.floor(s / 3600) % 24)}:${p2(Math.floor(s / 60) % 60)}:${p2(s % 60)}`;
}
function cctvZoom(shot, t) {
  if (shot === 'cctv1') return { z: 1, f: GL11, k: 0 };
  const k = ease(kOf(t, TL.PUSH2)); return { z: lerp(1, 2.0, k), f: [lerp(W / 2, GL11[0], k), lerp(H / 2, GL11[1], k)], k: .8 * k };
}
function zoomInto(dst, src, z, f, k) {
  let tx = lerp(f[0], W / 2, k), ty = lerp(f[1], H / 2, k);
  tx = clamp(tx, W - (W - f[0]) * z, f[0] * z); ty = clamp(ty, H - (H - f[1]) * z, f[1] * z);
  dst.setTransform(1, 0, 0, 1, 0, 0); dst.fillStyle = '#000'; dst.fillRect(0, 0, W, H);
  dst.setTransform(z, 0, 0, z, tx - f[0] * z, ty - f[1] * z); dst.drawImage(src, 0, 0); dst.setTransform(1, 0, 0, 1, 0, 0);
}
function readout(g, z) {
  g.save(); g.font = '38px "VT323"'; g.textAlign = 'center'; g.textBaseline = 'top'; g.fillStyle = 'rgba(235,240,235,.88)';
  g.shadowColor = 'rgba(0,0,0,.8)'; g.shadowOffsetX = 2; g.shadowOffsetY = 2; g.fillText(`PLAYBACK  x${z.toFixed(1)}`, W / 2, 32); g.restore();
}
function shotCctv(shot, t) {
  const tq = qf(t);
  cctv11(RG, tq, shot, t);
  const Z = cctvZoom(shot, t);
  zoomInto(WK, RAW, Z.z, Z.f, Z.k);
  TK.grade(WG, WORK, tq, 'cctv', { brightness: 1.45 });
  const gk = glitchAt(t), drop = shot === 'cctv2' && inR(tq + 1e-6, TL.DROP);
  TK.vhs(WG, tq, gk || drop ? 2.5 : 1, 5);
  if (gk) TK.statics(WG, t, .45 * Math.sin(gk[0] * PI));
  const t0 = SH[shot][1]; if (t < t0 + .3) trackingRoll(WG, t, kOf(t, [t0, t0 + .3]));
  TK.osd(WG, 'cctv', t, { cam: 'CAM 11', place: 'MIRROR STORE', stamp: stampAt(shot, tq) });
  if (Z.z > 1.01) readout(WG, Z.z);
}

// ================================================================ the full-screen opening (as tapes 12-15), and the page
const OSC = 1920 / H, OSW = W / OSC, OPEN_CX = 540;
function frameOpts(t) {
  const ak = kOf(t, [TL.ASK_T, TL.ASK_T + .7]), n = Math.ceil(ak * TL.ASK.length);
  return { label: TL.LABEL, sub: TL.SUB, rule: TL.RULE, ruleAlpha: clamp((t - .8) / .6), ask: t >= TL.ASK_T ? TL.ASK.slice(0, n) : null, askFull: TL.ASK };
}
function osdCamBox(g, t, X, Y, Wb, Hb, s, time, date) {
  g.save(); g.font = `${Math.round(46 * s)}px "VT323"`; g.textBaseline = 'top'; g.shadowColor = 'rgba(0,0,0,.8)'; g.shadowOffsetX = 2 * s; g.shadowOffsetY = 2 * s;
  if (Math.floor(t * 1.6) % 2 === 0) { g.fillStyle = 'rgba(255,60,60,.95)'; g.beginPath(); g.arc(X + 52 * s, Y + 52 * s, 13 * s, 0, TAU); g.fill(); }
  g.fillStyle = 'rgba(235,240,235,.92)'; g.textAlign = 'left'; g.fillText('REC', X + 76 * s, Y + 30 * s);
  g.strokeStyle = 'rgba(235,240,235,.92)'; g.lineWidth = 3 * s; g.strokeRect(X + Wb - 120 * s, Y + 36 * s, 70 * s, 30 * s); g.fillRect(X + Wb - 50 * s, Y + 44 * s, 6 * s, 14 * s); g.fillRect(X + Wb - 114 * s, Y + 42 * s, 16 * s, 18 * s);
  g.textAlign = 'right'; g.fillText(time, X + Wb - 36 * s, Y + Hb - 128 * s); g.fillText(date, X + Wb - 36 * s, Y + Hb - 82 * s);
  g.restore();
}
function capAt(g, text, a, cy, s) {
  if (!text || a <= 0) return;
  g.save(); g.globalAlpha = a; g.font = `${Math.round(44 * s)}px "VT323"`; g.textAlign = 'center'; g.textBaseline = 'middle';
  text.split('\n').forEach((ln, i) => { const w = g.measureText(ln).width + 28 * s, y = cy + i * 50 * s; g.fillStyle = 'rgba(0,0,0,.82)'; g.fillRect(540 - w / 2, y - 25 * s, w, 48 * s); g.fillStyle = '#f2f2f2'; g.fillText(ln, 540, y); });
  g.restore();
}
function openingFrame(t) {
  const O = TL.OPEN, k = ease(kOf(t, [O.full, O.end]));
  if (t >= O.full) TK.frame(OUT, WIN, frameOpts(t));
  else { OUT.setTransform(1, 0, 0, 1, 0, 0); OUT.fillStyle = '#000'; OUT.fillRect(0, 0, 1080, 1920); }
  const sc = lerp(OSC, 1, k), x0 = lerp(-(OPEN_CX - OSW / 2) * OSC, 0, k), y0 = lerp(0, TK.WIN_Y, k);
  OUT.save(); OUT.imageSmoothingQuality = 'high'; OUT.drawImage(WIN, x0, y0, W * sc, H * sc);
  if (t >= O.full) {
    const a = Math.sin(PI * k), by = y0 + (H * sc) * (.15 + .8 * k);
    OUT.beginPath(); OUT.rect(x0, y0, W * sc, H * sc); OUT.clip();
    TK.statics(NZG, t * 1.37 + 7, 1); OUT.globalAlpha = .55 * a; OUT.drawImage(NZ, 0, 0, W, 40, 0, by - 26 * sc, 1080, 52 * sc);
    OUT.globalAlpha = .7 * a; OUT.fillStyle = 'rgb(235,235,230)'; OUT.fillRect(0, by + 28 * sc, 1080, 3);
  }
  OUT.restore();
  osdCamBox(OUT, t, 0, lerp(150, TK.WIN_Y, k), 1080, lerp(1560, H, k), lerp(1.4, 1, k), 'AM 1:50', 'DEC.11.1999');
  for (const v of TL.VO) if (t >= v.s0 && t <= v.s1) capAt(OUT, v.sub, clamp((t - v.s0) / .06) * clamp((v.s1 - t) / .06), lerp(300, TK.WIN_Y + 117, k), lerp(1.3, 1, k));
}
function render(t) {
  t = clamp(t, 0, DUR - 1e-3);
  const s = shotAt(t), inStatic = !s || TL.STATIC.some(([a, b]) => t >= a && t < b);
  const opening = !!(TL.OPEN && TL.OPEN.on && s && s[0] === 'cam1' && t < TL.OPEN.end);
  if (inStatic) TK.statics(WG, t, 1);
  else if (s[0].startsWith('cctv')) shotCctv(s[0], t);
  else camcorder(s[0], t, opening);
  if (opening) return openingFrame(t);
  if (!inStatic) for (const v of TL.VO) if (t >= v.s0 && t <= v.s1) capAt(WG, v.sub, clamp((t - v.s0) / .06) * clamp((v.s1 - t) / .06), 117, 1);
  TK.frame(OUT, WIN, frameOpts(t));
}
window.render = render;

// ---------------------------------------------------------------- sound cues (natural sound only)
// Everything is in the mirror store: his knuckles on the glass, the same knocks half a second later from behind the glass (duller),
// the store's empty air (hall_tone), the ventilation, his breath, his camcorder in his hand. From the moment the reflection
// lowers its camera, a slow calm breath close by that is not his. At the sting every mirror on the wall rattles on its hook.
// space: close (at his mic), shop (the room), tape / archive (after the recording chain)
function buildEvents() {
  const EV = [], Q = TL.QUIET[0], L = TL.LAG;
  EV.push(
    // frame 1: two knocks; half a second later two more from the glass, on their own (review 11/27: a sound a phone carries by 1.5 s)
    ...TL.KNOCK.map((t, i) => ({ type: 'knock', t, g: i ? .9 : 1 })),
    ...TL.KNOCK.map((t, i) => ({ type: 'knockfar', t: t + L, g: i ? .9 : 1 })),
    { type: 'bed', fx: 'hall_tone', space: 'shop', t: 0, t1: SH.cam1[2], g: -30, fin: .01, fout: .01 },
    { type: 'bed', fx: 'duct_hum', space: 'shop', t: 0, t1: SH.cam1[2], g: -30, fin: .01, fout: .01, env: [[0, 1], [3.3, 1], [3.9, .4], [99, .4]] },
    { type: 'bed', fx: 'breath_bed', space: 'close', t: .2, t1: SH.cam1[2], g: -38, fin: .6, fout: .02 },
    { type: 'rustle', t: TL.WAVE[0] + .05, g: .4 }, { type: 'rustle', t: TL.WAVE[0] + .05 + L, g: .2 },
    { type: 'rustle', t: TL.PULL[0] + .1, g: .3 }, { type: 'rustle', t: TL.TILT[0] + .03, g: .3 }, { type: 'rustle', t: TL.BACK[0] + .03, g: .3 },
    // CAM 11 at 1:51: the room, far
    { type: 'vcr', t: SH.cctv1[1] },
    { type: 'bed', fx: 'hall_tone', space: 'shop', t: SH.cctv1[1], t1: SH.cctv1[2], g: -31, fin: .01, fout: .01 },
    { type: 'bed', fx: 'duct_hum', space: 'shop', t: SH.cctv1[1], t1: SH.cctv1[2], g: -36, fin: .01, fout: .01 },
    // his camcorder again, close; he holds still
    { type: 'handling', t: SH.cam2[1] + .05, g: .35 },
    { type: 'bed', fx: 'hall_tone', space: 'shop', t: SH.cam2[1], t1: Q, g: -33, fin: .01, fout: .2 },
    { type: 'bed', fx: 'breath_bed', space: 'close', t: SH.cam2[1] + .1, t1: Q, g: -38, fin: .4, fout: .05 },
    { type: 'rustle', t: TL.LOWER[0] + .02, g: .18 },
    { type: 'bed', fx: 'near_breath', space: 'close', t: TL.LOWER[0] + .3, t1: Q, g: -31, fin: 1.6, fout: .02 },
    // every mirror at once: the rattle on the hooks, the camera knocked in his hand, his gasp
    { type: 'rattle', t: TL.STING }, { type: 'thump', t: TL.STING + .01, g: .7 }, { type: 'gasp', t: TL.STING + .1 }, { type: 'glass', t: TL.STING + .02, g: .35 },
    { type: 'bed', fx: 'hall_tone', space: 'shop', t: TL.STING + .4, t1: SH.cam2[2], g: -34, fin: .4, fout: .01 },
    { type: 'bed', fx: 'breath_bed', space: 'close', t: TL.STING + .5, t1: SH.cam2[2], g: -31, fin: .1, fout: .02 },
    { type: 'handling', t: TL.RECOIL[0] + .05, g: .9 },
    // CAM 11 at 1:53: the empty mirror; the tape tears for four frames
    { type: 'vcr', t: SH.cctv2[1] },
    { type: 'bed', fx: 'hall_tone', space: 'shop', t: SH.cctv2[1], t1: TL.END, g: -32, fin: .01, fout: .02 },
    { type: 'bed', fx: 'duct_hum', space: 'shop', t: SH.cctv2[1], t1: TL.END, g: -36, fin: .01, fout: .02 },
    { type: 'glitch', t: TL.DROP[0], dur: TL.DROP[1] - TL.DROP[0] },
    ...TL.GLITCH.map(([t0, d]) => ({ type: 'glitch', t: t0, dur: d })),
    { type: 'static', t: TL.END, dur: DUR - TL.END },
  );
  return EV.sort((a, b) => a.t - b.t);
}

(async () => {
  try {
    await TK.fonts('../channel/brand/fonts/');
    buildWall(); buildRoom();
    { const c = project(TK.render(RG, ROOM, CAM11, { ambient: .6, fog: .02, grid: false }), [0, 1.05, ZM]); GL11 = [c[0], c[1]]; }
    window.EV = buildEvents();
    render(0);
    window.READY = true;
  } catch (e) { window.INIT_ERROR = String(e && e.stack || e); }
})();

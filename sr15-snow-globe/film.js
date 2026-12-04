// STILL RECORDING, tape 15: "Snow Globe". Deterministic: render(t) draws frame t; window.EV lists the sound cues.
// Engine: channel/brand/tapekit.js (CCTV in black and white, TK.concourse, TK.ghost 'broken'). Script: channel/scripts/SR15_snow_globe.md
// The gift shop HALLOWAY GIFTS, December 10, 1999, 1:40 A.M. One snow globe on the shelf (black wooden base, brass plaque
// HALLOWAY GALLERIA / No. 1 OF 500, price tag SNOW GLOBES $15) swirls on its own. Inside: the mall's main concourse in
// miniature (TK.concourse rendered small), and a tiny flashlight walking up it toward the glass. He switches his flashlight off
// and on; the tiny light goes off and on with it. The snow settles: behind the tiny him stands the broken figure, backlit by the
// far corridor. "Don't turn around." The music box stops dead; a life-size black palm hits the glass from the inside and the
// glass cracks. CAM 05: nobody behind the real him; the tiny light walks away inside the cracked globe and goes out.
// Scare type: SCALE BREAK. Not a lunge at the lens (6: the glass and the globe are between), not a hand over the lens (10).
// Owner 11/20 (tape 8 test): the first 3 s fill the 9:16 frame, then the archive zooms out; TL.OPEN.on = false switches it off.
'use strict';
const cv = document.getElementById('c'), OUT = cv.getContext('2d', { alpha: false });
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const W = TK.TW, H = TK.TH;
const RAW = mk(W, H), RG = RAW.getContext('2d'), NZ = mk(W, H), NZG = NZ.getContext('2d'), LMAP = mk(W, H), LG = LMAP.getContext('2d');
const WORK = mk(W, H), WK = WORK.getContext('2d'), WIN = mk(W, H), WG = WIN.getContext('2d');
const DUR = TL.DUR; window.DUR = DUR;
const clamp = TK.clamp, lerp = (a, b, k) => a + (b - a) * k, ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const FPS_CCTV = 6, TAU = Math.PI * 2, PI = Math.PI;
const qf = t => Math.floor(t * FPS_CCTV + 1e-6) / FPS_CCTV;
const shotAt = t => TL.SHOTS.find(s => t >= s[1] && t < s[2]);
const SH = Object.fromEntries(TL.SHOTS.map(s => [s[0], s]));
const inR = (t, a) => t >= a[0] && t < a[1];
const kOf = (t, a) => clamp((t - a[0]) / (a[1] - a[0]));
const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
function project(cam, p) { const q = cam.toCam(p); return q[2] > .05 ? [cam.W / 2 + cam.f * q[0] / q[2], cam.H / 2 - cam.f * q[1] / q[2], q[2]] : null; }
const poly = (g, pts, fill) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } };
const ell = (g, x, y, rx, ry, fill, rot = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, 6.2832); g.fillStyle = fill; g.fill(); };
const rgb = (c, k = 1) => `rgb(${Math.min(255, c[0] * k) | 0},${Math.min(255, c[1] * k) | 0},${Math.min(255, c[2] * k) | 0})`;
const p2 = n => String(n).padStart(2, '0');
const lookAt = (from, to, fov) => { const d = sub3(to, from); return { x: from[0], y: from[1], z: from[2], yaw: Math.atan2(d[0], d[2]), pitch: Math.atan2(d[1], Math.hypot(d[0], d[2])), fov }; };
function handheld(t, nerve) {
  const n = k => Math.sin(t * 1.3 * k + k) * .6 + Math.sin(t * 2.9 * k + 2 * k) * .3 + Math.sin(t * 7.1 * k) * .1;
  const amp = .01 + .02 * nerve;
  return { y: n(1.1) * amp * .5, yaw: n(.9) * amp * .8, pitch: n(1.7) * amp * .5, roll: n(.7) * amp * .6 };
}

// ================================================================ Leon (as tapes 12-14), from behind, standing
const SHIRT = [140, 156, 182], TROUS = [34, 38, 52], CAP = [28, 32, 50], SKIN = [182, 140, 112];
function leonBack(g, cam, x, z, k, o = {}) {
  const feet = project(cam, [x, 0, z]), head = project(cam, [x, 1.8, z]); if (!feet || !head) return null;
  const u = (feet[1] - head[1]) / 1.8, C = (c, m = 1) => `rgb(${c.map(v => Math.min(255, v * k * m) | 0).join(',')})`, st = o.step || 0;
  g.save(); g.translate(feet[0], feet[1]); g.scale(u, u);
  ell(g, 0, 0, .3, .06, 'rgba(0,0,0,.3)');
  poly(g, [[-.19, -.94], [-.02, -.94], [-.04 - st * .03, -.02], [-.17 - st * .03, -.02]], C(TROUS)); poly(g, [[.02, -.94], [.19, -.94], [.17 + st * .03, -.02], [.04 + st * .03, -.02]], C(TROUS, .9));
  poly(g, [[-.22, -.97], [.22, -.97], [.22, -.9], [-.22, -.9]], 'rgb(18,18,20)');
  poly(g, [[-.25, -1.47], [.25, -1.47], [.27, -1.3], [.23, -.96], [-.23, -.96], [-.27, -1.3]], C(SHIRT));
  poly(g, [[-.25, -1.47], [-.02, -1.47], [-.02, -.96], [-.23, -.96], [-.27, -1.3]], C(SHIRT, .9));
  if (o.front) {                                                                               // (the tiny him: facing us, the torch at his hip)
    g.lineCap = 'round'; g.strokeStyle = C(SHIRT, .88); g.lineWidth = .1;
    g.beginPath(); g.moveTo(-.22, -1.42); g.lineTo(-.3, -.98); g.moveTo(.22, -1.42); g.lineTo(.3, -1.1); g.lineTo(.2, -1.0); g.stroke();
    ell(g, -.3, -.95, .045, .045, C(SKIN, .8));
    poly(g, [[-.05, -1.58], [.05, -1.58], [.058, -1.47], [-.058, -1.47]], C(SKIN, .7));
    ell(g, 0, -1.665, .1, .11, C(SKIN, .8));
    g.beginPath(); g.moveTo(-.118, -1.69); g.bezierCurveTo(-.122, -1.86, .122, -1.86, .118, -1.69); g.closePath(); g.fillStyle = C(CAP); g.fill();
    g.fillStyle = C(CAP, .9); g.fillRect(-.13, -1.71, .26, .03);
    g.restore(); return { feet, u, hand: [feet[0] + .2 * u, feet[1] - 1.0 * u] };
  }
  g.strokeStyle = C(SHIRT, .7); g.lineWidth = .008; g.beginPath(); g.moveTo(0, -1.45); g.lineTo(0, -.97); g.moveTo(-.2, -1.38); g.quadraticCurveTo(0, -1.33, .2, -1.38); g.stroke();
  g.lineCap = 'round'; g.strokeStyle = C(SHIRT, .88); g.lineWidth = .1;
  g.beginPath(); g.moveTo(-.21, -1.42); g.lineTo(-.34, -1.0); g.stroke(); ell(g, -.34, -.96, .04, .04, C(SKIN, .8));
  g.beginPath(); g.moveTo(.21, -1.42); g.lineTo(.32, -1.22); g.stroke();
  g.lineWidth = .075; g.beginPath(); g.moveTo(.32, -1.22); g.lineTo(.26, -1.18); g.stroke();
  poly(g, [[-.05, -1.58], [.05, -1.58], [.058, -1.47], [-.058, -1.47]], C(SKIN, .7));
  ell(g, -.1, -1.655, .02, .034, C(SKIN, .85)); ell(g, .1, -1.655, .02, .034, C(SKIN, .85));
  ell(g, 0, -1.665, .1, .1, C([24, 20, 18]));
  g.beginPath(); g.moveTo(-.118, -1.69); g.bezierCurveTo(-.122, -1.86, .122, -1.86, .118, -1.69); g.closePath(); g.fillStyle = C(CAP); g.fill();
  g.fillStyle = C([70, 72, 80]); g.fillRect(-.055, -1.695, .11, .012);
  g.restore();
  if (u > 60) { g.save(); g.font = `${Math.round(.068 * u)}px "Special Elite"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = C([30, 34, 52]); g.fillText('SECURITY', feet[0], feet[1] - 1.33 * u); g.restore(); }
  return { feet, u };
}
function pool(g, cam, c, ax, ay, a, rgbS = '255,232,190') {
  const p0 = project(cam, c), pu = project(cam, add3(c, ax)), pv = project(cam, add3(c, ay));
  if (!p0 || !pu || !pv || a <= 0) return;
  g.save(); g.setTransform(pu[0] - p0[0], pu[1] - p0[1], pv[0] - p0[0], pv[1] - p0[1], p0[0], p0[1]);
  const gr = g.createRadialGradient(0, 0, 0, 0, 0, 1); gr.addColorStop(0, `rgba(${rgbS},${a})`); gr.addColorStop(.45, `rgba(${rgbS},${a * .5})`); gr.addColorStop(1, `rgba(${rgbS},0)`);
  g.fillStyle = gr; g.fillRect(-1, -1, 2, 2); g.restore();
}
function glow(g, x, y, r, a, c = '255,226,176') {
  if (a <= 0 || r <= 0) return;
  g.save(); g.globalCompositeOperation = 'lighter';
  const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${c},${a})`); gr.addColorStop(.35, `rgba(${c},${a * .35})`); gr.addColorStop(1, `rgba(${c},0)`);
  g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.restore();
}

// ================================================================ THE MINIATURE: the main concourse inside the globe
const MS = 720, MINIB = mk(MS, MS), MINI = mk(MS, MS), MG = MINI.getContext('2d');
let MCAM = null;
const MSCENE = TK.concourse({ width: 10, length: 40, storeSeed: 2, lightsOn: z => z > 17 ? .8 : 0 });
function buildMini() {
  const g = MINIB.getContext('2d');
  MCAM = TK.render(g, MSCENE, { x: 0, y: 2.4, z: -3.2, yaw: 0, pitch: -.1, fov: 50 }, { ambient: .62, fog: .055, bg: [10, 10, 12] });
}
// where the tiny him is, whether his light is on, and the thing behind him
function miniState(t) {
  const k = ease(kOf(t, TL.WALK)), s = { lz: lerp(15, 6.4, k), lx: .55 * Math.sin(t * .45) * (1 - k) + .2, step: t < TL.WALK[1] - .2 ? Math.sin(t * 6.5) : 0 };
  s.on = !inR(t, TL.OFF); s.leon = true; s.sweep = .25 * Math.sin(t * .9);
  if (t >= TL.AWAY[0]) { const a = ease(kOf(t, TL.AWAY)); s.lz = lerp(6.4, 22, a); s.lx = .2 - .6 * a; s.leon = false; s.on = t < TL.AWAY[1]; s.away = true; }
  if (t >= TL.OFF[1] && t < TL.STING) s.fig = { x: s.lx + .7, z: s.lz + 1.5, a: .22 + .78 * ease(kOf(t, TL.SETTLE)) };
  return s;
}
function drawMini(t) {
  const s = miniState(t), g = MG;
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.filter = 'none';
  g.drawImage(MINIB, 0, 0);
  if (!s.on) { g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(0, 0, MS, MS); }
  const lit = s.on ? 1 : .3;
  if (s.on) {                                                                                 // his beam on the floor, toward us (away: ahead of him)
    g.save(); g.globalCompositeOperation = 'lighter';
    if (s.away) pool(g, MCAM, [s.lx, .01, s.lz + 2.2], [1.1, 0, 0], [0, 0, 1.8], .5);
    else pool(g, MCAM, [s.lx + s.sweep * 2, .01, s.lz - 2.4], [1.2, 0, 0], [0, 0, 1.9], .55);
    g.restore();
  }
  if (s.fig) { const b = project(MCAM, [s.fig.x, 1.3, s.fig.z + .6]); if (b) glow(g, b[0], b[1], 150, .35 * s.fig.a, '200,210,230'); TK.ghost(g, MCAM, 'broken', s.fig.x, s.fig.z, { light: .3, alpha: s.fig.a, seed: 5 }); }
  let hand = null;
  if (s.leon) { const L = leonBack(g, MCAM, s.lx, s.lz, .55 + .45 * lit, { front: true, step: s.step }); hand = L && L.hand; }
  else { const p = project(MCAM, [s.lx, 1.0, s.lz]); hand = p && [p[0], p[1]]; }
  if (s.on && hand) {
    const r = s.away ? 10 : 22;
    glow(g, hand[0], hand[1], r * 4, .7); glow(g, hand[0], hand[1], r, 1, '255,246,226');
    if (!s.away) { g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = 'rgba(255,240,210,.35)'; g.lineWidth = 2; g.beginPath(); g.moveTo(hand[0] - r * 2.2, hand[1]); g.lineTo(hand[0] + r * 2.2, hand[1]); g.stroke(); g.restore(); }
  }
  return s;
}

// ================================================================ snow: flakes in the globe's unit disc; swirling, settling, kicked up
const FLAKES = Array.from({ length: 230 }, (_, i) => { const R = TK.rng(i * 17 + 5); return { a0: R() * TAU, r0: .15 + Math.sqrt(R()) * .82, h0: R() * 2 - 1, w: (.7 + R() * 1.4) * (R() < .5 ? -1 : 1), s: 1.4 + R() * 2.6 + (R() < .12 ? 2.6 : 0), ph: R() * TAU, fall: .35 + R() * .65, xb: R() * 1.6 - .8, yb: R() * .08 }; });
function swirlPhase(t) {
  const S0 = TL.SETTLE[0]; let p = t < S0 ? t : S0 + (1 - Math.exp(-(t - S0) * 1.1)) / 1.1;
  if (t >= TL.STING) p += 2.2 * (t - TL.STING);
  return p;
}
function settleOf(t, f) {
  let s = ease(clamp((t - TL.SETTLE[0]) / ((TL.SETTLE[1] - TL.SETTLE[0]) * f.fall)));
  if (t >= TL.STING) s *= 1 - ease(kOf(t, [TL.STING, TL.STING + .35]));
  if (t >= 27) s = Math.max(s, .7 * ease(kOf(t, [27, 30])));
  return s;
}
function drawSnow(g, X, Y, R, t, lit) {
  const ph = swirlPhase(t);
  g.save();
  for (const f of FLAKES) {
    const th = f.a0 + f.w * ph * .9, d = Math.sin(th);
    let x = f.r0 * Math.cos(th) * .92, y = f.h0 * .7 * Math.cos(ph * .8 * Math.abs(f.w) + f.ph) - .05;
    const s = settleOf(t, f);
    x = lerp(x, f.xb, s); y = lerp(y, .66 + f.yb, s);
    const a = (.45 + .4 * (d + 1) / 2) * lit, r = f.s * R / 290 * (.75 + .25 * d);
    g.fillStyle = `rgba(246,246,250,${a.toFixed(3)})`; g.beginPath(); g.arc(X + x * R, Y + y * R, r, 0, TAU); g.fill();
  }
  g.restore();
}

// ================================================================ THE GLOBE (world px: the shop wall is a flat plate, 2600 x 1800)
const GX = 1300, GY = 840, GR = 170;
const plaqueNo = t => inR(t, [TL.EGG.t, TL.EGG.t + TL.EGG.dur]) ? 'No. 15 OF 500' : 'No. 1 OF 500';
function drawBase(g, X, Y, R, t, k = 1) {
  poly(g, [[X - .78 * R, Y + .78 * R], [X + .78 * R, Y + .78 * R], [X + .95 * R, Y + 1.32 * R], [X - .95 * R, Y + 1.32 * R]], rgb([44, 30, 22], k));
  poly(g, [[X - .78 * R, Y + .78 * R], [X + .78 * R, Y + .78 * R], [X + .8 * R, Y + .84 * R], [X - .8 * R, Y + .84 * R]], rgb([86, 62, 44], k));
  ell(g, X, Y + .8 * R, .62 * R, .07 * R, rgb([30, 22, 18], k));
  const pw = 1.2 * R, ph = .34 * R, py = Y + .9 * R;
  g.fillStyle = rgb([176, 140, 64], k); g.fillRect(X - pw / 2, py, pw, ph);
  g.strokeStyle = rgb([110, 84, 34], k); g.lineWidth = .012 * R; g.strokeRect(X - pw / 2 + .02 * R, py + .02 * R, pw - .04 * R, ph - .04 * R);
  g.fillStyle = rgb([52, 36, 14], k); g.font = `${Math.round(.105 * R)}px "Special Elite"`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('HALLOWAY GALLERIA', X, py + .11 * R); g.fillText(plaqueNo(t), X, py + .24 * R);
}
// the crack: rays from the hit out to the rim, and two broken rings
const CRACK = (() => {
  const R = TK.rng(77), rays = [], rings = [];
  for (let i = 0; i < 11; i++) { const a = i / 11 * TAU + (R() - .5) * .4, pts = [[0, 0]]; let x = 0, y = 0, aa = a; const L = .75 + R() * .4;
    for (let k = 1; k <= 7; k++) { aa += (R() - .5) * .5; x += Math.cos(aa) * L / 7; y += Math.sin(aa) * L / 7; pts.push([x, y]); } rays.push(pts); }
  for (const rr of [.22, .42]) { const segs = []; for (let i = 0; i < 9; i++) if (R() < .75) { const a0 = i / 9 * TAU + R() * .2, a1 = a0 + .4 + R() * .25; segs.push([a0, a1, rr * (.9 + R() * .2)]); } rings.push(...segs); }
  return { rays, rings };
})();
const HIT = [.04, .02];
function drawCrack(g, X, Y, R, k) {
  if (k <= 0) return;
  const hx = X + HIT[0] * R, hy = Y + HIT[1] * R;
  g.save(); g.beginPath(); g.arc(X, Y, R, 0, TAU); g.clip(); g.lineJoin = 'round'; g.lineCap = 'round';
  for (const pass of [0, 1]) {
    g.strokeStyle = pass ? 'rgba(244,248,252,.9)' : 'rgba(10,12,16,.55)'; g.lineWidth = (pass ? .011 : .02) * R;
    for (const ray of CRACK.rays) { const n = Math.max(1, Math.round(ray.length * k)); g.beginPath(); for (let i = 0; i < n; i++) { const [x, y] = ray[i]; i ? g.lineTo(hx + x * R + pass, hy + y * R + pass) : g.moveTo(hx + x * R + pass, hy + y * R + pass); } g.stroke(); }
    if (k > .6) for (const [a0, a1, rr] of CRACK.rings) { g.beginPath(); g.arc(hx, hy, rr * R, a0, a1); g.stroke(); }
  }
  ell(g, hx, hy, .05 * R, .045 * R, 'rgba(240,244,250,.55)');
  g.restore();
}
// the palm from the inside: long fingers spread, the pads pressed pale on the glass; behind it the head, bent, two white points
function drawPalm(g, X, Y, R, a, t) {
  if (a <= 0) return;
  const hx = X + HIT[0] * R, hy = Y + HIT[1] * R;
  g.save(); g.beginPath(); g.arc(X, Y, R, 0, TAU); g.clip(); g.globalAlpha = a;
  ell(g, X + .25 * R, Y + .45 * R, .7 * R, .65 * R, 'rgba(3,3,5,.6)');                           // its body, behind the hand
  ell(g, X + .52 * R, Y - .42 * R, .26 * R, .2 * R, 'rgba(2,2,3,1)', 1.2);                       // the head, bent nearly flat
  const pc = 'rgb(118,116,122)', pe = 'rgba(8,8,10,.9)';
  ell(g, hx, hy + .08 * R, .27 * R, .32 * R, pe, -.1); ell(g, hx, hy + .08 * R, .25 * R, .3 * R, pc, -.1);
  const fing = [[-1.05, .52], [-.62, .7], [-.25, .78], [.12, .72], [.62, .5]];
  g.lineCap = 'round';
  for (const [ang, L] of fing) {
    const a0 = ang - PI / 2, bx = hx + Math.cos(a0) * .2 * R, by = hy + .06 * R + Math.sin(a0) * .22 * R, ex = bx + Math.cos(a0) * L * R, ey = by + Math.sin(a0) * L * R;
    for (const [c, w] of [[pe, .1], [pc, .075]]) { g.strokeStyle = c; g.lineWidth = w * R; g.beginPath(); g.moveTo(bx, by); g.quadraticCurveTo((bx + ex) / 2 + .03 * R, (by + ey) / 2, ex, ey); g.stroke(); }
    ell(g, ex, ey, .045 * R, .055 * R, 'rgba(200,200,204,.95)', a0 + PI / 2);                         // a pad pressed white on the glass
  }
  ell(g, hx, hy + .1 * R, .15 * R, .13 * R, 'rgba(170,168,172,.85)');                                  // the heel of the hand, pressed
  g.filter = 'none';
  ell(g, X + .45 * R, Y - .45 * R, .018 * R, .018 * R, 'rgba(250,250,250,.95)');
  ell(g, X + .6 * R, Y - .36 * R, .016 * R, .016 * R, 'rgba(250,250,250,.95)');
  g.restore();
}
function drawWater(g, X, Y, R, t) {
  const k = kOf(t, [TL.STING + .25, TL.STING + 2.4]); if (k <= 0) return;
  g.save(); g.lineCap = 'round';
  for (const [x0, d, w] of [[-.42, 1, .022], [-.18, .8, .014], [.3, .9, .018]]) {
    const y0 = Y + .78 * R, y1 = y0 + .54 * R * Math.min(1, k * 1.6 * d) + .3 * R * k;
    g.strokeStyle = 'rgba(170,196,226,.55)'; g.lineWidth = w * R; g.beginPath(); g.moveTo(X + x0 * R, y0); g.lineTo(X + (x0 * 1.18) * R, y1); g.stroke();
    g.strokeStyle = 'rgba(240,248,255,.6)'; g.lineWidth = w * .3 * R; g.beginPath(); g.moveTo(X + x0 * R + 2, y0); g.lineTo(X + (x0 * 1.18) * R + 2, y1); g.stroke();
  }
  ell(g, X - .2 * R, Y + 1.34 * R, (.5 + .7 * k) * R, .05 * R, 'rgba(150,176,206,.4)');
  g.restore();
}
// the glass: the miniature, the snow ground, the flakes, the water's tint and the glass itself
function drawSphere(g, X, Y, R, t, o) {
  g.save(); g.beginPath(); g.arc(X, Y, R, 0, TAU); g.clip();
  g.fillStyle = '#05060a'; g.fillRect(X - R, Y - R, 2 * R, 2 * R);
  const s = 2.3 * R / MS; g.filter = `brightness(${o.miniB.toFixed(3)})`; g.drawImage(MINI, X - MS * s / 2, Y - MS * s * .5, MS * s, MS * s); g.filter = 'none';
  const gy = Y + .56 * R, gr = g.createLinearGradient(0, gy, 0, Y + R);                              // the snow ground at the bottom
  gr.addColorStop(0, rgb([200, 206, 218], o.lit)); gr.addColorStop(1, rgb([150, 158, 176], o.lit));
  g.beginPath(); g.moveTo(X - R, gy + .05 * R); g.bezierCurveTo(X - .4 * R, gy - .06 * R, X + .3 * R, gy + .06 * R, X + R, gy - .02 * R); g.lineTo(X + R, Y + R); g.lineTo(X - R, Y + R); g.closePath(); g.fillStyle = gr; g.fill();
  drawSnow(g, X, Y, R, t, clamp(.35 + .65 * o.lit));
  g.fillStyle = 'rgba(110,140,190,.07)'; g.fillRect(X - R, Y - R, 2 * R, 2 * R);
  const eg = g.createRadialGradient(X, Y, .55 * R, X, Y, R); eg.addColorStop(0, 'rgba(0,0,0,0)'); eg.addColorStop(1, 'rgba(0,0,0,.55)'); g.fillStyle = eg; g.fillRect(X - R, Y - R, 2 * R, 2 * R);
  g.restore();
  drawPalm(g, X, Y, R, o.palm || 0, t);
  // the glass: a window-shaped reflection, a rim, a hot spot from his torch
  const L = o.lit;
  g.save(); g.lineCap = 'round';
  g.strokeStyle = `rgba(235,240,250,${(.12 + .3 * L).toFixed(3)})`; g.lineWidth = .045 * R; g.beginPath(); g.arc(X, Y, .9 * R, PI * 1.08, PI * 1.42); g.stroke();
  g.strokeStyle = `rgba(235,240,250,${(.05 + .14 * L).toFixed(3)})`; g.lineWidth = .02 * R; g.beginPath(); g.arc(X, Y, .9 * R, PI * 1.5, PI * 1.62); g.stroke();
  g.strokeStyle = `rgba(200,210,230,${(.1 + .2 * L).toFixed(3)})`; g.lineWidth = .012 * R; g.beginPath(); g.arc(X, Y, R, 0, TAU); g.stroke();
  if (L > .2) glow(g, X + .38 * R, Y - .45 * R, .16 * R, .5 * L, '255,244,226');
  g.restore();
  drawCrack(g, X, Y, R, o.crack || 0);
}

// ================================================================ the shop wall (drawn once): HALLOWAY GIFTS, two shelves, five other globes
const BGW = 2600, BGH = 1800, SHOPBG = mk(BGW, BGH), SHELF_Y = 1065;
const OTHERS = [[430, 140, 'tree'], [780, 128, 'house'], [1830, 132, 'snowman'], [2180, 140, 'carousel'], [2470, 110, 'tree']];
function paintOther(g, X, Y, R, kind) {
  drawBase(g, X, Y, R, 0, .9); g.fillStyle = rgb([176, 140, 64], .9); g.fillRect(X - .6 * R, Y + .9 * R, 1.2 * R, .34 * R);   // a blank plaque
  g.save(); g.beginPath(); g.arc(X, Y, R, 0, TAU); g.clip();
  const bg = g.createLinearGradient(0, Y - R, 0, Y + R); bg.addColorStop(0, '#26303e'); bg.addColorStop(1, '#3a4658'); g.fillStyle = bg; g.fillRect(X - R, Y - R, 2 * R, 2 * R);
  if (kind === 'tree') { poly(g, [[X, Y - .62 * R], [X + .4 * R, Y + .5 * R], [X - .4 * R, Y + .5 * R]], '#2c5a34'); poly(g, [[X, Y - .62 * R], [X + .25 * R, Y], [X - .25 * R, Y]], '#386c40'); ell(g, X, Y - .66 * R, .06 * R, .06 * R, '#d8b84a'); }
  if (kind === 'house') { g.fillStyle = '#8a4a36'; g.fillRect(X - .35 * R, Y - .05 * R, .7 * R, .6 * R); poly(g, [[X - .45 * R, Y - .05 * R], [X, Y - .45 * R], [X + .45 * R, Y - .05 * R]], '#e8e8ee'); g.fillStyle = '#f0d070'; g.fillRect(X - .1 * R, Y + .15 * R, .2 * R, .18 * R); }
  if (kind === 'snowman') { ell(g, X, Y + .32 * R, .3 * R, .28 * R, '#eef0f4'); ell(g, X, Y - .08 * R, .2 * R, .19 * R, '#eef0f4'); g.fillStyle = '#222'; g.fillRect(X - .14 * R, Y - .42 * R, .28 * R, .2 * R); ell(g, X + .06 * R, Y - .08 * R, .05 * R, .02 * R, '#d07030'); }
  if (kind === 'carousel') { poly(g, [[X - .45 * R, Y - .2 * R], [X, Y - .55 * R], [X + .45 * R, Y - .2 * R]], '#b03030'); g.fillStyle = '#d8c070'; for (let i = -2; i <= 2; i++) g.fillRect(X + i * .18 * R - .015 * R, Y - .2 * R, .03 * R, .65 * R); g.fillStyle = '#e8e0d0'; g.fillRect(X - .45 * R, Y + .42 * R, .9 * R, .08 * R); }
  const gy = Y + .5 * R; g.beginPath(); g.moveTo(X - R, gy); g.quadraticCurveTo(X, gy - .1 * R, X + R, gy); g.lineTo(X + R, Y + R); g.lineTo(X - R, Y + R); g.closePath(); g.fillStyle = '#dfe4ec'; g.fill();
  const R2 = TK.rng(X | 0); g.fillStyle = 'rgba(240,242,248,.8)'; for (let i = 0; i < 26; i++) { g.beginPath(); g.arc(X + (R2() - .5) * 1.6 * R, gy + R2() * .12 * R, 1.5 + R2() * 2, 0, TAU); g.fill(); }
  const eg = g.createRadialGradient(X, Y, .55 * R, X, Y, R); eg.addColorStop(0, 'rgba(0,0,0,0)'); eg.addColorStop(1, 'rgba(0,0,0,.5)'); g.fillStyle = eg; g.fillRect(X - R, Y - R, 2 * R, 2 * R);
  g.restore();
  g.strokeStyle = 'rgba(235,240,250,.3)'; g.lineWidth = .04 * R; g.beginPath(); g.arc(X, Y, .9 * R, PI * 1.08, PI * 1.4); g.stroke();
  g.strokeStyle = 'rgba(200,210,230,.25)'; g.lineWidth = .012 * R; g.beginPath(); g.arc(X, Y, R, 0, TAU); g.stroke();
}
function buildShop() {
  const g = SHOPBG.getContext('2d');
  g.fillStyle = '#3e2a1e'; g.fillRect(0, 0, BGW, BGH);
  for (let x = 0; x < BGW; x += 130) { g.fillStyle = x / 130 % 2 ? '#463024' : '#422c20'; g.fillRect(x, 0, 126, BGH); g.fillStyle = '#2a1c14'; g.fillRect(x + 126, 0, 4, BGH); }
  // the sign
  g.fillStyle = '#1e3a2c'; g.fillRect(760, 70, 1080, 170); g.strokeStyle = '#b89a50'; g.lineWidth = 8; g.strokeRect(774, 84, 1052, 142);
  g.fillStyle = '#e6dcb8'; g.font = '112px "Special Elite"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('HALLOWAY GIFTS', 1300, 160);
  // the upper shelf: mugs, a row of postcards
  g.fillStyle = '#6e5038'; g.fillRect(0, 560, BGW, 30); g.fillStyle = '#2e2018'; g.fillRect(0, 590, BGW, 16);
  for (let i = 0; i < 9; i++) { const x = 140 + i * 270; g.fillStyle = ['#c8c0b0', '#3a5a8a', '#8a3030'][i % 3]; g.fillRect(x, 440, 110, 120); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x + 80, 440, 30, 120); g.strokeStyle = g.fillStyle; g.lineWidth = 14; g.beginPath(); g.arc(x + 118, 495, 26, -1.3, 1.3); g.stroke(); }
  for (let i = 0; i < 14; i++) { g.fillStyle = ['#d8c8a0', '#a8c0d0', '#c8a8a0', '#b8d0a8'][i % 4]; g.save(); g.translate(120 + i * 180, 330); g.rotate((i % 3 - 1) * .04); g.fillRect(0, 0, 120, 84); g.fillStyle = 'rgba(40,40,60,.5)'; g.fillRect(12, 12, 96, 44); g.restore(); }
  // the globe shelf
  g.fillStyle = '#7a5a40'; g.fillRect(0, SHELF_Y, BGW, 22); g.fillStyle = '#4a3424'; g.fillRect(0, SHELF_Y + 22, BGW, 80); g.fillStyle = '#24180f'; g.fillRect(0, SHELF_Y + 102, BGW, BGH - SHELF_Y - 102);
  for (let x = 0; x < BGW; x += 520) { g.fillStyle = '#1c130c'; g.fillRect(x + 20, SHELF_Y + 140, 480, 560); g.fillStyle = '#5a4030'; g.fillRect(x + 240, SHELF_Y + 380, 40, 14); }
  for (const [x, r, kind] of OTHERS) paintOther(g, x, SHELF_Y - 1.32 * r, r, kind);
  // the price tag under the globe (the title's "15" and "Snow Globe" are on it, in the first frame)
  g.fillStyle = '#f2efe4'; g.fillRect(GX - 175, SHELF_Y + 30, 350, 64); g.fillStyle = '#c03028'; g.fillRect(GX - 175, SHELF_Y + 30, 350, 10);
  g.fillStyle = '#1a1a1e'; g.font = '37px "Special Elite"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SNOW GLOBES $15', GX, SHELF_Y + 69);
}

// ================================================================ the camcorder: a flat plate, a zoom and a hand
// keys: [t, centre x, centre y (world px), zoom]
const K1 = [[0, 1300, 950, 1.0], [3.6, 1300, 870, 1.08], [4.3, 1300, 858, 1.16], [7.0, 1300, 780, .5], [8.6, 1300, 780, .5], [9.8, 1300, 1018, 2.0], [10.6, 1300, 1018, 2.0],
  [11.5, 1300, 850, 1.42], [13.7, 1300, 846, 1.5]];
const K2 = [[16.2, 1300, 846, 1.46], [TL.QUIET[0], 1300, 850, 1.74], [TL.RECOIL[0], 1300, 850, 1.75]];
function keyAt(K, t) {
  let i = 0; while (i < K.length - 2 && t >= K[i + 1][0]) i++;
  const a = K[i], b = K[i + 1], k = ease(kOf(t, [a[0], b[0]]));
  return { cx: lerp(a[1], b[1], k), cy: lerp(a[2], b[2], k), z: lerp(a[3], b[3], k), fast: b[0] - a[0] < 1.3 && t > a[0] && t < b[0] ? Math.sin(PI * kOf(t, [a[0], b[0]])) : 0 };
}
function nerveAt(t) {
  if (t < SH.cam1[2]) return t < 3.6 ? .15 : .22;
  if (t < TL.OFF[0]) return .25;
  if (t < TL.QUIET[0]) return .25 + .3 * kOf(t, [TL.SETTLE[0], TL.QUIET[0]]);
  if (t < TL.STING) return .04;
  return lerp(1.3, .5, kOf(t, [TL.STING, TL.STING + 2]));
}
function poseCam(t, shot) {
  let P = keyAt(shot === 'cam1' ? K1 : K2, shot === 'cam1' ? t : Math.min(t, TL.RECOIL[0]));
  if (shot === 'cam2' && t >= TL.RECOIL[0]) { const r = ease(kOf(t, TL.RECOIL)); P = { cx: lerp(P.cx, 1340, r), cy: lerp(P.cy, 930, r), z: lerp(P.z, .92, r), fast: Math.sin(PI * kOf(t, TL.RECOIL)) }; }
  const h = handheld(t, nerveAt(t));
  let dx = h.yaw * 900, dy = h.pitch * 900, roll = h.roll;
  if (shot === 'cam2' && t >= TL.STING) { const u = t - TL.STING; dx += 70 * Math.sin(u * 31) * Math.exp(-u * 4); dy += 50 * Math.sin(u * 27) * Math.exp(-u * 5); roll += .06 * Math.sin(u * 23) * Math.exp(-u * 3); }
  if (shot === 'cam2' && t >= TL.RECOIL[0]) roll -= .2 * Math.sin(PI * kOf(t, TL.RECOIL));
  return { cx: P.cx - dx / P.z, cy: P.cy - dy / P.z, z: P.z, roll, fast: P.fast };
}
const torchOn = t => !inR(t, TL.OFF);
function palmA(t) { return t < TL.STING ? 0 : 1 - ease(kOf(t, [TL.STING + 1.0, TL.STING + 1.7])); }
const crackK = t => t < TL.STING ? 0 : ease(kOf(t, [TL.STING, TL.STING + .1]));
function camcorder(shot, t, opening) {
  const P = poseCam(t, shot), z = P.z, S = (x, y) => [540 + (x - P.cx) * z, 405 + (y - P.cy) * z];
  const s = drawMini(t), on = torchOn(t), miniLit = s.on && !s.away;
  // the plate and the base, then the light: the shop's dark, his torch (where the camera looks), the globe's own glow
  RG.setTransform(1, 0, 0, 1, 0, 0); RG.globalCompositeOperation = 'source-over'; RG.fillStyle = '#000'; RG.fillRect(0, 0, W, H);
  RG.setTransform(z, 0, 0, z, 540 - P.cx * z, 405 - P.cy * z); RG.drawImage(SHOPBG, 0, 0);
  drawBase(RG, GX, GY, GR, t);
  if (t >= TL.STING) drawWater(RG, GX, GY, GR, t);
  RG.setTransform(1, 0, 0, 1, 0, 0);
  const [gx, gy] = S(GX, GY), gr = GR * z;
  LG.setTransform(1, 0, 0, 1, 0, 0); LG.globalCompositeOperation = 'source-over'; LG.fillStyle = on ? 'rgb(40,40,50)' : 'rgb(30,31,40)'; LG.fillRect(0, 0, W, H);
  const tx = 560 + 70 * Math.sin(t * .37), ty = 440 + 40 * Math.sin(t * .53 + 1), tr = 620 * Math.sqrt(z);
  if (on) glow(LG, tx, ty, tr, .95, '255,228,188');
  if (miniLit) glow(LG, gx, gy + .3 * gr, 2.2 * gr, .45, '255,220,160');
  RG.globalCompositeOperation = 'multiply'; RG.drawImage(LMAP, 0, 0); RG.globalCompositeOperation = 'source-over';
  const dl = Math.hypot(gx - tx, gy - ty), torchAtGlobe = on ? clamp(1.1 - dl / tr) : 0;
  drawSphere(RG, gx, gy, gr, t, { miniB: .75 + .35 * torchAtGlobe + (on ? .1 : -.1), lit: .15 + .85 * torchAtGlobe, palm: palmA(t), crack: crackK(t) });
  if (miniLit) glow(RG, gx, gy, 1.1 * gr, .1, '255,226,180');
  // the frame
  let blur = .5 + 3.2 * P.fast;
  if (shot === 'cam2' && t >= TL.STING && t < TL.STING + .18) blur += 2.5;
  if (shot === 'cam2' && inR(t, TL.RECOIL)) blur += 6 * Math.sin(PI * kOf(t, TL.RECOIL));
  WK.setTransform(1, 0, 0, 1, 0, 0); WK.fillStyle = '#000'; WK.fillRect(0, 0, W, H);
  WK.translate(540, 405); WK.rotate(P.roll || 0); WK.scale(1.05, 1.05); WK.translate(-540, -405);
  WK.filter = `blur(${blur.toFixed(2)}px)`; WK.drawImage(RAW, 0, 0); WK.filter = 'none'; WK.setTransform(1, 0, 0, 1, 0, 0);
  let br = 1.14 + .03 * Math.sin(t * 1.7);
  if (!on) br *= .9;
  if (shot === 'cam2' && t >= TL.STING && t < TL.STING + .12) br *= 1.4;                      // the auto-iris jumps at the hit
  TK.grade(WG, WORK, t, 'camcorder', { brightness: br });
  gainNoise(WG, t, shot === 'cam2' && t >= TL.STING ? .26 : !on ? .2 : .08);
  const gk = glitchAt(t); TK.vhs(WG, t, gk ? 2.2 : .9, 7);
  if (!opening) TK.osd(WG, 'camcorder', t, { time: shot === 'cam1' ? 'AM 1:40' : 'AM 1:42', date: 'DEC.10.1999', battery: 1 });
}
function gainNoise(g, t, a) { TK.statics(NZG, t * 1.37 + 3, 1); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a * .42; g.drawImage(NZ, 0, 0); g.restore(); }
function glitchAt(t) { for (let i = 0; i < TL.GLITCH.length; i++) { const [t0, d] = TL.GLITCH[i]; if (t >= t0 && t < t0 + d) return [(t - t0) / d, i]; } return null; }
function trackingRoll(g, t, k) {
  const off = Math.floor((1 - ease(k)) * H * .9), snap = trackingRoll.c || (trackingRoll.c = mk(W, H)), sg = snap.getContext('2d');
  sg.drawImage(g.canvas, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  g.drawImage(snap, 0, off); g.drawImage(snap, 0, off - H);
  g.fillStyle = 'rgba(0,0,0,.9)'; g.fillRect(0, off - 18, W, 36); TK.statics(g, t, .35 * (1 - k));
}

// ================================================================ CAM 05: the gift shop from its corner (black and white, 6 fps)
const LX = -.42, LZ = 2.25, G3 = [.12, 1.235, 3.0], G3R = .14;
const OTHERS3 = [[-1.35, .1], [-.8, .095], [.85, .1], [1.4, .1]];
const CAM05 = lookAt([2.2, 2.6, -.7], [-.05, 1.0, 2.6], 60);
let SHOP3 = null;
function buildShop3() {
  const S = new TK.Scene();
  S.quad([[-2.6, 0, -1.2], [2.6, 0, -1.2], [2.6, 0, 3.3], [-2.6, 0, 3.3]], [88, 84, 78], { floor: true });
  S.quad([[-2.6, 0, 3.3], [2.6, 0, 3.3], [2.6, 2.8, 3.3], [-2.6, 2.8, 3.3]], [96, 72, 54]);
  S.quad([[-2.6, 0, -1.2], [-2.6, 0, 3.3], [-2.6, 2.8, 3.3], [-2.6, 2.8, -1.2]], [84, 64, 50]);
  S.box(-1.75, 0, 2.85, 1.75, 1.0, 3.3, [56, 38, 28]); S.box(-1.8, 1.0, 2.8, 1.8, 1.04, 3.3, [122, 92, 66]);
  S.box(-1.75, 1.66, 3.0, 1.75, 1.7, 3.3, [112, 86, 62]);
  for (let i = 0; i < 6; i++) S.box(-1.5 + i * .55, 1.7, 3.12, -1.42 + i * .55, 1.82, 3.2, [150, 146, 136]);
  S.quad([[-1.0, 2.15, 3.29], [1.0, 2.15, 3.29], [1.0, 2.5, 3.29], [-1.0, 2.5, 3.29]], [32, 62, 46], { text: 'HALLOWAY GIFTS', textCol: [220, 210, 170] });
  S.box(-2.3, 0, .6, -1.9, 1.55, 1.0, [74, 74, 78]);
  S.box(-2.6, 0, -1.2, -1.6, .95, -.2, [70, 52, 40]);
  SHOP3 = S;
}
function globe3(g, cam, p, r, o) {
  const c = project(cam, p); if (!c) return null;
  const R = cam.f * r / c[2], X = c[0], Y = c[1];
  poly(g, [[X - .78 * R, Y + .78 * R], [X + .78 * R, Y + .78 * R], [X + .95 * R, Y + 1.32 * R], [X - .95 * R, Y + 1.32 * R]], rgb([44, 30, 22], o.k));
  g.fillStyle = rgb([176, 140, 64], o.k); g.fillRect(X - .6 * R, Y + .9 * R, 1.2 * R, .34 * R);
  if (o.hero) {
    g.save(); g.beginPath(); g.arc(X, Y, R, 0, TAU); g.clip(); g.fillStyle = '#05060a'; g.fillRect(X - R, Y - R, 2 * R, 2 * R);
    const s = 2.3 * R / MS; g.filter = 'brightness(1.25)'; g.drawImage(MINI, X - MS * s / 2, Y - MS * s * .5, MS * s, MS * s); g.filter = 'none';
    g.fillStyle = 'rgba(200,206,218,.9)'; g.fillRect(X - R, Y + .58 * R, 2 * R, R);
    if (o.t < TL.SETTLE[0] || o.t >= TL.STING) { const R2 = TK.rng(Math.floor(o.t * 6) + 3); g.fillStyle = 'rgba(240,240,245,.7)'; for (let i = 0; i < 40; i++) { g.beginPath(); g.arc(X + (R2() - .5) * 1.8 * R, Y + (R2() - .5) * 1.6 * R, Math.max(.6, R * .025), 0, TAU); g.fill(); } }
    g.restore();
    if (o.glow) glow(g, X, Y + .3 * R, 3 * R, .35);
    drawCrack(g, X, Y, R, o.crack);
  } else {
    g.save(); g.beginPath(); g.arc(X, Y, R, 0, TAU); g.clip(); g.fillStyle = rgb([58, 70, 88], o.k); g.fillRect(X - R, Y - R, 2 * R, 2 * R);
    g.fillStyle = rgb([210, 214, 222], o.k); g.fillRect(X - R, Y + .5 * R, 2 * R, R); g.restore();
  }
  g.strokeStyle = `rgba(230,236,246,${(.25 * o.k).toFixed(3)})`; g.lineWidth = Math.max(1, .05 * R); g.beginPath(); g.arc(X, Y, .88 * R, PI * 1.1, PI * 1.4); g.stroke();
  return [X, Y, R];
}
let GL05 = [540, 405];
function cctv05(g, tq, shot) {
  const s = drawMini(tq), sprites = [];
  for (const [x, r] of OTHERS3) sprites.push({ x, y: 1.04 + r * 1.32, z: 3.02, draw: (gg, cam) => globe3(gg, cam, [x, 1.04 + r * 1.32, 3.02], r, { k: .8 }) });
  sprites.push({ x: G3[0], y: G3[1], z: G3[2], draw: (gg, cam) => globe3(gg, cam, G3, G3R, { k: 1, hero: true, glow: s.on && !s.away, crack: crackK(tq), t: tq }) });
  sprites.push({ x: LX, y: .9, z: LZ, draw: (gg, cam) => leonBack(gg, cam, LX, LZ, 1.05) });
  const cam = TK.render(g, SHOP3, CAM05, { ambient: .62, fog: .02, bg: [6, 6, 8], grid: false, sprites });
  // his torch on the shelf, round the globe
  g.save(); g.globalCompositeOperation = 'lighter';
  pool(g, cam, [G3[0] - .05, 1.3, 3.28], [.75, 0, 0], [0, .55, 0], .55); pool(g, cam, [G3[0] - .1, 1.045, 2.95], [.6, 0, 0], [0, 0, .25], .4);
  g.restore();
  if (s.on && !s.away) { const c = project(cam, G3); if (c) glow(g, c[0], c[1], cam.f * .45 / c[2], .22); }
  if (shot === 'cctv2') { const c = project(cam, [G3[0] - .03, 1.04, 2.9]); if (c) ell(g, c[0], c[1], cam.f * .22 / c[2], cam.f * .03 / c[2], 'rgba(10,10,14,.45)'); }   // the water on the shelf
  return cam;
}
function stampAt(shot, tq) {
  const base = shot === 'cctv1' ? TL.STAMP1 : TL.STAMP2;
  const s = base[0] * 3600 + base[1] * 60 + base[2] + Math.floor(tq - SH[shot][1]);
  return `${TL.DATE}  ${p2(Math.floor(s / 3600) % 24)}:${p2(Math.floor(s / 60) % 60)}:${p2(s % 60)}`;
}
function cctvZoom(shot, t) {
  if (shot === 'cctv1') return { z: 1, f: GL05, k: 0 };
  const k = ease(kOf(t, TL.PUSH2)); return { z: lerp(1, 2.6, k), f: [lerp(W / 2, GL05[0], k), lerp(H / 2, GL05[1], k)], k: .8 * k };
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
  cctv05(RG, tq, shot);
  const Z = cctvZoom(shot, t);
  zoomInto(WK, RAW, Z.z, Z.f, Z.k);
  TK.grade(WG, WORK, tq, 'cctv', { brightness: 1.5 });
  const gk = glitchAt(t); TK.vhs(WG, tq, gk ? 2.5 : 1, 5);
  if (gk) TK.statics(WG, t, .45 * Math.sin(gk[0] * PI));
  const t0 = SH[shot][1]; if (t < t0 + .3) trackingRoll(WG, t, kOf(t, [t0, t0 + .3]));
  TK.osd(WG, 'cctv', t, { cam: 'CAM 05', place: 'GIFT SHOP', stamp: stampAt(shot, tq) });
  if (Z.z > 1.01) readout(WG, Z.z);
}

// ================================================================ the full-screen opening (as tapes 12-14), and the page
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
  osdCamBox(OUT, t, 0, lerp(150, TK.WIN_Y, k), 1080, lerp(1560, H, k), lerp(1.4, 1, k), 'AM 1:40', 'DEC.10.1999');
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
// Everything is in the gift shop: the globe's music box, the mall's empty air (hall_tone), his breath, his camcorder in his
// hand, his flashlight's switch, the hit on the glass and the crack, the water. Close by him, from when the snow settles, a
// slow calm breath that is not his. CAM 05's own mic hears the room and the music box, far.
// space: close (at his mic), shop (the room), tape / archive (after the recording chain)
function buildEvents() {
  const EV = [], Q = TL.QUIET[0];
  EV.push(
    // frame 1: the music box (review 11/27: a sound a phone speaker carries by 1.5 s), loud for the opening, then under him
    { type: 'bed', fx: 'music_box', space: 'close', t: .06, t1: SH.cam1[2], g: -15, fin: .03, fout: .01, env: [[0, 1], [3.3, 1], [3.75, .21], [99, .21]] },
    { type: 'bed', fx: 'hall_tone', space: 'shop', t: 0, t1: SH.cam1[2], g: -34, fin: .01, fout: .01 },
    { type: 'bed', fx: 'breath_bed', space: 'close', t: .2, t1: SH.cam1[2], g: -40, fin: 1.0, fout: .02 },
    { type: 'rustle', t: TL.PULL[0] + .05, g: .35 }, { type: 'rustle', t: 8.2, g: .3 }, { type: 'rustle', t: TL.INTO[0] + .03, g: .3 },
    // CAM 05 at 1:41: the room, the music box, far
    { type: 'vcr', t: SH.cctv1[1] },
    { type: 'bed', fx: 'hall_tone', space: 'shop', t: SH.cctv1[1], t1: SH.cctv1[2], g: -33, fin: .01, fout: .01 },
    { type: 'bed', fx: 'music_box', space: 'shop', t: SH.cctv1[1] + .02, t1: SH.cctv1[2], g: -30, fin: .02, fout: .02 },
    // his camcorder again, close: the switch, off, on
    { type: 'handling', t: SH.cam2[1] + .05, g: .35 },
    { type: 'bed', fx: 'music_box', space: 'close', t: SH.cam2[1], t1: Q, g: -27, fin: .02, fout: .004 },
    { type: 'bed', fx: 'hall_tone', space: 'shop', t: SH.cam2[1], t1: Q, g: -34, fin: .01, fout: .2 },
    { type: 'bed', fx: 'breath_bed', space: 'close', t: SH.cam2[1] + .1, t1: Q, g: -38, fin: .4, fout: .05 },
    { type: 'click', t: TL.OFF[0] }, { type: 'click', t: TL.OFF[1], g: .9 },
    { type: 'bed', fx: 'near_breath', space: 'close', t: TL.SETTLE[0], t1: Q, g: -31, fin: 2.0, fout: .02, env: [[0, 1], [22.05, 1], [22.2, .55], [23.95, .55], [24.1, 1], [99, 1]] },
    // the hit on the glass, the crack, his gasp; he jerks back; the water
    { type: 'glass', t: TL.STING }, { type: 'glass', t: TL.STING + .1, g: .5 }, { type: 'glass', t: TL.STING + .24, g: .4 }, { type: 'thump', t: TL.STING + .01, g: .8 }, { type: 'gasp', t: TL.STING + .09 },
    { type: 'bed', fx: 'hall_tone', space: 'shop', t: TL.STING, t1: SH.cam2[2], g: -34, fin: .3, fout: .01 },
    { type: 'bed', fx: 'breath_bed', space: 'close', t: TL.STING + .5, t1: SH.cam2[2], g: -31, fin: .1, fout: .02 },
    { type: 'bed', fx: 'water_drip', space: 'close', t: TL.STING + .3, t1: SH.cam2[2], g: -30, fin: .3, fout: .02 },
    { type: 'handling', t: TL.RECOIL[0] + .05, g: .9 },
    // CAM 05 at 1:43: him, still; the water, far
    { type: 'vcr', t: SH.cctv2[1] },
    { type: 'bed', fx: 'hall_tone', space: 'shop', t: SH.cctv2[1], t1: TL.END, g: -33, fin: .01, fout: .02 },
    { type: 'bed', fx: 'water_drip', space: 'shop', t: SH.cctv2[1] + .1, t1: TL.END - .2, g: -40, fin: .2, fout: .2 },
    ...TL.GLITCH.map(([t0, d]) => ({ type: 'glitch', t: t0, dur: d })),
    { type: 'static', t: TL.END, dur: DUR - TL.END },
  );
  return EV.sort((a, b) => a.t - b.t);
}

(async () => {
  try {
    await TK.fonts('../channel/brand/fonts/');
    buildMini(); buildShop(); buildShop3();
    { const c = project(TK.render(RG, SHOP3, CAM05, { ambient: .6, fog: .02, grid: false }), G3); GL05 = [c[0], c[1]]; }
    window.EV = buildEvents();
    render(0);
    window.READY = true;
  } catch (e) { window.INIT_ERROR = String(e && e.stack || e); }
})();

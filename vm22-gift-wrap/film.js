// Void Mart, episode 22: "Gift Wrap" (length_test: current, 40-45 s). Dennis, on the counter: "Hi! Can you gift-wrap a black hole?
// It's for my ex." Pip, already in a tug-of-war with it over a strip of paper: "Ooh! I've never wrapped a black hole!" Rae: "Nobody
// has. They're all in there." Pip drapes a sheet over it and it is slurped in whole. "Okay! More paper!" The big roll is thrown,
// unrolls across the counter and spirals in. MAGS: "Premium paper, nine ninety-nine! It also disappears!" "Aw. Does he like
// space?" "He said he needed space." "Respect." The premium paper catches and nearly takes Pip with it: "Rae! It's pulling me in!"
// "Use a box." The box lands over the hole, crumples into a glowing cube, Pip sticks a bow on it. "Ta-da! Free gift wrap!" "He's
// gonna love it!" "Briefly." The button: the DAYS SINCE LAST INCIDENT sign tears off the wall and flies into the gift.
// Script: channel/scripts/VM22_gift_wrap.md. Look 2 (TL.LOOK = 2, TL.ACT). Set: the store counter (vmkit.js buildStore).
// Camera/lighting as VM21 (channel/CAMERA_LIGHTING.md): a pinhole camera with parallax over four depth planes (the back wall, the
// string lights, the cast at the counter with the black hole, blurred snacks in front), drawings on 2s under a camera that moves
// every frame, a cool top rim and a key falloff on the cast, bloom on the lights and the accretion disc, a vignette and a fixed-seed
// grain. Captions sit on dark plates. Deterministic: render(t) draws frame t; window.EV lists the sound cues.
'use strict';
const cv = document.getElementById('c'), OUT = cv.getContext('2d', { alpha: false });
const SC = document.createElement('canvas'); SC.width = W; SC.height = H;
const c = SC.getContext('2d', { alpha: false });
const DUR = TL.DUR; window.DUR = DUR;
const V = Object.fromEntries(TL.VO.map(v => [v.id, v]));
const endOf = k => V[k].t + V[k].dur;
const smooth = (a, b, t) => ease(clamp((t - a) / (b - a)));
const ON2 = t => Math.floor(t * 12 + 1e-6) / 12;              // drawings on 2s: the cast and the props hold each drawing for 2 frames
function w2(k, word) { const v = TL.W[k + ':' + word]; if (v == null) throw new Error('no word cue ' + k + ':' + word); return v; }
const SH = n => TL.SHOTS.find(s => s[0] === n);
const TAU = 6.2832;

// ---------------------------------------------------------------- layout (store world, 1080 x 1920)
const S = 190, u = S / 100;
const PX = 370, RX = 955;                                      // Pip (left, behind the counter), Rae (right)
const DX = 770, DY = CT + 4, DS = 105, du = DS / 100;         // Dennis, standing on the counter
const HOLE = { x: 565, y: 1105, r: 62 };                       // the black hole floats over the counter between them
const MG = { x: MAGS.x, y: MAGS.y, s: MAGS.s }, mu = MG.s / 100;
const MAGSF = MG.y + 54 * mu;
const PAPER = { red: { base: '#e23b4a', baseS: '#b52634', stripe: '#fff4f0' }, gold: { base: '#f2c14e', baseS: '#d29a2a', stripe: '#fff6cf' } };
const BOXC = { card: '#c8955a', cardS: '#a8743e', tape: '#e8d3a8' };
function signText(g, s, x, y, size, col, align = 'center', lw = 8) {
  g.font = `400 ${size}px "Bungee"`; g.textAlign = align; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.lineWidth = lw; g.strokeStyle = TOON.ink; g.strokeText(s, x, y); g.fillStyle = col; g.fillText(s, x, y);
}
function sparkle4(g, x, y, r, col, a = 1) {                    // a four-point twinkle
  if (a <= 0 || r <= 0) return;
  g.save(); g.globalAlpha *= a; g.fillStyle = col; g.beginPath();
  g.moveTo(x, y - r); g.quadraticCurveTo(x + r * .12, y - r * .12, x + r, y); g.quadraticCurveTo(x + r * .12, y + r * .12, x, y + r);
  g.quadraticCurveTo(x - r * .12, y + r * .12, x - r, y); g.quadraticCurveTo(x - r * .12, y - r * .12, x, y - r); g.fill(); g.restore();
}
// stripes over whatever path is clipped (world-aligned diagonals)
function stripes(g, path, col, x0, y0, x1, y1, gap = 30, lw = 9) {
  g.save(); g.beginPath(); path(g); g.clip(); g.strokeStyle = col; g.lineWidth = lw;
  for (let x = x0 - (y1 - y0); x < x1; x += gap) { g.beginPath(); g.moveTo(x, y1); g.lineTo(x + (y1 - y0), y0); g.stroke(); }
  g.restore();
}

// ---------------------------------------------------------------- the pinhole camera: one world, four depth planes (as VM19)
const REF = { x: 505, y: 1060 }, D0 = 1600, FOC = 1.65 * D0;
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
// Frame 0: Pip's tug-of-war with the black hole over a strip of paper, Dennis on the counter asking; the gift station below.
const CAM = {
  OPEN: [575, 1095, 1.68, 1.76],                              // "Hi! Can you gift-wrap a black hole?" (medium three-shot)
  HOLE: [HOLE.x, HOLE.y, 3.0, 3.35],                          // the black hole eats the paper in a spiral (and a gift tag)
  DENNIS_CU: [DX, 1040, 2.5, 2.58],                           // "It's for my ex."
  PIP_CU: [PX + 10, 1010, 2.5, 2.58],                         // "Ooh! I've never wrapped a black hole!"
  RAE_CU: [RX - 10, 1000, 2.5, 2.56],                         // "Nobody has. They're all in there."
  COVER: [500, 1070, 1.78, 1.84],                             // the sheet over the hole, slurped; "Okay! More paper!"
  ROLL: [640, 1070, 1.25, 1.3],                               // WIDE: the roll unrolls across the counter and spirals in
  MAGS_CU: [615, 250, 2.48, 2.53],                            // "Premium paper, nine ninety-nine! It also disappears!"
  PIP_OTS: [470, 1040, 2.3, 2.34],                            // OVER RAE'S SHOULDER: "Aw. Does he like space?"
  DENNIS_CU2: [DX, 1040, 2.4, 2.85],                          // "He said he needed space." (push in)
  RAE_CU2: [RX - 10, 1000, 2.6, 2.66],                        // "Respect."
  PULL: [440, 1060, 1.78, 1.9],                               // the premium paper catches: "Rae! It's pulling me in!"
  RAE_CU3: [915, 960, 2.4, 2.46],                             // "Use a box." (the box held up; the toss)
  BOXIN: [620, 1080, 1.55, 1.6],                              // the box flies in and lands over the hole
  BOX: [HOLE.x, HOLE.y, 2.6, 2.7],                            // INSERT (screen space): it crumples into a cube, the gold wrap, the bow
  PIP_CU2: [PX + 30, 1010, 2.3, 2.38],                        // "Ta-da! Free gift wrap!"
  DENNIS_CU3: [DX, 1040, 2.5, 2.55],                          // "He's gonna love it!"
  RAE_CU4: [RX - 10, 1000, 2.6, 2.65],                        // "Briefly."
  END: [560, 900, 1.36, 1.3],                                 // the sign tears off the wall into the gift; pull back for the card
};
CAM.END.k = [[SH('END')[1], { x: 560, y: 900, z: 1.36 }], [TL.FLY, { x: 545, y: 920, z: 1.32 }], [TL.BUTTON + .1, { x: 545, y: 920, z: 1.32 }], [TL.BUTTON + 1.0, { x: 600, y: 1000, z: 1.42 }]];
SHOT2.fx('PIP_OTS', CAM.PIP_OTS, { ots: { who: 'RAE', x: 975, y: 1480, s: 330 }, blur: 11 });
const shotOf = t => { for (const s of TL.SHOTS) if (t >= s[1] && t < s[2]) return s; return TL.SHOTS[TL.SHOTS.length - 1]; };
function camAt(t) {
  const sh = shotOf(t), n = sh[0], C = CAM[n], sk = (t - sh[1]) / Math.max(.01, sh[2] - sh[1]);
  let r;
  if (C.k) {                                                  // keyed moves: hold between keys, ease from one to the next
    let i = 0; while (i < C.k.length - 2 && t >= C.k[i + 1][0]) i++;
    const [[ta, A], [tb, B]] = [C.k[i], C.k[i + 1]], e = smooth(ta, tb, t);
    r = { n, sh, x: lerp(A.x, B.x, e), y: lerp(A.y, B.y, e), z: lerp(A.z, B.z, e) };
  } else r = { n, sh, x: C[0], y: C[1], z: lerp(C[2], C[3], ease(clamp(sk))) };
  if (n === 'PULL' && t >= TL.SLIDE) { const a = 4 * (1 - smooth(TL.SLIDE, TL.SLIDE + 1.6, t) * .5); r.x += Math.sin(t * 41) * a; r.y += Math.sin(t * 37 + 1) * a * .7; }
  if (n === 'BOXIN' && t >= TL.LAND) { const a = 7 * Math.exp(-(t - TL.LAND) * 7); r.y += Math.sin((t - TL.LAND) * 60) * a; }
  return r;
}
// ---------------------------------------------------------------- the back wall (far plane): the store, extended a little each side
let FAR = null;
const FARPAD = 320;
function buildFar(hide = []) {
  const b = document.createElement('canvas'); b.width = W + FARPAD * 2; b.height = H + 200; const g = b.getContext('2d');
  const wg = g.createLinearGradient(0, 0, 0, CT); wg.addColorStop(0, '#2a1858'); wg.addColorStop(1, '#3a2270');
  g.fillStyle = wg; g.fillRect(0, 0, b.width, b.height);
  g.fillStyle = '#2c1a5e'; g.fillRect(0, CT + 40, b.width, b.height);
  g.fillStyle = '#1e1044'; g.fillRect(0, 0, b.width, 96);
  g.fillStyle = '#24124a'; g.fillRect(0, 470, FARPAD + 4, CT - 470); g.fillRect(W + FARPAD - 4, 470, FARPAD + 4, CT - 470);
  for (let r = 0; r < 5; r++) for (const x0 of [0, W + FARPAD]) tShape(g, '#4a3192', gg => gg.rect(x0 + 6, 620 + r * 140, FARPAD - 12, 14), 3);
  g.drawImage(STATIC.store, FARPAD, 0);
  const wall = (x0, y0, x1, y1) => { const gr = g.createLinearGradient(0, 0, 0, CT); gr.addColorStop(0, '#2a1858'); gr.addColorStop(1, '#3a2270'); g.fillStyle = gr; g.fillRect(FARPAD + x0, y0, x1 - x0, y1 - y0); };
  if (hide.includes(0)) {                                                                         // DAYS SINCE LAST INCIDENT: gone, four screw holes left
    wall(44, 310, 356, 430);
    for (const [x, y] of [[62, 330], [338, 330], [62, 414], [338, 414]]) { g.fillStyle = '#140a30'; g.beginPath(); g.arc(FARPAD + x, y, 4, 0, TAU); g.fill(); }
  }
  if (hide.includes(1)) wall(774, 244, 986, 476);                                                 // EMPLOYEE OF THE MONTH
  return b;
}
const FAR_SIGNS = [[50, 320, 350, 424], [780, 250, 980, 470]];
const farCache = {};
const farFor = ok => { const hide = ok.map((v, i) => v ? -1 : i).filter(i => i >= 0), k = hide.join(','); return farCache[k] || (farCache[k] = buildFar(hide)); };

// ---------------------------------------------------------------- the mid plane: string lights and garland (as VM19)
const BULB = ['#ff4f5e', '#ffd23f', '#5fe36a', '#7ef0ff', '#ff9a3d'];
function lightsPath(t) {
  const pts = [], sw = Math.sin(t * 1.2) * 3;
  for (const [x0, x1, y, dip] of [[-80, 535, 420, 90], [535, 1160, 420, 90]]) for (let i = 0; i <= 8; i++) { const f = i / 8; pts.push([lerp(x0, x1, f), y + dip * 4 * f * (1 - f) + sw * f * (1 - f) * 4]); }
  return pts;
}
function drawMid(g, t) {
  for (const [x0, x1] of [[-80, 535], [535, 1160]]) {
    g.save(); g.lineCap = 'round'; g.strokeStyle = TOON.ink; g.lineWidth = 26; g.beginPath(); g.moveTo(x0, 300); g.quadraticCurveTo((x0 + x1) / 2, 420, x1, 300); g.stroke();
    g.strokeStyle = '#2f8a4a'; g.lineWidth = 18; g.stroke(); g.strokeStyle = '#4fb86a'; g.lineWidth = 6; g.setLineDash([8, 12]); g.stroke(); g.restore();
  }
  const P = lightsPath(t);
  g.save(); g.strokeStyle = TOON.ink; g.lineWidth = 3; g.beginPath(); P.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); g.restore();
  P.forEach((p, i) => { if (i % 9 === 0) return; tShape(g, BULB[i % 5], gg => gg.ellipse(p[0], p[1] + 12, 8, 12, 0, 0, TAU), 2.6); tShape(g, '#5b5f78', gg => gg.rect(p[0] - 5, p[1] - 2, 10, 6), 2); });
}

// ---------------------------------------------------------------- the black hole (cast plane): a tilted accretion disc, a photon ring
const holeOn = t => t < TL.LAND;                               // after the landing it is inside the box (then the cube)
const holeK = t => 1 + .05 * Math.sin(t * 5.3) + .08 * Math.exp(-Math.max(0, t - TL.SLURP) * 6) * (t >= TL.SLURP ? 1 : 0) + .08 * Math.exp(-Math.max(0, t - TL.ROLLIN) * 6) * (t >= TL.ROLLIN ? 1 : 0);
function discHalf(g, t, rx, ry, front) {
  const a0 = front ? 0 : Math.PI, a1 = front ? Math.PI : TAU;
  const ring = gg => { gg.ellipse(0, 0, rx, ry, 0, a0, a1); gg.ellipse(0, 0, rx * .58, ry * .58, 0, a1, a0, true); gg.closePath(); };
  const gr = g.createLinearGradient(-rx, 0, rx, 0); gr.addColorStop(0, '#ff5fa8'); gr.addColorStop(.5, '#ffb347'); gr.addColorStop(1, '#ff5fa8');
  tShape(g, gr, ring, 3.4);
  g.save(); g.beginPath(); ring(g); g.clip();                  // the disc turns: bright streaks run round it
  g.lineCap = 'round';
  for (let i = 0; i < 9; i++) {
    const a = i * .7 + t * 2.4, rr = lerp(.66, .94, (i % 3) / 2);
    g.strokeStyle = i % 2 ? 'rgba(255,246,214,.85)' : 'rgba(255,120,80,.7)'; g.lineWidth = ry * .16;
    g.beginPath(); g.ellipse(0, 0, rx * rr, ry * rr, 0, a, a + .55); g.stroke();
  }
  g.restore();
  tShape(g, null, ring, 3.4);
}
function drawHole(g, t, x, y, s) {
  const r = HOLE.r * s, rx = 132 * s, ry = 34 * s;
  g.save(); g.translate(x, y);
  const gl = g.createRadialGradient(0, 0, r * .8, 0, 0, r * 3.4); gl.addColorStop(0, 'rgba(160,90,255,.45)'); gl.addColorStop(1, 'rgba(160,90,255,0)');
  g.fillStyle = gl; g.beginPath(); g.arc(0, 0, r * 3.4, 0, TAU); g.fill();
  g.rotate(-.16);
  discHalf(g, t, rx, ry, false);
  debris(g, t, s);
  tEllipse(g, 0, 0, r, r, '#06030e', 4.2);
  { const lg = g.createLinearGradient(-r, 0, r, 0); lg.addColorStop(0, 'rgba(255,95,168,.85)'); lg.addColorStop(.5, 'rgba(255,214,150,.95)'); lg.addColorStop(1, 'rgba(255,95,168,.85)');
    g.strokeStyle = lg; g.lineCap = 'round'; g.lineWidth = 9 * s; g.beginPath(); g.ellipse(0, 0, r * 1.22, r * 1.1, 0, Math.PI * 1.08, Math.PI * 1.92); g.stroke();
    g.lineWidth = 5 * s; g.beginPath(); g.ellipse(0, 0, r * 1.16, r * 1.06, 0, Math.PI * .15, Math.PI * .85); g.stroke(); }
  g.strokeStyle = 'rgba(255,224,170,.9)'; g.lineWidth = 4 * s; g.beginPath(); g.arc(0, 0, r + 5 * s, 0, TAU); g.stroke();
  g.strokeStyle = 'rgba(190,140,255,.6)'; g.lineWidth = 3 * s; g.beginPath(); g.arc(0, 0, r + 12 * s, 0, TAU); g.stroke();
  discHalf(g, t, rx, ry, true);
  g.restore();
}
// paper confetti and specks spiralling in (hole-local, before the core so they vanish into it)
function debris(g, t, s) {
  for (let i = 0; i < 12; i++) {
    const ph = (t * .55 + i / 12) % 1, rr = lerp(230, 30, ph) * s, a = i * 2.1 + ph * 7.5;
    const x = Math.cos(a) * rr, y = Math.sin(a) * rr * .5, k = (1 - ph) * s;
    g.save(); g.translate(x, y); g.rotate(a * 2); g.globalAlpha = clamp(ph * 5) * .95;
    g.fillStyle = i % 3 === 0 ? '#ffd23f' : i % 3 === 1 ? '#e23b4a' : '#fff4f0'; g.fillRect(-7 * k, -4 * k, 14 * k, 8 * k);
    g.restore();
  }
}
// ---------------------------------------------------------------- paper ribbons: a strip from a point, curving into the hole and spiralling down
function ribbonPts(P0, C, t, turns = 1.25, R0 = 112) {
  const a0 = Math.atan2(C.y - HOLE.y, C.x - HOLE.x), R = { x: HOLE.x + Math.cos(a0) * R0, y: HOLE.y + Math.sin(a0) * R0 * .55 }, pts = [];
  for (let i = 0; i <= 16; i++) { const f = i / 16, a = (1 - f) * (1 - f), b = 2 * f * (1 - f), d = f * f; pts.push([a * P0.x + b * C.x + d * R.x, a * P0.y + b * C.y + d * R.y, 1]); }
  for (let i = 1; i <= 20; i++) { const f = i / 20, an = a0 - f * turns * TAU, rr = R0 * Math.pow(1 - f, 1.2); pts.push([HOLE.x + Math.cos(an) * rr, HOLE.y + Math.sin(an) * rr * .55, 1 - f]); }
  return pts;
}
function drawRibbon(g, t, pts, w, pal) {
  const L = [], Rr = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy) || 1;
    const ww = w * pts[i][2] * (1 + .14 * Math.sin(i * .9 - t * 16)) / 2;
    L.push([pts[i][0] - dy / n * ww, pts[i][1] + dx / n * ww]); Rr.push([pts[i][0] + dy / n * ww, pts[i][1] - dx / n * ww]);
  }
  const path = gg => { L.forEach((p, i) => i ? gg.lineTo(p[0], p[1]) : gg.moveTo(p[0], p[1])); for (let i = Rr.length - 1; i >= 0; i--) gg.lineTo(Rr[i][0], Rr[i][1]); gg.closePath(); };
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  tShape(g, pal.base, path, 3.2);
  stripes(g, path, pal.stripe, Math.min(...xs) - 40, Math.min(...ys) - 40, Math.max(...xs) + 40, Math.max(...ys) + 40, 30, 8);
  tShape(g, null, path, 3.2);
}

// ---------------------------------------------------------------- Pip: the roll (red, then gold), the tug, the slide, the cube
function pipProp(t) {
  if (t < TL.THROW - .12) return 'roll';
  if (t < SH('PIP_OTS')[1]) return null;
  if (t < SH('BOX')[1]) return 'gold';
  return 'cube';
}
const jerk = (t, t0, d) => { const x = (t - t0) / d; return x > 0 && x < 1 ? Math.sin(Math.PI * x) * (1 - .3 * x) : 0; };
function pipPose(t) {                                         // world x, y and a lean about the feet (radians, + toward the hole)
  let x = PX, y = CT, r = 0;
  const tug = jerk(t, 0, .45) + .75 * jerk(t, .86, .4) + .6 * jerk(t, 2.9, .4) + .5 * jerk(t, 5.6, .4);   // frame 1: the tug-of-war
  x += 72 * tug; r += .15 * tug;
  if (t < TL.COVER - .3) x += Math.sin(t * 23) * 1.6;                                            // the strip is taut: he trembles
  if (t >= TL.SLIDE && t < TL.LAND + .5) {
    const k = smooth(TL.SLIDE, TL.SLIDE + .7, t), back = smooth(TL.LAND, TL.LAND + .22, t);
    const ov = back > 0 && back < 1 ? 0 : (t >= TL.LAND ? -26 * Math.exp(-(t - TL.LAND - .22) * 8) * Math.cos((t - TL.LAND - .22) * 18) : 0);
    const shake = t < TL.LAND ? Math.sin(t * 33) * 5 : 0;
    x += lerp(120 * k + shake, 0, back) + ov; y -= lerp(34 * k, 0, back); r += lerp(.32 * k + Math.sin(t * 29) * .03, 0, back);
  }
  return { x, y, r };
}
function rollPath(g, len) { g.roundRect(-len, -118, len * 2, 28, 14); }
function drawRollLocal(g, pal, len = 66) {
  const p = gg => rollPath(gg, len);
  tShape(g, pal.base, p, 3); stripes(g, p, pal.stripe, -len, -118, len, -90, 22, 6); tShade(g, p, pal.baseS, gg => gg.rect(-len, -100, len * 2, 12)); tShape(g, null, p, 3);
  for (const sx of [-1, 1]) tEllipse(g, sx * len, -104, 6, 14, pal.baseS, 2.6);
}
function drawCubeLocal(g, t, cx, cy, w, h, bow = true, glow = 1) {      // the gift: a gold box, a red ribbon cross, a bow; violet light at the seams
  const b = gg => gg.roundRect(cx - w / 2, cy - h / 2, w, h, 4);
  tShape(g, PAPER.gold.base, b, 3); stripes(g, b, PAPER.gold.stripe, cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2, 18, 5);
  tShade(g, b, PAPER.gold.baseS, gg => gg.rect(cx + w * .25, cy - h / 2, w * .3, h));
  tShape(g, '#e23b4a', gg => gg.rect(cx - w * .08, cy - h / 2, w * .16, h), 2.4); tShape(g, '#e23b4a', gg => gg.rect(cx - w / 2, cy - h * .09, w, h * .18), 2.4);
  if (glow > 0) { g.save(); g.globalAlpha = glow * (.55 + .35 * Math.sin(t * 9)); g.strokeStyle = '#c99bff'; g.lineWidth = 3; g.beginPath(); g.moveTo(cx - w / 2 + 3, cy + h / 2 - 2); g.lineTo(cx + w / 2 - 3, cy + h / 2 - 2); g.stroke(); g.restore(); }
  tShape(g, null, b, 3);
  if (bow) { for (const sx of [-1, 1]) tShape(g, '#ff4f5e', gg => gg.ellipse(cx + sx * w * .17, cy - h / 2 - h * .1, w * .17, h * .13, sx * .5, 0, TAU), 2.6); tEllipse(g, cx, cy - h / 2 - h * .06, w * .07, h * .08, '#c42a3a', 2.4); }
}
function pipOutfit(g, torso, o) {                             // the vest and the tag as usual, and what he holds at the chest
  const vl = gg => { gg.moveTo(-62, 2); gg.lineTo(-66, -76); gg.bezierCurveTo(-66, -100, -50, -110, -30, -114); gg.lineTo(-9, -78); gg.lineTo(-11, 2); gg.closePath(); };
  const vr = gg => { gg.moveTo(62, 2); gg.lineTo(66, -76); gg.bezierCurveTo(66, -100, 50, -110, 30, -114); gg.lineTo(9, -78); gg.lineTo(11, 2); gg.closePath(); };
  tShape(g, TOON.orange, vl); tShape(g, TOON.orange, vr); tShade(g, vr, TOON.orangeS, gg => gg.rect(44, -120, 30, 130));
  nameTag(g, -34, -62, 26, 12, 'PIP', true);
  drawStar(g, -44, -42, 5, '#7ef0ff', 2);
  if (o.prop === 'roll') drawRollLocal(g, PAPER.red);
  if (o.prop === 'gold') drawRollLocal(g, PAPER.gold);
  if (o.prop === 'cube') drawCubeLocal(g, o.tq || 0, 0, -92, 118, 92, true, 1);
}
K2CAST.pip22 = K2CAST.drawPip2; K2CAST.rae22 = K2CAST.drawRae2;
const drawPip22 = k2Wrap('pip22', drawPip2), drawRae22 = k2Wrap('rae22', drawRae2);
function pipOpts(t) {
  const prop = pipProp(t);
  const o = { expr: 'grin', mouth: mouthFor('PIP', t), blink: blinkAt(3, t), look: .9, outfit: pipOutfit, prop, tq: t, hold: true };
  if (t < V.L2.t) { o.expr = t < .9 ? 'gasp' : 'grin'; o.look = t < 1.0 ? .7 : 1.1; }                // the tug; then to Dennis
  if (t >= V.L2.t && t < V.L3.t) { o.expr = t < w2('L2', "i've") ? 'gasp' : 'grin'; o.look = t < w2('L2', "i've") ? .9 : 0; }
  if (t >= V.L3.t && t < TL.COVER - .3) { o.look = 1.5; o.expr = 'grin'; }                          // to Rae
  if (t >= TL.COVER - .3 && t < TL.SLURP) { o.look = .8; o.expr = 'grin'; }
  if (t >= TL.SLURP && t < V.L4.t) { o.look = .8; o.expr = 'gasp'; }
  if (t >= V.L4.t && t < TL.THROW - .12) { o.look = 0; o.expr = 'grin'; }                          // "Okay! More paper!"
  if (t >= TL.THROW - .12 && t < TL.ROLLIN) { o.hold = false; o.look = 1.4; o.expr = 'grin'; }     // the throw: the arm stays up
  if (t >= TL.ROLLIN && t < SH('PIP_OTS')[1]) { o.hold = false; o.wave = false; o.look = .8; o.expr = 'gasp'; }
  if (t >= SH('PIP_OTS')[1] && t < V.L7.t) { o.look = 1.0; o.expr = 'grin'; }                      // "Aw. Does he like space?"
  if (t >= V.L7.t && t < V.L8.t) { o.look = 1.0; o.expr = t < w2('L7', 'space') ? 'grin' : 'worried'; }
  if (t >= V.L8.t && t < TL.SLIDE) { o.look = 1.5; o.expr = 'worried'; }
  if (t >= TL.SLIDE && t < TL.LAND) { o.look = .6; o.expr = t < V.L9.t ? 'gasp' : 'worried'; o.sweat = true; }
  if (t >= TL.LAND && t < SH('BOX')[1]) { o.look = .6; o.expr = 'gasp'; }
  if (t >= SH('BOX')[1]) { o.look = t < w2('L11', 'free') ? 0 : .9; o.expr = 'grin'; }             // "Ta-da!" to us
  if (t >= V.L12.t) { o.look = 1.0; o.expr = 'grin'; }
  if (t >= V.L13.t) { o.look = 1.5; o.expr = 'grin'; }
  if (t >= TL.FLY) { o.look = -1.2; o.expr = 'gasp'; }
  if (t >= TL.BUTTON + .1) { o.look = .3; o.expr = 'sheepish'; }
  return o;
}
function rollEnd(t) {                                          // the free end of the roll in Pip's hands (world)
  const p = pipPose(t), lx = 66 * u, ly = -104 * u, cr = Math.cos(p.r), sr = Math.sin(p.r);
  return { x: p.x + lx * cr - ly * sr, y: p.y + lx * sr + ly * cr };
}
function drawPipHere(g, t) {
  const p = pipPose(t);
  g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.translate(-p.x, -p.y);
  drawPip22(g, p.x, p.y, S, pipOpts(t));
  g.restore();
}
// the strips of paper (world): the red strip at the start, the gold one that catches
function strips(g, t) {
  if (t < TL.COVER - .3) {
    const A = rollEnd(t); drawRibbon(g, t, ribbonPts(A, { x: (A.x + HOLE.x) / 2 + 40, y: HOLE.y - 230 + Math.sin(t * 7) * 18 }, t), 40, PAPER.red);
  }
  if (t >= TL.SLIDE - .45 && t < TL.LAND) {
    const A = rollEnd(t), k = smooth(TL.SLIDE - .45, TL.SLIDE - .1, t);
    const pts = ribbonPts(A, { x: (A.x + HOLE.x) / 2, y: A.y - 40 + Math.sin(t * 9) * 10 }, t);
    const n = Math.max(2, Math.round(pts.length * k)); drawRibbon(g, t, pts.slice(pts.length - n), 40, PAPER.gold);
  }
}
// the sheet: draped over the hole, then slurped in whole
function sheet(g, t) {
  const a = TL.COVER - .3, b = TL.SLURP + .4; if (t < a || t > b) return;
  const fly = smooth(a, TL.COVER, t), sl = smooth(TL.SLURP, TL.SLURP + .38, t);
  const A = rollEnd(a), x = lerp(A.x, HOLE.x, fly), y = lerp(A.y - 30, HOLE.y - 10, fly) - Math.sin(fly * Math.PI) * 90;
  const settle = t >= TL.COVER ? Math.exp(-(t - TL.COVER) * 7) * Math.sin((t - TL.COVER) * 30) : 0;
  const sc = lerp(.4, 1, fly) * (1 - sl), rot = sl * 9 + (1 - fly) * -.6;
  if (sc <= .01) return;
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(sc * (1 + .05 * settle), sc * (1 - .07 * settle));
  const w = 330, h = 250, sag = 40 + 20 * Math.sin(t * 6) * (1 - sl);
  const d = gg => { gg.moveTo(-w / 2, h / 2); gg.bezierCurveTo(-w / 2 + 10, -h / 2 + 30, -60, -h / 2 - 20, 0, -h / 2); gg.bezierCurveTo(60, -h / 2 - 20, w / 2 - 10, -h / 2 + 30, w / 2, h / 2);
    gg.quadraticCurveTo(w / 4, h / 2 - sag, 0, h / 2 - 6); gg.quadraticCurveTo(-w / 4, h / 2 - sag, -w / 2, h / 2); gg.closePath(); };
  tShape(g, PAPER.red.base, d, 3.4); stripes(g, d, PAPER.red.stripe, -w / 2, -h / 2 - 20, w / 2, h / 2, 34, 9);
  tShade(g, d, PAPER.red.baseS, gg => gg.rect(w * .2, -h, w, h * 2)); tShape(g, null, d, 3.4);
  // a bow already on top (he was that sure)
  for (const sx of [-1, 1]) tShape(g, '#ffd23f', gg => gg.ellipse(sx * 30, -h / 2 - 16, 32, 20, sx * .5, 0, TAU), 3);
  tEllipse(g, 0, -h / 2 - 10, 13, 13, '#e8b02a', 3);
  g.restore();
}
// the big roll: thrown, it rolls out along the counter, then the strip whips it back into the hole
function bigRoll(g, t) {
  if (t < TL.THROW - .12 || t > TL.ROLLIN + .05) return;
  const out = smooth(TL.THROW - .12, TL.THROW + .45, t), yank = smooth(TL.ROLLIN - .55, TL.ROLLIN, t);
  const y0 = CT - 18, xo = lerp(PX + 40, 990, out);
  const x = lerp(xo, HOLE.x, yank * yank), y = lerp(y0 - Math.sin(out * Math.PI) * 60 * (1 - out > 0 ? 1 : 0), HOLE.y, yank), sc = 1 - yank * yank * .9;
  // the strip: from the hole down to the counter and along it to the roll
  const tail = lerp(HOLE.x + 40, x, yank);
  if (out > .05 && sc > .1) {
    const pts = [];
    for (let i = 0; i <= 10; i++) { const f = i / 10; pts.push([lerp(x, Math.max(tail, HOLE.x + 140), f), lerp(y + 6, CT - 10, Math.min(1, f * 3)) + Math.sin(f * 9 - t * 20) * 4 * (1 - yank), 1]); }
    const R = ribbonPts({ x: Math.max(tail, HOLE.x + 140), y: CT - 10 }, { x: HOLE.x + 130, y: CT - 60 }, t, 1.1, 100);
    drawRibbon(g, t, pts.concat(R.slice(1)), 30 * sc + 6, PAPER.red);
  }
  g.save(); g.translate(x, y); g.scale(sc * u, sc * u); g.rotate(t * (yank > 0 ? -30 : 14));
  tShape(g, PAPER.red.base, gg => gg.arc(0, 0, 26, 0, TAU), 3.2);
  g.strokeStyle = PAPER.red.stripe; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 18, 0, 4.5); g.stroke(); g.beginPath(); g.arc(0, 0, 10, 1, 5.5); g.stroke();
  tEllipse(g, 0, 0, 6, 6, '#d8c49a', 2.4);
  g.restore();
}
// the gift tag (HOLE insert): "TO: MY EX", fluttering round the rim and in
function giftTag(g, t) {
  const a = SH('HOLE')[1] - .3, b = SH('HOLE')[2] - .1; if (t < a || t > b) return;
  const k = ease(clamp((t - a) / (b - a))), an = -2.2 - k * 5.2, rr = lerp(190, 8, Math.pow(k, 1.5));
  const x = HOLE.x + Math.cos(an) * rr, y = HOLE.y + Math.sin(an) * rr * .55, sc = 1 - k * .85;
  g.save(); g.translate(x, y); g.rotate(Math.sin(k * 9) * .35); g.scale(sc, sc);
  const tg = gg => { gg.moveTo(-58, -24); gg.lineTo(44, -24); gg.lineTo(64, 0); gg.lineTo(44, 24); gg.lineTo(-58, 24); gg.closePath(); };
  tShape(g, '#fffaf0', tg, 3); tEllipse(g, 46, 0, 5, 5, '#06030e', 1.6);
  g.font = '400 19px "Bungee"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#e23b4a'; g.fillText('TO: MY EX', -6, 1);
  g.restore();
}

// ---------------------------------------------------------------- Dennis (as in VM18: stalks, moustache, cap), standing on the counter
function drawDennis22(g, x, y, s, o = {}) {
  const D = { body: '#8fd65a', bodyS: '#62ad38', belly: '#c6f29c', spot: '#6db33f', stache: '#7a4e2c', stacheS: '#5a3720', cap: '#e23b4a', capS: '#b52634', panel: '#fbf7ff' };
  g.save(); g.translate(x, y); g.scale(s / 100, s / 100);
  const topY = -268, look = o.look ?? 0;
  const hd = l2Head(g, o, -200);
  const eyes = [];
  for (const side of [-1, 1]) {
    const dr = (side < 0 ? o.droopL : o.droopR) || 0, a = side * dr * 2.25;
    const rot = (px, py) => [side * 34 + Math.cos(a) * px - Math.sin(a) * py, topY + Math.sin(a) * px + Math.cos(a) * py];
    const p1 = rot(side * 6, -32), p2 = rot(side * 18, -66), pe = rot(side * 20, -76);
    eyes.push([pe[0], pe[1], side, dr, [side * 34, topY, p1[0], p1[1], p2[0], p2[1]]]);
  }
  l2End(g, hd);
  const body = gg => { gg.moveTo(-118, 2); gg.bezierCurveTo(-122, -90, -100, -190, -70, -246); gg.bezierCurveTo(-50, -284, 50, -284, 70, -246); gg.bezierCurveTo(100, -190, 122, -90, 118, 2); gg.closePath(); };
  const joy = o.joy || 0;                                      // stubby arms at his sides, or up in joy
  tTube(g, [-104, -60, -112 - 18 * joy, -30 - 70 * joy, -104 - 26 * joy, -12 - 130 * joy], 24, D.body);
  tTube(g, [104, -60, 112 + 18 * joy, -30 - 70 * joy, 104 + 26 * joy, -12 - 130 * joy], 24, D.body, D.bodyS);
  tShape(g, D.body, body);
  tShade(g, body, D.bodyS, gg => { gg.moveTo(60, -270); gg.bezierCurveTo(100, -190, 112, -90, 100, 10); gg.lineTo(140, 10); gg.lineTo(140, -270); gg.closePath(); });
  tShade(g, body, D.belly, gg => gg.ellipse(-4, -70, 70, 110, 0, 0, TAU));
  for (const [px, py, r] of [[-82, -150, 9], [-92, -110, 6], [76, -176, 7], [88, -128, 10], [-60, -222, 6], [54, -236, 5]]) { g.fillStyle = D.spot; g.beginPath(); g.ellipse(px, py, r * 1.2, r, .3, 0, TAU); g.fill(); }
  tCurve(g, -96, -120, -92, -170, -68, -214, 4, 'rgba(255,255,255,.75)');
  tShape(g, null, body);
  const hd2 = l2Head(g, o, -200);
  const crown = gg => { gg.moveTo(-46, -252); gg.bezierCurveTo(-46, -300, 46, -300, 46, -252); gg.closePath(); };
  tShape(g, D.cap, crown); tShade(g, crown, D.capS, gg => gg.rect(20, -300, 40, 60));
  tShape(g, D.panel, gg => { gg.moveTo(-24, -253); gg.bezierCurveTo(-24, -290, 24, -290, 24, -253); gg.closePath(); }, 3);
  tEllipse(g, 0, -269, 11, 11, TOON.orange, 3); tText(g, 'D', 0, -268, 15, TOON.white);
  tShape(g, D.capS, gg => { gg.moveTo(-54, -252); gg.quadraticCurveTo(0, -236, 54, -252); gg.quadraticCurveTo(0, -246, -54, -252); gg.closePath(); }, 3.6);
  if (o.blush) for (const sx of [-1, 1]) { g.fillStyle = 'rgba(255,120,150,.45)'; g.beginPath(); g.ellipse(sx * 44, -186, 14, 7, 0, 0, TAU); g.fill(); }
  const ma = o.mouth && o.mouth.a > .06 ? o.mouth.a : 0;
  if (ma) tEllipse(g, 0, -176, 10 + ma * 6, 4 + ma * 12, '#3a1a20', 3.2);
  else if (o.happy) tShape(g, '#3a1a20', gg => { gg.moveTo(-18, -182); gg.quadraticCurveTo(0, -158, 18, -182); gg.closePath(); }, 3.2);
  else tCurve(g, -16, -180, 0, -170, 16, -180, 3.8);
  const st = gg => { gg.moveTo(0, -206); gg.bezierCurveTo(-14, -220, -40, -214, -52, -196); gg.bezierCurveTo(-40, -200, -28, -196, -18, -190); gg.bezierCurveTo(-10, -186, -4, -190, 0, -194); gg.bezierCurveTo(4, -190, 10, -186, 18, -190); gg.bezierCurveTo(28, -196, 40, -200, 52, -196); gg.bezierCurveTo(40, -214, 14, -220, 0, -206); gg.closePath(); };
  tShape(g, D.stache, st); tShade(g, st, D.stacheS, gg => gg.rect(-60, -200, 120, 14));
  for (const [ex, ey, side, dr, tube] of eyes) {
    tTube(g, tube, 14, D.body, side > 0 ? D.bodyS : null);
    g.save(); g.translate(ex, ey);
    const shut = o.blink || o.happy > 1;
    tEllipse(g, 0, 0, 17, 18, shut ? D.body : TOON.white, 3.6);
    if (shut) tCurve(g, -13, 2, 0, o.happy > 1 ? -6 : 8, 13, 2, 3.6);
    else {
      const pdy = 6 + dr * 5 - (o.up || 0) * 8;
      g.fillStyle = TOON.ink; g.beginPath(); g.arc(look * 5 - side * 2, pdy, 7.5, 0, TAU); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(look * 5 - side * 2 - 2.5, pdy - 3, 2.4, 0, TAU); g.fill();
    }
    if (o.touched) tLine(g, [-side * 13, -20, side * 13, -13], 3.6);
    else tCurve(g, -13, -13, 0, -22, 13, -13, 3.6);
    g.restore();
  }
  l2End(g, hd2);
  g.restore();
}
K2CAST.dennis22 = { ...K2CAST.drawDennis, who: 'DENNIS', pivot: -200, handY: -18, box: [-170, -420, 170, 30] };
const drawDennisK = k2Wrap('dennis22', drawDennis22);
function dennisOpts(t) {
  const o = { mouth: mouthFor('DENNIS', t), blink: blinkAt(7, t), look: -1.2, happy: 1 };
  if (t < w2('L1', 'hi') + .5) { o.look = -.4; o.joy = Math.sin(Math.PI * clamp(t / .7)); o.hop = 34 * Math.abs(Math.sin(Math.PI * clamp(t / .35))); }                                                     // "Hi!" (to us and to Pip)
  if (t >= V.L2.t && t < V.L3.t) { o.look = -1.3; o.happy = 1; }
  if (t >= V.L3.t && t < V.L4.t) { o.look = 1.3; }                                               // to Rae
  if (t >= TL.SLURP && t < TL.ROLLIN + .4) { o.look = -.6; o.up = .4; }
  if (t >= V.L7.t && t < endOf('L7') + .5) { o.look = -1.3; o.blush = true; }
  if (t >= endOf('L7') && t < V.L8.t + .3) { o.happy = 2; o.blush = true; }                     // too sweet: eyes shut, a little smile
  if (t >= V.L8.t + .3 && t < TL.SLIDE) { o.look = 1.3; }
  if (t >= TL.SLIDE && t < TL.LAND) { o.look = -1.0; }
  if (t >= SH('BOX')[1]) { o.look = -1.3; o.happy = 1; }
  if (t >= V.L12.t) { o.joy = smooth(V.L12.t, V.L12.t + .25, t); o.happy = t < w2('L12', 'love') ? 1 : 2; o.blush = true; }
  if (t >= endOf('L12') + .3) { o.joy = 1 - smooth(endOf('L12') + .3, endOf('L12') + .7, t); o.happy = 1; o.look = -1.3; }
  if (t >= TL.FLY) { o.look = -1.6; o.up = .8; o.happy = 0; }
  if (t >= TL.BUTTON + .1) { o.joy = 1; o.happy = 2; o.blush = true; }                           // he loves it
  return o;
}

// ---------------------------------------------------------------- Rae: the mug, the box
const RMUG = .35;
function raeMug(t) {
  if (t >= SH('RAE_CU3')[1] - .1 && t < SH('BOXIN')[2]) return null;                            // both hands on the box
  const sip = (t0) => smooth(t0, t0 + .3, t) * (1 - smooth(t0 + .9, t0 + 1.2, t));
  return RMUG + .65 * Math.max(sip(endOf('L3') + .15), sip(endOf('L8') + .1), sip(endOf('L13') + .15));
}
const BOXH = { l: { x: -64, y: -48 }, r: { x: 40, y: -48 } }; // her hands under the box (local)
const BOX0 = { x: RX - 12 * u, y: CT - 160 };              // the box held up (world centre)
const BOXW = 236, BOXHT = 170;
function raeOpts(t) {
  const o = { expr: 'deadpan', look: -1.2, blink: blinkAt(1, t), mouth: mouthFor('RAE', t) };
  const m = raeMug(t); if (m != null) o.mug = m;
  if (t >= V.L3.t && t < endOf('L3')) { o.look = -1.0; o.expr = 'deadpan'; }
  if (t >= TL.SLURP && t < SH('MAGS_CU')[1]) { o.look = -.9; }
  if (t >= V.L8.t && t < SH('PULL')[1]) { o.look = -.6; o.expr = 'smirk'; }                    // "Respect."
  if (t >= SH('RAE_CU3')[1] - .1 && t < SH('BOXIN')[2]) {
    o.look = -1.1; o.expr = 'deadpan';
    const fl = smooth(TL.TOSS - .12, TL.TOSS + .05, t);                                          // the flick: both hands up and to the left
    o.reachL = { x: BOXH.l.x - 30 * fl, y: BOXH.l.y - 40 * fl }; o.reachR = { x: BOXH.r.x - 40 * fl, y: BOXH.r.y - 46 * fl };
  }
  if (t >= V.L13.t) { o.look = -1.1; o.expr = 'deadpan'; }
  if (t >= TL.FLY) { o.look = -1.4; o.expr = 'deadpan'; }
  if (t >= TL.BUTTON + .1) { o.look = 0; o.expr = 'smirk'; }
  return o;
}
function cardBox(g, w, h, crumple = 0) {                       // a cardboard box (centred), flaps up; crumple bends its edges in
  const j = (i) => crumple * (Math.sin(i * 12.9898) * 43758.5453 % 1) * 18;
  const b = gg => { gg.moveTo(-w / 2 + j(1), -h / 2 + j(2)); gg.lineTo(-w / 6, -h / 2 + j(3) * 1.4); gg.lineTo(w / 6, -h / 2 - j(4)); gg.lineTo(w / 2 - j(5), -h / 2 + j(6)); gg.lineTo(w / 2 + j(7), h / 2 - j(8)); gg.lineTo(0, h / 2 + j(9)); gg.lineTo(-w / 2 - j(10), h / 2 - j(11)); gg.closePath(); };
  tShape(g, BOXC.card, b, 3.4); tShade(g, b, BOXC.cardS, gg => gg.rect(w * .22, -h, w, h * 2));
  tShape(g, BOXC.card, gg => { gg.moveTo(-w / 2, -h / 2); gg.lineTo(-w / 2 - w * .12, -h / 2 - h * .22); gg.lineTo(-w * .05, -h / 2 - h * .2); gg.lineTo(-w * .05, -h / 2); gg.closePath(); }, 3);
  tShape(g, BOXC.cardS, gg => { gg.moveTo(w / 2, -h / 2); gg.lineTo(w / 2 + w * .12, -h / 2 - h * .22); gg.lineTo(w * .05, -h / 2 - h * .2); gg.lineTo(w * .05, -h / 2); gg.closePath(); }, 3);
  tShape(g, BOXC.tape, gg => gg.rect(-w * .07, -h / 2, w * .14, h), 2.2);
  if (crumple > .1) { g.save(); g.globalAlpha = crumple; tLine(g, [-w * .3, -h * .2, -w * .1, h * .1, -w * .25, h * .3], 2.4); tLine(g, [w * .25, -h * .3, w * .1, 0, w * .3, h * .25], 2.4); g.restore(); }
}
function boxPos(t) {                                           // world centre, rotation, squash of the box: held, flying, landed
  if (t < TL.TOSS) return { x: BOX0.x, y: BOX0.y + Math.sin(t * 3) * 3, r: 0, sq: 0 };
  if (t < TL.LAND) {
    const k = (t - TL.TOSS) / (TL.LAND - TL.TOSS), e = ease(k);
    return { x: lerp(BOX0.x - 30, HOLE.x, e), y: lerp(BOX0.y - 40, HOLE.y, e) - Math.sin(k * Math.PI) * 170, r: -k * TAU, sq: 0 };
  }
  const d = t - TL.LAND;
  return { x: HOLE.x + Math.sin(d * 47) * 9 * Math.exp(-d * 2.5), y: HOLE.y, r: Math.sin(d * 31) * .06 * Math.exp(-d * 3), sq: .22 * Math.exp(-d * 9) * Math.cos(d * 30) };
}
function drawBox(g, t) {
  if (t < SH('RAE_CU3')[1] - .1 || t >= SH('BOX')[1]) return;
  const p = boxPos(t);
  g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.scale(1 + p.sq, 1 - p.sq);
  cardBox(g, BOXW, BOXHT);
  if (t >= TL.LAND) {                                          // violet light leaks out of the seams, a paper corner sticks out
    const a = .6 + .4 * Math.sin(t * 11);
    g.save(); g.globalAlpha = a; g.strokeStyle = '#c99bff'; g.lineWidth = 5; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-BOXW / 2 + 8, BOXHT / 2 - 3); g.lineTo(BOXW / 2 - 8, BOXHT / 2 - 3); g.stroke();
    g.beginPath(); g.moveTo(-BOXW * .05, -BOXHT / 2 + 4); g.lineTo(BOXW * .05, -BOXHT / 2 + 4); g.stroke(); g.restore();
  }
  g.restore();
}

// ---------------------------------------------------------------- MAGS and his hologram: PREMIUM paper, $9.99, and it disappears
function mags22(g, x, y, s, o) { drawMags(g, x, y, s, o); }
K2CAST.mags22 = { ...K2CAST.drawMags };
const drawMags22 = k2Wrap('mags22', mags22);
const HOLO = { x0: 600, y0: 70, x1: 820, y1: 420 };
const holoOn = t => t >= V.L5.t - .1 && t < SH('MAGS_CU')[2];
function drawMagsHere(g, t) {
  tShape(g, '#3a2a6a', gg => gg.rect(MG.x - 8, -200, 16, MG.y + 204), 4);
  const glow = (t >= V.L5.t && t < endOf('L5') + .2) ? 70 : 26;
  drawMags22(g, MG.x, MG.y, MG.s, { talk: talkLevel('MAGS', t), glow });
}
function hologram(g, t) {
  if (!holoOn(t)) return;
  const a = V.L5.t - .1, k = smooth(a, a + .25, t), x0 = HOLO.x0, y0 = HOLO.y0, w = HOLO.x1 - x0, h = HOLO.y1 - y0;
  const gone = smooth(w2('L5', 'disappears') - .05, w2('L5', 'disappears') + .45, t);
  g.save(); g.globalAlpha = .9 * k;
  g.fillStyle = 'rgba(126,240,255,.14)'; g.beginPath(); g.moveTo(MG.x + 20, MAGSF); g.lineTo(x0, y0 + 20); g.lineTo(x0, y0 + h - 10); g.closePath(); g.fill();   // the beam
  g.translate(x0 + w / 2, y0 + h / 2); g.scale(lerp(.6, 1, k), lerp(.6, 1, k)); g.rotate(.03 + Math.sin(t * 2) * .012);
  tShape(g, '#2a6a8a', gg => gg.roundRect(-w / 2, -h / 2, w, h, 12), 4);
  signText(g, 'PREMIUM', 0, -h / 2 + 40, 30, '#ffe14d', 'center', 6);
  // the gold roll; at "disappears" it spins down into a little black dot
  g.save(); g.translate(0, 50); g.rotate(-.5 + gone * 8); g.scale(1 - gone * .95, 1 - gone * .95);
  g.scale(1.25, 1.25); drawRollLocal(g, PAPER.gold, 60); g.translate(0, 104); for (let i = 0; i < 3; i++) sparkle4(g, -40 + i * 40, -150 + (i % 2) * 20, 9, '#fff6cf', .9);
  g.restore();
  if (gone > .2) { g.globalAlpha = .9 * k * (1 - smooth(.7, 1, gone) * .3); tEllipse(g, 0, 18, 12 * gone, 12 * gone, '#06030e', 2); }
  g.save(); g.translate(w / 2 - 44, h / 2 - 48); g.rotate(-.2);
  tShape(g, '#ff4f5e', gg => gg.roundRect(-62, -26, 124, 52, 8), 3); signText(g, '$9.99', 0, 2, 30, '#ffffff', 'center', 5); g.restore();
  g.fillStyle = 'rgba(255,255,255,.10)'; for (let y = -h / 2 + 4; y < h / 2; y += 8) g.fillRect(-w / 2 + 3, y, w - 6, 3);   // scan lines
  g.restore();
}

// ---------------------------------------------------------------- the gift station on the counter front (frame 0: the bottom quarter)
function giftStation(g, t) {
  g.save(); g.translate(540, 1480); g.rotate(-.02);
  tShape(g, '#fbf7ff', gg => gg.roundRect(-190, -36, 380, 72, 12), 4);
  stripes(g, gg => gg.roundRect(-190, -36, 380, 72, 12), 'rgba(226,59,74,.18)', -190, -36, 190, 36, 26, 8);
  signText(g, 'FREE GIFT WRAP!', 0, 2, 40, '#e23b4a', 'center', 6);
  g.restore();
  const boxes = [[190, 1672, 150, 92, '#e23b4a', '#fff4f0'], [370, 1672, 120, 104, '#5fe3cc', '#ffd23f'], [560, 1672, 170, 88, '#ffd23f', '#e23b4a'], [760, 1672, 140, 100, '#a77bff', '#fff4f0'], [930, 1672, 120, 84, '#ff9a3d', '#fff4f0']];
  boxes.forEach(([x, yb, w, h, col, rib], i) => {
    const bob = i === 1 ? Math.sin(t * 3) * 2 : 0, b = gg => gg.roundRect(x - w / 2, yb - h + bob, w, h, 6);
    tShape(g, col, b, 4); tShade(g, b, 'rgba(0,0,0,.18)', gg => gg.rect(x + w * .22, yb - h - 10, w, h + 20));
    tShape(g, rib, gg => gg.rect(x - 10, yb - h + bob, 20, h), 2.6); tShape(g, rib, gg => gg.rect(x - w / 2, yb - h * .55 + bob, w, 18), 2.6);
    for (const sx of [-1, 1]) tShape(g, rib, gg => gg.ellipse(x + sx * 22, yb - h - 12 + bob, 24, 14, sx * .5, 0, TAU), 3);
    tEllipse(g, x, yb - h - 8 + bob, 10, 10, rib, 3);
  });
}
// ---------------------------------------------------------------- foreground (blurred, nearest plane): a tape dispenser, a ribbon spool, a soda can
function drawFG(g, t, n) {
  tShape(g, '#5b5f78', gg => { gg.moveTo(40, 1700); gg.lineTo(60, 1480); gg.quadraticCurveTo(160, 1400, 280, 1480); gg.lineTo(300, 1700); gg.closePath(); }, 6);
  tShape(g, '#c9e8ff', gg => gg.arc(170, 1520, 70, 0, TAU), 5); tShape(g, '#8a8fa8', gg => gg.arc(170, 1520, 26, 0, TAU), 4);
  tShape(g, '#ff4f9a', gg => gg.ellipse(560, 1620, 130, 80, 0, 0, TAU), 6); tShape(g, '#ffd23f', gg => gg.ellipse(560, 1620, 50, 30, 0, 0, TAU), 4);
  tShape(g, '#3fa4ff', gg => gg.roundRect(880, 1400, 150, 290, 26), 6);
  tShape(g, '#c9c2d6', gg => gg.ellipse(955, 1404, 75, 16, 0, 0, TAU), 4);
  tShape(g, '#ffffff', gg => gg.rect(880, 1500, 150, 40), 3);
}
const FG_OFF = new Set(['OPEN', 'HOLE', 'END']);
// transitions through an object: a sheet of wrapping paper across the lens over the cut
const WIPES = [[SH('MAGS_CU')[1], 1], [SH('PULL')[1], 0]];
function wipes(g, t) {
  for (const [b, side] of WIPES) {
    const k = (t - (b - .2)) / .4; if (k < 0 || k > 1) continue;
    const x = side ? lerp(-700, 1780, k) : lerp(1780, -700, k), y = 960 + Math.sin(k * Math.PI) * 120;
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.filter = 'blur(12px)'; g.translate(x, y); g.rotate(side ? .35 : -.35);
    const p = gg => gg.rect(-520, -1300, 1040, 2600);
    tShape(g, PAPER.red.base, p, 0); stripes(g, p, PAPER.red.stripe, -520, -1300, 520, 1300, 120, 34);
    g.restore();
  }
}

// ---------------------------------------------------------------- the BOX insert (screen space): crumple, wrap, bow
const BLUR = document.createElement('canvas'); BLUR.width = W; BLUR.height = H;
function boxInsert(g, t) {
  const b = BLUR.getContext('2d'); b.setTransform(1, 0, 0, 1, 0, 0); b.filter = 'blur(16px)'; b.drawImage(SC, 0, 0); b.filter = 'none';
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(BLUR, 0, 0); g.fillStyle = 'rgba(20,8,48,.35)'; g.fillRect(0, 0, W, H);
  const cr = smooth(TL.CRUMPLE, TL.CRUMPLE + .32, t), wrap = smooth(TL.CRUMPLE + .42, TL.CRUMPLE + .7, t);
  const bounce = t >= TL.CRUMPLE + .32 ? .08 * Math.exp(-(t - TL.CRUMPLE - .32) * 8) * Math.cos((t - TL.CRUMPLE - .32) * 28) : 0;
  const sc = lerp(1, .85, cr) * (1 + bounce), cx = 540, cy = 980, K = 3.6;
  // the glow behind it
  const gl = g.createRadialGradient(cx, cy, 40, cx, cy, 520); gl.addColorStop(0, `rgba(170,110,255,${.5 - .25 * cr})`); gl.addColorStop(1, 'rgba(170,110,255,0)');
  g.fillStyle = gl; g.fillRect(0, 0, W, H);
  g.translate(cx, cy); g.scale(sc * K, sc * K);
  if (wrap < 1) { g.save(); g.scale(1 + .1 * Math.sin(cr * Math.PI), 1 - .14 * Math.sin(cr * Math.PI)); cardBox(g, BOXW, BOXHT, cr); g.restore(); }
  if (wrap > 0) {                                              // the gold wrap sweeps over it from the left
    g.save(); g.beginPath(); g.rect(-BOXW / 2 - 20, -BOXHT / 2 - 60, (BOXW + 40) * wrap, BOXHT + 120); g.clip();
    drawCubeLocal(g, t, 0, 0, BOXW * .92, BOXHT * 1.4, false, 1); g.restore();
    if (wrap < 1) { const x = -BOXW / 2 - 20 + (BOXW + 40) * wrap; sparkle4(g, x, -20, 34, '#fff6cf', .95); sparkle4(g, x, 40, 18, '#ffe14d', .9); }
  }
  // the bow: Pip's sleeve comes in from the lower right and sticks it on
  const inn = smooth(TL.BOW - .32, TL.BOW, t), out = smooth(TL.BOW + .12, TL.BOW + .4, t), bowOn = t >= TL.BOW;
  const by = -BOXHT * 1.4 / 2 - 12;
  if (bowOn) { const pop = 1 + .25 * Math.exp(-(t - TL.BOW) * 10); g.save(); g.translate(0, by); g.scale(pop, pop); for (const sx of [-1, 1]) tShape(g, '#ff4f5e', gg => gg.ellipse(sx * 30, -8, 32, 20, sx * .5, 0, TAU), 2.6); tEllipse(g, 0, -4, 12, 12, '#c42a3a', 2.4); g.restore(); }
  g.restore();
  if (inn > 0 && out < 1) {                                    // screen space: sleeve + hand (the hand holds the bow until it sticks)
    const P = TOON.pip, k = inn * (1 - out), hx = lerp(1250, cx + 40, k), hy = lerp(1500, cy + by * sc * K + 40, k);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
    tTube(g, [1500, 1900, 1250, 1500, hx + 60, hy + 70], 120, P.shirt, P.shirtS);
    if (!bowOn) { g.save(); g.translate(hx - 30, hy - 30); g.scale(K * sc, K * sc); for (const sx of [-1, 1]) tShape(g, '#ff4f5e', gg => gg.ellipse(sx * 30, -8, 32, 20, sx * .5, 0, TAU), 2.6); tEllipse(g, 0, -4, 12, 12, '#c42a3a', 2.4); g.restore(); }
    tHand(g, hx, hy, 52, P.skin, P.skinS);
    g.restore();
  }
}

// ---------------------------------------------------------------- the button: the incident sign tears off the wall and flies into the gift
function flyingSign(g, t, cam) {
  if (t < TL.FLY || t > TL.BUTTON + .05) return;
  const far = plane(camAt(TL.FLY), ZD.far), P = plane(camAt(TL.FLY), 0);
  const [sx, sy] = toScr(far, BOARD.x, BOARD.y), x0 = (sx - P.ex) / P.Z, y0 = (sy - P.ey) / P.Z, s0 = far.Z / P.Z;
  const pp = pipPose(t), tx = pp.x, ty = pp.y - 122 * u;
  const wob = t < TL.FLY + .2 ? Math.sin((t - TL.FLY) * 70) * .06 : 0, k = ease(clamp((t - TL.FLY - .2) / (TL.BUTTON - TL.FLY - .2)));
  const x = lerp(x0, tx, k) + Math.sin(k * Math.PI) * 120, y = lerp(y0, ty, k) - Math.sin(k * Math.PI) * 80, sc = s0 * (1 - k * k * .95), rot = wob + k * k * 9;
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(sc, sc);
  tShape(g, '#fbf7ff', gg => gg.roundRect(-150, -52, 300, 104, 10), 4);
  tText(g, 'DAYS SINCE LAST INCIDENT', 0, -24, 19, TOON.ink);
  tShape(g, '#e23b4a', gg => gg.roundRect(-32, -5, 64, 46, 6), 3);
  tText(g, '0', 0, 20, 38, '#fff', '"Bungee"', 'center', 400);
  g.restore();
}

// ---------------------------------------------------------------- frame 0: the premise label
function premiseCard(g, t) {
  const a = 1 - smooth(SH('OPEN')[2] - .12, SH('OPEN')[2], t); if (a <= 0) return;
  const P = plane(camAt(t), 0), [hx, hy] = toScr(P, HOLE.x, HOLE.y - 170);
  g.save(); g.globalAlpha = a;
  const s = 'BLACK HOLE'; g.font = '400 60px "Bungee"'; const tw = g.measureText(s).width, y = Math.min(hy - 60, 640);
  g.fillStyle = 'rgba(18,10,42,.78)'; g.beginPath(); g.roundRect(hx - tw / 2 - 30, y - 54, tw + 60, 108, 26); g.fill();
  g.beginPath(); g.moveTo(hx - 22, y + 52); g.lineTo(hx + 22, y + 52); g.lineTo(hx, y + 80); g.closePath(); g.fill();
  signText(g, s, hx, y + 2, 60, '#c99bff', 'center', 10);
  g.restore();
}

// ---------------------------------------------------------------- light: emitters for the bloom, the cool top rim and the key falloff
const EM = document.createElement('canvas'); EM.width = W / 2; EM.height = H / 2; const em = EM.getContext('2d');
function emitters(cam, t) {
  em.setTransform(1, 0, 0, 1, 0, 0); em.clearRect(0, 0, EM.width, EM.height);
  const far = plane(cam, ZD.far), mid = plane(cam, ZD.mid), cast = plane(cam, 0);
  const at = (P) => em.setTransform(P.Z / 2, 0, 0, P.Z / 2, P.ex / 2, P.ey / 2);
  at(far); em.fillStyle = '#fff6d6'; for (const x of [120, 760]) { em.beginPath(); em.roundRect(x, 118, 200, 18, 9); em.fill(); }
  at(mid); lightsPath(t).forEach((p, i) => { if (i % 9 === 0) return; em.fillStyle = BULB[i % 5]; em.beginPath(); em.arc(p[0], p[1] + 12, 11, 0, TAU); em.fill(); });
  at(cast);
  em.fillStyle = '#ff6f8a'; em.beginPath(); em.arc(MG.x + 6 * mu, MAGSF, 22 * mu, 0, TAU); em.fill();       // MAGS's eye
  if (holeOn(t)) {
    const k = holeK(t); em.save(); em.translate(HOLE.x, HOLE.y); em.rotate(-.16);
    em.strokeStyle = '#ffb347'; em.lineWidth = 22 * k; em.globalAlpha = .55; em.beginPath(); em.ellipse(0, 0, 105 * k, 27 * k, 0, 0, TAU); em.stroke();
    em.strokeStyle = '#ffe0aa'; em.lineWidth = 6; em.globalAlpha = .7; em.beginPath(); em.arc(0, 0, HOLE.r * k + 5, 0, TAU); em.stroke(); em.restore(); em.globalAlpha = 1;
  }
  if (t >= TL.LAND && t < SH('BOX')[1]) { em.globalAlpha = .45; em.fillStyle = '#c99bff'; em.fillRect(HOLE.x - BOXW / 2, HOLE.y + BOXHT / 2 - 8, BOXW, 12); em.globalAlpha = 1; }
  if (t >= SH('BOX')[1]) { const p = pipPose(t); em.globalAlpha = .35; em.fillStyle = '#c99bff'; em.beginPath(); em.arc(p.x, p.y - 122 * u, 60, 0, TAU); em.fill(); em.globalAlpha = 1; }
  if (holoOn(t)) { em.globalAlpha = .3; em.fillStyle = '#7ef0ff'; em.fillRect(HOLO.x0, HOLO.y0, HOLO.x1 - HOLO.x0, HOLO.y1 - HOLO.y0); em.globalAlpha = 1; }
}
function bloom(g) {
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'lighter';
  g.filter = 'blur(7px)'; g.globalAlpha = .28; g.drawImage(EM, 0, 0, W, H);
  g.filter = 'blur(20px)'; g.globalAlpha = .2; g.drawImage(EM, 0, 0, W, H);
  g.restore();
}
const _k2Shade = k2Shade;
k2Shade = function (L, rx, ry, rw, rh, u2, side) {          // + a cool top rim (about 5 px, soft) and a warm key on top (as VM19)
  _k2Shade(L, rx, ry, rw, rh, u2, side);
  const Lt = k2Light(), lc = L.getContext('2d'), M = k2Layer(L, 1), mc = M.getContext('2d');
  const d1 = Lt.ink * u2 + .5, d2 = d1 + clamp(1.5 * u2, 4, 6);
  mc.setTransform(1, 0, 0, 1, 0, 0); mc.globalAlpha = 1; mc.globalCompositeOperation = 'source-over'; mc.clearRect(rx, ry, rw, rh);
  mc.drawImage(L, rx, ry, rw, rh, rx, ry, rw, rh);
  mc.globalCompositeOperation = 'source-in'; mc.fillStyle = '#d4e4ff'; mc.fillRect(rx, ry, rw, rh);
  mc.globalCompositeOperation = 'destination-out'; mc.drawImage(L, rx, ry, rw, rh, rx, ry + d2, rw, rh);
  mc.globalCompositeOperation = 'destination-in'; mc.drawImage(L, rx, ry, rw, rh, rx, ry + d1, rw, rh);
  const fo = mc.createLinearGradient(0, ry, 0, ry + rh); fo.addColorStop(0, 'rgba(0,0,0,1)'); fo.addColorStop(.3, 'rgba(0,0,0,.6)'); fo.addColorStop(.6, 'rgba(0,0,0,0)');
  mc.fillStyle = fo; mc.fillRect(rx, ry, rw, rh);
  lc.save(); lc.setTransform(1, 0, 0, 1, 0, 0); lc.globalAlpha = .28; lc.globalCompositeOperation = 'screen'; lc.drawImage(M, rx, ry, rw, rh, rx, ry, rw, rh);
  lc.globalAlpha = 1; lc.globalCompositeOperation = 'source-atop';
  const kf = lc.createLinearGradient(0, ry, 0, ry + rh); kf.addColorStop(0, 'rgba(255,236,210,.08)'); kf.addColorStop(.4, 'rgba(255,236,210,0)');
  lc.fillStyle = kf; lc.fillRect(rx, ry, rw, rh); lc.restore();
};
K2.LIGHT.vm.vig = .45; K2.LIGHT.vm.fall = .22;
const GRAIN = [0, 1, 2, 3].map(i => {
  const t = document.createElement('canvas'); t.width = t.height = 256; const g = t.getContext('2d'), im = g.createImageData(256, 256), r = mulberry32(2200 + i);
  for (let p = 0; p < im.data.length; p += 4) { const v = 128 + (r() - .5) * 120; im.data[p] = im.data[p + 1] = im.data[p + 2] = v; im.data[p + 3] = 255; }
  g.putImageData(im, 0, 0); return t;
});
function grain(g, t) {
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'overlay'; g.globalAlpha = .06;
  g.fillStyle = g.createPattern(GRAIN[Math.floor(t * 12) % 4], 'repeat'); g.fillRect(0, 0, W, H); g.restore();
}
// ---------------------------------------------------------------- signs are never cut by the frame edge (as VM19)
const signCache = {};
function signsIn(sh, zd, boxes) {
  const key = sh[0] + sh[1] + ':' + zd; if (signCache[key]) return signCache[key];
  const ok = boxes.map(b => {
    for (let i = 0; i <= 8; i++) {
      const P = plane(camAt(lerp(sh[1], sh[2] - 1e-3, i / 8)), zd); if (!P) return false;
      const [x0, y0] = toScr(P, b[0], b[1]), [x1, y1] = toScr(P, b[2], b[3]);
      const inside = x0 >= 4 && x1 <= W - 4 && y0 >= 4 && y1 <= H - 4, outside = x1 < 0 || x0 > W || y1 < 0 || y0 > H;
      if (!inside && !outside) return false;
    }
    return true;
  });
  return (signCache[key] = ok);
}
// ---------------------------------------------------------------- frame
function drawScene(t) {
  shotAt(t); const cam = camAt(t), tq = ON2(t); k2Tick(tq);
  c.setTransform(1, 0, 0, 1, 0, 0); c.filter = 'none'; c.fillStyle = '#2a1858'; c.fillRect(0, 0, W, H);
  const far = plane(cam, ZD.far), farOk = signsIn(cam.sh, ZD.far, FAR_SIGNS).slice();
  if (t >= TL.FLY) farOk[0] = false;                                                             // the sign has left the wall
  c.save(); c.setTransform(far.Z, 0, 0, far.Z, far.ex - FARPAD * far.Z, far.ey); c.filter = `blur(${Math.max(1.2, coc(cam, ZD.far)).toFixed(2)}px)`;
  c.drawImage(farFor(farOk), 0, 0); c.restore();
  const mid = plane(cam, ZD.mid);
  c.save(); setPlane(c, mid); c.filter = `blur(${Math.max(.6, coc(cam, ZD.mid)).toFixed(2)}px)`;
  drawMid(c, tq); c.restore();
  const P = plane(cam, 0); setPlane(c, P);
  if (K2.on) { K2.angle = 0; k2HookCtx(c); }
  drawMagsHere(c, tq);
  hologram(c, tq);
  drawRae22(c, RX, CT + Math.sin(tq * 1.7 + 1) * 1.5, S, raeOpts(tq));
  setPlane(c, P);
  drawPipHere(c, tq);
  setPlane(c, P);
  strips(c, tq);
  if (holeOn(tq)) drawHole(c, tq, HOLE.x, HOLE.y, holeK(tq));
  sheet(c, tq);
  bigRoll(c, tq);
  giftTag(c, tq);
  setPlane(c, P);
  c.setTransform(P.Z, 0, 0, P.Z, P.ex, P.ey);
  tShape(c, TOON.orange, gg => gg.rect(-420, CT, 420, 40), 5); tShape(c, TOON.orange, gg => gg.rect(W, CT, 420, 40), 5);
  c.fillStyle = '#3a2470'; c.fillRect(-420, CT + 42, 420, H); c.fillRect(W, CT + 42, 420, H);
  c.drawImage(STATIC.front, 0, CT);
  giftStation(c, tq);
  const dy = Math.abs(Math.sin(tq * 2.4)) * -4;
  const dO = dennisOpts(tq); drawDennisK(c, DX, DY + dy - (dO.hop || 0), DS, dO);
  setPlane(c, P);
  drawBox(c, tq);
  flyingSign(c, tq, cam);
  const fg = plane(cam, ZD.fg);
  if (fg && !FG_OFF.has(cam.n)) { const L = k2Layer(SC, 3), lc = L.getContext('2d'); lc.setTransform(1, 0, 0, 1, 0, 0); lc.clearRect(0, 0, W, H); lc.filter = 'none'; setPlane(lc, fg); drawFG(lc, tq, cam.n);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.filter = `blur(${Math.max(8, coc(cam, ZD.fg)).toFixed(1)}px)`; c.drawImage(L, 0, 0); c.restore(); }
  c.setTransform(1, 0, 0, 1, 0, 0);
  emitters(cam, tq); bloom(c);
  if (cam.n === 'BOX') boxInsert(c, tq);
  wipes(c, t);
  grain(c, t);
}
function plates(g, t) {                                       // a dark plate behind each caption (as VL19)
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
  OUT.drawImage(SC, 0, 0);
  premiseCard(OUT, t);
  plates(OUT, t); subtitle(OUT, t); endCard(OUT, t, 'vm');
}
window.render = render;

// ---------------------------------------------------------------- sound cues (natural sound: what we see)
window.EV = [
  { type: 'suck', t: 0, pan: .1, g: .45 },                                                         // frame 1: the hole pulls
  { type: 'space_swoosh', t: 0, pan: .1, g: .3 },
  { type: 'page', t: .05, pan: -.2, g: .5 },                                                       // the strip snaps taut
  { type: 'page', t: .88, pan: -.2, g: .4 },
  { type: 'whoosh', t: SH('HOLE')[1] - .05, pan: .1, g: .3 },                                      // the tag goes round
  { type: 'gulp', t: SH('HOLE')[2] - .2, pan: .1, g: .45 },                                        // and in
  { type: 'page', t: TL.COVER - .3, pan: -.1, g: .55 },                                            // the sheet
  { type: 'whoosh', t: TL.COVER - .25, pan: 0, g: .3 },
  { type: 'gulp', t: TL.SLURP, pan: .1, g: .8 },                                                   // slurped whole
  { type: 'whoosh', t: TL.THROW - .1, pan: 0, g: .35 },                                            // the throw
  { type: 'page', t: TL.THROW + .05, pan: .4, g: .5 },                                             // it unrolls along the counter
  { type: 'suck', t: TL.ROLLIN - .6, pan: .3, g: .5 },
  { type: 'gulp', t: TL.ROLLIN, pan: .1, g: .7 },
  { type: 'whoosh', t: WIPES[0][0] - .15, pan: .2, g: .3 },                                        // the paper across the lens
  { type: 'mags_servo', t: V.L5.t - .35, pan: 0, g: .6 },                                          // MAGS turns
  { type: 'holo', t: V.L5.t - .1, pan: .3, g: .5 },
  { type: 'teleport', t: w2('L5', 'disappears') - .05, pan: .3, g: .45 },                          // the holo roll vanishes
  { type: 'whoosh', t: WIPES[1][0] - .15, pan: -.2, g: .3 },
  { type: 'suck', t: TL.SLIDE - .3, pan: .1, g: .6 },                                              // the gold paper catches
  { type: 'page', t: TL.SLIDE, pan: -.1, g: .5 },
  { type: 'whoosh', t: TL.TOSS, pan: .4, g: .4 },                                                  // the toss
  { type: 'thud', t: TL.LAND, pan: .1, g: .8 },                                                    // the box lands over it
  { type: 'crumple', t: TL.CRUMPLE, pan: 0, g: .8 },
  { type: 'sparkle', t: TL.CRUMPLE + .45, pan: 0, g: .55 },                                        // the gold wrap
  { type: 'catch', t: TL.BOW, pan: .2, g: .5 },                                                    // the bow sticks
  { type: 'sparkle', t: w2('L11', 'tada') - .05, pan: -.2, g: .45 },
  { type: 'sip', t: endOf('L13') + .2, pan: .4, g: .35 },                                          // "Briefly." and a sip
  { type: 'rip', t: TL.FLY, pan: -.5, g: .6 },                                                     // the sign tears off the wall
  { type: 'whoosh', t: TL.FLY + .25, pan: -.3, g: .4 },
  { type: 'gulp', t: TL.BUTTON - .05, pan: -.2, g: .7 },                                           // into the gift
];

(async () => {
  try {
    await toonFonts('../channel/brand/fonts/');
    buildStore(); FAR = buildFar();
    if (typeof lintShots === 'function') lintShots(TL.SHOTS, CAM);
    render(0);
    window.READY = true;
  } catch (e) { window.INIT_ERROR = String(e && e.stack || e); }
})();

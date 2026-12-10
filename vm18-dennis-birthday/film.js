// Void Mart, episode 18: "Dennis's Birthday" (length_test: short). The night crew throws Dennis a birthday party built entirely from
// aisle 3: a yellow caution cone for a party hat, a cake of twelve milk cartons, a party horn. Pip toots it in his face: "Happy
// birthday, Dennis! All from aisle three!" Dennis, touched: "You guys... Is the cake milk?" "Twelve cartons! Make a wish!" Rae snaps
// a glow stick and plants it as the candle. Dennis breathes in, blows with everything he has: the glow stick keeps glowing and his
// cone hat flies off onto Pip's head. Rae: "It's a glow stick." MAGS prints a receipt down to the counter: "Party total: forty-two
// dollars! Paid by the birthday boy!" Dennis wilts. Rae taps her card on the register: "I got it." PAID. Dennis, in tears: "Best...
// birthday... ever." Pip, in the cone, toots the horn.
// Script: channel/scripts/VM18_dennis_birthday.md. Look 2 (TL.LOOK = 2, TL.ACT). Set: the store counter (vmkit.js buildStore).
// Camera/lighting upgrade (channel/CAMERA_LIGHTING.md): a pinhole camera with parallax over four depth planes (the back wall, the
// party decorations, the cast at the counter, blurred party props in front), drawings on 2s (12 fps) under a camera that moves every
// frame, a cool top rim and a key falloff on the cast, contact shadows, bloom on the lights, a vignette and a fixed-seed grain.
// Deterministic: render(t) draws frame t; window.EV lists the sound cues.
'use strict';
const cv = document.getElementById('c'), OUT = cv.getContext('2d', { alpha: false });
const SC = document.createElement('canvas'); SC.width = W; SC.height = H;
const c = SC.getContext('2d', { alpha: false });
const DUR = TL.DUR; window.DUR = DUR;
const V = Object.fromEntries(TL.VO.map(v => [v.id, v]));
const endOf = k => V[k].t + V[k].dur;
const smooth = (a, b, t) => ease(clamp((t - a) / (b - a)));
const lp = (p, q, k) => ({ x: lerp(p.x, q.x, k), y: lerp(p.y, q.y, k) });
const ON2 = t => Math.floor(t * 12 + 1e-6) / 12;              // drawings on 2s: the cast and the props hold each drawing for 2 frames

// ---------------------------------------------------------------- layout (store world, 1080 x 1920)
const S = 190, u = S / 100;
const PX = 280, RX = 860;                                     // Pip (left) and Rae (right), behind the counter
const DX = 540, DY = CT + 4, DS = 120, du = DS / 100;         // Dennis, sitting on the counter
const MG = { x: 540, y: 112, s: 170 };
const MAGSF = MG.y + 54 * MG.s / 100;
const SLOT = { x: MG.x + 10, y: MG.y + 84 * MG.s / 100 };     // the receipt comes out under the dome
const STICK = { x: 600, y0: CT - 132, y1: CT - 312 };         // the glow stick, planted in the top right carton
const READER = { x: 1010, y: CT - 40 };                       // the card reader on the register's side
function signText(g, s, x, y, size, col, align = 'center', lw = 8) {
  g.font = `400 ${size}px "Bungee"`; g.textAlign = align; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.lineWidth = lw; g.strokeStyle = TOON.ink; g.strokeText(s, x, y); g.fillStyle = col; g.fillText(s, x, y);
}

// ---------------------------------------------------------------- the pinhole camera: one world, four depth planes
// REF is the frame where every plane lines up (the opening's framing); f = zoom * distance stays constant, so a zoom is a dolly and
// near planes grow faster than far ones. A plane at depth zd (+ = behind the cast) is drawn with scale Z and offset e (screen px).
const REF = { x: 470, y: 1000 }, D0 = 1600, FOC = 1.65 * D0;
const ZD = { far: 420, mid: 140, cast: 0, fg: -300 };
function plane(cam, zd) {
  const Dc = FOC / cam.z, d = Dc + zd; if (d < 200) return null;
  const sz = FOC / d, k = (D0 + zd) / D0, Z = sz * k;
  return { Z, ex: 540 + sz * (REF.x * (1 - k) - cam.x), ey: 960 + sz * (REF.y * (1 - k) - cam.y), sz };
}
const setPlane = (g, P) => g.setTransform(P.Z, 0, 0, P.Z, P.ex, P.ey);
const toScr = (P, x, y) => [P.ex + x * P.Z, P.ey + y * P.Z];
function coc(cam, zd) {                                       // circle of confusion (px) of a plane, focused on the cast
  const a = plane(cam, zd), b = plane(cam, 0); if (!a) return 0;
  return Math.min(26, .8 * 27 * Math.abs(a.Z - b.Z) / Math.max(.6, b.Z));
}

// ---------------------------------------------------------------- cameras: [x, y, zoom at start, zoom at end]; .k = keyed moves
// framingOf/lintShots read [x, zoom at start]. Each line gets its own framing; the camera only moves for a reason (the dolly-in on
// the birthday, the push on the inhale, the tilt with the receipt, the pull-back for the end card) and holds on the laughs.
const CAM = {
  OPEN: [420, 1118, 1.74, 1.8],                               // frame 1: Pip toots the horn at Dennis in his cone hat, the cake
  DEN_CU: [540, 970, 3.2, 3.2],                               // "Is the cake milk?" (held)
  PIP_CU: [300, 1150, 2.3, 2.3],                              // "Twelve cartons! Make a wish!" (held; captions on the tablecloth)
  CRACK: [650, 1060, 3.0, 3.0],                               // INSERT: Rae's hand snaps the glow stick (it lights), follows it to the cake
  BLOW: [420, 1080, 1.5, 1.6],                                // the inhale (push), the blow, the cone onto Pip (held)
  RAE_CU: [820, 1116, 1.9, 1.9],                              // "It's a glow stick." (held; captions on the tablecloth)
  RECEIPT: [540, 262, 3.4, 1.75],                             // MAGS; tilt down with the receipt to Dennis (then held)
  RAE_PAY: [870, 1080, 1.8, 1.8],                             // "I got it." the card, PAID (held)
  END: [560, 1040, 1.4, 1.18],                                // "Best... birthday... ever." pull back for the card
};
CAM.CRACK.k = [[TL.CRACK + .45, { x: 650, y: 1060, z: 3.0 }], [TL.CRACK + .85, { x: 610, y: 1110, z: 2.7 }]];
CAM.BLOW.k = [[TL.INH - .05, { x: 420, y: 1080, z: 1.5 }], [TL.BLOW + .08, { x: 420, y: 1060, z: 1.6 }]];
CAM.RECEIPT.k = [[TL.PRINT + .35, { x: 540, y: 262, z: 3.4 }], [w2('L5', 'paid') - .12, { x: 690, y: 1110, z: 1.75 }]];
CAM.END.k = [[V.L7.t + .3, { x: 560, y: 1040, z: 1.4 }], [endOf('L7') - .1, { x: 540, y: 1000, z: 1.18 }]];
function w2(k, word) { const v = TL.W[k + ':' + word]; if (v == null) throw new Error('no word cue ' + k + ':' + word); return v; }
const shotOf = t => { for (const s of TL.SHOTS) if (t >= s[1] && t < s[2]) return s; return TL.SHOTS[TL.SHOTS.length - 1]; };
function camAt(t) {
  const sh = shotOf(t), n = sh[0], C = CAM[n], sk = (t - sh[1]) / Math.max(.01, sh[2] - sh[1]);
  if (C.k) {
    const [[ta, A], [tb, B]] = C.k, e = smooth(ta, tb, t);
    return { n, sh, x: lerp(A.x, B.x, e), y: lerp(A.y, B.y, e), z: lerp(A.z, B.z, e) };
  }
  return { n, sh, x: C[0], y: C[1], z: lerp(C[2], C[3], ease(clamp(sk))) };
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
  if (hide.includes(1)) wall(44, 310, 356, 430);                                                  // DAYS SINCE LAST INCIDENT
  if (hide.includes(2)) wall(774, 244, 986, 476);                                                 // EMPLOYEE OF THE MONTH
  if (hide.includes(3)) { g.fillStyle = '#4a2c8a'; g.fillRect(FARPAD + 488, 606, 104, 38); }      // STAFF ONLY
  if (hide.length) { g.save(); g.globalAlpha = .2; g.fillStyle = '#2a1858'; for (const i of hide) { const bx = FAR_SIGNS[i]; if (i !== 0) g.fillRect(FARPAD + bx[0] - 6, bx[1] - 6, bx[2] - bx[0] + 12, bx[3] - bx[1] + 12); } g.restore(); }
  if (hide.includes(0)) return b;
  // AISLE 3: the sign hung under the board (the party came from aisle 3)
  tLine(g, [FARPAD + 290, 428, FARPAD + 290, 604], 3); tLine(g, [FARPAD + 420, 428, FARPAD + 420, 604], 3);
  tShape(g, '#2f7bff', gg => gg.roundRect(FARPAD + 250, 598, 210, 92, 14), 4);
  tShape(g, '#fbf7ff', gg => gg.roundRect(FARPAD + 260, 608, 190, 72, 10), 0.01);
  tShape(g, '#2f7bff', gg => gg.roundRect(FARPAD + 266, 614, 178, 60, 8), 0.01);
  signText(g, 'AISLE 3', FARPAD + 355, 645, 40, '#ffffff', 'center', 7);
  return b;
}
// world boxes of lettering on the far plane (crop check): AISLE 3, the incident board, the employee frame, STAFF ONLY
const FAR_SIGNS = [[250, 598, 460, 690], [50, 320, 350, 424], [780, 250, 980, 470], [490, 610, 590, 640]];
const farCache = {};
const farFor = ok => { const hide = ok.map((v, i) => v ? -1 : i).filter(i => i >= 0), k = hide.join(','); return farCache[k] || (farCache[k] = buildFar(hide)); };

// ---------------------------------------------------------------- the party decorations (mid plane): the banner, streamers, balloons
const BANNER = 'HAPPY BIRTHDAY', BAN = { x0: 312, y: 470, w: 33 };
const TAGC = ['#ff5f7e', '#ffd23f', '#5fe3cc', '#b9a6ff', '#ff9a3d', '#7ef0ff'];
const MID_SIGNS = [[BAN.x0 - 8, BAN.y - 40, BAN.x0 + BANNER.length * BAN.w + 8, BAN.y + 52]];
function drawMid(g, t) {
  // crepe streamers draped from the ceiling
  const sw = Math.sin(t * 1.3) * 4;
  for (const [x0, x1, col, dip] of [[-60, 320, '#ff5f7e', 120], [300, 780, '#5fe3cc', 90], [760, 1140, '#ffd23f', 120]]) {
    g.save(); g.lineCap = 'round'; g.strokeStyle = TOON.ink; g.lineWidth = 15; g.beginPath(); g.moveTo(x0, 150); g.quadraticCurveTo((x0 + x1) / 2, 150 + dip * 2 + sw, x1, 150); g.stroke();
    g.strokeStyle = col; g.lineWidth = 9; g.stroke(); g.restore();
  }
  // the banner: price-tag letters on a string
  const x1 = BAN.x0 + BANNER.length * BAN.w;
  tLine(g, [BAN.x0 - 40, BAN.y - 46, BAN.x0, BAN.y - 30], 3); tLine(g, [x1, BAN.y - 30, x1 + 40, BAN.y - 46], 3);
  g.save(); g.strokeStyle = TOON.ink; g.lineWidth = 3; g.beginPath(); g.moveTo(BAN.x0, BAN.y - 30); g.quadraticCurveTo((BAN.x0 + x1) / 2, BAN.y - 18, x1, BAN.y - 30); g.stroke(); g.restore();
  for (let i = 0; i < BANNER.length; i++) {
    const ch = BANNER[i]; if (ch === ' ') continue;
    const x = BAN.x0 + i * BAN.w + BAN.w / 2, sag = 12 * Math.sin(Math.PI * (i + .5) / BANNER.length), rot = Math.sin(t * 1.7 + i) * .05;
    g.save(); g.translate(x, BAN.y - 26 + sag); g.rotate(rot);
    tShape(g, TAGC[i % 6], gg => { gg.moveTo(-14, 6); gg.lineTo(0, -4); gg.lineTo(14, 6); gg.lineTo(14, 56); gg.lineTo(-14, 56); gg.closePath(); }, 3);
    tEllipse(g, 0, 8, 3, 3, '#fbf7ff', 1.6);
    signText(g, ch, 0, 34, 24, '#ffffff', 'center', 5);
    g.restore();
  }
  // balloons tied to the shelf ends
  for (const [x, y, col, ph] of [[188, 610, '#ff5f7e', 0], [232, 572, '#ffd23f', 1.4], [852, 590, '#5fe3cc', 2.2], [898, 626, '#b9a6ff', 3.1]]) balloon(g, x + Math.sin(t * 1.1 + ph) * 5, y, 1, col, x < 540 ? 230 : 850, 760);
}
function balloon(g, x, y, k, col, sx, sy) {                   // a balloon at (x, y), its string down to (sx, sy)
  g.save(); g.strokeStyle = 'rgba(251,247,255,.7)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y + 52 * k); g.quadraticCurveTo(x + 14, (y + sy) / 2, sx, sy); g.stroke(); g.restore();
  tShape(g, col, gg => gg.ellipse(x, y, 40 * k, 50 * k, 0, 0, 6.2832), 3.6 * k);
  tShape(g, col, gg => { gg.moveTo(x - 7 * k, y + 56 * k); gg.lineTo(x, y + 47 * k); gg.lineTo(x + 7 * k, y + 56 * k); gg.closePath(); }, 2.4 * k);
  g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(x - 14 * k, y - 18 * k, 7 * k, 13 * k, -.5, 0, 6.2832); g.fill();
}

// ---------------------------------------------------------------- the counter front (cast plane), wider than the store, with a party tablecloth
function drawFront(g) {
  tShape(g, TOON.orange, gg => gg.rect(-420, CT, 420, 40), 5); tShape(g, TOON.orange, gg => gg.rect(W, CT, 420, 40), 5);
  g.fillStyle = '#3a2470'; g.fillRect(-420, CT + 42, 420, H); g.fillRect(W, CT + 42, 420, H);
  g.drawImage(STATIC.front, 0, CT);                           // the cast's contact shadows land on its lip (vmkit hook)
  // the tablecloth from aisle 3: pastel plastic with confetti, scalloped hem
  const y0 = CT + 40, y1 = CT + 600;
  const cloth = gg => { gg.moveTo(-430, y0); gg.lineTo(W + 430, y0); gg.lineTo(W + 430, y1); for (let x = W + 430; x > -430; x -= 60) gg.quadraticCurveTo(x - 30, y1 + 26, x - 60, y1); gg.closePath(); };
  tShape(g, '#ffd6ec', cloth, 4);
  tShade(g, cloth, '#f6bede', gg => { for (let x = -420; x < W + 420; x += 120) gg.rect(x, y0, 50, y1 - y0 + 30); });
  const r = mulberry32(18);
  for (let i = 0; i < 70; i++) { const x = -420 + r() * (W + 840), y = y0 + 18 + r() * (y1 - y0 - 20); g.fillStyle = TAGC[i % 6]; g.save(); g.translate(x, y); g.rotate(r() * 3); g.fillRect(-6, -3, 12, 6); g.restore(); }
}

// ---------------------------------------------------------------- props: the cake of milk cartons, the glow stick, the cone, the horn
function carton(g, x, yb) {
  const body = gg => gg.rect(x - 16, yb - 40, 32, 40);
  tShape(g, '#5aa9ff', gg => { gg.moveTo(x - 16, yb - 40); gg.lineTo(x - 8, yb - 54); gg.lineTo(x + 8, yb - 54); gg.lineTo(x + 16, yb - 40); gg.closePath(); }, 2.6);
  tShape(g, '#fbf7ff', body, 2.6); tShade(g, body, '#d9d6ea', gg => gg.rect(x + 6, yb - 42, 12, 44));
  tShape(g, '#5aa9ff', gg => gg.rect(x - 16, yb - 26, 32, 10), 1.6);
}
const CAKE = [[-2, -1, 0, 1, 2], [-1.5, -.5, .5, 1.5], [-1, 0, 1]];
function drawCake(g) {
  if (K2.on) k2Contact(g, DX, CT, 104, 12, k2Light().contact);
  CAKE.forEach((row, r) => row.forEach(i => carton(g, DX + i * 34, CT - r * 44)));
}
const GLOW = '#ff3cf0', GLOW_DARK = '#76306f';             // the glow stick: dark magenta until the snap, then hot magenta
function glowStick(g, x, ya, yb, lit, bend = 0) {             // from (x, ya) to (x, yb); bend > 0 kinks it in the middle
  const mx = x + bend * 40, my = (ya + yb) / 2;
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  g.strokeStyle = TOON.ink; g.lineWidth = 45; g.beginPath(); g.moveTo(x, ya); g.lineTo(mx, my); g.lineTo(x, yb); g.stroke();
  g.strokeStyle = lit ? GLOW : GLOW_DARK; g.lineWidth = 27; g.stroke();
  if (lit) { g.strokeStyle = '#ffffff'; g.lineWidth = 10; g.beginPath(); g.moveTo(x, ya + 4); g.lineTo(mx, my); g.lineTo(x, yb - 4); g.stroke(); }
  else { g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 6; g.beginPath(); g.moveTo(x - 6, ya + 8); g.lineTo(mx - 6, my); g.stroke(); }
  g.restore();
}
function cone(g, x, y, k, rot = 0) {                          // the yellow caution cone (base centre at x, y; k = scale)
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(k, k);
  const body = gg => { gg.moveTo(-34, 0); gg.lineTo(-5, -112); gg.quadraticCurveTo(0, -119, 5, -112); gg.lineTo(34, 0); gg.closePath(); };
  tShape(g, '#ffd23f', body, 3.6);
  tShade(g, body, '#e3a817', gg => gg.rect(12, -130, 40, 140));
  tShade(g, body, '#2a1a3a', gg => { gg.rect(-40, -66, 80, 14); gg.rect(-40, -30, 80, 12); });
  tShape(g, null, body, 3.6);
  tShape(g, '#ffd23f', gg => gg.ellipse(0, 0, 42, 8, 0, 0, 6.2832), 3.2);
  g.restore();
}
// the party horn (local rig units; from the mouthpiece m along +x; u = 0 curled .. 1 unrolled)
function horn(g, mx, my, ang, un) {
  g.save(); g.translate(mx, my); g.rotate(ang);
  tShape(g, '#ffd23f', gg => gg.roundRect(-4, -5, 22, 10, 4), 2.6);
  const L = 20 + 92 * un, pts = [16, 0];
  for (let i = 1; i <= 12; i++) { const s = i / 12, d = 16 + L * s; pts.push(d, -Math.sin(s * Math.PI) * 6 * un); }
  if (un < .98) {                                              // the rest is still rolled up at the end
    const r = 6 + 9 * (1 - un), ex = pts[pts.length - 2];
    tShape(g, '#ff4fa3', gg => gg.arc(ex + r * .6, -r, r, 0, 6.2832), 2.6);
    g.save(); g.strokeStyle = '#ffd23f'; g.lineWidth = 2.4; g.beginPath(); g.arc(ex + r * .6, -r, r * .55, .3, 5.5); g.stroke(); g.restore();
  }
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  g.strokeStyle = TOON.ink; g.lineWidth = 15; g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); g.stroke();
  g.strokeStyle = '#ff4fa3'; g.lineWidth = 9; g.stroke();
  g.strokeStyle = '#ffd23f'; g.lineWidth = 9; g.setLineDash([6, 10]); g.stroke(); g.restore();
  if (un > .9) for (let i = 0; i < 3; i++) { const a = -.5 + i * .5; tLine(g, [pts[pts.length - 2] + 8 + Math.cos(a) * 6, Math.sin(a) * 10, pts[pts.length - 2] + 8 + Math.cos(a) * 20, Math.sin(a) * 26], 3); }   // toot lines
  g.restore();
}
const tootAt = t => Math.max(0, ...[TL.HORN0, TL.HORN1].map(h => { const k = (t - h) / .42; return k < 0 || k > 1 ? 0 : Math.min(1, Math.sin(Math.PI * k) * 1.6); }));
const hornInMouth = t => t < V.L1.t - .06 || (t >= TL.HORN1 - .25 && t < TL.HORN1 + .55);

// ---------------------------------------------------------------- Pip: the rig, plus the horn in her raised hand and (later) the cone
function pip18(g, x, y, s, o) {
  drawPip2(g, x, y, s, o);                                    // inside the Look 2 wrapper (K2.busy): the plain rig
  g.save(); g.translate(x, y); g.scale(s / 100, s / 100);
  const L = o.l2 || {}, py = -128, ct = Math.cos(L.tilt || 0), st = Math.sin(L.tilt || 0);
  const head = (hx, hy) => [ct * hx - st * (hy - py) + (L.hx || 0), st * hx + ct * (hy - py) + (L.hy || 0) + py];
  const wv = o.wavePhase != null ? Math.sin(o.wavePhase) * 7 : 0, hand = [91 + wv * 1.2, -176];
  if (o.horn) {
    const m = o.horn.mouth ? head(14, -149) : [hand[0] - 26, hand[1] + 4];
    horn(g, m[0], m[1], o.horn.mouth ? -.22 : -.5, o.horn.un);
    tHand(g, hand[0], hand[1], 10, TOON.pip.skin, TOON.pip.skinS, true);
  }
  if (o.cone) { const h = head(o.cone.dx || 6, -240); cone(g, h[0], h[1], .64, (L.tilt || 0) + (o.cone.rot || .18)); }
  g.restore();
}
K2CAST.pip18 = K2CAST.drawPip2;
const drawPip18 = k2Wrap('pip18', pip18);
const pipHasCone = t => t >= TL.LAND;
function pipOpts(t) {
  const o = { expr: 'grin', mouth: mouthFor('PIP', t), blink: blinkAt(3, t), look: 1.6, wave: true, wavePhase: null };
  o.horn = { mouth: hornInMouth(t), un: tootAt(t) };
  if (t >= V.L1.t && t < endOf('L1')) o.wavePhase = (t - V.L1.t) * 7;                     // the horn waves with "Happy birthday"
  if (t >= w2('L3', 'make') - .1 && t < endOf('L3')) o.wavePhase = (t - V.L3.t) * 9;      // "Make a wish!"
  if (t >= V.L3.t - .1 && t < endOf('L3') + .2) o.look = 1.2;
  if (t >= TL.CRACK - .2 && t < TL.BLOW) o.look = 1.4;                                    // watching the candle
  if (t >= TL.BLOW + .1 && t < TL.LAND) { o.look = .6; o.expr = 'gasp'; }               // something is coming at her
  if (t >= TL.LAND) { o.cone = { rot: .22 + .3 * Math.exp(-(t - TL.LAND) * 6) * Math.cos((t - TL.LAND) * 26) }; o.expr = t < TL.LAND + .8 ? 'gasp' : 'grin'; o.look = 1.2; }
  if (t >= V.L4.t && t < endOf('L4') + .2) { o.look = 2; o.expr = 'sheepish'; }
  if (t >= V.L5.t && t < TL.DROP) { o.look = 0; o.expr = 'grin'; }
  if (t >= TL.DROP && t < V.L6.t) { o.look = 1.4; o.expr = 'worried'; }
  if (t >= V.L6.t) { o.look = 2; o.expr = 'grin'; }
  if (t >= V.L7.t) { o.look = 1.5; o.expr = t < endOf('L7') ? 'sad' : 'grin'; }           // moved
  if (t >= TL.HORN1 - .3) { o.look = 1.4; o.expr = 'grin'; }
  return o;
}

// ---------------------------------------------------------------- Dennis (as in VM5/VM9: stalks, moustache, cap) with the party face
function drawDennis18(g, x, y, s, o = {}) {
  const D = { body: '#8fd65a', bodyS: '#62ad38', belly: '#c6f29c', spot: '#6db33f', stache: '#7a4e2c', stacheS: '#5a3720', cap: '#e23b4a', capS: '#b52634', panel: '#fbf7ff' };
  const puff = o.puff || 0, blow = o.blow || 0;
  g.save(); g.translate(x, y); g.scale(s / 100, s / 100);
  g.save(); g.scale(1 + .07 * puff - .03 * blow, 1 + .04 * puff - .02 * blow);             // the inhale fills him out
  const topY = -268, look = o.look ?? 0, L = o.l2 || {};
  const hd = l2Head(g, o, -200);
  const eyes = [];
  for (const side of [-1, 1]) {
    const dr = (side < 0 ? o.droopL : o.droopR) || 0, a = side * dr * 2.25 + side * blow * .5;   // the blow flings the stalks back
    const rot = (px, py) => [side * 34 + Math.cos(a) * px - Math.sin(a) * py, topY + Math.sin(a) * px + Math.cos(a) * py];
    const p1 = rot(side * 6, -32), p2 = rot(side * 18, -66), pe = rot(side * 20, -76);
    eyes.push([pe[0], pe[1], side, dr, [side * 34, topY, p1[0], p1[1], p2[0], p2[1]]]);
  }
  l2End(g, hd);
  const body = gg => { gg.moveTo(-118, 2); gg.bezierCurveTo(-122, -90, -100, -190, -70, -246); gg.bezierCurveTo(-50, -284, 50, -284, 70, -246); gg.bezierCurveTo(100, -190, 122, -90, 118, 2); gg.closePath(); };
  // stubby arms at his sides (behind the body's edge), or up in joy
  const joy = o.joy || 0;
  g.save(); g.scale(1 / (1 + .07 * puff - .03 * blow), 1 / (1 + .04 * puff - .02 * blow));   // the arms stay on the shoulder joints (only the body fills out)
  tTube(g, [-104, -60, -112 - 18 * joy, -30 - 70 * joy, -104 - 26 * joy, -12 - 130 * joy], 24, D.body);
  tTube(g, [104, -60, 112 + 18 * joy, -30 - 70 * joy, 104 + 26 * joy, -12 - 130 * joy], 24, D.body, D.bodyS);
  g.restore();
  tShape(g, D.body, body);
  tShade(g, body, D.bodyS, gg => { gg.moveTo(60, -270); gg.bezierCurveTo(100, -190, 112, -90, 100, 10); gg.lineTo(140, 10); gg.lineTo(140, -270); gg.closePath(); });
  tShade(g, body, D.belly, gg => gg.ellipse(-4, -70, 70, 110, 0, 0, 6.2832));
  for (const [px, py, r] of [[-82, -150, 9], [-92, -110, 6], [76, -176, 7], [88, -128, 10], [-60, -222, 6], [54, -236, 5]]) { g.fillStyle = D.spot; g.beginPath(); g.ellipse(px, py, r * 1.2, r, .3, 0, 6.2832); g.fill(); }
  tCurve(g, -96, -120, -92, -170, -68, -214, 4, 'rgba(255,255,255,.75)');
  tShape(g, null, body);
  const hd2 = l2Head(g, o, -200);
  // the cap, and on it (until he blows it off) the cone
  const crown = gg => { gg.moveTo(-46, -252); gg.bezierCurveTo(-46, -300, 46, -300, 46, -252); gg.closePath(); };
  tShape(g, D.cap, crown); tShade(g, crown, D.capS, gg => gg.rect(20, -300, 40, 60));
  tShape(g, D.panel, gg => { gg.moveTo(-24, -253); gg.bezierCurveTo(-24, -290, 24, -290, 24, -253); gg.closePath(); }, 3);
  tEllipse(g, 0, -269, 11, 11, TOON.orange, 3); tText(g, 'D', 0, -268, 15, TOON.white);
  tShape(g, D.capS, gg => { gg.moveTo(-54, -252); gg.quadraticCurveTo(0, -236, 54, -252); gg.quadraticCurveTo(0, -246, -54, -252); gg.closePath(); }, 3.6);
  if (o.cone) cone(g, 0, -284, 1.05, -.05);
  // cheeks when he holds his breath
  if (puff > .05) for (const sx of [-1, 1]) tShape(g, '#a6e472', gg => gg.ellipse(sx * 40, -184, 20 * puff + 6, 16 * puff + 5, 0, 0, 6.2832), 3);
  // the mouth: talking, blowing (an O), puffed shut, a happy grin, or flat/sad
  const ma = o.mouth && o.mouth.a > .06 ? o.mouth.a : 0, sad = o.sad || 0;
  if (blow > .1) tEllipse(g, 0, -176, 7 + 3 * blow, 8 + 4 * blow, '#3a1a20', 3.2);
  else if (puff > .3) tCurve(g, -8, -177, 0, -174, 8, -177, 3.8);
  else if (ma) tEllipse(g, 0, -176, 10 + ma * 6, 4 + ma * 12, '#3a1a20', 3.2);
  else if (o.happy) tShape(g, '#3a1a20', gg => { gg.moveTo(-18, -182); gg.quadraticCurveTo(0, -158, 18, -182); gg.closePath(); }, 3.2);
  else if (sad > .5 || o.squint) tCurve(g, -16, -172, 0, -180, 16, -172, 3.8);
  else tCurve(g, -16, -180, 0, -170, 16, -180, 3.8);
  const st = gg => { gg.moveTo(0, -206); gg.bezierCurveTo(-14, -220, -40, -214, -52, -196); gg.bezierCurveTo(-40, -200, -28, -196, -18, -190); gg.bezierCurveTo(-10, -186, -4, -190, 0, -194); gg.bezierCurveTo(4, -190, 10, -186, 18, -190); gg.bezierCurveTo(28, -196, 40, -200, 52, -196); gg.bezierCurveTo(40, -214, 14, -220, 0, -206); gg.closePath(); };
  g.save(); if (blow > .1) { g.translate(0, -200); g.scale(1, 1 + .25 * blow); g.translate(0, 200); }
  tShape(g, D.stache, st); tShade(g, st, D.stacheS, gg => gg.rect(-60, -200, 120, 14)); g.restore();
  // the stalks and eyes
  for (const [ex, ey, side, dr, tube] of eyes) {
    tTube(g, tube, 14, D.body, side > 0 ? D.bodyS : null);   // eye stalks (head features, not sleeves: under the audit's 15-unit arm width)
    g.save(); g.translate(ex, ey);
    const shut = o.blink || puff > .5 || o.happy > 1;
    tEllipse(g, 0, 0, 17, 18, shut ? D.body : TOON.white, 3.6);
    if (shut) tCurve(g, -13, 2, 0, o.happy > 1 ? -6 : 8, 13, 2, 3.6);
    else {
      const pdy = 6 + dr * 5 - (o.up || 0) * 8;
      g.fillStyle = TOON.ink; g.beginPath(); g.arc(look * 5 - side * 2, pdy, 7.5, 0, 6.2832); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(look * 5 - side * 2 - 2.5, pdy - 3, 2.4, 0, 6.2832); g.fill();
      if (o.tears) { g.fillStyle = 'rgba(160,230,255,.75)'; g.beginPath(); g.ellipse(0, 12, 14, 5 * o.tears, 0, 0, Math.PI); g.fill(); }
    }
    if (sad > .5 || dr > .3) tLine(g, [-side * 14, -12, side * 12, -20], 3.6);
    else if (o.touched) tLine(g, [-side * 13, -20, side * 13, -13], 3.6);                 // brows up in the middle: moved
    else tCurve(g, -13, -13, 0, -22, 13, -13, 3.6);
    if (o.tears > .5) {                                                                     // tears down the stalks
      const k = (o.tearPh || 0) % 1;
      tShape(g, '#a8e8ff', gg => gg.ellipse(side * 6, 22 + k * 40, 5, 7, 0, 0, 6.2832), 2);
    }
    g.restore();
  }
  l2End(g, hd2);
  g.restore(); g.restore();
}
K2CAST.dennis18 = { ...K2CAST.drawDennis, who: 'DENNIS', pivot: -200, handY: -18, box: [-170, -420, 170, 30] };
const drawDennisK = k2Wrap('dennis18', drawDennis18);
function dennisOpts(t) {
  const o = { mouth: mouthFor('DENNIS', t), blink: blinkAt(7, t), look: -1.2, cone: t < TL.BLOW + .04 };
  if (t < V.L1.t + .1) { o.squint = true; o.look = -1.6; }                                   // the horn in his face
  else if (t < V.L2.t - .1) { o.happy = 1; o.look = -1.4; o.up = .4; }
  if (t >= V.L2.t - .1 && t < w2('L2', 'is') - .1) { o.touched = true; o.tears = .7; o.look = 0; }   // "You guys..."
  if (t >= w2('L2', 'is') - .1 && t < endOf('L2') + .4) { o.look = .2; o.squint = true; }  // "Is the cake milk?" (down at it)
  if (t >= V.L3.t - .1 && t < TL.CRACK - .2) { o.look = -1.4; o.happy = 1; }
  if (t >= TL.CRACK - .2 && t < TL.INH) { o.look = 1.2; }
  if (t >= TL.INH && t < TL.BLOW) o.puff = smooth(TL.INH, TL.INH + .3, t);               // in ...
  if (t >= TL.BLOW && t < TL.BLOW + .55) { o.blow = 1 - smooth(TL.BLOW + .3, TL.BLOW + .55, t); o.look = 0; }
  if (t >= TL.BLOW + .55 && t < V.L5.t) { o.look = .4; o.sad = 1; o.droopL = .15; o.droopR = .15; }   // still glowing
  if (t >= V.L5.t && t < TL.DROP) { o.look = 0; o.up = 1; o.happy = t < w2('L5', 'paid') ? 1 : 0; }
  if (t >= TL.DROP && t < TL.PAID) { o.look = 1; o.sad = 1; o.droopL = .45; o.droopR = .45; }  // billed on his birthday
  if (t >= TL.PAID && t < V.L7.t) { o.look = 1.4; o.touched = true; o.tears = .6; }
  if (t >= V.L7.t) { o.look = 0; o.touched = true; o.tears = 1; o.tearPh = t * 1.6; }
  if (t >= w2('L7', 'ever') - .1) o.joy = smooth(w2('L7', 'ever') - .1, w2('L7', 'ever') + .2, t);
  if (t >= endOf('L7') + .1) { o.happy = 2; o.tears = 1; }
  return o;
}

// ---------------------------------------------------------------- Rae: the glow stick (left hand), the card (right hand)
function stickInHand(t, hx, hy) {                             // the stick's ends in her hand (for the drawing and the glow)
  if (t < TL.CRACK + .45) { const rot = -.42 * (1 - smooth(TL.CRACK + .45, TL.CRACK + .8, t)), s = Math.sin(rot), c = Math.cos(rot);
    return { rot, a: [hx + 120 * s, hy - 120 * c], b: [hx - 120 * s, hy + 120 * c] }; }
  return { rot: 0, a: [hx, hy - 90], b: [hx, hy + 90] };
}
const RREST = { x: -8, y: -23 };
const loc = (x, y) => ({ x: (x - RX) / u, y: (y - CT) / u });
const SNAP = loc(650, CT - 236), PLANT = loc(STICK.x + 6, (STICK.y0 + STICK.y1) / 2), TAP = loc(READER.x, READER.y - 6);
function raeLeft(t) {
  const a = TL.CRACK - .5, b = TL.CRACK + .45, c2 = TL.CRACK + .85, d = TL.CRACK + 1.25;
  if (t < a || t > d + .3) return null;
  let p = lp(RREST, SNAP, smooth(a, a + .3, t));
  if (t >= b) p = lp(SNAP, PLANT, smooth(b, c2, t));
  if (t >= c2 + .1) p = lp(PLANT, RREST, smooth(c2 + .1, d, t));
  return p;
}
function raeRight(t) {
  const a = TL.CARD - .35, b = TL.CARD + .55;
  if (t < a || t > b + .3) return null;
  const card = loc(READER.x - 30, READER.y - 70);
  let p = lp({ x: 30, y: -24 }, card, smooth(a, a + .25, t));
  if (t >= TL.CARD - .08) p = lp(card, TAP, smooth(TL.CARD - .08, TL.CARD + .02, t));
  if (t >= TL.PAID) p = lp(TAP, { x: 30, y: -24 }, smooth(TL.PAID, b, t));
  return p;
}
function raeOpts(t) {
  const o = { expr: 'deadpan', look: -1.4, blink: blinkAt(1, t), mouth: mouthFor('RAE', t), scanner: false };
  if (t >= TL.CRACK - .5 && t < TL.CRACK + 1.3) o.look = -1.8;
  if (t >= TL.BLOW && t < V.L4.t) { o.look = -1.6; o.expr = 'annoyed'; }
  if (t >= V.L4.t) { o.look = -1.5; o.expr = 'deadpan'; }
  if (t >= V.L5.t) { o.look = -.6; }
  if (t >= TL.DROP) { o.look = -1.8; o.expr = 'sigh'; }
  if (t >= V.L6.t) { o.look = -1.6; o.expr = 'deadpan'; }
  if (t >= TL.CARD - .3 && t < TL.PAID + .2) o.look = 1.6;                                // at the reader
  if (t >= V.L7.t) { o.look = -1.6; o.expr = 'deadpan'; }
  const l = raeLeft(t), r = raeRight(t);
  if (l) o.reachL = l; if (r) o.reachR = r;
  return o;
}
function drawRaeHere(g, t) {
  const o = raeOpts(t), y = CT + Math.sin(t * 1.7 + 1) * 1.5;
  drawRae2(g, RX, y, S, o);
  const l = raeLeft(t);
  if (l && t < TL.CRACK + .95) {                              // the stick in her left hand (snapped and lit at CRACK)
    const hx = RX + l.x * u, hy = y + l.y * u, lit = t >= TL.CRACK, bend = t >= TL.CRACK - .12 && t < TL.CRACK ? 1 : 0;
    const p = stickInHand(t, hx, hy);
    if (t < TL.CRACK + .45) { g.save(); g.translate(hx, hy); g.rotate(p.rot); glowStick(g, 0, -120, 120, lit, bend); g.restore(); }
    else glowStick(g, hx, hy - 90, hy + 90, true);
    tHand(g, hx, hy, 9.5 * u, TOON.rae.skin, TOON.rae.skinS);
  }
  const r = raeRight(t);
  if (r && t < TL.PAID + .4) {                                // the card
    const hx = RX + r.x * u, hy = y + r.y * u;
    tShape(g, '#5fe3cc', gg => gg.roundRect(hx - 6, hy - 44, 40, 28, 4), 3); tShape(g, '#ffd23f', gg => gg.rect(hx + 2, hy - 38, 10, 8), 1.6);
    tHand(g, hx, hy, 9.5 * u, TOON.rae.skin, TOON.rae.skinS);
  }
}

// ---------------------------------------------------------------- the register ($0.00 -> $42.00 -> PAID) and the card reader
function drawRegister18(g, t) {
  if (K2.on) k2Contact(g, 975, CT, 92, 12, k2Light().contact * .8);
  tShape(g, '#5b5f78', gg => gg.roundRect(900, CT - 110, 150, 110, 10), 4);
  tShape(g, '#1a2a3a', gg => gg.roundRect(916, CT - 96, 118, 50, 6), 3);
  const s = t >= TL.PAID ? 'PAID' : t >= TL.PRINT + .2 ? '$42.00' : '$0.00', col = t >= TL.PAID ? '#8dff7a' : '#7ef0ff';
  const pop = t >= TL.PAID ? 1 + .25 * Math.exp(-(t - TL.PAID) * 8) : 1;
  g.save(); g.translate(975, CT - 70); g.scale(pop, pop); tText(g, s, 0, 0, s.length > 5 ? 22 : 26, col, '"Bungee"', 'center', 400); g.restore();
  tShape(g, '#3a3e58', gg => gg.roundRect(READER.x - 26, READER.y - 6, 52, 46, 6), 3);
  const lit = t >= TL.PAID && t < TL.PAID + .6;
  tShape(g, lit ? '#8dff7a' : '#2a3a2a', gg => gg.roundRect(READER.x - 16, READER.y + 2, 32, 10, 3), 2);
}

// ---------------------------------------------------------------- MAGS, and the receipt down to the counter
function drawMagsHere(g, t) {
  tShape(g, '#3a2a6a', gg => gg.rect(MG.x - 8, -200, 16, MG.y + 204), 4);
  const glow = t >= V.L5.t && t < endOf('L5') + .3 ? 70 : 26;
  drawMags(g, MG.x, MG.y, MG.s, { talk: talkLevel('MAGS', t), glow });
}
function receiptPath(t) {                                    // centre line of the paper, slot to tip
  if (t < TL.PRINT) return null;
  const k = smooth(TL.PRINT, TL.DROP, t), tipY = lerp(SLOT.y, CT - 6, k), pts = [];
  for (let y = SLOT.y; y <= tipY; y += 24) {
    const f = (y - SLOT.y) / (CT - SLOT.y), x = SLOT.x + 170 * Math.sin(Math.min(1, f * 1.6) * Math.PI / 2) + Math.sin(y * .02 + t * 3) * 6 * f;
    pts.push([x, y]);
  }
  pts.push([pts[pts.length - 1][0], tipY]);
  return pts;
}
function drawReceipt(g, t) {
  const P = receiptPath(t); if (!P || P.length < 2) return;
  g.save(); g.lineJoin = 'round'; g.lineCap = 'butt';
  const line = () => { g.beginPath(); g.moveTo(P[0][0], P[0][1]); for (const p of P) g.lineTo(p[0], p[1]); };
  line(); g.strokeStyle = TOON.ink; g.lineWidth = 40; g.stroke();
  line(); g.strokeStyle = '#fbf7ff'; g.lineWidth = 32; g.stroke();
  g.setLineDash([10, 14]); line(); g.strokeStyle = '#8a86a6'; g.lineWidth = 3; g.stroke();
  g.restore();
  if (t >= TL.DROP) {                                         // the curl on the counter, with the total
    const p = P[P.length - 1];
    tShape(g, '#fbf7ff', gg => gg.roundRect(p[0] - 20, CT - 26, 84, 26, 6), 3);
    tText(g, '$42', p[0] + 22, CT - 13, 16, '#e23b4a', '"Bungee"', 'center', 400);
  }
}

// ---------------------------------------------------------------- the cone's flight: off Dennis's head (the blow) onto Pip's
const CONE0 = { x: DX, y: DY - 284 * du }, CONE1 = { x: PX + 6 * u, y: CT - 240 * u };
function flyingCone(g, t) {
  if (t < TL.BLOW + .04 || t >= TL.LAND) return;
  const k = (t - TL.BLOW - .04) / (TL.LAND - TL.BLOW - .04), p = lp(CONE0, CONE1, k);
  p.y -= 260 * 4 * k * (1 - k);
  cone(g, p.x, p.y, lerp(1.05 * du, .64 * u, k), -.05 - k * 6.28 * 1.25 + .22 * k);
}
function blowLines(g, t) {                                    // the blow: streaks from his mouth over the cake (and the stick stays lit)
  if (t < TL.BLOW || t > TL.BLOW + .5) return;
  const a = clamp((t - TL.BLOW) / .5), mx = DX, my = DY - 176 * du;
  g.save(); g.globalAlpha = 1 - a; g.lineCap = 'round'; g.strokeStyle = '#eafcff'; g.lineWidth = 6;
  for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(mx + i * 10, my + 18 + a * 40); g.quadraticCurveTo(mx + i * 30, my + 70 + a * 60, mx + i * 50, my + 110 + a * 80); g.stroke(); }
  g.restore();
}

// ---------------------------------------------------------------- foreground (blurred, nearest plane): balloons and a gift at the corners
function drawFG(g, t) {
  balloon(g, 60 + Math.sin(t * 1.2) * 6, 1330, 1.5, '#ff5f7e', 120, 1700);
  balloon(g, 170 + Math.sin(t * 1.1 + 1) * 6, 1420, 1.3, '#ffd23f', 130, 1700);
  balloon(g, 1040 + Math.sin(t * 1.3 + 2) * 6, 1560, 1.5, '#5fe3cc', 980, 1900);
  tShape(g, '#b9a6ff', gg => gg.rect(820, 1640, 200, 160), 5); tShape(g, '#ff4fa3', gg => gg.rect(905, 1640, 30, 160), 3); tShape(g, '#ff4fa3', gg => gg.rect(820, 1705, 200, 30), 3);
}
// transitions through an object: a big balloon drifts across the lens over the cut
const WIPES = [[TL.SHOTS.find(s => s[0] === 'CRACK')[1], 1, '#ff5f7e'], [TL.SHOTS.find(s => s[0] === 'RECEIPT')[1], 0, '#5fe3cc']];
function wipes(g, t) {
  for (const [b, side, col] of WIPES) {
    const k = (t - (b - .2)) / .4; if (k < 0 || k > 1) continue;
    const x = side ? lerp(-420, 1500, k) : 540 + Math.sin(k * 3) * 60, y = side ? 900 + Math.sin(k * 3.1) * 90 : lerp(2500, -560, k);
    g.save(); g.filter = 'blur(14px)'; balloon(g, x, y, 11, col, x, y + 2000); g.restore();
  }
}

// ---------------------------------------------------------------- light: emitters for the bloom, the cool top rim and the key falloff
const EM = document.createElement('canvas'); EM.width = W / 2; EM.height = H / 2; const em = EM.getContext('2d');
function emitters(cam, t) {
  em.setTransform(1, 0, 0, 1, 0, 0); em.clearRect(0, 0, EM.width, EM.height);
  const far = plane(cam, ZD.far), cast = plane(cam, 0);
  const at = (P) => em.setTransform(P.Z / 2, 0, 0, P.Z / 2, P.ex / 2, P.ey / 2);
  at(far); em.fillStyle = '#fff6d6'; for (const x of [120, 760]) { em.beginPath(); em.roundRect(FARPAD - FARPAD + x, 118, 200, 18, 9); em.fill(); }
  at(cast);
  em.fillStyle = '#7ef0ff'; em.beginPath(); em.roundRect(916, CT - 96, 118, 50, 6); em.fill();                       // the register screen
  em.fillStyle = '#ff6f8a'; em.beginPath(); em.arc(MG.x, MAGSF, 22 * MG.s / 100, 0, 6.2832); em.fill();           // MAGS's eye
  if (t >= TL.PAID && t < TL.PAID + .6) { em.fillStyle = '#8dff7a'; em.beginPath(); em.roundRect(READER.x - 16, READER.y + 2, 32, 10, 3); em.fill(); }
}
const GE = document.createElement('canvas'); GE.width = W / 2; GE.height = H / 2; const ge = GE.getContext('2d');
function stickGlow(g, cam, t) {                               // the glow stick's own wide bloom (white core, magenta halo)
  if (t < TL.CRACK) return;
  const P = plane(cam, 0), l = raeLeft(t);
  let A, B;
  if (l && t < TL.CRACK + .95) { const hx = RX + l.x * u, hy = CT + l.y * u, p = stickInHand(t, hx, hy); A = p.a; B = p.b; }
  else { A = [STICK.x, STICK.y1]; B = [STICK.x, STICK.y0]; }
  const kick = 1 + 1.4 * Math.exp(-(t - TL.CRACK) / .14);   // a flash at the snap
  ge.setTransform(1, 0, 0, 1, 0, 0); ge.clearRect(0, 0, GE.width, GE.height);
  ge.setTransform(P.Z / 2, 0, 0, P.Z / 2, P.ex / 2, P.ey / 2); ge.lineCap = 'round';
  ge.strokeStyle = GLOW; ge.lineWidth = 34; ge.beginPath(); ge.moveTo(A[0], A[1]); ge.lineTo(B[0], B[1]); ge.stroke();
  ge.strokeStyle = '#ffd6fb'; ge.lineWidth = 12; ge.stroke();
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'lighter';
  const zr = clamp(P.Z / 2, .6, 2);
  g.filter = `blur(${(14 * zr).toFixed(1)}px)`; g.globalAlpha = Math.min(1, .42 * kick); g.drawImage(GE, 0, 0, W, H);
  g.filter = `blur(${(48 * zr).toFixed(1)}px)`; g.globalAlpha = Math.min(1, .5 * kick); g.drawImage(GE, 0, 0, W, H);
  g.restore();
}
function bloom(g) {
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'lighter';
  g.filter = 'blur(7px)'; g.globalAlpha = .28; g.drawImage(EM, 0, 0, W, H);
  g.filter = 'blur(20px)'; g.globalAlpha = .18; g.drawImage(EM, 0, 0, W, H);
  g.restore();
}
const _k2Shade = k2Shade;
k2Shade = function (L, rx, ry, rw, rh, u2, side) {          // + a cool top rim (about 5 px, soft) and a warm key on top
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
K2.LIGHT.vm.vig = .5; K2.LIGHT.vm.fall = .25;
// a light film grain: four fixed-seed tiles, one per drawing (2s)
const GRAIN = [0, 1, 2, 3].map(i => {
  const t = document.createElement('canvas'); t.width = t.height = 256; const g = t.getContext('2d'), im = g.createImageData(256, 256), r = mulberry32(1800 + i);
  for (let p = 0; p < im.data.length; p += 4) { const v = 128 + (r() - .5) * 120; im.data[p] = im.data[p + 1] = im.data[p + 2] = v; im.data[p + 3] = 255; }
  g.putImageData(im, 0, 0); return t;
});
function grain(g, t) {
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'overlay'; g.globalAlpha = .06;
  g.fillStyle = g.createPattern(GRAIN[Math.floor(t * 12) % 4], 'repeat'); g.fillRect(0, 0, W, H); g.restore();
}

// ---------------------------------------------------------------- signs are never cut by the frame edge: a lettered sign that would
// cross the edge at any moment of a shot stays out of that shot
const signCache = {};
function signsIn(sh, zd, boxes, ox = 0) {
  const key = sh[0] + sh[1] + ':' + zd; if (signCache[key]) return signCache[key];
  const ok = boxes.map(b => {
    for (let i = 0; i <= 8; i++) {
      const P = plane(camAt(lerp(sh[1], sh[2] - 1e-3, i / 8)), zd); if (!P) return false;
      const [x0, y0] = toScr(P, b[0] + ox, b[1]), [x1, y1] = toScr(P, b[2] + ox, b[3]);
      const inside = x0 >= 4 && x1 <= W - 4 && y0 >= 4 && y1 <= H - 4, outside = x1 < 0 || x0 > W || y1 < 0 || y0 > H;
      if (!inside && !outside) return false;
    }
    return true;
  });
  return (signCache[key] = ok);
}

// ---------------------------------------------------------------- frame
function drawScene(t) {
  shotAt(t); const cam = camAt(t), tq = ON2(t); k2Tick(tq);             // the camera every frame; the drawings on 2s
  c.setTransform(1, 0, 0, 1, 0, 0); c.filter = 'none'; c.fillStyle = '#2a1858'; c.fillRect(0, 0, W, H);
  // far: the store wall (soft)
  const far = plane(cam, ZD.far), farOk = signsIn(cam.sh, ZD.far, FAR_SIGNS);
  c.save(); c.setTransform(far.Z, 0, 0, far.Z, far.ex - FARPAD * far.Z, far.ey); c.filter = `blur(${Math.max(1.2, coc(cam, ZD.far)).toFixed(2)}px)`;
  c.drawImage(farFor(farOk), 0, 0);                         // without any sign the frame edge would cut in this shot
  c.restore();
  // mid: the party decorations
  const mid = plane(cam, ZD.mid), midOk = signsIn(cam.sh, ZD.mid, MID_SIGNS)[0];
  c.save(); setPlane(c, mid); c.filter = `blur(${Math.max(.6, coc(cam, ZD.mid)).toFixed(2)}px)`;
  drawMidSafe(c, tq, midOk); c.restore();
  // the cast plane
  const P = plane(cam, 0); setPlane(c, P);
  if (K2.on) { K2.angle = 0; k2HookCtx(c); }
  drawMagsHere(c, tq);
  drawReceipt(c, tq);
  drawRaeHere(c, tq);
  drawPip18(c, PX, CT + Math.sin(tq * 2.1) * 2, S, pipOpts(tq));
  drawDennisK(c, DX, DY, DS, dennisOpts(tq));
  drawCake(c);
  if (tq >= TL.CRACK + .95) glowStick(c, STICK.x, STICK.y1, STICK.y0, true);
  drawRegister18(c, tq);
  drawFront(c);
  blowLines(c, tq);
  flyingCone(c, tq);
  // fg: blurred party props, nearest the lens
  const fg = plane(cam, ZD.fg);
  if (fg) { const L = k2Layer(SC, 3), lc = L.getContext('2d'); lc.setTransform(1, 0, 0, 1, 0, 0); lc.clearRect(0, 0, W, H); lc.filter = 'none'; setPlane(lc, fg); drawFG(lc, tq);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.filter = `blur(${Math.max(8, coc(cam, ZD.fg)).toFixed(1)}px)`; c.drawImage(L, 0, 0); c.restore(); }
  c.setTransform(1, 0, 0, 1, 0, 0);
  emitters(cam, tq); bloom(c); stickGlow(c, cam, tq);
  wipes(c, t);
  grain(c, t);
}
function drawMidSafe(g, t, ok) {
  if (ok) return drawMid(g, t);
  drawMidNoBanner(g, t);
}
function drawMidNoBanner(g, t) {                              // the streamers and balloons without the lettered banner
  const sw = Math.sin(t * 1.3) * 4;
  for (const [x0, x1, col, dip] of [[-60, 320, '#ff5f7e', 120], [300, 780, '#5fe3cc', 90], [760, 1140, '#ffd23f', 120]]) {
    g.save(); g.lineCap = 'round'; g.strokeStyle = TOON.ink; g.lineWidth = 15; g.beginPath(); g.moveTo(x0, 150); g.quadraticCurveTo((x0 + x1) / 2, 150 + dip * 2 + sw, x1, 150); g.stroke();
    g.strokeStyle = col; g.lineWidth = 9; g.stroke(); g.restore();
  }
  for (const [x, y, col, ph] of [[188, 610, '#ff5f7e', 0], [232, 572, '#ffd23f', 1.4], [852, 590, '#5fe3cc', 2.2], [898, 626, '#b9a6ff', 3.1]]) balloon(g, x + Math.sin(t * 1.1 + ph) * 5, y, 1, col, x < 540 ? 230 : 850, 760);
}
function render(t) { t = clamp(t, 0, DUR - 1e-3); drawScene(t); composeFrame(OUT, SC, t); endCard(OUT, t, 'vm'); }
window.render = render;

// ---------------------------------------------------------------- sound cues (natural sound: what we see)
window.EV = [
  { type: 'horn', t: TL.HORN0, pan: -.25 },                                                       // frame 1: the party horn
  { type: 'whoosh', t: WIPES[0][0] - .15, pan: .2, g: .35 },                                      // the balloon across the lens
  { type: 'snap', t: TL.CRACK, pan: .3 },                                                         // the glow stick
  { type: 'sparkle', t: TL.CRACK + .06, pan: .3, g: .5 },
  { type: 'blow', t: TL.BLOW, pan: 0 },                                                           // the big blow
  { type: 'whoosh', t: TL.BLOW + .1, pan: -.2 },                                                  // the cone flies
  { type: 'horn', t: TL.LAND, pan: -.35, g: .35 },                                                // ... lands on Pip (a little squeak of her horn)
  { type: 'whoosh', t: WIPES[1][0] - .15, pan: 0, g: .3 },
  { type: 'printer', t: TL.PRINT, pan: 0 },                                                       // MAGS prints the bill
  { type: 'beep', t: TL.PAID, pan: .4 },                                                          // the card reader: PAID
  { type: 'sparkle', t: TL.PAID + .05, pan: .4, g: .5 },
  { type: 'horn', t: TL.HORN1, pan: -.25 },                                                       // the button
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

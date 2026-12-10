// Volt Labs, episode 18: "Clone Day" (length_test: current). Vera opens the cloning pod and five little Veras pop out onto the bench:
// "Five clones of me! Finally, someone to fetch my coffee!" They fold their arms: "Fetch your own coffee!", run to the coffee maker
// and pour five mugs for themselves. Cleo: "Which one is the real you?" "Me! Me! Me!" Vera: "I'm the real one! I'm the boss!" "No,
// I'M the boss!" Cleo: "They're exactly like you." They stampede across the bench and one climbs onto Vera's head. "Cleo! Get rid of
// them! Keep one!" Cleo turns the pod's KEEP dial from 5 to 1 and presses her remote: the pod sucks four clones back in and slams.
// The one left offers Cleo its mug: "Coffee, boss?" "I'M the boss!" Cleo's thumb hovers over the button. Vera, meek, holding the
// mug out to Cleo: "...Coffee, boss?" Cleo: "Two sugars." The clone drops two sugar cubes into Vera's mug. (A squished clone writes
// BOSS in breath on the pod glass.)
// Script: channel/scripts/VL18_clone_day.md. Look 2 (TL.LOOK = 2, TL.ACT, SHOT2 cameras; vmkit.js how-to). Set: the lab (labkit.js).
// Camera/lighting upgrade (channel/CAMERA_LIGHTING.md, first Volt Labs episode with it, ported from VM18): a pinhole camera with
// parallax over four depth planes (the lab wall, hanging lamp/cables/coil, the cast at the bench, blurred flasks in front), drawings
// on 2s under a camera that moves every frame, a cool top rim and key falloff on the cast, contact shadows, bloom on the emitters
// (bulb, flasks, the pod, the coil, the coffee maker), a vignette and a fixed-seed grain. Deterministic: render(t) draws frame t;
// window.EV lists the sound cues.
'use strict';
const cv = document.getElementById('c'), OUT = cv.getContext('2d', { alpha: false });
const SC = document.createElement('canvas'); SC.width = W; SC.height = H;
const c = SC.getContext('2d', { alpha: false });
const DUR = TL.DUR; window.DUR = DUR;
const V = Object.fromEntries(TL.VO.map(v => [v.id, v]));
const endOf = k => V[k].t + V[k].dur;
const smooth = (a, b, t) => ease(clamp((t - a) / (b - a)));
const bump = (a, b, c2, d, t) => smooth(a, b, t) * (1 - smooth(c2, d, t));
const ON2 = t => Math.floor(t * 12 + 1e-6) / 12;
const S = 190, K9 = S / 100, VX = VERA.x, CX = CLEO.x;
function w2(k, word) { const v = TL.W[k + ':' + word]; if (v == null) throw new Error('no word cue ' + k + ':' + word); return v; }
const bez = (p0, p1, p2, k) => [(1 - k) * (1 - k) * p0[0] + 2 * (1 - k) * k * p1[0] + k * k * p2[0], (1 - k) * (1 - k) * p0[1] + 2 * (1 - k) * k * p1[1] + k * k * p2[1]];

// ---------------------------------------------------------------- the pinhole camera: one world, four depth planes (VM18)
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

// ---------------------------------------------------------------- cameras: [x, y, zoom at start, zoom at end]; .k = keyed moves.
// Each line gets its own framing; the camera holds on the laughs (CLEO_CU2, MINI_MED) and only moves for a reason (the push with
// the clone on her head, the pull-back for the end card).
const CAM = {
  OPEN: [520, 1010, 1.42, 1.47],                                        // frame 1: Vera points, a clone in mid-air, four in the pod
  COFFEE: [600, 1030, 1.12, 1.15],                                      // they run to the coffee maker (left to right)
  CLEO_CU: SHOT2.cu('CLEO', { eyeAt: 640 }),                            // "Which one is the real you?"
  GROUP: [590, 1060, 1.3, 1.33],                                        // "Me! Me! Me!"
  VERA_CU: SHOT2.cu('VERA', { eyeAt: 800 }),                            // "I'm the real one! I'm the boss!"
  MINIS_MED: [690, 1130, 1.68, 1.72],                                   // "No, I'M the boss!" (mugs up)
  OTS_CLEO: SHOT2.fx('OTS_CLEO', SHOT2.ots('VERA', 'CLEO', { fill: .36, eyeAt: 620, shoulderX: 430, shoulderY: 1400, shoulderS: 280 })),
  STAMPEDE: [560, 1030, 1.15, 1.18],                                    // right to left across the bench, one onto her head
  VERA_PUSH: [340, 880, 1.7, 1.95],                                     // "Cleo! Get rid of them! Keep one!" (push)
  DIAL: SHOT2.insert(650, 1150, 330, { fill: .8 }),                     // KEEP 5 -> 1, the button
  SUCTION: [545, 1000, 1.15, 1.17],                                     // the pod sucks four back in (the gag prop, 40%+ of the frame)
  MINI_MED: [745, 1070, 1.66, 1.7],                                     // "Coffee, boss?" (held)
  VERA_CU2: SHOT2.cu('VERA', { eyeAt: 820, push: .02 }),                // "I'M the boss!"
  CLEO_CU2: SHOT2.cu('CLEO', { eyeAt: 760, push: 0, fill: .4 }),        // her thumb over the button (held)
  VERA_MED: SHOT2.med('VERA', { dx: 80, eyeAt: 700 }),                  // "...Coffee, boss?"
  END: [545, 860, 1.38, 1.25],                                          // "Two sugars." the cubes; pull back for the card
};
CAM.END.k = [[V.L12.t + .3, { x: 545, y: 860, z: 1.38 }], [DUR - TL.ENDCARD - .05, { x: 545, y: 833, z: 1.25 }]];
const shotOf = t => { for (const s of TL.SHOTS) if (t >= s[1] && t < s[2]) return s; return TL.SHOTS[TL.SHOTS.length - 1]; };
function camAt(t) {
  const sh = shotOf(t), n = sh[0], C = CAM[n], sk = (t - sh[1]) / Math.max(.01, sh[2] - sh[1]);
  if (C.k) {
    const [[ta, A], [tb, B]] = C.k, e = smooth(ta, tb, t);
    return { n, sh, x: lerp(A.x, B.x, e), y: lerp(A.y, B.y, e), z: lerp(A.z, B.z, e) };
  }
  return { n, sh, x: C[0], y: C[1], z: lerp(C[2], C[3], ease(clamp(sk))) };
}

// ---------------------------------------------------------------- the lab wall (far plane), padded each side
const FARPAD = 320;
function rTube(g, pts, w, fill, shade) {          // the toon tube, kept apart from tTube so the Look 2 audit never takes it for an arm
  const run = () => { g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 4) g.quadraticCurveTo(pts[i], pts[i + 1], pts[i + 2], pts[i + 3]); };
  g.lineCap = 'round'; g.lineJoin = 'round';
  run(); g.lineWidth = w + TOON.LW * 2; g.strokeStyle = TOON.ink; g.stroke();
  run(); g.lineWidth = w; g.strokeStyle = fill; g.stroke();
  if (shade) { run(); g.lineWidth = w * .34; g.strokeStyle = shade; g.save(); g.translate(w * .2, w * .08); g.stroke(); g.restore(); }
}
const FAR_SIGNS = [[54, 309, 486, 631]];                                   // the chalkboard (THE PLAN)
function buildFar(hide = []) {
  const b = document.createElement('canvas'); b.width = W + FARPAD * 2; b.height = H + 200; const g = b.getContext('2d');
  g.fillStyle = '#12302a'; g.fillRect(0, 0, b.width, LCT); g.fillStyle = '#1a1f2c'; g.fillRect(0, LCT, b.width, b.height);
  let a = 11; const R = () => (a = a * 16807 % 2147483647) / 2147483647;
  for (let r = 0, y = 0; y < LCT; r++, y += 48) for (let x = (r % 2) * -60; x < b.width; x += 120) { const v = R(); g.fillStyle = v < .33 ? '#18402f' : v < .66 ? '#1a4433' : '#163b2c'; g.fillRect(x + 3, y + 3, 114, 42); }
  g.fillStyle = 'rgba(0,0,0,.42)'; g.fillRect(0, 0, FARPAD, LCT); g.fillRect(W + FARPAD, 0, FARPAD, LCT);
  rTube(g, [-20, 150, b.width / 2, 150, b.width + 20, 150], 26, '#58627a', '#3e465a');
  g.drawImage(LAB_STATIC.lab, FARPAD, 0);
  if (hide.includes(0)) { g.fillStyle = '#1f3a30'; g.fillRect(FARPAD + LBOARD.x - LBOARD.w / 2, LBOARD.y - LBOARD.h / 2, LBOARD.w, LBOARD.h - 4); }
  return b;
}
const farCache = {};
const farFor = ok => { const hide = ok.map((v, i) => v ? -1 : i).filter(i => i >= 0), k = hide.join(','); return farCache[k] || (farCache[k] = buildFar(hide)); };

// ---------------------------------------------------------------- the mid plane: a hanging lamp, two drooping cables, a Tesla coil
function drawMid(g, t) {
  const sw = Math.sin(t * 1.1) * 3;
  rTube(g, [-40, 168, 260, 250 + sw, 560, 172], 9, '#3b3f52');
  rTube(g, [520, 172, 800, 236 - sw, 1120, 166], 8, '#7a3a52');
  tLine(g, [120, 140, 120 + sw * .5, 300], 3.4);                                                    // the lamp on its cord
  tShape(g, '#2f6b5a', gg => { gg.moveTo(84 + sw * .5, 340); gg.lineTo(156 + sw * .5, 340); gg.lineTo(138 + sw * .5, 298); gg.lineTo(102 + sw * .5, 298); gg.closePath(); }, 3.4);
  tEllipse(g, 120 + sw * .5, 344, 18, 9, '#fff2bf', 2.4);
  // the Tesla coil standing behind the bench, right of Cleo
  const cx = 1000;
  tShape(g, '#4a5266', gg => gg.roundRect(cx - 44, 1180, 88, 90, 8), 3.4);
  tShape(g, '#b86b3a', gg => gg.roundRect(cx - 22, 900, 44, 290, 8), 3.4);
  for (let y = 912; y < 1180; y += 14) tLine(g, [cx - 20, y, cx + 20, y + 4], 2);
  tShape(g, '#cfd6e4', gg => gg.ellipse(cx, 892, 46, 20, 0, 0, 6.2832), 3.4);
  tShade(g, gg => gg.ellipse(cx, 892, 46, 20, 0, 0, 6.2832), '#9aa3b8', gg => gg.rect(cx - 50, 896, 100, 30));
  if ((Math.floor(t * 6) % 3) !== 1) {                                                              // a little spark crawls on the torus
    const a0 = t * 7; g.save(); g.strokeStyle = '#dfffb0'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath();
    let x = cx + Math.cos(a0) * 40, y = 892 + Math.sin(a0) * 16; g.moveTo(x, y);
    for (let i = 0; i < 4; i++) { x += Math.cos(a0 * 3 + i * 2.1) * 14; y -= 10 + Math.sin(a0 + i) * 6; g.lineTo(x, y); }
    g.stroke(); g.restore();
  }
}

// ---------------------------------------------------------------- the cloning pod (cast plane): magenta posts and cap, a glass tube,
// a front glass door that slides up into the cap, the clone count on the cap, the KEEP dial on the right post
const POD = { x: 545, x0: 440, x1: 650, top: 650, bot: 1252 };
const DIALP = { x: 604, y: 1160 };
const CAST_SIGNS = [[488, 576, 602, 634], [558, 1097, 650, 1133], [538, 966, 646, 1034], [446, 1546, 634, 1594]];   // x5, KEEP, BOSS, VOLT LABS
const SUCK = [2, 3, 1, 0], ts = j => TL.SUCK0 + .45 + .28 * j;
function doorAt(t) {
  if (t < 1.6) return 1;
  if (t < 2.0) return 1 - smooth(1.6, 2.0, t);
  if (t < TL.SUCK0) return 0;
  if (t < TL.SHUT - .12) return smooth(TL.SUCK0, TL.SUCK0 + .3, t);
  return 1 - clamp((t - (TL.SHUT - .12)) / .12);
}
function podGlow(t) { return .25 + .5 * bump(-1, 0, .6, 1.4, t) + .55 * bump(TL.SUCK0, TL.SUCK0 + .2, TL.SHUT, TL.SHUT + .5, t); }
function drawPodBack(g, t) {
  const P = POD;
  tShape(g, '#c42a80', gg => gg.roundRect(P.x0 - 30, 1200, P.x1 - P.x0 + 60, 70, 10), 4);                 // the base (behind the bench)
  const gl = g.createLinearGradient(0, P.top, 0, P.bot); gl.addColorStop(0, 'rgba(182,255,59,.30)'); gl.addColorStop(1, 'rgba(120,255,200,.12)');
  tShape(g, '#173a32', gg => gg.rect(P.x0, P.top, P.x1 - P.x0, P.bot - P.top), 4);
  g.save(); g.globalAlpha = clamp(podGlow(t)); g.fillStyle = gl; g.fillRect(P.x0, P.top, P.x1 - P.x0, P.bot - P.top); g.restore();
  g.save(); g.globalAlpha = .25; g.strokeStyle = '#b6ff3b'; g.lineWidth = 3;
  for (let y = P.top + 40; y < P.bot; y += 70) { g.beginPath(); g.ellipse(P.x, y, 98, 12, 0, 0, 6.2832); g.stroke(); }
  g.restore();
  if (t >= TL.SUCK0 && t < TL.SHUT + .1) {                                                                // the suction: a green swirl
    g.save(); g.globalAlpha = .55 * bump(TL.SUCK0, TL.SUCK0 + .2, TL.SHUT - .1, TL.SHUT + .1, t); g.strokeStyle = '#d8ff7a'; g.lineWidth = 5; g.lineCap = 'round';
    for (let i = 0; i < 5; i++) { const a0 = t * 9 + i * 1.257; g.beginPath(); for (let k = 0; k <= 16; k++) { const r = 95 - k * 5.5, a = a0 + k * .35; g.lineTo(P.x + Math.cos(a) * r, 950 + Math.sin(a) * r * 2.4); } g.stroke(); }
    g.restore();
  }
}
function drawPodFront(g, t, ok) {
  const P = POD, d = doorAt(t), y0 = P.top - d * 600;
  g.save(); g.beginPath(); g.rect(P.x0 - 4, 600, P.x1 - P.x0 + 8, 700); g.clip();                     // the door slides up into the cap
  tShape(g, 'rgba(200,255,235,.20)', gg => gg.rect(P.x0, y0, P.x1 - P.x0, P.bot - P.top), 3.4);
  g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 7; g.lineCap = 'round';
  g.beginPath(); g.moveTo(P.x0 + 28, y0 + 60); g.lineTo(P.x0 + 28, y0 + 260); g.stroke();
  g.lineWidth = 4; g.beginPath(); g.moveTo(P.x0 + 48, y0 + 80); g.lineTo(P.x0 + 48, y0 + 150); g.stroke();
  g.restore();
  for (const x of [P.x0 - 22, P.x1 + 2]) { tShape(g, '#ff3fa4', gg => gg.roundRect(x, 610, 20, 650, 8), 4); tShade(g, gg => gg.roundRect(x, 610, 20, 650, 8), '#d42a86', gg => gg.rect(x + 12, 600, 12, 680)); }
  const cap = gg => gg.roundRect(P.x0 - 34, 560, P.x1 - P.x0 + 68, 90, 18);
  tShape(g, '#ff3fa4', cap, 4.4); tShade(g, cap, '#d42a86', gg => gg.rect(P.x1 - 10, 550, 80, 110));
  tShape(g, '#120d1e', gg => gg.roundRect(490, 578, 110, 54, 10), 3.4);
  if (ok[0]) tText(g, t < TL.TURN ? 'x5' : 'x1', 545, 606, 40, '#d8ff7a', '"Bungee"', 'center', 400);
  // the KEEP dial on the right post (1..5); the needle turns from 5 to 1 as Cleo's glove turns it
  tShape(g, '#3b3f52', gg => gg.roundRect(DIALP.x - 46, 1094, 92, 112, 12), 3.4); tLine(g, [DIALP.x + 46, 1150, POD.x1 + 4, 1150], 5);
  if (ok[1]) tText(g, 'KEEP', DIALP.x, 1114, 22, '#fbf7ff', '"Bungee"', 'center', 400);
  tEllipse(g, DIALP.x, DIALP.y, 30, 30, '#f4f1fb', 3.4);
  for (let n = 1; n <= 5; n++) { const a = -3.4 + (n - 1) * .72; tLine(g, [DIALP.x + Math.cos(a) * 20, DIALP.y + Math.sin(a) * 20, DIALP.x + Math.cos(a) * 27, DIALP.y + Math.sin(a) * 27], 2.4); }
  const na = -3.4 + 4 * .72 * (1 - smooth(TL.DIAL0 + .1, TL.TURN, t));
  g.save(); g.lineCap = 'round'; g.strokeStyle = '#ff3355'; g.lineWidth = 5; g.beginPath(); g.moveTo(DIALP.x, DIALP.y); g.lineTo(DIALP.x + Math.cos(na) * 22, DIALP.y + Math.sin(na) * 22); g.stroke(); g.restore();
  tEllipse(g, DIALP.x, DIALP.y, 5, 5, '#3b3f52', 2);
  if (t < 1.5) {                                                                                    // steam rolling out of the open door
    g.save(); g.globalAlpha = .55 * (1 - smooth(.6, 1.5, t));
    for (let i = 0; i < 6; i++) { const k = (t * .9 + i / 6) % 1; tShape(g, '#eafff4', gg => gg.ellipse(P.x + (i - 2.5) * 40 + k * (i - 2.5) * 30, 1240 - k * 120, 40 + 30 * k, 22 + 10 * k, 0, 0, 6.2832), 0.01); }
    g.restore();
  }
}
// BOSS, written with a finger in a clone's breath on the inside of the glass (after the slam)
function drawBoss(g, t, ok) {
  const t0 = TL.SHUT + .9; if (t < t0) return;
  const a = smooth(t0, t0 + .25, t);
  g.save(); g.globalAlpha = .38 * a; tShape(g, '#f4fff8', gg => gg.ellipse(592, 1000, 54, 34, 0, 0, 6.2832), 0.01); g.restore();
  if (!ok[2]) return;
  const k = smooth(t0 + .2, t0 + .9, t); if (k <= 0) return;
  g.save(); g.beginPath(); g.rect(548, 960, 92 * k, 80); g.clip(); g.globalAlpha = .85;
  tText(g, 'BOSS', 592, 1002, 30, '#173a32', '"Bungee"', 'center', 400); g.restore();
}

// ---------------------------------------------------------------- the coffee maker at the right end of the bench
const MAKER = { x0: 920, x1: 1060, top: 1060 };
function drawMaker(g, t) {
  const M = MAKER, by = LCT - 40;
  tShape(g, '#3b3f52', gg => gg.roundRect(M.x0 + 12, M.top, M.x1 - M.x0 - 24, by - M.top, 10), 4);
  tShade(g, gg => gg.roundRect(M.x0 + 12, M.top, M.x1 - M.x0 - 24, by - M.top, 10), '#2b2e3e', gg => gg.rect(M.x1 - 46, M.top - 10, 60, 300));
  tShape(g, '#4a5266', gg => gg.roundRect(M.x0, M.top, M.x1 - M.x0, 54, 12), 4);
  const lvl = clamp((t - TL.BREW) / .8) * (1 - .6 * smooth(TL.MUGS - .3, TL.MUGS, t));
  tShape(g, 'rgba(220,240,255,.35)', gg => gg.roundRect(950, 1150, 80, 92, 12), 3.4);                 // the carafe
  if (lvl > 0) { g.save(); g.beginPath(); g.roundRect(952, 1152, 76, 88, 11); g.clip(); g.fillStyle = '#5a3420'; g.fillRect(950, 1240 - 80 * lvl, 80, 90); g.restore(); }
  tLine(g, [1030, 1170, 1044, 1170, 1044, 1222, 1030, 1222], 4);
  tShape(g, '#2b2e3e', gg => gg.roundRect(978, 1110, 24, 14, 4), 2.4);
  if (t >= TL.BREW && t < TL.MUGS) { g.save(); g.lineCap = 'round'; g.strokeStyle = '#6b3d22'; g.lineWidth = 6; g.setLineDash([16, 8]); g.lineDashOffset = -t * 300; g.beginPath(); g.moveTo(990, 1124); g.lineTo(990, 1240 - 80 * lvl); g.stroke(); g.restore(); }
  tEllipse(g, 1040, 1086, 7, 7, t >= TL.BREW - .1 ? '#ff4d5e' : '#5a2a30', 2);
  if (t >= TL.BREW) steam(g, 990, 1050, t, .7 * (1 - smooth(TL.MUGS + 1, TL.MUGS + 2, t)));
}
function steam(g, x, y, t, a) {
  if (a <= 0) return;
  g.save(); g.globalAlpha = a; g.lineCap = 'round'; g.strokeStyle = '#eef3ff'; g.lineWidth = 4;
  for (let i = -1; i <= 1; i++) { const ph = t * 3 + i; g.beginPath(); g.moveTo(x + i * 14, y); g.bezierCurveTo(x + i * 14 + 10 * Math.sin(ph), y - 20, x + i * 14 - 10 * Math.sin(ph), y - 40, x + i * 14, y - 56); g.stroke(); }
  g.restore();
}
const MUGC = ['#ff5fa2', '#7ef0ff', '#ffd23f', '#b6ff3b', '#ff9a3c'];
function mug(g, x, y, col, k = 1, rot = 0, full = true) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(k, k);
  tShape(g, null, gg => { gg.moveTo(12, -8); gg.bezierCurveTo(24, -8, 24, 8, 11, 8); }, 5);
  tShape(g, col, gg => gg.roundRect(-13, -15, 26, 30, 5), 3.2);
  g.save(); g.globalAlpha = .3; g.fillStyle = '#000'; g.fillRect(4, -13, 7, 26); g.restore();
  if (full && Math.abs(rot) < .5) tShape(g, '#5a3420', gg => gg.ellipse(0, -13, 11, 3.5, 0, 0, 6.2832), 1.6);
  g.restore();
}
function cube(g, x, y, r = 0) { g.save(); g.translate(x, y); g.rotate(r); tShape(g, '#ffffff', gg => gg.roundRect(-6, -6, 12, 12, 2.5), 2.4); g.restore(); }

// ---------------------------------------------------------------- the five clones: little Veras (Vera's rig at 85), goggles up on the
// forehead, a coat hem, black tights and shoes; they stand on the bench top
const MS = 72, MU = MS / 100, FEET = LCT - 26, LEG = 62;
const HOME = [185, 262, 339, 416, 493], Q = [520, 610, 700, 790, 880], STO = [105, 205, 315, 420, 880];
const HEADP = [306, 742];
const MINI = [0, 1, 2, 3, 4].map(i => { K2CAST['mini' + i] = { ...K2CAST.drawVera2, who: 'MINIS', seedTag: 'm' + i }; return k2Wrap('mini' + i, drawVera2); });
const RAW = drawVera2;
let HEADFX = null, HEADN = 0;
const _l2End = l2End;
l2End = function (g, on) { if (HEADFX && (++HEADN % 2 === 0)) HEADFX(g); return _l2End(g, on); };
function goggles(g) {
  tShape(g, '#3a2f52', gg => gg.roundRect(-58, -270, 116, 11, 5), 2.6);
  for (const sx of [-1, 1]) { tShape(g, 'rgba(190,255,120,.75)', gg => gg.ellipse(sx * 20, -268, 17, 13, 0, 0, 6.2832), 3.6); g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.ellipse(sx * 20 - 6, -272, 5, 3, -.4, 0, 6.2832); g.fill(); }
}
const tp = i => -.18 + .2 * i;
const HOLD = { x: 70, y: -92 }, SIP = { x: 26, y: -170 }, UP = { x: 96, y: -232 }, OFFER = { x: 84, y: -150 }, CUBES = { x: 64, y: -104 };
const lr = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) });
const INPRE = [[545, 0], [492, -.08], [600, .07], [520, .04], [574, -.05]];
const SQ = [[482, -.14], [528, .06], [574, -.08], [620, .12]];
const hasMug = (i, t) => t >= TL.MUGS && !(i !== 4 && t >= ts(SUCK.indexOf(i))) && !(i === 4 && t >= TL.SHOTS.find(s => s[0] === 'VERA_MED')[1]);
function runAt(t, t0, t1, x0, x1) {
  const k = smooth(t0, t1, t), on = t > t0 && t < t1;
  return { x: lerp(x0, x1, k), step: on ? (t - t0) * 7 : 0, hop: on ? -14 * Math.abs(Math.sin((t - t0) * 7 * Math.PI)) : 0, lean: on ? .1 * Math.sign(x1 - x0) : 0 };
}
function miniState(i, t) {
  const m = { i, x: HOME[i], fy: FEET, rot: 0, sx: 1, sy: 1, step: 0, look2: true, where: 'bench', mug: null, cubes: 0 };
  const o = { expr: 'cool', mouth: mouthFor('MINIS', t), blink: blinkAt(10 + i, t), tube: false };
  m.o = o;
  // popping out of the pod
  const kp = (t - tp(i)) / .45;
  if (kp < 0) { Object.assign(m, { x: INPRE[i][0], fy: POD.bot - 4, rot: INPRE[i][1], look2: false, where: 'pod' }); return m; }
  if (kp < 1) {
    const e = ease(kp); Object.assign(m, { x: lerp(POD.x, HOME[i], e), fy: lerp(POD.bot - 4, FEET, kp) - 560 * Math.sin(Math.PI * kp), rot: -.5 * Math.sin(Math.PI * kp), look2: false, where: 'fly' });
    o.expr = 'laugh'; o.cheer = true; delete o.tube; return m;
  }
  // on the bench: home, the run to the coffee, the stampede
  let x = HOME[i];
  const r1 = runAt(t, TL.RUN0 + .1 * (4 - i), TL.RUN0 + .1 * (4 - i) + 1.0, HOME[i], Q[i]);
  x = r1.x; m.step = r1.step; m.fy = FEET + r1.hop; m.lean = r1.lean;
  if (t >= TL.STAMP0) { const t0 = TL.STAMP0 + .08 * i; const r2 = runAt(t, t0, t0 + 1.2, Q[i], STO[i]); x = r2.x; m.step = r2.step; m.fy = FEET + r2.hop; m.lean = r2.lean; }
  m.x = x;
  if (t < V.L2.t) o.expr = t < tp(i) + .9 ? 'laugh' : 'cool';
  else if (t < TL.RUN0) { o.expr = 'scheme'; o.armsDown = true; delete o.tube; }
  else o.expr = 'scheme';
  if (hasMug(i, t)) {
    m.mug = MUGC[i];
    let r = HOLD;
    const s0 = TL.SIP0 + .15 * i; r = lr(r, SIP, bump(s0, s0 + .25, s0 + .6, s0 + .85, t));
    const me = [w2('L4', 'me'), w2('L4', 'me#2'), w2('L4', 'me#3')][i % 3];
    if (t > V.L4.t - .2 && t < endOf('L4') + .6) { r = lr(r, UP, bump(me - .12, me + .02, me + .4, me + .75, t)); o.expr = 'scheme'; }
    const boss = w2('L6', 'boss');
    if (t > V.L6.t - .2 && t < endOf('L6') + .8) r = lr(r, UP, bump(boss - .35, boss - .05, endOf('L6') + .2, endOf('L6') + .6, t));
    if (t > V.L8.t) o.expr = 'laugh';
    o.reachR = r; delete o.tube;
  }
  // mini 2 climbs onto Vera's head
  if (i === 2 && t >= TL.STAMP1) {
    const k = clamp((t - TL.STAMP1) / (TL.HEAD - TL.STAMP1));
    if (k < 1) { Object.assign(m, { x: lerp(STO[2], HEADP[0], k), fy: lerp(FEET, HEADP[1], ease(k)) - 120 * Math.sin(Math.PI * k), rot: .3 * Math.sin(Math.PI * k), look2: false, where: 'fly', step: 0 }); }
    else { m.x = HEADP[0]; m.fy = HEADP[1]; m.where = 'head'; m.step = 0; m.lean = 0; if (m.mug) o.reachR = lr(HOLD, SIP, bump(25.0, 25.25, 25.6, 25.85, t)); }
  }
  // the suction: four fly into the pod, stretched and spinning; then squished inside
  const j = SUCK.indexOf(i);
  if (j >= 0 && t >= ts(j)) {
    const k = clamp((t - ts(j)) / .5), from = j === 0 ? HEADP : [STO[i], FEET], to = [SQ[j][0], POD.bot - 4];
    if (k < 1) {
      const p = bez(from, [POD.x + (from[0] - POD.x) * .3, 880], to, k * k);
      Object.assign(m, { x: p[0], fy: p[1], rot: Math.sign(POD.x - from[0]) * 6.283 * k, sx: 1 - .35 * Math.sin(Math.PI * k), sy: 1 + .45 * Math.sin(Math.PI * k), look2: false, where: 'fly', step: 0, mug: null });
      o.expr = 'fluster'; o.cheer = true; delete o.reachR; delete o.armsDown; delete o.tube;
    } else {
      Object.assign(m, { x: SQ[j][0], fy: POD.bot - 4, rot: SQ[j][1], sx: .78, sy: 1, look2: false, where: 'pod', step: 0, mug: null });
      o.expr = t > TL.SHUT + .3 ? (i === 3 ? 'scheme' : 'fluster') : 'fluster'; o.cheer = t < TL.SHUT + .2; o.tube = false; delete o.reachR; delete o.armsDown;
      o.mouth = null;
    }
    return m;
  }
  // mini 4, the one Cleo keeps: dragged toward the pod (clutching its coffee), the door slams, it bounces back; offers Cleo the
  // mug; hops over to Vera; drops two sugar cubes into the mug she holds out to Cleo
  if (i === 4) {
    if (t >= TL.SUCK0 + .4 && t < TL.SHUT + .35) {
      const k = smooth(TL.SUCK0 + .5, TL.SHUT - .05, t), back = smooth(TL.SHUT, TL.SHUT + .3, t);
      Object.assign(m, { x: lerp(lerp(880, 694, k), 700, back), rot: .2 * k * (1 - back) + .08 * Math.sin((t - TL.SUCK0) * 30) * k * (1 - back), look2: false, step: (t - TL.SUCK0) * 9 * (1 - back) });
      o.expr = 'fluster';
    } else if (t >= TL.SHUT + .35) m.x = 700;
    if (t >= TL.SHUT + .35) {
      o.expr = 'cool';
      if (m.mug) o.reachR = lr(HOLD, OFFER, bump(V.L9.t - .2, V.L9.t + .2, endOf('L10'), endOf('L10') + .3, t));
      const h0 = 33.9, h1 = 34.4;
      if (t >= h0) { const k = clamp((t - h0) / (h1 - h0)); m.x = lerp(700, 420, ease(k)); m.fy = FEET - 70 * Math.sin(Math.PI * k); if (k < 1) { m.look2 = false; m.rot = -.15 * Math.sin(Math.PI * k); } }
      if (!m.mug && t >= h1) {
        m.cubes = (t < TL.BUTTON ? 2 : t < TL.BUTTON + .25 ? 1 : 0);
        o.reachR = lr(CUBES, { x: 127, y: -214 }, smooth(TL.BUTTON - .9, TL.BUTTON - .3, t)); o.expr = t > TL.BUTTON + .4 ? 'laugh' : 'scheme';
      }
    }
  }
  return m;
}
// hand of a clone's reach (world), and where its mug is drawn
const handOf = (m, r) => [m.x + r.x * MU, m.fy - LEG + r.y * MU];
function miniLegs(g, m) {
  const ph = m.step * Math.PI, l1 = Math.max(0, Math.sin(ph)) * 10, l2 = Math.max(0, -Math.sin(ph)) * 10, sw = m.step ? Math.sin(ph) * 7 : 0;
  for (const [sx, lift, s2] of [[-1, l1, sw], [1, l2, -sw]]) {
    tShape(g, '#2a1f3a', gg => gg.roundRect(sx * 12 - 6 + s2, -40 - lift, 12, 36, 5), 3);
    tShape(g, '#40305e', gg => gg.ellipse(sx * 13 + s2 + sx * 3, -5 - lift, 12, 7, 0, 0, 6.2832), 3);
  }
  const hem = gg => { gg.moveTo(-50, -68); gg.lineTo(50, -68); gg.lineTo(54 + (m.hem || 0), -34); gg.lineTo(-54 + (m.hem || 0), -34); gg.closePath(); };
  tShape(g, LAB.coat, hem, 3.4); tShade(g, hem, LAB.coatS, gg => gg.rect(26, -72, 40, 44));
  tLine(g, [0, -66, 0, -36], 2.6);
}
function drawMini(g, m, t) {
  const o = { ...m.o, who: 'MINIS' };
  if (m.where === 'bench' || m.where === 'head') { g.save(); k2Contact(g, m.x, m.fy + 1, 46, 9, m.where === 'head' ? .3 : .5); g.restore(); }
  HEADFX = goggles; HEADN = 0;
  if (!m.look2 || m.rot || m.sx !== 1 || m.sy !== 1) {
    g.save(); g.translate(m.x, m.fy); g.rotate(m.rot); g.scale(m.sx, m.sy);
    miniLegs(g, m); RAW(g, 0, -LEG, MS, { ...o, look2: false });
    g.restore();
  } else {
    g.save(); g.translate(m.x, m.fy); if (m.lean) g.rotate(0); miniLegs(g, m); g.restore();
    MINI[m.i](g, m.x, m.fy - LEG, MS, o);
  }
  HEADFX = null;
  if (m.mug && o.reachR) { const [hx, hy] = handOf(m, o.reachR); mug(g, hx + 7, hy - 6, m.mug, 1, 0); if (m.i === 4 && t >= TL.MUGS && t < TL.MUGS + 1.5) steam(g, hx + 7, hy - 26, t, .5); }
  if (m.cubes && o.reachR) { const [hx, hy] = handOf(m, o.reachR); for (let k = 0; k < m.cubes; k++) cube(g, hx - 4 + k * 12, hy - 12, .2 * k); }
}
// the mugs left behind when the clones are sucked away (they drop and tip over on the bench), and the sugar cubes into Vera's mug
function droppedMugs(g, t) {
  SUCK.forEach((i, j) => {
    const t0 = ts(j); if (t < t0) return;
    const from = j === 0 ? handOf({ x: HEADP[0], fy: HEADP[1] }, HOLD) : handOf({ x: STO[i], fy: FEET }, HOLD), k = clamp((t - t0) / .35);
    const x = from[0] + 30 * k, y = lerp(from[1], FEET - 10, k * k), rot = 1.5 * ease(k);
    if (k >= 1) { g.save(); g.globalAlpha = .8; tShape(g, '#5a3420', gg => gg.ellipse(x + 26, FEET - 2, 26, 5, 0, 0, 6.2832), 1.6); g.restore(); }
    mug(g, x, y, MUGC[i], 1, rot, k < 1);
  });
}
const VMUG = { x: VX + 120 * K9, y: LCT - 110 * K9 };
function veraMug(g, t) {
  if (t < TL.SHOTS.find(s => s[0] === 'VERA_MED')[1]) return;
  mug(g, VMUG.x + 9, VMUG.y - 10, MUGC[4], 1.5, 0);
  for (const [tb, dx] of [[TL.BUTTON, -4], [TL.BUTTON + .25, 8]]) {
    if (t < tb) continue;
    const k = clamp((t - tb) / .16), [hx, hy] = handOf({ x: 420, fy: FEET }, { x: 127, y: -214 });
    if (k < 1) cube(g, lerp(hx + dx, VMUG.x + 9 + dx * .5, k), lerp(hy - 12, VMUG.y - 26, k * k), k * 2);
    else if (t < tb + .3) { const s = (t - tb - .16) / .14; g.save(); g.globalAlpha = 1 - s; for (const a of [-2.4, -1.57, -.7]) tEllipse(g, VMUG.x + 9 + Math.cos(a) * 18 * (1 + s), VMUG.y - 30 + Math.sin(a) * 16 * (1 + s), 3.4, 4.4, '#8a5a3a', 1.6); g.restore(); }
  }
}

// ---------------------------------------------------------------- Vera and Cleo
function veraState(t) {
  const o = { expr: 'fluster', mouth: mouthFor('VERA', t), blink: blinkAt(0, t), tube: false };
  if (t < V.L2.t) { o.expr = 'scheme'; o.point = .75 + .25 * smooth(0, .4, t); delete o.tube; }                           // "Five clones of me!"
  else if (t >= V.L5.t && t < endOf('L5') + .2) { o.expr = 'scheme'; o.point = .45 + .55 * smooth(w2('L5', 'boss') - .3, w2('L5', 'boss'), t); delete o.tube; }
  else if (t >= V.L8.t && t < endOf('L8') + .3) { o.point = smooth(w2('L8', 'get') - .3, w2('L8', 'get'), t); delete o.tube; if (!o.point) o.tube = false; }
  else if (t >= TL.SHUT && t < V.L10.t) o.expr = 'scheme';
  else if (t >= V.L10.t && t < V.L11.t - .3) { o.point = smooth(V.L10.t - .1, V.L10.t + .2, t); delete o.tube; }
  if (t >= TL.SHOTS.find(s => s[0] === 'VERA_MED')[1]) { o.expr = 'cool'; o.reachR = { x: 120, y: -110 }; delete o.point; delete o.tube; }
  return o;
}
const DIALL = { x: (DIALP.x - CX) / K9, y: (DIALP.y - LCT) / K9 }, GREST = { x: -20, y: -40 };
function cleoState(t) {
  const o = { expr: 'deadpan', mouth: mouthFor('CLEO', t), blink: blinkAt(1, t), look: -1 };
  if (t >= TL.RUN0 && t < V.L3.t) o.look = 1;                                                       // watching them at the coffee maker
  const rk = bump(TL.DIAL0 - .35, TL.DIAL0 + .05, TL.PRESS + .25, TL.PRESS + .55, t);
  if (rk > 0) o.reachL = lr(GREST, DIALL, rk);
  const pk = bump(TL.PRESS - .15, TL.PRESS, TL.PRESS + .25, TL.PRESS + .4, t);
  if (pk > 0) o.press = pk;
  if (t >= TL.THUMB0 && t < V.L11.t) { o.press = .3; o.expr = 'deadpan'; }
  if (t >= V.L9.t && t < TL.THUMB0) o.look = -.5;
  if (t >= V.L12.t) o.expr = 'smug';
  return o;
}

// ---------------------------------------------------------------- foreground (blurred, nearest plane): flasks in the lower corners
const FG_SCREEN = [[92, 1720, 1.25, '#b6ff3b'], [236, 1830, 1.0, '#ff5fa2'], [1004, 1760, 1.3, '#7ef0ff']];
let FGW = [];
function flask(g, x, y, k, col) {                                // a conical flask, base centre (x, y)
  g.save(); g.translate(x, y); g.scale(k, k);
  const p = gg => { gg.moveTo(-14, -120); gg.lineTo(14, -120); gg.lineTo(14, -70); gg.lineTo(58, 0); gg.lineTo(-58, 0); gg.lineTo(-14, -70); gg.closePath(); };
  tShape(g, 'rgba(225,255,245,.45)', p, 4);
  g.save(); g.beginPath(); p(g); g.clip(); g.fillStyle = col; g.fillRect(-70, -40, 140, 50); g.restore();
  tLine(g, [-22, -122, 22, -122], 6);
  g.restore();
}
function drawFG(g, cam, t, P) {
  for (let i = 0; i < FGW.length; i++) {
    const [x, y, k, col] = FGW[i], top = P.ey + (y - 130 * k) * P.Z, sx = P.ex + x * P.Z;
    if (top < H * .7 || sx < -200 || sx > W + 200) continue;                    // only ever in the lower 30% of the frame
    flask(g, x + Math.sin(t * .8 + i) * 2, y, k, col);
  }
}
// transitions through an object: a big flask across the lens into the coffee run; a flying mug into the suction
const WIPES = [[TL.SHOTS.find(s => s[0] === 'COFFEE')[1], 'flask'], [TL.SHOTS.find(s => s[0] === 'SUCTION')[1], 'mug']];
function wipes(g, t) {
  for (const [b, kind] of WIPES) {
    const k = (t - (b - .2)) / .4; if (k < 0 || k > 1) continue;
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.filter = 'blur(14px)';
    if (kind === 'flask') flask(g, lerp(-560, 1640, k), 1500 + Math.sin(k * 3.1) * 80, 9, '#b6ff3b');
    else mug(g, 540 + Math.sin(k * 3) * 80, lerp(2500, -600, k), MUGC[1], 26, -.6 + k * 1.2);
    g.restore();
  }
}

// ---------------------------------------------------------------- light: emitters for the bloom, the cool top rim and the key falloff
const EM = document.createElement('canvas'); EM.width = W / 2; EM.height = H / 2; const em = EM.getContext('2d');
function emitters(cam, t) {
  em.setTransform(1, 0, 0, 1, 0, 0); em.clearRect(0, 0, EM.width, EM.height);
  const at = P => em.setTransform(P.Z / 2, 0, 0, P.Z / 2, P.ex / 2, P.ey / 2);
  at(plane(cam, ZD.far));
  em.fillStyle = '#fff6d6'; em.beginPath(); em.ellipse(540, 238, 16, 20, 0, 0, 6.2832); em.fill();
  for (const sy of [700, 860]) for (let i = 0; i < 3; i++) { em.fillStyle = ['#b6ff3b', '#ff5fa2', '#7ef0ff'][(i + sy / 160) % 3 | 0]; em.fillRect(958 + i * 40 - 13, sy - 16, 26, 12); }
  at(plane(cam, ZD.mid));
  em.fillStyle = '#fff2bf'; em.beginPath(); em.ellipse(120, 344, 18, 9, 0, 0, 6.2832); em.fill();
  em.fillStyle = 'rgba(223,255,176,.7)'; em.beginPath(); em.ellipse(1000, 892, 30, 12, 0, 0, 6.2832); em.fill();
  at(plane(cam, 0));
  em.fillStyle = '#d8ff7a'; em.fillRect(500, 588, 90, 34);
  em.globalAlpha = clamp(podGlow(t) - .2) * .5; em.fillStyle = '#b6ff3b'; em.fillRect(POD.x0 + 20, POD.top + 20, POD.x1 - POD.x0 - 40, POD.bot - POD.top - 60); em.globalAlpha = 1;
  if (t >= TL.BREW - .1) { em.fillStyle = '#ff4d5e'; em.beginPath(); em.arc(1040, 1086, 8, 0, 6.2832); em.fill(); }
}
function bloom(g) {
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'lighter';
  g.filter = 'blur(7px)'; g.globalAlpha = .28; g.drawImage(EM, 0, 0, W, H);
  g.filter = 'blur(20px)'; g.globalAlpha = .18; g.drawImage(EM, 0, 0, W, H);
  g.restore();
}
const _k2Shade = k2Shade;
k2Shade = function (L, rx, ry, rw, rh, u2, side) {          // + a cool top rim (about 5 px, soft) and a warm key on top (VM18)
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
K2.LIGHT.vl.vig = .5; K2.LIGHT.vl.fall = .25;
const GRAIN = [0, 1, 2, 3].map(i => {
  const cvs = document.createElement('canvas'); cvs.width = cvs.height = 256; const g = cvs.getContext('2d'), im = g.createImageData(256, 256), r = mulberry32(1800 + i);
  for (let p = 0; p < im.data.length; p += 4) { const v = 128 + (r() - .5) * 120; im.data[p] = im.data[p + 1] = im.data[p + 2] = v; im.data[p + 3] = 255; }
  g.putImageData(im, 0, 0); return cvs;
});
function grain(g, t) {
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'overlay'; g.globalAlpha = .06;
  g.fillStyle = g.createPattern(GRAIN[Math.floor(t * 12) % 4], 'repeat'); g.fillRect(0, 0, W, H); g.restore();
}

// ---------------------------------------------------------------- lettering is never cut by the frame edge: a sign that would cross the
// edge at any moment of a shot stays out of that shot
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
  c.setTransform(1, 0, 0, 1, 0, 0); c.filter = 'none'; c.globalAlpha = 1; c.fillStyle = '#12302a'; c.fillRect(0, 0, W, H);
  // far: the lab wall, the window, the rent circles (soft)
  const far = plane(cam, ZD.far), farOk = signsIn(cam.sh, ZD.far, FAR_SIGNS);
  c.save(); setPlane(c, far); c.filter = `blur(${Math.max(1.2, coc(cam, ZD.far)).toFixed(2)}px)`;
  c.drawImage(farFor(farOk), -FARPAD, 0);
  drawWindow(c, tq, 0);
  if (farOk[0]) drawRentCircles(c, 19, 0);
  c.restore();
  // mid
  const mid = plane(cam, ZD.mid);
  c.save(); setPlane(c, mid); c.filter = `blur(${Math.max(.6, coc(cam, ZD.mid)).toFixed(2)}px)`; drawMid(c, tq); c.restore();
  // the cast plane
  const P = plane(cam, 0), ok = signsIn(cam.sh, 0, CAST_SIGNS); setPlane(c, P);
  if (K2.on) { K2.angle = 0; k2HookCtx(c); }
  const ms = [0, 1, 2, 3, 4].map(i => miniState(i, tq));
  drawPodBack(c, tq);
  for (const m of ms) if (m.where === 'pod') drawMini(c, m, tq);
  drawBoss(c, tq, ok);
  drawPodFront(c, tq, ok);
  drawVera2(c, VX, LCT, S, veraState(tq));
  veraMug(c, tq);
  drawCleo2(c, CX, LCT, S, cleoState(tq));
  c.drawImage(LAB_STATIC.front, 0, LCT - 40);
  if (!ok[3]) { c.fillStyle = '#262b3a'; c.fillRect(446, 1546, 188, 48); }
  drawMaker(c, tq);
  droppedMugs(c, tq);
  for (const m of ms) if (m.where === 'bench') drawMini(c, m, tq);
  for (const m of ms) if (m.where === 'head' || m.where === 'fly') drawMini(c, m, tq);
  // fg: blurred flasks, nearest the lens
  const fg = plane(cam, ZD.fg);
  if (fg) {
    const L = k2Layer(SC, 3), lc = L.getContext('2d'); lc.setTransform(1, 0, 0, 1, 0, 0); lc.clearRect(0, 0, W, H); lc.filter = 'none'; setPlane(lc, fg); drawFG(lc, cam, tq, fg);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.filter = `blur(${Math.max(8, coc(cam, ZD.fg)).toFixed(1)}px)`; c.drawImage(L, 0, 0); c.restore();
  }
  c.setTransform(1, 0, 0, 1, 0, 0);
  emitters(cam, tq); bloom(c);
  wipes(c, t);
  grain(c, t);
}
function render(t) { t = clamp(t, 0, DUR - 1e-3); drawScene(t); composeFrame(OUT, SC, t); endCard(OUT, t, 'vl'); }
window.render = render;

// ---------------------------------------------------------------- sound cues (what we see, where we see it)
const panX = x => Math.max(-1, Math.min(1, (x - 540) / 540));
window.EV = [
  { type: 'hum', t: 0, dur: DUR - TL.ENDCARD + .4, pan: 0 },                                       // the pod idles
  { type: 'teleport', t: 0, pan: 0 },                                                              // the door, the pop
  { type: 'cloth', t: .1, gdb: -6, pan: panX(VX) },
  ...[0, 1, 2, 3, 4].map(i => ({ type: 'blip', t: +(tp(i) + .45).toFixed(3), gdb: -7 + i * .5, pan: panX(HOME[i]) })).filter(e => e.t > 0),
  { type: 'clank', t: 2.0, gdb: -8, pan: 0 },                                                      // the door slides shut
  { type: 'cloth', t: V.L2.t + .1, gdb: -8, pan: -.2 },
  { type: 'whoosh', t: TL.RUN0 - .15, gdb: -4, pan: 0 },
  { type: 'steps', t: TL.RUN0, dur: 1.5, pan: .2 },
  { type: 'pour', t: TL.BREW, pan: .8 },
  { type: 'blip', t: TL.MUGS, gdb: -6, pan: .5 },
  { type: 'sip', t: TL.SIP0, pan: .3 }, { type: 'sip', t: TL.SIP0 + .45, gdb: -4, pan: .5 },
  ...['me', 'me#2', 'me#3'].map((w, i) => ({ type: 'cloth', t: +(w2('L4', w) - .1).toFixed(3), gdb: -9, pan: -.1 + i * .2 })),
  { type: 'cloth', t: w2('L5', 'boss') - .25, gdb: -6, pan: panX(VX) },
  { type: 'cloth', t: w2('L6', 'boss') - .3, gdb: -6, pan: .2 },
  { type: 'steps', t: TL.STAMP0, dur: 1.5, pan: -.3 },
  { type: 'whoosh', t: TL.STAMP1 + .05, gdb: -7, pan: -.4 },
  { type: 'flop', t: TL.HEAD, pan: panX(HEADP[0]) },                                               // onto Vera's head
  { type: 'cloth', t: w2('L8', 'get') - .25, gdb: -6, pan: panX(VX) },
  { type: 'sip', t: 25.05, gdb: -2, pan: panX(HEADP[0]) },
  { type: 'servo', t: TL.DIAL0 + .05, gdb: -6, pan: .25 },
  { type: 'clank', t: TL.TURN, gdb: -4, pan: .25 },                                                // the dial clicks to 1
  { type: 'blip', t: TL.PRESS, pan: .45 },                                                         // the button
  { type: 'whoosh', t: TL.SUCK0 - .15, gdb: -3, pan: 0 },
  { type: 'teleport', t: TL.SUCK0 + .05, gdb: 1, pan: 0 },                                         // the door opens, the suction
  { type: 'bloom', t: TL.SUCK0 + .3, gdb: -2, pan: 0 },
  ...SUCK.map((i, j) => ({ type: 'whoosh', t: +(ts(j) + .05).toFixed(3), gdb: -4 + j, pan: panX(j === 0 ? HEADP[0] : STO[i]) })),
  ...SUCK.map((i, j) => ({ type: 'clank', t: +(ts(j) + .35).toFixed(3), gdb: -11, pan: panX(j === 0 ? HEADP[0] : STO[i]) })),   // the mugs hit the bench
  { type: 'door_fall', t: TL.SHUT, pan: 0 },                                                       // the slam
  { type: 'flop', t: TL.SHUT + .08, gdb: -6, pan: .3 },                                            // the kept one bounces back
  { type: 'cloth', t: V.L10.t, gdb: -6, pan: panX(VX) },
  { type: 'blip', t: 34.4, gdb: -9, pan: -.2 },                                                    // the hop over to Vera
  { type: 'cloth', t: V.L11.t - .1, gdb: -8, pan: panX(VX) },
  { type: 'blip', t: TL.BUTTON + .16, gdb: -3, pan: 0 }, { type: 'blip', t: TL.BUTTON + .41, gdb: -5, pan: 0 },   // two sugars
  { type: 'sparkle', t: TL.BUTTON + .5, gdb: -4, pan: 0 },
];
(async () => {
  try {
    await toonFonts('../channel/brand/fonts/');
    buildLab();
    const P0 = plane(camAt(0), ZD.fg);                          // the flasks sit where frame 1 wants them (screen), on the fg plane
    FGW = FG_SCREEN.map(([sx, sy, k, col]) => [(sx - P0.ex) / P0.Z, (sy - P0.ey) / P0.Z, k, col]);
    if (typeof lintShots === 'function') lintShots(TL.SHOTS, CAM);
    render(0);
    window.READY = true;
  } catch (e) { window.INIT_ERROR = String(e && e.stack || e); }
})();

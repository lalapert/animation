// Void Mart, episode 21: "Shift Swap" (length_test: current, 40-45 s). A rainbow portal opens by the counter and a much happier Rae
// from another universe (pink hoodie, sparkles, a star clip, a SHIFT SWAP clipboard) asks: "Hi, Rae! I'm you, from another universe!
// Wanna swap shifts?" Our Rae: "No." Pip pops up from behind the counter: "Two Raes?! And one of them is smiling!" "In my universe,
// I love this job!" "In mine, I have this job." "Rae, were you ever like that?" "Week one. Then I met a customer." MAGS shows the
// week-one photo (the rookie from the training tape): "Frames are on sale!" Happy Rae snatches the coffee, sips, and fades into our
// Rae: the sparkles fall, the pink drains out, the eye bags arrive. "...Oh. I see." She snaps back: "Never mind! Bye!", tosses the
// mug back (Rae catches it without looking) and dives into the portal. "What was in that coffee?" "Experience." The portal opens
// again: a third, gloomier Rae holds out a SWAP? sheet. "No."
// Script: channel/scripts/VM21_shift_swap.md. Look 2 (TL.LOOK = 2, TL.ACT). Set: the store counter (vmkit.js buildStore).
// Camera/lighting as VM20 (channel/CAMERA_LIGHTING.md): a pinhole camera with parallax over four depth planes (the back wall, the
// string lights, the cast at the counter with the portal, blurred snacks in front), drawings on 2s under a camera that moves every
// frame, a cool top rim and a key falloff on the cast, bloom on the lights, the portal and the sparkles, a vignette and a fixed-seed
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

// ---------------------------------------------------------------- layout (store world, 1080 x 1920)
const S = 190, u = S / 100;
const SX = 330, PXM = 540, RX = RAE.x, GX = 330;               // happy Rae (left), Pip (middle, behind), our Rae (right), the third Rae
const MG = { x: MAGS.x, y: MAGS.y, s: MAGS.s }, mu = MG.s / 100;
const MAGSF = MG.y + 54 * mu;
const PORTAL = { x: 300, y: 790, r: 165 };                    // right behind happy Rae: she came through it
const SUN = { hood: '#ff7fc0', hoodS: '#dc5c9e' };            // happy Rae's hoodie; she fades to TOON.rae's
const CLIPB = { y: '#ffd23f', yS: '#f0b52a', paper: '#fffaf0', pink: '#ff3f8f' };
const GOTH = { hood: '#2c2a3a', hoodS: '#1c1a28', hair: '#151225', hairS: '#0d0b18', hairL: '#2c2648' };
function signText(g, s, x, y, size, col, align = 'center', lw = 8) {
  g.font = `400 ${size}px "Bungee"`; g.textAlign = align; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.lineWidth = lw; g.strokeStyle = TOON.ink; g.strokeText(s, x, y); g.fillStyle = col; g.fillText(s, x, y);
}
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, k) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], k)).toString(16).padStart(2, '0')).join(''); };
function sparkle4(g, x, y, r, col, a = 1) {                    // a four-point twinkle
  if (a <= 0 || r <= 0) return;
  g.save(); g.globalAlpha *= a; g.fillStyle = col; g.beginPath();
  g.moveTo(x, y - r); g.quadraticCurveTo(x + r * .12, y - r * .12, x + r, y); g.quadraticCurveTo(x + r * .12, y + r * .12, x, y + r);
  g.quadraticCurveTo(x - r * .12, y + r * .12, x - r, y); g.quadraticCurveTo(x - r * .12, y - r * .12, x, y - r); g.fill(); g.restore();
}
// the clipboard held at the chest (local rig units): w x h, the sheet's words; a = tilt
function clipboard(g, cx, cy, w, h, a, lines, board = CLIPB.y, boardS = CLIPB.yS, ink = CLIPB.pink) {
  g.save(); g.translate(cx, cy); g.rotate(a);
  const b = gg => gg.roundRect(-w / 2, -h / 2, w, h, 6);
  tShape(g, board, b, 3.2); tShade(g, b, boardS, gg => gg.rect(w * .3, -h / 2, w * .2, h));
  tShape(g, CLIPB.paper, gg => gg.rect(-w / 2 + 7, -h / 2 + 12, w - 14, h - 19), 2.4);
  tShape(g, '#9aa0b8', gg => gg.roundRect(-w * .2, -h / 2 - 5, w * .4, 14, 4), 2.6);          // the clip
  const fs = Math.min(w * .82 / Math.max(...lines.map(s => s.length)) * 1.5, h * .5 / lines.length);
  g.font = `400 ${fs}px "Bungee"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = ink;
  const lh = fs * 1.05, y0 = -h * .08 - (lines.length - 1) * lh / 2;
  lines.forEach((s, i) => g.fillText(s, 0, y0 + i * lh));
  g.strokeStyle = TOON.ink; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-w * .32, h * .34); g.lineTo(w * .32, h * .34); g.stroke();   // sign here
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
// Frame 0: both Raes' faces big and frontal, side by side: the same face, beaming and deadpan.
const CAM = {
  OPEN: [540, 1000, 1.85, 1.93],                              // "Hi, Rae! I'm you, from another universe! Wanna swap shifts?" (two-shot)
  RAE_CU: [740, 1000, 2.5, 2.56],                             // "No." (and a sip)
  THREE: [540, 1000, 1.7, 1.74],                              // Pip pops up between them: "Two Raes?!"
  SUNNY_CU: [SX, 1000, 2.5, 2.58],                            // "In my universe, I love this job!"
  RAE_CU2: [740, 1000, 2.55, 2.6],                            // "In mine, I have this job."
  PIP_OTS: [500, 1040, 2.3, 2.34],                            // OVER RAE'S SHOULDER: "Rae, were you ever like that?"
  RAE_CU3: [740, 990, 2.45, 2.75],                            // "Week one. Then I met a customer." (push in)
  MAGS_CU: [615, 250, 2.48, 2.53],                            // "I kept her photo! Frames are on sale!" (the hologram frame)
  GRAB: [740, 1000, 2.2, 2.25],                               // INSERT (screen space): a pink sleeve snatches the mug
  SUNNY_CU2: [SX, 1000, 2.5, 2.5],                            // "I'll start your shift!" the sip; the fade, keyed push in
  DASH: [440, 1020, 1.42, 1.46],                              // MEDIUM WIDE: the toss across the counter, the dash into the portal
  PIP_CU: [PXM, 1070, 2.5, 2.56],                             // "What was in that coffee?"
  RAE_CU4: [740, 1000, 2.6, 2.66],                            // "Experience."
  END: [600, 1000, 1.7, 1.38],                                // the third Rae; "No."; pull back for the card
};
CAM.SUNNY_CU2.k = [[TL.DRAIN, { x: SX, y: 1000, z: 2.5 }], [TL.DRAIN + 1.3, { x: SX, y: 975, z: 2.95 }]];
CAM.END.k = [[TL.OPEN2 - .05, { x: 600, y: 1000, z: 1.7 }], [TL.OPEN2 + .6, { x: 425, y: 1005, z: 1.38 }], [TL.BUTTON + .25, { x: 425, y: 1005, z: 1.38 }], [TL.BUTTON + 1.0, { x: 640, y: 1000, z: 1.62 }]];
SHOT2.fx('PIP_OTS', CAM.PIP_OTS, { ots: { who: 'RAE', x: 975, y: 1480, s: 330 }, blur: 11 });
const shotOf = t => { for (const s of TL.SHOTS) if (t >= s[1] && t < s[2]) return s; return TL.SHOTS[TL.SHOTS.length - 1]; };
function camAt(t) {
  const sh = shotOf(t), n = sh[0], C = CAM[n], sk = (t - sh[1]) / Math.max(.01, sh[2] - sh[1]);
  if (C.k) {                                                  // keyed moves: hold between keys, ease from one to the next
    let i = 0; while (i < C.k.length - 2 && t >= C.k[i + 1][0]) i++;
    const [[ta, A], [tb, B]] = [C.k[i], C.k[i + 1]], e = smooth(ta, tb, t);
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
  if (hide.includes(0)) wall(44, 310, 356, 430);                                                  // DAYS SINCE LAST INCIDENT
  if (hide.includes(1)) wall(774, 244, 986, 476);                                                 // EMPLOYEE OF THE MONTH
  return b;
}
const FAR_SIGNS = [[50, 320, 350, 424], [780, 250, 980, 470]];
const farCache = {};
const farFor = ok => { const hide = ok.map((v, i) => v ? -1 : i).filter(i => i >= 0), k = hide.join(','); return farCache[k] || (farCache[k] = buildFar(hide)); };

// ---------------------------------------------------------------- the mid plane: string lights and garland (as VM19, no banner)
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
  P.forEach((p, i) => { if (i % 9 === 0) return; tShape(g, BULB[i % 5], gg => gg.ellipse(p[0], p[1] + 12, 8, 12, 0, 0, 6.2832), 2.6); tShape(g, '#5b5f78', gg => gg.rect(p[0] - 5, p[1] - 2, 10, 6), 2); });
}
// ---------------------------------------------------------------- the portal (cast plane, left of the counter): open, shut, open, shut
function portalK(t) {
  const a = smooth(TL.GONE - .05, TL.SHUT, t), b = smooth(TL.OPEN2, TL.OPEN2 + .3, t), d = smooth(TL.BUTTON, TL.BUTTON + .3, t);
  return t < TL.OPEN2 ? 1 - a : b * (1 - d);
}
const RAINBOW = ['#ff4f9a', '#ffb13d', '#ffe14d', '#5fe3a0', '#5fc8ff', '#a77bff'];
function drawPortal(g, t) {
  const k = portalK(t); if (k <= .01) return;
  const { x, y, r } = PORTAL, rx = r * k, ry = r * 1.3 * k;
  g.save(); g.translate(x, y);
  tShape(g, '#1a0c3a', gg => gg.ellipse(0, 0, rx + 10, ry + 10, 0, 0, 6.2832), 5);
  for (let i = 0; i < 6; i++) {                                // rainbow rings, each turning
    const f = 1 - i / 6;
    g.save(); g.rotate(t * (i % 2 ? -1.6 : 2.2)); g.fillStyle = RAINBOW[i]; g.beginPath(); g.ellipse(0, 0, rx * f, ry * f, 0, 0, 6.2832); g.fill(); g.restore();
  }
  g.save(); g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, 6.2832); g.clip();
  g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 7; g.lineCap = 'round';
  for (let a = 0; a < 4; a++) {                                // swirl arms
    g.beginPath();
    for (let s = 0; s <= 1.001; s += .05) { const ang = t * 3 + a * 1.5708 + s * 4.2, rr = s; const px = Math.cos(ang) * rx * rr, py = Math.sin(ang) * ry * rr; s ? g.lineTo(px, py) : g.moveTo(px, py); }
    g.stroke();
  }
  g.restore();
  g.fillStyle = '#fff6fb'; g.beginPath(); g.ellipse(0, 0, rx * .16, ry * .16, 0, 0, 6.2832); g.fill();
  g.restore();
}

// ---------------------------------------------------------------- happy Rae: where she is, her clipboard, the mug, the fade
const holdsBoard = t => t < SH('GRAB')[1];
const fadeAt = t => t < TL.SNAP ? smooth(TL.DRAIN, TL.DRAIN + 1.1, t) : 0;
const flashAt = t => clamp(1 - Math.abs(t - TL.SNAP - .05) / .18);
const diveK = t => t < TL.DASH ? 0 : ease(clamp((t - TL.DASH - .25) / (TL.GONE - TL.DASH - .25)));   // a hop on the spot, then the dive
function sunnyX(t) { return lerp(SX, PORTAL.x, diveK(t)); }
const sunnyScale = t => lerp(1, .22, diveK(t));
const sunnyY = t => lerp(CT, PORTAL.y + 200 * .22 * u, diveK(t));
const sunnyOn = t => t < TL.GONE;
function sunnyMug(t) {                                        // null: no mug; else drawRae2's o.mug (0 counter .. 1 at the mouth)
  if (t < SH('SUNNY_CU2')[1] - .02 || t >= TL.TOSS) return null;
  const up = smooth(TL.SIP, TL.SIP + .3, t), down = smooth(TL.DRAIN + .5, TL.DRAIN + 1.0, t);
  return .32 + .68 * up * (1 - down);
}
function sunnyOutfit(g, torso, o) {                           // the vest as usual (a smiley on the tag), and the clipboard in both hands
  const vl = gg => { gg.moveTo(-54, 2); gg.lineTo(-57, -102); gg.bezierCurveTo(-56, -132, -42, -142, -28, -148); gg.lineTo(-12, -104); gg.lineTo(-14, 2); gg.closePath(); };
  const vr = gg => { gg.moveTo(54, 2); gg.lineTo(57, -102); gg.bezierCurveTo(56, -132, 42, -142, 28, -148); gg.lineTo(12, -104); gg.lineTo(14, 2); gg.closePath(); };
  tShape(g, TOON.orange, vl); tShape(g, TOON.orange, vr); tShade(g, vr, TOON.orangeS, gg => gg.rect(38, -160, 30, 170));
  nameTag(g, -35, -88, 30, 12, o.tagText || (o.fade > .5 ? 'RAE' : 'RAE :)'));
  if (o.board) clipboard(g, 0, -74 + o.board.bob, 108, 128, o.board.a, o.board.lines, o.board.col, o.board.colS, o.board.ink);
}
// a drawRae2 with another palette (TOON.rae is read at call time); o.pal = {hood, hoodS, hair?, hairS?, hairL?}
function raeAs(g, x, y, s, o) {
  const keep = TOON.rae; TOON.rae = Object.assign({}, keep, o.pal || {});
  try { drawRae2(g, x, y, s, o); } finally { TOON.rae = keep; }
  const L = o.l2 || {}, py = -178, ct = Math.cos(L.tilt || 0), st = Math.sin(L.tilt || 0);
  if (!o.clip) return;
  g.save(); g.translate(x, y); g.scale(s / 100, s / 100);     // the star clip in her hair rides on the head (Look 2 head offset)
  const hx = -30, hy = -276, X = ct * hx - st * (hy - py) + (L.hx || 0), Y = st * hx + ct * (hy - py) + (L.hy || 0) + py;
  g.translate(X, Y); g.rotate((L.tilt || 0) + o.clip.droop);
  drawStar(g, 0, o.clip.droop * 10, 13, o.clip.col, 2.6);
  g.restore();
}
K2CAST.sunny21 = { ...K2CAST.drawRae2, who: 'SUNNY' };
K2CAST.goth21 = { ...K2CAST.drawRae2, who: 'GOTH' };
const drawSunny = k2Wrap('sunny21', raeAs);
const drawGoth = k2Wrap('goth21', raeAs);
K2CAST.rae21 = K2CAST.drawRae2; K2CAST.pip21 = K2CAST.drawPip2;
const drawRae21 = k2Wrap('rae21', drawRae2), drawPip21 = k2Wrap('pip21', drawPip2);
function sunnyOpts(t) {
  const f = fadeAt(t), bob = Math.sin(t * 9) * 4;
  const o = { fade: f, who: 'SUNNY', expr: f < .55 ? 'beam' : 'deadpan', look: 1.2, blink: blinkAt(5, t), mouth: mouthFor('SUNNY', t), scanner: false, outfit: sunnyOutfit,
    pal: { hood: mix(SUN.hood, TOON.rae.hood, f), hoodS: mix(SUN.hoodS, TOON.rae.hoodS, f) }, clip: { col: mix('#ffe14d', '#9a92b0', f), droop: 1.3 * f } };
  if (t < V.L2.t) o.look = .3;                                                                   // "Hi, Rae! ..." to us, then to her
  if (holdsBoard(t)) {
    const a = Math.sin(t * 9) * .06;
    o.board = { bob, a, lines: ['SHIFT', 'SWAP'] };
    o.reachL = { x: -50, y: -22 + bob }; o.reachR = { x: 50, y: -22 + bob };
  }
  if (t >= V.L3.t && t < V.L4.t) { o.look = 1.0; }                                              // Pip pops up
  if (t >= V.L4.t && t < V.L5.t) { o.look = 0; }                                                // "I love this job!" to us
  if (t >= V.L6.t && t < SH('GRAB')[1]) { o.look = 1.4; }
  if (t >= V.L8.t && t < SH('GRAB')[1]) { o.look = .9; }
  const m = sunnyMug(t);
  if (m != null) { o.mug = m; o.look = 1.3; }
  if (t >= TL.SIP - .1 && t < TL.SNAP) o.look = 0;                                              // the sip, then "...Oh. I see." to us
  if (t >= TL.DRAIN + .9 && t < TL.SNAP) o.expr = 'sigh';
  if (t >= TL.SNAP) { o.expr = 'beam'; o.look = 1.4; }                                          // snapped back: "Never mind! Bye!"
  if (t >= TL.TOSS - .12 && t < TL.DASH + .05) { o.reachR = { x: 86, y: -176 }; o.mug = undefined; }   // the toss: arm up and out toward Rae
  if (t >= TL.DASH) {                                                                            // the dash: arms pumping, turned to the portal
    const sw = Math.sin(t * 16) * 26; o.reachR = undefined; o.armsDown = { l: -sw, r: sw, bend: 1.3 }; o.handY = 96; o.turn = -.6; o.look = -1.6; o.expr = 'beam';
  }
  return o;
}
function sparklesAround(g, t, x, y, s, f) {                   // happy Rae's sparkles (world): they twinkle, then fall and go out as she fades
  const k = s / 100, pts = [[-120, -300], [110, -330], [-140, -170], [130, -210], [-90, -380], [150, -120], [-150, -60], [100, -400]];
  pts.forEach(([px, py], i) => {
    const tw = .6 + .4 * Math.sin(t * 6 + i * 1.9), fall = f * f * (260 + i * 30), a = (1 - smooth(.45, .9, f)) * (1 - flashOff(t));
    sparkle4(g, x + px * k + Math.sin(t * 2 + i) * 6, y + py * k + fall, (16 + (i % 3) * 6) * k * tw, i % 2 ? '#ffe14d' : '#ffffff', a);
  });
  const fl = flashAt(t);                                       // the snap back: a pink ring flash
  if (fl > 0) { g.save(); g.globalAlpha = fl; g.strokeStyle = '#ff9ad5'; g.lineWidth = 18 * k; g.beginPath(); g.arc(x, y - 200 * k, (220 - 90 * fl) * k, 0, 6.2832); g.stroke(); g.restore(); }
}
const flashOff = t => t >= TL.DASH ? smooth(TL.DASH, TL.GONE, t) : 0;

// ---------------------------------------------------------------- Pip: hidden behind the counter until she pops up between them
function pipY(t) {
  if (t < TL.POP) return CT + 560;
  const k = clamp((t - TL.POP) / .3), over = Math.sin(k * Math.PI) * 40 * (1 - k);
  return lerp(CT + 560, CT, ease(k)) - over + Math.sin(t * 2.1) * 2;
}
function pipOpts(t) {
  const o = { expr: 'gasp', mouth: mouthFor('PIP', t), blink: blinkAt(3, t), look: -1.2 };
  if (t >= w2('L3', 'and') - .1 && t < V.L4.t) { o.look = -1.4; o.expr = 'grin'; }               // "And one of them is smiling!"
  if (t >= V.L4.t && t < V.L6.t) { o.look = t < V.L5.t ? -1.4 : 1.4; o.expr = t < V.L5.t ? 'grin' : 'worried'; }
  if (t >= V.L6.t && t < V.L8.t) { o.look = 1.4; o.expr = t < V.L7.t ? 'worried' : 'sad'; }      // "Rae, were you ever like that?"
  if (t >= V.L8.t && t < SH('GRAB')[1]) { o.look = .4; o.expr = 'grin'; }
  if (t >= SH('GRAB')[1] && t < TL.DRAIN + .4) { o.look = -1.4; o.expr = 'gasp'; }
  if (t >= TL.DRAIN + .4 && t < TL.SNAP) { o.look = -1.4; o.expr = 'worried'; }
  if (t >= TL.SNAP && t < TL.SHUT + .1) { o.look = -1.6; o.expr = 'gasp'; }
  if (t >= TL.SHUT + .1 && t < V.L13.t) { o.look = 0; o.expr = 'worried'; }                      // "What was in that coffee?"
  if (t >= V.L13.t) { o.look = 1.4; o.expr = 'sad'; }
  if (t >= TL.OPEN2) { o.look = -1.6; o.expr = 'gasp'; }
  return o;
}

// ---------------------------------------------------------------- our Rae: the mug (snatched, tossed back, caught without looking)
const RMUG0 = { x: RX + 40 * u, y: CT - 16 * u };              // her mug on the counter (world)
function raeMug(t) {
  if (t < SH('GRAB')[1] + .35) {
    if (t < TL.POP) return .35 + .65 * smooth(V.L2.t + .55, V.L2.t + .8, t) * (1 - smooth(V.L2.t + 1.0, V.L2.t + 1.25, t));   // "No." and a sip
    return .35;
  }
  if (t < TL.CATCH) return null;
  const bounce = .22 * Math.exp(-(t - TL.CATCH) * 9);
  return bounce + .32 * smooth(TL.CATCH + .3, TL.CATCH + .6, t) + .68 * smooth(TL.SIP2, TL.SIP2 + .3, t) * (1 - smooth(TL.SIP2 + .9, TL.SIP2 + 1.2, t));
}
function raeOpts(t) {
  const o = { expr: 'deadpan', look: -1.4, blink: blinkAt(1, t), mouth: mouthFor('RAE', t) };
  const m = raeMug(t); if (m != null) o.mug = m;
  if (t < V.L2.t - .1) o.look = 0;                                                             // frame 0: to us, unimpressed
  if (t >= TL.POP && t < V.L4.t) { o.look = -.8; o.expr = 'sigh'; }
  if (t >= V.L4.t && t < V.L5.t) { o.look = -1.5; o.expr = 'annoyed'; }
  if (t >= V.L5.t && t < V.L6.t) { o.look = 0; }                                                // "In mine, I have this job." to us
  if (t >= V.L6.t && t < V.L8.t) { o.look = -.9; o.expr = t >= w2('L7', 'then') ? 'sigh' : 'deadpan'; }
  if (t >= V.L8.t && t < SH('GRAB')[1]) { o.look = -.4; o.expr = 'annoyed'; }
  if (t >= SH('GRAB')[1] && t < TL.SNAP) { o.look = -1.5; o.expr = t >= TL.DRAIN + .6 ? 'smirk' : 'shocked'; }
  if (t >= TL.SNAP && t < TL.SHUT) { o.look = t < TL.TOSS ? -1.4 : 0; o.expr = 'deadpan'; }   // the catch: she does not look
  if (t >= TL.SHUT && t < V.L13.t) { o.look = -.9; }
  if (t >= V.L13.t) { o.look = 0; o.expr = 'smirk'; }                                          // "Experience."
  if (t >= TL.OPEN2) { o.look = 0; o.expr = 'deadpan'; }                                       // "No." without even looking
  return o;
}
function flyingMug(g, t) {                                    // the toss: from her hand across the counter to Rae's hand (world)
  if (t < TL.TOSS || t >= TL.CATCH) return;
  const k = (t - TL.TOSS) / (TL.CATCH - TL.TOSS), A = { x: SX + 86 * u, y: CT - 176 * u }, B = RMUG0;
  const x = lerp(A.x, B.x, k), y = lerp(A.y, B.y - 12 * u, k) - Math.sin(k * Math.PI) * 170;
  g.save(); g.translate(x, y); g.rotate(k * 6.2832 * 1.5); g.scale(u, u);
  tShape(g, '#fbf7ff', gg => gg.roundRect(-15, -16, 30, 32, 5), 3.4);
  tShape(g, '#fbf7ff', gg => gg.arc(17, 0, 8, -1.3, 1.3), 3.4);
  tShape(g, TOON.orange, gg => gg.rect(-15, -6, 30, 7), 2.2);
  g.restore();
}

// ---------------------------------------------------------------- the third Rae: black hoodie, a rain cloud, a SWAP? sheet
const gothK = t => smooth(TL.GOTH - .1, TL.GOTH + .25, t) * (1 - smooth(TL.BUTTON - .05, TL.BUTTON + .25, t));
function gothOpts(t) {
  const o = { who: 'GOTH', expr: 'sigh', look: 1.5, blink: false, mouth: null, scanner: false, outfit: sunnyOutfit, tagText: 'RAE.',
    pal: GOTH, board: { bob: 0, a: -.05, lines: ['SWAP?'], col: '#5a5670', colS: '#46435a', ink: '#3a3650' } };
  o.reachL = { x: -50, y: -22 }; o.reachR = { x: 50, y: -22 };
  return o;
}
function rainCloud(g, t, x, y, s) {
  const k = s / 100;
  for (let i = 0; i < 7; i++) { const f = ((t * 1.6 + i / 7) % 1); g.strokeStyle = 'rgba(126,180,255,.8)'; g.lineWidth = 3 * k; g.beginPath(); g.moveTo(x + (-50 + i * 16) * k, y + (10 + f * 120) * k); g.lineTo(x + (-53 + i * 16) * k, y + (24 + f * 120) * k); g.stroke(); }
  tShape(g, '#6a6880', gg => { gg.moveTo(x - 70 * k, y + 14 * k); gg.arc(x - 44 * k, y - 4 * k, 28 * k, 2.6, 5.2); gg.arc(x, y - 22 * k, 36 * k, 3.6, 6.0); gg.arc(x + 46 * k, y - 2 * k, 28 * k, 4.2, 6.9); gg.lineTo(x + 70 * k, y + 14 * k); gg.closePath(); }, 3 * k);
}
function drawGothHere(g, t) {
  const k = gothK(t); if (k <= .01) return;
  const x = lerp(PORTAL.x, GX, k), s = S * lerp(.22, 1, k), y = lerp(PORTAL.y + 200 * .22 * u, CT, k);
  drawGoth(g, x, y, s, gothOpts(t));
  rainCloud(g, t, x + 6 * s / 100, y - 372 * s / 100, s);
}

// ---------------------------------------------------------------- MAGS and his hologram: Rae's week-one photo, framed, ON SALE
function mags21(g, x, y, s, o) { drawMags(g, x, y, s, o); }
K2CAST.mags21 = { ...K2CAST.drawMags };
const drawMags21 = k2Wrap('mags21', mags21);
const HOLO = { x0: 600, y0: 70, x1: 820, y1: 420 };
const holoOn = t => t >= w2('L8', 'i') - .1 && t < SH('GRAB')[1];
function drawMagsHere(g, t) {
  tShape(g, '#3a2a6a', gg => gg.rect(MG.x - 8, -200, 16, MG.y + 204), 4);
  const glow = (t >= V.L8.t && t < endOf('L8') + .2) ? 70 : 26;
  drawMags21(g, MG.x, MG.y, MG.s, { talk: talkLevel('MAGS', t), glow });
}
function hologram(g, t) {
  if (!holoOn(t)) return;
  const a = w2('L8', 'i') - .1, k = smooth(a, a + .25, t), x0 = HOLO.x0, y0 = HOLO.y0, w = HOLO.x1 - x0, h = HOLO.y1 - y0;
  g.save(); g.globalAlpha = .9 * k;
  g.fillStyle = 'rgba(126,240,255,.14)'; g.beginPath(); g.moveTo(MG.x + 20, MAGSF); g.lineTo(x0, y0 + 20); g.lineTo(x0, y0 + h - 10); g.closePath(); g.fill();   // the beam
  g.translate(x0 + w / 2, y0 + h / 2); g.scale(lerp(.6, 1, k), lerp(.6, 1, k)); g.rotate(.03 + Math.sin(t * 2) * .012);
  tShape(g, '#e8b64a', gg => gg.roundRect(-w / 2, -h / 2, w, h, 10), 5);                         // a gold frame
  tShape(g, '#4a3192', gg => gg.rect(-w / 2 + 16, -h / 2 + 16, w - 32, h - 32), 3);
  g.save(); g.beginPath(); g.rect(-w / 2 + 16, -h / 2 + 16, w - 32, h - 32); g.clip();
  drawRae2(g, 0, h / 2 + 40, 92, { expr: 'beam', tag: 'NEW', look: 0, blink: false, scanner: false, look2: false });   // the rookie (VM15)
  g.restore();
  signText(g, 'WEEK 1', 0, -h / 2 - 2, 30, '#fff4d8', 'center', 6);
  g.save(); g.translate(w / 2 - 26, h / 2 - 34); g.rotate(-.25);
  tShape(g, '#ff4f5e', gg => gg.roundRect(-58, -22, 116, 44, 8), 3); signText(g, 'SALE!', 0, 2, 26, '#ffffff', 'center', 5); g.restore();
  g.fillStyle = 'rgba(255,255,255,.10)'; for (let y = -h / 2 + 4; y < h / 2; y += 8) g.fillRect(-w / 2 + 3, y, w - 6, 3);   // scan lines
  g.restore();
}

// ---------------------------------------------------------------- foreground (blurred, nearest plane): a cup noodle, a donut box, a soda can
function drawFG(g, t, n) {
  // the opening two-shot is tight: gather the three props into its lower frame (frame 0 shows all three)
  if (n === 'OPEN') { g.translate(560, 1590); g.scale(.62, .62); g.translate(-540, -1700); }
  // a cup noodle (left)
  tShape(g, '#fbf7ff', gg => { gg.moveTo(40, 1380); gg.lineTo(300, 1380); gg.lineTo(272, 1700); gg.lineTo(68, 1700); gg.closePath(); }, 6);
  tShape(g, '#e23b4a', gg => gg.rect(56, 1470, 228, 70), 4);
  tShape(g, '#ffd23f', gg => gg.ellipse(170, 1380, 134, 26, 0, 0, 6.2832), 5);
  // a donut box (middle), pink with a window
  tShape(g, '#ff8fb8', gg => gg.rect(420, 1520, 300, 170), 6); tShape(g, '#f06a9c', gg => gg.rect(420, 1490, 300, 36), 5);
  tShape(g, '#ffe9c4', gg => gg.roundRect(470, 1560, 200, 70, 14), 4);
  tShape(g, '#c98a4a', gg => gg.arc(520 + Math.sin(t) * 2, 1596, 26, 0, 6.2832), 3);
  // a soda can (right)
  tShape(g, '#3fa4ff', gg => gg.roundRect(880, 1400, 150, 290, 26), 6);
  tShape(g, '#c9c2d6', gg => gg.ellipse(955, 1404, 75, 16, 0, 0, 6.2832), 4);
  tShape(g, '#ffffff', gg => gg.rect(880, 1500, 150, 40), 3);
}
// transitions through an object: a big pink sparkle across the lens over the cut
const WIPES = [[SH('GRAB')[1], 1], [SH('PIP_CU')[1], 0]];
function wipes(g, t) {
  for (const [b, side] of WIPES) {
    const k = (t - (b - .2)) / .4; if (k < 0 || k > 1) continue;
    const x = side ? lerp(-600, 1680, k) : lerp(1680, -600, k), y = 960 + Math.sin(k * Math.PI) * 140;
    g.save(); g.filter = 'blur(14px)'; sparkle4(g, x, y, 760, '#ff9ad5', .95); sparkle4(g, x, y, 380, '#fff6fb', .9); g.restore();
  }
}

// ---------------------------------------------------------------- the GRAB insert (screen space): a pink sleeve snatches Rae's mug
const BLUR = document.createElement('canvas'); BLUR.width = W; BLUR.height = H;
function grabInsert(g, t) {
  const b = BLUR.getContext('2d'); b.setTransform(1, 0, 0, 1, 0, 0); b.filter = 'blur(16px)'; b.drawImage(SC, 0, 0); b.filter = 'none';
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(BLUR, 0, 0); g.fillStyle = 'rgba(20,8,48,.25)'; g.fillRect(0, 0, W, H);
  const s0 = SH('GRAB')[1], tt = t - s0, reach = ease(clamp(tt / .35)), yank = ease(clamp((tt - .5) / .4));
  g.translate(560 - yank * 1300, 1000);
  // her pink sleeve from the left edge, the hand closing on the handle
  const hx = lerp(-900, -330, reach) + yank * 0, hy = 40;
  tTube(g, [-1300, 260, -800, 120, hx - 40, hy + 10], 130, SUN.hood, SUN.hoodS);
  for (let i = 0; i < 4; i++) sparkle4(g, hx - 260 - i * 160, hy - 120 + (i % 2) * 220, 30, '#ffe14d', .9);
  // the mug, full and steaming
  const mug = gg => gg.roundRect(-290, -300, 580, 640, 46);
  tShape(g, '#fbf7ff', gg => { gg.arc(-300, 20, 120, 1.9, 4.4); gg.arc(-300, 20, 64, 4.4, 1.9, true); gg.closePath(); }, 10);   // the handle (left)
  tShape(g, '#fbf7ff', mug, 10);
  tShade(g, mug, '#e2dcef', gg => gg.rect(180, -300, 120, 640));
  tShape(g, TOON.orange, gg => gg.rect(-290, 150, 580, 70), 8);
  tShape(g, '#5a3418', gg => gg.ellipse(0, -300, 270, 46, 0, 0, 6.2832), 8);
  g.fillStyle = 'rgba(255,220,180,.35)'; g.beginPath(); g.ellipse(-80, -310, 90, 12, 0, 0, 6.2832); g.fill();
  for (let i = 0; i < 3; i++) {
    const f = ((t * .5 + i * .33) % 1), x = -110 + i * 110;
    g.save(); g.globalAlpha = .6 * (1 - f); g.strokeStyle = '#ffffff'; g.lineWidth = 16; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x, -360 - f * 120); g.bezierCurveTo(x + 40, -420 - f * 120, x - 40, -480 - f * 120, x + 10, -540 - f * 120); g.stroke(); g.restore();
  }
  tHand(g, hx, hy, 50, TOON.rae.skin, TOON.rae.skinS);
  g.restore();
  // Rae's purple sleeve and hand on the right, left behind on the counter (screen space, does not move with the mug)
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  const rx = 1010 + yank * 30;
  tTube(g, [1400, 1500, 1200, 1380, rx + 40, 1300], 120, TOON.rae.hood, TOON.rae.hoodS);
  tHand(g, rx, 1290, 46, TOON.rae.skin, TOON.rae.skinS);
  g.restore();
}

// ---------------------------------------------------------------- frame 0: the premise labels (the same face, twice)
function premiseCard(g, t) {
  const a = 1 - smooth(3.0, 3.3, t); if (a <= 0) return;
  g.save(); g.globalAlpha = a;
  for (const [x, s, col] of [[300, 'HAPPY RAE', '#ff9ad5'], [790, 'OUR RAE', TOON.orangeL]]) {
    g.font = '400 64px "Bungee"'; const tw = g.measureText(s).width;
    g.fillStyle = 'rgba(18,10,42,.78)'; g.beginPath(); g.roundRect(x - tw / 2 - 30, 196, tw + 60, 112, 26); g.fill();
    g.beginPath(); g.moveTo(x - 22, 306); g.lineTo(x + 22, 306); g.lineTo(x, 334); g.closePath(); g.fill();
    signText(g, s, x, 254, 64, col, 'center', 10);
  }
  g.restore();
}

// ---------------------------------------------------------------- light: emitters for the bloom, the cool top rim and the key falloff
const EM = document.createElement('canvas'); EM.width = W / 2; EM.height = H / 2; const em = EM.getContext('2d');
function emitters(cam, t) {
  em.setTransform(1, 0, 0, 1, 0, 0); em.clearRect(0, 0, EM.width, EM.height);
  const far = plane(cam, ZD.far), mid = plane(cam, ZD.mid), cast = plane(cam, 0);
  const at = (P) => em.setTransform(P.Z / 2, 0, 0, P.Z / 2, P.ex / 2, P.ey / 2);
  at(far); em.fillStyle = '#fff6d6'; for (const x of [120, 760]) { em.beginPath(); em.roundRect(x, 118, 200, 18, 9); em.fill(); }
  at(mid); lightsPath(t).forEach((p, i) => { if (i % 9 === 0) return; em.fillStyle = BULB[i % 5]; em.beginPath(); em.arc(p[0], p[1] + 12, 11, 0, 6.2832); em.fill(); });
  at(cast);
  em.fillStyle = '#ff6f8a'; em.beginPath(); em.arc(MG.x + 6 * mu, MAGSF, 22 * mu, 0, 6.2832); em.fill();       // MAGS's eye
  const pk = portalK(t);
  if (pk > .01) { em.globalAlpha = .3; em.fillStyle = '#ff7fc0'; em.beginPath(); em.ellipse(PORTAL.x, PORTAL.y, PORTAL.r * pk * 1.05, PORTAL.r * 1.35 * pk, 0, 0, 6.2832); em.fill(); em.globalAlpha = 1; }
  if (sunnyOn(t)) { const f = fadeAt(t); if (f < .9) sparklesAround(em, t, sunnyX(t), sunnyY(t), S * sunnyScale(t), f); }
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
  const t = document.createElement('canvas'); t.width = t.height = 256; const g = t.getContext('2d'), im = g.createImageData(256, 256), r = mulberry32(2000 + i);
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
  const far = plane(cam, ZD.far), farOk = signsIn(cam.sh, ZD.far, FAR_SIGNS);
  c.save(); c.setTransform(far.Z, 0, 0, far.Z, far.ex - FARPAD * far.Z, far.ey); c.filter = `blur(${Math.max(1.2, coc(cam, ZD.far)).toFixed(2)}px)`;
  c.drawImage(farFor(farOk), 0, 0); c.restore();
  const mid = plane(cam, ZD.mid);
  c.save(); setPlane(c, mid); c.filter = `blur(${Math.max(.6, coc(cam, ZD.mid)).toFixed(2)}px)`;
  drawMid(c, tq); c.restore();
  const P = plane(cam, 0); setPlane(c, P);
  drawPortal(c, t);
  if (K2.on) { K2.angle = 0; k2HookCtx(c); }
  drawMagsHere(c, tq);
  hologram(c, tq);
  drawGothHere(c, tq);
  if (tq >= TL.POP) drawPip21(c, PXM, pipY(tq), S, pipOpts(tq));                  // Pip, behind the two Raes
  drawRae21(c, RX, CT + Math.sin(tq * 1.7 + 1) * 1.5, S, raeOpts(tq));
  if (sunnyOn(tq)) {
    const x = sunnyX(tq), run = tq >= TL.DASH && diveK(tq) < .05 ? -Math.abs(Math.sin(tq * 16)) * 22 : 0, sc = sunnyScale(tq), y = sunnyY(tq);
    drawSunny(c, x, y + Math.sin(tq * 2.3) * 2 + run, S * sc, sunnyOpts(tq));
    setPlane(c, P); sparklesAround(c, tq, x, y, S * sc, fadeAt(tq));
  }
  setPlane(c, P);
  flyingMug(c, tq);
  c.setTransform(P.Z, 0, 0, P.Z, P.ex, P.ey);
  tShape(c, TOON.orange, gg => gg.rect(-420, CT, 420, 40), 5); tShape(c, TOON.orange, gg => gg.rect(W, CT, 420, 40), 5);
  c.fillStyle = '#3a2470'; c.fillRect(-420, CT + 42, 420, H); c.fillRect(W, CT + 42, 420, H);
  c.drawImage(STATIC.front, 0, CT);
  const fg = plane(cam, ZD.fg);
  if (fg) { const L = k2Layer(SC, 3), lc = L.getContext('2d'); lc.setTransform(1, 0, 0, 1, 0, 0); lc.clearRect(0, 0, W, H); lc.filter = 'none'; setPlane(lc, fg); drawFG(lc, tq, cam.n);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.filter = `blur(${Math.max(8, coc(cam, ZD.fg)).toFixed(1)}px)`; c.drawImage(L, 0, 0); c.restore(); }
  c.setTransform(1, 0, 0, 1, 0, 0);
  emitters(cam, tq); bloom(c);
  if (cam.n === 'GRAB') grabInsert(c, tq);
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
  { type: 'space_swoosh', t: 0, pan: -.6, g: .35 },                                                // frame 1: the portal hums behind her
  { type: 'page', t: .25, pan: -.3, g: .45 },                                                      // the clipboard waggles
  { type: 'sparkle', t: w2('L1', 'hi') - .05, pan: -.3, g: .35 },
  { type: 'sip', t: V.L2.t + .55, pan: .3, g: .35 },                                               // "No." and a sip
  { type: 'boing', t: TL.POP, pan: 0, g: .6 },                                                     // Pip pops up
  { type: 'sparkle', t: w2('L4', 'love') - .1, pan: -.2, g: .45 },                                 // "I love this job!"
  { type: 'mags_servo', t: V.L8.t - .35, pan: 0, g: .6 },                                          // MAGS turns
  { type: 'holo', t: w2('L8', 'i') - .1, pan: .3, g: .5 },                                         // the week-one photo
  { type: 'whoosh', t: WIPES[0][0] - .15, pan: .2, g: .3 },                                        // the sparkle across the lens
  { type: 'catch', t: SH('GRAB')[1] + .4, pan: .1, g: .6 },                                        // the hand closes on the mug
  { type: 'whoosh', t: SH('GRAB')[1] + .5, pan: -.4, g: .35 },                                     // snatched
  { type: 'gulp', t: TL.SIP + .25, pan: -.2, g: .5 },                                              // she gulps the coffee
  { type: 'reappear', t: TL.DRAIN, pan: -.2, g: .5 },                                              // the sparkles fizzle out
  { type: 'descend', t: TL.DRAIN + .15, pan: -.2, g: .45 },                                        // the slide whistle as the colour drains
  { type: 'sparkle', t: TL.SNAP, pan: -.2, g: .6 },                                                // snaps back to pink
  { type: 'whoosh', t: TL.TOSS, pan: .2, g: .35 },                                                 // the toss
  { type: 'catch', t: TL.CATCH, pan: .5, g: .8 },                                                  // caught without looking
  { type: 'run_lab', t: TL.DASH, pan: -.4, g: .7 },                                                // the dash
  { type: 'teleport', t: TL.GONE - .25, pan: -.6, g: .6 },                                         // into the portal, and it shuts
  { type: 'whoosh', t: WIPES[1][0] - .15, pan: -.2, g: .3 },
  { type: 'sip', t: TL.SIP2 + .1, pan: .3, g: .4 },                                                // "Experience." and a sip
  { type: 'space_swoosh', t: TL.OPEN2, pan: -.6, g: .45 },                                         // the portal opens again
  { type: 'page', t: TL.GOTH + .3, pan: -.5, g: .4 },                                              // SWAP?
  { type: 'reappear', t: TL.BUTTON, pan: -.6, g: .55 },                                            // the portal snaps shut on her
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

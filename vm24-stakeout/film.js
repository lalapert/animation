// Void Mart, episode 24: "Stakeout" (length_test: current). Pip and Rae stay after their shift with an instant camera to catch
// whoever cleans the store at night. Both fall asleep. They wake under blankets, the floor is a mirror, and the picture in the
// camera is of the two of them asleep: "NICE TRY!". Nobody else is ever drawn: only results (sound, a gleam, blankets, writing).
// The camera, light and grade are VM23's. Deterministic: render(t) draws frame t; window.EV lists the sound cues.
'use strict';
const cv = document.getElementById('c'), OUT = cv.getContext('2d', { alpha: false });
const SC = document.createElement('canvas'); SC.width = W; SC.height = H;
const c = SC.getContext('2d', { alpha: false });
const DUR = TL.DUR; window.DUR = DUR;
const V = Object.fromEntries(TL.VO.map(v => [v.id, v]));
const endOf = k => V[k].t + V[k].dur;
const smooth = (a, b, t) => ease(clamp((t - a) / (b - a)));
const ON2 = t => Math.floor(t * 12 + 1e-6) / 12;
function w2(k, word) { const v = TL.W[k + ':' + word]; if (v == null) throw new Error('no word cue ' + k + ':' + word); return v; }
const SH = n => TL.SHOTS.find(s => s[0] === n);
const TAU = 6.2832;
const inShot = (n, t) => { const s = SH(n); return t >= s[1] && t < s[2]; };

// ---------------------------------------------------------------- layout (store world, 1080 x 1920)
const S = 190, u = S / 100;
const PX = 330, RX = 740;                                     // Pip (left), Rae (right)
const KX = 535;                                              // the camera's place on the counter after the night
TL.NEXTLINE = 'NEXT: VOLT LABS';
const MG = { x: MAGS.x, y: MAGS.y, s: MAGS.s }, mu = MG.s / 100;
const MAGSF = MG.y + 54 * mu;
function signText(g, s, x, y, size, col, align = 'center', lw = 8) {
  g.font = `400 ${size}px "Bungee"`; g.textAlign = align; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.lineWidth = lw; g.strokeStyle = TOON.ink; g.strokeText(s, x, y); g.fillStyle = col; g.fillText(s, x, y);
}
function sparkle4(g, x, y, r, col, a = 1) {
  if (a <= 0 || r <= 0) return;
  g.save(); g.globalAlpha *= a; g.fillStyle = col; g.beginPath();
  g.moveTo(x, y - r); g.quadraticCurveTo(x + r * .12, y - r * .12, x + r, y); g.quadraticCurveTo(x + r * .12, y + r * .12, x, y + r);
  g.quadraticCurveTo(x - r * .12, y + r * .12, x - r, y); g.quadraticCurveTo(x - r * .12, y - r * .12, x, y - r); g.fill(); g.restore();
}
const hash = i => { const x = Math.sin(i * 12.9898) * 43758.5453; return x - Math.floor(x); };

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
const CAM = {
  OPEN: [530, 1085, 1.54, 1.62],                               // Pip pops up with the camera, flash
  PIP_CU: [335, 1108, 2.4, 2.5],                              // "...cleans our store every night!"
  RAE_CU: [735, 1000, 2.5, 2.56],                             // "Our shift ended an hour ago."
  TWO: [535, 1040, 1.34, 1.38],                               // "The third clerk won't catch itself, Rae!"
  MAGS_CU: [615, 285, 2.48, 2.53],                            // "Stakeout coffee!"
  PIP_NAP: [338, 1085, 2.05, 2.35],                           // "I won't even blink."
  RAE_NAP: [735, 1000, 2.1, 2.45],                            // "Eleven seconds. Amateur."
  NIGHT: [535, 1040, 1.3, 1.42],                              // the night; nobody is seen
  WAKE: [335, 1050, 2.45, 2.52],                              // "I blinked!"
  RAE_LOOK: [735, 1000, 2.5, 2.55],                           // "Pip, look at the floor."
  FLOOR: [535, 1038, 1.05, 1.05],                             // the mirror floor (own composition)
  MIRROR: [335, 1000, 3.2, 3.3],                              // INSERT (whole face): Pip's reflection
  PIP_CAM: [335, 1112, 2.3, 2.42],                            // "Wait! The camera took a picture!"
  PHOTO: [535, 1000, 3.2, 3.3],                               // INSERT (whole faces): the picture
  RAE_END: [735, 1000, 2.55, 2.62],                           // "I look rested."
  END: [535, 960, 1.45, 1.1],                                 // the camera goes off by itself; pull back for the card
};
CAM.END.k = [[SH('END')[1], { x: 535, y: 1010, z: 1.42 }], [TL.BUTTON + .5, { x: 535, y: 990, z: 1.34 }], [TL.BUTTON + 1.4, { x: 535, y: 870, z: 1.1 }]];
const shotOf = t => { for (const s of TL.SHOTS) if (t >= s[1] && t < s[2]) return s; return TL.SHOTS[TL.SHOTS.length - 1]; };
function camAt(t) {
  const sh = shotOf(t), n = sh[0], C = CAM[n], sk = (t - sh[1]) / Math.max(.01, sh[2] - sh[1]);
  let r;
  if (C.k) {
    let i = 0; while (i < C.k.length - 2 && t >= C.k[i + 1][0]) i++;
    const [[ta, A], [tb, B]] = [C.k[i], C.k[i + 1]], e = smooth(ta, tb, t);
    r = { n, sh, x: lerp(A.x, B.x, e), y: lerp(A.y, B.y, e), z: lerp(A.z, B.z, e) };
  } else r = { n, sh, x: C[0], y: C[1], z: lerp(C[2], C[3], ease(clamp(sk))) };
  return r;
}
// ---------------------------------------------------------------- who is in which shot: a cast member whose body is cut by the frame
// edge and whose face is not fully in is left out of that shot (no half faces)
const CASTX = { PIP: [PX, 88, 112], RAE: [RX, 78, 118] };
const hideCache = {};
function hidden(sh) {
  if (hideCache[sh[0]]) return hideCache[sh[0]];
  const set = new Set();
  for (let i = 0; i <= 8; i++) {
    const P = plane(camAt(lerp(sh[1], sh[2] - 1e-3, i / 8)), 0);
    for (const [who, [x, fw, bw]] of Object.entries(CASTX)) {
      const f0 = toScr(P, x - fw, 0)[0], f1 = toScr(P, x + fw, 0)[0], b0 = toScr(P, x - bw, 0)[0], b1 = toScr(P, x + bw, 0)[0];
      const bodyIn = b1 > 0 && b0 < W, faceIn = f0 >= 0 && f1 <= W;
      if (bodyIn && !faceIn) set.add(who);
    }
  }
  return (hideCache[sh[0]] = set);
}

// ---------------------------------------------------------------- the back wall (far plane) and the string lights (mid plane), as VM22
let FAR = null;
const FARPAD = 320;
function buildFar() {
  const b = document.createElement('canvas'); b.width = W + FARPAD * 2; b.height = H + 200; const g = b.getContext('2d');
  const wg = g.createLinearGradient(0, 0, 0, CT); wg.addColorStop(0, '#2a1858'); wg.addColorStop(1, '#3a2270');
  g.fillStyle = wg; g.fillRect(0, 0, b.width, b.height);
  g.fillStyle = '#2c1a5e'; g.fillRect(0, CT + 40, b.width, b.height);
  g.fillStyle = '#1e1044'; g.fillRect(0, 0, b.width, 96);
  g.fillStyle = '#24124a'; g.fillRect(0, 470, FARPAD + 4, CT - 470); g.fillRect(W + FARPAD - 4, 470, FARPAD + 4, CT - 470);
  for (let r = 0; r < 5; r++) for (const x0 of [0, W + FARPAD]) tShape(g, '#4a3192', gg => gg.rect(x0 + 6, 620 + r * 140, FARPAD - 12, 14), 3);
  g.drawImage(STATIC.store, FARPAD, 0);
  return b;
}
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


// ---------------------------------------------------------------- the instant camera: origin at its centre, 96 x 68
function camLocal(g, photo = 0) {
  if (photo > 0) { tShape(g, '#fbf7ff', gg => gg.rect(4, -34 - 34 * photo, 36, 40), 2.6); tShape(g, '#4a3192', gg => gg.rect(8, -30 - 34 * photo, 28, 26), 1.6); }
  tShape(g, '#e23b4a', gg => gg.roundRect(-40, -42, 20, 12, 4), 2.8);
  const b = gg => gg.roundRect(-48, -34, 96, 68, 12);
  tShape(g, '#ffd23f', b, 3.4); tShade(g, b, '#e0a92a', gg => gg.rect(-50, 18, 100, 20));
  ['#ff5f7e', '#ff9a3d', '#5fe3cc'].forEach((col, i) => { g.fillStyle = col; g.fillRect(-46, 6 + i * 4, 92, 4); });
  tShape(g, '#e9f6ff', gg => gg.roundRect(16, -28, 26, 16, 4), 2.6);
  tShape(g, '#2b2440', gg => gg.roundRect(-42, -26, 16, 11, 3), 2.2);
  tEllipse(g, -2, 0, 25, 25, '#3a3f58', 3.2); tEllipse(g, -2, 0, 17, 17, '#1b1636', 2.6); tEllipse(g, -2, 0, 9, 9, '#4a63b8', 1.6);
  g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.ellipse(-9, -7, 4.5, 3, -.6, 0, TAU); g.fill();
}
const HELDK = 1.36, HELDY = -52, SITK = 1.3;                   // held in both hands / standing on the counter (rig units)
const held = t => t < TL.DROP || inShot('PIP_CAM', t);
function worldCam(g, t) {                                      // the camera when nobody holds it
  if (held(t) || ['WAKE', 'RAE_LOOK', 'RAE_END', 'RAE_NAP'].some(n => inShot(n, t))) return;   // never cut in half by the frame edge
  const night = t < TL.WAKE, k = night ? clamp((t - TL.DROP) / .14) : 1, x = night ? PX : KX;
  const kick = t >= TL.BUTTON ? Math.exp(-(t - TL.BUTTON) * 7) * Math.sin((t - TL.BUTTON) * 40) * 6 : 0;
  g.save(); g.translate(x, CT + lerp(HELDY, -34 * SITK, k) * u + Math.min(0, kick)); g.rotate(kick * .008); g.scale(lerp(HELDK, SITK, k) * u, lerp(HELDK, SITK, k) * u);
  camLocal(g, 0); g.restore();
}
// ---------------------------------------------------------------- blankets (rig units, round the shoulders)
const BL = { PIP: { col: '#e2574c', sh: '#b93f3c', ln: '#ffd9b0', y: -117, w: 70 }, RAE: { col: '#4f86d9', sh: '#3a66b0', ln: '#d6ecff', y: -146, w: 78 } };
function blanketLocal(g, who) {
  const B = BL[who], y = B.y, w = B.w, p = gg => { gg.moveTo(-26, y); gg.quadraticCurveTo(-w * .9, y + 8, -w, y + 46); gg.quadraticCurveTo(-w - 16, -40, -w - 12, 40); gg.lineTo(w + 12, 40);
    gg.quadraticCurveTo(w + 16, -40, w, y + 46); gg.quadraticCurveTo(w * .9, y + 8, 26, y); gg.quadraticCurveTo(0, y + 20, -26, y); gg.closePath(); };
  tShape(g, B.col, p, 3.4);
  g.save(); g.beginPath(); p(g); g.clip(); g.strokeStyle = B.ln; g.globalAlpha = .55; g.lineWidth = 5;
  for (let x = -100; x <= 100; x += 26) { g.beginPath(); g.moveTo(x * .8, y - 10); g.lineTo(x * 1.1, 50); g.stroke(); }
  for (let yy = y + 26; yy < 50; yy += 28) { g.beginPath(); g.moveTo(-110, yy + 8); g.quadraticCurveTo(0, yy - 6, 110, yy + 8); g.stroke(); }
  g.restore();
  tShade(g, p, B.sh, gg => { gg.moveTo(34, y); gg.quadraticCurveTo(30, -40, 46, 44); gg.lineTo(120, 44); gg.lineTo(120, y); gg.closePath(); });
  tCurve(g, 4, y + 18, 16, -50, 2, 40, 3.2);
  tShape(g, null, p, 3.4);
}
function fallingBlankets(g, t) {
  for (const [who, x, dl] of [['PIP', PX, 0], ['RAE', RX, .22]]) {
    const k = (t - TL.BLANKET - dl) / .5; if (k < 0 || k >= 1) continue;
    g.save(); g.translate(x + Math.sin(k * 9) * 26, CT - (1 - k * k) * 900); g.rotate(Math.sin(k * 8) * .12 * (1 - k)); g.scale(u * 1.05, u * lerp(.6, 1, k)); blanketLocal(g, who); g.restore();
  }
}
const covered = (who, t) => t >= TL.BLANKET + (who === 'PIP' ? 0 : .22) + .5;
// ---------------------------------------------------------------- the cast: rig + what they hold and wear, in one layer
function pip24(g, x, y, s, o = {}) {
  const k = s / 100;
  g.save(); g.translate(x, y);
  drawPip2(g, 0, 0, s, o.cam ? { ...o, arms: false } : o);
  g.scale(k, k);
  if (o.blanket) blanketLocal(g, 'PIP');
  if (o.cam) {
    const P = TOON.pip;
    for (const sx of [-1, 1]) if (!o.blanket) tTube(g, [sx * 52, -88, sx * 88, -74, sx * 90, -34, sx * 84, -26, sx * 68, -44], 20, P.shirt, sx > 0 ? P.shirtS : undefined);
    g.save(); g.translate(0, HELDY); g.scale(HELDK, HELDK); camLocal(g, o.photo || 0); g.restore();
    for (const sx of [-1, 1]) tHand(g, sx * 65, -48, 11, P.skin, P.skinS);
  }
  if (o.bubble > 0) {                                           // the sleep bubble
    const r = o.bubble; g.save(); g.globalAlpha = .92; tShape(g, 'rgba(190,236,255,.82)', gg => gg.arc(8 + r * .7, -153 + r * .5, r, 0, TAU), 2.8);
    g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.ellipse(8 + r * .4, -153 + r * .15, r * .24, r * .15, -.6, 0, TAU); g.fill(); g.restore();
  }
  if (o.drool) tShape(g, '#9fe6ff', gg => { gg.moveTo(-12, -142); gg.quadraticCurveTo(-18, -128, -14, -120); gg.quadraticCurveTo(-9, -118, -8, -126); gg.quadraticCurveTo(-8, -136, -5, -142); gg.closePath(); }, 2.2);
  g.restore();
}
function rae24(g, x, y, s, o = {}) {
  const k = s / 100;
  g.save(); g.translate(x, y);
  drawRae2(g, 0, 0, s, o);
  g.scale(k, k); if (o.blanket) blanketLocal(g, 'RAE');
  g.restore();
}
K2CAST.pip24 = { ...K2CAST.drawPip2, box: [-150, -300, 150, 150] }; K2CAST.rae24 = { ...K2CAST.drawRae2, box: [-150, -350, 150, 150] };
const drawPip24 = k2Wrap('pip24', pip24), drawRae24 = k2Wrap('rae24', rae24);
// sink (rig units) and rot act on the whole figure, outside the rig, so its joints and shading follow
const posed = fn => (g, x, y, s, o) => { g.save(); g.translate(x, y + (o.sink || 0) * s / 100); g.rotate(o.rot || 0); g.translate(-x, -y); fn(g, x, y, s, o); g.restore(); };
const pipAt = posed(drawPip24), raeAt = posed(drawRae24), pipPic = posed(pip24), raePic = posed(rae24);
const zz = (t, t0) => .5 - .5 * Math.cos((t - t0) * TAU / 1.7);
function pipOpts(t) {
  const o = { expr: 'grin', mouth: mouthFor('PIP', t), blink: blinkAt(3, t), look: .6, wave: false, scanner: false, cam: held(t), sink: 0, rot: 0, blanket: covered('PIP', t) };
  if (t < .5) { const k = clamp(t / .2); o.sink = 52 * (1 - k) * (1 - k) - 9 * Math.sin(clamp((t - .1) / .35) * Math.PI); o.blink = 0; }
  if (t >= V.L2.t && t < V.L3.t) o.look = 1.2;
  if (t >= V.L3.t && t < V.L4.t) { o.look = 1.4; o.expr = t < w2('L3', 'itself') ? 'gasp' : 'grin'; }
  if (t >= V.L5.t && t < TL.DROP) { o.look = 0; o.expr = 'grin'; o.blink = 0; }
  if (t >= TL.DROP && t < TL.WAKE) {                            // out cold, chin on the camera
    const k = clamp((t - TL.DROP) / .16);
    o.sink = 42 * k * k + (k >= 1 ? 3 * zz(t, TL.DROP) - 5 * Math.exp(-(t - TL.DROP - .16) * 7) * Math.sin((t - TL.DROP - .16) * 22) : 0); o.rot = -.07 * k;
    o.blink = 1; o.expr = 'gasp'; o.mouth = null; o.drool = t > TL.DROP + .7;
    o.bubble = t > TL.DROP + .3 ? (9 + 23 * zz(t, TL.DROP + .3)) * clamp((t - TL.DROP - .3) / .2) : 0;
  }
  if (t >= TL.WAKE) o.look = 0;
  if (inShot('WAKE', t)) { o.expr = 'gasp'; o.blink = 0; }
  if (inShot('FLOOR', t)) { o.expr = 'gasp'; o.look = .3; o.blink = 0; }
  if (inShot('MIRROR', t)) { o.expr = t < V.L11.t ? 'grin' : 'sheepish'; o.drool = true; o.blink = 0; }
  if (inShot('PIP_CAM', t)) { o.expr = 'gasp'; o.look = 0; o.photo = smooth(endOf('L12') - .5, endOf('L12') - .1, t); }
  if (t >= SH('END')[1]) { o.expr = t < TL.BUTTON ? 'sheepish' : 'gasp'; o.look = 1; }
  o.hold = o.cam || o.blanket;                                  // both hands on the camera / inside the blanket: only the head acts
  return o;
}
const RMUG = .35;
function raeOpts(t) {
  const o = { expr: 'deadpan', look: -1.2, blink: blinkAt(1, t), mouth: mouthFor('RAE', t), mug: RMUG, scanner: false, sink: 0, rot: 0, blanket: covered('RAE', t) };
  if (t > .22 && t < .6) o.blink = 1;                           // the flash in her face
  if (t >= TL.RSIP - .1 && t < TL.NIGHT) { o.mug = RMUG + (1 - RMUG) * smooth(TL.RSIP - .1, TL.RSIP + .25, t); }
  const me = o.mug * o.mug * (3 - 2 * o.mug); o.reachR = { x: 36 - 34 * me, y: -18 - 160 * me };   // the whole arm up to the mug hand
  if (t >= V.L6.t && t < TL.RSIP) o.expr = t > w2('L6', 'amateur') ? 'smirk' : 'deadpan';
  if (t >= TL.RNAP && t < TL.WAKE) { const k = smooth(TL.RNAP, TL.RNAP + .3, t); o.blink = 1; o.rot = .09 * k; o.sink = 12 * k + 2.5 * zz(t, TL.RNAP); }
  if (inShot('RAE_LOOK', t)) { o.look = -.4; o.expr = t < endOf('L8') - .1 ? 'deadpan' : 'shocked'; }
  if (inShot('FLOOR', t)) { o.look = -.4; o.expr = 'shocked'; }
  if (inShot('RAE_END', t)) { o.look = 0; o.expr = 'smirk'; }
  if (t >= SH('END')[1]) { o.look = -.8; o.expr = t < TL.BUTTON ? 'smirk' : t < TL.BUTTON + 1 ? 'shocked' : 'deadpan'; }
  if (o.blanket) { o.mug = null; o.reachR = null; o.hold = true; }   // both arms stay inside the blanket
  return o;
}
function sleepZ(g, t, t0, x, y) {
  if (t < t0 || t >= TL.WAKE) return;
  for (let i = 0; i < 3; i++) { const k = ((t - t0) / 1.8 + i / 3) % 1; if ((t - t0) / 1.8 + i / 3 < 1 && i > 0 && k > (t - t0) / 1.8 + .99) continue;
    g.save(); g.globalAlpha = Math.sin(k * Math.PI); g.translate(x + k * 60 + Math.sin(k * 7) * 8, y - k * 130); g.rotate(.15); signText(g, 'Z', 0, 0, 26 + k * 34, '#d6ecff', 'center', 7); g.restore(); }
}
function mags24(g, x, y, s, o) { drawMags(g, x, y, s, o); }
K2CAST.mags24 = { ...K2CAST.drawMags };
const drawMags24 = k2Wrap('mags24', mags24);
const HOLO = { x0: 600, y0: 70, x1: 830, y1: 410 };
const holoOn = t => t >= V.L4.t - .1 && t < SH('MAGS_CU')[2];
function drawMagsHere(g, t) {
  tShape(g, '#3a2a6a', gg => gg.rect(MG.x - 8, -200, 16, MG.y + 204), 4);
  const glow = (t >= V.L4.t && t < endOf('L4') + .2) ? 70 : 26;
  drawMags24(g, MG.x, MG.y, MG.s, { talk: talkLevel('MAGS', t), glow });
}
function hologram(g, t) {
  if (!holoOn(t)) return;
  const a = V.L4.t - .1, k = smooth(a, a + .25, t), x0 = HOLO.x0, y0 = HOLO.y0, w = HOLO.x1 - x0, h = HOLO.y1 - y0;
  const st = smooth(w2('L4', 'half') - .05, w2('L4', 'half') + .12, t);
  g.save(); g.globalAlpha = .92 * k;
  g.fillStyle = 'rgba(126,240,255,.14)'; g.beginPath(); g.moveTo(MG.x + 20, MAGSF); g.lineTo(x0, y0 + 20); g.lineTo(x0, y0 + h - 10); g.closePath(); g.fill();
  g.translate(x0 + w / 2, y0 + h / 2); g.scale(lerp(.6, 1, k), lerp(.6, 1, k)); g.rotate(.03 + Math.sin(t * 2) * .012);
  tShape(g, '#2a6a8a', gg => gg.roundRect(-w / 2, -h / 2, w, h, 12), 4);
  g.save(); g.setLineDash([10, 8]); g.strokeStyle = '#ffe14d'; g.lineWidth = 3; g.beginPath(); g.roundRect(-w / 2 + 14, -h / 2 + 14, w - 28, h - 28, 8); g.stroke(); g.restore();
  signText(g, 'STAKEOUT', 0, -h / 2 + 52, 32, '#ffe14d', 'center', 6);
  signText(g, 'COFFEE', 0, -h / 2 + 94, 32, '#ffe14d', 'center', 6);
  signText(g, '$4.99', 0, -14, 44, '#ffffff', 'center', 7);
  if (st > 0) {                                               // the stamp lands
    const sc = lerp(1.8, 1, st);
    g.save(); g.translate(0, 92); g.rotate(-.16); g.scale(sc, sc); g.globalAlpha *= st;
    g.strokeStyle = '#ffe14d'; g.lineWidth = 5; g.beginPath(); g.roundRect(-96, -40, 192, 80, 8); g.stroke();
    g.font = '400 28px "Bungee"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffe14d'; g.fillText('HALF', 0, -14); g.fillText('PRICE', 0, 14);
    g.restore();
  }
  g.fillStyle = 'rgba(255,255,255,.10)'; for (let y = -h / 2 + 4; y < h / 2; y += 8) g.fillRect(-w / 2 + 3, y, w - 6, 3);
  g.restore();
}


// ---------------------------------------------------------------- the counter front: the STAKEOUT sign (only where it is whole in frame)
const SIGN_ON = new Set(['OPEN', 'TWO', 'NIGHT', 'END']);
function counterDressing(g, n) {
  if (!SIGN_ON.has(n)) return;
  g.save(); g.translate(535, 1585); g.rotate(-.02);
  tShape(g, '#fbf7ff', gg => gg.roundRect(-190, -46, 380, 92, 12), 4);
  signText(g, 'STAKEOUT', 0, -10, 46, '#e23b4a', 'center', 7);
  tText(g, 'ACT NORMAL', 0, 28, 22, TOON.ink, '"Fredoka"', 'center', 600);
  g.restore();
}
function counterFront(g) {
  tShape(g, TOON.orange, gg => gg.rect(-420, CT, 420, 40), 5); tShape(g, TOON.orange, gg => gg.rect(W, CT, 420, 40), 5);
  g.fillStyle = '#3a2470'; g.fillRect(-420, CT + 42, 420, H); g.fillRect(W, CT + 42, 420, H);
  g.drawImage(STATIC.front, 0, CT);
}
// ---------------------------------------------------------------- the mirror floor
function gleam(g, x, a, y0 = 0, y1 = H) {
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.beginPath(); g.rect(0, y0, W, y1 - y0); g.clip(); g.globalCompositeOperation = 'lighter';
  const gr = g.createLinearGradient(x - 170, 0, x + 170, 90); gr.addColorStop(0, 'rgba(190,226,255,0)'); gr.addColorStop(.5, `rgba(210,236,255,${a})`); gr.addColorStop(1, 'rgba(190,226,255,0)');
  g.fillStyle = gr; g.fillRect(0, y0, W, y1 - y0); g.restore();
}
const FLOORY = 760;
function mirrorFloor(g, t) {                                    // everything above the floor line, upside down below it
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  const T = k2Layer(SC, 3), tc = T.getContext('2d'); tc.setTransform(1, 0, 0, 1, 0, 0); tc.filter = 'none'; tc.globalAlpha = 1; tc.globalCompositeOperation = 'source-over'; tc.clearRect(0, 0, W, H); tc.drawImage(SC, 0, 0);
  g.fillStyle = '#4b3a9c'; g.fillRect(0, FLOORY, W, H - FLOORY);
  g.save(); g.translate(0, FLOORY); g.scale(1, -1); g.drawImage(T, 0, 0, W, FLOORY, 0, -FLOORY, W, FLOORY); g.restore();
  const lo = g.createLinearGradient(0, FLOORY * 2 - 60, 0, H); lo.addColorStop(0, 'rgba(110,96,200,0)'); lo.addColorStop(.3, '#5a49b0'); lo.addColorStop(1, '#8f86e0'); g.fillStyle = lo; g.fillRect(0, FLOORY * 2 - 60, W, H);
  g.fillStyle = 'rgba(170,215,255,.13)'; g.fillRect(0, FLOORY, W, H - FLOORY);
  g.strokeStyle = 'rgba(225,240,255,.38)'; g.lineWidth = 3;
  for (let i = -9; i <= 9; i++) { g.beginPath(); g.moveTo(540 + i * 110, FLOORY); g.lineTo(540 + i * 330, H); g.stroke(); }
  for (const y of [812, 892, 1010, 1190, 1460, 1820]) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  tLine(g, [-10, FLOORY, W + 10, FLOORY], 7);
  g.restore();
  gleam(g, lerp(-250, 1330, clamp((t - TL.FLOOR) / .9)), .6, FLOORY, H);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  [[110, 900, 60], [960, 980, 74], [540, 860, 46], [150, 1330, 80], [930, 1600, 90], [330, 1720, 66], [560, 1590, 50], [90, 1640, 54]].forEach(([x, y, r], i) => { const p = .5 + .5 * Math.sin((t - TL.FLOOR) * 7 + i * 2.1); sparkle4(g, x, y, r * (.45 + .55 * p), '#ffffff', .95); });
  g.restore();
}
function mirrorInsert(g, t) {                                   // Pip's own face, whole, in the floor
  const s0 = SH('MIRROR')[1];
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  const b = g.createLinearGradient(0, 0, 0, H); b.addColorStop(0, '#8f86e0'); b.addColorStop(.6, '#5a49b0'); b.addColorStop(1, '#43358f'); g.fillStyle = b; g.fillRect(0, 0, W, H);
  g.filter = 'blur(8px)'; g.fillStyle = 'rgba(255,251,234,.8)'; g.beginPath(); g.roundRect(60, 180, 300, 34, 17); g.roundRect(720, 180, 300, 34, 17); g.fill(); g.filter = 'none';
  const k = 1 + .04 * smooth(s0, s0 + 2.5, t);
  g.translate(540, 1960); g.scale(k, k);
  drawPip24(g, 0, 0, 560, pipOpts(t));
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = 'rgba(170,215,255,.12)'; g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(230,242,255,.4)'; g.lineWidth = 5;
  for (const x of [60, 1020]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x < 540 ? x - 40 : x + 40, H); g.stroke(); }
  for (const y of [300, 1330]) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  // the drop: falls in from above, lands beside the chin, rings spread
  const d = t - TL.DROOL, DX = 880, DY = 1270;
  if (d > -.28 && d < 0) { const q = 1 + d / .28, y = lerp(-80, DY, q * q); tShape(g, '#9fe6ff', gg => { gg.moveTo(DX, y - 64); gg.quadraticCurveTo(DX + 34, y - 10, DX, y + 12); gg.quadraticCurveTo(DX - 34, y - 10, DX, y - 64); gg.closePath(); }, 5); }
  if (d >= 0) { for (let i = 0; i < 3; i++) { const q = clamp((d - i * .16) / .9); if (q <= 0 || q >= 1) continue; g.globalAlpha = 1 - q; g.strokeStyle = '#eafaff'; g.lineWidth = 9 * (1 - q) + 2; g.beginPath(); g.ellipse(DX, DY, 40 + q * 230, 22 + q * 120, 0, 0, TAU); g.stroke(); }
    g.globalAlpha = 1; tShape(g, '#9fe6ff', gg => gg.ellipse(DX, DY, 52, 26, 0, 0, TAU), 4.5); g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.ellipse(DX - 16, DY - 8, 14, 6, -.2, 0, TAU); g.fill(); }
  [[120, 560, 60], [960, 470, 70], [985, 900, 44], [90, 1240, 56]].forEach(([x, y, r], i) => sparkle4(g, x, y, r * (.5 + .5 * Math.sin(t * 6 + i * 2)), '#ffffff', .95));
  g.restore();
  gleam(g, lerp(-250, 1330, clamp((t - s0) / .8)), .4);
}
// ---------------------------------------------------------------- the picture: the two of them asleep under blankets (drawn once)
let SHOT = null;
function buildPhoto() {
  K2.busy++;
  const b = document.createElement('canvas'); b.width = 860; b.height = 800; const g = b.getContext('2d'), z = 1.08;
  const wg = g.createLinearGradient(0, 0, 0, 800); wg.addColorStop(0, '#4a3192'); wg.addColorStop(1, '#6a4bc0'); g.fillStyle = wg; g.fillRect(0, 0, 860, 800);
  g.setTransform(z, 0, 0, z, 430 - 535 * z, 800 - 1375 * z);
  const T0 = TL.DROP + 2;
  raePic(g, RX - 10, CT, S, { expr: 'deadpan', blink: 1, rot: -.12, sink: 14, blanket: true, scanner: false });
  pipPic(g, PX + 10, CT, S, { expr: 'gasp', blink: 1, rot: .1, sink: 34, blanket: true, wave: false, bubble: 26, drool: true });
  tShape(g, TOON.orange, gg => gg.rect(-420, CT, 2000, 40), 5); g.fillStyle = '#3a2470'; g.fillRect(-420, CT + 42, 2000, 200);
  g.setTransform(1, 0, 0, 1, 0, 0);
  const fl = g.createRadialGradient(430, 420, 60, 430, 420, 620); fl.addColorStop(0, 'rgba(255,250,225,.22)'); fl.addColorStop(1, 'rgba(20,10,50,.35)'); g.fillStyle = fl; g.fillRect(0, 0, 860, 800);
  K2.busy--; return b;
}
function photoInsert(g, t) {
  const s = SH('PHOTO'), k = smooth(s[1] - .05, s[1] + .5, t);
  insertBackdrop(g, t);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  g.save(); g.translate(540, lerp(1960, 770, k) - 14 * smooth(s[1] + .5, s[2], t)); g.rotate(lerp(.1, -.025, k));
  g.fillStyle = 'rgba(12,6,32,.4)'; g.fillRect(-448, -508, 930, 1060);
  tShape(g, '#fbf7ff', gg => gg.roundRect(-470, -530, 940, 1070, 10), 6);
  g.drawImage(SHOT, -430, -490); tShape(g, null, gg => gg.rect(-430, -490, 860, 800), 5);
  const q = smooth(s[1] + .45, s[1] + .7, t);
  g.save(); g.translate(0, 425); g.scale(lerp(1.25, 1, q), lerp(1.25, 1, q)); g.globalAlpha = q; g.rotate(-.02); g.font = '400 104px "Bungee"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#e23b4a'; g.fillText('NICE TRY!', 0, 0); g.restore();
  g.restore(); g.restore();
}
function flyingPhoto(g, t) {                                    // the second picture shoots straight up between them
  const k = (t - TL.BUTTON - .12) / 1.1; if (k <= 0 || k >= 1) return;
  g.save(); g.translate(KX + Math.sin(k * 5) * 14, CT - 190 - (1 - (1 - k) * (1 - k)) * 1150); g.rotate(k * 7); g.scale(1.6, 1.6);
  tShape(g, '#fbf7ff', gg => gg.rect(-42, -48, 84, 96), 3.4); tShape(g, '#6a4bc0', gg => gg.rect(-34, -40, 68, 62), 2.4); g.restore();
}
// ---------------------------------------------------------------- inserts (screen space, on their own backdrop)
function insertBackdrop(g, t, warm = 0) {
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  const wg = g.createLinearGradient(0, 0, 0, H); wg.addColorStop(0, '#2a1858'); wg.addColorStop(1, '#3d2474'); g.fillStyle = wg; g.fillRect(0, 0, W, H);
  g.filter = 'blur(14px)';
  for (const [y, col] of [[260, '#4a3192'], [560, '#4a3192'], [860, '#4a3192'], [1160, '#4a3192']]) { g.fillStyle = col; g.fillRect(-40, y, W + 80, 26); for (let i = 0; i < 7; i++) { g.fillStyle = BULB[(i + y / 20) % 5 | 0]; g.globalAlpha = .45; g.fillRect(40 + i * 150 + (y % 70), y - 90, 90, 90); g.globalAlpha = 1; } }
  g.filter = 'none';
  tShape(g, TOON.orange, gg => gg.rect(-10, 1500, W + 20, 64), 5);
  g.fillStyle = '#2c1a5e'; g.fillRect(0, 1566, W, H - 1566);
  g.restore();
}
const FLASHES = [.2, TL.SNAP, TL.BUTTON];
const flashAt = t => { for (const f of FLASHES) if (t >= f && t < f + .42) return Math.pow(1 - (t - f) / .42, 1.6); return 0; };
const nightAt = t => t >= TL.NIGHT && t < TL.WAKE ? smooth(TL.NIGHT, TL.NIGHT + .22, t) : 0;
function lensAt(t) { return t < TL.DROP ? [PX + 40, CT + (HELDY - 26) * u] : t < TL.WAKE ? [PX + 60, CT - 70 * u * .9] : [KX + 60, CT - 66 * u * .9]; }
// ---------------------------------------------------------------- light: emitters for the bloom, the cool top rim and the key falloff
const EM = document.createElement('canvas'); EM.width = W / 2; EM.height = H / 2; const em = EM.getContext('2d');
function emitters(cam, t, hide) {
  em.setTransform(1, 0, 0, 1, 0, 0); em.clearRect(0, 0, EM.width, EM.height);
  const far = plane(cam, ZD.far), mid = plane(cam, ZD.mid), cast = plane(cam, 0);
  const at = (P) => em.setTransform(P.Z / 2, 0, 0, P.Z / 2, P.ex / 2, P.ey / 2);
  const lit = 1 - nightAt(t); em.globalAlpha = lit;
  at(far); em.fillStyle = '#fff6d6'; for (const x of [120, 760]) { em.beginPath(); em.roundRect(x, 118, 200, 18, 9); em.fill(); }
  at(mid); lightsPath(t).forEach((p, i) => { if (i % 9 === 0) return; em.fillStyle = BULB[i % 5]; em.beginPath(); em.arc(p[0], p[1] + 12, 11, 0, TAU); em.fill(); });
  at(cast); em.globalAlpha = 1;
  em.fillStyle = '#ff6f8a'; em.beginPath(); em.arc(MG.x + 6 * mu, MAGSF, 22 * mu, 0, TAU); em.fill();
  if (holoOn(t)) { em.globalAlpha = .3; em.fillStyle = '#7ef0ff'; em.fillRect(HOLO.x0, HOLO.y0, HOLO.x1 - HOLO.x0, HOLO.y1 - HOLO.y0); em.globalAlpha = 1; }
  const fl = flashAt(t); if (fl > 0) { const L = lensAt(t); em.globalAlpha = fl; em.fillStyle = '#ffffff'; em.beginPath(); em.arc(L[0], L[1], 110, 0, TAU); em.fill(); em.globalAlpha = 1; }
}
function bloom(g) {
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'lighter';
  g.filter = 'blur(7px)'; g.globalAlpha = .28; g.drawImage(EM, 0, 0, W, H);
  g.filter = 'blur(20px)'; g.globalAlpha = .2; g.drawImage(EM, 0, 0, W, H);
  g.restore();
}
const _k2Shade = k2Shade;
k2Shade = function (L, rx, ry, rw, rh, u2, side) {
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
  const t = document.createElement('canvas'); t.width = t.height = 256; const g = t.getContext('2d'), im = g.createImageData(256, 256), r = mulberry32(2400 + i);
  for (let p = 0; p < im.data.length; p += 4) { const v = 128 + (r() - .5) * 120; im.data[p] = im.data[p + 1] = im.data[p + 2] = v; im.data[p + 3] = 255; }
  g.putImageData(im, 0, 0); return t;
});
function grain(g, t) {
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'overlay'; g.globalAlpha = .06;
  g.fillStyle = g.createPattern(GRAIN[Math.floor(t * 12) % 4], 'repeat'); g.fillRect(0, 0, W, H); g.restore();
}
// ---------------------------------------------------------------- frame
function finish(t) {
  const fl = flashAt(t);
  if (fl > 0) { c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = `rgba(255,252,240,${(.72 * fl).toFixed(3)})`; c.fillRect(0, 0, W, H); }
  grain(c, t);
}
function drawScene(t) {
  shotAt(t); const cam = camAt(t), tq = ON2(t); k2Tick(tq);
  const hide = hidden(cam.sh), n = cam.n;
  c.setTransform(1, 0, 0, 1, 0, 0); c.filter = 'none'; c.fillStyle = '#2a1858'; c.fillRect(0, 0, W, H);
  if (n === 'MIRROR' || n === 'PHOTO') { if (K2.on) { K2.angle = 0; k2HookCtx(c); } if (n === 'MIRROR') mirrorInsert(c, tq); else photoInsert(c, t); finish(t); return; }
  if (n === 'FLOOR') { cam.y = 676 + 960 / 1.05; }              // the counter seen down to the floor line
  const far = plane(cam, ZD.far);
  c.save(); c.setTransform(far.Z, 0, 0, far.Z, far.ex - FARPAD * far.Z, far.ey); c.filter = `blur(${Math.max(1.2, coc(cam, ZD.far)).toFixed(2)}px)`;
  c.drawImage(FAR, 0, 0); c.restore();
  const mid = plane(cam, ZD.mid);
  c.save(); setPlane(c, mid); c.filter = `blur(${Math.max(.6, coc(cam, ZD.mid)).toFixed(2)}px)`;
  drawMid(c, tq); c.restore();
  const P = plane(cam, 0); setPlane(c, P);
  if (K2.on) { K2.angle = 0; k2HookCtx(c); }
  drawMagsHere(c, tq);
  hologram(c, tq);
  if (!hide.has('RAE')) { raeAt(c, RX, CT + Math.sin(tq * 1.7 + 1) * 1.5, S, raeOpts(tq)); setPlane(c, P); sleepZ(c, tq, TL.RNAP + .2, RX + 95, CT - 480); }
  setPlane(c, P);
  if (!hide.has('PIP')) { pipAt(c, PX, CT, S, pipOpts(tq)); setPlane(c, P); if (n !== 'RAE_NAP') sleepZ(c, tq, TL.DROP + .6, PX + 110, CT - 330); }
  setPlane(c, P);
  fallingBlankets(c, tq);
  counterFront(c); worldCam(c, tq);
  counterDressing(c, n);
  flyingPhoto(c, tq);
  c.setTransform(1, 0, 0, 1, 0, 0);
  if (n === 'FLOOR') mirrorFloor(c, tq);
  const nk = nightAt(t);
  if (nk > 0) {
    c.save(); c.globalCompositeOperation = 'multiply'; c.globalAlpha = nk; c.fillStyle = '#6a6fc4'; c.fillRect(0, 0, W, H); c.restore();
    const k = (t - TL.NIGHT - .35) / 1.1;                      // the gleam crosses the frame, sparkles behind it
    if (k > 0 && k < 1.5) { gleam(c, lerp(-250, 1330, k), .5, 0, H); for (let i = 0; i < 9; i++) { const x = 60 + i * 120, a = clamp(1 - Math.abs(k * 1580 - 250 - x - 140) / 260); sparkle4(c, x, 1330 + hash(i) * 440, 34 + 40 * hash(i + 9), '#e6f6ff', a); } }
  }
  if (n !== 'FLOOR') { emitters(cam, tq, hide); bloom(c); }
  finish(t);
}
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
  OUT.drawImage(SC, 0, 0);
  plates(OUT, t); subtitle(OUT, t); endCard(OUT, t, 'vm');
}
window.render = render;
window.HIDES = () => Object.fromEntries(TL.SHOTS.map(s => [s[0], [...hidden(s)]]));

// ---------------------------------------------------------------- sound cues (natural sound: what we see)
window.EV = [
  { type: 'whoosh', t: 0, pan: -.2, g: .5 },
  { type: 'shutter', t: .2, pan: -.2, g: .8 },
  { type: 'holo', t: V.L4.t - .1, pan: .2, g: .6 }, { type: 'mags_servo', t: V.L4.t - .2, pan: 0, g: .6 },
  { type: 'thud', t: TL.DROP + .15, pan: -.2, g: .9 }, { type: 'snore', t: TL.DROP + .3, pan: -.2, g: .8, dur: 1.15 },
  { type: 'sip', t: TL.RSIP, pan: .2, g: .8 },
  { type: 'mop', t: TL.NIGHT + .2, pan: .1, g: .9, dur: 2.4 },
  { type: 'sparkle', t: TL.NIGHT + .9, pan: .3, g: .5 },
  { type: 'cloth_flutter', t: TL.BLANKET + .25, pan: -.2, g: .8 }, { type: 'cloth_flutter', t: TL.BLANKET + .5, pan: .2, g: .8 },
  { type: 'shutter', t: TL.SNAP, pan: 0, g: .9 },
  { type: 'cloth_flutter', t: TL.WAKE + .02, pan: -.1, g: .6 },
  { type: 'sparkle', t: TL.FLOOR + .05, pan: 0, g: 1 }, { type: 'sparkle', t: TL.FLOOR + .5, pan: .3, g: .6 },
  { type: 'drip', t: TL.DROOL, pan: .1, g: .9 },
  { type: 'page', t: TL.PHOTO + .05, pan: 0, g: .9 },
  { type: 'shutter', t: TL.BUTTON, pan: 0, g: 1 }, { type: 'page', t: TL.BUTTON + .15, pan: .2, g: .6 }, { type: 'whoosh', t: TL.BUTTON + .35, pan: .4, g: .4 },
];

(async () => {
  try {
    await toonFonts('../channel/brand/fonts/');
    const vt = new FontFace('VT323', 'url(../channel/brand/fonts/vt323-400.woff2)'); await vt.load(); document.fonts.add(vt);
    buildStore(); FAR = buildFar(); SHOT = buildPhoto();
    if (typeof lintShots === 'function') lintShots(TL.SHOTS, CAM);
    render(0);
    window.READY = true;
  } catch (e) { window.INIT_ERROR = String(e && e.stack || e); }
})();

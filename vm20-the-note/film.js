// Void Mart, episode 20: "The Note" (length_test: current, 40-45 s). Only two people work the night shift, and yet somebody left
// Pip a yellow sticky note: "YOU'RE DOING GREAT." Pip, in happy tears: "Rae, only two of us work here. So who left me this note?"
// Rae: "Not me." "It says I'm doing great!" "Then definitely not me." MAGS: "I have no hands. But sticky notes are on sale!"
// Rae's coffee has been refilled, with a note on the mug: DRINK SOME WATER :) Pip writes back, runs past Rae to the STAFF ONLY door,
// slaps her THANK YOU! note on it and knocks. A yellow paper plane sails out of the hatch: YOU'RE WELCOME :) "We have a pen pal!"
// "We have a trespasser." "Rae! There's one on your back!" Rae peels it off: YOU TOO, RAE. "...Not me." She sips the coffee anyway.
// Script: channel/scripts/VM20_the_note.md. Look 2 (TL.LOOK = 2, TL.ACT). Set: the store counter (vmkit.js buildStore).
// Camera/lighting as VM19 (channel/CAMERA_LIGHTING.md): a pinhole camera with parallax over four depth planes (the back wall, the
// string lights, the cast at the counter with the STAFF ONLY door, blurred snacks in front), drawings on 2s under a camera that moves
// every frame, a cool top rim and a key falloff on the cast, bloom on the lights, a vignette and a fixed-seed grain.
// Captions sit on dark plates (as VL19). Deterministic: render(t) draws frame t; window.EV lists the sound cues.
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
const PX0 = 380, PX1 = 470, PXD = 900, RX = RAE.x;            // Pip: home 380, at the door 900, after the catch 470; Rae 740
const MG = { x: MAGS.x, y: MAGS.y, s: MAGS.s }, mu = MG.s / 100;
const MAGSF = MG.y + 54 * mu;
const NOTE = { y: '#ffe14d', yS: '#f2c42e', yL: '#fff3a6', ink: '#26205a' };
const DOOR = { x0: 930, x1: 1110, y0: 640, hx: 1020, hy: 772 };  // the STAFF ONLY door (cast plane) and its hatch
function signText(g, s, x, y, size, col, align = 'center', lw = 8) {
  g.font = `400 ${size}px "Bungee"`; g.textAlign = align; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.lineWidth = lw; g.strokeStyle = TOON.ink; g.strokeText(s, x, y); g.fillStyle = col; g.fillText(s, x, y);
}
// a sticky note centred at (x, y), w x h, rotated a; lines of navy handwriting (Fredoka); lift curls the bottom corner
function stickyNote(g, x, y, w, h, a, lines, lift = 0, fs = null, ty = .06) {
  g.save(); g.translate(x, y); g.rotate(a);
  const lw = Math.max(1.6, w * .035);
  g.fillStyle = 'rgba(20,8,40,.28)'; g.beginPath(); g.roundRect(-w / 2 + w * .04, -h / 2 + h * .06, w, h, w * .03); g.fill();
  const body = gg => { gg.moveTo(-w / 2, -h / 2); gg.lineTo(w / 2, -h / 2); gg.lineTo(w / 2, h / 2 - h * .16 * lift); gg.lineTo(w / 2 - w * .2 * lift, h / 2); gg.lineTo(-w / 2, h / 2); gg.closePath(); };
  tShape(g, NOTE.y, body, lw);
  tShade(g, body, NOTE.yS, gg => gg.rect(-w / 2, -h / 2, w, h * .16));
  tShade(g, body, NOTE.yL, gg => gg.rect(-w / 2, h * .2, w * .12, h * .3));
  if (lift > 0) tShape(g, NOTE.yS, gg => { gg.moveTo(w / 2, h / 2 - h * .16 * lift); gg.lineTo(w / 2 - w * .2 * lift, h / 2); gg.lineTo(w / 2 - w * .16 * lift, h / 2 - h * .12 * lift); gg.closePath(); }, lw * .8);
  const size = fs || Math.min(w * .9 / Math.max(...lines.map(s => s.length)) * 1.6, h * .66 / lines.length);
  g.font = `600 ${size}px "Fredoka"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = NOTE.ink;
  const lh = size * 1.08, y0 = h * ty - (lines.length - 1) * lh / 2;
  lines.forEach((s, i) => g.fillText(s, 0, y0 + i * lh));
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
// Frame 0: Pip's face big and frontal, crying happy tears over the yellow note, beside Rae's deadpan.
const RNOTE = { x: RX - 84 * u, y: CT - 222 * u };            // where Rae holds the note she peels off her back (world)
const CAM = {
  OPEN: [560, 1056, 1.85, 1.89],                              // "Rae, only two of us work here. So who left me this note?" (two-shot)
  RAE_CU: [740, 1000, 2.5, 2.56],                             // "Not me."
  NOTE: [PX0, 1150, 4.1, 4.3],                                // INSERT: YOU'RE DOING GREAT. / "It says I'm doing great!"
  RAE_OTS: [690, 1010, 2.3, 2.3],                             // OVER PIP'S SHOULDER: "Then definitely not me." (held)
  PIP_CU: [PX0, 1070, 2.5, 2.56],                              // "MAGS? Was it you?"
  MAGS_CU: [615, 250, 2.48, 2.53],                             // "I have no hands. But sticky notes are on sale!" (the hologram note)
  MUG: [760, 1000, 2.2, 2.25],                                // INSERT (screen space): the refilled mug and its note
  RAE_MUG: [730, 1000, 2.6, 2.66],                            // "The note says drink water."
  PIP_CU2: [PX0, 1080, 2.4, 2.46],                            // "I'm writing back!" THANK YOU!
  RUN: [680, 1040, 1.22, 1.25],                               // WIDE: past Rae to the door, the knock, the paper plane, the catch
  NOTE2: [PX1, 1150, 4.1, 4.3],                               // INSERT: YOU'RE WELCOME :)
  PIP_CU3: [PX1, 1070, 2.5, 2.56],                            // "We have a pen pal!"
  RAE_CU2: [760, 1000, 2.6, 2.7],                             // "We have a trespasser." (the note on her back peeks over her shoulder)
  PIP_MED: [540, 1030, 1.95, 1.99],                           // "Rae! There's one on your back!"
  PEEL: [600, 1030, 1.8, 1.85],                               // she peels it off
  NOTE3: [RNOTE.x, RNOTE.y + 20, 4.1, 4.3],                   // INSERT: YOU TOO, RAE.
  END: [600, 1000, 1.85, 1.6],                                // "...Not me." and the sip; pull back for the card
};
CAM.END.k = [[V.L12.t + .3, { x: 600, y: 1000, z: 1.85 }], [TL.BUTTON + .7, { x: 600, y: 890, z: 1.6 }]];
SHOT2.fx('RAE_OTS', CAM.RAE_OTS, { ots: { who: 'PIP', x: 110, y: 1480, s: 330 }, blur: 11 });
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
  if (hide.includes(0)) wall(44, 310, 356, 430);                                                  // DAYS SINCE LAST INCIDENT
  if (hide.includes(1)) wall(774, 244, 986, 476);                                                 // EMPLOYEE OF THE MONTH
  g.fillStyle = '#4a2c8a'; g.fillRect(FARPAD + 488, 606, 104, 38);                                // the back STAFF ONLY sign: the door is the real one now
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

// ---------------------------------------------------------------- the STAFF ONLY door (cast plane, behind the counter) and its hatch
const hatchOpen = t => clamp(Math.max(smooth(TL.PLANE - .25, TL.PLANE - .05, t) - smooth(TL.PLANE + .35, TL.PLANE + .6, t), 0));
const SIGN_BOX = [[DOOR.x0 + 6, 668, DOOR.x1 - 6, 722]];
function drawDoor(g, t, signOk) {
  const { x0, x1, y0 } = DOOR, w = x1 - x0;
  tShape(g, '#24124a', gg => gg.rect(x0 - 14, y0 - 14, w + 28, CT - y0 + 14), 4);                    // the frame
  const door = gg => gg.rect(x0, y0, w, CT - y0);
  tShape(g, '#5b3aa6', door, 4);
  tShade(g, door, '#4a2c8a', gg => gg.rect(x1 - 40, y0, 40, CT - y0));
  tShape(g, '#6c4ab8', gg => gg.roundRect(x0 + 22, 860, w - 44, 300, 8), 3);                         // the lower panel
  tShape(g, '#c9c2d6', gg => gg.arc(x0 + 26, 1000, 9, 0, 6.2832), 3);                                // the knob
  tShape(g, '#ff9a3d', gg => gg.roundRect(x0 + 8, 662, w - 16, 66, 8), 3.4);                         // the sign plate
  if (signOk) signText(g, 'STAFF ONLY', (x0 + x1) / 2, 696, 27, '#fff4d8', 'center', 6);
  // the hatch: a dark slot; its flap swings up and a warm light spills out when the plane comes through
  const k = hatchOpen(t), hw = 100, hh = 40;
  tShape(g, '#160a30', gg => gg.roundRect(DOOR.hx - hw / 2, DOOR.hy - hh / 2, hw, hh, 6), 3);
  if (k > 0) { g.save(); g.globalAlpha = k; g.fillStyle = '#ffd98a'; g.beginPath(); g.roundRect(DOOR.hx - hw / 2 + 6, DOOR.hy - hh / 2 + 6, hw - 12, hh - 12, 4); g.fill(); g.restore(); }
  g.save(); g.translate(DOOR.hx, DOOR.hy - hh / 2); g.scale(1, 1 - 1.9 * k);
  tShape(g, '#8a6ad6', gg => gg.roundRect(-hw / 2 - 6, 0, hw + 12, hh + 6, 6), 3); g.restore();
  // Pip's THANK YOU! note, slapped on the door
  if (t >= TL.SLAP) { const b = t - TL.SLAP, sq = b < .25 ? 1 + .2 * Math.exp(-b * 18) * Math.cos(b * 40) : 1; stickyNote(g, DOOR.x1 - 40, 954, 62 * sq, 56 * sq, .1, ['THANK', 'YOU!'], 0); }
}

// ---------------------------------------------------------------- Pip: where she is, her run, and the notes she holds
function pipX(t) {
  if (t < TL.RUN) return PX0;
  if (t < TL.ARRIVE) return lerp(PX0, PXD, ease(clamp((t - TL.RUN) / (TL.ARRIVE - TL.RUN))));
  const b0 = TL.PLANE + .15, b1 = TL.CATCH - .05;
  if (t < b0) return PXD;
  return lerp(PXD, PX1, ease(clamp((t - b0) / (b1 - b0))));
}
const running = t => (t >= TL.RUN && t < TL.ARRIVE) || (t >= TL.PLANE + .15 && t < TL.CATCH - .05);
const pipBob = t => running(t) ? -Math.abs(Math.sin(t * 15)) * 16 : 0;
function heldNote(t) {                                        // the note Pip holds at her chest (null: none)
  if (t < w2('L8', 'writing') - .2) return { lines: ["YOU'RE", 'DOING', 'GREAT.'] };
  if (t < TL.RUN) return { lines: ['THANK', 'YOU!'] };
  if (t < TL.CATCH + .15) return null;
  return { lines: ["YOU'RE", 'WELCOME :)'], pop: t - TL.CATCH - .15 };
}
const holding = t => heldNote(t) != null && !(t >= w2('L11', 'rae') - .15 && t < TL.PEEL);
function pipOutfit(g, torso, o) {                             // the vest and name tag as usual, plus the note in both hands
  tShape(g, TOON.orange, gg => { gg.moveTo(-62, 2); gg.lineTo(-66, -76); gg.bezierCurveTo(-66, -100, -50, -110, -30, -114); gg.lineTo(-9, -78); gg.lineTo(-11, 2); gg.closePath(); });
  const vr = gg => { gg.moveTo(62, 2); gg.lineTo(66, -76); gg.bezierCurveTo(66, -100, 50, -110, 30, -114); gg.lineTo(9, -78); gg.lineTo(11, 2); gg.closePath(); };
  tShape(g, TOON.orange, vr); tShade(g, vr, TOON.orangeS, gg => gg.rect(44, -120, 30, 130));
  nameTag(g, -34, -62, 26, 12, 'PIP', true); drawStar(g, -44, -42, 5, '#7ef0ff', 2);
  const N = o.note; if (!N) return;
  const p = N.pop != null ? 1 + .25 * Math.exp(-Math.max(0, N.pop) * 8) * Math.cos(N.pop * 26) : 1;
  stickyNote(g, 0, -58, 108 * p, 96 * p, -.03, N.lines, .4, null, .15);
}
function pip20(g, x, y, s, o) {
  drawPip2(g, x, y, s, o);
  if (!o.tears) return;
  g.save(); g.translate(x, y); g.scale(s / 100, s / 100);
  const L = o.l2 || {}, py = -128, ct = Math.cos(L.tilt || 0), st = Math.sin(L.tilt || 0);
  const head = (hx, hy) => [ct * hx - st * (hy - py) + (L.hx || 0), st * hx + ct * (hy - py) + (L.hy || 0) + py];
  for (const sx of [-1, 1]) {                                 // happy tears: two streams down the cheeks, a drop falling off each
    const a = head(sx * 26, -164), b = head(sx * 31, -146), d = head(sx * 30, -136 + ((o.tears * 1.7) % 1) * 22);
    g.save(); g.lineCap = 'round'; g.strokeStyle = 'rgba(126,220,255,.9)'; g.lineWidth = 5; g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo(a[0] + sx * 6, (a[1] + b[1]) / 2, b[0], b[1]); g.stroke(); g.restore();
    tShape(g, '#9fe6ff', gg => gg.ellipse(d[0], d[1], 3.6, 5, 0, 0, 6.2832), 1.6);
  }
  g.restore();
}
K2CAST.pip20 = K2CAST.drawPip2;
const drawPip20 = k2Wrap('pip20', pip20);
function pipOpts(t) {
  const o = { expr: 'grin', mouth: mouthFor('PIP', t), blink: blinkAt(3, t), look: 0, outfit: pipOutfit, wave: false };
  const N = heldNote(t);
  if (holding(t)) { o.hold = true; o.note = N; }
  if (t < V.L2.t) { o.tears = 1 + t; o.look = t < w2('L1', 'so') ? .9 : 0; }                    // happy tears; "Rae, ..." then to us
  if (t >= V.L2.t && t < V.L3.t) { o.look = 1.6; o.expr = 'worried'; }                          // "Not me."
  if (t >= V.L3.t && t < V.L4.t) { o.look = 0; o.tears = 1 + t; }                               // "It says I'm doing great!"
  if (t >= V.L4.t && t < V.L5.t - .2) { o.look = 1.6; o.expr = 'sad'; }                         // "Then definitely not me."
  if (t >= V.L5.t - .2 && t < V.L6.t) { o.look = .6; o.expr = 'gasp'; }                         // "MAGS?"
  if (t >= V.L6.t && t < TL.MUG) { o.look = .6; o.expr = t >= w2('L6', 'but') ? 'grin' : 'worried'; }
  if (t >= TL.MUG && t < V.L8.t) { o.look = 1.5; o.expr = 'gasp'; }                             // Rae's refilled coffee
  if (t >= V.L8.t && t < TL.RUN) { o.look = 0; o.expr = 'grin'; }                               // "I'm writing back!"
  if (t >= TL.RUN) { o.look = 1.4; o.expr = 'grin'; o.hold = false; }
  if (running(t)) {                                           // the run: arms pumping, the note in her right hand on the way out
    const sw = Math.sin(t * 15) * 26;
    o.armsDown = { l: -sw, r: sw, bend: 1.3 }; o.handY = 96;
    if (t < TL.ARRIVE) o.armsDown.hold = (g, hx, hy) => stickyNote(g, hx + 6, hy - 18, 40, 36, .2 + sw * .004, ['THANK', 'YOU!'], 0);
  }
  if (t >= TL.ARRIVE && t < TL.PLANE + .15) {                 // the slap, then the knock (her right arm up at the door)
    o.wave = true; o.look = 1.8; o.expr = t < TL.KNOCK + .4 ? 'grin' : 'gasp';
    o.wavePhase = t >= TL.KNOCK && t < TL.KNOCK + .5 ? 1.57 + Math.sin((t - TL.KNOCK) * 38) * 1.2 : 1.57;
  }
  if (t >= TL.PLANE + .15 && t < TL.CATCH - .05) { o.look = -1.2; o.expr = 'gasp'; }
  if (t >= TL.CATCH - .15) { o.hold = holding(t); o.note = o.hold ? N : null; o.armsDown = undefined; o.wave = false; o.look = 0; o.expr = 'grin'; }
  if (t >= TL.CATCH - .15 && t < TL.CATCH + .15) { o.hold = true; o.note = null; o.expr = 'gasp'; }   // the plane lands in her hands
  if (t >= V.L9.t - .3 && t < V.L10.t) { o.tears = 1 + t; o.expr = 'grin'; }                    // "We have a pen pal!"
  if (t >= V.L10.t && t < V.L11.t - .1) { o.look = 1.6; o.expr = 'worried'; }                  // "We have a trespasser."
  if (t >= w2('L11', 'rae') - .15 && t < TL.PEEL) {          // "Rae! There's one on your back!" she points
    o.hold = false; o.note = null; o.wave = true; o.wavePhase = 1.0 + Math.sin(t * 9) * .3; o.look = 1.7; o.expr = 'gasp';
  }
  if (t >= TL.PEEL) { o.look = 1.5; o.expr = 'grin'; }
  if (t >= V.L12.t + .2) { o.tears = 1 + t; }
  if (t >= TL.BUTTON) { o.look = 1.6; o.expr = 'grin'; }
  return o;
}

// ---------------------------------------------------------------- Rae: the refilled mug with its note, the note on her back, the peel
const mugAt = t => .55 * smooth(TL.MUG - .2, TL.MUG + .3, t) * (1 - smooth(endOf('L7') + .2, endOf('L7') + .6, t)) + smooth(TL.BUTTON - .1, TL.BUTTON + .45, t);
const BACK = { x: -64, y: -168, a: -.5 };                     // the note stuck on her back, peeking over her right shoulder (local)
const READ = { x: -70, y: -192 };                             // her left hand, holding the note up to read it (local)
const backOn = t => t >= SH('NOTE2')[1] && t < TL.PEEL + .45;
function peelReach(t) {                                       // her left hand: behind the shoulder, then up beside her face
  const a = TL.PEEL + .05, b = TL.PEEL + .45, d = TL.PEEL + .9;
  if (t < a) return null;
  if (t < b) { const e = ease(clamp((t - a) / (b - a))); return { x: lerp(-30, BACK.x + 6, e), y: lerp(-30, BACK.y + 22, e) }; }
  const e = ease(clamp((t - b) / (d - b))); return { x: lerp(BACK.x + 6, READ.x, e), y: lerp(BACK.y + 22, READ.y, e) };
}
function rae20(g, x, y, s, o) {
  g.save(); g.translate(x, y); g.scale(s / 100, s / 100);
  if (o.back) stickyNote(g, BACK.x, BACK.y, 46, 40, BACK.a, ['YOU', 'TOO'], 0);      // behind her: only the top shows
  g.restore();
  drawRae2(g, x, y, s, o);
  g.save(); g.translate(x, y); g.scale(s / 100, s / 100);
  const mk = Math.min(1, Math.max(0, o.mug || 0)), me = mk * mk * (3 - 2 * mk), mx = 40 + (6 - 40) * me, my = -16 + (-176 + 16) * me;
  if (mk < .9) {                                              // the little note on her mug, and steam: it was refilled
    stickyNote(g, mx - 2, my - 6, 22, 20, -.12, ['H2O'], 0, 7);
    for (let i = 0; i < 3; i++) { const f = ((o.t20 * .6 + i * .33) % 1); tCurve(g, mx - 8 + i * 8, my - 30 - f * 8, mx - 4 + i * 8 + Math.sin(o.t20 * 3 + i) * 3, my - 40 - f * 10, mx - 9 + i * 8, my - 52 - f * 12, 2.2, `rgba(255,255,255,${.55 * (1 - f)})`); }
  }
  if (mk > .6) {                                              // the drinking arm, drawn plainly: elbow out, forearm up to the mug; then the mug and hand on top
    const R = TOON.rae;
    tTube(g, [58, -122, 82, -118, 84, -140, 50, -164, mx + 2, my + 6], 24, R.hood, R.hoodS);
    tShape(g, '#fbf7ff', gg => gg.roundRect(mx - 15, my - 26, 30, 32, 5), 3.4);
    tShape(g, '#fbf7ff', gg => gg.arc(mx + 17, my - 10, 8, -1.3, 1.3), 3.4);
    tShape(g, TOON.orange, gg => gg.rect(mx - 15, my - 16, 30, 7), 2.2);
    tHand(g, mx - 4, my - 2, 9.5, R.skin, R.skinS);
  }
  if (o.reachL && o.held) {                                   // the peeled note in her hand, then held up to read
    const h = o.reachL, k = clamp((o.t20 - TL.PEEL - .45) / .45);
    stickyNote(g, h.x - 14 * k, h.y - 30 * k - 6, lerp(46, 70, k), lerp(40, 62, k), lerp(BACK.a, -.06, ease(k)), ['YOU TOO,', 'RAE.'], 0);
    tHand(g, h.x, h.y, 9.5, TOON.rae.skin, TOON.rae.skinS);    // her thumb over the corner
  }
  g.restore();
}
K2CAST.rae20 = K2CAST.drawRae2;
const drawRae20 = k2Wrap('rae20', rae20);
function raeOpts(t) {
  const o = { expr: 'deadpan', look: -1.4, blink: blinkAt(1, t), mouth: mouthFor('RAE', t), mug: mugAt(t), t20: t, back: backOn(t) };
  if (t < V.L2.t - .1) o.look = -1.6;
  if (t >= V.L4.t && t < V.L5.t) o.expr = 'sigh';                                              // "Then definitely not me."
  if (t >= V.L5.t && t < TL.MUG) { o.look = -.5; o.expr = t >= w2('L6', 'but') ? 'annoyed' : 'deadpan'; }   // MAGS
  if (t >= TL.MUG && t < V.L8.t) { o.look = 0; o.expr = 'deadpan'; }                          // the mug
  if (t >= V.L8.t && t < TL.RUN) o.look = -1.6;
  if (t >= TL.RUN && t < TL.CATCH) { o.look = pipX(t) > RX ? 1.6 : -1.2; o.expr = t >= TL.PLANE ? 'shocked' : 'deadpan'; }
  if (t >= TL.CATCH && t < V.L10.t) { o.look = -1.6; o.expr = 'sigh'; }
  if (t >= V.L10.t && t < V.L11.t) { o.look = -1.4; o.expr = 'annoyed'; }                     // "We have a trespasser."
  if (t >= w2('L11', 'rae') && t < TL.PEEL) { o.look = -1.6; o.expr = 'shocked'; }
  const r = peelReach(t);
  if (r) { o.reachL = r; o.held = t >= TL.PEEL + .45; o.look = t < TL.PEEL + .5 ? -1.6 : -1.2; o.expr = t < TL.PEEL + .5 ? 'shocked' : 'deadpan'; }
  if (t >= V.L12.t - .1) { o.expr = 'smirk'; o.look = -1.2; }                                 // "...Not me." (secretly touched)
  if (t >= TL.BUTTON) { o.look = -.4; o.expr = 'smirk'; }
  return o;
}

// ---------------------------------------------------------------- MAGS and his hologram: a giant sticky note, ON SALE
function mags20(g, x, y, s, o) { drawMags(g, x, y, s, o); }
K2CAST.mags20 = { ...K2CAST.drawMags };
const drawMags20 = k2Wrap('mags20', mags20);
const HOLO = { x0: 600, y0: 85, x1: 810, y1: 415 };
const holoOn = t => t >= w2('L6', 'but') - .15 && t < TL.MUG;
function drawMagsHere(g, t) {
  tShape(g, '#3a2a6a', gg => gg.rect(MG.x - 8, -200, 16, MG.y + 204), 4);
  const glow = (t >= V.L6.t && t < endOf('L6') + .2) ? 70 : 26;
  drawMags20(g, MG.x, MG.y, MG.s, { talk: talkLevel('MAGS', t), glow });
}
function hologram(g, t) {
  if (!holoOn(t)) return;
  const a = w2('L6', 'but') - .15, k = smooth(a, a + .25, t), x0 = HOLO.x0, y0 = HOLO.y0, w = HOLO.x1 - x0, h = HOLO.y1 - y0;
  g.save(); g.globalAlpha = .85 * k;
  g.fillStyle = 'rgba(255,225,77,.13)'; g.beginPath(); g.moveTo(MG.x + 20, MAGSF); g.lineTo(x0, y0 + 20); g.lineTo(x0, y0 + h - 10); g.closePath(); g.fill();   // the projection beam
  g.translate(x0 + w / 2, y0 + h / 2); g.scale(lerp(.6, 1, k), lerp(.6, 1, k)); g.rotate(.04 + Math.sin(t * 2) * .015);
  stickyNote(g, 0, 0, w, h, 0, ['STICKY', 'NOTES', 'ON', 'SALE!'], 0, 46);
  g.fillStyle = 'rgba(255,255,255,.10)'; for (let y = -h / 2 + 4; y < h / 2; y += 8) g.fillRect(-w / 2 + 3, y, w - 6, 3);   // scan lines
  g.restore();
}

// ---------------------------------------------------------------- the paper plane: out of the hatch, over the counter, into Pip's hands
const PL0 = { x: DOOR.hx, y: DOOR.hy }, PLC = { x: 700, y: 540 }, PL1 = { x: PX1, y: CT - 104 * u };
function planePos(k) {
  const a = (1 - k) * (1 - k), b = 2 * k * (1 - k), d = k * k;
  return { x: a * PL0.x + b * PLC.x + d * PL1.x, y: a * PL0.y + b * PLC.y + d * PL1.y };
}
function paperPlane(g, x, y, ang, s) {
  g.save(); g.translate(x, y); g.rotate(ang); g.scale(s, s);
  tShape(g, NOTE.y, gg => { gg.moveTo(40, 0); gg.lineTo(-34, -20); gg.lineTo(-22, 2); gg.closePath(); }, 3);
  tShape(g, NOTE.yS, gg => { gg.moveTo(40, 0); gg.lineTo(-22, 2); gg.lineTo(-30, 18); gg.closePath(); }, 3);
  tLine(g, [40, 0, -24, 4], 2);
  g.restore();
}
function flyingPlane(g, t) {
  if (t < TL.PLANE || t >= TL.CATCH) return;
  const k = (t - TL.PLANE) / (TL.CATCH - TL.PLANE), e = k * (2 - k) * .5 + k * .5;
  const p = planePos(e), q = planePos(Math.min(1, e + .02)), ang = Math.atan2(q.y - p.y, q.x - p.x) + Math.sin(t * 9) * .12;
  paperPlane(g, p.x, p.y, ang, 1.15);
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
// transitions through an object: a big yellow note flutters across the lens over the cut
const WIPES = [[SH('MAGS_CU')[1], 1], [SH('NOTE2')[1], 0]];
function wipes(g, t) {
  for (const [b, side] of WIPES) {
    const k = (t - (b - .2)) / .4; if (k < 0 || k > 1) continue;
    const x = side ? lerp(-600, 1680, k) : lerp(1680, -600, k), y = 960 + Math.sin(k * Math.PI) * 140;
    g.save(); g.filter = 'blur(14px)'; stickyNote(g, x, y, 900, 860, (side ? .3 : -.3) + k * .4, [''], .3); g.restore();
  }
}

// ---------------------------------------------------------------- the MUG insert (screen space): her refilled mug, steam, and its note
const BLUR = document.createElement('canvas'); BLUR.width = W; BLUR.height = H;
function mugInsert(g, t) {
  const b = BLUR.getContext('2d'); b.setTransform(1, 0, 0, 1, 0, 0); b.filter = 'blur(16px)'; b.drawImage(SC, 0, 0); b.filter = 'none';
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(BLUR, 0, 0); g.fillStyle = 'rgba(20,8,48,.25)'; g.fillRect(0, 0, W, H);
  const sk = (t - SH('MUG')[1]) / (SH('MUG')[2] - SH('MUG')[1]), z = lerp(1, 1.05, ease(sk));
  g.translate(500, 1000); g.scale(z, z);
  // her sleeve and hand from the right edge, on the handle
  tTube(g, [700, 420, 560, 330, 440, 260, 380, 180], 120, TOON.rae.hood, TOON.rae.hoodS);
  tShape(g, '#fbf7ff', gg => { gg.arc(300, 20, 120, -1.25, 1.25); gg.arc(300, 20, 64, 1.25, -1.25, true); gg.closePath(); }, 10);   // the handle
  tHand(g, 368, 150, 46, TOON.rae.skin, TOON.rae.skinS);
  // the mug
  const mug = gg => gg.roundRect(-290, -300, 580, 640, 46);
  tShape(g, '#fbf7ff', mug, 10);
  tShade(g, mug, '#e2dcef', gg => gg.rect(180, -300, 120, 640));
  tShape(g, TOON.orange, gg => gg.rect(-290, 150, 580, 70), 8);
  tShape(g, '#5a3418', gg => gg.ellipse(0, -300, 270, 46, 0, 0, 6.2832), 8);                          // full to the brim: refilled
  g.fillStyle = 'rgba(255,220,180,.35)'; g.beginPath(); g.ellipse(-80, -310, 90, 12, 0, 0, 6.2832); g.fill();
  for (let i = 0; i < 3; i++) {                                                                       // steam
    const f = ((t * .5 + i * .33) % 1), x = -110 + i * 110;
    g.save(); g.globalAlpha = .6 * (1 - f); g.strokeStyle = '#ffffff'; g.lineWidth = 16; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x, -360 - f * 120); g.bezierCurveTo(x + 40, -420 - f * 120, x - 40, -480 - f * 120, x + 10, -540 - f * 120); g.stroke(); g.restore();
  }
  stickyNote(g, -10, -40, 420, 400, -.07, ['DRINK', 'SOME', 'WATER :)'], .5, 84);
  g.restore();
}

// ---------------------------------------------------------------- frame 0: the premise card (two employees, yet a note from a third)
function premiseCard(g, t) {
  const a = 1 - smooth(3.0, 3.3, t); if (a <= 0) return;
  g.save(); g.globalAlpha = a; g.fillStyle = 'rgba(18,10,42,.72)'; g.beginPath(); g.roundRect(120, 196, 840, 210, 30); g.fill();
  signText(g, 'ONLY 2 OF US', 540, 256, 70, '#ffffff', 'center', 10);
  signText(g, 'WORK HERE', 540, 344, 70, NOTE.y, 'center', 10);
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
  const hk = hatchOpen(t); if (hk > 0) { em.globalAlpha = hk; em.fillStyle = '#ffd98a'; em.beginPath(); em.roundRect(DOOR.hx - 50, DOOR.hy - 20, 100, 40, 6); em.fill(); em.globalAlpha = 1; }
  if (holoOn(t)) { em.globalAlpha = .35; em.fillStyle = '#ffe14d'; em.fillRect(HOLO.x0, HOLO.y0, HOLO.x1 - HOLO.x0, HOLO.y1 - HOLO.y0); em.globalAlpha = 1; }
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
  drawDoor(c, tq, signsIn(cam.sh, 0, SIGN_BOX)[0]);
  if (K2.on) { K2.angle = 0; k2HookCtx(c); }
  drawMagsHere(c, tq);
  hologram(c, tq);
  const behind = (tq >= TL.RUN && tq < TL.CATCH) || tq >= TL.PEEL;              // on the run Pip passes behind Rae; otherwise she is in front (her point reaches Rae's shoulder)
  const pip = () => drawPip20(c, pipX(tq), CT + Math.sin(tq * 2.1) * 2 + pipBob(tq), S, pipOpts(tq));
  if (behind) pip();
  drawRae20(c, RX, CT + Math.sin(tq * 1.7 + 1) * 1.5, S, raeOpts(tq));
  if (!behind) pip();
  c.setTransform(P.Z, 0, 0, P.Z, P.ex, P.ey);
  tShape(c, TOON.orange, gg => gg.rect(-420, CT, 420, 40), 5); tShape(c, TOON.orange, gg => gg.rect(W, CT, 420, 40), 5);
  c.fillStyle = '#3a2470'; c.fillRect(-420, CT + 42, 420, H); c.fillRect(W, CT + 42, 420, H);
  c.drawImage(STATIC.front, 0, CT);
  flyingPlane(c, tq);
  const fg = plane(cam, ZD.fg);
  if (fg) { const L = k2Layer(SC, 3), lc = L.getContext('2d'); lc.setTransform(1, 0, 0, 1, 0, 0); lc.clearRect(0, 0, W, H); lc.filter = 'none'; setPlane(lc, fg); drawFG(lc, tq, cam.n);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.filter = `blur(${Math.max(8, coc(cam, ZD.fg)).toFixed(1)}px)`; c.drawImage(L, 0, 0); c.restore(); }
  c.setTransform(1, 0, 0, 1, 0, 0);
  emitters(cam, tq); bloom(c);
  if (cam.n === 'MUG') mugInsert(c, tq);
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
  { type: 'page', t: .05, pan: -.3, g: .5 },                                                       // frame 1: the note rustles in her hands
  { type: 'whoosh', t: WIPES[0][0] - .15, pan: .2, g: .3 },                                        // the note across the lens
  { type: 'mags_servo', t: V.L6.t - .35, pan: 0, g: .6 },                                          // MAGS turns
  { type: 'sparkle', t: w2('L6', 'but') - .1, pan: .3, g: .4 },                                    // the hologram note
  { type: 'sip', t: TL.MUG + .1, pan: .2, g: .35 },                                                // the full mug, steaming
  { type: 'run_lab', t: TL.RUN, pan: .2 },                                                         // she runs past Rae
  { type: 'stamp', t: TL.SLAP, pan: .6 },                                                          // slaps the note on the door
  { type: 'knock', t: TL.KNOCK, pan: .6 },                                                         // three polite knocks
  { type: 'flutter', t: TL.PLANE - .05, pan: .4 },                                                 // the paper plane
  { type: 'run_lab', t: TL.PLANE + .15, pan: -.1, g: .8 },                                         // she runs after it
  { type: 'catch', t: TL.CATCH, pan: -.2 },                                                        // caught
  { type: 'whoosh', t: WIPES[1][0] - .15, pan: -.2, g: .3 },
  { type: 'page', t: TL.CATCH + .2, pan: -.2, g: .6 },                                             // she unfolds it
  { type: 'tear', t: TL.PEEL + .45, pan: .2 },                                                     // the note peeled off Rae's back
  { type: 'page', t: SH('NOTE3')[1] + .1, pan: 0, g: .5 },
  { type: 'sip', t: TL.BUTTON + .3, pan: .3 },                                                     // Rae sips the refilled coffee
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

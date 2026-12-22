// Volt Labs, episode 23: "On the News". On the roof at dusk Vera twists the old TV antenna: "Antenna hacked! Tonight, I'm on the news!"
// The little TV on the parapet shows Sterling Bright, loved by everyone ("Good evening. I'm Sterling Bright."). "Nobody even likes him."
// Cleo: "My mom kisses the TV." Vera wrenches the antenna; static; now she is on TV, in a tiny box in the corner ("Why am I tiny?"),
// the box for lost dogs. "More power!" A bolt hits the antenna: big frazzled Vera, tiny Sterling. He winks, "Love you, Vera.", and the
// hearts pour out of HIS box. "Fine. I can wink too." Her wink is a full-face squeeze. Cleo: "That's a sneeze."
// Script: channel/scripts/VL23_on_the_news.md. Look 2 (TL.LOOK = 2, TL.ACT, SHOT2 cameras; vmkit.js how-to). Set: a rooftop, drawn here.
// Camera and light as channel/CAMERA_LIGHTING.md (the VL18 engine, as VL22): a pinhole camera with parallax over four depth planes (the
// city at dusk, the water tower and wires, the cast at the parapet, blurred roof vents in front), drawings on 2s under a camera that
// moves every frame, a cool top rim and a warm key on the cast, bloom on the emitters (the TV, the windows, the bolt), a vignette and
// a fixed-seed grain. Deterministic: render(t) draws frame t; window.EV lists the sound cues.
'use strict';
const cv = document.getElementById('c'), OUT = cv.getContext('2d', { alpha: false });
const SC = document.createElement('canvas'); SC.width = W; SC.height = H;
const c = SC.getContext('2d', { alpha: false });
const DUR = TL.DUR; window.DUR = DUR;
TL.NEXTLINE = 'NEXT: VOID MART';                                  // no dated episode yet: the card does not promise "tomorrow"
const V = Object.fromEntries(TL.VO.map(v => [v.id, v]));
const endOf = k => V[k].t + V[k].dur;
const smooth = (a, b, t) => ease(clamp((t - a) / (b - a)));
const bump = (a, b, c2, d, t) => smooth(a, b, t) * (1 - smooth(c2, d, t));
const ON2 = t => Math.floor(t * 12 + 1e-6) / 12;
const S = 190, K9 = S / 100, VX = VERA.x, CX = CLEO.x;
const hash = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
function w2(k, word) { const v = TL.W[k + ':' + word]; if (v == null) throw new Error('no word cue ' + k + ':' + word); return v; }

// ---------------------------------------------------------------- the pinhole camera: one world, four depth planes (VL18)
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

// ---------------------------------------------------------------- the set: the antenna mast (behind Vera's right hand), the TV on the parapet
const MAST = { x: 420, top: 600 }, TV = { x: 545, y: 1161, top: 1086, bot: 1246 }, SCR = { x: 453, y: 1100, w: 184, h: 122 };
const BOX = { x: 590, y: 1168, w: 42, h: 36 };                     // the corner box ("LOST DOGS")

// ---------------------------------------------------------------- cameras: [x, y, zoom at start, zoom at end]
const TVCAM = p => SHOT2.insert(TV.x, TV.y, 210, { fill: 1, push: p });
const CAM = {
  OPEN: [500, 1000, 1.22, 1.34],                                                   // frame 1: Vera hops, twisting the antenna; the TV comes on
  VERA_CU: SHOT2.cu('VERA', { fill: .36, eyeAt: 880 }),                             // "Tonight, I'm on the news!"
  TV1: TVCAM(.04),                                                                  // INSERT: Sterling Bright, loved by everyone
  VERA_MED: SHOT2.med('VERA', { dx: 90, eyeAt: 700 }),                              // "Sterling Bright? Nobody even likes him."
  CLEO_CU: SHOT2.cu('CLEO', { fill: .38, eyeAt: 860 }),                             // "My mom kisses the TV."
  ANT: SHOT2.med('VERA', { dx: 40, eyeAt: 740, push: .08 }),                        // "Ew. Move over, Sterling!" (she wrenches the antenna)
  TV2: TVCAM(.06),                                                                  // INSERT: tiny Vera in the lost dogs box
  CLEO_OTS: SHOT2.fx('CLEO_OTS', SHOT2.ots('VERA', 'CLEO', { fill: .34, eyeAt: 720, shoulderX: 660, shoulderY: 1480, shoulderS: 300 })),
  ZAPW: [545, 990, 1.18, 1.26],                                                     // "I'm not a lost dog! More power!"
  BLASTW: [545, 990, 1.3, 1.36],                                                    // the bolt lands: the jolt, smoke
  TV3: TVCAM(.06),                                                                  // INSERT: big Vera, tiny Sterling; his wink, the hearts
  VERA_PUSH: SHOT2.push(SHOT2.cu('VERA', { fill: .34, eyeAt: 900 }), .14),          // "Why are they hearting HIM?!"
  CLEO_CU2: SHOT2.cu('CLEO', { fill: .4, eyeAt: 820, push: 0 }),                    // "He winked."
  END: [545, 990, 1.42, 1.3],                                                       // "I can wink too." / "That's a sneeze." pull back for the card
};
const shotOf = t => { for (const s of TL.SHOTS) if (t >= s[1] && t < s[2]) return s; return TL.SHOTS[TL.SHOTS.length - 1]; };
function shake(t) {
  let a = 0;
  for (const [t0, m, d] of [[TL.ZAP, 6, .25], [TL.BLAST, 10, .45], [TL.SQUEEZE, 4, .3]]) if (t >= t0 && t < t0 + d) a = Math.max(a, m * (1 - (t - t0) / d));
  return [a * Math.sin(t * 93), a * .7 * Math.cos(t * 71)];
}
function camAt(t) {
  const sh = shotOf(t), n = sh[0], C = CAM[n], sk = (t - sh[1]) / Math.max(.01, sh[2] - sh[1]), [jx, jy] = shake(t);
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
function blobs(g, list, fill, shade, lw = TOON.LW) {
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
function puff(g, x, y, r, a, col = '#d9dce6', lw = 3) {
  if (a <= 0 || r <= 0) return;
  g.save(); g.globalAlpha = a; blobs(g, [[x - r * .45, y + r * .1, r * .62], [x + r * .4, y + r * .05, r * .66], [x, y - r * .3, r * .7]], col, '#aeb3c2', lw); g.restore();
}
const GLOWS = [];
function glow(g, x, y, r, col) { const T = g.getTransform(); GLOWS.push([T, x, y, r, col]); }
function bolt(g, x0, y0, x1, y1, seed, w, col = '#fff7b0') {
  const n = 9, pts = [[x0, y0]];
  for (let i = 1; i < n; i++) { const q = i / n, j = (hash(seed + i) - .5) * 2; pts.push([lerp(x0, x1, q) + j * w * 2.2, lerp(y0, y1, q) + (hash(seed + i + 40) - .5) * w * .6]); }
  pts.push([x1, y1]);
  const run = () => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) g.lineTo(p[0], p[1]); };
  g.save(); g.lineCap = 'round'; g.lineJoin = 'miter';
  run(); g.lineWidth = w + 8; g.strokeStyle = TOON.ink; g.stroke();
  run(); g.lineWidth = w; g.strokeStyle = col; g.stroke();
  run(); g.lineWidth = w * .35; g.strokeStyle = '#ffffff'; g.stroke();
  g.restore();
}
function star(g, x, y, r, col) {
  if (r <= 0) return;
  g.save(); g.translate(x, y); g.fillStyle = col; g.beginPath();
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, rr = i % 2 ? r * .35 : r; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
  g.closePath(); g.fill(); g.restore(); glow(g, x, y, r * 1.6, col);
}

// ---------------------------------------------------------------- Vera and Cleo
const HOP = t => 70 * Math.sin(Math.PI * clamp(t / .5)) * (t < .5 ? 1 : 0);
const vo = (expr, t, x = {}) => Object.assign({ expr, mouth: mouthFor('VERA', t), blink: blinkAt(0, t), tube: false }, x);
const GRIP = { x: (MAST.x - VX) / K9, y: -150 };                  // her right hand on the mast
const MORE = () => w2('L8', 'more');
function veraState(n, t) {
  if (t < TL.CUT1) return vo(t < .6 ? 'laugh' : 'scheme', t, { reachR: GRIP });
  if (t < V.L3.t) return vo('laugh', t, { cheer: n === 'VERA_CU' });
  if (t < V.L5.t) return vo('scheme', t, { turn: .3 * bump(V.L3.t, V.L3.t + .3, endOf('L3'), endOf('L3') + .3, t) });
  if (t < TL.STATIC) return vo(t < w2('L5', 'move') - .2 ? 'fluster' : 'scheme', t, { reachR: GRIP });
  if (t < MORE() - .25) return vo('fluster', t, {});
  if (t < TL.BLAST) return vo('scheme', t, { reachR: GRIP });
  if (t < V.L9.t) return vo('fluster', t, { armsDown: true });
  if (t < TL.WINK0) return vo('laugh', t, { cheer: true });
  if (t < V.L13.t) return vo('fluster', t, { armsDown: true });
  if (t >= TL.SQUEEZE && t < TL.SQUEEZE + 1.4) return vo('fluster', t, { armsDown: true, mouth: null, blink: true });   // the 'wink': a full-face squeeze
  return vo(t < TL.SQUEEZE ? 'scheme' : 'fluster', t, { armsDown: true });
}
const co = (expr, t, x = {}) => Object.assign({ expr, mouth: mouthFor('CLEO', t), blink: blinkAt(1, t), look: -1 }, x);
function cleoState(n, t) {
  if (t >= TL.BLAST && t < TL.BLAST + 1.2) return co('surprised', t, { look: 0 });
  if (t >= TL.WINK0 && t < V.L12.t + .2) return co('deadpan', t, { look: -.4 });
  if (t >= V.L14.t - .2) return co('smug', t);
  return co('deadpan', t);
}

// ---------------------------------------------------------------- the antenna: a mast with a fishbone of crossbars that turns as she twists it
function twistAt(t) {
  return 1.2 * smooth(0, .6, t) + 1.6 * smooth(w2('L5', 'move') - .1, w2('L5', 'sterling') + .2, t) + 2.6 * smooth(MORE() - .1, TL.ZAP, t)
    + .25 * Math.sin(t * 9) * bump(MORE() - .1, MORE(), TL.ZAP - .1, TL.ZAP, t);
}
function drawMast(g, t) {
  const x = MAST.x, a = twistAt(t);
  rTube(g, [x, MAST.top - 10, x, 900, x, LCT - 40], 12, '#9aa0ae', '#6a7080');
  rTube(g, [x, MAST.top + 20, x + 2 * Math.cos(a), MAST.top + 100, x, MAST.top + 180], 7, '#b8bdca');   // the boom
  [96, 80, 64, 50, 38].forEach((L, i) => {
    const y = MAST.top + 20 + i * 40, cx = Math.cos(a + i * .04), sy = Math.sin(a + i * .04) * L * .18;
    tLine(g, [x - L * cx, y + sy, x + L * cx, y - sy], 5.2);
    g.save(); g.strokeStyle = '#d8dce6'; g.lineWidth = 2.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - L * cx, y + sy); g.lineTo(x + L * cx, y - sy); g.stroke(); g.restore();
  });
  const sp = Math.max(bump(TL.ZAP - .02, TL.ZAP, TL.BLAST + .4, TL.BLAST + .9, t), .5 * bump(.1, .2, .5, .8, t));
  if (sp > 0) {
    for (let i = 0; i < 7; i++) {
      const q = (t * 5 + hash(i)) % 1, an = -1.6 + (hash(i + 7) - .5) * 3.2, r0 = 20 + 20 * q;
      g.save(); g.globalAlpha = sp * (1 - q); g.strokeStyle = '#fff6a0'; g.lineWidth = 4; g.lineCap = 'round';
      g.beginPath(); g.moveTo(x + Math.cos(an) * r0, MAST.top + Math.sin(an) * r0); g.lineTo(x + Math.cos(an) * (r0 + 30), MAST.top + Math.sin(an) * (r0 + 30)); g.stroke(); g.restore();
    }
    glow(g, x, MAST.top, 60 * sp, '#fff6a0');
  }
  // the cable from the mast down to the back of the TV
  rTube(g, [x + 6, 1060, 470, 1140, TV.x - 100, 1120], 5, '#2a2638');
}

// ---------------------------------------------------------------- the TV and what it shows
function tvMode(t) {
  if (t < .25) return 'static';
  if (t >= TL.STATIC - .2 && t < TL.STATIC + .45) return 'static';
  if (t < TL.STATIC) return 'tv1';
  if (t >= TL.ZAP - .05 && t < TL.BLAST + .35) return 'static';
  if (t < TL.ZAP) return 'tv2';
  return 'tv3';
}
function staticNoise(g, x, y, w, h, t, a = 1) {
  const f = Math.floor(t * 24); g.save(); g.globalAlpha *= a;
  g.fillStyle = '#5e6274'; g.fillRect(x, y, w, h);
  const n = 90, cw = w / 12, ch = h / 10;
  for (let i = 0; i < n; i++) { const v = hash(f * 131 + i); g.fillStyle = v < .5 ? '#2c2f3c' : v < .8 ? '#b9bdcc' : '#f2f4ff'; g.fillRect(x + Math.floor(hash(f * 71 + i * 3) * 12) * cw, y + Math.floor(hash(f * 37 + i * 7) * 10) * ch, cw, ch * .5); }
  g.restore();
}
function brightMouth(g, x, y, s, t) {
  const m = mouthFor('BRIGHT', t); if (!m || m.a < .05) return;
  g.save(); g.translate(x, y); g.scale(s / 100, s / 100); tEllipse(g, 0, -189, 9, 2 + 8 * m.a, '#5a1a2a', 2.6); g.restore();
}
let VLIVE = {}, TVTXT = true;
const TV_SIGNS = [[SCR.x - 4, SCR.y - 16, SCR.x + SCR.w + 4, SCR.y + SCR.h + 4]];                                                     // the webcam feed: Vera as she is now
function studio(g) {
  const gr = g.createLinearGradient(0, SCR.y, 0, SCR.y + SCR.h); gr.addColorStop(0, '#2a57a8'); gr.addColorStop(1, '#122a5c');
  g.fillStyle = gr; g.fillRect(SCR.x, SCR.y, SCR.w, SCR.h);
  g.save(); g.globalAlpha = .35; drawSun(g, SCR.x + 150, SCR.y + 34, 20, BRIGHT.gold, 2); g.restore();
}
function liveBug(g) {
  if (!TVTXT) return;
  tShape(g, '#e8344a', gg => gg.roundRect(SCR.x + 6, SCR.y + 6, 30, 13, 6), 1.6);
  tText(g, 'LIVE', SCR.x + 21, SCR.y + 13, 9, '#fff', '"Bungee"', 'center', 400);
}
function cornerBox(g, t, who) {
  if (TVTXT) tText(g, 'LOST DOGS', BOX.x + BOX.w / 2, BOX.y - 6, 7, '#fff3c4', '"Bungee"', 'center', 400);
  g.save(); g.beginPath(); g.rect(BOX.x, BOX.y, BOX.w, BOX.h); g.clip();
  g.fillStyle = '#2e2b45'; g.fillRect(BOX.x, BOX.y, BOX.w, BOX.h);
  K2.busy++;
  if (who === 'VERA') drawVera2(g, BOX.x + BOX.w / 2, BOX.y + BOX.h / 2 + 222 * .13 + 8, 13, Object.assign({}, VLIVE, { arms: false }));
  else {
    const wk = t >= TL.WINK0 && t < TL.WINK0 + .7;
    drawBright(g, BOX.x + BOX.w / 2, BOX.y + BOX.h / 2 + 222 * .13 + 6, 13, { expr: wk ? 'wink' : 'public', arms: false });
    brightMouth(g, BOX.x + BOX.w / 2, BOX.y + BOX.h / 2 + 222 * .13 + 6, 13, t);
  }
  K2.busy--;
  g.restore();
  g.lineWidth = 2; g.strokeStyle = '#fbf7ff'; g.strokeRect(BOX.x, BOX.y, BOX.w, BOX.h);
}
function screen(g, t) {
  const m = tvMode(t);
  if (m === 'static') { staticNoise(g, SCR.x, SCR.y, SCR.w, SCR.h, t); return; }
  studio(g);
  K2.busy++;
  if (m === 'tv1' || m === 'tv2') {
    drawBright(g, SCR.x + 84, 1236, 42, { expr: 'public', arms: false });
    brightMouth(g, SCR.x + 84, 1236, 42, t);
  } else {
    drawVera2(g, SCR.x + 84, 1250, 40, Object.assign({}, VLIVE, { arms: false }));
    const u = t - TL.BLAST;                                         // she is still smoking from the bolt
    for (let i = 0; i < 3; i++) { const q = ((u * .5 + i / 3) % 1); puff(g, SCR.x + 60 + i * 26, 1112 - 30 * q, 8 + 8 * q, .7 * (1 - q) * clamp(1 - (t - TL.WINK0) / 3), '#b4b4be', 1.4); }
  }
  K2.busy--;
  if (m === 'tv1') {
    tShape(g, '#ffd23f', gg => gg.rect(SCR.x, 1186, SCR.w, 20), 1.6);
    if (TVTXT) tText(g, 'STERLING BRIGHT', SCR.x + SCR.w / 2, 1196, 13, '#1a1030', '"Bungee"', 'center', 400);
    g.fillStyle = '#1a1030'; g.fillRect(SCR.x, 1206, SCR.w, 16);
    if (TVTXT) tText(g, 'LOVED BY EVERYONE', SCR.x + SCR.w / 2, 1214, 9, '#fbf7ff', '"Fredoka"', 'center', 700);
  }
  if (m === 'tv2') cornerBox(g, t, 'VERA');
  if (m === 'tv3') cornerBox(g, t, 'BRIGHT');
  liveBug(g);
  const fl = bump(TL.BLAST + .35, TL.BLAST + .36, TL.BLAST + .4, TL.BLAST + .6, t) + bump(TL.STATIC + .45, TL.STATIC + .46, TL.STATIC + .5, TL.STATIC + .7, t);
  if (fl > 0) { g.fillStyle = `rgba(255,255,255,${(.7 * fl).toFixed(3)})`; g.fillRect(SCR.x, SCR.y, SCR.w, SCR.h); }
}
function drawTV(g, t) {
  tShape(g, '#4b4560', gg => gg.roundRect(TV.x - 112, TV.top, 224, TV.bot - TV.top, 16), 3.6);
  tShade(g, gg => gg.roundRect(TV.x - 112, TV.top, 224, TV.bot - TV.top, 16), '#3a3550', gg => gg.rect(TV.x + 70, TV.top - 4, 50, 170));
  g.save(); g.beginPath(); g.roundRect(SCR.x, SCR.y, SCR.w, SCR.h, 10); g.clip(); screen(g, t);
  const gl = g.createLinearGradient(SCR.x, SCR.y, SCR.x + SCR.w, SCR.y + SCR.h); gl.addColorStop(0, 'rgba(255,255,255,.14)'); gl.addColorStop(.35, 'rgba(255,255,255,0)');
  g.fillStyle = gl; g.fillRect(SCR.x, SCR.y, SCR.w, SCR.h); g.restore();
  g.lineWidth = 3.4; g.strokeStyle = TOON.ink; g.beginPath(); g.roundRect(SCR.x, SCR.y, SCR.w, SCR.h, 10); g.stroke();
  for (const kx of [TV.x - 60, TV.x + 60]) tEllipse(g, kx, TV.bot - 12, 5, 5, '#2a2638', 2);
  tShape(g, '#2a2638', gg => gg.roundRect(TV.x - 15, TV.top - 18, 30, 18, 5), 2.6);     // the webcam
  tEllipse(g, TV.x, TV.top - 9, 5, 5, '#7ef0ff', 2);
  tEllipse(g, TV.x + 11, TV.top - 13, 2.2, 2.2, '#ff3b4a', 1.2); glow(g, TV.x + 11, TV.top - 13, 6, '#ff3b4a');
  glow(g, TV.x, TV.y, 80, tvMode(t) === 'static' ? 'rgba(200,205,225,.35)' : 'rgba(140,190,255,.35)');
}
function hearts(g, t) {
  const t0 = TL.WINK0 + .15;
  for (let i = 0; i < 26; i++) {
    const ts = t0 + i * .11, u = t - ts; if (u < 0 || u > 2.2) continue;
    const x = BOX.x + BOX.w / 2 + (hash(i + 3) - .5) * 30 + Math.sin(u * 4 + i) * 10 + (hash(i + 9) - .6) * 90 * u;
    const y = BOX.y + BOX.h / 2 - 70 * u - 20 * u * u, r = 4 + 3 * hash(i) + 2 * u;
    g.save(); g.globalAlpha = clamp((2.2 - u) / .5); drawHeart(g, x, y, r, i % 3 ? '#ff5fa2' : '#ff8fc0', 1.6); g.restore();
  }
}
// the bolt's jolt: a flash ring at the mast, smoke off Vera's hair (world, the cast plane)
function blast(g, t) {
  const u = t - TL.BLAST; if (u < 0 || u > 2.2) return;
  if (u < .25) { g.save(); g.globalAlpha = 1 - u / .25; g.strokeStyle = '#fff6a0'; g.lineWidth = 10; g.beginPath(); g.arc(MAST.x, MAST.top + 60, 60 + 500 * u, 0, 6.2832); g.stroke(); g.restore(); glow(g, MAST.x, MAST.top + 60, 160 * (1 - u / .25), '#fff2c0'); }
  for (let i = 0; i < 4; i++) { const q = clamp(u / 2.2); puff(g, VX - 70 + i * 46 + 16 * Math.sin(u * 3 + i), LCT - 330 * K9 + 30 - 140 * q - (i % 2) * 20, 18 + 34 * q, .8 * (1 - q), '#b4b4be'); }
}
// the squeeze: a little spray of sneeze off Vera (world)
function sneeze(g, t) {
  const u = t - TL.SQUEEZE - .15; if (u < 0 || u > .7) return;
  for (let i = 0; i < 7; i++) { const a = -.5 + i * .16, d = 30 + 220 * u; g.save(); g.globalAlpha = 1 - u / .7; tEllipse(g, VX + 70 + Math.cos(a) * d, VERAFACE + 30 + Math.sin(a) * d, 9, 9, '#e8f6ff', 2.4); g.restore(); }
}

// ---------------------------------------------------------------- the city at dusk (far plane), padded each side
const FARPAD = 320;
function buildFar() {
  const b = document.createElement('canvas'); b.width = W + FARPAD * 2; b.height = H + 200; const g = b.getContext('2d');
  const sky = g.createLinearGradient(0, 0, 0, LCT); sky.addColorStop(0, '#231d4a'); sky.addColorStop(.45, '#5b3a78'); sky.addColorStop(.75, '#d86a6a'); sky.addColorStop(1, '#ffb070');
  g.fillStyle = sky; g.fillRect(0, 0, b.width, LCT);
  g.fillStyle = 'rgba(255,214,150,.55)'; g.beginPath(); g.arc(b.width * .7, LCT - 230, 90, 0, 6.2832); g.fill();
  drawStars(g, b.width, 520, 40, 23);
  let a = 23; const R = () => (a = a * 16807 % 2147483647) / 2147483647;
  for (const [col, y0, hmax] of [['#3a2c5e', LCT - 520, 380], ['#271f45', LCT - 380, 300]]) {
    for (let x = -40; x < b.width; ) {
      const w = 90 + R() * 140, h = 120 + R() * hmax, top = y0 + (hmax - h) * .6;
      g.fillStyle = col; g.fillRect(x, top, w, LCT - top);
      g.strokeStyle = TOON.ink; g.lineWidth = 3; g.strokeRect(x, top, w, LCT - top + 4);
      for (let wy = top + 24; wy < LCT - 30; wy += 38) for (let wx = x + 16; wx < x + w - 24; wx += 30) if (R() < .32) { g.fillStyle = R() < .5 ? '#ffd98a' : '#ffefb8'; g.fillRect(wx, wy, 14, 18); }
      x += w + 8 + R() * 30;
    }
  }
  g.fillStyle = '#2b2238'; g.fillRect(0, LCT, b.width, b.height);
  g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, 0, FARPAD, LCT); g.fillRect(W + FARPAD, 0, FARPAD, LCT);
  return b;
}
let FAR = null;
// ---------------------------------------------------------------- the mid plane: a water tower and the wires across the sky
function drawMid(g, t) {
  const sw = Math.sin(t * 1.3) * 4;
  rTube(g, [-60, 330, 500, 420 + sw, 1140, 300], 4, '#1d1830');
  rTube(g, [-60, 380, 520, 470 - sw, 1140, 352], 4, '#1d1830');
  const cx = 1010;
  for (const lx of [-56, 56]) rTube(g, [cx + lx, 820, cx + lx * 1.3, 1000, cx + lx * 1.5, 1220], 10, '#4a3a5a');
  tLine(g, [cx - 64, 960, cx + 70, 1060], 4); tLine(g, [cx + 64, 960, cx - 70, 1060], 4);
  tShape(g, '#8a5a48', gg => gg.roundRect(cx - 90, 620, 180, 210, 14), 3.6);
  tShade(g, gg => gg.roundRect(cx - 90, 620, 180, 210, 14), '#6a4234', gg => gg.rect(cx + 40, 610, 60, 230));
  for (let y = 660; y < 820; y += 42) tLine(g, [cx - 88, y, cx + 88, y], 2.6);
  tShape(g, '#6a4234', gg => { gg.moveTo(cx - 100, 624); gg.lineTo(cx, 552); gg.lineTo(cx + 100, 624); gg.closePath(); }, 3.6);
}
// ---------------------------------------------------------------- the parapet (bricks) and its sign
let PARA = null;
function buildParapet() {
  const b = document.createElement('canvas'); b.width = 2400; b.height = 900; const g = b.getContext('2d');
  g.fillStyle = '#6e3b3b'; g.fillRect(0, 0, b.width, b.height);
  for (let r = 0, y = 26; y < b.height; r++, y += 36) for (let x = (r % 2) * -40; x < b.width; x += 80) { g.fillStyle = hash(r * 31 + x) < .5 ? '#7a4442' : '#673636'; g.fillRect(x + 3, y + 3, 74, 30); }
  g.fillStyle = '#a7a9b8'; g.fillRect(0, 0, b.width, 26); g.fillStyle = '#8b8d9e'; g.fillRect(0, 18, b.width, 8);
  g.strokeStyle = TOON.ink; g.lineWidth = 3.4; g.beginPath(); g.moveTo(0, 1.7); g.lineTo(b.width, 1.7); g.moveTo(0, 26); g.lineTo(b.width, 26); g.stroke();
  return b;
}
const SIGN = { x: 545, y: 1610, w: 360, h: 96 };
const CAST_SIGNS = [[SIGN.x - SIGN.w / 2 - 8, SIGN.y - SIGN.h / 2 - 8, SIGN.x + SIGN.w / 2 + 8, SIGN.y + SIGN.h / 2 + 8]];
function drawSign(g) {
  g.save(); g.translate(SIGN.x, SIGN.y); g.rotate(.02);
  tShape(g, '#f3f0e4', gg => gg.roundRect(-SIGN.w / 2, -SIGN.h / 2, SIGN.w, SIGN.h, 8), 3.4);
  for (const sx of [-1, 1]) tEllipse(g, sx * (SIGN.w / 2 - 14), -SIGN.h / 2 + 14, 4, 4, '#8b8d9e', 1.6);
  tText(g, 'ROOF: TENANTS ONLY', 0, -12, 30, '#b8242e', '"Bungee"', 'center', 400);
  tText(g, '(the antenna is not yours, Vera)', 0, 26, 18, '#4a4560', '"Fredoka"', 'center', 600);
  g.restore();
}
// ---------------------------------------------------------------- foreground (blurred, nearest plane): roof vents in the lower corners
const FG_SCREEN = [[96, 1730, 1.25], [1000, 1770, 1.3]];
let FGW = [];
function vent(g, x, y, k) {
  g.save(); g.translate(x, y); g.scale(k, k);
  tShape(g, '#8a90a2', gg => gg.rect(-26, -130, 52, 140), 4); tShade(g, gg => gg.rect(-26, -130, 52, 140), '#686e80', gg => gg.rect(8, -140, 30, 160));
  tShape(g, '#a8aebe', gg => gg.ellipse(0, -136, 62, 22, 0, 0, 6.2832), 4);
  tShape(g, '#5a6072', gg => gg.ellipse(0, -126, 40, 10, 0, 0, 6.2832), 3);
  g.restore();
}
function drawFG(g, t, P) {
  for (const [x, y, k] of FGW) { const top = P.ey + (y - 160 * k) * P.Z, sx = P.ex + x * P.Z; if (top < H * .7 || sx < -200 || sx > W + 200) continue; vent(g, x, y, k); }
}
// transitions, each starting after the caption before it has gone: static rolls over the frame; a bolt splits it top to bottom
function wipes(g, t) {
  let k = (t - TL.STATIC) / .45;
  if (k >= 0 && k <= 1) {
    const a = Math.sin(k * Math.PI);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
    staticNoise(g, 0, 0, W, H, t, .92 * a);
    g.globalAlpha = .8 * a; g.fillStyle = '#f2f4ff'; const by = -300 + k * (H + 600); g.fillRect(0, by, W, 60); g.fillRect(0, by + 140, W, 22);
    g.restore();
  }
  k = (t - TL.ZAP) / .45;
  if (k >= 0 && k <= 1) {
    const a = Math.sin(k * Math.PI), b = TL.ZAP;
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = .75 * a; g.fillStyle = '#fffbe0'; g.fillRect(0, 0, W, H);
    g.globalAlpha = 1;
    const grow = clamp(k * 2.4), x0 = 600 + 60 * Math.sin(b), seed = Math.floor(b * 10) + Math.floor(t * 24) % 3;
    bolt(g, x0, -60, lerp(x0, 440, grow), lerp(-60, 1980, grow), seed, 70 * (.6 + .4 * a));
    if (grow > .5) bolt(g, lerp(x0, 440, .45), 860, 980, 1300, seed + 17, 26 * a);
    if (grow > .7) bolt(g, lerp(x0, 440, .3), 560, 90, 940, seed + 31, 22 * a);
    g.restore();
  }
}

// ---------------------------------------------------------------- light: emitters for the bloom, the cool top rim and the key (VL18)
K2.LIGHT.vl.vig = .5; K2.LIGHT.vl.fall = .25;
const EM = document.createElement('canvas'); EM.width = W / 2; EM.height = H / 2; const em = EM.getContext('2d');
function emitters() {
  em.setTransform(1, 0, 0, 1, 0, 0); em.clearRect(0, 0, EM.width, EM.height);
  for (const [T, x, y, r, col] of GLOWS) {
    em.setTransform(T.a / 2, T.b / 2, T.c / 2, T.d / 2, T.e / 2, T.f / 2);
    em.fillStyle = col; em.beginPath(); em.arc(x, y, r, 0, 6.2832); em.fill();
  }
}
function bloom(g) {
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'lighter';
  g.filter = 'blur(7px)'; g.globalAlpha = .28; g.drawImage(EM, 0, 0, W, H);
  g.filter = 'blur(20px)'; g.globalAlpha = .18; g.drawImage(EM, 0, 0, W, H);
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
  const kf = lc.createLinearGradient(0, ry, 0, ry + rh); kf.addColorStop(0, 'rgba(255,214,180,.1)'); kf.addColorStop(.4, 'rgba(255,214,180,0)');
  lc.fillStyle = kf; lc.fillRect(rx, ry, rw, rh); lc.restore();
};
const GRAIN = [0, 1, 2, 3].map(i => {
  const cvs = document.createElement('canvas'); cvs.width = cvs.height = 256; const g = cvs.getContext('2d'), im = g.createImageData(256, 256), r = mulberry32(2300 + i);
  for (let p = 0; p < im.data.length; p += 4) { const v = 128 + (r() - .5) * 120; im.data[p] = im.data[p + 1] = im.data[p + 2] = v; im.data[p + 3] = 255; }
  g.putImageData(im, 0, 0); return cvs;
});
function grain(g, t) {
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'overlay'; g.globalAlpha = .06;
  g.fillStyle = g.createPattern(GRAIN[Math.floor(t * 12) % 4], 'repeat'); g.fillRect(0, 0, W, H); g.restore();
}

// ---------------------------------------------------------------- lettering is never cut by the frame edge (VL18)
const signCache = {};
function signsIn(sh, zd, boxes) {
  const key = sh[0] + sh[1] + ':' + zd + ':' + boxes[0][0]; if (signCache[key]) return signCache[key];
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
const INSERTS = ['TV1', 'TV2', 'TV3'];
function drawScene(t) {
  shotAt(t); const cam = camAt(t), tq = ON2(t), n = cam.n; k2Tick(tq);
  GLOWS.length = 0;
  c.setTransform(1, 0, 0, 1, 0, 0); c.filter = 'none'; c.globalAlpha = 1; c.fillStyle = '#231d4a'; c.fillRect(0, 0, W, H);
  const far = plane(cam, ZD.far);
  c.save(); setPlane(c, far); c.filter = `blur(${Math.max(1.2, coc(cam, ZD.far)).toFixed(2)}px)`;
  c.drawImage(FAR, -FARPAD, 0);
  c.restore();
  const mid = plane(cam, ZD.mid);
  c.save(); setPlane(c, mid); c.filter = `blur(${Math.max(.6, coc(cam, ZD.mid)).toFixed(2)}px)`; drawMid(c, tq); c.restore();
  const P = plane(cam, 0), ok = signsIn(cam.sh, 0, CAST_SIGNS); setPlane(c, P);
  TVTXT = signsIn(cam.sh, 0, TV_SIGNS)[0];
  if (K2.on) { K2.angle = CAM[n].angle || 0; k2HookCtx(c); }
  drawMast(c, tq);
  const vs = veraState(n, tq); VLIVE = Object.assign({}, vs);
  if (!INSERTS.includes(n)) { drawVera2(c, VX, LCT - HOP(tq), S, vs); drawCleo2(c, CX, LCT, S, cleoState(n, tq)); }
  setPlane(c, P);
  c.drawImage(PARA, -700, LCT - 40);
  if (ok[0]) drawSign(c);
  drawTV(c, tq);
  hearts(c, tq); blast(c, tq); sneeze(c, tq);
  const fg = plane(cam, ZD.fg);
  if (fg && !INSERTS.includes(n)) {
    const L = k2Layer(SC, 3), lc = L.getContext('2d'); lc.setTransform(1, 0, 0, 1, 0, 0); lc.clearRect(0, 0, W, H); lc.filter = 'none'; setPlane(lc, fg); drawFG(lc, tq, fg);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.filter = `blur(${Math.max(8, coc(cam, ZD.fg)).toFixed(1)}px)`; c.drawImage(L, 0, 0); c.restore();
  }
  c.setTransform(1, 0, 0, 1, 0, 0);
  emitters(); bloom(c);
  wipes(c, t);
  grain(c, t);
}
// a dark plate behind each caption, the same for all of them (Cleo's box as dark as Vera's)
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
  { type: 'servo', t: 0, gdb: -4, pan: panX(MAST.x) },                                             // she twists the antenna
  { type: 'clank', t: .12, pan: panX(MAST.x) },
  { type: 'cloth', t: .03, gdb: -6, pan: panX(VX) },
  { type: 'fizz', t: .1, dur: .5, gdb: -8, pan: panX(MAST.x) },
  { type: 'tv_on', t: .25, gdb: -2, pan: panX(TV.x) },                                              // the TV comes on
  { type: 'flop', t: .48, gdb: -8, pan: panX(VX) },                                                 // she lands
  { type: 'cloth', t: TL.CUT1 + .02, gdb: -8, pan: panX(VX) },
  { type: 'cloth', t: V.L3.t, gdb: -9, pan: panX(VX) },
  { type: 'cloth', t: V.L5.t + .3, gdb: -8, pan: panX(VX) },
  { type: 'servo', t: w2('L5', 'move') - .1, gdb: -4, pan: panX(MAST.x) },                          // she wrenches it
  { type: 'clank', t: w2('L5', 'sterling') + .1, gdb: -6, pan: panX(MAST.x) },
  { type: 'fizz', t: TL.STATIC - .2, dur: .65, gdb: -2, pan: 0 },                                   // static
  { type: 'tv_on', t: TL.STATIC + .44, gdb: -4, pan: 0 },
  { type: 'cloth', t: V.L7.t + .05, gdb: -9, pan: panX(CX) },
  { type: 'servo', t: MORE() - .12, dur: .9, gdb: -2, pan: panX(MAST.x) },                          // more power
  { type: 'clank', t: MORE() + .3, gdb: -6, pan: panX(MAST.x) },
  { type: 'zap', t: TL.ZAP - .05, gdb: 2, pan: 0 },                                                 // the bolt
  { type: 'puff', t: TL.BLAST + .02, pan: panX(VX) },
  { type: 'fizz', t: TL.BLAST + .05, dur: .7, gdb: -6, pan: panX(MAST.x) },
  { type: 'tv_on', t: TL.BLAST + .34, gdb: -4, pan: 0 },
  { type: 'cloth', t: V.L9.t + .05, gdb: -7, pan: panX(VX) },
  { type: 'sparkle', t: TL.WINK0, gdb: -2, pan: 0 },                                               // the wink
  { type: 'sparkle', t: TL.WINK0 + .5, gdb: -8, pan: 0 },                                          // the hearts
  { type: 'cloth', t: V.L11.t, gdb: -7, pan: panX(VX) },
  { type: 'cloth', t: V.L13.t + .1, gdb: -9, pan: panX(VX) },
  { type: 'boing', t: TL.SQUEEZE + .05, gdb: -4, pan: panX(VX) },                                  // the squeeze
  { type: 'puff', t: TL.SQUEEZE + .15, gdb: -12, pan: panX(VX) },
  { type: 'blip', t: TL.BUTTON + .05, gdb: -9, pan: 0 },
];
(async () => {
  try {
    await toonFonts('../channel/brand/fonts/');
    if (typeof buildLab === 'function') buildLab();
    FAR = buildFar(); PARA = buildParapet();
    const P0 = plane(camAt(0), ZD.fg);
    FGW = FG_SCREEN.map(([sx, sy, k]) => [(sx - P0.ex) / P0.Z, (sy - P0.ey) / P0.Z, k]);
    if (typeof lintShots === 'function') lintShots(TL.SHOTS, CAM);
    render(0);
    window.READY = true;
  } catch (e) { window.INIT_ERROR = String(e && e.stack || e); }
})();

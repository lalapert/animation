// Volt Labs, episode 22: "Mind Swap" (length_test: current). In the lab a silver helmet drops onto Vera's head: "Mind swap helmets!
// Let's trade brains!" Cleo, already helmeted, remote in hand: "Hard pass." Vera turns away, sly: "Okay. Just don't press the big red
// button." Cleo's thumb presses it; a bolt splits the screen; both jolt and the two minds (a lime light and a lavender light) cross
// over to the other head. Vera's mind in Cleo's body tries to be thrilled in Cleo's flat voice ("It worked. Yay." "Why do I sound so
// bored?"); Cleo's mind in Vera's body shouts, deadpan ("That's my voice. You're welcome."). "This is me screaming." "I'm whispering."
// (the shout blows the room about) "Mwah. Ha. Ha." (a fist, a flat face) "Terrifying. Also, your back hurts." "Swap us back. Now."
// Second bolt. "Yes! My body! My voice!" But the hair colours stayed swapped: "My hair is purple! Swap it back!" Blonde Cleo, thumb
// on the button: "Hard pass."
// Script: channel/scripts/VL22_mind_swap.md. Look 2 (TL.LOOK = 2, TL.ACT, SHOT2 cameras; vmkit.js how-to). Set: the lab (labkit.js).
// Camera and light as channel/CAMERA_LIGHTING.md (the VL18 lab engine): a pinhole camera with parallax over four depth planes (the lab
// wall, the hanging lamp/cables/coil, the cast at the bench, blurred flasks in front), drawings on 2s under a camera that moves every
// frame, a cool top rim and a warm key on the cast, bloom on the emitters (the bulbs, the helmets' minds, the bolts), a vignette and
// a fixed-seed grain. Deterministic: render(t) draws frame t; window.EV lists the sound cues.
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
const shotT = n => TL.SHOTS.find(s => s[0] === n);
const hash = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
function w2(k, word) { const v = TL.W[k + ':' + word]; if (v == null) throw new Error('no word cue ' + k + ':' + word); return v; }
const lr = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) });

// the helmets sit above the rigs' usual boxes: let the Look 2 layer reach them
K2CAST.drawVera2.box[1] = -500; K2CAST.drawCleo2.box[1] = -420;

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

// ---------------------------------------------------------------- cameras: [x, y, zoom at start, zoom at end]
const CAM = {
  OPEN: [545, 1030, 1.3, 1.4],                                                     // frame 1: the helmet drops on Vera; Cleo helmeted; the board; VOLT LABS
  VERA_CU: SHOT2.cu('VERA', { fill: .36, eyeAt: 880 }),                             // "Let's trade brains!" (helmet and bulb in frame)
  CLEO_CU: SHOT2.cu('CLEO', { fill: .38, eyeAt: 860 }),                             // "Hard pass."
  VERA_MED: SHOT2.med('VERA', { dx: 70, eyeAt: 700 }),                              // "Okay. Just don't press the big red button."
  BUTTON: SHOT2.insert(CX, LCT - 52 * K9, 250, { fill: .72, push: .08 }),           // INSERT: the thumb on the red button
  BLAST: [545, 1000, 1.28, 1.34],                                                   // the jolt, the minds cross
  CLEO_CU2: SHOT2.cu('CLEO', { fill: .4, eyeAt: 820, push: 0 }),                    // "Why do I sound so bored?" (held)
  VERA_PUSH: SHOT2.push(SHOT2.cu('VERA', { fill: .34, eyeAt: 900 }), .14),          // "That's my voice. You're welcome." push-in
  CLEO_MED: SHOT2.med('CLEO', { dx: -70, eyeAt: 660 }),                             // "This is me screaming." (the arm flails)
  WIND: [560, 1000, 1.5, 1.56],                                                     // "I'm whispering." the shout blows the room about
  CLEO_MED2: SHOT2.med('CLEO', { dx: -60, eyeAt: 700, fill: .27 }),                 // "Mwah. Ha. Ha." (the fist)
  VERA_OTS: SHOT2.fx('VERA_OTS', SHOT2.ots('CLEO', 'VERA', { fill: .34, eyeAt: 720, shoulderX: 420, shoulderY: 1480, shoulderS: 300 })),
  CLEO_PUSH: SHOT2.push(SHOT2.med('CLEO', { dx: -30, eyeAt: 660 }), .18),           // "Swap us back. Now." press
  BACK: [545, 1000, 1.28, 1.33],                                                    // the second bolt, the jolt, minds home
  VERA_CU2: SHOT2.cu('VERA', { fill: .38, eyeAt: 860, push: .02 }),                 // "Yes! My body! My voice!"
  VERA_MED2: SHOT2.med('VERA', { dx: 90, eyeAt: 720 }),                             // "My hair is purple! Swap it back!"
  END: [560, 990, 1.42, 1.3],                                                       // "Hard pass." pull back for the card
};
const shotOf = t => { for (const s of TL.SHOTS) if (t >= s[1] && t < s[2]) return s; return TL.SHOTS[TL.SHOTS.length - 1]; };
function shake(t) {
  let a = 0;
  for (const [t0, m, d] of [[.24, 5, .3], [TL.PRESS1 + .35, 3, .25], [TL.BLAST1, 10, .45], [TL.BLAST2, 10, .45], [TL.PRESS2 + .2, 3, .25]]) if (t >= t0 && t < t0 + d) a = Math.max(a, m * (1 - (t - t0) / d));
  if (t >= TL.WIND0 && t < TL.WIND1) a = Math.max(a, 6 * (1 - .5 * (t - TL.WIND0) / (TL.WIND1 - TL.WIND0)));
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
function puff(g, x, y, r, a, col = '#d9dce6') {               // one soft smoke puff
  if (a <= 0 || r <= 0) return;
  g.save(); g.globalAlpha = a; blobs(g, [[x - r * .45, y + r * .1, r * .62], [x + r * .4, y + r * .05, r * .66], [x, y - r * .3, r * .7]], col, '#aeb3c2', 3); g.restore();
}
const GLOWS = [];
function glow(g, x, y, r, col) { const T = g.getTransform(); GLOWS.push([T, x, y, r, col]); }
function bolt(g, x0, y0, x1, y1, seed, w, col = '#fff7b0') {   // a jagged lightning bolt from (x0, y0) to (x1, y1)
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

// ---------------------------------------------------------------- the minds: lime (Vera), lavender (Cleo); which head holds which
const MIND = { VERA: '#b6ff3b', CLEO: '#c9b8ff' };
const ARRIVE = .65;                                               // the lights cross over this long after the jolt
function swapped(t) { return (t >= TL.BLAST1 + ARRIVE && t < TL.BLAST2 + ARRIVE); }
function bulbOf(body, t) {                                        // the colour in this body's bulb, or null while the light is in flight
  if ((t >= TL.BLAST1 && t < TL.BLAST1 + ARRIVE) || (t >= TL.BLAST2 && t < TL.BLAST2 + ARRIVE)) return null;
  const other = body === 'VERA' ? 'CLEO' : 'VERA';
  return MIND[swapped(t) ? other : body];
}
const hairSwapped = t => t >= TL.BLAST2 + ARRIVE;                 // the residue: the hair colours stay swapped
const HAIR0 = { vera: ['#f6eccb', '#d8c58c', '#fffbea'], cleo: ['#cdbdf2', '#9c86d6', '#f1ebff'] };
function setHair(sw) {
  const a = sw ? HAIR0.cleo : HAIR0.vera, b = sw ? HAIR0.vera : HAIR0.cleo;
  [LAB2.vera.hair, LAB2.vera.hairS, LAB2.vera.hairL] = a; [LAB2.cleo.hair, LAB2.cleo.hairS, LAB2.cleo.hairL] = b;
}

// ---------------------------------------------------------------- the helmets: drawn in the head group (they follow the Look 2 head)
let HEADFX = null, HEADN = 0;
const _l2End = l2End;
l2End = function (g, on) { if (HEADFX && (++HEADN % 2 === 0)) HEADFX(g); return _l2End(g, on); };
function helmet(g, dy, col, t, spark) {
  g.save(); g.translate(0, dy);
  const dome = gg => { gg.moveTo(-60, -256); gg.bezierCurveTo(-60, -312, -32, -328, 0, -328); gg.bezierCurveTo(32, -328, 60, -312, 60, -256); gg.closePath(); };
  tShape(g, '#c9cfdc', dome, 3.6);
  tShade(g, dome, '#9aa2b6', gg => gg.rect(22, -340, 50, 90));
  g.fillStyle = '#5a6078';                                          // colander holes
  for (const [hx, hy] of [[-34, -284], [-12, -292], [12, -292], [34, -284], [-22, -306], [0, -312], [22, -306], [-44, -266], [44, -266]]) { g.beginPath(); g.arc(hx, hy, 3.4, 0, 6.2832); g.fill(); }
  g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.arc(-8, -296, 30, 3.5, 4.3); g.stroke();
  tShape(g, '#7a8098', gg => gg.roundRect(-64, -264, 128, 14, 6), 3);
  for (const sx of [-1, 1]) tShape(g, '#ffd23f', gg => gg.roundRect(sx * 64 - 7, -268, 14, 22, 4), 2.6);   // the clamps
  tLine(g, [0, -328, 0, -350], 3.4);
  tLine(g, [0, -336, -9, -342], 2.4); tLine(g, [0, -342, 9, -348], 2.4);
  if (col) {
    tEllipse(g, 0, -360, 11, 11, col, 3);
    g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.ellipse(-4, -364, 3.5, 2.2, -.4, 0, 6.2832); g.fill();
    glow(g, 0, -360, 24, col);
  } else tEllipse(g, 0, -360, 11, 11, '#3a3f52', 3);
  if (spark > 0) {                                                  // sparks crawl off the antenna
    for (let i = 0; i < 6; i++) {
      const q = (t * 5 + hash(i)) % 1, a = -1.6 + (hash(i + 7) - .5) * 2.6;
      g.save(); g.globalAlpha = spark * (1 - q); g.strokeStyle = '#fff6a0'; g.lineWidth = 3.2; g.lineCap = 'round';
      g.beginPath(); g.moveTo(Math.cos(a) * (14 + 10 * q), -360 + Math.sin(a) * (14 + 10 * q)); g.lineTo(Math.cos(a) * (24 + 22 * q), -360 + Math.sin(a) * (24 + 22 * q)); g.stroke(); g.restore();
    }
    glow(g, 0, -360, 40 * spark, '#fff6a0');
  }
  g.restore();
}
const DROP = t => -110 * (1 - smooth(0, .24, t));                 // frame 1: the helmet falls onto Vera's head and clamps
const sparkAt = t => Math.max(bump(.2, .26, .5, .8, t), bump(TL.BLAST1 - .05, TL.BLAST1, TL.BLAST1 + .5, TL.BLAST1 + .8, t), bump(TL.BLAST2 - .05, TL.BLAST2, TL.BLAST2 + .5, TL.BLAST2 + .8, t),
  .6 * bump(w2('L1', 'trade') - .1, w2('L1', 'trade'), endOf('L1'), endOf('L1') + .2, t));

// ---------------------------------------------------------------- Vera's body (her mind until the swap, then Cleo's: flat, arms down)
const HOP = t => 70 * Math.sin(Math.PI * clamp(t / .5)) * (t < .5 ? 1 : 0);
const vo = (expr, t, x = {}) => Object.assign({ expr, mouth: mouthFor('VERA', t), blink: blinkAt(0, t) }, x);
const LOCK = { x: 52, y: -214 };
function veraState(n, t) {
  if (t < TL.BLAST1) {
    if (n === 'OPEN') return vo(t < .5 ? 'laugh' : 'scheme', t, { cheer: true });
    if (n === 'VERA_CU' || n === 'CLEO_CU') return vo('laugh', t, { cheer: true });
    return vo('scheme', t, { turn: -.4 * bump(V.L3.t, V.L3.t + .3, endOf('L3'), endOf('L3') + .3, t), point: .7 * smooth(w2('L3', 'button') - .4, w2('L3', 'button'), t), tube: false });
  }
  if (t < TL.BLAST1 + ARRIVE) return vo('fluster', t, { armsDown: true });
  if (swapped(t)) return vo('cool', t, { armsDown: true });         // Cleo's mind: flat face, arms hanging, shouting
  if (t < TL.BLAST2 + ARRIVE) return vo('fluster', t, { armsDown: true });
  if (t < TL.REVEAL) return vo(t < V.L12.t - .1 ? 'scheme' : 'laugh', t, { cheer: t >= V.L12.t - .1 });
  if (t < V.L14.t) return vo('fluster', t, { reachR: lr({ x: 84, y: -90 }, LOCK, smooth(TL.REVEAL, TL.REVEAL + .3, t)) });
  return vo('fluster', t, { reachR: LOCK });
}
// ---------------------------------------------------------------- Cleo's body (her mind, then Vera's: tries to be thrilled, can't)
const GREST = { x: -20, y: -40 }, LIMP = { x: -84, y: -232 }, FIST = { x: -76, y: -246 }, FLAIL = [{ x: -96, y: -230 }, { x: -110, y: -160 }];
const co = (expr, t, x = {}) => Object.assign({ expr, mouth: mouthFor('CLEO', t), blink: blinkAt(1, t), look: -1 }, x);
function cleoState(n, t) {
  if (t < TL.BLAST1) {
    const pk = bump(TL.PRESS1 + .2, TL.PRESS1 + .35, TL.ZAP1, TL.ZAP1 + .3, t);
    return co('deadpan', t, pk > 0 ? { press: pk } : {});
  }
  if (t < TL.BLAST1 + ARRIVE) return co('surprised', t, { look: 0 });
  if (swapped(t)) {
    const o = co('surprised', t, { look: 0 });
    if (t < V.L5.t) { const k = smooth(w2('L4', 'yay') - .3, w2('L4', 'yay') + .1, t); if (k > 0) o.reachL = lr(GREST, LIMP, k); }
    else if (t < V.L6.t) o.look = .5;
    else if (t >= V.L7.t && t < TL.WIND0) { const k = smooth(V.L7.t, V.L7.t + .2, t), f = .5 + .5 * Math.sin((t - V.L7.t) * 14); o.reachL = lr(GREST, lr(FLAIL[0], FLAIL[1], f), k); }
    else if (t >= TL.WIND0 && t < V.L9.t) { o.look = -1.5; o.expr = 'sleepy'; }
    else if (t >= V.L9.t && t < V.L10.t) {
      o.expr = 'deadpan';
      const hs = [w2('L9', 'mwa'), w2('L9', 'ha'), w2('L9', 'ha#2')];
      let k = smooth(V.L9.t - .1, V.L9.t + .2, t) * (1 - smooth(endOf('L9') + .2, endOf('L9') + .5, t));
      const pump = Math.max(...hs.map(h => bump(h - .12, h, h + .1, h + .3, t)));
      o.reachL = lr(GREST, lr({ x: -78, y: -200 }, FIST, pump), k);
    } else if (t >= V.L11.t) {
      o.expr = 'deadpan'; o.look = -1;
      const pk = bump(TL.PRESS2 - .05, TL.PRESS2 + .1, TL.ZAP2, TL.ZAP2 + .3, t); if (pk > 0) o.press = pk;
    }
    return o;
  }
  if (t < TL.BLAST2 + ARRIVE) return co('surprised', t, { look: -.5 });
  if (t < V.L14.t - .3) return co('deadpan', t, { look: -1 });
  return co('smug', t, { press: .3 });
}

// ---------------------------------------------------------------- the minds in flight (world, the cast plane): two lights trade heads
const BULB = { VERA: [VX, LCT - 360 * K9], CLEO: [CX, LCT - 338 * K9] };
function minds(g, t) {
  for (const t0 of [TL.BLAST1, TL.BLAST2]) {
    const q = (t - t0 - .08) / (ARRIVE - .1); if (q < 0 || q > 1) continue;
    const back = t0 === TL.BLAST2;
    for (const [from, to, col] of [['VERA', 'CLEO', back ? MIND.CLEO : MIND.VERA], ['CLEO', 'VERA', back ? MIND.VERA : MIND.CLEO]]) {
      const A = BULB[from], B = BULB[to], e = ease(q), up = from === 'VERA' ? 1 : -.6;
      const x = lerp(A[0], B[0], e), y = lerp(A[1], B[1], e) - Math.sin(e * Math.PI) * 140 * up;
      for (let i = 1; i <= 5; i++) {                              // a short comet tail
        const e2 = ease(clamp(q - i * .04)), x2 = lerp(A[0], B[0], e2), y2 = lerp(A[1], B[1], e2) - Math.sin(e2 * Math.PI) * 140 * up;
        g.save(); g.globalAlpha = .5 * (1 - i / 6); g.fillStyle = col; g.beginPath(); g.arc(x2, y2, 22 - i * 2.5, 0, 6.2832); g.fill(); g.restore();
      }
      tEllipse(g, x, y, 24, 24, col, 3.4);
      g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.ellipse(x - 7, y - 8, 7, 4, -.4, 0, 6.2832); g.fill();
      glow(g, x, y, 60, col);
    }
  }
}
// the jolt: a flash ring and smoke off both helmets
function blast(g, t) {
  for (const t0 of [TL.BLAST1, TL.BLAST2]) {
    const u = t - t0; if (u < 0 || u > 1.2) continue;
    for (const who of ['VERA', 'CLEO']) {
      const [bx, by] = BULB[who];
      if (u < .25) { g.save(); g.globalAlpha = 1 - u / .25; g.strokeStyle = '#fff6a0'; g.lineWidth = 10; g.beginPath(); g.arc(bx, by + 120, 80 + 500 * u, 0, 6.2832); g.stroke(); g.restore(); glow(g, bx, by + 120, 160 * (1 - u / .25), '#fff2c0'); }
      for (let i = 0; i < 4; i++) { const q = clamp(u / 1.2); puff(g, bx - 60 + i * 40 + 20 * Math.sin(u * 3 + i), by + 40 - 120 * q - (i % 2) * 20, 18 + 36 * q, .8 * (1 - q), '#b4b4be'); }
    }
    if (t0 === TL.BLAST2 && u > ARRIVE - .1 && u < ARRIVE + .35) {   // the hair swap lands: a sparkle on each head
      const k = (u - ARRIVE + .1) / .45;
      for (const who of ['VERA', 'CLEO']) {
        const [bx, by] = BULB[who];
        for (let i = 0; i < 6; i++) { const a = i * 1.047 + k; star(g, bx + Math.cos(a) * 150 * k, by + 140 + Math.sin(a) * 100 * k, 16 * (1 - k), '#fffbea'); }
      }
    }
  }
}
function star(g, x, y, r, col) {
  if (r <= 0) return;
  g.save(); g.translate(x, y); g.fillStyle = col; g.beginPath();
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, rr = i % 2 ? r * .35 : r; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
  g.closePath(); g.fill(); g.restore(); glow(g, x, y, r * 1.6, col);
}
// the shout: wind lines from Vera's mouth, loose papers, the lamp swings (screen space, under the captions)
function wind(g, t) {
  if (t < TL.WIND0 || t > TL.WIND1) return;
  const k = bump(TL.WIND0, TL.WIND0 + .15, TL.WIND1 - .3, TL.WIND1, t);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.lineCap = 'round';
  for (let i = 0; i < 14; i++) {
    const y = 420 + hash(i) * 900, q = ((t - TL.WIND0) * 2.6 + hash(i + 9)) % 1, x = -200 + q * 1500, len = 160 + 160 * hash(i + 3);
    g.globalAlpha = .55 * k; g.strokeStyle = '#e8f4ff'; g.lineWidth = 5 + 4 * hash(i + 5);
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + len / 2, y - 18 * Math.sin(t * 9 + i), x + len, y); g.stroke();
  }
  g.globalAlpha = k;
  for (let i = 0; i < 6; i++) {                                     // papers off the bench
    const q = ((t - TL.WIND0) * 1.4 + hash(i + 20)) % 1, x = 260 + q * 1100, y = 1250 - 500 * q + 60 * Math.sin(t * 8 + i);
    g.save(); g.translate(x, y); g.rotate(t * 6 + i); tShape(g, '#fbf7ff', gg => gg.rect(-26, -18, 52, 36), 3);
    tLine(g, [-16, -6, 14, -6], 2); tLine(g, [-16, 4, 8, 4], 2); g.restore();
  }
  g.restore();
}

// ---------------------------------------------------------------- the lab wall (far plane), padded each side (VL18)
const FARPAD = 320;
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

// ---------------------------------------------------------------- the mid plane: a hanging lamp, two cables to the helmets' console, a Tesla coil
function drawMid(g, t) {
  const gust = TL.WIND0 <= t && t < TL.WIND1 + .8 ? 26 * Math.sin((t - TL.WIND0) * 7) * Math.exp(-(t - TL.WIND0) * 1.2) : 0;
  const sw = Math.sin(t * 1.1) * 3 + gust;
  rTube(g, [-40, 168, 260, 250 + sw * .3, 560, 172], 9, '#3b3f52');
  rTube(g, [520, 172, 800, 236 - sw * .3, 1120, 166], 8, '#7a3a52');
  tLine(g, [120, 140, 120 + sw * .5, 300], 3.4);
  tShape(g, '#2f6b5a', gg => { gg.moveTo(84 + sw * .5, 340); gg.lineTo(156 + sw * .5, 340); gg.lineTo(138 + sw * .5, 298); gg.lineTo(102 + sw * .5, 298); gg.closePath(); }, 3.4);
  tEllipse(g, 120 + sw * .5, 344, 18, 9, '#fff2bf', 2.4);
  glow(g, 120 + sw * .5, 344, 22, '#fff2bf');
  const cx = 1000;
  tShape(g, '#4a5266', gg => gg.roundRect(cx - 44, 1180, 88, 90, 8), 3.4);
  tShape(g, '#b86b3a', gg => gg.roundRect(cx - 22, 900, 44, 290, 8), 3.4);
  for (let y = 912; y < 1180; y += 14) tLine(g, [cx - 20, y, cx + 20, y + 4], 2);
  tShape(g, '#cfd6e4', gg => gg.ellipse(cx, 892, 46, 20, 0, 0, 6.2832), 3.4);
  tShade(g, gg => gg.ellipse(cx, 892, 46, 20, 0, 0, 6.2832), '#9aa3b8', gg => gg.rect(cx - 50, 896, 100, 30));
  glow(g, cx, 892, 26, 'rgba(223,255,176,.7)');
  if ((Math.floor(t * 6) % 3) !== 1) {
    const a0 = t * 7; g.save(); g.strokeStyle = '#dfffb0'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath();
    let x = cx + Math.cos(a0) * 40, y = 892 + Math.sin(a0) * 16; g.moveTo(x, y);
    for (let i = 0; i < 4; i++) { x += Math.cos(a0 * 3 + i * 2.1) * 14; y -= 10 + Math.sin(a0 + i) * 6; g.lineTo(x, y); }
    g.stroke(); g.restore();
  }
}

// ---------------------------------------------------------------- the bench: the helmets' console and its cables, the taped label
const CONSOLE = { x: 545, y: LCT - 30 };
function drawConsole(g, t) {
  const live = Math.max(bump(TL.PRESS1 + .3, TL.PRESS1 + .4, TL.BLAST1 + .4, TL.BLAST1 + .9, t), bump(TL.PRESS2 + .1, TL.PRESS2 + .2, TL.BLAST2 + .4, TL.BLAST2 + .9, t));
  // cables from the console up behind each body to the helmet
  rTube(g, [CONSOLE.x - 40, CONSOLE.y - 30, 430, LCT - 380, VX + 70, LCT - 520], 7, '#3a3350');
  rTube(g, [CONSOLE.x + 40, CONSOLE.y - 30, 660, LCT - 360, CX - 70, LCT - 480], 7, '#3a3350');
  tShape(g, '#4a5266', gg => gg.roundRect(CONSOLE.x - 70, CONSOLE.y - 70, 140, 74, 10), 3.4);
  tShape(g, '#1a2030', gg => gg.roundRect(CONSOLE.x - 56, CONSOLE.y - 60, 112, 34, 6), 2.6);
  const blink = (Math.floor(t * 4) % 2) || live > 0;
  for (let i = 0; i < 3; i++) {
    const col = live > 0 ? '#fff6a0' : ['#b6ff3b', '#ff5fa2', '#c9b8ff'][i];
    tEllipse(g, CONSOLE.x - 30 + i * 30, CONSOLE.y - 43, 8, 8, blink || i !== 1 ? col : '#3a3f52', 2.4);
    if (blink || i !== 1) glow(g, CONSOLE.x - 30 + i * 30, CONSOLE.y - 43, 12 + 16 * live, col);
  }
  tShape(g, '#7a8098', gg => gg.roundRect(CONSOLE.x - 26, CONSOLE.y - 16, 52, 10, 4), 2.4);
}
const LABEL = { x: 700, y: 1636, w: 250, h: 84 };                                   // taped to the bench front, under Cleo
const CAST_SIGNS = [[446, 1546, 634, 1594], [LABEL.x - LABEL.w / 2 - 10, LABEL.y - LABEL.h / 2 - 12, LABEL.x + LABEL.w / 2 + 10, LABEL.y + LABEL.h / 2 + 8]];
function drawLabel(g) {
  g.save(); g.translate(LABEL.x, LABEL.y); g.rotate(-.04);
  tShape(g, '#fbf7ff', gg => gg.rect(-LABEL.w / 2, -LABEL.h / 2, LABEL.w, LABEL.h), 3);
  for (const sx of [-1, 1]) { g.save(); g.translate(sx * (LABEL.w / 2 - 8), -LABEL.h / 2); g.rotate(sx * .6); g.fillStyle = 'rgba(240,226,170,.85)'; g.fillRect(-18, -7, 36, 14); g.restore(); }
  tText(g, 'MIND SWAP v1', 0, -10, 28, '#1a1030', '"Fredoka"', 'center', 700);
  tText(g, '(v0 swapped the toaster)', 0, 24, 16, '#4a4560', '"Fredoka"', 'center', 600);
  g.restore();
}

// ---------------------------------------------------------------- foreground (blurred, nearest plane): flasks in the lower corners (VL18)
const FG_SCREEN = [[92, 1720, 1.25, '#b6ff3b'], [236, 1830, 1.0, '#ff5fa2'], [1004, 1760, 1.3, '#7ef0ff']];
let FGW = [];
function flask(g, x, y, k, col) {
  g.save(); g.translate(x, y); g.scale(k, k);
  const p = gg => { gg.moveTo(-14, -120); gg.lineTo(14, -120); gg.lineTo(14, -70); gg.lineTo(58, 0); gg.lineTo(-58, 0); gg.lineTo(-14, -70); gg.closePath(); };
  tShape(g, 'rgba(225,255,245,.45)', p, 4);
  g.save(); g.beginPath(); p(g); g.clip(); g.fillStyle = col; g.fillRect(-70, -40, 140, 50); g.restore();
  tLine(g, [-22, -122, 22, -122], 6);
  g.restore();
}
function drawFG(g, t, P) {
  const rattle = TL.WIND0 <= t && t < TL.WIND1 ? 6 : 0;
  for (let i = 0; i < FGW.length; i++) {
    const [x, y, k, col] = FGW[i], top = P.ey + (y - 130 * k) * P.Z, sx = P.ex + x * P.Z;
    if (top < H * .7 || sx < -200 || sx > W + 200) continue;
    g.save(); g.translate(x, y); g.rotate(rattle ? .05 * Math.sin(t * 60 + i * 2) : 0); g.translate(-x, -y);
    flask(g, x + Math.sin(t * .8 + i) * 2 + rattle * Math.sin(t * 47 + i), y, k, col); g.restore();
  }
}
// transitions: a giant lightning bolt splits the screen top to bottom (the full frame height) into each jolt
const WIPES = [TL.ZAP1, TL.ZAP2];
function wipes(g, t) {
  for (const b of WIPES) {
    const k = (t - (b - .2)) / .45; if (k < 0 || k > 1) continue;
    const a = Math.sin(k * Math.PI);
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
k2Shade = function (L, rx, ry, rw, rh, u2, side) {          // + a cool top rim (about 5 px, soft) and a warm key on top (VL18)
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
const GRAIN = [0, 1, 2, 3].map(i => {
  const cvs = document.createElement('canvas'); cvs.width = cvs.height = 256; const g = cvs.getContext('2d'), im = g.createImageData(256, 256), r = mulberry32(2200 + i);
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
  shotAt(t); const cam = camAt(t), tq = ON2(t), n = cam.n; k2Tick(tq);
  GLOWS.length = 0; setHair(hairSwapped(tq));
  c.setTransform(1, 0, 0, 1, 0, 0); c.filter = 'none'; c.globalAlpha = 1; c.fillStyle = '#12302a'; c.fillRect(0, 0, W, H);
  const far = plane(cam, ZD.far), farOk = signsIn(cam.sh, ZD.far, FAR_SIGNS);
  c.save(); setPlane(c, far); c.filter = `blur(${Math.max(1.2, coc(cam, ZD.far)).toFixed(2)}px)`;
  c.drawImage(farFor(farOk), -FARPAD, 0);
  drawWindow(c, tq, 0);
  if (farOk[0]) drawRentCircles(c, 2, 0);
  c.restore();
  const mid = plane(cam, ZD.mid);
  c.save(); setPlane(c, mid); c.filter = `blur(${Math.max(.6, coc(cam, ZD.mid)).toFixed(2)}px)`; drawMid(c, tq); c.restore();
  const P = plane(cam, 0), ok = signsIn(cam.sh, 0, CAST_SIGNS); setPlane(c, P);
  if (K2.on) { K2.angle = CAM[n].angle || 0; k2HookCtx(c); }
  drawConsole(c, tq);
  const sp = sparkAt(tq);
  HEADFX = g => helmet(g, DROP(tq), bulbOf('VERA', tq), tq, sp); HEADN = 0;
  drawVera2(c, VX, LCT - HOP(tq), S, veraState(n, tq));
  HEADFX = g => helmet(g, 22, bulbOf('CLEO', tq), tq, tq > 1 ? sp : 0); HEADN = 0;
  drawCleo2(c, CX, LCT, S, cleoState(n, tq));
  HEADFX = null;
  setPlane(c, P);
  c.drawImage(LAB_STATIC.front, 0, LCT - 40);
  if (!ok[0]) { c.fillStyle = '#262b3a'; c.fillRect(446, 1546, 188, 48); }
  if (ok[1]) drawLabel(c);
  minds(c, tq); blast(c, tq);
  const fg = plane(cam, ZD.fg);
  if (fg && n !== 'BUTTON') {
    const L = k2Layer(SC, 3), lc = L.getContext('2d'); lc.setTransform(1, 0, 0, 1, 0, 0); lc.clearRect(0, 0, W, H); lc.filter = 'none'; setPlane(lc, fg); drawFG(lc, tq, fg);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.filter = `blur(${Math.max(8, coc(cam, ZD.fg)).toFixed(1)}px)`; c.drawImage(L, 0, 0); c.restore();
  }
  c.setTransform(1, 0, 0, 1, 0, 0);
  wind(c, tq);
  emitters(); bloom(c);
  wipes(c, t);
  grain(c, t);
  setHair(false);
}
// a dark plate behind each caption, the same for all of them (item 17b: Cleo's box as dark as Vera's)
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
  setHair(hairSwapped(ON2(t)));                                // the over-the-shoulder head takes the hair it has now
  if (K2.on) k2Post(c, t);
  setHair(false);
  OUT.drawImage(SC, 0, 0); plates(OUT, t); subtitle(OUT, t);
  endCard(OUT, t, 'vl');
}
window.render = render;

// ---------------------------------------------------------------- sound cues (what we see, where we see it)
const panX = x => Math.max(-1, Math.min(1, (x - 540) / 540));
window.EV = [
  { type: 'whoosh', t: 0, gdb: -6, pan: panX(VX) },                                                // the helmet drops
  { type: 'clank', t: .22, pan: panX(VX) },                                                        // and clamps on
  { type: 'fizz', t: .24, dur: .5, gdb: -4, pan: panX(VX) },
  { type: 'flop', t: .48, gdb: -6, pan: panX(VX) },                                                // she lands
  { type: 'cloth', t: .05, gdb: -6, pan: panX(VX) },
  { type: 'fizz', t: w2('L1', 'trade') - .05, dur: endOf('L1') - w2('L1', 'trade') + .2, gdb: -8, pan: panX(VX) },
  { type: 'cloth', t: V.L3.t, gdb: -8, pan: panX(VX) },
  { type: 'servo', t: TL.PRESS1 + .05, gdb: -8, pan: .2 },                                         // the thumb moves in
  { type: 'blip', t: TL.PRESS1 + .33, pan: .2 },                                                   // the button
  { type: 'zap', t: TL.ZAP1 - .05, gdb: 2, pan: 0 },                                               // the bolt
  { type: 'puff', t: TL.BLAST1 + .02, pan: 0 },
  { type: 'teleport', t: TL.BLAST1 + .08, gdb: -3, pan: 0 },                                       // the minds cross
  { type: 'sparkle', t: TL.BLAST1 + ARRIVE - .05, gdb: -6, pan: 0 },
  { type: 'cloth', t: w2('L4', 'yay') - .3, gdb: -8, pan: panX(CX) },
  { type: 'whoosh', t: TL.WIND0 - .05, gdb: 2, pan: .3 },                                          // the shout's wind
  { type: 'clank', t: TL.WIND0 + .2, gdb: -12, pan: -.7 }, { type: 'clank', t: TL.WIND0 + .55, gdb: -13, pan: .8 },   // the flasks rattle
  { type: 'cloth', t: V.L7.t + .05, gdb: -6, pan: panX(CX) },
  ...['mwa', 'ha', 'ha#2'].map((w, i) => ({ type: 'cloth', t: +(w2('L9', w) - .08).toFixed(3), gdb: -7 + i, pan: panX(CX) })),
  { type: 'blip', t: TL.PRESS2 + .1, pan: .2 },
  { type: 'zap', t: TL.ZAP2 - .05, gdb: 2, pan: 0 },
  { type: 'puff', t: TL.BLAST2 + .02, pan: 0 },
  { type: 'teleport', t: TL.BLAST2 + .08, gdb: -3, pan: 0 },
  { type: 'sparkle', t: TL.BLAST2 + ARRIVE - .05, gdb: -2, pan: 0 },                               // the hair swap lands
  { type: 'cloth', t: V.L12.t, gdb: -6, pan: panX(VX) },
  { type: 'boing', t: TL.REVEAL + .1, gdb: -4, pan: panX(VX) },                                    // she sees the purple lock
  { type: 'cloth', t: TL.REVEAL + .05, gdb: -8, pan: panX(VX) },
  { type: 'servo', t: V.L14.t - .25, gdb: -10, pan: .2 },                                          // the thumb back on the button
  { type: 'blip', t: TL.BUTTON + .05, gdb: -9, pan: .2 },
];
(async () => {
  try {
    await toonFonts('../channel/brand/fonts/');
    buildLab();
    const P0 = plane(camAt(0), ZD.fg);
    FGW = FG_SCREEN.map(([sx, sy, k, col]) => [(sx - P0.ex) / P0.Z, (sy - P0.ey) / P0.Z, k, col]);
    if (typeof lintShots === 'function') lintShots(TL.SHOTS, CAM);
    render(0);
    window.READY = true;
  } catch (e) { window.INIT_ERROR = String(e && e.stack || e); }
})();

// Void Mart, episode 16: "Security Footage" (length_test: short). The security monitor over the counter shows a third employee
// nobody hired: a figure in a light vest and a cap, face in the cap's shadow, waving at the camera from between Pip and Rae.
// "Rae! Why are there three employees on the security camera?" "There are two of us." Pip spins round: the aisle is empty, but a
// mop handle glides by behind them on its own. On the monitor the figure glides in behind Rae and pours coffee into her mug.
// "Rae... it's right behind you." "I know. It refills my coffee." MAGS: "No pay, no breaks? Employee of the month!" "Wait. No.
// That's me." Pip waves up at the camera: "Welcome to the team!" "Don't encourage it." On the monitor it waves back and STAFF ON
// SHIFT flips from 2 to 3. Script: channel/scripts/VM16_security_footage.md. Look 2 (TL.LOOK = 2, TL.ACT, SHOT2 cameras).
// The feed is the store drawn again into an offscreen canvas (Look 1 rigs, K2.busy), then made a grey-green CCTV picture.
// Deterministic: render(t) draws frame t; window.EV lists the sound cues.
'use strict';
const cv = document.getElementById('c'), OUT = cv.getContext('2d', { alpha: false });
const SC = document.createElement('canvas'); SC.width = W; SC.height = H;
const c = SC.getContext('2d', { alpha: false });
const DUR = TL.DUR; window.DUR = DUR;
const V = Object.fromEntries(TL.VO.map(v => [v.id, v]));
const endOf = k => V[k].t + V[k].dur;
const smooth = (a, b, t) => ease(clamp((t - a) / (b - a)));
const u = PIP.s / 100;
const rnd = (i, s = 0) => { const x = Math.sin(i * 12.9898 + s * 78.233) * 43758.5453; return x - Math.floor(x); };

// ---------------------------------------------------------------- the cast in the store (also drawn small on the feed)
const hop = t => { const k = (t - TL.WAVE0 - .05) / .36; return k > 0 && k < 2 ? -34 * Math.abs(Math.sin(Math.PI * k)) : 0; };   // two hops
const pipBob = t => Math.sin(t * 2.1) * 2 + (speaking('PIP', t) ? Math.sin(t * 15) * 2.5 : 0);
function pipExpr(t) {
  let e = 'gasp';
  if (t >= endOf('L1') + .3) e = 'worried';
  if (t >= TL.TURN && t < TL.BACK) e = 'gasp';
  if (t >= V.L5.t - .2) e = 'grin';
  if (t >= V.L6.t + .4) e = 'worried';
  if (t >= V.L7.t - .3) e = 'grin';
  return e;
}
function pipOpts(t) {
  const o = { expr: pipExpr(t), mouth: mouthFor('PIP', t), blink: blinkAt(3, t), look: 2.2, wave: false };
  if (t < endOf('L1') + .25) { o.wave = true; o.wavePhase = 1.2; }                                     // points up at the monitor
  if (t >= TL.TURN && t < TL.BACK) o.look = -3;                                                       // looks round at the aisle
  if (t >= TL.WAVE0 && t < TL.WAVE1) { o.wave = true; o.wavePhase = t * 13; }                          // waves up at the camera
  if (t >= TL.FLIP - .2) { o.wave = true; o.wavePhase = t * 11; }
  return o;
}
const pipY = t => CT + pipBob(t) + hop(t);
function drawPip(g, t) { drawPip2(g, PIP.x, pipY(t), PIP.s, pipOpts(t)); }
const raeY = t => CT + Math.sin(t * 1.7 + 1) * 1.5;
function raeMug(t) { const sip = (a, hold) => smooth(a, a + .35, t) * (1 - smooth(a + .35 + hold, a + .75 + hold, t)); return Math.max(sip(TL.SIP, .5), sip(TL.SIP2, .5)); }
function raeOpts(t) {
  const o = { expr: 'deadpan', look: -1.2, blink: blinkAt(1, t), mouth: mouthFor('RAE', t), mug: raeMug(t), scanner: false };
  if (t >= V.L2.t && t < endOf('L2')) o.look = 0;
  if (t >= V.L4.t && t < endOf('L4') + 1) o.expr = 'smirk';
  if (t >= V.L8.t) o.expr = 'annoyed';
  if (t >= TL.FLIP + .2) o.expr = 'sigh';
  return o;
}
function drawRae(g, t) { drawRae2(g, RAE.x, raeY(t), RAE.s, raeOpts(t)); }
// steam off the refilled mug (the mug on the counter: Rae's local (40, -42) at scale 1.9)
const MUG = { x: RAE.x + 40 * RAE.s / 100, y: CT - 42 * RAE.s / 100 };
function steam(g, t) {
  const a = smooth(TL.POUR0 + .5, TL.POUR1, t) * (1 - raeMug(t) * 3); if (a <= .02) return;
  g.save(); g.globalAlpha = clamp(a); g.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const ph = t * 2.2 + i * 2.1, x = MUG.x - 14 + i * 14, y = MUG.y - 6;
    g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 5;
    g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + Math.sin(ph) * 10, y - 22, x - Math.sin(ph) * 10, y - 44, x + Math.sin(ph + 1) * 8, y - 66 - i * 6); g.stroke();
  }
  g.restore();
}
function drawMagsHere(g, t) {
  const glow = t >= TL.GLOW && t < V.L6.t ? 70 : t >= V.L6.t && t < endOf('L6') + .3 ? 10 : 26;
  drawMags(g, MAGS.x, MAGS.y, MAGS.s, { talk: talkLevel('MAGS', t), glow });
  if (t >= TL.GLOW && t < V.L6.t) for (let i = 0; i < 5; i++) {                                     // employee of the month!
    const k = ((t - TL.GLOW) * .9 + i / 5) % 1, a = i / 5 * 6.2832 + t * .8;
    g.save(); g.globalAlpha = Math.sin(Math.PI * k);
    drawStar(g, MAGS.x + 10 + Math.cos(a) * (120 + 30 * k), MAGSY + 10 + Math.sin(a) * (70 + 20 * k), 16, ['#ffd23f', '#ffffff', '#7ef0ff'][i % 3], 3);
    g.restore();
  }
}

// ---------------------------------------------------------------- the mop handle that goes by on its own (the real store)
const MOP_X = t => lerp(1120, -160, clamp((t - TL.MOP0) / (TL.MOP1 - TL.MOP0)));
function realMop(g, t) {
  if (t < TL.MOP0 - .05 || t > TL.MOP1 + .05) return;
  const x = MOP_X(t), lean = .2 + Math.sin(t * 9) * .03, y0 = CT + 40, len = 560;
  g.save(); g.translate(x, y0); g.rotate(lean);
  tShape(g, '#d8a35c', gg => gg.roundRect(-9, -len, 18, len, 8), 4.5);                               // the wooden handle
  tShape(g, '#b98443', gg => gg.rect(3, -len + 8, 5, len - 8), 0.01);
  tShape(g, '#ff9a3c', gg => gg.roundRect(-11, -len - 18, 22, 26, 8), 4);                             // the orange grip
  g.restore();
  for (let i = 0; i < 6; i++) {                                                                       // the floor shines where it went
    const tx = TL.MOP0 + .15 + i * .2, k = (t - tx) / .7; if (k < 0 || k > 1) continue;
    g.save(); g.globalAlpha = Math.sin(Math.PI * k); drawStar(g, MOP_X(tx) + 30, CT - 40 - (i % 2) * 40 - k * 30, 14 + 8 * Math.sin(Math.PI * k), '#ffffff', 3); g.restore();
  }
}

// ---------------------------------------------------------------- the third employee (only ever on the monitor)
const NEW = { s: 205, y: CT, x: 520, rx: 890 };
function newX(t) {
  if (t < TL.EXIT0) return NEW.x;
  if (t < TL.GLIDE0) return lerp(NEW.x, 1320, smooth(TL.EXIT0, TL.EXIT1, t));                         // slips out to the right
  return lerp(-180, NEW.rx, smooth(TL.GLIDE0, TL.GLIDE1, t));                                          // glides in behind Rae
}
const NC = { body: '#2c2c34', vest: '#f2f2f2', vestS: '#c8c8c8', cap: '#1d1d24', face: '#3a3a46', hand: '#d6d6d6', handS: '#a8a8a8', mop: '#9a9a9a' };
// the waving arm (+x side): shoulder (50, -150), hand up beside the head
function newWave(t, on) {
  const w = on ? Math.sin(t * 12) * 16 : 0;
  return on ? { e: [86, -196], h: [34 + w, -268 + Math.abs(w) * .3] } : { e: [74, -96], h: [58, -40] };   // the hand straight up over the cap
}
// the pouring arm (-x side) over Rae's shoulder: k 0 = pot at the side, 1 = over the mug (local units; the figure stands at rx)
function potAt(t) {
  const k = smooth(TL.POUR0, TL.POUR0 + .35, t) * (1 - smooth(TL.POUR1 - .2, TL.POUR1 + .2, t));
  const side = { x: -74, y: -60 }, over = { x: (MUG.x + 26 - NEW.rx) / (NEW.s / 100), y: (MUG.y - 66 - NEW.y) / (NEW.s / 100) };
  return { x: lerp(side.x, over.x, k), y: lerp(side.y, over.y, k), tilt: -1.0 * smooth(TL.POUR0 + .3, TL.POUR0 + .55, t) * (1 - smooth(TL.POUR1 - .3, TL.POUR1, t)), k };
}
function pot(g, x, y, tilt) {
  g.save(); g.translate(x, y); g.rotate(tilt);
  tShape(g, '#e9e9e9', gg => { gg.moveTo(-20, -30); gg.lineTo(20, -30); gg.lineTo(26, 18); gg.quadraticCurveTo(0, 30, -26, 18); gg.closePath(); }, 4);
  tShape(g, '#3a3a3a', gg => { gg.moveTo(-24, 0); gg.lineTo(24, 0); gg.lineTo(26, 18); gg.quadraticCurveTo(0, 30, -26, 18); gg.closePath(); }, 0.01);
  tShape(g, '#1d1d24', gg => gg.roundRect(-22, -40, 44, 14, 4), 4);
  tShape(g, '#e9e9e9', gg => { gg.moveTo(-20, -26); gg.lineTo(-36, -36); gg.lineTo(-34, -24); gg.closePath(); }, 3);   // the spout (toward -x)
  g.restore();
}
// carry: 'mop' or 'pot'. Body first (behind the cast); the pouring arm and pot are drawn in front by newFront().
function newBody(g, t) {
  const x = newX(t); if (x < -260 || x > 1400) return;
  const s = NEW.s / 100, gl = t >= TL.GLIDE0 && t < TL.GLIDE1 + .15 ? Math.sin(Math.PI * smooth(TL.GLIDE0, TL.GLIDE1 + .15, t)) : 0;
  const waving = t < TL.EXIT0 - .1 || (t >= TL.WAVE0 + .2 && t < TL.WAVE1 + .3) || t >= TL.FLIP - .25;
  const carry = t < TL.GLIDE0 ? 'mop' : 'pot';
  g.save(); g.translate(x, NEW.y + Math.sin(t * 1.9) * 2); g.scale(s, s); g.rotate(-gl * .08);
  if (carry === 'mop') { g.save(); g.rotate(-.06); tShape(g, NC.mop, gg => gg.roundRect(-84, -300, 12, 340, 6), 4); g.restore(); }
  const torso = gg => { gg.moveTo(-56, 2); gg.lineTo(-60, -120); gg.bezierCurveTo(-60, -150, -40, -160, -16, -164); gg.lineTo(16, -164); gg.bezierCurveTo(40, -160, 60, -150, 60, -120); gg.lineTo(56, 2); gg.closePath(); };
  tShape(g, NC.body, torso);
  const vl = gg => { gg.moveTo(-52, 2); gg.lineTo(-55, -116); gg.bezierCurveTo(-54, -140, -40, -150, -26, -154); gg.lineTo(-10, -112); gg.lineTo(-12, 2); gg.closePath(); };
  const vr = gg => { gg.moveTo(52, 2); gg.lineTo(55, -116); gg.bezierCurveTo(54, -140, 40, -150, 26, -154); gg.lineTo(10, -112); gg.lineTo(12, 2); gg.closePath(); };
  tShape(g, NC.vest, vl); tShape(g, NC.vest, vr); tShade(g, vr, NC.vestS, gg => gg.rect(36, -170, 30, 180));
  tShape(g, '#ffffff', gg => gg.roundRect(-46, -98, 30, 14, 3), 3);                                    // a blank name tag
  tShape(g, NC.body, gg => gg.rect(-12, -190, 24, 32));                                                // neck
  const face = gg => gg.ellipse(0, -222, 40, 46, 0, 0, 6.2832);
  tShape(g, NC.face, face);
  tShape(g, NC.cap, gg => { gg.moveTo(-44, -232); gg.bezierCurveTo(-46, -290, 46, -290, 44, -232); gg.closePath(); });   // the cap
  tShape(g, NC.cap, gg => { gg.moveTo(-50, -236); gg.quadraticCurveTo(0, -226, 62, -238); gg.quadraticCurveTo(70, -224, 56, -220); gg.quadraticCurveTo(0, -212, -46, -222); gg.closePath(); });
  g.save(); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 3; g.lineCap = 'round';           // a friendly smile under the shadow
  g.beginPath(); g.moveTo(-14, -196); g.quadraticCurveTo(0, -186, 14, -196); g.stroke(); g.restore();
  // arms: the -x arm holds the mop (or the pot at its side); the +x arm waves or hangs. Every hand on its arm.
  if (carry === 'mop') { tTube(g, [-50, -150, -78, -120, -82, -96, -80, -80, -76, -70], 22, NC.body); tHand(g, -76, -66, 11, NC.hand, NC.handS); }
  else if (potAt(t).k < .02) { tTube(g, [-50, -150, -70, -116, -74, -90, -74, -76, -74, -66], 22, NC.body); tHand(g, -74, -62, 11, NC.hand, NC.handS); pot(g, -74, -22, 0); }
  const a = newWave(t, waving);
  tTube(g, [50, -150, (50 + a.e[0]) / 2 + 6, (-150 + a.e[1]) / 2, a.e[0], a.e[1], (a.e[0] + a.h[0]) / 2, (a.e[1] + a.h[1]) / 2, a.h[0], a.h[1] + 8], 22, NC.body);
  tHand(g, a.h[0], a.h[1], 12, NC.hand, NC.handS, waving);
  g.restore();
}
function newFront(g, t) {                                                                              // the pour: arm, pot, coffee
  if (t < TL.GLIDE1 || newX(t) !== NEW.rx) return;
  const p = potAt(t); if (p.k < .02) return;
  const s = NEW.s / 100;
  g.save(); g.translate(NEW.rx, NEW.y); g.scale(s, s);
  const ex = (-50 + p.x) / 2 - 8, ey = Math.min(-150, p.y) - 24;
  tTube(g, [-50, -150, (-50 + ex) / 2, -160, ex, ey, (ex + p.x) / 2, (ey + p.y) / 2, p.x, p.y - 4], 22, NC.body);
  tHand(g, p.x, p.y - 8, 11, NC.hand, NC.handS);
  pot(g, p.x, p.y + 30, p.tilt);
  g.restore();
  if (p.tilt < -.5) {                                                                                   // the coffee goes in
    const sx = NEW.rx + (p.x - 30) * s, sy = NEW.y + (p.y + 10) * s;
    g.save(); g.strokeStyle = '#4a4a4a'; g.lineWidth = 7; g.lineCap = 'round';
    g.beginPath(); g.moveTo(sx, sy); g.quadraticCurveTo(sx - 12, sy + 20, MUG.x + 4, MUG.y + 4); g.stroke(); g.restore();
  }
}

// ---------------------------------------------------------------- the security monitor (world) and its feed (FA raw, FC finished)
const MON = { x: 580, y: 330, w: 360, h: 270 };
const FW = 960, FH = 720, CROP = { x: 100, y: 640, w: 900 };                                           // the feed: world x 100-1000, y 640-1315
const FA = document.createElement('canvas'); FA.width = FW; FA.height = FH; const fa = FA.getContext('2d');
const FC = document.createElement('canvas'); FC.width = FW; FC.height = FH; const fc = FC.getContext('2d');
function osdText(g, s, x, y, size, col, align = 'left') {
  g.font = `400 ${size}px "Bungee"`; g.textAlign = align; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.lineWidth = 9; g.strokeStyle = '#000'; g.strokeText(s, x, y); g.fillStyle = col; g.fillText(s, x, y);
}
function drawFeed(t) {
  const k = FW / CROP.w;
  fa.setTransform(1, 0, 0, 1, 0, 0); fa.fillStyle = '#000'; fa.fillRect(0, 0, FW, FH);
  fa.setTransform(k, 0, 0, k, -CROP.x * k, -CROP.y * k);
  K2.busy++;                                                                                            // the small cast stays in Look 1
  try {
    fa.drawImage(STATIC.store, 0, 0);
    fa.fillStyle = 'rgba(214,214,232,.42)'; fa.fillRect(0, 0, W, CT);                                  // the camera's flat light: the back reads grey
    newBody(fa, t);
    drawRae2(fa, RAE.x, raeY(t), RAE.s, raeOpts(t));
    const po = pipOpts(t); if (t < TL.WAVE0) po.wave = false;                                            // on the feed her arm stays down (the gap stays clear)
    drawPip2(fa, PIP.x, pipY(t), PIP.s, po);
    newFront(fa, t);
    fa.drawImage(STATIC.front, 0, CT);
    drawRegister(fa, false);
  } finally { K2.busy--; }
  fc.setTransform(1, 0, 0, 1, 0, 0); fc.globalAlpha = 1; fc.globalCompositeOperation = 'source-over';
  fc.filter = 'grayscale(1) contrast(1.3) brightness(1.08)'; fc.drawImage(FA, 0, 0); fc.filter = 'none';
  fc.globalCompositeOperation = 'multiply'; fc.fillStyle = '#c8f0d6'; fc.fillRect(0, 0, FW, FH); fc.globalCompositeOperation = 'source-over';
  const fr = Math.floor(t * 30);
  for (let i = 0; i < 90; i++) { fc.fillStyle = rnd(i, fr) > .5 ? 'rgba(255,255,255,.22)' : 'rgba(0,0,0,.25)'; fc.fillRect(rnd(i, fr + 1) * FW, rnd(i, fr + 2) * FH, 3 + rnd(i, fr + 3) * 10, 2); }
  fc.fillStyle = 'rgba(0,0,0,.18)'; for (let y = 0; y < FH; y += 5) fc.fillRect(0, y, FW, 2);         // scan lines
  const by = ((t * 90) % (FH + 120)) - 60; fc.fillStyle = 'rgba(255,255,255,.05)'; fc.fillRect(0, by, FW, 30);
  osdText(fc, 'SECURITY CAMERA', 34, 50, 46, '#ffffff');
  if (Math.floor(t * 1.6) % 2 === 0) { fc.fillStyle = '#ff2a3a'; fc.beginPath(); fc.arc(FW - 172, 50, 15, 0, 6.2832); fc.fill(); }
  osdText(fc, 'REC', FW - 34, 50, 46, '#ffffff', 'right');
  // STAFF ON SHIFT: 2, flipping to 3 (the button)
  osdText(fc, 'STAFF ON SHIFT:', 34, FH - 52, 54, '#ffffff');
  fc.font = '400 54px "Bungee"'; const dx = 34 + fc.measureText('STAFF ON SHIFT: ').width + 44, dy = FH - 52;
  const f = clamp((t - TL.FLIP) / .24), sy = f < .5 ? 1 - f * 2 : f * 2 - 1, d = f < .5 ? '2' : '3';
  fc.save(); fc.translate(dx, dy); fc.scale(1 + (f >= 1 ? .12 * Math.exp(-(t - TL.FLIP - .24) * 6) : 0), Math.max(.04, sy));
  if (d === '3') { fc.fillStyle = '#ffe14a'; fc.beginPath(); fc.roundRect(-36, -40, 72, 80, 10); fc.fill(); }
  osdText(fc, d, 0, 2, 66, d === '3' ? '#1a1030' : '#ffffff', 'center');
  fc.restore();
}
function drawMonitor(g, t) {
  tShape(g, '#3a2a6a', gg => gg.rect(MON.x + MON.w / 2 - 9, 90, 18, MON.y - 90 - 18), 4);             // the pole
  tShape(g, '#2a1f48', gg => gg.roundRect(MON.x + MON.w / 2 - 50, 84, 100, 18, 6), 4);
  const hx = MON.x - 18, hy = MON.y - 18, hw = MON.w + 36, hh = MON.h + 64;
  tShape(g, '#3c3a46', gg => gg.roundRect(hx, hy, hw, hh, 18), 5);
  tShade(g, gg => gg.roundRect(hx, hy, hw, hh, 18), '#2e2c38', gg => gg.rect(hx + hw - 34, hy, 40, hh));
  tText(g, 'CCTV', hx + 56, MON.y + MON.h + 24, 16, '#b9b4cc', '"Bungee"', 'center', 400);
  tEllipse(g, hx + hw - 40, MON.y + MON.h + 23, 5, 5, '#5fe36a', 2);
  drawFeed(t);
  g.save();
  g.beginPath(); g.roundRect(MON.x, MON.y, MON.w, MON.h, 12); g.clip();
  g.drawImage(FC, MON.x, MON.y, MON.w, MON.h);
  const vg = g.createRadialGradient(MON.x + MON.w / 2, MON.y + MON.h / 2, MON.h * .35, MON.x + MON.w / 2, MON.y + MON.h / 2, MON.w * .72);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.4)'); g.fillStyle = vg; g.fillRect(MON.x, MON.y, MON.w, MON.h);
  g.fillStyle = 'rgba(255,255,255,.07)'; g.beginPath(); g.moveTo(MON.x, MON.y); g.lineTo(MON.x + MON.w * .5, MON.y); g.lineTo(MON.x, MON.y + MON.h * .55); g.closePath(); g.fill();
  g.restore();
  g.save(); g.lineWidth = 5; g.strokeStyle = TOON.ink; g.beginPath(); g.roundRect(MON.x, MON.y, MON.w, MON.h, 12); g.stroke(); g.restore();
}

// ---------------------------------------------------------------- cameras (SHOT2, Look 2)
const MCX = MON.x + MON.w / 2, MCY = MON.y + MON.h / 2;
SHOT2.extra.TV = [MCX, MCY, 100, MON.w];
const CAM = Object.assign({}, VMCAM, {
  OPEN: [MCX, MCY + 62, 2.84, 2.92],                                                               // frame 1: the monitor fills the width
  PIP_CU: SHOT2.cu('PIP', { eyeAt: 920, push: .05 }),                                            // the name badge under the subtitles
  RAE_CU: SHOT2.push(VMCAM.RAE_CU, .06),
  OTS_TV: SHOT2.fx('OTS_TV', SHOT2.ots('PIP', 'TV', { fill: .9, off: 0, eyeAt: 820 })),
  RAE_CU2: SHOT2.cu('RAE', { eyeAt: 820, dx: -25, push: .1 }),
  MAGS_CU: [660, 470, 2.1, 2.2],                                                                 // MAGS and the monitor, above the subtitles
  MAGS_PUSH: SHOT2.push(SHOT2.cu('MAGS', { eyeAt: 700 }), .16),
  PIP_CU2: SHOT2.cu('PIP', { eyeAt: 920, dx: 25, push: .06 }),
  OTS_RAE: SHOT2.fx('OTS_RAE', SHOT2.push(SHOT2.ots('PIP', 'RAE', { fill: .4, eyeAt: 560, shoulderX: 470, shoulderY: 1300, shoulderS: 300 }), .12)),
  END: [MCX, 386, 2.6, 2.64],                                                                      // the monitor again, under the card (top >= y 800)
});

// ---------------------------------------------------------------- frame
function drawScene(t) {
  const shot = shotAt(t), n = shot[0], sk = (t - shot[1]) / Math.max(.01, shot[2] - shot[1]);
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.fillStyle = '#1e1044'; c.fillRect(0, 0, W, H);
  applyCam(c, CAM[n], sk, 0);
  c.drawImage(STATIC.store, 0, 0);
  drawBoardNumber(c, t, 1, 1, null);
  drawMagsHere(c, t);
  drawMonitor(c, t);
  realMop(c, t);
  drawRae(c, t);
  drawPip(c, t);
  c.drawImage(STATIC.front, 0, CT);
  drawRegister(c, false);
  steam(c, t);
  glassStreaks(c, .9);
}
function render(t) { t = clamp(t, 0, DUR - 1e-3); drawScene(t); composeFrame(OUT, SC, t); endCard(OUT, t, 'vm'); }
window.render = render;

// ---------------------------------------------------------------- sound cues (natural sound: what we see, in the store's room)
window.EV = [
  { type: 'bed', fx: 'crt_hum', t: 0, t1: DUR - .2, g: -37 },                                     // the security monitor's hum
  { type: 'whoosh', t: TL.TURN, pan: -.3 },                                                       // Pip spins round
  { type: 'cart', t: TL.MOP0 + .05, pan: .4 },                                                    // the mop bucket's wheels, right to left
  { type: 'mop', t: TL.MOP0 + .25, pan: 0 },
  { type: 'sparkle', t: TL.SHINE, pan: -.2 },
  { type: 'pour', t: TL.POUR0 + .5, pan: .25 },                                                   // the refill (on the monitor)
  { type: 'sip', t: TL.SIP + .3, pan: .2 },
  { type: 'sparkle', t: TL.GLOW, pan: 0 },                                                        // MAGS lights up
  { type: 'hop', t: TL.WAVE0 + .05 + .36, pan: -.2 },                                             // Pip's two hops
  { type: 'hop', t: TL.WAVE0 + .05 + .72, pan: -.2, g: .8 },
  { type: 'sip', t: TL.SIP2 + .3, pan: .2, g: .8 },
  { type: 'flip', t: TL.FLIP, pan: .25 },                                                         // STAFF ON SHIFT: 3
  { type: 'sparkle', t: TL.FLIP + .22, pan: .25, g: .6 },
];

(async () => {
  try {
    await toonFonts('../channel/brand/fonts/');
    buildStore();
    if (typeof lintShots === 'function') lintShots(TL.SHOTS, CAM);
    render(0);
    window.READY = true;
  } catch (e) { window.INIT_ERROR = String(e && e.stack || e); }
})();

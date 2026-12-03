// Void Mart, episode 15: "Training Video" (length_test: current). MAGS plays the old store training video on the TV over the
// counter. The host is a beaming rookie Rae with a NEW badge: "Hi! I'm Rae! And I love this job so much!" Under the TV, present
// Rae: "Nope." Three rules (every customer is my best friend; always smile, the void can smell fear; never open the door in aisle
// seven). The aisle 7 door opens behind her, eyes in the dark, the tape tears: PLEASE STAND BY. "What happened in aisle seven?"
// "Week two." MAGS: the musical number! Present Rae presses EJECT mid-song and the tape shoots across the store (Pip ducks) into
// the shelf. "I liked her!" "Everyone did." MAGS: "Good thing I made copies!" The TV pops back on: rookie Rae, waving.
// Script: channel/scripts/VM15_training_video.md. Look 2 (TL.LOOK = 2, TL.ACT, SHOT2 cameras). The tape is drawn in code with its
// own look: a bright 90s set, then VHS (colour bleed, scan lines, a tracking band, tears, OSD).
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
const u = PIP.s / 100;
const rnd = (i, s = 0) => { const x = Math.sin(i * 12.9898 + s * 78.233) * 43758.5453; return x - Math.floor(x); };
function oText(g, s, x, y, size, fill, stroke = TOON.ink, lw = 8, font = '"Bungee"') {
  g.font = `400 ${size}px ${font}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.lineWidth = lw; g.strokeStyle = stroke; g.strokeText(s, x, y); g.fillStyle = fill; g.fillText(s, x, y);
}

// ---------------------------------------------------------------- the TV over the counter (world), and what is on it (TVA 960x720)
const TV = { x: 580, y: 330, w: 360, h: 270 };                 // the screen
const TVA = document.createElement('canvas'); TVA.width = 960; TVA.height = 720; const ta = TVA.getContext('2d');
const TVC = document.createElement('canvas'); TVC.width = 960; TVC.height = 720; const tc = TVC.getContext('2d');
const TW = 960, TH = 720;
// which part of the tape is on: the intro, the three rules, the tear, PLEASE STAND BY, the musical, ejected (blue), back on
function seg(t) {
  if (t < TL.SLIDE) return 'INTRO';
  if (t < V.L5.t - .1) return 'RULE1';
  if (t < V.L6.t - .1) return 'RULE2';
  if (t < TL.GLITCH) return 'RULE3';
  if (t < TL.STANDBY) return 'GLITCH';
  if (t < TL.MUSICAL) return 'STANDBY';
  if (t < TL.EJECT) return 'MUSICAL';
  if (t < TL.POPON) return 'BLUE';
  return 'INTRO2';
}
// the training set: a bright backdrop and a long counter across the bottom that hides her below the waist
const DESK = 650;
function setBack(g, c0, c1) {
  const gr = g.createLinearGradient(0, 0, 0, TH); gr.addColorStop(0, c0); gr.addColorStop(1, c1); g.fillStyle = gr; g.fillRect(0, 0, TW, TH);
}
function sunburst(g, x, y, col, t) {
  g.save(); g.translate(x, y); g.rotate(t * .25); g.fillStyle = col;
  for (let i = 0; i < 14; i++) { g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 900, i * Math.PI / 7, i * Math.PI / 7 + Math.PI / 14); g.closePath(); g.fill(); }
  g.restore();
}
function setDesk(g, label) {
  tShape(g, '#ff9a3c', gg => gg.rect(-10, DESK - 6, TW + 20, 22), 5);
  tShape(g, '#f2f0ff', gg => gg.rect(-10, DESK + 16, TW + 20, TH), 5);
  for (let x = 40; x < TW; x += 120) tShape(g, ['#ff5fa2', '#3ad1c4', '#ffd23f'][(x / 120 | 0) % 3], gg => gg.roundRect(x, DESK + 32, 70, 22, 8), 3);
  if (label) oText(g, label, TW / 2, DESK + 44, 26, '#ffffff', TOON.ink, 6);
}
function ticket(g, txt, x, y, s = 1, col = '#ffd23f') {
  g.save(); g.translate(x, y); g.rotate(-.06); g.scale(s, s);
  tShape(g, col, gg => gg.roundRect(-150, -52, 300, 104, 18), 6);
  oText(g, txt, 0, 4, 64, '#ffffff', TOON.ink, 10);
  g.restore();
}
// rookie Rae: the same rig, a NEW badge, wide shining eyes and a big smile (expr 'beam'); the right arm waves (two-bone reachR)
const ROOKIE = { x: 690, y: DESK, s: 185 };
const REST_R = { x: 22, y: -19 };
const waveAt = t => ({ x: 98 + Math.sin(t * 11) * 14, y: -226 + Math.cos(t * 11) * 4 });
function rookie(g, t, x, y, s, o = {}) {
  drawRae2(g, x, y, s, Object.assign({ who: 'TVRAE', tag: 'NEW', expr: 'beam', mouth: mouthFor('TVRAE', t), blink: blinkAt(7, t), scanner: false, look: 0 }, o));
}
function armTo(t, segs) {                                         // the waving hand: piecewise [t0, t1, from, to] (eased)
  let p = REST_R;
  for (const [a, b, f, q] of segs) if (t >= a) p = lp(typeof f === 'function' ? f(t) : f, typeof q === 'function' ? q(t) : q, smooth(a, b, t));
  return p;
}
function drawIntro(g, t, t0) {                                   // t0: when this run of the intro started
  setBack(g, '#38d6ff', '#ff86c8');
  sunburst(g, ROOKIE.x, 300, 'rgba(255,255,255,.18)', t);
  tShape(g, '#ffd23f', gg => gg.rect(-10, 16, TW + 20, 96), 6);                                 // 3 RULES FOR NEW STAFF
  oText(g, '3 RULES FOR NEW STAFF', TW / 2, 66, 58, '#ffffff', TOON.ink, 10);
  oText(g, 'VOID MART', 262, 214, 64, '#ff4fa3', '#ffffff', 14);
  oText(g, 'VOID MART', 262, 214, 64, '#ff4fa3', TOON.ink, 6);
  oText(g, 'TRAINING', 250, 318, 70, '#ffffff', TOON.ink, 10);
  oText(g, 'VIDEO', 250, 404, 70, '#ffffff', TOON.ink, 10);
  for (let i = 0; i < 4; i++) drawStar(g, 90 + i * 110, 480 + Math.sin(t * 4 + i) * 8, 16, ['#ffd23f', '#ffffff', '#7ef0ff', '#ffd23f'][i], 3);
  const lt = t - t0, hi = t0 === 0 ? endOf('L1') : t0 + 99;
  const r = armTo(t, [[t0 - 1, t0, waveAt, waveAt], [hi - .1, hi + .3, waveAt, REST_R]]);
  rookie(g, t, ROOKIE.x, ROOKIE.y, ROOKIE.s, { reachR: r, look: -1 + Math.sin(lt * 2) * .5 });
  setDesk(g, 'WELCOME!');
}
// rule 1: a customer from far away; she slides in on her socks to say hello
const ALIEN = { x: 230, y: DESK };
function drawAlien(g, t, heart) {
  g.save(); g.translate(ALIEN.x, ALIEN.y);
  const bob = Math.sin(t * 3) * 6;
  tShape(g, '#7be07a', gg => gg.ellipse(0, -110 + bob, 105, 150, 0, 0, 6.2832), 5);
  tShape(g, '#5bc35e', gg => gg.ellipse(30, -90 + bob, 60, 110, -.2, 0, 6.2832), 0.01);
  for (const [dx, h, ph] of [[-46, 120, 0], [0, 150, 1.3], [46, 120, 2.4]]) {                  // three eyes on stalks
    const ex = dx + Math.sin(t * 2.6 + ph) * 10, ey = -230 - h * .6 + bob;
    tCurve(g, dx * .6, -230 + bob, dx * .8 + Math.sin(t * 2 + ph) * 8, -230 - h * .3 + bob, ex, ey, 7, '#5bc35e');
    tEllipse(g, ex, ey, 22, 22, '#ffffff', 4); tEllipse(g, ex + 3, ey + 2, 9, 9, TOON.ink, 0.01);
  }
  tCurve(g, -40, -120 + bob, 0, -86 + bob, 40, -120 + bob, 5);                                    // a big smile
  const wv = Math.sin(t * 7) * 30;                                                                // one tentacle waves
  tCurve(g, 80, -130 + bob, 150, -190 + wv, 170, -280 + wv, 14, TOON.ink); tCurve(g, 80, -130 + bob, 150, -190 + wv, 170, -280 + wv, 8, '#7be07a');
  g.restore();
  if (heart > 0) for (let i = 0; i < 3; i++) {
    const k = clamp(heart - i * .15), x = ALIEN.x - 60 + i * 60, y = DESK - 420 - k * 60;
    if (k <= 0 || k >= 1) continue;
    g.save(); g.globalAlpha = 1 - k * k; g.translate(x, y); g.scale(1.6, 1.6);
    tShape(g, '#ff4f7a', gg => { gg.moveTo(0, 10); gg.bezierCurveTo(-22, -6, -12, -22, 0, -10); gg.bezierCurveTo(12, -22, 22, -6, 0, 10); gg.closePath(); }, 3);
    g.restore();
  }
}
function drawRule1(g, t) {
  setBack(g, '#9ff0d9', '#ffd8f0');
  sunburst(g, 480, 360, 'rgba(255,255,255,.22)', t);
  drawAlien(g, t, t >= TL.SLIDE1 ? (t - TL.FRIEND) / 1.1 : 0);
  const k = smooth(TL.SLIDE, TL.SLIDE1, t), x = lerp(1180, 640, k), fr = TL.FRIEND;
  if (k > 0 && k < 1) for (let i = 0; i < 5; i++) tLine(g, [x + 130 + i * 8, 260 + i * 70, x + 300 + i * 30, 260 + i * 70], 6);   // speed lines
  const r = armTo(t, [[fr - .25, fr + .05, REST_R, waveAt], [fr + 1.3, fr + 1.6, waveAt, REST_R]]);
  rookie(g, t, x, DESK, ROOKIE.s, { reachR: r, look: -4 });
  setDesk(g, 'CUSTOMERS');
  ticket(g, 'RULE 1', 790, 110, 1, '#ffd23f');
}
function drawRule2(g, t) {
  setBack(g, '#ffe066', '#ff8fb8');
  sunburst(g, 480, 260, 'rgba(255,255,255,.3)', t * 1.5);
  const big = smooth(V.L5.t - .1, V.L5.t + .2, t);
  rookie(g, t, 480, 990, 330, { reachR: REST_R, look: 0 });
  const sk = clamp((t - TL.SMILE) / 1.8);                                                         // sparkles on "smile"
  if (t >= TL.SMILE) for (let i = 0; i < 6; i++) {
    const a = i / 6 * 6.2832 + t, rr = 260 + Math.sin(t * 5 + i) * 20;
    drawStar(g, 480 + Math.cos(a) * rr, 250 + Math.sin(a) * rr * .7, 26 * (1 - sk * .3), ['#ffffff', '#fff27a', '#7ef0ff'][i % 3], 4);
  }
  tShape(g, '#ff4fa3', gg => gg.rect(-10, 600, TW + 20, 96), 6);
  oText(g, 'ALWAYS SMILE!', TW / 2, 650, 62, '#ffffff', TOON.ink, 10);
  ticket(g, 'RULE 2', 170, 100, .85 + .15 * big, '#7ef0ff');
}
// rule 3: the aisle 7 door behind her opens a crack; eyes in the dark; her smile holds (sweat)
function drawRule3(g, t) {
  setBack(g, '#b9a6ff', '#ffc2e0');
  tShape(g, '#8a74e0', gg => gg.rect(-10, 160, TW + 20, 14), 0.01);
  tShape(g, '#ffe066', gg => gg.roundRect(110, 132, 220, 64, 10), 5); oText(g, 'AISLE 7', 220, 166, 40, TOON.ink, '#ffffff', 0.01);
  const dx = 120, dy = 210, dw = 200, dh = DESK - dy;
  tShape(g, '#120822', gg => gg.rect(dx, dy, dw, dh), 6);                                         // the dark behind the door
  const op = smooth(TL.DOOR, TL.DOOR + .9, t);
  if (t >= TL.EYES) for (const [ex, ey, ph] of [[60, 140, 0], [130, 230, 1.7], [70, 320, 3.1]]) {   // eyes in the dark
    const bl = (Math.sin(t * 3 + ph) > .93) ? .15 : 1, a = smooth(TL.EYES + ph * .1, TL.EYES + ph * .1 + .3, t);
    g.save(); g.globalAlpha = a;
    for (const sx of [-1, 1]) { g.fillStyle = '#fff27a'; g.beginPath(); g.ellipse(dx + ex + sx * 16, dy + ey, 10, 12 * bl, 0, 0, 6.2832); g.fill(); g.fillStyle = '#120822'; g.fillRect(dx + ex + sx * 16 - 2, dy + ey - 8 * bl, 4, 16 * bl); }
    g.restore();
  }
  const pw = dw * (1 - .72 * op);                                                                 // the door swings in
  tShape(g, '#e8e4ff', gg => gg.rect(dx, dy, pw, dh), 6);
  tEllipse(g, dx + pw - 22, dy + dh / 2, 9, 9, '#ffd23f', 3);
  oText(g, 'STAFF', dx + pw / 2, dy + 60, 30 * (pw / dw) + 1, TOON.ink, '#ffffff', 0.01);
  const lk = t >= TL.DOOR + .1 ? -5 : 0;
  rookie(g, t, 640, DESK, ROOKIE.s, { reachR: REST_R, look: lk });
  if (t >= TL.EYES) for (let i = 0; i < 2; i++) {                                                // nervous sweat
    const k = ((t - TL.EYES) * 1.4 + i * .5) % 1, x = 640 + (i ? 58 : -60) * 1.7, y = DESK - 420 + k * 60;
    g.save(); g.globalAlpha = 1 - k; g.translate(x, y); g.scale(1.8, 1.8);
    tShape(g, '#9fe6ff', gg => { gg.moveTo(0, -12); gg.quadraticCurveTo(8, 2, 0, 6); gg.quadraticCurveTo(-8, 2, 0, -12); gg.closePath(); }, 2.4);
    g.restore();
  }
  setDesk(g, 'SAFETY');
  ticket(g, 'RULE 3', 790, 96, 1, '#ff9a3c');
}
function drawStandby(g, t) {
  const bars = ['#c0c0c0', '#c0c000', '#00c0c0', '#00c000', '#c000c0', '#c00000', '#0000c0'];
  bars.forEach((col, i) => { g.fillStyle = col; g.fillRect(i * TW / 7, 0, TW / 7 + 1, TH * .7); });
  ['#0000c0', '#131313', '#c000c0', '#131313', '#00c0c0', '#131313', '#c0c0c0'].forEach((col, i) => { g.fillStyle = col; g.fillRect(i * TW / 7, TH * .7, TW / 7 + 1, TH * .08); });
  g.fillStyle = '#101010'; g.fillRect(0, TH * .78, TW, TH);
  tShape(g, '#ffffff', gg => gg.roundRect(140, 250, 680, 200, 16), 8);
  oText(g, 'PLEASE', TW / 2, 308, 64, TOON.ink, '#ffffff', 0.01);
  oText(g, 'STAND BY', TW / 2, 392, 64, TOON.ink, '#ffffff', 0.01);
}
// the musical number: rainbow, notes, a mic
function note(g, x, y, s, col) {
  g.save(); g.translate(x, y); g.scale(s, s);
  tEllipse(g, 0, 0, 16, 12, col, 4, -.4); tLine(g, [14, -4, 14, -60], 5); tCurve(g, 14, -60, 30, -52, 34, -36, 5);
  g.restore();
}
function drawMusical(g, t) {
  setBack(g, '#2a1858', '#ff4fa3');
  const cols = ['#ff4f5e', '#ff9a3c', '#ffd23f', '#5fe36a', '#38c6ff', '#9a6bff'];
  g.save(); g.translate(480, DESK + 80);
  cols.forEach((col, i) => { g.strokeStyle = col; g.lineWidth = 46; g.beginPath(); g.arc(0, 0, 560 - i * 46, Math.PI, 0); g.stroke(); });
  g.restore();
  for (let i = 0; i < 5; i++) { const k = (t * .5 + i / 5) % 1; note(g, 80 + i * 200 + Math.sin(t * 2 + i) * 20, 600 - k * 520, 1.4, ['#ffffff', '#fff27a', '#7ef0ff'][i % 3]); }
  oText(g, 'THE VOID MART SONG!', TW / 2, 62, 54, '#fff27a', TOON.ink, 10);
  // the mic: in her right hand, beside her mouth (drawn before her so her hand holds it)
  const x = 480, s = ROOKIE.s / 100, MIC = { x: 46, y: -156 };
  tLine(g, [x + MIC.x * s, DESK + MIC.y * s, x + (MIC.x - 6) * s, DESK + (MIC.y - 26) * s], 9);
  g.save(); g.strokeStyle = '#3a3a4a'; g.lineWidth = 6 * s; g.lineCap = 'round'; g.beginPath(); g.moveTo(x + MIC.x * s, DESK + MIC.y * s); g.lineTo(x + (MIC.x - 6) * s, DESK + (MIC.y - 26) * s); g.stroke(); g.restore();
  tEllipse(g, x + (MIC.x - 7) * s, DESK + (MIC.y - 32) * s, 10 * s, 10 * s, '#c9c9d9', 3);
  rookie(g, t, x, DESK, ROOKIE.s, { reachR: MIC, look: -1.5 });
  setDesk(g, null);
}
function drawBlue(g, t) { g.fillStyle = '#1e3fd8'; g.fillRect(0, 0, TW, TH); }
function osd(g, txt, play) {
  g.save(); g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowOffsetX = 4; g.shadowOffsetY = 4;
  g.font = '400 52px "Bungee"'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = '#ffffff'; g.fillText(txt, 60, 680 - 40);
  if (play) { const x = 60 + g.measureText(txt).width + 26; g.beginPath(); g.moveTo(x, 616); g.lineTo(x + 40, 640); g.lineTo(x, 664); g.closePath(); g.fill(); }
  g.restore();
}
// the picture, then the tape: colour bleed, scan lines, a tracking band; tears and a roll in the glitch; the CRT pop-on
function drawTape(t) {
  const s = seg(t);
  ta.setTransform(1, 0, 0, 1, 0, 0);
  if (s === 'INTRO') drawIntro(ta, t, 0);
  else if (s === 'RULE1') drawRule1(ta, t);
  else if (s === 'RULE2') drawRule2(ta, t);
  else if (s === 'RULE3' || s === 'GLITCH') drawRule3(ta, Math.min(t, TL.GLITCH));
  else if (s === 'STANDBY') drawStandby(ta, t);
  else if (s === 'MUSICAL') drawMusical(ta, t);
  else if (s === 'BLUE') drawBlue(ta, t);
  else drawIntro(ta, t, TL.POPON);
  if (s === 'MUSICAL' && t < TL.MUSICAL + 1.2) osd(ta, 'PLAY', true);
  if (s === 'BLUE') osd(ta, t < TL.EJECT + 1.6 ? 'EJECT' : 'VIDEO 1', false);
  tc.setTransform(1, 0, 0, 1, 0, 0); tc.globalAlpha = 1; tc.globalCompositeOperation = 'source-over';
  tc.fillStyle = '#000'; tc.fillRect(0, 0, TW, TH);
  const fr = Math.floor(t * 30);
  if (s === 'GLITCH') {                                                                           // the tape tears and rolls
    const k = (t - TL.GLITCH) / (TL.STANDBY - TL.GLITCH), roll = k > .4 ? ((k - .4) / .6) * TH * 1.3 : 0;
    for (let y = 0; y < TH; y += 12) {
      const off = (rnd(y + fr * 7, 3) - .5) * 160 * (0.4 + k) + (rnd(fr, y >> 6) > .7 ? 90 : 0);
      const sy = ((y + roll) % TH + TH) % TH;
      tc.drawImage(TVA, 0, sy, TW, 12, off, y, TW, 12);
    }
    for (let i = 0; i < 260; i++) { tc.fillStyle = rnd(i, fr) > .5 ? 'rgba(255,255,255,.8)' : 'rgba(0,0,0,.8)'; tc.fillRect(rnd(i, fr + 1) * TW, rnd(i, fr + 2) * TH, 6 + rnd(i, fr + 3) * 40, 3); }
  } else {
    tc.filter = 'saturate(1.3) contrast(1.05)'; tc.drawImage(TVA, 0, 0); tc.filter = 'none';
    tc.globalAlpha = .2; tc.globalCompositeOperation = 'lighter'; tc.drawImage(TVA, 6, 0); tc.globalAlpha = 1; tc.globalCompositeOperation = 'source-over';
  }
  if (s === 'INTRO2') {                                                                           // the CRT comes on: a line opens out
    const k = smooth(TL.POPON, TL.POPON + .28, t);
    if (k < 1) {
      const hh = Math.max(4, TH * k);
      tc.save(); tc.globalCompositeOperation = 'destination-in'; tc.fillStyle = '#fff'; tc.fillRect(0, TH / 2 - hh / 2, TW, hh); tc.restore();
      tc.globalCompositeOperation = 'destination-over'; tc.fillStyle = '#000'; tc.fillRect(0, 0, TW, TH); tc.globalCompositeOperation = 'source-over';
      tc.fillStyle = `rgba(255,255,255,${.85 * (1 - k)})`; tc.fillRect(0, TH / 2 - hh / 2, TW, hh);
    }
  }
  if (s !== 'BLUE') {                                                                             // the tracking band rolls down
    const by = ((t * 140) % (TH + 160)) - 80;
    for (let i = 0; i < 40; i++) { tc.fillStyle = 'rgba(255,255,255,.35)'; tc.fillRect(rnd(i, fr) * TW, by + rnd(i, fr + 9) * 22, 10 + rnd(i, fr + 4) * 50, 2); }
    tc.fillStyle = 'rgba(255,255,255,.06)'; tc.fillRect(0, by, TW, 24);
  }
  tc.fillStyle = 'rgba(0,0,0,.16)'; for (let y = 0; y < TH; y += 4) tc.fillRect(0, y, TW, 2);   // scan lines
}
// the TV hangs from the ceiling over Rae's end of the counter
function drawTV(g, t) {
  tShape(g, '#3a2a6a', gg => gg.rect(TV.x + TV.w / 2 - 9, 90, 18, TV.y - 90 - 18), 4);          // the pole
  tShape(g, '#2a1f48', gg => gg.roundRect(TV.x + TV.w / 2 - 50, 84, 100, 18, 6), 4);
  const hx = TV.x - 18, hy = TV.y - 18, hw = TV.w + 36, hh = TV.h + 70;
  tShape(g, '#4b4466', gg => gg.roundRect(hx, hy, hw, hh, 22), 5);
  tShade(g, gg => gg.roundRect(hx, hy, hw, hh, 22), '#3a3452', gg => gg.rect(hx + hw - 34, hy, 40, hh));
  tShape(g, '#2e2944', gg => gg.roundRect(hx + 14, TV.y + TV.h + 10, hw - 28, 30, 8), 3);
  tText(g, 'VOID-VISION', hx + 90, TV.y + TV.h + 26, 15, '#c9c0ff', '"Bungee"', 'center', 400);
  tEllipse(g, hx + hw - 70, TV.y + TV.h + 25, 9, 9, '#8a82a8', 3); tEllipse(g, hx + hw - 42, TV.y + TV.h + 25, 9, 9, '#8a82a8', 3);
  tEllipse(g, hx + hw - 100, TV.y + TV.h + 25, 4.5, 4.5, '#ff4f5e', 2);                               // power light
  drawTape(t);
  g.save();
  g.beginPath(); g.roundRect(TV.x, TV.y, TV.w, TV.h, 16); g.clip();
  g.drawImage(TVC, TV.x, TV.y, TV.w, TV.h);
  const vg = g.createRadialGradient(TV.x + TV.w / 2, TV.y + TV.h / 2, TV.h * .35, TV.x + TV.w / 2, TV.y + TV.h / 2, TV.w * .72);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.42)'); g.fillStyle = vg; g.fillRect(TV.x, TV.y, TV.w, TV.h);
  g.fillStyle = 'rgba(255,255,255,.09)'; g.beginPath(); g.moveTo(TV.x, TV.y); g.lineTo(TV.x + TV.w * .55, TV.y); g.lineTo(TV.x, TV.y + TV.h * .6); g.closePath(); g.fill();
  g.restore();
  g.save(); g.lineWidth = 5; g.strokeStyle = TOON.ink; g.beginPath(); g.roundRect(TV.x, TV.y, TV.w, TV.h, 16); g.stroke(); g.restore();
}

// ---------------------------------------------------------------- the VCR on the counter, the EJECT button, the flying tape
const VCR = { x: 440, w: 160, h: 46 };
const BTN = { x: 578, y: CT - 30 };
function drawVCR(g, t) {
  const y = CT - VCR.h, pr = t >= TL.EJECT - .03 && t < TL.EJECT + .25 ? 3 : 0;
  tShape(g, '#2c2840', gg => gg.roundRect(VCR.x, y, VCR.w, VCR.h, 6), 4);
  tShape(g, '#16131f', gg => gg.roundRect(VCR.x + 14, y + 14, 92, 12, 3), 2.4);                // the slot
  const pl = t < TL.EJECT ? '#5fe36a' : '#ff4f5e';
  tEllipse(g, VCR.x + 120, y + 14, 4, 4, pl, 1.6);
  tShape(g, '#ff9a3c', gg => gg.roundRect(BTN.x - 14, BTN.y - 8 + pr, 28, 16, 4), 2.6);
  tShape(g, TOON.ink, gg => { gg.moveTo(BTN.x - 6, BTN.y + 1 + pr); gg.lineTo(BTN.x + 6, BTN.y + 1 + pr); gg.lineTo(BTN.x, BTN.y - 5 + pr); gg.closePath(); }, 0.01);
  tText(g, 'VCR', VCR.x + 40, y + 36, 11, '#c9c0ff', '"Bungee"', 'center', 400);
}
function cassette(g, x, y, rot, s = 1) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  tShape(g, '#1c1a24', gg => gg.roundRect(-56, -34, 112, 68, 6), 4);
  tShape(g, '#fbf7ff', gg => gg.roundRect(-46, -28, 92, 24, 3), 2.4);
  tText(g, 'TRAINING', 0, -15.5, 13, '#e23b4a', '"Bungee"', 'center', 400);
  tShape(g, '#3a3650', gg => gg.roundRect(-34, 2, 68, 22, 8), 2.4);
  tEllipse(g, -18, 13, 7, 7, '#fbf7ff', 2); tEllipse(g, 18, 13, 7, 7, '#fbf7ff', 2);
  g.restore();
}
const TAPE0 = { x: VCR.x + 60, y: CT - 26 }, TAPE1 = { x: 150, y: 870 };
function tapePose(t) {
  if (t < TL.FLY || t > TL.HIT + .7) return null;
  if (t < TL.HIT) {
    const k = (t - TL.FLY) / (TL.HIT - TL.FLY), p = lp(TAPE0, TAPE1, k);
    return { x: p.x, y: p.y - Math.sin(Math.PI * k) * 230, rot: -k * Math.PI * 3, s: .7 + .5 * Math.sin(Math.PI * k * .5), front: true };
  }
  const k = (t - TL.HIT) / .7;                                                                    // bounces off the shelf, drops behind the counter
  return { x: TAPE1.x + 40 * k, y: TAPE1.y - 60 * Math.sin(Math.PI * Math.min(1, k * 2.2)) + 620 * k * k, rot: Math.PI * 3 + k * 2, s: 1.1, front: false };
}
function impact(g, t) {
  const k = (t - TL.HIT) / .3; if (k < 0 || k > 1) return;
  g.save(); g.globalAlpha = 1 - k; g.strokeStyle = '#fff27a'; g.lineWidth = 6; g.lineCap = 'round';
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.2832, r0 = 40 + 50 * k, r1 = r0 + 40; g.beginPath(); g.moveTo(TAPE1.x + Math.cos(a) * r0, TAPE1.y + Math.sin(a) * r0); g.lineTo(TAPE1.x + Math.cos(a) * r1, TAPE1.y + Math.sin(a) * r1); g.stroke(); }
  g.restore();
}

// ---------------------------------------------------------------- the cast in the store
const pipY = t => 300 * smooth(TL.DUCK, TL.DUCK + .16, t) * (1 - smooth(TL.UP, TL.UP + .45, t));
const pipBob = t => Math.sin(t * 2.1) * 2 + (speaking('PIP', t) ? Math.sin(t * 15) * 2.5 : 0);
function pipExpr(t) {
  let e = 'grin';
  if (t >= V.L2.t) e = 'gasp';
  if (t >= V.L2.t + 1.2) e = 'grin';
  if (t >= TL.EYES) e = 'worried';
  if (t >= TL.MUSICAL - .8) e = 'grin';
  if (t >= TL.DUCK) e = 'gasp';
  if (t >= V.L11.t - .2) e = 'sad';
  if (t >= TL.POPON) e = 'grin';
  return e;
}
function drawPip(g, t) {
  const o = { expr: pipExpr(t), mouth: mouthFor('PIP', t), blink: blinkAt(3, t), look: 2.2, wave: t >= V.L2.t + .2 && t < endOf('L2') + .2 };   // points up at the TV
  if (t >= V.L11.t - .2 && t < TL.POPON) o.look = .8;
  drawPip2(g, PIP.x, CT + pipBob(t) + pipY(t), PIP.s, o);
}
const raeY = t => CT + Math.sin(t * 1.7 + 1) * 1.5;
function raeMug(t) { const sip = (a, hold) => smooth(a, a + .35, t) * (1 - smooth(a + .35 + hold, a + .75 + hold, t)); return Math.max(sip(TL.SIP, .5), sip(TL.SIP2, .5)); }
function drawRae(g, t) {
  const y0 = raeY(t), o = { expr: 'deadpan', look: -1.2, blink: blinkAt(1, t), mouth: mouthFor('RAE', t), mug: raeMug(t), scanner: false };
  if (t >= V.L3.t - .1 && t < V.L4.t) o.look = -2;
  if (t >= TL.EJECT + .1 && t < V.L12.t) o.expr = 'smirk';
  if (t >= TL.POPON + .1) o.expr = 'sigh';
  const press = smooth(TL.PRESS0, TL.EJECT - .08, t) * (1 - smooth(TL.EJECT + .35, TL.EJECT + .75, t));
  if (press > 0) {                                                                                 // the left hand goes to EJECT and back
    const rest = { x: -8, y: -23 }, tgt = { x: (BTN.x - RAE.x) / u, y: (BTN.y - 6 - y0) / u };
    o.reachL = lp(rest, tgt, press);
    o.look = -2.5;
  }
  drawRae2(g, RAE.x, y0, RAE.s, o);
}
function drawMagsHere(g, t) { drawMags(g, MAGS.x, MAGS.y, MAGS.s, { talk: talkLevel('MAGS', t) }); }
function copiesTag(g, t) {                                                                         // "Good thing I made copies!"
  const t0 = TL.POPON - .05; if (t < t0) return;
  const k = clamp((t - t0) / .22);
  g.save(); g.translate(420, 360); const sc = (.6 + .4 * k) * .8; g.scale(sc, sc); g.globalAlpha = k;
  tShape(g, 'rgba(255,125,140,.22)', gg => gg.roundRect(-130, -50, 260, 100, 16), 3.2);
  g.strokeStyle = '#ff7d8c'; g.lineWidth = 2.4; g.strokeRect(-120, -40, 240, 80);
  for (let i = 0; i < 3; i++) { g.save(); g.globalAlpha = k * .9; cassette(g, -64 + i * 8, 2 - i * 8, 0, .55); g.restore(); }
  tText(g, 'x1000', 52, 2, 34, '#ffffff', '"Bungee"', 'center', 400);
  g.restore();
}

// ---------------------------------------------------------------- cameras (SHOT2, Look 2)
SHOT2.extra.TV = [TV.x + TV.w / 2, TV.y + TV.h / 2, 100, TV.w];
const CAM = Object.assign({}, VMCAM, {
  OPEN: [760, 780, 1.8, 1.86],                                                                     // frame 1: rookie Rae on the TV over Rae
  PIP_CU: SHOT2.cu('PIP', { eyeAt: 720, push: .05 }),
  RAE_CU: SHOT2.push(VMCAM.RAE_CU, .06),
  TV_INS: [TV.x + TV.w / 2, TV.y + TV.h / 2 + 87, 3.0, 3.12],                                     // insert: the screen fills the width, above the subtitles
  OTS_TV: SHOT2.fx('OTS_TV', SHOT2.ots('PIP', 'TV', { fill: .9, off: 0, eyeAt: 700 })),
  PIP_CU2: SHOT2.cu('PIP', { eyeAt: 760, dx: 25, push: .06 }),
  OTS_RAE: SHOT2.fx('OTS_RAE', SHOT2.push(SHOT2.ots('PIP', 'RAE', { fill: .4, eyeAt: 560, shoulderX: 470, shoulderY: 1300, shoulderS: 300 }), .14)),
  MAGS_CU: [620, 450, 2.0, 2.08],                                                                 // MAGS and the TV (PLEASE STAND BY), above the subtitles
  RAE_CU2: SHOT2.cu('RAE', { eyeAt: 820, dx: -25, push: .08 }),
  END: [650, 760, 1.45, 1.5],                                                                      // MAGS, the TV and Rae; faces under y 780
});

// ---------------------------------------------------------------- frame
function drawScene(t) {
  const shot = shotAt(t), n = shot[0], sk = (t - shot[1]) / Math.max(.01, shot[2] - shot[1]);
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.fillStyle = '#1e1044'; c.fillRect(0, 0, W, H);
  const cam = CAM[n];
  applyCam(c, cam, sk, 0);
  c.drawImage(STATIC.store, 0, 0);
  drawBoardNumber(c, t, 1, 1, null);
  drawMagsHere(c, t);
  drawTV(c, t);
  const tp = tapePose(t);
  if (tp && !tp.front) cassette(c, tp.x, tp.y, tp.rot, tp.s);
  drawRae(c, t);
  drawPip(c, t);
  c.drawImage(STATIC.front, 0, CT);
  drawRegister(c, false);
  drawVCR(c, t);
  if (tp && tp.front) cassette(c, tp.x, tp.y, tp.rot, tp.s);
  impact(c, t);
  copiesTag(c, t);
  glassStreaks(c, .9);
}
function render(t) { t = clamp(t, 0, DUR - 1e-3); drawScene(t); composeFrame(OUT, SC, t); endCard(OUT, t, 'vm'); }
window.render = render;

// ---------------------------------------------------------------- sound cues (natural sound: what we see, in the store's room)
window.EV = [
  { type: 'bed', fx: 'tape_hiss', t: 0, t1: TL.EJECT + .04, g: -36 },                            // the tape playing on the TV
  { type: 'slide', t: TL.SLIDE + .05, pan: .25 },                                                  // rookie Rae slides in on her socks
  { type: 'sparkle', t: TL.SMILE, pan: .25 },
  { type: 'door', t: TL.DOOR, pan: .2 },                                                           // the aisle 7 door creaks open
  { type: 'glitch', t: TL.GLITCH, pan: .25 },
  { type: 'roll', t: TL.GLITCH + .35, pan: .25 },
  { type: 'sip', t: TL.SIP + .3, pan: .2 },
  { type: 'click', t: TL.EJECT, pan: .1 },                                                         // EJECT
  { type: 'eject', t: TL.EJECT + .03, pan: 0 },
  { type: 'throw', t: TL.FLY + .05, pan: -.2 },                                                    // the tape flies across the store
  { type: 'duck', t: TL.DUCK, pan: -.35 },                                                         // Pip ducks
  { type: 'hit', t: TL.HIT, pan: -.7 },                                                            // into the shelf
  { type: 'sip', t: TL.SIP2 + .3, pan: .2, g: .8 },
  { type: 'tvon', t: TL.POPON, pan: .25 },                                                         // the TV pops back on
  { type: 'bed', fx: 'tape_hiss', t: TL.POPON + .1, t1: DUR - .2, g: -38 },
  { type: 'sparkle', t: TL.POPON + .05, pan: 0, g: .6 },                                           // MAGS's x1000 hologram
];

(async () => {
  try {
    await toonFonts('../channel/brand/fonts/');
    buildStore();
    render(0);
    window.READY = true;
  } catch (e) { window.INIT_ERROR = String(e && e.stack || e); }
})();

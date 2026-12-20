// Void Mart, episode 23: "Returns" (length_test: current, ~41 s). A tired customer slams a jar on the counter: "I want to return
// this Tuesday. I bought it yesterday." Inside the jar it rains. Pip: "Ooh, a whole Tuesday! What's wrong with it?" "It rained all
// day. And my boss was in it." (a tiny angry boss pops up in the jar). Rae: "Receipt?" The receipt: DATE: TOMORROW. "This is dated
// tomorrow." "Yeah. I haven't bought it yet." MAGS: "No problem! Store credit, valid yesterday!" Pip: "Let me check the condition!"
// He opens the lid, the cloud gets out and settles over the customer. "It's doing it again." Rae: "Exchanges only." She flicks a
// lid across the store; the cloud is sucked back in. Pip: "How about a Friday? It's sparkly!" "Yes! How much?" "Two Mondays." The
// button: he slams down two Monday jars, and the alarm clocks inside them go off.
// Script: channel/scripts/VM23_returns.md. Look 2 (TL.LOOK = 2, TL.ACT). Set: the store counter (vmkit.js buildStore).
// Camera/lighting as VM22 (channel/CAMERA_LIGHTING.md): a pinhole camera with parallax over four depth planes, drawings on 2s under
// a camera that moves every frame, a cool top rim and a key falloff on the cast, bloom, a vignette and a fixed-seed grain. Captions
// sit on dark plates. Deterministic: render(t) draws frame t; window.EV lists the sound cues.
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
const PX = 330, RX = 960, CX = 760;                           // Pip (left), the customer (centre right), Rae (right)
const JX = 470, JS = 1.35;                                    // the Tuesday jar on the counter, jar units -> world
const MG = { x: MAGS.x, y: MAGS.y, s: MAGS.s }, mu = MG.s / 100;
const MAGSF = MG.y + 54 * mu;
const CU = { suit: '#6b7088', suitS: '#565a70', lapel: '#7d8299', shirt: '#f4f6fb', tie: '#e23b4a', tieS: '#b52634',
  skin: '#d9a27c', skinS: '#b98260', hair: '#4a3328', hairS: '#36241c', wetSuit: '#575b72', wetSuitS: '#454860' };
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
// Frame 0: the customer's hand slamming the jar on the counter, Pip jumping back; the RETURNS plaque below.
const CAM = {
  OPEN: [552, 1078, 1.64, 1.72],                              // the slam: "I want to return this Tuesday."
  JAR: [JX, 1100, 3.2, 3.3],                                  // INSERT (screen space): the jar, raining inside, a lightning flash
  CUST_CU: [745, 905, 2.45, 2.52],                            // "...I bought it yesterday."
  PIP_OTS: [430, 1000, 2.3, 2.34],                            // OVER THE CUSTOMER'S SHOULDER: "Ooh, a whole Tuesday!"
  CUST_MED: [650, 1100, 1.68, 1.74],                           // "It rained all day. And my boss was in it." (the boss pops up)
  RAE_CU: [950, 1000, 2.5, 2.56],                             // "Receipt?"
  RECEIPT: [CX, 1000, 3.2, 3.3],                              // INSERT (screen space): the receipt, DATE: TOMORROW circled
  CUST_CU2: [CX, 900, 2.4, 2.72],                             // "Yeah. I haven't bought it yet." (push in)
  MAGS_CU: [615, 250, 2.48, 2.53],                            // "No problem! Store credit, valid yesterday!"
  PIP_CU: [350, 1080, 2.45, 2.55],                            // "Let me check the condition!" (the twist)
  BURST: [600, 960, 1.2, 1.24],                               // WIDE: the lid pops, the cloud gets out and settles over him
  CUST_RAIN: [740, 860, 1.75, 1.85],                          // "It's doing it again."
  RAE_TOSS: [890, 960, 1.9, 1.95],                            // "Exchanges only." (the lid in her hand; the flick)
  LIDIN: [600, 1000, 1.2, 1.22],                              // WIDE: the lid flies across, the cloud is sucked back in
  PIP_CU2: [350, 1080, 2.45, 2.55],                           // "How about a Friday? It's sparkly!"
  CUST_CU3: [CX, 905, 2.5, 2.56],                             // "Yes! How much?"
  RAE_CU2: [950, 1000, 2.6, 2.66],                            // "Two Mondays."
  END: [640, 1000, 1.24, 1.18],                               // the two Mondays slammed down, the alarms; pull back for the card
};
CAM.END.k = [[SH('END')[1], { x: 640, y: 1000, z: 1.24 }], [TL.MON2, { x: 640, y: 1000, z: 1.26 }], [TL.BUTTON + .1, { x: 640, y: 1000, z: 1.26 }], [TL.BUTTON + 1.2, { x: 600, y: 870, z: 1.1 }]];
const shotOf = t => { for (const s of TL.SHOTS) if (t >= s[1] && t < s[2]) return s; return TL.SHOTS[TL.SHOTS.length - 1]; };
function camAt(t) {
  const sh = shotOf(t), n = sh[0], C = CAM[n], sk = (t - sh[1]) / Math.max(.01, sh[2] - sh[1]);
  let r;
  if (C.k) {
    let i = 0; while (i < C.k.length - 2 && t >= C.k[i + 1][0]) i++;
    const [[ta, A], [tb, B]] = [C.k[i], C.k[i + 1]], e = smooth(ta, tb, t);
    r = { n, sh, x: lerp(A.x, B.x, e), y: lerp(A.y, B.y, e), z: lerp(A.z, B.z, e) };
  } else r = { n, sh, x: C[0], y: C[1], z: lerp(C[2], C[3], ease(clamp(sk))) };
  if (n === 'OPEN') { const a = 9 * Math.exp(-Math.max(0, t - .16) * 8) * (t >= .16 ? 1 : 0); r.y += Math.sin((t - .16) * 55) * a; }   // the slam
  if (n === 'END') for (const tm of [TL.MON1, TL.MON2]) if (t >= tm) { const a = 6 * Math.exp(-(t - tm) * 9); r.y += Math.sin((t - tm) * 60) * a; }
  if (n === 'END' && t >= TL.BUTTON) { const a = 2.2 * (1 - smooth(TL.BUTTON + 1.2, TL.BUTTON + 2, t)); r.x += Math.sin(t * 47) * a; }
  return r;
}

// ---------------------------------------------------------------- who is in which shot: a cast member whose body is cut by the frame
// edge and whose face is not fully in is left out of that shot (no half faces); the customer is the foreground in PIP_OTS
const CASTX = { PIP: [PX, 88, 112], RAE: [RX, 78, 118], CUST: [CX, 96, 150] };
const hideCache = {};
function hidden(sh) {
  if (hideCache[sh[0]]) return hideCache[sh[0]];
  const set = new Set(); if (sh[0] === 'PIP_OTS') set.add('CUST');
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

// ---------------------------------------------------------------- the weather: a grumpy cloud, rain, lightning
// cloud at (x, y), radius r (any units); o.rain = rain length below it (0 = none), o.face, o.squash
function cloud(g, x, y, r, t, o = {}) {
  const P = [[-.62, .12, .5], [-.25, -.22, .6], [.28, -.16, .58], [.64, .14, .46], [0, .2, .62]];
  const sq = o.squash || 0;
  if (o.rain) {
    g.save(); g.lineCap = 'round'; g.strokeStyle = 'rgba(156,200,255,.9)'; g.lineWidth = Math.max(1.5, r * .07);
    for (let i = 0; i < 9; i++) {
      const xx = x + (i / 8 - .5) * r * 1.4, ph = (t * 2.6 + hash(i + 3)) % 1, yy = y + r * .4 + ph * o.rain, len = Math.min(r * .45, o.rain * .25);
      g.globalAlpha = clamp((1 - ph) * 4) * .9; g.beginPath(); g.moveTo(xx, yy); g.lineTo(xx - len * .15, yy + len); g.stroke();
    }
    g.restore();
  }
  g.save(); g.translate(x, y); g.scale(1 + sq, 1 - sq);
  g.lineJoin = 'round'; g.strokeStyle = TOON.ink; g.lineWidth = Math.max(2.4, r * .09) * 2;
  for (const [a, b, k] of P) { g.beginPath(); g.arc(a * r, b * r, k * r, 0, TAU); g.stroke(); }
  g.fillStyle = o.col || '#8a8fa8'; for (const [a, b, k] of P) { g.beginPath(); g.arc(a * r, b * r, k * r, 0, TAU); g.fill(); }
  g.fillStyle = o.colS || '#6f7490'; g.beginPath(); g.ellipse(.1 * r, .42 * r, .85 * r, .2 * r, 0, 0, TAU); g.fill();
  g.fillStyle = 'rgba(255,255,255,.22)'; g.beginPath(); g.ellipse(-.3 * r, -.45 * r, .3 * r, .14 * r, -.3, 0, TAU); g.fill();
  if (o.face !== false) {                                    // grumpy: slanted brows, a frown
    const lw = Math.max(1.6, r * .07);
    for (const sx of [-1, 1]) {
      g.fillStyle = TOON.ink; g.beginPath(); g.ellipse(sx * .24 * r, .02 * r, .07 * r, .09 * r, 0, 0, TAU); g.fill();
      g.strokeStyle = TOON.ink; g.lineWidth = lw; g.lineCap = 'round'; g.beginPath(); g.moveTo(sx * .38 * r, -.16 * r); g.lineTo(sx * .1 * r, -.08 * r); g.stroke();
    }
    g.beginPath(); g.moveTo(-.16 * r, .26 * r); g.quadraticCurveTo(0, .14 * r, .16 * r, .26 * r); g.stroke();
  }
  g.restore();
}
function bolt(g, x0, y0, x1, y1, w) {
  const pts = [[x0, y0], [lerp(x0, x1, .3) + w, lerp(y0, y1, .3)], [lerp(x0, x1, .45) - w * .6, lerp(y0, y1, .5)], [lerp(x0, x1, .7) + w * .8, lerp(y0, y1, .68)], [x1, y1]];
  g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
  g.strokeStyle = TOON.ink; g.lineWidth = w * .9; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke();
  g.strokeStyle = '#ffe14d'; g.lineWidth = w * .5; g.stroke(); g.restore();
}
const FLASHES = [TL.JARCUT + .25, 8.75, TL.BOSS - .06, 17.1];
const flashAt = t => { for (const f of FLASHES) if (t >= f && t < f + .14) return 1 - (t - f) / .14; return 0; };

// ---------------------------------------------------------------- jars (jar units: origin at the bottom centre, 104 wide, 158 tall)
function jarPath(g) { g.moveTo(-44, -140); g.quadraticCurveTo(-52, -138, -52, -122); g.lineTo(-52, -12); g.quadraticCurveTo(-52, 0, -38, 0); g.lineTo(38, 0); g.quadraticCurveTo(52, 0, 52, -12); g.lineTo(52, -122); g.quadraticCurveTo(52, -138, 44, -140); g.closePath(); }
function lidLocal(g) {
  const lp = gg => gg.roundRect(-47, -158, 94, 21, 6);
  tShape(g, '#f2c14e', lp, 3.2); tShade(g, lp, '#d29a2a', gg => gg.rect(-47, -146, 94, 10));
  g.save(); g.strokeStyle = 'rgba(58,26,32,.45)'; g.lineWidth = 2; for (let x = -38; x <= 38; x += 9) { g.beginPath(); g.moveTo(x, -154); g.lineTo(x, -141); g.stroke(); } g.restore();
  tShape(g, null, lp, 3.2);
}
function bossLocal(g, t, k) {                                  // a tiny angry boss: bald, a tie, a shaking fist
  if (k <= 0) return;
  g.save(); g.translate(26, -62 + lerp(70, 0, ease(k))); g.scale(1.15, 1.15);
  const sh = Math.sin(t * 40) * 1.6;
  tShape(g, '#3a3f58', gg => gg.roundRect(-13, -36, 26, 36, 6), 2.4);
  tShape(g, '#e23b4a', gg => { gg.moveTo(-3, -34); gg.lineTo(3, -34); gg.lineTo(4, -14); gg.lineTo(0, -10); gg.lineTo(-4, -14); gg.closePath(); }, 1.6);
  tTube(g, [10, -30, 20, -40, 20 + sh, -52], 7, '#3a3f58'); tEllipse(g, 20 + sh, -55, 5, 5, '#e8b48f', 2);
  tEllipse(g, 0, -48, 12, 13, '#e8b48f', 2.4);
  g.strokeStyle = TOON.ink; g.lineWidth = 2.2; g.lineCap = 'round';
  for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(sx * 9, -55); g.lineTo(sx * 2, -51); g.stroke(); g.fillStyle = TOON.ink; g.beginPath(); g.arc(sx * 5, -48, 1.8, 0, TAU); g.fill(); }
  g.beginPath(); g.moveTo(-5, -40); g.quadraticCurveTo(0, -44, 5, -40); g.stroke();
  g.fillStyle = '#ff6f6f'; g.beginPath(); g.ellipse(0, -60, 6, 2, 0, 0, TAU); g.fill();   // a shine on the bald head... red with anger
  g.restore();
}
function clockLocal(g, x, y, r, t, ring) {                    // a twin-bell alarm clock
  const sh = ring ? Math.sin(t * 70) * r * .08 : 0;
  g.save(); g.translate(x + sh, y);
  for (const sx of [-1, 1]) { tEllipse(g, sx * r * .62, -r * .9, r * .36, r * .28, '#f2c14e', 2.2, sx * .5); }
  tLine(g, [-r * .2, -r * 1.05, r * .2, -r * 1.05], 2);
  for (const sx of [-1, 1]) tLine(g, [sx * r * .55, r * .8, sx * r * .75, r * 1.1], 2.6);
  tEllipse(g, 0, 0, r, r, '#e23b4a', 2.6); tEllipse(g, 0, 0, r * .76, r * .76, '#fffaf0', 2);
  tLine(g, [0, 0, 0, -r * .55], 2.2); tLine(g, [0, 0, r * .38, r * .1], 2.2);
  if (ring) { g.save(); g.strokeStyle = TOON.ink; g.lineWidth = 2; g.lineCap = 'round'; for (const sx of [-1, 1]) for (let i = 0; i < 2; i++) { const rr = r * (1.25 + i * .25); g.beginPath(); g.arc(0, -r * .3, rr, sx > 0 ? -.9 : Math.PI + .5, sx > 0 ? -.5 : Math.PI + .9); g.stroke(); } g.restore(); }
  g.restore();
}
// kind: 'tue' | 'fri' | 'mon' | 'empty'; o.lid: true / false / {dx, dy, rot}; o.cloud (Tuesday: the cloud inside), o.boss 0..1, o.ring
const JARLABEL = { tue: ['TUESDAY', '#4a63b8'], fri: ['FRIDAY', '#e2701f'], mon: ['MONDAY', '#5b5f78'], empty: ['TUESDAY', '#4a63b8'] };
function drawJar(g, kind, t, o = {}) {
  const fl = kind === 'tue' && o.cloud !== false ? flashAt(t) : 0;
  g.save(); g.beginPath(); jarPath(g); g.clip();
  if (kind === 'tue' || kind === 'empty') {
    const bg = g.createLinearGradient(0, -140, 0, 0); bg.addColorStop(0, '#5f6886'); bg.addColorStop(1, '#8a94b4');
    g.fillStyle = bg; g.globalAlpha = .75; g.fillRect(-60, -160, 120, 170); g.globalAlpha = 1;
    tShape(g, '#7d93c8', gg => gg.ellipse(0, -8, 40, 7, 0, 0, TAU), 2);
    if (kind === 'tue' && o.cloud !== false) {
      const bk = o.boss || 0;
      bossLocal(g, t, bk);
      cloud(g, -14 * ease(clamp(bk * 3)), -112, 30 - 4 * ease(clamp(bk * 3)), t, { rain: 92 });
      if (fl > 0) { g.fillStyle = `rgba(255,250,210,${.55 * fl})`; g.fillRect(-60, -160, 120, 170); bolt(g, -6, -90, 8, -14, 8); }
    } else if (kind === 'empty') {                             // just a drip left
      g.fillStyle = 'rgba(156,200,255,.9)'; g.beginPath(); g.ellipse(-8, -40 + ((t * 120) % 30), 2.5, 4, 0, 0, TAU); g.fill();
    }
  } else if (kind === 'fri') {
    const bg = g.createRadialGradient(0, -88, 8, 0, -88, 90); bg.addColorStop(0, '#fff3a8'); bg.addColorStop(1, '#ffa94d');
    g.fillStyle = bg; g.fillRect(-60, -160, 120, 170);
    g.save(); g.translate(0, -86); g.rotate(t * .8); g.fillStyle = '#ffe14d'; g.strokeStyle = TOON.ink; g.lineWidth = 2.2;
    for (let i = 0; i < 10; i++) { g.rotate(TAU / 10); g.beginPath(); g.moveTo(-6, -30); g.lineTo(0, -46); g.lineTo(6, -30); g.closePath(); g.fill(); g.stroke(); }
    g.restore();
    tEllipse(g, 0, -86, 26, 26, '#ffd23f', 2.6);
    tShape(g, TOON.ink, gg => { gg.roundRect(-22, -96, 19, 12, 4); gg.roundRect(3, -96, 19, 12, 4); }, 1.6); tLine(g, [-3, -92, 3, -92], 2.4);
    tCurve(g, -10, -74, 0, -66, 10, -74, 2.6);
    for (let i = 0; i < 12; i++) { const ph = (t * .4 + hash(i)) % 1, x = -44 + hash(i + 9) * 88, y = -130 + ph * 125; g.save(); g.translate(x, y); g.rotate(t * 4 + i); g.fillStyle = BULB[i % 5]; g.fillRect(-3.5, -2, 7, 4); g.restore(); }
    sparkle4(g, -30, -120, 7 + 3 * Math.sin(t * 7), '#fffaf0', .95); sparkle4(g, 32, -40, 6 + 3 * Math.sin(t * 6 + 2), '#fffaf0', .95);
  } else if (kind === 'mon') {
    g.fillStyle = 'rgba(107,112,136,.8)'; g.fillRect(-60, -160, 120, 170);
    clockLocal(g, 0, -78, 26, t, o.ring); clockLocal(g, -26, -22, 13, t + .3, o.ring); clockLocal(g, 28, -20, 12, t + .7, o.ring);
  }
  g.restore();
  g.save(); g.globalAlpha = .55; g.strokeStyle = '#ffffff'; g.lineWidth = 5; g.lineCap = 'round';
  g.beginPath(); g.moveTo(-40, -118); g.lineTo(-40, -76); g.stroke(); g.beginPath(); g.moveTo(-40, -18); g.lineTo(-40, -10); g.stroke(); g.restore();
  const lb = gg => gg.rect(-52, -64, 104, 40);
  tShape(g, '#fff4dc', lb, 3); g.font = '400 16px "Bungee"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = JARLABEL[kind][1]; g.fillText(JARLABEL[kind][0], 0, -43);
  tShape(g, null, jarPath, 3.4);
  if (o.lid !== false) {
    const L = o.lid && o.lid !== true ? o.lid : { dx: 0, dy: 0, rot: 0 };
    g.save(); g.translate(L.dx, L.dy - 148); g.rotate(L.rot); g.translate(0, 148); lidLocal(g); g.restore();
  }
}
// the Tuesday jar's state at time t (on the counter or in Pip's hands)
const pipHas = t => (t >= SH('PIP_CU')[1] && t < SH('LIDIN')[2]) ? 'tue' : t >= SH('PIP_CU2')[1] ? 'fri' : null;
const cloudInJar = t => t < TL.POP || t >= TL.LIDON - .04;
function tueLid(t) {
  if (t >= TL.TWIST && t < TL.POP) { const k = (t - TL.TWIST) / (TL.POP - TL.TWIST); return { dx: 0, dy: -4 * k, rot: Math.sin(t * 38) * .12 * (1 - k * .3) }; }
  if (t >= TL.POP && t < TL.LIDON) return false;
  if (t >= TL.LIDON && t < TL.LIDON + .4) { const d = t - TL.LIDON; return { dx: 0, dy: -6 * Math.exp(-d * 10) * Math.abs(Math.cos(d * 30)), rot: .05 * Math.exp(-d * 8) * Math.sin(d * 40) }; }
  return true;
}
function jarOpts(t) {
  const boss = t >= TL.BOSS ? smooth(TL.BOSS, TL.BOSS + .18, t) * (1 - smooth(TL.BOSS + 1.25, TL.BOSS + 1.45, t)) : 0;
  return { lid: tueLid(t), cloud: cloudInJar(t), boss };
}
// the counter jar: dropped into frame 0 by the customer's hand
const SLAM = .16;
function counterJarY(t) {
  if (t < SLAM) { const k = t / SLAM; return CT - 90 * (1 - k * k); }
  return CT;
}
function counterJar(g, t) {
  if (pipHas(t) === 'tue') return;
  const y = counterJarY(t), d = t - SLAM, sq = t >= SLAM ? .12 * Math.exp(-d * 10) * Math.cos(d * 32) : 0;
  g.save(); g.translate(JX, y); g.scale(JS * (1 + sq), JS * (1 - sq));
  drawJar(g, cloudInJar(t) ? 'tue' : 'empty', t, jarOpts(t));
  g.restore();
}
const jarLidWorld = t => ({ x: JX, y: counterJarY(t) - 150 * JS });

// ---------------------------------------------------------------- the customer: grey suit, loosened tie, a very long week
// local units (x 1.9 at S 190); o.expr tired | bitter | flat | shock | joy; o.look -1..1; o.up; o.wet 0..1; o.hands {L, R} local targets
// (default: forearms on the counter); o.mid(g) draws world props between his body and his arms (jars he holds)
function drawCust(g, x, y, s, o = {}) {
  const k = s / 100, wet = o.wet || 0, expr = o.expr || 'tired';
  const suit = wet > .5 ? CU.wetSuit : CU.suit, suitS = wet > .5 ? CU.wetSuitS : CU.suitS;
  g.save(); g.translate(x, y); g.scale(k, k);
  const h0 = l2Head(g, o, -180);
  tShape(g, CU.hairS, gg => gg.ellipse(0, -246, 54, 48, 0, 0, TAU));
  l2End(g, h0);
  const torso = gg => { gg.moveTo(-84, 4); gg.lineTo(-88, -104); gg.bezierCurveTo(-88, -134, -66, -146, -36, -152); gg.lineTo(36, -152); gg.bezierCurveTo(66, -146, 88, -134, 88, -104); gg.lineTo(84, 4); gg.closePath(); };
  tShape(g, suit, torso); tShade(g, torso, suitS, gg => gg.rect(54, -160, 50, 170));
  const neck = gg => gg.rect(-15, -194 - l2v(o, 'neck'), 30, 48 + l2v(o, 'neck'));
  tShape(g, CU.skin, neck); tShade(g, neck, CU.skinS, gg => gg.rect(-15, -194, 30, 14));
  tShape(g, CU.shirt, gg => { gg.moveTo(-28, -152); gg.lineTo(28, -152); gg.lineTo(0, -62); gg.closePath(); }, 3);
  for (const sx of [-1, 1]) tShape(g, CU.shirt, gg => { gg.moveTo(sx * 16, -154); gg.lineTo(sx * 32, -138); gg.lineTo(sx * 6, -136); gg.closePath(); }, 2.6);
  tShape(g, CU.tie, gg => { gg.moveTo(-6, -138); gg.lineTo(10, -139); gg.lineTo(8, -125); gg.lineTo(-4, -123); gg.closePath(); }, 2.8);
  const tie = gg => { gg.moveTo(-3, -124); gg.lineTo(8, -125); gg.lineTo(17, -78); gg.lineTo(8, -64); gg.lineTo(-1, -78); gg.closePath(); };
  tShape(g, CU.tie, tie, 2.8); tShade(g, tie, CU.tieS, gg => gg.rect(8, -130, 14, 70));
  const lapL = gg => { gg.moveTo(-38, -152); gg.lineTo(-28, -152); gg.lineTo(0, -62); gg.lineTo(-10, -56); gg.lineTo(-36, -102); gg.lineTo(-50, -114); gg.lineTo(-40, -132); gg.closePath(); };
  const lapR = gg => { gg.moveTo(38, -152); gg.lineTo(28, -152); gg.lineTo(0, -62); gg.lineTo(10, -56); gg.lineTo(36, -102); gg.lineTo(50, -114); gg.lineTo(40, -132); gg.closePath(); };
  tShape(g, CU.lapel, lapL, 3); tShape(g, CU.lapel, lapR, 3); tShade(g, lapR, suitS, gg => gg.rect(24, -160, 40, 110));
  tLine(g, [0, -56, 0, 6], 2.6); tEllipse(g, 0, -34, 3.4, 3.4, '#3a3f58', 1.6); tEllipse(g, 0, -10, 3.4, 3.4, '#3a3f58', 1.6);
  if (o.mid) { g.save(); g.scale(1 / k, 1 / k); g.translate(-x, -y); o.mid(g); g.restore(); }
  // the head
  const h1 = l2Head(g, o, -180);
  tEllipse(g, -48, -232, 8, 13, CU.skin); tEllipse(g, 48, -232, 8, 13, CU.skin);
  const face = gg => gg.ellipse(0, -232, 47, 56, 0, 0, TAU);
  tShape(g, CU.skin, face);
  tShade(g, face, CU.skinS, gg => { gg.moveTo(30, -292); gg.bezierCurveTo(46, -250, 40, -200, 10, -170); gg.lineTo(70, -170); gg.lineTo(70, -292); gg.closePath(); });
  tShade(g, face, 'rgba(70,52,64,.17)', gg => gg.ellipse(0, -190, 44, 22, 0, 0, TAU));        // stubble
  g.fillStyle = 'rgba(70,52,64,.35)'; for (let i = 0; i < 14; i++) { g.beginPath(); g.arc(-28 + hash(i) * 56, -198 + hash(i + 40) * 20, 1.2, 0, TAU); g.fill(); }
  const look = clamp(o.look ?? 0, -1.5, 1.5), up = o.up || 0;
  const lid = o.blink ? 1 : expr === 'tired' ? .5 : expr === 'flat' ? .42 : expr === 'bitter' ? .38 : expr === 'joy' ? 0 : expr === 'shock' ? 0 : .4;
  for (const sx of [-1, 1]) {
    const ex = sx * 19, ey = -238, rx = expr === 'shock' || expr === 'joy' ? 12 : 11, ry = expr === 'shock' ? 12 : expr === 'joy' ? 11 : 9;
    if (expr !== 'joy' && wet < .5) tCurve(g, ex - 11, ey + 12, ex, ey + 17, ex + 11, ey + 12, 2.2, '#9c6a5c');   // eye bags
    const eye = gg => gg.ellipse(ex, ey, rx, ry, 0, 0, TAU);
    tShape(g, TOON.white, eye, 3);
    if (lid < 1) {
      const pr = expr === 'shock' ? 3.6 : 5;
      g.save(); g.beginPath(); eye(g); g.clip();
      g.fillStyle = TOON.ink; g.beginPath(); g.arc(ex + look * 4, ey + 1 - up * 4, pr, 0, TAU); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(ex + look * 4 - 1.6, ey - 1 - up * 4, 1.5, 0, TAU); g.fill();
      if (lid > 0) { g.fillStyle = CU.skin; g.fillRect(ex - rx - 2, ey - ry - 2, rx * 2 + 4, ry * 2 * lid + 2); }
      g.restore();
      if (lid > 0) tLine(g, [ex - rx, ey - ry + ry * 2 * lid, ex + rx, ey - ry + ry * 2 * lid], 3);
      tShape(g, null, eye, 3);
    } else { g.fillStyle = CU.skin; g.beginPath(); eye(g); g.fill(); tCurve(g, ex - rx, ey, ex, ey + 4, ex + rx, ey, 3); }
    // brows: (inner, outer) heights
    const [bi, bo] = expr === 'bitter' ? [-248, -258] : expr === 'joy' ? [-262, -260] : expr === 'shock' ? [-266, -264] : expr === 'flat' ? [-254, -254] : [-256, -251];
    tLine(g, [sx * 7, bi, sx * 32, bo], 4.4);
  }
  tCurve(g, -4, -226, 2, -214, 8, -222, 2.6);                  // the nose
  const m = o.mouth && o.mouth.a > .06 ? o.mouth.a : 0;
  if (m) tEllipse(g, 0, -200, 9 + m * 5, 3 + m * 10, '#3a1a20', 3);
  else if (expr === 'joy') tShape(g, '#3a1a20', gg => { gg.moveTo(-18, -206); gg.quadraticCurveTo(0, -180, 18, -206); gg.closePath(); }, 3);
  else if (expr === 'shock') tEllipse(g, 0, -199, 6, 8, '#3a1a20', 3);
  else if (expr === 'bitter') tCurve(g, -14, -196, 0, -205, 14, -196, 3.4);
  else tLine(g, [-12, -201, 12, -201], 3.4);
  // hair: messy with a cowlick; wet = flattened, with strands over the forehead
  if (wet < .5) {
    const hair = gg => { gg.moveTo(-50, -222); gg.quadraticCurveTo(-60, -262, -40, -284); gg.lineTo(-46, -300); gg.lineTo(-24, -292); gg.quadraticCurveTo(-8, -306, 8, -298); gg.lineTo(16, -312); gg.lineTo(24, -296); gg.quadraticCurveTo(46, -292, 54, -262); gg.lineTo(62, -268); gg.lineTo(54, -244); gg.quadraticCurveTo(56, -232, 50, -222);
      gg.quadraticCurveTo(44, -258, 22, -268); gg.lineTo(8, -264); gg.lineTo(0, -274); gg.lineTo(-10, -266); gg.quadraticCurveTo(-40, -266, -50, -222); gg.closePath(); };
    tShape(g, CU.hair, hair); tShade(g, hair, CU.hairS, gg => gg.rect(26, -320, 40, 120));
    tCurve(g, 10, -306, 24, -332, 34, -314, 4.5, CU.hair); tCurve(g, 10, -306, 24, -332, 34, -314, 1.6, TOON.ink);
  } else {
    const hair = gg => { gg.moveTo(-50, -220); gg.quadraticCurveTo(-58, -268, -30, -286); gg.quadraticCurveTo(0, -296, 30, -286); gg.quadraticCurveTo(58, -268, 50, -220);
      gg.lineTo(44, -232); gg.lineTo(30, -250); gg.lineTo(22, -240); gg.lineTo(10, -262); gg.lineTo(2, -246); gg.lineTo(-10, -262); gg.lineTo(-20, -244); gg.lineTo(-32, -256); gg.lineTo(-44, -232); gg.closePath(); };
    tShape(g, CU.hairS, hair); tShade(g, hair, '#2a1a14', gg => gg.rect(26, -300, 40, 100));
    g.fillStyle = 'rgba(156,200,255,.95)';
    for (let i = 0; i < 4; i++) { const ph = ((o.tq || 0) * 1.6 + hash(i + 5)) % 1, dx = [-42, -14, 18, 46][i], dy = -226 + ph * 70; g.globalAlpha = 1 - ph; g.beginPath(); g.moveTo(dx, dy - 7); g.quadraticCurveTo(dx + 4, dy, dx, dy + 3); g.quadraticCurveTo(dx - 4, dy, dx, dy - 7); g.fill(); }
    g.globalAlpha = 1;
  }
  l2End(g, h1);
  // arms (sleeve tubes ending in hands: always attached)
  const H2 = o.hands || {};
  for (const sx of [-1, 1]) {
    const T = H2[sx < 0 ? 'L' : 'R'] || { x: sx * 64, y: -16 }, s0 = { x: sx * 80, y: -132 };
    const mx = (s0.x + T.x) / 2 + sx * 22, my = (s0.y + T.y) / 2 + 6;
    tTube(g, [s0.x, s0.y, mx, my, T.x, T.y], 28, suit, sx > 0 ? suitS : null);
    const ang = Math.atan2(T.y - my, T.x - mx), cx2 = T.x - Math.cos(ang) * 6, cy2 = T.y - Math.sin(ang) * 6;
    tEllipse(g, cx2, cy2, 9, 9, CU.shirt, 2.4);
    tHand(g, T.x, T.y, 12, CU.skin, CU.skinS);
  }
  g.restore();
}
K2CAST.cust23 = { who: 'CUST', pivot: -180, handY: -16, box: [-210, -345, 210, 30] };
const drawCustK = k2Wrap('cust23', drawCust);
// the customer's place: the slam (frame 0) leans him in
function custPose(t) {
  const sl = t < SLAM ? t / SLAM : Math.exp(-(t - SLAM) * 3.5);
  return { x: CX - 16 * sl, y: CT + 8 * sl };
}
const toLocal = (p, wx, wy) => ({ x: (wx - p.x) / u, y: (wy - p.y) / u });
const MONX = [690, 850], MONS = JS * .85;
function monY(t, i) { const tm = i ? TL.MON2 : TL.MON1, k = clamp((t - (tm - .13)) / .13); return CT - 80 * (1 - k * k); }
function custOpts(t) {
  const p = custPose(t), o = { expr: 'tired', look: -1, blink: blinkAt(5, t), mouth: mouthFor('CUST', t), tq: t };
  const wetK = t >= TL.SETTLE ? 1 : 0; o.wet = wetK;
  // frame 0: his hand on the jar lid (it follows the jar down), off it before the cut
  if (t < .95) {
    const L = jarLidWorld(t), on = toLocal(p, L.x + 10, L.y - 4), rest = { x: -64, y: -16 }, off = smooth(.62, .95, t);
    o.hands = { L: { x: lerp(on.x, rest.x, off), y: lerp(on.y, rest.y, off) - Math.sin(off * Math.PI) * 30 } }; o.hold = true;
    o.look = -.6; o.expr = 'tired';
  }
  if (t >= V.L3.t && t < V.L4.t) { o.expr = 'bitter'; o.look = -.8; if (t >= TL.BOSS - .1) o.look = -1.2; }
  if (t >= V.L4.t && t < V.L6.t) { o.look = 1.1; o.expr = 'tired'; }
  if (t >= V.L6.t && t < V.L7.t) { o.look = .7; o.expr = 'flat'; }
  if (t >= V.L7.t && t < V.L8.t) { o.look = -.5; o.up = 1; o.expr = 'tired'; }
  if (t >= V.L8.t && t < TL.POP) { o.look = -1.3; o.expr = 'tired'; }
  if (t >= TL.POP && t < TL.SETTLE + .2) { o.look = -1; o.up = .8; o.expr = 'shock'; }
  if (t >= TL.SETTLE + .2 && t < V.L10.t) { o.look = 0; o.up = 0; o.expr = 'flat'; }            // "It's doing it again." (to us)
  if (t >= V.L10.t && t < TL.SUCK) { o.look = 1.1; o.expr = 'flat'; }
  if (t >= TL.SUCK && t < V.L11.t) { o.look = -.8; o.up = .6; o.expr = 'shock'; }
  if (t >= V.L11.t && t < V.L12.t) { o.look = -1.2; o.expr = t < w2('L11', 'sparkly') ? 'flat' : 'shock'; }
  if (t >= V.L12.t && t < V.L13.t) {                           // "Yes!" a fist pump
    o.look = -1; o.expr = 'joy';
    const k = smooth(V.L12.t - .05, V.L12.t + .2, t) * (1 - smooth(w2('L12', 'how') - .1, w2('L12', 'how') + .25, t));
    o.hands = { R: { x: lerp(64, 74, k), y: lerp(-16, -236, k) } };
    o.hold = true;                                              // the torso holds still: the fist stays where it is drawn
  }
  if (t >= V.L13.t) { o.look = 1.1; o.expr = 'joy'; }
  if (t >= SH('END')[1]) {                                      // the two Mondays: held up, slammed down, hands on the lids
    o.look = -.2; o.expr = 'joy'; o.hold = true;
    const let_go = smooth(TL.BUTTON + .2, TL.BUTTON + .5, t);
    const hand = i => { const y = monY(t, i) - 150 * MONS - 6, q = toLocal(p, MONX[i], y); return q; };
    const A = hand(0), B = hand(1), F = [{ x: -62, y: -236 }, { x: 62, y: -236 }];
    o.hands = { L: { x: lerp(A.x, F[0].x, let_go), y: lerp(A.y, F[0].y, let_go) }, R: { x: lerp(B.x, F[1].x, let_go), y: lerp(B.y, F[1].y, let_go) } };
    o.mid = g => monJars(g, t);
    if (t >= TL.BUTTON) { o.look = 0; o.up = 0; }
  }
  return o;
}
function monJars(g, t) {
  for (const i of [0, 1]) {
    const ring = t >= TL.BUTTON, sh = ring ? Math.sin(t * 61 + i) * 4 : 0, y = monY(t, i), tm = i ? TL.MON2 : TL.MON1, d = t - tm;
    const sq = d >= 0 ? .1 * Math.exp(-d * 10) * Math.cos(d * 32) : 0;
    g.save(); g.translate(MONX[i] + sh, y); g.rotate(ring ? Math.sin(t * 53 + i * 2) * .04 : 0); g.scale(MONS * (1 + sq), MONS * (1 - sq));
    drawJar(g, 'mon', t, { ring });
    g.restore();
  }
}
// the escaped cloud (world): out of Pip's jar, round the store, over his head; then sucked back in
const PJ = { x: PX, y: CT - (12 + 150 * .7) * u };             // the mouth of the jar Pip holds (world)
function bez(p0, p1, p2, p3, k) { const a = (1 - k) ** 3, b = 3 * k * (1 - k) ** 2, c2 = 3 * k * k * (1 - k), d = k ** 3; return { x: a * p0.x + b * p1.x + c2 * p2.x + d * p3.x, y: a * p0.y + b * p1.y + c2 * p2.y + d * p3.y }; }
const OVERHEAD = { x: CX + 4, y: 640 };
function freeCloud(t) {
  if (t < TL.POP || t >= TL.LIDON - .04) return null;
  if (t < TL.SETTLE) { const k = ease(clamp((t - TL.POP) / (TL.SETTLE - TL.POP))); const p = bez(PJ, { x: 420, y: 520 }, { x: 1180, y: 420 }, OVERHEAD, k); return { ...p, r: lerp(18, 86, Math.min(1, k * 2.5)), rain: k > .85 ? 1 : 0 }; }
  if (t < TL.SUCK) { return { x: OVERHEAD.x + Math.sin(t * 1.7) * 8, y: OVERHEAD.y + Math.sin(t * 2.3) * 5, r: 86, rain: 1 }; }
  const k = clamp((t - TL.SUCK) / (TL.LIDON - .04 - TL.SUCK)), e = k * k, p = bez(OVERHEAD, { x: 700, y: 760 }, { x: 420, y: 760 }, PJ, e);
  return { ...p, r: lerp(86, 16, e), rain: k < .3 ? 1 : 0, sq: .25 * Math.sin(k * Math.PI) };
}
function drawFreeCloud(g, t) {
  const f = freeCloud(t); if (!f) return;
  if (t >= TL.SUCK) {                                          // a suction trail back to the jar
    g.save(); g.strokeStyle = 'rgba(200,210,235,.5)'; g.lineWidth = 6; g.setLineDash([14, 16]); g.lineDashOffset = t * 200;
    g.beginPath(); g.moveTo(f.x, f.y); g.quadraticCurveTo((f.x + PJ.x) / 2, Math.max(f.y, PJ.y) + 40, PJ.x, PJ.y); g.stroke(); g.restore();
  }
  const rainLen = f.rain ? Math.max(40, CT - 470 - f.y) : 0;
  cloud(g, f.x, f.y, f.r, t, { rain: rainLen, squash: f.sq || 0 });
  if (t >= TL.SETTLE - .05 && t < TL.SETTLE + .15) bolt(g, f.x + 10, f.y + 40, f.x - 6, f.y + 170, 12);
}
// lids in the air: Pip's pops off; Rae flicks a new one across the store
function flyingLids(g, t) {
  if (t >= TL.POP && t < TL.POP + .9) {
    const k = (t - TL.POP) / .9, x = PJ.x - 160 * k, y = PJ.y - 10 - 900 * k + 700 * k * k;
    g.save(); g.translate(x, y); g.rotate(k * 14); g.scale(JS, JS); g.translate(0, 148); lidLocal(g); g.restore();
  }
  if (t >= TL.TOSS && t < TL.LIDON) {
    const A = raeHandWorld(TL.TOSS), k = (t - TL.TOSS) / (TL.LIDON - TL.TOSS), x = lerp(A.x, PJ.x, k), y = lerp(A.y, PJ.y - 8, k) - Math.sin(k * Math.PI) * 170;
    g.save(); g.translate(x, y); g.rotate(-k * 18); g.scale(JS * .95, JS * .95 * (.55 + .45 * Math.abs(Math.cos(k * 9)))); g.translate(0, 148); lidLocal(g); g.restore();
    g.save(); g.globalAlpha = .4; g.strokeStyle = '#fff6cf'; g.lineWidth = 4; g.lineCap = 'round';
    for (let i = 1; i <= 3; i++) { g.beginPath(); g.moveTo(x + 40 + i * 16, y - 10 + i * 4); g.lineTo(x + 90 + i * 24, y - 6 + i * 6); g.stroke(); } g.restore();
  }
}

// ---------------------------------------------------------------- Pip: the jar he holds (Tuesday, then Friday)
function pipOutfit(g, torso, o) {
  const vl = gg => { gg.moveTo(-62, 2); gg.lineTo(-66, -76); gg.bezierCurveTo(-66, -100, -50, -110, -30, -114); gg.lineTo(-9, -78); gg.lineTo(-11, 2); gg.closePath(); };
  const vr = gg => { gg.moveTo(62, 2); gg.lineTo(66, -76); gg.bezierCurveTo(66, -100, 50, -110, 30, -114); gg.lineTo(9, -78); gg.lineTo(11, 2); gg.closePath(); };
  tShape(g, TOON.orange, vl); tShape(g, TOON.orange, vr); tShade(g, vr, TOON.orangeS, gg => gg.rect(44, -120, 30, 130));
  nameTag(g, -34, -62, 26, 12, 'PIP', true);
  drawStar(g, -44, -42, 5, '#7ef0ff', 2);
  if (o.prop) { g.save(); g.translate(0, -12); g.scale(.7, .7); drawJar(g, o.prop === 'tue' ? (cloudInJar(o.tq) ? 'tue' : 'empty') : o.prop, o.tq, o.prop === 'tue' ? jarOpts(o.tq) : {}); g.restore(); }
}
K2CAST.pip23 = K2CAST.drawPip2; K2CAST.rae23 = K2CAST.drawRae2;
const drawPip23 = k2Wrap('pip23', drawPip2), drawRae23 = k2Wrap('rae23', drawRae2);
function pipOpts(t) {
  const prop = pipHas(t);
  const o = { expr: 'grin', mouth: mouthFor('PIP', t), blink: blinkAt(3, t), look: 1.2, outfit: pipOutfit, prop, tq: t, hold: !!prop, wave: false };
  if (t < .55) { o.expr = 'gasp'; o.look = 1.0; }
  if (t >= V.L2.t && t < V.L3.t) { o.expr = t < w2('L2', "what's") ? 'gasp' : 'grin'; o.look = .7; }
  if (t >= V.L3.t && t < V.L4.t) { o.look = 1.2; o.expr = t < TL.BOSS ? 'grin' : 'worried'; }
  if (t >= V.L4.t && t < V.L7.t) { o.look = 1.5; o.expr = 'grin'; }
  if (t >= V.L7.t && t < V.L8.t) { o.look = 1.0; o.expr = 'grin'; }
  if (t >= V.L8.t && t < TL.POP) { o.look = .3; o.expr = 'grin'; }
  if (t >= TL.POP && t < TL.SETTLE + .3) { o.look = 1.2; o.expr = 'gasp'; }
  if (t >= TL.SETTLE + .3 && t < TL.SUCK) { o.look = 1.2; o.expr = 'sheepish'; }
  if (t >= TL.SUCK && t < SH('PIP_CU2')[1]) { o.look = 1.0; o.expr = 'gasp'; }
  if (t >= SH('PIP_CU2')[1]) { o.look = t < w2('L11', "it's") ? .8 : .2; o.expr = 'grin'; }
  if (t >= V.L12.t) { o.look = 1.2; o.expr = 'grin'; }
  if (t >= TL.BUTTON) { o.look = 1.0; o.expr = 'gasp'; }
  return o;
}

// ---------------------------------------------------------------- Rae: the mug; her hand out for the receipt; the lid
const RMUG = .35;
const RAEH0 = { x: 70, y: -196 }, RAEH1 = { x: 30, y: -214 };     // the lid held up (local), the flick
function raeHand(t) { const k = smooth(TL.TOSS - .14, TL.TOSS + .02, t); return { x: lerp(RAEH0.x, RAEH1.x, k), y: lerp(RAEH0.y, RAEH1.y, k) - Math.sin(k * Math.PI) * 14 }; }
function raeHandWorld(t) { const h = raeHand(t); return { x: RX + h.x * u, y: CT + h.y * u }; }
const raeLidOn = t => t >= SH('RAE_TOSS')[1] - .05 && t < TL.TOSS;
function raeOpts(t) {
  const o = { expr: 'deadpan', look: -1.2, blink: blinkAt(1, t), mouth: mouthFor('RAE', t) };
  const sip = t0 => smooth(t0, t0 + .3, t) * (1 - smooth(t0 + .9, t0 + 1.2, t));
  const inToss = t >= SH('RAE_TOSS')[1] - .05 && t < TL.TOSS + .5;
  if (!inToss) o.mug = RMUG + .65 * Math.max(sip(endOf('L5') + .15), sip(endOf('L13') + .2));
  if (t >= V.L4.t && t < V.L5.t + .2) { const k = smooth(V.L4.t, V.L4.t + .25, t); o.reachL = { x: lerp(-30, -96, k), y: lerp(-30, -120, k) }; }   // "Receipt?" (hand out)
  if (t >= V.L5.t && t < endOf('L5')) { o.look = -1.0; o.expr = 'deadpan'; }
  if (t >= TL.POP && t < TL.SETTLE + .4) { o.look = -1.4; }
  if (t >= V.L9.t && t < V.L10.t) { o.look = -1.1; o.expr = 'smirk'; }
  if (inToss) { o.look = -1.3; o.reachR = raeHand(t); }
  if (t >= V.L13.t) { o.look = -1.1; o.expr = 'deadpan'; }
  if (t >= TL.BUTTON + .2) { o.look = -.6; o.expr = 'smirk'; }
  return o;
}
function raeLid(g, t) {
  if (!raeLidOn(t)) return;
  const A = raeHandWorld(t);
  g.save(); g.translate(A.x - 6, A.y + 6); g.rotate(-.5); g.scale(JS * .95, JS * .95); g.translate(0, 148); lidLocal(g); g.restore();
  // her fingers over the lid's rim
  tHand(g, A.x + 4, A.y - 2, 9.5 * u * .9, TOON.rae.skin, TOON.rae.skinS);
}

// ---------------------------------------------------------------- MAGS and his hologram: a coupon, STORE CREDIT, VALID: YESTERDAY
function mags23(g, x, y, s, o) { drawMags(g, x, y, s, o); }
K2CAST.mags23 = { ...K2CAST.drawMags };
const drawMags23 = k2Wrap('mags23', mags23);
const HOLO = { x0: 600, y0: 70, x1: 830, y1: 410 };
const holoOn = t => t >= V.L7.t - .1 && t < SH('MAGS_CU')[2];
function drawMagsHere(g, t) {
  tShape(g, '#3a2a6a', gg => gg.rect(MG.x - 8, -200, 16, MG.y + 204), 4);
  const glow = (t >= V.L7.t && t < endOf('L7') + .2) ? 70 : 26;
  drawMags23(g, MG.x, MG.y, MG.s, { talk: talkLevel('MAGS', t), glow });
}
function hologram(g, t) {
  if (!holoOn(t)) return;
  const a = V.L7.t - .1, k = smooth(a, a + .25, t), x0 = HOLO.x0, y0 = HOLO.y0, w = HOLO.x1 - x0, h = HOLO.y1 - y0;
  const st = smooth(w2('L7', 'valid') - .05, w2('L7', 'valid') + .12, t);
  g.save(); g.globalAlpha = .92 * k;
  g.fillStyle = 'rgba(126,240,255,.14)'; g.beginPath(); g.moveTo(MG.x + 20, MAGSF); g.lineTo(x0, y0 + 20); g.lineTo(x0, y0 + h - 10); g.closePath(); g.fill();
  g.translate(x0 + w / 2, y0 + h / 2); g.scale(lerp(.6, 1, k), lerp(.6, 1, k)); g.rotate(.03 + Math.sin(t * 2) * .012);
  tShape(g, '#2a6a8a', gg => gg.roundRect(-w / 2, -h / 2, w, h, 12), 4);
  g.save(); g.setLineDash([10, 8]); g.strokeStyle = '#ffe14d'; g.lineWidth = 3; g.beginPath(); g.roundRect(-w / 2 + 14, -h / 2 + 14, w - 28, h - 28, 8); g.stroke(); g.restore();
  signText(g, 'STORE', 0, -h / 2 + 52, 34, '#ffe14d', 'center', 6);
  signText(g, 'CREDIT', 0, -h / 2 + 94, 34, '#ffe14d', 'center', 6);
  signText(g, '$4.99', 0, -6, 46, '#ffffff', 'center', 7);
  if (st > 0) {                                               // the stamp lands
    const sc = lerp(1.8, 1, st);
    g.save(); g.translate(0, 92); g.rotate(-.16); g.scale(sc, sc); g.globalAlpha *= st;
    g.strokeStyle = '#ff4f5e'; g.lineWidth = 5; g.beginPath(); g.roundRect(-96, -40, 192, 80, 8); g.stroke();
    g.font = '400 20px "Bungee"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ff4f5e'; g.fillText('VALID:', 0, -14); g.fillText('YESTERDAY', 0, 14);
    g.restore();
  }
  g.fillStyle = 'rgba(255,255,255,.10)'; for (let y = -h / 2 + 4; y < h / 2; y += 8) g.fillRect(-w / 2 + 3, y, w - 6, 3);
  g.restore();
}

// ---------------------------------------------------------------- the counter: RETURNS plaque, a desk bell, the returns basket
function counterDressing(g, t) {
  g.save(); g.translate(400, 1488); g.rotate(-.025);
  tShape(g, '#fbf7ff', gg => gg.roundRect(-200, -58, 400, 116, 14), 4);
  signText(g, 'RETURNS', 0, -14, 52, '#e23b4a', 'center', 7);
  tText(g, 'NO RECEIPT, NO REFUND', 0, 34, 22, TOON.ink, '"Fredoka"', 'center', 600);
  g.restore();
  // the returns basket: a rubber duck and a sock poking out
  g.save(); g.translate(800, 1560);
  tShape(g, '#ffd23f', gg => gg.ellipse(-30, -78, 26, 20, 0, 0, TAU), 3); tEllipse(g, -14, -98, 14, 13, '#ffd23f', 3); tShape(g, '#ff9a3d', gg => { gg.moveTo(-2, -100); gg.lineTo(12, -96); gg.lineTo(-2, -92); gg.closePath(); }, 2.4);
  g.fillStyle = TOON.ink; g.beginPath(); g.arc(-12, -101, 2.4, 0, TAU); g.fill();
  tShape(g, '#5fe3cc', gg => { gg.moveTo(30, -60); gg.lineTo(36, -120); gg.lineTo(56, -122); gg.lineTo(52, -84); gg.lineTo(70, -74); gg.lineTo(62, -60); gg.closePath(); }, 3);
  tLine(g, [34, -104, 54, -106], 3); tLine(g, [33, -90, 53, -92], 3);
  const bk = gg => { gg.moveTo(-90, -70); gg.lineTo(90, -70); gg.lineTo(72, 0); gg.lineTo(-72, 0); gg.closePath(); };
  tShape(g, '#5b5f78', bk, 3.6);
  g.save(); g.beginPath(); bk(g); g.clip(); g.strokeStyle = '#8a8fa8'; g.lineWidth = 3;
  for (let x = -90; x <= 90; x += 18) { g.beginPath(); g.moveTo(x, -70); g.lineTo(x * .8, 0); g.stroke(); } for (let y = -54; y < 0; y += 16) { g.beginPath(); g.moveTo(-90, y); g.lineTo(90, y); g.stroke(); } g.restore();
  tShape(g, null, bk, 3.6);
  g.restore();
}
function deskBell(g) {
  g.save(); g.translate(592, CT);
  tShape(g, '#3a3f58', gg => gg.roundRect(-30, -10, 60, 10, 3), 2.6);
  tShape(g, '#f2c14e', gg => { gg.moveTo(-24, -10); gg.bezierCurveTo(-24, -44, 24, -44, 24, -10); gg.closePath(); }, 2.8);
  tEllipse(g, 0, -40, 5, 4, '#d29a2a', 2.2); g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.ellipse(-10, -26, 4, 8, -.4, 0, TAU); g.fill();
  g.restore();
}
// ---------------------------------------------------------------- foreground (blurred, nearest plane): a dripping umbrella, a WET FLOOR cone
function drawFG(g, t) {
  g.save(); g.translate(120, 1560); g.rotate(-.25);
  tShape(g, '#2f4a8a', gg => { gg.moveTo(0, -260); gg.quadraticCurveTo(52, -120, 40, 60); gg.lineTo(-40, 60); gg.quadraticCurveTo(-52, -120, 0, -260); gg.closePath(); }, 6);
  tTube(g, [0, 60, 0, 160, 30, 200], 16, '#3a2a20');
  g.restore();
  g.save(); g.translate(990, 1880);
  tShape(g, '#ffd23f', gg => { gg.moveTo(-90, 0); gg.lineTo(-24, -330); gg.lineTo(24, -330); gg.lineTo(90, 0); gg.closePath(); }, 6);
  tShape(g, '#fbf7ff', gg => { gg.moveTo(-62, -120); gg.lineTo(-44, -210); gg.lineTo(44, -210); gg.lineTo(62, -120); gg.closePath(); }, 4);
  g.restore();
}
const FG_OFF = new Set(['OPEN', 'JAR', 'RECEIPT', 'END', 'MAGS_CU', 'BURST', 'LIDIN']);
// transitions through an object: a storm cloud across the lens over the cut
const WIPES = [[SH('MAGS_CU')[1], 1], [SH('RAE_TOSS')[1], 0]];
function wipes(g, t) {
  for (const [b, side] of WIPES) {
    const k = (t - (b - .2)) / .4; if (k < 0 || k > 1) continue;
    const x = side ? lerp(-800, 1880, k) : lerp(1880, -800, k), y = 960 + Math.sin(k * Math.PI) * 80;
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.filter = 'blur(14px)';
    cloud(g, x, y, 640, t, { face: false, col: '#6f7490', colS: '#565a70' });
    g.restore();
  }
}

// ---------------------------------------------------------------- inserts (screen space, on their own backdrop: no faces)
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
function jarInsert(g, t) {
  insertBackdrop(g, t);
  const fl = flashAt(t);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  const gl = g.createRadialGradient(540, 860, 60, 540, 860, 640); gl.addColorStop(0, `rgba(156,200,255,${.28 + .4 * fl})`); gl.addColorStop(1, 'rgba(156,200,255,0)');
  g.fillStyle = gl; g.fillRect(0, 0, W, H);
  const k = (t - SH('JAR')[1]) / (SH('JAR')[2] - SH('JAR')[1]), K = 7.9 * (1 + .03 * k);
  g.translate(540, 1532); g.scale(K, K);
  g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(0, 0, 60, 6, 0, 0, TAU); g.fill();
  drawJar(g, 'tue', t, { lid: true, cloud: true });
  g.restore();
  if (fl > 0) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = `rgba(255,250,220,${.18 * fl})`; g.fillRect(0, 0, W, H); g.restore(); }
}
function receiptInsert(g, t) {
  insertBackdrop(g, t);
  const a = SH('RECEIPT')[1], k = smooth(a, a + .3, t), dy = (1 - k) * 700;
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.translate(520, 760 + dy); g.rotate(-.035);
  const rw = 600, top = -560, bot = 520;
  const paper = gg => { gg.moveTo(-rw / 2, top); gg.lineTo(rw / 2, top); gg.lineTo(rw / 2, bot); for (let i = 0; i <= 20; i++) gg.lineTo(rw / 2 - i * rw / 20, bot + (i % 2 ? 18 : 0)); gg.closePath(); };
  g.save(); g.fillStyle = 'rgba(0,0,0,.35)'; g.translate(16, 18); g.beginPath(); paper(g); g.fill(); g.restore();
  tShape(g, '#fffdf6', paper, 4); tShade(g, paper, 'rgba(180,170,150,.25)', gg => gg.rect(rw / 2 - 60, top, 60, bot - top + 30));
  signText(g, 'VOID MART', 0, top + 70, 58, '#3a2a6a', 'center', 0);
  const L = (s, y, col = '#3a2a6a', size = 44, al = 'left', x = -rw / 2 + 40) => { g.font = `400 ${size}px "VT323"`; g.textAlign = al; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(s, x, y); };
  L('LAST STORE IN THE UNIVERSE', top + 128, '#3a2a6a', 34, 'center', 0);
  L('- - - - - - - - - - - - - - - -', top + 170, '#8a8fa8', 36, 'center', 0);
  L('1 TUESDAY (USED)', top + 222); L('$4.99', top + 222, '#3a2a6a', 44, 'right', rw / 2 - 40);
  L('TOTAL', top + 284); L('$4.99', top + 284, '#3a2a6a', 44, 'right', rw / 2 - 40);
  L('- - - - - - - - - - - - - - - -', top + 330, '#8a8fa8', 36, 'center', 0);
  L('DATE: TOMORROW', top + 410, '#e23b4a', 66, 'center', 0);
  L('THANK YOU!', top + 500, '#3a2a6a', 44, 'center', 0);
  L('COME AGAIN YESTERDAY', top + 552, '#3a2a6a', 44, 'center', 0);
  g.fillStyle = '#3a2a6a'; for (let i = 0; i < 46; i++) { const w = 2 + Math.floor(hash(i + 2) * 3) * 2; g.fillRect(-200 + i * 9, top + 620, w, 110); }
  const ck = smooth(TL.CIRCLE - .05, TL.CIRCLE + .3, t);       // the red marker circle round the date
  if (ck > 0) { g.save(); g.strokeStyle = 'rgba(226,59,74,.9)'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.ellipse(0, top + 410, 268, 62, -.04, -2.6, -2.6 + TAU * 1.08 * ck); g.stroke(); g.restore(); }
  g.restore();
  // his hand holding the bottom right corner: a grey suit sleeve from the frame edge, a white cuff
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  const hx = 790, hy = 1290 + dy;
  tTube(g, [1260, 1820 + dy, 1050, 1480 + dy, hx + 60, hy + 70], 130, CU.suit, CU.suitS);
  tEllipse(g, hx + 40, hy + 46, 58, 52, CU.shirt, 4, -.7);
  tHand(g, hx, hy, 50, CU.skin, CU.skinS);
  tShape(g, CU.skin, gg => gg.ellipse(hx - 34, hy - 34, 18, 30, -.8, 0, TAU), 4);      // the thumb over the paper
  g.restore();
}
// ---------------------------------------------------------------- the over-the-shoulder foreground: the back of the customer (crisp)
function custBack(g, t) {
  const hx = 935, hy = 1300 + Math.sin(t * 1.6) * 4, sc = 2.85;
  g.save(); g.translate(hx, hy); g.scale(sc, sc);
  const sh = gg => { gg.moveTo(-175, 320); gg.bezierCurveTo(-175, 150, -112, 98, -32, 88); gg.lineTo(32, 88); gg.bezierCurveTo(112, 98, 175, 150, 175, 320); gg.closePath(); };
  tShape(g, CU.suit, gg => gg.rect(-22, 36, 44, 60), 3);       // the neck under the hair
  tShape(g, CU.skin, gg => gg.rect(-20, 30, 40, 64), 3); tShade(g, gg => gg.rect(-20, 30, 40, 64), CU.skinS, gg => gg.rect(-20, 30, 40, 18));
  tShape(g, CU.suit, sh, 3.4);
  tShade(g, sh, CU.suitS, gg => gg.rect(60, 80, 140, 260));
  tLine(g, [-120, 150, -96, 320], 2.4); tLine(g, [120, 150, 96, 320], 2.4);   // sleeve seams
  tShape(g, CU.shirt, gg => { gg.moveTo(-34, 92); gg.quadraticCurveTo(0, 70, 34, 92); gg.lineTo(30, 106); gg.quadraticCurveTo(0, 88, -30, 106); gg.closePath(); }, 2.6);
  tEllipse(g, -52, -2, 9, 15, CU.skin, 2.8); tEllipse(g, 52, -2, 9, 15, CU.skin, 2.8);
  const head = gg => gg.ellipse(0, -10, 52, 60, 0, 0, TAU);
  tShape(g, CU.hair, head, 3.4); tShade(g, head, CU.hairS, gg => gg.rect(18, -80, 50, 150));
  g.save(); g.beginPath(); head(g); g.clip(); g.strokeStyle = CU.hairS; g.lineWidth = 2.4; g.lineCap = 'round';
  for (let i = 0; i < 7; i++) { const x = -36 + i * 12; g.beginPath(); g.moveTo(x, -64); g.quadraticCurveTo(x + 6, -10, x - 2, 46); g.stroke(); } g.restore();
  tShape(g, null, head, 3.4);
  tCurve(g, 4, -64, 16, -96, 28, -76, 5, CU.hair); tCurve(g, 4, -64, 16, -96, 28, -76, 1.6, TOON.ink);    // the cowlick
  tCurve(g, -20, -66, -30, -86, -16, -82, 4, CU.hair);
  g.restore();
}
SHOT2.fx('PIP_OTS', CAM.PIP_OTS, { fg: (g, t) => custBack(g, t), blur: 2 });

// ---------------------------------------------------------------- light: emitters for the bloom, the cool top rim and the key falloff
const EM = document.createElement('canvas'); EM.width = W / 2; EM.height = H / 2; const em = EM.getContext('2d');
function emitters(cam, t, hide) {
  em.setTransform(1, 0, 0, 1, 0, 0); em.clearRect(0, 0, EM.width, EM.height);
  const far = plane(cam, ZD.far), mid = plane(cam, ZD.mid), cast = plane(cam, 0);
  const at = (P) => em.setTransform(P.Z / 2, 0, 0, P.Z / 2, P.ex / 2, P.ey / 2);
  at(far); em.fillStyle = '#fff6d6'; for (const x of [120, 760]) { em.beginPath(); em.roundRect(x, 118, 200, 18, 9); em.fill(); }
  at(mid); lightsPath(t).forEach((p, i) => { if (i % 9 === 0) return; em.fillStyle = BULB[i % 5]; em.beginPath(); em.arc(p[0], p[1] + 12, 11, 0, TAU); em.fill(); });
  at(cast);
  em.fillStyle = '#ff6f8a'; em.beginPath(); em.arc(MG.x + 6 * mu, MAGSF, 22 * mu, 0, TAU); em.fill();
  if (holoOn(t)) { em.globalAlpha = .3; em.fillStyle = '#7ef0ff'; em.fillRect(HOLO.x0, HOLO.y0, HOLO.x1 - HOLO.x0, HOLO.y1 - HOLO.y0); em.globalAlpha = 1; }
  if (pipHas(t) === 'fri' && !hide.has('PIP')) { em.globalAlpha = .5; em.fillStyle = '#ffd23f'; em.beginPath(); em.arc(PX, CT - (12 + 86 * .7) * u, 60, 0, TAU); em.fill(); em.globalAlpha = 1; }
  const fl = flashAt(t); if (fl > 0 && pipHas(t) !== 'tue') { em.globalAlpha = .7 * fl; em.fillStyle = '#fff6c0'; em.beginPath(); em.arc(JX, CT - 100 * JS, 70, 0, TAU); em.fill(); em.globalAlpha = 1; }
  const f = freeCloud(t); if (f && t >= TL.SETTLE - .05 && t < TL.SETTLE + .15) { em.fillStyle = '#fff6c0'; em.beginPath(); em.arc(f.x, f.y + 100, 90, 0, TAU); em.fill(); }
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
  const t = document.createElement('canvas'); t.width = t.height = 256; const g = t.getContext('2d'), im = g.createImageData(256, 256), r = mulberry32(2300 + i);
  for (let p = 0; p < im.data.length; p += 4) { const v = 128 + (r() - .5) * 120; im.data[p] = im.data[p + 1] = im.data[p + 2] = v; im.data[p + 3] = 255; }
  g.putImageData(im, 0, 0); return t;
});
function grain(g, t) {
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'overlay'; g.globalAlpha = .06;
  g.fillStyle = g.createPattern(GRAIN[Math.floor(t * 12) % 4], 'repeat'); g.fillRect(0, 0, W, H); g.restore();
}
// ---------------------------------------------------------------- frame
function drawScene(t) {
  shotAt(t); const cam = camAt(t), tq = ON2(t); k2Tick(tq);
  const hide = hidden(cam.sh);
  c.setTransform(1, 0, 0, 1, 0, 0); c.filter = 'none'; c.fillStyle = '#2a1858'; c.fillRect(0, 0, W, H);
  if (cam.n === 'JAR' || cam.n === 'RECEIPT') {               // the inserts draw their own backdrop
    if (cam.n === 'JAR') jarInsert(c, tq); else receiptInsert(c, tq);
    wipes(c, t); grain(c, t); return;
  }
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
  if (!hide.has('RAE')) { drawRae23(c, RX, CT + Math.sin(tq * 1.7 + 1) * 1.5, S, raeOpts(tq)); setPlane(c, P); raeLid(c, tq); }
  setPlane(c, P);
  if (!hide.has('PIP')) drawPip23(c, PX, CT, S, pipOpts(tq));
  setPlane(c, P);
  deskBell(c);
  counterJar(c, tq);
  if (!hide.has('CUST')) { const p = custPose(tq); drawCustK(c, p.x, p.y, S, custOpts(tq)); }
  setPlane(c, P);
  c.setTransform(P.Z, 0, 0, P.Z, P.ex, P.ey);
  tShape(c, TOON.orange, gg => gg.rect(-420, CT, 420, 40), 5); tShape(c, TOON.orange, gg => gg.rect(W, CT, 420, 40), 5);
  c.fillStyle = '#3a2470'; c.fillRect(-420, CT + 42, 420, H); c.fillRect(W, CT + 42, 420, H);
  c.drawImage(STATIC.front, 0, CT);
  counterDressing(c, tq);
  drawFreeCloud(c, tq);
  flyingLids(c, tq);
  const fg = plane(cam, ZD.fg);
  if (fg && !FG_OFF.has(cam.n)) { const L = k2Layer(SC, 3), lc = L.getContext('2d'); lc.setTransform(1, 0, 0, 1, 0, 0); lc.clearRect(0, 0, W, H); lc.filter = 'none'; setPlane(lc, fg); drawFG(lc, tq);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.filter = `blur(${Math.max(8, coc(cam, ZD.fg)).toFixed(1)}px)`; c.drawImage(L, 0, 0); c.restore(); }
  c.setTransform(1, 0, 0, 1, 0, 0);
  emitters(cam, tq, hide); bloom(c);
  wipes(c, t);
  grain(c, t);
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
  { type: 'jar_down', t: SLAM - .02, pan: -.1, g: .9 },                                            // frame 1: the slam
  { type: 'rain', t: SH('JAR')[1], pan: 0, g: .35, dur: SH('JAR')[2] - SH('JAR')[1] + .3 },         // the rain inside the jar
  { type: 'sizzle', t: TL.JARCUT + .25, pan: 0, g: .5 },                                           // the lightning
  { type: 'thud', t: TL.BOSS + .02, pan: -.2, g: .3 },                                             // the boss pops up
  { type: 'page', t: TL.RECEIPT, pan: .1, g: .6 },                                                 // the receipt
  { type: 'stamp', t: TL.CIRCLE - .02, pan: 0, g: .35 },                                           // the circle round the date
  { type: 'whoosh', t: WIPES[0][0] - .15, pan: .2, g: .3 },                                        // the cloud across the lens
  { type: 'mags_servo', t: V.L7.t - .3, pan: 0, g: .6 },
  { type: 'holo', t: V.L7.t - .1, pan: .3, g: .5 },
  { type: 'stamp', t: w2('L7', 'valid') + .1, pan: .3, g: .6 },                                    // VALID: YESTERDAY
  { type: 'jar', t: TL.TWIST, pan: -.3, g: .5 },                                                   // the twist
  { type: 'tooth', t: TL.POP, pan: -.3, g: .8 },                                                   // the lid pops
  { type: 'whoosh', t: TL.POP + .1, pan: 0, g: .45 },                                              // the cloud gets out
  { type: 'sizzle', t: TL.SETTLE - .05, pan: .2, g: .55 },                                         // lightning over his head
  { type: 'rain', t: TL.SETTLE - .1, pan: .2, g: .45, dur: TL.SUCK - TL.SETTLE + .5 },             // rain on him
  { type: 'whoosh', t: WIPES[1][0] - .15, pan: -.2, g: .3 },
  { type: 'whoosh', t: TL.TOSS, pan: .4, g: .45 },                                                 // the flick
  { type: 'suck', t: TL.SUCK, pan: -.1, g: .6 },                                                   // sucked back in
  { type: 'catch', t: TL.LIDON, pan: -.3, g: .7 },                                                 // the lid lands
  { type: 'sparkle', t: SH('PIP_CU2')[1] + .05, pan: -.2, g: .5 },                                 // Friday
  { type: 'sparkle', t: w2('L11', 'sparkly'), pan: -.2, g: .4 },
  { type: 'sip', t: endOf('L5') + .15, pan: .4, g: .3 },
  { type: 'jar_down', t: TL.MON1 - .02, pan: .1, g: .9 },                                          // two Mondays
  { type: 'jar_down', t: TL.MON2 - .02, pan: .3, g: .9 },
  { type: 'alarm_ring', t: TL.BUTTON, pan: .2, g: .8 },
  { type: 'sip', t: endOf('L13') + .25, pan: .4, g: .3 },
];

(async () => {
  try {
    await toonFonts('../channel/brand/fonts/');
    const vt = new FontFace('VT323', 'url(../channel/brand/fonts/vt323-400.woff2)'); await vt.load(); document.fonts.add(vt);
    buildStore(); FAR = buildFar();
    if (typeof lintShots === 'function') lintShots(TL.SHOTS, CAM);
    render(0);
    window.READY = true;
  } catch (e) { window.INIT_ERROR = String(e && e.stack || e); }
})();

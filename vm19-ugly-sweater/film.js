// Void Mart, episode 19: "Ugly Sweater" (length_test: current, 40-45 s). The office holiday ugly-sweater contest, night shift edition.
// Pip, in a red sweater with a real constellation on it: "Ugly sweater contest! Mine has two hundred real stars!" Rae, in a green
// sweater that just says NO: "Mine says no." "No to what?" "Yes." MAGS rings in the contest ("Totally optional! I'm taking names.")
// and a hologram list goes up: NAUGHTY LIST: RAE. Pip: "Pick me! Watch this!" She presses the big star on her chest; it shoots off,
// arcs over the counter and lands in Rae's coffee. Rae: "That was my coffee." MAGS: "And the winner is... me!" A red knit BOSS cozy
// drops onto his dome. "But you're the judge!" "And the judge loves it! Second place works Christmas Eve!" Pip, forced grin, tears:
// "Yay..." and the stars on her sweater slide into a frown. Rae: "That's why mine says no." She sips the glowing star coffee anyway.
// Script: channel/scripts/VM19_ugly_sweater.md. Look 2 (TL.LOOK = 2, TL.ACT). Set: the store counter (vmkit.js buildStore).
// Camera/lighting as VM18 (channel/CAMERA_LIGHTING.md): a pinhole camera with parallax over four depth planes (the back wall, the
// contest decorations, the cast at the counter, blurred ornaments in front), drawings on 2s under a camera that moves every frame,
// a cool top rim and a key falloff on the cast, contact shadows, bloom on the lights, a vignette and a fixed-seed grain.
// The sweaters are drawn through the rigs' opt-in o.outfit hook (toon.js); the sleeves take the sweater colour for the frame.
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
function w2(k, word) { const v = TL.W[k + ':' + word]; if (v == null) throw new Error('no word cue ' + k + ':' + word); return v; }

// ---------------------------------------------------------------- layout (store world, 1080 x 1920)
const S = 190, u = S / 100;
const PX = PIP.x, RX = RAE.x;                                 // Pip (left, 330) and Rae (right, 740), behind the counter
const MG = { x: MAGS.x, y: MAGS.y, s: MAGS.s }, mu = MG.s / 100;
const MAGSF = MG.y + 54 * mu;
function signText(g, s, x, y, size, col, align = 'center', lw = 8) {
  g.font = `400 ${size}px "Bungee"`; g.textAlign = align; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.lineWidth = lw; g.strokeStyle = TOON.ink; g.strokeText(s, x, y); g.fillStyle = col; g.fillText(s, x, y);
}
const SW = { red: '#d8303f', redS: '#a81f30', green: '#2f8a4a', greenS: '#216a37', cream: '#fbf3e0', gold: '#ffd23f', goldL: '#fff4b8' };

// ---------------------------------------------------------------- the pinhole camera: one world, four depth planes (as VM18)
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
// Frame 0: Pip's face big and frontal, beaming, beside Rae's deadpan; the constellation sweater in the middle of the frame.
const CAM = {
  OPEN: [505, 1060, 1.75, 1.79],                               // "Ugly sweater contest! ... two hundred real stars!" (two-shot, held)
  RAE_CU: [740, 1000, 2.5, 2.56],                             // "Mine says no." (the NO on her chest in frame)
  PIP_CU: [330, 1010, 2.5, 2.56],                             // "No to what?"
  RAE_MED: [690, 1010, 1.95, 1.95],                           // "Yes." (low angle, held)
  MAGS_CU: [620, 250, 2.6, 2.66],                             // MAGS rings in the contest; the NAUGHTY LIST hologram
  PIP_MED: [390, 1060, 1.9, 1.95],                            // "Pick me! Watch this!"
  STAR: [560, 1050, 1.3, 1.36],                               // the press, the star arcs over the counter into the mug (wide)
  MUG: [814, 1222, 3.6, 4.1],                                 // INSERT: the star fizzing in the coffee (push)
  RAE_MUG: [681, 990, 2.62, 2.68],                            // OVER PIP'S SHOULDER: "That was my coffee." (held)
  MAGS_WIN: [545, 262, 2.2, 2.26],                            // "And the winner is... me!" the BOSS cozy drops
  PIP_MED2: [410, 1060, 1.9, 1.94],                           // "But you're the judge!"
  MAGS_PUSH: [548, 236, 2.45, 3.1],                           // PUSH-IN on the punchline: "Second place works Christmas Eve!"
  PIP_CU2: [330, 1000, 2.7, 2.76],                            // "Yay..." forced grin, tears
  SWEATER: [330, 1186, 3.3, 3.5],                             // INSERT: the stars slide into a frown
  END: [545, 940, 1.5, 1.4],                                  // "That's why mine says no." and the sip; pull back for the card
};
CAM.STAR.k = [[TL.LAUNCH + .1, { x: 540, y: 1060, z: 1.3 }], [TL.SPLASH - .1, { x: 600, y: 1080, z: 1.38 }]];
CAM.END.k = [[V.L12.t + .2, { x: 545, y: 940, z: 1.5 }], [TL.BUTTON + .6, { x: 545, y: 930, z: 1.4 }]];
SHOT2.fx('RAE_MUG', CAM.RAE_MUG, { fg: (g, t) => otsPip(g, t), blur: 11 });
const shotOf = t => { for (const s of TL.SHOTS) if (t >= s[1] && t < s[2]) return s; return TL.SHOTS[TL.SHOTS.length - 1]; };
function camAt(t) {
  const sh = shotOf(t), n = sh[0], C = CAM[n], sk = (t - sh[1]) / Math.max(.01, sh[2] - sh[1]);
  if (C.k) {
    const [[ta, A], [tb, B]] = C.k, e = smooth(ta, tb, t);
    return { n, sh, x: lerp(A.x, B.x, e), y: lerp(A.y, B.y, e), z: lerp(A.z, B.z, e) };
  }
  return { n, sh, x: C[0], y: C[1], z: lerp(C[2], C[3], ease(clamp(sk))) };
}
// over Pip's shoulder (screen space, blurred): the back of her teal head and a red sweater shoulder, lower left
function otsPip(g) {
  g.save(); g.translate(120, 1470); g.scale(3.3, 3.3);
  tShape(g, SW.red, gg => { gg.moveTo(-150, 260); gg.bezierCurveTo(-150, 120, -90, 70, 0, 66); gg.bezierCurveTo(90, 70, 150, 120, 150, 260); gg.closePath(); }, 5);
  tShade(g, gg => { gg.moveTo(-150, 260); gg.bezierCurveTo(-150, 120, -90, 70, 0, 66); gg.bezierCurveTo(90, 70, 150, 120, 150, 260); gg.closePath(); }, '#fbf7ff', gg => { for (let x = -150; x < 150; x += 30) { gg.moveTo(x, 200); gg.lineTo(x + 15, 186); gg.lineTo(x + 30, 200); gg.lineTo(x + 15, 214); gg.closePath(); } });
  tShape(g, TOON.pip.hairS, gg => gg.ellipse(0, 0, 66, 76, 0, 0, 6.2832), 5);
  tShape(g, TOON.pip.hair, gg => gg.ellipse(-14, -10, 44, 52, -.3, 0, 6.2832), 0.01);
  drawStar(g, 40, -40, 16, TOON.pip.clip, 4);
  g.restore();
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
  if (hide.includes(2)) { g.fillStyle = '#4a2c8a'; g.fillRect(FARPAD + 488, 606, 104, 38); }      // STAFF ONLY
  if (!hide.includes(1)) {                                                                        // egg: this month's employee already wears the cozy
    g.save(); g.translate(FARPAD + 880, 300); g.scale(.9, .9); cozy(g, 0, 0, 1); g.restore();
  }
  return b;
}
const FAR_SIGNS = [[50, 320, 350, 424], [780, 250, 980, 470], [490, 610, 590, 640]];
const farCache = {};
const farFor = ok => { const hide = ok.map((v, i) => v ? -1 : i).filter(i => i >= 0), k = hide.join(','); return farCache[k] || (farCache[k] = buildFar(hide)); };

// ---------------------------------------------------------------- the contest decorations (mid plane): banner, string lights, garland
const BAN = { x: 535, y0: 520, w: 500, h: 124 };
const MID_SIGNS = [[BAN.x - BAN.w / 2 - 10, BAN.y0 - 30, BAN.x + BAN.w / 2 + 10, BAN.y0 + BAN.h + 14]];
const BULB = ['#ff4f5e', '#ffd23f', '#5fe36a', '#7ef0ff', '#ff9a3d'];
function lightsPath(t) {                                       // the string of lights: two swags across the store
  const pts = [], sw = Math.sin(t * 1.2) * 3;
  for (const [x0, x1, y, dip] of [[-80, 535, 420, 90], [535, 1160, 420, 90]]) for (let i = 0; i <= 8; i++) { const f = i / 8; pts.push([lerp(x0, x1, f), y + dip * 4 * f * (1 - f) + sw * f * (1 - f) * 4]); }
  return pts;
}
function drawMid(g, t, banner) {
  // garland swags under the ceiling
  for (const [x0, x1] of [[-80, 535], [535, 1160]]) {
    g.save(); g.lineCap = 'round'; g.strokeStyle = TOON.ink; g.lineWidth = 26; g.beginPath(); g.moveTo(x0, 300); g.quadraticCurveTo((x0 + x1) / 2, 420, x1, 300); g.stroke();
    g.strokeStyle = '#2f8a4a'; g.lineWidth = 18; g.stroke(); g.strokeStyle = '#4fb86a'; g.lineWidth = 6; g.setLineDash([8, 12]); g.stroke(); g.restore();
  }
  // string lights
  const P = lightsPath(t);
  g.save(); g.strokeStyle = TOON.ink; g.lineWidth = 3; g.beginPath(); P.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); g.restore();
  P.forEach((p, i) => { if (i % 9 === 0) return; tShape(g, BULB[i % 5], gg => gg.ellipse(p[0], p[1] + 12, 8, 12, 0, 0, 6.2832), 2.6); tShape(g, '#5b5f78', gg => gg.rect(p[0] - 5, p[1] - 2, 10, 6), 2); });
  if (!banner) return;
  // the banner: a knitted red banner with a white zigzag hem, two rows of lettering
  const x0 = BAN.x - BAN.w / 2, y0 = BAN.y0;
  tLine(g, [x0 + 20, y0, x0 - 10, y0 - 120], 3); tLine(g, [x0 + BAN.w - 20, y0, x0 + BAN.w + 10, y0 - 120], 3);
  const ban = gg => { gg.moveTo(x0, y0); gg.lineTo(x0 + BAN.w, y0); gg.lineTo(x0 + BAN.w, y0 + BAN.h); for (let x = x0 + BAN.w; x > x0; x -= 25) gg.lineTo(x - 12.5, y0 + BAN.h + 12), gg.lineTo(x - 25, y0 + BAN.h); gg.closePath(); };
  tShape(g, SW.red, ban, 4);
  tShade(g, ban, '#fbf7ff', gg => { for (let x = x0; x < x0 + BAN.w; x += 25) { gg.moveTo(x, y0 + 14); gg.lineTo(x + 12.5, y0 + 4); gg.lineTo(x + 25, y0 + 14); gg.lineTo(x + 12.5, y0 + 24); gg.closePath(); } });
  signText(g, 'UGLY SWEATER', BAN.x, y0 + 52, 44, '#ffffff', 'center', 8);
  signText(g, 'CONTEST', BAN.x, y0 + 98, 36, SW.gold, 'center', 7);
}

// ---------------------------------------------------------------- the counter front (cast plane): a felt holiday tablecloth
function drawFront(g) {
  tShape(g, TOON.orange, gg => gg.rect(-420, CT, 420, 40), 5); tShape(g, TOON.orange, gg => gg.rect(W, CT, 420, 40), 5);
  g.fillStyle = '#3a2470'; g.fillRect(-420, CT + 42, 420, H); g.fillRect(W, CT + 42, 420, H);
  g.drawImage(STATIC.front, 0, CT);
  const y0 = CT + 40, y1 = CT + 640;
  const cloth = gg => { gg.moveTo(-430, y0); gg.lineTo(W + 430, y0); gg.lineTo(W + 430, y1); for (let x = W + 430; x > -430; x -= 60) gg.lineTo(x - 30, y1 + 22), gg.lineTo(x - 60, y1); gg.closePath(); };
  tShape(g, SW.cream, cloth, 4);
  tShade(g, cloth, '#f1e3c4', gg => { for (let x = -420; x < W + 420; x += 120) gg.rect(x, y0, 50, y1 - y0 + 30); });
  // knitted border: a red band with green and white zigzags
  tShade(g, cloth, SW.red, gg => gg.rect(-430, y0, W + 860, 64));
  tShade(g, cloth, '#fbf7ff', gg => { for (let x = -430; x < W + 430; x += 32) { gg.moveTo(x, y0 + 30); gg.lineTo(x + 16, y0 + 16); gg.lineTo(x + 32, y0 + 30); gg.lineTo(x + 16, y0 + 44); gg.closePath(); } });
  tShade(g, cloth, SW.green, gg => gg.rect(-430, y0 + 64, W + 860, 16));
  const r = mulberry32(19);
  for (let i = 0; i < 46; i++) { const x = -420 + r() * (W + 840), y = y0 + 110 + r() * (y1 - y0 - 130); snowflake(g, x, y, 9 + r() * 6, i % 3 ? '#e6d3ae' : '#f6b3b8'); }
}
function snowflake(g, x, y, r, col) {
  g.save(); g.strokeStyle = col; g.lineWidth = 3; g.lineCap = 'round';
  for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3; g.beginPath(); g.moveTo(x - Math.cos(a) * r, y - Math.sin(a) * r); g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); g.stroke(); }
  g.restore();
}

// ---------------------------------------------------------------- the sweaters (o.outfit: drawn over the torso, local rig units)
// Pip: red, white zigzag bands, a constellation of gold stars (Orion) plus a field of tiny ones, and one big star "button".
const ORION = [[-32, -90], [32, -86], [-10, -60], [0, -56], [10, -52], [22, -24], [-26, -20]];
const OLINES = [[0, 2], [1, 4], [2, 3], [3, 4], [2, 6], [4, 5]];
const FROWN = [[-18, -82], [18, -82], [-13, -44], [0, -50], [13, -44], [26, -26], [-26, -26]];   // the same seven stars: two eyes and a frown
const FLINES = [[6, 2], [2, 3], [3, 4], [4, 5]];
const DOTS = (() => { const r = mulberry32(1919), d = []; while (d.length < 46) { const x = -46 + r() * 92, y = -104 + r() * 100; if (Math.abs(x) < 50 - (y < -96 ? 8 : 0)) d.push([x, y, r() * 6]); } return d; })();
const BIG = { x: 0, y: -84, r: 14 };
function sweaterStar(g, x, y, r, a = 1, glow = 6) {
  g.save(); g.globalAlpha = a; g.shadowColor = SW.gold; g.shadowBlur = glow;
  drawStar(g, x, y, r, SW.gold, Math.max(1.6, r * .22)); g.restore();
  g.fillStyle = SW.goldL; g.globalAlpha = a; g.beginPath(); g.arc(x - r * .12, y - r * .1, r * .22, 0, 6.2832); g.fill(); g.globalAlpha = 1;
}
function pipSweater(g, torso, o) {
  const t = o.t19 || 0, fr = o.frown || 0;
  tShape(g, SW.red, torso);
  tShade(g, torso, SW.redS, gg => gg.rect(24, -120, 40, 130));
  tShade(g, torso, '#fbf7ff', gg => { for (let x = -60; x < 60; x += 16) { gg.moveTo(x, -10); gg.lineTo(x + 8, -18); gg.lineTo(x + 16, -10); gg.lineTo(x + 8, -2); gg.closePath(); } });
  tShade(g, torso, '#fbf7ff', gg => gg.rect(-60, -24, 120, 4));
  // the field of tiny stars ("two hundred")
  for (const [x, y, ph] of DOTS) { const k = .5 + .5 * Math.sin(t * 5 + ph * 3); g.fillStyle = `rgba(255,244,184,${(.55 + .45 * k) * (1 - .55 * fr)})`; g.beginPath(); g.arc(x, y, 1.3 + k * 1.1, 0, 6.2832); g.fill(); }
  const pos = ORION.map((p, i) => { const e = ease(clamp(fr * 1.4 - i * .06)); return [lerp(p[0], FROWN[i][0], e), lerp(p[1], FROWN[i][1], e)]; });
  g.save(); g.strokeStyle = 'rgba(255,230,140,.75)'; g.lineWidth = 1.6; g.lineCap = 'round';
  g.globalAlpha = 1 - fr; for (const [a, b] of OLINES) { g.beginPath(); g.moveTo(pos[a][0], pos[a][1]); g.lineTo(pos[b][0], pos[b][1]); g.stroke(); }
  g.globalAlpha = fr; for (const [a, b] of FLINES) { g.beginPath(); g.moveTo(pos[a][0], pos[a][1]); g.lineTo(pos[b][0], pos[b][1]); g.stroke(); }
  g.restore();
  pos.forEach(([x, y], i) => sweaterStar(g, x, y, (i < 2 ? 6.2 : 5.2) * (1 + .5 * fr) * (.9 + .12 * Math.sin(t * 4 + i * 1.7)), 1, 6));
  if (o.bigStar) { const p = o.bigStar; sweaterStar(g, BIG.x, BIG.y, BIG.r * (p.s || 1), 1, 10 + 14 * (p.flash || 0)); }
  else { g.fillStyle = 'rgba(120,20,30,.5)'; g.beginPath(); g.arc(BIG.x, BIG.y, 5, 0, 6.2832); g.fill(); }   // where it was: a dark little hole in the knit
}
// Rae: green, a big knitted NO, a white zigzag hem and a few snowflakes
function raeSweater(g, torso) {
  tShape(g, SW.green, torso);
  tShade(g, torso, SW.greenS, gg => gg.rect(30, -170, 50, 180));
  tShade(g, torso, '#fbf7ff', gg => { for (let x = -70; x < 70; x += 18) { gg.moveTo(x, -34); gg.lineTo(x + 9, -43); gg.lineTo(x + 18, -34); gg.lineTo(x + 9, -25); gg.closePath(); } });
  tShade(g, torso, '#fbf7ff', gg => { for (let x = -70; x < 70; x += 18) { gg.moveTo(x, -146); gg.lineTo(x + 9, -152); gg.lineTo(x + 18, -146); gg.lineTo(x + 9, -140); gg.closePath(); } });
  snowflake(g, -44, -122, 7, '#d8f0dc'); snowflake(g, 44, -64, 7, '#d8f0dc'); snowflake(g, -44, -60, 6, '#d8f0dc');
  g.save(); g.font = '400 50px "Bungee"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.lineWidth = 7; g.strokeStyle = TOON.ink; g.strokeText('NO', 0, -92); g.fillStyle = '#fbf7ff'; g.fillText('NO', 0, -92);
  g.restore();
}
// MAGS's knit cozy (MAGS local units: dome top y 20): red, a white cuff, a pom-pom and BOSS across it
function cozy(g, dx, dy, sq) {
  g.save(); g.translate(dx, dy + 40); g.scale(1 + (1 - sq) * .6, sq); g.translate(0, -40);
  const hat = gg => { gg.moveTo(-56, 40); gg.bezierCurveTo(-58, -6, -30, -20, 0, -20); gg.bezierCurveTo(30, -20, 58, -6, 56, 40); gg.closePath(); };
  tShape(g, SW.red, hat, 3.4);
  tShade(g, hat, SW.redS, gg => gg.ellipse(36, 10, 26, 40, -.3, 0, 6.2832));
  tShape(g, '#fbf7ff', gg => gg.roundRect(-58, 28, 116, 16, 6), 3);
  g.save(); g.strokeStyle = '#d9d2e6'; g.lineWidth = 2; for (let x = -50; x <= 50; x += 8) { g.beginPath(); g.moveTo(x, 31); g.lineTo(x, 41); g.stroke(); } g.restore();
  tText(g, 'BOSS', 0, 9, 21, '#ffffff', '"Bungee"', 'center', 400);
  tShape(g, '#fbf7ff', gg => gg.arc(0, -26, 12, 0, 6.2832), 3);
  g.restore();
}

// ---------------------------------------------------------------- Pip: the rig in the sweater; the big star leaves at LAUNCH; tears at "Yay..."
function pip19(g, x, y, s, o) {
  drawPip2(g, x, y, s, o);
  if (!o.tears) return;
  g.save(); g.translate(x, y); g.scale(s / 100, s / 100);
  const L = o.l2 || {}, py = -128, ct = Math.cos(L.tilt || 0), st = Math.sin(L.tilt || 0);
  const head = (hx, hy) => [ct * hx - st * (hy - py) + (L.hx || 0), st * hx + ct * (hy - py) + (L.hy || 0) + py];
  for (const sx of [-1, 1]) {                                 // two streams down the cheeks, a drop falling off each
    const a = head(sx * 26, -164), b = head(sx * 31, -146), d = head(sx * 30, -136 + ((o.tears * 1.7) % 1) * 22);
    g.save(); g.lineCap = 'round'; g.strokeStyle = 'rgba(126,220,255,.9)'; g.lineWidth = 5; g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo(a[0] + sx * 6, (a[1] + b[1]) / 2, b[0], b[1]); g.stroke(); g.restore();
    tShape(g, '#9fe6ff', gg => gg.ellipse(d[0], d[1], 3.6, 5, 0, 0, 6.2832), 1.6);
  }
  g.restore();
}
K2CAST.pip19 = K2CAST.drawPip2;
const drawPip19 = k2Wrap('pip19', pip19);
const bigOn = t => t < TL.LAUNCH;
function pipOpts(t) {
  const o = { expr: 'grin', mouth: mouthFor('PIP', t), blink: blinkAt(3, t), look: 0, wave: true, wavePhase: null, outfit: pipSweater, t19: t, frown: 0 };
  if (bigOn(t)) o.bigStar = { s: 1, flash: t >= TL.PRESS - .05 ? smooth(TL.PRESS - .05, TL.LAUNCH, t) : 0 };
  if (t < w2('L1', 'mine') - .1) o.wavePhase = t * 6;                                     // "Ugly sweater contest!" (to us)
  else if (t < endOf('L1')) { o.look = .6; o.wavePhase = t * 4; }                          // "two hundred real stars!"
  if (t >= V.L2.t - .1 && t < V.L3.t) { o.look = 1.6; o.wavePhase = null; }               // at Rae's sweater
  if (t >= V.L3.t && t < V.L4.t) { o.look = 1.5; }
  if (t >= V.L4.t && t < V.L5.t - .3) { o.look = 1.5; o.expr = 'worried'; }              // "Yes."
  if (t >= V.L5.t - .3 && t < V.L6.t) { o.look = .8; o.expr = t >= TL.NAMES ? 'gasp' : 'grin'; }
  if (t >= V.L6.t && t < TL.PRESS - .25) { o.look = .4; o.expr = 'grin'; o.wavePhase = (t - V.L6.t) * 10; }   // "Pick me!"
  if (t >= TL.PRESS - .25 && t < TL.LAUNCH + .2) { o.hold = true; o.look = 0; o.expr = 'grin'; }               // presses the big star
  if (t >= TL.LAUNCH + .2 && t < TL.SPLASH) { o.look = 1.8; o.expr = 'gasp'; o.wave = false; }                 // watching it go
  if (t >= TL.SPLASH && t < V.L8.t) { o.look = 1.8; o.expr = 'sheepish'; o.wave = false; }                    // ... into the coffee
  if (t >= V.L8.t && t < TL.DROP) { o.look = .8; o.expr = 'grin'; o.wave = false; }                           // the winner is...
  if (t >= TL.DROP && t < V.L10.t) { o.look = .8; o.expr = t < V.L9.t ? 'gasp' : 'worried'; o.wave = false; }
  if (t >= V.L10.t && t < V.L11.t) { o.look = .8; o.expr = t >= w2('L10', 'second') ? 'sad' : 'worried'; o.wave = false; }
  if (t >= V.L11.t) { o.expr = 'grin'; o.look = 0; o.tears = 1 + (t - V.L11.t); o.sweat = true; o.wavePhase = (t - V.L11.t) * 5; }   // "Yay..." (forced)
  if (t >= TL.REARR - .2) { o.expr = 'sad'; o.look = 0; o.tears = 0; o.sweat = false; o.wave = undefined; o.armsDown = {}; o.handY = 98; }
  if (t >= TL.REARR) o.frown = smooth(TL.REARR, TL.REARR + 1.3, t);
  if (t >= V.L12.t) { o.look = 1.6; o.expr = 'sad'; }
  if (t >= TL.BUTTON) { o.look = 1.6; o.expr = 'sheepish'; }
  return o;
}

// ---------------------------------------------------------------- Rae: the rig in the NO sweater; her mug, and the star that lands in it
const mugAt = t => .55 * smooth(V.L7.t - .4, V.L7.t + .1, t) * (1 - smooth(endOf('L7') + .3, endOf('L7') + .7, t)) + smooth(TL.BUTTON - .1, TL.BUTTON + .45, t);
function rae19(g, x, y, s, o) {
  drawRae2(g, x, y, s, o);
  const t = o.t19; if (t < TL.SPLASH) return;
  g.save(); g.translate(x, y); g.scale(s / 100, s / 100);
  const mk = Math.min(1, Math.max(0, o.mug || 0)), me = mk * mk * (3 - 2 * mk), mx = 40 + (6 - 40) * me, my = -16 + (-176 + 16) * me;
  if (mk < .9) {                                              // the star, standing in the coffee (hidden by her face while she sips)
    const wob = Math.sin((t - TL.SPLASH) * 9) * .25 * Math.exp(-(t - TL.SPLASH) * 2);
    g.save(); g.translate(mx + 2, my - 30); g.rotate(.25 + wob); sweaterStar(g, 0, 0, 13, 1, 12); g.restore();
  }
  const k = t - TL.SPLASH;
  if (k < .6) {                                               // the splash
    for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * .42, v = 70 + (i % 3) * 18, px = mx + Math.cos(a) * v * k, py = my - 26 + Math.sin(a) * v * k + 260 * k * k;
      g.fillStyle = '#7a4a2a'; g.globalAlpha = 1 - k / .6; g.beginPath(); g.arc(px, py, 4.4, 0, 6.2832); g.fill(); g.globalAlpha = 1; }
  }
  if (mk < .9 && k < 3.2) for (let i = 0; i < 5; i++) {      // the fizz: sparkles rising out of the mug
    const f = ((k * .9 + i * .21) % 1), px = mx - 10 + i * 5 + Math.sin(k * 6 + i) * 4, py = my - 30 - f * 44;
    g.fillStyle = `rgba(255,244,184,${(1 - f) * (1 - k / 3.2)})`; g.beginPath(); g.arc(px, py, 2.6, 0, 6.2832); g.fill();
  }
  g.restore();
}
K2CAST.rae19 = K2CAST.drawRae2;
const drawRae19 = k2Wrap('rae19', rae19);
function raeOpts(t) {
  const o = { expr: 'deadpan', look: -1.4, blink: blinkAt(1, t), mouth: mouthFor('RAE', t), outfit: raeSweater, mug: mugAt(t), t19: t };
  if (t < V.L2.t - .1) o.look = -1.6;
  if (t >= V.L4.t && t < V.L5.t) o.expr = 'smirk';                                         // "Yes."
  if (t >= V.L5.t && t < TL.NAMES) { o.look = -.6; o.expr = 'sigh'; }                     // MAGS and the contest
  if (t >= TL.NAMES && t < V.L6.t) { o.look = -.6; o.expr = 'annoyed'; }
  if (t >= V.L6.t && t < TL.LAUNCH) o.look = -1.6;
  if (t >= TL.LAUNCH && t < TL.SPLASH) { o.look = -.4; o.expr = 'shocked'; }              // the star coming her way
  if (t >= TL.SPLASH && t < V.L8.t) { o.look = -1.6; o.expr = 'annoyed'; }               // "That was my coffee."
  if (t >= V.L8.t && t < V.L12.t) { o.look = -.6; o.expr = t >= TL.DROP ? 'sigh' : 'deadpan'; }
  if (t >= V.L11.t && t < V.L12.t) { o.look = -1.6; o.expr = 'deadpan'; }
  if (t >= V.L12.t) { o.look = -1.6; o.expr = 'smirk'; }
  if (t >= TL.BUTTON) { o.look = 0; o.expr = 'deadpan'; }
  return o;
}
const mugWorld = t => { const mk = clamp(mugAt(t)), me = mk * mk * (3 - 2 * mk); return { x: RX + (40 + (6 - 40) * me) * u, y: CT + (-16 + (-176 + 16) * me) * u }; };

// ---------------------------------------------------------------- MAGS, his cozy, and the NAUGHTY LIST hologram
function mags19(g, x, y, s, o) {
  drawMags(g, x, y, s, o);
  if (o.cozy == null) return;
  g.save(); g.translate(x, y); g.scale(s / 100, s / 100); cozy(g, 0, o.cozy.dy, o.cozy.sq); g.restore();
}
K2CAST.mags19 = { ...K2CAST.drawMags, box: [-90, -420, 90, 110] };
const drawMags19 = k2Wrap('mags19', mags19);
function cozyAt(t) {
  const a = TL.DROP - .42; if (t < a) return null;
  const k = clamp((t - a) / .42), dy = -320 * (1 - k * k);
  const b = t - TL.DROP, sq = b < 0 ? 1 : 1 - .22 * Math.exp(-b * 7) * Math.cos(b * 30);
  return { dy, sq };
}
function drawMagsHere(g, t) {
  tShape(g, '#3a2a6a', gg => gg.rect(MG.x - 8, -200, 16, MG.y + 204), 4);
  const glow = (t >= V.L5.t && t < endOf('L5') + .3) || (t >= TL.DROP && t < TL.DROP + .6) ? 70 : 26;
  drawMags19(g, MG.x, MG.y, MG.s, { talk: talkLevel('MAGS', t), glow, cozy: cozyAt(t) });
}
const HOLO = { x0: 636, y0: 176, x1: 790, y1: 304 };
function hologram(g, t) {
  const a = TL.NAMES - .15; if (t < a || t >= V.L6.t) return;
  const k = smooth(a, a + .2, t), x0 = HOLO.x0, y0 = HOLO.y0, w = HOLO.x1 - x0, h = HOLO.y1 - y0;
  g.save(); g.globalAlpha = k;
  g.fillStyle = 'rgba(255,42,58,.12)'; g.beginPath(); g.moveTo(MG.x + 20, MAGSF); g.lineTo(x0, y0); g.lineTo(x0, y0 + h); g.closePath(); g.fill();   // the projection beam
  g.fillStyle = 'rgba(40,10,30,.55)'; g.strokeStyle = '#ff6f7e'; g.lineWidth = 3; g.beginPath(); g.roundRect(x0, y0, w, h * k, 8); g.fill(); g.stroke();
  g.fillStyle = 'rgba(255,111,126,.12)'; for (let y = y0 + 4; y < y0 + h * k; y += 6) g.fillRect(x0 + 3, y, w - 6, 2);
  tText(g, 'NAUGHTY LIST', x0 + w / 2, y0 + 26, 19, '#ffd0d4', '"Bungee"', 'center', 400);
  tLine(g, [x0 + 14, y0 + 46, x0 + w - 14, y0 + 46], 2);
  const n = clamp((t - TL.NAMES) / .3);
  if (n > 0) { g.save(); g.beginPath(); g.rect(x0, y0 + 50, 22 + (w - 22) * n, 70); g.clip(); tText(g, '1. RAE', x0 + w / 2, y0 + 88, 34, '#ffffff', '"Bungee"', 'center', 400); g.restore(); }
  g.restore();
}

// ---------------------------------------------------------------- the shooting star: Pip's chest -> over the counter -> Rae's mug
const STAR0 = { x: PX + BIG.x * u, y: CT + BIG.y * u }, APEX = { x: 560, y: 640 };
function starPath(k) {
  const M = mugWorld(TL.SPLASH), E = { x: M.x + 4, y: M.y - 30 * u };
  const a = (1 - k) * (1 - k), b = 2 * k * (1 - k), d = k * k;
  return { x: a * STAR0.x + b * APEX.x + d * E.x, y: a * STAR0.y + b * APEX.y + d * E.y };
}
function flyingStar(g, t) {
  if (t < TL.LAUNCH || t >= TL.SPLASH) return;
  const k = (t - TL.LAUNCH) / (TL.SPLASH - TL.LAUNCH), e = k < .5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k);
  for (let i = 1; i <= 10; i++) {                             // the trail: fading sparkles along the path behind it
    const q = starPath(Math.max(0, e - i * .028)); g.fillStyle = `rgba(255,244,184,${(1 - i / 11) * .9})`;
    g.beginPath(); g.arc(q.x, q.y, 14 - i * 1.1, 0, 6.2832); g.fill();
  }
  const p = starPath(e);
  g.save(); g.translate(p.x, p.y); g.rotate(k * 9); sweaterStar(g, 0, 0, 40, 1, 24); g.restore();
}

// ---------------------------------------------------------------- foreground (blurred, nearest plane): ornaments, a gift, tinsel
function bauble(g, x, y, r, col) {
  tShape(g, '#c9c2d6', gg => gg.rect(x - r * .22, y - r * 1.12, r * .44, r * .22), 3);
  tShape(g, col, gg => gg.arc(x, y, r, 0, 6.2832), 4);
  g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(x - r * .38, y - r * .38, r * .18, r * .3, -.6, 0, 6.2832); g.fill();
}
function drawFG(g, t) {
  bauble(g, 150 + Math.sin(t * 1.2) * 5, 1450, 100, '#e23b4a');
  bauble(g, 380, 1560 + Math.sin(t * 1.1) * 4, 62, SW.gold);
  tShape(g, '#2f8a4a', gg => gg.rect(720, 1480, 200, 160), 5); tShape(g, '#e23b4a', gg => gg.rect(805, 1480, 30, 160), 3); tShape(g, '#e23b4a', gg => gg.rect(720, 1545, 200, 30), 3);
  bauble(g, 990 + Math.sin(t * 1.3 + 2) * 5, 1420, 80, '#7ef0ff');
}
// transitions through an object: a big ornament swings across the lens over the cut
const WIPES = [[TL.SHOTS.find(s => s[0] === 'MAGS_CU')[1], 1, '#e23b4a'], [TL.SHOTS.find(s => s[0] === 'MAGS_WIN')[1], 0, SW.gold]];
function wipes(g, t) {
  for (const [b, side, col] of WIPES) {
    const k = (t - (b - .2)) / .4; if (k < 0 || k > 1) continue;
    const x = side ? lerp(-500, 1580, k) : lerp(1580, -500, k), y = 960 + Math.sin(k * Math.PI) * 160;
    g.save(); g.filter = 'blur(14px)'; bauble(g, x, y, 470, col); g.restore();
  }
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
  em.fillStyle = '#ffe680';
  if (t < TL.LAUNCH) { em.beginPath(); em.arc(STAR0.x, STAR0.y, (t >= TL.PRESS ? 30 : 16), 0, 6.2832); em.fill(); }   // the big star (the K2 lean is ignored: the bloom is soft)
  if (t >= TL.LAUNCH && t < TL.SPLASH) { const k = (t - TL.LAUNCH) / (TL.SPLASH - TL.LAUNCH), e = k < .5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k), p = starPath(e); em.beginPath(); em.arc(p.x, p.y, 44, 0, 6.2832); em.fill(); }
  if (t >= TL.SPLASH && mugAt(t) < .6) { const m = mugWorld(t); em.beginPath(); em.arc(m.x + 4, m.y - 30 * u, 24, 0, 6.2832); em.fill(); }   // no glow over her face while she sips
  if (t >= TL.REARR) { const f = smooth(TL.REARR, TL.REARR + 1.3, t); for (const p of FROWN) { em.globalAlpha = .7 * f; em.beginPath(); em.arc(PX + p[0] * u, CT + p[1] * u, 9, 0, 6.2832); em.fill(); } em.globalAlpha = 1; }
}
function bloom(g) {
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'lighter';
  g.filter = 'blur(7px)'; g.globalAlpha = .28; g.drawImage(EM, 0, 0, W, H);
  g.filter = 'blur(20px)'; g.globalAlpha = .2; g.drawImage(EM, 0, 0, W, H);
  g.restore();
}
const _k2Shade = k2Shade;
k2Shade = function (L, rx, ry, rw, rh, u2, side) {          // + a cool top rim (about 5 px, soft) and a warm key on top (as VM18)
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
  const t = document.createElement('canvas'); t.width = t.height = 256; const g = t.getContext('2d'), im = g.createImageData(256, 256), r = mulberry32(1900 + i);
  for (let p = 0; p < im.data.length; p += 4) { const v = 128 + (r() - .5) * 120; im.data[p] = im.data[p + 1] = im.data[p + 2] = v; im.data[p + 3] = 255; }
  g.putImageData(im, 0, 0); return t;
});
function grain(g, t) {
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'overlay'; g.globalAlpha = .06;
  g.fillStyle = g.createPattern(GRAIN[Math.floor(t * 12) % 4], 'repeat'); g.fillRect(0, 0, W, H); g.restore();
}

// ---------------------------------------------------------------- signs are never cut by the frame edge (as VM18)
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
  const mid = plane(cam, ZD.mid), midOk = signsIn(cam.sh, ZD.mid, MID_SIGNS)[0];
  c.save(); setPlane(c, mid); c.filter = `blur(${Math.max(.6, coc(cam, ZD.mid)).toFixed(2)}px)`;
  drawMid(c, tq, midOk); c.restore();
  const P = plane(cam, 0); setPlane(c, P);
  if (K2.on) { K2.angle = 0; k2HookCtx(c); }
  const keep = [TOON.pip.shirt, TOON.pip.shirtS, TOON.rae.hood, TOON.rae.hoodS];
  TOON.pip.shirt = SW.red; TOON.pip.shirtS = SW.redS; TOON.rae.hood = SW.green; TOON.rae.hoodS = SW.greenS;   // sleeves in the sweater colour
  try {
    drawMagsHere(c, tq);
    hologram(c, tq);
    drawRae19(c, RX, CT + Math.sin(tq * 1.7 + 1) * 1.5, S, raeOpts(tq));
    drawPip19(c, PX, CT + Math.sin(tq * 2.1) * 2, S, pipOpts(tq));
  } finally { [TOON.pip.shirt, TOON.pip.shirtS, TOON.rae.hood, TOON.rae.hoodS] = keep; }
  drawFront(c);
  flyingStar(c, tq);
  const fg = plane(cam, ZD.fg);
  if (fg) { const L = k2Layer(SC, 3), lc = L.getContext('2d'); lc.setTransform(1, 0, 0, 1, 0, 0); lc.clearRect(0, 0, W, H); lc.filter = 'none'; setPlane(lc, fg); drawFG(lc, tq);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.filter = `blur(${Math.max(8, coc(cam, ZD.fg)).toFixed(1)}px)`; c.drawImage(L, 0, 0); c.restore(); }
  c.setTransform(1, 0, 0, 1, 0, 0);
  emitters(cam, tq); bloom(c);
  wipes(c, t);
  grain(c, t);
}
function render(t) { t = clamp(t, 0, DUR - 1e-3); drawScene(t); composeFrame(OUT, SC, t); endCard(OUT, t, 'vm'); }
window.render = render;

// ---------------------------------------------------------------- sound cues (natural sound: what we see)
window.EV = [
  { type: 'sparkle', t: .05, pan: -.3, g: .35 },                                                   // frame 1: the sweater twinkles
  { type: 'whoosh', t: WIPES[0][0] - .15, pan: .2, g: .3 },                                        // the ornament across the lens
  { type: 'bells', t: V.L5.t - .45, pan: 0, g: .8 },                                               // MAGS rings in the contest
  { type: 'sparkle', t: TL.NAMES, pan: .3, g: .4 },                                                // the hologram list
  { type: 'sparkle', t: TL.PRESS, pan: -.3, g: .6 },                                               // she presses the big star
  { type: 'whoosh', t: TL.LAUNCH, pan: 0 },                                                        // it shoots off
  { type: 'plop', t: TL.SPLASH, pan: .35 },                                                        // ... into the coffee
  { type: 'sparkle', t: TL.SPLASH + .1, pan: .35, g: .45 },
  { type: 'whoosh', t: WIPES[1][0] - .15, pan: 0, g: .3 },
  { type: 'flump', t: TL.DROP, pan: 0 },                                                           // the BOSS cozy lands
  { type: 'slide', t: TL.REARR, pan: -.2 },                                                        // the stars slide into a frown
  { type: 'sparkle', t: TL.BUTTON + .2, pan: .35, g: .5 },                                         // Rae sips the star coffee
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

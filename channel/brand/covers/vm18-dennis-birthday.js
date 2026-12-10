// Void Mart 18 "Dennis's Birthday": HE PAID FOR IT?! The party at the counter: Dennis, big, in the middle, crying happy tears
// under the cone hat, behind the cake of milk cartons with the glow stick planted in it; Pip, left, grinning, the horn at her
// mouth; Rae, right, deadpan, the glow stick's twin in her hand; MAGS's receipt ($42.00) curling down from the top right.
// (Dennis's party rig, the cone, the horn, the cartons and the stick are copied from vm18-dennis-birthday/film.js.)
function balloon(g, x, y, k, col, sx, sy) {                   // a balloon at (x, y), its string down to (sx, sy)
  g.save(); g.strokeStyle = 'rgba(251,247,255,.7)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y + 52 * k); g.quadraticCurveTo(x + 14, (y + sy) / 2, sx, sy); g.stroke(); g.restore();
  tShape(g, col, gg => gg.ellipse(x, y, 40 * k, 50 * k, 0, 0, 6.2832), 3.6 * k);
  tShape(g, col, gg => { gg.moveTo(x - 7 * k, y + 56 * k); gg.lineTo(x, y + 47 * k); gg.lineTo(x + 7 * k, y + 56 * k); gg.closePath(); }, 2.4 * k);
  g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(x - 14 * k, y - 18 * k, 7 * k, 13 * k, -.5, 0, 6.2832); g.fill();
}

function carton(g, x, yb) {
  const body = gg => gg.rect(x - 16, yb - 40, 32, 40);
  tShape(g, '#5aa9ff', gg => { gg.moveTo(x - 16, yb - 40); gg.lineTo(x - 8, yb - 54); gg.lineTo(x + 8, yb - 54); gg.lineTo(x + 16, yb - 40); gg.closePath(); }, 2.6);
  tShape(g, '#fbf7ff', body, 2.6); tShade(g, body, '#d9d6ea', gg => gg.rect(x + 6, yb - 42, 12, 44));
  tShape(g, '#5aa9ff', gg => gg.rect(x - 16, yb - 26, 32, 10), 1.6);
}

function glowStick(g, x, ya, yb, lit, bend = 0) {             // from (x, ya) to (x, yb); bend > 0 kinks it in the middle
  const mx = x + bend * 14, my = (ya + yb) / 2;
  g.save(); g.lineCap = 'round';
  g.strokeStyle = TOON.ink; g.lineWidth = 15; g.beginPath(); g.moveTo(x, ya); g.lineTo(mx, my); g.lineTo(x, yb); g.stroke();
  g.strokeStyle = lit ? '#b8ff5a' : '#d8e8c8'; g.lineWidth = 9; g.stroke();
  if (lit) { g.strokeStyle = '#f4ffd8'; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 1, ya - 3); g.lineTo(mx - 1, my); g.stroke(); }
  g.restore();
}

function cone(g, x, y, k, rot = 0) {                          // the yellow caution cone (base centre at x, y; k = scale)
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(k, k);
  const body = gg => { gg.moveTo(-34, 0); gg.lineTo(-5, -112); gg.quadraticCurveTo(0, -119, 5, -112); gg.lineTo(34, 0); gg.closePath(); };
  tShape(g, '#ffd23f', body, 3.6);
  tShade(g, body, '#e3a817', gg => gg.rect(12, -130, 40, 140));
  tShade(g, body, '#2a1a3a', gg => { gg.rect(-40, -66, 80, 14); gg.rect(-40, -30, 80, 12); });
  tShape(g, null, body, 3.6);
  tShape(g, '#ffd23f', gg => gg.ellipse(0, 0, 42, 8, 0, 0, 6.2832), 3.2);
  g.restore();
}

function horn(g, mx, my, ang, un) {
  g.save(); g.translate(mx, my); g.rotate(ang);
  tShape(g, '#ffd23f', gg => gg.roundRect(-4, -5, 22, 10, 4), 2.6);
  const L = 20 + 92 * un, pts = [16, 0];
  for (let i = 1; i <= 12; i++) { const s = i / 12, d = 16 + L * s; pts.push(d, -Math.sin(s * Math.PI) * 6 * un); }
  if (un < .98) {                                              // the rest is still rolled up at the end
    const r = 6 + 9 * (1 - un), ex = pts[pts.length - 2];
    tShape(g, '#ff4fa3', gg => gg.arc(ex + r * .6, -r, r, 0, 6.2832), 2.6);
    g.save(); g.strokeStyle = '#ffd23f'; g.lineWidth = 2.4; g.beginPath(); g.arc(ex + r * .6, -r, r * .55, .3, 5.5); g.stroke(); g.restore();
  }
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  g.strokeStyle = TOON.ink; g.lineWidth = 15; g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); g.stroke();
  g.strokeStyle = '#ff4fa3'; g.lineWidth = 9; g.stroke();
  g.strokeStyle = '#ffd23f'; g.lineWidth = 9; g.setLineDash([6, 10]); g.stroke(); g.restore();
  if (un > .9) for (let i = 0; i < 3; i++) { const a = -.5 + i * .5; tLine(g, [pts[pts.length - 2] + 8 + Math.cos(a) * 6, Math.sin(a) * 10, pts[pts.length - 2] + 8 + Math.cos(a) * 20, Math.sin(a) * 26], 3); }   // toot lines
  g.restore();
}

function drawDennis18(g, x, y, s, o = {}) {
  const D = { body: '#8fd65a', bodyS: '#62ad38', belly: '#c6f29c', spot: '#6db33f', stache: '#7a4e2c', stacheS: '#5a3720', cap: '#e23b4a', capS: '#b52634', panel: '#fbf7ff' };
  const puff = o.puff || 0, blow = o.blow || 0;
  g.save(); g.translate(x, y); g.scale(s / 100, s / 100);
  g.save(); g.scale(1 + .07 * puff - .03 * blow, 1 + .04 * puff - .02 * blow);             // the inhale fills him out
  const topY = -268, look = o.look ?? 0, L = o.l2 || {};
  const hd = l2Head(g, o, -200);
  const eyes = [];
  for (const side of [-1, 1]) {
    const dr = (side < 0 ? o.droopL : o.droopR) || 0, a = side * dr * 2.25 + side * blow * .5;   // the blow flings the stalks back
    const rot = (px, py) => [side * 34 + Math.cos(a) * px - Math.sin(a) * py, topY + Math.sin(a) * px + Math.cos(a) * py];
    const p1 = rot(side * 6, -32), p2 = rot(side * 18, -66), pe = rot(side * 20, -76);
    eyes.push([pe[0], pe[1], side, dr, [side * 34, topY, p1[0], p1[1], p2[0], p2[1]]]);
  }
  l2End(g, hd);
  const body = gg => { gg.moveTo(-118, 2); gg.bezierCurveTo(-122, -90, -100, -190, -70, -246); gg.bezierCurveTo(-50, -284, 50, -284, 70, -246); gg.bezierCurveTo(100, -190, 122, -90, 118, 2); gg.closePath(); };
  // stubby arms at his sides (behind the body's edge), or up in joy
  const joy = o.joy || 0;
  tTube(g, [-104, -60, -112 - 18 * joy, -30 - 70 * joy, -104 - 26 * joy, -12 - 130 * joy], 24, D.body);
  tTube(g, [104, -60, 112 + 18 * joy, -30 - 70 * joy, 104 + 26 * joy, -12 - 130 * joy], 24, D.body, D.bodyS);
  tShape(g, D.body, body);
  tShade(g, body, D.bodyS, gg => { gg.moveTo(60, -270); gg.bezierCurveTo(100, -190, 112, -90, 100, 10); gg.lineTo(140, 10); gg.lineTo(140, -270); gg.closePath(); });
  tShade(g, body, D.belly, gg => gg.ellipse(-4, -70, 70, 110, 0, 0, 6.2832));
  for (const [px, py, r] of [[-82, -150, 9], [-92, -110, 6], [76, -176, 7], [88, -128, 10], [-60, -222, 6], [54, -236, 5]]) { g.fillStyle = D.spot; g.beginPath(); g.ellipse(px, py, r * 1.2, r, .3, 0, 6.2832); g.fill(); }
  tCurve(g, -96, -120, -92, -170, -68, -214, 4, 'rgba(255,255,255,.75)');
  tShape(g, null, body);
  const hd2 = l2Head(g, o, -200);
  // the cap, and on it (until he blows it off) the cone
  const crown = gg => { gg.moveTo(-46, -252); gg.bezierCurveTo(-46, -300, 46, -300, 46, -252); gg.closePath(); };
  tShape(g, D.cap, crown); tShade(g, crown, D.capS, gg => gg.rect(20, -300, 40, 60));
  tShape(g, D.panel, gg => { gg.moveTo(-24, -253); gg.bezierCurveTo(-24, -290, 24, -290, 24, -253); gg.closePath(); }, 3);
  tEllipse(g, 0, -269, 11, 11, TOON.orange, 3); tText(g, 'D', 0, -268, 15, TOON.white);
  tShape(g, D.capS, gg => { gg.moveTo(-54, -252); gg.quadraticCurveTo(0, -236, 54, -252); gg.quadraticCurveTo(0, -246, -54, -252); gg.closePath(); }, 3.6);
  if (o.cone) cone(g, 0, -284, 1.05, -.05);
  // cheeks when he holds his breath
  if (puff > .05) for (const sx of [-1, 1]) tShape(g, '#a6e472', gg => gg.ellipse(sx * 40, -184, 20 * puff + 6, 16 * puff + 5, 0, 0, 6.2832), 3);
  // the mouth: talking, blowing (an O), puffed shut, a happy grin, or flat/sad
  const ma = o.mouth && o.mouth.a > .06 ? o.mouth.a : 0, sad = o.sad || 0;
  if (blow > .1) tEllipse(g, 0, -176, 7 + 3 * blow, 8 + 4 * blow, '#3a1a20', 3.2);
  else if (puff > .3) tCurve(g, -8, -177, 0, -174, 8, -177, 3.8);
  else if (ma) tEllipse(g, 0, -176, 10 + ma * 6, 4 + ma * 12, '#3a1a20', 3.2);
  else if (o.happy) tShape(g, '#3a1a20', gg => { gg.moveTo(-18, -182); gg.quadraticCurveTo(0, -158, 18, -182); gg.closePath(); }, 3.2);
  else if (sad > .5 || o.squint) tCurve(g, -16, -172, 0, -180, 16, -172, 3.8);
  else tCurve(g, -16, -180, 0, -170, 16, -180, 3.8);
  const st = gg => { gg.moveTo(0, -206); gg.bezierCurveTo(-14, -220, -40, -214, -52, -196); gg.bezierCurveTo(-40, -200, -28, -196, -18, -190); gg.bezierCurveTo(-10, -186, -4, -190, 0, -194); gg.bezierCurveTo(4, -190, 10, -186, 18, -190); gg.bezierCurveTo(28, -196, 40, -200, 52, -196); gg.bezierCurveTo(40, -214, 14, -220, 0, -206); gg.closePath(); };
  g.save(); if (blow > .1) { g.translate(0, -200); g.scale(1, 1 + .25 * blow); g.translate(0, 200); }
  tShape(g, D.stache, st); tShade(g, st, D.stacheS, gg => gg.rect(-60, -200, 120, 14)); g.restore();
  // the stalks and eyes
  for (const [ex, ey, side, dr, tube] of eyes) {
    tTube(g, tube, 15, D.body, side > 0 ? D.bodyS : null);
    g.save(); g.translate(ex, ey);
    const shut = o.blink || puff > .5 || o.happy > 1;
    tEllipse(g, 0, 0, 17, 18, shut ? D.body : TOON.white, 3.6);
    if (shut) tCurve(g, -13, 2, 0, o.happy > 1 ? -6 : 8, 13, 2, 3.6);
    else {
      const pdy = 6 + dr * 5 - (o.up || 0) * 8;
      g.fillStyle = TOON.ink; g.beginPath(); g.arc(look * 5 - side * 2, pdy, 7.5, 0, 6.2832); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(look * 5 - side * 2 - 2.5, pdy - 3, 2.4, 0, 6.2832); g.fill();
      if (o.tears) { g.fillStyle = 'rgba(160,230,255,.75)'; g.beginPath(); g.ellipse(0, 12, 14, 5 * o.tears, 0, 0, Math.PI); g.fill(); }
    }
    if (sad > .5 || dr > .3) tLine(g, [-side * 14, -12, side * 12, -20], 3.6);
    else if (o.touched) tLine(g, [-side * 13, -20, side * 13, -13], 3.6);                 // brows up in the middle: moved
    else tCurve(g, -13, -13, 0, -22, 13, -13, 3.6);
    if (o.tears > .5) {                                                                     // tears down the stalks
      const k = (o.tearPh || 0) % 1;
      tShape(g, '#a8e8ff', gg => gg.ellipse(side * 6, 22 + k * 40, 5, 7, 0, 0, 6.2832), 2);
    }
    g.restore();
  }
  l2End(g, hd2);
  g.restore(); g.restore();
}

COVER['vm18-dennis-birthday'] = g => {
  const W = 1080, H = 1920;
  const wall = g.createLinearGradient(0, 0, 0, H); wall.addColorStop(0, '#24154f'); wall.addColorStop(.6, '#3a2270'); wall.addColorStop(1, '#2a1858');
  g.fillStyle = wall; g.fillRect(0, 0, W, H);
  // shelves of stock, soft, behind
  const COLS = ['#ff5f7e', '#ffd23f', '#5fe3cc', '#b9a6ff', '#ff9a3d', '#7ef0ff'];
  g.save(); g.globalAlpha = .55;
  for (const [x0, x1] of [[0, 300], [780, 1080]]) for (let r = 0; r < 4; r++) {
    const y = 820 + r * 170; g.fillStyle = '#4a3290'; g.fillRect(x0, y + 120, x1 - x0, 16);
    for (let x = x0 + 12, i = 0; x < x1 - 30; x += 44, i++) { g.fillStyle = COLS[(i + r * 2) % 6]; g.fillRect(x, y + 120 - 70 - (i % 3) * 14, 34, 70 + (i % 3) * 14); }
  }
  g.restore();
  // streamers along the top of the picture's middle
  for (const [y, col, ph] of [[760, '#ff4fa3', 0], [790, '#5fe3cc', 1.4], [820, '#ffd23f', 2.6]]) {
    g.save(); g.strokeStyle = TOON.ink; g.lineWidth = 15; g.beginPath(); for (let x = -20; x <= W + 20; x += 10) g.lineTo(x, y + Math.sin(x / 90 + ph) * 24 + (x - 540) * (x - 540) / 12000); g.stroke();
    g.strokeStyle = col; g.lineWidth = 9; g.stroke(); g.restore();
  }
  balloon(g, 110, 900, 1.6, '#ff5f7e', 150, 1300); balloon(g, 210, 820, 1.3, '#ffd23f', 170, 1300);
  balloon(g, 980, 880, 1.5, '#5fe3cc', 940, 1300); balloon(g, 880, 960, 1.2, '#b9a6ff', 930, 1300);
  // MAGS's receipt, curling down from the top right, the total on it
  g.save(); g.lineJoin = 'round'; const R = []; for (let y = 640; y <= 1240; y += 20) R.push([1010 - 60 * Math.sin((y - 640) / 600 * Math.PI / 2) + Math.sin(y / 60) * 8, y]);
  const rl = () => { g.beginPath(); g.moveTo(R[0][0], R[0][1]); for (const p of R) g.lineTo(p[0], p[1]); };
  rl(); g.strokeStyle = TOON.ink; g.lineWidth = 92; g.stroke(); rl(); g.strokeStyle = '#fbf7ff'; g.lineWidth = 80; g.stroke(); g.restore();
  // (the total, off the receipt's tail, below)
  // Dennis, big, centre: touched, happy tears, the cone on his cap
  drawDennis18(g, 540, 1880, 285, { look: 0, touched: true, tears: 1, tearPh: .35, cone: true, happy: 1, joy: .6 });
  // the cake of milk cartons with the glow stick planted in it, on the counter
  g.save(); g.translate(540, 1690); g.scale(2.1, 2.1);
  glowStick(g, 30, -190, -96, true);
  for (const [r, row] of [[-2, -1, 0, 1, 2], [-1.5, -.5, .5, 1.5], [-1, 0, 1]].entries()) for (const c of row) carton(g, c * 34, -r * 40);
  g.restore();
  // the counter and the pink party tablecloth
  tShape(g, TOON.orange, gg => gg.rect(-20, 1690, W + 40, 46), 6);
  const cloth = gg => { gg.moveTo(-20, 1734); gg.lineTo(W + 20, 1734); gg.lineTo(W + 20, H + 20); gg.lineTo(-20, H + 20); gg.closePath(); };
  tShape(g, '#ffd6ec', cloth, 5); tShade(g, cloth, '#f6bede', gg => { for (let x = 0; x < W; x += 120) gg.rect(x, 1734, 50, 200); });
  // Pip, left, grinning, the horn at her mouth (tooting)
  drawPip2(g, 190, 2010, 300, { expr: 'grin', look: 1.6, blink: 0 });
  horn(g, 214, 1578, -.32, 1);
  // Rae, right, deadpan, holding up the other glow stick
  drawRae2(g, 900, 2010, 300, { expr: 'deadpan', look: -1.6, blink: 0 });
  // the receipt's tail on the counter: $42.00
  g.save(); g.translate(860, 1010); g.rotate(-.08);
  tShape(g, '#fbf7ff', gg => gg.roundRect(-118, -54, 236, 108, 12), 6);
  g.font = '400 64px "Bungee"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#e23b4a'; g.fillText('$42.00', 0, 4);
  g.restore();
  coverSparkles(g, [[400, 1000, 18], [690, 960, 16], [60, 1600, 14]], '#fff6c8');
};

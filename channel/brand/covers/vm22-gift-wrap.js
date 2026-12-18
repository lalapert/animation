// Void Mart 22 "Gift Wrap": HE NEEDED SPACE. Pip, big at the right, gasping, leans back against the pull of a black hole
// at the left; the red striped gift wrap runs from his fists into it and spirals down. A small wrapped gift and a
// FREE GIFT WRAP card on the counter. (The hole and the paper are simplified from vm22-gift-wrap/film.js.)
const C22 = { red: '#e23b4a', redS: '#b52634', stripe: '#fff4f0', gold: '#f2c14e', goldS: '#d29a2a', goldStripe: '#fff6cf' };
function c22Stripes(g, path, col, x0, y0, x1, y1, gap, lw) {
  g.save(); g.beginPath(); path(g); g.clip(); g.strokeStyle = col; g.lineWidth = lw;
  for (let x = x0 - (y1 - y0); x < x1; x += gap) { g.beginPath(); g.moveTo(x, y1); g.lineTo(x + (y1 - y0), y0); g.stroke(); }
  g.restore();
}
function c22Disc(g, rx, ry, front) {
  const a0 = front ? 0 : Math.PI, a1 = front ? Math.PI : 2 * Math.PI;
  const ring = gg => { gg.ellipse(0, 0, rx, ry, 0, a0, a1); gg.ellipse(0, 0, rx * .58, ry * .58, 0, a1, a0, true); gg.closePath(); };
  const gr = g.createLinearGradient(-rx, 0, rx, 0); gr.addColorStop(0, '#ff5fa8'); gr.addColorStop(.5, '#ffb347'); gr.addColorStop(1, '#ff5fa8');
  tShape(g, gr, ring, 5);
  g.save(); g.beginPath(); ring(g); g.clip(); g.lineCap = 'round';
  for (let i = 0; i < 9; i++) { const a = i * .7 + .4, rr = .66 + .28 * ((i % 3) / 2); g.strokeStyle = i % 2 ? 'rgba(255,246,214,.85)' : 'rgba(255,120,80,.7)'; g.lineWidth = ry * .16; g.beginPath(); g.ellipse(0, 0, rx * rr, ry * rr, 0, a, a + .55); g.stroke(); }
  g.restore(); tShape(g, null, ring, 5);
}
function c22Hole(g, x, y, s) {
  const r = 62 * s, rx = 132 * s, ry = 34 * s;
  g.save(); g.translate(x, y);
  const gl = g.createRadialGradient(0, 0, r * .8, 0, 0, r * 3.6); gl.addColorStop(0, 'rgba(160,90,255,.55)'); gl.addColorStop(1, 'rgba(160,90,255,0)');
  g.fillStyle = gl; g.beginPath(); g.arc(0, 0, r * 3.6, 0, 6.2832); g.fill();
  g.rotate(-.16);
  c22Disc(g, rx, ry, false);
  for (let i = 0; i < 12; i++) {                                  // confetti spiralling in
    const ph = (i / 12 + .13) % 1, rr = (230 - 200 * ph) * s, a = i * 2.1 + ph * 7.5, k = (1 - ph) * s * 1.2;
    g.save(); g.translate(Math.cos(a) * rr, Math.sin(a) * rr * .5); g.rotate(a * 2);
    g.fillStyle = i % 3 === 0 ? '#ffd23f' : i % 3 === 1 ? C22.red : '#fff4f0'; g.fillRect(-7 * k, -4 * k, 14 * k, 8 * k); g.restore();
  }
  tEllipse(g, 0, 0, r, r, '#06030e', 6);
  const lg = g.createLinearGradient(-r, 0, r, 0); lg.addColorStop(0, 'rgba(255,95,168,.85)'); lg.addColorStop(.5, 'rgba(255,214,150,.95)'); lg.addColorStop(1, 'rgba(255,95,168,.85)');
  g.strokeStyle = lg; g.lineCap = 'round'; g.lineWidth = 9 * s; g.beginPath(); g.ellipse(0, 0, r * 1.22, r * 1.1, 0, Math.PI * 1.08, Math.PI * 1.92); g.stroke();
  g.lineWidth = 5 * s; g.beginPath(); g.ellipse(0, 0, r * 1.16, r * 1.06, 0, Math.PI * .15, Math.PI * .85); g.stroke();
  g.strokeStyle = 'rgba(255,224,170,.9)'; g.lineWidth = 4 * s; g.beginPath(); g.arc(0, 0, r + 5 * s, 0, 6.2832); g.stroke();
  c22Disc(g, rx, ry, true);
  g.restore();
}
function c22Ribbon(g, P0, C, H, R0, w) {                         // a strip from P0, bending through C into the hole H, spiralling down
  const a0 = Math.atan2(C.y - H.y, C.x - H.x), R = { x: H.x + Math.cos(a0) * R0, y: H.y + Math.sin(a0) * R0 * .55 }, pts = [];
  for (let i = 0; i <= 16; i++) { const f = i / 16, a = (1 - f) * (1 - f), b = 2 * f * (1 - f), d = f * f; pts.push([a * P0.x + b * C.x + d * R.x, a * P0.y + b * C.y + d * R.y, 1]); }
  for (let i = 1; i <= 20; i++) { const f = i / 20, an = a0 - f * 1.25 * 6.2832, rr = R0 * Math.pow(1 - f, 1.2); pts.push([H.x + Math.cos(an) * rr, H.y + Math.sin(an) * rr * .55, 1 - f]); }
  const L = [], Rr = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy) || 1;
    const ww = w * pts[i][2] * (1 + .14 * Math.sin(i * .9)) / 2;
    L.push([pts[i][0] - dy / n * ww, pts[i][1] + dx / n * ww]); Rr.push([pts[i][0] + dy / n * ww, pts[i][1] - dx / n * ww]);
  }
  const path = gg => { L.forEach((p, i) => i ? gg.lineTo(p[0], p[1]) : gg.moveTo(p[0], p[1])); for (let i = Rr.length - 1; i >= 0; i--) gg.lineTo(Rr[i][0], Rr[i][1]); gg.closePath(); };
  tShape(g, C22.red, path, 5); c22Stripes(g, path, C22.stripe, 0, 600, 1080, 1700, 44, 12); tShape(g, null, path, 5);
}
COVER['vm22-gift-wrap'] = g => {
  const W = 1080, H = 1920;
  const wall = g.createLinearGradient(0, 0, 0, H); wall.addColorStop(0, '#140a34'); wall.addColorStop(.55, '#2e1a64'); wall.addColorStop(1, '#22124c');
  g.fillStyle = wall; g.fillRect(0, 0, W, H);
  drawStars(g, W, 760, 40, 22);
  // shelves of stock, soft, at the right behind Pip
  const COLS = ['#ff5f7e', '#ffd23f', '#5fe3cc', '#b9a6ff', '#ff9a3d', '#7ef0ff'];
  g.save(); g.globalAlpha = .35;
  for (let r = 0; r < 5; r++) {
    const y = 820 + r * 170; g.fillStyle = '#4a3290'; g.fillRect(700, y + 120, 380, 16);
    for (let x = 716, i = 0; x < 1060; x += 46, i++) { g.fillStyle = COLS[(i + r * 2) % 6]; g.fillRect(x, y + 120 - 70 - (i % 3) * 14, 34, 70 + (i % 3) * 14); }
  }
  g.restore();
  const HOLE = { x: 270, y: 1030 }, s = 360, u = s / 100, px = 700, py = 1830, lean = .16;
  // the strip from the left end of Pip's roll into the hole (drawn first: it vanishes under the disc and the core)
  const ex = -58 * u, ey = -104 * u, hx = px + ex * Math.cos(lean) - ey * Math.sin(lean), hy = py + ex * Math.sin(lean) + ey * Math.cos(lean);
  c22Ribbon(g, { x: hx, y: hy }, { x: 420, y: 1330 }, HOLE, 120, 60);
  c22Hole(g, HOLE.x, HOLE.y, 1.45);
  // Pip, big, right: gasping, leaning back away from the hole, the roll in both fists
  g.save(); g.translate(px, py); g.rotate(lean); g.translate(-px, -py);
  drawPip2(g, px, py, s, { expr: 'gasp', look: -2, blink: 0, hold: true, sweat: true });
  g.save(); g.translate(px, py); g.scale(u, u);
  const roll = gg => gg.roundRect(-58, -118, 116, 28, 14);
  tShape(g, C22.red, roll, 3); c22Stripes(g, roll, C22.stripe, -58, -118, 58, -90, 22, 6); tShade(g, roll, C22.redS, gg => gg.rect(-58, -100, 116, 12)); tShape(g, null, roll, 3);
  for (const sx of [-1, 1]) tEllipse(g, sx * 58, -104, 6, 14, C22.redS, 2.6);
  tHand(g, 14, -104, 8.5, TOON.pip.skin, TOON.pip.skinS); tHand(g, -14, -104, 8.5, TOON.pip.skin, TOON.pip.skinS);
  g.restore();
  g.restore();
  // the counter in front, with a wrapped gift and the FREE GIFT WRAP card
  tShape(g, TOON.orange, gg => gg.rect(-20, 1810, W + 40, 40), 6);
  tShape(g, '#3a2470', gg => gg.rect(-20, 1848, W + 40, 100), 5);
  const gb = gg => gg.roundRect(110, 1700, 150, 112, 6);
  tShape(g, C22.gold, gb, 5); c22Stripes(g, gb, C22.goldStripe, 110, 1700, 260, 1812, 24, 6);
  tShape(g, C22.red, gg => gg.rect(173, 1700, 24, 112), 3); tShape(g, C22.red, gg => gg.rect(110, 1746, 150, 20), 3); tShape(g, null, gb, 5);
  for (const sx of [-1, 1]) tShape(g, '#ff4f5e', gg => gg.ellipse(185 + sx * 26, 1690, 26, 16, sx * .5, 0, 6.2832), 3);
  tEllipse(g, 185, 1694, 11, 10, '#c42a3a', 3);
  coverSparkles(g, [[110, 760, 24], [470, 820, 18], [80, 1400, 18], [480, 1300, 14]], '#fff6c8');
};

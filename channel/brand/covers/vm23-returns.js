// Void Mart 23 "Returns": DATED TOMORROW?! Pip, big at the right, gasping, holds the TUESDAY jar; the lid has popped off and
// the grumpy storm cloud bursts out over him, raining, a lightning bolt in front. A RETURNS card on the counter.
// (The jar and the cloud are simplified from vm23-returns/film.js.)
function c23Cloud(g, x, y, r, rainLen) {
  const P = [[-.62, .12, .5], [-.25, -.22, .6], [.28, -.16, .58], [.64, .14, .46], [0, .2, .62]];
  g.save(); g.lineCap = 'round'; g.strokeStyle = 'rgba(156,200,255,.95)'; g.lineWidth = r * .06;
  for (let i = 0; i < 11; i++) { const xx = x + (i / 10 - .5) * r * 1.5, yy = y + r * .5 + ((i * 37) % 60) / 60 * rainLen * .5; g.beginPath(); g.moveTo(xx, yy); g.lineTo(xx - r * .06, yy + r * .45); g.stroke(); }
  g.restore();
  g.save(); g.translate(x, y); g.lineJoin = 'round';
  g.strokeStyle = TOON.ink; g.lineWidth = r * .1 * 2; for (const [a, b, k] of P) { g.beginPath(); g.arc(a * r, b * r, k * r, 0, 6.2832); g.stroke(); }
  g.fillStyle = '#8a8fa8'; for (const [a, b, k] of P) { g.beginPath(); g.arc(a * r, b * r, k * r, 0, 6.2832); g.fill(); }
  g.fillStyle = '#6f7490'; g.beginPath(); g.ellipse(.1 * r, .42 * r, .85 * r, .2 * r, 0, 0, 6.2832); g.fill();
  g.fillStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.ellipse(-.3 * r, -.45 * r, .3 * r, .14 * r, -.3, 0, 6.2832); g.fill();
  g.strokeStyle = TOON.ink; g.fillStyle = TOON.ink; g.lineCap = 'round'; g.lineWidth = r * .07;
  for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(sx * .24 * r, .02 * r, .07 * r, .09 * r, 0, 0, 6.2832); g.fill(); g.beginPath(); g.moveTo(sx * .4 * r, -.18 * r); g.lineTo(sx * .1 * r, -.07 * r); g.stroke(); }
  g.beginPath(); g.moveTo(-.16 * r, .28 * r); g.quadraticCurveTo(0, .14 * r, .16 * r, .28 * r); g.stroke();
  g.restore();
}
function c23Bolt(g, pts, w) {
  g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
  g.strokeStyle = TOON.ink; g.lineWidth = w; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke();
  g.strokeStyle = '#ffe14d'; g.lineWidth = w * .55; g.stroke(); g.restore();
}
function c23JarPath(g) { g.moveTo(-44, -140); g.quadraticCurveTo(-52, -138, -52, -122); g.lineTo(-52, -12); g.quadraticCurveTo(-52, 0, -38, 0); g.lineTo(38, 0); g.quadraticCurveTo(52, 0, 52, -12); g.lineTo(52, -122); g.quadraticCurveTo(52, -138, 44, -140); g.closePath(); }
function c23Lid(g) {
  const lp = gg => gg.roundRect(-47, -158, 94, 21, 6);
  tShape(g, '#f2c14e', lp, 3.2); tShade(g, lp, '#d29a2a', gg => gg.rect(-47, -146, 94, 10));
  g.save(); g.strokeStyle = 'rgba(58,26,32,.45)'; g.lineWidth = 2; for (let x = -38; x <= 38; x += 9) { g.beginPath(); g.moveTo(x, -154); g.lineTo(x, -141); g.stroke(); } g.restore();
  tShape(g, null, lp, 3.2);
}
function c23Jar(g) {
  g.save(); g.beginPath(); c23JarPath(g); g.clip();
  const bg = g.createLinearGradient(0, -140, 0, 0); bg.addColorStop(0, '#5f6886'); bg.addColorStop(1, '#8a94b4');
  g.globalAlpha = .8; g.fillStyle = bg; g.fillRect(-60, -160, 120, 170); g.globalAlpha = 1;
  tShape(g, '#7d93c8', gg => gg.ellipse(0, -8, 40, 7, 0, 0, 6.2832), 2);
  g.fillStyle = 'rgba(156,200,255,.9)'; for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(-30 + i * 12, -100 + (i % 3) * 22, 2.5, 6, 0, 0, 6.2832); g.fill(); }
  g.restore();
  g.save(); g.globalAlpha = .55; g.strokeStyle = '#fff'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(-40, -118); g.lineTo(-40, -76); g.stroke(); g.restore();
  tShape(g, '#fff4dc', gg => gg.rect(-52, -64, 104, 40), 3);
  g.font = '400 16px "Bungee"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#4a63b8'; g.fillText('TUESDAY', 0, -43);
  tShape(g, null, c23JarPath, 3.4);
}
COVER['vm23-returns'] = g => {
  const W = 1080, H = 1920;
  const wall = g.createLinearGradient(0, 0, 0, H); wall.addColorStop(0, '#140a34'); wall.addColorStop(.55, '#2e1a64'); wall.addColorStop(1, '#22124c');
  g.fillStyle = wall; g.fillRect(0, 0, W, H);
  drawStars(g, W, 760, 40, 23);
  const COLS = ['#ff5f7e', '#ffd23f', '#5fe3cc', '#b9a6ff', '#ff9a3d', '#7ef0ff'];
  g.save(); g.globalAlpha = .3;
  for (let r = 0; r < 5; r++) {
    const y = 820 + r * 170; g.fillStyle = '#4a3290'; g.fillRect(0, y + 120, 300, 16);
    for (let x = 14, i = 0; x < 290; x += 46, i++) { g.fillStyle = COLS[(i + r * 2) % 6]; g.fillRect(x, y + 120 - 70 - (i % 3) * 14, 34, 70 + (i % 3) * 14); }
  }
  g.restore();
  // a cold storm glow behind the cloud
  const gl = g.createRadialGradient(330, 900, 60, 330, 900, 560); gl.addColorStop(0, 'rgba(126,180,255,.45)'); gl.addColorStop(1, 'rgba(126,180,255,0)');
  g.fillStyle = gl; g.fillRect(0, 300, W, 1300);
  const px = 660, py = 1830, s = 360, u = s / 100;
  // Pip, big, gasping, the jar in both hands
  drawPip2(g, px, py, s, { expr: 'gasp', look: -1.6, blink: 0, hold: true, sweat: true });
  g.save(); g.translate(px, py); g.scale(u, u);
  g.save(); g.translate(0, -2); g.scale(.95, .95); c23Jar(g); g.restore();
  tHand(g, 14, -104, 8.5, TOON.pip.skin, TOON.pip.skinS); tHand(g, -14, -104, 8.5, TOON.pip.skin, TOON.pip.skinS);
  g.restore();
  // the storm out of the jar, raining on him
  c23Cloud(g, 340, 900, 190, 520);
  c23Bolt(g, [[380, 1000], [420, 1090], [380, 1110], [430, 1230]], 22);
  // the lid, flying off
  g.save(); g.translate(170, 1240); g.rotate(-.6); g.scale(2.6, 2.6); g.translate(0, 148); c23Lid(g); g.restore();
  for (let i = 0; i < 3; i++) tLine(g, [250 + i * 30, 1300 + i * 22, 330 + i * 34, 1330 + i * 30], 5);
  // the counter in front, with the RETURNS card
  tShape(g, TOON.orange, gg => gg.rect(-20, 1810, W + 40, 40), 6);
  tShape(g, '#3a2470', gg => gg.rect(-20, 1848, W + 40, 100), 5);
  g.save(); g.translate(170, 1735); g.rotate(-.05);
  tShape(g, '#fbf7ff', gg => gg.roundRect(-130, -50, 260, 100, 12), 5);
  g.font = '400 44px "Bungee"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 6; g.strokeStyle = TOON.ink; g.strokeText('RETURNS', 0, 2); g.fillStyle = '#e23b4a'; g.fillText('RETURNS', 0, 2);
  g.restore();
  coverSparkles(g, [[120, 760, 20], [980, 820, 18], [960, 1250, 14]], '#fff6c8');
};

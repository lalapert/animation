// Void Mart 21 "Shift Swap": WHICH ONE IS RAE? The same face twice, side by side and the same size: happy Rae from another
// universe at the left (pink hoodie, star clip, sparkles, a huge beam, the SHIFT SWAP clipboard) with her rainbow portal
// behind her; our Rae at the right, deadpan, mug up. (The portal and the clipboard are copied from vm21-shift-swap/film.js.)
const C21 = { hood: '#ff7fc0', hoodS: '#dc5c9e', y: '#ffd23f', yS: '#f0b52a', paper: '#fffaf0', pink: '#ff3f8f' };
const C21RAIN = ['#ff4f9a', '#ffb13d', '#ffe14d', '#5fe3a0', '#5fc8ff', '#a77bff'];
function c21Portal(g, x, y, r) {
  g.save(); g.translate(x, y);
  g.save(); g.globalAlpha = .35; g.filter = 'blur(30px)'; g.fillStyle = '#ff7fc0'; g.beginPath(); g.ellipse(0, 0, r * 1.2, r * 1.5, 0, 0, 6.2832); g.fill(); g.restore();
  tShape(g, '#1a0c3a', gg => gg.ellipse(0, 0, r + 12, r * 1.3 + 12, 0, 0, 6.2832), 6);
  C21RAIN.forEach((col, i) => { const f = 1 - i / 6; g.fillStyle = col; g.beginPath(); g.ellipse(0, 0, r * f, r * 1.3 * f, 0, 0, 6.2832); g.fill(); });
  g.save(); g.beginPath(); g.ellipse(0, 0, r, r * 1.3, 0, 0, 6.2832); g.clip();
  g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 10; g.lineCap = 'round';
  for (let a = 0; a < 4; a++) { g.beginPath(); for (let s = 0; s <= 1.001; s += .05) { const an = .7 + a * 1.5708 + s * 4.2; const px = Math.cos(an) * r * s, py = Math.sin(an) * r * 1.3 * s; s ? g.lineTo(px, py) : g.moveTo(px, py); } g.stroke(); }
  g.restore();
  g.fillStyle = '#fff6fb'; g.beginPath(); g.ellipse(0, 0, r * .16, r * .21, 0, 0, 6.2832); g.fill();
  g.restore();
}
function c21Outfit(g) {                                         // the vest, RAE :) on the tag, and the SHIFT SWAP clipboard
  const vl = gg => { gg.moveTo(-54, 2); gg.lineTo(-57, -102); gg.bezierCurveTo(-56, -132, -42, -142, -28, -148); gg.lineTo(-12, -104); gg.lineTo(-14, 2); gg.closePath(); };
  const vr = gg => { gg.moveTo(54, 2); gg.lineTo(57, -102); gg.bezierCurveTo(56, -132, 42, -142, 28, -148); gg.lineTo(12, -104); gg.lineTo(14, 2); gg.closePath(); };
  tShape(g, TOON.orange, vl); tShape(g, TOON.orange, vr); tShade(g, vr, TOON.orangeS, gg => gg.rect(38, -160, 30, 170));
  g.save(); g.translate(0, -70); g.rotate(-.05);
  const w = 112, h = 126, b = gg => gg.roundRect(-w / 2, -h / 2, w, h, 6);
  tShape(g, C21.y, b, 3.2); tShade(g, b, C21.yS, gg => gg.rect(w * .3, -h / 2, w * .2, h));
  tShape(g, C21.paper, gg => gg.rect(-w / 2 + 7, -h / 2 + 12, w - 14, h - 19), 2.4);
  tShape(g, '#9aa0b8', gg => gg.roundRect(-w * .2, -h / 2 - 5, w * .4, 14, 4), 2.6);
  g.font = '400 27px "Bungee"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = C21.pink;
  g.fillText('SHIFT', 0, -14); g.fillText('SWAP', 0, 16);
  g.restore();
}
COVER['vm21-shift-swap'] = g => {
  const W = 1080, H = 1920;
  const wall = g.createLinearGradient(0, 0, 0, H); wall.addColorStop(0, '#1e1246'); wall.addColorStop(.55, '#3a2270'); wall.addColorStop(1, '#2a1858');
  g.fillStyle = wall; g.fillRect(0, 0, W, H);
  // shelves of stock, soft, at the right behind our Rae
  const COLS = ['#ff5f7e', '#ffd23f', '#5fe3cc', '#b9a6ff', '#ff9a3d', '#7ef0ff'];
  g.save(); g.globalAlpha = .4;
  for (let r = 0; r < 5; r++) {
    const y = 820 + r * 170; g.fillStyle = '#4a3290'; g.fillRect(620, y + 120, 460, 16);
    for (let x = 640, i = 0; x < 1060; x += 46, i++) { g.fillStyle = COLS[(i + r * 2) % 6]; g.fillRect(x, y + 120 - 70 - (i % 3) * 14, 34, 70 + (i % 3) * 14); }
  }
  g.restore();
  c21Portal(g, 300, 1060, 270);
  // our Rae, right: deadpan, mug up
  drawRae2(g, 800, 1830, 300, { expr: 'deadpan', look: -1.4, blink: 0, mug: .45 });
  // happy Rae, left: the same face, beaming, pink hoodie, star clip
  const keep = TOON.rae; TOON.rae = Object.assign({}, keep, { hood: C21.hood, hoodS: C21.hoodS });
  try { drawRae2(g, 300, 1830, 300, { expr: 'beam', look: 1.2, blink: 0, scanner: false, outfit: c21Outfit, reachL: { x: -50, y: -16 }, reachR: { x: 50, y: -16 } }); }
  finally { TOON.rae = keep; }
  drawStar(g, 300 - 30 * 3, 1830 - 282 * 3, 34, '#ffe14d', 5);
  // the counter in front
  tShape(g, TOON.orange, gg => gg.rect(-20, 1810, W + 40, 40), 6);
  tShape(g, '#3a2470', gg => gg.rect(-20, 1848, W + 40, 100), 5);
  coverSparkles(g, [[90, 900, 30], [560, 860, 24], [80, 1350, 22], [540, 1250, 18]], '#fff6c8');
};

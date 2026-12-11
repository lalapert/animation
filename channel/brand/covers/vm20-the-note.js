// Void Mart 20 "The Note": PIP'S SECRET FAN?! Pip, big, in the middle, crying happy tears and grinning, clutching the yellow
// sticky note YOU'RE DOING GREAT. to her chest; Rae, small, behind at the right, deadpan, mug in hand; the STAFF ONLY door
// behind them with its dark hatch. (The note and the door are copied from vm20-the-note/film.js.)
const C20 = { y: '#ffe14d', yS: '#f2c42e', yL: '#fff3a6', ink: '#26205a' };
function c20Note(g, x, y, w, h, a, lines, size, ty = .06) {
  g.save(); g.translate(x, y); g.rotate(a);
  g.fillStyle = 'rgba(20,8,40,.3)'; g.beginPath(); g.roundRect(-w / 2 + w * .04, -h / 2 + h * .06, w, h, w * .03); g.fill();
  const body = gg => { gg.moveTo(-w / 2, -h / 2); gg.lineTo(w / 2, -h / 2); gg.lineTo(w / 2, h / 2 - h * .07); gg.lineTo(w / 2 - w * .09, h / 2); gg.lineTo(-w / 2, h / 2); gg.closePath(); };
  tShape(g, C20.y, body, Math.max(1.6, w * .035));
  tShade(g, body, C20.yS, gg => gg.rect(-w / 2, -h / 2, w, h * .16));
  tShade(g, body, C20.yL, gg => gg.rect(-w / 2, h * .2, w * .12, h * .3));
  g.font = `600 ${size}px "Fredoka"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = C20.ink;
  const lh = size * 1.08, y0 = h * ty - (lines.length - 1) * lh / 2;
  lines.forEach((s, i) => g.fillText(s, 0, y0 + i * lh));
  g.restore();
}
function c20Outfit(g) {                                         // the vest and name tag, and the note held at the chest
  tShape(g, TOON.orange, gg => { gg.moveTo(-62, 2); gg.lineTo(-66, -76); gg.bezierCurveTo(-66, -100, -50, -110, -30, -114); gg.lineTo(-9, -78); gg.lineTo(-11, 2); gg.closePath(); });
  const vr = gg => { gg.moveTo(62, 2); gg.lineTo(66, -76); gg.bezierCurveTo(66, -100, 50, -110, 30, -114); gg.lineTo(9, -78); gg.lineTo(11, 2); gg.closePath(); };
  tShape(g, TOON.orange, vr); tShade(g, vr, TOON.orangeS, gg => gg.rect(44, -120, 30, 130));
  c20Note(g, 0, -58, 108, 96, -.03, ["YOU'RE", 'DOING', 'GREAT.'], 20, .15);
}

COVER['vm20-the-note'] = g => {
  const W = 1080, H = 1920;
  const wall = g.createLinearGradient(0, 0, 0, H); wall.addColorStop(0, '#1e1246'); wall.addColorStop(.55, '#3a2270'); wall.addColorStop(1, '#2a1858');
  g.fillStyle = wall; g.fillRect(0, 0, W, H);
  // shelves of stock, soft, at the left
  const COLS = ['#ff5f7e', '#ffd23f', '#5fe3cc', '#b9a6ff', '#ff9a3d', '#7ef0ff'];
  g.save(); g.globalAlpha = .45;
  for (let r = 0; r < 5; r++) {
    const y = 820 + r * 170; g.fillStyle = '#4a3290'; g.fillRect(0, y + 120, 240, 16);
    for (let x = 12, i = 0; x < 210; x += 44, i++) { g.fillStyle = COLS[(i + r * 2) % 6]; g.fillRect(x, y + 120 - 70 - (i % 3) * 14, 34, 70 + (i % 3) * 14); }
  }
  g.restore();
  // the STAFF ONLY door, right, with its dark hatch and a warm crack of light
  tShape(g, '#24124a', gg => gg.rect(740, 760, 360, 1200), 5);
  tShape(g, '#5b3aa6', gg => gg.rect(764, 784, 330, 1200), 5);
  tShape(g, '#ff9a3d', gg => gg.roundRect(784, 812, 290, 80, 10), 4);
  tText(g, 'STAFF ONLY', 929, 853, 38, '#fff4d8', '"Bungee"', 'center', 400);
  tShape(g, '#160a30', gg => gg.roundRect(850, 950, 160, 56, 8), 4);
  g.save(); g.globalAlpha = .9; g.fillStyle = '#ffd98a'; g.fillRect(860, 990, 140, 8); g.restore();
  // Rae, small, behind at the right: deadpan, mug up
  drawRae2(g, 900, 1830, 230, { expr: 'deadpan', look: -1.6, blink: 0, mug: .55 });
  // Pip, big, centre-left: happy tears, a huge grin, the note clutched to her chest
  const s = 380, u = s / 100, px = 470, py = 1820;
  drawPip2(g, px, py, s, { expr: 'grin', look: 0, blink: 0, hold: true, outfit: c20Outfit });
  coverTears(g, [[px - 18 * u, py - 166 * u, -1], [px + 18 * u, py - 166 * u, 1]], u);
  // the counter in front
  tShape(g, TOON.orange, gg => gg.rect(-20, 1810, W + 40, 40), 6);
  tShape(g, '#3a2470', gg => gg.rect(-20, 1848, W + 40, 100), 5);
  coverSparkles(g, [[150, 960, 18], [760, 1180, 14], [120, 1300, 12]], '#fff6c8');
};

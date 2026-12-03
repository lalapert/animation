// Void Mart 15 "Training Video": SHE WAS HAPPY?! The old store training tape on a big CRT: rookie Rae, beaming, waving, NEW badge,
// scan lines. In front, bottom right, present-day Rae with her coffee, deadpan.
COVER['vm15-training-video'] = g => {
  coverBurst(g, 540, 1150, ['#ffe9a8', '#ff6fae', '#2a1858'], 18, .04);
  coverSparkles(g, [[110, 820, 20], [980, 780, 22], [70, 1420, 16], [1010, 1330, 15], [160, 1700, 14]], '#fff6c8');
  // the CRT
  const X = 70, Y = 790, Wd = 940, Ht = 760, sx = X + 34, sy = Y + 34, sw = Wd - 68, sh = Ht - 120;
  tShape(g, '#4b4466', gg => gg.roundRect(X, Y, Wd, Ht, 40), 9);
  tShade(g, gg => gg.roundRect(X, Y, Wd, Ht, 40), '#3a3452', gg => gg.rect(X + Wd - 60, Y, 70, Ht));
  tShape(g, '#2e2944', gg => gg.roundRect(X + 30, Y + Ht - 72, Wd - 60, 50, 12), 5);
  tText(g, 'VOID-VISION', X + 190, Y + Ht - 46, 30, '#c9c0ff', '"Bungee"', 'center', 400);
  tEllipse(g, X + Wd - 110, Y + Ht - 47, 15, 15, '#8a82a8', 4); tEllipse(g, X + Wd - 66, Y + Ht - 47, 15, 15, '#8a82a8', 4);
  g.save(); g.beginPath(); g.roundRect(sx, sy, sw, sh, 28); g.clip();
  const gr = g.createLinearGradient(0, sy, 0, sy + sh); gr.addColorStop(0, '#38d6ff'); gr.addColorStop(1, '#ff86c8'); g.fillStyle = gr; g.fillRect(sx, sy, sw, sh);
  g.save(); g.translate(540, sy + 260); g.fillStyle = 'rgba(255,255,255,.2)';
  for (let i = 0; i < 14; i++) { g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 900, i * Math.PI / 7, i * Math.PI / 7 + Math.PI / 14); g.closePath(); g.fill(); }
  g.restore();
  drawRae2(g, 500, 1800, 300, { expr: 'beam', tag: 'NEW', scanner: false, look: 0, reachR: { x: 98, y: -232 } });
  for (const [x, y, r] of [[200, 960, 26], [260, 1150, 18], [840, 930, 22]]) drawStar(g, x, y, r, '#ffffff', 4);
  g.fillStyle = 'rgba(0,0,0,.14)'; for (let y = sy; y < sy + sh; y += 6) g.fillRect(sx, y, sw, 3);
  const vg = g.createRadialGradient(540, sy + sh / 2, sh * .4, 540, sy + sh / 2, sw * .7); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.38)');
  g.fillStyle = vg; g.fillRect(sx, sy, sw, sh);
  g.save(); g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowOffsetX = 4; g.shadowOffsetY = 4; g.fillStyle = '#fff';
  g.font = '400 44px "Bungee"'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('PLAY', sx + 40, sy + 56);
  g.beginPath(); g.moveTo(sx + 186, sy + 36); g.lineTo(sx + 222, sy + 56); g.lineTo(sx + 186, sy + 76); g.closePath(); g.fill(); g.restore();
  g.restore();
  g.save(); g.lineWidth = 9; g.strokeStyle = TOON.ink; g.beginPath(); g.roundRect(sx, sy, sw, sh, 28); g.stroke(); g.restore();
  // present-day Rae, bottom right, with her coffee
  drawRae2(g, 850, 2120, 250, { expr: 'deadpan', look: -2.5, mug: .45, scanner: false });
};

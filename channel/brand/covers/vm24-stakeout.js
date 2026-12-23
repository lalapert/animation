// Void Mart 24 "Stakeout": WHO TOOK THIS?! Pip, very big, gasping under a plaid blanket, holds up an instant picture of
// himself and Rae asleep. (The blanket is simplified from vm24-stakeout/film.js.)
function c24Blanket(g, y, w, col, ln) {
  const p = gg => { gg.moveTo(-26, y); gg.quadraticCurveTo(-w * .9, y + 8, -w, y + 46); gg.quadraticCurveTo(-w - 16, -40, -w - 12, 40); gg.lineTo(w + 12, 40);
    gg.quadraticCurveTo(w + 16, -40, w, y + 46); gg.quadraticCurveTo(w * .9, y + 8, 26, y); gg.quadraticCurveTo(0, y + 20, -26, y); gg.closePath(); };
  tShape(g, col, p, 3.4); g.save(); g.beginPath(); p(g); g.clip(); g.strokeStyle = ln; g.globalAlpha = .5; g.lineWidth = 5;
  for (let x = -100; x <= 100; x += 26) { g.beginPath(); g.moveTo(x * .8, y - 10); g.lineTo(x * 1.1, 50); g.stroke(); }
  for (let yy = y + 26; yy < 50; yy += 28) { g.beginPath(); g.moveTo(-110, yy + 8); g.quadraticCurveTo(0, yy - 6, 110, yy + 8); g.stroke(); }
  g.restore(); tShape(g, null, p, 3.4);
}
COVER['vm24-stakeout'] = g => {
  const W = 1080, H = 1920;
  const wall = g.createLinearGradient(0, 0, 0, H); wall.addColorStop(0, '#0e1240'); wall.addColorStop(.55, '#27307c'); wall.addColorStop(1, '#1a1f58');
  g.fillStyle = wall; g.fillRect(0, 0, W, H);
  drawStars(g, W, 760, 40, 24);
  const gl = g.createRadialGradient(540, 1050, 80, 540, 1050, 760); gl.addColorStop(0, 'rgba(190,226,255,.5)'); gl.addColorStop(1, 'rgba(190,226,255,0)');
  g.fillStyle = gl; g.fillRect(0, 200, W, 1700);
  // Pip, big
  const px = 560, py = 2010, s = 490, u = s / 100;
  drawPip2(g, px, py, s, { expr: 'gasp', look: 0, blink: 0, arms: false, sweat: true });
  g.save(); g.translate(px, py); g.scale(u, u); c24Blanket(g, -117, 70, '#e2574c', '#ffd9b0'); g.restore();
  // the picture, held at its sides
  g.save(); g.translate(540, 1605); g.rotate(-.05);
  tShape(g, '#fbf7ff', gg => gg.roundRect(-245, -215, 490, 470, 8), 9);
  g.save(); g.beginPath(); g.rect(-215, -188, 430, 340); g.clip();
  g.fillStyle = '#5b3fb0'; g.fillRect(-215, -188, 430, 340);
  g.save(); g.translate(105, 190); drawRae2(g, 0, 0, 122, { expr: 'deadpan', blink: 1, scanner: false }); g.scale(1.22, 1.22); c24Blanket(g, -146, 78, '#4f86d9', '#d6ecff'); g.restore();
  g.save(); g.translate(-95, 180); g.rotate(.08); drawPip2(g, 0, 0, 130, { expr: 'gasp', blink: 1, wave: false }); g.scale(1.3, 1.3); c24Blanket(g, -117, 70, '#e2574c', '#ffd9b0');
  tShape(g, 'rgba(190,236,255,.85)', gg => gg.arc(24, -138, 19, 0, 6.2832), 2.8); g.restore();
  g.restore(); tShape(g, null, gg => gg.rect(-215, -188, 430, 340), 6);
  g.font = '400 62px "Bungee"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#e23b4a'; g.fillText('NICE TRY!', 0, 205);
  for (const sx of [-1, 1]) tHand(g, sx * 246, 60, 46, TOON.pip.skin, TOON.pip.skinS);
  g.restore();
  coverSparkles(g, [[130, 800, 24], [965, 790, 22], [120, 1330, 18], [980, 1360, 20]], '#eaf6ff');
};

// Void Mart 19 "Ugly Sweater": SHE'S HAPPY?! Pip, big, in the middle, grinning through streaming tears (the forced
// "Yay..."), in the red star sweater whose stars have rearranged into a frown; MAGS, top right, in the BOSS cozy with the 1ST
// rosette; the store in holiday lights behind. (The sweater, the frown and the cozy are copied from vm19-ugly-sweater/film.js.)
const C19 = { red: '#d8303f', redS: '#a81f30', gold: '#ffd23f', goldL: '#fff4b8' };
const C19_FROWN = [[-18, -82], [18, -82], [-13, -44], [0, -50], [13, -44], [26, -26], [-26, -26]];
const C19_FLINES = [[6, 2], [2, 3], [3, 4], [4, 5]];
const C19_DOTS = (() => { const r = mulberry32(1919), d = []; while (d.length < 46) { const x = -46 + r() * 92, y = -104 + r() * 100; if (Math.abs(x) < 50 - (y < -96 ? 8 : 0)) d.push([x, y, r() * 6]); } return d; })();

function c19Star(g, x, y, r, glow = 6) {
  g.save(); g.shadowColor = C19.gold; g.shadowBlur = glow; drawStar(g, x, y, r, C19.gold, Math.max(1.6, r * .22)); g.restore();
  g.fillStyle = C19.goldL; g.beginPath(); g.arc(x - r * .12, y - r * .1, r * .22, 0, 6.2832); g.fill();
}
function c19Sweater(g, torso) {                                 // the sweater with the stars as a frown
  tShape(g, C19.red, torso);
  tShade(g, torso, C19.redS, gg => gg.rect(24, -120, 40, 130));
  tShade(g, torso, '#fbf7ff', gg => { for (let x = -60; x < 60; x += 16) { gg.moveTo(x, -10); gg.lineTo(x + 8, -18); gg.lineTo(x + 16, -10); gg.lineTo(x + 8, -2); gg.closePath(); } });
  tShade(g, torso, '#fbf7ff', gg => gg.rect(-60, -24, 120, 4));
  for (const [x, y, ph] of C19_DOTS) { g.fillStyle = `rgba(255,244,184,${.35 + .2 * Math.sin(ph * 3)})`; g.beginPath(); g.arc(x, y, 1.6, 0, 6.2832); g.fill(); }
  g.save(); g.strokeStyle = 'rgba(255,230,140,.8)'; g.lineWidth = 1.6; g.lineCap = 'round';
  for (const [a, b] of C19_FLINES) { g.beginPath(); g.moveTo(C19_FROWN[a][0], C19_FROWN[a][1]); g.lineTo(C19_FROWN[b][0], C19_FROWN[b][1]); g.stroke(); }
  g.restore();
  C19_FROWN.forEach(([x, y], i) => c19Star(g, x, y, i < 2 ? 9 : 7.6, 8));
  g.fillStyle = 'rgba(120,20,30,.5)'; g.beginPath(); g.arc(0, -84, 5, 0, 6.2832); g.fill();     // where the big star was
}
function c19Cozy(g, x, y, k) {                                 // MAGS's red knit cozy, BOSS across it (MAGS local units)
  g.save(); g.translate(x, y); g.scale(k, k);
  const hat = gg => { gg.moveTo(-56, 40); gg.bezierCurveTo(-58, -6, -30, -20, 0, -20); gg.bezierCurveTo(30, -20, 58, -6, 56, 40); gg.closePath(); };
  tShape(g, C19.red, hat, 3.4); tShade(g, hat, C19.redS, gg => gg.ellipse(36, 10, 26, 40, -.3, 0, 6.2832));
  tShape(g, '#fbf7ff', gg => gg.roundRect(-58, 28, 116, 16, 6), 3);
  tText(g, 'BOSS', 0, 9, 21, '#ffffff', '"Bungee"', 'center', 400);
  tShape(g, '#fbf7ff', gg => gg.arc(0, -26, 12, 0, 6.2832), 3);
  g.restore();
}
function c19Rosette(g, x, y, k) {                               // a gold 1ST rosette with two ribbons
  g.save(); g.translate(x, y); g.scale(k, k);
  for (const s of [-1, 1]) tShape(g, '#e23b4a', gg => { gg.moveTo(s * 6, 10); gg.lineTo(s * 30, 86); gg.lineTo(s * 16, 78); gg.lineTo(s * 8, 92); gg.lineTo(s * -10, 14); gg.closePath(); }, 3.4);
  tShape(g, C19.gold, gg => { for (let i = 0; i < 24; i++) { const a = i / 24 * 6.2832, r = i % 2 ? 40 : 48; gg.lineTo(Math.cos(a) * r, Math.sin(a) * r); } gg.closePath(); }, 3.6);
  tShape(g, '#fff4b8', gg => gg.arc(0, 0, 30, 0, 6.2832), 3);
  tText(g, '1ST', 0, 2, 22, '#c9821a', '"Bungee"', 'center', 400);
  g.restore();
}

COVER['vm19-ugly-sweater'] = g => {
  const W = 1080, H = 1920;
  const wall = g.createLinearGradient(0, 0, 0, H); wall.addColorStop(0, '#1e1246'); wall.addColorStop(.55, '#3a2270'); wall.addColorStop(1, '#2a1858');
  g.fillStyle = wall; g.fillRect(0, 0, W, H);
  // shelves of stock, soft, behind
  const COLS = ['#ff5f7e', '#ffd23f', '#5fe3cc', '#b9a6ff', '#ff9a3d', '#7ef0ff'];
  g.save(); g.globalAlpha = .5;
  for (const [x0, x1] of [[0, 260], [820, 1080]]) for (let r = 0; r < 5; r++) {
    const y = 800 + r * 170; g.fillStyle = '#4a3290'; g.fillRect(x0, y + 120, x1 - x0, 16);
    for (let x = x0 + 12, i = 0; x < x1 - 30; x += 44, i++) { g.fillStyle = COLS[(i + r * 2) % 6]; g.fillRect(x, y + 120 - 70 - (i % 3) * 14, 34, 70 + (i % 3) * 14); }
  }
  g.restore();
  // the garland and the string of lights
  g.save(); g.lineCap = 'round';
  const swag = (y, sag) => { g.beginPath(); for (let x = -20; x <= W + 20; x += 10) g.lineTo(x, y + sag * Math.sin(Math.PI * ((x + 20) % 560) / 560)); };
  swag(770, 60); g.strokeStyle = TOON.ink; g.lineWidth = 30; g.stroke(); swag(770, 60); g.strokeStyle = '#2f8a4a'; g.lineWidth = 22; g.stroke();
  g.restore();
  const BULB = ['#ff4f5e', '#ffd23f', '#5fe36a', '#7ef0ff', '#ff9a3d'];
  for (let i = 0, x = 20; x < W; x += 70, i++) {
    const y = 790 + 60 * Math.sin(Math.PI * ((x + 20) % 560) / 560) + 18, col = BULB[i % 5];
    g.save(); g.globalAlpha = .35; g.fillStyle = col; g.beginPath(); g.arc(x, y + 14, 30, 0, 6.2832); g.fill(); g.restore();
    tShape(g, '#4a3a60', gg => gg.rect(x - 7, y - 6, 14, 10), 2.4);
    tShape(g, col, gg => gg.ellipse(x, y + 14, 11, 15, 0, 0, 6.2832), 3);
  }
  // MAGS, top right, in the BOSS cozy, the 1ST rosette hanging off him
  tShape(g, '#3a2a6a', gg => gg.rect(906, 600, 16, 300), 4);
  drawMags(g, 914, 900, 165, { glow: 60, talk: .5 });
  c19Cozy(g, 914, 900, 1.65);
  c19Rosette(g, 1010, 1120, 1.1);
  // Pip, big, centre: grinning through tears; the sweater stars are a frown
  const s = 360, u = s / 100, px = 520, py = 1790;
  const P = TOON.pip, keep = [P.shirt, P.shirtS]; P.shirt = C19.red; P.shirtS = C19.redS;      // red sleeves
  try { drawPip2(g, px, py, s, { expr: 'grin', look: 0, blink: 0, outfit: c19Sweater, sweat: true }); } finally { [P.shirt, P.shirtS] = keep; }
  coverTears(g, [[px - 18 * u, py - 166 * u, -1], [px + 18 * u, py - 166 * u, 1]], u);
  // the counter in front
  tShape(g, TOON.orange, gg => gg.rect(-20, 1800, W + 40, 40), 6);
  tShape(g, C19.red, gg => gg.rect(-20, 1838, W + 40, 100), 5);
  g.save(); g.fillStyle = '#fbf7ff'; for (let x = 0; x < W; x += 44) { g.beginPath(); g.moveTo(x, 1868); g.lineTo(x + 22, 1848); g.lineTo(x + 44, 1868); g.lineTo(x + 22, 1888); g.closePath(); g.fill(); } g.restore();
  coverSparkles(g, [[150, 900, 18], [300, 1080, 12], [800, 1220, 16]], '#fff6c8');
};

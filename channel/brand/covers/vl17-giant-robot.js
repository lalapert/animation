// Volt Labs 17 "Giant Robot": IT WATERED ME?! Vera, big, soaked and flustered, stands in the giant flower pot with her plant tag
// (VERA / WATER DAILY); over her head DOOM-BOT (happy eyes, the daisy, 50 FT on its chest) tips the tiny pink watering can on her.
// Cleo (big, deadpan) beside her. The robot, the can, the pot and the tag are copied from vl17-giant-robot/film.js (the rigs are unchanged).
(() => {
  const RB = { body: '#7f97c2', bodyS: '#5d739c', bodyL: '#b5c6e6', dark: '#3b4566', plate: '#2b2842' };
  function rTube(g, pts, w, fill, shade) {
    const run = () => { g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 4) g.quadraticCurveTo(pts[i], pts[i + 1], pts[i + 2], pts[i + 3]); };
    g.lineCap = 'round'; g.lineJoin = 'round';
    run(); g.lineWidth = w + TOON.LW * 2; g.strokeStyle = TOON.ink; g.stroke();
    run(); g.lineWidth = w; g.strokeStyle = fill; g.stroke();
    if (shade) { run(); g.lineWidth = w * .34; g.strokeStyle = shade; g.save(); g.translate(w * .2, w * .08); g.stroke(); g.restore(); }
  }
  function robot(g, x, y, s) {   // head and chest, seen from the front; (x, y) = the chest's lower centre
    g.save(); g.translate(x, y); g.scale(s, s); const lw = 4.6 / s;
    const torso = gg => { gg.moveTo(-160, 200); gg.lineTo(-205, -420); gg.quadraticCurveTo(-200, -470, -150, -478); gg.lineTo(150, -478); gg.quadraticCurveTo(200, -470, 205, -420); gg.lineTo(160, 200); gg.closePath(); };
    tShape(g, RB.body, torso, lw); tShade(g, torso, RB.bodyS, gg => gg.rect(110, -500, 120, 720));
    tShape(g, RB.plate, gg => gg.roundRect(-150, -430, 300, 230, 16), lw);
    tText(g, 'DOOM-BOT', 0, -378, 50, '#ff4d5e', '"Bungee"', 'center', 400);
    tText(g, '50 FT', 0, -292, 74, '#ffd23f', '"Bungee"', 'center', 400);
    tShape(g, RB.dark, gg => gg.rect(-46, -520, 92, 50), lw);
    const head = gg => gg.roundRect(-140, -735, 280, 222, 34);
    tShape(g, RB.body, head, lw); tShade(g, head, RB.bodyS, gg => gg.rect(90, -740, 70, 240));
    for (const sx of [-1, 1]) tShape(g, RB.dark, gg => gg.roundRect(sx * 140 - (sx > 0 ? 0 : 26), -660, 26, 80, 8), lw);
    tLine(g, [0, -735, 0, -800], lw * 1.6); tEllipse(g, 0, -808, 14, 14, '#ff4d5e', lw);
    g.save(); g.translate(108, -735); g.rotate(.4); tLine(g, [0, 0, 0, 40], lw * 1.2);
    for (let i = 0; i < 8; i++) { g.save(); g.rotate(i * .785); tShape(g, '#ffffff', gg => gg.ellipse(0, -20, 8, 16, 0, 0, 6.2832), lw * .8); g.restore(); }
    tEllipse(g, 0, 0, 10, 10, '#ffd23f', lw * .8); g.restore();
    for (const sx of [-1, 1]) {
      const ex = sx * 62, ey = -640;
      tShape(g, '#1f2238', gg => gg.ellipse(ex, ey, 44, 40, 0, 0, 6.2832), lw);
      g.save(); g.shadowColor = '#7dfcff'; g.shadowBlur = 16; g.beginPath(); g.moveTo(ex - 24, ey + 10); g.quadraticCurveTo(ex, ey - 26, ex + 24, ey + 10);
      g.lineWidth = 11; g.strokeStyle = '#7dfcff'; g.lineCap = 'round'; g.stroke(); g.restore();
      g.fillStyle = 'rgba(255,120,160,.45)'; g.beginPath(); g.ellipse(sx * 104, -586, 18, 10, 0, 0, 6.2832); g.fill();
    }
    tShape(g, '#1f2238', gg => gg.roundRect(-70, -580, 140, 38, 8), lw);
    for (let i = 0; i < 6; i++) tLine(g, [-50 + i * 20, -576, -50 + i * 20, -546], lw * .7);
    tEllipse(g, -205, -425, 58, 58, RB.bodyS, lw);
    g.restore();
  }
  function claw(g, x, y, an) {
    g.save(); g.translate(x, y); g.rotate(an);
    tShape(g, RB.dark, gg => gg.roundRect(-40, -12, 80, 36, 10), 4.4);
    for (const s2 of [-1, 1]) tShape(g, RB.bodyS, gg => { gg.moveTo(s2 * 34, 18); gg.quadraticCurveTo(s2 * 52, 60, s2 * 16, 92); gg.lineTo(s2 * 8, 80); gg.quadraticCurveTo(s2 * 30, 56, s2 * 16, 22); gg.closePath(); }, 4.4);
    g.restore();
  }
  function can(g, x, y, tilt, sc) {   // returns the spout's rose
    g.save(); g.translate(x, y + 70 * sc); g.rotate(-tilt * .9); g.scale(sc, sc);
    tShape(g, '#ff8fc0', gg => { gg.moveTo(-40, -30); gg.lineTo(-96, -66); gg.lineTo(-92, -76); gg.lineTo(-34, -46); gg.closePath(); }, 4);
    tShape(g, '#ff8fc0', gg => gg.ellipse(-100, -72, 14, 10, -.6, 0, 6.2832), 4);
    tShape(g, '#ff8fc0', gg => gg.roundRect(-46, -50, 92, 78, 16), 4.4); tShade(g, gg => gg.roundRect(-46, -50, 92, 78, 16), '#e0679f', gg => gg.rect(18, -60, 40, 100));
    tShape(g, null, gg => { gg.moveTo(-30, -50); gg.quadraticCurveTo(0, -96, 30, -50); }, 8);
    tShape(g, '#fff4fa', gg => gg.ellipse(-8, -10, 14, 10, 0, 0, 6.2832), 2.4);
    g.restore();
    const a = -tilt * .9, rx = -100 * sc, ry = -72 * sc;
    return [x + rx * Math.cos(a) - ry * Math.sin(a), y + 70 * sc + rx * Math.sin(a) + ry * Math.cos(a)];
  }
  COVER['vl17-giant-robot'] = g => {
    const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#3f8fe0'); sky.addColorStop(.55, '#a9dcff'); sky.addColorStop(1, '#ffe8c6');
    g.fillStyle = sky; g.fillRect(0, 0, W, H);
    coverBurst(g, 540, 1180, ['#ffffff', '#d8f0ff', '#4fa8f0'], 14, .1);
    // the fence behind them
    for (let x = -20; x < W; x += 92) tShape(g, (x / 92 | 0) % 2 ? '#c98f5a' : '#c18651', gg => { gg.moveTo(x + 4, 1900); gg.lineTo(x + 4, 1500); gg.lineTo(x + 45, 1464); gg.lineTo(x + 86, 1500); gg.lineTo(x + 86, 1900); gg.closePath(); }, 5);
    // DOOM-BOT behind Cleo, its arm reaching over to Vera, the can tipped over her head
    robot(g, 860, 1500, 1.05);
    const BASE = 2010, Sz = 365, K = Sz / 100, VX = 255, HT = BASE - 290 * K;
    drawCleo2(g, 880, BASE, Sz, { expr: 'deadpan', look: -1, remote: false });
    drawVera2(g, VX, BASE, Sz, { expr: 'fluster', tube: false, armsDown: true, turn: .1 });
    const sh = [860 - 205 * 1.05, 1500 - 425 * 1.05], cl = [530, 768];
    rTube(g, [sh[0], sh[1], sh[0] - 40, sh[1] - 170, cl[0] + 30, cl[1] - 70], 74, RB.body, RB.bodyS);
    claw(g, cl[0], cl[1], -.2);
    const rose = can(g, cl[0] - 10, cl[1] + 26, .5, 1.9);
    // the water: three streams onto her head
    g.save(); g.lineCap = 'round';
    for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(rose[0] + i * 8, rose[1]); g.quadraticCurveTo(rose[0] - 40 + i * 20, rose[1] + 60, VX + 10 + i * 70, HT + 90); g.setLineDash([34, 16]); g.lineDashOffset = i * 13; g.lineWidth = 13; g.strokeStyle = '#8fd8ff'; g.stroke(); }
    g.setLineDash([]); g.restore();
    // soaked: wet streaks down her hair, drops flying off
    for (const [x0, y0, x1, y1, x2, y2] of [[-34, -282, -40, -250, -42, -214], [-12, -288, -14, -262, -18, -236], [14, -286, 18, -258, 20, -234], [36, -270, 44, -240, 46, -206]])
      tCurve(g, VX + x0 * K, BASE + y0 * K, VX + x1 * K, BASE + y1 * K, VX + x2 * K, BASE + y2 * K, 3 * K, '#7fc4f0');
    for (const [dx, dy, r] of [[-170, -20, 16], [170, 10, 14], [-130, 120, 12], [150, 160, 12], [-60, -60, 13], [80, -50, 12]]) {
      const x = VX + dx, y = HT + dy; tShape(g, '#9fe0ff', gg => { gg.moveTo(x, y - r * 1.6); gg.quadraticCurveTo(x + r, y, x, y + r); gg.quadraticCurveTo(x - r, y, x, y - r * 1.6); gg.closePath(); }, 3);
    }
    // the giant pot round her, and her tag
    const PY = 1640, PW = 420;
    tShape(g, '#d0703f', gg => { gg.moveTo(VX - PW, PY + 60); gg.lineTo(VX + PW, PY + 60); gg.lineTo(VX + PW * .8, H + 40); gg.lineTo(VX - PW * .8, H + 40); gg.closePath(); }, 6);
    tShade(g, gg => { gg.moveTo(VX - PW, PY + 60); gg.lineTo(VX + PW, PY + 60); gg.lineTo(VX + PW * .8, H + 40); gg.lineTo(VX - PW * .8, H + 40); gg.closePath(); }, '#b55a2f', gg => gg.rect(VX + PW * .4, PY, PW, 400));
    tShape(g, '#6b4a2e', gg => gg.rect(VX - PW + 20, PY + 6, 2 * PW - 40, 34), 4);
    tShape(g, '#e08450', gg => gg.roundRect(VX - PW - 24, PY + 30, 2 * PW + 48, 96, 14), 6);
    const TX = 560, TY = 1440;
    tShape(g, '#f6f0d8', gg => gg.rect(TX - 8, TY, 16, 210), 4);
    tShape(g, '#ffffff', gg => gg.roundRect(TX - 130, TY - 110, 260, 136, 14), 5);
    tText(g, 'VERA', TX, TY - 68, 50, '#2b7a3a', '"Bungee"', 'center', 400);
    tText(g, 'WATER DAILY', TX, TY - 14, 32, '#2b7a3a', '"Bungee"', 'center', 400);
    coverSparkles(g, [[700, 1000, 18], [90, 1520, 16]], '#ffffff');
  };
})();

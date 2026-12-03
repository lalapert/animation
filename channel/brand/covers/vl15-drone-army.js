// Volt Labs 15 "Drone Army": MY DRONES?! Vera, big and flustered, a red bump on her brow and drone No. 13 sitting in her hair, points
// at her army; behind Cleo (big, deadpan) the twelve hover in rows with hearts on their screens. Summer sky over the roof, the brick
// parapet hides them from the waist down. The drone is copied from vl15-drone-army/film.js (the rigs are unchanged).
(() => {
  const DCOL = ['#ffc93c', '#ff9a3c'], DSHD = ['#e8a626', '#e07a22'];
  function heartPath(g, x, y, r) { g.moveTo(x, y + r * .9); g.bezierCurveTo(x - r * 1.6, y - r * .1, x - r * .8, y - r * 1.3, x, y - r * .45); g.bezierCurveTo(x + r * .8, y - r * 1.3, x + r * 1.6, y - r * .1, x, y + r * .9); g.closePath(); }
  function drone(g, x, y, s, o = {}) {
    const k = o.col || 0, face = o.face || 'dot';
    g.save(); g.translate(x, y); g.rotate(o.rot || 0); g.scale(s, s);
    for (const sx of [-1, 1]) {
      tLine(g, [sx * 30, -6, sx * 62, -15], 6); tLine(g, [sx * 62, -15, sx * 62, -24], 5);
      tShape(g, 'rgba(232,242,255,.75)', gg => gg.ellipse(sx * 62, -26, 31, 6.5, 0, 0, 6.2832), 3);
      tEllipse(g, sx * 62, -26, 5, 4, '#5a5674', 2.4);
    }
    tLine(g, [-20, 16, -27, 31], 4.4); tLine(g, [20, 16, 27, 31], 4.4); tLine(g, [-38, 31, -16, 31], 4.4); tLine(g, [16, 31, 38, 31], 4.4);
    const body = gg => gg.roundRect(-38, -20, 76, 40, 14);
    tShape(g, DCOL[k], body, 4.6); tShade(g, body, DSHD[k], gg => gg.rect(-40, 8, 80, 14));
    tShape(g, '#2b2842', gg => gg.roundRect(-25, -13, 50, 25, 8), 3.4);
    if (face === 'heart') { for (const ex of [-10, 10]) { g.beginPath(); heartPath(g, ex, -1, 6.6); g.fillStyle = '#ff6fa8'; g.fill(); } }
    else { g.fillStyle = '#7dfcff'; for (const ex of [-10, 10]) { g.beginPath(); g.ellipse(ex, -1, 4, 5, 0, 0, 6.2832); g.fill(); } }
    tEllipse(g, 0, -24, 3.6, 3.6, '#ff4d5e', 2);
    if (o.n) { tShape(g, '#fbf7ff', gg => gg.roundRect(-36, 13, 26, 13, 4), 2); tText(g, 'No.' + o.n, -23, 19.5, 9, '#2b2842', '"Bungee"', 'center', 400); }
    g.restore();
  }
  COVER['vl15-drone-army'] = g => {
    const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#4fa8f0'); sky.addColorStop(.6, '#a9dcff'); sky.addColorStop(1, '#ffe8c6');
    g.fillStyle = sky; g.fillRect(0, 0, W, H);
    coverBurst(g, 540, 1180, ['#ffffff', '#d8f0ff', '#4fa8f0'], 14, .1);
    let a = 15; const R = () => (a = a * 16807 % 2147483647) / 2147483647;
    for (let x = -30; x < W; x += 130 + R() * 60) { const h = 160 + R() * 260, w = 120 + R() * 60; tShape(g, ['#b9a9cc', '#c6b8d6'][(R() * 2) | 0], gg => gg.rect(x, 1800 - h, w, h + 40), 4); }
    const BASE = 2010, Sz = 365, K = Sz / 100;
    // the twelve, lined up over Cleo, hearts on their screens, tipped toward her
    for (let i = 0; i < 9; i++) drone(g, 610 + (i % 3) * 170, 790 + Math.floor(i / 3) * 105, 1.15, { face: 'heart', col: i % 2, rot: .1 });
    drawCleo2(g, 860, BASE, Sz, { expr: 'deadpan', look: -1, remote: false });
    drawVera2(g, 235, BASE, Sz, { expr: 'fluster', tube: false, armsDown: true, turn: .15 });
    // the bump from the bonk, and No. 13 in her hair
    tShape(g, '#ff8a8a', gg => gg.ellipse(235 - 17 * K, BASE - 250 * K, 6.5 * 1.2 * K, 6.5 * K, -.2, 0, 6.2832), 2.2 * K);
    g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.ellipse(235 - 19.5 * K, BASE - 253 * K, 2.4 * K, 1.5 * K, -.4, 0, 6.2832); g.fill();
    drone(g, 235, BASE - 309 * K + 4, 1.65, { n: 13, col: 1, rot: -.08 });
    coverSparkles(g, [[470, 900, 20], [80, 1450, 16]], '#ffffff');
    const P = 1800;
    tShape(g, '#a8604a', gg => gg.rect(-20, P, W + 40, H), 6);
    for (let r = 0, y = P + 40; y < H; r++, y += 46) for (let x = (r % 2) * -55; x < W; x += 110) { g.fillStyle = R() < .5 ? '#b56c52' : '#9c5843'; g.fillRect(x + 3, y + 3, 104, 40); }
    tShape(g, '#cfc8b8', gg => gg.rect(-20, P, W + 40, 34), 5);
  };
})();

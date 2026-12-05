// Volt Labs 16 "3 AM Run": VOLCANO LAIR?! The phone-booth teleporter, left, still smoking, its TELEPORTER sign lit; the 3:00 AM
// clock over the staff door. Vera, big, flustered and dizzy, stars circling her head, stands in front of the booth; Cleo, big and
// deadpan, holds a Void Mart paper coffee cup. Night-shift store purple, a counter edge along the bottom.
(() => {
  function puff(g, x, y, r) {
    for (const [dx, dy, k] of [[0, 0, 1], [-r * .8, r * .25, .72], [r * .8, r * .25, .72], [-r * .4, -r * .45, .7], [r * .45, -r * .4, .66]])
      tShape(g, '#e9e4f4', gg => gg.arc(x + dx, y + dy, r * k, 0, 6.2832), 4);
  }
  function cup(g, x, y, s) {
    g.save(); g.translate(x, y); g.scale(s, s);
    const body = gg => { gg.moveTo(-26, -70); gg.lineTo(26, -70); gg.lineTo(20, 0); gg.lineTo(-20, 0); gg.closePath(); };
    tShape(g, '#fbf7ff', body, 4); tShape(g, '#ff8a2a', gg => gg.rect(-24, -48, 48, 20), 3);
    tShape(g, '#3d3a4a', gg => gg.roundRect(-30, -82, 60, 14, 5), 4);
    g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 4; g.lineCap = 'round';
    for (const dx of [-10, 10]) { g.beginPath(); g.moveTo(dx, -92); g.bezierCurveTo(dx - 10, -110, dx + 10, -122, dx, -140); g.stroke(); }
    g.restore();
  }
  COVER['vl16-3-am-run'] = g => {
    const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#24184e'); bg.addColorStop(.6, '#3a2a78'); bg.addColorStop(1, '#2a1d5c');
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    coverBurst(g, 300, 1000, ['#7dfcff', '#4a36a0', '#24184e'], 16, .05);
    // shelves, right
    for (let r = 0; r < 4; r++) { const y = 1080 + r * 230; g.fillStyle = '#1e1544'; g.fillRect(700, y, 380, 14);
      for (let k = 0; k < 6; k++) { g.fillStyle = ['#ff6fa8', '#7dfcff', '#ffc93c', '#9b7bff'][(k + r) % 4]; g.fillRect(714 + k * 60, y - 80 - (k % 3) * 12, 44, 80 + (k % 3) * 12); } }
    // the clock
    tShape(g, '#140c26', gg => gg.roundRect(680, 770, 360, 120, 18), 6);
    tText(g, '3:00 AM', 860, 832, 70, '#ff4d5e', '"Bungee"', 'center', 400);
    // the booth: red frame, glowing glass, sign on top, smoke out of the roof
    tShape(g, '#c8323f', gg => gg.roundRect(20, 760, 560, 1100, 14), 7);
    const glass = g.createLinearGradient(0, 900, 0, 1800); glass.addColorStop(0, 'rgba(125,252,255,.55)'); glass.addColorStop(1, 'rgba(125,252,255,.15)');
    tShape(g, glass, gg => gg.rect(60, 900, 480, 950), 5);
    for (const y of [960, 1120, 1280]) { g.fillStyle = 'rgba(125,252,255,.9)'; g.fillRect(36, y, 16, 60); g.fillRect(548, y, 16, 60); }
    tShape(g, '#140c26', gg => gg.roundRect(40, 780, 520, 100, 16), 6);
    g.save(); g.shadowColor = '#7dfcff'; g.shadowBlur = 26; tText(g, 'TELEPORTER', 300, 832, 58, '#c9fdff', '"Bungee"', 'center', 400); g.restore();
    puff(g, 110, 740, 40); puff(g, 590, 760, 34);
    // the two
    const BASE = 2010, Sz = 365, K = Sz / 100, VX = 290;
    drawCleo2(g, 830, BASE, Sz, { expr: 'deadpan', look: -1, remote: false });
    drawVera2(g, VX, BASE, Sz, { expr: 'fluster', tube: false, armsDown: true, turn: .15 });
    // dizzy stars circling her head
    for (const [a, r] of [[-2.6, 20], [-1.6, 24], [-.5, 20], [.3, 16]]) drawStar(g, VX + Math.cos(a) * 52 * K, BASE - 286 * K + Math.sin(a) * 12 * K, r, '#ffe45c', 3);
    coverSparkles(g, [[620, 900, 16], [60, 1500, 14]], '#fff6c8');
    // counter edge, Cleo's coffee on it
    tShape(g, '#ff8a2a', gg => gg.rect(-20, 1820, W + 40, 40), 6);
    tShape(g, '#2a1d5c', gg => gg.rect(-20, 1860, W + 40, 120), 6);
    cup(g, 960, 1826, 1.7);
  };
})();

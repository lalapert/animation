// Volt Labs 18 "Clone Day": 5 OF ME?! Vera, big and flustered, in front of the magenta cloning pod (x5 on its cap); her five
// little clones (goggles up, a coffee mug each) are all over her: one sits on her head sipping, one hangs off her shoulder, three
// raise their mugs along the bench in front. Cleo (big, deadpan) beside her, thumb on her remote. The pod, the clones and the mugs
// are copied from vl18-clone-day/film.js (the rigs are unchanged).
(() => {
  const MUGC = ['#ff5fa2', '#7ef0ff', '#ffd23f', '#b6ff3b', '#ff9a3c'];
  function mug(g, x, y, col, k = 1, rot = 0) {
    g.save(); g.translate(x, y); g.rotate(rot); g.scale(k, k);
    tShape(g, null, gg => { gg.moveTo(12, -8); gg.bezierCurveTo(24, -8, 24, 8, 11, 8); }, 5);
    tShape(g, col, gg => gg.roundRect(-13, -15, 26, 30, 5), 3.2);
    g.save(); g.globalAlpha = .3; g.fillStyle = '#000'; g.fillRect(4, -13, 7, 26); g.restore();
    tShape(g, '#5a3420', gg => gg.ellipse(0, -13, 11, 3.5, 0, 0, 6.2832), 1.6);
    g.restore();
  }
  // a clone: legs, coat hem, Vera's rig at scale s, goggles up on the forehead; (x, fy) = between the feet
  function clone(g, x, fy, s, o, rot = 0) {
    const k = s / 100;
    g.save(); g.translate(x, fy); g.rotate(rot); g.scale(k / .85, k / .85);
    for (const sx of [-1, 1]) {
      tShape(g, '#2a1f3a', gg => gg.roundRect(sx * 12 - 6, -40, 12, 36, 5), 3);
      tShape(g, '#40305e', gg => gg.ellipse(sx * 16, -5, 12, 7, 0, 0, 6.2832), 3);
    }
    const hem = gg => { gg.moveTo(-50, -68); gg.lineTo(50, -68); gg.lineTo(54, -34); gg.lineTo(-54, -34); gg.closePath(); };
    tShape(g, LAB.coat, hem, 3.4); tShade(g, hem, LAB.coatS, gg => gg.rect(26, -72, 40, 44));
    g.restore();
    const wx = x + Math.sin(rot) * 62 * k / .85, wy = fy - Math.cos(rot) * 62 * k / .85;
    g.save(); g.translate(wx, wy); g.rotate(rot);
    drawVera2(g, 0, 0, s, Object.assign({ look2: false, tube: false }, o));
    g.scale(k, k);
    tShape(g, '#3a2f52', gg => gg.roundRect(-58, -270, 116, 11, 5), 2.6);
    for (const sx of [-1, 1]) { tShape(g, 'rgba(190,255,120,.85)', gg => gg.ellipse(sx * 20, -268, 17, 13, 0, 0, 6.2832), 3.6); g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.ellipse(sx * 20 - 6, -272, 5, 3, -.4, 0, 6.2832); g.fill(); }
    g.restore();
    return (r) => [wx + (r.x * Math.cos(rot) - r.y * Math.sin(rot)) * k, wy + (r.x * Math.sin(rot) + r.y * Math.cos(rot)) * k];
  }
  COVER['vl18-clone-day'] = g => {
    // the lab wall
    g.fillStyle = '#12302a'; g.fillRect(0, 0, W, H);
    let a = 11; const R = () => (a = a * 16807 % 2147483647) / 2147483647;
    for (let r = 0, y = 0; y < H; r++, y += 64) for (let x = (r % 2) * -80; x < W; x += 160) { const v = R(); g.fillStyle = v < .33 ? '#18402f' : v < .66 ? '#1a4433' : '#163b2c'; g.fillRect(x + 4, y + 4, 152, 56); }
    const vg = g.createRadialGradient(540, 1100, 200, 540, 1100, 1300); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.55)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
    coverBurst(g, 540, 1120, ['#d8ff7a', '#b6ff3b', '#2a6a3a'], 14, .1);
    // the pod, big, behind them: magenta cap with x5 at the top, glowing glass tube down the middle
    const P = { x0: 300, x1: 780 };
    const gl = g.createLinearGradient(0, 300, 0, H); gl.addColorStop(0, 'rgba(182,255,59,.55)'); gl.addColorStop(1, 'rgba(120,255,200,.25)');
    tShape(g, '#173a32', gg => gg.rect(P.x0, 260, P.x1 - P.x0, H), 6); g.fillStyle = gl; g.fillRect(P.x0, 260, P.x1 - P.x0, H);
    g.save(); g.globalAlpha = .35; g.strokeStyle = '#d8ff7a'; g.lineWidth = 6; for (let y = 360; y < H; y += 150) { g.beginPath(); g.ellipse(540, y, 220, 26, 0, 0, 6.2832); g.stroke(); } g.restore();
    for (const x of [P.x0 - 46, P.x1 + 4]) { tShape(g, '#ff3fa4', gg => gg.roundRect(x, 200, 42, H, 14), 6); tShade(g, gg => gg.roundRect(x, 200, 42, H, 14), '#d42a86', gg => gg.rect(x + 26, 190, 30, H)); }
    const cap = gg => gg.roundRect(P.x0 - 80, 60, P.x1 - P.x0 + 160, 200, 34);
    tShape(g, '#ff3fa4', cap, 7); tShade(g, cap, '#d42a86', gg => gg.rect(P.x1 - 10, 40, 200, 240));
    tShape(g, '#120d1e', gg => gg.roundRect(430, 100, 220, 120, 20), 5);
    tText(g, 'x5', 540, 162, 92, '#d8ff7a', '"Bungee"', 'center', 400);
    // Cleo, deadpan, thumb on the remote; Vera, flustered
    const BASE = 2010, Sz = 365, K = Sz / 100, VX = 270;
    drawCleo2(g, 860, BASE, Sz, { expr: 'deadpan', look: -1, press: .3 });
    drawVera2(g, VX, BASE, Sz, { expr: 'fluster', tube: false, armsDown: true, turn: .1 });
    const HT = BASE - 290 * K;
    // one on her head, sipping
    const h1 = clone(g, VX + 10, HT + 26, 110, { expr: 'laugh', reachR: { x: 26, y: -170 } });
    { const [x, y] = h1({ x: 26, y: -170 }); mug(g, x + 8, y - 8, MUGC[2], 1.5); }
    // one hanging off her shoulder (leaning out, mug up)
    const h2 = clone(g, VX + 236, 1600, 120, { expr: 'scheme', reachR: { x: 96, y: -232 } }, .22);
    { const [x, y] = h2({ x: 96, y: -232 }); mug(g, x + 8, y - 8, MUGC[0], 1.6, .2); }
    // three along the bottom, mugs up
    for (const [x, i, e, rt] of [[110, 1, 'laugh', -.08], [600, 3, 'scheme', .06], [990, 4, 'laugh', -.04]]) {
      const h = clone(g, x, 1935, 125, { expr: e, reachR: { x: 96, y: -232 } }, rt);
      const [hx, hy] = h({ x: 96, y: -232 }); mug(g, hx + 8, hy - 8, MUGC[i], 1.7, rt);
    }
    coverSparkles(g, [[930, 330, 20], [130, 520, 16], [960, 860, 14]], '#d8ff7a');
  };
})();

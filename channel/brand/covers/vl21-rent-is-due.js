// Volt Labs 21 "Rent Is Due": BOW TO ME! Vera, big, laughing in her spinning hypno goggles, holds up the HYPNO 3000 dial box;
// Cleo beside her, deadpan, the RENT DUE notice pinned between them. A purple and lime hypno spiral fills the wallpapered
// landing behind them. (The lens hack, the dial box and the notice are copied from vl21-rent-is-due/film.js.)
(() => {
  function spiral(g, x, y, r, rot, col, lw) {
    g.save(); g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round';
    for (const arm of [0, Math.PI]) {
      g.beginPath();
      for (let i = 0; i <= 80; i++) { const q = i / 80, a = rot + arm + q * 9.4, rr = r * q; g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
      g.stroke();
    }
    g.restore();
  }
  const LENS = 'rgba(190,255,120,.55)';
  function withLenses(fn) {                                       // swap the goggles' plain lens for a spiral lens while fn draws
    const orig = tShape; let i = 0;
    tShape = function (g, fill, path, lw) {
      if (fill !== LENS) return orig(g, fill, path, lw);
      const sx = i++ % 2 ? 1 : -1, cx = sx * 18, cy = -222;
      orig(g, '#16301a', path, lw);
      g.save(); g.beginPath(); path(g); g.clip(); spiral(g, cx, cy, 20, sx * 1.3, '#b6ff3b', 3.2);
      g.fillStyle = 'rgba(214,255,150,.25)'; g.fillRect(cx - 20, cy - 16, 40, 32); g.restore();
      orig(g, null, path, lw);
    };
    try { fn(); } finally { tShape = orig; }
  }
  function dialBox(g, x, y, k) {
    g.save(); g.translate(x, y); g.scale(k, k);
    const box = gg => gg.roundRect(-46, -64, 92, 64, 12);
    tShape(g, '#5a6078', box, 4); tShade(g, box, '#454a60', gg => gg.rect(26, -70, 30, 80));
    tShape(g, '#b6ff3b', gg => gg.roundRect(-38, -58, 76, 18, 5), 2.4);
    tText(g, 'HYPNO 3000', 0, -45, 12, TOON.ink, '"Bungee"', 'center', 400);
    tShape(g, '#2b2842', gg => gg.arc(-14, -20, 15, 0, 6.2832), 3);
    g.save(); g.beginPath(); g.arc(-14, -20, 13, 0, 6.2832); g.clip(); spiral(g, -14, -20, 14, .5, '#b6ff3b', 2.4); g.restore();
    tShape(g, '#ff5a6a', gg => gg.arc(24, -22, 8, 0, 6.2832), 2.4);
    g.restore();
  }
  function notice(g, x, y, sc, rot) {
    g.save(); g.translate(x, y); g.rotate(rot); g.scale(sc, sc);
    tShape(g, '#fbfaf2', gg => gg.rect(-90, -115, 180, 230), 3 / sc);
    tText(g, 'RENT DUE', 0, -80, 30, TOON.ink, '"Bungee"', 'center', 400);
    tText(g, '$1,200', 0, -20, 50, '#c2233a', '"Bungee"', 'center', 400);
    tText(g, 'FRIDAY', 0, 34, 30, TOON.ink, '"Bungee"', 'center', 400);
    for (let i = 0; i < 3; i++) tLine(g, [-64, 62 + i * 11, 64 - (i % 2) * 30, 62 + i * 11], 2.2);
    g.save(); g.translate(28, 96); g.rotate(-.16); g.strokeStyle = '#c2233a'; g.lineWidth = 4; g.strokeRect(-54, -15, 108, 30);
    tText(g, 'FINAL NOTICE', 0, 1, 16, '#c2233a', '"Bungee"', 'center', 400); g.restore();
    g.restore();
  }
  COVER['vl21-rent-is-due'] = g => {
    // the landing: burgundy wallpaper, then a big hypno spiral over it
    g.fillStyle = '#5a1f2a'; g.fillRect(0, 0, W, H);
    for (let x = 0; x < W; x += 64) { g.fillStyle = '#6e2a33'; g.fillRect(x, 0, 22, H); }
    g.save(); g.globalAlpha = .9; g.fillStyle = '#2a1240'; g.beginPath(); g.arc(540, 1180, 1100, 0, 6.2832); g.fill();
    spiral(g, 540, 1180, 1300, .4, '#7a3fd0', 90); spiral(g, 540, 1180, 1300, .4 + .5, 'rgba(182,255,59,.28)', 30); g.restore();
    const top = g.createLinearGradient(0, 0, 0, 800); top.addColorStop(0, 'rgba(20,8,30,.92)'); top.addColorStop(1, 'rgba(20,8,30,0)');
    g.fillStyle = top; g.fillRect(0, 0, W, 800);
    // Cleo, right, deadpan
    drawCleo2(g, 800, 1990, 300, { expr: 'deadpan', look: -1, remote: false });
    // Vera, left, laughing, the box up beside her face
    const S = 320, VX = 320, VY = 2000, K = S / 100, R = { x: 74, y: -176 };
    withLenses(() => drawVera2(g, VX, VY, S, { expr: 'laugh', goggles: true, reachR: R }));
    const bx = VX + R.x * K, by = VY + R.y * K - 8 * K;
    dialBox(g, bx, by, 2.4);
    notice(g, 900, 1640, .95, .12);
    coverSparkles(g, [[150, 900, 22], [960, 860, 18], [560, 1720, 14]], '#e6ffb0');
  };
})();

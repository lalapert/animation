// Volt Labs 19 "Rocket Boots": HOW DO I STOP?! Vera, big and panicking, high over the neighborhood: her pink sheet streams behind her
// like a cape, and in her hand a rocket boot that is firing on its own, a long flame and smoke
// pouring down past the tiny rooftops. The boot, the flame, the puffs and the cape are copied from vl19-rocket-boots/film.js.
(() => {
  function blobs(g, list, fill, shade, lw = TOON.LW) {
    g.save(); g.lineWidth = lw * 2; g.strokeStyle = TOON.ink;
    for (const [x, y, r] of list) { g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.stroke(); }
    g.fillStyle = fill; for (const [x, y, r] of list) { g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.fill(); }
    if (shade) {
      g.beginPath(); for (const [x, y, r] of list) { g.moveTo(x + r, y); g.arc(x, y, r, 0, 6.2832); } g.clip();
      g.fillStyle = shade; for (const [x, y, r] of list) { g.beginPath(); g.arc(x + r * .12, y + r * .42, r * .82, 0, 6.2832); g.fill(); }
      g.fillStyle = fill; for (const [x, y, r] of list) { g.beginPath(); g.arc(x - r * .1, y - r * .16, r * .8, 0, 6.2832); g.fill(); }
    }
    g.restore();
  }
  const puff = (g, x, y, r, a = 1) => { g.save(); g.globalAlpha = a; blobs(g, [[x - r * .45, y + r * .1, r * .62], [x + r * .4, y + r * .05, r * .66], [x, y - r * .3, r * .7]], '#e9ecf3', '#c3c9d6', 3); g.restore(); };
  function flame(g, x, y, L, w) {
    const drop = (l, ww, col) => { g.beginPath(); g.moveTo(x - ww, y); g.bezierCurveTo(x - ww * 1.1, y + l * .45, x - ww * .25, y + l * .8, x, y + l); g.bezierCurveTo(x + ww * .25, y + l * .8, x + ww * 1.1, y + l * .45, x + ww, y); g.closePath(); g.fillStyle = col; g.fill(); };
    g.save(); g.lineWidth = TOON.LW * 1.4; g.strokeStyle = '#7a2a10';
    g.beginPath(); g.moveTo(x - w, y); g.bezierCurveTo(x - w * 1.1, y + L * .45, x - w * .25, y + L * .8, x, y + L); g.bezierCurveTo(x + w * .25, y + L * .8, x + w * 1.1, y + L * .45, x + w, y); g.stroke();
    drop(L, w, '#ff7a1a'); drop(L * .72, w * .7, '#ffd23f'); drop(L * .4, w * .38, '#fffbe6');
    g.restore();
  }
  function boot(g, x, y, k, rot) {
    g.save(); g.translate(x, y); g.rotate(rot); g.scale(k, k);
    g.save(); g.shadowColor = 'rgba(255,190,60,.9)'; g.shadowBlur = 60; flame(g, -8, 252, 330, 30); g.restore();
    const shaft = gg => gg.roundRect(-46, 0, 92, 178, 18);
    const foot = gg => { gg.moveTo(-46, 140); gg.lineTo(-48, 232); gg.lineTo(126, 232); gg.quadraticCurveTo(140, 232, 138, 212); gg.quadraticCurveTo(132, 168, 46, 150); gg.closePath(); };
    tShape(g, '#ff6a2a', foot, 3.6); tShade(g, foot, '#d9501a', gg => gg.rect(-60, 206, 210, 40));
    tShape(g, '#ff6a2a', shaft, 3.6); tShade(g, shaft, '#d9501a', gg => gg.rect(22, -10, 40, 200));
    tShape(g, '#2b2842', gg => gg.roundRect(-54, 226, 196, 20, 8), 3);
    tShape(g, '#3b3f52', gg => gg.roundRect(-36, 238, 56, 16, 6), 3);
    tShape(g, '#b6ff3b', gg => { gg.moveTo(-8, 40); gg.lineTo(22, 40); gg.lineTo(4, 88); gg.lineTo(24, 88); gg.lineTo(-14, 150); gg.lineTo(-2, 102); gg.lineTo(-20, 102); gg.closePath(); }, 2.6);
    const cuff = gg => gg.roundRect(-54, -10, 108, 36, 12);
    tShape(g, '#dfe6f0', cuff, 3.6); tShade(g, cuff, '#a9b3c6', gg => gg.rect(-60, 14, 120, 16));
    g.restore();
  }
  function cape(g, x, y, k) {
    const L = 300 * k, wv = i => Math.sin(i * 1.7) * 18 * k, a = [x - 54 * k, y - 128 * k], b = [x + 54 * k, y - 128 * k];
    const p = gg => {
      gg.moveTo(a[0], a[1]); gg.lineTo(b[0], b[1]);
      gg.quadraticCurveTo(x - L * .6, y - 170 * k + wv(1), x - L, y - 150 * k + wv(2));
      gg.quadraticCurveTo(x - (L + 20 * k), y - 40 * k + wv(3), x - L * .92, y + 10 * k + wv(4));
      gg.quadraticCurveTo(x - L * .5, y - 10 * k + wv(5), x, y - 20 * k); gg.closePath();
    };
    tShape(g, '#ff9ec8', p, 5);
    g.save(); g.beginPath(); p(g); g.clip(); g.fillStyle = '#e874a8'; g.fillRect(x - L * .55 - 200 * k, y - 60 * k, 400 * k, 120 * k);
    g.fillStyle = '#fff4fa'; for (let i = 0; i < 9; i++) { const u = .25 + (i % 3) * .26, v = Math.floor(i / 3); g.beginPath(); g.arc(x - L * u, y - 140 * k + v * 44 * k + wv(i) * .6, 7 * k, 0, 6.2832); g.fill(); }
    g.restore();
  }
  COVER['vl19-rocket-boots'] = g => {
    // the sky, high up: a sun burst behind her, speed lines, the neighborhood tiny at the bottom
    const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#2f7fe0'); sky.addColorStop(.55, '#86cbff'); sky.addColorStop(1, '#e6f6ff');
    g.fillStyle = sky; g.fillRect(0, 0, W, H);
    coverBurst(g, 470, 1080, ['#fff3b0', '#ffd23f', '#86cbff'], 16, .05);
    let a = 19; const R = () => (a = a * 16807 % 2147483647) / 2147483647;
    for (let r = 0; r < 3; r++) for (let x = -20; x < W; x += 50 + R() * 40) { const h = 30 + R() * 60 - r * 8, y = 1820 + r * 40; g.fillStyle = ['#b9a9d6', '#a796c8', '#9584ba'][r]; g.fillRect(x, y - h, 40 + R() * 30, h + 200); }
    g.save(); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineCap = 'round';
    for (let i = 0; i < 14; i++) { const x = 60 + R() * 960, y = 160 + R() * 1500, L = 120 + R() * 220; g.lineWidth = 4 + R() * 6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + L * .25, y + L); g.stroke(); }
    g.restore();
    for (const [x, y, r] of [[120, 300, 90], [960, 620, 70], [80, 1500, 80]]) blobs(g, [[x - r, y, r * .8], [x, y - r * .4, r], [x + r, y, r * .8]], '#ffffff', '#dfe9f6', 4);
    // Vera
    const BASE = 1820, Sz = 340, K = Sz / 100, VX = 420, HOLD = { x: 112, y: -215 };
    cape(g, VX, BASE, K);
    const hx = VX + HOLD.x * K, hy = BASE + HOLD.y * K;
    for (let i = 0; i < 6; i++) puff(g, hx + 10 + (i % 2 ? 40 : -40), hy + 900 + i * 140, 90 + i * 24, .95);
    boot(g, hx + 44, hy - 2 * K, 1.3, -.1);
    drawVera2(g, VX, BASE, Sz, { expr: 'fluster', tube: false, reachR: HOLD });
    blobs(g, [[VX - 230, BASE - 40, 120], [VX - 60, BASE - 10, 150], [VX + 120, BASE - 30, 130], [VX + 290, BASE + 20, 110]], '#ffffff', '#dfe3ee', 4);
    coverSparkles(g, [[930, 330, 22], [150, 760, 16], [980, 1060, 14]], '#fff6c8');
  };
})();

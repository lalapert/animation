// Volt Labs 20 "The Death Satellite": I LAUNCHED THE TOASTER?! Vera, big and flustered in the back yard, points up at
// the sky, where her "death satellite" turns out to be Cleo's chrome toaster riding a rocket flame, a slice of toast
// flying out. The toaster, the slice and the flame are copied from vl20-death-satellite/film.js.
(() => {
  const lerp = (a, b, k) => a + (b - a) * k, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const hex = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16));
  const mix = (a, b, k) => { const A = hex(a), B = hex(b); return 'rgb(' + A.map((v, i) => Math.round(lerp(v, B[i], clamp(k)))).join(',') + ')'; };
  const glow = () => {};
  function blobs(g, list, fill, shade, lw = TOON.LW) {            // a puffy union of circles: one outline around all, a shaded underside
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
  function flame(g, x, y, len, w, t, seed = 0) {
    if (len <= 2) return;
    const fl = 1 + .14 * Math.sin(t * 61 + seed * 3) + .08 * Math.sin(t * 37 + seed);
    const L = len * fl;
    const drop = (l, ww, col) => { g.beginPath(); g.moveTo(x - ww, y); g.bezierCurveTo(x - ww * 1.1, y + l * .45, x - ww * .25, y + l * .8, x, y + l); g.bezierCurveTo(x + ww * .25, y + l * .8, x + ww * 1.1, y + l * .45, x + ww, y); g.closePath(); g.fillStyle = col; g.fill(); };
    g.save(); g.lineWidth = TOON.LW * 1.4; g.strokeStyle = '#7a2a10';
    g.beginPath(); g.moveTo(x - w, y); g.bezierCurveTo(x - w * 1.1, y + L * .45, x - w * .25, y + L * .8, x, y + L); g.bezierCurveTo(x + w * .25, y + L * .8, x + w * 1.1, y + L * .45, x + w, y); g.stroke();
    drop(L, w, '#ff7a1a'); drop(L * .72, w * .7, '#ffd23f'); drop(L * .4, w * .38, '#fffbe6');
    g.restore();
  }
  function slice(g, x, y, k, rot = 0, toast = 0, o = {}) {       // origin: the bottom centre of the slice
    g.save(); g.translate(x, y); g.rotate(rot); g.scale(k * (o.sx || 1), k * (o.sy || 1));
    const p = gg => { gg.moveTo(-50, 0); gg.lineTo(-50, -92); gg.bezierCurveTo(-74, -112, -62, -150, -30, -146); gg.quadraticCurveTo(0, -162, 30, -146); gg.bezierCurveTo(62, -150, 74, -112, 50, -92); gg.lineTo(50, 0); gg.closePath(); };
    tShape(g, mix('#ecc888', '#9a5a22', toast), p, 3.6);
    g.save(); g.translate(0, -74); g.scale(.8, .8); g.translate(0, 74);
    g.fillStyle = mix('#fffaf0', '#e8a24a', toast); g.beginPath(); p(g); g.fill();
    if (toast > .5) { g.fillStyle = 'rgba(255,240,200,.55)'; g.beginPath(); g.ellipse(-16, -110, 14, 8, -.5, 0, 6.2832); g.fill(); }
    g.restore();
    g.restore();
  }
  function toaster(g, x, y, k, t, o = {}) {
    g.save(); g.translate(x, y); g.rotate(o.rot || 0); g.scale(k, k);
    if (o.cord) { tShape(g, null, gg => { gg.moveTo(-168, -70); gg.bezierCurveTo(-260, -40 + 20 * Math.sin(t * 2), -230, 90, -330, 60 + 16 * Math.sin(t * 2.4)); }, 5);
      tShape(g, '#3b3f52', gg => gg.roundRect(-372, 40 + 16 * Math.sin(t * 2.4), 48, 36, 6), 3); tLine(g, [-372, 50 + 16 * Math.sin(t * 2.4), -396, 50 + 16 * Math.sin(t * 2.4)], 4); tLine(g, [-372, 66 + 16 * Math.sin(t * 2.4), -396, 66 + 16 * Math.sin(t * 2.4)], 4); }
    if (!o.popped) for (const sx of [-62, 62]) slice(g, sx, -170, .9, 0, o.toast || 0);       // Cleo's bread in the slots
    const tr = o.tray || 0;
    if (tr > 0) { tShape(g, '#a9b3c6', gg => gg.roundRect(20 + 200 * tr, -46, 150, 26, 6), 3.4); tShape(g, '#3b3f52', gg => gg.roundRect(164 + 200 * tr, -50, 16, 34, 5), 3); }
    for (const s of [-1, 1]) tShape(g, '#3b3f52', gg => gg.roundRect(s * 125 - 25, -8, 50, 16, 6), 3);
    const body = gg => gg.roundRect(-170, -300, 340, 300, 56);
    tShape(g, '#dfe6f0', body, 4.4); tShade(g, body, '#a9b3c6', gg => gg.rect(100, -310, 90, 320));
    g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.roundRect(-140, -262, 24, 190, 12); g.fill();
    const gl = o.glow || 0;
    for (const sx of [-62, 62]) {
      tShape(g, '#2b2842', gg => gg.roundRect(sx - 54, -312, 108, 24, 10), 3.4);
      if (gl > 0) { g.save(); g.globalAlpha = gl; g.fillStyle = '#ff8a2a'; g.beginPath(); g.roundRect(sx - 48, -308, 96, 14, 7); g.fill(); g.restore(); glow(g, sx, -300, 70 * gl, '#ffa040'); }
    }
    const lv = o.lever ?? 0;
    tShape(g, '#3b3f52', gg => gg.roundRect(166, -250, 12, 170, 5), 2.6);
    tShape(g, '#2b2842', gg => gg.roundRect(170, -246 + 130 * lv, 44, 24, 8), 3);
    tShape(g, '#3b3f52', gg => gg.arc(112, -86, 24, 0, 6.2832), 3); tLine(g, [112, -86, 124, -100], 4);
    tShape(g, '#b6ff3b', gg => gg.roundRect(-136, -170, 196, 64, 10), 3);
    tText(g, 'PROPERTY', -38, -146, 23, TOON.ink, '"Bungee"', 'center', 400); tText(g, 'OF VERA', -38, -118, 23, TOON.ink, '"Bungee"', 'center', 400);
    g.restore();
  }
  
  // ---------------------------------------------------------------- the picnic table, the console and its big red button
  COVER['vl20-death-satellite'] = g => {
    const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#3d8fe8'); sky.addColorStop(.6, '#9fd6ff'); sky.addColorStop(1, '#e8f7ff');
    g.fillStyle = sky; g.fillRect(0, 0, W, H);
    coverBurst(g, 800, 1040, ['#fff3b0', '#ffd23f', '#9fd6ff'], 16, .05);
    for (const [x, y, r] of [[110, 260, 80], [980, 560, 66], [120, 1420, 70]]) blobs(g, [[x - r, y, r * .8], [x, y - r * .4, r], [x + r, y, r * .8]], '#ffffff', '#dfe9f6', 4);
    // the fence and the lab roofs at the bottom
    g.fillStyle = '#c98a4b'; for (let x = -10; x < W; x += 74) { g.beginPath(); g.moveTo(x, 1980); g.lineTo(x, 1600); g.lineTo(x + 32, 1570); g.lineTo(x + 64, 1600); g.lineTo(x + 64, 1980); g.fill(); g.strokeStyle = TOON.ink; g.lineWidth = 4; g.stroke(); }
    // the toaster in flight: smoke trail, the flame, a slice popping out
    for (let i = 0; i < 6; i++) blobs(g, [[940 + i * 22, 1180 + i * 130, 46 + i * 14]], '#eef1f7', '#c3c9d6', 3);
    g.save(); g.translate(860, 1000); g.rotate(-.22); g.shadowColor = 'rgba(255,190,60,.9)'; g.shadowBlur = 60; flame(g, 0, 0, 260, 64, 0); g.restore();
    toaster(g, 860, 1000, .72, 0, { rot: -.22, popped: true, glow: 1, lever: 0 });
    slice(g, 660, 880, .9, -.5, 1); slice(g, 1000, 780, .8, .45, 1);
    // Vera, huge, flustered, pointing up at it
    drawVera2(g, 360, 1900, 360, { expr: 'fluster', tube: false, point: .5 });
    coverSparkles(g, [[960, 760, 22], [600, 820, 16], [990, 1500, 14]], '#fff6c8');
  };
})();

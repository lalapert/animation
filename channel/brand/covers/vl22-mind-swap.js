// Volt Labs 22 "Mind Swap": MY HAIR'S PURPLE?! Vera, big, in her colander helmet, flustered, holding up a lock of hair that is
// now Cleo's lavender; Cleo beside her, smug, blonde now, thumb on the big red button. A lightning bolt splits the lab wall behind
// them. (The helmet is copied from vl22-mind-swap/film.js; the hair swap is the same LAB2 colour exchange.)
(() => {
  let HEADFX = null, HEADN = 0;
  function helmet(g, dy, col) {
    g.save(); g.translate(0, dy);
    const dome = gg => { gg.moveTo(-60, -256); gg.bezierCurveTo(-60, -312, -32, -328, 0, -328); gg.bezierCurveTo(32, -328, 60, -312, 60, -256); gg.closePath(); };
    tShape(g, '#c9cfdc', dome, 3.6);
    tShade(g, dome, '#9aa2b6', gg => gg.rect(22, -340, 50, 90));
    g.fillStyle = '#5a6078';
    for (const [hx, hy] of [[-34, -284], [-12, -292], [12, -292], [34, -284], [-22, -306], [0, -312], [22, -306], [-44, -266], [44, -266]]) { g.beginPath(); g.arc(hx, hy, 3.4, 0, 6.2832); g.fill(); }
    g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.arc(-8, -296, 30, 3.5, 4.3); g.stroke();
    tShape(g, '#7a8098', gg => gg.roundRect(-64, -264, 128, 14, 6), 3);
    for (const sx of [-1, 1]) tShape(g, '#ffd23f', gg => gg.roundRect(sx * 64 - 7, -268, 14, 22, 4), 2.6);
    tLine(g, [0, -328, 0, -350], 3.4);
    const gl = g.createRadialGradient(0, -360, 4, 0, -360, 34); gl.addColorStop(0, col); gl.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gl; g.globalAlpha = .7; g.beginPath(); g.arc(0, -360, 34, 0, 6.2832); g.fill(); g.globalAlpha = 1;
    tEllipse(g, 0, -360, 11, 11, col, 3);
    g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.ellipse(-4, -364, 3.5, 2.2, -.4, 0, 6.2832); g.fill();
    g.restore();
  }
  function bolt(g, pts, w) {
    const run = () => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) g.lineTo(p[0], p[1]); };
    g.save(); g.lineJoin = 'miter'; g.lineCap = 'round';
    g.globalAlpha = .35; run(); g.lineWidth = w * 4; g.strokeStyle = '#fff6a0'; g.filter = 'blur(18px)'; g.stroke(); g.filter = 'none'; g.globalAlpha = 1;
    run(); g.lineWidth = w + 10; g.strokeStyle = TOON.ink; g.stroke();
    run(); g.lineWidth = w; g.strokeStyle = '#fff7b0'; g.stroke();
    run(); g.lineWidth = w * .35; g.strokeStyle = '#ffffff'; g.stroke();
    g.restore();
  }
  COVER['vl22-mind-swap'] = g => {
    // the lab wall: dark green brick, a bolt down the middle
    g.fillStyle = '#12302a'; g.fillRect(0, 0, W, H);
    for (let r = 0, y = 0; y < H; r++, y += 64) for (let x = (r % 2) * -80; x < W; x += 160) { g.fillStyle = (r * 7 + x) % 3 ? '#18402f' : '#163b2c'; g.fillRect(x + 4, y + 4, 152, 56); }
    const top = g.createLinearGradient(0, 0, 0, 820); top.addColorStop(0, 'rgba(8,16,14,.94)'); top.addColorStop(1, 'rgba(8,16,14,0)');
    g.fillStyle = top; g.fillRect(0, 0, W, 820);
    bolt(g, [[600, 720], [520, 860], [610, 900], [500, 1060], [590, 1090], [520, 1240]], 34);
    // the swap: Vera wears Cleo's lavender hair, Cleo wears Vera's blonde
    const keep = { v: [LAB2.vera.hair, LAB2.vera.hairS, LAB2.vera.hairL], c: [LAB2.cleo.hair, LAB2.cleo.hairS, LAB2.cleo.hairL] };
    [LAB2.vera.hair, LAB2.vera.hairS, LAB2.vera.hairL] = keep.c; [LAB2.cleo.hair, LAB2.cleo.hairS, LAB2.cleo.hairL] = keep.v;
    const orig = l2End;
    l2End = function (gg, on) { if (HEADFX && (++HEADN % 2 === 0)) HEADFX(gg); return orig(gg, on); };
    try {
      HEADFX = gg => helmet(gg, 22, '#b6ff3b'); HEADN = 0;                       // Cleo, right: smug, thumb on the button
      drawCleo2(g, 810, 2010, 300, { expr: 'smug', look: -1, press: .3 });
      HEADFX = gg => helmet(gg, 0, '#c9b8ff'); HEADN = 0;                        // Vera, left: flustered, the purple lock in her hand
      drawVera2(g, 330, 2020, 330, { expr: 'fluster', reachR: { x: 52, y: -214 } });
    } finally { HEADFX = null; l2End = orig; [LAB2.vera.hair, LAB2.vera.hairS, LAB2.vera.hairL] = keep.v; [LAB2.cleo.hair, LAB2.cleo.hairS, LAB2.cleo.hairL] = keep.c; }
    coverSparkles(g, [[150, 930, 22], [960, 880, 18], [700, 1240, 14]], '#e6ffb0');
  };
})();

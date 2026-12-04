// Void Mart 16 "Security Footage": WHO HIRED THAT?! The counter's CCTV monitor, upper left: black-and-white feed, SECURITY CAMERA
// REC, STAFF ON SHIFT: 2, and the third employee (dark, cap, blank tag, faint smile) waving at the camera between Pip and Rae.
// In front, right: Pip, big, gasping, pointing at the monitor with her whole arm.
COVER['vm16-security-footage'] = g => {
  coverBurst(g, 400, 1050, ['#c8f0d6', '#5b3fb0', '#140c30'], 18, .03);
  coverSparkles(g, [[980, 830, 18], [90, 1340, 16], [1000, 1120, 14], [150, 1720, 14]], '#fff6c8');
  // the monitor
  const X = 50, Y = 790, Wd = 640, Ht = 500, sx = X + 26, sy = Y + 26, sw = Wd - 52, sh = Ht - 110;
  g.save(); g.translate(X + Wd / 2, Y + Ht / 2); g.rotate(-.035); g.translate(-(X + Wd / 2), -(Y + Ht / 2));
  tShape(g, '#3d3a4a', gg => gg.roundRect(X, Y, Wd, Ht, 30), 8);
  tShade(g, gg => gg.roundRect(X, Y, Wd, Ht, 30), '#2e2b3a', gg => gg.rect(X + Wd - 46, Y, 60, Ht));
  tText(g, 'CCTV', X + 90, Y + Ht - 44, 34, '#b9b4cc', '"Bungee"', 'center', 400);
  tEllipse(g, X + Wd - 80, Y + Ht - 46, 11, 11, '#57e38a', 4);
  g.save(); g.beginPath(); g.roundRect(sx, sy, sw, sh, 18); g.clip();
  g.fillStyle = '#b9cfbf'; g.fillRect(sx, sy, sw, sh);
  // shelves behind
  for (const [x0, w0] of [[sx + 10, 120], [sx + sw - 130, 120]]) for (let r = 0; r < 4; r++) {
    g.fillStyle = '#8fa898'; g.fillRect(x0, sy + 30 + r * 92, w0, 8);
    for (let k = 0; k < 4; k++) { g.fillStyle = k % 2 ? '#d6e6da' : '#a3bcab'; g.fillRect(x0 + 8 + k * 28, sy + 30 + r * 92 - 44 - (k % 3) * 6, 20, 44 + (k % 3) * 6); }
  }
  // Pip and Rae on the feed, gray, from high up
  g.save(); g.filter = 'grayscale(1) contrast(.9) brightness(1.15)';
  drawPip2(g, sx + 150, sy + sh + 150, 150, { expr: 'gasp', look: 2, armsDown: true });
  drawRae2(g, sx + sw - 150, sy + sh + 150, 150, { expr: 'deadpan', look: -2, scanner: false });
  g.restore();
  // the third employee: dark body, light vest, blank tag, cap, faint smile, waving with the whole arm
  const ex = sx + sw / 2 + 4, ey = sy + sh + 10, k = .95;
  g.save(); g.translate(ex, ey); g.scale(k, k);
  tTube(g, [46, -230, 84, -262, 98, -300, 108, -330, 110, -352], 30, '#2c2c34');          // waving arm (shoulder to hand)
  tHand(g, 112, -368, 17, '#3a3a46', '#2c2c34', true);
  tShape(g, '#2c2c34', gg => { gg.moveTo(-62, 0); gg.lineTo(-58, -200); gg.quadraticCurveTo(0, -248, 58, -200); gg.lineTo(62, 0); gg.closePath(); }, 5);
  tShape(g, '#dfe9e2', gg => { gg.moveTo(-50, 0); gg.lineTo(-46, -196); gg.lineTo(-16, -150); gg.lineTo(-16, 0); gg.closePath(); }, 4);
  tShape(g, '#dfe9e2', gg => { gg.moveTo(50, 0); gg.lineTo(46, -196); gg.lineTo(16, -150); gg.lineTo(16, 0); gg.closePath(); }, 4);
  tShape(g, '#f6faf7', gg => gg.roundRect(-46, -128, 26, 15, 3), 3);              // blank name tag
  tShape(g, '#2c2c34', gg => gg.rect(-14, -262, 28, 40), 4);                       // neck
  tShape(g, '#3a3a46', gg => gg.ellipse(0, -300, 46, 52, 0, 0, Math.PI * 2), 5);   // face
  g.lineWidth = 4; g.strokeStyle = '#8b8b98'; g.lineCap = 'round'; g.beginPath(); g.arc(0, -296, 18, .35, Math.PI - .35); g.stroke();
  tShape(g, '#1d1d24', gg => { gg.moveTo(-50, -312); gg.quadraticCurveTo(-48, -362, 0, -362); gg.quadraticCurveTo(48, -362, 50, -312); gg.closePath(); }, 5);   // cap
  tShape(g, '#1d1d24', gg => gg.roundRect(-58, -318, 116, 14, 6), 4);               // brim
  g.restore();
  // CCTV finish: green, scan lines, vignette
  g.globalCompositeOperation = 'multiply'; g.fillStyle = '#c8f0d6'; g.fillRect(sx, sy, sw, sh); g.globalCompositeOperation = 'source-over';
  g.fillStyle = 'rgba(0,0,0,.1)'; for (let y = sy; y < sy + sh; y += 6) g.fillRect(sx, y, sw, 3);
  const vg = g.createRadialGradient(sx + sw / 2, sy + sh / 2, sh * .35, sx + sw / 2, sy + sh / 2, sw * .65);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.35)'); g.fillStyle = vg; g.fillRect(sx, sy, sw, sh);
  g.save(); g.shadowColor = 'rgba(0,0,0,.75)'; g.shadowOffsetX = 3; g.shadowOffsetY = 3; g.fillStyle = '#f2f2f2';
  g.font = '400 30px "Bungee"'; g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillText('SECURITY CAMERA', sx + 20, sy + 34);
  g.textAlign = 'right'; g.fillText('REC', sx + sw - 18, sy + 34);
  g.font = '400 36px "Bungee"'; g.textAlign = 'left'; g.fillText('STAFF ON SHIFT: 2', sx + 20, sy + sh - 34);
  g.restore();
  g.fillStyle = '#ff2a3a'; g.beginPath(); g.arc(sx + sw - 104, sy + 34, 11, 0, Math.PI * 2); g.fill();
  g.restore();
  g.save(); g.lineWidth = 8; g.strokeStyle = TOON.ink; g.beginPath(); g.roundRect(sx, sy, sw, sh, 18); g.stroke(); g.restore();
  g.restore();
  // Pip, big, right, gasping; her left arm (screen left) points at the monitor, attached at the shoulder
  const s = 3.1, px = 760, base = 1960, P = TOON.pip;
  drawPip2(g, px, base, s * 100, { expr: 'gasp', reach: true, wave: false, look: -2.5, sweat: true });
  const shx = px - 52 * s, shy = base - 88 * s;
  tTube(g, [shx - 234, shy - 228, shx - 222, shy - 214, shx - 208, shy - 198], 5.5 * s, P.skin, P.skinS);   // the pointing finger (under the hand)
  tTube(g, [shx, shy, shx - 60, shy - 40, shx - 110, shy - 96, shx - 150, shy - 140, shx - 188, shy - 176], 20 * s, P.shirt, P.shirtS);
  tHand(g, shx - 200, shy - 188, 9.5 * s, P.skin, P.skinS);
};

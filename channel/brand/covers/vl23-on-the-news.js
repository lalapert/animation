// Volt Labs 23 "On the News": I'M TINY?! Vera, big, flustered, beside the little rooftop TV, where Sterling Bright beams
// and she is only the tiny "LOST DOGS" box in the corner. The city at dusk behind; the antenna sparking on the left.
COVER['vl23-on-the-news'] = g => {
  const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#120e2a'); sky.addColorStop(.35, '#3a2a62'); sky.addColorStop(.7, '#c8606a'); sky.addColorStop(1, '#ffb070');
  g.fillStyle = sky; g.fillRect(0, 0, W, H);
  let a = 23; const R = () => (a = a * 16807 % 2147483647) / 2147483647;
  for (let x = -20; x < W;) {                                         // the skyline, lit windows
    const w = 110 + R() * 150, top = 980 + R() * 360;
    g.fillStyle = '#271f45'; g.fillRect(x, top, w, H - top); g.strokeStyle = TOON.ink; g.lineWidth = 4; g.strokeRect(x, top, w, H - top + 4);
    for (let wy = top + 30; wy < H; wy += 48) for (let wx = x + 18; wx < x + w - 28; wx += 38) if (R() < .35) { g.fillStyle = '#ffd98a'; g.fillRect(wx, wy, 18, 24); }
    x += w + 10 + R() * 30;
  }
  // the antenna, sparking
  tLine(g, [120, 760, 120, 1920], 14);
  for (let i = 0; i < 5; i++) tLine(g, [120 - (110 - i * 16), 800 + i * 50, 120 + (110 - i * 16), 790 + i * 50], 7);
  g.save(); g.shadowColor = '#fff6a0'; g.shadowBlur = 50; coverSparkles(g, [[120, 760, 30], [190, 720, 16], [60, 730, 14]], '#fff6a0'); g.restore();
  // Vera, big, flustered
  drawVera2(g, 400, 2270, 460, { expr: 'fluster' });
  // the TV, bottom right: Sterling big, Vera in the lost dogs box
  const tx = 760, ty = 1500, tw = 520, th = 380;
  g.save(); g.translate(tx, ty); g.rotate(-.06);
  tShape(g, '#4b4560', gg => gg.roundRect(-tw / 2, -th / 2, tw, th, 30), 6);
  const sx = -tw / 2 + 28, sy = -th / 2 + 28, sw = tw - 56, sh = th - 90;
  g.save(); g.beginPath(); g.roundRect(sx, sy, sw, sh, 18); g.clip();
  const st = g.createLinearGradient(0, sy, 0, sy + sh); st.addColorStop(0, '#2a57a8'); st.addColorStop(1, '#122a5c'); g.fillStyle = st; g.fillRect(sx, sy, sw, sh);
  drawBright(g, -40, sy + sh + 40, 120, { expr: 'public', arms: false });
  tShape(g, '#2e2b45', gg => gg.rect(sx + sw - 120, sy + sh - 110, 100, 86), 4);
  g.save(); g.beginPath(); g.rect(sx + sw - 120, sy + sh - 110, 100, 86); g.clip();
  drawVera2(g, sx + sw - 70, sy + sh - 67 + 222 * .3 + 10, 30, { expr: 'fluster', arms: false }); g.restore();
  g.lineWidth = 4; g.strokeStyle = '#fbf7ff'; g.strokeRect(sx + sw - 120, sy + sh - 110, 100, 86);
  tText(g, 'LOST DOGS', sx + sw - 70, sy + sh - 128, 18, '#fff3c4', '"Bungee"', 'center', 400);
  g.restore();
  g.lineWidth = 6; g.strokeStyle = TOON.ink; g.beginPath(); g.roundRect(sx, sy, sw, sh, 18); g.stroke();
  g.restore();
};

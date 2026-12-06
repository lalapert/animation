// Void Mart 17 "Inventory Night": IT KEEPS GOING. Behind: the endless shelf, a tunnel of stock running back to a starry vanishing
// point, under the board SHELF 1 OF 1, with a can falling away inside. In front, right: Pip, big, sweating, gasping, holding her
// scanner in both hands and pointing it into the shelf.
COVER['vm17-inventory-night'] = g => {
  g.fillStyle = '#1c1446'; g.fillRect(0, 0, 1080, 1920);
  const T = { x0: 70, x1: 790, y0: 790, y1: 1920 }, VP = { x: 400, y: 1180 }, COLS = ['#ff5f7e', '#ffd23f', '#5fe3cc', '#b9a6ff', '#ff9a3d', '#7ef0ff'];
  const ring = s => ({ x0: VP.x + (T.x0 - VP.x) * s, x1: VP.x + (T.x1 - VP.x) * s, y0: VP.y + (T.y0 - VP.y) * s, y1: VP.y + (T.y1 - VP.y) * s });
  // the shelf frame around the mouth
  tShape(g, TOON.orange, gg => gg.rect(T.x0 - 46, T.y0 - 46, T.x1 - T.x0 + 92, 2000), 8);
  // the tunnel, far to near
  const N = 24, deep = ring(Math.pow(.8, N));
  const sky = g.createRadialGradient(VP.x, VP.y, 1, VP.x, VP.y, 90); sky.addColorStop(0, '#fff6c8'); sky.addColorStop(.3, '#9d7cff'); sky.addColorStop(1, '#0d0726');
  g.fillStyle = sky; g.fillRect(deep.x0 - 3, deep.y0 - 3, deep.x1 - deep.x0 + 6, deep.y1 - deep.y0 + 6);
  for (let i = N - 1; i >= 0; i--) {
    const so = Math.pow(.8, i), si = so * .8, o = ring(so), n = ring(si), lw = Math.max(.8, 6 * so), dk = i % 2;
    const quad = (p, f) => tShape(g, f, gg => { gg.moveTo(p[0], p[1]); for (let k = 2; k < p.length; k += 2) gg.lineTo(p[k], p[k + 1]); gg.closePath(); }, lw);
    quad([o.x0, o.y0, o.x1, o.y0, n.x1, n.y0, n.x0, n.y0], dk ? '#2a2160' : '#30266c');
    quad([o.x0, o.y1, o.x1, o.y1, n.x1, n.y1, n.x0, n.y1], dk ? '#3b2c78' : '#433286');
    for (const side of [0, 1]) {
      const xo = side ? o.x1 : o.x0, xn = side ? n.x1 : n.x0;
      quad([xo, o.y0, xn, n.y0, xn, n.y1, xo, o.y1], side ? (dk ? '#4a3a96' : '#5241a4') : (dk ? '#3e3186' : '#463894'));
      for (let j = 0; j < 4; j++) {
        const f = .2 + j * .2, yo = o.y0 + (o.y1 - o.y0) * f, yn = n.y0 + (n.y1 - n.y0) * f, ho = (o.y1 - o.y0) * .14, hn = (n.y1 - n.y0) * .14;
        const L = (a, b, k) => a + (b - a) * k, xa = L(xo, xn, .12), xb = L(xo, xn, .88), ya = L(yo, yn, .12), yb = L(yo, yn, .88), ha = L(ho, hn, .12), hb = L(ho, hn, .88);
        quad([xa, ya - ha, xb, yb - hb, xb, yb, xa, ya], COLS[(i * 3 + j * 2 + side) % 6]);
        tLine(g, [xo, yo, xn, yn], Math.max(1, 7 * so));
      }
    }
  }
  for (let k = 0; k < 16; k++) drawStar(g, VP.x + Math.sin(k * 7.1) * 46, VP.y + Math.cos(k * 3.7) * 52, 2 + (k % 3) * 1.6, '#fff6c8', .6);
  // a can falling away inside
  g.save(); g.translate(VP.x + 40, VP.y + 36); g.rotate(.6); g.scale(.9, .9);
  tShape(g, '#5fe3cc', gg => gg.roundRect(-19, -27, 38, 54, 6), 3); tShape(g, '#fbf7ff', gg => gg.rect(-19, -11, 38, 18), 2);
  g.restore();
  // the board over it
  tShape(g, '#1a1238', gg => gg.roundRect(150, 742, 560, 96, 16), 6);
  g.font = '400 58px "Bungee"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 9; g.strokeStyle = TOON.ink;
  g.strokeText('SHELF 1 OF 1', 430, 792); g.fillStyle = '#ffd23f'; g.fillText('SHELF 1 OF 1', 430, 792);
  coverSparkles(g, [[960, 900, 18], [70, 1420, 14], [1010, 1250, 14]], '#fff6c8');
  // Pip, big, right: sweating, gasping, the scanner in both hands, pointed into the shelf
  const s = 3.45, px = 790, base = 2110, A = 1.4;
  drawPip2(g, px, base, s * 100, { expr: 'gasp', look: -2.4, hold: true, sweat: true, blink: 0 });
  g.save(); g.translate(px, base); g.scale(s, s); g.translate(0, -104); g.rotate(-A);
  tShape(g, '#7a8098', gg => gg.roundRect(-5, -30, 10, 40, 3), 2.6);
  tShape(g, '#9aa0b8', gg => gg.roundRect(-24, -56, 48, 28, 7), 3);
  tShape(g, '#ff3355', gg => gg.roundRect(-16, -50, 32, 10, 3), 2);
  g.restore();
  // the red scan line into the depths
  const tip = { x: px - 44 * Math.sin(A) * s, y: base + (-104 - 44 * Math.cos(A)) * s };
  g.save(); g.strokeStyle = '#ff3355'; g.lineWidth = 9; g.shadowColor = '#ff3355'; g.shadowBlur = 24; g.globalAlpha = .9;
  g.beginPath(); g.moveTo(tip.x, tip.y); g.lineTo(VP.x + 6, VP.y + 10); g.stroke(); g.restore();
};

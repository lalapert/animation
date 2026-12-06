// Void Mart, episode 17: "Inventory Night" (length_test: current). Inventory night, one shelf left, and that shelf has no end: a
// section of the back wall is a tunnel of shelves running back to a starry vanishing point, under a board that reads SHELF 1 OF 1,
// COUNTED: 4,000,012. Pip scans into it, dazed: "Four million and twelve... This shelf has no end!" "Pip. It's one shelf." "One
// very deep shelf!" "Watch." Rae throws a can in; it shrinks away into the depths and never lands. "It's still falling." MAGS:
// "Infinite stock! We'll never sell out!" "We'll never finish counting." "Then count faster!" Pip: "Don't worry! I'll count from
// the inside!" and walks off; inside the shelf there are more Pips with scanners. "Rae! There's more of me in here!" "Great. Count
// them too." The can flies back out; Rae catches it without looking: "Four million and fourteen." The board flips to 4,000,014.
// Script: channel/scripts/VM17_inventory_night.md. Look 2 (TL.LOOK = 2, TL.ACT). Set: the aisle (sets.js measurements): the shelf
// unit in front hides everyone below the waist; the Pips inside the shelf stand behind boxes.
// Deterministic: render(t) draws frame t; window.EV lists the sound cues.
'use strict';
const cv = document.getElementById('c'), OUT = cv.getContext('2d', { alpha: false });
const SC = document.createElement('canvas'); SC.width = W; SC.height = H;
const c = SC.getContext('2d', { alpha: false });
const DUR = TL.DUR; window.DUR = DUR;
const V = Object.fromEntries(TL.VO.map(v => [v.id, v]));
const endOf = k => V[k].t + V[k].dur;
const smooth = (a, b, t) => ease(clamp((t - a) / (b - a)));
const lp = (p, q, k) => ({ x: lerp(p.x, q.x, k), y: lerp(p.y, q.y, k) });

// ---------------------------------------------------------------- layout (aisle world, 2160 wide)
const S = 190;
const RX = 760, RAEW = AISLE.top + 40;                       // Rae, left
const PX = 1080, PIPW = AISLE.top + 150;                     // Pip, right (her scanner clears the shelf top)
const TUN = { x0: 1210, x1: 1470, y0: 540, y1: AISLE.floor };  // the mouth of the endless shelf, in the back wall
const VP = { x: 1340, y: 905 };                              // its vanishing point
const RING = 0.8, NR = 26;                                   // each shelf section is 0.8 of the one in front of it
const MG = { x: 1700, y: 250, s: 160 };                      // MAGS, hanging from the ceiling past the shelf
const CBOARD = { x0: 1160, x1: 1520, y0: 318, y1: 512 };      // SHELF 1 OF 1 / COUNTED
const CAN = { w: 38, h: 54 };
const COLS = ['#ff5f7e', '#ffd23f', '#5fe3cc', '#b9a6ff', '#ff9a3d', '#7ef0ff'];
const ring = s => ({ x0: VP.x + (TUN.x0 - VP.x) * s, x1: VP.x + (TUN.x1 - VP.x) * s, y0: VP.y + (TUN.y0 - VP.y) * s, y1: VP.y + (TUN.y1 - VP.y) * s });
function signText(g, s, x, y, size, col, align = 'center', lw = 8) {
  g.font = `400 ${size}px "Bungee"`; g.textAlign = align; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.lineWidth = lw; g.strokeStyle = TOON.ink; g.strokeText(s, x, y); g.fillStyle = col; g.fillText(s, x, y);
}

// ---------------------------------------------------------------- the back set: fridges, and the endless shelf in the middle
function fridge(g, x, i) {
  tShape(g, '#3a2f74', gg => gg.rect(x, 300, 240, 880), 4);
  const glow = g.createLinearGradient(0, 320, 0, 1160); glow.addColorStop(0, '#bfe9ff'); glow.addColorStop(1, '#8fc4f0'); g.fillStyle = glow; g.fillRect(x + 14, 318, 212, 846);
  for (let sy = 470; sy < 1160; sy += 170) {
    tShape(g, '#e6e2f5', gg => gg.rect(x + 14, sy, 212, 8), 2);
    for (let k = 0; k < 6; k++) { const bx = x + 26 + k * 34, col = COLS[(k + i + sy) % 6];
      if ((k + sy / 10 + i) % 3 === 0) tShape(g, col, gg => gg.roundRect(bx, sy - 70, 26, 70, 8), 2.4); else { tShape(g, col, gg => gg.roundRect(bx, sy - 46, 26, 46, 5), 2.4); tShape(g, '#fbf7ff', gg => gg.rect(bx, sy - 32, 26, 10), 1.6); } }
  }
  g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 5; g.beginPath(); g.moveTo(x + 40, 360); g.lineTo(x + 90, 330); g.stroke();
}
function drawTunnel(g) {                                     // far to near: walls, shelves of stock, and the stars at the end
  const deep = ring(Math.pow(RING, NR));
  const sky = g.createRadialGradient(VP.x, VP.y, 1, VP.x, VP.y, 60); sky.addColorStop(0, '#fff6c8'); sky.addColorStop(.25, '#9d7cff'); sky.addColorStop(1, '#0d0726');
  g.fillStyle = sky; g.fillRect(deep.x0 - 2, deep.y0 - 2, deep.x1 - deep.x0 + 4, deep.y1 - deep.y0 + 4);
  for (let i = NR - 1; i >= 0; i--) {
    const so = Math.pow(RING, i), si = so * RING, o = ring(so), n = ring(si), lw = Math.max(.6, 3.2 * so), dark = i % 2 ? 0 : 1;
    const quad = (pts, fill) => tShape(g, fill, gg => { gg.moveTo(pts[0], pts[1]); for (let k = 2; k < pts.length; k += 2) gg.lineTo(pts[k], pts[k + 1]); gg.closePath(); }, lw);
    quad([o.x0, o.y0, o.x1, o.y0, n.x1, n.y0, n.x0, n.y0], dark ? '#2a2160' : '#30266c');                    // ceiling
    quad([o.x0, o.y1, o.x1, o.y1, n.x1, n.y1, n.x0, n.y1], dark ? '#3b2c78' : '#433286');                    // floor
    for (const side of [0, 1]) {
      const xo = side ? o.x1 : o.x0, xn = side ? n.x1 : n.x0;
      quad([xo, o.y0, xn, n.y0, xn, n.y1, xo, o.y1], side ? (dark ? '#4a3a96' : '#5241a4') : (dark ? '#3e3186' : '#463894'));   // the shelf unit's back
      for (let j = 0; j < 4; j++) {                                                                                             // four shelves of stock
        const f = .22 + j * .21, yo = lerp(o.y0, o.y1, f), yn = lerp(n.y0, n.y1, f), ho = (o.y1 - o.y0) * .15, hn = (n.y1 - n.y0) * .15;
        const a = .12, b = .88, xa = lerp(xo, xn, a), xb = lerp(xo, xn, b), ya = lerp(yo, yn, a), yb = lerp(yo, yn, b), ha = lerp(ho, hn, a), hb = lerp(ho, hn, b);
        quad([xa, ya - ha, xb, yb - hb, xb, yb, xa, ya], COLS[(i * 3 + j * 2 + side) % 6]);
        if (so > .12) { g.fillStyle = 'rgba(251,247,255,.85)'; g.beginPath(); g.moveTo(xa, ya - ha * .62); g.lineTo(xb, yb - hb * .62); g.lineTo(xb, yb - hb * .38); g.lineTo(xa, ya - ha * .38); g.closePath(); g.fill(); }
        tLine(g, [xo, yo, xn, yn], Math.max(.8, 4 * so));                                                                     // the shelf edge
        g.strokeStyle = '#fbf7ff'; g.lineWidth = Math.max(.5, 2.4 * so); g.beginPath(); g.moveTo(xo, yo + 2 * so); g.lineTo(xn, yn + 2 * si); g.stroke();
      }
    }
  }
  const sr = (() => { let a = 11; return () => { a = a * 16807 % 2147483647; return a / 2147483647; }; })();
  for (let k = 0; k < 14; k++) drawStar(g, VP.x + (sr() - .5) * 40, VP.y + (sr() - .5) * 46, 1.2 + sr() * 2.2, '#fff6c8', .5);
  tShape(g, null, gg => gg.rect(TUN.x0, TUN.y0, TUN.x1 - TUN.x0, TUN.y1 - TUN.y0), 5);
}
function buildBack() {
  const b = document.createElement('canvas'); b.width = AISLE.w; b.height = 2400; const g = b.getContext('2d');
  g.fillStyle = '#221a4f'; g.fillRect(0, 0, AISLE.w, 2400);
  for (let x = 60; x < AISLE.w; x += 420) { g.save(); g.shadowColor = '#e9e4ff'; g.shadowBlur = 30; tShape(g, '#f4f1ff', gg => gg.roundRect(x, 120, 300, 22, 10), 3); g.restore(); }
  for (let x = 40, i = 0; x < AISLE.w - 200; x += 260, i++) if (x + 240 < 1150 || x > 1530) fridge(g, x, i);
  // the wall around the endless shelf, its orange shelf frame and the board over it
  tShape(g, '#2c2160', gg => gg.rect(1130, 280, 420, AISLE.floor - 280), 4);
  tShape(g, TOON.orange, gg => gg.rect(TUN.x0 - 26, TUN.y0 - 26, TUN.x1 - TUN.x0 + 52, TUN.y1 - TUN.y0 + 26), 4);
  tShape(g, TOON.orangeS, gg => gg.rect(TUN.x1, TUN.y0 - 26, 26, TUN.y1 - TUN.y0 + 26), 0.01);
  drawTunnel(g);
  tShape(g, '#1a1238', gg => gg.roundRect(CBOARD.x0, CBOARD.y0, CBOARD.x1 - CBOARD.x0, CBOARD.y1 - CBOARD.y0, 14), 5);
  tShape(g, TOON.orange, gg => gg.roundRect(CBOARD.x0 + 14, CBOARD.y0 + 12, CBOARD.x1 - CBOARD.x0 - 28, 66, 10), 3.4);
  signText(g, 'SHELF 1 OF 1', (CBOARD.x0 + CBOARD.x1) / 2, CBOARD.y0 + 47, 42, '#ffffff', 'center', 7);
  signText(g, 'COUNTED', (CBOARD.x0 + CBOARD.x1) / 2, CBOARD.y0 + 104, 28, '#ffd23f', 'center', 6);
  // the floor
  tShape(g, '#3b2c78', gg => gg.rect(-10, AISLE.floor, AISLE.w + 20, 1300), 4);
  for (let x = 0; x < AISLE.w; x += 160) tLine(g, [x, AISLE.floor, x - 80, 2400], 2);
  // the hanging sign: INVENTORY NIGHT
  tLine(g, [700, 0, 700, 304], 3); tLine(g, [1060, 0, 1060, 304], 3);
  tShape(g, '#fbf7ff', gg => gg.roundRect(610, 300, 540, 104, 14), 4);
  tShape(g, '#e23b4a', gg => gg.roundRect(622, 312, 516, 80, 10), 0.01);
  signText(g, 'INVENTORY NIGHT', 880, 353, 46, '#ffffff', 'center', 7);
  if (typeof k2Haze === 'function') k2Haze(b);
  return b;
}
let BACK = null;

// ---------------------------------------------------------------- the COUNTED board (4,000,012 -> 13 -> 14)
const fmt = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
function drawCount(g, t) {
  const flips = [TL.BEEP1, TL.FLIP], n = 4000012 + flips.filter(f => t >= f).length;
  const last = flips.filter(f => t >= f).pop(), f = last != null ? clamp((t - last) / .24) : 1;
  const cx = (CBOARD.x0 + CBOARD.x1) / 2, cy = CBOARD.y0 + 152, sy = f < .5 ? 1 - f * 2 : f * 2 - 1;
  const shown = f < .5 ? n - 1 : n, pop = last != null && f >= 1 ? .1 * Math.exp(-(t - last - .24) * 6) : 0;
  g.save(); g.translate(cx, cy); g.scale(1 + pop, Math.max(.05, sy));
  signText(g, fmt(shown), 0, 0, 52, last === TL.FLIP && f >= .5 ? '#7ef0ff' : '#ffffff', 'center', 8);
  g.restore();
}

// ---------------------------------------------------------------- props: the can, the scanner
function canAt(g, x, y, s = 1, rot = 0, col = '#ff5f7e') {   // a soda can, centred on (x, y)
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  tShape(g, col, gg => gg.roundRect(-CAN.w / 2, -CAN.h / 2, CAN.w, CAN.h, 6), 2.6);
  tShape(g, '#c9c3dc', gg => gg.roundRect(-CAN.w / 2 + 2, -CAN.h / 2 - 4, CAN.w - 4, 6, 3), 2);
  tShape(g, '#fbf7ff', gg => gg.rect(-CAN.w / 2, -CAN.h / 2 + 16, CAN.w, 18), 1.6); tText(g, 'VOID', 0, -CAN.h / 2 + 25, 10, TOON.ink, '"Bungee"', 'center', 400);
  g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(-CAN.w / 2 + 5, -CAN.h / 2 + 6, 4, CAN.h - 12);
  g.restore();
}
// the scanner in Pip's two hands (rig 'hold' puts them at local (+-14, -104)): a thin grip between the hands, the head above
function scanner(g, x, y, s, lit, ang = 1.2) {               // tilted toward the shelf so it never covers her face
  g.save(); g.translate(x, y); g.scale(s / 100, s / 100); g.translate(0, -104); g.rotate(ang);
  tShape(g, '#7a8098', gg => gg.roundRect(-5, -30, 10, 40, 3), 2.6);
  tShape(g, '#9aa0b8', gg => gg.roundRect(-24, -56, 48, 28, 7), 3);
  tShape(g, lit ? '#ff3355' : '#a8243e', gg => gg.roundRect(-16, -50, 32, 10, 3), 2);
  if (lit) { g.save(); g.shadowColor = '#ff3355'; g.shadowBlur = 18; g.fillStyle = '#ff7a8f'; g.fillRect(-14, -48, 28, 6); g.restore(); }
  g.restore();
}
const SCAN_TIP = { x: 44 * Math.sin(1.2), y: -104 - 44 * Math.cos(1.2) };   // the scanner head, rig units
const beepOn = (t, list) => list.some(b => t >= b && t < b + .18);

// ---------------------------------------------------------------- Pip: dazed counting, proud, determined; walks off to go in
const BEEPS = [TL.BEEP0, TL.BEEP1];
const pipWalk = t => travel(t, TL.WALK0, PX, 1880, 100, 2.4);
function pipExpr(t) {
  let e = 'worried';
  if (t >= V.L3.t - .2) e = 'grin';
  if (t >= TL.REL - .1) e = 'gasp';
  if (t >= V.L6.t + .5) e = 'worried';
  if (t >= V.L9.t - .2) e = 'grin';
  return e;
}
function pipOpts(t) {
  const o = { expr: pipExpr(t), mouth: mouthFor('PIP', t), blink: blinkAt(3, t), look: 1.6, hold: true, sweat: t < V.L3.t - .2 };
  if (t >= V.L1.t + 1.9 && t < V.L3.t - .2) o.look = -1.4;                    // "This shelf has no end!" to Rae
  if (t >= V.L3.t - .2 && t < TL.PICK) o.look = 0;                            // proud, to us
  if (t >= TL.PICK && t < TL.REL + .2) o.look = -1.8;                         // watches Rae's can
  if (t >= TL.REL + .2) o.look = 2;                                           // ... into the shelf
  if (t >= V.L9.t - .2) o.look = 0;
  return o;
}
function drawPipHere(g, t) {
  const tr = pipWalk(t);
  if (t >= TL.ENTER || tr.x > 1820) return;                                  // she is inside the shelf now
  const o = pipOpts(t), bob = Math.sin(t * 2.1) * 2 + (speaking('PIP', t) ? Math.sin(t * 15) * 2.5 : 0);
  if (t > TL.WALK0) {
    const wb = walkBob(tr.dist, 100, 9);
    drawTraveller(g, (gg, x, y, s, oo) => drawPip2(gg, x, y, s, oo), tr.x, PIPW, S, Object.assign(o, { armsDown: false }), wb, 1);
    g.save(); g.translate(tr.x, PIPW + wb.dy); g.rotate(wb.rot); scanner(g, 0, 0, S, false); g.restore();
    return;
  }
  drawPip2(g, PX, PIPW + bob, S, o);
  scanner(g, PX, PIPW + bob, S, beepOn(t, BEEPS));
}
function beam(g, t) {                                         // the scanner's red line into the shelf on each beep
  for (const b of BEEPS) {
    const k = (t - b) / .18; if (k < 0 || k > 1) continue;
    const x0 = PX + SCAN_TIP.x * S / 100, y0 = PIPW + SCAN_TIP.y * S / 100, x1 = VP.x - 30, y1 = VP.y + 60;
    g.save(); g.globalAlpha = Math.sin(Math.PI * k); g.strokeStyle = '#ff3355'; g.lineWidth = 6; g.shadowColor = '#ff3355'; g.shadowBlur = 16;
    g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.restore();
  }
}

// ---------------------------------------------------------------- Rae: picks up a can, throws it in; catches it without looking
const u = S / 100;
const raeHome = { x: 22, y: -19 };                           // her right hand at rest on the shelf top (rig local units)
const SHELF_CAN = { x: 70, y: (AISLE.top - RAEW) / u - CAN.h / 2 / u + 2 };   // the can standing on the shelf top, by her right hand
const WIND = { x: 34, y: -248 }, REL = { x: 128, y: -226 }, CATCH = { x: 118, y: -184 };
const raeY = t => RAEW + Math.sin(t * 1.7 + 1) * 1.5;
function raeHand(t) {                                        // local target of her right hand (null = the rig's own rest pose)
  if (t >= TL.PICK && t < TL.REL + .45) {
    let p = lp(raeHome, SHELF_CAN, smooth(TL.PICK, TL.PICK + .3, t));
    if (t >= TL.RAISE) p = lp(SHELF_CAN, WIND, smooth(TL.RAISE, TL.RAISE + .45, t));
    if (t >= TL.REL - .18) p = lp(WIND, REL, smooth(TL.REL - .18, TL.REL, t));
    if (t >= TL.REL + .05) p = lp(REL, raeHome, smooth(TL.REL + .05, TL.REL + .45, t));
    return p;
  }
  if (t >= TL.CATCH - .35) {
    let p = lp(raeHome, CATCH, smooth(TL.CATCH - .35, TL.CATCH - .05, t));
    const dip = t >= TL.CATCH ? 10 * Math.exp(-(t - TL.CATCH) * 9) * Math.sin((t - TL.CATCH) * 30) : 0;
    return { x: p.x, y: p.y + Math.abs(dip) };
  }
  return null;
}
const raeHolds = t => (t >= TL.PICK + .3 && t < TL.REL) || t >= TL.CATCH;
function raeOpts(t) {
  const o = { expr: 'deadpan', look: 1.4, blink: blinkAt(1, t), mouth: mouthFor('RAE', t), scanner: false };
  if (t >= V.L2.t && t < endOf('L2') + .3) o.look = 1.8;
  if (t >= TL.PICK && t < TL.REL + .6) o.look = 2;
  if (t >= V.L6.t) { o.look = 2.2; }                         // up at MAGS
  if (t >= V.L7.t) { o.look = 0; o.expr = 'annoyed'; }
  if (t >= V.L9.t) { o.look = 1.6; o.expr = 'deadpan'; }
  if (t >= TL.WALK0 + .3) o.look = 2.4;                       // watching her go
  if (t >= V.L10.t) o.look = 2;
  if (t >= V.L11.t) { o.look = 0; o.expr = 'sigh'; }
  if (t >= endOf('L11') + .2) { o.look = -.6; o.expr = 'deadpan'; }   // the catch: she never looks
  const h = raeHand(t); if (h) o.reachR = h;
  return o;
}
function drawRaeHere(g, t) {
  const y = raeY(t), o = raeOpts(t);
  if (t < TL.PICK + .3) canAt(g, RX + SHELF_CAN.x * u, AISLE.top - CAN.h / 2 + 2, 1, 0, '#5fe3cc');   // the can on the shelf top
  drawRae2(g, RX, y, S, o);
  if (raeHolds(t) && o.reachR) {                              // the can in her hand (the rig's hand stays on top of it)
    const hx = RX + o.reachR.x * u, hy = y + o.reachR.y * u;
    canAt(g, hx + 4, hy - 26, 1, t >= TL.CATCH ? 0 : -.2, '#5fe3cc');
    tHand(g, o.reachR.x * u + RX, hy, 9.5 * u, TOON.rae.skin, TOON.rae.skinS);
  }
}

// ---------------------------------------------------------------- the can's trip: across the frame, into the shelf, gone; and back
const MOUTH = { x: 1330, y: 1010 };
function flyingCan(g, t, inside) {
  let p = null, s = 1, rot = 0, isIn = false;
  if (t >= TL.REL && t < TL.IN) {                             // across the aisle to the mouth of the shelf
    const k = (t - TL.REL) / (TL.IN - TL.REL), h0 = { x: RX + REL.x * u, y: RAEW + REL.y * u - 26 };
    p = lp(h0, MOUTH, k); p.y -= 240 * 4 * k * (1 - k); s = lerp(1, .78, k); rot = k * 7;
  } else if (t >= TL.IN && t < TL.IN + 6) {                   // into the depths: smaller and smaller, never landing
    const k = .78 * Math.exp(-(t - TL.IN) * 1.25); if (k < .012) return;
    const f = k / .78; p = { x: VP.x + (MOUTH.x - VP.x) * f, y: VP.y + (MOUTH.y - VP.y) * f + 30 * f * (1 - f) }; s = k; rot = 7 + (t - TL.IN) * 6; isIn = true;
  } else if (t >= TL.RET0 && t < TL.OUT) {                    // back out of the depths
    const f = Math.exp((t - TL.OUT) * 4.2); p = { x: VP.x + (MOUTH.x - VP.x) * f, y: VP.y + (MOUTH.y - VP.y) * f }; s = .78 * f; rot = -t * 9; isIn = true;
  } else if (t >= TL.OUT && t < TL.CATCH) {                   // across the aisle into Rae's hand
    const k = (t - TL.OUT) / (TL.CATCH - TL.OUT), h1 = { x: RX + CATCH.x * u + 4, y: RAEW + CATCH.y * u - 26 };
    p = lp(MOUTH, h1, k); p.y -= 200 * 4 * k * (1 - k); s = lerp(.78, 1, k); rot = -(1 - k) * 6;
  }
  if (!p || isIn !== inside) return;
  if (isIn) { g.save(); g.beginPath(); g.rect(TUN.x0, TUN.y0, TUN.x1 - TUN.x0, TUN.y1 - TUN.y0); g.clip(); }
  canAt(g, p.x, p.y, s, rot, '#5fe3cc');
  if (isIn) g.restore();
}

// ---------------------------------------------------------------- inside the shelf: more Pips (drawn small, Look 1), behind boxes
const PIPS = [[1.2, -60, 1], [2.4, 62, 0], [3.3, -60, 0], [4.2, 58, 0], [5.2, -52, 0], [6.3, 48, 0], [7.5, -40, 0], [8.8, 36, 0]];   // [section, x offset, the one who walked in]
function insidePips(g, t) {
  if (t < TL.ENTER) return;
  g.save(); g.beginPath(); g.rect(TUN.x0, TUN.y0, TUN.x1 - TUN.x0, TUN.y1 - TUN.y0); g.clip();
  K2.busy++;
  try {
    for (let i = PIPS.length - 1; i >= 0; i--) {
      const [d, dx, main] = PIPS[i], s = Math.pow(RING, d), sc = 62 * s, x = VP.x + dx * s, floor = VP.y + (TUN.y1 - VP.y) * s, wy = floor - 44 * s;
      const pop = smooth(TL.ENTER + i * .12, TL.ENTER + i * .12 + .25, t);
      if (pop <= 0) continue;
      const lit = Math.sin(t * 7 + i * 2.3) > .6;
      const o = main ? { expr: 'grin', mouth: mouthFor('PIP', t), blink: blinkAt(3, t), look: -1.5, wave: true, wavePhase: t * 11 }
        : { expr: i % 2 ? 'gasp' : 'grin', blink: blinkAt(5 + i, t), look: (i % 2 ? 1 : -1) * 1.2, hold: true };
      drawPip2(g, x, wy + (1 - pop) * 40 * s, sc, o);
      if (!main) scanner(g, x, wy + (1 - pop) * 40 * s, sc, lit, dx > 0 ? -1.2 : 1.2);
      tShape(g, COLS[(i + 2) % 6], gg => gg.rect(x - 44 * s, wy - 6 * s, 88 * s, floor - wy + 6 * s), Math.max(.8, 3 * s));   // a box of stock in front
      tShape(g, '#fbf7ff', gg => gg.rect(x - 32 * s, wy + 8 * s, 64 * s, 12 * s), Math.max(.5, 1.6 * s));
    }
  } finally { K2.busy--; }
  g.restore();
}

// ---------------------------------------------------------------- MAGS on his ceiling mount
function drawMagsHere(g, t) {
  tShape(g, '#3a2a6a', gg => gg.rect(MG.x - 8, 0, 16, MG.y + 4), 4);
  const glow = t >= V.L6.t && t < endOf('L6') + .3 ? 70 : 26;
  drawMags(g, MG.x, MG.y, MG.s, { talk: talkLevel('MAGS', t), glow });
  if (t >= V.L6.t && t < endOf('L6') + .2) for (let i = 0; i < 6; i++) {                              // infinite stock!
    const k = ((t - V.L6.t) * .9 + i / 6) % 1, a = i / 6 * 6.2832 + t * .8, fy = MG.y + 54 * MG.s / 100;
    g.save(); g.globalAlpha = Math.sin(Math.PI * k);
    drawStar(g, MG.x + Math.cos(a) * (130 + 30 * k), fy + Math.sin(a) * (80 + 20 * k), 16, ['#ffd23f', '#ffffff', '#7ef0ff'][i % 3], 3);
    g.restore();
  }
}

// ---------------------------------------------------------------- cameras (Look 2)
SHOT2.extra.PIP = [PX, PIPW - 170 * u, S, 90];
SHOT2.extra.RAE = [RX, RAEW - 222 * u, S, 78];
SHOT2.extra.MAGS = [MG.x, MG.y + 54 * MG.s / 100, MG.s, 100];
const MAGSF = MG.y + 54 * MG.s / 100;
const CAM = Object.assign({}, VMCAM, {
  OPEN: [1080, 990, 1.2, 1.24],                               // frame 1: the endless shelf, the board, the sign, Pip scanning, Rae
  PIP_MED: [1080, 1330, 1.7, 1.78],
  RAE_CU: [730, 1102, 2.5, 2.6],
  PIP_CU: [1090, 1301, 2.6, 2.75],
  THROW: [1060, 1000, 1.25, 1.28],
  TUNNEL: [1402, 890, 2.95, 3.45],                            // the can shrinking away (push into the depths)
  MAGS_CU: [MG.x, MAGSF + 200 / 2.6, 2.6, 2.7],
  RAE_CU2: [740, 1102, 2.5, 2.85],
  MAGS_PUSH: [MG.x, MAGSF + 200 / 2.6, 2.6, 3.0],
  OTS_PIP: SHOT2.fx('OTS_PIP', SHOT2.ots('RAE', 'PIP', { fill: .4, eyeAt: 760 })),
  WALK: [1220, 990, 1.2, 1.22],
  TUNNEL2: [1330, 1050, 2.9, 3.15],                            // inside: more of her
  RAE_MED: [800, 1150, 1.75, 1.8],
  END: [1080, 990, 1.2, 1.22],                                // as frame 1; faces under y 780 for the card
});

// ---------------------------------------------------------------- frame
function drawScene(t) {
  const shot = shotAt(t), n = shot[0], sk = (t - shot[1]) / Math.max(.01, shot[2] - shot[1]);
  c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#221a4f'; c.fillRect(0, 0, W, H);
  applyCam(c, CAM[n], sk, 0);
  c.drawImage(BACK, 0, 0);
  drawCount(c, t);
  flyingCan(c, t, true);
  insidePips(c, t);
  drawMagsHere(c, t);
  drawRaeHere(c, t);
  drawPipHere(c, t);
  c.drawImage(AISLE.front, 0, AISLE.top);
  beam(c, t);
  flyingCan(c, t, false);
  glassStreaks(c, .5);
}
function render(t) { t = clamp(t, 0, DUR - 1e-3); drawScene(t); composeFrame(OUT, SC, t); endCard(OUT, t, 'vm'); }
window.render = render;

// ---------------------------------------------------------------- sound cues (natural sound: what we see, in the store's room)
window.EV = [
  { type: 'beep', t: TL.BEEP0, pan: .25 },                                                        // frame 1: the scanner
  { type: 'beep', t: TL.BEEP1, pan: .25 },
  { type: 'flip', t: TL.BEEP1 + .05, pan: .3, g: .8 },                                            // COUNTED: 4,000,013
  { type: 'can', t: TL.PICK + .3, pan: -.2 },                                                     // Rae takes the can off the shelf
  { type: 'whoosh', t: TL.REL, pan: 0 },                                                          // the throw
  { type: 'fall', t: TL.IN - .1, pan: .2 },                                                       // falling, falling ... no landing
  { type: 'fall_lo', t: TL.IN + .75, pan: .2 },
  { type: 'fall_lo2', t: TL.IN + 1.6, pan: .2 },
  { type: 'sparkle', t: V.L6.t + .05, pan: .4 },                                                  // MAGS lights up
  ...footfalls(TL.WALK0, PX, 1880, 100, 2.4).filter(x => x < TL.ENTER).map(x => ({ type: 'step', t: x, pan: .35 })),
  { type: 'beep', t: TL.ENTER + .35, pan: .1, g: .6 },                                            // inside: more scanners
  { type: 'beep', t: TL.ENTER + .62, pan: .3, g: .5 },
  { type: 'beep', t: TL.ENTER + .8, pan: -.1, g: .45 },
  { type: 'beep', t: endOf('L10') + .1, pan: .2, g: .5 },
  { type: 'whoosh', t: TL.OUT - .1, pan: .2 },                                                    // the can flies back out
  { type: 'can', t: TL.CATCH, pan: -.25 },                                                        // the catch
  { type: 'flip', t: TL.FLIP, pan: .3 },                                                          // COUNTED: 4,000,014
  { type: 'sparkle', t: TL.FLIP + .22, pan: .3, g: .6 },
];

(async () => {
  try {
    await toonFonts('../channel/brand/fonts/');
    buildStore(); buildAisle(); BACK = buildBack();
    if (typeof lintShots === 'function') lintShots(TL.SHOTS, CAM);
    render(0);
    window.READY = true;
  } catch (e) { window.INIT_ERROR = String(e && e.stack || e); }
})();

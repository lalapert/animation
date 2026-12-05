// Volt Labs, episode 16: "3 AM Run" (length_test: current; a Void Mart crossover). Vera's phone-booth teleporter breaks and drops
// her and Cleo behind the Void Mart counter at 3 AM. Frame 1: a white flash fades on the smoking booth (TELEPORTER), the clock on
// 3:00 AM, Vera dizzy in the smoke with stars round her head, Rae sipping. "It worked! Behold, my volcano lair!" "Paper or plastic?"
// "I'm not a customer! I'm a supervillain!" MAGS: "A supervillain? Join our rewards club!" "Do members get a discount?" "Ten percent!
// Evil excluded!" The booth door falls off; Cleo yanks the receiver, the cord snaps: "The booth's broken." She walks across behind
// Vera and puts the receiver on the counter. "Coffee's free after three." Rae slides her a cup; they sip in sync. "I live here now."
// "Your shift starts at ten." "Cleo! We have a world to conquer!" "Fine! I'll conquer it alone!" She marches into the booth, strikes
// a pose, Cleo presses her remote: zap, gone. The sync sip again. Zap: Vera shoots out along the counter behind Cleo, bounces off
// Rae and lands back where she started, dizzy, stars and all. "Paper or plastic?" "...Plastic."
// Script: channel/scripts/VL16_3_am_run.md. Look 2 (TL.LOOK = 2, TL.ACT, SHOT2 cameras; vmkit.js how-to).
// Vera and Cleo: channel/brand/lab.js; Rae and MAGS: toon.js; the store: vmkit.js buildStore (unchanged). The booth, the clock, the
// receiver and the cup are drawn here. The counter hides everyone from the waist down (runbook §2.2).
'use strict';
const cv = document.getElementById('c'), OUT = cv.getContext('2d', { alpha: false });
const SC = document.createElement('canvas'); SC.width = W; SC.height = H;
const c = SC.getContext('2d', { alpha: false });
const DUR = TL.DUR; window.DUR = DUR;
const V = Object.fromEntries(TL.VO.map(v => [v.id, v]));
const endOf = k => V[k].t + V[k].dur;
const during = (k, t, pre = .1, post = .2) => t >= V[k].t - pre && t < endOf(k) + post;
const smooth = (a, b, t) => ease(clamp((t - a) / (b - a)));
const S = 190, K = S / 100;
const VX0 = 320, CB = 150, CM = 530, RX = RAE.x;                  // Vera's spot, Cleo in the booth / at the counter, Rae
const BOOTH = { x0: 10, x1: 300, top: 600 };                       // the phone booth, behind the counter at far left
const CLOCK = { x: 540, y: 500 };                                   // over the STAFF ONLY door
const lerp2 = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) });
const sip = (a, hold, t) => smooth(a, a + .35, t) * (1 - smooth(a + .35 + hold, a + .75 + hold, t));
K2.set = 'vm';                                                      // the store's light (sign side pink, fridge side cyan) on all four

// ---------------------------------------------------------------- Vera: where she is and what she does
const ZAPOUT = t => t >= TL.ZAP1 && t < TL.ZAP2;                    // gone (in transit)
function veraX(t) {
  if (t < TL.MARCH0) return VX0;
  if (t < TL.MARCH1) return lerp(VX0, CB + 10, smooth(TL.MARCH0, TL.MARCH1 - .1, t));
  if (t < TL.ZAP2) return CB + 10;
  if (t < TL.BUMP) { const u = clamp((t - TL.ZAP2) / (TL.BUMP - TL.ZAP2)); return lerp(CB + 10, 640, u * u * (2 - u) * .5 + u * .5); }   // shot out, fast
  const u = clamp((t - TL.BUMP) / (TL.LAND - TL.BUMP)); return lerp(640, VX0, 1 - Math.pow(1 - u, 3));      // off Rae, back to her spot
}
const dizzy = t => t < TL.POP || t >= TL.LAND - .1;                // frame 1, and from the landing to the end (the same pose)
function veraLean(t) {                                              // a shear about the counter line: + = top trails left
  if (t < TL.POP) return .035 * Math.sin(t * 4.2);                    // swaying, dazed
  if (t >= TL.ZAP2 && t < TL.BUMP) return .1;                          // rocketing right
  if (t >= TL.BUMP && t < TL.LAND) return -.09 * (1 - smooth(TL.BUMP, TL.LAND, t)) + .05 * Math.sin((t - TL.BUMP) * 18) * (1 - smooth(TL.BUMP, TL.LAND + .2, t));
  if (dizzy(t)) return .03 * Math.sin(t * 4.2) * (1 - smooth(V.L14.t - .3, V.L14.t + .1, t));
  return 0;
}
function veraState(t) {
  const o = { expr: 'scheme', mouth: mouthFor('VERA', t), blink: blinkAt(0, t), tube: false };
  const marching = t >= TL.MARCH0 && t < TL.MARCH1 - .05;
  if (dizzy(t) || (t >= TL.ZAP2 && t < TL.LAND)) {
    o.expr = 'fluster'; o.blink = true;                                // eyes shut, dazed
    const sw = t >= TL.ZAP2 && t < TL.BUMP ? -26 : t >= TL.BUMP && t < TL.LAND ? 22 * (1 - smooth(TL.BUMP, TL.LAND, t)) : 5 * Math.sin(t * 4.2);
    o.armsDown = { l: sw, r: sw, bend: 0 };
    if (t >= V.L14.t - .25 && t >= TL.LAND) { o.blink = blinkAt(0, t); }   // "...Plastic.": eyes open, defeated
    return o;
  }
  if (t < endOf('L1') + .2) { o.cheer = true; o.expr = 'laugh'; return o; }          // "Behold, my volcano lair!"
  if (t < V.L3.t) { o.expr = 'fluster'; return o; }                                   // "Paper or plastic?"
  if (t < V.L4.t) { o.expr = 'fluster'; o.point = smooth(V.L3.t + .9, V.L3.t + 1.2, t); return o; }   // "I'm a supervillain!" (at Rae)
  if (t < V.L5.t) { o.expr = 'cool'; return o; }                                      // the rewards club
  if (t < V.L6.t) { o.expr = 'scheme'; return o; }                                    // "Do members get a discount?"
  if (t < TL.DOOR) { o.expr = 'fluster'; return o; }                                  // "Evil excluded!"
  if (t < V.L11.t) { o.expr = 'fluster'; if (t < TL.WALK0) o.turn = -.4 * smooth(TL.DOOR, TL.DOOR + .3, t); return o; }
  if (t < V.L12.t) { o.expr = 'fluster'; o.point = smooth(V.L11.t + .1, V.L11.t + .4, t); return o; }   // "Cleo! We have a world..."
  if (marching) {                                                                     // into the booth
    const wb = walkBob(Math.abs(veraX(t) - VX0), 70, 6);
    o.turn = -.6; o.armsDown = { l: wb.swing * 16, r: -wb.swing * 16, bend: .2 }; return o;
  }
  if (t < TL.MARCH0) return o;                                                        // "Fine! I'll conquer it alone!"
  o.cheer = true; o.expr = 'laugh';                                                   // the heroic pose before the zap
  return o;
}
const veraY = t => {
  if (t >= TL.MARCH0 && t < TL.MARCH1 - .05) return CT + 6 + walkBob(Math.abs(veraX(t) - VX0), 70, 6).dy;
  return CT;
};
function drawVera(g, t) {
  if (ZAPOUT(t)) return;
  const x = veraX(t), k = veraLean(t);
  g.save(); if (k) g.transform(1, 0, -k, 1, k * CT, 0);
  drawVera2(g, x, veraY(t), S, veraState(t));
  g.restore();
}

// ---------------------------------------------------------------- Cleo: the booth, the receiver, the walk, the cup, the remote
const CUP_X0 = 622, CUP_X1 = 520;                                   // the paper cup: by Rae, then slid to Cleo
const HAND = { ear: { x: -50, y: -196 }, show: { x: -34, y: -128 }, down: { x: -40, y: -6 }, rest: { x: -20, y: -40 },
  cup: { x: (CUP_X1 - CM) / K - 12, y: -17 }, chest: { x: -18, y: -62 }, mouth: { x: -14, y: -170 } };
function cleoX(t) {
  if (t < TL.WALK0) return CB;
  if (t < TL.WALK1) return lerp(CB, CM, smooth(TL.WALK0, TL.WALK1, t) * .2 + clamp((t - TL.WALK0) / (TL.WALK1 - TL.WALK0)) * .8);
  const jolt = t >= TL.ZAP2 + .08 && t < TL.ZAP2 + .4 ? 5 * Math.sin((t - TL.ZAP2 - .08) * 40) * (1 - (t - TL.ZAP2 - .08) / .32) : 0;   // Vera rockets past behind her
  return CM + jolt;
}
const cleoY = t => t >= TL.WALK0 && t < TL.WALK1 ? CT + 6 + walkBob(cleoX(t) - CB, 76, 6).dy : CT;
function cleoHand(t) {                                              // her left hand (local), or null for the default pose
  if (t < TL.OUT0) return HAND.ear;                                                       // on the phone since frame 1
  if (t < TL.WALK1 - .25) return lerp2(HAND.ear, HAND.show, smooth(TL.OUT0, TL.OUT1, t));  // yanks it: "The booth's broken."
  if (t < TL.WALK1 + .15) return lerp2(HAND.show, HAND.down, smooth(TL.WALK1 - .25, TL.WALK1 + .1, t));   // puts it on the counter
  if (t < TL.WALK1 + .45) return lerp2(HAND.down, HAND.rest, smooth(TL.WALK1 + .15, TL.WALK1 + .45, t));
  if (t < TL.SLIDE1) return null;
  if (t < TL.SLIDE1 + .35) return lerp2(HAND.rest, HAND.cup, smooth(TL.SLIDE1, TL.SLIDE1 + .3, t));   // picks the cup up
  const up = Math.max(sip(TL.SIP - .3, .5, t), sip(TL.SIP2 - .3, .5, t));
  const base = t < TL.SIP - .3 ? lerp2(HAND.cup, HAND.chest, smooth(TL.SLIDE1 + .35, TL.SIP - .3, t)) : HAND.chest;
  return lerp2(base, HAND.mouth, up);
}
const cupHeld = t => t >= TL.SLIDE1 + .3;
const handsetHeld = t => t < TL.WALK1 + .1;
const cordSnapped = t => t >= TL.OUT0 + .12;
function cleoState(t) {
  const o = { expr: 'deadpan', mouth: mouthFor('CLEO', t), blink: blinkAt(1, t) };
  const h = cleoHand(t); if (h) o.reachL = h;
  if (t >= TL.PRESS - .1) o.press = smooth(TL.PRESS - .1, TL.PRESS, t) * (1 - smooth(TL.PRESS + .3, TL.PRESS + .5, t));
  if (t >= TL.MARCH0 && t < TL.ZAP1 + .3) o.look = -1;                                    // watching Vera march into the booth
  if (t >= TL.ZAP2 && t < TL.LAND + .2) { o.look = clamp((veraX(t) - CM) / 120, -1, 1); }  // Vera flies past behind her
  if (t >= V.L13.t) o.look = -.6;
  if (o.mouth && cupHeld(t) && Math.max(sip(TL.SIP - .3, .5, t), sip(TL.SIP2 - .3, .5, t)) > .6) o.mouth = null;
  return o;
}
// the receiver: a black handset (local length 84), drawn at (x, y) with rotation rot and scale k
function handset(g, x, y, rot, k) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(k, k);
  tShape(g, '#2b2842', gg => gg.roundRect(-30, -6, 60, 12, 6), 3);
  tShape(g, '#2b2842', gg => gg.roundRect(-44, -11, 22, 20, 7), 3); tShape(g, '#2b2842', gg => gg.roundRect(22, -11, 22, 20, 7), 3);
  g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(-26, -3, 30, 3);
  g.restore();
}
// a coiled phone cord from (x0, y0) to (x1, y1); frayed: little copper ends at (x1, y1)
function cord(g, x0, y0, x1, y1, frayed) {
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, n = Math.max(4, Math.round(L / 9));
  g.save(); g.beginPath(); g.moveTo(x0, y0);
  for (let i = 1; i <= n * 4; i++) { const u = i / (n * 4), a = Math.sin(u * n * 6.2832) * 6; g.lineTo(x0 + dx * u + nx * a, y0 + dy * u + ny * a); }
  g.lineWidth = 3.4; g.strokeStyle = '#2b2842'; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke();
  if (frayed) { g.strokeStyle = '#e8a04a'; g.lineWidth = 2.4; for (const a of [-.5, 0, .5]) { const an = Math.atan2(dy, dx) + a; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x1 + Math.cos(an) * 9, y1 + Math.sin(an) * 9); g.stroke(); } }
  g.restore();
}
function handsetPose(t) {                                           // world position and rotation of the receiver
  const x = cleoX(t), y = cleoY(t);
  if (handsetHeld(t)) {
    const h = cleoHand(t), k = smooth(TL.OUT0, TL.OUT1, t), dn = smooth(TL.WALK1 - .25, TL.WALK1 + .1, t);
    return { x: x + h.x * K, y: y + h.y * K - 4, rot: lerp(lerp(1.57, -.18, k), 0, dn), held: true };
  }
  return { x: CM + HAND.down.x * K, y: CT - 12, rot: 0, held: false };
}
function drawHandset(g, t) {
  const p = handsetPose(t), e = 42 * K * .8;
  const end = { x: p.x + Math.cos(p.rot) * e, y: p.y + Math.sin(p.rot) * e };       // the cord leaves the mouthpiece end
  if (!cordSnapped(t)) cord(g, end.x, end.y, end.x - 10, CT + 30, false);              // down to the phone below the counter
  else { const sw = Math.sin(t * 5.5) * 10 * (p.held ? 1 : 0); cord(g, end.x, end.y, end.x + sw + (p.held ? 4 : 10), end.y + (p.held ? 70 : 54), true); }
  handset(g, p.x, p.y, p.rot, K * .8);
}
function cupPos(t) {                                                // centre of the paper cup (world)
  if (cupHeld(t)) { const h = cleoHand(t); return { x: cleoX(t) + (h.x + 12) * K, y: cleoY(t) + h.y * K }; }
  const push = smooth(TL.SLIDE0 - .1, TL.SLIDE0 + .15, t), glide = smooth(TL.SLIDE0 + .1, TL.SLIDE1, t);
  return { x: lerp(CUP_X0, lerp(CUP_X0 - 50, CUP_X1, glide), push), y: CT - 32 };
}
function drawCup(g, t) {
  const p = cupPos(t);
  g.save(); g.translate(p.x, p.y); g.scale(K, K);
  const body = gg => { gg.moveTo(-12, -16); gg.lineTo(12, -16); gg.lineTo(9, 17); gg.lineTo(-9, 17); gg.closePath(); };
  tShape(g, '#fbf7ff', body, 2.4); tShade(g, body, '#ddd3ea', gg => gg.rect(4, -18, 10, 38));
  tShape(g, TOON.orange, gg => { gg.moveTo(-11, -4); gg.lineTo(11, -4); gg.lineTo(10.2, 6); gg.lineTo(-10.2, 6); gg.closePath(); }, 1.8);
  tShape(g, '#3a2470', gg => gg.roundRect(-14, -21, 28, 6, 3), 2.2);
  g.restore();
  if (!cupHeld(t) || t > TL.SLIDE1 + .4) {                                               // steam
    const a = .7 * (1 - Math.max(sip(TL.SIP - .3, .5, t), sip(TL.SIP2 - .3, .5, t)));
    if (a > .05) { g.save(); g.globalAlpha = a; g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 4; g.lineCap = 'round';
      for (let i = 0; i < 2; i++) { const ph = t * 2.4 + i * 2.2, x = p.x - 8 + i * 16, y = p.y - 46; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + Math.sin(ph) * 8, y - 16, x - Math.sin(ph) * 8, y - 30, x + Math.sin(ph + 1) * 6, y - 44); g.stroke(); }
      g.restore(); }
  }
}
function drawCleo(g, t) {
  drawCleo2(g, cleoX(t), cleoY(t), S, cleoState(t));
  if (handsetHeld(t)) drawHandset(g, t);
  if (cupHeld(t)) drawCup(g, t);
}

// ---------------------------------------------------------------- Rae and MAGS
function raeMug(t) { return Math.max(sip(.1, .9, t), sip(TL.SIP - .3, .5, t), sip(TL.SIP2 - .3, .5, t)); }
function raeOpts(t) {
  const o = { expr: 'deadpan', look: -1.2, blink: blinkAt(2, t), mouth: mouthFor('RAE', t), mug: raeMug(t), scanner: false };
  if (t >= TL.WALK0 && t < V.L11.t) o.look = -.7;                                         // at Cleo
  if (t >= V.L10.t && t < endOf('L10') + .6) o.expr = 'smirk';
  if (t >= TL.SLIDE0 - .35 && t < TL.SLIDE1 + .1) {                                       // slides the cup over
    const k = smooth(TL.SLIDE0 - .35, TL.SLIDE0 - .1, t), push = smooth(TL.SLIDE0 - .1, TL.SLIDE0 + .15, t), back = smooth(TL.SLIDE0 + .2, TL.SLIDE1 + .1, t);
    const cupHand = { x: (CUP_X0 - RX) / K + 8, y: -14 };
    o.reachL = lerp2(lerp2({ x: -70, y: -40 }, cupHand, k), { x: cupHand.x - 50 / K, y: -14 }, push);
    if (back > 0) o.reachL = lerp2(o.reachL, { x: -70, y: -40 }, back);
  }
  if (t >= TL.BUMP && t < V.L13.t - .2) o.expr = 'annoyed';
  return o;
}
const raeY = t => CT + Math.sin(t * 1.7 + 1) * 1.5 + (t >= TL.BUMP && t < TL.BUMP + .3 ? 3 * Math.sin((t - TL.BUMP) / .3 * Math.PI) : 0);
const raeXo = t => t >= TL.BUMP && t < TL.BUMP + .35 ? 10 * Math.sin((t - TL.BUMP) / .35 * Math.PI) : 0;
function drawRae(g, t) { drawRae2(g, RX + raeXo(t), raeY(t), RAE.s, raeOpts(t)); }
function drawMagsHere(g, t) {
  const glow = during('L4', t) || during('L6', t) ? 60 : 24;
  drawMags(g, MAGS.x, MAGS.y, MAGS.s, { talk: talkLevel('MAGS', t), glow });
}

// ---------------------------------------------------------------- the booth, the clock
const ST = {};
function buildBooth() {
  const b = document.createElement('canvas'); b.width = W; b.height = H; const g = b.getContext('2d');
  const { x0, x1, top } = BOOTH, red = '#d8344a', redS = '#a8203a';
  // the sign over the booth
  tShape(g, '#1a0f2e', gg => gg.roundRect(x0 - 4, top - 150, x1 - x0 + 8, 82, 10), 4.4);
  g.save(); g.shadowColor = '#7ef0ff'; g.shadowBlur = 18; tText(g, 'TELEPORTER', (x0 + x1) / 2, top - 108, 36, '#bff8ff', '"Bungee"', 'center', 400); g.restore();
  tLine(g, [x0 + 30, top - 68, x0 + 30, top - 16], 4); tLine(g, [x1 - 30, top - 68, x1 - 30, top - 16], 4);
  // roof, back wall, the lamp
  tShape(g, red, gg => { gg.moveTo(x0 - 6, top + 14); gg.lineTo(x0 + 20, top - 16); gg.lineTo(x1 - 20, top - 16); gg.lineTo(x1 + 6, top + 14); gg.closePath(); }, 4.4);
  const wall = gg => gg.rect(x0 + 22, top + 14, x1 - x0 - 44, CT - top);
  const wg = g.createLinearGradient(0, top, 0, CT); wg.addColorStop(0, '#5b4a86'); wg.addColorStop(1, '#2f2252'); tShape(g, wg, wall, 3.4);
  const lg = g.createRadialGradient((x0 + x1) / 2, top + 30, 4, (x0 + x1) / 2, top + 30, 220); lg.addColorStop(0, 'rgba(255,246,200,.55)'); lg.addColorStop(1, 'rgba(255,246,200,0)');
  g.save(); wall(g); g.clip(); g.fillStyle = lg; g.fillRect(x0, top, x1 - x0, 300); g.restore();
  tShape(g, '#fff6c8', gg => gg.roundRect((x0 + x1) / 2 - 30, top + 16, 60, 14, 6), 3);
  // the posts, the coils
  for (const px of [x0, x1 - 22]) { const post = gg => gg.rect(px, top + 14, 22, CT - top); tShape(g, red, post, 4); tShade(g, post, redS, gg => gg.rect(px + 13, top, 12, CT)); }
  for (const px of [x0 + 11, x1 - 11]) for (let i = 0; i < 4; i++) tShape(g, '#7a8098', gg => gg.ellipse(px, top + 90 + i * 30, 17, 7, 0, 0, 6.2832), 3);
  k2Haze(b);
  ST.booth = b;
}
function drawBoothFx(g, t) {                                        // the coils glow; sparks while it smokes
  const hot = Math.max(1 - smooth(.2, 3.2, t), t >= TL.PRESS - .2 && t < TL.LAND ? 1 : 0, (t >= TL.LAND && t < TL.LAND + 2.5) ? 1 - smooth(TL.LAND, TL.LAND + 2.5, t) : 0);
  for (const px of [BOOTH.x0 + 11, BOOTH.x1 - 11]) for (let i = 0; i < 4; i++) {
    const a = .25 + .6 * hot * (.6 + .4 * Math.sin(t * 23 + i * 1.7 + px));
    g.save(); g.shadowColor = '#7ef0ff'; g.shadowBlur = 14; g.strokeStyle = `rgba(160,250,255,${a.toFixed(2)})`; g.lineWidth = 4;
    g.beginPath(); g.ellipse(px, BOOTH.top + 90 + i * 30, 17, 7, 0, 0, 6.2832); g.stroke(); g.restore();
  }
  if (hot > .3) for (let i = 0; i < 2; i++) {                                         // sparks: little zigzags off the coils
    const ph = Math.floor(t * 9 + i * 3.3), side = (ph + i) % 2 ? BOOTH.x1 - 11 : BOOTH.x0 + 11, y = BOOTH.top + 90 + ((ph * 37 + i * 53) % 4) * 30;
    if ((ph * 7 + i) % 3 === 0) continue;
    const dir = side < 150 ? -1 : 1;
    g.save(); g.strokeStyle = '#fff6a8'; g.lineWidth = 3.4; g.lineCap = 'round'; g.shadowColor = '#ffd23f'; g.shadowBlur = 10;
    g.beginPath(); g.moveTo(side, y); g.lineTo(side + dir * 14, y - 10); g.lineTo(side + dir * 8, y - 18); g.lineTo(side + dir * 26, y - 28); g.stroke(); g.restore();
  }
}
// the glass door (in front of Cleo until it falls off)
function drawDoor(g, t) {
  const fall = t - TL.DOOR; if (fall > .75) return;
  const { x0, x1, top } = BOOTH, a = fall < 0 ? 0 : .1 * smooth(0, .12, fall) + (fall > .12 ? 1.2 * (fall - .12) * (fall - .12) : 0);
  const dy = fall > .12 ? 2400 * (fall - .12) * (fall - .12) : 0;
  g.save(); g.translate((x0 + x1) / 2, CT + dy); g.rotate(a); g.translate(-(x0 + x1) / 2, -CT);
  const glass = gg => gg.rect(x0 + 24, top + 18, x1 - x0 - 48, CT - top - 18);
  tShape(g, 'rgba(190,235,255,.2)', glass, 5);
  g.save(); glass(g); g.clip(); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 10;
  for (const [sx, sy] of [[x0 + 60, top + 120], [x0 + 110, top + 120]]) { g.beginPath(); g.moveTo(sx, sy + 120); g.lineTo(sx + 90, sy); g.stroke(); g.lineWidth = 5; }
  g.restore();
  tShape(g, '#c9283c', gg => gg.roundRect(x1 - 52, top + 330, 12, 70, 5), 3);          // the handle
  g.save(); g.translate((x0 + x1) / 2, top + 62); g.rotate(-.06);                       // the note
  tShape(g, '#fffbea', gg => gg.rect(-62, -22, 124, 44), 2.6); tLine(g, [-20, -24, 20, -24], 6);
  tText(g, 'OUT OF ORDER', 0, 1, 19, '#d8344a', '"Bungee"', 'center', 400);
  g.restore();
  g.restore();
}
function drawClock(g, t) {
  tShape(g, '#1a0f2e', gg => gg.roundRect(CLOCK.x - 112, CLOCK.y - 40, 224, 80, 12), 4.4);
  g.save(); g.shadowColor = '#ff3355'; g.shadowBlur = 16; tText(g, '3:00 AM', CLOCK.x, CLOCK.y + 2, 66, '#ff4a5a', '"VT323"', 'center', 400); g.restore();
}

// ---------------------------------------------------------------- effects: flashes, smoke, stars, speed lines
function star5(g, x, y, r, a) { g.save(); g.globalAlpha = a; drawStar(g, x, y, r, '#ffe066', 3); g.restore(); }
function puff(g, x, y, r, a) {                                      // a cartoon smoke cloud: five lobes, one outline
  g.save(); g.globalAlpha = a;
  const lobes = [[-.62, .12, .5], [-.3, -.3, .55], [.18, -.38, .6], [.6, -.02, .5], [0, .18, .62]];
  tShape(g, '#efeaf8', gg => { for (const [dx, dy, rr] of lobes) { gg.moveTo(x + dx * r + rr * r, y + dy * r); gg.arc(x + dx * r, y + dy * r, rr * r, 0, 6.2832); } }, 2.6);
  g.fillStyle = '#efeaf8'; for (const [dx, dy, rr] of lobes) { g.beginPath(); g.arc(x + dx * r, y + dy * r, rr * r - 1.6, 0, 6.2832); g.fill(); }
  g.restore();
}
function smoke(g, t, x, y, t0, n = 4) {                            // puffs rising from (x, y), started at t0
  for (let i = 0; i < n; i++) {
    const k = ((t - t0) * .45 + i / n) % 1, life = clamp((t - t0) / .3) * clamp(1 - (t - t0 - 3.2) / .8);
    if (life <= 0) continue;
    puff(g, x + Math.sin(i * 2.3 + k * 3) * 40 + (i - n / 2) * 18, y - k * 260, 18 + k * 26, .75 * Math.sin(Math.PI * k) * life);
  }
}
function headStars(g, t, x, a) {                                    // three stars circling over her head
  if (a <= .02) return;
  const cy = CT - 300 * K;
  for (let i = 0; i < 3; i++) { const an = t * 4.5 + i * 2.094; star5(g, x + Math.cos(an) * 82, cy + Math.sin(an) * 20, 15, a * (Math.sin(an) > -.3 ? 1 : .55)); }
}
function zapColumn(g, t, t0) {                                      // the booth fires: a column of light
  const k = (t - t0) / .45; if (k < 0 || k > 1) return;
  const { x0, x1, top } = BOOTH, cx = (x0 + x1) / 2, w = (x1 - x0 - 40) * (1 - k * .6);
  g.save(); g.globalAlpha = 1 - k;
  const gr = g.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0); gr.addColorStop(0, 'rgba(126,240,255,0)'); gr.addColorStop(.5, 'rgba(240,255,255,.95)'); gr.addColorStop(1, 'rgba(126,240,255,0)');
  g.fillStyle = gr; g.fillRect(cx - w / 2, top - 40, w, CT - top + 40);
  g.restore();
}
function flash(g, a) { if (a <= 0) return; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = a; g.fillStyle = '#fbffff'; g.fillRect(0, 0, W, H); g.restore(); }
function speedLines(g, t) {
  if (t < TL.ZAP2 || t >= TL.BUMP + .05) return;
  const x = veraX(t), a = 1 - smooth(TL.BUMP - .1, TL.BUMP + .05, t);
  g.save(); g.globalAlpha = a; g.strokeStyle = '#fbf7ff'; g.lineCap = 'round';
  for (let i = 0; i < 6; i++) { const y = CT - 60 - i * 85, L = 120 + (i * 53) % 90; g.lineWidth = 7; g.beginPath(); g.moveTo(x - 150 - (i % 2) * 30, y); g.lineTo(x - 150 - L, y); g.stroke(); }
  g.restore();
}

// ---------------------------------------------------------------- cameras (SHOT2, Look 2): [centre x, centre y, zoom at start, at end]
SHOT2.extra.RAE = [RX, RAEFACE, RAE.s, 78];
SHOT2.extra.MAGS = [MAGS.x, MAGSY, MAGS.s, 100];
SHOT2.extra.VERA = [VX0, CT - 222 * K, S, 80];
SHOT2.extra.CLEO = [CM, CT - 198 * K, S, 82];
const cam = (x, y, z0, z1) => [clamp(x, 540 / z0, 1080 - 540 / z0), y, z0, z1];
const CAM = {
  OPEN: cam(440, 1150, 1.25, 1.28),                                    // frame 1: TELEPORTER, 3:00 AM, Vera dazed, Rae sipping
  RAE_CU: SHOT2.cu('RAE', { eyeAt: 820, push: .05 }),
  VERA_CU: SHOT2.cu('VERA', { eyeAt: 820, push: .04 }),
  MAGS_CU: cam(560, 470, 2.1, 2.2),                                    // MAGS and the clock under him
  VERA_PUSH: SHOT2.push(SHOT2.cu('VERA', { eyeAt: 820 }), .14),
  MAGS_PUSH: SHOT2.push(SHOT2.cu('MAGS', { eyeAt: 700 }), .16),
  WIDE2: cam(300, 1100, 1.3, 1.34),                                    // the door falls off
  INSERT: cam(235, 990, 2.3, 2.42),                                    // the snapped receiver and her face
  WALK: cam(380, 1040, 1.4, 1.44),                                     // she walks across behind Vera
  OTS_RAE: SHOT2.push(SHOT2.med('CLEO', { fill: .3, dx: 70, eyeAt: 640 }), .06),   // (no blurred shoulder: the real Rae stands right beside Cleo)
  TWO_RC: SHOT2.two('CLEO', 'RAE', { eyeAt: 760 }),
  CLEO_CU: SHOT2.cu('CLEO', { eyeAt: 800, push: .05 }),
  RAE_CU2: SHOT2.cu('RAE', { eyeAt: 820, dx: -25, push: .08 }),
  VERA_CU2: SHOT2.cu('VERA', { eyeAt: 820, dx: 20, push: .06 }),
  WIDE3: cam(430, 1120, 1.26, 1.3),                                   // into the booth: zap, gone
  TWO_RC2: SHOT2.push(SHOT2.two('CLEO', 'RAE', { eyeAt: 760 }), .06),
  WIDE4: cam(500, 1150, 1.25, 1.28),                                    // out, past Cleo, off Rae, back
  END: SHOT2.two('VERA', 'RAE', { eyeAt: 1030 }),                      // faces under y 780 for the card
};

// ---------------------------------------------------------------- frame
function drawScene(t) {
  const shot = shotAt(t), n = shot[0], sk = (t - shot[1]) / Math.max(.01, shot[2] - shot[1]);
  c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#1e1044'; c.fillRect(0, 0, W, H);
  applyCam(c, CAM[n], sk, 0);
  c.drawImage(STATIC.store, 0, 0);
  drawBoardNumber(c, t, 0, 0, null);
  drawClock(c, t);
  drawMagsHere(c, t);
  c.drawImage(ST.booth, 0, 0);
  drawBoothFx(c, t);
  if (t < TL.ZAP2) { drawCleo(c, t); drawDoor(c, t); drawVera(c, t); }
  else { drawVera(c, t); drawCleo(c, t); }
  drawRae(c, t);
  if (!cupHeld(t)) drawCup(c, t);
  c.drawImage(STATIC.front, 0, CT);
  if (!handsetHeld(t)) drawHandset(c, t);                              // on the counter, the cord over the edge
  drawRegister(c, false);
  // effects
  const vx = veraX(t);
  if (t < 4) smoke(c, t, (BOOTH.x0 + BOOTH.x1) / 2, BOOTH.top - 20, -1.2, 4);
  if (t < 3.6) smoke(c, t, VX0, CT - 290 * K, -.8, 3);
  if (t >= TL.LAND - .1) smoke(c, t, VX0, CT - 290 * K, TL.LAND - .1, 3);
  if (t >= TL.ZAP1) smoke(c, t, (BOOTH.x0 + BOOTH.x1) / 2, BOOTH.top - 20, TL.ZAP1, 3);
  headStars(c, t, vx - veraLean(t) * 300 * K, t < TL.POP ? 1 - smooth(TL.POP - .15, TL.POP + .05, t) : dizzy(t) ? 1 - smooth(endOf('L14') - .2, endOf('L14') + .4, t) : 0);
  speedLines(c, t);
  if (t >= TL.BUMP && t < TL.BUMP + .3) {                                                  // the bump: a little burst between them
    const k = (t - TL.BUMP) / .3, bx = 690, by = CT - 230 * K; c.save(); c.globalAlpha = 1 - k;
    for (let a = 0; a < 6; a++) { const an = a * 1.047 + .3, r0 = 26 + 40 * k, r1 = 60 + 60 * k; tLine(c, [bx + Math.cos(an) * r0, by + Math.sin(an) * r0, bx + Math.cos(an) * r1, by + Math.sin(an) * r1], 6); }
    c.restore();
  }
  zapColumn(c, t, TL.ZAP1); zapColumn(c, t, TL.ZAP2 - .05);
  flash(c, .42 * (1 - smooth(0, .4, t)));
  if (t >= TL.ZAP1 && t < TL.ZAP1 + .2) flash(c, .45 * (1 - (t - TL.ZAP1) / .2));
  if (t >= TL.ZAP2 - .05 && t < TL.ZAP2 + .15) flash(c, .4 * (1 - (t - TL.ZAP2 + .05) / .2));
}
function render(t) {
  t = clamp(t, 0, DUR - 1e-3);
  drawScene(t);
  composeFrame(OUT, SC, t);
  endCard(OUT, t, 'vl');   // owner 11/9 + 11/13 + 11/16: the cast, NEW EPISODE EVERY DAY, 2.5 s (TL.ENDCARD), and TL.ASK under it
}
window.render = render;

// ---------------------------------------------------------------- sound cues (tools/mix.py): every action on its frame, in its space
const panX = x => Math.max(-1, Math.min(1, (x - 540) / 540));
const PB = panX((BOOTH.x0 + BOOTH.x1) / 2);
window.EV = [
  { type: 'teleport', t: 0, gdb: -2, pan: PB },                                         // frame 1: the booth has just fired
  { type: 'clank', t: .25, gdb: -10, pan: PB },                                          // it rattles, smoking
  { type: 'sip', t: .5, gdb: -4, pan: panX(RX) },                                        // Rae sips
  { type: 'whoosh', t: TL.POP - .05, gdb: -9, pan: panX(VX0) },                          // "Behold": arms up
  { type: 'cloth', t: TL.POP, gdb: -6, pan: panX(VX0) },
  { type: 'mags_servo', t: V.L4.t - .25, gdb: -8, pan: 0 },                              // MAGS swings round to the customer
  { type: 'mags_blip', t: V.L4.t - .05, gdb: -6, pan: 0 },
  { type: 'mags_blip', t: V.L6.t - .05, gdb: -8, pan: 0 },
  { type: 'clank', t: TL.DOOR, gdb: -6, pan: PB },                                       // the door comes off its hinges
  { type: 'door_fall', t: TL.DOOR + .5, pan: PB },                                       // and lands behind the counter
  { type: 'hangup', t: TL.OUT0 + .12, gdb: -4, pan: PB },                                // the cord snaps
  { type: 'steps', t: TL.WALK0, dur: TL.WALK1 - TL.WALK0, gdb: -8, pan: 0 },              // she walks across
  { type: 'clank', t: TL.WALK1 + .05, gdb: -12, pan: panX(CM - 76) },                    // the receiver on the counter
  { type: 'pour', t: TL.SLIDE0 - .4, gdb: -12, pan: panX(RX) },
  { type: 'whoosh', t: TL.SLIDE0, gdb: -14, pan: panX(575) },                            // the cup slides over
  { type: 'cloth', t: TL.SLIDE1, gdb: -8, pan: panX(CM) },                               // she picks it up
  { type: 'sip', t: TL.SIP + .05, gdb: -2, pan: panX(CM) },                              // the sync sip
  { type: 'sip', t: TL.SIP + .09, gdb: -6, pan: panX(RX) },
  { type: 'steps', t: TL.MARCH0, dur: TL.MARCH1 - TL.MARCH0 - .1, gdb: -6, pan: panX(240) },   // she marches into the booth
  { type: 'cloth', t: TL.MARCH1 - .05, gdb: -5, pan: PB },                               // the pose
  { type: 'blip', t: TL.PRESS, gdb: -4, pan: panX(CM) },                                 // Cleo presses the remote
  { type: 'teleport', t: TL.ZAP1, gdb: -3, pan: PB },                                    // zap, gone
  { type: 'sip', t: TL.SIP2 + .05, gdb: -3, pan: panX(CM) },                             // the sync sip again
  { type: 'sip', t: TL.SIP2 + .09, gdb: -7, pan: panX(RX) },
  { type: 'reappear', t: TL.ZAP2 - .05, gdb: -2, pan: PB },                              // zap: back
  { type: 'whoosh', t: TL.ZAP2, gdb: 0, pan: 0 },                                        // she shoots out along the counter
  { type: 'flop', t: TL.BUMP, gdb: 0, pan: panX(690) },                                  // off Rae
  { type: 'whoosh', t: TL.BUMP + .05, gdb: -6, pan: -.2 },                               // and back
  { type: 'cloth', t: TL.LAND - .05, gdb: -4, pan: panX(VX0) },                          // lands on her spot
];

(async () => {
  try {
    await toonFonts('../channel/brand/fonts/');
    const vt = await new FontFace('VT323', 'url(../channel/brand/fonts/vt323-400.woff2)').load(); document.fonts.add(vt);
    buildStore();
    buildBooth();
    if (typeof lintShots === 'function') lintShots(TL.SHOTS, CAM);
    render(0);
    window.READY = true;
  } catch (e) { window.INIT_ERROR = String(e && e.stack || e); }
})();

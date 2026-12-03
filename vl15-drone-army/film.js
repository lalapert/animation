// Volt Labs, episode 15: "Drone Army". On the roof Vera drills her toy drone army (DRONE ARMY: 12 UNITS; drone No. 13 sits in her
// hair). "ATTACK!": they crash into each other and No. 13 bonks her forehead. "Ow! Formation!" Cleo: "Guys. Line up." All twelve fly
// across and line up in front of Cleo, hearts on their screens. "They're MY drones!" "Get her a coffee." Four of them fly a mug in to
// Vera's hand. Sip. "Fine. They can stay." No. 13 comes back and lands in her hair (where it sat in frame 1). "That one likes you."
// Script: channel/scripts/VL15_drone_army.md. Look 2 (TL.LOOK = 2, TL.ACT, SHOT2 cameras; vmkit.js how-to).
// Vera and Cleo: channel/brand/lab.js (unchanged); lip sync, subtitles, shots, end card: channel/brand/vmkit.js. The roof, the drones and
// the mug are drawn here. The parapet hides them from the waist down (runbook §2.2).
'use strict';
const cv = document.getElementById('c'), OUT = cv.getContext('2d', { alpha: false });
const SC = document.createElement('canvas'); SC.width = W; SC.height = H;
const c = SC.getContext('2d', { alpha: false });
const DUR = TL.DUR; window.DUR = DUR;
const V = Object.fromEntries(TL.VO.map(v => [v.id, v]));
const smooth = (a, b, t) => ease(clamp((t - a) / (b - a)));
const S = 190, K9 = S / 100, VX = VERA.x, CX = CLEO.x;
const loc = (x0, wx, wy) => ({ x: (wx - x0) / K9, y: (wy - LCT) / K9 });
const wld = (x0, l) => [x0 + l.x * K9, LCT + l.y * K9];
const rnd = (s => () => (s = s * 16807 % 2147483647) / 2147483647);
const lerp2 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
const bez = (p0, p1, p2, k) => [(1 - k) * (1 - k) * p0[0] + 2 * (1 - k) * k * p1[0] + k * k * p2[0], (1 - k) * (1 - k) * p0[1] + 2 * (1 - k) * k * p1[1] + k * k * p2[1]];

// Look 2 light for outdoors: the sun upper left, a warm rim, a sky-blue haze on the back sets
K2.LIGHT.vl = Object.assign({}, K2.LIGHT.vl, {
  rims: { left: [[-.7, -.72], '#fff0c4', .32], right: [[-.7, -.72], '#fff0c4', .32] },
  amb: ['#4f86c6', .04], vig: .22, haze: ['#bfe0ff', .12], shade: '#c6cfe2',
});

// ---------------------------------------------------------------- the roof (static): sky, the sun, the city, the banner
const ST = {};
function buildRoof() {
  const b = document.createElement('canvas'); b.width = W; b.height = H; const g = b.getContext('2d'), R = rnd(31);
  const sky = g.createLinearGradient(0, 0, 0, LCT); sky.addColorStop(0, '#86cbff'); sky.addColorStop(.65, '#cdeeff'); sky.addColorStop(1, '#ffe8c6');
  g.fillStyle = sky; g.fillRect(0, 0, W, H);
  const sg = g.createRadialGradient(150, 250, 30, 150, 250, 220); sg.addColorStop(0, 'rgba(255,246,190,.9)'); sg.addColorStop(1, 'rgba(255,246,190,0)');
  g.fillStyle = sg; g.fillRect(0, 0, 500, 600); tEllipse(g, 150, 250, 62, 62, '#fff4b4', 3);
  for (let x = -30; x < W; x += 120 + R() * 70) {                                                   // the city behind the roof
    const h = 150 + R() * 260, w = 110 + R() * 70, y0 = LCT - h;
    tShape(g, ['#b9a9cc', '#ab9dc3', '#c6b8d6'][(R() * 3) | 0], gg => gg.rect(x, y0, w, h + 20), 3);
    for (let wy = y0 + 30; wy < LCT - 30; wy += 62) for (let wx = x + 18; wx < x + w - 26; wx += 40) tShape(g, R() < .25 ? '#fff2b0' : '#8f82aa', gg => gg.rect(wx, wy, 18, 26), 2);
  }
  // a TV antenna (far left) and a landing pad painted on a crate (far right): the drones' base
  tLine(g, [56, 760, 56, LCT], 5); for (let i = 0; i < 3; i++) tLine(g, [22 + i * 6, 790 + i * 34, 90 - i * 6, 790 + i * 34], 3.4);
  tShape(g, '#b98a52', gg => gg.rect(970, 1120, 110, 170), 4); tLine(g, [970, 1176, 1080, 1176], 2.4); tLine(g, [970, 1232, 1080, 1232], 2.4);
  // the banner on two poles, above their heads
  tLine(g, [118, 390, 118, LCT], 8); tLine(g, [962, 390, 962, LCT], 8);
  tShape(g, '#d8344a', gg => { gg.moveTo(132, 412); gg.lineTo(948, 412); gg.lineTo(940, 512); gg.quadraticCurveTo(540, 528, 140, 512); gg.closePath(); }, 4.4);
  tText(g, 'DRONE ARMY: 12 UNITS', 540, 466, 54, '#fff6e0', '"Bungee"', 'center', 400);
  for (const x of [118, 962]) tEllipse(g, x, 386, 10, 10, '#ffd23f', 3);
  if (typeof k2Haze === 'function') k2Haze(b);
  ST.roof = b;
  // the parapet: a brick wall up to their waists, a stone cap on top
  const f = document.createElement('canvas'); f.width = W; f.height = H - LCT + 40; const h = f.getContext('2d');
  h.fillStyle = '#a8604a'; h.fillRect(0, 0, W, f.height);
  for (let r = 0, y = 26; y < f.height; r++, y += 46) for (let x = (r % 2) * -55; x < W; x += 110) { h.fillStyle = R() < .5 ? '#b56c52' : '#9c5843'; h.fillRect(x + 3, y + 3, 104, 40); }
  tShape(h, '#cfc8b8', gg => gg.rect(-10, 0, W + 20, 28), 4); tLine(h, [0, 28, W, 28], 3);
  ST.front = f;
}

// ---------------------------------------------------------------- a toy quadcopter, front view: a chunky yellow or orange body with a
// face screen, two arms, four blurred rotors, skids. face: 'dot' | 'x' | 'heart'. Drawn at (x, y) with scale s (1 = 76 px body).
const DCOL = ['#ffc93c', '#ff9a3c'], DSHD = ['#e8a626', '#e07a22'];
function heartPath(g, x, y, r) { g.moveTo(x, y + r * .9); g.bezierCurveTo(x - r * 1.6, y - r * .1, x - r * .8, y - r * 1.3, x, y - r * .45); g.bezierCurveTo(x + r * .8, y - r * 1.3, x + r * 1.6, y - r * .1, x, y + r * .9); g.closePath(); }
function drone(g, x, y, s, o = {}) {
  const t = o.t || 0, k = o.col || 0, face = o.face || 'dot';
  g.save(); g.translate(x, y); g.rotate(o.rot || 0); g.scale(s, s);
  for (const sx of [-1, 1]) {
    tLine(g, [sx * 30, -6, sx * 62, -15], 6);
    tLine(g, [sx * 62, -15, sx * 62, -24], 5);
    const sp = .55 + .3 * Math.sin(t * 61 + sx * 2 + (o.seed || 0));                       // the blur flickers: the props spin
    tShape(g, `rgba(232,242,255,${sp.toFixed(2)})`, gg => gg.ellipse(sx * 62, -26, 31, 6.5, 0, 0, 6.2832), 3);
    tEllipse(g, sx * 62, -26, 5, 4, '#5a5674', 2.4);
  }
  tLine(g, [-20, 16, -27, 31], 4.4); tLine(g, [20, 16, 27, 31], 4.4); tLine(g, [-38, 31, -16, 31], 4.4); tLine(g, [16, 31, 38, 31], 4.4);
  const body = gg => gg.roundRect(-38, -20, 76, 40, 14);
  tShape(g, DCOL[k], body, 4.6); tShade(g, body, DSHD[k], gg => gg.rect(-40, 8, 80, 14));
  tShape(g, '#2b2842', gg => gg.roundRect(-25, -13, 50, 25, 8), 3.4);
  const cy = -1;
  if (face === 'heart') { for (const ex of [-10, 10]) { g.beginPath(); heartPath(g, ex, cy, 6.6); g.fillStyle = '#ff6fa8'; g.fill(); } }
  else if (face === 'x') { g.strokeStyle = '#7dfcff'; g.lineWidth = 2.8; g.lineCap = 'round'; for (const ex of [-10, 10]) { g.beginPath(); g.moveTo(ex - 4.5, cy - 4.5); g.lineTo(ex + 4.5, cy + 4.5); g.moveTo(ex + 4.5, cy - 4.5); g.lineTo(ex - 4.5, cy + 4.5); g.stroke(); } }
  else { g.fillStyle = '#7dfcff'; for (const ex of [-10, 10]) { g.beginPath(); g.ellipse(ex, cy, 4, o.blink ? 1 : 5, 0, 0, 6.2832); g.fill(); } }
  tEllipse(g, 0, -24, 3.6, 3.6, o.led || '#ff4d5e', 2);                                     // the antenna light
  if (o.n) { tShape(g, '#fbf7ff', gg => gg.roundRect(-36, 13, 26, 13, 4), 2); tText(g, 'No.' + o.n, -23, 19.5, 9, '#2b2842', '"Bungee"', 'center', 400); }
  g.restore();
}

// ---------------------------------------------------------------- the twelve: where each one is, when
const DS = .85;                                                           // drone scale in the world
const SCAT = [[470, 600], [612, 700], [180, 615], [648, 900], [955, 615], [520, 805], [92, 870], [1000, 860], [420, 1010], [745, 580], [872, 700], [560, 1080]];
const TILT = [.35, -.5, .2, .9, -.3, -.15, .55, -.8, .25, -.4, .6, -.2];
const CRASH = [540, 760];
const FACES = [[130, 470], [640, 940]];                                  // keep the dazed ones off the two faces (x bands, y 640-1080)
const DAZE = SCAT.map(([x, y], i) => {
  let X = clamp(540 + (x - 540) * 1.25, 70, 1010), Y = clamp(y + 30 + 40 * Math.sin(i * 2.1), 560, 1100);
  for (const [a, b] of FACES) if (X > a && X < b && Y > 600 && Y < 1090) Y = Y < 840 ? 590 : 1120;
  return [X, Y];
});
const GRID = Array.from({ length: 12 }, (_, i) => [598 + (i % 4) * 128, 545 + Math.floor(i / 4) * 86]);
const CARRY = [3, 7, 11, 2];                                               // the right-hand column and one more: the coffee run
const HAND_GIVE = { x: 96, y: -150 }, HAND_SIP = { x: 26, y: -186 }, HAND_HOLD = { x: 92, y: -126 }, HAND_REST = { x: 74, y: -10 };
// the two that wobble across her close-up on "Formation!" (in front of her, above her eyes)
const PAST = { 0: [[-140, 640], [1180, 600]], 5: [[-260, 690], [1220, 700]] };
function droneAt(i, t) {
  const sd = i * 1.73, wob = (a, f) => a * Math.sin(t * f + sd);
  const st = { x: 0, y: 0, rot: 0, face: 'dot', col: i % 2, seed: sd, on: true };
  const A = TL.ATTACK, hit = A + .38;
  let p;
  if (t < A) { p = [SCAT[i][0] + wob(14, 2.3), SCAT[i][1] + wob(18, 3.1)]; st.rot = TILT[i] + wob(.16, 2.7); }
  else if (t < hit) { const k = ease((t - A) / (hit - A)); const tg = [CRASH[0] + (SCAT[i][0] - 540) * .1, CRASH[1] + (SCAT[i][1] - 760) * .1]; p = lerp2(SCAT[i], tg, k); st.rot = lerp(TILT[i], (SCAT[i][0] < 540 ? .5 : -.5), k); }
  else if (t < TL.LINE0) {
    const k = 1 - Math.pow(1 - clamp((t - hit) / .55), 3), tg = [CRASH[0] + (SCAT[i][0] - 540) * .1, CRASH[1] + (SCAT[i][1] - 760) * .1];
    p = lerp2(tg, DAZE[i], k); p[0] += wob(26, 3.4); p[1] += wob(22, 4.6);
    st.rot = (SCAT[i][0] < 540 ? -1 : 1) * 6.2832 * (1 - k) * 1.2 + wob(.45, 3.9); st.face = 'x';
    if (PAST[i] && t > TL.FORM - .1 && t < TL.FORM + 1.3) { const u = (t - TL.FORM + .1) / 1.4; p = lerp2(PAST[i][0], PAST[i][1], u); p[1] += 40 * Math.sin(u * 9); st.rot = .5 * Math.sin(u * 11); }
  } else if (t < TL.GO || !CARRY.includes(i)) {
    const d = i * .045, k = smooth(TL.LINE0 + d, TL.LINE1 - .25 + d * .3, t);
    const mid = [lerp(DAZE[i][0], GRID[i][0], .5), Math.min(DAZE[i][1], GRID[i][1]) - 120];
    p = bez(DAZE[i], mid, GRID[i], k); p[1] += wob(3, 2.2) * k + wob(22, 4.6) * (1 - k);
    st.rot = Math.sin(k * 3.1416) * .35 + wob(.45, 3.9) * (1 - k);
    const sal = clamp((t - TL.LINE1 + .15 - (i % 4) * .05) / .45);                              // the salute: a quick dip forward, in a wave
    if (sal > 0 && sal < 1) { st.rot += .5 * Math.sin(sal * 3.1416); p[1] += 10 * Math.sin(sal * 3.1416); }
    st.face = k < .6 ? 'x' : (t < TL.LINE1 - .05 ? 'dot' : 'heart');
    if (CARRY.includes(i) && t > TL.GIVE) {                                                  // back from the coffee run
      const r = droneCarry(i, t); if (r) return r;
    }
  } else return droneCarry(i, t);
  st.x = p[0]; st.y = p[1]; return st;
}
const CARRY_OFF = [[34, -104], [124, -104], [46, -172], [136, -172]];    // the four carriers, up and to the right of the mug (clear of her face)
const MUGX = 44;                                                          // the mug's centre sits left of her hand (her hand on the handle)
const mugAt = t => {                                                      // the mug: flown in from the right, then in her hand
  if (t < TL.FETCH0) return null;
  if (t < TL.GIVE) { const k = smooth(TL.FETCH0, TL.GIVE, t); const p = bez([1300, 780], [700, 600], wld(VX, HAND_GIVE), k); return { x: p[0] - MUGX, y: p[1] - 4 + 10 * Math.sin(t * 7) * (1 - k), rot: .14 * Math.sin(t * 6) * (1 - k), fly: true }; }
  const [x, y] = wld(VX, veraHand(t)); return { x: x - MUGX, y: y - 4, rot: 0 };
};
function droneCarry(i, t) {
  const j = CARRY.indexOf(i), sd = i * 1.73, st = { rot: 0, face: 'heart', col: i % 2, seed: sd, on: true };
  const off = CARRY_OFF[j];
  if (t < TL.FETCH0) { const k = smooth(TL.GO + j * .05, TL.GO + .5 + j * .05, t); st.x = lerp(GRID[i][0], 1260 + j * 40, k); st.y = GRID[i][1] - 40 * Math.sin(k * 3.1416); st.rot = .45 * Math.sin(k * 3.1416); return st; }
  const m = mugAt(Math.min(t, TL.GIVE));
  if (t < TL.GIVE + .05) { st.x = m.x + off[0]; st.y = m.y + off[1] + 3 * Math.sin(t * 9 + j); st.rot = -.12 + .05 * Math.sin(t * 8 + j); return st; }
  const k = smooth(TL.GIVE + .1, TL.GIVE + 1.0 + j * .08, t);
  const mid = [m.x + off[0] + 160, m.y + off[1] - 220];
  const p = bez([m.x + off[0], m.y + off[1]], mid, GRID[i], k); st.x = p[0]; st.y = p[1] + 3 * Math.sin(t * 2.2 + sd) * k; st.rot = .3 * Math.sin(k * 3.1416);
  return st;
}
// No. 13: in her hair (frame 1), lifts off on ATTACK, bonks her forehead, bounces away; back at the end, lands in her hair again
const HEADTOP = { x: 0, y: -309 };                                          // local: sitting on her hair
function no13(t) {
  const st = { face: 'dot', col: 1, seed: 7, n: 13, rot: 0 };
  const top = wld(VX, HEADTOP), brow = wld(VX, { x: 2, y: -258 });
  if (t < TL.ATTACK + .1 || t >= TL.PERCH1) return { ...st, head: true, face: t >= TL.PERCH1 ? 'heart' : 'dot' };
  if (t < TL.BONK) { const k = (t - TL.ATTACK - .1) / (TL.BONK - TL.ATTACK - .1); const p = k < .55 ? bez(top, [top[0] + 180, top[1] - 120], [top[0] + 150, top[1] - 160], k / .55) : bez([top[0] + 150, top[1] - 160], [brow[0] + 130, brow[1] - 140], [brow[0] + 6, brow[1] - 2], ease((k - .55) / .45)); return { ...st, x: p[0], y: p[1], rot: k < .55 ? .3 * Math.sin(k * 20) : -.35 }; }
  if (t < TL.BONK + .75) { const k = (t - TL.BONK) / .75; const p = bez([brow[0] + 6, brow[1] - 2], [brow[0] - 80, brow[1] - 260], [-180, 330], k); return { ...st, x: p[0], y: p[1], rot: -k * 9, face: 'x' }; }
  if (t < TL.PERCH0) return null;
  const k = smooth(TL.PERCH0, TL.PERCH1, t), p = bez([-160, 420], [120, 380], top, k);
  return { ...st, x: p[0], y: p[1] + 6 * Math.sin(t * 9) * (1 - k), rot: .25 * (1 - k) * Math.sin(t * 7), face: k > .7 ? 'heart' : 'dot' };
}

// the drone in her hair rides the head group: drawn inside drawVera2, after the front hair (lab.js calls l2End twice per draw; the
// second call closes the head group). The bump from the bonk is drawn there too.
let HEADFX = null, HEADN = 0;
const _l2End = l2End;
l2End = function (g, on) { if (HEADFX && (++HEADN % 2 === 0)) HEADFX(g); return _l2End(g, on); };
function headFx(t) {
  const n = no13(t), bump = t >= TL.BONK ? clamp((t - TL.BONK) / .12) : 0;
  if (!bump && !(n && n.head)) return null;
  return g => {
    if (bump) {                                                            // a red bump on her brow, under the bangs' edge
      const r = 6.5 * (bump < 1 ? 1.3 - .3 * bump : 1);
      tShape(g, '#ff8a8a', gg => gg.ellipse(-17, -250, r * 1.2, r, -.2, 0, 6.2832), 2.2);
      g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.ellipse(-19, -252.5, 2.4, 1.5, -.4, 0, 6.2832); g.fill();
    }
    if (n && n.head) { const sq = t < TL.PERCH1 + .25 && t >= TL.PERCH1 ? 1 - .12 * Math.sin((t - TL.PERCH1) / .25 * 3.1416) : 1; g.save(); g.translate(HEADTOP.x, HEADTOP.y + 30 / K9 * DS); g.scale(1 / sq * .98 + .02, sq); g.translate(0, -30 / K9 * DS); drone(g, 0, 0, DS / K9, { ...n, t, rot: .08 * Math.sin(t * 2.6) }); g.restore(); }
  };
}

// ---------------------------------------------------------------- who does what
function veraHand(t) {                                                    // her right hand (local), once the coffee run starts
  if (t < TL.GIVE - .55) return HAND_REST;
  if (t < TL.GIVE) { const k = smooth(TL.GIVE - .55, TL.GIVE - .05, t); return { x: lerp(HAND_REST.x, HAND_GIVE.x, k), y: lerp(HAND_REST.y, HAND_GIVE.y, k) }; }
  const up = smooth(TL.SIP - .3, TL.SIP + .05, t), dn = smooth(TL.SIP + .75, TL.SIP + 1.05, t);
  const a = up < 1 ? { x: lerp(HAND_GIVE.x, HAND_SIP.x, up), y: lerp(HAND_GIVE.y, HAND_SIP.y, up) } : { x: lerp(HAND_SIP.x, HAND_HOLD.x, dn), y: lerp(HAND_SIP.y, HAND_HOLD.y, dn) };
  return a;
}
function veraState(t) {
  const o = { expr: 'scheme', mouth: mouthFor('VERA', t), blink: blinkAt(0, t), tube: false };
  if (t < TL.BONK) o.point = 1 - .3 * smooth(TL.ATTACK + .3, TL.BONK, t) + .0;              // frame 1: commanding the army
  else if (t < V.L3.t) { o.expr = 'fluster'; o.point = smooth(TL.FORM - .3, TL.FORM, t); }  // "Ow! Formation!"
  else if (t < V.L4.t) o.expr = 'fluster';                                                   // "Guys. Line up."
  else if (t < TL.FETCH0) { o.expr = 'fluster'; if (t < V.L5.t) o.point = .75 * smooth(V.L4.t + .1, V.L4.t + .35, t); }   // "They're MY drones!"
  else if (t < TL.GIVE + .3) { o.expr = 'fluster'; if (t > TL.GIVE - .55) o.reachR = veraHand(t); }
  else { o.expr = 'cool'; o.reachR = veraHand(t); }
  if (t >= TL.SIP && t < TL.SIP + .8) o.mouth = null;                                        // behind the mug
  return o;
}
function cleoState(t) {
  const o = { expr: 'deadpan', mouth: mouthFor('CLEO', t), blink: blinkAt(1, t), remote: false };
  if (t >= TL.LINE1 && t < TL.GO) o.look = -.5;
  if (t >= TL.PERCH0 + .4) o.look = -1;                                                       // at Vera's new hat
  return o;
}
function drawMug(g, m) {
  g.save(); g.translate(m.x, m.y); g.rotate(m.rot || 0);
  if (m.fly) for (const [dx, dy] of CARRY_OFF) tLine(g, [clamp(dx * .4, -14, 14), -34, dx, dy + 28], 2.6);   // the strings to the four drones
  g.scale(1.35, 1.35);
  tShape(g, null, gg => gg.ellipse(24, -2, 11, 12, 0, 0, 6.2832), 6);                            // the handle, on her side (right)
  tShape(g, '#f6f2ea', gg => gg.roundRect(-22, -26, 44, 50, 8), 4.4); tShade(g, gg => gg.roundRect(-22, -26, 44, 50, 8), '#ddd3c4', gg => gg.rect(8, -28, 16, 54));
  tShape(g, '#7a4a2e', gg => gg.ellipse(0, -22, 18, 4.5, 0, 0, 6.2832), 2.4);
  tText(g, 'BOSS', 0, 4, 13, '#d8344a', '"Bungee"', 'center', 400);
  g.restore();
}
function drawRoof(t) {
  c.drawImage(ST.roof, 0, 0);
  c.drawImage(ST.front, 0, LCT);
  const m = mugAt(t);
  c.save(); c.beginPath(); c.rect(-400, -400, W + 800, LCT + 400); c.clip();
  HEADFX = headFx(t); HEADN = 0;
  drawVera2(c, VX, LCT, S, veraState(t));
  HEADFX = null;
  drawCleo2(c, CX, LCT, S, cleoState(t));
  c.restore();
  if (m && !m.fly) drawMug(c, m);                                          // in her hand: over the palm, under nothing
  for (let i = 0; i < 12; i++) { const d = droneAt(i, t); if (d && d.on) drone(c, d.x, d.y, DS, { ...d, t }); }
  if (m && m.fly) drawMug(c, m);
  const n = no13(t); if (n && !n.head) drone(c, n.x, n.y, DS, { ...n, t });
  if (t >= TL.ATTACK + .36 && t < TL.ATTACK + .62) {                     // the crash: a burst
    const k = (t - TL.ATTACK - .36) / .26; c.save(); c.globalAlpha = 1 - k;
    for (let a = 0; a < 8; a++) { const r0 = 30 + 60 * k, r1 = 70 + 90 * k, an = a * .785 + .3; tLine(c, [CRASH[0] + Math.cos(an) * r0, CRASH[1] + Math.sin(an) * r0, CRASH[0] + Math.cos(an) * r1, CRASH[1] + Math.sin(an) * r1], 6); }
    c.restore();
  }
  if (t >= TL.BONK && t < TL.BONK + .35) {                                 // the bonk: little stars
    const k = (t - TL.BONK) / .35, [bx, by] = wld(VX, { x: 0, y: -262 }); c.save(); c.globalAlpha = 1 - k * k;
    for (let a = 0; a < 3; a++) { const an = -2.4 + a * .8 + k * 1.5; star(c, bx + Math.cos(an) * 90, by + Math.sin(an) * 60 - 30 * k, 14); }
    c.restore();
  }
}
function star(g, x, y, r) { tShape(g, '#ffe066', gg => { for (let i = 0; i < 10; i++) { const a = -1.5708 + i * .6283, rr = i % 2 ? r * .45 : r; gg.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } gg.closePath(); }, 3); }

// ---------------------------------------------------------------- cameras (SHOT2, Look 2): [centre x, centre y, zoom at start, at end]
const cam = (x, y, z0, z1) => [clamp(x, 540 / z0, 1080 - 540 / z0), y, z0, z1];
const CAM = {
  OPEN: cam(540, 850, 1.25, 1.3),                                       // frame 1: the banner, the army in chaos, No. 13 in her hair
  VERA_CU: SHOT2.cu('VERA', { eyeAt: 820, push: .04 }),
  CLEO_CU: SHOT2.cu('CLEO', { eyeAt: 800, push: .04 }),
  WIDE: cam(600, 840, 1.2, 1.24),                                        // all twelve cross the frame and line up in front of Cleo
  INSERT: SHOT2.insert(726, 600, 420, { fill: .92, push: .05 }),          // hearts on their screens
  VERA_PUSH: SHOT2.push(SHOT2.cu('VERA', { eyeAt: 820 }), .14),          // the biggest punchline
  OTS_VERA: SHOT2.fx('OTS_VERA', SHOT2.ots('VERA', 'CLEO', { fill: .36, eyeAt: 760, shoulderX: 430, shoulderY: 1400, shoulderS: 280 })),
  WIDE2: cam(570, 880, 1.2, 1.24),                                       // the mug flies in from the right
  VERA_MED: SHOT2.med('VERA', { dx: 60, eyeAt: 900 }),                   // the sip; No. 13 lands in her hair
  END: SHOT2.two('VERA', 'CLEO', { eyeAt: 1030 }),                        // faces under y 780 for the card
};

// ---------------------------------------------------------------- frame
function drawScene(t) {
  const shot = shotAt(t), n = shot[0], sk = (t - shot[1]) / Math.max(.01, shot[2] - shot[1]);
  c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#86cbff'; c.fillRect(0, 0, W, H);
  applyCam(c, CAM[n], sk, 0);
  drawRoof(t);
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
window.EV = [
  { type: 'swarm', t: 0, dur: DUR - TL.ENDCARD + .4, pan: 0 },                        // the army hovers over the roof
  { type: 'cloth', t: .05, gdb: -8, pan: panX(VX) },
  { type: 'zip', t: TL.ATTACK, gdb: -2, pan: 0 },                                     // "ATTACK!": they all lunge
  { type: 'clack', t: TL.ATTACK + .38, pan: 0 },                                      // and crash into each other
  { type: 'clack', t: TL.ATTACK + .45, gdb: -5, pan: .2 },
  { type: 'bonk', t: TL.BONK, pan: panX(VX) },                                       // No. 13 on her forehead
  { type: 'cloth', t: TL.FORM - .3, gdb: -6, pan: panX(VX) },                         // she points again: "Formation!"
  { type: 'whoosh', t: TL.FORM + .15, pan: -.3 },                                     // two wobble past her face
  { type: 'whoosh', t: TL.FORM + .45, gdb: -3, pan: .3 },
  { type: 'zip', t: TL.LINE0, pan: .3 },                                              // all twelve fly to Cleo
  { type: 'chirps', t: TL.LINE1 - .15, pan: panX(CX) },                               // twelve beeps: yes, ma'am
  { type: 'zip', t: TL.GO, gdb: -3, pan: .8 },                                        // four peel off to the right
  { type: 'whoosh', t: TL.FETCH0 + .2, gdb: -3, pan: .7 },                            // and fly the mug in
  { type: 'cloth', t: TL.GIVE - .55, gdb: -6, pan: panX(VX) },                        // she reaches for it
  { type: 'blip', t: TL.GIVE, gdb: -4, pan: panX(VX) },                               // delivered
  { type: 'sip', t: TL.SIP, pan: panX(VX) },
  { type: 'zip', t: TL.PERCH0, gdb: -5, pan: -.6 },                                   // No. 13 comes back
  { type: 'blip', t: TL.PERCH1, pan: panX(VX) },                                      // and lands in her hair
];

(async () => {
  try {
    await toonFonts('../channel/brand/fonts/');
    buildRoof();
    render(0);
    window.READY = true;
  } catch (e) { window.INIT_ERROR = String(e && e.stack || e); }
})();

'use strict';
/* =====================================================================
         KURA ENGINE INTEGRATION: SakugaFX + AuraFX + 13 Skins + Tactile UI VFX
         ===================================================================== */
      (() => {
'use strict';
if (window.SakugaFX) return;
const TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
const out = (t) => 1 - (1 - t) ** 3, inn = (t) => t * t * t, back = (t) => 1 + 2.70158 * (t - 1) ** 3 + 1.70158 * (t - 1) ** 2;

// A spring: the thing that makes a control overshoot and settle instead of stopping dead.
class Spring {
  constructor(x = 0, k = 300, d = 20) { this.x = x; this.v = 0; this.to = x; this.k = k; this.d = d; }
  step(dt) { if (!(dt > 0)) return this.x; for (let n = Math.ceil(dt / 0.008), h = dt / n; n--;) { this.v += (-this.k * (this.x - this.to) - this.d * this.v) * h; this.x += this.v * h; } return this.x; }
}

// ───────── the palette ─────────
// P is for the effects; the CSS variables below are for the controls.
const P = { fill: '#ffffff', shade: '#b8b3ff', line: '#5a4fd8', accent: '#ff5fa8', ink: '#1d1a4a', sfx: ['#1d1a4a', '#ffffff'] };
const VARS = '--sk-card:#fff;--sk-ink:#1d1a4a;--sk-dim:#8580b0;--sk-soft:#b8b3ff;--sk-pri:#8f8df7;--sk-pri-ink:#1d1a4a;--sk-acc:#ff5fa8;--sk-track:#c9cbe0;--sk-r:15px;--sk-bw:3.2px;--sk-sh:6px 7px 0 var(--sk-soft);--sk-btn-sh:var(--sk-sh);--sk-btn-line:var(--sk-ink);--sk-alt-sh:var(--sk-sh);--sk-alt-line:var(--sk-ink);--sk-tick:var(--sk-ink);--sk-fill:var(--sk-acc);--sk-on-pri:#fff;';
// :where() keeps these at no specificity, so a page's own :root { --sk-acc: ... } wins.
const pageCss = `:where(:root){${VARS}}
canvas.sakuga-fx{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2147483000}`;
document.head.append(Object.assign(document.createElement('style'), { textContent: pageCss }));

const reduce = matchMedia('(prefers-reduced-motion: reduce)');
let calm = reduce.matches; reduce.addEventListener?.('change', (e) => { calm = e.matches; });

// ───────── layers ─────────
// The front layer is one fixed canvas over the whole page. A component can also have a back layer: a canvas inside it, behind the control.
// Effects are placed in page coordinates, so they scroll with their control.
let g = null, dpr = 1;
const front = { c: null, g: null, live: [], dirty: false }, layers = [front];
function ensureFront() {
  if (front.c || !document.body) return;
  front.c = Object.assign(document.createElement('canvas'), { className: 'sakuga-fx' }); front.c.setAttribute('aria-hidden', 'true');
  document.body.append(front.c); front.g = front.c.getContext('2d'); size();
}
function size() {
  dpr = Math.min(2.5, devicePixelRatio || 1);
  if (front.c) {
    const r = front.c.getBoundingClientRect();
    const cw = r.width > 0 ? r.width : innerWidth;
    const ch = r.height > 0 ? r.height : innerHeight;
    front.c.width = Math.max(1, Math.round(cw * dpr));
    front.c.height = Math.max(1, Math.round(ch * dpr));
  }
}
addEventListener('resize', size);
addEventListener('orientationchange', size);
if (window.visualViewport) window.visualViewport.addEventListener('resize', size);
function backLayer(canvas) { const L = { c: canvas, g: canvas.getContext('2d'), live: [], dirty: false }; layers.push(L); return L; }
const add = (life, draw, L) => { const p = { t: 0, life, draw }; if (!calm && !window.__kuraCalm) { L = L || front; if (L === front) ensureFront(); L.live.push(p); start(); } return p; };
// an effect with no end: it draws every frame until its handle is marked dead. layer puts it on a component's back layer.
const persist = (draw, layer) => add(Infinity, draw, layer);
function tick(dt) {
  dpr = Math.min(2.5, devicePixelRatio || 1);
  for (const L of layers) {
    if (!L.c || (!L.live.length && !L.dirty)) continue;
    if (!L.c.isConnected) { L.live = []; L.dirty = false; continue; }
    const r = L.c.getBoundingClientRect();
    if (!(r.width > 0 && r.height > 0)) continue;
    const w = Math.max(1, Math.round(r.width * dpr)), h = Math.max(1, Math.round(r.height * dpr));
    if (L.c.width !== w) L.c.width = w;
    if (L.c.height !== h) L.c.height = h;
    const sx = w / r.width, sy = h / r.height;
    const ox = scrollX + r.left, oy = scrollY + r.top;
    g = L.g; g.setTransform(sx, 0, 0, sy, 0, 0); g.clearRect(0, 0, r.width, r.height);
    g.translate(-ox, -oy); g.lineJoin = g.lineCap = 'round';
    L.live = L.live.filter((p) => !p.dead && (p.t += dt) < p.life);
    for (const p of L.live) { g.save(); p.draw(p.t / p.life, p.t, dt); g.restore(); }
    L.dirty = L.live.length > 0;
  }
}

// ───────── the clock ─────────
// One loop for every component. later() runs on this clock, not on setTimeout, so a film can step it a frame at a time.
let now = 0, last = 0, running = false;
const frames = new Set(), timers = [];
const later = (ms, f) => { timers.push({ at: now + ms / 1000, f }); start(); };
function advance(dt) {
  now += dt;
  const due = timers.filter((q) => q.at <= now).sort((a, b) => a.at - b.at); if (due.length) for (const q of due) timers.splice(timers.indexOf(q), 1);
  for (const q of due) q.f();
  for (const f of frames) f(dt);
  tick(dt);
}
function loop(ms) {
  if (!running) return;
  const dt = clamp((ms - last) / 1000, 0, 0.034); last = ms;   // a frame's timestamp can be earlier than the moment the loop started
  if (!api.paused) advance(dt);
  if (!frames.size && !timers.length && layers.every((L) => !L.live.length && !L.dirty)) { running = false; return; }
  requestAnimationFrame(loop);
}
function start() { if (running) return; running = true; last = performance.now(); requestAnimationFrame(loop); }

// ───────── the effects ─────────
// circles drawn as one shape: outline, shadow tone, then the light side slid up and to the left
function blob(cs, lw = 1.5, _, { lx = -1, arcs = false, deep = 1 } = {}) {
  const u = new Path2D(); for (const [x, y, r] of cs) if (r > 0.3) { u.moveTo(x + r, y); u.arc(x, y, r, 0, TAU); }
  g.save(); g.lineWidth = lw * 2; g.strokeStyle = P.line; g.stroke(u); g.restore();
  g.save(); g.clip(u); g.fillStyle = P.shade; g.fillRect(-1e4, -1e4, 2e4, 2e4); const r = cs[0] ? cs[0][2] : 8;
  g.save(); g.translate(lx * r * 0.2 * deep, -r * 0.26 * deep); g.fillStyle = P.fill; g.fill(u); g.restore();
  if (arcs) { g.strokeStyle = P.line; g.lineWidth = lw * 0.75; g.beginPath(); for (const [x, y, rr] of cs) if (rr > 3) { g.moveTo(x + Math.cos(-2.7) * rr, y + Math.sin(-2.7) * rr); g.arc(x, y, rr, -2.7, -0.5); } g.stroke(); }   // the cumulus lines inside the cloud
  g.restore();
}
function shape(path, lw = 1.5, off = 3, fill = P.fill) {
  g.save(); g.lineWidth = lw * 2; g.strokeStyle = P.line; g.stroke(path); g.restore();
  g.save(); g.clip(path); g.fillStyle = P.shade; g.fillRect(-1e4, -1e4, 2e4, 2e4); g.translate(-off * 0.7, -off); g.fillStyle = fill; g.fill(path); g.restore();
}
// a puff of smoke: lobes swell out with a little overshoot, roll, and shrink away
function puff(x, y, { n = 5, size = 13, vx = 0, vy = -18, life = 0.8, spread = 1 } = {}) {
  const lobes = Array.from({ length: n }, (_, i) => ({ a: (i / n) * TAU + rnd(0.6), d: rnd(0.25, 0.9) * size * spread, r: rnd(0.55, 1) * size, ph: rnd(TAU), sp: rnd(0.6, 1.3) }));
  lobes.unshift({ a: 0, d: 0, r: size, ph: 0, sp: 1 });
  add(life, (k, t) => {
    const grow = back(clamp(t / 0.22)), die = 1 - inn(clamp((k - 0.55) / 0.45)), px = x + vx * out(k) * life, py = y + vy * out(k) * life;
    blob(lobes.map((l) => [px + Math.cos(l.a + t * 0.9 * l.sp) * l.d * (0.5 + out(k) * 0.9), py + Math.sin(l.a + t * 0.9 * l.sp) * l.d * (0.5 + out(k) * 0.9) - out(k) * 5 * l.sp, l.r * grow * die * (1 + Math.sin(t * 9 + l.ph) * 0.05)]), 1.5, true, { lx: 0.5, arcs: size > 6.5, deep: 1.5 });
  });
}
// the impact: pink needles, a star in the shadow tone, and a white star on top; it leaves by its points thinning to nothing
function burst(x, y, { r = 44, spikes = 13, life = 0.34, layer } = {}) {
  const j = Array.from({ length: spikes * 2 }, (_, i) => (i % 2 ? rnd(0.34, 0.5) : rnd(0.75, 1.15))), rot = rnd(TAU), pins = Array.from({ length: 8 }, (_, i) => ({ a: i / 8 * TAU + rnd(0.5), l: rnd(1.25, 1.75), w: rnd(0.03, 0.055) }));
  const star = (R, turn, inner = 1) => { const p = new Path2D(); j.forEach((m, i) => { const a = rot + turn + (i / j.length) * TAU, rr = R * (i % 2 ? m * inner : m); p[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * rr, y + Math.sin(a) * rr); }); p.closePath(); return p; };
  add(life, (k) => {
    const R = r * out(clamp(k / 0.3)), hollow = 1 + inn(clamp((k - 0.35) / 0.65)) * 1.3, r0 = R * 0.6 * Math.min(1.9, hollow);
    g.save(); g.fillStyle = P.accent; g.beginPath(); for (const n of pins) { const l = R * n.l; if (l <= r0) continue; g.moveTo(x + Math.cos(n.a - n.w) * r0, y + Math.sin(n.a - n.w) * r0); g.lineTo(x + Math.cos(n.a) * l, y + Math.sin(n.a) * l); g.lineTo(x + Math.cos(n.a + n.w) * r0, y + Math.sin(n.a + n.w) * r0); } g.fill(); g.restore();
    const big = star(R * 1.16, 0.19, hollow); g.save(); g.fillStyle = P.shade; g.fill(big); g.strokeStyle = P.line; g.lineWidth = 1.2; g.stroke(big); g.restore();
    shape(star(R * 0.84, 0, hollow), 1.4, 3);
  }, layer);
}
// chips of crystal: long facets with one edge line, tumbling and falling
function shards(x, y, { n = 7, speed = 190, size = 5, life = 0.75, dir = -Math.PI / 2, arc = Math.PI, grav = 420 } = {}) {
  for (let i = 0; i < n; i++) {
    const a = dir + rnd(-arc, arc) / 2, v = speed * rnd(0.5, 1.15), s = size * rnd(0.6, 1.4), spin = rnd(-7, 7), pts = [[-1.4, 0.1], [-0.6, -0.7], [1.2, -0.45], [1.5, 0.15], [0.4, 0.75]].map(([px, py]) => [px * rnd(0.8, 1.2), py * rnd(0.8, 1.2)]);
    add(life * rnd(0.7, 1), (k, t) => {
      const px = x + Math.cos(a) * v * t, py = y + Math.sin(a) * v * t + grav * t * t, sc = s * (1 - inn(clamp((k - 0.6) / 0.4)));
      g.translate(px, py); g.rotate(spin * t + a); const p = new Path2D(); pts.forEach(([u, w], q) => p[q ? 'lineTo' : 'moveTo'](u * sc, w * sc)); p.closePath(); shape(p, 1.1, sc * 0.45, P.fill);
      if (sc > 2.5) { g.strokeStyle = P.line; g.lineWidth = 0.9; g.beginPath(); g.moveTo(pts[1][0] * sc, pts[1][1] * sc); g.lineTo(pts[4][0] * sc, pts[4][1] * sc); g.stroke(); }
    });
  }
}
function ring(x, y, { rx = 40, ry = 12, life = 0.5, w = 5 } = {}) {
  add(life, (k) => { const s = out(k), lw = w * (1 - k); g.beginPath(); g.ellipse(x, y, rx * (0.3 + s), ry * (0.3 + s), 0, 0, TAU); g.strokeStyle = P.line; g.lineWidth = lw + 2.4; g.stroke(); g.strokeStyle = P.fill; g.lineWidth = lw; if (lw > 0.3) g.stroke(); });
}
// a splash crown: tongues of water rise out of a line and fall back with foam on their tips, drops fly
function splash(x, y, { w = 34, h = 26, life = 0.7 } = {}) {
  const n = 7, ts = Array.from({ length: n }, (_, i) => ({ u: i / (n - 1) - 0.5, h: h * rnd(0.55, 1.1) * (1 - Math.abs(i / (n - 1) - 0.5) * 0.7), lean: rnd(-0.4, 0.4), d: rnd(0, 0.14) }));
  add(life, (k) => {
    const p = new Path2D(), tips = []; p.moveTo(x - w * 0.62, y);
    ts.forEach((s) => { const kk = clamp((k - s.d) / 0.8), up = Math.sin(kk * Math.PI) * s.h * (1 - kk * 0.25), bx = x + s.u * w, half = w / n * 0.62, tx = bx + (s.u * 1.6 + s.lean) * up * 0.5; tips.push([tx, y - up, up]); p.quadraticCurveTo(bx - half, y - up * 0.25, tx, y - up); p.quadraticCurveTo(bx + half * 0.5, y - up * 0.3, bx + half, y); });
    p.lineTo(x + w * 0.62, y); p.closePath();
    g.save(); g.lineWidth = 2.8; g.strokeStyle = P.line; g.stroke(p); g.restore(); g.fillStyle = P.shade; g.fill(p);
    g.save(); g.clip(p); g.fillStyle = P.fill; for (const [tx, ty, up] of tips) if (up > 4) { g.beginPath(); g.ellipse(tx, ty + up * 0.2, up * 0.2 + 1.4, up * 0.34, 0, 0, TAU); g.fill(); } g.restore();
  });
  for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + rnd(-1.1, 1.1), v = rnd(100, 210), r0 = rnd(2, 4);   // drops are teardrops, pointed the way they came from
    add(life * rnd(0.8, 1.15), (k, t) => { const px = x + Math.cos(a) * v * t, py = y - 6 + Math.sin(a) * v * t + 520 * t * t, r = r0 * (1 - inn(clamp((k - 0.6) / 0.4))), ang = Math.atan2(Math.sin(a) * v + 1040 * t, Math.cos(a) * v), d = new Path2D();
      g.translate(px, py); g.rotate(ang); d.moveTo(-r * 2.6, 0); d.quadraticCurveTo(-r * 0.6, -r * 1.05, r * 0.5, -r * 0.9); d.arc(r * 0.4, 0, r * 0.95, -1.4, 1.4); d.quadraticCurveTo(-r * 0.6, r * 1.05, -r * 2.6, 0); if (r > 0.5) shape(d, 1, r * 0.5); }); }
}
// a slash: a crescent whose head races ahead and whose tail catches up
function slash(x, y, { len = 110, ang = -0.5, life = 0.42, thick = 15, col } = {}) {
  const R = len * 0.9, cx = x - Math.cos(ang - Math.PI / 2) * R * 0.86, cy = y - Math.sin(ang - Math.PI / 2) * R * 0.86, a0 = ang - Math.PI / 2 - 0.62, sweep = 1.24, c = col || P.accent;
  add(life, (k) => {
    const head = out(clamp(k / 0.42)), tail = inn(clamp((k - 0.22) / 0.78)); if (head - tail < 0.01) return;
    const cres = (T) => { const p = new Path2D(), N = 26; for (let i = 0; i <= N; i++) { const u = lerp(tail, head, i / N), a = a0 + sweep * u; p[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * R, cy + Math.sin(a) * R); } for (let i = N; i >= 0; i--) { const q = i / N, u = lerp(tail, head, q), a = a0 + sweep * u, rr = R - T * Math.sin(q * Math.PI) ** 0.7; p.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } p.closePath(); return p; };
    g.save(); g.fillStyle = c; g.fill(cres(thick)); g.restore(); g.fillStyle = P.fill; g.fill(cres(thick * 0.42));
    g.strokeStyle = P.line; g.lineWidth = 1.3; g.stroke(cres(thick));
  });
}
// speed lines: strokes that shoot out one way and thin away
function lines(x, y, { n = 7, dir = Math.PI, len = 46, spread = 26, life = 0.3 } = {}) {
  for (let i = 0; i < n; i++) { const o = rnd(-spread, spread), l = len * rnd(0.5, 1.3), d = rnd(0, 0.25), w = rnd(1, 2.6); add(life, (k) => { const kk = clamp((k - d) / (1 - d)), a = out(kk), b = inn(kk), px = x - Math.sin(dir) * o, py = y + Math.cos(dir) * o; g.strokeStyle = P.line; g.lineWidth = w * (1 - b); g.beginPath(); g.moveTo(px + Math.cos(dir) * l * b * 1.4, py + Math.sin(dir) * l * b * 1.4); g.lineTo(px + Math.cos(dir) * l * (0.2 + a * 1.2), py + Math.sin(dir) * l * (0.2 + a * 1.2)); if (kk > 0) g.stroke(); }); }
}
// accent ticks: little wedges that point at something and fly off it
function ticks(x, y, { n = 3, r = 16, len = 9, dir = -0.9, life = 0.4, fan = 0.42 } = {}) {
  add(life, (k) => { const a = out(clamp(k / 0.5)), b = inn(clamp((k - 0.4) / 0.6)); g.save(); g.fillStyle = P.accent; g.beginPath();
    for (let i = 0; i < n; i++) { const an = dir + (i - (n - 1) / 2) * fan, r0 = r + len * b * 1.25, r1 = r + len * a * 1.25, hw = 0.07 + 2.2 / (r1 + 8); if (r1 - r0 < 0.6) continue; g.moveTo(x + Math.cos(an) * r0, y + Math.sin(an) * r0); g.lineTo(x + Math.cos(an - hw) * r1, y + Math.sin(an - hw) * r1); g.lineTo(x + Math.cos(an + hw) * r1, y + Math.sin(an + hw) * r1); g.closePath(); }
    g.fill(); g.restore(); });
}
// a smoke ring: a lumpy hoop that drifts off and shrinks
function donut(x, y, { r = 20, vx = 30, vy = -50, life = 1, tilt = -0.25 } = {}) {
  const ph = rnd(TAU);
  add(life, (k, t) => { const s = back(clamp(t / 0.22)) * (1 - inn(clamp((k - 0.6) / 0.4))), px = x + vx * out(k) * life, py = y + vy * out(k) * life, hole = 0.42 + 0.22 * k, p = new Path2D(); if (s < 0.03) return;
    for (const [m, bump] of [[1, 0.09], [hole, 0.05]]) for (let i = 0; i <= 48; i++) { const a = i / 48 * TAU, rr = r * s * m * (1 + bump * Math.sin(a * 9 + ph + t * 2)), ex = Math.cos(a) * rr, ey = Math.sin(a) * rr * 0.52; p[i ? 'lineTo' : 'moveTo'](px + ex * Math.cos(tilt) - ey * Math.sin(tilt), py + ex * Math.sin(tilt) + ey * Math.cos(tilt)); }
    g.save(); g.lineWidth = 3; g.strokeStyle = P.line; g.stroke(p); g.restore(); g.save(); g.clip(p, 'evenodd'); g.fillStyle = P.shade; g.fillRect(-1e4, -1e4, 2e4, 2e4); g.translate(r * 0.06, -r * 0.2); g.fillStyle = P.fill; g.fill(p, 'evenodd'); g.restore(); });
}
// wobble marks: the two little arcs beside something that has just stopped
function wob(x, y, { dir = 1, r = 16, life = 0.45 } = {}) {
  add(life, (k) => { g.strokeStyle = P.line; g.lineWidth = 2.2 * (1 - k); if (g.lineWidth < 0.2) return; g.beginPath(); for (const d of [0, 7]) { const rr = r + d + out(k) * 8, c = dir > 0 ? 0 : Math.PI; g.moveTo(x - dir * r + Math.cos(c - 0.45) * rr, y + Math.sin(c - 0.45) * rr); g.arc(x - dir * r, y, rr, c - 0.45, c + 0.45); } g.stroke(); });
}
// a glint: a four-pointed sparkle that opens and closes
function kira(x, y, { r = 9, life = 0.6, col } = {}) {
  add(life, (k, t) => { const s = r * Math.sin(k * Math.PI) ** 0.6, q = s * 0.16, p = new Path2D(); g.translate(x, y); g.rotate(Math.sin(t * 3) * 0.2); p.moveTo(0, -s); p.quadraticCurveTo(q, -q, s * 0.7, 0); p.quadraticCurveTo(q, q, 0, s); p.quadraticCurveTo(-q, q, -s * 0.7, 0); p.quadraticCurveTo(-q, -q, 0, -s);
    g.save(); g.fillStyle = col || P.fill; g.fill(p); g.restore(); g.strokeStyle = P.accent; g.lineWidth = 2; g.stroke(p); });
}

// ───────── the lettering ─────────
// Six sound-effect words, painted with GPT Image and traced into paths by tools/trace.py: [width, height, path].
// >>> words (written by tools/trace.py)
const WORDS = {"don":[520,297,"M3 290C4 287 6 283 7 281C9 277 18 252 19 248C20 246 19 246 15 250C13 253 11 255 11 254C12 253 15 242 19 230C24 218 30 195 34 180C38 165 43 144 46 133C49 122 51 113 51 113C50 113 50 110 51 107C52 104 52 98 52 94C53 86 57 69 63 54C69 41 69 40 70 41C71 42 72 42 74 40L76 38L75 40C75 43 76 42 85 34C90 28 94 24 95 24C95 24 94 27 92 30C87 40 88 40 100 28C106 22 111 18 111 18C111 18 110 20 109 22C107 28 108 28 114 23C123 15 124 15 122 19C120 21 120 22 121 21C124 20 132 14 136 10C141 5 141 5 136 14C132 23 132 23 135 23C136 22 136 22 135 24C133 29 131 36 132 36C132 36 133 35 135 34C136 32 138 31 138 31C138 31 136 39 132 48C123 71 97 147 98 148C98 148 101 147 105 145C108 144 116 141 122 138C128 136 141 131 150 128C179 117 232 98 234 98C235 98 233 101 229 104C226 108 223 111 223 111C224 111 222 114 219 117C213 124 213 124 216 123C218 123 218 124 214 128C209 133 205 139 204 142C203 143 203 143 205 142C208 140 208 141 204 147C201 150 200 152 201 152C204 151 203 152 197 159C193 163 192 166 194 166C196 166 192 169 182 173C176 175 172 177 170 176C169 176 166 177 163 178C157 180 144 185 143 185C143 185 143 184 144 184C144 183 144 183 143 183C142 183 137 185 132 186C122 189 99 198 90 201L85 204L80 216C73 232 61 258 59 261C57 263 57 263 58 258L58 252L55 255C54 256 52 259 51 260C50 261 49 262 50 261C51 258 48 261 43 267C37 274 36 274 39 268C40 265 41 262 41 262C41 261 36 266 29 273C23 280 18 285 17 285C17 284 18 282 19 279C23 271 22 272 14 281C10 286 5 291 4 292L1 296L3 290ZM223 274C222 274 221 273 220 273C219 273 218 272 218 271C218 266 214 260 212 260C211 261 210 260 210 258C208 251 208 247 208 247C208 246 208 246 207 246C207 246 206 243 207 239C207 234 207 232 206 232C205 233 205 232 206 227C207 225 210 222 214 218C222 213 223 212 220 217C218 221 220 220 233 211C244 203 247 201 243 205C242 207 241 208 241 208C242 210 296 172 333 144C343 137 352 131 353 130C356 129 382 110 397 98C403 94 408 90 408 90C408 91 403 99 397 107C393 112 393 116 396 111C397 111 398 110 398 110C398 111 394 116 390 122C379 135 379 136 382 134C384 133 384 133 383 134C379 140 373 148 372 149C371 151 371 151 381 143C385 140 388 138 389 138C389 138 386 142 382 147C378 151 375 155 375 156C377 158 353 182 344 189C342 191 332 199 323 206C304 222 280 241 277 242C276 242 273 244 269 247C259 255 226 276 225 276C225 276 224 275 223 274ZM373 264C372 264 372 263 372 262C372 261 371 259 370 259C369 257 369 257 370 252C373 244 372 243 370 246C366 249 366 248 369 243C373 237 378 226 378 225C378 222 386 217 398 211C411 204 415 202 413 204C412 205 412 206 412 207C413 207 429 203 432 202C434 201 435 200 429 212C425 222 425 222 432 217C436 214 436 214 428 226C424 231 420 238 418 242L414 249L403 255C397 258 391 261 389 263C384 266 384 266 385 263C385 261 383 261 378 264C375 265 374 265 373 264ZM392 199C392 196 438 54 441 46C444 41 453 28 458 23C463 18 463 18 462 21C461 23 460 25 459 27L458 29L461 27C462 26 467 22 470 19C477 13 477 13 473 21C471 24 470 27 470 27C471 27 476 24 483 20C496 12 497 11 495 14C491 17 494 16 505 9C512 5 517 2 517 2C518 2 515 6 512 10C507 17 500 29 502 29C502 29 504 28 506 26C509 25 511 23 512 23C514 22 514 21 507 32C499 44 497 49 502 44C505 41 504 44 498 55C488 70 483 79 477 92C473 98 470 103 470 104C467 107 455 132 456 131C460 128 459 131 450 145C446 153 438 166 434 174C425 190 425 191 426 184L426 179L420 184C416 188 412 191 411 193C409 196 408 194 410 189C411 185 410 185 405 191C403 193 401 195 401 194C402 191 401 192 396 196C394 199 392 200 392 199ZM226 147C228 140 228 140 226 141C225 141 225 140 227 136C232 128 235 122 234 121C234 120 235 118 237 115C245 103 245 103 242 104C241 105 241 104 244 102C250 96 260 88 264 87C268 86 282 87 281 88C281 89 283 89 285 89C287 89 289 90 289 90C289 91 294 92 299 94C304 95 309 96 309 97C310 98 319 102 325 102C331 103 331 103 326 108C325 110 323 113 323 113C323 114 320 118 316 121C312 125 309 129 309 129C310 129 307 132 304 136L299 142L290 142C279 141 265 142 245 148C235 150 226 152 225 153L223 153L226 147ZM133 121C133 103 157 28 160 39C160 41 161 41 166 35C173 28 174 28 173 32C171 36 172 36 180 32C184 30 188 28 188 29C189 29 192 28 195 26C201 22 202 22 199 29C197 31 196 36 195 39C192 46 167 99 165 101C164 102 164 102 164 100C164 99 163 100 158 104C153 109 153 109 153 107L153 104L149 107C147 108 143 112 139 116C136 120 133 122 133 121ZM180 104C180 97 192 64 203 43C210 29 220 16 218 22L218 25L225 21C231 16 233 15 231 18C226 25 230 23 245 13C251 10 255 7 255 8C255 8 253 12 251 15C246 22 245 25 248 22C251 20 250 22 246 30C241 38 240 39 243 38C245 37 245 36 228 62C212 85 208 91 209 87C209 85 208 84 207 86C206 86 204 88 202 90L198 93L199 90C200 87 198 88 188 98C184 102 180 105 180 104Z"],"gogo":[520,288,"M1 284C1 281 1 274 1 268L2 257L15 253C22 250 32 247 37 246C42 245 46 244 46 243C47 243 50 217 49 216C48 215 31 222 19 228C4 235 6 235 6 231C7 229 7 229 6 229C4 230 4 231 6 220C8 215 9 208 10 206C10 202 10 201 13 201C15 200 24 197 34 194C43 190 51 187 52 187C52 187 52 189 52 192C52 198 53 199 60 196C66 193 79 190 80 190C80 191 79 198 77 207C73 225 70 242 70 254C69 263 72 261 44 270C28 275 18 279 1 288C0 288 0 286 1 284ZM84 281C84 280 85 273 87 263C88 254 89 245 89 243L88 239L102 234C109 232 122 228 129 226C136 224 143 222 143 222C143 221 149 189 149 187C149 185 148 186 133 192C119 197 105 204 97 209L93 211L93 207C94 203 94 202 93 203C91 203 91 202 93 198C98 186 102 173 102 169C102 167 103 166 103 166C109 164 125 159 137 154C145 151 151 149 152 149C152 149 153 152 154 156C154 160 154 163 155 163C155 163 159 161 164 159C171 156 190 152 191 153C191 153 189 164 185 178C179 205 174 231 174 240L174 245L163 248C157 250 148 253 142 255C131 258 101 271 90 278C85 281 84 281 84 281ZM191 269C191 268 192 260 193 251C195 241 196 230 196 225L196 217L200 216C203 215 217 211 233 206C249 200 263 196 265 196C267 195 268 194 269 194C269 193 276 149 276 148C275 147 241 160 230 166C226 168 219 172 214 175C201 182 202 183 205 165C206 159 208 147 209 140L211 126L215 125C217 125 231 121 247 116C263 110 276 106 278 106C280 105 280 105 281 114C281 122 281 123 283 123C284 122 289 120 294 118C307 113 327 109 327 112C327 113 324 125 321 139C312 173 305 212 307 219L307 223L298 226C293 228 283 231 276 232C259 237 209 259 196 267C192 269 192 269 191 269ZM321 255C321 253 333 202 333 201C334 201 333 199 332 197C330 192 331 191 338 191C342 190 357 187 372 184C387 180 404 176 410 175C415 174 420 173 420 172C421 172 433 117 433 115C433 113 430 114 418 118C396 124 369 136 353 146C348 150 344 152 343 152C343 151 343 148 344 144C346 137 346 136 343 138C340 139 340 139 344 124C349 108 352 94 352 88C352 83 353 81 356 81C359 81 381 75 402 69C421 63 436 59 437 59C437 60 437 65 438 70C438 76 439 81 439 82C440 82 446 80 454 77C466 72 469 72 481 70C500 68 498 68 496 73C496 76 493 84 491 92C489 99 485 112 483 119C478 132 470 167 469 178C468 182 467 187 466 191C465 195 465 200 465 203L464 209L455 211C450 212 441 215 435 216C429 218 420 221 415 223C395 228 372 237 353 246C332 257 332 257 332 254C333 251 331 251 326 254C322 257 321 258 321 255ZM55 179L56 164L64 160C69 158 74 156 74 157C74 157 73 164 71 173L67 188L62 191C59 193 56 194 56 194C55 194 55 187 55 179ZM72 188C72 186 78 162 79 161C80 160 93 155 94 155C95 155 93 162 89 173L85 184L79 186C73 188 72 188 72 188ZM157 140C157 130 157 121 156 119C156 116 156 115 159 115C160 114 166 112 171 109C176 107 181 105 181 106C182 106 181 111 179 116C178 122 176 132 175 138C174 145 173 151 173 151C172 151 158 158 158 158C157 158 157 150 157 140ZM178 149C178 146 185 115 186 114C187 113 202 107 204 107C206 107 205 113 199 131L195 146L188 148C184 149 180 150 179 150C179 150 178 150 178 149ZM285 103C285 95 285 84 285 78C285 67 285 67 288 66C293 65 300 63 308 59C320 54 319 54 315 69C311 81 308 93 306 102C305 108 305 109 302 109C301 110 296 112 292 114C288 115 285 117 285 117C284 117 284 111 285 103ZM311 106C311 105 313 97 316 87C318 77 320 68 321 67C321 66 322 65 323 64C325 63 345 56 346 56C348 56 347 62 341 78C332 104 334 102 323 105C318 106 313 107 312 108C312 108 311 107 311 106ZM443 74C442 73 442 15 442 14C443 14 445 13 447 13C450 13 458 10 466 6C474 3 481 0 481 1C482 1 480 10 478 20C475 30 472 45 470 52C469 60 467 66 467 66C466 66 461 68 455 71C442 76 443 75 443 74ZM475 64C475 64 478 52 481 37L487 11L503 5C512 2 519 0 519 1C521 2 505 55 502 59C502 59 497 61 490 62C484 63 478 64 477 65C476 65 475 65 475 64Z"],"kachi":[520,295,"M28 292C28 290 53 225 68 186C72 175 75 167 75 167C73 167 30 186 15 193C8 196 2 199 1 199C1 198 25 138 26 137C26 136 41 132 59 127C76 122 91 118 92 118C92 117 97 103 102 85C108 68 113 53 114 53C114 52 118 51 122 51C126 50 138 48 147 46C157 45 166 43 166 44C168 45 167 49 156 74C149 89 144 101 144 102C144 103 171 94 195 86C218 78 216 78 220 84C221 87 224 92 227 96L231 102L221 122C208 150 203 160 188 196C163 260 160 265 148 265C143 265 139 262 125 247C114 235 111 231 102 228C97 226 97 226 111 223C117 223 125 221 130 220L139 218L141 213C143 208 168 136 168 135C167 135 157 138 145 142L124 149L108 180C90 219 84 232 82 236C80 241 79 243 73 246C70 248 60 259 49 270C26 295 28 294 28 292ZM258 263C258 261 271 217 281 187C287 168 292 152 292 151C291 151 235 175 220 183C214 186 210 188 209 188C209 187 217 151 219 145C220 142 221 142 262 126C285 117 304 110 304 110C304 109 310 81 310 80C309 80 289 89 263 101C252 106 244 110 243 110C243 109 245 106 247 102C252 92 252 92 245 92C242 92 239 92 239 92C240 88 378 1 383 1C384 1 383 3 382 5C379 10 379 11 384 15C387 17 387 18 387 20C386 25 388 28 395 35L402 42L399 43C396 44 358 60 357 60C357 61 347 94 347 95C347 96 359 92 373 87C403 77 428 69 429 69C429 69 425 75 419 82C413 89 406 98 403 101C398 109 401 108 362 124C348 129 336 134 336 134C336 135 333 141 330 150C307 205 308 203 301 210C297 214 292 221 288 226C273 245 258 264 258 263ZM427 204C427 199 485 90 490 84C491 84 494 84 500 85C505 86 512 87 514 87C517 88 519 89 520 90C520 90 510 105 497 124L475 156L451 180C438 194 427 204 427 204ZM406 136C407 124 408 114 408 113C409 112 433 98 435 98C436 98 437 96 432 121L427 143L417 150C412 155 407 158 406 158C406 158 406 148 406 136ZM439 135C440 124 445 90 445 89C447 88 469 80 470 81C470 81 468 91 465 103L460 124L450 134C445 139 440 143 440 143C439 143 439 140 439 135Z"],"pon":[520,297,"M323 296C302 290 292 271 300 254C305 244 313 239 330 234C383 222 420 197 456 149C473 126 477 123 490 123C502 123 515 131 518 142C527 165 495 216 452 248C410 280 348 303 323 296ZM154 295C141 292 137 288 134 273C132 265 125 222 120 190C116 160 116 163 113 164C112 164 99 168 85 172C41 186 32 187 19 183C4 179-3 162 2 147C10 127 29 118 84 107C96 104 107 102 107 101C107 101 106 98 105 94C99 74 97 61 101 53C107 40 128 29 147 29C169 29 177 40 177 73C177 83 177 88 178 88C179 88 185 86 193 84L207 81L204 76C191 56 197 29 217 14C242-4 271-4 289 15C314 42 302 84 266 96L260 98L260 105C259 125 245 133 191 145C180 148 180 147 182 159C186 175 192 223 194 242C197 276 193 286 175 293C169 295 157 296 154 295ZM42 292C26 286 21 269 27 246C35 221 50 196 62 189C69 185 86 185 93 189C109 197 110 213 97 249C85 281 74 292 55 293C48 293 44 293 42 292ZM240 251C227 246 218 234 203 204C192 183 192 175 203 165C220 149 242 154 266 178C284 196 288 209 282 227C276 243 253 256 240 251ZM366 172C350 167 309 151 303 147C289 136 289 116 303 100C316 85 333 83 360 94C389 106 404 122 404 138C404 160 386 177 366 172ZM256 63C268 57 270 40 258 34C244 26 226 43 234 56C238 64 248 67 256 63Z"],"shu":[520,266,"M8 258C11 255 14 252 14 251C14 251 15 250 16 249C17 248 19 244 19 242C19 242 20 241 20 240C22 237 22 236 19 238C16 239 16 238 21 234C25 231 26 229 26 227C26 226 27 225 27 224C28 223 29 222 28 222C28 221 60 197 61 198C62 198 86 181 120 157C144 140 146 138 171 118C216 81 246 58 270 42C277 37 277 37 256 58C235 78 217 98 182 138C139 187 131 194 76 230C56 242 57 242 63 236C66 233 68 230 68 230C67 230 67 230 51 240C45 244 38 249 36 250L32 252L36 247L42 242L37 245C35 246 31 249 28 250C24 253 22 254 24 252C24 251 24 251 23 252C22 252 17 255 12 258L2 264L8 258ZM24 221C28 216 42 207 40 209C38 212 30 218 24 221L20 223L24 221ZM192 189C192 188 194 187 197 185C202 182 203 180 200 181C199 182 202 179 206 175C210 171 213 168 212 168C211 168 211 168 212 166C216 161 216 160 213 161C211 162 209 162 209 162C209 161 217 156 218 156C218 156 220 155 222 153C227 149 250 140 277 132C287 129 290 128 291 127C291 125 294 118 298 109C301 101 304 94 304 93C304 93 291 99 276 106C261 113 247 119 244 120L240 122L242 120C243 118 244 117 244 116C244 116 245 115 246 114C246 113 247 112 247 111C246 111 247 109 247 108C249 106 248 103 246 103C245 104 246 102 248 100C253 94 253 94 249 94C247 95 245 95 245 95C245 94 257 88 258 88C258 89 262 87 266 86C282 78 340 57 341 58C341 59 340 60 338 62C335 67 336 67 344 64C347 63 349 62 350 62C350 62 346 68 342 74C333 88 313 122 314 123C314 123 325 121 336 118C361 111 367 110 366 111C366 112 365 112 364 112C363 112 363 112 364 113C365 114 366 115 365 115C365 116 368 116 373 116L380 115L376 117C373 118 360 123 348 127C336 132 323 136 321 138C319 139 300 146 280 154C259 162 233 172 222 177C192 189 192 189 192 189ZM38 158C43 153 46 150 46 150C45 150 46 148 46 146C47 145 47 143 47 143C46 143 46 142 47 141C48 139 48 139 47 139C45 140 45 139 47 137L49 133L44 136L40 138L46 132C54 124 55 120 48 124C43 127 42 127 46 122C53 115 77 103 108 91C123 85 138 79 150 73C156 71 163 68 166 68C168 67 172 66 174 65C180 62 180 63 172 69C164 76 160 80 164 79C165 78 164 79 162 81C161 82 160 84 160 84C159 85 155 89 149 93C138 100 132 105 135 103C145 98 108 124 82 139C63 150 61 151 66 147C71 143 68 144 56 151C50 155 45 158 44 158C43 158 40 159 36 161L30 165L38 158ZM379 158C380 157 386 149 392 141C411 116 432 84 453 48C463 32 471 22 472 22C472 23 475 22 477 20C480 18 482 17 483 17C483 17 487 15 492 13C497 11 501 9 502 9C503 10 513 5 516 3C526-6 468 68 451 84C441 95 413 124 392 146C384 154 378 160 379 158ZM380 93C380 90 380 81 380 73C381 55 384 41 386 45C386 46 388 45 390 43C392 41 393 40 393 41C393 41 394 41 395 40C396 39 398 38 399 37C400 37 403 36 405 34C407 33 409 32 410 32C410 32 412 30 415 28C417 26 419 25 419 25C419 29 398 75 395 78C394 79 392 82 390 84C388 86 386 89 385 90C384 91 383 93 382 95C379 99 379 99 380 93ZM46 88C57 78 59 76 62 73C63 71 66 69 67 68C69 66 69 66 66 68C62 69 61 69 64 67C66 65 67 62 65 63C63 65 64 62 67 58L70 53L67 54C65 54 62 55 61 55C60 56 61 54 65 52C69 50 72 47 74 46C80 40 154 13 159 15C160 15 160 15 160 14C159 13 159 13 160 14C161 14 167 12 174 9C186 5 189 4 184 7C174 14 168 21 172 21C173 21 171 24 167 28C164 32 162 34 164 34C168 32 160 38 147 45C140 49 132 54 128 57C124 59 115 64 107 69C99 73 90 78 86 80C82 82 80 82 81 82C81 81 82 80 82 80C82 80 83 79 84 78C85 76 82 77 73 82C66 86 60 89 60 89C59 89 60 88 64 81C65 79 64 80 58 82C55 85 49 87 47 89L42 91L46 88ZM412 83C412 82 416 59 418 50C420 41 425 30 426 31C426 32 432 28 433 26C434 25 439 23 451 17C453 16 456 14 457 13C461 10 461 10 448 35C434 60 433 61 425 69C421 73 416 78 415 80C413 84 412 85 412 83Z"],"zuza":[520,287,"M3 282C6 279 27 251 63 203C78 183 99 155 109 141C119 128 128 115 129 113C130 111 131 110 131 110C130 108 61 142 35 157C28 161 22 164 22 164C22 163 23 161 25 158C31 146 40 118 40 112C40 111 39 109 38 108C38 107 37 106 37 106C37 105 48 101 67 94C82 89 92 85 155 61C177 53 195 46 195 46C195 46 195 52 193 60C192 67 190 79 189 85L188 97L166 126C153 142 143 155 143 156C143 156 148 159 154 162C172 171 213 194 215 196C215 197 213 199 211 202C203 210 189 236 189 241C189 242 189 243 188 243C188 243 152 217 132 201L119 191L101 207C79 226 53 248 52 248C52 248 52 247 53 247C53 246 54 245 54 245C54 244 52 245 26 266C16 275 6 282 4 283L2 285L3 282ZM287 256C297 230 308 203 314 189C326 161 340 127 340 126C339 126 307 137 306 138C306 138 303 147 299 158L293 176L285 183C281 187 274 193 271 197C268 201 266 204 265 204C265 204 270 173 273 154C273 151 273 148 273 148C270 148 223 167 211 173C203 177 202 177 205 171C207 167 217 136 217 134C217 133 216 131 216 130C214 128 214 128 247 119C265 114 280 110 280 110C280 109 281 102 283 93C290 64 289 66 295 63C303 59 336 45 336 45C337 45 334 52 330 61C322 81 316 99 316 100C317 100 325 98 334 95L351 90L356 77C363 57 368 44 370 42C372 39 412 20 413 21C413 22 411 28 408 35C400 52 391 78 391 79C391 80 395 80 407 77C416 75 428 72 434 71L445 68L443 71C417 103 415 105 410 106C407 107 399 109 393 111L381 114L372 136C354 181 351 186 344 194C340 197 333 205 328 212C323 218 311 231 302 242C293 252 286 261 285 261C285 261 286 259 287 256ZM424 202C426 200 436 184 447 166C459 147 472 126 477 119L486 105L493 103C502 100 517 97 518 97C519 97 516 102 512 107C508 112 498 126 489 138C474 159 473 160 458 173C450 180 439 190 435 194C431 197 426 201 425 203L423 204L424 202ZM411 154C411 146 412 136 412 131L412 123L426 115C442 107 443 107 442 110C438 130 431 152 428 153C427 155 422 158 418 162L410 168L411 154ZM442 145C449 108 449 108 454 104C459 101 478 91 479 91C479 91 468 117 462 132C461 134 457 137 452 141C441 149 442 149 442 145ZM193 104C193 103 195 89 198 74C204 36 204 33 207 31C211 28 241 11 242 11C243 11 242 14 240 19C239 23 234 37 229 49C223 68 221 72 218 76C208 88 196 102 194 104L192 106L193 104ZM223 87C223 85 243 31 246 24C247 21 250 19 256 15C270 7 282 1 282 2C281 3 278 11 274 20C270 29 264 42 261 50L256 62L248 68C244 71 237 76 232 81C227 85 223 88 223 87ZM408 70C408 66 425 22 429 18C431 15 457 1 458 2C458 3 453 13 446 26C435 48 434 50 429 54C426 56 420 61 416 65C411 68 408 71 408 70ZM437 63C444 43 455 20 458 18C462 14 488 0 489 1C489 2 470 37 465 44C464 45 458 50 451 54C436 66 436 66 437 63Z"]};
// <<< words
const shapes = {}, baked = new Map();
const word = (name) => shapes[name] || (WORDS[name] && (shapes[name] = { w: WORDS[name][0], h: WORDS[name][1], p: new Path2D(WORDS[name][2]) }));
// The outline and fill are painted once per word and colour, so a word on screen costs one drawImage a frame.
function bake(name, fc, oc, dots) {
  const key = name + fc + oc + dots; let c = baked.get(key); if (c) return c;
  const s = word(name), pad = 24, e = s.w * 0.035;
  c = document.createElement('canvas'); c.width = s.w + pad * 2; c.height = s.h + pad * 2;
  const x = c.getContext('2d'); x.translate(pad, pad); x.lineJoin = 'round';
  x.strokeStyle = x.fillStyle = oc; x.lineWidth = e * 2; x.stroke(s.p); x.fill(s.p);
  if (dots) {   // screentone letters: dots in the outline colour on theme surface
    const t = document.createElement('canvas'); t.width = 22; t.height = 44; const y = t.getContext('2d'); y.fillStyle = fc || P.fill || '#fff'; y.fillRect(0, 0, 22, 44); y.fillStyle = oc; y.beginPath();
    for (const [px, py] of [[0, 0], [22, 0], [0, 44], [22, 44], [11, 22]]) { y.moveTo(px + 5.2, py); y.arc(px, py, 5.2, 0, TAU); } y.fill(); x.fillStyle = x.createPattern(t, 'repeat');
  } else x.fillStyle = fc;
  x.fill(s.p); baked.set(key, c); return c;
}
// A word lands a size too big and wobbles while it stays. col: fill colour. edge: outline colour. dots: screentone letters.
function sfx(name, x, y, { size = 64, rot = -0.14, life = 0.95, col, edge, dots } = {}) {
  if (!word(name)) return; const s = new Spring(0.2, 520, 17); s.to = 1; let lastT = 0;
  const c = bake(name, col || P.sfx[0], edge || P.sfx[1], !!dots), k0 = size / WORDS[name][0];
  add(life, (k, t) => {
    const sc = s.step(t - lastT) * (1 - inn(clamp((k - 0.86) / 0.14))) * k0; lastT = t;
    g.translate(x + Math.sin(t * 31) * 0.8, y + Math.cos(t * 27) * 0.8); g.rotate(rot + Math.sin(t * 6) * 0.03);
    g.drawImage(c, -c.width / 2 * sc, -c.height / 2 * sc, c.width * sc, c.height * sc);
  });
}
// two lettering styles: hollow (white with an ink edge) and dotted (screentone letters)
const hollow = () => ({ col: P.sfx[0] || P.fill, edge: P.sfx[1] || P.line }), dotted = () => ({ dots: true, col: P.sfx[0] || P.fill, edge: P.sfx[1] || P.line });

// ───────── for components ─────────
const at = (el, fx = 0.5, fy = 0.5) => { const b = el.getBoundingClientRect(); return { x: b.left + scrollX + b.width * fx, y: b.top + scrollY + b.height * fy, w: b.width, h: b.height }; };
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
// a press: squash flat while held, overshoot on release. Call step(dt) every frame.
function squashy(el, { low = 0.82, k = 520, d = 15, wide = 0.55 } = {}) {
  const s = new Spring(1, k, d), pop = new Spring(1, 300, 12), tilt = new Spring(0, 260, 10);
  el.addEventListener('pointerdown', () => { if (!el.disabled) s.to = low; });
  for (const e of ['pointerup', 'pointerleave', 'pointercancel', 'blur']) el.addEventListener(e, () => { s.to = 1; });
  return { s, pop, tilt, step(dt) { const y = s.step(dt), p = pop.step(dt), r = tilt.step(dt), still = Math.abs(y - 1) < 0.001 && Math.abs(s.v) < 0.01 && Math.abs(p - 1) < 0.001 && Math.abs(r) < 0.02;
    el.style.transform = ''; /* Kura: tanpa squash/pop, cuma redup pas ditekan (lihat styles.css) */ } };
}
const BASE_CSS = `:host{display:inline-block;position:relative;isolation:isolate;vertical-align:middle;color:var(--sk-ink);font:500 15px/1.4 -apple-system,BlinkMacSystemFont,"Inter","Segoe UI",system-ui,sans-serif;-webkit-tap-highlight-color:transparent}
:host([hidden]){display:none}*{box-sizing:border-box}button,input{font:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
:focus-visible{outline:2.5px solid var(--sk-acc);outline-offset:3px}.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
canvas.back{position:absolute;left:-160px;top:-160px;width:calc(100% + 320px);height:calc(100% + 320px);pointer-events:none;z-index:-1}`;
// The base for every component: a shadow root built on first connect, one frame callback on the shared clock while it is on the page.
class Base extends HTMLElement {
  constructor() { super(); this.root = this.attachShadow({ mode: 'open', delegatesFocus: !!this.constructor.delegates }); if (this.constructor.formAssociated) this.internals = this.attachInternals(); }
  connectedCallback() {
    // a component built from its <option>s waits until the parser has read them
    if (!this.ready && this.constructor.fromChildren && document.readyState === 'loading') { if (!this.waiting) { this.waiting = true; document.addEventListener('DOMContentLoaded', () => { this.waiting = false; if (this.isConnected) this.connectedCallback(); }, { once: true }); } return; }
    if (!this.ready) { this.ready = true; this.root.innerHTML = `<style>${BASE_CSS}${this.constructor.css || ''}</style>${this.render()}`; this.setup(); }
    this.tickFn ||= (dt) => this.frame(dt); frames.add(this.tickFn); start();
  }
  disconnectedCallback() { frames.delete(this.tickFn); }
  $(s) { return this.root.querySelector(s); }
  $$(s) { return [...this.root.querySelectorAll(s)]; }
  render() { return ''; } setup() {} frame() {}
  backLayer() { const c = document.createElement('canvas'); c.className = 'back'; c.setAttribute('aria-hidden', 'true'); this.root.prepend(c); return backLayer(c); }
  emit(type, detail) { this.dispatchEvent(new CustomEvent(type, { bubbles: true, composed: true, detail })); }
}
const define = (tag, cls) => { if (!customElements.get(tag)) customElements.define(tag, cls); };

const api = window.SakugaFX = {
  version: 1, paused: false,
  get P() { return P; }, get calm() { return calm || !!window.__kuraCalm; }, get now() { return now; },
  TAU, clamp, lerp, rnd, Spring,
  advance, later, persist, blob, shape, get g() { return g; },
  puff, burst, shards, ring, splash, slash, lines, ticks, donut, wob, kira, sfx, hollow, dotted,
  at, esc, squashy, Base, define,
};
})();
      (() => {
/* Aura Clash UI (MIT License, Copyright (c) Justin Finkelman (finktheartist). https://github.com/finktheartist/aura-clash-ui) */
var $=(D,e)=>D+Math.random()*(e-D),E=(D,e,y)=>Math.max(e,Math.min(y,D));function G(D,e,y,g,i,w=0){D.save(),D.translate(e,y),D.rotate(w),D.beginPath(),D.moveTo(0,-g),D.quadraticCurveTo(0,0,i,0),D.quadraticCurveTo(0,0,0,g),D.quadraticCurveTo(0,0,-i,0),D.quadraticCurveTo(0,0,0,-g),D.closePath(),D.restore()}function q(D,e,y,g,i=.24,w=5){let P=Math.hypot(y-D,g-e)||1,k=[],v=0;function r(x,t,M,n,h,d,l,o){if(d<=0){l.push([M,n]);return}let a=M-x,m=n-t,s=Math.hypot(a,m)||1,f=-m/s,S=a/s,u=(Math.random()-.5)*h,c=.42+Math.random()*.16,p=x+a*c+f*u,b=t+m*c+S*u;if(r(x,t,p,b,h*.54,d-1,l,o),o<2&&d>=2&&v<w&&Math.random()<(o===0?.34:.22)){v++;let L=Math.atan2(n-t,M-x)+(Math.random()<.5?-1:1)*$(.32,.88),I=s*$(.55,1.05)*(o===0?.85:.65),A=p+Math.cos(L)*I,W=b+Math.sin(L)*I,O=[[p,b]];r(p,b,A,W,h*.58,Math.max(2,d-1),O,o+1),k.push({pts:O,level:o+1})}r(p,b,M,n,h*.54,d-1,l,o)}let T=[[D,e]];return r(D,e,y,g,P*i*1.15,5,T,0),[{pts:T,level:0},...k]}var K=new Set,J=!1;function j(D){for(let e of K)e.frame(D);requestAnimationFrame(j)}var F=class{constructor(e,{z:y=6,bleed:g=0}={}){this.host=e,this.bleed=g,this.cv=document.createElement("canvas"),Object.assign(this.cv.style,{position:"absolute",left:-g+"px",top:-g+"px",pointerEvents:"none",zIndex:String(y)}),e.appendChild(this.cv),this.ctx=this.cv.getContext("2d"),this.items=[],this.persistent=[],this.stepped=!1,this.dark=!1,this.dirty=!1,this.visible=!0,typeof IntersectionObserver<"u"&&new IntersectionObserver(i=>{this.visible=i[0]?.isIntersecting??!0},{rootMargin:"120px"}).observe(this.cv),K.add(this),J||(J=!0,requestAnimationFrame(j))}size(){let e=this.host.clientWidth+this.bleed*2,y=this.host.clientHeight+this.bleed*2,g=Math.min(2,window.devicePixelRatio||1),i=Math.max(2,Math.round(e*g)),w=Math.max(2,Math.round(y*g));(this.cv.width!==i||this.cv.height!==w)&&(this.cv.width=i,this.cv.height=w,this.cv.style.width=e+"px",this.cv.style.height=y+"px"),this.ctx.setTransform(g,0,0,g,this.bleed*g,this.bleed*g)}add(e){return e.t0=performance.now()+(e.delay||0),this.items.push(e),e}addPersistent(e){return this.persistent.push(e),()=>{let y=this.persistent.indexOf(e);y>=0&&this.persistent.splice(y,1)}}clear(){this.items.length=0,this.dirty=!0}frame(e){if(!(this.items.length>0||this.persistent.length>0)){this.dirty&&(this.size(),this.ctx.clearRect(-this.bleed,-this.bleed,this.host.clientWidth+this.bleed*2,this.host.clientHeight+this.bleed*2),this.dirty=!1);return}if(!this.visible&&this.items.length===0)return;this.size(),this.dirty=!0;let g=this.ctx;g.clearRect(-this.bleed,-this.bleed,this.host.clientWidth+this.bleed*2,this.host.clientHeight+this.bleed*2);let i=this.stepped? Math.floor(e/83.33)*83.33:e;for(let w of this.persistent)w(g,i,this.dark);this.items=this.items.filter(w=>{let P=(i-w.t0)/w.dur;return P>=1?(w.onDone&&!w._done&&(w._done=!0,w.onDone()),!1):(P>=0&&(g.save(),w.draw(g,E(P,0,1),i,this.dark),g.restore()),!0)})}bolt(e,y,g,i,{dur:w=270,width:P=2.6,jag:k=.22,coreColor:v="#ffffff",midColor:r="#66e4ff",outerColor:T="#2542e8",outerColorDark:x="#3a86ff",anchorFlare:t=!0,taper:M="both",delay:n=0}={}){let h=q(e,y,g,i,k,5),d=0,l=o=>o<.14?1:o<.25?.28:o<.4?.96:o<.56?.42:o<.66?.78:Math.max(0,(1-(o-.66)/.34)*.72);return this.add({dur:w,delay:n,draw(o,a,m,s){m-d>72&&a>.22&&a<.72&&Math.random()<.65&&(h=q(e,y,g,i,k*1.08,4),d=m);let f=l(a);if(f<=.01)return;o.lineCap="round",o.lineJoin="round";let S=(u,c,p,b="source-over")=>{o.save(),o.globalCompositeOperation=b,o.strokeStyle=u;for(let{pts:C,level:L}of h){let I=C.length-1,A=L===0?1:L===1?.52:.3;for(let W=0;W<I;W++){let O=(W+.5)/I,z=1;L>0||M==="tip"?z=Math.max(.18,1-O*.85):M==="both"&&(z=.58+.52*Math.sin(O*Math.PI));let _=Math.max(.45,P*A*z*c);o.globalAlpha=E(f*p*(L===0?1:.82),0,1),o.lineWidth=_,o.beginPath(),o.moveTo(C[W][0],C[W][1]),o.lineTo(C[W+1][0],C[W+1][1]),o.stroke()}}o.restore()};if(s?(S(x,4.6,.17,"lighter"),S(r,2,.56,"lighter"),S(v,.72,1,"lighter")):(S(T,3.6,.11,"source-over"),S(T,1.65,.72,"source-over"),S(r,1.05,.94,"source-over"),S(v,.48,1,"source-over")),t&&a<.65){let u=(1-a/.65)*f,c=[[e,y],[g,i]];for(let[p,b]of c)o.save(),o.globalCompositeOperation=s?"lighter":"source-over",o.globalAlpha=u*.65,o.fillStyle=s?r:T,G(o,p,b,9*u+3,2.2*u+.8,.2),o.fill(),o.globalAlpha=u,o.fillStyle="#ffffff",G(o,p,b,5.5*u+2,1.3*u+.5,.2),o.fill(),o.restore()}}})}slash(e,y,g,i,{dur:w=280,bend:P=-28,width:k=16,color:v="#e8194a",midColor:r="#ffbe2e",coreColor:T="#ffffff",inkColor:x="#2a0918",delay:t=0}={}){let M=(e+g)/2,n=(y+i)/2,h=g-e,d=i-y,l=Math.hypot(h,d)||1,o=-d/l,a=h/l,m=M+o*P,s=n+a*P,f=c=>{let p=1-c;return[p*p*e+2*p*c*m+c*c*g,p*p*y+2*p*c*s+c*c*i]},S=c=>{let p=2*(1-c)*(m-e)+2*c*(g-m),b=2*(1-c)*(s-y)+2*c*(i-s),C=Math.hypot(p,b)||1;return[-b/C,p/C]},u=(c,p,b,C,L)=>{let A=[],W=[];for(let O=0;O<=18;O++){let z=O/18,_=p+(b-p)*z,[N,Y]=f(_),[B,H]=S(_),V=Math.pow(Math.sin(z*Math.PI),.72)*(.65+.55*z),R=C*V*.5;A.push([N+B*R,Y+H*R]),W.push([N-B*R,Y-H*R])}c.beginPath(),c.moveTo(A[0][0],A[0][1]);for(let O=1;O<A.length;O++)c.lineTo(A[O][0],A[O][1]);for(let O=W.length-1;O>=0;O--)c.lineTo(W[O][0],W[O][1]);c.closePath(),c.fillStyle=L,c.fill()};return this.add({dur:w,delay:t,draw(c,p,b,C){let L=E(Math.pow(p*1.45,.55),0,1),I=E((p-.16)/.84,0,1),A=p<.6?1:1-(p-.6)/.4;if(L-I<.02)return;let W=k*(1-p*.45);c.save(),C?(c.globalCompositeOperation="lighter",c.globalAlpha=A*.35,u(c,I,L,W*2.1,v)):(c.globalAlpha=A*.25,u(c,I,L,W*1.75,v),c.globalAlpha=A*.75,u(c,I,L,W*1.15,x)),c.globalAlpha=A*.96,u(c,I,L,W,v),c.globalAlpha=A,u(c,I,L,W*.62,r),u(c,I,L,W*.32,T),c.restore()}})}hexShatter(e,y,g=34,{dur:i=580,delay:w=0}={}){let P=[];for(let r=0;r<14;r++){let T=r/14*Math.PI*2+$(-.1,.1),x=T+$(.28,.56),t=$(.15,.48)*g,M=$(.75,1.12)*g,n=(T+x)/2,h=(t+M)*.5,d=Math.cos(n)*h,l=Math.sin(n)*h,o=[[Math.cos(T)*t-d,Math.sin(T)*t-l],[Math.cos(T)*M-d,Math.sin(T)*M-l],[Math.cos(x)*M-d,Math.sin(x)*M-l],[Math.cos(x)*t-d,Math.sin(x)*t-l]];P.push({px0:d,py0:l,poly:o,vx:Math.cos(n)*$(110,235),vy:Math.sin(n)*$(110,235)-$(20,65),rotSpd:$(-11,11),flipSpd:$(5,13),tint:r%3===0?"#a8f8ff":r%3===1?"#3ee0ff":"#c4a8ff"})}let v=[...Array(7)].map((r,T)=>{let x=T/7*Math.PI*2+$(-.2,.2),t=[[0,0]],M=0;for(let n=1;n<=3;n++){M=n/3*g;let h=x+$(-.22,.22);t.push([Math.cos(h)*M,Math.sin(h)*M])}return t});return this.add({dur:i,delay:w,draw(r,T,x,t){if(T<.24){let l=T/.24;r.save(),r.translate(e,y),r.beginPath();for(let o=0;o<6;o++){let a=o/6*Math.PI*2-Math.PI/6,m=Math.cos(a)*g*(.94+.1*l),s=Math.sin(a)*g*(.94+.1*l);o===0?r.moveTo(m,s):r.lineTo(m,s)}r.closePath(),r.fillStyle=t?"rgba(56, 224, 255, 0.24)":"rgba(32, 190, 240, 0.22)",r.fill(),r.strokeStyle=t?"#7ef4ff":"#1680c8",r.lineWidth=2.6,r.stroke(),r.strokeStyle="#ffffff",r.lineWidth=2.2;for(let o of v){r.beginPath(),r.moveTo(o[0][0],o[0][1]);for(let a=1;a<o.length;a++)r.lineTo(o[a][0]*(.4+.65*l),o[a][1]*(.4+.65*l));r.stroke()}r.restore();return}let M=(T-.24)/.76,n=M*(i*.76)/1e3,h=M<.55?1:1-(M-.55)/.45,d=(1-Math.exp(-n*3.8))/3.8;for(let l of P){let o=e+l.px0+l.vx*d,a=y+l.py0+l.vy*d+220*n*n,m=l.rotSpd*n,s=.28+.72*Math.abs(Math.cos(l.flipSpd*n));r.save(),r.translate(o,a),r.rotate(m),r.scale(1,s),r.globalAlpha=h*.92,r.beginPath(),r.moveTo(l.poly[0][0],l.poly[0][1]);for(let f=1;f<l.poly.length;f++)r.lineTo(l.poly[f][0],l.poly[f][1]);r.closePath(),r.fillStyle=l.tint,r.fill(),r.strokeStyle=t?"#ffffff":"#1b3b72",r.lineWidth=1.4,r.stroke(),r.restore()}}})}impactFrame(e,y,{rMax:g=136,spikes:i=28,dur:w=480,colors:P=["#24f0ff","#a84dff","#ffca2c","#ffffff"],inkColor:ik="#0b0a14",delay:k=0}={}){let v=[...Array(i)].map((t,M)=>({a:M/i*Math.PI*2+$(-.08,.08),len:$(.56,1.06),w:$(.028,.074),col:P[M%P.length]})),r=[...Array(56)].map((t,M)=>({a:M/56*Math.PI*2+$(-.025,.025),inR:$(.32,.62),w:$(.01,.036)})),T=[...Array(4)].map((t,M)=>{let n=M*(Math.PI*.5)+$(-.35,.35),h=[];for(let d=0;d<=6;d++){let l=d/6,o=n+(d>0&&d<6?$(-.22,.22):0);h.push({a:o,r:l*.96})}return h}),x=[...Array(14)].map(()=>({a:$(0,Math.PI*2),dist0:$(.28,.62),dist1:$(.88,1.28),sz:$(2.2,5.2),col:P[Math.floor($(0,P.length))]}));return this.add({dur:w,delay:k,draw(t,M,n,h){let d=P[0]||"#24f0ff",l=P[1]||"#a84dff",o=P[2]||"#ffca2c";if(M<.24){let u=M<.12,c=.84+.2*(M/.24),p=g*c;t.save(),t.translate(e,y),t.beginPath(),t.arc(0,0,p,0,Math.PI*2),t.clip(),t.fillStyle=u?"#ffffff":ik,t.fillRect(-p,-p,p*2,p*2),t.fillStyle=u?ik:"#ffffff";for(let b of r){let C=p*b.inR;t.beginPath(),t.moveTo(Math.cos(b.a-b.w)*(p*1.05),Math.sin(b.a-b.w)*(p*1.05)),t.lineTo(Math.cos(b.a)*C,Math.sin(b.a)*C),t.lineTo(Math.cos(b.a+b.w)*(p*1.05),Math.sin(b.a+b.w)*(p*1.05)),t.closePath(),t.fill()}t.beginPath();for(let b=0;b<i;b++){let C=v[b],L=p*C.len*.88,I=p*(b%2===0?.24:.34),A=C.a+Math.PI/i,W=Math.cos(C.a)*L,O=Math.sin(C.a)*L,z=Math.cos(A)*I,_=Math.sin(A)*I;b===0?t.moveTo(W,O):t.lineTo(W,O),t.lineTo(z,_)}t.closePath(),t.fillStyle=u?ik:"#ffffff",t.fill(),t.beginPath(),t.arc(0,0,p*(u?.28:.22),0,Math.PI*2),t.fillStyle=u?"#ffffff":ik,t.fill(),t.save(),t.strokeStyle=d,t.lineWidth=6.5,t.shadowColor=d,t.shadowBlur=22,t.beginPath(),t.arc(0,0,p*.62,0,Math.PI*2),t.stroke(),t.strokeStyle="#ffffff",t.lineWidth=2,t.stroke(),t.restore(),t.save(),t.strokeStyle="#ffffff",t.shadowColor=d,t.shadowBlur=12,t.lineWidth=2.6,t.lineJoin="miter";for(let b of T){t.beginPath();for(let C=0;C<b.length;C++){let L=Math.cos(b[C].a)*p*b[C].r,I=Math.sin(b[C].a)*p*b[C].r;C===0?t.moveTo(L,I):t.lineTo(L,I)}t.stroke()}t.restore(),t.restore();return}let a=(M-.24)/.76,m=1-Math.pow(1-a,3),s=Math.pow(1-a,1.25),f=g*(.44+.72*m);if(t.save(),t.translate(e,y),s>.08){t.save(),t.beginPath(),t.arc(0,0,f,0,Math.PI*2),t.clip();let u=t.createRadialGradient(0,0,f*.52,0,0,f);u.addColorStop(0,"rgba(255,255,255,0)"),u.addColorStop(.76,h?"rgba(255,255,255,0.03)":"rgba(20,16,38,0.02)"),u.addColorStop(.94,d),u.addColorStop(1,"rgba(255,255,255,0)"),t.globalAlpha=s*(h?.24:.14),t.fillStyle=u,t.fillRect(-f,-f,f*2,f*2),t.strokeStyle=d,t.lineWidth=1,t.globalAlpha=s*(1-a*.5);let c=Math.max(18,f*.26);for(let b=-f;b<=f;b+=c){let C=b/f*f*.22*(1-a*.4);t.beginPath(),t.moveTo(-f,b),t.quadraticCurveTo(0,b+C,f,b),t.stroke(),t.beginPath(),t.moveTo(b,-f),t.quadraticCurveTo(b+C,0,b,f),t.stroke()}t.save(),t.rotate(-.62);let p=t.createLinearGradient(-f,0,f,0);p.addColorStop(0,"rgba(255,255,255,0)"),p.addColorStop(.5,h?"rgba(255,255,255,0.22)":"rgba(255,255,255,0.16)"),p.addColorStop(1,"rgba(255,255,255,0)"),t.globalAlpha=s*.65,t.fillStyle=p,t.beginPath(),t.ellipse(f*.15*a,-f*.08,f*.85,11*(1-a*.4),0,0,Math.PI*2),t.fill(),t.restore(),t.restore()}h&&(t.globalCompositeOperation="lighter");let S=Math.max(1.2,7.5-5.5*a);if(t.globalAlpha=s*(h?.72:.48),t.strokeStyle=l,t.lineWidth=S*.85,t.beginPath(),t.arc(2.4*(1-a*.5),1.6*(1-a*.5),Math.max(2,f-2.2),0,Math.PI*2),t.stroke(),t.globalAlpha=s*(h?.92:.72),t.strokeStyle=d,t.lineWidth=S,h&&(t.shadowColor=d,t.shadowBlur=14),t.beginPath(),t.arc(0,0,f,0,Math.PI*2),t.stroke(),t.shadowBlur=0,t.globalAlpha=s*.88,t.strokeStyle="#ffffff",t.lineWidth=Math.max(1,S*.36),t.beginPath(),t.arc(0,0,f-.5,-Math.PI*.82,-Math.PI*.24),t.stroke(),t.beginPath(),t.arc(0,0,f-.5,Math.PI*.16,Math.PI*.64),t.stroke(),a<.55){let u=a/.55;for(let c=0;c<v.length;c+=2){let p=v[c],b=g*(.22+.48*u),C=g*p.len*(.68+.38*u),L=p.w*(1-u*.75);t.globalAlpha=(1-u)*.68,t.beginPath(),t.moveTo(Math.cos(p.a-L)*b,Math.sin(p.a-L)*b),t.lineTo(Math.cos(p.a)*C,Math.sin(p.a)*C),t.lineTo(Math.cos(p.a+L)*b,Math.sin(p.a+L)*b),t.closePath(),t.fillStyle=p.col,t.fill()}}for(let u of x){let c=g*(u.dist0+(u.dist1-u.dist0)*m),p=Math.cos(u.a)*c,b=Math.sin(u.a)*c-a*14;t.save(),t.translate(p,b),t.rotate(u.a),t.globalAlpha=s*.92,t.fillStyle=u.col,t.beginPath(),t.ellipse(0,0,u.sz*1.45,u.sz*.58,0,0,Math.PI*2),t.fill(),t.fillStyle="#ffffff",t.beginPath(),t.ellipse(0,0,u.sz*.65,u.sz*.25,0,0,Math.PI*2),t.fill(),t.restore()}t.restore()}})}compressRings(e,y,{hw:g=74,hh:i=26,dur:w=360,pri:P="#24f0ff",sec:k="#a84dff",delay:v=0}={}){return this.add({dur:w,delay:v,draw(r,T,x,t){let M=1-Math.pow(T,1.5),n=Math.sin(T*Math.PI)*(t?.82:.62);if(!(n<=.01)){r.save(),r.translate(e,y),t&&(r.globalCompositeOperation="lighter");for(let h=0;h<3;h++){let d=(12+h*16)*(.28+.72*M),l=g+d,o=i+d*.85;r.globalAlpha=n*(1-h*.25),r.strokeStyle=h%2===0?P:k,r.lineWidth=Math.max(1.1,2.4-h*.5),r.beginPath(),r.ellipse(0,0,l,o,0,Math.PI*.64,Math.PI*1.36),r.stroke(),r.beginPath(),r.ellipse(0,0,l,o,0,-Math.PI*.36,Math.PI*.36),r.stroke()}r.restore()}}})}ring(e,y,{r0:g=12,r1:i=96,dur:w=380,color:P="#ffbe2e",outerColor:k="#e8194a",width:v=8,aspect:r=1,tilt:T=0,delay:x=0}={}){return this.add({dur:w,delay:x,draw(t,M,n,h){let d=1-Math.pow(1-M,3),l=g+(i-g)*d,o=Math.max(.8,v*(1-M*.88)),a=1-M*M;t.save(),t.translate(e,y),t.rotate(T),t.scale(1,r),h&&(t.globalCompositeOperation="lighter"),t.beginPath(),t.arc(0,0,l,0,Math.PI*2);let m=h?1:.68;t.strokeStyle=k,t.globalAlpha=a*(h?.34:.2),t.lineWidth=o*2.4*m,t.stroke(),t.strokeStyle=P,t.globalAlpha=a*(h?.94:.85),t.lineWidth=o*1.05*m,t.stroke(),t.strokeStyle="#ffffff",t.globalAlpha=a,t.lineWidth=Math.max(.8,o*.36*m),t.stroke(),t.restore()}})}sparks(e,y,{n:g=16,speed:i=240,dur:w=520,colors:P=["#ffbe2e","#ff2855","#34d8ff","#ffffff"],cubeBg:cb=null,dir:k=0,spread:v=Math.PI*2,size:r=4.5,gravity:T=190,debris:x=!1,delay:t=0}={}){let M=[...Array(g)].map((n,h)=>{let d=k+$(-v/2,v/2),l=i*$(.38,1.15);return{vx:Math.cos(d)*l,vy:Math.sin(d)*l,col:P[h%P.length],sz:r*$(.65,1.35),rot:$(0,Math.PI*2),rotV:$(-10,10),isCube:x&&h%3===0}});return this.add({dur:w,delay:t,draw(n,h,d,l){let o=h*w/1e3,a=3.4,m=(1-Math.exp(-o*a))/a,s=Math.exp(-o*a),f=h<.55?1:1-(h-.55)/.45;n.save();for(let S of M){let u=e+S.vx*m,c=y+S.vy*m+.5*T*o*o;if(S.isCube){let A=S.sz*1.45*(1-h*.55);n.save(),n.translate(u,c),n.rotate(S.rot+S.rotV*o),n.globalAlpha=f,n.fillStyle=cb||(l?"#2a3048":"#262033"),n.fillRect(-A*.5,-A*.5,A,A*.72),n.fillStyle=S.col,n.fillRect(-A*.5,-A*.5,A,A*.26),n.restore();continue}let p=S.vx*s,b=S.vy*s+T*o,C=.042,L=u-p*C,I=c-b*C;n.save(),l&&(n.globalCompositeOperation="lighter"),n.lineCap="round",n.strokeStyle=S.col,n.globalAlpha=f*(l?.5:.4),n.lineWidth=S.sz*1.65*(1-h*.5),n.beginPath(),n.moveTo(L,I),n.lineTo(u,c),n.stroke(),n.globalAlpha=f*.95,n.lineWidth=S.sz*.85*(1-h*.5),n.stroke(),n.strokeStyle="#ffffff",n.globalAlpha=f,n.lineWidth=Math.max(.8,S.sz*.38*(1-h*.5)),n.beginPath(),n.moveTo((L+u)*.5,(I+c)*.5),n.lineTo(u,c),n.stroke(),n.restore()}n.restore()}})}smoke(e,y,{n:g=8,dur:i=760,r:w=14,spread:P=24,rise:k=44,tint:v="cool",rgb0:c0=null,rgb1:c1=null,delay:r=0}={}){let T=[...Array(g)].map((x,t)=>{let M=t/g*Math.PI*2+$(-.35,.35);return{ox:Math.cos(M)*$(.25,1)*P,oy:Math.sin(M)*$(.2,.8)*P*.6,vx:Math.cos(M)*$(18,52),vy:-$(k*.55,k*1.25),r:w*$(.75,1.38),phase:$(0,6.28)}});return this.add({dur:i,delay:r,draw(x,t,M,n){let h=t*i/1e3,d=t<.28?.45+t/.28*.72:1.17+(t-.28)*.32,l=t<.32?t/.32:Math.pow(1-(t-.32)/.68,1.35);for(let o of T){let a=e+o.ox+o.vx*h*.75+Math.sin(h*4+o.phase)*3,m=y+o.oy+o.vy*h,s=o.r*d,f=x.createRadialGradient(a-s*.25,m-s*.28,s*.08,a,m,s);if(c0&&c1){f.addColorStop(0,`rgba(${c0[0]},${c0[1]},${c0[2]},${(n?.56:.70)*l})`),f.addColorStop(.62,`rgba(${c1[0]},${c1[1]},${c1[2]},${(n?.28:.42)*l})`),f.addColorStop(1,`rgba(${c1[0]},${c1[1]},${c1[2]},0)`)}else if(n){let S=v==="spectral"?`rgba(180, 245, 225, ${.55*l})`:`rgba(210, 206, 232, ${.52*l})`,u=v==="spectral"?`rgba(92, 74, 155, ${.28*l})`:`rgba(108, 102, 134, ${.26*l})`;f.addColorStop(0,S),f.addColorStop(.62,u),f.addColorStop(1,"rgba(80, 76, 110, 0)")}else{let S=v==="spectral"?`rgba(145, 210, 194, ${.65*l})`:`rgba(220, 214, 228, ${.72*l})`,u=v==="spectral"?`rgba(96, 84, 136, ${.42*l})`:`rgba(132, 124, 148, ${.42*l})`;f.addColorStop(0,S),f.addColorStop(.65,u),f.addColorStop(1,"rgba(120, 112, 138, 0)")}x.fillStyle=f,x.beginPath(),x.arc(a,m,s,0,Math.PI*2),x.fill()}}})}homingBolt(e,y,g,i,{dur:w=300,bend:P=55,color:k="#ff2454",midColor:v="#ffbe2e",onHit:r=null,delay:T=0}={}){let x=g-e,t=i-y,M=Math.hypot(x,t)||1,n=-t/M,h=x/M,d=e+x*.28+n*P,l=y+t*.28+h*P,o=e+x*.72+n*(P*.55),a=y+t*.72+h*(P*.55),m=s=>{let f=1-s;return[f*f*f*e+3*f*f*s*d+3*f*s*s*o+s*s*s*g,f*f*f*y+3*f*f*s*l+3*f*s*s*a+s*s*s*i]};return this.add({dur:w,delay:T,onDone:r,draw(s,f,S,u){let c=E(Math.pow(f,.78),0,1),p=E(c-.44,0,1),b=16;s.save(),u&&(s.globalCompositeOperation="lighter"),s.lineCap="round";for(let I=0;I<b;I++){let A=p+(c-p)*I/b,W=p+(c-p)*(I+1)/b,O=m(A),z=m(W),_=(I+1)/b;s.strokeStyle=k,s.globalAlpha=_*(u?.55:.42),s.lineWidth=_*12,s.beginPath(),s.moveTo(O[0],O[1]),s.lineTo(z[0],z[1]),s.stroke(),s.strokeStyle=v,s.globalAlpha=_*.95,s.lineWidth=_*5.5,s.stroke(),s.strokeStyle="#ffffff",s.globalAlpha=_,s.lineWidth=Math.max(1,_*2.4),s.stroke()}let[C,L]=m(c);s.fillStyle="#ffffff",s.globalAlpha=1,G(s,C,L,11,3.4,c*4),s.fill(),s.restore()}})}speedLines(e,y,g,i,{n:w=9,spreadY:P=22,dur:k=240,color:v="#24d8ff",delay:r=0}={}){let T=[...Array(w)].map(()=>({oy:$(-P,P),s0:$(0,.25),s1:$(.75,1.08),w:$(1.2,2.8)}));return this.add({dur:k,delay:r,draw(x,t,M,n){let h=1-t;x.save(),n&&(x.globalCompositeOperation="lighter");for(let d of T){let l=d.s0+(d.s1-d.s0)*E(t*.9,0,1),o=E(d.s1+t*.15,0,1.15),a=e+(g-e)*l,m=y+(i-y)*l+d.oy,s=e+(g-e)*o,f=y+(i-y)*o+d.oy,S=x.createLinearGradient(a,m,s,f);S.addColorStop(0,"rgba(255, 255, 255, 0)"),S.addColorStop(.6,v),S.addColorStop(1,"#ffffff"),x.strokeStyle=S,x.globalAlpha=h*(n?.95:.85),x.lineWidth=d.w*(1-t*.4),x.beginPath(),x.moveTo(a,m),x.lineTo(s,f),x.stroke()}x.restore()}})}glint(e,y,{r:g=24,dur:i=240,color:w="#ffbe2e",rot:P=.25,delay:k=0}={}){return this.add({dur:i,delay:k,draw(v,r,T,x){let t=r<.35?r/.35:1-(r-.35)/.65;v.save(),x&&(v.globalCompositeOperation="lighter"),v.globalAlpha=t*.85,v.fillStyle=w,G(v,e,y,g*t*1.25,g*.22*t,P+r*.35),v.fill(),v.globalAlpha=t,v.fillStyle="#ffffff",G(v,e,y,g*t*.85,g*.12*t,P+r*.35),v.fill(),v.restore()}})}drawPentagram(e,y,g,i,w,P,k){if(w<=.01)return;let v=E(w,0,1);e.save(),e.translate(y,g),k&&(e.globalCompositeOperation="lighter");let r=k?"#7c3aed":"#4a26d4",T=k?"#c084fc":"#8b3dff",x="#eefaff",t=(d,l)=>{e.lineCap="round",e.lineJoin="round",e.strokeStyle=r,e.globalAlpha=(k?.32:.24)*Math.min(1,v*2.2),e.lineWidth=l*4.2,e.beginPath(),d(),e.stroke(),e.strokeStyle=T,e.globalAlpha=.88*Math.min(1,v*2),e.lineWidth=l*1.7,e.beginPath(),d(),e.stroke(),e.strokeStyle=x,e.globalAlpha=.96*Math.min(1,v*2),e.lineWidth=Math.max(1,l*.68),e.beginPath(),d(),e.stroke()},M=Math.PI*2*E(v*1.25,0,1),n=P*(.45+v*.9);if(t(()=>{e.arc(0,0,i,-Math.PI/2+n*.35,-Math.PI/2+n*.35+M)},2.4),v>.12){let d=Math.PI*2*E((v-.12)*1.3,0,1);t(()=>{e.arc(0,0,i*.86,Math.PI/2-n*.5,Math.PI/2-n*.5+d)},1.5)}if(v>.22){let l=Math.floor(24*E((v-.22)/.68,0,1));e.save(),e.rotate(n*.25),t(()=>{for(let o=0;o<l;o++){let a=o/24*Math.PI*2,m=i*(o%4===0?.82:.87),s=i*(o%4===0?1.03:.98);e.moveTo(Math.cos(a)*m,Math.sin(a)*m),e.lineTo(Math.cos(a)*s,Math.sin(a)*s)}},1.2),e.restore()}let h=E((v-.15)/.8,0,1);if(h>0){let d=[0,2,4,1,3,0],l=[...Array(5)].map((m,s)=>{let f=-Math.PI/2+s*Math.PI*2/5+n*.15;return[Math.cos(f)*i*.84,Math.sin(f)*i*.84]}),o=5,a=h*o;t(()=>{for(let m=0;m<o;m++){let s=E(a-m,0,1);if(s<=0)break;let f=l[d[m]],S=l[d[m+1]];e.moveTo(f[0],f[1]),e.lineTo(f[0]+(S[0]-f[0])*s,f[1]+(S[1]-f[1])*s)}},2.6);for(let m=0;m<5;m++)if(a>=m+.25){let[s,f]=l[d[m]];e.save(),e.globalAlpha=.95,e.fillStyle="#ffffff",G(e,s,f,9+v*6,2.5+v*1.5,P*2),e.fill(),e.restore()}}e.restore()}drawCrater(e,y,g,i,w,P){if(w<=.01)return;e.save(),e.translate(y,g),e.globalAlpha=w;let k=e.createRadialGradient(0,0,i*.35,0,0,i*1.12);P?(k.addColorStop(0,"rgba(6, 5, 14, 0.8)"),k.addColorStop(.58,"rgba(34, 26, 62, 0.42)"),k.addColorStop(1,"rgba(18, 14, 34, 0)")):(k.addColorStop(0,"rgba(36, 28, 48, 0.32)"),k.addColorStop(.55,"rgba(72, 62, 86, 0.16)"),k.addColorStop(1,"rgba(72, 62, 86, 0)")),e.fillStyle=k,e.beginPath(),e.arc(0,0,i*1.12,0,Math.PI*2),e.fill();let v=[{a:.18,len:1.02,w:5,kinks:[.06,-.09,.07,-.04],fork:.42},{a:.92,len:.88,w:4.2,kinks:[-.08,.11,-.05,.03],fork:-.48},{a:1.62,len:1.08,w:5.4,kinks:[.09,-.07,.08,-.06],fork:.38},{a:2.38,len:.82,w:3.8,kinks:[-.07,-.05,.1,-.03],fork:0},{a:3.04,len:1.04,w:4.8,kinks:[.05,.09,-.1,.05],fork:-.4},{a:3.82,len:.9,w:4.2,kinks:[-.09,.06,-.08,.04],fork:.46},{a:4.62,len:1,w:5,kinks:[.08,-.1,.06,-.05],fork:-.44},{a:5.42,len:.86,w:3.6,kinks:[-.06,.08,-.04,.03],fork:0}],r=P?"#7e76a8":"#241c30",T=P?"rgba(180,170,230,0.35)":"rgba(255,250,242,0.55)";for(let t of v){let M=i*.46,n=i*t.len*.68,h=[[Math.cos(t.a)*M,Math.sin(t.a)*M]],d=t.a;for(let a=0;a<t.kinks.length;a++){d+=t.kinks[a];let m=M+n*(a+1)/t.kinks.length;h.push([Math.cos(d)*m,Math.sin(d)*m])}let l=[],o=[];for(let a=0;a<h.length;a++){let m=a/(h.length-1),s=t.w*Math.pow(1-m,1.35)*.5,f=h[a],S=h[Math.min(h.length-1,a+1)],u=h[Math.max(0,a-1)],c=S[0]-u[0],p=S[1]-u[1],b=Math.hypot(c,p)||1,C=-p/b,L=c/b;l.push([f[0]+C*s,f[1]+L*s]),o.push([f[0]-C*s,f[1]-L*s])}e.strokeStyle=T,e.lineWidth=1.1,e.beginPath(),e.moveTo(l[0][0]+.8,l[0][1]+.8);for(let a=1;a<l.length;a++)e.lineTo(l[a][0]+.8,l[a][1]+.8);e.stroke(),e.fillStyle=r,e.beginPath(),e.moveTo(l[0][0],l[0][1]);for(let a=1;a<l.length;a++)e.lineTo(l[a][0],l[a][1]);for(let a=o.length-1;a>=0;a--)e.lineTo(o[a][0],o[a][1]);if(e.closePath(),e.fill(),t.fork){let a=h[2],m=t.a+t.fork,s=i*.24,f=a[0]+Math.cos(m+.08)*s*.5,S=a[1]+Math.sin(m+.08)*s*.5,u=a[0]+Math.cos(m-.06)*s,c=a[1]+Math.sin(m-.06)*s,p=-Math.sin(m),b=Math.cos(m);e.beginPath(),e.moveTo(a[0]+p*1.4,a[1]+b*1.4),e.lineTo(f+p*.7,S+b*.7),e.lineTo(u,c),e.lineTo(f-p*.7,S-b*.7),e.lineTo(a[0]-p*1.4,a[1]-b*1.4),e.closePath(),e.fill()}}e.strokeStyle=P?"rgba(130, 118, 172, 0.45)":"rgba(32, 24, 44, 0.5)",e.lineWidth=2;for(let t=0;t<5;t++){let M=t*1.26+.15;e.beginPath(),e.arc(0,0,i*.68,M,M+.65),e.stroke()}let x=[[.78,-.32,11,7,.4],[-.76,.36,12,8,-.5],[.4,.8,10,7,1.1],[-.52,-.72,11,7,.8],[.68,.58,8,5,-.2],[-.82,-.2,8,5,.5],[.14,-.82,9,6,-.9],[-.22,.82,8,5,.3]];for(let[t,M,n,h,d]of x)e.save(),e.translate(t*i*.9,M*i*.9),e.rotate(d),e.fillStyle=P?"#383254":"#554c66",e.strokeStyle=P?"#110e1c":"#1b1526",e.lineWidth=1.5,e.beginPath(),e.moveTo(-n*.55,h*.32),e.lineTo(-n*.22,-h*.58),e.lineTo(n*.52,-h*.22),e.lineTo(n*.36,h*.52),e.closePath(),e.fill(),e.fillStyle=P?"#5b5282":"#857b98",e.beginPath(),e.moveTo(-n*.52,h*.1),e.lineTo(-n*.22,-h*.56),e.lineTo(n*.48,-h*.22),e.lineTo(0,-h*.05),e.closePath(),e.fill(),e.stroke(),e.restore();e.restore()}};var X={solar:{top:"#fffef2",mid:"#ffcf33",bot:"#ff2b55",stroke:"#171122",shadow:"#e5134d"},cyan:{top:"#ffffff",mid:"#78f2ff",bot:"#1e78ff",stroke:"#0c1830",shadow:"#1b85f0"},thunder:{top:"#ffffff",mid:"#ffdf5c",bot:"#18c8ff",stroke:"#0d162c",shadow:"#e89614"},spectral:{top:"#f4fffb",mid:"#3cf0b4",bot:"#7b4dff",stroke:"#151930",shadow:"#7b4dff"},arcane:{top:"#ffffff",mid:"#f08cff",bot:"#7822e8",stroke:"#160a2a",shadow:"#c434ff"},impact:{top:"#ffffff",mid:"#ffe478",bot:"#ff1f4a",stroke:"#110c1c",shadow:"#110c1c"},overdrive:{top:"#ffffff",mid:"#fff08a",bot:"#ff2442",stroke:"#120b1c",shadow:"#ff9618"}},Q=0;function U(D,{x:e="50%",y="14%",palette:g="solar",size:i=30,tilt:w=-11,zIndex:P=20}={}){let k=(g&&typeof g==="object")?g:(X[g]||X.solar),v="sfx-g-"+ ++Q,r=[...D],T=Math.max(130,r.length*i*1.12+56),x=i*2.2,t=document.createElement("div");t.className="sfx-pop",Object.assign(t.style,{position:"absolute",left:typeof e=="number"?e+"px":e,top:typeof y=="number"?y+"px":y,width:T+"px",height:x+"px",marginLeft:-T/2+"px",marginTop:-x/2+"px",pointerEvents:"none",zIndex:String(P),transformOrigin:"50% 60%"});let M=r.map((l,o)=>{let a="\u30A1\u30A3\u30A5\u30A7\u30A9\u30C3\u30E3\u30E5\u30E7\u30FB".includes(l),m=l==="!"||l==="\uFF01",s=(o%2===0?-2:2.2)+(a?3.2:0)-(m?2.5:0),f=a?i*.78:m?i*1.16:i*(1+(o===0?.14:0));return`<tspan dx="${(o===0?0:-i*.05).toFixed(1)}" dy="${s.toFixed(1)}" font-size="${f.toFixed(1)}">${l}</tspan>`}).join(""),n=T/2,h=x*.62,d=`font-family="'Noto Sans CJK JP Black', 'Noto Sans CJK JP', 'Noto Sans JP', 'Hiragino Kaku Gothic StdN', ui-sans-serif, system-ui, sans-serif" font-weight="900" font-style="italic" text-anchor="middle"`;return t.innerHTML=`<svg width="${T}" height="${x}" viewBox="0 0 ${T} ${x}" overflow="visible" aria-hidden="true">
    <defs>
      <linearGradient id="${v}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${k.top}"/>
        <stop offset="50%" stop-color="${k.mid}"/>
        <stop offset="100%" stop-color="${k.bot}"/>
      </linearGradient>
    </defs>
    <g transform="translate(${n}, ${h}) skewX(-12) rotate(${w})">
      <text x="5" y="6" ${d} fill="${k.shadow}" stroke="${k.stroke}" stroke-width="${(i*.26).toFixed(1)}" stroke-linejoin="round" paint-order="stroke fill" opacity="0.94">${M}</text>
      <text x="0" y="0" ${d} fill="url(#${v})" stroke="${k.stroke}" stroke-width="${(i*.22).toFixed(1)}" stroke-linejoin="round" paint-order="stroke fill">${M}</text>
    </g>
  </svg>`,t}function Z(D,e,y={}){let{dur:g=780,scale:i=1}=y,w=U(e,y);D.appendChild(w);let P=w.animate([{opacity:0,transform:`scale(${.35*i}, ${1.55*i}) translateY(10px)`},{opacity:1,transform:`scale(${1.18*i}, ${.88*i}) translateY(-4px)`,offset:.14},{opacity:1,transform:`scale(${.98*i}, ${1.03*i}) translate(-2px, -2px)`,offset:.28},{opacity:1,transform:`scale(${1.02*i}, ${.99*i}) translate(2px, -4px)`,offset:.48},{opacity:1,transform:`scale(${1*i}) translateY(-6px)`,offset:.72},{opacity:0,transform:`scale(${1.12*i}, ${.86*i}) translateY(-16px)`}],{duration:g,easing:"cubic-bezier(0.16, 1, 0.3, 1)",fill:"forwards"});return P.onfinish=()=>w.remove(),w}var tt={arcane:{id:"arcane",label:"Arcane",aura:"arcane",sfx:"arcane",pri:[.64,.22,1],sec:[.95,.34,1],deep:[.3,.06,.64],hot:[1,.94,1],ink:[.16,.05,.28],hex:{pri:"#a84dff",sec:"#f056ff",light:"#f0c4ff",deep:"#4c129e",darkInk:"#18082e",sparks:["#a84dff","#f056ff","#e4b6ff","#ffffff"],ring:"#f0c4ff",ringOut:"#9c2eff",boltMid:"#e8b6ff",boltOut:"#7e22ff",boltDark:"#d874ff",slash:"#a83dff",slashMid:"#f486ff",cubeRim:"#d874ff",crest0:"#f2c4ff",crest1:"#a83dff",crest2:"#5812b8"},crystal:{f0D:"#df8cff",f0L:"#cc66ff",f1D:"#9a36f0",f1L:"#8020d8",f2D:"#4c1288",f2L:"#3a0c6e",f3D:"#2d0a56",f3L:"#240748",f4D:"#6e20c4",f4L:"#5814a8",f5D:"#f8dcff",f5L:"#efc6ff",t0D:"#fff2ff",t0L:"#f7d8ff",t1D:"#b850ff",t1L:"#9c34f2",t2D:"#4c1494",t2L:"#400e7e",glow:"#d45cff",glint:"#e69cff",runeD:"rgba(238, 198, 255, 0.78)",runeL:"rgba(138, 52, 214, 0.62)",lineD:"rgba(212, 152, 255, 0.54)",lineL:"rgba(148, 62, 224, 0.46)",innerD:"rgba(196, 128, 255, 0.36)",innerL:"rgba(156, 76, 228, 0.34)",nodeD:"rgba(236, 196, 255, 0.70)",nodeL:"rgba(154, 62, 232, 0.60)"},zCleave:{g0:"#9c28ff",g1:"#f062ff",g2:"#6a12d8",glow:"#d454ff",ink:"#1a062c",whipD:"#f8d2ff",whipL:"#a838ff"}},thunder:{id:"thunder",label:"Thunder",aura:"volt",sfx:"cyan",pri:[.08,.9,.96],sec:[1,.76,.16],deep:[.05,.32,.56],hot:[1,.99,.88],ink:[.05,.18,.24],hex:{pri:"#24f0ff",sec:"#ffca2c",light:"#c2fcff",deep:"#0e4c86",darkInk:"#091826",sparks:["#24f0ff","#ffca2c","#98f8ff","#ffffff"],ring:"#b8fcff",ringOut:"#1698ff",boltMid:"#c4fbff",boltOut:"#1688ff",boltDark:"#38f2ff",slash:"#1698ff",slashMid:"#ffcf38",cubeRim:"#38f2ff",crest0:"#e2ffff",crest1:"#24dcff",crest2:"#0e58b8"},crystal:{f0D:"#9efcff",f0L:"#62e8ff",f1D:"#18a8f0",f1L:"#1084d8",f2D:"#0d4488",f2L:"#0a3670",f3D:"#07224d",f3L:"#051a3c",f4D:"#1c78c8",f4L:"#1462b0",f5D:"#fff6c4",f5L:"#ffe68c",t0D:"#ffffff",t0L:"#e6fcff",t1D:"#38dcff",t1L:"#18b4f0",t2D:"#0d4288",t2L:"#0a3674",glow:"#28f0ff",glint:"#9ef8ff",runeD:"rgba(196, 250, 255, 0.82)",runeL:"rgba(14, 124, 178, 0.68)",lineD:"rgba(92, 236, 255, 0.56)",lineL:"rgba(14, 148, 198, 0.48)",innerD:"rgba(255, 212, 92, 0.40)",innerL:"rgba(218, 148, 18, 0.38)",nodeD:"rgba(255, 224, 120, 0.78)",nodeL:"rgba(20, 148, 198, 0.65)"},zCleave:{g0:"#ff8c12",g1:"#ffd838",g2:"#ff5c10",glow:"#ffaa18",ink:"#1a0c04",whipD:"#fff6ba",whipL:"#ffae18"}},solar:{id:"solar",label:"Solar",aura:"solar",sfx:"solar",pri:[1,.22,.3],sec:[1,.72,.14],deep:[.48,.04,.14],hot:[1,.96,.84],ink:[.22,.04,.08],hex:{pri:"#ff3454",sec:"#ffbe2e",light:"#ffe0a8",deep:"#7a0c26",darkInk:"#240810",sparks:["#ff3454","#ffbe2e","#ff8c42","#ffffff"],ring:"#ffe0a8",ringOut:"#e8194a",boltMid:"#ffe294",boltOut:"#e8194a",boltDark:"#ff6438",slash:"#e8194a",slashMid:"#ffbe2e",cubeRim:"#ff7040",crest0:"#fff0b8",crest1:"#ff5a30",crest2:"#a80c30"},crystal:{f0D:"#ffcf70",f0L:"#ffb048",f1D:"#ff3856",f1L:"#e62044",f2D:"#8a0e2c",f2L:"#6e0a22",f3D:"#4a0618",f3L:"#3a0412",f4D:"#c81c40",f4L:"#a61432",f5D:"#fff0c2",f5L:"#ffe09a",t0D:"#fff6dc",t0L:"#ffedd0",t1D:"#ff5a3c",t1L:"#e83828",t2D:"#7a0a24",t2L:"#62081c",glow:"#ff4258",glint:"#ffd888",runeD:"rgba(255, 224, 174, 0.82)",runeL:"rgba(196, 32, 64, 0.66)",lineD:"rgba(255, 134, 112, 0.56)",lineL:"rgba(214, 42, 74, 0.48)",innerD:"rgba(255, 198, 78, 0.40)",innerL:"rgba(222, 128, 22, 0.36)",nodeD:"rgba(255, 218, 124, 0.78)",nodeL:"rgba(214, 42, 74, 0.64)"},zCleave:{g0:"#e8194a",g1:"#ffbe2e",g2:"#ff4a18",glow:"#ff5432",ink:"#22060c",whipD:"#ffe8a2",whipL:"#e82848"}}};window.AuraFX = {ELEMENTS: tt, VfxCanvas: F, spawnSfx: Z};
})();

      const KURA_SHADOWS = {
        lavender: { name: 'Lavender', soft: '#b8b3ff', fill: '#8f8df7' },
        pink:     { name: 'Pink',     soft: '#ffb8d6', fill: '#ff8fbf' },
        mint:     { name: 'Mint',     soft: '#a9eed3', fill: '#62d6a8' },
        sky:      { name: 'Sky',      soft: '#a8d8ff', fill: '#5fb4f4' },
        peach:    { name: 'Peach',    soft: '#ffd0a6', fill: '#ffa264' },
        lemon:    { name: 'Lemon',    soft: '#fff0a0', fill: '#ffd23f' },
        gray:     { name: 'Gray',     soft: '#cfcfdc', fill: '#a8a8c0' },
      };

      // Seasonal themes (ready to expand each season; 'nostalgia' is the Game Nostalgia default)
      const KURA_SEASONAL_THEMES = ['nostalgia'];
      const KURA_SKINS_LIST = [
        ['nostalgia', 'Game Nostalgia'], ['sakuga', 'Sakuga'], ['aura', 'Aura Clash'],
        ['mono', 'Minimalist'], ['manga', 'Manga'], ['pixel', 'Pixel 8-bit'],
        ['terminal', 'Terminal'], ['neon', 'Neon'], ['vapor', 'Vaporwave'],
        ['chalk', 'Chalkboard'], ['candy', 'Candy'], ['brutal', 'Neo-brutal'],
      ];

      const KURA_SW = ['#f94144','#f3722c','#f9c74f','#90be6d','#43aa8b','#4cc9f0','#4361ee','#8f8df7','#b5179e','#ff6fb5','#111114','#ffffff'];
      const KURA_CKEYS = [
        ['fill', 'Warna isi / aksen', 'Fill / accent color'],
        ['soft', 'Bayangan', 'Shadow'],
        ['main', 'Garis utama', 'Outline / border'],
        ['bg',   'Background', 'Background'],
        ['card', 'Kartu', 'Card surface'],
        ['ink',  'Teks', 'Text']
      ];

      const KURA_SK = {
        nostalgia: { shape: { sh: '2px 3px 0 var(--skp-soft)', shs: '1.5px 2px 0 var(--skp-soft)', bw: '2px', bw2: '1.75px', r: '12px' },
          light: { bg: '#efe5cf', card: '#fffaf0', ink: '#2b2018', dim: '#7d6a55', line: '#3b2c20', soft: '#cdb791', fill: '#b5482b', tint: '#f6ecd6' },
          dark:  { bg: '#2d1f16', card: '#3a2a1e', ink: '#f8f0dc', dim: '#c0ad92', line: '#f8f0dc', soft: '#1a110b', fill: '#e2754a', tint: '#45321f' } },
        kertas: { shape: { sh: '2px 3px 0 var(--skp-soft)', shs: '1.5px 2px 0 var(--skp-soft)', bw: '2px', bw2: '1.75px', r: '12px' },
          light: { bg: '#efe5cf', card: '#fffaf0', ink: '#2b2018', dim: '#7d6a55', line: '#3b2c20', soft: '#cdb791', fill: '#b5482b', tint: '#f6ecd6' },
          dark:  { bg: '#2d1f16', card: '#3a2a1e', ink: '#f8f0dc', dim: '#c0ad92', line: '#f8f0dc', soft: '#1a110b', fill: '#e2754a', tint: '#45321f' } },
        mono: { shape: { sh: 'none', shs: 'none', bw: '1.5px', bw2: '1.5px', r: '12px' },
          light: { bg: '#f4f4f5', card: '#ffffff', ink: '#18181b', dim: '#71717a', line: '#d4d4d8', soft: '#e4e4e7', fill: '#18181b', tint: '#f4f4f5' },
          dark:  { bg: '#0b0b0d', card: '#151518', ink: '#ececef', dim: '#8b8b93', line: '#2c2c32', soft: '#26262b', fill: '#ececef', tint: '#1d1d21' } },
        manga: { shape: { sh: '5px 5px 0 var(--skp-soft)', shs: '3px 3px 0 var(--skp-soft)', bw: '3px', bw2: '2.5px', r: '6px' },
          light: { bg: '#f3f3ef', card: '#ffffff', ink: '#111111', dim: '#555555', line: '#111111', soft: '#111111', fill: '#ff3b3b', tint: '#ececec' },
          dark:  { bg: '#121212', card: '#1c1c1c', ink: '#f2f2f2', dim: '#a8a8a8', line: '#f2f2f2', soft: '#000000', fill: '#ff4d4d', tint: '#262626' } },
        pixel: { shape: { sh: '4px 4px 0 var(--skp-soft)', shs: '3px 3px 0 var(--skp-soft)', bw: '3px', bw2: '2.5px', r: '0px' },
          light: { bg: '#e8f0ff', card: '#ffffff', ink: '#1b1f3b', dim: '#5b6390', line: '#1b1f3b', soft: '#7aa0ff', fill: '#ffcc3d', tint: '#eef3ff' },
          dark:  { bg: '#141830', card: '#1f2547', ink: '#e8ecff', dim: '#9aa3d6', line: '#e8ecff', soft: '#4c63c9', fill: '#ffcc3d', tint: '#262d55' } },
        terminal: { shape: { sh: '0 0 14px var(--skp-soft)', shs: '0 0 8px var(--skp-soft)', bw: '1.5px', bw2: '1.5px', r: '2px' },
          light: { bg: '#050a06', card: '#07130a', ink: '#39ff7a', dim: '#22b85a', line: '#39ff7a', soft: 'rgba(57,255,122,.28)', fill: '#39ff7a', tint: '#0c2412' } },
        neon: { shape: { sh: '0 0 16px var(--skp-soft)', shs: '0 0 8px var(--skp-soft)', bw: '2px', bw2: '2px', r: '14px' },
          light: { bg: '#0b0418', card: '#140a2a', ink: '#f5e9ff', dim: '#bba8dc', line: '#ff2bd6', soft: 'rgba(255,43,214,.55)', fill: '#2bf3ff', tint: '#22123f' } },
        vapor: { shape: { sh: '5px 5px 0 var(--skp-soft)', shs: '3px 3px 0 var(--skp-soft)', bw: '2.5px', bw2: '2px', r: '6px' },
          light: { bg: '#3a0f5c', card: '#fff0fc', ink: '#2d0b4e', dim: '#7a4f9a', line: '#b967ff', soft: '#01cdfe', fill: '#ff71ce', tint: '#ffe3f7' } },
        chalk: { shape: { sh: 'none', shs: 'none', bw: '2.5px', bw2: '2px', r: '12px' },
          light: { bg: '#22382c', card: '#2b4537', ink: '#f4f1e6', dim: '#c9c4b0', line: 'rgba(244,241,230,.75)', soft: 'rgba(0,0,0,.25)', fill: '#ffd98a', tint: '#345241' } },
        aura: { shape: { sh: '4px 4px 0 var(--skp-soft), 0 0 18px color-mix(in srgb, var(--skp-fill) 28%, transparent)', shs: '3px 3px 0 var(--skp-soft)', bw: '3px', bw2: '2.5px', r: '11px' },
          light: { bg: '#f4f1ff', card: '#ffffff', ink: '#1a1236', dim: '#6b5f93', line: '#1a1236', soft: '#a78bfa', fill: '#7c3aed', tint: '#ede7ff' },
          dark:  { bg: '#0b0818', card: '#15102b', ink: '#efeaff', dim: '#a89bd6', line: '#a78bfa', soft: 'rgba(124,58,237,.6)', fill: '#8b5cf6', tint: '#1e1740' } },
        candy: { shape: { sh: '0 6px 0 var(--skp-soft)', shs: '0 4px 0 var(--skp-soft)', bw: '3px', bw2: '2.5px', r: '22px' },
          light: { bg: '#ffeef5', card: '#ffffff', ink: '#4a2338', dim: '#a06a86', line: '#ff6fa3', soft: '#ff9fbf', fill: '#ff4f93', tint: '#ffe3ee' },
          dark:  { bg: '#2a1420', card: '#3a1d2d', ink: '#ffe6f0', dim: '#d49ab5', line: '#ff8fb1', soft: '#a83a68', fill: '#ff6fa3', tint: '#4a2538' } },
        brutal: { shape: { sh: '6px 6px 0 var(--skp-soft)', shs: '4px 4px 0 var(--skp-soft)', bw: '3.5px', bw2: '3px', r: '4px' },
          light: { bg: '#fff8e6', card: '#ffffff', ink: '#000000', dim: '#444444', line: '#000000', soft: '#000000', fill: '#ffd23f', tint: '#fff1c2' },
          dark:  { bg: '#111111', card: '#1e1e1e', ink: '#ffffff', dim: '#bbbbbb', line: '#ffffff', soft: '#000000', fill: '#ffd23f', tint: '#2a2a2a' } },
      };

      const kHex6 = (x) => /^#[0-9a-f]{6}$/i.test(x || '');
      const kRgb = (h) => { const n = parseInt(String(h).replace('#','').slice(0,6), 16); return [(n>>16)&255, (n>>8)&255, n&255]; };
      const kLum = (h) => { const [r,g,b] = kRgb(h).map(v => { v /= 255; return v <= 0.03928 ? v/12.92 : ((v+0.055)/1.055)**2.4; }); return 0.2126*r + 0.7152*g + 0.0722*b; };
      const kMix = (a, b, t) => { const x = kRgb(a), y = kRgb(b); return '#' + x.map((v,i) => Math.round(v + (y[i]-v)*t).toString(16).padStart(2,'0')).join(''); };
      const kOnCol = (fill) => {
        if (!kHex6(fill)) return '#ffffff';
        const c1 = (Math.max(kLum(fill), 0) + 0.05) / (Math.min(kLum(fill), 0) + 0.05);
        const c2 = (Math.max(kLum(fill), 1) + 0.05) / (Math.min(kLum(fill), 1) + 0.05);
        return c1 >= c2 ? '#111114' : '#ffffff';
      };

      function kuraIsDark() {
        const m = settings.kuraMode || (settings.darkMode ? 'dark' : 'light');
        if (m === 'auto') return !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
        return m === 'dark';
      }

      let kuraAuraVfx = null;
      const kuraLocalTypingVfxSet = new Set();

      function kuraSyncAuraHost() {
        const host = document.getElementById('gn-aura-host');
        if (!host) return;
        const vv = window.visualViewport;
        if (vv && vv.width > 0 && vv.height > 0) {
          host.style.left = Math.round(vv.offsetLeft) + 'px';
          host.style.top = Math.round(vv.offsetTop) + 'px';
          host.style.width = Math.round(vv.width) + 'px';
          host.style.height = Math.round(vv.height) + 'px';
          host.style.right = 'auto';
          host.style.bottom = 'auto';
        } else {
          host.style.left = '0px';
          host.style.top = '0px';
          host.style.width = '100%';
          host.style.height = '100%';
          host.style.right = '';
          host.style.bottom = '';
        }
        if (kuraAuraVfx && typeof kuraAuraVfx.size === 'function') kuraAuraVfx.size();
      }

      function kuraToHostXY(vfx, clientX, clientY) {
        if (!vfx || !vfx.host) return { x: clientX, y: clientY };
        const hr = vfx.host.getBoundingClientRect();
        const sx = (hr.width > 0 && vfx.host.clientWidth > 0) ? (vfx.host.clientWidth / hr.width) : 1;
        const sy = (hr.height > 0 && vfx.host.clientHeight > 0) ? (vfx.host.clientHeight / hr.height) : 1;
        return {
          x: (clientX - hr.left) * sx,
          y: (clientY - hr.top) * sy
        };
      }

      function kuraGetTypingVfx(el) {
        if (!window.AuraFX) return null;
        const isDark = document.documentElement.dataset.mode === 'dark' || document.body.classList.contains('dark-clubhouse');
        const box = el && el.closest ? el.closest('.card, .gn-search-panel, .set-acc-body, .cg-setup-card, .sub-panel') : null;
        if (box) {
          if (getComputedStyle(box).position === 'static') box.style.position = 'relative';
          let host = box.querySelector(':scope > .gn-type-vfx-host');
          if (!host) {
            host = document.createElement('div');
            host.className = 'gn-type-vfx-host';
            host.setAttribute('aria-hidden', 'true');
            box.appendChild(host);
          }
          if (!host._gnVfx) {
            host._gnVfx = new window.AuraFX.VfxCanvas(host, { z: 1, bleed: 36 });
            kuraLocalTypingVfxSet.add(host._gnVfx);
          }
          host._gnVfx.dark = isDark;
          host._gnVfx.size();
          return host._gnVfx;
        }
        kuraEnsureAura();
        if (kuraAuraVfx) {
          kuraSyncAuraHost();
          kuraAuraVfx.dark = isDark;
        }
        return kuraAuraVfx;
      }

      function kuraEnsureAura() {
        if (kuraAuraVfx || !window.AuraFX) return;
        const host = document.getElementById('gn-aura-host');
        if (!host) return;
        kuraSyncAuraHost();
        kuraAuraVfx = new window.AuraFX.VfxCanvas(host, { z: 1 });
        const sz = () => kuraSyncAuraHost();
        sz();
        window.addEventListener('resize', sz, { passive: true });
        if (window.visualViewport) {
          window.visualViewport.addEventListener('resize', sz, { passive: true });
          window.visualViewport.addEventListener('scroll', sz, { passive: true });
        }
      }

      function kuraApplyTheme() {
        const de = document.documentElement, st = de.style;
        if (settings.kuraSkin === 'glass') settings.kuraSkin = 'nostalgia';
        const skinId = settings.kuraSkin || 'nostalgia';
        const dark = kuraIsDark();
        settings.darkMode = dark;
        document.body.classList.toggle('dark-clubhouse', dark);
        const comp = settings.kuraComp || 'sakuga';
        const sh = KURA_SHADOWS[settings.kuraShadow] || KURA_SHADOWS.lavender;
        const scAll = settings.kuraSc || {};
        const ov = scAll[skinId] || {};

        de.dataset.skin = skinId;
        de.dataset.comp = comp;
        window.__kuraCalm = (comp !== 'sakuga');

        let bg, card, ink, dim, line, soft, fill, tint, bw = '3px', bw2 = '2.5px', r = '15px', shCss = '4px 5px 0 var(--skp-soft)', shsCss = '2px 3px 0 var(--skp-soft)';

        if (skinId === 'sakuga') {
          bg = dark ? '#141414' : '#f1f1ee';
          card = dark ? '#0a0a0a' : '#ffffff';
          ink = dark ? '#f4f4f6' : '#1d1a4a';
          dim = dark ? '#9c9ca8' : '#7570a3';
          line = dark ? '#f4f4f6' : '#1d1a4a';
          soft = dark ? (ov.soft || '#a8d8ff') : (ov.soft || sh.soft);
          fill = dark ? kMix(soft, '#0a0a0a', 0.12) : sh.fill;
          tint = dark ? kMix(soft, '#0a0a0a', 0.82) : kMix(soft, '#ffffff', 0.78);
        } else {
          const def = KURA_SK[skinId] || KURA_SK.mono;
          const tk = (dark && def.dark) ? def.dark : def.light;
          bg = tk.bg; card = tk.card; ink = tk.ink; dim = tk.dim; line = tk.line; soft = tk.soft; fill = tk.fill; tint = tk.tint;
          bw = def.shape.bw; bw2 = def.shape.bw2; r = def.shape.r; shCss = def.shape.sh; shsCss = def.shape.shs;
        }

        if (kHex6(ov.bg)) bg = ov.bg;
        if (kHex6(ov.card)) { card = ov.card; ink = kLum(ov.card) < 0.4 ? '#f4f4f8' : '#14142a'; }
        if (kHex6(ov.ink)) ink = ov.ink;
        if (kHex6(ov.card) || kHex6(ov.ink)) {
          const cc = kHex6(ov.card) ? ov.card : (kHex6(card) ? card : '#ffffff');
          dim = kMix(ink, cc, 0.45);
        }
        if (kHex6(ov.main)) {
          line = ov.main;
          const glow = skinId === 'neon' || skinId === 'terminal' || (skinId === 'aura' && dark);
          soft = glow ? `rgba(${kRgb(ov.main).join(',')},${skinId === 'terminal' ? 0.28 : 0.55})` : kMix(ov.main, '#ffffff', 0.35);
          if (skinId === 'terminal') { ink = ov.main; fill = ov.main; dim = kMix(ov.main, '#07130a', 0.4); tint = kMix(ov.main, '#07130a', 0.85); }
        }
        if (kHex6(ov.fill)) {
          fill = ov.fill;
          if (!kHex6(ov.soft)) soft = kMix(ov.fill, '#ffffff', 0.30);
          const cc = kHex6(card) ? card : '#ffffff';
          tint = kLum(cc) < 0.3 ? kMix(ov.fill, cc, 0.78) : kMix(ov.fill, '#ffffff', 0.82);
        }
        if (kHex6(ov.soft)) {
          soft = ov.soft;
          if (skinId === 'sakuga' && !kHex6(ov.fill)) {
            fill = kMix(soft, '#1d1a4a', 0.22);
            tint = dark ? kMix(soft, '#0a0a0a', 0.82) : kMix(soft, '#ffffff', 0.78);
          }
        }
        const on = kOnCol(fill);

        st.setProperty('--pp-sheet', bg); st.setProperty('--pp-card', card); st.setProperty('--pp-line', line);
        st.setProperty('--pp-sh', shCss); st.setProperty('--pp-sh-s', shsCss);
        st.setProperty('--pp-bw2', bw2); st.setProperty('--skp-bw', bw); st.setProperty('--skp-r', r);
        st.setProperty('--skp-ink', ink); st.setProperty('--skp-dim', dim); st.setProperty('--skp-soft', soft);
        st.setProperty('--skp-fill', fill); st.setProperty('--skp-tint', tint); st.setProperty('--skp-on', on);
        st.setProperty('--bg', bg);
        window.__gnTh = { card, line, ink, dim, fill, on, tint, soft, bg };

        const isEffDark = dark || (kHex6(bg) && kLum(bg) < 0.35);
        de.dataset.mode = isEffDark ? 'dark' : 'light';
        de.dataset.customFill = kHex6(ov.fill) ? '1' : '0';
        st.colorScheme = 'light dark'; /* v95: deklarasi dua skema = browser tidak menggelapkan paksa */

        try {
          const barBg = ((skinId === 'kertas' || skinId === 'nostalgia') && !isEffDark) ? '#3b2a1e' : (kHex6(card) ? card : (kHex6(bg) ? bg : (isEffDark ? '#141414' : '#f1f1ee'))); /* warna status bar & safe-area atas = warna header (.topbar) */
          document.querySelectorAll('meta[name="theme-color"]').forEach(m => m.setAttribute('content', barBg));
          const pageBg = kHex6(bg) ? bg : barBg; /* bawah layar = warna kertas, bukan coklat header */
          st.backgroundColor = pageBg;
          if (document.body) document.body.style.backgroundColor = pageBg;
          const appleBar = document.querySelector('meta[name="apple-mobile-web-app-status-bar-style"]');
          if (appleBar) appleBar.setAttribute('content', 'black-translucent');
          kuraSyncSystemIcons();
          document.querySelectorAll('img[data-brand-light]').forEach(img => {
            const nextSrc = isEffDark ? (img.dataset.brandDark || img.dataset.brandLight) : img.dataset.brandLight;
            if (nextSrc && img.getAttribute('src') !== nextSrc) img.setAttribute('src', nextSrc);
          });
          document.documentElement.style.backgroundColor = pageBg;
          document.body.style.backgroundColor = pageBg;
        } catch (_) {}

        const kSolidHex = (val, baseHex, fb) => {
          const base = kHex6(baseHex) ? baseHex : (isEffDark ? '#141418' : '#ffffff');
          if (kHex6(val)) return val.toLowerCase();
          const m = /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*([\d.]+))?\s*\)$/i.exec(String(val || '').trim());
          if (m) {
            const r = Math.min(255, +m[1]), g = Math.min(255, +m[2]), b = Math.min(255, +m[3]);
            const a = m[4] !== undefined ? Math.max(0, Math.min(1, parseFloat(m[4]))) : 1;
            const br = kRgb(base);
            const effA = a >= 0.45 ? 1 : Math.min(1, a + 0.45);
            const mix = [r, g, b].map((c, idx) => Math.round(br[idx] + (c - br[idx]) * effA));
            return '#' + mix.map(v => v.toString(16).padStart(2, '0')).join('');
          }
          return fb;
        };
        const kSat = (hex) => {
          if (!kHex6(hex)) return 0;
          const [r, g, b] = kRgb(hex);
          const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
          return mx ? (mx - mn) / mx : 0;
        };

        const fxBg   = kSolidHex(bg,   isEffDark ? '#141418' : '#f4f4f5', isEffDark ? '#141418' : '#f4f4f5');
        const fxCard = kSolidHex(card, fxBg, isEffDark ? '#1e1e24' : '#ffffff');
        const fxInk  = kSolidHex(ink,  fxCard, isEffDark ? '#f4f4f6' : '#18181b');
        const fxLine = kSolidHex(line, fxBg, fxInk);
        const fxAcc  = kSolidHex(fill, fxBg, fxLine);
        const rawSoftHex = kSolidHex(soft, fxBg, '');
        const softUsable = kHex6(rawSoftHex) && (kSat(rawSoftHex) > 0.14 || (kLum(rawSoftHex) > 0.12 && kLum(rawSoftHex) < 0.88)) && rawSoftHex !== fxCard;
        const fxShade = softUsable ? rawSoftHex : kMix(fxAcc, fxCard, isEffDark ? 0.50 : 0.62);
        const fxSfxFill = isEffDark ? kMix(fxCard, fxAcc, 0.18) : fxCard;
        const fxSfxEdge = fxLine;

        // Sync all Sakuga --sk-* CSS variables so zero default purple ever appears on sliders, accordions, progress, or swipe-deck
        st.setProperty('--sk-card', fxCard);
        st.setProperty('--sk-ink', fxInk);
        st.setProperty('--sk-dim', dim);
        st.setProperty('--sk-soft', fxShade);
        st.setProperty('--sk-pri', fxAcc);
        st.setProperty('--sk-pri-ink', on);
        st.setProperty('--sk-acc', fxAcc);
        st.setProperty('--sk-track', tint);
        st.setProperty('--sk-fill', fxAcc);
        st.setProperty('--sk-on-pri', on);
        st.setProperty('--sk-tick', fxLine);
        st.setProperty('--sk-btn-line', fxLine);
        st.setProperty('--sk-alt-line', fxLine);
        st.setProperty('--sk-r', r);
        st.setProperty('--sk-bw', bw);
        st.setProperty('--sk-sh', shCss);

        if (window.SakugaFX && window.SakugaFX.P) {
          window.SakugaFX.P.fill = fxCard;
          window.SakugaFX.P.shade = fxShade;
          window.SakugaFX.P.line = fxLine;
          window.SakugaFX.P.accent = fxAcc;
          window.SakugaFX.P.ink = fxInk;
          window.SakugaFX.P.sfx = [fxSfxFill, fxSfxEdge];
          window.SakugaFX.P.shadeDeep = fxAcc;
          if (typeof window.SakugaFX.clearBaked === 'function') window.SakugaFX.clearBaked();
        }
        window.__kuraFxPal = { fill: fxCard, shade: fxShade, shadeDeep: fxAcc, line: fxLine, accent: fxAcc, ink: fxInk, sfx: [fxSfxFill, fxSfxEdge] };
        if (comp === 'sakuga') kv2Schedule();

        // Unified theme-matched Aura Clash VFX palette (matches EVERY skin & custom color override)
        const auraSec = (kHex6(rawSoftHex) && kSat(rawSoftHex) > 0.18 && rawSoftHex !== fxAcc)
          ? rawSoftHex
          : (kSat(fxLine) > 0.22 && fxLine !== fxAcc ? fxLine : kMix(fxAcc, isEffDark ? '#ffffff' : fxLine, 0.36));
        const auraLight = kMix(fxAcc, '#ffffff', isEffDark ? 0.54 : 0.46);
        const auraCore  = kMix(fxAcc, '#ffffff', 0.86);
        const auraDarkInk = isEffDark
          ? kMix(fxBg, '#000000', 0.45)
          : (kLum(fxLine) < 0.28 ? fxLine : kMix(fxAcc, '#000000', 0.68));
        const auraSmoke0 = kRgb(kMix(fxCard, fxAcc, isEffDark ? 0.32 : 0.22));
        const auraSmoke1 = kRgb(kMix(fxShade, fxLine, 0.28));
        window.__kuraAuraPal = {
          pri: fxAcc,
          sec: auraSec,
          light: auraLight,
          core: auraCore,
          ink: auraDarkInk,
          sparks: [fxAcc, auraSec, auraLight, auraCore],
          smoke0: auraSmoke0,
          smoke1: auraSmoke1,
          sfx: {
            top: auraCore,
            mid: auraLight,
            bot: fxAcc,
            stroke: auraDarkInk,
            shadow: auraSec
          }
        };

        if (comp === 'aura') {
          kuraEnsureAura();
          if (kuraAuraVfx) kuraAuraVfx.dark = isEffDark;
        kuraLocalTypingVfxSet.forEach((v) => { v.dark = isEffDark; });
        }
        kuraSyncSettingsPanel();
        if (typeof gnCapReadyFlag !== 'undefined' && gnCapReadyFlag) {
          try {
            gnCapRenderBanner();
            const capOv = document.getElementById('overlay-cap');
            if (capOv && !capOv.classList.contains('hidden')) gnCapMount();
          } catch (_) {}
        }
      }

      function kuraSyncSystemIcons() {
        try {
          const sysDark = Boolean(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
          // v210: Keep production PWA / apple-touch-icon always light (dev branch uses dark via build.mjs)
          const ati = document.getElementById('gn-apple-touch-icon') || document.querySelector('link[rel="apple-touch-icon"]');
          if (ati && !String(ati.getAttribute('href') || '').includes('/game-nostalgia-world/legacy/apple-touch-icon.png')) ati.setAttribute('href', '/game-nostalgia-world/legacy/apple-touch-icon.png?v=242');
          const plainFav = document.querySelector('link[rel="icon"]:not([media])');
          if (plainFav && !String(plainFav.getAttribute('href') || '').includes('/game-nostalgia-world/legacy/icon-192.png')) plainFav.setAttribute('href', '/game-nostalgia-world/legacy/icon-192.png?v=242');
        } catch (_) {}
      }
      kuraSyncSystemIcons();
      try {
        window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
          kuraSyncSystemIcons();
          if (settings.kuraMode === 'auto') kuraApplyTheme();
        });
      } catch (_) {}

      function kuraSetSkinColor(key, val) {
        const sk = settings.kuraSkin || 'nostalgia';
        settings.kuraSc = settings.kuraSc || {};
        settings.kuraSc[sk] = settings.kuraSc[sk] || {};
        if (val) settings.kuraSc[sk][key] = val;
        else delete settings.kuraSc[sk][key];
        saveSettings(); kuraApplyTheme();
      }


      const KURA_THEME_COST = 9;
      const KURA_THEME_INFO = {
        nostalgia:{ id: 'Tema bawaan Game Nostalgia berlatar buku tulis coretan jajanan & mainan era 2000-an.', en: 'Default Game Nostalgia theme featuring 2000s childhood snacks & toys notebook doodles.' },
        kertas:   { id: 'Kertas buku tulis hangat dengan kartu Polaroid klasik.', en: 'Warm ruled notebook paper with classic Polaroid cards.' },
        sakuga:   { id: 'Gaya gambar tangan anime Sakuga dengan bayangan tegas & garis dinamis.', en: 'Hand-drawn Sakuga anime aesthetic with crisp shadows & dynamic lines.' },
        aura:     { id: 'Energi Aura Clash bercahaya dengan percikan listrik & kilatan magis.', en: 'Luminous Aura Clash energy with arcane sparks & glowing rims.' },
        mono:     { id: 'Minimalis bersih modern dengan kontras tajam dan sudut halus.', en: 'Clean modern minimalist aesthetic with crisp contrast & smooth corners.' },
        manga:    { id: 'Komik manga hitam-putih dengan halftone klasik dan bingkai panel tebal.', en: 'Classic black-and-white manga ink with halftone dots & bold panel borders.' },
        pixel:    { id: 'Nostalgia konsol 8-bit retro dengan sudut kotak tajam dan font piksel.', en: 'Retro 8-bit console nostalgia with sharp pixel corners & arcade font.' },
        terminal: { id: 'Layar monitor fosfor hijau ala komputer retro & matriks.', en: 'Retro green phosphor CRT terminal monitor aesthetic.' },
        neon:     { id: 'Lampu neon arcade malam hari dengan pendar magenta dan biru elektrik.', en: 'Late-night arcade neon lights with glowing magenta & electric cyan.' },
        vapor:    { id: 'Nuansa retro-wave 90-an dengan gradasi senja ungu-merah muda.', en: '90s retro vaporwave aesthetic with sunset pink & cyan gradients.' },
        chalk:    { id: 'Papan tulis kapur hijau kelas SD dengan garis kapur putih hangat.', en: 'Elementary school green chalkboard with warm white chalk outlines.' },
        candy:    { id: 'Warna permen pastel ceria dengan sudut membulat lembut.', en: 'Cheerful pastel candy palette with soft rounded corners.' },
        brutal:   { id: 'Neo-brutalisme berani dengan garis hitam tebal dan bayangan blok tajam.', en: 'Bold neo-brutalism with thick black borders & hard block shadows.' }
      };

      function kuraIsThemeUnlocked(id) {
        if (!id || id === 'nostalgia' || id === 'kertas') return true;
        if (typeof settings !== 'undefined' && settings.unlockAll) return true;
        if (typeof meta !== 'undefined' && meta && meta.unlocked && Array.isArray(meta.unlocked.kuraSkins)) {
          return meta.unlocked.kuraSkins.includes(id);
        }
        return false;
      }

      let _tpvSkinId = null;
      let _tpvPreviewDark = false;

      function renderThemePreviewStage(skinId, dark) {
        const stage = document.getElementById('tpv-stage');
        if (!stage) return;
        let bg = '#efe5cf', card = '#fffaf0', ink = '#2b2018', dim = '#7d6a55', line = '#3b2c20', soft = '#cdb791', fill = '#b5482b', tint = '#f6ecd6', bw = '2px', r = '12px', sh = '2px 3px 0 ' + soft;
        if (skinId === 'sakuga') {
          const shObj = KURA_SHADOWS[settings.kuraShadow] || KURA_SHADOWS.lavender;
          bg = dark ? '#141414' : '#f1f1ee';
          card = dark ? '#0a0a0a' : '#ffffff';
          ink = dark ? '#f4f4f6' : '#1d1a4a';
          dim = dark ? '#9c9ca8' : '#7570a3';
          line = dark ? '#f4f4f6' : '#1d1a4a';
          soft = dark ? '#a8d8ff' : shObj.soft;
          fill = dark ? kMix(soft, '#0a0a0a', 0.12) : shObj.fill;
          tint = dark ? kMix(soft, '#0a0a0a', 0.82) : kMix(soft, '#ffffff', 0.78);
          bw = '3px'; r = '15px'; sh = '4px 5px 0 ' + soft;
        } else {
          const def = KURA_SK[skinId] || KURA_SK.mono;
          const tk = (dark && def.dark) ? def.dark : def.light;
          bg = tk.bg; card = tk.card; ink = tk.ink; dim = tk.dim; line = tk.line; soft = tk.soft; fill = tk.fill; tint = tk.tint;
          bw = def.shape.bw; r = def.shape.r;
          sh = def.shape.sh.replace(/var\(--skp-soft\)/g, soft);
        }
        const on = kOnCol(fill);
        stage.style.setProperty('--tpv-bg', bg);
        stage.style.setProperty('--tpv-card', card);
        stage.style.setProperty('--tpv-ink', ink);
        stage.style.setProperty('--tpv-dim', dim);
        stage.style.setProperty('--tpv-line', line);
        stage.style.setProperty('--tpv-soft', soft);
        stage.style.setProperty('--tpv-fill', fill);
        stage.style.setProperty('--tpv-tint', tint);
        stage.style.setProperty('--tpv-on', on);
        stage.style.setProperty('--tpv-bw', bw);
        stage.style.setProperty('--tpv-r', r);
        stage.style.setProperty('--tpv-sh', sh);
        stage.dataset.tpvSkin = skinId;
        stage.dataset.tpvDark = dark ? '1' : '0';
        const lBtn = document.getElementById('btn-tpv-light');
        const dBtn = document.getElementById('btn-tpv-dark');
        if (lBtn) lBtn.classList.toggle('active', !dark);
        if (dBtn) dBtn.classList.toggle('active', dark);
      }

      function openThemePreviewModal(skinId) {
        const ov = document.getElementById('overlay-theme-preview');
        if (!ov) return;
        _tpvSkinId = skinId;
        _tpvPreviewDark = kuraIsDark();
        const en = typeof settings !== 'undefined' && settings.lang === 'en';
        const pair = KURA_SKINS_LIST.find(([id]) => id === skinId);
        const label = pair ? pair[1] : skinId;
        const info = KURA_THEME_INFO[skinId] || { id: '', en: '' };
        const avail = typeof getAvailableStars === 'function' ? getAvailableStars() : 0;

        const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
        set('tpv-badge', en ? 'Theme Preview' : 'Preview Tema');
        set('tpv-name', label);
        set('tpv-desc', en ? info.en : info.id);
        set('btn-tpv-light', en ? 'Light' : 'Terang');
        set('btn-tpv-dark', en ? 'Dark' : 'Gelap');
        set('tpv-sample-game', en ? 'Marbles' : 'Kelereng');
        set('tpv-sample-tag', en ? 'Theme Style' : 'Gaya Tema');
        set('tpv-sample-btn', en ? 'PLAY ►' : 'MAIN ►');
        set('tpv-price', en ? `Price: ${KURA_THEME_COST} ★` : `Harga: ${KURA_THEME_COST} ★`);
        set('tpv-bank', en ? `Your Stars: ${avail} ★` : `Bintangmu: ${avail} ★`);
        set('btn-tpv-cancel', en ? 'Close' : 'Tutup');
        const buyBtn = document.getElementById('btn-tpv-buy');
        if (buyBtn) {
          buyBtn.textContent = en ? `Unlock Theme · ${KURA_THEME_COST}★` : `Buka Tema · ${KURA_THEME_COST}★`;
          buyBtn.classList.toggle('is-insufficient', avail < KURA_THEME_COST);
        }
        renderThemePreviewStage(skinId, _tpvPreviewDark);
        ov.classList.remove('hidden');
      }

      (function wireThemePreviewModal() {
        const ov = document.getElementById('overlay-theme-preview');
        if (!ov || ov._gnWired) return;
        ov._gnWired = true;
        const closeTpv = () => { _tpvSkinId = null; ov.classList.add('hidden'); };
        document.getElementById('btn-tpv-cancel')?.addEventListener('click', () => { sound.unlock(); kuraPlaySfx('tick'); closeTpv(); });
        ov.addEventListener('click', (e) => { if (e.target === ov) { sound.unlock(); kuraPlaySfx('tick'); closeTpv(); } });
        document.getElementById('btn-tpv-light')?.addEventListener('click', () => {
          sound.unlock(); kuraPlaySfx('kachi');
          _tpvPreviewDark = false;
          if (_tpvSkinId) renderThemePreviewStage(_tpvSkinId, false);
        });
        document.getElementById('btn-tpv-dark')?.addEventListener('click', () => {
          sound.unlock(); kuraPlaySfx('kachi');
          _tpvPreviewDark = true;
          if (_tpvSkinId) renderThemePreviewStage(_tpvSkinId, true);
        });
        document.getElementById('btn-tpv-buy')?.addEventListener('click', () => {
          if (!_tpvSkinId) return;
          sound.unlock();
          const en = typeof settings !== 'undefined' && settings.lang === 'en';
          const avail = typeof getAvailableStars === 'function' ? getAvailableStars() : 0;
          if (avail < KURA_THEME_COST) {
            if (typeof sound.playStoneThud === 'function') sound.playStoneThud(220);
            if (typeof showToast === 'function') showToast(en ? `Need ${KURA_THEME_COST - avail} more ★!` : `Kurang ${KURA_THEME_COST - avail} ★ lagi!`, 1900);
            return;
          }
          if (typeof meta !== 'undefined' && meta) {
            meta.spentStars = (Number(meta.spentStars) || 0) + KURA_THEME_COST;
            meta.unlocked = meta.unlocked || {};
            if (!Array.isArray(meta.unlocked.kuraSkins)) meta.unlocked.kuraSkins = ['nostalgia', 'kertas'];
            if (!meta.unlocked.kuraSkins.includes(_tpvSkinId)) meta.unlocked.kuraSkins.push(_tpvSkinId);
            if (typeof saveMeta === 'function') saveMeta();
          }
          if (typeof gnSyncAllStarPills === 'function') gnSyncAllStarPills();
          const chosen = _tpvSkinId;
          settings.kuraSkin = chosen;
          if (chosen === 'aura') settings.kuraComp = 'aura';
          saveSettings();
          kuraApplyTheme();
          if (typeof sound.playCollect === 'function') sound.playCollect(3);
          if (typeof doVibrate === 'function') doVibrate([14, 24, 18]);
          const pair = KURA_SKINS_LIST.find(([id]) => id === chosen);
          const label = pair ? pair[1] : chosen;
          closeTpv();
          if (typeof showToast === 'function') showToast(en ? `Unlocked ${label} theme!` : `Tema ${label} berhasil dibuka!`, 2000);
        });
      })();

      function kuraBuildSettingsPanel() {
        const grid = document.getElementById('kura-skin-grid');
        if (grid && !grid.childElementCount) {
          KURA_SKINS_LIST.forEach(([id, label]) => {
            const b = document.createElement('button');
            b.type = 'button'; b.dataset.k = id;
            const unlocked = kuraIsThemeUnlocked(id);
            b.classList.toggle('is-locked', !unlocked);
            b.innerHTML = `<i><span class="kura-skin-lock" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"></rect><path d="M8 11V7a4 4 0 0 1 8 0v4"></path></svg></span></i><span>${label}</span><small class="kura-skin-cost">${unlocked ? '' : `${KURA_THEME_COST}★`}</small>`;
            b.addEventListener('click', () => {
              sound.unlock();
              if (!kuraIsThemeUnlocked(id)) {
                kuraPlaySfx('kachi');
                openThemePreviewModal(id);
                return;
              }
              kuraPlaySfx('pon');
              settings.kuraSkin = id;
              if (id === 'aura') settings.kuraComp = 'aura';
              saveSettings(); kuraApplyTheme();
            });
            grid.appendChild(b);
          });
        }
        const swRow = document.getElementById('kura-swatch-row');
        if (swRow && !swRow.childElementCount) {
          KURA_SW.forEach(hex => {
            const b = document.createElement('button');
            b.type = 'button'; b.style.background = hex; b.setAttribute('aria-label', hex);
            b.addEventListener('click', () => {
              sound.unlock(); kuraPlaySfx('kachi');
              kuraSetSkinColor('fill', hex);
            });
            swRow.appendChild(b);
          });
        }
        document.querySelectorAll('#kura-mode-row [data-kmode]').forEach(btn => {
          btn.addEventListener('click', () => {
            sound.unlock(); kuraPlaySfx('kachi');
            settings.kuraMode = btn.dataset.kmode;
            settings.darkMode = kuraIsDark();
            saveSettings(); kuraApplyTheme();
          });
        });
        document.querySelectorAll('#kura-comp-row [data-kcomp]').forEach(btn => {
          btn.addEventListener('click', () => {
            sound.unlock(); kuraPlaySfx('don');
            settings.kuraComp = btn.dataset.kcomp; saveSettings(); kuraApplyTheme();
          });
        });
        document.querySelectorAll('#kura-aura-el-block [data-kaura]').forEach(btn => {
          btn.addEventListener('click', () => {
            sound.unlock(); kuraPlaySfx('pon');
            settings.kuraAuraEl = btn.dataset.kaura;
            const map = { arcane: ['#7c3aed','#a78bfa'], thunder: ['#06b6d4','#facc15'], solar: ['#dc2626','#fb923c'] }[btn.dataset.kaura];
            if (map && settings.kuraSkin === 'aura') {
              settings.kuraSc = settings.kuraSc || {};
              settings.kuraSc.aura = { ...(settings.kuraSc.aura || {}), fill: map[0], soft: map[1] };
            }
            saveSettings(); kuraApplyTheme();
          });
        });
        const rst = document.getElementById('btn-kura-reset-colors');
        if (rst) rst.addEventListener('click', () => {
          sound.unlock(); kuraPlaySfx('pon');
          const sk = settings.kuraSkin || 'nostalgia';
          if (settings.kuraSc) delete settings.kuraSc[sk];
          saveSettings(); kuraApplyTheme();
        });
        kuraSyncSettingsPanel();
      }

      function kuraSyncSettingsPanel() {
        const mode = settings.kuraMode || (settings.darkMode ? 'dark' : 'light');
        const sk = settings.kuraSkin || 'nostalgia';
        const cp = settings.kuraComp || 'sakuga';
        const ae = settings.kuraAuraEl || 'arcane';
        document.querySelectorAll('#kura-mode-row [data-kmode]').forEach(b => b.classList.toggle('active', b.dataset.kmode === mode));
        document.querySelectorAll('#kura-skin-grid [data-k]').forEach(b => {
          const sid = b.dataset.k;
          const unlocked = kuraIsThemeUnlocked(sid);
          b.classList.toggle('on', sid === sk && unlocked);
          b.classList.toggle('is-locked', !unlocked);
          const costEl = b.querySelector('.kura-skin-cost');
          if (costEl) costEl.textContent = unlocked ? '' : `${KURA_THEME_COST}★`;
        });
        document.querySelectorAll('#kura-comp-row [data-kcomp]').forEach(b => b.classList.toggle('active', b.dataset.kcomp === cp));
        document.querySelectorAll('#kura-aura-el-block [data-kaura]').forEach(b => b.classList.toggle('on', b.dataset.kaura === ae));
        const aBlock = document.getElementById('kura-aura-el-block');
        if (aBlock) aBlock.style.display = (sk === 'aura') ? '' : 'none';
        const isEn = typeof settings !== 'undefined' && settings.lang === 'en';
        const compDesc = document.getElementById('sub-kura-comp');
        if (compDesc) compDesc.textContent = (isEn ? {
          sakuga: 'Buttons, switches, tabs, and cards use hand-drawn Sakuga motion effects.',
          aura: 'Every component uses Aura Clash VFX: impact frames, flash-step switches, and energy tab slashes.',
          calm: 'No heavy VFX. Subtle, minimal motion only.'
        } : {
          sakuga: 'Tombol, switch, tab, dan kartu pakai efek gambar tangan Sakuga.',
          aura: 'Tiap komponen pakai efek Aura Clash: impact frame, flash-step switch, tebasan energi tab.',
          calm: 'Tanpa efek. Cuma gerak halus seperlunya.'
        })[cp] || '';

        const rowsEl = document.getElementById('kura-color-rows');
        const ov = (settings.kuraSc || {})[sk] || {};
        if (rowsEl) {
          const cs = getComputedStyle(document.documentElement);
          const curOf = (k) => {
            const raw = ov[k] || ({ main: cs.getPropertyValue('--pp-line'), soft: cs.getPropertyValue('--skp-soft'), fill: cs.getPropertyValue('--skp-fill'), bg: cs.getPropertyValue('--pp-sheet'), card: cs.getPropertyValue('--pp-card'), ink: cs.getPropertyValue('--skp-ink') }[k] || '#888888').trim();
            return kHex6(raw) ? raw : '#888888';
          };
          rowsEl.innerHTML = KURA_CKEYS.map(([k, lblId, lblEn]) => `
            <div class="colorrow">
              <span>${isEn ? lblEn : lblId}</span>
              <input type="color" data-kck="${k}" value="${curOf(k)}" />
              ${ov[k] ? `<button type="button" class="mini" data-kcr="${k}">Reset</button>` : ''}
            </div>
          `).join('');
          rowsEl.querySelectorAll('input[data-kck]').forEach(inp => {
            inp.addEventListener('input', () => kuraSetSkinColor(inp.dataset.kck, inp.value));
          });
          rowsEl.querySelectorAll('button[data-kcr]').forEach(btn => {
            btn.addEventListener('click', () => { sound.unlock(); kuraPlaySfx('tick'); kuraSetSkinColor(btn.dataset.kcr, null); });
          });
        }
        const rst = document.getElementById('btn-kura-reset-colors');
        if (rst) rst.style.display = Object.keys(ov).length ? '' : 'none';
      }

      let kuraAc = null;
      function kuraPlaySfx(kind) {
        if (typeof settings === 'undefined' || !settings.sfx || !(Number(settings.volume) > 0)) return;
        try {
          let c = null;
          let dest = null;
          if (window.sound && typeof window.sound.unlock === 'function') {
            window.sound.unlock(true);
            if (window.sound.ctx && window.sound.ctx.state !== 'closed') {
              c = window.sound.ctx;
              dest = window.sound.sfxGain || window.sound.masterGain || c.destination;
            }
          }
          if (!c) {
            if (!kuraAc || kuraAc.state === 'closed') {
              const AC = window.AudioContext || window.webkitAudioContext;
              if (!AC) return;
              kuraAc = new AC();
            }
            if (kuraAc.state !== 'running') kuraAc.resume().catch(() => {});
            c = kuraAc;
            dest = c.destination;
          }
          if (!c || c.state === 'closed') return;
          const t = c.currentTime;
          const usingShared = Boolean(window.sound && c === window.sound.ctx && dest === window.sound.sfxGain);
          const vol = usingShared ? 0.28 : Math.max(0.01, settings.volume * 0.25);
          const tone = (type, f0, f1, dur, v) => {
            const o = c.createOscillator(), g = c.createGain();
            o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(24, f1), t + dur);
            g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, v * vol), t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
            o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + 0.04);
          };
          if (kind === 'don') tone('sine', 165, 48, 0.20, 0.85);
          else if (kind === 'pon') tone('sine', 640, 310, 0.11, 0.6);
          else if (kind === 'kachi') tone('square', 1480, 880, 0.032, 0.22);
          else tone('triangle', 1850, 1450, 0.025, 0.18);
        } catch (_) {}
      }


      /* =====================================================================
         v88: Sakuga VFX v2 (finktheartist/sakuga-vfx, MIT). The v2 core is lazy-loaded from
         /game-nostalgia-world/legacy/vendor/sakuga-vfx/core.js (it replaces window.SakugaFX with a superset of v1), and the
         effects of the newer components (segmented, dialog, stepper, star-rating, accordion,
         copy, select, notify-stack) are wired onto the game's own controls. Only when the
         component theme is "Sakuga"; every call is guarded so a missing core changes nothing.
         ===================================================================== */
      let kv2State = 0;
      function kv2Sync() {
        const f = window.SakugaFX, p = window.__kuraFxPal;
        if (f && f.P && p) Object.assign(f.P, p);
      }
      function kv2Schedule() {
        if (window.SakugaFX && window.SakugaFX.version >= 2) { kv2State = 2; kv2Sync(); return; }
        if (kv2State) return;
        kv2State = 1;
        // v207: Defer sakuga-vfx load until idle or interactive demand (avoid blocking Hub boot)
        const trigger = () => {
          if (window.SakugaFX && window.SakugaFX.version >= 2) { kv2State = 2; kv2Sync(); return; }
          if (typeof window.gnEnsureSakugaVfx === 'function') {
            window.gnEnsureSakugaVfx().then(() => { kv2State = 2; kv2Sync(); }).catch(() => { kv2State = 3; });
            return;
          }
          const s = document.createElement('script');
          s.src = '/game-nostalgia-world/legacy/vendor/sakuga-vfx/core.js?v=242';
          s.onload = () => { kv2State = 2; kv2Sync(); };
          s.onerror = () => { kv2State = 3; };
          document.head.appendChild(s);
        };
        setTimeout(() => (window.requestIdleCallback ? requestIdleCallback(trigger, { timeout: 6000 }) : trigger()), 3600);
      }
      // The v2 core, only while the Sakuga theme is on (null otherwise).
      function kv2() {
        const f = window.SakugaFX;
        return (f && f.version >= 2 && !f.calm && (settings.kuraComp || 'sakuga') !== 'calm') ? f : null;
      }
      const kv2Safe = (fn) => { try { fn(); } catch (_) {} };
      const kv2Ctr = (el) => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2 + scrollX, y: r.top + r.height / 2 + scrollY, w: r.width, h: r.height, r }; };

      // segmented / tabs: the active pill dashes across on afterimages and brakes with dust.
      function kv2Tab(f, prev, b) {
        const y = b.top + b.height / 2 + scrollY, x2 = b.left + b.width / 2 + scrollX;
        if (!prev) return false;
        const x1 = prev.left + prev.width / 2 + scrollX;
        if (Math.abs(x1 - x2) < 10) return false;
        const dir = x2 > x1 ? 1 : -1, h = Math.min(34, b.height);
        f.afterimageDash(x1, x2, y, { w: Math.min(b.width, 118), h, r: h / 2, steps: 0, life: 0.2 });
        f.brakeDust(x2 - dir * b.width * 0.3, y + b.height / 2 - 6, { dir, scale: 0.9, life: 0.24 });
        f.sfx(dir > 0 ? 'shun' : 'kyu', x2 + dir * 14, y - Math.min(44, b.height), { size: 76, rot: -0.1 * dir, life: 0.22 });
        return true;
      }
      // Cape-Whip Accordion (finktheartist/sakuga-vfx/accordion): 5-beat crack open + cape unfold + row cascade + sparkles, & snap shut!
      function kv2CapeWedges(f, cx, topY, botY, hw) {
        const P = f.P;
        const specs = [
          { x: cx - hw,      y: topY + 18, ang: -2.28, len: 46, w: 13 },
          { x: cx - hw - 4,  y: topY + 38, ang: -2.62, len: 30, w: 9 },
          { x: cx + hw,      y: topY + 18, ang: -0.86, len: 46, w: 13 },
          { x: cx + hw + 4,  y: topY + 38, ang: -0.52, len: 30, w: 9 },
          { x: cx - hw * 0.3, y: botY + 10, ang: 2.05, len: 32, w: 10 },
          { x: cx + hw * 0.3, y: botY + 10, ang: 1.09, len: 32, w: 10 },
        ];
        if (typeof f.add === 'function' && typeof f.back === 'function') {
          f.add(0.19, (k, t) => {
            const sc = f.back(f.clamp(t / 0.06)) * (1 - f.inn(f.clamp((k - 0.50) / 0.50)));
            if (sc < 0.08) return;
            const g = f.g;
            for (const s of specs) {
              const ca = Math.cos(s.ang), sa = Math.sin(s.ang), nx = -sa, ny = ca;
              const L = s.len * sc, W = s.w * sc;
              const x1 = s.x + ca * L, y1 = s.y + sa * L;
              g.beginPath();
              g.moveTo(s.x, s.y);
              g.lineTo(x1 + nx * W * 0.5, y1 + ny * W * 0.5);
              g.lineTo(x1 - nx * W * 0.5, y1 - ny * W * 0.5);
              g.closePath();
              g.fillStyle = P.accent;
              g.fill();
            }
          });
        }
      }
      function kv2Fold(f, el, open) {
        const card = el.closest('.set-acc, .gn-misi-item, details') || el.parentElement || el;
        const c = kv2Ctr(el), botY = c.y + c.h / 2;
        const hw = Math.min(138, c.w * 0.44);
        if (open) {
          // Beat 2: Crack Open (twin razor wind spears + seam shards + シュッ!)
          f.windSpear(c.x - 16, botY - 4, { dir: -1, len: hw, thick: 8.5, life: 0.11 });
          f.windSpear(c.x + 16, botY - 4, { dir: 1, len: hw, thick: 8.5, life: 0.11 });
          f.shards(c.x, botY + 4, { n: 3, speed: 105, size: 4.8, dir: Math.PI / 2, arc: 0.9, grav: 240, life: 0.14 });
          f.sfx('shu', c.x - 10, c.y - 38, { size: 84, rot: -0.14, life: 0.11 });

          // Beat 3: Cape-Whip Unfold (twin outward spiral vortices + sculpted theme wedges + バサッ!)
          f.later(95, () => {
            const cc = kv2Ctr(card);
            const bY = Math.max(botY + 56, cc.y + cc.h / 2);
            f.capeVortex(cc.x - Math.min(78, cc.w * 0.30), bY - 6, { dir: -1, scale: 0.96, life: 0.21 });
            f.capeVortex(cc.x + Math.min(78, cc.w * 0.30), bY - 6, { dir: 1, scale: 0.96, life: 0.21 });
            kv2CapeWedges(f, cc.x, cc.y - cc.h / 2, bY, Math.min(126, cc.w * 0.46));
            f.sfx('basa', cc.x + 6, cc.y - cc.h / 2 - 28, { size: 112, rot: -0.06, life: 0.24 });
          });

          // Beat 4: Settle Cascade (side puffs + horizontal speed lines)
          f.later(230, () => {
            const cc = kv2Ctr(card);
            f.puff(cc.x + cc.w * 0.46, cc.y - 10, { size: 8, n: 3, vx: 20, vy: -8, life: 0.22 });
            f.puff(cc.x + cc.w * 0.48, cc.y + cc.h * 0.28, { size: 9, n: 3, vx: 24, vy: 4, life: 0.22 });
            f.lines(cc.x - cc.w * 0.42, cc.y, { n: 4, dir: Math.PI, len: 56, spread: 8, life: 0.16 });
            f.lines(cc.x + cc.w * 0.42, cc.y, { n: 3, dir: 0, len: 48, spread: 8, life: 0.16 });
          });

          // Beat 5: Corner Kira Sparkles
          f.later(380, () => {
            const cc = kv2Ctr(card);
            const x0 = cc.x - cc.w / 2, x1 = cc.x + cc.w / 2, y0 = cc.y - cc.h / 2, y1 = cc.y + cc.h / 2;
            f.kira(x0 - 8, y0 + 8, { r: 12, life: 0.65 });
            f.kira(x1 + 8, y0 + 16, { r: 10, life: 0.60 });
            f.kira(x1 + 8, y1 - 4, { r: 14, life: 0.72 });
          });
        } else {
          // Minimize / Close: smoke ring + ticks + パチン!
          f.donut(c.x, botY + 12, { r: 22, vx: 0, vy: -10, life: 0.56 });
          f.ticks(c.x + hw * 0.85, c.y + 8, { dir: 0, n: 3, r: 6, len: 12, fan: 0.45, life: 0.30 });
          f.sfx('pachin', c.x + 6, botY + 22, { size: 86, rot: -0.06, life: 0.52 });
        }
      }
      // dialog: sky-drop crater slam when a game overlay opens.
      const kv2SlamT = new WeakMap();
      function kv2Slam(ov) {
        const f = kv2(); if (!f) return;
        const t = performance.now(); if (t - (kv2SlamT.get(ov) || 0) < 700) return; kv2SlamT.set(ov, t);
        const card = ov.querySelector('.card, .modal, .sheet') || ov.firstElementChild;
        if (!card) return;
        setTimeout(() => kv2Safe(() => {
          const f2 = kv2(); if (!f2 || ov.classList.contains('hidden')) return;
          const r = card.getBoundingClientRect(); if (r.width < 80) return;
          const cx = r.left + r.width / 2 + scrollX, base = r.bottom + scrollY - 2;
          f2.groundSlamSmoke(cx, base, { halfW: Math.min(122, r.width * 0.46), height: 110, life: 0.4, bolts: true });
          f2.yutaponCubes(r.left + r.width * 0.2 + scrollX, base - 30, { n: 3, speed: 220, size: 11, life: 0.4, grav: 250, spread: 30, dir: -1.85, arc: 1.05, focal: 175 });
          f2.yutaponCubes(r.right - r.width * 0.2 + scrollX, base - 30, { n: 3, speed: 220, size: 11, life: 0.4, grav: 250, spread: 30, dir: -1.29, arc: 1.05, focal: 175 });
          f2.sfx('zudon', cx, r.top + scrollY - 14, { size: 112, rot: -0.06, life: 0.38 });
        }), 90);
      }
      // stepper: when the star balance changes, the digits roll up on lavender afterimages.
      const kv2StarT = new WeakMap();
      function kv2StarRoll(el, prev, next) {
        const f = kv2(); if (!f || !(next > prev)) return;
        const r = el.getBoundingClientRect(); if (r.width < 4 || r.bottom < 0 || r.top > innerHeight) return;
        const t = performance.now(); if (t - (kv2StarT.get(el) || 0) < 600) return; kv2StarT.set(el, t);
        const c = kv2Ctr(el);
        f.afterimageRoll(c.x, c.y - 4, String(prev), String(next), { dir: -1, dist: 64, life: 0.5, font: '900 22px -apple-system, "Segoe UI", system-ui, sans-serif' });
        f.sfx('kacha', c.x + c.w * 0.5 + 26, c.y - 22, { size: 64, rot: 0.14, life: 0.44 });
      }
      // star-rating: each earned star on the result card gets a gleam; 3 stars get the cross nova.
      function kv2EndStars(ov) {
        const stars = Array.from(ov.querySelectorAll('.stars-big .on'));
        stars.forEach((st, i) => setTimeout(() => kv2Safe(() => {
          const f = kv2(); if (!f || ov.classList.contains('hidden')) return;
          const c = kv2Ctr(st);
          f.starNova(c.x, c.y, { r: i === 2 ? 96 : 66, life: 0.34 });
          if (i === stars.length - 1) {
            const row = st.parentElement ? kv2Ctr(st.parentElement) : c;
            if (stars.length >= 3) f.sfx('kiraan', row.x, row.y - 58, { size: 104, rot: -0.08, life: 0.3 });
            else if (stars.length === 2) f.zSlash(row.x, row.y, Math.min(row.w, 150), 42, { life: 0.22 });
          }
        }), 80 + i * 170 + 190));
      }
      // notify-stack: the toast lands in a plume of smoke with a BON and a few cubes.
      const kv2ToastT = new WeakMap();
      function kv2Toast(el) {
        const f = kv2(); if (!f) return;
        const now = performance.now();
        if (now - (kv2ToastT.get(el) || 0) < 160) return;
        kv2ToastT.set(el, now);
        setTimeout(() => kv2Safe(() => {
          const f2 = kv2(); if (!f2 || !el.classList.contains('show')) return;
          const c = kv2Ctr(el); if (c.w < 20) return;
          const ex = c.x + c.w / 2 - 6, ey = c.y + c.h / 2 - 2;
          f2.smokePlume(ex, ey, { ang: -0.78, startR: 4, len: 54, headR: 20, life: 0.3 });
          f2.yutaponCubes(c.x, c.y + 6, { n: 3, speed: 150, size: 8, life: 0.3, grav: 170, spread: Math.min(60, c.w * 0.3), focal: 175 });
          f2.sfx('bon', ex + 10, ey - 38, { size: 72, rot: -0.08, life: 0.3 });
        }), 60);
      }
      // select: katana seam slash when a dropdown value is picked.
      function kv2Select(el) {
        const f = kv2(); if (!f) return;
        const c = kv2Ctr(el);
        f.seamSlash(c.x, c.y + c.h / 2, Math.min(c.w, 260), { life: 0.16 });
        f.shards(c.x - c.w * 0.4, c.y + c.h / 2 + 12, { n: 3, speed: 140, size: 5, dir: -2.4, arc: 1.3, life: 0.16 });
        f.shards(c.x + c.w * 0.4, c.y + c.h / 2 + 4, { n: 3, speed: 150, size: 5, dir: -0.5, arc: 1.3, life: 0.16 });
        f.sfx('shupa', c.x + c.w * 0.2, c.y + c.h / 2 + 44, { size: 86, rot: -0.14, life: 0.16 });
      }
      (function bindKuraV2Fx() {
        // game overlays (pause / result / confirm ...): slam + stars
        const ovObs = new MutationObserver((muts) => {
          for (const m of muts) {
            const el = m.target;
            if (!(el instanceof Element) || !el.classList.contains('overlay')) continue;
            const was = (m.oldValue || '').split(/\s+/).includes('hidden');
            if (was && !el.classList.contains('hidden')) {
              kv2Slam(el);
              if (el.querySelector('.stars-big')) kv2EndStars(el);
            }
          }
        });
        const watch = () => document.querySelectorAll('.overlay').forEach((o) => ovObs.observe(o, { attributes: true, attributeFilter: ['class'], attributeOldValue: true }));
        if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watch); else watch();
        // star balance pills
        const starIds = ['hub-total-stars', 'cap-stars', 'wl-balance'];
        const starObs = new MutationObserver((muts) => {
          for (const m of muts) {
            const el = m.target.nodeType === 3 ? m.target.parentElement : m.target;
            if (!el) continue;
            const next = parseInt(el.textContent, 10);
            const prev = el.__kv2v;
            if (Number.isFinite(next)) el.__kv2v = next;
            if (Number.isFinite(prev) && Number.isFinite(next)) kv2StarRoll(el, prev, next);
          }
        });
        const watchStars = () => {
          document.querySelectorAll(starIds.map((i) => '#' + i).join(',') + ',[id$="-bank-stars"]').forEach((el) => {
            const n = parseInt(el.textContent, 10); if (Number.isFinite(n)) el.__kv2v = n;
            starObs.observe(el, { characterData: true, childList: true, subtree: true });
          });
        };
        if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watchStars); else watchStars();
        // toast & dynamic popups/notifications: observe #toast class changes + global hook + dynamic DOM nodes
        window.__gnTriggerToastFx = (el) => { const target = el || document.getElementById('toast'); if (target) kv2Toast(target); };
        const watchToast = () => {
          const tEl = document.getElementById('toast');
          if (tEl && !tEl._kv2Obs) {
            tEl._kv2Obs = true;
            new MutationObserver((muts) => {
              for (const m of muts) {
                const was = (m.oldValue || '').split(/\s+/).includes('show');
                if (!was && tEl.classList.contains('show')) kv2Toast(tEl);
              }
            }).observe(tEl, { attributes: true, attributeFilter: ['class'], attributeOldValue: true });
          }
          if (document.body && !document.body._kv2PopObs) {
            document.body._kv2PopObs = true;
            new MutationObserver((muts) => {
              for (const m of muts) {
                m.addedNodes.forEach((node) => {
                  if (!(node instanceof Element)) return;
                  if (node.classList.contains('overlay')) {
                    ovObs.observe(node, { attributes: true, attributeFilter: ['class'], attributeOldValue: true });
                    if (!node.classList.contains('hidden')) {
                      kv2Slam(node);
                      if (node.querySelector('.stars-big')) kv2EndStars(node);
                    }
                  } else if (node.matches('#gn-backup-banner, .gn-allclear-banner, .gn-toast, [role="status"], [role="alert"]')) {
                    const f2 = kv2();
                    if (f2) setTimeout(() => kv2Safe(() => {
                      const c = kv2Ctr(node);
                      if (c.w >= 20) {
                        const ex = c.x + c.w / 2 - 6, ey = c.y + c.h / 2 - 2;
                        f2.smokePlume(ex, ey, { ang: -0.78, startR: 4, len: 50, headR: 18, life: 0.3 });
                        f2.yutaponCubes(c.x, c.y + 4, { n: 3, speed: 145, size: 7.5, life: 0.3, grav: 165, spread: Math.min(56, c.w * 0.28), focal: 175 });
                        f2.sfx('bon', ex + 8, ey - 34, { size: 68, rot: -0.08, life: 0.3 });
                      }
                    }), 60);
                  }
                });
              }
            }).observe(document.body, { childList: true, subtree: true });
          }
        };
        if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watchToast); else watchToast();
        const wrap = () => {
          watchToast();
          const fn = window.showToast;
          if (typeof fn !== 'function' || fn.__kv2) return;
          const wrapped = function (...a) { const r = fn.apply(this, a); const el = document.getElementById('toast'); if (el) kv2Toast(el); return r; };
          wrapped.__kv2 = true;
          try { window.showToast = wrapped; } catch (_) {}
        };
        // select + mission accordion
        document.addEventListener('change', (e) => { const t = e.target; if (t instanceof HTMLSelectElement) kv2Safe(() => kv2Select(t)); }, true);
        document.addEventListener('toggle', (e) => { const d = e.target; if (d instanceof HTMLDetailsElement) { const f = kv2(); if (f) { const sum = d.querySelector('summary') || d; kv2Safe(() => kv2Fold(f, sum, d.open)); } } }, true);
        document.addEventListener('click', (e) => {
          const f = kv2(); if (!f) return;
          const row = e.target instanceof Element ? e.target.closest('.gn-misi-item') : null;
          if (!row || e.target.closest('.gn-misi-btn, .gn-misi-gchip')) return;
          const open = !row.classList.contains('is-open');
          const head = row.querySelector('.gn-misi-main') || row;
          kv2Safe(() => kv2Fold(f, head, open));
        }, true);
        window.__kv2WrapToast = wrap;
        if (document.readyState === 'complete') setTimeout(wrap, 0); else window.addEventListener('load', () => setTimeout(wrap, 0), { once: true });
      })();

      (function bindKuraUiFx() {
        const TAP_SEL = 'button:not([disabled]), [role="button"]:not([disabled]), .star-pill, .set-acc-head'; // v67: EVERY clickable button (including locked shop items, search & modal buttons) gets theme VFX
        const WORDS = ['pon', 'kachi', 'zuza', 'pon', 'kachi'];
        let wi = 0, prevTabRect = null;

        function isInsideGameplayView(el) {
          if (!el || el.closest('.overlay')) return false;
          const v = el.closest('.view');
          if (!v || !v.id) return false;
          if (['view-splash', 'view-hub', 'view-levels', 'view-settings'].includes(v.id)) return false;
          if (v.id.endsWith('-menu')) return false;
          return true;
        }

        document.addEventListener('pointerdown', (e) => {
          const t = e.target instanceof Element ? e.target : null;
          const seg = t && t.closest('.kura-seg3, .chapter-tabs, .diff-pills, .seg-tabs, .hub-mode-tabs, .gn-lobby-tabs, .cg-pill-row, .gn-search-tabs, .gn-cap-tabs, .ct-side-pills, .bgm-mood-pills');
          if (seg) prevTabRect = (seg.querySelector('.active, .on') || null)?.getBoundingClientRect() || null;
          const el = t ? t.closest(TAP_SEL) : null;
          if (!el || el.classList.contains('hub-mode-btn') || el.id === 'btn-wl-close' || el.classList.contains('hub-rocket-btn')) return;
          el.classList.remove('sk-pop'); el.classList.add('sk-down');
        }, { passive: true });

        const rel = () => {
          document.querySelectorAll('.sk-down').forEach((el) => {
            el.classList.remove('sk-down'); void el.offsetWidth; el.classList.add('sk-pop');
            setTimeout(() => el.classList.remove('sk-pop'), 380);
          });
        };
        window.addEventListener('pointerup', rel, { passive: true });
        window.addEventListener('pointercancel', rel, { passive: true });

        window.__gnTriggerSelectLevelChapFx = function (targetEl, dir) {
          const comp = settings.kuraComp || 'sakuga';
          if (comp === 'calm' || !targetEl) return;
          const b = targetEl.getBoundingClientRect();
          if (b.width < 10 || b.height < 10) return;
          const d = dir >= 0 ? 1 : -1;
          const cx = b.left + b.width * 0.5;
          const cy = b.top + b.height * 0.5;
          const x1 = cx - d * Math.min(44, b.width * 0.24);
          const x2 = cx + d * Math.min(44, b.width * 0.24);
          if (comp === 'aura' && window.AuraFX) {
            kuraEnsureAura();
            if (kuraAuraVfx) {
              const p = window.__kuraAuraPal || {
                pri: '#b5482b', sec: '#cdb791', light: '#f0b89e', core: '#fffaf0', ink: '#2b2018',
                sparks: ['#b5482b', '#cdb791', '#f0b89e', '#fffaf0']
              };
              kuraSyncAuraHost();
              try {
                const p1 = kuraToHostXY(kuraAuraVfx, x1, cy + 4);
                const p2 = kuraToHostXY(kuraAuraVfx, x2, cy - 4);
                const ps = kuraToHostXY(kuraAuraVfx, x2, cy);
                kuraAuraVfx.slash(p1.x, p1.y, p2.x, p2.y, { dur: 260, bend: -14 * d, width: 9, color: p.pri, midColor: p.sec, coreColor: p.core, inkColor: p.ink });
                kuraAuraVfx.sparks(ps.x, ps.y, { n: 6, speed: 150, size: 3.2, colors: p.sparks, cubeBg: p.ink });
              } catch (_) {}
            }
            return;
          }
          const f = window.SakugaFX;
          if (!f || f.calm) return;
          if (f.version >= 2) {
            try {
              const sy = cy + scrollY;
              const sx1 = x1 + scrollX, sx2 = x2 + scrollX;
              f.afterimageDash(sx1, sx2, sy, { w: Math.min(b.width * 0.62, 112), h: Math.min(28, b.height - 4), r: 12, steps: 0, life: 0.18 });
              f.brakeDust(sx2 - d * 18, sy + b.height * 0.35, { dir: d, scale: 0.78, life: 0.22 });
              f.sfx(d > 0 ? 'shun' : 'kyu', sx2 + d * 8, sy - 26, { size: 62, rot: -0.08 * d, life: 0.2 });
            } catch (_) {}
          }
        };

        document.addEventListener('click', (e) => {
          const comp = settings.kuraComp || 'sakuga';
          if (comp === 'calm') return;
          const el = e.target instanceof Element ? e.target.closest(TAP_SEL) : null;
          if (!el || el.closest('.gn-chap-src')) return;
          const b = el.getBoundingClientRect();
          if (b.width < 2 || b.height < 2) return;
          const inGame = isInsideGameplayView(el);
          if (inGame) { const nowT = performance.now(); if (nowT - (el._gnFxT || 0) < 110) return; el._gnFxT = nowT; }
          const x = e.clientX || (b.left + b.width * 0.5);
          const y = e.clientY || (b.top + b.height * 0.5);
          const isNavCard = el.matches('.polaroid-card, .gn-cap-banner');
          const isPrimary = !inGame && el.matches('.btn-primary, .btn-accent, .cg-start-btn, .pvp-launch-card, .gn-hero-pvp-btn, .party-opt-btn, .polaroid-card, .gn-cap-banner');

          if (comp === 'aura' && window.AuraFX) {
            kuraEnsureAura();
            if (kuraAuraVfx) {
              const p = window.__kuraAuraPal || {
                pri: '#b5482b', sec: '#cdb791', light: '#f0b89e', core: '#fffaf0', ink: '#2b2018',
                sparks: ['#b5482b', '#cdb791', '#f0b89e', '#fffaf0'],
                smoke0: [245, 232, 214], smoke1: [165, 130, 102],
                sfx: { top: '#fffaf0', mid: '#f0b89e', bot: '#b5482b', stroke: '#2b2018', shadow: '#cdb791' }
              };
              kuraAuraVfx.size();
              try {
                if (el.matches('.switch-btn')) {
                  if (el.classList.contains('on')) {
                    kuraAuraVfx.speedLines(b.left - 6, y, b.right, y, { n: 7, spreadY: b.height / 2.2, dur: 260, color: p.pri });
                    kuraAuraVfx.glint(b.right - b.height / 2, y, { r: 20, dur: 260, color: p.sec });
                    kuraAuraVfx.ring(b.right - b.height / 2, y, { r0: 8, r1: 42, dur: 340, color: p.light, outerColor: p.pri, width: 4 });
                  } else {
                    kuraAuraVfx.smoke(b.left + b.height / 2, y, { n: 6, r: 9, spread: 14, rise: 24, dur: 580, rgb0: p.smoke0, rgb1: p.smoke1 });
                  }
                  kuraPlaySfx('pon');
                } else if (el.matches('.kura-seg-btn, .chapter-tab, .diff-pill, .gn-lobby-tab, .hub-mode-btn, .cg-opt-btn, .gn-search-tab, .gn-cap-tab, .ct-side-btn, .bgm-mood-btn')) {
                  const x1 = prevTabRect ? prevTabRect.left + prevTabRect.width / 2 : b.left;
                  const x2 = b.left + b.width / 2;
                  kuraAuraVfx.slash(x1, y + 6, x2, y - 4, { dur: 300, bend: -20, width: 11, color: p.pri, midColor: p.sec, coreColor: p.core, inkColor: p.ink });
                  kuraAuraVfx.sparks(x2, y, { n: 8, speed: 180, size: 3.5, colors: p.sparks, cubeBg: p.ink });
                  kuraPlaySfx('pon');
                } else if (isPrimary) {
                  kuraPlaySfx('don');
                  kuraAuraVfx.impactFrame(x, y, { rMax: Math.min(140, 68 + b.width / 3), spikes: 20, dur: 420, colors: [p.pri, p.sec, p.light, p.core], inkColor: p.ink });
                  kuraAuraVfx.sparks(x, y, { n: 13, speed: 250, colors: p.sparks, cubeBg: p.ink, debris: true });
                  const host = document.getElementById('gn-aura-host');
                  if (host) window.AuraFX.spawnSfx(host, 'ドン!', { x: x + 8, y: Math.max(48, y - 48), palette: p.sfx, size: 34, tilt: -10, dur: 680 });
                } else {
                  kuraPlaySfx('pon');
                  kuraAuraVfx.compressRings(x, y, { hw: Math.min(60, b.width / 2.4), hh: Math.min(22, b.height / 2.2), dur: 300, pri: p.light, sec: p.pri });
                  kuraAuraVfx.sparks(x, y, { n: 7, speed: 170, size: 3.5, colors: p.sparks, cubeBg: p.ink });
                }
              } catch (_) {}
            }
            return;
          }

          const f = window.SakugaFX;
          if (!f || f.calm) return;
          // v88: effects of the newer Sakuga v2 components (only once the v2 core has loaded)
          const v2 = f.version >= 2 ? f : null;
          if (v2) {
            const X = x + scrollX, Y = y + scrollY;
            let done = false;
            try {
              if (el.matches('.kura-seg-btn, .chapter-tab, .diff-pill, .gn-lobby-tab, .hub-mode-btn, .cg-opt-btn, .gn-search-tab, .gn-cap-tab, .ct-side-btn, .bgm-mood-btn')) {
                kuraPlaySfx('pon');
                done = kv2Tab(v2, prevTabRect, b);
              } else if (el.matches('.set-acc-head')) {
                kuraPlaySfx('kachi');
                kv2Fold(v2, el, el.getAttribute('aria-expanded') !== 'true');
                done = true;
              } else if (el.matches('.switch-btn')) {
                kuraPlaySfx('pon');
                if (!el.classList.contains('on')) v2.ignitionFlare(b.right - b.height / 2 + scrollX, b.top + b.height / 2 + scrollY, { r: 46, life: 0.2 });
                else v2.smokeRingWisp(b.left + b.height / 2 + scrollX, b.top + b.height / 2 + scrollY, { r: 16, life: 0.55 });
                done = true;
              } else if (isPrimary) {
                kuraPlaySfx('don');
                if (!isNavCard) v2.impactFlash(X, Y, { r: Math.min(118, 66 + b.width / 4), life: 0.15 });
                v2.yutaponCubes(X, Y, { n: 5, speed: 230, size: 10, life: 0.46, grav: 300, spread: 28 });
                v2.puff(X - b.width * 0.4, Y, { n: 3, size: 10, vx: -34 });
                v2.puff(X + b.width * 0.4, Y, { n: 3, size: 10, vx: 34 });
                const w2 = ['don', 'dogon', 'doon', 'bon', 'kasha'][wi++ % 5];
                v2.sfx(w2, X + 8, Math.max(48, Y - 46), { size: 74, rot: -0.1, life: 0.5 });
                done = true;
              }
            } catch (_) { done = false; }
            if (done) return;
          }
          if (isPrimary) {
            kuraPlaySfx('don');
            f.burst(x, y, { r: 64, spikes: 14, life: 0.38 });
            f.shards(x, y, { n: 8, speed: 210, size: 6.5, arc: 6.28, grav: 310 });
            f.puff(x - b.width * 0.4, y, { n: 3, size: 10, vx: -34 });
            f.puff(x + b.width * 0.4, y, { n: 3, size: 10, vx: 34 });
            const w = WORDS[wi++ % WORDS.length];
            f.sfx(w, x + 8, Math.max(48, y - 46), { size: 74, rot: -0.1, life: 0.72, ...(w === 'zuza' ? f.dotted() : f.hollow()) });
          } else {
            kuraPlaySfx('tick');
            f.ticks(x + 8, y - 8, { n: 3, r: 8, len: 12, dir: -0.9 });
            f.puff(x, y + 4, { n: 3, size: 7, vy: -13, life: 0.52 });
            f.kira(x - 10, y - 12, { r: 6 });
          }
        }, true);


        /* ===================================================================
           V133: AURA CLASH TYPING VFX FOR ALL INPUTS (ACTIVE IN SAKUGA & AURA)
           =================================================================== */
        (function bindKuraTypingFx() {
          if (window.__gnAuraTypingEngineBound) return;
          window.__gnAuraTypingEngineBound = true;
          const TEXT_TYPES = new Set(['', 'text', 'search', 'email', 'url', 'tel', 'password', 'number']);
          const mCv = document.createElement('canvas');
          const mCtx = mCv.getContext('2d');
          let lastSfxAt = 0;

          const isTextBox = (el, e) => {
            if (e && typeof e.composedPath === 'function' && e.composedPath().some((n) => n && n.tagName === 'AURA-INPUT')) return false;
            if (!(el instanceof HTMLElement)) return false;
            if (el.id === 'fb-trap' || el.readOnly || el.disabled) return false;
            if (el.tagName === 'TEXTAREA' || el.isContentEditable) return true;
            if (el.tagName === 'INPUT') {
              const t = (el.getAttribute('type') || el.type || 'text').toLowerCase();
              return TEXT_TYPES.has(t);
            }
            return false;
          };

          const readTextVal = (el) => el.isContentEditable ? String(el.textContent || '') : String(el.value || '');

          const caretPos = (el) => {
            const rect = el.getBoundingClientRect();
            if (el.isContentEditable) {
              try {
                const sel = window.getSelection();
                if (sel && sel.rangeCount > 0) {
                  const r = sel.getRangeAt(0).cloneRange();
                  r.collapse(true);
                  const cr = r.getBoundingClientRect();
                  if (cr && (cr.left || cr.top)) {
                    return { x: cr.left, y: cr.top + (cr.height || 16) * 0.5, rect };
                  }
                }
              } catch (_) {}
              return { x: rect.left + Math.min(rect.width * 0.5, 24), y: rect.top + rect.height * 0.5, rect };
            }
            const cs = getComputedStyle(el);
            const padL = parseFloat(cs.paddingLeft) || 12;
            const padR = parseFloat(cs.paddingRight) || 12;
            const padT = parseFloat(cs.paddingTop) || 8;
            const borL = parseFloat(cs.borderLeftWidth) || 0;
            const borT = parseFloat(cs.borderTopWidth) || 0;
            const val = String(el.value || '');
            let idx = val.length;
            try { if (typeof el.selectionStart === 'number') idx = el.selectionStart; } catch (_) {}
            const shown = el.type === 'password' ? '•'.repeat(idx) : val.slice(0, idx);
            mCtx.font = `${cs.fontStyle || 'normal'} ${cs.fontWeight || '600'} ${cs.fontSize || '15px'} ${cs.fontFamily || 'sans-serif'}`;
            if (el.tagName === 'TEXTAREA') {
              const lines = shown.split('\n');
              const lastLine = lines[lines.length - 1] || '';
              const lineH = parseFloat(cs.lineHeight) || (parseFloat(cs.fontSize) || 14) * 1.35;
              const w = mCtx.measureText(lastLine).width;
              return {
                x: rect.left + borL + padL + Math.max(0, Math.min(rect.width - padL - padR, w - (el.scrollLeft || 0))),
                y: rect.top + borT + padT + Math.max(lineH * 0.4, Math.min(rect.height - padT, (lines.length - 0.5) * lineH - (el.scrollTop || 0))),
                rect
              };
            }
            const w = mCtx.measureText(shown).width;
            return {
              x: rect.left + borL + padL + Math.max(0, Math.min(rect.width - padL - padR - borL * 2, w - (el.scrollLeft || 0))),
              y: rect.top + rect.height * 0.5,
              rect
            };
          };

          const kickBox = (el, cls) => {
            el.classList.remove('aura-inp-focus-pop', 'aura-inp-key-kick');
            void el.offsetWidth;
            el.classList.add(cls);
            clearTimeout(el._gnKickT);
            el._gnKickT = setTimeout(() => el.classList.remove(cls), 180);
          };

          document.addEventListener('focusin', (e) => {
            const el = e.target;
            if (!isTextBox(el, e)) return;
            el._gnPrevLen = readTextVal(el).length;
            el._gnTypeCombo = 0;
            const comp = settings.kuraComp || 'sakuga';
            if (comp === 'calm') return;
            kickBox(el, 'aura-inp-focus-pop');
            const vfx = kuraGetTypingVfx(el);
            if (vfx) {
              const { rect } = caretPos(el);
              const p = window.__kuraAuraPal || { pri: '#b5482b', sec: '#cdb791', light: '#f0b89e', core: '#ffffff', ink: '#2b2018', sparks: ['#b5482b', '#cdb791', '#f0b89e', '#ffffff'] };
              try {
                const s1 = kuraToHostXY(vfx, rect.left - 8, rect.top + rect.height * 0.5);
                const s2 = kuraToHostXY(vfx, rect.left + Math.min(44, rect.width * 0.32), rect.top + rect.height * 0.5);
                const g1 = kuraToHostXY(vfx, rect.right - 8, rect.top + 6);
                vfx.speedLines(s1.x, s1.y, s2.x, s2.y, { n: 5, spreadY: rect.height * 0.36, dur: 220, color: p.pri });
                vfx.glint(g1.x, g1.y, { r: 15, dur: 230, color: p.sec });
              } catch (_) {}
            }
          }, true);

          document.addEventListener('input', (e) => {
            const el = e.target;
            if (!isTextBox(el, e)) return;
            const curLen = readTextVal(el).length;
            const prevLen = typeof el._gnPrevLen === 'number' ? el._gnPrevLen : Math.max(0, curLen - 1);
            el._gnPrevLen = curLen;
            const comp = settings.kuraComp || 'sakuga';
            if (comp === 'calm') return;

            const now = performance.now();
            const isInsert = curLen >= prevLen;
            if (isInsert) {
              el._gnTypeCombo = (now - (el._gnTypeAt || 0) < 1100) ? (el._gnTypeCombo || 0) + 1 : 1;
              el._gnTypeAt = now;
            } else {
              el._gnTypeCombo = 0;
            }

            kickBox(el, 'aura-inp-key-kick');
            if (now - lastSfxAt > 42) {
              lastSfxAt = now;
              kuraPlaySfx('tick');
            }

            const vfx = kuraGetTypingVfx(el);
            if (vfx) {
              const { x, y } = caretPos(el);
              const pt = kuraToHostXY(vfx, x, y);
              const lx = pt.x, ly = pt.y;
              const p = window.__kuraAuraPal || {
                pri: '#b5482b', sec: '#cdb791', light: '#f0b89e', core: '#ffffff', ink: '#2b2018',
                sparks: ['#b5482b', '#cdb791', '#f0b89e', '#ffffff'],
                smoke0: [245, 232, 214], smoke1: [165, 130, 102]
              };
              try {
                if (isInsert) {
                  const combo = el._gnTypeCombo || 1;
                  vfx.sparks(lx, ly, {
                    n: combo % 4 === 0 ? 8 : 5,
                    speed: 145 + Math.min(65, combo * 5),
                    size: 2.9,
                    dur: 280,
                    dir: -Math.PI * 0.45,
                    spread: Math.PI * 1.2,
                    colors: p.sparks,
                    cubeBg: p.ink
                  });
                  vfx.ring(lx, ly, { r0: 3, r1: 20, dur: 210, color: p.light, outerColor: p.pri, width: 2.4 });
                  vfx.glint(lx, ly - 3, { r: 12, dur: 190, color: p.sec, rot: (combo * 0.35) % 1.5 });
                  if (combo % 4 === 0) {
                    vfx.slash(lx - 13, ly + 6, lx + 11, ly - 7, { dur: 200, bend: -11, width: 6.5, color: p.pri, midColor: p.sec, coreColor: p.core, inkColor: p.ink });
                  }
                } else {
                  vfx.smoke(lx, ly, { n: 4, r: 6.5, spread: 10, rise: 16, dur: 350, rgb0: p.smoke0, rgb1: p.smoke1 });
                }
              } catch (_) {}
            }
          }, true);

          document.addEventListener('keydown', (e) => {
            const el = e.target;
            if (e.key !== 'Enter' || !isTextBox(el, e)) return;
            const comp = settings.kuraComp || 'sakuga';
            if (comp === 'calm') return;
            const vfx = kuraGetTypingVfx(el);
            if (vfx) {
              const { x, y, rect } = caretPos(el);
              const pt = kuraToHostXY(vfx, x, y);
              const p = window.__kuraAuraPal || { pri: '#b5482b', sec: '#cdb791', light: '#f0b89e', core: '#ffffff', ink: '#2b2018', sparks: ['#b5482b', '#cdb791', '#f0b89e', '#ffffff'] };
              try {
                vfx.compressRings(pt.x, pt.y, { hw: Math.min(44, rect.width * 0.24), hh: Math.min(15, rect.height * 0.34), dur: 250, pri: p.light, sec: p.pri });
                vfx.sparks(pt.x, pt.y, { n: 9, speed: 200, size: 3.3, dur: 320, colors: p.sparks, cubeBg: p.ink });
              } catch (_) {}
            }
          }, true);
        })();

        document.querySelectorAll('[data-rduo-menu]').forEach(btn => {
          btn.addEventListener('click', () => { sound.unlock(); kuraPlaySfx('kachi'); openPauseMenu(); });
        });

        const bind = (id, fn) => { const el = document.getElementById(id); if (el) el.addEventListener('click', () => { sound.unlock(); kuraPlaySfx('don'); fn(); }); };
        bind('btn-kl-pvp', () => openPartyPicker('kelereng'));
        bind('btn-km-pvp', () => openPartyPicker('karambol'));
        bind('btn-cg-pvp-quick', () => openPartyPicker('congklak'));
        bind('btn-hk-pvp-quick', () => openPartyPicker('hockey'));
        bind('btn-ut-pvp', () => openPartyPicker('ulartangga'));
        bind('btn-so-pvp', () => openPartyPicker('sos'));
        bind('btn-gs-pvp', () => openPartyPicker('gasing'));
      })();

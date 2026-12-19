// Aura Clash UI Core ES Module (MIT License, adapted for Game Nostalgia Kura Theme Engine)
// Bridges to window.AuraFX when present, or creates a standalone VfxCanvas when used independently.

const TAU = Math.PI * 2;
const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function starShape(ctx, x, y, rLong, rShort, rot = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.beginPath();
  ctx.moveTo(0, -rLong);
  ctx.quadraticCurveTo(0, 0, rShort, 0);
  ctx.quadraticCurveTo(0, 0, 0, rLong);
  ctx.quadraticCurveTo(0, 0, -rShort, 0);
  ctx.quadraticCurveTo(0, 0, 0, -rLong);
  ctx.closePath();
  ctx.restore();
}

class StandaloneVfxCanvas {
  constructor(host) {
    this.host = host;
    this.cv = document.createElement('canvas');
    Object.assign(this.cv.style, {
      position: 'fixed',
      inset: '0',
      width: '100vw',
      height: '100vh',
      pointerEvents: 'none',
      zIndex: '2147483001'
    });
    this.cv.setAttribute('aria-hidden', 'true');
    host.appendChild(this.cv);
    this.ctx = this.cv.getContext('2d');
    this.items = [];
    this.dark = false;
    this.dirty = false;
    this.size();
    window.addEventListener('resize', () => this.size(), { passive: true });
    const loop = (now) => {
      this.frame(now);
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
  size() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.max(2, Math.round(window.innerWidth * dpr));
    const h = Math.max(2, Math.round(window.innerHeight * dpr));
    if (this.cv.width !== w || this.cv.height !== h) {
      this.cv.width = w;
      this.cv.height = h;
    }
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  add(item) {
    item.t0 = performance.now() + (item.delay || 0);
    this.items.push(item);
    return item;
  }
  frame(now) {
    if (!this.items.length) {
      if (this.dirty) {
        this.ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        this.dirty = false;
      }
      return;
    }
    this.size();
    this.dirty = true;
    const c = this.ctx;
    c.clearRect(0, 0, window.innerWidth, window.innerHeight);
    this.items = this.items.filter((it) => {
      const p = (now - it.t0) / it.dur;
      if (p >= 1) return false;
      if (p >= 0) {
        c.save();
        it.draw(c, clamp(p, 0, 1), now, this.dark);
        c.restore();
      }
      return true;
    });
  }
  sparks(x, y, { n = 8, speed = 175, dur = 340, colors = ['#b5482b', '#cdb791', '#f0b89e', '#fffaf0'], dir = -Math.PI / 2, spread = Math.PI * 1.4, size = 3.2, gravity = 190 } = {}) {
    const pts = Array.from({ length: n }, (_, i) => {
      const a = dir + rand(-spread / 2, spread / 2);
      const sp = speed * rand(0.45, 1.15);
      return { vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, col: colors[i % colors.length], sz: size * rand(0.7, 1.3) };
    });
    return this.add({
      dur,
      draw(c, p, _, dark) {
        const t = (p * dur) / 1000;
        const m = (1 - Math.exp(-t * 3.6)) / 3.6;
        const s = Math.exp(-t * 3.6);
        const fade = p < 0.55 ? 1 : 1 - (p - 0.55) / 0.45;
        if (dark) c.globalCompositeOperation = 'lighter';
        c.lineCap = 'round';
        for (const q of pts) {
          const px = x + q.vx * m;
          const py = y + q.vy * m + 0.5 * gravity * t * t;
          const lx = px - (q.vx * s) * 0.036;
          const ly = py - (q.vy * s + gravity * t) * 0.036;
          c.strokeStyle = q.col;
          c.globalAlpha = fade * 0.92;
          c.lineWidth = Math.max(0.9, q.sz * (1 - p * 0.45));
          c.beginPath();
          c.moveTo(lx, ly);
          c.lineTo(px, py);
          c.stroke();
          c.strokeStyle = '#ffffff';
          c.globalAlpha = fade;
          c.lineWidth = Math.max(0.6, q.sz * 0.42 * (1 - p * 0.45));
          c.beginPath();
          c.moveTo((lx + px) * 0.5, (ly + py) * 0.5);
          c.lineTo(px, py);
          c.stroke();
        }
      }
    });
  }
  ring(x, y, { r0 = 4, r1 = 26, dur = 250, color = '#f0b89e', outerColor = '#b5482b', width = 3.2 } = {}) {
    return this.add({
      dur,
      draw(c, p, _, dark) {
        const e = 1 - Math.pow(1 - p, 3);
        const r = r0 + (r1 - r0) * e;
        const w = Math.max(0.7, width * (1 - p * 0.85));
        const a = 1 - p * p;
        c.translate(x, y);
        if (dark) c.globalCompositeOperation = 'lighter';
        c.beginPath();
        c.arc(0, 0, r, 0, TAU);
        c.strokeStyle = outerColor;
        c.globalAlpha = a * 0.35;
        c.lineWidth = w * 1.9;
        c.stroke();
        c.strokeStyle = color;
        c.globalAlpha = a * 0.9;
        c.lineWidth = w;
        c.stroke();
        c.strokeStyle = '#ffffff';
        c.globalAlpha = a;
        c.lineWidth = Math.max(0.6, w * 0.38);
        c.stroke();
      }
    });
  }
  glint(x, y, { r = 15, dur = 220, color = '#f0b89e', rot = 0.25 } = {}) {
    return this.add({
      dur,
      draw(c, p, _, dark) {
        const k = p < 0.35 ? p / 0.35 : 1 - (p - 0.35) / 0.65;
        if (dark) c.globalCompositeOperation = 'lighter';
        c.globalAlpha = k * 0.88;
        c.fillStyle = color;
        starShape(c, x, y, r * k * 1.25, r * 0.22 * k, rot + p * 0.35);
        c.fill();
        c.globalAlpha = k;
        c.fillStyle = '#ffffff';
        starShape(c, x, y, r * k * 0.82, r * 0.12 * k, rot + p * 0.35);
        c.fill();
      }
    });
  }
  speedLines(x1, y1, x2, y2, { n = 6, spreadY = 14, dur = 220, color = '#b5482b' } = {}) {
    const streaks = Array.from({ length: n }, () => ({
      oy: rand(-spreadY, spreadY),
      s0: rand(0, 0.25),
      s1: rand(0.75, 1.05),
      w: rand(1.1, 2.2)
    }));
    return this.add({
      dur,
      draw(c, p, _, dark) {
        const a = 1 - p;
        if (dark) c.globalCompositeOperation = 'lighter';
        for (const s of streaks) {
          const t0 = s.s0 + (s.s1 - s.s0) * clamp(p * 0.9, 0, 1);
          const t1 = clamp(s.s1 + p * 0.15, 0, 1.12);
          const ax = x1 + (x2 - x1) * t0;
          const ay = y1 + (y2 - y1) * t0 + s.oy;
          const bx = x1 + (x2 - x1) * t1;
          const by = y1 + (y2 - y1) * t1 + s.oy;
          const g = c.createLinearGradient(ax, ay, bx, by);
          g.addColorStop(0, 'rgba(255,255,255,0)');
          g.addColorStop(0.6, color);
          g.addColorStop(1, '#ffffff');
          c.strokeStyle = g;
          c.globalAlpha = a * 0.88;
          c.lineWidth = s.w * (1 - p * 0.4);
          c.beginPath();
          c.moveTo(ax, ay);
          c.lineTo(bx, by);
          c.stroke();
        }
      }
    });
  }
  slash(x1, y1, x2, y2, { dur = 240, bend = -14, width = 8, color = '#b5482b', midColor = '#cdb791', coreColor = '#ffffff', inkColor = '#2b2018' } = {}) {
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1;
    const cx = mx + (-dy / len) * bend, cy = my + (dx / len) * bend;
    const pt = (t) => { const u = 1 - t; return [u * u * x1 + 2 * u * t * cx + t * t * x2, u * u * y1 + 2 * u * t * cy + t * t * y2]; };
    const nm = (t) => { const px = 2 * (1 - t) * (cx - x1) + 2 * t * (x2 - cx), py = 2 * (1 - t) * (cy - y1) + 2 * t * (y2 - cy), l = Math.hypot(px, py) || 1; return [-py / l, px / l]; };
    const ribbon = (c, a, b, w, fill) => {
      const top = [], bot = [];
      for (let i = 0; i <= 14; i++) {
        const t = a + (b - a) * (i / 14);
        const [px, py] = pt(t);
        const [nx, ny] = nm(t);
        const r = w * Math.pow(Math.sin((i / 14) * Math.PI), 0.72) * 0.5;
        top.push([px + nx * r, py + ny * r]);
        bot.push([px - nx * r, py - ny * r]);
      }
      c.beginPath();
      c.moveTo(top[0][0], top[0][1]);
      for (let i = 1; i < top.length; i++) c.lineTo(top[i][0], top[i][1]);
      for (let i = bot.length - 1; i >= 0; i--) c.lineTo(bot[i][0], bot[i][1]);
      c.closePath();
      c.fillStyle = fill;
      c.fill();
    };
    return this.add({
      dur,
      draw(c, p, _, dark) {
        const t1 = clamp(Math.pow(p * 1.45, 0.55), 0, 1);
        const t0 = clamp((p - 0.16) / 0.84, 0, 1);
        const a = p < 0.6 ? 1 : 1 - (p - 0.6) / 0.4;
        if (t1 - t0 < 0.02) return;
        const w = width * (1 - p * 0.45);
        if (dark) {
          c.globalCompositeOperation = 'lighter';
          c.globalAlpha = a * 0.35;
          ribbon(c, t0, t1, w * 1.9, color);
        } else {
          c.globalAlpha = a * 0.68;
          ribbon(c, t0, t1, w * 1.15, inkColor);
        }
        c.globalAlpha = a * 0.95;
        ribbon(c, t0, t1, w, color);
        c.globalAlpha = a;
        ribbon(c, t0, t1, w * 0.58, midColor);
        ribbon(c, t0, t1, w * 0.28, coreColor);
      }
    });
  }
  smoke(x, y, { n = 5, dur = 420, r = 7, spread = 12, rise = 18 } = {}) {
    const puffs = Array.from({ length: n }, (_, i) => {
      const a = (i / n) * TAU + rand(-0.3, 0.3);
      return { ox: Math.cos(a) * rand(0.2, 1) * spread, oy: Math.sin(a) * rand(0.2, 0.8) * spread * 0.5, vx: Math.cos(a) * rand(12, 32), vy: -rand(rise * 0.5, rise * 1.1), r: r * rand(0.75, 1.3) };
    });
    return this.add({
      dur,
      draw(c, p, _, dark) {
        const t = (p * dur) / 1000;
        const a = p < 0.3 ? p / 0.3 : Math.pow(1 - (p - 0.3) / 0.7, 1.3);
        for (const q of puffs) {
          const px = x + q.ox + q.vx * t * 0.75;
          const py = y + q.oy + q.vy * t;
          const rr = q.r * (0.6 + p * 0.7);
          const g = c.createRadialGradient(px, py, rr * 0.1, px, py, rr);
          g.addColorStop(0, dark ? `rgba(210, 206, 232, ${0.46 * a})` : `rgba(195, 182, 162, ${0.55 * a})`);
          g.addColorStop(1, 'rgba(120, 112, 138, 0)');
          c.fillStyle = g;
          c.beginPath();
          c.arc(px, py, rr, 0, TAU);
          c.fill();
        }
      }
    });
  }
  compressRings(x, y, { hw = 48, hh = 18, dur = 280, pri = '#f0b89e', sec = '#b5482b' } = {}) {
    return this.add({
      dur,
      draw(c, p, _, dark) {
        const k = 1 - Math.pow(p, 1.5);
        const a = Math.sin(p * Math.PI) * 0.75;
        if (a <= 0.01) return;
        c.translate(x, y);
        if (dark) c.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 2; i++) {
          const d = (8 + i * 12) * (0.3 + 0.7 * k);
          c.globalAlpha = a * (1 - i * 0.25);
          c.strokeStyle = i === 0 ? pri : sec;
          c.lineWidth = Math.max(1.1, 2.2 - i * 0.5);
          c.beginPath();
          c.ellipse(0, 0, hw + d, hh + d * 0.85, 0, Math.PI * 0.64, Math.PI * 1.36);
          c.stroke();
          c.beginPath();
          c.ellipse(0, 0, hw + d, hh + d * 0.85, 0, -Math.PI * 0.36, Math.PI * 0.36);
          c.stroke();
        }
      }
    });
  }
}

let sharedVfx = null;
const measureCanvas = document.createElement('canvas');
const measureCtx = measureCanvas.getContext('2d');

export function isCalmMode() {
  try {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return true;
    if (document.documentElement.dataset.comp === 'calm') return true;
    if (typeof window.settings === 'object' && window.settings && window.settings.kuraComp === 'calm') return true;
  } catch (_) {}
  return false;
}

export function getPalette() {
  if (window.__kuraAuraPal) return window.__kuraAuraPal;
  const cs = getComputedStyle(document.documentElement);
  const pri = cs.getPropertyValue('--skp-fill').trim() || '#b5482b';
  const sec = cs.getPropertyValue('--skp-soft').trim() || '#cdb791';
  const ink = cs.getPropertyValue('--pp-line').trim() || '#2b2018';
  return {
    pri,
    sec,
    light: '#f0b89e',
    core: '#ffffff',
    ink,
    sparks: [pri, sec, '#f0b89e', '#ffffff'],
    smoke0: [245, 232, 214],
    smoke1: [165, 130, 102],
    sfx: { top: '#ffffff', mid: '#f0b89e', bot: pri, stroke: ink, shadow: sec }
  };
}

export function getVfxCanvas() {
  const isDark = document.documentElement.dataset.mode === 'dark' || document.body.classList.contains('dark-clubhouse');
  if (window.__gnAuraVfx) {
    window.__gnAuraVfx.dark = isDark;
    return window.__gnAuraVfx;
  }
  if (!sharedVfx && document.body) {
    const host = document.getElementById('gn-aura-host') || document.body;
    if (window.AuraFX && typeof window.AuraFX.VfxCanvas === 'function') {
      sharedVfx = new window.AuraFX.VfxCanvas(host, { z: 2 });
    } else {
      sharedVfx = new StandaloneVfxCanvas(host);
    }
    window.__gnAuraVfx = sharedVfx;
  }
  if (sharedVfx) {
    sharedVfx.dark = isDark;
    if (typeof sharedVfx.size === 'function') sharedVfx.size();
  }
  return sharedVfx;
}

export function measureCaretXY(el) {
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
  const rawVal = String(el.value || '');
  let idx = rawVal.length;
  try { if (typeof el.selectionStart === 'number') idx = el.selectionStart; } catch (_) {}
  const shown = el.type === 'password' ? '•'.repeat(idx) : rawVal.slice(0, idx);

  if (el.tagName === 'TEXTAREA') {
    const lines = shown.split('\n');
    const lastLine = lines[lines.length - 1] || '';
    const lineH = parseFloat(cs.lineHeight) || (parseFloat(cs.fontSize) || 14) * 1.35;
    measureCtx.font = `${cs.fontStyle || 'normal'} ${cs.fontWeight || '600'} ${cs.fontSize || '14px'} ${cs.fontFamily || 'sans-serif'}`;
    const textW = measureCtx.measureText(lastLine).width;
    const x = rect.left + borL + padL + clamp(textW - (el.scrollLeft || 0), 0, Math.max(12, rect.width - padL - padR));
    const y = rect.top + borT + padT + clamp((lines.length - 0.5) * lineH - (el.scrollTop || 0), lineH * 0.4, Math.max(lineH, rect.height - padT));
    return { x, y, rect };
  }

  measureCtx.font = `${cs.fontStyle || 'normal'} ${cs.fontWeight || '600'} ${cs.fontSize || '15px'} ${cs.fontFamily || 'sans-serif'}`;
  const textW = measureCtx.measureText(shown).width;
  const maxInnerW = Math.max(12, rect.width - padL - padR - borL * 2);
  const x = rect.left + borL + padL + clamp(textW - (el.scrollLeft || 0), 0, maxInnerW);
  const y = rect.top + rect.height * 0.5;
  return { x, y, rect };
}

export function triggerAuraTypingEffect(el, kind = 'type', combo = 0) {
  if (!el || isCalmMode()) return;
  const vfx = getVfxCanvas();
  if (!vfx) return;
  const p = getPalette();
  const raw = measureCaretXY(el);
  const hr = (vfx.host && typeof vfx.host.getBoundingClientRect === 'function')
    ? vfx.host.getBoundingClientRect()
    : { left: 0, top: 0, width: 0, height: 0 };
  const sx = (hr.width > 0 && vfx.host && vfx.host.clientWidth > 0) ? (vfx.host.clientWidth / hr.width) : 1;
  const sy = (hr.height > 0 && vfx.host && vfx.host.clientHeight > 0) ? (vfx.host.clientHeight / hr.height) : 1;
  const x = (raw.x - hr.left) * sx;
  const y = (raw.y - hr.top) * sy;
  const rect = {
    left: (raw.rect.left - hr.left) * sx,
    right: (raw.rect.right - hr.left) * sx,
    top: (raw.rect.top - hr.top) * sy,
    bottom: (raw.rect.bottom - hr.top) * sy,
    width: raw.rect.width * sx,
    height: raw.rect.height * sy
  };

  try {
    if (kind === 'focus') {
      vfx.speedLines(rect.left - 8, rect.top + rect.height * 0.5, rect.left + Math.min(46, rect.width * 0.35), rect.top + rect.height * 0.5, {
        n: 5,
        spreadY: rect.height * 0.38,
        dur: 220,
        color: p.pri
      });
      vfx.glint(rect.right - 8, rect.top + 6, { r: 16, dur: 240, color: p.sec });
      vfx.glint(rect.left + 8, rect.bottom - 6, { r: 12, dur: 210, color: p.light, rot: 0.6 });
      return;
    }

    if (kind === 'delete') {
      vfx.smoke(x, y, { n: 4, r: 6.5, spread: 10, rise: 16, dur: 360, rgb0: p.smoke0, rgb1: p.smoke1 });
      return;
    }

    if (kind === 'enter') {
      vfx.compressRings(x, y, { hw: Math.min(46, rect.width * 0.25), hh: Math.min(16, rect.height * 0.35), dur: 260, pri: p.light, sec: p.pri });
      vfx.sparks(x, y, { n: 10, speed: 210, size: 3.4, dur: 340, colors: p.sparks, cubeBg: p.ink });
      vfx.glint(x, y, { r: 18, dur: 240, color: p.sec });
      return;
    }

    // Default: character typed ('type')
    vfx.sparks(x, y, {
      n: combo > 0 && combo % 4 === 0 ? 9 : 6,
      speed: 155 + Math.min(70, combo * 5),
      size: 3.0,
      dur: 300,
      dir: -Math.PI * 0.42,
      spread: Math.PI * 1.25,
      colors: p.sparks,
      cubeBg: p.ink
    });
    vfx.ring(x, y, { r0: 3, r1: 21, dur: 220, color: p.light, outerColor: p.pri, width: 2.6 });
    vfx.glint(x, y - 3, { r: 13, dur: 195, color: p.sec, rot: (combo * 0.35) % 1.5 });

    if (combo > 0 && combo % 4 === 0 && typeof vfx.slash === 'function') {
      vfx.slash(x - 14, y + 7, x + 12, y - 8, {
        dur: 210,
        bend: -12,
        width: 7,
        color: p.pri,
        midColor: p.sec,
        coreColor: p.core,
        inkColor: p.ink
      });
    }
  } catch (_) {}
}

export const AuraCore = {
  isCalmMode,
  getPalette,
  getVfxCanvas,
  measureCaretXY,
  triggerAuraTypingEffect
};

if (typeof window !== "undefined") window.__gnAuraCore = AuraCore;
export default AuraCore;

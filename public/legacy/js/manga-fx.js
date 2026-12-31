(() => {
  'use strict';

  /* =====================================================================
     GAME NOSTALGIA — SHARED MANGA / COMIC VFX ENGINE (v250)
     Hand-inked 3D extruded comic lettering, halftone borders, radial
     speedlines, B&W impact frames, tilted manga strips & 2-panel cut-ins.
     Optional per-game & global toggle (default: ON).
     ===================================================================== */

  const STORAGE_KEY = 'gn_manga_fx_v1';

  const SUPPORTED_GAMES = new Set([
    'catur',
    'beyblade',
    'gearclash',
    'layangan',
    'gasing',
    'billiard',
    'hockey',
    'karambol',
    'kelereng',
    'kaleng',
    'buaya',
    'ulartangga',
    'karung',
    'domino',
    'remi'
  ]);

  function viewToGameId(viewName) {
    if (!viewName) return null;
    if (viewName === 'game') return 'kelereng';
    return SUPPORTED_GAMES.has(viewName) ? viewName : null;
  }

  // Persistent state: { global: true, games: { [id]: boolean } }
  const prefs = { global: true, games: {} };

  function loadPrefs() {
    try {
      const raw = (typeof worldLocal !== 'undefined' ? worldLocal : localStorage).getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (typeof parsed.global === 'boolean') prefs.global = parsed.global;
        if (parsed.games && typeof parsed.games === 'object') prefs.games = Object.assign({}, parsed.games);
      }
    } catch (_) {}
  }

  function savePrefs() {
    try {
      (typeof worldLocal !== 'undefined' ? worldLocal : localStorage).setItem(STORAGE_KEY, JSON.stringify(prefs));
    } catch (_) {}
  }

  loadPrefs();

  function isSupported(gameOrView) {
    const id = viewToGameId(gameOrView) || gameOrView;
    return SUPPORTED_GAMES.has(id);
  }

  function isEnabled(gameOrView) {
    const id = viewToGameId(gameOrView) || gameOrView;
    if (!id) return !!prefs.global;
    if (!SUPPORTED_GAMES.has(id)) return false;
    if (Object.prototype.hasOwnProperty.call(prefs.games, id)) {
      return !!prefs.games[id];
    }
    return !!prefs.global;
  }

  function setGlobal(enabled) {
    prefs.global = !!enabled;
    prefs.games = {};
    savePrefs();
    if (!prefs.global) clearAll();
    syncExternalSettings();
  }

  function setGame(gameOrView, enabled) {
    const id = viewToGameId(gameOrView) || gameOrView;
    if (!SUPPORTED_GAMES.has(id)) return;
    prefs.games[id] = !!enabled;
    savePrefs();
    if (!enabled) clearAll();
    syncExternalSettings();
  }

  function toggleGame(gameOrView) {
    const id = viewToGameId(gameOrView) || gameOrView;
    if (!SUPPORTED_GAMES.has(id)) return false;
    const next = !isEnabled(id);
    setGame(id, next);
    return next;
  }

  function syncExternalSettings() {
    if (typeof window.gnSyncMangaFxUi === 'function') {
      try { window.gnSyncMangaFxUi(); } catch (_) {}
    }
  }

  // ---- Active overlay VFX state (rendered on gnFxCtx) ----
  const state = {
    words: [],
    bursts: [],
    shards: [],
    rings: [],
    impactFrame: null,
    banner: null,
    panel: null,
    speed: { intensity: 0, target: 0, cx: 0.5, cy: 0.5, t: 0, dur: 0, color: '#0a0a0e' },
    halftoneT: 0,
    halftoneMax: 0
  };

  function clearAll() {
    state.words.length = 0;
    state.bursts.length = 0;
    state.shards.length = 0;
    state.rings.length = 0;
    state.impactFrame = null;
    state.banner = null;
    state.panel = null;
    state.speed.intensity = 0;
    state.speed.target = 0;
    state.speed.t = 0;
    state.speed.dur = 0;
    state.halftoneT = 0;
    state.halftoneMax = 0;
  }

  function hasActive() {
    return (
      state.words.length > 0 ||
      state.bursts.length > 0 ||
      state.shards.length > 0 ||
      state.rings.length > 0 ||
      state.impactFrame !== null ||
      state.banner !== null ||
      state.panel !== null ||
      state.speed.intensity > 0.01 ||
      state.halftoneT > 0
    );
  }

  // ---- Cached Ben-Day Halftone Pattern ----
  let _htPatternCanvas = null;
  function getHalftonePattern(ctx) {
    if (!_htPatternCanvas) {
      const c = document.createElement('canvas');
      c.width = 10;
      c.height = 10;
      const g = c.getContext('2d');
      g.fillStyle = 'rgba(10, 10, 14, 0.22)';
      g.beginPath(); g.arc(2.5, 2.5, 1.45, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(7.5, 7.5, 1.45, 0, Math.PI * 2); g.fill();
      _htPatternCanvas = c;
    }
    return ctx.createPattern(_htPatternCanvas, 'repeat');
  }

  let _htEdgeCache = null;
  let _htEdgeW = 0;
  let _htEdgeH = 0;
  function drawHalftoneEdge(ctx, w, h, alpha) {
    if (alpha <= 0.01) return;
    const rw = Math.max(2, Math.round(w * 0.5));
    const rh = Math.max(2, Math.round(h * 0.5));
    if (!_htEdgeCache || _htEdgeW !== rw || _htEdgeH !== rh) {
      _htEdgeW = rw;
      _htEdgeH = rh;
      const oc = document.createElement('canvas');
      oc.width = rw;
      oc.height = rh;
      const g = oc.getContext('2d');
      const step = 6;
      g.fillStyle = '#0c0c12';
      for (let y = 0; y < rh; y += step) {
        const ny = y / rh;
        const dy = Math.min(ny, 1 - ny);
        for (let x = 0; x < rw; x += step) {
          const nx = x / rw;
          const dx = Math.min(nx, 1 - nx);
          const edge = Math.min(dx * 1.15, dy);
          if (edge > 0.22) continue;
          const s = Math.pow(Math.max(0, 1 - edge / 0.22), 1.55);
          const rad = s * (step * 0.42);
          if (rad < 0.4) continue;
          const shift = ((Math.round(y / step)) & 1) ? step * 0.5 : 0;
          g.beginPath();
          g.arc(x + shift, y, rad, 0, Math.PI * 2);
          g.fill();
        }
      }
      _htEdgeCache = oc;
    }
    ctx.save();
    ctx.globalAlpha = Math.min(0.62, alpha);
    ctx.drawImage(_htEdgeCache, 0, 0, w, h);
    ctx.restore();
  }

  // ---- Hand-inked 3D Extruded Comic Lettering (exact Catur style) ----
  function drawComicWord(ctx, text, size, fill, stroke, opts) {
    const o = opts || {};
    const slant = o.slant != null ? o.slant : -0.18;
    const squeezeX = o.squeezeX || 0.86;
    const stretchY = o.stretchY || 1.16;
    const depth = o.depth != null ? o.depth : 5;
    const outlineW = o.outlineW || Math.max(6, size * 0.21);
    const chars = Array.from(String(text || ''));
    if (!chars.length) return;

    ctx.save();
    ctx.transform(squeezeX, 0, slant, stretchY, 0, 0);
    ctx.font = `900 ${Math.round(size)}px GNWMarks,"Avenir Next Condensed", "Arial Narrow", "Bangers", "Impact", "Zen Maru Gothic", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    const widths = chars.map(ch => Math.max(size * 0.34, ctx.measureText(ch).width * 0.94));
    const totalW = widths.reduce((a, b) => a + b, 0);
    let curX = -totalW * 0.5;
    const placements = chars.map((ch, i) => {
      const cw = widths[i];
      const px = curX + cw * 0.5;
      curX += cw;
      const seed = (ch.charCodeAt(0) * 17 + i * 31) % 11;
      const dy = ((seed - 5) / 5) * (size * 0.052);
      const rot = ((seed - 5) / 5) * 0.06;
      const sc = ch === '!' ? 1.14 : (1 + ((seed % 3) - 1) * 0.032);
      return { ch, px, dy, rot, sc };
    });

    // 1) Solid 3D black ink extrusion
    ctx.fillStyle = '#09090c';
    ctx.strokeStyle = '#09090c';
    ctx.lineWidth = outlineW;
    for (let d = depth; d >= 1; d--) {
      for (const p of placements) {
        ctx.save();
        ctx.translate(p.px + d * 1.3, p.dy + d * 1.4);
        ctx.rotate(p.rot);
        ctx.scale(p.sc, p.sc);
        ctx.strokeText(p.ch, 0, 0);
        ctx.fillText(p.ch, 0, 0);
        ctx.restore();
      }
    }

    // 2) Crisp white outer pop rim (optional)
    if (o.whiteHalo) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = outlineW + 3.2;
      for (const p of placements) {
        ctx.save();
        ctx.translate(p.px, p.dy);
        ctx.rotate(p.rot);
        ctx.scale(p.sc, p.sc);
        ctx.strokeText(p.ch, 0, 0);
        ctx.restore();
      }
    }

    // 3) Main black ink outline + vivid fill + top highlight sheen
    for (const p of placements) {
      ctx.save();
      ctx.translate(p.px, p.dy);
      ctx.rotate(p.rot);
      ctx.scale(p.sc, p.sc);
      ctx.strokeStyle = stroke || '#0a0a0e';
      ctx.lineWidth = outlineW;
      ctx.strokeText(p.ch, 0, 0);
      ctx.fillStyle = fill || '#ff2e3b';
      ctx.fillText(p.ch, 0, 0);
      ctx.save();
      ctx.globalAlpha = 0.28;
      ctx.fillStyle = '#ffffff';
      ctx.fillText(p.ch, -0.8, -size * 0.06);
      ctx.restore();
      ctx.restore();
    }

    ctx.restore();
  }

  // ---- Tapered Radial Manga Speedlines ----
  function drawSpeedlines(ctx, w, h, cx, cy, intensity, color) {
    if (intensity <= 0.01) return;
    const maxR = Math.hypot(w, h) * 0.85;
    const innerR = Math.min(w, h) * (0.34 - intensity * 0.08);
    const count = 42;
    ctx.save();
    ctx.fillStyle = color || '#0a0a0e';
    ctx.globalAlpha = Math.min(0.75, intensity * 0.62);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + ((i * 37) % 13) * 0.012;
      const r0 = innerR + ((i * 53) % 7) * 14;
      const halfSpread = (0.008 + ((i * 19) % 5) * 0.004) * (0.7 + intensity * 0.5);
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
      ctx.lineTo(cx + Math.cos(a - halfSpread) * maxR, cy + Math.sin(a - halfSpread) * maxR);
      ctx.lineTo(cx + Math.cos(a + halfSpread) * maxR, cy + Math.sin(a + halfSpread) * maxR);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  // ---- Spiky Manga Starburst Polygon ----
  function drawStarburst(ctx, x, y, rOut, rIn, spikes, fill, stroke, rot) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot || 0);
    ctx.beginPath();
    const step = Math.PI / spikes;
    for (let i = 0; i < spikes * 2; i++) {
      const r = (i % 2 === 0 ? rOut : rIn) * (0.88 + ((i * 29) % 7) * 0.038);
      const a = i * step;
      if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 3.2; ctx.lineJoin = 'miter'; ctx.stroke(); }
    ctx.restore();
  }

  // ---- Stylized Hand-Inked Vector Icons for Manga Strips & 2-Panel Cut-Ins ----
  function drawMangaEmblem(ctx, icon, cx, cy, r, accent) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    const ink = '#0a0a0e';
    const hi = '#ffffff';
    const acc = accent || '#ff2e3b';

    if (icon === 'blade' || icon === 'gear') {
      // Spinning manga beyblade / gear silhouette with motion arcs
      ctx.strokeStyle = ink;
      ctx.lineWidth = 3.2;
      for (let k = 0; k < 2; k++) {
        ctx.beginPath();
        ctx.arc(0, 0, r * (1.15 + k * 0.16), k * 2.1, k * 2.1 + 1.8);
        ctx.stroke();
      }
      ctx.fillStyle = hi;
      ctx.beginPath();
      const teeth = icon === 'gear' ? 8 : 6;
      for (let i = 0; i < teeth * 2; i++) {
        const a = (i / (teeth * 2)) * Math.PI * 2;
        const rr = i % 2 === 0 ? r : r * 0.68;
        if (i === 0) ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
        else ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
      }
      ctx.closePath();
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.fillStyle = acc;
      ctx.beginPath(); ctx.arc(0, 0, r * 0.36, 0, Math.PI * 2); ctx.fill();
      ctx.stroke();
      ctx.fillStyle = ink;
      ctx.beginPath(); ctx.arc(0, 0, r * 0.14, 0, Math.PI * 2); ctx.fill();
    } else if (icon === 'kite') {
      // Diamond kite with snapped/taut string
      ctx.rotate(-0.22);
      ctx.fillStyle = hi;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, -r);
      ctx.lineTo(r * 0.78, -r * 0.12);
      ctx.lineTo(0, r * 0.96);
      ctx.lineTo(-r * 0.78, -r * 0.12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = acc;
      ctx.beginPath();
      ctx.moveTo(0, -r);
      ctx.lineTo(r * 0.78, -r * 0.12);
      ctx.lineTo(0, -r * 0.12);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(0, -r); ctx.lineTo(0, r * 0.96);
      ctx.moveTo(-r * 0.78, -r * 0.12); ctx.lineTo(r * 0.78, -r * 0.12);
      ctx.lineWidth = 2.6;
      ctx.stroke();
    } else if (icon === '8ball' || icon === 'marble' || icon === 'puck') {
      ctx.fillStyle = icon === '8ball' ? ink : acc;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(0, 0, r * 0.88, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = hi;
      ctx.beginPath(); ctx.arc(0, 0, r * 0.42, 0, Math.PI * 2); ctx.fill();
      if (icon === '8ball') {
        ctx.fillStyle = ink;
        ctx.font = `900 ${Math.round(r * 0.58)}px GNWMarks,sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('8', 0, 1);
      }
    } else if (icon === 'crown' || icon === 'queen') {
      ctx.fillStyle = acc;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-r * 0.82, r * 0.52);
      ctx.lineTo(-r * 0.9, -r * 0.35);
      ctx.lineTo(-r * 0.35, r * 0.05);
      ctx.lineTo(0, -r * 0.68);
      ctx.lineTo(r * 0.35, r * 0.05);
      ctx.lineTo(r * 0.9, -r * 0.35);
      ctx.lineTo(r * 0.82, r * 0.52);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (icon === 'snake') {
      ctx.strokeStyle = ink;
      ctx.lineWidth = r * 0.46;
      ctx.beginPath();
      ctx.moveTo(-r * 0.72, r * 0.55);
      ctx.bezierCurveTo(-r * 0.3, -r * 0.8, r * 0.3, r * 0.8, r * 0.68, -r * 0.45);
      ctx.stroke();
      ctx.strokeStyle = acc;
      ctx.lineWidth = r * 0.28;
      ctx.stroke();
      ctx.fillStyle = hi;
      ctx.beginPath(); ctx.arc(r * 0.58, -r * 0.46, r * 0.12, 0, Math.PI * 2); ctx.fill();
    } else if (icon === 'ladder') {
      ctx.rotate(0.24);
      ctx.strokeStyle = ink;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-r * 0.36, -r * 0.88); ctx.lineTo(-r * 0.36, r * 0.88);
      ctx.moveTo(r * 0.36, -r * 0.88); ctx.lineTo(r * 0.36, r * 0.88);
      for (let j = -2; j <= 2; j++) {
        ctx.moveTo(-r * 0.36, j * r * 0.32);
        ctx.lineTo(r * 0.36, j * r * 0.32);
      }
      ctx.stroke();
    } else if (icon === 'card' || icon === 'domino') {
      ctx.rotate(-0.12);
      ctx.fillStyle = hi;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 4;
      ctx.fillRect(-r * 0.56, -r * 0.84, r * 1.12, r * 1.68);
      ctx.strokeRect(-r * 0.56, -r * 0.84, r * 1.12, r * 1.68);
      if (icon === 'domino') {
        ctx.beginPath(); ctx.moveTo(-r * 0.52, 0); ctx.lineTo(r * 0.52, 0); ctx.stroke();
        ctx.fillStyle = acc;
        ctx.beginPath(); ctx.arc(0, -r * 0.42, r * 0.16, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = ink;
        ctx.beginPath(); ctx.arc(0, r * 0.42, r * 0.16, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.fillStyle = acc;
        ctx.beginPath();
        ctx.moveTo(0, -r * 0.38); ctx.lineTo(r * 0.3, 0); ctx.lineTo(0, r * 0.38); ctx.lineTo(-r * 0.3, 0);
        ctx.closePath(); ctx.fill();
      }
    } else {
      // Lightning / impact star emblem
      drawStarburst(ctx, 0, 0, r * 0.92, r * 0.44, 8, acc, ink, 0.2);
    }

    ctx.restore();
  }

  // ---- Tilted Manga Strip Banner (like Catur's SKAK! strip) ----
  function renderBanner(ctx, w, h, b) {
    const k = Math.min(1, b.t / b.dur);
    const enter = Math.min(1, k / 0.14);
    const exit = k > 0.78 ? Math.max(0, 1 - (k - 0.78) / 0.22) : 1;
    const easeIn = 1 - Math.pow(1 - enter, 3);
    const alpha = Math.min(1, enter * 1.6) * exit;
    if (alpha <= 0.01) return;

    const stripH = Math.max(76, Math.min(112, h * 0.145));
    const cy = h * (b.yFrac != null ? b.yFrac : 0.42);
    const slideX = (1 - easeIn) * w * 0.35;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(w * 0.5 + slideX, cy);
    ctx.rotate(-0.085);

    // Paper strip fill
    const stripW = Math.hypot(w, h) * 1.15;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-stripW * 0.5, -stripH * 0.5, stripW, stripH);

    // Halftone overlay inside strip
    ctx.save();
    ctx.beginPath();
    ctx.rect(-stripW * 0.5, -stripH * 0.5, stripW, stripH);
    ctx.clip();
    ctx.fillStyle = getHalftonePattern(ctx);
    ctx.fillRect(-stripW * 0.5, -stripH * 0.5, stripW, stripH);

    // Horizontal comic speedlines inside strip
    ctx.fillStyle = '#0a0a0e';
    ctx.globalAlpha = alpha * 0.22;
    for (let i = 0; i < 12; i++) {
      const ly = -stripH * 0.44 + (i / 11) * stripH * 0.88;
      const lh = (i % 3 === 0) ? 2.6 : 1.2;
      ctx.fillRect(-stripW * 0.5, ly, stripW, lh);
    }
    ctx.restore();

    // Thick black top & bottom ink borders
    ctx.fillStyle = '#0a0a0e';
    ctx.fillRect(-stripW * 0.5, -stripH * 0.5 - 4, stripW, 6.5);
    ctx.fillRect(-stripW * 0.5, stripH * 0.5 - 2.5, stripW, 6.5);

    // Optional left manga emblem
    const hasIcon = !!b.icon;
    const textOffsetX = hasIcon ? Math.min(40, w * 0.09) : 0;
    if (hasIcon) {
      drawMangaEmblem(ctx, b.icon, -Math.min(138, w * 0.32), 0, stripH * 0.34, b.accent || '#ff2e3b');
    }

    // Main comic word
    const wordSize = Math.max(30, Math.min(54, w * 0.105));
    ctx.save();
    ctx.translate(textOffsetX, b.sub ? -6 : 2);
    drawComicWord(ctx, b.text, wordSize, b.color || '#ff2e3b', '#0a0a0e', {
      depth: 5,
      whiteHalo: true
    });
    ctx.restore();

    // Optional punchy subtitle pill
    if (b.sub) {
      ctx.save();
      ctx.font = `900 ${Math.max(11, Math.round(stripH * 0.145))}px GNWMarks,"Zen Maru Gothic", system-ui, sans-serif`;
      const tw = ctx.measureText(b.sub).width;
      const pw = tw + 22;
      const ph = 22;
      const px = textOffsetX - pw * 0.5;
      const py = stripH * 0.5 - ph * 0.5 + 1;
      ctx.fillStyle = '#0a0a0e';
      ctx.fillRect(px - 2, py - 2, pw + 4, ph + 4);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.6;
      ctx.strokeRect(px, py, pw, ph);
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(b.sub, textOffsetX, py + ph * 0.5 + 0.5);
      ctx.restore();
    }

    ctx.restore();
  }

  // ---- Staggered 2-Panel Manga Cut-In (with crisp thick #0a0a0e outlines on BOTH panels!) ----
  function renderSplitPanel(ctx, w, h, p) {
    const k = Math.min(1, p.t / p.dur);
    const exit = k > 0.80 ? Math.max(0, 1 - (k - 0.80) / 0.20) : 1;
    if (exit <= 0.01) return;

    const pad = Math.max(12, Math.min(20, w * 0.04));
    const pw = Math.min(w - pad * 2, 420);
    const ph = Math.min(h * 0.56, 440);
    const x0 = (w - pw) * 0.5;
    const y0 = (h - ph) * 0.44;
    const x1 = x0 + pw;
    const y1 = y0 + ph;
    const midL = y0 + ph * 0.51;
    const midR = y0 + ph * 0.44;
    const gutter = 12;

    const topP = Math.min(1, k / 0.24);
    const botP = Math.max(0, Math.min(1, (k - 0.26) / 0.24));

    ctx.save();
    ctx.globalAlpha = exit;

    // Subtle paper backdrop behind panels
    ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.fillRect(x0 - 8, y0 - 8, pw + 16, ph + 16);

    // Helper to draw a clipped manga panel WITH explicit re-traced thick black border
    function drawPanelBox(pts, slideDx, bgFill, speedColor, icon, accent, label, prog) {
      if (prog <= 0.01) return;
      const ease = 1 - Math.pow(1 - prog, 3);
      const dx = (1 - ease) * slideDx;
      ctx.save();
      ctx.translate(dx, 0);

      // Build panel path
      const trace = () => {
        ctx.beginPath();
        ctx.moveTo(pts[0][0], pts[0][1]);
        for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
        ctx.closePath();
      };

      // 1) Fill & Clip
      trace();
      ctx.fillStyle = bgFill;
      ctx.fill();
      ctx.save();
      ctx.clip();

      const pcx = (pts[0][0] + pts[1][0]) * 0.5;
      const pcy = (pts[0][1] + pts[2][1]) * 0.5;

      // Halftone texture
      ctx.fillStyle = getHalftonePattern(ctx);
      ctx.fillRect(x0 - 10, y0 - 10, pw + 20, ph + 20);

      // Radial speedlines inside panel
      drawSpeedlines(ctx, pw, ph * 0.55, pcx, pcy, 0.65, speedColor);

      // Emblem art
      drawMangaEmblem(ctx, icon, pcx, pcy - 6, Math.min(pw, ph) * 0.145, accent);

      // Label badge
      if (label) {
        ctx.save();
        ctx.translate(pcx, pcy + ph * 0.145);
        drawComicWord(ctx, label, Math.max(20, Math.min(30, pw * 0.08)), accent, '#0a0a0e', {
          depth: 3,
          whiteHalo: true
        });
        ctx.restore();
      }
      ctx.restore();

      // 2) Explicitly re-trace polygon path right before stroking so top panel NEVER loses its outline!
      trace();
      ctx.lineWidth = 5.0;
      ctx.strokeStyle = '#0a0a0e';
      ctx.lineJoin = 'miter';
      ctx.stroke();

      ctx.restore();
    }

    // Top Panel (Attacker / Trigger)
    drawPanelBox(
      [[x0, y0], [x1, y0], [x1, midR - gutter * 0.5], [x0, midL - gutter * 0.5]],
      -pw * 0.38,
      '#ffffff',
      '#0a0a0e',
      p.topIcon || 'blade',
      p.topColor || '#ff2e3b',
      p.topText || '',
      topP
    );

    // Bottom Panel (Target / Result)
    drawPanelBox(
      [[x0, midL + gutter * 0.5], [x1, midR + gutter * 0.5], [x1, y1], [x0, y1]],
      pw * 0.38,
      '#f4f4f7',
      '#1e1e26',
      p.botIcon || 'star',
      p.botColor || '#f59e0b',
      p.botText || '',
      botP
    );

    ctx.restore();
  }

  // ---- Public Trigger API ----
  function word(gameOrView, text, x, y, opts) {
    if (!isEnabled(gameOrView)) return false;
    const o = opts || {};
    const w = window.innerWidth, h = window.innerHeight;
    const px = typeof x === 'number' ? Math.max(54, Math.min(w - 54, x)) : w * 0.5;
    const py = typeof y === 'number' ? Math.max(88, Math.min(h - 92, y)) : h * 0.42;

    state.words.push({
      text: String(text || 'WHAM!'),
      x: px,
      y: py,
      fill: o.color || '#ff2e3b',
      stroke: o.stroke || '#0a0a0e',
      size: o.size || 32,
      rot: o.rot != null ? o.rot : (Math.random() - 0.5) * 0.18,
      t: 0,
      dur: o.dur || 0.78,
      burst: o.burst !== false
    });

    if (o.burst !== false) {
      state.bursts.push({
        x: px,
        y: py,
        r: (o.size || 32) * 1.65,
        fill: o.burstFill || '#ffffff',
        t: 0,
        dur: 0.34,
        rot: Math.random() * Math.PI
      });
    }

    const nShards = o.shards != null ? o.shards : 10;
    for (let i = 0; i < nShards; i++) {
      const a = (i / Math.max(1, nShards)) * Math.PI * 2 + (Math.random() - 0.5) * 0.4;
      const sp = 140 + Math.random() * 240;
      state.shards.push({
        x: px,
        y: py,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        len: 10 + Math.random() * 14,
        wid: 3.5 + Math.random() * 3.5,
        col: i % 3 === 0 ? (o.color || '#ff2e3b') : '#0a0a0e',
        t: 0,
        dur: 0.30 + Math.random() * 0.20
      });
    }

    state.rings.push({
      x: px,
      y: py,
      r0: 14,
      r1: o.ringR || 86,
      col: '#0a0a0e',
      t: 0,
      dur: 0.32
    });
    return true;
  }

  function impact(gameOrView, x, y, opts) {
    if (!isEnabled(gameOrView)) return false;
    const o = opts || {};
    const w = window.innerWidth, h = window.innerHeight;
    const px = typeof x === 'number' ? x : w * 0.5;
    const py = typeof y === 'number' ? y : h * 0.45;
    state.impactFrame = {
      x: px,
      y: py,
      t: 0,
      dur: o.dur || 0.085,
      invert: o.invert !== false
    };
    state.halftoneT = Math.max(state.halftoneT, 0.48);
    state.halftoneMax = Math.max(state.halftoneMax, 0.48);
    speedlines(gameOrView, o.speed || 0.85, px / Math.max(1, w), py / Math.max(1, h), 0.38);
    return true;
  }

  function banner(gameOrView, text, sub, opts) {
    if (!isEnabled(gameOrView)) return false;
    const o = opts || {};
    state.words = state.words.filter(w => w.t >= 0.12);
    state.bursts = state.bursts.filter(b => b.t >= 0.12);
    state.banner = {
      text: String(text || 'KO!!'),
      sub: sub || '',
      color: o.color || '#ff2e3b',
      accent: o.accent || o.color || '#ff2e3b',
      icon: o.icon || null,
      yFrac: o.yFrac != null ? o.yFrac : 0.42,
      t: 0,
      dur: o.dur || 0.92
    };
    state.halftoneT = Math.max(state.halftoneT, 0.55);
    state.halftoneMax = Math.max(state.halftoneMax, 0.55);
    if (o.impact !== false) {
      impact(gameOrView, window.innerWidth * 0.5, window.innerHeight * 0.44, { dur: 0.075, speed: 0.72 });
    }
    return true;
  }

  function panel(gameOrView, opts) {
    if (!isEnabled(gameOrView)) return false;
    const o = opts || {};
    state.words = state.words.filter(w => w.t >= 0.12);
    state.bursts = state.bursts.filter(b => b.t >= 0.12);
    state.panel = {
      topIcon: o.topIcon || 'blade',
      botIcon: o.botIcon || 'star',
      topColor: o.topColor || '#ff2e3b',
      botColor: o.botColor || '#f59e0b',
      topText: o.topText || '',
      botText: o.botText || '',
      t: 0,
      dur: o.dur || 0.78
    };
    state.halftoneT = Math.max(state.halftoneT, 0.65);
    state.halftoneMax = Math.max(state.halftoneMax, 0.65);
    return true;
  }

  function speedlines(gameOrView, intensity, cxFrac, cyFrac, dur) {
    if (!isEnabled(gameOrView)) return false;
    state.speed.target = Math.max(state.speed.target, Math.min(1, intensity || 0.7));
    state.speed.cx = cxFrac != null ? cxFrac : 0.5;
    state.speed.cy = cyFrac != null ? cyFrac : 0.46;
    state.speed.t = 0;
    state.speed.dur = Math.max(state.speed.dur, dur || 0.36);
    return true;
  }

  // ---- Render on gnFxCtx ----
  function render(ctx, w, h, dt, activeView) {
    dt = Math.min(0.05, Math.max(0, dt || 0));
    const gameId = viewToGameId(activeView);
    if (!gameId || !isEnabled(gameId)) {
      if (hasActive()) clearAll();
      return;
    }

    // 1) Halftone edge vignette
    if (state.halftoneT > 0) {
      state.halftoneT = Math.max(0, state.halftoneT - dt);
      const a = state.halftoneMax > 0 ? (state.halftoneT / state.halftoneMax) * 0.52 : 0;
      drawHalftoneEdge(ctx, w, h, a);
    }

    // 2) Speedlines
    if (state.speed.dur > 0) {
      state.speed.t += dt;
      if (state.speed.t >= state.speed.dur) {
        state.speed.dur = 0;
        state.speed.target = 0;
      }
    }
    const spdRate = state.speed.target > state.speed.intensity ? 18 : 6.5;
    state.speed.intensity += (state.speed.target - state.speed.intensity) * Math.min(1, dt * spdRate);
    if (state.speed.intensity > 0.015) {
      drawSpeedlines(ctx, w, h, state.speed.cx * w, state.speed.cy * h, state.speed.intensity, state.speed.color);
    }

    // 3) High-contrast B&W Impact Frame (brief 0.08s flash)
    if (state.impactFrame) {
      const f = state.impactFrame;
      f.t += dt;
      if (f.t >= f.dur) {
        state.impactFrame = null;
      } else {
        const a = Math.max(0, 1 - f.t / f.dur);
        ctx.save();
        ctx.globalAlpha = a * 0.42;
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
        drawSpeedlines(ctx, w, h, f.x, f.y, a * 1.15, '#0a0a0e');
        ctx.restore();
      }
    }

    // 4) Ink shockwave rings
    for (let i = state.rings.length - 1; i >= 0; i--) {
      const rg = state.rings[i];
      rg.t += dt;
      if (rg.t >= rg.dur) { state.rings.splice(i, 1); continue; }
      const k = rg.t / rg.dur;
      const ease = 1 - Math.pow(1 - k, 3);
      const r = rg.r0 + (rg.r1 - rg.r0) * ease;
      ctx.save();
      ctx.globalAlpha = (1 - k) * 0.85;
      ctx.strokeStyle = rg.col;
      ctx.lineWidth = Math.max(1.5, 6 * (1 - k * 0.7));
      ctx.beginPath();
      ctx.arc(rg.x, rg.y, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 5) Comic starbursts behind words
    for (let i = state.bursts.length - 1; i >= 0; i--) {
      const b = state.bursts[i];
      b.t += dt;
      if (b.t >= b.dur) { state.bursts.splice(i, 1); continue; }
      const k = b.t / b.dur;
      const sc = k < 0.25 ? (0.4 + (k / 0.25) * 0.72) : (1.12 - (k - 0.25) * 0.16);
      const alpha = k > 0.65 ? Math.max(0, 1 - (k - 0.65) / 0.35) : 0.92;
      ctx.save();
      ctx.globalAlpha = alpha;
      drawStarburst(ctx, b.x, b.y, b.r * sc, b.r * sc * 0.56, 11, b.fill, '#0a0a0e', b.rot + k * 0.18);
      ctx.restore();
    }

    // 6) Flying manga ink shards (sharp wedges)
    for (let i = state.shards.length - 1; i >= 0; i--) {
      const s = state.shards[i];
      s.t += dt;
      if (s.t >= s.dur) { state.shards.splice(i, 1); continue; }
      const k = s.t / s.dur;
      s.vx *= Math.pow(0.90, dt * 60);
      s.vy *= Math.pow(0.90, dt * 60);
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      const a = Math.atan2(s.vy, s.vx);
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - k);
      ctx.translate(s.x, s.y);
      ctx.rotate(a);
      ctx.fillStyle = s.col;
      ctx.strokeStyle = '#0a0a0e';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(s.len * 0.65, 0);
      ctx.lineTo(-s.len * 0.55, -s.wid * 0.5);
      ctx.lineTo(-s.len * 0.32, 0);
      ctx.lineTo(-s.len * 0.55, s.wid * 0.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // 7) Hand-inked 3D Comic Words
    for (let i = state.words.length - 1; i >= 0; i--) {
      const wd = state.words[i];
      wd.t += dt;
      if (wd.t >= wd.dur) { state.words.splice(i, 1); continue; }
      const k = wd.t / wd.dur;
      const sc = k < 0.14 ? (0.48 + (k / 0.14) * 0.72) : (k < 0.28 ? (1.20 - ((k - 0.14) / 0.14) * 0.20) : 1.0);
      const alpha = k > 0.72 ? Math.max(0, 1 - (k - 0.72) / 0.28) : 1;
      const dy = -26 * Math.pow(k, 0.68);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(wd.x, wd.y + dy);
      ctx.rotate(wd.rot);
      ctx.scale(sc, sc);
      drawComicWord(ctx, wd.text, wd.size, wd.fill, wd.stroke, { depth: 4, whiteHalo: true });
      ctx.restore();
    }

    // 8) 2-Panel Manga Cut-In
    if (state.panel) {
      state.panel.t += dt;
      if (state.panel.t >= state.panel.dur) {
        state.panel = null;
      } else {
        renderSplitPanel(ctx, w, h, state.panel);
      }
    }

    // 9) Tilted Manga Strip Banner
    if (state.banner) {
      state.banner.t += dt;
      if (state.banner.t >= state.banner.dur) {
        state.banner = null;
      } else {
        renderBanner(ctx, w, h, state.banner);
      }
    }
  }

  window.MangaFX = {
    SUPPORTED_GAMES,
    viewToGameId,
    isSupported,
    isEnabled,
    setGlobal,
    setGame,
    toggleGame,
    getGlobal: () => !!prefs.global,
    clearAll,
    hasActive,
    word,
    impact,
    banner,
    panel,
    speedlines,
    drawComicWord,
    drawSpeedlines,
    drawStarburst,
    render
  };
})();

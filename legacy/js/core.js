'use strict';
// Shared state & hook slots populated dynamically when each game script loads
var ar, arActiveChapter, arRender, arResize, arUpdate, bb, bbActiveChapter, bbRender, bbResize, bbUpdate, bt, btActiveChapter, btRender, btResize, btUpdate, btView, by, byActiveChapter, byRender, byResize, byUpdate, cg, cgActiveChapter, cgModeLabel, cgRender, cgResize, cgUpdate, dm, dmActiveChapter, dmHumanCount, dmRender, dmResize, dmSetup, dmUpdate, gl, glActiveChapter, glRender, glResize, glUpdate, gs, gsActiveChapter, gsRender, gsResize, gsUpdate, hk, hkActiveChapter, hkModeLabel, hkRender, hkResize, hkUpdate, km, kmActiveChapter, kmFinishMatch, kmRender, kmResize, kmUpdate, kn, knActiveChapter, knComputeThrow, knLaunchBall, knRender, knResize, knUpdate, knView, kr, krActiveChapter, krFinishMatch, krHopBtn, krRender, krResize, krUpdate, ly, lyActiveChapter, lyRender, lyResize, lyUpdate, renderAirMenu, renderBebekMenu, renderBotolMenu, renderBuayaMenu, renderCongklakMenu, renderDominoMenu, renderGame, renderGasingMenu, renderGelangMenu, renderHockeyMenu, renderKalengMenu, renderKarambolMenu, renderKarungMenu, renderLayanganMenu, renderRemiMenu, renderTutupMenu, renderWadahMenu, resize, rm, rmActiveChapter, rmRender, rmResize, rmSetup, rmUpdate, startAirMatch, startBebekMatch, startBotolMatch, startBuayaMatch, startCongklakMatch, startDominoMatch, startGasingMatch, startGelangMatch, startHockeyMatch, startKalengMatch, startKarambolMatch, startKarungMatch, startLayanganMatch, startLevel, startRemiMatch, startTutupMatch, startWadahMatch, state, tt, ttActiveChapter, ttRender, ttResize, ttUpdate, ttUpdateHud, updateGame, wd, wdActiveChapter, wdRender, wdResize, wdUpdate;
var _gnLoadedGames = new Set();
var _gnLoadingGames = new Map();
window._gnMarkGameReady = function(gid) { _gnLoadedGames.add(gid); };
function gnViewToGameId(name) {
  if (!name) return null;
  if (name === 'levels' || name === 'game') return 'kelereng';
  var base = name.endsWith('Menu') ? name.slice(0, -4) : name;
  var valid = { congklak:1, gasing:1, buaya:1, hockey:1, kaleng:1, gelang:1, botol:1, wadah:1, tutup:1, air:1, layangan:1, karung:1, bebek:1, karambol:1, gimbot:1, ulartangga:1, sos:1, beyblade:1, billiard:1, catur:1, remi:1, domino:1, gearclash:1 };
  return valid[base] ? base : null;
}
// Modules that call helpers exported by another game module: load those first.
var GN_DEPS = { gasing: ['kelereng'], botol: ['kaleng', 'air'], gelang: ['kaleng', 'air'], wadah: ['kaleng'], billiard: ['karambol'], domino: ['remi'], ulartangga: ['sos'] };
var _GN_V14_IDS = { gimbot:1, ulartangga:1, sos:1, beyblade:1, gearclash:1, billiard:1, catur:1 };
var _gnRetryCounts = {};
function _gnIsGameReady(gid) {
  if (!gid) return true;
  if (_GN_V14_IDS[gid]) return (typeof V14_ENGINES !== 'undefined' && Boolean(V14_ENGINES[gid]));
  return _gnLoadedGames.has(gid);
}
function gnEnsureGame(gid, cb) {
  try { if (gid && window.GN_NB && window.GN_NB.preloadGame) window.GN_NB.preloadGame(gid); } catch (_) {}
  if (!gid || _gnIsGameReady(gid)) { if (cb) cb(); return; }
  if (_gnLoadingGames.has(gid)) { if (cb) _gnLoadingGames.get(gid).push(cb); return; }
  var deps = (GN_DEPS[gid] || []).filter(function(d) { return !_gnIsGameReady(d); });
  if (deps.length) {
    var left = deps.length;
    deps.forEach(function(d) { gnEnsureGame(d, function() { if (--left === 0) gnEnsureGame(gid, cb); }); });
    return;
  }
  var q = cb ? [cb] : [];
  _gnLoadingGames.set(gid, q);
  var retryN = _gnRetryCounts[gid] || 0;
  var s = document.createElement('script');
  s.src = 'js/games/' + gid + '.js?v=242' + (retryN > 0 ? '&r=' + Date.now() : '');
  s.async = false;
  s.onload = function() {
    _gnLoadingGames.delete(gid);
    if (_gnIsGameReady(gid)) {
      _gnLoadedGames.add(gid);
      try { window.dispatchEvent(new Event('resize')); } catch (_) {}
      var list = q.slice(); q.length = 0;
      for (var i = 0; i < list.length; i++) { try { list[i](); } catch (err) { console.error(err); } }
    } else if (retryN < 1) {
      if (s.parentNode) s.parentNode.removeChild(s);
      _gnRetryCounts[gid] = retryN + 1;
      var listR = q.slice(); q.length = 0;
      gnEnsureGame(gid, function() {
        for (var j = 0; j < listR.length; j++) { try { listR[j](); } catch (err) { console.error(err); } }
      });
    } else {
      if (s.parentNode) s.parentNode.removeChild(s);
      q.length = 0;
      _gnRetryCounts[gid] = 0;
      if (typeof showToast === 'function') showToast('Gagal muat game, coba tap lagi ya.', 2200);
    }
  };
  s.onerror = function() {
    _gnLoadingGames.delete(gid);
    if (s.parentNode) s.parentNode.removeChild(s);
    q.length = 0;
    _gnRetryCounts[gid] = 0;
    if (typeof showToast === 'function') showToast('Gagal muat game, coba tap lagi ya.', 2000);
  };
  document.body.appendChild(s);
}


      // Global roundRect polyfill for 100% browser / mobile WebView compatibility
      if (typeof CanvasRenderingContext2D !== 'undefined' && !CanvasRenderingContext2D.prototype.roundRect) {
        CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, radii) {
          const r = typeof radii === 'number' ? radii : (Array.isArray(radii) ? radii[0] : 0);
          const rr = Math.max(0, Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2));
          this.moveTo(x + rr, y);
          this.lineTo(x + w - rr, y);
          this.quadraticCurveTo(x + w, y, x + w, y + rr);
          this.lineTo(x + w, y + h - rr);
          this.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
          this.lineTo(x + rr, y + h);
          this.quadraticCurveTo(x, y + h, x, y + h - rr);
          this.lineTo(x, y + rr);
          this.quadraticCurveTo(x, y, x + rr, y);
          this.closePath();
          return this;
        };
      }

      /* =====================================================================
         V33 shared helpers
         ===================================================================== */
      const GN_PROD_HOSTS = ['game-nostalgia.vercel.app', 'gamenostalgia.id', 'www.gamenostalgia.id'];
      const GN_DEV = (() => {
        try {
          if (!/[?&]dev=1\b/.test(location.search)) return false;
          const h = String(location.hostname || '').toLowerCase();
          if (GN_PROD_HOSTS.includes(h)) return false;
          return h === 'localhost' || h === '127.0.0.1' || h === '::1' || h === '[::1]' || h.endsWith('.vercel.app');
        } catch (_) { return false; }
      })();
      // Tester build: the "Unlock Semua Level" switch is visible and kept. Set to false before release.
      // Mode tester otomatis aktif HANYA di alamat preview Vercel (branch dev / preview deploy).
      // Produksi (gamenostalgia.id / game-nostalgia.vercel.app), domain sendiri, dan aplikasi Play Store/App Store selalu mati.
      const GN_TESTER_BUILD = (() => {
        try {
          const h = String(location.hostname || '').toLowerCase();
          return h.endsWith('.vercel.app') && !GN_PROD_HOSTS.includes(h);
        } catch (_) { return false; }
      })();
      // Alamat dev/preview (*.vercel.app): pertahankan kapsul logo #btn-brand-theme-toggle agar selalu bisa diklik untuk ganti Light <-> Dark.
      let gnTailReady = false;
      const gnErrSeen = new Set();
      if (typeof window !== 'undefined' && !window.__gnGlobalErrBound) {
        window.__gnGlobalErrBound = true;
        window.addEventListener('error', function(ev) {
          const msg = String((ev && (ev.message || (ev.error && ev.error.message))) || 'Script error');
          const key = 'err:' + msg + '@' + (ev && ev.filename || '') + ':' + (ev && ev.lineno || 0);
          if (gnErrSeen.has(key)) return;
          gnErrSeen.add(key);
          console.error('[GameNostalgia]', msg, ev && ev.error ? ev.error : '');
        });
        window.addEventListener('unhandledrejection', function(ev) {
          const reason = ev && ev.reason;
          const msg = String((reason && (reason.message || reason.name)) || reason || 'Unhandled rejection');
          const key = 'rej:' + msg;
          if (gnErrSeen.has(key)) return;
          gnErrSeen.add(key);
          console.error('[GameNostalgia] Unhandled rejection:', reason);
        });
      }
      // Run one game's update; a thrown error is logged once and the frame still renders.
      // v46: wind is shown as drifting streaks (direction + strength), not as a number badge
      const gnWindState = new Map();
      function gnWindFx(c, key, w, h, wind, norm, opt) {
        const o = opt || {};
        const s = Math.max(0, Math.min(1, Math.abs(wind) / (norm || 1)));
        let st = gnWindState.get(key);
        const now = performance.now() / 1000;
        if (!st) { st = { t: now, parts: [] }; gnWindState.set(key, st); }
        const dt = Math.min(0.05, Math.max(0, now - st.t)); st.t = now;
        if (s < 0.02) { st.parts.length = 0; return; }
        const dir = wind >= 0 ? 1 : -1;
        const y0 = o.top != null ? o.top : h * 0.12, y1 = o.bottom != null ? o.bottom : h * 0.82;
        const want = Math.round(6 + s * 22);
        while (st.parts.length < want) {
          st.parts.push({ x: Math.random() * w, y: y0 + Math.random() * (y1 - y0), len: 26 + Math.random() * 46, ph: Math.random() * 6.28, sp: 0.7 + Math.random() * 0.6, leaf: Math.random() < 0.18 });
        }
        if (st.parts.length > want) st.parts.length = want;
        const speed = 90 + s * 380;
        c.save();
        c.lineCap = 'round';
        for (const p of st.parts) {
          p.x += dir * speed * p.sp * dt; p.ph += dt * (2 + s * 3);
          const wob = Math.sin(p.ph) * (4 + s * 6);
          if (dir > 0 && p.x - p.len > w) { p.x = -10; p.y = y0 + Math.random() * (y1 - y0); }
          if (dir < 0 && p.x + p.len < 0) { p.x = w + 10; p.y = y0 + Math.random() * (y1 - y0); }
          const a = (0.10 + s * 0.30) * (o.alpha || 1);
          if (p.leaf) {
            c.save(); c.translate(p.x, p.y + wob); c.rotate(p.ph * 1.7);
            c.fillStyle = `rgba(150, 196, 96, ${Math.min(0.85, a * 2.2)})`;
            c.beginPath(); c.ellipse(0, 0, 4.5, 2.2, 0, 0, Math.PI * 2); c.fill();
            c.restore();
          } else {
            const g = c.createLinearGradient(p.x, 0, p.x - dir * p.len, 0);
            g.addColorStop(0, `rgba(255, 255, 255, ${a})`); g.addColorStop(1, 'rgba(255, 255, 255, 0)');
            c.strokeStyle = g; c.lineWidth = 1.4 + s * 1.4;
            c.beginPath();
            c.moveTo(p.x, p.y + wob);
            c.quadraticCurveTo(p.x - dir * p.len * 0.5, p.y + wob - 5 - s * 6, p.x - dir * p.len, p.y + wob);
            c.stroke();
          }
        }
        c.restore();
      }
      window.gnWindFx = gnWindFx;
      // v45: theme colours for canvas-drawn UI (banners, hint pills)
      function getTargetDpr() {
        const nativeDpr = Math.min(window.devicePixelRatio || 1, 2.5);
        if (settings.resolution === 1) return Math.max(0.75, nativeDpr * 0.55);
        if (settings.resolution === 2) return Math.min(1.25, nativeDpr);
        return nativeDpr;
      }

      function gnTh() { return window.__gnTh || { card: '#ffffff', line: '#1d1a4a', ink: '#1d1a4a', dim: '#7570a3', fill: '#8f8df7', on: '#ffffff', tint: '#eeedff' }; }
      function gnThPill(c, x, y, w, h, r, stroke) {
        const t = gnTh();
        c.save(); c.globalAlpha = 0.92; c.fillStyle = t.card;
        c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); c.restore();
        c.strokeStyle = stroke || t.line; c.lineWidth = 2;
        c.beginPath(); c.roundRect(x, y, w, h, r); c.stroke();
        return t;
      }
      window.gnTh = gnTh; window.gnThPill = gnThPill;
      function gnSafeStep(fn, dt) {
        try { fn(dt); }
        catch (err) {
          const key = String(err && err.message || err);
          if (!gnErrSeen.has(key)) { gnErrSeen.add(key); console.error('[Game Nostalgia] update error:', err); }
        }
      }

      /* =====================================================================
         V33 GNBall: real 3D rolling-sphere renderer (shared by Kelereng,
         Billiard, Lempar Kaleng & Lempar Ping Pong). Each ball keeps a 3x3
         orientation matrix that is rotated by the distance it rolls
         (angle = distance / radius, axis = up x direction), and every pixel
         is shaded from the rotated sphere texture + a fixed top-left light.
         ===================================================================== */
      const GNBall = (() => {
        const LX = -0.42, LY = -0.58, LZ = 0.70;
        const LL = Math.hypot(LX, LY, LZ);
        const lx = LX / LL, ly = LY / LL, lz = LZ / LL;
        const hl = Math.hypot(lx, ly, lz + 1);
        const hx = lx / hl, hy = ly / hl, hz = (lz + 1) / hl;
        const geoCache = new Map();
        const MAX_PX = 96;

        function ident() { return [1, 0, 0, 0, 1, 0, 0, 0, 1]; }
        function rotate(m, ax, ay, az, ang) {
          const c = Math.cos(ang), s = Math.sin(ang), t = 1 - c;
          const r00 = t * ax * ax + c, r01 = t * ax * ay - s * az, r02 = t * ax * az + s * ay;
          const r10 = t * ax * ay + s * az, r11 = t * ay * ay + c, r12 = t * ay * az - s * ax;
          const r20 = t * ax * az - s * ay, r21 = t * ay * az + s * ax, r22 = t * az * az + c;
          const a = m.slice();
          m[0] = r00 * a[0] + r01 * a[3] + r02 * a[6]; m[1] = r00 * a[1] + r01 * a[4] + r02 * a[7]; m[2] = r00 * a[2] + r01 * a[5] + r02 * a[8];
          m[3] = r10 * a[0] + r11 * a[3] + r12 * a[6]; m[4] = r10 * a[1] + r11 * a[4] + r12 * a[7]; m[5] = r10 * a[2] + r11 * a[5] + r12 * a[8];
          m[6] = r20 * a[0] + r21 * a[3] + r22 * a[6]; m[7] = r20 * a[1] + r21 * a[4] + r22 * a[7]; m[8] = r20 * a[2] + r21 * a[5] + r22 * a[8];
          return m;
        }
        function orthonormalize(m) {
          let n = Math.hypot(m[0], m[3], m[6]) || 1; m[0] /= n; m[3] /= n; m[6] /= n;
          let d = m[0] * m[1] + m[3] * m[4] + m[6] * m[7];
          m[1] -= d * m[0]; m[4] -= d * m[3]; m[7] -= d * m[6];
          n = Math.hypot(m[1], m[4], m[7]) || 1; m[1] /= n; m[4] /= n; m[7] /= n;
          m[2] = m[3] * m[7] - m[6] * m[4]; m[5] = m[6] * m[1] - m[0] * m[7]; m[8] = m[0] * m[4] - m[3] * m[1];
        }
        function seeded(seed) {
          const m = ident();
          const a = (seed * 12.9898) % 6.283, b = (seed * 78.233) % 6.283, c = (seed * 37.719) % 6.283;
          rotate(m, 1, 0, 0, a); rotate(m, 0, 1, 0, b); rotate(m, 0, 0, 1, c);
          return m;
        }
        // Make sure an object carries its own orientation state
        function ensure(o, seed) {
          if (!o._ori) { o._ori = seeded(seed !== undefined ? seed : Math.random() * 1000); o._oriVer = 1; o._skid = 0; o._rc = 0; o._acc = 0; }
          return o;
        }
        // Roll an object by a screen-space displacement (dx, dy) on the floor plane.
        // While a ball is "skidding" (just struck) only part of the travel turns into spin.
        function roll(o, dx, dy, r) {
          ensure(o);
          const d = Math.hypot(dx, dy);
          if (d < 1e-5 || !(r > 0)) return;
          if (d > r * 8) return; // teleport / respawn, not a roll
          const k = 1 - (o._skid || 0);
          if (k <= 0.001) return;
          const ang = (d / r) * k;
          rotate(o._ori, -dy / d, dx / d, 0, ang);
          o._acc = (o._acc || 0) + ang;
          if (++o._rc > 40) { o._rc = 0; orthonormalize(o._ori); }
        }
        function decaySkid(o, dt, tau = 0.22) {
          if (o && o._skid > 0) o._skid = Math.max(0, o._skid - dt / tau);
        }
        function setSkid(o, v) { ensure(o); o._skid = Math.max(o._skid || 0, v); }
        function spinOri(angle, tilt = 0.35, yaw = 0) {
          const m = ident();
          rotate(m, 0, 0, 1, yaw);
          rotate(m, 0, 1, 0, tilt);
          rotate(m, 1, 0, 0, angle);
          return m;
        }

        // Precomputed per-size geometry: normals, coverage and light terms (screen space)
        function geo(S) {
          let g = geoCache.get(S);
          if (g) return g;
          const n = S * S, half = S / 2, pr = half - 1;
          g = { S, pr, idx: [], nx: [], ny: [], nz: [], cov: [], dif: [], spc: [], fre: [], bnc: [] };
          for (let j = 0; j < S; j++) {
            for (let i = 0; i < S; i++) {
              const x = (i + 0.5 - half) / pr, y = (j + 0.5 - half) / pr;
              const rr = x * x + y * y;
              const dist = Math.sqrt(rr) * pr;
              const cov = Math.max(0, Math.min(1, pr - dist + 0.5));
              if (cov <= 0) continue;
              const cx = rr > 1 ? x / Math.sqrt(rr) : x, cy = rr > 1 ? y / Math.sqrt(rr) : y;
              const z = Math.sqrt(Math.max(0, 1 - cx * cx - cy * cy));
              g.idx.push(j * S + i); g.nx.push(cx); g.ny.push(cy); g.nz.push(z); g.cov.push(cov);
              g.dif.push(Math.max(0, cx * lx + cy * ly + z * lz));
              g.spc.push(Math.max(0, cx * hx + cy * hy + z * hz));
              g.fre.push(Math.pow(1 - z, 2.2));
              g.bnc.push(Math.max(0, cx * 0.5 + cy * 0.62 - z * 0.15));
            }
          }
          for (const k of ['idx', 'nx', 'ny', 'nz', 'cov', 'dif', 'spc', 'fre', 'bnc']) g[k] = k === 'idx' ? Int32Array.from(g[k]) : Float32Array.from(g[k]);
          const cnt = g.idx.length;
          const L = (fn) => { const a = new Float32Array(cnt); for (let k = 0; k < cnt; k++) a[k] = fn(g.dif[k], g.spc[k], g.fre[k], g.bnc[k], g.nz[k], g.ny[k]); return a; };
          g.poolMul = L((d, sp, fr, bn) => (0.28 + 0.86 * d + bn * 0.12) * (1 - fr * 0.35));
          g.poolAdd = L((d, sp) => (Math.pow(sp, 80) * 1.15 + Math.pow(sp, 10) * 0.16) * 255);
          g.ppMul = L((d, sp, fr, bn) => (0.42 + 0.68 * d + bn * 0.12) * (1 - fr * 0.35));
          g.ppAdd = L((d, sp) => Math.pow(sp, 22) * 0.32 * 255);
          g.clMul = L((d, sp, fr, bn) => (0.36 + 0.74 * d + bn * 0.12) * (1 - fr * 0.35));
          g.clAdd = L((d, sp) => Math.pow(sp, 6) * 0.05 * 255);
          g.mLit = L((d) => 0.88 + 0.18 * d);
          g.mFre = L((d, sp, fr, bn, z) => Math.pow(1 - z, 1.95));
          g.mFreE = L((d, sp, fr, bn, z) => Math.pow(1 - z, 4.0));
          g.mCau = L((d, sp, fr, bn, z) => Math.pow(bn, 2.4) * (0.45 + 0.55 * (1 - z)));
          // Precompute crisp Polaroid glass window crescent, glint dot, inner refraction ring, and dark outer silhouette rim
          g.mSpec = new Float32Array(cnt);
          g.mRing = new Float32Array(cnt);
          g.mRimT = new Float32Array(cnt);
          for (let k = 0; k < cnt; k++) {
            const cx = g.nx[k], cy = g.ny[k], cz = g.nz[k];
            const rn = Math.sqrt(cx * cx + cy * cy);
            const dx1 = (cx + 0.34) * 1.12, dy1 = (cy + 0.36) * 1.38;
            const u1 = dx1 * 0.78 - dy1 * 0.62, v1 = dx1 * 0.62 + dy1 * 0.78;
            const dWin = Math.hypot(u1 / 0.25, v1 / 0.155);
            const winHi = Math.pow(Math.max(0, Math.min(1, (1 - dWin) * 3.0)), 1.35);
            const dDot = Math.hypot((cx + 0.08) / 0.085, (cy + 0.55) / 0.062);
            const dotHi = Math.max(0, Math.min(1, (1 - dDot) * 2.8));
            const arcDir = Math.max(0, cx * 0.55 + cy * 0.58);
            const rimGlint = Math.pow(arcDir, 3.6) * Math.max(0, Math.min(1, (rn - 0.70) / 0.18)) * (1 - Math.max(0, (rn - 0.92) / 0.08));
            g.mSpec[k] = Math.min(1, winHi * 0.94 + dotHi * 0.86 + Math.pow(g.spc[k], 64) * 0.50 + rimGlint * 0.58);
            g.mRing[k] = Math.max(0, 1 - Math.abs(rn - 0.80) / 0.12) * (0.34 + 0.44 * Math.max(0, -cx * 0.4 - cy * 0.5 + 0.35));
            g.mRimT[k] = rn > 0.875 ? Math.min(1, (rn - 0.875) / 0.115) : 0;
          }
          g.stSky = L((d, sp, fr, bn, z, y) => 0.5 - y * z);
          g.stShine = L((d, sp) => Math.pow(sp, 30) * 255);
          geoCache.set(S, g);
          return g;
        }

        function parseCol(c) {
          if (Array.isArray(c)) return c;
          const s = String(c || '#888').trim();
          if (s[0] === '#') {
            const h = s.length === 4 ? s.slice(1).split('').map(x => x + x).join('') : s.slice(1, 7);
            const v = parseInt(h, 16);
            return [(v >> 16) & 255, (v >> 8) & 255, v & 255, 1];
          }
          const m = s.match(/rgba?\(([^)]+)\)/);
          if (m) { const p = m[1].split(',').map(Number); return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1]; }
          return [136, 136, 136, 1];
        }

        // Billiard number disc textures (white circle + digit), sampled in polar space
        const numTex = new Map();
        function getNumTex(num) {
          let t = numTex.get(num);
          if (t) return t;
          const N = 48, cv = document.createElement('canvas'); cv.width = N; cv.height = N;
          const cx = cv.getContext('2d');
          cx.fillStyle = '#000'; cx.fillRect(0, 0, N, N);
          cx.fillStyle = '#fff';
          cx.font = `800 ${num >= 10 ? 25 : 30}px "Zen Maru Gothic", "Trebuchet MS", sans-serif`;
          cx.textAlign = 'center'; cx.textBaseline = 'middle';
          cx.fillText(String(num), N / 2, N / 2 + 1.5);
          if (num === 6 || num === 9) { cx.fillRect(N / 2 - 6, N / 2 + 13, 12, 2.5); }
          const d = cx.getImageData(0, 0, N, N).data, a = new Float32Array(N * N);
          for (let i = 0; i < N * N; i++) a[i] = d[i * 4] / 255;
          t = { N, a };
          numTex.set(num, t);
          return t;
        }

        const tmp = [0, 0, 0, 0];

        // --- Materials ---------------------------------------------------------
        // Each texture fills out[0..3] = r,g,b,alpha from the LOCAL point (px,py,pz),
        // given world point (wx,wy,wz) and orientation m for volumetric effects.
        function texPool(out, px, py, pz, ball) {
          const base = ball._rgb;
          let r = base[0], g = base[1], b = base[2];
          if (ball.num === 0) {
            r = 246; g = 243; b = 234;
            const ax = Math.abs(px), ay = Math.abs(py), az = Math.abs(pz);
            const mx = ax > ay ? (ax > az ? ax : az) : (ay > az ? ay : az);
            if (mx > 0.988) { const e = Math.min(1, (mx - 0.988) / 0.004); r += (186 - r) * e; g += (40 - g) * e; b += (44 - b) * e; }
          } else {
            if (ball.stripe) {
              const ax = Math.abs(px);
              const e = Math.max(0, Math.min(1, (ax - 0.52) / 0.038));
              r = r + (246 - r) * e; g = g + (243 - g) * e; b = b + (234 - b) * e;
            }
            const az = Math.abs(pz);
            if (az > 0.855) {
              const R0 = 0.50;
              const sgn = pz > 0 ? 1 : -1;
              const u = (px * sgn) / R0, v = py / R0;
              const rho = Math.sqrt(u * u + v * v);
              const edge = Math.max(0, Math.min(1, (1 - rho) / 0.10));
              if (edge > 0) {
                let ink = 0;
                const t = ball._num;
                if (rho < 0.98) {
                  const ix = Math.max(0, Math.min(t.N - 1, ((u * 1.05 + 1) * 0.5 * t.N) | 0));
                  const iy = Math.max(0, Math.min(t.N - 1, ((v * 1.05 + 1) * 0.5 * t.N) | 0));
                  ink = t.a[iy * t.N + ix];
                }
                const wr = 246 - 224 * ink, wg = 243 - 224 * ink, wb = 234 - 216 * ink;
                r += (wr - r) * edge; g += (wg - g) * edge; b += (wb - b) * edge;
              }
            }
          }
          out[0] = r; out[1] = g; out[2] = b; out[3] = 1;
        }

        function texCloth(out, px, py, pz, ball) {
          const a = ball._rgb, b2 = ball._rgb2, s = ball._rgb3;
          // patchwork: alternate patches by octant, sewn seams along the 3 great circles
          if (ball._tennis) {
            // felt with the classic curved seam (saddle surface cut through the sphere)
            let r = a[0], g = a[1], b = a[2];
            const f = Math.abs(pz - 0.9 * (px * px - py * py));
            if (f < 0.07) { const e = Math.max(0, Math.min(1, (0.07 - f) / 0.03)); r += (s[0] - r) * e; g += (s[1] - g) * e; b += (s[2] - b) * e; }
            out[0] = r; out[1] = g; out[2] = b; out[3] = 1;
            return;
          }
          const oct = (px > 0 ? 1 : 0) ^ (py > 0 ? 1 : 0) ^ (pz > 0 ? 1 : 0);
          let r = oct ? a[0] : b2[0], g = oct ? a[1] : b2[1], b = oct ? a[2] : b2[2];
          const sm = Math.min(Math.abs(px), Math.abs(py), Math.abs(pz));
          if (sm < 0.075) { const e = Math.max(0, Math.min(1, (0.075 - sm) / 0.03)); r += (s[0] - r) * e; g += (s[1] - g) * e; b += (s[2] - b) * e; }
          out[0] = r; out[1] = g; out[2] = b; out[3] = 1;
        }

        function texPingPong(out, px, py, pz, ball) {
          const a = ball._rgb;
          let r = a[0], g = a[1], b = a[2];
          if (ball._stripe) {
            const ax = Math.abs(px);
            if (ax < 0.3) { const e = Math.max(0, Math.min(1, (0.3 - ax) / 0.04)); const s = ball._stripe; r += (s[0] - r) * e; g += (s[1] - g) * e; b += (s[2] - b) * e; }
          }
          if (ball._mark && pz > 0.72) {
            const u = px / 0.52, v = py / 0.52, rho = Math.sqrt(u * u + v * v);
            const th = Math.atan2(v, u);
            const starR = 0.42 + 0.3 * Math.cos(5 * th + 1.57);
            if (rho < starR) { const m = ball._mark; r = m[0]; g = m[1]; b = m[2]; }
          }
          out[0] = r; out[1] = g; out[2] = b; out[3] = 1;
        }

        // V34 Polaroid Glass Marble: crystal-clear refracted sphere + silky 3D twisted S-curved cat's-eye ribbon!
        function texMarble(out, px, py, pz, ball, wx, wy, wz, m) {
          const P = ball._pal;
          const sw = P._sw;
          const nCol = sw.length;
          const SPAN = 0.80, TWIST = 0.54;

          // Snell-approximated refracted view ray inside glass lens (magnifies & gently curves inner ribbon)
          const rx = -wx * 0.30, ry = -wy * 0.30;
          const rz = -Math.sqrt(Math.max(0.1, 1 - rx * rx - ry * ry));

          // Transform ray origin (px,py,pz) & direction into marble local space
          const dx = m[0] * rx + m[3] * ry + m[6] * rz;
          const dy = m[1] * rx + m[4] * ry + m[7] * rz;
          const dz = m[2] * rx + m[5] * ry + m[8] * rz;

          const sMax = -2 * (px * dx + py * dy + pz * dz);
          const sMid = sMax * 0.5;
          const sMin = sMax * 0.04, sLim = sMax * 0.96;

          // Smooth initial guess from flat center plane, blending cleanly toward sMid when edge-on
          let s = sMid;
          const adz = Math.abs(dz);
          if (adz > 0.08) {
            const sPlane = Math.max(sMin, Math.min(sLim, -pz / dz));
            const blend = Math.min(1, (adz - 0.08) / 0.16);
            s = sMid + (sPlane - sMid) * blend;
          }

          // 3 fast Newton-secant steps to hit the twisted S-ribbon surface cleanly (zero stair-stepping!)
          for (let it = 0; it < 3; it++) {
            const qx = px + s * dx, qy = py + s * dy, qz = pz + s * dz;
            const u0 = qy / SPAN, tw0 = u0 * TWIST;
            const fv = qx * Math.sin(tw0) + qz * Math.cos(tw0) - 0.042 * Math.sin(u0 * 3.14159);
            const eps = 0.02;
            const qx2 = qx + eps * dx, qy2 = qy + eps * dy, qz2 = qz + eps * dz;
            const u2 = qy2 / SPAN, tw2 = u2 * TWIST;
            const fv2 = qx2 * Math.sin(tw2) + qz2 * Math.cos(tw2) - 0.042 * Math.sin(u2 * 3.14159);
            const df = (fv2 - fv) / eps;
            if (Math.abs(df) > 0.09) {
              s -= fv / df;
              if (s < sMin) s = sMin;
              else if (s > sLim) s = sLim;
            } else {
              break;
            }
          }

          const qx = px + s * dx, qy = py + s * dy, qz = pz + s * dz;
          out[3] = 0; // out[3] = ribbon hit alpha (0 = pure clear glass)
          if (Math.abs(qy) < SPAN && (qx * qx + qy * qy + qz * qz) < 0.71) {
            const uN = qy / SPAN;
            const env = 1 - uN * uN;
            const tw = uN * TWIST, ctw = Math.cos(tw), stw = Math.sin(tw);
            const lw = qx * ctw - qz * stw;
            const lt = qx * stw + qz * ctw - 0.042 * Math.sin(uN * 3.14159);

            // Iconic S-curved flame/leaf cat's-eye contour with clean pointed tips
            const sWave = 0.165 * Math.sin(uN * 3.35);
            const lwRel = lw - sWave;
            const halfW = 0.37 * Math.pow(env, 0.68);
            const halfT = 0.125 * Math.pow(env, 0.56);
            const nxR = lwRel / (halfW > 1e-4 ? halfW : 1e-4);
            const ntR = lt / (halfT > 1e-4 ? halfT : 1e-4);
            const e2 = nxR * nxR + ntR * ntR;

            if (e2 < 1) {
              const bandT = nxR * 0.5 + 0.5;
              const bf = bandT * nCol;
              const bi = Math.min(nCol - 1, Math.max(0, Math.floor(bf)));
              const frac = bf - bi;
              let c0 = sw[bi], cr = c0[0], cg = c0[1], cb = c0[2];
              if (frac > 0.82 && bi + 1 < nCol) {
                const tm = (frac - 0.82) / 0.18, c1 = sw[bi + 1];
                cr = cr * (1 - tm) + c1[0] * tm; cg = cg * (1 - tm) + c1[1] * tm; cb = cb * (1 - tm) + c1[2] * tm;
              } else if (frac < 0.18 && bi > 0) {
                const tm = (0.18 - frac) / 0.18, c1 = sw[bi - 1];
                cr = cr * (1 - tm) + c1[0] * tm; cg = cg * (1 - tm) + c1[1] * tm; cb = cb * (1 - tm) + c1[2] * tm;
              }
              const depthK = 1 - (s / (sMax > 0.01 ? sMax : 0.01));
              const edgeDist = Math.sqrt(1 - e2);
              const edgeShade = 0.64 + 0.36 * Math.min(1, edgeDist * 2.5);
              const shadeK = (0.72 + 0.36 * depthK) * edgeShade * (1 + 0.14 * edgeDist);
              out[0] = cr * shadeK; out[1] = cg * shadeK; out[2] = cb * shadeK;
              out[3] = Math.min(1, edgeDist * 3.6) * 0.96;
            }
          }
        }

        function prep(ball, kind) {
          if (ball._prepKind === kind && ball._prepKey === (ball.col || '') + (ball.num || '') + (ball.stripe ? 's' : '')) return;
          ball._prepKind = kind;
          ball._prepKey = (ball.col || '') + (ball.num || '') + (ball.stripe ? 's' : '');
          if (kind === 'pool') { ball._rgb = parseCol(ball.col); if (ball.num > 0) ball._num = getNumTex(ball.num); }
        }
        function prepMarblePalette(P) {
          if (P._ready) return P;
          P._glass = parseCol(P.glass);
          P._sw = (P.swirls || ['#ffffff']).map(parseCol);
          P._rim = parseCol(P.rim);
          P._vc = [1, Math.cos(Math.PI / 3), Math.cos(2 * Math.PI / 3)];
          P._vs = [0, Math.sin(Math.PI / 3), Math.sin(2 * Math.PI / 3)];
          P._opaque = P._glass[3] >= 0.9;
          P._metal = P.id === 'besi';
          P._ready = true;
          return P;
        }

        // V35: Each ball renders directly into its own private canvas + ImageData
        // (fixes iOS Safari deferred GPU drawImage race that caused balls to turn white/duplicate while rolling!)
        // mat: 'pool' | 'marble' | 'cloth' | 'pingpong'
        function draw(c, x, y, r, ball, mat, ori, alpha = 1) {
          const tr = c.getTransform();
          const sc = Math.hypot(tr.a, tr.b) || 1;
          let S = Math.ceil(r * sc * 2) + 2;
          if (S < 6) S = 6;
          if (S > MAX_PX * 2) S = MAX_PX * 2;
          if (S & 1) S++;
          const g = geo(S);
          const m = ori || (ball && ball._ori) || ident();
          const matKey = mat === 'marble'
            ? (ball._pal ? (ball._pal.id || ball._pal.rim || '') + '|' + (ball._pal.swirls ? ball._pal.swirls[0] : '') : '')
            : (mat === 'pool' ? `${ball.num}|${ball.col}|${ball.stripe ? 1 : 0}` : (ball._def ? (ball._def.id || ball._def.col || '') : ''));
          const key = S + '|' + (ball._oriVer || 0) + '|' + mat + '|' + matKey;
          let cv = ball._gncv;
          if (!cv || cv.width !== S) {
            cv = document.createElement('canvas'); cv.width = S; cv.height = S;
            ball._gncv = cv;
            ball._gnctx = cv.getContext('2d');
            ball._gnimg = ball._gnctx.createImageData(S, S);
            ball._gnkey = '';
          }
          // re-shade when the surface has rolled at least ~0.55 device px
          if (!ori && ball._gnkey === key && (ball._acc || 0) * g.pr > 0.55) { ball._acc = 0; ball._oriVer = (ball._oriVer || 0) + 1; }
          const key2 = S + '|' + (ball._oriVer || 0) + '|' + mat + '|' + matKey;
          if (ball._gnkey !== key2) {
            ball._gnkey = key2;
            shade(g, ball, mat, m, ball._gnctx, ball._gnimg);
          }
          const dw = S / sc;
          if (alpha < 1) { c.save(); c.globalAlpha *= alpha; }
          c.drawImage(cv, x - dw / 2, y - dw / 2, dw, dw);
          if (alpha < 1) c.restore();
        }

        function shade(g, ball, mat, m, outCtx, outImg) {
          const d = outImg.data;
          d.fill(0);
          const n = g.idx.length, out = tmp;
          let P = null;
          if (mat === 'marble') P = ball._pal;
          for (let k = 0; k < n; k++) {
            const wx = g.nx[k], wy = g.ny[k], wz = g.nz[k];
            // local = R^T * world
            const px = m[0] * wx + m[3] * wy + m[6] * wz;
            const py = m[1] * wx + m[4] * wy + m[7] * wz;
            const pz = m[2] * wx + m[5] * wy + m[8] * wz;
            let R, G, B, A;
            if (mat === 'marble') {
              if (P._metal) {
                const sky = g.stSky[k], dif = g.dif[k], shine = g.stShine[k];
                const f = 0.55 + 0.6 * dif;
                R = (120 + 120 * sky) * f + shine; G = (124 + 116 * sky) * f + shine; B = (132 + 104 * sky) * f + shine;
                A = 1;
              } else {
                texMarble(out, px, py, pz, ball, wx, wy, wz, m);
                const lit = g.mLit[k], caust = g.mCau[k], fre = g.mFre[k], freE = g.mFreE[k];
                const ringG = g.mRing[k], rimT = g.mRimT[k], sp = g.mSpec[k];
                const gl = P._glass, rim = P._rim;
                const shellA = P._opaque ? (0.88 + 0.12 * fre) : (0.19 + 0.50 * fre + 0.27 * freE);
                const fMix = fre * 0.52;
                let gR = (gl[0] * 0.78 + 56) * lit * (1 - fMix) + rim[0] * fMix + caust * 92 + ringG * 74;
                let gG = (gl[1] * 0.78 + 56) * lit * (1 - fMix) + rim[1] * fMix + caust * 96 + ringG * 82;
                let gB = (gl[2] * 0.78 + 56) * lit * (1 - fMix) + rim[2] * fMix + caust * 74 + ringG * 86;
                const hA = out[3];
                if (hA > 0.01) {
                  const tMix = 0.14 + 0.24 * fre;
                  const ribR = out[0] * (1 - tMix) + gR * tMix + caust * 28;
                  const ribG = out[1] * (1 - tMix) + gG * tMix + caust * 30;
                  const ribB = out[2] * (1 - tMix) + gB * tMix + caust * 22;
                  R = gR * (1 - hA) + ribR * hA;
                  G = gG * (1 - hA) + ribG * hA;
                  B = gB * (1 - hA) + ribB * hA;
                  A = Math.min(1, Math.max(shellA, hA * 0.94 + shellA * 0.22));
                } else {
                  R = gR; G = gG; B = gB; A = shellA;
                }
                if (rimT > 0) {
                  const rk = rimT * 0.72;
                  R = R * (1 - rk) + rim[0] * 0.35 * rk;
                  G = G * (1 - rk) + rim[1] * 0.35 * rk;
                  B = B * (1 - rk) + rim[2] * 0.35 * rk;
                  A = Math.max(A, 0.76 + 0.24 * rimT);
                }
                if (sp > 0.001) {
                  R = R * (1 - sp) + 255 * sp;
                  G = G * (1 - sp) + 255 * sp;
                  B = B * (1 - sp) + 255 * sp;
                  A = Math.min(1, A + sp * 0.90);
                }
              }
            } else {
              let mul, add;
              if (mat === 'pool') { texPool(out, px, py, pz, ball); mul = g.poolMul[k]; add = g.poolAdd[k]; }
              else if (mat === 'cloth') { texCloth(out, px, py, pz, ball); mul = g.clMul[k]; add = g.clAdd[k]; }
              else { texPingPong(out, px, py, pz, ball); mul = g.ppMul[k]; add = g.ppAdd[k]; }
              R = out[0] * mul + add; G = out[1] * mul + add; B = out[2] * mul + add * 0.98;
              A = 1;
            }
            const o = g.idx[k] * 4, cov = g.cov[k];
            d[o] = R > 255 ? 255 : R; d[o + 1] = G > 255 ? 255 : G; d[o + 2] = B > 255 ? 255 : B;
            d[o + 3] = 255 * (A > 1 ? 1 : A) * cov;
          }
          outCtx.putImageData(outImg, 0, 0);
        }

        function drawPool(c, ball, alpha = 1, x = ball.x, y = ball.y, r = ball.r) { ensure(ball, (ball.num || 0) * 7.13 + 1); prep(ball, 'pool'); draw(c, x, y, r, ball, 'pool', null, alpha); }
        function drawMarble(c, x, y, r, m, alpha = 1) {
          ensure(m, (m.id ? String(m.id).length * 3.7 : 0) + (m.x || 0) * 0.13);
          m._pal = prepMarblePalette(m.palette);
          draw(c, x, y, r, m, 'marble', null, alpha);
        }
        const tmpBalls = new Map();
        function drawSpin(c, x, y, r, kind, def, spin, keyId = 'x', alpha = 1) {
          const kk = kind + keyId;
          let b = tmpBalls.get(kk);
          if (!b) {
            if (tmpBalls.size > 48) tmpBalls.clear();
            b = {}; tmpBalls.set(kk, b);
          }
          if (b._def !== def) {
            b._def = def;
            if (kind === 'cloth') {
              b._tennis = def.id === 'tenis';
              b._rgb = parseCol(def.col);
              const dk = parseCol(def.dark || def.col);
              // second patch colour: halfway to the dark tone so it reads as fabric, not a checkerboard
              b._rgb2 = [(b._rgb[0] + dk[0]) / 2, (b._rgb[1] + dk[1]) / 2, (b._rgb[2] + dk[2]) / 2];
              b._rgb3 = parseCol(def.stripe || '#ffffff');
            }
            else { b._rgb = parseCol(def.col); b._stripe = def.stripe ? parseCol(def.stripe) : null; b._mark = def.mark ? parseCol(def.markCol || '#dc2626') : null; }
          }
          const q = Math.round(spin * 40) / 40;
          b._oriVer = q;
          draw(c, x, y, r, b, kind, spinOri(q, kind === 'cloth' ? 0.5 : 0.3, 0.25), alpha);
        }

        return { roll, ensure, setSkid, decaySkid, drawPool, drawMarble, drawSpin, rotate, ident };
      })();

      /* =====================================================================
         0. GLOBAL 4-TIER DIFFICULTY SYSTEM (Easy / Medium / Hard / Extra Hard)
         ===================================================================== */
      const DIFF_PRESETS = {
        easy: {
          id: 'easy', icon: '', nameId: 'Easy', nameEn: 'Easy',
          descId: 'Santai • Waktu & kesempatan lebih lega', descEn: 'Relaxed • Extra time & tries',
          timeMult: 1.28, triesMult: 1.28, goalMult: 0.80, speedMult: 0.78, tolMult: 1.22,
          aiDelta: -0.18, badgeBg: 'rgba(29, 122, 60, 0.94)'
        },
        medium: {
          id: 'medium', icon: '', nameId: 'Medium', nameEn: 'Medium',
          descId: 'Standar • Menantang & seru dimainkan', descEn: 'Standard • Crisp classic challenge',
          timeMult: 0.94, triesMult: 0.92, goalMult: 1.08, speedMult: 1.10, tolMult: 0.92,
          aiDelta: 0.10, badgeBg: 'rgba(194, 98, 14, 0.94)'
        },
        hard: {
          id: 'hard', icon: '', nameId: 'Hard', nameEn: 'Hard',
          descId: 'Menantang • Lebih cepat & butuh presisi', descEn: 'Challenging • Faster & tighter targets',
          timeMult: 0.82, triesMult: 0.84, goalMult: 1.18, speedMult: 1.24, tolMult: 0.84,
          aiDelta: 0.16, badgeBg: 'rgba(179, 38, 30, 0.95)'
        },
        extrahard: {
          id: 'extrahard', icon: '', nameId: 'Extra Hard', nameEn: 'Extra Hard',
          descId: 'Ekstrem • Kecepatan penuh & batas tipis!', descEn: 'Extreme • Full speed & razor-thin margin!',
          timeMult: 0.68, triesMult: 0.72, goalMult: 1.34, speedMult: 1.48, tolMult: 0.70,
          aiDelta: 0.30, badgeBg: 'rgba(110, 18, 28, 0.96)'
        }
      };

      function getDiff() {
        return DIFF_PRESETS[settings.difficulty] || DIFF_PRESETS.medium;
      }

      function applyDifficultyToSpec(spec) {
        if (!spec || typeof spec !== 'object') return spec;
        const d = getDiff();
        if (d.id === 'medium') return spec;
        // Scale timers
        if (typeof spec.timeSec === 'number') spec.timeSec = Math.max(12, Math.round(spec.timeSec * d.timeMult));
        // Scale finite attempts / ammo / coins / shots
        for (const k of ['maxShots', 'coins', 'maxKicks', 'maxBalls', 'maxRings', 'maxTries', 'maxCoins', 'maxSlaps', 'maxLives', 'maxTurns', 'maxStones', 'walletCoins', 'maxDarts', 'maxSwings']) {
          if (typeof spec[k] === 'number') {
            const minVal = k === 'maxTries' || k === 'maxLives' ? 1 : (k === 'coins' ? (spec.goalPrizes || 1) : 2);
            spec[k] = Math.max(minVal, Math.round(spec[k] * d.triesMult));
          }
        }
        // Scale target scores / heights / goals
        for (const k of ['target', 'targetScore', 'goalFish', 'goalH', 'distM', 'cardsReq']) {
          if (typeof spec[k] === 'number') {
            spec[k] = Math.max(2, Math.round(spec[k] * d.goalMult));
          }
        }
        if (typeof spec.target === 'number' && typeof spec.star2 === 'number') {
          spec.star2 = Math.ceil(spec.target * 1.25);
          spec.star3 = Math.ceil(spec.target * 1.5);
        }
        if (typeof spec.targetScore === 'number' && typeof spec.star2 === 'number') {
          spec.star2 = Math.ceil(spec.targetScore * 1.25);
          spec.star3 = Math.ceil(spec.targetScore * 1.55);
        }
        // Scale movement speeds, winds, slip, rival speed
        for (const k of ['moveSpeed', 'driftSpeed', 'keeperSpeed', 'aiSpeed', 'aiMaxSpd', 'windAmp', 'wind', 'windDrag', 'spinSpeed', 'rivalSpeed', 'rivalRate', 'slipStrength', 'currentAmp', 'slipAmp', 'ropeSpeed', 'barSpeed', 'duckSpeed', 'branchSway', 'tmRivalSpd', 'gravScale', 'enemyPull', 'pusherSpeed', 'guardSpeed', 'wobbleAmp', 'swayForce', 'brickSpd', 'balloonSpd', 'bellMeterSpd', 'ledSpd', 'snakeSpd', 'ballSpd', 'fishSpd']) {
          if (typeof spec[k] === 'number') {
            spec[k] = spec[k] * d.speedMult;
          }
        }
        if (typeof spec.aiReact === 'number') spec.aiReact = Math.max(0.04, spec.aiReact / d.speedMult);
        if (typeof spec.aiAccuracy === 'number') spec.aiAccuracy = Math.max(0.45, Math.min(0.98, spec.aiAccuracy * (0.86 + d.speedMult * 0.14)));
        if (typeof spec.gripTightness === 'number') spec.gripTightness = Math.max(0.65, spec.gripTightness * (2 - d.tolMult));
        if (typeof spec.alignTolerance === 'number') spec.alignTolerance = Math.max(12, spec.alignTolerance * d.tolMult);
        if (typeof spec.speedLimit === 'number') spec.speedLimit = Math.max(24, spec.speedLimit * d.tolMult);
        if (typeof spec.cornerLimit === 'number') spec.cornerLimit = Math.max(0.45, spec.cornerLimit * d.tolMult);
        if (typeof spec.spawnInterval === 'number') spec.spawnInterval = Math.max(0.28, spec.spawnInterval / d.speedMult);
        if (typeof spec.holdTime === 'number') spec.holdTime = Math.max(0.42, spec.holdTime / d.speedMult);
        if (typeof spec.aiSkill === 'number') spec.aiSkill = Math.max(0.1, Math.min(1.0, spec.aiSkill + d.aiDelta));
        if (typeof spec.keeperDiveSkill === 'number') spec.keeperDiveSkill = Math.max(0.12, Math.min(0.98, spec.keeperDiveSkill + d.aiDelta));
        if (typeof spec.rivalHp === 'number') spec.rivalHp = Math.max(45, Math.round(spec.rivalHp * d.goalMult));
        return spec;
      }

      // Global Celebratory Confetti & Micro Screen-Shake FX Engine
      const gnFxCanvas = document.getElementById('gn-fx-canvas');
      const gnFxCtx = gnFxCanvas ? gnFxCanvas.getContext('2d') : null;
      const gnFx = {
        confetti: [],
        rings: [],
        sparks: [],
        actions: [],
        shakeT: 0,
        shakeMag: 0,
        hitStop: 0,
        climaxCd: 0,
        ambT: 0,
        _dirty: false,
        motes: Array.from({ length: 18 }, (_, i) => ({
          x: ((i * 73 + 19) % 100) / 100,
          y: ((i * 41 + 11) % 100) / 100,
          r: 1.4 + (i % 4) * 0.65,
          spdX: 0.008 + (i % 5) * 0.004,
          spdY: -0.006 - (i % 3) * 0.004,
          ph: i * 1.17
        }))
      };

      const GN_AMBIENT_PASAR = new Set(['gelang', 'kaleng', 'wadah', 'botol', 'bebek', 'tutup', 'buaya']);
      const GN_AMBIENT_SORE  = new Set(['gasing', 'layangan', 'karung']);
      const GN_AMBIENT_MEJA  = new Set(['gimbot', 'hockey', 'billiard', 'catur', 'remi', 'domino', 'karambol', 'congklak']);

      function gnResizeFx() {
        if (!gnFxCanvas) return;
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        gnFxCanvas.width = Math.round(window.innerWidth * dpr);
        gnFxCanvas.height = Math.round(window.innerHeight * dpr);
        if (gnFxCtx) gnFxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }

      function gnCelebrate() {
        const w = window.innerWidth, h = window.innerHeight;
        const cols = ['#f59e0b', '#ef4444', '#22c55e', '#38bdf8', '#f472b6', '#fef08a'];
        for (let i = 0; i < 62; i++) {
          const a = -Math.PI * 0.5 + (Math.random() - 0.5) * 1.45;
          const sp = 210 + Math.random() * 340;
          gnFx.confetti.push({
            x: w * (0.25 + Math.random() * 0.5),
            y: h * 0.42 + (Math.random() - 0.5) * 60,
            vx: Math.cos(a) * sp,
            vy: Math.sin(a) * sp - 90,
            w: 6 + Math.random() * 5,
            h: 4 + Math.random() * 4,
            rot: Math.random() * 6.28,
            vRot: (Math.random() - 0.5) * 11,
            col: cols[i % cols.length],
            life: 0,
            maxLife: 1.35 + Math.random() * 0.65
          });
        }
      }

      function gnShake(mag = 6, dur = 0.16) {
        gnFx.shakeMag = Math.max(gnFx.shakeMag, mag);
        gnFx.shakeT = Math.max(gnFx.shakeT, dur);
      }

      function gnHitStop(sec = 0.058) {
        gnFx.hitStop = Math.max(gnFx.hitStop, Math.min(0.085, sec));
      }

      function gnSpawnTrailSpark(x, y, col, r = 3.2, vx = 0, vy = 0, maxLife = 0.34, shape = 'dot') {
        if (gnFx.sparks.length > 140) gnFx.sparks.shift();
        gnFx.sparks.push({ x, y, vx, vy, r, col, shape, life: 0, maxLife });
      }

      function gnDrawComicPop(c, x, y, text, color = '#ffe066', lifeFrac = 0.3, opts = {}) {
        if (!c || !text) return;
        if (typeof settings !== 'undefined' && settings.lang === 'en' && typeof text === 'string' && typeof gnEnTr === 'function') {
          const tr = gnEnTr(text);
          if (tr != null) text = tr;
        }
        const k = Math.max(0, Math.min(1, lifeFrac));
        const popScale = k < 0.16
          ? (0.58 + (k / 0.16) * 0.58)
          : (k < 0.32 ? (1.16 - ((k - 0.16) / 0.16) * 0.16) : 1.0);
        const alpha = k < 0.10
          ? (k / 0.10)
          : (k > 0.72 ? Math.max(0, 1 - (k - 0.72) / 0.28) : 1);
        if (alpha <= 0.01) return;

        const baseSize = opts.size || 21;
        const tilt = typeof opts.tilt === 'number'
          ? opts.tilt
          : (((String(text).length * 7 + (text.charCodeAt(0) || 0)) % 5) - 2) * 0.032;
        const strokeCol = opts.stroke || '#1c1208';

        c.save();
        c.globalAlpha = alpha;
        c.font = `900 ${baseSize}px "Bangers", "Zen Maru Gothic", system-ui, sans-serif`;
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.lineJoin = 'round';
        c.miterLimit = 2;

        const cw = (c.canvas && c.canvas.clientWidth) || window.innerWidth || 380;
        const halfW = Math.min(cw * 0.44, (c.measureText(text).width * 0.56) + 12);
        const cx = Math.max(halfW + 6, Math.min(cw - halfW - 6, x));

        c.translate(cx, y);
        c.rotate(tilt);
        c.scale(popScale, popScale);

        // Comic drop shadow
        c.fillStyle = 'rgba(18, 10, 4, 0.55)';
        c.fillText(text, 2.5, 3.2);

        // Thick comic ink outline
        c.lineWidth = Math.max(4.5, baseSize * 0.24);
        c.strokeStyle = strokeCol;
        c.strokeText(text, 0, 0);

        // Vibrant fill
        c.fillStyle = color || '#ffe066';
        c.fillText(text, 0, 0);

        // Subtle top comic highlight sheen
        c.globalAlpha = alpha * 0.35;
        c.fillStyle = '#ffffff';
        c.fillText(text, 0, -1.1);
        c.restore();
      }
      window.gnDrawComicPop = gnDrawComicPop;

      function gnClimax(opts = {}) {
        const w = window.innerWidth, h = window.innerHeight;
        const x = typeof opts.x === 'number' ? Math.max(36, Math.min(w - 36, opts.x)) : w * 0.5;
        const y = typeof opts.y === 'number' ? Math.max(82, Math.min(h - 90, opts.y)) : h * 0.44;
        const col = opts.color || '#fef08a';
        const ringR = opts.ringR || 64;
        const nSparks = opts.sparks != null ? opts.sparks : 12;

        if (opts.hitStop) gnHitStop(opts.hitStop);
        if (opts.shake) gnShake(opts.shake, opts.shakeDur || 0.16);

        gnFx.rings.push({ x, y, r0: 10, r1: ringR, col, lw: opts.lw || 4.5, life: 0, maxLife: 0.34 });
        if (ringR >= 68) {
          gnFx.rings.push({ x, y, r0: 6, r1: ringR * 0.68, col: '#ffffff', lw: 2.2, life: 0, maxLife: 0.26 });
        }

        for (let i = 0; i < nSparks; i++) {
          const a = (i / Math.max(1, nSparks)) * Math.PI * 2 + (Math.random() - 0.5) * 0.35;
          const sp = 110 + Math.random() * 210;
          gnSpawnTrailSpark(x, y, i % 3 === 0 ? '#ffffff' : col, 2.4 + Math.random() * 2.4, Math.cos(a) * sp, Math.sin(a) * sp, 0.28 + Math.random() * 0.2, i % 4 === 0 ? 'star' : 'dot');
        }

        if (opts.text) {
          gnFx.actions.push({
            x, y: y - 14,
            text: opts.text,
            col,
            stroke: opts.stroke || '#1c1208',
            size: opts.size || 24,
            tilt: (Math.random() - 0.5) * 0.14,
            life: 0,
            maxLife: opts.dur || 0.78
          });
        }
      }

      function gnGetSkinVfxDesc(cat, item) {
        if (!item) return '';
        const en = settings.lang === 'en';
        if (cat === 'gaco') {
          if (item.id === 'merah') return en ? '✦ Exclusive VFX: Ember Fire Trail' : '✦ Efek Khusus: Jejak Percikan Api Bara';
          if (item.id === 'hijau') return en ? '✦ Exclusive VFX: Emerald Crystal Sparkles' : '✦ Efek Khusus: Kilau Kristal Zamrud';
          if (item.id === 'emas') return en ? '✦ Exclusive VFX: Golden Star Dust' : '✦ Efek Khusus: Jejak Debu Emas';
          if (item.id === 'susu') return en ? '✦ Exclusive VFX: Pearl Shimmer' : '✦ Efek Khusus: Kilau Mutiara Halus';
          if (item.id === 'pelangi') return en ? '✦ Exclusive VFX: Prismatic Rainbow Trail' : '✦ Efek Khusus: Jejak Spektrum Pelangi';
          if (item.id === 'besi') return en ? '✦ Exclusive VFX: Electric Steel Sparks' : '✦ Efek Khusus: Percikan Kilat Baja';
        }
        if (cat === 'gasing') {
          if (item.id === 'merah') return en ? '✦ Exclusive VFX: Spinning Fire Embers' : '✦ Efek Khusus: Pusaran Percikan Api';
          if (item.id === 'bambu') return en ? '✦ Exclusive VFX: Emerald Wind Aura' : '✦ Efek Khusus: Aura Angin Zamrud';
          if (item.id === 'besi') return en ? '✦ Exclusive VFX: Lightning Clash Arcs' : '✦ Efek Khusus: Sambaran Kilat Benturan';
        }
        if (cat === 'gcskin') {
          if (item.id === 's1') return en ? '✦ Exclusive VFX: Crimson Flame Sparks' : '✦ Efek Khusus: Percikan Bara Merah';
          if (item.id === 's2') return en ? '✦ Exclusive VFX: Emerald Saw Sparks' : '✦ Efek Khusus: Percikan Gergaji Zamrud';
          if (item.id === 's3') return en ? '✦ Exclusive VFX: Violet Plasma Bolts' : '✦ Efek Khusus: Kilatan Plasma Ungu';
          if (item.id === 's4') return en ? '✦ Exclusive VFX: Shadow X Star Sparks' : '✦ Efek Khusus: Percikan Bintang Eclipse X';
          if (item.id === 's5') return en ? '✦ Exclusive VFX: Solar Gold Twin Turbo' : '✦ Efek Khusus: Twin Turbo Emas Surya';
          if (item.id === 's6') return en ? '✦ Exclusive VFX: Blaze Trident Flame Wake' : '✦ Efek Khusus: Jejak Api Trisula Oranye';
          if (item.id === 's7') return en ? '✦ Exclusive VFX: Frost Violet Starlight' : '✦ Efek Khusus: Kilau Bintang Frost Ungu';
          if (item.id === 's8') return en ? '✦ Exclusive VFX: Amber Bronze Impact Sparks' : '✦ Efek Khusus: Percikan Perunggu Keemasan';
          if (item.id === 's9') return en ? '✦ Exclusive VFX: Sonic Cyan Plasma Jets' : '✦ Efek Khusus: Jet Plasma Sian Supersonik';
        }
        if (cat === 'bxskin') {
          if (item.id === 's1') return en ? '✦ Exclusive VFX: Solar Gold Lightning' : '✦ Efek Khusus: Kilat Emas Saat Beradu';
          if (item.id === 's2') return en ? '✦ Exclusive VFX: Crimson Flame Trail' : '✦ Efek Khusus: Jejak Api Merah Menyala';
          if (item.id === 's3') return en ? '✦ Exclusive VFX: Violet Storm Bolts' : '✦ Efek Khusus: Petir Ungu Kosmik';
          if (item.id === 's4') return en ? '✦ Exclusive VFX: Shadow Plasma Burst' : '✦ Efek Khusus: Percikan Plasma & Kilat';
        }
        if (cat === 'kite') {
          if (item.id === 'batik') return en ? '✦ Exclusive VFX: Golden Shimmer Tail' : '✦ Efek Khusus: Pita Ekor Berkilau Emas';
          if (item.id === 'elang') return en ? '✦ Exclusive VFX: Electric Cyan Ribbon' : '✦ Efek Khusus: Pita Ekor Cahaya Biru';
          if (item.id === 'naga') return en ? '✦ Exclusive VFX: Jade Starlight Tail' : '✦ Efek Khusus: Pita Ekor Bintang Zamrud';
          if (item.id === 'sultan') return en ? '✦ Exclusive VFX: Royal Gold Sparkle Ribbon' : '✦ Efek Khusus: Pita Ekor Kilau Sultan';
        }
        if (item.cost >= 8) {
          return en ? '✦ High-Tier Exclusive Shimmer VFX' : '✦ Efek Kilau Eksklusif Tier Tinggi';
        }
        return '';
      }

      function gnDrawAmbientOverlay(c, w, h, viewName, t) {
        if (GN_AMBIENT_PASAR.has(viewName)) {
          // 1. PASAR MALAM: gently swaying warm festoon string lights along very top edge + cozy warm lantern glow
          c.save();
          const bulbCols = ['#fbbf24', '#fb7185', '#34d399', '#38bdf8', '#fde047', '#f97316'];
          const nBulbs = Math.max(7, Math.min(11, Math.round(w / 46)));
          const sway = Math.sin(t * 1.45) * 3.5;
          const lgL = c.createRadialGradient(0, 0, 8, 0, 0, Math.min(w, h) * 0.36);
          lgL.addColorStop(0, 'rgba(255, 196, 86, 0.14)');
          lgL.addColorStop(1, 'rgba(255, 196, 86, 0)');
          c.fillStyle = lgL; c.fillRect(0, 0, w * 0.5, h * 0.35);
          const lgR = c.createRadialGradient(w, 0, 8, w, 0, Math.min(w, h) * 0.36);
          lgR.addColorStop(0, 'rgba(251, 113, 133, 0.11)');
          lgR.addColorStop(1, 'rgba(251, 113, 133, 0)');
          c.fillStyle = lgR; c.fillRect(w * 0.5, 0, w * 0.5, h * 0.35);

          const sag = 11 + sway * 0.45;
          c.strokeStyle = 'rgba(24, 16, 10, 0.46)';
          c.lineWidth = 1.6;
          c.beginPath();
          c.moveTo(-4, 2);
          c.quadraticCurveTo(w * 0.5 + sway, sag * 2, w + 4, 2);
          c.stroke();

          for (let i = 1; i < nBulbs; i++) {
            const u = i / nBulbs;
            const inv = 1 - u;
            const bx = inv * inv * (-4) + 2 * inv * u * (w * 0.5 + sway) + u * u * (w + 4);
            const by = inv * inv * 2 + 2 * inv * u * (sag * 2) + u * u * 2;
            const col = bulbCols[i % bulbCols.length];
            const twinkle = 0.78 + 0.22 * Math.sin(t * 3.2 + i * 1.3);
            c.globalAlpha = 0.24 * twinkle;
            c.fillStyle = col;
            c.beginPath(); c.arc(bx, by + 3, 11, 0, Math.PI * 2); c.fill();
            c.globalAlpha = 0.92 * twinkle;
            c.beginPath(); c.arc(bx, by + 3, 3.2, 0, Math.PI * 2); c.fill();
            c.globalAlpha = 0.85;
            c.fillStyle = '#fffef5';
            c.beginPath(); c.arc(bx - 0.8, by + 2.2, 1.1, 0, Math.PI * 2); c.fill();
          }

          for (let i = 0; i < 10; i++) {
            const m = gnFx.motes[i];
            const mx = ((m.x + t * m.spdX * 0.7) % 1) * w;
            const my = ((m.y + Math.sin(t * 0.9 + m.ph) * 0.04 + 1) % 1) * h * 0.72 + 28;
            const a = 0.14 + 0.16 * (0.5 + 0.5 * Math.sin(t * 2.4 + m.ph));
            c.globalAlpha = a;
            c.fillStyle = i % 2 ? '#fde047' : '#fed7aa';
            c.beginPath(); c.arc(mx, my, m.r, 0, Math.PI * 2); c.fill();
          }
          c.restore();
        } else if (GN_AMBIENT_SORE.has(viewName)) {
          // 2. HALAMAN SORE: golden-hour sunlit dust motes + warm afternoon sunbeams + ground shadow rim
          c.save();
          const sunG = c.createRadialGradient(w * 0.92, h * 0.06, 12, w * 0.88, h * 0.12, Math.max(w, h) * 0.62);
          sunG.addColorStop(0, 'rgba(255, 226, 148, 0.16)');
          sunG.addColorStop(0.45, 'rgba(255, 198, 112, 0.06)');
          sunG.addColorStop(1, 'rgba(255, 198, 112, 0)');
          c.fillStyle = sunG;
          c.fillRect(0, 0, w, h);

          c.globalAlpha = 0.045 + 0.015 * Math.sin(t * 0.7);
          c.fillStyle = '#fff4cc';
          for (let k = 0; k < 2; k++) {
            const ox = w * (0.58 + k * 0.24) + Math.sin(t * 0.35 + k) * 16;
            c.beginPath();
            c.moveTo(ox, 0);
            c.lineTo(ox + 64, 0);
            c.lineTo(ox - 110, h * 0.85);
            c.lineTo(ox - 180, h * 0.85);
            c.closePath();
            c.fill();
          }

          for (let i = 0; i < 14; i++) {
            const m = gnFx.motes[i];
            const mx = ((m.x + t * m.spdX) % 1) * w;
            const my = ((m.y + t * m.spdY + 10) % 1) * h;
            const tw = 0.5 + 0.5 * Math.sin(t * 2.1 + m.ph);
            c.globalAlpha = 0.14 + 0.24 * tw;
            c.fillStyle = i % 3 === 0 ? '#fffbeb' : '#fde68a';
            c.beginPath(); c.arc(mx, my, m.r * (0.85 + tw * 0.35), 0, Math.PI * 2); c.fill();
          }

          const botG = c.createLinearGradient(0, h - 54, 0, h);
          botG.addColorStop(0, 'rgba(62, 34, 12, 0)');
          botG.addColorStop(1, 'rgba(62, 34, 12, 0.12)');
          c.globalAlpha = 1;
          c.fillStyle = botG;
          c.fillRect(0, h - 54, w, 54);
          c.restore();
        } else if (GN_AMBIENT_MEJA.has(viewName)) {
          // 3. MEJA & KONSOL: gentle warm overhead lamp glow (no sweeping light streak)
          c.save();
          const lamp = c.createRadialGradient(w * 0.5, h * 0.22, 18, w * 0.5, h * 0.42, Math.max(w, h) * 0.56);
          lamp.addColorStop(0, 'rgba(255, 250, 236, 0.055)');
          lamp.addColorStop(0.6, 'rgba(255, 250, 236, 0.015)');
          lamp.addColorStop(1, 'rgba(0, 0, 0, 0)');
          c.fillStyle = lamp;
          c.fillRect(0, 0, w, h);
          c.restore();
        }
      }

      function gnUpdateFx(dt) {
        gnFx.ambT += dt;
        if (gnFx.climaxCd > 0) gnFx.climaxCd = Math.max(0, gnFx.climaxCd - dt);

        if (gnFx.shakeT > 0) {
          gnFx.shakeT = Math.max(0, gnFx.shakeT - dt);
          const ox = gnFx.shakeT > 0 ? (Math.random() - 0.5) * 2 * gnFx.shakeMag : 0;
          const oy = gnFx.shakeT > 0 ? (Math.random() - 0.5) * 2 * gnFx.shakeMag : 0;
          const vEl = views[activeView];
          if (vEl && !vEl.classList.contains('hidden')) {
            vEl.style.transform = gnFx.shakeT > 0 ? `translate(${ox.toFixed(1)}px, ${oy.toFixed(1)}px)` : '';
          }
          if (gnFx.shakeT <= 0) gnFx.shakeMag = 0;
        }
        if (!gnFxCtx) return;

        const hasAmbient = GN_AMBIENT_PASAR.has(activeView) || GN_AMBIENT_SORE.has(activeView) || GN_AMBIENT_MEJA.has(activeView);
        const hasAny = hasAmbient || gnFx.confetti.length > 0 || gnFx.rings.length > 0 || gnFx.sparks.length > 0 || gnFx.actions.length > 0;
        if (!hasAny) {
          if (gnFx._dirty) { gnFxCtx.clearRect(0, 0, window.innerWidth, window.innerHeight); gnFx._dirty = false; }
          return;
        }
        gnFx._dirty = true;
        const w = Math.max(1, window.innerWidth), h = Math.max(1, window.innerHeight);
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        const pw = Math.round(w * dpr), ph = Math.round(h * dpr);
        if (gnFxCanvas && (gnFxCanvas.width !== pw || gnFxCanvas.height !== ph)) {
          gnFxCanvas.width = pw;
          gnFxCanvas.height = ph;
        }
        gnFxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        gnFxCtx.clearRect(0, 0, w, h);

        if (hasAmbient) {
          gnDrawAmbientOverlay(gnFxCtx, w, h, activeView, gnFx.ambT);
        }

        for (let i = gnFx.rings.length - 1; i >= 0; i--) {
          const rg = gnFx.rings[i];
          rg.life += dt;
          if (rg.life >= rg.maxLife) { gnFx.rings.splice(i, 1); continue; }
          const k = rg.life / rg.maxLife;
          const ease = 1 - Math.pow(1 - k, 3);
          const r = rg.r0 + (rg.r1 - rg.r0) * ease;
          gnFxCtx.save();
          gnFxCtx.globalAlpha = Math.max(0, (1 - k) * 0.88);
          gnFxCtx.strokeStyle = rg.col;
          gnFxCtx.lineWidth = Math.max(1, rg.lw * (1 - k * 0.72));
          gnFxCtx.beginPath();
          gnFxCtx.arc(rg.x, rg.y, r, 0, Math.PI * 2);
          gnFxCtx.stroke();
          gnFxCtx.restore();
        }

        for (let i = gnFx.sparks.length - 1; i >= 0; i--) {
          const sp = gnFx.sparks[i];
          sp.life += dt;
          if (sp.life >= sp.maxLife) { gnFx.sparks.splice(i, 1); continue; }
          const k = sp.life / sp.maxLife;
          sp.vx *= Math.pow(0.92, dt * 60);
          sp.vy *= Math.pow(0.92, dt * 60);
          sp.x += sp.vx * dt;
          sp.y += sp.vy * dt;
          gnFxCtx.save();
          gnFxCtx.globalAlpha = Math.max(0, 1 - k);
          gnFxCtx.fillStyle = sp.col;
          const rr = Math.max(0.8, sp.r * (1 - k * 0.45));
          if (sp.shape === 'star') {
            gnFxCtx.translate(sp.x, sp.y);
            gnFxCtx.rotate(sp.life * 7);
            gnFxCtx.beginPath();
            gnFxCtx.moveTo(0, -rr * 1.9); gnFxCtx.lineTo(rr * 0.6, -rr * 0.6);
            gnFxCtx.lineTo(rr * 1.9, 0); gnFxCtx.lineTo(rr * 0.6, rr * 0.6);
            gnFxCtx.lineTo(0, rr * 1.9); gnFxCtx.lineTo(-rr * 0.6, rr * 0.6);
            gnFxCtx.lineTo(-rr * 1.9, 0); gnFxCtx.lineTo(-rr * 0.6, -rr * 0.6);
            gnFxCtx.closePath(); gnFxCtx.fill();
          } else {
            gnFxCtx.beginPath();
            gnFxCtx.arc(sp.x, sp.y, rr, 0, Math.PI * 2);
            gnFxCtx.fill();
          }
          gnFxCtx.restore();
        }

        for (let i = gnFx.actions.length - 1; i >= 0; i--) {
          const ac = gnFx.actions[i];
          ac.life += dt;
          if (ac.life >= ac.maxLife) { gnFx.actions.splice(i, 1); continue; }
          const k = ac.life / ac.maxLife;
          const popScale = k < 0.16 ? (0.55 + (k / 0.16) * 0.62) : (k < 0.32 ? (1.17 - ((k - 0.16) / 0.16) * 0.17) : 1.0);
          const alpha = k > 0.72 ? Math.max(0, 1 - (k - 0.72) / 0.28) : 1;
          const dy = -28 * Math.pow(k, 0.7);
          gnFxCtx.save();
          gnFxCtx.globalAlpha = alpha;
          gnFxCtx.translate(ac.x, ac.y + dy);
          gnFxCtx.rotate(ac.tilt);
          gnFxCtx.scale(popScale, popScale);
          gnFxCtx.font = `900 ${ac.size}px "Bangers", "Zen Maru Gothic", system-ui, sans-serif`;
          gnFxCtx.textAlign = 'center';
          gnFxCtx.textBaseline = 'middle';
          gnFxCtx.lineJoin = 'round';
          gnFxCtx.lineWidth = 6;
          gnFxCtx.strokeStyle = ac.stroke;
          gnFxCtx.strokeText(ac.text, 0, 0);
          gnFxCtx.fillStyle = ac.col;
          gnFxCtx.fillText(ac.text, 0, 0);
          gnFxCtx.restore();
        }

        for (let i = gnFx.confetti.length - 1; i >= 0; i--) {
          const p = gnFx.confetti[i];
          p.life += dt;
          if (p.life >= p.maxLife) { gnFx.confetti.splice(i, 1); continue; }
          p.vy += 520 * dt;
          p.vx *= Math.pow(0.97, dt * 60);
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.rot += p.vRot * dt;
          gnFxCtx.save();
          gnFxCtx.globalAlpha = Math.max(0, 1 - p.life / p.maxLife);
          gnFxCtx.translate(p.x, p.y);
          gnFxCtx.rotate(p.rot);
          gnFxCtx.fillStyle = p.col;
          gnFxCtx.fillRect(-p.w * 0.5, -p.h * 0.5, p.w, p.h);
          gnFxCtx.restore();
        }
      }


      /* =====================================================================
         1. LOCALIZATION & PERSISTENT APP STATE
         ===================================================================== */
      const STORAGE_SETTINGS = 'gn_settings_v1';
      const STORAGE_PROGRESS = 'gn_kelereng_progress_v1';
      const STORAGE_CONGKLAK = 'gn_congklak_stats_v1';
      const STORAGE_META = 'gn_meta_v2';
      const GN_CAP_PRIOR_PLAYER = (function () {
        try { return ['gn_settings_v1', 'gn_kelereng_progress_v1', 'gn_meta_v2', 'gn_congklak_stats_v1'].some(k => worldLocal.getItem(k) !== null); }
        catch (_) { return true; }
      })();
      const TOTAL_LEVELS = 100;
      const CG_TOTAL_LEVELS = 50;
      const BK_TOTAL_LEVELS = 50;
      const GS_TOTAL_LEVELS = 50;
      const BY_TOTAL_LEVELS = 50;
      const CP_TOTAL_LEVELS = 50;
      const PN_TOTAL_LEVELS = 50;
      const HK_TOTAL_LEVELS = 50;
      const KN_TOTAL_LEVELS = 50;
      const GL_TOTAL_LEVELS = 50;
      const BT_TOTAL_LEVELS = 50;
      const WD_TOTAL_LEVELS = 50;
      const TT_TOTAL_LEVELS = 50;
      const AR_TOTAL_LEVELS = 50;
      const IK_TOTAL_LEVELS = 50;
      const LY_TOTAL_LEVELS = 50;
      const KR_TOTAL_LEVELS = 50;
      const KP_TOTAL_LEVELS = 50;
      const PP_TOTAL_LEVELS = 50;
      const TJ_TOTAL_LEVELS = 50;
      const YK_TOTAL_LEVELS = 50;
      const BB_TOTAL_LEVELS = 50;
      const KM_TOTAL_LEVELS = 50;
      const KT_TOTAL_LEVELS = 50;
      const TM_TOTAL_LEVELS = 50;
      const BL_TOTAL_LEVELS = 50;
      const TB_TOTAL_LEVELS = 50;
      const PS_TOTAL_LEVELS = 50;
      const EK_TOTAL_LEVELS = 50;
      const GB_TOTAL_LEVELS = 50;
      const EG_TOTAL_LEVELS = 50;
      const SD_TOTAL_LEVELS = 50;
      const PK_TOTAL_LEVELS = 50;
      const SK_TOTAL_LEVELS = 50;
      const GM_TOTAL_LEVELS = 50;
      const DR_TOTAL_LEVELS = 50;
      const LC_TOTAL_LEVELS = 50;
      const PG_TOTAL_LEVELS = 50;
      const UT_TOTAL_LEVELS = 50;
      const PW_TOTAL_LEVELS = 50;
      const SO_TOTAL_LEVELS = 50;
      const SU_TOTAL_LEVELS = 50;
      const NK_TOTAL_LEVELS = 50;
      const CY_TOTAL_LEVELS = 50;
      const PB_TOTAL_LEVELS = 50;
      const BR_TOTAL_LEVELS = 50;
      const KD_TOTAL_LEVELS = 50;
      const BA_TOTAL_LEVELS = 50;
      const SR_TOTAL_LEVELS = 50;
      const PL_TOTAL_LEVELS = 50;
      const BX_TOTAL_LEVELS = 50;
      const GC_TOTAL_LEVELS = 50;
      const BP_TOTAL_LEVELS = 50;
      const RM_TOTAL_LEVELS = 50;
      const DM_TOTAL_LEVELS = 50;
      const CT_TOTAL_LEVELS = 50;

      const TEXT = {
        id: {
          splashSub: 'PERMAINAN MASA KECIL • OFFLINE',
          splashLoading: 'Lagi muat Game Nostalgia...',
          bannerTitle: 'Pasar Malam Lengkap!',
          bannerDesc: 'Mancing Botol, Lempar Ping Pong & Tutup Lingkaran kini siap main!',
          quickPlay: 'MAIN',
          collection: 'Album Kenangan',
          activeCount: '50 Game',
          blTitle: 'BOLA BEKEL',
          blShopTitle: 'Toko Bola Bekel',
          blLives: 'Nyawa',
          blPit: 'Pit',
          blTossBtn: '● LEMPAR BOLA BEKEL!',
          blWinSub: 'Tanganmu super lincah! Semua ronde Pit Bola Bekel tuntas bersih!',
          blLoseSub: 'Bola mantul 2x! Tap biji bekel cepet sesuai angka Pit.',
          blEndlessSub: (n) => `Lincah banget! Kamu kelarin ${n} ronde Pit Bola Bekel!`,
          tbTitle: 'TARIK TAMBANG',
          tbShopTitle: 'Toko Tim',
          tbTime: 'Waktu',
          tbPos: 'Posisi',
          tbPullBtn: ' TAP CEPAT, TARIK!!',
          tbWinSub: 'Kompak banget! Tim lawan tertarik jatuh ke kubangan lumpur!',
          tbLoseSub: 'Tim lawan lebih kuat kali ini! Manfaatin momen TARIK KOMPAK ✦ buat tenaga 2x!',
          tbEndlessSub: (n) => `Tim tak terkalahkan! Kamu menang ${n} duel Tarik Tambang beruntun!`,
          psTitle: 'COIN PUSHER',
          psShopTitle: 'Toko Koin',
          psWallet: 'Saku',
          psWon: 'Skor',
          psHint: ' Tap bagian atas mesin buat jatuhin koin & dorong tumpukan hadiah!',
          psWinSub: 'Gemerincing! Hujan koin & medali jackpot sukses kamu gugurin!',
          psLoseSub: 'Koin habis! Jatuhin koin pas papan pendorong lagi mundur biar dorongannya maksimal.',
          psEndlessSub: (sc) => `Panen Arcade! Kamu ngumpulin ${sc} poin dari mesin Coin Pusher!`,
          kmTitle: 'KARAMBOL',
          kmShopTitle: 'Toko Striker',
          kmTurns: 'Sentil',
          kmCoins: 'Masuk',
          kmPos: 'GESER',
          kmWinSub: 'Sentilan jitu! Seluruh keping karambol ludes masuk lubang!',
          kmLoseSub: 'Waktu habis! Geser posisi striker dan manfaatin pantulan papan kayu biar lebih cepet.',
          kmEndlessSub: (n) => `Jagoan pos ronda! Kamu masukin ${n} keping karambol berturut-turut!`,
          ktTitle: 'KETAPEL MANGGA',
          ktShopTitle: 'Toko Ketapel',
          ktStones: 'Batu',
          ktMangoes: 'Mangga',
          ktHint: ' Tarik mundur karet ketapel & lepas buat jatuhin mangga matang!',
          ktWinSub: 'Seger banget! Semua mangga matang sukses kamu jatuhin!',
          ktLoseSub: 'Batu habis! Perhitungkan lengkungan gravitasi dan hindarin sarang tawon.',
          ktEndlessSub: (n) => `Panen besar! Kamu jatuhin ${n} buah mangga harum manis!`,
          tmTitle: 'TAMIYA 4WD',
          tmShopTitle: 'Garasi Mini 4WD',
          tmLap: 'Lap',
          tmPos: 'Posisi',
          tmGasBtn: '✦ TAHAN GAS, LEPAS DI TIKUNGAN!',
          tmWinSub: 'Dinamo ngebut! Kamu nyentuh garis finis duluan tanpa kelontang!',
          tmLoseSub: 'Lawan duluan finis! Geber penuh di trek lurus, dan lepas sebentar sebelum tikungan merah.',
          tmEndlessSub: (n) => `Dinamo tangguh! Kamu kelarin ${n} putaran sirkuit Mini 4WD!`,
          diffTitle: 'Tingkat Kesulitan',
          tjTitle: 'TEPOK GAMBAR',
          tjShopTitle: 'Toko Kartu',
          tjSlaps: 'Tepok',
          tjCards: 'Terbalik',
          tjSlapBtn: ' TEPOK PAS ZONA EMAS!',
          tjWinSub: 'PLAK! Hentakan tanganmu sukses balikin semua kartu gambar!',
          tjLoseSub: 'Tepokan habis! Lepas pas jarum tepat di zona hijau/emas biar anginnya gede.',
          tjEndlessSub: (n) => `Hebat! Kamu balikin ${n} kartu gambar berturut-turut!`,
          ykTitle: 'LOMPAT KARET',
          ykShopTitle: 'Toko Tali Karet',
          ykLives: 'Nyawa',
          ykStage: 'Tahap',
          ykJumpBtn: ' TAHAN & LEPAS LOMPAT!',
          ykWinSub: 'MERDEKA! Lompatanmu mulus lewatin semua ketinggian karet!',
          ykLoseSub: 'Kaki nyangkut tali karet! Atur kekuatan lompatan pas di zona hijau.',
          ykEndlessSub: (n) => `Lincah banget! Kamu lewatin ${n} lompatan tali karet berturut-turut!`,
          bbTitle: 'TEMBAK BEBEK',
          bbShopTitle: 'Toko Senapan Gabus',
          bbHint: ' Tap langsung bebek yang lewat buat nembak! Hindarin papan silang merah!',
          bbWinSub: 'Bidikmu tajam! Semua target bebek pasar malam sukses dirubuhin!',
          bbLoseSub: 'Waktu habis! Kejar Bebek Emas (+30) dan jaga combo tembakanmu.',
          bbEndlessSub: (sc) => `Jitu banget! Kamu cetak ${sc} poin di Galeri Tembak Bebek!`,
          fltAgustusan: '17 Agustusan',
          krTitle: 'BALAP KARUNG',
          krShopTitle: 'Toko Karung',
          krDist: 'Jarak',
          krPos: 'Posisi',
          krHopBtn: ' TAHAN & LEPAS BUAT LOMPAT!',
          krWinSub: 'Kenceng banget! Kamu nyentuh garis finis pertama!',
          krLoseSub: 'Finis ke-4! Masuk 3 besar buat lulus, lepas lompatan di zona hijau & jangan sampai terguling.',
          krEndlessSub: (m) => `Hebat! Kamu lompat sejauh ${m} meter di Maraton Karung!`,
          kpTitle: 'MAKAN KERUPUK',
          kpShopTitle: 'Toko Kerupuk',
          kpLeft: 'Sisa',
          kpRival: 'Lawan',
          kpBiteBtn: ' GIGIT PAS TENGAH!',
          kpWinSub: 'Krenyes mantap! Kerupukmu habis duluan sebelum lawan!',
          kpLoseSub: 'Lawan duluan habis! Tunggu kerupuk lewat pas di depan mulut baru gigit.',
          kpEndlessSub: (n) => `Lapar berat! Kamu habisin ${n} kerupuk berturut-turut!`,
          ppTitle: 'PANJAT PINANG',
          ppShopTitle: 'Toko Pegangan',
          ppHeight: 'Tinggi',
          ppLeft: ' KIRI',
          ppRight: 'KANAN ',
          ppWinSub: 'Hore! Kamu nyampe puncak roda hadiah 17 Agustusan!',
          ppLoseSub: 'Waktu habis! Jaga ritme kiri-kanan dan waspada zona oli licin.',
          ppEndlessSub: (m) => `Luar biasa! Kamu manjat setinggi ${m} meter di batang pinang licin!`,
          arTitle: 'GELANG AIR',
          arShopTitle: 'Toko Casing',
          arRings: 'Masuk',
          arLeft: ' POMPA KIRI',
          arRight: 'POMPA KANAN ',
          arWinSub: 'Keren! Semua gelang air sukses masuk ke tiang jarum!',
          arLoseSub: 'Waktu habis! Tekan pompa pelan dan teratur biar gelang nggak mental.',
          arEndlessSub: (st, r) => `Luar biasa! Sampai Stage ${st} dengan total ${r} gelang masuk!`,
          ikTitle: 'PANCING IKAN',
          ikShopTitle: 'Toko Joran Magnet',
          ikCaught: 'Ikan',
          ikHint: ' Geser joran magnet ke mulut ikan yang kebuka buat nariknya!',
          ikWinSub: 'Mantap! Ember pancingmu penuh dengan ikan warna-warni!',
          ikLoseSub: 'Waktu habis! Ikutin putaran piringan dan bidik ikan yang mulutnya kebuka.',
          ikEndlessSub: (n) => `Hebat! Kamu mancing ${n} ikan dari kolam putar!`,
          lyTitle: 'ADU LAYANGAN',
          lyShopTitle: 'Toko Layangan',
          lyLine: 'Benang',
          lyCuts: 'Putus',
          lyHint: ' Tahan & geser buat TARIK gelasan menyilang benang lawan, lepas buat ULUR naik!',
          lyWinSub: 'Jepretan gelasanmu tajam banget! Layangan lawan melayang putus!',
          lyLoseSub: 'Benangmu putus! Tarik cepet pas benang bersilangan, dan ulur kalau kepanasan.',
          lyEndlessSub: (n) => `Raja langit! Kamu mutusin ${n} layangan lawan berturut-turut!`,
          hubIntroDesc: 'Pilih foto game masa kecilmu, dari halaman rumah sore hari sampai lapak pasar malam.',
          fltAll: 'Semua',
          fltHalaman: 'Halaman & Meja',
          fltArcade: 'Arcade',
          fltPasar: 'Pasar Malam',
          catLabels: { halaman: 'Halaman & Meja', arcade: 'Arcade', pasarmalam: 'Pasar Malam', agustusan: '17 Agustusan' },
          btTitle: 'MANCING BOTOL',
          btShopTitle: 'Toko Joran',
          btTries: 'Nyawa',
          btStood: 'Berdiri',
          btHint: ' Geser joran buat kaitin gelang ke leher botol, lalu angkat pelan!',
          btLiftHint: '▲ Terkait! Angkat pelan ke atas & jaga sejajar di atas leher botol!',
          btWinSub: 'Tanganmu super stabil! Botol kaca sukses berdiri sempurna!',
          btLoseSub: 'Gelang lepas terus! Tarik lebih pelan dan jaga sejajar di atas botol.',
          btEndlessSub: (n) => `Luar biasa! Kamu sukses diriin ${n} botol kaca berturut-turut!`,
          wdTitle: 'LEMPAR PING PONG',
          wdShopTitle: 'Toko Bola Ping Pong',
          wdCoins: 'Bola',
          wdScore: 'Skor',
          wdHint: 'Geser ke atas (swipe) buat lempar bola ping pong ke gelas air!',
          wdWinSub: 'Plung! Lemparan ping pong-mu jitu banget nembus target skor!',
          wdLoseSub: 'Bola habis! Coba lempar pelan atau manfaatin pantulan meja & bibir gelas!',
          wdEndlessSub: (w, sc) => `Hebat! Sampai Wave ${w} dengan total skor ${sc}!`,
          ttTitle: 'TUTUP LINGKARAN',
          ttShopTitle: 'Toko Keping',
          ttDiscs: 'Keping',
          ttCov: 'Tutup',
          ttHint: '● Seret keping dari bawah & lepas buat nutup 100% warna merah!',
          ttWinSub: 'Rapat sempurna! Nggak ada setitik pun warna merah yang kesisa!',
          ttLoseSub: (rem) => `Gemes! Masih ada ${rem}% warna merah yang ngintip!`,
          ttEndlessSub: (n) => `Presisi tinggi! Total ${n} pola merah sukses ditutup sempurna!`,
          knTitle: 'LEMPAR KALENG',
          knShopTitle: 'Toko Bola',
          knBalls: 'Bola',
          knCans: 'Kaleng',
          knHint: ' Geser ke atas (swipe) buat lempar bola ke tumpukan kaleng!',
          knWinSub: 'Mantap! Semua kaleng jatuh berantakan dari meja!',
          knLoseSub: 'Bola habis! Bidik bagian tengah-bawah piramida biar cepet ambruk.',
          knEndlessSub: (w, c) => `Hebat! Bertahan sampai Wave ${w} dengan ${c} kaleng jatuh!`,
          glTitle: 'LEMPAR GELANG',
          glShopTitle: 'Toko Gelang',
          glRings: 'Gelang',
          glPrizes: 'Hadiah',
          glHint: '◎ Geser ke atas (swipe), atur jauh-dekatnya biar gelang masuk ke hadiah!',
          glWinSub: 'Jitu banget! Hadiah pasar malam resmi jadi milikmu!',
          glLoseSub: 'Gelang habis! Atur panjang tarikan sesuai baris hadiah.',
          glEndlessSub: (p, sc) => `Mantap! Total ${p} hadiah terkalung dengan skor ${sc}!`,
          pnTitle: 'TENDANG PINALTI',
          pnShopTitle: 'Toko Bola',
          pnKicks: 'Tendang',
          pnGoals: 'Gol',
          pnLives: 'Nyawa',
          pnHint: ' Geser (swipe) ke gawang, lengkungin jari buat tendangan pisang!',
          pnWinSub: 'Tendanganmu terlalu tajam buat kiper lawan!',
          pnLoseSub: 'Belum tembus target gol! Coba lengkungin tendangan ke pojok atas.',
          pnEndlessSub: (g, sc) => `Hebat! ${g} gol beruntun dengan total skor ${sc}!`,
          hkTitle: 'AIR HOCKEY',
          hkShopTitle: 'Toko Meja',
          hkHint: ' Geser pemukul di sisimu buat masukin puck ke gawang lawan!',
          hkPvpHint: ' Mode 2 Pemain: main bareng atas & bawah sekaligus!',
          hkWinSub: 'Smash mantap! Kamu kuasai meja Air Hockey!',
          hkLoseSub: 'Lawan unggul kali ini. Pakai pantulan dinding buat ngecoh!',
          hkStartBtn: 'Mulai Main Air Hockey',
          hkGoalLimit: 'Batas Gol',
          hkG5: 'Cepat (5 Gol)',
          hkG5Sub: 'Duel singkat',
          hkG7: 'Klasik (7 Gol)',
          hkG7Sub: 'Aturan Arcade',
          byTitle: 'PUKUL BINATANG',
          byShopTitle: 'Toko Palu',
          byHint: 'Tap cepet binatang buas yang nongol! Hindarin bom!',
          byWinSub: 'Refleks mantap! Semua binatang buas sukses kamu taklukin!',
          byLoseSub: 'Waktu habis! Coba tap lebih cepet lagi.',
          byEndlessSub: (st, sc) => `Hebat! Kamu sampai Stage ${st} dengan skor ${sc}!`,
          cpTitle: 'CAPIT BONEKA',
          cpShopTitle: 'Toko Capit',
          cpCoins: 'Koin',
          cpPrizes: 'Boneka',
          cpLeft: '◀ KIRI',
          cpDrop: '▼ CAPIT!',
          cpRight: 'KANAN ▶',
          cpWinSub: 'Yeay! Target boneka sukses kamu bawa pulang!',
          cpLoseSub: 'Koin habis! Posisikan capit tepat di tengah kepala boneka.',
          cpEndlessSub: (n) => `Mantap! Total ${n} boneka sukses kamu capit!`,
          gsSpin: 'Putaran',
          gsFoes: 'Lawan',
          gsDash: 'Sabet',
          gsHint: ' Tarik mundur & lepas buat nabrak gasing lawan!',
          gsWinSub: 'Mantap! Gasingmu masih muter gagah di arena!',
          gsLoseOut: 'Gasingmu terpental keluar lingkaran arena!',
          gsLoseSpin: 'Putaran gasingmu habis dan roboh duluan.',
          gsEndlessSub: (w, ko) => `Bertahan sampai Wave ${w} dengan ${ko} lawan jatuh!`,
          gsShopTitle: 'Toko Gasing',
          gsEndlessTitle: 'Arena Endless',
          dailyTitle: 'Tantangan Harian',
          dailyDone: '✓ Selesai',
          dailyRewarded: '+3 ★ Bonus Tantangan Harian!',
          endlessTitle: 'Main Bebas',
          shopUnlocked: (name) => `${name} udah kebuka & dipakai!`,
          shopNeedStars: (n) => `Butuh ${n} ★ lagi buat buka!`,
          freeTag: 'Gratis',
          bkTime: 'Waktu',
          bkScore: 'Skor',
          bkGoal: 'Target',
          bkWinSub: 'Keren! Target skor Arcade sukses kamu tembus!',
          bkLoseSub: 'Waktu habis! Sedikit lagi target tercapai.',
          bkEndlessSub: (st) => `Luar biasa! Kamu nyampe Stage ${st} di mesin Arcade!`,
          bkSwipeHint: '↑ Geser ke atas (swipe) buat lempar bola!',
          cgTabLvl: 'Mode Level (50)',
          cgTabFree: 'Main Bebas / 2P',
          newBadge: 'BARU!',
          cgChooseMode: 'Pilih Lawan',
          cgChooseBoard: 'Ukuran Papan',
          cgChooseSeed: 'Pilih Biji',
          cgEasy: 'Bot Santai',
          cgEasySub: 'Main ringan',
          cgSmart: 'Bot Pintar',
          cgSmartSub: 'Jago nembak',
          cgPvp: '2 Pemain',
          cgPvpSub: '1 layar berdua',
          cgSz7: 'Klasik (7 Lubang)',
          cgSz7Sub: '98 biji • Aturan asli',
          cgSz5: 'Cepat (5 Lubang)',
          cgSz5Sub: '50 biji • Ronde singkat',
          cgStartBtn: 'Mulai Main Congklak',
          cgYourTurn: 'GILIRANMU',
          cgBotTurn: 'GILIRAN BOT',
          cgP1Turn: 'PEMAIN 1',
          cgP2Turn: 'PEMAIN 2',
          cgYou: 'Kamu',
          cgBot: 'Bot',
          cgTapHint: 'Tap lubang di sisimu buat nebar biji',
          cgP2TapHint: 'Pemain 2: tap lubang di sisimu',
          cgBotThinking: 'Bot lagi mikir...',
          cgInHand: (n) => ` Di tangan: ${n} biji`,
          cgFreeTurn: 'JALAN LAGI! ✦',
          cgRelay: 'LANJUT! ↻',
          cgCapture: (n) => `NEMBAK! +${n} `,
          cgSweep: 'Lagi nyapu sisa biji...',
          cgWinSub: 'Mantap! Lumbungmu unggul dari lawan!',
          cgLoseSub: 'Lawan unggul kali ini. Coba strategi baru!',
          cgDrawTitle: 'SERI!',
          cgDrawSub: 'Sama kuat! Jumlah biji di kedua lumbung sama.',
          cgChangeMode: 'Ganti Mode',
          cgPlayAgain: 'Main Lagi',
          comingSoon: 'Segera Hadir',
          popular: 'POPULER!',
          soonToast: 'Game ini bakal hadir di update berikutnya!',
          chooseGaco: 'Pilih Gaco',
          continueLvl: () => 'Main Sendiri',
          starsProgress: (s, m) => `★ ${s} / ${m} Bintang`,
          settings: 'Pengaturan',
          volume: 'Volume',
          sfx: 'Efek Suara',
          subSfx: 'Suara benturan kaca & guliran',
          music: 'Musik',
          subMusic: 'Alunan santai nostalgia',
          darkMode: 'Mode Gelap',
          subDark: 'Tema gelap atau krem hangat',
          vibration: 'Getaran',
          subVib: 'Getaran saat benturan kelereng',
          aimGuide: 'Garis Bidik',
          subGuide: 'Garis bantu arah & pantulan',
          resolution: 'Resolusi',
          maxFps: 'Maksimum FPS',
          language: 'Bahasa',
          langName: 'Bahasa Indonesia',
          resetProgress: 'RESET PROGRESS',
          shots: 'Tembak',
          marbles: 'Target',
          power: 'Tenaga',
          pause: 'JEDA',
          pauseSub: 'Atur game atau balik ke Menu Utama Game Nostalgia.',
          resume: 'Lanjutkan',
          restart: 'Ulangi Level',
          selectLevel: 'Pilih Level',
          quitHub: 'Menu Utama',
          winTitle: 'MENANG!',
          loseTitle: 'HABIS TEMBAKAN',
          winSub: 'Mantap! Semua kelereng keluar dari lingkaran kapur!',
          loseSub: 'Coba atur sudut dan tenaga sentilanmu sekali lagi.',
          collected: 'Terkumpul',
          shotsLeft: 'Sisa Tembak',
          nextLevel: 'Level Berikutnya',
          replay: 'Ulangi',
          allClear: 'Tamat! Semua 100 Level Selesai!',
          resLabels: ['Rendah', 'Sedang', 'Tinggi'],
          resetDone: 'Semua progress udah direset.',
          stayMsg: (n) => n > 1 ? `Keren! ${n} keluar, lanjut dari posisi ini!` : 'Mantap! Lanjut tembak dari posisi ini!',
          outMsg: 'Gaco keluar lingkaran, balik ke garis awal.',
          dragHint: 'Tarik mundur kelereng gaco buat nyentil!'
        },
        en: {
          splashSub: 'CLASSIC CHILDHOOD GAMES • OFFLINE',
          splashLoading: 'Loading Game Nostalgia...',
          bannerTitle: 'Full Night Market!',
          bannerDesc: 'Bottle Fishing, Coin Cup Toss & Cover the Red Circle now live!',
          quickPlay: 'PLAY',
          collection: 'Memory Album',
          activeCount: '50 Games',
          blTitle: 'JACKS & BALL',
          blShopTitle: 'Bekel Ball Shop',
          blLives: 'Lives',
          blPit: 'Pit',
          blTossBtn: '● TOSS BEKEL BALL!',
          blWinSub: 'Lightning hands! You cleared every single Bola Bekel Pit stage!',
          blLoseSub: 'Ball bounced twice! Scoop the exact Pit count before the second bounce.',
          blEndlessSub: (n) => `Super nimble! You cleared ${n} Bola Bekel Pit rounds!`,
          tbTitle: 'TUG OF WAR',
          tbShopTitle: 'Team Shop',
          tbTime: 'Time',
          tbPos: 'Pull',
          tbPullBtn: ' TAP FAST, PULL!!',
          tbWinSub: 'Unstoppable team! You hauled the rival squad right into the mud pit!',
          tbLoseSub: 'Rival team pulled harder! Mash rapidly during GOLDEN SURGE ✦ for 2x power!',
          tbEndlessSub: (n) => `Undefeated squad! You won ${n} Tug of War bouts in a row!`,
          psTitle: 'COIN PUSHER',
          psShopTitle: 'Token Shop',
          psWallet: 'Coins',
          psWon: 'Score',
          psHint: ' Tap along the top slot to drop tokens & push the prize pile off the ledge!',
          psWinSub: 'Cha-ching! A cascade of tokens & jackpot medallions tumbled into your tray!',
          psLoseSub: 'Out of coins! Drop tokens as the pusher retracts so they shove the front stack cleanly.',
          psEndlessSub: (sc) => `Arcade jackpot! You racked up ${sc} points on the Coin Pusher!`,
          kmTitle: 'CARROM BOARD',
          kmShopTitle: 'Striker Shop',
          kmTurns: 'Flicks',
          kmCoins: 'Pocket',
          kmPos: 'SLIDE',
          kmWinSub: 'Clean sweep! Every carrom coin and Red Queen dropped into the pockets!',
          kmLoseSub: "Time's up! Slide your striker to line up quick corner shots.",
          kmEndlessSub: (n) => `Board shark! You pocketed ${n} carrom pieces in one run!`,
          ktTitle: 'MANGO SLINGSHOT',
          ktShopTitle: 'Slingshot Shop',
          ktStones: 'Pebbles',
          ktMangoes: 'Mangoes',
          ktHint: ' Pull back the slingshot band & release to knock down ripe mangoes!',
          ktWinSub: 'Sweet harvest! Every ripe golden mango dropped cleanly from the tree!',
          ktLoseSub: 'Out of pebbles! Arc your shots gently and avoid hitting hornet nests.',
          ktEndlessSub: (n) => `Sweet harvest! You knocked down ${n} ripe mangoes!`,
          tmTitle: 'MINI 4WD RACE',
          tmShopTitle: 'Mini 4WD Garage',
          tmLap: 'Lap',
          tmPos: 'Rank',
          tmGasBtn: '✦ HOLD BOOST, EASE IN CORNERS!',
          tmWinSub: 'Blistering pace! Your Mini 4WD crossed first without flying off track!',
          tmLoseSub: 'Rival crossed first! Hold full boost on straights and ease off into red corners.',
          tmEndlessSub: (n) => `Endurance champ! You completed ${n} full Mini 4WD circuit laps!`,
          diffTitle: 'Difficulty Level',
          tjTitle: 'CARD SLAP',
          tjShopTitle: 'Card Shop',
          tjSlaps: 'Slaps',
          tjCards: 'Flipped',
          tjSlapBtn: ' SLAP IN GOLD ZONE!',
          tjWinSub: 'SMACK! Your wind shockwave flipped every card face-up!',
          tjLoseSub: 'Out of slaps! Hit right in the green/gold zone for a stronger gust.',
          tjEndlessSub: (n) => `Awesome palm power! You flipped ${n} retro cards!`,
          ykTitle: 'RUBBER JUMP',
          ykShopTitle: 'Rope Shop',
          ykLives: 'Lives',
          ykStage: 'Height',
          ykJumpBtn: ' HOLD & RELEASE TO JUMP!',
          ykWinSub: 'MERDEKA! You cleared every single braided rubber-band height!',
          ykLoseSub: 'Snagged the rubber band! Charge your leap cleanly into the green zone.',
          ykEndlessSub: (n) => `High flyer! You cleared ${n} rubber-band jumps in a row!`,
          bbTitle: 'DUCK GALLERY',
          bbShopTitle: 'Pop-Gun Shop',
          bbHint: ' Tap moving carnival ducks directly to shoot! Avoid red cross boards!',
          bbWinSub: 'Sharpshooter! You knocked down the target carnival duck score!',
          bbLoseSub: "Time's up! Aim for fast Golden Ducks (+30) and build your combo.",
          bbEndlessSub: (sc) => `Crack shot! You scored ${sc} points in the Duck Shooting Gallery!`,
          fltAgustusan: 'Aug 17 Games',
          krTitle: 'SACK RACE',
          krShopTitle: 'Sack Shop',
          krDist: 'Dist',
          krPos: 'Rank',
          krHopBtn: ' HOLD & RELEASE TO HOP!',
          krWinSub: 'Lightning hops! You crossed the finish line first!',
          krLoseSub: 'Finished 4th! Place in the top 3 to clear, release in the green zone so you never tumble.',
          krEndlessSub: (m) => `Awesome endurance! You hopped ${m} meters in Sack Marathon!`,
          kpTitle: 'CRACKER BITE',
          kpShopTitle: 'Cracker Shop',
          kpLeft: 'Left',
          kpRival: 'Rival',
          kpBiteBtn: ' CHOMP CENTER!',
          kpWinSub: 'Crunchy victory! You finished your hanging cracker first!',
          kpLoseSub: "Rival finished first! Time your chomp right at center so it doesn't swing away.",
          kpEndlessSub: (n) => `Crispy streak! You devoured ${n} swinging crackers!`,
          ppTitle: 'GREASED POLE',
          ppShopTitle: 'Grip Shop',
          ppHeight: 'Height',
          ppLeft: ' LEFT',
          ppRight: 'RIGHT ',
          ppWinSub: 'Hooray! You reached the prize wheel at the top of the pole!',
          ppLoseSub: "Time's up! Alternate left-right rhythm and watch your grip in oil zones.",
          ppEndlessSub: (m) => `Amazing climb! You scaled ${m} meters up the greased pole!`,
          arTitle: 'WATER RING TOSS',
          arShopTitle: 'Case Shop',
          arRings: 'Hooked',
          arLeft: ' LEFT PUMP',
          arRight: 'RIGHT PUMP ',
          arWinSub: 'Awesome! Every floating ring threaded cleanly onto the pegs!',
          arLoseSub: "Time's up! Use gentle rhythmic pumps so rings settle flat.",
          arEndlessSub: (st, r) => `Great run! Reached Stage ${st} with ${r} rings hooked!`,
          ikTitle: 'MAGNET FISHING',
          ikShopTitle: 'Magnet Rod Shop',
          ikCaught: 'Fish',
          ikHint: ' Slide the swinging magnet over an open fish mouth to reel it in!',
          ikWinSub: 'Awesome catch! You filled your bucket before time ran out!',
          ikLoseSub: "Time's up! Track the spinning pond and wait for mouths to snap open.",
          ikEndlessSub: (n) => `Great fishing! You reeled in ${n} colorful fish!`,
          lyTitle: 'KITE DUEL',
          lyShopTitle: 'Kite Shop',
          lyLine: 'Line',
          lyCuts: 'Cut',
          lyHint: ' Hold & drag to PULL and slice rival strings, release to drift UP!',
          lyWinSub: 'Sharp slice! You cut the rival kite clean out of the sky!',
          lyLoseSub: 'Your line snapped! Pull sharply during string clashes and release to cool down.',
          lyEndlessSub: (n) => `Sky champion! You cut down ${n} rival kites in a row!`,
          hubIntroDesc: 'A curated archive of Indonesian childhood games, from afternoon courtyards to night-market stalls.',
          fltAll: 'All Games',
          fltHalaman: 'Courtyard & Board',
          fltArcade: 'Arcade',
          fltPasar: 'Night Market',
          catLabels: { halaman: 'Courtyard', arcade: 'Arcade', pasarmalam: 'Night Market', agustusan: 'Aug 17' },
          btTitle: 'BOTTLE STAND',
          btShopTitle: 'Rod Shop',
          btTries: 'Tries',
          btStood: 'Stood',
          btHint: ' Slide the rod to hook the bottle neck, then lift gently!',
          btLiftHint: '▲ Hooked! Pull up slowly and keep it aligned above the bottle neck!',
          btWinSub: 'Steady hands! You stood the glass bottle upright!',
          btLoseSub: 'Ring slipped off! Lift more slowly and keep the pole centered.',
          btEndlessSub: (n) => `Amazing steadiness! You stood ${n} bottles in a row!`,
          wdTitle: 'PING PONG TOSS',
          wdShopTitle: 'Ping Pong Ball Shop',
          wdCoins: 'Balls',
          wdScore: 'Score',
          wdHint: 'Swipe upward to toss ping pong balls into water cups!',
          wdWinSub: 'Splash! Your ping pong shots beat the carnival cup target!',
          wdLoseSub: 'Out of balls! Use table bounces or rim trick-shots to land in the gold cup!',
          wdEndlessSub: (w, sc) => `Great run! Reached Wave ${w} with ${sc} total points!`,
          ttTitle: 'COVER THE CIRCLE',
          ttShopTitle: 'Disc Shop',
          ttDiscs: 'Discs',
          ttCov: 'Covered',
          ttHint: '● Drag discs from below & release to cover 100% of the red area!',
          ttWinSub: '100% sealed! Not a single sliver of red left showing!',
          ttLoseSub: (rem) => `So close! ${rem}% of the red target is still peeking out!`,
          ttEndlessSub: (n) => `Sharp precision! You completely covered ${n} red shapes!`,
          knTitle: 'SMASH THE CAN',
          knShopTitle: 'Ball Shop',
          knBalls: 'Balls',
          knCans: 'Cans',
          knHint: ' Swipe upward to throw the ball and topple all tin cans!',
          knWinSub: 'Bullseye! Every single tin can tumbled off the shelf!',
          knLoseSub: 'Out of balls! Aim near the bottom center to collapse the stack.',
          knEndlessSub: (w, c) => `Awesome! Reached Wave ${w} with ${c} cans knocked down!`,
          glTitle: 'RING TOSS',
          glShopTitle: 'Ring Shop',
          glRings: 'Rings',
          glPrizes: 'Prizes',
          glHint: '◎ Swipe upward: short swipe for front row, longer for back prizes!',
          glWinSub: 'Sharp toss! You ringed the night market prizes!',
          glLoseSub: 'Out of rings! Match your swipe length to the target row.',
          glEndlessSub: (p, sc) => `Nice haul! ${p} prizes ringed for ${sc} points!`,
          pnTitle: 'PENALTY KICK',
          pnShopTitle: 'Soccer Ball Shop',
          pnKicks: 'Kicks',
          pnGoals: 'Goals',
          pnLives: 'Lives',
          pnHint: ' Swipe toward the goal, curve your finger for a banana kick!',
          pnWinSub: 'Unstoppable strike! You beat the keeper!',
          pnLoseSub: 'Target missed! Try curving your shot into the top corners.',
          pnEndlessSub: (g, sc) => `Great shootout! ${g} goals scored for ${sc} points!`,
          hkTitle: 'AIR HOCKEY',
          hkShopTitle: 'Table Shop',
          hkHint: ' Drag your mallet to smash the puck into the rival goal!',
          hkPvpHint: ' 2-Player Mode: both players slide simultaneously!',
          hkWinSub: 'Lightning smash! You dominated the Air Hockey table!',
          hkLoseSub: 'Opponent won this match. Try bank shots off the side rails!',
          hkStartBtn: 'Start Air Hockey',
          hkGoalLimit: 'Winning Score',
          hkG5: 'Quick (5 Goals)',
          hkG5Sub: 'Fast match',
          hkG7: 'Classic (7 Goals)',
          hkG7Sub: 'Arcade rules',
          byTitle: 'WHACK-A-CRITTER',
          byShopTitle: 'Mallet Shop',
          byHint: 'Tap the wild animals fast as they pop out! Avoid bombs!',
          byWinSub: 'Lightning reflexes! You tamed every wild critter!',
          byLoseSub: "Time's up! Tap faster to beat the target score.",
          byEndlessSub: (st, sc) => `Awesome! Reached Stage ${st} with ${sc} points!`,
          cpTitle: 'CLAW MACHINE',
          cpShopTitle: 'Claw Shop',
          cpCoins: 'Coins',
          cpPrizes: 'Prizes',
          cpLeft: '◀ LEFT',
          cpDrop: '▼ DROP!',
          cpRight: 'RIGHT ▶',
          cpWinSub: 'Yay! You grabbed the target plushie from the claw machine!',
          cpLoseSub: 'Out of coins! Center the claw directly above a plushie.',
          cpEndlessSub: (n) => `Nice haul! You grabbed ${n} plushies in one run!`,
          gsSpin: 'Spin',
          gsFoes: 'Rivals',
          gsDash: 'Whip',
          gsHint: ' Pull back & release anywhere to slam rival tops!',
          gsWinSub: 'Awesome! Your spinning top rules the arena!',
          gsLoseOut: 'Your spinning top got knocked out of the ring!',
          gsLoseSpin: 'Your top ran out of spin and toppled first.',
          gsEndlessSub: (w, ko) => `Survived to Wave ${w} with ${ko} rival knockouts!`,
          gsShopTitle: 'Top Shop',
          gsEndlessTitle: 'Endless Arena',
          dailyTitle: 'Daily Challenge',
          dailyDone: '✓ Cleared',
          dailyRewarded: '+3 ★ Daily Challenge Bonus!',
          endlessTitle: 'Endless Mode',
          shopUnlocked: (name) => `${name} unlocked & equipped!`,
          shopNeedStars: (n) => `Need ${n} more ★ to unlock!`,
          freeTag: 'Free',
          bkTime: 'Time',
          bkScore: 'Score',
          bkGoal: 'Goal',
          bkWinSub: 'Awesome! You crushed the arcade target score!',
          bkLoseSub: "Time's up! Give it one more rapid-fire shot.",
          bkEndlessSub: (st) => `Great run! You reached Stage ${st} in Endless Arcade!`,
          bkSwipeHint: '↑ Swipe upward to shoot the basketball!',
          cgTabLvl: 'Level Mode (50)',
          cgTabFree: 'Free Play / 2P',
          newBadge: 'NEW!',
          cgChooseMode: 'Choose Opponent',
          cgChooseBoard: 'Board Size',
          cgChooseSeed: 'Seed Style',
          cgEasy: 'Easy Bot',
          cgEasySub: 'Relaxed play',
          cgSmart: 'Smart Bot',
          cgSmartSub: 'Tactical AI',
          cgPvp: '2 Players',
          cgPvpSub: 'Pass & play',
          cgSz7: 'Classic (7 Holes)',
          cgSz7Sub: '98 seeds • Original rules',
          cgSz5: 'Quick (5 Holes)',
          cgSz5Sub: '50 seeds • Fast round',
          cgStartBtn: 'Start Congklak',
          cgYourTurn: 'YOUR TURN',
          cgBotTurn: 'BOT TURN',
          cgP1Turn: 'PLAYER 1',
          cgP2Turn: 'PLAYER 2',
          cgYou: 'You',
          cgBot: 'Bot',
          cgTapHint: 'Tap a pit on your side to sow seeds',
          cgP2TapHint: 'Player 2: tap a pit on your side',
          cgBotThinking: 'Bot is thinking...',
          cgInHand: (n) => ` In hand: ${n} seeds`,
          cgFreeTurn: 'FREE TURN! ✦',
          cgRelay: 'KEEP GOING! ↻',
          cgCapture: (n) => `CAPTURE! +${n} `,
          cgSweep: 'Sweeping remaining seeds...',
          cgWinSub: 'Awesome! Your storehouse beat the opponent!',
          cgLoseSub: 'Opponent took this round. Try another strategy!',
          cgDrawTitle: 'DRAW!',
          cgDrawSub: 'Evenly matched! Both storehouses have equal seeds.',
          cgChangeMode: 'Change Mode',
          cgPlayAgain: 'Play Again',
          comingSoon: 'Coming Soon',
          popular: 'POPULAR!',
          soonToast: 'Coming soon in the next update!',
          chooseGaco: 'Shooter Marble',
          continueLvl: () => 'Solo Play',
          starsProgress: (s, m) => `★ ${s} / ${m} Stars`,
          settings: 'Settings',
          volume: 'Volume',
          sfx: 'Sound Effects',
          subSfx: 'Glass clinks & dirt rolling audio',
          music: 'Music',
          subMusic: 'Gentle nostalgic background tune',
          darkMode: 'Dark Mode',
          subDark: 'Sleek dark or warm retro theme',
          vibration: 'Vibration',
          subVib: 'Haptic pulse on marble collisions',
          aimGuide: 'Aim Guide',
          subGuide: 'Trajectory dots & deflection preview',
          resolution: 'Resolution',
          maxFps: 'Maximum FPS',
          language: 'Language',
          langName: 'English',
          resetProgress: 'RESET PROGRESS',
          shots: 'Shots',
          marbles: 'Marbles',
          power: 'Power',
          pause: 'PAUSED',
          pauseSub: 'Adjust settings or return to the Game Nostalgia Home screen.',
          resume: 'Resume',
          restart: 'Restart Level',
          selectLevel: 'Select Level',
          quitHub: 'Home',
          winTitle: 'LEVEL CLEAR!',
          loseTitle: 'OUT OF SHOTS',
          winSub: 'Awesome! You knocked every target marble out of the chalk ring!',
          loseSub: 'Try adjusting your angle and flick strength.',
          collected: 'Collected',
          shotsLeft: 'Shots Left',
          nextLevel: 'Next Level',
          replay: 'Replay',
          allClear: 'All 100 Levels Mastered!',
          resLabels: ['Low', 'Medium', 'High'],
          resetDone: 'All progress has been reset.',
          stayMsg: (n) => n > 1 ? `Combo x${n}! Shoot again from here!` : 'Nice shot! Shoot again from here!',
          outMsg: 'Shooter rolled out, returning to start line.',
          dragHint: 'Pull back your shooter marble to flick!'
        }
      };

      const DEFAULT_SETTINGS = {
        volume: 1,
        sfx: true,
        music: true,
        bgmMode: 'auto',
        darkMode: false,
        kuraMode: 'light',
        kuraSkin: 'nostalgia',
        kuraShadow: 'lavender',
        kuraComp: 'sakuga',
        kuraAuraEl: 'arcane',
        kuraSc: {},
        vibration: true,
        aimGuide: true,
        gnCoachSeen: {},
        resolution: 3, // 1=Low(0.75), 2=Med(1.0), 3=High(DPR)
        maxFps: 3,     // 1=30, 2=45, 3=60
        lang: 'id',
        playerName: '',
        partyNames: ['', '', '', ''],
        skippedNamePrompt: false,
        unlockAll: false,
        tpBallId: 'emas',
        bdShuttleId: 'putih',
        bxSkinId: 's0',
        gcSkinId: 's0',
        seenBxTutorial: false,
        seenGcTutorial: false,
        bpSkinId: 's0',
        seenBpTutorial: false,
        ctSkinId: 's0',
        ctPlayColor: 'w',
        ctCamMode: '3d',
        seenCtTutorial: false,
        rmSkinId: 'batik',
        seenRmTutorial: false,
        dmSkinId: 'gading',
        cgBoardId: 'jati',
        kmBoardId: 'jati',
        bbDuckId: 'kuning',
        bxStadiumId: 'merah',
        gcStadiumId: 'biru',
        seenDmTutorial: false,
        gacoId: 'biru',
        seenTutorial: false,
        seenCgTutorial: false,
        cgMode: 'easy',
        cgSize: 7,
        cgSeedId: 'kuwuk',
        bkBallId: 'classic',
        seenBkTutorial: false,
        gsTopId: 'jati',
        seenGsTutorial: false,
        byMalletId: 'red',
        seenByTutorial: false,
        cpClawId: 'chrome',
        seenCpTutorial: false,
        pnBallId: 'classic',
        seenPnTutorial: false,
        hkThemeId: 'neon',
        hkMode: 'easy',
        hkGoal: 5,
        seenHkTutorial: false,
        knBallId: 'perca',
        seenKnTutorial: false,
        glRingId: 'rotan',
        seenGlTutorial: false,
        btRodId: 'kuning',
        seenBtTutorial: false,
        wdCoinId: 'kuningan',
        seenWdTutorial: false,
        ttDiscId: 'seng',
        seenTtTutorial: false,
        arCaseId: 'koral',
        seenArTutorial: false,
        ikRodId: 'merah',
        seenIkTutorial: false,
        lyKiteId: 'merahputih',
        seenLyTutorial: false,
        krSackId: 'goni',
        krArenaId: 'kampung',
          krCharId: 'merah',
          krChar2Id: 'pink',
          krP1Name: 'Player 1',
          krP2Name: 'Player 2',
        seenKrTutorial: false,
        kpCrackerId: 'putih',
        seenKpTutorial: false,
        ppGripId: 'polos',
        seenPpTutorial: false,
        difficulty: 'medium',
        tjCardId: 'monster',
        seenTjTutorial: false,
        ykRopeId: 'pelangi',
        seenYkTutorial: false,
        bbGunId: 'kayu',
        seenBbTutorial: false,
        kmStrikerId: 'gading',
        seenKmTutorial: false,
        ktSlingId: 'jambu',
        seenKtTutorial: false,
        tmCarId: 'magnum',
        seenTmTutorial: false,
        blBallId: 'pink',
        seenBlTutorial: false,
        tbTeamId: 'merah',
        seenTbTutorial: false,
        psTokenId: 'emas',
        seenPsTutorial: false,
        ekSkinId: 's0',
        seenEkTutorial: false,
        gbSkinId: 's0',
        seenGbTutorial: false,
        egSkinId: 's0',
        seenEgTutorial: false,
        sdSkinId: 's0',
        seenSdTutorial: false,
        pkSkinId: 's0',
        seenPkTutorial: false,
        skSkinId: 's0',
        seenSkTutorial: false,
        gmSkinId: 's0',
        seenGmTutorial: false,
        drSkinId: 's0',
        seenDrTutorial: false,
        lcSkinId: 's0',
        seenLcTutorial: false,
        pgSkinId: 's0',
        seenPgTutorial: false,
        utSkinId: 's0',
        seenUtTutorial: false,
        pwSkinId: 's0',
        seenPwTutorial: false,
        soSkinId: 's0',
        seenSoTutorial: false,
        suSkinId: 's0',
        seenSuTutorial: false,
        nkSkinId: 's0',
        seenNkTutorial: false,
        cySkinId: 's0',
        seenCyTutorial: false,
        pbSkinId: 's0',
        seenPbTutorial: false,
        brSkinId: 's0',
        seenBrTutorial: false,
        kdSkinId: 's0',
        seenKdTutorial: false,
        baSkinId: 's0',
        seenBaTutorial: false,
        srSkinId: 's0',
        seenSrTutorial: false,
        plSkinId: 's0',
        seenPlTutorial: false
      };

      const DEFAULT_PROGRESS = {
        highestUnlocked: 1,
        stars: {} // { "1": 3, "2": 2, ... }
      };

      function safeGet(k) { try { return worldLocal.getItem(k); } catch (_) { return null; } }
      function safeSet(k, v) { try { worldLocal.setItem(k, v); } catch (_) {} }

      function loadSettings() {
        try {
          const raw = safeGet(STORAGE_SETTINGS);
          if (!raw) return { ...DEFAULT_SETTINGS, gnCoachSeen: {} };
          const parsed = JSON.parse(raw);
          return {
            ...DEFAULT_SETTINGS,
            ...parsed,
            gnCoachSeen: (parsed && parsed.gnCoachSeen && typeof parsed.gnCoachSeen === 'object') ? { ...parsed.gnCoachSeen } : {}
          };
        } catch (_) { return { ...DEFAULT_SETTINGS, gnCoachSeen: {} }; }
      }

      function loadProgress() {
        try {
          const raw = safeGet(STORAGE_PROGRESS);
          if (!raw) return { ...DEFAULT_PROGRESS, stars: {} };
          const p = JSON.parse(raw);
          return {
            highestUnlocked: Math.max(1, Number(p.highestUnlocked) || 1),
            stars: p.stars && typeof p.stars === 'object' ? p.stars : {}
          };
        } catch (_) { return { ...DEFAULT_PROGRESS, stars: {} }; }
      }

      const DEFAULT_CG_STATS = { wins: 0, played: 0, stars: 0, bestStore: 0 };
      function loadCgStats() {
        try {
          const raw = safeGet(STORAGE_CONGKLAK);
          if (!raw) return { ...DEFAULT_CG_STATS };
          const p = JSON.parse(raw);
          return {
            wins: Number(p.wins) || 0,
            played: Number(p.played) || 0,
            stars: Number(p.stars) || 0,
            bestStore: Number(p.bestStore) || 0
          };
        } catch (_) { return { ...DEFAULT_CG_STATS }; }
      }

      let settings = loadSettings();
      if (!settings.v33Theme) { settings.kuraSkin = 'nostalgia'; settings.v33Theme = true; }
      if (settings.kuraSkin === 'glass') settings.kuraSkin = 'nostalgia';
      if (!settings.v180DefaultTheme) {
        if (!settings.kuraSkin || settings.kuraSkin === 'kertas') settings.kuraSkin = 'nostalgia';
        settings.v180DefaultTheme = true;
        saveSettings();
      }
      if (!settings.v134SakugaDefault) { settings.kuraComp = 'sakuga'; settings.v134SakugaDefault = true; saveSettings(); }
      if (!GN_DEV && !GN_TESTER_BUILD) settings.unlockAll = false;
      let progress = loadProgress();
      let cgStats = loadCgStats();
      function saveSettings() { safeSet(STORAGE_SETTINGS, JSON.stringify(settings)); }
      function saveProgress() { safeSet(STORAGE_PROGRESS, JSON.stringify(progress)); if (typeof gnSyncRaporProgress === 'function') gnSyncRaporProgress(); }
      function saveCgStats() { safeSet(STORAGE_CONGKLAK, JSON.stringify(cgStats)); if (typeof gnSyncRaporProgress === 'function') gnSyncRaporProgress(); }

      function t(key) { return (TEXT[settings.lang] || TEXT.id)[key]; }

      const DEFAULT_META = {
        bonusStars: 0,
        spentStars: 0,
        dailyDone: {},
        completedGames: {},
        unlocked: {
          gaco: ['biru', 'merah'],
          seed: ['kuwuk', 'sawo'],
          cgboard: ['jati'],
          kmboard: ['jati'],
          bbduck: ['kuning', 'putih'],
          bxstadium: ['merah', 'biru'],
          gcstadium: ['biru', 'merah'],
          krarena: ['kampung'],
          krchar: ['merah', 'pink'],
          ball: ['classic'],
          gasing: ['jati', 'biru'],
          mallet: ['red', 'wood'],
          claw: ['chrome', 'pink'],
          soccer: ['classic', 'garuda'],
          hockey: ['neon', 'ice'],
          canball: ['perca', 'kasti'],
          ring: ['rotan', 'merah'],
          rod: ['kuning', 'wulung'],
          coin: ['kuningan', 'pingpong'],
          disc: ['seng', 'merahputih'],
          aircase: ['koral', 'biru'],
          ikanrod: ['merah', 'kuning'],
          kite: ['merahputih', 'pelangi'],
          sack: ['goni', 'beras'],
          cracker: ['putih', 'udang'],
          grip: ['polos', 'kapur'],
          card: ['monster', 'tazos'],
          rope: ['pelangi', 'merah'],
          gun: ['kayu', 'neon'],
          striker: ['gading', 'merah'],
          sling: ['jambu', 'karetmerah'],
          tamiya: ['magnum', 'sonic'],
          bekelball: ['pink', 'biru'],
          tugteam: ['merah', 'hijau'],
          pushcoin: ['emas', 'perak'],
          ekskin: ['s0', 's1'],
          gbskin: ['s0', 's1'],
          egskin: ['s0', 's1'],
          sdskin: ['s0', 's1'],
          pkskin: ['s0', 's1'],
          skskin: ['s0', 's1'],
          gmskin: ['s0', 's1'],
          drskin: ['s0', 's1'],
          lcskin: ['s0', 's1'],
          pgskin: ['s0', 's1'],
          utskin: ['s0', 's1'],
          pwskin: ['s0', 's1'],
          soskin: ['s0', 's1'],
          suskin: ['s0', 's1'],
          nkskin: ['s0', 's1'],
          cyskin: ['s0', 's1'],
          pbskin: ['s0', 's1'],
          brskin: ['s0', 's1'],
          kdskin: ['s0', 's1'],
          baskin: ['s0', 's1'],
          srskin: ['s0', 's1'],
          plskin: ['s0', 's1'],
          bxskin: ['s0', 's1'],
          gcskin: ['s0', 's1'],
          bpskin: ['s0', 's1'],
          ctskin: ['s0', 's1', 's2', 's3', 's4', 's5'],
          rmskin: ['batik', 'biru'],
          dmskin: ['gading', 'hijau'],
          kuraSkins: ['nostalgia', 'kertas']
        },
        klEndless: { bestWave: 0, bestScore: 0 },
        cgLevels: { highestUnlocked: 1, stars: {} },
        cgEndless: { bestStreak: 0, bestStore: 0 },
        bkLevels: { highestUnlocked: 1, stars: {} },
        bkEndless: { bestScore: 0, bestStage: 1 },
        gsLevels: { highestUnlocked: 1, stars: {} },
        gsEndless: { bestWave: 0, bestKO: 0 },
        byLevels: { highestUnlocked: 1, stars: {} },
        byEndless: { bestScore: 0, bestStage: 1 },
        cpLevels: { highestUnlocked: 1, stars: {} },
        cpEndless: { bestPrizes: 0, bestScore: 0 },
        pnLevels: { highestUnlocked: 1, stars: {} },
        pnEndless: { bestGoals: 0, bestScore: 0 },
        hkLevels: { highestUnlocked: 1, stars: {} },
        hkEndless: { bestStreak: 0, bestWins: 0 },
        knLevels: { highestUnlocked: 1, stars: {} },
        knEndless: { bestWave: 0, bestCans: 0 },
        glLevels: { highestUnlocked: 1, stars: {} },
        glEndless: { bestPrizes: 0, bestScore: 0 },
        btLevels: { highestUnlocked: 1, stars: {} },
        btEndless: { bestStood: 0 },
        wdLevels: { highestUnlocked: 1, stars: {} },
        wdEndless: { bestWave: 0, bestScore: 0 },
        ttLevels: { highestUnlocked: 1, stars: {} },
        ttEndless: { bestCleared: 0 },
        arLevels: { highestUnlocked: 1, stars: {} },
        arEndless: { bestStage: 1, bestRings: 0 },
        ikLevels: { highestUnlocked: 1, stars: {} },
        ikEndless: { bestCaught: 0 },
        lyLevels: { highestUnlocked: 1, stars: {} },
        lyEndless: { bestCuts: 0 },
        krLevels: { highestUnlocked: 1, stars: {} },
        krEndless: { bestDist: 0 },
        kpLevels: { highestUnlocked: 1, stars: {} },
        kpEndless: { bestEaten: 0 },
        ppLevels: { highestUnlocked: 1, stars: {} },
        ppEndless: { bestHeight: 0 },
        tjLevels: { highestUnlocked: 1, stars: {} },
        tjEndless: { bestFlipped: 0 },
        ykLevels: { highestUnlocked: 1, stars: {} },
        ykEndless: { bestCleared: 0 },
        bbLevels: { highestUnlocked: 1, stars: {} },
        bbEndless: { bestScore: 0 },
        kmLevels: { highestUnlocked: 1, stars: {} },
        kmEndless: { bestPocketed: 0 },
        ktLevels: { highestUnlocked: 1, stars: {} },
        ktEndless: { bestMangoes: 0 },
        tmLevels: { highestUnlocked: 1, stars: {} },
        tmEndless: { bestLaps: 0 },
        blLevels: { highestUnlocked: 1, stars: {} },
        blEndless: { bestPits: 0 },
        tbLevels: { highestUnlocked: 1, stars: {} },
        tbEndless: { bestStreak: 0 },
        psLevels: { highestUnlocked: 1, stars: {} },
        psEndless: { bestScore: 0 },
        ekLevels: { highestUnlocked: 1, stars: {} },
        ekEndless: { best: 0 },
        gbLevels: { highestUnlocked: 1, stars: {} },
        gbEndless: { best: 0 },
        egLevels: { highestUnlocked: 1, stars: {} },
        egEndless: { best: 0 },
        sdLevels: { highestUnlocked: 1, stars: {} },
        sdEndless: { best: 0 },
        pkLevels: { highestUnlocked: 1, stars: {} },
        pkEndless: { best: 0 },
        skLevels: { highestUnlocked: 1, stars: {} },
        skEndless: { best: 0 },
        gmLevels: { highestUnlocked: 1, stars: {} },
        gmEndless: { best: 0 },
        drLevels: { highestUnlocked: 1, stars: {} },
        drEndless: { best: 0 },
        lcLevels: { highestUnlocked: 1, stars: {} },
        lcEndless: { best: 0 },
        pgLevels: { highestUnlocked: 1, stars: {} },
        pgEndless: { best: 0 },
        utLevels: { highestUnlocked: 1, stars: {} },
        utEndless: { best: 0 },
        pwLevels: { highestUnlocked: 1, stars: {} },
        pwEndless: { best: 0 },
        soLevels: { highestUnlocked: 1, stars: {} },
        soEndless: { best: 0 },
        suLevels: { highestUnlocked: 1, stars: {} },
        suEndless: { best: 0 },
        nkLevels: { highestUnlocked: 1, stars: {} },
        nkEndless: { best: 0 },
        cyLevels: { highestUnlocked: 1, stars: {} },
        cyEndless: { best: 0 },
        pbLevels: { highestUnlocked: 1, stars: {} },
        pbEndless: { best: 0 },
        brLevels: { highestUnlocked: 1, stars: {} },
        brEndless: { best: 0 },
        kdLevels: { highestUnlocked: 1, stars: {} },
        kdEndless: { best: 0 },
        baLevels: { highestUnlocked: 1, stars: {} },
        baEndless: { best: 0 },
        srLevels: { highestUnlocked: 1, stars: {} },
        srEndless: { best: 0 },
        plLevels: { highestUnlocked: 1, stars: {} },
        plEndless: { best: 0 },
        bxLevels: { highestUnlocked: 1, stars: {} },
        bxEndless: { best: 0 },
        gcLevels: { highestUnlocked: 1, stars: {} },
        gcEndless: { best: 0 },
        bpLevels: { highestUnlocked: 1, stars: {} },
        bpEndless: { best: 0 },
        ctLevels: { highestUnlocked: 1, stars: {} },
        ctEndless: { best: 0 },
        rmLevels: { highestUnlocked: 1, stars: {} },
        rmEndless: { bestStreak: 0 },
        rmStats: { wins: 0, played: 0, highestVal: 0, curStreak: 0, bestStreak: 0 },
        dmLevels: { highestUnlocked: 1, stars: {} },
        dmEndless: { bestStreak: 0 },
        dmStats: { matches: 0, wins: 0, losses: 0, lowestPip: null, curStreak: 0, bestStreak: 0 }
      };

      function loadMeta() {
        try {
          const raw = safeGet(STORAGE_META);
          if (!raw) return JSON.parse(JSON.stringify(DEFAULT_META));
          const p = JSON.parse(raw);
          const extraUnlocked = {};
          if (p.unlocked && typeof p.unlocked === 'object') {
            for (const k in p.unlocked) {
              if (Array.isArray(p.unlocked[k])) extraUnlocked[k] = p.unlocked[k];
            }
          }
          const extraTop = {};
          for (const k of Object.keys(p)) { if (!(k in DEFAULT_META)) extraTop[k] = p[k]; }
          return {
            ...extraTop,
            bonusStars: Number(p.bonusStars) || 0,
            spentStars: Number(p.spentStars) || 0,
            dailyDone: p.dailyDone && typeof p.dailyDone === 'object' ? p.dailyDone : {},
            completedGames: p.completedGames && typeof p.completedGames === 'object' ? p.completedGames : {},
            unlocked: {
              ...extraUnlocked,
              gaco: Array.isArray(p.unlocked?.gaco) ? p.unlocked.gaco : ['biru', 'merah'],
              seed: Array.isArray(p.unlocked?.seed) ? p.unlocked.seed : ['kuwuk', 'sawo'],
              ball: Array.isArray(p.unlocked?.ball) ? p.unlocked.ball : ['classic'],
              gasing: Array.isArray(p.unlocked?.gasing) ? p.unlocked.gasing : ['jati', 'biru'],
              mallet: Array.isArray(p.unlocked?.mallet) ? p.unlocked.mallet : ['red', 'wood'],
              claw: Array.isArray(p.unlocked?.claw) ? p.unlocked.claw : ['chrome', 'pink'],
              soccer: Array.isArray(p.unlocked?.soccer) ? p.unlocked.soccer : ['classic', 'garuda'],
              hockey: Array.isArray(p.unlocked?.hockey) ? p.unlocked.hockey : ['neon', 'ice'],
              canball: Array.isArray(p.unlocked?.canball) ? p.unlocked.canball : ['perca', 'kasti'],
              ring: Array.isArray(p.unlocked?.ring) ? p.unlocked.ring : ['rotan', 'merah'],
              rod: Array.isArray(p.unlocked?.rod) ? p.unlocked.rod : ['kuning', 'wulung'],
              coin: Array.isArray(p.unlocked?.coin) ? p.unlocked.coin : ['kuningan', 'pingpong'],
              disc: Array.isArray(p.unlocked?.disc) ? p.unlocked.disc : ['seng', 'merahputih'],
              aircase: Array.isArray(p.unlocked?.aircase) ? p.unlocked.aircase : ['koral', 'biru'],
              ikanrod: Array.isArray(p.unlocked?.ikanrod) ? p.unlocked.ikanrod : ['merah', 'kuning'],
              kite: Array.isArray(p.unlocked?.kite) ? p.unlocked.kite : ['merahputih', 'pelangi'],
              sack: Array.isArray(p.unlocked?.sack) ? p.unlocked.sack : ['goni', 'beras'],
              cracker: Array.isArray(p.unlocked?.cracker) ? p.unlocked.cracker : ['putih', 'udang'],
              grip: Array.isArray(p.unlocked?.grip) ? p.unlocked.grip : ['polos', 'kapur'],
              card: Array.isArray(p.unlocked?.card) ? p.unlocked.card : ['monster', 'tazos'],
              rope: Array.isArray(p.unlocked?.rope) ? p.unlocked.rope : ['pelangi', 'merah'],
              gun: Array.isArray(p.unlocked?.gun) ? p.unlocked.gun : ['kayu', 'neon'],
              striker: Array.isArray(p.unlocked?.striker) ? p.unlocked.striker : ['gading', 'merah'],
              sling: Array.isArray(p.unlocked?.sling) ? p.unlocked.sling : ['jambu', 'karetmerah'],
              tamiya: Array.isArray(p.unlocked?.tamiya) ? p.unlocked.tamiya : ['magnum', 'sonic'],
              bekelball: Array.isArray(p.unlocked?.bekelball) ? p.unlocked.bekelball : ['pink', 'biru'],
              tugteam: Array.isArray(p.unlocked?.tugteam) ? p.unlocked.tugteam : ['merah', 'hijau'],
              pushcoin: Array.isArray(p.unlocked?.pushcoin) ? p.unlocked.pushcoin : ['emas', 'perak'],
              ekskin: Array.isArray(p.unlocked?.ekskin) ? p.unlocked.ekskin : ['s0', 's1'],
              gbskin: Array.isArray(p.unlocked?.gbskin) ? p.unlocked.gbskin : ['s0', 's1'],
              egskin: Array.isArray(p.unlocked?.egskin) ? p.unlocked.egskin : ['s0', 's1'],
              sdskin: Array.isArray(p.unlocked?.sdskin) ? p.unlocked.sdskin : ['s0', 's1'],
              pkskin: Array.isArray(p.unlocked?.pkskin) ? p.unlocked.pkskin : ['s0', 's1'],
              skskin: Array.isArray(p.unlocked?.skskin) ? p.unlocked.skskin : ['s0', 's1'],
              gmskin: Array.isArray(p.unlocked?.gmskin) ? p.unlocked.gmskin : ['s0', 's1'],
              drskin: Array.isArray(p.unlocked?.drskin) ? p.unlocked.drskin : ['s0', 's1'],
              lcskin: Array.isArray(p.unlocked?.lcskin) ? p.unlocked.lcskin : ['s0', 's1'],
              pgskin: Array.isArray(p.unlocked?.pgskin) ? p.unlocked.pgskin : ['s0', 's1'],
              utskin: Array.isArray(p.unlocked?.utskin) ? p.unlocked.utskin : ['s0', 's1'],
              pwskin: Array.isArray(p.unlocked?.pwskin) ? p.unlocked.pwskin : ['s0', 's1'],
              soskin: Array.isArray(p.unlocked?.soskin) ? p.unlocked.soskin : ['s0', 's1'],
              suskin: Array.isArray(p.unlocked?.suskin) ? p.unlocked.suskin : ['s0', 's1'],
              nkskin: Array.isArray(p.unlocked?.nkskin) ? p.unlocked.nkskin : ['s0', 's1'],
              cyskin: Array.isArray(p.unlocked?.cyskin) ? p.unlocked.cyskin : ['s0', 's1'],
              pbskin: Array.isArray(p.unlocked?.pbskin) ? p.unlocked.pbskin : ['s0', 's1'],
              brskin: Array.isArray(p.unlocked?.brskin) ? p.unlocked.brskin : ['s0', 's1'],
              kdskin: Array.isArray(p.unlocked?.kdskin) ? p.unlocked.kdskin : ['s0', 's1'],
              baskin: Array.isArray(p.unlocked?.baskin) ? p.unlocked.baskin : ['s0', 's1'],
              srskin: Array.isArray(p.unlocked?.srskin) ? p.unlocked.srskin : ['s0', 's1'],
              plskin: Array.isArray(p.unlocked?.plskin) ? p.unlocked.plskin : ['s0', 's1'],
              bxskin: Array.isArray(p.unlocked?.bxskin) ? p.unlocked.bxskin : ['s0', 's1'],
              gcskin: Array.isArray(p.unlocked?.gcskin) ? p.unlocked.gcskin : ['s0', 's1'],
              gcstadium: Array.isArray(p.unlocked?.gcstadium) ? p.unlocked.gcstadium : ['biru', 'merah'],
              krarena: Array.isArray(p.unlocked?.krarena) ? p.unlocked.krarena : ['kampung'],
              krchar: Array.isArray(p.unlocked?.krchar) ? p.unlocked.krchar : ['merah', 'pink'],
              bpskin: Array.isArray(p.unlocked?.bpskin) ? p.unlocked.bpskin : ['s0', 's1'],
              ctskin: ['s0', 's1', 's2', 's3', 's4', 's5'],
              rmskin: Array.isArray(p.unlocked?.rmskin) ? p.unlocked.rmskin : ['batik', 'biru'],
              dmskin: Array.isArray(p.unlocked?.dmskin) ? p.unlocked.dmskin : ['gading', 'hijau'],
              kuraSkins: Array.isArray(p.unlocked?.kuraSkins) ? p.unlocked.kuraSkins : ['nostalgia', 'kertas']
            },
            klEndless: { bestWave: Number(p.klEndless?.bestWave) || 0, bestScore: Number(p.klEndless?.bestScore) || 0 },
            cgLevels: {
              highestUnlocked: Math.max(1, Number(p.cgLevels?.highestUnlocked) || 1),
              stars: p.cgLevels?.stars && typeof p.cgLevels.stars === 'object' ? p.cgLevels.stars : {}
            },
            cgEndless: { bestStreak: Number(p.cgEndless?.bestStreak) || 0, bestStore: Number(p.cgEndless?.bestStore) || 0 },
            bkLevels: {
              highestUnlocked: Math.max(1, Number(p.bkLevels?.highestUnlocked) || 1),
              stars: p.bkLevels?.stars && typeof p.bkLevels.stars === 'object' ? p.bkLevels.stars : {}
            },
            bkEndless: { bestScore: Number(p.bkEndless?.bestScore) || 0, bestStage: Math.max(1, Number(p.bkEndless?.bestStage) || 1) },
            gsLevels: {
              highestUnlocked: Math.max(1, Number(p.gsLevels?.highestUnlocked) || 1),
              stars: p.gsLevels?.stars && typeof p.gsLevels.stars === 'object' ? p.gsLevels.stars : {}
            },
            gsEndless: { bestWave: Number(p.gsEndless?.bestWave) || 0, bestKO: Number(p.gsEndless?.bestKO) || 0 },
            byLevels: {
              highestUnlocked: Math.max(1, Number(p.byLevels?.highestUnlocked) || 1),
              stars: p.byLevels?.stars && typeof p.byLevels.stars === 'object' ? p.byLevels.stars : {}
            },
            byEndless: { bestScore: Number(p.byEndless?.bestScore) || 0, bestStage: Math.max(1, Number(p.byEndless?.bestStage) || 1) },
            cpLevels: {
              highestUnlocked: Math.max(1, Number(p.cpLevels?.highestUnlocked) || 1),
              stars: p.cpLevels?.stars && typeof p.cpLevels.stars === 'object' ? p.cpLevels.stars : {}
            },
            cpEndless: { bestPrizes: Number(p.cpEndless?.bestPrizes) || 0, bestScore: Number(p.cpEndless?.bestScore) || 0 },
            pnLevels: {
              highestUnlocked: Math.max(1, Number(p.pnLevels?.highestUnlocked) || 1),
              stars: p.pnLevels?.stars && typeof p.pnLevels.stars === 'object' ? p.pnLevels.stars : {}
            },
            pnEndless: { bestGoals: Number(p.pnEndless?.bestGoals) || 0, bestScore: Number(p.pnEndless?.bestScore) || 0 },
            hkLevels: {
              highestUnlocked: Math.max(1, Number(p.hkLevels?.highestUnlocked) || 1),
              stars: p.hkLevels?.stars && typeof p.hkLevels.stars === 'object' ? p.hkLevels.stars : {}
            },
            hkEndless: { bestStreak: Number(p.hkEndless?.bestStreak) || 0, bestWins: Number(p.hkEndless?.bestWins) || 0 },
            knLevels: {
              highestUnlocked: Math.max(1, Number(p.knLevels?.highestUnlocked) || 1),
              stars: p.knLevels?.stars && typeof p.knLevels.stars === 'object' ? p.knLevels.stars : {}
            },
            knEndless: { bestWave: Number(p.knEndless?.bestWave) || 0, bestCans: Number(p.knEndless?.bestCans) || 0 },
            glLevels: {
              highestUnlocked: Math.max(1, Number(p.glLevels?.highestUnlocked) || 1),
              stars: p.glLevels?.stars && typeof p.glLevels.stars === 'object' ? p.glLevels.stars : {}
            },
            glEndless: { bestPrizes: Number(p.glEndless?.bestPrizes) || 0, bestScore: Number(p.glEndless?.bestScore) || 0 },
            btLevels: {
              highestUnlocked: Math.max(1, Number(p.btLevels?.highestUnlocked) || 1),
              stars: p.btLevels?.stars && typeof p.btLevels.stars === 'object' ? p.btLevels.stars : {}
            },
            btEndless: { bestStood: Number(p.btEndless?.bestStood) || 0 },
            wdLevels: {
              highestUnlocked: Math.max(1, Number(p.wdLevels?.highestUnlocked) || 1),
              stars: p.wdLevels?.stars && typeof p.wdLevels.stars === 'object' ? p.wdLevels.stars : {}
            },
            wdEndless: { bestWave: Number(p.wdEndless?.bestWave) || 0, bestScore: Number(p.wdEndless?.bestScore) || 0 },
            ttLevels: {
              highestUnlocked: Math.max(1, Number(p.ttLevels?.highestUnlocked) || 1),
              stars: p.ttLevels?.stars && typeof p.ttLevels.stars === 'object' ? p.ttLevels.stars : {}
            },
            ttEndless: { bestCleared: Number(p.ttEndless?.bestCleared) || 0 },
            arLevels: {
              highestUnlocked: Math.max(1, Number(p.arLevels?.highestUnlocked) || 1),
              stars: p.arLevels?.stars && typeof p.arLevels.stars === 'object' ? p.arLevels.stars : {}
            },
            arEndless: { bestStage: Math.max(1, Number(p.arEndless?.bestStage) || 1), bestRings: Number(p.arEndless?.bestRings) || 0 },
            ikLevels: {
              highestUnlocked: Math.max(1, Number(p.ikLevels?.highestUnlocked) || 1),
              stars: p.ikLevels?.stars && typeof p.ikLevels.stars === 'object' ? p.ikLevels.stars : {}
            },
            ikEndless: { bestCaught: Number(p.ikEndless?.bestCaught) || 0 },
            lyLevels: {
              highestUnlocked: Math.max(1, Number(p.lyLevels?.highestUnlocked) || 1),
              stars: p.lyLevels?.stars && typeof p.lyLevels.stars === 'object' ? p.lyLevels.stars : {}
            },
            lyEndless: { bestCuts: Number(p.lyEndless?.bestCuts) || 0 },
            krLevels: {
              highestUnlocked: Math.max(1, Number(p.krLevels?.highestUnlocked) || 1),
              stars: p.krLevels?.stars && typeof p.krLevels.stars === 'object' ? p.krLevels.stars : {}
            },
            krEndless: { bestDist: Number(p.krEndless?.bestDist) || 0 },
            kpLevels: {
              highestUnlocked: Math.max(1, Number(p.kpLevels?.highestUnlocked) || 1),
              stars: p.kpLevels?.stars && typeof p.kpLevels.stars === 'object' ? p.kpLevels.stars : {}
            },
            kpEndless: { bestEaten: Number(p.kpEndless?.bestEaten) || 0 },
            ppLevels: {
              highestUnlocked: Math.max(1, Number(p.ppLevels?.highestUnlocked) || 1),
              stars: p.ppLevels?.stars && typeof p.ppLevels.stars === 'object' ? p.ppLevels.stars : {}
            },
            ppEndless: { bestHeight: Number(p.ppEndless?.bestHeight) || 0 },
            tjLevels: {
              highestUnlocked: Math.max(1, Number(p.tjLevels?.highestUnlocked) || 1),
              stars: p.tjLevels?.stars && typeof p.tjLevels.stars === 'object' ? p.tjLevels.stars : {}
            },
            tjEndless: { bestFlipped: Number(p.tjEndless?.bestFlipped) || 0 },
            ykLevels: {
              highestUnlocked: Math.max(1, Number(p.ykLevels?.highestUnlocked) || 1),
              stars: p.ykLevels?.stars && typeof p.ykLevels.stars === 'object' ? p.ykLevels.stars : {}
            },
            ykEndless: { bestCleared: Number(p.ykEndless?.bestCleared) || 0 },
            bbLevels: {
              highestUnlocked: Math.max(1, Number(p.bbLevels?.highestUnlocked) || 1),
              stars: p.bbLevels?.stars && typeof p.bbLevels.stars === 'object' ? p.bbLevels.stars : {}
            },
            bbEndless: { bestScore: Number(p.bbEndless?.bestScore) || 0 },
            kmLevels: {
              highestUnlocked: Math.max(1, Number(p.kmLevels?.highestUnlocked) || 1),
              stars: p.kmLevels?.stars && typeof p.kmLevels.stars === 'object' ? p.kmLevels.stars : {}
            },
            kmEndless: { bestPocketed: Number(p.kmEndless?.bestPocketed) || 0 },
            ktLevels: {
              highestUnlocked: Math.max(1, Number(p.ktLevels?.highestUnlocked) || 1),
              stars: p.ktLevels?.stars && typeof p.ktLevels.stars === 'object' ? p.ktLevels.stars : {}
            },
            ktEndless: { bestMangoes: Number(p.ktEndless?.bestMangoes) || 0 },
            tmLevels: {
              highestUnlocked: Math.max(1, Number(p.tmLevels?.highestUnlocked) || 1),
              stars: p.tmLevels?.stars && typeof p.tmLevels.stars === 'object' ? p.tmLevels.stars : {}
            },
            tmEndless: { bestLaps: Number(p.tmEndless?.bestLaps) || 0 },
            blLevels: {
              highestUnlocked: Math.max(1, Number(p.blLevels?.highestUnlocked) || 1),
              stars: p.blLevels?.stars && typeof p.blLevels.stars === 'object' ? p.blLevels.stars : {}
            },
            blEndless: { bestPits: Number(p.blEndless?.bestPits) || 0 },
            tbLevels: {
              highestUnlocked: Math.max(1, Number(p.tbLevels?.highestUnlocked) || 1),
              stars: p.tbLevels?.stars && typeof p.tbLevels.stars === 'object' ? p.tbLevels.stars : {}
            },
            tbEndless: { bestStreak: Number(p.tbEndless?.bestStreak) || 0 },
            psLevels: {
              highestUnlocked: Math.max(1, Number(p.psLevels?.highestUnlocked) || 1),
              stars: p.psLevels?.stars && typeof p.psLevels.stars === 'object' ? p.psLevels.stars : {}
            },
            psEndless: { bestScore: Number(p.psEndless?.bestScore) || 0 },
            ekLevels: { highestUnlocked: Math.max(1, Number(p.ekLevels?.highestUnlocked) || 1), stars: p.ekLevels?.stars && typeof p.ekLevels.stars === 'object' ? p.ekLevels.stars : {} },
            ekEndless: { best: Number(p.ekEndless?.best) || 0 },
            gbLevels: { highestUnlocked: Math.max(1, Number(p.gbLevels?.highestUnlocked) || 1), stars: p.gbLevels?.stars && typeof p.gbLevels.stars === 'object' ? p.gbLevels.stars : {} },
            gbEndless: { best: Number(p.gbEndless?.best) || 0 },
            egLevels: { highestUnlocked: Math.max(1, Number(p.egLevels?.highestUnlocked) || 1), stars: p.egLevels?.stars && typeof p.egLevels.stars === 'object' ? p.egLevels.stars : {} },
            egEndless: { best: Number(p.egEndless?.best) || 0 },
            sdLevels: { highestUnlocked: Math.max(1, Number(p.sdLevels?.highestUnlocked) || 1), stars: p.sdLevels?.stars && typeof p.sdLevels.stars === 'object' ? p.sdLevels.stars : {} },
            sdEndless: { best: Number(p.sdEndless?.best) || 0 },
            pkLevels: { highestUnlocked: Math.max(1, Number(p.pkLevels?.highestUnlocked) || 1), stars: p.pkLevels?.stars && typeof p.pkLevels.stars === 'object' ? p.pkLevels.stars : {} },
            pkEndless: { best: Number(p.pkEndless?.best) || 0 },
            skLevels: { highestUnlocked: Math.max(1, Number(p.skLevels?.highestUnlocked) || 1), stars: p.skLevels?.stars && typeof p.skLevels.stars === 'object' ? p.skLevels.stars : {} },
            skEndless: { best: Number(p.skEndless?.best) || 0 },
            gmLevels: { highestUnlocked: Math.max(1, Number(p.gmLevels?.highestUnlocked) || 1), stars: p.gmLevels?.stars && typeof p.gmLevels.stars === 'object' ? p.gmLevels.stars : {} },
            gmEndless: { best: Number(p.gmEndless?.best) || 0 },
            drLevels: { highestUnlocked: Math.max(1, Number(p.drLevels?.highestUnlocked) || 1), stars: p.drLevels?.stars && typeof p.drLevels.stars === 'object' ? p.drLevels.stars : {} },
            drEndless: { best: Number(p.drEndless?.best) || 0 },
            lcLevels: { highestUnlocked: Math.max(1, Number(p.lcLevels?.highestUnlocked) || 1), stars: p.lcLevels?.stars && typeof p.lcLevels.stars === 'object' ? p.lcLevels.stars : {} },
            lcEndless: { best: Number(p.lcEndless?.best) || 0 },
            pgLevels: { highestUnlocked: Math.max(1, Number(p.pgLevels?.highestUnlocked) || 1), stars: p.pgLevels?.stars && typeof p.pgLevels.stars === 'object' ? p.pgLevels.stars : {} },
            pgEndless: { best: Number(p.pgEndless?.best) || 0 },
            utLevels: { highestUnlocked: Math.max(1, Number(p.utLevels?.highestUnlocked) || 1), stars: p.utLevels?.stars && typeof p.utLevels.stars === 'object' ? p.utLevels.stars : {} },
            utEndless: { best: Number(p.utEndless?.best) || 0 },
            pwLevels: { highestUnlocked: Math.max(1, Number(p.pwLevels?.highestUnlocked) || 1), stars: p.pwLevels?.stars && typeof p.pwLevels.stars === 'object' ? p.pwLevels.stars : {} },
            pwEndless: { best: Number(p.pwEndless?.best) || 0 },
            soLevels: { highestUnlocked: Math.max(1, Number(p.soLevels?.highestUnlocked) || 1), stars: p.soLevels?.stars && typeof p.soLevels.stars === 'object' ? p.soLevels.stars : {} },
            soEndless: { best: Number(p.soEndless?.best) || 0 },
            suLevels: { highestUnlocked: Math.max(1, Number(p.suLevels?.highestUnlocked) || 1), stars: p.suLevels?.stars && typeof p.suLevels.stars === 'object' ? p.suLevels.stars : {} },
            suEndless: { best: Number(p.suEndless?.best) || 0 },
            nkLevels: { highestUnlocked: Math.max(1, Number(p.nkLevels?.highestUnlocked) || 1), stars: p.nkLevels?.stars && typeof p.nkLevels.stars === 'object' ? p.nkLevels.stars : {} },
            nkEndless: { best: Number(p.nkEndless?.best) || 0 },
            cyLevels: { highestUnlocked: Math.max(1, Number(p.cyLevels?.highestUnlocked) || 1), stars: p.cyLevels?.stars && typeof p.cyLevels.stars === 'object' ? p.cyLevels.stars : {} },
            cyEndless: { best: Number(p.cyEndless?.best) || 0 },
            pbLevels: { highestUnlocked: Math.max(1, Number(p.pbLevels?.highestUnlocked) || 1), stars: p.pbLevels?.stars && typeof p.pbLevels.stars === 'object' ? p.pbLevels.stars : {} },
            pbEndless: { best: Number(p.pbEndless?.best) || 0 },
            brLevels: { highestUnlocked: Math.max(1, Number(p.brLevels?.highestUnlocked) || 1), stars: p.brLevels?.stars && typeof p.brLevels.stars === 'object' ? p.brLevels.stars : {} },
            brEndless: { best: Number(p.brEndless?.best) || 0 },
            kdLevels: { highestUnlocked: Math.max(1, Number(p.kdLevels?.highestUnlocked) || 1), stars: p.kdLevels?.stars && typeof p.kdLevels.stars === 'object' ? p.kdLevels.stars : {} },
            kdEndless: { best: Number(p.kdEndless?.best) || 0 },
            baLevels: { highestUnlocked: Math.max(1, Number(p.baLevels?.highestUnlocked) || 1), stars: p.baLevels?.stars && typeof p.baLevels.stars === 'object' ? p.baLevels.stars : {} },
            baEndless: { best: Number(p.baEndless?.best) || 0 },
            srLevels: { highestUnlocked: Math.max(1, Number(p.srLevels?.highestUnlocked) || 1), stars: p.srLevels?.stars && typeof p.srLevels.stars === 'object' ? p.srLevels.stars : {} },
            srEndless: { best: Number(p.srEndless?.best) || 0 },
            plLevels: { highestUnlocked: Math.max(1, Number(p.plLevels?.highestUnlocked) || 1), stars: p.plLevels?.stars && typeof p.plLevels.stars === 'object' ? p.plLevels.stars : {} },
            plEndless: { best: Number(p.plEndless?.best) || 0 },
            bxLevels: { highestUnlocked: Math.max(1, Number(p.bxLevels?.highestUnlocked) || 1), stars: p.bxLevels?.stars && typeof p.bxLevels.stars === 'object' ? p.bxLevels.stars : {} },
            bxEndless: { best: Number(p.bxEndless?.best) || 0 },
            gcLevels: { highestUnlocked: Math.max(1, Number(p.gcLevels?.highestUnlocked) || 1), stars: p.gcLevels?.stars && typeof p.gcLevels.stars === 'object' ? p.gcLevels.stars : {} },
            gcEndless: { best: Number(p.gcEndless?.best) || 0 },
            bpLevels: { highestUnlocked: Math.max(1, Number(p.bpLevels?.highestUnlocked) || 1), stars: p.bpLevels?.stars && typeof p.bpLevels.stars === 'object' ? p.bpLevels.stars : {} },
            bpEndless: { best: Number(p.bpEndless?.best) || 0 },
            ctLevels: { highestUnlocked: Math.max(1, Number(p.ctLevels?.highestUnlocked) || 1), stars: p.ctLevels?.stars && typeof p.ctLevels.stars === 'object' ? p.ctLevels.stars : {} },
            ctEndless: { best: Number(p.ctEndless?.best) || 0 },
            rmLevels: { highestUnlocked: Math.max(1, Number(p.rmLevels?.highestUnlocked) || 1), stars: p.rmLevels?.stars && typeof p.rmLevels.stars === 'object' ? p.rmLevels.stars : {} },
            rmEndless: { bestStreak: Number(p.rmEndless?.bestStreak) || 0 },
            rmStats: {
              wins: Number(p.rmStats?.wins) || 0,
              played: Number(p.rmStats?.played) || 0,
              highestVal: Number(p.rmStats?.highestVal) || 0,
              curStreak: Number(p.rmStats?.curStreak) || 0,
              bestStreak: Number(p.rmStats?.bestStreak) || 0
            },
            dmLevels: { highestUnlocked: Math.max(1, Number(p.dmLevels?.highestUnlocked) || 1), stars: p.dmLevels?.stars && typeof p.dmLevels.stars === 'object' ? p.dmLevels.stars : {} },
            dmEndless: { bestStreak: Number(p.dmEndless?.bestStreak) || 0 },
            dmStats: {
              matches: Number(p.dmStats?.matches) || 0,
              wins: Number(p.dmStats?.wins) || 0,
              losses: Number(p.dmStats?.losses) || 0,
              lowestPip: (p.dmStats?.lowestPip === null || p.dmStats?.lowestPip === undefined) ? null : Number(p.dmStats.lowestPip),
              curStreak: Number(p.dmStats?.curStreak) || 0,
              bestStreak: Number(p.dmStats?.bestStreak) || 0
            }
          };
        } catch (_) {
          return JSON.parse(JSON.stringify(DEFAULT_META));
        }
      }

      let meta = loadMeta();
      if (!Array.isArray(meta.unlocked.kuraSkins)) meta.unlocked.kuraSkins = ['nostalgia', 'kertas'];
      if (!meta.unlocked.kuraSkins.includes('nostalgia')) meta.unlocked.kuraSkins.push('nostalgia');
      if (!meta.unlocked.kuraSkins.includes('kertas')) meta.unlocked.kuraSkins.push('kertas');
      if (settings.kuraSkin && !meta.unlocked.kuraSkins.includes(settings.kuraSkin)) {
        meta.unlocked.kuraSkins.push(settings.kuraSkin);
        saveMeta();
      }
      function gnSyncAllStarPills() {
        const val = String(getAvailableStars());
        const ids = [
          'hub-total-stars', 'cap-stars', 'wl-balance',
          'kl-bank-stars', 'cg-bank-stars', 'gs-bank-stars', 'by-bank-stars',
          'hk-bank-stars', 'kn-bank-stars', 'gl-bank-stars', 'bt-bank-stars',
          'wd-bank-stars', 'tt-bank-stars', 'ar-bank-stars', 'ly-bank-stars',
          'kr-bank-stars', 'bb-bank-stars', 'km-bank-stars', 'gm-bank-stars',
          'ut-bank-stars', 'so-bank-stars', 'bx-bank-stars', 'gc-bank-stars', 'bp-bank-stars',
          'ct-bank-stars', 'rm-bank-stars', 'dm-bank-stars'
        ];
        for (let i = 0; i < ids.length; i++) {
          const el = document.getElementById(ids[i]);
          if (el && el.textContent !== val) el.textContent = val;
        }
      }
      window.gnSyncAllStarPills = gnSyncAllStarPills;
      function saveMeta() {
        safeSet(STORAGE_META, JSON.stringify(meta));
        gnSyncAllStarPills();
        if (typeof gnSyncRaporProgress === 'function') gnSyncRaporProgress();
      }

      function getTodayKey() {
        const d = new Date();
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      }

      function getDailySeed(salt = 1) {
        const key = getTodayKey();
        let h = 2166136261 ^ salt;
        for (let i = 0; i < key.length; i++) {
          h ^= key.charCodeAt(i);
          h = Math.imul(h, 16777619);
        }
        return h >>> 0;
      }

      function isDailyDone(gameId) { return meta.dailyDone[gameId] === getTodayKey(); }

      function claimDailyBonus(gameId) {
        if (isDailyDone(gameId)) return false;
        meta.dailyDone[gameId] = getTodayKey();
        meta.bonusStars += 3;
        saveMeta();
        showToast(t('dailyRewarded'), 2400);
        return true;
      }

      function sumObjStars(obj) {
        let s = 0;
        for (const k in obj) s += Number(obj[k]) || 0;
        return s;
      }
      function getKelerengStars() { return sumObjStars(progress.stars); }
      function getCongklakLevelStars() { return sumObjStars(meta.cgLevels.stars); }
      function getBasketLevelStars() { return sumObjStars(meta.bkLevels.stars); }
      function getGasingLevelStars() { return sumObjStars(meta.gsLevels.stars); }
      function getBuayaLevelStars() { return sumObjStars(meta.byLevels.stars); }
      function getCapitLevelStars() { return sumObjStars(meta.cpLevels.stars); }
      function getPinaltiLevelStars() { return sumObjStars(meta.pnLevels.stars); }
      function getHockeyLevelStars() { return sumObjStars(meta.hkLevels.stars); }
      function getKalengLevelStars() { return sumObjStars(meta.knLevels.stars); }
      function getGelangLevelStars() { return sumObjStars(meta.glLevels.stars); }
      function getBotolLevelStars() { return sumObjStars(meta.btLevels.stars); }
      function getWadahLevelStars() { return sumObjStars(meta.wdLevels.stars); }
      function getTutupLevelStars() { return sumObjStars(meta.ttLevels.stars); }
      function getAirLevelStars() { return sumObjStars(meta.arLevels.stars); }
      function getIkanLevelStars() { return sumObjStars(meta.ikLevels.stars); }
      function getLayanganLevelStars() { return sumObjStars(meta.lyLevels.stars); }
      function getKarungLevelStars() { return sumObjStars(meta.krLevels.stars); }
      function getKerupukLevelStars() { return sumObjStars(meta.kpLevels.stars); }
      function getPinangLevelStars() { return sumObjStars(meta.ppLevels.stars); }
      function getTajosLevelStars() { return sumObjStars(meta.tjLevels.stars); }
      function getKaretLevelStars() { return sumObjStars(meta.ykLevels.stars); }
      function getBebekLevelStars() { return sumObjStars(meta.bbLevels.stars); }
      function getKarambolLevelStars() { return sumObjStars(meta.kmLevels.stars); }
      function getKetapelLevelStars() { return sumObjStars(meta.ktLevels.stars); }
      function getTamiyaLevelStars() { return sumObjStars(meta.tmLevels.stars); }
      function getBekelLevelStars() { return sumObjStars(meta.blLevels.stars); }
      function getTambangLevelStars() { return sumObjStars(meta.tbLevels.stars); }
      function getPusherLevelStars() { return sumObjStars(meta.psLevels.stars); }
      function get_ek_Stars() { return sumObjStars(meta.ekLevels.stars); }
      function get_gb_Stars() { return sumObjStars(meta.gbLevels.stars); }
      function get_eg_Stars() { return sumObjStars(meta.egLevels.stars); }
      function get_sd_Stars() { return sumObjStars(meta.sdLevels.stars); }
      function get_pk_Stars() { return sumObjStars(meta.pkLevels.stars); }
      function get_sk_Stars() { return sumObjStars(meta.skLevels.stars); }
      function get_gm_Stars() { return sumObjStars(meta.gmLevels.stars); }
      function get_dr_Stars() { return sumObjStars(meta.drLevels.stars); }
      function get_lc_Stars() { return sumObjStars(meta.lcLevels.stars); }
      function get_pg_Stars() { return sumObjStars(meta.pgLevels.stars); }
      function get_ut_Stars() { return sumObjStars(meta.utLevels.stars); }
      function get_pw_Stars() { return sumObjStars(meta.pwLevels.stars); }
      function get_so_Stars() { return sumObjStars(meta.soLevels.stars); }
      function get_su_Stars() { return sumObjStars(meta.suLevels.stars); }
      function get_nk_Stars() { return sumObjStars(meta.nkLevels.stars); }
      function get_cy_Stars() { return sumObjStars(meta.cyLevels.stars); }
      function get_pb_Stars() { return sumObjStars(meta.pbLevels.stars); }
      function get_br_Stars() { return sumObjStars(meta.brLevels.stars); }
      function get_kd_Stars() { return sumObjStars(meta.kdLevels.stars); }
      function get_ba_Stars() { return sumObjStars(meta.baLevels.stars); }
      function get_sr_Stars() { return sumObjStars(meta.srLevels.stars); }
      function get_pl_Stars() { return sumObjStars(meta.plLevels.stars); }
      function get_bx_Stars() { return sumObjStars(meta.bxLevels.stars); }
      function get_bp_Stars() { return sumObjStars(meta.bpLevels.stars); }
      function get_ct_Stars() { return sumObjStars(meta.ctLevels.stars); }
      function get_rm_Stars() { return sumObjStars(meta.rmLevels.stars); }
      function get_dm_Stars() { return sumObjStars(meta.dmLevels.stars); }
      function get_gc_Stars() { return sumObjStars(meta.gcLevels.stars); }
      function getTotalStars() {
        return get_gc_Stars() + get_ct_Stars() + get_rm_Stars() + get_dm_Stars() + get_bx_Stars() + get_bp_Stars() + get_pg_Stars() + get_ut_Stars() + get_pw_Stars() + get_so_Stars() + get_su_Stars() + get_nk_Stars() + get_cy_Stars() + get_pb_Stars() + get_br_Stars() + get_kd_Stars() + get_ba_Stars() + get_sr_Stars() + get_pl_Stars() + get_ek_Stars() + get_gb_Stars() + get_eg_Stars() + get_sd_Stars() + get_pk_Stars() + get_sk_Stars() + get_gm_Stars() + get_dr_Stars() + get_lc_Stars() + getKelerengStars() + getCongklakLevelStars() + getBasketLevelStars() + getGasingLevelStars() + getBuayaLevelStars() + getCapitLevelStars() + getPinaltiLevelStars() + getHockeyLevelStars() + getKalengLevelStars() + getGelangLevelStars() + getBotolLevelStars() + getWadahLevelStars() + getTutupLevelStars() + getAirLevelStars() + getIkanLevelStars() + getLayanganLevelStars() + getKarungLevelStars() + getKerupukLevelStars() + getPinangLevelStars() + getTajosLevelStars() + getKaretLevelStars() + getBebekLevelStars() + getKarambolLevelStars() + getKetapelLevelStars() + getTamiyaLevelStars() + getBekelLevelStars() + getTambangLevelStars() + getPusherLevelStars() + (Number(cgStats.stars) || 0) + (Number(meta.bonusStars) || 0);
      }
      function getAvailableStars() {
        return Math.max(0, getTotalStars() - (Number(meta.spentStars) || 0));
      }

      function gnIco(name) {
        const P = {
          lock: '<rect x="5" y="11" width="14" height="10" rx="2"></rect><path d="M8 11V7a4 4 0 0 1 8 0v4"></path>',
          sparkle: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"></path>',
          gacha: '<circle cx="12" cy="10" r="6"></circle><path d="M6 10h12M8 16h8l1 5H7l1-5z"></path>',
          users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"></path>',
          gamepad: '<rect x="2" y="6" width="20" height="12" rx="4"></rect><path d="M6 12h4M8 10v4M15 11h.01M17.5 13h.01"></path>',
          chat: '<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path>',
          palette: '<circle cx="12" cy="12" r="9"></circle><circle cx="9" cy="9" r="1"></circle><circle cx="15" cy="9" r="1"></circle><circle cx="8" cy="13.5" r="1"></circle><circle cx="14.5" cy="14.5" r="1.5"></circle>',
          bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"></path>',
          audio: '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a9.5 9.5 0 0 1 0 14"></path>',
          sliders: '<line x1="4" y1="21" x2="4" y2="14"></line><line x1="4" y1="10" x2="4" y2="3"></line><line x1="12" y1="21" x2="12" y2="12"></line><line x1="12" y1="8" x2="12" y2="3"></line><line x1="20" y1="21" x2="20" y2="16"></line><line x1="20" y1="12" x2="20" y2="3"></line><line x1="1" y1="14" x2="7" y2="14"></line><line x1="9" y1="8" x2="15" y2="8"></line><line x1="17" y1="16" x2="23" y2="16"></line>',
          globe: '<circle cx="12" cy="12" r="9"></circle><line x1="3" y1="12" x2="21" y2="12"></line><path d="M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"></path>',
          phone: '<rect x="6" y="2" width="12" height="20" rx="2.5"></rect><line x1="12" y1="18" x2="12.01" y2="18"></line>',
          save: '<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path><polyline points="17 21 17 13 7 13 7 21"></polyline><polyline points="7 3 7 8 15 8"></polyline>',
          share: '<circle cx="18" cy="5" r="3"></circle><circle cx="6" cy="12" r="3"></circle><circle cx="18" cy="19" r="3"></circle><line x1="8.6" y1="13.5" x2="15.4" y2="17.5"></line><line x1="15.4" y1="6.5" x2="8.6" y2="10.5"></line>',
          heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z"></path>'
        };
        return `<svg class="ui-ico" viewBox="0 0 24 24" aria-hidden="true">${P[name] || P.sparkle}</svg>`;
      }

      let _spvPending = null;
      let _spvWired = false;
      const _shopThumbCache = new Map();

      function _spvColorPick(item) {
        const main = item.col || item.body || item.table || item.head || item.rodCol || item.backMain || item.top || item.tileTop || item.felt || item.base || item.wood || item.color || (Array.isArray(item.colors) ? item.colors[0] : '') || (Array.isArray(item.swirls) ? item.swirls[0] : '') || '#466ea5';
        const acc = item.acc || item.dark || item.rim || item.border || item.ringCol || item.handle || item.bot || item.backTrim || item.tableB || item.tileBorder || item.stripe || item.p2 || (Array.isArray(item.swirls) && item.swirls[1] ? item.swirls[1] : '') || '#1e293b';
        const hi = item.hi || item.line || item.p1 || item.faceTint || item.glass || '#ffffff';
        return { main, acc, hi };
      }

      function drawShopItemPreview(cvs, cat, item, compact = false) {
        if (!cvs) return;
        const dpr = compact ? 1 : Math.min(2, window.devicePixelRatio || 1);
        const W = compact ? 96 : 280;
        const H = compact ? 96 : 184;
        if (cvs.width !== W * dpr || cvs.height !== H * dpr) {
          cvs.width = W * dpr;
          cvs.height = H * dpr;
        }
        const ctx = cvs.getContext('2d');
        ctx.save();
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, W, H);
        const { main, acc } = _spvColorPick(item);
        const cx = W * 0.5, cy = H * 0.5;
        const sc = compact ? 0.56 : 1.0;

        if (!compact) {
          const bg = ctx.createRadialGradient(cx, cy - 10, 14, cx, cy, 155);
          bg.addColorStop(0, 'rgba(255,255,255,0.28)');
          bg.addColorStop(0.55, 'rgba(148,163,184,0.12)');
          bg.addColorStop(1, 'rgba(15,23,42,0.16)');
          ctx.fillStyle = bg;
          ctx.fillRect(0, 0, W, H);

          ctx.fillStyle = 'rgba(0,0,0,0.20)';
          ctx.beginPath();
          ctx.ellipse(cx, H - 15, 62, 9, 0, 0, Math.PI * 2);
          ctx.fill();
        }

        const rrect = (x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); };

        // v198: Exact Nano Banana sprite previews (1-to-1 with in-game sprites!)
        const _nbDraw = (key, cols, rows, idx, wBox, hBox, oy = 0) => {
          const im = window.GN_NB && window.GN_NB.img(key);
          if (im) {
            if (!compact) {
              ctx.fillStyle = 'rgba(28, 18, 10, 0.16)';
              ctx.beginPath();
              ctx.ellipse(cx, cy + hBox * 0.44 + oy, wBox * 0.36, hBox * 0.08, 0, 0, Math.PI * 2);
              ctx.fill();
            }
            window.GN_NB.drawCell(ctx, key, cols, rows, idx, cx - wBox * 0.5, cy - hBox * 0.5 + oy, wBox, hBox);
            return true;
          }
          // Preload & auto-refresh modal/card when image finishes loading
          if (window.GN_NB && typeof window.GN_NB.rawImg === 'function') {
            const raw = window.GN_NB.rawImg(key);
            if (raw && !raw.complete) {
              raw.addEventListener('load', () => {
                try {
                  if (compact) {
                    drawShopItemPreview(cvs, cat, item, true);
                  } else if (_spvPending && _spvPending.cat === cat && _spvPending.item && _spvPending.item.id === item.id) {
                    const liveCv = document.getElementById('spv-canvas');
                    if (liveCv) drawShopItemPreview(liveCv, cat, item, false);
                  }
                } catch (_) {}
              }, { once: true });
            }
          }
          return false;
        };

        if (cat === 'kite') {
          const kMap = { merahputih: 0, pelangi: 6, batik: 3, elang: 7, naga: 5, sultan: 1 };
          const idx = kMap[item.id] !== undefined ? kMap[item.id] : 0;
          const sz = compact ? 72 : 146;
          if (_nbDraw('ly_kites', 4, 2, idx, sz, sz, compact ? 0 : -4)) { ctx.restore(); return; }
        } else if (cat === 'gmskin') {
          const gmMap = { s0: 0, s1: 0, s2: 1, s5: 2, s3: 3, s6: 4, s7: 5, s4: 6 };
          const idx = gmMap[item.id] !== undefined ? gmMap[item.id] : 0;
          const wb = compact ? 54 : 104, hb = compact ? 80 : 152;
          if (_nbDraw('gm_shells', 4, 2, idx, wb, hb, compact ? 0 : -2)) { ctx.restore(); return; }
        }
        if (cat === 'gaco') {
          const r = compact ? 37 : 56;
          const my = compact ? cy : cy - 5;
          if (!compact) {
            const sg = ctx.createRadialGradient(cx + r * 0.2, my + r * 0.25, r * 0.1, cx + r * 0.2, my + r * 0.25, r * 1.15);
            sg.addColorStop(0, 'rgba(34, 18, 6, 0.36)');
            sg.addColorStop(0.65, 'rgba(34, 18, 6, 0.16)');
            sg.addColorStop(1, 'rgba(34, 18, 6, 0)');
            ctx.fillStyle = sg;
            ctx.beginPath(); ctx.arc(cx + r * 0.2, my + r * 0.25, r * 1.15, 0, Math.PI * 2); ctx.fill();
            const cg = ctx.createRadialGradient(cx + r * 0.26, my + r * 0.3, 0, cx + r * 0.26, my + r * 0.3, r * 0.44);
            cg.addColorStop(0, 'rgba(255, 240, 200, 0.34)');
            cg.addColorStop(1, 'rgba(255, 240, 200, 0)');
            ctx.fillStyle = cg;
            ctx.beginPath(); ctx.arc(cx + r * 0.26, my + r * 0.3, r * 0.44, 0, Math.PI * 2); ctx.fill();
          }
          const fakeMarble = { id: 'spv_' + item.id, x: 0, y: 0, palette: item };
          if (typeof GNBall !== 'undefined' && GNBall.drawMarble) {
            GNBall.drawMarble(ctx, cx, my, r, fakeMarble, 1);
          }
          ctx.strokeStyle = item.id === 'besi' ? 'rgba(255, 232, 160, 0.72)' : 'rgba(22, 46, 62, 0.56)';
          ctx.lineWidth = compact ? 1.6 : 1.8;
          ctx.beginPath(); ctx.arc(cx, my, r, 0, Math.PI * 2); ctx.stroke();
        } else if (cat === 'canball') {
          const r = compact ? 37 : 54;
          const my = compact ? cy : cy - 5;
          const bIdx = ['perca', 'kasti', 'tenis', 'karet', 'besi', 'petasan'].indexOf(item.id);
          const bSpr = window.KL_BALLS_SPRITE;
          if (bIdx >= 0 && bSpr && bSpr.complete && bSpr.naturalWidth > 0) {
            const cw = bSpr.naturalWidth / 6, ch = bSpr.naturalHeight;
            const d = r * 2.1;
            ctx.drawImage(bSpr, bIdx * cw, 0, cw, ch, cx - d * 0.5, my - d * 0.5, d, d);
          } else if (typeof GNBall !== 'undefined' && GNBall.drawSpin) {
            GNBall.drawSpin(ctx, cx, my, r, 'cloth', item, 0.45, 'spv-kn-' + item.id);
          }
        } else if (cat === 'coin') {
          const r = compact ? 36 : 50;
          const my = compact ? cy : cy - 5;
          if (typeof GNBall !== 'undefined' && GNBall.drawSpin) {
            GNBall.drawSpin(ctx, cx, my, r, 'pingpong', item, 0.28, 'spv-wd-' + item.id);
          }
          if (item.mark) {
            ctx.fillStyle = item.markCol || '#dc2626';
            ctx.font = `900 ${compact ? 11 : 15}px sans-serif`;
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText(item.mark, cx, my + (compact ? 2 : 3));
          }
        } else if (cat === 'gmskin' || cat === 'aircase') {
          const cw = compact ? 52 : 104, ch = compact ? 76 : 152;
          const x = cx - cw / 2, y = cy - ch / 2 - (compact ? 0 : 2);
          const cg = ctx.createLinearGradient(x, y, x + cw, y + ch);
          cg.addColorStop(0, item.hi || main); cg.addColorStop(0.45, main); cg.addColorStop(1, acc);
          rrect(x, y, cw, ch, [13 * sc, 13 * sc, 22 * sc, 13 * sc]);
          ctx.fillStyle = cg; ctx.fill();
          ctx.lineWidth = compact ? 1.8 : 2.4; ctx.strokeStyle = 'rgba(255,255,255,0.42)'; ctx.stroke();

          const bx = x + 10 * sc, by = y + 14 * sc, bw = cw - 20 * sc, bh = 72 * sc;
          rrect(bx, by, bw, bh, [7 * sc, 7 * sc, 14 * sc, 7 * sc]);
          ctx.fillStyle = item.bezel || '#1f2937'; ctx.fill();

          const sx = bx + 5 * sc, sy = by + 5 * sc, sw = bw - 10 * sc, sh = bh - 10 * sc;
          if (cat === 'aircase') {
            const wg = ctx.createLinearGradient(sx, sy, sx, sy + sh);
            wg.addColorStop(0, item.waterTop || '#38bdf8'); wg.addColorStop(1, item.waterBot || '#0369a1');
            rrect(sx, sy, sw, sh, 4 * sc); ctx.fillStyle = wg; ctx.fill();
            ctx.fillStyle = '#e2e8f0';
            ctx.fillRect(sx + sw * 0.28, sy + 14 * sc, Math.max(2, 3.8 * sc), sh - 18 * sc);
            ctx.fillRect(sx + sw * 0.68, sy + 14 * sc, Math.max(2, 3.8 * sc), sh - 18 * sc);
            ['#ef4444','#facc15','#22c55e','#f97316'].forEach((rc, idx) => {
              ctx.strokeStyle = rc; ctx.lineWidth = Math.max(1.8, 2.8 * sc);
              ctx.beginPath(); ctx.ellipse(sx + (idx % 2 ? sw * 0.7 : sw * 0.3), sy + sh - (8 + idx * 7) * sc, 8 * sc, 3.5 * sc, 0, 0, Math.PI * 2); ctx.stroke();
            });
            ctx.fillStyle = '#fde047';
            ctx.beginPath(); ctx.arc(x + cw * 0.27, y + ch - 18 * sc, 9 * sc, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.arc(x + cw * 0.73, y + ch - 18 * sc, 9 * sc, 0, Math.PI * 2); ctx.fill();
          } else {
            rrect(sx, sy, sw, sh, 4 * sc);
            ctx.fillStyle = '#95aa79'; ctx.fill();
            const cs = 7 * sc, ox = sx + 7 * sc, oy = sy + 5 * sc;
            ctx.fillStyle = 'rgba(28,36,20,0.14)';
            for (let r = 0; r < 7; r++) for (let c = 0; c < 6; c++) ctx.fillRect(ox + c * cs, oy + r * cs, cs - 1.1 * sc, cs - 1.1 * sc);
            const lit = [[0,6],[1,6],[2,6],[3,6],[4,6],[1,5],[2,5],[3,5],[2,3],[3,3],[2,2],[3,2]];
            ctx.fillStyle = '#1b2613';
            lit.forEach(([c, r]) => ctx.fillRect(ox + c * cs, oy + r * cs, cs - 1.1 * sc, cs - 1.1 * sc));

            const gx = x + 30 * sc, gy = y + 116 * sc;
            [[0,-11],[0,11],[-11,0],[11,0]].forEach(([dx, dy]) => {
              ctx.beginPath(); ctx.arc(gx + dx * sc, gy + dy * sc, 5.8 * sc, 0, Math.PI * 2);
              ctx.fillStyle = '#facc15'; ctx.fill();
              ctx.lineWidth = Math.max(1, 1.4 * sc); ctx.strokeStyle = '#78350f'; ctx.stroke();
            });
            ctx.beginPath(); ctx.arc(x + cw - 25 * sc, y + 116 * sc, 13.5 * sc, 0, Math.PI * 2);
            const rg = ctx.createRadialGradient(x + cw - 29 * sc, y + 112 * sc, 2 * sc, x + cw - 25 * sc, y + 116 * sc, 13.5 * sc);
            rg.addColorStop(0, '#ff8a8a'); rg.addColorStop(0.5, '#dc2626'); rg.addColorStop(1, '#7f1d1d');
            ctx.fillStyle = rg; ctx.fill(); ctx.lineWidth = Math.max(1.2, 2 * sc); ctx.strokeStyle = '#450a0a'; ctx.stroke();
          }
        } else if (cat === 'ctskin') {
          const sz = compact ? 64 : 124, x = cx - sz / 2, y = cy - sz / 2 - (compact ? 0 : 4), cell = sz / 4;
          rrect(x - 5 * sc, y - 5 * sc, sz + 10 * sc, sz + 10 * sc, 9 * sc);
          ctx.fillStyle = item.frameTop || '#262626'; ctx.fill();
          ctx.lineWidth = compact ? 1.5 : 2; ctx.strokeStyle = item.inlay || 'rgba(255,255,255,0.28)'; ctx.stroke();
          for (let r = 0; r < 4; r++) {
            for (let c = 0; c < 4; c++) {
              ctx.fillStyle = (r + c) % 2 === 0 ? (item.light || item.acc || '#f5f5f5') : (item.dark || item.col || '#27272a');
              ctx.fillRect(x + c * cell, y + r * cell, cell, cell);
            }
          }
          ctx.font = `bold ${compact ? 17 : 28}px serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillStyle = item.wFill || '#ffffff'; ctx.strokeStyle = '#111827'; ctx.lineWidth = compact ? 1.5 : 2.4;
          ctx.strokeText('♔', x + cell * 1.5, y + cell * 2.5); ctx.fillText('♔', x + cell * 1.5, y + cell * 2.5);
          ctx.fillStyle = item.bFill || '#18181b'; ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = compact ? 1.4 : 2.2;
          ctx.strokeText('♛', x + cell * 2.5, y + cell * 1.5); ctx.fillText('♛', x + cell * 2.5, y + cell * 1.5);
        } else if (cat === 'hockey') {
          const tw = compact ? 74 : 172, th = compact ? 52 : 106, x = cx - tw / 2, y = cy - th / 2 - (compact ? 0 : 4);
          rrect(x - 5 * sc, y - 5 * sc, tw + 10 * sc, th + 10 * sc, 11 * sc);
          ctx.fillStyle = item.border || acc; ctx.fill();
          rrect(x, y, tw, th, 7 * sc);
          ctx.fillStyle = item.table || main; ctx.fill();
          ctx.strokeStyle = item.line || '#38bdf8'; ctx.lineWidth = compact ? 1.4 : 2;
          ctx.beginPath(); ctx.moveTo(cx, y + 3); ctx.lineTo(cx, y + th - 3); ctx.stroke();
          ctx.beginPath(); ctx.arc(cx, y + th * 0.5, 19 * sc, 0, Math.PI * 2); ctx.stroke();
          ctx.fillStyle = item.p1 || '#38bdf8'; ctx.beginPath(); ctx.arc(x + tw * 0.22, y + th * 0.5, 11 * sc, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = item.p2 || '#ff4d6d'; ctx.beginPath(); ctx.arc(x + tw * 0.78, y + th * 0.5, 11 * sc, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = item.puck || '#fde047'; ctx.beginPath(); ctx.arc(cx, y + th * 0.5, 6 * sc, 0, Math.PI * 2); ctx.fill();
        } else if (cat === 'bpskin') {
          // 3D Lathe-Turned Billiard Cue Stick + Cue Ball Preview
          ctx.save();
          ctx.translate(cx, cy - (compact ? 0 : 4));
          ctx.rotate(-0.46);
          const L = compact ? 78 : 196;
          const x0 = -L * 0.5, x1 = L * 0.5;
          const rButt = compact ? 4.4 : 7.5, rTip = compact ? 2.0 : 3.2;
          // Drop shadow
          ctx.fillStyle = 'rgba(0, 0, 0, 0.26)';
          ctx.beginPath();
          ctx.moveTo(x0, -rButt + 5 * sc); ctx.lineTo(x1, -rTip + 5 * sc);
          ctx.lineTo(x1, rTip + 5 * sc); ctx.lineTo(x0, rButt + 5 * sc);
          ctx.closePath(); ctx.fill();
          // Butt sleeve (colored skin with 3D cylindrical shading)
          const xMid = x0 + L * 0.46;
          const bg = ctx.createLinearGradient(0, -rButt, 0, rButt);
          bg.addColorStop(0, acc); bg.addColorStop(0.32, '#ffffff'); bg.addColorStop(0.55, main); bg.addColorStop(1, '#111827');
          ctx.fillStyle = bg;
          ctx.beginPath();
          ctx.moveTo(x0 + 4 * sc, -rButt); ctx.lineTo(xMid, -rButt * 0.76);
          ctx.lineTo(xMid, rButt * 0.76); ctx.lineTo(x0 + 4 * sc, rButt);
          ctx.closePath(); ctx.fill();
          // Rubber bumper at butt end
          ctx.fillStyle = '#18181b';
          ctx.beginPath(); ctx.roundRect(x0, -rButt * 0.96, 5 * sc, rButt * 1.92, 2 * sc); ctx.fill();
          // Brass joint ring
          ctx.fillStyle = '#facc15';
          ctx.fillRect(xMid - 2 * sc, -rButt * 0.77, 4.5 * sc, rButt * 1.54);
          // Maple wood shaft with 3D cylindrical highlight
          const sg = ctx.createLinearGradient(0, -rButt * 0.75, 0, rButt * 0.75);
          sg.addColorStop(0, '#d6a468'); sg.addColorStop(0.34, '#fff5e0'); sg.addColorStop(0.75, '#e8be84'); sg.addColorStop(1, '#9c6832');
          ctx.fillStyle = sg;
          ctx.beginPath();
          ctx.moveTo(xMid + 2.5 * sc, -rButt * 0.75); ctx.lineTo(x1 - 7 * sc, -rTip);
          ctx.lineTo(x1 - 7 * sc, rTip); ctx.lineTo(xMid + 2.5 * sc, rButt * 0.75);
          ctx.closePath(); ctx.fill();
          // Ivory ferrule & blue chalked leather tip
          ctx.fillStyle = '#f8fafc';
          ctx.fillRect(x1 - 7 * sc, -rTip, 4.5 * sc, rTip * 2);
          ctx.fillStyle = '#0284c7';
          ctx.beginPath(); ctx.arc(x1 - 2.5 * sc, 0, rTip, -Math.PI * 0.5, Math.PI * 0.5); ctx.fill();
          ctx.restore();
        } else if (cat === 'rmskin') {
          const tw = compact ? 74 : 172, th = compact ? 52 : 108;
          rrect(cx - tw / 2, cy - th / 2, tw, th, 11 * sc);
          const tg = ctx.createLinearGradient(cx - tw / 2, cy - th / 2, cx + tw / 2, cy + th / 2);
          tg.addColorStop(0, item.tableA || '#1d5c3a'); tg.addColorStop(1, item.tableB || '#0f3621');
          ctx.fillStyle = tg; ctx.fill();
          ctx.lineWidth = compact ? 2.5 : 4; ctx.strokeStyle = item.rim || '#6b4226'; ctx.stroke();
          [-0.22, 0, 0.22].forEach((ang, i) => {
            ctx.save(); ctx.translate(cx + (i - 1) * 18 * sc, cy + 1); ctx.rotate(ang);
            rrect(-20 * sc, -30 * sc, 40 * sc, 60 * sc, 5 * sc);
            ctx.fillStyle = i === 1 ? (item.faceTint || '#fcfaf2') : (item.backMain || main);
            ctx.fill(); ctx.lineWidth = compact ? 1.4 : 2; ctx.strokeStyle = item.backTrim || '#fde68a'; ctx.stroke();
            if (i === 1) {
              ctx.fillStyle = '#dc2626'; ctx.font = `bold ${compact ? 12 : 21}px serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
              ctx.fillText('A♥', 0, 0);
            }
            ctx.restore();
          });
        } else if (cat === 'dmskin') {
          const tw = compact ? 74 : 172, th = compact ? 52 : 108;
          rrect(cx - tw / 2, cy - th / 2, tw, th, 11 * sc);
          const tg = ctx.createLinearGradient(cx - tw / 2, cy - th / 2, cx + tw / 2, cy + th / 2);
          tg.addColorStop(0, item.tableA || '#8b5a34'); tg.addColorStop(1, item.tableB || '#4f2f17');
          ctx.fillStyle = tg; ctx.fill();
          ctx.lineWidth = compact ? 2.5 : 4; ctx.strokeStyle = item.rim || '#38200f'; ctx.stroke();
          [-24, 24].forEach((dx, idx) => {
            rrect(cx + dx * sc - 16 * sc, cy - 31 * sc, 32 * sc, 62 * sc, 5 * sc);
            ctx.fillStyle = item.tileTop || '#faf3e0'; ctx.fill();
            ctx.lineWidth = compact ? 1.4 : 2; ctx.strokeStyle = item.tileBorder || '#47331e'; ctx.stroke();
            ctx.beginPath(); ctx.moveTo(cx + (dx - 12) * sc, cy); ctx.lineTo(cx + (dx + 12) * sc, cy); ctx.stroke();
            ctx.fillStyle = idx === 0 ? (item.balakPip || '#b91c1c') : (item.pipCol || '#1c1917');
            [[-6,-18],[6,-18],[0,-10],[-6,10],[6,10],[0,18]].forEach(([px, py]) => {
              ctx.beginPath(); ctx.arc(cx + (dx + px) * sc, cy + py * sc, Math.max(1.5, 2.8 * sc), 0, Math.PI * 2); ctx.fill();
            });
          });
        } else if (cat === 'kite') {
          const sz = compact ? 28 : 48;
          const bow = sz * 0.12, kw = sz * 0.95, topY = -sz, midY = -sz * 0.18, botY = sz * 1.12;
          ctx.save();
          ctx.translate(cx, cy - (compact ? 4 : 12));
          let tx = 0, ty = botY;
          for (let i = 0; i < (compact ? 4 : 6); i++) {
            const nx = Math.sin(i * 1.1) * 5 * sc, ny = ty + sz * 0.24;
            ctx.strokeStyle = 'rgba(40,24,12,0.45)'; ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(nx, ny); ctx.stroke();
            ctx.fillStyle = i % 2 ? (item.acc || acc) : (item.top || main);
            ctx.fillRect(nx - 3.2 * sc, ny - 1.8 * sc, 6.4 * sc, 3.6 * sc);
            tx = nx; ty = ny;
          }
          const outline = () => {
            ctx.beginPath();
            ctx.moveTo(0, topY);
            ctx.quadraticCurveTo(kw * 0.55, midY - bow * 2.2, kw, midY);
            ctx.lineTo(0, botY);
            ctx.lineTo(-kw, midY);
            ctx.quadraticCurveTo(-kw * 0.55, midY - bow * 2.2, 0, topY);
            ctx.closePath();
          };
          ctx.save(); outline(); ctx.clip();
          ctx.fillStyle = item.bot || '#faf6ee'; ctx.fillRect(-kw - 2, topY - 2, kw * 2 + 4, botY - topY + 4);
          ctx.fillStyle = item.top || main;
          ctx.beginPath(); ctx.moveTo(0, topY); ctx.quadraticCurveTo(kw * 0.55, midY - bow * 2.2, kw, midY); ctx.lineTo(0, midY + sz * 0.22); ctx.lineTo(-kw, midY); ctx.quadraticCurveTo(-kw * 0.55, midY - bow * 2.2, 0, topY); ctx.fill();
          ctx.fillStyle = item.acc || acc; ctx.globalAlpha = 0.92;
          ctx.beginPath(); ctx.moveTo(-kw * 0.12, topY); ctx.lineTo(kw * 0.12, topY); ctx.lineTo(kw * 0.14, botY); ctx.lineTo(-kw * 0.14, botY); ctx.closePath(); ctx.fill();
          ctx.globalAlpha = 0.45; ctx.fillStyle = '#ffffff';
          ctx.fillRect(-kw, midY - sz * 0.05, kw * 2, sz * 0.11);
          ctx.restore();
          outline(); ctx.strokeStyle = 'rgba(42,24,12,0.72)'; ctx.lineWidth = compact ? 1.2 : 1.5; ctx.stroke();
          ctx.strokeStyle = '#c99a55'; ctx.lineWidth = compact ? 1.5 : 2.2;
          ctx.beginPath(); ctx.moveTo(0, topY); ctx.lineTo(0, botY); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(-kw, midY); ctx.quadraticCurveTo(0, midY - bow * 2.6, kw, midY); ctx.stroke();
          ctx.restore();
        } else if (cat === 'gasing') {
          const R = compact ? 35 : 52;
          const my = compact ? cy : cy - 4;
          const gIdx = ['jati', 'biru', 'kuning', 'merah', 'bambu', 'besi'].indexOf(item.id);
          const gSpr = window.GS_SKINS_SPRITE;
          if (gIdx >= 0 && gSpr && gSpr.complete && gSpr.naturalWidth > 0) {
            const cw = gSpr.naturalWidth / 6, ch = gSpr.naturalHeight;
            const dh = compact ? 74 : 132;
            const dw = dh * (cw / ch);
            ctx.drawImage(gSpr, gIdx * cw, 0, cw, ch, cx - dw * 0.5, my - dh * 0.5, dw, dh);
            ctx.restore();
            return;
          }
          const base = item.base || main, ring = item.ring || acc, accent = item.accent || '#fde047', dots = item.dots || '#fffbeb', knob = item.knob || ring;
          const gg = ctx.createRadialGradient(cx - R * 0.25, my - R * 0.28, R * 0.08, cx, my, R);
          gg.addColorStop(0, item.metallic ? '#ffffff' : accent);
          gg.addColorStop(0.32, base);
          gg.addColorStop(0.84, ring);
          gg.addColorStop(1, '#1c1208');
          ctx.beginPath(); ctx.arc(cx, my, R, 0, Math.PI * 2); ctx.fillStyle = gg; ctx.fill();
          ctx.lineWidth = compact ? 2.5 : 4; ctx.strokeStyle = ring; ctx.stroke();
          ctx.beginPath(); ctx.arc(cx, my, R * 0.68, 0, Math.PI * 2);
          ctx.strokeStyle = accent; ctx.lineWidth = compact ? 1.6 : 2.6; ctx.stroke();
          for (let i = 0; i < 8; i++) {
            const a = (i / 8) * Math.PI * 2;
            ctx.fillStyle = dots;
            ctx.beginPath(); ctx.arc(cx + Math.cos(a) * R * 0.50, my + Math.sin(a) * R * 0.50, compact ? 2.6 : 4, 0, Math.PI * 2); ctx.fill();
          }
          const kg = ctx.createRadialGradient(cx - R * 0.08, my - R * 0.1, 1, cx, my, R * 0.28);
          kg.addColorStop(0, '#fffef5'); kg.addColorStop(0.45, knob); kg.addColorStop(1, '#1c1208');
          ctx.beginPath(); ctx.arc(cx, my, R * 0.26, 0, Math.PI * 2); ctx.fillStyle = kg; ctx.fill();
          ctx.strokeStyle = accent; ctx.lineWidth = compact ? 1.2 : 1.8; ctx.stroke();
        } else if (cat === 'gcskin') {
          if (typeof window.gnDrawGearCar3D === 'function') {
            window.gnDrawGearCar3D(ctx, {
              x: cx - (compact ? 3 : 6),
              y: cy - (compact ? 1 : 6),
              sc: compact ? 1.05 : 2.15,
              angle: -0.34,
              skinId: item.id,
              wheelPhase: 0.7,
              weaponPhase: 1.1,
              shadow: !compact
            });
          }
        } else if (cat === 'gcstadium') {
          const rw = compact ? 38 : 66, rh = compact ? 27 : 46;
          const my = compact ? cy : cy - 3;
          ctx.save();
          // Hazard outer rim
          ctx.fillStyle = item.hazard || '#eab308';
          ctx.beginPath(); ctx.roundRect(cx - rw - 4 * sc, my - rh - 4 * sc, (rw + 4 * sc) * 2, (rh + 4 * sc) * 2, rh + 4 * sc); ctx.fill();
          ctx.strokeStyle = '#0f172a'; ctx.lineWidth = compact ? 1.6 : 2.4; ctx.stroke();
          // Dark bumper & inner floor
          ctx.fillStyle = '#181b22';
          ctx.beginPath(); ctx.roundRect(cx - rw, my - rh, rw * 2, rh * 2, rh); ctx.fill();
          ctx.fillStyle = item.floorA || '#353a46';
          ctx.beginPath(); ctx.roundRect(cx - rw + 5 * sc, my - rh + 5 * sc, (rw - 5 * sc) * 2, (rh - 5 * sc) * 2, rh - 4 * sc); ctx.fill();
          // Futuristic geometric line + white combat ring
          ctx.strokeStyle = item.line || '#38bdf8'; ctx.lineWidth = compact ? 1.4 : 2.2;
          ctx.beginPath(); ctx.roundRect(cx - rw * 0.58, my - rh * 0.54, rw * 1.16, rh * 1.08, rh * 0.5); ctx.stroke();
          ctx.restore();
        } else if (cat === 'bxskin') {
          const R = compact ? 36 : 52;
          const my = compact ? cy : cy - 4;
          const glowCol = main === '#1d78e6' ? '#38bdf8' : (main === '#f59e0b' ? '#fde047' : (main === '#dc2626' ? '#fb7185' : '#c084fc'));
          ctx.save(); ctx.translate(cx, my);
          for (let i = 0; i < 3; i++) {
            ctx.save(); ctx.rotate((i * Math.PI * 2) / 3);
            ctx.beginPath();
            ctx.moveTo(R * 0.25, -R * 0.18);
            ctx.quadraticCurveTo(R * 0.96, -R * 0.58, R * 1.02, R * 0.06);
            ctx.quadraticCurveTo(R * 0.72, R * 0.42, R * 0.22, R * 0.22);
            ctx.closePath();
            ctx.fillStyle = i % 2 === 0 ? '#cbd5e1' : '#e2e8f0';
            ctx.fill(); ctx.lineWidth = compact ? 1.4 : 2.2; ctx.strokeStyle = '#334155'; ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(R * 0.26, -R * 0.12);
            ctx.quadraticCurveTo(R * 0.80, -R * 0.36, R * 0.82, R * 0.05);
            ctx.quadraticCurveTo(R * 0.55, R * 0.24, R * 0.24, R * 0.14);
            ctx.closePath();
            ctx.fillStyle = main; ctx.fill();
            ctx.restore();
          }
          ctx.beginPath(); ctx.arc(0, 0, R * 0.56, 0, Math.PI * 2);
          ctx.fillStyle = acc; ctx.fill();
          ctx.lineWidth = compact ? 2 : 3; ctx.strokeStyle = glowCol; ctx.stroke();
          ctx.beginPath(); ctx.arc(0, 0, R * 0.30, 0, Math.PI * 2);
          ctx.fillStyle = '#0f172a'; ctx.fill();
          ctx.strokeStyle = '#fde047'; ctx.lineWidth = compact ? 1.5 : 2.2; ctx.stroke();
          ctx.fillStyle = glowCol;
          ctx.beginPath();
          for (let i = 0; i < 6; i++) {
            const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
            const rr = i % 2 === 0 ? R * 0.21 : R * 0.09;
            if (i === 0) ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
            else ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
          }
          ctx.closePath(); ctx.fill();
          ctx.restore();
        } else if (cat === 'ring') {
          const rx = compact ? 32 : 56, ry = compact ? 19 : 30;
          const my = compact ? cy : cy - 2;
          const lw = compact ? 9 : 14;
          ctx.lineWidth = lw + 2; ctx.strokeStyle = item.dark || acc;
          ctx.beginPath(); ctx.ellipse(cx, my + 2, rx, ry, -0.1, 0, Math.PI * 2); ctx.stroke();
          ctx.lineWidth = lw; ctx.strokeStyle = item.col || main;
          ctx.beginPath(); ctx.ellipse(cx, my, rx, ry, -0.1, 0, Math.PI * 2); ctx.stroke();
          ctx.lineWidth = compact ? 2.2 : 3.5; ctx.strokeStyle = item.hi || 'rgba(255,255,255,0.65)';
          ctx.beginPath(); ctx.ellipse(cx, my - 2, rx, ry, -0.1, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
        } else if (cat === 'striker') {
          const R = compact ? 35 : 50, my = compact ? cy : cy - 4;
          const sg = ctx.createRadialGradient(cx - R * 0.25, my - R * 0.28, 3, cx, my, R);
          sg.addColorStop(0, '#ffffff'); sg.addColorStop(0.55, item.col || main); sg.addColorStop(1, item.rim || acc);
          ctx.beginPath(); ctx.arc(cx, my, R, 0, Math.PI * 2); ctx.fillStyle = sg; ctx.fill();
          ctx.lineWidth = compact ? 3 : 5; ctx.strokeStyle = item.rim || acc; ctx.stroke();
          ctx.beginPath(); ctx.arc(cx, my, R * 0.72, 0, Math.PI * 2);
          ctx.lineWidth = compact ? 1.5 : 2.5; ctx.strokeStyle = item.star || acc; ctx.stroke();
          ctx.fillStyle = item.star || '#dc2626';
          ctx.font = `bold ${compact ? 20 : 28}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText('★', cx, my + 1);
        } else if (cat === 'seed') {
          const cols = Array.isArray(item.colors) ? item.colors : [main, main, main];
          if (!compact) {
            ctx.beginPath(); ctx.arc(cx, cy - 2, 54, 0, Math.PI * 2);
            ctx.fillStyle = '#5c3417'; ctx.fill();
            ctx.lineWidth = 4; ctx.strokeStyle = '#9e6231'; ctx.stroke();
          }
          const pts = compact ? [[0, 0, -0.25, 26, 17]] : [[-18, -10, -0.3, 17, 11], [16, -6, 0.35, 17, 11], [-2, 16, 0.1, 17, 11]];
          pts.forEach(([dx, dy, rot, rx, ry], idx) => {
            ctx.save(); ctx.translate(cx + dx, cy + (compact ? 0 : -2) + dy); ctx.rotate(rot);
            ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
            ctx.fillStyle = cols[idx % cols.length]; ctx.fill();
            ctx.lineWidth = compact ? 2 : 1.8; ctx.strokeStyle = item.rim || acc; ctx.stroke();
            if (item.shellSlit) {
              ctx.strokeStyle = 'rgba(110, 82, 42, 0.65)'; ctx.lineWidth = compact ? 2 : 1.5;
              ctx.beginPath(); ctx.moveTo(-rx * 0.56, 0); ctx.lineTo(rx * 0.56, 0); ctx.stroke();
            }
            ctx.fillStyle = 'rgba(255,255,255,0.58)';
            ctx.beginPath(); ctx.ellipse(-rx * 0.28, -ry * 0.25, rx * 0.32, ry * 0.17, -0.3, 0, Math.PI * 2); ctx.fill();
            ctx.restore();
          });
        } else if (cat === 'mallet') {
          ctx.save(); ctx.translate(cx, cy + (compact ? 4 : -2)); ctx.rotate(-0.45);
          rrect(-5 * sc, 4 * sc, 10 * sc, 60 * sc, 4 * sc); ctx.fillStyle = item.handle || '#d99a52'; ctx.fill();
          ctx.lineWidth = compact ? 1.5 : 2; ctx.strokeStyle = '#5c3417'; ctx.stroke();
          rrect(-38 * sc, -32 * sc, 76 * sc, 42 * sc, 11 * sc); ctx.fillStyle = item.head || main; ctx.fill();
          ctx.lineWidth = compact ? 2 : 3; ctx.strokeStyle = item.rim || '#ffd166'; ctx.stroke();
          ctx.fillStyle = 'rgba(255,255,255,0.28)'; rrect(-30 * sc, -26 * sc, 60 * sc, 9 * sc, 4 * sc); ctx.fill();
          ctx.restore();
        } else if (cat === 'rod') {
          const rodSpr = window.BT_ROD_SPRITE, ringSpr = window.BT_RING_SPRITE;
          if (rodSpr && rodSpr.complete && rodSpr.naturalWidth > 0) {
            ctx.save();
            ctx.translate(cx - 12 * sc, cy - 10 * sc);
            ctx.rotate(-0.34);
            const rw = compact ? 64 : 118, rh = rw * (rodSpr.naturalHeight / rodSpr.naturalWidth);
            ctx.drawImage(rodSpr, -rw * 0.5, -rh * 0.5, rw, rh);
            ctx.restore();
            ctx.strokeStyle = '#f8efd9'; ctx.lineWidth = compact ? 1.4 : 2;
            ctx.beginPath(); ctx.moveTo(cx + 26 * sc, cy - 26 * sc); ctx.lineTo(cx + 26 * sc, cy + 14 * sc); ctx.stroke();
            if (ringSpr && ringSpr.complete && ringSpr.naturalWidth > 0) {
              const ringW = compact ? 30 : 48, ringH = ringW * (ringSpr.naturalHeight / ringSpr.naturalWidth);
              ctx.drawImage(ringSpr, cx + 26 * sc - ringW * 0.5, cy + 12 * sc, ringW, ringH);
            }
          } else {
            ctx.strokeStyle = item.rodCol || main; ctx.lineWidth = compact ? 5 : 7; ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(cx - 64 * sc, cy + 32 * sc); ctx.quadraticCurveTo(cx - 8 * sc, cy - 48 * sc, cx + 34 * sc, cy - 38 * sc); ctx.stroke();
            ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = compact ? 1.4 : 1.8;
            ctx.beginPath(); ctx.moveTo(cx + 34 * sc, cy - 38 * sc); ctx.lineTo(cx + 34 * sc, cy + 16 * sc); ctx.stroke();
            ctx.strokeStyle = item.ringCol || '#ffe066'; ctx.lineWidth = compact ? 3.5 : 5;
            ctx.beginPath(); ctx.ellipse(cx + 34 * sc, cy + 28 * sc, 16 * sc, 10 * sc, 0, 0, Math.PI * 2); ctx.stroke();
          }
        } else if (cat === 'gun') {
          ctx.save(); ctx.translate(cx - 6 * sc, cy + 6 * sc); ctx.rotate(-0.2);
          rrect(-56 * sc, -10 * sc, 108 * sc, 17 * sc, 5 * sc); ctx.fillStyle = item.col || main; ctx.fill();
          ctx.lineWidth = compact ? 1.5 : 2; ctx.strokeStyle = '#291508'; ctx.stroke();
          rrect(-50 * sc, 6 * sc, 24 * sc, 24 * sc, 4 * sc); ctx.fillStyle = item.col || main; ctx.fill(); ctx.stroke();
          ctx.restore();
          ctx.strokeStyle = item.cross || '#ef4444'; ctx.lineWidth = compact ? 2 : 2.5;
          ctx.beginPath(); ctx.arc(cx + 46 * sc, cy - 20 * sc, 17 * sc, 0, Math.PI * 2); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(cx + 25 * sc, cy - 20 * sc); ctx.lineTo(cx + 67 * sc, cy - 20 * sc); ctx.moveTo(cx + 46 * sc, cy - 41 * sc); ctx.lineTo(cx + 46 * sc, cy + 1 * sc); ctx.stroke();
        } else if (cat === 'disc') {
          if (!compact) {
            ctx.beginPath(); ctx.arc(cx - 16, cy - 4, 42, 0, Math.PI * 2); ctx.fillStyle = '#dc2626'; ctx.fill();
          }
          const R = compact ? 34 : 44, dx = compact ? cx : cx + 16, dy = compact ? cy : cy - 4;
          const dg = ctx.createRadialGradient(dx - R * 0.28, dy - R * 0.3, R * 0.1, dx, dy, R);
          dg.addColorStop(0, item.hi || '#ffffff'); dg.addColorStop(0.55, item.col || main); dg.addColorStop(1, item.rim || acc);
          ctx.beginPath(); ctx.arc(dx, dy, R, 0, Math.PI * 2); ctx.fillStyle = dg; ctx.fill();
          ctx.lineWidth = compact ? 2.5 : 3; ctx.strokeStyle = item.rim || acc; ctx.stroke();
        } else if (cat === 'sack') {
          const sIdx = ['goni', 'beras', 'merahputih', 'batik', 'emas'].indexOf(item && item.id);
          const sSpr = window.KR_SACKS_SPRITE;
          if (sIdx >= 0 && sSpr && sSpr.complete && sSpr.naturalWidth > 0) {
            const srcW = sSpr.naturalWidth / 5;
            const srcH = sSpr.naturalHeight;
            const maxH = compact ? 74 : 138;
            const maxW = compact ? 74 : 156;
            const ratio = Math.min(maxW / srcW, maxH / srcH);
            const dw = srcW * ratio, dh = srcH * ratio;
            ctx.drawImage(sSpr, sIdx * srcW, 0, srcW, srcH, cx - dw * 0.5, cy - dh * 0.5 - (compact ? 0 : 2), dw, dh);
          } else {
            if (spr && !spr.__spvHooked) {
              spr.__spvHooked = true;
              spr.addEventListener('load', () => {
                try {
                  if (_spvPending && _spvPending.cat === 'sack' && _spvPending.item && _spvPending.item.costume === cosId) {
                    const cv = document.getElementById('spv-canvas');
                    if (cv) drawShopItemPreview(cv, 'sack', _spvPending.item, false);
                  }
                } catch (_) {}
              }, { once: true });
            }
            const sw = compact ? 48 : 84, sh = compact ? 62 : 102;
            rrect(cx - sw / 2, cy - sh / 2, sw, sh, [9 * sc, 9 * sc, 20 * sc, 20 * sc]);
            ctx.fillStyle = item.col || main; ctx.fill();
            ctx.lineWidth = compact ? 2 : 3; ctx.strokeStyle = '#4d2f12'; ctx.stroke();
            ctx.fillStyle = item.stripe || '#b93829';
            ctx.fillRect(cx - sw / 2 + 2, cy - 6 * sc, sw - 4, 12 * sc);
            ctx.fillRect(cx - sw / 2 + 2, cy + 12 * sc, sw - 4, 7 * sc);
          }
        } else if (cat === 'utskin') {
          // 3D Sculpted Board-Game Pawn Preview (matching in-game 3D pawn!)
          const ps = compact ? 1.0 : 1.58;
          const py = cy + (compact ? 25 : 34);
          ctx.save();
          ctx.translate(cx, py);
          // Ground contact shadow
          ctx.fillStyle = 'rgba(18, 10, 4, 0.34)';
          ctx.beginPath(); ctx.ellipse(2 * ps, 3 * ps, 21 * ps, 7.5 * ps, 0, 0, Math.PI * 2); ctx.fill();
          // 3D Base pedestal side skirt
          ctx.fillStyle = acc;
          ctx.beginPath(); ctx.ellipse(0, 1.5 * ps, 19 * ps, 7 * ps, 0, 0, Math.PI * 2); ctx.fill();
          // 3D Base pedestal top disc
          const bg = ctx.createLinearGradient(-19 * ps, 0, 19 * ps, 0);
          bg.addColorStop(0, acc); bg.addColorStop(0.35, '#ffffff'); bg.addColorStop(0.65, main); bg.addColorStop(1, acc);
          ctx.fillStyle = bg;
          ctx.beginPath(); ctx.ellipse(0, -1.5 * ps, 19 * ps, 6.8 * ps, 0, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = 'rgba(20, 12, 6, 0.45)'; ctx.lineWidth = 1.2; ctx.stroke();
          // Tapered turned 3D body cone
          const cg = ctx.createLinearGradient(-14 * ps, 0, 14 * ps, 0);
          cg.addColorStop(0, acc); cg.addColorStop(0.34, '#ffffff'); cg.addColorStop(0.62, main); cg.addColorStop(1, acc);
          ctx.fillStyle = cg;
          ctx.beginPath();
          ctx.moveTo(-14 * ps, -2 * ps);
          ctx.quadraticCurveTo(-11 * ps, -20 * ps, -6.5 * ps, -31 * ps);
          ctx.lineTo(6.5 * ps, -31 * ps);
          ctx.quadraticCurveTo(11 * ps, -20 * ps, 14 * ps, -2 * ps);
          ctx.closePath(); ctx.fill(); ctx.stroke();
          // Turned neck collar ring
          ctx.fillStyle = bg;
          ctx.beginPath(); ctx.ellipse(0, -31.5 * ps, 9.5 * ps, 3.6 * ps, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          // 3D Spherical Pawn Head with radial specular highlight
          const headY = -43.5 * ps, headR = 11.2 * ps;
          const hg = ctx.createRadialGradient(-headR * 0.34, headY - headR * 0.36, headR * 0.1, 0, headY, headR);
          hg.addColorStop(0, '#ffffff'); hg.addColorStop(0.36, main); hg.addColorStop(1, acc);
          ctx.fillStyle = hg;
          ctx.beginPath(); ctx.arc(0, headY, headR, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.restore();
        } else if (cat === 'soskin') {
          const pw = compact ? 74 : 144, ph = compact ? 52 : 100;
          rrect(cx - pw / 2, cy - ph / 2, pw, ph, 7 * sc); ctx.fillStyle = '#fffdf7'; ctx.fill();
          ctx.lineWidth = compact ? 1.5 : 2; ctx.strokeStyle = '#94a3b8'; ctx.stroke();
          ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 1.2;
          for (let i = 1; i < 3; i++) {
            ctx.beginPath(); ctx.moveTo(cx - pw / 2 + (pw / 3) * i, cy - ph / 2); ctx.lineTo(cx - pw / 2 + (pw / 3) * i, cy + ph / 2); ctx.stroke();
          }
          ctx.fillStyle = main; ctx.font = `900 ${compact ? 18 : 32}px var(--font-sans), sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText('S', cx - pw / 3, cy + 1); ctx.fillText('O', cx, cy + 1); ctx.fillText('S', cx + pw / 3, cy + 1);
          ctx.strokeStyle = main; ctx.lineWidth = compact ? 2.5 : 4; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(cx - pw * 0.4, cy + 2); ctx.lineTo(cx + pw * 0.4, cy + 2); ctx.stroke();
        } else if (cat === 'cgboard') {
          // 3D Carved Congklak Board Preview!
          const bw = compact ? 76 : 210, bh = compact ? 34 : 84;
          const x = cx - bw / 2, y = cy - bh / 2 - (compact ? 0 : 2);
          const r = bh * 0.46;
          // 3D lower hull extrusion
          ctx.fillStyle = item.hullDark || '#361a08';
          rrect(x, y + (compact ? 5 : 10), bw, bh, r); ctx.fill();
          // Main 3D carved top deck
          const wg = ctx.createLinearGradient(x, y, x, y + bh);
          wg.addColorStop(0, item.woodTop || main);
          wg.addColorStop(0.55, item.woodMid || main);
          wg.addColorStop(1, item.woodBot || acc);
          rrect(x, y, bw, bh, r); ctx.fillStyle = wg; ctx.fill();
          ctx.lineWidth = compact ? 1.5 : 2.2; ctx.strokeStyle = item.inlay || '#f3d098'; ctx.stroke();
          // Two end lumbungs + 5 pairs of pits
          const lumbR = bh * 0.25;
          [x + bh * 0.42, x + bw - bh * 0.42].forEach(lx => {
            ctx.fillStyle = item.pitBot || '#261105';
            ctx.beginPath(); ctx.arc(lx, y + bh * 0.5, lumbR, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = item.inlay || '#f3d098'; ctx.lineWidth = 1; ctx.stroke();
          });
          const pitR = bh * 0.13;
          for (let i = 0; i < 5; i++) {
            const px = x + bh * 0.86 + i * ((bw - bh * 1.72) / 4);
            [-bh * 0.22, bh * 0.22].forEach(dy => {
              ctx.fillStyle = item.pitBot || '#261105';
              ctx.beginPath(); ctx.arc(px, y + bh * 0.5 + dy, pitR, 0, Math.PI * 2); ctx.fill();
            });
          }
        } else if (cat === 'kmboard') {
          // 3D Brown Wooden Karambol Board Frame Preview!
          const sz = compact ? 66 : 134, x = cx - sz / 2, y = cy - sz / 2 - (compact ? 0 : 3);
          const rim = sz * 0.14;
          rrect(x, y, sz, sz, 9 * sc);
          const fg = ctx.createLinearGradient(x, y, x + sz, y + sz);
          fg.addColorStop(0, item.frameA || main); fg.addColorStop(1, item.frameB || acc);
          ctx.fillStyle = fg; ctx.fill();
          ctx.lineWidth = compact ? 1.5 : 2.2; ctx.strokeStyle = item.brass || '#eab308'; ctx.stroke();
          // Inner playing surface
          ctx.fillStyle = item.deckA || '#f8e6c1';
          ctx.fillRect(x + rim, y + rim, sz - rim * 2, sz - rim * 2);
          // 4 corner pockets + center rose
          const pR = sz * 0.06;
          [[x+rim+pR,y+rim+pR],[x+sz-rim-pR,y+rim+pR],[x+rim+pR,y+sz-rim-pR],[x+sz-rim-pR,y+sz-rim-pR]].forEach(([px,py]) => {
            ctx.fillStyle = '#171514'; ctx.beginPath(); ctx.arc(px, py, pR, 0, Math.PI * 2); ctx.fill();
          });
          ctx.strokeStyle = '#c8231d'; ctx.lineWidth = compact ? 1.5 : 2;
          ctx.beginPath(); ctx.arc(cx, y + sz * 0.5, sz * 0.12, 0, Math.PI * 2); ctx.stroke();
        } else if (cat === 'bbduck') {
          const ds = compact ? 1.05 : 1.85;
          ctx.save();
          ctx.translate(cx - 2 * ds, cy + (compact ? 10 : 16));
          const mid = item.mid || main, hi = item.hi || '#fff6b8', dark = item.dark || acc;
          const bgd = ctx.createRadialGradient(-8 * ds, -4 * ds, 2, 0, 6 * ds, 28 * ds);
          bgd.addColorStop(0, hi); bgd.addColorStop(0.5, mid); bgd.addColorStop(1, dark);
          ctx.fillStyle = bgd; ctx.strokeStyle = '#422006'; ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(-22 * ds, 2 * ds); ctx.quadraticCurveTo(-28 * ds, -11 * ds, -16 * ds, -7 * ds);
          ctx.quadraticCurveTo(-5 * ds, -5 * ds, 4 * ds, -3 * ds);
          ctx.quadraticCurveTo(22 * ds, -5 * ds, 20 * ds, 8 * ds);
          ctx.quadraticCurveTo(16 * ds, 18 * ds, -2 * ds, 18 * ds);
          ctx.quadraticCurveTo(-20 * ds, 18 * ds, -22 * ds, 2 * ds); ctx.closePath(); ctx.fill(); ctx.stroke();
          if (item.band) {
            ctx.strokeStyle = item.band; ctx.lineWidth = 3.2 * ds;
            ctx.beginPath(); ctx.moveTo(-11 * ds, 4 * ds); ctx.quadraticCurveTo(-1 * ds, 12 * ds, 9 * ds, 5 * ds); ctx.stroke();
          }
          const hg = ctx.createRadialGradient(9 * ds, -24 * ds, 1, 13 * ds, -18 * ds, 13 * ds);
          hg.addColorStop(0, hi); hg.addColorStop(0.55, mid); hg.addColorStop(1, dark);
          ctx.fillStyle = hg; ctx.strokeStyle = '#422006'; ctx.lineWidth = 1.8;
          ctx.beginPath(); ctx.arc(13 * ds, -18 * ds, 11 * ds, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = item.beak || '#fb7a1e';
          ctx.beginPath(); ctx.moveTo(21 * ds, -20 * ds); ctx.quadraticCurveTo(33 * ds, -21 * ds, 34 * ds, -15 * ds); ctx.quadraticCurveTo(27 * ds, -13 * ds, 21 * ds, -14 * ds); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(16 * ds, -21 * ds, 3.6 * ds, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#111827'; ctx.beginPath(); ctx.arc(17 * ds, -20.5 * ds, 2.1 * ds, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        } else if (cat === 'bxstadium') {
          const R = compact ? 34 : 56, my = compact ? cy : cy - 3;
          ctx.save();
          const rg = ctx.createLinearGradient(cx - R, my - R, cx + R, my + R);
          rg.addColorStop(0, item.rimA || '#b57452'); rg.addColorStop(1, item.rimC || '#4c2618');
          ctx.fillStyle = rg;
          ctx.beginPath(); ctx.arc(cx, my, R, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#1c0d06'; ctx.lineWidth = compact ? 1.6 : 2.4; ctx.stroke();
          for (const ca of [Math.PI * 0.25, Math.PI * 0.75, Math.PI * 1.25, Math.PI * 1.75]) {
            ctx.save();
            ctx.translate(cx + Math.cos(ca) * (R - 2), my + Math.sin(ca) * (R - 2));
            ctx.rotate(ca);
            ctx.fillStyle = item.clamp || '#dc2626';
            ctx.beginPath(); ctx.roundRect(-4 * sc, -5 * sc, 8 * sc, 10 * sc, 2); ctx.fill();
            ctx.restore();
          }
          const ir = R * 0.78;
          const bg = ctx.createRadialGradient(cx - ir * 0.22, my - ir * 0.22, 3, cx, my, ir);
          bg.addColorStop(0, item.bowlA || main); bg.addColorStop(0.55, item.bowlB || main); bg.addColorStop(1, item.bowlD || acc);
          ctx.fillStyle = bg;
          ctx.beginPath(); ctx.arc(cx, my, ir, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = 'rgba(255,255,255,0.34)'; ctx.lineWidth = compact ? 1.1 : 1.6;
          ctx.beginPath(); ctx.arc(cx, my, ir * 0.72, 0, Math.PI * 2); ctx.stroke();
          ctx.beginPath(); ctx.arc(cx, my, ir * 0.36, 0, Math.PI * 2); ctx.stroke();
          ctx.restore();
        } else if (cat === 'krchar') {
          const R = compact ? 35 : 54;
          const sprSet = window.KR_CHAR_SPRITES && item && window.KR_CHAR_SPRITES[item.id];
          const spr = sprSet ? sprSet.jump : null;
          ctx.save();
          ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.clip();
          ctx.fillStyle = '#f8eed6';
          ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
          if (spr && spr.complete && spr.naturalWidth > 0) {
            const cellW = spr.naturalWidth / 12;
            const cellH = spr.naturalHeight;
            const isSuster = item && item.id === 'susterngesot';
            const cropY = isSuster ? 0 : (cellH * 0.14);
            const cropH = cellH * (isSuster ? 0.74 : 0.60);
            const cropW = cellW * (isSuster ? 0.74 : 0.78);
            const cropX = (cellW - cropW) * 0.5;
            const sc = Math.max((R * 2) / cropW, (R * 2) / cropH);
            const dw = cropW * sc, dh = cropH * sc;
            ctx.drawImage(spr, cropX, cropY, cropW, cropH, cx - dw * 0.5, cy - dh * 0.5, dw, dh);
          } else {
            ctx.fillStyle = (item && item.shirt) || '#dc3528';
            ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
          }
          ctx.restore();
          ctx.save();
          ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(59, 36, 18, 0.42)';
          ctx.lineWidth = compact ? 2 : 3;
          ctx.stroke();
          ctx.restore();
        } else if (cat === 'krarena') {
          const bw = compact ? 74 : 204, bh = compact ? 74 : 132;
          const bx0 = cx - bw * 0.5, by0 = cy - bh * 0.5;
          const rad = compact ? 10 : 14;
          const imgObj = item && item.imgKey ? window[item.imgKey] : null;
          ctx.save();
          ctx.beginPath(); ctx.roundRect(bx0, by0, bw, bh, rad); ctx.clip();
          if (imgObj && imgObj.complete && imgObj.naturalWidth > 0) {
            const scImg = Math.max(bw / imgObj.naturalWidth, bh / imgObj.naturalHeight);
            const dw = imgObj.naturalWidth * scImg, dh = imgObj.naturalHeight * scImg;
            ctx.drawImage(imgObj, cx - dw * 0.5, cy - dh * 0.5, dw, dh);
          } else {
            const g = ctx.createLinearGradient(bx0, by0, bx0, by0 + bh);
            if (item && item.id === 'kuburan') {
              g.addColorStop(0, '#141c33'); g.addColorStop(0.6, '#273659'); g.addColorStop(1, '#26382c');
            } else {
              g.addColorStop(0, '#7ec0e6'); g.addColorStop(0.6, '#f7e5be'); g.addColorStop(1, '#89a857');
            }
            ctx.fillStyle = g; ctx.fillRect(bx0, by0, bw, bh);
          }
          ctx.restore();
          ctx.save();
          ctx.strokeStyle = 'rgba(28, 17, 9, 0.52)';
          ctx.lineWidth = compact ? 1.8 : 2.4;
          ctx.beginPath(); ctx.roundRect(bx0, by0, bw, bh, rad); ctx.stroke();
          ctx.restore();
        } else if (String(cat).startsWith('bg_')) {
          // Indonesian Local Backdrop Preview Card
          const bw = compact ? 74 : 204, bh = compact ? 74 : 132;
          const x = cx - bw / 2, y = cy - bh / 2 - (compact ? 0 : 2);
          ctx.save();
          rrect(x, y, bw, bh, compact ? 14 : 12);
          ctx.clip();
          ctx.translate(x, y);
          const _bgKey = String(cat);
          const _nanoBg = (item && item.id === 'tanah')
            ? (_bgKey === 'bg_karung' ? window.KR_BG_KAMPUNG
              : (_bgKey === 'bg_gasing' ? window.GS_ARENA_BG
              : (_bgKey === 'bg_kaleng' ? window.KL_BG_SPRITE
              : (_bgKey === 'bg_botol' ? window.BT_BG_SPRITE : null))))
            : null;
          if (_nanoBg && _nanoBg.complete && _nanoBg.naturalWidth > 0) {
            ctx.drawImage(_nanoBg, 0, 0, bw, bh);
          } else {
            gnDrawIndonesianBg(ctx, bw, bh, item.id, 0);
          }
          ctx.restore();
          rrect(x, y, bw, bh, compact ? 14 : 12);
          ctx.lineWidth = compact ? 1.6 : 2.4;
          ctx.strokeStyle = 'rgba(255, 250, 235, 0.65)';
          ctx.stroke();
        } else {
          const R = compact ? 35 : 48, my = compact ? cy : cy - 4;
          const sg = ctx.createRadialGradient(cx - R * 0.3, my - R * 0.35, 4, cx, my, R);
          sg.addColorStop(0, '#ffffff'); sg.addColorStop(0.32, item.hi && item.hi !== '#ffffff' ? item.hi : main); sg.addColorStop(0.72, main); sg.addColorStop(1, acc);
          ctx.beginPath(); ctx.arc(cx, my, R, 0, Math.PI * 2); ctx.fillStyle = sg; ctx.fill();
          ctx.lineWidth = compact ? 2 : 3; ctx.strokeStyle = 'rgba(255,255,255,0.42)'; ctx.stroke();
        }
        ctx.restore();
      }

      function getShopThumbDataUrl(cat, item) {
        if (cat === 'sack' && item && item.costume === 'tuyul') {
          return `./assets/kr_costumes/tuyul/thumb.webp`;
        }
        const key = `${cat}:${item.id}`;
        if (_shopThumbCache.has(key)) return _shopThumbCache.get(key);
        const nbKeyMap = { kite: 'ly_kites', gmskin: 'gm_shells' };
        const reqNbKey = nbKeyMap[cat];
        const nbReady = !reqNbKey || !!(window.GN_NB && window.GN_NB.img(reqNbKey));
        try {
          const c = document.createElement('canvas');
          drawShopItemPreview(c, cat, item, true);
          const url = c.toDataURL('image/png');
          if (nbReady) _shopThumbCache.set(key, url);
          return url;
        } catch (_) {
          return '';
        }
      }

      function wireShopPreviewModal() {
        if (_spvWired) return;
        _spvWired = true;
        const ov = document.getElementById('overlay-shop-preview');
        const btnNo = document.getElementById('btn-spv-cancel');
        const btnBuy = document.getElementById('btn-spv-buy');
        const closeSpv = () => {
          _spvPending = null;
          ov?.classList.add('hidden');
        };
        btnNo?.addEventListener('click', () => { sound.playUiTap(); closeSpv(); });
        ov?.addEventListener('click', (e) => { if (e.target === ov) { sound.playUiTap(); closeSpv(); } });
        btnBuy?.addEventListener('click', () => {
          if (!_spvPending) return;
          const { cat, item, settingKey, onDone } = _spvPending;
          const list = meta.unlocked[cat] || (meta.unlocked[cat] = []);
          const isOwned = gnIsShopOwned(cat, item);
          const en = settings.lang === 'en';
          const nm = en ? (item.nameEn || item.nameId) : item.nameId;

          if (isOwned) {
            settings[settingKey] = item.id;
            saveSettings();
            if (cat === 'gmskin' && typeof V14_ENGINES !== 'undefined' && V14_ENGINES.gimbot?.applyShellSkin) {
              V14_ENGINES.gimbot.applyShellSkin();
            }
            if (cat === 'ctskin') {
              const dot = document.getElementById('ct-hud-dot');
              if (dot && item.dotBg) dot.style.background = item.dotBg;
            }
            sound.playUiTap();
            showToast(en ? `Equipped ${nm}!` : `Dipakai: ${nm}!`, 1500);
            closeSpv();
            onDone();
            return;
          }

          const avail = getAvailableStars();
          if (avail < item.cost) {
            sound.playStoneThud(220);
            showToast(t('shopNeedStars')(item.cost - avail), 1900);
            return;
          }
          meta.spentStars += item.cost;
          if (!list.includes(item.id)) list.push(item.id);
          saveMeta();
          gnSyncAllStarPills();
          settings[settingKey] = item.id;
          saveSettings();
          if (cat === 'gmskin' && typeof V14_ENGINES !== 'undefined' && V14_ENGINES.gimbot?.applyShellSkin) {
            V14_ENGINES.gimbot.applyShellSkin();
          }
          if (cat === 'ctskin') {
            const dot = document.getElementById('ct-hud-dot');
            if (dot && item.dotBg) dot.style.background = item.dotBg;
          }
          sound.playCollect(3);
          doVibrate([14, 24, 18]);
          showToast(t('shopUnlocked')(nm), 2000);
          closeSpv();
          onDone();
        });
      }

      function gnIsShopOwned(cat, item) {
        if (!item) return false;
        if ((item.cost || 0) <= 0) return true;
        if (GN_DEV || settings.unlockAll) return true;
        const list = (meta && meta.unlocked && meta.unlocked[cat]) || [];
        return list.includes(item.id);
      }
      window.gnIsShopOwned = gnIsShopOwned;

      function openShopPreviewModal(cat, item, settingKey, onDone, shopTitle) {
        wireShopPreviewModal();
        const ov = document.getElementById('overlay-shop-preview');
        if (!ov) return;
        _spvPending = { cat, item, settingKey, onDone };
        const en = settings.lang === 'en';
        const isOwned = gnIsShopOwned(cat, item);
        const isEquipped = settings[settingKey] === item.id;
        const avail = getAvailableStars();
        const canBuy = avail >= item.cost;
        const nm = en ? (item.nameEn || item.nameId) : item.nameId;

        const setTxt = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
        setTxt('spv-badge', shopTitle || (en ? 'Skin Preview' : 'Preview Skin'));
        setTxt('spv-name', nm);
        const vfxEl = document.getElementById('spv-vfx-pill');
        if (vfxEl) {
          const vfxTxt = typeof gnGetSkinVfxDesc === 'function' ? gnGetSkinVfxDesc(cat, item) : '';
          vfxEl.textContent = vfxTxt;
          vfxEl.classList.toggle('hidden', !vfxTxt);
        }

        const lockEl = document.getElementById('spv-lock-pill');
        const priceEl = document.getElementById('spv-price');
        const bankEl = document.getElementById('spv-bank');
        const btnNo = document.getElementById('btn-spv-cancel');
        const btnBuy = document.getElementById('btn-spv-buy');
        const btnRow = ov.querySelector('.btn-row');

        if (isOwned) {
          if (lockEl) {
            lockEl.className = `spv-lock-pill ${isEquipped ? 'equipped' : 'owned'}`;
            lockEl.textContent = isEquipped
              ? (en ? '★ EQUIPPED' : '★ DIPAKAI')
              : (item.cost <= 0 ? (en ? '✓ FREE' : '✓ GRATIS') : (en ? '✓ OWNED' : '✓ PUNYA'));
          }
          if (priceEl) {
            priceEl.className = 'spv-pill owned';
            priceEl.textContent = isEquipped
              ? (en ? 'Status: Equipped' : 'Status: Dipakai')
              : (item.cost <= 0 ? (en ? 'Free Skin' : 'Skin Gratis') : (en ? 'Already Owned' : 'Udah Punya'));
          }
          if (bankEl) bankEl.className = 'spv-pill hidden';
          setTxt('spv-sub', isEquipped
            ? (en ? `You are currently using "${nm}".` : `Kamu lagi pakai skin "${nm}".`)
            : (en ? `Preview "${nm}" above. Equip this skin now?` : `Lihat preview "${nm}" di atas. Mau pakai skin ini?`));
          if (btnNo) btnNo.textContent = en ? 'Close' : 'Tutup';
          if (btnBuy) {
            btnBuy.classList.toggle('hidden', isEquipped);
            btnBuy.disabled = false;
            btnBuy.textContent = en ? 'Equip' : 'Pakai';
          }
          if (btnRow) btnRow.classList.toggle('single', isEquipped);
        } else {
          if (lockEl) {
            lockEl.className = 'spv-lock-pill';
            lockEl.innerHTML = `${gnIco('lock')}<span>${en ? 'LOCKED' : 'TERKUNCI'}</span>`;
          }
          if (priceEl) {
            priceEl.className = 'spv-pill price';
            priceEl.textContent = en ? `Price: ${item.cost} ★` : `Harga: ${item.cost} ★`;
          }
          if (bankEl) {
            bankEl.className = `spv-pill${canBuy ? '' : ' short'}`;
            bankEl.textContent = en ? `Your Stars: ${avail} ★` : `Bintangmu: ${avail} ★`;
          }
          setTxt('spv-sub', canBuy
            ? (en ? `Preview "${nm}" above. Want to buy it?` : `Lihat preview "${nm}" di atas. Mau beli skin ini?`)
            : (en ? `You need ${item.cost - avail} more ★ to unlock this item.` : `Bintang belum cukup, kurang ${item.cost - avail} ★ lagi!`));
          if (btnNo) btnNo.textContent = canBuy ? (en ? 'Not Now' : 'Nanti Saja') : (en ? 'Close' : 'Tutup');
          if (btnBuy) {
            btnBuy.classList.remove('hidden');
            btnBuy.disabled = !canBuy;
            btnBuy.textContent = en ? `Buy (${item.cost} ★)` : `Beli (${item.cost} ★)`;
          }
          if (btnRow) btnRow.classList.remove('single');
        }

        drawShopItemPreview(document.getElementById('spv-canvas'), cat, item, false);
        sound.playUiTap();
        ov.classList.remove('hidden');
      }

      function tryUnlockOrEquip(cat, item, settingKey, onDone, shopTitle) {
        openShopPreviewModal(cat, item, settingKey, onDone, shopTitle);
      }

      
      /* Shared Shop Catalog Arrays (indexed by Global Search & Shop Previews) */
      const CG_SEEDS = [
        { id: 'kopi', nameId: 'Biji Kopi', nameEn: 'Coffee Bean', cost: 0, dotBg: 'radial-gradient(circle at 32% 30%, #8c5530, #4a2410 64%, #210c04 100%)', colors: ['#522812', '#3f1d0b', '#663419'], rim: '#240f05', shellSlit: false },
        { id: 'kuwuk', nameId: 'Kerang Kuwuk', nameEn: 'Cowrie Shell', cost: 0, dotBg: 'radial-gradient(circle at 32% 30%, #fffdf8, #f2e4c9 58%, #b3986b 100%)', colors: ['#f7ecd4', '#efe0be', '#e5d1a7'], rim: '#8f7245', shellSlit: true },
        { id: 'sawo', nameId: 'Biji Sawo', nameEn: 'Sawo Seed', cost: 0, dotBg: 'radial-gradient(circle at 32% 30%, #946141, #4a2613 68%, #210e06 100%)', colors: ['#5c3018', '#4a2310', '#6b3b1e'], rim: '#261006', shellSlit: false },
        { id: 'kelereng', nameId: 'Kelereng Mini', nameEn: 'Mini Marbles', cost: 2, dotBg: 'radial-gradient(circle at 32% 30%, #fff, #74d4ff 32%, #d94c38 72%, #294c8a 100%)', colors: ['#2b82d9', '#d9483b', '#2ea85a', '#e8a825', '#964ec2'], rim: '#1d2b3a', shellSlit: false },
        { id: 'giok', nameId: 'Batu Giok', nameEn: 'Jade Stone', cost: 3, dotBg: 'radial-gradient(circle at 32% 30%, #ebfff2, #63cf8b 52%, #1d6b3f 100%)', colors: ['#52bd78', '#3da663', '#73d494'], rim: '#164d2b', shellSlit: false },
        { id: 'mutiara', nameId: 'Mutiara Emas', nameEn: 'Golden Pearl', cost: 6, dotBg: 'radial-gradient(circle at 32% 30%, #ffffff, #ffe68a 42%, #c98916 100%)', colors: ['#ffe896', '#f7cc54', '#fff5cc'], rim: '#8f5a08', shellSlit: false },
        { id: 'kristal', nameId: 'Kristal Pelangi', nameEn: 'Prism Crystal', cost: 8, dotBg: 'conic-gradient(from 40deg, #ff6b9d, #ffd166, #4ecdc4, #70a1ff, #c56cf0, #ff6b9d)', colors: ['#ff7eb3', '#ffd166', '#4ecdc4', '#82b1ff', '#d68fff'], rim: '#3b2454', shellSlit: false }
      ];
      const GS_TOPS = [
        { id: 'jati', nameId: 'Kayu Jati', nameEn: 'Teak Wood', cost: 0, mass: 1.18, maxSpin: 100, dashBonus: 1.0, metallic: false, base: '#9e5d2a', ring: '#5c3112', accent: '#f5cfa0', dots: '#e8b074', knob: '#6b3814', motif: 'wood', dotBg: 'radial-gradient(circle at 32% 30%, #f5cfa0, #9e5d2a 58%, #47230a 100%)' },
        { id: 'biru', nameId: 'Biru Batik', nameEn: 'Blue Batik', cost: 0, mass: 1.15, maxSpin: 104, dashBonus: 1.05, metallic: false, base: '#15549c', ring: '#0b2c57', accent: '#ffd166', dots: '#ffffff', knob: '#2b78d6', motif: 'batik', dotBg: 'radial-gradient(circle at 32% 30%, #7fc2ff, #15549c 55%, #09244a 100%)' },
        { id: 'kuning', nameId: 'Kuning Ceria', nameEn: 'Sunny Painted', cost: 2, mass: 1.2, maxSpin: 112, dashBonus: 1.06, metallic: false, base: '#f0c419', ring: '#a67205', accent: '#28a745', dots: '#e63946', knob: '#d62828', motif: 'floral', dotBg: 'radial-gradient(circle at 32% 30%, #fff4a3, #f0c419 56%, #946304 100%)' },
        { id: 'merah', nameId: 'Merah Kembang', nameEn: 'Crimson Flower', cost: 4, mass: 1.28, maxSpin: 108, dashBonus: 1.14, metallic: false, base: '#c42424', ring: '#6b0d0d', accent: '#ffd166', dots: '#fff5e0', knob: '#e03e3e', motif: 'floral', dotBg: 'radial-gradient(circle at 32% 30%, #ff9999, #c42424 56%, #570909 100%)' },
        { id: 'bambu', nameId: 'Bambu Hijau', nameEn: 'Emerald Bamboo', cost: 6, mass: 1.25, maxSpin: 118, dashBonus: 1.16, metallic: false, base: '#218c54', ring: '#0d4728', accent: '#b7f562', dots: '#f2ffe3', knob: '#34ad6d', motif: 'batik', dotBg: 'radial-gradient(circle at 32% 30%, #98f5be, #218c54 56%, #0a3b20 100%)' },
        { id: 'besi', nameId: 'Gasing Besi', nameEn: 'Iron Champion', cost: 9, mass: 1.52, maxSpin: 122, dashBonus: 1.24, metallic: true, base: '#505b69', ring: '#20262e', accent: '#ffbe3d', dots: '#e6eef7', knob: '#8391a3', motif: 'iron', dotBg: 'radial-gradient(circle at 30% 26%, #ffffff, #96a4b5 40%, #3a434f 78%, #181c21 100%)' }
      ];
      const BY_MALLETS = [
        { id: 'red', nameId: 'Palu Merah Empuk', nameEn: 'Soft Red Mallet', cost: 0, head: '#e63946', rim: '#ffd166', handle: '#d99a52', squeak: false, bonus: 0, dotBg: 'radial-gradient(circle at 32% 30%, #ff99a0, #e63946 58%, #7d111a 100%)' },
        { id: 'wood', nameId: 'Palu Kayu Klasik', nameEn: 'Classic Wood', cost: 0, head: '#9c5c2b', rim: '#f5cfa0', handle: '#6b3a16', squeak: false, bonus: 0, dotBg: 'radial-gradient(circle at 32% 30%, #f5cfa0, #9c5c2b 58%, #47240a 100%)' },
        { id: 'gold', nameId: 'Palu Emas', nameEn: 'Golden Hammer', cost: 2, head: '#f5b822', rim: '#fff5b8', handle: '#9c620a', squeak: false, bonus: 2, dotBg: 'radial-gradient(circle at 32% 30%, #fff7b8, #f5b822 55%, #8a5604 100%)' },
        { id: 'squeak', nameId: 'Palu Cicit Mainan', nameEn: 'Squeaky Toy', cost: 4, head: '#ffde22', rim: '#ff4d6d', handle: '#38bdf8', squeak: true, bonus: 2, dotBg: 'radial-gradient(circle at 32% 30%, #fff8a8, #ffde22 55%, #e85d04 100%)' },
        { id: 'neon', nameId: 'Palu Neon Arcade', nameEn: 'Neon Arcade', cost: 6, head: '#0ea5c6', rim: '#ff42b0', handle: '#4b2878', squeak: false, bonus: 3, dotBg: 'radial-gradient(circle at 32% 30%, #99f6ff, #0ea5c6 55%, #1d154a 100%)' },
        { id: 'thunder', nameId: 'Palu Petir', nameEn: 'Thunder Mallet', cost: 9, head: '#6d39d4', rim: '#5ce1e6', handle: '#2a1852', squeak: false, bonus: 5, dotBg: 'radial-gradient(circle at 32% 30%, #e0c3ff, #6d39d4 55%, #1d0c42 100%)' }
      ];
      const HK_THEMES = [
        { id: 'neon', nameId: 'Neon Arcade', nameEn: 'Neon Arcade', cost: 0, table: '#0d1b36', tableB: '#070f21', line: '#38bdf8', center: '#ff4d6d', border: '#38bdf8', railA: '#334155', railB: '#0f172a', cap: '#1e293b', p1: '#38bdf8', p2: '#ff4d6d', puck: '#ffe066', dotBg: 'radial-gradient(circle at 32% 30%, #99f6ff, #0ea5e9 55%, #0f172a 100%)' },
        { id: 'ice', nameId: 'Klasik Es', nameEn: 'Classic Ice', cost: 0, table: '#e6f1fa', tableB: '#cbdceb', line: '#2563eb', center: '#dc2626', border: '#1d4ed8', railA: '#cbd5e1', railB: '#64748b', cap: '#1e3a8a', p1: '#2563eb', p2: '#dc2626', puck: '#1e293b', dotBg: 'radial-gradient(circle at 32% 30%, #ffffff, #bae6fd 58%, #2563eb 100%)' },
        { id: 'wood', nameId: 'Kayu Nusantara', nameEn: 'Nusantara Teak', cost: 2, table: '#d9b382', tableB: '#b88b56', line: '#fff8e6', center: '#b83227', border: '#d97706', railA: '#7c4722', railB: '#3d1f0b', cap: '#92400e', p1: '#15803d', p2: '#dc2626', puck: '#261408', dotBg: 'radial-gradient(circle at 32% 30%, #f5cfa0, #9c5b28 58%, #47240a 100%)' },
        { id: 'cyber', nameId: 'Cyber Pink', nameEn: 'Cyber Pink', cost: 4, table: '#1e1033', tableB: '#10071f', line: '#f472b6', center: '#22d3ee', border: '#ec4899', railA: '#4c1d95', railB: '#1e1b4b', cap: '#be185d', p1: '#22d3ee', p2: '#f472b6', puck: '#fef08a', dotBg: 'radial-gradient(circle at 32% 30%, #fbcfe8, #ec4899 55%, #3b0764 100%)' },
        { id: 'gold', nameId: 'Emas VIP', nameEn: 'VIP Gold', cost: 7, table: '#1b1714', tableB: '#0d0b09', line: '#f5b822', center: '#ffffff', border: '#f5b822', railA: '#78350f', railB: '#291504', cap: '#b45309', p1: '#f5b822', p2: '#e11d48', puck: '#ffffff', dotBg: 'radial-gradient(circle at 32% 30%, #fef9c3, #eab308 55%, #422006 100%)' },
        { id: 'merdeka', nameId: 'Arena 17-an', nameEn: 'Merdeka Arena', cost: 9, table: '#f8fafc', tableB: '#e2e8f0', line: '#dc2626', center: '#dc2626', border: '#dc2626', railA: '#dc2626', railB: '#7f1d1d', cap: '#991b1b', p1: '#dc2626', p2: '#1e293b', puck: '#f59e0b', dotBg: 'linear-gradient(135deg, #dc2626 50%, #ffffff 50%)' }
      ];

      const CG_BOARDS = [
        { id: 'jati', nameId: 'Jati Ukiran Jepara', nameEn: 'Jepara Carved Teak', cost: 0, woodTop: '#a66838', woodMid: '#824c24', woodBot: '#572f13', hullDark: '#361a08', pitTop: '#4a2610', pitBot: '#261105', inlay: '#f3d098', motif: 'jepara', dotBg: 'radial-gradient(circle at 32% 30%, #d99d66, #824c24 60%, #3b1c09 100%)' },
        { id: 'mahoni', nameId: 'Mahoni Keraton', nameEn: 'Royal Mahogany', cost: 2, woodTop: '#8f3428', woodMid: '#6b2118', woodBot: '#47120c', hullDark: '#2b0905', pitTop: '#3d120c', pitBot: '#1f0704', inlay: '#fbbf24', motif: 'keraton', dotBg: 'radial-gradient(circle at 32% 30%, #d96b5b, #6b2118 60%, #2b0905 100%)' },
        { id: 'naga', nameId: 'Naga Emas Kraton', nameEn: 'Royal Gold Dragon', cost: 4, woodTop: '#3b332d', woodMid: '#241e1a', woodBot: '#14100d', hullDark: '#090706', pitTop: '#1c1612', pitBot: '#0a0806', inlay: '#facc15', motif: 'naga', dotBg: 'radial-gradient(circle at 32% 30%, #fde047, #3b332d 56%, #090706 100%)' },
        { id: 'bambu', nameId: 'Bambu Betung', nameEn: 'Woven Bamboo', cost: 6, woodTop: '#d4a656', woodMid: '#b58438', woodBot: '#875c1e', hullDark: '#52340b', pitTop: '#6e4914', pitBot: '#3b2407', inlay: '#fef3c7', motif: 'bambu', dotBg: 'radial-gradient(circle at 32% 30%, #fde68a, #b58438 60%, #52340b 100%)' },
        { id: 'batik', nameId: 'Kayu Batik Parang', nameEn: 'Batik Carved Walnut', cost: 8, woodTop: '#7a5234', woodMid: '#593921', woodBot: '#3b2312', hullDark: '#211207', pitTop: '#331d0e', pitBot: '#170c05', inlay: '#f59e0b', motif: 'batik', dotBg: 'radial-gradient(circle at 32% 30%, #e0b084, #593921 60%, #211207 100%)' }
      ];

      const KM_BOARDS = [
        { id: 'jati', nameId: 'Jati Coklat Klasik', nameEn: 'Classic Brown Teak', cost: 0, frameA: '#7a4522', frameB: '#4f2911', frameEdge: '#2e1607', brass: '#eab308', deckA: '#f8e6c1', deckB: '#dfbe88', dotBg: 'radial-gradient(circle at 32% 30%, #b57242, #6b3b1c 60%, #2e1607 100%)' },
        { id: 'mahoni', nameId: 'Mahoni Pos Ronda', nameEn: 'Porch Mahogany', cost: 2, frameA: '#8c3326', frameB: '#591c14', frameEdge: '#330d08', brass: '#f59e0b', deckA: '#faebd0', deckB: '#e6c896', dotBg: 'radial-gradient(circle at 32% 30%, #c95847, #752419 60%, #330d08 100%)' },
        { id: 'sonokeling', nameId: 'Sonokeling Tua', nameEn: 'Aged Rosewood', cost: 4, frameA: '#5c3b28', frameB: '#382114', frameEdge: '#1f1109', brass: '#fbbf24', deckA: '#f5e2bc', deckB: '#d6b47c', dotBg: 'radial-gradient(circle at 32% 30%, #8f6249, #4a2d1c 60%, #1f1109 100%)' },
        { id: 'bambu', nameId: 'Bambu Kuning', nameEn: 'Golden Bamboo', cost: 6, frameA: '#c4923e', frameB: '#8f631e', frameEdge: '#52360a', brass: '#fef08a', deckA: '#fcf3dc', deckB: '#ebd6a7', dotBg: 'radial-gradient(circle at 32% 30%, #f5cf78, #a87828 60%, #52360a 100%)' },
        { id: 'cendana', nameId: 'Cendana Emas', nameEn: 'Royal Sandalwood', cost: 8, frameA: '#9e622b', frameB: '#6b3e16', frameEdge: '#3b2008', brass: '#fde047', deckA: '#fff5de', deckB: '#edd29c', dotBg: 'radial-gradient(circle at 32% 30%, #facc15, #8f5622 58%, #3b2008 100%)' }
      ];

      const BB_DUCKS = [
        { id: 'kuning',     nameId: 'Bebek Kuning Klasik',  nameEn: 'Classic Yellow Duck', cost: 0, mid: '#fbcf2b', hi: '#fff6b8', dark: '#c98a06', beak: '#fb7a1e', beakDark: '#e8590c', band: null,      dotBg: 'radial-gradient(circle at 32% 30%, #fff6b8, #fbcf2b 58%, #c98a06 100%)' },
        { id: 'putih',      nameId: 'Bebek Putih Kampung',  nameEn: 'Village White Duck',  cost: 0, mid: '#f8fafc', hi: '#ffffff', dark: '#cbd5e1', beak: '#f97316', beakDark: '#c2410c', band: '#38bdf8', dotBg: 'radial-gradient(circle at 32% 30%, #ffffff, #e2e8f0 60%, #94a3b8 100%)' },
        { id: 'merahputih', nameId: 'Bebek 17-an',          nameEn: 'Merdeka Duck',        cost: 3, mid: '#ef4444', hi: '#fecaca', dark: '#991b1b', beak: '#facc15', beakDark: '#ca8a04', band: '#ffffff', dotBg: 'linear-gradient(135deg, #ef4444 50%, #ffffff 50%)' },
        { id: 'hijau',      nameId: 'Bebek Zamrud',         nameEn: 'Emerald Duck',        cost: 6, mid: '#10b981', hi: '#a7f3d0', dark: '#065f46', beak: '#fb923c', beakDark: '#c2410c', band: '#fde047', dotBg: 'radial-gradient(circle at 32% 30%, #a7f3d0, #10b981 58%, #065f46 100%)' },
        { id: 'ungu',       nameId: 'Bebek Ungu Sultan',    nameEn: 'Royal Violet Duck',   cost: 9, mid: '#8b5cf6', hi: '#ddd6fe', dark: '#4c1d95', beak: '#facc15', beakDark: '#b45309', band: '#f472b6', dotBg: 'radial-gradient(circle at 32% 30%, #ddd6fe, #8b5cf6 58%, #4c1d95 100%)' }
      ];
      window.BB_DUCKS = BB_DUCKS;

      const BX_STADIUMS = [
        { id: 'merah',  nameId: 'Arena Merah Klasik', nameEn: 'Classic Crimson Bowl', cost: 0, rimA: '#b57452', rimB: '#7e4830', rimC: '#4c2618', clamp: '#dc2626', lip: '#5a0f16', bowlA: '#d8545a', bowlB: '#b42b34', bowlC: '#811720', bowlD: '#4c0b12', rail: 'rgba(254, 202, 202, 0.28)', dotBg: 'radial-gradient(circle at 35% 35%, #d8545a, #811720 62%, #4c0b12 100%)' },
        { id: 'biru',   nameId: 'Arena Biru Kilat',   nameEn: 'Electric Blue Bowl',   cost: 0, rimA: '#94a3b8', rimB: '#475569', rimC: '#1e293b', clamp: '#38bdf8', lip: '#0c4a6e', bowlA: '#38bdf8', bowlB: '#0284c7', bowlC: '#0369a1', bowlD: '#082f49', rail: 'rgba(186, 230, 253, 0.34)', dotBg: 'radial-gradient(circle at 35% 35%, #38bdf8, #0369a1 62%, #082f49 100%)' },
        { id: 'emas',   nameId: 'Arena Emas Juara',   nameEn: 'Champion Gold Bowl',   cost: 3, rimA: '#f59e0b', rimB: '#b45309', rimC: '#78350f', clamp: '#fef08a', lip: '#713f12', bowlA: '#fde047', bowlB: '#eab308', bowlC: '#a16207', bowlD: '#422006', rail: 'rgba(254, 249, 195, 0.36)', dotBg: 'radial-gradient(circle at 35% 35%, #fde047, #a16207 62%, #422006 100%)' },
        { id: 'zamrud', nameId: 'Arena Zamrud',       nameEn: 'Emerald Arena Bowl',   cost: 6, rimA: '#a3a3a3', rimB: '#525252', rimC: '#262626', clamp: '#34d399', lip: '#064e3b', bowlA: '#34d399', bowlB: '#059669', bowlC: '#047857', bowlD: '#022c22', rail: 'rgba(167, 243, 208, 0.32)', dotBg: 'radial-gradient(circle at 35% 35%, #34d399, #047857 62%, #022c22 100%)' },
        { id: 'ungu',   nameId: 'Arena Kosmik Ungu',  nameEn: 'Cosmic Violet Bowl',   cost: 9, rimA: '#c4b5fd', rimB: '#6d28d9', rimC: '#3b0764', clamp: '#f472b6', lip: '#4c1d95', bowlA: '#c084fc', bowlB: '#9333ea', bowlC: '#6b21a8', bowlD: '#2e1065', rail: 'rgba(243, 232, 255, 0.34)', dotBg: 'radial-gradient(circle at 35% 35%, #c084fc, #6b21a8 62%, #2e1065 100%)' }
      ];
      window.BX_STADIUMS = BX_STADIUMS;

      const GC_STADIUMS = [
        { id: 'biru',   nameId: 'Stadion Biru Klasik',    nameEn: 'Classic Blue Stadium',     cost: 0, floorA: '#353a46', floorB: '#1e222b', line: '#38bdf8', fanA: 'rgba(29, 140, 248, 0.46)', chevron: '#fb923c', hazard: '#eab308', spinHi: '#38bdf8', spinMid: '#2563eb', spinDark: '#1e3a8a', spinBorder: '#e0f2fe', spinGlow: 'rgba(37, 99, 235, 0.54)', spinPulse: 'rgba(56, 189, 248, 0.46)', spinRing: '#38bdf8', dotBg: 'radial-gradient(circle at 35% 35%, #38bdf8, #1e3a8a 62%, #0f172a 100%)' },
        { id: 'merah',  nameId: 'Stadion Merah Turnamen', nameEn: 'Crimson Tournament Arena', cost: 0, floorA: '#3f272b', floorB: '#1f1215', line: '#fb7185', fanA: 'rgba(225, 29, 72, 0.45)',  chevron: '#fde047', hazard: '#f59e0b', spinHi: '#fb7185', spinMid: '#dc2626', spinDark: '#7f1d1d', spinBorder: '#ffe4e6', spinGlow: 'rgba(220, 38, 38, 0.54)', spinPulse: 'rgba(251, 113, 133, 0.46)', spinRing: '#fb7185', dotBg: 'radial-gradient(circle at 35% 35%, #fb7185, #991b1b 62%, #2a0a0e 100%)' },
        { id: 'emas',   nameId: 'Stadion Emas Juara',     nameEn: 'Champion Gold Arena',      cost: 3, floorA: '#423722', floorB: '#211a0e', line: '#fde047', fanA: 'rgba(234, 179, 8, 0.44)',   chevron: '#38bdf8', hazard: '#fde047', spinHi: '#fde047', spinMid: '#d97706', spinDark: '#78350f', spinBorder: '#fef9c3', spinGlow: 'rgba(217, 119, 6, 0.56)', spinPulse: 'rgba(250, 204, 21, 0.50)', spinRing: '#fde047', dotBg: 'radial-gradient(circle at 35% 35%, #fde047, #a16207 62%, #422006 100%)' },
        { id: 'zamrud', nameId: 'Stadion Cyber Hijau',    nameEn: 'Cyber Emerald Arena',      cost: 6, floorA: '#223b35', floorB: '#10201c', line: '#34d399', fanA: 'rgba(16, 185, 129, 0.44)',  chevron: '#facc15', hazard: '#10b981', spinHi: '#34d399', spinMid: '#059669', spinDark: '#064e3b', spinBorder: '#d1fae5', spinGlow: 'rgba(5, 150, 105, 0.54)', spinPulse: 'rgba(52, 211, 153, 0.46)', spinRing: '#34d399', dotBg: 'radial-gradient(circle at 35% 35%, #34d399, #047857 62%, #022c22 100%)' },
        { id: 'ungu',   nameId: 'Stadion Kosmik Ungu',    nameEn: 'Cosmic Violet Arena',      cost: 9, floorA: '#322645', floorB: '#181024', line: '#c084fc', fanA: 'rgba(147, 51, 234, 0.46)',  chevron: '#f472b6', hazard: '#a855f7', spinHi: '#c084fc', spinMid: '#7e22ce', spinDark: '#3b0764', spinBorder: '#f3e8ff', spinGlow: 'rgba(126, 34, 206, 0.56)', spinPulse: 'rgba(192, 132, 252, 0.48)', spinRing: '#c084fc', dotBg: 'radial-gradient(circle at 35% 35%, #c084fc, #6b21a8 62%, #2e1065 100%)' }
      ];
      window.GC_STADIUMS = GC_STADIUMS;

      const KR_ARENAS = [
        { id: 'kampung', nameId: 'Kampung 17-an', nameEn: '17th Aug Village', cost: 0, imgKey: 'KR_BG_KAMPUNG', dotBg: 'linear-gradient(180deg, #7ec0e6 0 48%, #89a857 48% 100%)' },
        { id: 'kuburan', nameId: 'Kuburan Malam', nameEn: 'Moonlit Graveyard', cost: 6, imgKey: 'KR_BG_KUBURAN', dotBg: 'radial-gradient(circle at 68% 28%, #fef08a 0%, #3b4c7a 36%, #141c33 100%)' }
      ];
      window.KR_ARENAS = KR_ARENAS;

      const GN_BG_CATALOG = {
        tanah:      { id: 'tanah',      nameId: 'Halaman Tanah Sore',  nameEn: 'Sunlit Dirt Yard',    cost: 0,  c1: '#c79c6d', c2: '#8f633b', acc: '#6b4726', dotBg: 'radial-gradient(circle at 32% 30%, #e0b889, #a6784b 60%, #5e3d1e 100%)' },
        paving:     { id: 'paving',     nameId: 'Gang Paving Blok',    nameEn: 'Alleyway Paving',     cost: 2,  c1: '#b8b2a8', c2: '#7a756d', acc: '#4d7c4f', dotBg: 'radial-gradient(circle at 32% 30%, #dcd7ce, #8c867c 60%, #4d4943 100%)' },
        lapangan:   { id: 'lapangan',   nameId: 'Lapangan Sekolah',    nameEn: 'Schoolyard Clay',     cost: 4, c1: '#c97c54', c2: '#8c4728', acc: '#f8fafc', dotBg: 'radial-gradient(circle at 32% 30%, #eba27c, #a85632 60%, #5e2a14 100%)' },
        tegel:      { id: 'tegel',      nameId: 'Teras Tegel Antik',   nameEn: 'Vintage Javanese Tile',cost: 7, c1: '#d9cbb3', c2: '#8a7a60', acc: '#2c6343', dotBg: 'radial-gradient(circle at 32% 30%, #f5ebd6, #8f7e63 60%, #2c6343 100%)' },
        tikar:      { id: 'tikar',      nameId: 'Tikar Pandan Anyam',  nameEn: 'Woven Pandan Mat',    cost: 0,  c1: '#c9a36b', c2: '#855d30', acc: '#5c3b18', dotBg: 'radial-gradient(circle at 32% 30%, #ebd09e, #a67c46 60%, #5c3b18 100%)' },
        posronda:   { id: 'posronda',   nameId: 'Meja Pos Ronda',      nameEn: 'Night Watch Table',   cost: 2,  c1: '#593620', c2: '#29160b', acc: '#f59e0b', dotBg: 'radial-gradient(circle at 32% 30%, #8f5b38, #472814 60%, #1c0e06 100%)' },
        joglo:      { id: 'joglo',      nameId: 'Teras Rumah Joglo',   nameEn: 'Joglo Wooden Porch',  cost: 4, c1: '#8c5832', c2: '#4d2c15', acc: '#eab308', dotBg: 'radial-gradient(circle at 32% 30%, #c48756, #6e4120 60%, #331b0b 100%)' },
        warkop:     { id: 'warkop',     nameId: 'Meja Warkop Kopi',    nameEn: 'Coffee Stall Table',  cost: 6, c1: '#6e492e', c2: '#362011', acc: '#d97706', dotBg: 'radial-gradient(circle at 32% 30%, #a67653, #54341d 60%, #241308 100%)' },
        keraton:    { id: 'keraton',    nameId: 'Pendopo Keraton',     nameEn: 'Royal Pavilion',      cost: 8, c1: '#3b5943', c2: '#1a2e20', acc: '#facc15', dotBg: 'radial-gradient(circle at 32% 30%, #638f6e, #284730 60%, #101f14 100%)' },
        arcade:       { id: 'arcade',       nameId: 'Arena Mal 90-an',      nameEn: '90s Mall Arcade',     cost: 0,  c1: '#16213e', c2: '#090d1a', acc: '#38bdf8', dotBg: 'radial-gradient(circle at 32% 30%, #38bdf8, #16213e 60%, #090d1a 100%)' },
        pasarmalam:   { id: 'pasarmalam',   nameId: 'Tenda Pasar Malam',    nameEn: 'Night Market Tent',   cost: 3,  c1: '#591c1c', c2: '#260b0b', acc: '#fbbf24', dotBg: 'radial-gradient(circle at 32% 30%, #f87171, #7f1d1d 60%, #260b0b 100%)' },
        warnet:       { id: 'warnet',       nameId: 'Warnet & Dingdong',    nameEn: 'Retro Game Corner',   cost: 6,  c1: '#1e293b', c2: '#0f172a', acc: '#22c55e', dotBg: 'radial-gradient(circle at 32% 30%, #4ade80, #1e293b 60%, #0f172a 100%)' },
        festival17an: { id: 'festival17an', nameId: 'Festival Lomba 17-an', nameEn: '17th Aug Festival',   cost: 0,  c1: '#f4e6c8', c2: '#d9b98c', acc: '#dc2626', dotBg: 'linear-gradient(180deg, #dc2626 0 48%, #ffffff 48% 100%)' },
        gorkampung:   { id: 'gorkampung',   nameId: 'GOR Balai Desa',       nameEn: 'Village Sports Hall', cost: 2,  c1: '#c89b66', c2: '#8a5a2b', acc: '#2563eb', dotBg: 'radial-gradient(circle at 32% 30%, #e6bc8a, #9e6b38 60%, #5c3918 100%)' }
      };
      const GN_YARD_GAMES  = new Set(['kelereng', 'gasing']);
      const GN_TABLE_GAMES = new Set(['congklak', 'karambol', 'catur', 'domino', 'remi', 'billiard', 'ulartangga', 'sos', 'tutup']);
      const GN_HALL_GAMES  = new Set(['hockey']);

      function gnGetBgOptionsForGame(gameId) {
        if (GN_YARD_GAMES.has(gameId)) {
          return ['tanah', 'paving', 'lapangan', 'tegel'].map(id => GN_BG_CATALOG[id]);
        }
        if (GN_TABLE_GAMES.has(gameId)) {
          return ['tikar', 'posronda', 'joglo', 'warkop', 'keraton'].map(id => GN_BG_CATALOG[id]);
        }
        if (GN_HALL_GAMES.has(gameId)) {
          return ['arcade', 'pasarmalam', 'warnet', 'joglo'].map(id => GN_BG_CATALOG[id]);
        }
        return [];
      }

      function gnGetActiveBgId(gameId) {
        const opts = gnGetBgOptionsForGame(gameId);
        const cur = settings[`bg_${gameId}`];
        if (cur && opts.some(o => o.id === cur)) return cur;
        if (opts.length > 0 && opts[0] && opts[0].id) return opts[0].id;
        return (gameId === 'layangan' || gameId === 'karung') ? 'tanah' : 'arcade';
      }

      function gnDrawIndonesianBg(c, w, h, bgId, t = 0) {
        if (window.GN_NB) {
          const nbMap = {
            tikar: 'cg_bg', tanah: 'klr_bg', lapangan: 'klr_bg', paving: 'bx_bg',
            posronda: 'tt_bg', warung: 'tt_bg', joglo: 'tbl_felt', karpet: 'tbl_felt',
            tegel: 'tbl_felt', pasarmalam: 'gl_bg', arcade: 'tbl_felt', pantai: 'air_bg',
            warnet: 'bx_bg', sekolah: 'sos_bg'
          };
          const nbKey = nbMap[bgId];
          if (nbKey) {
            if (window.GN_NB.drawCover(c, nbKey, w, h, 1)) return;
            // v209: While the WebP background is still decoding, show a clean solid base tone instead of flashing the old procedural background
            c.fillStyle = '#2b1e14';
            c.fillRect(0, 0, w, h);
            return;
          }
        }
        c.save();
        if (bgId === 'paving') {
          c.fillStyle = '#9e988e';
          c.fillRect(0, 0, w, h);
          const bw = 42, bh = 24;
          for (let row = 0; row * bh < h + bh; row++) {
            const offX = (row % 2) * (bw * 0.5);
            for (let col = -1; col * bw < w + bw; col++) {
              const x = col * bw + offX;
              const y = row * bh;
              const shade = ((row * 7 + col * 13) & 3) * 5;
              c.fillStyle = `rgb(${168 - shade}, ${162 - shade}, ${152 - shade})`;
              c.beginPath(); c.roundRect(x + 1.5, y + 1.5, bw - 3, bh - 3, 4); c.fill();
              c.strokeStyle = 'rgba(72, 92, 62, 0.24)';
              c.lineWidth = 1.2;
              c.stroke();
            }
          }
        } else if (bgId === 'lapangan') {
          const g = c.createRadialGradient(w * 0.5, h * 0.45, 20, w * 0.5, h * 0.5, Math.max(w, h) * 0.8);
          g.addColorStop(0, '#c97b53'); g.addColorStop(0.65, '#a85a34'); g.addColorStop(1, '#783b1e');
          c.fillStyle = g; c.fillRect(0, 0, w, h);
          c.strokeStyle = 'rgba(255, 250, 240, 0.22)';
          c.lineWidth = 3;
          c.strokeRect(18, 22, w - 36, h - 44);
          c.beginPath(); c.moveTo(18, h * 0.5); c.lineTo(w - 18, h * 0.5); c.stroke();
        } else if (bgId === 'pantai') {
          const g = c.createLinearGradient(0, 0, 0, h);
          g.addColorStop(0, '#38bdf8');
          g.addColorStop(0.14, '#bae6fd');
          g.addColorStop(0.20, '#f3dfa8');
          g.addColorStop(1, '#cfa763');
          c.fillStyle = g; c.fillRect(0, 0, w, h);
          // Gentle shoreline foam wave at top
          c.strokeStyle = 'rgba(255, 255, 255, 0.65)';
          c.lineWidth = 3;
          c.beginPath();
          for (let x = 0; x <= w; x += 24) {
            const wy = h * 0.19 + Math.sin(x * 0.03 + t * 1.8) * 4;
            if (x === 0) c.moveTo(x, wy); else c.lineTo(x, wy);
          }
          c.stroke();
        } else if (bgId === 'tegel') {
          c.fillStyle = '#cfc1a5';
          c.fillRect(0, 0, w, h);
          const ts = 48;
          for (let r = 0; r * ts < h + ts; r++) {
            for (let col = 0; col * ts < w + ts; col++) {
              const x = col * ts, y = r * ts;
              c.fillStyle = (r + col) % 2 === 0 ? '#e8dcc4' : '#d6c6a7';
              c.fillRect(x, y, ts, ts);
              c.strokeStyle = 'rgba(92, 74, 52, 0.22)';
              c.lineWidth = 1;
              c.strokeRect(x + 0.5, y + 0.5, ts - 1, ts - 1);
              // Classic Javanese tegel kunci diamond motif
              c.fillStyle = (r + col) % 2 === 0 ? 'rgba(44, 99, 67, 0.22)' : 'rgba(180, 72, 42, 0.20)';
              c.beginPath();
              c.moveTo(x + ts * 0.5, y + 6);
              c.lineTo(x + ts - 6, y + ts * 0.5);
              c.lineTo(x + ts * 0.5, y + ts - 6);
              c.lineTo(x + 6, y + ts * 0.5);
              c.closePath();
              c.fill();
            }
          }
        } else if (bgId === 'posronda' || bgId === 'joglo' || bgId === 'warkop') {
          const pal = bgId === 'joglo'
            ? ['#8c5832', '#61391c', '#3b200e']
            : (bgId === 'warkop' ? ['#6e492e', '#472c18', '#29170b'] : ['#54331e', '#382011', '#1f1007']);
          const g = c.createRadialGradient(w * 0.5, h * 0.42, 24, w * 0.5, h * 0.5, Math.max(w, h) * 0.85);
          g.addColorStop(0, pal[0]); g.addColorStop(0.55, pal[1]); g.addColorStop(1, pal[2]);
          c.fillStyle = g; c.fillRect(0, 0, w, h);
          // Wood plank seams & grain
          c.strokeStyle = 'rgba(18, 8, 2, 0.34)';
          c.lineWidth = 2;
          for (let y = 36; y < h; y += 54) {
            c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke();
          }
          c.strokeStyle = 'rgba(255, 218, 168, 0.06)';
          c.lineWidth = 1.2;
          for (let y = 14; y < h; y += 18) {
            c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke();
          }
        } else if (bgId === 'keraton') {
          const g = c.createRadialGradient(w * 0.5, h * 0.45, 24, w * 0.5, h * 0.5, Math.max(w, h) * 0.85);
          g.addColorStop(0, '#36543e'); g.addColorStop(0.6, '#1f3626'); g.addColorStop(1, '#101f15');
          c.fillStyle = g; c.fillRect(0, 0, w, h);
          c.strokeStyle = 'rgba(250, 204, 21, 0.24)';
          c.lineWidth = 2.5;
          c.strokeRect(14, 14, w - 28, h - 28);
          c.strokeRect(20, 20, w - 40, h - 40);
        } else if (bgId === 'pasarmalam') {
          const g = c.createRadialGradient(w * 0.5, h * 0.35, 20, w * 0.5, h * 0.5, Math.max(w, h) * 0.85);
          g.addColorStop(0, '#591c1c'); g.addColorStop(0.6, '#2e0d0d'); g.addColorStop(1, '#170505');
          c.fillStyle = g; c.fillRect(0, 0, w, h);
          const sw = Math.max(32, w / 9);
          for (let x = 0, i = 0; x < w; x += sw, i++) {
            c.fillStyle = i % 2 === 0 ? 'rgba(254, 243, 199, 0.06)' : 'rgba(220, 38, 38, 0.08)';
            c.fillRect(x, 0, sw, h);
          }
        } else if (bgId === 'warnet') {
          const g = c.createRadialGradient(w * 0.5, h * 0.45, 20, w * 0.5, h * 0.5, Math.max(w, h) * 0.85);
          g.addColorStop(0, '#1e293b'); g.addColorStop(0.65, '#0f172a'); g.addColorStop(1, '#060a14');
          c.fillStyle = g; c.fillRect(0, 0, w, h);
          c.strokeStyle = 'rgba(56, 189, 248, 0.08)';
          c.lineWidth = 1;
          for (let x = 0; x < w; x += 28) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
          for (let y = 0; y < h; y += 28) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
        } else if (bgId === 'arcade') {
          c.fillStyle = '#090d1a';
          c.fillRect(0, 0, w, h);
        } else if (bgId === 'festival17an') {
          // Indonesian Independence Day (17 Agustus) village festival courtyard
          const g = c.createLinearGradient(0, 0, 0, h);
          g.addColorStop(0, '#f6e7c8');
          g.addColorStop(0.36, '#ead2a6');
          g.addColorStop(1, '#cca976');
          c.fillStyle = g; c.fillRect(0, 0, w, h);

          // Courtyard ground tiles & festive red-white arena perimeter barrier
          c.strokeStyle = 'rgba(110, 74, 38, 0.12)';
          c.lineWidth = 1.2;
          for (let y = h * 0.28; y < h; y += 32) {
            c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke();
          }

          // Festive red-white cloth barrier along the back arena wall
          const wallY = Math.max(132, h * 0.23);
          c.fillStyle = 'rgba(120, 72, 32, 0.14)';
          c.fillRect(14, wallY, w - 28, 22);
          const segW = (w - 28) / 12;
          for (let i = 0; i < 12; i++) {
            c.fillStyle = i % 2 === 0 ? 'rgba(220, 38, 38, 0.78)' : 'rgba(255, 255, 255, 0.88)';
            c.fillRect(14 + i * segW, wallY + 4, segW, 8);
            c.fillStyle = i % 2 === 0 ? 'rgba(255, 255, 255, 0.88)' : 'rgba(220, 38, 38, 0.78)';
            c.fillRect(14 + i * segW, wallY + 12, segW, 8);
          }
          c.strokeStyle = '#5c3818';
          c.lineWidth = 1.6;
          c.strokeRect(14, wallY + 4, w - 28, 16);

          // Tall bamboo Gapura poles wrapped in red-white spiral stripes
          const topY = Math.min(104, h * 0.14);
          const poleX1 = 16, poleX2 = w - 16;
          [poleX1, poleX2].forEach((px, pIdx) => {
            c.strokeStyle = '#6b4218';
            c.lineWidth = 7;
            c.beginPath(); c.moveTo(px, topY - 14); c.lineTo(px, wallY + 24); c.stroke();
            // Red-white spiral wrap bands
            for (let sy = topY; sy < wallY + 16; sy += 16) {
              c.fillStyle = ((Math.floor(sy / 16) + pIdx) % 2 === 0) ? '#dc2626' : '#ffffff';
              c.fillRect(px - 3.5, sy, 7, 8);
            }
            // Fluttering vertical Indonesian Umbul-Umbul pennant banner
            const dir = pIdx === 0 ? 1 : -1;
            const wave = Math.sin(t * 2.6 + pIdx) * 3.5;
            c.fillStyle = '#dc2626';
            c.beginPath();
            c.moveTo(px + dir * 4, topY + 18);
            c.quadraticCurveTo(px + dir * (22 + wave), topY + 55, px + dir * 6, topY + 108);
            c.lineTo(px + dir * 4, topY + 108);
            c.closePath();
            c.fill();
            c.fillStyle = '#ffffff';
            c.beginPath();
            c.moveTo(px + dir * 4, topY + 58);
            c.quadraticCurveTo(px + dir * (18 + wave), topY + 82, px + dir * 5, topY + 108);
            c.lineTo(px + dir * 4, topY + 108);
            c.closePath();
            c.fill();
          });

          // Helper to draw a curved rope + triangular flags sewn DIRECTLY onto the rope!
          const drawBuntingRow = (y0, sagCtrl, nFlags, flagH) => {
            const ropeYAt = (u) => y0 + 2 * u * (1 - u) * sagCtrl;
            const ropeXAt = (u) => poleX1 + (poleX2 - poleX1) * u;
            const du = 0.44 / nFlags;
            for (let i = 0; i < nFlags; i++) {
              const uMid = (i + 0.5) / nFlags;
              const uL = Math.max(0, uMid - du);
              const uR = Math.min(1, uMid + du);
              const xL = ropeXAt(uL), yL = ropeYAt(uL);
              const xR = ropeXAt(uR), yR = ropeYAt(uR);
              const xM = ropeXAt(uMid), yM = ropeYAt(uMid);
              const sway = Math.sin(t * 2.4 + i * 0.65) * 2.0;
              c.fillStyle = i % 2 === 0 ? '#dc2626' : '#ffffff';
              c.strokeStyle = 'rgba(42, 26, 12, 0.32)';
              c.lineWidth = 0.9;
              c.beginPath();
              c.moveTo(xL, yL);
              c.lineTo(xR, yR);
              c.lineTo(xM + sway, yM + flagH);
              c.closePath();
              c.fill();
              c.stroke();
            }
            // Draw the taut rope OVER the top hem of the flags so they are 100% attached
            c.strokeStyle = '#334155';
            c.lineWidth = 2.0;
            c.beginPath();
            c.moveTo(poleX1, y0);
            c.quadraticCurveTo(w * 0.5, y0 + sagCtrl, poleX2, y0);
            c.stroke();
          };

          drawBuntingRow(topY, 26, 15, 16);
          drawBuntingRow(topY + 26, 20, 17, 13);

          // Glowing warm festival paper lanterns (Lampion Merah-Putih) hanging under the arch
          [0.14, 0.86].forEach((uLan, idx) => {
            const lx = poleX1 + (poleX2 - poleX1) * uLan;
            const ly = topY + 2 * uLan * (1 - uLan) * 26 + 22;
            const swing = Math.sin(t * 1.9 + idx * 2) * 2;
            c.strokeStyle = '#78350f';
            c.lineWidth = 1.2;
            c.beginPath(); c.moveTo(lx, ly - 16); c.lineTo(lx + swing, ly - 6); c.stroke();
            c.fillStyle = idx === 0 ? '#ef4444' : '#fef3c7';
            c.strokeStyle = '#7c2d12';
            c.lineWidth = 1.3;
            c.beginPath(); c.ellipse(lx + swing, ly + 4, 8, 10, 0, 0, Math.PI * 2); c.fill(); c.stroke();
            c.fillStyle = '#fbbf24';
            c.fillRect(lx + swing - 4, ly - 6, 8, 2.5);
            c.fillRect(lx + swing - 4, ly + 13, 8, 2.5);
          });
        } else if (bgId === 'gorkampung') {
          // Indonesian Village Sports Hall (GOR Balai Desa) wooden parquet floor
          const g = c.createLinearGradient(0, 0, 0, h);
          g.addColorStop(0, '#d6ad78');
          g.addColorStop(0.45, '#be8d54');
          g.addColorStop(1, '#966532');
          c.fillStyle = g; c.fillRect(0, 0, w, h);
          c.strokeStyle = 'rgba(72, 38, 12, 0.16)';
          c.lineWidth = 1.2;
          for (let x = 0; x < w; x += 26) {
            c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke();
          }
          for (let y = 0; y < h; y += 52) {
            c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke();
          }
        } else {
          // 'tikar' or 'tanah' warm woven pandan mat default
          const bgGrad = c.createRadialGradient(w * 0.46, h * 0.38, 30, w * 0.5, h * 0.5, Math.max(w, h) * 0.85);
          bgGrad.addColorStop(0, '#c29969');
          bgGrad.addColorStop(0.55, '#9d7448');
          bgGrad.addColorStop(1, '#6f4d2c');
          c.fillStyle = bgGrad;
          c.fillRect(0, 0, w, h);
          c.strokeStyle = 'rgba(60, 36, 16, 0.08)';
          c.lineWidth = 1;
          for (let y = 0; y < h; y += 16) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
          for (let x = 0; x < w; x += 28) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
        }
        c.restore();
      }
      window.gnGetBgOptionsForGame = gnGetBgOptionsForGame;
      window.gnGetActiveBgId = gnGetActiveBgId;
      window.gnDrawIndonesianBg = gnDrawIndonesianBg;
      const KN_BALLS = [
        { id: 'perca', nameId: 'Bola Kain Perca', nameEn: 'Rag Cloth Ball', cost: 0, power: 1.0, blastR: 1.0, col: '#d9483b', stripe: '#ffe066', dark: '#6b1812', dotBg: 'radial-gradient(circle at 32% 30%, #ffe699, #d9483b 58%, #5c120d 100%)' },
        { id: 'kasti', nameId: 'Bola Kasti Hijau', nameEn: 'Green Kasti Ball', cost: 0, power: 1.04, blastR: 1.0, col: '#58c947', stripe: '#ffffff', dark: '#1e6318', dotBg: 'radial-gradient(circle at 32% 30%, #d9ffc7, #58c947 56%, #1b5916 100%)' },
        { id: 'tenis', nameId: 'Bola Tenis', nameEn: 'Tennis Ball', cost: 2, power: 1.08, blastR: 1.04, col: '#d9f235', stripe: '#ffffff', dark: '#6a7a0e', dotBg: 'radial-gradient(circle at 32% 30%, #faffb8, #d9f235 55%, #5e6e0a 100%)' },
        { id: 'karet', nameId: 'Bola Karet Super', nameEn: 'Super Rubber', cost: 4, power: 1.14, blastR: 1.08, col: '#2563eb', stripe: '#7cf7ff', dark: '#1e1b4b', dotBg: 'radial-gradient(circle at 32% 30%, #bae6fd, #2563eb 55%, #172554 100%)' },
        { id: 'besi', nameId: 'Bola Besi (Berat)', nameEn: 'Heavy Iron Ball', cost: 7, power: 1.24, blastR: 1.12, col: '#64748b', stripe: '#f8fafc', dark: '#1e293b', dotBg: 'radial-gradient(circle at 30% 26%, #ffffff, #94a3b8 42%, #334155 78%, #0f172a 100%)' },
        { id: 'petasan', nameId: 'Bola Petasan', nameEn: 'Firecracker Ball', cost: 9, power: 1.28, blastR: 1.25, col: '#f97316', stripe: '#fef08a', dark: '#7c2d12', dotBg: 'radial-gradient(circle at 32% 30%, #fef08a, #f97316 50%, #7c2d12 100%)' }
      ];
      const GL_RINGS = [
        { id: 'rotan', nameId: 'Gelang Rotan Asli', nameEn: 'Classic Rattan', cost: 0, gripBonus: 1.0, col: '#d49a52', hi: '#ffe5b8', dark: '#754815', dotBg: 'radial-gradient(circle, transparent 42%, #d49a52 46%, #754815 74%)' },
        { id: 'merah', nameId: 'Gelang Plastik Merah', nameEn: 'Red Plastic', cost: 0, gripBonus: 1.02, col: '#ef4444', hi: '#fca5a5', dark: '#7f1d1d', dotBg: 'radial-gradient(circle, transparent 42%, #ef4444 46%, #7f1d1d 74%)' },
        { id: 'biru', nameId: 'Gelang Biru Neon', nameEn: 'Neon Blue', cost: 2, gripBonus: 1.07, col: '#38bdf8', hi: '#e0f2fe', dark: '#0369a1', dotBg: 'radial-gradient(circle, transparent 42%, #38bdf8 46%, #0369a1 74%)' },
        { id: 'pelangi', nameId: 'Gelang Pelangi', nameEn: 'Rainbow Ring', cost: 4, gripBonus: 1.12, col: '#f472b6', hi: '#fde047', dark: '#7e22ce', dotBg: 'conic-gradient(#ff595e, #ffca3a, #8ac926, #1982c4, #6a4c93, #ff595e)' },
        { id: 'emas', nameId: 'Gelang Emas (Lebar)', nameEn: 'Wide Gold Ring', cost: 7, gripBonus: 1.18, col: '#f5b822', hi: '#fef9c3', dark: '#854d0e', dotBg: 'radial-gradient(circle, transparent 42%, #f5b822 46%, #854d0e 74%)' },
        { id: 'bambu', nameId: 'Gelang Bambu Pro', nameEn: 'Pro Bamboo Ring', cost: 9, gripBonus: 1.24, col: '#4ade80', hi: '#dcfce7', dark: '#14532d', dotBg: 'radial-gradient(circle, transparent 42%, #4ade80 46%, #14532d 74%)' }
      ];
      const BT_RODS = [
        { id: 'kuning', nameId: 'Bambu Kuning', nameEn: 'Yellow Bamboo', cost: 0, gripBonus: 1.0, stability: 1.0, rodCol: '#d9a441', ringCol: '#ffe066', dotBg: 'radial-gradient(circle at 32% 30%, #fef08a, #d9a441 58%, #784c0c 100%)' },
        { id: 'wulung', nameId: 'Bambu Wulung', nameEn: 'Dark Bamboo', cost: 0, gripBonus: 1.04, stability: 1.04, rodCol: '#6b4226', ringCol: '#f5cfa0', dotBg: 'radial-gradient(circle at 32% 30%, #d4a373, #6b4226 58%, #2e180a 100%)' },
        { id: 'rotan', nameId: 'Joran Rotan', nameEn: 'Rattan Rod', cost: 2, gripBonus: 1.10, stability: 1.08, rodCol: '#c98e52', ringCol: '#ef4444', dotBg: 'radial-gradient(circle at 32% 30%, #fde68a, #c98e52 58%, #6b3e14 100%)' },
        { id: 'neon', nameId: 'Pancing Neon', nameEn: 'Neon Rod', cost: 4, gripBonus: 1.15, stability: 1.14, rodCol: '#38bdf8', ringCol: '#f472b6', dotBg: 'radial-gradient(circle at 32% 30%, #e0f2fe, #0ea5e9 55%, #1e1b4b 100%)' },
        { id: 'emas', nameId: 'Joran Emas', nameEn: 'Golden Rod', cost: 7, gripBonus: 1.22, stability: 1.20, rodCol: '#f5b822', ringCol: '#ffffff', dotBg: 'radial-gradient(circle at 32% 30%, #fef9c3, #eab308 55%, #713f12 100%)' },
        { id: 'karbon', nameId: 'Master Karbon', nameEn: 'Pro Carbon', cost: 9, gripBonus: 1.28, stability: 1.28, rodCol: '#475569', ringCol: '#4ade80', dotBg: 'radial-gradient(circle at 30% 26%, #e2e8f0, #475569 52%, #0f172a 100%)' }
      ];
      const WD_COINS = [
        { id: 'kuningan', nameId: 'Ping Pong Putih', nameEn: 'Classic White', cost: 0, bounce: 0.72, col: '#f8fafc', rim: '#cbd5e1', hi: '#ffffff', mark: '★★★', markCol: '#dc2626', dotBg: 'radial-gradient(circle at 32% 30%, #ffffff, #f1f5f9 62%, #94a3b8 100%)' },
        { id: 'pingpong', nameId: 'Ping Pong Oranye', nameEn: 'Tournament Orange', cost: 0, bounce: 0.75, col: '#fb923c', rim: '#c2410c', hi: '#ffedd5', mark: '★★★', markCol: '#ffffff', dotBg: 'radial-gradient(circle at 32% 30%, #ffedd5, #fb923c 58%, #9a3412 100%)' },
        { id: 'oranye', nameId: 'Ping Pong Kuning Neon', nameEn: 'Neon Yellow', cost: 2, bounce: 0.78, col: '#fde047', rim: '#ca8a04', hi: '#fef9c3', mark: '★', markCol: '#854d0e', dotBg: 'radial-gradient(circle at 32% 30%, #fefce8, #fde047 58%, #a16207 100%)' },
        { id: 'perak', nameId: 'Ping Pong Belang', nameEn: 'Carnival Stripe', cost: 4, bounce: 0.74, col: '#f8fafc', rim: '#94a3b8', hi: '#ffffff', stripe: '#ef4444', mark: '', dotBg: 'linear-gradient(135deg, #ffffff 35%, #ef4444 35%, #ef4444 65%, #ffffff 65%)' },
        { id: 'neon', nameId: 'Ping Pong Biru Es', nameEn: 'Cyber Aqua', cost: 7, bounce: 0.80, col: '#38bdf8', rim: '#0369a1', hi: '#e0f2fe', mark: '✦', markCol: '#e0f2fe', dotBg: 'radial-gradient(circle at 32% 30%, #e0f2fe, #38bdf8 55%, #082f49 100%)' },
        { id: 'sultan', nameId: 'Ping Pong Emas Pro', nameEn: 'Golden Pro Ball', cost: 9, bounce: 0.70, col: '#facc15', rim: '#854d0e', hi: '#fef9c3', mark: '★', markCol: '#713f12', dotBg: 'radial-gradient(circle at 32% 30%, #ffffff, #facc15 52%, #854d0e 100%)' }
      ];
      const TT_DISCS = [
        { id: 'seng', nameId: 'Seng Klasik', nameEn: 'Classic Tin Disc', cost: 0, grip: 1.0, col: '#cbd5e1', hi: '#ffffff', rim: '#475569', dotBg: 'radial-gradient(circle at 32% 30%, #ffffff, #cbd5e1 58%, #475569 100%)' },
        { id: 'merahputih', nameId: 'Tutup Merah-Putih', nameEn: 'Red & White', cost: 0, grip: 1.04, col: '#f8fafc', hi: '#ffffff', rim: '#dc2626', dotBg: 'radial-gradient(circle at 32% 30%, #ffffff, #fecaca 55%, #dc2626 100%)' },
        { id: 'batik', nameId: 'Kayu Batik', nameEn: 'Batik Wood', cost: 2, grip: 1.08, col: '#b8763e', hi: '#f5cfa0', rim: '#5c3112', dotBg: 'radial-gradient(circle at 32% 30%, #f5cfa0, #b8763e 58%, #5c3112 100%)' },
        { id: 'neon', nameId: 'Cakram Neon', nameEn: 'Neon Disc', cost: 4, grip: 1.14, col: '#0ea5e9', hi: '#bae6fd', rim: '#f472b6', dotBg: 'radial-gradient(circle at 32% 30%, #bae6fd, #0ea5e9 56%, #1e1b4b 100%)' },
        { id: 'emas', nameId: 'Keping Emas', nameEn: 'Golden Disc', cost: 7, grip: 1.20, col: '#f5b822', hi: '#fef9c3', rim: '#854d0e', dotBg: 'radial-gradient(circle at 32% 30%, #fef9c3, #f5b822 54%, #713f12 100%)' },
        { id: 'sultan', nameId: 'Keping Sultan', nameEn: 'Sultan Ceramic', cost: 9, grip: 1.28, col: '#22c55e', hi: '#dcfce7', rim: '#facc15', dotBg: 'radial-gradient(circle at 32% 30%, #dcfce7, #22c55e 54%, #14532d 100%)' }
      ];
      const AR_CASES = [
        { id: 'koral', nameId: 'Koral Klasik 90-an', nameEn: '90s Coral Classic', cost: 0, jetPow: 1.0, body: '#d9543c', dark: '#8c2818', waterTop: '#32b6d4', waterBot: '#166b85', dotBg: 'radial-gradient(circle at 32% 30%, #ff9982, #d9543c 56%, #7d1f10 100%)' },
        { id: 'biru', nameId: 'Biru Laut', nameEn: 'Ocean Blue', cost: 0, jetPow: 1.03, body: '#2c78b8', dark: '#133e66', waterTop: '#4ed1e8', waterBot: '#1a7a99', dotBg: 'radial-gradient(circle at 32% 30%, #99dcff, #2c78b8 56%, #103254 100%)' },
        { id: 'kuning', nameId: 'Kuning Lemon', nameEn: 'Lemon Retro', cost: 2, jetPow: 1.08, body: '#e6b422', dark: '#8c620a', waterTop: '#3ec7b8', waterBot: '#197870', dotBg: 'radial-gradient(circle at 32% 30%, #fff299, #e6b422 56%, #7a5206 100%)' },
        { id: 'hijau', nameId: 'Hijau Mint', nameEn: 'Mint Arcade', cost: 4, jetPow: 1.12, body: '#2e9e64', dark: '#135432', waterTop: '#56d6e6', waterBot: '#1c7c91', dotBg: 'radial-gradient(circle at 32% 30%, #a6f7cb, #2e9e64 56%, #0f4226 100%)' },
        { id: 'transparan', nameId: 'Kristal Bening', nameEn: 'Clear Crystal', cost: 7, jetPow: 1.16, body: '#7c8ea6', dark: '#364152', waterTop: '#66d9ff', waterBot: '#1e6e9e', dotBg: 'radial-gradient(circle at 32% 30%, #ffffff, #cbd5e1 55%, #475569 100%)' },
        { id: 'emas', nameId: 'Edisi Emas', nameEn: 'Golden Collector', cost: 9, jetPow: 1.22, body: '#d99a1e', dark: '#6e4706', waterTop: '#48c6e0', waterBot: '#195f7a', dotBg: 'radial-gradient(circle at 32% 30%, #fff9c4, #f5b822 54%, #6e4504 100%)' }
      ];
      const LY_KITES = [
        { id: 'merahputih', nameId: 'Merah Putih', nameEn: 'Red & White', cost: 0, sharp: 1.0, agil: 1.0, top: '#dc2626', bot: '#faf6ee', acc: '#f5b822', dotBg: 'linear-gradient(135deg, #dc2626 50%, #faf6ee 50%)' },
        { id: 'pelangi', nameId: 'Wajik Pelangi', nameEn: 'Rainbow Kite', cost: 0, sharp: 1.04, agil: 1.04, top: '#f97316', bot: '#38bdf8', acc: '#facc15', dotBg: 'conic-gradient(#ef4444, #facc15, #22c55e, #38bdf8, #ef4444)' },
        { id: 'batik', nameId: 'Batik Parang', nameEn: 'Batik Gold', cost: 2, sharp: 1.09, agil: 1.06, top: '#7c441e', bot: '#f2d399', acc: '#d97706', dotBg: 'radial-gradient(circle at 32% 30%, #f2d399, #8c4d1e 58%, #3d1d08 100%)' },
        { id: 'elang', nameId: 'Elang Malam', nameEn: 'Night Hawk', cost: 4, sharp: 1.14, agil: 1.12, top: '#1e293b', bot: '#0ea5e9', acc: '#f43f5e', dotBg: 'radial-gradient(circle at 32% 30%, #38bdf8, #1e293b 58%, #020617 100%)' },
        { id: 'naga', nameId: 'Naga Zamrud', nameEn: 'Jade Dragon', cost: 7, sharp: 1.20, agil: 1.16, top: '#15803d', bot: '#facc15', acc: '#ef4444', dotBg: 'radial-gradient(circle at 32% 30%, #86efac, #15803d 56%, #052e16 100%)' },
        { id: 'sultan', nameId: 'Gelasan Sultan', nameEn: 'Golden Master', cost: 9, sharp: 1.26, agil: 1.22, top: '#eab308', bot: '#fffbeb', acc: '#dc2626', dotBg: 'radial-gradient(circle at 32% 30%, #ffffff, #facc15 50%, #713f12 100%)' }
      ];
      // Preloaded Nano Banana 4-state expression sprites for Balap Karung & Pukul Binatang!
      function _gnLoadSpriteSet(baseDir, ids, states) {
        const out = {};
        ids.forEach(id => {
          out[id] = {};
          states.forEach(st => {
            try {
              const im = new Image();
              im.decoding = 'async';
              im.src = `./assets/${baseDir}/${id}/${st}.webp`;
              out[id][st] = im;
            } catch (_) {}
          });
        });
        return out;
      }
      function _gnLoadImg(src) {
        try {
          const im = new Image();
          im.decoding = 'async';
          im.src = src;
          return im;
        } catch (_) { return null; }
      }
      const KR_CHAR_SPRITES = _gnLoadSpriteSet('kr_chars', ['merah', 'biru', 'hijau', 'kuning', 'ungu', 'oranye', 'tosca', 'putih', 'pink', 'hitam', 'pocong', 'tuyul', 'kuntilanak', 'genderuwo', 'susterngesot'], ['jump', 'fall']);

      window.GN_NB = (function() {
        const MAP = {
          by_bg: 'assets/by_critters/bg.webp',
          by_props: 'assets/by_critters/props.webp',
          klr_bg: 'assets/klr/bg.webp',
          cg_bg: 'assets/cg/bg.webp',
          ly_bg: 'assets/ly/bg.webp',
          ly_kites: 'assets/ly/kites.webp',
          bb_bg: 'assets/bb/bg.webp',
          gl_bg: 'assets/gl/bg.webp',
          tt_bg: 'assets/tt/bg.webp',
          tbl_felt: 'assets/tbl/felt_bg.webp',
          tbl_pieces: 'assets/tbl/pieces.webp',
          tbl_props2: 'assets/tbl/props2.webp',
          sos_bg: 'assets/sos/bg.webp',
          air_bg: 'assets/air/bg.webp',
          bx_bg: 'assets/bx/arena_bg.webp',
          hk_bg: 'assets/hk/bg.webp',
          bp_bg: 'assets/bp/bg.webp',
          wd_bg: 'assets/wd/bg.webp',
          wd_cups: 'assets/wd/cups.webp',
          by_board: 'assets/by_critters/board.webp',
          klr_stones: 'assets/klr/stones_marbles.webp',
          gs_cycle16: 'assets/gs/cycle16.webp',
          gs_cycle_biru: 'assets/gs/cycle21_biru.webp',
          gs_cycle_kuning: 'assets/gs/cycle21_kuning.webp',
          gs_cycle_merah: 'assets/gs/cycle21_merah.webp',
          gs_cycle_bambu: 'assets/gs/cycle21_bambu.webp',
          gs_cycle_besi: 'assets/gs/cycle21_besi.webp',
          gl_stand: 'assets/gl/stand_bg.webp',
          gl_prizes: 'assets/gl/prizes.webp',
          air_cases: 'assets/air/cases.webp',
          air_buttons_pegs: 'assets/air/buttons_pegs.webp',
          gm_shells: 'assets/gimbot/shells.webp',
          km_boards: 'assets/km/boards.webp',
          km_pieces_cycle: 'assets/km/pieces_cycle.webp',
          cg_boards: 'assets/cg/boards.webp',
          cg_seeds_cycle: 'assets/cg/seeds_cycle.webp'
        };
        const cache = {};
        function img(key) {
          if (!MAP[key]) return null;
          if (!cache[key]) {
            const im = new Image();
            im.decoding = 'async';
            im.src = MAP[key] + '?v=242';
            cache[key] = im;
          }
          const im = cache[key];
          return (im && im.complete && im.naturalWidth > 0) ? im : null;
        }
        function drawCover(c, key, w, h, alpha) {
          const im = img(key);
          if (!im) return false;
          const sc = Math.max(w / im.naturalWidth, h / im.naturalHeight);
          const dw = im.naturalWidth * sc, dh = im.naturalHeight * sc;
          c.save();
          if (alpha !== undefined && alpha < 1) c.globalAlpha *= alpha;
          c.drawImage(im, (w - dw) * 0.5, (h - dh) * 0.5, dw, dh);
          c.restore();
          return true;
        }
        function drawCell(c, key, cols, rows, idx, dx, dy, dw, dh) {
          const im = img(key);
          if (!im) return false;
          const cw = im.naturalWidth / cols, ch = im.naturalHeight / rows;
          const col = ((idx % cols) + cols) % cols;
          const row = Math.floor(idx / cols) % rows;
          c.drawImage(im, col * cw, row * ch, cw, ch, dx, dy, dw, dh);
          return true;
        }
        function rawImg(key) {
          if (!MAP[key]) return null;
          if (!cache[key]) { img(key); }
          return cache[key] || null;
        }
        const GAME_KEYS = {
          kelereng: ['klr_bg', 'klr_stones'],
          congklak: ['cg_bg', 'cg_boards', 'cg_seeds_cycle'],
          gasing: ['gs_cycle16', 'gs_cycle_biru', 'gs_cycle_kuning', 'gs_cycle_merah', 'gs_cycle_bambu', 'gs_cycle_besi'],
          buaya: ['by_bg', 'by_props', 'by_board'],
          hockey: ['hk_bg'],
          gelang: ['gl_bg', 'gl_stand', 'gl_prizes'],
          wadah: ['wd_bg', 'wd_cups'],
          tutup: ['tt_bg'],
          air: ['air_bg', 'air_cases', 'air_buttons_pegs'],
          layangan: ['ly_bg', 'ly_kites'],
          bebek: ['bb_bg'],
          karambol: ['km_boards', 'km_pieces_cycle'],
          gimbot: ['gm_shells'],
          sos: ['sos_bg'],
          beyblade: ['bx_bg'],
          billiard: ['bp_bg'],
          catur: ['tbl_felt', 'tbl_pieces', 'tbl_props2'],
          remi: ['tbl_felt', 'tbl_props2'],
          domino: ['tbl_felt', 'tbl_props2']
        };
        function preload(keys) {
          if (!Array.isArray(keys)) return;
          for (let i = 0; i < keys.length; i++) {
            try {
              const im = rawImg(keys[i]);
              if (im && typeof im.decode === 'function') im.decode().catch(() => {});
            } catch (_) {}
          }
        }
        const _BG_ID_TO_NB = {
          tikar: 'cg_bg', tanah: 'klr_bg', lapangan: 'klr_bg', paving: 'bx_bg',
          posronda: 'tt_bg', warung: 'tt_bg', joglo: 'tbl_felt', karpet: 'tbl_felt',
          tegel: 'tbl_felt', pasarmalam: 'gl_bg', arcade: 'tbl_felt', pantai: 'air_bg',
          warnet: 'bx_bg', sekolah: 'sos_bg'
        };
        function preloadGame(gid) {
          if (!gid) return;
          if (GAME_KEYS[gid]) preload(GAME_KEYS[gid]);
          try {
            if (typeof gnGetActiveBgId === 'function') {
              const k = _BG_ID_TO_NB[gnGetActiveBgId(gid)];
              if (k) preload([k]);
            }
          } catch (_) {}
        }
        // Preload lightweight shop sprites immediately so previews never flash fallback
        try { preload(['ly_kites', 'gm_shells', 'bp_bg']); } catch (_) {}
        return { img, rawImg, drawCover, drawCell, preload, preloadGame, MAP };
      })();

      const KR_COSTUME_SPRITES = { tuyul: KR_CHAR_SPRITES.tuyul };
      const BY_CRITTER_SPRITES = _gnLoadSpriteSet('by_critters', ['bear', 'wolf', 'tiger', 'pig', 'croc'], ['anim']);
      const KR_CROWD_SPRITE = _gnLoadImg('./assets/kr_bg/crowd.webp');
      window.KR_COSTUME_SPRITES = KR_COSTUME_SPRITES;
      window.KR_CHAR_SPRITES = KR_CHAR_SPRITES;
      window.BY_CRITTER_SPRITES = BY_CRITTER_SPRITES;
      window.KR_CROWD_SPRITE = KR_CROWD_SPRITE;
      window.KR_BG_KAMPUNG = _gnLoadImg('./assets/kr_bg/bg_kampung.webp');
      window.KR_BG_KUBURAN = _gnLoadImg('./assets/kr_bg/bg_kuburan.webp');
      window.KR_MUD_PUDDLE = _gnLoadImg('./assets/kr_bg/mud_puddle.webp');
      window.KR_MUD_SPLASH = _gnLoadImg('./assets/kr_bg/mud_splash.webp');
      window.KR_SACKS_SPRITE = _gnLoadImg('./assets/kr_sacks/sacks.webp');
      window.KL_CANS_SPRITE = _gnLoadImg('./assets/kl/cans_3d.webp');
      window.KL_BALLS_SPRITE = _gnLoadImg('./assets/kl/balls.webp');
      window.KL_BG_SPRITE = _gnLoadImg('./assets/kl/bg.webp');
      window.GS_CYCLE_SPRITE = _gnLoadImg('./assets/gs/gasing_cycle.webp');
      window.GS_SKINS_SPRITE = _gnLoadImg('./assets/gs/gs_skins.webp');
      window.GS_ARENA_BG = _gnLoadImg('./assets/gs/arena_bg.webp');
      window.BT_BOTTLE_SPRITE = _gnLoadImg('./assets/bt/bottle.webp');
      window.BT_ROD_SPRITE = _gnLoadImg('./assets/bt/rod.webp');
      window.BT_RING_SPRITE = _gnLoadImg('./assets/bt/ring.webp');
      window.BT_BG_SPRITE = _gnLoadImg('./assets/bt/bg.webp');

      const KR_SACKS = [
        { id: 'goni', nameId: 'Karung Goni Klasik', nameEn: 'Classic Burlap', cost: 0, jumpPow: 1.0, bal: 1.0, col: '#b8864b', stripe: '#b93829', dotBg: 'radial-gradient(circle at 32% 30%, #f5dca8, #a67138 58%, #4d2f12 100%)' },
        { id: 'beras', nameId: 'Karung Beras Bulog', nameEn: 'Rice Sack', cost: 0, jumpPow: 1.04, bal: 1.02, col: '#f3efe6', stripe: '#1e6e42', dotBg: 'radial-gradient(circle at 32% 30%, #ffffff, #e6dfd1 58%, #8f8470 100%)' },
        { id: 'merahputih', nameId: 'Merah Putih 17-an', nameEn: 'Red & White', cost: 2, jumpPow: 1.08, bal: 1.08, col: '#dc2626', stripe: '#ffffff', dotBg: 'linear-gradient(180deg, #dc2626 50%, #faf6ee 50%)' },
        { id: 'batik', nameId: 'Karung Batik', nameEn: 'Batik Runner', cost: 4, jumpPow: 1.13, bal: 1.12, col: '#7c441e', stripe: '#f5b822', dotBg: 'radial-gradient(circle at 32% 30%, #f5cfa0, #7c441e 58%, #331806 100%)' },
        { id: 'emas', nameId: 'Juara Kampung', nameEn: 'Village Champ', cost: 7, jumpPow: 1.19, bal: 1.18, col: '#eab308', stripe: '#b91c1c', dotBg: 'radial-gradient(circle at 32% 30%, #fffbeb, #eab308 54%, #713f12 100%)' }
      ];
      const BB_GUNS = [
        { id: 'kayu', nameId: 'Senapan Kayu Klasik', nameEn: 'Classic Wood Rifle', cost: 0, radius: 1.0, col: '#b45309', cross: '#ef4444', dotBg: 'radial-gradient(circle at 32% 30%, #fef08a, #eab308 58%, #a16207 100%)' },
        { id: 'neon', nameId: 'Pop-Gun Neon', nameEn: 'Neon Pop-Gun', cost: 0, radius: 1.06, col: '#06b6d4', cross: '#22d3ee', dotBg: 'radial-gradient(circle at 32% 30%, #cffafe, #06b6d4 58%, #164e63 100%)' },
        { id: 'merah', nameId: 'Senapan Pasar Malam', nameEn: 'Carnival Red', cost: 3, radius: 1.12, col: '#dc2626', cross: '#fde047', dotBg: 'radial-gradient(circle at 32% 30%, #fecaca, #dc2626 58%, #7f1d1d 100%)' },
        { id: 'perak', nameId: 'Larasan Perak', nameEn: 'Silver Barrel', cost: 5, radius: 1.18, col: '#94a3b8', cross: '#38bdf8', dotBg: 'radial-gradient(circle at 32% 30%, #ffffff, #94a3b8 58%, #334155 100%)' },
        { id: 'emas', nameId: 'Sniper Emas', nameEn: 'Golden Marksman', cost: 8, radius: 1.26, col: '#f5b822', cross: '#4ade80', dotBg: 'radial-gradient(circle at 32% 30%, #ffffff, #f5b822 52%, #78350f 100%)' }
      ];
      const KM_STRIKERS = [
        { id: 'gading', nameId: 'Gading Klasik', nameEn: 'Classic Ivory', cost: 0, pow: 1.0, mass: 1.45, col: '#fef7e0', rim: '#b45309', star: '#dc2626', dotBg: 'radial-gradient(circle at 32% 30%, #ffffff, #fef3c7 55%, #b45309 100%)' },
        { id: 'merah', nameId: 'Striker Merah', nameEn: 'Ruby Striker', cost: 0, pow: 1.04, mass: 1.5, col: '#fee2e2', rim: '#dc2626', star: '#991b1b', dotBg: 'radial-gradient(circle at 32% 30%, #fecaca, #dc2626 58%, #7f1d1d 100%)' },
        { id: 'giok', nameId: 'Striker Giok', nameEn: 'Jade Striker', cost: 3, pow: 1.09, mass: 1.58, col: '#d1fae5', rim: '#059669', star: '#065f46', dotBg: 'radial-gradient(circle at 32% 30%, #a7f3d0, #059669 58%, #064e3b 100%)' },
        { id: 'biru', nameId: 'Striker Biru Pro', nameEn: 'Cobalt Pro', cost: 5, pow: 1.14, mass: 1.65, col: '#dbeafe', rim: '#2563eb', star: '#1e3a8a', dotBg: 'radial-gradient(circle at 32% 30%, #bfdbfe, #2563eb 58%, #1e3a8a 100%)' },
        { id: 'emas', nameId: 'Raja Pos Ronda', nameEn: 'Golden Master', cost: 8, pow: 1.20, mass: 1.78, col: '#fef08a', rim: '#ca8a04', star: '#dc2626', dotBg: 'radial-gradient(circle at 32% 30%, #ffffff, #facc15 52%, #713f12 100%)' }
      ];
      const RM_SKINS = [
        { id: 'batik', nameId: 'Batik Merah Klasik', nameEn: 'Classic Red Batik', cost: 0,
          backMain: '#b91c1c', backTrim: '#fde68a', backPat: 'diamond',
          tableA: '#1d5c3a', tableB: '#0f3621', rim: '#6b4226', faceTint: '#fcfaf2',
          dotBg: 'radial-gradient(circle at 32% 30%, #fca5a5, #b91c1c 56%, #450a0a 100%)' },
        { id: 'biru', nameId: 'Klasik Biru Kayu Jati', nameEn: 'Classic Blue Teak', cost: 0,
          backMain: '#1d4ed8', backTrim: '#dbeafe', backPat: 'lattice',
          tableA: '#855532', tableB: '#4f2f18', rim: '#3b2110', faceTint: '#fdfbf5',
          dotBg: 'radial-gradient(circle at 32% 30%, #93c5fd, #1d4ed8 56%, #172554 100%)' },
        { id: 'emas', nameId: 'Ukiran Emas Beludru', nameEn: 'Velvet Gold', cost: 3,
          backMain: '#78350f', backTrim: '#facc15', backPat: 'ornate',
          tableA: '#14532d', tableB: '#092e18', rim: '#5c3a1e', faceTint: '#fffdf2',
          dotBg: 'radial-gradient(circle at 32% 30%, #fef08a, #ca8a04 56%, #713f12 100%)' },
        { id: 'ceria', nameId: 'Retro Ceria 90-an', nameEn: '90s Retro Fun', cost: 5,
          backMain: '#0f766e', backTrim: '#fb923c', backPat: 'stripes',
          tableA: '#1e4e5f', tableB: '#102b36', rim: '#7c4a26', faceTint: '#fffcf7',
          dotBg: 'radial-gradient(circle at 32% 30%, #99f6e4, #0f766e 56%, #134e4a 100%)' },
        { id: 'keraton', nameId: 'Keraton Mahoni', nameEn: 'Royal Mahogany', cost: 7,
          backMain: '#6b1230', backTrim: '#fcd34d', backPat: 'royal',
          tableA: '#5c2c1d', tableB: '#33150d', rim: '#260e08', faceTint: '#fff9eb',
          dotBg: 'radial-gradient(circle at 32% 30%, #f9a8d4, #831843 56%, #3b071c 100%)' }
      ];
      const DM_SKINS = [
        { id: 'gading', nameId: 'Gading Kayu Jati', nameEn: 'Ivory Teak', cost: 0,
          tileTop: '#faf3e0', tileSide: '#d6c5a3', tileBorder: '#47331e', pipCol: '#1c1917',
          balakPip: '#b91c1c', brass: '#ca8a04', backBg: '#7c2d12', backTrim: '#fde68a',
          tableA: '#8b5a34', tableB: '#4f2f17', rim: '#38200f', isWood: true,
          dotBg: 'radial-gradient(circle at 32% 30%, #fffdf5, #e5d4b3 62%, #785532 100%)' },
        { id: 'hijau', nameId: 'Gading Meja Hijau', nameEn: 'Ivory Green Felt', cost: 0,
          tileTop: '#fdfbf2', tileSide: '#d8ceb8', tileBorder: '#334155', pipCol: '#0f172a',
          balakPip: '#dc2626', brass: '#eab308', backBg: '#1e3a8a', backTrim: '#bfdbfe',
          tableA: '#1d5e3c', tableB: '#0f3622', rim: '#5c3a1e', isWood: false,
          dotBg: 'radial-gradient(circle at 32% 30%, #bbf7d0, #16a34a 58%, #14532d 100%)' },
        { id: 'vintage', nameId: 'Vintage Nusantara', nameEn: 'Vintage Heritage', cost: 3,
          tileTop: '#f5e6c8', tileSide: '#bfa67a', tileBorder: '#4a3520', pipCol: '#291d12',
          balakPip: '#9a3412', brass: '#b45309', backBg: '#5c2b16', backTrim: '#f59e0b',
          tableA: '#6b4828', tableB: '#3d2513', rim: '#29170b', isWood: true,
          dotBg: 'radial-gradient(circle at 32% 30%, #fde68a, #b45309 58%, #451a03 100%)' },
        { id: 'eboni', nameId: 'Kayu Eboni Gelap', nameEn: 'Dark Ebony', cost: 5,
          tileTop: '#292524', tileSide: '#141210', tileBorder: '#a8a29e', pipCol: '#fef3c7',
          balakPip: '#fbbf24', brass: '#f59e0b', backBg: '#1c1917', backTrim: '#f59e0b',
          tableA: '#1f3a4d', tableB: '#0f1f2b', rim: '#271a12', isWood: false,
          dotBg: 'radial-gradient(circle at 32% 30%, #78716c, #292524 58%, #0c0a09 100%)' },
        { id: 'mahoni', nameId: 'Gading Emas Mahoni', nameEn: 'Gold Mahogany', cost: 7,
          tileTop: '#fffbeb', tileSide: '#d9c08a', tileBorder: '#78350f', pipCol: '#1e1b4b',
          balakPip: '#be123c', brass: '#f59e0b', backBg: '#6b1230', backTrim: '#fde047',
          tableA: '#59281d', tableB: '#30120c', rim: '#210b07', isWood: true,
          dotBg: 'radial-gradient(circle at 32% 30%, #fef08a, #9f1239 58%, #4c0519 100%)' }
      ];

/* =====================================================================
         2. HUB GAME REGISTRY (Modular, Easy to Add More Nostalgic Games Later!)
         ===================================================================== */
      const HUB_GAMES = [
        { id: 'karung', title: 'Balap Karung', cat: 'agustusan', playable: true, tilt: '-1.6deg', fastener: 'tape', tapeRot: '-4deg', tapeCol: 'rgba(196, 74, 45, 0.58)', pinCol: '', pinDark: '', img: 'assets/img/img-7bb8b8db78.webp' },
        { id: 'kelereng', title: 'Kelereng', cat: 'halaman', playable: true, tilt: '-1.7deg', fastener: 'tape', tapeRot: '-4deg', tapeCol: 'rgba(196, 74, 45, 0.56)', pinCol: '', pinDark: '', img: 'assets/img/img-2df48c31e5.webp' },
        { id: 'gimbot', title: 'Gimbot', cat: 'arcade', playable: true, tilt: '-1.6deg', fastener: 'tape', tapeRot: '3deg', tapeCol: 'rgba(53, 94, 122, 0.58)', pinCol: '', pinDark: '', img: 'assets/img/img-4d18f4856d.webp' },
        { id: 'domino', title: 'Kartu Domino', cat: 'halaman', playable: true, tilt: '1.5deg', fastener: 'pin', tapeRot: '0deg', tapeCol: '', pinCol: '#92400e', pinDark: '#451a03', img: 'assets/img/img-6909079d04.webp' },
        { id: 'ulartangga', title: 'Ular Tangga', cat: 'halaman', playable: true, tilt: '1.6deg', fastener: 'pin', tapeRot: '0deg', tapeCol: '', pinCol: '#2c6343', pinDark: '#123320', img: 'assets/img/img-c60375760b.webp' },
        { id: 'buaya', title: 'Pukul Binatang', cat: 'arcade', playable: true, tilt: '1.8deg', fastener: 'tape', tapeRot: '-3deg', tapeCol: 'rgba(44, 99, 67, 0.54)', pinCol: '', pinDark: '', img: 'assets/img/img-c6e75ffc3b.webp' },
        { id: 'botol', title: 'Mancing Botol', cat: 'pasarmalam', playable: true, tilt: '1.7deg', fastener: 'pin', tapeRot: '0deg', tapeCol: '', pinCol: '#2c6343', pinDark: '#123320', img: 'assets/img/img-b1a2d4e915.webp' },
        { id: 'layangan', title: 'Adu Layangan', cat: 'halaman', playable: true, tilt: '1.3deg', fastener: 'tape', tapeRot: '4deg', tapeCol: 'rgba(196, 74, 45, 0.56)', pinCol: '', pinDark: '', img: 'assets/img/img-0211be40db.webp' },
        { id: 'sos', title: 'SOS Buku Tulis', cat: 'halaman', playable: true, tilt: '1.5deg', fastener: 'pin', tapeRot: '0deg', tapeCol: '', pinCol: '#2563eb', pinDark: '#1e3a8a', img: 'assets/img/img-2e1b20fdff.webp' },
        { id: 'billiard', title: 'Billiard', cat: 'arcade', playable: true, tilt: '1.2deg', fastener: 'pin', tapeRot: '0deg', tapeCol: '', pinCol: '#16a34a', pinDark: '#14532d', img: 'assets/img/img-8cb5e04d6e.webp' },
        { id: 'bebek', title: 'Tembak Bebek', cat: 'pasarmalam', playable: true, tilt: '1.4deg', fastener: 'pin', tapeRot: '0deg', tapeCol: '', pinCol: '#d69422', pinDark: '#754c08', img: 'assets/img/img-5c246205a7.webp' },
        { id: 'gearclash', title: 'Gear Crash', cat: 'arcade', playable: true, tilt: '1.4deg', fastener: 'tape', tapeRot: '-2.4deg', tapeCol: 'rgba(37, 99, 235, 0.56)', pinCol: '', pinDark: '', img: 'assets/img/img-gc7042a9e1.webp' },
        { id: 'wadah', title: 'Lempar Ping Pong', titleHtml: 'Lempar<br>Ping Pong', cat: 'pasarmalam', playable: true, tilt: '-1.8deg', fastener: 'tape', tapeRot: '-2deg', tapeCol: 'rgba(206, 146, 36, 0.58)', pinCol: '', pinDark: '', img: 'assets/img/img-39278f3837.webp' },
        { id: 'beyblade', title: 'Gasing Modern', cat: 'halaman', playable: true, tilt: '-1.3deg', fastener: 'tape', tapeRot: '2.5deg', tapeCol: 'rgba(59, 130, 246, 0.56)', pinCol: '', pinDark: '', img: 'assets/img/img-6a3745c46a.webp' },
        { id: 'air', title: 'Gelang Air', cat: 'halaman', playable: true, tilt: '1.6deg', fastener: 'pin', tapeRot: '0deg', tapeCol: '', pinCol: '#355e7a', pinDark: '#163144', img: 'assets/img/img-de1674cf29.webp' },
        { id: 'catur', title: 'Catur', cat: 'halaman', playable: true, tilt: '-1.4deg', fastener: 'tape', tapeRot: '2.8deg', tapeCol: 'rgba(138, 75, 36, 0.56)', pinCol: '', pinDark: '', img: 'assets/img/img-583accb46f.webp' },
        { id: 'karambol', title: 'Karambol', cat: 'halaman', playable: true, tilt: '-1.5deg', fastener: 'tape', tapeRot: '3deg', tapeCol: 'rgba(198, 134, 22, 0.58)', pinCol: '', pinDark: '', img: 'assets/img/img-3296f88ac6.webp' },
        { id: 'gasing', title: 'Gasing Tradisional', cat: 'halaman', playable: true, tilt: '-1.4deg', fastener: 'tape', tapeRot: '4deg', tapeCol: 'rgba(44, 99, 67, 0.54)', pinCol: '', pinDark: '', img: 'assets/img/img-de673dc540.webp' },
        { id: 'kaleng', title: 'Lempar Kaleng', cat: 'pasarmalam', playable: true, tilt: '1.6deg', fastener: 'tape', tapeRot: '-5deg', tapeCol: 'rgba(196, 74, 45, 0.56)', pinCol: '', pinDark: '', img: 'assets/img/img-851a6e2986.webp' },
        { id: 'tutup', title: 'Tutup Lingkaran', cat: 'pasarmalam', playable: true, tilt: '1.4deg', fastener: 'pin', tapeRot: '0deg', tapeCol: '', pinCol: '#c44a2d', pinDark: '#6e1c0e', img: 'assets/img/img-58dc4345b3.webp' },
        { id: 'gelang', title: 'Lempar Gelang', cat: 'pasarmalam', playable: true, tilt: '-1.3deg', fastener: 'tape', tapeRot: '2deg', tapeCol: 'rgba(182, 134, 62, 0.56)', pinCol: '', pinDark: '', img: 'assets/img/img-61c4274cbb.webp' },
        { id: 'remi', title: 'Kartu Remi', cat: 'halaman', playable: true, tilt: '-1.4deg', fastener: 'tape', tapeRot: '2.6deg', tapeCol: 'rgba(185, 28, 28, 0.56)', pinCol: '', pinDark: '', img: 'assets/img/img-f6f8506d6d.webp' },
        { id: 'congklak', title: 'Congklak', cat: 'halaman', playable: true, tilt: '1.5deg', fastener: 'pin', tapeRot: '0deg', tapeCol: '', pinCol: '#c44a2d', pinDark: '#6e1c0e', img: 'assets/img/img-f0cc2cb35c.webp' },
        { id: 'hockey', title: 'Air Hockey', cat: 'arcade', playable: true, tilt: '-1.5deg', fastener: 'pin', tapeRot: '0deg', tapeCol: '', pinCol: '#355e7a', pinDark: '#163144', img: 'assets/img/img-97bbd91874.webp' },
      ];

      /* =====================================================================
         3. GACO (SHOOTER) & TARGET MARBLE PALETTES
         ===================================================================== */
      const GACO_OPTIONS = [
        { id: 'biru', nameId: 'Biru Gaco', nameEn: 'Cobalt Gaco', cost: 0, mass: 1.4, glass: 'rgba(186, 234, 240, 0.52)', rim: '#1c445c', swirls: ['#1a5cd6', '#4cc3f7', '#ffffff'], style: 'catseye', dotBg: 'radial-gradient(circle at 32% 30%, #fff, #7ad3ff 28%, #1d5fb8 68%, #0c234a)' },
        { id: 'merah', nameId: 'Merah Bara', nameEn: 'Crimson Flame', cost: 0, mass: 1.4, glass: 'rgba(204, 234, 228, 0.52)', rim: '#5c2420', swirls: ['#d62820', '#ff8c2e', '#ffe47a'], style: 'catseye', dotBg: 'radial-gradient(circle at 32% 30%, #fff, #ff997a 28%, #c9241c 68%, #4d0d08)' },
        { id: 'hijau', nameId: 'Hijau Zamrud', nameEn: 'Emerald', cost: 2, mass: 1.42, glass: 'rgba(188, 238, 212, 0.52)', rim: '#1a5234', swirls: ['#188a42', '#70e052', '#f6fff0'], style: 'catseye', dotBg: 'radial-gradient(circle at 32% 30%, #fff, #7df09e 28%, #168a44 68%, #09361a)' },
        { id: 'emas', nameId: 'Emas Klasik', nameEn: 'Classic Gold', cost: 3, mass: 1.45, glass: 'rgba(232, 238, 206, 0.54)', rim: '#6b4714', swirls: ['#d98207', '#ffd447', '#fff8d6'], style: 'catseye', dotBg: 'radial-gradient(circle at 32% 30%, #fff, #ffe072 28%, #c97b0a 68%, #593204)' },
        { id: 'susu', nameId: 'Kelereng Susu', nameEn: 'Milky Cream', cost: 4, mass: 1.48, glass: 'rgba(255, 250, 236, 0.92)', rim: '#7a6850', swirls: ['#c97a4b', '#e8c48e', '#fff8e6'], style: 'catseye', dotBg: 'radial-gradient(circle at 32% 30%, #ffffff, #f7ecd2 56%, #b89f78 100%)' },
        { id: 'pelangi', nameId: 'Pelangi', nameEn: 'Rainbow Catseye', cost: 7, mass: 1.52, glass: 'rgba(196, 236, 234, 0.50)', rim: '#2a4a5e', swirls: ['#e63946', '#ffd166', '#22a858', '#1d6bd6'], style: 'catseye', dotBg: 'conic-gradient(from 30deg, #ff595e, #ffca3a, #8ac926, #1982c4, #6a4c93, #ff595e)' },
        { id: 'besi', nameId: 'Gaco Besi (Berat)', nameEn: 'Steel Bearing', cost: 9, mass: 1.78, glass: 'rgba(220, 228, 238, 0.88)', rim: '#2e3640', swirls: ['#ffffff', '#94a2b3', '#495463'], style: 'swirl', dotBg: 'radial-gradient(circle at 30% 26%, #ffffff 0%, #c5d0dc 34%, #616d7a 72%, #232930 100%)' }
      ];

      const TARGET_PALETTES = [
        { glass: 'rgba(192, 236, 224, 0.50)', rim: '#214d46', swirls: ['#d93226', '#f7cf36', '#1c6bd6'], style: 'catseye' },
        { glass: 'rgba(186, 234, 206, 0.50)', rim: '#205036', swirls: ['#228b3b', '#f5ce32', '#2678d6'], style: 'catseye' },
        { glass: 'rgba(196, 230, 242, 0.50)', rim: '#21425c', swirls: ['#d93829', '#ffffff', '#266cd6'], style: 'catseye' },
        { glass: 'rgba(198, 238, 214, 0.50)', rim: '#26523b', swirls: ['#dc3a24', '#f7cf38', '#2c9c4c'], style: 'catseye' },
        { glass: 'rgba(186, 234, 240, 0.50)', rim: '#1c445c', swirls: ['#1a5cd6', '#56c8fa', '#ffffff'], style: 'catseye' },
        { glass: 'rgba(208, 234, 222, 0.50)', rim: '#2a4d44', swirls: ['#e8591c', '#ffd43b', '#c92a2a'], style: 'catseye' },
        { glass: 'rgba(190, 236, 218, 0.50)', rim: '#1e5446', swirls: ['#189670', '#f7d84a', '#ffffff'], style: 'catseye' },
        { glass: 'rgba(200, 232, 242, 0.50)', rim: '#2e4664', swirls: ['#2563eb', '#f59e0b', '#e11d48'], style: 'catseye' },
        { glass: 'rgba(194, 238, 208, 0.50)', rim: '#245434', swirls: ['#16a34a', '#a3e635', '#ffffff'], style: 'catseye' },
        { glass: 'rgba(206, 232, 234, 0.50)', rim: '#34485c', swirls: ['#e11d48', '#ffffff', '#0ea5e9'], style: 'catseye' }
      ];

      const HEAVY_PALETTE = {
        glass: 'rgba(238, 236, 194, 0.58)',
        rim: '#5c3c0a',
        swirls: ['#d48806', '#ffe055', '#fff8d4'],
        style: 'catseye'
      };

      /* =====================================================================
         4. 100-LEVEL PROCEDURAL DESIGNER (Formations, Stones & Heavy Marbles)
         ===================================================================== */
      const ARENA_RADIUS = 208;
      const TARGET_RADIUS = 14.5;
      const HEAVY_RADIUS = 18.0;
      const SHOOTER_RADIUS = 16.5;
      const START_POS = { x: 0, y: ARENA_RADIUS * 0.96 };

      function mulberry32(seed) {
        let a = seed >>> 0;
        return function () {
          a |= 0;
          a = (a + 0x6D2B79F5) | 0;
          let t = Math.imul(a ^ (a >>> 15), 1 | a);
          t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
          return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
      }

      const CHAPTERS = [
        { id: 0, nameId: 'Halaman (1–20)', nameEn: 'Yard (1–20)', start: 1, end: 20 },
        { id: 1, nameId: 'Gang Kecil (21–40)', nameEn: 'Alley (21–40)', start: 21, end: 40 },
        { id: 2, nameId: 'Lapangan Batu (41–60)', nameEn: 'Stone Field (41–60)', start: 41, end: 60 },
        { id: 3, nameId: 'Arena Raja (61–80)', nameEn: 'King Ring (61–80)', start: 61, end: 80 },
        { id: 4, nameId: 'Master Gundu (81–100)', nameEn: 'Master (81–100)', start: 81, end: 100 }
      ];

      const FORMATIONS = ['triangle', 'diamond', 'ring', 'cross', 'cluster', 'twin', 'spiral', 'vshape', 'grid', 'star'];

      function buildLevelSpec(lvl) { return applyDifficultyToSpec(_raw_buildLevelSpec(lvl)); }
      function _raw_buildLevelSpec(lvl) {
        const rand = mulberry32(lvl * 7919 + 19450817);
        const chapter = Math.floor((lvl - 1) / 20); // 0..4
        const formation = FORMATIONS[(lvl - 1) % FORMATIONS.length];

        const EARLY_KL_COUNTS = [
          3, 3, 4, 4, 5, 5, 6, 6, 7, 7,
          8, 8, 9, 9, 9, 10, 10, 10, 10, 10
        ];
        let targetCount = lvl <= 20
          ? EARLY_KL_COUNTS[lvl - 1]
          : Math.min(20, 10 + Math.floor((lvl - 20) * 0.125));
        // Snap structured patterns to complete symmetric sizes
        const snapTo = (list) => { for (const n of list) if (targetCount <= n) return n; return list[list.length - 1]; };
        if (formation === 'triangle') targetCount = snapTo([3, 6, 10, 15]);
        else if (formation === 'diamond') targetCount = snapTo([4, 5, 9, 16]);
        else if (formation === 'cross') targetCount = snapTo([5, 9, 13]);
        else if (formation === 'twin') targetCount = snapTo([6, 10, 14]);
        else if (formation === 'vshape') targetCount = snapTo([5, 7, 9, 11]);
        else if (formation === 'grid') targetCount = snapTo([4, 6, 9, 12, 16, 20]);
        else if (formation === 'star') targetCount = lvl <= 10 ? 6 : 11;

        const extraMargin = lvl <= 10 ? 4 : Math.max(3, 4 - Math.floor(chapter * 0.35));
        const maxShots = Math.max(6, targetCount + extraMargin);
        const timeSec = Math.max(56, Math.round(52 + targetCount * 5.2));

        // Fair 3-star & 2-star thresholds (combined with remaining time in showEndOverlay)
        const star3Left = Math.max(2, Math.floor(maxShots * 0.28));
        const star2Left = Math.max(1, Math.floor(maxShots * 0.12));

        // Obstacles: Smooth river stones appear from Level 8+
        let stoneCount = 0;
        if (lvl >= 8 && lvl < 21) stoneCount = lvl % 2 === 0 ? 1 : 0;
        else if (lvl >= 21 && lvl < 41) stoneCount = 1 + (lvl % 2);
        else if (lvl >= 41 && lvl < 71) stoneCount = 2 + (lvl % 2);
        else if (lvl >= 71) stoneCount = 3 + (lvl % 2);

        // Heavy golden marbles appear from Level 12+
        const heavyCount = lvl < 12 ? 0 : (lvl < 45 ? 1 : (lvl < 80 ? 2 : 3));

        // Generate candidate positions from chosen formation (neighbours are always >= 41 apart so even the big
        // golden marbles fit and nothing has to be moved around).
        const candidates = [];
        const cyOff = -16;
        const SP = 44;
        if (formation === 'triangle') {
          let row = 0;
          while (candidates.length < targetCount) {
            for (let c = 0; c <= row; c++) {
              candidates.push({ x: (c - row / 2) * SP, y: cyOff - 48 + row * 38 });
            }
            row++;
          }
        } else if (formation === 'diamond') {
          const rows = targetCount <= 9 ? [1, 2, 3, 2, 1] : [1, 2, 3, 4, 3, 2, 1];
          const y0 = cyOff - (rows.length - 1) * 19;
          rows.forEach((cnt, rIdx) => {
            for (let c = 0; c < cnt; c++) {
              candidates.push({ x: (c - (cnt - 1) / 2) * 46, y: y0 + rIdx * 38 });
            }
          });
        } else if (formation === 'ring') {
          const ringN = Math.max(6, targetCount - 1);
          const R = Math.max(86, SP / (2 * Math.sin(Math.PI / ringN)) + 2);
          const cyR = cyOff - 10;
          candidates.push({ x: 0, y: cyR });
          for (let i = 0; i < ringN; i++) {
            const a = (i / ringN) * Math.PI * 2 - Math.PI / 2;
            candidates.push({ x: Math.cos(a) * R, y: cyR + Math.sin(a) * R });
          }
        } else if (formation === 'cross') {
          const cyC = cyOff - 14;
          candidates.push({ x: 0, y: cyC });
          for (let k = 1; k <= 3; k++) {
            candidates.push({ x: k * SP, y: cyC }, { x: -k * SP, y: cyC }, { x: 0, y: cyC + k * SP }, { x: 0, y: cyC - k * SP });
          }
        } else if (formation === 'twin') {
          const per = targetCount / 2;
          const pts = (cx) => {
            const a = [{ x: cx, y: cyOff }];
            if (per <= 5) { for (let q = 0; q < 4; q++) a.push({ x: cx + Math.cos(q * Math.PI / 2) * SP, y: cyOff + Math.sin(q * Math.PI / 2) * SP }); }
            else { for (let q = 0; q < 6; q++) a.push({ x: cx + Math.cos(q * Math.PI / 3) * SP, y: cyOff + Math.sin(q * Math.PI / 3) * SP }); }
            return a;
          };
          const L = pts(-82), Rr = pts(82);
          for (let q = 0; q < L.length; q++) { candidates.push(L[q], Rr[q]); }
        } else if (formation === 'spiral') {
          // constant spacing along the spiral so marbles never touch
          let th = 0;
          for (let i = 0; i < targetCount + 2; i++) {
            const d = 36 + 44 * th / (Math.PI * 2);
            candidates.push({ x: Math.cos(th - Math.PI / 2) * d, y: cyOff + Math.sin(th - Math.PI / 2) * d });
            th += (SP + 1) / d;
          }
        } else if (formation === 'vshape') {
          const kMax = (targetCount - 1) / 2;
          const y0 = cyOff + 78;
          candidates.push({ x: 0, y: y0 });
          for (let k = 1; k <= kMax; k++) {
            candidates.push({ x: -k * 24, y: y0 - k * 36 });
            candidates.push({ x: k * 24, y: y0 - k * 36 });
          }
        } else if (formation === 'grid') {
          const cols = targetCount === 9 ? 3 : (targetCount === 12 ? 4 : (targetCount === 16 ? 4 : 5));
          const rowsN = Math.ceil(targetCount / cols);
          for (let r = 0; r < rowsN; r++) {
            for (let c = 0; c < cols; c++) {
              candidates.push({ x: (c - (cols - 1) / 2) * 46, y: cyOff - ((rowsN - 1) * 44) / 2 + r * 44 });
            }
          }
        } else if (formation === 'star') {
          candidates.push({ x: 0, y: cyOff });
          for (let i = 0; i < 10; i++) {
            const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
            const d = i % 2 === 0 ? 105 : 52;
            candidates.push({ x: Math.cos(a) * d, y: cyOff + Math.sin(a) * d });
          }
        } else {
          // Classic cluster scatter
          for (let i = 0; i < targetCount + 12; i++) {
            const a = rand() * Math.PI * 2;
            const d = Math.sqrt(rand()) * (ARENA_RADIUS * 0.7);
            candidates.push({ x: Math.cos(a) * d, y: cyOff + Math.sin(a) * d });
          }
        }

        // Stones are placed AFTER the pattern and never sit on top of a marble spot.
        const patternPts = candidates.slice(0, targetCount);
        const stones = [];
        for (let s = 0; s < stoneCount; s++) {
          for (let tries = 0; tries < 160; tries++) {
            const ang = (s / Math.max(1, stoneCount)) * Math.PI * 2 + (rand() - 0.5) * 1.6;
            const dist = 58 + rand() * 104;
            const sx = Math.cos(ang) * dist;
            const sy = Math.sin(ang) * dist - 14;
            const sr = 16 + rand() * 7;

            if (Math.hypot(sx, sy) > ARENA_RADIUS - sr - 28) continue;
            if (Math.hypot(sx - START_POS.x, sy - START_POS.y) < 105) continue;
            if (Math.abs(sx) < 34 && sy > 55) continue; // Keep direct launch lane open
            if (patternPts.some(q => Math.hypot(sx - q.x, sy - q.y) < sr + HEAVY_RADIUS + 10)) continue;

            let overlaps = false;
            for (const st of stones) {
              if (Math.hypot(sx - st.x, sy - st.y) < sr + st.r + 36) { overlaps = true; break; }
            }
            if (!overlaps) {
              stones.push({ x: sx, y: sy, r: sr, rot: rand() * Math.PI });
              break;
            }
          }
        }

        const targets = [];
        const isPosFree = (tx, ty, r) => {
          if (Math.hypot(tx, ty) > ARENA_RADIUS - r * 2.15) return false;
          if (Math.hypot(tx - START_POS.x, ty - START_POS.y) < SHOOTER_RADIUS + r + 52) return false;
          for (const st of stones) {
            if (Math.hypot(tx - st.x, ty - st.y) < r + st.r + 9) return false;
          }
          for (const m of targets) {
            if (Math.hypot(tx - m.x, ty - m.y) < r + m.r + 7) return false;
          }
          return true;
        };

        for (let i = 0; i < candidates.length && targets.length < targetCount; i++) {
          const isHeavy = targets.length < heavyCount;
          const r = isHeavy ? HEAVY_RADIUS : TARGET_RADIUS;
          const pt = candidates[i];
          if (isPosFree(pt.x, pt.y, r)) {
            targets.push({ x: pt.x, y: pt.y, r, isHeavy });
          }
        }

        // Fill any remaining targets safely inside the ring
        const patternHoles = targetCount - targets.length;
        let safety = 0;
        while (targets.length < targetCount && safety < 500) {
          safety++;
          const isHeavy = targets.length < heavyCount;
          const r = isHeavy ? HEAVY_RADIUS : TARGET_RADIUS;
          const a = rand() * Math.PI * 2;
          const d = Math.sqrt(rand()) * (ARENA_RADIUS - r * 2.4);
          const tx = Math.cos(a) * d;
          const ty = Math.sin(a) * d - 10;
          if (isPosFree(tx, ty, r)) {
            targets.push({ x: tx, y: ty, r, isHeavy });
          }
        }

        return {
          level: lvl,
          formation,
          patternHoles,
          maxShots,
          timeSec,
          star2Left,
          star3Left,
          stones,
          targets
        };
      }

      /* =====================================================================
         5. PROCEDURAL WEB AUDIO ENGINE (SFX + Music + Master Volume)
         ===================================================================== */
      class SoundEngine {
        constructor() {
          this.ctx = null;
          this.masterGain = null;
          this.sfxGain = null;
          this.musicGain = null;
          this.musicFilter = null;
          this.rollGain = null;
          this.rollFilter = null;
          this._rollSrc = null;
          this._noiseBuf = null;
          this._silentBuf = null;
          this.lastClinkTime = 0;
          this.noteIdx = 0;
          this._bgmMood = 'sore';
          this._bgmHurry = 0;
          this._bgmDucked = false;
          this._bgmStep = 0;
          this._bgmNextTime = 0;
          this._bgmTimer = null;
          this._lastResumeTry = 0;
          this._lastWatchAt = 0;
          this._watchTimer = 0;
          this._wasBackgrounded = false;
        }

        _isAudioMutedByUser() {
          return !(Number(settings.volume) > 0) || (!settings.sfx && !settings.music);
        }

        _syncAudioSession() {
          try {
            if (typeof navigator !== 'undefined' && navigator.audioSession) {
              const desired = this._isAudioMutedByUser() ? 'ambient' : 'playback';
              if (navigator.audioSession.type !== desired) navigator.audioSession.type = desired;
            }
          } catch (_) {}
        }

        _createContextGraph() {
          const AudioCtx = window.AudioContext || window.webkitAudioContext;
          if (!AudioCtx) return false;
          try {
            this._syncAudioSession();
            const ctx = new AudioCtx();
            this.ctx = ctx;
            this.masterGain = ctx.createGain();
            this.sfxGain = ctx.createGain();
            this.musicGain = ctx.createGain();
            this.musicFilter = ctx.createBiquadFilter();
            this.musicFilter.type = 'lowpass';
            this.musicFilter.frequency.value = 4600;
            this.musicFilter.Q.value = 0.6;
            this.sfxGain.connect(this.masterGain);
            this.musicGain.connect(this.musicFilter);
            this.musicFilter.connect(this.masterGain);
            this.masterGain.connect(ctx.destination);
            this._noiseBuf = null;
            this._silentBuf = null;
            this._initNoiseBuf();
            this._setupRollingLoop();
            this._startMusicLoop();
            this.applySettings();
            ctx.onstatechange = () => {
              if (this.ctx !== ctx) return;
              if (ctx.state === 'running') {
                this._bgmNextTime = ctx.currentTime + 0.05;
                this.applySettings();
              } else if (!document.hidden && !this._isAudioMutedByUser() && (ctx.state === 'suspended' || ctx.state === 'interrupted')) {
                ctx.resume().catch(() => {});
              }
            };
            return true;
          } catch (_) {
            this.ctx = null;
            return false;
          }
        }

        _rebuildContext() {
          const oldCtx = this.ctx;
          try { if (this._bgmTimer) { clearInterval(this._bgmTimer); this._bgmTimer = null; } } catch (_) {}
          try { if (this._rollSrc) { this._rollSrc.stop(); this._rollSrc.disconnect(); this._rollSrc = null; } } catch (_) {}
          this.ctx = null;
          this.masterGain = null;
          this.sfxGain = null;
          this.musicGain = null;
          this.musicFilter = null;
          this.rollGain = null;
          this.rollFilter = null;
          this._noiseBuf = null;
          this._silentBuf = null;
          if (oldCtx) {
            try { oldCtx.onstatechange = null; } catch (_) {}
            try { if (oldCtx.state !== 'closed') oldCtx.close().catch(() => {}); } catch (_) {}
          }
          if (this._createContextGraph() && this.ctx && this.ctx.state !== 'running') {
            this.ctx.resume().then(() => {
              if (this.ctx) {
                this._bgmNextTime = this.ctx.currentTime + 0.05;
                this.applySettings();
              }
            }).catch(() => {});
          }
        }

        _wakePrime() {
          if (!this.ctx || this.ctx.state === 'closed') return;
          try {
            if (!this._silentBuf) this._silentBuf = this.ctx.createBuffer(1, 1, Math.max(8000, this.ctx.sampleRate || 44100));
            const s = this.ctx.createBufferSource();
            s.buffer = this._silentBuf;
            s.connect(this.ctx.destination);
            s.start(0);
          } catch (_) {}
        }

        _verifyClockAlive() {
          if (!this.ctx || document.hidden || this._isAudioMutedByUser()) return;
          const nowMs = Date.now();
          if (nowMs - this._lastWatchAt < 900) return;
          this._lastWatchAt = nowMs;
          const refCtx = this.ctx;
          const t0 = refCtx.currentTime;
          if (this._watchTimer) clearTimeout(this._watchTimer);
          this._watchTimer = setTimeout(() => {
            this._watchTimer = 0;
            if (document.hidden || this._isAudioMutedByUser() || this.ctx !== refCtx) return;
            // On iOS Safari/PWA after app-switching, AudioContext can stay stuck in 'interrupted'
            // or report 'running' with a frozen clock (currentTime never advances). Rebuild seamlessly!
            if (refCtx.state === 'closed' || refCtx.state === 'interrupted' || (refCtx.state === 'running' && Math.abs(refCtx.currentTime - t0) < 0.002)) {
              this._rebuildContext();
              this._wakePrime();
            }
          }, 340);
        }

        unlock(fromGesture = false) {
          this._syncAudioSession();
          if (!this.ctx || this.ctx.state === 'closed') {
            this._createContextGraph();
          }
          if (!this.ctx) return;
          if (this.ctx.state !== 'running') {
            this.ctx.resume().then(() => {
              if (!this.ctx) return;
              this._bgmNextTime = this.ctx.currentTime + 0.05;
              this.applySettings();
            }).catch(() => {
              if (fromGesture && !document.hidden) this._rebuildContext();
            });
          } else {
            // Keep gains synced if user unmuted or returned from background
            if (this._wasBackgrounded) {
              this._wasBackgrounded = false;
              this._bgmNextTime = this.ctx.currentTime + 0.05;
              this.applySettings();
            }
          }
          if (fromGesture) {
            this._wakePrime();
            this._verifyClockAlive();
          }
        }

        recoverFromBackground() {
          if (document.hidden) return;
          this._wasBackgrounded = false;
          this._syncAudioSession();
          if (this._isAudioMutedByUser()) return;
          if (!this.ctx || this.ctx.state === 'closed') {
            this._createContextGraph();
          }
          if (!this.ctx) return;
          if (this.ctx.state !== 'running') {
            this.ctx.resume().then(() => {
              if (!this.ctx) return;
              this._bgmNextTime = this.ctx.currentTime + 0.05;
              this.applySettings();
              this._verifyClockAlive();
            }).catch(() => {});
          } else {
            this._bgmNextTime = this.ctx.currentTime + 0.05;
            this.applySettings();
            this._verifyClockAlive();
          }
        }

        _initNoiseBuf() {
          if (!this.ctx || this._noiseBuf) return;
          const len = Math.floor(this.ctx.sampleRate * 0.22);
          const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
          const ch = buf.getChannelData(0);
          for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
          this._noiseBuf = buf;
        }

        _targetMusicGain() {
          if (!settings.music) return 0.0;
          const base = this._bgmMood === 'chiptune' ? 0.21 : (this._bgmMood === 'duel' ? 0.24 : 0.26);
          return worldOptions.music * (this._bgmDucked ? base * 0.48 : base);
        }

        applySettings() {
          this._syncAudioSession();
          if (!this.ctx || !this.masterGain) return;
          const now = this.ctx.currentTime;
          this.masterGain.gain.setTargetAtTime(settings.volume * worldOptions.master, now, 0.04);
          this.sfxGain.gain.setTargetAtTime(settings.sfx ? worldOptions.effects : 0.0, now, 0.04);
          this.musicGain.gain.setTargetAtTime(this._targetMusicGain(), now, 0.09);
          if (!settings.sfx && this.rollGain) {
            this.rollGain.gain.setTargetAtTime(0, now, 0.04);
          }
        }

        _setupRollingLoop() {
          const ctx = this.ctx;
          const length = ctx.sampleRate * 2;
          const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
          const data = buffer.getChannelData(0);
          let last = 0;
          for (let i = 0; i < length; i++) {
            const white = Math.random() * 2 - 1;
            last = (last + 0.06 * white) / 1.06;
            data[i] = last * 3.2;
          }
          const src = ctx.createBufferSource();
          src.buffer = buffer;
          src.loop = true;

          const filter = ctx.createBiquadFilter();
          filter.type = 'bandpass';
          filter.frequency.value = 340;
          filter.Q.value = 1.4;

          const gain = ctx.createGain();
          gain.gain.value = 0;

          src.connect(filter);
          filter.connect(gain);
          gain.connect(this.sfxGain);
          src.start();
          this._rollSrc = src;
          this.rollFilter = filter;
          this.rollGain = gain;
        }

        _midiHz(m) {
          return 440 * Math.pow(2, (m - 69) / 12);
        }

        _bgmMoodForView(viewName) {
          if (settings.bgmMode && settings.bgmMode !== 'auto') return settings.bgmMode;
          const v = String(viewName || 'hub').replace(/Menu$/, '');
          if (v === 'gimbot' || v === 'hockey') return 'chiptune';
          if (v === 'gasing' || v === 'beyblade' || v === 'gearclash' || v === 'layangan' || v === 'karung') return 'duel';
          if (v === 'gelang' || v === 'kaleng' || v === 'wadah' || v === 'botol' || v === 'bebek' || v === 'tutup' || v === 'air' || v === 'buaya' || v === 'capsule') return 'pasar';
          return 'sore';
        }

        _getBgmRuntimeState() {
          const v = typeof activeView !== 'undefined' ? activeView : 'hub';
          const mood = this._bgmMoodForView(v);
          let timeLeft = null;
          let isPaused = false;
          let isEnded = false;
          try {
            const chk = (obj, hasTimer = true) => {
              if (!obj) return;
              if (obj.phase === 'paused') isPaused = true;
              else if (obj.phase === 'ended') isEnded = true;
              else if (hasTimer && typeof obj.timeLeft === 'number' && obj.timeLeft > 0) timeLeft = obj.timeLeft;
            };
            if (v === 'congklak' && typeof cg !== 'undefined') chk(cg, cg.timeSec > 0);
            else if (v === 'hockey' && typeof hk !== 'undefined') chk(hk, hk.timeSec > 0);
            else if (v === 'air' && typeof ar !== 'undefined') chk(ar, true);
            else if (v === 'layangan' && typeof ly !== 'undefined') chk(ly, ly.timeSec > 0);
            else if (v === 'tutup' && typeof tt !== 'undefined') chk(tt, tt.timeSec > 0);
            else if (v === 'gelang' && typeof gl !== 'undefined') chk(gl, gl.timeSec > 0);
            else if (v === 'botol' && typeof bt !== 'undefined') chk(bt, bt.timeSec > 0);
            else if (v === 'wadah' && typeof wd !== 'undefined') chk(wd, wd.timeSec > 0);
            else if (v === 'gasing' && typeof gs !== 'undefined') chk(gs, gs.timeSec > 0);
            else if (v === 'buaya' && typeof by !== 'undefined') chk(by, true);
            else if (v === 'bebek' && typeof bb !== 'undefined') chk(bb, true);
            else if (v === 'karung' && typeof kr !== 'undefined') chk(kr, kr.mode === 'endless');
            else if (v === 'karambol' && typeof km !== 'undefined') chk(km, km.mode !== 'pvp');
            else if (v === 'game' && typeof state !== 'undefined') chk(state, false);
            else if (v === 'remi' && typeof rm !== 'undefined') chk(rm, false);
            else if (v === 'domino' && typeof dm !== 'undefined') chk(dm, false);
            else if (typeof V14_ENGINES !== 'undefined' && V14_ENGINES[v]) {
              const st = V14_ENGINES[v].st;
              const hasT = (st && (st.timeSec > 0 || (v === 'billiard' && st.mode !== 'pvp' && st.timeLeft > 0)));
              chk(st, hasT);
            }
          } catch (_) {}
          const hurry = (!isPaused && !isEnded && timeLeft !== null && timeLeft <= 10)
            ? (timeLeft <= 5 ? 2 : 1)
            : 0;
          const ducked = isPaused || isEnded || v === 'capsuleMenu';
          return { mood, hurry, ducked };
        }

        syncBgmMood(viewName, immediate = false) {
          const nextMood = this._bgmMoodForView(viewName || (typeof activeView !== 'undefined' ? activeView : 'hub'));
          const changed = nextMood !== this._bgmMood;
          this._bgmMood = nextMood;
          this._updateBgmBadge();
          if (!this.ctx || !this.musicGain) return;
          const now = this.ctx.currentTime;
          if (changed) {
            this._bgmStep = 0;
            this._bgmNextTime = now + (immediate ? 0.03 : 0.14);
            if (settings.music) {
              this.musicGain.gain.cancelScheduledValues(now);
              this.musicGain.gain.setTargetAtTime(0.03, now, 0.045);
              this.musicGain.gain.setTargetAtTime(this._targetMusicGain(), now + 0.12, 0.09);
            }
          } else {
            this.musicGain.gain.setTargetAtTime(this._targetMusicGain(), now, 0.08);
          }
          if (this.musicFilter) {
            const cut = nextMood === 'chiptune' ? 3200 : (nextMood === 'sore' ? 3800 : 5200);
            this.musicFilter.frequency.setTargetAtTime(cut, now, 0.12);
          }
        }

        _updateBgmBadge() {
          const el = document.getElementById('bgm-now-tag');
          if (!el) return;
          const en = settings.lang === 'en';
          const names = en
            ? { sore: '♪ Golden Hour', pasar: '♪ Night Market', chiptune: '♪ Chiptune 8-bit', duel: '♪ Tense Duel' }
            : { sore: '♪ Halaman Sore', pasar: '♪ Pasar Malam', chiptune: '♪ Chiptune 8-bit', duel: '♪ Duel Tegang' };
          el.textContent = names[this._bgmMood] || names.sore;
        }

        _bgmPlayTone(t, freq, dur, vol, type = 'sine', detune = 0, cutoff = 0) {
          if (!this.ctx || !freq || vol <= 0.0005) return;
          const ctx = this.ctx;
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = type;
          osc.frequency.setValueAtTime(freq, t);
          if (detune) osc.detune.setValueAtTime(detune, t);
          g.gain.setValueAtTime(0.0001, t);
          g.gain.linearRampToValueAtTime(vol, t + Math.min(0.018, dur * 0.15));
          g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.04, dur));
          if (cutoff > 0) {
            const flt = ctx.createBiquadFilter();
            flt.type = 'lowpass';
            flt.frequency.setValueAtTime(cutoff, t);
            osc.connect(flt);
            flt.connect(g);
          } else {
            osc.connect(g);
          }
          g.connect(this.musicGain);
          osc.start(t);
          osc.stop(t + Math.max(0.05, dur) + 0.02);
        }

        _bgmKalimba(t, midi, dur, vol, semiShift = 0) {
          if (!midi) return;
          const f = this._midiHz(midi + semiShift);
          // Warm fundamental + gentle wooden 2nd harmonic pluck
          this._bgmPlayTone(t, f, dur, vol, 'sine');
          this._bgmPlayTone(t, f * 2, Math.min(0.11, dur * 0.35), vol * 0.24, 'triangle');
        }

        _bgmPerc(t, kind, vol) {
          if (!this.ctx || vol <= 0.0005) return;
          const ctx = this.ctx;
          if (kind === 'kick' || kind === 'tom') {
            const osc = ctx.createOscillator();
            const g = ctx.createGain();
            osc.type = 'sine';
            const f0 = kind === 'tom' ? 165 : 132;
            const f1 = kind === 'tom' ? 68 : 42;
            osc.frequency.setValueAtTime(f0, t);
            osc.frequency.exponentialRampToValueAtTime(f1, t + 0.11);
            g.gain.setValueAtTime(0.0001, t);
            g.gain.linearRampToValueAtTime(vol, t + 0.006);
            g.gain.exponentialRampToValueAtTime(0.0001, t + 0.15);
            osc.connect(g); g.connect(this.musicGain);
            osc.start(t); osc.stop(t + 0.17);
            return;
          }
          if (kind === 'wood') {
            this._bgmPlayTone(t, 780, 0.055, vol, 'triangle');
            return;
          }
          if (!this._noiseBuf) this._initNoiseBuf();
          if (!this._noiseBuf) return;
          const src = ctx.createBufferSource();
          src.buffer = this._noiseBuf;
          const flt = ctx.createBiquadFilter();
          flt.type = kind === 'snare' ? 'bandpass' : 'highpass';
          flt.frequency.setValueAtTime(kind === 'snare' ? 1850 : 6200, t);
          flt.Q.value = kind === 'snare' ? 0.9 : 0.7;
          const g = ctx.createGain();
          const d = kind === 'snare' ? 0.10 : 0.042;
          g.gain.setValueAtTime(0.0001, t);
          g.gain.linearRampToValueAtTime(vol, t + 0.004);
          g.gain.exponentialRampToValueAtTime(0.0001, t + d);
          src.connect(flt); flt.connect(g); g.connect(this.musicGain);
          src.start(t); src.stop(t + d + 0.02);
        }

        _scheduleBgmStep(t, step, mood, hurry) {
          const s = step % 64;
          const shift = hurry > 0 ? 1 : 0;

          // Unique musical profile for every single one of the 24 games + 4 preset moods!
          const PROFILES = {
            // 1. Preset & Yard / Outdoor Games (Kalimba, Flute, Acoustic Pluck)
            sore:       { root: 0,  scale: [0,2,4,7,9,12,14,16], inst: 'kalimba', bass: 'sine',     perc: 'sore',    seed: 11 },
            kelereng:   { root: 0,  scale: [0,2,4,7,9,12,14,16], inst: 'kalimba', bass: 'sine',     perc: 'sore',    seed: 17 },
            layangan:   { root: 5,  scale: [0,2,4,7,9,12,14,16], inst: 'flute',   bass: 'sine',     perc: 'breeze',  seed: 23 },
            karung:     { root: 2,  scale: [0,2,4,5,7,9,11,12],  inst: 'marimba', bass: 'triangle', perc: 'kendang', seed: 29 },

            // 2. Wooden Board & Traditional Table Games (Sundanese/Javanese Pelog & Slendro Kalimba/Gamelan)
            congklak:   { root: -3, scale: [0,1,3,7,8,12,13,15], inst: 'gamelan', bass: 'sine',     perc: 'wood',    seed: 31 },
            karambol:   { root: -2, scale: [0,2,3,7,9,12,14,15], inst: 'kalimba', bass: 'triangle', perc: 'wood',    seed: 37 },
            catur:      { root: -5, scale: [0,2,3,5,7,8,10,12],  inst: 'epiano',  bass: 'sine',     perc: 'soft',    seed: 41 },
            domino:     { root: -4, scale: [0,2,4,7,9,12,14,16], inst: 'kalimba', bass: 'triangle', perc: 'wood',    seed: 43 },
            remi:       { root: 1,  scale: [0,2,4,5,7,9,10,12],  inst: 'epiano',  bass: 'triangle', perc: 'hat',     seed: 47 },
            billiard:   { root: -3, scale: [0,3,5,6,7,10,12,15], inst: 'epiano',  bass: 'sine',     perc: 'hat',     seed: 53 },
            ulartangga: { root: 4,  scale: [0,2,4,7,9,12,14,16], inst: 'marimba', bass: 'sine',     perc: 'wood',    seed: 59 },
            sos:        { root: 7,  scale: [0,2,4,5,7,9,11,12],  inst: 'kalimba', bass: 'sine',     perc: 'soft',    seed: 61 },

            // 3. Pasar Malam Carnival Booths (Fairground Organ, Marimba, Bell)
            pasar:      { root: 5,  scale: [0,2,4,5,7,9,10,12],  inst: 'organ',   bass: 'triangle', perc: 'pasar',   seed: 67 },
            gelang:     { root: 5,  scale: [0,2,4,5,7,9,10,12],  inst: 'organ',   bass: 'triangle', perc: 'pasar',   seed: 71 },
            kaleng:     { root: 0,  scale: [0,2,4,5,7,9,11,12],  inst: 'marimba', bass: 'triangle', perc: 'pasar',   seed: 73 },
            wadah:      { root: 3,  scale: [0,2,4,7,9,12,14,16], inst: 'bell',    bass: 'sine',     perc: 'pasar',   seed: 79 },
            botol:      { root: -1, scale: [0,2,4,5,7,9,10,12],  inst: 'marimba', bass: 'sine',     perc: 'wood',    seed: 83 },
            bebek:      { root: 7,  scale: [0,2,4,5,7,9,11,12],  inst: 'organ',   bass: 'triangle', perc: 'pasar',   seed: 89 },
            tutup:      { root: 2,  scale: [0,2,4,7,9,12,14,16], inst: 'bell',    bass: 'triangle', perc: 'hat',     seed: 97 },
            air:        { root: 4,  scale: [0,2,4,7,9,12,14,16], inst: 'bell',    bass: 'sine',     perc: 'breeze',  seed: 101 },
            buaya:      { root: -2, scale: [0,2,4,5,7,9,10,12],  inst: 'marimba', bass: 'triangle', perc: 'kendang', seed: 103 },
            capsule:    { root: 5,  scale: [0,2,4,7,9,12,14,16], inst: 'bell',    bass: 'triangle', perc: 'pasar',   seed: 107 },

            // 4. Arcade, Chiptune & High-Energy Duel Arenas
            chiptune:   { root: 7,  scale: [0,2,4,5,7,9,11,12],  inst: 'chip',    bass: 'triangle', perc: 'chip',    seed: 109 },
            gimbot:     { root: 7,  scale: [0,2,4,5,7,9,11,12],  inst: 'chip',    bass: 'triangle', perc: 'chip',    seed: 113 },
            hockey:     { root: 0,  scale: [0,2,3,5,7,8,10,12],  inst: 'synth',   bass: 'sawtooth', perc: 'chip',    seed: 127 },
            duel:       { root: 2,  scale: [0,2,3,5,7,9,10,12],  inst: 'synth',   bass: 'sawtooth', perc: 'duel',    seed: 131 },
            gasing:     { root: 2,  scale: [0,2,3,5,7,9,10,12],  inst: 'gamelan', bass: 'sawtooth', perc: 'kendang', seed: 137 },
            beyblade:   { root: -1, scale: [0,2,3,5,7,8,10,12],  inst: 'synth',   bass: 'sawtooth', perc: 'duel',    seed: 139 },
            gearclash:  { root: 4,  scale: [0,2,3,5,7,8,10,12],  inst: 'synth',   bass: 'sawtooth', perc: 'duel',    seed: 149 },
          };

          const prof = PROFILES[mood] || PROFILES.sore;
          const baseMidi = 60 + prof.root + shift;
          const sc = prof.scale;

          const pickDegree = (idx) => {
            const bar = Math.floor(idx / 8);
            const pos = idx % 8;
            if (pos === 7 && bar % 2 === 1) return -1;
            if ((prof.inst === 'kalimba' || prof.inst === 'gamelan' || prof.inst === 'epiano') && pos % 2 === 1 && pos !== 7) return -1;
            if (pos === 3 && ((prof.seed + bar) % 3 === 0)) return -1;
            const h = Math.imul((bar % 4) * 31 + pos * 17 + prof.seed, 2654435761) >>> 0;
            if (idx === 30 || idx === 62) return 0;
            if (idx === 14 || idx === 46) return 4;
            return h % sc.length;
          };

          const deg = pickDegree(s);
          if (deg >= 0) {
            const midi = baseMidi + sc[deg];
            const f = this._midiHz(midi);
            if (prof.inst === 'kalimba') {
              this._bgmKalimba(t, midi, 0.48, 0.19, 0);
            } else if (prof.inst === 'gamelan') {
              this._bgmPlayTone(t, f, 0.56, 0.16, 'sine');
              this._bgmPlayTone(t, f * 2.004, 0.32, 0.06, 'sine');
              this._bgmPlayTone(t, f * 2.98, 0.14, 0.025, 'triangle');
            } else if (prof.inst === 'flute') {
              this._bgmPlayTone(t, f, 0.44, 0.14, 'sine', 4);
              this._bgmPlayTone(t, f * 2, 0.22, 0.025, 'sine');
            } else if (prof.inst === 'marimba') {
              this._bgmPlayTone(t, f, 0.22, 0.18, 'triangle');
              this._bgmPlayTone(t, f * 4, 0.06, 0.03, 'sine');
            } else if (prof.inst === 'organ') {
              this._bgmPlayTone(t, f, 0.22, 0.14, 'triangle');
              this._bgmPlayTone(t, f, 0.18, 0.05, 'sawtooth', 5, 2100);
            } else if (prof.inst === 'bell') {
              this._bgmPlayTone(t, f, 0.36, 0.13, 'sine');
              this._bgmPlayTone(t, f * 2.5, 0.18, 0.04, 'sine');
            } else if (prof.inst === 'epiano') {
              this._bgmPlayTone(t, f, 0.46, 0.15, 'triangle');
              this._bgmPlayTone(t, f * 0.5, 0.46, 0.06, 'sine');
            } else if (prof.inst === 'chip') {
              this._bgmPlayTone(t, f, 0.16, 0.11, 'square', 0, 2200);
            } else {
              this._bgmPlayTone(t, f, 0.20, 0.12, 'sawtooth', -4, 2400);
              this._bgmPlayTone(t, f, 0.20, 0.08, 'triangle', 4);
            }
          }

          if (s % 4 === 0) {
            const bar = Math.floor((s % 32) / 8);
            const rootDeg = [0, 4, 3, 4][bar % 4];
            const bDeg = (s % 8 === 0) ? rootDeg : ((rootDeg + 2) % 5);
            const bMidi = baseMidi - 24 + sc[bDeg];
            const bf = this._midiHz(bMidi);
            if (prof.bass === 'sawtooth') {
              this._bgmPlayTone(t, bf, 0.22, 0.13, 'sawtooth', 0, 620);
            } else if (prof.bass === 'triangle') {
              this._bgmPlayTone(t, bf, 0.26, 0.15, 'triangle');
            } else {
              this._bgmPlayTone(t, bf, 0.52, 0.14, 'sine');
            }
          }

          if (prof.perc === 'kendang') {
            if (s % 4 === 0) this._bgmPerc(t, 'kick', 0.12);
            if (s % 4 === 2 || s % 8 === 7) this._bgmPerc(t, 'tom', 0.095);
            if (s % 2 === 1) this._bgmPerc(t, 'wood', 0.045);
          } else if (prof.perc === 'pasar') {
            if (s % 4 === 0) this._bgmPerc(t, 'kick', 0.11);
            if (s % 4 === 2) this._bgmPerc(t, 'wood', 0.065);
            if (s % 2 === 1) this._bgmPerc(t, 'hat', 0.032);
          } else if (prof.perc === 'chip' || prof.perc === 'duel') {
            if (s % 4 === 0) this._bgmPerc(t, 'kick', 0.13);
            if (s % 4 === 2) this._bgmPerc(t, 'snare', 0.085);
            if (s % 2 === 1) this._bgmPerc(t, 'hat', 0.036);
          } else if (prof.perc === 'wood') {
            if (s % 4 === 2) this._bgmPerc(t, 'wood', 0.055);
            if (s % 8 === 6) this._bgmPerc(t, 'tom', 0.05);
          } else if (prof.perc === 'breeze' || prof.perc === 'soft') {
            if (s % 8 === 4) this._bgmPerc(t, 'hat', 0.022);
          } else {
            if (s % 4 === 2) this._bgmPerc(t, 'hat', 0.025);
          }
          if (hurry > 0 && s % 2 === 0) this._bgmPerc(t, 'wood', 0.038);
        }

        _startMusicLoop() {
          if (this._bgmTimer) clearInterval(this._bgmTimer);
          const baseBpm = {
            sore: 96, pasar: 120, chiptune: 134, duel: 144,
            kelereng: 98, congklak: 88, gasing: 138, buaya: 128,
            hockey: 136, kaleng: 118, gelang: 114, botol: 102,
            wadah: 110, tutup: 106, air: 104, layangan: 108,
            karung: 132, bebek: 124, karambol: 94, gimbot: 134,
            ulartangga: 108, sos: 92, beyblade: 146, billiard: 90,
            catur: 82, remi: 100, domino: 96, gearclash: 142, capsule: 118
          };
          this._bgmNextTime = this.ctx ? this.ctx.currentTime + 0.08 : 0;

          this._bgmTimer = setInterval(() => {
            if (!this.ctx) return;
            if (this.ctx.state !== 'running') {
              if (!document.hidden && !this._isAudioMutedByUser()) {
                const nowMs = Date.now();
                if (nowMs - this._lastResumeTry > 1200) {
                  this._lastResumeTry = nowMs;
                  this.ctx.resume().catch(() => {});
                }
              }
              return;
            }
            const rt = this._getBgmRuntimeState();
            if (rt.mood !== this._bgmMood) {
              this.syncBgmMood();
            }
            if (rt.ducked !== this._bgmDucked) {
              this._bgmDucked = rt.ducked;
              this.musicGain.gain.setTargetAtTime(this._targetMusicGain(), this.ctx.currentTime, 0.12);
            }
            if (rt.hurry !== this._bgmHurry) {
              this._bgmHurry = rt.hurry;
              if (this.musicFilter) {
                const cut = rt.hurry > 0 ? 6400 : (this._bgmMood === 'chiptune' ? 3200 : (this._bgmMood === 'sore' ? 3800 : 5200));
                this.musicFilter.frequency.setTargetAtTime(cut, this.ctx.currentTime, 0.15);
              }
            }
            if (!settings.music) {
              this._bgmNextTime = this.ctx.currentTime + 0.06;
              return;
            }
            const now = this.ctx.currentTime;
            if (this._bgmNextTime < now - 0.25 || this._bgmNextTime > now + 1.5) this._bgmNextTime = now + 0.04;

            const bpm = (baseBpm[this._bgmMood] || 100) * (rt.hurry >= 2 ? 1.30 : (rt.hurry === 1 ? 1.22 : 1.0));
            const stepDur = 60 / bpm / 2; // 8th-note steps

            while (this._bgmNextTime < now + 0.13) {
              this._scheduleBgmStep(this._bgmNextTime, this._bgmStep, this._bgmMood, rt.hurry);
              this._bgmNextTime += stepDur;
              this._bgmStep = (this._bgmStep + 1) % 64;
            }
          }, 48);
        }

        updateRolling(totalSpeed) {
          if (!this.ctx || !this.rollGain || !settings.sfx || this.ctx.state !== 'running') {
            if (this.rollGain && this.ctx) this.rollGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05);
            return;
          }
          const norm = Math.min(1, totalSpeed / 700);
          this.rollGain.gain.setTargetAtTime(norm > 0.02 ? norm * 0.065 : 0, this.ctx.currentTime, 0.05);
          this.rollFilter.frequency.setTargetAtTime(260 + norm * 420, this.ctx.currentTime, 0.06);
        }

        playUiTap() {
          this._tapAt = performance.now();
          if (!settings.sfx || !(Number(settings.volume) > 0)) return; if (!this.ctx || this.ctx.state !== 'running') { this.unlock(false); if (!this.ctx || this.ctx.state !== 'running') return; }
          const now = this.ctx.currentTime;
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(520, now);
          osc.frequency.exponentialRampToValueAtTime(760, now + 0.04);
          g.gain.setValueAtTime(0.0001, now);
          g.gain.linearRampToValueAtTime(0.08, now + 0.005);
          g.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
          osc.connect(g);
          g.connect(this.sfxGain);
          osc.start(now);
          osc.stop(now + 0.06);
        }

        playClink(impactSpeed, pitchScale = 1) {
          if (!settings.sfx || !(Number(settings.volume) > 0)) return; if (!this.ctx || this.ctx.state !== 'running') { this.unlock(false); if (!this.ctx || this.ctx.state !== 'running') return; }
          const now = this.ctx.currentTime;
          if (now - this.lastClinkTime < 0.022) return;
          this.lastClinkTime = now;

          const intensity = Math.min(1, Math.max(0.08, impactSpeed / 520));
          const baseFreq = (3400 + Math.random() * 550) * pitchScale;

          const modes = [
            { mult: 1.0, amp: 0.24 * intensity, decay: 0.055 },
            { mult: 1.53, amp: 0.14 * intensity, decay: 0.042 },
            { mult: 2.38, amp: 0.09 * intensity, decay: 0.028 }
          ];

          for (const mode of modes) {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(baseFreq * mode.mult, now);
            osc.frequency.exponentialRampToValueAtTime(baseFreq * mode.mult * 0.985, now + mode.decay);
            gain.gain.setValueAtTime(0.0001, now);
            gain.gain.linearRampToValueAtTime(mode.amp, now + 0.0018);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + mode.decay);
            osc.connect(gain);
            gain.connect(this.sfxGain);
            osc.start(now);
            osc.stop(now + mode.decay + 0.01);
          }

          const clickLen = Math.floor(this.ctx.sampleRate * 0.012);
          const clickBuf = this.ctx.createBuffer(1, clickLen, this.ctx.sampleRate);
          const ch = clickBuf.getChannelData(0);
          for (let i = 0; i < clickLen; i++) ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (clickLen * 0.22));
          const clickSrc = this.ctx.createBufferSource();
          clickSrc.buffer = clickBuf;
          const hp = this.ctx.createBiquadFilter();
          hp.type = 'highpass';
          hp.frequency.value = 4200;
          const cGain = this.ctx.createGain();
          cGain.gain.value = 0.2 * intensity;
          clickSrc.connect(hp);
          hp.connect(cGain);
          cGain.connect(this.sfxGain);
          clickSrc.start(now);
        }

        playStoneThud(impactSpeed) {
          if (!settings.sfx || !(Number(settings.volume) > 0)) return; if (!this.ctx || this.ctx.state !== 'running') { this.unlock(false); if (!this.ctx || this.ctx.state !== 'running') return; }
          const now = this.ctx.currentTime;
          const intensity = Math.min(1, Math.max(0.1, impactSpeed / 520));
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(420, now);
          osc.frequency.exponentialRampToValueAtTime(110, now + 0.06);
          gain.gain.setValueAtTime(0.18 * intensity, now);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.065);
          osc.connect(gain);
          gain.connect(this.sfxGain);
          osc.start(now);
          osc.stop(now + 0.07);
        }

        playLaunch(power) {
          if (!settings.sfx || !(Number(settings.volume) > 0)) return; if (!this.ctx || this.ctx.state !== 'running') { this.unlock(false); if (!this.ctx || this.ctx.state !== 'running') return; }
          const now = this.ctx.currentTime;
          const p = Math.max(0.2, Math.min(1, power));
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(240 + p * 180, now);
          osc.frequency.exponentialRampToValueAtTime(78, now + 0.075);
          gain.gain.setValueAtTime(0.0001, now);
          gain.gain.linearRampToValueAtTime(0.16 * p, now + 0.006);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
          osc.connect(gain);
          gain.connect(this.sfxGain);
          osc.start(now);
          osc.stop(now + 0.09);
          this.playClink(120 + p * 160, 1.15);
        }

        playGroundTap() {
          if (!settings.sfx || !(Number(settings.volume) > 0)) return; if (!this.ctx || this.ctx.state !== 'running') { this.unlock(false); if (!this.ctx || this.ctx.state !== 'running') return; }
          const now = this.ctx.currentTime;
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(130, now);
          osc.frequency.exponentialRampToValueAtTime(52, now + 0.07);
          gain.gain.setValueAtTime(0.11, now);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);
          osc.connect(gain);
          gain.connect(this.sfxGain);
          osc.start(now);
          osc.stop(now + 0.08);
        }

        playCollect(comboIndex = 1) {
          if (!settings.sfx || !(Number(settings.volume) > 0)) return; if (!this.ctx || this.ctx.state !== 'running') { this.unlock(false); if (!this.ctx || this.ctx.state !== 'running') return; }
          const now = this.ctx.currentTime;
          const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
          const root = scale[Math.min(scale.length - 1, Math.max(0, comboIndex - 1))];
          [root, root * 1.25].forEach((freq, idx) => {
            const t0 = now + idx * 0.065;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, t0);
            gain.gain.setValueAtTime(0.0001, t0);
            gain.gain.linearRampToValueAtTime(0.13, t0 + 0.01);
            gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.28);
            osc.connect(gain);
            gain.connect(this.sfxGain);
            osc.start(t0);
            osc.stop(t0 + 0.3);
          });
        }

        playWoodClack(pitchScale = 1) {
          if (!settings.sfx || !(Number(settings.volume) > 0)) return; if (!this.ctx || this.ctx.state !== 'running') { this.unlock(false); if (!this.ctx || this.ctx.state !== 'running') return; }
          const now = this.ctx.currentTime;
          const base = (540 + Math.random() * 110) * pitchScale;

          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(base, now);
          osc.frequency.exponentialRampToValueAtTime(base * 0.45, now + 0.048);
          g.gain.setValueAtTime(0.0001, now);
          g.gain.linearRampToValueAtTime(0.22, now + 0.003);
          g.gain.exponentialRampToValueAtTime(0.0001, now + 0.052);
          osc.connect(g);
          g.connect(this.sfxGain);
          osc.start(now);
          osc.stop(now + 0.06);

          const osc2 = this.ctx.createOscillator();
          const g2 = this.ctx.createGain();
          osc2.type = 'sine';
          osc2.frequency.setValueAtTime(base * 2.4, now);
          osc2.frequency.exponentialRampToValueAtTime(base * 1.6, now + 0.025);
          g2.gain.setValueAtTime(0.0001, now);
          g2.gain.linearRampToValueAtTime(0.09, now + 0.002);
          g2.gain.exponentialRampToValueAtTime(0.0001, now + 0.028);
          osc2.connect(g2);
          g2.connect(this.sfxGain);
          osc2.start(now);
          osc2.stop(now + 0.032);
        }

        playPickup() {
          this.playWoodClack(1.18);
          setTimeout(() => this.playWoodClack(1.36), 45);
        }

        playFreeTurn() {
          if (!settings.sfx || !(Number(settings.volume) > 0)) return; if (!this.ctx || this.ctx.state !== 'running') { this.unlock(false); if (!this.ctx || this.ctx.state !== 'running') return; }
          const now = this.ctx.currentTime;
          [587.33, 880.0].forEach((freq, idx) => {
            const t0 = now + idx * 0.075;
            const osc = this.ctx.createOscillator();
            const g = this.ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, t0);
            g.gain.setValueAtTime(0.0001, t0);
            g.gain.linearRampToValueAtTime(0.14, t0 + 0.01);
            g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.28);
            osc.connect(g);
            g.connect(this.sfxGain);
            osc.start(t0);
            osc.stop(t0 + 0.3);
          });
        }

        playCapture() {
          if (!settings.sfx || !(Number(settings.volume) > 0)) return; if (!this.ctx || this.ctx.state !== 'running') { this.unlock(false); if (!this.ctx || this.ctx.state !== 'running') return; }
          const now = this.ctx.currentTime;
          [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
            const t0 = now + idx * 0.055;
            const osc = this.ctx.createOscillator();
            const g = this.ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, t0);
            g.gain.setValueAtTime(0.0001, t0);
            g.gain.linearRampToValueAtTime(0.14, t0 + 0.01);
            g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.28);
            osc.connect(g);
            g.connect(this.sfxGain);
            osc.start(t0);
            osc.stop(t0 + 0.3);
          });
        }

        playPenScratch(dur = 0.22, bright = 1) {
          if (!settings.sfx || !(Number(settings.volume) > 0)) return; if (!this.ctx || this.ctx.state !== 'running') { this.unlock(false); if (!this.ctx || this.ctx.state !== 'running') return; }
          const now = this.ctx.currentTime, sr = this.ctx.sampleRate;
          const len = Math.floor(sr * dur), buf = this.ctx.createBuffer(1, len, sr), ch = buf.getChannelData(0);
          // ballpoint on paper: grainy noise, pulsing with the hand's strokes
          for (let i = 0; i < len; i++) {
            const t = i / len, strokes = 0.55 + 0.45 * Math.abs(Math.sin(t * Math.PI * 3.2));
            const env = Math.min(1, t * 14) * Math.min(1, (1 - t) * 6);
            ch[i] = (Math.random() * 2 - 1) * env * strokes * (Math.random() < 0.08 ? 1.6 : 0.7);
          }
          const src = this.ctx.createBufferSource(); src.buffer = buf;
          const hp = this.ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 1800 * bright;
          const bp = this.ctx.createBiquadFilter(); bp.type = 'peaking'; bp.frequency.value = 4200 * bright; bp.gain.value = 6; bp.Q.value = 0.9;
          const g = this.ctx.createGain(); g.gain.value = 0.16;
          src.playbackRate.value = 0.94 + Math.random() * 0.12;
          src.connect(hp); hp.connect(bp); bp.connect(g); g.connect(this.sfxGain);
          src.start(now);
        }

        playWhoosh() {
          if (!settings.sfx || !(Number(settings.volume) > 0)) return; if (!this.ctx || this.ctx.state !== 'running') { this.unlock(false); if (!this.ctx || this.ctx.state !== 'running') return; }
          const now = this.ctx.currentTime;
          const len = Math.floor(this.ctx.sampleRate * 0.14);
          const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
          const ch = buf.getChannelData(0);
          for (let i = 0; i < len; i++) {
            const env = Math.sin((i / len) * Math.PI);
            ch[i] = (Math.random() * 2 - 1) * env * 0.55;
          }
          const src = this.ctx.createBufferSource();
          src.buffer = buf;
          const bp = this.ctx.createBiquadFilter();
          bp.type = 'bandpass';
          bp.frequency.setValueAtTime(520, now);
          bp.frequency.exponentialRampToValueAtTime(1450, now + 0.12);
          bp.Q.value = 1.2;
          const g = this.ctx.createGain();
          g.gain.value = 0.22;
          src.connect(bp); bp.connect(g); g.connect(this.sfxGain);
          src.start(now);
        }

        playSwish(isFire = false) {
          if (!settings.sfx || !(Number(settings.volume) > 0)) return; if (!this.ctx || this.ctx.state !== 'running') { this.unlock(false); if (!this.ctx || this.ctx.state !== 'running') return; }
          const now = this.ctx.currentTime;
          // Crisp nylon/chain net swish burst
          const len = Math.floor(this.ctx.sampleRate * 0.22);
          const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
          const ch = buf.getChannelData(0);
          for (let i = 0; i < len; i++) {
            const p = i / len;
            ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - p, 1.4) * Math.sin(Math.min(1, p * 5) * Math.PI * 0.5);
          }
          const src = this.ctx.createBufferSource();
          src.buffer = buf;
          const hp = this.ctx.createBiquadFilter();
          hp.type = 'bandpass';
          hp.frequency.setValueAtTime(2800, now);
          hp.frequency.exponentialRampToValueAtTime(1400, now + 0.2);
          hp.Q.value = 1.5;
          const g = this.ctx.createGain();
          g.gain.value = 0.28;
          src.connect(hp); hp.connect(g); g.connect(this.sfxGain);
          src.start(now);

          // Arcade score ding!
          const freqs = isFire ? [783.99, 1046.5, 1318.5] : [659.25, 987.77];
          freqs.forEach((f, idx) => {
            const t0 = now + idx * 0.055;
            const osc = this.ctx.createOscillator();
            const og = this.ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(f, t0);
            og.gain.setValueAtTime(0.0001, t0);
            og.gain.linearRampToValueAtTime(0.14, t0 + 0.008);
            og.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.22);
            osc.connect(og); og.connect(this.sfxGain);
            osc.start(t0); osc.stop(t0 + 0.24);
          });
        }

        playRimClank(intensity = 0.7) {
          if (!settings.sfx || !(Number(settings.volume) > 0)) return; if (!this.ctx || this.ctx.state !== 'running') { this.unlock(false); if (!this.ctx || this.ctx.state !== 'running') return; }
          const now = this.ctx.currentTime;
          const amps = Math.min(1, Math.max(0.2, intensity));
          [320, 610, 940].forEach((f, idx) => {
            const osc = this.ctx.createOscillator();
            const g = this.ctx.createGain();
            osc.type = idx === 0 ? 'triangle' : 'sine';
            osc.frequency.setValueAtTime(f * (0.95 + Math.random() * 0.1), now);
            osc.frequency.exponentialRampToValueAtTime(f * 0.88, now + 0.12);
            g.gain.setValueAtTime(0.0001, now);
            g.gain.linearRampToValueAtTime((0.18 / (idx + 1)) * amps, now + 0.003);
            g.gain.exponentialRampToValueAtTime(0.0001, now + 0.13);
            osc.connect(g); g.connect(this.sfxGain);
            osc.start(now); osc.stop(now + 0.14);
          });
        }

        playBeep(urgent = false) {
          if (!settings.sfx || !(Number(settings.volume) > 0)) return; if (!this.ctx || this.ctx.state !== 'running') { this.unlock(false); if (!this.ctx || this.ctx.state !== 'running') return; }
          const now = this.ctx.currentTime;
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = 'square';
          osc.frequency.setValueAtTime(urgent ? 880 : 620, now);
          g.gain.setValueAtTime(0.0001, now);
          g.gain.linearRampToValueAtTime(0.07, now + 0.005);
          g.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
          osc.connect(g); g.connect(this.sfxGain);
          osc.start(now); osc.stop(now + 0.1);
        }

        playBuzzer() {
          if (!settings.sfx || !(Number(settings.volume) > 0)) return; if (!this.ctx || this.ctx.state !== 'running') { this.unlock(false); if (!this.ctx || this.ctx.state !== 'running') return; }
          const now = this.ctx.currentTime;
          [165, 220].forEach(f => {
            const osc = this.ctx.createOscillator();
            const g = this.ctx.createGain();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(f, now);
            g.gain.setValueAtTime(0.0001, now);
            g.gain.linearRampToValueAtTime(0.11, now + 0.02);
            g.gain.setValueAtTime(0.11, now + 0.42);
            g.gain.exponentialRampToValueAtTime(0.0001, now + 0.62);
            osc.connect(g); g.connect(this.sfxGain);
            osc.start(now); osc.stop(now + 0.64);
          });
        }

        updateGasingHum(spinNorm) {
          if (!this.ctx || !this.sfxGain) return;
          if (!this.gsHumOsc) {
            const osc = this.ctx.createOscillator();
            const g = this.ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.value = 110;
            g.gain.value = 0;
            const lp = this.ctx.createBiquadFilter();
            lp.type = 'lowpass';
            lp.frequency.value = 340;
            osc.connect(lp); lp.connect(g); g.connect(this.sfxGain);
            osc.start();
            this.gsHumOsc = osc;
            this.gsHumGain = g;
          }
          const now = this.ctx.currentTime;
          if (!settings.sfx || this.ctx.state !== 'running' || spinNorm <= 0.02) {
            this.gsHumGain.gain.setTargetAtTime(0, now, 0.06);
            return;
          }
          const targetFreq = 82 + spinNorm * 145;
          const targetGain = 0.025 + spinNorm * 0.04;
          this.gsHumOsc.frequency.setTargetAtTime(targetFreq, now, 0.06);
          this.gsHumGain.gain.setTargetAtTime(targetGain, now, 0.06);
        }

        playGasingWhip(power = 0.8) {
          if (!settings.sfx || !(Number(settings.volume) > 0)) return; if (!this.ctx || this.ctx.state !== 'running') { this.unlock(false); if (!this.ctx || this.ctx.state !== 'running') return; }
          const now = this.ctx.currentTime;
          const p = Math.max(0.25, Math.min(1, power));
          // String-whip snap + rising spin burst
          const len = Math.floor(this.ctx.sampleRate * 0.11);
          const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
          const ch = buf.getChannelData(0);
          for (let i = 0; i < len; i++) {
            const t = i / len;
            ch[i] = (Math.random() * 2 - 1) * Math.sin(t * Math.PI) * Math.exp(-t * 2.2);
          }
          const src = this.ctx.createBufferSource();
          src.buffer = buf;
          const bp = this.ctx.createBiquadFilter();
          bp.type = 'bandpass';
          bp.frequency.setValueAtTime(900, now);
          bp.frequency.exponentialRampToValueAtTime(2600, now + 0.09);
          bp.Q.value = 1.6;
          const g = this.ctx.createGain();
          g.gain.value = 0.28 * p;
          src.connect(bp); bp.connect(g); g.connect(this.sfxGain);
          src.start(now);

          const osc = this.ctx.createOscillator();
          const og = this.ctx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(160, now);
          osc.frequency.exponentialRampToValueAtTime(340 + p * 180, now + 0.12);
          og.gain.setValueAtTime(0.0001, now);
          og.gain.linearRampToValueAtTime(0.07 * p, now + 0.02);
          og.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
          osc.connect(og); og.connect(this.sfxGain);
          osc.start(now); osc.stop(now + 0.15);
        }

        playGasingClash(impactSpeed, metallic = false) {
          if (!settings.sfx || !(Number(settings.volume) > 0)) return; if (!this.ctx || this.ctx.state !== 'running') { this.unlock(false); if (!this.ctx || this.ctx.state !== 'running') return; }
          const now = this.ctx.currentTime;
          if (now - this.lastClinkTime < 0.025) return;
          this.lastClinkTime = now;
          const amp = Math.min(1, Math.max(0.14, impactSpeed / 480));

          // Hard hardwood knock
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(420 + Math.random() * 140, now);
          osc.frequency.exponentialRampToValueAtTime(135, now + 0.065);
          g.gain.setValueAtTime(0.0001, now);
          g.gain.linearRampToValueAtTime(0.28 * amp, now + 0.002);
          g.gain.exponentialRampToValueAtTime(0.0001, now + 0.072);
          osc.connect(g); g.connect(this.sfxGain);
          osc.start(now); osc.stop(now + 0.08);

          // Metallic peg zing (stronger for iron gasing!)
          const zing = this.ctx.createOscillator();
          const zg = this.ctx.createGain();
          zing.type = 'sine';
          zing.frequency.setValueAtTime(metallic ? 2450 : 1750, now);
          zing.frequency.exponentialRampToValueAtTime(metallic ? 1980 : 1420, now + 0.09);
          zg.gain.setValueAtTime(0.0001, now);
          zg.gain.linearRampToValueAtTime((metallic ? 0.18 : 0.09) * amp, now + 0.003);
          zg.gain.exponentialRampToValueAtTime(0.0001, now + 0.095);
          zing.connect(zg); zg.connect(this.sfxGain);
          zing.start(now); zing.stop(now + 0.1);
        }

        playGasingTopple() {
          if (!settings.sfx || !(Number(settings.volume) > 0)) return; if (!this.ctx || this.ctx.state !== 'running') { this.unlock(false); if (!this.ctx || this.ctx.state !== 'running') return; }
          const now = this.ctx.currentTime;
          [260, 195, 145].forEach((f, idx) => {
            const t0 = now + idx * 0.075;
            const osc = this.ctx.createOscillator();
            const g = this.ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(f, t0);
            osc.frequency.exponentialRampToValueAtTime(f * 0.65, t0 + 0.06);
            g.gain.setValueAtTime(0.0001, t0);
            g.gain.linearRampToValueAtTime(0.16 / (idx * 0.5 + 1), t0 + 0.005);
            g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.07);
            osc.connect(g); g.connect(this.sfxGain);
            osc.start(t0); osc.stop(t0 + 0.08);
          });
        }

        playBonk(isGold = false, isSqueak = false) {
          if (!settings.sfx || !(Number(settings.volume) > 0)) return; if (!this.ctx || this.ctx.state !== 'running') { this.unlock(false); if (!this.ctx || this.ctx.state !== 'running') return; }
          const now = this.ctx.currentTime;
          if (isSqueak) {
            const osc = this.ctx.createOscillator();
            const g = this.ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(1180, now);
            osc.frequency.exponentialRampToValueAtTime(1780, now + 0.045);
            osc.frequency.exponentialRampToValueAtTime(920, now + 0.095);
            g.gain.setValueAtTime(0.0001, now);
            g.gain.linearRampToValueAtTime(0.16, now + 0.008);
            g.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
            osc.connect(g); g.connect(this.sfxGain);
            osc.start(now); osc.stop(now + 0.12);
          } else {
            const osc = this.ctx.createOscillator();
            const g = this.ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(290, now);
            osc.frequency.exponentialRampToValueAtTime(88, now + 0.085);
            g.gain.setValueAtTime(0.0001, now);
            g.gain.linearRampToValueAtTime(0.28, now + 0.005);
            g.gain.exponentialRampToValueAtTime(0.0001, now + 0.095);
            osc.connect(g); g.connect(this.sfxGain);
            osc.start(now); osc.stop(now + 0.1);
          }
          if (isGold) {
            [880, 1174.66].forEach((f, idx) => {
              const t0 = now + idx * 0.05;
              const o2 = this.ctx.createOscillator();
              const g2 = this.ctx.createGain();
              o2.type = 'sine';
              o2.frequency.setValueAtTime(f, t0);
              g2.gain.setValueAtTime(0.0001, t0);
              g2.gain.linearRampToValueAtTime(0.14, t0 + 0.008);
              g2.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.22);
              o2.connect(g2); g2.connect(this.sfxGain);
              o2.start(t0); o2.stop(t0 + 0.24);
            });
          }
        }

        playBombBuzz() {
          if (!settings.sfx || !(Number(settings.volume) > 0)) return; if (!this.ctx || this.ctx.state !== 'running') { this.unlock(false); if (!this.ctx || this.ctx.state !== 'running') return; }
          const now = this.ctx.currentTime;
          [130, 98].forEach((f, idx) => {
            const t0 = now + idx * 0.07;
            const osc = this.ctx.createOscillator();
            const g = this.ctx.createGain();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(f, t0);
            osc.frequency.exponentialRampToValueAtTime(f * 0.72, t0 + 0.14);
            g.gain.setValueAtTime(0.0001, t0);
            g.gain.linearRampToValueAtTime(0.14, t0 + 0.01);
            g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.16);
            osc.connect(g); g.connect(this.sfxGain);
            osc.start(t0); osc.stop(t0 + 0.17);
          });
        }

        updateClawMotor(active, pitch = 1) {
          if (!this.ctx || !this.sfxGain) return;
          if (!this.cpMotorOsc) {
            const osc = this.ctx.createOscillator();
            const g = this.ctx.createGain();
            osc.type = 'sawtooth';
            osc.frequency.value = 140;
            g.gain.value = 0;
            const lp = this.ctx.createBiquadFilter();
            lp.type = 'lowpass';
            lp.frequency.value = 420;
            osc.connect(lp); lp.connect(g); g.connect(this.sfxGain);
            osc.start();
            this.cpMotorOsc = osc;
            this.cpMotorGain = g;
          }
          const now = this.ctx.currentTime;
          if (!settings.sfx || this.ctx.state !== 'running' || !active) {
            this.cpMotorGain.gain.setTargetAtTime(0, now, 0.04);
            return;
          }
          this.cpMotorOsc.frequency.setTargetAtTime(125 * pitch, now, 0.04);
          this.cpMotorGain.gain.setTargetAtTime(0.032, now, 0.04);
        }

        playClawGrab(secured = true) {
          if (!settings.sfx || !(Number(settings.volume) > 0)) return; if (!this.ctx || this.ctx.state !== 'running') { this.unlock(false); if (!this.ctx || this.ctx.state !== 'running') return; }
          const now = this.ctx.currentTime;
          const freqs = secured ? [420, 620] : [360, 260];
          freqs.forEach((f, i) => {
            const t0 = now + i * 0.055;
            const osc = this.ctx.createOscillator();
            const g = this.ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(f, t0);
            g.gain.setValueAtTime(0.0001, t0);
            g.gain.linearRampToValueAtTime(0.14, t0 + 0.006);
            g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.08);
            osc.connect(g); g.connect(this.sfxGain);
            osc.start(t0); osc.stop(t0 + 0.09);
          });
        }

        playPrizeWin() {
          if (!settings.sfx || !(Number(settings.volume) > 0)) return; if (!this.ctx || this.ctx.state !== 'running') { this.unlock(false); if (!this.ctx || this.ctx.state !== 'running') return; }
          const now = this.ctx.currentTime;
          [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, idx) => {
            const t0 = now + idx * 0.065;
            const osc = this.ctx.createOscillator();
            const g = this.ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(f, t0);
            g.gain.setValueAtTime(0.0001, t0);
            g.gain.linearRampToValueAtTime(0.14, t0 + 0.01);
            g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.3);
            osc.connect(g); g.connect(this.sfxGain);
            osc.start(t0); osc.stop(t0 + 0.32);
          });
        }

        playKick(power = 0.8) {
          if (!settings.sfx || !(Number(settings.volume) > 0)) return; if (!this.ctx || this.ctx.state !== 'running') { this.unlock(false); if (!this.ctx || this.ctx.state !== 'running') return; }
          const now = this.ctx.currentTime;
          const p = Math.max(0.3, Math.min(1, power));
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(165 + p * 65, now);
          osc.frequency.exponentialRampToValueAtTime(42, now + 0.11);
          g.gain.setValueAtTime(0.0001, now);
          g.gain.linearRampToValueAtTime(0.32 * p, now + 0.005);
          g.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
          osc.connect(g); g.connect(this.sfxGain);
          osc.start(now); osc.stop(now + 0.13);
          this.playWhoosh();
        }

        playWhistle() {
          if (!settings.sfx || !(Number(settings.volume) > 0)) return; if (!this.ctx || this.ctx.state !== 'running') { this.unlock(false); if (!this.ctx || this.ctx.state !== 'running') return; }
          const now = this.ctx.currentTime;
          const osc = this.ctx.createOscillator();
          const lfo = this.ctx.createOscillator();
          const lfoGain = this.ctx.createGain();
          const g = this.ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(2650, now);
          lfo.frequency.value = 34;
          lfoGain.gain.value = 95;
          lfo.connect(lfoGain); lfoGain.connect(osc.frequency);
          g.gain.setValueAtTime(0.0001, now);
          g.gain.linearRampToValueAtTime(0.09, now + 0.02);
          g.gain.setValueAtTime(0.09, now + 0.22);
          g.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);
          osc.connect(g); g.connect(this.sfxGain);
          osc.start(now); lfo.start(now);
          osc.stop(now + 0.36); lfo.stop(now + 0.36);
        }

        playGoalHorn() {
          if (!settings.sfx || !(Number(settings.volume) > 0)) return; if (!this.ctx || this.ctx.state !== 'running') { this.unlock(false); if (!this.ctx || this.ctx.state !== 'running') return; }
          const now = this.ctx.currentTime;
          [261.63, 329.63, 392.0, 523.25].forEach((f, idx) => {
            const t0 = now + idx * 0.05;
            const osc = this.ctx.createOscillator();
            const g = this.ctx.createGain();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(f, t0);
            const lp = this.ctx.createBiquadFilter();
            lp.type = 'lowpass'; lp.frequency.value = 1200;
            g.gain.setValueAtTime(0.0001, t0);
            g.gain.linearRampToValueAtTime(0.08, t0 + 0.02);
            g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.38);
            osc.connect(lp); lp.connect(g); g.connect(this.sfxGain);
            osc.start(t0); osc.stop(t0 + 0.4);
          });
        }

        playPuckHit(speed = 350, isWall = false) {
          if (!settings.sfx || !(Number(settings.volume) > 0)) return; if (!this.ctx || this.ctx.state !== 'running') { this.unlock(false); if (!this.ctx || this.ctx.state !== 'running') return; }
          const now = this.ctx.currentTime;
          if (now - this.lastClinkTime < 0.02) return;
          this.lastClinkTime = now;
          const amp = Math.min(1, Math.max(0.15, speed / 720));
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = 'triangle';
          const base = isWall ? 680 : 960;
          osc.frequency.setValueAtTime(base + Math.random() * 140, now);
          osc.frequency.exponentialRampToValueAtTime(base * 0.36, now + 0.045);
          g.gain.setValueAtTime(0.0001, now);
          g.gain.linearRampToValueAtTime(0.24 * amp, now + 0.002);
          g.gain.exponentialRampToValueAtTime(0.0001, now + 0.052);
          osc.connect(g); g.connect(this.sfxGain);
          osc.start(now); osc.stop(now + 0.06);
        }

        playCanClatter(intensity = 0.8, isGold = false) {
          if (!settings.sfx || !(Number(settings.volume) > 0)) return; if (!this.ctx || this.ctx.state !== 'running') { this.unlock(false); if (!this.ctx || this.ctx.state !== 'running') return; }
          const now = this.ctx.currentTime;
          if (now - this.lastClinkTime < 0.022) return;
          this.lastClinkTime = now;
          const amp = Math.min(1, Math.max(0.15, intensity));
          const freqs = isGold ? [1046, 1568, 2093] : [620, 980, 1490];
          freqs.forEach((f, idx) => {
            const osc = this.ctx.createOscillator();
            const g = this.ctx.createGain();
            osc.type = idx === 0 ? 'triangle' : 'sine';
            osc.frequency.setValueAtTime(f * (0.9 + Math.random() * 0.2), now);
            osc.frequency.exponentialRampToValueAtTime(f * 0.82, now + 0.14);
            g.gain.setValueAtTime(0.0001, now);
            g.gain.linearRampToValueAtTime((0.2 / (idx + 1)) * amp, now + 0.003);
            g.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);
            osc.connect(g); g.connect(this.sfxGain);
            osc.start(now); osc.stop(now + 0.16);
          });
        }

        playCanBoom() {
          if (!settings.sfx || !(Number(settings.volume) > 0)) return; if (!this.ctx || this.ctx.state !== 'running') { this.unlock(false); if (!this.ctx || this.ctx.state !== 'running') return; }
          const now = this.ctx.currentTime;
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(140, now);
          osc.frequency.exponentialRampToValueAtTime(34, now + 0.24);
          g.gain.setValueAtTime(0.0001, now);
          g.gain.linearRampToValueAtTime(0.24, now + 0.008);
          g.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);
          osc.connect(g); g.connect(this.sfxGain);
          osc.start(now); osc.stop(now + 0.27);
          this.playCanClatter(1.0, false);
        }

        playRingBounce(isLock = false) {
          if (!settings.sfx || !(Number(settings.volume) > 0)) return; if (!this.ctx || this.ctx.state !== 'running') { this.unlock(false); if (!this.ctx || this.ctx.state !== 'running') return; }
          const now = this.ctx.currentTime;
          if (isLock) {
            [587.33, 880, 1174.66].forEach((f, i) => {
              const t0 = now + i * 0.05;
              const osc = this.ctx.createOscillator();
              const g = this.ctx.createGain();
              osc.type = 'triangle';
              osc.frequency.setValueAtTime(f, t0);
              g.gain.setValueAtTime(0.0001, t0);
              g.gain.linearRampToValueAtTime(0.15, t0 + 0.006);
              g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.24);
              osc.connect(g); g.connect(this.sfxGain);
              osc.start(t0); osc.stop(t0 + 0.26);
            });
          } else {
            const osc = this.ctx.createOscillator();
            const g = this.ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(480 + Math.random() * 160, now);
            osc.frequency.exponentialRampToValueAtTime(190, now + 0.055);
            g.gain.setValueAtTime(0.0001, now);
            g.gain.linearRampToValueAtTime(0.18, now + 0.003);
            g.gain.exponentialRampToValueAtTime(0.0001, now + 0.062);
            osc.connect(g); g.connect(this.sfxGain);
            osc.start(now); osc.stop(now + 0.07);
          }
        }

        playBottleClink(isHook = false) {
          if (!settings.sfx || !(Number(settings.volume) > 0)) return; if (!this.ctx || this.ctx.state !== 'running') { this.unlock(false); if (!this.ctx || this.ctx.state !== 'running') return; }
          const now = this.ctx.currentTime;
          const freqs = isHook ? [1680, 2420] : [920, 1480];
          freqs.forEach((f, idx) => {
            const t0 = now + idx * 0.035;
            const osc = this.ctx.createOscillator();
            const g = this.ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(f, t0);
            osc.frequency.exponentialRampToValueAtTime(f * 0.96, t0 + 0.09);
            g.gain.setValueAtTime(0.0001, t0);
            g.gain.linearRampToValueAtTime(0.16, t0 + 0.004);
            g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.11);
            osc.connect(g); g.connect(this.sfxGain);
            osc.start(t0); osc.stop(t0 + 0.12);
          });
        }

        playPlunk(isGold = false) {
          if (!settings.sfx || !(Number(settings.volume) > 0)) return; if (!this.ctx || this.ctx.state !== 'running') { this.unlock(false); if (!this.ctx || this.ctx.state !== 'running') return; }
          const now = this.ctx.currentTime;
          // Water cup "PLUNG!" bubble pop
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(340, now);
          osc.frequency.exponentialRampToValueAtTime(760, now + 0.075);
          g.gain.setValueAtTime(0.0001, now);
          g.gain.linearRampToValueAtTime(0.24, now + 0.008);
          g.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
          osc.connect(g); g.connect(this.sfxGain);
          osc.start(now); osc.stop(now + 0.13);

          const notes = isGold ? [783.99, 1046.5, 1318.5] : [659.25, 880];
          notes.forEach((f, i) => {
            const t0 = now + 0.04 + i * 0.055;
            const o2 = this.ctx.createOscillator();
            const g2 = this.ctx.createGain();
            o2.type = 'triangle';
            o2.frequency.setValueAtTime(f, t0);
            g2.gain.setValueAtTime(0.0001, t0);
            g2.gain.linearRampToValueAtTime(0.14, t0 + 0.006);
            g2.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.22);
            o2.connect(g2); g2.connect(this.sfxGain);
            o2.start(t0); o2.stop(t0 + 0.24);
          });        }

        playPingPongBounce(intensity = 1, surface = 'table') {
          if (!settings.sfx || !(Number(settings.volume) > 0)) return; if (!this.ctx || this.ctx.state !== 'running') { this.unlock(false); if (!this.ctx || this.ctx.state !== 'running') return; }
          const now = this.ctx.currentTime;
          const vol = Math.max(0.035, Math.min(0.28, 0.22 * intensity));
          // Authentic hollow celluloid ping-pong "TOK!" resonance
          const baseFreq = surface === 'rim'
            ? (1680 + Math.random() * 220)
            : (surface === 'lid' ? (720 + Math.random() * 90) : (1240 + Math.random() * 190 + (1 - Math.min(1, intensity)) * 220));
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(baseFreq, now);
          osc.frequency.exponentialRampToValueAtTime(baseFreq * (surface === 'rim' ? 0.72 : 0.62), now + 0.038);
          g.gain.setValueAtTime(0.0001, now);
          g.gain.linearRampToValueAtTime(vol, now + 0.0025);
          g.gain.exponentialRampToValueAtTime(0.0001, now + 0.048);
          osc.connect(g); g.connect(this.sfxGain);
          osc.start(now); osc.stop(now + 0.055);

          // Crisp woody table / glass cup overtone click
          const o2 = this.ctx.createOscillator();
          const g2 = this.ctx.createGain();
          o2.type = 'triangle';
          o2.frequency.setValueAtTime(surface === 'rim' ? 2450 : (surface === 'lid' ? 420 : 540), now);
          o2.frequency.exponentialRampToValueAtTime(surface === 'rim' ? 1400 : 190, now + 0.025);
          g2.gain.setValueAtTime(0.0001, now);
          g2.gain.linearRampToValueAtTime(vol * 0.55, now + 0.002);
          g2.gain.exponentialRampToValueAtTime(0.0001, now + 0.032);
          o2.connect(g2); g2.connect(this.sfxGain);
          o2.start(now); o2.stop(now + 0.038);
        }

        playPingPongSplash(isGold = false, isTrick = false) {
          if (!settings.sfx || !(Number(settings.volume) > 0)) return; if (!this.ctx || this.ctx.state !== 'running') { this.unlock(false); if (!this.ctx || this.ctx.state !== 'running') return; }
          const now = this.ctx.currentTime;
          // 1. Water splash filtered noise burst
          const bufLen = Math.floor(this.ctx.sampleRate * 0.19);
          const buf = this.ctx.createBuffer(1, bufLen, this.ctx.sampleRate);
          const data = buf.getChannelData(0);
          for (let i = 0; i < bufLen; i++) {
            const env = Math.pow(1 - i / bufLen, 1.8);
            data[i] = (Math.random() * 2 - 1) * env;
          }
          const src = this.ctx.createBufferSource();
          src.buffer = buf;
          const flt = this.ctx.createBiquadFilter();
          flt.type = 'bandpass';
          flt.frequency.setValueAtTime(1450, now);
          flt.frequency.exponentialRampToValueAtTime(620, now + 0.18);
          flt.Q.value = 1.6;
          const gn = this.ctx.createGain();
          gn.gain.setValueAtTime(0.0001, now);
          gn.gain.linearRampToValueAtTime(0.24, now + 0.012);
          gn.gain.exponentialRampToValueAtTime(0.0001, now + 0.19);
          src.connect(flt); flt.connect(gn); gn.connect(this.sfxGain);
          src.start(now);

          // 2. Juicy water-cup "PLUUNG!" bubble bloop
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(250, now);
          osc.frequency.exponentialRampToValueAtTime(780, now + 0.095);
          g.gain.setValueAtTime(0.0001, now);
          g.gain.linearRampToValueAtTime(0.28, now + 0.01);
          g.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
          osc.connect(g); g.connect(this.sfxGain);
          osc.start(now); osc.stop(now + 0.15);

          // 3. Secondary water bobble droplet pop
          const oBob = this.ctx.createOscillator();
          const gBob = this.ctx.createGain();
          oBob.type = 'sine';
          oBob.frequency.setValueAtTime(520, now + 0.11);
          oBob.frequency.exponentialRampToValueAtTime(980, now + 0.17);
          gBob.gain.setValueAtTime(0.0001, now + 0.11);
          gBob.gain.linearRampToValueAtTime(0.11, now + 0.12);
          gBob.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
          oBob.connect(gBob); gBob.connect(this.sfxGain);
          oBob.start(now + 0.11); oBob.stop(now + 0.19);

          // 4. Celebratory chime (extra sparkle for Gold or Bounce Trick Shot!)
          const notes = isGold ? [783.99, 1046.5, 1318.5, 1567.98] : (isTrick ? [659.25, 880, 1174.66] : [659.25, 880]);
          notes.forEach((f, i) => {
            const t0 = now + 0.05 + i * 0.05;
            const o2 = this.ctx.createOscillator();
            const g2 = this.ctx.createGain();
            o2.type = 'triangle';
            o2.frequency.setValueAtTime(f, t0);
            g2.gain.setValueAtTime(0.0001, t0);
            g2.gain.linearRampToValueAtTime(0.14, t0 + 0.006);
            g2.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.22);
            o2.connect(g2); g2.connect(this.sfxGain);
            o2.start(t0); o2.stop(t0 + 0.24);
          });
        }

        playDiscDrop() {
          if (!settings.sfx || !(Number(settings.volume) > 0)) return; if (!this.ctx || this.ctx.state !== 'running') { this.unlock(false); if (!this.ctx || this.ctx.state !== 'running') return; }
          const now = this.ctx.currentTime;
          [460, 1280].forEach((f, idx) => {
            const osc = this.ctx.createOscillator();
            const g = this.ctx.createGain();
            osc.type = idx === 0 ? 'triangle' : 'sine';
            osc.frequency.setValueAtTime(f, now);
            osc.frequency.exponentialRampToValueAtTime(f * 0.55, now + 0.055);
            g.gain.setValueAtTime(0.0001, now);
            g.gain.linearRampToValueAtTime(idx === 0 ? 0.22 : 0.09, now + 0.003);
            g.gain.exponentialRampToValueAtTime(0.0001, now + 0.065);
            osc.connect(g); g.connect(this.sfxGain);
            osc.start(now); osc.stop(now + 0.075);
          });
        }

        playWaterPump() {
          if (!settings.sfx || !(Number(settings.volume) > 0)) return; if (!this.ctx || this.ctx.state !== 'running') { this.unlock(false); if (!this.ctx || this.ctx.state !== 'running') return; }
          const now = this.ctx.currentTime;
          // Squishy rubber button + rising bubble burst!
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(190, now);
          osc.frequency.exponentialRampToValueAtTime(540, now + 0.09);
          g.gain.setValueAtTime(0.0001, now);
          g.gain.linearRampToValueAtTime(0.18, now + 0.012);
          g.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
          osc.connect(g); g.connect(this.sfxGain);
          osc.start(now); osc.stop(now + 0.13);

          const len = Math.floor(this.ctx.sampleRate * 0.11);
          const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
          const ch = buf.getChannelData(0);
          for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * Math.sin((i / len) * Math.PI) * 0.4;
          const src = this.ctx.createBufferSource();
          src.buffer = buf;
          const bp = this.ctx.createBiquadFilter();
          bp.type = 'bandpass'; bp.frequency.setValueAtTime(750, now); bp.frequency.exponentialRampToValueAtTime(1600, now + 0.1); bp.Q.value = 2.0;
          const ng = this.ctx.createGain(); ng.gain.value = 0.15;
          src.connect(bp); bp.connect(ng); ng.connect(this.sfxGain);
          src.start(now);
        }

        playMagnetSnap(isGold = false) {
          if (!settings.sfx || !(Number(settings.volume) > 0)) return; if (!this.ctx || this.ctx.state !== 'running') { this.unlock(false); if (!this.ctx || this.ctx.state !== 'running') return; }
          const now = this.ctx.currentTime;
          const freqs = isGold ? [1240, 1860, 2480] : [1120, 1640];
          freqs.forEach((f, idx) => {
            const t0 = now + idx * 0.032;
            const osc = this.ctx.createOscillator();
            const g = this.ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(f, t0);
            g.gain.setValueAtTime(0.0001, t0);
            g.gain.linearRampToValueAtTime(0.16, t0 + 0.004);
            g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.09);
            osc.connect(g); g.connect(this.sfxGain);
            osc.start(t0); osc.stop(t0 + 0.1);
          });
        }

        playGelasanClash(isCut = false) {
          if (!settings.sfx || !(Number(settings.volume) > 0)) return; if (!this.ctx || this.ctx.state !== 'running') { this.unlock(false); if (!this.ctx || this.ctx.state !== 'running') return; }
          const now = this.ctx.currentTime;
          if (isCut) {
            // Crisp string snap!
            const osc = this.ctx.createOscillator();
            const g = this.ctx.createGain();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(1680, now);
            osc.frequency.exponentialRampToValueAtTime(220, now + 0.14);
            g.gain.setValueAtTime(0.0001, now);
            g.gain.linearRampToValueAtTime(0.22, now + 0.004);
            g.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
            osc.connect(g); g.connect(this.sfxGain);
            osc.start(now); osc.stop(now + 0.17);
          } else {
            if (now - this.lastClinkTime < 0.065) return;
            this.lastClinkTime = now;
            const osc = this.ctx.createOscillator();
            const g = this.ctx.createGain();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(1900 + Math.random() * 650, now);
            g.gain.setValueAtTime(0.0001, now);
            g.gain.linearRampToValueAtTime(0.07, now + 0.005);
            g.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
            osc.connect(g); g.connect(this.sfxGain);
            osc.start(now); osc.stop(now + 0.06);
          }
        }

        playCrunch(big = true) {
          if (!settings.sfx || !(Number(settings.volume) > 0)) return; if (!this.ctx || this.ctx.state !== 'running') { this.unlock(false); if (!this.ctx || this.ctx.state !== 'running') return; }
          const now = this.ctx.currentTime;
          const dur = big ? 0.14 : 0.08;
          const len = Math.floor(this.ctx.sampleRate * dur);
          const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
          const ch = buf.getChannelData(0);
          for (let i = 0; i < len; i++) {
            const env = Math.pow(1 - i / len, 1.4) * (0.55 + 0.45 * Math.sin(i * 0.25));
            ch[i] = (Math.random() * 2 - 1) * env;
          }
          const src = this.ctx.createBufferSource();
          src.buffer = buf;
          const bp = this.ctx.createBiquadFilter();
          bp.type = 'bandpass'; bp.frequency.setValueAtTime(big ? 1650 : 2100, now); bp.Q.value = 1.2;
          const g = this.ctx.createGain(); g.gain.value = big ? 0.34 : 0.2;
          src.connect(bp); bp.connect(g); g.connect(this.sfxGain);
          src.start(now);
        }

        playSackHop(power = 0.7) {
          if (!settings.sfx || !(Number(settings.volume) > 0)) return; if (!this.ctx || this.ctx.state !== 'running') { this.unlock(false); if (!this.ctx || this.ctx.state !== 'running') return; }
          const now = this.ctx.currentTime;
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(115, now);
          osc.frequency.exponentialRampToValueAtTime(240 + power * 120, now + 0.09);
          g.gain.setValueAtTime(0.0001, now);
          g.gain.linearRampToValueAtTime(0.2, now + 0.01);
          g.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
          osc.connect(g); g.connect(this.sfxGain);
          osc.start(now); osc.stop(now + 0.12);
        }

        playPoleGrip(slip = false) {
          if (!settings.sfx || !(Number(settings.volume) > 0)) return; if (!this.ctx || this.ctx.state !== 'running') { this.unlock(false); if (!this.ctx || this.ctx.state !== 'running') return; }
          const now = this.ctx.currentTime;
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = slip ? 'sawtooth' : 'sine';
          osc.frequency.setValueAtTime(slip ? 340 : 280, now);
          osc.frequency.exponentialRampToValueAtTime(slip ? 120 : 440, now + (slip ? 0.14 : 0.055));
          g.gain.setValueAtTime(0.0001, now);
          g.gain.linearRampToValueAtTime(slip ? 0.14 : 0.15, now + 0.008);
          g.gain.exponentialRampToValueAtTime(0.0001, now + (slip ? 0.15 : 0.065));
          osc.connect(g); g.connect(this.sfxGain);
          osc.start(now); osc.stop(now + (slip ? 0.16 : 0.07));
        }

        playCardSlap(power = 0.8) {
          if (!settings.sfx || !(Number(settings.volume) > 0)) return; if (!this.ctx || this.ctx.state !== 'running') { this.unlock(false); if (!this.ctx || this.ctx.state !== 'running') return; }
          const now = this.ctx.currentTime;
          const len = Math.floor(this.ctx.sampleRate * 0.09);
          const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
          const ch = buf.getChannelData(0);
          for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.2);
          const src = this.ctx.createBufferSource(); src.buffer = buf;
          const bp = this.ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 900 + power * 700; bp.Q.value = 0.9;
          const g = this.ctx.createGain(); g.gain.value = 0.25 + power * 0.22;
          src.connect(bp); bp.connect(g); g.connect(this.sfxGain); src.start(now);
        }

        // Tactile cardstock friction & shuffle riffle for Kartu Remi
        playCardSlide(mode = 'select', count = 1) {
          if (!settings.sfx || !(Number(settings.volume) > 0)) return; if (!this.ctx || this.ctx.state !== 'running') { this.unlock(false); if (!this.ctx || this.ctx.state !== 'running') return; }
          const ctx = this.ctx;
          const now = ctx.currentTime;
          const swish = (t0, dur, f0, f1, amp) => {
            const len = Math.max(24, Math.floor(ctx.sampleRate * dur));
            const buf = ctx.createBuffer(1, len, ctx.sampleRate);
            const ch = buf.getChannelData(0);
            for (let i = 0; i < len; i++) {
              const p = i / len;
              const env = Math.sin(Math.min(1, p * 4) * Math.PI * 0.5) * Math.pow(1 - p, 1.5);
              ch[i] = (Math.random() * 2 - 1) * env;
            }
            const src = ctx.createBufferSource();
            src.buffer = buf;
            const bp = ctx.createBiquadFilter();
            bp.type = 'bandpass';
            bp.frequency.setValueAtTime(f0, t0);
            bp.frequency.exponentialRampToValueAtTime(Math.max(120, f1), t0 + dur);
            bp.Q.value = 1.35;
            const g = ctx.createGain();
            g.gain.setValueAtTime(0.0001, t0);
            g.gain.linearRampToValueAtTime(amp, t0 + Math.min(0.006, dur * 0.25));
            g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
            src.connect(bp); bp.connect(g); g.connect(this.sfxGain);
            src.start(t0);
          };

          if (mode === 'sort') {
            // Crisp multi-card riffle fan sweep when sorting hand
            const n = Math.min(6, Math.max(4, count || 5));
            for (let i = 0; i < n; i++) {
              swish(now + i * 0.026, 0.048, 2200 + i * 260, 3400 + i * 220, 0.14);
            }
          } else if (mode === 'draw') {
            // Smooth cardstock slide off the pile
            swish(now, 0.105, 1350, 2650, 0.21);
            this.playCardSlap(0.55);
          } else if (mode === 'meld') {
            // Sequential fan-down of 3+ melded cards on the table
            const n = Math.min(5, Math.max(3, count || 3));
            for (let i = 0; i < n; i++) {
              swish(now + i * 0.036, 0.065, 1100 + i * 180, 1950, 0.20);
            }
          } else if (mode === 'discard') {
            swish(now, 0.085, 1850, 980, 0.23);
            this.playCardSlap(0.95);
          } else {
            // Crisp single-card lift/flick in hand
            swish(now, 0.045, 2400, 3300, 0.14);
          }
        }

        // Dense melamine/bone domino tile knock on wooden tabletop for Kartu Domino
        playDominoKnock(intensity = 0.85, isBalak = false, isInvalid = false) {
          if (!settings.sfx || !(Number(settings.volume) > 0)) return; if (!this.ctx || this.ctx.state !== 'running') { this.unlock(false); if (!this.ctx || this.ctx.state !== 'running') return; }
          const ctx = this.ctx;
          const now = ctx.currentTime;
          if (isInvalid) {
            [0, 0.055].forEach((d, idx) => {
              const osc = ctx.createOscillator();
              const g = ctx.createGain();
              osc.type = 'triangle';
              osc.frequency.setValueAtTime(idx === 0 ? 310 : 250, now + d);
              osc.frequency.exponentialRampToValueAtTime(125, now + d + 0.042);
              g.gain.setValueAtTime(0.0001, now + d);
              g.gain.linearRampToValueAtTime(0.16, now + d + 0.003);
              g.gain.exponentialRampToValueAtTime(0.0001, now + d + 0.048);
              osc.connect(g); g.connect(this.sfxGain);
              osc.start(now + d); osc.stop(now + d + 0.055);
            });
            return;
          }

          const amp = Math.min(1.2, Math.max(0.22, intensity));
          const hits = isBalak ? [0, 0.044] : [0];
          hits.forEach((delay, idx) => {
            const t0 = now + delay;
            const scale = idx === 0 ? 1.0 : 0.72;
            // 1. Hollow wooden tabletop thump
            const wood = ctx.createOscillator();
            const wg = ctx.createGain();
            wood.type = 'triangle';
            wood.frequency.setValueAtTime((245 + Math.random() * 35) * (idx === 0 ? 1 : 1.08), t0);
            wood.frequency.exponentialRampToValueAtTime(76, t0 + 0.058);
            wg.gain.setValueAtTime(0.0001, t0);
            wg.gain.linearRampToValueAtTime(0.28 * amp * scale, t0 + 0.0025);
            wg.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.068);
            wood.connect(wg); wg.connect(this.sfxGain);
            wood.start(t0); wood.stop(t0 + 0.075);

            // 2. Crisp bone/acrylic tile-to-tile clack transient
            const bone = ctx.createOscillator();
            const bg = ctx.createGain();
            bone.type = 'sine';
            bone.frequency.setValueAtTime((1680 + Math.random() * 240) * (isBalak ? 1.12 : 1.0), t0);
            bone.frequency.exponentialRampToValueAtTime(640, t0 + 0.024);
            bg.gain.setValueAtTime(0.0001, t0);
            bg.gain.linearRampToValueAtTime(0.20 * amp * scale, t0 + 0.0015);
            bg.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.028);
            bone.connect(bg); bg.connect(this.sfxGain);
            bone.start(t0); bone.stop(t0 + 0.034);
          });
        }

        // Velocity-sensitive tin/zinc disc drop + secondary micro-rattle bounce for Tutup Lingkaran
        playTinCoinBounce(speed = 1.0, isSecondary = false) {
          if (!settings.sfx || !(Number(settings.volume) > 0)) return; if (!this.ctx || this.ctx.state !== 'running') { this.unlock(false); if (!this.ctx || this.ctx.state !== 'running') return; }
          const ctx = this.ctx;
          const now = ctx.currentTime;
          const sp = Math.max(0.3, Math.min(1.4, speed));
          const amp = (isSecondary ? 0.36 : 1.0) * Math.min(1.15, 0.42 + sp * 0.55);
          const baseFreq = (isSecondary ? 1620 : 1380) + sp * 340 + (Math.random() - 0.5) * 90;

          // Metallic zinc/tin harmonics
          [
            { mult: 1.0,  type: 'triangle', gain: 0.22, dec: isSecondary ? 0.042 : 0.072 },
            { mult: 2.14, type: 'sine',     gain: 0.14, dec: isSecondary ? 0.032 : 0.056 },
            { mult: 3.42, type: 'sine',     gain: 0.07, dec: isSecondary ? 0.022 : 0.038 }
          ].forEach((m) => {
            const osc = ctx.createOscillator();
            const g = ctx.createGain();
            osc.type = m.type;
            osc.frequency.setValueAtTime(baseFreq * m.mult, now);
            osc.frequency.exponentialRampToValueAtTime(baseFreq * m.mult * 0.78, now + m.dec);
            g.gain.setValueAtTime(0.0001, now);
            g.gain.linearRampToValueAtTime(m.gain * amp, now + 0.002);
            g.gain.exponentialRampToValueAtTime(0.0001, now + m.dec);
            osc.connect(g); g.connect(this.sfxGain);
            osc.start(now); osc.stop(now + m.dec + 0.01);
          });

          // Warm board mat thud underneath the tin disc
          if (!isSecondary) {
            const mat = ctx.createOscillator();
            const mg = ctx.createGain();
            mat.type = 'sine';
            mat.frequency.setValueAtTime(210 + sp * 55, now);
            mat.frequency.exponentialRampToValueAtTime(68, now + 0.05);
            mg.gain.setValueAtTime(0.0001, now);
            mg.gain.linearRampToValueAtTime(0.18 * amp, now + 0.003);
            mg.gain.exponentialRampToValueAtTime(0.0001, now + 0.058);
            mat.connect(mg); mg.connect(this.sfxGain);
            mat.start(now); mat.stop(now + 0.065);
          }
        }

        playGachaSfx(kind, a = 0.5, b = 1.0) {
          if (!settings.sfx) return;
          this.unlock();
          if (!this.ctx) return;
          const ctx = this.ctx;
          if (ctx.state !== 'running') ctx.resume().catch(() => {});
          const t = ctx.currentTime;
          const tone = (f0, f1, dur, gain, type = 'triangle', delay = 0) => {
            const osc = ctx.createOscillator();
            const g = ctx.createGain();
            osc.type = type;
            osc.frequency.setValueAtTime(Math.max(45, f0), t + delay);
            if (f1 > 0) osc.frequency.exponentialRampToValueAtTime(Math.max(45, f1), t + delay + dur);
            g.gain.setValueAtTime(0.0001, t + delay);
            g.gain.linearRampToValueAtTime(gain, t + delay + 0.007);
            g.gain.exponentialRampToValueAtTime(0.0001, t + delay + dur);
            osc.connect(g);
            g.connect(this.masterGain || ctx.destination);
            osc.start(t + delay);
            osc.stop(t + delay + dur + 0.015);
          };
          const noise = (dur, f0, f1, gain, type = 'bandpass', delay = 0) => {
            if (!this._noiseBuf) this._initNoiseBuf();
            if (!this._noiseBuf) return;
            const src = ctx.createBufferSource();
            src.buffer = this._noiseBuf;
            const flt = ctx.createBiquadFilter();
            flt.type = type;
            flt.frequency.setValueAtTime(f0, t + delay);
            if (f1 > 0) flt.frequency.exponentialRampToValueAtTime(f1, t + delay + dur);
            flt.Q.value = 1.1;
            const g = ctx.createGain();
            g.gain.setValueAtTime(0.0001, t + delay);
            g.gain.linearRampToValueAtTime(gain, t + delay + 0.008);
            g.gain.exponentialRampToValueAtTime(0.0001, t + delay + dur);
            src.connect(flt);
            flt.connect(g);
            g.connect(this.masterGain || ctx.destination);
            src.start(t + delay);
            src.stop(t + delay + dur + 0.015);
          };

          const k = String(kind || '');
          if (k === 'tick') {
            const p = Number(a) || 0.5;
            tone(880 + p * 960, 520 + p * 420, 0.045, 0.32, 'triangle', 0);
            noise(0.025, 2800, 1400, 0.16, 'bandpass', 0);
          } else if (k === 'click') {
            const pitch = Number(a) || 440;
            tone(pitch, pitch * 0.44, 0.055, 0.30, 'triangle', 0);
          } else if (k === 'flip') {
            const on = Number(a) > 0;
            tone(on ? 540 : 390, on ? 310 : 210, 0.07, 0.36, 'square', 0);
            noise(0.065, 3400, 1400, 0.28, 'highpass', 0);
            tone(on ? 840 : 580, on ? 560 : 400, 0.095, 0.28, 'triangle', 0.055);
          } else if (k === 'spring' || k.startsWith('plunger:twang')) {
            const idx = k === 'plunger:twang1' ? 0.25 : (k === 'plunger:twang2' ? 0.6 : (k === 'plunger:twang3' ? 0.95 : (Number(a) || 0.6)));
            const f = 190 + idx * 360;
            tone(f, f * 2.6, 0.34, 0.42, 'triangle', 0);
            tone(f * 1.5, f * 3.3, 0.26, 0.24, 'sine', 0.025);
            noise(0.24 + idx * 0.16, 480, 4800, 0.26, 'bandpass', 0);
          } else if (k.startsWith('plunger:tension')) {
            const step = Number(k.replace('plunger:tension', '')) || 1;
            const base = 380 + step * 125;
            tone(base, base * 0.60, 0.052, 0.34, 'triangle', 0);
            tone(base * 1.85, base * 1.15, 0.036, 0.18, 'square', 0.008);
          } else if (k === 'plunger:overcharge') {
            tone(700, 1340, 0.15, 0.34, 'sawtooth', 0);
            tone(1020, 1640, 0.17, 0.24, 'sine', 0.03);
          } else if (k === 'roll') {
            const lv = Math.max(0.1, Math.min(1, Number(a) || 0.5));
            tone(220 + lv * 260, 180 + lv * 220, 0.05, 0.14 * lv, 'triangle', 0);
            noise(0.055, 900 + lv * 1800, 700 + lv * 1400, 0.12 * lv, 'bandpass', 0);
          } else if (k === 'plunger:cupLand' || k === 'thump') {
            tone(210, 56, 0.20, 0.45, 'sine', 0);
            noise(0.09, 1000, 220, 0.25, 'lowpass', 0);
          } else if (k === 'plunger:rollback' || k === 'plunger:reload') {
            tone(460, 210, 0.11, 0.30, 'triangle', 0);
          } else if (k === 'plunger:rattle') {
            tone(640, 420, 0.048, 0.26, 'square', 0);
            tone(760, 480, 0.048, 0.24, 'square', 0.055);
          } else if (k === 'pop' || k.startsWith('plunger:pop')) {
            const tier = Number(k.replace('plunger:pop', '')) || Number(a) || 3;
            const base = 260 + tier * 68;
            tone(base * 0.72, base * 1.95, 0.14, 0.42, 'sine', 0);
            noise(0.08, 1800, 4600, 0.22, 'bandpass', 0.01);
          } else if (k === 'bonk') {
            tone(340, 115, 0.11, 0.34, 'triangle', 0);
          } else if (k === 'whoosh') {
            noise(Number(a) || 0.35, 420, 5000, 0.26, 'bandpass', 0);
          } else if (k === 'burst') {
            const tier = Number(a) || 3;
            tone(160, 48, 0.22, 0.38, 'sine', 0);
            noise(0.30, 500, 5200, 0.24, 'bandpass', 0);
            [523.25, 659.25, 783.99, 1046.5, 1318.5].slice(0, Math.min(5, 2 + tier)).forEach((f, i) => {
              tone(f, 0.26, 0.16, 'sine', 0.03 + i * 0.04);
            });
          } else if (k === 'chime') {
            [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
              tone(f, 0.34, 0.22, 'sine', i * 0.055);
            });
          }
        }

        playCarromClack(power = 0.7) {
          if (!settings.sfx || !(Number(settings.volume) > 0)) return; if (!this.ctx || this.ctx.state !== 'running') { this.unlock(false); if (!this.ctx || this.ctx.state !== 'running') return; }
          const now = this.ctx.currentTime;
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(1120 + power * 480, now);
          osc.frequency.exponentialRampToValueAtTime(340, now + 0.045);
          g.gain.setValueAtTime(0.0001, now);
          g.gain.linearRampToValueAtTime(0.14 + power * 0.16, now + 0.004);
          g.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
          osc.connect(g); g.connect(this.sfxGain); osc.start(now); osc.stop(now + 0.06);
        }

        playSlingshotTwang(power = 0.7) {
          if (!settings.sfx || !(Number(settings.volume) > 0)) return; if (!this.ctx || this.ctx.state !== 'running') { this.unlock(false); if (!this.ctx || this.ctx.state !== 'running') return; }
          const now = this.ctx.currentTime;
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(175 + power * 90, now);
          osc.frequency.exponentialRampToValueAtTime(88, now + 0.14);
          const lp = this.ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 820;
          g.gain.setValueAtTime(0.0001, now);
          g.gain.linearRampToValueAtTime(0.18, now + 0.01);
          g.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);
          osc.connect(lp); lp.connect(g); g.connect(this.sfxGain); osc.start(now); osc.stop(now + 0.16);
        }

        playBekelBounce() {
          if (!settings.sfx || !(Number(settings.volume) > 0)) return; if (!this.ctx || this.ctx.state !== 'running') { this.unlock(false); if (!this.ctx || this.ctx.state !== 'running') return; }
          const now = this.ctx.currentTime;
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(240, now);
          osc.frequency.exponentialRampToValueAtTime(520, now + 0.08);
          g.gain.setValueAtTime(0.0001, now);
          g.gain.linearRampToValueAtTime(0.22, now + 0.008);
          g.gain.exponentialRampToValueAtTime(0.0001, now + 0.10);
          osc.connect(g); g.connect(this.sfxGain); osc.start(now); osc.stop(now + 0.11);
        }

        playBellDing() {
          if (!settings.sfx || !(Number(settings.volume) > 0)) return; if (!this.ctx || this.ctx.state !== 'running') { this.unlock(false); if (!this.ctx || this.ctx.state !== 'running') return; }
          const now = this.ctx.currentTime;
          [1320, 2640, 3960].forEach((freq, idx) => {
            const osc = this.ctx.createOscillator(), g = this.ctx.createGain();
            osc.type = 'sine'; osc.frequency.setValueAtTime(freq, now);
            g.gain.setValueAtTime(0.0001, now);
            g.gain.linearRampToValueAtTime(0.20 / (idx + 1), now + 0.006);
            g.gain.exponentialRampToValueAtTime(0.0001, now + 0.72);
            osc.connect(g); g.connect(this.sfxGain); osc.start(now); osc.stop(now + 0.75);
          });
        }

        playBalloonPop() {
          if (!settings.sfx || !(Number(settings.volume) > 0)) return; if (!this.ctx || this.ctx.state !== 'running') { this.unlock(false); if (!this.ctx || this.ctx.state !== 'running') return; }
          const now = this.ctx.currentTime;
          const len = Math.floor(this.ctx.sampleRate * 0.06);
          const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
          const ch = buf.getChannelData(0);
          for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.8);
          const s = this.ctx.createBufferSource(); s.buffer = buf;
          const hp = this.ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 1100;
          const g = this.ctx.createGain(); g.gain.value = 0.34;
          s.connect(hp); hp.connect(g); g.connect(this.sfxGain); s.start(now);
        }

        playCoinClink(high = false) {
          if (!settings.sfx || !(Number(settings.volume) > 0)) return; if (!this.ctx || this.ctx.state !== 'running') { this.unlock(false); if (!this.ctx || this.ctx.state !== 'running') return; }
          const now = this.ctx.currentTime;
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = 'sine';
          const base = high ? 2450 : 1780;
          osc.frequency.setValueAtTime(base + Math.random() * 240, now);
          osc.frequency.exponentialRampToValueAtTime(base * 0.85, now + 0.09);
          g.gain.setValueAtTime(0.0001, now);
          g.gain.linearRampToValueAtTime(0.14, now + 0.004);
          g.gain.exponentialRampToValueAtTime(0.0001, now + 0.10);
          osc.connect(g); g.connect(this.sfxGain); osc.start(now); osc.stop(now + 0.11);
        }

        playTamiyaCrash() {
          if (!settings.sfx || !(Number(settings.volume) > 0)) return; if (!this.ctx || this.ctx.state !== 'running') { this.unlock(false); if (!this.ctx || this.ctx.state !== 'running') return; }
          const now = this.ctx.currentTime;
          const len = Math.floor(this.ctx.sampleRate * 0.18);
          const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
          const ch = buf.getChannelData(0);
          for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 1.3);
          const src = this.ctx.createBufferSource(); src.buffer = buf;
          const bp = this.ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 650; bp.Q.value = 0.7;
          const g = this.ctx.createGain(); g.gain.value = 0.32;
          src.connect(bp); bp.connect(g); g.connect(this.sfxGain); src.start(now);
        }

        playCorkPop(hit = true) {
          if (!settings.sfx || !(Number(settings.volume) > 0)) return; if (!this.ctx || this.ctx.state !== 'running') { this.unlock(false); if (!this.ctx || this.ctx.state !== 'running') return; }
          const now = this.ctx.currentTime;
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(hit ? 380 : 210, now);
          osc.frequency.exponentialRampToValueAtTime(hit ? 720 : 95, now + 0.075);
          g.gain.setValueAtTime(0.0001, now);
          g.gain.linearRampToValueAtTime(0.24, now + 0.008);
          g.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
          osc.connect(g); g.connect(this.sfxGain); osc.start(now); osc.stop(now + 0.1);
        }

        playEnd(isVictory) {
          if (isVictory) { gnCelebrate(); } else { gnShake(5, 0.14); }
          if (!settings.sfx || !(Number(settings.volume) > 0)) return; if (!this.ctx || this.ctx.state !== 'running') { this.unlock(false); if (!this.ctx || this.ctx.state !== 'running') return; }
          const now = this.ctx.currentTime;
          const notes = isVictory ? [523.25, 659.25, 783.99, 1046.5] : [440, 392, 329.63];
          notes.forEach((freq, idx) => {
            const t0 = now + idx * 0.11;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, t0);
            gain.gain.setValueAtTime(0.0001, t0);
            gain.gain.linearRampToValueAtTime(0.11, t0 + 0.015);
            gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.42);
            osc.connect(gain);
            gain.connect(this.sfxGain);
            osc.start(t0);
            osc.stop(t0 + 0.44);
          });
        }

        // v183: Run an SFX callback immediately if AudioContext is running, or as soon as an in-flight resume() resolves
        _withRunningCtx(fn, maxWaitMs = 420) {
          if (!settings.sfx || !(Number(settings.volume) > 0)) return false;
          if (!this.ctx || this.ctx.state === 'closed') this.unlock(false);
          if (!this.ctx) return false;
          if (this.ctx.state === 'running') {
            try { fn(this.ctx); } catch (_) {}
            return true;
          }
          const startAt = Date.now();
          try {
            const p = this.ctx.resume();
            if (p && typeof p.then === 'function') {
              p.then(() => {
                if (!this.ctx || this.ctx.state !== 'running') return;
                if (Date.now() - startAt > maxWaitMs) return;
                if (!settings.sfx || !(Number(settings.volume) > 0)) return;
                try { fn(this.ctx); } catch (_) {}
              }).catch(() => {});
            }
          } catch (_) {}
          return false;
        }

        // v183: Warm book-open + nostalgic toy power-on shimmer at start of loading
        playSplashStart() {
          this._withRunningCtx((ctx) => {
            const now = ctx.currentTime;
            if (this._noiseBuf) {
              const src = ctx.createBufferSource();
              src.buffer = this._noiseBuf;
              const bp = ctx.createBiquadFilter();
              bp.type = 'bandpass';
              bp.Q.value = 1.6;
              bp.frequency.setValueAtTime(360, now);
              bp.frequency.exponentialRampToValueAtTime(1180, now + 0.14);
              const ng = ctx.createGain();
              ng.gain.setValueAtTime(0.0001, now);
              ng.gain.linearRampToValueAtTime(0.09, now + 0.03);
              ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
              src.connect(bp); bp.connect(ng); ng.connect(this.sfxGain);
              src.start(now); src.stop(now + 0.17);
            }
            [392.0, 523.25].forEach((freq, i) => {
              const t0 = now + i * 0.055;
              const osc = ctx.createOscillator();
              const g = ctx.createGain();
              osc.type = 'triangle';
              osc.frequency.setValueAtTime(freq, t0);
              g.gain.setValueAtTime(0.0001, t0);
              g.gain.linearRampToValueAtTime(0.095, t0 + 0.012);
              g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.24);
              osc.connect(g); g.connect(this.sfxGain);
              osc.start(t0); osc.stop(t0 + 0.26);
            });
          }, 260);
        }

        // v214: Crisp ascending wooden-marimba + tactile tick synced with splash loading progress (8% - 98%)
        playSplashTick(step = 0) {
          this._withRunningCtx((ctx) => {
            const notes = [440.0, 493.88, 523.25, 587.33, 659.25, 783.99, 880.0, 987.77, 1046.5, 1318.51];
            const idx = Math.max(0, Math.min(notes.length - 1, Number(step) || 0));
            const freq = notes[idx];
            const now = ctx.currentTime;
            const peak = 0.165 + idx * 0.011;

            // Warm marimba body
            const osc = ctx.createOscillator();
            const g = ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq * 0.988, now);
            osc.frequency.exponentialRampToValueAtTime(freq * 1.005, now + 0.028);
            g.gain.setValueAtTime(0.0001, now);
            g.gain.linearRampToValueAtTime(peak, now + 0.006);
            g.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
            osc.connect(g); g.connect(this.sfxGain);
            osc.start(now); osc.stop(now + 0.18);

            // Bright bell harmonic overtone
            const shim = ctx.createOscillator();
            const sg = ctx.createGain();
            shim.type = 'sine';
            shim.frequency.setValueAtTime(freq * 2, now);
            sg.gain.setValueAtTime(0.0001, now);
            sg.gain.linearRampToValueAtTime(peak * 0.38, now + 0.004);
            sg.gain.exponentialRampToValueAtTime(0.0001, now + 0.095);
            shim.connect(sg); sg.connect(this.sfxGain);
            shim.start(now); shim.stop(now + 0.11);

            // Crisp mechanical loading tick click
            if (this._noiseBuf) {
              const clk = ctx.createBufferSource();
              clk.buffer = this._noiseBuf;
              const hp = ctx.createBiquadFilter();
              hp.type = 'bandpass';
              hp.frequency.setValueAtTime(1950 + idx * 150, now);
              hp.Q.value = 2.6;
              const cg = ctx.createGain();
              cg.gain.setValueAtTime(0.0001, now);
              cg.gain.linearRampToValueAtTime(0.11, now + 0.0025);
              cg.gain.exponentialRampToValueAtTime(0.0001, now + 0.026);
              clk.connect(hp); hp.connect(cg); cg.connect(this.sfxGain);
              clk.start(now); clk.stop(now + 0.032);
            }
          }, 220);
        }

        // v183: Opening splash -> Hub transition (crisp scrapbook page-flip whoosh + nostalgic startup chime)
        playSplashToMenu() {
          return this._withRunningCtx((ctx) => {
            const now = ctx.currentTime;

            if (this._noiseBuf) {
              const src = ctx.createBufferSource();
              src.buffer = this._noiseBuf;
              const bp = ctx.createBiquadFilter();
              bp.type = 'bandpass';
              bp.Q.value = 1.25;
              bp.frequency.setValueAtTime(420, now);
              bp.frequency.exponentialRampToValueAtTime(1650, now + 0.15);
              bp.frequency.exponentialRampToValueAtTime(720, now + 0.24);
              const ng = ctx.createGain();
              ng.gain.setValueAtTime(0.0001, now);
              ng.gain.linearRampToValueAtTime(0.14, now + 0.04);
              ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
              src.connect(bp); bp.connect(ng); ng.connect(this.sfxGain);
              src.start(now); src.stop(now + 0.25);
            }

            const chord = [523.25, 659.25, 783.99, 987.77, 1046.5];
            chord.forEach((freq, i) => {
              const t0 = now + 0.02 + i * 0.042;
              const osc = ctx.createOscillator();
              const g = ctx.createGain();
              osc.type = i % 2 === 0 ? 'triangle' : 'sine';
              osc.frequency.setValueAtTime(freq, t0);
              const amp = i === chord.length - 1 ? 0.12 : 0.092;
              g.gain.setValueAtTime(0.0001, t0);
              g.gain.linearRampToValueAtTime(amp, t0 + 0.012);
              g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.56);
              osc.connect(g); g.connect(this.sfxGain);
              osc.start(t0); osc.stop(t0 + 0.58);
            });
          }, 500);
        }

        // v214: Crisp card-deal / Polaroid riffle SFX synced to triggerHubPolaroidStagger()
        playPolaroidCascade(cardCount = 16, startDelaySec = 0.04) {
          const visibleHits = Math.max(5, Math.min(12, Math.ceil((Number(cardCount) || 12) * 0.55)));
          return this._withRunningCtx((ctx) => {
            const now = ctx.currentTime + Math.max(0, Number(startDelaySec) || 0);

            for (let i = 0; i < visibleHits; i++) {
              const t0 = now + i * 0.042;
              const prog = i / Math.max(1, visibleHits - 1);

              // 1) Crisp cardstock deal/flick swish (like dealing playing cards / Polaroids onto a desk)
              if (this._noiseBuf) {
                const fl = ctx.createBufferSource();
                fl.buffer = this._noiseBuf;
                const bp = ctx.createBiquadFilter();
                bp.type = 'bandpass';
                bp.frequency.setValueAtTime(1400 + i * 130, t0);
                bp.frequency.exponentialRampToValueAtTime(2850 + i * 90, t0 + 0.032);
                bp.Q.value = 1.45;
                const fg = ctx.createGain();
                const snapAmp = 0.24 * (1 - prog * 0.22);
                fg.gain.setValueAtTime(0.0001, t0);
                fg.gain.linearRampToValueAtTime(snapAmp, t0 + 0.0035);
                fg.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.044);
                fl.connect(bp); bp.connect(fg); fg.connect(this.sfxGain);
                fl.start(t0); fl.stop(t0 + 0.05);
              }

              // 2) Tactile papery card-land tap on wood/table
              const tap = ctx.createOscillator();
              const tg = ctx.createGain();
              tap.type = 'triangle';
              tap.frequency.setValueAtTime(240 + i * 14, t0);
              tap.frequency.exponentialRampToValueAtTime(92, t0 + 0.028);
              const tapAmp = 0.13 * (1 - prog * 0.2);
              tg.gain.setValueAtTime(0.0001, t0);
              tg.gain.linearRampToValueAtTime(tapAmp, t0 + 0.0025);
              tg.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.032);
              tap.connect(tg); tg.connect(this.sfxGain);
              tap.start(t0); tap.stop(t0 + 0.036);
            }
          }, 500);
        }

        // v178: Soft page-slide whoosh + subtle tonal slide when navigating between menus
        playMenuTransition(dir = 'fwd') {
          if (!settings.sfx || !(Number(settings.volume) > 0)) return;
          if (!this.ctx || this.ctx.state !== 'running') {
            this.unlock(false);
            if (!this.ctx || this.ctx.state !== 'running') return;
          }
          const nowMs = Date.now();
          if (this._lastMenuSfxAt && nowMs - this._lastMenuSfxAt < 65) return;
          this._lastMenuSfxAt = nowMs;
          try {
            const now = this.ctx.currentTime;
            const isFwd = dir !== 'back';

            if (this._noiseBuf) {
              const src = this.ctx.createBufferSource();
              src.buffer = this._noiseBuf;
              const bp = this.ctx.createBiquadFilter();
              bp.type = 'bandpass';
              bp.Q.value = 1.4;
              bp.frequency.setValueAtTime(isFwd ? 520 : 1180, now);
              bp.frequency.exponentialRampToValueAtTime(isFwd ? 1320 : 480, now + 0.105);
              const ng = this.ctx.createGain();
              ng.gain.setValueAtTime(0.0001, now);
              ng.gain.linearRampToValueAtTime(0.068, now + 0.022);
              ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.115);
              src.connect(bp);
              bp.connect(ng);
              ng.connect(this.sfxGain);
              src.start(now);
              src.stop(now + 0.12);
            }

            const osc = this.ctx.createOscillator();
            const g = this.ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(isFwd ? 440 : 554.37, now);
            osc.frequency.exponentialRampToValueAtTime(isFwd ? 587.33 : 392.0, now + 0.085);
            g.gain.setValueAtTime(0.0001, now);
            g.gain.linearRampToValueAtTime(0.052, now + 0.01);
            g.gain.exponentialRampToValueAtTime(0.0001, now + 0.10);
            osc.connect(g);
            g.connect(this.sfxGain);
            osc.start(now);
            osc.stop(now + 0.11);
          } catch (_) {}
        }
      }

      const sound = new SoundEngine();
      window.sound = sound;
      (function bindGlobalAudioRecovery() {
        const wake = () => {
          try {
            if (sound._isAudioMutedByUser()) return;
            sound.unlock(true);
            if (typeof kuraAc !== 'undefined' && kuraAc && kuraAc.state !== 'running' && kuraAc.state !== 'closed') {
              kuraAc.resume().catch(() => {});
            }
          } catch (_) {}
        };
        ['pointerdown', 'touchstart', 'click', 'keydown'].forEach((ev) => {
          window.addEventListener(ev, wake, { capture: true, passive: true });
        });
        window.addEventListener('pageshow', () => setTimeout(() => sound.recoverFromBackground(), 60));
        window.addEventListener('focus', () => setTimeout(() => sound.recoverFromBackground(), 60));
      })();
      // v43: every button press gets a tap sound (skips buttons that already played one)
      document.addEventListener('click', (ev) => {
        try {
          if (ev.target && ev.target.closest && ev.target.closest('[data-gn-haptic]')) return;
          const el = ev.target && ev.target.closest && ev.target.closest('button, [role="button"], [role="tab"], [role="radio"], a[href], .btn, .tile, summary, label[for], input[type="checkbox"], input[type="range"]');
          if (!el || el.disabled || el.getAttribute('aria-disabled') === 'true') return;
          sound.unlock();
          setTimeout(() => { if (performance.now() - (sound._tapAt || 0) > 140) sound.playUiTap(); }, 0);
        } catch (_) {}
      }, true);

      // iOS Safari has no Vibration API; on iOS 18+ toggling a native <input switch> plays a haptic tick
      let gnHapticLabel = null;
      function gnIosHaptic(times) {
        try {
          if (!gnHapticLabel) {
            gnHapticLabel = document.createElement('label');
            gnHapticLabel.setAttribute('aria-hidden', 'true'); gnHapticLabel.dataset.gnHaptic = '1';
            gnHapticLabel.style.cssText = 'position:fixed;left:-9999px;top:0;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none';
            const inp = document.createElement('input'); inp.type = 'checkbox'; inp.setAttribute('switch', ''); inp.tabIndex = -1;
            gnHapticLabel.appendChild(inp); document.body.appendChild(gnHapticLabel);
          }
          for (let i = 0; i < Math.min(3, times || 1); i++) setTimeout(() => gnHapticLabel && gnHapticLabel.click(), i * 70);
        } catch (_) {}
      }
      function doVibrate(pattern) {
        if (!settings.vibration) return;
        if (navigator.vibrate) {
          try { navigator.vibrate(pattern); } catch (_) {}
        } else {
          gnIosHaptic(Array.isArray(pattern) ? Math.ceil(pattern.length / 2) : 1);
        }
      }

      /* =====================================================================
         6. VIEW ROUTER, HUB, LEVEL SELECT & SETTINGS UI
         ===================================================================== */
      const views = {
        splash: document.getElementById('view-splash'),
        hub: document.getElementById('view-hub'),
        levels: document.getElementById('view-levels'),
        settings: document.getElementById('view-settings'),
        capsuleMenu: document.getElementById('view-capsule'),
        game: document.getElementById('view-game'),
        congklakMenu: document.getElementById('view-congklak-menu'),
        congklak: document.getElementById('view-congklak'),
        gasingMenu: document.getElementById('view-gasing-menu'),
        gasing: document.getElementById('view-gasing'),
        buayaMenu: document.getElementById('view-buaya-menu'),
        buaya: document.getElementById('view-buaya'),
        hockeyMenu: document.getElementById('view-hockey-menu'),
        hockey: document.getElementById('view-hockey'),
        kalengMenu: document.getElementById('view-kaleng-menu'),
        kaleng: document.getElementById('view-kaleng'),
        gelangMenu: document.getElementById('view-gelang-menu'),
        gelang: document.getElementById('view-gelang'),
        botolMenu: document.getElementById('view-botol-menu'),
        botol: document.getElementById('view-botol'),
        wadahMenu: document.getElementById('view-wadah-menu'),
        wadah: document.getElementById('view-wadah'),
        tutupMenu: document.getElementById('view-tutup-menu'),
        tutup: document.getElementById('view-tutup'),
        airMenu: document.getElementById('view-air-menu'),
        air: document.getElementById('view-air'),
        layanganMenu: document.getElementById('view-layangan-menu'),
        layangan: document.getElementById('view-layangan'),
        karungMenu: document.getElementById('view-karung-menu'),
        karung: document.getElementById('view-karung'),
        bebekMenu: document.getElementById('view-bebek-menu'),
        bebek: document.getElementById('view-bebek'),
        karambolMenu: document.getElementById('view-karambol-menu'),
        karambol: document.getElementById('view-karambol'),
        gimbotMenu: document.getElementById('view-gimbot-menu'),
        gimbot: document.getElementById('view-gimbot'),
        ulartanggaMenu: document.getElementById('view-ulartangga-menu'),
        ulartangga: document.getElementById('view-ulartangga'),
        sosMenu: document.getElementById('view-sos-menu'),
        sos: document.getElementById('view-sos'),
        beybladeMenu: document.getElementById('view-beyblade-menu'),
        beyblade: document.getElementById('view-beyblade'),
        billiardMenu: document.getElementById('view-billiard-menu'),
        billiard: document.getElementById('view-billiard'),
        remiMenu: document.getElementById('view-remi-menu'),
        remi: document.getElementById('view-remi'),
        dominoMenu: document.getElementById('view-domino-menu'),
        domino: document.getElementById('view-domino'),
        gearclashMenu: document.getElementById('view-gearclash-menu'),
        gearclash: document.getElementById('view-gearclash'),
        caturMenu: document.getElementById('view-catur-menu'),
        catur: document.getElementById('view-catur')
      };
      let currentGameId = 'kelereng';

      let activeView = 'splash';
      let settingsReturnView = 'hub';
      let activeChapter = 0;

      let toastTimer = null;
      function showToast(msg, ms = 2000) {
        const el = document.getElementById('toast');
        if (!el) return;
        let out = msg;
        if (typeof settings !== 'undefined' && settings.lang === 'en' && typeof out === 'string' && typeof gnEnTr === 'function') {
          const tr = gnEnTr(out);
          if (tr != null) out = tr;
        }
        el.textContent = out;
        el.classList.add('show');
        if (typeof window.__gnTriggerToastFx === 'function') window.__gnTriggerToastFx(el);
        if (toastTimer) clearTimeout(toastTimer);
        toastTimer = setTimeout(() => el.classList.remove('show'), ms);
      }
      window.showToast = showToast;


      /* Universal Live Safe-Area Bounds Helper (Zero HUD / Chip / Button Overlap!) */
      let _gnSafeProbeEl = null;
      function gnGetEnvSafeBottom() {
        try {
          if (!_gnSafeProbeEl && document.body) {
            _gnSafeProbeEl = document.createElement('div');
            _gnSafeProbeEl.style.cssText = 'position:fixed;bottom:0;left:0;width:0;height:env(safe-area-inset-bottom,0px);pointer-events:none;visibility:hidden;z-index:-1;';
            document.body.appendChild(_gnSafeProbeEl);
          }
          return _gnSafeProbeEl ? Math.ceil(_gnSafeProbeEl.getBoundingClientRect().height || 0) : 0;
        } catch (_) { return 0; }
      }

      function gnSafeBounds(viewId, opts = {}) {
        const w = Math.max(1, window.innerWidth);
        const h = Math.max(1, window.innerHeight);
        const envBot = gnGetEnvSafeBottom();
        let top = opts.minTop || 84;
        let bot = Math.max(opts.minBot || 24, envBot + 10);
        const sec = document.getElementById(viewId);
        if (sec && !sec.classList.contains('hidden')) {
          const hud = sec.querySelector(':scope > div > .hud, :scope > .hud');
          if (hud) {
            const r = hud.getBoundingClientRect();
            if (r.height > 0 && r.bottom > 0 && r.bottom < h * 0.45) {
              top = Math.max(top, Math.ceil(r.bottom) + 8);
            }
          }
          for (const cid of ['hud-diff-chip', 'hud-timer-pill']) {
            const chip = document.getElementById(cid);
            if (chip && chip.classList.contains('show')) {
              const cr = chip.getBoundingClientRect();
              if (cr.height > 0 && cr.bottom > 0 && cr.bottom < h * 0.45) {
                top = Math.max(top, Math.ceil(cr.bottom) + 10);
              }
            }
          }
          const botSels = [
            '.ag-single-btn-bar',
            '.ar-pump-bar',
            '.km-slider-bar',
            '.cg-bottom-pill',
            '.gs-hint-pill:not(.fade)',
            '.rm-dock',
            '.dm-dock',
            '.aqua-pump-dock'
          ];
          const ignore = opts.ignoreBot || [];
          for (let i = 0; i < botSels.length; i++) {
            const sel = botSels[i];
            if (ignore.includes(sel)) continue;
            const el = sec.querySelector(sel);
            if (!el) continue;
            if (ignore.some((ig) => { try { return el.matches(ig); } catch (_) { return false; } })) continue;
            const r = el.getBoundingClientRect();
            if (r.height > 0 && r.top > h * 0.45 && r.top < h) {
              bot = Math.max(bot, Math.ceil(h - r.top) + 10);
            }
          }
        } else {
          const chip = document.getElementById('hud-diff-chip');
          if (chip && chip.classList.contains('show')) top = Math.max(top, 94);
        }
        return { top, bot, w, h, envBot };
      }


      // Post-layout multi-frame resize & ResizeObserver sync for all 24 games (prevents first-open canvas stretch!)
      function _gnTriggerActiveResize(viewName) {
        const v = viewName || activeView;
        if (!v) return;
        try {
          if (v === 'game' && typeof resize === 'function') resize();
          else if (v === 'congklak' && typeof cgResize === 'function') cgResize();
          else if (v === 'gasing' && typeof gsResize === 'function') gsResize();
          else if (v === 'buaya' && typeof byResize === 'function') byResize();
          else if (v === 'hockey' && typeof hkResize === 'function') hkResize();
          else if (v === 'kaleng' && typeof knResize === 'function') knResize();
          else if (v === 'gelang' && typeof glResize === 'function') glResize();
          else if (v === 'botol' && typeof btResize === 'function') btResize();
          else if (v === 'wadah' && typeof wdResize === 'function') wdResize();
          else if (v === 'tutup' && typeof ttResize === 'function') ttResize();
          else if (v === 'air' && typeof arResize === 'function') arResize();
          else if (v === 'layangan' && typeof lyResize === 'function') lyResize();
          else if (v === 'karung' && typeof krResize === 'function') krResize();
          else if (v === 'bebek' && typeof bbResize === 'function') bbResize();
          else if (v === 'karambol' && typeof kmResize === 'function') kmResize();
          else if (v === 'gimbot' && typeof gmResize === 'function') gmResize();
          else if (v === 'ulartangga' && typeof utResize === 'function') utResize();
          else if (v === 'sos' && typeof soResize === 'function') soResize();
          else if (v === 'beyblade' && typeof bxResize === 'function') bxResize();
          else if (v === 'billiard' && typeof bpResize === 'function') bpResize();
          else if (v === 'catur' && typeof ctResize === 'function') ctResize();
          else if (v === 'remi' && typeof rmResize === 'function') rmResize();
          else if (v === 'domino' && typeof dmResize === 'function') dmResize();
          else if (v === 'gearclash') v14Resize('gearclash');
        } catch (_) {}
      }
      window._gnScheduleViewLayoutSync = function (viewName) {
        const target = viewName || activeView;
        requestAnimationFrame(() => {
          if (activeView === target) _gnTriggerActiveResize(target);
          requestAnimationFrame(() => {
            if (activeView === target) _gnTriggerActiveResize(target);
          });
        });
        setTimeout(() => { if (activeView === target) _gnTriggerActiveResize(target); }, 90);
        setTimeout(() => { if (activeView === target) _gnTriggerActiveResize(target); }, 240);
      };
      if (typeof ResizeObserver === 'function') {
        const _gnViewRO = new ResizeObserver(() => {
          if (activeView && !['splash', 'hub', 'settings', 'levels'].includes(activeView) && !String(activeView).endsWith('Menu')) {
            _gnTriggerActiveResize(activeView);
          }
        });
        document.querySelectorAll('.view').forEach((sec) => _gnViewRO.observe(sec));
      }

      function showView(name) {
        const _reqGid = gnViewToGameId(name);
        if (_reqGid && !_gnIsGameReady(_reqGid)) {
          gnEnsureGame(_reqGid, () => showView(name));
          return;
        }
        activeView = name;
        if (typeof gnResizeFx === 'function') gnResizeFx();
        if (typeof window._syncHubRocketTop === 'function') window._syncHubRocketTop();
        if (typeof window._gnScheduleViewLayoutSync === 'function') window._gnScheduleViewLayoutSync(name);
        const _GAME_VIEWS = new Set([
          'game','congklak','gasing','buaya','hockey','kaleng','gelang','botol',
          'wadah','tutup','air','layangan','karung','bebek','karambol','gimbot',
          'ulartangga','sos','beyblade','billiard','catur','remi','domino','gearclash'
        ]);
        if (!_GAME_VIEWS.has(name)) {
          if (typeof gnTimerHide === 'function') gnTimerHide();
          if (typeof window.gnCoachForceDismiss === 'function') window.gnCoachForceDismiss({ keepPaused: true });
        }
        try { gnTrackView(name); } catch (_) {}
        if (typeof state !== 'undefined') { state.isDragging = false; state.pointerId = null; }
        if (typeof bk !== 'undefined') { bk.swiping = false; bk.pointerId = null; }
        if (typeof state !== 'undefined' && name !== 'game' && state.endTimer) { clearTimeout(state.endTimer); state.endTimer = null; }
        if (typeof gs !== 'undefined') { gs.isDragging = false; gs.pointerId = null; if (gs.p2Drag) { gs.p2Drag.active = false; gs.p2Drag.pointerId = null; } if (name !== 'gasing' && gs.endTimer) { clearTimeout(gs.endTimer); gs.endTimer = null; } }
        if (typeof cp !== 'undefined') { cp.dragPointerId = null; cp.moveLeft = false; cp.moveRight = false; }
        if (typeof pn !== 'undefined') { pn.swiping = false; pn.pointerId = null; }
        if (typeof kn !== 'undefined') { kn.swiping = false; kn.pointerId = null; }
        if (typeof gl !== 'undefined') { gl.swiping = false; gl.pointerId = null; }
        if (typeof bt !== 'undefined') { bt.dragging = false; bt.pointerId = null; }
        if (typeof wd !== 'undefined') { wd.swiping = false; wd.pointerId = null; }
        if (typeof tt !== 'undefined') { tt.dragging = false; tt.pointerId = null; }
        if (typeof ik !== 'undefined') { ik.dragging = false; ik.pointerId = null; }
        if (typeof ly !== 'undefined') { ly.holding = false; ly.pointerId = null; }
        if (typeof kr !== 'undefined') { kr.holding = false; kr.pointerId = null; }
        if (typeof yk !== 'undefined') { yk.holding = false; }
        if (typeof km !== 'undefined') { km.dragging = false; km.dragPtr = null; }
        if (typeof kt !== 'undefined') { kt.dragging = false; kt.dragPtr = null; }
        if (typeof tm !== 'undefined') { tm.gas = false; }
        if (typeof V14_ENGINES !== 'undefined') {
          Object.values(V14_ENGINES).forEach(eng => {
            if (eng.st) { eng.st.drag = false; eng.st.dragging = false; eng.st.holding = false; eng.st.lUp = false; eng.st.rUp = false; eng.st.tiltInput = 0; eng.st.dropping = false; eng.st.moveDir = 0; eng.st.holdDir = 0; eng.st.softDrop = false; if (eng.st.p1Drag) { eng.st.p1Drag.active = false; eng.st.p1Drag.ptr = null; } if (eng.st.p2Drag) { eng.st.p2Drag.active = false; eng.st.p2Drag.ptr = null; } }
          });
        }
        if (['gimbot','nokia','breaker','pinball','cyclone'].includes(name)) {
          requestAnimationFrame(() => v14Resize(name));
        } else if (name === 'air') {
          requestAnimationFrame(() => arResize());
        }
        const prevViewName = window._gnPrevViewName || 'splash';
        const rankOf = (v) => v === 'splash' ? 0 : (v === 'hub' ? 1 : (v === 'settings' || v === 'levels' || v.endsWith('Menu') ? 2 : 3));
        const dir = rankOf(name) >= rankOf(prevViewName) ? 'fwd' : 'back';
        window._gnPrevViewName = name;
        if (prevViewName !== name && prevViewName !== 'splash' && name !== 'splash') {
          try { sound.playMenuTransition(dir); } catch (_) {}
        }
        Object.entries(views).forEach(([k, el]) => {
          if (!el) return;
          if (k === name) {
            el.classList.remove('hidden', 'gn-hub-prewarm', 'v-enter-fwd', 'v-enter-back');
          } else {
            el.classList.add('hidden');
            el.classList.remove('gn-hub-prewarm', 'v-enter-fwd', 'v-enter-back');
          }
        });
        if (typeof updateHudDiffChip === 'function') updateHudDiffChip(name);
        if (typeof gnOnView === 'function') gnOnView(name);
        if (gnCapReadyFlag) gnCapOnView(name);
        if (name !== 'game') sound.updateRolling(0);
        if (name !== 'gasing') sound.updateGasingHum(0);
                if (name !== 'capit') sound.updateClawMotor(false);
        if (name === 'hub') renderHub();
        else if (name === 'levels') renderLevels();
        else if (name === 'settings') renderSettingsUI();
        else if (name === 'game') resize();
        else if (name === 'congklakMenu') renderCongklakMenu();
        else if (name === 'congklak') cgResize();
        else if (name === 'gasingMenu') renderGasingMenu();
        else if (name === 'gasing') gsResize();
        else if (name === 'buayaMenu') renderBuayaMenu();
        else if (name === 'buaya') byResize();
        else if (name === 'hockeyMenu') renderHockeyMenu();
        else if (name === 'hockey') hkResize();
        else if (name === 'kalengMenu') renderKalengMenu();
        else if (name === 'kaleng') knResize();
        else if (name === 'gelangMenu') renderGelangMenu();
        else if (name === 'gelang') glResize();
        else if (name === 'botolMenu') renderBotolMenu();
        else if (name === 'botol') btResize();
        else if (name === 'wadahMenu') renderWadahMenu();
        else if (name === 'wadah') wdResize();
        else if (name === 'tutupMenu') renderTutupMenu();
        else if (name === 'tutup') ttResize();
        else if (name === 'airMenu') renderAirMenu();
        else if (name === 'air') arResize();
        else if (name === 'layanganMenu') renderLayanganMenu();
        else if (name === 'layangan') lyResize();
        else if (name === 'karungMenu') renderKarungMenu();
        else if (name === 'karung') krResize();
        else if (name === 'bebekMenu') renderBebekMenu();
        else if (name === 'bebek') bbResize();
        else if (name === 'karambolMenu') renderKarambolMenu();
        else if (name === 'karambol') kmResize();
        else if (name === 'gearclashMenu') v14RenderMenu('gearclash');
        else if (name === 'gearclash') v14Resize('gearclash');
        else if (name === 'engklekMenu') v14RenderMenu('engklek');
        else if (name === 'engklek') v14Resize('engklek');
        else if (name === 'gobakMenu') v14RenderMenu('gobak');
        else if (name === 'gobak') v14Resize('gobak');
        else if (name === 'egrangMenu') v14RenderMenu('egrang');
        else if (name === 'egrang') v14Resize('egrang');
        else if (name === 'sendokMenu') v14RenderMenu('sendok');
        else if (name === 'sendok') v14Resize('sendok');
        else if (name === 'pakuMenu') v14RenderMenu('paku');
        else if (name === 'paku') v14Resize('paku');
        else if (name === 'skeeballMenu') v14RenderMenu('skeeball');
        else if (name === 'skeeball') v14Resize('skeeball');
        else if (name === 'gimbotMenu') v14RenderMenu('gimbot');
        else if (name === 'gimbot') v14Resize('gimbot');
        else if (name === 'dartMenu') v14RenderMenu('dart');
        else if (name === 'dart') v14Resize('dart');
        else if (name === 'loncengMenu') v14RenderMenu('lonceng');
        else if (name === 'lonceng') v14Resize('lonceng');
        else if (name === 'penghapusMenu') v14RenderMenu('penghapus');
        else if (name === 'penghapus') v14Resize('penghapus');
        else if (name === 'ulartanggaMenu') v14RenderMenu('ulartangga');
        else if (name === 'ulartangga') v14Resize('ulartangga');
        else if (name === 'pesawatMenu') v14RenderMenu('pesawat');
        else if (name === 'pesawat') v14Resize('pesawat');
        else if (name === 'sosMenu') v14RenderMenu('sos');
        else if (name === 'sos') v14Resize('sos');
        else if (name === 'suitMenu') v14RenderMenu('suit');
        else if (name === 'suit') v14Resize('suit');
        else if (name === 'nokiaMenu') v14RenderMenu('nokia');
        else if (name === 'nokia') v14Resize('nokia');
        else if (name === 'cycloneMenu') v14RenderMenu('cyclone');
        else if (name === 'cyclone') v14Resize('cyclone');
        else if (name === 'pinballMenu') v14RenderMenu('pinball');
        else if (name === 'pinball') v14Resize('pinball');
        else if (name === 'breakerMenu') v14RenderMenu('breaker');
        else if (name === 'breaker') v14Resize('breaker');
        else if (name === 'kendiMenu') v14RenderMenu('kendi');
        else if (name === 'kendi') v14Resize('kendi');
        else if (name === 'bakiakMenu') v14RenderMenu('bakiak');
        else if (name === 'bakiak') v14Resize('bakiak');
        else if (name === 'serokMenu') v14RenderMenu('serok');
        else if (name === 'serok') v14Resize('serok');
        else if (name === 'plinkoMenu') v14RenderMenu('plinko');
        else if (name === 'plinko') v14Resize('plinko');
        else if (name === 'beybladeMenu') v14RenderMenu('beyblade');
        else if (name === 'beyblade') v14Resize('beyblade');
        else if (name === 'billiardMenu') v14RenderMenu('billiard');
        else if (name === 'billiard') v14Resize('billiard');
        else if (name === 'caturMenu') v14RenderMenu('catur');
        else if (name === 'catur') v14Resize('catur');
        else if (name === 'remiMenu') renderRemiMenu();
        else if (name === 'remi') rmResize();
        else if (name === 'dominoMenu') renderDominoMenu();
        else if (name === 'domino') dmResize();
        updateHudDiffChip(name);
        syncDifficultyBars();
        document.querySelectorAll('.gn-diff-drawer.is-open, .gn-hero-diff-pill.is-open, .gn-chap-picker.is-open, .gn-chap-cur.is-open, .gn-level-card.is-expanded, .gn-level-toggle.is-open').forEach(el => {
          el.classList.remove('is-open');
          if (el.hasAttribute('aria-expanded')) el.setAttribute('aria-expanded', 'false');
        });
        if (typeof sound !== 'undefined' && sound.syncBgmMood) sound.syncBgmMood(name);
        if (typeof gnTrackGameSession === 'function') gnTrackGameSession(name);
        if (typeof window._gnRedrawVisiblePathMaps === 'function') {
          requestAnimationFrame(() => window._gnRedrawVisiblePathMaps());
        }
        const _curEl = views[name];
        if (_curEl && prevViewName !== name && prevViewName !== 'splash' && !_GAME_VIEWS.has(name)) {
          void _curEl.offsetWidth;
          _curEl.classList.add(dir === 'fwd' ? 'v-enter-fwd' : 'v-enter-back');
          setTimeout(() => _curEl.classList.remove('v-enter-fwd', 'v-enter-back'), 340);
        }
        if (_GAME_VIEWS.has(name)) {
          requestAnimationFrame(() => {
            try { window.dispatchEvent(new Event('resize')); } catch (_) {}
          });
        }
        if (typeof window.gnCoachOnViewEnter === 'function') window.gnCoachOnViewEnter(name);
      }

      function gnSyncLobbyLanguage() {
        const isEn = typeof settings !== 'undefined' && settings.lang === 'en';
        document.querySelectorAll('.gn-hero-main-btn span').forEach(sp => {
          sp.textContent = isEn ? 'PLAY' : 'MAIN';
        });
        document.querySelectorAll('.gn-hero-pvp-btn').forEach(btn => {
          const sp = btn.querySelector('span:first-child');
          if (sp) sp.textContent = isEn ? 'Play Together' : 'Main Bareng';
        });
        document.querySelectorAll('.gn-lobby-tab[data-ltab="shop"]').forEach(btn => {
          btn.textContent = isEn ? 'SHOP' : 'TOKO';
        });
        document.querySelectorAll('.gn-level-toggle-title').forEach(el => {
          el.textContent = isEn ? 'Select Level' : 'Pilih Level';
        });
        document.querySelectorAll('.shop-title[data-title-id]').forEach(el => {
          el.textContent = isEn ? (el.dataset.titleEn || el.dataset.titleId) : el.dataset.titleId;
        });
      }

      function applyThemeAndLanguage() {
        const _langIsEn = settings.lang === 'en';
        try { document.documentElement.lang = _langIsEn ? 'en' : 'id'; } catch (_) {}
        if (!_langIsEn && typeof window.gnEnApply === 'function') {
          try { window.gnEnApply(); } catch (_) {}
        }
        document.body.classList.toggle('dark-clubhouse', Boolean(settings.darkMode));
        if (typeof kuraApplyTheme === 'function') kuraApplyTheme();

        document.getElementById('splash-sub').textContent = t('splashSub');
        if (typeof gnCapUpdateBlock === 'function') gnCapUpdateBlock();
        if (typeof gnCapRenderBanner === 'function') gnCapRenderBanner();
        const isEn = settings.lang === 'en';
        document.getElementById('splash-status').textContent = 'Loading...';
        updateHubGreeting();
        gnSyncLobbyLanguage();
        if (typeof gnRenderCommunityStatsUI === 'function') gnRenderCommunityStatsUI();
        const setTxt = (id, idVal, enVal) => { const el = document.getElementById(id); if (el) el.textContent = isEn ? enVal : idVal; };
        setTxt('acc-lbl-theme', 'Tema & Tampilan', 'Theme & Appearance');
        setTxt('acc-sub-theme', 'Mode terang/gelap, 12 pilihan tema, warna & efek', 'Light/dark mode, 12 themes, colors & VFX');
        setTxt('lbl-kura-mode', 'Tampilan', 'Appearance');
        setTxt('sub-kura-mode', 'Bar browser otomatis ikut mode terang / gelap', 'Browser bar automatically matches light / dark mode');
        setTxt('btn-kmode-light', 'Terang', 'Light');
        setTxt('btn-kmode-dark', 'Gelap', 'Dark');
        setTxt('btn-kmode-auto', 'Otomatis', 'Auto');
        setTxt('lbl-kura-skin', 'Tema', 'Theme');
        setTxt('sub-kura-skin', 'Bentuk kartu, pola latar, font, dan efek tap ikut tema', 'Card shapes, background patterns, fonts, and tap VFX follow the theme');
        setTxt('lbl-kura-theme-colors', 'Warna tema ini', 'Theme colors');
        setTxt('val-kura-shadow', 'Kustom penuh', 'Full custom');
        setTxt('btn-kura-reset-colors', 'Balikin warna tema', 'Reset theme colors');
        setTxt('lbl-kura-comp', 'Gaya efek', 'VFX style');
        setTxt('btn-kcomp-calm', 'Kalem', 'Calm');
        setTxt('lbl-player-name-set', 'Nama Pemain', 'Player Name');
        setTxt('btn-set-player-name', 'Simpan', 'Save');
        setTxt('acc-lbl-diff', 'Tingkat Kesulitan', 'Difficulty Level');
        setTxt('acc-sub-diff', 'Easy, Medium, Hard, Extra Hard', 'Easy, Medium, Hard, Extra Hard');
        setTxt('acc-lbl-audio', 'Suara & Musik', 'Sound & Music');
        setTxt('acc-sub-audio', 'Atur volume, efek suara & musik latar', 'Volume, SFX & background music');
        setTxt('acc-lbl-ctrl', 'Kontrol & Performa', 'Controls & Performance');
        setTxt('acc-sub-ctrl', 'Getaran, garis bidik, resolusi & FPS', 'Haptics, aim guide, resolution & FPS');
        setTxt('acc-lbl-lang', 'Bahasa & Data', 'Language & Data');
        setTxt('acc-sub-lang', (GN_DEV || GN_TESTER_BUILD) ? 'Bahasa Indonesia / English, Mode Tester & Reset' : 'Bahasa Indonesia / English & Reset', (GN_DEV || GN_TESTER_BUILD) ? 'Indonesian / English, Tester Mode & Reset' : 'Indonesian / English & Reset');
        setTxt('acc-lbl-fb', 'Feedback & Saran', 'Feedback & Suggestions');
        setTxt('acc-sub-fb', 'Request game baru atau lapor bug langsung di sini', 'Request new games or report bugs right here');
        setTxt('fb-prompt-txt', 'Mau request apa atau ada bug apa? Tulis di sini', 'Got a game request or found a bug? Write it here');
        setTxt('btn-fb-send', 'Kirim Feedback', 'Send Feedback');
        setTxt('acc-lbl-sup', 'Traktir Pembuat Game', 'Support the Creator');
        setTxt('acc-sub-sup', 'Dukung biar makin banyak game nostalgia seru!', 'Support more awesome retro childhood games!');
        setTxt('sup-desc-txt', 'Suka main Game Nostalgia? Kamu bisa traktir pembuat gamenya biar makin semangat nambah game masa kecil yang lebih seru!', 'Enjoying Game Nostalgia? You can treat the creator to support even more classic childhood games!');
        setTxt('btn-support-link', 'Traktir via Saweria', 'Support on Ko-Fi');
        setTxt('acc-lbl-soc', 'Ikuti social media kami', 'Follow our social media');
        setTxt('acc-sub-soc', 'Instagram, TikTok & YouTube Game Nostalgia', 'Game Nostalgia on Instagram, TikTok & YouTube');
        setTxt('soc-desc-txt', 'Ikuti Game Nostalgia di Instagram, TikTok, dan YouTube buat update game baru!', 'Follow Game Nostalgia on Instagram, TikTok, and YouTube for new game updates!');
        setTxt('btn-soc-share-daily', 'Bagikan ke Teman (+2★ / hari)', 'Share with Friends (+2★ / day)');
        setTxt('btn-soc-ig', 'Instagram', 'Instagram');
        setTxt('btn-soc-tt', 'TikTok', 'TikTok');
        setTxt('btn-soc-yt', 'YouTube', 'YouTube');
        if (typeof window.gnSyncWhatsAppCommunityUI === 'function') window.gnSyncWhatsAppCommunityUI();
        setTxt('acc-lbl-faq', 'FAQ', 'FAQ');
        setTxt('acc-sub-faq', 'Pertanyaan yang sering ditanyain', 'Frequently asked questions');
        if (typeof window.gnRenderFaqList === 'function') window.gnRenderFaqList();
        if (typeof window.gnRenderDailyShareBox === 'function') window.gnRenderDailyShareBox();
        if (typeof window.gnRenderWalletModal === 'function') window.gnRenderWalletModal();
        if (typeof window.gnRenderPlayersModal === 'function') window.gnRenderPlayersModal();
        if (typeof window.gnSaveRenderLabels === 'function') window.gnSaveRenderLabels();
        setTxt('acc-lbl-inst', 'Pasang di HP', 'Install on Phone');
        setTxt('acc-sub-inst', 'Buka cepat dari layar utama & main tanpa internet', 'Quick launch from home screen & play offline');
        setTxt('fb-opt-req', 'Request game', 'Game request');
        setTxt('fb-opt-bug', 'Lapor bug', 'Bug report');
        setTxt('fb-opt-idea', 'Saran / ide', 'Suggestion');
        try { if (window.gnPaintInstall) window.gnPaintInstall(); } catch (_) {}
        setTxt('lbl-hub-guide', 'Panduan Menu Utama', 'Home Menu Guide');
        setTxt('sub-hub-guide', 'Lihat ulang tur interaktif tombol & fitur di menu utama', 'Replay the interactive tour of home menu buttons & features');
        setTxt('btn-hub-guide', 'Buka', 'Open');
        setTxt('lbl-bgm-mood', 'Nuansa Musik (BGM)', 'Music Mood (BGM)');
        setTxt('sub-bgm-mood', 'Otomatis berubah sesuai suasana game, atau pilih langsung', 'Auto-adapts to each game mood, or lock your favorite');
        setTxt('wl-unit', 'Bintang', 'Stars');
        setTxt('wl-sub', 'Bintang ini kamu dapat tiap kali menang level. Makin sering menang, makin banyak bintang yang masuk ke dompet dan bisa dipakai di dalam game, di toko, dan buat buka game baru lewat Mesin Gacha', 'You earn these stars every time you win a level. The more you win, the more stars land in your wallet and can be spent in-game, in the shop, and to unlock new games via the Gacha Machine.');
        setTxt('wl-share-sub', 'Ajak teman nostalgia di gamenostalgia.id, langsung dapat 2 bintang setiap hari!', 'Invite friends to play at gamenostalgia.id and earn +2 stars once a day!');
        setTxt('cg-bottom-pill', 'Tap lubang di sisimu buat nebar biji', 'Tap a pit on your side to sow seeds');
        setTxt('hk-hint-pill', 'Geser pemukul di sisimu untuk memasukkan puck ke gawang lawan!', 'Slide your mallet to knock the puck into your rival\'s goal!');
        setTxt('bx-hint-pill', 'Tarik & lepas buat hantam Gasing Modern lawan sampai tumbang!', 'Pull & release to slam the rival Battle Top until it topples!');
        setTxt('gc-hint-pill', 'Tarik & lepas buat seruduk! Tekan SPIN! (3 detik) buat putaran 360°!', 'Pull & release to ram! Tap SPIN! (3s) for a 360° spin attack!');
        setTxt('lbl-unlock-all', 'Unlock Semua Level (Tester)', 'Unlock All Levels (Tester)');
        setTxt('sub-unlock-all', 'Buka sementara semua level di semua game buat dicobain', 'Temporarily unlock every level across all games for testing');
        setTxt('gsm-screen-title', 'GASING TRADISIONAL', 'TRADITIONAL TOP');
        setTxt('bxm-screen-title', 'GASING MODERN', 'MODERN TOP');
        setTxt('gcm-screen-title', 'GEAR CRASH', 'GEAR CRASH');
        setTxt('bpm-screen-title', 'BILLIARD 8-BALL', '8-BALL BILLIARD');
        setTxt('ctm-screen-title', 'CATUR', 'CHESS');
        setTxt('bx-lbl-s1', 'PUTARAN P1', 'P1 SPIN');
        document.querySelectorAll('.btn-share-result span').forEach(sp => { sp.textContent = isEn ? 'Share Result to Social Media' : 'Bagikan Hasil ke Sosial Media'; });
        const _desc = document.getElementById('hub-intro-desc'); if (_desc) _desc.textContent = '';
        document.getElementById('gaco-strip-label').textContent = t('chooseGaco');

        document.getElementById('set-title').textContent = t('settings');
        document.getElementById('lbl-volume').textContent = t('volume');
        document.getElementById('lbl-sfx').textContent = t('sfx');
        document.getElementById('sub-sfx').textContent = t('subSfx');
        document.getElementById('lbl-music').textContent = t('music');
        document.getElementById('sub-music').textContent = t('subMusic');
        document.getElementById('lbl-vib').textContent = t('vibration');
        document.getElementById('sub-vib').textContent = t('subVib');
        document.getElementById('lbl-guide').textContent = t('aimGuide');
        document.getElementById('sub-guide').textContent = t('subGuide');
        document.getElementById('lbl-res').textContent = t('resolution');
        document.getElementById('lbl-fps').textContent = t('maxFps');
        document.getElementById('lbl-lang').textContent = t('language');
        document.getElementById('val-lang').textContent = t('langName');
        document.getElementById('btn-reset-progress').textContent = t('resetProgress');

        document.getElementById('hud-lbl-shots').textContent = t('shots');
        document.getElementById('hud-lbl-marbles').textContent = t('marbles');
        document.getElementById('hud-lbl-power').textContent = t('power');

        document.getElementById('pause-title').textContent = t('pause');
        document.getElementById('pause-subtitle').textContent = t('pauseSub');
        document.getElementById('btn-pause-resume').textContent = t('resume');
        document.getElementById('btn-pause-restart').textContent = t('restart');
        document.getElementById('btn-pause-levels').textContent = t('selectLevel');
                const _bph = document.getElementById('btn-pause-howto'); if (_bph) _bph.textContent = isEn ? 'How to Play' : 'Cara Main';
        document.getElementById('btn-pause-settings').textContent = t('settings');
        document.getElementById('btn-pause-quit').textContent = t('quitHub');

        document.getElementById('end-lbl-col').textContent = t('collected');
        document.getElementById('end-lbl-shots').textContent = t('shotsLeft');
        document.getElementById('btn-end-replay').textContent = t('replay');
        document.getElementById('btn-end-levels').textContent = t('selectLevel');
        document.getElementById('btn-end-quit').textContent = t('quitHub');

        // Congklak menu & overlay labels
        document.getElementById('cgm-lbl-mode').textContent = t('cgChooseMode');
        document.getElementById('cgm-lbl-board').textContent = t('cgChooseBoard');
        document.getElementById('cgm-lbl-seed').textContent = t('cgChooseSeed');
        document.getElementById('cgm-m-easy').textContent = t('cgEasy');
        document.getElementById('cgm-m-easy-sub').textContent = t('cgEasySub');
        document.getElementById('cgm-m-smart').textContent = t('cgSmart');
        document.getElementById('cgm-m-smart-sub').textContent = t('cgSmartSub');
        document.getElementById('cgm-m-pvp').textContent = t('cgPvp');
        document.getElementById('cgm-m-pvp-sub').textContent = t('cgPvpSub');
        document.getElementById('cgm-sz7').textContent = t('cgSz7');
        document.getElementById('cgm-sz7-sub').textContent = t('cgSz7Sub');
        document.getElementById('cgm-sz5').textContent = t('cgSz5');
        document.getElementById('cgm-sz5-sub').textContent = t('cgSz5Sub');
        document.getElementById('btn-cgm-start').textContent = t('cgStartBtn');
        document.getElementById('btn-cg-end-replay').textContent = t('cgPlayAgain');
        document.getElementById('btn-cg-end-mode').textContent = t('cgChangeMode');
        document.getElementById('btn-cg-end-quit').textContent = t('quitHub');
        document.getElementById('cg-tab-levels').textContent = t('cgTabLvl');
        document.getElementById('cg-tab-free').textContent = t('cgTabFree');
        document.getElementById('kl-daily-title').textContent = t('dailyTitle');
        document.getElementById('kl-endless-title').textContent = t('endlessTitle');
        document.getElementById('cg-daily-title').textContent = t('dailyTitle');
        document.getElementById('gs-daily-title').textContent = t('dailyTitle');
        document.getElementById('gs-endless-title').textContent = t('gsEndlessTitle');
        document.getElementById('gsm-lbl-top').textContent = t('gsShopTitle');
        document.getElementById('gs-lbl-spin').textContent = t('gsSpin');
        document.getElementById('gs-lbl-ko').textContent = t('gsFoes');
        document.getElementById('gs-lbl-power').textContent = t('gsDash');
        document.getElementById('gs-hint-pill').textContent = t('gsHint');
        document.getElementById('btn-gs-end-replay').textContent = t('replay');
        document.getElementById('btn-gs-end-levels').textContent = t('selectLevel');
        document.getElementById('btn-gs-end-quit').textContent = t('quitHub');
        document.getElementById('bym-screen-title').textContent = t('byTitle');
        document.getElementById('by-daily-title').textContent = t('dailyTitle');
        document.getElementById('bym-lbl-mallet').textContent = t('byShopTitle');
        document.getElementById('by-lbl-time').textContent = t('bkTime');
        document.getElementById('by-lbl-score').textContent = t('bkScore');
        document.getElementById('by-hint-pill').textContent = t('byHint');
        document.getElementById('btn-by-end-replay').textContent = t('replay');
        document.getElementById('btn-by-end-levels').textContent = t('selectLevel');
        document.getElementById('btn-by-end-quit').textContent = t('quitHub');
        document.getElementById('hkm-screen-title').textContent = t('hkTitle');
        document.getElementById('hk-daily-title').textContent = t('dailyTitle');
        document.getElementById('hkm-lbl-theme').textContent = t('hkShopTitle');
        document.getElementById('hk-tab-levels').textContent = t('cgTabLvl');
        document.getElementById('hk-tab-free').textContent = t('cgTabFree');
        document.getElementById('hkm-lbl-mode').textContent = t('cgChooseMode');
        document.getElementById('hkm-m-easy').textContent = t('cgEasy');
        document.getElementById('hkm-m-easy-sub').textContent = t('cgEasySub');
        document.getElementById('hkm-m-pvp').textContent = t('cgPvp');
        document.getElementById('hkm-m-pvp-sub').textContent = t('cgPvpSub');
        document.getElementById('hkm-lbl-target').textContent = t('hkGoalLimit');
        document.getElementById('hkm-g5').textContent = t('hkG5');
        document.getElementById('hkm-g5-sub').textContent = t('hkG5Sub');
        document.getElementById('hkm-g7').textContent = t('hkG7');
        document.getElementById('hkm-g7-sub').textContent = t('hkG7Sub');
        document.getElementById('btn-hkm-start').textContent = t('hkStartBtn');
        document.getElementById('btn-hk-end-replay').textContent = t('cgPlayAgain');
        document.getElementById('btn-hk-end-quit').textContent = t('quitHub');
        document.getElementById('knm-screen-title').textContent = t('knTitle');
        document.getElementById('kn-daily-title').textContent = t('dailyTitle');
        document.getElementById('knm-lbl-ball').textContent = t('knShopTitle');
        document.getElementById('kn-lbl-balls').textContent = t('knBalls');
        document.getElementById('kn-lbl-cans').textContent = t('knCans');
        document.getElementById('kn-hint-pill').textContent = t('knHint');
        document.getElementById('btn-kn-end-replay').textContent = t('replay');
        document.getElementById('btn-kn-end-levels').textContent = t('selectLevel');
        document.getElementById('btn-kn-end-quit').textContent = t('quitHub');
        document.getElementById('glm-screen-title').textContent = t('glTitle');
        document.getElementById('gl-daily-title').textContent = t('dailyTitle');
        document.getElementById('glm-lbl-ring').textContent = t('glShopTitle');
        document.getElementById('gl-lbl-rings').textContent = t('glRings');
        document.getElementById('gl-lbl-prizes').textContent = t('glPrizes');
        document.getElementById('gl-hint-pill').textContent = t('glHint');
        document.getElementById('btn-gl-end-replay').textContent = t('replay');
        document.getElementById('btn-gl-end-levels').textContent = t('selectLevel');
        document.getElementById('btn-gl-end-quit').textContent = t('quitHub');
        document.getElementById('btm-screen-title').textContent = t('btTitle');
        document.getElementById('bt-daily-title').textContent = t('dailyTitle');
        document.getElementById('btm-lbl-rod').textContent = t('btShopTitle');
        document.getElementById('bt-lbl-tries').textContent = t('btTries');
        document.getElementById('bt-lbl-stood').textContent = t('btStood');
        document.getElementById('bt-hint-pill').textContent = t('btHint');
        document.getElementById('btn-bt-end-replay').textContent = t('replay');
        document.getElementById('btn-bt-end-levels').textContent = t('selectLevel');
        document.getElementById('btn-bt-end-quit').textContent = t('quitHub');
        document.getElementById('wdm-screen-title').textContent = t('wdTitle');
        document.getElementById('wd-daily-title').textContent = t('dailyTitle');
        document.getElementById('wdm-lbl-coin').textContent = t('wdShopTitle');
        document.getElementById('wd-lbl-coins').textContent = t('wdCoins');
        document.getElementById('wd-lbl-score').textContent = t('wdScore');
        document.getElementById('wd-hint-pill').textContent = t('wdHint');
        document.getElementById('btn-wd-end-replay').textContent = t('replay');
        document.getElementById('btn-wd-end-levels').textContent = t('selectLevel');
        document.getElementById('btn-wd-end-quit').textContent = t('quitHub');
        document.getElementById('ttm-screen-title').textContent = t('ttTitle');
        document.getElementById('tt-daily-title').textContent = t('dailyTitle');
        document.getElementById('ttm-lbl-disc').textContent = t('ttShopTitle');
        document.getElementById('tt-lbl-discs').textContent = t('ttDiscs');
        document.getElementById('tt-lbl-cov').textContent = t('ttCov');
        document.getElementById('tt-hint-pill').textContent = t('ttHint');
        document.getElementById('btn-tt-end-replay').textContent = t('replay');
        document.getElementById('btn-tt-end-levels').textContent = t('selectLevel');
        document.getElementById('btn-tt-end-quit').textContent = t('quitHub');
        document.getElementById('arm-screen-title').textContent = t('arTitle');
        document.getElementById('ar-daily-title').textContent = t('dailyTitle');
        document.getElementById('arm-lbl-case').textContent = t('arShopTitle');
        document.getElementById('ar-lbl-time').textContent = t('bkTime');
        document.getElementById('ar-lbl-rings').textContent = t('arRings');
        // Gelang Air buttons intentionally have no text: pure physical rubber pump caps!
        document.getElementById('btn-ar-end-replay').textContent = t('replay');
        document.getElementById('btn-ar-end-levels').textContent = t('selectLevel');
        document.getElementById('btn-ar-end-quit').textContent = t('quitHub');
        document.getElementById('lym-screen-title').textContent = t('lyTitle');
        document.getElementById('ly-daily-title').textContent = t('dailyTitle');
        document.getElementById('lym-lbl-kite').textContent = t('lyShopTitle');
        document.getElementById('ly-lbl-line').textContent = t('lyLine');
        document.getElementById('ly-lbl-cuts').textContent = t('lyCuts');
        document.getElementById('ly-hint-pill').textContent = t('lyHint');
        document.getElementById('btn-ly-end-replay').textContent = t('replay');
        document.getElementById('btn-ly-end-levels').textContent = t('selectLevel');
        document.getElementById('btn-ly-end-quit').textContent = t('quitHub');
        document.getElementById('krm-screen-title').textContent = t('krTitle');
        document.getElementById('kr-daily-title').textContent = t('dailyTitle');
        document.getElementById('krm-lbl-sack').textContent = t('krShopTitle');
        document.getElementById('kr-lbl-dist').textContent = t('krDist');
        document.getElementById('kr-lbl-pos').textContent = t('krPos');
        document.getElementById('btn-kr-hop').textContent = t('krHopBtn');
        document.getElementById('btn-kr-end-replay').textContent = t('replay');
        document.getElementById('btn-kr-end-levels').textContent = t('selectLevel');
        document.getElementById('btn-kr-end-quit').textContent = t('quitHub');
        document.getElementById('bbm-screen-title').textContent = t('bbTitle');
        document.getElementById('bb-daily-title').textContent = t('dailyTitle');
        document.getElementById('bbm-lbl-gun').textContent = t('bbShopTitle');
        document.getElementById('bb-lbl-time').textContent = t('bkTime');
        document.getElementById('bb-lbl-score').textContent = t('bkScore');
        document.getElementById('bb-hint-pill').textContent = t('bbHint');
        document.getElementById('btn-bb-end-replay').textContent = t('replay');
        document.getElementById('btn-bb-end-levels').textContent = t('selectLevel');
        document.getElementById('btn-bb-end-quit').textContent = t('quitHub');
        document.getElementById('kmm-screen-title').textContent = t('kmTitle');
        document.getElementById('km-daily-title').textContent = t('dailyTitle');
        document.getElementById('kmm-lbl-striker').textContent = t('kmShopTitle');
        document.getElementById('km-lbl-turns').textContent = t('kmTurns');
        document.getElementById('km-lbl-coins').textContent = t('kmCoins');
        document.getElementById('km-lbl-pos').textContent = t('kmPos');
        document.getElementById('btn-km-end-replay').textContent = t('replay');
        document.getElementById('btn-km-end-levels').textContent = t('selectLevel');
        document.getElementById('btn-km-end-quit').textContent = t('quitHub');
        syncDifficultyBars();
        updateHudDiffChip(activeView);
        if (typeof renderHub === 'function') { try { renderHub(); } catch (_) {} }
        if (settings.lang === 'en' && typeof window.gnEnApply === 'function') {
          try { window.gnEnApply(); } catch (_) {}
        }
      }

      let hubFilterCat = 'all';

      document.querySelectorAll('[data-hub-cat]').forEach(btn => {
        btn.addEventListener('click', () => {
          sound.unlock();
          sound.playUiTap();
          hubFilterCat = btn.getAttribute('data-hub-cat') || 'all';
          document.querySelectorAll('[data-hub-cat]').forEach(b => b.classList.toggle('active', b === btn));
          renderHub();
        });
      });

      let hubPlayerFilter = 'solo';
      const PVP_GAME_IDS = new Set(['kelereng', 'karambol', 'congklak', 'hockey', 'ulartangga', 'sos', 'gasing', 'beyblade', 'gearclash', 'billiard', 'remi', 'domino', 'catur']);
      const EN_TITLES = {
        kelereng: 'Marbles', karambol: 'Carrom Board', congklak: 'Congklak', hockey: 'Air Hockey',
        air: 'Water Rings', bebek: 'Duck Shoot', gimbot: 'Brick Game', ulartangga: 'Snakes & Ladders',
        sos: 'SOS Notebook', layangan: 'Kite Fight', tutup: 'Cover Circle', gelang: 'Ring Toss',
        botol: 'Bottle Fish', buaya: 'Whack-a-Critter', kaleng: 'Can Knockdown', wadah: 'Ping Pong Toss',
        gasing: 'Traditional Top', beyblade: 'Modern Top', billiard: '8-Ball Billiard', karung: 'Sack Race',
        remi: 'Rummy Cards', domino: 'Dominoes', catur: 'Chess', gearclash: 'Gear Crash'
      };

      // Preload & decode all 24 Polaroid cover images once so returning to Hub NEVER shows black frames!
      const _gnHubImgCache = new Map();
      let _gnHubImgsTotal = 0;
      let _gnHubImgsDone = 0;
      const _gnRasterCv = (typeof document !== 'undefined') ? document.createElement('canvas') : null;
      if (_gnRasterCv) { _gnRasterCv.width = 16; _gnRasterCv.height = 16; }
      const _gnRasterCtx = _gnRasterCv ? _gnRasterCv.getContext('2d') : null;
      function _gnRasterizeImg(im) {
        try { if (_gnRasterCtx && im && im.naturalWidth > 0) _gnRasterCtx.drawImage(im, 0, 0, 16, 16); } catch (_) {}
      }
      function _gnPreloadHubImages() {
        if (typeof HUB_GAMES === 'undefined') return;
        for (let i = 0; i < HUB_GAMES.length; i++) {
          if (worldEntry && HUB_GAMES[i].id !== worldEntry) continue;
          const src = HUB_GAMES[i].img;
          if (!src || _gnHubImgCache.has(src)) continue;
          _gnHubImgsTotal++;
          const im = new Image();
          im.decoding = 'sync';
          let settled = false;
          const markDone = () => {
            if (!settled) {
              settled = true;
              _gnRasterizeImg(im);
              _gnHubImgsDone++;
            }
          };
          im.onload = () => {
            if (typeof im.decode === 'function') im.decode().then(markDone, markDone);
            else markDone();
          };
          im.onerror = markDone;
          im.src = src;
          if (im.complete && im.naturalWidth > 0) markDone();
          _gnHubImgCache.set(src, im);
        }
      }
      _gnPreloadHubImages();

      function _gnGetHubCardStats(item) {
        let lvlText = '';
        let starsNum = 0;
        let badgeType = 'new';
        if (item.id === 'kelereng') {
          lvlText = `Lvl ${progress.highestUnlocked}/${TOTAL_LEVELS}`;
          starsNum = getKelerengStars();
          badgeType = 'popular';
        } else if (item.id === 'congklak') {
          lvlText = `Lvl ${meta.cgLevels.highestUnlocked}/${CG_TOTAL_LEVELS}`;
          starsNum = getCongklakLevelStars() + cgStats.stars;
          badgeType = 'popular';
        } else if (item.id === 'gasing') {
          lvlText = `Lvl ${meta.gsLevels.highestUnlocked}/${GS_TOTAL_LEVELS}`;
          starsNum = getGasingLevelStars();
          badgeType = 'popular';
        } else if (item.id === 'buaya') {
          lvlText = `Lvl ${meta.byLevels.highestUnlocked}/${BY_TOTAL_LEVELS}`;
          starsNum = getBuayaLevelStars();
        } else if (item.id === 'hockey') {
          lvlText = `Lvl ${meta.hkLevels.highestUnlocked}/${HK_TOTAL_LEVELS}`;
          starsNum = getHockeyLevelStars();
          badgeType = 'popular';
        } else if (item.id === 'kaleng') {
          lvlText = `Lvl ${meta.knLevels.highestUnlocked}/${KN_TOTAL_LEVELS}`;
          starsNum = getKalengLevelStars();
        } else if (item.id === 'gelang') {
          lvlText = `Lvl ${meta.glLevels.highestUnlocked}/${GL_TOTAL_LEVELS}`;
          starsNum = getGelangLevelStars();
          badgeType = 'popular';
        } else if (item.id === 'botol') {
          lvlText = `Lvl ${meta.btLevels.highestUnlocked}/${BT_TOTAL_LEVELS}`;
          starsNum = getBotolLevelStars();
        } else if (item.id === 'wadah') {
          lvlText = `Lvl ${meta.wdLevels.highestUnlocked}/${WD_TOTAL_LEVELS}`;
          starsNum = getWadahLevelStars();
        } else if (item.id === 'tutup') {
          lvlText = `Lvl ${meta.ttLevels.highestUnlocked}/${TT_TOTAL_LEVELS}`;
          starsNum = getTutupLevelStars();
          badgeType = 'popular';
        } else if (item.id === 'air') {
          lvlText = `Lvl ${meta.arLevels.highestUnlocked}/${AR_TOTAL_LEVELS}`;
          starsNum = getAirLevelStars();
        } else if (item.id === 'layangan') {
          lvlText = `Lvl ${meta.lyLevels.highestUnlocked}/${LY_TOTAL_LEVELS}`;
          starsNum = getLayanganLevelStars();
          badgeType = 'popular';
        } else if (item.id === 'karung') {
          lvlText = `Lvl ${meta.krLevels.highestUnlocked}/${KR_TOTAL_LEVELS}`;
          starsNum = getKarungLevelStars();
        } else if (item.id === 'bebek') {
          lvlText = `Lvl ${meta.bbLevels.highestUnlocked}/${BB_TOTAL_LEVELS}`;
          starsNum = getBebekLevelStars();
          badgeType = 'popular';
        } else if (item.id === 'karambol') {
          lvlText = `Lvl ${meta.kmLevels.highestUnlocked}/${KM_TOTAL_LEVELS}`;
          starsNum = getKarambolLevelStars();
        } else if (item.id === 'gimbot') {
          lvlText = `Lvl ${meta.gmLevels.highestUnlocked}/${GM_TOTAL_LEVELS}`;
          starsNum = get_gm_Stars();
        } else if (item.id === 'ulartangga') {
          lvlText = `Lvl ${meta.utLevels.highestUnlocked}/${UT_TOTAL_LEVELS}`;
          starsNum = get_ut_Stars();
        } else if (item.id === 'sos') {
          lvlText = `Lvl ${meta.soLevels.highestUnlocked}/${SO_TOTAL_LEVELS}`;
          starsNum = get_so_Stars();
        } else if (item.id === 'beyblade') {
          lvlText = `Lvl ${meta.bxLevels.highestUnlocked}/${BX_TOTAL_LEVELS}`;
          starsNum = get_bx_Stars();
        } else if (item.id === 'billiard') {
          lvlText = `Lvl ${meta.bpLevels.highestUnlocked}/${BP_TOTAL_LEVELS}`;
          starsNum = get_bp_Stars();
        } else if (item.id === 'remi') {
          lvlText = `Lvl ${meta.rmLevels.highestUnlocked}/${RM_TOTAL_LEVELS}`;
          starsNum = get_rm_Stars();
        } else if (item.id === 'domino') {
          lvlText = `Lvl ${meta.dmLevels.highestUnlocked}/${DM_TOTAL_LEVELS}`;
          starsNum = get_dm_Stars();
        } else if (item.id === 'catur') {
          lvlText = `Lvl ${meta.ctLevels.highestUnlocked}/${CT_TOTAL_LEVELS}`;
          starsNum = get_ct_Stars();
        } else if (item.id === 'gearclash') {
          lvlText = `Lvl ${meta.gcLevels.highestUnlocked}/${GC_TOTAL_LEVELS}`;
          starsNum = get_gc_Stars();
          badgeType = 'new';
        }
        return { lvlText, starsNum, badgeType };
      }


      /* =====================================================================
         COMMUNITY PLAYER & PLAY COUNTER (ONLINE + OFFLINE CACHE + VERCEL API)
         ===================================================================== */
      const GN_COMM_PID_KEY = 'gn_device_pid_v1';
      const GN_COMM_CACHE_KEY = 'gn_community_stats_v1';

      function gnGetDevicePid() {
        try {
          let pid = worldLocal.getItem(GN_COMM_PID_KEY);
          if (pid && /^[a-zA-Z0-9_-]{6,64}$/.test(pid)) return pid;
          const rnd = (typeof crypto !== 'undefined' && crypto.getRandomValues)
            ? Array.from(crypto.getRandomValues(new Uint8Array(10)), b => b.toString(16).padStart(2, '0')).join('')
            : (Math.random().toString(36).slice(2) + Date.now().toString(36));
          pid = 'gn_' + rnd.slice(0, 24);
          worldLocal.setItem(GN_COMM_PID_KEY, pid);
          return pid;
        } catch (_) {
          return 'gn_guest_' + Date.now().toString(36);
        }
      }

      const gnCommunityState = (function loadCommunityCache() {
        const base = { players: 1, plays: 0, online: 1, games: {} };
        try {
          const raw = worldLocal.getItem(GN_COMM_CACHE_KEY);
          if (raw) {
            const p = JSON.parse(raw);
            if (p && typeof p === 'object') {
              base.players = Math.max(1, Number(p.players) || 1);
              base.plays = Math.max(0, Number(p.plays) || 0);
              base.online = Math.max(0, Number(p.online) || 1);
              if (p.games && typeof p.games === 'object') base.games = p.games;
            }
          }
        } catch (_) {}
        return base;
      })();

      function gnSaveCommunityCache() {
        try {
          worldLocal.setItem(GN_COMM_CACHE_KEY, JSON.stringify({
            players: gnCommunityState.players,
            plays: gnCommunityState.plays,
            online: gnCommunityState.online,
            games: gnCommunityState.games
          }));
        } catch (_) {}
      }

      function gnFormatCompactCount(num) {
        const n = Math.max(0, Math.floor(Number(num) || 0));
        const en = typeof settings !== 'undefined' && settings.lang === 'en';
        if (n < 1000) return String(n);
        if (n < 1000000) {
          const v = (n / 1000).toFixed(n < 10000 ? 1 : 0).replace(/\.0$/, '');
          return en ? `${v}K` : `${v.replace('.', ',')}rb`;
        }
        const m = (n / 1000000).toFixed(1).replace(/\.0$/, '');
        return en ? `${m}M` : `${m.replace('.', ',')}jt`;
      }

      function gnFormatIntCount(num) {
        const n = Math.max(0, Math.floor(Number(num) || 0));
        const en = typeof settings !== 'undefined' && settings.lang === 'en';
        try { return n.toLocaleString(en ? 'en-US' : 'id-ID'); } catch (_) { return String(n); }
      }

      function gnEnsureLocalPlayFloor() {
        let localTotalPlays = 0;
        const pMap = (typeof rapor !== 'undefined' && rapor && rapor.playsByGame) ? rapor.playsByGame : {};
        for (const gid of Object.keys(pMap)) {
          const cnt = Math.max(0, Number(pMap[gid]) || 0);
          localTotalPlays += cnt;
          const g = gnCommunityState.games[gid] || (gnCommunityState.games[gid] = { players: cnt > 0 ? 1 : 0, plays: 0, online: 0 });
          if (cnt > (Number(g.plays) || 0)) g.plays = cnt;
          if (cnt > 0 && (Number(g.players) || 0) < 1) g.players = 1;
        }
        let sumGamesPlays = 0;
        for (const gid of Object.keys(gnCommunityState.games)) {
          sumGamesPlays += Math.max(0, Number(gnCommunityState.games[gid]?.plays) || 0);
        }
        gnCommunityState.plays = Math.max(gnCommunityState.plays, localTotalPlays, sumGamesPlays);
        if (gnCommunityState.players < 1) gnCommunityState.players = 1;
      }

      // Statistik komunitas tetap dikirim & disimpan di server, tapi tidak ditampilkan di layar game.
      const GN_SHOW_COMMUNITY_UI = false;

      function gnRenderCommunityStatsUI() {
        if (!GN_SHOW_COMMUNITY_UI) return;
        gnEnsureLocalPlayFloor();
        const en = typeof settings !== 'undefined' && settings.lang === 'en';

        // 1. Global Pill on Home Screen
        const pValEl = document.getElementById('hub-comm-players-val');
        const pLblEl = document.getElementById('hub-comm-players-lbl');
        const sValEl = document.getElementById('hub-comm-plays-val');
        const sLblEl = document.getElementById('hub-comm-plays-lbl');
        const liveWrap = document.getElementById('hub-comm-live');
        const liveTxt = document.getElementById('hub-comm-live-txt');

        if (pValEl) pValEl.textContent = gnFormatIntCount(gnCommunityState.players);
        if (pLblEl) pLblEl.textContent = en ? (gnCommunityState.players === 1 ? 'Player' : 'Players') : 'Pemain';
        if (sValEl) sValEl.textContent = gnFormatCompactCount(gnCommunityState.plays);
        if (sLblEl) sLblEl.textContent = en ? 'Sessions started' : 'Sesi dimainkan';
        if (liveWrap && liveTxt) {
          const onCnt = Math.max(0, Number(gnCommunityState.online) || 0);
          liveWrap.classList.toggle('hidden', onCnt <= 0);
          liveTxt.textContent = en ? `${gnFormatIntCount(onCnt)} Online` : `${gnFormatIntCount(onCnt)} Online`;
        }

        // 2. Mini Badges on Polaroid Cards in Hub Grids
        document.querySelectorAll('.polaroid-card[data-game-id]').forEach((card) => {
          const gid = card.dataset.gameId;
          const win = card.querySelector('.pol-window');
          if (!win || !gid) return;
          const gStat = gnCommunityState.games[gid] || { players: 0, plays: 0, online: 0 };
          const plays = Math.max(0, Number(gStat.plays) || 0);
          let badge = win.querySelector('.pol-stat-badge');
          if (!badge) {
            badge = document.createElement('span');
            badge.className = 'pol-stat-badge';
            win.appendChild(badge);
          }
          badge.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg><span>${gnFormatCompactCount(plays)}</span>`;
          badge.title = en
            ? `${gnFormatIntCount(gStat.players || 0)} players • ${gnFormatIntCount(plays)} sessions started`
            : `Dimainkan ${gnFormatIntCount(gStat.players || 0)} orang • ${gnFormatIntCount(plays)} sesi dimainkan`;
        });

        // 3. Complete Stats Strip inside All 24 Game Lobbies
        document.querySelectorAll('.gn-lobby-stats-bar[data-gid]').forEach((bar) => {
          const gid = bar.dataset.gid;
          const gStat = gnCommunityState.games[gid] || { players: 0, plays: 0, online: 0 };
          const plCnt = Math.max(0, Number(gStat.players) || 0);
          const pyCnt = Math.max(0, Number(gStat.plays) || 0);
          const onCnt = Math.max(0, Number(gStat.online) || 0);
          const liveHtml = onCnt > 0
            ? `<span class="gn-lstat-live"><i aria-hidden="true"></i>${en ? `${gnFormatIntCount(onCnt)} playing now` : `${gnFormatIntCount(onCnt)} sedang main`}</span>`
            : '';
          bar.innerHTML = en
            ? `<span class="gn-lstat-main">Played by <strong>${gnFormatIntCount(plCnt)}</strong> ${plCnt === 1 ? 'player' : 'players'} • <strong>${gnFormatIntCount(pyCnt)}</strong> sessions started</span>${liveHtml}`
            : `<span class="gn-lstat-main">Dimainkan <strong>${gnFormatIntCount(plCnt)}</strong> orang • <strong>${gnFormatIntCount(pyCnt)}</strong> sesi dimainkan</span>${liveHtml}`;
        });
      }

      let _gnLastStatsSyncAt = 0;
      async function gnSyncCommunityStats() {}
      window.gnRenderCommunityStatsUI = gnRenderCommunityStatsUI;
      window.gnSyncCommunityStats = gnSyncCommunityStats;

      function _gnUpdateHubCardInPlace(card, item) {
        const { lvlText, starsNum, badgeType } = _gnGetHubCardStats(item);
        const tagLabel = badgeType === 'popular' ? t('popular').replace('!', '') : t('newBadge').replace('!', '');
        const maxStarsForGame = item.id === 'kelereng' ? (TOTAL_LEVELS * 3) : 150;
        const mLvl = parseInt((lvlText.match(/Lvl\s+(\d+)/) || [])[1] || '1', 10);
        const mTot = parseInt((lvlText.match(/\/(\d+)/) || [])[1] || '50', 10);

        card.classList.remove('pol-master', 'pol-pro', 'pol-bronze');
        const win = card.querySelector('.pol-window');
        const badge = win ? win.querySelector('.pol-mastery-badge') : null;
        if (badge) badge.remove();
        const stamp = card.querySelector('.pol-stamp');
        if (stamp) stamp.remove();
        const titleEl = card.querySelector('.pol-title');
        if (titleEl) { if (settings.lang === 'en') titleEl.textContent = EN_TITLES[item.id] || item.title; else if (item.titleHtml) titleEl.innerHTML = item.titleHtml; else titleEl.textContent = item.title; }
        const metaStrong = card.querySelector('.pol-meta strong');
        if (metaStrong) metaStrong.textContent = lvlText;
        const starsEl = card.querySelector('.pol-stars');
        if (starsEl) starsEl.textContent = `★ ${starsNum}`;
        const imgEl = card.querySelector('img.pol-photo');
        if (imgEl && imgEl.getAttribute('src') !== item.img) imgEl.src = item.img;
        if (win && !GN_SHOW_COMMUNITY_UI) {
          const oldStat = win.querySelector('.pol-stat-badge');
          if (oldStat) oldStat.remove();
        }
        if (win && GN_SHOW_COMMUNITY_UI) {
          const gStat = gnCommunityState.games[item.id] || { players: 0, plays: 0, online: 0 };
          const plays = Math.max(0, Number(gStat.plays) || 0);
          let stBadge = win.querySelector('.pol-stat-badge');
          if (!stBadge) {
            stBadge = document.createElement('span');
            stBadge.className = 'pol-stat-badge';
            win.appendChild(stBadge);
          }
          stBadge.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg><span>${gnFormatCompactCount(plays)}</span>`;
        }
        if (gnCapReadyFlag) gnCapDecorateCard(card, item);
      }

      
      /* === v198: Home Hub Quick Category Filter === */
      const HUB_GAME_CATS = {
        kelereng: ['klasik', 'aksi'],
        karambol: ['board', 'klasik'],
        congklak: ['board', 'klasik'],
        hockey: ['aksi', 'board'],
        air: ['klasik', 'aksi'],
        bebek: ['aksi'],
        gimbot: ['klasik', 'aksi'],
        ulartangga: ['board', 'klasik'],
        sos: ['board', 'klasik'],
        layangan: ['klasik', 'aksi'],
        tutup: ['klasik', 'aksi'],
        gelang: ['aksi', 'klasik'],
        botol: ['aksi', 'klasik'],
        buaya: ['aksi'],
        kaleng: ['aksi', 'klasik'],
        wadah: ['aksi'],
        gasing: ['klasik', 'aksi'],
        beyblade: ['aksi'],
        billiard: ['board', 'aksi'],
        karung: ['klasik', 'aksi'],
        remi: ['board'],
        domino: ['board'],
        catur: ['board'],
        gearclash: ['aksi', 'board']
      };
      const HUB_2P_SET = new Set(['kelereng', 'karambol', 'congklak', 'hockey', 'ulartangga', 'sos', 'gasing', 'beyblade', 'gearclash', 'billiard', 'remi', 'domino', 'catur', 'karung']);
      let hubCatFilter = 'all';

      function applyHubCategoryFilter() {
        const grid = document.getElementById('hub-game-grid');
        if (!grid) return;
        let visibleCount = 0;
        grid.querySelectorAll('.polaroid-card').forEach(card => {
          const gid = card.dataset.gameId || '';
          let show = true;
          if (hubCatFilter === '2p') {
            show = HUB_2P_SET.has(gid);
          } else if (hubCatFilter !== 'all') {
            const cats = HUB_GAME_CATS[gid] || [];
            show = cats.includes(hubCatFilter);
          }
          card.style.display = show ? '' : 'none';
          if (show) visibleCount++;
        });
        const bar = document.getElementById('hub-cat-bar');
        if (bar) {
          const isEn = typeof settings !== 'undefined' && settings.lang === 'en';
          const lblMap = isEn
            ? { all: 'All', '2p': '2P / Party', aksi: 'Action', klasik: 'Traditional', board: 'Board & Table' }
            : { all: 'Semua', '2p': '2P / Bareng', aksi: 'Aksi', klasik: 'Tradisional', board: 'Papan & Meja' };
          bar.querySelectorAll('.hub-cat-pill').forEach(btn => {
            const c = btn.dataset.hcat;
            const active = c === hubCatFilter;
            btn.classList.toggle('active', active);
            btn.setAttribute('aria-selected', active ? 'true' : 'false');
            if (lblMap[c]) btn.textContent = lblMap[c];
          });
        }
        const scEl = document.getElementById('hub-sec-count');
        if (scEl) {
          const isEn = typeof settings !== 'undefined' && settings.lang === 'en';
          scEl.textContent = isEn ? `${visibleCount} Games` : `${visibleCount} Game`;
        }
      }

      (function bindHubCatBar() {
        const bar = document.getElementById('hub-cat-bar');
        if (!bar || bar.dataset.v198Bound) return;
        bar.dataset.v198Bound = '1';
        bar.addEventListener('click', (e) => {
          const btn = e.target.closest('.hub-cat-pill');
          if (!btn) return;
          const nextCat = btn.dataset.hcat || 'all';
          if (nextCat === hubCatFilter) return;
          if (typeof sound !== 'undefined') { sound.unlock(); sound.playUiTap(); }
          hubCatFilter = nextCat;
          applyHubCategoryFilter();
        });
      })();

      function renderHub() {
        _gnPreloadHubImages();
        setTimeout(() => { try { applyHubCategoryFilter(); } catch(_) {} }, 0);
        if (gnCapReadyFlag) gnCapRenderBanner();
        if (typeof gnMaybeStartHubGuide === 'function') gnMaybeStartHubGuide();
        document.getElementById('hub-total-stars').textContent = String(getAvailableStars());
        if (typeof gnRenderCommunityStatsUI === 'function') gnRenderCommunityStatsUI();
        if (typeof updateStarQuestBadges === 'function') updateStarQuestBadges();
        // World opens one lobby per frame. The parent owns the full catalogue.
        const soloGames = worldEntry ? HUB_GAMES.filter(g => g.id === worldEntry) : HUB_GAMES;
        const duoGames = worldEntry ? [] : HUB_GAMES.filter(g => PVP_GAME_IDS.has(g.id));
        hubPlayerFilter = 'solo';
        const activeCount = soloGames.length;
        const countLabel = settings.lang === 'en' ? `${activeCount} Games` : `${activeCount} Game`;
        const _scEl = document.getElementById('hub-sec-count'); if (_scEl) _scEl.textContent = countLabel;
        const bSolo = document.getElementById('btn-hub-solo'), bDuo = document.getElementById('btn-hub-duo');
        if (bSolo) { bSolo.textContent = settings.lang === 'en' ? 'Solo Play' : 'Main Sendiri'; bSolo.classList.toggle('active', hubPlayerFilter === 'solo'); }
        if (bDuo) { bDuo.textContent = settings.lang === 'en' ? 'Play Together' : 'Main Bareng'; bDuo.classList.toggle('active', hubPlayerFilter === 'duo'); }
        if (typeof syncHubModeGlider === 'function') syncHubModeGlider(true);

        const gridSolo = document.getElementById('hub-game-grid');
        const gridDuo = document.getElementById('hub-game-grid-duo');

        function buildHubCard(item) {
          const card = document.createElement('button');
          card.type = 'button';
          card.className = 'polaroid-card';
          card.dataset.gameId = item.id;
          card.style.setProperty('--tilt', item.tilt || '0deg');

          card.innerHTML = `
            <div class="pol-window">
              <img class="pol-photo" src="${item.img}" alt="${item.title}" decoding="sync" fetchpriority="high" />
            </div>
            <div class="pol-chin">
              <div class="pol-title-row">
                <span class="pol-title">${item.title}</span>
              </div>
            </div>
          `;

          _gnUpdateHubCardInPlace(card, item);

          card.addEventListener('click', () => {
            sound.unlock();
            sound.playUiTap();
            if (gnCapReadyFlag && gnCapIsLocked(item.id)) { gnCapLockedTap(item); return; }
            if (item.id === 'kelereng') {
              currentGameId = 'kelereng';
              activeChapter = Math.floor((progress.highestUnlocked - 1) / 20);
              showView('levels');
            } else if (item.id === 'congklak') {
              currentGameId = 'congklak';
              showView('congklakMenu');
            } else if (item.id === 'gasing') {
              currentGameId = 'gasing';
              gsActiveChapter = Math.floor((meta.gsLevels.highestUnlocked - 1) / 10);
              showView('gasingMenu');
            } else if (item.id === 'buaya') {
              currentGameId = 'buaya';
              byActiveChapter = Math.floor((meta.byLevels.highestUnlocked - 1) / 10);
              showView('buayaMenu');
            } else if (item.id === 'hockey') {
              currentGameId = 'hockey';
              hkActiveChapter = Math.floor((meta.hkLevels.highestUnlocked - 1) / 10);
              showView('hockeyMenu');
            } else if (item.id === 'kaleng') {
              currentGameId = 'kaleng';
              knActiveChapter = Math.floor((meta.knLevels.highestUnlocked - 1) / 10);
              showView('kalengMenu');
            } else if (item.id === 'gelang') {
              currentGameId = 'gelang';
              glActiveChapter = Math.floor((meta.glLevels.highestUnlocked - 1) / 10);
              showView('gelangMenu');
            } else if (item.id === 'botol') {
              currentGameId = 'botol';
              btActiveChapter = Math.floor((meta.btLevels.highestUnlocked - 1) / 10);
              showView('botolMenu');
            } else if (item.id === 'wadah') {
              currentGameId = 'wadah';
              wdActiveChapter = Math.floor((meta.wdLevels.highestUnlocked - 1) / 10);
              showView('wadahMenu');
            } else if (item.id === 'tutup') {
              currentGameId = 'tutup';
              ttActiveChapter = Math.floor((meta.ttLevels.highestUnlocked - 1) / 10);
              showView('tutupMenu');
            } else if (item.id === 'air') {
              currentGameId = 'air';
              arActiveChapter = Math.floor((meta.arLevels.highestUnlocked - 1) / 10);
              showView('airMenu');
            } else if (item.id === 'layangan') {
              currentGameId = 'layangan';
              lyActiveChapter = Math.floor((meta.lyLevels.highestUnlocked - 1) / 10);
              showView('layanganMenu');
            } else if (item.id === 'karung') {
              currentGameId = 'karung';
              krActiveChapter = Math.floor((meta.krLevels.highestUnlocked - 1) / 10);
              showView('karungMenu');
            } else if (item.id === 'bebek') {
              currentGameId = 'bebek';
              bbActiveChapter = Math.floor((meta.bbLevels.highestUnlocked - 1) / 10);
              showView('bebekMenu');
            } else if (item.id === 'karambol') {
              currentGameId = 'karambol';
              kmActiveChapter = Math.floor((meta.kmLevels.highestUnlocked - 1) / 10);
              showView('karambolMenu');
            } else if (item.id === 'gimbot') {
              currentGameId = 'gimbot';
              v14ActiveChap['gimbot'] = Math.floor((meta.gmLevels.highestUnlocked - 1) / 10);
              showView('gimbotMenu');
            } else if (item.id === 'ulartangga') {
              currentGameId = 'ulartangga';
              v14ActiveChap['ulartangga'] = Math.floor((meta.utLevels.highestUnlocked - 1) / 10);
              showView('ulartanggaMenu');
            } else if (item.id === 'sos') {
              currentGameId = 'sos';
              v14ActiveChap['sos'] = Math.floor((meta.soLevels.highestUnlocked - 1) / 10);
              showView('sosMenu');
            } else if (item.id === 'beyblade') {
              currentGameId = 'beyblade';
              v14ActiveChap['beyblade'] = Math.floor((meta.bxLevels.highestUnlocked - 1) / 10);
              showView('beybladeMenu');
            } else if (item.id === 'billiard') {
              currentGameId = 'billiard';
              v14ActiveChap['billiard'] = Math.floor((meta.bpLevels.highestUnlocked - 1) / 10);
              showView('billiardMenu');
            } else if (item.id === 'remi') {
              currentGameId = 'remi';
              rmActiveChapter = Math.floor((meta.rmLevels.highestUnlocked - 1) / 10);
              showView('remiMenu');
            } else if (item.id === 'domino') {
              currentGameId = 'domino';
              dmActiveChapter = Math.floor((meta.dmLevels.highestUnlocked - 1) / 10);
              showView('dominoMenu');
            } else if (item.id === 'catur') {
              currentGameId = 'catur';
              v14ActiveChap['catur'] = Math.floor((meta.ctLevels.highestUnlocked - 1) / 10);
              showView('caturMenu');
            } else if (item.id === 'gearclash') {
              currentGameId = 'gearclash';
              v14ActiveChap['gearclash'] = Math.floor((meta.gcLevels.highestUnlocked - 1) / 10);
              showView('gearclashMenu');
            }
          });
          return card;
        }

        // Reuse existing Polaroid cards in-place so images stay decoded & never flash black!
        if (gridSolo) {
          soloGames.forEach(item => {
            const existing = gridSolo.querySelector(`.polaroid-card[data-game-id="${item.id}"]`);
            if (existing) _gnUpdateHubCardInPlace(existing, item);
            else gridSolo.appendChild(buildHubCard(item));
          });
          const oldSoonCard = gridSolo.querySelector('.polaroid-card.pol-soon');
          if (oldSoonCard) oldSoonCard.remove();
          const soonBtn = document.getElementById('btn-hub-soon-request');
          if (soonBtn) {
            const isEn = settings.lang === 'en';
            const leadEl = document.getElementById('hub-soon-lead');
            const ctaEl = document.getElementById('hub-soon-cta');
            if (leadEl) leadEl.textContent = isEn ? 'More games coming soon!' : 'Game baru segera hadir!';
            if (ctaEl) ctaEl.textContent = isEn ? 'Want to request a game?' : 'Mau request game?';
            if (soonBtn.dataset.boundSoon !== '1') {
              soonBtn.dataset.boundSoon = '1';
              soonBtn.addEventListener('click', () => {
                sound.unlock();
                sound.playUiTap();
                const en = settings.lang === 'en';
                const ov = document.getElementById('overlay-soon-request');
                if (!ov) return;
                const setTxt = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
                setTxt('soon-req-badge', en ? 'More Games Coming Soon' : 'Segera Hadir');
                setTxt('soon-req-title', en ? 'Want to request?' : 'Mau request?');
                setTxt('soon-req-desc', en ? 'Got an idea for a nostalgic game to add?' : 'Ada ide game nostalgia yang mau ditambahin?');
                setTxt('btn-soon-req-no', en ? 'No' : 'Nggak');
                setTxt('btn-soon-req-yes', en ? 'I do' : 'Ada');
                ov.classList.remove('hidden');
              });
            }
          }
        }

        if (gridDuo) {
          duoGames.forEach(item => {
            const existing = gridDuo.querySelector(`.polaroid-card[data-game-id="${item.id}"]`);
            if (existing) _gnUpdateHubCardInPlace(existing, item);
            else gridDuo.appendChild(buildHubCard(item));
          });
        }

        if (typeof syncHubPanes === 'function') syncHubPanes(true);
      }

      function renderShopDots(containerId, items, cat, selectedId, settingKey, nameLabelId, rerender) {
        // The lobby strips may still be detached from the document (built in upgradeAllGameLobbies), so fall back to the scope element.
        const _sc = window._gnShopScope;
        const _byId = (id) => document.getElementById(id) || (_sc && _sc.querySelector('#' + id));
        const wrap = _byId(containerId);
        if (!wrap) return;
        wrap.innerHTML = '';
        items.forEach(item => {
          const isOwned = gnIsShopOwned(cat, item);
          const isSel = selectedId === item.id;
          const cell = document.createElement('div');
          cell.className = 'shop-dot-wrap';
          const btn = document.createElement('button');
          btn.type = 'button';
          const thumbUrl = typeof getShopThumbDataUrl === 'function' ? getShopThumbDataUrl(cat, item) : '';
          btn.className = `gaco-dot${thumbUrl ? ' has-thumb' : ''}${isSel ? ' active' : ''}${isOwned ? '' : ' locked'}`;
          if (!thumbUrl) btn.style.background = item.dotBg;
          btn.setAttribute('aria-label', item.nameId);
          const lockHtml = !isOwned ? '<span class="dot-lock-ico"><svg class="ui-ico" style="width:10px;height:10px;" viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"></rect><path d="M8 11V7a4 4 0 0 1 8 0v4"></path></svg></span>' : '';
          if (thumbUrl) {
            btn.innerHTML = `<img class="dot-thumb-img" src="${thumbUrl}" alt="" decoding="async" />${lockHtml}`;
          } else {
            btn.innerHTML = lockHtml;
          }
          btn.addEventListener('click', () => {
            sound.unlock();
            const shopTitle = wrap.closest('.shop-strip')?.querySelector('.shop-title')?.textContent?.trim() || '';
            tryUnlockOrEquip(cat, item, settingKey, rerender, shopTitle);
          });
          const lbl = document.createElement('span');
          lbl.className = `dot-cost${isOwned ? ' owned' : ''}`;
          lbl.textContent = isOwned ? (isSel ? '✓' : t('freeTag')) : `${item.cost}★`;
          cell.appendChild(btn);
          cell.appendChild(lbl);
          wrap.appendChild(cell);
        });
        const cur = items.find(x => x.id === selectedId) || items[0];
        { const _nl = _byId(nameLabelId); if (_nl) _nl.textContent = settings.lang === 'en' ? cur.nameEn : cur.nameId; }


      }

      function renderLevels() {
        const totalS = getKelerengStars();
        document.getElementById('kl-bank-stars').textContent = String(getAvailableStars());
        document.getElementById('lvl-progress-title').textContent = `Level ${progress.highestUnlocked} / ${TOTAL_LEVELS}`;
        document.getElementById('lvl-progress-stars').textContent = t('starsProgress')(totalS, TOTAL_LEVELS * 3);
        document.getElementById('btn-lvl-continue').textContent = t('continueLvl')(progress.highestUnlocked);

        // Daily & Endless status badges
        const klDailyDone = isDailyDone('kelereng');
        const db = document.getElementById('kl-daily-badge');
        db.textContent = klDailyDone ? t('dailyDone') : '+3 ★';
        db.classList.toggle('done', klDailyDone);
        document.getElementById('kl-daily-sub').textContent = getTodayKey();

        document.getElementById('kl-endless-badge').textContent = `Best W${meta.klEndless.bestWave}`;
        document.getElementById('kl-endless-sub').textContent =
          settings.lang === 'en' ? `Best ${meta.klEndless.bestScore} marbles` : `Rekor ${meta.klEndless.bestScore} kelereng`;

        renderShopDots('gaco-dots', GACO_OPTIONS, 'gaco', settings.gacoId, 'gacoId', 'kl-gaco-name', renderLevels);

        // Chapter tabs (5 chapters x 20 levels = 100 levels)
        const tabsEl = document.getElementById('chapter-tabs');
        tabsEl.innerHTML = '';
        CHAPTERS.forEach(ch => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `chapter-tab${activeChapter === ch.id ? ' active' : ''}`;
          btn.textContent = settings.lang === 'en' ? ch.nameEn : ch.nameId;
          btn.addEventListener('click', () => {
            sound.unlock();
            sound.playUiTap();
            activeChapter = ch.id;
            renderLevels();
          });
          tabsEl.appendChild(btn);
        });

        // Level buttons grid
        const ch = CHAPTERS[activeChapter] || CHAPTERS[0];
        const grid = document.getElementById('level-grid');
        grid.innerHTML = '';
        for (let lvl = ch.start; lvl <= ch.end; lvl++) {
          const unlocked = !!settings.unlockAll || (lvl <= progress.highestUnlocked);
          const earned = Number(progress.stars[String(lvl)]) || 0;
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `lvl-btn${unlocked ? '' : ' locked'}${lvl === progress.highestUnlocked ? ' current' : ''}`;

          if (unlocked) {
            const starsHtml = [1, 2, 3].map(n => `<span class="${n <= earned ? 'on' : ''}">★</span>`).join('');
            btn.innerHTML = `<span class="lvl-num">${lvl}</span><span class="lvl-stars">${starsHtml}</span>`;
            btn.addEventListener('click', () => {
              sound.unlock();
              sound.playUiTap();
              startLevel(lvl);
            });
          } else {
            btn.innerHTML = `<span class="lvl-num">${lvl}</span><span class="lvl-lock"><svg class="ui-ico" style="width:12px;height:12px;" viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"></rect><path d="M8 11V7a4 4 0 0 1 8 0v4"></path></svg></span>`;
            btn.addEventListener('click', () => {
              showToast(settings.lang === 'en' ? `Clear Level ${lvl - 1} to unlock!` : `Kelarin Level ${lvl - 1} dulu ya!`, 1500);
            });
          }
          grid.appendChild(btn);
        }
      }

      function setSwitchVisual(id, on) {
        const el = document.getElementById(id);
        el.classList.toggle('on', on);
        el.querySelector('.switch-knob').textContent = on ? '✓' : '×';
      }

      function getFpsCap() {
        return settings.maxFps === 1 ? 30 : (settings.maxFps === 2 ? 45 : 60);
      }

      function renderSettingsUI() {
        document.getElementById('inp-volume').value = Math.round(settings.volume * 100);
        document.getElementById('val-volume').textContent = `${Math.round(settings.volume * 100)}%`;
        setSwitchVisual('sw-sfx', settings.sfx);
        setSwitchVisual('sw-music', settings.music);
        {
          const bm = settings.bgmMode || 'auto';
          const en = settings.lang === 'en';
          const lblBgm = document.getElementById('lbl-bgm-mood');
          const subBgm = document.getElementById('sub-bgm-mood');
          if (lblBgm) lblBgm.textContent = en ? 'Music Mood (BGM)' : 'Nuansa Musik (BGM)';
          if (subBgm) subBgm.textContent = en ? 'Auto-adapts to each game mood, or lock your favorite' : 'Otomatis berubah sesuai suasana game, atau pilih langsung';
          const mLabels = en
            ? { auto: 'Auto (Per Game)', sore: 'Golden Hour', pasar: 'Night Market', chiptune: 'Chiptune 8-bit', duel: 'Tense Duel' }
            : { auto: 'Otomatis (Sesuai Game)', sore: 'Halaman Sore', pasar: 'Pasar Malam', chiptune: 'Chiptune 8-bit', duel: 'Duel Tegang' };
          document.querySelectorAll('#bgm-mood-pills .bgm-mood-btn').forEach(btn => {
            const k = btn.dataset.bgm;
            const sp = btn.querySelector('span');
            if (mLabels[k]) { if (sp) sp.textContent = mLabels[k]; else btn.textContent = mLabels[k]; }
            btn.classList.toggle('active', k === bm);
          });
          if (typeof sound !== 'undefined' && sound._updateBgmBadge) sound._updateBgmBadge();
        }
        setSwitchVisual('sw-vib', settings.vibration);
        setSwitchVisual('sw-guide', settings.aimGuide);

        const _resEl = document.getElementById('inp-res');
        const _resTxt = t('resLabels')[settings.resolution - 1] || 'High';
        if (_resEl) { _resEl.value = settings.resolution; _resEl.badge = _resTxt; }
        document.getElementById('val-res').textContent = _resTxt;

        const _fpsEl = document.getElementById('inp-fps');
        const _fpsTxt = `${getFpsCap()} FPS`;
        if (_fpsEl) { _fpsEl.value = settings.maxFps; _fpsEl.badge = String(getFpsCap()); }
        document.getElementById('val-fps').textContent = _fpsTxt;
        const _fln = document.getElementById('fps-live-num'); if (_fln) _fln.textContent = String(getFpsCap());
        document.getElementById('val-lang').textContent = t('langName');
        const inpSetNm = document.getElementById('inp-set-player-name');
        if (inpSetNm) inpSetNm.value = settings.playerName || '';
      }

      
      function closeOverlays() {
        document.querySelectorAll('.overlay').forEach(el => { el.classList.remove('is-open'); el.classList.add('hidden'); });
        if (typeof window.gnCoachForceDismiss === 'function') window.gnCoachForceDismiss({ keepPaused: true });
      }
      /* [Game module js/games/kelereng.js loaded on demand] */
/* =====================================================================
         8. SETTINGS LIVE FPS PREVIEW BOX (Exact Nod to Screenshot 14!)
         ===================================================================== */
      const prevCanvas = document.getElementById('fps-preview-canvas');
      const prevCtx = prevCanvas ? prevCanvas.getContext('2d') : null;
      let prevPhase = 0;

      function renderFpsPreview(dt) {
        if (!prevCanvas || !prevCtx) return;
        prevPhase += dt * 3.1;
        const pw = prevCanvas.width;
        const ph = prevCanvas.height;
        prevCtx.clearRect(0, 0, pw, ph);

        const y = ph * 0.56 + Math.sin(prevPhase) * 24;
        const x = pw * 0.54 + Math.cos(prevPhase * 0.6) * 8;
        const r = 18;

        // Soft shadow
        prevCtx.fillStyle = 'rgba(130, 74, 38, 0.18)';
        prevCtx.beginPath();
        prevCtx.ellipse(x + 3, ph * 0.84, 16, 5, 0, 0, Math.PI * 2);
        prevCtx.fill();

        // Smooth white/glossy bouncing marble preview
        const g = prevCtx.createRadialGradient(x - 5, y - 5, 2, x, y, r);
        g.addColorStop(0, '#ffffff');
        g.addColorStop(0.85, '#fff6eb');
        g.addColorStop(1, '#e6c5a8');
        prevCtx.fillStyle = g;
        prevCtx.beginPath();
        prevCtx.arc(x, y, r, 0, Math.PI * 2);
        prevCtx.fill();
      }

      /* =====================================================================
         9. BUTTON & SETTINGS EVENT WIRING
         ===================================================================== */
      function openSettings(fromView) {
        if (typeof window.gnCoachForceDismiss === 'function') window.gnCoachForceDismiss({ keepPaused: true });
        settingsReturnView = fromView;
        showView('settings');
      }

      function openPauseMenu() {
        if (typeof window.gnCoachSuspendForPause === 'function') window.gnCoachSuspendForPause();
        { const bl = document.getElementById('btn-pause-layout'); if (bl) { const isUt = activeView === 'ulartangga'; bl.classList.toggle('hidden', !isUt); bl.style.display = isUt ? '' : 'none'; bl.textContent = settings.lang === 'en' ? 'Adjust Layout' : 'Atur Tampilan'; } }
        if (activeView === 'remi') {
          if (rm.phase === 'ended') return;
          rm.phaseBeforePause = rm.phase === 'paused' ? rm.phaseBeforePause : rm.phase;
          rm.phase = 'paused';
          document.getElementById('pause-badge').textContent = rm.mode === 'level' ? `Remi • Level ${rm.level}` : (rm.mode === 'daily' ? 'Tantangan Harian' : (rm.mode === 'endless' ? `Remi • Streak ${rm.endlessStreak}` : 'Remi • Main Bebas'));
          document.getElementById('btn-pause-levels').textContent = 'Menu Kartu Remi';
          document.getElementById('overlay-pause').classList.remove('hidden');
          return;
        }
        if (activeView === 'domino') {
          if (dm.phase === 'ended') return;
          dm.phaseBeforePause = dm.phase === 'paused' ? dm.phaseBeforePause : dm.phase;
          dm.phase = 'paused';
          document.getElementById('pause-badge').textContent = dm.mode === 'level' ? `Kartu Domino • Level ${dm.level}` : (dm.mode === 'daily' ? 'Tantangan Harian' : (dm.mode === 'endless' ? `Gaple • Streak ${dm.endlessStreak}` : 'Kartu Domino • Gaple'));
          document.getElementById('btn-pause-levels').textContent = 'Menu Kartu Domino';
          document.getElementById('overlay-pause').classList.remove('hidden');
          return;
        }
        if (V14_ENGINES[activeView]) {
          const eng = V14_ENGINES[activeView];
          if (eng.st.phase === 'ended') return;
          eng.st.holdDir = 0; eng.st.softDrop = false;
          if (typeof eng.onPause === 'function') eng.onPause();
          eng.st.phaseBeforePause = eng.st.phase === 'paused' ? eng.st.phaseBeforePause : eng.st.phase;
          eng.st.phase = 'paused';
          document.getElementById('pause-badge').textContent = eng.st.mode === 'pvp' ? `${eng.title} • 1 vs 1` : (eng.st.mode === 'endless' ? `${eng.title} Endless` : (eng.st.mode === 'daily' ? t('dailyTitle') : `${eng.title} • Level ${eng.st.level}`));
          document.getElementById('btn-pause-levels').textContent = t('selectLevel');
          document.getElementById('overlay-pause').classList.remove('hidden');
          return;
        }
        if (activeView === 'karambol') {
          if (km.phase === 'ended') return;
          km.phaseBeforePause = km.phase === 'paused' ? km.phaseBeforePause : km.phase;
          km.phase = 'paused';
          document.getElementById('pause-badge').textContent = km.mode === 'endless' ? 'Meja Endless' : (km.mode === 'daily' ? t('dailyTitle') : `Karambol • Level ${km.level}`);
          document.getElementById('btn-pause-levels').textContent = t('selectLevel');
          document.getElementById('overlay-pause').classList.remove('hidden');
          return;
        }
        if (activeView === 'bebek') {
          if (bb.phase === 'ended') return;
          bb.phaseBeforePause = bb.phase === 'paused' ? bb.phaseBeforePause : bb.phase;
          bb.phase = 'paused';
          document.getElementById('pause-badge').textContent = bb.mode === 'endless' ? 'Galeri Endless' : (bb.mode === 'daily' ? t('dailyTitle') : `Tembak Bebek • Level ${bb.level}`);
          document.getElementById('btn-pause-levels').textContent = t('selectLevel');
          document.getElementById('overlay-pause').classList.remove('hidden');
          return;
        }
        if (activeView === 'karung') {
          if (kr.phase === 'ended') return;
          kr.phaseBeforePause = kr.phase === 'paused' ? kr.phaseBeforePause : kr.phase;
          kr.phase = 'paused';
          if (typeof kr.onPause === 'function') kr.onPause();
          document.getElementById('pause-badge').textContent = kr.mode === 'endless' ? 'Maraton Karung' : (kr.mode === 'daily' ? t('dailyTitle') : `Balap Karung • Level ${kr.level}`);
          document.getElementById('btn-pause-levels').textContent = t('selectLevel');
          document.getElementById('overlay-pause').classList.remove('hidden');
          return;
        }
        if (activeView === 'air') {
          if (ar.phase === 'ended') return;
          ar.phaseBeforePause = ar.phase === 'paused' ? ar.phaseBeforePause : ar.phase;
          ar.phase = 'paused';
          if (typeof ar.onPause === 'function') ar.onPause();
          document.getElementById('pause-badge').textContent = ar.mode === 'endless' ? `Gelang Air • Stage ${ar.stage}` : (ar.mode === 'daily' ? t('dailyTitle') : `Gelang Air • Level ${ar.level}`);
          document.getElementById('btn-pause-levels').textContent = t('selectLevel');
          document.getElementById('overlay-pause').classList.remove('hidden');
          return;
        }
        if (activeView === 'layangan') {
          if (ly.phase === 'ended') return;
          ly.phaseBeforePause = ly.phase === 'paused' ? ly.phaseBeforePause : ly.phase;
          ly.phase = 'paused';
          if (typeof ly.onPause === 'function') ly.onPause();
          document.getElementById('pause-badge').textContent = ly.mode === 'endless' ? `Langit Endless` : (ly.mode === 'daily' ? t('dailyTitle') : `Adu Layangan • Level ${ly.level}`);
          document.getElementById('btn-pause-levels').textContent = t('selectLevel');
          document.getElementById('overlay-pause').classList.remove('hidden');
          return;
        }
        if (activeView === 'botol') {
          if (bt.phase === 'ended') return;
          bt.phaseBeforePause = bt.phase === 'paused' ? bt.phaseBeforePause : bt.phase;
          bt.phase = 'paused';
          document.getElementById('pause-badge').textContent = bt.mode === 'endless' ? `Mancing Endless` : (bt.mode === 'daily' ? t('dailyTitle') : `Mancing Botol • Level ${bt.level}`);
          document.getElementById('btn-pause-levels').textContent = t('selectLevel');
          document.getElementById('overlay-pause').classList.remove('hidden');
          return;
        }
        if (activeView === 'wadah') {
          if (wd.phase === 'ended') return;
          wd.phaseBeforePause = wd.phase === 'paused' ? wd.phaseBeforePause : wd.phase;
          wd.phase = 'paused';
          document.getElementById('pause-badge').textContent = wd.mode === 'endless' ? `Ping Pong • Wave ${wd.wave}` : (wd.mode === 'daily' ? t('dailyTitle') : `Lempar Ping Pong • Level ${wd.level}`);
          document.getElementById('btn-pause-levels').textContent = t('selectLevel');
          document.getElementById('overlay-pause').classList.remove('hidden');
          return;
        }
        if (activeView === 'tutup') {
          if (tt.phase === 'ended') return;
          tt.phaseBeforePause = tt.phase === 'paused' ? tt.phaseBeforePause : tt.phase;
          tt.phase = 'paused';
          document.getElementById('pause-badge').textContent = tt.mode === 'endless' ? `Tutup Endless` : (tt.mode === 'daily' ? t('dailyTitle') : `Tutup Lingkaran • Level ${tt.level}`);
          document.getElementById('btn-pause-levels').textContent = t('selectLevel');
          document.getElementById('overlay-pause').classList.remove('hidden');
          return;
        }
        if (activeView === 'kaleng') {
          if (kn.phase === 'ended') return;
          kn.phaseBeforePause = kn.phase === 'paused' ? kn.phaseBeforePause : kn.phase;
          kn.phase = 'paused';
          document.getElementById('pause-badge').textContent = kn.mode === 'endless' ? `Kaleng • Wave ${kn.wave}` : (kn.mode === 'daily' ? t('dailyTitle') : `Lempar Kaleng • Level ${kn.level}`);
          document.getElementById('btn-pause-levels').textContent = t('selectLevel');
          document.getElementById('overlay-pause').classList.remove('hidden');
          return;
        }
        if (activeView === 'gelang') {
          if (gl.phase === 'ended') return;
          gl.phaseBeforePause = gl.phase === 'paused' ? gl.phaseBeforePause : gl.phase;
          gl.phase = 'paused';
          document.getElementById('pause-badge').textContent = gl.mode === 'endless' ? `Gelang • Wave ${gl.wave}` : (gl.mode === 'daily' ? t('dailyTitle') : `Lempar Gelang • Level ${gl.level}`);
          document.getElementById('btn-pause-levels').textContent = t('selectLevel');
          document.getElementById('overlay-pause').classList.remove('hidden');
          return;
        }
        if (activeView === 'hockey') {
          if (hk.phase === 'ended') return;
          hk.phaseBeforePause = hk.phase === 'paused' ? hk.phaseBeforePause : hk.phase;
          hk.phase = 'paused';
          document.getElementById('pause-badge').textContent = hk.playMode === 'level' ? `Air Hockey • Level ${hk.level}` : (hk.playMode === 'endless' ? `Hockey • Streak ${hk.streak}` : `Air Hockey • ${hkModeLabel()}`);
          document.getElementById('btn-pause-levels').textContent = t('cgChangeMode');
          document.getElementById('overlay-pause').classList.remove('hidden');
          return;
        }
        if (activeView === 'buaya') {
          if (by.phase === 'ended') return;
          by.phaseBeforePause = by.phase === 'paused' ? by.phaseBeforePause : by.phase;
          by.phase = 'paused';
          document.getElementById('pause-badge').textContent = by.mode === 'endless' ? `Pukul Binatang • Stage ${by.stage}` : (by.mode === 'daily' ? t('dailyTitle') : `Pukul Binatang • Level ${by.level}`);
          document.getElementById('btn-pause-levels').textContent = t('selectLevel');
          document.getElementById('overlay-pause').classList.remove('hidden');
          return;
        }
        if (activeView === 'gasing') {
          if (gs.phase === 'ended') return;
          gs.phaseBeforePause = gs.phase === 'paused' ? gs.phaseBeforePause : gs.phase;
          gs.phase = 'paused';
          sound.updateGasingHum(0);
          document.getElementById('pause-badge').textContent = gs.mode === 'endless' ? `Gasing • Wave ${gs.wave}` : (gs.mode === 'daily' ? t('dailyTitle') : `Gasing • Level ${gs.level}`);
          document.getElementById('btn-pause-levels').textContent = t('selectLevel');
          document.getElementById('overlay-pause').classList.remove('hidden');
          return;
        }
        if (activeView === 'congklak') {
          if (cg.phase === 'ended') return;
          cg.phaseBeforePause = cg.phase === 'paused' ? cg.phaseBeforePause : cg.phase;
          cg.phase = 'paused';
          document.getElementById('pause-badge').textContent = cg.playMode === 'level' ? `Congklak • Level ${cg.level}` : `Congklak • ${cgModeLabel()}`;
          document.getElementById('btn-pause-levels').textContent = t('cgChangeMode');
          document.getElementById('overlay-pause').classList.remove('hidden');
          return;
        }
        if (state.phase === 'won' || state.phase === 'lost') return;
        state.phaseBeforePause = state.phase === 'paused' ? state.phaseBeforePause : state.phase;
        state.phase = 'paused';
        sound.updateRolling(0);
        document.getElementById('pause-badge').textContent = state.mode === 'endless' ? `Endless • Wave ${state.endlessWave}` : (state.mode === 'daily' ? t('dailyTitle') : `Level ${state.level}`);
        document.getElementById('btn-pause-levels').textContent = t('selectLevel');
        document.getElementById('overlay-pause').classList.remove('hidden');
      }

      // Hub
      (function bindSoonRequestModal() {
        const ov = document.getElementById('overlay-soon-request');
        const bNo = document.getElementById('btn-soon-req-no');
        const bYes = document.getElementById('btn-soon-req-yes');
        if (!ov) return;
        const closeModal = () => ov.classList.add('hidden');
        if (bNo) bNo.addEventListener('click', () => { sound.unlock(); sound.playUiTap(); setTimeout(closeModal, 190); });
        if (bYes) bYes.addEventListener('click', () => {
          sound.unlock(); sound.playUiTap();
          setTimeout(() => { closeModal(); afterYes(); }, 190);
        });
        const afterYes = () => {
          openSettings('hub');
          requestAnimationFrame(() => {
            const fb = document.getElementById('acc-feedback');
            if (fb) {
              fb.classList.add('is-open');
              const h = fb.querySelector('.set-acc-head');
              if (h) h.setAttribute('aria-expanded', 'true');
              setTimeout(() => fb.scrollIntoView({ behavior: 'smooth', block: 'center' }), 180);
            }
          });
        };
        ov.addEventListener('click', (e) => { if (e.target === ov) { sound.unlock(); sound.playUiTap(); closeModal(); } });
      })();

      document.getElementById('btn-hub-settings').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); openSettings('hub'); });

      // Level Select
      document.getElementById('btn-lvl-back').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); showView('hub'); });
      document.getElementById('btn-lvl-settings').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); openSettings('levels'); });
      document.getElementById('btn-lvl-continue').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startLevel(progress.highestUnlocked, 'level'); });
      document.getElementById('btn-kl-daily').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startLevel(1, 'daily'); });
      document.getElementById('btn-kl-endless').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startLevel(1, 'endless'); });

      // Settings
      document.getElementById('btn-set-back').addEventListener('click', () => {
        sound.unlock();
        sound.playUiTap();
        if (settingsReturnView && settingsReturnView.endsWith('-pause')) {
          const target = settingsReturnView.slice(0, -6);
          showView(views[target] ? target : 'hub');
          document.getElementById('overlay-pause').classList.remove('hidden');
        } else if (settingsReturnView && views[settingsReturnView]) {
          showView(settingsReturnView);
        } else {
          showView('hub');
        }
      });

      document.getElementById('inp-volume').addEventListener('input', (e) => {
        sound.unlock();
        settings.volume = Number(e.target.value) / 100;
        document.getElementById('val-volume').textContent = `${e.target.value}%`;
        saveSettings();
        sound.applySettings();
      });

      document.getElementById('sw-sfx').addEventListener('click', () => {
        sound.unlock();
        settings.sfx = !settings.sfx;
        saveSettings();
        sound.applySettings();
        renderSettingsUI();
        if (settings.sfx) sound.playUiTap();
      });

      document.getElementById('sw-music').addEventListener('click', () => {
        sound.unlock();
        settings.music = !settings.music;
        saveSettings();
        sound.applySettings();
        renderSettingsUI();
      });

      document.querySelectorAll('#bgm-mood-pills .bgm-mood-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          sound.unlock();
          settings.bgmMode = btn.dataset.bgm || 'auto';
          if (!settings.music) {
            settings.music = true;
          }
          saveSettings();
          sound.applySettings();
          sound.syncBgmMood(activeView, true);
          renderSettingsUI();
        });
      });

      document.getElementById('sw-vib').addEventListener('click', () => {
        sound.unlock(); sound.playUiTap();
        settings.vibration = !settings.vibration;
        saveSettings();
        renderSettingsUI();
        if (settings.vibration) doVibrate(18);
      });

      document.getElementById('sw-guide').addEventListener('click', () => {
        sound.unlock(); sound.playUiTap();
        settings.aimGuide = !settings.aimGuide;
        saveSettings();
        renderSettingsUI();
      });

      document.getElementById('inp-res').addEventListener('input', (e) => {
        settings.resolution = Number(e.target.value);
        saveSettings();
        renderSettingsUI();
        if (typeof resize === 'function') resize();
        if (typeof cgResize === 'function') cgResize();
        if (typeof gsResize === 'function') gsResize();
        if (typeof byResize === 'function') byResize();
        if (typeof hkResize === 'function') hkResize();
        if (typeof knResize === 'function') knResize();
        if (typeof glResize === 'function') glResize();
        if (typeof btResize === 'function') btResize();
        if (typeof wdResize === 'function') wdResize();
        if (typeof ttResize === 'function') ttResize();
        if (typeof arResize === 'function') arResize();
        if (typeof lyResize === 'function') lyResize();
        if (typeof krResize === 'function') krResize();
        if (typeof bbResize === 'function') bbResize();
        if (typeof kmResize === 'function') kmResize();
        v14ResizeAll();
        if (typeof rmResize === 'function') rmResize();
        if (typeof dmResize === 'function') dmResize();
      });

      document.getElementById('inp-fps').addEventListener('input', (e) => {
        settings.maxFps = Number(e.target.value);
        saveSettings();
        renderSettingsUI();
      });

      document.getElementById('btn-lang').addEventListener('click', () => {
        sound.unlock(); sound.playUiTap();
        settings.lang = settings.lang === 'id' ? 'en' : 'id';
        saveSettings();
        applyThemeAndLanguage();
        renderSettingsUI();
      });

      document.getElementById('btn-reset-progress').addEventListener('click', () => {
        sound.unlock(); sound.playUiTap();
        document.getElementById('overlay-confirm').classList.remove('hidden');
      });
      document.getElementById('btn-confirm-no').addEventListener('click', () => {
        document.getElementById('overlay-confirm').classList.add('hidden');
      });
      document.getElementById('btn-confirm-yes').addEventListener('click', () => {
        progress = { ...DEFAULT_PROGRESS, stars: {} };
        cgStats = { ...DEFAULT_CG_STATS };
        meta = JSON.parse(JSON.stringify(DEFAULT_META));
        settings.kuraSkin = 'nostalgia';
        if (typeof kuraApplyTheme === 'function') kuraApplyTheme();
        settings.gacoId = 'biru';
        settings.cgSeedId = 'kuwuk';
        settings.bkBallId = 'classic';
        settings.gsTopId = 'jati';
        settings.byMalletId = 'red';
        settings.cpClawId = 'chrome';
        settings.pnBallId = 'classic';
        settings.hkThemeId = 'neon';
        settings.knBallId = 'perca';
        settings.glRingId = 'rotan';
        settings.btRodId = 'kuning';
        settings.wdCoinId = 'kuningan';
        settings.ttDiscId = 'seng';
        settings.arCaseId = 'koral';
        settings.ikRodId = 'merah';
        settings.lyKiteId = 'merahputih';
        settings.krSackId = 'goni';
        settings.krArenaId = 'kampung';
          settings.krCharId = 'merah';
          settings.krChar2Id = 'pink';
          settings.krP1Name = 'Player 1';
          settings.krP2Name = 'Player 2';
        settings.kpCrackerId = 'putih';
        settings.ppGripId = 'polos';
        settings.difficulty = 'medium';
        settings.tjCardId = 'monster';
        settings.ykRopeId = 'pelangi';
        settings.bbGunId = 'kayu';
        settings.kmStrikerId = 'gading';
        settings.ktSlingId = 'jambu';
        settings.tmCarId = 'magnum';
        settings.blBallId = 'pink';
        settings.tbTeamId = 'merah';
        settings.psTokenId = 'emas';
        settings.ekSkinId = 's0';
        settings.gbSkinId = 's0';
        settings.egSkinId = 's0';
        settings.sdSkinId = 's0';
        settings.pkSkinId = 's0';
        settings.skSkinId = 's0';
        settings.gmSkinId = 's0';
        settings.drSkinId = 's0';
        settings.lcSkinId = 's0';
        settings.pgSkinId = 's0';
        settings.utSkinId = 's0';
        settings.pwSkinId = 's0';
        settings.soSkinId = 's0';
        settings.suSkinId = 's0';
        settings.nkSkinId = 's0';
        settings.cySkinId = 's0';
        settings.pbSkinId = 's0';
        settings.brSkinId = 's0';
        settings.kdSkinId = 's0';
        settings.baSkinId = 's0';
        settings.srSkinId = 's0';
        settings.plSkinId = 's0';
        settings.gnCoachSeen = {};
        settings.bxSkinId = 's0';
        settings.gcSkinId = 's0';
        settings.gcStadiumId = 'biru';
        settings.bpSkinId = 's0';
        settings.ctSkinId = 's0';
        settings.ctPlayColor = 'w';
        settings.ctCamMode = '3d';
        settings.rmSkinId = 'batik';
        settings.dmSkinId = 'gading';
        saveProgress();
        saveCgStats();
        saveMeta();
        saveSettings();
        document.getElementById('overlay-confirm').classList.add('hidden');
        showToast(t('resetDone'), 1800);
      });

      // In-Game HUD & Overlays
      document.getElementById('btn-pause').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); openPauseMenu(); });
      document.getElementById('btn-game-menu').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); openPauseMenu(); });
      document.getElementById('btn-restart').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startLevel(state.level, state.mode); });

      document.getElementById('btn-intro-ok').addEventListener('click', () => {
        sound.unlock(); sound.playUiTap();
        settings.seenTutorial = true;
        saveSettings();
        document.getElementById('overlay-intro').classList.add('hidden');
        state.phase = 'aiming';
        showToast(t('dragHint'), 2100);
      });

      document.getElementById('btn-pause-resume').addEventListener('click', () => {
        sound.unlock(); sound.playUiTap();
        document.getElementById('overlay-pause').classList.add('hidden');
        if (typeof window.gnCoachResumeSuspended === 'function' && window.gnCoachResumeSuspended()) return;
        if (activeView === 'remi') {
          rm.phase = rm.phaseBeforePause || 'draw';
        } else if (activeView === 'domino') {
          dm.phase = dm.phaseBeforePause || 'turn';
        } else if (V14_ENGINES[activeView]) {
          const eng = V14_ENGINES[activeView];
          eng.st.phase = eng.st.phaseBeforePause || 'playing';
          if (eng.onResume) eng.onResume();
        } else if (activeView === 'karambol') {
          km.phase = km.phaseBeforePause || 'aiming';
        } else if (activeView === 'bebek') {
          bb.phase = bb.phaseBeforePause || 'playing';
        } else if (activeView === 'karung') {
          kr.phase = kr.phaseBeforePause || 'playing';
        } else if (activeView === 'air') {
          ar.phase = ar.phaseBeforePause || 'playing';
        } else if (activeView === 'layangan') {
          ly.phase = ly.phaseBeforePause || 'playing';
        } else if (activeView === 'botol') {
          bt.phase = bt.phaseBeforePause || 'hooking';
        } else if (activeView === 'wadah') {
          wd.phase = wd.phaseBeforePause || 'playing';
        } else if (activeView === 'tutup') {
          tt.phase = tt.phaseBeforePause || 'playing';
        } else if (activeView === 'kaleng') {
          kn.phase = kn.phaseBeforePause || 'playing';
        } else if (activeView === 'gelang') {
          gl.phase = gl.phaseBeforePause || 'playing';
        } else if (activeView === 'hockey') {
          hk.phase = hk.phaseBeforePause || 'playing';
        } else if (activeView === 'buaya') {
          by.phase = by.phaseBeforePause || 'playing';
        } else if (activeView === 'gasing') {
          gs.phase = gs.phaseBeforePause || 'playing';
        } else if (activeView === 'congklak') {
          cg.phase = cg.phaseBeforePause || 'idle';
        } else {
          state.phase = state.phaseBeforePause || 'aiming';
        }
      });
      document.getElementById('btn-pause-restart').addEventListener('click', () => {
        sound.unlock(); sound.playUiTap();
        if (typeof window.gnCoachForceDismiss === 'function') window.gnCoachForceDismiss({ keepPaused: true });
        if (activeView === 'remi') startRemiMatch(rm.mode, rm.level, { count: rm.players.length, format: rm.format });
        else if (activeView === 'domino') startDominoMatch(dm.mode, dm.level, { humanCount: dmHumanCount(), aiDiff: dm.aiDiff, format: dm.format });
        else if (V14_ENGINES[activeView]) { const e = V14_ENGINES[activeView]; v14StartMatch(activeView, e.st.mode, e.st.level); }
        else if (activeView === 'karambol') startKarambolMatch(km.mode, km.level);
        else if (activeView === 'bebek') startBebekMatch(bb.mode, bb.level);
        else if (activeView === 'karung') startKarungMatch(kr.mode, kr.level);
        else if (activeView === 'air') startAirMatch(ar.mode, ar.level);
        else if (activeView === 'layangan') startLayanganMatch(ly.mode, ly.level);
        else if (activeView === 'botol') startBotolMatch(bt.mode, bt.level);
        else if (activeView === 'wadah') startWadahMatch(wd.mode, wd.level);
        else if (activeView === 'tutup') startTutupMatch(tt.mode, tt.level);
        else if (activeView === 'kaleng') startKalengMatch(kn.mode, kn.level);
        else if (activeView === 'gelang') startGelangMatch(gl.mode, gl.level);
        else if (activeView === 'hockey') startHockeyMatch(hk.playMode, hk.level, false);
        else if (activeView === 'buaya') startBuayaMatch(by.mode, by.level);
        else if (activeView === 'gasing') startGasingMatch(gs.mode, gs.level);
        else if (activeView === 'congklak') startCongklakMatch(cg.playMode, cg.level, false);
        else startLevel(state.level, state.mode);
      });
      document.getElementById('btn-pause-levels').addEventListener('click', () => {
        sound.unlock(); sound.playUiTap();
        if (typeof window.gnCoachForceDismiss === 'function') window.gnCoachForceDismiss({ keepPaused: true });
        closeOverlays();
        if (activeView === 'remi') {
          rmActiveChapter = Math.floor((rm.level - 1) / 10);
          showView('remiMenu');
        } else if (activeView === 'domino') {
          dmActiveChapter = Math.floor((dm.level - 1) / 10);
          showView('dominoMenu');
        } else if (V14_ENGINES[activeView]) {
          const e = V14_ENGINES[activeView];
          v14ActiveChap[activeView] = Math.floor((e.st.level - 1) / 10);
          showView(activeView + 'Menu');
        } else if (activeView === 'karambol') {
          kmActiveChapter = Math.floor((km.level - 1) / 10);
          showView('karambolMenu');
        } else if (activeView === 'bebek') {
          bbActiveChapter = Math.floor((bb.level - 1) / 10);
          showView('bebekMenu');
        } else if (activeView === 'karung') {
          krActiveChapter = Math.floor((kr.level - 1) / 10);
          showView('karungMenu');
        } else if (activeView === 'air') {
          arActiveChapter = Math.floor((ar.level - 1) / 10);
          showView('airMenu');
        } else if (activeView === 'layangan') {
          lyActiveChapter = Math.floor((ly.level - 1) / 10);
          showView('layanganMenu');
        } else if (activeView === 'botol') {
          btActiveChapter = Math.floor((bt.level - 1) / 10);
          showView('botolMenu');
        } else if (activeView === 'wadah') {
          wdActiveChapter = Math.floor((wd.level - 1) / 10);
          showView('wadahMenu');
        } else if (activeView === 'tutup') {
          ttActiveChapter = Math.floor((tt.level - 1) / 10);
          showView('tutupMenu');
        } else if (activeView === 'kaleng') {
          knActiveChapter = Math.floor((kn.level - 1) / 10);
          showView('kalengMenu');
        } else if (activeView === 'gelang') {
          glActiveChapter = Math.floor((gl.level - 1) / 10);
          showView('gelangMenu');
        } else if (activeView === 'hockey') {
          hkActiveChapter = Math.floor((hk.level - 1) / 10);
          showView('hockeyMenu');
        } else if (activeView === 'buaya') {
          byActiveChapter = Math.floor((by.level - 1) / 10);
          showView('buayaMenu');
        } else if (activeView === 'gasing') {
          gsActiveChapter = Math.floor((gs.level - 1) / 10);
          showView('gasingMenu');
        } else if (activeView === 'congklak') {
          cgActiveChapter = Math.floor((cg.level - 1) / 10);
          showView('congklakMenu');
        } else {
          activeChapter = Math.floor((state.level - 1) / 20);
          showView('levels');
        }
      });
      document.getElementById('btn-pause-settings').addEventListener('click', () => {
        sound.unlock(); sound.playUiTap();
        if (typeof window.gnCoachForceDismiss === 'function') window.gnCoachForceDismiss({ keepPaused: true });
        document.getElementById('overlay-pause').classList.add('hidden');
        const tag = `${activeView}-pause`;
        openSettings(tag);
      });
      document.getElementById('btn-pause-quit').addEventListener('click', () => {
        sound.unlock(); sound.playUiTap();
        if (typeof window.gnCoachForceDismiss === 'function') window.gnCoachForceDismiss({ keepPaused: true });
        closeOverlays();
        showView('hub');
      });

      // End Screen buttons
      document.getElementById('btn-end-next').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startLevel(state.level + 1); });
      document.getElementById('btn-end-replay').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startLevel(state.level, state.mode); });
      document.getElementById('btn-end-levels').addEventListener('click', () => {
        sound.unlock(); sound.playUiTap();
        closeOverlays();
        activeChapter = Math.floor((state.level - 1) / 20);
        showView('levels');
      });
      document.getElementById('btn-end-quit').addEventListener('click', () => {
        sound.unlock(); sound.playUiTap();
        closeOverlays();
        showView('hub');
      });


      
      /* [Game module js/games/congklak.js loaded on demand] */

      /* [Game module js/games/gasing.js loaded on demand] */

      /* [Game module js/games/buaya.js loaded on demand] */

      /* [Game module js/games/hockey.js loaded on demand] */

      /* [Game module js/games/kaleng.js loaded on demand] */

      /* [Game module js/games/gelang.js loaded on demand] */

      /* [Game module js/games/botol.js loaded on demand] */

      /* [Game module js/games/wadah.js loaded on demand] */

      /* [Game module js/games/tutup.js loaded on demand] */

      /* [Game module js/games/air.js loaded on demand] */

      /* [Game module js/games/layangan.js loaded on demand] */

      /* [Game module js/games/karung.js loaded on demand] */
/* =====================================================================
         9T. DYNAMIC DIFFICULTY SELECTOR MOUNT (Injected in ALL 22 Game Menus + Settings!)
         ===================================================================== */
      function buildDiffStripNode() {
        const wrap = document.createElement('div');
        wrap.className = 'diff-strip';
        wrap.innerHTML = `
          <div class="diff-head">
            <span class="diff-title">${t('diffTitle')}</span>
            <span class="diff-active-desc"></span>
          </div>
          <div class="diff-pills">
            <button type="button" class="diff-pill" data-diff="easy">Easy</button>
            <button type="button" class="diff-pill" data-diff="medium">Medium</button>
            <button type="button" class="diff-pill" data-diff="hard">Hard</button>
            <button type="button" class="diff-pill" data-diff="extrahard">Extra</button>
          </div>
        `;
        wrap.querySelectorAll('.diff-pill').forEach(btn => {
          btn.addEventListener('click', () => {
            sound.unlock();
            sound.playUiTap();
            settings.difficulty = btn.dataset.diff;
            saveSettings();
            syncDifficultyBars();
            updateHudDiffChip(activeView);
            const d = getDiff();
            showToast(`${settings.lang === 'en' ? d.nameEn : d.nameId}: ${settings.lang === 'en' ? d.descEn : d.descId}`, 1600);
            const drawer = wrap.closest('.gn-diff-drawer');
            if (drawer && drawer.classList.contains('is-open')) {
              setTimeout(() => {
                drawer.classList.remove('is-open');
                const trig = drawer.closest('.gn-hero-card')?.querySelector('.gn-hero-diff-pill');
                if (trig) { trig.classList.remove('is-open'); trig.setAttribute('aria-expanded', 'false'); }
              }, 160);
            }
          });
        });
        return wrap;
      }

      function mountDifficultyBars() {
        const targets = document.querySelectorAll('#view-levels .hub-container, [id$="-menu"] .hub-container');
        targets.forEach(container => {
          if (container.querySelector('.diff-strip')) return;
          const strip = buildDiffStripNode();
          const lvlPane = container.querySelector('.gn-lobby-pane[data-lpane="levels"]');
          const lvlCard = lvlPane ? lvlPane.querySelector('.gn-level-card') : null;
          if (lvlPane) {
            if (lvlCard && lvlCard.nextSibling) lvlPane.insertBefore(strip, lvlCard.nextSibling);
            else lvlPane.appendChild(strip);
          } else {
            const summary = container.querySelector('.level-summary-bar');
            if (summary && summary.nextSibling) container.insertBefore(strip, summary.nextSibling);
            else container.prepend(strip);
          }
        });
        const setSlot = document.getElementById('settings-diff-slot');
        if (setSlot && !setSlot.querySelector('.diff-strip')) setSlot.appendChild(buildDiffStripNode());
        syncDifficultyBars();
      }

      function syncDifficultyBars() {
        const d = getDiff();
        const desc = settings.lang === 'en' ? d.descEn : d.descId;
        const shortName = d.id === 'extrahard' ? 'Extra' : (settings.lang === 'en' ? d.nameEn : d.nameId);
        document.querySelectorAll('.diff-strip').forEach(strip => {
          const ttl = strip.querySelector('.diff-title');
          const dsc = strip.querySelector('.diff-active-desc');
          if (ttl) ttl.textContent = t('diffTitle');
          if (dsc) dsc.textContent = desc;
          strip.querySelectorAll('.diff-pill').forEach(p => {
            p.classList.toggle('active', p.dataset.diff === d.id);
          });
        });
        document.querySelectorAll('.gn-hero-diff-pill').forEach(pill => {
          pill.dataset.diff = d.id;
          const ico = pill.querySelector('.ghd-ico');
          const lbl = pill.querySelector('.ghd-lbl');
          if (ico) ico.textContent = d.icon;
          if (lbl) lbl.textContent = shortName;
        });
      }

      function gnTimerFmt(sec) {
        const s = Math.max(0, Math.ceil(sec || 0));
        const m = Math.floor(s / 60), r = s % 60;
        return `${m}:${String(r).padStart(2, '0')}`;
      }
      function gnTimerShow(sec, lowThreshold = 12) {
        const el = document.getElementById('hud-timer-pill');
        if (!el) return;
        const txt = gnTimerFmt(sec);
        const sp = el.querySelector('span');
        if (sp) { if (sp.textContent !== txt) sp.textContent = txt; }
        else el.innerHTML = `<svg class="ui-ico" viewBox="0 0 24 24"><circle cx="12" cy="13" r="8"></circle><path d="M12 9v4l2.5 1.5M9 2h6"></path></svg><span>${txt}</span>`;
        el.classList.add('show');
        el.classList.toggle('low', sec <= lowThreshold);
      }
      function gnTimerHide() {
        const el = document.getElementById('hud-timer-pill');
        if (!el) return;
        el.classList.remove('show', 'low');
      }
      function gnTickBeep(prevWhole, curSec) {
        const w = Math.max(0, Math.ceil(curSec));
        if (w !== prevWhole) {
          if (w > 0 && w <= 5) { try { sound.playBeep(w <= 2); } catch (_) {} }
          return w;
        }
        return prevWhole;
      }

      function updateHudDiffChip(viewName) {
        gnTimerHide();
        const chip = document.getElementById('hud-diff-chip');
        if (!chip) return;
        const isPlayView = viewName && !['splash', 'hub', 'levels', 'settings', 'remi', 'gimbot', 'nokia', 'breaker', 'pinball', 'cyclone'].includes(viewName) && !viewName.endsWith('Menu');
        if (!isPlayView) {
          chip.classList.remove('show');
          return;
        }
        const d = getDiff();
        chip.textContent = (settings.lang === 'en' ? d.nameEn : d.nameId).toUpperCase();
        chip.style.background = d.badgeBg;
        chip.classList.add('show');
        // V33: show the difficulty briefly, then get out of the way (layout keeps its slot)
        chip.classList.remove('gn-dim');
        clearTimeout(updateHudDiffChip._t);
        updateHudDiffChip._t = setTimeout(() => chip.classList.add('gn-dim'), 2200);
      }


      
      /* [Game module js/games/bebek.js loaded on demand] */

      /* [Game module js/games/karambol.js loaded on demand] */
/* =====================================================================
         9AD. FINAL 9 NOSTALGIC GAME ENGINES (V14: FULL 37-GAME COLLECTION!)
         Engklek, Gobak Sodor, Egrang Bambu, Kelereng Sendok, Paku ke Botol,
         Skee-Ball, Gimbot 9999, Dart Balon, Pukul Lonceng
         ===================================================================== */
      const v14ActiveChap = { catur:0, beyblade:0, gearclash:0, billiard:0, engklek:0, gobak:0, egrang:0, sendok:0, paku:0, skeeball:0, gimbot:0, dart:0, lonceng:0, penghapus:0, ulartangga:0, pesawat:0, sos:0, suit:0, nokia:0, cyclone:0, pinball:0, breaker:0, kendi:0, bakiak:0, serok:0, plinko:0 };
      const V14_ENGINES = {};

      function v14MakeSkins(names, cols) {
        const costs = [0, 0, 2, 3, 4, 5, 6, 7, 8, 9];
        const bonuses = [1.0, 1.04, 1.09, 1.14, 1.20, 1.22, 1.24, 1.26, 1.28, 1.30];
        return names.map((nm, i) => ({
          id: 's' + i,
          nameId: nm[0],
          nameEn: nm[1],
          cost: costs[i] !== undefined ? costs[i] : 9,
          bonus: bonuses[i] !== undefined ? bonuses[i] : (1.20 + (i - 4) * 0.02),
          col: cols[i][0],
          acc: cols[i][1],
          dotBg: `radial-gradient(circle at 32% 30%, #fffbeb, ${cols[i][0]} 56%, ${cols[i][1]} 100%)`
        }));
      }

      function v14MakeChaps(names) {
        return names.map((nm, i) => ({ id: i, nameId: `${nm[0]} (${i*10+1}–${(i+1)*10})`, nameEn: `${nm[1]} (${i*10+1}–${(i+1)*10})`, start: i*10+1, end: (i+1)*10 }));
      }

      function v14Resize(id) {
        const eng = V14_ENGINES[id];
        if (!eng || !eng.canvas) {
          if (id && typeof gnEnsureGame === 'function' && !_gnLoadedGames.has(id)) {
            gnEnsureGame(id, () => v14Resize(id));
          }
          return;
        }
        let w = Math.max(1, window.innerWidth), h = Math.max(1, window.innerHeight);
        const par = eng.canvas.parentElement;
        if (par && par.classList.contains('rduo-screen')) {
          const rect = par.getBoundingClientRect();
          if (rect.width > 40 && rect.height > 40) { w = Math.round(rect.width); h = Math.round(rect.height); }
          else { w = Math.min(480, Math.max(260, w - 44)); h = Math.max(220, Math.round(h * 0.46)); }
        }
        const dpr = getTargetDpr();
        eng.v.w = w; eng.v.h = h; eng.v.dpr = dpr; eng.v.cx = w * 0.5; eng.v.cy = h * 0.5;
        eng.v.s = Math.min(w / 380, h / 520);
        eng.canvas.width = Math.round(w * dpr); eng.canvas.height = Math.round(h * dpr);
        if (eng.onResize) eng.onResize();
      }
      function v14ResizeAll() { Object.keys(V14_ENGINES).forEach(v14Resize); }

      function v14GetSkin(id) {
        const eng = V14_ENGINES[id];
        const cur = settings[eng.p + 'SkinId'];
        return eng.skins.find(s => s.id === cur) || eng.skins[0];
      }

      function v14RenderMenu(id) {
        const eng = V14_ENGINES[id];
        if (!eng) {
          if (id && typeof gnEnsureGame === 'function') {
            gnEnsureGame(id, () => { if (V14_ENGINES[id]) v14RenderMenu(id); });
          }
          return;
        }
        const p = eng.p;
        const lvlObj = meta[p + 'Levels'] || (meta[p + 'Levels'] = { highestUnlocked: 1, stars: {} });
        const endObj = meta[p + 'Endless'] || (meta[p + 'Endless'] = { best: 0 });
        const setElT = (eid, val) => { const el = document.getElementById(eid); if (el) el.textContent = val; };
        setElT(`${p}-bank-stars`, String(getAvailableStars()));
        setElT(`${p}m-progress-title`, `Level ${lvlObj.highestUnlocked} / 50`);
        setElT(`${p}m-progress-stars`, t('starsProgress')(sumObjStars(lvlObj.stars), 150));
        setElT(`btn-${p}m-continue`, t('continueLvl')(lvlObj.highestUnlocked));
        const done = isDailyDone(id);
        const db = document.getElementById(`${p}-daily-badge`);
        if (db) {
          db.textContent = done ? t('dailyDone') : '+3 ★';
          db.classList.toggle('done', done);
        }
        setElT(`${p}-daily-sub`, getTodayKey());
        setElT(`${p}-endless-badge`, `Best ${endObj.best}`);
        renderShopDots(`${p}m-skin-dots`, eng.skins, `${p}skin`, settings[`${p}SkinId`], `${p}SkinId`, `${p}m-skin-name`, () => v14RenderMenu(id));
        if (window._gnRefreshExtraShops) window._gnRefreshExtraShops(id);

        const tabsEl = document.getElementById(`${p}-chapter-tabs`);
        tabsEl.innerHTML = '';
        eng.chapters.forEach(ch => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `chapter-tab${v14ActiveChap[id] === ch.id ? ' active' : ''}`;
          btn.textContent = settings.lang === 'en' ? ch.nameEn : ch.nameId;
          btn.addEventListener('click', () => { sound.unlock(); sound.playUiTap(); v14ActiveChap[id] = ch.id; v14RenderMenu(id); });
          tabsEl.appendChild(btn);
        });
        const ch = eng.chapters[v14ActiveChap[id]] || eng.chapters[0];
        const grid = document.getElementById(`${p}-level-grid`);
        grid.innerHTML = '';
        for (let lvl = ch.start; lvl <= ch.end; lvl++) {
          const unlocked = !!settings.unlockAll || (lvl <= lvlObj.highestUnlocked);
          const earned = Number(lvlObj.stars[String(lvl)]) || 0;
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `lvl-btn${unlocked ? '' : ' locked'}${lvl === lvlObj.highestUnlocked ? ' current' : ''}`;
          if (unlocked) {
            const starsHtml = [1, 2, 3].map(n => `<span class="${n <= earned ? 'on' : ''}">★</span>`).join('');
            btn.innerHTML = `<span class="lvl-num">${lvl}</span><span class="lvl-stars">${starsHtml}</span>`;
            btn.addEventListener('click', () => { sound.unlock(); sound.playUiTap(); v14StartMatch(id, 'level', lvl); });
          } else {
            btn.innerHTML = `<span class="lvl-num">${lvl}</span><span class="lvl-lock"><svg class="ui-ico" style="width:12px;height:12px;" viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"></rect><path d="M8 11V7a4 4 0 0 1 8 0v4"></path></svg></span>`;
            btn.addEventListener('click', () => showToast(settings.lang === 'en' ? `Clear Level ${lvl - 1} to unlock!` : `Selesaikan Level ${lvl - 1} dulu!`, 1500));
          }
          grid.appendChild(btn);
        }
      }

      function v14Hud(id, s1, s2, low1 = false, bump2 = false) {
        const p = V14_ENGINES[id].p;
        const e1 = document.getElementById(`${p}-val-s1`), e2 = document.getElementById(`${p}-val-s2`);
        if (e1) { e1.textContent = String(s1); e1.classList.toggle('low', low1); }
        if (e2) { e2.textContent = String(s2); if (bump2) { e2.classList.remove('bump'); void e2.offsetWidth; e2.classList.add('bump'); } }
      }

      function v14StartMatch(id, mode = 'level', lvl = 1) {
        const eng = V14_ENGINES[id];
        if (!eng) {
          if (id && typeof gnEnsureGame === 'function') {
            gnEnsureGame(id, () => { if (V14_ENGINES[id]) v14StartMatch(id, mode, lvl); });
          }
          return;
        }
        closeOverlays();
        if (typeof gnRecordRoundStart === 'function') gnRecordRoundStart(id);
        const p = eng.p;
        eng.st.mode = mode;
        eng.st.matchGen = (eng.st.matchGen || 0) + 1;
        eng.st.particles = []; eng.st.popTexts = []; eng.st.time = 0;
        if (mode === 'daily') {
          const dLvl = 12 + (getDailySeed(700 + eng.salt) % 30);
          eng.st.level = dLvl;
          eng.st.spec = applyDifficultyToSpec(eng.buildSpec(dLvl));
          document.getElementById(`${p}-hud-tag`).textContent = 'DAILY';
        } else if (mode === 'pvp') {
          eng.st.level = 1;
          eng.st.spec = eng.buildSpec(12);
          document.getElementById(`${p}-hud-tag`).textContent = '1 vs 1';
        } else if (mode === 'endless') {
          eng.st.level = 1;
          eng.st.spec = applyDifficultyToSpec(eng.buildEndlessSpec());
          document.getElementById(`${p}-hud-tag`).textContent = 'ENDLESS';
        } else {
          eng.st.level = Math.max(1, Math.min(50, lvl));
          eng.st.spec = applyDifficultyToSpec(eng.buildSpec(eng.st.level));
          document.getElementById(`${p}-hud-tag`).textContent = `LVL ${eng.st.level}`;
        }
        document.getElementById(`${p}-hud-dot`).style.background = v14GetSkin(id).dotBg;
        eng.st.phase = 'playing';
        showView(id);
        v14Resize(id);
        eng.initMatch();
        if (typeof gnCoachMaybeStart === 'function') gnCoachMaybeStart(id);
      }

      function v14FinishMatch(id, isWin, starsEarned, val1, val2, endlessScore, winTitle, loseTitle, subText, progress) {
        const eng = V14_ENGINES[id], p = eng.p;
        if (eng.st.phase === 'ended') return;
        eng.st.phase = 'ended';
        gnTimerHide();
        // Fair partial credit: running out of tries/lives/time with >= 45% of the goal done still clears the level with 1 star.
        let partial = false;
        if (!isWin && eng.st.mode === 'level' && typeof progress === 'number' && isFinite(progress) && progress >= 0.45) {
          partial = true; isWin = true; starsEarned = 1;
          const pct = Math.min(99, Math.round(progress * 100));
          winTitle = settings.lang === 'en' ? 'NICE RUN!' : 'LUMAYAN!';
          subText = settings.lang === 'en' ? `Level cleared! You reached ${pct}% of the goal. Try again for more stars!` : `Level lulus! Kamu sudah ${pct}% dari target. Coba lagi buat bintang lebih banyak!`;
        }
        sound.playEnd(isWin);
        const nextBtn = document.getElementById(`btn-${p}-end-next`);
        nextBtn.style.display = 'none';
        if (eng.st.mode === 'pvp') {
          document.getElementById(`${p}-end-badge`).textContent = 'DUEL 1 vs 1';
          document.getElementById(`${p}-end-title`).textContent = winTitle;
          document.getElementById(`${p}-end-stars`).innerHTML = starsEarned > 0 ? `<span class="on">★</span><span class="on">★</span><span class="on">★</span>` : `<span>★</span><span>★</span><span>★</span>`;
          document.getElementById(`${p}-end-sub`).textContent = subText;
          document.getElementById(`${p}-end-val-1`).textContent = String(val1);
          document.getElementById(`${p}-end-val-2`).textContent = String(val2);
          document.getElementById(`overlay-${p}-end`).classList.remove('hidden');
          return;
        }
        if (eng.st.mode === 'endless') {
          const endObj = meta[p + 'Endless'];
          if (endlessScore > endObj.best) endObj.best = endlessScore;
          if (endlessScore >= 4) meta.bonusStars += Math.floor(endlessScore / 4);
          saveMeta();
          document.getElementById(`${p}-end-badge`).textContent = `${eng.title} Endless`;
          document.getElementById(`${p}-end-title`).textContent = settings.lang === 'en' ? 'RUN COMPLETE!' : 'SELESAI!';
          document.getElementById(`${p}-end-stars`).innerHTML = `<span class="on">★</span>`;
          document.getElementById(`${p}-end-sub`).textContent = subText;
          document.getElementById(`${p}-end-val-1`).textContent = String(endlessScore);
          document.getElementById(`${p}-end-val-2`).textContent = String(endObj.best);
        } else {
          let earned = 0;
          if (isWin) {
            if (eng.st.mode === 'daily') { earned = 3; claimDailyBonus(id); }
            else {
              earned = Math.max(1, Math.min(3, starsEarned));
              const lvlObj = meta[p + 'Levels'];
              const prev = Number(lvlObj.stars[String(eng.st.level)]) || 0;
              if (earned > prev) lvlObj.stars[String(eng.st.level)] = earned;
              if (eng.st.level >= lvlObj.highestUnlocked && eng.st.level < 50) lvlObj.highestUnlocked = eng.st.level + 1;
              saveMeta();
              if (eng.st.level < 50) { nextBtn.style.display = ''; nextBtn.textContent = `${t('nextLevel')} (${eng.st.level + 1})`; }
            }
          }
          document.getElementById(`${p}-end-badge`).textContent = eng.st.mode === 'daily' ? `${t('dailyTitle')} • ${getTodayKey()}` : `Level ${eng.st.level}`;
          document.getElementById(`${p}-end-title`).textContent = isWin ? winTitle : loseTitle;
          document.getElementById(`${p}-end-stars`).innerHTML = [1, 2, 3].map(n => `<span class="${n <= earned ? 'on' : ''}">★</span>`).join('');
          document.getElementById(`${p}-end-sub`).textContent = subText;
          document.getElementById(`${p}-end-val-1`).textContent = String(val1);
          document.getElementById(`${p}-end-val-2`).textContent = String(val2);
        }
        document.getElementById(`overlay-${p}-end`).classList.remove('hidden');
      }

      function v14Pop(st, x, y, text, color = '#ffe066') {
        st.popTexts.push({ x, y, vy: -40, text, color, life: 0, maxLife: 0.9 });
      }
      function v14Spark(st, x, y, col, n = 10) {
        for (let i = 0; i < n; i++) {
          const a = Math.random() * Math.PI * 2, sp = 45 + Math.random() * 110;
          st.particles.push({ x, y, vx: Math.cos(a)*sp, vy: Math.sin(a)*sp, r: 3 + Math.random()*2.5, col, life: 0, maxLife: 0.45 });
        }
      }
      // V33: impact burst (was referenced but missing -> ReferenceError every hit)
      function v14Burst(st, x, y, col, n = 10) {
        if (!st || !st.particles) return;
        for (let i = 0; i < n; i++) {
          const a = Math.random() * Math.PI * 2, sp = 90 + Math.random() * 190;
          st.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: 1.6 + Math.random() * 2.2, col, life: 0, maxLife: 0.28 + Math.random() * 0.22, drag: 5.5 });
        }
      }
      function v14TickFx(st, dt) {
        for (let i = st.particles.length - 1; i >= 0; i--) {
          const pt = st.particles[i]; pt.life += dt;
          if (pt.life >= pt.maxLife) st.particles.splice(i, 1);
          else {
            pt.x += pt.vx * dt; pt.y += pt.vy * dt;
            if (pt.drag) { const f = Math.exp(-pt.drag * dt); pt.vx *= f; pt.vy *= f; }
          }
        }
        for (let i = st.popTexts.length - 1; i >= 0; i--) {
          const ft = st.popTexts[i]; ft.life += dt;
          if (ft.life >= ft.maxLife) st.popTexts.splice(i, 1);
          else ft.y += ft.vy * dt;
        }
      }
      function v14DrawFx(c, st) {
        for (const pt of st.particles) {
          c.save(); c.globalAlpha = Math.max(0, 1 - pt.life / pt.maxLife);
          c.fillStyle = pt.col; c.beginPath(); c.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); c.fill(); c.restore();
        }
        for (const ft of st.popTexts) {
          gnDrawComicPop(c, ft.x, ft.y, ft.text, ft.color || '#ffe066', ft.life / Math.max(0.01, ft.maxLife), { size: ft.size || 21, tilt: ft.tilt });
        }
      }

      function v14Register(cfg) {
        const canvas = document.getElementById(`${cfg.id}-canvas`);
        cfg.canvas = canvas;
        cfg.ctx = canvas ? canvas.getContext('2d', { alpha: false }) : null;
        cfg.v = { w: 360, h: 640, dpr: 1, cx: 180, cy: 320, s: 1 };
        cfg.st = { mode: 'level', level: 1, spec: null, phase: 'playing', phaseBeforePause: 'playing', particles: [], popTexts: [], time: 0 };
        V14_ENGINES[cfg.id] = cfg;
        if (typeof _gnLoadedGames !== 'undefined') _gnLoadedGames.add(cfg.id);

        const p = cfg.p;
        const bindOnce = (eid, fn) => {
          const el = document.getElementById(eid);
          if (!el || el.dataset.v14Bound === '1') return;
          el.dataset.v14Bound = '1';
          el.addEventListener('click', fn);
        };
        bindOnce(`btn-${p}m-back`, () => { sound.unlock(); sound.playUiTap(); showView('hub'); });
        bindOnce(`btn-${p}m-settings`, () => { sound.unlock(); sound.playUiTap(); openSettings(`${cfg.id}Menu`); });
        bindOnce(`btn-${p}m-continue`, () => { sound.unlock(); sound.playUiTap(); v14StartMatch(cfg.id, 'level', (meta[`${p}Levels`] && meta[`${p}Levels`].highestUnlocked) || 1); });
        bindOnce(`btn-${p}-daily`, () => { sound.unlock(); sound.playUiTap(); v14StartMatch(cfg.id, 'daily', 1); });
        bindOnce(`btn-${p}-endless`, () => { sound.unlock(); sound.playUiTap(); v14StartMatch(cfg.id, 'endless', 1); });
        bindOnce(`btn-${p}-pause`, () => { sound.unlock(); sound.playUiTap(); openPauseMenu(); });
        bindOnce(`btn-${p}-menu`, () => { sound.unlock(); sound.playUiTap(); openPauseMenu(); });
        bindOnce(`btn-${p}-restart`, () => { sound.unlock(); sound.playUiTap(); v14StartMatch(cfg.id, cfg.st.mode, cfg.st.level); });
        bindOnce(`btn-${p}-intro-ok`, () => {
          sound.unlock(); sound.playUiTap();
          settings[`seen${p[0].toUpperCase() + p.slice(1)}Tutorial`] = true; saveSettings();
          const ov = document.getElementById(`overlay-${p}-intro`);
          if (ov) ov.classList.add('hidden');
          cfg.st.phase = cfg.st.phaseBeforePause || 'playing';
        });
        bindOnce(`btn-${p}-end-next`, () => { sound.unlock(); sound.playUiTap(); v14StartMatch(cfg.id, 'level', cfg.st.level + 1); });
        bindOnce(`btn-${p}-end-replay`, () => { sound.unlock(); sound.playUiTap(); v14StartMatch(cfg.id, cfg.st.mode, cfg.st.level); });
        bindOnce(`btn-${p}-end-levels`, () => {
          sound.unlock(); sound.playUiTap(); closeOverlays();
          v14ActiveChap[cfg.id] = Math.floor((cfg.st.level - 1) / 10); showView(`${cfg.id}Menu`);
        });
        bindOnce(`btn-${p}-end-quit`, () => { sound.unlock(); sound.playUiTap(); closeOverlays(); showView('hub'); });
        window.addEventListener('resize', () => v14Resize(cfg.id));
        if (cfg.bindInputs) {
          try { cfg.bindInputs(); } catch (err) { console.error('[v14Register bindInputs]', cfg.id, err); }
        }
        if (typeof activeView !== 'undefined') {
          if (activeView === `${cfg.id}Menu`) { try { v14RenderMenu(cfg.id); } catch (_) {} }
          else if (activeView === cfg.id) { try { v14Resize(cfg.id); } catch (_) {} }
        }
      }

      

      

      

      

      

      

      
      /* [Game module js/games/gimbot.js loaded on demand] */
/* =====================================================================
         9AE. FINAL 13 NOSTALGIC GAME ENGINES (V15: GRAND 50-GAME ARCHIVE!)
         Adu Penghapus, Ular Tangga, Pesawat Kertas, SOS, Suit Jawa,
         Ular 3310, Lampu Putar, Pinball Pegas, Brick Breaker,
         Pukul Kendi, Balap Bakiak, Serok Ikan, Papan Paku
         ===================================================================== */

      

      
      /* [Game module js/games/ulartangga.js loaded on demand] */

      /* [Game module js/games/sos.js loaded on demand] */
// Desktop Keyboard Convenience Bindings (Arrow/WASD/Space)
      window.addEventListener('keydown', (e) => {
        if ((e.key === ' ' || e.key === 'Enter') && activeView === 'ulartangga') {
          e.preventDefault();
          if (V14_ENGINES.ulartangga) V14_ENGINES.ulartangga.doRoll(false);
        }
      });

      /* =====================================================================
         10. SNAPPY SPLASH TRANSITION & FPS-CAPPED MAIN LOOP
         ===================================================================== */

      
      /* [Kura FX Engine loaded via js/kura.js] */

      /* [Game module js/games/beyblade.js loaded on demand] */

      /* [Game module js/games/billiard.js loaded on demand] */

      /* [Game module js/games/catur.js loaded on demand] */
/* =====================================================================
         V20 INTERACTIVE WIRING: SOLO/DUO TABS, WALLET, TURBO, +1 DISC,
         UNLOCK-ALL TESTER, FEEDBACK EMAIL & SUPPORT CREATOR LINK!
         ===================================================================== */
      // Ganti 2 baris di bawah ini dengan email feedback & link donasi/traktir kamu ya!
      const CREATOR_FEEDBACK_EMAIL = '';
      // Pengiriman feedback lewat FormSubmit (tanpa server sendiri). Setelah aktivasi pertama,
      // boleh ganti ke alias acak dari email aktivasi supaya alamat email nggak terlihat di kode.
      const FEEDBACK_ENDPOINT = '';
      // Isi dengan link traktir kamu (Saweria / Trakteer / Lynk). Kosong = tombol menampilkan "segera hadir".
      const SUPPORT_SAWERIA_URL = '';
      const SUPPORT_KOFI_URL = '';
      // EmailJS (opsional, lebih rapi dari FormSubmit). Isi 3 nilai ini dari dashboard emailjs.com.
      // Kalau salah satu kosong, form memakai FormSubmit sebagai cadangan.
      const EMAILJS_SERVICE_ID = '';
      const EMAILJS_TEMPLATE_ID = '';
      const EMAILJS_PUBLIC_KEY = '';   // kunci publik, aman di browser. Private key JANGAN ditaruh di sini.
      const SOCIAL_LINKS = { ig: 'https://www.instagram.com/gamenostalgia_id', tt: 'https://www.tiktok.com/@gamenostalgia_id', yt: 'https://www.youtube.com/@gamenostalgia_id' };

      // Turbo removed across all games in v39

      function updateTutupExtraBtn() {
        const btn = document.getElementById('btn-tt-extra');
        if (!btn) return;
        btn.classList.toggle('used', !!tt.extraDiscBought);
        const sp = btn.querySelector('span');
        if (sp) sp.textContent = tt.extraDiscBought ? '✓ EKSTRA DIPAKAI' : '＋1 KEPING';
      }

      function syncHubModeGlider(instant) {
        const tabs = document.getElementById('hub-mode-tabs');
        const glider = document.getElementById('hub-mode-glider');
        if (!tabs || !glider) return;
        const activeBtn = tabs.querySelector('.hub-mode-btn.active') || document.getElementById('btn-hub-solo');
        if (!activeBtn) return;
        const applyPos = () => {
          const w = activeBtn.offsetWidth;
          const x = activeBtn.offsetLeft;
          if (!w) return;
          if (instant) glider.classList.add('no-anim');
          glider.style.width = `${w}px`;
          glider.style.transform = `translate3d(${x}px, 0, 0)`;
          if (instant) {
            void glider.offsetWidth;
            glider.classList.remove('no-anim');
          }
        };
        if (activeBtn.offsetWidth) applyPos();
        else requestAnimationFrame(applyPos);
      }

      function syncHubPanes(instant) {
        const track = document.getElementById('hub-panes-track');
        const vp = document.getElementById('hub-grid-viewport');
        const paneSolo = document.getElementById('hub-pane-solo');
        const paneDuo = document.getElementById('hub-pane-duo');
        if (!track || !vp) return;
        const isDuo = hubPlayerFilter === 'duo';
        if (instant) track.classList.add('no-anim');
        track.classList.toggle('is-duo', isDuo);
        if (instant) {
          void track.offsetWidth;
          track.classList.remove('no-anim');
        }
        const activePane = isDuo ? paneDuo : paneSolo;
        if (activePane) {
          const applyH = () => {
            const h = activePane.offsetHeight;
            if (h > 40) {
              if (instant) vp.style.transition = 'none';
              vp.style.height = `${h}px`;
              if (instant) {
                void vp.offsetHeight;
                vp.style.transition = '';
              }
            }
          };
          if (activePane.offsetHeight > 40) applyH();
          else requestAnimationFrame(applyH);
        }
      }

      function switchHubFilter(next) {
        if (hubPlayerFilter === next) return;
        sound.unlock(); kuraPlaySfx('kachi');
        hubPlayerFilter = next;
        const bSolo = document.getElementById('btn-hub-solo'), bDuo = document.getElementById('btn-hub-duo');
        if (bSolo) bSolo.classList.toggle('active', next === 'solo');
        if (bDuo) bDuo.classList.toggle('active', next === 'duo');
        const cnt = next === 'duo' ? HUB_GAMES.filter(g => PVP_GAME_IDS.has(g.id)).length : HUB_GAMES.length;
        const cntEl = document.getElementById('hub-sec-count');
        if (cntEl) cntEl.textContent = settings.lang === 'en' ? `${cnt} Games` : `${cnt} Game`;
        syncHubModeGlider(false);
        syncHubPanes(false);
      }

      window.addEventListener('resize', () => {
        syncHubModeGlider(true);
        syncHubPanes(true);
      }, { passive: true });
      requestAnimationFrame(() => {
        syncHubModeGlider(true);
        syncHubPanes(true);
      });

      /* =====================================================================
         GLOBAL SEARCH ENGINE (Games, Features, Settings, 13 Themes, All Shops)
         ===================================================================== */
      (function initGlobalHubSearch() {
        const btnOpen = document.getElementById('btn-hub-search');
        const ov = document.getElementById('overlay-hub-search');
        const inp = document.getElementById('hub-search-input');
        const btnClear = document.getElementById('btn-hub-search-clear');
        const btnClose = document.getElementById('btn-hub-search-close');
        const tabsWrap = document.getElementById('hub-search-tabs');
        const resWrap = document.getElementById('hub-search-results');
        if (!btnOpen || !ov || !inp || !resWrap) return;

        let activeCat = 'all';

        const GAME_ALIASES = {
          kelereng: 'gundu neker marbles shoot tembak kelereng halaman',
          karambol: 'carrom striker papan koin papan kayu',
          congklak: 'dakon mancala biji kerang papan tradisional',
          hockey: 'air hockey hoki es meja arcade pukul puck',
          air: 'gelang air water ring toss mainan air tekan tombol',
          bebek: 'tembak bebek duck shoot gabus pasar malam senapan',
          gimbot: 'brick game tetris 9999 balok lcd handheld konsol',
          ulartangga: 'ular tangga dadu snakes ladders papan',
          sos: 'sos buku tulis kotak kertas pulpen',
          layangan: 'adu layangan layang layang kite benang gelasan angin',
          tutup: 'tutup lingkaran keping seng pasar malam merah',
          gelang: 'lempar gelang ring toss rotan hadiah pasar malam',
          botol: 'mancing botol pancing berdiri joran pasar malam',
          buaya: 'pukul binatang whack a mole buaya palu arcade',
          kaleng: 'lempar kaleng piramida bola kain pasar malam',
          wadah: 'lempar ping pong bola pingpong gelas cangkir',
          gasing: 'gasing tradisional kayu panggal adu putaran',
          beyblade: 'gasing modern beyblade metal stadion burst spin',
          gearclash: 'gear crash gear clash crush gear mobil tempur mekanis tamiya duel arena spin',
          billiard: 'billiard biliar pool 8 ball bola sodok meja',
          karung: 'balap karung 17 agustus lompat goni lomba',
          remi: 'kartu remi cangkulan kartu 41 poker meja',
          domino: 'kartu domino gaple gaplek qiu batu balak',
          catur: 'catur chess skak skakmat raja menteri kuda benteng 3d',
        };

        function getGameShopBindings(gameId) {
          const list = [];
          const map = {
            kelereng:   { items: GACO_OPTIONS, cat: 'gaco', key: 'gacoId', rerender: renderLevels },
            karambol:   { items: KM_STRIKERS, cat: 'striker', key: 'kmStrikerId', rerender: renderKarambolMenu },
            congklak:   { items: CG_SEEDS, cat: 'seed', key: 'cgSeedId', rerender: renderCongklakMenu },
            hockey:     { items: HK_THEMES, cat: 'hockey', key: 'hkThemeId', rerender: renderHockeyMenu },
            air:        { items: AR_CASES, cat: 'aircase', key: 'arCaseId', rerender: renderAirMenu },
            bebek:      { items: BB_GUNS, cat: 'gun', key: 'bbGunId', rerender: renderBebekMenu },
            layangan:   { items: LY_KITES, cat: 'kite', key: 'lyKiteId', rerender: renderLayanganMenu },
            tutup:      { items: TT_DISCS, cat: 'disc', key: 'ttDiscId', rerender: renderTutupMenu },
            gelang:     { items: GL_RINGS, cat: 'ring', key: 'glRingId', rerender: renderGelangMenu },
            botol:      { items: BT_RODS, cat: 'rod', key: 'btRodId', rerender: renderBotolMenu },
            buaya:      { items: BY_MALLETS, cat: 'mallet', key: 'byMalletId', rerender: renderBuayaMenu },
            kaleng:     { items: KN_BALLS, cat: 'canball', key: 'knBallId', rerender: renderKalengMenu },
            wadah:      { items: WD_COINS, cat: 'coin', key: 'wdCoinId', rerender: renderWadahMenu },
            gasing:     { items: GS_TOPS, cat: 'gasing', key: 'gsTopId', rerender: renderGasingMenu },
            karung:     { items: KR_SACKS, cat: 'sack', key: 'krSackId', rerender: renderKarungMenu },
            remi:       { items: RM_SKINS, cat: 'rmskin', key: 'rmSkinId', rerender: renderRemiMenu },
            domino:     { items: DM_SKINS, cat: 'dmskin', key: 'dmSkinId', rerender: renderDominoMenu }
          };
          if (map[gameId]) list.push(map[gameId]);
          else {
            const eng = typeof V14_ENGINES !== 'undefined' ? V14_ENGINES[gameId] : null;
            if (eng && Array.isArray(eng.skins)) {
              const p = eng.p;
              list.push({ items: eng.skins, cat: `${p}skin`, key: `${p}SkinId`, rerender: () => v14RenderMenu(gameId) });
            }
          }
          if (gameId === 'congklak') {
            list.push({ items: CG_BOARDS, cat: 'cgboard', key: 'cgBoardId', rerender: () => window._gnRefreshExtraShops && window._gnRefreshExtraShops('congklak') });
          }
          if (gameId === 'karambol') {
            list.push({ items: KM_BOARDS, cat: 'kmboard', key: 'kmBoardId', rerender: () => window._gnRefreshExtraShops && window._gnRefreshExtraShops('karambol') });
          }
          if (gameId === 'bebek') {
            list.push({ items: BB_DUCKS, cat: 'bbduck', key: 'bbDuckId', rerender: () => window._gnRefreshExtraShops && window._gnRefreshExtraShops('bebek') });
          }
          if (gameId === 'beyblade') {
            list.push({ items: BX_STADIUMS, cat: 'bxstadium', key: 'bxStadiumId', rerender: () => window._gnRefreshExtraShops && window._gnRefreshExtraShops('beyblade') });
          }
          if (gameId === 'gearclash') {
            list.push({ items: GC_STADIUMS, cat: 'gcstadium', key: 'gcStadiumId', rerender: () => { if (window._gnRefreshExtraShops) window._gnRefreshExtraShops('gearclash'); if (window.gnSyncGearArenaTheme) window.gnSyncGearArenaTheme(); } });
          }
          if (gameId === 'karung') {
            if (Array.isArray(window.KR_CHARS)) {
              list.push({ items: window.KR_CHARS, cat: 'krchar', key: 'krCharId', rerender: () => window.renderKarungMenu && window.renderKarungMenu() });
            }
            list.push({ items: KR_ARENAS, cat: 'krarena', key: 'krArenaId', rerender: () => window._gnRefreshExtraShops && window._gnRefreshExtraShops('karung') });
          }
          // Background shop temporarily hidden per v111
          return list;
        }

        function openGameFromSearch(gameId, onAfterOpen) {
          closeSearch(true);
          const item = HUB_GAMES.find(g => g.id === gameId);
          if (!item) return;
          if (gnCapReadyFlag && gnCapIsLocked(gameId)) {
            gnCapLockedTap(item);
            return;
          }
          const triggerCard = () => {
            const card = document.querySelector(`#hub-game-grid .polaroid-card[data-game-id="${gameId}"]`);
            if (card) {
              card.click();
              if (onAfterOpen) setTimeout(onAfterOpen, 140);
            }
          };
          if (!document.querySelector(`#hub-game-grid .polaroid-card[data-game-id="${gameId}"]`)) {
            hubPlayerFilter = 'solo';
            renderHub();
          }
          triggerCard();
        }

        function openSettingAccFromSearch(accId, extraAction) {
          closeSearch(true);
          openSettings('hub');
          setTimeout(() => {
            const acc = document.getElementById(accId);
            if (acc) {
              acc.classList.add('is-open');
              const head = acc.querySelector('.set-acc-head');
              if (head) head.setAttribute('aria-expanded', 'true');
              acc.classList.remove('gn-search-flash');
              void acc.offsetWidth;
              acc.classList.add('gn-search-flash');
              setTimeout(() => {
                try { acc.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (_) {}
              }, 120);
            }
            if (extraAction) extraAction();
          }, 80);
        }

        function scoreMatch(q, title, extra) {
          if (!q) return 1;
          const t = (title || '').toLowerCase();
          const e = (extra || '').toLowerCase();
          const tokens = q.split(/\s+/).filter(Boolean);
          const hay = `${t} ${e}`;
          for (const tk of tokens) {
            if (!hay.includes(tk)) return 0;
          }
          if (t === q) return 100;
          if (t.startsWith(q)) return 85;
          if (t.includes(` ${q}`)) return 72;
          if (t.includes(q)) return 60;
          if (e.startsWith(q) || e.includes(` ${q}`)) return 42;
          return 25;
        }

        function buildIndex() {
          const en = settings.lang === 'en';
          const out = { games: [], features: [], settings: [], shops: [] };

          HUB_GAMES.forEach(g => {
            const name = en ? (EN_TITLES[g.id] || g.title) : g.title;
            const altTitle = en ? g.title : (EN_TITLES[g.id] || '');
            const isPvp = PVP_GAME_IDS.has(g.id);
            const isLocked = gnCapReadyFlag && gnCapIsLocked(g.id);
            const kw = `${altTitle} ${GAME_ALIASES[g.id] || ''} ${isPvp ? 'main bareng multiplayer 2p 4p pvp mabar' : 'main sendiri solo'}`;
            out.games.push({
              title: name,
              sub: isLocked
                ? (en ? 'Locked • Unlock via Gacha Machine' : 'Terkunci • Buka di Mesin Gacha')
                : (isPvp ? (en ? 'Solo & Play Together (2–4P)' : 'Main Sendiri & Main Bareng') : (en ? 'Solo Play • 50+ Levels' : 'Main Sendiri • Mode Level')),
              tag: isLocked ? gnIco('lock') : (isPvp ? '2–4P' : 'SOLO'),
              img: g.img,
              kw,
              onSelect: () => openGameFromSearch(g.id)
            });

            const binds = getGameShopBindings(g.id);
            binds.forEach(bind => {
              if (!bind || !Array.isArray(bind.items)) return;
              bind.items.forEach(sk => {
                const sName = en ? (sk.nameEn || sk.nameId) : sk.nameId;
                const owned = gnIsShopOwned(bind.cat, sk);
                const equipped = settings[bind.key] === sk.id;
                out.shops.push({
                  title: sName,
                  sub: `${en ? 'Shop' : 'Toko'} • ${name}`,
                  tag: equipped ? (en ? 'Equipped ✓' : 'Dipakai ✓') : (owned ? (en ? 'Owned' : 'Punya') : `${gnIco('lock')} ${sk.cost}★`),
                  goldTag: !owned,
                  dotBg: sk.dotBg || '', thumbUrl: typeof getShopThumbDataUrl === 'function' ? getShopThumbDataUrl(bind.cat, sk) : '',
                  kw: `${sk.nameId} ${sk.nameEn || ''} ${name} ${g.title} toko shop skin papan latar background nusantara`,
                  onSelect: () => {
                    openGameFromSearch(g.id, () => {
                      openShopPreviewModal(bind.cat, sk, bind.key, bind.rerender, `${en ? 'Shop' : 'Toko'} ${name}`);
                    });
                  }
                });
              });
            });
          });

          out.features.push(
            {
              title: en ? 'Gacha Machine' : 'Mesin Gacha',
              sub: en ? 'Spin & pick a random nostalgic game' : 'Putar kapsul atau pilihin game acak buat dimainin',
              tag: en ? 'FEATURE' : 'FITUR',
              ico: gnIco('gacha'),
              kw: 'gacha capsule kapsul acak random pilih bingung mesin',
              onSelect: () => { closeSearch(); sound.playUiTap(); showView('capsuleMenu'); }
            },
            {
              title: en ? 'Play Together Mode (2–4P)' : 'Mode Main Bareng (2–4P)',
              sub: en ? `${PVP_GAME_IDS.size} pass-and-play games on one device` : `${PVP_GAME_IDS.size} game main bareng teman di 1 HP`,
              tag: '2–4P',
              ico: gnIco('users'),
              kw: 'main bareng mabar multiplayer teman berdua pvp duo party',
              onSelect: () => { closeSearch(); switchHubFilter('duo'); }
            },
            {
              title: en ? 'Solo Play Mode' : 'Mode Main Sendiri (Solo)',
              sub: en ? `All ${HUB_GAMES.length} nostalgic games with levels & stars` : `Semua ${HUB_GAMES.length} game nostalgia dengan level, timer & bintang`,
              tag: 'SOLO',
              ico: gnIco('gamepad'),
              kw: 'main sendiri solo singleplayer semua game level bintang',
              onSelect: () => { closeSearch(); switchHubFilter('solo'); }
            },
            {
              title: en ? 'Request a New Game / Report Bug' : 'Request Game Baru / Lapor Bug',
              sub: en ? 'Send ideas directly to Curiosiverse' : 'Kirim ide game nostalgia atau laporan bug',
              tag: 'INFO',
              ico: gnIco('chat'),
              kw: 'request saran ide tambah game baru bug lapor feedback',
              onSelect: () => openSettingAccFromSearch('acc-feedback')
            }
          );

          const setEntries = [
            { acc: 'acc-theme', ico: gnIco('palette'), id: 'Tema & Tampilan', en: 'Theme & Appearance', subId: 'Mode terang/gelap, 13 tema UI, warna & efek', subEn: 'Light/dark mode, 13 UI themes, colors & FX', kw: 'tema tampilan skin ui warna mode terang gelap otomatis kura efek' },
            { acc: 'acc-diff', ico: gnIco('bolt'), id: 'Tingkat Kesulitan', en: 'Difficulty Level', subId: 'Easy, Medium, Hard, Extra Hard', subEn: 'Easy, Medium, Hard, Extra Hard', kw: 'kesulitan difficulty easy medium hard extra mudah sedang sulit susah bot timer' },
            { acc: 'acc-audio', ico: gnIco('audio'), id: 'Suara & Musik', en: 'Sound & Music', subId: 'Volume, efek suara (SFX) & musik latar', subEn: 'Volume, sound effects & background music', kw: 'suara audio volume sfx musik bgm lagu mute bisu bunyi halaman sore pasar malam chiptune 8bit duel tegang tempo' },
            { acc: 'acc-ctrl', ico: gnIco('sliders'), id: 'Kontrol & Performa', en: 'Controls & Performance', subId: 'Mode gelap cepat, getaran, garis bidik, resolusi & FPS', subEn: 'Quick dark mode, vibration, aim guide, resolution & FPS', kw: 'kontrol performa dark mode gelap getar getaran vibrate haptic garis bidik aim resolusi fps' },
            { acc: 'acc-lang', ico: gnIco('globe'), id: 'Bahasa & Reset Data', en: 'Language & Reset Data', subId: 'Ganti Bahasa Indonesia / English, Nama Pemain & Reset', subEn: 'Switch Indonesian / English, Player Name & Reset', kw: 'bahasa language indonesia english inggris nama pemain profil reset hapus data' },
            { acc: 'acc-install', ico: gnIco('phone'), id: 'Pasang di HP (Offline App)', en: 'Install on Phone (PWA)', subId: 'Tambah ke layar utama & main tanpa internet', subEn: 'Add to home screen & play offline', kw: 'pasang install pwa aplikasi layar utama home screen offline' },
            { acc: 'acc-save', ico: gnIco('save'), id: 'Save & Load Progress', en: 'Save & Load Progress', subId: 'Simpan ke file & pindahkan progres ke HP lain', subEn: 'Export save file & transfer progress', kw: 'save load simpan muat backup cadangan pindah progres file export import' },
            { acc: 'acc-faq', ico: gnIco('chat'), id: 'FAQ', en: 'FAQ', subId: 'Pertanyaan yang sering ditanyain', subEn: 'Frequently asked questions', kw: 'faq tanya jawab bantuan help info gratis offline akun login progress bintang komunitas privasi saweria kofi' },
            { acc: 'acc-wa-community', ico: gnIco('share'), id: 'Komunitas Game Nostalgia', en: 'Game Nostalgia Community', subId: 'Gabung Grup WA Game Nostalgia', subEn: 'Join the Game Nostalgia WA Group', kw: 'whatsapp wa grup group komunitas community chat qr game nostalgia' },
          { acc: 'acc-social', ico: gnIco('share'), id: 'Social Media Game Nostalgia', en: 'Game Nostalgia Social Media', subId: 'Instagram, TikTok & YouTube', subEn: 'Instagram, TikTok & YouTube', kw: 'sosial social media instagram ig tiktok youtube gamenostalgia game nostalgia follow' },
            { acc: 'acc-support', ico: gnIco('heart'), id: 'Traktir Pembuat Game', en: 'Support the Creator', subId: 'Dukung pengembangan Game Nostalgia', subEn: 'Support Game Nostalgia updates', kw: 'traktir donasi dukung support saweria kreator pembuat' }
          ];
          setEntries.forEach(s => {
            out.settings.push({
              title: en ? s.en : s.id,
              sub: en ? s.subEn : s.subId,
              tag: en ? 'SETTING' : 'ATUR',
              ico: s.ico,
              kw: `${s.id} ${s.en} ${s.kw} setting pengaturan`,
              onSelect: () => openSettingAccFromSearch(s.acc)
            });
          });

          if (typeof KURA_SKINS_LIST !== 'undefined') {
            KURA_SKINS_LIST.forEach(([skinKey, skinLabel]) => {
              const isActive = (settings.kuraSkin || 'nostalgia') === skinKey;
              out.settings.push({
                title: `${en ? 'UI Theme' : 'Tema UI'}: ${skinLabel}`,
                sub: isActive ? (en ? 'Currently active theme' : 'Tema aktif saat ini') : (en ? 'Tap to apply theme & customize' : 'Tap buat langsung pakai & atur tema'),
                tag: isActive ? (en ? 'ACTIVE' : 'AKTIF') : (en ? 'THEME' : 'TEMA'),
                ico: gnIco('sparkle'),
                kw: `tema theme skin ui ${skinKey} ${skinLabel} kertas buku tulis tampilan`,
                onSelect: () => {
                  settings.kuraSkin = skinKey;
                  saveSettings();
                  if (typeof kuraApplyTheme === 'function') kuraApplyTheme();
                  if (typeof kuraSyncSettingsPanel === 'function') kuraSyncSettingsPanel();
                  showToast(en ? `Theme applied: ${skinLabel}` : `Tema dipakai: ${skinLabel}`, 1700);
                  openSettingAccFromSearch('acc-theme');
                }
              });
            });
          }

          return out;
        }

        function syncSearchTexts() {
          const en = settings.lang === 'en';
          inp.placeholder = en ? 'Search games, skins, themes, settings...' : 'Cari game, skin, tema, pengaturan...';
          if (btnClose) btnClose.textContent = en ? 'Close' : 'Tutup';
          const labels = en
            ? { all: 'All', games: 'Games', features: 'Features', settings: 'Settings', shops: 'Shop & Skins' }
            : { all: 'Semua', games: 'Game', features: 'Fitur', settings: 'Pengaturan', shops: 'Toko & Skin' };
          tabsWrap?.querySelectorAll('.gn-search-tab').forEach(b => {
            const k = b.dataset.scat;
            if (labels[k]) b.textContent = labels[k];
            b.classList.toggle('active', k === activeCat);
          });
        }

        let _srCloseTimer = 0;

        function renderResults() {
          const en = settings.lang === 'en';
          const q = (inp.value || '').trim().toLowerCase();
          btnClear?.classList.toggle('hidden', !q);
          resWrap.innerHTML = '';

          // Keep Search super clean when query is empty on "Semua" tab!
          if (!q && activeCat === 'all') {
            resWrap.classList.add('is-empty');
            return;
          }
          resWrap.classList.remove('is-empty');

          const idx = buildIndex();
          const order = [
            { key: 'games',    lbl: en ? 'Games' : 'Game' },
            { key: 'features', lbl: en ? 'Features & Modes' : 'Fitur & Mode' },
            { key: 'settings', lbl: en ? 'Settings & Themes' : 'Pengaturan & Tema' },
            { key: 'shops',    lbl: en ? 'Shop & Skins' : 'Toko & Skin' }
          ];

          let totalShown = 0;
          order.forEach(catDef => {
            if (activeCat !== 'all' && activeCat !== catDef.key) return;

            let matches = idx[catDef.key]
              .map(it => ({ it, sc: scoreMatch(q, it.title, `${it.sub} ${it.kw}`) }))
              .filter(x => x.sc > 0);

            matches.sort((a, b) => (b.sc - a.sc) || a.it.title.localeCompare(b.it.title));

            if (activeCat === 'all' && catDef.key === 'shops' && matches.length > 16) {
              matches = matches.slice(0, 16);
            }
            if (!matches.length) return;

            totalShown += matches.length;
            const grp = document.createElement('div');
            grp.className = 'gn-sr-group';
            grp.innerHTML = `<div class="gn-sr-head"><span>${catDef.lbl}</span><span class="gn-sr-count">${matches.length}</span></div>`;
            const list = document.createElement('div');
            list.className = 'gn-sr-list';

            matches.forEach(({ it }) => {
              const row = document.createElement('button');
              row.type = 'button';
              row.className = 'gn-sr-item';
              let lead = '';
              if (it.img) lead = `<img class="gn-sr-thumb" src="${it.img}" alt="" />`;
              else if (it.thumbUrl) lead = `<img class="gn-sr-thumb" src="${it.thumbUrl}" alt="" />`;
              else if (it.dotBg) lead = `<span class="gn-sr-dot" style="background:${it.dotBg};"></span>`;
              else lead = `<span class="gn-sr-ico">${it.ico || '✦'}</span>`;

              row.innerHTML = `${lead}<span class="gn-sr-body"><span class="gn-sr-title">${it.title}</span><span class="gn-sr-sub">${it.sub}</span></span><span class="gn-sr-tag${it.goldTag ? ' gold' : ''}">${it.tag}</span>`;
              row.addEventListener('click', () => {
                sound.unlock();
                sound.playUiTap();
                it.onSelect();
              });
              list.appendChild(row);
            });

            grp.appendChild(list);
            resWrap.appendChild(grp);
          });

          if (!totalShown) {
            const emp = document.createElement('div');
            emp.className = 'gn-sr-empty';
            emp.textContent = en
              ? `No results found for "${inp.value.trim()}". Try searching a game, skin, or setting.`
              : `Tidak ada hasil untuk "${inp.value.trim()}". Coba cari nama game, skin, tema, atau pengaturan.`;
            resWrap.appendChild(emp);
          }
        }

        function openSearch() {
          sound.unlock();
          sound.playUiTap();
          if (_srCloseTimer) { clearTimeout(_srCloseTimer); _srCloseTimer = 0; }
          activeCat = 'all';
          inp.value = '';
          syncSearchTexts();
          renderResults();
          ov.classList.remove('hidden');
          // Synchronously focus input inside user gesture so iOS & Android keyboard opens immediately!
          try { inp.focus({ preventScroll: true }); } catch (_) { try { inp.focus(); } catch (__) {} }
          void ov.offsetWidth;
          ov.classList.add('is-open');
        }

        function closeSearch(instant) {
          if (_srCloseTimer) { clearTimeout(_srCloseTimer); _srCloseTimer = 0; }
          try { inp.blur(); } catch (_) {}
          ov.classList.remove('is-open');
          if (instant) {
            ov.classList.add('hidden');
            return;
          }
          _srCloseTimer = setTimeout(() => {
            _srCloseTimer = 0;
            if (!ov.classList.contains('is-open')) ov.classList.add('hidden');
          }, 230);
        }

        btnOpen.addEventListener('click', openSearch);
        btnClose?.addEventListener('click', () => { sound.playUiTap(); closeSearch(); });
        ov.addEventListener('click', (e) => { if (e.target === ov) { sound.playUiTap(); closeSearch(); } });
        btnClear?.addEventListener('click', () => {
          sound.playUiTap();
          inp.value = '';
          renderResults();
          inp.focus();
        });
        inp.addEventListener('input', renderResults);
        tabsWrap?.querySelectorAll('.gn-search-tab').forEach(tab => {
          tab.addEventListener('click', () => {
            sound.playUiTap();
            activeCat = tab.dataset.scat || 'all';
            syncSearchTexts();
            renderResults();
          });
        });
        window.addEventListener('keydown', (e) => {
          if (e.key === 'Escape' && !ov.classList.contains('hidden')) {
            closeSearch();
          }
        });
      })();

      /* v219: Hub players counter (button next to Mesin Gacha + overlay, same motion as search) */
      (function initHubPlayersCounter() {
        const btnOpen = document.getElementById('btn-hub-players');
        const ov = document.getElementById('overlay-hub-players');
        const btnClose = document.getElementById('btn-hub-players-close');
        const elTotal = document.getElementById('gn-pl-total');
        if (!btnOpen || !ov || !elTotal) return;
        const $ = (id) => document.getElementById(id);
        let closeTimer = 0;
        let countRaf = 0;
        let lastFetchAt = 0;

        function labels() {
          const en = settings.lang === 'en';
          const set = (id, v) => { const e = $(id); if (e) e.textContent = v; };
          const one = gnCommunityState.players === 1;
          set('gn-pl-title', en ? 'Game Nostalgia Players' : 'Pemain Game Nostalgia');
          set('gn-pl-lbl', en ? (one ? 'recorded player' : 'recorded players') : 'pemain tercatat');
          set('gn-pl-online-lbl', en ? 'Online now' : 'Sedang online');
          set('gn-pl-plays-lbl', en ? 'Sessions played' : 'Sesi dimainkan');
          set('gn-pl-note', en ? 'Counted from devices that have opened Game Nostalgia.' : 'Dihitung dari HP/perangkat yang pernah buka Game Nostalgia.');
          const t = en ? 'Player count' : 'Jumlah pemain';
          btnOpen.setAttribute('aria-label', t); btnOpen.title = t;
          if (btnClose) { btnClose.textContent = en ? 'Close' : 'Tutup'; btnClose.setAttribute('aria-label', btnClose.textContent); }
          ov.setAttribute('aria-label', t);
        }

        function paintNumbers(animate) {
          const total = Math.max(1, Number(gnCommunityState.players) || 1);
          const online = Math.max(1, Number(gnCommunityState.online) || 1);
          const plays = Math.max(0, Number(gnCommunityState.plays) || 0);
          const eo = $('gn-pl-online'), ep = $('gn-pl-plays');
          if (eo) eo.textContent = gnFormatIntCount(online);
          if (ep) ep.textContent = gnFormatIntCount(plays);
          if (countRaf) { cancelAnimationFrame(countRaf); countRaf = 0; }
          const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
          if (!animate || reduce) { elTotal.textContent = gnFormatIntCount(total); return; }
          const t0 = performance.now(), dur = 800;
          const tick = (now) => {
            const k = Math.min(1, (now - t0) / dur);
            const eased = 1 - Math.pow(1 - k, 3);
            elTotal.textContent = gnFormatIntCount(Math.round(total * eased));
            countRaf = k < 1 ? requestAnimationFrame(tick) : 0;
          };
          countRaf = requestAnimationFrame(tick);
        }

        async function refreshFromServer() {}
        function open() {
          sound.unlock();
          sound.playUiTap();
          if (closeTimer) { clearTimeout(closeTimer); closeTimer = 0; }
          labels();
          paintNumbers(true);
          ov.classList.remove('hidden');
          void ov.offsetWidth;
          ov.classList.add('is-open');
          refreshFromServer();
        }
        function close(instant) {
          if (closeTimer) { clearTimeout(closeTimer); closeTimer = 0; }
          if (countRaf) { cancelAnimationFrame(countRaf); countRaf = 0; }
          ov.classList.remove('is-open');
          if (instant) { ov.classList.add('hidden'); return; }
          closeTimer = setTimeout(() => {
            closeTimer = 0;
            if (!ov.classList.contains('is-open')) ov.classList.add('hidden');
          }, 230);
        }

        btnOpen.addEventListener('click', open);
        btnClose?.addEventListener('click', () => { sound.playUiTap(); close(); });
        ov.addEventListener('click', (e) => { if (e.target === ov) { sound.playUiTap(); close(); } });
        window.addEventListener('keydown', (e) => {
          if (e.key === 'Escape' && !ov.classList.contains('hidden')) close();
        });
        window.gnRenderPlayersModal = labels;
        labels();
      })();

      (function wireV20Features() {
        const bSolo = document.getElementById('btn-hub-solo'), bDuo = document.getElementById('btn-hub-duo');
        if (bSolo) bSolo.addEventListener('click', () => switchHubFilter('solo'));
        if (bDuo) bDuo.addEventListener('click', () => switchHubFilter('duo'));

        // Rocket Scroll-to-Top Button inside Hub (#view-hub .hub-scroll)
        (function wireHubRocketTop() {
          const hubScroll = document.querySelector('#view-hub .hub-scroll');
          const rocketBtn = document.getElementById('btn-hub-top');
          if (!hubScroll || !rocketBtn) return;
          let launching = false;
          let scrollRaf = 0;
          let resetTimer = 0;

          const cancelScrollAnim = () => {
            if (scrollRaf) {
              cancelAnimationFrame(scrollRaf);
              scrollRaf = 0;
            }
          };

          const syncRocketVis = () => {
            if (launching) return;
            const show = activeView === 'hub' && hubScroll.scrollTop > 130;
            if (show) {
              if (resetTimer) { clearTimeout(resetTimer); resetTimer = 0; }
              rocketBtn.classList.remove('is-launched', 'is-launching');
              rocketBtn.classList.add('is-visible');
            } else {
              rocketBtn.classList.remove('is-visible');
            }
          };

          hubScroll.addEventListener('scroll', syncRocketVis, { passive: true });
          hubScroll.addEventListener('touchstart', cancelScrollAnim, { passive: true });
          hubScroll.addEventListener('wheel', cancelScrollAnim, { passive: true });
          window._syncHubRocketTop = syncRocketVis;

          const smoothScrollTop = (el, dur = 460) => {
            cancelScrollAnim();
            // Immediately stop active iOS Safari inertial momentum scroll so it never fights or rubber-bands!
            const prevOverflow = el.style.overflowY;
            el.style.overflowY = 'hidden';
            void el.offsetHeight;
            el.style.overflowY = prevOverflow || '';

            const maxScroll = Math.max(0, el.scrollHeight - el.clientHeight);
            const startY = Math.max(0, Math.min(el.scrollTop, maxScroll));
            if (startY <= 0) {
              el.scrollTop = 0;
              return;
            }
            el.scrollTop = startY;
            const t0 = performance.now();
            const step = (now) => {
              const u = Math.min(1, (now - t0) / dur);
              const ease = 1 - Math.pow(1 - u, 4);
              el.scrollTop = Math.max(0, Math.round(startY * (1 - ease)));
              if (u < 1) {
                scrollRaf = requestAnimationFrame(step);
              } else {
                el.scrollTop = 0;
                scrollRaf = 0;
              }
            };
            scrollRaf = requestAnimationFrame(step);
          };

          rocketBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            if (launching) return;
            sound.unlock();
            kuraPlaySfx('zuza');
            if (resetTimer) { clearTimeout(resetTimer); resetTimer = 0; }
            launching = true;
            rocketBtn.classList.remove('is-launched', 'is-launching');
            void rocketBtn.offsetWidth;
            rocketBtn.classList.add('is-launching');
            smoothScrollTop(hubScroll, 460);

            // After rocket & smoke finish (560ms), lock hidden via .is-launched so the square box NEVER pops back up!
            resetTimer = setTimeout(() => {
              launching = false;
              rocketBtn.classList.remove('is-visible', 'is-launching');
              rocketBtn.classList.add('is-launched');
              resetTimer = setTimeout(() => {
                resetTimer = 0;
                rocketBtn.classList.remove('is-launched');
              }, 80);
            }, 560);
          });
        })();


        const bindQ = (id, fn) => { const el = document.getElementById(id); if (el) el.addEventListener('click', () => { sound.unlock(); kuraPlaySfx('don'); fn(); }); };
        bindQ('btn-bx-pvp', () => openPartyPicker('beyblade'));
        bindQ('btn-gc-pvp', () => openPartyPicker('gearclash'));
        [['btn-gcm-back', () => showView('hub')],
         ['btn-gcm-settings', () => openSettings('gearclashMenu')],
         ['btn-gcm-continue', () => v14StartMatch('gearclash', 'level', (meta.gcLevels && meta.gcLevels.highestUnlocked) || 1)],
         ['btn-gc-daily', () => v14StartMatch('gearclash', 'daily', 1)],
         ['btn-gc-endless', () => v14StartMatch('gearclash', 'endless', 1)]
        ].forEach(([eid, fn]) => {
          const el = document.getElementById(eid);
          if (el && el.dataset.v14Bound !== '1') {
            el.dataset.v14Bound = '1';
            el.addEventListener('click', () => { sound.unlock(); sound.playUiTap(); fn(); });
          }
        });
        bindQ('btn-bp-pvp', () => openPartyPicker('billiard'));
        bindQ('btn-ct-pvp', () => openPartyPicker('catur'));



        const bExtra = document.getElementById('btn-tt-extra');
        if (bExtra) {
          bExtra.addEventListener('click', (e) => {
            e.stopPropagation(); sound.unlock();
            if (tt.extraDiscBought || tt.phase === 'ended' || tt.phase === 'paused') return;
            if (getAvailableStars() < 6) { showToast('Koin bintang belum cukup (butuh 6 ★)!', 1800); return; }
            meta.spentStars += 6; saveMeta();
            tt.extraDiscBought = true;
            tt.discsLeft += 1;
            if (tt.phase === 'checking' && tt.remPixels > 0) { tt.phase = 'playing'; tt.checkTimer = 0; tt.gapFlash = 0; }
            ttUpdateHud(true); updateTutupExtraBtn();
            sound.playCollect(3); doVibrate([15, 25]);
            showToast('＋1 Keping ekstra udah dibeli!', 1700);
          });
        }

        /* =====================================================================
           DOMPET BINTANG (INFO SIMPLE) + 3 MISI HARIAN INTERAKTIF (KLIK DETAIL)
           ===================================================================== */
        const STORAGE_RAPOR = 'gn_rapor_v1';
        const GN_PASAR_IDS = ['gelang', 'kaleng', 'wadah', 'botol', 'bebek', 'tutup', 'buaya'];
        const GN_DUEL_IDS  = ['gasing', 'beyblade', 'gearclash', 'layangan', 'karung', 'hockey', 'karambol'];
        const GN_PASAR_SET = new Set(GN_PASAR_IDS);
        const GN_DUEL_SET  = new Set(GN_DUEL_IDS);

        function _freshDailyObj(dayKey) {
          return {
            day: dayKey,
            plays: 0,
            wins: 0,
            stars: 0,
            pasarWins: 0,
            duelWins: 0,
            pvp: 0,
            gacha: 0,
            playedIds: [],
            wonIds: [],
            playedCounts: {},
            claimed: []
          };
        }

        function loadRaporState() {
          const today = getTodayKey();
          try {
            const raw = safeGet(STORAGE_RAPOR);
            if (raw) {
              const p = JSON.parse(raw);
              const d = (p.daily && p.daily.day === today) ? p.daily : _freshDailyObj(today);
              if (!Array.isArray(d.playedIds)) d.playedIds = [];
              if (!Array.isArray(d.wonIds)) d.wonIds = [];
              if (!d.playedCounts || typeof d.playedCounts !== 'object') d.playedCounts = {};
              if (!Array.isArray(d.claimed)) d.claimed = [];
              return {
                wins: Math.max(0, Number(p.wins) || 0),
                pvpPlays: Math.max(0, Number(p.pvpPlays) || 0),
                playsByGame: p.playsByGame && typeof p.playsByGame === 'object' ? p.playsByGame : {},
                lastTotalStars: typeof p.lastTotalStars === 'number' ? p.lastTotalStars : null,
                lastGachaPulls: typeof p.lastGachaPulls === 'number' ? p.lastGachaPulls : null,
                daily: d
              };
            }
          } catch (_) {}
          return { wins: 0, pvpPlays: 0, playsByGame: {}, lastTotalStars: null, lastGachaPulls: null, daily: _freshDailyObj(today) };
        }

        let rapor = loadRaporState();
        let _raporLastGameId = 'kelereng';
        let _openMissionId = null;
        let _lastRoundRec = { gid: '', t: 0 };

        function saveRaporState() {
          safeSet(STORAGE_RAPOR, JSON.stringify(rapor));
        }

        function _ensureRaporToday() {
          const today = getTodayKey();
          if (!rapor.daily || rapor.daily.day !== today) {
            rapor.daily = _freshDailyObj(today);
          }
          if (!Array.isArray(rapor.daily.playedIds)) rapor.daily.playedIds = [];
          if (!Array.isArray(rapor.daily.wonIds)) rapor.daily.wonIds = [];
          if (!rapor.daily.playedCounts || typeof rapor.daily.playedCounts !== 'object') rapor.daily.playedCounts = {};
          if (!Array.isArray(rapor.daily.claimed)) rapor.daily.claimed = [];
        }

        function _gameTitleById(gid) {
          const en = settings.lang === 'en';
          const g = HUB_GAMES.find(x => x.id === gid);
          if (!g) return gid;
          return en ? (EN_TITLES[gid] || g.title) : g.title;
        }

        function _launchGameFromWallet(gid) {
          sound.unlock();
          sound.playUiTap();
          closeWalletModal(true);
          const item = HUB_GAMES.find(g => g.id === gid);
          if (!item) return;
          if (gnCapReadyFlag && gnCapIsLocked(gid)) {
            gnCapLockedTap(item);
            return;
          }
          const trigger = () => {
            const card = document.querySelector(`#hub-game-grid .polaroid-card[data-game-id="${gid}"]`);
            if (card) card.click();
          };
          if (!document.querySelector(`#hub-game-grid .polaroid-card[data-game-id="${gid}"]`)) {
            hubPlayerFilter = 'solo';
            renderHub();
          }
          trigger();
        }

        function getDailyMissions() {
          _ensureRaporToday();
          const en = settings.lang === 'en';
          const d = rapor.daily;
          const seed = getDailySeed(73);
          const effectivePlays = Math.max(d.plays, d.wins);
          const effectivePlayedIds = Array.from(new Set([...d.playedIds, ...d.wonIds]));

          const pool = [
            {
              id: 'win2',
              title: en ? 'Win 2 levels in any game' : 'Menang 2 level di game mana saja',
              cur: d.wins, goal: 2, reward: 2,
              desc: en
                ? `Win any 2 levels across any of the ${HUB_GAMES.length} games today.`
                : 'Menangin 2 level di game mana aja hari ini (boleh 2 level di 1 game atau beda game).',
              gameIds: [],
              statusKind: 'won'
            },
            {
              id: 'stars4',
              title: en ? 'Collect 4 new stars today' : 'Kumpulin 4 bintang baru hari ini',
              cur: d.stars, goal: 4, reward: 3,
              desc: en
                ? 'Earn 4 new stars by clearing levels or daily challenges today.'
                : 'Raih total 4 bintang baru dari menang level atau tantangan harian hari ini.',
              gameIds: [],
              statusKind: 'stars'
            },
            {
              id: 'diff2',
              title: en ? 'Play 2 different nostalgic games' : 'Mainin 2 game nostalgia berbeda',
              cur: effectivePlayedIds.length, goal: 2, reward: 2,
              desc: en
                ? 'Start a match in at least 2 different games today.'
                : 'Mainin minimal 2 game yang berbeda hari ini.',
              gameIds: [],
              statusKind: 'played'
            },
            {
              id: 'pasar1',
              title: en ? 'Win 1 Night Market game' : 'Menang 1 game Pasar Malam',
              cur: d.pasarWins, goal: 1, reward: 2,
              desc: en
                ? 'Win 1 level or round in any Night Market game below:'
                : 'Menangin 1 level/ronde di salah satu game Pasar Malam di bawah ini (tap nama game buat langsung buka):',
              gameIds: GN_PASAR_IDS,
              statusKind: 'won'
            },
            {
              id: 'duel1',
              title: en ? 'Win 1 Duel / Arena game' : 'Menang 1 game Duel / Arena',
              cur: d.duelWins, goal: 1, reward: 2,
              desc: en
                ? 'Win 1 level or match in any Duel / Arena game below:'
                : 'Menangin 1 level/pertandingan di salah satu game Duel / Arena di bawah ini (tap nama game buat langsung buka):',
              gameIds: GN_DUEL_IDS,
              statusKind: 'won'
            },
            {
              id: 'play3',
              title: en ? 'Play 3 rounds today' : 'Mainin 3 ronde game hari ini',
              cur: effectivePlays, goal: 3, reward: 2,
              desc: en
                ? 'Play 3 game rounds/levels today (replaying or advancing to the next level also counts as 1 round).'
                : 'Mainin 3 sesi/level/ronde di game apa aja hari ini. Tiap kali mulai level, lanjut level berikutnya, atau main ulang dihitung 1 ronde.',
              gameIds: [],
              statusKind: 'played'
            }
          ];
          const picked = [];
          const used = new Set();
          let s = seed;
          while (picked.length < 3) {
            s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
            const idx = s % pool.length;
            if (!used.has(idx)) {
              used.add(idx);
              const item = pool[idx];
              picked.push({
                ...item,
                claimed: d.claimed.includes(item.id),
                ready: item.cur >= item.goal && !d.claimed.includes(item.id)
              });
            }
          }
          return picked;
        }

        function updateStarQuestBadges() {
          const missions = getDailyMissions();
          const readyCnt = missions.filter(m => m.ready).length;
          document.querySelectorAll('.star-pill').forEach(pill => {
            let b = pill.querySelector('.gn-star-quest-badge');
            if (!b) {
              b = document.createElement('span');
              b.className = 'gn-star-quest-badge';
              pill.appendChild(b);
            }
            b.textContent = String(readyCnt);
            pill.classList.toggle('has-quest-claim', readyCnt > 0);
          });
        }

        function gnRecordRoundStart(gid) {
          if (!gid) return;
          const now = Date.now();
          if (_lastRoundRec.gid === gid && (now - _lastRoundRec.t) < 1400) return;
          _lastRoundRec = { gid, t: now };
          if (typeof gnClimax === 'function') {
            setTimeout(() => {
              const ovOpen = document.querySelector('.overlay:not(.hidden)');
              if (ovOpen) return;
              const en = settings.lang === 'en';
              gnClimax({
                x: window.innerWidth * 0.5,
                y: window.innerHeight * 0.36,
                text: en ? 'READY... PLAY!' : 'SIAP... MAIN!',
                color: '#fde047',
                ringR: 72,
                sparks: 12,
                size: 26,
                dur: 0.76
              });
            }, 90);
          }
          _ensureRaporToday();
          _raporLastGameId = gid;
          rapor.playsByGame[gid] = (Number(rapor.playsByGame[gid]) || 0) + 1;
          rapor.daily.plays += 1;
          rapor.daily.playedCounts[gid] = (Number(rapor.daily.playedCounts[gid]) || 0) + 1;
          if (!rapor.daily.playedIds.includes(gid)) rapor.daily.playedIds.push(gid);
          saveRaporState();
          updateStarQuestBadges();
          if (typeof gnSyncCommunityStats === 'function') gnSyncCommunityStats('play', gid);
        }
        window.gnRecordRoundStart = gnRecordRoundStart;

        function gnTrackGameSession(viewName) {
          const gid = gnViewToGameId(viewName);
          if (!gid) return;
          if (viewName === 'levels' || viewName.endsWith('Menu')) return;
          gnRecordRoundStart(gid);
        }

        function gnSyncRaporProgress() {
          _ensureRaporToday();
          const curStars = getTotalStars();
          if (rapor.lastTotalStars === null) {
            rapor.lastTotalStars = curStars;
          } else if (curStars > rapor.lastTotalStars) {
            const delta = curStars - rapor.lastTotalStars;
            rapor.lastTotalStars = curStars;
            rapor.wins += 1;
            rapor.daily.wins += 1;
            rapor.daily.stars += delta;
            if (rapor.daily.plays < rapor.daily.wins) rapor.daily.plays = rapor.daily.wins;
            if (_raporLastGameId) {
              if (!rapor.daily.playedIds.includes(_raporLastGameId)) rapor.daily.playedIds.push(_raporLastGameId);
              if (!rapor.daily.wonIds.includes(_raporLastGameId)) rapor.daily.wonIds.push(_raporLastGameId);
              if (!rapor.daily.playedCounts[_raporLastGameId]) rapor.daily.playedCounts[_raporLastGameId] = 1;
            }
            if (GN_PASAR_SET.has(_raporLastGameId)) rapor.daily.pasarWins += 1;
            if (GN_DUEL_SET.has(_raporLastGameId)) rapor.daily.duelWins += 1;
          } else if (curStars < rapor.lastTotalStars) {
            rapor.lastTotalStars = curStars;
          }
          saveRaporState();
          updateStarQuestBadges();
        }

        function renderWalletModal() {
          gnSyncRaporProgress();
          const en = settings.lang === 'en';
          const d = rapor.daily;
          const setTxt = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };

          setTxt('wl-badge', en ? 'Star Wallet' : 'Dompet Bintang');
          setTxt('wl-balance', String(getAvailableStars()));
          setTxt('wl-unit', en ? 'Stars' : 'Bintang');
          setTxt('wl-sub', en
            ? 'You earn these stars every time you win a level. The more you win, the more stars land in your wallet and can be spent in-game, in the shop, and to unlock new games via the Gacha Machine.'
            : 'Bintang ini kamu dapat tiap kali menang level. Makin sering menang, makin banyak bintang yang masuk ke dompet dan bisa dipakai di dalam game, di toko, dan buat buka game baru lewat Mesin Gacha');
          setTxt('rp-misi-title', en ? 'Daily Quests (Tap for details)' : 'Misi Harian (Tap buat detail)');
          setTxt('rp-misi-date', getTodayKey());
          setTxt('btn-wl-close', en ? 'Got it!' : 'Siap, Paham!');
          gnRenderDailyShareBox();

          const playedIdsAll = Array.from(new Set([...d.playedIds, ...d.wonIds]));
          const playedSummary = playedIdsAll.length
            ? playedIdsAll.map(id => {
                const c = Number(d.playedCounts[id]) || 1;
                return c > 1 ? `${_gameTitleById(id)} (${c}×)` : _gameTitleById(id);
              }).join(', ')
            : (en ? 'None yet today' : 'Belum ada yang dimainkan hari ini');

          const wonSummary = d.wonIds.length
            ? d.wonIds.map(id => _gameTitleById(id)).join(', ')
            : (en ? 'None won yet today' : 'Belum ada yang dimenangin hari ini');

          const missions = getDailyMissions();
          const misiList = document.getElementById('rp-misi-list');
          if (misiList) {
            misiList.innerHTML = '';
            missions.forEach(m => {
              const clamped = Math.min(m.goal, m.cur);
              const pct = Math.round((clamped / m.goal) * 100);
              const isOpen = _openMissionId === m.id;
              const row = document.createElement('div');
              row.className = `gn-misi-item${m.claimed ? ' is-claimed' : (m.ready ? ' is-ready' : '')}${isOpen ? ' is-open' : ''}`;

              let statusLine = '';
              if (m.statusKind === 'won') {
                statusLine = `${en ? 'Won today:' : 'Udah dimenangin hari ini:'} ${wonSummary}`;
              } else if (m.statusKind === 'stars') {
                statusLine = `${en ? 'Stars earned today:' : 'Bintang terkumpul hari ini:'} ${d.stars} ★ (${en ? 'from' : 'dari'} ${wonSummary})`;
              } else {
                statusLine = `${en ? 'Played today:' : 'Sudah dimainkan hari ini:'} ${playedSummary}`;
              }

              row.innerHTML = `
                <div class="gn-misi-main">
                  <div class="gn-misi-info">
                    <div class="gn-misi-title-row">
                      <span class="gn-misi-title">${m.title}</span>
                      <span class="gn-misi-hint-pill">${isOpen ? (en ? 'Hide' : 'Tutup') : 'Info'} <span class="gn-misi-chev" aria-hidden="true">▾</span></span>
                    </div>
                    <div class="gn-misi-prog-row">
                      <div class="gn-misi-track"><div class="gn-misi-fill" style="width:${pct}%"></div></div>
                      <span class="gn-misi-frac">${clamped}/${m.goal}</span>
                    </div>
                  </div>
                  <button type="button" class="gn-misi-btn${m.ready ? ' ready' : ''}" ${m.ready ? '' : 'disabled'}>
                    ${m.claimed ? (en ? 'Claimed ✓' : 'Diklaim ✓') : (m.ready ? (en ? `Claim +${m.reward}★` : `Klaim +${m.reward}★`) : `+${m.reward}★`)}
                  </button>
                </div>
                <div class="gn-misi-detail">
                  <div class="gn-misi-detail-inner">
                    <div class="gn-misi-detail-box">
                      <p class="gn-misi-desc">${m.desc}</p>
                      <div class="gn-misi-played">${statusLine}</div>
                      ${m.gameIds && m.gameIds.length ? '<div class="gn-misi-games"></div>' : ''}
                    </div>
                  </div>
                </div>
              `;

              const chipsWrap = row.querySelector('.gn-misi-games');
              if (chipsWrap && m.gameIds) {
                m.gameIds.forEach(gid => {
                  const chip = document.createElement('button');
                  chip.type = 'button';
                  const isWon = d.wonIds.includes(gid);
                  chip.className = `gn-misi-gchip${isWon ? ' done' : ''}`;
                  chip.textContent = `${_gameTitleById(gid)}${isWon ? ' ✓' : ' →'}`;
                  chip.addEventListener('click', (e) => {
                    e.stopPropagation();
                    _launchGameFromWallet(gid);
                  });
                  chipsWrap.appendChild(chip);
                });
              }

              row.dataset.mid = m.id;
              row.addEventListener('click', (e) => {
                if (e.target.closest('.gn-misi-btn') || e.target.closest('.gn-misi-gchip')) return;
                sound.unlock();
                sound.playUiTap();
                const willOpen = _openMissionId !== m.id;
                _openMissionId = willOpen ? m.id : null;
                misiList.querySelectorAll('.gn-misi-item').forEach(el => {
                  const open = el.dataset.mid === _openMissionId;
                  el.classList.toggle('is-open', open);
                  const pill = el.querySelector('.gn-misi-hint-pill');
                  if (pill) {
                    pill.innerHTML = `${open ? (en ? 'Hide' : 'Tutup') : 'Info'} <span class="gn-misi-chev" aria-hidden="true">▾</span>`;
                  }
                });
              });

              const btn = row.querySelector('button');
              if (m.ready && btn) {
                btn.addEventListener('click', (e) => {
                  e.stopPropagation();
                  sound.unlock();
                  if (rapor.daily.claimed.includes(m.id)) return;
                  rapor.daily.claimed.push(m.id);
                  saveRaporState();
                  meta.bonusStars = (Number(meta.bonusStars) || 0) + m.reward;
                  saveMeta();
                  sound.playCollect(3);
                  doVibrate([14, 24, 18]);
                  const hubStars = document.getElementById('hub-total-stars');
                  if (hubStars) hubStars.textContent = String(getAvailableStars());
                  showToast(en ? `Quest Reward: +${m.reward} ★!` : `Hadiah Misi: +${m.reward} ★!`, 1900);
                  renderWalletModal();
                });
              }
              misiList.appendChild(row);
            });
          }
        }

        let _wlCloseTimer = 0;

        function openWalletModal() {
          sound.unlock(); kuraPlaySfx('kachi');
          const ov = document.getElementById('overlay-wallet');
          if (!ov) return;
          if (_wlCloseTimer) { clearTimeout(_wlCloseTimer); _wlCloseTimer = 0; }
          renderWalletModal();
          ov.classList.remove('hidden');
          void ov.offsetWidth;
          ov.classList.add('is-open');
        }

        function closeWalletModal(instant = false) {
          const ov = document.getElementById('overlay-wallet');
          if (!ov) return;
          if (_wlCloseTimer) { clearTimeout(_wlCloseTimer); _wlCloseTimer = 0; }
          ov.classList.remove('is-open');
          if (instant) {
            ov.classList.add('hidden');
            return;
          }
          _wlCloseTimer = setTimeout(() => {
            _wlCloseTimer = 0;
            if (!ov.classList.contains('is-open')) ov.classList.add('hidden');
          }, 240);
        }


        /* =====================================================================
           V146: DAILY SHARE TO FRIENDS (WA / THREADS / X / NATIVE) +2★ PER DAY
           ===================================================================== */
        const GN_DAILY_SHARE_URL = 'https://gamenostalgia.id';
        const GN_DAILY_SHARE_REWARD = 2;
        const GN_DAILY_SHARE_COPY = {
          id: 'Mainin game nostalgia gratis di browser! https://gamenostalgia.id',
          en: 'Play nostalgic games for free in your browser! https://gamenostalgia.id'
        };

        function gnDailyShareIsClaimed() {
          _ensureRaporToday();
          return rapor.daily.claimed.includes('daily_share');
        }

        function gnGetDailyShareText() {
          return settings.lang === 'en' ? GN_DAILY_SHARE_COPY.en : GN_DAILY_SHARE_COPY.id;
        }

        function gnRenderDailyShareBox() {
          const en = settings.lang === 'en';
          const claimed = gnDailyShareIsClaimed();
          const setT = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
          setT('wl-share-title', en ? 'Share with Friends' : 'Bagikan ke Teman');
          setT('wl-share-sub', claimed
            ? (en ? 'Thanks for sharing today! You can still share again anytime.' : 'Makasih sudah berbagi hari ini! Kamu tetap bisa bagikan lagi kapan saja.')
            : (en ? 'Invite friends to play at gamenostalgia.id and earn +2 stars once a day!' : 'Ajak teman nostalgia di gamenostalgia.id, langsung dapat +2 bintang setiap hari!'));
          const badge = document.getElementById('wl-share-badge');
          if (badge) {
            badge.textContent = claimed ? (en ? 'Claimed ✓' : 'Sudah +2★ ✓') : (en ? '+2★ / day' : '+2★ / hari');
            badge.classList.toggle('is-claimed', claimed);
          }
          setT('wl-share-preview', gnGetDailyShareText());
          setT('btn-wl-share-more', en ? 'More / Copy' : 'Lainnya / Salin');
          setT('btn-soc-share-daily', en ? 'Share with Friends (+2★ / day)' : 'Bagikan ke Teman (+2★ / hari)');
        }

        function gnGrantDailyShareReward() {
          _ensureRaporToday();
          const en = settings.lang === 'en';
          if (rapor.daily.claimed.includes('daily_share')) {
            showToast(en ? 'Ready to share! Today\'s +2★ bonus is already claimed.' : 'Siap dibagikan! Bonus +2★ hari ini sudah diklaim.', 2000);
            return;
          }
          rapor.daily.claimed.push('daily_share');
          meta.bonusStars = (Number(meta.bonusStars) || 0) + GN_DAILY_SHARE_REWARD;
          saveMeta();
          saveRaporState();
          gnSyncAllStarPills();
          updateStarQuestBadges();
          try { sound.playCollect(3); } catch (_) {}
          doVibrate([14, 24, 18]);
          showToast(en ? 'Thanks for sharing! +2 ★ added to your Star Wallet!' : 'Makasih udah berbagi! +2 ★ masuk ke Dompet Bintang!', 2400);
          gnRenderDailyShareBox();
          const wlBal = document.getElementById('wl-balance');
          if (wlBal) wlBal.textContent = String(getAvailableStars());
        }

        async function gnTriggerDailyShare(platform) {
          sound.unlock();
          kuraPlaySfx('don');
          const en = settings.lang === 'en';
          const txt = gnGetDailyShareText();
          const enc = encodeURIComponent(txt);

          if (platform === 'wa') {
            openDeepLinkWithFallback(`whatsapp://send?text=${enc}`, `https://api.whatsapp.com/send?text=${enc}`);
            gnGrantDailyShareReward();
            return;
          }
          if (platform === 'threads') {
            openDeepLinkWithFallback(`barcelona://create?text=${enc}`, `https://www.threads.net/intent/post?text=${enc}`);
            gnGrantDailyShareReward();
            return;
          }
          if (platform === 'x') {
            openDeepLinkWithFallback(`twitter://post?message=${enc}`, `https://x.com/intent/post?text=${enc}`);
            gnGrantDailyShareReward();
            return;
          }

          // Native OS Share Sheet (iOS / Android) with clipboard fallback
          if (navigator.share) {
            try {
              await navigator.share({ title: 'Game Nostalgia', text: txt, url: GN_DAILY_SHARE_URL });
              gnGrantDailyShareReward();
              return;
            } catch (err) {
              if (err && err.name === 'AbortError') return;
            }
          }
          try { await navigator.clipboard.writeText(txt); } catch (_) {}
          showToast(en ? 'Status & link copied! Paste it in your favorite app.' : 'Teks & link disalin! Tinggal tempel di aplikasi pilihanmu.', 2200);
          gnGrantDailyShareReward();
        }

        document.querySelectorAll('#wl-share-box [data-dshare]').forEach(btn => {
          btn.addEventListener('click', () => gnTriggerDailyShare(btn.dataset.dshare));
        });
        const btnSocDaily = document.getElementById('btn-soc-share-daily');
        if (btnSocDaily) {
          btnSocDaily.addEventListener('click', () => {
            openWalletModal();
            setTimeout(() => {
              const box = document.getElementById('wl-share-box');
              if (box) box.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }, 120);
          });
        }

        document.querySelectorAll('.star-pill').forEach(pill => pill.addEventListener('click', () => openWalletModal()));
        const wlClose = document.getElementById('btn-wl-close');
        if (wlClose) wlClose.addEventListener('click', () => { sound.unlock(); kuraPlaySfx('kachi'); closeWalletModal(false); });
        const wlOv = document.getElementById('overlay-wallet');
        if (wlOv) wlOv.addEventListener('click', (e) => { if (e.target === wlOv) { sound.unlock(); kuraPlaySfx('kachi'); closeWalletModal(false); } });
        gnSyncRaporProgress();

        // Sequential Star Reveal Animation on all End Overlays
        (function wireEndStarAnimations() {
          const animateOverlayStars = (ov) => {
            const stars = Array.from(ov.querySelectorAll('.stars-big .on'));
            if (!stars.length) return;
            stars.forEach((st, idx) => {
              st.classList.remove('gn-star-anim');
              st.style.setProperty('--st-delay', `${idx * 170 + 80}ms`);
              void st.offsetWidth;
              st.classList.add('gn-star-anim');
            });
            if (stars.length >= 3 && typeof gnCelebrate === 'function') {
              setTimeout(() => {
                if (!ov.classList.contains('hidden')) gnCelebrate();
              }, 440);
            }
          };
          const obs = new MutationObserver((muts) => {
            for (const m of muts) {
              const el = m.target;
              if (el instanceof Element && el.classList.contains('overlay') && !el.classList.contains('hidden')) {
                if (el.querySelector('.stars-big')) animateOverlayStars(el);
              }
            }
          });
          document.querySelectorAll('.overlay').forEach(ov => {
            obs.observe(ov, { attributes: true, attributeFilter: ['class'] });
          });
        })();

        const swUnlock = document.getElementById('sw-unlock-all');
        function syncUnlockSwitch() {
          if (!swUnlock) return;
          swUnlock.classList.toggle('on', !!settings.unlockAll);
          const k = swUnlock.querySelector('.switch-knob');
          if (k) k.textContent = settings.unlockAll ? '✓' : '×';
        }
        syncUnlockSwitch();
        if (swUnlock) {
          swUnlock.addEventListener('click', () => {
            sound.unlock(); kuraPlaySfx('don');
            settings.unlockAll = !settings.unlockAll;
            saveSettings(); syncUnlockSwitch();
            try { if (typeof renderHub === 'function') renderHub(); if (typeof gnCapUpdateBlock === 'function') gnCapUpdateBlock(); } catch (_) {}
            showToast(settings.unlockAll ? '✓ Mode Tester Aktif: Semua level & toko kebuka!' : '✕ Mode Tester dimatiin, balik ke progres asli.', 2200);
          });
        }

        const bFb = document.getElementById('btn-fb-send');
        if (bFb) {
          let fbBusy = false, fbLast = 0;
          const TYPE_LABEL = { request: 'Request game', bug: 'Bug', saran: 'Saran' };
          async function sendFeedback(f) {
            if (EMAILJS_SERVICE_ID && EMAILJS_TEMPLATE_ID && EMAILJS_PUBLIC_KEY) {
              try { await sendViaEmailJS(f); return; } catch (_) { /* coba FormSubmit di bawah */ }
            }
            await sendViaFormSubmit(f);
          }
          async function sendViaEmailJS(f) {
            {
              const res = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  service_id: EMAILJS_SERVICE_ID, template_id: EMAILJS_TEMPLATE_ID, user_id: EMAILJS_PUBLIC_KEY,
                  template_params: { subject: f.subject, type: f.type, from_name: f.name, reply_to: f.email || 'noreply@example.com', message: f.msg, lang: f.lang, device: f.device }
                })
              });
              if (!res.ok) throw new Error('emailjs ' + res.status);
            }
          }
          async function sendViaFormSubmit(f) {
            const res = await fetch(FEEDBACK_ENDPOINT, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
              body: JSON.stringify({ _subject: f.subject, _template: 'table', _captcha: 'false', type: f.type, name: f.name, email: f.email || '-', message: f.msg, lang: f.lang, device: f.device })
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok || data.success === 'false' || data.success === false) throw new Error('formsubmit');
          }
          bFb.addEventListener('click', async () => {
            sound.unlock(); kuraPlaySfx('don');
            const en = settings.lang === 'en';
            if (fbBusy) return;
            const name = (document.getElementById('fb-name')?.value || '').trim().slice(0, 80);
            const email = (document.getElementById('fb-email')?.value || '').trim().slice(0, 120);
            const msg = (document.getElementById('fb-msg')?.value || '').trim().slice(0, 2000);
            const typeKey = document.getElementById('fb-type')?.value || 'request';
            const trap = document.getElementById('fb-trap');
            if (trap && trap.value) return;
            if (!name || !msg) { showToast(en ? 'Fill in your name and message first!' : 'Isi nama dan pesan dulu ya!', 1800); return; }
            if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { showToast(en ? 'That email looks off, check it?' : 'Format emailnya kayaknya kurang pas, cek lagi ya', 2200); return; }
            if (Date.now() - fbLast < 30000) { showToast(en ? 'Just a moment before sending another one!' : 'Tunggu sebentar ya sebelum kirim lagi', 2000); return; }
            const payload = {
              name, email, msg, type: TYPE_LABEL[typeKey] || 'Request game', lang: settings.lang || 'id',
              subject: '[Game Nostalgia][' + (TYPE_LABEL[typeKey] || 'Request game') + '] ' + name,
              device: (navigator.userAgent || '').slice(0, 160)
            };
            fbBusy = true;
            const label = bFb.textContent;
            bFb.disabled = true; bFb.textContent = en ? 'Sending...' : 'Mengirim...';
            try {
              await sendFeedback(payload);
              fbLast = Date.now();
              document.getElementById('fb-msg').value = '';
              showToast(en ? 'Sent! Thanks for the feedback' : 'Terkirim! Makasih ya buat feedbacknya', 2600);
              try { doVibrate([20, 30]); } catch (_) {}
            } catch (err) {
              const body = encodeURIComponent('Jenis: ' + payload.type + '\nNama: ' + name + '\nEmail: ' + (email || '-') + '\n\nPesan:\n' + msg + '\n');
              showToast(en ? 'Could not send. Opening your email app instead...' : 'Gagal kirim langsung. Lagi buka aplikasi email kamu...', 2600);
              setTimeout(() => { window.location.href = 'mailto:' + CREATOR_FEEDBACK_EMAIL + '?subject=' + encodeURIComponent(payload.subject) + '&body=' + body; }, 900);
            } finally {
              fbBusy = false; bFb.disabled = false; bFb.textContent = label;
            }
          });
        }

        const bindSupport = (id, url) => {
          const el = document.getElementById(id);
          if (!el) return;
          el.addEventListener('click', () => {
            sound.unlock(); kuraPlaySfx('don');
            const en = settings.lang === 'en';
            const target = typeof url === 'function' ? url() : url;
            if (!target) { showToast(en ? 'Support link coming soon, thank you!' : 'Link traktir segera hadir, makasih ya!', 2200); return; }
            gnOpenExternal(target, 'acc-support');
            showToast(en ? 'Thank you so much for the support!' : 'Makasih banget udah mau traktir pembuat gamenya!', 2200);
          });
        };
        bindSupport('btn-support-link', () => settings.lang === 'en' ? SUPPORT_KOFI_URL : SUPPORT_SAWERIA_URL);



      /* =====================================================================
         v207: LAZY-LOADED INTERACTIVE COACHMARK ENGINE (js/coachmark.js)
         Defers ~128 KB of tutorial steps & canvas demos until first game or Hub guide tap.
         ===================================================================== */
      window._gnCoach = { open: false, gid: null, step: 0, pendingGid: null };
      let _gnCoachScriptPromise = null;
      function gnEnsureCoachmark(cb) {
        if (window._gnCoachLoaded) { if (cb) cb(); return Promise.resolve(); }
        if (!_gnCoachScriptPromise) {
          _gnCoachScriptPromise = new Promise((resolve) => {
            const s = document.createElement('script');
            s.src = 'js/coachmark.js?v=242';
            s.onload = () => { window._gnCoachLoaded = true; resolve(); };
            s.onerror = () => resolve();
            document.head.appendChild(s);
          });
        }
        if (cb) _gnCoachScriptPromise.then(() => { if (window._gnCoachLoaded) cb(); });
        return _gnCoachScriptPromise;
      }
      window.gnEnsureCoachmark = gnEnsureCoachmark;
      window.gnCoachMaybeStart = function(gid) {
        if (!gid || (settings && settings.gnCoachSeen && settings.gnCoachSeen[gid])) return false;
        gnEnsureCoachmark(() => { if (typeof window.gnCoachMaybeStart === 'function' && window._gnCoachLoaded) window.gnCoachMaybeStart(gid); });
        return true;
      };
      window.gnCoachOpen = function(gid, opts) {
        gnEnsureCoachmark(() => { if (typeof window.gnCoachOpen === 'function' && window._gnCoachLoaded) window.gnCoachOpen(gid, opts); });
      };
      window.gnCoachOnViewEnter = function(viewName) {
        if (!viewName || viewName === 'hub' || viewName === 'splash' || viewName.endsWith('Menu')) return;
        gnEnsureCoachmark(() => { if (typeof window.gnCoachOnViewEnter === 'function' && window._gnCoachLoaded) window.gnCoachOnViewEnter(viewName); });
      };
      window.gnCoachForceDismiss = function() {};
      window.gnCoachSuspendForPause = function() {};
      window.gnCoachResumeSuspended = function() { return false; };
      function gnMaybeStartHubGuide() {
        try {
          if (activeView !== 'hub') return;
          // v210: Wait until first-visit user has saved or skipped the Welcome / Name modal
          if (!settings.playerName && !settings.skippedNamePrompt) return;
          const raw = worldLocal.getItem('gn_coach_v1');
          const seen = raw ? JSON.parse(raw) : {};
          if (seen && seen.hub) return;
          if (document.querySelector('.overlay:not(.hidden)')) return;
          const sp = document.getElementById('view-splash');
          if (sp && !sp.classList.contains('hidden')) return;
          setTimeout(() => {
            if (activeView !== 'hub') return;
            if (!settings.playerName && !settings.skippedNamePrompt) return;
            if (document.querySelector('.overlay:not(.hidden)')) return;
            window.gnCoachMaybeStart('hub');
          }, 420);
        } catch (_) {}
      }
      window.gnMaybeStartHubGuide = gnMaybeStartHubGuide;
      document.getElementById('btn-hub-guide')?.addEventListener('click', () => {
        try { sound.unlock(); sound.playUiTap(); } catch (_) {}
        showView('hub');
        const hubScroll = document.querySelector('#view-hub .hub-scroll');
        if (hubScroll) hubScroll.scrollTop = 0;
        try { window.scrollTo(0, 0); } catch (_) {}
        requestAnimationFrame(() => {
          if (hubScroll) hubScroll.scrollTop = 0;
          window.gnCoachOpen('hub', { fromPause: true, resumeStep: 0 });
        });
      });

      /* =====================================================================
         V155: SETTINGS FAQ TAB (20 QUESTIONS IN INDONESIAN & ENGLISH)
         ===================================================================== */
      const GN_FAQ_DATA = {
        id: [
          {
            q: 'Apa itu Game Nostalgia?',
            a: 'Game Nostalgia itu kumpulan permainan masa kecil yang bisa kamu mainin lagi langsung dari browser.'
          },
          {
            q: 'Gamenya gratis atau berbayar?',
            a: 'Semua game bisa kamu mainin secara gratis.'
          },
          {
            q: 'Apakah harus download aplikasi?',
            a: 'Nggak perlu! Kamu bisa langsung mainin lewat browser. Tapi, kamu juga bisa nambahin ke Home Screen hape kamu kayak aplikasi biasa.'
          },
          {
            q: 'Apakah harus bikin akun atau login?',
            a: 'Nggak perlu. Kamu bisa langsung mainin tanpa registrasi atau login.'
          },
          {
            q: 'Apakah harus mengisi nama pemain?',
            a: 'Nggak wajib. Itu supaya nama kamu muncul di gamenya. Kamu bisa ngisi nama atau langsung lewatin aja.'
          },
          {
            q: 'Bisa dimainin di device apa aja?',
            a: 'Game Nostalgia bisa dimainin di HP, tablet, bahkan komputer.'
          },
          {
            q: 'Apakah bisa dimainin tanpa internet?',
            a: 'Bisa! Setelah website dan game diload, kamu bisa mainin secara offline tanpa data / wifi. Biar lebih praktis, tambahin aja Game Nostalgia ke Home Screen hape kamu. Tapi, jangan di-close app-nya atau tab browser-nya, nanti dia bakal butuh internet buat reload browsernya lagi.'
          },
          {
            q: 'Gimana cara nambahin Game Nostalgia ke Home Screen di hape?',
            a: 'Buka menu Settings → Pasang di HP, lalu ikutin petunjuknya. Di iPhone pakai Safari, kalau Android pakai Chrome.'
          },
          {
            q: 'Apakah progress permainan tersimpan otomatis?',
            a: 'Yep! Progress, bintang, dan pengaturan kesimpan otomatis di browser yang kamu pakai.'
          },
          {
            q: 'Gimana cara mindahin progress ke perangkat lain?',
            a: 'Buka Settings → Save & Load Progress. Pilih Save Progress di device lama, lalu Load Progress di device baru.'
          },
          {
            q: 'Apakah progress bisa hilang?',
            a: 'Bisa, terutama kalau data browser dihapus atau kamu ganti device. Sebaiknya backup progress dulu melalui menu Save & Load Progress.'
          },
          {
            q: 'Apa fungsi bintang di Game Nostalgia?',
            a: 'Bintang bisa kamu pakai buat buka game baru di Mesin Gacha dan beli item di toko tiap game.'
          },
          {
            q: 'Gimana cara mendapatkan bintang?',
            a: 'Selesaiin level, ikutin misi harian, atau pakai fitur Bagikan ke Teman buat dapat bonus bintang.'
          },
          {
            q: 'Apakah bisa bermain bersama teman?',
            a: 'Bisa! Beberapa game punya mode 2 pemain di satu layar. Buat sekarang belum ada fitur multiplayer online pakai room code.'
          },
          {
            q: 'Gimana cara mengatur musik dan suara?',
            a: 'Buka Settings → Suara & Musik buat atur volume, musik latar, dan efek suara.'
          },
          {
            q: 'Gimana cara request game atau lapor bug?',
            a: 'Buka Settings → Feedback & Saran, lalu pilih Request Game, Lapor Bug, atau Saran / Ide.'
          },
          {
            q: 'Apakah ada komunitas Game Nostalgia?',
            a: 'Ada! Gabung ke grup WhatsApp untuk ngobrol bareng, request game, laporin bug, dan dapat updates terbaru.',
            action: 'wa'
          },
          {
            q: 'Di mana bisa mengikuti update Game Nostalgia selain Grup WhatsApp?',
            a: 'Kamu bisa follow Social Media Game Nostalgia di Instagram, TikTok, dan YouTube.',
            action: 'social'
          },
          {
            q: 'Gimana cara support Game Nostalgia?',
            a: 'Kamu bisa support kita lewat Saweria. Buka Settings → Traktir Pembuat Game. Dukunganmu ngebantu pengembangan game dan nambahin game nostalgia lainnya juga!',
            action: 'support'
          },
          {
            q: 'Gimana dengan privasi dan data pemain?',
            a: 'Progress game disimpan lokal di device masing-masing. Game Nostalgia nggak butuh akun dan nggak nyimpen progress game di server. Selengkapnya bisa kamu baca di ',
            privacyLabel: 'Kebijakan Privasi'
          }
        ],
        en: [
          {
            q: 'What is Game Nostalgia?',
            a: 'Game Nostalgia is a collection of childhood games you can play again, right in your browser.'
          },
          {
            q: 'Are the games free or paid?',
            a: 'All games are completely free to play!'
          },
          {
            q: 'Do I need to download an app?',
            a: 'Nope! You can play directly in your browser. You can also add Game Nostalgia to your phone’s Home Screen, just like a regular app.'
          },
          {
            q: 'Do I need to create an account or log in?',
            a: 'Nope! You can start playing right away without registering or logging in.'
          },
          {
            q: 'Do I have to enter a player name?',
            a: 'Not at all! It’s just so your name can appear in the game. You can enter your name or simply skip it.'
          },
          {
            q: 'What devices can I play on?',
            a: 'Game Nostalgia works on phones, tablets, and even computers.'
          },
          {
            q: 'Can I play without an internet connection?',
            a: 'Yes! Once the website and games have loaded, you can play offline without using mobile data or Wi-Fi. For easier access, add Game Nostalgia to your phone’s Home Screen. Just make sure you don’t close the app or browser tab, otherwise you’ll need an internet connection to reload the website.'
          },
          {
            q: 'How do I add Game Nostalgia to my phone’s Home Screen?',
            a: 'Go to Settings → Install on Phone and follow the instructions. On iPhone, use Safari. On Android, use Chrome.'
          },
          {
            q: 'Is my game progress saved automatically?',
            a: 'Yep! Your progress, stars, and settings are automatically saved in the browser you’re using.'
          },
          {
            q: 'How can I transfer my progress to another device?',
            a: 'Go to Settings → Save & Load Progress. Select Save Progress on your old device, then Load Progress on your new device.'
          },
          {
            q: 'Can I lose my progress?',
            a: 'Yes, especially if you clear your browser data or switch devices. We recommend backing up your progress through the Save & Load Progress menu.'
          },
          {
            q: 'What are stars used for?',
            a: 'Stars can be used to unlock new games through the Gacha Machine and get items from in-game shops.'
          },
          {
            q: 'How can I earn stars?',
            a: 'Complete levels, take on daily quests, or use the Share with Friends feature to earn bonus stars.'
          },
          {
            q: 'Can I play with friends?',
            a: 'Absolutely! Some games support 2-player mode on the same device. Online multiplayer with room codes is not available yet.'
          },
          {
            q: 'How can I adjust music and sound effects?',
            a: 'Go to Settings → Sound & Music to adjust the volume, background music, and sound effects.'
          },
          {
            q: 'How can I request a game or report a bug?',
            a: 'Go to Settings → Feedback & Suggestions, then choose Game Request, Bug Report, or Suggestions / Ideas.'
          },
          {
            q: 'Is there a Game Nostalgia community?',
            a: 'Of course! Join our WhatsApp group to chat, request games, report bugs, and get the latest updates.',
            action: 'wa'
          },
          {
            q: 'Where can I follow Game Nostalgia besides WhatsApp?',
            a: 'Follow Game Nostalgia on Instagram, TikTok, and YouTube!',
            action: 'social'
          },
          {
            q: 'How can I support Game Nostalgia?',
            a: 'You can support us through Ko-Fi. Just go to Settings → Support the Creator. Your support helps us keep developing the games and bringing more childhood memories back to life!',
            action: 'support'
          },
          {
            q: 'What about player privacy and data?',
            a: 'Game progress is stored locally on each player’s device. Game Nostalgia doesn’t require an account or store game progress on its servers. You can read more in our ',
            privacyLabel: 'Privacy Policy'
          }
        ]
      };

      function gnRenderFaqList() {
        const list = document.getElementById('gn-faq-list');
        if (!list) return;
        const en = settings.lang === 'en';
        const items = en ? GN_FAQ_DATA.en : GN_FAQ_DATA.id;
        const prevOpen = new Set(
          Array.from(list.querySelectorAll('.gn-faq-item.is-open')).map(el => el.dataset.faqIdx)
        );
        list.innerHTML = '';

        items.forEach((it, idx) => {
          const card = document.createElement('div');
          card.className = 'gn-faq-item' + (prevOpen.has(String(idx)) ? ' is-open' : '');
          card.dataset.faqIdx = String(idx);

          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'gn-faq-q';
          btn.setAttribute('aria-expanded', card.classList.contains('is-open') ? 'true' : 'false');
          btn.innerHTML = `<span class="gn-faq-num">${idx + 1}</span><span class="gn-faq-q-txt"></span><span class="gn-faq-chev" aria-hidden="true">▾</span>`;
          btn.querySelector('.gn-faq-q-txt').textContent = it.q;

          const wrap = document.createElement('div');
          wrap.className = 'gn-faq-a-wrap';
          const inner = document.createElement('div');
          inner.className = 'gn-faq-a-inner';
          const body = document.createElement('div');
          body.className = 'gn-faq-a';

          const p = document.createElement('p');
          p.textContent = it.a;
          if (it.privacyLabel) {
            const a = document.createElement('a');
            a.className = 'gn-faq-inline-link';
            a.href = '/game-nostalgia-world/privacy.html';
            a.target = '_blank';
            a.rel = 'noopener';
            a.textContent = it.privacyLabel;
            p.appendChild(a);
            p.appendChild(document.createTextNode('.'));
          }
          body.appendChild(p);

          if (it.action === 'wa') {
            const acts = document.createElement('div');
            acts.className = 'gn-faq-actions';
            const waBtn = document.createElement('button');
            waBtn.type = 'button';
            waBtn.className = 'gn-faq-link-pill is-wa';
            waBtn.textContent = en ? 'Join WhatsApp Group' : 'Gabung Grup WhatsApp';
            waBtn.addEventListener('click', () => {
              if (typeof openWaGroupModal === 'function') openWaGroupModal();
              else if (typeof gnOpenWhatsAppGroup === 'function') gnOpenWhatsAppGroup();
            });
            acts.appendChild(waBtn);
            body.appendChild(acts);
          } else if (it.action === 'social') {
            const acts = document.createElement('div');
            acts.className = 'gn-faq-actions';
            [
              { label: 'Instagram', key: 'ig', url: SOCIAL_LINKS.ig, app: 'instagram://user?username=gamenostalgia_id' },
              { label: 'TikTok', key: 'tt', url: SOCIAL_LINKS.tt, app: '' },
              { label: 'YouTube', key: 'yt', url: SOCIAL_LINKS.yt, app: 'vnd.youtube://www.youtube.com/@gamenostalgia_id' }
            ].forEach((soc) => {
              const b = document.createElement('button');
              b.type = 'button';
              b.className = 'gn-faq-link-pill';
              b.textContent = soc.label;
              b.addEventListener('click', () => {
                sound.unlock();
                kuraPlaySfx('don');
                if (soc.app && typeof openDeepLinkWithFallback === 'function') openDeepLinkWithFallback(soc.app, soc.url);
                else gnOpenExternal(soc.url, 'acc-faq');
              });
              acts.appendChild(b);
            });
            body.appendChild(acts);
          } else if (it.action === 'support') {
            const acts = document.createElement('div');
            acts.className = 'gn-faq-actions';
            (en
              ? [{ label: 'Ko-Fi', url: SUPPORT_KOFI_URL }]
              : [{ label: 'Saweria', url: SUPPORT_SAWERIA_URL }]
            ).forEach((sup) => {
              const b = document.createElement('button');
              b.type = 'button';
              b.className = 'gn-faq-link-pill is-sup';
              b.textContent = sup.label;
              b.addEventListener('click', () => {
                sound.unlock();
                kuraPlaySfx('don');
                gnOpenExternal(sup.url, 'acc-faq');
              });
              acts.appendChild(b);
            });
            body.appendChild(acts);
          }

          btn.addEventListener('click', () => {
            sound.unlock();
            kuraPlaySfx('tick');
            const open = card.classList.toggle('is-open');
            btn.setAttribute('aria-expanded', open ? 'true' : 'false');
          });

          inner.appendChild(body);
          wrap.appendChild(inner);
          card.appendChild(btn);
          card.appendChild(wrap);
          list.appendChild(card);
        });
      }
      window.gnRenderFaqList = gnRenderFaqList;
      gnRenderFaqList();

      /* =====================================================================
         V150: WHATSAPP COMMUNITY GROUP (HOME PILL + QR MODAL + SETTINGS TAB)
         ===================================================================== */
      const WA_GROUP_CODE = 'KF11s1wIaH05IlHllWLtWI';
      const WA_GROUP_URL = 'https://chat.whatsapp.com/' + WA_GROUP_CODE;
      const WA_GROUP_APP_URL = 'whatsapp://chat?code=' + WA_GROUP_CODE;
      const WA_GROUP_REWARD_STARS = 9;
      let _wagCloseTimer = 0;

      function gnGrantWaGroupReward() {
        if (meta && meta.waGroupJoinedBonus) return;
        meta.waGroupJoinedBonus = true;
        meta.bonusStars = (Number(meta.bonusStars) || 0) + WA_GROUP_REWARD_STARS;
        saveMeta();
        if (typeof gnSyncAllStarPills === 'function') gnSyncAllStarPills();
        if (typeof updateStarQuestBadges === 'function') updateStarQuestBadges();
        gnSyncWhatsAppCommunityUI();
        try { sound.playCollect(4); } catch (_) {}
        doVibrate([16, 28, 20]);
        const en = settings.lang === 'en';
        showToast(en
          ? `Welcome to the Community! +${WA_GROUP_REWARD_STARS} ★ added to your Star Wallet!`
          : `Selamat bergabung di Komunitas! +${WA_GROUP_REWARD_STARS} ★ masuk ke Dompet Bintang!`, 2600);
      }

      function gnOpenWhatsAppGroup() {
        sound.unlock();
        kuraPlaySfx('don');
        gnGrantWaGroupReward();
        openDeepLinkWithFallback(WA_GROUP_APP_URL, WA_GROUP_URL);
      }

      async function gnCopyWhatsAppGroupLink() {
        sound.unlock();
        kuraPlaySfx('kachi');
        const en = settings.lang === 'en';
        try { await navigator.clipboard.writeText(WA_GROUP_URL); } catch (_) {}
        showToast(en ? 'WhatsApp group link copied!' : 'Link Grup WA udah disalin!', 2000);
      }

      function gnSyncWhatsAppCommunityUI() {
        const en = settings.lang === 'en';
        const claimed = Boolean(meta && meta.waGroupJoinedBonus);
        const setT = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
        setT('hub-wa-txt', en ? 'Join Game Nostalgia WA Group' : 'Join Grup WA Game Nostalgia');
        setT('acc-lbl-wa', en ? 'Game Nostalgia Community' : 'Komunitas Game Nostalgia');
        setT('acc-sub-wa', en ? 'Join the Game Nostalgia WA Group' : 'Gabung Grup WA Game Nostalgia');
        setT('wa-desc-txt', en
          ? 'Join the Game Nostalgia WA Group to chat together, request games, report bugs, and get the latest updates!'
          : 'Gabung Grup WA Game Nostalgia buat ngobrol bareng, request game, report bug, dan dapat updates terbaru!');
        setT('wa-qr-cap', en ? 'Scan QR or tap the button below' : 'Scan QR atau tap tombol di bawah');
        setT('btn-set-wa-join-txt', claimed
          ? (en ? 'Join WA Group ✓' : 'Gabung Grup WA ✓')
          : (en ? 'Join WA Group (+9★)' : 'Gabung Grup WA (+9★)'));
        setT('btn-set-wa-copy', en ? 'Copy Group Link' : 'Salin Link Grup');
        setT('btn-soc-wa-txt', claimed
          ? (en ? 'Join WhatsApp Group ✓' : 'Gabung Grup WhatsApp ✓')
          : (en ? 'Join WhatsApp Group (+9★)' : 'Gabung Grup WhatsApp (+9★)'));
        setT('wag-badge-txt', en ? 'Game Nostalgia Community' : 'Komunitas Game Nostalgia');
        setT('wag-title', en ? 'Game Nostalgia WA Group' : 'Grup WA Game Nostalgia');
        setT('wag-sub', en
          ? 'Chat together, request games, report bugs, and get the latest updates!'
          : 'Ngobrol bareng, request game, report bug, dan dapat updates terbaru!');
        setT('wag-qr-cap', en ? 'Scan this QR or tap Join below' : 'Scan QR ini atau langsung tap Gabung');
        setT('btn-wag-join-txt', claimed
          ? (en ? 'Join WA Group ✓' : 'Gabung Grup WA ✓')
          : (en ? 'Join WA Group (+9★)' : 'Gabung Grup WA (+9★)'));
        setT('btn-wag-copy', en ? 'Copy Link' : 'Salin Link');
        setT('btn-wag-close', en ? 'Close' : 'Tutup');
      }

      window.gnSyncWhatsAppCommunityUI = gnSyncWhatsAppCommunityUI;
      window.gnRenderDailyShareBox = gnRenderDailyShareBox;
      window.gnRenderWalletModal = renderWalletModal;

      function openWaGroupModal() {
        sound.unlock();
        kuraPlaySfx('kachi');
        gnSyncWhatsAppCommunityUI();
        const ov = document.getElementById('overlay-wa-group');
        if (!ov) return;
        if (_wagCloseTimer) { clearTimeout(_wagCloseTimer); _wagCloseTimer = 0; }
        ov.classList.remove('hidden');
        void ov.offsetWidth;
        ov.classList.add('is-open');
      }

      function closeWaGroupModal(instant = false) {
        const ov = document.getElementById('overlay-wa-group');
        if (!ov) return;
        if (_wagCloseTimer) { clearTimeout(_wagCloseTimer); _wagCloseTimer = 0; }
        ov.classList.remove('is-open');
        if (instant) {
          ov.classList.add('hidden');
          return;
        }
        _wagCloseTimer = setTimeout(() => {
          _wagCloseTimer = 0;
          if (!ov.classList.contains('is-open')) ov.classList.add('hidden');
        }, 260);
      }

      (function bindWhatsAppCommunity() {
        document.getElementById('btn-hub-wa-join')?.addEventListener('click', () => openWaGroupModal());
        document.getElementById('btn-set-wa-join')?.addEventListener('click', gnOpenWhatsAppGroup);
        document.getElementById('btn-set-wa-copy')?.addEventListener('click', gnCopyWhatsAppGroupLink);
        document.getElementById('btn-soc-wa')?.addEventListener('click', () => openWaGroupModal());
        document.getElementById('btn-wag-join')?.addEventListener('click', gnOpenWhatsAppGroup);
        document.getElementById('btn-wag-copy')?.addEventListener('click', gnCopyWhatsAppGroupLink);
        document.getElementById('btn-wag-close')?.addEventListener('click', () => { sound.unlock(); kuraPlaySfx('tick'); closeWaGroupModal(); });
        const wagOv = document.getElementById('overlay-wa-group');
        if (wagOv) wagOv.addEventListener('click', (e) => { if (e.target === wagOv) { sound.unlock(); kuraPlaySfx('tick'); closeWaGroupModal(); } });
        gnSyncWhatsAppCommunityUI();
      })();

        [['btn-soc-ig', 'ig'], ['btn-soc-tt', 'tt'], ['btn-soc-yt', 'yt']].forEach(([id, k]) => {
          const el = document.getElementById(id);
          if (el) el.addEventListener('click', () => {
            sound.unlock(); kuraPlaySfx('don');
            const en = settings.lang === 'en';
            const url = SOCIAL_LINKS[k];
            if (!url) {
              const plat = k === 'tt' ? 'TikTok' : 'YouTube';
              showToast(en ? `${plat} Game Nostalgia coming soon!` : `${plat} Game Nostalgia segera menyusul!`, 2200);
              return;
            }
            const appMap = {
              ig: 'instagram://user?username=gamenostalgia_id',
              yt: 'vnd.youtube://www.youtube.com/@gamenostalgia_id'
            };
            if (appMap[k]) openDeepLinkWithFallback(appMap[k], url);
            else gnOpenExternal(url, 'acc-social');
          });
        });
      })();


      /* =====================================================================
         V21 ENGINE: SMOOTH SETTINGS ACCORDIONS, AUTO-MUSIC, 2-4P PARTY PICKER,
         AND SOCIAL MEDIA RESULT CARD GENERATOR & SHARER FOR EVERY GAME!
         ===================================================================== */
      // 1. Auto-unlock default-ON background music on very first user gesture
      (function autoStartDefaultMusic() {
        const kick = () => {
          sound.unlock();
          if (settings.music && sound.ctx && sound.ctx.state === 'running') {
            sound.applySettings();
          }
          window.removeEventListener('pointerdown', kick);
          window.removeEventListener('keydown', kick);
        };
        window.addEventListener('pointerdown', kick, { passive: true });
        window.addEventListener('keydown', kick, { passive: true });
      })();

      // Open a link outside the game (Instagram, Saweria, ...) WITHOUT leaving a blank tab behind, and remember
      // where to come back to: when the player returns (or the page reloads), land on the same Settings section.
      function gnOpenExternal(url, backTo) {
        try { worldSession.setItem('gn_ext_ret', JSON.stringify({ to: backTo || '', t: Date.now() })); } catch (_) {}
        const a = document.createElement('a');
        a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.style.display = 'none';
        document.body.appendChild(a); a.click();
        setTimeout(() => { try { a.remove(); } catch (_) {} }, 50);
      }
      function gnReturnFromExternal(force) {
        let r = null;
        try { r = JSON.parse(worldSession.getItem('gn_ext_ret') || 'null'); } catch (_) {}
        if (!r) return;
        if (!force && Date.now() - r.t < 1200) return; // still in the middle of opening the link
        try { worldSession.removeItem('gn_ext_ret'); } catch (_) {}
        if (Date.now() - r.t > 60 * 60 * 1000) return;
        try {
          document.querySelectorAll('.overlay').forEach(o => { if (!o.classList.contains('hidden') && o.id !== 'overlay-install') o.classList.add('hidden'); });
          if (r.to) {
            showView('settings');
            const acc = document.getElementById(r.to);
            if (acc) {
              acc.classList.add('is-open');
              const h = acc.querySelector('.set-acc-head'); if (h) h.setAttribute('aria-expanded', 'true');
              setTimeout(() => { try { acc.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (_) {} }, 250);
            }
          }
        } catch (_) {}
      }
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') gnReturnFromExternal(false); });
      window.addEventListener('pageshow', () => gnReturnFromExternal(false));
      window.addEventListener('focus', () => gnReturnFromExternal(false));
      window.addEventListener('load', () => setTimeout(() => gnReturnFromExternal(true), 900));

      // 2. Smooth Animated Settings Accordions (Slide Down / Slide Up!)
      (function wireSmoothSettingsAccordions() {
        document.querySelectorAll('.set-acc').forEach(acc => {
          const head = acc.querySelector('.set-acc-head');
          if (!head) return;
          head.addEventListener('click', () => {
            sound.unlock();
            const isOpen = acc.classList.toggle('is-open');
            head.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
          });
        });
      })();

      // 3. 2–4 Player Party Picker with Dynamic Custom Player Names (Remi, Domino, Karambol, Ular Tangga)
      let _partyGameTarget = 'karambol';
      let _partyCount = 2;

      function syncPartyNameFields() {
        document.querySelectorAll('#party-count-grid .party-opt-btn').forEach(b => {
          b.classList.toggle('active', Number(b.dataset.pcount) === _partyCount);
        });
        for (let i = 1; i <= 4; i++) {
          const fld = document.getElementById(`party-field-${i}`);
          if (fld) fld.classList.toggle('hidden', i > _partyCount);
        }
      }

      function getSavedPartyNames() {
        const arr = Array.isArray(settings.partyNames) ? settings.partyNames.slice(0, 4) : ['', '', '', ''];
        while (arr.length < 4) arr.push('');
        const p1Saved = (settings.playerName || '').trim();
        if (p1Saved && !arr[0]) arr[0] = p1Saved;
        return arr;
      }

      function openPartyPicker(gameId) {
        if (gameId && !_gnIsGameReady(gameId)) {
          gnEnsureGame(gameId, () => openPartyPicker(gameId));
          return;
        }
        _partyGameTarget = gameId;
        const en = settings.lang === 'en';
        let title = en ? 'Snakes & Ladders (2–4P)' : 'Main Bareng Ular Tangga';
        let sub = en ? 'Pick 2, 3, or 4 players racing to tile 100!' : 'Pilih jumlah pemain & tulis nama pemain di bawah!';
        if (gameId === 'karambol') {
          title = en ? 'Carrom Party (2–4P)' : 'Main Bareng Karambol';
          sub = en ? 'Pick 2, 3, or 4 players & enter names below!' : 'Pilih jumlah pemain & tulis nama pemain di bawah!';
        } else if (gameId === 'remi') {
          title = en ? 'Play Rummy Together (2–4P)' : 'Main Bareng Remi (2–4 Pemain)';
          sub = en ? 'Pick 2–4 players & enter each name!' : 'Pilih 2–4 pemain & tulis nama tiap pemain!';
        } else if (gameId === 'domino') {
          title = en ? 'Play Dominoes Together (Gaple)' : 'Main Bareng Kartu Domino (Gaple)';
          sub = en ? 'Pick 2 (+2 Bots), 3 (+1 Bot), or full 4 players!' : 'Pilih 2 (+2 Bot), 3 (+1 Bot), atau 4 pemain penuh!';
        } else if (gameId === 'catur') {
          title = en ? 'Chess 2 Players (1v1)' : 'Main Bareng Catur (2 Pemain)';
          sub = en ? 'Enter White & Black player names below!' : 'Tulis nama Pemain 1 (Putih) & Pemain 2 (Hitam)!';
        } else if (gameId === 'kelereng') {
          title = en ? 'Marbles 2 Players (1v1)' : 'Main Bareng Kelereng (2 Pemain)';
          sub = en ? 'Enter Player 1 & Player 2 names below!' : 'Tulis nama Pemain 1 & Pemain 2 di bawah!';
        } else if (gameId === 'congklak') {
          title = en ? 'Congklak 2 Players (1v1)' : 'Main Bareng Congklak (2 Pemain)';
          sub = en ? 'Enter Player 1 & Player 2 names below!' : 'Tulis nama Pemain 1 & Pemain 2 di bawah!';
        } else if (gameId === 'hockey') {
          title = en ? 'Air Hockey 2 Players (1v1)' : 'Main Bareng Air Hockey (2 Pemain)';
          sub = en ? 'Enter Player 1 & Player 2 names below!' : 'Tulis nama Pemain 1 & Pemain 2 di bawah!';
        } else if (gameId === 'sos') {
          title = en ? 'SOS Notebook 2 Players (1v1)' : 'Main Bareng SOS Buku Tulis (2 Pemain)';
          sub = en ? 'Enter Player 1 & Player 2 names below!' : 'Tulis nama Pemain 1 & Pemain 2 di bawah!';
        } else if (gameId === 'gasing') {
          title = en ? 'Traditional Top 2 Players (1v1)' : 'Main Bareng Gasing Tradisional (2 Pemain)';
          sub = en ? 'Enter Player 1 & Player 2 names below!' : 'Tulis nama Pemain 1 & Pemain 2 di bawah!';
        } else if (gameId === 'beyblade') {
          title = en ? 'Battle Top 2 Players (1v1)' : 'Main Bareng Gasing Modern (2 Pemain)';
          sub = en ? 'Enter Player 1 & Player 2 names below!' : 'Tulis nama Pemain 1 & Pemain 2 di bawah!';
        } else if (gameId === 'gearclash') {
          title = en ? 'Gear Crash 2 Players (1v1)' : 'Main Bareng Gear Crash (2 Pemain)';
          sub = en ? 'Enter Player 1 & Player 2 names below!' : 'Tulis nama Pemain 1 & Pemain 2 di bawah!';
        } else if (gameId === 'billiard') {
          title = en ? '8-Ball Billiard 2 Players (1v1)' : 'Main Bareng Billiard (2 Pemain)';
          sub = en ? 'Enter Player 1 & Player 2 names below!' : 'Tulis nama Pemain 1 & Pemain 2 di bawah!';
        }
        const TWO_ONLY_GAMES = new Set(['catur', 'kelereng', 'congklak', 'hockey', 'sos', 'gasing', 'beyblade', 'gearclash', 'billiard']);
        const _pGrid = document.getElementById('party-count-grid');
        if (_pGrid) {
          const is2Only = TWO_ONLY_GAMES.has(gameId);
          _pGrid.style.display = is2Only ? 'none' : '';
          if (is2Only) _partyCount = 2;
        }
        const _lbl1 = document.querySelector('#party-field-1 label');
        const _lbl2 = document.querySelector('#party-field-2 label');
        if (_lbl1) _lbl1.textContent = gameId === 'catur' ? (en ? 'Player 1 (White)' : 'Pemain 1 (Putih)') : (en ? 'Player 1' : 'Pemain 1');
        if (_lbl2) _lbl2.textContent = gameId === 'catur' ? (en ? 'Player 2 (Black)' : 'Pemain 2 (Hitam)') : (en ? 'Player 2' : 'Pemain 2');
        document.getElementById('party-title').textContent = title;
        document.getElementById('party-sub').textContent = sub;
        const lbl = document.getElementById('party-names-lbl');
        if (lbl) lbl.textContent = en ? 'Player Names' : 'Nama Pemain';
        const btnStart = document.getElementById('btn-party-start');
        if (btnStart) btnStart.textContent = en ? 'Start Match' : 'Mulai Main';

        const saved = getSavedPartyNames();
        const p1Def = (settings.playerName || '').trim();
        for (let i = 1; i <= 4; i++) {
          const inp = document.getElementById(`party-inp-${i}`);
          if (!inp) continue;
          if (i === 1) inp.value = p1Def || saved[0] || '';
          else inp.value = saved[i - 1] || '';
        }
        syncPartyNameFields();
        document.getElementById('overlay-party').classList.remove('hidden');
      }

      document.querySelectorAll('#party-count-grid .party-opt-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          _partyCount = Math.max(2, Math.min(4, Number(btn.dataset.pcount) || 2));
          syncPartyNameFields();
        });
      });

      function launchPartyFromModal() {
        const cnt = _partyCount;
        const saved = getSavedPartyNames();
        const names = [];
        for (let i = 1; i <= 4; i++) {
          const raw = (document.getElementById(`party-inp-${i}`)?.value || '').trim().slice(0, 14);
          if (i <= cnt) saved[i - 1] = raw;
          const fallback = i === 1 ? ((settings.playerName || '').trim() || 'Pemain 1') : `Pemain ${i}`;
          names.push(raw || fallback);
          const rmI = document.getElementById(`rm-inp-p${i}`);
          const dmI = document.getElementById(`dm-inp-p${i}`);
          if (rmI && i <= cnt) rmI.value = raw;
          if (dmI && i <= cnt) dmI.value = raw;
        }
        settings.partyNames = saved;
        saveSettings();
        document.getElementById('overlay-party').classList.add('hidden');
        if (_partyGameTarget === 'karambol') {
          km.pvpNames = names.slice(0, cnt);
          startKarambolMatch('pvp', 1, cnt);
        } else if (_partyGameTarget === 'remi') {
          rmSetup.type = 'pvp'; rmSetup.count = cnt;
          startRemiMatch('free-pvp', 1, { count: cnt, format: rmSetup.format, names: names.slice(0, cnt) });
        } else if (_partyGameTarget === 'domino') {
          dmSetup.type = 'pvp'; dmSetup.humanCount = cnt;
          startDominoMatch('free-pvp', 1, { humanCount: cnt, aiDiff: dmSetup.aiDiff, format: dmSetup.format, names: names.slice(0, cnt) });
        } else if (_partyGameTarget === 'catur') {
          window._ctPartyNames = [names[0], names[1]];
          v14StartMatch('catur', 'pvp', 1);
        } else if (_partyGameTarget === 'kelereng') {
          window._klPartyNames = [names[0], names[1]];
          startLevel(1, 'pvp');
        } else if (_partyGameTarget === 'congklak') {
          window._cgPartyNames = [names[0], names[1]];
          settings.cgMode = 'pvp'; saveSettings();
          startCongklakMatch('free', 1, false);
        } else if (_partyGameTarget === 'hockey') {
          window._hkPartyNames = [names[0], names[1]];
          settings.hkMode = 'pvp'; saveSettings();
          startHockeyMatch('free', 1, false);
        } else if (_partyGameTarget === 'sos') {
          window._soPartyNames = [names[0], names[1]];
          v14StartMatch('sos', 'pvp', 1);
        } else if (_partyGameTarget === 'gasing') {
          window._gsPartyNames = [names[0], names[1]];
          startGasingMatch('pvp', 1);
        } else if (_partyGameTarget === 'beyblade') {
          window._bxPartyNames = [names[0], names[1]];
          v14StartMatch('beyblade', 'pvp', 1);
        } else if (_partyGameTarget === 'gearclash') {
          window._gcPartyNames = [names[0], names[1]];
          v14StartMatch('gearclash', 'pvp', 1);
        } else if (_partyGameTarget === 'billiard') {
          window._bpPartyNames = [names[0], names[1]];
          v14StartMatch('billiard', 'pvp', 1);
        } else {
          window._utPartyCount = cnt;
          window._utPartyNames = names.slice(0, cnt);
          v14StartMatch('ulartangga', 'pvp', 1);
        }
      }

      document.getElementById('btn-party-start')?.addEventListener('click', launchPartyFromModal);
      for (let i = 1; i <= 4; i++) {
        document.getElementById(`party-inp-${i}`)?.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') { e.preventDefault(); launchPartyFromModal(); }
        });
      }
      const _pCancel = document.getElementById('btn-party-cancel');
      if (_pCancel) _pCancel.addEventListener('click', () => document.getElementById('overlay-party').classList.add('hidden'));

      // 4. Universal "Bagikan Hasil" Button on EVERY Game End Overlay + Share Card Generator!
      let _sharePayload = { game: 'Game Nostalgia', badge: '', title: 'MENANG!', sub: '', s1: '', s2: '', stars: 3 };

      function parseCssHex(col, fallback = '#8f8df7') {
        const s = (col || '').trim();
        if (/^#[0-9a-f]{6}$/i.test(s)) return s;
        if (/^#[0-9a-f]{3}$/i.test(s)) return '#' + s[1]+s[1]+s[2]+s[2]+s[3]+s[3];
        const m = s.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/i);
        if (m) return '#' + [m[1],m[2],m[3]].map(v => Number(v).toString(16).padStart(2,'0')).join('');
        return fallback;
      }
      function relLuma(hex) {
        const h = parseCssHex(hex, '#8f8df7');
        const r = parseInt(h.slice(1,3),16)/255, g = parseInt(h.slice(3,5),16)/255, b = parseInt(h.slice(5,7),16)/255;
        return 0.2126*r + 0.7152*g + 0.0722*b;
      }
      function contrastOn(hex) { return relLuma(hex) > 0.56 ? '#121326' : '#ffffff'; }
      function fitText(c, text, maxW, maxPx, minPx, weight = '900') {
        let px = maxPx;
        while (px > minPx) {
          c.font = `${weight} ${px}px "Zen Maru Gothic", system-ui, sans-serif`;
          if (c.measureText(text).width <= maxW) break;
          px -= 1;
        }
        c.font = `${weight} ${px}px "Zen Maru Gothic", system-ui, sans-serif`;
        return px;
      }

      function drawShareCardCanvas(p) {
        const cv = document.getElementById('share-card-canvas');
        if (!cv) return;
        const c = cv.getContext('2d'), w = cv.width, h = cv.height;
        const cs = getComputedStyle(document.documentElement);
        const fillC  = parseCssHex(cs.getPropertyValue('--skp-fill'), '#8f8df7');
        const softC  = parseCssHex(cs.getPropertyValue('--skp-soft'), '#b8b3ff');
        const lineC  = parseCssHex(cs.getPropertyValue('--pp-line'), '#1d1a4a');
        const sheetC = parseCssHex(cs.getPropertyValue('--pp-sheet'), '#181432');
        const cardC  = parseCssHex(cs.getPropertyValue('--pp-card'), '#221b42');
        const inkC   = parseCssHex(cs.getPropertyValue('--skp-ink'), '#ffffff');
        const dimC   = parseCssHex(cs.getPropertyValue('--skp-dim'), '#cbd5e1');
        const isDarkTheme = relLuma(cardC) < 0.42;

        // Theme-matched background canvas
        const g = c.createLinearGradient(0, 0, w, h);
        g.addColorStop(0, sheetC);
        g.addColorStop(0.55, cardC);
        g.addColorStop(1, sheetC);
        c.fillStyle = g; c.fillRect(0, 0, w, h);

        // Subtle themed halftone dots
        c.fillStyle = isDarkTheme ? 'rgba(255,255,255,0.06)' : 'rgba(20,18,50,0.06)';
        for (let y = 16; y < h; y += 22) {
          for (let x = 16; x < w; x += 22) {
            c.beginPath(); c.arc(x, y, 1.8, 0, Math.PI * 2); c.fill();
          }
        }

        // Crisp double offset themed card frame
        c.fillStyle = softC;
        c.beginPath(); c.roundRect(18, 20, w - 32, h - 32, 22); c.fill();
        c.fillStyle = cardC;
        c.beginPath(); c.roundRect(12, 12, w - 32, h - 32, 22); c.fill();
        c.strokeStyle = isDarkTheme ? fillC : lineC;
        c.lineWidth = 5;
        c.beginPath(); c.roundRect(12, 12, w - 32, h - 32, 22); c.stroke();

        const cx = (w - 8) * 0.5;

        // 1. AUTO-SIZED TOP PILL BADGE (NEVER OVERFLOWS, HIGH CONTRAST ON EVERY THEME!)
        const topLabel = `GAME NOSTALGIA  •  ${(p.game || 'ARCADE').toUpperCase()}`;
        const maxPillW = w - 76;
        fitText(c, topLabel, maxPillW - 34, 13.5, 9.5, '900');
        const pillW = Math.min(maxPillW, Math.max(190, c.measureText(topLabel).width + 36));
        const pillH = 34;
        const pillX = cx - pillW * 0.5, pillY = 30;
        c.fillStyle = fillC;
        c.beginPath(); c.roundRect(pillX, pillY, pillW, pillH, 17); c.fill();
        c.strokeStyle = isDarkTheme ? 'rgba(255,255,255,0.22)' : lineC;
        c.lineWidth = 2;
        c.stroke();
        c.fillStyle = contrastOn(fillC);
        c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillText(topLabel, cx, pillY + pillH * 0.5 + 0.5);

        // 2. RESULT TITLE (Auto-fitted so long winner names never clip!)
        const resTitle = (p.title || 'MENANG!').toUpperCase();
        fitText(c, resTitle, w - 84, 34, 20, '900');
        c.fillStyle = inkC;
        c.fillText(resTitle, cx, 102);

        // 3. STARS ROW
        const stCount = Math.max(0, Math.min(3, p.stars || 0));
        c.font = '900 36px "Zen Maru Gothic", sans-serif';
        for (let i = 0; i < 3; i++) {
          c.fillStyle = i < stCount ? '#f59e0b' : (isDarkTheme ? 'rgba(255,255,255,0.20)' : 'rgba(29,26,74,0.16)');
          c.fillText('★', cx + (i - 1) * 44, 146);
        }

        // 4. SUBTITLE (Auto-fitted cleanly)
        const subTxt = p.sub || '';
        fitText(c, subTxt, w - 84, 14.5, 11, '700');
        c.fillStyle = dimC;
        c.fillText(subTxt, cx, 186);

        // 5. FULL SCORE PILL STRIP (Auto-fitted, ZERO mid-word truncation!)
        const scoreStr = [p.badge, p.s1, p.s2].filter(Boolean).join('   •   ');
        const boxW = w - 84, boxX = cx - boxW * 0.5, boxY = 208, boxH = 46;
        c.fillStyle = isDarkTheme ? 'rgba(255,255,255,0.09)' : 'rgba(29,26,74,0.07)';
        c.beginPath(); c.roundRect(boxX, boxY, boxW, boxH, 13); c.fill();
        c.strokeStyle = isDarkTheme ? 'rgba(255,255,255,0.16)' : 'rgba(29,26,74,0.16)';
        c.lineWidth = 1.5; c.stroke();
        fitText(c, scoreStr, boxW - 26, 15.5, 10.5, '900');
        c.fillStyle = isDarkTheme ? '#fde047' : lineC;
        c.fillText(scoreStr, cx, boxY + boxH * 0.5 + 0.5);

        // 6. FOOTER CTA
        const footTxt = settings.lang === 'en'
          ? 'Play together on Game Nostalgia: Classic Childhood Games!'
          : 'Main bareng yuk di Game Nostalgia!';
        fitText(c, footTxt, w - 80, 12, 9.5, '700');
        c.fillStyle = dimC;
        c.fillText(footTxt, cx, 280);
      }

      function openShareModalFromOverlay(ov) {
        const badge = ov.querySelector('.card-badge')?.textContent?.trim() || '';
        const title = ov.querySelector('h2')?.textContent?.trim() || 'MENANG!';
        const sub = ov.querySelector('p.subtitle')?.textContent?.trim() || '';
        const stars = ov.querySelectorAll('.stars-big .on').length;
        const vals = Array.from(ov.querySelectorAll('.summary-box .s-val')).map(e => e.textContent.trim());
        const lbls = Array.from(ov.querySelectorAll('.summary-box .s-label')).map(e => e.textContent.trim());
        const s1 = vals[0] ? `${lbls[0] || ''}: ${vals[0]}`.trim() : '';
        const s2 = vals[1] ? `${lbls[1] || ''}: ${vals[1]}`.trim() : '';
        const resolvedId = activeView === 'game' ? 'kelereng' : (activeView || currentGameId);
        const found = HUB_GAMES.find(g => g.id === resolvedId) || HUB_GAMES.find(g => g.id === currentGameId);
        const gameTitle = found ? (settings.lang === 'en' ? (EN_TITLES[found.id] || found.title) : found.title) : 'Game Nostalgia';
        _sharePayload = { game: gameTitle, badge, title, sub, s1, s2, stars };
        drawShareCardCanvas(_sharePayload);
        document.getElementById('overlay-share').classList.remove('hidden');
      }

      function getShareText() {
        const p = _sharePayload;
        const st = '★'.repeat(Math.max(1, p.stars || 1));
        return `Aku baru main ${p.game} di Game Nostalgia! ${st}\nHasil: ${p.title} (${[p.badge, p.s1, p.s2].filter(Boolean).join(' | ')})\nCobain juga permainan masa kecil ini! #GameNostalgia`;
      }

      function openDeepLinkWithFallback(appUrl, webUrl) { return;
        const ua = navigator.userAgent || '';
        const isMobile = /Android|iPhone|iPad|iPod/i.test(ua) || (navigator.maxTouchPoints > 1 && /Macintosh/i.test(ua));
        if (!isMobile || !appUrl) {
          window.open(webUrl, '_blank', 'noopener');
          return;
        }
        let handoff = false;
        const markHandoff = () => { handoff = true; cleanup(); };
        const onVis = () => { if (document.hidden) markHandoff(); };
        const cleanup = () => {
          window.removeEventListener('blur', markHandoff);
          window.removeEventListener('pagehide', markHandoff);
          document.removeEventListener('visibilitychange', onVis);
        };
        window.addEventListener('blur', markHandoff, { once: true });
        window.addEventListener('pagehide', markHandoff, { once: true });
        document.addEventListener('visibilitychange', onVis);

        try { window.location.href = appUrl; } catch (_) {}

        setTimeout(() => {
          cleanup();
          if (handoff || document.hidden || (typeof document.hasFocus === 'function' && !document.hasFocus())) return;
          const isStandalone = Boolean(window.navigator && window.navigator.standalone) ||
            (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches);
          if (isStandalone) {
            const a = document.createElement('a');
            a.href = webUrl; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.style.display = 'none';
            document.body.appendChild(a); a.click();
            setTimeout(() => { try { a.remove(); } catch (_) {} }, 60);
          } else {
            window.open(webUrl, '_blank', 'noopener');
          }
        }, 1450);
      }

      async function shareCardToPlatform(platform) {
        sound.unlock(); kuraPlaySfx('don');
        const txt = getShareText();
        const cv = document.getElementById('share-card-canvas');
        const downloadPng = () => {
          if (!cv) return;
          const a = document.createElement('a');
          a.download = `game-nostalgia-${(_sharePayload.game || 'skor').toLowerCase().replace(/\s+/g, '-')}.png`;
          a.href = cv.toDataURL('image/png');
          a.click();
        };

        if (platform === 'download') {
          downloadPng();
          showToast('Gambar kartu skor tersimpan (PNG)!', 2200);
          return;
        }
        if (platform === 'copy') {
          try { await navigator.clipboard.writeText(txt); } catch (_) {}
          showToast('Teks skor disalin ke clipboard!', 1900);
          return;
        }

        const enc = encodeURIComponent(txt);
        const pageUrl = encodeURIComponent((window.location.href && window.location.href.startsWith('http')) ? window.location.href : 'https://gamenostalgia.id');

        if (platform === 'wa') {
          openDeepLinkWithFallback(`whatsapp://send?text=${enc}`, `https://api.whatsapp.com/send?text=${enc}`);
        } else if (platform === 'x') {
          openDeepLinkWithFallback(`twitter://post?message=${enc}`, `https://x.com/intent/post?text=${enc}`);
        } else if (platform === 'fb') {
          window.open(`https://www.facebook.com/sharer/sharer.php?u=${pageUrl}&quote=${enc}`, '_blank', 'noopener');
        } else if (platform === 'ig') {
          downloadPng();
          try { await navigator.clipboard.writeText(txt); } catch (_) {}
          showToast('Kartu kesimpan & teks udah disalin! Buka Instagram...', 2600);
          setTimeout(() => openDeepLinkWithFallback('instagram://story-camera', 'https://www.instagram.com/'), 350);
        } else if (platform === 'tt') {
          downloadPng();
          try { await navigator.clipboard.writeText(txt); } catch (_) {}
          showToast('Kartu kesimpan & teks udah disalin! Buka TikTok...', 2600);
          setTimeout(() => openDeepLinkWithFallback('tiktok://', 'https://www.tiktok.com/upload'), 350);
        }
      }

      (function injectShareButtonsOnAllEndScreens() {
        // v46: share-to-social button removed from end screens (per request)
        if (false) document.querySelectorAll('.overlay[id$="-end"], #overlay-end').forEach(ov => {
          const stack = ov.querySelector('.btn-stack');
          if (!stack || stack.querySelector('.btn-share-result')) return;
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'btn-share-result';
          btn.innerHTML = '<span>Bagikan Hasil ke Sosial Media</span>';
          btn.addEventListener('click', () => { sound.unlock(); openShareModalFromOverlay(ov); });
          stack.appendChild(btn);
        });

        const bindS = (id, plat) => { const el = document.getElementById(id); if (el) el.addEventListener('click', () => shareCardToPlatform(plat)); };
        bindS('btn-sh-ig', 'ig'); bindS('btn-sh-tt', 'tt'); bindS('btn-sh-wa', 'wa');
        bindS('btn-sh-x', 'x');   bindS('btn-sh-fb', 'fb'); bindS('btn-sh-dl', 'download');
        bindS('btn-sh-copy', 'copy');
        const shCls = document.getElementById('btn-sh-close');
        if (shCls) shCls.addEventListener('click', () => document.getElementById('overlay-share').classList.add('hidden'));
      })();


      
      /* [Game module js/games/remi.js loaded on demand] */

      /* [Game module js/games/domino.js loaded on demand] */
/* =====================================================================
         V19 GAME-NATIVE ARCADE LOBBY TRANSFORMER (ALL 18 PRE-GAME MENUS)
         ===================================================================== */
      (function upgradeAllGameLobbies() {
        const MENU_TO_GAME = {
          'view-levels': 'kelereng',
          'view-karambol-menu': 'karambol',
          'view-congklak-menu': 'congklak',
          'view-hockey-menu': 'hockey',
          'view-air-menu': 'air',
          'view-bebek-menu': 'bebek',
          'view-gimbot-menu': 'gimbot',
          'view-ulartangga-menu': 'ulartangga',
          'view-sos-menu': 'sos',
          'view-layangan-menu': 'layangan',
          'view-tutup-menu': 'tutup',
          'view-gelang-menu': 'gelang',
          'view-botol-menu': 'botol',
          'view-buaya-menu': 'buaya',
          'view-kaleng-menu': 'kaleng',
          'view-wadah-menu': 'wadah',
          'view-gasing-menu': 'gasing',
          'view-beyblade-menu': 'beyblade',
          'view-gearclash-menu': 'gearclash',
          'view-billiard-menu': 'billiard',
          'view-karung-menu': 'karung',
          'view-remi-menu': 'remi',
          'view-domino-menu': 'domino',
          'view-catur-menu': 'catur',
        };
        const GAME_THEMES = {
          kelereng:   { acc: '#3b2a1e', path: 'tanah',  stroke: '#6b4c35', dash: '6 5' },
          layangan:   { acc: '#3b2a1e', path: 'langit', stroke: '#6b4c35', dash: '5 4' },
          gelang:     { acc: '#3b2a1e', path: 'pasar',  stroke: '#6b4c35', dash: '6 6' },
          kaleng:     { acc: '#3b2a1e', path: 'pasar',  stroke: '#6b4c35', dash: '6 5' },
          wadah:      { acc: '#3b2a1e', path: 'pasar',  stroke: '#6b4c35', dash: '5 5' },
          botol:      { acc: '#3b2a1e', path: 'pasar',  stroke: '#6b4c35', dash: '4 5' },
          bebek:      { acc: '#3b2a1e', path: 'pasar',  stroke: '#6b4c35', dash: '6 5' },
          tutup:      { acc: '#3b2a1e', path: 'pasar',  stroke: '#6b4c35', dash: '5 5' },
          buaya:      { acc: '#3b2a1e', path: 'pasar',  stroke: '#6b4c35', dash: '6 5' },
          congklak:   { acc: '#3b2a1e', path: 'kayu',   stroke: '#6b4c35', dash: '5 5' },
          karambol:   { acc: '#3b2a1e', path: 'kayu',   stroke: '#6b4c35', dash: '5 5' },
          catur:      { acc: '#3b2a1e', path: 'kayu',   stroke: '#6b4c35', dash: '4 4' },
          domino:     { acc: '#3b2a1e', path: 'kayu',   stroke: '#6b4c35', dash: '5 5' },
          billiard:   { acc: '#3b2a1e', path: 'hijau',  stroke: '#6b4c35', dash: '6 5' },
          remi:       { acc: '#3b2a1e', path: 'hijau',  stroke: '#6b4c35', dash: '6 5' },
          gasing:     { acc: '#3b2a1e', path: 'arena',  stroke: '#6b4c35', dash: '6 4' },
          beyblade:   { acc: '#3b2a1e', path: 'arena',  stroke: '#6b4c35', dash: '5 4' },
          gearclash:  { acc: '#3b2a1e', path: 'arena',  stroke: '#6b4c35', dash: '5 4' },
          gimbot:     { acc: '#3b2a1e', path: 'konsol', stroke: '#6b4c35', dash: '4 4' },
          hockey:     { acc: '#3b2a1e', path: 'konsol', stroke: '#6b4c35', dash: '6 4' },
          air:        { acc: '#3b2a1e', path: 'konsol', stroke: '#6b4c35', dash: '4 6' },
          ulartangga: { acc: '#3b2a1e', path: 'buku',   stroke: '#6b4c35', dash: '6 5' },
          sos:        { acc: '#3b2a1e', path: 'buku',   stroke: '#6b4c35', dash: '5 5' },
          karung:     { acc: '#3b2a1e', path: 'lomba',  stroke: '#6b4c35', dash: '7 5' },
        };
        const artMap = {};
        if (Array.isArray(HUB_GAMES)) HUB_GAMES.forEach(g => { artMap[g.id] = g.img; });

        function drawPathSvg(stage, grid, theme) {
          const svg = stage.querySelector('.gn-path-svg');
          if (!svg || !grid) return;
          const btns = Array.from(grid.querySelectorAll('.lvl-btn'));
          if (btns.length < 2) { svg.innerHTML = ''; return; }
          const sr = stage.getBoundingClientRect();
          if (sr.width < 40 || sr.height < 40) return;

          const pts = btns.map(b => {
            const r = b.getBoundingClientRect();
            return {
              x: r.left - sr.left + r.width * 0.5,
              y: r.top - sr.top + r.height * 0.5,
              unlocked: !b.classList.contains('locked'),
              done: b.classList.contains('lvl-3star') || b.classList.contains('lvl-done')
            };
          });

          const buildPath = (fromIdx, toIdx) => {
            let d = `M ${pts[fromIdx].x.toFixed(1)} ${pts[fromIdx].y.toFixed(1)}`;
            for (let i = fromIdx; i < toIdx; i++) {
              const a = pts[i], b = pts[i + 1];
              const sameRow = Math.abs(a.y - b.y) < 18;
              if (sameRow) {
                const mx = (a.x + b.x) * 0.5;
                const wave = ((i % 2 === 0) ? -5 : 5);
                d += ` Q ${mx.toFixed(1)} ${(a.y + wave).toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
              } else {
                const bendX = a.x > sr.width * 0.5 ? Math.min(sr.width - 6, a.x + 26) : Math.max(6, a.x - 26);
                const my = (a.y + b.y) * 0.5;
                d += ` Q ${bendX.toFixed(1)} ${my.toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
              }
            }
            return d;
          };

          let maxUnlockedIdx = 0;
          for (let i = 0; i < pts.length; i++) {
            if (pts[i].unlocked) maxUnlockedIdx = i;
          }

          const fullD = buildPath(0, pts.length - 1);
          const doneD = maxUnlockedIdx > 0 ? buildPath(0, maxUnlockedIdx) : '';
          const col = theme.stroke || '#b84a27';
          const dash = theme.dash || '6 5';

          svg.setAttribute('viewBox', `0 0 ${sr.width.toFixed(1)} ${sr.height.toFixed(1)}`);
          svg.innerHTML = `
            <path d="${fullD}" fill="none" stroke="${col}" stroke-opacity="0.22" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" />
            <path d="${fullD}" fill="none" stroke="${col}" stroke-opacity="0.45" stroke-width="2.5" stroke-dasharray="${dash}" stroke-linecap="round" stroke-linejoin="round" />
            ${doneD ? `<path d="${doneD}" fill="none" stroke="${col}" stroke-opacity="0.88" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round" />` : ''}
          `;
        }

        function decorateLevelGrid(stage, grid, theme) {
          if (!grid) return;
          grid.classList.add('is-path-map');
          const btns = Array.from(grid.querySelectorAll('.lvl-btn'));
          const cols = 4;
          btns.forEach((btn, idx) => {
            const row = Math.floor(idx / cols);
            const posInRow = idx % cols;
            const col = (row % 2 === 0) ? (posInRow + 1) : (cols - posInRow);
            btn.style.gridRow = String(row + 1);
            btn.style.gridColumn = String(col);

            const lvlNum = parseInt(btn.querySelector('.lvl-num')?.textContent || '0', 10);
            btn.classList.toggle('is-boss-node', lvlNum > 0 && lvlNum % 10 === 0);

            if (btn.classList.contains('locked')) {
              btn.classList.remove('lvl-3star', 'lvl-done');
              return;
            }
            const onCount = btn.querySelectorAll('.lvl-stars .on').length;
            btn.classList.toggle('lvl-3star', onCount >= 3);
            btn.classList.toggle('lvl-done', onCount >= 1 && onCount < 3);
          });
          requestAnimationFrame(() => drawPathSvg(stage, grid, theme));
        }

        window._gnRedrawVisiblePathMaps = () => {
          document.querySelectorAll('.gn-lobby-active:not(.hidden) .gn-path-stage').forEach(st => {
            const g = st.querySelector('.level-grid');
            const gid = st.dataset.gid;
            if (g && gid) drawPathSvg(st, g, GAME_THEMES[gid] || GAME_THEMES.kelereng);
          });
        };
        window.addEventListener('resize', () => window._gnRedrawVisiblePathMaps(), { passive: true });

        function attachChapterNavCard(paneLvl, gameId, theme) {
          const chTabsEl = paneLvl.querySelector('.chapter-tabs');
          const lvlGridEl = paneLvl.querySelector('.level-grid');
          if (!chTabsEl || !lvlGridEl) return;

          const card = document.createElement('div');
          card.className = 'gn-level-card';

          const toggleBtn = document.createElement('button');
          toggleBtn.type = 'button';
          toggleBtn.className = 'gn-level-toggle';
          toggleBtn.setAttribute('aria-expanded', 'false');
          toggleBtn.innerHTML = `
            <span class="gn-level-toggle-left">
              <span class="gn-level-toggle-ico" aria-hidden="true">
                <svg class="ui-ico" viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1.5"></rect><rect x="14" y="3" width="7" height="7" rx="1.5"></rect><rect x="3" y="14" width="7" height="7" rx="1.5"></rect><rect x="14" y="14" width="7" height="7" rx="1.5"></rect></svg>
              </span>
              <span class="gn-level-toggle-title">${settings.lang === 'en' ? 'Select Level' : 'Pilih Level'}</span>
              <span class="gn-level-toggle-sub">1–20</span>
            </span>
            <span class="gn-level-toggle-chev" aria-hidden="true">▾</span>
          `;

          const collapse = document.createElement('div');
          collapse.className = 'gn-level-collapse';
          const collapseInner = document.createElement('div');
          collapseInner.className = 'gn-level-collapse-inner';
          const bodyWrap = document.createElement('div');
          bodyWrap.className = 'gn-level-body';

          const nav = document.createElement('div');
          nav.className = 'gn-chap-nav';
          nav.innerHTML = `
            <button type="button" class="gn-chap-arrow" data-cdir="-1" aria-label="Bab Sebelumnya">◀</button>
            <button type="button" class="gn-chap-cur" aria-expanded="false">
              <span class="gn-chap-cur-lbl">Chapter 1</span>
              <span class="gn-chap-cur-meta">1/5 ▾</span>
            </button>
            <button type="button" class="gn-chap-arrow" data-cdir="1" aria-label="Bab Berikutnya">▶</button>
          `;

          const picker = document.createElement('div');
          picker.className = 'gn-chap-picker';
          picker.innerHTML = '<div class="gn-chap-picker-inner"><div class="gn-chap-picker-list"></div></div>';

          const pathStage = document.createElement('div');
          pathStage.className = 'gn-path-stage';
          pathStage.dataset.ltheme = theme.path;
          pathStage.dataset.gid = gameId;
          const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
          svg.setAttribute('class', 'gn-path-svg');
          svg.setAttribute('aria-hidden', 'true');
          pathStage.appendChild(svg);

          const parent = chTabsEl.parentNode;
          parent.insertBefore(card, chTabsEl);
          chTabsEl.classList.add('gn-chap-src');

          bodyWrap.appendChild(nav);
          bodyWrap.appendChild(picker);
          bodyWrap.appendChild(chTabsEl);
          pathStage.appendChild(lvlGridEl);
          bodyWrap.appendChild(pathStage);
          collapseInner.appendChild(bodyWrap);
          collapse.appendChild(collapseInner);

          card.appendChild(toggleBtn);
          card.appendChild(collapse);

          const toggleTitle = toggleBtn.querySelector('.gn-level-toggle-title');
          const toggleSub = toggleBtn.querySelector('.gn-level-toggle-sub');
          const btnPrev = nav.querySelector('[data-cdir="-1"]');
          const btnNext = nav.querySelector('[data-cdir="1"]');
          const btnCur = nav.querySelector('.gn-chap-cur');
          const lblCur = nav.querySelector('.gn-chap-cur-lbl');
          const metaCur = nav.querySelector('.gn-chap-cur-meta');
          const pickList = picker.querySelector('.gn-chap-picker-list');

          toggleBtn.addEventListener('click', () => {
            sound.unlock(); sound.playUiTap();
            const isOpen = card.classList.toggle('is-expanded');
            toggleBtn.classList.toggle('is-open', isOpen);
            toggleBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
            if (isOpen) {
              requestAnimationFrame(() => drawPathSvg(pathStage, lvlGridEl, theme));
              setTimeout(() => drawPathSvg(pathStage, lvlGridEl, theme), 270);
            }
          });

          function syncNav() {
            const srcBtns = Array.from(chTabsEl.querySelectorAll('.chapter-tab'));
            if (!srcBtns.length) return;
            let idx = srcBtns.findIndex(b => b.classList.contains('active'));
            if (idx < 0) idx = 0;
            const activeBtn = srcBtns[idx];
            const chapTxt = activeBtn.textContent.trim();
            if (toggleTitle) toggleTitle.textContent = settings.lang === 'en' ? 'Select Level' : 'Pilih Level';
            if (toggleSub) toggleSub.textContent = chapTxt;
            if (lblCur) lblCur.textContent = chapTxt;
            if (metaCur) metaCur.textContent = `${idx + 1}/${srcBtns.length} ▾`;
            if (btnPrev) btnPrev.disabled = idx <= 0;
            if (btnNext) btnNext.disabled = idx >= srcBtns.length - 1;

            if (pickList) {
              pickList.innerHTML = '';
              srcBtns.forEach((sb, i) => {
                const pb = document.createElement('button');
                pb.type = 'button';
                pb.className = 'gn-chap-pick-btn' + (i === idx ? ' active' : '');
                pb.textContent = sb.textContent.trim();
                pb.addEventListener('click', () => {
                  picker.classList.remove('is-open');
                  btnCur.classList.remove('is-open');
                  btnCur.setAttribute('aria-expanded', 'false');
                  if (typeof window.__gnTriggerSelectLevelChapFx === 'function') window.__gnTriggerSelectLevelChapFx(btnCur, i >= idx ? 1 : -1);
                  sb.click();
                });
                pickList.appendChild(pb);
              });
            }
          }

          btnPrev?.addEventListener('click', () => {
            const srcBtns = Array.from(chTabsEl.querySelectorAll('.chapter-tab'));
            const idx = srcBtns.findIndex(b => b.classList.contains('active'));
            if (idx > 0) {
              if (typeof window.__gnTriggerSelectLevelChapFx === 'function') window.__gnTriggerSelectLevelChapFx(btnCur, -1);
              srcBtns[idx - 1].click();
            }
          });
          btnNext?.addEventListener('click', () => {
            const srcBtns = Array.from(chTabsEl.querySelectorAll('.chapter-tab'));
            const idx = srcBtns.findIndex(b => b.classList.contains('active'));
            if (idx >= 0 && idx < srcBtns.length - 1) {
              if (typeof window.__gnTriggerSelectLevelChapFx === 'function') window.__gnTriggerSelectLevelChapFx(btnCur, 1);
              srcBtns[idx + 1].click();
            }
          });
          btnCur?.addEventListener('click', () => {
            sound.unlock(); sound.playUiTap();
            const open = picker.classList.toggle('is-open');
            btnCur.classList.toggle('is-open', open);
            btnCur.setAttribute('aria-expanded', open ? 'true' : 'false');
          });

          const chObs = new MutationObserver(syncNav);
          chObs.observe(chTabsEl, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });

          const gridObs = new MutationObserver(() => decorateLevelGrid(pathStage, lvlGridEl, theme));
          gridObs.observe(lvlGridEl, { childList: true });

          syncNav();
          decorateLevelGrid(pathStage, lvlGridEl, theme);
        }

        Object.entries(MENU_TO_GAME).forEach(([viewId, gameId]) => {
          const sec = document.getElementById(viewId);
          if (!sec) return;
          const cont = sec.querySelector('.hub-container');
          if (!cont || cont.dataset.lobbyUpgraded) return;
          cont.dataset.lobbyUpgraded = '1';
          sec.classList.add('gn-lobby-active');

          const theme = GAME_THEMES[gameId] || { acc: '#3b2a1e', path: 'tanah', stroke: '#6b4c35', dash: '6 5' };
          sec.style.setProperty('--game-acc', theme.acc);
          sec.dataset.gacc = '1';

          const summary = cont.querySelector('.level-summary-bar');
          const diffStrip = cont.querySelector('.diff-strip');
          const pvpCard = cont.querySelector('.pvp-launch-card');
          const specialRow = cont.querySelector('.special-row');
          const shopStrips = Array.from(cont.querySelectorAll('.shop-strip'));
          const subPanels = Array.from(cont.querySelectorAll(':scope > .sub-panel'));
          const chapTabs = cont.querySelector(':scope > .chapter-tabs');
          const lvlGrid = cont.querySelector(':scope > .level-grid');

          const hero = document.createElement('div');
          hero.className = 'gn-hero-card';

          if (artMap[gameId]) {
            const bgBan = document.createElement('div');
            bgBan.className = 'gn-hero-banner-bg';
            bgBan.style.backgroundImage = `url(${artMap[gameId]})`;
            hero.appendChild(bgBan);
          }

          const heroTop = document.createElement('div');
          heroTop.className = 'gn-hero-top';

          if (artMap[gameId]) {
            const artBox = document.createElement('div');
            artBox.className = 'gn-hero-art';
            const img = document.createElement('img');
            img.src = artMap[gameId];
            img.alt = gameId;
            artBox.appendChild(img);
            heroTop.appendChild(artBox);
          }

          const infoDiv = summary ? summary.querySelector('div') : null;
          const playBtn = summary ? summary.querySelector('.btn-accent') : null;

          if (infoDiv) {
            infoDiv.classList.add('gn-hero-info');
            heroTop.appendChild(infoDiv);
          }
          hero.appendChild(heroTop);

          const lobbyStatsBar = document.createElement('div');
          lobbyStatsBar.className = 'gn-lobby-stats-bar';
          lobbyStatsBar.dataset.gid = gameId;
          hero.appendChild(lobbyStatsBar);

          const acts = document.createElement('div');
          acts.className = 'gn-hero-actions';

          // 1. BIG Primary "MAIN" / "PLAY" CTA button so users immediately know where to tap!
          if (playBtn) {
            const bigMainBtn = document.createElement('button');
            bigMainBtn.type = 'button';
            bigMainBtn.className = 'gn-hero-main-btn';
            bigMainBtn.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg><span>${settings.lang === 'en' ? 'PLAY' : 'MAIN'}</span>`;
            bigMainBtn.addEventListener('click', () => playBtn.click());
            acts.appendChild(bigMainBtn);
          }

          // Keep original playBtn hidden so bigMainBtn triggers it cleanly without duplicate "Main Sendiri" button
          if (playBtn) {
            playBtn.style.display = 'none';
            acts.appendChild(playBtn);
          }
          if (pvpCard) {
            const subActs = document.createElement('div');
            subActs.className = 'gn-hero-sub-actions';
            pvpCard.className = 'gn-hero-pvp-btn';
            const is4p = (gameId === 'karambol' || gameId === 'ulartangga' || gameId === 'remi' || gameId === 'domino');
            const mpLabel = settings.lang === 'en' ? 'Play Together' : 'Main Bareng';
            pvpCard.innerHTML = is4p
              ? `<span>${mpLabel}</span><span style="opacity:.74;font-size:11px;">(2–4P)</span>`
              : `<span>${mpLabel}</span><span style="opacity:.74;font-size:11px;">(2P)</span>`;
            subActs.appendChild(pvpCard);
            acts.appendChild(subActs);
          }
          hero.appendChild(acts);
          if (summary) summary.remove();

          const tabs = document.createElement('div');
          tabs.className = 'gn-lobby-tabs';
          tabs.innerHTML = `
            <button type="button" class="gn-lobby-tab active" data-ltab="levels">LEVEL</button>
            <button type="button" class="gn-lobby-tab" data-ltab="modes">MODE</button>
            <button type="button" class="gn-lobby-tab" data-ltab="shop">${settings.lang === 'en' ? 'SHOP' : 'TOKO'}</button>
          `;

          const paneLvl = document.createElement('div');
          paneLvl.className = 'gn-lobby-pane';
          paneLvl.dataset.lpane = 'levels';

          const paneMode = document.createElement('div');
          paneMode.className = 'gn-lobby-pane hidden';
          paneMode.dataset.lpane = 'modes';

          const paneShop = document.createElement('div');
          paneShop.className = 'gn-lobby-pane hidden';
          paneShop.dataset.lpane = 'shop';

          if (subPanels.length >= 2) {
            paneLvl.appendChild(subPanels[0]);
            if (specialRow) paneMode.appendChild(specialRow);
            paneMode.appendChild(subPanels[1]);
          } else {
            if (chapTabs) paneLvl.appendChild(chapTabs);
            if (lvlGrid) paneLvl.appendChild(lvlGrid);
            if (specialRow) paneMode.appendChild(specialRow);
          }
          shopStrips.forEach(s => paneShop.appendChild(s));

          // Helper to create & sync extra Shop Strips (3D Boards & Indonesian Local Backgrounds!)
          const extraShopRenderers = [];
          const addExtraShopStrip = (stripId, titleId, titleEn, items, cat, settingKey) => {
            const st = document.createElement('div');
            st.className = 'shop-strip';
            st.innerHTML = `
              <div class="shop-head">
                <span class="shop-title" data-title-id="${titleId}" data-title-en="${titleEn}">${settings.lang === 'en' ? titleEn : titleId}</span>
                <span class="shop-selected-name" id="${stripId}-name"></span>
              </div>
              <div class="shop-items" id="${stripId}-dots"></div>
            `;
            paneShop.appendChild(st);
            const rr = () => {
              const curId = settings[settingKey] || items[0].id;
              window._gnShopScope = st;
              renderShopDots(`${stripId}-dots`, items, cat, curId, settingKey, `${stripId}-name`, rr);
              if (gameId === 'kelereng' && typeof buildBackground === 'function') {
                try { buildBackground(); } catch (_) {}
              }
              if (gameId === 'gasing' && typeof gsBuildBackground === 'function') {
                try { gsBuildBackground(); } catch (_) {}
              }
            };
            rr();
            extraShopRenderers.push(rr);
          };

          if (gameId === 'congklak') {
            addExtraShopStrip('cgm-board', 'Toko Papan Congklak', 'Congklak Board Shop', CG_BOARDS, 'cgboard', 'cgBoardId');
          }
          if (gameId === 'karambol') {
            addExtraShopStrip('kmm-board', 'Toko Bingkai Papan', 'Board Frame Shop', KM_BOARDS, 'kmboard', 'kmBoardId');
          }
          if (gameId === 'bebek') {
            addExtraShopStrip('bbm-duck', 'Toko Bebek', 'Duck Skin Shop', BB_DUCKS, 'bbduck', 'bbDuckId');
          }
          if (gameId === 'beyblade') {
            addExtraShopStrip('bxm-stadium', 'Toko Arena Gasing', 'Stadium Arena Shop', BX_STADIUMS, 'bxstadium', 'bxStadiumId');
          }
          if (gameId === 'gearclash') {
            addExtraShopStrip('gcm-stadium', 'Toko Arena Gear', 'Gear Stadium Shop', GC_STADIUMS, 'gcstadium', 'gcStadiumId');
          }
          if (gameId === 'karung') {
            addExtraShopStrip('krm-arena', 'Toko Arena Balap', 'Race Arena Shop', KR_ARENAS, 'krarena', 'krArenaId');
          }
          // Background shop strip temporarily hidden per v111
          window._gnExtraShopRefreshers = window._gnExtraShopRefreshers || {};
          window._gnExtraShopRefreshers[gameId] = () => extraShopRenderers.forEach(fn => fn());
          window._gnRefreshExtraShops = (gid) => {
            if (window._gnExtraShopRefreshers && window._gnExtraShopRefreshers[gid]) {
              window._gnExtraShopRefreshers[gid]();
            }
          };

          attachChapterNavCard(paneLvl, gameId, theme);

          // Place Easy / Medium / Hard / Extra bar directly below "Pilih Level" inside paneLvl!
          const diffNode = diffStrip || buildDiffStripNode();
          paneLvl.appendChild(diffNode);

          cont.prepend(paneShop);
          cont.prepend(paneMode);
          cont.prepend(paneLvl);
          cont.prepend(tabs);
          cont.prepend(hero);

          tabs.querySelectorAll('.gn-lobby-tab').forEach(btn => {
            btn.addEventListener('click', () => {
              sound.unlock(); kuraPlaySfx('kachi');
              const k = btn.dataset.ltab;
              tabs.querySelectorAll('.gn-lobby-tab').forEach(b => b.classList.toggle('active', b === btn));
              [paneLvl, paneMode, paneShop].forEach(p => p.classList.toggle('hidden', p.dataset.lpane !== k));
              if (k === 'levels' && typeof window._gnRedrawVisiblePathMaps === 'function') {
                requestAnimationFrame(() => window._gnRedrawVisiblePathMaps());
              }
            });
          });
        });

        syncDifficultyBars();
      })();


      // Quick 650ms splash animation (also tap-to-skip)
      const splashStart = performance.now();
      let splashDone = false;

      function updateHubGreeting() {
        const el = document.getElementById('hub-sec-label');
        const isEn = settings.lang === 'en';
        const nm = (settings.playerName || '').trim();
        if (el) {
          el.textContent = isEn
            ? (nm ? `Enjoy your childhood games, ${nm}!` : 'Enjoy your childhood games')
            : (nm ? `Nikmati game masa kecilmu, ${nm}!` : 'Nikmati game masa kecilmu');
        }
        const rmP1 = document.getElementById('rm-inp-p1');
        const dmP1 = document.getElementById('dm-inp-p1');
        if (nm) {
          if (rmP1 && (!rmP1.value.trim() || rmP1.value.trim() === 'Kamu')) rmP1.value = nm;
          if (dmP1 && (!dmP1.value.trim() || dmP1.value.trim() === 'Kamu')) dmP1.value = nm;
        }
        const lblNm = document.getElementById('lbl-player-name-set');
        const btnNm = document.getElementById('btn-set-player-name');
        if (lblNm) lblNm.textContent = isEn ? 'Player Name' : 'Nama Pemain';
        if (btnNm) btnNm.textContent = isEn ? 'Save' : 'Simpan';
      }

      const GN_PN_TEXT = {
        id: { badge: 'SELAMAT DATANG', title: 'Siapa Namamu?', sub: 'Pilih bahasa dan tulis nama panggilanmu dulu yuk!', ph: 'Tulis namamu di sini...', save: 'Simpan & Main', skip: 'Lewati Dulu', need: 'Tulis namamu dulu ya, atau klik Lewati Dulu!', hi: (n) => `Halo, ${n}! Selamat bernostalgia!` },
        en: { badge: 'WELCOME', title: "What's Your Name?", sub: 'Pick your language and enter a nickname!', ph: 'Type your name here...', save: 'Save & Play', skip: 'Skip for Now', need: 'Type your name first, or tap Skip for Now!', hi: (n) => `Hi, ${n}! Enjoy the nostalgia!` }
      };
      const pnT = (k) => GN_PN_TEXT[settings.lang === 'en' ? 'en' : 'id'][k];
      function renderPlayerNameModal() {
        const set = (id, k) => { const el = document.getElementById(id); if (el) el.textContent = pnT(k); };
        set('pn-modal-badge', 'badge'); set('pn-modal-title', 'title'); set('pn-modal-sub', 'sub');
        set('btn-player-name-save', 'save'); set('btn-player-name-skip', 'skip');
        const inp = document.getElementById('inp-player-name');
        if (inp) inp.placeholder = pnT('ph');
        document.querySelectorAll('.gn-lang-opt').forEach(b => {
          const on = b.dataset.lang === (settings.lang === 'en' ? 'en' : 'id');
          b.classList.toggle('active', on);
          b.setAttribute('aria-checked', on ? 'true' : 'false');
        });
      }
      function gnSetLang(lang) {
        if ((settings.lang === 'en' ? 'en' : 'id') === lang) return;
        // The settings language button runs every listener (labels, English layer, save section).
        document.getElementById('btn-lang').click();
        try { renderHub(); } catch (_) {}
        updateHubGreeting();
      }
      document.querySelectorAll('.gn-lang-opt').forEach(b => b.addEventListener('click', () => {
        sound.unlock();
        gnSetLang(b.dataset.lang);
        renderPlayerNameModal();
      }));
      function openPlayerNameModal() {
        const ov = document.getElementById('overlay-player-name');
        const inp = document.getElementById('inp-player-name');
        if (!ov) return;
        if (inp) inp.value = settings.playerName || '';
        renderPlayerNameModal();
        ov.classList.remove('hidden');
        setTimeout(() => { try { inp && inp.focus(); } catch (_) {} }, 180);
      }

      function savePlayerNameFromModal() {
        sound.unlock();
        const inp = document.getElementById('inp-player-name');
        const nm = (inp ? inp.value : '').trim().slice(0, 18);
        if (!nm) {
          showToast(pnT('need'), 1800);
          try { inp && inp.focus(); } catch (_) {}
          return;
        }
        settings.playerName = nm;
        settings.skippedNamePrompt = false;
        settings.langChosen = true;
        saveSettings();
        updateHubGreeting();
        document.getElementById('overlay-player-name')?.classList.add('hidden');
        showToast(pnT('hi')(nm), 2200);
        if (typeof gnMaybeStartHubGuide === 'function') gnMaybeStartHubGuide();
      }

      document.getElementById('btn-player-name-save')?.addEventListener('click', savePlayerNameFromModal);
      document.getElementById('inp-player-name')?.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); savePlayerNameFromModal(); }
      });
      document.getElementById('btn-player-name-skip')?.addEventListener('click', () => {
        sound.unlock();
        settings.skippedNamePrompt = true;
        settings.langChosen = true;
        saveSettings();
        document.getElementById('overlay-player-name')?.classList.add('hidden');
        if (typeof gnMaybeStartHubGuide === 'function') gnMaybeStartHubGuide();
      });
      document.getElementById('btn-set-player-name')?.addEventListener('click', () => {
        sound.unlock();
        const inp = document.getElementById('inp-set-player-name');
        const nm = (inp ? inp.value : '').trim().slice(0, 18);
        settings.playerName = nm;
        if (nm) settings.skippedNamePrompt = false;
        saveSettings();
        updateHubGreeting();
        showToast(nm ? `Nama disimpan: ${nm}` : 'Nama pemain dikosongkan', 1800);
      });

      let _splashPuffAt = 0;
      let _splashFullAt = 0;
      let _splashTickIdx = 0;
      let _splashStartSfxDone = false;
      let _polCascadePendingAt = 0;
      const _SPLASH_TICK_STEPS = [8, 18, 28, 38, 48, 58, 68, 78, 88, 98];
      let _gnPolStaggerTimer = 0;

      // Early non-blocking audio unlock + first-gesture primer so splash & Polaroid SFX fire crisply on mobile/PWA
      try { sound.unlock(false); } catch (_) {}
      (function wireFirstGestureAudioPrimer() {
        const prime = () => {
          try { sound.unlock(true); } catch (_) {}
        };
        window.addEventListener('pointerdown', prime, { capture: true, once: true, passive: true });
        window.addEventListener('touchstart', prime, { capture: true, once: true, passive: true });
        window.addEventListener('keydown', prime, { capture: true, once: true, passive: true });
      })();

      function triggerHubPolaroidStagger(withSfx = true) {
        const grid = document.getElementById('hub-game-grid');
        if (!grid) return;
        const cards = grid.querySelectorAll('.polaroid-card');
        if (!cards.length) return;
        cards.forEach((card, idx) => {
          card.style.setProperty('--pol-i', String(Math.min(idx, 24)));
        });
        grid.classList.remove('gn-pol-stagger');
        void grid.offsetWidth;
        grid.classList.add('gn-pol-stagger');

        if (_gnPolStaggerTimer) clearTimeout(_gnPolStaggerTimer);
        const totalMs = Math.min(cards.length, 24) * 38 + 460;
        _gnPolStaggerTimer = setTimeout(() => {
          grid.classList.remove('gn-pol-stagger');
          _gnPolStaggerTimer = 0;
        }, totalMs);
      }
      function finishSplash() {
        if (splashDone) return;
        splashDone = true;
        try { if (window.SakugaFX && typeof window.SakugaFX.clearFront === 'function') window.SakugaFX.clearFront(); } catch (_) {}
        showView('hub');
        try { sound.playSplashToMenu(); } catch (_) {}
        updateHubGreeting();
        triggerHubPolaroidStagger(true);
        if (!settings.langChosen || (!settings.playerName && !settings.skippedNamePrompt)) {
          // First open: always start in Indonesian (the player can switch to English in the card).
          setTimeout(() => { if (activeView === 'hub') openPlayerNameModal(); }, 520);
        }
      }
      views.splash.addEventListener('click', () => {
        try { sound.unlock(true); } catch (_) {}
        const sf = document.getElementById('splash-fill');
        const sth = document.getElementById('splash-thumb');
        const sp = document.getElementById('splash-pct');
        if (sf) sf.style.width = '100%';
        if (sth) sth.style.left = 'calc(100% - 11px)';
        if (sp) sp.textContent = '100%';
        finishSplash();
      });

      let lastFrameTime = performance.now();
      let fpsFrames = 0;
      let fpsAcc = 0;

      function loop(now) {
        if (!window.__gnBootLoopStarted) {
          window.__gnBootLoopStarted = true;
          try { worldSession.removeItem('gn_boot_recover'); } catch (_) {}
        }
        requestAnimationFrame(loop);

        if (!splashDone) {
          const elapsed = Math.max(0, now - splashStart);
          let p = gnSplashProgress(elapsed);
          const imgsReady = _gnHubImgsTotal > 0 && _gnHubImgsDone >= _gnHubImgsTotal;
          if (!imgsReady && elapsed < 3200) {
            const imgFrac = _gnHubImgsTotal > 0 ? (_gnHubImgsDone / _gnHubImgsTotal) : 0;
            p = Math.min(p, 0.72 + imgFrac * 0.25);
          }
          const pct = Math.min(100, Math.round(p * 100));
          const pctStr = `${(Math.min(1, Math.max(0, p)) * 100).toFixed(2)}%`;
          const sf = document.getElementById('splash-fill');
          if (sf) sf.style.width = pctStr;
          const sth = document.getElementById('splash-thumb');
          const strk = document.getElementById('splash-track');
          if (sth && strk) {
            sth.style.left = `clamp(11px, ${pctStr}, calc(100% - 11px))`;
            if (p > 0.04 && p < 0.96 && now - _splashPuffAt > 120 && window.SakugaFX && !window.SakugaFX.calm && (settings.kuraComp || 'sakuga') !== 'calm') {
              _splashPuffAt = now;
              try {
                const hr = sth.getBoundingClientRect();
                const tr = strk.getBoundingClientRect();
                const tx = (hr.width > 0 ? (hr.left + hr.width * 0.5) : (tr.left + Math.max(11, Math.min(tr.width - 11, p * tr.width)))) + scrollX;
                const ty = (hr.height > 0 ? (hr.top + hr.height * 0.5) : (tr.top + tr.height * 0.5)) + scrollY;
                if (tr.width > 20) {
                  window.SakugaFX.puff(tx - 12, ty - 3, { size: 5.5, n: 2, vx: -28, vy: -14, life: 0.42 });
                  window.SakugaFX.lines(tx - 14, ty, { n: 1, dir: Math.PI, len: 34, spread: 2, life: 0.20 });
                }
              } catch (_) {}
            }
          }
          if (!_splashStartSfxDone && pct >= 2) {
            _splashStartSfxDone = true;
            try { sound.playSplashStart(); } catch (_) {}
          }
          if (_splashTickIdx < _SPLASH_TICK_STEPS.length && pct >= _SPLASH_TICK_STEPS[_splashTickIdx]) {
            try { sound.playSplashTick(_splashTickIdx); } catch (_) {}
            _splashTickIdx++;
          }
          const sp = document.getElementById('splash-pct');
          if (sp) sp.textContent = `${pct}%`;
          if (p >= 1) {
            if (!_splashFullAt) _splashFullAt = now;
            if (now - _splashFullAt >= 240) finishSplash();
          }
          return;
        }

        const cap = getFpsCap();
        const minInterval = cap >= 60 ? 0 : (1000 / cap) - 1;
        const elapsedMs = now - lastFrameTime;
        if (elapsedMs < minInterval) return;

        const dt = Math.min(0.035, Math.max(0.001, elapsedMs / 1000));
        lastFrameTime = now;
        if (gnFx.hitStop > 0) {
          gnFx.hitStop = Math.max(0, gnFx.hitStop - dt);
          gnUpdateFx(dt);
          return;
        }

        if (activeView === 'game') {
          gnSafeStep(updateGame, dt);
          gnSafeStep(renderGame, dt);
        } else if (activeView === 'congklak') {
          gnSafeStep(cgUpdate, dt);
          gnSafeStep(cgRender, dt);
        } else if (activeView === 'gasing') {
          gnSafeStep(gsUpdate, dt);
          gnSafeStep(gsRender, dt);
        } else if (activeView === 'buaya') {
          gnSafeStep(byUpdate, dt);
          gnSafeStep(byRender, dt);
        } else if (activeView === 'hockey') {
          gnSafeStep(hkUpdate, dt);
          gnSafeStep(hkRender, dt);
        } else if (activeView === 'kaleng') {
          gnSafeStep(knUpdate, dt);
          gnSafeStep(knRender, dt);
        } else if (activeView === 'gelang') {
          gnSafeStep(glUpdate, dt);
          gnSafeStep(glRender, dt);
        } else if (activeView === 'botol') {
          gnSafeStep(btUpdate, dt);
          gnSafeStep(btRender, dt);
        } else if (activeView === 'wadah') {
          gnSafeStep(wdUpdate, dt);
          gnSafeStep(wdRender, dt);
        } else if (activeView === 'tutup') {
          gnSafeStep(ttUpdate, dt);
          gnSafeStep(ttRender, dt);
        } else if (activeView === 'air') {
          gnSafeStep(arUpdate, dt);
          gnSafeStep(arRender, dt);
        } else if (activeView === 'layangan') {
          gnSafeStep(lyUpdate, dt);
          gnSafeStep(lyRender, dt);
        } else if (activeView === 'karung') {
          gnSafeStep(krUpdate, dt);
          gnSafeStep(krRender, dt);
        } else if (activeView === 'bebek') {
          gnSafeStep(bbUpdate, dt);
          gnSafeStep(bbRender, dt);
        } else if (activeView === 'karambol') {
          gnSafeStep(kmUpdate, dt);
          gnSafeStep(kmRender, dt);
        } else if (activeView === 'remi') {
          gnSafeStep(rmUpdate, dt);
          gnSafeStep(rmRender, dt);
        } else if (activeView === 'domino') {
          gnSafeStep(dmUpdate, dt);
          gnSafeStep(dmRender, dt);

        } else if (V14_ENGINES[activeView]) {
          gnSafeStep(V14_ENGINES[activeView].update.bind(V14_ENGINES[activeView]), dt);
          gnSafeStep(() => V14_ENGINES[activeView].render(), dt);
        } else if (activeView === 'settings') {
          renderFpsPreview(dt);
          fpsFrames++;
          fpsAcc += dt;
          if (fpsAcc >= 0.45) {
            const measured = Math.min(cap, Math.round(fpsFrames / fpsAcc));
            const _fln = document.getElementById('fps-live-num'); if (_fln) _fln.textContent = String(measured);
            fpsFrames = 0;
            fpsAcc = 0;
          }
        }
        gnUpdateFx(dt);
      }


      /* =====================================================================
         MESIN KAPSUL: gacha unlocks + rail loader (Capsule Club UI fork, MIT)
         Prize machines live in ./capsule/components/<slug>/index.html (iframes).
         ===================================================================== */
      var gnCapReadyFlag = false;
      const gnSplash = { on: false, ready: false, done: false, frame: null };
      const GN_CAP_KEY = 'gn_capsule_v1';
      const GN_CAP_SITE = 'https://gamenostalgia.id';
      const GN_CAP_STARTERS = ['kelereng', 'congklak', 'ulartangga', 'sos', 'layangan', 'tutup', 'gearclash', 'karung'];
      const GN_CAP_TIER = {
        kelereng: 1, congklak: 1, ulartangga: 1, sos: 1, layangan: 1,
        tutup: 2, gasing: 2, gelang: 2, botol: 2, karung: 2,
        kaleng: 3, wadah: 3, bebek: 3, buaya: 3, remi: 3,
        domino: 4, karambol: 4, air: 4, hockey: 4,
        gimbot: 5, beyblade: 5, billiard: 5, catur: 3, gearclash: 5
      };
      const GN_CAP_LINE = {
        kelereng: ['Gundu belimbing andalan sepulang sekolah.', "The cat's-eye marble that ruled recess."],
        congklak: ['Biji-bijian, papan kayu, dan strategi nenek.', "Seeds, a wooden board, and grandma's tactics."],
        ulartangga: ['Naik tangga, turun ular, lalu ngambek.', 'Up the ladder, down the snake, then sulk.'],
        sos: ['Halaman belakang buku tulis selalu habis duluan.', 'The back pages of the notebook went first.'],
        layangan: ['Benang gelasan dan teriakan "puuutuuus!"', 'Glass-coated string and a loud "cut!"'],
        tutup: ['Koin dilempar, lingkaran harus tertutup rapat.', 'Toss the discs, cover every bit of red.'],
        gasing: ['Tali digulung, dilempar, berputar lama.', 'Wind the string, throw, keep it spinning.'],
        gelang: ['Gelang rotan, botol berjejer, hadiah menunggu.', 'Rattan rings, rows of bottles, prizes waiting.'],
        botol: ['Joran kecil, ring kawat, sabar sedikit.', 'A tiny rod, a wire ring, a bit of patience.'],
        karung: ['Lomba tujuhbelasan paling bikin ketawa.', 'The funniest Independence Day race.'],
        kaleng: ['Susun kalengnya, robohkan semuanya.', 'Stack the cans, knock them all down.'],
        wadah: ['Bola ping pong mantul ke gelas warna-warni.', 'Bounce the ball into the colorful cups.'],
        bebek: ['Bebek kaleng berbaris di pasar malam.', 'Tin ducks lined up at the night market.'],
        buaya: ['Muncul sebentar, langsung dipukul!', 'Pops up for a second, then bonk!'],
        remi: ['Main remi di teras sampai magrib.', 'Cards on the porch until sunset.'],
        domino: ['Gaplek di pos ronda, suaranya "plak!"', 'Slap the tile down at the night watch post.'],
        karambol: ['Bedak di papan, jentik biji ke lubang.', 'Powdered board, flick the coin to the pocket.'],
        air: ['Pencet tombolnya, gelang melayang di air.', 'Press the pump, rings float through water.'],
        hockey: ['Meja angin di mal, kepingnya ngebut.', 'The mall air table and a speeding puck.'],
        gimbot: ['Gimbot jadul, dua baterai AA, ketagihan.', 'The old brick game on two AA batteries.'],
        beyblade: ['Peluncur ditarik, gasing tempur bertarung.', 'Rip the launcher, battle tops collide.'],
        billiard: ['Sodok bola delapan paling akhir.', 'Sink the eight ball last.'],
        catur: ['Papan kayu di teras malam, segelas teh hangat, lalu "Skak!"', 'Wooden board on the evening porch, sweet tea, and "Check!"'],
        gearclash: ['Dua mobil tempur mekanis beradu keras di stadion meja!', 'Two mechanical battle cars clash inside a tabletop arena!']
      };
      const GN_CAP_COST = { star: 9, plunger: 9, rail: 9, toggle: 9, claw: 9 };
      const GN_CAP_MACHINES = ['star', 'plunger', 'rail', 'toggle', 'claw'];
      const GN_CAP_SLUG = { star: 'star-pull', plunger: 'plunger', rail: 'loader', toggle: 'toggle', claw: 'claw' };
      const GN_CAP_EVENT = { star: 'pull', plunger: 'launch', rail: 'complete', toggle: 'change', claw: 'select' };
      const GN_CAP_REVEAL_MS = { star: 1500, plunger: 1400, rail: 1100, toggle: 1300, claw: 1800 };
      const GN_CAP_HOW = { star: 'howStar', plunger: 'howPlunger', rail: 'howRail', toggle: 'howToggle', claw: 'howClaw' };
      const GN_CAP_NAME = { star: 'tabStar', plunger: 'tabPlunger', rail: 'tabRail', toggle: 'tabToggle', claw: 'tabClaw' };
      const GN_CAP_TAGS = {
        id: ['', 'BIASA', 'LUMAYAN', 'LANGKA', 'SUPER LANGKA', 'LEGENDA'],
        en: ['', 'COMMON', 'UNCOMMON', 'RARE', 'SUPER RARE', 'MYTHICAL']
      };
      const GN_CAP_TEXT = {
        id: {
          title: 'Mesin Gacha',
          headCollect: 'Buka game baru pakai bintang',
          headFree: 'Bingung mau main apa?',
          introCollect: 'Bintang didapet dari menang level. Tiap mesin buka 1 game yang masih kekunci.',
          introFree: 'Semua game udah kebuka. Putar mesinnya, biar mesin yang pilihin game buat kamu.',
          count: (a, b) => `${a}/${b} KEBUKA`,
          countAll: (b) => `${b} GAME`,
          tabStar: 'Kapsul Bintang', tabPlunger: 'Mesin Pegas', tabRail: 'Mesin Rel', tabToggle: 'Mesin Saklar', tabClaw: 'Kapsul Capit',
          shuffleBtn: 'Acak Mesin',
          openBtn: (c) => c ? `Buka Mesin Gacha · ${c}★` : 'Putar Mesin Gacha', openSub: 'Mesinnya diacak tiap kali dibuka. Tap tombol ini buat mulai.',
          howRail: 'Tap mesinnya. Rel dorong 5 kapsul lalu buka 1 game acak buat kamu.',
          howToggle: 'Geser saklarnya ke kanan. Kapsulnya langsung kebuka dan kasih game.',
          howStar: 'Tap bintang di mesin. Makin banyak bintang, makin langka gamenya.',
          howPlunger: 'Tarik kenop di ujung kanan lalu lepas. Tarikan kuat bisa dapet game langka.',
          howClaw: 'Pilih sendiri kapsul game yang kamu mau, lalu capit.',
          free: '', freePull: '✦ Bonus',
          loading: 'Lagi nyiapin mesin…', loadingSub: 'Mesin gacha butuh beberapa detik pas pertama dibuka.',
          failed: 'Mesin belum bisa dibuka', failedSub: 'Butuh koneksi internet. Tap di sini buat coba lagi.',
          poor: (n) => `Kurang ${n}★`, poorSub: 'Menangin level di game yang udah kebuka buat ngumpulin bintang.',
          shareTitle: 'Mesin gratis harian', shareSub: 'Bagiin Game Nostalgia ke temenmu, dapet 1 mesin gratis (sekali sehari).',
          shareBtn: 'Bagikan', shareDone: 'Udah diklaim', shareGot: 'Dapet 1 mesin gratis!', shareCopied: 'Link udah disalin. Kirim ke temenmu ya!',
          shareFail: 'Gagal bagiin link.', shareText: 'Main game masa kecil Indonesia langsung di browser, gratis!',
          coll: 'Koleksi Game', lockedTile: 'Terkunci',
          resNew: 'GAME BARU KEBUKA!', resPick: 'GAME PILIHAN MESIN', resUnlocked: (n) => `${n} sekarang udah bisa kamu mainin.`,
          play: 'Main Sekarang', again: 'Mesin Lagi', close: 'Tutup',
          bannerLocked: (n, c) => `${n} game masih kekunci · ${c}★ per mesin`,
          bannerFree: 'Bingung mau main apa? Biar mesin yang pilihin.',
          bannerGo: 'BUKA', lockedCard: 'Terkunci', lockedToast: (n) => `${n} masih kekunci. Buka di Mesin Gacha!`,
          splashSkip: 'Tap buat lewati'
        },
        en: {
          title: 'Gacha Machine',
          headCollect: 'Unlock new games with stars',
          headFree: "Can't decide what to play?",
          introCollect: 'Earn stars by winning levels. Every machine unlocks one locked game.',
          introFree: 'Every game is unlocked. Spin the machine and let it pick a game for you.',
          count: (a, b) => `${a}/${b} UNLOCKED`,
          countAll: (b) => `${b} GAMES`,
          tabStar: 'Star Capsule', tabPlunger: 'Plunger Machine', tabRail: 'Rail Machine', tabToggle: 'Switch Machine', tabClaw: 'Claw Capsule',
          shuffleBtn: 'Random',
          openBtn: (c) => c ? `Open Gacha Machine · ${c}★` : 'Spin Gacha Machine', openSub: 'The machine is random every time. Tap the button to start.',
          howRail: 'Tap the machine. The rail sends 5 capsules and reveals 1 random game for you.',
          howToggle: 'Slide the switch to the right. The capsule pops open with a game.',
          howStar: 'Tap a star on the machine. More stars, rarer games.',
          howPlunger: 'Pull the knob on the right and let go. A strong pull can land a rare game.',
          howClaw: 'Pick the exact game capsule you want, then grab it.',
          free: '', freePull: '✦ Bonus',
          loading: 'Loading machine…', loadingSub: 'The gacha machine takes a few seconds the first time.',
          failed: 'Machine could not load', failedSub: 'It needs an internet connection. Tap here to retry.',
          poor: (n) => `${n}★ short`, poorSub: 'Win levels in your unlocked games to collect stars.',
          shareTitle: 'Daily free machine', shareSub: 'Share Game Nostalgia with a friend to get 1 free machine (once a day).',
          shareBtn: 'Share', shareDone: 'Claimed', shareGot: 'You got 1 free machine!', shareCopied: 'Link copied. Send it to a friend!',
          shareFail: 'Could not share the link.', shareText: 'Play classic Indonesian childhood games right in your browser, free!',
          coll: 'Game Collection', lockedTile: 'Locked',
          resNew: 'NEW GAME UNLOCKED!', resPick: "THE MACHINE'S PICK", resUnlocked: (n) => `${n} is now playable.`,
          play: 'Play Now', again: 'Another Machine', close: 'Close',
          bannerLocked: (n, c) => `${n} games still locked · ${c}★ per machine`,
          bannerFree: "Can't decide? Let the machine pick for you.",
          bannerGo: 'OPEN', lockedCard: 'Locked', lockedToast: (n) => `${n} is locked. Unlock it in the Gacha Machine!`,
          splashSkip: 'Tap to skip'
        }
      };
      const capT = (k) => (GN_CAP_TEXT[settings.lang === 'en' ? 'en' : 'id'] || GN_CAP_TEXT.id)[k];

      function gnCapDefault() {
        return { mode: GN_CAP_PRIOR_PLAYER ? 'all' : 'collect', unlocked: GN_CAP_STARTERS.slice(), free: 0, shareDay: '', pulls: 0 };
      }
      function gnCapLoad() {
        try {
          const raw = worldLocal.getItem(GN_CAP_KEY);
          if (raw) {
            const s = JSON.parse(raw);
            return {
              mode: s.mode === 'collect' ? 'collect' : 'all',
              unlocked: Array.isArray(s.unlocked) ? Array.from(new Set([...s.unlocked.filter(id => typeof id === 'string'), 'gearclash', 'karung'])) : GN_CAP_STARTERS.slice(),
              free: Math.max(0, Math.min(5, Number(s.free) || 0)),
              shareDay: String(s.shareDay || ''),
              pulls: Math.max(0, Number(s.pulls) || 0)
            };
          }
        } catch (_) {}
        return gnCapDefault();
      }
      let gnCap = gnCapLoad();
      function gnCapSave() { safeSet(GN_CAP_KEY, JSON.stringify(gnCap)); if (typeof gnSyncRaporProgress === 'function') gnSyncRaporProgress(); if (typeof gnCapRenderBanner === 'function') gnCapRenderBanner(); }
      const gnCapGame = (id) => HUB_GAMES.find(g => g.id === id);
      const gnCapName = (id) => { const g = gnCapGame(id); if (!g) return id; return settings.lang === 'en' ? (EN_TITLES[id] || g.title) : g.title; };
      const gnCapTierOf = (id) => 5; // semua kartu/hadiah tampil 5 bintang
      function gnCapIsLocked(id) {
        if (gnCap.mode !== 'collect' || settings.unlockAll) return false;
        return !!GN_CAP_TIER[id] && !gnCap.unlocked.includes(id);
      }
      const gnCapLockedIds = () => HUB_GAMES.map(g => g.id).filter(gnCapIsLocked);
      const gnCapFreeMode = () => gnCapLockedIds().length === 0;
      const gnCapCanPay = (m) => gnCapFreeMode() || gnCap.free > 0 || getAvailableStars() >= GN_CAP_COST[m];
      gnCapSave();
      const gnCapMuted = () => settings.sfx === false || Number(settings.volume) === 0;

      // Recolor the machines with the active theme (accent body, card trim, line shading/outline).
      function gnCapPalette() {
        const cs = getComputedStyle(document.documentElement);
        const v = (n, d) => {
          const x = cs.getPropertyValue(n).trim();
          if (kHex6(x)) return x.toLowerCase();
          const m = /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i.exec(x);
          if (m) return '#' + [m[1], m[2], m[3]].map(q => Math.min(255, +q).toString(16).padStart(2, '0')).join('');
          return d;
        };
        const fill = v('--skp-fill', '#b5482b'), line = v('--pp-line', '#3b2c20'), ink = v('--skp-ink', '#2b2018'), card = v('--pp-card', '#fffaf0');
        const W = '#ffffff', K = '#000000';
        const outline = kLum(line) < 0.25 ? line : (kLum(ink) < 0.25 ? ink : kMix(fill, K, 0.62));
        const paper = kLum(card) > 0.55 ? card : '#fff8ee';
        const body = kLum(fill) > 0.7 ? kMix(fill, K, 0.08) : kMix(fill, W, 0.3);
        return {
          ff9bc8: body, e874ad: kMix(body, outline, 0.22), c7548f: kMix(body, outline, 0.45),
          ffe27a: kMix(paper, fill, 0.16), f0be43: kMix(paper, outline, 0.22), d49a22: kMix(paper, outline, 0.42),
          c4b7ec: kMix(W, outline, 0.26), '7e6db8': kMix(W, outline, 0.55), e8dff5: kMix(W, outline, 0.1),
          cbbce4: kMix(W, outline, 0.24), '988ac4': kMix(W, outline, 0.45), d4c9ee: kMix(W, outline, 0.18), e6deff: kMix(W, outline, 0.1),
          '3d2470': outline, fff8ee: paper, cfc2f5: kMix(W, outline, 0.2), b3a1e6: kMix(W, outline, 0.34)
        };
      }
      function gnCapUrl(slug, extra) {
        const q = new URLSearchParams({ lang: settings.lang === 'en' ? 'en' : 'id', bg: 'clear' });
        try { q.set('pal', Object.entries(gnCapPalette()).map(([k, c]) => `${k}:${c.slice(1)}`).join(',')); } catch (_) {}
        if (gnCapMuted()) q.set('mute', '1');
        else { const v = Number(settings.volume); if (v >= 0 && v < 1) q.set('vol', v.toFixed(2)); }
        Object.entries(extra || {}).forEach(([k, v]) => { if (v !== '' && v != null) q.set(k, String(v)); });
        return `capsule/components/${slug}/index.html?${q.toString()}`;
      }

      /* ---------- hub: banner + locked cards ---------- */
      function gnCapRenderBanner() {
        const b = document.getElementById('gn-cap-banner');
        if (!b) return;
        const locked = gnCapLockedIds().length;
        const allUnlocked = locked === 0 || gnCapFreeMode();
        const titleEl = b.querySelector('.gn-cap-banner-txt strong') || b.querySelector('strong');
        const subEl = b.querySelector('.gn-cap-banner-txt span');
        const goEl = b.querySelector('.gn-cap-banner-go');
        if (titleEl) titleEl.textContent = capT('title');
        if (subEl) subEl.textContent = allUnlocked ? capT('bannerFree') : capT('bannerLocked')(locked, GN_CAP_COST.star);
        if (goEl) goEl.textContent = capT('bannerGo');
      }
      function gnCapDecorateCard(card, item) {
        card.dataset.gameId = item.id;
        const win = card.querySelector('.pol-window');
        const oldBadge = win ? win.querySelector('.gn-lock-badge') : null;
        if (!gnCapIsLocked(item.id)) {
          card.classList.remove('gn-locked');
          if (oldBadge) oldBadge.remove();
          return;
        }
        card.classList.add('gn-locked');
        if (win) {
          const badge = oldBadge || document.createElement('span');
          badge.className = 'gn-lock-badge';
          badge.innerHTML = `<b aria-hidden="true"><svg class="ui-ico" style="width:1em;height:1em;vertical-align:-0.12em" viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"></rect><path d="M8 11V7a4 4 0 0 1 8 0v4"></path></svg></b>`;
          badge.title = settings.lang === 'en' ? 'Locked' : 'Terkunci';
          if (!oldBadge) win.appendChild(badge);
        }
        const meta = card.querySelector('.pol-meta strong');
        if (meta) meta.textContent = capT('lockedCard');
      }
      function gnCapLockedTap(item) {
        showToast(capT('lockedToast')(gnCapName(item.id)), 2000);
        showView('capsuleMenu');
      }

      /* ---------- capsule machine view ---------- */
      const gnCapUi = { machine: 'star', armed: false, frame: null, ready: false, busy: false, failed: false, timer: 0, pending: null };

      function gnCapRender(skipGrid) {
        const locked = gnCapLockedIds();
        const total = HUB_GAMES.filter(g => GN_CAP_TIER[g.id]).length;
        const free = gnCapFreeMode();
        document.getElementById('cap-title').textContent = capT('title');
        document.getElementById('cap-stars').textContent = String(getAvailableStars());
        document.getElementById('cap-heading').textContent = free ? capT('headFree') : capT('headCollect');
        document.getElementById('cap-intro').textContent = free ? capT('introFree') : capT('introCollect');
        document.getElementById('cap-count').textContent = gnCap.mode === 'collect' ? capT('count')(total - locked.length, total) : capT('countAll')(total);
        document.querySelectorAll('#cap-tabs .gn-cap-tab').forEach(btn => {
          const m = btn.dataset.cap;
          btn.classList.toggle('active', m === gnCapUi.machine);
          btn.querySelector('[data-l]').textContent = capT(btn.querySelector('[data-l]').dataset.l);
          const small = btn.querySelector('small');
          small.textContent = free ? '' : `${GN_CAP_COST[m]}★`;
          small.style.display = free ? 'none' : '';
        });
        const m = gnCapUi.machine;
        const mnameEl = document.getElementById('cap-mname');
        if (mnameEl) mnameEl.textContent = capT(GN_CAP_NAME[m]);
        document.getElementById('cap-how').textContent = capT(GN_CAP_HOW[m]);
        const shLbl = document.getElementById('cap-shuffle-lbl');
        if (shLbl) shLbl.textContent = capT('shuffleBtn');
        const shBtn = document.getElementById('btn-cap-shuffle');
        if (shBtn) shBtn.disabled = !!gnCapUi.busy;
        const cost = document.getElementById('cap-cost');
        const useFree = !free && gnCap.free > 0;
        cost.textContent = free ? '' : (useFree ? capT('freePull') : `${GN_CAP_COST[m]}★`);
        cost.style.display = free ? 'none' : '';
        cost.classList.toggle('free', useFree);

        const share = document.getElementById('cap-share');
        share.style.display = (gnCap.mode === 'collect' && locked.length) ? '' : 'none';
        document.getElementById('cap-share-title').textContent = capT('shareTitle');
        document.getElementById('cap-share-sub').textContent = capT('shareSub');
        const sb = document.getElementById('btn-cap-share');
        const claimed = gnCap.shareDay === getTodayKey();
        sb.disabled = claimed;
        sb.textContent = claimed ? capT('shareDone') : capT('shareBtn');

        document.getElementById('cap-coll-title').textContent = capT('coll');
        const grid = document.getElementById('cap-grid');
        if (!skipGrid) grid.innerHTML = '';
        if (!skipGrid) HUB_GAMES.filter(g => GN_CAP_TIER[g.id]).forEach(g => {
          const isLocked = gnCapIsLocked(g.id);
          const tile = document.createElement('div');
          tile.className = 'gn-cap-tile' + (isLocked ? ' locked' : '');
          const img = document.createElement('img');
          img.decoding = 'sync'; img.loading = 'eager'; img.src = g.img; img.alt = '';
          const lbl = document.createElement('span');
          if (isLocked) lbl.innerHTML = `${'<svg class="ui-ico" style="width:1em;height:1em;vertical-align:-0.12em" viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"></rect><path d="M8 11V7a4 4 0 0 1 8 0v4"></path></svg>'} ${gnCapTierOf(g.id)}★`; else lbl.textContent = gnCapName(g.id);
          tile.append(img, lbl);
          grid.appendChild(tile);
        });
        document.getElementById('cap-dev').style.display = GN_DEV ? '' : 'none';
        gnCapUpdateBlock();
      }

      function gnCapUpdateBlock() {
        const block = document.getElementById('cap-block');
        if (!block) return;
        const title = document.getElementById('cap-block-title');
        const sub = document.getElementById('cap-block-sub');
        const spin = block.querySelector('.gn-cap-spin');
        const m = gnCapUi.machine;
        const openBtn = document.getElementById('btn-cap-open');
        let show = true, ghost = false, showOpen = false;
        const waitLabel = settings.lang === 'en' ? 'Loading...' : 'Tunggu…';
        if (gnCapUi.failed) {
          spin.style.display = 'none'; title.textContent = capT('failed'); sub.textContent = capT('failedSub');
        } else if (!gnCapUi.ready) {
          spin.style.display = '';
          title.textContent = waitLabel;
          sub.textContent = '';
        } else if (gnCapUi.busy) {
          spin.style.display = '';
          title.textContent = waitLabel;
          sub.textContent = '';
        } else if (!gnCapCanPay(m)) {
          spin.style.display = 'none';
          title.textContent = capT('poor')(GN_CAP_COST[m] - getAvailableStars());
          sub.textContent = capT('poorSub');
        } else {
          show = false;
        }
        openBtn.style.display = showOpen ? '' : 'none';
        block.classList.remove('gn-cap-ready');
        block.classList.toggle('hidden', !show);
        const shBtn = document.getElementById('btn-cap-shuffle');
        if (shBtn) shBtn.disabled = !!gnCapUi.busy;
        // While a prize is revealing, block taps but keep the 3D reveal fully visible.
        block.style.background = ghost ? 'transparent' : '';
        block.style.backdropFilter = ghost ? 'none' : '';
        block.style.webkitBackdropFilter = ghost ? 'none' : '';
        [...block.children].forEach(c => { c.style.visibility = ghost ? 'hidden' : ''; });
      }

      function gnCapTriggerSwipeDeckFx(dir = -1) {
        const host = document.getElementById('cap-frame');
        const f = window.SakugaFX;
        if (!host || !f || f.calm || (settings.kuraComp || 'sakuga') === 'calm') return;
        try {
          const b = host.getBoundingClientRect();
          if (b.width < 40) return;
          const cx = b.left + scrollX + b.width * 0.5;
          const cy = b.top + scrollY + b.height * 0.5;
          const d = dir >= 0 ? 1 : -1;
          if (typeof f.dryBrushFangs === 'function') {
            f.dryBrushFangs(cx - d * (b.width * 0.24), cy, b.height * 0.62, { dir: d, len: Math.min(165, b.width * 0.48), life: 0.26 });
          }
          if (typeof f.windRibbon === 'function') {
            f.windRibbon(cx + d * (b.width * 0.22), cy + 36, { len: Math.min(150, b.width * 0.44), ang: d > 0 ? -0.18 : Math.PI + 0.18, curl: d, thick: 11, life: 0.34 });
            f.windRibbon(cx - d * (b.width * 0.28), cy - 36, { len: Math.min(100, b.width * 0.30), ang: d > 0 ? 0.14 : Math.PI - 0.14, curl: -d, thick: 8.5, life: 0.30 });
          }
          if (typeof f.ticks === 'function') {
            f.ticks(cx + d * (b.width * 0.34), cy - b.height * 0.28, { dir: d > 0 ? -0.55 : -2.6, n: 3, r: 6, len: 14, life: 0.30 });
            f.ticks(cx + d * (b.width * 0.34), cy + b.height * 0.28, { dir: d > 0 ? 0.55 : 2.6, n: 2, r: 6, len: 12, life: 0.28 });
          }
          if (typeof f.sfx === 'function') {
            f.sfx('hyun', cx + d * 18, cy - b.height * 0.32, { size: 116, rot: d > 0 ? -0.14 : 0.14, life: 0.38 });
          }
          if (typeof f.later === 'function') {
            f.later(110, () => {
              const nb = host.getBoundingClientRect();
              const ncx = nb.left + scrollX + nb.width * 0.5;
              const ncy = nb.top + scrollY + nb.height * 0.5;
              if (typeof f.wob === 'function') {
                f.wob(ncx - nb.width * 0.38, ncy, { dir: -1, r: 14, life: 0.34 });
                f.wob(ncx + nb.width * 0.38, ncy, { dir: 1, r: 14, life: 0.34 });
              }
              if (typeof f.puff === 'function') {
                f.puff(ncx - d * (nb.width * 0.28), ncy + nb.height * 0.26, { size: 8, n: 3, vx: -d * 20, vy: 8, life: 0.48 });
              }
            });
          }
        } catch (_) {}
      }

      function gnCapUnmount(slideOut, dir = -1) {
        clearTimeout(gnCapUi.timer); clearInterval(gnCapUi.rot);
        if (gnCapUi.frame) {
          const old = gnCapUi.frame;
          if (slideOut) {
            const d = dir >= 0 ? 1 : -1;
            gnCapTriggerSwipeDeckFx(d);
            old.style.pointerEvents = 'none';
            old.style.transition = 'opacity .26s ease, transform .34s cubic-bezier(.22,1,.36,1)';
            old.style.transform = `translateX(${d * 46}%) rotate(${d * 8}deg) skewX(${-d * 10}deg) scale(1.06, 0.86)`;
            old.style.opacity = '0';
            setTimeout(() => { try { old.src = 'about:blank'; } catch (_) {} old.remove(); }, 380);
          } else {
            try { old.src = 'about:blank'; } catch (_) {}
            old.remove();
          }
        }
        gnCapUi.frame = null; gnCapUi.ready = false; gnCapUi.busy = false; gnCapUi.failed = false;
      }

      function gnCapPickMachine(dir = -1) {
        if (!gnCapUi.seenSet) gnCapUi.seenSet = new Set();
        if (gnCapUi.machine) gnCapUi.seenSet.add(gnCapUi.machine);
        let pool = GN_CAP_MACHINES.filter(x => !gnCapUi.seenSet.has(x));
        if (!pool.length) {
          gnCapUi.seenSet.clear();
          pool = GN_CAP_MACHINES.filter(x => x !== gnCapUi.machine);
        }
        const next = dir >= 0 ? pool[pool.length - 1] : pool[Math.floor(Math.random() * pool.length)];
        gnCapUi.machine = next;
        gnCapUi.seenSet.add(next);
      }
      const gnCapCoverCache = new Map();
      function gnCapEnsureCoverReady(url) {
        if (!url) return Promise.resolve();
        const cached = gnCapCoverCache.get(url);
        if (cached) return cached.promise;
        const img = new Image();
        img.decoding = 'sync';
        try { img.fetchPriority = 'high'; } catch (_) {}
        const promise = new Promise((resolve) => {
          let settled = false;
          const finish = () => { if (!settled) { settled = true; resolve(img); } };
          const timer = setTimeout(finish, 1400);
          const done = () => { clearTimeout(timer); finish(); };
          img.onload = () => {
            if (typeof img.decode === 'function') img.decode().then(done, done);
            else done();
          };
          img.onerror = done;
          img.src = url;
          if (img.complete && img.naturalWidth > 0) {
            if (typeof img.decode === 'function') img.decode().then(done, done);
            else done();
          }
        });
        gnCapCoverCache.set(url, { img, promise });
        return promise;
      }
      function gnCapPreloadCovers() {
        try { HUB_GAMES.forEach(g => { if (g && g.img && (!worldEntry || g.id === worldEntry)) gnCapEnsureCoverReady(g.img); }); } catch (_) {}
      }

      function gnCapMount(keepMachine, slide, dir = -1) {
        gnCapPreloadCovers();
        const hadFrame = !!gnCapUi.frame;
        const d = dir >= 0 ? 1 : -1;
        gnCapUnmount(slide && hadFrame, d);
        const host = document.getElementById('cap-frame');
        if (!host) return;
        gnCapUi.armed = true;
        if (!gnCapUi.seenSet) gnCapUi.seenSet = new Set();
        if (!keepMachine) gnCapPickMachine(d);
        else if (gnCapUi.machine) gnCapUi.seenSet.add(gnCapUi.machine);
        try { gnCapRender(slide && hadFrame); } catch (_) {}
        const m = gnCapUi.machine;
        const locked = gnCapLockedIds();
        const f = document.createElement('iframe');
        f.title = capT(GN_CAP_NAME[m]);
        f.setAttribute('allow', 'autoplay');
        f.src = gnCapUrl(GN_CAP_SLUG[m], { pool: gnCapFreeMode() ? '' : locked.join(','), gacha: m === 'rail' ? 1 : '' });
        f.style.opacity = '0';
        if (slide && hadFrame) f.style.transform = `translateX(${-d * 38}%) rotate(${-d * 6}deg) scale(.90)`;
        f.style.transition = 'opacity .36s ease, transform .48s cubic-bezier(.22,1.24,.36,1)';
        host.insertBefore(f, host.firstChild);
        gnCapUi.frame = f;
        gnCapUi.timer = setTimeout(() => { if (!gnCapUi.ready) { gnCapUi.failed = true; gnCapUpdateBlock(); } }, 15000);
        clearInterval(gnCapUi.rot);
        gnCapUpdateBlock();
      }

      function gnCapCharge(m) {
        if (gnCapFreeMode()) return;
        if (gnCap.free > 0) { gnCap.free -= 1; return; }
        meta.spentStars = (Number(meta.spentStars) || 0) + GN_CAP_COST[m];
        saveMeta();
      }

      function gnCapOnPrize(m, detail) {
        if (gnCapUi.busy || !gnCapUi.ready || !gnCapUi.armed || !gnCapCanPay(m)) return;
        const id = detail && detail.id;
        if (!GN_CAP_TIER[id]) return;
        gnCapUi.busy = true;
        gnCapUpdateBlock();
        const wasLocked = gnCapIsLocked(id);
        gnCapCharge(m);
        if (wasLocked && !gnCap.unlocked.includes(id)) gnCap.unlocked.push(id);
        gnCap.pulls += 1;
        gnCapSave();
        document.getElementById('cap-stars').textContent = String(getAvailableStars());
        const prizeGame = gnCapGame(id);
        const prizeImgUrl = prizeGame ? prizeGame.img : '';
        if (prizeImgUrl) {
          gnCapEnsureCoverReady(prizeImgUrl);
          const preImg = document.getElementById('cap-res-img');
          if (preImg) {
            preImg.decoding = 'sync';
            if (preImg.getAttribute('src') !== prizeImgUrl) preImg.src = prizeImgUrl;
            preImg.alt = gnCapName(id);
          }
        }
        gnCapUi.pending = { id, isNew: wasLocked };
        setTimeout(() => gnCapShowResult(), GN_CAP_REVEAL_MS[m]);
      }

      async function gnCapShowResult() {
        const p = gnCapUi.pending;
        if (!p || activeView !== 'capsuleMenu') return;
        const g = gnCapGame(p.id);
        const tier = gnCapTierOf(p.id);
        const lang = settings.lang === 'en' ? 'en' : 'id';
        const imgUrl = g ? g.img : '';
        const resImg = document.getElementById('cap-res-img');
        document.getElementById('cap-res-badge').textContent = `${tier}★ ${GN_CAP_TAGS[lang][tier]}`;
        document.getElementById('cap-res-title').textContent = p.isNew ? capT('resNew') : capT('resPick');
        if (resImg) {
          resImg.decoding = 'sync';
          if (imgUrl && resImg.getAttribute('src') !== imgUrl) resImg.src = imgUrl;
          else if (!imgUrl) resImg.removeAttribute('src');
          resImg.alt = gnCapName(p.id);
        }
        const line = (GN_CAP_LINE[p.id] || ['', ''])[lang === 'en' ? 1 : 0];
        document.getElementById('cap-res-sub').textContent = p.isNew ? `${line} ${capT('resUnlocked')(gnCapName(p.id))}` : `${gnCapName(p.id)}: ${line}`;
        document.getElementById('btn-cap-play').textContent = capT('play');
        const again = document.getElementById('btn-cap-again');
        again.textContent = capT('again');
        const canAgain = gnCapCanPay(gnCapUi.machine);
        again.style.display = canAgain ? '' : 'none';
        const closeBtn = document.getElementById('btn-cap-close');
        closeBtn.textContent = capT('close');
        closeBtn.style.gridColumn = canAgain ? '' : '1 / -1';

        // Wait until the cover image is fully loaded & decoded so the modal NEVER flashes blank white!
        if (imgUrl && resImg) {
          await gnCapEnsureCoverReady(imgUrl);
          if (!(resImg.complete && resImg.naturalWidth > 0)) {
            await new Promise((resolve) => {
              let done = false;
              const fin = () => { if (!done) { done = true; resolve(); } };
              const t = setTimeout(fin, 1200);
              const ok = () => { clearTimeout(t); fin(); };
              resImg.addEventListener('load', ok, { once: true });
              resImg.addEventListener('error', ok, { once: true });
            });
          }
          if (typeof resImg.decode === 'function') {
            try { await Promise.race([resImg.decode(), new Promise(r => setTimeout(r, 400))]); } catch (_) {}
          }
        }
        if (gnCapUi.pending !== p || activeView !== 'capsuleMenu') return;
        document.getElementById('overlay-cap-result').classList.remove('hidden');
        try { sound.playCollect(Math.min(5, tier + 1)); } catch (_) {}
        doVibrate([16, 30, 22]);
      }

      function gnCapCloseResult(next) {
        document.getElementById('overlay-cap-result').classList.add('hidden');
        const p = gnCapUi.pending;
        gnCapUi.pending = null;
        if (next === 'play' && p) { gnCapPlay(p.id); return; }
        gnCapRender();
        gnCapMount();
      }

      function gnCapPlay(id) {
        gnCapUnmount();
        hubPlayerFilter = 'solo';
        showView('hub');
        requestAnimationFrame(() => {
          const card = document.querySelector(`#hub-game-grid .polaroid-card[data-game-id="${id}"]`);
          if (card) card.click();
        });
      }

      async function gnCapShare() {
        const data = { title: 'Game Nostalgia', text: capT('shareText'), url: GN_CAP_SITE };
        let ok = false, copied = false;
        try {
          if (navigator.share) { await navigator.share(data); ok = true; }
          else throw new Error('no-share');
        } catch (e) {
          if (e && e.name === 'AbortError') return;
          try { await navigator.clipboard.writeText(GN_CAP_SITE); ok = true; copied = true; } catch (_) {}
        }
        if (!ok) { showToast(capT('shareFail'), 1800); return; }
        if (gnCap.shareDay !== getTodayKey()) {
          gnCap.shareDay = getTodayKey();
          gnCap.free = Math.min(5, gnCap.free + 1);
          gnCapSave();
          showToast(capT('shareGot'), 2200);
          try { sound.playCollect(3); } catch (_) {}
        } else if (copied) {
          showToast(capT('shareCopied'), 2000);
        }
        gnCapRender();
      }

      window.addEventListener('message', (e) => {
        const d = e.data;
        if (!d || typeof d !== 'object') return;
        if (gnSplash.frame && e.source === gnSplash.frame.contentWindow) {
          if (d.type === 'gn:ready') gnSplash.ready = true;
          if (d.type === 'cc:event' && d.event === 'complete') setTimeout(() => { gnSplash.done = true; }, 450);
          return;
        }
        if (!gnCapUi.frame || e.source !== gnCapUi.frame.contentWindow) return;
        if (d.type === 'gn:touch') {
          sound.unlock();
          return;
        }
        if (d.type === 'gn:sfx') {
          sound.playGachaSfx(d.kind, d.a, d.b);
          return;
        }
        if (d.type === 'gn:ready') {
          gnCapUi.ready = true; gnCapUi.failed = false;
          if (gnCapUi.frame) { gnCapUi.frame.style.opacity = '1'; gnCapUi.frame.style.transform = ''; }
          clearTimeout(gnCapUi.timer);
          gnCapUpdateBlock();
        } else if (d.type === 'cc:event' && d.event === GN_CAP_EVENT[gnCapUi.machine]) {
          const m = gnCapUi.machine, det = d.detail || {};
          if (m === 'rail') {
            // The rail opens five capsules: the rarest one is the prize.
            const items = (det.items || []).filter(it => it && GN_CAP_TIER[it.id]);
            const best = items.reduce((a, b) => (!a || (b.tier || 0) > (a.tier || 0)) ? b : a, null);
            if (best) gnCapOnPrize(m, { id: best.id, tier: best.tier });
          } else if (m === 'toggle') {
            if (det.checked && det.sticker) gnCapOnPrize(m, det.sticker);
          } else {
            gnCapOnPrize(m, det);
          }
        }
      });

      document.getElementById('gn-cap-banner').addEventListener('click', () => {
        sound.unlock(); sound.playUiTap();
        showView('capsuleMenu');
      });
      document.getElementById('btn-cap-back').addEventListener('click', () => {
        sound.unlock(); sound.playUiTap();
        showView('hub');
      });
      document.querySelectorAll('#cap-tabs .gn-cap-tab').forEach(btn => btn.addEventListener('click', () => {
        if (gnCapUi.busy || btn.dataset.cap === gnCapUi.machine) return;
        sound.unlock(); sound.playUiTap();
        gnCapUi.machine = btn.dataset.cap;
        if (gnCapUi.seenSet) gnCapUi.seenSet.add(gnCapUi.machine);
        gnCapRender();
        gnCapMount(true);
      }));
      document.getElementById('cap-block').addEventListener('click', () => {
        if (gnCapUi.failed) gnCapMount(true);
      });
      document.getElementById('btn-cap-open').addEventListener('click', (e) => {
        e.stopPropagation();
        sound.unlock(); sound.playUiTap();
        gnCapUi.armed = true;
        gnCapUpdateBlock();
      });
      document.getElementById('btn-cap-shuffle').addEventListener('click', () => {
        if (gnCapUi.busy) return;
        sound.unlock(); sound.playUiTap();
        gnCapMount(false, true, -1);
      });
      (function bindGachaSwipeDeckGesture() {
        const stage = document.querySelector('#view-capsuleMenu .gn-cap-stage') || document.getElementById('cap-frame');
        if (!stage || stage._gnSwipeBound) return;
        stage._gnSwipeBound = true;
        let sx = 0, sy = 0, lastX = 0, vx = 0, swiping = false, activeId = null;
        stage.addEventListener('pointerdown', (e) => {
          if (gnCapUi.busy || !gnCapUi.frame) return;
          if (e.target && e.target.closest('button')) return;
          activeId = e.pointerId;
          sx = lastX = e.clientX;
          sy = e.clientY;
          vx = 0;
          swiping = false;
        }, true);
        stage.addEventListener('pointermove', (e) => {
          if (activeId !== e.pointerId || gnCapUi.busy || !gnCapUi.frame) return;
          const dx = e.clientX - sx;
          const dy = e.clientY - sy;
          if (!swiping) {
            if (Math.abs(dx) > 14 && Math.abs(dx) > Math.abs(dy) * 1.2) {
              swiping = true;
              try { stage.setPointerCapture(e.pointerId); } catch (_) {}
            } else if (Math.abs(dy) > 16) {
              activeId = null;
              return;
            } else {
              return;
            }
          }
          vx = e.clientX - lastX;
          lastX = e.clientX;
          const rot = Math.max(-14, Math.min(14, dx * 0.08));
          gnCapUi.frame.style.transition = 'none';
          gnCapUi.frame.style.transform = `translateX(${dx.toFixed(1)}px) rotate(${rot.toFixed(2)}deg)`;
          if (Math.abs(vx) > 9 && window.SakugaFX && !window.SakugaFX.calm && (settings.kuraComp || 'sakuga') !== 'calm') {
            try {
              const b = stage.getBoundingClientRect();
              const dir = Math.sign(vx);
              window.SakugaFX.lines(b.left + scrollX + b.width * 0.5 - dir * b.width * 0.35, b.top + scrollY + b.height * 0.45, { n: 2, dir: dir > 0 ? Math.PI : 0, len: 48, spread: 36, life: 0.2 });
            } catch (_) {}
          }
        }, true);
        const finishSwipe = (e) => {
          if (activeId !== e.pointerId) return;
          const wasSwiping = swiping;
          const dx = e.clientX - sx;
          activeId = null;
          swiping = false;
          if (!wasSwiping || !gnCapUi.frame) return;
          if (Math.abs(dx) > 54 || Math.abs(vx) > 12) {
            const dir = Math.sign(dx || vx) || -1;
            sound.unlock();
            sound.playUiTap();
            gnCapMount(false, true, dir);
          } else {
            gnCapUi.frame.style.transition = 'transform .28s cubic-bezier(.22,1.25,.36,1)';
            gnCapUi.frame.style.transform = '';
          }
        };
        stage.addEventListener('pointerup', finishSwipe, true);
        stage.addEventListener('pointercancel', finishSwipe, true);
      })();
      document.getElementById('btn-cap-share').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); gnCapShare(); });
      document.getElementById('btn-cap-play').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); gnCapCloseResult('play'); });
      document.getElementById('btn-cap-again').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); gnCapCloseResult('again'); });
      document.getElementById('btn-cap-close').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); gnCapCloseResult('close'); });
      document.querySelectorAll('#cap-dev [data-dev]').forEach(btn => btn.addEventListener('click', () => {
        const k = btn.dataset.dev;
        if (k === 'collect') gnCap = { mode: 'collect', unlocked: GN_CAP_STARTERS.slice(), free: 0, shareDay: '', pulls: 0 };
        else if (k === 'all') gnCap.mode = 'all';
        else if (k === 'stars') { meta.bonusStars = (Number(meta.bonusStars) || 0) + 30; saveMeta(); }
        gnCapSave();
        gnCapRender();
        gnCapMount();
      }));

      function gnCapOnView(name) {
        if (name === 'capsuleMenu') {
          gnCapRender();
          if (!gnCapUi.frame) gnCapMount();
        } else if (gnCapUi.frame) {
          document.getElementById('overlay-cap-result').classList.add('hidden');
          gnCapUi.pending = null;
          gnCapUnmount();
        }
        if (name !== 'splash' && gnSplash.frame) {
          const f = gnSplash.frame;
          gnSplash.frame = null;
          setTimeout(() => { try { f.src = 'about:blank'; } catch (_) {} f.remove(); }, 450);
        }
      }

      /* ---------- rail loader on the opening splash ---------- */
      (function gnSplashInit() {
        return; // v37: the rail now lives in the gacha machines; the splash stays light and fast
        try { if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return; } catch (_) {}
        const host = document.getElementById('gn-splash-rail');
        if (!host) return;
        const f = document.createElement('iframe');
        f.title = 'Loading';
        f.setAttribute('aria-hidden', 'true');
        f.tabIndex = -1;
        f.src = gnCapUrl('loader', { speed: 2, pill: 0 });
        host.appendChild(f);
        host.classList.add('on');
        const wrap = host.closest('.gn-open-wrap');
        if (wrap) wrap.classList.add('gn-has-rail');
        const skip = document.getElementById('gn-splash-skip');
        if (skip) skip.textContent = capT('splashSkip');
        gnSplash.on = true;
        gnSplash.frame = f;
      })();
      // Splash bar progress. Without the 3D loader it keeps the old 0.68 s timing; with it,
      // the hub opens when the capsules finish, after 7 s at most, or at 2.6 s if the scene never starts.
      function gnSplashProgress(ms) {
        const base = Math.min(1, ms / 820);
        if (!gnSplash.on || gnSplash.done) return base;
        if (!gnSplash.ready && ms > 2600) { gnSplash.done = true; return base; }
        if (ms > 7000) { gnSplash.done = true; return 1; }
        return Math.min(0.96, ms / (gnSplash.ready ? 4300 : 3200));
      }
      gnCapReadyFlag = true;
      // v207: Lazy-load sakuga-vfx enhancement scripts after idle or on demand (never blocking Hub boot)
      let _gnSakugaPromise = null;
      function gnEnsureSakugaVfx() {
        if (_gnSakugaPromise) return _gnSakugaPromise;
        const files = [
          '/game-nostalgia-world/legacy/vendor/sakuga-vfx/core.js?v=242',
          '/game-nostalgia-world/legacy/vendor/sakuga-vfx/slider/slider.js?v=242',
          '/game-nostalgia-world/legacy/vendor/sakuga-vfx/accordion/accordion.js?v=242',
          '/game-nostalgia-world/legacy/vendor/sakuga-vfx/progress/progress.js?v=242',
          '/game-nostalgia-world/legacy/vendor/sakuga-vfx/swipe-deck/swipe-deck.js?v=242'
        ];
        _gnSakugaPromise = files.reduce((p, src) => p.then(() => new Promise((res) => {
          const s = document.createElement('script');
          s.src = src; s.async = false; s.onload = res; s.onerror = res;
          document.head.appendChild(s);
        })), Promise.resolve());
        return _gnSakugaPromise;
      }
      window.gnEnsureSakugaVfx = gnEnsureSakugaVfx;
      (function scheduleSakugaIdle() {
        const c = navigator.connection || {};
        if (c.saveData || /(^|-)(2g|3g)$/.test(c.effectiveType || '')) return;
        setTimeout(() => (window.requestIdleCallback ? requestIdleCallback(gnEnsureSakugaVfx, { timeout: 6000 }) : gnEnsureSakugaVfx()), 3500);
      })();
      document.getElementById('btn-hub-settings')?.addEventListener('click', gnEnsureSakugaVfx, { once: true });
      document.getElementById('gn-cap-banner')?.addEventListener('click', () => {
        gnEnsureSakugaVfx();
        try { fetch('vendor/three.module.min.js').catch(() => {}); } catch (_) {}
      }, { once: true });
      gnCapRenderBanner();
      if (activeView === 'hub') renderHub();


      /* =====================================================================
         SIMPAN & MUAT PROGRESS: save every gn_* worldLocal key to a file
         - Chromium desktop: pick a file once, later saves overwrite it, optional auto-save.
         - Phones: share sheet with the file (Files, Drive, ...) or a plain download.
         - Fallback: a text code in "advanced".
         ===================================================================== */
      const GN_SAVE_PREFIX = 'GNSAVE1:';
      const GN_SAVE_TEXT = {
        id: {
          acc: 'Save & Load Progress', accSub: 'Save ke file, pindahkan ke HP atau browser lain',
          intro: 'Progress kamu otomatis tersimpan di browser ini. Save ke file biar bisa dipindah ke perangkat lain.',
          save: 'Save Progress', load: 'Load Progress',
          auto: 'Auto Save', autoSub: (n) => n ? `Perbarui ${n} tiap progress berubah` : 'Perbarui file save tiap progress berubah',
          adv: 'Nggak bisa save file? Pakai kode teks', copy: 'Salin Kode', loadCode: 'Load Kode',
          saved: (n) => `Tersimpan ke ${n}.`, savedAuto: (n, t) => `Auto-save ke ${n} (${t}).`, shared: 'File save siap. Simpan di Files/Drive ya.',
          downloaded: 'File save diunduh.', failed: 'Gagal save file. Coba pakai kode teks di bawah.',
          needFile: 'Tap Save Progress dulu buat pilih file.', autoOn: 'Auto Save aktif.', autoOff: 'Auto Save mati.',
          copied: 'Kode disalin.', copyFail: 'Gagal menyalin. Tekan lama kodenya lalu salin.',
          empty: 'Tempel kode save dulu.', bad: 'File atau kode save nggak valid.',
          cfBadge: 'Load Progress', cfTitle: 'Ganti Progress?',
          cfDesc: (when, n) => `File save dari ${when} (${n} data) akan menggantikan semua progress di perangkat ini. Lanjut?`,
          cancel: 'Batal', yes: 'Ya, Load', done: 'Progress udah di-load. Lagi muat ulang…'
        },
        en: {
          acc: 'Save & Load Progress', accSub: 'Save to a file and move it to another phone or browser',
          intro: 'Your progress is saved automatically in this browser. Save it to a file to move it to another device.',
          save: 'Save Progress', load: 'Load Progress',
          auto: 'Auto Save', autoSub: (n) => n ? `Update ${n} whenever progress changes` : 'Update your save file whenever progress changes',
          adv: "Can't save a file? Use a text code", copy: 'Copy Code', loadCode: 'Load Code',
          saved: (n) => `Saved to ${n}.`, savedAuto: (n, t) => `Auto-saved to ${n} (${t}).`, shared: 'Save file ready. Keep it in Files/Drive.',
          downloaded: 'Save file downloaded.', failed: 'Could not save. Try the text code below.',
          needFile: 'Tap Save Progress first to choose a file.', autoOn: 'Auto save is on.', autoOff: 'Auto save is off.',
          copied: 'Code copied.', copyFail: 'Could not copy. Long-press the code and copy it.',
          empty: 'Paste a save code first.', bad: 'This save file or code is invalid.',
          cfBadge: 'Load Progress', cfTitle: 'Replace Progress?',
          cfDesc: (when, n) => `The save from ${when} (${n} entries) will replace all progress on this device. Continue?`,
          cancel: 'Cancel', yes: 'Yes, Load', done: 'Progress loaded. Restarting…'
        }
      };
      const saveT = (k) => (GN_SAVE_TEXT[settings.lang === 'en' ? 'en' : 'id'] || GN_SAVE_TEXT.id)[k];
      const GN_SAVE_FS = typeof window.showSaveFilePicker === 'function';
      let gnSavePending = null, gnSaveHandle = null, gnSaveLastSnap = '';

      function gnSaveStatus(msg, kind) {
        const el = document.getElementById('txt-save-status');
        if (!el) return;
        el.textContent = msg || '';
        el.className = 'set-sub gn-save-status' + (kind ? ' ' + kind : '');
      }
      function gnSaveRenderLabels() {
        const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
        set('acc-lbl-save', saveT('acc')); set('acc-sub-save', saveT('accSub')); set('sub-save-intro', saveT('intro'));
        set('btn-save-file', saveT('save')); set('txt-save-pick', saveT('load'));
        set('lbl-save-auto', saveT('auto')); set('sub-save-auto', saveT('autoSub')(gnSaveHandle && gnSaveHandle.name));
        set('txt-save-adv', saveT('adv')); set('btn-save-copy', saveT('copy')); set('btn-save-load', saveT('loadCode'));
        const row = document.getElementById('row-save-auto');
        if (row) row.style.display = GN_SAVE_FS ? '' : 'none';
        const sw = document.getElementById('sw-save-auto');
        if (sw) { sw.classList.toggle('on', !!settings.gnAutoSave); const k = sw.querySelector('.switch-knob'); if (k) k.textContent = settings.gnAutoSave ? '✓' : '×'; }
      }
      function gnSaveCollect() {
        const data = {};
        try {
          for (let i = 0; i < worldLocal.length; i++) {
            const k = worldLocal.key(i);
            if (k && k.startsWith('gn_')) data[k] = worldLocal.getItem(k);
          }
        } catch (_) {}
        try { data[STORAGE_SETTINGS] = JSON.stringify(settings); } catch (_) {}
        try { data[STORAGE_META] = JSON.stringify(meta); } catch (_) {}
        try { data[STORAGE_PROGRESS] = JSON.stringify(progress); } catch (_) {}
        try { if (typeof gnCap !== 'undefined') data[GN_CAP_KEY] = JSON.stringify(gnCap); } catch (_) {}
        return { app: 'game-nostalgia', v: 1, at: new Date().toISOString(), data };
      }
      const gnSaveSnap = () => { const o = gnSaveCollect(); return JSON.stringify(o.data); };
      function gnSaveEncode(obj) {
        const bytes = new TextEncoder().encode(JSON.stringify(obj));
        let bin = '';
        for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
        return GN_SAVE_PREFIX + btoa(bin);
      }
      function gnSaveDecode(text) {
        let t = String(text || '').trim();
        let obj = null;
        if (t.startsWith('{')) obj = JSON.parse(t);
        else {
          if (t.startsWith(GN_SAVE_PREFIX)) t = t.slice(GN_SAVE_PREFIX.length);
          const bin = atob(t.replace(/\s+/g, ''));
          obj = JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, c => c.charCodeAt(0))));
        }
        if (!obj || typeof obj !== 'object') throw new Error('bad');
        const rawData = (obj.data && typeof obj.data === 'object') ? obj.data : obj;
        const objectKeys = new Set([STORAGE_SETTINGS, STORAGE_META, STORAGE_PROGRESS, GN_CAP_KEY]);
        const clean = {};
        Object.entries(rawData).forEach(([k, v]) => {
          if (typeof k !== 'string' || !k.startsWith('gn_')) return;
          if (typeof v === 'string' && v.length < 4000000) {
            try {
              const parsedVal = JSON.parse(v);
              if (objectKeys.has(k) && (!parsedVal || typeof parsedVal !== 'object' || Array.isArray(parsedVal))) return;
              clean[k] = v;
            } catch (_) {}
          } else if (v && typeof v === 'object') {
            if (objectKeys.has(k) && Array.isArray(v)) return;
            try {
              const ser = JSON.stringify(v);
              if (ser.length < 4000000) clean[k] = ser;
            } catch (_) {}
          }
        });
        if (!Object.keys(clean).length) throw new Error('empty');
        return { at: obj.at || new Date().toISOString(), data: clean };
      }

      // Keep the chosen save file between visits (Chromium stores file handles in IndexedDB).
      function gnSaveIdb(mode, value) {
        return new Promise((resolve) => {
          try {
            const req = indexedDB.open('gn_save_v1', 1);
            req.onupgradeneeded = () => req.result.createObjectStore('h');
            req.onerror = () => resolve(null);
            req.onsuccess = () => {
              try {
                const tx = req.result.transaction('h', mode === 'get' ? 'readonly' : 'readwrite');
                const st = tx.objectStore('h');
                const r = mode === 'get' ? st.get('file') : (value ? st.put(value, 'file') : st.delete('file'));
                r.onsuccess = () => resolve(mode === 'get' ? r.result || null : true);
                r.onerror = () => resolve(null);
              } catch (_) { resolve(null); }
            };
          } catch (_) { resolve(null); }
        });
      }
      async function gnSaveWriteHandle(handle) {
        const opts = { mode: 'readwrite' };
        if (handle.queryPermission && (await handle.queryPermission(opts)) !== 'granted') {
          if (!handle.requestPermission || (await handle.requestPermission(opts)) !== 'granted') return false;
        }
        const w = await handle.createWritable();
        await w.write(JSON.stringify(gnSaveCollect(), null, 1));
        await w.close();
        gnSaveLastSnap = gnSaveSnap(); gnMarkBackup();
        return true;
      }
      async function gnSaveToFile() {
        const name = `game-nostalgia-save-${getTodayKey()}.json`;
        // 1) Same file as last time (Chromium desktop)
        if (GN_SAVE_FS) {
          try {
            if (gnSaveHandle && await gnSaveWriteHandle(gnSaveHandle)) { gnSaveStatus(saveT('saved')(gnSaveHandle.name), 'ok'); return; }
            const h = await window.showSaveFilePicker({ suggestedName: 'game-nostalgia-save.json', types: [{ description: 'Game Nostalgia save', accept: { 'application/json': ['.json'] } }] });
            if (await gnSaveWriteHandle(h)) {
              gnSaveHandle = h; gnSaveIdb('put', h);
              gnSaveStatus(saveT('saved')(h.name), 'ok'); gnSaveRenderLabels(); return;
            }
          } catch (e) { if (e && e.name === 'AbortError') return; }
        }
        const blob = new Blob([JSON.stringify(gnSaveCollect(), null, 1)], { type: 'application/json' });
        // 2) Phones: share sheet so the player can keep it in Files / Drive
        try {
          const file = new File([blob], name, { type: 'application/json' });
          if (navigator.canShare && navigator.canShare({ files: [file] })) {
            await navigator.share({ files: [file], title: 'Game Nostalgia' });
            gnSaveLastSnap = gnSaveSnap(); gnMarkBackup(); gnSaveStatus(saveT('shared'), 'ok'); return;
          }
        } catch (e) { if (e && e.name === 'AbortError') return; }
        // 3) Plain download
        try {
          const a = document.createElement('a');
          a.href = URL.createObjectURL(blob); a.download = name;
          document.body.appendChild(a); a.click(); a.remove();
          setTimeout(() => URL.revokeObjectURL(a.href), 4000);
          gnSaveLastSnap = gnSaveSnap(); gnMarkBackup(); gnSaveStatus(saveT('downloaded'), 'ok');
        } catch (_) {
          gnSaveStatus(saveT('failed'), 'err');
          const adv = document.querySelector('.gn-save-adv'); if (adv) adv.open = true;
          const box = document.getElementById('inp-save-code'); if (box) box.value = gnSaveEncode(gnSaveCollect());
        }
      }
      async function gnSaveAutoTick() {
        if (!settings.gnAutoSave || !gnSaveHandle) return;
        const snap = gnSaveSnap();
        if (snap === gnSaveLastSnap) return;
        try {
          if (gnSaveHandle.queryPermission && (await gnSaveHandle.queryPermission({ mode: 'readwrite' })) !== 'granted') return;
          if (await gnSaveWriteHandle(gnSaveHandle)) {
            const t = new Date().toLocaleTimeString(settings.lang === 'en' ? 'en-GB' : 'id-ID', { hour: '2-digit', minute: '2-digit' });
            gnSaveStatus(saveT('savedAuto')(gnSaveHandle.name, t), 'ok');
          }
        } catch (_) {}
      }
      if (GN_SAVE_FS) {
        gnSaveIdb('get').then(h => { if (h) { gnSaveHandle = h; gnSaveRenderLabels(); } });
        setInterval(gnSaveAutoTick, 20000);
        document.addEventListener('visibilitychange', () => { if (document.hidden) gnSaveAutoTick(); });
        // Browsers ask again for file permission after a reload; the first tap anywhere re-enables auto save.
        document.addEventListener('pointerdown', function gnSaveRegrant() {
          if (!settings.gnAutoSave || !gnSaveHandle || !gnSaveHandle.requestPermission) return;
          gnSaveHandle.queryPermission({ mode: 'readwrite' }).then(p => { if (p !== 'granted') gnSaveHandle.requestPermission({ mode: 'readwrite' }).catch(() => {}); }).catch(() => {});
          document.removeEventListener('pointerdown', gnSaveRegrant, true);
        }, true);
      }

      function gnSaveAskImport(text) {
        if (!String(text || '').trim()) { gnSaveStatus(saveT('empty'), 'err'); return; }
        let parsed;
        try { parsed = gnSaveDecode(text); } catch (_) { gnSaveStatus(saveT('bad'), 'err'); return; }
        gnSavePending = parsed;
        let when = '?';
        try { when = new Date(parsed.at).toLocaleString(settings.lang === 'en' ? 'en-GB' : 'id-ID', { dateStyle: 'medium', timeStyle: 'short' }); } catch (_) {}
        document.getElementById('save-cf-badge').textContent = saveT('cfBadge');
        document.getElementById('save-cf-title').textContent = saveT('cfTitle');
        document.getElementById('save-cf-desc').textContent = saveT('cfDesc')(when, Object.keys(parsed.data).length);
        document.getElementById('btn-save-cf-cancel').textContent = saveT('cancel');
        document.getElementById('btn-save-cf-yes').textContent = saveT('yes');
        document.getElementById('overlay-save-confirm').classList.remove('hidden');
      }
      function gnSaveApply() {
        const p = gnSavePending;
        if (!p) return;
        const backup = [];
        try {
          const old = [];
          for (let i = 0; i < worldLocal.length; i++) { const k = worldLocal.key(i); if (k && k.startsWith('gn_')) old.push(k); }
          old.forEach(k => backup.push([k, worldLocal.getItem(k)]));
          old.forEach(k => worldLocal.removeItem(k));
          Object.entries(p.data).forEach(([k, v]) => worldLocal.setItem(k, v));
          // Heal & migrate imported save so older or newer schema versions boot cleanly with zero errors
          try {
            const mRaw = worldLocal.getItem(STORAGE_META);
            const sRaw = worldLocal.getItem(STORAGE_SETTINGS);
            const mObj = mRaw ? JSON.parse(mRaw) : {};
            const sObj = sRaw ? JSON.parse(sRaw) : {};
            if (!mObj.unlocked || typeof mObj.unlocked !== 'object') mObj.unlocked = {};
            if (!Array.isArray(mObj.unlocked.kuraSkins)) mObj.unlocked.kuraSkins = ['nostalgia', 'kertas'];
            if (!mObj.unlocked.kuraSkins.includes('nostalgia')) mObj.unlocked.kuraSkins.push('nostalgia');
            if (!mObj.unlocked.kuraSkins.includes('kertas')) mObj.unlocked.kuraSkins.push('kertas');
            if (sObj.kuraSkin && !mObj.unlocked.kuraSkins.includes(sObj.kuraSkin)) {
              mObj.unlocked.kuraSkins.push(sObj.kuraSkin);
            }
            worldLocal.setItem(STORAGE_META, JSON.stringify(mObj));
          } catch (_) {}
        } catch (_) {
          try {
            const cur = [];
            for (let i = 0; i < worldLocal.length; i++) { const k = worldLocal.key(i); if (k && k.startsWith('gn_')) cur.push(k); }
            cur.forEach(k => worldLocal.removeItem(k));
            backup.forEach(([k, v]) => { if (v !== null) worldLocal.setItem(k, v); });
          } catch (__) {}
          gnSaveStatus(saveT('bad'), 'err');
          return;
        }
        document.getElementById('overlay-save-confirm').classList.add('hidden');
        gnSaveStatus(saveT('done'), 'ok');
        showToast(saveT('done'), 1500);
        setTimeout(() => location.reload(), 700);
      }

      document.getElementById('btn-save-file').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); gnSaveToFile(); });
      document.getElementById('sw-save-auto').addEventListener('click', () => {
        sound.unlock(); sound.playUiTap();
        settings.gnAutoSave = !settings.gnAutoSave;
        saveSettings();
        gnSaveRenderLabels();
        if (settings.gnAutoSave && !gnSaveHandle) { gnSaveStatus(saveT('needFile'), 'err'); gnSaveToFile(); }
        else gnSaveStatus(saveT(settings.gnAutoSave ? 'autoOn' : 'autoOff'), 'ok');
      });
      document.getElementById('btn-save-copy').addEventListener('click', async () => {
        sound.unlock(); sound.playUiTap();
        const box = document.getElementById('inp-save-code');
        box.value = gnSaveEncode(gnSaveCollect());
        try { await navigator.clipboard.writeText(box.value); gnMarkBackup(); gnSaveStatus(saveT('copied'), 'ok'); }
        catch (_) {
          try { box.focus(); box.select(); if (document.execCommand('copy')) { gnSaveStatus(saveT('copied'), 'ok'); return; } } catch (__) {}
          gnSaveStatus(saveT('copyFail'), 'err');
        }
      });
      document.getElementById('btn-save-load').addEventListener('click', () => {
        sound.unlock(); sound.playUiTap();
        gnSaveAskImport(document.getElementById('inp-save-code').value);
      });
      document.getElementById('inp-save-file').addEventListener('change', (e) => {
        const f = e.target.files && e.target.files[0];
        e.target.value = '';
        if (!f) return;
        if (f.size > 8 * 1024 * 1024) { gnSaveStatus(saveT('bad'), 'err'); return; }
        const r = new FileReader();
        r.onload = () => gnSaveAskImport(String(r.result || ''));
        r.onerror = () => gnSaveStatus(saveT('bad'), 'err');
        r.readAsText(f);
      });
      document.getElementById('btn-save-cf-cancel').addEventListener('click', () => {
        gnSavePending = null;
        document.getElementById('overlay-save-confirm').classList.add('hidden');
      });
      document.getElementById('btn-save-cf-yes').addEventListener('click', () => { sound.unlock(); gnSaveApply(); });
      window.gnSaveRenderLabels = gnSaveRenderLabels;
      document.getElementById('btn-lang').addEventListener('click', () => setTimeout(gnSaveRenderLabels, 0));
      gnSaveRenderLabels();

      /* =====================================================================
         V47: INSTALL AS APP, OFFLINE, BACKUP REMINDER, ANALYTICS PER GAME
         ===================================================================== */
      function gnMarkBackup() { safeSet('gnx_backup_at', String(Date.now())); }

      // Install button / guide
      (function gnInstallWiring() {
        let deferred = null;
        const standalone = () => (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true;
        const ua = navigator.userAgent || '';
        const isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
        const isIOSSafari = isIOS && !/CriOS|FxiOS|EdgiOS|OPiOS/.test(ua);
        const L = () => settings.lang === 'en';
        function paint() {
          const btn = document.getElementById('btn-install-app');
          const d = document.getElementById('inst-desc-txt');
          if (!btn || !d) return;
          const en = L();
          if (standalone()) {
            btn.textContent = en ? 'Installed ✓' : 'Sudah terpasang ✓';
            btn.disabled = true;
            d.textContent = en ? 'You are playing from the home screen app. It also works offline.' : 'Kamu lagi main dari aplikasi di layar utama. Game ini juga bisa dimainkan tanpa internet.';
          } else {
            btn.disabled = false;
            btn.textContent = en ? 'Add to Home Screen' : 'Tambah ke Layar Utama';
            d.textContent = en ? 'Open the game in one tap and keep playing offline, like a real app. Works on Android and iPhone.' : 'Buka game sekali tap dan tetap bisa main tanpa internet, kayak aplikasi biasa. Bisa di Android maupun iPhone.';
          }
        }
        window.gnPaintInstall = paint;
        window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; paint(); });
        window.addEventListener('appinstalled', () => { deferred = null; paint(); showToast(L() ? 'Installed! Find it on your home screen' : 'Terpasang! Cek di layar utama kamu', 2400); });
        function guide() {
          const en = L();
          const ios = en
            ? ['Open this page in Safari (other iPhone browsers cannot install it).', 'Tap the Share button (square with an arrow) at the bottom.', 'Scroll down and tap "Add to Home Screen".', 'Tap "Add". The game icon appears on your home screen.']
            : ['Buka halaman ini di Safari (browser lain di iPhone nggak bisa memasang).', 'Ketuk tombol Bagikan (kotak dengan panah) di bawah.', 'Gulir ke bawah, ketuk "Tambah ke Layar Utama".', 'Ketuk "Tambah". Ikon game muncul di layar utama.'];
          const android = en
            ? ['Open this page in Chrome.', 'Tap the ⋮ menu at the top right.', 'Tap "Install app" or "Add to Home screen".', 'Confirm. The game icon appears on your home screen.']
            : ['Buka halaman ini di Chrome.', 'Tap menu ⋮ di kanan atas.', 'Tap "Instal aplikasi" atau "Tambahkan ke layar utama".', 'Konfirmasi. Ikon game langsung muncul di layar utama.'];
          const desk = en ? ['Look for the install icon at the right end of the address bar.', 'Click it, then "Install".'] : ['Cari ikon pasang di ujung kanan kolom alamat.', 'Klik, lalu pilih "Instal".'];
          const groups = [[en ? 'Android (Chrome)' : 'Android (Chrome)', android], [en ? 'iPhone / iPad (Safari)' : 'iPhone / iPad (Safari)', ios]];
          if (!isIOS && !/Android/i.test(ua)) groups.push([en ? 'Computer (Chrome / Edge)' : 'Komputer (Chrome / Edge)', desk]);
          if (isIOS) groups.reverse();
          const title = en ? 'Add to Home Screen' : 'Pasang di layar utama';
          const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
          set('inst-badge', en ? 'Install' : 'Pasang di HP');
          set('inst-title', title);
          set('btn-inst-ok', en ? 'Got it' : 'Siap');
          const ol = document.getElementById('inst-steps');
          if (ol) {
            ol.innerHTML = '';
            groups.forEach(([h, steps]) => {
              const li = document.createElement('li'); li.className = 'inst-grp';
              const b = document.createElement('b'); b.textContent = h; li.appendChild(b);
              const inner = document.createElement('ol');
              steps.forEach(t => { const x = document.createElement('li'); x.textContent = t; inner.appendChild(x); });
              li.appendChild(inner); ol.appendChild(li);
            });
          }
          document.getElementById('overlay-install').classList.remove('hidden');
        }
        const b = document.getElementById('btn-install-app');
        if (b) b.addEventListener('click', async () => {
          sound.unlock(); kuraPlaySfx('don');
          if (standalone()) return;
          if (deferred) {
            try { deferred.prompt(); await deferred.userChoice; } catch (_) {}
            deferred = null; paint(); return;
          }
          guide();
        });
        const ok = document.getElementById('btn-inst-ok');
        if (ok) ok.addEventListener('click', () => { sound.unlock(); document.getElementById('overlay-install').classList.add('hidden'); });
        document.getElementById('btn-lang')?.addEventListener('click', () => setTimeout(paint, 0));
        paint();
      })();

      // Backup reminder: nudge once in a while when there is progress but no recent save file
      (function gnBackupReminder() {
        const DAY = 86400000;
        const num = (k) => { try { return Number(worldLocal.getItem(k)) || 0; } catch (_) { return 0; } };
        function maybeShow() {
          if (document.getElementById('gn-backup-banner')) return;
          if (activeView !== 'hub' || document.querySelector('.overlay:not(.hidden)')) { setTimeout(maybeShow, 20000); return; }
          let stars = 0; try { stars = getTotalStars(); } catch (_) {}
          if (stars < 6) return;
          const now = Date.now();
          if (now - num('gnx_backup_at') < 14 * DAY) return;
          if (now - num('gnx_remind_at') < 3 * DAY) return;
          const en = settings.lang === 'en';
          const bar = document.createElement('div');
          bar.id = 'gn-backup-banner';
          bar.setAttribute('role', 'status');
          const p = document.createElement('div');
          p.textContent = en
            ? 'Your progress lives only in this browser. Clearing browser data would erase it. Save a backup file?'
            : 'Progress kamu cuma tersimpan di browser ini. Kalau data browser dihapus, progress ikut hilang. Simpan file cadangan?';
          const row = document.createElement('div'); row.className = 'gn-bb-row';
          const later = document.createElement('button'); later.type = 'button'; later.className = 'btn-secondary'; later.textContent = en ? 'Later' : 'Nanti';
          const go = document.createElement('button'); go.type = 'button'; go.className = 'btn-primary'; go.textContent = en ? 'Save now' : 'Simpan sekarang';
          const close = () => { try { bar.remove(); } catch (_) {} };
          later.addEventListener('click', () => { safeSet('gnx_remind_at', String(Date.now())); close(); });
          go.addEventListener('click', () => { safeSet('gnx_remind_at', String(Date.now())); close(); gnSaveToFile(); });
          row.appendChild(later); row.appendChild(go);
          bar.appendChild(p); bar.appendChild(row);
          document.body.appendChild(bar);
        }
        setTimeout(maybeShow, 9000);
      })();

      // Per-game page views (Vercel Web Analytics), one hit per screen change
      var gnLastTracked = '';
      function gnTrackView(name) {
        if (name === gnLastTracked) return;
        gnLastTracked = name;
        try { if (window.va) window.va('pageview', { route: '/' + name, path: '/' + name }); } catch (_) {}
      }
      window.gnTrackView = gnTrackView;


      /* =====================================================================
         ENGLISH FALLBACK LAYER
         Some screens only exist in Indonesian. When the language is English,
         matching text is swapped in the DOM (exact strings, patterns, and whole
         intro paragraphs). Switching back to Bahasa restores the original text.
         Canvas-drawn text is not covered.
         ===================================================================== */
      const GN_EN_INTRO = {"Catur papan kayu khas teras malam! Atur strategi, lindungi Raja, dan buat lawan Skakmat!": "Classic wooden porch chess! Plan your tactics, protect your King, and deliver Checkmate!", "Tap bidakmu buat lihat titik langkah sah, lalu tap petak tujuan buat melangkah atau makan bidak lawan.": "Tap your piece to see legal move dots, then tap a destination square to move or capture.", "Mendukung aturan lengkap: Rokade (geser Raja 2 petak), En Passant, Promosi Pion, serta peringatan SKAK!": "Full rules supported: Castling (move King 2 squares), En Passant, Pawn Promotion, and CHECK alerts!", "Bisa main 50 Level, Endless Streak, atau Main Bareng 2 Pemain di 1 layar (pakai tombol ⇅ Putar kalau bergantian).": "Play 50 Levels, Endless Streak, or 2-Player Pass-and-Play on 1 screen (use ⇅ Flip to rotate board).", "Sentil kelereng gacomu dan keluarkan semua kelereng target dari lingkaran kapur!": "Flick your shooter marble and knock every target marble out of the chalk ring!", "Tekan & tarik mundur kelereng gaco buat bidik dan atur tenaga.": "<strong>Touch &amp; pull back</strong> your shooter marble to aim and set the power.", "Lepas jari buat nyentil target keluar lingkaran kapur. Hindarin batu penghalang di level tinggi!": "<strong>Let go</strong> to flick targets out of the chalk ring. Avoid the blocking stones in higher levels!", "Target keluar & gaco tetap di dalam? Kamu bisa lanjut menembak dari posisi itu!": "Target out &amp; shooter still inside? You can <strong>keep shooting from that spot!</strong>", "Kumpulin biji terbanyak di lumbungmu pakai strategi jalan terus & nembak!": "Collect the most seeds in your store with smart sowing &amp; captures!", "Tap lubang di sisimu buat ngambil dan nebar biji satu per satu muter papan.": "<strong>Tap a pit on your side</strong> to pick up its seeds and sow them one by one around the board.", "Biji terakhir jatuh di Lumbung sendiri → Jalan lagi! Jatuh di lubang berisi → Lanjut tebar!": "Last seed lands in <strong>your own store</strong> → <strong>Go again!</strong> Lands in a filled pit → <strong>Keep sowing!</strong>", "Jatuh di lubang kosong di sisimu? Nembak! Semua biji di lubang seberang masuk ke lumbungmu.": "Lands in an <strong>empty</strong> pit on your side? <strong>Capture!</strong> All seeds in the opposite pit go to your store.", "Meja hoki neon khas arcade mal, bisa lawan Bot atau duel 2 Pemain di 1 layar!": "Neon air hockey from the mall arcade. Play the Bot or duel 2 Players on one screen!", "Geser jarimu di separuh meja bawah untuk menggerakkan pemukul (mallet).": "<strong>Slide your finger</strong> on the lower half of the table to move your mallet.", "Dorong cepat saat memukul puck untuk Smash kilat atau pantulkan lewat dinding samping!": "Push fast as you hit the puck for a <strong>lightning smash</strong>, or bank it off the side walls!", "Di mode 2 Pemain, dua orang bisa main bareng bersamaan (atas & bawah) di layar yang sama!": "In <strong>2 Player</strong> mode, two people play at once (top &amp; bottom) on the same screen!", "Mainan gelang air klasik tahun 90-an! Pompa airnya dan masukkan semua gelang ke jarum!": "The classic 90s water ring toy! Pump the water and get every ring onto the pegs!", "Tap tombol POMPA KIRI / KANAN (tekan pelan buat dorongan halus, tekan cepet buat semburan kuat!).": "Press the <strong>LEFT / RIGHT PUMP</strong> buttons (tap gently for a soft push, tap fast for a strong burst!).", "Gelang yang mengapung datar akan masuk ke tiang jarum! Kalau miring banget, gelang bisa nyangkut atau memantul!": "Rings floating flat will <strong>slide onto the peg</strong>! Tilted too much, they snag or bounce off!", "Hati-hati jangan memompa terlalu keras saat gelang sudah di tiang, karena semburan besar bisa bikin gelang terlempar keluar lagi!": "Careful not to pump too hard once rings are on a peg. A big burst can knock them off again!", "Stan tembak gabus pasar malam! Jatuhkan bebek kuning & bebek emas sebelum waktu habis!": "Night market cork-gun stall! Knock down yellow ducks &amp; golden ducks before time runs out!", "Tap tepat di bebek yang jalan di 3 jalur rel buat nembak peluru gabus!": "<strong>Tap right on a duck</strong> moving along the 3 rails to fire a cork!", "Tembakan beruntun mengaktifkan COMBO! Incar Bebek Emas (+30) yang melaju kencang!": "Hits in a row build a <strong>COMBO</strong>! Aim for the speedy <strong>Golden Duck (+30)</strong>!", "Awas jangan menembak Papan Silang Merah ✕ karena bisa memutus combo dan mengurangi waktumu!": "Don't shoot the <strong>Red Cross Board ✕</strong>. It breaks your combo and cuts your time!", "Nostalgia Gimbot Brick Game 9999-in-1! Susun balok Tetris di layar LCD hijau jadul sampai penuh berbaris!": "Brick Game 9999-in-1 nostalgia! Stack Tetris blocks on the old green LCD until rows fill up!", "Pakai tombol kuning ◄ / ► untuk menggeser balok, ▼ turun cepat, dan ▲ langsung jatuh (Hard Drop).": "Use the yellow <strong>◄ / ►</strong> buttons to move, <strong>▼</strong> to drop faster, and <strong>▲</strong> to drop instantly (Hard Drop).", "Tekan Tombol Merah Besar (atau tap layar) buat MUTER bentuk balok biar pas ngisi celah!": "Press the <strong>Big Red Button</strong> (or tap the screen) to <strong>ROTATE</strong> the block so it fits the gap!", "Penuhi 1 baris penuh untuk menghancurkannya! Capai target baris di tiap level sebelum balok menyentuh puncak layar.": "Fill a whole row to clear it! Reach each level's row target before the blocks hit the top.", "Game papan legendaris kotak 1 sampai 100! Naik tangga dan hindarin kepala ular!": "The legendary 1 to 100 board game! Climb the ladders and dodge the snake heads!", "Tekan KOCOK DADU! untuk melangkahkan pionmu di papan 1–100.": "Press <strong>ROLL DICE!</strong> to move your pawn across the 1–100 board.", "Berhenti di bawah Tangga langsung melesat naik! Kena kepala Ular merosot turun!": "Stop at the foot of a <strong>Ladder </strong> to shoot up! Land on a <strong>Snake </strong> head and slide down!", "Dapat angka 6 memberi kesempatan lempar lagi! Jadilah yang pertama menyentuh kotak 100!": "Rolling a <strong>6</strong> gives you another roll! Be the first to reach square 100!", "Game wajib jam kosong di buku kotak-kotak! Susun kata S-O-S terbanyak lawan Bot!": "The classic free-period game on squared notebook paper! Make the most S-O-S words against the Bot!", "Pilih huruf S atau O di tombol bawah, lalu tap kotak kosong di kertas.": "Pick the letter <strong>S</strong> or <strong>O</strong> below, then <strong>tap an empty square</strong> on the paper.", "Sukses bentuk kata S-O-S (mendatar, tegak, atau miring)? Dapet +1 Poin & Jalan Lagi!": "Made an <strong>S-O-S</strong> (across, down, or diagonal)? Get <strong>+1 Point &amp; Go Again!</strong>", "Saat semua kotak penuh, pemain dengan coretan SOS terbanyak keluar sebagai pemenang!": "When every square is full, the player with the most SOS lines wins!", "Duel gelasan sore hari di langit Indonesia! Silangkan benang dan putuskan layangan lawan.": "An afternoon kite duel over the Indonesian sky! Cross strings and cut your rival's kite.", "Tahan & geser jari untuk TARIK biar layangan meluncur tajam ke arah jarimu dan benang jadi tegang!": "<strong>Hold &amp; drag</strong> to <strong>PULL</strong>: your kite darts toward your finger and the string tightens!", "Lepas jari buat ULUR biar layangan naik ketiup angin & dinginin benang.": "<strong>Let go</strong> to <strong>RELEASE</strong>: your kite rises on the wind &amp; the string cools down.", "Saat benang bersilangan (✦ ADU GELASAN!), tarik cepat untuk memotong benang lawan sebelum benangmu panas & putus!": "When the strings cross (<strong>✦ STRING FIGHT!</strong>), <strong>pull fast</strong> to cut their string before yours overheats &amp; snaps!", "Kelihatannya gampang, aslinya bikin gemes! Tutup seluruh pola merah tanpa celah sekecil apa pun.": "Looks easy, drives you crazy! Cover the entire red shape without the tiniest gap.", "Seret keping seng dari bawah ke atas pola merah, lalu lepas jari buat jatuhinnya.": "<strong>Drag a tin disc</strong> from the bottom over the red shape, then <strong>let go</strong> to drop it.", "Keping yang sudah jatuh nggak bisa digeser lagi, jadi atur posisi tiap keping secara merata!": "Dropped discs <strong>cannot be moved again</strong>, so spread every disc evenly!", "Capai 100% tertutup sebelum keping habis! Hati-hati papan licin dan bentuk bintang/bulan di level tinggi.": "Reach <strong>100% covered</strong> before you run out of discs! Watch for slippery boards and star/moon shapes in higher levels.", "Lapak lempar gelang khas pasar malam! Kalungkan gelang ke kotak jajan, botol sirup, dan hadiah emas.": "The night market ring-toss stall! Ring the snack boxes, syrup bottles, and golden prizes.", "Geser ke atas (swipe): tarikan pendek untuk baris depan, tarikan lebih panjang untuk baris belakang!": "<strong>Swipe up</strong>: a short swipe for the front row, a longer swipe for the back rows!", "Posisikan jatuhnya gelang pas di tengah hadiah biar langsung mengunci (RING IN!) dan nggak terpental.": "Land the ring right over the middle of a prize so it <strong>locks on (RING IN!)</strong> and doesn't bounce off.", "Hadiah Emas ★ memberi bonus poin besar (dan +2 Gelang di mode Endless!). Waspada angin di level tinggi!": "<strong>Golden Prizes ★</strong> give big bonus points (and +2 Rings in Endless mode!). Watch the wind in higher levels!", "Game paling bikin deg-degan di pasar malam! Diriin botol kaca pakai joran bambu.": "The most nerve-racking game at the night market! Stand a glass bottle up with a bamboo rod.", "Geser jari di layar untuk mengarahkan gelang tali hingga mengait ke leher botol.": "<strong>Slide your finger</strong> to guide the string ring until it <strong>hooks the bottle neck</strong>.", "Setelah terkait, angkat perlahan ke atas sambil menjaga ujung joran tetap sejajar di atas leher botol!": "Once hooked, <strong>lift slowly upward</strong> while keeping the rod tip level above the bottle neck!", "Jangan menarik terlalu cepat atau miring biar gelang nggak lepas. Tahan tegak sebentar sampai BERDIRI!": "Don't pull too fast or at an angle, or the ring will slip off. Hold it upright until it <strong>STANDS!</strong>", "Mesin Pukul Binatang klasik arcade mal! Beruang, buaya, serigala, harimau, dan babi pink nongol bergantian. Pukul secepat mungkin!": "The classic Whack-a-Critter mall arcade machine! Bears, crocodiles, wolves, tigers and pink pigs take turns popping up. Bonk them fast!", "Pukul binatang yang nongol (+10) dan binatang emas (+25) saat muncul dari lubang!": "<strong>Bonk the animals that pop up (+10)</strong> and <strong>golden ones (+25)</strong> as they come out of the holes!", "Binatang Berhelm di level tinggi butuh 2 kali ketukan. Pukulan beruntun aktifkan COMBO FEVER!": "<strong>Helmet Critters</strong> in higher levels need <strong>2 taps</strong>. Hits in a row trigger <strong>COMBO FEVER!</strong>", "Awas jangan tap Bom yang ikut muncul, nanti waktumu kepotong!": "Don't tap the <strong>Bombs</strong> that pop up, or they'll cut your time!", "Stan lempar kaleng khas pasar malam! Runtuhkan seluruh tumpukan kaleng dari meja kayu.": "The night market can-knockdown stall! Topple every stack of cans off the wooden table.", "Geser ke atas (swipe) dari bola ke arah kaleng, lalu bidik bagian bawah piramida biar langsung ambruk!": "<strong>Swipe up</strong> from the ball toward the cans, and aim low on the pyramid to bring it all down!", "Kaleng Emas memberi +1 Bola ekstra, sedangkan Kaleng Petasan ✦ meledakkan kaleng sekitarnya!": "<strong>Golden Cans</strong> give <strong>+1 extra Ball</strong>, while <strong>Firecracker Cans ✦</strong> blow up the cans around them!", "Di level tinggi ada Kaleng Pasir (berat) dan meja yang mulai bergerak kiri-kanan.": "Higher levels add <strong>Sand Cans (heavy)</strong> and a table that slides left and right.", "Lapak lempar ping pong pasar malam! Lempar langsung atau pantulkan bola ke dalam gelas air.": "The night market ping pong toss! Throw straight in or bounce the ball into the water cups.", "Geser ke atas (swipe): tarikan pendek untuk gelas depan atau memantul di meja, tarikan panjang untuk gelas belakang!": "<strong>Swipe up</strong>: a short swipe for front cups or a table bounce, a long swipe for the back cups!", "Kalau meleset, bola ping pong akan memantul-mantul di meja & bibir gelas, masuk lewat pantulan dapat bonus +5 PANTUL!": "Miss, and the ball <strong>bounces around the table &amp; cup rims</strong>. Land it off a bounce for a <strong>+5 BOUNCE!</strong> bonus.", "Bidik Gelas Emas ★ (+35) buat skor besar & hindarin gelas ketutup di level tinggi!": "Aim for <strong>Golden Cups ★ (+35)</strong> for big points &amp; avoid the covered cups in higher levels!", "Adu putaran gasing kayu! Tabrak gasing lawan sampai goyah, jatuh, atau keluar arena.": "A wooden spinning top battle! Ram the rival top until it wobbles, falls, or leaves the arena.", "Tarik mundur & lepas di mana saja untuk menyabet gasingmu meluncur menabrak lawan!": "<strong>Pull back &amp; release</strong> anywhere to whip your top into the rival!", "Tabrakan keras menguras putaran lawan hingga goyah dan roboh, atau dorong keluar garis untuk Ring Out!": "Hard hits drain the <strong>rival's spin</strong> until it wobbles and falls, or push it over the line for a <strong>Ring Out!</strong>", "Hati-hati jangan sampai gasingmu ikut keluar garis atau kehabisan putaran duluan!": "Careful not to leave the ring yourself or run out of spin first!", "Duel Gasing Modern di stadion merah marun! Hantam keras lawan sampai pecah (Burst Finish) atau putarannya habis lalu tumbang!": "A battle top duel in the maroon stadium! Smash the rival until it bursts (Burst Finish) or runs out of spin and topples!", "Tarik mundur & lepas buat meluncurkan serangan cepat ke arah lawan di stadion.": "<strong>Pull back &amp; release</strong> to launch a fast attack at your rival in the stadium.", "Dinding stadion memantulkan benturan. Lawan kalah pas spin habis lalu oleng dan jatuh telentang!": "The stadium walls bounce hits back. A rival loses when its <strong>spin runs out and it wobbles flat on its back!</strong>", "Di mode 1 vs 1, P1 (bawah) dan P2 (atas) bisa tarik & bentrok barengan di 1 layar!": "In <strong>1 vs 1</strong> mode, P1 (bottom) and P2 (top) can pull &amp; clash at once on one screen!", "Meja billiard 8-Ball asli! Masukkan semua bola targetmu lalu tutup dengan bola 8 hitam!": "A real 8-Ball pool table! Sink all your target balls, then finish with the black 8-ball!", "Tarik mundur & lepas di meja buat atur arah & tenaga sodokan stik cue.": "<strong>Pull back &amp; release</strong> on the table to set your cue's direction &amp; power.", "Sapu bersih 15 bola penuh sebelum waktu habis! Hati-hati bola putih masuk lubang (-5 detik).": "Clear all <strong>15 balls</strong> before <strong>time runs out!</strong> Careful not to sink the cue ball (-5s).", "Bisa main solo lawan Bot atau Duel 1 vs 1 bergantian bareng teman di 1 layar!": "Play solo against the Bot or take turns in a <strong>1 vs 1 Duel</strong> with a friend on one screen!", "Lomba paling seru 17 Agustusan! Atur ritme lompatanmu biar melesat ke garis finis tanpa terguling!": "The most fun race of Independence Day! Time your jumps to dash to the finish without tumbling!", "Tahan tombol (atau layar) untuk menekuk lutut & mengisi tenaga, lalu lepas di zona hijau/emas untuk lompat jauh!": "<strong>Hold the button (or screen)</strong> to bend your knees &amp; charge, then <strong>release in the green/gold zone</strong> for a long jump!", "Jangan menahan terlalu lama sampai zona merah, karena terlalu napsu melompat bikin karung oleng dan terguling di tanah!": "Don't hold into the <strong>red zone</strong>. Jumping too eagerly makes the sack wobble and you'll <strong>tumble to the ground!</strong>", "Lompati kubangan lumpur di level tinggi dan kalahkan pelomba lain menuju garis finis!": "Jump over <strong>mud puddles</strong> in higher levels and beat the other racers to the finish line!", "Permainan kartu klasik kumpul bareng teman! Jumlahkan 2 kartumu dan raih angka paling dekat ke 9.": "The classic card game for hanging out with friends! Add up your 2 cards and get closest to 9.", "Tiap pemain dibagikan 2 kartu dari dek standar 52 kartu (tanpa Joker).": "Each player is dealt <strong>2 cards</strong> from a standard 52-card deck (no Jokers).", "Nilai kartu: A = 1, 2–9 = sesuai angka, 10 = 0, J = 1, Q = 2, K = 3.": "Card values: <strong>A = 1</strong>, <strong>2–9 = face value</strong>, <strong>10 = 0</strong>, <strong>J = 1</strong>, <strong>Q = 2</strong>, <strong>K = 3</strong>.", "Jumlahkan nilai kedua kartu dan ambil digit terakhir (contoh: J + 8 = 9, Q + 7 = 9, K + 6 = 9, 9 + 9 = 18 → 8). Nilai tertinggi adalah 9, nilai sama hasilnya SERI.": "Add both cards and keep the <strong>last digit</strong> (e.g. <strong>J + 8 = 9</strong>, <strong>Q + 7 = 9</strong>, <strong>K + 6 = 9</strong>, <strong>9 + 9 = 18 → 8</strong>). The highest value is <strong>9</strong>, equal values are a <strong>DRAW</strong>.", "Gaple tradisional Indonesia 4 pemain! Habiskan 7 kartu dominomu lebih dulu dari lawan.": "Traditional Indonesian 4-player Gaple dominoes! Play out your 7 cards before your rivals.", "28 kartu domino unik (0|0 s/d 6|6) dibagi habis ke 4 pemain (masing-masing 7 kartu). Pemegang Balak Enam (6|6) wajib membuka ronde pertama!": "28 unique domino cards (<strong>0|0 to 6|6</strong>) are dealt to 4 players (7 cards each). Whoever holds the <strong>Double Six (6|6)</strong> must open the first round!", "Sambungkan kartu yang angkanya cocok dengan ujung kiri atau kanan rantai. Kalau nggak punya kartu yang cocok, tekan LEWAT (PASS).": "Match a card with the same number to the <strong>left or right end</strong> of the chain. No matching card? Press <strong>PASS</strong>.", "Pemain pertama yang kartunya habis menang GAPLE! Kalau ke-4 pemain LEWAT beruntun (Meja Buntu), sisa mata terkecil menang. Pemenang mendapat poin dari total sisa mata lawan!": "The first player out of cards wins <strong>GAPLE!</strong> If all 4 players PASS in a row (<strong>Blocked Table</strong>), the lowest pip total wins. The winner scores the rivals' remaining pips!", "Papan karambol tabur bedak licin khas pos ronda! Masukkan semua keping & Raja Merah ke 4 lubang sudut.": "A carrom board dusted with slick powder, straight from the night watch post! Pocket every coin &amp; the Red Queen in the 4 corner pockets.", "Atur posisi Striker di garis bawah memakai penggeser bawah.": "Set the <strong>Striker</strong> on the bottom line using the <strong>bottom slider</strong>.", "Tarik mundur dari striker lalu lepas jari buat nyentil keping ke lubang sudut!": "<strong>Pull back from the striker</strong>, then let go to flick coins into the corner pockets!", "Sapu bersih semua keping karambol sebelum waktu habis! Hati-hati Striker masuk lubang (-5 detik).": "Clear all <strong>carrom coins</strong> before <strong>time runs out!</strong> Avoid pocketing the Striker (-5s).",
        "Binatang Berhelm di level tinggi butuh 2 kali ketukan. Pukulan beruntun aktifkan BONUS POIN 2x!": "<strong>Armored Critters</strong> on higher levels take <strong>2 taps</strong>. Consecutive hits trigger <strong>2X BONUS POINTS!</strong>",
        "Lumbungmu lebih penuh dari lawan!": "Your storehouse has more seeds than your rival!",
        "Gasingmu masih berputar gagah di arena!": "Your top is still spinning strong in the arena!",
        "Refleks mantap! Semua binatang buas sukses kamu taklukin!": "Sharp reflexes! You whacked all the wild critters!",
        "Smash mantap! Kamu menguasai meja Air Hockey!": "Awesome smashes! You ruled the Air Hockey table!",
        "Mantap! Semua kaleng jatuh berantakan dari meja!": "Nice throw! All cans tumbled off the shelf!",
        "Lapak lempar gelang khas pasar malam! Kalungkan gelang ke kotak brand, botol sirup, dan hadiah emas.": "Classic night-market ring toss stall! Land rings onto brand boxes, syrup bottles, and gold prizes.",
        "Jitu banget! Hadiah pasar malam resmi jadi milikmu!": "Spot on! The night-market prizes are officially yours!",
        "Tanganmu super stabil! Botol sukses berdiri sempurna!": "Steady hands! The bottle stood upright perfectly!",
        "Lemparanmu jitu! Target poin wadah sukses kamu tembus!": "Great tosses! You beat the cup point target!",
        "Rapat sempurna! Nggak ada setitik pun warna merah tersisa!": "100% sealed! Not a single sliver of the circle left showing!",
        "Keren! Semua gelang air sukses masuk ke tiang jarum!": "Awesome! Every water ring landed onto the pegs!",
        "Jepretan gelasanmu tajam banget! Layangan lawan melayang putus!": "Razor-sharp string cut! Your rival's kite drifted away!",
        "Kenceng banget! Kamu menyentuh garis finis pertama!": "Super fast hops! You crossed the finish line first!",
        "Bidikmu tajam! Semua target bebek pasar malam sukses dirubuhin!": "Sharp aim! You knocked down every night-market duck!",
        "Sentilan jitu! Seluruh keping karambol ludes masuk lubang!": "Precision flicks! Every carrom coin is pocketed!",
        "Keren! Kamu menuntaskan tantangan ini!": "Awesome! You conquered this challenge!",
        "Keren banget!": "Awesome job!",
        "Pionmu sampai garis akhir! Pilih bidak pengganti:": "Your pawn reached the last rank! Pick a promotion piece:",
        "Strategi cemerlang! Raja lawan tak berkutik!": "Brilliant strategy! The enemy King has nowhere to move!",
        "Bintang ini kamu dapat tiap kali menang level. Makin sering menang, makin banyak bintang yang masuk ke dompet!": "You earn these stars every time you clear a level. The more you win, the more stars land in your wallet!",
        "Bintang yang udah terkumpul bisa dipakai di dalam game atau di toko buat beli fitur & koleksi seru. Bisa juga dipakai buat buka game baru lewat Mesin Gacha (9★ per mesin).": "Collected stars can be spent in-game or in shops for fun upgrades and skins, or used to unlock new games in the Gacha Machine (9★ per pull).",
        "Setiap pemain mendapat 7 kartu dari 52 kartu remi (tanpa Joker). Sisa kartu menjadi Tumpukan Kartu di tengah meja.": "Each player gets 7 cards from a 52-card deck (no Jokers). The remaining cards form the Stock Pile in the center.",
        "Tutup Remi! Poin tertinggimu mendominasi meja.": "Tutup Remi! Your top score ruled the table.",
        "Semua kartumu habis duluan di meja!": "You played all your domino cards first!",
        "Pilih bahasa dan tulis nama panggilanmu dulu yuk!": "Pick your language and enter your nickname first!",
        "Seru-seruan bareng teman sampai 4 orang di 1 layar!": "Play together with up to 4 friends on 1 screen!",
        "Mau beli dan langsung pakai skin ini?": "Unlock and equip this skin right now?",
        "Ada ide game nostalgia yang mau ditambahin?": "Have a classic childhood game idea you want us to add?",
        "Atur game atau balik ke Menu Utama Game Nostalgia.": "Adjust game settings or return to the Game Nostalgia Main Menu.",
        "Game kartu klasik Indonesia! Susun kombinasi Seri & Kembang, lalu buang kartu buat Tutup Remi.": "Classic Indonesian rummy! Form Seri sequences & Kembang sets, then discard to go out (Tutup Remi)!", "Ambil 1 kartu dari Tumpukan Kartu tertutup atau kartu Buangan di tengah meja di awal giliranmu.": "<strong>Draw 1 card</strong> from the face-down <strong>Stock Pile</strong> or the <strong>Discard</strong> pile in the center to start your turn.", "Susun kombinasi Seri (3+ kartu berurutan sejenis) atau Kembang/Set (3–4 kartu angka sama), lalu turunkan ke meja.": "<strong>Form melds</strong> of <strong>Seri</strong> (3+ suited cards in sequence) or <strong>Kembang/Set</strong> (3–4 of a kind), then lay them on the table.", "Buang 1 kartu untuk mengakhiri giliran. Habiskan kartu di tangan (Tutup Remi!) untuk meraih bonus poin terbesar!": "<strong>Discard 1 card</strong> to end your turn. Empty your hand (<strong>Tutup Remi!</strong>) for the biggest point bonus!", "Duel mobil tempur mekanis di stadion oval! Seruduk keras lawan sampai energinya habis & hancur KO!": "Mechanical battle car duel inside an oval stadium! Ram your rival until their energy hits 0% for a Smash KO!", "Tarik mundur & lepas di layar buat meluncurkan serudukan tajam ke arah lawan.": "<strong>Pull back &amp; release</strong> on screen to launch a high-speed ramming dash at your rival.", "Tekan tombol SPIN! (isi ulang cepat 3 detik) untuk putaran 360° berdaya lontar besar!": "Press <strong>SPIN!</strong> (fast <strong>3s</strong> cooldown) for a 360° whip-pivot smash with huge knockback!", "Bisa main 50 Level, Mode Endless, atau Main Bareng 2P di 1 layar!": "Play 50 Levels, Endless Waves, or <strong>2-Player Duel</strong> on one screen!", "Semua kelereng sukses kamu keluarin!": "You knocked every target marble out of the chalk ring!",
        "Semua level yang kebuka dan bintang bakal balik ke awal lagi.": "All unlocked levels and stars will be reset back to the start."};
      const GN_EN_EXACT = new Map(Object.entries({
        // menu tabs, buttons, HUD labels
        '✓ Mode Tester Aktif: Semua level terbuka!': '✓ Tester Mode on: every level is unlocked!', '✕ Mode Tester dimatikan, kembali ke progres asli.': '✕ Tester Mode off, back to your real progress.', 'TING! MELESET': 'CLINK! MISSED THE HOLE', 'LEPAS LAGI!': 'SLID OFF!', 'KEMBALI': 'BACK',
        'Koin bintang belum cukup (butuh 5 ★)!': 'Not enough star coins (need 5 ★)!', 'Koin bintang belum cukup (butuh 6 ★)!': 'Not enough star coins (need 6 ★)!', 'Koin bintang belum cukup (butuh 8 ★)!': 'Not enough star coins (need 8 ★)!', 'Aktifkan Tembakan Turbo': 'Activate Turbo Shot',
        'TOKO': 'SHOP', 'Toko': 'Shop', 'Mode Endless': 'Endless Mode', 'Tantangan Harian': 'Daily Challenge',
        'Mulai Main': 'Start', 'Mulai Main!': 'Start!', 'Mulai Tembak!': 'Start Shooting!', 'Mulai Lomba!': 'Start Race!', 'Gas Main!': "Let's Go!",
        'Mulai Main Remi': 'Play Remi', 'Mulai Main Gaple': 'Play Gaple',
        'Mode Meja Remi (52 Kartu • 7 Kartu/Pemain)': 'Remi Table Mode (52 Cards • 7 Cards/Player)', 'Mode Meja Gaple (4 Kursi • 28 Kartu)': 'Gaple Table Mode (4 Seats • 28 Cards)',
        'Toko Kartu Domino & Meja': 'Domino Cards & Table Shop', 'Toko Casing': 'Case Shop', 'Toko Kartu & Meja': 'Cards & Table Shop',
        'Toko Pion': 'Pawn Shop', 'Toko Pulpen': 'Pen Shop', 'Toko Skin': 'Skin Shop', 'Toko Papan & Bidak': 'Board & Piece Shop',
        'KAMU': 'YOU', 'Kamu': 'You', 'LAWAN': 'RIVAL', 'SKOR': 'SCORE', 'Skor': 'Score', 'Masuk': 'In', 'SERI': 'DRAW', 'SERI!': 'DRAW!',
        'BOLA': 'BALLS', 'Ronde': 'Round', 'Ronde Menang': 'Rounds Won', 'Skor Match': 'Match Score', 'Pemain': 'Player',
        'Pemain 1': 'Player 1', 'Pemain 2': 'Player 2', 'Pemain 3': 'Player 3', 'Pemain 4': 'Player 4',
        '2 Pemain': '2 Players', '3 Pemain': '3 Players', '4 Pemain': '4 Players', '1 Bot': '1 Bot', '2 Bot': '2 Bots', '3 Bot': '3 Bots',
        '2 Menang': 'First to 2', '3 Menang': 'First to 3', 'Nama Pemain': 'Player Name',
        'Jumlah Lawan Bot': 'Number of Bot Rivals', 'Jumlah Pemain Manusia': 'Number of Human Players',
        'Hadiah Masuk': 'Prizes Ringed', 'Sisa Gelang / Skor': 'Rings Left / Score', 'Sisa Keping / Best': 'Discs Left / Best',
        'KOCOK DADU!': 'ROLL DICE!', 'GILIRANMU KOCOK!': 'YOUR ROLL!', 'BOT LAGI KOCOK...': 'BOT IS ROLLING...', 'Mengocok dadu...': 'Rolling the dice...',
        'Ketuk dadu untuk mengocok': 'Tap the dice to roll', 'DAPAT 6! KOCOK LAGI!': 'GOT A 6! ROLL AGAIN!',
        'PILIH: S': 'PICK: S', '◎ PILIH: O': '◎ PICK: O', 'TARIK': 'PULL', 'MERAH': 'RED', 'Lanjut Ronde ►': 'Next Round ►', 'Ronde Berikutnya ►': 'Next Round ►',
        'Selesai ✓': 'Done ✓', 'P1 GILIRAN': 'P1 TURN', 'P2 GILIRAN': 'P2 TURN', 'P1 MENANG': 'P1 WINS', 'P2 MENANG': 'P2 WINS',
        '◄ ► GESER • ▼ TURUN • ▲ DROP • MERAH PUTAR': '◄ ► MOVE • ▼ DOWN • ▲ DROP • RED ROTATE',
        'Tarik mundur & lepas buat hantam Gasing Modern lawan sampai Burst atau tumbang!': 'Pull back & release to smash the rival battle top until it Bursts or topples!',
        'Tarik stik ke belakang lalu lepas untuk menyodok bola putih!': 'Pull the cue back, then release to strike the cue ball!',
        'Ketuk kartumu atau tekan Buka Kartu untuk adu angka!': 'Tap your cards or press Reveal Cards to compare!',
        'Pilih Pasang Kiri atau Pasang Kanan!': 'Choose Play Left or Play Right!',
        'Pilih 2–4 pemain & tulis nama tiap pemain!': 'Pick 2–4 players & enter each name!',
        'Pilih jumlah pemain & tulis nama pemain di bawah!': 'Choose the number of players & enter names below!',
        'Main Bareng Ular Tangga': 'Play Snakes & Ladders Together',
        'Menang Remi beruntun!': 'Remi win streak!', 'Menang Gaple beruntun!': 'Gaple win streak!', 'Menang beruntun vs Bot!': 'Win streak vs Bot!',
        'Putuskan lawan beruntun!': 'Cut rivals in a row!', 'Raih skor SOS tertinggi!': 'Get the highest SOS score!',
        'Pemain pertama yang kartunya habis menang': 'The first player out of cards wins',
        'Menu Utama': 'Main Menu', 'Pilih Level': 'Select Level', 'Ulangi': 'Retry', 'Main Lagi': 'Play Again', 'Level Berikutnya': 'Next Level',
        'Bagikan Hasil ke Sosial Media': 'Share Result', 'KO / Skor': 'KO / Score', 'Sisa Spin': 'Spin Left', 'Lanjutkan': 'Resume', '↺ Batal': '↺ Undo', '⇅ Putar': '⇅ Flip', '◐ Warna': '◐ Colors', '✦ Saran': '✦ Hint', 'Pilihan Warna Catur': 'Chess Colors', 'Warna Bidak Kamu (Solo)': 'Your Piece Color (Solo)', 'WARNA CATUR': 'CHESS COLORS', 'Pilih Warna & Kamera': 'Board Colors & Camera', 'Warna Main (Lawan Bot)': 'Play Side (vs Bot)', 'Sudut Kamera': 'Camera Angle', '♔ Putih': '♔ White', '♚ Hitam': '♚ Black', '⇄ Acak': '⇄ Random', '◉ Klasik': '◉ Classic', '◉ Tinggi': '◉ High', 'PROMOSI PION': 'PAWN PROMOTION', 'Pilih Bidak Baru': 'Choose New Piece', 'Pionmu sampai garis akhir! Pilih bidak pengganti:': 'Your pawn reached the last rank! Pick a promotion:', 'Menteri': 'Queen', 'Benteng': 'Rook', 'Gajah': 'Bishop', 'Kuda': 'Knight', 'Langkah': 'Moves', 'Materi': 'Material', 'Materi / Skor': 'Material / Score', 'Adu strategi catur berdua di 1 layar': 'Play chess head-to-head on 1 screen', 'Menang beruntun lawan AI makin jago!': 'Win streak against tougher AI!', 'Duel catur spesial hari ini': 'Special chess duel today',
        'ANGIN KURANG!': 'NOT ENOUGH WIND!', 'MELESET!': 'MISSED!', 'NYANGKUT!': 'SNAGGED!', 'TAHAN...': 'HOLD...', 'LAWAN MENGELUARKAN:': 'RIVAL PLAYED:',
        '✦ TARIK KOMPAK 2X!!': '✦ TEAM PULL 2X!!', '✦ TARIK KOMPAK! TENAGA 2X! ✦': '✦ TEAM PULL! 2X POWER! ✦', 'MATA TERTUTUP! GESER TONGKAT & PUKUL!': 'BLINDFOLDED! SLIDE THE STICK & SWING!',
        'FINIS': 'FINISH', 'ULUR (DINGIN)': 'RELEASE (COOL)', 'BOT DAPAT 6!': 'BOT GOT A 6!', 'Buka 6|6': 'Open 6|6',
        'FOUL! STRIKER MASUK!': 'FOUL! STRIKER POCKETED!', 'JATUH! ✦': 'FELL! ✦', 'KEBOBOLAN!': 'CONCEDED!', 'MASUK!': 'IN!',
        'NAIK TANGGA!': 'UP THE LADDER!', 'TURUN ULAR!': 'DOWN THE SNAKE!', 'NYARIS!': 'SO CLOSE!', 'PUTUS! ✕': 'CUT! ✕', 'TURUNKAN SERI / KEMBANG': 'MELD SERI / SET',
        'kartu': 'cards', 'mikir...': 'thinking...', '▲ TARIK GELASAN': '▲ PULL THE STRING', 'Buka Kartu!': 'Reveal Cards!', 'Nilai Akhir': 'Final Value',
        'Poin': 'Points', 'SODOK': 'SHOTS', 'SPINMU': 'YOUR SPIN', 'Sentil': 'Flicks', '＋1 KEPING': '+1 DISC', 'GELANG': 'RINGS', 'HADIAH': 'PRIZES',
        'NYAWA': 'LIVES', 'BERDIRI': 'STANDING', 'TEMBAKAN': 'SHOTS', 'WAKTU': 'TIME', 'TARGET': 'TARGET', 'KOMBO': 'COMBO', 'JARAK': 'DISTANCE',
        'Adu Cepat (11–20)': 'Quick Duel (11–20)', 'Kejar Angka 9 (31–40)': 'Chasing 9 (31–40)', 'Kunci Ujung (31–40)': 'Lock the Ends (31–40)',
        'Meja Pos Ronda (21–30)': 'Watch Post Table (21–30)', 'Meja Rame (21–30)': 'Busy Table (21–30)', 'Meja Santai (1–10)': 'Easy Table (1–10)',
        'Pemula Warung (1–10)': 'Warung Rookie (1–10)', 'Raja Gaple (41–50)': 'Gaple King (41–50)', 'Strategi Balak (11–20)': 'Doubles Strategy (11–20)',
        'Email kamu (opsional)': 'Your email (optional)', 'Nama kamu...': 'Your name...', 'Tulis namamu di sini...': 'Type your name here...', 'Tulis namamu...': 'Type your name...',
        'Tulis request game, ide seru, atau bug yang kamu temuin...': 'Write a game request, a fun idea, or a bug you found...',
        // results
        // Settings, Theme & Appearance, Save/Load, Confirm & Modals
        'Tampilan': 'Appearance',
        'Bar browser otomatis ikut mode terang / gelap': 'Browser bar automatically matches light / dark mode',
        'Terang': 'Light',
        'Gelap': 'Dark',
        'Otomatis': 'Auto',
        'Bentuk kartu, pola latar, font, dan efek tap ikut tema': 'Card shapes, background patterns, fonts, and tap VFX follow the theme',
        'Warna tema ini': 'Theme colors',
        'Kustom penuh': 'Full custom',
        'Balikin warna tema': 'Reset theme colors',
        'Gaya efek': 'VFX style',
        'Kalem': 'Calm',
        'Atur Tampilan': 'Adjust Layout',
        'Dadu & Tombol': 'Dice & Button',
        'Papan': 'Board',
        'Ukuran': 'Size',
        'Pilih bagian, lalu geser dengan jari untuk memindahkan.': 'Pick a part, then drag it with your finger to move it.',
        'Ganti Progress?': 'Replace Progress?',
        'Reset Progress?': 'Reset Progress?',
        'Ya, Reset': 'Yes, Reset',
        'Ya, Load': 'Yes, Load',
        'Konfirmasi': 'Confirm',
        'Nama Skin': 'Skin Name',
        'Preview Skin': 'Skin Preview',
        'Beli': 'Buy',
        'Nanti Saja': 'Not Now',
        'Siap': 'Got It',
        'Siap, Paham!': 'Got It!',
        'Lewati': 'Skip',
        'Lewati Dulu': 'Skip for Now',
        'Simpan': 'Save',
        'Simpan & Main': 'Save & Play',
        'Simpan Foto': 'Save Photo',
        'Salin Teks': 'Copy Text',
        'BAGIKAN HASIL': 'SHARE RESULT',
        'Pamerin Skormu!': 'Show Off Your Score!',
        'Dompet Bintang': 'Star Wallet',
        'Misi Harian': 'Daily Missions',
        'Permainan': 'Games',
        'Fitur': 'Features',
        'Pengaturan': 'Settings',
        'Toko & Skin': 'Shops & Skins',
        'Semua': 'All',
        'Terkunci': 'Locked',
        'TERKUNCI': 'LOCKED',
        'BUKA': 'OPEN',
        'GAME BARU!': 'NEW GAME!',
        'Tarikan gratis harian': 'Daily free pull',
        'Buka game baru pakai bintang': 'Unlock new games with stars',
        'Tester: buka semua': 'Tester: unlock all',
        'Tester: mode koleksi': 'Tester: collection mode',
        // v198: Complete bilingual coverage for buttons, settings, modals & Hub filter
        '2P / Bareng': '2P / Party',
        'Aksi': 'Action',
        'Tradisional': 'Traditional',
        'Papan & Meja': 'Board & Table',
        'Game baru segera hadir!': 'More games coming soon!',
        'Mau request game?': 'Want to request a game?',
        'Bagikan': 'Share',
        'Bagikan ke Teman (+2★ / hari)': 'Share with Friends (+2★ / day)',
        'Balik': 'Back',
        'Batal': 'Cancel',
        'Lanjut': 'Next',
        'Tutup': 'Close',
        'Ada': 'Yes',
        'Nggak': 'No',
        'Cara Main': 'How to Play',
        'Acak Mesin': 'Shuffle Machine',
        'Mesin Gacha': 'Gacha Machine',
        'Kapsul Bintang': 'Star Capsule',
        'Pegas': 'Plunger',
        'Rel Kapsul': 'Capsule Rail',
        'Saklar': 'Switch',
        'Capit': 'Claw',
        'Kirim Feedback': 'Send Feedback',
        'Feedback & Saran': 'Feedback & Suggestions',
        'Request game baru atau lapor bug langsung di sini': 'Request a new game or report a bug right here',
        'Pertanyaan yang sering ditanyain': 'Frequently asked questions',
        'Gabung Grup WA (+9★)': 'Join WA Group (+9★)',
        'Gabung Grup WA Game Nostalgia': 'Join Game Nostalgia WA Group',
        'Join Grup WA Game Nostalgia': 'Join Game Nostalgia WA Group',
        'Gabung Grup WhatsApp (+9★)': 'Join WhatsApp Group (+9★)',
        'Komunitas Game Nostalgia': 'Game Nostalgia Community',
        'Salin Link': 'Copy Link',
        'Salin Link Grup': 'Copy Group Link',
        'Salin Kode': 'Copy Code',
        'Load Kode': 'Load Code',
        'Save & Load Progress': 'Save & Load Progress',
        'Save ke file, pindahkan ke HP atau browser lain': 'Save to a file to transfer to another device or browser',
        'Tambah ke Layar Utama': 'Add to Home Screen',
        'Pasang di HP': 'Install on Phone',
        'Tema & Tampilan': 'Theme & Display',
        'Suara & Musik': 'Sound & Music',
        'Atur volume, efek suara & musik latar': 'Adjust volume, sound effects & background music',
        'Kontrol & Performa': 'Controls & Performance',
        'Getaran, garis bidik, resolusi & FPS': 'Vibration, aim line, resolution & FPS',
        'Bahasa & Data': 'Language & Data',
        'Bahasa Indonesia / English & Reset': 'Indonesian / English & Reset',
        'Otomatis (Sesuai Game)': 'Auto (Match Game)',
        'Halaman Sore': 'Afternoon Yard',
        'Pasar Malam': 'Night Market',
        'Duel Tegang': 'Tense Duel',
        'Ikuti social media kami': 'Follow our social media',
        'Traktir Pembuat Game': 'Support the Creator',
        'Traktir via Saweria': 'Tip via Saweria',
        'Dukung biar makin banyak game nostalgia seru!': 'Support us to bring even more nostalgic games!',
        'Lainnya': 'More',
        'Download PNG': 'Download PNG',
        'Tweet Skor': 'Tweet Score',
        'Buka Tema · 9★': 'Unlock Theme · 9★',
        'Dadu & Tombol': 'Dice & Controls',
        'MAIN ►': 'PLAY ►',
        'MULAI LOMBA 2P!': 'START 2P RACE!',
        'TAHAN & LEPAS UNTUK LOMPAT!': 'HOLD & RELEASE TO JUMP!',
        'SIAP!': 'READY!',
        '2P • 1 LAYAR': '2P • 1 SCREEN',
        '2–4P • 1 LAYAR': '2–4P • 1 SCREEN',
        '2–4P • 1 Layar': '2–4P • 1 Screen',
        'Duel 1 vs 1': '1 vs 1 Duel',
        'Seru Bertiga': '3-Player Fun',
        'Rame Berempat!': '4-Player Party!',
        'Kamu vs 1 Bot': 'You vs 1 Bot',
        'Kamu vs 2 Bot': 'You vs 2 Bots',
        'Kamu vs 3 Bot': 'You vs 3 Bots',
        '+ 1 Bot': '+ 1 Bot',
        '+ 2 Bot': '+ 2 Bots',
        'Mudah': 'Easy',
        'Cepat': 'Fast',
        'Panjang': 'Long',
        'Seimbang': 'Balanced',
        'Taktis': 'Tactical',
        'Menengah': 'Medium',
        'Mahir': 'Expert',
        'Akumulasi': 'Accumulate',
        'Kejar Skor': 'Score Race',
        'Ambil duluan': 'Draw first',
        'Diundi di meja': 'Random draw',
        'Buang kartu besar': 'Drop high cards',
        'Baca lewat & kunci': 'Read passes & lock',
        'Main ringan': 'Casual play',
        'Jago nembak': 'Sharp shooter',
        'Refleks kilat': 'Lightning reflexes',
        'Duel singkat': 'Quick duel',
        'Menang beruntun': 'Win streak',
        'Menang beruntun +1★': 'Win streak +1★',
        'Bertahan +3 tembakan': 'Survive +3 shots',
        'Bertahan antar ronde': 'Survive rounds',
        'Bebek emas +4 detik!': 'Golden duck +4 sec!',
        'Gelas emas +2 bola!': 'Golden cup +2 balls!',
        'Hadiah emas +2 gelang!': 'Golden prize +2 rings!',
        'Raja Merah +2 sentilan!': 'Red King +2 flicks!',
        'Runtuhkan menara +3 bola!': 'Topple tower +3 balls!',
        'Naik stage +12 detik!': 'Next stage +12 sec!',
        'Naik stage +18 detik!': 'Next stage +18 sec!',
        'Lompat sejauh mungkin!': 'Jump as far as you can!',
        'Main terus sampai rekor tertinggi!': 'Keep playing for a new high score!',
        'Main terus sampai rekor wave tertinggi!': 'Keep playing for the highest wave!',
        'Susun balok Tetris LCD jadul!': 'Stack retro LCD Tetris blocks!',
        'Harian': 'Daily',
        'Misi acak hari ini': 'Today’s random mission',
        'Misi hutan hari ini': 'Today’s forest mission',
        'Botol spesial hari ini': 'Today’s special bottle',
        'Duel gasing hari ini': 'Today’s top duel',
        'Duel langit sore ini': 'Today’s sky duel',
        'Duel meja hari ini': 'Today’s table duel',
        'Kertas petak hari ini': 'Today’s grid paper',
        'Kolam spesial hari ini': 'Today’s special pond',
        'Lomba 17-an hari ini': 'Today’s Independence Day race',
        'Meja Gaple spesial hari ini': 'Today’s special Domino table',
        'Meja Remi spesial hari ini': 'Today’s special Rummy table',
        'Meja gelas hari ini': 'Today’s cup table',
        'Papan acak hari ini': 'Today’s random board',
        'Papan bedak hari ini': 'Today’s carrom board',
        'Papan ular hari ini': 'Today’s snakes board',
        'Pola merah hari ini': 'Today’s red pattern',
        'Rak hadiah hari ini': 'Today’s prize rack',
        'Stan bebek malam ini': 'Tonight’s duck booth',
        'Tetris LCD hari ini': 'Today’s LCD Tetris',
        'Tumpukan pasar malam hari ini': 'Today’s night market stack',
        'Adu gasing barengan 1 layar (P1 Bawah vs P2 Atas)': 'Top battle on 1 screen (P1 Bottom vs P2 Top)',
        'Kocok dadu bergantian P1 vs P2 di 1 layar': 'Take turns rolling dice P1 vs P2 on 1 screen',
        'Langsung main berdua 1 papan di 1 HP/Tab': 'Play 2 players on 1 board on 1 device',
        'Main berdua di 1 layar (P1 Biru vs P2 Merah)': 'Play 2 players on 1 screen (P1 Blue vs P2 Red)',
        'Multi-touch barengan atas & bawah di 1 layar': 'Simultaneous multi-touch top & bottom on 1 screen',
        'Sisi Bawah (P1) vs Sisi Atas (P2) di 1 layar': 'Bottom (P1) vs Top (P2) on 1 screen',
        'Tulis S / O bergantian P1 vs P2 di 1 layar': 'Take turns writing S / O (P1 vs P2) on 1 screen',
        'Tester: +30★': 'Tester: +30★',

        'Privasi / Privacy': 'Privacy Policy',
        'Putar HP-mu ke posisi tegak': 'Rotate your device to portrait',
        'Game Nostalgia dirancang buat layar berdiri, biar meja dan arenanya kelihatan utuh.': 'Game Nostalgia is designed for portrait mode so tables and arenas fit cleanly.',
        'Jumlah Pemain di Meja': 'Players at the Table',
        'Bandar Ronde Pertama': 'First Round Dealer',
        'Acak Otomatis': 'Random Dealer',
        'Kamu Bandar': 'You Deal',
        'Tingkat Kesulitan Bot': 'Bot Difficulty',
        'Tingkat Kepintaran Bot': 'Bot Skill Level',
        'Format Pertandingan': 'Match Format',
        '1 Ronde': '1 Round',
        '3 Ronde': '3 Rounds',
        '80 Poin': '80 Points',
        '100 Poin': '100 Points',
        '150 Poin': '150 Points',
        '250 Poin': '250 Points',
        '2 Kursi': '2 Seats',
        '3 Kursi': '3 Seats',
        '4 Kursi': '4 Seats',
        '1 Pemain + 3 Bot': '1 Player + 3 Bots',
        'Full 4 Orang!': 'Full 4 Players!',
        'Santai': 'Casual',
        'Normal': 'Normal',
        'Jago': 'Expert',
        'Bot Santai': 'Casual Bots',
        'Bot Pintar': 'Smart Bots',
        'Bot Pro': 'Pro Bots',
        'Ukuran Papan': 'Board Size',
        'Batas Gol': 'Goal Limit',
        'Cepat (5 Gol)': 'Quick (5 Goals)',
        'Klasik (7 Gol)': 'Classic (7 Goals)',
        'Cepat (5 Lubang)': 'Quick (5 Pits)',
        'Klasik (7 Lubang)': 'Classic (7 Pits)',
        '50 biji • Ronde singkat': '50 seeds • Quick round',
        '98 biji • Aturan asli': '98 seeds • Classic rules',
        'Pilih Lawan': 'Choose Opponent',
        'Pilih Jumlah Pemain': 'Choose Number of Players',
        '1 layar berdua': '2P on 1 screen',
        'Duel 1 vs 1 (2 Pemain)': '1 vs 1 Duel (2 Players)',
        'Main Bareng 2 Pemain': '2-Player Pass & Play',
        'Main Bareng Gaple (2–4 Pemain)': 'Play Dominoes Together (2–4P)',
        'Main Bareng Remi (2–4 Pemain)': 'Play Rummy Together (2–4P)',
        'Mulai Main Air Hockey': 'Start Air Hockey',
        'Mulai Main Bebas': 'Start Free Play',
        'Menu Air Hockey': 'Air Hockey Menu',
        'Menu Congklak': 'Congklak Menu',
        'Menu Kartu Domino': 'Dominoes Menu',
        'Menu Remi': 'Rummy Menu',
        'Mode Level (50)': 'Level Mode (50)',
        'Main Bebas': 'Free Play',
        'Main Bebas / 1–4P': 'Free Play / 1–4P',
        'Main Bebas / 2P': 'Free Play / 2P',
        'Main Bebas / 2–4P': 'Free Play / 2–4P',
        'Main Sendiri': 'Solo Play',
        'Main Bareng': 'Play Together',
        'Main Sekarang': 'Play Now',
        'Ulangi Level': 'Retry Level',
        'JEDA': 'PAUSED',
        'HARIAN': 'DAILY',
        'MARATON': 'MARATHON',
        'OPER HP': 'PASS DEVICE',
        'Oper HP': 'Pass Device',
        'Buka Kartu Tangan': 'Reveal Hand Cards',
        'Ambil Kartu': 'Draw Card',
        'LEWAT (PASS)': 'PASS',
        'Pusatkan Meja': 'Center Board',
        'Pembagian Kartu': 'Card Deal',
        'Aturan Arcade': 'Arcade Rules',
        'Langkah dasar': 'Basic moves',
        'Target Mata': 'Target Pips',
        'Sisa Terendah': 'Lowest Pips',
        'Sisa Putaran': 'Spin Left',
        'Sisa Tembakan': 'Shots Left',
        'Sisa Benang / Best': 'String Left / Best',
        'Sisa Bola / Wave': 'Balls Left / Wave',
        'Sisa Nyawa / Best': 'Lives Left / Best',
        'Sisa Waktu / Stage': 'Time Left / Stage',
        'Sisa / Best': 'Left / Best',
        'Target / Best': 'Target / Best',
        'Waktu / Best': 'Time / Best',
        'Peringkat / Jarak': 'Rank / Distance',
        'Total Menang': 'Total Wins',
        'Menang / Main': 'Wins / Played',
        'Rekor Streak': 'Best Streak',
        'Skor Tertinggi': 'High Score',
        'Skor Akhir': 'Final Score',
        'Skor Ronde': 'Round Score',
        'Cakupan': 'Coverage',
        'Terkumpul': 'Collected',
        'Tertutup': 'Covered',
        'Botol Berdiri': 'Bottles Stood',
        'Kaleng Jatuh': 'Cans Knocked',
        'Gelang Masuk': 'Rings Landed',
        'Bola Masuk': 'Balls In',
        'Keping Masuk': 'Coins Pocketed',
        'Keping': 'Discs',
        'Gelang': 'Rings',
        'Kaleng': 'Cans',
        'Bola': 'Balls',
        'Waktu': 'Time',
        'Jarak': 'Distance',
        'Posisi': 'Rank',
        'Putaran': 'Spin',
        'Berdiri': 'Standing',
        'Kesempatan': 'Chances',
        'Bidik': 'Aim',
        'Power': 'Power',
        'Shots': 'Shots',
        'Status': 'Status',
        'Hadiah': 'Prizes',
        'Lawan': 'Rivals',
        'P2 / BOT': 'P2 / BOT',
        'SPIN P1': 'P1 SPIN',
        'GILIRANMU': 'YOUR TURN',
        'MEMUTAR': 'SPINNING',
        'ULUR': 'RELEASE',
        'GESER': 'SLIDE',
        'GESER ↔': 'SLIDE ↔',
        'GESER ↕': 'SLIDE ↕',
        'TAHAN & LEPAS UNTUK LOMPAT!': 'HOLD & RELEASE TO HOP!',
        'POMPA KIRI / KANAN': 'PUMP LEFT / RIGHT',
        '◀ Pasang Kiri': '◀ Play Left',
        'Pasang Kanan ▶': 'Play Right ▶',
        '◄ Sebelumnya': '◄ Previous',
        'Lanjut ►': 'Next ►',
        'Tarik Lagi': 'Spin Again',
        '✓ EKSTRA DIPAKAI': '✓ EXTRA USED',
        'Gagal memuat modul game, coba lagi.': 'Failed to load game module, please try again.',
        '＋1 Keping ekstra berhasil dibeli!': '+1 Extra disc purchased!',
        'Gambar kartu skor tersimpan (PNG)!': 'Score card saved (PNG)!',
        'Teks skor disalin ke clipboard!': 'Score text copied to clipboard!',
        'Kartu tersimpan & teks disalin! Membuka Instagram...': 'Card saved & text copied! Opening Instagram...',
        'Kartu tersimpan & teks disalin! Membuka TikTok...': 'Card saved & text copied! Opening TikTok...',
        'Nama pemain dikosongkan': 'Player name cleared',
        'Koin bintang belum cukup (butuh 6 ★)!': 'Not enough star coins (need 6 ★)!',
        // In-game Canvas Popups & VFX across all 24 games
        'LOMPAT PAS! ✦': 'PERFECT HOP! ✦',
        'KEKENCENGAN!': 'OVERCHARGED!',
        'ADUH! JATUH!': 'OOPS! TUMBLED!',
        'LUMPUR!': 'MUD!',
        'EMAS MASUK! ★': 'GOLD RING IN! ★',
        'P1 TUMBANG!': 'P1 TOPPLED!',
        'SPIN FINISH!': 'SPIN FINISH!',
        'BURST FINISH!!': 'BURST FINISH!!',
        'BURST!!': 'BURST!!',
        'HANTAM!': 'SMASH!',
        'KENA HIT!': 'DIRECT HIT!',
        'P1: KO': 'P1: KO',
        'P2: KO': 'P2: KO',
        'BURST!': 'BURST!',
        'KO!': 'KO!',
        'FOUL! BOLA PUTIH!': 'FOUL! CUE BALL!',
        'BOLA 8 MASUK!': '8-BALL IN!',
        '-3s BOM! ✦': '-3s BOMB! ✦',
        'CRACK!': 'CRACK!',
        'GOL LAWAN!': 'RIVAL GOAL!',
        'GOOOL! ▲': 'GOOOAL! ▲',
        'GOOOL!!': 'GOOOAL!!',
        'P1 GOOOL! ★': 'P1 GOOAL! ★',
        'P2 GOOOL! ★': 'P2 GOOAL! ★',
        'P1 GOOOL!!': 'P1 GOOAL!!',
        'P2 GOOOL!!': 'P2 GOOAL!!',
        'DUAR! ✦': 'BOOM! ✦',
        '+1 BOLA EMAS! ★': '+1 GOLD BALL! ★',
        '+2 GELANG EMAS! ★': '+2 GOLD RINGS! ★',
        'RING OUT! ✦': 'RING OUT! ✦',
        'JATUH! KO!': 'TOPPLED! KO!',
        'RING OUT!!': 'RING OUT!!',
        'KO!!': 'KO!!',
        'KELUAR!': 'OUT!',
        'ROBOH!': 'TOPPLED!',
        'KCLANG!!': 'CLANG!!',
        'CRUSH! ✦': 'CRUSH! ✦',
        'BENTUR! ✦': 'CLASH! ✦',
        'KCLANG!': 'CLANG!',
        'KLING!': 'CLINK!',
        'RAJA MERAH!': 'RED QUEEN!',
        'JEBAKAN! -3s ✕': 'DECOY! -3s ✕',
        'TERTUTUP!': 'COVERED!',
        'TERTUTUP 100%! ★': '100% COVERED! ★',
        'PUTUS!!': 'SNAPPED!!',
        'BENANGMU PUTUS! ✦': 'YOUR STRING SNAPPED! ✦',
        'KENA ULAR!': 'SNAKE BITE!',
        'BOT DULUAN!': 'BOT FIRST!',
        'BOT UNGGUL!': 'BOT WINS!',
        'SERI! LULUS': 'DRAW! CLEARED',
        'TIPIS! LULUS': 'CLOSE! CLEARED',
        'WAKTU HABIS • TIPIS!': "TIME'S UP • CLOSE!",
        'WAKTU HABIS! MENANG!': "TIME'S UP! YOU WIN!",
        'WAKTU HABIS!': "TIME'S UP!",
        'WAKTU HABIS': "TIME'S UP",
        'BALOK PENUH!': 'STACK FULL!',
        'BERSIH!': 'CLEAR!',
        'BALAK!': 'DOUBLE!',

        'MASUK SEMUA!': 'ALL RINGS IN!',
        'ADU KUAT!!': 'POWER CLASH!!',
        'WAKTU HABIS! MENANG SPIN!': "TIME'S UP! SPIN WIN!",
        'BERDIRI TEGAK! ★': 'STANDING TALL! ★',
        'TERKAIT! ANGKAT PELAN!': 'HOOKED! LIFT SLOWLY!',
        'LEPAS! TERLALU MIRING!': 'SLIPPED! TOO TILTED!',
        'TERLALU CEPAT / MIRING!': 'TOO FAST / TILTED!',
        'GAGAL': 'MISSED',
        '3 nyawa • +1★ tiap 3 botol': '3 lives • +1★ every 3 bottles',
        '3 nyawa • +1★ tiap 3 pola': '3 lives • +1★ every 3 patterns',
        'SKOR 2x': '2X SCORE',
        '3× posisi sama (Remis)': 'Threefold repetition (Draw)',
        'Aturan 50 langkah (Remis)': '50-move rule (Draw)',
        'Materi nggak cukup (Remis)': 'Insufficient material (Draw)',
        'Pat, Raja tak bisa melangkah (Remis)': 'Stalemate, King has no legal moves (Draw)',
        'Waktu habis! Dinilai dari keunggulan materi bidak.': "Time's up! Judged by piece material advantage.",
        'KENA SKAKMAT!': 'CHECKMATED!',
        'SKAKMAT! MENANG!': 'CHECKMATE! YOU WIN!',
        'Skakmat!': 'Checkmate!',
        'Berlaku di permainan berikutnya / ulangi!': 'Applies on next game / retry!',
        'Rekor': 'Best',
        'Buka Bebas': 'Free Open',
        'Pasang di Meja': 'Play to Table',
        'Menang Best of 3 di meja Pos Ronda': 'Win Best of 3 at the Watch Post table',
        'Menang Best of 3 melawan 3 Bot': 'Win Best of 3 against 3 Bots',
        'Menang Best of 5 melawan 3 Bot Mahir': 'Win Best of 5 against 3 Expert Bots',
        'Menangin 1 ronde Gaple lawan 3 Bot Santai': 'Win 1 Gaple round against 3 Casual Bots',
        'Menangin ronde dengan sisa mata maksimal 8': 'Win the round with at most 8 pips left',
        'SELESAI': 'FINISHED',
        'HABIS GELANG': 'OUT OF RINGS',
        'HABIS GELANG!': 'OUT OF RINGS!',
        'HABIS BOLA': 'OUT OF BALLS',
        'HABIS BOLA!': 'OUT OF BALLS!',
        'BOLA HABIS': 'OUT OF BALLS',
        'BOLA HABIS!': 'OUT OF BALLS!',
        'Speed 3–4 (Cepat)': 'Speed 3–4 (Fast)',
        'Tumpukan Awal': 'Starting Stack',
        'SISA': 'LEFT',
        'Atas': 'Top',
        'Bawah': 'Bottom',
        'Kiri': 'Left',
        'Kanan': 'Right',
        'P1 (Bawah)': 'P1 (Bottom)',
        'Masuk 3 besar! Level kebuka.': 'Top 3 finish! Level cleared.',
        'Waktu habis! Sentil lebih cepat dan manfaatkan pantulan beruntun.': "Time's up! Flick faster and chain bank shots.",
        'BENANG PUTUS!': 'STRING SNAPPED!',
        'WAKTU HABIS! KAMU UNGGUL!': "TIME'S UP! YOU LEAD!",
        '1. Pembagian Kartu': '1. Card Deal',
        '2 Tumpukan Utama di Meja': '2 Main Piles on Table',
        '2. Tumpukan & Kartu Buangan': '2. Stock & Discard Piles',
        '3. Menyusun SERI (Urutan)': '3. Building a SERI (Sequence)',
        '3–4 Kartu Sama Angka': '3–4 Cards of Same Rank',
        '5. Wajib SERI Dulu Sebelum Kembang': '5. Mandatory SERI Before Kembang',
        '52 Kartu • 7 Kartu / Pemain': '52 Cards • 7 Cards / Player',
        '6. Ambil 3 Kartu Buangan Teratas': '6. Drawing Top 3 Discard Cards',
        '7 Kartu': '7 Cards',
        '7. Tidak Bisa Menambah Kartu ke Kombinasi': '7. No Laying Off Onto Existing Melds',
        '8. Buang Kartu & Tutup Remi': '8. Discarding & Closing (Tutup Remi)',
        '9. Perhitungan Skor & Bonus': '9. Scoring & Closing Bonus',
        'AMBIL': 'DRAW',
        'As Tidak Boleh Masuk Seri!': 'Aces Cannot Be Used in a Seri!',
        'Bonus Tutup: +50 / +100 / +150': 'Closing Bonus: +50 / +100 / +150',
        'Buang #3': 'Discard #3',
        'Buang 1 ★': 'Discard 1 ★',
        'Langsung Turun + Sisa 1 Kartu Buang': 'Immediate Meld + 1 Card Left to Discard',
        'Menang skor 1 ronde melawan 1 Bot': 'Win 1 round on points against 1 Bot',
        'Menangin tiap ronde tanpa kalah!': 'Win every round without losing!',
        'Seri Dulu → Baru Kembang': 'Seri First → Then Kembang',
        'Seri ✓': 'Seri ✓',
        'Tanpa Sistem Sambung Kartu (No Lay-Off)': 'No Lay-Off System',
        'Tutup Remi 1 kali buat menangin meja!': 'Close with Tutup Remi once to win the table!',
        'Tutup Remi melawan 2 Bot Jago!': 'Close with Tutup Remi against 2 Expert Bots!',
        'Unggul total poin dalam 2 ronde vs 2 Bot': 'Lead total points over 2 rounds vs 2 Bots',
        'Unggul total poin di meja 4 pemain (2 ronde)': 'Lead total points at a 4-player table (2 rounds)',
        'Wajib Ada 1 Kartu Penutup!': 'Must Keep 1 Final Closing Card!',
        'Selesai': 'Done',
        'Reset': 'Reset',
        'bola': 'ball',
        'berat': 'heavy',
        'petasan': 'firecracker',
        'emas +1 bola': 'gold +1 ball',
        'rak bergeser': 'moving shelf',
        'PUTARAN P1': 'P1 SPIN',
        'Segera Hadir': 'Coming Soon',
        'Request yuk!': 'Request game!',
        'More Games Coming Soon': 'More Games Coming Soon',
        'LEWAT': 'PASS',
        'LEWAT!': 'PASS!',
        'TUTUP REMI!!': 'TUTUP REMI!!',
        'TUMPUKAN HABIS!': 'STOCK EMPTY!',
        'SKAK!': 'CHECK!',
        'SKAKMAT!': 'CHECKMATE!',
        'REMIS! SERI!': 'STALEMATE! DRAW!',
        'BERDIRI TEGAK!': 'STANDING TALL!',
        'BERDIRI!': 'STANDING!',
        'BERSIH SEMUA!': 'ALL CLEARED!',
        'DAPAT HADIAH!': 'PRIZE WON!',
        'JITU BANGET!': 'BULLSEYE!',
        'PLUNG! MENANG!': 'SPLASH! YOU WIN!',
        'PUTUS! MENANG!': 'SNAPPED! YOU WIN!',
        'RUNTUH SEMUA!': 'ALL TOPPLED!',
        '✦ ADU GELASAN!': '✦ STRING CLASH!',
        '✦ Efek Visual Eksklusif': '✦ Exclusive Visual FX',
        'Maraton Karung': 'Sack Marathon',
        'Galeri Endless': 'Endless Gallery',
        'Langit Endless': 'Endless Sky',
        'Mancing Endless': 'Endless Fishing',
        'Lapak Endless': 'Endless Stall',
        'Endless Tutup': 'Endless Cover',
        'Endless Gelang': 'Endless Rings',
        'Endless Dirikan': 'Endless Bottle',
        'Endless Balap': 'Endless Race',
        'Endless SOS': 'Endless SOS',
        'Endless Streak': 'Endless Streak',
        'Endless 9999': 'Endless 9999',
        'Meja Endless': 'Endless Table',
        'Arena Endless': 'Endless Arena',
        'Arcade Endless': 'Arcade Endless',
        'Pasar Malam Endless': 'Night Market Endless',
        'Lingkaran Klasik (1–10)': 'Classic Circles (1–10)',
        'Lingkaran Foil (11–20)': 'Foil Starbursts (11–20)',
        'Lingkaran Putar (31–40)': 'Spinning Circles (31–40)',
        'Master Pasar Malam (41–50)': 'Night Market Master (41–50)',
        'Strategi Seri (11–20)': 'Sequence Tactics (11–20)',
        'Taktik Kembang (31–40)': 'Set Mastery (31–40)',
        'Master Remi (41–50)': 'Remi Master (41–50)',
        'Menang!': 'You Win!',
        'MENANG!': 'YOU WIN!',
        'Toko Bet': 'Paddle Shop',
        'Toko Raket': 'Racket Shop',
        'SERVIS MASUK! ★': 'ACE SERVE! ★',
        'SERVIS LAWAN MASUK!': 'RIVAL ACE!',
        'SERVIS LAWAN KELUAR! ★': 'RIVAL SERVE FAULT! ★',
        'SERVIS KELUAR / PENDEK!': 'SERVICE FAULT!',
        'SHUTTLE MASUK! ★': 'SHUTTLE IN! ★',
        'MASUK LAPANGAN!': 'SHUTTLE IN!',
        'LAWAN OUT! ★': 'RIVAL OUT! ★',
        'SHUTTLE OUT!': 'SHUTTLE OUT!',
        'POIN UNTUKMU! ★': 'YOUR POINT! ★',
        'POIN LAWAN!': 'RIVAL POINT!',
        'BOLA KELUAR MEJA!': 'OUT OF BOUNDS!',
        'LAWAN KELUAR MEJA! ★': 'RIVAL OUT OF BOUNDS! ★',
        'POIN! MANTUL 2x!': 'POINT! DOUBLE BOUNCE!',
        'MANTUL 2x!': 'DOUBLE BOUNCE!',
        'KALAH': 'LOST', 'KALAH!': 'YOU LOST!', 'SELESAI!': 'FINISHED!', 'HASIL SERI!': "IT'S A DRAW!",
        'BURST FINISH! MENANG!': 'BURST FINISH! YOU WIN!', 'SPIN FINISH! MENANG!': 'SPIN FINISH! YOU WIN!',
        'BURST FINISH! P1 MENANG!': 'BURST FINISH! P1 WINS!', 'BURST FINISH! P2 MENANG!': 'BURST FINISH! P2 WINS!',
        'PEMAIN 1 MENANG!': 'PLAYER 1 WINS!', 'PEMAIN 2 MENANG!': 'PLAYER 2 WINS!', 'SERI! DUA-DUANYA TUMBANG!': 'DRAW! BOTH TOPPLED!',
        'GASINGMU PECAH (BURST)!': 'YOUR TOP BURST!', 'GASING MODERN TUMBANG!': 'YOUR TOP TOPPLED!',
        'MENANG SOS!': 'SOS WIN!', 'KOTAK 100! MENANG!': 'SQUARE 100! YOU WIN!', 'GAPLE! MENANG!': 'GAPLE! YOU WIN!',
        'MEJA BERSIH! MENANG!': 'TABLE CLEARED! YOU WIN!', 'MEJA BUNTU: SERI!': 'BLOCKED TABLE: DRAW!',
        'BOLA 8 MASUK!': '8-BALL IN!', 'FOUL! BOLA PUTIH!': 'FOUL! CUE BALL!', 'FOUL! -5 DETIK!': 'FOUL! -5 SEC!', 'Sisa Waktu / Best': 'Time Left / Best', 'Sodokanmu mantap! Semua 15 bola sukses masuk lubang!': 'Great shooting! All 15 balls are pocketed!',
        'Dua gasing modern jatuh barengan. Ayo tanding ulang!': 'Both battle tops fell together. Rematch!',
        'Dua gasing tumbang barengan. Hantam lebih kencang sebelum putaranmu habis!': 'Both tops toppled together. Hit harder before your spin runs out!',
        'Gasing Modern Pemain 1 sukses menghancurkan lawan di stadion!': "Player 1's battle top crushed the rival in the stadium!",
        'Gasing Modern Pemain 2 mendominasi stadion!': "Player 2's battle top ruled the stadium!",
        'Gasing Pemain 1 (Bawah) bertahan di arena!': "Player 1's top (Bottom) stayed in the arena!",
        'Gasing Pemain 2 (Atas) menjatuhkan lawan!': "Player 2's top (Top) knocked the rival down!",
        'Gokil! Benturan kerasmu bikin Gasing Modern lawan pecah berkeping-keping!': 'Wild! Your hard hit smashed the rival top to pieces!',
        'Keren! Gasing Modern lawan kehilangan putaran dan jatuh!': 'Nice! The rival top lost its spin and fell!',
        'Putaranmu habis duluan! Coba hantam lebih kencang!': 'Your spin ran out first! Try hitting harder!',
        'Keren! Kamu sukses meraih angka 9 murni!': 'Nice! You got a pure 9!', 'Kesempatan habis sebelum mendapat angka 9.': 'Out of chances before getting a 9.',
        'Hoki banget! Kamu duluan sampai kotak 100!': 'So lucky! You reached square 100 first!', 'Waduh, Bot duluan sampai 100! Kocok lagi yuk!': 'Oops, the Bot reached 100 first! Roll again!',
        'Jagoan buku tulis! Coretan SOS kamu lebih banyak!': 'Notebook champ! You made more SOS lines!',
        'Bot unggul kali ini! Hati-hati jangan memancing huruf O!': 'The Bot wins this time! Careful not to set up an O!',
        'Lawan lebih beruntung hari ini. Coba lagi!': 'Your rival got luckier today. Try again!', 'Lawan unggul lebih dulu. Coba lagi ya!': 'Your rival got there first. Try again!',
        'Sodokanmu mantap! Semua bola sukses masuk lubang!': 'Great shooting! Every ball is pocketed!',
        'Koin bintang ini bisa kamu kumpulin tiap kali kamu menang game. Makin sering menang, makin banyak koin yang masuk ke dompet!': 'You collect these star coins every time you win a game. The more you win, the more coins land in your wallet!'
      }));
      const GN_EN_RX = [

        [/^Pemain (\d+) \((Atas|Bawah|Kiri|Kanan|Top|Bottom|Left|Right)\)$/, (m, n, s) => `Player ${n} (${({Atas:'Top',Bawah:'Bottom',Kiri:'Left',Kanan:'Right'})[s] || s})`],
        [/^(.+) \((Atas|Bawah|Kiri|Kanan)\)$/, (m, nm, s) => `${nm} (${({Atas:'Top',Bawah:'Bottom',Kiri:'Left',Kanan:'Right'})[s] || s})`],
        [/^Foul! Giliran P(\d+) \((Atas|Bawah|Kiri|Kanan|Top|Bottom|Left|Right)\)!$/, (m, p, s) => `Foul! P${p}'s turn (${({Atas:'Top',Bawah:'Bottom',Kiri:'Left',Kanan:'Right'})[s] || s})!`],
        [/^Giliran P(\d+) \((Atas|Bawah|Kiri|Kanan|Top|Bottom|Left|Right)\)!$/, (m, p, s) => `P${p}'s turn (${({Atas:'Top',Bawah:'Bottom',Kiri:'Left',Kanan:'Right'})[s] || s})!`],
        [/^Giliran (.+)!$/, "$1's turn!"],
        [/^(.+) Masuk! Bonus jalan lagi!$/, '$1 scored! Bonus turn!'],
        [/^Level lulus! Kamu memasukkan ([\d.,]+)% keping\. Coba lagi buat bintang lebih banyak!$/, 'Level cleared! You pocketed $1% of the coins. Try again for more stars!'],
        [/^Level lulus! Kamu dapat ([\d.,]+)% kelereng\. Coba lagi buat 3 bintang!$/, 'Level cleared! You collected $1% of the marbles. Try again for 3 stars!'],
        [/^Level lulus! ([\d.,]+)% gelang berhasil masuk\. Coba lagi buat bintang lebih banyak!$/, 'Level cleared! You hooked $1% of the rings. Try again for more stars!'],
        [/^Level lulus! \((.+?) botol berdiri\)\. Coba lagi buat 3 bintang!$/, 'Level cleared! ($1 bottles stood). Try again for 3 stars!'],
        [/^Level lulus! Kamu menjatuhkan (.+?) lawan \(([\d.,]+)%\)\. Coba lagi buat 3 bintang!$/, 'Level cleared! You knocked out $1 rivals ($2%). Try again for 3 stars!'],
        [/^Level lulus! Kamu mencapai ([\d.,]+)% target hadiah\. Coba lagi buat bintang lebih banyak!$/, 'Level cleared! You reached $1% of the prize goal. Try again for more stars!'],
        [/^Level lulus! ([\d.,]+)% kaleng berhasil dijatuhkan\. Coba lagi buat bintang lebih banyak!$/, 'Level cleared! You knocked down $1% of the cans. Try again for more stars!'],
        [/^Level lulus! Progres duel ([\d.,]+)% \((.+?) putus\)\. Coba lagi buat 3 bintang!$/, 'Level cleared! $1% duel progress ($2 cut). Try again for 3 stars!'],
        [/^Level lulus! Kamu menutupi ([\d.,]+)% lingkaran\. Tutup 100% buat 3 bintang!$/, 'Level cleared! You covered $1% of the circle. Cover 100% for 3 stars!'],
        [/^Level lulus! Kamu mencapai ([\d.,]+)% target poin\. Coba lagi buat bintang lebih banyak!$/, 'Level cleared! You reached $1% of the score goal. Try again for more stars!'],

        [/^Stage (\d+)! \+18 Detik & \+1 ★ Bonus!$/, 'Stage $1! +18 Sec & +1 ★ Bonus!'],
        [/^STAGE (\d+)! \+12 Detik & \+1 ★ Bonus!$/, 'STAGE $1! +12 Sec & +1 ★ Bonus!'],
        [/^Rekor Stage (\d+)$/, 'Best Stage $1'],
        [/^Rekor Wave (\d+)$/, 'Best Wave $1'],
        [/^Rekor (\d+) biji$/, 'Best $1 seeds'],
        [/^Rekor (\d+) KO$/, 'Best $1 KOs'],
        [/^Rekor (\d+) poin$/, 'Best $1 pts'],
        [/^Rekor (\d+) kaleng$/, 'Best $1 cans'],
        [/^Rekor Wave: (\d+) • Rekor Kelereng: (\d+)$/, 'Best Wave: $1 • Best Marbles: $2'],
        [/^Total (\d+) menang$/, '$1 total wins'],
        [/^(\d+) Bola$/, '$1 Balls'],
        [/^1 vs 1: (.+) \(Bawah\) & (.+) \(Atas\) tarik barengan buat adu Burst!$/, '1 vs 1: $1 (Bottom) & $2 (Top) pull together for a Burst clash!'],
        [/^(.+) Menang dalam (\d+) langkah!$/, '$1 Won in $2 moves!'],
        [/^SKAKMAT! Streak (\d+), Lawan berikutnya!$/, 'CHECKMATE! Streak $1, Next rival!'],
        [/^Lawan Berikutnya \(Streak (\d+)\)$/, 'Next Rival (Streak $1)'],
        [/^Wave (\d+)! \+38% Putaran & \+1 ★ Bonus!$/, 'Wave $1! +38% Spin & +1 ★ Bonus!'],
        [/^Wave (\d+)! \+38% Putaran Bonus!$/, 'Wave $1! +38% Spin Bonus!'],
        [/^Wave (\d+)! \+4 Gelang & \+1 ★ Bonus!$/, 'Wave $1! +4 Rings & +1 ★ Bonus!'],
        [/^Wave (\d+)! Rak Hadiah Baru \+4 Gelang!$/, 'Wave $1! New Prize Rack +4 Rings!'],
        [/^Wave (\d+)! \+3 Bola & \+1 ★ Bonus!$/, 'Wave $1! +3 Balls & +1 ★ Bonus!'],
        [/^Wave (\d+)! \+3 Bola Bonus!$/, 'Wave $1! +3 Balls Bonus!'],
        [/^Wave (\d+)! \+5 Bola & \+1 ★ Bonus!$/, 'Wave $1! +5 Balls & +1 ★ Bonus!'],
        [/^Wave (\d+)! \+5 Bola Bonus!$/, 'Wave $1! +5 Balls Bonus!'],
        [/^Wave (\d+)! \+4 Tembak & \+12 Detik!$/, 'Wave $1! +4 Shots & +12 Sec!'],
        [/^Wave (\d+)! \+4 Tembak, \+12d & \+1 ★!$/, 'Wave $1! +4 Shots, +12s & +1 ★!'],
        [/^MAIN BARENG \((\d+)P\)$/, 'PARTY PLAY ($1P)'],
        [/^SERI \((.+)\)!$/, 'DRAW ($1)!'],
        [/^GILIRAN (.+) \((Merah|Biru|Hijau|Kuning|Red|Blue|Green|Yellow)\)$/, (m, nm, col) => `${nm}'S TURN (${({Merah:'Red',Biru:'Blue',Hijau:'Green',Kuning:'Yellow'})[col] || col})`],
        [/^Tumpukan \((\d+)\)$/, 'Stock ($1)'],
        [/^Buang (.+)$/, 'Discard $1'],
        [/^Buka Kartu (.+)$/, "Reveal $1's Cards"],
        [/^Sisa (\d+) mata • $/, '$1 pips left • '],
        [/^✓ Siap ambil (.+) → (SERI|KEMBANG) \(\+(\d+)\)(.*)$/, (m, c, tp, pts, rest) => `✓ Ready to draw ${c} → ${tp} (+${pts})${rest ? rest.replace(/\(\+(\d+) kartu di atasnya masuk tangan\)/, '(+$1 cards above added to hand)') : ''}`],
        [/^MANTAP x(\d+)! ▲$/, 'AWESOME x$1! ▲'],
        [/^EMAS! \+(\d+) ★$/, 'GOLD! +$1 ★'],
        [/^POIN 2x! \+(\d+)$/, '2X POINTS! +$1'],
        [/^JACKPOT! \+(\d+) \(\+2 BOLA\)$/, 'JACKPOT! +$1 (+2 BALLS)'],
        [/^JACKPOT! \+(\d+)$/, 'JACKPOT! +$1'],
        [/^PANTUL EMAS! \+(\d+) ★$/, 'GOLD BOUNCE! +$1 ★'],
        [/^PANTUL PLUNG! \+(\d+)$/, 'BOUNCE IN! +$1'],
        [/^PLUNG! \+(\d+)$/, 'SPLASH IN! +$1'],
        [/^MASIH ADA ([\d.,]+)% TERBUKA!$/, '$1% STILL UNCOVERED!'],
        [/^JUARA (\d+)!$/, 'PLACE #$1!'],
        [/^FINIS KE-(\d+)$/, 'FINISHED #$1'],
        [/^(\d+) Lingkaran Tertutup! \+1 ★ Bonus!$/, '$1 Circles Covered! +1 ★ Bonus!'],
        [/^(\d+) Botol Berdiri! \+1 ★ Bonus!$/, '$1 Bottles Stood! +1 ★ Bonus!'],
        [/^(\d+) Layangan Putus! \+1 ★ Bonus!$/, '$1 Kites Cut! +1 ★ Bonus!'],
        [/^Nama disimpan: (.+)$/, 'Name saved: $1'],
        [/^(\d+) Permainan$/, '$1 Games'],
        [/^(\d+) PERMAINAN$/, '$1 GAMES'],
        [/^★ (\d+) \/ (\d+) Bintang$/, '★ $1 / $2 Stars'],
        [/^Bintangmu: (\d+) ★$/, 'Your Stars: $1 ★'],
        [/^Harga: (\d+) ★$/, 'Price: $1 ★'],
        [/^Best W(\d+)$/, 'Best W$1'],
        [/^Best (\d+)m$/, 'Best $1m'],
        [/^Level (\d+) • (\d+) Gol$/, 'Level $1 • $2 Goals'],
        [/^Level (\d+): (.+)$/, (m, n, d) => `Level ${n}: ${gnEnTr(d) || d}`],
        [/^BURST! (.+) MENANG!$/, 'BURST! $1 WINS!'],
        [/^(.+) JUARA!$/, '$1 WINS!'],
        [/^(.+) JUARA$/, '$1 WINS'],
        [/^(.+) LEWAT$/, '$1 PASS'],
        [/^(.+): (.+)$/, '$1: $2'],
        [/^Pasang (\d+)\|(\d+)$/, 'Play $1|$2'],
        [/^Balak (Kosong|Satu|Dua|Tiga|Empat|Lima|Enam) \((\d+)\|(\d+)\)$/, (m, w, a, b) => `Double ${({Kosong:'Blank',Satu:'One',Dua:'Two',Tiga:'Three',Empat:'Four',Lima:'Five',Enam:'Six'})[w] || w} (${a}|${b})`],
        [/^Ronde pertama wajib dibuka dengan Balak Enam \(6\|6\)!$/, 'First round must open with Double Six (6|6)!'],
        [/^Kartu (\d+)\|(\d+) nggak cocok dengan ujung kiri \((\d+)\)!$/, 'Card $1|$2 does not match left end ($3)!'],
        [/^Kartu (\d+)\|(\d+) nggak cocok dengan ujung kanan \((\d+)\)!$/, 'Card $1|$2 does not match right end ($3)!'],
        [/^Kartu ini nggak cocok dengan ujung kiri atau kanan!$/, 'This card does not match either end!'],
        [/^Masih ada kartu yang bisa dipasang!$/, 'You still have a playable card!'],
        [/^Sisa mata terendah \((\d+)\) dimiliki lebih dari 1 pemain$/, 'Lowest pip count ($1) is tied by multiple players'],
        [/^Gaple Streak (\d+)! Bonus \+1 ★$/, 'Gaple Streak $1! +1 ★ Bonus'],
        [/^Streak berhenti di (\d+) kemenangan Gaple!$/, 'Streak ended at $1 Gaple wins!'],
        [/^Menang, tapi sisa matamu \((\d+)\) melebihi batas (\d+)!$/, 'Round won, but your remaining pips ($1) exceed the limit of $2!'],
        [/^(.+) buka Balak 6\|6$/, '$1 opens Double 6|6'],
        [/^(.+) buka ronde (\d+)$/, '$1 opens round $2'],
        [/^Buka 6\|6$/, 'Open 6|6'],
        [/^Buka Bebas$/, 'Free Open'],
        [/^Kombinasi pertama wajib berupa SERI!$/, 'Your first meld must be a SERI (sequence)!'],
        [/^Kartu As tidak boleh dipakai dalam Seri!$/, 'Aces cannot be used in a Seri!'],
        [/^10-J-Q tidak sah! Seri gambar hanya J-Q-K\.$/, '10-J-Q is invalid! Face sequences are J-Q-K only.'],
        [/^Pilih 3\+ kartu Seri sesama jenis atau 3–4 kartu Kembang sama angka\.$/, 'Select 3+ suited cards in sequence (Seri) or 3–4 of a kind (Kembang).'],
        [/^Ambil & Turunkan (SERI|KEMBANG) \(\+(\d+)\)$/, 'Draw & Meld $1 (+$2)'],
        [/^Ambil Tumpukan \((\d+)\)$/, 'Draw Stock ($1)'],
        [/^Tumpukan Habis • Akhiri Ronde$/, 'Stock Empty • End Round'],
        [/^Turunkan (SERI|KEMBANG) \(\+(\d+) poin\)$/, 'Meld $1 (+$2 pts)'],
        [/^Batal Pilih$/, 'Deselect'],
        [/^TUTUP REMI! \(\+(\d+) Bonus\)$/, 'TUTUP REMI! (+$1 Bonus)'],
        [/^Buang (.+)$/, 'Discard $1'],
        [/^Bandar Ronde (\d+): (.+)$/, 'Round $1 Dealer: $2'],
        [/^Ambil kartu dari Tumpukan atau Kartu Buangan$/, 'Draw a card from the Stock or Discard pile'],
        [/^Tumpukan habis! Ambil Kartu Buangan yang sah atau akhiri ronde$/, 'Stock empty! Take a valid Discard or end the round'],
        [/^(.+) sedang berpikir\.\.\.$/, '$1 is thinking...'],
        [/^Susun Seri\/Kembang lalu buang 1 kartu$/, 'Build a Seri/Kembang meld, then discard 1 card'],
        [/^(SERI|KEMBANG)! \+(\d+)$/, '$1! +$2'],
        [/^(.+) ambil (.+) → (SERI|KEMBANG)!(.*)$/, '$1 drew $2 → $3!$4'],
        [/^Pilih minimal 3 kartu untuk diturunkan!$/, 'Select at least 3 cards to meld!'],
        [/^Harus tersisa minimal 1 kartu di tangan untuk dibuang \(Tutup Remi\)!$/, 'You must keep at least 1 card in hand to discard (Tutup Remi)!'],
        [/^(SERI|KEMBANG) turun \(\+(\d+) poin\)! Sisa (\d+) kartu$/, '$1 melded (+$2 pts)! $3 card(s) left'],
        [/^Tidak bisa menutup ronde tanpa menurunkan kombinasi Seri!$/, 'You cannot close the round without melding a Seri first!'],
        [/^(.+) buang (.+)$/, '$1 discarded $2'],
        [/^TUTUP REMI! (.+)!$/, 'TUTUP REMI! $1!'],
        [/^Kartu penutup (.+) \(\+(\d+) bonus\) • Skor ronde: ([+-]?\d+)$/, 'Closing card $1 (+$2 bonus) • Round score: $3'],
        [/^Ronde selesai tanpa bonus penutup$/, 'Round finished without a closing bonus'],
        [/^Hebat! Kamu sukses menutup ronde dengan Tutup Remi!$/, 'Awesome! You closed the round with Tutup Remi!'],
        [/^Kesempatan ronde habis sebelum berhasil Tutup Remi\.$/, 'Round limit reached before achieving Tutup Remi.'],
        [/^Mantap! Kamu memimpin dengan (\d+) poin!$/, 'Nice! You lead with $1 points!'],
        [/^(.+) unggul dengan (\d+) poin\.$/, '$1 leads with $2 points.'],
        [/^Selamat! Kamu unggul dengan (\d+) total poin!$/, 'Congrats! You won with $1 total points!'],
        [/^(.+) unggul \((\d+) poin\)\. Coba lagi ya!$/, '$1 won ($2 points). Try again!'],
        [/^Tantangan Harian Remi selesai!$/, 'Remi Daily Challenge cleared!'],
        [/^(.+) unggul hari ini\. Coba lagi!$/, '$1 won today. Try again!'],
        [/^Remi Streak (\d+)! Bonus \+1 ★$/, 'Remi Streak $1! +1 ★ Bonus'],
        [/^Streak berakhir di (\d+) ronde kemenangan!$/, 'Streak ended at $1 round wins!'],
        [/^(.+) juara setelah 3 ronde \((\d+) poin\)!$/, '$1 wins after 3 rounds ($2 points)!'],
        [/^(.+) tembus (\d+) poin dan menjuarai meja!$/, '$1 reached $2 points and won the table!'],
        [/^(.+) • (\d+) kartu( • Meja: \+(\d+))?$/, (m, nm, cnt, mPart, pts) => `${nm} • ${cnt} cards${mPart ? ` • Table: +${pts}` : ''}`],
        [/^Kartu (.+) disembunyikan\. Oper HP lalu tekan Buka Kartu!$/, "$1's cards are hidden. Pass the device and tap Reveal Cards!"],
        [/^✓ Valid (SERI|KEMBANG) \(\+(\d+) poin\), Ketuk Turunkan (SERI|KEMBANG)!$/, '✓ Valid $1 (+$2 pts), Tap Meld $1!'],
        [/^⚠ Sisakan minimal 1 kartu untuk dibuang \(Tutup Remi\)!$/, '⚠ Keep at least 1 card to discard (Tutup Remi)!'],
        [/^★ SIAP TUTUP REMI dengan (.+) \(\+(\d+) bonus\)!$/, '★ READY FOR TUTUP REMI with $1 (+$2 bonus)!'],
        [/^Ketuk Buang (.+) untuk akhiri giliran, atau pilih 3\+ kartu untuk Seri\/Kembang$/, 'Tap Discard $1 to end your turn, or select 3+ cards for a Seri/Kembang'],
        [/^Tumpukan kartu sudah habis!$/, 'The stock pile is empty!'],
        [/^Kartu buangan ini hanya jadi Kembang, wajib Seri dulu!$/, 'This discard only forms a Kembang, you must meld a Seri first!'],
        [/^Kartu buangan hanya bisa diambil jika langsung jadi kombinasi sah \+ sisa 1 kartu buang!$/, 'A discard can only be drawn if it immediately forms a valid meld + leaves 1 card to discard!'],
        [/^HARIAN • (\d+)×(\d+)$/, 'DAILY • $1×$2'],
        [/^STREAK (\d+) • (\d+)×(\d+)$/, 'STREAK $1 • $2×$3'],
        [/^Seri \((\d+):(\d+)\)! Lanjut papan (\d+)×(\d+)!$/, 'Draw ($1:$2)! Advancing to $3×$4 board!'],
        [/^Menang #(\d+)! Kotak naik jadi (\d+)×(\d+)!$/, 'Win #$1! Grid expands to $2×$3!'],
        [/^Skor seri \((\d+) vs (\d+)\)! Level tetap lulus 1★!$/, 'Tied score ($1 vs $2)! Level cleared with 1★!'],
        [/^Cuma kalah 1 poin! Level tetap lulus, coba lagi buat bintang lebih!$/, 'Lost by just 1 point! Level cleared, retry for more stars!'],
        [/^Skor SOS kamu \((\d+)\) unggul atas Bot \((\d+)\)!$/, 'Your SOS score ($1) beat the Bot ($2)!'],
        [/^Skor ketat \((\d+) vs (\d+)\)! Level tetap lulus 1★!$/, 'Close score ($1 vs $2)! Level cleared with 1★!'],
        [/^Skor akhir (\d+) vs Bot (\d+)\. Susun SOS lebih cepat!$/, 'Final score $1 vs Bot $2. Form SOS lines faster!'],
        [/^Bola 8 masuk sebelum bola lain habis! (.+) menang!$/, '8-Ball pocketed early! $1 wins!'],
        [/^Foul bola putih saat memasukkan Bola 8! (.+) menang!$/, 'Cue ball scratch on the 8-Ball! $1 wins!'],
        [/^Bola 8 dikembalikan, habiskan bola lain dulu!$/, '8-Ball spotted back, clear your other balls first!'],
        [/^Bola 8 dikembalikan karena Foul bola putih!$/, '8-Ball spotted back due to a cue ball scratch!'],
        [/^Meja bersih \(15 Bola\)\! \+40 Detik • Total (\d+) bola!$/, 'Table cleared (15 Balls)! +40 Sec • $1 balls total!'],
        [/^Putaranmu \((\d+)%\) unggul atas lawan \((\d+)%\)!$/, 'Your spin ($1%) outlasted your rival ($2%)!'],
        [/^Putaranmu (\d+)% vs lawan (\d+)%\.$/, 'Your spin $1% vs rival $2%.'],
        [/^Gasing Modern (.+) mendominasi stadion!$/, "$1's battle top ruled the stadium!"],
        [/^Gasing Modern (.+) sukses menghancurkan lawan di stadion!$/, "$1's battle top smashed the rival in the stadium!"],
        [/^Gasing (.+) \(Bawah\) bertahan di arena!$/, "$1's top (Bottom) stayed in the arena!"],
        [/^Gasing (.+) \(Atas\) menjatuhkan lawan!$/, "$1's top (Top) knocked the rival down!"],
        [/^Papan Baru \(19 Keping\)\! \+40 Detik & \+1 ★!$/, 'New Board (19 Coins)! +40 Sec & +1 ★!'],
        [/^Mantap! Posisimu \((\d+)\) lebih jauh dari Bot \((\d+)\)!$/, 'Nice! Your position ($1) beat the Bot ($2)!'],
        [/^Posisimu di kotak (\d+), Bot di (\d+)\.$/, 'You reached square $1, Bot at $2.'],
        [/^(.+) \(Pion (Merah|Biru|Hijau|Kuning|Red|Blue|Green|Yellow)\) nyampe kotak 100 duluan! \((.+)\)$/, (m, nm, col, sum) => `${nm} (${({Merah:'Red',Biru:'Blue',Hijau:'Green',Kuning:'Yellow'})[col] || col} Pawn) reached square 100 first! (${sum})`],
        [/^Tantangan Harian: Capai 120 poin vs (\d+) Bot$/, 'Daily Challenge: Reach 120 points vs $1 Bot(s)'],
        [/^Tantangan Harian: Menang Best of 3 Gaple$/, 'Daily Challenge: Win Best of 3 Gaple'],
        [/^Main Sendiri$/, 'Solo Play'],
        [/^MAIN$/, 'PLAY'],
        [/^ANGIN ([←→]) (\d+)$/, 'WIND $1 $2'],
        [/^MASUK! \+(\d+)$/, 'IN! +$1'],
        [/^DAPAT (\d+)! ✦$/, 'GOT $1! ✦'],
        [/^MASIH ADA ([\d.,]+)% MERAH!$/, '$1% RED STILL SHOWING!'],
        [/^Menuju hasil dalam (\d+) detik\.\.\.$/, 'Results in $1 seconds...'],
        [/^Level (\d+) {2,}• {2,}Cakupan: ([\d.,]+)% {2,}• {2,}(.+)$/, 'Level $1   •   Coverage: $2%   •   $3'],
        [/^(.+) \((\d+) kartu • (\d+) mata\)( • GILIRANMU!)?$/, (m, n, b, p, turn) => `${n} (${b} cards • ${p} pips)${turn ? ' • YOUR TURN!' : ''}`],
        [/^(.+) • (\d+) kartu( \(berpikir\.\.\.\))?$/, (m, n, b, th) => `${n} • ${b} cards${th ? ' (thinking...)' : ''}`],
        [/^Ujung Kiri: (\d+) +• +Ujung Kanan: (\d+)$/, 'Left End: $1  •  Right End: $2'],
        [/^◀ Pasang Kiri \((\d+)\)$/, '◀ Play Left ($1)'],
        [/^Pasang Kanan \((\d+)\) ▶$/, 'Play Right ($1) ▶'],
        [/^Nama Pemain (\d+)$/, 'Player $1 name'],
        [/^★ (\d+) \/ (\d+) Bintang$/, '★ $1 / $2 Stars'],
        [/^Lihat Hasil \((\d+)d\) ►$/, 'See Results ($1s) ►'],
        [/^Toko (.+)$/, '$1 Shop'],
        [/^Hasil dadu: (\d+)$/, 'Dice: $1'],
        [/^(.+) DAPAT 6! KOCOK LAGI!$/, '$1 GOT A 6! ROLL AGAIN!'],
        [/^GILIRAN P(\d)$/, 'P$1 TURN'],
        [/^GILIRAN (.+)$/, "$1'S TURN"],
        [/^Giliran Pemain (\d+)!$/, "Player $1's turn!"],
        [/^Giliran P(\d+) \((.+)\)!$/, "P$1's turn ($2)!"],
        [/^Foul! Giliran P(\d+) \((.+)\)!$/, "Foul! P$1's turn ($2)!"],
        [/^P(\d+) Masuk! Bonus jalan lagi!$/, 'P$1 scored! Bonus turn!'],
        [/^Pemain (\d+)$/, 'Player $1'],
        [/^GAPLE! (.+) MENANG!$/, 'GAPLE! $1 WINS!'],
        [/^MEJA BUNTU: (.+) MENANG!$/, 'BLOCKED TABLE: $1 WINS!'],
        [/^(.+) MENANG!$/, '$1 WINS!'],
        [/^BOLA #(\d+) MASUK!$/, 'BALL #$1 IN!'],
        [/^Sisa (\d+)$/, '$1 left'],
        [/^(\d+) Baris$/, '$1 Rows'],
        [/^Remi • (\d+) Pemain$/, 'Remi • $1 Players'],
        [/^Gaple • (\d+) Pemain$/, 'Gaple • $1 Players'],
        [/^Wave (\d+)! Lawan baru masuk stadion!$/, 'Wave $1! A new rival enters the stadium!'],
        [/^Skor Akhir: Pemain 1 \((\d+)\) vs Pemain 2 \((\d+)\)$/, 'Final Score: Player 1 ($1) vs Player 2 ($2)'],
        [/^Skor SOS Akhir: Pemain 1 \((\d+)\) vs Pemain 2 \((\d+)\)$/, 'Final SOS Score: Player 1 ($1) vs Player 2 ($2)'],
        [/^Skor akhir: P1 \((\d+)\) vs P2 \((\d+)\)$/, 'Final score: P1 ($1) vs P2 ($2)'],
        [/^Masuk (\d+) dari (\d+) bola! Yuk coba lagi!$/, 'Potted $1 of $2 balls! Try again!'],
        [/^Meja bersih! Total (\d+) bola!$/, 'Table cleared! $1 balls total!'],
        [/^Menang #(\d+)! Lanjut papan baru!$/, 'Win #$1! On to a new board!'],
        [/^Mantap! Kamu menang (\d+) ronde beruntun!$/, 'Great! You won $1 rounds in a row!'],
        [/^Nilai tertinggi (\d+) di ronde (\d+)$/, 'Highest value $1 in round $2'],
        [/^Selamat! Target Level (\d+) berhasil kamu taklukkan!$/, 'Congrats! You beat the Level $1 target!'],
        [/^Skor Gimbot Tetris kamu: (\d+) poin \((\d+) baris hancur\)!$/, 'Your Brick Game score: $1 points ($2 rows cleared)!'],
        [/^Nostalgia banget! (\d+) baris Tetris LCD berhasil kamu bereskan!$/, 'Pure nostalgia! You cleared $1 LCD Tetris rows!'],
        [/^Kartu habis! \+(\d+) poin dari sisa mata lawan$/, 'Out of cards! +$1 points from rivals\' pips'],
        [/^(.+) membuka ronde (\d+)!$/, '$1 opens round $2!'],
        [/^(.+) memegang Balak Enam \(6\|6\) dan membuka ronde!$/, '$1 holds the Double Six (6|6) and opens the round!'],
        [/^(.+) juara meja Gaple dengan (\d+) poin \((\d+) ronde\)!$/, '$1 wins the Gaple table with $2 points ($3 rounds)!'],
        [/^Sisa mata paling kecil \((\d+)\) • \+(\d+) poin$/, 'Lowest pips ($1) • +$2 points'],
        [/^Tantangan Harian: Menang Best of 3 vs (\d+) Bot$/, 'Daily Challenge: Win Best of 3 vs $1 Bot(s)'],
        [/^Kalahkan (\d+) Bot dalam 1 ronde$/, 'Beat $1 Bots in 1 round'],
        [/^Menang Best of (\d+) melawan (\d+) Bot$/, 'Win Best of $1 against $2 Bot(s)'],
        [/^Menang Best of (\d+) melawan (\d+) Bot Mahir$/, 'Win Best of $1 against $2 Expert Bots'],
        [/^Menangin (\d+) ronde lawan (\d+) Bot$/, 'Win $1 round(s) against $2 Bot(s)'],
        [/^Raih (\d+) poin melawan (\d+) Bot (Mahir|tangguh)$/, 'Score $1 points against $2 tough Bots']
      ];
      // "<Indonesian game title> • Level 3" in pause badges and menus -> English title.
      try {
        const pairs = HUB_GAMES.map(g => [g.title, EN_TITLES[g.id]]).filter(([a, b]) => b && a !== b);
        const esc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const byTitle = Object.fromEntries(pairs);
        const rx = new RegExp('^(' + pairs.map(([a]) => esc(a)).join('|') + ')( • .+)$');
        GN_EN_RX.unshift([rx, (m, a, rest) => byTitle[a] + rest]);
        const rxMenu = new RegExp('^Menu (' + pairs.map(([a]) => esc(a)).join('|') + ')$');
        GN_EN_RX.unshift([rxMenu, (m, a) => byTitle[a] + ' Menu']);
      } catch (_) {}
      // Upper-case game titles in the top bars, from the game's own English title list.
      try {
        HUB_GAMES.forEach(g => {
          const en = EN_TITLES[g.id];
          if (en && en !== g.title && !GN_EN_EXACT.has(g.title.toUpperCase())) GN_EN_EXACT.set(g.title.toUpperCase(), en.toUpperCase());
        });
      } catch (_) {}
      function gnEnTr(t) {
        const k = t.replace(/\s+/g, ' ').trim();
        if (!k || k.length > 400) return null;
        const v = GN_EN_EXACT.get(k);
        if (v != null) return t.replace(t.trim(), v);
        for (let i = 0; i < GN_EN_RX.length; i++) {
          const r = GN_EN_RX[i][0];
          if (r.test(k)) return t.replace(t.trim(), k.replace(r, GN_EN_RX[i][1]));
        }
        return null;
      }
      const GN_EN_MISS = /[?&]i18ndebug=1/.test(location.search) ? new Set() : null;
      if (GN_EN_MISS) window.__gnEnMiss = GN_EN_MISS;
      // Canvas-drawn text (HUD pops, labels inside games) goes through the same dictionary.
      (function gnEnCanvas() {
        const P = window.CanvasRenderingContext2D && CanvasRenderingContext2D.prototype;
        if (!P) return;
        const cache = new Map();
        const tr = (t) => {
          if (settings.lang !== 'en' || typeof t !== 'string' || !/[A-Za-z]{2}/.test(t)) return t;
          let v = cache.get(t);
          if (v === undefined) {
            const o = gnEnTr(t);
            v = o == null ? t : o;
            if (cache.size > 3000) cache.clear();
            cache.set(t, v);
            if (GN_EN_MISS && v === t) GN_EN_MISS.add('C:' + t);
          }
          return v;
        };
        ['fillText', 'strokeText', 'measureText'].forEach(fn => {
          const orig = P[fn];
          if (typeof orig !== 'function') return;
          P[fn] = function (text, ...rest) { return orig.call(this, tr(text), ...rest); };
        });
      })();
      const gnEnTouched = new Set();
      const gnEnElTouched = new Set();
      function gnEnSkip(el) { return !el || !!el.closest('textarea, input, script, style, [data-no-tr]'); }
      function gnEnNode(n) {
        const p = n.parentElement;
        if (gnEnSkip(p)) return;
        const cur = n.nodeValue;
        if (n.__gnEnOut === cur) return;
        const out = gnEnTr(cur);
        if (out != null && out !== cur) { n.__gnEnOrig = cur; n.__gnEnOut = out; n.nodeValue = out; gnEnTouched.add(n); }
        else if (GN_EN_MISS && /[A-Za-z]{3}/.test(cur) && p.offsetParent !== null) GN_EN_MISS.add('D:' + cur.replace(/\s+/g, ' ').trim());
      }
      function gnEnElement(el) {
        if (el.__gnEnHtml && el.innerHTML === el.__gnEnHtml) return;
        const key = (el.textContent || '').replace(/\s+/g, ' ').trim();
        const en = GN_EN_INTRO[key];
        if (!en) return;
        el.__gnEnOrigHtml = el.innerHTML;
        el.innerHTML = en;
        el.__gnEnHtml = el.innerHTML;
        gnEnElTouched.add(el);
      }
      const gnEnPhTouched = new Set();
      function gnEnPlaceholder(el) {
        const cur = el.getAttribute('placeholder');
        if (!cur || el.__gnEnPh === cur) return;
        const out = gnEnTr(cur);
        if (out != null && out !== cur) { el.__gnEnPhOrig = cur; el.__gnEnPh = out; el.setAttribute('placeholder', out); gnEnPhTouched.add(el); }
        else if (GN_EN_MISS && /[A-Za-z]{3}/.test(cur)) GN_EN_MISS.add('P:' + cur);
      }
      function gnEnScan(root) {
        if (!root || gnEnSkip(root.nodeType === 1 ? root : root.parentElement)) return;
        if (root.nodeType === 1) {
          root.querySelectorAll('.overlay .subtitle, .overlay .step > span:not(.step-num)').forEach(gnEnElement);
          root.querySelectorAll('input[placeholder], textarea[placeholder]').forEach(gnEnPlaceholder);
        }
        const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        let n;
        while ((n = w.nextNode())) gnEnNode(n);
      }
      const gnEnObs = new MutationObserver((muts) => {
        if (settings.lang !== 'en') return;
        for (const m of muts) {
          if (m.type === 'characterData') gnEnNode(m.target);
          else if (m.type === 'attributes') gnEnPlaceholder(m.target);
          else m.addedNodes.forEach(a => { if (a.nodeType === 3) gnEnNode(a); else if (a.nodeType === 1) gnEnScan(a); });
        }
      });
      function gnEnApply() {
        if (settings.lang === 'en') {
          gnEnScan(document.body);
          gnEnObs.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['placeholder'] });
        } else {
          gnEnObs.disconnect();
          gnEnTouched.forEach(n => { if (n.isConnected && n.nodeValue === n.__gnEnOut) n.nodeValue = n.__gnEnOrig; n.__gnEnOut = null; });
          gnEnTouched.clear();
          gnEnElTouched.forEach(el => { if (el.isConnected && el.innerHTML === el.__gnEnHtml) el.innerHTML = el.__gnEnOrigHtml; el.__gnEnHtml = null; });
          gnEnElTouched.clear();
          gnEnPhTouched.forEach(el => { if (el.getAttribute('placeholder') === el.__gnEnPh) el.setAttribute('placeholder', el.__gnEnPhOrig); el.__gnEnPh = null; });
          gnEnPhTouched.clear();
          if (typeof gnSyncLobbyLanguage === 'function') gnSyncLobbyLanguage();
        }
      }
      window.gnEnApply = gnEnApply;
      gnEnApply();

      /* =====================================================================
         V33 tail: Android back button, auto-pause, film grain, dev hooks
         ===================================================================== */
      const gnIsPlayView = (v) => !!v && !['splash', 'hub', 'settings', 'levels'].includes(v) && !String(v).endsWith('Menu');
      const gnOpenOverlays = () => [...document.querySelectorAll('.overlay')].filter(o => !o.classList.contains('hidden'));

      // Tester toggle exists with ?dev=1 or in a tester build
      if (!GN_DEV && !GN_TESTER_BUILD) {
        const row = document.getElementById('row-unlock-all');
        if (row) row.style.display = 'none';
      }

      // --- Hardware / browser back: never drop the player out of the site mid-game ---
      let gnBackArmed = false, gnIgnorePop = 0;
      function gnArmBack() {
        if (gnBackArmed) return;
        try { history.pushState({ gnBack: 1 }, ''); gnBackArmed = true; } catch (_) {}
      }
      function gnDisarmBack() {
        if (!gnBackArmed) return;
        gnBackArmed = false; gnIgnorePop++;
        try { history.back(); } catch (_) { gnIgnorePop--; }
      }
      function gnHandleBack() {
        if (window._gnCoach && window._gnCoach.open && typeof window.gnCoachClose === 'function') {
          window.gnCoachClose({ celebrate: false, skipGhost: true });
          return;
        }
        const open = gnOpenOverlays();
        if (open.length) {
          const o = open[open.length - 1];
          if (o.id === 'overlay-pause') { const b = document.getElementById('btn-pause-levels'); if (b) { b.click(); return; } }
          if (/-intro$/.test(o.id)) { const p = o.querySelector('.btn-primary'); if (p) { p.click(); return; } }
          const pick = o.querySelector('[id$="-end-levels"], [id$="-end-menu"], [id$="-end-quit"], [id$="-cancel"], [id$="-close"], .btn-secondary');
          if (pick) { pick.click(); return; }
          const pri = o.querySelector('.btn-primary');
          if (pri) { pri.click(); return; }
          o.classList.add('hidden');
          return;
        }
        if (activeView === 'hub' || activeView === 'splash') return;
        if (gnIsPlayView(activeView)) {
          try { openPauseMenu(); } catch (_) {}
          const pause = document.getElementById('overlay-pause');
          if (pause && !pause.classList.contains('hidden')) return;
        }
        const sec = views[activeView];
        const back = sec && sec.querySelector('.topbar-left button');
        if (back) { back.click(); return; }
        showView('hub');
      }
      window.addEventListener('popstate', () => {
        if (gnIgnorePop > 0) { gnIgnorePop--; return; }
        gnBackArmed = false;
        gnHandleBack();
        if (activeView !== 'hub' && activeView !== 'splash') gnArmBack();
      });

      function gnOnView(name) {
        if (!gnTailReady) return;
        document.body.classList.toggle('gn-in-game', gnIsPlayView(name));
        if (name === 'hub' || name === 'splash') gnDisarmBack(); else gnArmBack();
      }

      // --- Leaving the app (home button, app switch, call, lock screen): Pause is ALWAYS primary; tutorial resumes on "Lanjutkan" ---
      function gnPauseOnAppLeave() {
        if (!gnIsPlayView(activeView)) {
          if (typeof window.gnCoachForceDismiss === 'function') window.gnCoachForceDismiss({ keepPaused: true });
          return;
        }
        const coachActive = Boolean(window._gnCoach && (window._gnCoach.open || window._gnCoach.pendingGid));
        const openOvs = gnOpenOverlays();
        const pauseOpen = openOvs.some(o => o.id === 'overlay-pause');
        const onlyClassicIntro = openOvs.length === 1 && /-intro$/.test(openOvs[0].id);
        if (!pauseOpen && (coachActive || !openOvs.length || onlyClassicIntro)) {
          try { openPauseMenu(); } catch (_) {}
        } else if (pauseOpen && coachActive && typeof window.gnCoachSuspendForPause === 'function') {
          try { window.gnCoachSuspendForPause(); } catch (_) {}
        }
      }
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
          gnPauseOnAppLeave();
          sound._wasBackgrounded = true;
          try { if (sound.ctx && sound.ctx.state === 'running') sound.ctx.suspend().catch(() => {}); } catch (_) {}
          try { if (typeof kuraAc !== 'undefined' && kuraAc && kuraAc.state === 'running') kuraAc.suspend().catch(() => {}); } catch (_) {}
        } else {
          if (!gnIsPlayView(activeView)) {
            if (typeof window.gnCoachForceDismiss === 'function') window.gnCoachForceDismiss({ keepPaused: true });
          } else {
            const pOv = document.getElementById('overlay-pause');
            if (pOv && !pOv.classList.contains('hidden')) {
              if (typeof window.gnCoachSuspendForPause === 'function') window.gnCoachSuspendForPause();
            } else if (window._gnCoach && window._gnCoach.open && typeof window.gnCoachRenderStep === 'function') {
              requestAnimationFrame(() => { if (window._gnCoach && window._gnCoach.open) window.gnCoachRenderStep(false); });
            }
          }
          try { sound.recoverFromBackground(); } catch (_) {}
          try { if (typeof kuraAc !== 'undefined' && kuraAc && kuraAc.state !== 'running' && kuraAc.state !== 'closed') kuraAc.resume().catch(() => {}); } catch (_) {}
        }
      });
      window.addEventListener('pagehide', gnPauseOnAppLeave);

      // --- Analog paper/film grain shared by menus and gameplay ---
      (function gnFilm() {
        try {
          const N = 128, cv = document.createElement('canvas');
          cv.width = N; cv.height = N;
          const cx = cv.getContext('2d'), img = cx.createImageData(N, N), d = img.data;
          let seed = 1337;
          const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
          for (let i = 0; i < N * N; i++) {
            const v = rnd(), o = i * 4, light = v > 0.5;
            d[o] = d[o + 1] = d[o + 2] = light ? 255 : 18;
            d[o + 3] = Math.abs(v - 0.5) > 0.22 ? (rnd() * (light ? 22 : 30)) | 0 : 0;
          }
          cx.putImageData(img, 0, 0);
          document.documentElement.style.setProperty('--gn-grain', `url(${cv.toDataURL('image/png')})`);
        } catch (_) {}
        Object.entries(views).forEach(([k, sec]) => {
          if (!sec || !gnIsPlayView(k) || sec.classList.contains('rduo-view')) return;
          const cvs = sec.querySelector('canvas');
          if (!cvs || !cvs.parentElement || cvs.parentElement.querySelector(':scope > .gn-film')) return;
          const f = document.createElement('div');
          f.className = 'gn-film';
          f.setAttribute('aria-hidden', 'true');
          cvs.insertAdjacentElement('afterend', f);
        });
      })();

      /* =====================================================================
         V104: UNIVERSAL ALL-LEVELS-CLEARED ("TAMAT SEMUA LEVEL! 🏆") CELEBRATION
         ===================================================================== */
      (function initAllLevelsClearedCelebration() {
        const END_MAP = {
          'overlay-end':      { gameId: 'kelereng',   titleId: 'Kelereng',           titleEn: 'Marbles' },
          'overlay-cg-end':   { gameId: 'congklak',   titleId: 'Congklak',           titleEn: 'Congklak' },
          'overlay-hk-end':   { gameId: 'hockey',     titleId: 'Air Hockey',         titleEn: 'Air Hockey' },
          'overlay-gs-end':   { gameId: 'gasing',     titleId: 'Gasing Tradisional', titleEn: 'Traditional Top' },
          'overlay-bx-end':   { gameId: 'beyblade',   titleId: 'Gasing Modern',      titleEn: 'Modern Top' },
          'overlay-gc-end':   { gameId: 'gearclash',  titleId: 'Gear Crash',         titleEn: 'Gear Crash' },
          'overlay-by-end':   { gameId: 'buaya',      titleId: 'Pukul Binatang',     titleEn: 'Whack-a-Critter' },
          'overlay-kn-end':   { gameId: 'kaleng',     titleId: 'Lempar Kaleng',      titleEn: 'Can Knockdown' },
          'overlay-gl-end':   { gameId: 'gelang',     titleId: 'Lempar Gelang',      titleEn: 'Ring Toss' },
          'overlay-bt-end':   { gameId: 'botol',      titleId: 'Mancing Botol',      titleEn: 'Bottle Fishing' },
          'overlay-wd-end':   { gameId: 'wadah',      titleId: 'Lempar Ping Pong',   titleEn: 'Ping Pong Toss' },
          'overlay-tt-end':   { gameId: 'tutup',      titleId: 'Tutup Lingkaran',    titleEn: 'Cover Circle' },
          'overlay-ar-end':   { gameId: 'air',        titleId: 'Gelang Air',         titleEn: 'Water Rings' },
          'overlay-ly-end':   { gameId: 'layangan',   titleId: 'Adu Layangan',       titleEn: 'Kite Fight' },
          'overlay-kr-end':   { gameId: 'karung',     titleId: 'Balap Karung',       titleEn: 'Sack Race' },
          'overlay-bb-end':   { gameId: 'bebek',      titleId: 'Tembak Bebek',       titleEn: 'Duck Shoot' },
          'overlay-km-end':   { gameId: 'karambol',   titleId: 'Karambol',           titleEn: 'Carrom Board' },
          'overlay-gm-end':   { gameId: 'gimbot',     titleId: 'Gimbot',             titleEn: 'Brick Game' },
          'overlay-ut-end':   { gameId: 'ulartangga', titleId: 'Ular Tangga',        titleEn: 'Snakes & Ladders' },
          'overlay-so-end':   { gameId: 'sos',        titleId: 'SOS Buku Tulis',     titleEn: 'SOS Notebook' },
          'overlay-bp-end':   { gameId: 'billiard',   titleId: 'Billiard',           titleEn: '8-Ball Pool' },
          'overlay-ct-end':   { gameId: 'catur',      titleId: 'Catur',              titleEn: 'Chess' },
          'overlay-rm-end':   { gameId: 'remi',       titleId: 'Kartu Remi',         titleEn: 'Rummy Cards' },
          'overlay-dm-end':   { gameId: 'domino',     titleId: 'Kartu Domino',       titleEn: 'Dominoes' },
        };

        function getGameLevelCompletion(gameId) {
          if (gameId === 'kelereng') {
            try {
              const tot = typeof TOTAL_LEVELS === 'number' ? TOTAL_LEVELS : 100;
              const p = (typeof progress !== 'undefined' && progress && progress.stars) ? progress : JSON.parse(worldLocal.getItem('kelereng_pro_progress_v1') || '{}');
              const stars = p.stars || {};
              let cleared = 0;
              for (let i = 1; i <= tot; i++) if ((Number(stars[String(i)]) || 0) >= 1) cleared++;
              return { cleared, total: tot, allDone: cleared >= tot };
            } catch (_) { return { cleared: 0, total: 100, allDone: false }; }
          }
          const prefixMap = {
            congklak: 'cg', hockey: 'hk', gasing: 'gs', beyblade: 'bx', gearclash: 'gc', buaya: 'by',
            kaleng: 'kn', gelang: 'gl', botol: 'bt', wadah: 'wd', tutup: 'tt',
            air: 'ar', layangan: 'ly', karung: 'kr', bebek: 'bb', karambol: 'km',
            gimbot: 'gm', ulartangga: 'ut', sos: 'so', billiard: 'bp', catur: 'ct',
            remi: 'rm', domino: 'dm'
          };
          const pfx = prefixMap[gameId];
          if (!pfx || !meta || !meta[pfx + 'Levels'] || !meta[pfx + 'Levels'].stars) return { cleared: 0, total: 50, allDone: false };
          const stars = meta[pfx + 'Levels'].stars;
          let cleared = 0;
          for (let i = 1; i <= 50; i++) if ((Number(stars[String(i)]) || 0) >= 1) cleared++;
          return { cleared, total: 50, allDone: cleared >= 50 };
        }

        function handleEndOverlayShown(ov) {
          const info = END_MAP[ov.id];
          if (!info) return;
          const card = ov.querySelector('.card');
          if (!card) return;
          const prevBanner = card.querySelector('.gn-allclear-banner');
          if (prevBanner) prevBanner.remove();

          const litStars = card.querySelectorAll('.stars-big .on').length;
          const badgeTxt = (card.querySelector('.card-badge')?.textContent || '').toLowerCase();
          const isLevelMode = badgeTxt.includes('level') || badgeTxt.includes('lvl');
          if (!isLevelMode || litStars <= 0) return;

          const stat = getGameLevelCompletion(info.gameId);
          const finalRx = info.gameId === 'kelereng' ? /\b100\b/ : /\b50\b/;
          const isFinalLvlWin = finalRx.test(badgeTxt);
          if (!stat.allDone && !isFinalLvlWin) return;

          if (!meta.completedGames || typeof meta.completedGames !== 'object') meta.completedGames = {};
          const firstGrandClear = !meta.completedGames[info.gameId];
          if (firstGrandClear) {
            meta.completedGames[info.gameId] = true;
            meta.bonusStars = (Number(meta.bonusStars) || 0) + 10;
            saveMeta();
          }

          const en = settings.lang === 'en';
          const gameTitle = en ? info.titleEn : info.titleId;
          const banner = document.createElement('div');
          banner.className = 'gn-allclear-banner';
          banner.innerHTML = `
            <div class="gn-ac-trophy">🏆</div>
            <div class="gn-ac-copy">
              <strong>${en ? `CONGRATS! ${gameTitle.toUpperCase()} MASTERED!` : `SELAMAT! TAMAT SEMUA LEVEL ${gameTitle.toUpperCase()}!`}</strong>
              <span>${firstGrandClear
                ? (en ? `All ${stat.total} levels conquered! Grand Master Trophy +10 ★ Bonus!` : `Semua ${stat.total} level udah tamat! Trofi Tamat +10 ★ Bonus!`)
                : (en ? `All ${stat.total}/${stat.total} levels completed, You are a true Nostalgia Master!` : `Semua ${stat.total}/${stat.total} level tuntas, Kamu Master Game Nostalgia sejati!`)}</span>
            </div>
          `;
          const grid = card.querySelector('.summary-grid') || card.querySelector('.btn-stack');
          if (grid) card.insertBefore(banner, grid);
          else card.appendChild(banner);

          if (typeof gnClimax === 'function') {
            setTimeout(() => gnClimax(0.5, 0.3, 1.35), 140);
          }
          if (firstGrandClear && typeof sound !== 'undefined' && sound.playPrizeWin) {
            try { sound.playPrizeWin(); } catch (_) {}
          }
        }

        const obs = new MutationObserver((muts) => {
          for (const m of muts) {
            if (m.type === 'attributes' && m.attributeName === 'class') {
              const el = m.target;
              if (END_MAP[el.id] && !el.classList.contains('hidden')) {
                setTimeout(() => handleEndOverlayShown(el), 30);
              }
            }
          }
        });
        Object.keys(END_MAP).forEach(id => {
          const el = document.getElementById(id);
          if (el) obs.observe(el, { attributes: true, attributeFilter: ['class'] });
        });
      })();

      /* =====================================================================
         V107: EDGE-TO-EDGE FULLSCREEN SYNC FOR ADD-TO-HOME-SCREEN (PWA)
         ===================================================================== */
      function gnSyncStandaloneViewport() {
        try {
          const isIosSa = Boolean(window.navigator && window.navigator.standalone);
          const isStandalone = isIosSa ||
            (window.matchMedia && (window.matchMedia('(display-mode: standalone)').matches || window.matchMedia('(display-mode: fullscreen)').matches));
          document.documentElement.classList.toggle('gn-standalone', isStandalone);
          if (!isStandalone) {
            document.documentElement.style.removeProperty('--gn-full-h');
            document.documentElement.style.removeProperty('--gn-bot-bleed');
            return;
          }
          const ih = window.innerHeight || document.documentElement.clientHeight || 0;
          const isPort = window.innerHeight >= window.innerWidth;
          const sh = window.screen ? (isPort ? Math.max(window.screen.height, window.screen.width) : Math.min(window.screen.height, window.screen.width)) : ih;
          const fullH = (isIosSa && sh > ih && (sh - ih) <= 68) ? sh : ih;
          if (fullH > 0) document.documentElement.style.setProperty('--gn-full-h', `${fullH}px`);
          const envB = typeof gnGetEnvSafeBottom === 'function' ? gnGetEnvSafeBottom() : 0;
          const bleed = isIosSa ? Math.max(envB, 28, sh > ih ? (sh - ih) : 0) : envB;
          document.documentElement.style.setProperty('--gn-bot-bleed', `${bleed}px`);
        } catch (_) {}
      }

      // Clickable topbar pill emblem (#btn-brand-theme-toggle) -> toggles Light <-> Dark theme!
      function gnToggleBrandTheme(e) {
        if (e) { e.preventDefault(); e.stopPropagation(); }
        sound.unlock();
        const curIsDark = document.documentElement.dataset.mode === 'dark' || document.body.classList.contains('dark-clubhouse');
        const nextMode = curIsDark ? 'light' : 'dark';
        settings.kuraMode = nextMode;
        settings.darkMode = nextMode === 'dark';
        saveSettings();
        if (typeof applyThemeAndLanguage === 'function') applyThemeAndLanguage();
        else if (typeof kuraApplyTheme === 'function') kuraApplyTheme();
        if (typeof renderSettingsUI === 'function') renderSettingsUI();
        if (typeof kuraPlaySfx === 'function') kuraPlaySfx('kachi');
        else sound.playUiTap();
        doVibrate(8);
        const en = settings.lang === 'en';
        showToast(nextMode === 'dark' ? (en ? 'Dark Mode' : 'Mode Gelap') : (en ? 'Light Mode' : 'Mode Terang'), 1200);
      }
      (function bindBrandPillThemeToggle() {
        if (window._gnBrandPillDelegated) return;
        window._gnBrandPillDelegated = true;
        document.addEventListener('click', (e) => {
          const btn = e.target && e.target.closest ? e.target.closest('#btn-brand-theme-toggle, .brand-stripe') : null;
          if (!btn) return;
          gnToggleBrandTheme(e);
        }, true);
      })();

      gnSyncStandaloneViewport();
      window.addEventListener('resize', gnSyncStandaloneViewport, { passive: true });
      window.addEventListener('orientationchange', () => setTimeout(gnSyncStandaloneViewport, 120), { passive: true });
      window.addEventListener('pageshow', gnSyncStandaloneViewport, { passive: true });

      if (GN_DEV) {
        window.__gn = {
          get gs() { return gs; }, get state() { return state; }, get activeView() { return activeView; },
          engines: V14_ENGINES, v14FinishMatch, v14StartMatch, startBebekMatch, get km() { return km; }, kmFinishMatch, startKarambolMatch, get bt() { return bt; }, startBotolMatch, klSpec: (l) => _raw_buildLevelSpec(l), krFinish: (w, r) => krFinishMatch(w, r), get kr() { return kr; }, get meta() { return meta; }, settings, showView, kuraApplyTheme: () => kuraApplyTheme(), get kn() { return kn; }, startKalengMatch, knUpdate: (dt) => knUpdate(dt), knComputeThrow: (a, b) => knComputeThrow(a, b), knLaunchBall: (a, b) => knLaunchBall(a, b), get knView() { return knView; }, get kr() { return kr; }, get km() { return km; }, startKarambolMatch, v14StartMatch, get by() { return by; }, startBuayaMatch, get bb() { return bb; }, startBebekMatch, get kr() { return kr; }, startKarungMatch, get ly() { return ly; }, startLayanganMatch, get ar() { return ar; }, startAirMatch, get bt() { return bt; }, startBotolMatch, get btView() { return btView; }, get gl() { return gl; }, startGelangMatch
        };
      }


      const _gnBootSafe = (name, fn) => {
        try { if (typeof fn === 'function') fn(); }
        catch (err) { try { console.error('[GN boot:' + name + ']', err); } catch (_) {} }
      };
      _gnBootSafe('kura', typeof kuraBuildSettingsPanel === 'function' ? kuraBuildSettingsPanel : null);
      _gnBootSafe('theme', applyThemeAndLanguage);
      _gnBootSafe('v14Resize', v14ResizeAll);
      _gnBootSafe('fxResize', gnResizeFx);
      window.addEventListener('resize', gnResizeFx, { passive: true });
      window.addEventListener('orientationchange', () => setTimeout(gnResizeFx, 120), { passive: true });
      if (window.visualViewport) window.visualViewport.addEventListener('resize', gnResizeFx, { passive: true });
      _gnBootSafe('diffBars', mountDifficultyBars);
      _gnBootSafe('renderHub', renderHub);
      gnTailReady = true;
      _gnBootSafe('onView', () => gnOnView(activeView));

      requestAnimationFrame(loop);
    
      // Collapsible Bagikan ke Teman inside Dompet Bintang
      (function bindWalletShareToggle() {
        const box = document.getElementById('wl-share-box');
        const btn = document.getElementById('btn-wl-share-toggle');
        if (!box || !btn || btn.dataset.wlToggleBound) return;
        btn.dataset.wlToggleBound = '1';
        btn.addEventListener('click', () => {
          try { if (typeof sound !== 'undefined') { sound.unlock(); sound.playUiTap(); } } catch (_) {}
          const collapsed = box.classList.toggle('is-collapsed');
          btn.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
        });
      })();

(() => {
  'use strict';
/* =====================================================================
         V20 NEW GAME 2: BILLIARD 8-BALL (AUTHENTIC POOL • SOLO & 1 vs 1!)
         ===================================================================== */
      const gnShadowCache = new Map();
      function gnShadowSprite(rad) {
        const key = Math.max(4, Math.round(rad));
        let cv = gnShadowCache.get(key);
        if (cv) return cv;
        const S = key * 2 * 3; cv = document.createElement('canvas'); cv.width = S; cv.height = S;
        const x = cv.getContext('2d'), g = x.createRadialGradient(S / 2, S / 2, S * 0.06, S / 2, S / 2, S / 2);
        g.addColorStop(0, 'rgba(2, 18, 9, 0.55)'); g.addColorStop(0.6, 'rgba(2, 18, 9, 0.25)'); g.addColorStop(1, 'rgba(2, 18, 9, 0)');
        x.fillStyle = g; x.fillRect(0, 0, S, S);
        gnShadowCache.set(key, cv);
        return cv;
      }
      let gnFeltCanvas = null;
      function gnFeltPattern(c) {
        try {
          if (!gnFeltCanvas) {
            const N = 96; gnFeltCanvas = document.createElement('canvas'); gnFeltCanvas.width = N; gnFeltCanvas.height = N;
            const fx = gnFeltCanvas.getContext('2d'), im = fx.createImageData(N, N), d = im.data;
            let sd = 7;
            const rn = () => { sd = (sd * 1103515245 + 12345) >>> 0; return sd / 4294967296; };
            for (let i = 0; i < N * N; i++) {
              const v = rn(), o = i * 4;
              const fib = ((i % N) + ((i / N) | 0) * 2) % 7 === 0 ? 1 : 0; // faint diagonal weave
              d[o] = v > 0.5 ? 150 : 0; d[o + 1] = v > 0.5 ? 255 : 20; d[o + 2] = v > 0.5 ? 170 : 8;
              d[o + 3] = ((Math.abs(v - 0.5) * 2 * 26) + fib * 10) | 0;
            }
            fx.putImageData(im, 0, 0);
          }
          return c.createPattern(gnFeltCanvas, 'repeat');
        } catch (_) { return null; }
      }
      v14Register({
        id: 'billiard', p: 'bp', title: 'Billiard', salt: 24,
        skins: v14MakeSkins(
          [['Stik Maple Klasik','Classic Maple'],['Stik Mahoni Emas','Gold Mahogany'],['Stik Karbon Pro','Carbon Pro'],['Stik Naga Merah','Crimson Dragon'],['Stik Berlian','Royal Diamond']],
          [['#d97706','#78350f'],['#b45309','#facc15'],['#334155','#38bdf8'],['#dc2626','#7f1d1d'],['#0ea5e9','#e0f2fe']]
        ),
        chapters: v14MakeChaps([['Meja Latihan','Practice Table'],['Bola Beruntun','Combo Break'],['Sudut Tajam','Bank Shots'],['Turnamen 8-Ball','8-Ball Cup'],['Master Billiard','Pool Legend']]),
        buildSpec: (lvl) => {
          const l = Math.max(1, Math.min(50, lvl | 0));
          const balls = l <= 2 ? 3
            : l <= 5 ? 4
            : l <= 8 ? 5
            : l <= 10 ? 6
            : l <= 13 ? 7
            : l <= 16 ? 8
            : l <= 20 ? 9
            : l <= 24 ? 10
            : l <= 27 ? 11
            : l <= 30 ? 12
            : l <= 34 ? 13
            : l <= 40 ? 14
            : 15;
          const secPerBall = Math.max(8.5, 16.0 - (l - 1) * 0.15);
          const timeSec = Math.max(85, Math.round(42 + balls * secPerBall));
          return { level: l, balls, timeSec };
        },
        buildEndlessSpec: () => ({ level: 1, balls: 15, timeSec: 110 }),
        tableRect() {
          const v = this.v, sb = gnSafeBounds('view-billiard', { minTop: 94, minBot: 58 });
          const availH = Math.max(220, v.h - sb.top - sb.bot - 8), availW = v.w - 30;
          let th = Math.min(availH, 540), tw = th * 0.56;
          if (tw > availW) { tw = availW; th = tw / 0.56; }
          return { x: (v.w - tw) * 0.5, y: sb.top + (availH - th) * 0.5, w: tw, h: th, rail: Math.max(15, tw * 0.068) };
        },
        pockets() {
          const tr = this.tableRect(), ix = tr.x + tr.rail, iy = tr.y + tr.rail, iw = tr.w - tr.rail * 2, ih = tr.h - tr.rail * 2;
          const pr = Math.max(12.5, tr.w * 0.056);
          return [
            { x: ix + 2, y: iy + 2, r: pr }, { x: ix + iw - 2, y: iy + 2, r: pr },
            { x: ix - 1, y: iy + ih * 0.5, r: pr * 0.96 }, { x: ix + iw + 1, y: iy + ih * 0.5, r: pr * 0.96 },
            { x: ix + 2, y: iy + ih - 2, r: pr }, { x: ix + iw - 2, y: iy + ih - 2, r: pr }
          ];
        },
        initMatch() {
          const st = this.st, tr = this.tableRect();
          if (window.GN_NB && typeof window.GN_NB.img === 'function') {
            const _bgIm = typeof window.GN_NB.rawImg === 'function' ? window.GN_NB.rawImg('bp_bg') : window.GN_NB.img('bp_bg');
            if (_bgIm && !_bgIm.complete && !_bgIm.__bpHooked) {
              _bgIm.__bpHooked = true;
              _bgIm.addEventListener('load', () => {
                this._tableKey = '';
                try { if (typeof activeView !== 'undefined' && activeView === 'billiard') this.render(); } catch (_) {}
              }, { once: true });
            }
          }
          const ix = tr.x + tr.rail, iy = tr.y + tr.rail, iw = tr.w - tr.rail * 2, ih = tr.h - tr.rail * 2;
          const br = Math.max(8.5, iw * 0.044);
          st.br = br; st.turn = 1; st.p1Score = 0; st.p2Score = 0;
          if (!st._keepEndlessTime) {
            st.timeLeft = st.mode === 'daily' ? Math.max(85, Math.round(110 * getDiff().timeMult)) : (st.spec.timeSec || 120);
            st.endlessScore = 0;
          }
          st._keepEndlessTime = false;
          st.lastWholeSec = Math.ceil(st.timeLeft);
          st.pocketedThisShot = 0; st.scratch = false; st.eightPocketed = false;
          st.phaseShot = 'aiming';
          st.drag = { active: false, ptr: null, sx: 0, sy: 0, cx: 0, cy: 0 };
          st.cue = { x: ix + iw * 0.5, y: iy + ih * 0.76, vx: 0, vy: 0, r: br, num: 0, col: '#faf8f2', stripe: false, pocketed: false };

          const BALL_DEFS = [
            { num: 1, col: '#eab308', stripe: false }, { num: 2, col: '#2563eb', stripe: false },
            { num: 3, col: '#dc2626', stripe: false }, { num: 4, col: '#7c3aed', stripe: false },
            { num: 5, col: '#ea580c', stripe: false }, { num: 6, col: '#16a34a', stripe: false },
            { num: 7, col: '#991b1b', stripe: false }, { num: 8, col: '#111827', stripe: false },
            { num: 9, col: '#eab308', stripe: true },  { num: 10, col: '#2563eb', stripe: true },
            { num: 11, col: '#dc2626', stripe: true }, { num: 12, col: '#7c3aed', stripe: true },
            { num: 13, col: '#ea580c', stripe: true }, { num: 14, col: '#16a34a', stripe: true },
            { num: 15, col: '#991b1b', stripe: true }
          ];
          // Progressive rack for Level mode (3..15 balls, always including #8); full 15-ball rack for Endless/2P/Daily
          const fullOrder = [1, 2, 9, 10, 8, 3, 4, 11, 5, 12, 13, 6, 14, 15, 7];
          const count = (st.mode === 'endless' || st.mode === 'pvp' || st.mode === 'daily')
            ? 15
            : Math.max(3, Math.min(15, (st.spec && st.spec.balls) || 15));
          let rackOrder;
          if (count === 15) {
            rackOrder = fullOrder.slice();
          } else {
            const others = [1, 2, 9, 3, 10, 4, 11, 5, 12, 6, 13, 7, 14, 15].slice(0, count - 1);
            const eightPos = count === 3 ? 2 : (count === 4 ? 3 : Math.min(others.length, Math.max(2, Math.floor(count * 0.5))));
            rackOrder = others.slice(0, eightPos).concat([8], others.slice(eightPos));
          }
          // Neat centered row layouts for each ball count (3..15)
          const ROW_LAYOUTS = {
            3: [1, 2],
            4: [1, 2, 1],
            5: [1, 2, 2],
            6: [1, 2, 3],
            7: [1, 2, 3, 1],
            8: [1, 2, 3, 2],
            9: [1, 2, 3, 2, 1],
            10: [1, 2, 3, 4],
            11: [1, 2, 3, 4, 1],
            12: [1, 2, 3, 4, 2],
            13: [1, 2, 3, 4, 3],
            14: [1, 2, 3, 4, 4],
            15: [1, 2, 3, 4, 5]
          };
          const rows = ROW_LAYOUTS[count] || [1, 2, 3, 4, 5];
          const apexX = ix + iw * 0.5, apexY = iy + ih * (count <= 6 ? 0.32 : 0.35), sp = br * 2.06;
          // Gentle natural upright tilt on cue ball & racked balls so every color, stripe & number is clearly visible at break!
          st.cue._ori = GNBall.ident();
          GNBall.rotate(st.cue._ori, 1, 0, 0, 0.32);
          GNBall.rotate(st.cue._ori, 0, 1, 0, 0.24);
          st.cue._oriVer = 1; st.cue._skid = 0; st.cue._rc = 0; st.cue._acc = 0;
          st.balls = [];
          let idx = 0;
          for (let row = 0; row < rows.length && idx < count; row++) {
            const cols = rows[row];
            for (let col = 0; col < cols && idx < count; col++) {
              const bNum = rackOrder[idx++];
              const def = BALL_DEFS.find(d => d.num === bNum) || BALL_DEFS[0];
              const ori = GNBall.ident();
              GNBall.rotate(ori, 1, 0, 0, ((bNum * 1.73) % 0.66) - 0.33);
              GNBall.rotate(ori, 0, 1, 0, ((bNum * 2.31) % 0.66) - 0.33);
              GNBall.rotate(ori, 0, 0, 1, ((bNum * 0.91) % 0.76) - 0.38);
              st.balls.push({
                x: apexX + (col - (cols - 1) * 0.5) * sp,
                y: apexY - row * sp * 0.87,
                vx: 0, vy: 0, r: br,
                num: def.num, col: def.col, stripe: def.stripe, pocketed: false,
                _ori: ori, _oriVer: 1, _skid: 0, _rc: 0, _acc: 0
              });
            }
          }
          st.totalBalls = st.balls.length;
          this.syncHud();
        },
        syncHud() {
          const st = this.st;
          if (st.mode === 'pvp') {
            const _bpN = (Array.isArray(window._bpPartyNames) && window._bpPartyNames.length >= 2) ? window._bpPartyNames : ['Pemain 1', 'Pemain 2'];
            const p1N = (_bpN[0] || 'P1').slice(0, 10), p2N = (_bpN[1] || 'P2').slice(0, 10);
            const curN = (st.turn === 1 ? p1N : p2N).slice(0, 9).toUpperCase();
            document.getElementById('bp-lbl-s1').textContent = p1N;
            document.getElementById('bp-lbl-s2').textContent = p2N;
            document.getElementById('bp-hud-tag').textContent = settings.lang === 'en' ? `${curN}'S TURN` : `GILIRAN ${curN}`;
            v14Hud('billiard', String(st.p1Score), String(st.p2Score));
          } else {
            document.getElementById('bp-lbl-s1').textContent = settings.lang === 'en' ? 'TIME' : 'WAKTU';
            document.getElementById('bp-lbl-s2').textContent = settings.lang === 'en' ? 'BALLS' : 'BOLA';
            const pock = st.balls.filter(b => b.pocketed).length;
            const totalDisp = st.mode === 'endless' ? String((st.endlessScore || 0) + pock) : `${pock}/${st.totalBalls}`;
            v14Hud('billiard', kmFmtTime(st.timeLeft), totalDisp, st.timeLeft <= 15);
          }
        },
        bindInputs() {
          const c = this.canvas;
          c.addEventListener('pointerdown', (e) => {
            if (activeView !== 'billiard' || this.st.phase !== 'playing' || this.st.phaseShot !== 'aiming') return;
            e.preventDefault(); sound.unlock();
            const r = c.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
            this.st.drag = { active: true, ptr: e.pointerId, sx: x, sy: y, cx: x, cy: y };
            if (c.setPointerCapture) { try { c.setPointerCapture(e.pointerId); } catch (_) {} }
          });
          c.addEventListener('pointermove', (e) => {
            if (!this.st.drag.active || this.st.drag.ptr !== e.pointerId) return;
            if (this.st.phase !== 'playing') { this.st.drag.active = false; this.st.drag.ptr = null; return; }
            const r = c.getBoundingClientRect();
            this.st.drag.cx = e.clientX - r.left; this.st.drag.cy = e.clientY - r.top;
          });
          const cancelShot = (e) => {
            const st = this.st;
            if (!st.drag.active || (e && st.drag.ptr !== e.pointerId)) return;
            st.drag.active = false; st.drag.ptr = null;
          };
          const endShot = (e) => {
            const st = this.st;
            if (!st.drag.active || st.drag.ptr !== e.pointerId) return;
            st.drag.active = false; st.drag.ptr = null;
            if (st.phase !== 'playing' || st.phaseShot !== 'aiming') return;
            const dx = st.drag.sx - st.drag.cx, dy = st.drag.sy - st.drag.cy;
            const dist = Math.min(145, Math.hypot(dx, dy));
            if (dist < 14) return;
            const pwr = dist / 145, spd = 210 + Math.pow(pwr, 1.06) * 790;
            st.cue.vx = (dx / dist) * spd; st.cue.vy = (dy / dist) * spd;
            GNBall.setSkid(st.cue, 1);
            st.pocketedThisShot = 0; st.scratch = false; st.eightPocketed = false;
            // Timed solo/daily/endless mode: unlimited fair shots within the countdown timer
            st.phaseShot = 'moving';
            sound.playCarromClack(Math.min(1, pwr * 1.1)); doVibrate(12);
            document.getElementById('bp-hint-pill').classList.add('fade');
            this.syncHud();
          };
          c.addEventListener('pointerup', endShot);
          c.addEventListener('pointercancel', cancelShot);
        },
        update(dt) {
          const st = this.st;
          if (st.phase !== 'playing') {
            if (st.drag && st.drag.active) { st.drag.active = false; st.drag.ptr = null; }
            return;
          }
          st.time += dt;
          v14TickFx(st, dt);
          for (const b of [st.cue, ...st.balls]) { if (b && b._sink && b._sink.t < 1) b._sink.t = Math.min(1, b._sink.t + dt / 0.3); }
          if (st.mode !== 'pvp' && st.spec && st.spec.timeSec > 0) {
            st.timeLeft -= dt;
            const whole = Math.max(0, Math.ceil(st.timeLeft));
            if (whole !== st.lastWholeSec) {
              st.lastWholeSec = whole;
              this.syncHud();
              if (whole > 0 && whole <= 5) sound.playBeep(whole <= 2);
            }
            if (st.timeLeft <= 0) {
              st.timeLeft = 0;
              this.syncHud();
              const pock = st.balls.filter(b => b.pocketed).length;
              const totEnd = (st.endlessScore || 0) + pock;
              v14FinishMatch(
                'billiard',
                st.mode === 'endless',
                0,
                st.mode === 'endless' ? `${totEnd} ${settings.lang === 'en' ? 'Balls' : 'Bola'}` : `${pock}/${st.totalBalls}`,
                '0:00',
                totEnd,
                settings.lang === 'en' ? "TIME'S UP!" : 'WAKTU HABIS!',
                settings.lang === 'en' ? "TIME'S UP!" : 'WAKTU HABIS!',
                settings.lang === 'en' ? `You sank ${pock} of ${st.totalBalls} balls! Try again!` : `Masuk ${pock} dari ${st.totalBalls} bola! Yuk coba lagi!`,
                st.totalBalls > 0 ? (pock / st.totalBalls) : 0
              );
              return;
            }
          }
          if (st.phaseShot !== 'moving') return;

          const tr = this.tableRect(), pks = this.pockets();
          const ix = tr.x + tr.rail, iy = tr.y + tr.rail, iw = tr.w - tr.rail * 2, ih = tr.h - tr.rail * 2;
          const all = [st.cue, ...st.balls];
          const sub = 4, sdt = dt / sub;

          for (let s = 0; s < sub; s++) {
            for (const b of all) {
              if (b.pocketed) continue;
              const ddx = b.vx * sdt, ddy = b.vy * sdt;
              b.x += ddx; b.y += ddy;
              // V33: the ball rolls (texture turns) by exactly the distance travelled
              GNBall.roll(b, ddx, ddy, b.r);
              GNBall.decaySkid(b, sdt, 0.2);
              const sp0 = Math.hypot(b.vx, b.vy);
              if (sp0 > 0) {
                // cloth: skidding bites harder, then a long smooth roll-out to a natural stop
                const dec = 40 + (b._skid || 0) * 150 + sp0 * 0.6;
                const sp1 = Math.max(0, sp0 - dec * sdt);
                const kk = sp1 < 5 ? 0 : sp1 / sp0;
                b.vx *= kk; b.vy *= kk;
              }

              let inPocket = false;
              for (const pk of pks) {
                if (Math.hypot(b.x - pk.x, b.y - pk.y) < pk.r * 0.94) {
                  inPocket = true; b.pocketed = true;
                  b._sink = { t: 0, x0: b.x, y0: b.y, px: pk.x, py: pk.y, vx: b.vx, vy: b.vy };
                  b.vx = 0; b.vy = 0;
                  if (b.num === 0) {
                    st.scratch = true; sound.playStoneThud(210);
                    if (st.mode !== 'pvp') { st.timeLeft = Math.max(0.1, st.timeLeft - 5); st.lastWholeSec = Math.ceil(st.timeLeft); this.syncHud(); }
                    v14Pop(st, pk.x, pk.y - 10, st.mode === 'pvp' ? 'FOUL! BOLA PUTIH!' : 'FOUL! -5 DETIK!', '#ff8c7a');
                  } else {
                    st.pocketedThisShot += 1;
                    if (b.num === 8) st.eightPocketed = true;
                    sound.playCollect(b.num === 8 ? 3 : 1); doVibrate(14);
                    v14Burst(st, pk.x, pk.y, '#fde047', 10);
                    {
                      const lbl = b.num === 8 ? '8-BALL!!' : (st.pocketedThisShot >= 2 ? `COMBO x${st.pocketedThisShot}!` : 'MASUK!');
                      gnClimax({ x: pk.x, y: pk.y, text: lbl, color: b.num === 8 ? '#fde047' : '#86efac', hitStop: b.num === 8 ? 0.062 : 0.042, shake: b.num === 8 ? 6.5 : 3.5, ringR: b.num === 8 ? 82 : 56, sparks: 12, size: b.num === 8 ? 28 : 22 });
                      if (window.MangaFX && b.num === 8) window.MangaFX.banner('billiard', '8-BALL!!', settings.lang === 'en' ? 'MATCH BALL!' : 'BOLA PENENTU!', { icon: '8ball', color: '#ff2e3b', dur: 0.88 });
                      else if (window.MangaFX && st.pocketedThisShot >= 2) window.MangaFX.speedlines('billiard', 0.65, 0.5, 0.45, 0.35);
                    }
                    v14Pop(st, pk.x, pk.y - 12, settings.lang === 'en' ? (b.num === 8 ? '8-BALL POCKETED!' : `BALL #${b.num} POCKETED!`) : (b.num === 8 ? 'BOLA 8 MASUK!' : `BOLA #${b.num} MASUK!`), '#8ff59f');
                  }
                  break;
                }
              }
              if (inPocket) continue;

              // cushions: rubber thump (not a UI click), slight skid after the rebound
              if (b.x - b.r < ix) { const v0 = Math.abs(b.vx); b.x = ix + b.r; b.vx = v0 * 0.82; if (v0 > 60) sound.playStoneThud(Math.min(150, v0 * 0.2)); GNBall.setSkid(b, 0.35); }
              else if (b.x + b.r > ix + iw) { const v0 = Math.abs(b.vx); b.x = ix + iw - b.r; b.vx = -v0 * 0.82; if (v0 > 60) sound.playStoneThud(Math.min(150, v0 * 0.2)); GNBall.setSkid(b, 0.35); }
              if (b.y - b.r < iy) { const v0 = Math.abs(b.vy); b.y = iy + b.r; b.vy = v0 * 0.82; if (v0 > 60) sound.playStoneThud(Math.min(150, v0 * 0.2)); GNBall.setSkid(b, 0.35); }
              else if (b.y + b.r > iy + ih) { const v0 = Math.abs(b.vy); b.y = iy + ih - b.r; b.vy = -v0 * 0.82; if (v0 > 60) sound.playStoneThud(Math.min(150, v0 * 0.2)); GNBall.setSkid(b, 0.35); }
            }

            for (let i = 0; i < all.length; i++) {
              const a = all[i]; if (a.pocketed) continue;
              for (let j = i + 1; j < all.length; j++) {
                const b = all[j]; if (b.pocketed) continue;
                const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.001, md = a.r + b.r;
                if (d < md) {
                  const nx = dx / d, ny = dy / d, ov = (md - d) * 0.52;
                  a.x -= nx * ov; a.y -= ny * ov; b.x += nx * ov; b.y += ny * ov;
                  const vn = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
                  if (vn < 0) {
                    const jImp = -0.96 * vn;
                    a.vx -= jImp * nx; a.vy -= jImp * ny;
                    b.vx += jImp * nx; b.vy += jImp * ny;
                    GNBall.setSkid(a, 0.55); GNBall.setSkid(b, 0.8);
                    if (-vn > 30) sound.playClink(-vn * 1.1, 1.05);
                  }
                }
              }
            }
          }

          const anyMoving = all.some(b => !b.pocketed && Math.hypot(b.vx, b.vy) > 9);
          if (!anyMoving) {
            for (const b of all) { b.vx = 0; b.vy = 0; }
            st.phaseShot = 'aiming';
            if (st.scratch) {
              st.cue.pocketed = false; st.cue.vx = 0; st.cue.vy = 0; st.cue._sink = null;
              let rx = ix + iw * 0.5, ry = iy + ih * 0.76;
              const isClear = (tx, ty) => !st.balls.some(b => !b.pocketed && Math.hypot(b.x - tx, b.y - ty) < b.r + st.cue.r + 3);
              if (!isClear(rx, ry)) {
                const offsets = [0, -1, 1, -2, 2, -3, 3, -4, 4];
                outer: for (const oy of [0, 1, -1, 2, -2]) {
                  for (const ox of offsets) {
                    const tx = Math.max(ix + st.cue.r + 4, Math.min(ix + iw - st.cue.r - 4, ix + iw * 0.5 + ox * st.cue.r * 2.3));
                    const ty = Math.max(iy + ih * 0.58, Math.min(iy + ih - st.cue.r - 4, iy + ih * 0.76 + oy * st.cue.r * 2.3));
                    if (isClear(tx, ty)) { rx = tx; ry = ty; break outer; }
                  }
                }
              }
              st.cue.x = rx; st.cue.y = ry;
            }
            // Enforce 8-Ball rule: #8 black ball must be pocketed LAST and without a cue-ball scratch!
            if (st.eightPocketed) {
              st.eightPocketed = false;
              const othersLeft = st.balls.filter(b => b.num !== 8 && !b.pocketed).length;
              const illegal8 = othersLeft > 0 || st.scratch;
              if (illegal8) {
                if (st.mode === 'pvp') {
                  const _bpN = (Array.isArray(window._bpPartyNames) && window._bpPartyNames.length >= 2) ? window._bpPartyNames : ['Pemain 1', 'Pemain 2'];
                  const p1N = _bpN[0] || 'Pemain 1', p2N = _bpN[1] || 'Pemain 2';
                  const winN = st.turn === 1 ? p2N : p1N;
                  const reason = othersLeft > 0
                    ? (settings.lang === 'en' ? `8-Ball pocketed before clearing other balls! ${winN} wins!` : `Bola 8 masuk sebelum bola lain habis! ${winN} menang!`)
                    : (settings.lang === 'en' ? `Cue ball scratch on the 8-Ball! ${winN} wins!` : `Foul bola putih saat memasukkan Bola 8! ${winN} menang!`);
                  v14FinishMatch('billiard', true, 3, `${p1N.slice(0, 8)}: ${st.p1Score}`, `${p2N.slice(0, 8)}: ${st.p2Score}`, 0, `${winN.toUpperCase()} ${settings.lang === 'en' ? 'WINS!' : 'MENANG!'}`, '', reason);
                  return;
                } else {
                  const b8 = st.balls.find(b => b.num === 8);
                  if (b8) {
                    b8.pocketed = false; b8.vx = 0; b8.vy = 0; b8._sink = null;
                    let sx8 = ix + iw * 0.5, sy8 = iy + ih * 0.34;
                    const clear8 = (tx, ty) => {
                      if (st.cue && !st.cue.pocketed && Math.hypot(st.cue.x - tx, st.cue.y - ty) < st.cue.r + b8.r + 3) return false;
                      return !st.balls.some(o => o !== b8 && !o.pocketed && Math.hypot(o.x - tx, o.y - ty) < o.r + b8.r + 3);
                    };
                    if (!clear8(sx8, sy8)) {
                      outer8: for (const oy of [0, 1, -1, 2, -2]) {
                        for (const ox of [0, -1, 1, -2, 2, -3, 3]) {
                          const tx = Math.max(ix + b8.r + 4, Math.min(ix + iw - b8.r - 4, ix + iw * 0.5 + ox * b8.r * 2.3));
                          const ty = Math.max(iy + b8.r + 4, Math.min(iy + ih - b8.r - 4, iy + ih * 0.34 + oy * b8.r * 2.3));
                          if (clear8(tx, ty)) { sx8 = tx; sy8 = ty; break outer8; }
                        }
                      }
                    }
                    b8.x = sx8; b8.y = sy8;
                    showToast(othersLeft > 0 ? 'Bola 8 dikembalikan, habiskan bola lain dulu!' : 'Bola 8 dikembalikan karena Foul bola putih!', 2000);
                  }
                }
              }
            }

            if (st.mode === 'pvp' && st.pocketedThisShot > 0 && !st.scratch) {
              if (st.turn === 1) st.p1Score += st.pocketedThisShot;
              else st.p2Score += st.pocketedThisShot;
            }
            const remaining = st.balls.filter(b => !b.pocketed).length;
            this.syncHud();

            if (remaining === 0) {
              if (st.mode === 'pvp') {
                const _bpN = (Array.isArray(window._bpPartyNames) && window._bpPartyNames.length >= 2) ? window._bpPartyNames : ['Pemain 1', 'Pemain 2'];
                const p1N = _bpN[0] || 'Pemain 1', p2N = _bpN[1] || 'Pemain 2';
                const _enBp = settings.lang === 'en'; const w = st.p1Score > st.p2Score ? `${p1N.toUpperCase()} ${_enBp ? 'WINS!' : 'MENANG!'}` : (st.p2Score > st.p1Score ? `${p2N.toUpperCase()} ${_enBp ? 'WINS!' : 'MENANG!'}` : (_enBp ? 'DRAW!' : 'SERI!'));
                v14FinishMatch('billiard', true, 3, `${p1N.slice(0, 8)}: ${st.p1Score}`, `${p2N.slice(0, 8)}: ${st.p2Score}`, 0, w, '', _enBp ? `Final score: ${p1N} (${st.p1Score}) vs ${p2N} (${st.p2Score})` : `Skor akhir: ${p1N} (${st.p1Score}) vs ${p2N} (${st.p2Score})`);
              } else if (st.mode === 'endless') {
                const sc = (st.endlessScore || 0) + st.totalBalls; st.endlessScore = sc;
                st.timeLeft += 40;
                st._keepEndlessTime = true;
                this.initMatch(); showToast(`Meja bersih (15 Bola)! +40 Detik • Total ${sc} bola!`, 2000);
              } else {
                const s = 3;
                v14FinishMatch('billiard', true, s, `${st.totalBalls}/${st.totalBalls}`, kmFmtTime(st.timeLeft), st.totalBalls, 'MEJA BERSIH! MENANG!', 'WAKTU HABIS', settings.lang === 'en' ? `Great shooting! All ${st.totalBalls} balls are pocketed!` : `Sodokanmu mantap! Semua ${st.totalBalls} bola sukses masuk lubang!`);
              }
              return;
            }
            if (st.mode === 'pvp') {
              const _bpN = (Array.isArray(window._bpPartyNames) && window._bpPartyNames.length >= 2) ? window._bpPartyNames : ['Pemain 1', 'Pemain 2'];
              const curN = (st.turn === 1 ? _bpN[0] : _bpN[1]) || (settings.lang === 'en' ? `Player ${st.turn}` : `Pemain ${st.turn}`);
              if (st.pocketedThisShot > 0 && !st.scratch) showToast(`${curN} Masuk! Bonus jalan lagi!`, 1400);
              else {
                st.turn = st.turn === 1 ? 2 : 1;
                const nxtN = (st.turn === 1 ? _bpN[0] : _bpN[1]) || (settings.lang === 'en' ? `Player ${st.turn}` : `Pemain ${st.turn}`);
                showToast(`Giliran ${nxtN}!`, 1300);
              }
              this.syncHud();
            }
          }
        },
        drawPoolBall(c, b) {
          let x = b.x, y = b.y, r = b.r, alpha = 1, dark = 0;
          if (b.pocketed) {
            const sk = b._sink;
            if (!sk || sk.t >= 1) return;
            // drop into the pocket: slide to the centre, shrink and fall into shadow
            const e = 1 - Math.pow(1 - sk.t, 2);
            x = sk.x0 + (sk.px - sk.x0) * e; y = sk.y0 + (sk.py - sk.y0) * e;
            r = b.r * (1 - 0.42 * e); dark = e * 0.85; alpha = 1 - Math.max(0, (sk.t - 0.7) / 0.3);
          }
          c.save();
          if (!b.pocketed) {
            // contact shadow away from the lamp (light comes from the top-left)
            const sh = gnShadowSprite(r * 1.2);
            c.drawImage(sh, x + r * 0.32 - r * 1.2, y + r * 0.42 - r * 1.2, r * 2.4, r * 2.4);
          }
          GNBall.drawPool(c, b, alpha, x, y, r);
          if (dark > 0) { c.globalAlpha = alpha * dark; c.fillStyle = '#000'; c.beginPath(); c.arc(x, y, r + 0.5, 0, Math.PI * 2); c.fill(); }
          c.restore();
        },
        render() {
          const c = this.ctx, v = this.v, st = this.st, tr = this.tableRect(), pks = this.pockets(), sk = v14GetSkin('billiard');
          const ix = tr.x + tr.rail, iy = tr.y + tr.rail, iw = tr.w - tr.rail * 2, ih = tr.h - tr.rail * 2;
          c.setTransform(v.dpr, 0, 0, v.dpr, 0, 0);

          // V80: cache table + billiard room backdrop (auto-rebuilds the instant bp_bg finishes loading!)
          const bpBgId = typeof gnGetActiveBgId === 'function' ? gnGetActiveBgId('billiard') : 'tikar';
          const _bpBgIm = window.GN_NB && typeof window.GN_NB.rawImg === 'function' ? window.GN_NB.rawImg('bp_bg') : (window.GN_NB && window.GN_NB.img ? window.GN_NB.img('bp_bg') : null);
          const bpBgReady = (_bpBgIm && _bpBgIm.complete && _bpBgIm.naturalWidth > 0) ? 1 : 0;
          if (_bpBgIm && !bpBgReady && !_bpBgIm.__bpHooked) {
            _bpBgIm.__bpHooked = true;
            _bpBgIm.addEventListener('load', () => {
              this._tableKey = '';
              try { if (typeof activeView !== 'undefined' && activeView === 'billiard') this.render(); } catch (_) {}
            }, { once: true });
          }
          const tkey = [bpBgId, bpBgReady, v.w, v.h, v.dpr, tr.x, tr.y, tr.w, tr.h].map(n => typeof n === 'string' ? n : Math.round(n * 10)).join('|');
          if (!this._tableCv || this._tableKey !== tkey) {
            this._tableKey = tkey;
            const tcv = this._tableCv || (this._tableCv = document.createElement('canvas'));
            tcv.width = Math.max(1, Math.round(v.w * v.dpr)); tcv.height = Math.max(1, Math.round(v.h * v.dpr));
            {
              const c = tcv.getContext('2d');
              c.setTransform(v.dpr, 0, 0, v.dpr, 0, 0);
              if (window.GN_NB && window.GN_NB.drawCover(c, 'bp_bg', v.w, v.h, 1)) {
                // Classic mahogany billiard lounge floor
              } else {
                c.fillStyle = '#8b6239'; c.fillRect(0, 0, v.w, v.h);
              }

          c.save();
          c.fillStyle = 'rgba(0,0,0,0.52)';
          c.beginPath(); c.roundRect(tr.x + 5, tr.y + 9, tr.w, tr.h, 18); c.fill();
          const wg = c.createLinearGradient(tr.x, tr.y, tr.x + tr.w, tr.y + tr.h);
          wg.addColorStop(0, '#7c3f1c'); wg.addColorStop(0.5, '#52260e'); wg.addColorStop(1, '#361607');
          c.fillStyle = wg; c.beginPath(); c.roundRect(tr.x, tr.y, tr.w, tr.h, 18); c.fill();
          c.strokeStyle = '#c89b4b'; c.lineWidth = 2.5; c.stroke();

          // V33: lamp-lit worsted felt with a cushion lip, not a flat green slab
          const fg = c.createRadialGradient(v.cx, iy + ih * 0.44, 18, v.cx, iy + ih * 0.5, ih * 0.72);
          fg.addColorStop(0, '#22955c'); fg.addColorStop(0.55, '#137447'); fg.addColorStop(1, '#0a4a2d');
          c.fillStyle = fg; c.beginPath(); c.roundRect(ix, iy, iw, ih, 6); c.fill();
          const felt = gnFeltPattern(c);
          if (felt) { c.save(); c.globalAlpha = 0.55; c.fillStyle = felt; c.fill(); c.restore(); }
          c.save(); c.clip();
          c.strokeStyle = 'rgba(0, 20, 8, 0.45)'; c.lineWidth = 10; c.strokeRect(ix - 2, iy - 2, iw + 4, ih + 4);
          c.strokeStyle = 'rgba(120, 230, 160, 0.10)'; c.lineWidth = 2; c.strokeRect(ix + 5, iy + 5, iw - 10, ih - 10);
          c.restore();
          c.strokeStyle = '#06331e'; c.lineWidth = 2; c.beginPath(); c.roundRect(ix, iy, iw, ih, 6); c.stroke();
          // pearl sights on the rails
          const sight = (sx, sy) => { c.fillStyle = 'rgba(0,0,0,0.35)'; c.beginPath(); c.arc(sx + 0.6, sy + 0.8, 2.4, 0, Math.PI * 2); c.fill(); c.fillStyle = '#f3e6c8'; c.beginPath(); c.moveTo(sx, sy - 2.6); c.lineTo(sx + 2.1, sy); c.lineTo(sx, sy + 2.6); c.lineTo(sx - 2.1, sy); c.closePath(); c.fill(); };
          for (let k = 1; k < 4; k++) { const sx = ix + (iw * k) / 4; sight(sx, tr.y + tr.rail * 0.5); sight(sx, tr.y + tr.h - tr.rail * 0.5); }
          for (let k = 1; k < 8; k++) { if (k === 4) continue; const sy = iy + (ih * k) / 8; sight(tr.x + tr.rail * 0.5, sy); sight(tr.x + tr.w - tr.rail * 0.5, sy); }

          c.strokeStyle = 'rgba(255,255,255,0.22)'; c.lineWidth = 1.5;
          c.beginPath(); c.moveTo(ix + 4, iy + ih * 0.76); c.lineTo(ix + iw - 4, iy + ih * 0.76); c.stroke();
          c.fillStyle = 'rgba(255,255,255,0.35)';
          c.beginPath(); c.arc(ix + iw * 0.5, iy + ih * 0.34, 3, 0, Math.PI * 2); c.fill();
          const lampGlow = c.createRadialGradient(ix + iw * 0.5, iy + ih * 0.48, 12, ix + iw * 0.5, iy + ih * 0.48, Math.max(iw, ih) * 0.56);
          lampGlow.addColorStop(0, 'rgba(255, 252, 232, 0.14)');
          lampGlow.addColorStop(0.6, 'rgba(255, 252, 232, 0.03)');
          lampGlow.addColorStop(1, 'rgba(0, 0, 0, 0.16)');
          c.fillStyle = lampGlow;
          c.fillRect(ix, iy, iw, ih);

          for (const pk of pks) {
            // leather pocket with depth
            c.fillStyle = '#2a190e'; c.beginPath(); c.arc(pk.x, pk.y, pk.r + 2.5, 0, Math.PI * 2); c.fill();
            const pg = c.createRadialGradient(pk.x - pk.r * 0.25, pk.y - pk.r * 0.3, pk.r * 0.1, pk.x, pk.y, pk.r);
            pg.addColorStop(0, '#000000'); pg.addColorStop(0.7, '#070403'); pg.addColorStop(1, '#1d120b');
            c.fillStyle = pg; c.beginPath(); c.arc(pk.x, pk.y, pk.r, 0, Math.PI * 2); c.fill();
            c.strokeStyle = 'rgba(214, 170, 96, 0.75)'; c.lineWidth = 1.6; c.beginPath(); c.arc(pk.x, pk.y, pk.r + 2.2, Math.PI * 1.05, Math.PI * 1.75); c.stroke();
          }
          c.restore();

            }
          }
          c.setTransform(1, 0, 0, 1, 0, 0);
          c.drawImage(this._tableCv, 0, 0);
          c.setTransform(v.dpr, 0, 0, v.dpr, 0, 0);

          if (st.phase === 'playing' && st.phaseShot === 'aiming' && st.drag.active && st.cue && !st.cue.pocketed) {
            const dx = st.drag.sx - st.drag.cx, dy = st.drag.sy - st.drag.cy;
            const dist = Math.min(145, Math.hypot(dx, dy));
            if (dist >= 14) {
              const ang = Math.atan2(dy, dx), nx = Math.cos(ang), ny = Math.sin(ang);
              if (settings.aimGuide) {
                let bestT = 260;
                for (const b of st.balls) {
                  if (b.pocketed) continue;
                  const fx = b.x - st.cue.x, fy = b.y - st.cue.y, proj = fx * nx + fy * ny;
                  if (proj <= 0) continue;
                  const perp2 = fx * fx + fy * fy - proj * proj, radSum = st.cue.r + b.r;
                  if (perp2 < radSum * radSum) {
                    const hitT = proj - Math.sqrt(radSum * radSum - perp2);
                    if (hitT > 0 && hitT < bestT) bestT = hitT;
                  }
                }
                c.save(); c.strokeStyle = 'rgba(255,255,255,0.78)'; c.lineWidth = 2; c.setLineDash([6, 6]);
                c.beginPath(); c.moveTo(st.cue.x, st.cue.y); c.lineTo(st.cue.x + nx * bestT, st.cue.y + ny * bestT); c.stroke();
                c.setLineDash([]);
                c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = 1.6;
                c.beginPath(); c.arc(st.cue.x + nx * bestT, st.cue.y + ny * bestT, st.cue.r, 0, Math.PI * 2); c.stroke();
                c.restore();
              }
              const pullBack = st.cue.r + 8 + dist * 0.42, cueLen = 186;
              const tipX = st.cue.x - nx * pullBack, tipY = st.cue.y - ny * pullBack;
              const buttX = tipX - nx * cueLen, buttY = tipY - ny * cueLen;
              const px = -ny, py = nx; // perpendicular unit vector across cue thickness
              const rTip = 2.6, rMid = 4.2, rButt = 5.6;

              c.save();
              // 1. Cast shadow on green felt
              c.fillStyle = 'rgba(0, 0, 0, 0.38)';
              c.beginPath();
              c.moveTo(tipX + px * rTip + 4, tipY + py * rTip + 6);
              c.lineTo(buttX + px * rButt + 4, buttY + py * rButt + 6);
              c.lineTo(buttX - px * rButt + 4, buttY - py * rButt + 6);
              c.lineTo(tipX - px * rTip + 4, tipY - py * rTip + 6);
              c.closePath(); c.fill();

              // 2. Tapered Maple Shaft (tip -> joint) with 3D cylindrical shading
              const jointT = 0.46;
              const jx = tipX + (buttX - tipX) * jointT, jy = tipY + (buttY - tipY) * jointT;
              const sg = c.createLinearGradient(jx + px * rMid, jy + py * rMid, jx - px * rMid, jy - py * rMid);
              sg.addColorStop(0, '#a8743c'); sg.addColorStop(0.32, '#fff5e0'); sg.addColorStop(0.68, '#eab97a'); sg.addColorStop(1, '#7a4f22');
              c.fillStyle = sg;
              c.beginPath();
              c.moveTo(tipX + px * rTip, tipY + py * rTip);
              c.lineTo(jx + px * rMid, jy + py * rMid);
              c.lineTo(jx - px * rMid, jy - py * rMid);
              c.lineTo(tipX - px * rTip, tipY - py * rTip);
              c.closePath(); c.fill();

              // 3. Inlaid Butt Sleeve (joint -> butt) with 3D cylindrical highlight
              const bg = c.createLinearGradient(buttX + px * rButt, buttY + py * rButt, buttX - px * rButt, buttY - py * rButt);
              bg.addColorStop(0, '#111827'); bg.addColorStop(0.30, '#ffffff'); bg.addColorStop(0.55, sk.col); bg.addColorStop(1, '#09090b');
              c.fillStyle = bg;
              c.beginPath();
              c.moveTo(jx + px * rMid, jy + py * rMid);
              c.lineTo(buttX + px * rButt, buttY + py * rButt);
              c.lineTo(buttX - px * rButt, buttY - py * rButt);
              c.lineTo(jx - px * rMid, jy - py * rMid);
              c.closePath(); c.fill();

              // 4. Brass Joint Collar Ring
              const j2x = jx - nx * 4, j2y = jy - ny * 4;
              c.fillStyle = '#facc15';
              c.beginPath();
              c.moveTo(jx + px * rMid, jy + py * rMid);
              c.lineTo(j2x + px * (rMid + 0.15), j2y + py * (rMid + 0.15));
              c.lineTo(j2x - px * (rMid + 0.15), j2y - py * (rMid + 0.15));
              c.lineTo(jx - px * rMid, jy - py * rMid);
              c.closePath(); c.fill();

              // 5. Rubber Butt Bumper
              const b2x = buttX + nx * 6, b2y = buttY + ny * 6;
              c.fillStyle = '#18181b';
              c.beginPath();
              c.moveTo(b2x + px * (rButt - 0.15), b2y + py * (rButt - 0.15));
              c.lineTo(buttX + px * rButt, buttY + py * rButt);
              c.lineTo(buttX - px * rButt, buttY - py * rButt);
              c.lineTo(b2x - px * (rButt - 0.15), b2y - py * (rButt - 0.15));
              c.closePath(); c.fill();

              // 6. Ivory Ferrule + 3D Chalked Leather Tip
              const fx = tipX - nx * 6, fy = tipY - ny * 6;
              c.fillStyle = '#f8fafc';
              c.beginPath();
              c.moveTo(tipX + px * rTip, tipY + py * rTip);
              c.lineTo(fx + px * (rTip + 0.12), fy + py * (rTip + 0.12));
              c.lineTo(fx - px * (rTip + 0.12), fy - py * (rTip + 0.12));
              c.lineTo(tipX - px * rTip, tipY - py * rTip);
              c.closePath(); c.fill();

              c.fillStyle = '#0284c7';
              c.beginPath(); c.arc(tipX, tipY, rTip, 0, Math.PI * 2); c.fill();
              c.fillStyle = 'rgba(255,255,255,0.55)';
              c.beginPath(); c.arc(tipX + px * 0.7, tipY + py * 0.7, rTip * 0.36, 0, Math.PI * 2); c.fill();
              c.restore();
            }
          }

          for (const b of st.balls) this.drawPoolBall(c, b);
          this.drawPoolBall(c, st.cue);
          v14DrawFx(c, st);
        }
      });

      
            if (window._gnMarkGameReady) window._gnMarkGameReady('billiard');
})();

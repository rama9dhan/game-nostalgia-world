(() => {
  'use strict';
/* =====================================================================
         V31 UPGRADED GAME 1: GASING MODERN (BEYBLADE BURST STADIUM • SOLO & 1 vs 1)
         ===================================================================== */
      v14Register({
        id: 'beyblade', p: 'bx', title: 'Gasing Modern', salt: 23,
        skins: v14MakeSkins(
          [['Valtryek Biru','Blue Valtryek'],['Valkyrie Emas','Solar Gold'],['Spryzen Merah','Crimson Fang'],['Dranzer Ungu','Violet Striker'],['Eclipse Hitam','Shadow X']],
          [['#1d78e6','#0b336e'],['#f59e0b','#92400e'],['#dc2626','#7f1d1d'],['#8b5cf6','#4c1d95'],['#1e293b','#ef4444']]
        ),
        chapters: v14MakeChaps([['Stadion Pemula','Rookie Bowl'],['Benturan Baja','Metal Clash'],['Putaran Turbo','Turbo Spin'],['Arena Turnamen','Pro Stadium'],['Juara Dunia X','World Finals']]),
        buildSpec: (lvl) => ({ level: lvl, enemies: lvl >= 31 ? 2 : 1, aiSpin: 92 + lvl * 1.4, aiAggro: Math.min(1.0, 0.35 + lvl * 0.014), timeSec: Math.max(30, Math.round(48 - (lvl - 1) * 0.36)) + (lvl >= 31 ? 12 : 0) }),
        buildEndlessSpec: () => ({ level: 1, enemies: 1, aiSpin: 100, aiAggro: 0.65 }),
        stadium() {
          const v = this.v, sb = gnSafeBounds('view-beyblade', { minTop: 92, minBot: 54 });
          const availH = Math.max(240, v.h - sb.top - sb.bot - 8);
          const r = Math.min(v.w * 0.465, availH * 0.485, 250);
          return { cx: v.cx, cy: sb.top + availH * 0.5, r };
        },
        initMatch() {
          const st = this.st, sd = this.stadium(), sk = v14GetSkin('beyblade');
          st.ko = 0; if (!st._keepWave) st.wave = 1; st._keepWave = false;
          st.clashFlash = 0;
          st.hitStop = 0;
          st.bolts = [];
          st.burstParts = [];
          st.finishType = 'spin';
          st.p1Drag = { active: false, ptr: null, sx: 0, sy: 0, cx: 0, cy: 0 };
          st.p2Drag = { active: false, ptr: null, sx: 0, sy: 0, cx: 0, cy: 0 };
          const makeBlade = (x, y, col, acc, glow, spin, isPlayer, team, emblem) => ({
            x, y, vx: (Math.random()-0.5)*36, vy: (Math.random()-0.5)*36,
            r: 26, angle: Math.random() * Math.PI * 2, spin, maxSpin: spin,
            tilt: 0, fallTimer: 0, state: 'spinning',
            col, acc, glow, emblem, isPlayer, team,
            aiCd: 0.95 + Math.random()*0.6,
            attackTimer: 0,
            trail: [], lastHitTime: -9, lastHitImp: 0
          });
          const p1Glow = sk.col === '#1d78e6' ? '#38bdf8' : (sk.col === '#f59e0b' ? '#fde047' : (sk.col === '#dc2626' ? '#fb7185' : '#c084fc'));
          const p1Spin = st.mode === 'pvp' ? 100 : 100 * (sk.bonus || 1);
          st.blades = [makeBlade(sd.cx, sd.cy + sd.r * 0.44, sk.col, sk.acc, p1Glow, p1Spin, true, 1, 'dragon')];
          if (st.mode === 'pvp') {
            const _bxN = (Array.isArray(window._bxPartyNames) && window._bxPartyNames.length >= 2) ? window._bxPartyNames : ['Pemain 1', 'Pemain 2'];
            const p1N = _bxN[0] || 'Pemain 1', p2N = _bxN[1] || 'Pemain 2';
            st.blades.push(makeBlade(sd.cx, sd.cy - sd.r * 0.44, '#1f2430', '#dc2626', '#facc15', 100, true, 2, 'phoenix'));
            document.getElementById('bx-lbl-s1').textContent = p1N.slice(0, 10);
            document.getElementById('bx-lbl-s2').textContent = p2N.slice(0, 10);
            document.getElementById('bx-hint-pill').textContent = settings.lang === 'en' ? `1 vs 1: ${p1N} (Bottom) & ${p2N} (Top) pull together for a Burst clash!` : `1 vs 1: ${p1N} (Bawah) & ${p2N} (Atas) tarik barengan buat adu Burst!`;
          } else {
            const enBx = settings.lang === 'en';
            document.getElementById('bx-lbl-s1').textContent = enBx ? 'YOUR SPIN' : 'SPINMU';
            document.getElementById('bx-lbl-s2').textContent = enBx ? 'RIVAL' : 'LAWAN';
            document.getElementById('bx-hint-pill').textContent = enBx ? 'Pull back & release to slam the rival Battle Top until it bursts or topples!' : 'Tarik mundur & lepas buat hantam Gasing Modern lawan sampai Burst atau tumbang!';
            const nEn = st.mode === 'endless' ? (st.wave >= 3 ? 2 : 1) : st.spec.enemies;
            const enCols = [
              ['#1f2430','#dc2626','#facc15','phoenix'],
              ['#b91c1c','#450a0a','#fb923c','fang'],
              ['#7e22ce','#2e1065','#38bdf8','bolt']
            ];
            for (let i = 0; i < nEn; i++) {
              const ox = nEn === 1 ? 0 : (i === 0 ? -sd.r * 0.36 : sd.r * 0.36);
              const [ec, ea, eg, em] = enCols[(st.level - 1 + i) % enCols.length];
              st.blades.push(makeBlade(sd.cx + ox, sd.cy - sd.r * 0.42, ec, ea, eg, st.spec.aiSpin, false, 2, em));
            }
          }
          st.timeSec = (st.mode === 'level' || st.mode === 'daily') ? (st.spec.timeSec || 48) : 0;
          st.timeLeft = st.timeSec;
          st.lastWholeSec = Math.ceil(st.timeLeft);
          if (st.timeSec > 0) gnTimerShow(st.timeLeft, 10); else gnTimerHide();
          this.syncHud();
        },
        spawnBurstPieces(st, b) {
          const baseAng = Math.random() * Math.PI * 2;
          const kinds = ['layer', 'disc', 'tip'];
          kinds.forEach((kind, idx) => {
            const a = baseAng + idx * (Math.PI * 2 / 3) + (Math.random() - 0.5) * 0.4;
            const spd = 140 + Math.random() * 130;
            st.burstParts.push({
              kind, x: b.x, y: b.y,
              vx: Math.cos(a) * spd + b.vx * 0.35,
              vy: Math.sin(a) * spd + b.vy * 0.35,
              z: 10 + idx * 8, vz: 180 + Math.random() * 90,
              ang: b.angle + idx, vang: (Math.random() > 0.5 ? 1 : -1) * (10 + Math.random() * 10),
              r: b.r, col: b.col, acc: b.acc, glow: b.glow, life: 2.2
            });
          });
        },
        spawnLightning(st, x, y, count) {
          for (let k = 0; k < count; k++) {
            const ang = Math.random() * Math.PI * 2;
            const len = 26 + Math.random() * 34;
            const pts = [{ x, y }];
            const segs = 4;
            for (let s = 1; s <= segs; s++) {
              const t = s / segs;
              const j = (s < segs) ? (Math.random() - 0.5) * 16 : 0;
              pts.push({
                x: x + Math.cos(ang) * len * t - Math.sin(ang) * j,
                y: y + Math.sin(ang) * len * t + Math.cos(ang) * j
              });
            }
            st.bolts.push({ pts, life: 0.18 + Math.random() * 0.1, maxLife: 0.28, col: Math.random() > 0.4 ? '#fef08a' : '#ffffff' });
          }
        },
        syncHud() {
          const st = this.st, p1 = st.blades[0], p2 = st.blades[1];
          const s1 = p1 ? `${Math.max(0, Math.round(p1.spin))}%` : '0%';
          if (st.mode === 'pvp') {
            const s2 = p2 ? `${Math.max(0, Math.round(p2.spin))}%` : '0%';
            v14Hud('beyblade', s1, s2, p1 && p1.spin < 25);
          } else {
            const alive = st.blades.filter(b => b.team === 2 && b.state !== 'down' && b.state !== 'burst').length;
            const total = st.blades.filter(b => b.team === 2).length;
            v14Hud('beyblade', s1, st.mode === 'endless' ? `W${st.wave}` : `${total - alive}/${total}`, p1 && p1.spin < 25);
          }
        },
        bindInputs() {
          const c = this.canvas;
          c.addEventListener('pointerdown', (e) => {
            if (activeView !== 'beyblade' || this.st.phase !== 'playing') return;
            e.preventDefault(); sound.unlock();
            const r = c.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
            const st = this.st, sd = this.stadium();
            if (st.mode === 'pvp' && y < sd.cy) {
              if (!st.p2Drag.active) st.p2Drag = { active: true, ptr: e.pointerId, sx: x, sy: y, cx: x, cy: y };
            } else {
              if (!st.p1Drag.active) st.p1Drag = { active: true, ptr: e.pointerId, sx: x, sy: y, cx: x, cy: y };
            }
            if (c.setPointerCapture) { try { c.setPointerCapture(e.pointerId); } catch (_) {} }
          });
          const cancelDrag = (e) => {
            const st = this.st;
            if (st.p1Drag && st.p1Drag.active && (!e || st.p1Drag.ptr === e.pointerId)) { st.p1Drag.active = false; st.p1Drag.ptr = null; }
            if (st.p2Drag && st.p2Drag.active && (!e || st.p2Drag.ptr === e.pointerId)) { st.p2Drag.active = false; st.p2Drag.ptr = null; }
          };
          c.addEventListener('pointermove', (e) => {
            if (this.st.phase !== 'playing') { cancelDrag(e); return; }
            const r = c.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
            if (this.st.p1Drag.active && this.st.p1Drag.ptr === e.pointerId) { this.st.p1Drag.cx = x; this.st.p1Drag.cy = y; }
            if (this.st.p2Drag.active && this.st.p2Drag.ptr === e.pointerId) { this.st.p2Drag.cx = x; this.st.p2Drag.cy = y; }
          });
          const endDrag = (e) => {
            const st = this.st;
            if (st.phase !== 'playing') { cancelDrag(e); return; }
            const launch = (drag, blade) => {
              drag.active = false; drag.ptr = null;
              if (!blade || blade.state === 'falling' || blade.state === 'down' || blade.state === 'burst') return;
              const dx = drag.sx - drag.cx, dy = drag.sy - drag.cy, dist = Math.min(130, Math.hypot(dx, dy));
              if (dist < 14) return;
              if ((blade.cd || 0) > st.time) return; // V33: no spam-flicking
              blade.cd = st.time + 0.4;
              const pwr = dist / 130;
              blade.vx += (dx / dist) * (260 + pwr * 390);
              blade.vy += (dy / dist) * (260 + pwr * 390);
              blade.attackTimer = 0.78;
              blade.spin = Math.max(8, blade.spin - 1.2);
              sound.playLaunch(pwr); doVibrate(10);
              document.getElementById('bx-hint-pill').classList.add('fade');
            };
            if (st.p1Drag.active && st.p1Drag.ptr === e.pointerId) launch(st.p1Drag, st.blades[0]);
            if (st.p2Drag.active && st.p2Drag.ptr === e.pointerId) launch(st.p2Drag, st.blades[1]);
          };
          c.addEventListener('pointerup', endDrag);
          c.addEventListener('pointercancel', cancelDrag);
        },
        update(dt) {
          const st = this.st;
          if (st.phase !== 'playing') {
            if (st.p1Drag && st.p1Drag.active) { st.p1Drag.active = false; st.p1Drag.ptr = null; }
            if (st.p2Drag && st.p2Drag.active) { st.p2Drag.active = false; st.p2Drag.ptr = null; }
            return;
          }
          if (st.hitStop > 0) {
            st.hitStop = Math.max(0, st.hitStop - dt);
            v14TickFx(st, dt * 0.45);
            return;
          }
          st.time += dt;
          if (st.clashFlash > 0) st.clashFlash = Math.max(0, st.clashFlash - dt);
          if (st.timeSec > 0) {
            st.timeLeft -= dt;
            const nw = gnTickBeep(st.lastWholeSec, st.timeLeft);
            if (nw !== st.lastWholeSec) { st.lastWholeSec = nw; gnTimerShow(st.timeLeft, 10); }
            if (st.timeLeft <= 0) {
              st.timeLeft = 0; gnTimerHide();
              const p1 = st.blades[0];
              const ens = st.blades.filter(b => b.team === 2);
              const aliveEns = ens.filter(b => b.state !== 'down' && b.state !== 'burst');
              const koCnt = ens.length - aliveEns.length;
              const bestEnSpin = aliveEns.length ? Math.max(...aliveEns.map(e => e.spin)) : 0;
              const p1Spin = p1 ? p1.spin : 0;
              const winBySpin = p1Spin > bestEnSpin;
              const lead = p1Spin - bestEnSpin;
              const stars = winBySpin ? (lead >= 32 || koCnt >= 1 ? 3 : (lead >= 14 ? 2 : 1)) : 0;
              const prog = (bestEnSpin > 0 && p1Spin >= bestEnSpin * 0.8) ? 0.65 : (ens.length > 0 ? (koCnt + Math.min(0.9, p1Spin / Math.max(1, p1Spin + bestEnSpin))) / ens.length : 0);
              v14FinishMatch('beyblade', winBySpin, stars, `${Math.round(p1Spin)}%`, `KO ${koCnt}/${ens.length}`, st.wave - 1,
                settings.lang === 'en' ? "TIME'S UP! SPIN WIN!" : 'WAKTU HABIS! MENANG SPIN!',
                settings.lang === 'en' ? "TIME'S UP!" : 'WAKTU HABIS!',
                winBySpin ? (settings.lang === 'en' ? `Your spin (${Math.round(p1Spin)}%) beat the rival (${Math.round(bestEnSpin)}%)!` : `Putaranmu (${Math.round(p1Spin)}%) unggul atas lawan (${Math.round(bestEnSpin)}%)!`) : (settings.lang === 'en' ? `Your spin ${Math.round(p1Spin)}% vs rival ${Math.round(bestEnSpin)}%.` : `Putaranmu ${Math.round(p1Spin)}% vs lawan ${Math.round(bestEnSpin)}%.`),
                prog);
              return;
            }
          }
          for (let i = st.bolts.length - 1; i >= 0; i--) {
            st.bolts[i].life -= dt;
            if (st.bolts[i].life <= 0) st.bolts.splice(i, 1);
          }
          const sd = this.stadium();
          for (let i = st.burstParts.length - 1; i >= 0; i--) {
            const p = st.burstParts[i];
            p.life -= dt;
            p.vz -= 540 * dt;
            p.z += p.vz * dt;
            if (p.z < 0) {
              p.z = 0;
              if (Math.abs(p.vz) > 45) {
                p.vz = -p.vz * 0.48;
                p.vx *= 0.78; p.vy *= 0.78;
                sound.playCarromClack(0.25);
              } else {
                p.vz = 0;
                p.vx *= Math.pow(0.84, dt * 60); p.vy *= Math.pow(0.84, dt * 60);
                p.vang *= Math.pow(0.85, dt * 60);
              }
            }
            p.x += p.vx * dt; p.y += p.vy * dt;
            p.ang += p.vang * dt;
            const pd = Math.hypot(p.x - sd.cx, p.y - sd.cy), pMax = sd.r - 12;
            if (pd > pMax) {
              const nx = (p.x - sd.cx) / pd, ny = (p.y - sd.cy) / pd;
              p.x = sd.cx + nx * pMax; p.y = sd.cy + ny * pMax;
              const vn = p.vx * nx + p.vy * ny;
              if (vn > 0) { p.vx -= 1.55 * vn * nx; p.vy -= 1.55 * vn * ny; }
            }
            if (p.life <= 0) st.burstParts.splice(i, 1);
          }

          v14TickFx(st, dt);

          for (const b of st.blades) {
            if (b.state === 'down') continue;
            if (b.state === 'burst') {
              b.fallTimer += dt;
              if (b.fallTimer >= 0.78) b.state = 'down';
              continue;
            }
            if (b.state === 'falling') {
              b.fallTimer += dt;
              b.vx *= Math.pow(0.84, dt * 60); b.vy *= Math.pow(0.84, dt * 60);
              b.x += b.vx * dt; b.y += b.vy * dt;
              b.tilt = Math.min(1.0, b.fallTimer / 0.72);
              b.angle += dt * Math.max(0, 8 * (1 - b.tilt));
              if (b.fallTimer >= 0.78) {
                b.state = 'down';
                sound.playStoneThud(220);
                v14Pop(st, b.x, b.y - 16, b.team === 1 ? 'P1 TUMBANG!' : 'SPIN FINISH!', '#ffe066');
              }
              continue;
            }
            if (b.attackTimer > 0) b.attackTimer = Math.max(0, b.attackTimer - dt);
            const dxC = sd.cx - b.x, dyC = sd.cy - b.y, distC = Math.hypot(dxC, dyC) || 1;
            const slope = Math.min(1, distC / sd.r);
            b.vx += (dxC / distC) * slope * 215 * dt;
            b.vy += (dyC / distC) * slope * 215 * dt;
            b.vx += (-dyC / distC) * 30 * dt;
            b.vy += (dxC / distC) * 30 * dt;

            if (!b.isPlayer) {
              b.aiCd -= dt;
              if (b.aiCd <= 0 && st.blades[0] && st.blades[0].state !== 'down' && st.blades[0].state !== 'burst') {
                b.aiCd = Math.max(0.72, 1.82 - st.spec.aiAggro * 0.85);
                const t = st.blades[0], adx = t.x - b.x, ady = t.y - b.y, ad = Math.hypot(adx, ady) || 1;
                const spd = 225 + st.spec.aiAggro * 215;
                b.vx += (adx / ad) * spd; b.vy += (ady / ad) * spd;
                b.attackTimer = 0.68;
              }
            }

            b.x += b.vx * dt; b.y += b.vy * dt;
            b.vx *= Math.pow(0.988, dt * 60); b.vy *= Math.pow(0.988, dt * 60);

            if (Math.hypot(b.vx, b.vy) > 95) {
              b.trail.push({ x: b.x, y: b.y, a: 0.45 });
              if (b.trail.length > 7) b.trail.shift();
            }
            for (const tr of b.trail) tr.a *= 0.86;

            const nd = Math.hypot(b.x - sd.cx, b.y - sd.cy), maxR = sd.r - b.r - 7;
            if (nd > maxR) {
              const nx = (b.x - sd.cx) / nd, ny = (b.y - sd.cy) / nd;
              b.x = sd.cx + nx * maxR; b.y = sd.cy + ny * maxR;
              const vn = b.vx * nx + b.vy * ny;
              if (vn > 0) {
                b.vx -= 1.82 * vn * nx; b.vy -= 1.82 * vn * ny;
                // Grooved Xtreme Rail slight tangential whip (ZERO spin penalty on wall contact!)
                b.vx += (-ny) * Math.min(85, vn * 0.22);
                b.vy += (nx) * Math.min(85, vn * 0.22);
                sound.playCarromClack(Math.min(0.85, vn / 360));
                v14Burst(st, b.x + nx * b.r * 0.85, b.y + ny * b.r * 0.85, '#fde047', 5);
              }
            }

            // Gentle stamina decay so battles are decided by direct clashes, not instant spin-out!
            b.spin = Math.max(0, b.spin - (0.78 + (1 - Math.min(1, b.spin / 100)) * 0.65) * dt);
            b.angle += dt * (5 + (b.spin / 100) * 38);
            b.state = b.spin < 28 ? 'wobbling' : 'spinning';
            b.tilt = b.spin < 28 ? (1 - b.spin / 28) * 0.36 : 0;
            if (b.spin <= 0) {
              const recentHardHit = (st.time - b.lastHitTime) < 0.65 && b.lastHitImp > 80;
              if (recentHardHit) {
                b.state = 'burst'; b.fallTimer = 0;
                st.finishType = 'burst';
                st.hitStop = 0.09;
                st.clashFlash = 0.24;
                this.spawnBurstPieces(st, b);
                this.spawnLightning(st, b.x, b.y, 7);
                v14Burst(st, b.x, b.y, '#fef08a', 20);
                v14Burst(st, b.x, b.y, b.glow, 14);
                sound.playTamiyaCrash();
                gnShake(10, 0.22); doVibrate(26);
                v14Pop(st, b.x, b.y - 20, 'BURST FINISH!!', '#fef08a');
                gnClimax({ x: b.x, y: b.y, text: 'BURST!!', color: '#fde047', hitStop: 0.068, shake: 9, ringR: 98, sparks: 22, size: 30 });
              } else {
                b.state = 'falling'; b.fallTimer = 0;
                st.finishType = 'spin';
                sound.playTamiyaCrash();
              }
            }
          }

          for (let i = 0; i < st.blades.length; i++) {
            const a = st.blades[i];
            if (a.state === 'down' || a.state === 'falling' || a.state === 'burst') continue;
            for (let j = i + 1; j < st.blades.length; j++) {
              const b = st.blades[j];
              if (b.state === 'down' || b.state === 'falling' || b.state === 'burst') continue;
              const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.01, minD = a.r + b.r;
              if (d < minD) {
                const nx = dx / d, ny = dy / d, ov = (minD - d) * 0.56;
                a.x -= nx * ov; a.y -= ny * ov; b.x += nx * ov; b.y += ny * ov;
                const rvx = b.vx - a.vx, rvy = b.vy - a.vy, vn = rvx * nx + rvy * ny;
                if (vn < 0) {
                  const imp = -vn;
                  // Measure each blade's closing velocity into the opponent BEFORE elastic rebound
                  const vAInto = Math.max(0, a.vx * nx + a.vy * ny);
                  const vBInto = Math.max(0, -(b.vx * nx + b.vy * ny));
                  const aStriking = (a.attackTimer > 0 && vAInto > 65) || (vAInto > vBInto + 85);
                  const bStriking = (b.attackTimer > 0 && vBInto > 65) || (vBInto > vAInto + 85);

                  const jVal = imp * 0.98 + 95;
                  a.vx -= jVal * nx; a.vy -= jVal * ny;
                  b.vx += jVal * nx; b.vy += jVal * ny;

                  const mx = (a.x + b.x) * 0.5, my = (a.y + b.y) * 0.5;
                  const baseDmg = Math.min(11.5, 3.2 + imp * 0.018);

                  if (aStriking && bStriking) {
                    // Mutual head-on clash: BOTH aimed and struck together -> both lose spin!
                    a.spin = Math.max(0, a.spin - baseDmg * 0.85);
                    b.spin = Math.max(0, b.spin - baseDmg * 0.85);
                    a.lastHitTime = st.time; a.lastHitImp = imp + vBInto * 0.4;
                    b.lastHitTime = st.time; b.lastHitImp = imp + vAInto * 0.4;
                    a.attackTimer = 0; b.attackTimer = 0;
                    if (imp > 170) v14Pop(st, mx, my - 18, settings.lang === 'en' ? 'CLASH!!' : 'ADU KUAT!!', '#fde047');
                  } else if (aStriking && !bStriking) {
                    // A struck B first -> ONLY defender B loses spin!
                    b.spin = Math.max(0, b.spin - baseDmg * 1.15);
                    b.lastHitTime = st.time; b.lastHitImp = imp + vAInto * 0.55;
                    a.attackTimer = Math.min(a.attackTimer, 0.14);
                    if (imp > 190) v14Pop(st, b.x, b.y - 18, a.isPlayer ? 'HANTAM!' : 'KENA HIT!', a.isPlayer ? '#86efac' : '#fca5a5');
                  } else if (bStriking && !aStriking) {
                    // B struck A first -> ONLY defender A loses spin!
                    a.spin = Math.max(0, a.spin - baseDmg * 1.15);
                    a.lastHitTime = st.time; a.lastHitImp = imp + vBInto * 0.55;
                    b.attackTimer = Math.min(b.attackTimer, 0.14);
                    if (imp > 190) v14Pop(st, a.x, a.y - 18, b.isPlayer ? 'HANTAM!' : 'KENA HIT!', b.isPlayer ? '#86efac' : '#fca5a5');
                  } else if (imp > 130) {
                    // Uncharged drift bump: only the slower passive blade takes minor graze
                    if (vAInto >= vBInto) {
                      b.spin = Math.max(0, b.spin - baseDmg * 0.45);
                      b.lastHitTime = st.time; b.lastHitImp = imp;
                    } else {
                      a.spin = Math.max(0, a.spin - baseDmg * 0.45);
                      a.lastHitTime = st.time; a.lastHitImp = imp;
                    }
                  }

                  st.clashFlash = Math.min(0.22, 0.08 + imp * 0.0005);
                  v14Burst(st, mx, my, '#fef08a', 14);
                  v14Burst(st, mx, my, '#ffffff', 6);
                  this.spawnLightning(st, mx, my, imp > 180 ? 5 : 3);
                  if (imp > 240) st.hitStop = 0.045;
                  sound.playClink(Math.max(190, imp * 1.45), 1.2);
                  gnShake(Math.min(8, imp * 0.018), 0.14); doVibrate(16);
                  if (window.MangaFX && imp > 135) window.MangaFX.speedlines('beyblade', Math.min(0.95, 0.52 + imp / 520), mx / Math.max(1, window.innerWidth), my / Math.max(1, window.innerHeight), 0.30);
                }
              }
            }
          }

          this.syncHud();
          const p1 = st.blades[0];
          const isKO = (b) => b.state === 'down' || b.state === 'falling' || b.state === 'burst';
          const p1KO = isKO(p1);
          const p2AllKO = st.blades.filter(b => b.team === 2).every(isKO);
          const anyAnimatingKO = st.blades.some(b => b.state === 'falling' || b.state === 'burst');
          if ((p1KO || p2AllKO) && anyAnimatingKO) return;

          if (p1.state === 'down' && p2AllKO) {
            if (st.mode === 'pvp') {
              v14FinishMatch('beyblade', true, 0, 'P1: KO', 'P2: KO', 0, 'SERI! DUA-DUANYA TUMBANG!', '', 'Dua gasing modern jatuh barengan. Ayo tanding ulang!');
            } else if (st.mode === 'endless') {
              const loseT = st.finishType === 'burst' ? 'GASINGMU PECAH (BURST)!' : 'GASING MODERN TUMBANG!';
              v14FinishMatch('beyblade', true, 0, '0%', `Wave ${st.wave}`, st.wave - 1, 'SELESAI!', loseT, 'Dua gasing tumbang barengan! Perjalanan Endless berakhir di Wave ' + st.wave + '.');
            } else {
              v14FinishMatch('beyblade', false, 0, '0%', 'SERI', 0, '', 'SERI!', 'Dua gasing tumbang barengan. Hantam lebih kencang sebelum putaranmu habis!');
            }
          } else if (p1.state === 'down') {
            if (st.mode === 'pvp') {
              const _bxN = (Array.isArray(window._bxPartyNames) && window._bxPartyNames.length >= 2) ? window._bxPartyNames : ['Pemain 1', 'Pemain 2'];
              const p1N = _bxN[0] || 'Pemain 1', p2N = _bxN[1] || 'Pemain 2';
              const title = st.finishType === 'burst' ? `BURST! ${p2N.toUpperCase()} MENANG!` : `${p2N.toUpperCase()} MENANG!`;
              v14FinishMatch('beyblade', true, 3, `${p1N.slice(0, 8)}: KO`, `${p2N.slice(0, 8)} WIN`, 0, title, '', `Gasing Modern ${p2N} mendominasi stadion!`);
            } else {
              const loseT = st.finishType === 'burst' ? 'GASINGMU PECAH (BURST)!' : 'GASING MODERN TUMBANG!';
              v14FinishMatch('beyblade', st.mode === 'endless', 0, '0%', `Wave ${st.wave}`, st.wave - 1, 'SELESAI!', loseT, 'Putaranmu habis duluan! Coba hantam lebih kencang!');
            }
          } else if (p2AllKO) {
            if (st.mode === 'pvp') {
              const _bxN = (Array.isArray(window._bxPartyNames) && window._bxPartyNames.length >= 2) ? window._bxPartyNames : ['Pemain 1', 'Pemain 2'];
              const p1N = _bxN[0] || 'Pemain 1', p2N = _bxN[1] || 'Pemain 2';
              const title = st.finishType === 'burst' ? `BURST! ${p1N.toUpperCase()} MENANG!` : `${p1N.toUpperCase()} MENANG!`;
              v14FinishMatch('beyblade', true, 3, `${p1N.slice(0, 8)} WIN`, `${p2N.slice(0, 8)}: KO`, 0, title, '', `Gasing Modern ${p1N} sukses menghancurkan lawan di stadion!`);
            } else if (st.mode === 'endless') {
              st.wave += 1; st._keepWave = true; this.initMatch();
              showToast(`Wave ${st.wave}! Lawan baru masuk stadion!`, 1600);
            } else {
              gnTimerHide(); const bxTf = st.timeSec > 0 ? st.timeLeft / st.timeSec : 0; const s = st.finishType === 'burst' ? 3 : ((p1.spin >= 55 || bxTf >= 0.35) ? 3 : ((p1.spin >= 28 || bxTf >= 0.15) ? 2 : 1));
              const winTitle = st.finishType === 'burst' ? 'BURST FINISH! MENANG!' : 'SPIN FINISH! MENANG!';
              const winDesc = st.finishType === 'burst'
                ? 'Gokil! Benturan kerasmu bikin Gasing Modern lawan pecah berkeping-keping!'
                : 'Keren! Gasing Modern lawan kehilangan putaran dan jatuh!';
              v14FinishMatch('beyblade', true, s, `${Math.round(p1.spin)}%`, st.finishType === 'burst' ? 'BURST!' : 'KO!', st.wave, winTitle, 'KALAH', winDesc);
            }
          }
        },
        drawBurstPart(c, p) {
          c.save();
          const lift = p.z * 0.55;
          const sc = 1 + p.z * 0.004;
          // shadow
          c.fillStyle = 'rgba(20, 4, 8, 0.42)';
          c.beginPath(); c.ellipse(p.x + 3, p.y + 5, p.r * 0.58, p.r * 0.42, 0, 0, Math.PI * 2); c.fill();
          c.translate(p.x, p.y - lift);
          c.scale(sc, sc);
          c.rotate(p.ang);
          if (p.kind === 'disc') {
            // Metallic slotted Forge Disc
            c.fillStyle = '#cbd5e1'; c.strokeStyle = '#334155'; c.lineWidth = 1.8;
            c.beginPath();
            for (let i = 0; i < 8; i++) {
              const a = (i / 8) * Math.PI * 2, rad = i % 2 === 0 ? p.r * 0.62 : p.r * 0.48;
              if (i === 0) c.moveTo(Math.cos(a)*rad, Math.sin(a)*rad);
              else c.lineTo(Math.cos(a)*rad, Math.sin(a)*rad);
            }
            c.closePath(); c.fill(); c.stroke();
            c.fillStyle = '#64748b';
            c.beginPath(); c.arc(0, 0, p.r * 0.24, 0, Math.PI * 2); c.fill();
          } else if (p.kind === 'tip') {
            // Performance Tip / Driver
            c.fillStyle = p.col; c.strokeStyle = '#0f172a'; c.lineWidth = 1.6;
            c.beginPath();
            c.roundRect(-p.r * 0.24, -p.r * 0.42, p.r * 0.48, p.r * 0.62, 4);
            c.fill(); c.stroke();
            c.fillStyle = '#e2e8f0';
            c.beginPath();
            c.moveTo(-p.r * 0.16, p.r * 0.2); c.lineTo(p.r * 0.16, p.r * 0.2); c.lineTo(0, p.r * 0.5); c.closePath();
            c.fill(); c.stroke();
          } else {
            // Detached Energy Layer
            c.fillStyle = p.col; c.strokeStyle = '#0f172a'; c.lineWidth = 1.8;
            c.beginPath();
            for (let i = 0; i < 6; i++) {
              const a0 = (i / 6) * Math.PI * 2;
              c.lineTo(Math.cos(a0) * p.r * 0.92, Math.sin(a0) * p.r * 0.92);
              c.lineTo(Math.cos(a0 + 0.36) * p.r * 0.64, Math.sin(a0 + 0.36) * p.r * 0.64);
            }
            c.closePath(); c.fill(); c.stroke();
            c.fillStyle = p.acc; c.beginPath(); c.arc(0, 0, p.r * 0.34, 0, Math.PI * 2); c.fill();
          }
          c.restore();
        },
        drawBeyblade(c, b, time) {
          if (b.state === 'burst') return;
          // Motion trail
          for (const tr of b.trail) {
            if (tr.a < 0.05) continue;
            c.save();
            c.strokeStyle = b.glow; c.globalAlpha = tr.a * 0.35; c.lineWidth = 3;
            c.beginPath(); c.arc(tr.x, tr.y, b.r * 0.95, 0, Math.PI * 2); c.stroke();
            c.restore();
          }

          c.save();
          const wobX = b.state === 'wobbling' ? Math.sin(time * 28) * 3.5 : 0;
          const wobY = b.state === 'wobbling' ? Math.cos(time * 24) * 2.5 : 0;
          c.translate(b.x + wobX, b.y + wobY);

          // Ground shadow
          c.fillStyle = 'rgba(26, 4, 8, 0.48)';
          c.beginPath(); c.ellipse(4, 7, b.r * 1.06, b.r * (0.96 - b.tilt * 0.32), 0, 0, Math.PI * 2); c.fill();

          if (b.tilt > 0) { c.rotate(b.tilt * 0.45); c.scale(1, Math.max(0.46, 1 - b.tilt * 0.54)); }

          // Spinning speed rings (Beyblade anime-style streaks)
          if (b.state === 'spinning') {
            const spFrac = Math.min(1, b.spin / 100);
            c.save();
            c.rotate(-b.angle * 0.65);
            c.strokeStyle = b.glow; c.globalAlpha = 0.25 + spFrac * 0.42; c.lineWidth = 2.6;
            c.beginPath(); c.arc(0, 0, b.r + 5, 0.2, 2.3); c.stroke();
            c.beginPath(); c.arc(0, 0, b.r + 5, 3.3, 5.5); c.stroke();
            c.strokeStyle = '#ffffff'; c.globalAlpha = 0.2 + spFrac * 0.3; c.lineWidth = 1.5;
            c.beginPath(); c.arc(0, 0, b.r + 9, 1.1, 2.8); c.stroke();
            c.beginPath(); c.arc(0, 0, b.r + 9, 4.2, 5.9); c.stroke();
            c.restore();
          }

          c.rotate(b.angle);

          // 1. Underlying Silver Metallic Forge Disc (peeking between blades)
          c.fillStyle = '#cbd5e1'; c.strokeStyle = '#334155'; c.lineWidth = 1.4;
          c.beginPath();
          for (let i = 0; i < 6; i++) {
            const a = (i / 6) * Math.PI * 2 + 0.26;
            const r1 = b.r * 0.94, r2 = b.r * 0.72;
            if (i === 0) c.moveTo(Math.cos(a) * r1, Math.sin(a) * r1);
            else c.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
            c.lineTo(Math.cos(a + 0.52) * r2, Math.sin(a + 0.52) * r2);
          }
          c.closePath(); c.fill(); c.stroke();

          // 2. Jagged Asymmetric Attack Energy Layer (3 heavy primary wings + 3 secondary fangs)
          const layerG = c.createRadialGradient(-b.r * 0.25, -b.r * 0.25, 2, 0, 0, b.r * 1.12);
          layerG.addColorStop(0, b.glow);
          layerG.addColorStop(0.55, b.col);
          layerG.addColorStop(1, b.acc);
          c.fillStyle = layerG;
          c.strokeStyle = '#0f172a'; c.lineWidth = 1.9;
          c.beginPath();
          for (let i = 0; i < 3; i++) {
            const base = i * (Math.PI * 2 / 3);
            const p1a = base, p1r = b.r * 1.12;
            const p2a = base + 0.42, p2r = b.r * 1.04;
            const p3a = base + 0.68, p3r = b.r * 0.76;
            const p4a = base + 1.06, p4r = b.r * 1.02;
            const p5a = base + 1.48, p5r = b.r * 0.88;
            const p6a = base + 1.82, p6r = b.r * 0.72;
            if (i === 0) c.moveTo(Math.cos(p1a)*p1r, Math.sin(p1a)*p1r);
            else c.lineTo(Math.cos(p1a)*p1r, Math.sin(p1a)*p1r);
            c.lineTo(Math.cos(p2a)*p2r, Math.sin(p2a)*p2r);
            c.lineTo(Math.cos(p3a)*p3r, Math.sin(p3a)*p3r);
            c.lineTo(Math.cos(p4a)*p4r, Math.sin(p4a)*p4r);
            c.lineTo(Math.cos(p5a)*p5r, Math.sin(p5a)*p5r);
            c.lineTo(Math.cos(p6a)*p6r, Math.sin(p6a)*p6r);
          }
          c.closePath(); c.fill(); c.stroke();

          // Metallic wing highlights / jewel accents on the 3 blades
          for (let i = 0; i < 3; i++) {
            const base = i * (Math.PI * 2 / 3);
            c.save();
            c.rotate(base + 0.22);
            c.fillStyle = 'rgba(255,255,255,0.48)';
            c.beginPath();
            c.moveTo(b.r * 0.56, -3); c.lineTo(b.r * 1.02, -1); c.lineTo(b.r * 0.84, 5); c.lineTo(b.r * 0.54, 2);
            c.closePath(); c.fill();
            // Gold/bright diamond stud
            c.fillStyle = b.glow;
            c.strokeStyle = '#0f172a'; c.lineWidth = 1;
            c.beginPath();
            c.moveTo(b.r * 0.76, -3.5); c.lineTo(b.r * 0.88, 0); c.lineTo(b.r * 0.76, 3.5); c.lineTo(b.r * 0.64, 0);
            c.closePath(); c.fill(); c.stroke();
            c.restore();
          }

          // 3. Inner Metallic Ring & Locking Bolts
          c.fillStyle = '#e2e8f0'; c.strokeStyle = '#1e293b'; c.lineWidth = 1.6;
          c.beginPath(); c.arc(0, 0, b.r * 0.52, 0, Math.PI * 2); c.fill(); c.stroke();
          c.fillStyle = b.acc;
          c.beginPath(); c.arc(0, 0, b.r * 0.41, 0, Math.PI * 2); c.fill();
          c.strokeStyle = b.glow; c.lineWidth = 1.8; c.stroke();

          // 4. Center Avatar Bit-Chip Emblem
          c.fillStyle = '#0f172a';
          c.beginPath(); c.arc(0, 0, b.r * 0.30, 0, Math.PI * 2); c.fill();
          c.fillStyle = b.glow;
          c.beginPath();
          // Stylized lightning/dragon crest inside bit chip
          c.moveTo(0, -b.r * 0.22);
          c.lineTo(b.r * 0.16, -b.r * 0.03);
          c.lineTo(b.r * 0.05, 0);
          c.lineTo(b.r * 0.12, b.r * 0.22);
          c.lineTo(-b.r * 0.16, b.r * 0.03);
          c.lineTo(-b.r * 0.05, 0);
          c.closePath();
          c.fill();

          // Specular gleam
          c.fillStyle = 'rgba(255,255,255,0.55)';
          c.beginPath(); c.arc(-b.r * 0.11, -b.r * 0.11, b.r * 0.08, 0, Math.PI * 2); c.fill();

          c.restore();

          if (b.state !== 'down') {
            const bw = 40, bh = 5, bx = b.x - bw * 0.5, by = b.y + b.r + 10;
            c.fillStyle = 'rgba(0,0,0,0.62)';
            c.beginPath(); c.roundRect(bx - 1, by - 1, bw + 2, bh + 2, 3); c.fill();
            c.fillStyle = b.spin > 40 ? '#4ade80' : (b.spin > 20 ? '#facc15' : '#ef4444');
            c.beginPath(); c.roundRect(bx, by, bw * Math.max(0, Math.min(1, b.spin / b.maxSpin)), bh, 2); c.fill();
          }
        },
        render() {
          const c = this.ctx, v = this.v, st = this.st, sd = this.stadium();
          c.setTransform(v.dpr, 0, 0, v.dpr, 0, 0);

          const bxSk = v14GetSkin('beyblade');
          const p1B = st.blades && st.blades[0];
          if (p1B && p1B.state === 'spinning' && bxSk && bxSk.id !== 's0' && st.phase === 'playing' && Math.random() < 0.34) {
            const ang = Math.random() * Math.PI * 2;
            const rr = p1B.r * (0.7 + Math.random() * 0.4);
            const colMap = { s1: '#fde047', s2: '#fb7185', s3: '#c084fc', s4: '#f87171' };
            gnSpawnTrailSpark(p1B.x + Math.cos(ang)*rr, p1B.y + Math.sin(ang)*rr, colMap[bxSk.id] || '#fef08a', 3.4, Math.cos(ang)*65, Math.sin(ang)*65, 0.28, (bxSk.id === 's1' || bxSk.id === 's4') ? 'star' : 'dot');
          }
          const stTheme = (typeof BX_STADIUMS !== 'undefined' && BX_STADIUMS.find(x => x.id === settings.bxStadiumId)) || {
            rimA: '#b57452', rimB: '#7e4830', rimC: '#4c2618', clamp: '#dc2626', lip: '#5a0f16',
            bowlA: '#d8545a', bowlB: '#b42b34', bowlC: '#811720', bowlD: '#4c0b12', rail: 'rgba(254, 202, 202, 0.28)'
          };

          const bg = c.createRadialGradient(sd.cx, sd.cy, 25, sd.cx, sd.cy, Math.max(v.w, v.h) * 0.8);
          bg.addColorStop(0, stTheme.bowlD); bg.addColorStop(0.55, '#180d12'); bg.addColorStop(1, '#0c0609');
          if (!(window.GN_NB && window.GN_NB.drawCover(c, 'bx_bg', v.w, v.h, 1))) {
            c.fillStyle = bg; c.fillRect(0, 0, v.w, v.h);
          }

          c.save();
          // Outer drop shadow of stadium
          c.fillStyle = 'rgba(0,0,0,0.55)';
          c.beginPath(); c.arc(sd.cx + 4, sd.cy + 11, sd.r + 22, 0, Math.PI * 2); c.fill();

          // 4 Corner Lock Clamps
          for (const ca of [Math.PI * 0.25, Math.PI * 0.75, Math.PI * 1.25, Math.PI * 1.75]) {
            c.save();
            c.translate(sd.cx + Math.cos(ca) * (sd.r + 17), sd.cy + Math.sin(ca) * (sd.r + 17));
            c.rotate(ca);
            c.fillStyle = stTheme.rimB; c.strokeStyle = stTheme.rimC; c.lineWidth = 2;
            c.beginPath(); c.roundRect(-12, -14, 24, 28, 6); c.fill(); c.stroke();
            c.fillStyle = stTheme.clamp;
            c.beginPath(); c.roundRect(-4, -8, 11, 16, 3); c.fill();
            c.restore();
          }

          // Armored Outer Rim (themed by BX_STADIUMS!)
          const rimG = c.createLinearGradient(sd.cx - sd.r, sd.cy - sd.r, sd.cx + sd.r, sd.cy + sd.r);
          rimG.addColorStop(0, stTheme.rimA); rimG.addColorStop(0.45, stTheme.rimB); rimG.addColorStop(1, stTheme.rimC);
          c.fillStyle = rimG;
          c.beginPath(); c.arc(sd.cx, sd.cy, sd.r + 18, 0, Math.PI * 2); c.fill();
          c.strokeStyle = '#180c08'; c.lineWidth = 2.5; c.stroke();

          // Triangular Chevron Grip Pattern along outer rim
          c.save();
          c.strokeStyle = 'rgba(18, 10, 6, 0.55)'; c.lineWidth = 1.7;
          const nTri = 32;
          for (let i = 0; i < nTri; i++) {
            const a1 = (i / nTri) * Math.PI * 2;
            const a2 = ((i + 0.5) / nTri) * Math.PI * 2;
            const a3 = ((i + 1) / nTri) * Math.PI * 2;
            const rIn = sd.r + 5, rOut = sd.r + 15;
            c.beginPath();
            c.moveTo(sd.cx + Math.cos(a1) * rIn, sd.cy + Math.sin(a1) * rIn);
            c.lineTo(sd.cx + Math.cos(a2) * rOut, sd.cy + Math.sin(a2) * rOut);
            c.lineTo(sd.cx + Math.cos(a3) * rIn, sd.cy + Math.sin(a3) * rIn);
            c.stroke();
          }
          c.restore();

          // Inner Wall Lip
          c.fillStyle = stTheme.lip;
          c.beginPath(); c.arc(sd.cx, sd.cy, sd.r + 4, 0, Math.PI * 2); c.fill();

          // Concave Stadium Bowl (themed by BX_STADIUMS!)
          const dishG = c.createRadialGradient(sd.cx - sd.r * 0.22, sd.cy - sd.r * 0.24, 12, sd.cx, sd.cy, sd.r);
          dishG.addColorStop(0, stTheme.bowlA);
          dishG.addColorStop(0.38, stTheme.bowlB);
          dishG.addColorStop(0.78, stTheme.bowlC);
          dishG.addColorStop(1, stTheme.bowlD);
          c.fillStyle = dishG;
          c.beginPath(); c.arc(sd.cx, sd.cy, sd.r, 0, Math.PI * 2); c.fill();

          // Grooved Inner Gear-Tooth Battle Rail (Xtreme Rail!)
          c.save();
          c.strokeStyle = 'rgba(12, 8, 14, 0.68)';
          c.lineWidth = 6;
          c.setLineDash([4, 4]);
          c.beginPath(); c.arc(sd.cx, sd.cy, sd.r - 5, 0, Math.PI * 2); c.stroke();
          c.setLineDash([]);
          c.strokeStyle = stTheme.rail;
          c.lineWidth = 1.5;
          c.beginPath(); c.arc(sd.cx, sd.cy, sd.r - 9, 0, Math.PI * 2); c.stroke();
          c.restore();

          // 3 Armored Side Bumpers / Louver Vents on Stadium Wall
          for (const a0 of [0.35, 2.45, 4.55]) {
            c.strokeStyle = stTheme.lip; c.lineWidth = 7; c.lineCap = 'round';
            c.beginPath(); c.arc(sd.cx, sd.cy, sd.r + 1, a0, a0 + 0.95); c.stroke();
            c.strokeStyle = stTheme.rail; c.lineWidth = 1.8;
            c.beginPath(); c.arc(sd.cx, sd.cy, sd.r + 1, a0 + 0.08, a0 + 0.87); c.stroke();
          }

          // Concentric Battle Rings & Center Crosshair Groove
          c.strokeStyle = stTheme.rail; c.lineWidth = 2;
          c.beginPath(); c.arc(sd.cx, sd.cy, sd.r * 0.72, 0, Math.PI * 2); c.stroke();
          c.beginPath(); c.arc(sd.cx, sd.cy, sd.r * 0.36, 0, Math.PI * 2); c.stroke();
          c.strokeStyle = stTheme.rail; c.lineWidth = 1.5;
          c.beginPath();
          c.moveTo(sd.cx - sd.r * 0.22, sd.cy); c.lineTo(sd.cx + sd.r * 0.22, sd.cy);
          c.moveTo(sd.cx, sd.cy - sd.r * 0.22); c.lineTo(sd.cx, sd.cy + sd.r * 0.22);
          c.stroke();

          if (st.mode === 'pvp') {
            c.strokeStyle = 'rgba(255,255,255,0.28)'; c.setLineDash([6, 6]); c.lineWidth = 2;
            c.beginPath(); c.moveTo(sd.cx - sd.r + 12, sd.cy); c.lineTo(sd.cx + sd.r - 12, sd.cy); c.stroke();
            c.setLineDash([]);
          }
          c.restore();

          // Drag aim vector
          const drawDrag = (drag, blade, col) => {
            if (st.phase !== 'playing' || !drag.active || !blade || blade.state === 'down' || blade.state === 'burst') return;
            const dx = drag.sx - drag.cx, dy = drag.sy - drag.cy, dist = Math.min(130, Math.hypot(dx, dy));
            if (dist < 14) return;
            const len = 42 + dist * 0.92;
            const ang = Math.atan2(dy, dx);
            const ex = blade.x + Math.cos(ang) * len;
            const ey = blade.y + Math.sin(ang) * len;
            c.save();
            c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 3.8; c.lineCap = 'round';
            c.setLineDash([8, 6]);
            c.beginPath(); c.moveTo(blade.x, blade.y); c.lineTo(ex, ey); c.stroke();
            c.setLineDash([]);
            // Crisp arrowhead tip matching Gasing Tradisional & Gear Clash
            const hs = 13;
            c.beginPath();
            c.moveTo(ex + Math.cos(ang) * 4, ey + Math.sin(ang) * 4);
            c.lineTo(ex - Math.cos(ang - 0.52) * hs, ey - Math.sin(ang - 0.52) * hs);
            c.lineTo(ex - Math.cos(ang + 0.52) * hs, ey - Math.sin(ang + 0.52) * hs);
            c.closePath(); c.fill();
            c.restore();
          };
          drawDrag(st.p1Drag, st.blades[0], '#fde047');
          if (st.mode === 'pvp') drawDrag(st.p2Drag, st.blades[1], '#fca5a5');

          // Flying Burst pieces
          for (const p of st.burstParts) this.drawBurstPart(c, p);

          // Active Beyblades
          for (const b of st.blades) this.drawBeyblade(c, b, st.time);

          // Electric Clash Lightning Bolts
          for (const bolt of st.bolts) {
            c.save();
            c.globalAlpha = Math.min(1, bolt.life / bolt.maxLife);
            c.strokeStyle = '#facc15'; c.lineWidth = 4; c.lineJoin = 'round';
            c.beginPath();
            bolt.pts.forEach((pt, idx) => idx === 0 ? c.moveTo(pt.x, pt.y) : c.lineTo(pt.x, pt.y));
            c.stroke();
            c.strokeStyle = bolt.col; c.lineWidth = 1.6;
            c.stroke();
            c.restore();
          }

          // Clash Flash Overlay
          if (st.clashFlash > 0) {
            c.save();
            c.fillStyle = `rgba(254, 240, 138, ${Math.min(0.28, st.clashFlash * 1.2)})`;
            c.fillRect(0, 0, v.w, v.h);
            c.restore();
          }

          v14DrawFx(c, st);
        }
      });

            if (window._gnMarkGameReady) window._gnMarkGameReady('beyblade');
})();

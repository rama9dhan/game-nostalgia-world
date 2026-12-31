(() => {
  'use strict';
/* =====================================================================
         9P. ADU LAYANGAN ENGINE (Aerodynamic Tarik-Ulur + Real Gelasan Clash!)
         ===================================================================== */

      const LY_CHAPTERS = [
        { id: 0, nameId: 'Angin Sore (1–10)', nameEn: 'Evening Breeze (1–10)', start: 1, end: 10 },
        { id: 1, nameId: 'Lapangan Tanah (11–20)', nameEn: 'Open Field (11–20)', start: 11, end: 20 },
        { id: 2, nameId: 'Gelasan Tajam (21–30)', nameEn: 'Sharp Glass (21–30)', start: 21, end: 30 },
        { id: 3, nameId: 'Angin Kencang (31–40)', nameEn: 'Strong Gusts (31–40)', start: 31, end: 40 },
        { id: 4, nameId: 'Raja Langit (41–50)', nameEn: 'Sky King (41–50)', start: 41, end: 50 }
      ];

      window.lyActiveChapter = window.lyActiveChapter || 0;

      function buildLayanganLevelSpec(lvl) { return applyDifficultyToSpec(_raw_buildLayanganLevelSpec(lvl)); }
      function _raw_buildLayanganLevelSpec(lvl) {
        const chap = Math.floor((lvl - 1) / 10);
        const rivalsCount = lvl < 21 ? 1 : (lvl < 41 ? 2 : 3);
        const aiSkill = Math.min(0.96, 0.35 + (lvl - 1) * 0.013);
        const windAmp = 30 + chap * 18;
        const rivalHp = 100 + chap * 18;
        const timeSec = Math.max(38, Math.round(65 - (lvl - 1) * 0.5)) + (rivalsCount - 1) * 20;
        return { level: lvl, rivalsCount, aiSkill, windAmp, rivalHp, timeSec };
      }

      const lyCanvas = document.getElementById('layangan-canvas');
      const lyCtx = lyCanvas.getContext('2d', { alpha: false });
      const lyView = { w: 360, h: 640, dpr: 1, scale: 1 };

      const ly = {
        mode: 'level', level: 1, spec: null,
        phase: 'playing', phaseBeforePause: 'playing',
        cuts: 0, rivalsReq: 1,
        windX: 25,
        player: null, rival: null,
        clashing: false, clashPt: null,
        holding: false, pointerId: null, steerX: 180, steerY: 220,
        particles: [], popTexts: [], time: 0, pauseTimer: 0
      };

      function lyResize() {
        const w = Math.max(1, window.innerWidth);
        const h = Math.max(1, window.innerHeight);
        const dpr = getTargetDpr();
        lyView.w = w; lyView.h = h; lyView.dpr = dpr;
        lyCanvas.width = Math.round(w * dpr);
        lyCanvas.height = Math.round(h * dpr);
        lyView.scale = Math.min(w / 390, h / 690);
        if (ly.player) {
          ly.player.anchorX = w * 0.16;
          ly.player.anchorY = h - 14;
          if (!ly.player.cut) {
            ly.player.x = Math.max(28, Math.min(w - 28, ly.player.x));
            ly.player.y = Math.max(88, Math.min(h * 0.72, ly.player.y));
            ly.player.rope = null;
            lyRopeStep(ly.player, 1 / 60);
          }
        }
        if (ly.rival) {
          ly.rival.anchorX = w * 0.84;
          ly.rival.anchorY = h - 14;
          if (!ly.rival.cut) {
            ly.rival.x = Math.max(28, Math.min(w - 28, ly.rival.x));
            ly.rival.y = Math.max(88, Math.min(h * 0.70, ly.rival.y));
            ly.rival.aiTargetX = Math.max(36, Math.min(w - 36, ly.rival.aiTargetX));
            ly.rival.aiTargetY = Math.max(105, Math.min(h * 0.58, ly.rival.aiTargetY));
            ly.rival.rope = null;
            lyRopeStep(ly.rival, 1 / 60);
          }
        }
        ly.steerX = Math.max(0, Math.min(w, ly.steerX));
        ly.steerY = Math.max(0, Math.min(h, ly.steerY));
      }

      function renderLayanganMenu() {
        document.getElementById('ly-bank-stars').textContent = String(getAvailableStars());
        document.getElementById('lym-progress-title').textContent = `Level ${meta.lyLevels.highestUnlocked} / ${LY_TOTAL_LEVELS}`;
        document.getElementById('lym-progress-stars').textContent = t('starsProgress')(getLayanganLevelStars(), LY_TOTAL_LEVELS * 3);
        document.getElementById('btn-lym-continue').textContent = t('continueLvl')(meta.lyLevels.highestUnlocked);
        const done = isDailyDone('layangan');
        const db = document.getElementById('ly-daily-badge');
        db.textContent = done ? t('dailyDone') : '+3 ';
        db.classList.toggle('done', done);
        document.getElementById('ly-daily-sub').textContent = getTodayKey();
        document.getElementById('ly-endless-badge').textContent = `Best ${meta.lyEndless.bestCuts}`;
        if (window.GN_NB && window.GN_NB.rawImg && !window.GN_NB.img('ly_kites')) {
          const _ki = window.GN_NB.rawImg('ly_kites');
          if (_ki && !_ki.__lyDotHook) {
            _ki.__lyDotHook = true;
            _ki.addEventListener('load', () => { try { renderLayanganMenu(); } catch (_) {} }, { once: true });
          }
        }
        renderShopDots('lym-kite-dots', LY_KITES, 'kite', settings.lyKiteId, 'lyKiteId', 'lym-kite-name', renderLayanganMenu);

        const tabsEl = document.getElementById('ly-chapter-tabs');
        tabsEl.innerHTML = '';
        LY_CHAPTERS.forEach(ch => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `chapter-tab${lyActiveChapter === ch.id ? ' active' : ''}`;
          btn.textContent = settings.lang === 'en' ? ch.nameEn : ch.nameId;
          btn.addEventListener('click', () => { sound.unlock(); sound.playUiTap(); lyActiveChapter = ch.id; renderLayanganMenu(); });
          tabsEl.appendChild(btn);
        });
        const ch = LY_CHAPTERS[lyActiveChapter] || LY_CHAPTERS[0];
        const grid = document.getElementById('ly-level-grid');
        grid.innerHTML = '';
        for (let lvl = ch.start; lvl <= ch.end; lvl++) {
          const unlocked = !!settings.unlockAll || (lvl <= meta.lyLevels.highestUnlocked);
          const earned = Number(meta.lyLevels.stars[String(lvl)]) || 0;
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `lvl-btn${unlocked ? '' : ' locked'}${lvl === meta.lyLevels.highestUnlocked ? ' current' : ''}`;
          if (unlocked) {
            const starsHtml = [1, 2, 3].map(n => `<span class="${n <= earned ? 'on' : ''}"></span>`).join('');
            btn.innerHTML = `<span class="lvl-num">${lvl}</span><span class="lvl-stars">${starsHtml}</span>`;
            btn.addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startLayanganMatch('level', lvl); });
          } else {
            btn.innerHTML = `<span class="lvl-num">${lvl}</span><span class="lvl-lock"><svg class="ui-ico" style="width:12px;height:12px;" viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"></rect><path d="M8 11V7a4 4 0 0 1 8 0v4"></path></svg></span>`;
            btn.addEventListener('click', () => showToast(settings.lang === 'en' ? `Clear Level ${lvl - 1} to unlock!` : `Kelarin Level ${lvl - 1} dulu ya!`, 1500));
          }
          grid.appendChild(btn);
        }
      }

      function lyUpdateHud(bump = false) {
        const lEl = document.getElementById('ly-line-val');
        const cEl = document.getElementById('ly-cuts-val');
        const hpPct = ly.player ? Math.max(0, Math.round(ly.player.hp)) : 0;
        lEl.textContent = `${hpPct}%`;
        lEl.classList.toggle('low', hpPct <= 30);
        cEl.textContent = ly.mode === 'endless' ? String(ly.cuts) : `${ly.cuts}/${ly.rivalsReq}`;
        if (bump) { cEl.classList.remove('bump'); void cEl.offsetWidth; cEl.classList.add('bump'); }
      }

      function lySpawnDuel(keepPlayerHp = false) {
        const w = lyView.w, h = lyView.h;
        const kDef = LY_KITES.find(k => k.id === settings.lyKiteId) || LY_KITES[0];
        const prevHp = keepPlayerHp && ly.player ? Math.min(100, ly.player.hp + 25) : 100;
        ly.player = {
          x: w * 0.30, y: h * 0.38, vx: 0, vy: 0, ang: -0.2,
          anchorX: w * 0.16, anchorY: h - 14,
          hp: prevHp, maxHp: 100, heat: 0, pulling: false, cut: false,
          top: kDef.top, bot: kDef.bot, acc: kDef.acc, sharp: kDef.sharp, agil: kDef.agil
        };
        const rCols = [
          { top: '#2563eb', bot: '#f8fafc', acc: '#f97316' },
          { top: '#7c3aed', bot: '#fde047', acc: '#ec4899' },
          { top: '#059669', bot: '#ecfeff', acc: '#ef4444' }
        ];
        const rc = rCols[(ly.cuts + ly.level) % rCols.length];
        ly.rival = {
          x: w * 0.72, y: h * 0.30, vx: 0, vy: 0, ang: 0.2,
          anchorX: w * 0.84, anchorY: h - 14,
          hp: ly.spec.rivalHp, maxHp: ly.spec.rivalHp, heat: 0, pulling: false, cut: false,
          aiTimer: 0.4, aiMode: 'swoop', aiTargetX: w * 0.45, aiTargetY: h * 0.35,
          top: rc.top, bot: rc.bot, acc: rc.acc
        };
        lyRopeStep(ly.player, 1 / 60);
        lyRopeStep(ly.rival, 1 / 60);
        ly.clashing = false; ly.clashPt = null;
        ly.phase = 'playing';
        lyUpdateHud(false);
      }

      function startLayanganMatch(mode = 'level', lvl = 1) {
        closeOverlays();
        ly.mode = mode; ly.cuts = 0;
        ly.particles = []; ly.popTexts = [];
        ly.holding = false; ly.pointerId = null;

        if (mode === 'daily') {
          const dLvl = 12 + (getDailySeed(221) % 34);
          ly.level = dLvl; ly.spec = buildLayanganLevelSpec(dLvl); ly.spec.rivalsCount = 2;
          document.getElementById('ly-hud-tag').textContent = 'DAILY';
        } else if (mode === 'endless') {
          ly.level = 1; ly.spec = buildLayanganLevelSpec(4); ly.spec.rivalsCount = 999;
          document.getElementById('ly-hud-tag').textContent = 'ENDLESS';
        } else {
          ly.level = Math.max(1, Math.min(LY_TOTAL_LEVELS, lvl));
          ly.spec = buildLayanganLevelSpec(ly.level);
          document.getElementById('ly-hud-tag').textContent = `LVL ${ly.level}`;
        }
        ly.rivalsReq = ly.spec.rivalsCount;

        const kDef = LY_KITES.find(k => k.id === settings.lyKiteId) || LY_KITES[0];
        document.getElementById('ly-hud-dot').style.background = kDef.dotBg;
        document.getElementById('ly-hint-pill').classList.remove('fade');

        ly.timeSec = (mode === 'level' || mode === 'daily') ? (ly.spec.timeSec || 65) : 0;
        ly.timeLeft = ly.timeSec;
        ly.lastWholeSec = Math.ceil(ly.timeLeft);
        ly.timedOut = false;

        showView('layangan');
        if (ly.timeSec > 0) gnTimerShow(ly.timeLeft, 12); else gnTimerHide();
        lyResize();
        lySpawnDuel(false);

        if (typeof gnCoachMaybeStart === 'function') gnCoachMaybeStart('layangan');
      }

      // Exact 2D line-segment intersection test for authentic Gelasan String Crossing!
      function segIntersect(ax, ay, bx, by, cx, cy, dx, dy, tMin = 0.08, tMax = 0.96) {
        const rX = bx - ax, rY = by - ay;
        const sX = dx - cx, sY = dy - cy;
        const denom = rX * sY - rY * sX;
        if (Math.abs(denom) < 1e-4) return null;
        const u = ((cx - ax) * rY - (cy - ay) * rX) / denom;
        const t = ((cx - ax) * sY - (cy - ay) * sX) / denom;
        if (t >= tMin && t <= tMax && u >= tMin && u <= tMax) {
          return { x: ax + t * rX, y: ay + t * rY };
        }
        return null;
      }
      function lyRopeIntersect(pl, rv) {
        const r1 = pl.rope, r2 = rv.rope;
        if (r1 && r2 && r1.length >= 4 && r2.length >= 4) {
          for (let i = 1; i < r1.length - 2; i++) {
            const a = r1[i], b = r1[i + 1];
            const minX1 = Math.min(a.x, b.x), maxX1 = Math.max(a.x, b.x);
            const minY1 = Math.min(a.y, b.y), maxY1 = Math.max(a.y, b.y);
            for (let j = 1; j < r2.length - 2; j++) {
              const c = r2[j], d = r2[j + 1];
              if (maxX1 < Math.min(c.x, d.x) || minX1 > Math.max(c.x, d.x) || maxY1 < Math.min(c.y, d.y) || minY1 > Math.max(c.y, d.y)) continue;
              const hit = segIntersect(a.x, a.y, b.x, b.y, c.x, c.y, d.x, d.y, 0, 1);
              if (hit) return hit;
            }
          }
          return null;
        }
        return segIntersect(pl.anchorX, pl.anchorY, pl.x, pl.y, rv.anchorX, rv.anchorY, rv.x, rv.y);
      }

      function lyFinishMatch(isWin) {
        ly.phase = 'ended';
        lyClearInput();
        const nextBtn = document.getElementById('btn-ly-end-next');
        nextBtn.style.display = 'none';
        const hpPct = ly.player ? Math.max(0, Math.round(ly.player.hp)) : 0;

        if (ly.mode === 'endless') {
          window.gnReportWin?.('layangan',!!(isWin)); sound.playEnd(isWin);
          if (ly.cuts > meta.lyEndless.bestCuts) meta.lyEndless.bestCuts = ly.cuts;
          saveMeta();
          document.getElementById('ly-end-badge').textContent = 'Langit Endless';
          document.getElementById('ly-end-title').textContent = settings.lang === 'en' ? 'LINE CUT!' : 'BENANG PUTUS!';
          document.getElementById('ly-end-stars').innerHTML = `<span class="on"></span>`;
          document.getElementById('ly-end-sub').textContent = t('lyEndlessSub')(ly.cuts);
          document.getElementById('ly-end-cuts').textContent = String(ly.cuts);
          document.getElementById('ly-end-line').textContent = String(meta.lyEndless.bestCuts);
        } else {
          gnTimerHide();
          const rvDmg = (ly.rival && ly.rival.maxHp > 0 && !ly.rival.cut) ? Math.max(0, 1 - ly.rival.hp / ly.rival.maxHp) : 0;
          const prog = ly.rivalsReq > 0 ? Math.min(1, (ly.cuts + rvDmg) / ly.rivalsReq) : 0;
          const partial = false;
          window.gnReportWin?.('layangan',!!(isWin)); sound.playEnd(isWin);
          let earned = 0;
          if (isWin) {
            if (ly.mode === 'daily') { earned = 3; claimDailyBonus('layangan'); }
            else {
              const tf = ly.timeSec > 0 ? (ly.timeLeft / ly.timeSec) : 0;
              earned = 1;
              if (hpPct >= 35 || tf >= 0.12) earned = 2;
              if (hpPct >= 60 || tf >= 0.28) earned = 3;
              const prev = Number(meta.lyLevels.stars[String(ly.level)]) || 0;
              if (earned > prev) meta.lyLevels.stars[String(ly.level)] = earned;
              if (ly.level >= meta.lyLevels.highestUnlocked && ly.level < LY_TOTAL_LEVELS) meta.lyLevels.highestUnlocked = ly.level + 1;
              saveMeta();
              if (ly.level < LY_TOTAL_LEVELS) {
                nextBtn.style.display = '';
                nextBtn.textContent = `${t('nextLevel')} (${ly.level + 1})`;
              }
            }
          }
          const pct = Math.min(99, Math.round(prog * 100));
          document.getElementById('ly-end-badge').textContent = ly.mode === 'daily' ? `${t('dailyTitle')} • ${getTodayKey()}` : `Level ${ly.level}`;
          document.getElementById('ly-end-title').textContent = partial
            ? (settings.lang === 'en' ? 'NICE DUEL!' : 'LUMAYAN! LULUS')
            : (isWin ? (settings.lang === 'en' ? 'CUT! YOU WIN!' : 'PUTUS! MENANG!') : (ly.timedOut ? (settings.lang === 'en' ? "TIME'S UP!" : 'WAKTU HABIS!') : (settings.lang === 'en' ? 'LINE SNAPPED!' : 'BENANG PUTUS!')));
          document.getElementById('ly-end-stars').innerHTML = [1, 2, 3].map(n => `<span class="${n <= earned ? 'on' : ''}"></span>`).join('');
          document.getElementById('ly-end-sub').textContent = partial
            ? (settings.lang === 'en' ? `Level cleared! ${pct}% duel progress (${ly.cuts}/${ly.rivalsReq} cut). Try again for 3 stars!` : `Level lulus! Progres duel ${pct}% (${ly.cuts}/${ly.rivalsReq} putus). Coba lagi buat 3 bintang!`)
            : (isWin ? t('lyWinSub') : t('lyLoseSub'));
          document.getElementById('ly-end-cuts').textContent = `${ly.cuts}/${ly.rivalsReq}`;
          document.getElementById('ly-end-line').textContent = `${hpPct}%`;
        }
        document.getElementById('overlay-ly-end').classList.remove('hidden');
      }

      function lyUpdate(dt) {
        if (ly.phase === 'paused') {
          if (ly.holding || (ly.player && ly.player.pulling)) lyClearInput();
          return;
        }
        if (ly.phase === 'ended') return;
        ly.time += dt;
        if (ly.timeSec > 0 && ly.phase === 'playing') {
          ly.timeLeft -= dt;
          const nw = gnTickBeep(ly.lastWholeSec, ly.timeLeft);
          if (nw !== ly.lastWholeSec) { ly.lastWholeSec = nw; gnTimerShow(ly.timeLeft, 12); }
          if (ly.timeLeft <= 0) {
            ly.timeLeft = 0; ly.timedOut = true; gnTimerShow(0, 12);
            lyFinishMatch(false);
            return;
          }
        }
        const w = lyView.w, h = lyView.h, s = lyView.scale;
        ly.windX = Math.sin(ly.time * 0.9) * ly.spec.windAmp;

        const pl = ly.player, rv = ly.rival;

        if (ly.phase === 'round_pause') {
          // Cut kite flutters gracefully away into the sunset clouds!
          for (const kt of [pl, rv]) {
            if (kt.cut) {
              kt.rope = null;
              kt.vx += (ly.windX * 1.6 - kt.vx) * dt;
              kt.vy += (35 - kt.vy) * dt;
              kt.x += kt.vx * dt; kt.y += kt.vy * dt;
              kt.ang += 2.8 * dt;
            } else {
              lyRopeStep(kt, dt);
            }
          }
          ly.pauseTimer -= dt;
          if (ly.pauseTimer <= 0) {
            if (pl.cut) { lyFinishMatch(false); return; }
            if (ly.mode === 'endless') {
              ly.spec = buildLayanganLevelSpec(Math.min(LY_TOTAL_LEVELS, 4 + ly.cuts * 3));
              ly.spec.rivalsCount = 999;
              lySpawnDuel(true);
            } else if (ly.cuts >= ly.rivalsReq) {
              lyFinishMatch(true);
            } else {
              lySpawnDuel(true);
            }
          }
        } else {
          // 1) Player Aerodynamic Kite Physics (TARIK = dive/swoop fast with sharp tension; ULUR = drift up on wind lift!)
          pl.pulling = ly.holding;
          if (pl.pulling) {
            const dx = ly.steerX - pl.x;
            const dy = ly.steerY - pl.y;
            const dist = Math.hypot(dx, dy) || 1;
            const thrust = 560 * s * pl.agil;
            pl.vx += (dx / dist) * thrust * dt;
            pl.vy += (dy / dist) * thrust * dt;
            pl.heat = Math.min(1, pl.heat + dt * 0.24);
          } else {
            // ULUR: Wind carries kite upward & slightly downwind while cooling gelasan heat!
            pl.vx += (ly.windX * 1.15 - pl.vx * 1.6) * dt;
            pl.vy += (-135 * s - pl.vy * 1.6) * dt;
            pl.heat = Math.max(0, pl.heat - dt * 0.52);
          }
          // Aerodynamic drag & sky bounds
          pl.vx *= Math.pow(0.93, dt * 60);
          pl.vy *= Math.pow(0.93, dt * 60);
          pl.x = Math.max(28, Math.min(w - 28, pl.x + pl.vx * dt));
          pl.y = Math.max(88, Math.min(h * 0.72, pl.y + pl.vy * dt));
          const targetPA = Math.atan2(pl.vy, pl.vx) + Math.PI * 0.5;
          pl.ang = pl.pulling ? (pl.ang + (Math.max(-1.1, Math.min(1.1, (pl.vx / 260))) - pl.ang) * Math.min(1, dt * 8)) : (pl.ang + (Math.sin(ly.time * 3) * 0.16 - pl.ang) * Math.min(1, dt * 5));

          // 2) Rival AI Kite Aerodynamics (actively seeks string crossing & pulls sharply during clash!)
          rv.aiTimer -= dt;
          if (rv.aiTimer <= 0) {
            rv.aiTimer = Math.max(0.45, 1.3 - ly.spec.aiSkill * 0.65) + Math.random() * 0.4;
            if (rv.heat > 0.72) {
              rv.pulling = false;
            } else {
              rv.pulling = Math.random() < (0.55 + ly.spec.aiSkill * 0.35);
              // Aim across player's string to initiate gelasan duel!
              const crossX = (pl.x + pl.anchorX) * 0.5 + (Math.random() - 0.5) * 90;
              const crossY = Math.max(105, Math.min(h * 0.58, pl.y + (Math.random() - 0.5) * 95));
              rv.aiTargetX = Math.max(36, Math.min(w - 36, crossX));
              rv.aiTargetY = crossY;
            }
          }
          if (rv.pulling) {
            const dx = rv.aiTargetX - rv.x, dy = rv.aiTargetY - rv.y, d = Math.hypot(dx, dy) || 1;
            const thrust = (380 + ly.spec.aiSkill * 240) * s;
            rv.vx += (dx / d) * thrust * dt;
            rv.vy += (dy / d) * thrust * dt;
            rv.heat = Math.min(1, rv.heat + dt * 0.22);
          } else {
            rv.vx += (ly.windX - rv.vx * 1.6) * dt;
            rv.vy += (-115 * s - rv.vy * 1.6) * dt;
            rv.heat = Math.max(0, rv.heat - dt * 0.5);
          }
          rv.vx *= Math.pow(0.93, dt * 60);
          rv.vy *= Math.pow(0.93, dt * 60);
          rv.x = Math.max(28, Math.min(w - 28, rv.x + rv.vx * dt));
          rv.y = Math.max(88, Math.min(h * 0.70, rv.y + rv.vy * dt));
          rv.ang += (Math.max(-1.0, Math.min(1.0, rv.vx / 260)) - rv.ang) * Math.min(1, dt * 7);

          // 2.5) Integrate Verlet strings in update before collision so collision matches visible curve!
          if (pl.cut) pl.rope = null; else lyRopeStep(pl, dt);
          if (rv.cut) rv.rope = null; else lyRopeStep(rv, dt);

          // 3) ADU GELASAN! Check real string-to-string intersection along visible Verlet polylines!
          const hit = lyRopeIntersect(pl, rv);
          ly.clashing = Boolean(hit);
          ly.clashPt = hit;

          if (hit) {
            const plSpeed = Math.hypot(pl.vx, pl.vy);
            const rvSpeed = Math.hypot(rv.vx, rv.vy);
            // Pulling fast & taut slices the rival! Overheating weakens your own string!
            const plPower = (pl.pulling ? 1.35 : 0.45) * (0.65 + plSpeed / 320) * pl.sharp * (pl.heat > 0.85 ? 0.65 : 1.0);
            const rvPower = (rv.pulling ? 1.25 : 0.45) * (0.60 + rvSpeed / 340) * (0.75 + ly.spec.aiSkill * 0.55);

            rv.hp = Math.max(0, rv.hp - plPower * 34 * dt);
            pl.hp = Math.max(0, pl.hp - rvPower * 21 * dt);
            pl.heat = Math.min(1, pl.heat + dt * 0.16);
            lyUpdateHud(false);

            sound.playGelasanClash(false);
            if (window.MangaFX) window.MangaFX.speedlines('layangan', 0.75, hit.x / Math.max(1, window.innerWidth), hit.y / Math.max(1, window.innerHeight), 0.22);
            if (Math.random() < 0.65) {
              const a = Math.random() * Math.PI * 2, sp = 55 + Math.random() * 140;
              ly.particles.push({ x: hit.x, y: hit.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: 2 + Math.random() * 2.5, color: '#fff3a1', life: 0, maxLife: 0.24 });
            }

            if (rv.hp <= 0) {
              rv.cut = true;
              ly.cuts += 1;
              ly.phase = 'round_pause';
              ly.pauseTimer = 1.25;
              sound.playGelasanClash(true);
              sound.playPrizeWin();
              doVibrate([15, 22, 22]);
              gnClimax({ x: hit.x, y: hit.y, text: 'PUTUS!!', color: '#fde047', hitStop: 0.070, shake: 8.2, ringR: 96, sparks: 22, size: 30 });
              if (ly.mode === 'endless' && ly.cuts % 2 === 0) {
                meta.bonusStars += 1; saveMeta();
                showToast(`${ly.cuts} Layangan Putus! +1  Bonus!`, 2000);
              }
              lyUpdateHud(true);
            } else if (pl.hp <= 0) {
              pl.cut = true;
              ly.phase = 'round_pause';
              ly.pauseTimer = 1.25;
              sound.playGelasanClash(true);
              doVibrate([25, 30, 30]);
              ly.popTexts.push({ x: hit.x, y: hit.y - 24, vy: -42, text: 'BENANGMU PUTUS! ', color: '#ff8c7a', life: 0, maxLife: 1.1 });
            }
          }
        }

        for (let i = ly.particles.length - 1; i >= 0; i--) {
          const p = ly.particles[i]; p.life += dt;
          if (p.life >= p.maxLife) { ly.particles.splice(i, 1); continue; }
          p.x += p.vx * dt; p.y += p.vy * dt;
        }
        for (let i = ly.popTexts.length - 1; i >= 0; i--) {
          const ft = ly.popTexts[i]; ft.life += dt;
          if (ft.life >= ft.maxLife) { ly.popTexts.splice(i, 1); continue; }
          ft.y += ft.vy * dt;
        }
      }

      // v37: real string (verlet rope that sags on ulur and snaps straight on tarik) + tissue-paper kites
      function lyRopeStep(kt, dt) {
        const N = 18, ax = kt.anchorX, ay = kt.anchorY, bx = kt.x, by = kt.y + 6;
        if (!kt.rope || kt.rope.length !== N + 1) {
          kt.rope = [];
          for (let i = 0; i <= N; i++) { const t = i / N, x = ax + (bx - ax) * t, y = ay + (by - ay) * t; kt.rope.push({ x, y, px: x, py: y }); }
        }
        const R = kt.rope, dist = Math.hypot(bx - ax, by - ay);
        const slack = kt.pulling ? 1.004 : 1.045 + Math.min(0.03, Math.abs(ly.windX) * 0.0006);
        const seg = dist * slack / N, h = Math.min(dt, 1 / 30);
        const grav = 520, wind = ly.windX * 2.2;
        for (let i = 1; i < N; i++) {
          const p = R[i], vx = (p.x - p.px) * 0.97, vy = (p.y - p.py) * 0.97;
          p.px = p.x; p.py = p.y;
          p.x += vx + wind * h * h * 60 * 0.5; p.y += vy + grav * h * h;
        }
        R[0].x = ax; R[0].y = ay; R[N].x = bx; R[N].y = by;
        for (let it = 0; it < 14; it++) {
          for (let i = 0; i < N; i++) {
            const a = R[i], b = R[i + 1], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.001;
            const diff = (d - seg) / d;
            if (i === 0) { b.x -= dx * diff; b.y -= dy * diff; }
            else if (i === N - 1) { a.x += dx * diff; a.y += dy * diff; }
            else { a.x += dx * diff * 0.5; a.y += dy * diff * 0.5; b.x -= dx * diff * 0.5; b.y -= dy * diff * 0.5; }
          }
          R[0].x = ax; R[0].y = ay; R[N].x = bx; R[N].y = by;
        }
      }
      function lyDrawRope(c, kt, col) {
        const R = kt.rope; if (!R) return;
        c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
        const path = () => {
          c.beginPath(); c.moveTo(R[0].x, R[0].y);
          for (let i = 1; i < R.length - 1; i++) { const mx = (R[i].x + R[i + 1].x) / 2, my = (R[i].y + R[i + 1].y) / 2; c.quadraticCurveTo(R[i].x, R[i].y, mx, my); }
          c.lineTo(R[R.length - 1].x, R[R.length - 1].y);
        };
        path(); c.strokeStyle = 'rgba(0,0,0,0.18)'; c.lineWidth = kt.pulling ? 3 : 2.4; c.stroke();
        path(); c.strokeStyle = kt.heat > 0.75 ? '#ff6b6b' : col; c.lineWidth = kt.pulling ? 1.7 : 1.3; c.stroke();
        // glass-coated gelasan glints along the string
        c.fillStyle = 'rgba(255,255,255,0.85)';
        for (let i = 2; i < R.length - 1; i += 3) { const tw = Math.sin(ly.time * 7 + i * 1.3); if (tw > 0.6) { c.beginPath(); c.arc(R[i].x, R[i].y, 1.2, 0, Math.PI * 2); c.fill(); } }
        c.restore();
      }
      function lyDrawKite(c, kt, s) {
        const sz = 38 * s, t = ly.time;
        // tail first (behind)
        c.save();
        c.translate(kt.x, kt.y); c.rotate(kt.ang);
        const tailN = 9; let tx = 0, ty = sz * 1.15;
        c.lineCap = 'round';
        const lySkinId = (kt === ly.player) ? (settings.lyKiteId || 'merahputih') : '';
        if (window.GN_NB && window.GN_NB.img('ly_kites')) {
          const kMap = { merahputih: 0, pelangi: 6, batik: 3, elang: 7, naga: 5, sultan: 1 };
          const kIdx = (kt === ly.player) ? (kMap[lySkinId] !== undefined ? kMap[lySkinId] : 0) : ((Math.abs(Math.round((kt.id || 1) * 3)) % 6) + 1);
          const kw = sz * 2.55, kh = sz * 2.55;
          const tilt = Math.sin(t * 5 + (kt.x || 0) * 0.02) * 0.08;
          c.save();
          c.scale(1 - Math.abs(tilt) * 0.4, 1);
          window.GN_NB.drawCell(c, 'ly_kites', 4, 2, kIdx, -kw * 0.5, -kh * 0.52, kw, kh);
          c.restore();
          c.restore();
        } else {
        const isShimmerTail = lySkinId === 'batik' || lySkinId === 'elang' || lySkinId === 'naga' || lySkinId === 'sultan';
        const shimmerCol = lySkinId === 'sultan' ? '#fde047' : (lySkinId === 'naga' ? '#86efac' : (lySkinId === 'elang' ? '#38bdf8' : '#fbbf24'));
        for (let i = 0; i < tailN; i++) {
          const nx = Math.sin(t * 6 + i * 0.7) * (4 + i * 1.6) * s - ly.windX * 0.04 * i, ny = ty + sz * 0.32;
          c.strokeStyle = isShimmerTail ? shimmerCol : 'rgba(40,24,12,0.5)';
          c.lineWidth = isShimmerTail ? 2.2 : 1;
          c.beginPath(); c.moveTo(tx, ty); c.lineTo(nx, ny); c.stroke();
          c.fillStyle = i % 2 ? kt.acc : kt.top;
          c.save(); c.translate(nx, ny); c.rotate(Math.sin(t * 8 + i) * 0.5);
          if (isShimmerTail) {
            c.shadowColor = shimmerCol;
            c.shadowBlur = 8;
          }
          c.beginPath(); c.moveTo(-5 * s, -2 * s); c.lineTo(5 * s, -2 * s); c.lineTo(3 * s, 3 * s); c.lineTo(-3 * s, 3 * s); c.closePath(); c.fill();
          if (isShimmerTail && (i % 2 === 0)) {
            c.fillStyle = '#ffffff';
            c.beginPath(); c.arc(0, 0, 1.8 * s, 0, Math.PI * 2); c.fill();
          }
          c.restore();
          tx = nx; ty = ny;
        }
        if (isShimmerTail && ly.phase === 'playing' && Math.random() < 0.28) {
          const cosA = Math.cos(kt.ang), sinA = Math.sin(kt.ang);
          const wx = kt.x + tx * cosA - ty * sinA;
          const wy = kt.y + tx * sinA + ty * cosA;
          gnSpawnTrailSpark(wx, wy, shimmerCol, 3.2, -ly.windX * 0.35 + (Math.random()-0.5)*28, 18 + Math.random()*24, 0.42, 'star');
        }
        // bow of the cross spar makes the top edge curve back
        const bow = sz * 0.12, W = sz * 0.95, top = -sz, mid = -sz * 0.18, bot = sz * 1.15;
        const sheet = (path, fill) => { c.fillStyle = fill; path(); c.fill(); };
        const outline = () => { c.beginPath(); c.moveTo(0, top); c.quadraticCurveTo(W * 0.55, mid - bow * 2.2, W, mid); c.lineTo(0, bot); c.lineTo(-W, mid); c.quadraticCurveTo(-W * 0.55, mid - bow * 2.2, 0, top); c.closePath(); };
        // paper with light shining through
        c.save(); outline(); c.clip();
        const pg = c.createLinearGradient(-W, top, W, bot);
        pg.addColorStop(0, 'rgba(255,255,255,0.0)'); pg.addColorStop(1, 'rgba(0,0,0,0.0)');
        c.fillStyle = kt.bot; c.fillRect(-W - 2, top - 2, W * 2 + 4, bot - top + 4);
        c.fillStyle = kt.top; c.beginPath(); c.moveTo(0, top); c.quadraticCurveTo(W * 0.55, mid - bow * 2.2, W, mid); c.lineTo(0, mid + sz * 0.22); c.lineTo(-W, mid); c.quadraticCurveTo(-W * 0.55, mid - bow * 2.2, 0, top); c.fill();
        // sash pattern (like the polaroid's red-white kite)
        c.fillStyle = kt.acc; c.globalAlpha = 0.92;
        c.beginPath(); c.moveTo(-W * 0.12, top); c.lineTo(W * 0.12, top); c.lineTo(W * 0.14, bot); c.lineTo(-W * 0.14, bot); c.closePath(); c.fill();
        c.globalAlpha = 0.5; c.fillStyle = '#ffffff';
        c.beginPath(); c.moveTo(-W, mid - sz * 0.05); c.lineTo(W, mid - sz * 0.05); c.lineTo(W, mid + sz * 0.06); c.lineTo(-W, mid + sz * 0.06); c.closePath(); c.fill();
        c.globalAlpha = 1;
        const light = c.createRadialGradient(-W * 0.3, top * 0.4, 2, 0, 0, sz * 1.6);
        light.addColorStop(0, 'rgba(255, 250, 230, 0.45)'); light.addColorStop(0.5, 'rgba(255,255,255,0.05)'); light.addColorStop(1, 'rgba(0,0,0,0.22)');
        c.fillStyle = light; c.fillRect(-W - 2, top - 2, W * 2 + 4, bot - top + 4);
        // paper creases
        c.strokeStyle = 'rgba(0,0,0,0.12)'; c.lineWidth = 0.8;
        c.beginPath(); c.moveTo(-W * 0.6, mid); c.lineTo(0, bot * 0.7); c.moveTo(W * 0.6, mid); c.lineTo(0, bot * 0.7); c.stroke();
        c.restore();
        // rim string and bamboo spars
        outline(); c.strokeStyle = 'rgba(42, 24, 12, 0.7)'; c.lineWidth = 1.2; c.stroke();
        c.strokeStyle = '#c99a55'; c.lineWidth = 2.2;
        c.beginPath(); c.moveTo(0, top); c.lineTo(0, bot); c.stroke();
        c.beginPath(); c.moveTo(-W, mid); c.quadraticCurveTo(0, mid - bow * 2.6, W, mid); c.stroke();
        c.strokeStyle = 'rgba(255,240,200,0.6)'; c.lineWidth = 0.8;
        c.beginPath(); c.moveTo(0.8, top + 2); c.lineTo(0.8, bot - 2); c.stroke();
        // bridle lines to the tow point
        c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = 0.8;
        c.beginPath(); c.moveTo(0, mid - bow); c.lineTo(0, sz * 0.2 + 6); c.moveTo(0, bot * 0.75); c.lineTo(0, sz * 0.2 + 6); c.stroke();
        c.restore();
        }

        // Framed HP meter box cleanly above BOTH player & rival kites (zero overlap!)
        if ((kt === ly.player || kt === ly.rival) && !kt.cut) {
          const isPl = kt === ly.player;
          const bw = 54 * s;
          const bh = Math.max(7, 8 * s);
          const bx = Math.max(8, Math.min(lyView.w - bw - 8, kt.x - bw * 0.5));
          // Sprite top sits around kt.y - sz*1.33; lift bar cleanly above with generous gap
          const by = Math.max(8, kt.y - sz * 1.38 - bh - 8 * s);
          const ratio = Math.max(0, Math.min(1, kt.hp / Math.max(1, kt.maxHp)));

          c.save();
          // Outer framed box
          c.fillStyle = 'rgba(18, 22, 32, 0.84)';
          c.beginPath();
          c.roundRect(bx - 2, by - 2, bw + 4, bh + 4, 4);
          c.fill();
          c.strokeStyle = 'rgba(255, 250, 240, 0.88)';
          c.lineWidth = 1.4;
          c.stroke();

          // Inner track
          c.fillStyle = 'rgba(255, 255, 255, 0.16)';
          c.beginPath();
          c.roundRect(bx, by, bw, bh, 2.5);
          c.fill();

          // HP fill (player: green -> amber -> red; rival: coral red)
          if (ratio > 0) {
            const fw = Math.max(2, bw * ratio);
            const fillCol = isPl
              ? (ratio > 0.55 ? '#22c55e' : (ratio > 0.28 ? '#f59e0b' : '#ef4444'))
              : '#ff5252';
            c.fillStyle = fillCol;
            c.beginPath();
            c.roundRect(bx, by, fw, bh, 2.5);
            c.fill();
            // Subtle top gloss
            c.fillStyle = 'rgba(255, 255, 255, 0.30)';
            c.fillRect(bx + 1, by + 1, Math.max(0, fw - 2), Math.max(1.5, bh * 0.36));
          }
          c.restore();
        }
      }

      function lyRender() {
        const c = lyCtx, w = lyView.w, h = lyView.h, s = lyView.scale;
        c.setTransform(lyView.dpr, 0, 0, lyView.dpr, 0, 0);

        const lyBgId = typeof gnGetActiveBgId === 'function' ? gnGetActiveBgId('layangan') : 'tanah';
        const lySky = lyBgId === 'pantai'
          ? ['#0284c7', '#38bdf8', '#bae6fd', '#f3dfa8']
          : (lyBgId === 'lapangan' ? ['#1d4ed8', '#60a5fa', '#fde68a', '#b45309']
          : (lyBgId === 'paving' ? ['#334155', '#64748b', '#cbd5e1', '#94a3b8']
          : (lyBgId === 'tegel' ? ['#4338ca', '#818cf8', '#fed7aa', '#d97706']
          : ['#2f6fb3', '#7fb6e0', '#f2cf9a', '#c98a5a'])));
        // Golden late-afternoon Indonesian sky!
        const sky = c.createLinearGradient(0, 0, 0, h);
        sky.addColorStop(0, lySky[0]);
        sky.addColorStop(0.5, lySky[1]);
        sky.addColorStop(0.82, lySky[2]);
        sky.addColorStop(1, lySky[3]);
        if (!(window.GN_NB && window.GN_NB.drawCover(c, 'ly_bg', w, h, 1))) {
          c.fillStyle = sky; c.fillRect(0, 0, w, h);
        } else if (lyBgId !== 'tanah') {
          c.save(); c.globalAlpha = 0.24; c.fillStyle = sky; c.fillRect(0, 0, w, h); c.restore();
        }
        const sunG = c.createRadialGradient(w * 0.85, h * 0.16, 6, w * 0.85, h * 0.16, h * 0.32);
        sunG.addColorStop(0, 'rgba(255, 252, 230, 0.95)'); sunG.addColorStop(0.2, 'rgba(255, 245, 210, 0.45)'); sunG.addColorStop(1, 'rgba(255, 240, 200, 0)');
        c.fillStyle = sunG; c.fillRect(0, 0, w, h * 0.6);
        // fluffy clouds (only when fallback procedural sky is used)
        if (!(window.GN_NB && window.GN_NB.img('ly_bg'))) for (let k = 0; k < 5; k++) {
          const cw = 70 + (k % 3) * 26, cx = ((k * 150 + ly.time * (10 + ly.windX * 0.25)) % (w + cw * 2)) - cw, cy = 120 + k * 64 + (k % 2) * 20;
          const cg = c.createLinearGradient(0, cy - cw * 0.4, 0, cy + cw * 0.25);
          cg.addColorStop(0, 'rgba(255,255,255,0.92)'); cg.addColorStop(1, 'rgba(214, 226, 240, 0.75)');
          c.fillStyle = cg; c.beginPath();
          c.arc(cx, cy, cw * 0.26, 0, Math.PI * 2); c.arc(cx + cw * 0.28, cy - cw * 0.12, cw * 0.3, 0, Math.PI * 2);
          c.arc(cx + cw * 0.6, cy, cw * 0.24, 0, Math.PI * 2); c.arc(cx + cw * 0.3, cy + cw * 0.06, cw * 0.26, 0, Math.PI * 2); c.fill();
        }

        // Distant kampung rooftop silhouettes at bottom
        c.fillStyle = '#3a2a20';
        c.beginPath();
        c.moveTo(0, h); c.lineTo(0, h - 46); c.lineTo(w * 0.16, h - 68); c.lineTo(w * 0.34, h - 44);
        c.lineTo(w * 0.55, h - 58); c.lineTo(w * 0.78, h - 72); c.lineTo(w, h - 48); c.lineTo(w, h); c.closePath(); c.fill();

        // Wind: drifting streaks + leaves (direction & strength follow ly.windX)
        gnWindFx(c, 'layangan', w, h, ly.windX, Math.max(30, ly.spec ? ly.spec.windAmp : 60), { top: h * 0.08, bottom: h * 0.7 });

        // Draw Gelasan Strings (taut when pulling, sagging curve when ulur!)
        const drawString = (kt, col) => {
          if (kt.cut) { kt.rope = null; return; }
          lyDrawRope(c, kt, col);
          // wooden spool (gelondongan) at the flyer's hand
          c.save(); c.translate(kt.anchorX, kt.anchorY - 6);
          const sg = c.createLinearGradient(-14, 0, 14, 0); sg.addColorStop(0, '#6b3f1d'); sg.addColorStop(0.5, '#c58a4b'); sg.addColorStop(1, '#5a3417');
          c.fillStyle = sg; c.beginPath(); c.roundRect(-13, -9, 26, 18, 5); c.fill();
          c.fillStyle = '#e9dcc3'; c.fillRect(-9, -7, 18, 14);
          c.strokeStyle = 'rgba(120, 90, 60, 0.5)'; c.lineWidth = 0.8; for (let k = -6; k <= 6; k += 2) { c.beginPath(); c.moveTo(-9, k); c.lineTo(9, k + 1); c.stroke(); }
          c.restore();
        };
        if (ly.rival) drawString(ly.rival, 'rgba(255, 220, 175, 0.85)');
        if (ly.player) drawString(ly.player, '#ffffff');

        // Clash Spark Halo!
        if (ly.clashing && ly.clashPt) {
          c.save();
          const g = c.createRadialGradient(ly.clashPt.x, ly.clashPt.y, 2, ly.clashPt.x, ly.clashPt.y, 26);
          g.addColorStop(0, 'rgba(255, 255, 210, 0.95)');
          g.addColorStop(1, 'rgba(255, 160, 40, 0)');
          c.fillStyle = g; c.beginPath(); c.arc(ly.clashPt.x, ly.clashPt.y, 26, 0, Math.PI * 2); c.fill();
          c.restore();
        }

        if (ly.rival) lyDrawKite(c, ly.rival, s);
        if (ly.player) lyDrawKite(c, ly.player, s);

        // Player Tarik/Ulur & String Heat Bar at bottom-left
        if (ly.player && !ly.player.cut) {
          const bw = 124;
          const bx = w * 0.5 - bw * 0.5, by = h - 54;
          c.fillStyle = 'rgba(18, 14, 12, 0.72)'; c.fillRect(bx - 6, by - 6, bw + 12, 24);
          c.fillStyle = 'rgba(255,255,255,0.18)'; c.fillRect(bx, by, bw, 10);
          c.fillStyle = ly.player.heat > 0.78 ? '#ef4444' : (ly.player.pulling ? '#f59e0b' : '#4ade80');
          c.fillRect(bx, by, bw * ly.player.heat, 10);
          c.fillStyle = '#fff8e6'; c.font = '800 9.5px GNWMarks,"Zen Maru Gothic", sans-serif'; c.textAlign = 'center';
          c.fillText(ly.player.pulling ? ' TARIK GELASAN' : ' ULUR (DINGIN)', w * 0.5, by + 22);
        }

        for (const p of ly.particles) {
          c.save(); c.globalAlpha = Math.max(0, 1 - p.life / p.maxLife);
          c.fillStyle = p.color; c.beginPath(); c.arc(p.x, p.y, p.r, 0, Math.PI * 2); c.fill(); c.restore();
        }
        for (const ft of ly.popTexts) {
          gnDrawComicPop(c, ft.x, ft.y, ft.text, ft.color || '#ffe066', ft.life / Math.max(0.01, ft.maxLife), { size: 23 });
        }
      }

      function lySetSteer(e) {
        const rect = lyCanvas.getBoundingClientRect();
        ly.steerX = e.clientX - rect.left;
        ly.steerY = e.clientY - rect.top;
      }
      lyCanvas.addEventListener('pointerdown', (e) => {
        sound.unlock();
        if (activeView !== 'layangan' || ly.phase !== 'playing') return;
        e.preventDefault(); ly.holding = true; ly.pointerId = e.pointerId; lySetSteer(e);
        document.getElementById('ly-hint-pill').classList.add('fade');
        if (lyCanvas.setPointerCapture) { try { lyCanvas.setPointerCapture(e.pointerId); } catch (_) {} }
      }, { passive: false });
      lyCanvas.addEventListener('pointermove', (e) => {
        if (!ly.holding || e.pointerId !== ly.pointerId) return;
        e.preventDefault(); lySetSteer(e);
      }, { passive: false });
      function lyClearInput() {
        ly.holding = false; ly.pointerId = null;
        if (ly.player) ly.player.pulling = false;
      }
      ly.onPause = lyClearInput;
      function lyRelease(e) { if (e.pointerId === undefined || e.pointerId === ly.pointerId) lyClearInput(); }
      lyCanvas.addEventListener('pointerup', lyRelease);
      lyCanvas.addEventListener('pointercancel', lyRelease);
      window.addEventListener('pointercancel', lyRelease);
      window.addEventListener('blur', () => { if (activeView === 'layangan') lyClearInput(); });

      document.getElementById('btn-lym-back').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); showView('hub'); });
      document.getElementById('btn-lym-settings').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); openSettings('layanganMenu'); });
      document.getElementById('btn-lym-continue').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startLayanganMatch('level', meta.lyLevels.highestUnlocked); });
      document.getElementById('btn-ly-daily').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startLayanganMatch('daily', 1); });
      document.getElementById('btn-ly-endless').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startLayanganMatch('endless', 1); });
      document.getElementById('btn-ly-pause').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); lyClearInput(); openPauseMenu(); });
      document.getElementById('btn-ly-menu').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); lyClearInput(); openPauseMenu(); });
      document.getElementById('btn-ly-restart').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startLayanganMatch(ly.mode, ly.level); });
      document.getElementById('btn-ly-intro-ok').addEventListener('click', () => {
        sound.unlock(); sound.playUiTap(); settings.seenLyTutorial = true; saveSettings();
        document.getElementById('overlay-ly-intro').classList.add('hidden'); ly.phase = 'playing';
      });
      document.getElementById('btn-ly-end-next').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startLayanganMatch('level', ly.level + 1); });
      document.getElementById('btn-ly-end-replay').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startLayanganMatch(ly.mode, ly.level); });
      document.getElementById('btn-ly-end-levels').addEventListener('click', () => {
        sound.unlock(); sound.playUiTap(); closeOverlays();
        lyActiveChapter = Math.floor((ly.level - 1) / 10); showView('layanganMenu');
      });
      document.getElementById('btn-ly-end-quit').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); closeOverlays(); showView('hub'); });
      window.addEventListener('resize', lyResize);
      window.addEventListener('orientationchange', () => setTimeout(lyResize, 120));


      
      Object.assign(window, { ly, lyView, lyRender, lyResize, lyUpdate, renderLayanganMenu, startLayanganMatch });
      if (window._gnMarkGameReady) window._gnMarkGameReady('layangan');
})();

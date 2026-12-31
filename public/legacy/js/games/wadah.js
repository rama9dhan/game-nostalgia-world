(() => {
  'use strict';
/* =====================================================================
         9L. LEMPAR PING PONG ENGINE (Real 3D Table Multi-Bounce + Rim + Water Splash!)
         ===================================================================== */

      const WD_CHAPTERS = [
        { id: 0, nameId: 'Gelas Air (1–10)', nameEn: 'Water Cups (1–10)', start: 1, end: 10 },
        { id: 1, nameId: 'Mangkuk Pasar (11–20)', nameEn: 'Fair Bowls (11–20)', start: 11, end: 20 },
        { id: 2, nameId: 'Gelas Bertutup (21–30)', nameEn: 'Lidded Cups (21–30)', start: 21, end: 30 },
        { id: 3, nameId: 'Angin Malam (31–40)', nameEn: 'Windy Table (31–40)', start: 31, end: 40 },
        { id: 4, nameId: 'Jackpot Ping Pong (41–50)', nameEn: 'Ping Pong Jackpot (41–50)', start: 41, end: 50 }
      ];

      window.wdActiveChapter = window.wdActiveChapter || 0;

      function buildWadahLevelSpec(lvl) { return applyDifficultyToSpec(_raw_buildWadahLevelSpec(lvl)); }
      function _raw_buildWadahLevelSpec(lvl) {
        const rand = mulberry32(lvl * 7129 + 3319);
        const targetScore = 30 + Math.floor((lvl - 1) * 1.7);
        const maxCoins = Math.max(6, Math.ceil(targetScore / 12) + 4);
        const lidsCount = lvl < 21 ? 0 : Math.min(4, 1 + Math.floor((lvl - 20) / 8));
        const wind = lvl < 31 ? 0 : (rand() > 0.5 ? 1 : -1) * (30 + (lvl - 30) * 3);
        const moveBack = lvl >= 41;
        const timeSec = Math.max(46, Math.round(34 + maxCoins * 3.3 - (lvl - 1) * 0.22));
        return {
          level: lvl,
          targetScore,
          star2: Math.ceil(targetScore * 1.25),
          star3: Math.ceil(targetScore * 1.55),
          maxCoins,
          timeSec,
          lidsCount,
          wind,
          moveBack,
          seed: lvl * 127 + 91
        };
      }

      const wdCanvas = document.getElementById('wadah-canvas');
      const wdCtx = wdCanvas.getContext('2d', { alpha: false });
      const wdView = { w: 360, h: 640, dpr: 1, cx: 180, scale: 1, rowYs: [224, 304, 390], startY: 540, tblTop: 196, tblBot: 454, tblTopW: 290, tblBotW: 370 };

      const wd = {
        mode: 'level', // 'level' | 'daily' | 'endless'
        level: 1,
        wave: 1,
        spec: null,
        phase: 'playing', // 'playing' | 'paused' | 'ended'
        phaseBeforePause: 'playing',
        coinsLeft: 6,
        score: 0,
        targetScore: 40,
        endlessScore: 0,
        cups: [],
        tossed: [],
        bounceRings: [],
        readyCoin: true,
        reloadTimer: 0,
        settleTimer: 0,
        particles: [],
        popTexts: [],
        time: 0,

        pointerId: null,
        swiping: false,
        swipeStart: { x: 0, y: 0 },
        swipeCur: { x: 0, y: 0 }
      };

      function wdTableHalfWidthAt(y) {
        const span = Math.max(1, wdView.tblBot - wdView.tblTop);
        const frac = Math.max(0, Math.min(1.15, (y - wdView.tblTop) / span));
        return (wdView.tblTopW + (wdView.tblBotW - wdView.tblTopW) * frac) * 0.5;
      }

      function wdResize() {
        const oldCx = wdView.cx;
        const oldScale = wdView.scale;
        const oldTblTop = wdView.tblTop;
        const oldStartY = wdView.startY;
        const w = Math.max(1, window.innerWidth);
        const h = Math.max(1, window.innerHeight);
        const dpr = getTargetDpr();
        wdView.w = w;
        wdView.h = h;
        wdView.dpr = dpr;
        wdCanvas.width = Math.round(w * dpr);
        wdCanvas.height = Math.round(h * dpr);
        wdView.cx = w * 0.5;
        wdView.scale = Math.min(w / 390, h / 690);
        const sb = gnSafeBounds('view-wadah', { minTop: 94, minBot: 60 });
        wdView.startY = Math.min(h - sb.bot - 34, h * 0.83);
        const r0 = Math.max(sb.top + 96, h * 0.33);
        const r2 = Math.min(wdView.startY - 108, Math.max(r0 + 114, h * 0.59));
        wdView.rowYs = [r0, (r0 + r2) * 0.5, r2];
        wdView.tblTop = r0 - 34 * wdView.scale;
        wdView.tblBot = Math.min(wdView.startY - 36 * wdView.scale, r2 + 78 * wdView.scale);
        wdView.tblTopW = Math.min(w - 42, 300 * wdView.scale);
        wdView.tblBotW = Math.min(w - 12, 386 * wdView.scale);
        if (oldScale > 0 && (wd.cups.length > 0 || wd.tossed.length > 0)) {
          const sRatio = wdView.scale / oldScale;
          const oldSpan = Math.max(1, oldStartY - oldTblTop);
          const newSpan = Math.max(1, wdView.startY - wdView.tblTop);
          for (const cup of wd.cups) {
            cup.baseX = wdView.cx + (cup.baseX - oldCx) * sRatio;
            cup.x = wdView.cx + (cup.x - oldCx) * sRatio;
            if (wdView.rowYs[cup.row] !== undefined) cup.y = wdView.rowYs[cup.row];
            cup.r *= sRatio;
            cup.rimZ *= sRatio;
            cup.waterZ *= sRatio;
            for (const fb of cup.ballsIn) {
              fb.ox *= sRatio; fb.oy *= sRatio; fb.ovx *= sRatio;
              fb.bobZ *= sRatio; fb.bobVz *= sRatio;
            }
          }
          for (const b of wd.tossed) {
            b.x = wdView.cx + (b.x - oldCx) * sRatio;
            b.y = wdView.tblTop + ((b.y - oldTblTop) / oldSpan) * newSpan;
            b.z *= sRatio;
            b.vx *= sRatio;
            b.vy *= (newSpan / oldSpan);
            b.vz *= sRatio;
            b.rad *= sRatio;
          }
        }
      }

      function renderWadahMenu() {
        document.getElementById('wd-bank-stars').textContent = String(getAvailableStars());
        document.getElementById('wdm-progress-title').textContent = `Level ${meta.wdLevels.highestUnlocked} / ${WD_TOTAL_LEVELS}`;
        document.getElementById('wdm-progress-stars').textContent = t('starsProgress')(getWadahLevelStars(), WD_TOTAL_LEVELS * 3);
        document.getElementById('btn-wdm-continue').textContent = t('continueLvl')(meta.wdLevels.highestUnlocked);

        const done = isDailyDone('wadah');
        const db = document.getElementById('wd-daily-badge');
        db.textContent = done ? t('dailyDone') : '+3 ';
        db.classList.toggle('done', done);
        document.getElementById('wd-daily-sub').textContent = getTodayKey();

        document.getElementById('wd-endless-badge').textContent = `Best ${meta.wdEndless.bestScore}`;
        document.getElementById('wd-endless-sub').textContent =
          settings.lang === 'en' ? `Best Wave ${meta.wdEndless.bestWave}` : `Rekor Wave ${meta.wdEndless.bestWave}`;

        renderShopDots('wdm-coin-dots', WD_COINS, 'coin', settings.wdCoinId, 'wdCoinId', 'wdm-coin-name', renderWadahMenu);

        const tabsEl = document.getElementById('wd-chapter-tabs');
        tabsEl.innerHTML = '';
        WD_CHAPTERS.forEach(ch => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `chapter-tab${wdActiveChapter === ch.id ? ' active' : ''}`;
          btn.textContent = settings.lang === 'en' ? ch.nameEn : ch.nameId;
          btn.addEventListener('click', () => { sound.unlock(); sound.playUiTap(); wdActiveChapter = ch.id; renderWadahMenu(); });
          tabsEl.appendChild(btn);
        });

        const ch = WD_CHAPTERS[wdActiveChapter] || WD_CHAPTERS[0];
        const grid = document.getElementById('wd-level-grid');
        grid.innerHTML = '';
        for (let lvl = ch.start; lvl <= ch.end; lvl++) {
          const unlocked = !!settings.unlockAll || (lvl <= meta.wdLevels.highestUnlocked);
          const earned = Number(meta.wdLevels.stars[String(lvl)]) || 0;
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `lvl-btn${unlocked ? '' : ' locked'}${lvl === meta.wdLevels.highestUnlocked ? ' current' : ''}`;
          if (unlocked) {
            const starsHtml = [1, 2, 3].map(n => `<span class="${n <= earned ? 'on' : ''}"></span>`).join('');
            btn.innerHTML = `<span class="lvl-num">${lvl}</span><span class="lvl-stars">${starsHtml}</span>`;
            btn.addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startWadahMatch('level', lvl); });
          } else {
            btn.innerHTML = `<span class="lvl-num">${lvl}</span><span class="lvl-lock"><svg class="ui-ico" style="width:12px;height:12px;" viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"></rect><path d="M8 11V7a4 4 0 0 1 8 0v4"></path></svg></span>`;
            btn.addEventListener('click', () => showToast(settings.lang === 'en' ? `Clear Level ${lvl - 1} to unlock!` : `Kelarin Level ${lvl - 1} dulu ya!`, 1500));
          }
          grid.appendChild(btn);
        }
      }

      function wdUpdateHud(bumpScore = false) {
        const cEl = document.getElementById('wd-coins-val');
        const sEl = document.getElementById('wd-score-val');
        cEl.textContent = String(wd.coinsLeft);
        cEl.classList.toggle('low', wd.coinsLeft <= 1);
        sEl.textContent = `${wd.score}/${wd.targetScore}`;
        if (bumpScore) { sEl.classList.remove('bump'); void sEl.offsetWidth; sEl.classList.add('bump'); }
      }

      function wdSpawnCups(spec, keepCoins = false) {
        wd.spec = spec;
        if (!keepCoins) {
          wd.coinsLeft = spec.maxCoins;
          wd.tossed = [];
        }
        wd.targetScore = spec.targetScore;
        wd.bounceRings = [];
        wd.readyCoin = true;
        wd.reloadTimer = 0;
        wd.settleTimer = 0;
        wd.timeSec = (wd.mode === 'level' || wd.mode === 'daily') ? (spec.timeSec || 55) : 0;
        wd.timeLeft = wd.timeSec;
        wd.lastWholeSec = Math.ceil(wd.timeLeft);
        wd.timedOut = false;
        if (wd.timeSec > 0) gnTimerShow(wd.timeLeft, 12); else gnTimerHide();
        wd.particles = [];
        wd.popTexts = [];
        wd.phase = 'playing';

        const rand = mulberry32(spec.seed + wd.wave * 53);
        const s = wdView.scale;
        const cupCols = ['#ef4444', '#3b82f6', '#22c55e', '#f97316', '#a855f7'];
        const rows = [
          { row: 0, cnt: 3, spread: 86 * s, r: 22.5 * s, pts: 20 },
          { row: 1, cnt: 4, spread: 74 * s, r: 24.5 * s, pts: 15 },
          { row: 2, cnt: 4, spread: 82 * s, r: 26.5 * s, pts: 10 }
        ];

        const cups = [];
        rows.forEach(rc => {
          const ry = wdView.rowYs[rc.row];
          for (let i = 0; i < rc.cnt; i++) {
            const xOff = (i - (rc.cnt - 1) / 2) * rc.spread;
            const isGold = rc.row === 0 && i === 1;
            cups.push({
              row: rc.row,
              baseX: wdView.cx + xOff,
              x: wdView.cx + xOff,
              y: ry,
              r: rc.r,
              rimZ: rc.r * 1.18,
              waterZ: rc.r * 0.74,
              isGold,
              lidded: false,
              pts: isGold ? 35 : rc.pts,
              color: isGold ? '#f5b822' : cupCols[(rc.row * 3 + i) % cupCols.length],
              splash: 0,
              splash2: 0,
              wobble: 0,
              wobbleV: 0,
              ballsIn: [],
              countIn: 0
            });
          }
        });

        let lids = spec.lidsCount || 0;
        for (let k = 0; k < 20 && lids > 0; k++) {
          const pick = cups[Math.floor(rand() * cups.length)];
          if (!pick.isGold && !pick.lidded) { pick.lidded = true; lids--; }
        }

        wd.cups = cups;
        wdUpdateHud(false);
      }

      function startWadahMatch(mode = 'level', lvl = 1) {
        closeOverlays();
        wd.mode = mode;
        wd.wave = 1;
        wd.score = 0;
        wd.endlessScore = 0;
        wd.swiping = false;
        wd.pointerId = null;

        let spec;
        if (mode === 'daily') {
          const dLvl = 12 + (getDailySeed(161) % 34);
          wd.level = dLvl;
          spec = buildWadahLevelSpec(dLvl);
          document.getElementById('wd-hud-tag').textContent = 'DAILY';
        } else if (mode === 'endless') {
          wd.level = 1;
          spec = buildWadahLevelSpec(3);
          spec.maxCoins = 8;
          spec.targetScore = 50;
          document.getElementById('wd-hud-tag').textContent = 'WAVE 1';
        } else {
          wd.level = Math.max(1, Math.min(WD_TOTAL_LEVELS, lvl));
          spec = buildWadahLevelSpec(wd.level);
          document.getElementById('wd-hud-tag').textContent = `LVL ${wd.level}`;
        }

        const cDef = WD_COINS.find(c => c.id === settings.wdCoinId) || WD_COINS[0];
        document.getElementById('wd-hud-dot').style.background = cDef.dotBg;
        document.getElementById('wd-hint-pill').classList.remove('fade');

        showView('wadah');
        wdResize();
        wdSpawnCups(spec, false);

        if (typeof gnCoachMaybeStart === 'function') gnCoachMaybeStart('wadah');
      }

      function wdSpawnPop(x, y, text, color = '#ffe082') {
        wd.popTexts.push({ x, y, vy: -48, text, color, life: 0, maxLife: 0.96 });
      }
      function wdSpawnSplashDrops(x, y, col, count = 14) {
        for (let i = 0; i < count; i++) {
          const a = -Math.PI * (0.14 + Math.random() * 0.72);
          const spd = 75 + Math.random() * 145;
          wd.particles.push({
            x: x + (Math.random() - 0.5) * 14,
            y: y + (Math.random() - 0.5) * 6,
            vx: Math.cos(a) * spd,
            vy: Math.sin(a) * spd - 35,
            r: 2.0 + Math.random() * 3.0,
            color: i % 3 === 0 ? '#ffffff' : col,
            life: 0,
            maxLife: 0.42 + Math.random() * 0.28
          });
        }
      }
      function wdSpawnBounceRing(x, y, col = 'rgba(255, 240, 195, 0.75)', maxR = 18) {
        wd.bounceRings.push({ x, y, r: 4, maxR: maxR * wdView.scale, col, life: 0, maxLife: 0.36 });
      }

      function wdComputeLaunchPhysics(dx, dy) {
        const s = wdView.scale;
        const G = 1520 * s;
        const upDist = Math.max(36, -dy);
        const normUp = Math.min(1.42, Math.max(0.20, upDist / (wdView.h * 0.35)));
        // Allow short swipes to bounce on front wooden table OR land in front/mid/back cups!
        const minY = wdView.rowYs[0] - 26 * s;
        const maxY = wdView.tblBot - 10 * s;
        const tNorm = Math.min(1.06, Math.max(0, (normUp - 0.20) / 1.02));
        const targetY = maxY - tNorm * (maxY - minY);
        const targetX = wdView.cx + dx * 1.48;
        const startX = wdView.cx;
        const startY = wdView.startY;
        const startZ = 34 * s;
        const endZ = 24 * s; // average cup rim height so aiming right on a cup drops cleanly in!
        const flightT = 0.44 + Math.max(0, (startY - targetY) / (940 * s));
        const vz = (endZ - startZ + 0.5 * G * flightT * flightT) / flightT;
        const windAcc = (wd.spec ? wd.spec.wind * 1.15 : 0);
        const vx = (targetX - startX) / flightT;
        const vy = (targetY - startY) / flightT;
        return { x: startX, y: startY, z: startZ, vx, vy, vz, G, windAcc, flightT, targetX: targetX + 0.5 * windAcc * flightT * flightT, targetY };
      }

      function wdLaunchCoin(dx, dy) {
        if (!wd.readyCoin || wd.coinsLeft <= 0 || wd.phase !== 'playing') return;
        const lp = wdComputeLaunchPhysics(dx, dy);
        const cDef = WD_COINS.find(c => c.id === settings.wdCoinId) || WD_COINS[0];
        wd.coinsLeft -= 1;
        wd.readyCoin = false;
        wd.reloadTimer = 0.42;

        wd.tossed.push({
          x: lp.x,
          y: lp.y,
          z: lp.z,
          vx: lp.vx,
          vy: lp.vy,
          vz: lp.vz,
          rad: 11 * wdView.scale,
          spin: 0,
          spinV: (lp.vx * 0.03) + (Math.random() > 0.5 ? 7 : -7),
          bounces: 0,
          tableBounces: 0,
          rimHits: 0,
          age: 0,
          restTime: 0,
          alpha: 1,
          offTable: false,
          state: 'active', // 'active' | 'offtable'
          def: cDef
        });
        document.getElementById('wd-hint-pill').classList.add('fade');
        sound.playWhoosh();
        wdUpdateHud(false);
      }

      function wdFinishMatch(isWin) {
        wd.phase = 'ended';
        wd.swiping = false;
        wd.pointerId = null;
        gnTimerHide();
        const nextBtn = document.getElementById('btn-wd-end-next');
        nextBtn.style.display = 'none';

        if (wd.mode === 'endless') {
          window.gnReportWin?.('wadah',!!(isWin)); sound.playEnd(isWin);
          if (wd.wave > meta.wdEndless.bestWave) meta.wdEndless.bestWave = wd.wave;
          if (wd.score > meta.wdEndless.bestScore) meta.wdEndless.bestScore = wd.score;
          saveMeta();
          document.getElementById('wd-end-badge').textContent = `Lapak Endless • Wave ${wd.wave}`;
          document.getElementById('wd-end-title').textContent = settings.lang === 'en' ? 'OUT OF BALLS!' : 'BOLA HABIS!';
          document.getElementById('wd-end-stars').innerHTML = `<span class="on"></span>`;
          document.getElementById('wd-end-sub').textContent = t('wdEndlessSub')(wd.wave, wd.score);
          document.getElementById('wd-end-score').textContent = String(wd.score);
          document.getElementById('wd-end-target').textContent = String(meta.wdEndless.bestScore);
        } else {
          const prog = wd.targetScore > 0 ? (wd.score / wd.targetScore) : 0;
          const partial = !isWin && wd.mode === 'level' && prog >= 0.45;
          if (partial) isWin = true;
          window.gnReportWin?.('wadah',!!(isWin)); sound.playEnd(isWin);
          let earned = 0;
          if (isWin) {
            if (wd.mode === 'daily') {
              earned = 3;
              claimDailyBonus('wadah');
            } else {
              if (partial) earned = 1;
              else {
                const tf = wd.timeSec > 0 ? (wd.timeLeft / wd.timeSec) : 0;
                earned = 1;
                if (wd.score >= wd.spec.star2 || tf >= 0.15) earned = 2;
                if (wd.score >= wd.spec.star3 || tf >= 0.35) earned = 3;
              }
              const prev = Number(meta.wdLevels.stars[String(wd.level)]) || 0;
              if (earned > prev) meta.wdLevels.stars[String(wd.level)] = earned;
              if (wd.level >= meta.wdLevels.highestUnlocked && wd.level < WD_TOTAL_LEVELS) {
                meta.wdLevels.highestUnlocked = wd.level + 1;
              }
              saveMeta();
              if (wd.level < WD_TOTAL_LEVELS) {
                nextBtn.style.display = '';
                nextBtn.textContent = `${t('nextLevel')} (${wd.level + 1})`;
              }
            }
          }
          const pct = Math.min(99, Math.round(prog * 100));
          document.getElementById('wd-end-badge').textContent = wd.mode === 'daily' ? `${t('dailyTitle')} • ${getTodayKey()}` : `Level ${wd.level}`;
          document.getElementById('wd-end-title').textContent = partial
            ? (settings.lang === 'en' ? 'NICE RUN!' : 'LUMAYAN! LULUS')
            : (isWin ? (settings.lang === 'en' ? 'SPLASH! YOU WIN!' : 'PLUNG! MENANG!') : (wd.timedOut ? (settings.lang === 'en' ? "TIME'S UP!" : 'WAKTU HABIS') : (settings.lang === 'en' ? 'OUT OF BALLS' : 'BOLA HABIS')));
          document.getElementById('wd-end-stars').innerHTML = [1, 2, 3].map(n => `<span class="${n <= earned ? 'on' : ''}"></span>`).join('');
          document.getElementById('wd-end-sub').textContent = partial
            ? (settings.lang === 'en' ? `Level cleared! You reached ${pct}% of the score goal. Try again for more stars!` : `Level lulus! Kamu mencapai ${pct}% target poin. Coba lagi buat bintang lebih banyak!`)
            : (isWin ? t('wdWinSub') : t('wdLoseSub'));
          document.getElementById('wd-end-score').textContent = String(wd.score);
          document.getElementById('wd-end-target').textContent = String(wd.targetScore);
        }
        document.getElementById('overlay-wd-end').classList.remove('hidden');
      }

      function wdScoreCupEntry(cup, ball) {
        const isTrick = ball.bounces > 0;
        const bonus = isTrick ? 5 : 0;
        const pts = cup.pts + bonus;
        cup.splash = 1.0;
        cup.splash2 = 1.0;
        cup.wobbleV += (ball.vx * 0.0007) + (Math.random() - 0.5) * 0.6;
        cup.countIn += 1;
        wd.score += pts;

        // Add physically bobbing floating ping-pong ball inside the cup's water!
        const offX = Math.max(-cup.r * 0.34, Math.min(cup.r * 0.34, (ball.x - cup.x) * 0.55));
        const offY = Math.max(-cup.r * 0.12, Math.min(cup.r * 0.12, (ball.y - cup.y) * 0.45));
        cup.ballsIn.push({
          ox: offX,
          oy: offY,
          ovx: (ball.vx * 0.08) + (Math.random() - 0.5) * 18,
          bobZ: 12 * wdView.scale,        // starts slightly above water as it plunges in
          bobVz: -145 * wdView.scale,     // plunges underwater then buoys up!
          phase: Math.random() * Math.PI * 2,
          spin: ball.spin,
          def: ball.def
        });
        if (cup.ballsIn.length > 4) cup.ballsIn.shift();

        sound.playPingPongSplash(cup.isGold, isTrick);
        doVibrate(cup.isGold ? [15, 22, 20] : (isTrick ? [10, 14, 14] : 12));
        wdSpawnSplashDrops(cup.x, cup.y - cup.rimZ * 0.2, cup.isGold ? '#fde047' : '#7dd3fc', cup.isGold ? 20 : 14);

        if (wd.mode === 'endless' && cup.isGold) {
          wd.coinsLeft += 2;
          wdSpawnPop(cup.x, cup.y - cup.rimZ - 16, settings.lang === 'en' ? `JACKPOT! +${pts} (+2 BALLS)` : `JACKPOT! +${pts} (+2 BOLA)`, '#ffe066');
        } else if (isTrick) {
          wdSpawnPop(cup.x, cup.y - cup.rimZ - 16, settings.lang === 'en' ? (cup.isGold ? `GOLD BOUNCE! +${pts} ` : `BOUNCE IN! +${pts}`) : (cup.isGold ? `PANTUL EMAS! +${pts} ` : `PANTUL PLUNG! +${pts}`), '#a7f3d0');
        } else {
          wdSpawnPop(cup.x, cup.y - cup.rimZ - 16, settings.lang === 'en' ? (cup.isGold ? `GOLD! +${pts} ` : `SPLASH IN! +${pts}`) : (cup.isGold ? `EMAS! +${pts} ` : `PLUNG! +${pts}`), cup.isGold ? '#ffe066' : '#7cf7ff');
        }
        wdUpdateHud(true);
      }

      function wdUpdate(dt) {
        if (wd.phase === 'paused' || wd.phase === 'ended') {
          if (wd.swiping) { wd.swiping = false; wd.pointerId = null; }
          return;
        }
        const clampedDt = Math.min(0.04, dt);
        wd.time += clampedDt;
        if (wd.timeSec > 0) {
          wd.timeLeft -= clampedDt;
          const nw = gnTickBeep(wd.lastWholeSec, wd.timeLeft);
          if (nw !== wd.lastWholeSec) { wd.lastWholeSec = nw; gnTimerShow(wd.timeLeft, 12); }
          if (wd.timeLeft <= 0) {
            wd.timeLeft = 0; wd.timedOut = true; gnTimerShow(0, 12);
            wdFinishMatch(wd.score >= wd.targetScore);
            return;
          }
        }

        if (!wd.readyCoin && wd.coinsLeft > 0) {
          wd.reloadTimer -= clampedDt;
          if (wd.reloadTimer <= 0) wd.readyCoin = true;
        }

        // Update cups (wobble spring, splash ripples, floating balls buoyancy!)
        const s = wdView.scale;
        for (const cup of wd.cups) {
          if (cup.splash > 0) cup.splash = Math.max(0, cup.splash - clampedDt * 2.1);
          if (cup.splash2 > 0) cup.splash2 = Math.max(0, cup.splash2 - clampedDt * 1.45);
          // Spring wobble physics
          cup.wobbleV += (-160 * cup.wobble - 12 * cup.wobbleV) * clampedDt;
          cup.wobble += cup.wobbleV * clampedDt;
          if (Math.abs(cup.wobble) < 0.001 && Math.abs(cup.wobbleV) < 0.001) { cup.wobble = 0; cup.wobbleV = 0; }

          if (wd.spec && wd.spec.moveBack && cup.row === 0) {
            cup.x = cup.baseX + Math.sin(wd.time * 1.45) * 32 * s;
          }

          // Buoyant floating ping-pong balls bobbing inside the cup's water!
          for (const fb of cup.ballsIn) {
            fb.phase += clampedDt * 4.2;
            const targetZ = Math.sin(fb.phase) * 1.6 * s;
            fb.bobVz += ((targetZ - fb.bobZ) * 95 - fb.bobVz * 5.2) * clampedDt;
            fb.bobZ += fb.bobVz * clampedDt;
            fb.ox += fb.ovx * clampedDt;
            fb.ovx *= Math.pow(0.84, clampedDt * 60);
            const maxOx = cup.r * 0.42;
            if (fb.ox > maxOx) { fb.ox = maxOx; fb.ovx = -Math.abs(fb.ovx) * 0.5; }
            if (fb.ox < -maxOx) { fb.ox = -maxOx; fb.ovx = Math.abs(fb.ovx) * 0.5; }
          }
        }

        // Sub-stepped 3D Ping-Pong Ball Physics!
        const G = 1520 * s;
        const windAcc = wd.spec ? wd.spec.wind * 1.15 : 0;
        const subSteps = 4;
        const subDt = clampedDt / subSteps;

        for (let i = wd.tossed.length - 1; i >= 0; i--) {
          const b = wd.tossed[i];
          b.age += clampedDt;
          let scored = false;

          for (let stp = 0; stp < subSteps; stp++) {
            const prevZ = b.z;
            b.vz -= G * subDt;
            if (b.z > 4 && b.state === 'active') {
              b.vx += windAcc * subDt;
              // Slight air drag for light ping-pong ball feel
              const airDamp = Math.pow(0.996, subDt * 60);
              b.vx *= airDamp;
              b.vy *= airDamp;
            }
            b.x += b.vx * subDt;
            b.y += b.vy * subDt;
            b.z += b.vz * subDt;
            b.spin += b.spinV * subDt;

            if (b.state === 'active') {
              // 1. Check cup interactions (entry through rim, rim lip bounce, lid bounce, side wall bounce!)
              for (const cup of wd.cups) {
                const dx = b.x - cup.x;
                const dy = (b.y - cup.y) * 1.38;
                const dist = Math.hypot(dx, dy);

                // Crossing down through the cup's top rim plane!
                if (prevZ >= cup.rimZ - 2 && b.z < cup.rimZ && b.vz < 0) {
                  if (cup.lidded && dist < cup.r * 1.06) {
                    // Bounced right off the closed cardboard lid!
                    b.z = cup.rimZ;
                    const imp = Math.abs(b.vz);
                    b.vz = Math.max(150 * s, imp * 0.68);
                    const ang = Math.atan2(dy || 1, dx || 0.1) + (Math.random() - 0.5) * 0.5;
                    b.vx = b.vx * 0.45 + Math.cos(ang) * 95 * s;
                    b.vy = b.vy * 0.45 + Math.sin(ang) * 75 * s;
                    b.bounces += 1;
                    b.rimHits += 1;
                    cup.wobbleV += (dx >= 0 ? 1 : -1) * 0.85;
                    sound.playPingPongBounce(Math.min(1, imp / (520 * s)), 'lid');
                    wdSpawnPop(cup.x, cup.y - cup.rimZ - 12, 'TERTUTUP!', '#ff9c7a');
                    break;
                  } else if (!cup.lidded && dist < cup.r * 0.72) {
                    // CLEAN ENTRY INTO WATER CUP ("NYEMPLUNG!")
                    wdScoreCupEntry(cup, b);
                    scored = true;
                    break;
                  } else if (!cup.lidded && dist < cup.r * 1.18) {
                    // RIM LIP HIT! Inner bevel can rattle/pop in; outer rim deflects outward!
                    const nx = dx / (dist || 1);
                    const ny = dy / (dist || 1);
                    const imp = Math.abs(b.vz);
                    b.z = cup.rimZ + 1;
                    b.bounces += 1;
                    b.rimHits += 1;
                    cup.wobbleV += nx * Math.min(1.4, imp / (340 * s));
                    sound.playPingPongBounce(Math.min(1, imp / (480 * s)), 'rim');
                    wdSpawnBounceRing(b.x, cup.y - cup.rimZ * 0.12, 'rgba(255,255,255,0.75)', 11);

                    if (dist < cup.r * 0.86 && imp < 680 * s && b.rimHits <= 2) {
                      // Suspenseful inner-rim lip-in hop!
                      b.vz = Math.max(115 * s, imp * 0.44);
                      b.vx = -nx * (40 * s) + b.vx * 0.25;
                      b.vy = -ny * (26 * s) + b.vy * 0.25;
                    } else {
                      // Lively outer rim deflection, can bounce into another cup!
                      const rimRest = Math.min(0.84, b.def.bounce + 0.06);
                      b.vz = Math.max(175 * s, imp * rimRest * 0.85);
                      const push = (115 + Math.min(125, imp * 0.24)) * s;
                      b.vx = b.vx * 0.35 + nx * push;
                      b.vy = b.vy * 0.35 + (ny / 1.38) * push;
                      b.spinV = (Math.random() > 0.5 ? 1 : -1) * 14;
                    }
                    break;
                  }
                } else if (b.z < cup.rimZ - 3 && b.z >= 0) {
                  // Low bouncing ball hitting the outer wall of a cup!
                  const wallR = cup.r * 0.90 + b.rad * 0.55;
                  if (dist < wallR && dist > 0.01) {
                    const nx = dx / dist;
                    const ny = dy / dist;
                    // Push out of cup body
                    const pushDist = wallR - dist + 0.5;
                    b.x += nx * pushDist;
                    b.y += (ny / 1.38) * pushDist;
                    const vn = b.vx * nx + (b.vy * 1.38) * ny;
                    if (vn < 0) {
                      b.vx -= 1.72 * vn * nx;
                      b.vy -= (1.72 * vn * ny) / 1.38;
                      b.vx *= 0.82;
                      b.vy *= 0.82;
                      b.vz = Math.max(b.vz, 85 * s);
                      b.bounces += 1;
                      cup.wobbleV += nx * 0.9;
                      sound.playPingPongBounce(Math.min(1, Math.abs(vn) / (260 * s)), 'rim');
                    }
                  }
                }
              }
              if (scored) break;

              // 2. Check table bounce (z <= 0) OR falling off table edge!
              if (b.z <= 0) {
                const halfW = wdTableHalfWidthAt(b.y);
                const onTable = (b.y >= wdView.tblTop - 6 * s && b.y <= wdView.tblBot + 10 * s && Math.abs(b.x - wdView.cx) <= halfW + 6 * s);
                if (!onTable) {
                  // Bounced off the wooden table edge, drops down into the dark!
                  b.state = 'offtable';
                  b.offTable = true;
                } else if (b.vz < 0) {
                  b.z = 0;
                  const imp = -b.vz;
                  const rest = Math.max(0.62, Math.min(0.80, b.def.bounce));
                  if (imp > 48 * s && b.tableBounces < 7) {
                    b.vz = imp * rest;
                    b.vx *= 0.86;
                    b.vy *= 0.86;
                    b.bounces += 1;
                    b.tableBounces += 1;
                    b.spinV *= 0.85;
                    const normImp = Math.min(1, imp / (580 * s));
                    sound.playPingPongBounce(normImp, 'table');
                    wdSpawnBounceRing(b.x, b.y, 'rgba(255, 240, 195, 0.70)', 9 + normImp * 10);
                  } else {
                    // Gently rolling along wooden table surface
                    b.vz = 0;
                    b.vx *= Math.pow(0.92, subDt * 60);
                    b.vy *= Math.pow(0.92, subDt * 60);
                    b.spinV = b.vx * 0.05;
                  }
                }
              }
            }
          }

          if (scored) {
            wd.tossed.splice(i, 1);
            continue;
          }

          // Fade & remove balls that fell off the table or finished rolling
          if (b.state === 'offtable') {
            b.alpha -= clampedDt * 2.1;
            if (b.alpha <= 0 || b.y - b.z > wdView.h + 60) {
              wd.tossed.splice(i, 1);
            }
          } else {
            const horizSpd = Math.hypot(b.vx, b.vy);
            if ((b.z <= 0.5 && Math.abs(b.vz) < 28 * s && horizSpd < 26 * s) || b.age > 3.1) {
              b.restTime += clampedDt;
              if (b.restTime > 0.35) {
                b.alpha -= clampedDt * 2.6;
                if (b.alpha <= 0) wd.tossed.splice(i, 1);
              }
            }
          }
        }

        // Check Endless Stage Advance or Round End
        if (wd.mode === 'endless' && wd.score >= wd.targetScore) {
          wd.wave += 1;
          wd.coinsLeft = Math.min(12, wd.coinsLeft + 5);
          wd.targetScore += 45 + wd.wave * 10;
          if (wd.wave > meta.wdEndless.bestWave) meta.wdEndless.bestWave = wd.wave;
          if (wd.wave % 2 === 1) { meta.bonusStars += 1; saveMeta(); showToast(`Wave ${wd.wave}! +5 Bola & +1  Bonus!`, 2200); }
          else showToast(`Wave ${wd.wave}! +5 Bola Bonus!`, 2000);
          document.getElementById('wd-hud-tag').textContent = `WAVE ${wd.wave}`;
          const nextSpec = buildWadahLevelSpec(Math.min(WD_TOTAL_LEVELS, wd.wave * 4));
          nextSpec.targetScore = wd.targetScore;
          wdSpawnCups(nextSpec, true);
          return;
        }

        if (wd.coinsLeft <= 0 && wd.tossed.length === 0) {
          wd.settleTimer += clampedDt;
          if (wd.settleTimer >= 0.65) {
            wdFinishMatch(wd.mode !== 'endless' && wd.score >= wd.targetScore);
            return;
          }
        } else {
          wd.settleTimer = 0;
        }

        // Update bounce rings, splash particles, and popup texts
        for (let i = wd.bounceRings.length - 1; i >= 0; i--) {
          const br = wd.bounceRings[i];
          br.life += clampedDt;
          if (br.life >= br.maxLife) { wd.bounceRings.splice(i, 1); continue; }
          br.r = 4 + (br.maxR - 4) * (br.life / br.maxLife);
        }
        for (let i = wd.particles.length - 1; i >= 0; i--) {
          const p = wd.particles[i];
          p.life += clampedDt;
          if (p.life >= p.maxLife) { wd.particles.splice(i, 1); continue; }
          p.x += p.vx * clampedDt; p.y += p.vy * clampedDt; p.vy += 320 * clampedDt;
        }
        for (let i = wd.popTexts.length - 1; i >= 0; i--) {
          const ft = wd.popTexts[i];
          ft.life += clampedDt;
          if (ft.life >= ft.maxLife) { wd.popTexts.splice(i, 1); continue; }
          ft.y += ft.vy * clampedDt; ft.vy *= Math.pow(0.95, clampedDt * 60);
        }
      }

      function wdDrawPingPongBall(c, x, y, r, def, spin = 0, alpha = 1, keyId = 'wd-ready') {
        // V35: unique per-ball keyId so ready, flying & cup-floating balls never collide
        if (window.GN_NB && window.GN_NB.img('wd_cups')) {
          const bMap = { kuningan: 4, pingpong: 6, oranye: 5, perak: 7, neon: 6, sultan: 5 };
          const id = def && def.id;
          const bIdx = bMap[id] !== undefined ? bMap[id] : 4;
          c.save(); c.globalAlpha *= alpha; c.translate(x, y); c.rotate(spin * 1.4);
          if (id === 'neon') c.filter = 'hue-rotate(175deg) saturate(1.25) brightness(1.08)';
          else if (id === 'oranye') c.filter = 'brightness(1.16) saturate(1.25)';
          window.GN_NB.drawCell(c, 'wd_cups', 4, 2, bIdx, -r * 1.06, -r * 1.06, r * 2.12, r * 2.12);
          c.restore(); return;
        }
        GNBall.drawSpin(c, x, y, r, 'pingpong', def, spin * 1.4, keyId, alpha);
      }

      function wdDrawCup(c, cup) {
        const r = cup.r;
        const hCup = cup.rimZ;
        const rimY = -hCup * 0.78;
        const ry = r * 0.42;
        c.save();
        c.translate(cup.x, cup.y);

        // Golden glow halo
        if (cup.isGold) {
          const g = c.createRadialGradient(0, rimY, 4, 0, rimY, r * 1.85);
          g.addColorStop(0, 'rgba(255, 224, 102, 0.58)');
          g.addColorStop(1, 'rgba(255, 224, 102, 0)');
          c.fillStyle = g; c.beginPath(); c.arc(0, rimY, r * 1.85, 0, Math.PI * 2); c.fill();
        }

        // Cup base shadow on wooden table
        c.fillStyle = 'rgba(15, 8, 4, 0.38)';
        c.beginPath(); c.ellipse(0, r * 0.14, r * 0.90, r * 0.32, 0, 0, Math.PI * 2); c.fill();

        // v199: classic colorful small numbered carnival cups (10/15/20 + gold cup)
        // Apply subtle wobble pivot around base!
        c.rotate(cup.wobble * 0.18);

        // Tapered translucent carnival cup body
        const bodyG = c.createLinearGradient(-r, 0, r, 0);
        bodyG.addColorStop(0, cup.color);
        bodyG.addColorStop(0.32, cup.color);
        bodyG.addColorStop(1, '#1e1b2e');
        c.fillStyle = cup.color;
        c.beginPath();
        c.moveTo(-r, rimY);
        c.lineTo(-r * 0.74, 0);
        c.quadraticCurveTo(0, r * 0.24, r * 0.74, 0);
        c.lineTo(r, rimY);
        c.closePath();
        c.fill();

        // Subtle side highlight sheen on cup wall
        c.fillStyle = 'rgba(255, 255, 255, 0.18)';
        c.beginPath();
        c.moveTo(-r * 0.74, rimY + 4);
        c.lineTo(-r * 0.54, -2);
        c.lineTo(-r * 0.32, 2);
        c.lineTo(-r * 0.44, rimY + 6);
        c.closePath();
        c.fill();

        c.strokeStyle = 'rgba(255,255,255,0.42)';
        c.lineWidth = 1.5;
        c.beginPath();
        c.moveTo(-r, rimY);
        c.lineTo(-r * 0.74, 0);
        c.quadraticCurveTo(0, r * 0.24, r * 0.74, 0);
        c.lineTo(r, rimY);
        c.stroke();

        // Cup top mouth (cardboard lid OR shimmering water + bobbing balls!)
        if (cup.lidded) {
          c.fillStyle = '#64748b';
          c.beginPath(); c.ellipse(0, rimY, r * 1.03, ry * 1.05, 0, 0, Math.PI * 2); c.fill();
          c.strokeStyle = '#cbd5e1'; c.lineWidth = 2.2; c.stroke();
          c.fillStyle = '#f8fafc';
          c.font = `900 ${Math.round(r * 0.58)}px GNWMarks,"Zen Maru Gothic", sans-serif`;
          c.textAlign = 'center'; c.textBaseline = 'middle';
          c.fillText('', 0, rimY);
        } else {
          // Inner back rim + shimmering water surface
          const waterY = rimY + 2.5;
          c.fillStyle = cup.isGold ? '#fef08a' : '#5ec8f8';
          c.beginPath(); c.ellipse(0, waterY, r * 0.92, ry * 0.92, 0, 0, Math.PI * 2); c.fill();

          // Subtle animated water shimmer crescent
          const shimOff = Math.sin(wd.time * 3.2 + cup.baseX) * 2.5;
          c.strokeStyle = 'rgba(255, 255, 255, 0.42)';
          c.lineWidth = 1.4;
          c.beginPath();
          c.ellipse(shimOff, waterY, r * 0.56, ry * 0.52, 0, Math.PI * 1.15, Math.PI * 1.85);
          c.stroke();

          // Draw floating/bobbing ping-pong balls clipped inside the cup mouth!
          if (cup.ballsIn.length > 0) {
            c.save();
            c.beginPath();
            c.ellipse(0, rimY - r * 0.45, r * 0.94, ry + r * 0.78, 0, 0, Math.PI * 2);
            c.clip();
            for (let fi = 0; fi < cup.ballsIn.length; fi++) {
              const fb = cup.ballsIn[fi];
              const br = r * 0.37;
              const bx = fb.ox;
              const by = waterY + fb.oy - fb.bobZ * 0.65 - br * 0.22;
              wdDrawPingPongBall(c, bx, by, br, fb.def, fb.spin, 1, `wd-cup-${Math.round(cup.baseX)}-${Math.round(cup.y)}-${fi}`);
              // Tiny water meniscus ring around the floating ball!
              c.strokeStyle = 'rgba(255, 255, 255, 0.72)';
              c.lineWidth = 1.4;
              c.beginPath();
              c.ellipse(bx, waterY + fb.oy + 1, br * 0.95, br * 0.34, 0, 0.1, Math.PI - 0.1);
              c.stroke();
            }
            c.restore();
          }

          // Twin expanding water splash ripple rings!
          if (cup.splash > 0.02) {
            c.strokeStyle = `rgba(255,255,255,${cup.splash * 0.95})`;
            c.lineWidth = 2.4;
            c.beginPath();
            c.ellipse(0, waterY, r * (0.24 + (1 - cup.splash) * 0.72), ry * (0.24 + (1 - cup.splash) * 0.72), 0, 0, Math.PI * 2);
            c.stroke();
          }
          if (cup.splash2 > 0.02) {
            c.strokeStyle = `rgba(224,242,254,${cup.splash2 * 0.75})`;
            c.lineWidth = 1.6;
            c.beginPath();
            c.ellipse(0, waterY, r * (0.14 + (1 - cup.splash2) * 0.84), ry * (0.14 + (1 - cup.splash2) * 0.84), 0, 0, Math.PI * 2);
            c.stroke();
          }

          // Crisp cup rim lip (front arc brighter so floating balls sit cleanly inside!)
          c.strokeStyle = 'rgba(255, 255, 255, 0.78)';
          c.lineWidth = 2.4;
          c.beginPath(); c.ellipse(0, rimY, r * 0.98, ry, 0, 0, Math.PI * 2); c.stroke();
          c.strokeStyle = '#ffffff';
          c.lineWidth = 2.8;
          c.beginPath(); c.ellipse(0, rimY, r * 0.98, ry, 0, 0.05, Math.PI - 0.05); c.stroke();

          // Points badge on front of cup
          const numTxt = cup.isGold ? '35' : String(cup.pts);
          // Front colored band spans from lower rim edge (rimY + ry) down to bottom curve (+0.12 * r)
          const wallTop = rimY + ry + 1.5;
          const wallBot = r * 0.12;
          const bandH = Math.max(8, wallBot - wallTop);
          const numY = wallTop + bandH * 0.50;
          const fSize = Math.max(8.5, Math.min(r * 0.38, bandH * 0.72));
          c.font = `900 ${fSize.toFixed(1)}px GNWMarks,"Zen Maru Gothic", sans-serif`;
          c.textAlign = 'center'; c.textBaseline = 'middle';
          if (!cup.isGold) {
            c.strokeStyle = 'rgba(18, 12, 24, 0.58)';
            c.lineWidth = 2.2;
            c.strokeText(numTxt, 0, numY);
          }
          c.fillStyle = cup.isGold ? '#713f12' : '#ffffff';
          c.fillText(numTxt, 0, numY);
        }
        c.restore();
      }

      function wdRender() {
        const c = wdCtx;
        const w = wdView.w;
        const h = wdView.h;
        const s = wdView.scale;
        c.setTransform(wdView.dpr, 0, 0, wdView.dpr, 0, 0);

        if (!(window.GN_NB && window.GN_NB.drawCover(c, 'wd_bg', w, h, 1))) {
          drawPasarMalamBackdrop(c, w, h, wd.time, '#1d6fa3', '#fff5d6');
        }

        // Tilted Pasar Malam Carnival Wooden Table
        const topY = wdView.tblTop;
        const botY = wdView.tblBot;
        const topW = wdView.tblTopW;
        const botW = wdView.tblBotW;

        const tblG = c.createLinearGradient(0, topY, 0, botY);
        tblG.addColorStop(0, '#5a3216');
        tblG.addColorStop(0.5, '#8c5429');
        tblG.addColorStop(1, '#4f2a11');
        c.fillStyle = tblG;
        c.beginPath();
        c.moveTo(wdView.cx - topW * 0.5, topY);
        c.lineTo(wdView.cx + topW * 0.5, topY);
        c.lineTo(wdView.cx + botW * 0.5, botY);
        c.lineTo(wdView.cx - botW * 0.5, botY);
        c.closePath();
        c.fill();

        // Subtle wooden plank lines for depth cue
        c.strokeStyle = 'rgba(38, 18, 6, 0.24)';
        c.lineWidth = 1.4;
        for (let k = 1; k <= 4; k++) {
          const py = topY + (botY - topY) * (k / 5);
          const hw = wdTableHalfWidthAt(py);
          c.beginPath(); c.moveTo(wdView.cx - hw + 3, py); c.lineTo(wdView.cx + hw - 3, py); c.stroke();
        }
        c.strokeStyle = '#f5cfa0'; c.lineWidth = 2.6;
        c.beginPath();
        c.moveTo(wdView.cx - topW * 0.5, topY);
        c.lineTo(wdView.cx + topW * 0.5, topY);
        c.lineTo(wdView.cx + botW * 0.5, botY);
        c.lineTo(wdView.cx - botW * 0.5, botY);
        c.closePath();
        c.stroke();

        // Table front apron thickness
        c.fillStyle = '#381c0a';
        c.fillRect(wdView.cx - botW * 0.5, botY + 1, botW, 9 * s);

        // Wind: drifting streaks
        if (wd.spec && Math.abs(wd.spec.wind) > 1) gnWindFx(c, 'wadah', wdView.w || c.canvas.clientWidth, wdView.h || c.canvas.clientHeight, wd.spec.wind, 90);

        // Table Bounce Impact Rings
        for (const br of wd.bounceRings) {
          const a = Math.max(0, 1 - br.life / br.maxLife);
          c.save();
          c.globalAlpha = a * 0.78;
          c.strokeStyle = br.col;
          c.lineWidth = 2;
          c.beginPath(); c.ellipse(br.x, br.y, br.r, br.r * 0.40, 0, 0, Math.PI * 2); c.stroke();
          c.restore();
        }

        // Depth-Sorted Drawing (Cups & Active Ping-Pong Balls interleaved back-to-front!)
        const drawList = [];
        for (const cup of wd.cups) drawList.push({ sortY: cup.y, type: 'cup', obj: cup });
        for (const b of wd.tossed) {
          // Balls flying high overhead render cleanly in front of cups behind them
          drawList.push({ sortY: b.y + (b.z > 32 * s ? 26 : 0), type: 'ball', obj: b });
        }
        drawList.sort((a, b) => a.sortY - b.sortY);

        for (const item of drawList) {
          if (item.type === 'cup') {
            wdDrawCup(c, item.obj);
          } else {
            const b = item.obj;
            // Perspective radius + soft height-scaled shadow on table
            const depthNorm = Math.max(0, Math.min(1, (b.y - topY) / Math.max(1, wdView.startY - topY)));
            const r = (9.5 + depthNorm * 5.2) * s * (1 + Math.min(0.28, Math.max(-0.15, b.z / (460 * s))));
            const screenY = b.y - b.z * 0.78;
            if (!b.offTable) {
              const shScale = Math.max(0.42, 1 - b.z / (260 * s));
              c.save();
              c.globalAlpha = b.alpha * (0.34 * shScale);
              c.fillStyle = '#0f0804';
              c.beginPath();
              c.ellipse(b.x, b.y + 3, r * 0.92 * shScale, r * 0.36 * shScale, 0, 0, Math.PI * 2);
              c.fill();
              c.restore();
            }
            wdDrawPingPongBall(c, b.x, screenY, Math.max(7.5, r), b.def, b.spin, b.alpha, 'wd-fly-' + (b._uid || (b._uid = Math.random().toString(36).slice(2, 8))));
          }
        }

        // Aim Guide Preview (Exact 3D Ballistic Curve!)
        if (wd.phase === 'playing' && wd.swiping && wd.readyCoin && wd.coinsLeft > 0 && settings.aimGuide) {
          const dx = wd.swipeCur.x - wd.swipeStart.x;
          const dy = wd.swipeCur.y - wd.swipeStart.y;
          if (dy < -24) {
            const lp = wdComputeLaunchPhysics(dx, dy);
            let px = lp.x, py = lp.y, pz = lp.z, pvx = lp.vx, pvy = lp.vy, pvz = lp.vz;
            const steps = 16;
            const stepDt = lp.flightT / steps;
            for (let k = 1; k <= steps; k++) {
              pvz -= lp.G * stepDt;
              if (pz > 4) {
                pvx += lp.windAcc * stepDt;
                const airDamp = Math.pow(0.996, stepDt * 60);
                pvx *= airDamp;
                pvy *= airDamp;
              }
              px += pvx * stepDt;
              py += pvy * stepDt;
              pz += pvz * stepDt;
              if (k % 2 === 0) {
                const sy = py - Math.max(0, pz) * 0.78;
                c.fillStyle = `rgba(255, 245, 185, ${0.84 - (k / steps) * 0.45})`;
                c.beginPath(); c.arc(px, sy, (4.0 - (k / steps) * 1.4) * s, 0, Math.PI * 2); c.fill();
              }
            }
            const rimAvgZ = wd.cups.length > 0 ? wd.cups[Math.floor(wd.cups.length / 2)].rimZ : 28.9 * s;
            const landY = py - Math.max(0, pz > 0 ? pz : rimAvgZ) * 0.78;
            c.strokeStyle = 'rgba(255, 228, 110, 0.85)';
            c.lineWidth = 2.2;
            c.beginPath(); c.ellipse(px, landY, 15 * s, 6.5 * s, 0, 0, Math.PI * 2); c.stroke();
          }
        }

        // Ready Ping-Pong Ball at bottom
        const cDef = WD_COINS.find(x => x.id === settings.wdCoinId) || WD_COINS[0];
        if (wd.readyCoin && wd.coinsLeft > 0) {
          const r = 19 * s;
          const bob = Math.sin(wd.time * 4.2) * 2.6;
          c.fillStyle = 'rgba(12, 6, 4, 0.36)';
          c.beginPath(); c.ellipse(wdView.cx, wdView.startY + r * 0.95, r * 0.86, r * 0.28, 0, 0, Math.PI * 2); c.fill();
          wdDrawPingPongBall(c, wdView.cx, wdView.startY + bob, r, cDef, wd.time * 0.9, 1);
        }

        // Splash Droplets & Popups
        for (const p of wd.particles) {
          const t0 = p.life / p.maxLife;
          c.save(); c.globalAlpha = Math.max(0, 1 - t0); c.fillStyle = p.color;
          c.beginPath(); c.arc(p.x, p.y, p.r, 0, Math.PI * 2); c.fill(); c.restore();
        }
        for (const ft of wd.popTexts) {
          gnDrawComicPop(c, ft.x, ft.y, ft.text, ft.color || '#ffe082', ft.life / Math.max(0.01, ft.maxLife), { size: 22 });
        }
      }

      wdCanvas.addEventListener('pointerdown', (e) => {
        sound.unlock();
        if (activeView !== 'wadah' || wd.phase !== 'playing' || !wd.readyCoin || wd.coinsLeft <= 0 || wd.pointerId !== null) return;
        const rect = wdCanvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        if (y < wdView.h * 0.42) return;
        e.preventDefault();
        wd.pointerId = e.pointerId;
        wd.swiping = true;
        wd.swipeStart = { x, y };
        wd.swipeCur = { x, y };
        if (wdCanvas.setPointerCapture) { try { wdCanvas.setPointerCapture(e.pointerId); } catch (_) {} }
      }, { passive: false });

      wdCanvas.addEventListener('pointermove', (e) => {
        if (!wd.swiping || e.pointerId !== wd.pointerId) return;
        if (wd.phase !== 'playing') { wd.swiping = false; wd.pointerId = null; return; }
        e.preventDefault();
        const rect = wdCanvas.getBoundingClientRect();
        wd.swipeCur = { x: e.clientX - rect.left, y: e.clientY - rect.top };
      }, { passive: false });

      function wdEndSwipe(e, cancelled = false) {
        if (!wd.swiping || e.pointerId !== wd.pointerId) return;
        e.preventDefault();
        const dx = wd.swipeCur.x - wd.swipeStart.x;
        const dy = wd.swipeCur.y - wd.swipeStart.y;
        wd.swiping = false;
        wd.pointerId = null;
        if (!cancelled && dy < -26) wdLaunchCoin(dx, dy);
      }
      wdCanvas.addEventListener('pointerup', (e) => wdEndSwipe(e, false), { passive: false });
      wdCanvas.addEventListener('pointercancel', (e) => wdEndSwipe(e, true), { passive: false });

      // Lempar Ping Pong Menu & Overlay Bindings
      document.getElementById('btn-wdm-back').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); showView('hub'); });
      document.getElementById('btn-wdm-settings').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); openSettings('wadahMenu'); });
      document.getElementById('btn-wdm-continue').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startWadahMatch('level', meta.wdLevels.highestUnlocked); });
      document.getElementById('btn-wd-daily').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startWadahMatch('daily', 1); });
      document.getElementById('btn-wd-endless').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startWadahMatch('endless', 1); });

      document.getElementById('btn-wd-pause').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); openPauseMenu(); });
      document.getElementById('btn-wd-menu').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); openPauseMenu(); });
      document.getElementById('btn-wd-restart').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startWadahMatch(wd.mode, wd.level); });
      document.getElementById('btn-wd-intro-ok').addEventListener('click', () => {
        sound.unlock(); sound.playUiTap();
        settings.seenWdTutorial = true; saveSettings();
        document.getElementById('overlay-wd-intro').classList.add('hidden');
        wd.phase = 'playing';
      });
      document.getElementById('btn-wd-end-next').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startWadahMatch('level', wd.level + 1); });
      document.getElementById('btn-wd-end-replay').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startWadahMatch(wd.mode, wd.level); });
      document.getElementById('btn-wd-end-levels').addEventListener('click', () => {
        sound.unlock(); sound.playUiTap(); closeOverlays();
        wdActiveChapter = Math.floor((wd.level - 1) / 10);
        showView('wadahMenu');
      });
      document.getElementById('btn-wd-end-quit').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); closeOverlays(); showView('hub'); });
      window.addEventListener('resize', wdResize);
      window.addEventListener('orientationchange', () => setTimeout(wdResize, 120));


      
      Object.assign(window, { wd, wdView, wdRender, wdResize, wdUpdate, renderWadahMenu, startWadahMatch });
      if (window._gnMarkGameReady) window._gnMarkGameReady('wadah');
})();

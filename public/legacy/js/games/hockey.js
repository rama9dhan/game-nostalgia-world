(() => {
  'use strict';
/* =====================================================================
         9H. AIR HOCKEY ENGINE (Multi-Touch 2P + 50 Levels + Substepped Fast Physics)
         ===================================================================== */

      const HK_CHAPTERS = [
        { id: 0, nameId: 'Meja Pemula (1–10)', nameEn: 'Rookie Table (1–10)', start: 1, end: 10 },
        { id: 1, nameId: 'Arcade Neon (11–20)', nameEn: 'Neon Arcade (11–20)', start: 11, end: 20 },
        { id: 2, nameId: 'Speed Puck (21–30)', nameEn: 'Speed Puck (21–30)', start: 21, end: 30 },
        { id: 3, nameId: 'Pro Arena (31–40)', nameEn: 'Pro Arena (31–40)', start: 31, end: 40 },
        { id: 4, nameId: 'Champion (41–50)', nameEn: 'Champion (41–50)', start: 41, end: 50 }
      ];

      window.hkActiveChapter = window.hkActiveChapter || 0;
      let hkMenuTab = 'levels'; // 'levels' | 'free'

      function buildHockeyLevelSpec(lvl) { return applyDifficultyToSpec(_raw_buildHockeyLevelSpec(lvl)); }
      function _raw_buildHockeyLevelSpec(lvl) {
        const chap = Math.floor((lvl - 1) / 10);
        const winScore = lvl <= 20 ? 5 : 7;
        const aiSpeed = Math.min(540, 210 + (lvl - 1) * 6.8);
        const aiAggro = Math.min(0.95, 0.35 + (lvl - 1) * 0.013);
        const maxPuckSpd = Math.min(1080, 740 + chap * 75);
        const timeSec = Math.max(45, Math.round(80 - (lvl - 1) * 0.72));
        return { level: lvl, winScore, aiSpeed, aiAggro, maxPuckSpd, timeSec };
      }

      const hkCanvas = document.getElementById('hockey-canvas');
      const hkCtx = hkCanvas.getContext('2d', { alpha: false });
      const hkView = { w: 360, h: 640, dpr: 1, tbl: { x: 20, y: 74, w: 320, h: 520 }, goalW: 116 };

      const hk = {
        playMode: 'level', // 'level' | 'daily' | 'endless' | 'free'
        level: 1,
        mode: 'easy', // 'easy' | 'smart' | 'pvp'
        winScore: 5,
        streak: 0,
        spec: null,
        phase: 'playing', // 'playing' | 'goal_pause' | 'paused' | 'ended'
        phaseBeforePause: 'playing',
        s1: 0,
        s2: 0,
        pauseTimer: 0,
        goalFlash: 0,
        goalFlashColor: '#38bdf8',

        p1: { x: 180, y: 480, vx: 0, vy: 0, r: 26, pointerId: null, lastMoveT: 0 },
        p2: { x: 180, y: 160, vx: 0, vy: 0, r: 26, pointerId: null, lastMoveT: 0 },
        lastHitSfxT: 0,
        puck: { x: 180, y: 320, vx: 0, vy: 0, r: 16, trail: [] },

        particles: [],
        popTexts: [],
        time: 0
      };

      function hkModeLabel() {
        if (hk.mode === 'smart') return settings.lang === 'en' ? 'Pro Bot' : 'Bot Pro';
        if (hk.mode === 'pvp') return t('cgPvp');
        return t('cgEasy');
      }

      function hkComputeLayout() {
        const w = hkView.w;
        const h = hkView.h;
        const sb = gnSafeBounds('view-hockey', { minTop: 94, minBot: 58 });
        const topPad = sb.top + 4;
        const botPad = sb.bot + 4;
        const availW = Math.max(240, w - 24);
        const availH = Math.max(320, h - topPad - botPad);
        const tw = Math.min(availW, Math.min(430, availH * 0.68));
        const th = Math.min(availH, tw * 1.66);
        const tx = (w - tw) * 0.5;
        const ty = topPad + (availH - th) * 0.5;
        hkView.tbl = { x: tx, y: ty, w: tw, h: th };
        hkView.goalW = tw * 0.38;

        const mr = Math.max(20, Math.min(30, tw * 0.082));
        hk.p1.r = mr;
        hk.p2.r = mr;
        hk.puck.r = mr * 0.62;
      }

      function hkResize() {
        const w = Math.max(1, window.innerWidth);
        const h = Math.max(1, window.innerHeight);
        const dpr = getTargetDpr();
        hkView.w = w;
        hkView.h = h;
        hkView.dpr = dpr;
        hkCanvas.width = Math.round(w * dpr);
        hkCanvas.height = Math.round(h * dpr);
        hkComputeLayout();
      }

      function renderHockeyMenu() {
        document.getElementById('hk-bank-stars').textContent = String(getAvailableStars());
        document.getElementById('hkm-progress-title').textContent = `Level ${meta.hkLevels.highestUnlocked} / ${HK_TOTAL_LEVELS}`;
        document.getElementById('hkm-progress-stars').textContent = t('starsProgress')(getHockeyLevelStars(), HK_TOTAL_LEVELS * 3);
        document.getElementById('btn-hkm-continue').textContent = t('continueLvl')(meta.hkLevels.highestUnlocked);

        const done = isDailyDone('hockey');
        const db = document.getElementById('hk-daily-badge');
        db.textContent = done ? t('dailyDone') : '+3 ';
        db.classList.toggle('done', done);
        document.getElementById('hk-daily-sub').textContent = getTodayKey();

        document.getElementById('hk-endless-badge').textContent = `Streak ${meta.hkEndless.bestStreak}`;
        document.getElementById('hk-endless-sub').textContent =
          settings.lang === 'en' ? `Total ${meta.hkEndless.bestWins} wins` : `Total ${meta.hkEndless.bestWins} menang`;

        renderShopDots('hkm-theme-dots', HK_THEMES, 'hockey', settings.hkThemeId, 'hkThemeId', 'hkm-theme-name', renderHockeyMenu);

        document.getElementById('hk-tab-levels').classList.toggle('active', hkMenuTab === 'levels');
        document.getElementById('hk-tab-free').classList.toggle('active', hkMenuTab === 'free');
        document.getElementById('hk-panel-levels').classList.toggle('hidden', hkMenuTab !== 'levels');
        document.getElementById('hk-panel-free').classList.toggle('hidden', hkMenuTab !== 'free');

        const tabsEl = document.getElementById('hk-chapter-tabs');
        tabsEl.innerHTML = '';
        HK_CHAPTERS.forEach(ch => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `chapter-tab${hkActiveChapter === ch.id ? ' active' : ''}`;
          btn.textContent = settings.lang === 'en' ? ch.nameEn : ch.nameId;
          btn.addEventListener('click', () => { sound.unlock(); sound.playUiTap(); hkActiveChapter = ch.id; renderHockeyMenu(); });
          tabsEl.appendChild(btn);
        });

        const ch = HK_CHAPTERS[hkActiveChapter] || HK_CHAPTERS[0];
        const grid = document.getElementById('hk-level-grid');
        grid.innerHTML = '';
        for (let lvl = ch.start; lvl <= ch.end; lvl++) {
          const unlocked = !!settings.unlockAll || (lvl <= meta.hkLevels.highestUnlocked);
          const earned = Number(meta.hkLevels.stars[String(lvl)]) || 0;
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `lvl-btn${unlocked ? '' : ' locked'}${lvl === meta.hkLevels.highestUnlocked ? ' current' : ''}`;
          if (unlocked) {
            const starsHtml = [1, 2, 3].map(n => `<span class="${n <= earned ? 'on' : ''}"></span>`).join('');
            btn.innerHTML = `<span class="lvl-num">${lvl}</span><span class="lvl-stars">${starsHtml}</span>`;
            btn.addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startHockeyMatch('level', lvl); });
          } else {
            btn.innerHTML = `<span class="lvl-num">${lvl}</span><span class="lvl-lock"><svg class="ui-ico" style="width:12px;height:12px;" viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"></rect><path d="M8 11V7a4 4 0 0 1 8 0v4"></path></svg></span>`;
            btn.addEventListener('click', () => showToast(settings.lang === 'en' ? `Clear Level ${lvl - 1} to unlock!` : `Kelarin Level ${lvl - 1} dulu ya!`, 1500));
          }
          grid.appendChild(btn);
        }

        document.querySelectorAll('[data-hk-mode]').forEach(btn => {
          btn.classList.toggle('active', btn.getAttribute('data-hk-mode') === settings.hkMode);
        });
        document.querySelectorAll('[data-hk-goal]').forEach(btn => {
          btn.classList.toggle('active', Number(btn.getAttribute('data-hk-goal')) === Number(settings.hkGoal));
        });
      }

      function hkUpdateHud(bumpP1 = false, bumpP2 = false) {
        const e1 = document.getElementById('hk-p1-score');
        const e2 = document.getElementById('hk-p2-score');
        e1.textContent = String(hk.s1);
        e2.textContent = String(hk.s2);
        if (bumpP1) { e1.classList.remove('bump'); void e1.offsetWidth; e1.classList.add('bump'); }
        if (bumpP2) { e2.classList.remove('bump'); void e2.offsetWidth; e2.classList.add('bump'); }
        const _hkNames = (Array.isArray(window._hkPartyNames) && window._hkPartyNames.length >= 2) ? window._hkPartyNames : [t('cgP1Turn'), t('cgP2Turn')];
        document.getElementById('hk-lbl-p1').textContent = hk.mode === 'pvp' ? (_hkNames[0] || t('cgP1Turn')).slice(0, 12) : t('cgYou');
        document.getElementById('hk-lbl-p2').textContent = hk.mode === 'pvp' ? (_hkNames[1] || t('cgP2Turn')).slice(0, 12) : t('cgBot');
      }

      function hkResetServe(serveTo = 0) {
        const tb = hkView.tbl;
        const cx = tb.x + tb.w * 0.5;
        const cy = tb.y + tb.h * 0.5;
        hk.p1.x = cx; hk.p1.y = tb.y + tb.h * 0.80; hk.p1.vx = 0; hk.p1.vy = 0;
        hk.p2.x = cx; hk.p2.y = tb.y + tb.h * 0.20; hk.p2.vx = 0; hk.p2.vy = 0;
        hk.puck.x = cx;
        hk.puck.y = cy + (serveTo === 1 ? 36 : (serveTo === 2 ? -36 : 0));
        hk.puck.vx = (Math.random() - 0.5) * 40;
        hk.puck.vy = serveTo === 1 ? 60 : (serveTo === 2 ? -60 : 0);
        hk.puck.trail = [];
        hk.phase = 'playing';
      }

      function startHockeyMatch(playMode = 'level', lvl = 1, keepStreak = false) {
        closeOverlays();
        hk.playMode = playMode;
        if (!keepStreak) hk.streak = 0;
        hk.s1 = 0; hk.s2 = 0;
        hk.p1.pointerId = null; hk.p2.pointerId = null;
        hk.particles = []; hk.popTexts = [];
        hk.goalFlash = 0;

        if (playMode === 'level') {
          hk.level = Math.max(1, Math.min(HK_TOTAL_LEVELS, lvl));
          hk.spec = buildHockeyLevelSpec(hk.level);
          hk.mode = hk.level <= 15 ? 'easy' : 'smart';
          hk.winScore = hk.spec.winScore;
          document.getElementById('hk-hud-tag').textContent = `LVL ${hk.level}`;
        } else if (playMode === 'daily') {
          const dLvl = 15 + (getDailySeed(99) % 30);
          hk.level = dLvl;
          hk.spec = buildHockeyLevelSpec(dLvl);
          hk.mode = 'smart';
          hk.winScore = 5;
          document.getElementById('hk-hud-tag').textContent = 'DAILY';
        } else if (playMode === 'endless') {
          hk.level = Math.min(HK_TOTAL_LEVELS, 5 + hk.streak * 6);
          hk.spec = buildHockeyLevelSpec(hk.level);
          hk.mode = hk.streak < 1 ? 'easy' : 'smart';
          hk.winScore = 5;
          document.getElementById('hk-hud-tag').textContent = `STREAK ${hk.streak + 1}`;
        } else {
          hk.mode = settings.hkMode || 'easy';
          hk.winScore = Number(settings.hkGoal) === 7 ? 7 : 5;
          hk.spec = buildHockeyLevelSpec(hk.mode === 'smart' ? 32 : 8);
          hk.spec.winScore = hk.winScore;
          document.getElementById('hk-hud-tag').textContent = hk.mode === 'pvp' ? '2P' : 'FREE';
        }

        const th = HK_THEMES.find(x => x.id === settings.hkThemeId) || HK_THEMES[0];
        document.getElementById('hk-hud-dot').style.background = th.dotBg;
        const pill = document.getElementById('hk-hint-pill');
        pill.textContent = hk.mode === 'pvp' ? t('hkPvpHint') : t('hkHint');
        pill.classList.remove('fade');

        hk.timeSec = (playMode === 'level' && hk.spec) ? (hk.spec.timeSec || 65)
          : (playMode === 'daily' ? Math.max(48, Math.round(62 * getDiff().timeMult)) : 0);
        hk.timeLeft = hk.timeSec;
        hk.lastWholeSec = Math.ceil(hk.timeLeft);
        hk.timedOut = false;

        showView('hockey');
        if (hk.timeSec > 0) gnTimerShow(hk.timeLeft, 12); else gnTimerHide();
        hkResize();
        hkResetServe(0);
        hkUpdateHud(false, false);

        if (typeof gnCoachMaybeStart === 'function') gnCoachMaybeStart('hockey');
      }

      function hkSpawnSparks(x, y, col, count = 10) {
        for (let i = 0; i < count; i++) {
          const a = Math.random() * Math.PI * 2;
          const spd = 45 + Math.random() * 145;
          hk.particles.push({ x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, r: 2 + Math.random() * 3, color: col, life: 0, maxLife: 0.34 + Math.random() * 0.2 });
        }
      }

      function hkPlayHitSfx(spd, isWall) {
        const now = performance.now();
        if (now - (hk.lastHitSfxT || 0) < 40) return;
        hk.lastHitSfxT = now;
        sound.playPuckHit(spd, isWall);
      }

      function hkSpawnPop(x, y, text, color = '#ffe082') {
        hk.popTexts.push({ x, y, vy: -44, text, color, life: 0, maxLife: 0.9 });
      }

      function hkFinishMatch() {
        hk.phase = 'ended';
        gnTimerHide();
        const closeLoss = hk.playMode === 'level' && hk.s1 >= 1 && ((hk.s1 < hk.s2 && hk.s2 > 0 && hk.s1 >= hk.s2 * 0.8) || (hk.timedOut && hk.s1 === hk.s2));
        const isWin = hk.s1 > hk.s2 || closeLoss;
        const margin = closeLoss ? 0 : hk.s1 - hk.s2;
        const nextBtn = document.getElementById('btn-hk-end-next');
        nextBtn.style.display = 'none';

        let earned = 0;
        if (hk.playMode === 'level') {
          if (isWin) {
            const tf = hk.timeSec > 0 ? (hk.timeLeft / hk.timeSec) : 0;
            earned = 1;
            if (!closeLoss && (margin >= 2 || (!hk.timedOut && tf >= 0.18))) earned = 2;
            if (!closeLoss && (margin >= 3 || (!hk.timedOut && tf >= 0.38 && margin >= 2))) earned = 3;
            const prev = Number(meta.hkLevels.stars[String(hk.level)]) || 0;
            if (earned > prev) meta.hkLevels.stars[String(hk.level)] = earned;
            if (hk.level >= meta.hkLevels.highestUnlocked && hk.level < HK_TOTAL_LEVELS) {
              meta.hkLevels.highestUnlocked = hk.level + 1;
            }
            saveMeta();
            if (hk.level < HK_TOTAL_LEVELS) {
              nextBtn.style.display = '';
              nextBtn.textContent = `${t('nextLevel')} (${hk.level + 1})`;
            }
          }
          document.getElementById('hk-end-badge').textContent = `Level ${hk.level} • ${hk.winScore} Gol`;
        } else if (hk.playMode === 'daily') {
          if (isWin) { earned = 3; claimDailyBonus('hockey'); }
          document.getElementById('hk-end-badge').textContent = `${t('dailyTitle')} • ${getTodayKey()}`;
        } else if (hk.playMode === 'endless') {
          if (isWin) {
            hk.streak += 1;
            earned = 1;
            meta.bonusStars += 1;
            meta.hkEndless.bestWins += 1;
            if (hk.streak > meta.hkEndless.bestStreak) meta.hkEndless.bestStreak = hk.streak;
            saveMeta();
            nextBtn.style.display = '';
            nextBtn.textContent = settings.lang === 'en' ? `Next Match (Streak ${hk.streak + 1})` : `Lawan Berikutnya (Streak ${hk.streak + 1})`;
          }
          document.getElementById('hk-end-badge').textContent = `Endless • Streak ${hk.streak}`;
        } else {
          document.getElementById('hk-end-badge').textContent = `${hkModeLabel()} • ${hk.winScore} Gol`;
        }

        window.gnReportWin?.('hockey',!!(isWin)); sound.playEnd(isWin || hk.mode === 'pvp');
        const _hkEndNames = (Array.isArray(window._hkPartyNames) && window._hkPartyNames.length >= 2) ? window._hkPartyNames : [t('cgP1Turn'), t('cgP2Turn')];
        const _hkEndP1 = _hkEndNames[0] || t('cgP1Turn'), _hkEndP2 = _hkEndNames[1] || t('cgP2Turn');
        if (hk.mode === 'pvp') {
          document.getElementById('hk-end-title').textContent = isWin ? `${_hkEndP1} ${t('winTitle')}` : `${_hkEndP2} ${t('winTitle')}`;
          document.getElementById('hk-end-stars').style.display = 'none';
          document.getElementById('hk-end-sub').textContent = t('hkWinSub');
        } else {
          document.getElementById('hk-end-title').textContent = closeLoss ? (settings.lang === 'en' ? 'CLOSE ONE! CLEARED' : 'TIPIS! LULUS') : (isWin ? t('winTitle') : (settings.lang === 'en' ? 'DEFEAT' : 'KALAH'));
          document.getElementById('hk-end-stars').style.display = '';
          document.getElementById('hk-end-stars').innerHTML = [1, 2, 3].map(n => `<span class="${n <= earned ? 'on' : ''}"></span>`).join('');
          document.getElementById('hk-end-sub').textContent = isWin ? t('hkWinSub') : t('hkLoseSub');
        }
        document.getElementById('hk-end-lbl-p1').textContent = hk.mode === 'pvp' ? _hkEndP1 : t('cgYou');
        document.getElementById('hk-end-lbl-p2').textContent = hk.mode === 'pvp' ? _hkEndP2 : t('cgBot');
        document.getElementById('hk-end-p1').textContent = String(hk.s1);
        document.getElementById('hk-end-p2').textContent = String(hk.s2);
        document.getElementById('overlay-hk-end').classList.remove('hidden');
      }

      function hkUpdate(dt) {
        if (hk.phase === 'paused' || hk.phase === 'ended') { hk.p1.pointerId = null; hk.p2.pointerId = null; hk.p1.vx = 0; hk.p1.vy = 0; hk.p2.vx = 0; hk.p2.vy = 0; return; }
        hk.time += dt;
        if (hk.goalFlash > 0) hk.goalFlash = Math.max(0, hk.goalFlash - dt * 2.5);
        if (hk.timeSec > 0) {
          hk.timeLeft -= dt;
          const nw = gnTickBeep(hk.lastWholeSec, hk.timeLeft);
          if (nw !== hk.lastWholeSec) { hk.lastWholeSec = nw; gnTimerShow(hk.timeLeft, 12); }
          if (hk.timeLeft <= 0) {
            hk.timeLeft = 0; hk.timedOut = true; gnTimerShow(0, 12);
            hkFinishMatch();
            return;
          }
        }

        const tb = hkView.tbl;
        const midY = tb.y + tb.h * 0.5;
        const goalL = tb.x + (tb.w - hkView.goalW) * 0.5;
        const goalR = goalL + hkView.goalW;
        const th = HK_THEMES.find(x => x.id === settings.hkThemeId) || HK_THEMES[0];

        if (hk.phase === 'goal_pause') {
          hk.pauseTimer -= dt;
          if (hk.pauseTimer <= 0) {
            if (hk.s1 >= hk.winScore || hk.s2 >= hk.winScore) hkFinishMatch();
            else hkResetServe(hk.lastScorer === 1 ? 2 : 1);
          }
        } else {
          // Bot AI for Player 2 (when not PvP)
          if (hk.mode !== 'pvp') {
            const p2 = hk.p2;
            const pk = hk.puck;
            const prevX = p2.x, prevY = p2.y;
            let tx = tb.x + tb.w * 0.5;
            let ty = tb.y + tb.h * 0.16;

            // Predictive intercept X (accounting for side-wall bounce!)
            let predX = pk.x;
            if (pk.vy < -25) {
              const tToCrease = Math.min(0.65, Math.max(0, (p2.y - pk.y) / pk.vy));
              let rawX = pk.x + pk.vx * tToCrease;
              const minB = tb.x + pk.r + 4, maxB = tb.x + tb.w - pk.r - 4;
              if (rawX < minB) rawX = minB + (minB - rawX);
              else if (rawX > maxB) rawX = maxB - (rawX - maxB);
              predX = pk.x * (1 - hk.spec.aiAggro) + rawX * hk.spec.aiAggro;
            }
            if (pk.y < midY + 34) {
              // Attack & intercept puck cleanly!
              tx = predX;
              if (pk.y > p2.y - 4) {
                ty = Math.min(midY - p2.r - 3, pk.y - p2.r * 0.25);
              } else {
                // Side-step around behind puck to clear without own-goal!
                tx = pk.x + (pk.x > tb.x + tb.w * 0.5 ? -p2.r * 1.95 : p2.r * 1.95);
                ty = Math.max(tb.y + p2.r + 8, pk.y - p2.r * 1.5);
              }
            } else {
              // Track predicted shot line in goal crease!
              const creaseBase = tb.x + tb.w * 0.5;
              tx = creaseBase + (predX - creaseBase) * (0.55 + hk.spec.aiAggro * 0.38);
              ty = tb.y + tb.h * 0.135;
            }

            const dx = tx - p2.x, dy = ty - p2.y;
            const dist = Math.hypot(dx, dy) || 1;
            const maxStep = hk.spec.aiSpeed * dt;
            if (dist <= maxStep) { p2.x = tx; p2.y = ty; }
            else { p2.x += (dx / dist) * maxStep; p2.y += (dy / dist) * maxStep; }

            p2.x = Math.max(tb.x + p2.r + 4, Math.min(tb.x + tb.w - p2.r - 4, p2.x));
            p2.y = Math.max(tb.y + p2.r + 4, Math.min(midY - p2.r - 2, p2.y));
            p2.vx = (p2.x - prevX) / Math.max(0.001, dt);
            p2.vy = (p2.y - prevY) / Math.max(0.001, dt);
          }

          // Substepped Puck Physics (zero tunneling!)
          const substeps = 6;
          const subDt = dt / substeps;
          const pk = hk.puck;

          for (let step = 0; step < substeps; step++) {
            pk.x += pk.vx * subDt;
            pk.y += pk.vy * subDt;
            pk.vx *= Math.pow(0.996, subDt * 60);
            pk.vy *= Math.pow(0.996, subDt * 60);

            // Side Wall Bounces
            if (pk.x - pk.r < tb.x + 4) {
              pk.x = tb.x + 4 + pk.r;
              pk.vx = Math.abs(pk.vx) * 0.94;
              hkPlayHitSfx(Math.hypot(pk.vx, pk.vy), true);
              hkSpawnSparks(pk.x - pk.r, pk.y, th.line, 6);
            } else if (pk.x + pk.r > tb.x + tb.w - 4) {
              pk.x = tb.x + tb.w - 4 - pk.r;
              pk.vx = -Math.abs(pk.vx) * 0.94;
              hkPlayHitSfx(Math.hypot(pk.vx, pk.vy), true);
              hkSpawnSparks(pk.x + pk.r, pk.y, th.line, 6);
            }

            // Top & Bottom Walls + Goal Slots!
            const inGoalMouth = pk.x > goalL + pk.r * 0.35 && pk.x < goalR - pk.r * 0.35;
            if (pk.y - pk.r < tb.y + 4) {
              if (inGoalMouth) {
                if (pk.y < tb.y - pk.r) {
                  // Player 1 SCORED!
                  hk.s1 += 1; hk.lastScorer = 1;
                  hk.phase = 'goal_pause'; hk.pauseTimer = 0.9;
                  hk.goalFlash = 1.0; hk.goalFlashColor = th.p1;
                  sound.playGoalHorn();
                  doVibrate([15, 22, 18]);
                  hkSpawnSparks(pk.x, tb.y + 6, th.p1, 20);
                  hkSpawnPop(tb.x + tb.w * 0.5, midY, hk.mode === 'pvp' ? 'P1 GOOOL! ' : 'GOOOL! ', th.p1);
                  gnClimax({ x: pk.x, y: tb.y + 26, text: hk.mode === 'pvp' ? 'P1 GOOOL!!' : 'GOOOL!!', color: th.p1 || '#38bdf8', hitStop: 0.062, shake: 7.2, ringR: 92, sparks: 18, size: 29 });
                  if (window.MangaFX) window.MangaFX.banner('hockey', hk.mode === 'pvp' ? 'P1 GOOOL!!' : 'GOOOL!!', 'SMASH!', { icon: 'puck', color: '#ff2e3b', dur: 0.82 });
                  hkUpdateHud(true, false);
                  break;
                }
              } else {
                pk.y = tb.y + 4 + pk.r;
                pk.vy = Math.abs(pk.vy) * 0.94;
                hkPlayHitSfx(Math.hypot(pk.vx, pk.vy), true);
                hkSpawnSparks(pk.x, pk.y - pk.r, th.line, 6);
              }
            } else if (pk.y + pk.r > tb.y + tb.h - 4) {
              if (inGoalMouth) {
                if (pk.y > tb.y + tb.h + pk.r) {
                  // Player 2 / Bot SCORED!
                  hk.s2 += 1; hk.lastScorer = 2;
                  hk.phase = 'goal_pause'; hk.pauseTimer = 0.9;
                  hk.goalFlash = 1.0; hk.goalFlashColor = th.p2;
                  sound.playGoalHorn();
                  doVibrate([18, 24, 18]);
                  hkSpawnSparks(pk.x, tb.y + tb.h - 6, th.p2, 20);
                  hkSpawnPop(tb.x + tb.w * 0.5, midY, hk.mode === 'pvp' ? 'P2 GOOOL! ' : 'KEBOBOLAN!', th.p2);
                  gnClimax({ x: pk.x, y: tb.y + tb.h - 26, text: hk.mode === 'pvp' ? 'P2 GOOOL!!' : 'GOL LAWAN!', color: th.p2 || '#ff4d6d', hitStop: 0.056, shake: 6.5, ringR: 84, sparks: 16, size: 26 });
                  if (window.MangaFX) window.MangaFX.banner('hockey', hk.mode === 'pvp' ? 'P2 GOOOL!!' : 'GOL LAWAN!', 'CLASH!', { icon: 'puck', color: '#ff2e3b', dur: 0.78 });
                  hkUpdateHud(false, true);
                  break;
                }
              } else {
                pk.y = tb.y + tb.h - 4 - pk.r;
                pk.vy = -Math.abs(pk.vy) * 0.94;
                hkPlayHitSfx(Math.hypot(pk.vx, pk.vy), true);
                hkSpawnSparks(pk.x, pk.y + pk.r, th.line, 6);
              }
            }

            // Mallet Collisions (P1 & P2)
            for (const mal of [hk.p1, hk.p2]) {
              const dx = pk.x - mal.x;
              const dy = pk.y - mal.y;
              const minD = pk.r + mal.r;
              const dSq = dx * dx + dy * dy;
              if (dSq < minD * minD) {
                const d = Math.sqrt(dSq) || 0.001;
                const nx = dx / d, ny = dy / d;
                pk.x = mal.x + nx * (minD + 0.5);
                pk.y = mal.y + ny * (minD + 0.5);
                pk.x = Math.max(tb.x + 4 + pk.r, Math.min(tb.x + tb.w - 4 - pk.r, pk.x));
                const inMouthAfter = pk.x > goalL + pk.r * 0.35 && pk.x < goalR - pk.r * 0.35;
                if (!inMouthAfter) {
                  pk.y = Math.max(tb.y + 4 + pk.r, Math.min(tb.y + tb.h - 4 - pk.r, pk.y));
                }

                const rvx = pk.vx - mal.vx;
                const rvy = pk.vy - mal.vy;
                const vn = rvx * nx + rvy * ny;
                if (vn < 0) {
                  const bounce = 1.02;
                  pk.vx -= (1 + bounce) * vn * nx;
                  pk.vy -= (1 + bounce) * vn * ny;
                  pk.vx += mal.vx * 0.32;
                  pk.vy += mal.vy * 0.32;

                  const spd = Math.hypot(pk.vx, pk.vy);
                  const cap = hk.spec.maxPuckSpd;
                  if (spd > cap) { pk.vx = (pk.vx / spd) * cap; pk.vy = (pk.vy / spd) * cap; }
                  else if (spd < 160) { pk.vx += nx * 120; pk.vy += ny * 120; }

                  hkPlayHitSfx(spd, false);
                  hkSpawnSparks(mal.x + nx * mal.r, mal.y + ny * mal.r, th.puck, spd > 600 ? 12 : 6);
                  if (spd > 520) doVibrate(10);
                }
              }
            }
          }

          // Decay mallet velocities softly for touch idle
          hk.p1.vx *= Math.pow(0.7, dt * 60);
          hk.p1.vy *= Math.pow(0.7, dt * 60);
          if (hk.mode === 'pvp') {
            hk.p2.vx *= Math.pow(0.7, dt * 60);
            hk.p2.vy *= Math.pow(0.7, dt * 60);
          }

          // Puck trail
          const pSpd = Math.hypot(pk.vx, pk.vy);
          if (pSpd > 220) {
            pk.trail.push({ x: pk.x, y: pk.y, r: pk.r, life: 0.16 });
          }
        }

        for (let i = hk.puck.trail.length - 1; i >= 0; i--) {
          hk.puck.trail[i].life -= dt;
          if (hk.puck.trail[i].life <= 0) hk.puck.trail.splice(i, 1);
        }
        for (let i = hk.particles.length - 1; i >= 0; i--) {
          const p = hk.particles[i];
          p.life += dt;
          if (p.life >= p.maxLife) { hk.particles.splice(i, 1); continue; }
          p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= Math.pow(0.92, dt * 60); p.vy *= Math.pow(0.92, dt * 60);
        }
        for (let i = hk.popTexts.length - 1; i >= 0; i--) {
          const ft = hk.popTexts[i];
          ft.life += dt;
          if (ft.life >= ft.maxLife) { hk.popTexts.splice(i, 1); continue; }
          ft.y += ft.vy * dt; ft.vy *= Math.pow(0.95, dt * 60);
        }
      }

      function hkDrawMallet(c, mal, col, isTop = false) {
        c.save();
        c.translate(mal.x, mal.y);
        c.fillStyle = 'rgba(0,0,0,0.34)';
        c.beginPath(); c.arc(2, 4, mal.r * 1.04, 0, Math.PI * 2); c.fill();

        if (window.GN_NB && window.GN_NB.img('tbl_pieces')) {
          const mIdx = isTop ? 5 : 4;
          const d = mal.r * 2.28;
          window.GN_NB.drawCell(c, 'tbl_pieces', 4, 2, mIdx, -d * 0.5, -d * 0.5, d, d);
          c.restore();
          return;
        }
        c.save();
        c.shadowColor = col;
        c.shadowBlur = 12;
        c.fillStyle = col;
        c.beginPath(); c.arc(0, 0, mal.r, 0, Math.PI * 2); c.fill();
        c.restore();

        c.strokeStyle = 'rgba(255, 255, 255, 0.85)';
        c.lineWidth = 3;
        c.beginPath(); c.arc(0, 0, mal.r * 0.82, 0, Math.PI * 2); c.stroke();

        // Raised center grip knob
        const kg = c.createRadialGradient(-3, -3, 1, 0, 0, mal.r * 0.44);
        kg.addColorStop(0, '#ffffff');
        kg.addColorStop(0.5, col);
        kg.addColorStop(1, 'rgba(0,0,0,0.5)');
        c.fillStyle = kg;
        c.beginPath(); c.arc(0, 0, mal.r * 0.44, 0, Math.PI * 2); c.fill();
        c.restore();
      }

      function hkRender() {
        const c = hkCtx;
        const w = hkView.w;
        const h = hkView.h;
        c.setTransform(hkView.dpr, 0, 0, hkView.dpr, 0, 0);

        const tb = hkView.tbl;
        const th = HK_THEMES.find(x => x.id === settings.hkThemeId) || HK_THEMES[0];
        const cx = tb.x + tb.w * 0.5;
        const cy = tb.y + tb.h * 0.5;
        const goalL = cx - hkView.goalW * 0.5;
        const goalR = cx + hkView.goalW * 0.5;

        // 1) Timezone Arcade Floor Backdrop (default) or Equipped Theme
        const hkBgId = typeof gnGetActiveBgId === 'function' ? gnGetActiveBgId('hockey') : 'arcade';
        if (hkBgId === 'arcade' && window.GN_NB && window.GN_NB.drawCover(c, 'hk_bg', w, h, 1)) {
          // Timezone arcade carpet & cabinets
        } else if (typeof gnDrawIndonesianBg === 'function') {
          gnDrawIndonesianBg(c, w, h, hkBgId, hk.time);
        } else {
          c.fillStyle = '#090d1a';
          c.fillRect(0, 0, w, h);
        }

        const railW = Math.max(10, Math.min(16, tb.w * 0.042));
        const cabDepth = Math.max(12, railW * 1.15);
        const outerX = tb.x - railW;
        const outerY = tb.y - railW;
        const outerW = tb.w + railW * 2;
        const outerH = tb.h + railW * 2;

        // 2) 3D Arcade Cabinet Apron & Floor Shadow
        c.save();
        c.fillStyle = 'rgba(0, 0, 0, 0.52)';
        c.beginPath();
        c.roundRect(outerX + 3, outerY + cabDepth + 5, outerW, outerH, 16);
        c.fill();

        const cabGrad = c.createLinearGradient(outerX, outerY + outerH, outerX, outerY + outerH + cabDepth);
        cabGrad.addColorStop(0, th.railA || '#334155');
        cabGrad.addColorStop(1, th.railB || '#0f172a');
        c.fillStyle = cabGrad;
        c.beginPath();
        c.roundRect(outerX, outerY + 6, outerW, outerH + cabDepth - 6, 15);
        c.fill();

        // 3) 3D Brushed Metallic / Wooden Outer Rails
        const railGrad = c.createLinearGradient(outerX, outerY, outerX + outerW, outerY + outerH);
        railGrad.addColorStop(0, th.railA || '#334155');
        railGrad.addColorStop(0.5, th.railB || '#0f172a');
        railGrad.addColorStop(1, th.railA || '#334155');
        c.fillStyle = railGrad;
        c.beginPath();
        c.roundRect(outerX, outerY, outerW, outerH, 14);
        c.fill();
        c.strokeStyle = 'rgba(255, 255, 255, 0.24)';
        c.lineWidth = 1.6;
        c.stroke();

        // Inner recessed rail wall shadow around the rink
        c.fillStyle = 'rgba(0, 0, 0, 0.45)';
        c.beginPath();
        c.roundRect(tb.x - 3, tb.y - 3, tb.w + 6, tb.h + 6, 6);
        c.fill();
        c.restore();

        // 4) Backlit 3D Polycarbonate Rink Surface
        const surfGrad = c.createRadialGradient(cx, cy, 18, cx, cy, Math.max(tb.w, tb.h) * 0.68);
        surfGrad.addColorStop(0, th.table);
        surfGrad.addColorStop(1, th.tableB || th.table);
        c.fillStyle = surfGrad;
        c.fillRect(tb.x, tb.y, tb.w, tb.h);

        // Micro air-jet perforation grid
        const isLightSurf = (th.id === 'ice' || th.id === 'wood' || th.id === 'merdeka');
        c.fillStyle = isLightSurf ? 'rgba(15, 23, 42, 0.08)' : 'rgba(255, 255, 255, 0.065)';
        for (let y = tb.y + 18; y < tb.y + tb.h - 12; y += 22) {
          for (let x = tb.x + 18; x < tb.x + tb.w - 12; x += 22) {
            c.beginPath(); c.arc(x, y, 1.3, 0, Math.PI * 2); c.fill();
          }
        }

        // Center Line, Face-Off Circle & Goal Creases
        c.strokeStyle = th.center;
        c.lineWidth = 3;
        c.beginPath(); c.moveTo(tb.x + 4, cy); c.lineTo(tb.x + tb.w - 4, cy); c.stroke();

        c.strokeStyle = th.line;
        c.lineWidth = 2.5;
        c.beginPath(); c.arc(cx, cy, tb.w * 0.16, 0, Math.PI * 2); c.stroke();
        c.beginPath(); c.arc(cx, tb.y + 4, hkView.goalW * 0.52, 0, Math.PI); c.stroke();
        c.beginPath(); c.arc(cx, tb.y + tb.h - 4, hkView.goalW * 0.52, Math.PI, Math.PI * 2); c.stroke();

        // Overhead arena glass reflection sheen across playfield
        c.save();
        const glSheen = c.createLinearGradient(tb.x, tb.y, tb.x + tb.w, tb.y + tb.h * 0.55);
        glSheen.addColorStop(0, 'rgba(255, 255, 255, 0.13)');
        glSheen.addColorStop(0.45, 'rgba(255, 255, 255, 0.02)');
        glSheen.addColorStop(1, 'rgba(255, 255, 255, 0)');
        c.fillStyle = glSheen;
        c.fillRect(tb.x, tb.y, tb.w, tb.h);
        c.restore();

        // 5) Neon Inner Bumper Trim + 4 Corner Bumper Caps with Rivets
        c.save();
        c.shadowColor = hk.goalFlash > 0.1 ? hk.goalFlashColor : th.border;
        c.shadowBlur = 12 + hk.goalFlash * 16;
        c.strokeStyle = hk.goalFlash > 0.1 ? hk.goalFlashColor : th.border;
        c.lineWidth = 4;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(goalL, tb.y + 2); c.lineTo(tb.x + 2, tb.y + 2); c.lineTo(tb.x + 2, tb.y + tb.h - 2); c.lineTo(goalL, tb.y + tb.h - 2);
        c.moveTo(goalR, tb.y + 2); c.lineTo(tb.x + tb.w - 2, tb.y + 2); c.lineTo(tb.x + tb.w - 2, tb.y + tb.h - 2); c.lineTo(goalR, tb.y + tb.h - 2);
        c.stroke();
        c.restore();

        // 4 Metallic Corner Caps
        const capSz = railW + 5;
        [[outerX, outerY], [outerX + outerW - capSz, outerY], [outerX, outerY + outerH - capSz], [outerX + outerW - capSz, outerY + outerH - capSz]].forEach(([kx, ky]) => {
          c.fillStyle = th.cap || '#1e293b';
          c.beginPath(); c.roundRect(kx, ky, capSz, capSz, 7); c.fill();
          c.strokeStyle = 'rgba(255,255,255,0.28)'; c.lineWidth = 1.2; c.stroke();
          c.fillStyle = 'rgba(255,255,255,0.55)';
          c.beginPath(); c.arc(kx + capSz * 0.5, ky + capSz * 0.5, 2, 0, Math.PI * 2); c.fill();
        });

        // 6) Recessed 3D Goal Hoods & Glowing Goal Slots
        // Top Goal (Bot / P2)
        c.fillStyle = '#05070d';
        c.beginPath(); c.roundRect(goalL, outerY + 1, hkView.goalW, railW + 4, 4); c.fill();
        c.fillStyle = th.p2;
        c.fillRect(goalL + 3, tb.y - 3, hkView.goalW - 6, 5);
        // Bottom Goal (Player 1)
        c.fillStyle = '#05070d';
        c.beginPath(); c.roundRect(goalL, tb.y + tb.h - 2, hkView.goalW, railW + 4, 4); c.fill();
        c.fillStyle = th.p1;
        c.fillRect(goalL + 3, tb.y + tb.h - 2, hkView.goalW - 6, 5);

        // Puck Trail
        for (const tr of hk.puck.trail) {
          c.save();
          c.globalAlpha = Math.max(0, (tr.life / 0.16) * 0.42);
          c.fillStyle = th.puck;
          c.beginPath(); c.arc(tr.x, tr.y, tr.r * 0.85, 0, Math.PI * 2); c.fill();
          c.restore();
        }

        // 7) 3D Beveled Puck
        if (hk.phase !== 'goal_pause') {
          const pk = hk.puck;
          c.save();
          // Ground shadow
          c.fillStyle = 'rgba(0, 0, 0, 0.38)';
          c.beginPath(); c.arc(pk.x + 2, pk.y + 4, pk.r * 1.04, 0, Math.PI * 2); c.fill();
          // 3D puck edge thickness
          c.fillStyle = 'rgba(0, 0, 0, 0.55)';
          c.beginPath(); c.arc(pk.x, pk.y + 3, pk.r, 0, Math.PI * 2); c.fill();
          // Top beveled disc
          const pg = c.createRadialGradient(pk.x - pk.r * 0.3, pk.y - pk.r * 0.32, 2, pk.x, pk.y, pk.r);
          pg.addColorStop(0, '#ffffff');
          pg.addColorStop(0.45, th.puck);
          pg.addColorStop(1, 'rgba(0, 0, 0, 0.45)');
          c.fillStyle = pg;
          c.beginPath(); c.arc(pk.x, pk.y, pk.r, 0, Math.PI * 2); c.fill();
          c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 1.6; c.stroke();
          c.beginPath(); c.arc(pk.x, pk.y, pk.r * 0.64, 0, Math.PI * 2);
          c.strokeStyle = 'rgba(0,0,0,0.22)'; c.lineWidth = 1.2; c.stroke();
          c.restore();
        }

        // Mallets
        hkDrawMallet(c, hk.p2, th.p2, true);
        hkDrawMallet(c, hk.p1, th.p1, false);

        // Sparks & Popups
        for (const p of hk.particles) {
          const t0 = p.life / p.maxLife;
          c.save(); c.globalAlpha = Math.max(0, 1 - t0); c.fillStyle = p.color;
          c.beginPath(); c.arc(p.x, p.y, p.r, 0, Math.PI * 2); c.fill(); c.restore();
        }
        for (const ft of hk.popTexts) {
          gnDrawComicPop(c, ft.x, ft.y, ft.text, ft.color || '#ffe082', ft.life / Math.max(0.01, ft.maxLife), { size: 25 });
        }
      }

      // Multi-Touch Mallet Controls (Supports simultaneous 2 Players on 1 screen!)
      function hkMoveMalletTo(mal, x, y, isBottom, isDown = false) {
        const tb = hkView.tbl;
        const midY = tb.y + tb.h * 0.5;
        const nx = Math.max(tb.x + mal.r + 4, Math.min(tb.x + tb.w - mal.r - 4, x));
        const ny = isBottom
          ? Math.max(midY + mal.r + 2, Math.min(tb.y + tb.h - mal.r - 4, y))
          : Math.max(tb.y + mal.r + 4, Math.min(midY - mal.r - 2, y));
        const now = performance.now();
        if (isDown) {
          mal.vx = 0;
          mal.vy = 0;
        } else {
          const dtMove = Math.max(0.008, Math.min(0.05, (now - (mal.lastMoveT || now)) / 1000));
          mal.vx = Math.max(-1400, Math.min(1400, (nx - mal.x) / dtMove));
          mal.vy = Math.max(-1400, Math.min(1400, (ny - mal.y) / dtMove));
        }
        mal.lastMoveT = now;
        mal.x = nx;
        mal.y = ny;
      }

      hkCanvas.addEventListener('pointerdown', (e) => {
        sound.unlock();
        if (activeView !== 'hockey' || (hk.phase !== 'playing' && hk.phase !== 'goal_pause')) return;
        const rect = hkCanvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const midY = hkView.tbl.y + hkView.tbl.h * 0.5;

        document.getElementById('hk-hint-pill').classList.add('fade');

        if (hk.mode === 'pvp' && y < midY) {
          if (hk.p2.pointerId === null) {
            e.preventDefault();
            hk.p2.pointerId = e.pointerId;
            hkMoveMalletTo(hk.p2, x, y, false, true);
            if (hkCanvas.setPointerCapture) { try { hkCanvas.setPointerCapture(e.pointerId); } catch (_) {} }
          }
        } else if (hk.p1.pointerId === null) {
          e.preventDefault();
          hk.p1.pointerId = e.pointerId;
          hkMoveMalletTo(hk.p1, x, y, true, true);
          if (hkCanvas.setPointerCapture) { try { hkCanvas.setPointerCapture(e.pointerId); } catch (_) {} }
        }
      }, { passive: false });

      hkCanvas.addEventListener('pointermove', (e) => {
        if (activeView !== 'hockey' || (hk.phase !== 'playing' && hk.phase !== 'goal_pause')) return;
        const rect = hkCanvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        if (e.pointerId === hk.p1.pointerId) {
          e.preventDefault();
          hkMoveMalletTo(hk.p1, x, y, true);
        } else if (hk.mode === 'pvp' && e.pointerId === hk.p2.pointerId) {
          e.preventDefault();
          hkMoveMalletTo(hk.p2, x, y, false);
        }
      }, { passive: false });

      function hkReleasePtr(e) {
        if (e.pointerId === hk.p1.pointerId) { hk.p1.pointerId = null; hk.p1.vx = 0; hk.p1.vy = 0; }
        if (e.pointerId === hk.p2.pointerId) { hk.p2.pointerId = null; hk.p2.vx = 0; hk.p2.vy = 0; }
      }
      hkCanvas.addEventListener('pointerup', hkReleasePtr);
      hkCanvas.addEventListener('pointercancel', hkReleasePtr);

      // Air Hockey Menu & Overlay Bindings
      document.getElementById('btn-hkm-back').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); showView('hub'); });
      document.getElementById('btn-hkm-settings').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); openSettings('hockeyMenu'); });
      document.getElementById('btn-hkm-continue').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startHockeyMatch('level', meta.hkLevels.highestUnlocked); });
      document.getElementById('btn-hk-daily').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startHockeyMatch('daily', 1); });
      document.getElementById('btn-hk-endless').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startHockeyMatch('endless', 1, false); });
      document.getElementById('hk-tab-levels').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); hkMenuTab = 'levels'; renderHockeyMenu(); });
      document.getElementById('hk-tab-free').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); hkMenuTab = 'free'; renderHockeyMenu(); });

      document.querySelectorAll('[data-hk-mode]').forEach(btn => {
        btn.addEventListener('click', () => {
          sound.unlock(); sound.playUiTap();
          settings.hkMode = btn.getAttribute('data-hk-mode');
          saveSettings();
          renderHockeyMenu();
        });
      });
      document.querySelectorAll('[data-hk-goal]').forEach(btn => {
        btn.addEventListener('click', () => {
          sound.unlock(); sound.playUiTap();
          settings.hkGoal = Number(btn.getAttribute('data-hk-goal'));
          saveSettings();
          renderHockeyMenu();
        });
      });
      document.getElementById('btn-hkm-start').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); if (settings.hkMode === 'pvp') openPartyPicker('hockey'); else startHockeyMatch('free', 1); });

      document.getElementById('btn-hk-pause').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); hk.p1.pointerId = null; hk.p2.pointerId = null; openPauseMenu(); });
      document.getElementById('btn-hk-menu').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); hk.p1.pointerId = null; hk.p2.pointerId = null; openPauseMenu(); });
      document.getElementById('btn-hk-restart').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startHockeyMatch(hk.playMode, hk.level, false); });
      document.getElementById('btn-hk-intro-ok').addEventListener('click', () => {
        sound.unlock(); sound.playUiTap();
        settings.seenHkTutorial = true; saveSettings();
        document.getElementById('overlay-hk-intro').classList.add('hidden');
        hk.phase = 'playing';
      });
      document.getElementById('btn-hk-end-next').addEventListener('click', () => {
        sound.unlock(); sound.playUiTap();
        if (hk.playMode === 'endless') startHockeyMatch('endless', 1, true);
        else startHockeyMatch('level', hk.level + 1);
      });
      document.getElementById('btn-hk-end-replay').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startHockeyMatch(hk.playMode, hk.level, false); });
      document.getElementById('btn-hk-end-levels').addEventListener('click', () => {
        sound.unlock(); sound.playUiTap(); closeOverlays();
        hkActiveChapter = Math.floor((hk.level - 1) / 10);
        showView('hockeyMenu');
      });
      document.getElementById('btn-hk-end-quit').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); closeOverlays(); showView('hub'); });
      window.addEventListener('resize', hkResize);
      window.addEventListener('orientationchange', () => setTimeout(hkResize, 120));


      
      Object.assign(window, { hk, hkView, hkModeLabel, hkRender, hkResize, hkUpdate, renderHockeyMenu, startHockeyMatch });
      if (window._gnMarkGameReady) window._gnMarkGameReady('hockey');
})();

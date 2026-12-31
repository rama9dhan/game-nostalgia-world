(() => {
  'use strict';
/* =====================================================================
         9E. PUKUL BINATANG ENGINE (Wacky Gator Arcade Arcade: 50 Levels + Daily + Endless)
         ===================================================================== */

      const BY_CHAPTERS = [
        { id: 0, nameId: 'Hutan Pemula (1–10)', nameEn: 'Forest Rookie (1–10)', start: 1, end: 10, led: '#f5b822' },
        { id: 1, nameId: 'Arcade Mal (11–20)', nameEn: 'Arcade Mall (11–20)', start: 11, end: 20, led: '#4df0ff' },
        { id: 2, nameId: 'Binatang Berhelm (21–30)', nameEn: 'Armored Critters (21–30)', start: 21, end: 30, led: '#ffbe3d' },
        { id: 3, nameId: 'Hutan Ribut (31–40)', nameEn: 'Forest Frenzy (31–40)', start: 31, end: 40, led: '#ff5c8a' },
        { id: 4, nameId: 'Raja Hutan (41–50)', nameEn: 'Jungle King (41–50)', start: 41, end: 50, led: '#c575ff' }
      ];

      window.byActiveChapter = window.byActiveChapter || 0;

      function buildBuayaLevelSpec(lvl) { return applyDifficultyToSpec(_raw_buildBuayaLevelSpec(lvl)); }
      function _raw_buildBuayaLevelSpec(lvl) {
        const chap = Math.floor((lvl - 1) / 10);
        const timeSec = Math.max(28, 36 - Math.floor(chap * 1.4) + (lvl % 5 === 0 ? 4 : 0));
        const target = 90 + Math.floor((lvl - 1) * 9.5);
        const spawnInterval = Math.max(0.36, 0.92 - (lvl - 1) * 0.011);
        const holdTime = Math.max(0.62, 1.38 - (lvl - 1) * 0.015);
        const maxActive = lvl < 8 ? 2 : (lvl < 25 ? 3 : 4);
        const bombChance = lvl < 8 ? 0 : Math.min(0.2, 0.08 + (lvl - 8) * 0.003);
        const helmetChance = lvl < 11 ? 0 : Math.min(0.32, 0.12 + (lvl - 11) * 0.005);
        const goldChance = 0.14;
        return {
          level: lvl,
          timeSec,
          target,
          star2: Math.ceil(target * 1.25),
          star3: Math.ceil(target * 1.5),
          spawnInterval,
          holdTime,
          maxActive,
          bombChance,
          helmetChance,
          goldChance,
          ledColor: BY_CHAPTERS[chap % BY_CHAPTERS.length].led
        };
      }

      const byCanvas = document.getElementById('buaya-canvas');
      const byCtx = byCanvas.getContext('2d', { alpha: false });
      const byView = { w: 360, h: 640, dpr: 1, slots: [], cabRect: null };

      const by = {
        mode: 'level', // 'level' | 'daily' | 'endless'
        level: 1,
        spec: null,
        phase: 'playing',
        phaseBeforePause: 'playing',
        score: 0,
        target: 100,
        stage: 1,
        stageTarget: 140,
        timeLeft: 35,
        lastWholeSec: 35,
        combo: 0,
        spawnTimer: 0.45,
        gators: [], // 5 tunnel gators
        swings: [], // animated mallet swings
        particles: [],
        popTexts: [],
        shakeTime: 0,
        shakeAmp: 0,
        ledFlash: 0,
        time: 0
      };

      function byComputeLayout() {
        const w = byView.w;
        const h = byView.h;
        const sb = gnSafeBounds('view-buaya', { minTop: 92, minBot: 54 });
        const availH = Math.max(260, h - sb.top - sb.bot - 8);
        const cabW = Math.min(w - 16, 446);
        const cabH = Math.min(availH, 596);
        const cabX = (w - cabW) * 0.5;
        const cabY = sb.top + (availH - cabH) * 0.5;
        byView.cabRect = { x: cabX, y: cabY, w: cabW, h: cabH };

        // Iconic 2-1-2 quincunx layout matching the hand-drawn Pukul Binatang arcade table!
        const deckTop = cabY + 78;
        const deckH = cabH - 94;
        const r = Math.min(cabW * 0.148, deckH * 0.142);
        const row1Y = deckTop + deckH * 0.22;
        const row2Y = deckTop + deckH * 0.52;
        const row3Y = deckTop + deckH * 0.81;

        byView.slots = [
          { x: cabX + cabW * 0.265, y: row1Y, r, pose: 0 },
          { x: cabX + cabW * 0.735, y: row1Y, r, pose: 1 },
          { x: cabX + cabW * 0.500, y: row2Y, r, pose: 2 },
          { x: cabX + cabW * 0.265, y: row3Y, r, pose: 1 },
          { x: cabX + cabW * 0.735, y: row3Y, r, pose: 0 }
        ];
      }

      function byResize() {
        const w = Math.max(1, window.innerWidth);
        const h = Math.max(1, window.innerHeight);
        const dpr = getTargetDpr();
        byView.w = w;
        byView.h = h;
        byView.dpr = dpr;
        byCanvas.width = Math.round(w * dpr);
        byCanvas.height = Math.round(h * dpr);
        byComputeLayout();
      }

      function renderBuayaMenu() {
        document.getElementById('by-bank-stars').textContent = String(getAvailableStars());
        document.getElementById('bym-progress-title').textContent = `Level ${meta.byLevels.highestUnlocked} / ${BY_TOTAL_LEVELS}`;
        document.getElementById('bym-progress-stars').textContent = t('starsProgress')(getBuayaLevelStars(), BY_TOTAL_LEVELS * 3);
        document.getElementById('btn-bym-continue').textContent = t('continueLvl')(meta.byLevels.highestUnlocked);

        const done = isDailyDone('buaya');
        const db = document.getElementById('by-daily-badge');
        db.textContent = done ? t('dailyDone') : '+3 ';
        db.classList.toggle('done', done);
        document.getElementById('by-daily-sub').textContent = getTodayKey();

        document.getElementById('by-endless-badge').textContent = `Best ${meta.byEndless.bestScore}`;
        document.getElementById('by-endless-sub').textContent =
          settings.lang === 'en' ? `Best Stage ${meta.byEndless.bestStage}` : `Rekor Stage ${meta.byEndless.bestStage}`;

        renderShopDots('bym-mallet-dots', BY_MALLETS, 'mallet', settings.byMalletId, 'byMalletId', 'bym-mallet-name', renderBuayaMenu);

        const tabsEl = document.getElementById('by-chapter-tabs');
        tabsEl.innerHTML = '';
        BY_CHAPTERS.forEach(ch => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `chapter-tab${byActiveChapter === ch.id ? ' active' : ''}`;
          btn.textContent = settings.lang === 'en' ? ch.nameEn : ch.nameId;
          btn.addEventListener('click', () => { sound.unlock(); sound.playUiTap(); byActiveChapter = ch.id; renderBuayaMenu(); });
          tabsEl.appendChild(btn);
        });

        const ch = BY_CHAPTERS[byActiveChapter] || BY_CHAPTERS[0];
        const grid = document.getElementById('by-level-grid');
        grid.innerHTML = '';
        for (let lvl = ch.start; lvl <= ch.end; lvl++) {
          const unlocked = !!settings.unlockAll || (lvl <= meta.byLevels.highestUnlocked);
          const earned = Number(meta.byLevels.stars[String(lvl)]) || 0;
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `lvl-btn${unlocked ? '' : ' locked'}${lvl === meta.byLevels.highestUnlocked ? ' current' : ''}`;
          if (unlocked) {
            const starsHtml = [1, 2, 3].map(n => `<span class="${n <= earned ? 'on' : ''}"></span>`).join('');
            btn.innerHTML = `<span class="lvl-num">${lvl}</span><span class="lvl-stars">${starsHtml}</span>`;
            btn.addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startBuayaMatch('level', lvl); });
          } else {
            btn.innerHTML = `<span class="lvl-num">${lvl}</span><span class="lvl-lock"><svg class="ui-ico" style="width:12px;height:12px;" viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"></rect><path d="M8 11V7a4 4 0 0 1 8 0v4"></path></svg></span>`;
            btn.addEventListener('click', () => showToast(settings.lang === 'en' ? `Clear Level ${lvl - 1} to unlock!` : `Kelarin Level ${lvl - 1} dulu ya!`, 1500));
          }
          grid.appendChild(btn);
        }
      }

      function byStarMilestones() {
        const s1 = Math.ceil(by.target * 0.45);
        const s2 = by.spec ? by.spec.star2 : Math.ceil(by.target * 1.25);
        const s3 = by.spec ? by.spec.star3 : Math.ceil(by.target * 1.5);
        return { s1, s2, s3 };
      }

      function byUpdateHud(bumpScore = false) {
        const tEl = document.getElementById('by-time-val');
        const sEl = document.getElementById('by-score-val');
        const lEl = document.getElementById('by-lbl-score');
        const sec = Math.max(0, Math.ceil(by.timeLeft));
        tEl.textContent = String(sec);
        tEl.classList.toggle('low', sec <= 6);
        const baseLbl = settings.lang === 'en' ? 'Score' : 'Skor';
        if (by.mode === 'level') {
          const { s1, s2, s3 } = byStarMilestones();
          const starsNow = by.score >= s3 ? 3 : (by.score >= s2 ? 2 : (by.score >= s1 ? 1 : 0));
          const nextGoal = starsNow === 0 ? s1 : (starsNow === 1 ? s2 : s3);
          if (lEl) lEl.textContent = starsNow > 0 ? `${baseLbl} ${''.repeat(starsNow)}` : baseLbl;
          sEl.textContent = `${by.score}/${nextGoal}`;
        } else {
          if (lEl) lEl.textContent = baseLbl;
          sEl.textContent = by.mode === 'endless' ? `${by.score}/${by.stageTarget}` : `${by.score}/${by.target}`;
        }
        if (bumpScore) { sEl.classList.remove('bump'); void sEl.offsetWidth; sEl.classList.add('bump'); }
      }

      function startBuayaMatch(mode = 'level', lvl = 1) {
        closeOverlays();
        by.mode = mode;
        by.score = 0;
        by.combo = 0;
        by.stage = 1;
        by.stageTarget = 140;
        by.spawnTimer = 0.42;
        by.swings = [];
        by.particles = [];
        by.popTexts = [];
        by.shakeTime = 0;
        by.ledFlash = 0;
        by.phase = 'playing';

        by.gators = [];
        for (let i = 0; i < 5; i++) {
          by.gators.push({
            state: 'hidden', // 'hidden' | 'rising' | 'up' | 'bonked' | 'retreating'
            pop: 0,
            holdTimer: 0,
            bonkTimer: 0,
            kind: 'normal', // 'normal' | 'gold' | 'helmet' | 'bomb'
            hp: 1,
            jawPhase: Math.random() * 6
          });
        }

        if (mode === 'daily') {
          const dLvl = 14 + (getDailySeed(55) % 32);
          by.level = dLvl;
          by.spec = buildBuayaLevelSpec(dLvl);
          by.spec.timeSec = 45;
          by.spec.target = Math.max(220, by.spec.target + 40);
          by.target = by.spec.target;
          by.timeLeft = 45;
          document.getElementById('by-hud-tag').textContent = 'DAILY';
        } else if (mode === 'endless') {
          by.level = 1;
          by.spec = buildBuayaLevelSpec(4);
          by.spec.timeSec = 35;
          by.target = 140;
          by.timeLeft = 35;
          document.getElementById('by-hud-tag').textContent = 'STAGE 1';
        } else {
          by.level = Math.max(1, Math.min(BY_TOTAL_LEVELS, lvl));
          by.spec = buildBuayaLevelSpec(by.level);
          by.target = by.spec.target;
          by.timeLeft = by.spec.timeSec;
          document.getElementById('by-hud-tag').textContent = `LVL ${by.level}`;
        }
        by.lastWholeSec = Math.ceil(by.timeLeft);

        const mal = BY_MALLETS.find(m => m.id === settings.byMalletId) || BY_MALLETS[0];
        document.getElementById('by-hud-dot').style.background = mal.dotBg;
        document.getElementById('by-hint-pill').classList.remove('fade');

        showView('buaya');
        byResize();
        byUpdateHud(false);

        if (typeof gnCoachMaybeStart === 'function') gnCoachMaybeStart('buaya');
      }

      function bySpawnPop(x, y, text, color = '#ffe082') {
        by.popTexts.push({ x, y, vy: -52, text, color, life: 0, maxLife: 0.85 });
      }

      function bySpawnBurst(x, y, color, count = 10) {
        for (let i = 0; i < count; i++) {
          const a = Math.random() * Math.PI * 2;
          const spd = 45 + Math.random() * 130;
          by.particles.push({ x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 35, r: 2.5 + Math.random() * 3.5, color, life: 0, maxLife: 0.38 + Math.random() * 0.22 });
        }
      }

      function bySpawnOneGator() {
        const activeCount = by.gators.filter(g => g.state !== 'hidden').length;
        if (activeCount >= by.spec.maxActive) return;

        const freeIdx = [];
        by.gators.forEach((g, i) => { if (g.state === 'hidden') freeIdx.push(i); });
        if (!freeIdx.length) return;

        const pick = freeIdx[Math.floor(Math.random() * freeIdx.length)];
        const g = by.gators[pick];
        const r = Math.random();
        let kind = 'normal';
        if (r < by.spec.bombChance) kind = 'bomb';
        else if (r < by.spec.bombChance + by.spec.goldChance) kind = 'gold';
        else if (r < by.spec.bombChance + by.spec.goldChance + by.spec.helmetChance) kind = 'helmet';

        g.kind = kind;
        // v37: wild animal line-up (no two of the same in a row)
        let sp = BY_SPECIES[Math.floor(Math.random() * BY_SPECIES.length)];
        if (sp === by.lastSpecies) sp = BY_SPECIES[(BY_SPECIES.indexOf(sp) + 1 + Math.floor(Math.random() * (BY_SPECIES.length - 1))) % BY_SPECIES.length];
        g.species = sp; by.lastSpecies = sp;
        g.hp = kind === 'helmet' ? 2 : 1;
        g.pop = 0;
        g.state = 'rising';
        g.upTime = 0;
        g.bonkMax = 0.36;
        g.holdTimer = by.spec.holdTime * (kind === 'gold' ? 0.72 : (kind === 'helmet' ? 1.25 : 1.0));
      }

      function byFinishMatch() {
        by.phase = 'ended';

        const nextBtn = document.getElementById('btn-by-end-next');
        nextBtn.style.display = 'none';

        if (by.mode === 'endless') {
          sound.playBuzzer();
          if (by.score > meta.byEndless.bestScore) meta.byEndless.bestScore = by.score;
          if (by.stage > meta.byEndless.bestStage) meta.byEndless.bestStage = by.stage;
          saveMeta();
          document.getElementById('by-end-badge').textContent = `Arcade Endless • Stage ${by.stage}`;
          document.getElementById('by-end-title').textContent = settings.lang === 'en' ? "TIME'S UP!" : 'WAKTU HABIS!';
          document.getElementById('by-end-stars').innerHTML = `<span class="on"></span>`;
          document.getElementById('by-end-sub').textContent = t('byEndlessSub')(by.stage, by.score);
          document.getElementById('by-end-score').textContent = String(by.score);
          document.getElementById('by-end-target').textContent = String(meta.byEndless.bestScore);
        } else {
          const passTarget = Math.ceil(by.target * 0.45);
          const fullWin = by.score >= by.target;
          const partial = !fullWin && by.mode === 'level' && by.score >= passTarget; // intentional: >=45% clears with 1 star cap
          const isWin = fullWin || partial;
          if (isWin) { window.gnReportWin?.('buaya',true); sound.playEnd(true); }
          else sound.playBuzzer();
          let earned = 0;
          if (isWin) {
            if (by.mode === 'daily') {
              earned = 3;
              claimDailyBonus('buaya');
            } else {
              earned = 1;
              if (!partial && by.score >= by.spec.star2) earned = 2;
              if (!partial && by.score >= by.spec.star3) earned = 3;
              const prev = Number(meta.byLevels.stars[String(by.level)]) || 0;
              if (earned > prev) meta.byLevels.stars[String(by.level)] = earned;
              if (by.level >= meta.byLevels.highestUnlocked && by.level < BY_TOTAL_LEVELS) {
                meta.byLevels.highestUnlocked = by.level + 1;
              }
              saveMeta();
              if (by.level < BY_TOTAL_LEVELS) {
                nextBtn.style.display = '';
                nextBtn.textContent = `${t('nextLevel')} (${by.level + 1})`;
              }
            }
          }
          const pct = Math.min(99, Math.round((by.score / Math.max(1, by.target)) * 100));
          document.getElementById('by-end-badge').textContent = by.mode === 'daily' ? `${t('dailyTitle')} • ${getTodayKey()}` : `Level ${by.level}`;
          document.getElementById('by-end-title').textContent = partial
            ? (settings.lang === 'en' ? 'NICE RUN!' : 'LUMAYAN! LULUS')
            : (isWin ? t('winTitle') : (settings.lang === 'en' ? "TIME'S UP!" : 'WAKTU HABIS'));
          document.getElementById('by-end-stars').innerHTML = [1, 2, 3].map(n => `<span class="${n <= earned ? 'on' : ''}"></span>`).join('');
          document.getElementById('by-end-sub').textContent = partial
            ? (settings.lang === 'en' ? `Level cleared with 1 star (${pct}% of target). Try again for 2-3 stars!` : `Level lulus 1 bintang (${pct}% dari target). Coba lagi untuk 2-3 bintang!`)
            : (isWin ? t('byWinSub') : t('byLoseSub'));
          document.getElementById('by-end-score').textContent = String(by.score);
          document.getElementById('by-end-target').textContent = String(by.target);
        }
        document.getElementById('overlay-by-end').classList.remove('hidden');
      }

      function byUpdate(dt) {
        if (by.phase !== 'playing') return;
        by.time += dt;
        if (by.shakeTime > 0) by.shakeTime = Math.max(0, by.shakeTime - dt);
        if (by.ledFlash > 0) by.ledFlash = Math.max(0, by.ledFlash - dt * 3);

        by.timeLeft -= dt;
        const whole = Math.max(0, Math.ceil(by.timeLeft));
        if (whole !== by.lastWholeSec) {
          by.lastWholeSec = whole;
          byUpdateHud(false);
          if (whole > 0 && whole <= 5) sound.playBeep(whole <= 2);
        }
        if (by.timeLeft <= 0) {
          by.timeLeft = 0;
          byUpdateHud(false);
          byFinishMatch();
          return;
        }

        // Spawn rhythm
        by.spawnTimer -= dt;
        if (by.spawnTimer <= 0) {
          bySpawnOneGator();
          by.spawnTimer = by.spec.spawnInterval * (0.72 + Math.random() * 0.56);
        }

        // Update 5 gator tunnels
        for (const g of by.gators) {
          g.jawPhase += dt * 7;
          if (g.state === 'rising') {
            g.pop = Math.min(1, g.pop + dt * 5.2);
            if (g.pop >= 1) { g.state = 'up'; g.upTime = 0; }
          } else if (g.state === 'up') {
            g.upTime = (g.upTime || 0) + dt;
            g.holdTimer -= dt;
            if (g.holdTimer <= 0) {
              g.state = 'retreating';
              if (g.kind !== 'bomb') by.combo = 0; // Missed gator resets fever combo
            }
          } else if (g.state === 'bonked') {
            g.bonkTimer -= dt;
            if (g.bonkTimer <= 0) g.state = 'retreating';
          } else if (g.state === 'retreating') {
            g.pop = Math.max(0, g.pop - dt * 5.2);
            if (g.pop <= 0) g.state = 'hidden';
          }
        }

        for (let i = by.swings.length - 1; i >= 0; i--) {
          by.swings[i].t += dt / 0.22;
          if (by.swings[i].t >= 1) by.swings.splice(i, 1);
        }
        for (let i = by.particles.length - 1; i >= 0; i--) {
          const p = by.particles[i];
          p.life += dt;
          if (p.life >= p.maxLife) { by.particles.splice(i, 1); continue; }
          p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt;
        }
        for (let i = by.popTexts.length - 1; i >= 0; i--) {
          const ft = by.popTexts[i];
          ft.life += dt;
          if (ft.life >= ft.maxLife) { by.popTexts.splice(i, 1); continue; }
          ft.y += ft.vy * dt; ft.vy *= Math.pow(0.95, dt * 60);
        }
      }

      function byTapSlot(idx) {
        const slot = byView.slots[idx];
        const g = by.gators[idx];
        if (!slot || !g) return;

        by.swings.push({ x: slot.x, y: slot.y - slot.r * 0.2, t: 0 });
        document.getElementById('by-hint-pill').classList.add('fade');

        if (g.state !== 'rising' && g.state !== 'up') {
          sound.playWoodClack(0.75);
          return;
        }

        const mal = BY_MALLETS.find(m => m.id === settings.byMalletId) || BY_MALLETS[0];

        if (g.kind === 'bomb') {
          g.state = 'bonked';
          g.bonkTimer = 0.26;
          by.combo = 0;
          by.timeLeft = Math.max(0, by.timeLeft - 3);
          if (window.MangaFX) {
            window.MangaFX.impact('buaya', window.innerWidth * 0.5, window.innerHeight * 0.45, { dur: 0.075, speed: 0.7 });
            window.MangaFX.word('buaya', 'KABOOM!!', window.innerWidth * 0.5, window.innerHeight * 0.42, { color: '#ff2e3b', size: 34 });
          }
          by.shakeTime = 0.18;
          by.shakeAmp = 6;
          sound.playBombBuzz();
          doVibrate([30, 35, 35]);
          bySpawnBurst(slot.x, slot.y - slot.r * 0.3, '#ff5a36', 16);
          bySpawnPop(slot.x, slot.y - slot.r * 0.6, '-3s BOM! ', '#ff7b6b');
          byUpdateHud(false);
          return;
        }

        if (g.kind === 'helmet' && g.hp > 1) {
          g.hp = 1;
          g.holdTimer = Math.max(g.holdTimer, 0.72);
          sound.playRimClank(0.95);
          doVibrate(12);
          bySpawnBurst(slot.x, slot.y - slot.r * 0.45, '#d7e3f0', 10);
          bySpawnPop(slot.x, slot.y - slot.r * 0.7, 'CRACK! ', '#e2ecf7');
          return;
        }

        // Clean Bonk!
        g.state = 'bonked';
        g.bonkTimer = 0.36;
        g.bonkMax = 0.36;
        by.combo += 1;
        const feverMult = by.combo >= 5 ? 2 : 1;
        const basePts = g.kind === 'gold' ? 25 : (g.kind === 'helmet' ? 20 : 10);
        const pts = (basePts + (mal.bonus || 0)) * feverMult;
        by.score += pts;
        if (window.MangaFX && (by.combo >= 3 || g.kind === 'gold' || g.kind === 'helmet')) {
          const wTxt = by.combo >= 6 ? 'FEVER!!' : (g.kind === 'gold' ? 'WHACK!!' : (by.combo % 2 === 0 ? 'BONK!' : 'POW!'));
          window.MangaFX.word('buaya', wTxt, window.innerWidth * (0.35 + Math.random() * 0.3), window.innerHeight * (0.34 + Math.random() * 0.2), { color: by.combo >= 5 ? '#ff2e3b' : '#f59e0b', size: by.combo >= 5 ? 34 : 28, shards: 10, dur: 0.62 });
          if (by.combo >= 5) window.MangaFX.speedlines('buaya', 0.55, 0.5, 0.48, 0.32);
        }
        by.ledFlash = 1.0;

        sound.playBonk(g.kind === 'gold' || feverMult > 1, mal.squeak);
        doVibrate(g.kind === 'gold' ? [14, 18, 16] : 12);
        bySpawnBurst(slot.x, slot.y - slot.r * 0.3, g.kind === 'gold' ? '#ffe066' : '#8ff59f', g.kind === 'gold' ? 16 : 10);

        const _enBy = settings.lang === 'en'; const label = feverMult > 1 ? `${_enBy ? '2X PTS!' : 'POIN 2x!'} +${pts}` : (g.kind === 'gold' ? `${_enBy ? 'GOLD!' : 'EMAS!'} +${pts}` : `+${pts}`);
        bySpawnPop(slot.x, slot.y - slot.r * 0.65, label, g.kind === 'gold' ? '#ffe066' : (feverMult > 1 ? '#ff9d2e' : '#a8ff9e'));

        // Endless Stage Up!
        if (by.mode === 'endless' && by.score >= by.stageTarget) {
          by.stage += 1;
          by.timeLeft += 12;
          by.stageTarget += 140 + by.stage * 35;
          const nextSpec = buildBuayaLevelSpec(Math.min(BY_TOTAL_LEVELS, by.stage * 5));
          by.spec.spawnInterval = nextSpec.spawnInterval;
          by.spec.holdTime = nextSpec.holdTime;
          by.spec.maxActive = nextSpec.maxActive;
          by.spec.bombChance = nextSpec.bombChance;
          by.spec.helmetChance = nextSpec.helmetChance;
          by.spec.ledColor = nextSpec.ledColor;
          meta.bonusStars += 1;
          if (by.stage > meta.byEndless.bestStage) meta.byEndless.bestStage = by.stage;
          saveMeta();
          document.getElementById('by-hud-tag').textContent = `STAGE ${by.stage}`;
          sound.playEnd(true);
          showToast(`STAGE ${by.stage}! +12 Detik & +1  Bonus!`, 2200);
        }

        byUpdateHud(true);
      }

      // v189 Pukul Binatang: Polaroid-matched storybook critters (bear, wolf, tiger, pig, croc) & vintage wooden carnival cabinet!
      const BY_SPECIES = ['bear', 'wolf', 'tiger', 'pig', 'croc'];
      const BY_PAL = {
        bear:  { mid: '#b67340', hi: '#e5ae76', dark: '#5e3114', muz: '#f5d9b2', iris: '#2a160a', inner: '#e5b98a' },
        wolf:  { mid: '#8e98a6', hi: '#dce2ea', dark: '#424b58', muz: '#f4f6fa', iris: '#e8a82e', inner: '#ebb7b9' },
        tiger: { mid: '#ef8f2c', hi: '#ffca7a', dark: '#9c4a10', muz: '#fff5e4', iris: '#e5a324', stripe: '#2c170b', inner: '#f7d8b5' },
        pig:   { mid: '#f4a5b1', hi: '#ffd4dc', dark: '#b85c6b', muz: '#f78fa1', iris: '#2a160a', inner: '#e37e8e' },
        croc:  { mid: '#63a841', hi: '#b1de78', dark: '#2c5b1b', muz: '#e1f0ae', iris: '#f6cf42', inner: '#89c45a' }
      };
      const BY_GOLD = { mid: '#f6cb48', hi: '#fff4b5', dark: '#a8700e', muz: '#fff8d9', iris: '#7a4a06', stripe: '#9e680c', inner: '#ffe8a3' };

      // Cached offscreen textures for warm wood tabletop & worn green cabinet paint
      let _byWoodTex = null, _byFeltTex = null;
      function byGetWoodTex() {
        if (_byWoodTex) return _byWoodTex;
        const tc = document.createElement('canvas');
        tc.width = 256; tc.height = 256;
        const g = tc.getContext('2d');
        g.fillStyle = '#5a361e';
        g.fillRect(0, 0, 256, 256);
        // Horizontal wooden planks with subtle color variation
        const planks = [
          { y: 0, h: 64, c1: '#653e24', c2: '#54321c' },
          { y: 64, h: 64, c1: '#5c3720', c2: '#4d2d18' },
          { y: 128, h: 64, c1: '#684025', c2: '#55331d' },
          { y: 192, h: 64, c1: '#59351e', c2: '#4a2b16' }
        ];
        for (const p of planks) {
          const gr = g.createLinearGradient(0, p.y, 0, p.y + p.h);
          gr.addColorStop(0, p.c1); gr.addColorStop(1, p.c2);
          g.fillStyle = gr; g.fillRect(0, p.y, 256, p.h);
          // Wood grain fibers
          for (let k = 0; k < 14; k++) {
            const yy = p.y + 3 + (k * 4.4);
            g.strokeStyle = k % 3 === 0 ? 'rgba(255,215,165,0.065)' : 'rgba(24,10,3,0.14)';
            g.lineWidth = k % 4 === 0 ? 1.6 : 1;
            g.beginPath();
            g.moveTo(0, yy);
            g.bezierCurveTo(85, yy + Math.sin(k + p.y) * 2.5, 170, yy - Math.cos(k + p.y) * 2.5, 256, yy);
            g.stroke();
          }
          // Plank seam
          g.strokeStyle = 'rgba(20, 8, 2, 0.42)'; g.lineWidth = 1.6;
          g.beginPath(); g.moveTo(0, p.y + p.h - 0.5); g.lineTo(256, p.y + p.h - 0.5); g.stroke();
          g.strokeStyle = 'rgba(255, 210, 155, 0.08)'; g.lineWidth = 1;
          g.beginPath(); g.moveTo(0, p.y + 1); g.lineTo(256, p.y + 1); g.stroke();
        }
        // Subtle wood knot
        g.strokeStyle = 'rgba(30,14,5,0.24)'; g.lineWidth = 1.4;
        g.beginPath(); g.ellipse(72, 96, 16, 6, 0.08, 0, Math.PI * 2); g.stroke();
        g.beginPath(); g.ellipse(72, 96, 8, 3, 0.08, 0, Math.PI * 2); g.stroke();
        g.beginPath(); g.ellipse(196, 222, 13, 5, -0.06, 0, Math.PI * 2); g.stroke();
        _byWoodTex = tc;
        return tc;
      }

      function byGetFeltTex() {
        if (_byFeltTex) return _byFeltTex;
        const tc = document.createElement('canvas');
        tc.width = 160; tc.height = 160;
        const g = tc.getContext('2d');
        g.clearRect(0, 0, 160, 160);
        // Vertical vintage painted-wood streaks & tiny distressing speckles
        for (let x = 0; x < 160; x += 4) {
          g.strokeStyle = (x % 12 === 0) ? 'rgba(255, 244, 200, 0.055)' : 'rgba(18, 42, 22, 0.07)';
          g.lineWidth = (x % 8 === 0) ? 1.5 : 1;
          g.beginPath(); g.moveTo(x, 0); g.lineTo(x + ((x % 3) - 1) * 1.2, 160); g.stroke();
        }
        for (let k = 0; k < 65; k++) {
          const sx = (k * 47) % 160, sy = (k * 83) % 160;
          g.fillStyle = k % 2 ? 'rgba(255,245,210,0.06)' : 'rgba(15,35,18,0.08)';
          g.fillRect(sx, sy, 1.5 + (k % 2), 1.5 + (k % 3));
        }
        _byFeltTex = tc;
        return tc;
      }

      function byDrawFairyLights(c, w, t) {
        const colors = ['#ff6b57', '#ffd166', '#67d68d', '#6ec3ff', '#ff9f43'];
        c.save();
        // Two draped festoon wires from left & right toward top center
        const drawStrand = (x0, y0, cx, cy, x1, y1, offset) => {
          c.strokeStyle = '#251710'; c.lineWidth = 2.2;
          c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(cx, cy, x1, y1); c.stroke();
          const steps = 6;
          for (let i = 1; i <= steps; i++) {
            const u = i / (steps + 0.5);
            const bx = (1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * cx + u * u * x1;
            const by0 = (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * cy + u * u * y1;
            const col = colors[(i + offset) % colors.length];
            const tw = 0.78 + 0.22 * Math.sin(t * 3.1 + i * 1.4 + offset);
            // Soft warm halo glow
            const glow = c.createRadialGradient(bx, by0 + 7, 1, bx, by0 + 7, 22 * tw);
            glow.addColorStop(0, col);
            glow.addColorStop(0.35, col + '66');
            glow.addColorStop(1, 'rgba(255,210,120,0)');
            c.fillStyle = glow;
            c.beginPath(); c.arc(bx, by0 + 7, 22 * tw, 0, Math.PI * 2); c.fill();
            // Socket cap
            c.fillStyle = '#33241a';
            c.fillRect(bx - 2.6, by0 - 1, 5.2, 4.5);
            // Bulb glass
            c.fillStyle = col; c.strokeStyle = '#2b160a'; c.lineWidth = 1.1;
            c.beginPath(); c.ellipse(bx, by0 + 7, 4.5, 5.6, 0, 0, Math.PI * 2); c.fill(); c.stroke();
            c.fillStyle = 'rgba(255,255,255,0.75)';
            c.beginPath(); c.arc(bx - 1.4, by0 + 5.2, 1.5, 0, Math.PI * 2); c.fill();
          }
        };
        drawStrand(-12, 34, w * 0.16, 44, w * 0.36, -6, 0);
        drawStrand(w * 0.64, -6, w * 0.84, 44, w + 12, 34, 2);
        c.restore();
      }

      function byShade(c, cx, cy, rx, ry, P, rot = 0) {
        const g = c.createRadialGradient(cx - rx * 0.34, cy - ry * 0.44, Math.max(1, rx * 0.06), cx, cy, Math.max(rx, ry) * 1.12);
        g.addColorStop(0, P.hi); g.addColorStop(0.54, P.mid); g.addColorStop(1, P.dark);
        c.fillStyle = g;
        c.beginPath(); c.ellipse(cx, cy, rx, ry, rot, 0, Math.PI * 2); c.fill(); c.stroke();
      }

      function byRim(c, cx, cy, rx, ry) {
        c.save();
        c.strokeStyle = 'rgba(255,252,240,0.44)'; c.lineWidth = Math.max(1.5, rx * 0.065); c.lineCap = 'round';
        c.beginPath(); c.ellipse(cx, cy, rx * 0.86, ry * 0.86, 0, Math.PI * 1.08, Math.PI * 1.42); c.stroke();
        c.strokeStyle = 'rgba(255,214,150,0.32)'; c.lineWidth = Math.max(1.2, rx * 0.045);
        c.beginPath(); c.ellipse(cx, cy, rx * 0.9, ry * 0.9, 0, Math.PI * 0.08, Math.PI * 0.38); c.stroke();
        c.restore();
      }

      function byEye(c, ex, ey, sz, P, g, side, expressive) {
        const ink = '#2b160a';
        if (g.state === 'bonked') {
          c.strokeStyle = ink; c.lineWidth = Math.max(2.1, sz * 0.38); c.lineCap = 'round'; c.lineJoin = 'round';
          const k = sz * 0.88, d = side < 0 ? 1 : -1;
          c.beginPath(); c.moveTo(ex - k * d, ey - k * 0.78); c.lineTo(ex + k * 0.78 * d, ey); c.lineTo(ex - k * d, ey + k * 0.78); c.stroke();
          return;
        }
        // Soft glossy storybook eyes
        c.fillStyle = '#fffdf7'; c.strokeStyle = ink; c.lineWidth = 1.5;
        c.beginPath(); c.ellipse(ex, ey, sz, sz * 1.12, 0, 0, Math.PI * 2); c.fill(); c.stroke();
        c.fillStyle = P.iris;
        c.beginPath(); c.arc(ex + side * sz * 0.06, ey + sz * 0.08, sz * 0.74, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#170d07';
        if (expressive) {
          c.beginPath(); c.ellipse(ex + side * sz * 0.06, ey + sz * 0.08, sz * 0.34, sz * 0.56, 0, 0, Math.PI * 2); c.fill();
        } else {
          c.beginPath(); c.arc(ex + side * sz * 0.06, ey + sz * 0.1, sz * 0.48, 0, Math.PI * 2); c.fill();
        }
        // Double catchlight sparkle
        c.fillStyle = '#ffffff';
        c.beginPath(); c.arc(ex - sz * 0.25, ey - sz * 0.28, sz * 0.27, 0, Math.PI * 2); c.fill();
        c.beginPath(); c.arc(ex + sz * 0.22, ey + sz * 0.26, sz * 0.11, 0, Math.PI * 2); c.fill();
      }

      function byMouth(c, r, g, y0, happy, fangs) {
        const ink = '#2b160a';
        c.lineCap = 'round';
        if (g.state === 'bonked') {
          c.strokeStyle = ink; c.lineWidth = 2.1;
          c.beginPath(); c.moveTo(-r * 0.14, y0 + r * 0.05); c.quadraticCurveTo(-r * 0.05, y0 - r * 0.02, 0, y0 + r * 0.04); c.quadraticCurveTo(r * 0.06, y0 + r * 0.1, r * 0.14, y0 + r * 0.02); c.stroke();
          c.fillStyle = '#e5616d'; c.lineWidth = 1.3;
          c.beginPath(); c.ellipse(r * 0.07, y0 + r * 0.08, r * 0.06, r * 0.05, 0.3, 0, Math.PI * 2); c.fill(); c.stroke();
        } else if (happy) {
          c.fillStyle = '#6e1d1b'; c.strokeStyle = ink; c.lineWidth = 1.7;
          c.beginPath(); c.arc(0, y0 - r * 0.01, r * 0.17, 0.08 * Math.PI, 0.92 * Math.PI); c.closePath(); c.fill(); c.stroke();
          c.fillStyle = '#f27c88'; c.beginPath(); c.ellipse(0, y0 + r * 0.095, r * 0.09, r * 0.052, 0, 0, Math.PI * 2); c.fill();
        } else {
          c.strokeStyle = ink; c.lineWidth = 1.9;
          c.beginPath(); c.moveTo(-r * 0.14, y0); c.quadraticCurveTo(0, y0 + r * 0.095, r * 0.14, y0); c.stroke();
        }
        if (fangs && g.state !== 'bonked') {
          c.fillStyle = '#fffdf4'; c.strokeStyle = ink; c.lineWidth = 1;
          for (const sx of [-1, 1]) { c.beginPath(); c.moveTo(sx * r * 0.11, y0 + r * 0.02); c.lineTo(sx * r * 0.075, y0 + r * 0.11); c.lineTo(sx * r * 0.04, y0 + r * 0.03); c.closePath(); c.fill(); c.stroke(); }
        }
      }

      function byDrawCritter(c, r, g, slot) {
        // Backward compatibility: map legacy 'boar' to polaroid 'pig'
        const rawSp = g.species || 'bear';
        const sp = rawSp === 'boar' ? 'pig' : rawSp;

        // Nano Banana 12-Frame Unidirectional Critter Cycle (12 Principles of Animation)!
        const bySet = window.BY_CRITTER_SPRITES && window.BY_CRITTER_SPRITES[sp];
        const spr = bySet && bySet.anim;
        if (spr && spr.complete && spr.naturalWidth > 0) {
          const tNow = (typeof by !== 'undefined' && by && by.time) ? by.time : 0;
          const idx = (slot && typeof slot.idx === 'number') ? slot.idx : Math.round((slot ? slot.x : 0) * 0.05);
          const cellW = spr.naturalWidth / 12;
          const cellH = spr.naturalHeight;
          let frameIdx = 4;

          if (g.state === 'bonked') {
            const bMax = g.bonkMax || 0.36;
            const elapsed = Math.max(0, bMax - (g.bonkTimer || 0));
            frameIdx = elapsed < 0.13 ? 10 : 11; // 10=squashed bonk impact, 11=dizzy daze
          } else if (g.state === 'rising') {
            // 0=peek -> 1=stretch rise -> 2=overshoot peak -> 3=settle squash
            frameIdx = g.pop < 0.28 ? 0 : (g.pop < 0.62 ? 1 : (g.pop < 0.88 ? 2 : 3));
          } else if (g.state === 'retreating') {
            // Smooth cheeky retreat (NO scared frame before hit!): 6=antic smirk -> 9=ducking -> 0=peek rim
            frameIdx = g.pop > 0.72 ? 6 : (g.pop > 0.28 ? 9 : 0);
          } else if (g.state === 'up') {
            const ut = g.upTime || 0;
            if (ut < 0.09) {
              frameIdx = 3; // smooth settle cushion after pop-up
            } else if (typeof g.holdTimer === 'number' && g.holdTimer < 0.26) {
              frameIdx = 6; // cheeky anticipation smirk right before ducking down (NO scared!)
            } else {
              // Appear -> brief calm settle -> cheeky tongue-out taunt (melet!) -> anticipation
              const cyc = (ut - 0.09 + (idx % 3) * 0.18) % 1.65;
              if (cyc < 0.30) frameIdx = 4;       // calm idle
              else if (cyc < 0.44) frameIdx = 5;  // gentle blink
              else if (cyc < 0.62) frameIdx = 6;  // anticipation smirk
              else if (cyc < 1.32) frameIdx = 7;  // cheeky tongue taunt (melet!)
              else frameIdx = 6;                  // anticipation return
            }
          }

          c.save();
          const wob = g.state === 'bonked'
            ? Math.sin(tNow * 42) * 0.055
            : Math.sin(tNow * 4.8 + idx * 1.3) * 0.018;
          c.rotate(wob);
          if (g.kind === 'gold') {
            c.shadowColor = '#facc15';
            c.shadowBlur = 16;
          }
          // Slightly fuller body scale & lower anchor so torso/paws ALWAYS seal bottom hole rim (zero black gap!)
          const dw = r * 2.34;
          const dh = dw * (cellH / cellW);
          c.drawImage(spr, frameIdx * cellW, 0, cellW, cellH, -dw * 0.5, -dh * 0.45, dw, dh);
          c.shadowBlur = 0;

            // Golden sparkles for Gold bonus critter
            if (g.kind === 'gold') {
              for (let k = 0; k < 3; k++) {
                const a = tNow * 3.5 + k * 2.1;
                const gx = Math.cos(a) * r * 0.78, gy = -r * 0.35 + Math.sin(a) * r * 0.38;
                c.fillStyle = '#fde047'; c.strokeStyle = '#854d0e'; c.lineWidth = 1.2;
                c.beginPath(); c.arc(gx, gy, 3.6, 0, Math.PI * 2); c.fill(); c.stroke();
              }
            }

            // Hard-hat helmet overlay for armored 2-hit critters (while still armored)
            if (g.kind === 'helmet' && (g.hp || 1) > 1 && g.state !== 'bonked') {
              c.fillStyle = '#facc15'; c.strokeStyle = '#2b160a'; c.lineWidth = 2.0;
              c.beginPath();
              c.ellipse(0, -dh * 0.40, r * 0.54, r * 0.32, 0, Math.PI, Math.PI * 2);
              c.closePath(); c.fill(); c.stroke();
              c.fillStyle = '#eab308';
              c.beginPath(); c.roundRect(-r * 0.62, -dh * 0.42, r * 1.24, r * 0.13, 4); c.fill(); c.stroke();
            }
            c.restore();
            return;
        }
        const base = BY_PAL[sp] || BY_PAL.bear, isGold = g.kind === 'gold';
        const P = isGold ? Object.assign({}, base, BY_GOLD, { iris: sp === 'bear' || sp === 'pig' ? '#5a3405' : '#c2410c' }) : base;
        const ink = '#2b160a';
        const happy = isGold || (slot.pose === 1 && g.state !== 'bonked' && g.kind !== 'helmet');
        c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = ink; c.lineWidth = 2.2;

        // 1) Torso / shoulders emerging from burrow
        byShade(c, 0, r * 0.56, r * 0.68, r * 0.46, P);
        c.fillStyle = sp === 'croc' ? P.muz : (sp === 'pig' ? 'rgba(255,235,240,0.45)' : 'rgba(255,248,232,0.28)');
        c.beginPath(); c.ellipse(0, r * 0.58, r * 0.36, r * 0.28, 0, 0, Math.PI * 2); c.fill();
        if (sp === 'croc') {
          c.strokeStyle = 'rgba(44, 91, 27, 0.45)'; c.lineWidth = 1.25;
          for (let k = -2; k <= 2; k++) { c.beginPath(); c.moveTo(-r * 0.28, r * (0.58 + k * 0.075)); c.lineTo(r * 0.28, r * (0.58 + k * 0.075)); c.stroke(); }
          c.strokeStyle = ink; c.lineWidth = 2.2;
        }

        // 2) Ears (behind head) matching the Polaroid storybook illustrations!
        if (sp === 'bear') {
          for (const sx of [-1, 1]) {
            byShade(c, sx * r * 0.54, -r * 0.48, r * 0.25, r * 0.25, P);
            c.fillStyle = P.inner; c.strokeStyle = 'rgba(43,22,10,0.35)'; c.lineWidth = 1.2;
            c.beginPath(); c.arc(sx * r * 0.54, -r * 0.48, r * 0.13, 0, Math.PI * 2); c.fill(); c.stroke();
            c.strokeStyle = ink; c.lineWidth = 2.2;
          }
        } else if (sp === 'wolf') {
          for (const sx of [-1, 1]) {
            const eg = c.createLinearGradient(0, -r * 0.98, 0, -r * 0.28); eg.addColorStop(0, P.hi); eg.addColorStop(1, P.dark);
            c.fillStyle = eg; c.beginPath();
            c.moveTo(sx * r * 0.18, -r * 0.48); c.quadraticCurveTo(sx * r * 0.48, -r * 0.92, sx * r * 0.62, -r * 0.96);
            c.quadraticCurveTo(sx * r * 0.72, -r * 0.58, sx * r * 0.66, -r * 0.28); c.closePath(); c.fill(); c.stroke();
            c.fillStyle = P.inner || '#ebb7b9';
            c.beginPath(); c.moveTo(sx * r * 0.30, -r * 0.48); c.lineTo(sx * r * 0.57, -r * 0.80); c.lineTo(sx * r * 0.58, -r * 0.38); c.closePath(); c.fill();
          }
        } else if (sp === 'tiger') {
          for (const sx of [-1, 1]) {
            byShade(c, sx * r * 0.52, -r * 0.52, r * 0.22, r * 0.21, P);
            c.fillStyle = P.inner; c.beginPath(); c.arc(sx * r * 0.52, -r * 0.52, r * 0.11, 0, Math.PI * 2); c.fill();
          }
        } else if (sp === 'pig') {
          // Cute folded floppy pink piglet ears!
          for (const sx of [-1, 1]) {
            const eg = c.createLinearGradient(0, -r * 0.68, 0, -r * 0.14); eg.addColorStop(0, P.hi); eg.addColorStop(1, P.mid);
            c.fillStyle = eg; c.strokeStyle = ink; c.lineWidth = 2.1;
            c.beginPath();
            c.moveTo(sx * r * 0.36, -r * 0.52);
            c.quadraticCurveTo(sx * r * 0.82, -r * 0.70, sx * r * 0.86, -r * 0.34);
            c.quadraticCurveTo(sx * r * 0.74, -r * 0.16, sx * r * 0.52, -r * 0.24);
            c.closePath(); c.fill(); c.stroke();
            c.fillStyle = P.inner;
            c.beginPath();
            c.moveTo(sx * r * 0.48, -r * 0.44);
            c.quadraticCurveTo(sx * r * 0.74, -r * 0.52, sx * r * 0.75, -r * 0.32);
            c.quadraticCurveTo(sx * r * 0.64, -r * 0.26, sx * r * 0.50, -r * 0.32);
            c.closePath(); c.fill();
          }
        }

        // 3) Head & Facial Features
        if (sp === 'croc') {
          // Storybook cheerful green crocodile!
          byShade(c, 0, -r * 0.20, r * 0.60, r * 0.40, P);
          // Raised eye-ridge bumps
          for (const sx of [-1, 1]) byShade(c, sx * r * 0.29, -r * 0.48, r * 0.21, r * 0.20, P);
          // Wide rounded friendly snout
          const sg = c.createLinearGradient(0, -r * 0.16, 0, r * 0.48);
          sg.addColorStop(0, P.hi); sg.addColorStop(0.55, P.mid); sg.addColorStop(1, P.dark);
          c.fillStyle = sg; c.strokeStyle = ink; c.lineWidth = 2.2;
          c.beginPath(); c.roundRect(-r * 0.54, -r * 0.12, r * 1.08, r * 0.56, [r * 0.22, r * 0.22, r * 0.34, r * 0.34]); c.fill(); c.stroke();
          // Cute snout bump dots
          c.fillStyle = 'rgba(44, 91, 27, 0.32)';
          for (const [bx, bb] of [[-0.36, -0.02], [0, -0.22], [0.36, -0.02], [-0.22, 0.04], [0.22, 0.04]]) {
            c.beginPath(); c.arc(bx * r, bb * r, r * 0.042, 0, Math.PI * 2); c.fill();
          }
          // Nostrils on snout tip
          c.fillStyle = '#1b3811';
          for (const sx of [-1, 1]) { c.beginPath(); c.ellipse(sx * r * 0.14, r * 0.03, r * 0.055, r * 0.036, sx * 0.2, 0, Math.PI * 2); c.fill(); }
          // Wide happy smiling jaw with tongue & white teeth!
          const my = r * 0.26;
          if (g.state === 'bonked') {
            c.strokeStyle = ink; c.lineWidth = 2.2;
            c.beginPath(); c.moveTo(-r * 0.44, my + r * 0.04); c.quadraticCurveTo(0, my - r * 0.08, r * 0.44, my + r * 0.04); c.stroke();
          } else {
            c.fillStyle = '#701e1c'; c.strokeStyle = ink; c.lineWidth = 2;
            c.beginPath();
            c.moveTo(-r * 0.46, my - r * 0.04);
            c.quadraticCurveTo(0, my + r * 0.06, r * 0.46, my - r * 0.04);
            c.quadraticCurveTo(0, my + r * 0.28, -r * 0.46, my - r * 0.04);
            c.closePath(); c.fill(); c.stroke();
            c.fillStyle = '#f27c88';
            c.beginPath(); c.ellipse(0, my + r * 0.12, r * 0.17, r * 0.07, 0, 0, Math.PI * 2); c.fill();
            // Cute rounded triangular croc teeth
            c.fillStyle = '#fffdf2'; c.strokeStyle = ink; c.lineWidth = 1.1;
            for (const tx of [-0.30, -0.14, 0.14, 0.30]) {
              c.beginPath(); c.moveTo((tx - 0.05) * r, my - r * 0.01); c.lineTo(tx * r, my + r * 0.09); c.lineTo((tx + 0.05) * r, my - r * 0.01); c.closePath(); c.fill(); c.stroke();
            }
          }
          // Cheek highlight dots
          c.fillStyle = 'rgba(225, 240, 174, 0.45)';
          for (const sx of [-1, 1]) { c.beginPath(); c.ellipse(sx * r * 0.44, r * 0.14, r * 0.07, r * 0.045, 0, 0, Math.PI * 2); c.fill(); }
          c.strokeStyle = ink;
          for (const sx of [-1, 1]) byEye(c, sx * r * 0.29, -r * 0.48, r * 0.115, P, g, sx, false);
          byRim(c, 0, -r * 0.20, r * 0.60, r * 0.40);
        } else {
          const hrx = sp === 'tiger' ? r * 0.74 : (sp === 'pig' ? r * 0.73 : r * 0.71);
          const hry = sp === 'tiger' ? r * 0.63 : (sp === 'pig' ? r * 0.64 : r * 0.62);
          byShade(c, 0, -r * 0.04, hrx, hry, P);

          if (sp === 'bear') {
            // Soft forehead tuft lines
            c.strokeStyle = 'rgba(94, 49, 20, 0.35)'; c.lineWidth = 1.5;
            c.beginPath(); c.moveTo(-r * 0.08, -r * 0.56); c.quadraticCurveTo(0, -r * 0.66, r * 0.08, -r * 0.56); c.stroke();
            c.strokeStyle = ink; c.lineWidth = 2.2;
          } else if (sp === 'wolf') {
            // Fluffy white lower face mask & cheek ruffs (Husky/Wolf style like Polaroid!)
            c.fillStyle = P.muz; c.strokeStyle = ink; c.lineWidth = 2;
            for (const sx of [-1, 1]) {
              c.beginPath();
              c.moveTo(sx * r * 0.46, -r * 0.04);
              c.lineTo(sx * r * 0.80, r * 0.06);
              c.lineTo(sx * r * 0.62, r * 0.17);
              c.lineTo(sx * r * 0.77, r * 0.29);
              c.lineTo(sx * r * 0.36, r * 0.36);
              c.closePath(); c.fill(); c.stroke();
            }
            // Soft white lower face & forehead blaze
            c.fillStyle = P.muz;
            c.beginPath(); c.ellipse(0, r * 0.20, r * 0.46, r * 0.34, 0, 0, Math.PI * 2); c.fill();
            c.fillStyle = 'rgba(255,255,255,0.68)';
            c.beginPath(); c.moveTo(0, -r * 0.56); c.quadraticCurveTo(r * 0.12, -r * 0.22, 0, -r * 0.02); c.quadraticCurveTo(-r * 0.12, -r * 0.22, 0, -r * 0.56); c.fill();
          } else if (sp === 'tiger') {
            // Fluffy cream cheeks & chin
            c.fillStyle = P.muz; c.strokeStyle = 'rgba(44,23,11,0.3)'; c.lineWidth = 1.3;
            for (const sx of [-1, 1]) {
              c.beginPath(); c.ellipse(sx * r * 0.34, r * 0.22, r * 0.31, r * 0.22, sx * 0.18, 0, Math.PI * 2); c.fill(); c.stroke();
            }
            // Bold classic tiger stripes on forehead & cheeks
            c.strokeStyle = P.stripe; c.lineWidth = Math.max(2.6, r * 0.075);
            c.beginPath();
            c.moveTo(0, -r * 0.65); c.lineTo(0, -r * 0.42);
            c.moveTo(-r * 0.18, -r * 0.60); c.quadraticCurveTo(-r * 0.13, -r * 0.48, -r * 0.20, -r * 0.38);
            c.moveTo(r * 0.18, -r * 0.60); c.quadraticCurveTo(r * 0.13, -r * 0.48, r * 0.20, -r * 0.38);
            c.stroke();
            for (const sx of [-1, 1]) {
              c.beginPath();
              c.moveTo(sx * r * 0.72, -r * 0.20); c.quadraticCurveTo(sx * r * 0.56, -r * 0.15, sx * r * 0.48, -r * 0.08);
              c.moveTo(sx * r * 0.74, -r * 0.02); c.quadraticCurveTo(sx * r * 0.60, 0.0, sx * r * 0.53, r * 0.06);
              c.stroke();
            }
            // Cute whiskers
            c.strokeStyle = 'rgba(44, 23, 11, 0.55)'; c.lineWidth = 1.3;
            for (const sx of [-1, 1]) {
              c.beginPath();
              c.moveTo(sx * r * 0.44, r * 0.18); c.lineTo(sx * r * 0.78, r * 0.13);
              c.moveTo(sx * r * 0.44, r * 0.26); c.lineTo(sx * r * 0.76, r * 0.28);
              c.stroke();
            }
            c.strokeStyle = ink; c.lineWidth = 2.2;
          }

          // Muzzle / Snout
          if (sp === 'pig') {
            // Iconic cute oval rosy pig snout with 2 nostrils!
            const sg = c.createRadialGradient(-r * 0.08, r * 0.04, 2, 0, r * 0.12, r * 0.32);
            sg.addColorStop(0, '#ffb8c4'); sg.addColorStop(0.65, P.muz); sg.addColorStop(1, '#d96e80');
            c.fillStyle = sg; c.strokeStyle = ink; c.lineWidth = 1.9;
            c.beginPath(); c.ellipse(0, r * 0.12, r * 0.28, r * 0.20, 0, 0, Math.PI * 2); c.fill(); c.stroke();
            c.fillStyle = '#6e2835';
            for (const sx of [-1, 1]) {
              c.beginPath(); c.ellipse(sx * r * 0.095, r * 0.12, r * 0.042, r * 0.065, sx * 0.12, 0, Math.PI * 2); c.fill();
            }
            c.fillStyle = 'rgba(255,255,255,0.45)';
            c.beginPath(); c.ellipse(-r * 0.10, r * 0.03, r * 0.06, r * 0.03, -0.3, 0, Math.PI * 2); c.fill();
          } else if (sp !== 'tiger') {
            const mzY = sp === 'wolf' ? r * 0.18 : r * 0.16;
            const mzX = sp === 'wolf' ? r * 0.30 : r * 0.35;
            c.fillStyle = P.muz; c.strokeStyle = 'rgba(43,22,10,0.4)'; c.lineWidth = 1.4;
            c.beginPath(); c.ellipse(0, mzY, mzX, r * 0.26, 0, 0, Math.PI * 2); c.fill(); c.stroke();
            const mg = c.createRadialGradient(-mzX * 0.3, mzY - r * 0.1, 1, 0, mzY, mzX);
            mg.addColorStop(0, 'rgba(255,255,255,0.42)'); mg.addColorStop(1, 'rgba(0,0,0,0.06)');
            c.fillStyle = mg; c.fill();
          } else {
            c.fillStyle = P.muz; c.beginPath(); c.ellipse(0, r * 0.18, r * 0.23, r * 0.19, 0, 0, Math.PI * 2); c.fill();
          }
          c.strokeStyle = ink;

          // Nose (for bear, wolf, tiger)
          if (sp === 'tiger') {
            c.fillStyle = '#e87e8a'; c.lineWidth = 1.5;
            c.beginPath(); c.moveTo(-r * 0.10, r * 0.06); c.lineTo(r * 0.10, r * 0.06); c.lineTo(0, r * 0.17); c.closePath(); c.fill(); c.stroke();
          } else if (sp !== 'pig') {
            const nw = sp === 'wolf' ? r * 0.16 : r * 0.15;
            const ny = sp === 'wolf' ? r * 0.09 : r * 0.05;
            c.fillStyle = '#1f120b'; c.beginPath(); c.ellipse(0, ny, nw, nw * 0.68, 0, 0, Math.PI * 2); c.fill();
            c.fillStyle = 'rgba(255,255,255,0.65)'; c.beginPath(); c.arc(-nw * 0.28, ny - nw * 0.24, nw * 0.24, 0, Math.PI * 2); c.fill();
          }

          // Rosy storybook cheeks
          if (sp === 'bear' || sp === 'pig' || sp === 'tiger') {
            c.fillStyle = sp === 'pig' ? 'rgba(235, 92, 118, 0.38)' : 'rgba(235, 110, 102, 0.36)';
            for (const sx of [-1, 1]) { c.beginPath(); c.ellipse(sx * r * 0.45, r * 0.12, r * 0.12, r * 0.075, 0, 0, Math.PI * 2); c.fill(); }
          }

          // Mouth
          byMouth(c, r, g, sp === 'pig' ? r * 0.35 : (sp === 'wolf' ? r * 0.29 : r * 0.27), happy || sp === 'wolf', sp === 'wolf');

          // Eyes + Brows
          const eY = sp === 'pig' ? -r * 0.16 : (sp === 'tiger' ? -r * 0.14 : -r * 0.17);
          const eX = sp === 'pig' ? r * 0.29 : r * 0.27;
          const eS = sp === 'pig' ? r * 0.115 : r * 0.125;
          for (const sx of [-1, 1]) {
            if (sp === 'pig' && happy && g.state !== 'bonked') {
              // Happy smiling curved pig eyes like the preview!
              c.strokeStyle = ink; c.lineWidth = 2.4;
              c.beginPath(); c.arc(sx * eX, eY + eS * 0.25, eS * 0.85, Math.PI * 1.15, Math.PI * 1.85); c.stroke();
            } else {
              byEye(c, sx * eX, eY, eS, P, g, sx, sp === 'wolf' || sp === 'tiger');
            }
            if (g.state !== 'bonked') {
              c.strokeStyle = sp === 'bear' ? P.dark : ink; c.lineWidth = 1.9;
              c.beginPath();
              if (sp === 'wolf') {
                c.moveTo(sx * (eX + eS * 0.95), eY - eS * 1.45); c.lineTo(sx * (eX - eS * 0.85), eY - eS * 1.12);
              } else {
                c.arc(sx * eX, eY - eS * 0.85, eS * 0.9, Math.PI * 1.18, Math.PI * 1.82);
              }
              c.stroke();
            }
          }
          byRim(c, 0, -r * 0.04, hrx, hry);
        }

        // 4) Armored Helmet (2-hit critters)
        if (g.kind === 'helmet' && g.hp === 2) {
          const hy = sp === 'croc' ? -r * 0.36 : -r * 0.22, hw = sp === 'croc' ? r * 0.64 : r * 0.70;
          const hg = c.createLinearGradient(-hw, hy - hw, hw, hy);
          hg.addColorStop(0, '#f8fafc'); hg.addColorStop(0.45, '#a3b1c2'); hg.addColorStop(1, '#475569');
          c.fillStyle = hg; c.strokeStyle = ink; c.lineWidth = 2.3;
          c.beginPath(); c.arc(0, hy, hw, Math.PI, Math.PI * 2); c.closePath(); c.fill(); c.stroke();
          c.fillStyle = 'rgba(255,255,255,0.58)'; c.beginPath(); c.ellipse(-hw * 0.38, hy - hw * 0.55, hw * 0.18, hw * 0.1, -0.6, 0, Math.PI * 2); c.fill();
          c.fillStyle = '#facc15'; c.beginPath(); c.roundRect(-hw - r * 0.04, hy - r * 0.05, hw * 2 + r * 0.08, r * 0.12, 4); c.fill(); c.stroke();
        }

        // 5) Cute Paws gripping the hole rim
        if (!happy || sp === 'croc' || sp === 'pig') {
          for (const sx of [-1, 1]) {
            byShade(c, sx * r * 0.45, r * 0.57, r * 0.19, r * 0.145, P);
            c.strokeStyle = sp === 'croc' ? '#fff8e6' : ink; c.lineWidth = 1.4;
            c.beginPath();
            const toes = sp === 'pig' ? [0] : [-0.075, 0, 0.075];
            for (const d of toes) { c.moveTo(sx * r * 0.45 + d * r, r * 0.63); c.lineTo(sx * r * 0.45 + d * r, r * 0.71); }
            c.stroke();
            c.strokeStyle = ink;
          }
        } else {
          const wave = Math.sin(by.time * 12 + slot.x) * 0.16;
          for (const sx of [-1, 1]) {
            c.save(); c.translate(sx * r * 0.54, r * 0.36); c.rotate(sx * (-0.52 + wave));
            c.lineWidth = 2.1; byShade(c, sx * r * 0.21, -r * 0.17, r * 0.20, r * 0.15, P, sx * -0.35);
            c.restore();
          }
        }

        // Golden critter sparkles
        if (isGold) {
          const tw = (Math.sin(by.time * 9 + slot.x) + 1) / 2;
          c.fillStyle = `rgba(255,255,255,${0.5 + tw * 0.5})`;
          for (const [sx, sy, ss] of [[-0.5, -0.6, 0.09], [0.55, -0.3, 0.07], [0.2, -0.75, 0.06]]) {
            const x0 = sx * r, y0 = sy * r, k = ss * r * (0.6 + tw * 0.6);
            c.beginPath(); c.moveTo(x0, y0 - k * 2); c.lineTo(x0 + k * 0.5, y0 - k * 0.5); c.lineTo(x0 + k * 2, y0); c.lineTo(x0 + k * 0.5, y0 + k * 0.5); c.lineTo(x0, y0 + k * 2); c.lineTo(x0 - k * 0.5, y0 + k * 0.5); c.lineTo(x0 - k * 2, y0); c.lineTo(x0 - k * 0.5, y0 - k * 0.5); c.closePath(); c.fill();
          }
        }
      }

      function byDrawGator(c, slot, g) {
        const { x, y, r } = slot;
        const rx = r * 1.12, ry = r * 0.92;

        c.save();
        // Outer drop shadow of recessed hole rim onto green painted wood
        c.fillStyle = 'rgba(14, 32, 16, 0.38)';
        c.beginPath();
        c.ellipse(x + 2, y + 6, rx * 1.16, ry * 1.16, 0, 0, Math.PI * 2);
        c.fill();

        // Vintage Cream -> Red -> Gold beveled wooden target rim (matching storybook preview!)
        c.fillStyle = '#e7c667';
        c.strokeStyle = '#2d1c10';
        c.lineWidth = 2.3;
        c.beginPath(); c.ellipse(x, y, rx * 1.14, ry * 1.14, 0, 0, Math.PI * 2); c.fill(); c.stroke();

        c.fillStyle = '#c84232';
        c.beginPath(); c.ellipse(x, y, rx * 1.02, ry * 1.02, 0, 0, Math.PI * 2); c.fill(); c.stroke();

        c.fillStyle = '#f2e1b8';
        c.beginPath(); c.ellipse(x, y, rx * 0.90, ry * 0.90, 0, 0, Math.PI * 2); c.fill(); c.stroke();

        // Warm wooden inner bevel + deep dark burrow interior
        const holeG = c.createRadialGradient(x, y + ry * 0.18, r * 0.08, x, y, rx * 0.86);
        holeG.addColorStop(0, '#0c0704');
        holeG.addColorStop(0.66, '#1f130a');
        holeG.addColorStop(0.88, '#4a2b14');
        holeG.addColorStop(1, '#683f20');
        c.fillStyle = holeG;
        c.beginPath(); c.ellipse(x, y, rx * 0.81, ry * 0.81, 0, 0, Math.PI * 2); c.fill();
        c.strokeStyle = '#24140a'; c.lineWidth = 2; c.stroke();

        // Clip emerging critter cleanly inside bottom arc of hole, open above!
        if (g.pop > 0.02) {
          c.save();
          c.beginPath();
          c.moveTo(x - rx * 1.38, y - ry * 2.25);
          c.lineTo(x + rx * 1.38, y - ry * 2.25);
          c.lineTo(x + rx * 1.38, y + ry * 0.06);
          c.ellipse(x, y, rx * 0.81, ry * 0.81, 0, 0, Math.PI, false);
          c.lineTo(x - rx * 1.38, y + ry * 0.06);
          c.closePath();
          c.clip();

          const riseY = y + ry * 0.92 - g.pop * (ry * 1.05);
          const hasAnimSpr = g.kind !== 'bomb' && window.BY_CRITTER_SPRITES && window.BY_CRITTER_SPRITES[g.species === 'boar' ? 'pig' : (g.species || 'bear')] && window.BY_CRITTER_SPRITES[g.species === 'boar' ? 'pig' : (g.species || 'bear')].anim;
          const squash = (g.state === 'bonked' && !hasAnimSpr) ? 0.78 : 1.0;

          c.translate(x, riseY);
          c.scale(1 / Math.sqrt(squash), squash);

          if (g.kind === 'bomb') {
            const bg = c.createRadialGradient(-r * 0.26, -r * 0.28, 3, 0, 0, r * 0.82);
            bg.addColorStop(0, '#646c7a'); bg.addColorStop(0.45, '#2b2f38'); bg.addColorStop(1, '#111318');
            c.fillStyle = bg; c.strokeStyle = '#18100c'; c.lineWidth = 2.6;
            c.beginPath(); c.arc(0, 0, r * 0.74, 0, Math.PI * 2); c.fill(); c.stroke();
            c.fillStyle = '#475569';
            c.beginPath(); c.roundRect(-r * 0.22, -r * 0.86, r * 0.44, r * 0.22, 4); c.fill(); c.stroke();
            c.strokeStyle = '#e8cfa0'; c.lineWidth = 3.2; c.lineCap = 'round';
            c.beginPath(); c.moveTo(0, -r * 0.84); c.quadraticCurveTo(r * 0.26, -r * 1.15, r * 0.44, -r * 0.96); c.stroke();
            c.fillStyle = Math.sin(by.time * 26) > 0 ? '#fde047' : '#f97316';
            c.beginPath(); c.arc(r * 0.46, -r * 0.95, 6.5, 0, Math.PI * 2); c.fill();
            c.strokeStyle = '#ef4444'; c.lineWidth = 4; c.lineCap = 'round';
            c.beginPath(); c.moveTo(-10, -8); c.lineTo(10, 12); c.moveTo(10, -8); c.lineTo(-10, 12); c.stroke();
          } else {
            byDrawCritter(c, r, g, slot);
          }
          c.restore();

          // Comic Dizzy Stars & Curly Squiggle ABOVE hole when bonked!
          if (g.state === 'bonked' && g.kind !== 'bomb') {
            c.save();
            const sy = y - ry * 0.95;
            const drawMiniStar = (sx, sy0, sr) => {
              c.fillStyle = '#fde047'; c.strokeStyle = '#2b160a'; c.lineWidth = 1.6;
              c.beginPath();
              for (let k = 0; k < 10; k++) {
                const a = (k / 10) * Math.PI * 2 - Math.PI / 2;
                const rad = k % 2 === 0 ? sr : sr * 0.46;
                if (k === 0) c.moveTo(sx + Math.cos(a) * rad, sy0 + Math.sin(a) * rad);
                else c.lineTo(sx + Math.cos(a) * rad, sy0 + Math.sin(a) * rad);
              }
              c.closePath(); c.fill(); c.stroke();
            };
            const stAng = (by.time || 0) * 5.2;
            for (let si = 0; si < 3; si++) {
              const sa = stAng + (si * Math.PI * 2) / 3;
              const sx0 = x + Math.cos(sa) * r * 0.66;
              const sy0 = sy + Math.sin(sa) * r * 0.18;
              drawMiniStar(sx0, sy0, 6.2 + (si === 0 ? 1.5 : 0));
            }
            c.strokeStyle = '#2b160a'; c.lineWidth = 2; c.lineCap = 'round';
            c.beginPath();
            c.moveTo(x - r * 0.58, sy - 4);
            c.bezierCurveTo(x - r * 0.42, sy - 18, x - r * 0.28, sy + 4, x - r * 0.44, sy + 2);
            c.stroke();
            c.restore();
          }
        }

        // Front target rim lip so critter sits snugly inside the circular opening
        c.strokeStyle = '#f2e1b8';
        c.lineWidth = 4;
        c.beginPath(); c.ellipse(x, y, rx * 0.86, ry * 0.86, 0, 0.14, Math.PI - 0.14); c.stroke();
        c.strokeStyle = '#c84232';
        c.lineWidth = 4.4;
        c.beginPath(); c.ellipse(x, y, rx * 0.98, ry * 0.98, 0, 0.14, Math.PI - 0.14); c.stroke();
        c.strokeStyle = '#2d1c10';
        c.lineWidth = 2.2;
        c.beginPath(); c.ellipse(x, y, rx * 1.13, ry * 1.13, 0, 0.12, Math.PI - 0.12); c.stroke();
        c.restore();
      }

      function byRender() {
        const c = byCtx;
        const w = byView.w;
        const h = byView.h;
        c.setTransform(byView.dpr, 0, 0, byView.dpr, 0, 0);

        const cab = byView.cabRect;
        const led = by.spec ? by.spec.ledColor : '#f6d448';

        const byBgId = typeof gnGetActiveBgId === 'function' ? gnGetActiveBgId('buaya') : 'arcade';
        if (byBgId !== 'arcade' && typeof gnDrawIndonesianBg === 'function') {
          gnDrawIndonesianBg(c, w, h, byBgId, by.time);
        } else {
          // Nano Banana Illustrated Pasar Malam Arcade Booth BG (fallback to wood texture)
          if (!(window.GN_NB && window.GN_NB.drawCover(c, 'by_bg', w, h, 1))) {
            const pat = c.createPattern(byGetWoodTex(), 'repeat');
            c.fillStyle = pat || '#5a361e';
            c.fillRect(0, 0, w, h);
          }
          const vig = c.createRadialGradient(w * 0.5, h * 0.42, Math.min(w, h) * 0.18, w * 0.5, h * 0.5, Math.max(w, h) * 0.78);
          vig.addColorStop(0, 'rgba(255, 220, 165, 0.14)');
          vig.addColorStop(0.6, 'rgba(30, 14, 5, 0.20)');
          vig.addColorStop(1, 'rgba(14, 6, 2, 0.62)');
          c.fillStyle = vig;
          c.fillRect(0, 0, w, h);
          // Cozy glowing fairy string lights across top corners!
          byDrawFairyLights(c, w, by.time || 0);
        }

        let sx = 0, sy = 0;
        if (by.shakeTime > 0) {
          const m = by.shakeAmp * (by.shakeTime / 0.18);
          sx = (Math.random() - 0.5) * 2 * m;
          sy = (Math.random() - 0.5) * 2 * m;
        }

        c.save();
        c.translate(sx, sy);

        // Deep grounded cabinet shadow onto wood tabletop
        c.fillStyle = 'rgba(12, 5, 1, 0.52)';
        c.beginPath(); c.roundRect(cab.x + 5, cab.y + 12, cab.w, cab.h, 14); c.fill();

        // Nano Banana 3D Storybook Carved Oak Cabinet Board (blends seamlessly with bamboo booth!)
        const hasByBoard = false; // v199: clean classic wooden Whac-A-Mole board so GOAL/TIME/SCORE stay crisp
        if (hasByBoard) {
          c.drawImage(window.GN_NB.img('by_board'), cab.x - 6, cab.y - 6, cab.w + 12, cab.h + 12);
        }
        // Rich Oak Wooden Arcade Frame
        const frameW = 15;
        const woodG = c.createLinearGradient(cab.x, cab.y, cab.x + cab.w, cab.y + cab.h);
        woodG.addColorStop(0, '#ab6b3a');
        woodG.addColorStop(0.45, '#864c24');
        woodG.addColorStop(1, '#5d3115');
        c.fillStyle = woodG;
        c.strokeStyle = '#241106';
        c.lineWidth = 3;
        if (!hasByBoard) { c.beginPath(); c.roundRect(cab.x, cab.y, cab.w, cab.h, 12); c.fill(); c.stroke(); }

        // Inner bevel highlight on frame
        c.strokeStyle = 'rgba(255, 224, 172, 0.28)';
        c.lineWidth = 1.6;
        c.beginPath(); c.roundRect(cab.x + 3, cab.y + 3, cab.w - 6, cab.h - 6, 9); c.stroke();

        // Fever glow trim on wood border
        if (by.combo >= 5 || by.ledFlash > 0.1) {
          c.save();
          c.strokeStyle = by.combo >= 5 ? '#facc15' : led;
          c.globalAlpha = by.combo >= 5 ? 0.72 : by.ledFlash * 0.5;
          c.lineWidth = 4;
          c.beginPath(); c.roundRect(cab.x - 1, cab.y - 1, cab.w + 2, cab.h + 2, 13); c.stroke();
          c.restore();
        }

        // Mitered Corner Lines on Frame
        c.strokeStyle = 'rgba(36, 17, 6, 0.45)';
        c.lineWidth = 1.8;
        c.beginPath();
        c.moveTo(cab.x, cab.y); c.lineTo(cab.x + frameW, cab.y + frameW);
        c.moveTo(cab.x + cab.w, cab.y); c.lineTo(cab.x + cab.w - frameW, cab.y + frameW);
        c.moveTo(cab.x, cab.y + cab.h); c.lineTo(cab.x + frameW, cab.y + cab.h - frameW);
        c.moveTo(cab.x + cab.w, cab.y + cab.h); c.lineTo(cab.x + cab.w - frameW, cab.y + cab.h - frameW);
        c.stroke();

        // Top Retro Dark-Wood Marquee Scoreboard
        const sbX = cab.x + frameW;
        const sbY = cab.y + frameW;
        const sbW = cab.w - frameW * 2;
        const sbH = 52;
        const sbG = c.createLinearGradient(sbX, sbY, sbX, sbY + sbH);
        sbG.addColorStop(0, '#3a2417'); sbG.addColorStop(1, '#22140c');
        if (!hasByBoard) { c.fillStyle = sbG; c.fillRect(sbX, sbY, sbW, sbH); }
        c.strokeStyle = '#d4a359';
        c.lineWidth = 2.2;
        c.strokeRect(sbX, sbY, sbW, sbH);

        const isLvl = by.mode === 'level';
        const ms = isLvl ? byStarMilestones() : null;
        const starsNow = isLvl ? (by.score >= ms.s3 ? 3 : (by.score >= ms.s2 ? 2 : (by.score >= ms.s1 ? 1 : 0))) : 0;
        const nextGoal = isLvl ? (starsNow === 0 ? ms.s1 : (starsNow === 1 ? ms.s2 : ms.s3)) : by.target;
        const goalLbl = by.mode === 'endless' ? 'BEST' : (isLvl ? (starsNow === 0 ? ' GOAL' : (starsNow === 1 ? ' GOAL' : ' GOAL')) : 'GOAL');
        const cols = [
          { lbl: goalLbl, val: by.mode === 'endless' ? meta.byEndless.bestScore : nextGoal, col: '#f7c948' },
          { lbl: 'TIME', val: Math.max(0, Math.ceil(by.timeLeft)), col: by.timeLeft <= 6 ? '#f87171' : '#f47b43' },
          { lbl: by.combo >= 5 ? (settings.lang === 'en' ? 'SCORE 2x' : 'SKOR 2x') : 'SCORE', val: by.score, col: by.combo >= 5 ? '#fde047' : '#85e09b' }
        ];
        cols.forEach((col, i) => {
          const cx = sbX + (sbW / 3) * (i + 0.5);
          c.fillStyle = 'rgba(255, 240, 200, 0.78)';
          c.font = '800 9.5px GNWMarks,monospace';
          c.textAlign = 'center';
          c.fillText(col.lbl, cx, sbY + (isLvl ? 12 : 15));
          c.fillStyle = col.col;
          c.font = isLvl ? '900 19px GNWMarks,"Courier New", monospace' : '900 22px "Courier New", monospace';
          c.fillText(String(col.val), cx, sbY + (isLvl ? 33 : 41));
        });
        if (isLvl && ms) {
          const tiers = [
            { tag: `${ms.s1}`, hit: by.score >= ms.s1 },
            { tag: `${ms.s2}`, hit: by.score >= ms.s2 },
            { tag: `${ms.s3}`, hit: by.score >= ms.s3 }
          ];
          c.font = '800 9.5px GNWMarks,monospace';
          c.textAlign = 'center';
          tiers.forEach((tr, i) => {
            const tx = sbX + (sbW / 3) * (i + 0.5);
            c.fillStyle = tr.hit ? '#fde047' : 'rgba(255, 240, 200, 0.45)';
            c.fillText(tr.tag, tx, sbY + 47);
          });
        }

        // Vintage Worn Forest-Green Painted Board Surface
        const fx = cab.x + frameW;
        const fy = sbY + sbH + 6;
        const fw = cab.w - frameW * 2;
        const fh = cab.y + cab.h - frameW - fy;
        const deckGrad = c.createRadialGradient(fx + fw * 0.45, fy + fh * 0.42, 20, fx + fw * 0.5, fy + fh * 0.5, Math.max(fw, fh) * 0.74);
        deckGrad.addColorStop(0, '#5ba665');
        deckGrad.addColorStop(0.58, '#41824d');
        deckGrad.addColorStop(1, '#2b5f35');
        if (!hasByBoard) { c.fillStyle = deckGrad; c.fillRect(fx, fy, fw, fh); }
        const fPat = c.createPattern(byGetFeltTex(), 'repeat');
        if (fPat) { c.fillStyle = fPat; c.fillRect(fx, fy, fw, fh); }
        // Inner shadow around green playfield recess
        c.strokeStyle = 'rgba(16, 36, 18, 0.42)';
        c.lineWidth = 4;
        c.strokeRect(fx + 2, fy + 2, fw - 4, fh - 4);
        c.strokeStyle = '#241106';
        c.lineWidth = 2.4;
        c.strokeRect(fx, fy, fw, fh);

        // Vintage Red & Cream Decorative Ring Track behind the 5 holes!
        const ringCx = fx + fw * 0.5;
        const ringCy = fy + fh * 0.50;
        const ringRx = fw * 0.37;
        const ringRy = fh * 0.37;
        c.save();
        c.strokeStyle = '#c84232';
        c.lineWidth = 5.5;
        c.beginPath(); c.ellipse(ringCx, ringCy, ringRx, ringRy, 0, 0, Math.PI * 2); c.stroke();
        c.strokeStyle = '#f2e1b8';
        c.lineWidth = 2.8;
        c.beginPath(); c.ellipse(ringCx, ringCy, ringRx - 6, ringRy - 6, 0, 0, Math.PI * 2); c.stroke();
        c.restore();

        // 4 Golden Brass Slotted Screws in the felt corners
        const screwPad = 14;
        [[fx + screwPad, fy + screwPad], [fx + fw - screwPad, fy + screwPad],
         [fx + screwPad, fy + fh - screwPad], [fx + fw - screwPad, fy + fh - screwPad]].forEach(([bx, by0]) => {
          c.fillStyle = '#e5b842'; c.strokeStyle = '#3b240c'; c.lineWidth = 1.6;
          c.beginPath(); c.arc(bx, by0, 5.5, 0, Math.PI * 2); c.fill(); c.stroke();
          c.beginPath(); c.moveTo(bx - 3.5, by0 - 2.5); c.lineTo(bx + 3.5, by0 + 2.5); c.stroke();
        });

        // Antique Brass Corner L-Brackets on the wooden frame (matching preview!)
        const drawCornerBracket = (cx0, cy0, dx, dy) => {
          const L = 26, T = 9;
          const bg = c.createLinearGradient(cx0, cy0, cx0 + dx * L, cy0 + dy * L);
          bg.addColorStop(0, '#f2d06b'); bg.addColorStop(0.55, '#c79738'); bg.addColorStop(1, '#7a5217');
          c.fillStyle = bg; c.strokeStyle = '#2d1a08'; c.lineWidth = 1.6;
          c.beginPath();
          c.moveTo(cx0, cy0);
          c.lineTo(cx0 + dx * L, cy0);
          c.lineTo(cx0 + dx * L, cy0 + dy * T);
          c.lineTo(cx0 + dx * T, cy0 + dy * T);
          c.lineTo(cx0 + dx * T, cy0 + dy * L);
          c.lineTo(cx0, cy0 + dy * L);
          c.closePath(); c.fill(); c.stroke();
          // Tiny brass rivets
          c.fillStyle = '#5a3a0e';
          c.beginPath();
          c.arc(cx0 + dx * (L - 5), cy0 + dy * (T * 0.5), 1.8, 0, Math.PI * 2);
          c.arc(cx0 + dx * (T * 0.5), cy0 + dy * (L - 5), 1.8, 0, Math.PI * 2);
          c.fill();
        };
        drawCornerBracket(cab.x - 1, cab.y - 1, 1, 1);
        drawCornerBracket(cab.x + cab.w + 1, cab.y - 1, -1, 1);
        drawCornerBracket(cab.x - 1, cab.y + cab.h + 1, 1, -1);
        drawCornerBracket(cab.x + cab.w + 1, cab.y + cab.h + 1, -1, -1);

        // Draw all 5 Critter Holes in top-to-bottom depth order
        for (let i = 0; i < 5; i++) {
          byDrawGator(c, byView.slots[i], by.gators[i]);
        }

        // Tactile Storybook Wooden Toy Mallet Swing!
        const mal = BY_MALLETS.find(m => m.id === settings.byMalletId) || BY_MALLETS[0];
        const isClassicWood = mal.id === 'red';
        const mHead = isClassicWood ? '#d49452' : mal.head;
        const mBand = isClassicWood ? '#c84232' : mal.rim;
        for (const sw of by.swings) {
          const ang = sw.t < 0.42 ? (0.52 - (sw.t / 0.42) * 0.86) : (-0.34 + ((sw.t - 0.42) / 0.58) * 0.38);
          const K = Math.max(1.45, Math.min(1.85, byView.slots[0] ? byView.slots[0].r / 30 : 1.6));
          c.save();
          c.globalAlpha = Math.max(0, 1 - Math.max(0, sw.t - 0.55) / 0.45);
          c.translate(sw.x + 20 * K, sw.y - 10 + 56.6 * K);
          c.scale(K, K);
          if (sw.t < 0.55) {
            c.strokeStyle = 'rgba(255, 250, 232, 0.78)';
            c.lineWidth = 2.4; c.lineCap = 'round';
            c.beginPath(); c.arc(0, 0, 70, -1.85, -0.75); c.stroke();
            c.lineWidth = 1.6;
            c.beginPath(); c.arc(0, 0, 80, -1.75, -0.85); c.stroke();
          }
          c.rotate(ang);
          // Nano Banana Wooden Carnival Mallet Sprite (mapped to BY_MALLETS shop!)
          const malCellMap = { red: 3, wood: 0, gold: 1, squeak: 2, neon: 7, thunder: 6 };
          const malCell = malCellMap[mal.id] !== undefined ? malCellMap[mal.id] : 0;
          if (false && window.GN_NB && window.GN_NB.img('by_props')) { // v202: classic original mallet
            c.save();
            c.rotate(-0.55);
            window.GN_NB.drawCell(c, 'by_props', 4, 2, malCell, -56, -98, 112, 112);
            c.restore();
          } else {
            const hg = c.createLinearGradient(-7, 0, 7, 0);
            hg.addColorStop(0, '#6e3a16'); hg.addColorStop(0.42, mal.handle || '#c98848'); hg.addColorStop(1, '#4a230c');
            c.fillStyle = hg; c.strokeStyle = '#241106'; c.lineWidth = 2;
            c.beginPath(); c.roundRect(-5.5, -50, 11, 58, 5); c.fill(); c.stroke();
            c.fillStyle = mHead; c.beginPath(); c.roundRect(-29, -78, 58, 36, 11); c.fill(); c.stroke();
          }
          c.restore();
        }

        // Particles & Popups
        for (const p of by.particles) {
          const t0 = p.life / p.maxLife;
          c.save(); c.globalAlpha = Math.max(0, 1 - t0); c.fillStyle = p.color;
          c.beginPath(); c.arc(p.x, p.y, p.r, 0, Math.PI * 2); c.fill(); c.restore();
        }
        for (const ft of by.popTexts) {
          gnDrawComicPop(c, ft.x, ft.y, ft.text, ft.color || '#ffe082', ft.life / Math.max(0.01, ft.maxLife), { size: 23 });
        }
        c.restore();
      }

      byCanvas.addEventListener('pointerdown', (e) => {
        sound.unlock();
        if (activeView !== 'buaya' || by.phase !== 'playing') return;
        const rect = byCanvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        for (let i = 0; i < byView.slots.length; i++) {
          const s = byView.slots[i];
          const hitR = s.r * 1.38;
          if (Math.hypot(x - s.x, y - s.y) <= hitR) {
            e.preventDefault();
            byTapSlot(i);
            return;
          }
        }
      }, { passive: false });

      // Pukul Binatang Menu & Overlay Bindings
      document.getElementById('btn-bym-back').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); showView('hub'); });
      document.getElementById('btn-bym-settings').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); openSettings('buayaMenu'); });
      document.getElementById('btn-bym-continue').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startBuayaMatch('level', meta.byLevels.highestUnlocked); });
      document.getElementById('btn-by-daily').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startBuayaMatch('daily', 1); });
      document.getElementById('btn-by-endless').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startBuayaMatch('endless', 1); });

      document.getElementById('btn-by-pause').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); openPauseMenu(); });
      document.getElementById('btn-by-menu').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); openPauseMenu(); });
      document.getElementById('btn-by-restart').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startBuayaMatch(by.mode, by.level); });
      document.getElementById('btn-by-intro-ok').addEventListener('click', () => {
        sound.unlock(); sound.playUiTap();
        settings.seenByTutorial = true; saveSettings();
        document.getElementById('overlay-by-intro').classList.add('hidden');
        by.phase = 'playing';
      });
      document.getElementById('btn-by-end-next').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startBuayaMatch('level', by.level + 1); });
      document.getElementById('btn-by-end-replay').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startBuayaMatch(by.mode, by.level); });
      document.getElementById('btn-by-end-levels').addEventListener('click', () => {
        sound.unlock(); sound.playUiTap(); closeOverlays();
        byActiveChapter = Math.floor((by.level - 1) / 10);
        showView('buayaMenu');
      });
      document.getElementById('btn-by-end-quit').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); closeOverlays(); showView('hub'); });
      window.addEventListener('resize', byResize);
      window.addEventListener('orientationchange', () => setTimeout(byResize, 120));


      
      
      function byPrepareCoachShowcase(active) {
        if (!active) {
          if (by._coachSaved) {
            const sv = by._coachSaved;
            by._coachSaved = null;
            by.gators = sv.gators;
          }
          return;
        }
        if (!by._coachSaved) {
          by._coachSaved = {
            gators: Array.isArray(by.gators) ? by.gators.map(g => ({ ...g })) : []
          };
        }
        // Stage critters right inside the holes:
        // Slot 0 (top-left): Regular critter, Slot 1 (top-right): Golden critter,
        // Slot 2 (center): Helmeted critter (2x tap), Slot 4 (bottom-right): Bomb!
        by.gators = [
          { state: 'up', pop: 1, holdTimer: 99, bonkTimer: 0, kind: 'normal', species: 'bear', hp: 1, jawPhase: 0.4 },
          { state: 'up', pop: 1, holdTimer: 99, bonkTimer: 0, kind: 'gold',   species: 'tiger', hp: 1, jawPhase: 1.2 },
          { state: 'up', pop: 1, holdTimer: 99, bonkTimer: 0, kind: 'helmet', species: 'pig', hp: 2, jawPhase: 2.0 },
          { state: 'hidden', pop: 0, holdTimer: 0, bonkTimer: 0, kind: 'normal', species: 'croc', hp: 1, jawPhase: 0 },
          { state: 'up', pop: 1, holdTimer: 99, bonkTimer: 0, kind: 'bomb',   species: 'wolf', hp: 1, jawPhase: 0.8 }
        ];
        if (typeof byRender === 'function') byRender();
      }

      Object.assign(window, { by, byView, byPrepareCoachShowcase, byRender, byResize, byUpdate, renderBuayaMenu, startBuayaMatch });
      if (window._gnMarkGameReady) window._gnMarkGameReady('buaya');
})();

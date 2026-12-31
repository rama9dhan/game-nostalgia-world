(() => {
  'use strict';
/* =====================================================================
         9J. LEMPAR GELANG ENGINE (Pasar Malam Ring Toss: 2.5D Prize Booth)
         ===================================================================== */

      const GL_CHAPTERS = [
        { id: 0, nameId: 'Lapak Jajan (1–10)', nameEn: 'Snack Stall (1–10)', start: 1, end: 10 },
        { id: 1, nameId: 'Barisan Sirup (11–20)', nameEn: 'Syrup Row (11–20)', start: 11, end: 20 },
        { id: 2, nameId: 'Rak Hadiah (21–30)', nameEn: 'Prize Rack (21–30)', start: 21, end: 30 },
        { id: 3, nameId: 'Angin Malam (31–40)', nameEn: 'Night Breeze (31–40)', start: 31, end: 40 },
        { id: 4, nameId: 'Jackpot Pasar (41–50)', nameEn: 'Fair Jackpot (41–50)', start: 41, end: 50 }
      ];

      window.glActiveChapter = window.glActiveChapter || 0;

      function buildGelangLevelSpec(lvl) { return applyDifficultyToSpec(_raw_buildGelangLevelSpec(lvl)); }
      function _raw_buildGelangLevelSpec(lvl) {
        const rand = mulberry32(lvl * 4813 + 77621);
        const chap = Math.floor((lvl - 1) / 10);
        const goalPrizes = Math.min(6, 2 + Math.floor((lvl - 1) / 10) + (lvl >= 6 && lvl <= 10 ? 1 : 0));
        const maxRings = Math.max(goalPrizes + 4, goalPrizes + 5 - Math.floor(chap * 0.2));
        const wind = lvl < 31 ? 0 : (rand() > 0.5 ? 1 : -1) * Math.min(90, 35 + (lvl - 30) * 3);
        const moveBack = lvl >= 41;
        const timeSec = Math.max(48, Math.round(38 + goalPrizes * 7.2 - (lvl - 1) * 0.24));
        return {
          level: lvl,
          goalPrizes,
          maxRings,
          timeSec,
          wind,
          moveBack,
          seed: lvl * 913 + 42,
          star2Left: 1,
          star3Left: 2
        };
      }

      const glCanvas = document.getElementById('gelang-canvas');
      const glCtx = glCanvas.getContext('2d', { alpha: false });
      const glView = { w: 360, h: 640, dpr: 1, cx: 180, scale: 1, rowYs: [230, 308, 392], startY: 540 };

      const gl = {
        mode: 'level', // 'level' | 'daily' | 'endless'
        level: 1,
        wave: 1,
        spec: null,
        phase: 'playing', // 'playing' | 'paused' | 'ended'
        phaseBeforePause: 'playing',
        ringsLeft: 6,
        wonPrizes: 0,
        goalPrizes: 3,
        score: 0,
        endlessPrizes: 0,
        targets: [], // 3 rows of pasar malam prizes (boxes, syrup bottles, biscuit tins, gold jackpot!)
        tossedRings: [],
        readyRing: true,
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

      function glResize() {
        const prevCx = glView.cx;
        const prevScale = glView.scale || 1;
        const w = Math.max(1, window.innerWidth);
        const h = Math.max(1, window.innerHeight);
        const dpr = getTargetDpr();
        glView.w = w;
        glView.h = h;
        glView.dpr = dpr;
        glCanvas.width = Math.round(w * dpr);
        glCanvas.height = Math.round(h * dpr);

        glView.cx = w * 0.5;
        glView.scale = Math.min(w / 390, h / 690);
        const sb = gnSafeBounds('view-gelang', { minTop: 94, minBot: 60 });
        glView.startY = Math.min(h - sb.bot - 34, h * 0.82);
        const r0 = Math.max(sb.top + 96, h * 0.34);
        const r2 = Math.min(glView.startY - 94, Math.max(r0 + 110, h * 0.60));
        glView.rowYs = [r0, (r0 + r2) * 0.5, r2];

        if (gl.targets && gl.targets.length && prevScale > 0) {
          const ratio = glView.scale / prevScale;
          for (const tg of gl.targets) {
            tg.baseX = glView.cx + (tg.baseX - prevCx) * ratio;
            tg.x = glView.cx + (tg.x - prevCx) * ratio;
            if (glView.rowYs[tg.row] !== undefined) tg.y = glView.rowYs[tg.row];
          }
        }
      }

      function renderGelangMenu() {
        document.getElementById('gl-bank-stars').textContent = String(getAvailableStars());
        document.getElementById('glm-progress-title').textContent = `Level ${meta.glLevels.highestUnlocked} / ${GL_TOTAL_LEVELS}`;
        document.getElementById('glm-progress-stars').textContent = t('starsProgress')(getGelangLevelStars(), GL_TOTAL_LEVELS * 3);
        document.getElementById('btn-glm-continue').textContent = t('continueLvl')(meta.glLevels.highestUnlocked);

        const done = isDailyDone('gelang');
        const db = document.getElementById('gl-daily-badge');
        db.textContent = done ? t('dailyDone') : '+3 ';
        db.classList.toggle('done', done);
        document.getElementById('gl-daily-sub').textContent = getTodayKey();

        document.getElementById('gl-endless-badge').textContent = `Best ${meta.glEndless.bestPrizes}`;
        document.getElementById('gl-endless-sub').textContent =
          settings.lang === 'en' ? `Best ${meta.glEndless.bestScore} pts` : `Rekor ${meta.glEndless.bestScore} poin`;

        renderShopDots('glm-ring-dots', GL_RINGS, 'ring', settings.glRingId, 'glRingId', 'glm-ring-name', renderGelangMenu);

        const tabsEl = document.getElementById('gl-chapter-tabs');
        tabsEl.innerHTML = '';
        GL_CHAPTERS.forEach(ch => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `chapter-tab${glActiveChapter === ch.id ? ' active' : ''}`;
          btn.textContent = settings.lang === 'en' ? ch.nameEn : ch.nameId;
          btn.addEventListener('click', () => { sound.unlock(); sound.playUiTap(); glActiveChapter = ch.id; renderGelangMenu(); });
          tabsEl.appendChild(btn);
        });

        const ch = GL_CHAPTERS[glActiveChapter] || GL_CHAPTERS[0];
        const grid = document.getElementById('gl-level-grid');
        grid.innerHTML = '';
        for (let lvl = ch.start; lvl <= ch.end; lvl++) {
          const unlocked = !!settings.unlockAll || (lvl <= meta.glLevels.highestUnlocked);
          const earned = Number(meta.glLevels.stars[String(lvl)]) || 0;
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `lvl-btn${unlocked ? '' : ' locked'}${lvl === meta.glLevels.highestUnlocked ? ' current' : ''}`;
          if (unlocked) {
            const starsHtml = [1, 2, 3].map(n => `<span class="${n <= earned ? 'on' : ''}"></span>`).join('');
            btn.innerHTML = `<span class="lvl-num">${lvl}</span><span class="lvl-stars">${starsHtml}</span>`;
            btn.addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startGelangMatch('level', lvl); });
          } else {
            btn.innerHTML = `<span class="lvl-num">${lvl}</span><span class="lvl-lock"><svg class="ui-ico" style="width:12px;height:12px;" viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"></rect><path d="M8 11V7a4 4 0 0 1 8 0v4"></path></svg></span>`;
            btn.addEventListener('click', () => showToast(settings.lang === 'en' ? `Clear Level ${lvl - 1} to unlock!` : `Kelarin Level ${lvl - 1} dulu ya!`, 1500));
          }
          grid.appendChild(btn);
        }
      }

      function glUpdateHud(bumpPrize = false) {
        const rEl = document.getElementById('gl-rings-val');
        const pEl = document.getElementById('gl-prizes-val');
        rEl.textContent = String(gl.ringsLeft);
        rEl.classList.toggle('low', gl.ringsLeft <= 1);
        pEl.textContent = gl.mode === 'endless' ? String(gl.endlessPrizes) : `${gl.wonPrizes}/${gl.goalPrizes}`;
        if (bumpPrize) { pEl.classList.remove('bump'); void pEl.offsetWidth; pEl.classList.add('bump'); }
      }

      function glSpawnStall(spec, keepRings = false) {
        gl.spec = spec;
        if (!keepRings) gl.ringsLeft = spec.maxRings;
        gl.wonPrizes = 0;
        gl.goalPrizes = spec.goalPrizes;
        gl.tossedRings = [];
        gl.readyRing = true;
        gl.reloadTimer = 0;
        gl.settleTimer = 0;
        gl.timeSec = (gl.mode === 'level' || gl.mode === 'daily') ? (spec.timeSec || 55) : 0;
        gl.timeLeft = gl.timeSec;
        gl.lastWholeSec = Math.ceil(gl.timeLeft);
        gl.timedOut = false;
        if (gl.timeSec > 0) gnTimerShow(gl.timeLeft, 12); else gnTimerHide();
        gl.particles = [];
        gl.popTexts = [];
        gl.phase = 'playing';

        const rand = mulberry32(spec.seed + gl.wave * 71);
        const list = [];
        const s = glView.scale;
        const rowConfigs = [
          { row: 0, count: 3, spread: 86 * s, pScale: 0.78, types: ['gold', 'syrup', 'gold'] },
          { row: 1, count: 4, spread: 74 * s, pScale: 0.90, types: ['box', 'syrup', 'tin', 'box'] },
          { row: 2, count: 4, spread: 84 * s, pScale: 1.02, types: ['box', 'tin', 'syrup', 'box'] }
        ];

        const boxCols = ['#e63946', '#2563eb', '#f59e0b', '#10b981', '#8b5cf6', '#ec4899', '#0d9488', '#ea580c'];
        const syrupCols = ['#16a34a', '#dc2626', '#d97706', '#0284c7', '#7c3aed', '#059669'];
        const tinCols = ['#2563eb', '#e11d48', '#0d9488', '#d97706', '#7c3aed', '#16a34a'];
        const colorOffset = Math.floor(rand() * boxCols.length);
        let slotIdx = 0;
        rowConfigs.forEach(rc => {
          const ry = glView.rowYs[rc.row];
          for (let i = 0; i < rc.count; i++) {
            const xOff = (i - (rc.count - 1) / 2) * rc.spread;
            let type = rc.types[i % rc.types.length];
            if (rc.row === 0 && i === 1) type = 'gold';
            else if (rc.row === 0 && i !== 1) type = (i % 2 === 0) ? 'syrup' : 'tin';
            const cIdx = colorOffset + slotIdx + rc.row * 2;
            slotIdx++;
            const prizeCol = type === 'gold'
              ? '#f5b822'
              : (type === 'syrup' ? syrupCols[cIdx % syrupCols.length]
              : (type === 'tin' ? tinCols[cIdx % tinCols.length] : boxCols[cIdx % boxCols.length]));
            list.push({
              id: `pr-${rc.row}-${i}`,
              row: rc.row,
              baseX: glView.cx + xOff,
              x: glView.cx + xOff,
              y: ry,
              scale: rc.pScale,
              type, // 'box' | 'syrup' | 'tin' | 'gold'
              color: prizeCol,
              pts: type === 'gold' ? 30 : (rc.row === 0 ? 20 : (rc.row === 1 ? 15 : 10)),
              ringed: false,
              ringColor: null,
              wobble: 0
            });
          }
        });
        gl.targets = list;
        glUpdateHud(false);
      }

      function startGelangMatch(mode = 'level', lvl = 1) {
        closeOverlays();
        gl.mode = mode;
        gl.wave = 1;
        gl.score = 0;
        gl.endlessPrizes = 0;
        gl.swiping = false;
        gl.pointerId = null;

        let spec;
        if (mode === 'daily') {
          const dLvl = 12 + (getDailySeed(121) % 34);
          gl.level = dLvl;
          spec = buildGelangLevelSpec(dLvl);
          spec.goalPrizes = 4;
          spec.maxRings = 8;
          document.getElementById('gl-hud-tag').textContent = 'DAILY';
        } else if (mode === 'endless') {
          gl.level = 1;
          spec = buildGelangLevelSpec(4);
          spec.goalPrizes = 999;
          spec.maxRings = 8;
          document.getElementById('gl-hud-tag').textContent = 'WAVE 1';
        } else {
          gl.level = Math.max(1, Math.min(GL_TOTAL_LEVELS, lvl));
          spec = buildGelangLevelSpec(gl.level);
          document.getElementById('gl-hud-tag').textContent = `LVL ${gl.level}`;
        }

        const rDef = GL_RINGS.find(r => r.id === settings.glRingId) || GL_RINGS[0];
        document.getElementById('gl-hud-dot').style.borderColor = rDef.col;
        document.getElementById('gl-hint-pill').classList.remove('fade');

        showView('gelang');
        glResize();
        glSpawnStall(spec, false);

        if (typeof gnCoachMaybeStart === 'function') gnCoachMaybeStart('gelang');
      }

      function glSpawnPop(x, y, text, color = '#ffe082') {
        gl.popTexts.push({ x, y, vy: -46, text, color, life: 0, maxLife: 0.95 });
      }

      function glSpawnBurst(x, y, col, count = 14) {
        for (let i = 0; i < count; i++) {
          const a = Math.random() * Math.PI * 2;
          const spd = 45 + Math.random() * 135;
          gl.particles.push({ x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 35, r: 2.2 + Math.random() * 3.2, color: col, life: 0, maxLife: 0.42 + Math.random() * 0.25 });
        }
      }

      function glComputeToss(dx, dy, includeWind = true) {
        const upDist = Math.max(38, -dy);
        const normUp = Math.min(1.38, Math.max(0.28, upDist / (glView.h * 0.36)));
        // Map swipe length cleanly across the 3 wooden rows (front -> mid -> back)
        const minRowY = glView.rowYs[0] - 18;
        const maxRowY = glView.rowYs[2] + 18;
        const landY = maxRowY - Math.min(1.08, Math.max(0, (normUp - 0.28) / 0.96)) * (maxRowY - minRowY);
        const landX = glView.cx + dx * 1.42 + (includeWind && gl.spec ? gl.spec.wind * 0.35 : 0);
        const flightTime = 0.50 + Math.max(0, (glView.startY - landY) / 900);
        return { startX: glView.cx, startY: glView.startY, landX, landY, flightTime, arcH: 105 * glView.scale + (glView.startY - landY) * 0.25 };
      }

      function glLaunchRing(dx, dy) {
        if (!gl.readyRing || gl.ringsLeft <= 0 || gl.phase !== 'playing' || (gl.mode !== 'endless' && gl.wonPrizes >= gl.goalPrizes)) return;
        const tInfo = glComputeToss(dx, dy, true);
        const rDef = GL_RINGS.find(r => r.id === settings.glRingId) || GL_RINGS[0];
        gl.ringsLeft -= 1;
        gl.readyRing = false;
        gl.reloadTimer = 0.42;

        gl.tossedRings.push({
          t: 0,
          dur: tInfo.flightTime,
          sx: tInfo.startX,
          sy: tInfo.startY,
          lx: tInfo.landX,
          ly: tInfo.landY,
          arcH: tInfo.arcH,
          x: tInfo.startX,
          y: tInfo.startY,
          vx: 0,
          vy: 0,
          state: 'flying', // 'flying' | 'ringed' | 'bouncing' | 'settled'
          life: 0,
          def: rDef,
          targetRef: null
        });
        document.getElementById('gl-hint-pill').classList.add('fade');
        sound.playWhoosh();
        glUpdateHud(false);
      }

      function glFinishMatch(isWin) {
        gl.phase = 'ended';
        gl.swiping = false;
        gl.pointerId = null;
        gnTimerHide();
        const nextBtn = document.getElementById('btn-gl-end-next');
        nextBtn.style.display = 'none';

        if (gl.mode === 'endless') {
          window.gnReportWin?.('gelang',!!(isWin)); sound.playEnd(isWin);
          if (gl.endlessPrizes > meta.glEndless.bestPrizes) meta.glEndless.bestPrizes = gl.endlessPrizes;
          if (gl.score > meta.glEndless.bestScore) meta.glEndless.bestScore = gl.score;
          saveMeta();
          document.getElementById('gl-end-badge').textContent = `Lapak Endless • Wave ${gl.wave}`;
          document.getElementById('gl-end-title').textContent = settings.lang === 'en' ? 'OUT OF RINGS!' : 'HABIS GELANG!';
          document.getElementById('gl-end-stars').innerHTML = `<span class="on"></span>`;
          document.getElementById('gl-end-sub').textContent = t('glEndlessSub')(gl.endlessPrizes, gl.score);
          document.getElementById('gl-end-prizes').textContent = String(gl.endlessPrizes);
          document.getElementById('gl-end-rings').textContent = String(meta.glEndless.bestScore);
        } else {
          const prog = gl.goalPrizes > 0 ? (gl.wonPrizes / gl.goalPrizes) : 0;
          const partial = !isWin && gl.mode === 'level' && prog >= 0.45;
          if (partial) isWin = true;
          window.gnReportWin?.('gelang',!!(isWin)); sound.playEnd(isWin);
          let earned = 0;
          if (isWin) {
            if (gl.mode === 'daily') {
              earned = 3;
              claimDailyBonus('gelang');
            } else {
              if (partial) earned = 1;
              else {
                const tf = gl.timeSec > 0 ? (gl.timeLeft / gl.timeSec) : 0;
                earned = 1;
                if (gl.ringsLeft >= gl.spec.star2Left || tf >= 0.15) earned = 2;
                if (gl.ringsLeft >= gl.spec.star3Left || tf >= 0.35) earned = 3;
              }
              const prev = Number(meta.glLevels.stars[String(gl.level)]) || 0;
              if (earned > prev) meta.glLevels.stars[String(gl.level)] = earned;
              if (gl.level >= meta.glLevels.highestUnlocked && gl.level < GL_TOTAL_LEVELS) {
                meta.glLevels.highestUnlocked = gl.level + 1;
              }
              saveMeta();
              if (gl.level < GL_TOTAL_LEVELS) {
                nextBtn.style.display = '';
                nextBtn.textContent = `${t('nextLevel')} (${gl.level + 1})`;
              }
            }
          }
          const pct = Math.min(99, Math.round(prog * 100));
          document.getElementById('gl-end-badge').textContent = gl.mode === 'daily' ? `${t('dailyTitle')} • ${getTodayKey()}` : `Level ${gl.level}`;
          document.getElementById('gl-end-title').textContent = partial
            ? (settings.lang === 'en' ? 'NICE RUN!' : 'LUMAYAN! LULUS')
            : (isWin ? (settings.lang === 'en' ? 'PRIZE WON!' : 'DAPAT HADIAH!') : (settings.lang === 'en' ? 'OUT OF RINGS' : 'HABIS GELANG'));
          document.getElementById('gl-end-stars').innerHTML = [1, 2, 3].map(n => `<span class="${n <= earned ? 'on' : ''}"></span>`).join('');
          document.getElementById('gl-end-sub').textContent = partial
            ? (settings.lang === 'en' ? `Level cleared! You reached ${pct}% of the prize goal. Try again for more stars!` : `Level lulus! Kamu mencapai ${pct}% target hadiah. Coba lagi buat bintang lebih banyak!`)
            : (isWin ? t('glWinSub') : t('glLoseSub'));
          document.getElementById('gl-end-prizes').textContent = `${gl.wonPrizes}/${gl.goalPrizes}`;
          document.getElementById('gl-end-rings').textContent = String(gl.ringsLeft);
        }
        document.getElementById('overlay-gl-end').classList.remove('hidden');
      }

      function glUpdate(dt) {
        if (gl.phase === 'paused' || gl.phase === 'ended') { gl.swiping = false; gl.pointerId = null; return; }
        gl.time += dt;
        if (gl.timeSec > 0) {
          gl.timeLeft -= dt;
          const nw = gnTickBeep(gl.lastWholeSec, gl.timeLeft);
          if (nw !== gl.lastWholeSec) { gl.lastWholeSec = nw; gnTimerShow(gl.timeLeft, 12); }
          if (gl.timeLeft <= 0) {
            gl.timeLeft = 0; gl.timedOut = true; gnTimerShow(0, 12);
            glFinishMatch(gl.wonPrizes >= gl.goalPrizes);
            return;
          }
        }

        if (!gl.readyRing && gl.ringsLeft > 0 && !(gl.mode !== 'endless' && gl.wonPrizes >= gl.goalPrizes)) {
          gl.reloadTimer -= dt;
          if (gl.reloadTimer <= 0) gl.readyRing = true;
        }

        // Back row prize gentle movement on Chapter 5 (Levels 41+)
        for (const tg of gl.targets) {
          if (tg.wobble > 0) tg.wobble = Math.max(0, tg.wobble - dt * 3.5);
          if (gl.spec.moveBack && tg.row === 0 && !tg.ringed) {
            tg.x = tg.baseX + Math.sin(gl.time * 1.45) * 34 * glView.scale;
          }
        }

        let anyFlying = false;
        for (let i = gl.tossedRings.length - 1; i >= 0; i--) {
          const rg = gl.tossedRings[i];
          if (rg.state === 'flying') {
            anyFlying = true;
            rg.t += dt / rg.dur;
            const p = Math.min(1, rg.t);
            // Parabolic arc + gradual aerodynamic wind drift (quadratic in time!)
            const windDrift = (gl.spec ? gl.spec.wind * 0.24 : 0) * (p * p - p);
            rg.x = rg.sx + (rg.lx - rg.sx) * p + windDrift;
            rg.y = rg.sy + (rg.ly - rg.sy) * p - Math.sin(p * Math.PI) * rg.arcH;

            if (rg.t >= 1) {
              // Realistic tighter ring-over-neck clearance check!
              let hitTarget = null;
              let bestDist = 999;
              for (const tg of gl.targets) {
                if (tg.ringed) continue;
                const dx = rg.lx - tg.x;
                const dy = (rg.ly - tg.y) * 1.45;
                const d = Math.hypot(dx, dy);
                if (d < bestDist) { bestDist = d; hitTarget = tg; }
              }

              const baseTol = hitTarget && hitTarget.type === 'syrup' ? 14.5 : (hitTarget && hitTarget.type === 'gold' ? 13.5 : 16.5);
              const catchRadius = baseTol * glView.scale * rg.def.gripBonus;
              const rimRadius = 34 * glView.scale;

              if (hitTarget && bestDist <= catchRadius) {
                // RING IN! Locked around the prize!
                rg.state = 'ringed';
                rg.targetRef = hitTarget;
                rg.x = hitTarget.x;
                rg.y = hitTarget.y - 6 * hitTarget.scale;
                hitTarget.ringed = true;
                hitTarget.ringColor = rg.def.col;
                hitTarget.wobble = 1.0;

                gl.wonPrizes += 1;
                gl.score += hitTarget.pts;
                if (gl.mode === 'endless') gl.endlessPrizes += 1;
                sound.playRingBounce(true);
                doVibrate([14, 22, 18]);
                glSpawnBurst(hitTarget.x, hitTarget.y - 14, hitTarget.type === 'gold' ? '#ffe066' : '#7cf7ff', 16);

                if (gl.mode === 'endless' && hitTarget.type === 'gold') {
                  gl.ringsLeft += 2;
                  glSpawnPop(hitTarget.x, hitTarget.y - 34, '+2 GELANG EMAS! ', '#ffe066');
                } else {
                  glSpawnPop(hitTarget.x, hitTarget.y - 32, hitTarget.type === 'gold' ? `JACKPOT! +${hitTarget.pts}` : `${settings.lang === 'en' ? 'IN!' : 'MASUK!'} +${hitTarget.pts}`, '#ffe066');
                }
                glUpdateHud(true);
              } else {
                // Clattered off rim or landed flat on table!
                rg.state = 'bouncing';
                rg.life = 0;
                const dir = hitTarget ? Math.sign(rg.lx - hitTarget.x || 1) : (Math.random() > 0.5 ? 1 : -1);
                rg.vx = dir * (bestDist <= rimRadius ? 105 : 28);
                rg.vy = bestDist <= rimRadius ? -95 : -35;
                if (hitTarget && bestDist <= rimRadius) {
                  hitTarget.wobble = 0.7;
                  doVibrate(6);
                  glSpawnPop(rg.lx, rg.ly - 22, settings.lang === 'en' ? 'SO CLOSE!' : 'NYARIS!', '#ffb399');
                }
                sound.playRingBounce(false);
              }
            }
          } else if (rg.state === 'bouncing') {
            rg.life += dt;
            rg.x += rg.vx * dt;
            rg.y += rg.vy * dt;
            rg.vy += 420 * dt;
            if (rg.life >= 0.34) {
              rg.state = 'settled';
              rg.vx = 0; rg.vy = 0;
            }
          } else if (rg.state === 'settled') {
            rg.life += dt;
            if (rg.life > 1.8) gl.tossedRings.splice(i, 1);
          }
        }

        // Check round end or Endless stall refill!
        const remainingTargets = gl.targets.filter(tg => !tg.ringed).length;
        if (gl.mode === 'endless' && remainingTargets <= 3 && !anyFlying) {
          gl.wave += 1;
          gl.ringsLeft = Math.min(12, gl.ringsLeft + 4);
          if (gl.wave % 2 === 1) { meta.bonusStars += 1; saveMeta(); showToast(`Wave ${gl.wave}! +4 Gelang & +1  Bonus!`, 2200); }
          else showToast(`Wave ${gl.wave}! Rak Hadiah Baru +4 Gelang!`, 2000);
          document.getElementById('gl-hud-tag').textContent = `WAVE ${gl.wave}`;
          const nextSpec = buildGelangLevelSpec(Math.min(GL_TOTAL_LEVELS, gl.wave * 4));
          nextSpec.goalPrizes = 999;
          glSpawnStall(nextSpec, true);
          return;
        }

        if (gl.mode !== 'endless' && gl.wonPrizes >= gl.goalPrizes) {
          gl.readyRing = false;
          gl.swiping = false;
          gl.pointerId = null;
          gl.settleTimer += dt;
          if (gl.settleTimer >= 0.72) { glFinishMatch(true); return; }
        } else if (gl.ringsLeft <= 0 && !anyFlying) {
          gl.settleTimer += dt;
          if (gl.settleTimer >= 0.78) { glFinishMatch(false); return; }
        } else {
          gl.settleTimer = 0;
        }

        for (let i = gl.particles.length - 1; i >= 0; i--) {
          const p = gl.particles[i];
          p.life += dt;
          if (p.life >= p.maxLife) { gl.particles.splice(i, 1); continue; }
          p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 220 * dt;
        }
        for (let i = gl.popTexts.length - 1; i >= 0; i--) {
          const ft = gl.popTexts[i];
          ft.life += dt;
          if (ft.life >= ft.maxLife) { gl.popTexts.splice(i, 1); continue; }
          ft.y += ft.vy * dt; ft.vy *= Math.pow(0.95, dt * 60);
        }
      }

      // v37: prizes and rings drawn with light, shade and thickness so they read as real 3D objects
      function glRingHalf(c, rx, ry, col, dark, hi, front, lw) {
        const a0 = front ? 0 : Math.PI, a1 = front ? Math.PI : Math.PI * 2;
        c.lineCap = 'round';
        c.strokeStyle = 'rgba(10, 4, 2, 0.35)'; c.lineWidth = lw + 2.5;
        c.beginPath(); c.ellipse(0.8, 1.6, rx, ry, 0, a0, a1); c.stroke();
        const g = c.createLinearGradient(0, -ry - lw, 0, ry + lw);
        if (front) { g.addColorStop(0, hi); g.addColorStop(0.45, col); g.addColorStop(1, dark); }
        else { g.addColorStop(0, dark); g.addColorStop(1, shadeHex(col, -0.25)); }
        c.strokeStyle = g; c.lineWidth = lw;
        c.beginPath(); c.ellipse(0, 0, rx, ry, 0, a0, a1); c.stroke();
        if (front) {
          c.strokeStyle = 'rgba(255,255,255,0.65)'; c.lineWidth = Math.max(1, lw * 0.25);
          c.beginPath(); c.ellipse(0, -lw * 0.18, rx * 0.97, ry * 0.92, 0, Math.PI * 0.62, Math.PI * 0.92); c.stroke();
        }
      }
      function glDrawPrize(c, tg) {
        if (false && window.GN_NB && window.GN_NB.img('gl_prizes')) {
          const pMap = { bottle: 0, syrup: 0, bear: 1, plush: 1, robot: 2, toy: 2, trophy: 3, gold: 3, jackpot: 3, piggy: 4, bank: 4, box: 5, tin: 5, biscuit: 5, duck: 6, melon: 7 };
          let pIdx = pMap[tg.kind];
          if (pIdx === undefined) {
            const keyStr = String(tg.id || tg.kind || '') + Math.round(tg.x || 0);
            let h = 0; for (let k = 0; k < keyStr.length; k++) h = (h * 31 + keyStr.charCodeAt(k)) | 0;
            pIdx = Math.abs(h) % 8;
          }
          const sc = (tg.scale || 1) * (glView.scale || 1);
          const sz = Math.max(46, (tg.r || 22) * 2.95 * Math.min(1.15, Math.max(0.85, sc)));
          const wob = tg.wobble ? Math.sin(gl.time * 24) * tg.wobble * 0.16 : Math.sin(gl.time * 2.2 + (tg.x || 0) * 0.04) * 0.025;
          c.save();
          c.translate(tg.x, tg.y);
          c.fillStyle = 'rgba(24, 12, 4, 0.38)';
          c.beginPath(); c.ellipse(0, 3 * sc, sz * 0.32, sz * 0.10, 0, 0, Math.PI * 2); c.fill();
          c.rotate(wob);
          if (tg.won) c.globalAlpha = 0.36;
          window.GN_NB.drawCell(c, 'gl_prizes', 4, 2, pIdx, -sz * 0.5, -sz * 0.88, sz, sz);
          c.restore();
          return;
        }
        const s = tg.scale * glView.scale;
        const wob = Math.sin(gl.time * 28) * tg.wobble * 0.14;
        c.save();
        c.translate(tg.x, tg.y);
        c.rotate(wob);
        c.fillStyle = 'rgba(20, 10, 4, 0.36)';
        c.beginPath(); c.ellipse(2 * s, 2, 19 * s, 6 * s, 0, 0, Math.PI * 2); c.fill();
        const ringCol = tg.ringColor || '#ffe066';
        if (tg.ringed) { c.save(); c.translate(0, -5 * s); glRingHalf(c, 22 * s, 7.5 * s, ringCol, shadeHex(ringCol, -0.45), '#fffbe0', false, 5 * s); c.restore(); }
        const col = tg.color;
        if (tg.type === 'syrup') {
          // glass syrup bottle
          const path = () => {
            c.beginPath();
            c.moveTo(-12 * s, -2 * s); c.quadraticCurveTo(-12 * s, 0, -10 * s, 0); c.lineTo(10 * s, 0); c.quadraticCurveTo(12 * s, 0, 12 * s, -2 * s);
            c.lineTo(12 * s, -27 * s); c.bezierCurveTo(12 * s, -35 * s, 5 * s, -37 * s, 4.5 * s, -42 * s);
            c.lineTo(4.5 * s, -53 * s); c.lineTo(-4.5 * s, -53 * s); c.lineTo(-4.5 * s, -42 * s);
            c.bezierCurveTo(-5 * s, -37 * s, -12 * s, -35 * s, -12 * s, -27 * s); c.closePath();
          };
          path();
          const g = c.createLinearGradient(-12 * s, 0, 12 * s, 0);
          g.addColorStop(0, shadeHex(col, -0.55)); g.addColorStop(0.25, shadeHex(col, -0.1)); g.addColorStop(0.45, shadeHex(col, 0.3)); g.addColorStop(0.7, col); g.addColorStop(1, shadeHex(col, -0.6));
          c.globalAlpha = 0.93; c.fillStyle = g; c.fill(); c.globalAlpha = 1;
          c.strokeStyle = 'rgba(0,0,0,0.35)'; c.lineWidth = 1; c.stroke();
          // liquid line + label
          c.save(); path(); c.clip();
          c.fillStyle = 'rgba(0,0,0,0.18)'; c.fillRect(-13 * s, -20 * s, 26 * s, 20 * s);
          const lg = c.createLinearGradient(-12 * s, 0, 12 * s, 0); lg.addColorStop(0, '#c9b896'); lg.addColorStop(0.45, '#fff8e6'); lg.addColorStop(1, '#b3a27f');
          c.fillStyle = lg; c.fillRect(-13 * s, -26 * s, 26 * s, 13 * s);
          c.fillStyle = col; c.font = `900 ${Math.max(5, Math.round(5.4 * s))}px GNWMarks,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
          c.fillText('SIRUP', 0, -19.5 * s);
          c.fillStyle = 'rgba(255,255,255,0.52)'; c.fillRect(-8.5 * s, -46 * s, 2.1 * s, 18 * s);
          c.restore();
          // crown cap
          const cg = c.createLinearGradient(-6 * s, 0, 6 * s, 0); cg.addColorStop(0, '#a87f12'); cg.addColorStop(0.45, '#fff3a8'); cg.addColorStop(1, '#8a6608');
          c.fillStyle = cg; c.beginPath(); c.roundRect(-5.8 * s, -57 * s, 11.6 * s, 5 * s, 1.5 * s); c.fill();
        } else if (tg.type === 'tin') {
          // biscuit tin cylinder
          const W = 15 * s, H = 36 * s, e = 5 * s;
          const g = c.createLinearGradient(-W, 0, W, 0);
          g.addColorStop(0, shadeHex(col, -0.5)); g.addColorStop(0.3, shadeHex(col, 0.15)); g.addColorStop(0.42, shadeHex(col, 0.45)); g.addColorStop(0.7, col); g.addColorStop(1, shadeHex(col, -0.55));
          c.fillStyle = g;
          c.beginPath(); c.moveTo(-W, -H); c.lineTo(-W, 0); c.ellipse(0, 0, W, e, 0, Math.PI, 0, true); c.lineTo(W, -H); c.closePath(); c.fill();
          c.strokeStyle = 'rgba(0,0,0,0.3)'; c.lineWidth = 1; c.stroke();
          // BRAND label band on tin
          c.fillStyle = '#fff8e6'; c.fillRect(-W, -24 * s, W * 2, 12 * s);
          c.fillStyle = col; c.font = `900 ${Math.max(5, Math.round(6.2 * s))}px GNWMarks,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
          c.fillText('KUE', 0, -18 * s);
          // lid
          const lg = c.createLinearGradient(-W, -H - e, W, -H + e); lg.addColorStop(0, '#fff3c0'); lg.addColorStop(1, '#c9a24a');
          c.fillStyle = '#d9b45a'; c.fillRect(-W - 1 * s, -H - 4 * s, W * 2 + 2 * s, 4 * s);
          c.fillStyle = lg; c.beginPath(); c.ellipse(0, -H - 4 * s, W + 1 * s, e, 0, 0, Math.PI * 2); c.fill();
          c.strokeStyle = 'rgba(0,0,0,0.25)'; c.stroke();
          c.fillStyle = 'rgba(255,255,255,0.5)'; c.fillRect(-W * 0.55, -H + 2 * s, 2.5 * s, H - 6 * s);
        } else if (tg.type === 'gold') {
          const halo = c.createRadialGradient(0, -24 * s, 4, 0, -24 * s, 36 * s);
          halo.addColorStop(0, 'rgba(255, 224, 102, 0.55)'); halo.addColorStop(1, 'rgba(255, 224, 102, 0)');
          c.fillStyle = halo; c.beginPath(); c.arc(0, -24 * s, 36 * s, 0, Math.PI * 2); c.fill();
          const W = 15 * s, H = 40 * s, d = 6 * s;
          // side, top, front faces of a gift box
          c.fillStyle = '#b07d0e'; c.beginPath(); c.moveTo(W, -H); c.lineTo(W + d, -H - d * 0.7); c.lineTo(W + d, -d * 0.7); c.lineTo(W, 0); c.closePath(); c.fill();
          c.fillStyle = '#ffe48a'; c.beginPath(); c.moveTo(-W, -H); c.lineTo(-W + d, -H - d * 0.7); c.lineTo(W + d, -H - d * 0.7); c.lineTo(W, -H); c.closePath(); c.fill();
          const fg = c.createLinearGradient(-W, -H, W, 0); fg.addColorStop(0, '#ffd34d'); fg.addColorStop(1, '#d99a12');
          c.fillStyle = fg; c.fillRect(-W, -H, W * 2, H);
          c.fillStyle = '#dc2626'; c.fillRect(-2.5 * s, -H, 5 * s, H); c.beginPath(); c.moveTo(-2.5 * s + d * 0.5, -H - d * 0.35); c.lineTo(2.5 * s + d * 0.5, -H - d * 0.35); c.lineTo(2.5 * s, -H); c.lineTo(-2.5 * s, -H); c.fill();
          c.beginPath(); c.ellipse(-4 * s, -H - 4 * s, 4.5 * s, 3 * s, -0.4, 0, Math.PI * 2); c.ellipse(5 * s, -H - 4 * s, 4.5 * s, 3 * s, 0.4, 0, Math.PI * 2); c.fill();
          c.strokeStyle = 'rgba(80, 50, 0, 0.45)'; c.lineWidth = 1; c.strokeRect(-W, -H, W * 2, H);
          const tw = (Math.sin(gl.time * 6 + tg.x) + 1) / 2;
          c.fillStyle = `rgba(255,255,255,${0.4 + tw * 0.6})`; c.beginPath(); c.arc(-8 * s, -30 * s, 1.6 * s + tw * 1.4 * s, 0, Math.PI * 2); c.fill();
        } else {
          // cardboard snack box with depth
          const W = 14 * s, H = 42 * s, d = 6 * s;
          c.fillStyle = shadeHex(col, -0.45); c.beginPath(); c.moveTo(W, -H); c.lineTo(W + d, -H - d * 0.7); c.lineTo(W + d, -d * 0.7); c.lineTo(W, 0); c.closePath(); c.fill();
          c.fillStyle = shadeHex(col, 0.35); c.beginPath(); c.moveTo(-W, -H); c.lineTo(-W + d, -H - d * 0.7); c.lineTo(W + d, -H - d * 0.7); c.lineTo(W, -H); c.closePath(); c.fill();
          const fg = c.createLinearGradient(-W, 0, W, 0); fg.addColorStop(0, shadeHex(col, -0.1)); fg.addColorStop(0.5, shadeHex(col, 0.12)); fg.addColorStop(1, shadeHex(col, -0.2));
          c.fillStyle = fg; c.fillRect(-W, -H, W * 2, H);
          c.fillStyle = '#fff9eb'; c.fillRect(-W, -H, W * 2, 13 * s);
          c.fillStyle = col; c.font = `900 ${Math.max(5, Math.round(6.5 * s))}px GNWMarks,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('JAJAN', 0, -H + 6.5 * s);
          c.fillStyle = '#fde047'; c.fillRect(-W, -H + 14 * s, W * 2, 3.5 * s);
          c.fillStyle = 'rgba(255,255,255,0.75)'; c.beginPath(); c.arc(0, -H * 0.42, 6 * s, 0, Math.PI * 2); c.fill();
          c.strokeStyle = 'rgba(20,10,4,0.45)'; c.lineWidth = 1; c.strokeRect(-W, -H, W * 2, H);
        }
        if (tg.ringed) {
          c.save(); c.translate(0, -5 * s); glRingHalf(c, 22 * s, 7.5 * s, ringCol, shadeHex(ringCol, -0.45), '#fffbe0', true, 5 * s); c.restore();
          c.fillStyle = '#8ff59f';
          c.font = `900 ${Math.round(13 * s)}px GNWMarks,"Zen Maru Gothic", sans-serif`;
          c.textAlign = 'center';
          c.fillText('', 0, -52 * s);
        }
        c.restore();
      }

      function glDrawRing(c, x, y, rx, ry, def, alpha = 1, spinFrame = 0) {
        c.save();
        c.globalAlpha = alpha;
        c.translate(x, y);
        const lw = Math.max(4, rx * 0.16);
        glRingHalf(c, rx, ry, def.col, def.dark, def.hi || '#ffffff', false, lw);
        glRingHalf(c, rx, ry, def.col, def.dark, def.hi || '#ffffff', true, lw);
        // rattan wrap marks
        c.strokeStyle = 'rgba(0,0,0,0.18)'; c.lineWidth = 1;
        for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2, x0 = Math.cos(a) * rx, y0 = Math.sin(a) * ry; c.beginPath(); c.moveTo(x0 - lw * 0.3, y0 - lw * 0.35); c.lineTo(x0 + lw * 0.3, y0 + lw * 0.35); c.stroke(); }
        c.restore();
      }

      function glRender() {
        const c = glCtx;
        const w = glView.w;
        const h = glView.h;
        c.setTransform(glView.dpr, 0, 0, glView.dpr, 0, 0);

        const _hasNbStand = Boolean(window.GN_NB && window.GN_NB.drawCover(c, 'gl_stand', w, h, 1));
        if (!_hasNbStand) {
          drawPasarMalamBackdrop(c, w, h, gl.time, '#b82852', '#fff4d6');
        }

        if (true) { // v202: classic tiered wooden table over new emerald carnival BG
        const topY = glView.rowYs[0] - 12;
        const botY = glView.rowYs[2] + 38;
        const topW = Math.min(w - 50, 290 * glView.scale);
        const botW = Math.min(w - 14, 376 * glView.scale);

        const standGrad = c.createLinearGradient(0, topY, 0, botY);
        standGrad.addColorStop(0, '#6e3f1d');
        standGrad.addColorStop(0.5, '#965c2e');
        standGrad.addColorStop(1, '#5c3416');
        c.fillStyle = standGrad;
        c.beginPath();
        c.moveTo(glView.cx - topW * 0.5, topY);
        c.lineTo(glView.cx + topW * 0.5, topY);
        c.lineTo(glView.cx + botW * 0.5, botY);
        c.lineTo(glView.cx - botW * 0.5, botY);
        c.closePath();
        c.fill();
        c.strokeStyle = '#f5cfa0';
        c.lineWidth = 2.5;
        c.stroke();

        // Horizontal wooden plank seams for the 3 rows
        glView.rowYs.forEach((ry, idx) => {
          const frac = idx / 2;
          const rw = topW + (botW - topW) * frac;
          c.strokeStyle = 'rgba(42, 20, 8, 0.45)';
          c.lineWidth = 2.2;
          c.beginPath();
          c.moveTo(glView.cx - rw * 0.49, ry + 6);
          c.lineTo(glView.cx + rw * 0.49, ry + 6);
          c.stroke();
        });
        }

        // Wind: drifting streaks
        if (gl.spec && Math.abs(gl.spec.wind) > 1) gnWindFx(c, 'gelang', glView.w || c.canvas.clientWidth, glView.h || c.canvas.clientHeight, gl.spec.wind, 110);

        // Draw Prizes back-to-front (Row 0 -> Row 1 -> Row 2)
        for (const tg of gl.targets) glDrawPrize(c, tg);

        // Aim Guide Landing Ring Preview
        if (gl.swiping && gl.readyRing && gl.ringsLeft > 0 && settings.aimGuide) {
          const dx = gl.swipeCur.x - gl.swipeStart.x;
          const dy = gl.swipeCur.y - gl.swipeStart.y;
          if (dy < -24) {
            const tInfo = glComputeToss(dx, dy, false);
            for (let k = 1; k <= 6; k++) {
              const p = k / 7;
              const px = tInfo.startX + (tInfo.landX - tInfo.startX) * p;
              const py = tInfo.startY + (tInfo.landY - tInfo.startY) * p - Math.sin(p * Math.PI) * tInfo.arcH;
              c.fillStyle = `rgba(255, 240, 175, ${0.75 - k * 0.08})`;
              c.beginPath(); c.arc(px, py, 3.6 - k * 0.3, 0, Math.PI * 2); c.fill();
            }
            c.save();
            c.strokeStyle = 'rgba(255, 224, 102, 0.8)';
            c.lineWidth = 2.4;
            c.setLineDash([5, 4]);
            c.beginPath();
            c.ellipse(tInfo.landX, tInfo.landY, 24 * glView.scale, 8.5 * glView.scale, 0, 0, Math.PI * 2);
            c.stroke();
            c.restore();
          }
        }

        // Draw Active Ready Ring at bottom
        const rDef = GL_RINGS.find(r => r.id === settings.glRingId) || GL_RINGS[0];
        if (gl.readyRing && gl.ringsLeft > 0) {
          const rx = 38 * glView.scale;
          const ry = 14 * glView.scale;
          const bob = Math.sin(gl.time * 4) * 2.5;
          c.fillStyle = 'rgba(12, 6, 4, 0.38)';
          c.beginPath(); c.ellipse(glView.cx, glView.startY + 14, rx * 0.95, ry * 0.8, 0, 0, Math.PI * 2); c.fill();
          glDrawRing(c, glView.cx, glView.startY + bob, rx, ry, rDef, 1);
        }

        // Draw Tossed Flying & Bouncing Rings
        for (const rg of gl.tossedRings) {
          if (rg.state === 'ringed') continue; // Already drawn wrapped on prize!
          const p = rg.state === 'flying' ? Math.min(1, rg.t) : 1;
          const rx = (38 - p * 15) * glView.scale;
          const ry = (14 - p * 6) * glView.scale;
          const alpha = rg.state === 'settled' ? Math.max(0, 1 - (rg.life - 0.8) / 1.0) : 1;
          if (rg.state === 'flying') {
            const shY = rg.sy + (rg.ly - rg.sy) * p;
            c.fillStyle = 'rgba(15, 8, 4, 0.25)';
            c.beginPath(); c.ellipse(rg.x, shY + 4, rx * 0.85, ry * 0.7, 0, 0, Math.PI * 2); c.fill();
          }
          glDrawRing(c, rg.x, rg.y, rx, ry, rg.def, alpha);
        }

        // Particles & Popups
        for (const p of gl.particles) {
          const t0 = p.life / p.maxLife;
          c.save(); c.globalAlpha = Math.max(0, 1 - t0); c.fillStyle = p.color;
          c.beginPath(); c.arc(p.x, p.y, p.r, 0, Math.PI * 2); c.fill(); c.restore();
        }
        for (const ft of gl.popTexts) {
          gnDrawComicPop(c, ft.x, ft.y, ft.text, ft.color || '#ffe082', ft.life / Math.max(0.01, ft.maxLife), { size: 23 });
        }
      }

      // Swipe Controls on Lempar Gelang Canvas
      glCanvas.addEventListener('pointerdown', (e) => {
        sound.unlock();
        if (activeView !== 'gelang' || gl.phase !== 'playing' || !gl.readyRing || gl.ringsLeft <= 0 || gl.pointerId !== null) return;
        const rect = glCanvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        if (y < glView.h * 0.42) return;
        e.preventDefault();
        gl.pointerId = e.pointerId;
        gl.swiping = true;
        gl.swipeStart = { x, y };
        gl.swipeCur = { x, y };
        if (glCanvas.setPointerCapture) { try { glCanvas.setPointerCapture(e.pointerId); } catch (_) {} }
      }, { passive: false });

      glCanvas.addEventListener('pointermove', (e) => {
        if (!gl.swiping || e.pointerId !== gl.pointerId) return;
        e.preventDefault();
        const rect = glCanvas.getBoundingClientRect();
        gl.swipeCur = { x: e.clientX - rect.left, y: e.clientY - rect.top };
      }, { passive: false });

      function glEndSwipe(e, cancelled = false) {
        if (!gl.swiping || e.pointerId !== gl.pointerId) return;
        e.preventDefault();
        const dx = gl.swipeCur.x - gl.swipeStart.x;
        const dy = gl.swipeCur.y - gl.swipeStart.y;
        gl.swiping = false;
        gl.pointerId = null;
        if (!cancelled && dy < -26) glLaunchRing(dx, dy);
      }
      glCanvas.addEventListener('pointerup', (e) => glEndSwipe(e, false), { passive: false });
      glCanvas.addEventListener('pointercancel', (e) => glEndSwipe(e, true), { passive: false });

      // Lempar Gelang Menu & Overlay Bindings
      document.getElementById('btn-glm-back').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); showView('hub'); });
      document.getElementById('btn-glm-settings').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); openSettings('gelangMenu'); });
      document.getElementById('btn-glm-continue').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startGelangMatch('level', meta.glLevels.highestUnlocked); });
      document.getElementById('btn-gl-daily').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startGelangMatch('daily', 1); });
      document.getElementById('btn-gl-endless').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startGelangMatch('endless', 1); });

      document.getElementById('btn-gl-pause').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); gl.swiping = false; gl.pointerId = null; openPauseMenu(); });
      document.getElementById('btn-gl-menu').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); gl.swiping = false; gl.pointerId = null; openPauseMenu(); });
      document.getElementById('btn-gl-restart').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startGelangMatch(gl.mode, gl.level); });
      document.getElementById('btn-gl-intro-ok').addEventListener('click', () => {
        sound.unlock(); sound.playUiTap();
        settings.seenGlTutorial = true; saveSettings();
        document.getElementById('overlay-gl-intro').classList.add('hidden');
        gl.phase = 'playing';
      });
      document.getElementById('btn-gl-end-next').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startGelangMatch('level', gl.level + 1); });
      document.getElementById('btn-gl-end-replay').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startGelangMatch(gl.mode, gl.level); });
      document.getElementById('btn-gl-end-levels').addEventListener('click', () => {
        sound.unlock(); sound.playUiTap(); closeOverlays();
        glActiveChapter = Math.floor((gl.level - 1) / 10);
        showView('gelangMenu');
      });
      document.getElementById('btn-gl-end-quit').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); closeOverlays(); showView('hub'); });
      window.addEventListener('resize', glResize);
      window.addEventListener('orientationchange', () => setTimeout(glResize, 120));


      
      Object.assign(window, { gl, glView, glRender, glResize, glUpdate, renderGelangMenu, startGelangMatch });
      if (window._gnMarkGameReady) window._gnMarkGameReady('gelang');
})();

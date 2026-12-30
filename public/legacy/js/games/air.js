(() => {
  'use strict';
/* =====================================================================
         9N. GELANG AIR (WATER RING TOSS): Fluid Buoyancy, Jet Plumes & Peg Physics!
         ===================================================================== */

      const AR_CHAPTERS = [
        { id: 0, nameId: 'Dua Tiang (1–10)', nameEn: 'Twin Pegs (1–10)', start: 1, end: 10 },
        { id: 1, nameId: 'Tiga Mahkota (11–20)', nameEn: 'Triple Crown (11–20)', start: 11, end: 20 },
        { id: 2, nameId: 'Tiang V (21–30)', nameEn: 'V-Spread Pegs (21–30)', start: 21, end: 30 },
        { id: 3, nameId: 'Tiang Tangga (31–40)', nameEn: 'Tiered Pegs (31–40)', start: 31, end: 40 },
        { id: 4, nameId: 'Empat Master (41–50)', nameEn: 'Quad Master (41–50)', start: 41, end: 50 }
      ];

      const AR_PEG_FORMATIONS = [
        // Chapter 1 (Level 1-10): Classic Twin Straight Pegs
        [
          { fx: 0.31, baseY: 0.84, lenFrac: 0.34, tilt: 0 },
          { fx: 0.69, baseY: 0.84, lenFrac: 0.34, tilt: 0 }
        ],
        // Chapter 2 (Level 11-20): Triple Crown (tall center + twin sides)
        [
          { fx: 0.22, baseY: 0.84, lenFrac: 0.29, tilt: 0 },
          { fx: 0.50, baseY: 0.84, lenFrac: 0.38, tilt: 0 },
          { fx: 0.78, baseY: 0.84, lenFrac: 0.29, tilt: 0 }
        ],
        // Chapter 3 (Level 21-30): V-Spread Tilted Pegs + Low Center
        [
          { fx: 0.28, baseY: 0.84, lenFrac: 0.34, tilt: -0.19 },
          { fx: 0.50, baseY: 0.84, lenFrac: 0.25, tilt: 0 },
          { fx: 0.72, baseY: 0.84, lenFrac: 0.34, tilt: 0.19 }
        ],
        // Chapter 4 (Level 31-40): Staggered Staircase Pegs
        [
          { fx: 0.22, baseY: 0.84, lenFrac: 0.26, tilt: 0.12 },
          { fx: 0.50, baseY: 0.84, lenFrac: 0.34, tilt: -0.04 },
          { fx: 0.78, baseY: 0.84, lenFrac: 0.42, tilt: -0.14 }
        ],
        // Chapter 5 (Level 41-50): Quad Master Arcade Fan
        [
          { fx: 0.18, baseY: 0.84, lenFrac: 0.29, tilt: 0.14 },
          { fx: 0.39, baseY: 0.84, lenFrac: 0.37, tilt: 0.03 },
          { fx: 0.61, baseY: 0.84, lenFrac: 0.37, tilt: -0.03 },
          { fx: 0.82, baseY: 0.84, lenFrac: 0.29, tilt: -0.14 }
        ]
      ];

      window.arActiveChapter = window.arActiveChapter || 0;

      function buildAirLevelSpec(lvl) {
        const raw = _raw_buildAirLevelSpec(lvl);
        const spec = applyDifficultyToSpec(raw);
        const d = typeof getDiff === 'function' ? getDiff() : { id: 'medium', speedMult: 1, tolMult: 1 };
        // Scale underwater current & peg catch tolerance fairly with difficulty
        const spM = d.id === 'medium' ? 1 : (d.speedMult || 1);
        spec.currentAmp = spec.currentAmp > 0 ? Math.min(38, Math.round(spec.currentAmp * Math.min(1.22, Math.max(0.65, spM)))) : 0;
        spec.catchTol = d.id === 'easy' ? 1.12 : (d.id === 'hard' ? 0.94 : (d.id === 'extrahard' ? 0.88 : 1.0));
        spec.diffId = d.id || 'medium';
        return spec;
      }
      function _raw_buildAirLevelSpec(lvl) {
        const clampedLvl = Math.max(1, Math.min(AR_TOTAL_LEVELS, lvl));
        const chap = Math.min(4, Math.floor((clampedLvl - 1) / 10));
        // Smooth ring count: starts small (4 rings at Lvl 1) and grows steadily to 24 rings at Lvl 50
        const ringCount = Math.round(4 + ((clampedLvl - 1) / (AR_TOTAL_LEVELS - 1)) * 20);
        // Fair base timing (Medium): generous buffer + 3.8s per ring + slight chapter bonus for trickier pegs
        const timeSec = Math.round(24 + ringCount * 3.8 + chap * 4);
        const formation = AR_PEG_FORMATIONS[chap] || AR_PEG_FORMATIONS[0];
        const currentAmp = chap < 2 ? 0 : (chap === 2 ? 8 + (clampedLvl - 21) * 0.7 : (chap === 3 ? 15 + (clampedLvl - 31) * 0.9 : 22 + (clampedLvl - 41) * 1.0));
        const heavyGold = clampedLvl < 6 ? 0 : (clampedLvl <= 14 ? 1 : (clampedLvl <= 30 ? 2 : (clampedLvl <= 45 ? 3 : 4)));
        return { level: clampedLvl, chap, ringCount, timeSec, pegCount: formation.length, pegLayout: formation, currentAmp, heavyGold };
      }

      const arCanvas = document.getElementById('air-canvas');
      const arCtx = arCanvas.getContext('2d', { alpha: false });
      const arView = { w: 360, h: 640, dpr: 1, tank: { x: 30, y: 92, w: 300, h: 410 }, scale: 1 };

      const ar = {
        mode: 'level', level: 1, stage: 1, spec: null,
        phase: 'playing', phaseBeforePause: 'playing',
        timeLeft: 50, lastWholeSec: 50,
        hookedCount: 0, totalRings: 5, endlessRings: 0,
        pegs: [], rings: [], bubbles: [], popTexts: [],
        jetL: 0, jetR: 0,
        time: 0
      };

      function arResize() {
        const prevTank = arView.tank ? { x: arView.tank.x, y: arView.tank.y, w: arView.tank.w, h: arView.tank.h } : null;
        const w = Math.max(1, window.innerWidth), h = Math.max(1, window.innerHeight);
        const dpr = getTargetDpr();
        arView.w = w; arView.h = h; arView.dpr = dpr;
        arCanvas.width = Math.round(w * dpr);
        arCanvas.height = Math.round(h * dpr);
        const sb = gnSafeBounds('view-air', { minTop: 94, minBot: 16, ignoreBot: ['.aqua-pump-dock'] });
        const botReserve = Math.max(114, sb.bot + 98);
        const availH = Math.max(210, h - sb.top - botReserve);
        const tw = Math.min(w - 48, 372);
        const th = Math.min(availH, 456);
        const ty = sb.top + Math.max(4, Math.round((availH - th) * 0.44));
        arView.tank = { x: Math.round((w - tw) * 0.5), y: ty, w: Math.round(tw), h: Math.round(th) };
        arView.scale = Math.min(tw / 320, th / 390);
        const dock = document.getElementById('ar-pump-dock');
        if (dock) {
          dock.style.left = `${arView.tank.x}px`;
          dock.style.top = `${arView.tank.y + arView.tank.h + 15}px`;
          dock.style.width = `${arView.tank.w}px`;
          dock.style.height = `86px`;
        }
        if (ar.pegs.length) arPositionPegs();
        if (ar.rings.length && prevTank && prevTank.w > 0 && prevTank.h > 0) {
          const tk = arView.tank;
          const surf = tk.y + tk.h * 0.07;
          for (const rg of ar.rings) {
            rg.r = (rg.isGold ? 16 : 17.5) * arView.scale;
            if (rg.onPeg >= 0 && ar.pegs[rg.onPeg]) {
              const p = ar.pegs[rg.onPeg];
              rg.x = p.tipX + (p.bx - p.tipX) * rg.pegPos;
              rg.y = p.tipY + (p.by - p.tipY) * rg.pegPos;
            } else {
              const fx = (rg.x - prevTank.x) / prevTank.w;
              const fy = (rg.y - prevTank.y) / prevTank.h;
              const pad = rg.r * 0.92;
              const floorY = tk.y + tk.h * 0.90 - pad * 0.35;
              rg.x = Math.max(tk.x + pad, Math.min(tk.x + tk.w - pad, tk.x + fx * tk.w));
              rg.y = Math.max(surf + pad * 0.4, Math.min(floorY, tk.y + fy * tk.h));
              rg.tipN = null;
            }
          }
        }
      }

      function arPositionPegs() {
        const tk = arView.tank;
        const cnt = ar.pegs.length;
        for (let i = 0; i < cnt; i++) {
          const p = ar.pegs[i];
          const frac = typeof p.fx === 'number' ? p.fx : (cnt === 2 ? (i === 0 ? 0.31 : 0.69) : (0.22 + i * 0.28));
          const baseY = typeof p.baseY === 'number' ? p.baseY : 0.84;
          const lenFrac = typeof p.lenFrac === 'number' ? p.lenFrac : (cnt === 3 && i === 1 ? 0.36 : 0.31);
          p.bx = tk.x + tk.w * frac;
          p.by = tk.y + tk.h * baseY;
          p.len = tk.h * lenFrac;
          p.tipX = p.bx + Math.sin(p.tilt) * p.len;
          p.tipY = p.by - Math.cos(p.tilt) * p.len;
        }
      }

      function renderAirMenu() {
        document.getElementById('ar-bank-stars').textContent = String(getAvailableStars());
        document.getElementById('arm-progress-title').textContent = `Level ${meta.arLevels.highestUnlocked} / ${AR_TOTAL_LEVELS}`;
        document.getElementById('arm-progress-stars').textContent = t('starsProgress')(getAirLevelStars(), AR_TOTAL_LEVELS * 3);
        document.getElementById('btn-arm-continue').textContent = t('continueLvl')(meta.arLevels.highestUnlocked);
        const done = isDailyDone('air');
        const db = document.getElementById('ar-daily-badge');
        db.textContent = done ? t('dailyDone') : '+3 ★';
        db.classList.toggle('done', done);
        document.getElementById('ar-daily-sub').textContent = getTodayKey();
        document.getElementById('ar-endless-badge').textContent = `Best ${meta.arEndless.bestRings}`;
        document.getElementById('ar-endless-sub').textContent = settings.lang === 'en' ? `Best Stage ${meta.arEndless.bestStage}` : `Rekor Stage ${meta.arEndless.bestStage}`;
        renderShopDots('arm-case-dots', AR_CASES, 'aircase', settings.arCaseId, 'arCaseId', 'arm-case-name', renderAirMenu);

        const tabsEl = document.getElementById('ar-chapter-tabs');
        tabsEl.innerHTML = '';
        AR_CHAPTERS.forEach(ch => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `chapter-tab${arActiveChapter === ch.id ? ' active' : ''}`;
          btn.textContent = settings.lang === 'en' ? ch.nameEn : ch.nameId;
          btn.addEventListener('click', () => { sound.unlock(); sound.playUiTap(); arActiveChapter = ch.id; renderAirMenu(); });
          tabsEl.appendChild(btn);
        });
        const ch = AR_CHAPTERS[arActiveChapter] || AR_CHAPTERS[0];
        const grid = document.getElementById('ar-level-grid');
        grid.innerHTML = '';
        for (let lvl = ch.start; lvl <= ch.end; lvl++) {
          const unlocked = !!settings.unlockAll || (lvl <= meta.arLevels.highestUnlocked);
          const earned = Number(meta.arLevels.stars[String(lvl)]) || 0;
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `lvl-btn${unlocked ? '' : ' locked'}${lvl === meta.arLevels.highestUnlocked ? ' current' : ''}`;
          if (unlocked) {
            const starsHtml = [1, 2, 3].map(n => `<span class="${n <= earned ? 'on' : ''}">★</span>`).join('');
            btn.innerHTML = `<span class="lvl-num">${lvl}</span><span class="lvl-stars">${starsHtml}</span>`;
            btn.addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startAirMatch('level', lvl); });
          } else {
            btn.innerHTML = `<span class="lvl-num">${lvl}</span><span class="lvl-lock"><svg class="ui-ico" style="width:12px;height:12px;" viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"></rect><path d="M8 11V7a4 4 0 0 1 8 0v4"></path></svg></span>`;
            btn.addEventListener('click', () => showToast(settings.lang === 'en' ? `Clear Level ${lvl - 1} to unlock!` : `Kelarin Level ${lvl - 1} dulu ya!`, 1500));
          }
          grid.appendChild(btn);
        }
      }

      function arUpdateHud(bump = false) {
        const tEl = document.getElementById('ar-time-val');
        const rEl = document.getElementById('ar-rings-val');
        tEl.textContent = gnTimerFmt(ar.timeLeft);
        tEl.classList.toggle('low', ar.timeLeft <= 8);
        rEl.textContent = `${ar.hookedCount}/${ar.totalRings}`;
        if (bump) { rEl.classList.remove('bump'); void rEl.offsetWidth; rEl.classList.add('bump'); }
      }

      function arSpawnTank(spec, keepTime = false) {
        ar.spec = spec;
        if (!keepTime) ar.timeLeft = spec.timeSec;
        ar.lastWholeSec = Math.ceil(ar.timeLeft);
        ar.totalRings = spec.ringCount;
        ar.hookedCount = 0;
        ar.bubbles = [];
        ar.popTexts = [];
        ar.jetL = 0; ar.jetR = 0;
        ar.phase = 'playing';

        ar.pegs = [];
        const layout = Array.isArray(spec.pegLayout) && spec.pegLayout.length ? spec.pegLayout : AR_PEG_FORMATIONS[0];
        for (let i = 0; i < layout.length; i++) {
          const cfg = layout[i];
          ar.pegs.push({
            bx: 0, by: 0, tipX: 0, tipY: 0, len: 110,
            fx: cfg.fx, baseY: cfg.baseY, lenFrac: cfg.lenFrac, tilt: cfg.tilt || 0
          });
        }
        arPositionPegs();

        const tk = arView.tank;
        const cols = ['#ef4444', '#facc15', '#22c55e', '#fb923c', '#ec4899', '#a855f7'];
        ar.rings = [];
        for (let i = 0; i < spec.ringCount; i++) {
          const isGold = i < spec.heavyGold;
          ar.rings.push({
            x: tk.x + tk.w * (0.18 + Math.random() * 0.64),
            y: tk.y + tk.h * (0.65 + Math.random() * 0.25),
            vx: (Math.random() - 0.5) * 30,
            vy: -Math.random() * 20,
            ang: (Math.random() - 0.5) * 0.8,
            vAng: (Math.random() - 0.5) * 1.4,
            r: (isGold ? 16 : 17.5) * arView.scale,
            mass: isGold ? 1.42 : 1.0,
            isGold,
            col: isGold ? '#f5b822' : cols[i % cols.length],
            onPeg: -1, // index of peg if threaded!
            pegPos: 0, // 0 = tip, 1 = base
            pegV: 0,
            tipN: null // which side of each peg tip the ring plane was on last frame
          });
        }
        arUpdateHud(false);
      }

      function startAirMatch(mode = 'level', lvl = 1) {
        closeOverlays();
        ar.mode = mode;
        ar.stage = 1;
        ar.endlessRings = 0;

        let spec;
        if (mode === 'daily') {
          const dLvl = 12 + (getDailySeed(201) % 34);
          ar.level = dLvl;
          spec = buildAirLevelSpec(dLvl);
          document.getElementById('ar-hud-tag').textContent = 'DAILY';
        } else if (mode === 'endless') {
          ar.level = 1;
          spec = buildAirLevelSpec(2);
          document.getElementById('ar-hud-tag').textContent = 'STAGE 1';
        } else {
          ar.level = Math.max(1, Math.min(AR_TOTAL_LEVELS, lvl));
          spec = buildAirLevelSpec(ar.level);
          document.getElementById('ar-hud-tag').textContent = `LVL ${ar.level}`;
        }

        const cDef = AR_CASES.find(c => c.id === settings.arCaseId) || AR_CASES[0];
        document.getElementById('ar-hud-dot').style.background = cDef.dotBg;

        showView('air');
        arResize();
        arSpawnTank(spec, false);

        if (typeof gnCoachMaybeStart === 'function') gnCoachMaybeStart('air');
      }

      function arPump(side) {
        if (activeView !== 'air' || ar.phase !== 'playing') return;
        const tk = arView.tank;
        const cDef = AR_CASES.find(c => c.id === settings.arCaseId) || AR_CASES[0];
        const nozX = tk.x + tk.w * (side === 'left' ? 0.14 : 0.86);
        const nozY = tk.y + tk.h - 10;
        const jetDirX = side === 'left' ? 0.34 : -0.34;
        const jetDirY = -0.94;

        if (side === 'left') ar.jetL = 1.0; else ar.jetR = 1.0;
        sound.playWaterPump();
        doVibrate(10);

        // Spawn realistic rising bubble plume from nozzle!
        for (let i = 0; i < 12; i++) {
          const sp = (180 + Math.random() * 210) * arView.scale * cDef.jetPow;
          const spread = (Math.random() - 0.5) * 0.55;
          const a = Math.atan2(jetDirY, jetDirX) + spread;
          ar.bubbles.push({
            x: nozX + (Math.random() - 0.5) * 16,
            y: nozY - Math.random() * 10,
            vx: Math.cos(a) * sp,
            vy: Math.sin(a) * sp,
            r: (2.2 + Math.random() * 4.4) * arView.scale,
            life: 0, maxLife: 0.75 + Math.random() * 0.55
          });
        }

        // Apply authentic fluid-plume impulse to free rings only (rings already on pegs stay locked!)
        for (const rg of ar.rings) {
          if (rg.onPeg >= 0) continue;
          const dx = rg.x - nozX;
          const dy = rg.y - nozY;
          const dist = Math.hypot(dx, dy) || 1;
          const maxR = tk.h * 0.88;
          if (dist < maxR) {
            const atten = Math.pow(1 - dist / maxR, 1.32);
            const push = (435 * arView.scale * cDef.jetPow * atten) / rg.mass;
            const nearLeftWall = rg.x < tk.x + tk.w * 0.22;
            const nearRightWall = rg.x > tk.x + tk.w * 0.78;
            const wallKick = nearLeftWall ? 28 * arView.scale : (nearRightWall ? -28 * arView.scale : 0);
            rg.vx += (jetDirX * 0.72 + (dx / dist) * 0.28) * push + wallKick + (Math.random() - 0.5) * 28;
            rg.vy += (jetDirY * 0.84 + (dy / dist) * 0.16) * push;
            rg.vAng += (side === 'left' ? 1 : -1) * (1.8 + atten * 5.2) * (0.6 + Math.random() * 0.6);
          }
        }
      }

      function arFinishMatch(isWin) {
        ar.phase = 'ended';
        arClearInput();
        const nextBtn = document.getElementById('btn-ar-end-next');
        nextBtn.style.display = 'none';

        if (ar.mode === 'endless') {
          window.gnReportWin?.('air',!!(isWin)); sound.playEnd(isWin);
          if (ar.stage > meta.arEndless.bestStage) meta.arEndless.bestStage = ar.stage;
          if (ar.endlessRings > meta.arEndless.bestRings) meta.arEndless.bestRings = ar.endlessRings;
          saveMeta();
          document.getElementById('ar-end-badge').textContent = `Endless • Stage ${ar.stage}`;
          document.getElementById('ar-end-title').textContent = settings.lang === 'en' ? "TIME'S UP!" : 'WAKTU HABIS!';
          document.getElementById('ar-end-stars').innerHTML = `<span class="on">★</span>`;
          document.getElementById('ar-end-sub').textContent = t('arEndlessSub')(ar.stage, ar.endlessRings);
          document.getElementById('ar-end-rings').textContent = String(ar.endlessRings);
          document.getElementById('ar-end-time').textContent = `S${ar.stage}`;
        } else {
          const prog = ar.totalRings > 0 ? (ar.hookedCount / ar.totalRings) : 0;
          const partial = !isWin && ar.mode === 'level' && prog >= 0.55;
          if (partial) isWin = true;
          window.gnReportWin?.('air',!!(isWin)); sound.playEnd(isWin);
          let earned = 0;
          if (isWin) {
            if (ar.mode === 'daily') { earned = 3; claimDailyBonus('air'); }
            else {
              const dId = (ar.spec && ar.spec.diffId) || (typeof getDiff === 'function' ? getDiff().id : 'medium');
              const s2Frac = dId === 'easy' ? 0.14 : (dId === 'hard' ? 0.07 : (dId === 'extrahard' ? 0.04 : 0.11));
              const s3Frac = dId === 'easy' ? 0.30 : (dId === 'hard' ? 0.18 : (dId === 'extrahard' ? 0.12 : 0.25));
              if (partial) earned = prog >= 0.85 ? 2 : 1;
              else {
                earned = 1;
                if (ar.timeLeft >= ar.spec.timeSec * s2Frac) earned = 2;
                if (ar.timeLeft >= ar.spec.timeSec * s3Frac) earned = 3;
              }
              const prev = Number(meta.arLevels.stars[String(ar.level)]) || 0;
              if (earned > prev) meta.arLevels.stars[String(ar.level)] = earned;
              if (ar.level >= meta.arLevels.highestUnlocked && ar.level < AR_TOTAL_LEVELS) meta.arLevels.highestUnlocked = ar.level + 1;
              saveMeta();
              if (ar.level < AR_TOTAL_LEVELS) {
                nextBtn.style.display = '';
                nextBtn.textContent = `${t('nextLevel')} (${ar.level + 1})`;
              }
            }
          }
          const pct = Math.min(99, Math.round(prog * 100));
          document.getElementById('ar-end-badge').textContent = ar.mode === 'daily' ? `${t('dailyTitle')} • ${getTodayKey()}` : `Level ${ar.level}`;
          document.getElementById('ar-end-title').textContent = partial
            ? (settings.lang === 'en' ? 'NICE RUN!' : 'LUMAYAN! LULUS')
            : (isWin ? (settings.lang === 'en' ? 'ALL HOOKED!' : 'MASUK SEMUA!') : (settings.lang === 'en' ? "TIME'S UP!" : 'WAKTU HABIS!'));
          document.getElementById('ar-end-stars').innerHTML = [1, 2, 3].map(n => `<span class="${n <= earned ? 'on' : ''}">★</span>`).join('');
          document.getElementById('ar-end-sub').textContent = partial
            ? (settings.lang === 'en' ? `Level cleared! You hooked ${pct}% of the rings. Try again for more stars!` : `Level lulus! ${pct}% gelang sukses masuk. Coba lagi buat dapet bintang lebih banyak!`)
            : (isWin ? t('arWinSub') : t('arLoseSub'));
          document.getElementById('ar-end-rings').textContent = `${ar.hookedCount}/${ar.totalRings}`;
          document.getElementById('ar-end-time').textContent = `${Math.ceil(ar.timeLeft)}s`;
        }
        document.getElementById('overlay-ar-end').classList.remove('hidden');
      }

      function arUpdate(dt) {
        if (ar.phase !== 'playing') {
          if (ar.phase === 'paused') arClearInput();
          return;
        }
        ar.time += dt;
        ar.jetL = Math.max(0, ar.jetL - dt * 3.8);
        ar.jetR = Math.max(0, ar.jetR - dt * 3.8);

        ar.timeLeft -= dt;
        const whole = Math.max(0, Math.ceil(ar.timeLeft));
        if (whole !== ar.lastWholeSec) {
          ar.lastWholeSec = whole;
          arUpdateHud(false);
          if (whole > 0 && whole <= 5) sound.playBeep(whole <= 2);
        }
        if (ar.timeLeft <= 0) {
          ar.timeLeft = 0; arUpdateHud(false);
          arFinishMatch(false);
          return;
        }

        const tk = arView.tank;
        const s = arView.scale;
        const waterG = 148 * s; // Buoyant underwater net gravity!
        const curFlow = ar.spec.currentAmp > 0 ? Math.sin(ar.time * 1.35) * ar.spec.currentAmp * s : 0;

        // Track stack heights on each peg
        const pegCounts = new Array(ar.pegs.length).fill(0);
        for (const rg of ar.rings) if (rg.onPeg >= 0) pegCounts[rg.onPeg]++;

        // v38 ring physics: once threaded onto a peg, rings settle smoothly and lock permanently;
        // free rings settle calmly on the tank floor without jittering, unwinding, or sinking past the floor.
        let hookedNow = 0;
        const thick = 3 * s, pegR = 3.4 * s;
        const surf = tk.y + tk.h * 0.07;
        const wrapPi = (a) => {
          let r = (a + Math.PI) % (Math.PI * 2);
          if (r < 0) r += Math.PI * 2;
          return r - Math.PI;
        };
        for (const rg of ar.rings) {
          if (rg.onPeg >= 0) {
            const p = ar.pegs[rg.onPeg], plen = Math.hypot(p.bx - p.tipX, p.by - p.tipY) || 1;
            const slot = typeof rg.pegSlot === 'number' ? rg.pegSlot : 0;
            const step = Math.min(0.095, (thick * 2.2) / plen);
            const floorPos = Math.max(0.10, 0.97 - slot * step);
            if (!rg.pegLocked) {
              rg.pegV = Math.max(0, rg.pegV + (waterG * rg.mass * 0.65 / plen) * dt);
              rg.pegV *= Math.pow(0.18, dt);
              rg.pegPos += rg.pegV * dt;
              if (rg.pegPos >= floorPos) {
                rg.pegPos = floorPos;
                rg.pegV = 0;
                rg.pegLocked = true;
              }
            } else {
              rg.pegPos = floorPos;
              rg.pegV = 0;
            }
            rg.x = p.tipX + (p.bx - p.tipX) * rg.pegPos;
            rg.y = p.tipY + (p.by - p.tipY) * rg.pegPos;
            rg.ang = wrapPi(rg.ang);
            rg.ang += (p.tilt - rg.ang) * Math.min(1, dt * 10);
            rg.vx = 0; rg.vy = 0; rg.vAng = 0;
            hookedNow++;
            continue;
          }
          const pad = rg.r * 0.92;
          const floorY = tk.y + tk.h * 0.90 - pad * 0.35;
          const onFloor = rg.y >= floorY - 1.5 * s && rg.vy >= -8 * s;

          const spd = Math.hypot(rg.vx, rg.vy);
          const quadDrag = 0.0042 * spd;
          rg.vx += (curFlow * (onFloor ? 0.18 : 1.0) - rg.vx * ((onFloor ? 4.8 : 1.25) + quadDrag)) * dt;
          if (!onFloor) {
            rg.vy += (waterG * rg.mass - rg.vy * (1.25 + quadDrag)) * dt;
            rg.vAng += (-Math.sin(rg.ang * 2) * 1.4 - rg.vAng * 2.6) * dt;
          } else {
            // Resting calmly on floor: kill micro-bounce and smoothly level angle without unwinding
            rg.vy = Math.max(0, rg.vy) * 0.2;
            rg.ang = wrapPi(rg.ang);
            const flatTarget = Math.abs(rg.ang) > Math.PI * 0.5 ? (rg.ang > 0 ? Math.PI : -Math.PI) : 0;
            rg.ang += (flatTarget - rg.ang) * Math.min(1, dt * 8);
            rg.vAng *= Math.pow(0.08, dt);
            if (Math.abs(rg.vx) < 3 * s) rg.vx = 0;
            if (Math.abs(rg.vAng) < 0.08) rg.vAng = 0;
          }
          rg.x += rg.vx * dt; rg.y += rg.vy * dt; rg.ang = wrapPi(rg.ang + rg.vAng * dt);

          if (rg.x < tk.x + pad) { rg.x = tk.x + pad; rg.vx = Math.abs(rg.vx) * 0.42; }
          else if (rg.x > tk.x + tk.w - pad) { rg.x = tk.x + tk.w - pad; rg.vx = -Math.abs(rg.vx) * 0.42; }
          if (rg.y < surf + pad * 0.4) { rg.y = surf + pad * 0.4; rg.vy = Math.abs(rg.vy) * 0.28; }
          else if (rg.y >= floorY) {
            rg.y = floorY;
            rg.vy = rg.vy > 36 * s ? -rg.vy * 0.16 : 0;
            rg.vx *= Math.pow(0.84, dt * 60);
          }

          const ux = Math.cos(rg.ang), uy = Math.sin(rg.ang), nx0 = -uy, ny0 = ux;
          if (!rg.tipN) rg.tipN = [];
          let threaded = false;
          for (let pi = 0; pi < ar.pegs.length && !threaded; pi++) {
            const p = ar.pegs[pi];
            // 1) peg tip vs ring plane (the segment between the two rim points)
            const qx = p.tipX - rg.x, qy = p.tipY - rg.y;
            const a = qx * ux + qy * uy, n = qx * nx0 + qy * ny0;
            const prevN = rg.tipN[pi];
            rg.tipN[pi] = n;
            const descending = rg.vy > -10 * s;
            if (prevN !== undefined && prevN !== null && Math.sign(prevN) !== Math.sign(n) && Math.abs(n) < rg.r) {
              const inner = rg.r - thick * 1.55;
              const relCos = Math.abs(Math.cos(rg.ang - p.tilt));
              const catchLim = Math.max(0, (inner * relCos - pegR) * ((ar.spec && ar.spec.catchTol) || 1.0));
              if (Math.abs(a) < catchLim && descending && rg.y < p.tipY + rg.r * 0.65) {
                const plen = Math.hypot(p.bx - p.tipX, p.by - p.tipY) || 1;
                const existingOnPeg = ar.rings.filter(o => o.onPeg === pi).length;
                rg.onPeg = pi;
                rg.pegSlot = existingOnPeg;
                rg.pegLocked = false;
                rg.pegPos = Math.max(0.02, (rg.y - p.tipY) / plen);
                rg.pegV = Math.max(0.25, Math.max(0, rg.vy) / plen);
                rg.tipN = null; threaded = true;
                hookedNow++;
                if (ar.mode === 'endless') ar.endlessRings++;
                sound.playPlunk(rg.isGold); doVibrate(14);
                ar.popTexts.push({ x: p.tipX, y: p.tipY - 18, vy: -36, text: settings.lang === 'en' ? (rg.isGold ? 'GOLD IN! ★' : 'IN! ') : (rg.isGold ? 'EMAS MASUK! ★' : 'MASUK! '), color: '#ffe066', life: 0, maxLife: 0.9 });
                break;
              } else if (Math.abs(a) >= catchLim && Math.abs(a) < rg.r + thick && descending) {
                // tip struck the rim: bounce that side and spin the ring off
                const side = Math.sign(a) || 1;
                rg.vy = -Math.abs(rg.vy) * 0.35 - 18 * s;
                rg.vx -= side * 60 * s;
                rg.vAng -= side * (2.8 + Math.abs(rg.vy) * 0.01);
                rg.tipN[pi] = prevN;
                sound.playClink(Math.max(160, spd), 1.5);
              }
            }
            // 2) clean peg-shaft side blocking (only while ring is floating above the bottom floor)
            if (rg.y < p.by - 2 * s) {
              const sx = p.bx - p.tipX, sy = p.by - p.tipY, sl2 = sx * sx + sy * sy || 1;
              let tt = ((rg.x - p.tipX) * sx + (rg.y - p.tipY) * sy) / sl2;
              if (tt > 0.04 && tt < 0.96) {
                const cx = p.tipX + sx * tt, cy = p.tipY + sy * tt;
                const dx = rg.x - cx, dy = rg.y - cy, d = Math.hypot(dx, dy);
                const minD = pegR + thick * 1.6;
                if (d < minD) {
                  const ex = d > 0.01 ? dx / d : (rg.vx >= 0 ? -1 : 1);
                  const ey = d > 0.01 ? dy / d : 0;
                  const push = (minD - d) * 0.7;
                  rg.x += ex * push; rg.y += ey * push;
                  const vn = rg.vx * ex + rg.vy * ey;
                  if (vn < 0) { rg.vx -= vn * ex * 1.15; rg.vy -= vn * ey * 1.15; }
                }
              }
            }
          }
        }

        // Calm ring-to-ring settling (elliptical flat footprint + boundary clamp after separation so rings never glitch through floor!)
        for (let iter = 0; iter < 2; iter++) {
          for (let i = 0; i < ar.rings.length; i++) {
            const a = ar.rings[i];
            if (a.onPeg >= 0) continue;
            for (let j = i + 1; j < ar.rings.length; j++) {
              const b = ar.rings[j];
              if (b.onPeg >= 0) continue;
              const dx = b.x - a.x, dy = b.y - a.y;
              const rx = (a.r + b.r) * 0.62;
              const ry = (a.r + b.r) * 0.34;
              const nxE = dx / rx, nyE = dy / ry;
              const dE = Math.hypot(nxE, nyE);
              if (dE > 0.001 && dE < 1.0) {
                const overlap = (1.0 - dE) * 0.42;
                const px = (nxE / dE) * rx * overlap * 0.5;
                const py = (nyE / dE) * ry * overlap * 0.5;
                a.x -= px; b.x += px;
                // Only lift the upper ring gently; never push lower ring down through the floor
                if (a.y < b.y) { a.y -= Math.abs(py) * 1.25; }
                else { b.y -= Math.abs(py) * 1.25; }
                if (iter === 0) {
                  const d = Math.hypot(dx, dy) || 1;
                  const nx = dx / d, ny = dy / d;
                  const dv = ((b.vx - a.vx) * nx + (b.vy - a.vy) * ny) * 0.22;
                  if (dv < 0) { a.vx += nx * dv; a.vy += ny * dv; b.vx -= nx * dv; b.vy -= ny * dv; }
                }
              }
            }
          }
          // Re-clamp all free rings strictly inside tank bounds after each relaxation pass
          for (const rg of ar.rings) {
            if (rg.onPeg >= 0) continue;
            const pad = rg.r * 0.92;
            const floorY = tk.y + tk.h * 0.90 - pad * 0.35;
            if (rg.x < tk.x + pad) rg.x = tk.x + pad;
            else if (rg.x > tk.x + tk.w - pad) rg.x = tk.x + tk.w - pad;
            if (rg.y < surf + pad * 0.4) rg.y = surf + pad * 0.4;
            else if (rg.y > floorY) { rg.y = floorY; if (rg.vy > 0) rg.vy = 0; }
          }
        }

        if (hookedNow !== ar.hookedCount) {
          ar.hookedCount = hookedNow;
          arUpdateHud(true);
          if (ar.hookedCount >= ar.totalRings) {
            if (ar.mode === 'endless') {
              ar.stage += 1;
              ar.timeLeft = Math.min(60, ar.timeLeft + 18);
              meta.bonusStars += 1; saveMeta();
              document.getElementById('ar-hud-tag').textContent = `STAGE ${ar.stage}`;
              showToast(`Stage ${ar.stage}! +18 Detik & +1 ★ Bonus!`, 2100);
              sound.playPrizeWin();
              arSpawnTank(buildAirLevelSpec(Math.min(AR_TOTAL_LEVELS, ar.stage * 4)), true);
              return;
            } else {
              arFinishMatch(true);
              return;
            }
          }
        }

        for (let i = ar.bubbles.length - 1; i >= 0; i--) {
          const bb = ar.bubbles[i];
          bb.life += dt;
          if (bb.life >= bb.maxLife || bb.y < tk.y + 4) { ar.bubbles.splice(i, 1); continue; }
          bb.vx *= Math.pow(0.93, dt * 60);
          bb.vy += (-90 * s - bb.vy * 1.4) * dt;
          bb.x += bb.vx * dt + Math.sin(ar.time * 8 + i) * 12 * dt;
          bb.y += bb.vy * dt;
        }
        for (let i = ar.popTexts.length - 1; i >= 0; i--) {
          const ft = ar.popTexts[i];
          ft.life += dt;
          if (ft.life >= ft.maxLife) { ar.popTexts.splice(i, 1); continue; }
          ft.y += ft.vy * dt;
        }
      }

      function shadeHex(hex, amt) {
        const m = /^#?([0-9a-f]{6})$/i.exec(hex || ''); if (!m) return hex;
        const n = parseInt(m[1], 16); let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
        const f = (v) => Math.max(0, Math.min(255, Math.round(amt < 0 ? v * (1 + amt) : v + (255 - v) * amt)));
        return `rgb(${f(r)},${f(g)},${f(b)})`;
      }
      function arRender() {
        const c = arCtx, w = arView.w, h = arView.h;
        c.setTransform(arView.dpr, 0, 0, arView.dpr, 0, 0);
        const cDef = AR_CASES.find(x => x.id === settings.arCaseId) || AR_CASES[0];
        const tk = arView.tank;
        const s = arView.scale;

        // v37: the red TV-shaped toy from the polaroid, clear water with a real surface, 3D rings that wrap the pegs
        const arBgId = typeof gnGetActiveBgId === 'function' ? gnGetActiveBgId('air') : 'arcade';
        if (arBgId !== 'arcade' && typeof gnDrawIndonesianBg === 'function') {
          gnDrawIndonesianBg(c, w, h, arBgId, ar.time);
        } else {
          const bg = c.createLinearGradient(0, 0, 0, h);
          bg.addColorStop(0, '#3a2a1e'); bg.addColorStop(1, '#1b130d');
          if (!(window.GN_NB && window.GN_NB.drawCover(c, 'air_bg', w, h, 0.92))) {
            c.fillStyle = bg; c.fillRect(0, 0, w, h);
          }
        }
        // v198: Nano Banana 3D retro handheld casing (all 6 shop skins!) + 4-frame animated pump buttons
        const bx = tk.x - 22, by = tk.y - 22, bw = tk.w + 44, bh = tk.h + 140;
        const _arCaseMap = { koral: 0, biru: 1, kuning: 2, hijau: 3, transparan: 4, emas: 5 };
        const _arCaseIdx = _arCaseMap[cDef.id] !== undefined ? _arCaseMap[cDef.id] : 0;
        const _hasNbArCase = false; // v202: classic original handheld console
        if (!_hasNbArCase) {
        c.fillStyle = 'rgba(0,0,0,0.35)'; c.beginPath(); c.roundRect(bx + 4, by + 10, bw, bh, 40); c.fill();
        const cg = c.createLinearGradient(bx, by, bx + bw, by + bh);
        cg.addColorStop(0, cDef.body); cg.addColorStop(0.55, cDef.body); cg.addColorStop(1, cDef.dark);
        c.fillStyle = cg; c.beginPath(); c.roundRect(bx, by, bw, bh, 40); c.fill();
        const gl = c.createLinearGradient(0, by, 0, by + bh * 0.4);
        gl.addColorStop(0, 'rgba(255,255,255,0.32)'); gl.addColorStop(1, 'rgba(255,255,255,0)');
        c.fillStyle = gl; c.beginPath(); c.roundRect(bx + 8, by + 6, bw - 16, bh * 0.4, 34); c.fill();
        c.strokeStyle = 'rgba(0,0,0,0.25)'; c.lineWidth = 2; c.beginPath(); c.roundRect(bx, by, bw, bh, 40); c.stroke();
        // fill-plug cap on the top right (like the polaroid)
        c.fillStyle = cDef.dark; c.beginPath(); c.roundRect(bx + bw - 70, by - 12, 34, 16, 6); c.fill();
        c.fillStyle = 'rgba(255,255,255,0.3)'; c.fillRect(bx + bw - 66, by - 10, 26, 4);
        // window bezel
        c.fillStyle = 'rgba(0,0,0,0.35)'; c.beginPath(); c.roundRect(tk.x - 6, tk.y - 6, tk.w + 12, tk.h + 12, 24); c.fill();
        }

        c.save();
        c.beginPath(); c.roundRect(tk.x, tk.y, tk.w, tk.h, 18); c.clip();
        // air pocket above the waterline
        const surfY = tk.y + tk.h * 0.07;
        c.fillStyle = '#d9eef3'; c.fillRect(tk.x, tk.y, tk.w, surfY - tk.y + 4);
        // clear water
        const wg = c.createLinearGradient(0, surfY, 0, tk.y + tk.h);
        wg.addColorStop(0, '#9fe3f0'); wg.addColorStop(0.45, '#5cc7e0'); wg.addColorStop(1, '#2a95b8');
        c.fillStyle = wg;
        c.beginPath(); c.moveTo(tk.x, tk.y + tk.h);
        for (let x = 0; x <= tk.w; x += 6) {
          const yy = surfY + Math.sin(x * 0.045 + ar.time * 2.4) * 2.2 * s + Math.sin(x * 0.11 - ar.time * 3.1) * 1.2 * s + (ar.jetL + ar.jetR) * Math.sin(x * 0.09 + ar.time * 9) * 3 * s;
          c.lineTo(tk.x + x, yy);
        }
        c.lineTo(tk.x + tk.w, tk.y + tk.h); c.closePath(); c.fill();
        // surface highlight (meniscus)
        c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 2;
        c.beginPath();
        for (let x = 0; x <= tk.w; x += 6) {
          const yy = surfY + Math.sin(x * 0.045 + ar.time * 2.4) * 2.2 * s + Math.sin(x * 0.11 - ar.time * 3.1) * 1.2 * s + (ar.jetL + ar.jetR) * Math.sin(x * 0.09 + ar.time * 9) * 3 * s;
          x ? c.lineTo(tk.x + x, yy) : c.moveTo(tk.x + x, yy);
        }
        c.stroke();
        // moving caustic light network
        c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = 'rgba(255,255,255,0.045)'; c.lineWidth = 3 * s;
        for (let k = 0; k < 5; k++) {
          c.beginPath();
          for (let x = 0; x <= tk.w; x += 10) {
            const yy = surfY + 30 * s + k * tk.h * 0.12 + Math.sin(x * 0.03 + ar.time * (1.1 + k * 0.17) + k) * 10 * s;
            x ? c.lineTo(tk.x + x, yy) : c.moveTo(tk.x + x, yy);
          }
          c.stroke();
        }
        c.restore();
        // light shafts from the top
        c.fillStyle = 'rgba(255, 255, 255, 0.08)';
        for (let k = 0; k < 4; k++) {
          const rx = tk.x + ((k * 96 + ar.time * 10) % (tk.w + 90)) - 45;
          c.beginPath(); c.moveTo(rx, surfY); c.lineTo(rx + 22, surfY); c.lineTo(rx - 18, tk.y + tk.h); c.lineTo(rx - 44, tk.y + tk.h); c.fill();
        }
        // suspended specks (gently drift with underwater current - no cluttered text box!)
        const curDrift = (ar.spec && ar.spec.currentAmp > 0) ? Math.sin(ar.time * 1.35) * (ar.spec.currentAmp * 0.45) : 0;
        c.fillStyle = 'rgba(255,255,255,0.35)';
        for (let k = 0; k < 18; k++) {
          const rawX = (k * 61.7 + Math.sin(ar.time * 0.6 + k) * 12 + ar.time * curDrift) % tk.w;
          const px = tk.x + (rawX < 0 ? rawX + tk.w : rawX);
          const py = surfY + ((k * 37 + ar.time * 6 * (k % 3 + 1)) % (tk.h * 0.8));
          c.beginPath(); c.arc(px, py, 0.9 + (k % 3) * 0.4, 0, Math.PI * 2); c.fill();
        }
        // plastic floor with the two jet nozzles
        const floorY = tk.y + tk.h * 0.9;
        const fg = c.createLinearGradient(0, floorY, 0, tk.y + tk.h);
        fg.addColorStop(0, 'rgba(255,255,255,0.55)'); fg.addColorStop(1, 'rgba(210,235,240,0.75)');
        c.fillStyle = fg; c.beginPath(); c.moveTo(tk.x, floorY + 6); c.quadraticCurveTo(tk.x + tk.w / 2, floorY - 6, tk.x + tk.w, floorY + 6); c.lineTo(tk.x + tk.w, tk.y + tk.h); c.lineTo(tk.x, tk.y + tk.h); c.closePath(); c.fill();
        for (const fx of [0.14, 0.86]) {
          c.fillStyle = 'rgba(30, 80, 100, 0.55)'; c.beginPath(); c.ellipse(tk.x + tk.w * fx, tk.y + tk.h - 10, 12 * s, 5 * s, 0, 0, Math.PI * 2); c.fill();
        }
        // jet plumes
        for (const [jv, fx, dir] of [[ar.jetL, 0.14, 1], [ar.jetR, 0.86, -1]]) {
          if (jv < 0.02) continue;
          const jx = tk.x + tk.w * fx, jy = tk.y + tk.h - 10;
          const jg = c.createLinearGradient(jx, jy, jx + dir * tk.w * 0.3, tk.y + tk.h * 0.3);
          jg.addColorStop(0, `rgba(235, 252, 255, ${jv * 0.55})`); jg.addColorStop(1, 'rgba(235, 252, 255, 0)');
          c.fillStyle = jg; c.beginPath(); c.moveTo(jx - 8, jy); c.quadraticCurveTo(jx + dir * tk.w * 0.05, tk.y + tk.h * 0.6, jx + dir * tk.w * 0.1 - 30, tk.y + tk.h * 0.3); c.lineTo(jx + dir * tk.w * 0.36, tk.y + tk.h * 0.34); c.quadraticCurveTo(jx + dir * tk.w * 0.12, tk.y + tk.h * 0.62, jx + 8, jy); c.closePath(); c.fill();
        }

        // rings: back half, then pegs, then front half (so a ring on a peg wraps around it)
        const wob = (rg) => Math.sin(ar.time * 2.3 + rg.x * 0.05) * 0.6 * s;
        const ringGeom = (rg) => ({ rx: rg.r, ry: rg.r * (0.34 + Math.min(0.12, Math.abs(rg.vAng) * 0.03)) });
        const drawRingHalf = (rg, front) => {
          const { rx, ry } = ringGeom(rg);
          c.save(); c.translate(rg.x + wob(rg), rg.y); c.rotate(rg.ang);
          const a0 = front ? 0 : Math.PI, a1 = front ? Math.PI : Math.PI * 2;
          c.lineCap = 'round';
          c.strokeStyle = 'rgba(10, 40, 60, 0.25)'; c.lineWidth = 7.5 * s;
          c.beginPath(); c.ellipse(1.5, 2.5, rx, ry, 0, a0, a1); c.stroke();
          c.strokeStyle = front ? rg.col : shadeHex(rg.col, -0.28); c.lineWidth = 6.2 * s;
          c.beginPath(); c.ellipse(0, 0, rx, ry, 0, a0, a1); c.stroke();
          if (front) {
            c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 1.6 * s;
            c.beginPath(); c.ellipse(0, -1.2 * s, rx * 0.93, ry * 0.8, 0, Math.PI * 0.15, Math.PI * 0.55); c.stroke();
            c.strokeStyle = 'rgba(0,0,0,0.22)'; c.lineWidth = 1.4 * s;
            c.beginPath(); c.ellipse(0, 1.6 * s, rx * 1.02, ry * 1.1, 0, Math.PI * 0.2, Math.PI * 0.8); c.stroke();
          } else {
            c.strokeStyle = 'rgba(255,255,255,0.3)'; c.lineWidth = 1.2 * s;
            c.beginPath(); c.ellipse(0, -1 * s, rx * 0.95, ry * 0.85, 0, Math.PI * 1.2, Math.PI * 1.6); c.stroke();
          }
          c.restore();
        };
        for (const rg of ar.rings) if (rg.onPeg >= 0) drawRingHalf(rg, false);
        for (const p of ar.pegs) {
          if (false && window.GN_NB && window.GN_NB.img('air_buttons_pegs')) {
            const pLen = Math.hypot(p.tipX - p.bx, p.tipY - p.by);
            const pAng = Math.atan2(p.tipY - p.by, p.tipX - p.bx) + Math.PI * 0.5;
            const pw = Math.max(26 * s, pLen * 0.42);
            const ph = pLen * 1.16;
            c.save();
            c.translate(p.bx, p.by + 4 * s);
            c.rotate(pAng);
            window.GN_NB.drawCell(c, 'air_buttons_pegs', 4, 2, 6, -pw * 0.5, -ph * 0.92, pw, ph);
            c.restore();
            continue;
          }
          c.save();
          c.fillStyle = 'rgba(255,255,255,0.65)'; c.beginPath(); c.ellipse(p.bx, p.by + 2, 13 * s, 5 * s, 0, 0, Math.PI * 2); c.fill();
          const ang = Math.atan2(p.tipY - p.by, p.tipX - p.bx), nx = -Math.sin(ang), ny = Math.cos(ang);
          const wB = 5 * s, wT = 2.6 * s;
          const pg = c.createLinearGradient(p.bx - nx * wB, p.by - ny * wB, p.bx + nx * wB, p.by + ny * wB);
          pg.addColorStop(0, '#c9d6dc'); pg.addColorStop(0.4, '#ffffff'); pg.addColorStop(1, '#9fb3bd');
          c.fillStyle = pg;
          c.beginPath(); c.moveTo(p.bx - nx * wB, p.by - ny * wB); c.lineTo(p.tipX - nx * wT, p.tipY - ny * wT); c.arc(p.tipX, p.tipY, wT, ang - Math.PI / 2, ang + Math.PI / 2, true); c.lineTo(p.bx + nx * wB, p.by + ny * wB); c.closePath(); c.fill();
          c.strokeStyle = 'rgba(40, 80, 100, 0.35)'; c.lineWidth = 1; c.stroke();
          c.restore();
        }
        for (const rg of ar.rings) {
          if (rg.onPeg < 0) drawRingHalf(rg, false);
          drawRingHalf(rg, true);
        }

        // Bubbles!
        for (const bb of ar.bubbles) {
          const alpha = Math.max(0, 1 - bb.life / bb.maxLife);
          c.save(); c.globalAlpha = alpha * 0.78;
          c.fillStyle = 'rgba(220, 252, 255, 0.35)';
          c.strokeStyle = '#ffffff'; c.lineWidth = 1.3;
          c.beginPath(); c.arc(bb.x, bb.y, bb.r, 0, Math.PI * 2); c.fill(); c.stroke();
          c.restore();
        }



        // Popups
        for (const ft of ar.popTexts) {
          gnDrawComicPop(c, ft.x, ft.y, ft.text, ft.color || '#ffe066', ft.life / Math.max(0.01, ft.maxLife), { size: 20 });
        }
        c.restore();
        // v198: Draw Nano Banana 3D handheld casing frame (with transparent screen window!) + 4-frame animated pump buttons
        if (_hasNbArCase) {
          c.save();
          c.shadowColor = 'rgba(0, 0, 0, 0.36)';
          c.shadowBlur = 18;
          c.shadowOffsetY = 8;
          const ox = tk.x - tk.w * 0.145;
          const oy = tk.y - tk.h * 0.145;
          const ow = tk.w * 1.29;
          const oh = tk.h * 1.56;
          window.GN_NB.drawCell(c, 'air_cases', 3, 2, _arCaseIdx, ox, oy, ow, oh);
          c.restore();
          if (window.GN_NB && window.GN_NB.img('air_buttons_pegs')) {
            const btnSz = Math.min(82, tk.w * 0.25);
            const btnY = tk.y + tk.h + 56;
            const getBtnFrame = (jv) => jv > 0.52 ? 2 : (jv > 0.20 ? 1 : (jv > 0.03 ? 3 : 0));
            const lx = tk.x + tk.w * 0.21;
            const rx = tk.x + tk.w * 0.79;
            window.GN_NB.drawCell(c, 'air_buttons_pegs', 4, 2, getBtnFrame(ar.jetL), lx - btnSz * 0.5, btnY - btnSz * 0.5, btnSz, btnSz);
            window.GN_NB.drawCell(c, 'air_buttons_pegs', 4, 2, getBtnFrame(ar.jetR), rx - btnSz * 0.5, btnY - btnSz * 0.5, btnSz, btnSz);
          }
        }


        // Glossy acrylic frame border
        c.strokeStyle = 'rgba(255, 250, 238, 0.55)'; c.lineWidth = 3;
        c.beginPath(); c.roundRect(tk.x, tk.y, tk.w, tk.h, 18); c.stroke();
      }

      function arClearInput() {
        const bl = document.getElementById('btn-ar-left');
        const br = document.getElementById('btn-ar-right');
        if (bl) bl.classList.remove('pressed');
        if (br) br.classList.remove('pressed');
      }
      ar.onPause = arClearInput;
      [['btn-ar-left', 'left'], ['btn-ar-right', 'right']].forEach(([bid, side]) => {
        const b = document.getElementById(bid);
        if (!b) return;
        b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); sound.unlock(); b.classList.add('pressed'); arPump(side); });
        const un = () => b.classList.remove('pressed');
        b.addEventListener('pointerup', un); b.addEventListener('pointercancel', un); b.addEventListener('pointerleave', un);
      });
      window.addEventListener('pointercancel', () => { if (activeView === 'air') arClearInput(); });
      window.addEventListener('blur', () => { if (activeView === 'air') arClearInput(); });
      arCanvas.addEventListener('pointerdown', (e) => {
        sound.unlock();
        if (activeView !== 'air' || ar.phase !== 'playing') return;
        const rect = arCanvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        arPump(x < arView.w * 0.5 ? 'left' : 'right');
      });

      document.getElementById('btn-arm-back').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); showView('hub'); });
      document.getElementById('btn-arm-settings').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); openSettings('airMenu'); });
      document.getElementById('btn-arm-continue').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startAirMatch('level', meta.arLevels.highestUnlocked); });
      document.getElementById('btn-ar-daily').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startAirMatch('daily', 1); });
      document.getElementById('btn-ar-endless').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startAirMatch('endless', 1); });
      document.getElementById('btn-ar-pause').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); arClearInput(); openPauseMenu(); });
      document.getElementById('btn-ar-menu').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); arClearInput(); openPauseMenu(); });
      document.getElementById('btn-ar-restart').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startAirMatch(ar.mode, ar.level); });
      document.getElementById('btn-ar-intro-ok').addEventListener('click', () => {
        sound.unlock(); sound.playUiTap(); settings.seenArTutorial = true; saveSettings();
        document.getElementById('overlay-ar-intro').classList.add('hidden'); ar.phase = 'playing';
      });
      document.getElementById('btn-ar-end-next').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startAirMatch('level', ar.level + 1); });
      document.getElementById('btn-ar-end-replay').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startAirMatch(ar.mode, ar.level); });
      document.getElementById('btn-ar-end-levels').addEventListener('click', () => {
        sound.unlock(); sound.playUiTap(); closeOverlays();
        arActiveChapter = Math.floor((ar.level - 1) / 10); showView('airMenu');
      });
      document.getElementById('btn-ar-end-quit').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); closeOverlays(); showView('hub'); });
      window.addEventListener('resize', arResize);
      window.addEventListener('orientationchange', () => setTimeout(arResize, 120));


      
      Object.assign(window, { ar, arView, arRender, arResize, arUpdate, renderAirMenu, startAirMatch, shadeHex });
      if (window._gnMarkGameReady) window._gnMarkGameReady('air');
})();

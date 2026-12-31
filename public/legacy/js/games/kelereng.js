(() => {
  'use strict';
/* =====================================================================
         7. KELERENG 2D CANVAS GAME ENGINE (Clean Original Gameplay + 100 Levels)
         ===================================================================== */
      const canvas = document.getElementById('game');
      const ctx = canvas.getContext('2d', { alpha: false });
      const bgCanvas = document.createElement('canvas');
      const bgCtx = bgCanvas.getContext('2d');

      const MAX_DRAG = 140;
      const MIN_DRAG_CANCEL = 13;
      const MAX_LAUNCH_SPEED = 940;
      const SUBSTEPS = 5;
      const RESTITUTION = 0.89;
      const VISCOUS_DRAG = 0.986;
      const ROLLING_FRICTION = 105;
      const STOP_SPEED = 7.5;

      const view = {
        width: 360,
        height: 640,
        dpr: 1,
        scale: 1,
        cx: 180,
        cy: 320,
        worldHalfW: 260,
        worldTop: -260,
        worldBottom: 340
      };

      const state = {
        mode: 'level', // 'level' | 'daily' | 'endless'
        level: 1,
        endlessWave: 1,
        endlessTotalCollected: 0,
        spec: null,
        phase: 'aiming', // 'aiming' | 'moving' | 'returning' | 'paused' | 'won' | 'lost'
        phaseBeforePause: 'aiming',
        shotsRemaining: 10,
        timeLeft: 0,
        lastWholeSec: 0,
        lostByTime: false,
        totalTargets: 5,
        collectedCount: 0,
        marbles: [],
        stones: [],
        shooter: null,
        knockedOutThisShot: 0,
        particles: [],
        floatingTexts: [],
        impactRings: [],
        shakeTime: 0,
        shakeAmp: 0,
        time: 0,

        pointerId: null,
        isDragging: false,
        dragStartWorld: { x: 0, y: 0 },
        dragVec: { x: 0, y: 0 },
        power: 0,

        returnAnim: { active: false, fromX: 0, fromY: 0, toX: START_POS.x, toY: START_POS.y, t: 0, duration: 0.34 },
        endTimer: null
      };

      function screenToWorld(clientX, clientY) {
        const rect = canvas.getBoundingClientRect();
        return {
          x: (clientX - rect.left - view.cx) / view.scale,
          y: (clientY - rect.top - view.cy) / view.scale
        };
      }

      function drawChalkCircle(c, cx, cy, radius, scale, rand) {
        const segments = 120;
        const wobble = [];
        for (let i = 0; i < segments; i++) {
          const theta = (i / segments) * Math.PI * 2;
          wobble.push((Math.sin(theta * 3 + 0.7) * 2.1 + Math.sin(theta * 7 - 1.2) * 1.15 + Math.cos(theta * 11 + 0.4) * 0.65) * scale);
        }

        c.save();
        c.strokeStyle = 'rgba(255, 250, 238, 0.16)';
        c.lineWidth = 10 * scale;
        c.lineCap = 'round';
        c.beginPath();
        for (let i = 0; i <= segments; i++) {
          const idx = i % segments;
          const theta = (idx / segments) * Math.PI * 2;
          const r = radius + wobble[idx];
          const x = cx + Math.cos(theta) * r;
          const y = cy + Math.sin(theta) * r;
          if (i === 0) c.moveTo(x, y); else c.lineTo(x, y);
        }
        c.stroke();

        for (let pass = 0; pass < 3; pass++) {
          c.strokeStyle = pass === 0 ? 'rgba(252, 248, 238, 0.74)' : 'rgba(255, 252, 244, 0.36)';
          c.lineWidth = (pass === 0 ? 4.4 : 2.6) * scale;
          c.beginPath();
          for (let i = 0; i <= segments; i++) {
            const idx = i % segments;
            const theta = (idx / segments) * Math.PI * 2;
            const r = radius + wobble[idx] + (rand() - 0.5) * 2.1 * scale;
            const x = cx + Math.cos(theta) * r;
            const y = cy + Math.sin(theta) * r;
            if (i === 0) c.moveTo(x, y); else c.lineTo(x, y);
          }
          c.stroke();
        }

        for (let i = 0; i < 380; i++) {
          const idx = Math.floor(rand() * segments);
          const theta = (idx / segments) * Math.PI * 2 + (rand() - 0.5) * 0.06;
          const r = radius + wobble[idx] + (rand() - 0.5) * 9.5 * scale;
          const sz = (0.7 + rand() * 1.8) * scale;
          c.fillStyle = `rgba(255, 252, 242, ${0.18 + rand() * 0.52})`;
          c.fillRect(cx + Math.cos(theta) * r, cy + Math.sin(theta) * r, sz, sz);
        }
        c.restore();
      }

      function buildBackground() {
        const w = view.width;
        const h = view.height;
        const dpr = view.dpr;
        bgCanvas.width = Math.max(1, Math.round(w * dpr));
        bgCanvas.height = Math.max(1, Math.round(h * dpr));
        bgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const rand = mulberry32(19980817 + state.level * 37);

        const activeKlBg = typeof gnGetActiveBgId === 'function' ? gnGetActiveBgId('kelereng') : 'tanah';
        if (activeKlBg !== 'tanah' && typeof gnDrawIndonesianBg === 'function') {
          gnDrawIndonesianBg(bgCtx, w, h, activeKlBg, 0);
        } else {
        // Warm sunlit Indonesian dirt yard (subtle warm shift per chapter!)
        const chap = Math.floor((state.level - 1) / 20);
        const palList = [
          ['#c79c6d', '#b38658', '#956a41', '#775130'],
          ['#c4996e', '#ac7e53', '#8c613b', '#6d4728'],
          ['#bfb08d', '#a99570', '#8a7652', '#6b593c'],
          ['#c99768', '#b07a4c', '#8f5d35', '#6e4323'],
          ['#bfa176', '#a88558', '#87653d', '#664827']
        ];
        const cp = palList[chap % palList.length];

        const grad = bgCtx.createRadialGradient(view.cx - view.scale * 35, view.cy - view.scale * 45, view.scale * 20, view.cx, view.cy, Math.max(w, h) * 0.82);
        grad.addColorStop(0, cp[0]);
        grad.addColorStop(0.42, cp[1]);
        grad.addColorStop(0.78, cp[2]);
        grad.addColorStop(1, cp[3]);
        if (window.GN_NB && window.GN_NB.drawCover(bgCtx, 'klr_bg', w, h, 1)) {
          bgCtx.fillStyle = grad;
          bgCtx.globalAlpha = 0.14;
          bgCtx.fillRect(0, 0, w, h);
          bgCtx.globalAlpha = 1;
        } else {
          bgCtx.fillStyle = grad;
          bgCtx.fillRect(0, 0, w, h);
        }

        for (let i = 0; i < 40; i++) {
          const px = rand() * w;
          const py = rand() * h;
          const pr = (30 + rand() * 90) * view.scale;
          const pGrad = bgCtx.createRadialGradient(px, py, 0, px, py, pr);
          pGrad.addColorStop(0, rand() > 0.45 ? 'rgba(225, 191, 145, 0.13)' : 'rgba(84, 52, 26, 0.12)');
          pGrad.addColorStop(1, 'rgba(0,0,0,0)');
          bgCtx.fillStyle = pGrad;
          bgCtx.beginPath();
          bgCtx.arc(px, py, pr, 0, Math.PI * 2);
          bgCtx.fill();
        }

        const grainCount = Math.min(4800, Math.floor((w * h) / 76));
        for (let i = 0; i < grainCount; i++) {
          const gx = rand() * w;
          const gy = rand() * h;
          const gs = 0.7 + rand() * 1.4;
          const tone = rand();
          bgCtx.fillStyle = tone < 0.45
            ? `rgba(62, 37, 17, ${0.07 + rand() * 0.13})`
            : (tone < 0.85 ? `rgba(242, 218, 182, ${0.06 + rand() * 0.12})` : `rgba(115, 72, 38, ${0.1 + rand() * 0.1})`);
          bgCtx.fillRect(gx, gy, gs, gs);
        }

        for (let i = 0; i < 64; i++) {
          const px = rand() * w;
          const py = rand() * h;
          const inside = Math.hypot((px - view.cx) / view.scale, (py - view.cy) / view.scale) < ARENA_RADIUS * 1.05;
          const rx = (inside ? 1.2 + rand() * 2.0 : 2.0 + rand() * 4.0) * view.scale;
          const ry = rx * (0.62 + rand() * 0.35);
          bgCtx.save();
          bgCtx.translate(px, py);
          bgCtx.rotate(rand() * Math.PI);
          bgCtx.fillStyle = 'rgba(42, 24, 10, 0.24)';
          bgCtx.beginPath();
          bgCtx.ellipse(rx * 0.22, ry * 0.35, rx, ry, 0, 0, Math.PI * 2);
          bgCtx.fill();
          const sh = Math.floor(110 + rand() * 75);
          bgCtx.fillStyle = `rgb(${sh + 14}, ${sh + 2}, ${sh - 18})`;
          bgCtx.beginPath();
          bgCtx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
          bgCtx.fill();
          bgCtx.restore();
        }
        }

        const ringR = ARENA_RADIUS * view.scale;
        drawChalkCircle(bgCtx, view.cx, view.cy, ringR, view.scale, rand);

        const sx = view.cx + START_POS.x * view.scale;
        const sy = view.cy + START_POS.y * view.scale;
        bgCtx.save();
        bgCtx.strokeStyle = 'rgba(252, 248, 236, 0.44)';
        bgCtx.lineWidth = Math.max(1.5, 2.2 * view.scale);
        bgCtx.setLineDash([4 * view.scale, 4 * view.scale]);
        bgCtx.beginPath();
        bgCtx.arc(sx, sy, (SHOOTER_RADIUS + 5.5) * view.scale, 0, Math.PI * 2);
        bgCtx.stroke();
        bgCtx.restore();
      }

      function createMarble({ id, x, y, r, mass, isShooter, isHeavy, palette }) {
        return {
          id, x, y, vx: 0, vy: 0, r, mass, isShooter, isHeavy: Boolean(isHeavy), palette,
          rollPhase: Math.random() * Math.PI * 2,
          swirlAngle: Math.random() * Math.PI * 2,
          swirlOffsetX: 0,
          swirlOffsetY: 0,
          bubbles: [
            { a: Math.random() * Math.PI * 2, d: 0.25 + Math.random() * 0.3, s: 0.08 + Math.random() * 0.04 },
            { a: Math.random() * Math.PI * 2, d: 0.22 + Math.random() * 0.34, s: 0.05 + Math.random() * 0.03 }
          ],
          collected: false,
          collectTimer: 0,
          alpha: 1,
          scaleAnim: 1,
          active: true
        };
      }

      function spawnKelerengWave(spec, keepShots = false) {
        state.spec = spec;
        if (!keepShots) state.shotsRemaining = spec.maxShots;
        state.totalTargets = spec.targets.length;
        state.collectedCount = 0;
        state.knockedOutThisShot = 0;

        state.particles = [];
        state.floatingTexts = [];
        state.impactRings = [];
        state.stones = spec.stones;
        state.isDragging = false;
        state.pointerId = null;
        state.power = 0;
        state.returnAnim.active = false;
        state.phase = 'aiming';

        const gaco = GACO_OPTIONS.find(g => g.id === settings.gacoId) || GACO_OPTIONS[0];
        document.getElementById('hud-gaco-dot').style.background = gaco.dotBg;

        const shooter = createMarble({
          id: 'shooter',
          x: START_POS.x,
          y: START_POS.y,
          r: SHOOTER_RADIUS,
          mass: gaco.mass || 1.4,
          isShooter: true,
          palette: gaco
        });

        const marbles = [shooter];
        spec.targets.forEach((pt, idx) => {
          marbles.push(createMarble({
            id: `target-${idx}`,
            x: pt.x,
            y: pt.y,
            r: pt.r,
            mass: pt.isHeavy ? 1.85 : 1.0,
            isShooter: false,
            isHeavy: pt.isHeavy,
            palette: pt.isHeavy ? HEAVY_PALETTE : TARGET_PALETTES[(idx + state.level + state.endlessWave) % TARGET_PALETTES.length]
          }));
        });
        state.shooter = shooter;
        state.marbles = marbles;
        updateHUD(false, false);
        hidePowerUI();
        buildBackground();
      }

      function startLevel(lvl, mode = 'level') {
        if (state.endTimer) { clearTimeout(state.endTimer); state.endTimer = null; }
        closeOverlays();
        if (typeof gnRecordRoundStart === 'function') gnRecordRoundStart('kelereng');

        state.mode = mode;
        state.endlessWave = 1;
        state.endlessTotalCollected = 0;
        state.lostByTime = false;

        let spec;
        if (mode === 'daily') {
          const seedLvl = 15 + (getDailySeed(11) % 70);
          state.level = seedLvl;
          spec = buildLevelSpec(seedLvl);
          document.getElementById('hud-lvl-tag').textContent = 'DAILY';
        } else if (mode === 'pvp') {
          state.level = 24;
          spec = _raw_buildLevelSpec(24);
          spec.maxShots = 99;
          spec.timeSec = 0;
          state.pvpTurn = 1; state.p1Score = 0; state.p2Score = 0;
          document.getElementById('hud-lvl-tag').textContent = settings.lang === 'en' ? 'P1 TURN' : 'P1 GILIRAN';
        } else if (mode === 'endless') {
          state.level = 1;
          spec = buildLevelSpec(1);
          spec.maxShots = 10;
          spec.timeSec = 75;
          document.getElementById('hud-lvl-tag').textContent = 'WAVE 1';
        } else {
          state.level = Math.max(1, Math.min(TOTAL_LEVELS, lvl));
          spec = buildLevelSpec(state.level);
          document.getElementById('hud-lvl-tag').textContent = `LVL ${state.level}`;
        }

        state.timeLeft = spec.timeSec || 0;
        state.lastWholeSec = Math.ceil(state.timeLeft);

        showView('game');
        spawnKelerengWave(spec, false);
        if (state.timeLeft > 0 && typeof gnTimerShow === 'function') gnTimerShow(state.timeLeft, 10);
        else if (typeof gnTimerHide === 'function') gnTimerHide();

        if (typeof gnCoachMaybeStart === 'function' && gnCoachMaybeStart('kelereng')) {
        } else {
          const prefix = mode === 'daily' ? t('dailyTitle') : (mode === 'endless' ? 'Endless Wave 1' : `Level ${state.level}`);
          showToast(`${prefix}: ${t('dragHint')}`, 2000);
        }
      }

      function advanceKelerengEndlessWave() {
        state.endlessWave += 1;
        state.shotsRemaining = Math.min(15, state.shotsRemaining + 4);
        state.timeLeft = Math.min(95, (state.timeLeft || 0) + 12);
        state.lastWholeSec = Math.ceil(state.timeLeft);
        if (typeof gnTimerShow === 'function') gnTimerShow(state.timeLeft, 10);
        if (state.endlessWave - 1 > meta.klEndless.bestWave) {
          meta.klEndless.bestWave = state.endlessWave - 1;
        }
        if (state.endlessTotalCollected > meta.klEndless.bestScore) {
          meta.klEndless.bestScore = state.endlessTotalCollected;
        }
        if ((state.endlessWave - 1) % 2 === 0) {
          meta.bonusStars += 1;
          showToast(`Wave ${state.endlessWave}! +4 Tembak, +12d & +1 !`, 2300);
        } else {
          showToast(`Wave ${state.endlessWave}! +4 Tembak & +12 Detik!`, 2100);
        }
        saveMeta();
        sound.playEnd(true);

        const nextSpec = buildLevelSpec(((state.endlessWave * 7) % TOTAL_LEVELS) + 1);
        state.level = nextSpec.level;
        document.getElementById('hud-lvl-tag').textContent = `WAVE ${state.endlessWave}`;
        spawnKelerengWave(nextSpec, true);
      }

      function updateHUD(bumpScore = false, bumpShots = false) {
        const shEl = document.getElementById('shots-val');
        const scEl = document.getElementById('score-val');
        if (state.mode === 'pvp') {
          const pns = Array.isArray(window._klPartyNames) && window._klPartyNames.length >= 2 ? window._klPartyNames : ['Pemain 1', 'Pemain 2'];
          const p1Nm = (pns[0] || 'Pemain 1').slice(0, 10);
          const p2Nm = (pns[1] || 'Pemain 2').slice(0, 10);
          document.getElementById('hud-lbl-shots').textContent = `${p1Nm} (Biru)`;
          document.getElementById('hud-lbl-marbles').textContent = `${p2Nm} (Merah)`;
          shEl.textContent = String(state.p1Score || 0);
          scEl.textContent = String(state.p2Score || 0);
          shEl.classList.remove('low');
          document.getElementById('hud-lvl-tag').textContent = settings.lang === 'en' ? (state.pvpTurn === 1 ? `${p1Nm.toUpperCase()}'S TURN` : `${p2Nm.toUpperCase()}'S TURN`) : (state.pvpTurn === 1 ? `GILIRAN ${p1Nm.toUpperCase()}` : `GILIRAN ${p2Nm.toUpperCase()}`);
          document.getElementById('hud-gaco-dot').style.background = state.pvpTurn === 1
            ? 'radial-gradient(circle at 32% 30%, #fff, #7ad3ff 30%, #1d5fb8 70%, #0c234a)'
            : 'radial-gradient(circle at 32% 30%, #fff, #fca5a5 30%, #dc2626 70%, #7f1d1d)';
        } else {
          document.getElementById('hud-lbl-shots').textContent = t('shots');
          document.getElementById('hud-lbl-marbles').textContent = t('marbles');
          shEl.textContent = String(state.shotsRemaining);
          scEl.textContent = `${state.collectedCount}/${state.totalTargets}`;
          shEl.classList.toggle('low', state.shotsRemaining <= 3);
        }

        if (bumpScore) { scEl.classList.remove('bump'); void scEl.offsetWidth; scEl.classList.add('bump'); }
        if (bumpShots) { shEl.classList.remove('bump'); void shEl.offsetWidth; shEl.classList.add('bump'); }
      }

      function updatePowerUI(power) {
        const p = Math.max(0, Math.min(1, Number(power) || 0));
        const pct = Math.round(p * 100);
        const fillEl = document.getElementById('power-fill');
        const pctEl = document.getElementById('power-pct');
        const wrapEl = document.getElementById('power-wrap');
        if (fillEl) fillEl.style.transform = `scaleX(${p.toFixed(4)})`;
        if (pctEl) pctEl.textContent = `${pct}%`;
        if (wrapEl) wrapEl.classList.add('visible');
      }
      function hidePowerUI() {
        const fillEl = document.getElementById('power-fill');
        if (fillEl) fillEl.style.transform = 'scaleX(0)';
        document.getElementById('power-wrap')?.classList.remove('visible');
      }



      function showEndOverlay(isVictory) {
        state.phase = isVictory ? 'won' : 'lost';
        if (typeof gnTimerHide === 'function') gnTimerHide();
        sound.updateRolling(0);

        let earnedStars = 0;
        if (state.endTimer) { clearTimeout(state.endTimer); state.endTimer = null; }
        if (state.mode === 'pvp') {
          const pns = Array.isArray(window._klPartyNames) && window._klPartyNames.length >= 2 ? window._klPartyNames : ['Pemain 1', 'Pemain 2'];
          const p1Nm = pns[0] || 'Pemain 1', p2Nm = pns[1] || 'Pemain 2';
          const p1 = state.p1Score || 0, p2 = state.p2Score || 0;
          const _enKl = settings.lang === 'en'; const winner = p1 > p2 ? `${p1Nm.toUpperCase()} ${_enKl ? 'WINS!' : 'MENANG!'}` : (p2 > p1 ? `${p2Nm.toUpperCase()} ${_enKl ? 'WINS!' : 'MENANG!'}` : (_enKl ? 'DRAW!' : 'SERI!'));
          document.getElementById('end-badge').textContent = 'DUEL 1 vs 1';
          document.getElementById('end-title').textContent = winner;
          document.getElementById('end-stars').innerHTML = `<span class="on"></span><span class="on"></span><span class="on"></span>`;
          document.getElementById('end-subtitle').textContent = settings.lang === 'en' ? `Final Score: ${p1Nm} (${p1}) vs ${p2Nm} (${p2})` : `Skor Akhir: ${p1Nm} (${p1}) vs ${p2Nm} (${p2})`;
          document.getElementById('end-lbl-col').textContent = `${p1Nm.slice(0, 8)} : ${p2Nm.slice(0, 8)}`;
          document.getElementById('end-lbl-shots').textContent = 'Mode';
          document.getElementById('end-collected').textContent = `${p1} : ${p2}`;
          document.getElementById('end-shots').textContent = '1 vs 1';
          const _klNx = document.getElementById('btn-end-next'); if (_klNx) _klNx.style.display = 'none';
          window.gnReportWin?.('kelereng',!!(isVictory)); sound.playEnd(isVictory);
          document.getElementById('overlay-end').classList.remove('hidden');
          return;
        }
        document.getElementById('end-lbl-col').textContent = t('collected');
        document.getElementById('end-lbl-shots').textContent = t('shotsLeft');
        if (state.mode === 'endless') {
          if (state.endlessWave > meta.klEndless.bestWave) meta.klEndless.bestWave = state.endlessWave;
          if (state.endlessTotalCollected > meta.klEndless.bestScore) meta.klEndless.bestScore = state.endlessTotalCollected;
          saveMeta();
          document.getElementById('end-badge').textContent = `Endless • Wave ${state.endlessWave}`;
          document.getElementById('end-title').textContent = t('loseTitle');
          document.getElementById('end-stars').innerHTML = `<span class="on"></span>`;
          document.getElementById('end-subtitle').textContent =
            settings.lang === 'en'
              ? `Best Wave: ${meta.klEndless.bestWave} • Best Marbles: ${meta.klEndless.bestScore}`
              : (settings.lang === 'en' ? `Best Wave: ${meta.klEndless.bestWave} • Best Marbles: ${meta.klEndless.bestScore}` : `Rekor Wave: ${meta.klEndless.bestWave} • Rekor Kelereng: ${meta.klEndless.bestScore}`);
          document.getElementById('end-collected').textContent = String(state.endlessTotalCollected);
          document.getElementById('end-shots').textContent = `W${state.endlessWave}`;
          document.getElementById('btn-end-next').style.display = 'none';
        } else if (state.mode === 'daily') {
          if (isVictory) {
            earnedStars = 3;
            claimDailyBonus('kelereng');
          }
          document.getElementById('end-badge').textContent = `${t('dailyTitle')} • ${getTodayKey()}`;
          document.getElementById('end-title').textContent = isVictory ? t('winTitle') : t('loseTitle');
          document.getElementById('end-stars').innerHTML = [1, 2, 3].map(n => `<span class="${n <= earnedStars ? 'on' : ''}"></span>`).join('');
          document.getElementById('end-subtitle').textContent = isVictory ? t('winSub') : t('loseSub');
          document.getElementById('end-collected').textContent = `${state.collectedCount}/${state.totalTargets}`;
          document.getElementById('end-shots').textContent = String(state.shotsRemaining);
          document.getElementById('btn-end-next').style.display = 'none';
        } else {
          const prog = state.totalTargets > 0 ? (state.collectedCount / state.totalTargets) : 0;
          const partial = !isVictory && prog >= 0.45;
          if (partial) { isVictory = true; state.phase = 'won'; }
          if (isVictory) {
            if (partial) earnedStars = prog >= 0.90 ? 3 : (prog >= 0.70 ? 2 : 1);
            else {
              const timeFrac = (state.spec && state.spec.timeSec > 0) ? (state.timeLeft / state.spec.timeSec) : 1;
              earnedStars = 1;
              if (state.shotsRemaining >= state.spec.star2Left || timeFrac >= 0.15) earnedStars = 2;
              if (state.shotsRemaining >= state.spec.star3Left && timeFrac >= 0.25) earnedStars = 3;
            }

            const prev = Number(progress.stars[String(state.level)]) || 0;
            if (earnedStars > prev) progress.stars[String(state.level)] = earnedStars;
            if (state.level >= progress.highestUnlocked && state.level < TOTAL_LEVELS) {
              progress.highestUnlocked = state.level + 1;
            }
            saveProgress();
          }

          const pct = Math.min(99, Math.round(prog * 100));
          document.getElementById('end-badge').textContent = `Level ${state.level}`;
          const loseT = state.lostByTime ? (settings.lang === 'en' ? "TIME'S UP!" : 'WAKTU HABIS!') : t('loseTitle');
          const loseS = state.lostByTime
            ? (settings.lang === 'en' ? 'Time ran out! Flick faster and chain multi-marble knockouts.' : 'Waktu habis! Sentil lebih cepat dan manfaatkan pantulan beruntun.')
            : t('loseSub');
          document.getElementById('end-title').textContent = partial
            ? (settings.lang === 'en' ? 'NICE RUN!' : 'LUMAYAN! LULUS')
            : (isVictory ? t('winTitle') : loseT);
          document.getElementById('end-stars').innerHTML = [1, 2, 3]
            .map(n => `<span class="${n <= earnedStars ? 'on' : ''}"></span>`).join('');
          document.getElementById('end-subtitle').textContent = partial
            ? (settings.lang === 'en' ? `Level cleared! You collected ${pct}% of the marbles. Try again for 3 stars!` : `Level lulus! Kamu dapat ${pct}% kelereng. Coba lagi buat 3 bintang!`)
            : (isVictory ? (state.level >= TOTAL_LEVELS ? t('allClear') : t('winSub')) : loseS);
          document.getElementById('end-collected').textContent = `${state.collectedCount}/${state.totalTargets}`;
          document.getElementById('end-shots').textContent = String(state.shotsRemaining);

          const nextBtn = document.getElementById('btn-end-next');
          if (isVictory && state.level < TOTAL_LEVELS) {
            nextBtn.style.display = '';
            nextBtn.textContent = `${t('nextLevel')} (${state.level + 1})`;
          } else {
            nextBtn.style.display = 'none';
          }
        }
        window.gnReportWin?.('kelereng',!!(isVictory)); sound.playEnd(isVictory);
        document.getElementById('overlay-end').classList.remove('hidden');
      }

      /* ---------- Particles & Physics ---------- */
      function spawnDust(x, y, count = 6, speedScale = 1, tint = 'dirt') {
        for (let i = 0; i < count; i++) {
          const ang = Math.random() * Math.PI * 2;
          const spd = (18 + Math.random() * 55) * speedScale;
          state.particles.push({
            x: x + (Math.random() - 0.5) * 6,
            y: y + (Math.random() - 0.5) * 6,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd,
            r: 1.6 + Math.random() * 3.1,
            life: 0,
            maxLife: 0.28 + Math.random() * 0.24,
            tint
          });
        }
      }

      function spawnCollisionSpark(x, y, intensity) {
        state.impactRings.push({ x, y, r: 3, maxR: 12 + intensity * 18, life: 0, maxLife: 0.22, color: 'rgba(255, 250, 232, 0.9)' });
        spawnDust(x, y, Math.ceil(3 + intensity * 4), 0.7 + intensity * 0.6, 'spark');
      }

      function spawnCollectEffect(marble) {
        state.impactRings.push({ x: marble.x, y: marble.y, r: marble.r * 0.7, maxR: marble.r * 3.1, life: 0, maxLife: 0.48, color: 'rgba(255, 226, 130, 0.92)' });
        spawnDust(marble.x, marble.y, 12, 1.15, 'chalk');
        const label = state.knockedOutThisShot > 1 ? `+1 (Combo x${state.knockedOutThisShot}!)` : '+1';
        state.floatingTexts.push({ x: marble.x, y: marble.y - 10, vy: -42, text: label, life: 0, maxLife: 0.95 });
      }

      function findClearStartPos() {
        const candidates = [0, 0.14, -0.14, 0.28, -0.28, 0.42, -0.42, 0.58, -0.58];
        for (const offsetAng of candidates) {
          const theta = Math.PI / 2 + offsetAng;
          const cx = Math.cos(theta) * (ARENA_RADIUS * 0.96);
          const cy = Math.sin(theta) * (ARENA_RADIUS * 0.96);
          let blocked = false;
          for (const m of state.marbles) {
            if (m.isShooter || !m.active || m.collected) continue;
            if (Math.hypot(cx - m.x, cy - m.y) < SHOOTER_RADIUS + m.r + 6) { blocked = true; break; }
          }
          if (!blocked) return { x: cx, y: cy };
        }
        return { x: START_POS.x, y: START_POS.y };
      }

      function stepPhysics(dt) {
        const subDt = dt / SUBSTEPS;
        const boundLeft = -view.worldHalfW + 18;
        const boundRight = view.worldHalfW - 18;
        const boundTop = view.worldTop + 18;
        const boundBottom = view.worldBottom - 18;

        for (let step = 0; step < SUBSTEPS; step++) {
          for (const m of state.marbles) {
            if (!m.active) continue;
            m.x += m.vx * subDt;
            m.y += m.vy * subDt;

            GNBall.roll(m, m.vx * subDt, m.vy * subDt, m.r);
            GNBall.decaySkid(m, subDt, 0.16);
            const speed = Math.hypot(m.vx, m.vy);
            if (speed > 0.01) {
              const rollDelta = (speed * subDt) / m.r;
              const dirX = m.vx / speed;
              const dirY = m.vy / speed;
              m.rollPhase += rollDelta;
              m.swirlAngle += rollDelta * 0.28;
              m.swirlOffsetX = Math.sin(m.rollPhase) * dirX * (m.r * 0.34);
              m.swirlOffsetY = Math.sin(m.rollPhase) * dirY * (m.r * 0.34);

              if (step === 0 && speed > 320 && Math.random() < 0.2) {
                spawnDust(m.x - dirX * m.r * 0.6, m.y - dirY * m.r * 0.6, 1, 0.35, 'dirt');
              }

              const damped = speed * Math.pow(VISCOUS_DRAG, subDt * 60);
              const nextSpeed = Math.max(0, damped - ROLLING_FRICTION * subDt);
              if (nextSpeed < STOP_SPEED) { m.vx = 0; m.vy = 0; }
              else { const r = nextSpeed / speed; m.vx *= r; m.vy *= r; }
            }

            // Static River Stone Obstacles bounce
            for (const st of state.stones) {
              const dx = m.x - st.x;
              const dy = m.y - st.y;
              const minDist = m.r + st.r;
              const distSq = dx * dx + dy * dy;
              if (distSq < minDist * minDist) {
                const dist = Math.sqrt(distSq) || 0.0001;
                const nx = dx / dist;
                const ny = dy / dist;
                m.x = st.x + nx * minDist;
                m.y = st.y + ny * minDist;
                const vn = m.vx * nx + m.vy * ny;
                if (vn < 0) {
                  const imp = -vn;
                  m.vx -= (1 + 0.78) * vn * nx;
                  m.vy -= (1 + 0.78) * vn * ny;
                  if (imp > 24) {
                    sound.playStoneThud(imp);
                    spawnDust(st.x + nx * st.r, st.y + ny * st.r, 4, 0.55, 'dirt');
                    if (imp > 190) doVibrate(10);
                  }
                }
              }
            }

            // Outer dirt bank bounds
            const edgeBounce = 0.45;
            if (m.x - m.r < boundLeft) { m.x = boundLeft + m.r; m.vx = Math.abs(m.vx) * edgeBounce; }
            else if (m.x + m.r > boundRight) { m.x = boundRight - m.r; m.vx = -Math.abs(m.vx) * edgeBounce; }
            if (m.y - m.r < boundTop) { m.y = boundTop + m.r; m.vy = Math.abs(m.vy) * edgeBounce; }
            else if (m.y + m.r > boundBottom) { m.y = boundBottom - m.r; m.vy = -Math.abs(m.vy) * edgeBounce; }
          }

          // Marble-to-marble collisions
          const count = state.marbles.length;
          for (let i = 0; i < count; i++) {
            const a = state.marbles[i];
            if (!a.active || (a.collected && a.collectTimer > 0.22)) continue;
            for (let j = i + 1; j < count; j++) {
              const b = state.marbles[j];
              if (!b.active || (b.collected && b.collectTimer > 0.22)) continue;

              const dx = b.x - a.x;
              const dy = b.y - a.y;
              const minDist = a.r + b.r;
              const distSq = dx * dx + dy * dy;
              if (distSq < minDist * minDist) {
                const dist = Math.sqrt(distSq) || 0.0001;
                const nx = dx / dist;
                const ny = dy / dist;
                const overlap = minDist - dist;
                const invA = 1 / a.mass;
                const invB = 1 / b.mass;
                const invSum = invA + invB;

                a.x -= nx * overlap * (invA / invSum);
                a.y -= ny * overlap * (invA / invSum);
                b.x += nx * overlap * (invB / invSum);
                b.y += ny * overlap * (invB / invSum);

                const vn = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
                if (vn < 0) {
                  const jImp = (-(1 + RESTITUTION) * vn) / invSum;
                  a.vx -= jImp * nx * invA;
                  a.vy -= jImp * ny * invA;
                  b.vx += jImp * nx * invB;
                  b.vy += jImp * ny * invB;
                  // struck marbles slide a moment before they start to roll
                  GNBall.setSkid(a, 0.45); GNBall.setSkid(b, 0.7);

                  const imp = -vn;
                  if (imp > 24) {
                    const intensity = Math.min(1, imp / 560);

                    sound.playClink(imp, (a.isShooter || b.isShooter) ? 0.94 : 1.04);
                    spawnCollisionSpark(a.x + nx * a.r, a.y + ny * a.r, intensity);
                    if (imp > 180) {
                      state.shakeTime = 0.11;
                      state.shakeAmp = Math.min(3.5, intensity * 3.8);
                      doVibrate(Math.round(8 + intensity * 14));
                      if (imp > 245 && gnFx.climaxCd <= 0 && (a.isShooter || b.isShooter)) {
                        gnFx.climaxCd = 0.28;
                        const sx = view.cx + (a.x + nx * a.r) * view.scale;
                        const sy = view.cy + (a.y + ny * a.r) * view.scale;
                        const gId = settings.gacoId || 'biru';
                        const col = gId === 'merah' ? '#ff7b2e' : (gId === 'besi' ? '#7dd3fc' : (gId === 'pelangi' ? '#f472b6' : '#fef08a'));
                        gnClimax({ x: sx, y: sy, text: gId === 'besi' ? 'KCLANG!' : 'KLING!', color: col, hitStop: 0.052, shake: 4.6, ringR: 56, sparks: 12, size: 22 });
                      }
                    }
                  }
                }
              }
            }
          }

          // Check targets crossing chalk circle
          for (const m of state.marbles) {
            if (m.isShooter || !m.active || m.collected) continue;
            if (Math.hypot(m.x, m.y) > ARENA_RADIUS + m.r * 0.04) {
              m.collected = true;
              m.collectTimer = 0;
              state.collectedCount += 1;
              state.knockedOutThisShot += 1;
              if (state.mode === 'pvp') {
                if (state.pvpTurn === 1) state.p1Score += 1; else state.p2Score += 1;
              }
              if (state.mode === 'endless') state.endlessTotalCollected += 1;
              sound.playCollect(state.knockedOutThisShot);
              spawnCollectEffect(m);
              updateHUD(true, false);
              doVibrate([15, 25, 20]);
              {
                const sx = view.cx + m.x * view.scale, sy = view.cy + m.y * view.scale;
                const kCnt = state.knockedOutThisShot;
                const lbl = kCnt >= 3 ? `COMBO x${kCnt}!!` : (kCnt === 2 ? 'DOUBLE!!' : '');
                gnClimax({ x: sx, y: sy, text: lbl, color: kCnt >= 2 ? '#fde047' : '#86efac', hitStop: kCnt >= 2 ? 0.066 : 0.045, shake: kCnt >= 2 ? 6.5 : 3.8, ringR: kCnt >= 2 ? 78 : 54, sparks: kCnt >= 2 ? 18 : 10, size: kCnt >= 2 ? 27 : 22 });
                if (window.MangaFX && kCnt >= 2) window.MangaFX.banner('kelereng', lbl || 'DOUBLE!!', settings.lang === 'en' ? 'MULTI KNOCKOUT!' : 'TEMBAKAN TELAK!', { icon: 'marble', color: '#ff2e3b', dur: 0.84 });
              }
            }
          }
        }

        let combinedSpeed = 0;
        let anyMoving = false;
        for (const m of state.marbles) {
          if (!m.active) continue;
          const spd = Math.hypot(m.vx, m.vy);
          combinedSpeed += spd;
          if (m.collected) {
            // Fade-out is ticked unconditionally in updateGame() so it never freezes when shot ends
          } else if (spd > 0.5) {
            anyMoving = true;
          }
        }

        sound.updateRolling(0);

        if (state.collectedCount >= state.totalTargets && state.phase === 'moving') {
          state.phase = 'won';
          if (state.endTimer) clearTimeout(state.endTimer);
          if (state.mode === 'endless') {
            state.endTimer = setTimeout(() => { state.endTimer = null; if (activeView === 'game') advanceKelerengEndlessWave(); }, 600);
          } else {
            state.endTimer = setTimeout(() => { state.endTimer = null; if (activeView === 'game') showEndOverlay(true); }, 600);
          }
          return;
        }
        if (state.phase === 'moving' && !anyMoving) {
          finishShot();
        }
      }

      function finishShot() {
        sound.updateRolling(0);
        if (state.collectedCount >= state.totalTargets) { showEndOverlay(true); return; }
        if (state.shotsRemaining <= 0) { showEndOverlay(false); return; }

        const s = state.shooter;
        const stayedInside = Math.hypot(s.x, s.y) <= ARENA_RADIUS - s.r * 0.1;

        if (state.mode === 'pvp') {
          if (state.knockedOutThisShot > 0 && stayedInside) {
            state.phase = 'aiming';
            showToast(`P${state.pvpTurn} Masuk! Bonus jalan lagi!`, 1600);
          } else {
            state.pvpTurn = state.pvpTurn === 1 ? 2 : 1;
            const pPal = state.pvpTurn === 1 ? GACO_OPTIONS[0] : (GACO_OPTIONS[1] || GACO_OPTIONS[0]);
            if (state.shooter) state.shooter.palette = pPal;
            const targetPos = findClearStartPos();
            if (Math.hypot(s.x - targetPos.x, s.y - targetPos.y) < 4) {
              s.x = targetPos.x; s.y = targetPos.y; s.vx = 0; s.vy = 0;
              state.phase = 'aiming';
            } else {
              state.phase = 'returning';
              state.returnAnim = { active: true, fromX: s.x, fromY: s.y, toX: targetPos.x, toY: targetPos.y, t: 0, duration: 0.32 };
            }
            showToast(`Giliran Pemain ${state.pvpTurn}!`, 1300);
          }
          updateHUD(false, false);
        } else if (state.knockedOutThisShot > 0 && stayedInside) {
          state.phase = 'aiming';
          showToast(t('stayMsg')(state.knockedOutThisShot), 2000);
        } else {
          const targetPos = findClearStartPos();
          if (Math.hypot(s.x - targetPos.x, s.y - targetPos.y) < 4) {
            s.x = targetPos.x; s.y = targetPos.y;
            state.phase = 'aiming';
          } else {
            state.phase = 'returning';
            state.returnAnim = { active: true, fromX: s.x, fromY: s.y, toX: targetPos.x, toY: targetPos.y, t: 0, duration: 0.34 };
            if (state.knockedOutThisShot > 0 && !stayedInside) showToast(t('outMsg'), 1800);
          }
        }
        state.knockedOutThisShot = 0;
      }

      /* ---------- Slingshot Pointer Controls ---------- */
      function getEffectiveMaxDrag() {
        const s = state.shooter;
        if (!s) return MAX_DRAG;
        // Ensure dragging downward toward the bottom edge of any screen reaches 100% power with ~18 world units margin!
        const roomDown = Math.max(68, (view.worldBottom - s.y) - 18);
        return Math.min(MAX_DRAG, roomDown);
      }

      function computeAimPreview() {
        const s = state.shooter;
        const dragLen = Math.hypot(state.dragVec.x, state.dragVec.y);
        if (dragLen < MIN_DRAG_CANCEL) return null;

        const effMax = getEffectiveMaxDrag();
        const clamped = Math.min(effMax, dragLen);
        const power = Math.min(1, (clamped - MIN_DRAG_CANCEL) / Math.max(12, effMax - MIN_DRAG_CANCEL));
        const dirX = -state.dragVec.x / dragLen;
        const dirY = -state.dragVec.y / dragLen;

        let hitDist = 115 + power * 235;
        let hitTarget = null;

        // Check targets & stones for first contact
        const bodies = [
          ...state.marbles.filter(m => !m.isShooter && m.active && !m.collected),
          ...state.stones.map(st => ({ x: st.x, y: st.y, r: st.r, isStone: true }))
        ];
        for (const b of bodies) {
          const ox = b.x - s.x;
          const oy = b.y - s.y;
          const proj = ox * dirX + oy * dirY;
          if (proj <= 0) continue;
          const perpSq = ox * ox + oy * oy - proj * proj;
          const sumR = s.r + b.r;
          if (perpSq < sumR * sumR) {
            const dist = proj - Math.sqrt(sumR * sumR - perpSq);
            if (dist > 0 && dist < hitDist) { hitDist = dist; hitTarget = b; }
          }
        }

        return { dirX, dirY, power, dragLen: clamped, hitDist, hitTarget, ghostX: s.x + dirX * hitDist, ghostY: s.y + dirY * hitDist };
      }

      canvas.addEventListener('pointerdown', (e) => {
        sound.unlock();
        if (activeView !== 'game' || state.phase !== 'aiming' || state.pointerId !== null) return;
        const world = screenToWorld(e.clientX, e.clientY);
        const s = state.shooter;
        const minTouchWorld = Math.max(s.r * 4.5, 76 / view.scale);
        if (Math.hypot(world.x - s.x, world.y - s.y) > minTouchWorld) return;

        e.preventDefault();
        state.pointerId = e.pointerId;
        state.isDragging = true;
        state.dragStartWorld = { x: world.x, y: world.y };
        state.dragVec = { x: 0, y: 0 };
        state.power = 0;
        canvas.classList.add('dragging');
        if (canvas.setPointerCapture) { try { canvas.setPointerCapture(e.pointerId); } catch (_) {} }
      }, { passive: false });

      canvas.addEventListener('pointermove', (e) => {
        if (!state.isDragging || e.pointerId !== state.pointerId) return;
        e.preventDefault();
        const world = screenToWorld(e.clientX, e.clientY);
        let dx = world.x - state.dragStartWorld.x;
        let dy = world.y - state.dragStartWorld.y;
        const dist = Math.hypot(dx, dy);
        const effMax = getEffectiveMaxDrag();
        if (dist > effMax) { dx = (dx / dist) * effMax; dy = (dy / dist) * effMax; }
        state.dragVec.x = dx;
        state.dragVec.y = dy;
        if (dist >= MIN_DRAG_CANCEL) {
          state.power = Math.min(1, (dist - MIN_DRAG_CANCEL) / Math.max(12, effMax - MIN_DRAG_CANCEL));
          updatePowerUI(state.power);
        } else {
          state.power = 0;
          hidePowerUI();
        }
      }, { passive: false });

      function releaseDrag(e, cancelled = false) {
        if (!state.isDragging || e.pointerId !== state.pointerId) return;
        e.preventDefault();
        const preview = (!cancelled && state.phase === 'aiming') ? computeAimPreview() : null;
        state.isDragging = false;
        state.pointerId = null;
        state.dragVec = { x: 0, y: 0 };
        state.power = 0;
        canvas.classList.remove('dragging');
        hidePowerUI();

        if (!preview || preview.power <= 0.01) return;
        const speed = 135 + Math.pow(preview.power, 1.08) * (MAX_LAUNCH_SPEED - 135);
        state.shooter.vx = preview.dirX * speed;
        state.shooter.vy = preview.dirY * speed;
        GNBall.setSkid(state.shooter, 0.85);
        if (state.mode !== 'pvp') state.shotsRemaining = Math.max(0, state.shotsRemaining - 1);
        state.knockedOutThisShot = 0;
        state.phase = 'moving';

        sound.playLaunch(preview.power);
        spawnDust(state.shooter.x, state.shooter.y, 7, 0.7 + preview.power * 0.7, 'dirt');
        updateHUD(false, true);
      }

      canvas.addEventListener('pointerup', (e) => releaseDrag(e, false), { passive: false });
      canvas.addEventListener('pointercancel', (e) => releaseDrag(e, true), { passive: false });

      /* ---------- Render Stones, Glass Marbles, Aim Guide & Effects ---------- */
      function drawRiverStone(c, st) {
        c.save();
        c.translate(st.x, st.y);

        // Soft cast shadow
        const sh = c.createRadialGradient(st.r * 0.18, st.r * 0.25, st.r * 0.15, st.r * 0.18, st.r * 0.25, st.r * 1.2);
        sh.addColorStop(0, 'rgba(36, 20, 8, 0.5)');
        sh.addColorStop(1, 'rgba(36, 20, 8, 0)');
        c.fillStyle = sh;
        c.beginPath();
        c.arc(st.r * 0.18, st.r * 0.25, st.r * 1.2, 0, Math.PI * 2);
        c.fill();

        if (window.GN_NB && window.GN_NB.img('klr_stones')) {
          const sIdx = 4 + (Math.abs(Math.round((st.x || 0) + (st.y || 0))) % 4);
          const d = st.r * 2.28;
          c.rotate((st.rot || ((st.x || 0) * 0.05)) % (Math.PI * 2));
          window.GN_NB.drawCell(c, 'klr_stones', 4, 2, sIdx, -d * 0.5, -d * 0.5, d, d);
          c.restore();
          return;
        }
        // Smooth river stone body
        const g = c.createRadialGradient(-st.r * 0.3, -st.r * 0.3, st.r * 0.1, 0, 0, st.r);
        g.addColorStop(0, '#b5ada0');
        g.addColorStop(0.55, '#827a6e');
        g.addColorStop(1, '#4c463e');
        c.fillStyle = g;
        c.beginPath();
        c.arc(0, 0, st.r, 0, Math.PI * 2);
        c.fill();

        // Subtle rocky highlight & speckles
        c.strokeStyle = 'rgba(42, 34, 24, 0.5)';
        c.lineWidth = 1.6;
        c.stroke();

        c.fillStyle = 'rgba(255, 250, 240, 0.22)';
        c.beginPath();
        c.ellipse(-st.r * 0.28, -st.r * 0.3, st.r * 0.32, st.r * 0.18, -0.5, 0, Math.PI * 2);
        c.fill();
        c.restore();
      }

      function drawGlassMarble(c, m, liftScale = 1) {
        if (!m.active || m.alpha <= 0.01) return;
        const r = m.r * m.scaleAnim * liftScale;
        const p = m.palette;

        c.save();
        c.globalAlpha = m.alpha;
        c.translate(m.x, m.y);

        const sx = r * (0.22 + (liftScale - 1) * 1.4);
        const sy = r * (0.28 + (liftScale - 1) * 1.6);
        const shadowGrad = c.createRadialGradient(sx, sy, r * 0.12, sx, sy, r * 1.18);
        shadowGrad.addColorStop(0, 'rgba(34, 18, 6, 0.44)');
        shadowGrad.addColorStop(0.65, 'rgba(34, 18, 6, 0.22)');
        shadowGrad.addColorStop(1, 'rgba(34, 18, 6, 0)');
        c.fillStyle = shadowGrad;
        c.beginPath();
        c.arc(sx, sy, r * 1.18, 0, Math.PI * 2);
        c.fill();

        const causticGrad = c.createRadialGradient(sx * 1.15, sy * 1.15, 0, sx * 1.15, sy * 1.15, r * 0.42);
        causticGrad.addColorStop(0, 'rgba(255, 240, 200, 0.28)');
        causticGrad.addColorStop(1, 'rgba(255, 240, 200, 0)');
        c.fillStyle = causticGrad;
        c.beginPath();
        c.arc(sx * 1.15, sy * 1.15, r * 0.42, 0, Math.PI * 2);
        c.fill();

        // V33: true 3D glass sphere; its swirl/vanes turn with the real rolling direction
        GNBall.drawMarble(c, 0, 0, r, m);

        c.strokeStyle = m.isShooter ? 'rgba(22, 46, 62, 0.65)' : (m.isHeavy ? 'rgba(255, 216, 84, 0.85)' : 'rgba(22, 42, 46, 0.52)');
        c.lineWidth = m.isHeavy ? 1.8 : 1.1;
        c.beginPath();
        c.arc(0, 0, r, 0, Math.PI * 2);
        c.stroke();
        c.restore();
      }

      function drawAimingGuide(c) {
        const s = state.shooter;
        if (state.phase !== 'aiming') return;

        if (!state.isDragging) {
          const pulse = 0.5 + 0.5 * Math.sin(state.time * 4.2);
          c.save();
          c.strokeStyle = `rgba(255, 244, 206, ${0.28 + pulse * 0.42})`;
          c.lineWidth = 2.2;
          c.beginPath();
          c.arc(s.x, s.y, s.r + 5 + pulse * 4.5, 0, Math.PI * 2);
          c.stroke();
          c.restore();
          return;
        }

        const preview = computeAimPreview();
        if (!preview) return;
        const { dirX, dirY, power, dragLen, hitDist, hitTarget, ghostX, ghostY } = preview;

        c.save();
        const pullX = s.x - dirX * dragLen * 0.72;
        const pullY = s.y - dirY * dragLen * 0.72;
        const bandGrad = c.createLinearGradient(s.x, s.y, pullX, pullY);
        bandGrad.addColorStop(0, 'rgba(255, 244, 214, 0.75)');
        bandGrad.addColorStop(1, power > 0.72 ? 'rgba(214, 86, 52, 0.85)' : 'rgba(232, 168, 66, 0.8)');
        c.strokeStyle = bandGrad;
        c.lineWidth = 3.2;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(s.x, s.y);
        c.lineTo(pullX, pullY);
        c.stroke();

        c.fillStyle = 'rgba(255, 248, 232, 0.9)';
        c.beginPath();
        c.arc(pullX, pullY, 5.2, 0, Math.PI * 2);
        c.fill();

        if (settings.aimGuide) {
          const dotCount = Math.max(4, Math.floor(hitDist / 16));
          for (let i = 1; i <= dotCount; i++) {
            const frac = i / (dotCount + 1);
            const dist = frac * hitDist;
            c.fillStyle = `rgba(255, 250, 234, ${(1 - frac * 0.65) * (0.45 + power * 0.45)})`;
            c.beginPath();
            c.arc(s.x + dirX * dist, s.y + dirY * dist, 2.2 + (1 - frac) * 1.4, 0, Math.PI * 2);
            c.fill();
          }

          if (hitTarget) {
            c.strokeStyle = 'rgba(255, 248, 224, 0.62)';
            c.lineWidth = 1.6;
            c.setLineDash([4, 4]);
            c.beginPath();
            c.arc(ghostX, ghostY, s.r, 0, Math.PI * 2);
            c.stroke();
            c.setLineDash([]);

            if (!hitTarget.isStone) {
              const reqPower = hitTarget.isHeavy ? 0.72 : 0.42;
              const isStrong = power >= reqPower;
              const nx = hitTarget.x - ghostX;
              const ny = hitTarget.y - ghostY;
              const nLen = Math.hypot(nx, ny) || 1;
              const hintLen = 20 + power * 28;
              c.strokeStyle = isStrong ? '#fde047' : 'rgba(255, 224, 130, 0.65)';
              c.lineWidth = isStrong ? 2.8 : 2.0;
              c.beginPath();
              c.moveTo(hitTarget.x, hitTarget.y);
              c.lineTo(hitTarget.x + (nx / nLen) * hintLen, hitTarget.y + (ny / nLen) * hintLen);
              c.stroke();
            }
          }
        }
        c.restore();
      }

      function drawEffects(c) {
        for (const ring of state.impactRings) {
          const t0 = ring.life / ring.maxLife;
          const radius = ring.r + (ring.maxR - ring.r) * (1 - Math.pow(1 - t0, 3));
          c.save();
          c.globalAlpha = Math.max(0, 1 - t0);
          c.strokeStyle = ring.color;
          c.lineWidth = 2.4 * (1 - t0 * 0.6);
          c.beginPath();
          c.arc(ring.x, ring.y, radius, 0, Math.PI * 2);
          c.stroke();
          c.restore();
        }
        for (const pt of state.particles) {
          const t0 = pt.life / pt.maxLife;
          c.save();
          c.globalAlpha = Math.max(0, 1 - t0);
          c.fillStyle = pt.tint === 'chalk' ? '#fff9ea' : (pt.tint === 'spark' ? '#fff3c4' : '#d9b589');
          c.beginPath();
          c.arc(pt.x, pt.y, pt.r * (1 - t0 * 0.4), 0, Math.PI * 2);
          c.fill();
          c.restore();
        }
        for (const ft of state.floatingTexts) {
          gnDrawComicPop(c, ft.x, ft.y, ft.text, '#ffe082', ft.life / Math.max(0.01, ft.maxLife), { size: 20 });
        }
      }

      function updateGame(dt) {
        if (state.phase === 'paused') {
          if (state.isDragging) {
            state.isDragging = false;
            state.pointerId = null;
            state.dragVec = { x: 0, y: 0 };
            state.power = 0;
            canvas.classList.remove('dragging');
            hidePowerUI();
          }
          return;
        }
        state.time += dt;
        if (state.shakeTime > 0) state.shakeTime = Math.max(0, state.shakeTime - dt);

        if (state.phase !== 'won' && state.phase !== 'lost' && state.mode !== 'pvp' && state.spec && state.spec.timeSec > 0) {
          state.timeLeft -= dt;
          const whole = Math.max(0, Math.ceil(state.timeLeft));
          if (whole !== state.lastWholeSec) {
            state.lastWholeSec = whole;
            if (typeof gnTimerShow === 'function') gnTimerShow(state.timeLeft, 10);
            if (whole > 0 && whole <= 5) sound.playBeep(whole <= 2);
          }
          if (state.timeLeft <= 0) {
            state.timeLeft = 0;
            state.lostByTime = true;
            showEndOverlay(false);
            return;
          }
        }

        if (state.phase === 'moving' || state.phase === 'won') {
          stepPhysics(dt);
          if (state.shooter && state.shooter.active) {
            const sh = state.shooter, spd = Math.hypot(sh.vx, sh.vy);
            const gId = settings.gacoId || 'biru';
            if (spd > 95 && gId !== 'biru' && Math.random() < Math.min(0.85, spd / 420)) {
              const sx = view.cx + sh.x * view.scale + (Math.random() - 0.5) * 9;
              const sy = view.cy + sh.y * view.scale + (Math.random() - 0.5) * 9;
              const palMap = {
                merah: ['#ff5a1f', '#fbbf24', '#fef08a'],
                hijau: ['#22c55e', '#86efac', '#ecfdf5'],
                emas:  ['#f59e0b', '#fde047', '#fffbeb'],
                susu:  ['#fef3c7', '#e7d3b1', '#ffffff'],
                pelangi: ['#ef4444', '#f59e0b', '#22c55e', '#38bdf8', '#a855f7'],
                besi:  ['#38bdf8', '#e0f2fe', '#ffffff']
              };
              const pal = palMap[gId] || ['#fef08a'];
              const col = pal[Math.floor(Math.random() * pal.length)];
              gnSpawnTrailSpark(sx, sy, col, gId === 'pelangi' ? 4.2 : 3.4, -sh.vx * 0.08 + (Math.random()-0.5)*36, -sh.vy * 0.08 + (Math.random()-0.5)*36, 0.32, (gId === 'emas' || gId === 'besi' || gId === 'hijau') ? 'star' : 'dot');
            }
          }
        }

        if (state.phase === 'returning' && state.returnAnim.active) {
          const a = state.returnAnim;
          a.t = Math.min(1, a.t + dt / a.duration);
          const ease = 1 - Math.pow(1 - a.t, 3);
          state.shooter.x = a.fromX + (a.toX - a.fromX) * ease;
          state.shooter.y = a.fromY + (a.toY - a.fromY) * ease;
          if (a.t >= 1) {
            a.active = false;
            state.shooter.x = a.toX; state.shooter.y = a.toY;
            state.shooter.vx = 0; state.shooter.vy = 0;
            state.phase = 'aiming';
            sound.playGroundTap();
            spawnDust(state.shooter.x, state.shooter.y, 5, 0.45, 'dirt');
          }
        }

        // Always tick collected target marble fade-out across ALL phases so knocked-out marbles vanish immediately
        for (const m of state.marbles) {
          if (!m.active || m.isShooter) continue;
          if (m.collected) {
            m.collectTimer = (m.collectTimer || 0) + dt;
            if (m.collectTimer > 0.12) {
              const p = Math.min(1, (m.collectTimer - 0.12) / 0.22);
              m.alpha = 1 - p;
              m.scaleAnim = 1 - p * 0.38;
              if (p >= 1) { m.active = false; m.vx = 0; m.vy = 0; }
            }
          }
        }

        for (let i = state.particles.length - 1; i >= 0; i--) {
          const pt = state.particles[i];
          pt.life += dt;
          if (pt.life >= pt.maxLife) { state.particles.splice(i, 1); continue; }
          pt.x += pt.vx * dt; pt.y += pt.vy * dt;
          pt.vx *= Math.pow(0.9, dt * 60); pt.vy *= Math.pow(0.9, dt * 60);
        }
        for (let i = state.impactRings.length - 1; i >= 0; i--) {
          state.impactRings[i].life += dt;
          if (state.impactRings[i].life >= state.impactRings[i].maxLife) state.impactRings.splice(i, 1);
        }
        for (let i = state.floatingTexts.length - 1; i >= 0; i--) {
          const ft = state.floatingTexts[i];
          ft.life += dt;
          if (ft.life >= ft.maxLife) { state.floatingTexts.splice(i, 1); continue; }
          ft.y += ft.vy * dt;
          ft.vy *= Math.pow(0.95, dt * 60);
        }
      }

      function renderGame() {
        ctx.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);
        ctx.drawImage(bgCanvas, 0, 0, view.width, view.height);

        let sx = 0, sy = 0;
        if (state.shakeTime > 0) {
          const mag = state.shakeAmp * (state.shakeTime / 0.11);
          sx = (Math.random() - 0.5) * 2 * mag;
          sy = (Math.random() - 0.5) * 2 * mag;
        }

        ctx.save();
        ctx.translate(view.cx + sx, view.cy + sy);
        ctx.scale(view.scale, view.scale);

        for (const st of state.stones) drawRiverStone(ctx, st);
        drawAimingGuide(ctx);
        for (const m of state.marbles) { if (!m.isShooter) drawGlassMarble(ctx, m, 1); }

        let lift = 1;
        if (state.phase === 'returning' && state.returnAnim.active) {
          lift = 1 + Math.sin(state.returnAnim.t * Math.PI) * 0.22;
        }

        if (state.shooter) drawGlassMarble(ctx, state.shooter, lift);
        drawEffects(ctx);
        ctx.restore();
      }

      function resize() {
        const w = Math.max(1, window.innerWidth);
        const h = Math.max(1, window.innerHeight);
        const dpr = getTargetDpr();

        view.width = w;
        view.height = h;
        view.dpr = dpr;
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);

        const sb = gnSafeBounds('view-game', { minTop: 94, minBot: 86 });
        // Leave generous top clearance so level/shot #toast notifications never cover the top of the chalk circle
        const topMargin = Math.max(sb.top + 30, 128);
        const bottomMargin = Math.max(110, sb.bot + 24);
        const sideMargin = 18;
        const availW = Math.max(220, w - sideMargin * 2);
        const availH = Math.max(240, h - topMargin - bottomMargin);

        view.scale = Math.min(availW / (ARENA_RADIUS * 2.30), availH / (ARENA_RADIUS * 2.30));
        view.cx = w * 0.5;
        view.cy = topMargin + availH * 0.49;
        view.worldHalfW = (w * 0.5) / view.scale;
        view.worldTop = -view.cy / view.scale;
        view.worldBottom = (h - view.cy) / view.scale;

        buildBackground();
      }

      window.addEventListener('resize', resize);
      window.addEventListener('orientationchange', () => setTimeout(resize, 120));

      
      Object.assign(window, { state, klView: view, klArenaRadius: ARENA_RADIUS, renderGame, updateGame, startLevel, resize, drawChalkCircle, drawRiverStone });
      if (window._gnMarkGameReady) window._gnMarkGameReady('kelereng');
})();

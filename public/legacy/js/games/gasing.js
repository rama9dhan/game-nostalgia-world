(() => {
  'use strict';
/* =====================================================================
         9D. GASING ENGINE (Top-Down Real Spin, Wobble, Gyro-Drift & Whip-Swipe Clash)
         ===================================================================== */

      const GS_ENEMY_STYLES = {
        normal: { id: 'jati',   base: '#a66533', ring: '#5c3314', accent: '#f2c88b', dots: '#fff0d6', knob: '#754119', motif: 'wood', metallic: false },
        agile:  { id: 'kuning', base: '#d99a1e', ring: '#7d5007', accent: '#2fa852', dots: '#fff5cc', knob: '#d4332a', motif: 'floral', metallic: false },
        heavy:  { id: 'merah',  base: '#a82222', ring: '#4f0a0a', accent: '#ffd166', dots: '#fff2d1', knob: '#c93838', motif: 'batik', metallic: false },
        boss:   { id: 'besi',   base: '#3d4552', ring: '#171b21', accent: '#ff6b35', dots: '#ffd166', knob: '#737f91', motif: 'iron', metallic: true }
      };

      const GS_CHAPTERS = [
        { id: 0, nameId: 'Tanah Lapang (1–10)', nameEn: 'Dirt Yard (1–10)', start: 1, end: 10, arena: 'dirt' },
        { id: 1, nameId: 'Arena Papan (11–20)', nameEn: 'Wood Ring (11–20)', start: 11, end: 20, arena: 'board' },
        { id: 2, nameId: 'Teras Batu (21–30)', nameEn: 'Stone Ring (21–30)', start: 21, end: 30, arena: 'dirt' },
        { id: 3, nameId: 'Duel Kampung (31–40)', nameEn: 'Village Duel (31–40)', start: 31, end: 40, arena: 'board' },
        { id: 4, nameId: 'Raja Gasing (41–50)', nameEn: 'Top Masters (41–50)', start: 41, end: 50, arena: 'dirt' }
      ];

      window.gsActiveChapter = window.gsActiveChapter || 0;

      function buildGasingLevelSpec(lvl) { return applyDifficultyToSpec(_raw_buildGasingLevelSpec(lvl)); }
      function _raw_buildGasingLevelSpec(lvl) {
        const rand = mulberry32(lvl * 6311 + 19950412);
        const chap = Math.floor((lvl - 1) / 10);
        const arenaStyle = GS_CHAPTERS[chap % GS_CHAPTERS.length].arena;

        const enemyCount = lvl <= 3 ? 1 : (lvl <= 12 ? 2 : (lvl <= 28 ? 3 : (lvl <= 42 ? 4 : 5)));
        const hasBoss = lvl % 5 === 0 || lvl >= 38;

        // Smooth river stones in Chapter 3+ (Levels 21+)
        const stones = [];
        const stoneCount = lvl < 21 ? 0 : (lvl < 35 ? (lvl % 2 === 0 ? 2 : 1) : 2 + (lvl % 2));
        for (let s = 0; s < stoneCount; s++) {
          const ang = (s / Math.max(1, stoneCount)) * Math.PI * 2 + (rand() - 0.5) * 0.7;
          const dist = 76 + rand() * 48;
          const sx = Math.cos(ang) * dist;
          const sy = Math.sin(ang) * dist;
          if (Math.hypot(sx, sy - 110) < 62) continue;
          stones.push({ x: sx, y: sy, r: 15 + rand() * 5 });
        }

        const enemies = [];
        for (let i = 0; i < enemyCount; i++) {
          const isBoss = hasBoss && i === 0;
          const isAgile = !isBoss && (lvl >= 7 && i % 2 === 1);
          const isHeavy = !isBoss && !isAgile && (lvl >= 14 && i === enemyCount - 1);
          const kind = isBoss ? 'boss' : (isHeavy ? 'heavy' : (isAgile ? 'agile' : 'normal'));

          const ang = -Math.PI * 0.5 + (i - (enemyCount - 1) / 2) * (enemyCount > 1 ? 0.85 : 0) + (rand() - 0.5) * 0.25;
          const dist = enemyCount === 1 ? 76 : 72 + (i % 2) * 34;
          const ex = Math.cos(ang) * dist;
          const ey = Math.sin(ang) * dist - 18;

          const baseSpin = 74 + Math.min(48, lvl * 0.85) + (isBoss ? 22 : (isHeavy ? 12 : 0));
          enemies.push({
            x: ex,
            y: ey,
            kind,
            r: isBoss ? 28 : (isHeavy ? 25 : (isAgile ? 19.5 : 22)),
            mass: isBoss ? 1.85 : (isHeavy ? 1.48 : (isAgile ? 0.92 : 1.1)),
            maxSpin: baseSpin,
            aggro: Math.min(1.0, 0.35 + lvl * 0.014 + (isAgile ? 0.2 : 0))
          });
        }

        const timeSec = Math.max(36, Math.min(75, Math.round(42 + enemyCount * 9 - (lvl - 1) * 0.32)));
        return {
          level: lvl,
          arenaStyle,
          stones,
          enemies,
          timeSec,
          star2Spin: 30,
          star3Spin: 56
        };
      }

      const gsCanvas = document.getElementById('gasing-canvas');
      const gsCtx = gsCanvas.getContext('2d', { alpha: false });
      const gsBgCanvas = document.createElement('canvas');
      const gsBgCtx = gsBgCanvas.getContext('2d');
      const gsView = { w: 360, h: 640, dpr: 1, scale: 1, cx: 180, cy: 320 };

      const gs = {
        mode: 'level', // 'level' | 'daily' | 'endless'
        level: 1,
        wave: 1,
        endlessKO: 0,
        spec: null,
        phase: 'playing', // 'playing' | 'paused' | 'ended'
        phaseBeforePause: 'playing',
        tops: [],
        player: null,
        stones: [],
        koCount: 0,
        totalEnemies: 1,
        particles: [],
        rings: [],
        popTexts: [],
        time: 0,
        shakeTime: 0,
        shakeAmp: 0,
        endTimer: null,

        // Whip-Swipe Drag Controls
        pointerId: null,
        isDragging: false,
        dragStart: { x: 0, y: 0 },
        dragVec: { x: 0, y: 0 },
        power: 0,
        slowMoTimer: 0,
        dashCooldown: 0
      };

      function gsBuildBackground() {
        const w = gsView.w;
        const h = gsView.h;
        const dpr = gsView.dpr;
        gsBgCanvas.width = Math.max(1, Math.round(w * dpr));
        gsBgCanvas.height = Math.max(1, Math.round(h * dpr));
        gsBgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const arenaStyle = gs.spec ? gs.spec.arenaStyle : 'dirt';
        const rand = mulberry32(441998 + gs.level * 53);
        const ringR = (gsView.arenaR || 236) * gsView.scale;
        const gsBgId = typeof gnGetActiveBgId === 'function' ? gnGetActiveBgId('gasing') : 'tanah';
        if (gsBgId !== 'tanah' && typeof gnDrawIndonesianBg === 'function') {
          gnDrawIndonesianBg(gsBgCtx, w, h, gsBgId, 0);
          gsBgCtx.save();
          gsBgCtx.fillStyle = 'rgba(255, 248, 232, 0.14)';
          gsBgCtx.beginPath(); gsBgCtx.arc(gsView.cx, gsView.cy, ringR, 0, Math.PI * 2); gsBgCtx.fill();
          gsBgCtx.strokeStyle = 'rgba(255, 250, 238, 0.78)';
          gsBgCtx.lineWidth = 4;
          gsBgCtx.beginPath(); gsBgCtx.arc(gsView.cx, gsView.cy, ringR, 0, Math.PI * 2); gsBgCtx.stroke();
          gsBgCtx.restore();
          return;
        }

        {
          // Unified Storybook Dirt Courtyard Arena (Kelereng-style yard with bamboo posts & subtle Gasing inner chalk mark)
          const gsBgSpr = window.GS_ARENA_BG;
          if (gsBgSpr && gsBgSpr.complete && gsBgSpr.naturalWidth > 0) {
            gsBgCtx.drawImage(gsBgSpr, 0, 0, w, h);
            if (arenaStyle === 'board') {
              // Subtle warm terracotta earth glaze for higher-chapter tournament arenas
              gsBgCtx.save();
              gsBgCtx.fillStyle = 'rgba(138, 76, 36, 0.09)';
              gsBgCtx.fillRect(0, 0, w, h);
              gsBgCtx.restore();
            }
            // Crisp gameplay chalk ring matching exact physics ringR
            if (typeof drawChalkCircle === 'function') {
              drawChalkCircle(gsBgCtx, gsView.cx, gsView.cy, ringR, gsView.scale, rand);
            } else {
              gsBgCtx.save(); gsBgCtx.strokeStyle = 'rgba(255,250,238,0.82)'; gsBgCtx.lineWidth = 4 * gsView.scale;
              gsBgCtx.beginPath(); gsBgCtx.arc(gsView.cx, gsView.cy, ringR, 0, Math.PI * 2); gsBgCtx.stroke(); gsBgCtx.restore();
            }
            return;
          }
          // Clean flat daylight dirt fallback (no radial spotlight flares!)
          gsBgCtx.fillStyle = '#b4895c';
          gsBgCtx.fillRect(0, 0, w, h);

          // Fine dirt speckles
          const grains = Math.min(4200, Math.floor((w * h) / 84));
          for (let i = 0; i < grains; i++) {
            const gx = rand() * w;
            const gy = rand() * h;
            const gsSz = 0.7 + rand() * 1.4;
            gsBgCtx.fillStyle = rand() > 0.5 ? `rgba(60, 34, 14, ${0.07 + rand() * 0.12})` : `rgba(245, 222, 185, ${0.06 + rand() * 0.11})`;
            gsBgCtx.fillRect(gx, gy, gsSz, gsSz);
          }

          // Hand-drawn chalk arena boundary
          drawChalkCircle(gsBgCtx, gsView.cx, gsView.cy, ringR, gsView.scale, rand);
        }
      }

      function gsResize() {
        const w = Math.max(1, window.innerWidth);
        const h = Math.max(1, window.innerHeight);
        const dpr = getTargetDpr();
        gsView.w = w;
        gsView.h = h;
        gsView.dpr = dpr;
        gsCanvas.width = Math.round(w * dpr);
        gsCanvas.height = Math.round(h * dpr);

        const sb = gnSafeBounds('view-gasing', { minTop: 94, minBot: 64 });
        const topM = sb.top + 4;
        const botM = Math.max(76, sb.bot + 12);
        const sideM = 18;
        const availW = Math.max(220, w - sideM * 2);
        const availH = Math.max(260, h - topM - botM);
        gsView.arenaR = 236;
        gsView.scale = Math.min(availW / (gsView.arenaR * 2.10), availH / (gsView.arenaR * 2.10));
        gsView.cx = w * 0.5;
        gsView.cy = topM + availH * 0.49;
        gsBuildBackground();
      }

      function renderGasingMenu() {
        document.getElementById('gs-bank-stars').textContent = String(getAvailableStars());
        document.getElementById('gsm-progress-title').textContent = `Level ${meta.gsLevels.highestUnlocked} / ${GS_TOTAL_LEVELS}`;
        document.getElementById('gsm-progress-stars').textContent = t('starsProgress')(getGasingLevelStars(), GS_TOTAL_LEVELS * 3);
        document.getElementById('btn-gsm-continue').textContent = t('continueLvl')(meta.gsLevels.highestUnlocked);

        const gsDailyDone = isDailyDone('gasing');
        const db = document.getElementById('gs-daily-badge');
        db.textContent = gsDailyDone ? t('dailyDone') : '+3 ★';
        db.classList.toggle('done', gsDailyDone);
        document.getElementById('gs-daily-sub').textContent = getTodayKey();

        document.getElementById('gs-endless-badge').textContent = `Best W${meta.gsEndless.bestWave}`;
        document.getElementById('gs-endless-sub').textContent =
          settings.lang === 'en' ? `Best ${meta.gsEndless.bestKO} KOs` : `Rekor ${meta.gsEndless.bestKO} KO`;

        renderShopDots('gsm-top-dots', GS_TOPS, 'gasing', settings.gsTopId, 'gsTopId', 'gsm-top-name', renderGasingMenu);

        const tabsEl = document.getElementById('gs-chapter-tabs');
        tabsEl.innerHTML = '';
        GS_CHAPTERS.forEach(ch => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `chapter-tab${gsActiveChapter === ch.id ? ' active' : ''}`;
          btn.textContent = settings.lang === 'en' ? ch.nameEn : ch.nameId;
          btn.addEventListener('click', () => { sound.unlock(); sound.playUiTap(); gsActiveChapter = ch.id; renderGasingMenu(); });
          tabsEl.appendChild(btn);
        });

        const ch = GS_CHAPTERS[gsActiveChapter] || GS_CHAPTERS[0];
        const grid = document.getElementById('gs-level-grid');
        grid.innerHTML = '';
        for (let lvl = ch.start; lvl <= ch.end; lvl++) {
          const unlocked = !!settings.unlockAll || (lvl <= meta.gsLevels.highestUnlocked);
          const earned = Number(meta.gsLevels.stars[String(lvl)]) || 0;
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `lvl-btn${unlocked ? '' : ' locked'}${lvl === meta.gsLevels.highestUnlocked ? ' current' : ''}`;
          if (unlocked) {
            const starsHtml = [1, 2, 3].map(n => `<span class="${n <= earned ? 'on' : ''}">★</span>`).join('');
            btn.innerHTML = `<span class="lvl-num">${lvl}</span><span class="lvl-stars">${starsHtml}</span>`;
            btn.addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startGasingMatch('level', lvl); });
          } else {
            btn.innerHTML = `<span class="lvl-num">${lvl}</span><span class="lvl-lock"><svg class="ui-ico" style="width:12px;height:12px;" viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"></rect><path d="M8 11V7a4 4 0 0 1 8 0v4"></path></svg></span>`;
            btn.addEventListener('click', () => showToast(settings.lang === 'en' ? `Clear Level ${lvl - 1} to unlock!` : `Kelarin Level ${lvl - 1} dulu ya!`, 1500));
          }
          grid.appendChild(btn);
        }
      }

      function createGasingTop({ id, x, y, r, mass, maxSpin, isPlayer, style, aggro = 0, dashBonus = 1 }) {
        return {
          id, x, y,
          vx: (Math.random() - 0.5) * 40,
          vy: (Math.random() - 0.5) * 40,
          r, mass,
          spin: maxSpin,
          maxSpin,
          isPlayer,
          style,
          aggro,
          dashBonus,
          rot: Math.random() * Math.PI * 2,
          wobble: 0.04,
          wobblePhase: Math.random() * Math.PI * 2,
          dashTimer: 0,
          aiTimer: 0.9 + Math.random() * 1.1,
          state: 'spinning', // 'spinning' | 'falling' | 'fallen'
          fallT: 0,
          fallAngle: 0,
          fallReason: 'spin',
          trail: []
        };
      }

      function gsUpdateHud(bumpKo = false) {
        const pSpin = gs.player && gs.player.state === 'spinning' ? Math.max(0, Math.round((gs.player.spin / gs.player.maxSpin) * 100)) : 0;
        const spEl = document.getElementById('gs-spin-val');
        const koEl = document.getElementById('gs-ko-val');
        spEl.textContent = `${pSpin}%`;
        spEl.classList.toggle('low', pSpin <= 25);
        koEl.textContent = `${gs.koCount}/${gs.totalEnemies}`;
        if (bumpKo) { koEl.classList.remove('bump'); void koEl.offsetWidth; koEl.classList.add('bump'); }
      }

      function gsUpdatePowerUI(power) {
        const p = Math.max(0, Math.min(1, Number(power) || 0));
        const pct = Math.round(p * 100);
        const fillEl = document.getElementById('gs-power-fill');
        const pctEl = document.getElementById('gs-power-pct');
        const wrapEl = document.getElementById('gs-power-wrap');
        if (fillEl) fillEl.style.transform = `scaleX(${p.toFixed(4)})`;
        if (pctEl) pctEl.textContent = `${pct}%`;
        if (wrapEl) wrapEl.classList.add('visible');
        document.getElementById('gs-hint-pill')?.classList.add('fade');
      }
      function gsHidePowerUI() {
        const fillEl = document.getElementById('gs-power-fill');
        if (fillEl) fillEl.style.transform = 'scaleX(0)';
        document.getElementById('gs-power-wrap')?.classList.remove('visible');
      }

      function gsSpawnWave(spec, keepPlayerSpin = false) {
        const prevSpin = keepPlayerSpin && gs.player ? Math.min(gs.player.maxSpin, gs.player.spin + 38) : null;
        gs.spec = spec;
        gs.stones = spec.stones;
        gs.koCount = 0;
        gs.totalEnemies = spec.enemies.length;
        gs.particles = [];
        gs.rings = [];
        gs.popTexts = [];
        gs.isDragging = false;
        gs.pointerId = null;
        gs.power = 0;
        gs.dashCooldown = 0;
        gs.rimSaves = 0;
        gs.winSpin = undefined;
        gs.timeSec = (gs.mode === 'level' || gs.mode === 'daily') ? (spec.timeSec || 55) : 0;
        gs.timeLeft = gs.timeSec;
        gs.lastWholeSec = Math.ceil(gs.timeLeft);
        gs.timedOut = false;
        if (gs.timeSec > 0) gnTimerShow(gs.timeLeft, 10); else gnTimerHide();
        gs.phase = 'playing';

        const pStyle = GS_TOPS.find(x => x.id === settings.gsTopId) || GS_TOPS[0];
        document.getElementById('gs-hud-dot').style.background = pStyle.dotBg;

        const isPvp = gs.mode === 'pvp';
        const player = createGasingTop({
          id: 'player',
          x: 0,
          y: 112,
          r: 23,
          mass: isPvp ? 1.0 : pStyle.mass,
          maxSpin: isPvp ? 100 : pStyle.maxSpin,
          isPlayer: true,
          style: pStyle,
          dashBonus: isPvp ? 1.0 : pStyle.dashBonus
        });
        if (prevSpin !== null) player.spin = prevSpin;

        const tops = [player];
        spec.enemies.forEach((en, idx) => {
          tops.push(createGasingTop({
            id: `enemy-${idx}`,
            x: en.x,
            y: en.y,
            r: en.r,
            mass: isPvp ? 1.0 : en.mass,
            maxSpin: isPvp ? 100 : en.maxSpin,
            isPlayer: false,
            style: en.style || GS_ENEMY_STYLES[en.kind] || GS_ENEMY_STYLES.normal,
            aggro: en.aggro
          }));
        });

        if (gs.mode === 'level' && gs.level <= 10) {
          tops.forEach(t => { if (!t.isPlayer) t.aiTimer = Math.max(t.aiTimer, 2.4 - gs.level * 0.08 + Math.random() * 0.4); });
        }
        gs.player = player;
        gs.tops = tops;
        gsHidePowerUI();
        gsBuildBackground();
        gsUpdateHud(false);
      }

      function startGasingMatch(mode = 'level', lvl = 1) {
        if (gs.endTimer) { clearTimeout(gs.endTimer); gs.endTimer = null; }
        closeOverlays();

        gs.mode = mode;
        gs.wave = 1;
        gs.endlessKO = 0;

        let spec;
        if (mode === 'daily') {
          const dLvl = 10 + (getDailySeed(44) % 36);
          gs.level = dLvl;
          spec = buildGasingLevelSpec(dLvl);
          document.getElementById('gs-hud-tag').textContent = 'DAILY';
        } else if (mode === 'pvp') {
          gs.level = 1;
          spec = { level: 1, arenaStyle: 'earth', stones: [], enemies: [{ x: 0, y: -112, r: 23, mass: 1.0, maxSpin: 100, aggro: 0, style: GS_TOPS[1] || GS_TOPS[0] }] };
          gs.p2Drag = { active: false, pointerId: null, start: {x:0,y:0}, vec: {x:0,y:0}, pwr: 0, cd: 0 };
          const _gsN = (Array.isArray(window._gsPartyNames) && window._gsPartyNames.length >= 2) ? window._gsPartyNames : ['Pemain 1', 'Pemain 2'];
          document.getElementById('gs-hud-tag').textContent = `${(_gsN[0] || 'P1').slice(0, 7)} vs ${(_gsN[1] || 'P2').slice(0, 7)}`;
        } else if (mode === 'endless') {
          gs.level = 1;
          spec = buildGasingLevelSpec(2);
          document.getElementById('gs-hud-tag').textContent = 'WAVE 1';
        } else {
          gs.level = Math.max(1, Math.min(GS_TOTAL_LEVELS, lvl));
          spec = buildGasingLevelSpec(gs.level);
          document.getElementById('gs-hud-tag').textContent = `LVL ${gs.level}`;
        }

        document.getElementById('gs-hint-pill').classList.remove('fade');
        showView('gasing');
        gsResize();
        gsSpawnWave(spec, false);

        if (typeof gnCoachMaybeStart === 'function') gnCoachMaybeStart('gasing');
      }

      function gsAdvanceEndlessWave() {
        gs.wave += 1;
        if (gs.wave - 1 > meta.gsEndless.bestWave) meta.gsEndless.bestWave = gs.wave - 1;
        if (gs.endlessKO > meta.gsEndless.bestKO) meta.gsEndless.bestKO = gs.endlessKO;
        if ((gs.wave - 1) % 2 === 0) {
          meta.bonusStars += 1;
          showToast(`Wave ${gs.wave}! +38% Putaran & +1 ★ Bonus!`, 2300);
        } else {
          showToast(`Wave ${gs.wave}! +38% Putaran Bonus!`, 2100);
        }
        saveMeta();
        sound.playEnd(true);

        const nextSpec = buildGasingLevelSpec(Math.min(GS_TOTAL_LEVELS, gs.wave * 3 + 1));
        gs.level = nextSpec.level;
        document.getElementById('gs-hud-tag').textContent = `WAVE ${gs.wave}`;
        gsSpawnWave(nextSpec, true);
      }

      function gsSpawnDust(x, y, count = 6, color = '#d9b589', speedScale = 1) {
        for (let i = 0; i < count; i++) {
          const a = Math.random() * Math.PI * 2;
          const spd = (24 + Math.random() * 85) * speedScale;
          gs.particles.push({
            x: x + (Math.random() - 0.5) * 10,
            y: y + (Math.random() - 0.5) * 10,
            vx: Math.cos(a) * spd,
            vy: Math.sin(a) * spd,
            r: 2 + Math.random() * 3.5,
            color,
            life: 0,
            maxLife: 0.32 + Math.random() * 0.28
          });
        }
      }

      function gsSpawnRing(x, y, maxR, color) {
        gs.rings.push({ x, y, r: 8, maxR, color, life: 0, maxLife: 0.32 });
      }

      function gsSpawnPop(x, y, text, color = '#ffe082') {
        gs.popTexts.push({ x, y: y - 16, vy: -46, text, color, life: 0, maxLife: 0.95 });
      }

      // V33: forgiving rope ring for new players (levels 1-10, daily excluded)
      function gsRimSave(tp) {
        if (gs.mode !== 'level' || gs.level > 10 || gs.phase !== 'playing') return false;
        const maxSaves = gs.level <= 5 ? 99 : 2;
        gs.rimSaves = gs.rimSaves || 0;
        if (gs.rimSaves >= maxSaves) return false;
        gs.rimSaves += 1;
        const R = (gsView.arenaR || 236), d = Math.hypot(tp.x, tp.y) || 1;
        const nx = tp.x / d, ny = tp.y / d;
        tp.x = nx * (R - tp.r * 0.2); tp.y = ny * (R - tp.r * 0.2);
        const vn = tp.vx * nx + tp.vy * ny;
        if (vn > 0) { tp.vx -= 1.55 * vn * nx; tp.vy -= 1.55 * vn * ny; }
        tp.vx *= 0.6; tp.vy *= 0.6;
        tp.spin = Math.max(6, tp.spin - 5);
        tp.wobble = Math.min(0.6, tp.wobble + 0.12);
        tp.brakeTimer = 0.5;
        gsSpawnPop(tp.x, tp.y, 'NYARIS!', '#ffe082');
        gsSpawnDust(tp.x, tp.y, 6, '#f2d9b1', 0.8);
        sound.playStoneThud(90); doVibrate(12);
        return true;
      }

      function gsToppleTop(top, reason) {
        if (top.state !== 'spinning') return;
        const matchOver = gs.phase !== 'playing';
        top.state = 'falling';
        top.fallT = 0;
        top.fallReason = reason;
        top.fallAngle = Math.atan2(top.vy || 0.2, top.vx || 1);
        top.spin = 0;

        sound.playGasingTopple();
        gsSpawnDust(top.x, top.y, 14, reason === 'ringout' ? '#fff7e0' : '#d6b082', 1.25);
        gsSpawnRing(top.x, top.y, top.r * 2.8, reason === 'ringout' ? 'rgba(255, 224, 120, 0.95)' : 'rgba(255, 160, 110, 0.85)');

        if (!top.isPlayer) {
          if (matchOver) return; // result already decided: don't rewrite the score
          gs.koCount += 1;
          if (gs.mode === 'endless') gs.endlessKO += 1;
          gsSpawnPop(top.x, top.y, reason === 'ringout' ? 'RING OUT! ✦' : 'JATUH! KO!', '#ffe082');
          doVibrate([15, 22, 18]);
          gnClimax({ x: gsView.cx + top.x * gsView.scale, y: gsView.cy + top.y * gsView.scale, text: reason === 'ringout' ? 'RING OUT!!' : 'KO!!', color: '#fde047', hitStop: 0.068, shake: 7.5, ringR: 86, sparks: 18, size: 27 });
          gsUpdateHud(true);

          if (gs.koCount >= gs.totalEnemies && gs.phase === 'playing') {
            gs.winSpin = gs.player ? gs.player.spin : 0;
            if (gs.mode === 'endless') {
              gs.phase = 'wave-transition';
              gs.endTimer = setTimeout(() => { gs.endTimer = null; if (activeView === 'gasing' && gs.phase === 'wave-transition') gsAdvanceEndlessWave(); }, 760);
            } else {
              gs.phase = 'ended';
              gs.endTimer = setTimeout(() => { gs.endTimer = null; if (activeView === 'gasing') gsFinishMatch(true, ''); }, 760);
            }
          }
        } else {
          gsSpawnPop(top.x, top.y, reason === 'ringout' ? 'KELUAR!' : 'ROBOH!', '#ff8c7a');
          doVibrate([25, 30, 35]);
          gsUpdateHud(false);
          if (gs.phase === 'playing') {
            gs.phase = 'ended';
            gs.endTimer = setTimeout(() => { gs.endTimer = null; if (activeView === 'gasing') gsFinishMatch(false, reason); }, 800);
          }
        }
      }

      function gsFinishMatch(isWin, loseReason) {
        gs.phase = 'ended';
        gs.isDragging = false;
        gs.pointerId = null;
        gs.power = 0;
        gsCanvas.classList.remove('dragging');
        gsHidePowerUI();
        if (gs.p2Drag) { gs.p2Drag.active = false; gs.p2Drag.pointerId = null; gs.p2Drag.pwr = 0; }
        sound.updateGasingHum(0);

        const nextBtn = document.getElementById('btn-gs-end-next');
        nextBtn.style.display = 'none';
        const spinNow = (isWin && typeof gs.winSpin === 'number') ? gs.winSpin : (gs.player ? gs.player.spin : 0);
        const spinPct = gs.player ? Math.max(0, Math.round((spinNow / gs.player.maxSpin) * 100)) : 0;

        if (gs.mode === 'pvp') {
          sound.playEnd(true);
          const enGs = settings.lang === 'en';
          const _gsN = (Array.isArray(window._gsPartyNames) && window._gsPartyNames.length >= 2) ? window._gsPartyNames : (enGs ? ['Player 1', 'Player 2'] : ['Pemain 1', 'Pemain 2']);
          const p1N = _gsN[0] || (enGs ? 'Player 1' : 'Pemain 1'), p2N = _gsN[1] || (enGs ? 'Player 2' : 'Pemain 2');
          document.getElementById('gs-end-badge').textContent = 'DUEL 1 vs 1';
          document.getElementById('gs-end-title').textContent = isWin ? `${p1N.toUpperCase()} ${enGs ? 'WINS!' : 'MENANG!'}` : `${p2N.toUpperCase()} ${enGs ? 'WINS!' : 'MENANG!'}`;
          document.getElementById('gs-end-stars').innerHTML = `<span class="on">★</span><span class="on">★</span><span class="on">★</span>`;
          document.getElementById('gs-end-sub').textContent = isWin
            ? (enGs ? `${p1N}'s top (Bottom) stood strong in the arena!` : `Gasing ${p1N} (Bawah) bertahan di arena!`)
            : (enGs ? `${p2N}'s top (Top) knocked out the rival!` : `Gasing ${p2N} (Atas) menjatuhkan lawan!`);
          document.getElementById('gs-end-ko').textContent = (isWin ? p1N : p2N).slice(0, 10);
          document.getElementById('gs-end-spin').textContent = `${spinPct}%`;
          document.getElementById('overlay-gs-end').classList.remove('hidden');
          return;
        }
        if (gs.mode === 'endless') {
          window.gnReportWin?.('gasing',!!(isWin)); sound.playEnd(isWin);
          if (gs.wave > meta.gsEndless.bestWave) meta.gsEndless.bestWave = gs.wave;
          if (gs.endlessKO > meta.gsEndless.bestKO) meta.gsEndless.bestKO = gs.endlessKO;
          saveMeta();

          document.getElementById('gs-end-badge').textContent = `Endless • Wave ${gs.wave}`;
          document.getElementById('gs-end-title').textContent = settings.lang === 'en' ? 'GAME OVER' : 'SELESAI';
          document.getElementById('gs-end-stars').innerHTML = `<span class="on">★</span>`;
          document.getElementById('gs-end-sub').textContent = t('gsEndlessSub')(gs.wave, gs.endlessKO);
          document.getElementById('gs-end-ko').textContent = String(gs.endlessKO);
          document.getElementById('gs-end-spin').textContent = `W${gs.wave}`;
        } else {
          gnTimerHide();
          const aliveEn = gs.tops ? gs.tops.filter(tp => !tp.isPlayer && tp.state === 'spinning') : [];
          const dmgPart = aliveEn.reduce((acc, e) => acc + Math.max(0, 1 - e.spin / Math.max(1, e.maxSpin)), 0);
          const prog = gs.totalEnemies > 0 ? Math.min(1, (gs.koCount + dmgPart) / gs.totalEnemies) : 0;
          const partial = !isWin && gs.mode === 'level' && prog >= 0.45;
          if (partial) isWin = true;
          window.gnReportWin?.('gasing',!!(isWin)); sound.playEnd(isWin);
          let earned = 0;
          if (isWin) {
            if (gs.mode === 'daily') {
              earned = 3;
              claimDailyBonus('gasing');
            } else {
              if (partial) earned = 1;
              else {
                const tf = gs.timeSec > 0 ? (gs.timeLeft / gs.timeSec) : 0;
                earned = 1;
                if (spinPct >= gs.spec.star2Spin || tf >= 0.15) earned = 2;
                if (spinPct >= gs.spec.star3Spin || tf >= 0.35) earned = 3;
              }
              const prev = Number(meta.gsLevels.stars[String(gs.level)]) || 0;
              if (earned > prev) meta.gsLevels.stars[String(gs.level)] = earned;
              if (gs.level >= meta.gsLevels.highestUnlocked && gs.level < GS_TOTAL_LEVELS) {
                meta.gsLevels.highestUnlocked = gs.level + 1;
              }
              saveMeta();
              if (gs.level < GS_TOTAL_LEVELS) {
                nextBtn.style.display = '';
                nextBtn.textContent = `${t('nextLevel')} (${gs.level + 1})`;
              }
            }
          }
          const pct = Math.min(99, Math.round(prog * 100));
          document.getElementById('gs-end-badge').textContent = gs.mode === 'daily' ? `${t('dailyTitle')} • ${getTodayKey()}` : `Level ${gs.level}`;
          document.getElementById('gs-end-title').textContent = partial
            ? (settings.lang === 'en' ? 'NICE DUEL!' : 'LUMAYAN! LULUS')
            : (isWin ? t('winTitle') : (settings.lang === 'en' ? 'TOPPLED!' : 'KALAH!'));
          document.getElementById('gs-end-stars').innerHTML = [1, 2, 3].map(n => `<span class="${n <= earned ? 'on' : ''}">★</span>`).join('');
          document.getElementById('gs-end-sub').textContent = partial
            ? (settings.lang === 'en' ? `Level cleared! You knocked out ${gs.koCount}/${gs.totalEnemies} rivals (${pct}%). Try again for 3 stars!` : `Level lulus! Kamu menjatuhkan ${gs.koCount}/${gs.totalEnemies} lawan (${pct}%). Coba lagi buat 3 bintang!`)
            : (isWin ? t('gsWinSub') : (loseReason === 'ringout' ? t('gsLoseOut') : t('gsLoseSpin')));
          document.getElementById('gs-end-ko').textContent = `${gs.koCount}/${gs.totalEnemies}`;
          document.getElementById('gs-end-spin').textContent = `${spinPct}%`;
        }

        document.getElementById('overlay-gs-end').classList.remove('hidden');
      }

      function gsUpdate(rawDt) {
        if (gs.phase === 'paused' || gs.phase === 'wave-transition') {
          if (gs.isDragging) {
            gs.isDragging = false; gs.pointerId = null; gs.power = 0;
            gsCanvas.classList.remove('dragging'); gsHidePowerUI();
          }
          if (gs.p2Drag && gs.p2Drag.active) { gs.p2Drag.active = false; gs.p2Drag.pointerId = null; gs.p2Drag.pwr = 0; }
          if (gs.phase === 'wave-transition' && !gs.endTimer) gsAdvanceEndlessWave();
          return;
        }

        // Tactical gentle slow-motion while player drags to aim!
        let timeScale = 1.0;
        if (gs.isDragging && gs.slowMoTimer > 0 && gs.phase === 'playing') {
          timeScale = 0.42;
          gs.slowMoTimer = Math.max(0, gs.slowMoTimer - rawDt);
        }
        const dt = rawDt * timeScale;
        gs.time += dt;
        if (gs.timeSec > 0 && gs.phase === 'playing') {
          gs.timeLeft -= rawDt;
          const nw = gnTickBeep(gs.lastWholeSec, gs.timeLeft);
          if (nw !== gs.lastWholeSec) { gs.lastWholeSec = nw; gnTimerShow(gs.timeLeft, 10); }
          if (gs.timeLeft <= 0) {
            gs.timeLeft = 0; gs.timedOut = true; gnTimerShow(0, 10);
            const pSpinPct = gs.player ? (gs.player.spin / Math.max(1, gs.player.maxSpin)) : 0;
            const aliveEn = gs.tops.filter(tp => !tp.isPlayer && tp.state === 'spinning');
            const maxEnPct = aliveEn.length ? Math.max(...aliveEn.map(e => e.spin / Math.max(1, e.maxSpin))) : 0;
            const winBySpin = gs.totalEnemies === 1 && pSpinPct > maxEnPct;
            gsFinishMatch(winBySpin, 'timeout');
            return;
          }
        }

        if (gs.shakeTime > 0) gs.shakeTime = Math.max(0, gs.shakeTime - rawDt);
        if (gs.dashCooldown > 0) gs.dashCooldown = Math.max(0, gs.dashCooldown - rawDt);
        if (gs.p2Drag && gs.p2Drag.cd > 0) gs.p2Drag.cd = Math.max(0, gs.p2Drag.cd - rawDt);

        const substeps = 4;
        const subDt = dt / substeps;

        for (let step = 0; step < substeps; step++) {
          for (const tp of gs.tops) {
            if (tp.state === 'fallen') continue;

            if (tp.state === 'falling') {
              tp.fallT = Math.min(1, tp.fallT + subDt / 0.52);
              tp.x += tp.vx * subDt;
              tp.y += tp.vy * subDt;
              tp.vx *= Math.pow(0.86, subDt * 60);
              tp.vy *= Math.pow(0.86, subDt * 60);
              if (tp.fallT >= 1) { tp.state = 'fallen'; tp.vx = 0; tp.vy = 0; }
              continue;
            }

            // Spinning physics:
            const spinNorm = Math.max(0, tp.spin / tp.maxSpin);
            tp.rot += (6 + spinNorm * 24) * subDt;
            tp.wobblePhase += (7 + (1 - spinNorm) * 6) * subDt;

            // Natural wobble grows as spin drops, plus decays from collision shocks
            const targetWobble = spinNorm > 0.42 ? 0.04 : (0.04 + Math.pow((0.42 - spinNorm) / 0.42, 1.5) * 0.72);
            tp.wobble += (targetWobble - tp.wobble) * Math.min(1, subDt * 3.8);

            // Gentle concave bowl gravity pulls gasings subtly toward the arena center
            const distC = Math.hypot(tp.x, tp.y);
            if (distC > 4 && distC < (gsView.arenaR || 236) * 1.02) {
              const pull = 44 * (distC / (gsView.arenaR || 236));
              tp.vx -= (tp.x / distC) * pull * subDt;
              tp.vy -= (tp.y / distC) * pull * subDt;
            }

            // Subtle gyroscopic wobble wander when low spin (feels super alive & real!)
            if (tp.wobble > 0.14) {
              const wander = tp.wobble * 95;
              tp.vx += Math.cos(tp.wobblePhase) * wander * subDt;
              tp.vy += Math.sin(tp.wobblePhase) * wander * subDt;
            }

            // Slight spin-curve Magnus drift when moving fast
            const spd = Math.hypot(tp.vx, tp.vy);
            if (spd > 30) {
              const curve = 0.22 * spinNorm * subDt;
              const nvx = tp.vx - tp.vy * curve;
              const nvy = tp.vy + tp.vx * curve;
              tp.vx = nvx; tp.vy = nvy;
            }

            // Smooth surface drag (lower on wooden board, grippier on dirt)
            const dragPow = gs.spec && gs.spec.arenaStyle === 'board' ? 0.989 : 0.983;
            tp.vx *= Math.pow(dragPow, subDt * 60);
            tp.vy *= Math.pow(dragPow, subDt * 60);

            tp.x += tp.vx * subDt;
            tp.y += tp.vy * subDt;

            if (tp.dashTimer > 0) {
              tp.dashTimer = Math.max(0, tp.dashTimer - subDt);
              if (tp.dashTimer === 0) tp.brakeTimer = 0.42;
            } else if (tp.brakeTimer > 0) {
              tp.brakeTimer = Math.max(0, tp.brakeTimer - subDt);
              const bk = Math.pow(0.955, subDt * 60);
              tp.vx *= bk; tp.vy *= bk;
            }

            // Gradual spin decay (faster when wobbling hard or near rough outer rim)
            const edgeFactor = distC > (gsView.arenaR || 236) * 0.82 ? 1.55 : 1.0;
            const baseDecay = gs.mode === 'pvp' ? 1.9 : (tp.isPlayer ? 2.15 : 1.65);
            tp.spin = Math.max(0, tp.spin - (baseDecay + tp.wobble * 2.8) * edgeFactor * subDt);

            // Dust kick-up during fast dash or low-spin wobble scrape
            if (step === 0 && (tp.dashTimer > 0 || (spd > 190 && Math.random() < 0.28))) {
              gsSpawnDust(tp.x, tp.y + tp.r * 0.3, 1, '#e6c89c', 0.45);
            }

            // Smarter Enemy AI: actively recovers from arena rim & predicts player velocity!
            if (!tp.isPlayer && gs.mode !== 'pvp' && gs.phase === 'playing' && gs.player && gs.player.state === 'spinning') {
              tp.aiTimer -= subDt;
              if (tp.aiTimer <= 0) {
                tp.aiTimer = Math.max(0.68, 1.95 - tp.aggro * 1.05) + Math.random() * 0.45;
                if (distC > (gsView.arenaR || 236) * 0.66) {
                  // Urgent rim recovery inward!
                  const backAng = Math.atan2(-tp.y, -tp.x) + (Math.random() - 0.5) * 0.25;
                  const recSpd = 220 + tp.aggro * 160;
                  tp.vx += Math.cos(backAng) * recSpd;
                  tp.vy += Math.sin(backAng) * recSpd;
                } else {
                  // Lead target slightly based on player's velocity!
                  const leadT = 0.22 * tp.aggro;
                  const tx = gs.player.x + gs.player.vx * leadT;
                  const ty = gs.player.y + gs.player.vy * leadT;
                  const spread = (1 - tp.aggro) * 0.30;
                  const ang = Math.atan2(ty - tp.y, tx - tp.x) + (Math.random() - 0.5) * spread;
                  const lungeSpd = 250 + tp.aggro * 240;
                  tp.vx += Math.cos(ang) * lungeSpd;
                  tp.vy += Math.sin(ang) * lungeSpd;
                }
                tp.dashTimer = 0.28;
                sound.playGasingWhip(0.58);
              }
            }

            // Static river stone bounces
            for (const st of gs.stones) {
              const dx = tp.x - st.x;
              const dy = tp.y - st.y;
              const minD = tp.r + st.r;
              const dSq = dx * dx + dy * dy;
              if (dSq < minD * minD) {
                const d = Math.sqrt(dSq) || 0.001;
                const nx = dx / d, ny = dy / d;
                tp.x = st.x + nx * minD;
                tp.y = st.y + ny * minD;
                const vn = tp.vx * nx + tp.vy * ny;
                if (vn < 0) {
                  const imp = -vn;
                  tp.vx -= 1.75 * vn * nx;
                  tp.vy -= 1.75 * vn * ny;
                  tp.spin = Math.max(0, tp.spin - imp * 0.014);
                  tp.wobble = Math.min(0.85, tp.wobble + imp * 0.0007);
                  if (imp > 35) sound.playStoneThud(imp);
                }
              }
            }

            // Check Ring-Out OR Spin Depleted!
            if (Math.hypot(tp.x, tp.y) > (gsView.arenaR || 236) + tp.r * 0.16) {
              if (tp.isPlayer && gsRimSave(tp)) continue;
              gsToppleTop(tp, 'ringout');
              continue;
            }
            if (tp.spin <= 0.1) {
              gsToppleTop(tp, 'spin');
              continue;
            }
          }

          // Top-to-Top Gyroscopic Collisions!
          const n = gs.tops.length;
          for (let i = 0; i < n; i++) {
            const a = gs.tops[i];
            if (a.state !== 'spinning') continue;
            for (let j = i + 1; j < n; j++) {
              const b = gs.tops[j];
              if (b.state !== 'spinning') continue;

              const dx = b.x - a.x;
              const dy = b.y - a.y;
              const minD = a.r + b.r;
              const dSq = dx * dx + dy * dy;
              if (dSq < minD * minD) {
                const d = Math.sqrt(dSq) || 0.001;
                const nx = dx / d, ny = dy / d;
                const overlap = minD - d;
                const invA = 1 / a.mass;
                const invB = 1 / b.mass;
                const invSum = invA + invB;

                a.x -= nx * overlap * (invA / invSum);
                a.y -= ny * overlap * (invA / invSum);
                b.x += nx * overlap * (invB / invSum);
                b.y += ny * overlap * (invB / invSum);

                const rvx = b.vx - a.vx;
                const rvy = b.vy - a.vy;
                const vn = rvx * nx + rvy * ny;

                if (vn < 0) {
                  const jImp = (-(1 + 0.92) * vn) / invSum;
                  a.vx -= jImp * nx * invA;
                  a.vy -= jImp * ny * invA;
                  b.vx += jImp * nx * invB;
                  b.vy += jImp * ny * invB;

                  // Real spinning-top tangential kick (spinning rims kick laterally on clash!)
                  const tx = -ny, ty = nx;
                  const spinKick = 55;
                  a.vx += tx * spinKick * invA;
                  a.vy += ty * spinKick * invA;
                  b.vx -= tx * spinKick * invB;
                  b.vy -= ty * spinKick * invB;

                  const imp = -vn;
                  if (imp > 28) {
                    const aDash = a.dashTimer > 0 ? 1.75 : 1.0;
                    const bDash = b.dashTimer > 0 ? 1.75 : 1.0;

                    // Attacker deals big spin damage & wobble; defender takes shock!
                    let dmgToB, dmgToA;
                    if (gs.mode === 'pvp') {
                      dmgToB = Math.min(30, (imp / 30) * (a.mass / b.mass) * aDash * (b.dashTimer > 0 ? 0.55 : 1.0));
                      dmgToA = Math.min(30, (imp / 30) * (b.mass / a.mass) * bDash * (a.dashTimer > 0 ? 0.55 : 1.0));
                    } else {
                      dmgToB = Math.min(34, (imp / 28) * (a.mass / b.mass) * aDash * (a.isPlayer ? a.dashBonus : 1));
                      dmgToA = Math.min(28, (imp / 34) * (b.mass / a.mass) * bDash * (a.dashTimer > 0 ? 0.35 : 0.85));
                    }

                    b.spin = Math.max(0, b.spin - dmgToB);
                    a.spin = Math.max(0, a.spin - dmgToA);
                    b.wobble = Math.min(0.95, b.wobble + dmgToB * 0.022);
                    a.wobble = Math.min(0.95, a.wobble + dmgToA * 0.018);

                    const cx = a.x + nx * a.r;
                    const cy = a.y + ny * a.r;
                    const isMetal = Boolean(a.style.metallic || b.style.metallic);
                    sound.playGasingClash(imp, isMetal);
                    gsSpawnDust(cx, cy, Math.min(12, Math.ceil(imp / 55)), isMetal ? '#fff59e' : '#ffe8b8', 1.15);
                    gsSpawnRing(cx, cy, 22 + Math.min(34, imp * 0.07), 'rgba(255, 245, 195, 0.92)');

                    if (imp > 190) {
                      if (window.MangaFX) window.MangaFX.speedlines('gasing', Math.min(0.95, 0.55 + imp / 480), (gsView.cx + cx * gsView.scale) / Math.max(1, window.innerWidth), (gsView.cy + cy * gsView.scale) / Math.max(1, window.innerHeight), 0.32);
                      gs.shakeTime = 0.14;
                      gs.shakeAmp = Math.min(4.8, imp * 0.011);
                      doVibrate(Math.min(26, Math.round(imp * 0.04)));
                      if (imp > 225 && gnFx.climaxCd <= 0) {
                        gnFx.climaxCd = 0.26;
                        const sx = gsView.cx + cx * gsView.scale, sy = gsView.cy + cy * gsView.scale;
                        const pSkin = gs.player && gs.player.style ? gs.player.style.id : 'jati';
                        const isHi = pSkin === 'besi' || pSkin === 'bambu' || pSkin === 'merah';
                        gnClimax({
                          x: sx, y: sy,
                          text: isMetal ? 'KCLANG!!' : '',
                          color: isMetal ? '#7dd3fc' : (pSkin === 'bambu' ? '#86efac' : '#fde047'),
                          hitStop: 0.056, shake: 5.8, ringR: isHi ? 72 : 58, sparks: isHi ? 16 : 11, size: 23
                        });
                      }
                      if ((a.isPlayer && a.dashTimer > 0) || (b.isPlayer && b.dashTimer > 0)) {
                        gsSpawnPop(cx, cy, imp > 340 ? 'CRUSH! ✦' : 'BENTUR! ✦', '#fff199');
                      }
                    }
                  }
                }
              }
            }
          }
        }

        // Update trails, particles, rings, popups
        for (const tp of gs.tops) {
          if (tp.state === 'spinning' && tp.dashTimer > 0) {
            tp.trail.push({ x: tp.x, y: tp.y, r: tp.r, life: 0.22 });
          }
          if (tp.isPlayer && tp.state === 'spinning' && tp.style && (tp.style.cost >= 14 || tp.style.metallic)) {
            const spd = Math.hypot(tp.vx, tp.vy);
            if ((spd > 65 || tp.dashTimer > 0) && Math.random() < (tp.dashTimer > 0 ? 0.72 : 0.28)) {
              const sx = gsView.cx + tp.x * gsView.scale + (Math.random() - 0.5) * tp.r * 1.1;
              const sy = gsView.cy + tp.y * gsView.scale + (Math.random() - 0.5) * tp.r * 1.1;
              const sid = tp.style.id;
              const col = sid === 'besi' ? (Math.random() < 0.5 ? '#38bdf8' : '#fef08a') : (sid === 'bambu' ? '#86efac' : '#fb7185');
              gnSpawnTrailSpark(sx, sy, col, sid === 'besi' ? 3.8 : 3.2, (Math.random()-0.5)*70, (Math.random()-0.5)*70, 0.32, sid === 'besi' ? 'star' : 'dot');
            }
          }
          for (let i = tp.trail.length - 1; i >= 0; i--) {
            tp.trail[i].life -= rawDt;
            if (tp.trail[i].life <= 0) tp.trail.splice(i, 1);
          }
        }

        for (let i = gs.particles.length - 1; i >= 0; i--) {
          const p = gs.particles[i];
          p.life += rawDt;
          if (p.life >= p.maxLife) { gs.particles.splice(i, 1); continue; }
          p.x += p.vx * rawDt; p.y += p.vy * rawDt;
          p.vx *= Math.pow(0.9, rawDt * 60); p.vy *= Math.pow(0.9, rawDt * 60);
        }
        for (let i = gs.rings.length - 1; i >= 0; i--) {
          gs.rings[i].life += rawDt;
          if (gs.rings[i].life >= gs.rings[i].maxLife) gs.rings.splice(i, 1);
        }
        for (let i = gs.popTexts.length - 1; i >= 0; i--) {
          const ft = gs.popTexts[i];
          ft.life += rawDt;
          if (ft.life >= ft.maxLife) { gs.popTexts.splice(i, 1); continue; }
          ft.y += ft.vy * rawDt; ft.vy *= Math.pow(0.95, rawDt * 60);
        }

        // Continuous spinning hum & HUD spin sync
        if (gs.player && gs.player.state === 'spinning' && gs.phase === 'playing') {
          sound.updateGasingHum(gs.player.spin / gs.player.maxSpin);
        } else {
          sound.updateGasingHum(0);
        }
        gsUpdateHud(false);
      }

      function gsDrawTop(c, tp) {
        const r = tp.r;
        const st = tp.style;

        // Motion dash afterimage trail
        for (const tr of tp.trail) {
          c.save();
          c.globalAlpha = Math.max(0, (tr.life / 0.22) * 0.34);
          c.fillStyle = st.accent;
          c.beginPath();
          c.arc(tr.x, tr.y, tr.r * 0.9, 0, Math.PI * 2);
          c.fill();
          c.restore();
        }

        // 21-Frame 3D Gasing Spin + Wobble + Fallen Paku Cycle (per-skin animated sheets!)
        const skinId = (st && st.id) || 'jati';
        const skinCycKey = (skinId !== 'jati') ? ('gs_cycle_' + skinId) : 'gs_cycle16';
        const skinCycSpr = window.GN_NB && window.GN_NB.img(skinCycKey);
        const cycSpr16 = (skinCycSpr && skinCycSpr.complete && skinCycSpr.naturalWidth > 0)
          ? skinCycSpr
          : (window.GN_NB && window.GN_NB.img('gs_cycle16'));
        const cycSpr = cycSpr16 || window.GS_CYCLE_SPRITE;
        if (cycSpr && cycSpr.complete && cycSpr.naturalWidth > 0) {
          const totalFrames = Math.max(12, Math.round(cycSpr.naturalWidth / Math.max(1, cycSpr.naturalHeight)));
          const is21 = totalFrames >= 20;
          const is16 = !!cycSpr16 && !is21;
          const cw = cycSpr.naturalWidth / totalFrames, ch = cycSpr.naturalHeight;
          if (tp.state === 'falling' || tp.state === 'fallen') {
            const ft = tp.state === 'fallen' ? 1 : tp.fallT;
            const fIdx = is21
              ? Math.min(totalFrames - 1, 15 + Math.floor(ft * (totalFrames - 15 - 0.01)))
              : (is16 ? Math.min(15, 11 + Math.floor(ft * 4.99)) : (ft < 0.26 ? 8 : (ft < 0.56 ? 9 : (ft < 0.84 ? 10 : 11))));
            c.save();
            c.translate(tp.x, tp.y);
            c.rotate(tp.fallAngle);
            c.globalAlpha = tp.state === 'fallen' ? 0.88 : 1;
            c.fillStyle = 'rgba(28, 14, 5, 0.32)';
            c.beginPath(); c.ellipse(3, 7, r * 1.18, r * 0.54, 0, 0, Math.PI * 2); c.fill();
            // Match exact visual scale of upright spinning gasing (frames 11..15 sit lower in cell)
            const d = r * 2.68;
            const yOff = (is21 || is16) ? -d * 0.62 : -d * 0.5;
            c.drawImage(cycSpr, fIdx * cw, 0, cw, ch, -d * 0.5, yOff, d, d);
            c.restore();
            return;
          }
          // Upright spinning & progressive 3D wobble (0..3 fast spin, 4..7 tilting showing steel paku!)
          const spinNorm = Math.max(0, tp.spin / tp.maxSpin);
          const wobDist = tp.wobble * r * 0.32;
          const capX = Math.cos(tp.wobblePhase) * wobDist;
          const capY = Math.sin(tp.wobblePhase) * wobDist;
          c.save();
          c.translate(tp.x, tp.y);
          c.fillStyle = 'rgba(30, 16, 6, 0.34)';
          c.beginPath(); c.ellipse(4, 9, r * 1.05, r * 0.62, 0, 0, Math.PI * 2); c.fill();
          // Crisp Spin Stamina Arc Ring
          const arcR = r + 5.5;
          c.strokeStyle = 'rgba(20, 10, 4, 0.25)'; c.lineWidth = 3;
          c.beginPath(); c.arc(0, 0, arcR, 0, Math.PI * 2); c.stroke();
          c.strokeStyle = tp.isPlayer ? (spinNorm > 0.35 ? '#4ade80' : '#f97316') : '#f87171';
          c.lineWidth = 3.2; c.lineCap = 'round';
          c.beginPath(); c.arc(0, 0, arcR, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * spinNorm); c.stroke();

          c.translate(capX, capY - r * 0.14);
          const d = r * 2.48;
          {
            let fIdx;
            if (is21) {
              // Smooth 21-frame cycle (0..6 fast upright 360° wood spin, 7..14 progressive paku-pivot lean)
              if (tp.wobble < 0.16) {
                fIdx = Math.floor(((gs.time || 0) * 18 + Math.abs(tp.rot || 0) * 2.4)) % 7;
              } else {
                const wNorm = Math.min(1, (tp.wobble - 0.16) / 0.84);
                fIdx = Math.min(14, 7 + Math.floor(wNorm * 7.99));
              }
            } else if (is16) {
              if (tp.wobble < 0.16) {
                fIdx = Math.floor(((gs.time || 0) * 16 + Math.abs(tp.rot || 0) * 2.2)) % 4;
              } else {
                const wNorm = Math.min(1, (tp.wobble - 0.16) / 0.84);
                fIdx = Math.min(11, 4 + Math.floor(wNorm * 7.99));
              }
            } else {
              if (tp.wobble < 0.28) fIdx = Math.floor(Math.abs((tp.rot || 0)) * 1.8) % 4;
              else if (tp.wobble < 0.48) fIdx = 4;
              else if (tp.wobble < 0.66) fIdx = 5;
              else if (tp.wobble < 0.84) fIdx = 6;
              else fIdx = 7;
            }
            c.drawImage(cycSpr, fIdx * cw, 0, cw, ch, -d * 0.5, -d * 0.52, d, d);
            // Crisp, subtle translucent spin-motion arcs during fast spin (no opaque white blobs)
            if (is21 && tp.wobble < 0.30 && spinNorm > 0.18) {
              const arcAlpha = Math.min(0.45, spinNorm * 0.44 * (1 - tp.wobble / 0.34));
              c.strokeStyle = `rgba(255, 248, 224, ${arcAlpha.toFixed(3)})`;
              c.lineWidth = 1.5;
              c.lineCap = 'round';
              c.beginPath(); c.ellipse(0, -r * 0.04, r * 1.06, r * 0.38, 0, (tp.rot || 0), (tp.rot || 0) + 2.2); c.stroke();
              c.beginPath(); c.ellipse(0, -r * 0.04, r * 1.06, r * 0.38, 0, (tp.rot || 0) + Math.PI, (tp.rot || 0) + Math.PI + 1.9); c.stroke();
            }
          }
          c.restore();
          return;
        }

        // Toppled / Fallen side-view state!
        if (tp.state === 'falling' || tp.state === 'fallen') {
          const ft = tp.state === 'fallen' ? 1 : tp.fallT;
          c.save();
          c.translate(tp.x, tp.y);
          c.rotate(tp.fallAngle);
          c.globalAlpha = tp.state === 'fallen' ? 0.72 : 1;

          // Cast shadow
          c.fillStyle = 'rgba(28, 14, 5, 0.36)';
          c.beginPath();
          c.ellipse(3, 6, r * 1.12, r * 0.56, 0, 0, Math.PI * 2);
          c.fill();

          // Side-tilted conical gasing silhouette (wood body + metal tip + top knob)
          const tiltScale = 1;
          // Metal spike peg
          c.strokeStyle = '#cfd8e3';
          c.lineWidth = 3;
          c.beginPath();
          c.moveTo(r * 0.7, 0);
          c.lineTo(r * 1.28, 0);
          c.stroke();

          // Conical body
          c.fillStyle = st.base;
          c.beginPath();
          c.moveTo(r * 0.9, 0);
          c.quadraticCurveTo(0, -r * 0.88, -r * 0.55, -r * 0.58 * tiltScale);
          c.lineTo(-r * 0.55, r * 0.58 * tiltScale);
          c.quadraticCurveTo(0, r * 0.88, r * 0.9, 0);
          c.closePath();
          c.fill();
          c.strokeStyle = st.ring;
          c.lineWidth = 1.6;
          c.stroke();

          // Painted band across side
          c.strokeStyle = st.accent;
          c.lineWidth = 3;
          c.beginPath();
          c.moveTo(-r * 0.12, -r * 0.65);
          c.lineTo(-r * 0.12, r * 0.65);
          c.stroke();

          // Top wooden knob on left end
          c.fillStyle = st.knob;
          c.beginPath();
          c.arc(-r * 0.78, 0, r * 0.26, 0, Math.PI * 2);
          c.fill();
          c.restore();
          return;
        }

        // Upright Spinning State with Real Precession Wobble!
        const spinNorm = Math.max(0, tp.spin / tp.maxSpin);
        const wobDist = tp.wobble * r * 0.42;
        const capX = Math.cos(tp.wobblePhase) * wobDist;
        const capY = Math.sin(tp.wobblePhase) * wobDist;

        c.save();
        c.translate(tp.x, tp.y);

        // 1) Ground shadow + subtle metal tip center dot when wobbling
        const sh = c.createRadialGradient(5, 7, r * 0.15, 5, 7, r * 1.24);
        sh.addColorStop(0, 'rgba(30, 16, 6, 0.46)');
        sh.addColorStop(0.68, 'rgba(30, 16, 6, 0.2)');
        sh.addColorStop(1, 'rgba(30, 16, 6, 0)');
        c.fillStyle = sh;
        c.beginPath();
        c.arc(5, 7, r * 1.24, 0, Math.PI * 2);
        c.fill();

        if (tp.wobble > 0.22) {
          c.fillStyle = '#d7e2ec';
          c.beginPath();
          c.arc(0, 0, 2.5, 0, Math.PI * 2);
          c.fill();
        }

        // 2) Crisp Spin Stamina Arc Ring around top
        const arcR = r + 5.5;
        c.strokeStyle = 'rgba(20, 10, 4, 0.28)';
        c.lineWidth = 3;
        c.beginPath();
        c.arc(0, 0, arcR, 0, Math.PI * 2);
        c.stroke();

        const arcCol = tp.isPlayer
          ? (spinNorm > 0.45 ? '#5ee37d' : (spinNorm > 0.22 ? '#ffd166' : '#ff6b5a'))
          : (tp.style.metallic ? '#ff9f43' : '#ff7b5c');
        c.strokeStyle = arcCol;
        c.lineWidth = 3;
        c.lineCap = 'round';
        c.beginPath();
        c.arc(0, 0, arcR, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * spinNorm);
        c.stroke();

        // 3) Offset spinning top body by precession wobble
        c.translate(capX, capY);

        // High-speed translucent spin blur halo
        if (spinNorm > 0.45) {
          c.strokeStyle = `rgba(255, 248, 224, ${(spinNorm - 0.45) * 0.45})`;
          c.lineWidth = 2.4;
          c.beginPath();
          c.arc(0, 0, r * 1.07, tp.rot, tp.rot + Math.PI * 1.35);
          c.stroke();
        }

        // Main circular wooden / painted body
        const bodyGrad = c.createRadialGradient(-r * 0.28, -r * 0.3, r * 0.08, 0, 0, r);
        bodyGrad.addColorStop(0, st.accent);
        bodyGrad.addColorStop(0.28, st.base);
        bodyGrad.addColorStop(0.84, st.base);
        bodyGrad.addColorStop(1, st.ring);
        c.fillStyle = bodyGrad;
        c.beginPath();
        c.arc(0, 0, r, 0, Math.PI * 2);
        c.fill();

        // Rotating Indonesian traditional painted motifs (inspired by Photo 2!)
        c.save();
        c.rotate(tp.rot);

        if (st.motif === 'batik') {
          // Painted scalloped wave + dotted ring
          c.strokeStyle = st.accent;
          c.lineWidth = 2.4;
          c.beginPath();
          const lobes = 10;
          for (let i = 0; i <= 40; i++) {
            const a = (i / 40) * Math.PI * 2;
            const rr = r * (0.62 + Math.sin(a * lobes) * 0.11);
            const px = Math.cos(a) * rr, py = Math.sin(a) * rr;
            if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
          }
          c.closePath();
          c.stroke();

          c.fillStyle = st.dots;
          for (let i = 0; i < 12; i++) {
            const a = (i / 12) * Math.PI * 2;
            c.beginPath();
            c.arc(Math.cos(a) * r * 0.84, Math.sin(a) * r * 0.84, 1.7, 0, Math.PI * 2);
            c.fill();
          }
        } else if (st.motif === 'floral') {
          // Hand-painted 6-petal motif
          for (let i = 0; i < 6; i++) {
            c.save();
            c.rotate((i / 6) * Math.PI * 2);
            c.strokeStyle = st.accent;
            c.lineWidth = 2.3;
            c.beginPath();
            c.ellipse(r * 0.56, 0, r * 0.24, r * 0.13, 0, 0, Math.PI * 2);
            c.stroke();
            c.fillStyle = st.dots;
            c.beginPath();
            c.arc(r * 0.82, 0, 1.8, 0, Math.PI * 2);
            c.fill();
            c.restore();
          }
        } else if (st.motif === 'iron') {
          // Brushed steel spokes & brass rivets
          c.strokeStyle = st.accent;
          c.lineWidth = 2.6;
          for (let i = 0; i < 4; i++) {
            const a = (i / 4) * Math.PI * 2;
            c.beginPath();
            c.moveTo(Math.cos(a) * r * 0.32, Math.sin(a) * r * 0.32);
            c.lineTo(Math.cos(a) * r * 0.88, Math.sin(a) * r * 0.88);
            c.stroke();
          }
          c.fillStyle = st.dots;
          for (let i = 0; i < 8; i++) {
            const a = (i / 8) * Math.PI * 2 + 0.39;
            c.beginPath();
            c.arc(Math.cos(a) * r * 0.74, Math.sin(a) * r * 0.74, 2, 0, Math.PI * 2);
            c.fill();
          }
        } else {
          // Lathe-turned classic wood rings + subtle grain marks
          c.strokeStyle = 'rgba(58, 28, 8, 0.42)';
          c.lineWidth = 1.6;
          [0.52, 0.74, 0.88].forEach(f => {
            c.beginPath(); c.arc(0, 0, r * f, 0, Math.PI * 2); c.stroke();
          });
          c.strokeStyle = 'rgba(255, 224, 178, 0.38)';
          c.lineWidth = 2;
          c.beginPath(); c.arc(0, 0, r * 0.64, 0.2, 1.9); c.stroke();
          c.beginPath(); c.arc(0, 0, r * 0.64, Math.PI + 0.2, Math.PI + 1.9); c.stroke();
        }
        c.restore();

        // Outer crisp bevel
        c.strokeStyle = tp.isPlayer ? 'rgba(255, 248, 214, 0.75)' : st.ring;
        c.lineWidth = tp.isPlayer ? 2.0 : 1.5;
        c.beginPath();
        c.arc(0, 0, r, 0, Math.PI * 2);
        c.stroke();

        // Raised center wooden knob (kepala gasing) shifted slightly more with wobble for 3D tilt illusion!
        const kx = capX * 0.32;
        const ky = capY * 0.32;
        const kr = r * 0.32;
        c.fillStyle = 'rgba(20, 10, 4, 0.34)';
        c.beginPath();
        c.arc(kx + 2, ky + 2.5, kr * 1.05, 0, Math.PI * 2);
        c.fill();

        const kg = c.createRadialGradient(kx - kr * 0.3, ky - kr * 0.32, kr * 0.1, kx, ky, kr);
        kg.addColorStop(0, '#fff7e6');
        kg.addColorStop(0.35, st.knob);
        kg.addColorStop(1, st.ring);
        c.fillStyle = kg;
        c.beginPath();
        c.arc(kx, ky, kr, 0, Math.PI * 2);
        c.fill();

        c.restore();
      }

      function gsRender() {
        const c = gsCtx;
        c.setTransform(gsView.dpr, 0, 0, gsView.dpr, 0, 0);
        if (window.GS_ARENA_BG && window.GS_ARENA_BG.complete && window.GS_ARENA_BG.naturalWidth > 0 && !gsBgCanvas.__nanoDrawn) {
          gsBgCanvas.__nanoDrawn = true;
          gsBuildBackground();
        }
        c.drawImage(gsBgCanvas, 0, 0, gsView.w, gsView.h);

        let sx = 0, sy = 0;
        if (gs.shakeTime > 0) {
          const mag = gs.shakeAmp * (gs.shakeTime / 0.14);
          sx = (Math.random() - 0.5) * 2 * mag;
          sy = (Math.random() - 0.5) * 2 * mag;
        }

        // Draw already-fallen / ring-out tops WITHOUT impact shake so they stay completely still
        c.save();
        c.translate(gsView.cx, gsView.cy);
        c.scale(gsView.scale, gsView.scale);
        for (const tp of gs.tops) { if (tp.state === 'fallen') gsDrawTop(c, tp); }
        c.restore();

        c.save();
        c.translate(gsView.cx + sx, gsView.cy + sy);
        c.scale(gsView.scale, gsView.scale);

        // Stones
        for (const st of gs.stones) drawRiverStone(c, st);

        if (gs.mode === 'pvp') {
          c.save();
          c.strokeStyle = 'rgba(255, 240, 200, 0.22)';
          c.setLineDash([7, 7]); c.lineWidth = 2;
          c.beginPath(); c.moveTo(-(gsView.arenaR || 236) + 8, 0); c.lineTo((gsView.arenaR || 236) - 8, 0); c.stroke();
          c.restore();
          const p2 = gs.tops && gs.tops[1];
          if (gs.p2Drag && gs.p2Drag.active && p2 && p2.state === 'spinning') {
            const dLen = Math.hypot(gs.p2Drag.vec.x, gs.p2Drag.vec.y);
            if (dLen >= 14) {
              const cl = Math.min(135, dLen), pw = (cl - 14) / 121;
              const dx2 = -gs.p2Drag.vec.x / dLen, dy2 = -gs.p2Drag.vec.y / dLen;
              c.save();
              c.strokeStyle = 'rgba(255, 160, 150, 0.9)'; c.lineWidth = 3.2; c.lineCap = 'round';
              c.beginPath(); c.moveTo(p2.x, p2.y); c.lineTo(p2.x - dx2 * cl * 0.72, p2.y - dy2 * cl * 0.72); c.stroke();
              const ln = 55 + pw * 155, dtN = Math.max(4, Math.floor(ln / 18));
              for (let i = 1; i <= dtN; i++) {
                const f = i / (dtN + 1);
                c.fillStyle = `rgba(255, 190, 180, ${(1 - f * 0.55) * (0.5 + pw * 0.5)})`;
                c.beginPath(); c.arc(p2.x + dx2 * f * ln, p2.y + dy2 * f * ln, 4.2 - f * 1.6, 0, Math.PI * 2); c.fill();
              }
              c.restore();
            }
          }
        }
        // Aiming whip-slingshot arrow on player's gasing!
        if (gs.isDragging && gs.player && gs.player.state === 'spinning') {
          const dragLen = Math.hypot(gs.dragVec.x, gs.dragVec.y);
          if (dragLen >= 14) {
            const clamped = Math.min(135, dragLen);
            const pwr = (clamped - 14) / (135 - 14);
            const dirX = -gs.dragVec.x / dragLen;
            const dirY = -gs.dragVec.y / dragLen;
            const px = gs.player.x, py = gs.player.y;

            // Pull cord (like traditional tali gasing!)
            c.save();
            c.strokeStyle = 'rgba(255, 240, 200, 0.85)';
            c.lineWidth = 3.2;
            c.lineCap = 'round';
            c.beginPath();
            c.moveTo(px, py);
            c.lineTo(px - dirX * clamped * 0.72, py - dirY * clamped * 0.72);
            c.stroke();

            if (settings.aimGuide) {
              const len = 55 + pwr * 155;
              const dots = Math.max(4, Math.floor(len / 18));
              for (let i = 1; i <= dots; i++) {
                const f = i / (dots + 1);
                c.fillStyle = `rgba(255, 248, 214, ${(1 - f * 0.55) * (0.5 + pwr * 0.5)})`;
                c.beginPath();
                c.arc(px + dirX * len * f, py + dirY * len * f, 3.6 - f * 1.4, 0, Math.PI * 2);
                c.fill();
              }
              // Crisp arrowhead tip
              const tipX = px + dirX * len;
              const tipY = py + dirY * len;
              const ang = Math.atan2(dirY, dirX);
              c.fillStyle = '#ffe066';
              c.beginPath();
              c.moveTo(tipX, tipY);
              c.lineTo(tipX - Math.cos(ang - 0.5) * 12, tipY - Math.sin(ang - 0.5) * 12);
              c.lineTo(tipX - Math.cos(ang + 0.5) * 12, tipY - Math.sin(ang + 0.5) * 12);
              c.closePath();
              c.fill();
            }
            c.restore();
          }
        }

        // Draw fallen tops first, then active spinning tops on top
        for (const tp of gs.tops) { if (tp.state === 'falling') gsDrawTop(c, tp); }
        for (const tp of gs.tops) { if (tp.state === 'spinning') gsDrawTop(c, tp); }

        // Rings, particles & popups
        for (const rg of gs.rings) {
          const t0 = rg.life / rg.maxLife;
          const r = rg.r + (rg.maxR - rg.r) * (1 - Math.pow(1 - t0, 3));
          c.save();
          c.globalAlpha = Math.max(0, 1 - t0);
          c.strokeStyle = rg.color;
          c.lineWidth = 2.6 * (1 - t0 * 0.5);
          c.beginPath(); c.arc(rg.x, rg.y, r, 0, Math.PI * 2); c.stroke();
          c.restore();
        }
        for (const p of gs.particles) {
          const t0 = p.life / p.maxLife;
          c.save();
          c.globalAlpha = Math.max(0, 1 - t0);
          c.fillStyle = p.color;
          c.beginPath(); c.arc(p.x, p.y, p.r * (1 - t0 * 0.4), 0, Math.PI * 2); c.fill();
          c.restore();
        }
        for (const ft of gs.popTexts) {
          gnDrawComicPop(c, ft.x, ft.y, ft.text, ft.color || '#ffe082', ft.life / Math.max(0.01, ft.maxLife), { size: 22 });
        }
        c.restore();
      }

      function gsScreenToWorld(clientX, clientY) {
        const rect = gsCanvas.getBoundingClientRect();
        return { x: (clientX - rect.left - gsView.cx) / gsView.scale, y: (clientY - rect.top - gsView.cy) / gsView.scale };
      }

      gsCanvas.addEventListener('pointerdown', (e) => {
        sound.unlock();
        if (activeView !== 'gasing' || gs.phase !== 'playing') return;
        const wpt = gsScreenToWorld(e.clientX, e.clientY);
        if (gs.mode === 'pvp' && wpt.y < 0) {
          const p2 = gs.tops && gs.tops[1];
          if (!p2 || p2.state !== 'spinning' || !gs.p2Drag || gs.p2Drag.active || gs.p2Drag.cd > 0) return;
          e.preventDefault();
          gs.p2Drag.active = true; gs.p2Drag.pointerId = e.pointerId;
          gs.p2Drag.start = wpt; gs.p2Drag.vec = { x: 0, y: 0 }; gs.p2Drag.pwr = 0;
          if (gsCanvas.setPointerCapture) { try { gsCanvas.setPointerCapture(e.pointerId); } catch (_) {} }
          return;
        }
        if (gs.pointerId !== null) return;
        if (!gs.player || gs.player.state !== 'spinning') return;
        if (gs.dashCooldown > 0) return;

        e.preventDefault();
        gs.pointerId = e.pointerId;
        gs.isDragging = true;
        gs.dragStart = wpt;
        gs.dragVec = { x: 0, y: 0 };
        gs.power = 0;
        gs.slowMoTimer = gs.mode === 'pvp' ? 0 : 1.15;
        gsCanvas.classList.add('dragging');
        if (gsCanvas.setPointerCapture) { try { gsCanvas.setPointerCapture(e.pointerId); } catch (_) {} }
      }, { passive: false });

      gsCanvas.addEventListener('pointermove', (e) => {
        if (gs.phase !== 'playing') {
          if (gs.isDragging) { gs.isDragging = false; gs.pointerId = null; gs.power = 0; gsCanvas.classList.remove('dragging'); gsHidePowerUI(); }
          if (gs.p2Drag && gs.p2Drag.active) { gs.p2Drag.active = false; gs.p2Drag.pointerId = null; gs.p2Drag.pwr = 0; }
          return;
        }
        if (gs.mode === 'pvp' && gs.p2Drag && gs.p2Drag.active && e.pointerId === gs.p2Drag.pointerId) {
          e.preventDefault();
          const wpt = gsScreenToWorld(e.clientX, e.clientY);
          let dx = wpt.x - gs.p2Drag.start.x, dy = wpt.y - gs.p2Drag.start.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 135) { dx = (dx / dist) * 135; dy = (dy / dist) * 135; }
          gs.p2Drag.vec = { x: dx, y: dy };
          gs.p2Drag.pwr = dist < 14 ? 0 : Math.min(1, (dist - 14) / 121);
          return;
        }
        if (!gs.isDragging || e.pointerId !== gs.pointerId) return;
        e.preventDefault();
        const wpt = gsScreenToWorld(e.clientX, e.clientY);
        let dx = wpt.x - gs.dragStart.x;
        let dy = wpt.y - gs.dragStart.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 135) { dx = (dx / dist) * 135; dy = (dy / dist) * 135; }
        gs.dragVec = { x: dx, y: dy };
        if (dist >= 14) {
          gs.power = Math.min(1, (dist - 14) / (135 - 14));
          gsUpdatePowerUI(gs.power);
        } else {
          gs.power = 0;
          gsHidePowerUI();
        }
      }, { passive: false });

      function gsReleaseDrag(e, cancelled = false) {
        if (gs.mode === 'pvp' && gs.p2Drag && gs.p2Drag.active && e.pointerId === gs.p2Drag.pointerId) {
          e.preventDefault();
          const dx = gs.p2Drag.vec.x, dy = gs.p2Drag.vec.y, dist = Math.hypot(dx, dy), pwr = gs.p2Drag.pwr;
          gs.p2Drag.active = false; gs.p2Drag.pointerId = null; gs.p2Drag.pwr = 0;
          const p2 = gs.tops && gs.tops[1];
          if (!cancelled && gs.phase === 'playing' && dist >= 14 && pwr > 0.02 && p2 && p2.state === 'spinning') {
            const dashSpd = 165 + pwr * 395;
            p2.vx = (-dx / dist) * dashSpd; p2.vy = (-dy / dist) * dashSpd;
            p2.dashTimer = 0.34; p2.spin = Math.min(p2.maxSpin, p2.spin + 0.65 * pwr);
            gs.p2Drag.cd = 0.42; sound.playGasingWhip(pwr);
          }
          return;
        }
        if (!gs.isDragging || e.pointerId !== gs.pointerId) return;
        e.preventDefault();
        const dx = gs.dragVec.x, dy = gs.dragVec.y;
        const dist = Math.hypot(dx, dy);
        const pwr = gs.power;

        gs.isDragging = false;
        gs.pointerId = null;
        gs.power = 0;
        gsCanvas.classList.remove('dragging');
        gsHidePowerUI();

        if (!cancelled && gs.phase === 'playing' && dist >= 14 && pwr > 0.02 && gs.player && gs.player.state === 'spinning') {
          const dirX = -dx / dist;
          const dirY = -dy / dist;
          const dashSpd = (165 + pwr * 395) * gs.player.dashBonus;
          gs.player.vx = dirX * dashSpd;
          gs.player.vy = dirY * dashSpd;
          gs.player.dashTimer = 0.34;
          // Whipping string gives a small capped spin boost (cannot out-regen passive decay)
          gs.player.spin = Math.min(gs.player.maxSpin, gs.player.spin + 0.65 * pwr);
          gs.dashCooldown = 0.42;

          document.getElementById('gs-hint-pill').classList.add('fade');
          sound.playGasingWhip(pwr);
          gsSpawnDust(gs.player.x - dirX * 14, gs.player.y - dirY * 14, 7, '#f2d9b1', 0.85);
        }
      }

      gsCanvas.addEventListener('pointerup', (e) => gsReleaseDrag(e, false), { passive: false });
      gsCanvas.addEventListener('pointercancel', (e) => gsReleaseDrag(e, true), { passive: false });

      // Gasing Menu & Overlay Event Listeners
      document.getElementById('btn-gsm-back').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); showView('hub'); });
      document.getElementById('btn-gsm-settings').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); openSettings('gasingMenu'); });
      document.getElementById('btn-gsm-continue').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startGasingMatch('level', meta.gsLevels.highestUnlocked); });
      document.getElementById('btn-gs-daily').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startGasingMatch('daily', 1); });
      document.getElementById('btn-gs-endless').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startGasingMatch('endless', 1); });

      document.getElementById('btn-gs-pause').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); openPauseMenu(); });
      document.getElementById('btn-gs-menu').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); openPauseMenu(); });
      document.getElementById('btn-gs-restart').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startGasingMatch(gs.mode, gs.level); });

      document.getElementById('btn-gs-intro-ok').addEventListener('click', () => {
        sound.unlock(); sound.playUiTap();
        settings.seenGsTutorial = true;
        saveSettings();
        document.getElementById('overlay-gs-intro').classList.add('hidden');
        gs.phase = 'playing';
      });

      document.getElementById('btn-gs-end-next').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startGasingMatch('level', gs.level + 1); });
      document.getElementById('btn-gs-end-replay').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startGasingMatch(gs.mode, gs.level); });
      document.getElementById('btn-gs-end-levels').addEventListener('click', () => {
        sound.unlock(); sound.playUiTap();
        closeOverlays();
        gsActiveChapter = Math.floor((gs.level - 1) / 10);
        showView('gasingMenu');
      });
      document.getElementById('btn-gs-end-quit').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); closeOverlays(); showView('hub'); });

      window.addEventListener('resize', gsResize);
      window.addEventListener('orientationchange', () => setTimeout(gsResize, 120));


      
      Object.assign(window, { gs, gsView, gsRender, gsResize, gsUpdate, renderGasingMenu, startGasingMatch });
      if (window._gnMarkGameReady) window._gnMarkGameReady('gasing');
})();

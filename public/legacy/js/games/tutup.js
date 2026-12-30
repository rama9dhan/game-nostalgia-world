(() => {
  'use strict';
/* =====================================================================
         9M. TUTUP LINGKARAN ENGINE (3-Disc Pixel-Mask Coverage + Textured Circles!)
         ===================================================================== */

      const TT_CHAPTERS = [
        { id: 0, nameId: 'Lingkaran Klasik (1–10)', nameEn: 'Classic Circles (1–10)', start: 1, end: 10 },
        { id: 1, nameId: 'Lingkaran Foil (11–20)', nameEn: 'Foil Starbursts (11–20)', start: 11, end: 20 },
        { id: 2, nameId: 'Papan Licin (21–30)', nameEn: 'Slick Board (21–30)', start: 21, end: 30 },
        { id: 3, nameId: 'Lingkaran Putar (31–40)', nameEn: 'Spinning Circles (31–40)', start: 31, end: 40 },
        { id: 4, nameId: 'Master Pasar Malam (41–50)', nameEn: 'Night Market Master (41–50)', start: 41, end: 50 }
      ];

      // 10 distinct Pasar Malam circle colors & foil textures (inspired by real Indonesian night-market mats)
      const TT_CIRCLE_STYLES = [
        { id: 'merah-klasik',   baseA: '#ef4444', baseB: '#b91c1c', tex: 'felt',      rayCol: '#fca5a5', ringCol: '#fef08a', rays: 0 },
        { id: 'emas-ungu',      baseA: '#fde047', baseB: '#eab308', tex: 'starburst', rayCol: '#d946ef', ringCol: '#a21caf', rays: 10 },
        { id: 'pink-biru',      baseA: '#f472b6', baseB: '#db2777', tex: 'starburst', rayCol: '#3b82f6', ringCol: '#1d4ed8', rays: 10 },
        { id: 'jingga-toska',   baseA: '#fb923c', baseB: '#ea580c', tex: 'starburst', rayCol: '#06b6d4', ringCol: '#0e7490', rays: 12 },
        { id: 'delima-cincin',  baseA: '#e11d48', baseB: '#9f1239', tex: 'bullseye',  rayCol: '#fde047', ringCol: '#fef3c7', rays: 0 },
        { id: 'ungu-glitter',   baseA: '#8b5cf6', baseB: '#5b21b6', tex: 'glitter',   rayCol: '#fde047', ringCol: '#f5d0fe', rays: 8 },
        { id: 'zamrud-kuning',  baseA: '#10b981', baseB: '#047857', tex: 'starburst', rayCol: '#facc15', ringCol: '#fef08a', rays: 10 },
        { id: 'safir-prisma',   baseA: '#38bdf8', baseB: '#1d4ed8', tex: 'prism',     rayCol: '#f43f5e', ringCol: '#bae6fd', rays: 12 },
        { id: 'marun-koin',     baseA: '#be123c', baseB: '#881337', tex: 'dotted',    rayCol: '#fbbf24', ringCol: '#fde68a', rays: 0 },
        { id: 'pelangi-pasar',  baseA: '#f59e0b', baseB: '#dc2626', tex: 'starburst', rayCol: '#ec4899', ringCol: '#fef9c3', rays: 14 }
      ];

      window.ttActiveChapter = window.ttActiveChapter || 0;

      function buildTutupLevelSpec(lvl) { return applyDifficultyToSpec(_raw_buildTutupLevelSpec(lvl)); }
      function _raw_buildTutupLevelSpec(lvl) {
        const n = Math.max(1, Math.min(TT_TOTAL_LEVELS, lvl));
        const chap = Math.floor((n - 1) / 10);
        const within = (n - 1) % 10;

        // Strictly circular target on ALL 50 levels ("Tutup Lingkaran") with 3 discs!
        // Minimum theoretical radius for 3 discs to cover targetR=74 is 74 * sqrt(3)/2 = 64.09.
        // discR scales smoothly from 76.0 (Lvl 1) to 69.5 (Lvl 50) so all 50 levels are 100% solvable & fair!
        const targetR = 74;
        const discR = Math.max(69.5, 76.0 - chap * 1.25 - within * 0.12);
        const maxDiscs = 3;
        const slipAmp = n < 11 ? 1.8 : (n < 21 ? 3.2 : Math.min(6.8, 4.0 + chap * 0.7));
        const rotSpeed = n >= 31 ? (0.34 + (n - 31) * 0.018) * (n % 2 === 0 ? -1 : 1) : 0;
        const swayAmp = n >= 41 ? Math.min(14, 6 + (n - 41) * 0.9) : 0;
        const timeSec = Math.max(30, Math.round(55 - (n - 1) * 0.45));
        const styleIdx = (n - 1) % TT_CIRCLE_STYLES.length;
        const phaseAngle = ((n - 1) * 0.65) % (Math.PI * 2);

        return {
          level: n,
          shape: 'circle',
          targetR,
          discR,
          maxDiscs,
          slipAmp,
          rotSpeed,
          swayAmp,
          timeSec,
          styleIdx,
          phaseAngle
        };
      }

      const ttCanvas = document.getElementById('tutup-canvas');
      const ttCtx = ttCanvas.getContext('2d', { alpha: false });
      const ttMaskCanvas = document.createElement('canvas');
      ttMaskCanvas.width = 240;
      ttMaskCanvas.height = 240;
      const ttMaskCtx = ttMaskCanvas.getContext('2d', { willReadFrequently: true });
      const ttView = { w: 360, h: 640, dpr: 1, cx: 180, cy: 290, scale: 1, trayY: 495 };

      const tt = {
        mode: 'level', // 'level' | 'daily' | 'endless'
        level: 1,
        spec: null,
        phase: 'playing', // 'playing' | 'checking' | 'paused' | 'ended'
        phaseBeforePause: 'playing',
        discsLeft: 3,
        extraDiscBought: false,
        lives: 3,
        clearedEndless: 0,
        placed: [],     // { x, y, r, animT } in local circle coords around (0,0)
        coverage: 0,    // 0..100 exact pixel percentage
        totalTargetPixels: 1,
        remPixels: 1,
        checkTimer: 0,
        gapFlash: 0,
        time: 0,
        boardOffX: 0,
        circleRot: 0,

        pointerId: null,
        dragging: false,
        hoverX: 0,
        hoverY: 0,
        prevHoverX: 0,
        prevHoverY: 0,
        dragSpeed: 0,
        particles: [],
        popTexts: []
      };

      function ttResize() {
        const w = Math.max(1, window.innerWidth);
        const h = Math.max(1, window.innerHeight);
        const dpr = getTargetDpr();
        ttView.w = w;
        ttView.h = h;
        ttView.dpr = dpr;
        ttCanvas.width = Math.round(w * dpr);
        ttCanvas.height = Math.round(h * dpr);
        const sb = gnSafeBounds('view-tutup', { minTop: 94, minBot: 54 });
        ttView.cx = w * 0.5;
        ttView.scale = Math.min(w / 390, h / 690);
        // Leave generous vertical space below trayY for the lower `+1 KEPING 6★` button & bottom hint pill!
        ttView.trayY = Math.min(h - sb.bot - 66, h * 0.76);
        ttView.cy = Math.max(sb.top + 146 * ttView.scale + 8, sb.top + (ttView.trayY - sb.top) * 0.46);
      }

      function renderTutupMenu() {
        document.getElementById('tt-bank-stars').textContent = String(getAvailableStars());
        document.getElementById('ttm-progress-title').textContent = `Level ${meta.ttLevels.highestUnlocked} / ${TT_TOTAL_LEVELS}`;
        document.getElementById('ttm-progress-stars').textContent = t('starsProgress')(getTutupLevelStars(), TT_TOTAL_LEVELS * 3);
        document.getElementById('btn-ttm-continue').textContent = t('continueLvl')(meta.ttLevels.highestUnlocked);

        const done = isDailyDone('tutup');
        const db = document.getElementById('tt-daily-badge');
        db.textContent = done ? t('dailyDone') : '+3 ★';
        db.classList.toggle('done', done);
        document.getElementById('tt-daily-sub').textContent = getTodayKey();

        document.getElementById('tt-endless-badge').textContent = `Best ${meta.ttEndless.bestCleared}`;
        document.getElementById('tt-endless-sub').textContent =
          settings.lang === 'en' ? `3 lives • +1★ per 3 circles` : `3 nyawa • +1★ tiap 3 lingkaran`;

        renderShopDots('ttm-disc-dots', TT_DISCS, 'disc', settings.ttDiscId, 'ttDiscId', 'ttm-disc-name', renderTutupMenu);

        const tabsEl = document.getElementById('tt-chapter-tabs');
        tabsEl.innerHTML = '';
        TT_CHAPTERS.forEach(ch => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `chapter-tab${ttActiveChapter === ch.id ? ' active' : ''}`;
          btn.textContent = settings.lang === 'en' ? ch.nameEn : ch.nameId;
          btn.addEventListener('click', () => { sound.unlock(); sound.playUiTap(); ttActiveChapter = ch.id; renderTutupMenu(); });
          tabsEl.appendChild(btn);
        });

        const ch = TT_CHAPTERS[ttActiveChapter] || TT_CHAPTERS[0];
        const grid = document.getElementById('tt-level-grid');
        grid.innerHTML = '';
        for (let lvl = ch.start; lvl <= ch.end; lvl++) {
          const unlocked = !!settings.unlockAll || (lvl <= meta.ttLevels.highestUnlocked);
          const earned = Number(meta.ttLevels.stars[String(lvl)]) || 0;
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `lvl-btn${unlocked ? '' : ' locked'}${lvl === meta.ttLevels.highestUnlocked ? ' current' : ''}`;
          if (unlocked) {
            const starsHtml = [1, 2, 3].map(n => `<span class="${n <= earned ? 'on' : ''}">★</span>`).join('');
            btn.innerHTML = `<span class="lvl-num">${lvl}</span><span class="lvl-stars">${starsHtml}</span>`;
            btn.addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startTutupMatch('level', lvl); });
          } else {
            btn.innerHTML = `<span class="lvl-num">${lvl}</span><span class="lvl-lock"><svg class="ui-ico" style="width:12px;height:12px;" viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"></rect><path d="M8 11V7a4 4 0 0 1 8 0v4"></path></svg></span>`;
            btn.addEventListener('click', () => showToast(settings.lang === 'en' ? `Clear Level ${lvl - 1} to unlock!` : `Kelarin Level ${lvl - 1} dulu ya!`, 1500));
          }
          grid.appendChild(btn);
        }
      }

      // Draw Target Circle Path in local coords (centered at 0,0)
      function ttPathTargetCircle(c, R) {
        c.beginPath();
        c.arc(0, 0, R, 0, Math.PI * 2);
      }

      // Draw Rich Textured & Colored Pasar Malam Target Circle!
      function ttDrawTargetCircle(c, spec, rotAngle) {
        const R = spec.targetR;
        const st = TT_CIRCLE_STYLES[spec.styleIdx % TT_CIRCLE_STYLES.length] || TT_CIRCLE_STYLES[0];

        c.save();
        ttPathTargetCircle(c, R);
        c.clip();

        // Base radial gradient fill
        const bg = c.createRadialGradient(-R * 0.25, -R * 0.28, R * 0.08, 0, 0, R);
        bg.addColorStop(0, st.baseA);
        bg.addColorStop(1, st.baseB);
        c.fillStyle = bg;
        c.fillRect(-R - 2, -R - 2, (R + 2) * 2, (R + 2) * 2);

        c.save();
        c.rotate(rotAngle);

        if (st.tex === 'starburst' && st.rays > 0) {
          // Authentic Indonesian Pasar Malam shiny foil starburst pattern!
          const pts = st.rays * 2;
          c.fillStyle = st.rayCol;
          c.beginPath();
          for (let i = 0; i < pts; i++) {
            const a = (i / pts) * Math.PI * 2;
            const rad = (i % 2 === 0) ? R * 0.94 : R * 0.48;
            const px = Math.cos(a) * rad, py = Math.sin(a) * rad;
            if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
          }
          c.closePath();
          c.fill();
          c.strokeStyle = st.ringCol;
          c.lineWidth = 1.6;
          c.stroke();
        } else if (st.tex === 'bullseye') {
          c.strokeStyle = st.rayCol;
          c.lineWidth = 5;
          c.beginPath(); c.arc(0, 0, R * 0.68, 0, Math.PI * 2); c.stroke();
          c.fillStyle = st.ringCol;
          c.beginPath(); c.arc(0, 0, R * 0.34, 0, Math.PI * 2); c.fill();
        } else if (st.tex === 'prism' && st.rays > 0) {
          for (let i = 0; i < st.rays; i += 2) {
            const a0 = (i / st.rays) * Math.PI * 2;
            const a1 = ((i + 1) / st.rays) * Math.PI * 2;
            c.fillStyle = st.rayCol;
            c.globalAlpha = 0.72;
            c.beginPath();
            c.moveTo(0, 0);
            c.arc(0, 0, R, a0, a1);
            c.closePath();
            c.fill();
          }
          c.globalAlpha = 1;
          c.fillStyle = st.ringCol;
          c.beginPath(); c.arc(0, 0, R * 0.28, 0, Math.PI * 2); c.fill();
        } else if (st.tex === 'glitter') {
          c.fillStyle = st.rayCol;
          for (let i = 0; i < 28; i++) {
            const a = i * 2.39996;
            const rr = Math.sqrt((i + 0.5) / 28) * (R * 0.86);
            c.beginPath();
            c.arc(Math.cos(a) * rr, Math.sin(a) * rr, (i % 3 === 0 ? 3.2 : 2.0), 0, Math.PI * 2);
            c.fill();
          }
        } else if (st.tex === 'dotted') {
          c.fillStyle = st.rayCol;
          for (let k = 0; k < 16; k++) {
            const a = (k / 16) * Math.PI * 2;
            c.beginPath(); c.arc(Math.cos(a) * (R * 0.72), Math.sin(a) * (R * 0.72), 3.2, 0, Math.PI * 2); c.fill();
          }
          c.strokeStyle = st.ringCol;
          c.lineWidth = 2.5;
          c.beginPath(); c.arc(0, 0, R * 0.42, 0, Math.PI * 2); c.stroke();
        } else {
          // Classic matte felt paper grain texture
          c.strokeStyle = 'rgba(255, 255, 255, 0.14)';
          c.lineWidth = 1.2;
          for (let y = -R; y <= R; y += 7) {
            c.beginPath(); c.moveTo(-R, y); c.lineTo(R, y); c.stroke();
          }
        }
        c.restore();

        // Diagonal glossy foil sheen across the circle
        const sheen = c.createLinearGradient(-R, -R, R, R);
        sheen.addColorStop(0, 'rgba(255, 255, 255, 0.28)');
        sheen.addColorStop(0.45, 'rgba(255, 255, 255, 0.04)');
        sheen.addColorStop(0.55, 'rgba(255, 255, 255, 0.22)');
        sheen.addColorStop(1, 'rgba(0, 0, 0, 0.14)');
        c.fillStyle = sheen;
        c.fillRect(-R - 2, -R - 2, (R + 2) * 2, (R + 2) * 2);

        // If discs ran out with <100% coverage, pulse a bright red/gold warning overlay
        if (tt.gapFlash > 0 && Math.floor(tt.time * 10) % 2 === 0) {
          c.fillStyle = 'rgba(239, 68, 68, 0.65)';
          c.fillRect(-R - 2, -R - 2, (R + 2) * 2, (R + 2) * 2);
        }

        c.restore();

        // Crisp outer rim ring of the target circle
        c.strokeStyle = tt.gapFlash > 0 ? '#fde047' : 'rgba(59, 28, 12, 0.55)';
        c.lineWidth = tt.gapFlash > 0 ? 3.2 : 2.2;
        ttPathTargetCircle(c, R);
        c.stroke();
      }

      // Exact pixel coverage computation using offscreen 240x240 mask canvas!
      function ttComputeCoverage() {
        const mc = ttMaskCtx;
        const sz = 240;
        const mScale = 1.05;
        mc.clearRect(0, 0, sz, sz);
        mc.save();
        mc.translate(sz * 0.5, sz * 0.5);
        mc.scale(mScale, mScale);
        mc.fillStyle = '#ff0000';
        ttPathTargetCircle(mc, tt.spec.targetR);
        mc.fill();
        mc.restore();

        const baseData = mc.getImageData(0, 0, sz, sz).data;
        let totalPx = 0;
        for (let i = 3; i < baseData.length; i += 4) if (baseData[i] > 60) totalPx++;
        tt.totalTargetPixels = Math.max(1, totalPx);

        // Subtract placed discs with -1.35px strict rim margin so NO uncovered sliver ever slips past!
        mc.save();
        mc.globalCompositeOperation = 'destination-out';
        mc.translate(sz * 0.5, sz * 0.5);
        mc.scale(mScale, mScale);
        mc.fillStyle = '#000000';
        for (const d of tt.placed) {
          mc.beginPath();
          mc.arc(d.x, d.y, Math.max(1, d.r - 1.35), 0, Math.PI * 2);
          mc.fill();
        }
        mc.restore();

        const remData = mc.getImageData(0, 0, sz, sz).data;
        let remPx = 0;
        for (let i = 3; i < remData.length; i += 4) if (remData[i] > 60) remPx++;

        tt.remPixels = remPx;
        if (remPx === 0) {
          tt.coverage = 100;
        } else {
          const pct = ((tt.totalTargetPixels - remPx) / tt.totalTargetPixels) * 100;
          tt.coverage = Math.max(0, Math.min(99.9, pct));
        }
        return tt.coverage;
      }

      function ttUpdateHud(bumpCov = false) {
        const dEl = document.getElementById('tt-discs-val');
        const cEl = document.getElementById('tt-cov-val');
        if (tt._lastDiscHud !== tt.discsLeft) {
          tt._lastDiscHud = tt.discsLeft;
          dEl.textContent = String(tt.discsLeft);
        }
        dEl.classList.toggle('low', tt.discsLeft <= 1);
        const disp = (tt.remPixels === 0 && tt.placed.length > 0) ? 100 : Math.min(99, Math.floor(tt.coverage));
        cEl.textContent = `${disp}%`;
        if (bumpCov) { cEl.classList.remove('bump'); void cEl.offsetWidth; cEl.classList.add('bump'); }
      }

      function ttSetupBoard(spec) {
        tt.spec = spec;
        tt.discsLeft = spec.maxDiscs;
        tt.extraDiscBought = false;
        if (typeof updateTutupExtraBtn === 'function') updateTutupExtraBtn();
        tt.placed = [];
        tt.coverage = 0;
        tt.boardOffX = 0;
        tt.circleRot = spec.phaseAngle || 0;
        tt.timeSec = (tt.mode === 'level' || tt.mode === 'daily') ? (spec.timeSec || 45) : 0;
        tt.timeLeft = tt.timeSec;
        tt.lastWholeSec = Math.ceil(tt.timeLeft);
        tt.timedOut = false;
        if (tt.timeSec > 0) gnTimerShow(tt.timeLeft, 10); else gnTimerHide();
        tt.checkTimer = 0;
        tt.gapFlash = 0;
        tt.phase = 'playing';
        tt.dragging = false;
        tt.pointerId = null;
        tt._lastDiscHud = null;
        ttComputeCoverage();
        ttUpdateHud(false);
      }

      function startTutupMatch(mode = 'level', lvl = 1) {
        closeOverlays();
        tt.mode = mode;
        tt.lives = 3;
        tt.clearedEndless = 0;
        tt.particles = [];
        tt.popTexts = [];

        let spec;
        if (mode === 'daily') {
          const dLvl = 12 + (getDailySeed(181) % 34);
          tt.level = dLvl;
          spec = buildTutupLevelSpec(dLvl);
          document.getElementById('tt-hud-tag').textContent = 'DAILY';
        } else if (mode === 'endless') {
          tt.level = 1;
          spec = buildTutupLevelSpec(3);
          document.getElementById('tt-hud-tag').textContent = '♥ 3';
        } else {
          tt.level = Math.max(1, Math.min(TT_TOTAL_LEVELS, lvl));
          spec = buildTutupLevelSpec(tt.level);
          document.getElementById('tt-hud-tag').textContent = `LVL ${tt.level}`;
        }

        const dDef = TT_DISCS.find(d => d.id === settings.ttDiscId) || TT_DISCS[0];
        document.getElementById('tt-hud-dot').style.background = dDef.dotBg;
        document.getElementById('tt-hint-pill').classList.remove('fade');

        showView('tutup');
        ttResize();
        ttSetupBoard(spec);

        if (typeof gnCoachMaybeStart === 'function') gnCoachMaybeStart('tutup');
      }

      function ttSpawnPop(x, y, text, color = '#ffe082') {
        tt.popTexts.push({ x, y, vy: -44, text, color, life: 0, maxLife: 1.0 });
      }
      function ttSpawnBurst(x, y, col, count = 16) {
        for (let i = 0; i < count; i++) {
          const a = Math.random() * Math.PI * 2;
          const spd = 45 + Math.random() * 145;
          tt.particles.push({ x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, r: 2.4 + Math.random() * 3.4, color: col, life: 0, maxLife: 0.45 + Math.random() * 0.25 });
        }
      }

      function ttFinishMatch(isWin) {
        tt.phase = 'ended';
        tt.dragging = false; tt.pointerId = null;
        const nextBtn = document.getElementById('btn-tt-end-next');
        nextBtn.style.display = 'none';
        const dispCov = tt.remPixels === 0 ? 100 : Math.min(99.9, Math.floor(tt.coverage * 10) / 10);

        if (tt.mode === 'endless') {
          if (tt.clearedEndless > meta.ttEndless.bestCleared) meta.ttEndless.bestCleared = tt.clearedEndless;
          saveMeta();
          document.getElementById('tt-end-badge').textContent = 'Endless Tutup';
          document.getElementById('tt-end-title').textContent = settings.lang === 'en' ? 'RUN OVER!' : 'SELESAI!';
          document.getElementById('tt-end-stars').innerHTML = `<span class="on">★</span>`;
          document.getElementById('tt-end-sub').textContent = t('ttEndlessSub')(tt.clearedEndless);
          document.getElementById('tt-end-cov').textContent = `${tt.clearedEndless}`;
          document.getElementById('tt-end-discs').textContent = `${meta.ttEndless.bestCleared}`;
        } else {
          gnTimerHide();
          const partial = !isWin && tt.mode === 'level' && tt.coverage >= 65;
          if (partial) isWin = true;
          let earned = 0;
          if (isWin) {
            if (tt.mode === 'daily') {
              earned = 3;
              claimDailyBonus('tutup');
            } else {
              if (partial) earned = 1;
              else {
                const tf = tt.timeSec > 0 ? (tt.timeLeft / tt.timeSec) : 0;
                earned = (!tt.extraDiscBought && tf >= 0.22) ? 3 : ((!tt.extraDiscBought || tf >= 0.12) ? 2 : 1);
              }
              const prev = Number(meta.ttLevels.stars[String(tt.level)]) || 0;
              if (earned > prev) meta.ttLevels.stars[String(tt.level)] = earned;
              if (tt.level >= meta.ttLevels.highestUnlocked && tt.level < TT_TOTAL_LEVELS) {
                meta.ttLevels.highestUnlocked = tt.level + 1;
              }
              saveMeta();
              if (tt.level < TT_TOTAL_LEVELS) {
                nextBtn.style.display = '';
                nextBtn.textContent = `${t('nextLevel')} (${tt.level + 1})`;
              }
            }
          }
          const remStr = Math.max(0.1, (100 - dispCov)).toFixed(1);
          document.getElementById('tt-end-badge').textContent = tt.mode === 'daily' ? `${t('dailyTitle')} • ${getTodayKey()}` : `Level ${tt.level}`;
          document.getElementById('tt-end-title').textContent = partial
            ? (settings.lang === 'en' ? 'NICE COVER!' : 'LUMAYAN! LULUS')
            : (isWin ? (settings.lang === 'en' ? '100% COVERED!' : 'TERTUTUP 100%!') : (tt.timedOut ? (settings.lang === 'en' ? "TIME'S UP!" : 'WAKTU HABIS!') : (settings.lang === 'en' ? 'CIRCLE STILL SHOWING!' : 'MASIH KELIHATAN!')));
          document.getElementById('tt-end-stars').innerHTML = [1, 2, 3].map(n => `<span class="${n <= earned ? 'on' : ''}">★</span>`).join('');
          document.getElementById('tt-end-sub').textContent = partial
            ? (settings.lang === 'en' ? `Level cleared! You covered ${dispCov}% of the circle. Cover 100% for 3 stars!` : `Level lulus! Kamu menutupi ${dispCov}% lingkaran. Tutup 100% buat 3 bintang!`)
            : (isWin ? t('ttWinSub') : t('ttLoseSub')(remStr));
          document.getElementById('tt-end-cov').textContent = `${dispCov}%`;
          document.getElementById('tt-end-discs').textContent = String(tt.discsLeft);
        }
        window.gnReportWin?.('tutup',!!(isWin)); sound.playEnd(isWin);
        document.getElementById('overlay-tt-end').classList.remove('hidden');
      }

      function ttDropDisc(localX, localY, dropSpeed = 0.8) {
        const dDef = TT_DISCS.find(d => d.id === settings.ttDiscId) || TT_DISCS[0];
        const drift = (tt.spec.slipAmp / dDef.grip);
        const ang = Math.random() * Math.PI * 2;
        const mag = Math.random() * drift;
        const fx = Math.max(-135, Math.min(135, localX + Math.cos(ang) * mag));
        const fy = Math.max(-135, Math.min(135, localY + Math.sin(ang) * mag));

        const speedNorm = Math.max(0.38, Math.min(1.35, dropSpeed));
        tt.placed.push({ x: fx, y: fy, r: tt.spec.discR, animT: 0 });
        tt.discsLeft -= 1;
        sound.playTinCoinBounce(speedNorm, false);
        setTimeout(() => sound.playTinCoinBounce(speedNorm * 0.72, true), Math.round(78 + (1.35 - speedNorm) * 48));
        doVibrate(speedNorm > 0.95 ? [14, 24, 8] : [8, 28, 5]);
        document.getElementById('tt-hint-pill').classList.add('fade');

        const cov = ttComputeCoverage();
        ttUpdateHud(true);

        if (tt.remPixels === 0) {
          tt.phase = 'checking';
          tt.checkTimer = 0.85;
          ttSpawnBurst(ttView.cx + tt.boardOffX, ttView.cy, '#ffe066', 24);
          ttSpawnPop(ttView.cx + tt.boardOffX, ttView.cy - 20, 'TERTUTUP 100%! ★', '#ffe066');
          sound.playPrizeWin();
        } else if (tt.discsLeft <= 0) {
          if (typeof updateTutupExtraBtn === 'function') updateTutupExtraBtn();
          tt.phase = 'checking';
          tt.checkTimer = 1.15;
          tt.gapFlash = 1.0;
          const rem = Math.max(0.1, (100 - cov)).toFixed(1);
          ttSpawnPop(ttView.cx + tt.boardOffX, ttView.cy - 20, `MASIH ADA ${rem}% TERBUKA!`, '#ff8c7a');
          sound.playBombBuzz();
        }
      }

      function ttUpdate(dt) {
        if (tt.phase === 'paused' || tt.phase === 'ended') {
          if (tt.dragging) { tt.dragging = false; tt.pointerId = null; }
          return;
        }
        tt.time += dt;
        if (tt.spec) {
          if (tt.spec.rotSpeed) tt.circleRot += tt.spec.rotSpeed * dt;
          if (tt.spec.swayAmp > 0) {
            if (tt.phase === 'playing') {
              tt.boardOffX = Math.sin(tt.time * 1.45) * tt.spec.swayAmp * ttView.scale;
            }
          } else {
            tt.boardOffX = 0;
          }
        }
        if (tt.timeSec > 0 && tt.phase === 'playing') {
          tt.timeLeft -= dt;
          const nw = gnTickBeep(tt.lastWholeSec, tt.timeLeft);
          if (nw !== tt.lastWholeSec) { tt.lastWholeSec = nw; gnTimerShow(tt.timeLeft, 10); }
          if (tt.timeLeft <= 0) {
            tt.timeLeft = 0; tt.timedOut = true; gnTimerShow(0, 10);
            ttFinishMatch(tt.remPixels === 0);
            return;
          }
        }
        for (const d of tt.placed) {
          if (d.animT < 1) d.animT = Math.min(1, d.animT + dt * 7);
        }

        if (tt.phase === 'checking') {
          tt.checkTimer -= dt;
          if (tt.checkTimer <= 0) {
            const win = tt.remPixels === 0;
            if (tt.mode === 'endless') {
              if (win) {
                tt.clearedEndless += 1;
                if (tt.clearedEndless % 3 === 0) { meta.bonusStars += 1; saveMeta(); showToast(`3 Lingkaran Tertutup! +1 ★ Bonus!`, 2100); }
                const nextSpec = buildTutupLevelSpec(Math.min(TT_TOTAL_LEVELS, 3 + tt.clearedEndless * 3));
                ttSetupBoard(nextSpec);
              } else {
                tt.lives -= 1;
                document.getElementById('tt-hud-tag').textContent = `♥ ${tt.lives}`;
                if (tt.lives <= 0) ttFinishMatch(false);
                else ttSetupBoard(tt.spec);
              }
            } else {
              ttFinishMatch(win);
            }
          }
        }

        for (let i = tt.particles.length - 1; i >= 0; i--) {
          const p = tt.particles[i];
          p.life += dt;
          if (p.life >= p.maxLife) { tt.particles.splice(i, 1); continue; }
          p.x += p.vx * dt; p.y += p.vy * dt;
        }
        for (let i = tt.popTexts.length - 1; i >= 0; i--) {
          const ft = tt.popTexts[i];
          ft.life += dt;
          if (ft.life >= ft.maxLife) { tt.popTexts.splice(i, 1); continue; }
          ft.y += ft.vy * dt; ft.vy *= Math.pow(0.95, dt * 60);
        }
      }

      function ttDrawDisc(c, x, y, r, def, alpha = 1, lift = 1) {
        c.save();
        c.globalAlpha = alpha;
        c.translate(x, y);
        const rr = r * lift;
        c.fillStyle = 'rgba(15, 8, 4, 0.36)';
        c.beginPath(); c.arc(2 * lift, 3.5 * lift, rr, 0, Math.PI * 2); c.fill();

        const g = c.createRadialGradient(-rr * 0.28, -rr * 0.3, rr * 0.1, 0, 0, rr);
        g.addColorStop(0, def.hi);
        g.addColorStop(0.65, def.col);
        g.addColorStop(1, def.rim);
        c.fillStyle = g;
        c.beginPath(); c.arc(0, 0, rr, 0, Math.PI * 2); c.fill();

        c.strokeStyle = def.rim;
        c.lineWidth = 2.2;
        c.stroke();

        // Concentric metallic lathe ring
        c.strokeStyle = 'rgba(255,255,255,0.42)';
        c.lineWidth = 1.2;
        c.beginPath(); c.arc(0, 0, rr * 0.72, 0, Math.PI * 2); c.stroke();
        c.restore();
      }

      function ttRender() {
        const c = ttCtx;
        const w = ttView.w;
        const h = ttView.h;
        c.setTransform(ttView.dpr, 0, 0, ttView.dpr, 0, 0);

        const ttBgId = typeof gnGetActiveBgId === 'function' ? gnGetActiveBgId('tutup') : 'arcade';
        if (ttBgId !== 'arcade' && typeof gnDrawIndonesianBg === 'function') {
          gnDrawIndonesianBg(c, w, h, ttBgId, tt.time);
        } else {
          if (!(window.GN_NB && window.GN_NB.drawCover(c, 'tt_bg', w, h, 1))) {
            c.fillStyle = '#2b1a10';
            c.fillRect(0, 0, w, h);
          }
        }

        // Board mat frame around center target circle
        const s = ttView.scale;
        const bcx = ttView.cx + tt.boardOffX;
        const bcy = ttView.cy;
        const matR = 146 * s;
        c.fillStyle = '#f5e7c8';
        c.beginPath(); c.arc(bcx, bcy, matR, 0, Math.PI * 2); c.fill();
        c.strokeStyle = '#3d200c'; c.lineWidth = 6 * s; c.stroke();
        c.strokeStyle = '#d99a52'; c.lineWidth = 2 * s;
        c.beginPath(); c.arc(bcx, bcy, matR - 8 * s, 0, Math.PI * 2); c.stroke();

        // Draw Colored & Textured Target Circle!
        c.save();
        c.translate(bcx, bcy);
        c.scale(s, s);
        ttDrawTargetCircle(c, tt.spec, tt.circleRot);

        // Draw All Placed Discs!
        const dDef = TT_DISCS.find(d => d.id === settings.ttDiscId) || TT_DISCS[0];
        for (const d of tt.placed) {
          const dropScale = 1 + (1 - d.animT) * 0.22;
          ttDrawDisc(c, d.x, d.y, d.r, dDef, 1, dropScale);
        }

        // Draw Currently Dragged Disc (floating cleanly above finger!)
        if (tt.dragging && tt.discsLeft > 0) {
          const hLoc = ttScreenToBoardLocal(tt.hoverX, tt.hoverY);
          c.strokeStyle = 'rgba(255, 224, 102, 0.85)';
          c.lineWidth = 2.4;
          c.setLineDash([5, 4]);
          c.beginPath(); c.arc(hLoc.x, hLoc.y, tt.spec.discR, 0, Math.PI * 2); c.stroke();
          c.setLineDash([]);
          ttDrawDisc(c, hLoc.x, hLoc.y, tt.spec.discR, dDef, 0.86, 1.08);
        }
        c.restore();

        // Bottom Disc Tray Stack (3 Discs)!
        const trayY = ttView.trayY;
        c.fillStyle = 'rgba(24, 12, 6, 0.42)';
        c.beginPath(); c.ellipse(ttView.cx, trayY + 6, 76 * s, 24 * s, 0, 0, Math.PI * 2); c.fill();
        const trayCount = Math.max(0, tt.discsLeft - (tt.dragging ? 1 : 0));
        if (tt._lastDiscHud !== trayCount) {
          tt._lastDiscHud = trayCount;
          const _hudD = document.getElementById('tt-discs-val');
          if (_hudD) _hudD.textContent = String(trayCount);
        }
        for (let i = 0; i < trayCount; i++) {
          const offX = (i - (trayCount - 1) / 2) * 28 * s;
          ttDrawDisc(c, ttView.cx + offX, trayY, 24 * s, dDef, 1, 1);
        }

        // Particles & Popups
        for (const p of tt.particles) {
          const t0 = p.life / p.maxLife;
          c.save(); c.globalAlpha = Math.max(0, 1 - t0); c.fillStyle = p.color;
          c.beginPath(); c.arc(p.x, p.y, p.r, 0, Math.PI * 2); c.fill(); c.restore();
        }
        for (const ft of tt.popTexts) {
          gnDrawComicPop(c, ft.x, ft.y, ft.text, ft.color || '#ffe082', ft.life / Math.max(0.01, ft.maxLife), { size: 22 });
        }
      }

      function ttScreenPoint(clientX, clientY) {
        const rect = ttCanvas.getBoundingClientRect();
        return {
          x: clientX - rect.left,
          y: (clientY - rect.top) - 44 * ttView.scale
        };
      }

      function ttScreenToBoardLocal(sx, sy) {
        return {
          x: (sx - (ttView.cx + tt.boardOffX)) / ttView.scale,
          y: (sy - ttView.cy) / ttView.scale
        };
      }

      ttCanvas.addEventListener('pointerdown', (e) => {
        sound.unlock();
        if (activeView !== 'tutup' || tt.phase !== 'playing' || tt.discsLeft <= 0 || tt.pointerId !== null) return;
        e.preventDefault();
        const pt = ttScreenPoint(e.clientX, e.clientY);
        tt.pointerId = e.pointerId;
        tt.dragging = true;
        tt.hoverX = pt.x;
        tt.hoverY = pt.y;
        tt.prevHoverX = pt.x;
        tt.prevHoverY = pt.y;
        tt.dragSpeed = 0.65;
        if (ttCanvas.setPointerCapture) { try { ttCanvas.setPointerCapture(e.pointerId); } catch (_) {} }
      }, { passive: false });

      ttCanvas.addEventListener('pointermove', (e) => {
        if (!tt.dragging || e.pointerId !== tt.pointerId) return;
        e.preventDefault();
        const pt = ttScreenPoint(e.clientX, e.clientY);
        const stepDist = Math.hypot(pt.x - tt.hoverX, pt.y - tt.hoverY) / Math.max(0.2, ttView.scale);
        tt.dragSpeed = tt.dragSpeed * 0.65 + Math.min(1.35, 0.42 + stepDist / 18) * 0.35;
        tt.prevHoverX = tt.hoverX;
        tt.prevHoverY = tt.hoverY;
        tt.hoverX = pt.x;
        tt.hoverY = pt.y;
      }, { passive: false });

      function ttEndDrag(e, cancelled = false) {
        if (!tt.dragging || e.pointerId !== tt.pointerId) return;
        e.preventDefault();
        tt.dragging = false;
        tt.pointerId = null;
        const loc = ttScreenToBoardLocal(tt.hoverX, tt.hoverY);
        if (!cancelled && tt.phase === 'playing' && Math.hypot(loc.x, loc.y) < 165) {
          ttDropDisc(loc.x, loc.y, tt.dragSpeed);
        }
      }
      ttCanvas.addEventListener('pointerup', (e) => ttEndDrag(e, false), { passive: false });
      ttCanvas.addEventListener('pointercancel', (e) => ttEndDrag(e, true), { passive: false });

      // Tutup Lingkaran Menu & Overlay Bindings
      document.getElementById('btn-ttm-back').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); showView('hub'); });
      document.getElementById('btn-ttm-settings').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); openSettings('tutupMenu'); });
      document.getElementById('btn-ttm-continue').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startTutupMatch('level', meta.ttLevels.highestUnlocked); });
      document.getElementById('btn-tt-daily').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startTutupMatch('daily', 1); });
      document.getElementById('btn-tt-endless').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startTutupMatch('endless', 1); });

      document.getElementById('btn-tt-pause').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); openPauseMenu(); });
      document.getElementById('btn-tt-menu').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); openPauseMenu(); });
      document.getElementById('btn-tt-restart').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startTutupMatch(tt.mode, tt.level); });
      document.getElementById('btn-tt-intro-ok').addEventListener('click', () => {
        sound.unlock(); sound.playUiTap();
        settings.seenTtTutorial = true; saveSettings();
        document.getElementById('overlay-tt-intro').classList.add('hidden');
        tt.phase = 'playing';
      });
      document.getElementById('btn-tt-end-next').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startTutupMatch('level', tt.level + 1); });
      document.getElementById('btn-tt-end-replay').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startTutupMatch(tt.mode, tt.level); });
      document.getElementById('btn-tt-end-levels').addEventListener('click', () => {
        sound.unlock(); sound.playUiTap(); closeOverlays();
        ttActiveChapter = Math.floor((tt.level - 1) / 10);
        showView('tutupMenu');
      });
      document.getElementById('btn-tt-end-quit').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); closeOverlays(); showView('hub'); });
      window.addEventListener('resize', ttResize);
      window.addEventListener('orientationchange', () => setTimeout(ttResize, 120));

      Object.assign(window, { tt, ttView, ttRender, ttResize, ttUpdate, ttUpdateHud, renderTutupMenu, startTutupMatch });
      if (window._gnMarkGameReady) window._gnMarkGameReady('tutup');
})();

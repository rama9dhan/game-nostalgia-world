(() => {
  'use strict';
/* =====================================================================
         9K. MANCING BOTOL ENGINE (Bamboo Rod + Swinging Ring + Balance Lift!)
         ===================================================================== */

      const BT_CHAPTERS = [
        { id: 0, nameId: 'Botol Sirup (1–10)', nameEn: 'Syrup Bottle (1–10)', start: 1, end: 10 },
        { id: 1, nameId: 'Botol Kecap (11–20)', nameEn: 'Soy Bottle (11–20)', start: 11, end: 20 },
        { id: 2, nameId: 'Angin Malam (21–30)', nameEn: 'Night Wind (21–30)', start: 21, end: 30 },
        { id: 3, nameId: 'Botol Licin (31–40)', nameEn: 'Slick Glass (31–40)', start: 31, end: 40 },
        { id: 4, nameId: 'Master Lapak (41–50)', nameEn: 'Fair Master (41–50)', start: 41, end: 50 }
      ];

      window.btActiveChapter = window.btActiveChapter || 0;

      function buildBotolLevelSpec(lvl) { return applyDifficultyToSpec(_raw_buildBotolLevelSpec(lvl)); }
      function _raw_buildBotolLevelSpec(lvl) {
        const rand = mulberry32(lvl * 5711 + 8821);
        const chap = Math.floor((lvl - 1) / 10);
        const bottlesReq = lvl < 21 ? 1 : (lvl < 41 ? 2 : 3);
        const maxTries = bottlesReq + 2;
        const speedLimit = Math.max(92, 168 - (lvl - 1) * 1.45);
        const alignTolerance = Math.max(36, 74 - (lvl - 1) * 0.72);
        const windAmp = lvl < 21 ? 0 : Math.min(28, 8 + (lvl - 20) * 0.65);
        const bottleCols = ['#22c55e', '#b45309', '#dc2626', '#0ea5e9', '#9333ea'];
        const timeSec = Math.max(bottlesReq === 1 ? 50 : (bottlesReq === 2 ? 78 : 98), Math.round((bottlesReq === 1 ? 68 : (bottlesReq === 2 ? 98 : 122)) - ((lvl - 1) % 20) * 1.0));
        return {
          level: lvl,
          bottlesReq,
          maxTries,
          timeSec,
          speedLimit,
          alignTolerance,
          windAmp,
          bottleColor: bottleCols[chap % bottleCols.length],
          neckScale: Math.max(0.76, 1.0 - chap * 0.055),
          restTilt: (rand() > 0.5 ? 1 : -1) * (1.50 + rand() * 0.05)
        };
      }

      const btCanvas = document.getElementById('botol-canvas');
      const btCtx = btCanvas.getContext('2d', { alpha: false });
      const btView = { w: 360, h: 640, dpr: 1, cx: 180, scale: 1, tableY: 486 };

      const bt = {
        mode: 'level', // 'level' | 'daily' | 'endless'
        level: 1,
        spec: null,
        phase: 'hooking', // 'hooking' | 'lifting' | 'standing_celebrate' | 'slipped' | 'paused' | 'ended'
        phaseBeforePause: 'hooking',
        triesLeft: 3,
        stood: 0,
        bottlesReq: 1,
        pauseTimer: 0,
        time: 0,

        // Bamboo rod tip & swinging string/ring pendulum
        poleX: 180,
        poleY: 220,
        prevPoleY: 220,
        stringLen: 118,
        ringX: 180,
        ringY: 338,
        ringAng: 0,
        ringVAng: 0,
        prevKnotVx: 0,
        clinkCd: 0,
        thread: null,
        prevMouthD: null,
        neckD: 18,
        neckGamma: 0.42,
        neckDelta: 0,
        knotAz: 0,

        // Tilted Bottle Physics (pivots around baseX, tableY)
        baseX: 180,
        bottleLen: 158,
        ang: 1.52,        // 0 = upright, +/-1.57 rad = lying flat on its side
        vAng: 0,
        restTilt: 1.52,
        tension: 0,       // 0..1 danger meter -> slips if >= 1!
        holdProgress: 0,  // 0..1 upright steady timer!

        pointerId: null,
        dragging: false,
        dragOffsetX: 0,
        dragOffsetY: 0,
        particles: [],
        popTexts: []
      };

      function btResize() {
        const oldCx = btView.cx;
        const oldTableY = btView.tableY;
        const oldScale = btView.scale;
        const w = Math.max(1, window.innerWidth);
        const h = Math.max(1, window.innerHeight);
        const dpr = getTargetDpr();
        btView.w = w;
        btView.h = h;
        btView.dpr = dpr;
        btCanvas.width = Math.round(w * dpr);
        btCanvas.height = Math.round(h * dpr);
        btView.cx = w * 0.5;
        btView.scale = Math.min(w / 390, h / 690);
        const sb = gnSafeBounds('view-botol', { minTop: 94, minBot: 60 });
        btView.tableY = Math.min(h - sb.bot - 56, h * 0.78);
        bt.bottleLen = 152 * btView.scale;
        bt.stringLen = 112 * btView.scale;
        bt.baseX = btView.cx;
        if (oldScale > 0 && bt.rope) {
          const sRatio = btView.scale / oldScale;
          bt.poleX = Math.max(24, Math.min(btView.w - 24, btView.cx + (bt.poleX - oldCx) * sRatio));
          bt.poleY = Math.max(64, Math.min(btView.tableY - 84 * btView.scale, btView.tableY + (bt.poleY - oldTableY) * sRatio));
          bt.prevPoleY = bt.poleY;
          bt.neckD = (bt.neckD || 18 * oldScale) * sRatio;
          bt.neckDelta = (bt.neckDelta || 0) * sRatio;
          if (bt.thread) bt.thread.d *= sRatio;
          for (const p of bt.rope) {
            p.x = btView.cx + (p.x - oldCx) * sRatio;
            p.y = btView.tableY + (p.y - oldTableY) * sRatio;
            p.px = p.x;
            p.py = p.y;
          }
          const pose = btGetRingPose();
          bt.ringX = pose.cx;
          bt.ringY = pose.cy;
        }
      }

      function renderBotolMenu() {
        document.getElementById('bt-bank-stars').textContent = String(getAvailableStars());
        document.getElementById('btm-progress-title').textContent = `Level ${meta.btLevels.highestUnlocked} / ${BT_TOTAL_LEVELS}`;
        document.getElementById('btm-progress-stars').textContent = t('starsProgress')(getBotolLevelStars(), BT_TOTAL_LEVELS * 3);
        document.getElementById('btn-btm-continue').textContent = t('continueLvl')(meta.btLevels.highestUnlocked);

        const done = isDailyDone('botol');
        const db = document.getElementById('bt-daily-badge');
        db.textContent = done ? t('dailyDone') : '+3 ';
        db.classList.toggle('done', done);
        document.getElementById('bt-daily-sub').textContent = getTodayKey();

        document.getElementById('bt-endless-badge').textContent = `Best ${meta.btEndless.bestStood}`;
        document.getElementById('bt-endless-sub').textContent =
          settings.lang === 'en' ? `3 lives • +1 per 3 bottles` : `3 nyawa • +1 tiap 3 botol`;

        renderShopDots('btm-rod-dots', BT_RODS, 'rod', settings.btRodId, 'btRodId', 'btm-rod-name', renderBotolMenu);

        const tabsEl = document.getElementById('bt-chapter-tabs');
        tabsEl.innerHTML = '';
        BT_CHAPTERS.forEach(ch => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `chapter-tab${btActiveChapter === ch.id ? ' active' : ''}`;
          btn.textContent = settings.lang === 'en' ? ch.nameEn : ch.nameId;
          btn.addEventListener('click', () => { sound.unlock(); sound.playUiTap(); btActiveChapter = ch.id; renderBotolMenu(); });
          tabsEl.appendChild(btn);
        });

        const ch = BT_CHAPTERS[btActiveChapter] || BT_CHAPTERS[0];
        const grid = document.getElementById('bt-level-grid');
        grid.innerHTML = '';
        for (let lvl = ch.start; lvl <= ch.end; lvl++) {
          const unlocked = !!settings.unlockAll || (lvl <= meta.btLevels.highestUnlocked);
          const earned = Number(meta.btLevels.stars[String(lvl)]) || 0;
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `lvl-btn${unlocked ? '' : ' locked'}${lvl === meta.btLevels.highestUnlocked ? ' current' : ''}`;
          if (unlocked) {
            const starsHtml = [1, 2, 3].map(n => `<span class="${n <= earned ? 'on' : ''}"></span>`).join('');
            btn.innerHTML = `<span class="lvl-num">${lvl}</span><span class="lvl-stars">${starsHtml}</span>`;
            btn.addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startBotolMatch('level', lvl); });
          } else {
            btn.innerHTML = `<span class="lvl-num">${lvl}</span><span class="lvl-lock"><svg class="ui-ico" style="width:12px;height:12px;" viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"></rect><path d="M8 11V7a4 4 0 0 1 8 0v4"></path></svg></span>`;
            btn.addEventListener('click', () => showToast(settings.lang === 'en' ? `Clear Level ${lvl - 1} to unlock!` : `Kelarin Level ${lvl - 1} dulu ya!`, 1500));
          }
          grid.appendChild(btn);
        }
      }

      function btUpdateHud(bumpStood = false) {
        const tEl = document.getElementById('bt-tries-val');
        const sEl = document.getElementById('bt-stood-val');
        tEl.textContent = String(bt.triesLeft);
        tEl.classList.toggle('low', bt.triesLeft <= 1);
        sEl.textContent = bt.mode === 'endless' ? String(bt.stood) : `${bt.stood}/${bt.bottlesReq}`;
        if (bumpStood) { sEl.classList.remove('bump'); void sEl.offsetWidth; sEl.classList.add('bump'); }
      }

      function btResetBottle() {
        bt.phase = 'hooking';
        bt.dragging = false;
        bt.pointerId = null;
        bt.restTilt = bt.spec.restTilt * (bt.stood % 2 === 1 ? -1 : 1);
        bt.ang = bt.restTilt;
        bt.vAng = 0;
        bt.tension = 0;
        bt.holdProgress = 0;
        bt.poleX = btView.cx - Math.sign(bt.restTilt) * 45 * btView.scale;
        bt.poleY = btView.tableY - 245 * btView.scale;
        bt.prevPoleY = bt.poleY;
        bt.ringAng = 0;
        bt.ringVAng = 0;
        bt.prevKnotVx = 0;
        bt.clinkCd = 0;
        bt.thread = null;
        bt.prevMouthD = null;
        bt.neckD = 18 * btView.scale;
        bt.neckGamma = 0.42;
        bt.neckDelta = 0;
        bt.knotAz = bt.restTilt <= 0 ? 0 : Math.PI;
        btRopeInit();
        const spec = btRingSpec();
        bt.ringX = bt.poleX;
        bt.ringY = bt.poleY + bt.stringLen + spec.ringR;
        document.getElementById('bt-hint-pill').textContent = t('btHint');
        document.getElementById('bt-hint-pill').classList.remove('fade');
        btUpdateHud(false);
      }

      function startBotolMatch(mode = 'level', lvl = 1) {
        closeOverlays();
        bt.mode = mode;
        bt.stood = 0;
        bt.particles = [];
        bt.popTexts = [];
        bt.dragging = false;
        bt.pointerId = null;

        if (mode === 'daily') {
          const dLvl = 14 + (getDailySeed(141) % 30);
          bt.level = dLvl;
          bt.spec = buildBotolLevelSpec(dLvl);
          bt.spec.bottlesReq = 2;
          bt.spec.maxTries = 4;
          document.getElementById('bt-hud-tag').textContent = 'DAILY';
        } else if (mode === 'endless') {
          bt.level = 1;
          bt.spec = buildBotolLevelSpec(4);
          bt.spec.bottlesReq = 999;
          bt.spec.maxTries = 3;
          document.getElementById('bt-hud-tag').textContent = 'ENDLESS';
        } else {
          bt.level = Math.max(1, Math.min(BT_TOTAL_LEVELS, lvl));
          bt.spec = buildBotolLevelSpec(bt.level);
          document.getElementById('bt-hud-tag').textContent = `LVL ${bt.level}`;
        }

        bt.triesLeft = bt.spec.maxTries;
        bt.bottlesReq = bt.spec.bottlesReq;

        const rDef = BT_RODS.find(r => r.id === settings.btRodId) || BT_RODS[0];
        document.getElementById('bt-hud-dot').style.background = rDef.dotBg;

        bt.timeSec = (mode === 'level' || mode === 'daily') ? (bt.spec.timeSec || 65) : 0;
        bt.timeLeft = bt.timeSec;
        bt.lastWholeSec = Math.ceil(bt.timeLeft);
        bt.timedOut = false;

        showView('botol');
        if (bt.timeSec > 0) gnTimerShow(bt.timeLeft, 12); else gnTimerHide();
        btResize();
        btResetBottle();

        if (typeof gnCoachMaybeStart === 'function') gnCoachMaybeStart('botol');
      }

      function btSpawnPop(x, y, text, color = '#ffe082') {
        bt.popTexts.push({ x, y, vy: -44, text, color, life: 0, maxLife: 0.95 });
      }
      function btSpawnSparks(x, y, col, count = 16) {
        for (let i = 0; i < count; i++) {
          const a = Math.random() * Math.PI * 2;
          const spd = 45 + Math.random() * 140;
          bt.particles.push({ x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 35, r: 2.2 + Math.random() * 3.4, color: col, life: 0, maxLife: 0.45 + Math.random() * 0.25 });
        }
      }

      function btFinishMatch(isWin) {
        const wasLifting = bt.phase === 'lifting';
        bt.phase = 'ended';
        bt.dragging = false;
        bt.pointerId = null;
        const nextBtn = document.getElementById('btn-bt-end-next');
        nextBtn.style.display = 'none';

        if (bt.mode === 'endless') {
          window.gnReportWin?.('botol',!!(isWin)); sound.playEnd(isWin);
          if (bt.stood > meta.btEndless.bestStood) meta.btEndless.bestStood = bt.stood;
          saveMeta();
          document.getElementById('bt-end-badge').textContent = 'Endless Dirikan';
          document.getElementById('bt-end-title').textContent = settings.lang === 'en' ? 'RUN OVER!' : 'SELESAI!';
          document.getElementById('bt-end-stars').innerHTML = `<span class="on"></span>`;
          document.getElementById('bt-end-sub').textContent = t('btEndlessSub')(bt.stood);
          document.getElementById('bt-end-stood').textContent = String(bt.stood);
          document.getElementById('bt-end-tries').textContent = String(meta.btEndless.bestStood);
        } else {
          gnTimerHide();
          const liftBonus = (bt.bottlesReq === 1 && wasLifting && Math.abs(bt.ang) < 0.35) ? 0.65 : 0;
          const prog = bt.bottlesReq > 0 ? Math.max(liftBonus, bt.stood / bt.bottlesReq) : 0;
          const partial = !isWin && bt.mode === 'level' && prog >= 0.45;
          if (partial) isWin = true;
          window.gnReportWin?.('botol',!!(isWin)); sound.playEnd(isWin);
          let earned = 0;
          if (isWin) {
            if (bt.mode === 'daily') {
              earned = 3;
              claimDailyBonus('botol');
            } else {
              if (partial) earned = 1;
              else {
                const tf = bt.timeSec > 0 ? (bt.timeLeft / bt.timeSec) : 0;
                earned = 1;
                if (bt.triesLeft >= bt.spec.maxTries - 1 || tf >= 0.15) earned = 2;
                if (bt.triesLeft >= bt.spec.maxTries || tf >= 0.35) earned = 3;
              }
              const prev = Number(meta.btLevels.stars[String(bt.level)]) || 0;
              if (earned > prev) meta.btLevels.stars[String(bt.level)] = earned;
              if (bt.level >= meta.btLevels.highestUnlocked && bt.level < BT_TOTAL_LEVELS) {
                meta.btLevels.highestUnlocked = bt.level + 1;
              }
              saveMeta();
              if (bt.level < BT_TOTAL_LEVELS) {
                nextBtn.style.display = '';
                nextBtn.textContent = `${t('nextLevel')} (${bt.level + 1})`;
              }
            }
          }
          document.getElementById('bt-end-badge').textContent = bt.mode === 'daily' ? `${t('dailyTitle')} • ${getTodayKey()}` : `Level ${bt.level}`;
          document.getElementById('bt-end-title').textContent = partial
            ? (settings.lang === 'en' ? 'CLOSE ONE! CLEARED' : 'NYARIS! LULUS')
            : (isWin ? (settings.lang === 'en' ? 'UPRIGHT!' : 'BERDIRI TEGAK!') : (bt.timedOut ? (settings.lang === 'en' ? "TIME'S UP!" : 'WAKTU HABIS!') : (settings.lang === 'en' ? 'OUT OF TRIES' : 'GAGAL')));
          document.getElementById('bt-end-stars').innerHTML = [1, 2, 3].map(n => `<span class="${n <= earned ? 'on' : ''}"></span>`).join('');
          document.getElementById('bt-end-sub').textContent = partial
            ? (settings.lang === 'en' ? `Level cleared! (${bt.stood}/${bt.bottlesReq} stood). Try again for 3 stars!` : `Level lulus! (${bt.stood}/${bt.bottlesReq} botol berdiri). Coba lagi buat 3 bintang!`)
            : (isWin ? t('btWinSub') : t('btLoseSub'));
          document.getElementById('bt-end-stood').textContent = `${bt.stood}/${bt.bottlesReq}`;
          document.getElementById('bt-end-tries').textContent = String(bt.triesLeft);
        }
        document.getElementById('overlay-bt-end').classList.remove('hidden');
      }

      // v40: Precision 3D Ring + Rope + Solid Bottle Profile Physics & Wrapping
      // Where the bottle's base centre sits. A tipped bottle rolls on its lower base corner, so its body
      // rests ON the table instead of sinking into it: raise the origin by the half-width times sin(tilt).
      function btOrigin() {
        const bw = 24 * btView.scale, a = Math.max(-1.6, Math.min(1.6, bt.ang));
        return { x: bt.baseX + Math.sign(a) * bw * (1 - Math.cos(a)), y: btView.tableY - bw * Math.abs(Math.sin(a)) };
      }

      function btRingSpec() {
        const s = btView.scale;
        const bl = bt.bottleLen;
        const bw = 24 * s;
        const ns = bt.spec ? bt.spec.neckScale : 1;
        const nw = 9 * s * ns;
        const lipH = 7 * s;
        const lipR = nw * 1.28;
        const tubeR = 1.85 * s;
        const ringR = Math.max(lipR + tubeR + 2.6 * s, 13.8 * s);
        const rIn = ringR - tubeR;
        const gammaMax = Math.acos(Math.min(0.992, (nw + 0.3 * s) / rIn));
        const cosHook = Math.max(0.35, Math.min(0.96, (nw + lipR * 0.96) / (2 * rIn)));
        const gammaHook = Math.min(gammaMax * 0.92, Math.acos(cosHook));
        return { s, bl, bw, nw, lipH, lipR, tubeR, ringR, rIn, gammaMax, gammaHook };
      }

      function btCubicBez(p0, p1, p2, p3, t) {
        const u = 1 - t;
        return u * u * u * p0 + 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t * p3;
      }

      // Exact radial half-width of the glass bottle at axial height h (0 = base, bl = mouth)
      function btBottleRadiusAt(h) {
        const { bl, bw, nw, lipH, lipR } = btRingSpec();
        if (h < 0 || h > bl) return 0;
        if (h <= bl * 0.55) return bw;
        if (h < bl * 0.80) {
          let lo = 0, hi = 1;
          for (let i = 0; i < 9; i++) {
            const mid = 0.5 * (lo + hi);
            const ym = btCubicBez(bl * 0.55, bl * 0.68, bl * 0.72, bl * 0.80, mid);
            if (ym < h) lo = mid; else hi = mid;
          }
          return btCubicBez(bw, bw, nw * 1.1, nw, 0.5 * (lo + hi));
        }
        if (h <= bl - lipH) return nw;
        return lipR;
      }

      function btLipDepth() { return 9 * btView.scale; }
      function btMouth() {
        return {
          x: btOrigin().x + Math.sin(bt.ang) * bt.bottleLen,
          y: btOrigin().y - Math.cos(bt.ang) * bt.bottleLen
        };
      }
      function btRingR() { return btRingSpec().ringR; }

      function btGetNeckPos() {
        const sp = btRingSpec();
        const d = (bt.thread || bt.phase === 'lifting' || bt.phase === 'standing_celebrate')
          ? bt.neckD
          : (sp.lipH + sp.tubeR + 4 * sp.s);
        const len = bt.bottleLen - d;
        return {
          x: btOrigin().x + Math.sin(bt.ang) * len,
          y: btOrigin().y - Math.cos(bt.ang) * len
        };
      }

      // Single source of truth for 3D ring center, axes, knot position & depth split
      function btGetRingPose() {
        const sp = btRingSpec();
        const { s, bl, nw, lipR, ringR, rIn } = sp;
        const ax = Math.sin(bt.ang), ay = -Math.cos(bt.ang);
        const u0x = Math.cos(bt.ang), u0y = Math.sin(bt.ang);
        const onNeck = bt.phase === 'lifting' || bt.phase === 'standing_celebrate' || (bt.phase === 'hooking' && !!bt.thread);

        if (onNeck) {
          const d = bt.thread ? bt.thread.d : bt.neckD;
          const knotAz = bt.knotAz;
          const sideFactor = Math.cos(knotAz);
          const rGlassMid = Math.max(nw, btBottleRadiusAt(bl - d));
          const localGMax = Math.acos(Math.min(0.994, (rGlassMid + 0.25 * s) / rIn));
          const tilt = Math.max(-localGMax, Math.min(localGMax, bt.neckGamma * sideFactor));
          const slack = Math.max(0, rIn * Math.cos(tilt) - nw);
          const delta = Math.max(-slack, Math.min(slack, bt.neckDelta));

          const mx = btOrigin().x + ax * bl, my = btOrigin().y + ay * bl;
          const cx = mx - ax * d + u0x * delta;
          const cy = my - ay * d + u0y * delta;

          // Major diameter axis e1 (right rim +e1, left rim -e1), tilted by `tilt` toward mouth
          const e1x = Math.cos(tilt) * u0x + Math.sin(tilt) * ax;
          const e1y = Math.cos(tilt) * u0y + Math.sin(tilt) * ay;
          // Minor perspective axis e2 perpendicular to e1, pointing toward bottle mouth (+a)
          let e2x = -e1y, e2y = e1x;
          if (e2x * ax + e2y * ay < 0) { e2x = -e2x; e2y = -e2y; }

          const rx = ringR;
          const ry = ringR * 0.25;
          const kx = cx + Math.cos(knotAz) * rx * e1x - Math.sin(knotAz) * ry * e2x;
          const ky = cy + Math.cos(knotAz) * rx * e1y - Math.sin(knotAz) * ry * e2y;
          return { cx, cy, e1x, e1y, e2x, e2y, rx, ry, kx, ky, onNeck: true, splitAroundBottle: true, tilt, knotAz, sp };
        }

        // Free-hanging ring: rope endpoint R[N] IS the exact knot K on top rim of ring!
        const R = bt.rope;
        const kx = R ? R[R.length - 1].x : bt.poleX;
        const ky = R ? R[R.length - 1].y : (bt.poleY + bt.stringLen);
        const hang = bt.ringAng || 0;
        const e1x = -Math.sin(hang), e1y = -Math.cos(hang); // points from ring center UP to knot
        const cx = kx - e1x * ringR;
        const cy = ky - e1y * ringR;
        const mSign = Math.sin(bt.ang) < 0 ? -1 : 1;
        const e2x = Math.cos(hang) * mSign;
        const e2y = -Math.sin(hang) * mSign;
        const rx = ringR;
        const ry = ringR * 0.34;

        // Check if ring is near the bottle mouth so back/front arcs split cleanly around the mouth!
        const dcx = cx - btOrigin().x, dcy = cy - btOrigin().y;
        const hC = dcx * ax + dcy * ay;
        const uC = dcx * u0x + dcy * u0y;
        const dFromMouth = bl - hC;
        const splitAroundBottle = dFromMouth > -ringR * 0.95 && dFromMouth < ringR * 1.45 && Math.abs(uC) < ringR + lipR + 4 * s;
        return { cx, cy, e1x, e1y, e2x, e2y, rx, ry, kx, ky, onNeck: false, splitAroundBottle, tilt: 0, knotAz: 0, sp };
      }

      function btRopeInit() {
        const N = 14;
        bt.rope = [];
        for (let i = 0; i <= N; i++) {
          const x = bt.poleX;
          const y = bt.poleY + bt.stringLen * i / N;
          bt.rope.push({ x, y, px: x, py: y });
        }
      }

      // endMode: 'free' (R[N] is the free knot on the ring) or 'pinned' (R[N] pinned to knotX/knotY)
      function btRopeStep(dt, endMode, windAcc, pinX, pinY) {
        if (!bt.rope) btRopeInit();
        const R = bt.rope, N = R.length - 1, seg = bt.stringLen / N, h = Math.min(dt, 1 / 30);
        const g = 900 * btView.scale;
        for (let i = 1; i <= N; i++) {
          if (i === N && endMode === 'pinned') continue;
          const p = R[i], damp = i === N ? 0.975 : 0.97;
          const vx = (p.x - p.px) * damp, vy = (p.y - p.py) * damp;
          p.px = p.x; p.py = p.y;
          p.x += vx + windAcc * h * h;
          p.y += vy + g * h * h * (i === N ? 1.0 : 0.58);
        }
        R[0].x = bt.poleX; R[0].y = bt.poleY;
        if (endMode === 'pinned') { R[N].x = pinX; R[N].y = pinY; }
        for (let it = 0; it < 18; it++) {
          for (let i = 0; i < N; i++) {
            const a = R[i], b = R[i + 1], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.001;
            if (d <= seg) continue; // a string can go slack but never stretch
            const diff = (d - seg) / d;
            const aFix = i === 0, bFix = i + 1 === N && endMode === 'pinned';
            if (aFix && !bFix) { b.x -= dx * diff; b.y -= dy * diff; }
            else if (bFix && !aFix) { a.x += dx * diff; a.y += dy * diff; }
            else if (!aFix && !bFix) {
              a.x += dx * diff * 0.5; a.y += dy * diff * 0.5;
              b.x -= dx * diff * 0.5; b.y -= dy * diff * 0.5;
            }
          }
          R[0].x = bt.poleX; R[0].y = bt.poleY;
          if (endMode === 'pinned') { R[N].x = pinX; R[N].y = pinY; }
        }
      }

      // True 3D torus-vs-bottle + table collision for the free ring (zero clipping!)
      function btRingBlock() {
        const R = bt.rope;
        if (!R) return;
        const end = R[R.length - 1];
        const sp = btRingSpec();
        const { s, bl, nw, lipR, tubeR, ringR, rIn } = sp;
        const ax = Math.sin(bt.ang), ay = -Math.cos(bt.ang);
        const u0x = Math.cos(bt.ang), u0y = Math.sin(bt.ang);
        const persp = 0.34;
        const zScale = Math.sqrt(1 - persp * persp);
        let hitGlass = false;

        for (let pass = 0; pass < 3; pass++) {
          const hang = bt.ringAng || 0;
          const e1x = -Math.sin(hang), e1y = -Math.cos(hang);
          const mSign = Math.sin(bt.ang) < 0 ? -1 : 1;
          const e2x = Math.cos(hang) * mSign, e2y = -Math.sin(hang) * mSign;
          const cx = end.x - e1x * ringR;
          const cy = end.y - e1y * ringR;

          let pushX = 0, pushY = 0;
          let maxPen = 0;

          // 1) Table collision: keep entire bottom rim above wooden table surface
          const bottomY = cy + ringR * Math.hypot(e1y, persp * e2y) + tubeR;
          if (bottomY > btView.tableY) {
            const penT = bottomY - btView.tableY;
            end.y -= penT;
            end.py = end.y;
            bt.ringVAng *= 0.82;
          }

          // 2) Sample 16 points around the 3D circular ring against the 3D bottle cylinder
          const cx2 = end.x - e1x * ringR;
          const cy2 = end.y - e1y * ringR;
          const hC = (cx2 - btOrigin().x) * ax + (cy2 - btOrigin().y) * ay;
          const uC = (cx2 - btOrigin().x) * u0x + (cy2 - btOrigin().y) * u0y;

          for (let k = 0; k < 16; k++) {
            const angT = (k / 16) * Math.PI * 2;
            const ct = Math.cos(angT), st = Math.sin(angT);
            const px = cx2 + st * ringR * e1x - ct * (ringR * persp) * e2x;
            const py = cy2 + st * ringR * e1y - ct * (ringR * persp) * e2y;
            const pz = ct * ringR * zScale;

            const dx = px - btOrigin().x, dy = py - btOrigin().y;
            const h = dx * ax + dy * ay;
            if (h < -tubeR || h > bl + tubeR) continue;
            const hc = Math.max(0, Math.min(bl, h));
            const rb = btBottleRadiusAt(hc);
            const u = dx * u0x + dy * u0y;
            const rho = Math.hypot(u, pz);
            const minRho = rb + tubeR;
            if (rho >= minRho) continue;

            // Compute minimal screen-plane pushout vector
            const absZ = Math.abs(pz);
            let corrX = 0, corrY = 0, pen = 0;
            if (h > bl - 2.2 * s && hC > bl - 4 * s) {
              // Contact on the mouth endcap face: push outward along +a (or gently guide radially if grazing)
              const radialNeed = Math.sqrt(Math.max(0, minRho * minRho - absZ * absZ)) - Math.abs(u);
              const axialNeed = (bl + tubeR) - h;
              if (Math.abs(uC) < rIn - lipR * 0.72 && radialNeed > 0 && radialNeed < 3.2 * s) {
                // Gentle grazing of rounded lip edge -> guide radially so mouth threads smoothly!
                const uSign = u >= 0 ? 1 : -1;
                corrX = u0x * uSign * radialNeed;
                corrY = u0y * uSign * radialNeed;
                pen = radialNeed;
              } else if (axialNeed > 0 && axialNeed < radialNeed + 3 * s) {
                corrX = ax * axialNeed;
                corrY = ay * axialNeed;
                pen = axialNeed;
              } else if (radialNeed > 0) {
                const uSign = (u !== 0 ? Math.sign(u) : (uC >= 0 ? 1 : -1));
                corrX = u0x * uSign * radialNeed;
                corrY = u0y * uSign * radialNeed;
                pen = radialNeed;
              }
            } else {
              // Contact on side wall of bottle (body, shoulder, or side of neck)
              const needU = Math.sqrt(Math.max(0, minRho * minRho - absZ * absZ));
              const uSign = Math.abs(uC) > 0.5 ? Math.sign(uC) : (u >= 0 ? 1 : -1);
              const curU = u * uSign;
              const radialNeed = needU - curU;
              if (radialNeed > 0) {
                corrX = u0x * uSign * radialNeed;
                corrY = u0y * uSign * radialNeed;
                pen = radialNeed;
              }
            }
            if (pen > maxPen) {
              maxPen = pen;
              pushX = corrX;
              pushY = corrY;
            }
          }

          // Anti-tunneling guard for fast drags over the bottle body/neck side when NOT threaded
          if (hC >= 0 && hC < bl - 3.5 * s) {
            const rbC = btBottleRadiusAt(hC);
            const minCenterU = rbC + ringR * 0.42 + tubeR;
            if (Math.abs(uC) < minCenterU) {
              const uSign = uC >= 0 ? 1 : -1;
              const penC = minCenterU - Math.abs(uC);
              if (penC > maxPen) {
                maxPen = penC;
                pushX = u0x * uSign * penC;
                pushY = u0y * uSign * penC;
              }
            }
          }

          if (maxPen > 0.01) {
            end.x += pushX;
            end.y += pushY;
            // Damp velocity into the glass surface
            const nx = pushX / maxPen, ny = pushY / maxPen;
            const vx = end.x - end.px, vy = end.y - end.py;
            const vn = vx * nx + vy * ny;
            if (vn < 0) {
              end.px = end.x - (vx - 1.25 * vn * nx) * 0.85;
              end.py = end.y - (vy - 1.25 * vn * ny) * 0.85;
            }
            bt.ringVAng *= 0.86;
            hitGlass = true;
          } else {
            break;
          }
        }

        // Re-clamp table after bottle pushout
        const pose = btGetRingPose();
        const botY = pose.cy + sp.ringR + sp.tubeR;
        if (botY > btView.tableY) {
          end.y -= (botY - btView.tableY);
          end.py = end.y;
        }

        // Keep rope segment limit satisfied after collision pushout
        const dxP = end.x - bt.poleX, dyP = end.y - bt.poleY, dP = Math.hypot(dxP, dyP);
        if (dP > bt.stringLen) {
          const sc = bt.stringLen / dP;
          end.x = bt.poleX + dxP * sc;
          end.y = bt.poleY + dyP * sc;
        }

        if (hitGlass && bt.clinkCd <= 0) {
          const spd = Math.hypot(end.x - end.px, end.y - end.py);
          if (spd > 1.4 * s) {
            sound.playBottleClink(false);
            bt.clinkCd = 0.22;
          }
        }

        const finalPose = btGetRingPose();
        bt.ringX = finalPose.cx;
        bt.ringY = finalPose.cy;
      }

      function btUpdate(dt) {
        if (bt.phase === 'paused' || bt.phase === 'ended') {
          if (bt.dragging) { bt.dragging = false; bt.pointerId = null; }
          return;
        }
        bt.time += dt;
        if (bt.clinkCd > 0) bt.clinkCd = Math.max(0, bt.clinkCd - dt);
        if (bt.timeSec > 0 && bt.phase !== 'standing_celebrate') {
          bt.timeLeft -= dt;
          const nw = gnTickBeep(bt.lastWholeSec, bt.timeLeft);
          if (nw !== bt.lastWholeSec) { bt.lastWholeSec = nw; gnTimerShow(bt.timeLeft, 12); }
          if (bt.timeLeft <= 0) {
            bt.timeLeft = 0; bt.timedOut = true; gnTimerShow(0, 12);
            btFinishMatch(bt.stood >= bt.bottlesReq);
            return;
          }
        }

        const rDef = BT_RODS.find(r => r.id === settings.btRodId) || BT_RODS[0];
        const sp = btRingSpec();
        const { s, bl, nw, lipH, lipR, tubeR, ringR, rIn, gammaMax, gammaHook } = sp;
        const windForce = bt.spec.windAmp > 0 ? Math.sin(bt.time * 1.9) * bt.spec.windAmp * 0.04 : 0;

        if (bt.phase === 'hooking' && !bt.thread) {
          // Ring hangs by its knot R[N] on the string; bottle mouth must pass cleanly through ring hole
          const hStep = Math.max(0.004, Math.min(dt, 1 / 30));
          btRopeStep(dt, 'free', windForce * 900 * s);
          const end = bt.rope[bt.rope.length - 1];
          const knotVx = (end.x - end.px) / hStep;
          const knotAx = Math.max(-1400 * s, Math.min(1400 * s, (knotVx - (bt.prevKnotVx || 0)) / hStep));
          bt.prevKnotVx = knotVx;
          const gAng = (900 * s) / Math.max(12 * s, ringR);
          const angAcc = -Math.sin(bt.ringAng) * gAng - Math.cos(bt.ringAng) * (knotAx * 0.22 / Math.max(12 * s, ringR)) + windForce * 1.6;
          bt.ringVAng = (bt.ringVAng + angAcc * dt) * Math.pow(0.04, dt);
          bt.ringAng = Math.max(-0.75, Math.min(0.75, bt.ringAng + bt.ringVAng * dt));

          btRingBlock();

          // Check mouth-plane crossing in exact bottle-local coordinates
          const pose = btGetRingPose();
          const ax = Math.sin(bt.ang), ay = -Math.cos(bt.ang);
          const u0x = Math.cos(bt.ang), u0y = Math.sin(bt.ang);
          const dcx = pose.cx - btOrigin().x, dcy = pose.cy - btOrigin().y;
          const hC = dcx * ax + dcy * ay;
          const uC = dcx * u0x + dcy * u0y;
          const dFromMouth = bl - hC;
          const prevD = bt.prevMouthD;
          bt.prevMouthD = dFromMouth;

          if (prevD !== null && prevD <= 0 && dFromMouth > 0 && Math.abs(ax) > 0.35) {
            // Projected hole opening perpendicular to the neck
            const dotE1U = Math.abs(pose.e1x * u0x + pose.e1y * u0y);
            const projHole = rIn * Math.max(0.72, dotE1U);
            const clear = Math.max(3.8 * s, (projHole - lipR * 0.82) * (0.94 + 0.14 * rDef.gripBonus));
            if (Math.abs(uC) <= clear) {
              // Mouth passed cleanly through the ring hole! Seamless handoff into bt.thread
              const sideSign = bt.ang <= 0 ? 1 : -1;
              bt.knotAz = sideSign > 0 ? 0 : Math.PI;
              const ux = u0x * sideSign, uy = u0y * sideSign;
              const initGamma = Math.atan2(pose.e1x * ax + pose.e1y * ay, pose.e1x * ux + pose.e1y * uy);
              bt.neckGamma = Math.max(-gammaMax * 0.9, Math.min(gammaMax * 0.9, initGamma));
              const initSlack = Math.max(0, rIn * Math.cos(bt.neckGamma) - nw);
              bt.neckDelta = Math.max(-initSlack, Math.min(initSlack, uC));
              bt.neckD = Math.max(1.5 * s, dFromMouth);
              bt.thread = { d: bt.neckD, v: 0, passedLip: false };
              sound.playBottleClink(true);
              doVibrate(10);
            } else if (Math.abs(uC) < ringR + lipR + 2 * s) {
              // Hit the rim of the ring -> clink and bounce outside the mouth!
              const pushOut = (dFromMouth + 3.5 * s);
              end.x += ax * pushOut;
              end.y += ay * pushOut;
              end.px = end.x - ax * 3.5 * s;
              end.py = end.y - ay * 2.5 * s;
              bt.prevMouthD = -3.5 * s;
              if (bt.clinkCd <= 0) {
                sound.playBottleClink(false);
                bt.clinkCd = 0.25;
              }
              const M = btMouth();
              btSpawnPop(M.x, M.y - 22, settings.lang === 'en' ? 'CLINK! MISSED THE HOLE' : 'TING! MELESET', '#ffd6a8');
            }
          }
        } else if (bt.phase === 'hooking' && bt.thread) {
          // Ring is threaded on the bottle neck: slides down by gravity, cocks & catches under lip when lifted!
          const T = bt.thread;
          const ax = Math.sin(bt.ang), ay = -Math.cos(bt.ang);
          const u0x = Math.cos(bt.ang), u0y = Math.sin(bt.ang);
          const sideSign = bt.ang <= 0 ? 1 : -1;
          bt.knotAz = sideSign > 0 ? 0 : Math.PI;
          const ux = u0x * sideSign, uy = u0y * sideSign;

          const curPose = btGetRingPose();
          const dx = bt.poleX - curPose.kx, dy = bt.poleY - curPose.ky;
          const dist = Math.hypot(dx, dy) || 1;
          const tautDist = Math.max(0, dist - bt.stringLen * 0.96);
          const tautK = Math.min(1, tautDist / (10 * s));

          let axial = 0, perp = 0, pullIn = 0;
          if (tautDist > 0) {
            const pux = dx / dist, puy = dy / dist;
            axial = pux * ax + puy * ay;   // >0 pulling outward toward mouth
            perp = pux * ux + puy * uy;    // >0 pulling upward across neck
            pullIn = -tautDist * 42 * axial;
          }

          // Ring tilt (neckGamma) & radial seating (neckDelta) on the neck
          const gAngVert = Math.atan2(-ay, -uy); // angle of straight-up relative to neck
          let targetGamma = Math.max(-gammaMax * 0.8, Math.min(gammaMax * 0.8, gAngVert));
          let targetDeltaSign = -1; // when slack, gravity pulls ring down so top inner rim rests ON neck!
          if (tautK > 0.08) {
            if (axial > 0.88 && perp < 0.28) {
              // Pulling straight off the mouth -> ring flattens so it can clear the lip
              targetGamma = 0.06;
              targetDeltaSign = 0;
            } else if (perp > 0.12) {
              // Pulling upward -> ring lifts up against underside of neck & cocks to jam under lip!
              targetGamma = gammaHook * (0.55 + 0.45 * tautK);
              targetDeltaSign = +1;
            }
          }
          const dampK = 1 - Math.exp(-14 * dt);
          bt.neckGamma += (targetGamma - bt.neckGamma) * dampK;
          bt.neckGamma = Math.max(-gammaMax * 0.95, Math.min(gammaMax * 0.95, bt.neckGamma));
          const slack = Math.max(0, rIn * Math.cos(bt.neckGamma) - nw);
          const targetDelta = sideSign * slack * targetDeltaSign;
          bt.neckDelta += (targetDelta - bt.neckDelta) * dampK;

          // Axial sliding along the neck
          const g = 580 * s;
          const acc = -g * ay; // gravity slides ring down tilted neck toward shoulder
          T.v += (acc + pullIn) * dt;
          T.v *= Math.pow(0.035, dt);
          T.d += T.v * dt;

          // Shoulder stop: ring stops physically where bottle shoulder meets ring inner rim
          const halfAxial = rIn * Math.sin(Math.abs(bt.neckGamma));
          const maxNeckD = Math.max(lipH + tubeR + halfAxial + 4 * s, bl * 0.24 - halfAxial * 0.35);
          if (T.d > maxNeckD) { T.d = maxNeckD; T.v = 0; }

          const dTop = T.d - rIn * Math.sin(Math.max(0, bt.neckGamma));
          if (T.d > lipH + tubeR * 0.6 || dTop > lipH + tubeR * 0.5) T.passedLip = true;

          // Lip & neck-wedge catch check: catches cleanly whether hooked right under lip OR wedged against neck/shoulder when lifting!
          const lipCatchD = lipH + tubeR + rIn * Math.sin(Math.max(0, bt.neckGamma));
          const pullingOffStraight = axial >= 0.88 && perp < 0.28;
          const caughtLip = T.d <= lipCatchD + 3.0 * s;
          const wedgedOnNeck = axial <= 0.28 || T.d >= maxNeckD - 3.0 * s;
          const strongTautLift = tautDist > 7 * s && perp > 0.05;
          if (T.passedLip && !pullingOffStraight && tautDist > 0 && ((perp > 0.12 && (caughtLip || wedgedOnNeck)) || strongTautLift)) {
            bt.neckGamma = Math.max(bt.neckGamma, gammaHook * 0.78);
            const hookedLipD = lipH + tubeR + rIn * Math.sin(Math.max(0, bt.neckGamma));
            bt.neckD = Math.max(hookedLipD, Math.min(maxNeckD, T.d));
            const slk = Math.max(0, rIn * Math.cos(bt.neckGamma) - nw);
            bt.neckDelta = sideSign * slk;
            bt.thread = null;
            bt.phase = 'lifting';
            bt.tension = 0;
            bt.holdProgress = 0;
            bt.prevPoleY = bt.poleY;
            sound.playBottleClink(true);
            doVibrate(14);
            const pHook = btGetRingPose();
            bt.ringX = pHook.cx; bt.ringY = pHook.cy;
            btRopeStep(dt, 'pinned', 0, pHook.kx, pHook.ky);
            btSpawnSparks(pHook.kx, pHook.ky, '#ffe066', 10);
            btSpawnPop(pHook.kx, pHook.ky - 26, settings.lang === 'en' ? 'HOOKED! LIFT SLOWLY!' : 'TERKAIT! ANGKAT PELAN!', '#8ff59f');
            document.getElementById('bt-hint-pill').textContent = t('btLiftHint');
          } else {
            // If cocked below lip (not pulling straight off), prevent upper rim from clipping into lip flange
            if (T.passedLip && !pullingOffStraight && T.d < lipCatchD) {
              T.d = lipCatchD;
              if (T.v < 0) T.v = 0;
            }
            bt.neckD = T.d;
            if (T.d < -1.5 * s) {
              // Slid cleanly back off the bottle mouth
              const pExit = btGetRingPose();
              bt.thread = null;
              bt.prevMouthD = -2.5 * s;
              bt.ringAng = 0; bt.ringVAng = 0;
              const end = bt.rope[bt.rope.length - 1];
              end.x = pExit.kx; end.y = pExit.ky;
              end.px = end.x; end.py = end.y;
              sound.playBottleClink(false);
              const M = btMouth();
              btSpawnPop(M.x, M.y - 22, settings.lang === 'en' ? 'SLID OFF!' : 'LEPAS LAGI!', '#ffd6a8');
            } else {
              const pNow = btGetRingPose();
              bt.ringX = pNow.cx; bt.ringY = pNow.cy;
              btRopeStep(dt, 'pinned', 0, pNow.kx, pNow.ky);
            }
          }
        } else if (bt.phase === 'lifting') {
          // REAL RIGID-BODY TORQUE, GRAVITY & PRECISION RING-UNDER-LIP PHYSICS!
          const liftSpeed = (bt.prevPoleY - bt.poleY) / Math.max(0.008, dt);
          bt.prevPoleY = bt.poleY;

          const curPose = btGetRingPose();
          const sdx = bt.poleX - curPose.kx;
          const sdy = bt.poleY - curPose.ky;
          const sDist = Math.hypot(sdx, sdy) || 1;
          const stretch = Math.max(0, sDist - bt.stringLen * 0.94);

          // 1) Gravity torque pulls glass bottle back down onto whichever side it leans (inverted pendulum!)
          let tauGrav = 5.6 * Math.sin(bt.ang) + windForce * 1.35;
          if (Math.abs(bt.ang) < 0.095) {
            tauGrav = -bt.ang * 12.0 + windForce * 0.9;
          }

          // 2) Taut string force pulls ring knot toward rod tip -> computes real rotational torque r x F!
          let tauPull = 0;
          let pullForce = 0;
          if (stretch > 0) {
            const uxS = sdx / sDist;
            const uyS = sdy / sDist;
            pullForce = Math.min(18.0, stretch * 0.28);
            const tx = Math.cos(bt.ang);
            const ty = Math.sin(bt.ang);
            tauPull = (uxS * tx + uyS * ty) * pullForce * 1.55;
          }

          bt.vAng += (tauGrav + tauPull) * dt;
          bt.vAng *= Math.pow(0.87, dt * 60);
          bt.ang += bt.vAng * dt;

          // Table surface collision clamp on both left and right sides
          const maxTilt = Math.abs(bt.restTilt);
          if (Math.abs(bt.ang) > maxTilt) {
            bt.ang = Math.sign(bt.ang) * maxTilt;
            if (Math.abs(bt.vAng) > 1.2) sound.playBottleClink(false);
            bt.vAng = -bt.vAng * 0.18;
          }

          // Update smooth 3D ring pose around the neck!
          const neckRef = btGetNeckPos();
          const tautK = Math.min(1, stretch / (10 * s));
          let targetAz = bt.knotAz;
          if (Math.abs(bt.ang) > 0.15) {
            targetAz = bt.ang < 0 ? 0 : Math.PI;
          } else {
            // Smoothly orbit knot around front of horizontal ring when balancing upright!
            const relX = Math.max(-1, Math.min(1, (bt.poleX - neckRef.x) / (26 * s)));
            targetAz = Math.acos(relX); // 0 = right, PI/2 = front, PI = left
          }
          const dampK = 1 - Math.exp(-12 * dt);
          bt.knotAz += (targetAz - bt.knotAz) * dampK;
          const sideFactor = Math.cos(bt.knotAz);

          let targetGamma, targetD, targetDelta;
          if (tautK > 0.08 || Math.abs(bt.ang) > 0.22) {
            // Ring cocked tight under lip flange while lifting; creeps slightly toward lip edge under high tension
            targetGamma = gammaHook * (0.48 + 0.52 * tautK);
            const absTilt = Math.abs(targetGamma * sideFactor);
            const tensionCreep = bt.tension > 0.55 ? (bt.tension - 0.55) * 4.0 * s : 0;
            targetD = Math.max(lipH + tubeR * 0.7, lipH + tubeR + rIn * Math.sin(absTilt) - tensionCreep);
            const slk = Math.max(0, rIn * Math.cos(absTilt) - nw);
            targetDelta = slk * sideFactor;
          } else {
            // Bottle nearly upright & string relaxed -> ring levels out & glides gently toward shoulder collar!
            targetGamma = 0;
            targetD = bl * 0.19;
            targetDelta = 0;
          }
          bt.neckGamma += (targetGamma - bt.neckGamma) * dampK;
          bt.neckD += (targetD - bt.neckD) * (1 - Math.exp(-10 * dt));
          bt.neckDelta += (targetDelta - bt.neckDelta) * dampK;

          const newPose = btGetRingPose();
          bt.ringX = newPose.cx;
          bt.ringY = newPose.cy;
          btRopeStep(dt, 'pinned', 0, newPose.kx, newPose.ky);

          // 3) Authentic Glass-Neck Ring Slip Mechanics!
          const newNeck = btGetNeckPos();
          const horizErr = bt.poleX - newNeck.x;
          const maxSpd = bt.spec.speedLimit * 0.90 * s * rDef.stability;
          const maxAlign = bt.spec.alignTolerance * 0.86 * s * rDef.stability;
          const effMaxAlign = maxAlign * (1 + Math.abs(Math.sin(bt.ang)) * 0.78);
          const speedExcess = Math.max(0, (liftSpeed - maxSpd) / maxSpd);
          const alignExcess = Math.max(0, (Math.abs(horizErr) - effMaxAlign) / effMaxAlign);
          const stretchExcess = Math.max(0, (stretch - 38 * s) / (26 * s));

          if (speedExcess > 0 || alignExcess > 0 || stretchExcess > 0) {
            bt.tension = Math.min(1, bt.tension + (speedExcess * 1.65 + alignExcess * 1.45 + stretchExcess * 2.1) * dt);
          } else {
            bt.tension = Math.max(0, bt.tension - dt * 0.65);
          }

          if (bt.tension >= 1.0) {
            bt.phase = 'slipped';
            bt.pauseTimer = 0.95;
            bt.triesLeft -= 1;
            bt.vAng += Math.sign(bt.ang || bt.restTilt) * 3.8;
            // Pop ring cleanly off the mouth so it never clips through glass as bottle falls!
            const M = btMouth();
            const ax = Math.sin(bt.ang), ay = -Math.cos(bt.ang);
            const end = bt.rope[bt.rope.length - 1];
            end.x = M.x + ax * (ringR + 6 * s);
            end.y = M.y + ay * (ringR + 6 * s) - ringR * 0.6;
            end.px = end.x - ax * 5 * s;
            end.py = end.y + 4 * s;
            bt.ringAng = 0; bt.ringVAng = 0;
            sound.playBottleClink(false);
            doVibrate([20, 22, 16]);
            btSpawnPop(newNeck.x, newNeck.y - 26, settings.lang === 'en' ? 'SLIPPED! TOO FAST!' : 'LEPAS! TERLALU MIRING!', '#ff8c7a');
            btUpdateHud(false);
          } else if (Math.abs(bt.ang) < 0.088 && Math.abs(bt.vAng) < 0.58 && Math.abs(horizErr) < maxAlign * 0.85) {
            bt.holdProgress = Math.min(1, bt.holdProgress + dt * 1.35);
            if (bt.holdProgress >= 1) {
              bt.ang = 0;
              bt.vAng = 0;
              bt.stood += 1;
              bt.phase = 'standing_celebrate';
              bt.pauseTimer = 1.05;
              sound.playPrizeWin();
              doVibrate([14, 24, 20]);
              btSpawnSparks(bt.baseX, btView.tableY - bt.bottleLen, '#ffe066', 24);
              btSpawnPop(bt.baseX, btView.tableY - bt.bottleLen - 34, settings.lang === 'en' ? 'STOOD UPRIGHT! ' : 'BERDIRI TEGAK! ', '#ffe066');
              if (bt.mode === 'endless' && bt.stood % 3 === 0) {
                meta.bonusStars += 1; saveMeta();
                showToast(`3 Botol Berdiri! +1  Bonus!`, 2100);
              }
              btUpdateHud(true);
            }
          } else {
            bt.holdProgress = Math.max(0, bt.holdProgress - dt * 1.4);
          }
        } else if (bt.phase === 'slipped') {
          // Bottle tumbles back down to rest position; free ring stays clear of glass
          bt.vAng += Math.sign(bt.restTilt) * 14 * dt;
          bt.ang += bt.vAng * dt;
          if (Math.sign(bt.ang) === Math.sign(bt.restTilt) && Math.abs(bt.ang) >= Math.abs(bt.restTilt)) {
            bt.ang = bt.restTilt;
            bt.vAng = -bt.vAng * 0.25;
          }
          btRopeStep(dt, 'free', 0);
          bt.ringVAng = (bt.ringVAng - Math.sin(bt.ringAng) * 28 * dt) * Math.pow(0.06, dt);
          bt.ringAng = Math.max(-0.7, Math.min(0.7, bt.ringAng + bt.ringVAng * dt));
          btRingBlock();
          bt.pauseTimer -= dt;
          if (bt.pauseTimer <= 0) {
            if (bt.triesLeft <= 0) btFinishMatch(false);
            else btResetBottle();
          }
        } else if (bt.phase === 'standing_celebrate') {
          // Real-life finish: ring relaxes flat & drops gently down to rest on the bottle collar!
          const dampC = 1 - Math.exp(-8 * dt);
          bt.neckGamma += (0 - bt.neckGamma) * dampC;
          bt.neckDelta += (0 - bt.neckDelta) * dampC;
          bt.neckD += (bl * 0.195 - bt.neckD) * dampC;
          const pCel = btGetRingPose();
          bt.ringX = pCel.cx; bt.ringY = pCel.cy;
          btRopeStep(dt, 'pinned', 0, pCel.kx, pCel.ky);
          bt.pauseTimer -= dt;
          if (bt.pauseTimer <= 0) {
            if (bt.mode === 'endless') {
              bt.spec = buildBotolLevelSpec(Math.min(BT_TOTAL_LEVELS, 4 + bt.stood * 3));
              bt.spec.bottlesReq = 999;
              btResetBottle();
            } else if (bt.stood >= bt.bottlesReq) {
              btFinishMatch(true);
            } else {
              btResetBottle();
            }
          }
        }

        for (let i = bt.particles.length - 1; i >= 0; i--) {
          const p = bt.particles[i];
          p.life += dt;
          if (p.life >= p.maxLife) { bt.particles.splice(i, 1); continue; }
          p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 240 * dt;
        }
        for (let i = bt.popTexts.length - 1; i >= 0; i--) {
          const ft = bt.popTexts[i];
          ft.life += dt;
          if (ft.life >= ft.maxLife) { bt.popTexts.splice(i, 1); continue; }
          ft.y += ft.vy * dt; ft.vy *= Math.pow(0.95, dt * 60);
        }
      }

      function btRender() {
        const c = btCtx;
        const w = btView.w;
        const h = btView.h;
        c.setTransform(btView.dpr, 0, 0, btView.dpr, 0, 0);

        const ty = btView.tableY;
        const btBg = window.BT_BG_SPRITE;
        if (btBg && btBg.complete && btBg.naturalWidth > 0) {
          c.drawImage(btBg, 0, 0, w, h);
          // Subtle oak table lip right at exact physics tableY for crisp alignment
          c.fillStyle = 'rgba(232, 185, 116, 0.35)';
          c.fillRect(0, ty, w, 4);
        } else {
          drawPasarMalamBackdrop(c, w, h, bt.time, '#1b6e44', '#fff5d6');
          const tblG = c.createLinearGradient(0, ty, 0, h);
          tblG.addColorStop(0, '#a86934');
          tblG.addColorStop(0.25, '#7c4820');
          tblG.addColorStop(1, '#3d200c');
          c.fillStyle = tblG;
          c.fillRect(0, ty, w, h - ty);
          c.fillStyle = '#e8b974';
          c.fillRect(0, ty, w, 6);
        }

        // Upright Target Ghost Silhouette (subtle vertical guide!)
        const s = btView.scale;
        c.save();
        c.strokeStyle = bt.holdProgress > 0.05 ? 'rgba(110, 245, 130, 0.72)' : 'rgba(255, 240, 190, 0.22)';
        c.lineWidth = 2.4;
        c.setLineDash([6, 5]);
        c.strokeRect(bt.baseX - 20 * s, ty - bt.bottleLen, 40 * s, bt.bottleLen);
        c.restore();

        // Wind: drifting streaks that follow the current gust
        if (bt.spec && bt.spec.windAmp > 0) gnWindFx(c, 'botol', btView.w || c.canvas.clientWidth, btView.h || c.canvas.clientHeight, Math.sin(bt.time * 1.9) * bt.spec.windAmp, 28);

        // v40: True 3D wrapped ring + realistic glass bottle + exact knot connection
        const sp = btRingSpec();
        const bl = sp.bl, bw = sp.bw, nw = sp.nw;
        const glass = bt.spec.bottleColor;
        const rDef = BT_RODS.find(r => r.id === settings.btRodId) || BT_RODS[0];
        const pose = btGetRingPose();

        const bottlePath = () => {
          c.beginPath();
          c.moveTo(-bw, -4 * s); c.quadraticCurveTo(-bw, 0, -bw + 4 * s, 0); c.lineTo(bw - 4 * s, 0); c.quadraticCurveTo(bw, 0, bw, -4 * s);
          c.lineTo(bw, -bl * 0.55);
          c.bezierCurveTo(bw, -bl * 0.68, nw * 1.1, -bl * 0.72, nw, -bl * 0.8);
          c.lineTo(nw, -bl + 6 * s); c.lineTo(-nw, -bl + 6 * s); c.lineTo(-nw, -bl * 0.8);
          c.bezierCurveTo(-nw * 1.1, -bl * 0.72, -bw, -bl * 0.68, -bw, -bl * 0.55);
          c.closePath();
        };

        // Shadow stretched on the table along the bottle
        c.save();
        c.fillStyle = 'rgba(12, 6, 4, 0.34)';
        const shLen = Math.abs(Math.sin(bt.ang)) * bl;
        c.beginPath(); c.ellipse(btOrigin().x + Math.sign(bt.ang) * (shLen * 0.5 + bw * 0.4), ty + 2 * s, bw * 0.8 + shLen * 0.55, 5 * s, 0, 0, Math.PI * 2); c.fill();
        c.restore();

        // Draw back half [PI..2*PI] (behind bottle) or front half [0..PI] (in front of bottle)
        function drawRingHalf(front) {
          c.save();
          // Pure orthonormal basis transform (det = +-1, zero lineWidth distortion!)
          c.transform(pose.e1x, pose.e1y, -pose.e2x, -pose.e2y, pose.cx, pose.cy);
          const rx = pose.rx, ry = pose.ry;
          const a0 = front ? 0 : Math.PI;
          const a1 = front ? Math.PI : Math.PI * 2;
          c.lineCap = 'round';

          // Outer dark rim for depth & readability against dark booth backdrop
          c.strokeStyle = front ? 'rgba(14, 8, 4, 0.48)' : 'rgba(10, 6, 4, 0.42)';
          c.lineWidth = (sp.tubeR * 2) + 1.5 * s;
          c.beginPath(); c.ellipse(0, 0, rx, ry, 0, a0, a1); c.stroke();

          // Main ring material (shaded darker on back arc behind glass, bright metallic/rubber gradient on front arc)
          if (front) {
            const mg = c.createLinearGradient(-rx, -ry, rx, ry);
            mg.addColorStop(0, shadeHex(rDef.ringCol, -0.22));
            mg.addColorStop(0.28, '#fffbe8');
            mg.addColorStop(0.55, rDef.ringCol);
            mg.addColorStop(0.82, shadeHex(rDef.ringCol, -0.28));
            mg.addColorStop(1, '#fff3c0');
            c.strokeStyle = mg;
          } else {
            c.strokeStyle = shadeHex(rDef.ringCol, -0.34);
          }
          c.lineWidth = sp.tubeR * 2;
          c.beginPath(); c.ellipse(0, 0, rx, ry, 0, a0, a1); c.stroke();

          // Crisp specular rim highlight on front arc
          if (front) {
            c.strokeStyle = 'rgba(255, 255, 255, 0.72)';
            c.lineWidth = 1.1 * s;
            c.beginPath(); c.ellipse(0, -0.35 * s, rx * 0.94, ry * 0.9, 0, Math.PI * 0.16, Math.PI * 0.72); c.stroke();
          }
          c.restore();
        }

        // 1) BACK HALF of ring (drawn BEHIND glass bottle when wrapping neck or threading mouth!)
        if (pose.splitAroundBottle) drawRingHalf(false);

        // 2) 3D STORYBOOK GLASS BOTTLE (Nano Banana!)
        c.save();
        c.translate(btOrigin().x, btOrigin().y);
        c.rotate(bt.ang);
        const btSpr = window.BT_BOTTLE_SPRITE;
        if (btSpr && btSpr.complete && btSpr.naturalWidth > 0) {
          const bH = bl * 1.04;
          const bW = Math.max(bw * 2.28, bH * (btSpr.naturalWidth / btSpr.naturalHeight));
          c.drawImage(btSpr, -bW * 0.5, -bH + 2 * s, bW, bH);
          c.restore();
        } else {
        bottlePath();
        const bodyG = c.createLinearGradient(-bw, 0, bw, 0);
        bodyG.addColorStop(0, shadeHex(glass, -0.55)); bodyG.addColorStop(0.18, shadeHex(glass, -0.15)); bodyG.addColorStop(0.42, shadeHex(glass, 0.25));
        bodyG.addColorStop(0.62, glass); bodyG.addColorStop(0.88, shadeHex(glass, -0.35)); bodyG.addColorStop(1, shadeHex(glass, -0.6));
        c.globalAlpha = 0.93; c.fillStyle = bodyG; c.fill(); c.globalAlpha = 1;
        c.strokeStyle = 'rgba(0,0,0,0.35)'; c.lineWidth = 1.4; c.stroke();
        // thick glass base
        c.fillStyle = 'rgba(255,255,255,0.16)'; c.beginPath(); c.ellipse(0, -5 * s, bw * 0.85, 4 * s, 0, 0, Math.PI * 2); c.fill();
        // label band with clean unobstructed BRAND typography
        c.save(); bottlePath(); c.clip();
        const bandTop = -bl * 0.48, bandH = bl * 0.25, bandMidY = bandTop + bandH * 0.5;
        const lg = c.createLinearGradient(-bw, 0, bw, 0);
        lg.addColorStop(0, '#c2b293'); lg.addColorStop(0.42, '#fff9eb'); lg.addColorStop(1, '#ab9a7b');
        c.fillStyle = lg; c.fillRect(-bw, bandTop, bw * 2, bandH);
        // Top & bottom trim stripes cleanly outside text area
        c.fillStyle = '#b91c1c';
        c.fillRect(-bw, bandTop, bw * 2, 3 * s);
        c.fillRect(-bw, bandTop + bandH - 3 * s, bw * 2, 3 * s);
        // Specular glass streaks kept above & below the label band so text is 100% crisp!
        c.fillStyle = 'rgba(255,255,255,0.52)';
        c.fillRect(-bw * 0.52, -bl * 0.74, bw * 0.14, bl * 0.24);
        c.fillRect(-bw * 0.52, bandTop + bandH + 2 * s, bw * 0.14, bl * 0.16);
        c.fillStyle = 'rgba(255,255,255,0.20)';
        c.fillRect(bw * 0.38, -bl * 0.62, bw * 0.09, bl * 0.12);
        // Centered BRAND wordmark on clean cream label
        c.fillStyle = '#991b1b';
        c.font = `900 ${Math.max(6, Math.round(7.4 * s))}px GNWMarks,sans-serif`;
        c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillText('BRAND', 0, bandMidY + 0.5 * s);
        c.restore();
        // lip flange at the mouth (where the ring catches)
        const lipG = c.createLinearGradient(-nw * 1.3, 0, nw * 1.3, 0);
        lipG.addColorStop(0, shadeHex(glass, -0.4)); lipG.addColorStop(0.45, shadeHex(glass, 0.35)); lipG.addColorStop(1, shadeHex(glass, -0.45));
        c.fillStyle = lipG; c.beginPath(); c.roundRect(-nw * 1.28, -bl, nw * 2.56, sp.lipH, 3 * s); c.fill();
        c.strokeStyle = 'rgba(0,0,0,0.35)'; c.lineWidth = 1; c.stroke();
        c.fillStyle = 'rgba(10, 6, 4, 0.6)'; c.beginPath(); c.ellipse(0, -bl + 0.5 * s, nw * 0.75, 1.6 * s, 0, 0, Math.PI * 2); c.fill();

        c.restore();
        } // end !btSpr

        // Cast subtle ring contact shadow on the glass neck (in world space, clipped to bottle)
        if (pose.onNeck) {
          c.save();
          c.translate(btOrigin().x, btOrigin().y);
          c.rotate(bt.ang);
          bottlePath();
          c.clip();
          c.setTransform(btView.dpr, 0, 0, btView.dpr, 0, 0);
          c.transform(pose.e1x, pose.e1y, -pose.e2x, -pose.e2y, pose.cx + 1.2 * s, pose.cy + 2.2 * s);
          c.strokeStyle = 'rgba(8, 12, 6, 0.34)';
          c.lineWidth = sp.tubeR * 2.2;
          c.beginPath(); c.ellipse(0, 0, pose.rx, pose.ry, 0, 0.08, Math.PI - 0.08); c.stroke();
          c.restore();
        }

        // 3) 3D STORYBOOK BAMBOO ROD & STRING (connects directly to exact knot pose.kx, pose.ky!)
        c.save();
        c.lineCap = 'round';
        const rodSpr = window.BT_ROD_SPRITE;
        if (rodSpr && rodSpr.complete && rodSpr.naturalWidth > 0) {
          const rx0 = -24, ry0 = bt.poleY - 68 * s;
          const rdx = bt.poleX - rx0, rdy = bt.poleY - ry0;
          const rLen = Math.hypot(rdx, rdy);
          const rAng = Math.atan2(rdy, rdx);
          const rThick = Math.max(18 * s, rLen * (rodSpr.naturalHeight / rodSpr.naturalWidth) * 0.72);
          c.save();
          c.translate(rx0, ry0);
          c.rotate(rAng);
          c.drawImage(rodSpr, 0, -rThick * 0.5, rLen + 6 * s, rThick);
          c.restore();
        } else {
          const rodG = c.createLinearGradient(0, bt.poleY - 70 * s, 0, bt.poleY + 6);
          rodG.addColorStop(0, shadeHex(rDef.rodCol, -0.3)); rodG.addColorStop(0.5, rDef.rodCol); rodG.addColorStop(1, shadeHex(rDef.rodCol, -0.2));
          c.strokeStyle = '#3b1e0a'; c.lineWidth = 11 * s;
          c.beginPath(); c.moveTo(-20, bt.poleY - 68 * s); c.lineTo(bt.poleX, bt.poleY); c.stroke();
          c.strokeStyle = rodG; c.lineWidth = 7.5 * s;
          c.beginPath(); c.moveTo(-20, bt.poleY - 68 * s); c.lineTo(bt.poleX, bt.poleY); c.stroke();
          c.strokeStyle = 'rgba(40, 20, 6, 0.6)'; c.lineWidth = 2;
          for (let k = 1; k <= 4; k++) { const t0 = k / 5, nx = -20 + (bt.poleX + 20) * t0, ny = bt.poleY - 68 * s + 68 * s * t0; c.beginPath(); c.moveTo(nx - 3, ny - 4); c.lineTo(nx + 3, ny + 4); c.stroke(); }
        }
        // string curve through Verlet rope ending EXACTLY at the knot (pose.kx, pose.ky)
        const R = bt.rope;
        if (R) {
          c.strokeStyle = bt.tension > 0.65 ? '#ff5252' : 'rgba(255, 248, 230, 0.96)';
          c.lineWidth = 1.65 * Math.max(0.85, Math.min(1.25, s));
          c.lineJoin = 'round';
          c.beginPath(); c.moveTo(R[0].x, R[0].y);
          for (let k = 1; k < R.length - 1; k++) {
            const mx = (R[k].x + R[k + 1].x) / 2, my = (R[k].y + R[k + 1].y) / 2;
            c.quadraticCurveTo(R[k].x, R[k].y, mx, my);
          }
          c.lineTo(pose.kx, pose.ky);
          c.stroke();
        }
        c.restore();

        // 4) FRONT HALF of ring (drawn IN FRONT OF bottle!) + exact twine knot
        if (pose.splitAroundBottle) {
          drawRingHalf(true);
        } else {
          drawRingHalf(false);
          drawRingHalf(true);
        }
        // Neat tied string knot right around the ring at (pose.kx, pose.ky)
        c.save();
        c.translate(pose.kx, pose.ky);
        c.fillStyle = '#efe6cf';
        c.strokeStyle = '#5c4526';
        c.lineWidth = 1.1 * s;
        c.beginPath(); c.arc(0, 0, 2.35 * s, 0, Math.PI * 2); c.fill(); c.stroke();
        c.restore();

        // Tension / Balance Gauge when lifting (sits low on the table, clear of the bottle)
        if (bt.phase === 'lifting') {
          // Fit between the table edge and the hint pill at the bottom, on any screen size
          const pillEl = document.getElementById('bt-hint-pill');
          const pr = pillEl ? pillEl.getBoundingClientRect() : null;
          const pillTop = (pr && pr.height > 0 && pr.top > ty) ? pr.top : h - 8;
          const gaugeH = 46 * s;
          const roomH = pillTop - 10 - (ty + 8 * s);
          const q = s * Math.max(0.55, Math.min(1, roomH / gaugeH));
          const gw = 170 * q, gh = 16 * q;
          const gx = btView.cx - gw * 0.5;
          const gy = Math.max(ty + 6 * s, ty + (pillTop - ty - 45 * q) / 2);
          const rr = (x, y, ww, hh, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + ww, y, x + ww, y + hh, r); c.arcTo(x + ww, y + hh, x, y + hh, r); c.arcTo(x, y + hh, x, y, r); c.arcTo(x, y, x + ww, y, r); c.closePath(); };
          const danger = bt.tension > 0.65;
          c.save();
          // black track with a cream outline
          rr(gx, gy, gw, gh, gh * 0.5);
          c.fillStyle = '#120b07'; c.fill();
          c.save(); c.clip();
          const col = bt.tension > 0.7 ? '#ef4444' : (bt.tension > 0.4 ? '#f59e0b' : '#4ade80');
          c.fillStyle = col;
          c.fillRect(gx, gy, gw * bt.tension, gh);
          // moving diagonal stripes over the whole bar so it never looks flat
          const sw = 7 * q, off = (bt.time * 22 * q) % (sw * 2);
          c.fillStyle = 'rgba(0,0,0,0.30)';
          for (let x = gx - gh * 2 - sw * 2 + off; x < gx + gw + gh; x += sw * 2) {
            c.beginPath(); c.moveTo(x, gy + gh); c.lineTo(x + sw, gy + gh); c.lineTo(x + sw + gh, gy); c.lineTo(x + gh, gy); c.closePath(); c.fill();
          }
          c.restore();
          rr(gx, gy, gw, gh, gh * 0.5);
          c.lineWidth = 2 * q; c.strokeStyle = '#fff1cf'; c.stroke();
          // label plate: dark ink on cream for contrast
          const txt = danger ? (settings.lang === 'en' ? 'TOO FAST / TILTING!' : 'TERLALU CEPAT / MIRING!') : (settings.lang === 'en' ? 'ROPE BALANCE' : 'KESEIMBANGAN TALI');
          c.font = '700 ' + Math.round(11 * q) + 'px GNWMarks,"Fredoka", "Avenir Next Rounded", "Trebuchet MS", sans-serif';
          try { c.letterSpacing = (1.4 * q) + 'px'; } catch (_) {}
          const tw = c.measureText(txt).width;
          const pw = tw + 24 * q, ph = 20 * q, px = btView.cx - pw * 0.5, py = gy + gh + 9 * q;
          rr(px, py, pw, ph, ph * 0.5);
          c.fillStyle = danger ? '#ffd9cf' : '#fff1cf'; c.fill();
          c.lineWidth = 1.6 * q; c.strokeStyle = '#120b07'; c.stroke();
          c.fillStyle = danger ? '#8a1608' : '#120b07';
          c.textAlign = 'center'; c.textBaseline = 'middle';
          c.fillText(txt, btView.cx + (1.4 * q) / 2, py + ph * 0.5 + 0.5 * q);
          try { c.letterSpacing = '0px'; } catch (_) {}
          c.restore();
        }

        // Upright Hold Progress Ring around Bottle Neck!
        if (bt.holdProgress > 0.02) {
          const neck = btGetNeckPos();
          c.save();
          c.strokeStyle = '#4ade80';
          c.lineWidth = 5;
          c.beginPath();
          c.arc(neck.x, neck.y, 26 * s, -Math.PI / 2, -Math.PI / 2 + bt.holdProgress * Math.PI * 2);
          c.stroke();
          c.fillStyle = '#bbf7d0';
          c.font = '900 12px GNWMarks,"Zen Maru Gothic", sans-serif';
          c.textAlign = 'center';
          c.fillText('TAHAN...', neck.x, neck.y - 34 * s);
          c.restore();
        }

        // Particles & Popups
        for (const p of bt.particles) {
          const t0 = p.life / p.maxLife;
          c.save(); c.globalAlpha = Math.max(0, 1 - t0); c.fillStyle = p.color;
          c.beginPath(); c.arc(p.x, p.y, p.r, 0, Math.PI * 2); c.fill(); c.restore();
        }
        for (const ft of bt.popTexts) {
          gnDrawComicPop(c, ft.x, ft.y, ft.text, ft.color || '#ffe082', ft.life / Math.max(0.01, ft.maxLife), { size: 22 });
        }
      }

      // Smooth Direct Finger Drag for Bamboo Rod!
      btCanvas.addEventListener('pointerdown', (e) => {
        sound.unlock();
        if (activeView !== 'botol' || (bt.phase !== 'hooking' && bt.phase !== 'lifting') || bt.pointerId !== null) return;
        const rect = btCanvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        e.preventDefault();
        bt.pointerId = e.pointerId;
        bt.dragging = true;
        bt.dragOffsetX = bt.poleX - x;
        bt.dragOffsetY = bt.poleY - y;
        if (btCanvas.setPointerCapture) { try { btCanvas.setPointerCapture(e.pointerId); } catch (_) {} }
      }, { passive: false });

      btCanvas.addEventListener('pointermove', (e) => {
        if (!bt.dragging || e.pointerId !== bt.pointerId) return;
        if (bt.phase !== 'hooking' && bt.phase !== 'lifting') { bt.dragging = false; bt.pointerId = null; return; }
        e.preventDefault();
        const rect = btCanvas.getBoundingClientRect();
        const nx = Math.max(24, Math.min(btView.w - 24, (e.clientX - rect.left) + bt.dragOffsetX));
        const ny = Math.max(64, Math.min(btView.tableY - 84 * btView.scale, (e.clientY - rect.top) + bt.dragOffsetY));
        const dx = nx - bt.poleX;
        bt.poleX = nx;
        bt.poleY = ny;
        void dx;
      }, { passive: false });

      function btRelease(e) {
        if (e.pointerId === bt.pointerId) { bt.dragging = false; bt.pointerId = null; }
      }
      btCanvas.addEventListener('pointerup', btRelease);
      btCanvas.addEventListener('pointercancel', btRelease);

      // Mancing Botol Menu & Overlay Bindings
      document.getElementById('btn-btm-back').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); showView('hub'); });
      document.getElementById('btn-btm-settings').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); openSettings('botolMenu'); });
      document.getElementById('btn-btm-continue').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startBotolMatch('level', meta.btLevels.highestUnlocked); });
      document.getElementById('btn-bt-daily').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startBotolMatch('daily', 1); });
      document.getElementById('btn-bt-endless').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startBotolMatch('endless', 1); });

      document.getElementById('btn-bt-pause').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); openPauseMenu(); });
      document.getElementById('btn-bt-menu').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); openPauseMenu(); });
      document.getElementById('btn-bt-restart').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startBotolMatch(bt.mode, bt.level); });
      document.getElementById('btn-bt-intro-ok').addEventListener('click', () => {
        sound.unlock(); sound.playUiTap();
        settings.seenBtTutorial = true; saveSettings();
        document.getElementById('overlay-bt-intro').classList.add('hidden');
        bt.phase = 'hooking';
      });
      document.getElementById('btn-bt-end-next').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startBotolMatch('level', bt.level + 1); });
      document.getElementById('btn-bt-end-replay').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startBotolMatch(bt.mode, bt.level); });
      document.getElementById('btn-bt-end-levels').addEventListener('click', () => {
        sound.unlock(); sound.playUiTap(); closeOverlays();
        btActiveChapter = Math.floor((bt.level - 1) / 10);
        showView('botolMenu');
      });
      document.getElementById('btn-bt-end-quit').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); closeOverlays(); showView('hub'); });
      window.addEventListener('resize', btResize);
      window.addEventListener('orientationchange', () => setTimeout(btResize, 120));


      
      Object.assign(window, { bt, btView, btRender, btResize, btUpdate, renderBotolMenu, startBotolMatch });
      if (window._gnMarkGameReady) window._gnMarkGameReady('botol');
})();

(() => {
  'use strict';
/* =====================================================================
         9X. KARAMBOL ENGINE (Powdered Carrom Board + Elastic 2D Discs + Red Queen!)
         ===================================================================== */

      const KM_CHAPTERS = [
        { id: 0, nameId: 'Pos Ronda (1–10)', nameEn: 'Porch Board (1–10)', start: 1, end: 10 },
        { id: 1, nameId: 'Tabur Bedak (11–20)', nameEn: 'Powder Glide (11–20)', start: 11, end: 20 },
        { id: 2, nameId: 'Raja Merah (21–30)', nameEn: 'Red Queen (21–30)', start: 21, end: 30 },
        { id: 3, nameId: 'Pantul Sudut (31–40)', nameEn: 'Bank Shots (31–40)', start: 31, end: 40 },
        { id: 4, nameId: 'Master Karambol (41–50)', nameEn: 'Carrom King (41–50)', start: 41, end: 50 }
      ];

      window.kmActiveChapter = window.kmActiveChapter || 0;

      function buildKarambolLevelSpec(lvl) { return applyDifficultyToSpec(_raw_buildKarambolLevelSpec(lvl)); }
      function kmFmtTime(sec) {
        const s = Math.max(0, Math.ceil(sec || 0));
        const m = Math.floor(s / 60), r = s % 60;
        return `${m}:${String(r).padStart(2, '0')}`;
      }
      const KM_LEVEL_COINS = [
        // Ch 1: Pos Ronda (1-10) -> small approachable racks (3..7 coins)
        3, 3, 4, 4, 5, 5, 6, 6, 7, 7,
        // Ch 2: Tabur Bedak (11-20) -> medium racks (8..11 coins)
        8, 8, 8, 9, 9, 9, 10, 10, 11, 11,
        // Ch 3: Raja Merah (21-30) -> tactical racks (12..14 coins)
        12, 12, 12, 13, 13, 13, 14, 14, 14, 14,
        // Ch 4: Pantul Sudut (31-40) -> advanced racks (15..17 coins)
        15, 15, 15, 16, 16, 16, 17, 17, 17, 17,
        // Ch 5: Master Karambol (41-50) -> championship racks (18..19 coins)
        18, 18, 18, 18, 18, 19, 19, 19, 19, 19
      ];

      function _raw_buildKarambolLevelSpec(lvl) {
        const idx = Math.max(0, Math.min(49, lvl - 1));
        const chap = Math.floor(idx / 10);
        const coinCount = KM_LEVEL_COINS[idx] || 19;
        // Generous, fair time budget proportional to coin count (~23s/coin in Lvl 1 -> ~9.7s/coin in Lvl 50)
        const timeSec = Math.max(95, Math.round(68 + coinCount * 9.0));
        const hasQueen = true;
        const friction = 0.986 - Math.min(0.005, chap * 0.001);
        return { level: lvl, coinCount, timeSec, hasQueen, friction };
      }

      const kmCanvas = document.getElementById('karambol-canvas');
      const kmCtx = kmCanvas.getContext('2d', { alpha: false });
      const kmView = { w: 360, h: 640, dpr: 1, bx: 20, by: 100, size: 320, rim: 22, pR: 18 };

      const km = {
        mode: 'level', level: 1, spec: null,
        phase: 'aiming', phaseBeforePause: 'aiming', // 'aiming' | 'moving' | 'paused' | 'ended'
        timeLeft: 150, lastWholeSec: 150, pocketedCount: 0, totalCoins: 19, endlessPocketed: 0,
        striker: null, coins: [],
        dragging: false, dragPtr: null, dragStartX: 0, dragStartY: 0, dragX: 0, dragY: 0,
        pocketedThisShot: 0, strikerFoul: false,
        particles: [], popTexts: [], time: 0
      };

      function kmResize() {
        const sec = document.getElementById('view-karambol');
        if (sec && sec.classList.contains('hidden')) return;
        const wrap = document.getElementById('karambol-wrap') || kmCanvas;
        const r = wrap ? wrap.getBoundingClientRect() : null;
        const w = Math.max(1, Math.round((r && r.width > 10) ? r.width : window.innerWidth));
        const h = Math.max(1, Math.round((r && r.height > 10) ? r.height : window.innerHeight));
        const dpr = getTargetDpr();
        const prevSize = kmView.size || 0;
        const prevCx = prevSize > 0 ? (kmView.bx + prevSize * 0.5) : 0;
        const prevCy = prevSize > 0 ? (kmView.by + prevSize * 0.5) : 0;

        kmView.w = w; kmView.h = h; kmView.dpr = dpr;
        if (kmCanvas.width !== Math.round(w * dpr)) kmCanvas.width = Math.round(w * dpr);
        if (kmCanvas.height !== Math.round(h * dpr)) kmCanvas.height = Math.round(h * dpr);

        const sb = gnSafeBounds('view-karambol', { minTop: 94, minBot: 78 });
        const availH = Math.max(220, h - sb.top - sb.bot - 8);
        const size = Math.min(w - 14, availH, 680);
        kmView.size = Math.max(220, size);
        kmView.bx = (w - kmView.size) * 0.5;
        kmView.by = sb.top + Math.max(4, (availH - kmView.size) * 0.48);
        kmView.rim = Math.max(18, kmView.size * 0.058);
        kmView.pR = Math.max(15, kmView.size * 0.047);

        // Rescale existing coins proportionally if board geometry shifted after initial layout settle
        if (prevSize > 0 && Array.isArray(km.coins) && km.coins.length && (Math.abs(kmView.size - prevSize) > 1 || Math.abs((kmView.bx + kmView.size * 0.5) - prevCx) > 1 || Math.abs((kmView.by + kmView.size * 0.5) - prevCy) > 1)) {
          const sc = kmView.size / prevSize;
          const ncx = kmView.bx + kmView.size * 0.5;
          const ncy = kmView.by + kmView.size * 0.5;
          for (const c of km.coins) {
            c.x = ncx + (c.x - prevCx) * sc;
            c.y = ncy + (c.y - prevCy) * sc;
            c.r *= sc;
          }
        }
        if (km.phase === 'aiming' && km.striker) kmResetStriker();
      }

      function renderKarambolMenu() {
        document.getElementById('km-bank-stars').textContent = String(getAvailableStars());
        document.getElementById('kmm-progress-title').textContent = `Level ${meta.kmLevels.highestUnlocked} / ${KM_TOTAL_LEVELS}`;
        document.getElementById('kmm-progress-stars').textContent = t('starsProgress')(getKarambolLevelStars(), KM_TOTAL_LEVELS * 3);
        document.getElementById('btn-kmm-continue').textContent = t('continueLvl')(meta.kmLevels.highestUnlocked);
        const done = isDailyDone('karambol');
        const db = document.getElementById('km-daily-badge');
        db.textContent = done ? t('dailyDone') : '+3 ★';
        db.classList.toggle('done', done);
        document.getElementById('km-daily-sub').textContent = getTodayKey();
        document.getElementById('km-endless-badge').textContent = `Best ${meta.kmEndless.bestPocketed}`;
        renderShopDots('kmm-striker-dots', KM_STRIKERS, 'striker', settings.kmStrikerId, 'kmStrikerId', 'kmm-striker-name', renderKarambolMenu);

        const tabsEl = document.getElementById('km-chapter-tabs');
        tabsEl.innerHTML = '';
        KM_CHAPTERS.forEach(ch => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `chapter-tab${kmActiveChapter === ch.id ? ' active' : ''}`;
          btn.textContent = settings.lang === 'en' ? ch.nameEn : ch.nameId;
          btn.addEventListener('click', () => { sound.unlock(); sound.playUiTap(); kmActiveChapter = ch.id; renderKarambolMenu(); });
          tabsEl.appendChild(btn);
        });
        const ch = KM_CHAPTERS[kmActiveChapter] || KM_CHAPTERS[0];
        const grid = document.getElementById('km-level-grid');
        grid.innerHTML = '';
        for (let lvl = ch.start; lvl <= ch.end; lvl++) {
          const unlocked = !!settings.unlockAll || (lvl <= meta.kmLevels.highestUnlocked);
          const earned = Number(meta.kmLevels.stars[String(lvl)]) || 0;
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `lvl-btn${unlocked ? '' : ' locked'}${lvl === meta.kmLevels.highestUnlocked ? ' current' : ''}`;
          if (unlocked) {
            const starsHtml = [1, 2, 3].map(n => `<span class="${n <= earned ? 'on' : ''}">★</span>`).join('');
            btn.innerHTML = `<span class="lvl-num">${lvl}</span><span class="lvl-stars">${starsHtml}</span>`;
            btn.addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startKarambolMatch('level', lvl); });
          } else {
            btn.innerHTML = `<span class="lvl-num">${lvl}</span><span class="lvl-lock"><svg class="ui-ico" style="width:12px;height:12px;" viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"></rect><path d="M8 11V7a4 4 0 0 1 8 0v4"></path></svg></span>`;
            btn.addEventListener('click', () => showToast(settings.lang === 'en' ? `Clear Level ${lvl - 1} to unlock!` : `Kelarin Level ${lvl - 1} dulu ya!`, 1500));
          }
          grid.appendChild(btn);
        }
      }

      function kmActiveSide() {
        if (km.mode !== 'pvp') return 'bottom';
        const cnt = km.pvpCount || 2;
        if (cnt === 2) return km.pvpTurn === 2 ? 'top' : 'bottom';
        if (cnt === 3) return ['bottom', 'left', 'top'][((km.pvpTurn || 1) - 1) % 3];
        return ['bottom', 'left', 'top', 'right'][((km.pvpTurn || 1) - 1) % 4];
      }
      function kmSideLabel(side) {
        const en = settings.lang === 'en';
        if (en) return { bottom: 'Bottom', top: 'Top', left: 'Left', right: 'Right' }[side] || 'Bottom';
        return { bottom: 'Bawah', top: 'Atas', left: 'Kiri', right: 'Kanan' }[side] || 'Bawah';
      }
      function kmStrikerPos(frac) {
        const innerSz = kmView.size - kmView.rim * 2;
        const cx = kmView.bx + kmView.size * 0.5, cy = kmView.by + kmView.size * 0.5;
        const off = innerSz * 0.145, span = innerSz * 0.305;
        const side = kmActiveSide();
        if (side === 'top') return { x: cx + frac * span, y: kmView.by + kmView.rim + off };
        if (side === 'left') return { x: kmView.bx + kmView.rim + off, y: cy + frac * span };
        if (side === 'right') return { x: kmView.bx + kmView.size - kmView.rim - off, y: cy + frac * span };
        return { x: cx + frac * span, y: kmView.by + kmView.size - kmView.rim - off };
      }
      function kmBaseLineY() { return kmStrikerPos(0).y; }
      function kmPockets() {
        const innerL = kmView.bx + kmView.rim + kmView.pR * 0.92;
        const innerR = kmView.bx + kmView.size - kmView.rim - kmView.pR * 0.92;
        const innerT = kmView.by + kmView.rim + kmView.pR * 0.92;
        const innerB = kmView.by + kmView.size - kmView.rim - kmView.pR * 0.92;
        return [{ x: innerL, y: innerT }, { x: innerR, y: innerT }, { x: innerL, y: innerB }, { x: innerR, y: innerB }];
      }

      function kmResetStriker() {
        const sDef = KM_STRIKERS.find(s => s.id === settings.kmStrikerId) || KM_STRIKERS[0];
        const slider = document.getElementById('km-pos-slider');
        const frac = Number(slider ? slider.value : 0) / 100;
        const pos = kmStrikerPos(frac);
        km.striker = {
          x: pos.x,
          y: pos.y,
          vx: 0, vy: 0,
          ang: 0, omega: 0,
          r: Math.max(12, kmView.size * 0.044),
          mass: sDef.mass,
          inPlay: true
        };
      }

      function kmSpawnRack(count, hasQueen, seedNum) {
        const cx = kmView.bx + kmView.size * 0.5;
        const cy = kmView.by + kmView.size * 0.5;
        const targetCount = Math.max(3, Math.min(19, Number(count) || 19));
        const r = Math.max(9.2, kmView.size * 0.0315);
        const list = [];
        if (hasQueen !== false) {
          list.push({ x: cx, y: cy, vx: 0, vy: 0, ang: 0.4, omega: 0, r, mass: 1.0, kind: 'queen', pocketed: false });
        }
        const sp = r * 2.06, innerSlots = [], outerSlots = [];
        for (let i = 0; i < 6; i++) {
          const a = i * Math.PI / 3 - Math.PI / 2;
          innerSlots.push({ x: cx + Math.cos(a) * sp, y: cy + Math.sin(a) * sp, kind: i % 2 === 0 ? 'white' : 'black' });
        }
        for (let i = 0; i < 12; i++) {
          const isCorner = i % 2 === 0, a = i * Math.PI / 6 - Math.PI / 2, dist = isCorner ? sp * 2.0 : sp * 1.74;
          outerSlots.push({ x: cx + Math.cos(a) * dist, y: cy + Math.sin(a) * dist, kind: isCorner ? 'white' : 'black' });
        }
        // Symmetric slot ordering so small racks (3..6 coins) form balanced geometric shapes around the Red Queen
        const symOrder = {
          2: [0, 3],
          3: [0, 2, 4],
          4: [0, 1, 3, 4],
          5: [0, 1, 2, 4, 5]
        };
        const need = Math.max(0, targetCount - list.length);
        const chosenSlots = [];
        if (symOrder[need]) {
          symOrder[need].forEach(idx => chosenSlots.push(innerSlots[idx]));
        } else {
          const allSlots = [...innerSlots, ...outerSlots];
          for (let i = 0; i < Math.min(allSlots.length, need); i++) chosenSlots.push(allSlots[i]);
        }
        for (let i = 0; i < chosenSlots.length; i++) {
          list.push({ x: chosenSlots[i].x, y: chosenSlots[i].y, vx: 0, vy: 0, ang: (i * 0.85) % (Math.PI * 2), omega: 0, r, mass: 1.0, kind: chosenSlots[i].kind, pocketed: false });
        }
        km.coins = list;
        km.totalCoins = list.length;
      }

      function kmUpdateHud(bump = false) {
        const tEl = document.getElementById('km-turns-val');
        const cEl = document.getElementById('km-coins-val');
        const posLbl = document.getElementById('km-lbl-pos');
        const side = kmActiveSide();
        const isVert = side === 'left' || side === 'right';
        const en = settings.lang === 'en';
        if (posLbl) {
          posLbl.textContent = en ? (isVert ? 'SLIDE ↕' : 'SLIDE ↔') : (isVert ? 'GESER ↕' : 'GESER ↔');
        }
        const bL = document.getElementById('btn-km-pos-l');
        const bC = document.getElementById('btn-km-pos-c');
        const bR = document.getElementById('btn-km-pos-r');
        if (bL) bL.textContent = en ? (isVert ? 'Top' : 'Left') : (isVert ? 'Atas' : 'Kiri');
        if (bC) bC.textContent = en ? 'Mid' : 'Tengah';
        if (bR) bR.textContent = en ? (isVert ? 'Bot' : 'Right') : (isVert ? 'Bawah' : 'Kanan');
        if (km.mode === 'pvp') {
          const cnt = km.pvpCount || 2;
          const sc = km.pvpScores || [0, 0, 0, 0];
          const pnm = (Array.isArray(km.pvpNames) && km.pvpNames.length >= cnt) ? km.pvpNames : ['P1', 'P2', 'P3', 'P4'];
          if (cnt === 2) {
            document.getElementById('km-lbl-turns').textContent = (pnm[0] || 'P1').slice(0, 9);
            document.getElementById('km-lbl-coins').textContent = (pnm[1] || 'P2').slice(0, 9);
            tEl.textContent = String(sc[0] || 0);
            cEl.textContent = String(sc[1] || 0);
          } else {
            document.getElementById('km-lbl-turns').textContent = cnt === 3 ? 'P1•P2•P3' : `${(pnm[0] || 'P1').slice(0, 4)}•${(pnm[1] || 'P2').slice(0, 4)}`;
            document.getElementById('km-lbl-coins').textContent = cnt === 3 ? 'SISA' : `${(pnm[2] || 'P3').slice(0, 4)}•${(pnm[3] || 'P4').slice(0, 4)}`;
            tEl.textContent = cnt === 3 ? `${sc[0]}-${sc[1]}-${sc[2]}` : `${sc[0]}:${sc[1]}`;
            cEl.textContent = cnt === 3 ? String(Math.max(0, km.totalCoins - km.pocketedCount)) : `${sc[2]}:${sc[3]}`;
          }
          tEl.classList.remove('low');
          const turnNm = (pnm[(km.pvpTurn || 1) - 1] || `P${km.pvpTurn}`).slice(0, 8);
          document.getElementById('km-hud-tag').textContent = `${turnNm} (${kmSideLabel(kmActiveSide())})`;
        } else {
          document.getElementById('km-lbl-turns').textContent = settings.lang === 'en' ? 'Time' : 'Waktu';
          document.getElementById('km-lbl-coins').textContent = settings.lang === 'en' ? 'In' : 'Masuk';
          tEl.textContent = kmFmtTime(km.timeLeft);
          tEl.classList.toggle('low', km.timeLeft <= 15);
          cEl.textContent = km.mode === 'endless' ? String(km.endlessPocketed) : `${km.pocketedCount}/${km.totalCoins}`;
        }
        if (bump) { cEl.classList.remove('bump'); void cEl.offsetWidth; cEl.classList.add('bump'); }
      }

      function startKarambolMatch(mode = 'level', lvl = 1, pvpCount = null) {
        closeOverlays();
        km.mode = mode; km.pocketedCount = 0; km.endlessPocketed = 0;
        km.dragging = false; km.dragPtr = null; km.particles = []; km.popTexts = [];
        document.getElementById('km-pos-slider').value = '0';

        let seed = lvl * 4211 + 881;
        if (mode === 'daily') {
          const dLvl = 12 + (getDailySeed(501) % 30);
          km.level = dLvl; km.spec = buildKarambolLevelSpec(dLvl);
          km.spec.timeSec = Math.max(85, Math.round(110 * getDiff().timeMult));
          seed = getDailySeed(502);
          document.getElementById('km-hud-tag').textContent = 'DAILY';
        } else if (mode === 'pvp') {
          km.level = 1; km.spec = { level: 1, coinCount: 19, timeSec: 0, hasQueen: true, friction: 0.985 };
          km.pvpCount = Math.max(2, Math.min(4, pvpCount || km.pvpCount || 2));
          km.pvpTurn = 1; km.pvpScores = [0, 0, 0, 0]; km.p1Score = 0; km.p2Score = 0;
          seed = Math.floor(Math.random() * 999999);
          document.getElementById('km-hud-tag').textContent = settings.lang === 'en' ? 'P1 (Bottom)' : 'P1 (Bawah)';
        } else if (mode === 'endless') {
          km.level = 1; km.spec = applyDifficultyToSpec({ level: 1, coinCount: 19, timeSec: 95, hasQueen: true, friction: 0.985 });
          seed = Math.floor(Math.random() * 999999);
          document.getElementById('km-hud-tag').textContent = 'ENDLESS';
        } else {
          km.level = Math.max(1, Math.min(KM_TOTAL_LEVELS, lvl));
          km.spec = buildKarambolLevelSpec(km.level);
          document.getElementById('km-hud-tag').textContent = `LVL ${km.level}`;
        }

        km.timeLeft = km.spec.timeSec || 0;
        km.lastWholeSec = Math.ceil(km.timeLeft);
        const sDef = KM_STRIKERS.find(s => s.id === settings.kmStrikerId) || KM_STRIKERS[0];
        document.getElementById('km-hud-dot').style.background = sDef.dotBg;

        km.phase = 'aiming';
        showView('karambol');
        kmResize();
        kmSpawnRack(km.spec.coinCount, km.spec.hasQueen, seed);
        kmResetStriker();
        kmUpdateHud(false);

        if (typeof gnCoachMaybeStart === 'function') gnCoachMaybeStart('karambol');
      }

      function kmFinishMatch(isWin) {
        km.phase = 'ended';
        km.dragging = false;
        km.dragPtr = null;
        if (km.mode === 'pvp') {
          sound.playEnd(true);
          const cnt = km.pvpCount || 2;
          const sc = (km.pvpScores || [0, 0, 0, 0]).slice(0, cnt);
          const _enKm = settings.lang === 'en'; const pnm = (Array.isArray(km.pvpNames) && km.pvpNames.length >= cnt) ? km.pvpNames : (_enKm ? ['Player 1', 'Player 2', 'Player 3', 'Player 4'] : ['Pemain 1', 'Pemain 2', 'Pemain 3', 'Pemain 4']);
          const maxSc = Math.max(...sc);
          const winners = sc.map((v, i) => v === maxSc ? (pnm[i] || (_enKm ? `Player ${i + 1}` : `Pemain ${i + 1}`)) : null).filter(Boolean);
          const title = winners.length === 1 ? `${winners[0].toUpperCase()} ${_enKm ? 'WINS!' : 'MENANG!'}` : `${_enKm ? 'DRAW' : 'SERI'} (${winners.join(' & ')})!`;
          document.getElementById('km-end-badge').textContent = _enKm ? `PARTY PLAY (${cnt}P)` : `MAIN BARENG (${cnt}P)`;
          document.getElementById('km-end-title').textContent = title;
          document.getElementById('km-end-stars').innerHTML = `<span class="on">★</span><span class="on">★</span><span class="on">★</span>`;
          document.getElementById('km-end-sub').textContent = sc.map((v, i) => `${pnm[i] || ('P' + (i + 1))}: ${v}`).join('  •  ');
          document.getElementById('km-end-coins').textContent = sc.join(':');
          document.getElementById('km-end-turns').textContent = `${cnt}P`;
          document.getElementById('btn-km-end-next').style.display = 'none';
          document.getElementById('overlay-km-end').classList.remove('hidden');
          return;
        }
        const nextBtn = document.getElementById('btn-km-end-next');
        nextBtn.style.display = 'none';
        if (km.mode === 'endless') {
          window.gnReportWin?.('karambol',!!(isWin)); sound.playEnd(isWin);
          if (km.endlessPocketed > meta.kmEndless.bestPocketed) meta.kmEndless.bestPocketed = km.endlessPocketed;
          saveMeta();
          document.getElementById('km-end-badge').textContent = settings.lang === 'en' ? 'Endless Table' : 'Meja Endless';
          document.getElementById('km-end-title').textContent = settings.lang === 'en' ? "TIME'S UP!" : 'WAKTU HABIS!';
          document.getElementById('km-end-stars').innerHTML = `<span class="on">★</span>`;
          document.getElementById('km-end-sub').textContent = t('kmEndlessSub')(km.endlessPocketed);
          document.getElementById('km-end-coins').textContent = String(km.endlessPocketed);
          document.getElementById('km-end-turns').textContent = String(meta.kmEndless.bestPocketed);
        } else {
          const prog = km.totalCoins > 0 ? km.pocketedCount / km.totalCoins : 0;
          const partial = !isWin && km.mode === 'level' && prog >= 0.45;
          if (partial) isWin = true;
          window.gnReportWin?.('karambol',!!(isWin)); sound.playEnd(isWin);
          let earned = 0;
          if (isWin) {
            if (km.mode === 'daily') { earned = 3; claimDailyBonus('karambol'); }
            else {
              if (partial) earned = prog >= 0.75 ? 2 : 1;
              else {
                earned = 3;
              }
              const prev = Number(meta.kmLevels.stars[String(km.level)]) || 0;
              if (earned > prev) meta.kmLevels.stars[String(km.level)] = earned;
              if (km.level >= meta.kmLevels.highestUnlocked && km.level < KM_TOTAL_LEVELS) meta.kmLevels.highestUnlocked = km.level + 1;
              saveMeta();
              if (km.level < KM_TOTAL_LEVELS) { nextBtn.style.display = ''; nextBtn.textContent = `${t('nextLevel')} (${km.level + 1})`; }
            }
          }
          const pct = Math.min(99, Math.round(prog * 100));
          document.getElementById('km-end-badge').textContent = km.mode === 'daily' ? `${t('dailyTitle')} • ${getTodayKey()}` : `Level ${km.level}`;
          document.getElementById('km-end-title').textContent = partial
            ? (settings.lang === 'en' ? 'NICE RUN!' : 'LUMAYAN! LULUS')
            : (isWin ? (settings.lang === 'en' ? 'BOARD CLEARED!' : 'BERSIH SEMUA!') : (settings.lang === 'en' ? "TIME'S UP!" : 'WAKTU HABIS!'));
          document.getElementById('km-end-stars').innerHTML = [1, 2, 3].map(n => `<span class="${n <= earned ? 'on' : ''}">★</span>`).join('');
          document.getElementById('km-end-sub').textContent = partial
            ? (settings.lang === 'en' ? `Level cleared! You pocketed ${pct}% of the coins. Try again for more stars!` : `Level lulus! Kamu memasukkan ${pct}% keping. Coba lagi buat bintang lebih banyak!`)
            : (isWin ? t('kmWinSub') : t('kmLoseSub'));
          document.getElementById('km-end-coins').textContent = `${km.pocketedCount}/${km.totalCoins}`;
          document.getElementById('km-end-turns').textContent = kmFmtTime(km.timeLeft);
        }
        document.getElementById('overlay-km-end').classList.remove('hidden');
      }

      function kmUpdate(dt) {
        if (km.phase === 'paused' || km.phase === 'ended') { km.dragging = false; km.dragPtr = null; return; }
        km.time += dt;
        if (km.mode !== 'pvp' && km.spec && km.spec.timeSec > 0) {
          km.timeLeft -= dt;
          const whole = Math.max(0, Math.ceil(km.timeLeft));
          if (whole !== km.lastWholeSec) {
            km.lastWholeSec = whole;
            kmUpdateHud(false);
            if (whole > 0 && whole <= 5) sound.playBeep(whole <= 2);
          }
          if (km.timeLeft <= 0) {
            km.timeLeft = 0;
            kmUpdateHud(false);
            kmFinishMatch(false);
            return;
          }
        }

        if (km.phase === 'moving') {
          const innerL = kmView.bx + kmView.rim;
          const innerR = kmView.bx + kmView.size - kmView.rim;
          const innerT = kmView.by + kmView.rim;
          const innerB = kmView.by + kmView.size - kmView.rim;
          const pockets = kmPockets();
          const all = km.striker && km.striker.inPlay ? [km.striker, ...km.coins.filter(c => !c.pocketed)] : km.coins.filter(c => !c.pocketed);

          // Sub-stepped rigid-body 2D disc physics with spin (omega, I = 0.5 * m * r^2)
          const steps = 4;
          const subDt = dt / steps;
          const damp = Math.pow(km.spec.friction, dt * 60 / steps);
          const spinDamp = Math.pow(0.985, dt * 60 / steps);
          const muWall = 0.24;
          const muDisc = 0.28;

          const applyWallImpact = (b, nx, ny) => {
            const vn = b.vx * nx + b.vy * ny;
            if (vn >= 0) return;
            const restitution = 0.82;
            const jn = -(1 + restitution) * vn * b.mass;
            b.vx += (jn / b.mass) * nx;
            b.vy += (jn / b.mass) * ny;
            // Tangent vector t = (-ny, nx); rim contact at -r*n has tangential velocity v*t - omega*r
            const tx = -ny, ty = nx;
            const vt = b.vx * tx + b.vy * ty - (b.omega || 0) * b.r;
            // Effective tangential mass for disc against static wall: 1/m + r^2/I = 3/m
            const jtRaw = -(vt * b.mass) / 3;
            const maxJt = muWall * Math.abs(jn);
            const jt = Math.max(-maxJt, Math.min(maxJt, jtRaw));
            b.vx += (jt / b.mass) * tx;
            b.vy += (jt / b.mass) * ty;
            b.omega = (b.omega || 0) - (2 * jt) / (b.mass * b.r);
            if (Math.abs(vn) > 60) sound.playCarromClack(Math.min(0.65, Math.abs(vn) / 620));
          };

          for (let st = 0; st < steps; st++) {
            for (const b of all) {
              if (b.pocketed || (b === km.striker && !b.inPlay)) continue;
              b.x += b.vx * subDt;
              b.y += b.vy * subDt;
              b.ang = (b.ang || 0) + (b.omega || 0) * subDt;

              // Subtle powder curve drift from heavy disc spin
              if (Math.abs(b.omega || 0) > 0.35) {
                const curve = (b.omega || 0) * 0.0042 * subDt;
                const vx0 = b.vx, vy0 = b.vy;
                b.vx -= vy0 * curve;
                b.vy += vx0 * curve;
              }

              b.vx *= damp;
              b.vy *= damp;
              b.omega = (b.omega || 0) * spinDamp;

              // Cushion wall bounce with spin & side-spin ("English") transfer
              if (b.x - b.r < innerL) { b.x = innerL + b.r; applyWallImpact(b, 1, 0); if (b !== km.striker) b.wallBounced = true; }
              if (b.x + b.r > innerR) { b.x = innerR - b.r; applyWallImpact(b, -1, 0); if (b !== km.striker) b.wallBounced = true; }
              if (b.y - b.r < innerT) { b.y = innerT + b.r; applyWallImpact(b, 0, 1); if (b !== km.striker) b.wallBounced = true; }
              if (b.y + b.r > innerB) { b.y = innerB - b.r; applyWallImpact(b, 0, -1); if (b !== km.striker) b.wallBounced = true; }

              // Check 4 corner pockets!
              for (const pk of pockets) {
                if (Math.hypot(b.x - pk.x, b.y - pk.y) < kmView.pR * 0.96) {
                  if (b === km.striker) {
                    b.inPlay = false; km.strikerFoul = true;
                    sound.playStoneThud(220); gnShake(5, 0.14);
                    if (km.mode !== 'pvp') { km.timeLeft = Math.max(0.1, km.timeLeft - 5); km.lastWholeSec = Math.ceil(km.timeLeft); kmUpdateHud(false); }
                    km.popTexts.push({ x: pk.x, y: pk.y, vy: -32, text: km.mode === 'pvp' ? 'FOUL! STRIKER MASUK!' : 'FOUL! -5 DETIK!', color: '#ff8c7a', life: 0, maxLife: 1.0 });
                  } else {
                    b.pocketed = true; km.pocketedThisShot += 1; km.pocketedCount += 1; km.endlessPocketed += 1;
                    if (km.mode === 'pvp') {
                      const pts = b.kind === 'queen' ? 3 : 1;
                      if (!km.pvpScores) km.pvpScores = [0, 0, 0, 0];
                      km.pvpScores[(km.pvpTurn || 1) - 1] += pts;
                      km.p1Score = km.pvpScores[0]; km.p2Score = km.pvpScores[1];
                    }
                    const isBankBonus = km.mode === 'endless' && b.wallBounced && b.kind !== 'queen';
                    sound.playCollect(b.kind === 'queen' ? 3 : (isBankBonus ? 2 : 1)); doVibrate(14);
                    if (km.mode === 'endless' && b.kind === 'queen') { km.timeLeft += 12; kmUpdateHud(false); }
                    else if (isBankBonus) { km.timeLeft += 3; kmUpdateHud(false); }
                    const popTxt = b.kind === 'queen'
                      ? (settings.lang === 'en' ? 'RED QUEEN! ' : 'RAJA MERAH! ')
                      : (isBankBonus ? (settings.lang === 'en' ? 'BANK SHOT! +3s ★' : 'PANTUL DINDING! +3d ★') : 'MASUK! ');
                    km.popTexts.push({ x: pk.x, y: pk.y, vy: -38, text: popTxt, color: (b.kind === 'queen' || isBankBonus) ? '#ffe066' : '#8ff59f', life: 0, maxLife: 0.98 });
                    if (window.MangaFX) {
                      if (b.kind === 'queen') window.MangaFX.banner('karambol', settings.lang === 'en' ? 'RED QUEEN!!' : 'RAJA MERAH!!', '+3 POIN!', { icon: 'queen', color: '#ff2e3b', dur: 0.88 });
                      else if (isBankBonus) window.MangaFX.word('karambol', 'BANK SHOT!', pk.x, pk.y, { color: '#ff2e3b', size: 30 });
                      else window.MangaFX.word('karambol', 'CLACK!', pk.x, pk.y, { color: '#f59e0b', size: 26, shards: 8 });
                    }
                    for (let k = 0; k < 10; k++) {
                      const a = Math.random() * Math.PI * 2, sp = 40 + Math.random() * 90;
                      km.particles.push({ x: pk.x, y: pk.y, vx: Math.cos(a)*sp, vy: Math.sin(a)*sp, r: 3, col: b.kind === 'queen' ? '#ef4444' : '#ffe8b8', life: 0, maxLife: 0.45 });
                    }
                    kmUpdateHud(true);
                  }
                  break;
                }
              }
            }

            // Pairwise disc collisions
            for (let i = 0; i < all.length; i++) {
              const a = all[i];
              if (a.pocketed || (a === km.striker && !a.inPlay)) continue;
              for (let j = i + 1; j < all.length; j++) {
                const b = all[j];
                if (b.pocketed || (b === km.striker && !b.inPlay)) continue;
                const dx = b.x - a.x, dy = b.y - a.y;
                const d = Math.hypot(dx, dy);
                const minD = a.r + b.r;
                if (d > 0.001 && d < minD) {
                  const nx = dx / d, ny = dy / d;
                  const overlap = minD - d;
                  const totalInv = 1 / a.mass + 1 / b.mass;
                  a.x -= nx * overlap * ((1 / a.mass) / totalInv);
                  a.y -= ny * overlap * ((1 / a.mass) / totalInv);
                  b.x += nx * overlap * ((1 / b.mass) / totalInv);
                  b.y += ny * overlap * ((1 / b.mass) / totalInv);
                  const rvx = b.vx - a.vx, rvy = b.vy - a.vy;
                  const vn = rvx * nx + rvy * ny;
                  if (vn < 0) {
                    const jn = -(1.88 * vn) / totalInv;
                    a.vx -= (jn / a.mass) * nx; a.vy -= (jn / a.mass) * ny;
                    b.vx += (jn / b.mass) * nx; b.vy += (jn / b.mass) * ny;

                    // Tangential friction impulse transfers spin between colliding carrom discs!
                    const tx = -ny, ty = nx;
                    const vt = (rvx * tx + rvy * ty) - (b.omega || 0) * b.r - (a.omega || 0) * a.r;
                    const jtRaw = -vt / (3 * totalInv);
                    const maxJt = muDisc * Math.abs(jn);
                    const jt = Math.max(-maxJt, Math.min(maxJt, jtRaw));

                    a.vx -= (jt / a.mass) * tx; a.vy -= (jt / a.mass) * ty;
                    b.vx += (jt / b.mass) * tx; b.vy += (jt / b.mass) * ty;
                    a.omega = (a.omega || 0) - (2 * jt) / (a.mass * a.r);
                    b.omega = (b.omega || 0) - (2 * jt) / (b.mass * b.r);

                    if (Math.abs(vn) > 45) {
                      sound.playCarromClack(Math.min(1, Math.abs(vn) / 480));
                      if (Math.abs(vn) > 220 && st === 0 && km.particles.length < 40) {
                        const cxHit = a.x + nx * a.r, cyHit = a.y + ny * a.r;
                        for (let sp = 0; sp < 3; sp++) {
                          const pa = Math.random() * Math.PI * 2, pspd = 25 + Math.random() * 55;
                          km.particles.push({ x: cxHit, y: cyHit, vx: Math.cos(pa) * pspd, vy: Math.sin(pa) * pspd, r: 1.8, col: 'rgba(255, 250, 235, 0.85)', life: 0, maxLife: 0.24 });
                        }
                      }
                    }
                  }
                }
              }
            }
          }

          // Check if all discs have settled (both linear glide & visible spin)
          let anyMoving = false;
          for (const b of all) {
            if (b.pocketed || (b === km.striker && !b.inPlay)) continue;
            const linSpd = Math.hypot(b.vx, b.vy);
            if (linSpd > 9 || (linSpd > 2.5 && Math.abs(b.omega || 0) > 0.6)) {
              anyMoving = true;
              break;
            } else {
              b.vx = 0; b.vy = 0;
              b.omega = (b.omega || 0) * 0.82;
              if (Math.abs(b.omega) < 0.18) b.omega = 0;
            }
          }

          if (!anyMoving) {
            if (km.mode === 'pvp' && km.strikerFoul) {
              if (!km.pvpScores) km.pvpScores = [0, 0, 0, 0];
              km.pvpScores[km.pvpTurn - 1] = Math.max(0, km.pvpScores[km.pvpTurn - 1] - 1);
              km.p1Score = km.pvpScores[0]; km.p2Score = km.pvpScores[1];
            }
            const rem = km.coins.filter(c => !c.pocketed).length;
            if (rem === 0) {
              if (km.mode === 'endless') {
                km.timeLeft += 40;
                meta.bonusStars += 1; saveMeta();
                kmSpawnRack(19, true, Math.floor(Math.random() * 999999));
                kmResetStriker(); km.phase = 'aiming'; kmUpdateHud(true);
                showToast('Papan Baru (19 Keping)! +40 Detik & +1 ★!', 2000);
                return;
              } else {
                kmFinishMatch(true); return;
              }
            }
            if (km.mode === 'pvp') {
              const cnt = km.pvpCount || 2;
              if (!km.pvpScores) km.pvpScores = [0, 0, 0, 0];
              if (km.strikerFoul) {
                km.pvpTurn = (km.pvpTurn % cnt) + 1;
                showToast(settings.lang === 'en' ? `Foul! P${km.pvpTurn}'s turn (${kmSideLabel(kmActiveSide())})!` : `Foul! Giliran P${km.pvpTurn} (${kmSideLabel(kmActiveSide())})!`, 1400);
              } else if (km.pocketedThisShot === 0) {
                km.pvpTurn = (km.pvpTurn % cnt) + 1;
                showToast(settings.lang === 'en' ? `P${km.pvpTurn}'s turn (${kmSideLabel(kmActiveSide())})!` : `Giliran P${km.pvpTurn} (${kmSideLabel(kmActiveSide())})!`, 1300);
              } else {
                showToast(settings.lang === 'en' ? `P${km.pvpTurn} pocketed! Bonus shot!` : `P${km.pvpTurn} masuk! Bonus jalan lagi!`, 1300);
              }
              document.getElementById('km-pos-slider').value = '0';
              kmUpdateHud(false);
            } else {
              kmUpdateHud(false);
            }
            kmResetStriker();
            km.phase = 'aiming';
          }
        }

        for (let i = km.particles.length - 1; i >= 0; i--) {
          const p = km.particles[i]; p.life += dt;
          if (p.life >= p.maxLife) km.particles.splice(i, 1);
          else { p.x += p.vx * dt; p.y += p.vy * dt; }
        }
        for (let i = km.popTexts.length - 1; i >= 0; i--) {
          const ft = km.popTexts[i]; ft.life += dt;
          if (ft.life >= ft.maxLife) km.popTexts.splice(i, 1);
          else ft.y += ft.vy * dt;
        }
      }

      function kmRender() {
        const c = kmCtx, w = kmView.w, h = kmView.h, bx = kmView.bx, by = kmView.by, sz = kmView.size, rim = kmView.rim;
        c.setTransform(kmView.dpr, 0, 0, kmView.dpr, 0, 0);

        const kmBgId = typeof gnGetActiveBgId === 'function' ? gnGetActiveBgId('karambol') : 'posronda';
        if (typeof gnDrawIndonesianBg === 'function') {
          gnDrawIndonesianBg(c, w, h, kmBgId, km.time);
        } else {
          const bg = c.createRadialGradient(w * 0.5, h * 0.45, 40, w * 0.5, h * 0.5, Math.max(w, h) * 0.78);
          bg.addColorStop(0, '#3a2d24'); bg.addColorStop(1, '#17110d');
          c.fillStyle = bg; c.fillRect(0, 0, w, h);
        }

        const kbDef = (typeof KM_BOARDS !== 'undefined' && KM_BOARDS.find(x => x.id === settings.kmBoardId)) || {
          frameA: '#7a4522', frameB: '#4f2911', frameEdge: '#2e1607', brass: '#eab308', deckA: '#f8e6c1', deckB: '#dfbe88'
        };

        const _kmBMap = { jati: 0, mahoni: 1, sonokeling: 2, bambu: 3, cendana: 4 };
        const _kmBIdx = _kmBMap[settings.kmBoardId] !== undefined ? _kmBMap[settings.kmBoardId] : 0;
        const _hasNbKmBoard = false; // v202: classic procedural carrom board
        if (_hasNbKmBoard) {
          c.save();
          c.fillStyle = 'rgba(0, 0, 0, 0.46)';
          c.beginPath(); c.roundRect(bx + 4, by + 10, sz, sz, 14); c.fill();
          window.GN_NB.drawCell(c, 'km_boards', 3, 2, _kmBIdx, bx - 4, by - 4, sz + 8, sz + 8);
          c.restore();
        }
        if (!_hasNbKmBoard) {
        c.save();
        // Ground contact shadow + 3D lower wood thickness
        c.fillStyle = 'rgba(0, 0, 0, 0.50)';
        c.beginPath(); c.roundRect(bx + 3, by + 10, sz, sz, 11); c.fill();
        c.fillStyle = kbDef.frameEdge;
        c.beginPath(); c.roundRect(bx, by + 5, sz, sz, 10); c.fill();

        // Rich Brown Wooden Karambol Rim Frame!
        const fg = c.createLinearGradient(bx, by, bx + sz, by + sz);
        fg.addColorStop(0, kbDef.frameA);
        fg.addColorStop(0.52, kbDef.frameB);
        fg.addColorStop(1, kbDef.frameEdge);
        c.fillStyle = fg;
        c.beginPath(); c.roundRect(bx, by, sz, sz, 10); c.fill();
        c.strokeStyle = 'rgba(255, 224, 178, 0.28)';
        c.lineWidth = 1.8;
        c.stroke();


        const innerX = bx + rim, innerY = by + rim, innerSz = sz - rim * 2;
        const pg = c.createRadialGradient(bx + sz * 0.48, by + sz * 0.46, 14, bx + sz * 0.5, by + sz * 0.5, innerSz * 0.72);
        pg.addColorStop(0, kbDef.deckA); pg.addColorStop(0.62, kbDef.deckB); pg.addColorStop(1, '#cfa96e');
        c.fillStyle = pg; c.fillRect(innerX, innerY, innerSz, innerSz);
        c.strokeStyle = 'rgba(130, 88, 38, 0.06)'; c.lineWidth = 1;
        for (let gy = innerY + 10; gy < innerY + innerSz; gy += 11) {
          c.beginPath(); c.moveTo(innerX, gy); c.lineTo(innerX + innerSz, gy); c.stroke();
        }
        c.strokeStyle = '#181410'; c.lineWidth = 2; c.strokeRect(innerX, innerY, innerSz, innerSz);
        c.restore();

        const cx = bx + sz * 0.5, cy = by + sz * 0.5;
        const blOff = innerSz * 0.145, blSpan = innerSz * 0.305, blGap = Math.max(5.5, innerSz * 0.02), dotR = blGap * 1.02;
        c.save();
        c.strokeStyle = '#1a1510'; c.lineWidth = 1.7;
        for (const sgn of [-1, 1]) {
          const y0 = cy + sgn * (innerSz * 0.5 - blOff);
          c.beginPath();
          c.moveTo(cx - blSpan, y0 - blGap); c.lineTo(cx + blSpan, y0 - blGap);
          c.moveTo(cx - blSpan, y0 + blGap); c.lineTo(cx + blSpan, y0 + blGap); c.stroke();
          for (const ex of [cx - blSpan, cx + blSpan]) {
            c.fillStyle = '#c8231d'; c.beginPath(); c.arc(ex, y0, dotR, 0, Math.PI * 2); c.fill();
            c.strokeStyle = '#1a1510'; c.lineWidth = 1.5; c.stroke();
          }
        }
        for (const sgn of [-1, 1]) {
          const x0 = cx + sgn * (innerSz * 0.5 - blOff);
          c.beginPath();
          c.moveTo(x0 - blGap, cy - blSpan); c.lineTo(x0 - blGap, cy + blSpan);
          c.moveTo(x0 + blGap, cy - blSpan); c.lineTo(x0 + blGap, cy + blSpan); c.stroke();
          for (const ey of [cy - blSpan, cy + blSpan]) {
            c.fillStyle = '#c8231d'; c.beginPath(); c.arc(x0, ey, dotR, 0, Math.PI * 2); c.fill();
            c.strokeStyle = '#1a1510'; c.lineWidth = 1.5; c.stroke();
          }
        }

        const pks = kmPockets();
        for (const pk of pks) {
          const ang = Math.atan2(cy - pk.y, cx - pk.x);
          const sx = pk.x + Math.cos(ang) * (kmView.pR + 12), sy = pk.y + Math.sin(ang) * (kmView.pR + 12);
          const ex = pk.x + Math.cos(ang) * (innerSz * 0.31), ey = pk.y + Math.sin(ang) * (innerSz * 0.31);
          c.strokeStyle = '#1a1510'; c.lineWidth = 1.6;
          c.beginPath(); c.moveTo(sx, sy); c.lineTo(ex, ey); c.stroke();
          c.beginPath(); c.arc(ex, ey, innerSz * 0.056, ang - 2.15, ang + 2.15); c.stroke();
          c.beginPath();
          c.moveTo(sx + Math.cos(ang + 0.5) * 7, sy + Math.sin(ang + 0.5) * 7);
          c.lineTo(sx, sy);
          c.lineTo(sx + Math.cos(ang - 0.5) * 7, sy + Math.sin(ang - 0.5) * 7); c.stroke();
        }

        const roseR = innerSz * 0.145;
        c.strokeStyle = '#1a1510'; c.lineWidth = 1.8;
        c.beginPath(); c.arc(cx, cy, roseR, 0, Math.PI * 2); c.stroke();
        for (let i = 0; i < 8; i++) {
          const a = i * Math.PI / 4, isMain = i % 2 === 0;
          const tip = isMain ? roseR * 0.96 : roseR * 0.82, mid = roseR * 0.25;
          c.fillStyle = isMain ? '#c8231d' : '#181410';
          c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a) * tip, cy + Math.sin(a) * tip); c.lineTo(cx + Math.cos(a + 0.26) * mid, cy + Math.sin(a + 0.26) * mid); c.closePath(); c.fill();
          c.fillStyle = '#f8e6c1';
          c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a) * tip, cy + Math.sin(a) * tip); c.lineTo(cx + Math.cos(a - 0.26) * mid, cy + Math.sin(a - 0.26) * mid); c.closePath(); c.fill();
          c.strokeStyle = '#181410'; c.lineWidth = 1.1;
          c.beginPath(); c.moveTo(cx + Math.cos(a - 0.26) * mid, cy + Math.sin(a - 0.26) * mid); c.lineTo(cx + Math.cos(a) * tip, cy + Math.sin(a) * tip); c.lineTo(cx + Math.cos(a + 0.26) * mid, cy + Math.sin(a + 0.26) * mid); c.stroke();
        }
        c.fillStyle = '#c8231d'; c.beginPath(); c.arc(cx, cy, roseR * 0.22, 0, Math.PI * 2); c.fill();
        c.strokeStyle = '#181410'; c.lineWidth = 1.5; c.stroke();
        c.restore();

        for (const pk of pks) {
          c.save();
          c.fillStyle = '#171514'; c.beginPath(); c.arc(pk.x, pk.y, kmView.pR, 0, Math.PI * 2); c.fill();
          c.clip();
          c.strokeStyle = 'rgba(210, 200, 185, 0.24)'; c.lineWidth = 1;
          for (let d = -kmView.pR; d <= kmView.pR; d += 4.5) {
            c.beginPath(); c.moveTo(pk.x + d, pk.y - kmView.pR); c.lineTo(pk.x + d + kmView.pR, pk.y + kmView.pR); c.stroke();
            c.beginPath(); c.moveTo(pk.x + d, pk.y + kmView.pR); c.lineTo(pk.x + d + kmView.pR, pk.y - kmView.pR); c.stroke();
          }
          c.restore();
          c.strokeStyle = '#2c2520'; c.lineWidth = 2;
          c.beginPath(); c.arc(pk.x, pk.y, kmView.pR, 0, Math.PI * 2); c.stroke();
        }
        } // end procedural carrom board fallback

        if (km.phase === 'aiming' && km.dragging && km.striker) {
          const dx = km.striker.x - km.dragX, dy = km.striker.y - km.dragY;
          const dist = Math.min(130, Math.hypot(dx, dy));
          if (dist > 10 && settings.aimGuide) {
            const ang = Math.atan2(dy, dx);
            const dirX = Math.cos(ang), dirY = Math.sin(ang);
            let maxLine = 48 + dist * 1.55;
            let hitCoin = null;
            for (const cn of km.coins) {
              if (cn.pocketed) continue;
              const ox = cn.x - km.striker.x, oy = cn.y - km.striker.y;
              const proj = ox * dirX + oy * dirY;
              if (proj <= 0) continue;
              const perpSq = ox * ox + oy * oy - proj * proj;
              const sumR = km.striker.r + cn.r;
              if (perpSq < sumR * sumR) {
                const hitD = proj - Math.sqrt(sumR * sumR - perpSq);
                if (hitD > 0 && hitD < maxLine) { maxLine = hitD; hitCoin = cn; }
              }
            }
            const gx = km.striker.x + dirX * maxLine;
            const gy = km.striker.y + dirY * maxLine;
            c.save(); c.strokeStyle = 'rgba(200, 35, 29, 0.82)'; c.lineWidth = 3; c.setLineDash([7, 7]);
            c.beginPath(); c.moveTo(km.striker.x, km.striker.y);
            c.lineTo(gx, gy);
            c.stroke(); c.setLineDash([]);
            // v198: Crisp directional arrowhead at tip of pull-back trajectory!
            const ahLen = 13, ahW = 7;
            c.fillStyle = '#c8231d';
            c.strokeStyle = '#fffaf0';
            c.lineWidth = 1.6;
            c.beginPath();
            c.moveTo(gx + dirX * 4, gy + dirY * 4);
            c.lineTo(gx - dirX * ahLen + dirY * ahW, gy - dirY * ahLen - dirX * ahW);
            c.lineTo(gx - dirX * (ahLen * 0.72), gy - dirY * (ahLen * 0.72));
            c.lineTo(gx - dirX * ahLen - dirY * ahW, gy - dirY * ahLen + dirX * ahW);
            c.closePath();
            c.fill(); c.stroke();
            if (hitCoin) {
              c.strokeStyle = 'rgba(24, 20, 16, 0.58)'; c.lineWidth = 1.6;
              c.beginPath(); c.arc(gx, gy, km.striker.r, 0, Math.PI * 2); c.stroke();
              const nx = hitCoin.x - gx, ny = hitCoin.y - gy, nLen = Math.hypot(nx, ny) || 1;
              c.strokeStyle = 'rgba(200, 35, 29, 0.72)'; c.lineWidth = 2.2;
              c.beginPath(); c.moveTo(hitCoin.x, hitCoin.y);
              c.lineTo(hitCoin.x + (nx / nLen) * (18 + dist * 0.2), hitCoin.y + (ny / nLen) * (18 + dist * 0.2));
              c.stroke();
            }
            c.strokeStyle = 'rgba(24, 20, 16, 0.55)'; c.lineWidth = 2;
            c.beginPath(); c.arc(km.striker.x, km.striker.y, km.striker.r + 5 + dist * 0.14, 0, Math.PI * 2); c.stroke();
            c.restore();
          }
        }

        function drawCarromCoin(b, colMain, colDark, colGroove, colHi, rowIdx) {
          c.fillStyle = 'rgba(24, 14, 6, 0.32)';
          c.beginPath(); c.arc(b.x + 2, b.y + 3, b.r, 0, Math.PI * 2); c.fill();
          if (false && window.GN_NB && window.GN_NB.img('km_pieces_cycle') && rowIdx !== undefined) {
            const fr = ((Math.floor((b.ang || 0) / (Math.PI / 4)) % 8) + 8) % 8;
            const d = b.r * 2.18;
            c.save();
            c.translate(b.x, b.y);
            window.GN_NB.drawCell(c, 'km_pieces_cycle', 8, 8, rowIdx * 8 + fr, -d * 0.5, -d * 0.5, d, d);
            c.restore();
            return;
          }
          c.save();
          c.translate(b.x, b.y);
          c.rotate(b.ang || 0);
          const g = c.createRadialGradient(-b.r * 0.3, -b.r * 0.3, b.r * 0.1, 0, 0, b.r);
          g.addColorStop(0, colHi); g.addColorStop(0.65, colMain); g.addColorStop(1, colDark);
          c.fillStyle = g; c.beginPath(); c.arc(0, 0, b.r, 0, Math.PI * 2); c.fill();
          c.strokeStyle = colDark; c.lineWidth = 1.6; c.stroke();
          c.strokeStyle = colGroove; c.lineWidth = 1.35;
          c.beginPath(); c.arc(0, 0, b.r * 0.72, 0, Math.PI * 2); c.stroke();
          c.beginPath(); c.arc(0, 0, b.r * 0.44, 0, Math.PI * 2); c.stroke();
          c.beginPath(); c.arc(0, 0, b.r * 0.18, 0, Math.PI * 2); c.stroke();
          // Authentic turned-wood grain streaks & subtle rim notch so spin rotation is clearly visible!
          c.strokeStyle = colHi;
          c.globalAlpha = 0.36;
          c.lineWidth = 1.3;
          c.beginPath(); c.arc(0, 0, b.r * 0.58, -0.45, 0.55); c.stroke();
          c.beginPath(); c.arc(0, 0, b.r * 0.58, Math.PI - 0.35, Math.PI + 0.45); c.stroke();
          c.globalAlpha = 0.55;
          c.fillStyle = colHi;
          c.beginPath(); c.arc(b.r * 0.58, 0, Math.max(1.2, b.r * 0.11), 0, Math.PI * 2); c.fill();
          c.restore();
        }
        for (const cn of km.coins) {
          if (cn.pocketed) continue;
          if (cn.kind === 'queen') drawCarromCoin(cn, '#c8282b', '#6e1114', '#f48c8e', '#ec5255', 2);
          else if (cn.kind === 'white') drawCarromCoin(cn, '#b8683b', '#633116', '#e6ad82', '#d98f60', 0);
          else drawCarromCoin(cn, '#2a2422', '#0d0b0a', '#5c524d', '#473e3b', 1);
        }

        if (km.striker && km.striker.inPlay) {
          const st = km.striker;
          if (false && window.GN_NB && window.GN_NB.img('km_pieces_cycle')) {
            const sMap = { gading: 3, merah: 4, giok: 5, biru: 6, emas: 7 };
            const sRow = sMap[settings.kmStrikerId] !== undefined ? sMap[settings.kmStrikerId] : 3;
            const fr = ((Math.floor((st.ang || 0) / (Math.PI / 4)) % 8) + 8) % 8;
            const d = st.r * 2.22;
            c.save();
            c.fillStyle = 'rgba(20, 12, 6, 0.38)';
            c.beginPath(); c.arc(st.x + 2.5, st.y + 3.5, st.r, 0, Math.PI * 2); c.fill();
            c.translate(st.x, st.y);
            window.GN_NB.drawCell(c, 'km_pieces_cycle', 8, 8, sRow * 8 + fr, -d * 0.5, -d * 0.5, d, d);
            c.restore();
          } else {
          const sDef = KM_STRIKERS.find(s => s.id === settings.kmStrikerId) || KM_STRIKERS[0];
          c.save();
          c.fillStyle = 'rgba(20, 12, 6, 0.36)';
          c.beginPath(); c.arc(st.x + 2.5, st.y + 3.5, st.r, 0, Math.PI * 2); c.fill();
          c.fillStyle = sDef.col || '#fef7e0';
          c.beginPath(); c.arc(st.x, st.y, st.r, 0, Math.PI * 2); c.fill();
          c.strokeStyle = sDef.rim || '#b45309'; c.lineWidth = 2.4; c.stroke();
          c.translate(st.x, st.y);
          c.rotate(st.ang || 0);
          c.fillStyle = sDef.rim || '#b45309';
          for (let i = 0; i < 8; i++) {
            const a = i * Math.PI / 4;
            c.save(); c.rotate(a);
            c.beginPath(); c.ellipse(st.r * 0.56, 0, st.r * 0.28, st.r * 0.12, 0, 0, Math.PI * 2); c.fill();
            c.restore();
          }
          c.fillStyle = sDef.col || '#fef7e0'; c.beginPath(); c.arc(0, 0, st.r * 0.36, 0, Math.PI * 2); c.fill();
          c.strokeStyle = sDef.rim || '#b45309'; c.lineWidth = 1.4; c.stroke();
          c.fillStyle = sDef.star || '#dc2626'; c.beginPath(); c.arc(0, 0, st.r * 0.16, 0, Math.PI * 2); c.fill();
          c.restore();
        
          }
        }

        for (const p of km.particles) {
          c.save(); c.globalAlpha = Math.max(0, 1 - p.life / p.maxLife);
          c.fillStyle = p.col; c.beginPath(); c.arc(p.x, p.y, p.r, 0, Math.PI * 2); c.fill(); c.restore();
        }
        for (const ft of km.popTexts) {
          gnDrawComicPop(c, ft.x, ft.y, ft.text, ft.col || '#ffe066', ft.life / Math.max(0.01, ft.maxLife), { size: 21 });
        }
      }

      document.getElementById('km-pos-slider').addEventListener('input', (e) => {
        if (km.phase !== 'aiming' || !km.striker) return;
        const frac = Number(e.target.value) / 100;
        const pos = kmStrikerPos(frac);
        km.striker.x = pos.x; km.striker.y = pos.y;
      });

      kmCanvas.addEventListener('pointerdown', (e) => {
        sound.unlock();
        if (activeView !== 'karambol' || km.phase !== 'aiming' || !km.striker) return;
        const rect = kmCanvas.getBoundingClientRect();
        const x = e.clientX - rect.left, y = e.clientY - rect.top;
        km.dragging = true; km.dragPtr = e.pointerId; km.dragStartX = x; km.dragStartY = y; km.dragX = x; km.dragY = y;
        if (kmCanvas.setPointerCapture) { try { kmCanvas.setPointerCapture(e.pointerId); } catch (_) {} }
      });
      kmCanvas.addEventListener('pointermove', (e) => {
        if (!km.dragging || e.pointerId !== km.dragPtr) return;
        const rect = kmCanvas.getBoundingClientRect();
        km.dragX = e.clientX - rect.left; km.dragY = e.clientY - rect.top;
      });
      function kmEndDrag(e, cancelled = false) {
        if (!km.dragging || e.pointerId !== km.dragPtr) return;
        km.dragging = false; km.dragPtr = null;
        if (cancelled || km.phase !== 'aiming' || !km.striker) return;
        const dx = km.striker.x - km.dragX, dy = km.striker.y - km.dragY;
        const dist = Math.min(130, Math.hypot(dx, dy));
        if (dist < 14) return;
        const sDef = KM_STRIKERS.find(s => s.id === settings.kmStrikerId) || KM_STRIKERS[0];
        const spd = (dist / 130) * 860 * sDef.pow;
        const ang = Math.atan2(dy, dx);
        km.striker.vx = Math.cos(ang) * spd;
        km.striker.vy = Math.sin(ang) * spd;
        // Natural finger-flick spin (English) from pull offset + flick impulse
        const pullOffX = km.dragStartX - km.striker.x, pullOffY = km.dragStartY - km.striker.y;
        const crossCurl = (pullOffX * dy - pullOffY * dx) / Math.max(400, dist * 24);
        const baseSpin = (spd / Math.max(12, km.striker.r)) * 0.22 * (Math.cos(ang) >= 0 ? 1 : -1);
        km.striker.omega = Math.max(-24, Math.min(24, baseSpin + crossCurl * 12));
        km.pocketedThisShot = 0; km.strikerFoul = false;
        for (const cn of km.coins) cn.wallBounced = false;
        km.phase = 'moving';
        sound.playCarromClack(Math.min(1, dist / 110));
        doVibrate(10);
      }
      kmCanvas.addEventListener('pointerup', (e) => kmEndDrag(e, false));
      kmCanvas.addEventListener('pointercancel', (e) => kmEndDrag(e, true));

      document.getElementById('btn-kmm-back').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); showView('hub'); });
      document.getElementById('btn-kmm-settings').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); openSettings('karambolMenu'); });
      document.getElementById('btn-kmm-continue').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startKarambolMatch('level', meta.kmLevels.highestUnlocked); });
      document.getElementById('btn-km-daily').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startKarambolMatch('daily', 1); });
      document.getElementById('btn-km-endless').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startKarambolMatch('endless', 1); });
      document.getElementById('btn-km-pause').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); km.dragging = false; km.dragPtr = null; openPauseMenu(); });
      document.getElementById('btn-km-menu').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); km.dragging = false; km.dragPtr = null; openPauseMenu(); });
      document.getElementById('btn-km-restart').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startKarambolMatch(km.mode, km.level); });
      document.getElementById('btn-km-intro-ok').addEventListener('click', () => {
        sound.unlock(); sound.playUiTap(); settings.seenKmTutorial = true; saveSettings();
        document.getElementById('overlay-km-intro').classList.add('hidden'); km.phase = 'aiming';
      });
      document.getElementById('btn-km-end-next').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startKarambolMatch('level', km.level + 1); });
      document.getElementById('btn-km-end-replay').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startKarambolMatch(km.mode, km.level); });
      document.getElementById('btn-km-end-levels').addEventListener('click', () => {
        sound.unlock(); sound.playUiTap(); closeOverlays();
        kmActiveChapter = Math.floor((km.level - 1) / 10); showView('karambolMenu');
      });
      document.getElementById('btn-km-end-quit').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); closeOverlays(); showView('hub'); });
      window.addEventListener('resize', kmResize);
      window.addEventListener('orientationchange', () => setTimeout(kmResize, 120));


      
      Object.assign(window, { km, kmView, kmFinishMatch, kmRender, kmResize, kmUpdate, renderKarambolMenu, startKarambolMatch, kmFmtTime });
      if (window._gnMarkGameReady) window._gnMarkGameReady('karambol');
})();

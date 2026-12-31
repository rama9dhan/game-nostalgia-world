(() => {
  'use strict';
/* =====================================================================
         9B. CONGKLAK ENGINE (Authentic Indonesian Relay + Nembak Rules & AI)
         ===================================================================== */

      const CG_CHAPTERS = [
        { id: 0, nameId: 'Teras (1–10)', nameEn: 'Porch (1–10)', start: 1, end: 10 },
        { id: 1, nameId: 'Desa (11–20)', nameEn: 'Village (11–20)', start: 11, end: 20 },
        { id: 2, nameId: 'Pendopo (21–30)', nameEn: 'Hall (21–30)', start: 21, end: 30 },
        { id: 3, nameId: 'Keraton (31–40)', nameEn: 'Palace (31–40)', start: 31, end: 40 },
        { id: 4, nameId: 'Mahaguru (41–50)', nameEn: 'Master (41–50)', start: 41, end: 50 }
      ];
      window.cgActiveChapter = window.cgActiveChapter || 0;
      let cgMenuTab = 'levels'; // 'levels' | 'free'

      function buildCongklakLevelSpec(lvl) { return applyDifficultyToSpec(_raw_buildCongklakLevelSpec(lvl)); }
      function _raw_buildCongklakLevelSpec(lvl) {
        const rand = mulberry32(lvl * 4219 + 881723);
        const chap = Math.floor((lvl - 1) / 10);
        const N = lvl <= 12 ? 5 : (lvl <= 20 ? (lvl % 2 === 0 ? 7 : 5) : 7);
        const aiSkill = lvl <= 8 ? 0.25 : (lvl <= 18 ? 0.55 : (lvl <= 30 ? 0.8 : 1.0));
        const board = new Array(2 * N + 2).fill(N);
        board[N] = 0;
        board[2 * N + 1] = 0;

        // Subtle tactical seed redistribution on higher levels (always conserving exact total seeds!)
        if (lvl >= 6 && lvl % 2 === 0) {
          const swaps = Math.min(4, 1 + chap);
          for (let s = 0; s < swaps; s++) {
            const a = Math.floor(rand() * N);
            const b = (a + 1 + Math.floor(rand() * (N - 1))) % N;
            if (board[a] > 2) {
              board[a] -= 1; board[b] += 1;
              board[N + 1 + a] -= 1; board[N + 1 + b] += 1;
            }
          }
        }
        const baseTime = N === 5 ? 115 : 170;
        const timeSec = Math.max(N === 5 ? 85 : 130, Math.round(baseTime - ((lvl - 1) % 25) * 1.1));
        return {
          level: lvl,
          N,
          aiSkill,
          board,
          timeSec,
          star2Margin: N === 5 ? 6 : 10,
          star3Margin: N === 5 ? 12 : 18
        };
      }

      const cgCanvas = document.getElementById('congklak-canvas');
      const cgCtx = cgCanvas.getContext('2d', { alpha: false });
      const cgView = { w: 360, h: 640, dpr: 1, vertical: true, boardRect: null, pits: [] };

      const cg = {
        playMode: 'free',    // 'level' | 'daily' | 'endless' | 'free'
        level: 1,
        aiSkill: 0.35,
        streak: 0,
        spec: null,
        N: 7,                // 7 (Klasik) or 5 (Cepat)
        mode: 'easy',        // 'easy' | 'smart' | 'pvp'
        board: [],           // 0..N-1 (P1), N (P1 store), N+1..2N (P2), 2N+1 (P2 store)
        turn: 1,             // 1 = Player 1 (You), 2 = Bot / Player 2
        phase: 'idle',       // 'idle' | 'bot_think' | 'sowing' | 'pickup_pause' | 'capturing' | 'sweeping' | 'paused' | 'ended'
        phaseBeforePause: 'idle',
        hand: 0,
        curIdx: 0,
        fromIdx: 0,
        toIdx: 0,
        stepT: 0,
        stepDur: 0.17,
        sowStepsDone: 0,
        pauseTimer: 0,
        botTimer: 0,
        hoverIdx: -1,
        time: 0,
        ripples: [],
        flySeeds: [],
        popTexts: [],
        captureData: null
      };

      function cgP1Store(N = cg.N) { return N; }
      function cgP2Store(N = cg.N) { return 2 * N + 1; }
      function cgTotalSlots(N = cg.N) { return 2 * N + 2; }
      function cgIsOwnPit(idx, player, N = cg.N) {
        return player === 1 ? (idx >= 0 && idx < N) : (idx > N && idx <= 2 * N);
      }
      function cgIsSmallPit(idx, N = cg.N) {
        return idx !== N && idx !== (2 * N + 1);
      }
      function cgOpposite(idx, N = cg.N) { return 2 * N - idx; }
      function cgNextIdx(idx, player, N = cg.N) {
        const total = 2 * N + 2;
        const skipStore = player === 1 ? (2 * N + 1) : N;
        let next = (idx + 1) % total;
        if (next === skipStore) next = (next + 1) % total;
        return next;
      }

      function cgHasMove(board, player, N = cg.N) {
        const start = player === 1 ? 0 : N + 1;
        for (let i = start; i < start + N; i++) {
          if (board[i] > 0) return true;
        }
        return false;
      }

      function cgModeLabel() {
        if (cg.mode === 'smart') return t('cgSmart');
        if (cg.mode === 'pvp') return t('cgPvp');
        return t('cgEasy');
      }

      function renderCongklakMenu() {
        document.getElementById('cg-bank-stars').textContent = String(getAvailableStars());
        document.getElementById('cgm-stats-title').textContent = `Level ${meta.cgLevels.highestUnlocked} / ${CG_TOTAL_LEVELS}`;
        document.getElementById('cgm-stats-stars').textContent = t('starsProgress')(getCongklakLevelStars(), CG_TOTAL_LEVELS * 3);
        document.getElementById('btn-cgm-continue').textContent = t('continueLvl')(meta.cgLevels.highestUnlocked);

        const cgDailyDone = isDailyDone('congklak');
        const cdb = document.getElementById('cg-daily-badge');
        cdb.textContent = cgDailyDone ? t('dailyDone') : '+3 ';
        cdb.classList.toggle('done', cgDailyDone);
        document.getElementById('cg-daily-sub').textContent = getTodayKey();

        document.getElementById('cg-endless-badge').textContent = `Streak ${meta.cgEndless.bestStreak}`;
        document.getElementById('cg-endless-sub').textContent =
          settings.lang === 'en' ? `Best ${meta.cgEndless.bestStore} seeds` : `Rekor ${meta.cgEndless.bestStore} biji`;

        renderShopDots('cgm-seed-dots', CG_SEEDS, 'seed', settings.cgSeedId, 'cgSeedId', 'cgm-seed-name', renderCongklakMenu);

        document.getElementById('cg-tab-levels').classList.toggle('active', cgMenuTab === 'levels');
        document.getElementById('cg-tab-free').classList.toggle('active', cgMenuTab === 'free');
        document.getElementById('cg-panel-levels').classList.toggle('hidden', cgMenuTab !== 'levels');
        document.getElementById('cg-panel-free').classList.toggle('hidden', cgMenuTab !== 'free');

        // Render Congklak 50 levels
        const tabsEl = document.getElementById('cg-chapter-tabs');
        tabsEl.innerHTML = '';
        CG_CHAPTERS.forEach(ch => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `chapter-tab${cgActiveChapter === ch.id ? ' active' : ''}`;
          btn.textContent = settings.lang === 'en' ? ch.nameEn : ch.nameId;
          btn.addEventListener('click', () => { sound.unlock(); sound.playUiTap(); cgActiveChapter = ch.id; renderCongklakMenu(); });
          tabsEl.appendChild(btn);
        });

        const ch = CG_CHAPTERS[cgActiveChapter] || CG_CHAPTERS[0];
        const grid = document.getElementById('cg-level-grid');
        grid.innerHTML = '';
        for (let lvl = ch.start; lvl <= ch.end; lvl++) {
          const unlocked = !!settings.unlockAll || (lvl <= meta.cgLevels.highestUnlocked);
          const earned = Number(meta.cgLevels.stars[String(lvl)]) || 0;
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `lvl-btn${unlocked ? '' : ' locked'}${lvl === meta.cgLevels.highestUnlocked ? ' current' : ''}`;
          if (unlocked) {
            const starsHtml = [1, 2, 3].map(n => `<span class="${n <= earned ? 'on' : ''}"></span>`).join('');
            btn.innerHTML = `<span class="lvl-num">${lvl}</span><span class="lvl-stars">${starsHtml}</span>`;
            btn.addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startCongklakMatch('level', lvl); });
          } else {
            btn.innerHTML = `<span class="lvl-num">${lvl}</span><span class="lvl-lock"><svg class="ui-ico" style="width:12px;height:12px;" viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"></rect><path d="M8 11V7a4 4 0 0 1 8 0v4"></path></svg></span>`;
            btn.addEventListener('click', () => showToast(settings.lang === 'en' ? `Clear Level ${lvl - 1} to unlock!` : `Kelarin Level ${lvl - 1} dulu ya!`, 1500));
          }
          grid.appendChild(btn);
        }

        // Free play controls
        document.querySelectorAll('[data-cg-mode]').forEach(btn => {
          btn.classList.toggle('active', btn.getAttribute('data-cg-mode') === settings.cgMode);
        });
        document.querySelectorAll('[data-cg-size]').forEach(btn => {
          btn.classList.toggle('active', Number(btn.getAttribute('data-cg-size')) === Number(settings.cgSize));
        });
      }

      function cgUpdateHud(bumpP1 = false, bumpP2 = false) {
        const p1Val = cg.board[cgP1Store()] || 0;
        const p2Val = cg.board[cgP2Store()] || 0;
        const e1 = document.getElementById('cg-p1-score');
        const e2 = document.getElementById('cg-p2-score');
        e1.textContent = String(p1Val);
        e2.textContent = String(p2Val);
        if (bumpP1) { e1.classList.remove('bump'); void e1.offsetWidth; e1.classList.add('bump'); }
        if (bumpP2) { e2.classList.remove('bump'); void e2.offsetWidth; e2.classList.add('bump'); }

        const _cgNames = (Array.isArray(window._cgPartyNames) && window._cgPartyNames.length >= 2) ? window._cgPartyNames : [t('cgP1Turn'), t('cgP2Turn')];
        const _cgP1 = (_cgNames[0] || t('cgP1Turn')).slice(0, 12);
        const _cgP2 = (_cgNames[1] || t('cgP2Turn')).slice(0, 12);
        document.getElementById('cg-lbl-p1').textContent = cg.mode === 'pvp' ? _cgP1 : t('cgYou');
        document.getElementById('cg-lbl-p2').textContent = cg.mode === 'pvp' ? _cgP2 : t('cgBot');

        const dot = document.getElementById('cg-turn-dot');
        const lbl = document.getElementById('cg-turn-label');
        const pill = document.getElementById('cg-bottom-pill');

        dot.classList.toggle('opp', cg.turn === 2);
        if (cg.turn === 1) {
          lbl.textContent = cg.mode === 'pvp' ? `Giliran ${_cgP1}` : t('cgYourTurn');
        } else {
          lbl.textContent = cg.mode === 'pvp' ? `Giliran ${_cgP2}` : t('cgBotTurn');
        }

        if (cg.phase === 'sowing' || cg.phase === 'pickup_pause') {
          pill.textContent = t('cgInHand')(cg.hand);
        } else if (cg.phase === 'bot_think') {
          pill.textContent = t('cgBotThinking');
        } else if (cg.phase === 'sweeping') {
          pill.textContent = t('cgSweep');
        } else if (cg.turn === 1) {
          pill.textContent = t('cgTapHint');
        } else {
          pill.textContent = cg.mode === 'pvp' ? t('cgP2TapHint') : t('cgBotThinking');
        }
      }

      function cgComputeLayout() {
        const w = cgView.w;
        const h = cgView.h;
        const N = cg.N;
        const sb = gnSafeBounds('view-congklak', { minTop: 94, minBot: 60 });
        const topPad = sb.top + 4;
        const botPad = sb.bot + 4;
        const sidePad = 14;
        const availW = Math.max(220, w - sidePad * 2);
        const availH = Math.max(280, h - topPad - botPad);

        const vertical = h >= w * 0.92;
        cgView.vertical = vertical;
        const pits = new Array(cgTotalSlots(N));

        if (vertical) {
          const boardW = Math.min(availW, Math.min(340, availH * 0.56));
          const boardH = Math.min(availH, boardW * 2.18);
          const bx = (w - boardW) * 0.5;
          const by = topPad + (availH - boardH) * 0.5;
          cgView.boardRect = { x: bx, y: by, w: boardW, h: boardH };

          const storeH = boardH * 0.135;
          const storeW = boardW * 0.62;
          const storeR = Math.min(storeH * 0.45, storeW * 0.34);

          // Top = P2 Store (2N+1), Bottom = P1 Store (N)
          pits[cgP2Store(N)] = { x: bx + boardW * 0.5, y: by + storeH * 0.66, rx: storeW * 0.48, ry: storeH * 0.42, r: storeR, isStore: true, owner: 2 };
          pits[cgP1Store(N)] = { x: bx + boardW * 0.5, y: by + boardH - storeH * 0.66, rx: storeW * 0.48, ry: storeH * 0.42, r: storeR, isStore: true, owner: 1 };

          const midTop = by + storeH * 1.24;
          const midBot = by + boardH - storeH * 1.24;
          const rowStep = (midBot - midTop) / N;
          const pitR = Math.min(rowStep * 0.42, boardW * 0.175);
          const leftX = bx + boardW * 0.27;
          const rightX = bx + boardW * 0.73;

          for (let k = 0; k < N; k++) {
            const py = midTop + rowStep * (k + 0.5);
            // P1 pits on RIGHT (0..N-1 top->bottom), P2 pits on LEFT (2N..N+1 top->bottom)
            pits[k] = { x: rightX, y: py, rx: pitR, ry: pitR, r: pitR, isStore: false, owner: 1 };
            pits[2 * N - k] = { x: leftX, y: py, rx: pitR, ry: pitR, r: pitR, isStore: false, owner: 2 };
          }
        } else {
          // Horizontal Board (Landscape / Desktop)
          const boardH = Math.min(availH, Math.min(340, availW * 0.5));
          const boardW = Math.min(availW, boardH * 2.35);
          const bx = (w - boardW) * 0.5;
          const by = topPad + (availH - boardH) * 0.5;
          cgView.boardRect = { x: bx, y: by, w: boardW, h: boardH };

          const storeW = boardW * 0.13;
          const storeH = boardH * 0.62;
          const storeR = Math.min(storeW * 0.45, storeH * 0.34);

          // Left = P2 Store (2N+1), Right = P1 Store (N)
          pits[cgP2Store(N)] = { x: bx + storeW * 0.66, y: by + boardH * 0.5, rx: storeW * 0.42, ry: storeH * 0.48, r: storeR, isStore: true, owner: 2 };
          pits[cgP1Store(N)] = { x: bx + boardW - storeW * 0.66, y: by + boardH * 0.5, rx: storeW * 0.42, ry: storeH * 0.48, r: storeR, isStore: true, owner: 1 };

          const midLeft = bx + storeW * 1.24;
          const midRight = bx + boardW - storeW * 1.24;
          const colStep = (midRight - midLeft) / N;
          const pitR = Math.min(colStep * 0.42, boardH * 0.185);
          const topY = by + boardH * 0.28;
          const botY = by + boardH * 0.72;

          for (let k = 0; k < N; k++) {
            const px = midLeft + colStep * (k + 0.5);
            // P1 pits on BOTTOM (0..N-1 L->R), P2 pits on TOP (2N..N+1 L->R)
            pits[k] = { x: px, y: botY, rx: pitR, ry: pitR, r: pitR, isStore: false, owner: 1 };
            pits[2 * N - k] = { x: px, y: topY, rx: pitR, ry: pitR, r: pitR, isStore: false, owner: 2 };
          }
        }
        cgView.pits = pits;
      }

      function cgResize() {
        const w = Math.max(1, window.innerWidth);
        const h = Math.max(1, window.innerHeight);
        const dpr = getTargetDpr();
        cgView.w = w;
        cgView.h = h;
        cgView.dpr = dpr;
        cgCanvas.width = Math.round(w * dpr);
        cgCanvas.height = Math.round(h * dpr);
        cgComputeLayout();
      }

      function startCongklakMatch(playMode = 'free', lvl = 1, keepStreak = false) {
        closeOverlays();
        cg.playMode = playMode;
        if (!keepStreak) cg.streak = 0;

        if (playMode === 'level') {
          cg.level = Math.max(1, Math.min(CG_TOTAL_LEVELS, lvl));
          cg.spec = buildCongklakLevelSpec(cg.level);
          cg.N = cg.spec.N;
          cg.mode = cg.spec.aiSkill >= 0.65 ? 'smart' : 'easy';
          cg.aiSkill = cg.spec.aiSkill;
          cg.board = cg.spec.board.slice();
        } else if (playMode === 'daily') {
          const dailyLvl = 15 + (getDailySeed(22) % 35);
          cg.level = dailyLvl;
          cg.spec = buildCongklakLevelSpec(dailyLvl);
          cg.N = 7;
          cg.mode = 'smart';
          cg.aiSkill = 0.85;
          cg.board = buildCongklakLevelSpec(Math.max(22, dailyLvl)).board.slice();
        } else if (playMode === 'endless') {
          cg.N = cg.streak < 2 ? 5 : 7;
          cg.mode = cg.streak < 1 ? 'easy' : 'smart';
          cg.aiSkill = Math.min(1.0, 0.35 + cg.streak * 0.16);
          cg.spec = null;
          cg.board = new Array(cgTotalSlots(cg.N)).fill(cg.N);
          cg.board[cgP1Store()] = 0;
          cg.board[cgP2Store()] = 0;
        } else {
          cg.spec = null;
          cg.N = Number(settings.cgSize) === 5 ? 5 : 7;
          cg.mode = settings.cgMode || 'easy';
          cg.aiSkill = cg.mode === 'smart' ? 1.0 : 0.32;
          cg.board = new Array(cgTotalSlots(cg.N)).fill(cg.N);
          cg.board[cgP1Store()] = 0;
          cg.board[cgP2Store()] = 0;
        }

        cg.turn = 1;
        cg.phase = 'idle';
        cg.hand = 0;
        cg.sowStepsDone = 0;
        cg.hoverIdx = -1;
        cg.ripples = [];
        cg.flySeeds = [];
        cg.popTexts = [];
        cg.captureData = null;

        cg.timeSec = (playMode === 'level' && cg.spec) ? (cg.spec.timeSec || 150)
          : (playMode === 'daily' ? Math.max(95, Math.round(125 * getDiff().timeMult)) : 0);
        cg.timeLeft = cg.timeSec;
        cg.lastWholeSec = Math.ceil(cg.timeLeft);
        cg.timedOut = false;

        showView('congklak');
        if (cg.timeSec > 0) gnTimerShow(cg.timeLeft, 15); else gnTimerHide();
        cgComputeLayout();
        cgUpdateHud(false, false);

        if (typeof gnCoachMaybeStart === 'function' && gnCoachMaybeStart('congklak')) {
        } else {
          const tag = playMode === 'level' ? `Level ${cg.level}` : (playMode === 'daily' ? t('dailyTitle') : (playMode === 'endless' ? `Endless Streak #${cg.streak + 1}` : cgModeLabel()));
          showToast(`Congklak: ${tag}`, 1700);
        }
      }

      function cgSpawnPop(idx, text, color = '#ffe082') {
        const p = cgView.pits[idx];
        if (!p) return;
        cg.popTexts.push({ x: p.x, y: p.y - p.r * 0.4, vy: -38, text, color, life: 0, maxLife: 1.05 });
      }

      function cgSpawnRipple(idx, color = 'rgba(255, 240, 190, 0.85)') {
        const p = cgView.pits[idx];
        if (!p) return;
        cg.ripples.push({ x: p.x, y: p.y, r: p.r * 0.65, maxR: p.r * 1.55, color, life: 0, maxLife: 0.34 });
      }

      function cgBeginMove(pitIdx) {
        const count = cg.board[pitIdx];
        if (count <= 0) return;
        cg.board[pitIdx] = 0;
        cg.hand = count;
        cg.fromIdx = pitIdx;
        cg.curIdx = pitIdx;
        cg.toIdx = cgNextIdx(pitIdx, cg.turn);
        cg.stepT = 0;
        cg.sowStepsDone = 0;
        cg.stepDur = 0.175;
        cg.phase = 'sowing';
        sound.playPickup();
        doVibrate(5);
        cgSpawnRipple(pitIdx, 'rgba(255, 224, 130, 0.9)');
        cgUpdateHud(false, false);
      }

      // Pure simulation helper for Smart Bot AI (zero side effects!)
      function cgSimulateMove(boardInit, startPit, player, N) {
        const b = boardInit.slice();
        const myStore = player === 1 ? N : 2 * N + 1;
        let hand = b[startPit];
        if (hand <= 0) return null;
        b[startPit] = 0;
        let cur = startPit;
        let safety = 0;
        let captured = 0;
        let freeTurn = false;

        while (hand > 0 && safety < 260) {
          safety++;
          cur = cgNextIdx(cur, player, N);
          b[cur] += 1;
          hand -= 1;

          if (hand === 0) {
            if (cur === myStore) {
              freeTurn = true;
              break;
            }
            if (b[cur] > 1) {
              hand = b[cur];
              b[cur] = 0;
            } else {
              // Landed in empty pit (now has 1)
              if (cgIsOwnPit(cur, player, N)) {
                const opp = cgOpposite(cur, N);
                if (b[opp] > 0) {
                  captured = b[opp] + 1;
                  b[myStore] += captured;
                  b[opp] = 0;
                  b[cur] = 0;
                }
              }
              break;
            }
          }
        }
        return { board: b, gained: b[myStore] - boardInit[myStore], captured, freeTurn };
      }

      function cgChooseBotMove() {
        const N = cg.N;
        const legal = [];
        for (let i = N + 1; i <= 2 * N; i++) {
          if (cg.board[i] > 0) legal.push(i);
        }
        if (!legal.length) return -1;

        if (Math.random() > cg.aiSkill) {
          return legal[Math.floor(Math.random() * legal.length)];
        }

        // Smart evaluation (1-ply + free-turn bonus + capture preference)
        let bestPit = legal[0];
        let bestScore = -9999;
        for (const pit of legal) {
          const sim = cgSimulateMove(cg.board, pit, 2, N);
          if (!sim) continue;
          let sc = sim.gained * 3.2 + sim.captured * 2.5 + (sim.freeTurn ? 6.5 : 0);

          // If free turn and still has moves, add best follow-up bonus
          if (sim.freeTurn && cgHasMove(sim.board, 2, N)) {
            let followBest = 0;
            for (let j = N + 1; j <= 2 * N; j++) {
              if (sim.board[j] > 0) {
                const f = cgSimulateMove(sim.board, j, 2, N);
                if (f) followBest = Math.max(followBest, f.gained * 2 + f.captured * 1.8);
              }
            }
            sc += followBest * 0.65;
          }

          // Small jitter so ties feel natural
          sc += Math.random() * 0.45;
          if (sc > bestScore) { bestScore = sc; bestPit = pit; }
        }
        return bestPit;
      }

      function cgTriggerSweepAndEnd() {
        cg.phase = 'sweeping';
        cgUpdateHud(false, false);

        const N = cg.N;
        const p1S = cgP1Store(N);
        const p2S = cgP2Store(N);
        let anySwept = false;

        for (let i = 0; i < N; i++) {
          if (cg.board[i] > 0) {
            const cnt = cg.board[i];
            cg.board[i] = 0;
            cg.board[p1S] += cnt;
            anySwept = true;
            cgSpawnFlyBurst(i, p1S, Math.min(cnt, 5));
          }
        }
        for (let i = N + 1; i <= 2 * N; i++) {
          if (cg.board[i] > 0) {
            const cnt = cg.board[i];
            cg.board[i] = 0;
            cg.board[p2S] += cnt;
            anySwept = true;
            cgSpawnFlyBurst(i, p2S, Math.min(cnt, 5));
          }
        }
        if (anySwept) {
          sound.playCapture();
          cgUpdateHud(true, true);
        }
        cg.pauseTimer = anySwept ? 0.78 : 0.35;
      }

      function cgSpawnFlyBurst(fromIdx, toIdx, count) {
        const a = cgView.pits[fromIdx];
        const b = cgView.pits[toIdx];
        if (!a || !b) return;
        for (let k = 0; k < count; k++) {
          cg.flySeeds.push({
            fx: a.x + (Math.random() - 0.5) * a.r * 0.6,
            fy: a.y + (Math.random() - 0.5) * a.r * 0.6,
            tx: b.x + (Math.random() - 0.5) * b.r * 0.5,
            ty: b.y + (Math.random() - 0.5) * b.r * 0.5,
            t: -k * 0.055,
            dur: 0.42
          });
        }
      }

      function cgFinishMatch() {
        cg.phase = 'ended';
        gnTimerHide();
        if (cg.hand > 0) {
          cg.board[cg.turn === 1 ? cgP1Store() : cgP2Store()] += cg.hand;
          cg.hand = 0;
        }
        const s1 = cg.board[cgP1Store()];
        const s2 = cg.board[cgP2Store()];
        const isDraw = s1 === s2;
        const closeLoss = cg.playMode === 'level' && !isDraw && (s1 < s2 && s2 > 0 && s1 >= s2 * 0.8);
        const isWin = s1 > s2 || closeLoss;
        const margin = closeLoss ? 0 : s1 - s2;
        const nextBtn = document.getElementById('btn-cg-end-next');
        nextBtn.style.display = 'none';

        let earnedStars = 0;
        if (cg.mode !== 'pvp') {
          cgStats.played += 1;
          if (s1 > cgStats.bestStore) cgStats.bestStore = s1;
          if (isWin) cgStats.wins += 1;
          saveCgStats();
        }

        if (cg.playMode === 'level') {
          if (isWin) {
            const tf = cg.timeSec > 0 ? (cg.timeLeft / cg.timeSec) : 0;
            earnedStars = 1;
            if (!closeLoss && (margin >= (cg.spec?.star2Margin || 10) || tf >= 0.18 || (cg.timedOut && s2 > 0 && s1 >= s2 * 1.25))) earnedStars = 2;
            if (!closeLoss && (margin >= (cg.spec?.star3Margin || 18) || (tf >= 0.36 && margin >= 6) || (cg.timedOut && s2 > 0 && s1 >= s2 * 1.55))) earnedStars = 3;
            const prev = Number(meta.cgLevels.stars[String(cg.level)]) || 0;
            if (earnedStars > prev) meta.cgLevels.stars[String(cg.level)] = earnedStars;
            if (cg.level >= meta.cgLevels.highestUnlocked && cg.level < CG_TOTAL_LEVELS) {
              meta.cgLevels.highestUnlocked = cg.level + 1;
            }
            saveMeta();
            if (cg.level < CG_TOTAL_LEVELS) {
              nextBtn.style.display = '';
              nextBtn.textContent = `${t('nextLevel')} (${cg.level + 1})`;
            }
          }
          document.getElementById('cg-end-badge').textContent = `Level ${cg.level} • ${cg.N} ${settings.lang === 'en' ? 'Holes' : 'Lubang'}`;
        } else if (cg.playMode === 'daily') {
          if (isWin) {
            earnedStars = 3;
            claimDailyBonus('congklak');
          }
          document.getElementById('cg-end-badge').textContent = `${t('dailyTitle')} • ${getTodayKey()}`;
        } else if (cg.playMode === 'endless') {
          if (s1 > meta.cgEndless.bestStore) meta.cgEndless.bestStore = s1;
          if (isWin) {
            cg.streak += 1;
            earnedStars = 1;
            meta.bonusStars += 1;
            if (cg.streak > meta.cgEndless.bestStreak) meta.cgEndless.bestStreak = cg.streak;
            nextBtn.style.display = '';
            nextBtn.textContent = settings.lang === 'en' ? `Next Match (Streak ${cg.streak + 1})` : `Lawan Berikutnya (Streak ${cg.streak + 1})`;
          }
          saveMeta();
          document.getElementById('cg-end-badge').textContent = `Endless • Streak ${cg.streak}`;
        } else {
          if (cg.mode !== 'pvp' && isWin) {
            earnedStars = cg.mode === 'smart' ? 2 : 1;
            cgStats.stars += earnedStars;
            saveCgStats();
          }
          document.getElementById('cg-end-badge').textContent = `${cgModeLabel()} • ${cg.N} ${settings.lang === 'en' ? 'Holes' : 'Lubang'}`;
        }

        window.gnReportWin?.('congklak',!!(isWin)); sound.playEnd(isWin || isDraw);

        const _cgEndNames = (Array.isArray(window._cgPartyNames) && window._cgPartyNames.length >= 2) ? window._cgPartyNames : [t('cgP1Turn'), t('cgP2Turn')];
        const _cgEndP1 = _cgEndNames[0] || t('cgP1Turn'), _cgEndP2 = _cgEndNames[1] || t('cgP2Turn');
        if (cg.mode === 'pvp') {
          document.getElementById('cg-end-title').textContent = isDraw ? t('cgDrawTitle') : (isWin ? `${_cgEndP1} ${t('winTitle')}` : `${_cgEndP2} ${t('winTitle')}`);
          document.getElementById('cg-end-stars').style.display = 'none';
          document.getElementById('cg-end-sub').textContent = isDraw ? t('cgDrawSub') : t('cgWinSub');
        } else {
          document.getElementById('cg-end-title').textContent = isDraw ? t('cgDrawTitle') : (closeLoss ? (settings.lang === 'en' ? 'CLOSE ONE! CLEARED' : 'TIPIS! LULUS') : (isWin ? t('winTitle') : (settings.lang === 'en' ? 'DEFEAT' : 'KALAH')));
          document.getElementById('cg-end-stars').style.display = '';
          document.getElementById('cg-end-stars').innerHTML = [1, 2, 3].map(n => `<span class="${n <= earnedStars ? 'on' : ''}"></span>`).join('');
          document.getElementById('cg-end-sub').textContent = isDraw ? t('cgDrawSub') : (isWin ? t('cgWinSub') : t('cgLoseSub'));
        }

        document.getElementById('cg-end-lbl-p1').textContent = cg.mode === 'pvp' ? _cgEndP1 : t('cgYou');
        document.getElementById('cg-end-lbl-p2').textContent = cg.mode === 'pvp' ? _cgEndP2 : t('cgBot');
        document.getElementById('cg-end-p1').textContent = String(s1);
        document.getElementById('cg-end-p2').textContent = String(s2);
        document.getElementById('overlay-cg-end').classList.remove('hidden');
      }

      function cgResolveNextTurn(keepTurn) {
        const nextPlayer = keepTurn ? cg.turn : (cg.turn === 1 ? 2 : 1);
        const p1Has = cgHasMove(cg.board, 1);
        const p2Has = cgHasMove(cg.board, 2);

        if (!p1Has && !p2Has) {
          cgFinishMatch();
          return;
        }
        if ((nextPlayer === 1 && !p1Has) || (nextPlayer === 2 && !p2Has)) {
          cgTriggerSweepAndEnd();
          return;
        }

        cg.turn = nextPlayer;
        if (cg.turn === 2 && cg.mode !== 'pvp') {
          cg.phase = 'bot_think';
          cg.botTimer = 0.56;
        } else {
          cg.phase = 'idle';
        }
        cgUpdateHud(false, false);
      }

      function cgUpdate(dt) {
        if (cg.phase === 'paused' || cg.phase === 'ended') { cg.hoverIdx = -1; return; }
        cg.time += dt;
        if (cg.timeSec > 0 && cg.phase === 'idle') {
          cg.timeLeft -= dt;
          const nw = gnTickBeep(cg.lastWholeSec, cg.timeLeft);
          if (nw !== cg.lastWholeSec) { cg.lastWholeSec = nw; gnTimerShow(cg.timeLeft, 15); }
          if (cg.timeLeft <= 0) {
            cg.timeLeft = 0; cg.timedOut = true; gnTimerShow(0, 15);
            cgFinishMatch();
            return;
          }
        }

        // Visual FX updates
        for (let i = cg.ripples.length - 1; i >= 0; i--) {
          cg.ripples[i].life += dt;
          if (cg.ripples[i].life >= cg.ripples[i].maxLife) cg.ripples.splice(i, 1);
        }
        for (let i = cg.popTexts.length - 1; i >= 0; i--) {
          const ft = cg.popTexts[i];
          ft.life += dt;
          if (ft.life >= ft.maxLife) { cg.popTexts.splice(i, 1); continue; }
          ft.y += ft.vy * dt;
          ft.vy *= Math.pow(0.95, dt * 60);
        }
        for (let i = cg.flySeeds.length - 1; i >= 0; i--) {
          const fs = cg.flySeeds[i];
          fs.t += dt / fs.dur;
          if (fs.t >= 1) cg.flySeeds.splice(i, 1);
        }

        if (cg.phase === 'bot_think') {
          cg.botTimer -= dt;
          if (cg.botTimer <= 0) {
            const pick = cgChooseBotMove();
            if (pick === -1) cgTriggerSweepAndEnd();
            else cgBeginMove(pick);
          }
          return;
        }

        if (cg.phase === 'pickup_pause') {
          cg.pauseTimer -= dt;
          if (cg.pauseTimer <= 0) {
            // Relay pick up!
            const idx = cg.curIdx;
            cg.hand = cg.board[idx];
            cg.board[idx] = 0;
            cg.fromIdx = idx;
            cg.toIdx = cgNextIdx(idx, cg.turn);
            cg.stepT = 0;
            cg.phase = 'sowing';
            sound.playPickup();
        doVibrate(5);
            cgSpawnRipple(idx, 'rgba(255, 224, 130, 0.9)');
            cgUpdateHud(false, false);
          }
          return;
        }

        if (cg.phase === 'capturing') {
          cg.pauseTimer -= dt;
          if (cg.pauseTimer <= 0) {
            cg.captureData = null;
            cgResolveNextTurn(false);
          }
          return;
        }

        if (cg.phase === 'sweeping') {
          cg.pauseTimer -= dt;
          if (cg.pauseTimer <= 0) cgFinishMatch();
          return;
        }

        if (cg.phase === 'sowing') {
          cg.stepT += dt / cg.stepDur;
          if (cg.stepT >= 1) {
            // Drop 1 seed into cg.toIdx
            const landed = cg.toIdx;
            cg.curIdx = landed;
            cg.board[landed] += 1;
            cg.hand -= 1;
            cg.sowStepsDone += 1;

            const myStore = cg.turn === 1 ? cgP1Store() : cgP2Store();
            const isStoreDrop = landed === myStore;
            sound.playWoodClack(isStoreDrop ? 0.86 : 1.0 + Math.min(0.28, cg.sowStepsDone * 0.012));
            cgSpawnRipple(landed, isStoreDrop ? 'rgba(255, 214, 102, 0.95)' : 'rgba(255, 245, 220, 0.7)');
            if (isStoreDrop) {
              doVibrate(10);
              cgUpdateHud(cg.turn === 1, cg.turn === 2);
            } else {
              cgUpdateHud(false, false);
            }

            // Gently accelerate long chains so gameplay feels crisp
            cg.stepDur = Math.max(0.095, 0.175 - cg.sowStepsDone * 0.004);

            if (cg.hand > 0) {
              cg.fromIdx = landed;
              cg.toIdx = cgNextIdx(landed, cg.turn);
              cg.stepT = 0;
            } else {
              // Last seed landed! Apply Indonesian Congklak rules:
              if (landed === myStore) {
                sound.playFreeTurn();
                doVibrate([14, 24, 16]);
                cgSpawnPop(landed, t('cgFreeTurn'), '#ffe082');
                cgResolveNextTurn(true);
              } else if (cg.board[landed] > 1) {
                // Non-empty small pit -> Relay sowing!
                cg.phase = 'pickup_pause';
                cg.pauseTimer = 0.24;
                cgSpawnPop(landed, t('cgRelay'), '#fff3d1');
              } else {
                // Landed in an EMPTY pit (count is now 1)
                const oppIdx = cgOpposite(landed);
                if (cgIsOwnPit(landed, cg.turn) && cg.board[oppIdx] > 0) {
                  // NEMBAK! Capture opposite pit + last seed
                  const gain = cg.board[oppIdx] + 1;
                  cg.board[oppIdx] = 0;
                  cg.board[landed] = 0;
                  cg.board[myStore] += gain;
                  cgSpawnFlyBurst(oppIdx, myStore, Math.min(gain, 7));
                  cgSpawnFlyBurst(landed, myStore, 1);
                  cgSpawnPop(oppIdx, t('cgCapture')(gain), '#8ff59f');
                  sound.playCapture();
                  doVibrate([18, 28, 22]);
                  cgUpdateHud(cg.turn === 1, cg.turn === 2);
                  cg.phase = 'capturing';
                  cg.pauseTimer = 0.58;
                } else {
                  cgResolveNextTurn(false);
                }
              }
            }
          }
        }
      }

      function cgDrawSeed(c, x, y, r, seedDef, idxVariant, isMoving) {
        const col = seedDef.colors[idxVariant % seedDef.colors.length];
        c.save();
        c.translate(x, y);

        // Seed shadow
        c.fillStyle = 'rgba(20, 10, 4, 0.36)';
        c.beginPath();
        c.ellipse(1.2, 1.8, r * 1.05, r * 0.78, 0, 0, Math.PI * 2);
        c.fill();

        if (false && window.GN_NB && window.GN_NB.img('cg_seeds_cycle')) {
          const sMap = { kopi: 0, sawo: 0, kuwuk: 1, kelereng: 2, giok: 3, mutiara: 4, kristal: 5 };
          const row = sMap[seedDef && seedDef.id] !== undefined ? sMap[seedDef.id] : 0;
          const moving = Boolean(isMoving || (typeof cg !== 'undefined' && cg.sowing && cg.flying && cg.flying.length > 0 && idxVariant >= 90));
          const fr = moving
            ? (((Math.floor((typeof cg !== 'undefined' ? cg.time : 0) * 16 + idxVariant) % 8) + 8) % 8)
            : (((Math.floor(idxVariant) % 8) + 8) % 8);
          const sz = r * 2.48;
          c.rotate(((idxVariant * 0.73) + (moving ? (typeof cg !== 'undefined' ? cg.time * 5.2 : 0) : 0)) % (Math.PI * 2));
          window.GN_NB.drawCell(c, 'cg_seeds_cycle', 8, 6, row * 8 + fr, -sz * 0.5, -sz * 0.5, sz, sz);
          c.restore();
          return;
        }
        c.rotate((idxVariant * 1.17) % Math.PI);
        // Seed body
        c.fillStyle = col;
        c.beginPath();
        c.ellipse(0, 0, r, r * 0.74, 0, 0, Math.PI * 2);
        c.fill();

        c.strokeStyle = seedDef.rim;
        c.lineWidth = 0.9;
        c.stroke();

        // Cowrie shell slit or glossy glint
        if (seedDef.shellSlit) {
          c.strokeStyle = 'rgba(110, 82, 42, 0.55)';
          c.lineWidth = 1;
          c.beginPath();
          c.moveTo(-r * 0.52, 0);
          c.lineTo(r * 0.52, 0);
          c.stroke();
        }
        c.fillStyle = 'rgba(255, 255, 255, 0.58)';
        c.beginPath();
        c.ellipse(-r * 0.28, -r * 0.24, r * 0.32, r * 0.16, -0.3, 0, Math.PI * 2);
        c.fill();

        c.restore();
      }

      function cgRender() {
        const c = cgCtx;
        const w = cgView.w;
        const h = cgView.h;
        c.setTransform(cgView.dpr, 0, 0, cgView.dpr, 0, 0);

        // 1) Equipped Indonesian Local Backdrop
        const cgBgId = typeof gnGetActiveBgId === 'function' ? gnGetActiveBgId('congklak') : 'tikar';
        if (typeof gnDrawIndonesianBg === 'function') {
          gnDrawIndonesianBg(c, w, h, cgBgId, cg.time);
        }

        const br = cgView.boardRect;
        if (!br) return;
        const bDef = (typeof CG_BOARDS !== 'undefined' && CG_BOARDS.find(x => x.id === settings.cgBoardId)) || {
          woodTop: '#a66838', woodMid: '#824c24', woodBot: '#572f13', hullDark: '#361a08', pitTop: '#4a2610', pitBot: '#261105', inlay: '#f3d098', motif: 'jepara'
        };
        const rad = Math.min(br.w, br.h) * 0.27;
        const depth3D = Math.max(12, Math.min(br.w, br.h) * 0.068);

        const traceBoardPath = (ox, oy) => {
          c.beginPath();
          c.moveTo(br.x + ox + rad, br.y + oy);
          c.arcTo(br.x + ox + br.w, br.y + oy, br.x + ox + br.w, br.y + oy + br.h, rad);
          c.arcTo(br.x + ox + br.w, br.y + oy + br.h, br.x + ox, br.y + oy + br.h, rad);
          c.arcTo(br.x + ox, br.y + oy + br.h, br.x + ox, br.y + oy, rad);
          c.arcTo(br.x + ox, br.y + oy, br.x + ox + br.w, br.y + oy, rad);
          c.closePath();
        };

        // 2A) Floor Contact Shadow + 3D Sculpted Wooden Pedestal Feet
        c.save();
        c.fillStyle = 'rgba(16, 8, 2, 0.48)';
        c.beginPath();
        c.ellipse(br.x + br.w * 0.5, br.y + br.h + depth3D * 0.72, br.w * 0.48, depth3D * 1.15, 0, 0, Math.PI * 2);
        c.fill();

        // Carved wooden feet under board ends
        const footW = cgView.vertical ? br.w * 0.52 : br.w * 0.16;
        const footH = depth3D * 0.9;
        const footPositions = cgView.vertical
          ? [[br.x + br.w * 0.5, br.y + br.h * 0.14 + depth3D], [br.x + br.w * 0.5, br.y + br.h * 0.86 + depth3D]]
          : [[br.x + br.w * 0.16, br.y + br.h + depth3D * 0.6], [br.x + br.w * 0.84, br.y + br.h + depth3D * 0.6]];
        footPositions.forEach(([fx, fy]) => {
          c.fillStyle = bDef.hullDark;
          c.beginPath();
          c.roundRect(fx - footW * 0.5, fy - footH * 0.4, footW, footH, 6);
          c.fill();
        });

        // 2B) Traditional Carved Boat / Dragon End Finials (Ukiran Kepala Perahu)
        const finR = Math.min(br.w, br.h) * 0.11;
        const finials = cgView.vertical
          ? [[br.x + br.w * 0.5, br.y - finR * 0.35], [br.x + br.w * 0.5, br.y + br.h + finR * 0.35 + depth3D * 0.45]]
          : [[br.x - finR * 0.35, br.y + br.h * 0.5], [br.x + br.w + finR * 0.35, br.y + br.h * 0.5]];
        finials.forEach(([px, py]) => {
          c.fillStyle = bDef.hullDark;
          c.beginPath(); c.arc(px, py + depth3D * 0.45, finR * 1.05, 0, Math.PI * 2); c.fill();
          c.fillStyle = bDef.woodMid;
          c.beginPath(); c.arc(px, py, finR, 0, Math.PI * 2); c.fill();
          c.strokeStyle = bDef.inlay; c.lineWidth = 1.6; c.stroke();
          c.fillStyle = bDef.inlay;
          c.beginPath(); c.arc(px, py, finR * 0.34, 0, Math.PI * 2); c.fill();
        });

        // 2C) Thick 3D Extruded Hull Side Wall (multi-layer wood thickness)
        const layers = 6;
        for (let l = layers; l >= 1; l--) {
          const frac = l / layers;
          traceBoardPath(0, depth3D * frac);
          c.fillStyle = l === layers ? bDef.hullDark : bDef.woodBot;
          c.fill();
        }
        // Subtle vertical wood grain ribs along the 3D side skirt
        c.save();
        traceBoardPath(0, depth3D);
        c.clip();
        c.strokeStyle = 'rgba(0, 0, 0, 0.18)';
        c.lineWidth = 1.5;
        for (let gx = br.x; gx <= br.x + br.w; gx += 18) {
          c.beginPath(); c.moveTo(gx, br.y + br.h - 6); c.lineTo(gx, br.y + br.h + depth3D + 4); c.stroke();
        }
        c.restore();

        // 2D) Top 3D Sculpted Wooden Deck with Realistic Wood Grain & Specular Rim
        const woodGrad = cgView.vertical
          ? c.createLinearGradient(br.x, br.y, br.x + br.w, br.y + br.h * 0.25)
          : c.createLinearGradient(br.x, br.y, br.x + br.w * 0.25, br.y + br.h);
        woodGrad.addColorStop(0, bDef.woodTop);
        woodGrad.addColorStop(0.45, bDef.woodMid);
        woodGrad.addColorStop(1, bDef.woodBot);
        traceBoardPath(0, 0);
        c.fillStyle = woodGrad;
        c.fill();

        // Natural wood grain curves clipped to top deck
        c.save();
        traceBoardPath(0, 0);
        c.clip();
        c.strokeStyle = 'rgba(255, 232, 196, 0.08)';
        c.lineWidth = 1.4;
        for (let i = 0; i < 16; i++) {
          const u = (i + 0.5) / 16;
          c.beginPath();
          if (cgView.vertical) {
            const gx = br.x + br.w * u;
            c.moveTo(gx, br.y);
            c.bezierCurveTo(gx + 10, br.y + br.h * 0.33, gx - 10, br.y + br.h * 0.66, gx, br.y + br.h);
          } else {
            const gy = br.y + br.h * u;
            c.moveTo(br.x, gy);
            c.bezierCurveTo(br.x + br.w * 0.33, gy + 8, br.x + br.w * 0.66, gy - 8, br.x + br.w, gy);
          }
          c.stroke();
        }
        // Top-left studio light sheen across polished wood
        const sheen = c.createLinearGradient(br.x, br.y, br.x + br.w * 0.7, br.y + br.h * 0.5);
        sheen.addColorStop(0, 'rgba(255, 248, 230, 0.20)');
        sheen.addColorStop(0.5, 'rgba(255, 248, 230, 0.03)');
        sheen.addColorStop(1, 'rgba(0, 0, 0, 0.14)');
        c.fillStyle = sheen;
        c.fillRect(br.x, br.y, br.w, br.h);
        c.restore();

        // Carved outer gold/ivory inlay trim
        traceBoardPath(0, 0);
        c.strokeStyle = bDef.inlay;
        c.globalAlpha = 0.42;
        c.lineWidth = 2.4;
        c.stroke();
        c.globalAlpha = 1;
        c.restore();

        // Center carved divider line + subtle directional arrow hints
        c.save();
        c.strokeStyle = 'rgba(42, 22, 8, 0.34)';
        c.lineWidth = 2;
        c.beginPath();
        if (cgView.vertical) {
          c.moveTo(br.x + br.w * 0.5, br.y + br.h * 0.22);
          c.lineTo(br.x + br.w * 0.5, br.y + br.h * 0.78);
        } else {
          c.moveTo(br.x + br.w * 0.2, br.y + br.h * 0.5);
          c.lineTo(br.x + br.w * 0.8, br.y + br.h * 0.5);
        }
        c.stroke();

        // Subtle sowing direction chevrons
        c.fillStyle = 'rgba(255, 232, 190, 0.28)';
        c.font = '800 13px GNWMarks,"Zen Maru Gothic", sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        if (cgView.vertical) {
          c.fillText('', br.x + br.w - 11, br.y + br.h * 0.5);
          c.fillText('', br.x + 11, br.y + br.h * 0.5);
        } else {
          c.fillText('', br.x + br.w * 0.5, br.y + br.h - 11);
          c.fillText('', br.x + br.w * 0.5, br.y + 11);
        }
        c.restore();

        const seedDef = CG_SEEDS.find(s => s.id === settings.cgSeedId) || CG_SEEDS[0];
        const canHumanTap = cg.phase === 'idle' && (cg.turn === 1 || cg.mode === 'pvp');
        const pulse = 0.5 + 0.5 * Math.sin(cg.time * 4.2);

        
        // v198: Draw Nano Banana 3D Carved Wooden Congklak Board (all 5 shop skins!)
        if (false && window.GN_NB && window.GN_NB.img('cg_boards')) {
          const cbMap = { jati: 0, mahoni: 1, naga: 2, bambu: 3, batik: 4 };
          const cbIdx = cbMap[settings.cgBoardId] !== undefined ? cbMap[settings.cgBoardId] : 0;
          c.save();
          if (cgView.vertical) {
            const padX = br.w * 0.08, padY = br.h * 0.085;
            window.GN_NB.drawCell(c, 'cg_boards', 5, 1, cbIdx, br.x - padX, br.y - padY, br.w + padX * 2, br.h + padY * 2);
          } else {
            const cxB = br.x + br.w * 0.5, cyB = br.y + br.h * 0.5;
            c.translate(cxB, cyB);
            c.rotate(Math.PI * 0.5);
            const padX = br.h * 0.08, padY = br.w * 0.085;
            window.GN_NB.drawCell(c, 'cg_boards', 5, 1, cbIdx, -(br.h * 0.5 + padX), -(br.w * 0.5 + padY), br.h + padX * 2, br.w + padY * 2);
          }
          c.restore();
        }

        // 3) Draw all pits & lumbungs + seeds + crisp count badges
        for (let i = 0; i < cgView.pits.length; i++) {
          const p = cgView.pits[i];
          const count = cg.board[i] || 0;
          const isPlayablePit = canHumanTap && !p.isStore && cgIsOwnPit(i, cg.turn) && count > 0;
          const isHovered = isPlayablePit && cg.hoverIdx === i;

          // Deep 3D recessed carved bowl interior (cast shadow at top-left, lit rim at bottom-right)
          c.save();
          const pitGrad = c.createRadialGradient(p.x + p.rx * 0.24, p.y + p.ry * 0.26, p.r * 0.08, p.x, p.y, Math.max(p.rx, p.ry) * 1.08);
          pitGrad.addColorStop(0, bDef.pitTop);
          pitGrad.addColorStop(0.65, bDef.pitBot);
          pitGrad.addColorStop(1, bDef.hullDark);
          c.fillStyle = pitGrad;
          c.beginPath();
          c.ellipse(p.x, p.y, p.rx, p.ry, 0, 0, Math.PI * 2);
          c.fill();

          // Inner upper-left bowl shadow crescent for 3D depth
          c.save();
          c.beginPath(); c.ellipse(p.x, p.y, p.rx, p.ry, 0, 0, Math.PI * 2); c.clip();
          c.strokeStyle = 'rgba(0, 0, 0, 0.45)';
          c.lineWidth = Math.max(3, p.r * 0.16);
          c.beginPath(); c.ellipse(p.x + 2, p.y + 3, p.rx, p.ry, 0, Math.PI * 0.95, Math.PI * 2.05); c.stroke();
          c.restore();

          // Carved rim highlight
          if (isPlayablePit) {
            c.strokeStyle = isHovered
              ? 'rgba(255, 224, 118, 0.96)'
              : `rgba(255, 228, 152, ${0.34 + pulse * 0.34})`;
            c.lineWidth = isHovered ? 3.2 : 2.1;
          } else {
            c.strokeStyle = p.isStore ? 'rgba(255, 224, 178, 0.34)' : 'rgba(255, 224, 178, 0.18)';
            c.lineWidth = p.isStore ? 2.2 : 1.4;
          }
          c.stroke();

          // Draw seeds inside pit (up to 18 visible neatly clustered)
          const visibleSeeds = Math.min(count, p.isStore ? 24 : 14);
          const seedR = Math.max(4.5, Math.min(8.2, p.r * 0.25));
          for (let s = 0; s < visibleSeeds; s++) {
            const ang = s * 2.39996 + i * 0.7;
            const spread = p.isStore ? Math.sqrt((s + 0.5) / 24) * 0.68 : Math.sqrt((s + 0.5) / 14) * 0.62;
            const sx = p.x + Math.cos(ang) * p.rx * spread;
            const sy = p.y + Math.sin(ang) * p.ry * spread;
            cgDrawSeed(c, sx, sy, seedR, seedDef, s + i * 3);
          }

          // Clear numeric count badge
          c.font = `900 ${p.isStore ? 16 : 13}px -apple-system, BlinkMacSystemFont, "Segoe UI", "Zen Maru Gothic", sans-serif`;
          c.textAlign = 'center';
          c.textBaseline = 'middle';

          if (p.isStore) {
            // Pill badge at edge of store
            const badgeX = cgView.vertical ? p.x + p.rx * 0.84 : p.x;
            const badgeY = cgView.vertical ? p.y : p.y + p.ry * 0.84;
            c.fillStyle = 'rgba(34, 18, 8, 0.86)';
            c.beginPath();
            c.arc(badgeX, badgeY, 15, 0, Math.PI * 2);
            c.fill();
            c.strokeStyle = 'rgba(255, 232, 180, 0.45)';
            c.lineWidth = 1.4;
            c.stroke();
            c.fillStyle = '#ffe082';
            c.fillText(String(count), badgeX, badgeY + 0.5);
          } else {
            // Small crisp counter pill right next to the pit toward center divider
            let bx = p.x, by = p.y;
            if (cgView.vertical) {
              bx = p.owner === 1 ? p.x - p.rx - 13 : p.x + p.rx + 13;
            } else {
              by = p.owner === 1 ? p.y - p.ry - 13 : p.y + p.ry + 13;
            }
            c.fillStyle = count > 0 ? 'rgba(34, 18, 8, 0.82)' : 'rgba(34, 18, 8, 0.42)';
            c.beginPath();
            c.arc(bx, by, 11.5, 0, Math.PI * 2);
            c.fill();
            c.fillStyle = count > 0 ? '#f8efd9' : 'rgba(248, 239, 217, 0.45)';
            c.fillText(String(count), bx, by + 0.5);
          }
          c.restore();
        }

        // 4) Ripples
        for (const rp of cg.ripples) {
          const t0 = rp.life / rp.maxLife;
          const r = rp.r + (rp.maxR - rp.r) * (1 - Math.pow(1 - t0, 3));
          c.save();
          c.globalAlpha = Math.max(0, 1 - t0);
          c.strokeStyle = rp.color;
          c.lineWidth = 2.6 * (1 - t0 * 0.5);
          c.beginPath();
          c.arc(rp.x, rp.y, r, 0, Math.PI * 2);
          c.stroke();
          c.restore();
        }

        // 5) Flying Capture / Sweep Seeds
        for (const fs of cg.flySeeds) {
          if (fs.t < 0 || fs.t > 1) continue;
          const e = 1 - Math.pow(1 - fs.t, 2);
          const x = fs.fx + (fs.tx - fs.fx) * e;
          const y = fs.fy + (fs.ty - fs.fy) * e - Math.sin(fs.t * Math.PI) * 38;
          cgDrawSeed(c, x, y, 7.5, seedDef, 1);
        }

        // 6) Active Sowing Hand Cursor
        if (cg.phase === 'sowing' && cgView.pits[cg.fromIdx] && cgView.pits[cg.toIdx]) {
          const a = cgView.pits[cg.fromIdx];
          const b = cgView.pits[cg.toIdx];
          const e = Math.min(1, Math.max(0, cg.stepT));
          const x = a.x + (b.x - a.x) * e;
          const y = a.y + (b.y - a.y) * e - Math.sin(e * Math.PI) * 20;

          c.save();
          c.fillStyle = 'rgba(255, 224, 130, 0.94)';
          c.shadowColor = 'rgba(255, 200, 70, 0.8)';
          c.shadowBlur = 14;
          c.beginPath();
          c.arc(x, y, 15, 0, Math.PI * 2);
          c.fill();
          c.shadowBlur = 0;
          c.fillStyle = '#3a200d';
          c.font = '900 13px -apple-system, "Zen Maru Gothic", sans-serif';
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          c.fillText(String(cg.hand), x, y + 0.5);
          c.restore();
        }

        // 7) Floating Callout Texts
        for (const ft of cg.popTexts) {
          gnDrawComicPop(c, ft.x, ft.y, ft.text, ft.color || '#ffe082', ft.life / Math.max(0.01, ft.maxLife), { size: 22 });
        }
      }

      function cgHitTestPit(clientX, clientY) {
        const rect = cgCanvas.getBoundingClientRect();
        const x = clientX - rect.left;
        const y = clientY - rect.top;
        let bestIdx = -1;
        let bestD2 = Infinity;
        for (let i = 0; i < cgView.pits.length; i++) {
          const p = cgView.pits[i];
          if (p.isStore) continue;
          const dx = x - p.x;
          const dy = y - p.y;
          const d2 = dx * dx + dy * dy;
          const hitR = Math.max(p.r * 1.28, 28);
          if (d2 <= hitR * hitR && d2 < bestD2) {
            bestD2 = d2;
            bestIdx = i;
          }
        }
        return bestIdx;
      }

      cgCanvas.addEventListener('pointermove', (e) => {
        if (activeView !== 'congklak' || cg.phase !== 'idle') { cg.hoverIdx = -1; return; }
        cg.hoverIdx = cgHitTestPit(e.clientX, e.clientY);
      });
      cgCanvas.addEventListener('pointercancel', () => { cg.hoverIdx = -1; });

      cgCanvas.addEventListener('pointerdown', (e) => {
        sound.unlock();
        if (activeView !== 'congklak' || cg.phase !== 'idle') return;
        if (cg.turn === 2 && cg.mode !== 'pvp') return;
        const idx = cgHitTestPit(e.clientX, e.clientY);
        if (idx === -1) return;
        if (cgIsOwnPit(idx, cg.turn) && cg.board[idx] > 0) {
          e.preventDefault();
          cgBeginMove(idx);
        }
      }, { passive: false });

      // Congklak Menu & Overlay Event Bindings
      document.getElementById('btn-cgm-back').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); showView('hub'); });
      document.getElementById('btn-cgm-settings').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); openSettings('congklakMenu'); });

      document.querySelectorAll('[data-cg-mode]').forEach(btn => {
        btn.addEventListener('click', () => {
          sound.unlock(); sound.playUiTap();
          settings.cgMode = btn.getAttribute('data-cg-mode');
          saveSettings();
          renderCongklakMenu();
        });
      });

      document.querySelectorAll('[data-cg-size]').forEach(btn => {
        btn.addEventListener('click', () => {
          sound.unlock(); sound.playUiTap();
          settings.cgSize = Number(btn.getAttribute('data-cg-size'));
          saveSettings();
          renderCongklakMenu();
        });
      });

      document.getElementById('btn-cgm-continue').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startCongklakMatch('level', meta.cgLevels.highestUnlocked); });
      document.getElementById('btn-cg-daily').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startCongklakMatch('daily', 1); });
      document.getElementById('btn-cg-endless').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startCongklakMatch('endless', 1, false); });
      document.getElementById('cg-tab-levels').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); cgMenuTab = 'levels'; renderCongklakMenu(); });
      document.getElementById('cg-tab-free').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); cgMenuTab = 'free'; renderCongklakMenu(); });

      document.getElementById('btn-cgm-start').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); if (settings.cgMode === 'pvp') openPartyPicker('congklak'); else startCongklakMatch('free', 1); });
      document.getElementById('btn-cg-pause').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); openPauseMenu(); });
      document.getElementById('btn-cg-menu').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); openPauseMenu(); });
      document.getElementById('btn-cg-restart').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startCongklakMatch(cg.playMode, cg.level, false); });

      document.getElementById('btn-cg-intro-ok').addEventListener('click', () => {
        sound.unlock(); sound.playUiTap();
        settings.seenCgTutorial = true;
        saveSettings();
        document.getElementById('overlay-cg-intro').classList.add('hidden');
        cg.phase = 'idle';
        cgUpdateHud(false, false);
      });

      document.getElementById('btn-cg-end-next').addEventListener('click', () => {
        sound.unlock(); sound.playUiTap();
        if (cg.playMode === 'endless') startCongklakMatch('endless', 1, true);
        else startCongklakMatch('level', cg.level + 1);
      });
      document.getElementById('btn-cg-end-replay').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startCongklakMatch(cg.playMode, cg.level, false); });
      document.getElementById('btn-cg-end-mode').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); closeOverlays(); showView('congklakMenu'); });
      document.getElementById('btn-cg-end-quit').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); closeOverlays(); showView('hub'); });

      window.addEventListener('resize', cgResize);
      window.addEventListener('orientationchange', () => setTimeout(cgResize, 120));


      
      Object.assign(window, { cg, cgView, cgModeLabel, cgRender, cgResize, cgUpdate, renderCongklakMenu, startCongklakMatch });
      if (window._gnMarkGameReady) window._gnMarkGameReady('congklak');
})();

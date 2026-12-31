(() => {
  'use strict';
/* =====================================================================
         V24 GAME 2 ENGINE: KARTU DOMINO (GAPLE TRADISIONAL) - 1 TO 4 PLAYERS
         28 Unique Double-Six Tiles, 4 Seats x 7 Tiles, Fair AI, S-Curve Chain
         ===================================================================== */

      const DM_CHAPTERS = [
        { id: 0, nameId: 'Pemula Warung (1–10)', nameEn: 'Warung Rookie (1–10)', start: 1, end: 10 },
        { id: 1, nameId: 'Strategi Balak (11–20)', nameEn: 'Double Tactics (11–20)', start: 11, end: 20 },
        { id: 2, nameId: 'Meja Pos Ronda (21–30)', nameEn: 'Night Watch (21–30)', start: 21, end: 30 },
        { id: 3, nameId: 'Kunci Ujung (31–40)', nameEn: 'Endgame Lock (31–40)', start: 31, end: 40 },
        { id: 4, nameId: 'Raja Gaple (41–50)', nameEn: 'Gaple King (41–50)', start: 41, end: 50 }
      ];

      window.dmActiveChapter = window.dmActiveChapter || 0;
      const dmSetup = { type: 'bot', humanCount: 2, aiDiff: 'medium', format: 'single' };

      function dmCreateSet() {
        const tiles = [];
        for (let a = 0; a <= 6; a++) {
          for (let b = a; b <= 6; b++) {
            tiles.push({ id: `${a}-${b}`, a, b, isBalak: a === b, pips: a + b });
          }
        }
        return tiles;
      }

      function dmShuffle(arr) {
        const a = arr.slice();
        for (let i = a.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          const t = a[i]; a[i] = a[j]; a[j] = t;
        }
        return a;
      }

      function dmBalakName(v) {
        const en = typeof settings !== 'undefined' && settings.lang === 'en';
        const nm = en ? ['Blank', 'One', 'Two', 'Three', 'Four', 'Five', 'Six'] : ['Kosong', 'Satu', 'Dua', 'Tiga', 'Empat', 'Lima', 'Enam'];
        return en ? `Double ${nm[v] || v}` : `Balak ${nm[v] || v}`;
      }

      function dmHandPips(hand) {
        let s = 0;
        for (let i = 0; i < hand.length; i++) s += hand[i].pips;
        return s;
      }

      function dmBuildLevelSpec(lvl) {
        const n = Math.max(1, Math.min(DM_TOTAL_LEVELS, lvl));
        const en = typeof settings !== 'undefined' && settings.lang === 'en';
        if (n <= 10) return { level: n, ai: 'easy',   format: 'single', targetPts: 0, targetWins: 1, maxPipsWin: 99, desc: en ? 'Win 1 Gaple round against 3 Casual Bots' : 'Menangin 1 ronde Gaple lawan 3 Bot Santai' };
        if (n <= 20) return { level: n, ai: n <= 15 ? 'easy' : 'medium', format: n % 2 === 0 ? 'bo3' : 'single', targetPts: 0, targetWins: n % 2 === 0 ? 2 : 1, maxPipsWin: n % 2 !== 0 ? 8 : 99, desc: en ? (n % 2 === 0 ? 'Win Best of 3 against 3 Bots' : 'Win the round with at most 8 pips remaining') : (n % 2 === 0 ? 'Menang Best of 3 melawan 3 Bot' : 'Menangin ronde dengan sisa mata maksimal 8') };
        if (n <= 30) return { level: n, ai: 'medium', format: n >= 26 ? 'pts50' : 'bo3', targetPts: n >= 26 ? 50 : 0, targetWins: 2, maxPipsWin: 99, desc: en ? (n >= 26 ? 'Reach 50 points before the 3 Bots' : 'Win Best of 3 at the Night Watch table') : (n >= 26 ? 'Kumpulin 50 poin duluan dari 3 Bot' : 'Menang Best of 3 di meja Pos Ronda') };
        if (n <= 40) return { level: n, ai: n >= 35 ? 'hard' : 'medium', format: n % 2 === 0 ? 'bo3' : 'pts60', targetPts: n % 2 === 0 ? 0 : 60, targetWins: 2, maxPipsWin: 99, desc: en ? (n % 2 === 0 ? 'Beat 3 Expert Bots (Best of 3)' : 'Score 60 points against 3 tough Bots') : (n % 2 === 0 ? 'Taklukkan 3 Bot Mahir (Best of 3)' : 'Raih 60 poin melawan 3 Bot tangguh') };
        return { level: n, ai: 'hard', format: n % 2 === 0 ? 'pts100' : 'bo5', targetPts: n % 2 === 0 ? 100 : 0, targetWins: 3, maxPipsWin: 99, desc: en ? (n % 2 === 0 ? 'Score 100 points against 3 Expert Bots' : 'Win Best of 5 against 3 Expert Bots') : (n % 2 === 0 ? 'Raih 100 poin melawan 3 Bot Mahir' : 'Menang Best of 5 melawan 3 Bot Mahir') };
      }

      const dmCanvas = document.getElementById('domino-canvas');
      const dmCtx = dmCanvas ? dmCanvas.getContext('2d', { alpha: false }) : null;
      const dmView = { w: 360, h: 640, dpr: 1 };

      const dm = {
        mode: 'level', // 'level' | 'daily' | 'endless' | 'free-bot' | 'free-pvp'
        level: 1,
        spec: null,
        aiDiff: 'medium',
        format: 'single', // 'single' | 'bo3' | 'bo5' | 'pts50' | 'pts60' | 'pts100'
        phase: 'idle', // 'dealing' | 'curtain' | 'turn' | 'bot-think' | 'round-over' | 'ended' | 'paused'
        phaseBeforePause: 'turn',
        roundNum: 1,
        openerSeat: -1,
        turnSeat: 0,
        players: [], // { name, isHuman, hand:[], points:0, roundWins:0, lastAction:'' }
        // Chain state
        center: null, // { a, b, isBalak }
        leftChain: [],  // array of { a, b, connectVal, outVal, isBalak }
        rightChain: [], // array of { a, b, connectVal, outVal, isBalak }
        leftEnd: -1,
        rightEnd: -1,
        placedLayout: [], // computed screen-independent world rects { x, y, w, h, valA, valB, horiz, isBalak, age }
        leftSlot: null,   // { x, y, w, h }
        rightSlot: null,  // { x, y, w, h }
        // Tracking for fair Hard AI
        playedCounts: [0,0,0,0,0,0,0],
        passedNums: [new Set(), new Set(), new Set(), new Set()],
        consecutivePasses: 0,
        // Interaction & camera
        selectedIdx: -1,
        handRects: [],
        panX: 0, panY: 0,
        dragging: false, dragPtr: null, dragStartX: 0, dragStartY: 0, panStartX: 0, panStartY: 0, didDrag: false,
        camScale: 1, camOffX: 0, camOffY: 0,
        // Timers & feedback
        botTimer: 0,
        dealT: 0,
        time: 0,
        endlessStreak: 0,
        bannerText: '',
        bannerSub: '',
        bannerCol: '#fde047',
        roundSummary: null,
        particles: []
      };

      function dmGetSkin() {
        return DM_SKINS.find(s => s.id === settings.dmSkinId) || DM_SKINS[0];
      }

      function dmResize() {
        if (!dmCanvas) return;
        const w = Math.max(1, window.innerWidth), h = Math.max(1, window.innerHeight);
        const dpr = getTargetDpr();
        dmView.w = w; dmView.h = h; dmView.dpr = dpr;
        dmCanvas.width = Math.round(w * dpr);
        dmCanvas.height = Math.round(h * dpr);
        dmComputeChainLayout();
      }

      function renderDominoMenu() {
        const bank = document.getElementById('dm-bank-stars');
        if (bank) bank.textContent = String(getAvailableStars());
        const pt = document.getElementById('dmm-progress-title');
        if (pt) pt.textContent = `Level ${meta.dmLevels.highestUnlocked} / ${DM_TOTAL_LEVELS}`;
        const ps = document.getElementById('dmm-progress-stars');
        if (ps) ps.textContent = ` ${get_dm_Stars()} / ${DM_TOTAL_LEVELS * 3} ${settings.lang === 'en' ? 'Stars' : 'Bintang'}`;
        const btnC = document.getElementById('btn-dmm-continue');
        if (btnC) btnC.textContent = settings.lang === 'en' ? 'Solo Play' : 'Main Sendiri';

        const db = document.getElementById('dm-daily-badge');
        if (db) {
          const done = isDailyDone('domino');
          db.textContent = done ? (settings.lang === 'en' ? 'Done ' : 'Selesai ') : '+3 ';
          db.classList.toggle('done', done);
        }
        const eb = document.getElementById('dm-endless-badge');
        if (eb) eb.textContent = `Streak ${meta.dmEndless.bestStreak || 0}`;

        const sk = dmGetSkin();
        const sn = document.getElementById('dmm-skin-name');
        if (sn) sn.textContent = sk.nameId;
        renderShopDots('dmm-skin-dots', DM_SKINS, 'dmskin', settings.dmSkinId, 'dmSkinId', 'dmm-skin-name', renderDominoMenu);

        const cTabs = document.getElementById('dm-chapter-tabs');
        if (cTabs) {
          cTabs.innerHTML = '';
          DM_CHAPTERS.forEach(ch => {
            const b = document.createElement('button');
            b.type = 'button';
            b.className = `chapter-tab${ch.id === dmActiveChapter ? ' active' : ''}`;
            b.textContent = ch.nameId;
            b.addEventListener('click', () => { sound.unlock(); sound.playUiTap(); dmActiveChapter = ch.id; renderDominoMenu(); });
            cTabs.appendChild(b);
          });
        }

        const grid = document.getElementById('dm-level-grid');
        if (grid) {
          grid.innerHTML = '';
          const ch = DM_CHAPTERS[dmActiveChapter] || DM_CHAPTERS[0];
          for (let lvl = ch.start; lvl <= ch.end; lvl++) {
            const unlocked = settings.unlockAll || lvl <= meta.dmLevels.highestUnlocked;
            const stars = Number(meta.dmLevels.stars[lvl]) || 0;
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = `lvl-btn${lvl === meta.dmLevels.highestUnlocked ? ' current' : ''}${unlocked ? '' : ' locked'}`;
            btn.innerHTML = unlocked
              ? `<span class="lvl-num">${lvl}</span><span class="lvl-stars">${'<span class="on"></span>'.repeat(stars)}${''.repeat(3 - stars)}</span>`
              : `<span class="lvl-num">${lvl}</span><span class="lvl-lock"><svg class="ui-ico" style="width:1em;height:1em;vertical-align:-0.12em" viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"></rect><path d="M8 11V7a4 4 0 0 1 8 0v4"></path></svg></span>`;
            if (unlocked) {
              btn.addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startDominoMatch('level', lvl); });
            }
            grid.appendChild(btn);
          }
        }
        dmSyncSetupUI();
      }

      function dmSyncSetupUI() {
        const isPvp = dmSetup.type === 'pvp';
        document.querySelectorAll('#dm-free-type-row .cg-opt-btn').forEach(b => b.classList.toggle('active', b.dataset.dmType === dmSetup.type));
        document.querySelectorAll('#dm-human-cnt-row .cg-opt-btn').forEach(b => b.classList.toggle('active', Number(b.dataset.dmHcnt) === dmSetup.humanCount));
        document.querySelectorAll('#dm-ai-row .cg-opt-btn').forEach(b => b.classList.toggle('active', b.dataset.dmAi === dmSetup.aiDiff));
        document.querySelectorAll('#dm-fmt-row .cg-opt-btn').forEach(b => b.classList.toggle('active', b.dataset.dmFmt === dmSetup.format));

        const hBlk = document.getElementById('dm-human-cnt-block');
        if (hBlk) hBlk.style.display = isPvp ? 'flex' : 'none';
        const aiBlk = document.getElementById('dm-ai-diff-block');
        if (aiBlk) aiBlk.style.display = (!isPvp || dmSetup.humanCount < 4) ? 'flex' : 'none';

        for (let i = 1; i <= 4; i++) {
          const inp = document.getElementById(`dm-inp-p${i}`);
          if (!inp) continue;
          inp.style.display = (i === 1 || (isPvp && i <= dmSetup.humanCount)) ? 'block' : 'none';
        }
      }

      function dmHumanCount() {
        return dm.players.filter(p => p.isHuman).length;
      }

      function dmLegalMovesForSeat(seatIdx) {
        const pl = dm.players[seatIdx];
        if (!pl) return [];
        const moves = [];
        // First move of round
        if (!dm.center) {
          const must66 = (dm.roundNum === 1 || dm.openerSeat < 0);
          pl.hand.forEach((tile, idx) => {
            if (!must66 || (tile.a === 6 && tile.b === 6)) {
              moves.push({ handIdx: idx, tile, side: 'center' });
            }
          });
          // Safety fallback if somehow 6|6 not found
          if (moves.length === 0) {
            pl.hand.forEach((tile, idx) => moves.push({ handIdx: idx, tile, side: 'center' }));
          }
          return moves;
        }
        pl.hand.forEach((tile, idx) => {
          const matchL = (tile.a === dm.leftEnd || tile.b === dm.leftEnd);
          const matchR = (tile.a === dm.rightEnd || tile.b === dm.rightEnd);
          if (matchL) moves.push({ handIdx: idx, tile, side: 'left' });
          if (matchR) moves.push({ handIdx: idx, tile, side: 'right' });
        });
        return moves;
      }

      function dmTileLegalSides(seatIdx, handIdx) {
        const moves = dmLegalMovesForSeat(seatIdx).filter(m => m.handIdx === handIdx);
        return {
          center: moves.some(m => m.side === 'center'),
          left: moves.some(m => m.side === 'left'),
          right: moves.some(m => m.side === 'right')
        };
      }

      function dmGetTargetPoints() {
        if (dm.format === 'pts50') return 50;
        if (dm.format === 'pts60') return 60;
        if (dm.format === 'pts100') return 100;
        return 0;
      }
      function dmGetTargetRoundWins() {
        if (dm.format === 'bo3') return 2;
        if (dm.format === 'bo5') return 3;
        return 1;
      }

      function dmUpdateHud() {
        const tag = document.getElementById('dm-hud-tag');
        if (tag) {
          if (dm.mode === 'level') tag.textContent = `LVL ${dm.level}`;
          else if (dm.mode === 'daily') tag.textContent = 'HARIAN';
          else if (dm.mode === 'endless') tag.textContent = `STREAK ${dm.endlessStreak}`;
          else if (dm.mode === 'free-pvp') tag.textContent = `GAPLE ${dmHumanCount()}P`;
          else tag.textContent = 'GAPLE';
        }
        const rv = document.getElementById('dm-round-val');
        const sv = document.getElementById('dm-score-val');
        const sl = document.getElementById('dm-lbl-score');
        if (rv) rv.textContent = String(dm.roundNum);
        const tgtPts = dmGetTargetPoints();
        if (dm.mode === 'endless') {
          if (sl) sl.textContent = 'Streak';
          if (sv) sv.textContent = String(dm.endlessStreak);
        } else if (tgtPts > 0) {
          if (sl) sl.textContent = settings.lang === 'en' ? 'Pts' : 'Poin';
          if (sv) sv.textContent = `${dm.players[0]?.points || 0}/${tgtPts}`;
        } else if (dm.format === 'bo3' || dm.format === 'bo5') {
          if (sl) sl.textContent = settings.lang === 'en' ? 'Wins' : 'Menang';
          if (sv) sv.textContent = `${dm.players[0]?.roundWins || 0}/${dmGetTargetRoundWins()}`;
        } else {
          if (sl) sl.textContent = 'Poin';
          if (sv) sv.textContent = String(dm.players[0]?.points || 0);
        }
      }

      function dmUpdateDock() {
        const bCurtain = document.getElementById('btn-dm-curtain');
        const bLeft = document.getElementById('btn-dm-left');
        const bRight = document.getElementById('btn-dm-right');
        const bPass = document.getElementById('btn-dm-pass');
        const bNext = document.getElementById('btn-dm-next-round');
        const bCen = document.getElementById('btn-dm-center');
        [bCurtain, bLeft, bRight, bPass, bNext, bCen].forEach(b => b && b.classList.add('hidden'));

        if (Math.hypot(dm.panX, dm.panY) > 28 && bCen && dm.phase !== 'ended') {
          bCen.classList.remove('hidden');
        }

        if (dm.phase === 'curtain') {
          const pl = dm.players[dm.turnSeat];
          if (bCurtain) {
            bCurtain.textContent = settings.lang === 'en' ? `Reveal ${pl ? pl.name + "'s" : ''} Cards` : `Buka Kartu ${pl ? pl.name : ''}`;
            bCurtain.classList.remove('hidden');
          }
          return;
        }
        if (dm.phase === 'round-over') {
          if (bNext) {
            const locked = !!dm.pendingMatchEnd;
            bNext.disabled = locked;
            if (!locked) bNext.classList.remove('hidden');
          }
          return;
        }
        if (dm.phase !== 'turn') return;
        const pl = dm.players[dm.turnSeat];
        if (!pl || !pl.isHuman) return;

        const allMoves = dmLegalMovesForSeat(dm.turnSeat);
        if (allMoves.length === 0) {
          if (bPass) bPass.classList.remove('hidden');
          return;
        }

        if (dm.selectedIdx >= 0 && dm.selectedIdx < pl.hand.length) {
          const sides = dmTileLegalSides(dm.turnSeat, dm.selectedIdx);
          if (sides.center) {
            if (bLeft) { bLeft.textContent = settings.lang === 'en' ? 'Place on Table' : 'Pasang di Meja'; bLeft.classList.remove('hidden'); }
          } else {
            if (sides.left && bLeft) { bLeft.textContent = settings.lang === 'en' ? ` Play Left (${dm.leftEnd})` : ` Pasang Kiri (${dm.leftEnd})`; bLeft.classList.remove('hidden'); }
            if (sides.right && bRight) { bRight.textContent = settings.lang === 'en' ? `Play Right (${dm.rightEnd}) ` : `Pasang Kanan (${dm.rightEnd}) `; bRight.classList.remove('hidden'); }
          }
        }
      }

      function startDominoMatch(mode = 'level', level = 1, customCfg = null) {
        closeOverlays();
        currentGameId = 'domino';
        dm.mode = mode;
        dm.level = level;
        dm.pendingMatchEnd = null; dm.matchEndTimer = 0;
        dm.roundNum = 1;
        dm.openerSeat = -1;
        dm.endlessStreak = 0;
        dm.particles = [];
        dm.roundSummary = null;

        const botNames = ['Bot 1', 'Bot 2', 'Bot 3'];
        const soloName = (settings.playerName || '').trim() || 'Kamu';
        const cNames = (customCfg && Array.isArray(customCfg.names)) ? customCfg.names : (mode === 'free-pvp' && Array.isArray(dm._pvpNames) ? dm._pvpNames : null);
        if (customCfg && Array.isArray(customCfg.names)) dm._pvpNames = customCfg.names.slice();
        else if (mode !== 'free-pvp') dm._pvpNames = null;
        const p1Name = (cNames && cNames[0]) || (document.getElementById('dm-inp-p1')?.value || '').trim() || soloName;
        const p2Name = (cNames && cNames[1]) || (document.getElementById('dm-inp-p2')?.value || '').trim() || 'Pemain 2';
        const p3Name = (cNames && cNames[2]) || (document.getElementById('dm-inp-p3')?.value || '').trim() || 'Pemain 3';
        const p4Name = (cNames && cNames[3]) || (document.getElementById('dm-inp-p4')?.value || '').trim() || 'Pemain 4';

        let seats;
        if (mode === 'level') {
          dm.spec = dmBuildLevelSpec(level);
          dm.aiDiff = dm.spec.ai;
          dm.format = dm.spec.format;
          seats = [
            { name: soloName, isHuman: true },
            { name: botNames[0], isHuman: false },
            { name: botNames[1], isHuman: false },
            { name: botNames[2], isHuman: false }
          ];
        } else if (mode === 'daily') {
          dm.spec = { level: 0, ai: 'medium', format: 'bo3', targetPts: 0, targetWins: 2, maxPipsWin: 99, desc: settings.lang === 'en' ? 'Daily Challenge: Win Best of 3 Gaple' : 'Tantangan Harian: Menang Best of 3 Gaple' };
          dm.aiDiff = 'medium';
          dm.format = 'bo3';
          seats = [
            { name: soloName, isHuman: true },
            { name: botNames[0], isHuman: false },
            { name: botNames[1], isHuman: false },
            { name: botNames[2], isHuman: false }
          ];
        } else if (mode === 'endless') {
          dm.spec = null;
          dm.aiDiff = 'medium';
          dm.format = 'single';
          seats = [
            { name: soloName, isHuman: true },
            { name: botNames[0], isHuman: false },
            { name: botNames[1], isHuman: false },
            { name: botNames[2], isHuman: false }
          ];
        } else if (mode === 'free-pvp') {
          const hCnt = Math.max(2, Math.min(4, (customCfg && customCfg.humanCount) || dmSetup.humanCount || 2));
          dm.aiDiff = (customCfg && customCfg.aiDiff) || dmSetup.aiDiff || 'medium';
          dm.format = (customCfg && customCfg.format) || dmSetup.format || 'single';
          dm.spec = null;
          if (hCnt === 2) {
            seats = [
              { name: p1Name, isHuman: true },
              { name: botNames[0], isHuman: false },
              { name: p2Name, isHuman: true },
              { name: botNames[1], isHuman: false }
            ];
          } else if (hCnt === 3) {
            seats = [
              { name: p1Name, isHuman: true },
              { name: p2Name, isHuman: true },
              { name: p3Name, isHuman: true },
              { name: botNames[0], isHuman: false }
            ];
          } else {
            seats = [
              { name: p1Name, isHuman: true },
              { name: p2Name, isHuman: true },
              { name: p3Name, isHuman: true },
              { name: p4Name, isHuman: true }
            ];
          }
        } else {
          dm.aiDiff = (customCfg && customCfg.aiDiff) || dmSetup.aiDiff || 'medium';
          dm.format = (customCfg && customCfg.format) || dmSetup.format || 'single';
          dm.spec = null;
          seats = [
            { name: p1Name, isHuman: true },
            { name: botNames[0], isHuman: false },
            { name: botNames[1], isHuman: false },
            { name: botNames[2], isHuman: false }
          ];
        }

        dm.players = seats.map(s => ({
          name: s.name, isHuman: s.isHuman, hand: [], points: 0, roundWins: 0, lastAction: ''
        }));

        showView('domino');
        dmResize();
        dmStartRound();

        if (typeof gnCoachMaybeStart === 'function' && gnCoachMaybeStart('domino')) {
        } else if (dm.mode === 'level' && dm.spec) {
          dm.statusNote = `Level ${dm.level}: ${dm.spec.desc}`;
        }
      }

      function dmStartRound() {
        const tiles = dmShuffle(dmCreateSet());
        for (let s = 0; s < 4; s++) {
          dm.players[s].hand = tiles.slice(s * 7, (s + 1) * 7);
          dm.players[s].lastAction = '';
        }
        dm.center = null;
        dm.leftChain = [];
        dm.rightChain = [];
        dm.leftEnd = -1;
        dm.rightEnd = -1;
        dm.placedLayout = [];
        dm.leftSlot = null;
        dm.rightSlot = null;
        dm.playedCounts = [0, 0, 0, 0, 0, 0, 0];
        dm.passedNums = [new Set(), new Set(), new Set(), new Set()];
        dm.consecutivePasses = 0;
        dm.selectedIdx = -1;
        dm.panX = 0;
        dm.panY = 0;
        dm.bannerText = '';
        dm.bannerSub = '';
        dm.dealT = 0;
        dm.revealT = 0;
        dm.flyAnims = [];
        dm.popTexts = [];

        // Round 1 (or after draw): holder of 6|6 MUST start
        let starter = dm.openerSeat;
        if (dm.roundNum === 1 || starter < 0 || starter > 3) {
          starter = 0;
          for (let s = 0; s < 4; s++) {
            if (dm.players[s].hand.some(t => t.a === 6 && t.b === 6)) { starter = s; break; }
          }
          dm.openerSeat = -1; // enforces 6|6 opening
        }
        dm.turnSeat = starter;
        dm.phase = 'dealing';
        sound.playWoodClack();
        dmComputeChainLayout();
        dmUpdateHud();
        dmUpdateDock();
      }

      function dmBeginTurn() {
        const pl = dm.players[dm.turnSeat];
        dm.selectedIdx = -1;
        if (!pl) return;
        if (pl.isHuman) {
          if (dmHumanCount() > 1) {
            dm.phase = 'curtain';
            dm.revealT = 0;
          } else {
            dm.phase = 'turn';
            if (dm.revealT < 1) dm.revealT = 0;
            // Auto-select if only 1 legal tile (like opening 6|6)
            const moves = dmLegalMovesForSeat(dm.turnSeat);
            const uniq = new Set(moves.map(m => m.handIdx));
            if (uniq.size === 1) dm.selectedIdx = moves[0].handIdx;
          }
        } else {
          dm.phase = 'bot-think';
          dm.botTimer = 0.62 + Math.random() * 0.35;
        }
        dmUpdateDock();
      }

      function dmChooseBotMove(seatIdx) {
        const moves = dmLegalMovesForSeat(seatIdx);
        if (moves.length === 0) return null;
        if (moves.length === 1) return moves[0];

        const pl = dm.players[seatIdx];
        const diff = dm.aiDiff;

        if (diff === 'easy') {
          // Simple valid move: slight avoidance of wasting big balak if alternatives exist
          return moves[Math.floor(Math.random() * moves.length)];
        }

        // Count suits in own hand (strictly private to this bot only!)
        const myCounts = [0, 0, 0, 0, 0, 0, 0];
        pl.hand.forEach(t => {
          myCounts[t.a]++;
          if (t.b !== t.a) myCounts[t.b]++;
        });

        let bestMove = moves[0];
        let bestScore = -1e9;

        for (const m of moves) {
          const t = m.tile;
          let sc = 0;
          if (diff === 'medium') {
            // Prefer high-pip tiles and Balak tiles, keep connected numbers
            sc += t.pips * 2.2;
            if (t.isBalak) sc += 5.0;
            const outVal = m.side === 'center' ? t.b : (m.side === 'left' ? (t.a === dm.leftEnd ? t.b : t.a) : (t.a === dm.rightEnd ? t.b : t.a));
            sc += myCounts[outVal] * 2.4;
            sc += Math.random() * 1.2;
          } else {
            // HARD: Track played counts, opponent PASS history, control endpoints!
            sc += t.pips * 2.4;
            if (t.isBalak) sc += 6.5;
            let newL = dm.leftEnd, newR = dm.rightEnd;
            if (m.side === 'center') { newL = t.a; newR = t.b; }
            else if (m.side === 'left') { newL = (t.a === dm.leftEnd ? t.b : t.a); }
            else { newR = (t.a === dm.rightEnd ? t.b : t.a); }

            // Reward leaving endpoints we still hold copies of
            const remL = myCounts[newL] - ((t.a === newL || t.b === newL) ? 1 : 0);
            const remR = myCounts[newR] - ((t.a === newR || t.b === newR) ? 1 : 0);
            sc += (remL + remR) * 4.2;

            // Reward forcing endpoints onto numbers that opponents previously PASSED on!
            for (let opp = 0; opp < 4; opp++) {
              if (opp === seatIdx) continue;
              if (dm.passedNums[opp].has(newL)) sc += (opp === (seatIdx + 1) % 4 ? 7.5 : 4.0);
              if (dm.passedNums[opp].has(newR)) sc += (opp === (seatIdx + 1) % 4 ? 7.5 : 4.0);
            }
            // Reward playing numbers that are already heavily played on the board (harder for others to match)
            sc += (dm.playedCounts[newL] + dm.playedCounts[newR]) * 1.35;
            // Bonus for locking both ends to the same number we control
            if (newL === newR && remL >= 1) sc += 5.5;
            sc += Math.random() * 0.4;
          }
          if (sc > bestScore) { bestScore = sc; bestMove = m; }
        }
        return bestMove;
      }

      function dmPlayMove(seatIdx, handIdx, side) {
        const pl = dm.players[seatIdx];
        if (!pl || handIdx < 0 || handIdx >= pl.hand.length) return false;
        const tile = pl.hand[handIdx];

        // Validate legality strictly
        if (!dm.center) {
          if ((dm.roundNum === 1 || dm.openerSeat < 0) && !(tile.a === 6 && tile.b === 6)) {
            showToast('Ronde pertama wajib dibuka dengan Balak Enam (6|6)!', 2000);
            return false;
          }
          dm.center = { a: tile.a, b: tile.b, isBalak: tile.isBalak };
          dm.leftEnd = tile.a;
          dm.rightEnd = tile.b;
        } else if (side === 'left') {
          if (tile.a !== dm.leftEnd && tile.b !== dm.leftEnd) {
            showToast(`Kartu ${tile.a}|${tile.b} nggak cocok dengan ujung kiri (${dm.leftEnd})!`, 1800);
            return false;
          }
          const connectVal = dm.leftEnd;
          const outVal = tile.a === connectVal ? tile.b : tile.a;
          dm.leftChain.push({ a: tile.a, b: tile.b, connectVal, outVal, isBalak: tile.isBalak });
          dm.leftEnd = outVal;
        } else if (side === 'right') {
          if (tile.a !== dm.rightEnd && tile.b !== dm.rightEnd) {
            showToast(`Kartu ${tile.a}|${tile.b} nggak cocok dengan ujung kanan (${dm.rightEnd})!`, 1800);
            return false;
          }
          const connectVal = dm.rightEnd;
          const outVal = tile.a === connectVal ? tile.b : tile.a;
          dm.rightChain.push({ a: tile.a, b: tile.b, connectVal, outVal, isBalak: tile.isBalak });
          dm.rightEnd = outVal;
        } else {
          return false;
        }

        // Compute origin coordinates (from player's selected card or Bot seat) for smooth flight animation!
        let srcSx = dmView.w * 0.5, srcSy = dmView.h * 0.5;
        const activeHSeat = (dmHumanCount() > 1 && dm.players[dm.turnSeat]?.isHuman) ? dm.turnSeat : 0;
        if (seatIdx === activeHSeat && Array.isArray(dm.handRects) && dm.handRects[handIdx]) {
          const hr = dm.handRects[handIdx];
          srcSx = hr.x + hr.w * 0.5;
          srcSy = hr.y + hr.h * 0.5;
        } else {
          const relSeat = (seatIdx - activeHSeat + 4) % 4;
          const dmSb0 = gnSafeBounds('view-domino', { minTop: 94, minBot: 14, ignoreBot: ['.dm-dock'] });
          const oppTop0 = dmSb0.top + 16;
          const trayY0 = Math.round(dmView.h - Math.max(12, dmSb0.bot) - 114);
          const tabCy0 = ((oppTop0 + 42) + (trayY0 - 52)) * 0.5;
          if (relSeat === 1) { srcSx = 42; srcSy = tabCy0; }
          else if (relSeat === 2) { srcSx = dmView.w * 0.5; srcSy = oppTop0 + 18; }
          else if (relSeat === 3) { srcSx = dmView.w - 42; srcSy = tabCy0; }
          else { srcSx = dmView.w * 0.5; srcSy = trayY0 + 60; }
        }

        // Remove tile from player hand & update fair board counters
        pl.hand.splice(handIdx, 1);
        dm.playedCounts[tile.a]++;
        if (tile.b !== tile.a) dm.playedCounts[tile.b]++;
        dm.consecutivePasses = 0;
        dm.selectedIdx = -1;
        pl.lastAction = tile.isBalak ? `${dmBalakName(tile.a)} (${tile.a}|${tile.b})` : `${settings.lang === 'en' ? 'Play' : 'Pasang'} ${tile.a}|${tile.b}`;

        sound.playDominoKnock(0.45, false, false);
        doVibrate(tile.isBalak ? [16, 22, 18] : 9);
        dmComputeChainLayout();

        // Find exact newly placed tile slot in placedLayout:
        // placedLayout order = [center, ...rightChain (1..rLen), ...leftChain (1+rLen..end)]
        let dstIdx = -1;
        const rLen = dm.rightChain.length;
        if (side === 'center') dstIdx = 0;
        else if (side === 'right') dstIdx = dm.placedLayout[rLen] ? rLen : 0;
        else if (side === 'left') dstIdx = dm.placedLayout.length - 1;
        let dstTile = dstIdx >= 0 ? dm.placedLayout[dstIdx] : null;

        const afterLand = () => {
          sound.playDominoKnock(tile.isBalak ? 1.15 : 0.88, !!tile.isBalak, false);
          if (pl.isHuman) doVibrate(tile.isBalak ? [14, 20, 14] : 8);
          if (pl.hand.length === 0) {
            dmResolveRound('gaple', seatIdx);
            return;
          }
          dm.turnSeat = (seatIdx + 1) % 4;
          dmBeginTurn();
        };

        if (!pl.isHuman) {
          dm.statusNote = `${pl.name}: ${pl.lastAction}`;
        }

        if (dstTile) {
          dstTile._animId = ++dm._flySeq || (dm._flySeq = 1);
          dm.phase = 'tile-fly';
          dmUpdateDock();
          dm.flyAnims.push({
            id: dstTile._animId,
            dstIdx,
            srcSx, srcSy,
            dstTile,
            t: 0,
            dur: pl.isHuman ? 0.44 : 0.48,
            fromHuman: !!pl.isHuman,
            isBalak: tile.isBalak,
            onComplete: afterLand
          });
          if (tile.isBalak && dm.popTexts) {
            const dstSx = (dm.camOffX || dmView.w * 0.5) + dstTile.x * (dm.camScale || 1);
            const dstSy = (dm.camOffY || dmView.h * 0.45) + dstTile.y * (dm.camScale || 1) - 18;
            if (window.MangaFX && window.MangaFX.isEnabled('domino')) {
              window.MangaFX.word('domino', 'BALAK!!', dstSx, dstSy, { color: '#ff2e3b', size: 32, shards: 10 });
            } else {
              dm.popTexts.push({ x: dstSx, y: dstSy, vy: -34, text: 'BALAK!', color: '#fde047', life: 0, maxLife: 0.85, size: 22 });
            }
          }
        } else {
          afterLand();
        }
        return true;
      }

      function dmDoPass(seatIdx) {
        const pl = dm.players[seatIdx];
        if (!pl) return;
        if (dmLegalMovesForSeat(seatIdx).length > 0) {
          showToast('Masih ada kartu yang bisa dipasang!', 1600);
          return;
        }
        if (dm.leftEnd >= 0) dm.passedNums[seatIdx].add(dm.leftEnd);
        if (dm.rightEnd >= 0) dm.passedNums[seatIdx].add(dm.rightEnd);
        dm.consecutivePasses += 1;
        pl.lastAction = settings.lang === 'en' ? 'PASS' : 'LEWAT';
        sound.playDominoKnock(0.45, false, false);
        if (pl.isHuman) doVibrate(7);
        if (dm.popTexts) dm.popTexts.push({ x: dmView.w * 0.5, y: dmView.h * 0.42, vy: -30, text: settings.lang === 'en' ? 'PASS!' : 'LEWAT!', color: '#fca5a5', life: 0, maxLife: 0.82, size: 21 });
        dm.statusNote = `${pl.name} ${settings.lang === 'en' ? 'PASS' : 'LEWAT'}`;

        if (dm.consecutivePasses >= 4) {
          dmResolveRound('blocked', -1);
          return;
        }
        dm.turnSeat = (seatIdx + 1) % 4;
        dmBeginTurn();
      }

      function dmResolveRound(reason, gapleSeat) {
        if (window.MangaFX) window.MangaFX.banner('domino', reason === 'gaple' ? 'GAPLE!!' : 'TUTUP!!', settings.lang === 'en' ? 'ROUND CLEAR!' : 'RONDE SELESAI!', { icon: 'domino', color: '#ff2e3b', dur: 0.88 });
        const remPips = dm.players.map(p => dmHandPips(p.hand));
        let winnerSeat = -1;
        let isDraw = false;
        let gainedPts = 0;

        if (reason === 'gaple') {
          winnerSeat = gapleSeat;
          gainedPts = remPips.reduce((acc, v, idx) => idx === winnerSeat ? acc : acc + v, 0);
        } else {
          // Blocked game: lowest remaining pip total wins
          const minPip = Math.min(...remPips);
          const tied = [];
          remPips.forEach((v, idx) => { if (v === minPip) tied.push(idx); });
          if (tied.length > 1) {
            isDraw = true;
            winnerSeat = -1;
            gainedPts = 0;
          } else {
            winnerSeat = tied[0];
            gainedPts = remPips.reduce((acc, v, idx) => idx === winnerSeat ? acc : acc + v, 0);
          }
        }

        if (!isDraw && winnerSeat >= 0) {
          dm.players[winnerSeat].points += gainedPts;
          dm.players[winnerSeat].roundWins += 1;
          dm.openerSeat = winnerSeat;
        } else {
          dm.openerSeat = -1;
        }

        // Update lowest pip record for Player 1
        const p0Pips = remPips[0];
        if (meta.dmStats.lowestPip === null || p0Pips < meta.dmStats.lowestPip) {
          meta.dmStats.lowestPip = p0Pips;
        }

        if (reason === 'gaple') {
          const w = dm.players[winnerSeat];
          dm.bannerText = `GAPLE! ${w.name.toUpperCase()} ${settings.lang === 'en' ? 'WINS!' : 'MENANG!'}`;
          dm.bannerSub = settings.lang === 'en' ? `Out of cards! +${gainedPts} pts from opponents' pips` : `Kartu habis! +${gainedPts} poin dari sisa mata lawan`;
          dm.bannerCol = winnerSeat === 0 || dm.mode === 'free-pvp' ? '#fde047' : '#fca5a5';
        } else if (isDraw) {
          dm.bannerText = settings.lang === 'en' ? 'BLOCKED TABLE: DRAW!' : 'MEJA BUNTU: SERI!';
          dm.bannerSub = settings.lang === 'en' ? `Lowest pip total (${Math.min(...remPips)}) tied by multiple players` : `Sisa mata terendah (${Math.min(...remPips)}) dimiliki lebih dari 1 pemain`;
          dm.bannerCol = '#93c5fd';
        } else {
          const w = dm.players[winnerSeat];
          dm.bannerText = settings.lang === 'en' ? `BLOCKED TABLE: ${w.name.toUpperCase()} WINS!` : `MEJA BUNTU: ${w.name.toUpperCase()} MENANG!`;
          dm.bannerSub = settings.lang === 'en' ? `Lowest pip total (${remPips[winnerSeat]}) • +${gainedPts} pts` : `Sisa mata paling kecil (${remPips[winnerSeat]}) • +${gainedPts} poin`;
          dm.bannerCol = winnerSeat === 0 || dm.mode === 'free-pvp' ? '#fde047' : '#fca5a5';
        }

        if (winnerSeat === 0) {
          sound.playCollect(3);
          dmSpawnConfetti(dmView.w * 0.5, dmView.h * 0.44, 30);
        } else if (isDraw) {
          sound.playWoodClack();
        } else {
          sound.playStoneThud(210);
        }

        dm.roundSummary = { reason, winnerSeat, isDraw, gainedPts, remPips };
        dmUpdateHud();

        // Endless streak logic
        if (dm.mode === 'endless') {
          if (winnerSeat === 0) {
            dm.endlessStreak += 1;
            if (dm.endlessStreak > meta.dmEndless.bestStreak) meta.dmEndless.bestStreak = dm.endlessStreak;
            if (dm.endlessStreak % 2 === 0) {
              meta.bonusStars += 1;
              showToast(`Gaple Streak ${dm.endlessStreak}! Bonus +1 `, 2100);
            }
            saveMeta();
            dm.phase = 'round-over';
            dmUpdateDock();
            return;
          } else if (isDraw) {
            dm.phase = 'round-over';
            dmUpdateDock();
            return;
          } else {
            dmFinishMatch(dm.endlessStreak > 0, false, `Streak berhenti di ${dm.endlessStreak} kemenangan Gaple!`);
            return;
          }
        }

        // Check match completion
        const tgtPts = dmGetTargetPoints();
        const tgtWins = dmGetTargetRoundWins();
        let matchDone = false;
        let matchWinnerSeat = -1;

        if (tgtPts > 0) {
          const reached = dm.players.findIndex(p => p.points >= tgtPts);
          if (reached >= 0) { matchDone = true; matchWinnerSeat = reached; }
        } else if (dm.format === 'bo3' || dm.format === 'bo5') {
          const reached = dm.players.findIndex(p => p.roundWins >= tgtWins);
          if (reached >= 0) { matchDone = true; matchWinnerSeat = reached; }
        } else {
          // Single round
          matchDone = true;
          matchWinnerSeat = winnerSeat;
        }

        // Special level pip cap check
        let p0WonMatch = (matchWinnerSeat === 0);
        let subText = dm.bannerSub;
        if (dm.mode === 'level' && dm.spec && matchDone && p0WonMatch && dm.spec.maxPipsWin < 99 && remPips[0] > dm.spec.maxPipsWin) {
          p0WonMatch = false;
          subText = settings.lang === 'en' ? `Round won, but your remaining pips (${remPips[0]}) exceed the ${dm.spec.maxPipsWin} limit!` : `Menang, tapi sisa matamu (${remPips[0]}) melebihi batas ${dm.spec.maxPipsWin}!`;
        }
        if (dm.mode === 'free-pvp' && matchDone && !isDraw) {
          p0WonMatch = true;
          const cw = dm.players[matchWinnerSeat];
          subText = settings.lang === 'en' ? `${cw.name} wins the Gaple table with ${cw.points} pts (${cw.roundWins} rounds)!` : `${cw.name} juara meja Gaple dengan ${cw.points} poin (${cw.roundWins} ronde)!`;
        }

        if (matchDone) {
          dm.phase = 'round-over';
          dm.pendingMatchEnd = { won: p0WonMatch, wasDraw: isDraw && dm.format === 'single', subMsg: subText, matchWinnerSeat };
          dm.matchEndTimer = 1.5;
          dmUpdateDock();
        } else {
          dm.pendingMatchEnd = null;
          dm.phase = 'round-over';
          dmUpdateDock();
        }
      }

      function dmFinishMatch(won, wasDraw, subMsg, matchWinnerSeat = 0) {
        dm.phase = 'ended';
        dm.flyAnims = [];
        dm.popTexts = [];
        dmUpdateDock();
        window.gnReportWin?.('domino',!!(won)); sound.playEnd(won);

        // Update persistent statistics
        meta.dmStats.matches += 1;
        if (won && !wasDraw) {
          meta.dmStats.wins += 1;
          meta.dmStats.curStreak += 1;
          if (meta.dmStats.curStreak > meta.dmStats.bestStreak) meta.dmStats.bestStreak = meta.dmStats.curStreak;
        } else if (!wasDraw) {
          meta.dmStats.losses += 1;
          meta.dmStats.curStreak = 0;
        }

        let stars = 0;
        const p0 = dm.players[0];
        if (dm.mode === 'level' && won) {
          stars = (dm.roundSummary && dm.roundSummary.reason === 'gaple' && dm.roundSummary.winnerSeat === 0) ? 3 : (p0.points >= 25 ? 3 : 2);
          const prev = Number(meta.dmLevels.stars[dm.level]) || 0;
          if (stars > prev) meta.dmLevels.stars[dm.level] = stars;
          if (dm.level >= meta.dmLevels.highestUnlocked && dm.level < DM_TOTAL_LEVELS) {
            meta.dmLevels.highestUnlocked = dm.level + 1;
          }
        } else if (dm.mode === 'daily' && won) {
          stars = 3;
          claimDailyBonus('domino');
        } else if (dm.mode === 'endless') {
          stars = dm.endlessStreak >= 4 ? 3 : (dm.endlessStreak >= 2 ? 2 : (dm.endlessStreak >= 1 ? 1 : 0));
        } else {
          stars = won ? 3 : 0;
        }
        saveMeta();

        const badge = document.getElementById('dm-end-badge');
        const title = document.getElementById('dm-end-title');
        const stEl = document.getElementById('dm-end-stars');
        const sub = document.getElementById('dm-end-sub');
        const bd = document.getElementById('dm-end-breakdown');
        const s1L = document.getElementById('dm-end-lbl-s1'), s1V = document.getElementById('dm-end-val-s1');
        const s2L = document.getElementById('dm-end-lbl-s2'), s2V = document.getElementById('dm-end-val-s2');
        const btnNext = document.getElementById('btn-dm-end-next');

        if (badge) {
          badge.textContent = dm.mode === 'level' ? `Gaple • Level ${dm.level}`
            : (dm.mode === 'daily' ? (settings.lang === 'en' ? 'Daily Challenge' : 'Tantangan Harian')
            : (dm.mode === 'endless' ? `Endless • Streak ${dm.endlessStreak}`
            : (dm.mode === 'free-pvp' ? (settings.lang === 'en' ? `Gaple • ${dmHumanCount()} Players` : `Gaple • ${dmHumanCount()} Pemain`) : (settings.lang === 'en' ? 'Gaple • Free Play' : 'Gaple • Main Bebas'))));
        }
        if (title) {
          const _enDm = settings.lang === 'en';
          if (dm.mode === 'endless') title.textContent = dm.endlessStreak > 0 ? `STREAK ${dm.endlessStreak}!` : (_enDm ? 'GAME OVER!' : 'KALAH!');
          else if (wasDraw) title.textContent = _enDm ? 'DRAW!' : 'HASIL SERI!';
          else if (dm.mode === 'free-pvp' && matchWinnerSeat >= 0) title.textContent = `${dm.players[matchWinnerSeat].name.toUpperCase()} ${_enDm ? 'WINS!' : 'MENANG!'}`;
          else title.textContent = won ? (dm.roundSummary?.reason === 'gaple' ? (_enDm ? 'GAPLE! YOU WIN!' : 'GAPLE! MENANG!') : (_enDm ? 'YOU WIN!' : 'MENANG!')) : (_enDm ? 'YOU LOSE!' : 'KALAH!');
        }
        if (stEl) stEl.innerHTML = `${'<span class="on"></span>'.repeat(stars)}${''.repeat(3 - stars)}`;
        if (sub) sub.textContent = subMsg;

        if (bd) {
          const rem = dm.roundSummary ? dm.roundSummary.remPips : dm.players.map(p => dmHandPips(p.hand));
          bd.innerHTML = dm.players.map((p, idx) => {
            const isW = idx === matchWinnerSeat;
            return `<div class="cg-bd-row${isW ? ' win' : ''}"><span>${p.name}${isW ? ' ' : ''}</span><span>${settings.lang === 'en' ? `${rem[idx]} pips left` : `Sisa ${rem[idx]} mata`} • <strong>${p.points} pts</strong> (${p.roundWins}W)</span></div>`;
          }).join('');
        }
        if (s1L) s1L.textContent = dm.mode === 'endless' ? (settings.lang === 'en' ? 'Current Streak' : 'Streak Ini') : (settings.lang === 'en' ? 'Total Pts' : 'Total Poin');
        if (s1V) s1V.textContent = dm.mode === 'endless' ? String(dm.endlessStreak) : String(p0.points);
        if (s2L) s2L.textContent = settings.lang === 'en' ? 'Rounds Won' : 'Ronde Menang';
        if (s2V) s2V.textContent = String(p0.roundWins);

        const swl = document.getElementById('dm-st-wl');
        const slow = document.getElementById('dm-st-low');
        const sstr = document.getElementById('dm-st-streak');
        if (swl) swl.textContent = `${meta.dmStats.wins}/${meta.dmStats.matches}`;
        if (slow) slow.textContent = meta.dmStats.lowestPip === null ? '-' : String(meta.dmStats.lowestPip);
        if (sstr) sstr.textContent = String(meta.dmStats.bestStreak);

        if (btnNext) btnNext.style.display = (dm.mode === 'level' && won && dm.level < DM_TOTAL_LEVELS) ? 'block' : 'none';
        document.getElementById('overlay-dm-end').classList.remove('hidden');
      }

      /* =====================================================================
         NON-OVERLAPPING S-CURVE CHAIN LAYOUT ENGINE (ZERO OVERLAP GUARANTEED!)
         ===================================================================== */
      function dmComputeChainLayout() {
        dm.placedLayout = [];
        dm.leftSlot = null;
        dm.rightSlot = null;
        if (!dm.center) return;

        const TW = 54, TH = 27, GAP = 0.5;
        // Keep horizontal chain inside safe inner table width with wide clearance from Left & Right Bot pills
        const sideReserve = dmView.w >= 640 ? 210 : 148;
        const MAX_HALF_X = Math.max(96, Math.min(230, (dmView.w - sideReserve) * 0.5));

        // Center tile at (0, 0)
        const cBal = dm.center.isBalak;
        const cW = cBal ? TH : TW;
        const cH = cBal ? TW : TH;
        dm.placedLayout.push({
          x: 0, y: 0, w: cW, h: cH,
          valA: dm.center.a, valB: dm.center.b,
          horiz: !cBal, isBalak: cBal
        });

        function layoutBranch(branch, initDir, turnSign) {
          // initDir: +1 for right branch, -1 for left branch
          // turnSign: +1 means rows step DOWN (+y), -1 means rows step UP (-y)
          let dir = initDir;
          let rowY = 0;
          let prevRowMaxH = cH;
          let lastTileHalfH = cH * 0.5;
          let cursorEdgeX = initDir * (cW * 0.5 + GAP);
          let needVerticalDrop = false;

          for (let i = 0; i < branch.length; i++) {
            const item = branch[i];
            if (needVerticalDrop) {
              // Flush vertical corner connector right against the outer edge of the last tile on the previous row!
              const w = TH, h = TW;
              const cx = cursorEdgeX - GAP * dir - dir * (w * 0.5);
              const cy = rowY + turnSign * (lastTileHalfH + GAP + h * 0.5);
              const valA = turnSign > 0 ? item.connectVal : item.outVal;
              const valB = turnSign > 0 ? item.outVal : item.connectVal;
              dm.placedLayout.push({ x: cx, y: cy, w, h, valA, valB, horiz: false, isBalak: item.isBalak });
              rowY = cy + turnSign * (h * 0.5 - TH * 0.5);
              dir = -dir;
              cursorEdgeX = cx + dir * (w * 0.5 + GAP);
              prevRowMaxH = TH;
              lastTileHalfH = TH * 0.5;
              needVerticalDrop = false;
              continue;
            }

            const isVertBalak = item.isBalak;
            const w = isVertBalak ? TH : TW;
            const h = isVertBalak ? TW : TH;
            const cx = cursorEdgeX + dir * (w * 0.5);
            const cy = rowY;
            const valA = isVertBalak ? item.a : (dir > 0 ? item.connectVal : item.outVal);
            const valB = isVertBalak ? item.b : (dir > 0 ? item.outVal : item.connectVal);
            dm.placedLayout.push({ x: cx, y: cy, w, h, valA, valB, horiz: !isVertBalak, isBalak: item.isBalak });
            cursorEdgeX = cx + dir * (w * 0.5 + GAP);
            prevRowMaxH = Math.max(prevRowMaxH, h);
            lastTileHalfH = h * 0.5;

            if ((dir > 0 && cursorEdgeX > MAX_HALF_X) || (dir < 0 && cursorEdgeX < -MAX_HALF_X)) {
              needVerticalDrop = true;
            }
          }

          // Compute interactive glowing drop slot for next tile on this branch
          if (needVerticalDrop) {
            return {
              x: cursorEdgeX - GAP * dir - dir * (TH * 0.5),
              y: rowY + turnSign * (lastTileHalfH + GAP + TW * 0.5),
              w: TH + 4,
              h: TW + 4
            };
          }
          return { x: cursorEdgeX + dir * (TW * 0.5), y: rowY, w: TW + 4, h: TH + 4 };
        }

        dm.rightSlot = layoutBranch(dm.rightChain, 1, 1);
        dm.leftSlot  = layoutBranch(dm.leftChain, -1, -1);
        if (dm.flyAnims && dm.flyAnims.length) {
          dm.flyAnims.forEach(fa => {
            if (typeof fa.dstIdx === 'number' && dm.placedLayout[fa.dstIdx]) {
              fa.dstTile = dm.placedLayout[fa.dstIdx];
              fa.dstTile._animId = fa.id;
            }
          });
        }
      }

      function dmSpawnConfetti(x, y, n) {
        const cols = ['#fde047', '#ef4444', '#22c55e', '#38bdf8', '#f97316', '#ffffff'];
        for (let i = 0; i < n; i++) {
          const ang = Math.random() * Math.PI * 2;
          const spd = 70 + Math.random() * 190;
          dm.particles.push({
            x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 60,
            sz: 4 + Math.random() * 5, col: cols[i % cols.length], life: 0, maxLife: 0.75 + Math.random() * 0.5
          });
        }
      }

      function dmUpdate(dt) {
        dm.time += dt;
        if (dm.phase === 'paused') { dm.dragging = false; dm.dragPtr = null; return; }

        for (let i = dm.particles.length - 1; i >= 0; i--) {
          const pt = dm.particles[i];
          pt.life += dt;
          if (pt.life >= pt.maxLife) { dm.particles.splice(i, 1); continue; }
          pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 320 * dt;
        }

        if (dm.phase === 'turn' && (dm.revealT || 0) < 1) {
          dm.revealT = Math.min(1, (dm.revealT || 0) + dt * 2.6);
        }
        if (dm.flyAnims && dm.flyAnims.length) {
          for (let i = dm.flyAnims.length - 1; i >= 0; i--) {
            const fa = dm.flyAnims[i];
            fa.t += dt;
            if (fa.t >= fa.dur) {
              if (fa.dstTile) fa.dstTile._animId = 0;
              const dstSx = (dm.camOffX || dmView.w * 0.5) + (fa.dstTile ? fa.dstTile.x : 0) * (dm.camScale || 1);
              const dstSy = (dm.camOffY || dmView.h * 0.45) + (fa.dstTile ? fa.dstTile.y : 0) * (dm.camScale || 1);
              dmSpawnConfetti(dstSx, dstSy, fa.isBalak ? 14 : 6);
              const doneCb = fa.onComplete;
              dm.flyAnims.splice(i, 1);
              if (typeof doneCb === 'function') doneCb();
            }
          }
        }
        if (dm.actionBanner) {
          dm.actionBanner.life += dt;
          if (dm.actionBanner.life >= dm.actionBanner.maxLife) dm.actionBanner = null;
        }
        if (dm.popTexts && dm.popTexts.length) {
          for (let i = dm.popTexts.length - 1; i >= 0; i--) {
            const ft = dm.popTexts[i];
            ft.life += dt;
            if (ft.life >= ft.maxLife) dm.popTexts.splice(i, 1);
            else ft.y += ft.vy * dt;
          }
        }

        if (dm.phase === 'dealing') {
          dm.dealT = Math.min(1, dm.dealT + dt * 2.2);
          if (dm.dealT >= 1) {
            const starterName = dm.players[dm.turnSeat]?.name || 'Pemain';
            if (dm.roundNum === 1 || dm.openerSeat < 0) {
              dm.statusNote = settings.lang === 'en' ? `${starterName} opens Double 6|6` : `${starterName} buka Balak 6|6`;
            } else {
              dm.statusNote = settings.lang === 'en' ? `${starterName} opens round ${dm.roundNum}` : `${starterName} buka ronde ${dm.roundNum}`;
            }
            dmBeginTurn();
          }
        } else if (dm.phase === 'bot-think') {
          dm.botTimer -= dt;
          if (dm.botTimer <= 0) {
            const mv = dmChooseBotMove(dm.turnSeat);
            if (mv) dmPlayMove(dm.turnSeat, mv.handIdx, mv.side);
            else dmDoPass(dm.turnSeat);
          }
        } else if (dm.phase === 'round-over' && dm.pendingMatchEnd) {
          dm.matchEndTimer -= dt;
          if (dm.matchEndTimer <= 0) {
            const pm = dm.pendingMatchEnd;
            dm.pendingMatchEnd = null;
            dmFinishMatch(pm.won, pm.wasDraw, pm.subMsg, pm.matchWinnerSeat);
          }
        }
      }

      function dmDrawPips(c, cx, cy, size, val, col) {
        const o = size * 0.27;
        const r = Math.max(2.1, size * 0.105);
        const map = {
          0: [],
          1: [[0, 0]],
          2: [[-o, -o], [o, o]],
          3: [[-o, -o], [0, 0], [o, o]],
          4: [[-o, -o], [o, -o], [-o, o], [o, o]],
          5: [[-o, -o], [o, -o], [0, 0], [-o, o], [o, o]],
          6: [[-o, -o], [o, -o], [-o, 0], [o, 0], [-o, o], [o, o]]
        };
        const pts = map[val] || [];
        c.fillStyle = col;
        for (let i = 0; i < pts.length; i++) {
          c.beginPath();
          c.arc(cx + pts[i][0], cy + pts[i][1], r, 0, Math.PI * 2);
          c.fill();
        }
      }

      function dmDrawTile(c, cx, cy, w, h, valA, valB, horiz, sk, opts = {}) {
        const r = Math.max(4, Math.min(w, h) * 0.17);
        const x = cx - w * 0.5, y = cy - h * 0.5;
        c.save();

        // Ground shadow
        c.fillStyle = 'rgba(0, 0, 0, 0.36)';
        c.beginPath(); c.roundRect(x + 2.5, y + 4.5, w, h, r); c.fill();

        if (opts.selected) {
          c.shadowColor = '#fde047';
          c.shadowBlur = 14;
        } else if (opts.playable) {
          c.shadowColor = '#4ade80';
          c.shadowBlur = 8;
        }

        // 3D base lip
        c.fillStyle = sk.tileSide;
        c.beginPath(); c.roundRect(x, y + 2.5, w, h, r); c.fill();

        // Top face
        c.fillStyle = opts.dimmed ? 'rgba(205, 195, 175, 0.78)' : sk.tileTop;
        c.beginPath(); c.roundRect(x, y, w, h, r); c.fill();
        c.shadowBlur = 0;

        c.strokeStyle = opts.selected ? '#facc15' : (opts.playable ? '#22c55e' : sk.tileBorder);
        c.lineWidth = opts.selected ? 2.8 : (opts.playable ? 2.0 : 1.4);
        c.stroke();

        const isBalak = (valA === valB);
        const pipC = isBalak ? sk.balakPip : sk.pipCol;

        if (horiz) {
          c.strokeStyle = sk.tileBorder;
          c.lineWidth = 1.4;
          c.beginPath(); c.moveTo(cx, y + 3); c.lineTo(cx, y + h - 3); c.stroke();
          c.fillStyle = sk.brass;
          c.beginPath(); c.arc(cx, cy, Math.max(1.8, h * 0.08), 0, Math.PI * 2); c.fill();
          dmDrawPips(c, cx - w * 0.25, cy, h, valA, pipC);
          dmDrawPips(c, cx + w * 0.25, cy, h, valB, pipC);
        } else {
          c.strokeStyle = sk.tileBorder;
          c.lineWidth = 1.4;
          c.beginPath(); c.moveTo(x + 3, cy); c.lineTo(x + w - 3, cy); c.stroke();
          c.fillStyle = sk.brass;
          c.beginPath(); c.arc(cx, cy, Math.max(1.8, w * 0.08), 0, Math.PI * 2); c.fill();
          dmDrawPips(c, cx, cy - h * 0.25, w, valA, pipC);
          dmDrawPips(c, cx, cy + h * 0.25, w, valB, pipC);
        }
        c.restore();
      }

      function dmDrawBackMini(c, cx, cy, w, h, sk) {
        c.fillStyle = sk.backBg;
        c.beginPath(); c.roundRect(cx - w * 0.5, cy - h * 0.5, w, h, 3); c.fill();
        c.strokeStyle = sk.backTrim;
        c.lineWidth = 1; c.stroke();
      }

      function dmRender() {
        if (!dmCtx) return;
        const c = dmCtx, w = dmView.w, h = dmView.h, sk = dmGetSkin();
        c.setTransform(dmView.dpr, 0, 0, dmView.dpr, 0, 0);

        // Equipped Indonesian Local Backdrop around domino tabletop
        const dmBgId = typeof gnGetActiveBgId === 'function' ? gnGetActiveBgId('domino') : 'tikar';
        if (typeof gnDrawIndonesianBg === 'function') {
          gnDrawIndonesianBg(c, w, h, dmBgId, dm.time);
        } else {
          c.fillStyle = sk.rim;
          c.fillRect(0, 0, w, h);
        }
        const pad = Math.min(12, w * 0.025);
        const g = c.createRadialGradient(w * 0.5, h * 0.44, 24, w * 0.5, h * 0.44, Math.max(w, h) * 0.65);
        g.addColorStop(0, sk.tableA);
        g.addColorStop(1, sk.tableB);
        c.fillStyle = g;
        c.beginPath(); c.roundRect(pad, pad, w - pad * 2, h - pad * 2, 18); c.fill();

        // Subtle wood grain lines for wooden tabletops
        if (sk.isWood) {
          c.save();
          c.strokeStyle = 'rgba(255, 224, 178, 0.05)';
          c.lineWidth = 1.5;
          for (let y = pad + 18; y < h - pad; y += 22) {
            c.beginPath();
            c.moveTo(pad + 6, y);
            c.bezierCurveTo(w * 0.35, y + Math.sin(y * 0.05) * 6, w * 0.65, y - Math.sin(y * 0.05) * 6, w - pad - 6, y);
            c.stroke();
          }
          c.restore();
        }
        c.strokeStyle = 'rgba(253, 230, 138, 0.22)';
        c.lineWidth = 1.8;
        c.beginPath(); c.roundRect(pad + 4, pad + 4, w - (pad + 4) * 2, h - (pad + 4) * 2, 15); c.stroke();

        // Define tabletop play zone (cleanly below HUD+diff chip and above dock+hand tray!)
        const dmSb = gnSafeBounds('view-domino', { minTop: 94, minBot: 14, ignoreBot: ['.dm-dock'] });
        const oppTopY = dmSb.top + 16;
        const trayH = 116;
        const trayY = Math.round(h - Math.max(12, dmSb.bot) - trayH);
        const dmDockEl = document.getElementById('dm-dock');
        if (dmDockEl) dmDockEl.style.bottom = `${Math.round(h - trayY + 8)}px`;
        const tableTop = oppTopY + 46;
        const tableBot = trayY - 46;
        const tableCx = w * 0.5;
        const tableCy = (tableTop + tableBot) * 0.5;
        const sideReserve = w >= 640 ? 196 : 136;
        const tableW = Math.max(168, w - sideReserve);
        const tableH = Math.max(140, tableBot - tableTop - 16);

        // FIXED stationary camera centered at (0, 0) so placed dominoes NEVER shift or jump when new tiles land!
        const maxHalfX = Math.max(96, Math.min(230, (w - (w >= 640 ? 210 : 148)) * 0.5));
        const designSpanW = (maxHalfX + 34) * 2;
        const designSpanH = 225;
        const fitScale = Math.min(tableW / designSpanW, tableH / designSpanH);
        dm.camScale = Math.max(0.76, Math.min(1.06, fitScale));
        dm.camOffX = tableCx + dm.panX;
        dm.camOffY = tableCy + dm.panY;

        // Draw chain inside clipped tabletop viewport
        c.save();
        c.beginPath();
        c.rect(pad + 6, tableTop - 8, w - (pad + 6) * 2, tableBot - tableTop + 16);
        c.clip();
        c.translate(dm.camOffX, dm.camOffY);
        c.scale(dm.camScale, dm.camScale);

        if (!dm.center) {
          // Empty center prompt slot
          c.strokeStyle = 'rgba(253, 224, 71, 0.45)';
          c.setLineDash([6, 5]);
          c.lineWidth = 2;
          c.beginPath(); c.roundRect(-36, -24, 72, 48, 10); c.stroke();
          c.setLineDash([]);
          c.fillStyle = 'rgba(255, 248, 220, 0.72)';
          c.font = '800 11px GNWMarks,"Zen Maru Gothic", system-ui, sans-serif';
          c.textAlign = 'center'; c.textBaseline = 'middle';
          c.fillText(dm.roundNum === 1 || dm.openerSeat < 0 ? 'Buka 6|6' : 'Buka Bebas', 0, 0);
        } else {
          const flyingIds = new Set((dm.flyAnims || []).map(f => f.id));
          // Draw all settled placed domino tiles
          dm.placedLayout.forEach(t => {
            if (t._animId && flyingIds.has(t._animId)) return;
            dmDrawTile(c, t.x, t.y, t.w, t.h, t.valA, t.valB, t.horiz, sk);
          });

          // Draw glowing interactive endpoint drop zones if human selected a playable tile
          const curPl = dm.players[dm.turnSeat];
          if (dm.phase === 'turn' && curPl && curPl.isHuman && dm.selectedIdx >= 0) {
            const sides = dmTileLegalSides(dm.turnSeat, dm.selectedIdx);
            const pulse = 0.55 + Math.sin(dm.time * 7) * 0.35;
            if (sides.left && dm.leftSlot) {
              const s = dm.leftSlot;
              c.fillStyle = `rgba(74, 222, 128, ${0.22 * pulse + 0.14})`;
              c.strokeStyle = '#4ade80';
              c.lineWidth = 2.4;
              c.beginPath(); c.roundRect(s.x - s.w * 0.5, s.y - s.h * 0.5, s.w, s.h, 7); c.fill(); c.stroke();
              c.fillStyle = '#dcfce7';
              c.font = '900 11px GNWMarks,"Zen Maru Gothic", sans-serif';
              c.textAlign = 'center'; c.textBaseline = 'middle';
              c.fillText(String(dm.leftEnd), s.x, s.y);
            }
            if (sides.right && dm.rightSlot) {
              const s = dm.rightSlot;
              c.fillStyle = `rgba(250, 204, 21, ${0.22 * pulse + 0.14})`;
              c.strokeStyle = '#facc15';
              c.lineWidth = 2.4;
              c.beginPath(); c.roundRect(s.x - s.w * 0.5, s.y - s.h * 0.5, s.w, s.h, 7); c.fill(); c.stroke();
              c.fillStyle = '#fef9c3';
              c.font = '900 11px GNWMarks,"Zen Maru Gothic", sans-serif';
              c.textAlign = 'center'; c.textBaseline = 'middle';
              c.fillText(String(dm.rightEnd), s.x, s.y);
            }
          }
        }
        c.restore();

        // Determine which seat is viewed at the bottom (in 1P always seat 0; in 2-4P current human seat during their turn!)
        const activeHumanSeat = (dmHumanCount() > 1 && dm.players[dm.turnSeat]?.isHuman) ? dm.turnSeat : 0;
        const viewOrder = [
          activeHumanSeat,
          (activeHumanSeat + 1) % 4, // Left
          (activeHumanSeat + 2) % 4, // Top
          (activeHumanSeat + 3) % 4  // Right
        ];

        // Draw 3 Opponent Seat Badges (Top, Left facing right, Right facing left, mini cards ALWAYS on inner table side!)
        const oppSpecs = [
          { seat: viewOrder[2], x: w * 0.5, y: oppTopY, align: 'top' },
          { seat: viewOrder[1], x: pad + 20, y: tableCy, align: 'left' },
          { seat: viewOrder[3], x: w - pad - 20, y: tableCy, align: 'right' }
        ];
        oppSpecs.forEach(o => {
          const pl = dm.players[o.seat];
          if (!pl) return;
          const isTurn = (dm.turnSeat === o.seat && (dm.phase === 'turn' || dm.phase === 'bot-think' || dm.phase === 'tile-fly' || dm.phase === 'curtain'));
          const _enDmTbl = settings.lang === 'en'; const txt = `${pl.name} • ${pl.hand.length} ${_enDmTbl ? 'cards' : 'kartu'}${isTurn && !pl.isHuman ? (_enDmTbl ? ' (thinking...)' : ' (mikir...)') : ''}`;
          c.save();
          if (o.align === 'left') {
            c.translate(o.x, o.y);
            c.rotate(Math.PI * 0.5); // +Y points left (outward), -Y points right (inward toward table!)
          } else if (o.align === 'right') {
            c.translate(o.x, o.y);
            c.rotate(-Math.PI * 0.5); // +Y points right (outward), -Y points left (inward toward table!)
          } else {
            c.translate(o.x, o.y); // +Y points down (inward toward table!)
          }

          c.font = '800 11px GNWMarks,"Zen Maru Gothic", sans-serif';
          const maxPillW = o.align === 'top' ? (w - 40) : Math.max(122, tableH - 12);
          const bw = Math.min(maxPillW, Math.max(114, c.measureText(txt).width + 20));
          c.fillStyle = isTurn ? '#f59e0b' : 'rgba(18, 12, 8, 0.86)';
          c.beginPath(); c.roundRect(-bw * 0.5, -12, bw, 24, 11); c.fill();
          c.strokeStyle = isTurn ? '#fef08a' : 'rgba(255, 238, 200, 0.28)';
          c.lineWidth = 1.5; c.stroke();
          c.fillStyle = isTurn ? '#1c0f04' : '#faf3e0';
          c.textAlign = 'center'; c.textBaseline = 'middle';
          c.fillText(txt, 0, 0.5, bw - 14);

          // Tiny face-down tile backs strictly on the INNER table-facing side of each pill!
          const innerCardY = (o.align === 'top') ? 20 : -20;
          const nShow = Math.min(7, pl.hand.length);
          for (let i = 0; i < nShow; i++) {
            dmDrawBackMini(c, (i - (nShow - 1) * 0.5) * 13, innerCardY, 9, 14, sk);
          }
          c.restore();
        });

        // Open ends info pill (bottom of table when chain started)
        if (dm.center) {
          const endTxt = settings.lang === 'en' ? `Left End: ${dm.leftEnd}  •  Right End: ${dm.rightEnd}` : `Ujung Kiri: ${dm.leftEnd}  •  Ujung Kanan: ${dm.rightEnd}`;
          c.font = '800 11px GNWMarks,"Zen Maru Gothic", sans-serif';
          const ew = c.measureText(endTxt).width + 20;
          gnThPill(c, w * 0.5 - ew * 0.5, tableBot - 16, ew, 22, 11);
          c.fillStyle = gnTh().ink;
          c.textAlign = 'center'; c.textBaseline = 'middle';
          c.fillText(endTxt, w * 0.5, tableBot - 5);
        }

        // Draw Bottom Human Player Hand Tray (above iPhone home indicator!)
        c.fillStyle = 'rgba(18, 11, 7, 0.86)';
        c.beginPath(); c.roundRect(10, trayY, w - 20, trayH, 16); c.fill();
        c.strokeStyle = 'rgba(253, 230, 138, 0.28)';
        c.lineWidth = 1.6; c.stroke();

        const botPl = dm.players[activeHumanSeat];
        dm.handRects = [];
        if (botPl) {
          // Bottom player label + live status note (kept cleanly at bottom, never covering top Bot 2!)
          const isMyTurn = (dm.turnSeat === activeHumanSeat && dm.phase === 'turn');
          const noteSuffix = (!isMyTurn && dm.statusNote) ? ` • ${dm.statusNote}` : '';
          const lbl = settings.lang === 'en' ? `${botPl.name} (${botPl.hand.length} cards • ${dmHandPips(botPl.hand)} pips)${isMyTurn ? ' • YOUR TURN!' : noteSuffix}` : `${botPl.name} (${botPl.hand.length} kartu • ${dmHandPips(botPl.hand)} mata)${isMyTurn ? ' • GILIRANMU!' : noteSuffix}`;
          c.fillStyle = isMyTurn ? '#fde047' : '#e2e8f0';
          c.font = '800 11.5px GNWMarks,"Zen Maru Gothic", sans-serif';
          c.textAlign = 'center'; c.textBaseline = 'middle';
          c.fillText(lbl, w * 0.5, trayY + 14, w - 34);

          if (dm.phase === 'curtain') {
            c.fillStyle = 'rgba(253, 224, 71, 0.92)';
            c.font = '800 13px GNWMarks,"Zen Maru Gothic", sans-serif';
            c.fillText(settings.lang === 'en' ? `${botPl.name}'s tiles are hidden. Pass the device and tap Reveal!` : `Kartu ${botPl.name} disembunyikan. Oper HP lalu tekan Buka Kartu!`, w * 0.5, trayY + 66, w - 42);
          } else {
            const count = botPl.hand.length;
            const availW = w - 34;
            const tileW = Math.max(32, Math.min(44, (availW - (count - 1) * 6) / Math.max(1, count)));
            const tileH = tileW * 1.92;
            const gap = Math.min(8, Math.max(4, (availW - count * tileW) / Math.max(1, count - 1)));
            const totalW = count * tileW + Math.max(0, count - 1) * gap;
            const startX = (w - totalW) * 0.5 + tileW * 0.5;
            const baseY = trayY + 68;

            botPl.hand.forEach((tile, idx) => {
              const sides = isMyTurn ? dmTileLegalSides(activeHumanSeat, idx) : { center: false, left: false, right: false };
              const playable = sides.center || sides.left || sides.right;
              const selected = isMyTurn && dm.selectedIdx === idx;
              const tx = startX + idx * (tileW + gap);
              const rawFlip = dm.phase === 'dealing'
                ? Math.max(0, Math.min(1, (dm.dealT - idx * 0.08) / 0.42))
                : Math.max(0, Math.min(1, ((dm.revealT != null ? dm.revealT : 1) - idx * 0.06) / 0.45));
              const flipEase = 1 - Math.pow(1 - rawFlip, 3);
              const flipLift = Math.sin(flipEase * Math.PI) * 14;
              const ty = (selected ? baseY - 12 : (playable ? baseY - 4 : baseY + 2)) - flipLift;
              const sxFlip = Math.max(0.08, Math.abs(Math.cos((1 - flipEase) * Math.PI)));

              c.save();
              c.translate(tx, ty);
              c.scale(sxFlip, 1);
              if (flipEase < 0.5) {
                dmDrawBackMini(c, 0, 0, tileW, tileH, sk);
              } else {
                dmDrawTile(c, 0, 0, tileW, tileH, tile.a, tile.b, false, sk, {
                  selected,
                  playable: isMyTurn && playable,
                  dimmed: isMyTurn && !playable
                });
              }
              c.restore();
              dm.handRects.push({ idx, x: tx - tileW * 0.5 - 3, y: ty - tileH * 0.5 - 6, w: tileW + 6, h: tileH + 12 });
            });
          }
        }

        // Round-over / Gaple / Blocked banner overlay on table
        if (dm.bannerText && (dm.phase === 'round-over' || dm.phase === 'ended')) {
          rmDrawCenterBanner(c, w * 0.5, tableCy, dm.bannerText, dm.bannerSub, dm.bannerCol, w);
        }

        // Draw flying domino tile sequentially from active player's hand or active Bot's seat to its exact table spot!
        if (dm.flyAnims && dm.flyAnims.length) {
          dm.flyAnims.forEach(fa => {
            const tObj = fa.dstTile;
            if (!tObj) return;
            const u = Math.max(0, Math.min(1, fa.t / fa.dur));
            const ease = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
            const dstSx = (dm.camOffX || w * 0.5) + tObj.x * (dm.camScale || 1);
            const dstSy = (dm.camOffY || h * 0.45) + tObj.y * (dm.camScale || 1);
            const arcLift = Math.sin(u * Math.PI) * 36;
            const curX = fa.srcSx + (dstSx - fa.srcSx) * ease;
            const curY = fa.srcSy + (dstSy - fa.srcSy) * ease - arcLift;
            const sc = (1 + Math.sin(u * Math.PI) * 0.22) * (dm.camScale || 1);
            const spinRot = (1 - ease) * (fa.fromHuman ? 0.24 : -0.35);

            c.save();
            c.translate(curX, curY);
            c.rotate(spinRot);
            if (!fa.fromHuman && u < 0.38) {
              // Bot tile flips face-up from its face-down hand as it travels to the table!
              const flipSx = Math.max(0.12, Math.abs(Math.cos((u / 0.38) * Math.PI * 0.5)));
              c.scale(sc * flipSx, sc);
              dmDrawBackMini(c, 0, 0, tObj.w, tObj.h, sk);
            } else {
              const flipIn = !fa.fromHuman && u < 0.62
                ? Math.max(0.15, Math.sin(((u - 0.38) / 0.24) * Math.PI * 0.5))
                : 1;
              c.scale(sc * flipIn, sc);
              dmDrawTile(c, 0, 0, tObj.w, tObj.h, tObj.valA, tObj.valB, tObj.horiz, sk, { selected: true });
            }
            c.restore();
          });
        }

        if (dm.popTexts && dm.popTexts.length) {
          dm.popTexts.forEach(ft => {
            gnDrawComicPop(c, ft.x, ft.y, ft.text, ft.color || '#fde047', ft.life / Math.max(0.01, ft.maxLife), { size: ft.size || 21 });
          });
        }

        // Confetti particles
        dm.particles.forEach(pt => {
          c.globalAlpha = Math.max(0, 1 - pt.life / pt.maxLife);
          c.fillStyle = pt.col;
          c.fillRect(pt.x - pt.sz * 0.5, pt.y - pt.sz * 0.5, pt.sz, pt.sz * 0.65);
        });
        c.globalAlpha = 1;
      }

      // Domino Canvas Touch & Mouse Interaction (Tap Hand Tile, Tap Glowing Drop Slot, or Pan Long Chain!)
      if (dmCanvas) {
        dmCanvas.addEventListener('pointerdown', (e) => {
          if (activeView !== 'domino') return;
          sound.unlock();
          const rect = dmCanvas.getBoundingClientRect();
          const x = e.clientX - rect.left;
          const y = e.clientY - rect.top;

          // 1. Check hand tile taps first
          if (dm.phase === 'turn' && dm.players[dm.turnSeat]?.isHuman) {
            for (const hr of dm.handRects) {
              if (x >= hr.x && x <= hr.x + hr.w && y >= hr.y && y <= hr.y + hr.h) {
                const sides = dmTileLegalSides(dm.turnSeat, hr.idx);
                if (!sides.center && !sides.left && !sides.right) {
                  sound.playDominoKnock(0.6, false, true);
                  doVibrate([10, 20, 10]);
                  showToast('Kartu ini nggak cocok dengan ujung kiri atau kanan!', 1500);
                  return;
                }
                if (dm.selectedIdx === hr.idx) {
                  // Second tap on same selected tile: auto-place if unambiguous!
                  if (sides.center) dmPlayMove(dm.turnSeat, hr.idx, 'center');
                  else if (sides.left && !sides.right) dmPlayMove(dm.turnSeat, hr.idx, 'left');
                  else if (sides.right && !sides.left) dmPlayMove(dm.turnSeat, hr.idx, 'right');
                  else if (dm.leftEnd === dm.rightEnd) dmPlayMove(dm.turnSeat, hr.idx, 'left');
                  else showToast('Pilih Pasang Kiri atau Pasang Kanan!', 1400);
                } else {
                  dm.selectedIdx = hr.idx;
                  sound.playDominoKnock(0.36, false, false);
                  doVibrate(5);
                  dmUpdateDock();
                }
                return;
              }
            }

            // 2. Check glowing endpoint drop slots on the tabletop
            if (dm.selectedIdx >= 0) {
              const wx = (x - dm.camOffX) / dm.camScale;
              const wy = (y - dm.camOffY) / dm.camScale;
              const sides = dmTileLegalSides(dm.turnSeat, dm.selectedIdx);
              if (sides.center && Math.hypot(wx, wy) < 62) {
                dmPlayMove(dm.turnSeat, dm.selectedIdx, 'center');
                return;
              }
              if (sides.left && dm.leftSlot && Math.abs(wx - dm.leftSlot.x) <= dm.leftSlot.w * 0.72 && Math.abs(wy - dm.leftSlot.y) <= dm.leftSlot.h * 0.72) {
                dmPlayMove(dm.turnSeat, dm.selectedIdx, 'left');
                return;
              }
              if (sides.right && dm.rightSlot && Math.abs(wx - dm.rightSlot.x) <= dm.rightSlot.w * 0.72 && Math.abs(wy - dm.rightSlot.y) <= dm.rightSlot.h * 0.72) {
                dmPlayMove(dm.turnSeat, dm.selectedIdx, 'right');
                return;
              }
            }
          }

          // 3. Otherwise start tabletop pan for inspecting long chains
          dm.dragging = true;
          dm.dragPtr = e.pointerId;
          dm.dragStartX = x; dm.dragStartY = y;
          dm.panStartX = dm.panX; dm.panStartY = dm.panY;
          dm.didDrag = false;
          try { dmCanvas.setPointerCapture(e.pointerId); } catch (_) {}
        });

        dmCanvas.addEventListener('pointermove', (e) => {
          if (!dm.dragging || e.pointerId !== dm.dragPtr) return;
          const rect = dmCanvas.getBoundingClientRect();
          const x = e.clientX - rect.left;
          const y = e.clientY - rect.top;
          const dx = x - dm.dragStartX, dy = y - dm.dragStartY;
          if (Math.hypot(dx, dy) > 6) dm.didDrag = true;
          dm.panX = Math.max(-320, Math.min(320, dm.panStartX + dx));
          dm.panY = Math.max(-240, Math.min(240, dm.panStartY + dy));
          dmUpdateDock();
        });

        const endPan = (e) => {
          if (dm.dragging && e.pointerId === dm.dragPtr) {
            dm.dragging = false;
            dm.dragPtr = null;
          }
        };
        dmCanvas.addEventListener('pointerup', endPan);
        dmCanvas.addEventListener('pointercancel', endPan);
      }

      // Domino Dock & Menu Controls
      document.getElementById('btn-dm-curtain')?.addEventListener('click', () => {
        sound.unlock(); sound.playUiTap();
        if (dm.phase === 'curtain') {
          dm.phase = 'turn';
          dm.revealT = 0;
          const moves = dmLegalMovesForSeat(dm.turnSeat);
          const uniq = new Set(moves.map(m => m.handIdx));
          if (uniq.size === 1) dm.selectedIdx = moves[0].handIdx;
          dmUpdateDock();
        }
      });
      document.getElementById('btn-dm-left')?.addEventListener('click', () => {
        sound.unlock();
        if (dm.phase !== 'turn' || dm.selectedIdx < 0) return;
        const sides = dmTileLegalSides(dm.turnSeat, dm.selectedIdx);
        if (sides.center) dmPlayMove(dm.turnSeat, dm.selectedIdx, 'center');
        else if (sides.left) dmPlayMove(dm.turnSeat, dm.selectedIdx, 'left');
      });
      document.getElementById('btn-dm-right')?.addEventListener('click', () => {
        sound.unlock();
        if (dm.phase !== 'turn' || dm.selectedIdx < 0) return;
        const sides = dmTileLegalSides(dm.turnSeat, dm.selectedIdx);
        if (sides.right) dmPlayMove(dm.turnSeat, dm.selectedIdx, 'right');
      });
      document.getElementById('btn-dm-pass')?.addEventListener('click', () => {
        sound.unlock();
        if (dm.phase === 'turn' && dm.players[dm.turnSeat]?.isHuman) dmDoPass(dm.turnSeat);
      });
      document.getElementById('btn-dm-next-round')?.addEventListener('click', () => {
        sound.unlock(); sound.playUiTap();
        if (dm.phase === 'round-over' && !dm.pendingMatchEnd) { dm.roundNum += 1; dmStartRound(); }
      });
      document.getElementById('btn-dm-center')?.addEventListener('click', () => {
        sound.unlock(); sound.playUiTap();
        dm.panX = 0; dm.panY = 0; dmUpdateDock();
      });

      document.getElementById('btn-dmm-back')?.addEventListener('click', () => { sound.unlock(); sound.playUiTap(); showView('hub'); });
      document.getElementById('btn-dmm-settings')?.addEventListener('click', () => { sound.unlock(); sound.playUiTap(); openSettings('dominoMenu'); });
      document.getElementById('btn-dmm-continue')?.addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startDominoMatch('level', meta.dmLevels.highestUnlocked); });
      document.getElementById('btn-dm-pvp-quick')?.addEventListener('click', () => { sound.unlock(); sound.playUiTap(); openPartyPicker('domino'); });
      document.getElementById('btn-dm-daily')?.addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startDominoMatch('daily', 1); });
      document.getElementById('btn-dm-endless')?.addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startDominoMatch('endless', 1); });
      document.getElementById('btn-dmm-start')?.addEventListener('click', () => {
        sound.unlock(); sound.playUiTap();
        dm._pvpNames = null;
        startDominoMatch(dmSetup.type === 'pvp' ? 'free-pvp' : 'free-bot', 1, {
          humanCount: dmSetup.humanCount, aiDiff: dmSetup.aiDiff, format: dmSetup.format
        });
      });

      document.querySelectorAll('#dm-free-type-row .cg-opt-btn').forEach(b => b.addEventListener('click', () => { sound.unlock(); sound.playUiTap(); dmSetup.type = b.dataset.dmType; dmSyncSetupUI(); }));
      document.querySelectorAll('#dm-human-cnt-row .cg-opt-btn').forEach(b => b.addEventListener('click', () => { sound.unlock(); sound.playUiTap(); dmSetup.humanCount = Number(b.dataset.dmHcnt) || 2; dmSyncSetupUI(); }));
      document.querySelectorAll('#dm-ai-row .cg-opt-btn').forEach(b => b.addEventListener('click', () => { sound.unlock(); sound.playUiTap(); dmSetup.aiDiff = b.dataset.dmAi || 'medium'; dmSyncSetupUI(); }));
      document.querySelectorAll('#dm-fmt-row .cg-opt-btn').forEach(b => b.addEventListener('click', () => { sound.unlock(); sound.playUiTap(); dmSetup.format = b.dataset.dmFmt || 'single'; dmSyncSetupUI(); }));

      document.getElementById('btn-dm-pause')?.addEventListener('click', () => { sound.unlock(); sound.playUiTap(); openPauseMenu(); });
      document.getElementById('btn-dm-menu')?.addEventListener('click', () => { sound.unlock(); sound.playUiTap(); openPauseMenu(); });
      document.getElementById('btn-dm-help')?.addEventListener('click', () => {
        sound.unlock(); sound.playUiTap();
        if (typeof gnCoachOpen === 'function') { gnCoachOpen('domino'); return; }
        if (dm.phase !== 'paused') dm.phaseBeforePause = dm.phase;
        dm.phase = 'paused';
        document.getElementById('overlay-dm-intro').classList.remove('hidden');
      });
      document.getElementById('btn-dm-restart')?.addEventListener('click', () => {
        sound.unlock(); sound.playUiTap();
        const names = dm.mode === 'free-pvp' ? dm.players.filter(p => p.isHuman).map(p => p.name) : undefined;
        startDominoMatch(dm.mode, dm.level, { humanCount: dmHumanCount(), aiDiff: dm.aiDiff, format: dm.format, names });
      });
      document.getElementById('btn-dm-intro-ok')?.addEventListener('click', () => {
        sound.unlock(); sound.playUiTap();
        settings.seenDmTutorial = true; saveSettings();
        document.getElementById('overlay-dm-intro').classList.add('hidden');
        dm.phase = dm.phaseBeforePause || 'dealing';
      });
      document.getElementById('btn-dm-end-next')?.addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startDominoMatch('level', dm.level + 1); });
      document.getElementById('btn-dm-end-again')?.addEventListener('click', () => { sound.unlock(); sound.playUiTap(); const names = dm.mode === 'free-pvp' ? dm.players.filter(p => p.isHuman).map(p => p.name) : undefined; startDominoMatch(dm.mode, dm.level, { humanCount: dmHumanCount(), aiDiff: dm.aiDiff, format: dm.format, names }); });
      document.getElementById('btn-dm-end-replay')?.addEventListener('click', () => { sound.unlock(); sound.playUiTap(); const names = dm.mode === 'free-pvp' ? dm.players.filter(p => p.isHuman).map(p => p.name) : undefined; startDominoMatch(dm.mode, dm.level, { humanCount: dmHumanCount(), aiDiff: dm.aiDiff, format: dm.format, names }); });
      document.getElementById('btn-dm-end-menu')?.addEventListener('click', () => { sound.unlock(); sound.playUiTap(); closeOverlays(); showView('dominoMenu'); });
      document.getElementById('btn-dm-end-quit')?.addEventListener('click', () => { sound.unlock(); sound.playUiTap(); closeOverlays(); showView('hub'); });

      window.addEventListener('resize', () => { if (typeof rmResize === 'function') rmResize(); dmResize(); });
      window.addEventListener('orientationchange', () => setTimeout(() => { if (typeof rmResize === 'function') rmResize(); dmResize(); }, 130));

      Object.assign(window, { dm, dmView, dmHumanCount, dmRender, dmResize, dmSetup, dmUpdate, renderDominoMenu, startDominoMatch });
      if (window._gnMarkGameReady) window._gnMarkGameReady('domino');
})();

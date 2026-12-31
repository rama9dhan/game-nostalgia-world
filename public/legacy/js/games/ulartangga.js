(() => {
  'use strict';
// ---- 39. ULAR TANGGA (Classic 1..100 Snakes & Ladders!) ----
      v14Register({
        id: 'ulartangga', p: 'ut', title: 'Ular Tangga', salt: 11,
        skins: v14MakeSkins([['Pion Merah Klasik','Classic Red'],['Pion Hijau','Emerald Pawn'],['Pion Ungu','Royal Violet'],['Pion Biru','Ocean Pawn'],['Pion Emas','Gold Crown']],
          [['#dc2626','#7f1d1d'],['#16a34a','#14532d'],['#7c3aed','#4c1d95'],['#2563eb','#1e3a8a'],['#facc15','#854d0e']]),
        chapters: v14MakeChaps([['Papan Ramah','Friendly Board'],['Banyak Tangga','Ladder Rush'],['Ular Panjang','Long Snakes'],['Dadu Hoki','Lucky Dice'],['Raja Ular Tangga','Board Master']]),
        buildSpec: (lvl) => ({ level: lvl, snakes: Math.min(7, 3 + Math.floor((lvl-1)/10)), ladders: Math.max(4, 7 - Math.floor((lvl-1)/15)), aiSkill: Math.min(0.82, 0.20 + (lvl-1)*0.012), timeSec: Math.max(55, Math.round(110 - (lvl-1)*1.12)) }),
        buildEndlessSpec: () => ({ level: 1, snakes: 5, ladders: 6, aiSkill: 0.45 }),
        // v37: one layout for every screen. Portrait stacks board / banner / die / button;
        // wide screens put the board left and the controls in a column on the right.
        // The player can scale and move the board and the control group (Atur Tampilan).
        boardRect() { return this.layout().board; },
        layoutKey() {
          const v = this.v, ori = v.w > v.h * 1.12 ? 'l' : 'p';
          const u = (settings.utLayout && settings.utLayout[ori]) || null;
          const bu = u && u.board, cu = u && u.ctrl;
          return `${v.w}x${v.h}|${this._hudTop || 0}|${ori}|${bu ? `${bu.s||1},${bu.dx||0},${bu.dy||0}` : ''}|${cu ? `${cu.s||1},${cu.dx||0},${cu.dy||0}` : ''}`;
        },
        layout() {
          const v = this.v;
          if (!this._hudTop || this._hudTopAt !== `${v.w}x${v.h}`) {
            const sb = gnSafeBounds('view-ulartangga', { minTop: 70, minBot: 10 });
            if (!document.getElementById('view-ulartangga').classList.contains('hidden')) { this._hudTop = sb.top; this._hudTopAt = `${v.w}x${v.h}`; }
            else this._hudTop = this._hudTop || 96;
          }
          const key = this.layoutKey();
          if (this._lay && this._layKey === key) return this._lay;
          const top = this._hudTop + 6, bot = Math.max(18, gnGetEnvSafeBottom() + 14);
          const availH = Math.max(160, v.h - top - bot), wide = v.w > v.h * 1.12;
          const BANNER = 36, BTN = 56, GAP_BOARD = 26; // GAP_BOARD includes 8px wooden frame + 18px clean breathing room
          let board, ctrl;
          if (!wide) {
            const dieZoneMin = 98;
            const ctrlMin = BANNER + 14 + dieZoneMin + 12 + BTN;
            let sz = Math.min(v.w - 28, 620, availH - ctrlMin - GAP_BOARD - 10);
            sz = Math.max(170, sz);
            const free = Math.max(0, availH - sz - GAP_BOARD - 10 - ctrlMin);
            const dieExtra = Math.min(free * 0.52, 56);
            const dieZone = dieZoneMin + dieExtra;
            const spare = Math.max(0, free - dieExtra);
            const ctrlH = BANNER + 14 + dieZone + 12 + BTN;
            const y0 = top + 8 + spare * 0.16;
            board = { x: (v.w - sz) * 0.5, y: y0, sz };
            const cw = Math.min(360, v.w - 36);
            ctrl = { x: (v.w - cw) * 0.5, y: board.y + sz + GAP_BOARD + spare * 0.28, w: cw, h: ctrlH };
          } else {
            const colW = Math.max(200, Math.min(330, v.w * 0.34));
            let sz = Math.min(availH - 12, v.w - colW - 44, 620);
            sz = Math.max(150, sz);
            const totalW = sz + 28 + colW, x0 = (v.w - totalW) * 0.5;
            board = { x: x0, y: top + (availH - sz) * 0.5, sz };
            const ctrlH = Math.min(availH, BANNER + 14 + Math.max(88, Math.min(168, availH - BANNER - BTN - 28)) + 12 + BTN);
            ctrl = { x: x0 + sz + 28, y: top + (availH - ctrlH) * 0.5, w: colW, h: ctrlH };
          }
          // player adjustments (per orientation)
          const ori = wide ? 'l' : 'p', u = (settings.utLayout && settings.utLayout[ori]) || {};
          const bu = u.board || {}, cu = u.ctrl || {};
          const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
          if (bu.s && bu.s !== 1) {
            const ns = clamp(board.sz * bu.s, 150, Math.min(v.w - 8, v.h - top - 4));
            board.x -= (ns - board.sz) / 2; board.y -= (ns - board.sz) / 2; board.sz = ns;
          }
          const bx0 = board.x, by0 = board.y;
          const bxa = Math.min(4, v.w - board.sz - 4), bxb = Math.max(4, v.w - board.sz - 4);
          board.x = clamp(board.x + (bu.dx || 0), bxa, bxb);
          board.y = clamp(board.y + (bu.dy || 0), top - 6, Math.max(top - 6, v.h - board.sz - 4));
          if (u.board) { u.board.dx = Math.round(board.x - bx0); u.board.dy = Math.round(board.y - by0); }
          const cs = clamp(cu.s || 1, 0.7, 1.35);
          const nw = ctrl.w * cs, nh = ctrl.h * cs;
          ctrl = { x: ctrl.x - (nw - ctrl.w) / 2, y: ctrl.y - (nh - ctrl.h) / 2, w: nw, h: nh, s: cs };
          const cx0 = ctrl.x, cy0 = ctrl.y;
          ctrl.x = clamp(ctrl.x + (cu.dx || 0), 4, Math.max(4, v.w - ctrl.w - 4));
          ctrl.y = clamp(ctrl.y + (cu.dy || 0), top - 4, Math.max(top - 4, v.h - ctrl.h - bot * 0.5));
          if (u.ctrl) { u.ctrl.dx = Math.round(ctrl.x - cx0); u.ctrl.dy = Math.round(ctrl.y - cy0); }
          const s2 = ctrl.s;
          ctrl.bannerY = ctrl.y + (BANNER * 0.5) * s2;
          ctrl.btnY = ctrl.y + ctrl.h - BTN * s2;
          const dzTop = ctrl.y + (BANNER + 14) * s2, dzBot = ctrl.btnY - 12 * s2;
          ctrl.dieSz = Math.max(44, Math.min(62 * s2, (dzBot - dzTop) * 0.50, ctrl.w * 0.22));
          ctrl.dieY = dzTop + (dzBot - dzTop) * 0.46;
          ctrl.hintY = Math.min(dzBot - 2, ctrl.dieY + ctrl.dieSz * 0.78 + 4 * s2);
          this._lay = { board, ctrl, wide, ori, top, bot };
          this._layKey = this.layoutKey();
          this.placeButton();
          return this._lay;
        },
        placeButton() {
          const L = this._lay; if (!L) return;
          const bar = document.querySelector('#view-ulartangga .ag-single-btn-bar'); if (!bar) return;
          const c = L.ctrl, btn = bar.querySelector('.ag-action-btn');
          bar.style.left = `${Math.round(c.x)}px`; bar.style.top = `${Math.round(c.btnY)}px`;
          bar.style.width = `${Math.round(c.w)}px`; bar.style.right = 'auto'; bar.style.bottom = 'auto'; bar.style.maxWidth = 'none'; bar.style.margin = '0';
          if (btn) { btn.style.fontSize = `${Math.round(17 * c.s)}px`; btn.style.padding = `${Math.round(14 * c.s)}px 10px`; }
        },
        onResize() { this._lay = null; this._hudTop = 0; },
        onResume() {
          const st = this.st;
          if (typeof st._resumeStep === 'function') {
            const fn = st._resumeStep;
            st._resumeStep = null;
            setTimeout(fn, 140);
            return;
          }
          if (st.mode !== 'pvp' && st.turn === 1 && !st.busy) {
            const g = st.matchGen;
            setTimeout(() => { if (st.matchGen === g && activeView === 'ulartangga' && st.phase === 'playing') this.doRoll(true); }, 450);
          }
        },
        // Wavy body of a snake from head cell `s` to tail cell `e` (also used by the pawn slide-down animation).
        snakeCurvePoints(s, e, idx, segs) {
          const p1 = this.cellXY(s), p2 = this.cellXY(e);
          const dx = p2.x - p1.x, dy = p2.y - p1.y, len = Math.hypot(dx, dy) || 1;
          const nx = -dy / len, ny = dx / len, amp = Math.min(28, len * 0.22) * (idx % 2 === 0 ? 1 : -1);
          const pts = [];
          for (let i = 0; i <= segs; i++) {
            const t = i / segs, wave = Math.sin(t * Math.PI * 2.2) * amp * Math.sin(t * Math.PI);
            pts.push({ x: p1.x + dx * t + nx * wave, y: p1.y + dy * t + ny * wave, t });
          }
          return pts;
        },
        cellXY(num) {
          const b = this.boardRect(), n = Math.max(1, Math.min(100, num)) - 1;
          const row = Math.floor(n / 10), colRaw = n % 10;
          const col = row % 2 === 0 ? colRaw : (9 - colRaw);
          const cw = b.sz / 10;
          return { x: b.x + (col + 0.5) * cw, y: b.y + b.sz - (row + 0.5) * cw };
        },
        initMatch() {
          const st = this.st;
          st.pCount = st.mode === 'pvp' ? Math.max(2, Math.min(4, window._utPartyCount || st.pCount || 2)) : 2;
          const _utDefNames = [(settings.playerName || '').trim() || 'Pemain 1', 'Pemain 2', 'Pemain 3', 'Pemain 4'];
          st.pNames = (Array.isArray(window._utPartyNames) && window._utPartyNames.length >= st.pCount)
            ? window._utPartyNames.slice(0, st.pCount)
            : _utDefNames.slice(0, st.pCount);
          st.positions = new Array(st.pCount).fill(1);
          st.pPos = 1; st.bPos = 1; st.turn = 0; st.busy = false; st._resumeStep = null; st.dice = 6; st.diceRolled = false;
          st.hopAnim = null; st.slideAnim = null;
          st.editing = false; st.editDrag = null;
          document.getElementById('ut-edit')?.classList.add('hidden');
          st.diceAnim = { rolling: false, t: 0, dur: 0.85, x: 0, z: 0, vx: 0, vz: 0, rot: 0, vrot: 0, face: 6, finalVal: 6, faceTimer: 0, cb: null };
          if (!st._keepStreak) st.streak = 0; st._keepStreak = false;
          st.ladders = [[4,25],[13,46],[20,39],[33,49],[42,63],[50,69],[62,81],[74,92]].slice(0, st.spec.ladders);
          st.snakes = [[27,5],[40,3],[54,31],[66,45],[76,58],[89,53],[97,78]].slice(0, st.spec.snakes);
          st.timeSec = (st.mode === 'level' || st.mode === 'daily') ? (st.spec.timeSec || 90) : 0;
          st.timeLeft = st.timeSec;
          st.lastWholeSec = Math.ceil(st.timeLeft);
          if (st.timeSec > 0) gnTimerShow(st.timeLeft, 15); else gnTimerHide();
          this.syncHud();
        },
        syncHud() {
          const st = this.st, pos = st.positions || [st.pPos, st.bPos];
          if (st.mode === 'pvp') {
            const cnt = st.pCount || 2;
            const pnm = st.pNames || ['P1', 'P2', 'P3', 'P4'];
            const curNm = (pnm[st.turn] || `P${st.turn + 1}`).slice(0, 9);
            document.getElementById('ut-hud-tag').textContent = `${curNm} (${cnt}P)`;
            if (cnt === 2) {
              document.getElementById('ut-lbl-s1').textContent = (pnm[0] || 'P1').slice(0, 8);
              document.getElementById('ut-lbl-s2').textContent = (pnm[1] || 'P2').slice(0, 8);
              v14Hud('ulartangga', `${pos[0]}/100`, `${pos[1]}/100`);
            } else {
              document.getElementById('ut-lbl-s1').textContent = `${(pnm[0] || 'P1').slice(0, 5)}•${(pnm[1] || 'P2').slice(0, 5)}`;
              document.getElementById('ut-lbl-s2').textContent = cnt === 3 ? (pnm[2] || 'P3').slice(0, 8) : `${(pnm[2] || 'P3').slice(0, 5)}•${(pnm[3] || 'P4').slice(0, 5)}`;
              v14Hud('ulartangga', `${pos[0]}•${pos[1]}`, cnt === 3 ? `${pos[2]}/100` : `${pos[2]}•${pos[3]}`);
            }
          } else {
            document.getElementById('ut-lbl-s1').textContent = 'KAMU';
            document.getElementById('ut-lbl-s2').textContent = 'BOT';
            v14Hud('ulartangga', `${pos[0]}/100`, `${pos[1]}/100`);
          }
        },
        syncEndLabels() {
          const st = this.st, en = settings.lang === 'en';
          const l1 = document.getElementById('ut-end-lbl-1');
          const l2 = document.getElementById('ut-end-lbl-2');
          if (st.mode === 'endless') {
            if (l1) l1.textContent = 'Streak';
            if (l2) l2.textContent = en ? 'Best' : 'Rekor';
          } else if (st.mode === 'pvp') {
            if (l1) l1.textContent = en ? 'Winner' : 'Juara';
            if (l2) l2.textContent = 'Mode';
          } else {
            if (l1) l1.textContent = en ? 'You' : 'Kamu';
            if (l2) l2.textContent = 'Bot';
          }
        },
        doRoll(isBot = false) {
          const st = this.st;
          if (st.phase !== 'playing' || st.busy) return;
          const isPvp = st.mode === 'pvp';
          const activeIdx = isPvp ? st.turn : (isBot ? 1 : 0);
          if (!isPvp && !isBot && st.turn !== 0) return;
          st.busy = true;
          const roll = 1 + Math.floor(Math.random() * 6);
          sound.playCarromClack(0.55);
          doVibrate(14);
          const myGen = st.matchGen;
          st.diceAnim = {
            rolling: true, t: 0, dur: 0.88,
            x: (Math.random() - 0.5) * 64, z: 12,
            vx: (Math.random() - 0.5) * 195, vz: 340 + Math.random() * 75,
            rot: Math.random() * Math.PI * 2, vrot: (Math.random() < 0.5 ? -1 : 1) * (15 + Math.random() * 7),
            face: 1 + Math.floor(Math.random() * 6), finalVal: roll, faceTimer: 0,
            cb: () => {
              if (st.phase !== 'playing' || st.matchGen !== myGen || activeView !== 'ulartangga') return;
              st.dice = roll; st.diceRolled = true;
              let stepsLeft = roll;
              const stepFn = () => {
                if (st.matchGen !== myGen || activeView !== 'ulartangga') return;
                if (st.phase === 'paused') { st._resumeStep = stepFn; return; }
                if (st.phase !== 'playing') return;
                if (stepsLeft > 0) {
                  stepsLeft--;
                  const fromCell = st.positions[activeIdx] || 1;
                  const toCell = Math.min(100, fromCell + 1);
                  st.hopAnim = { idx: activeIdx, from: fromCell, to: toCell, t: 0, dur: 0.12 };
                  st.positions[activeIdx] = toCell;
                  st.pPos = st.positions[0]; st.bPos = st.positions[1];
                  sound.playWoodClack(1.48);
                  doVibrate(4);
                  this.syncHud();
                  setTimeout(stepFn, 125);
                } else {
                  const finishTurnAt = (finalCell) => {
                    if (st.matchGen !== myGen || activeView !== 'ulartangga') return;
                    st.positions[activeIdx] = finalCell;
                    st.pPos = st.positions[0]; st.bPos = st.positions[1];
                    this.syncHud();
                    if (finalCell >= 100) {
                      if (isPvp) {
                        const pCols = settings.lang === 'en' ? ['Red', 'Blue', 'Green', 'Yellow'] : ['Merah', 'Biru', 'Hijau', 'Kuning'];
                        const pnm = st.pNames || ['Pemain 1', 'Pemain 2', 'Pemain 3', 'Pemain 4'];
                        const _enUt = settings.lang === 'en'; const winNm = pnm[activeIdx] || (_enUt ? `Player ${activeIdx + 1}` : `Pemain ${activeIdx + 1}`);
                        const summary = st.positions.map((v, i) => `${pnm[i] || ('P' + (i + 1))}: ${v}`).join(' • ');
                        this.syncEndLabels();
                        v14FinishMatch('ulartangga', true, 3, `${winNm.slice(0, 10)} ${_enUt ? 'CHAMP' : 'JUARA'}`, `${st.pCount}P`, 0, `${winNm.toUpperCase()} ${_enUt ? 'WINS!' : 'MENANG!'}`, '', _enUt ? `${winNm} (${pCols[activeIdx]} Pawn) reached tile 100 first! (${summary})` : `${winNm} (Pion ${pCols[activeIdx]}) nyampe kotak 100 duluan! (${summary})`);
                        return;
                      }
                      if (activeIdx === 0) {
                        if (st.mode === 'endless') { st.streak += 1; st._keepStreak = true; st.busy = false; this.initMatch(); showToast(`Menang #${st.streak}! Lanjut papan baru!`, 1600); return; }
                        gnTimerHide(); this.syncEndLabels(); const utTf = st.timeSec > 0 ? st.timeLeft / st.timeSec : 0; v14FinishMatch('ulartangga', true, (st.bPos < 65 || utTf >= 0.35) ? 3 : ((st.bPos < 85 || utTf >= 0.15) ? 2 : 1), '100', `${st.bPos}/100`, st.streak + 1, 'KOTAK 100! MENANG!', 'KALAH', 'Hoki banget! Kamu duluan sampai kotak 100!');
                        return;
                      } else {
                        gnTimerHide(); this.syncEndLabels();
                        v14FinishMatch('ulartangga', false, 0, `${st.pPos}/100`, '100', st.streak, 'SELESAI!', 'BOT DULUAN!', 'Waduh, Bot duluan sampai 100! Kocok lagi yuk!');
                        return;
                      }
                    }
                    st.busy = false;
                    if (roll === 6) {
                      const _r6Nm = (st.pNames && st.pNames[activeIdx]) ? st.pNames[activeIdx].toUpperCase() : `P${activeIdx + 1}`;
                      v14Pop(st, this.v.cx, this.v.h - 160, isPvp ? `${_r6Nm} ${settings.lang === 'en' ? 'ROLLED 6! ROLL AGAIN!' : 'DAPAT 6! KOCOK LAGI!'}` : (isBot ? (settings.lang === 'en' ? 'BOT ROLLED 6!' : 'BOT DAPAT 6!') : (settings.lang === 'en' ? 'ROLLED 6! ROLL AGAIN!' : 'DAPAT 6! KOCOK LAGI!')), '#ffe066');
                      if (isBot && !isPvp) setTimeout(() => { if (st.matchGen === myGen && activeView === 'ulartangga' && st.phase === 'playing') this.doRoll(true); }, 450);
                    } else {
                      st.turn = (st.turn + 1) % (isPvp ? st.pCount : 2);
                      this.syncHud();
                      if (st.turn === 1 && !isPvp) setTimeout(() => { if (st.matchGen === myGen && activeView === 'ulartangga' && st.phase === 'playing') this.doRoll(true); }, 450);
                    }
                  };

                  let cur = st.positions[activeIdx];
                  const pt = this.cellXY(cur);
                  let foundLadder = null;
                  for (let li = 0; li < st.ladders.length; li++) {
                    if (cur === st.ladders[li][0]) { foundLadder = { pair: st.ladders[li], idx: li }; break; }
                  }
                  if (foundLadder) {
                    const [s, e] = foundLadder.pair;
                    sound.playCollect(2);
                    doVibrate([10, 18, 12, 18, 16]);
                    v14Pop(st, pt.x, pt.y - 12, 'NAIK TANGGA!', '#8ff59f');
                    if (window.MangaFX) window.MangaFX.banner('ulartangga', 'WHOOSH!!', settings.lang === 'en' ? 'CLIMB LADDER!' : 'NAIK TANGGA!', { icon: 'ladder', color: '#16a34a', dur: 0.82 });
                    st.slideAnim = {
                      idx: activeIdx, kind: 'ladder', from: s, to: e, t: 0, dur: 0.62, lastRung: -1,
                      onDone: () => finishTurnAt(e)
                    };
                    return;
                  }

                  let foundSnake = null;
                  for (let si = 0; si < st.snakes.length; si++) {
                    if (cur === st.snakes[si][0]) { foundSnake = { pair: st.snakes[si], idx: si }; break; }
                  }
                  if (foundSnake) {
                    const [s, e] = foundSnake.pair;
                    sound.playStoneThud(220);
                    doVibrate([24, 30, 24]);
                    v14Pop(st, pt.x, pt.y - 12, 'KENA ULAR!', '#ff8c7a');
                    if (window.MangaFX) window.MangaFX.banner('ulartangga', 'KRAK!!', settings.lang === 'en' ? 'SNAKE BITE!' : 'KENA ULAR!', { icon: 'snake', color: '#ff2e3b', dur: 0.85 });
                    st.slideAnim = {
                      idx: activeIdx, kind: 'snake', from: s, to: e, snakeIdx: foundSnake.idx, t: 0, dur: 0.74,
                      onDone: () => finishTurnAt(e)
                    };
                    return;
                  }

                  finishTurnAt(cur);
                }
              };
              stepFn();
            }
          };
        },
        bindInputs() {
          document.getElementById('btn-ut-act').addEventListener('pointerdown', (e) => { e.preventDefault(); sound.unlock(); if (!this.st.editing) this.doRoll(false); });
          this.canvas.addEventListener('pointerdown', (e) => { e.preventDefault(); sound.unlock(); if (this.st.editing) { utEditDown(this, e); return; } this.doRoll(false); });
          this.canvas.addEventListener('pointermove', (e) => { if (this.st.editing) utEditMove(this, e); });
          const up = (e) => { if (this.st.editing) utEditUp(this, e); };
          this.canvas.addEventListener('pointerup', up); this.canvas.addEventListener('pointercancel', up);
        },
        update(dt) {
          const st = this.st;
          if (st.phase !== 'playing') return;
          st.time += dt;
          if (st.timeSec > 0) {
            st.timeLeft -= dt;
            const nw = gnTickBeep(st.lastWholeSec, st.timeLeft);
            if (nw !== st.lastWholeSec) { st.lastWholeSec = nw; gnTimerShow(st.timeLeft, 15); }
            if (st.timeLeft <= 0) {
              st.timeLeft = 0; st.matchGen = (st.matchGen || 0) + 1; st.busy = false;
              if (st.diceAnim) st.diceAnim.rolling = false;
              gnTimerHide();
              const lead = st.pPos - st.bPos;
              const won = st.pPos > st.bPos;
              const stars = won ? (lead >= 20 || st.pPos >= 80 ? 3 : (lead >= 10 || st.pPos >= 60 ? 2 : 1)) : 0;
              this.syncEndLabels();
              const prog = (st.pPos === st.bPos && st.pPos >= 30) ? 0.65 : (st.pPos / 100);
              v14FinishMatch('ulartangga', won, stars, `${st.pPos}/100`, `${st.bPos}/100`, st.streak,
                settings.lang === 'en' ? "TIME'S UP! YOU LEAD!" : 'WAKTU HABIS! KAMU UNGGUL!',
                settings.lang === 'en' ? "TIME'S UP!" : 'WAKTU HABIS!',
                won ? (settings.lang === 'en' ? `Nice! Your position (${st.pPos}) is ahead of Bot (${st.bPos})!` : `Mantap! Posisimu (${st.pPos}) lebih jauh dari Bot (${st.bPos})!`) : (settings.lang === 'en' ? `You are on tile ${st.pPos}, Bot is on ${st.bPos}.` : `Posisimu di kotak ${st.pPos}, Bot di ${st.bPos}.`),
                prog);
              return;
            }
          }
          v14TickFx(st, dt);
          if (st.hopAnim) {
            st.hopAnim.t += dt;
            if (st.hopAnim.t >= st.hopAnim.dur) st.hopAnim = null;
          }
          if (st.slideAnim) {
            const sa = st.slideAnim;
            sa.t += dt;
            if (sa.kind === 'ladder') {
              const rungStep = Math.floor((sa.t / sa.dur) * 6);
              if (rungStep !== sa.lastRung) {
                sa.lastRung = rungStep;
                sound.playUiTap();
              }
            }
            if (sa.t >= sa.dur) {
              st.slideAnim = null;
              if (typeof sa.onDone === 'function') sa.onDone();
            }
          }
          const da = st.diceAnim;
          if (da && da.rolling) {
            da.t += dt;
            da.vz -= 1320 * dt; da.z += da.vz * dt; da.x += da.vx * dt; da.rot += da.vrot * dt;
            if (da.x < -76) { da.x = -76; da.vx = Math.abs(da.vx) * 0.6; }
            if (da.x > 76) { da.x = 76; da.vx = -Math.abs(da.vx) * 0.6; }
            if (da.z <= 0) {
              da.z = 0;
              if (Math.abs(da.vz) > 45) { da.vz = -da.vz * 0.52; da.vx *= 0.68; da.vrot *= 0.62; sound.playWoodClack(1.28); doVibrate(5); }
              else { da.vz = 0; da.vx *= 0.78; da.vrot *= 0.75; }
            }
            da.faceTimer += dt;
            if (da.t < da.dur * 0.76 && da.faceTimer >= 0.065) { da.faceTimer = 0; da.face = 1 + Math.floor(Math.random() * 6); }
            else if (da.t >= da.dur * 0.76) { da.face = da.finalVal; }
            if (da.t >= da.dur) {
              da.rolling = false; da.z = 0; da.rot = 0; da.x = 0; da.face = da.finalVal;
              const cb = da.cb; da.cb = null; if (cb) cb();
            }
          }
        },
        drawPipDie(c, x, y, sz, val, rot, zHeight) {
          c.save();
          const shScale = Math.max(0.55, 1 - zHeight / 240);
          c.fillStyle = `rgba(12, 6, 2, ${0.42 * shScale})`;
          c.beginPath(); c.ellipse(x + 5 + zHeight * 0.14, y + sz * 0.52, sz * 0.54 * shScale, sz * 0.22 * shScale, 0, 0, Math.PI * 2); c.fill();
          const scale3d = 1 + Math.min(zHeight, 55) / 210;
          c.translate(x, y - zHeight * 0.42); c.rotate(rot); c.scale(scale3d, scale3d);
          const h = sz * 0.5;
          const g = c.createLinearGradient(-h, -h, h, h);
          g.addColorStop(0, '#ffffff'); g.addColorStop(0.55, '#faf3e3'); g.addColorStop(1, '#dfd2b8');
          c.fillStyle = g; c.beginPath(); c.roundRect(-h, -h, sz, sz, sz * 0.22); c.fill();
          c.strokeStyle = '#5c4028'; c.lineWidth = 2.8; c.stroke();
          c.fillStyle = 'rgba(255,255,255,0.58)'; c.beginPath(); c.arc(0, 0, sz * 0.39, 0, Math.PI * 2); c.fill();
          const o = sz * 0.24;
          const pips = {
            1: [[0, 0]], 2: [[-o, -o], [o, o]], 3: [[-o, -o], [0, 0], [o, o]],
            4: [[-o, -o], [o, -o], [-o, o], [o, o]], 5: [[-o, -o], [o, -o], [0, 0], [-o, o], [o, o]],
            6: [[-o, -o], [o, -o], [-o, 0], [o, 0], [-o, o], [o, o]]
          }[val] || [[0,0]];
          const pr = val === 1 ? sz * 0.135 : sz * 0.092;
          for (const [px, py] of pips) {
            c.fillStyle = (val === 1 || val === 4) ? '#dc2626' : '#1e1b18';
            c.beginPath(); c.arc(px, py, pr, 0, Math.PI * 2); c.fill();
            c.fillStyle = 'rgba(255,255,255,0.45)';
            c.beginPath(); c.arc(px - pr * 0.28, py - pr * 0.28, pr * 0.3, 0, Math.PI * 2); c.fill();
          }
          c.restore();
        },
        render() {
          const c = this.ctx, v = this.v, st = this.st, b = this.boardRect(), cw = b.sz / 10, sk = v14GetSkin('ulartangga');
          c.setTransform(v.dpr, 0, 0, v.dpr, 0, 0);
          const utBgId = typeof gnGetActiveBgId === 'function' ? gnGetActiveBgId('ulartangga') : 'tikar';
          if (typeof gnDrawIndonesianBg === 'function') {
            gnDrawIndonesianBg(c, v.w, v.h, utBgId, st.time);
          } else {
            const bg = c.createRadialGradient(v.cx, v.h * 0.45, 30, v.cx, v.h * 0.5, Math.max(v.w, v.h) * 0.78);
            bg.addColorStop(0, '#4a3320'); bg.addColorStop(1, '#22150b');
            c.fillStyle = bg; c.fillRect(0, 0, v.w, v.h);
          }

          // 3D Carved Wooden Frame around Ular Tangga board
          c.fillStyle = 'rgba(18, 9, 3, 0.46)';
          c.beginPath(); c.roundRect(b.x - 8, b.y - 4, b.sz + 18, b.sz + 20, 14); c.fill();
          c.fillStyle = '#3b2110';
          c.beginPath(); c.roundRect(b.x - 10, b.y - 6, b.sz + 20, b.sz + 18, 13); c.fill();
          const frG = c.createLinearGradient(b.x - 10, b.y - 10, b.x + b.sz + 10, b.y + b.sz + 10);
          frG.addColorStop(0, '#855129'); frG.addColorStop(0.5, '#6b4222'); frG.addColorStop(1, '#4a2b14');
          c.fillStyle = frG;
          c.beginPath(); c.roundRect(b.x - 10, b.y - 10, b.sz + 20, b.sz + 20, 13); c.fill();
          c.strokeStyle = '#eab308'; c.lineWidth = 2.4; c.stroke();

          const pal = ['#fff7d6','#dcfce7','#e0f2fe','#ffe4e6','#fef08a'];
          for (let n = 1; n <= 100; n++) {
            const pt = this.cellXY(n), row = Math.floor((n - 1) / 10);
            c.fillStyle = n === 100 ? '#fde047' : (n === 1 ? '#bbf7d0' : pal[(n + row * 2) % pal.length]);
            c.fillRect(pt.x - cw*0.5, pt.y - cw*0.5, cw, cw);
            c.strokeStyle = 'rgba(72, 46, 22, 0.28)'; c.lineWidth = 1;
            c.strokeRect(pt.x - cw*0.5, pt.y - cw*0.5, cw, cw);
            c.fillStyle = n === 100 ? '#991b1b' : '#4a3520';
            c.font = n === 100 ? `900 ${Math.max(9, cw * 0.27).toFixed(1)}px GNWMarks,sans-serif` : `800 ${Math.max(8.5, cw * 0.25).toFixed(1)}px sans-serif`;
            c.textAlign = 'left'; c.textBaseline = 'top';
            c.fillText(String(n), pt.x - cw*0.44, pt.y - cw*0.44);
          }

          // 3D Sculpted Wooden / Bamboo Ladders
          for (const [s, e] of st.ladders) {
            const p1 = this.cellXY(s), p2 = this.cellXY(e);
            const dx = p2.x - p1.x, dy = p2.y - p1.y, len = Math.hypot(dx, dy) || 1;
            const nx = -dy / len, ny = dx / len, hw = Math.max(6.2, cw * 0.22);
            c.save(); c.lineCap = 'round';
            // Soft cast shadow on board
            c.strokeStyle = 'rgba(24, 12, 4, 0.30)'; c.lineWidth = 6.2;
            c.beginPath();
            c.moveTo(p1.x + nx*hw + 3.5, p1.y + ny*hw + 4.5); c.lineTo(p2.x + nx*hw + 3.5, p2.y + ny*hw + 4.5);
            c.moveTo(p1.x - nx*hw + 3.5, p1.y - ny*hw + 4.5); c.lineTo(p2.x - nx*hw + 3.5, p2.y - ny*hw + 4.5);
            c.stroke();
            // 3D Cylindrical Wooden Rungs with joint notches
            const rungs = Math.max(3, Math.floor(len / 13.5));
            for (let i = 1; i < rungs; i++) {
              const t = i / rungs, rx = p1.x + dx * t, ry = p1.y + dy * t;
              c.strokeStyle = 'rgba(24, 12, 4, 0.26)'; c.lineWidth = 4.2;
              c.beginPath(); c.moveTo(rx - nx*hw + 2, ry - ny*hw + 3); c.lineTo(rx + nx*hw + 2, ry + ny*hw + 3); c.stroke();
              c.strokeStyle = '#5c2d0c'; c.lineWidth = 4.4;
              c.beginPath(); c.moveTo(rx - nx*hw, ry - ny*hw); c.lineTo(rx + nx*hw, ry + ny*hw); c.stroke();
              c.strokeStyle = '#d97706'; c.lineWidth = 2.6; c.stroke();
              c.strokeStyle = '#fef08a'; c.lineWidth = 1.0;
              c.beginPath(); c.moveTo(rx - nx*(hw*0.85) - nx*0.5, ry - ny*(hw*0.85) - ny*0.5); c.lineTo(rx + nx*(hw*0.85) - nx*0.5, ry + ny*(hw*0.85) - ny*0.5); c.stroke();
            }
            // 3D Side Rails with dark shadow edge, warm wood body, top specular & brass end-caps
            for (const side of [-1, 1]) {
              const xA = p1.x + nx*hw*side, yA = p1.y + ny*hw*side;
              const xB = p2.x + nx*hw*side, yB = p2.y + ny*hw*side;
              c.strokeStyle = '#451a03'; c.lineWidth = 6.2;
              c.beginPath(); c.moveTo(xA, yA); c.lineTo(xB, yB); c.stroke();
              c.strokeStyle = '#b45309'; c.lineWidth = 4.0; c.stroke();
              c.strokeStyle = '#fde68a'; c.lineWidth = 1.4;
              c.beginPath(); c.moveTo(xA - nx*1.1, yA - ny*1.1); c.lineTo(xB - nx*1.1, yB - ny*1.1); c.stroke();
              // Brass end-cap finials
              [ [xA, yA], [xB, yB] ].forEach(([ex, ey]) => {
                c.fillStyle = '#f59e0b'; c.strokeStyle = '#451a03'; c.lineWidth = 1.2;
                c.beginPath(); c.arc(ex, ey, 3.2, 0, Math.PI * 2); c.fill(); c.stroke();
              });
            }
            c.restore();
          }

          // 3D Volumetric Snakes with Dorsal Specular Highlight & Sculpted 3D Head
          const snakePal = [
            ['#16a34a', '#86efac', '#14532d'], ['#ea580c', '#fed7aa', '#7c2d12'],
            ['#9333ea', '#e9d5ff', '#4c1d95'], ['#e11d48', '#fecdd3', '#881337'], ['#0d9488', '#99f6e4', '#134e4a']
          ];
          st.snakes.forEach(([s, e], idx) => {
            const p1 = this.cellXY(s), p2 = this.cellXY(e);
            const [bodyC, stripeC, darkC] = snakePal[idx % snakePal.length];
            const segs = 26;
            const pts = this.snakeCurvePoints(s, e, idx, segs);
            c.save(); c.lineCap = 'round';
            // 1. Cast shadow on board
            for (let i = 0; i < segs; i++) {
              const a = pts[i], b2 = pts[i+1], thick = (1 - a.t * 0.62) * 11.2;
              c.strokeStyle = 'rgba(20, 10, 4, 0.28)'; c.lineWidth = thick + 2.5;
              c.beginPath(); c.moveTo(a.x + 2.5, a.y + 4); c.lineTo(b2.x + 2.5, b2.y + 4); c.stroke();
            }
            // 2. Outer shaded silhouette + striped 3D cylindrical body
            for (let i = 0; i < segs; i++) {
              const a = pts[i], b2 = pts[i+1], thick = (1 - a.t * 0.62) * 11.2;
              c.strokeStyle = darkC; c.lineWidth = thick + 2.6;
              c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b2.x, b2.y); c.stroke();
              c.strokeStyle = i % 2 === 0 ? bodyC : stripeC; c.lineWidth = thick;
              c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b2.x, b2.y); c.stroke();
              // 3. 3D cylindrical specular highlight along dorsal ridge
              c.strokeStyle = 'rgba(255, 255, 255, 0.36)'; c.lineWidth = Math.max(1.2, thick * 0.28);
              c.beginPath(); c.moveTo(a.x - 1.2, a.y - 1.5); c.lineTo(b2.x - 1.2, b2.y - 1.5); c.stroke();
            }
            // 4. Sculpted 3D Snake Head with brow ridges, nostrils, glossy eyes & forked tongue
            const hAng = Math.atan2(pts[0].y - pts[1].y, pts[0].x - pts[1].x);
            c.translate(p1.x, p1.y); c.rotate(hAng);
            c.fillStyle = 'rgba(20, 10, 4, 0.30)';
            c.beginPath(); c.ellipse(1.5, 3.5, 9.8, 7.6, 0, 0, Math.PI * 2); c.fill();
            c.strokeStyle = '#ef4444'; c.lineWidth = 1.7;
            c.beginPath(); c.moveTo(8, 0); c.lineTo(14.5, 0); c.lineTo(17.5, -3); c.moveTo(14.5, 0); c.lineTo(17.5, 3); c.stroke();
            const hg = c.createRadialGradient(-2, -2.5, 1.5, 0, 0, 10.5);
            hg.addColorStop(0, stripeC); hg.addColorStop(0.55, bodyC); hg.addColorStop(1, darkC);
            c.fillStyle = hg; c.strokeStyle = darkC; c.lineWidth = 1.9;
            c.beginPath(); c.ellipse(0, 0, 9.6, 7.4, 0, 0, Math.PI * 2); c.fill(); c.stroke();
            // Brow ridges & nostrils
            c.fillStyle = darkC;
            c.beginPath(); c.arc(6.8, -2.1, 0.9, 0, Math.PI * 2); c.arc(6.8, 2.1, 0.9, 0, Math.PI * 2); c.fill();
            c.fillStyle = '#ffffff';
            c.beginPath(); c.arc(3.2, -3.4, 2.5, 0, Math.PI * 2); c.arc(3.2, 3.4, 2.5, 0, Math.PI * 2); c.fill();
            c.fillStyle = '#111827';
            c.beginPath(); c.arc(4.0, -3.4, 1.25, 0, Math.PI * 2); c.arc(4.0, 3.4, 1.25, 0, Math.PI * 2); c.fill();
            c.fillStyle = '#ffffff';
            c.beginPath(); c.arc(3.6, -3.9, 0.55, 0, Math.PI * 2); c.arc(3.6, 2.9, 0.55, 0, Math.PI * 2); c.fill();
            c.restore();
          });

          // Draw 2, 3, or 4 Sculpted 3D Pawns with clean non-overlapping corner offsets
          const pawnPal = [
            { main: sk.col || '#dc2626', dark: sk.acc || '#7f1d1d' },
            { main: '#2563eb', dark: '#1e3a8a' },
            { main: '#16a34a', dark: '#14532d' },
            { main: '#eab308', dark: '#854d0e' }
          ];
          const pawnOffsets = [[-6, -3], [6, -3], [-6, 5], [6, 5]];
          const posList = st.positions || [st.pPos, st.bPos];
          for (let i = posList.length - 1; i >= 0; i--) {
            let pt = this.cellXY(posList[i] || 1);
            let hopLift = 0;
            if (st.slideAnim && st.slideAnim.idx === i) {
              const sa = st.slideAnim;
              const u = Math.max(0, Math.min(1, sa.t / sa.dur));
              const ease = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
              if (sa.kind === 'ladder') {
                const pFrom = this.cellXY(sa.from);
                const pTo = this.cellXY(sa.to);
                pt = {
                  x: pFrom.x + (pTo.x - pFrom.x) * ease,
                  y: pFrom.y + (pTo.y - pFrom.y) * ease
                };
                hopLift = Math.abs(Math.sin(u * Math.PI * 6)) * Math.max(6, cw * 0.22) + 4;
              } else {
                const curve = this.snakeCurvePoints(sa.from, sa.to, sa.snakeIdx, 36);
                const fIdx = ease * (curve.length - 1);
                const i0 = Math.floor(fIdx), i1 = Math.min(curve.length - 1, i0 + 1);
                const frac = fIdx - i0;
                pt = {
                  x: curve[i0].x + (curve[i1].x - curve[i0].x) * frac,
                  y: curve[i0].y + (curve[i1].y - curve[i0].y) * frac
                };
                hopLift = Math.sin(u * Math.PI) * 5;
              }
            } else if (st.hopAnim && st.hopAnim.idx === i) {
              const u = Math.max(0, Math.min(1, st.hopAnim.t / st.hopAnim.dur));
              const pFrom = this.cellXY(st.hopAnim.from);
              const pTo = this.cellXY(st.hopAnim.to);
              pt = { x: pFrom.x + (pTo.x - pFrom.x) * u, y: pFrom.y + (pTo.y - pFrom.y) * u };
              hopLift = Math.sin(u * Math.PI) * Math.max(11, cw * 0.38);
            }
            const ox = posList.length <= 2 ? (i === 0 ? -5.5 : 5.5) : pawnOffsets[i][0];
            const oy = posList.length <= 2 ? (i === 0 ? -1.5 : 2.5) : pawnOffsets[i][1];
            const px = pt.x + ox, py = pt.y + oy + cw * 0.18;
            const ps = Math.max(0.42, (cw / 34) * (posList.length <= 2 ? 0.92 : 0.78));
            const shSc = Math.max(0.62, 1 - hopLift / 48);
            const pCol = pawnPal[i % 4];

            c.save();
            // Ground contact shadow (stays on tile surface while pawn hops!)
            c.fillStyle = 'rgba(18, 10, 4, 0.38)';
            c.beginPath(); c.ellipse(px + 1.5 * ps, py + 1.5 * ps, 11.5 * ps * shSc, 4.4 * ps * shSc, 0, 0, Math.PI * 2); c.fill();

            c.translate(px, py - hopLift);
            // 3D Base pedestal skirt
            c.fillStyle = pCol.dark;
            c.beginPath(); c.ellipse(0, 0.8 * ps, 10.5 * ps, 4.0 * ps, 0, 0, Math.PI * 2); c.fill();
            // 3D Base pedestal top disc
            const bg = c.createLinearGradient(-10.5 * ps, 0, 10.5 * ps, 0);
            bg.addColorStop(0, pCol.dark); bg.addColorStop(0.35, '#ffffff'); bg.addColorStop(0.65, pCol.main); bg.addColorStop(1, pCol.dark);
            c.fillStyle = bg;
            c.beginPath(); c.ellipse(0, -0.8 * ps, 10.5 * ps, 3.8 * ps, 0, 0, Math.PI * 2); c.fill();
            c.strokeStyle = 'rgba(20, 12, 6, 0.52)'; c.lineWidth = 1.0; c.stroke();
            // Tapered turned 3D body
            const cg = c.createLinearGradient(-8 * ps, 0, 8 * ps, 0);
            cg.addColorStop(0, pCol.dark); cg.addColorStop(0.34, '#ffffff'); cg.addColorStop(0.62, pCol.main); cg.addColorStop(1, pCol.dark);
            c.fillStyle = cg;
            c.beginPath();
            c.moveTo(-7.8 * ps, -1.2 * ps);
            c.quadraticCurveTo(-6.2 * ps, -11.5 * ps, -3.8 * ps, -17.5 * ps);
            c.lineTo(3.8 * ps, -17.5 * ps);
            c.quadraticCurveTo(6.2 * ps, -11.5 * ps, 7.8 * ps, -1.2 * ps);
            c.closePath(); c.fill(); c.stroke();
            // Turned collar ring
            c.fillStyle = bg;
            c.beginPath(); c.ellipse(0, -17.8 * ps, 5.4 * ps, 2.1 * ps, 0, 0, Math.PI * 2); c.fill(); c.stroke();
            // 3D Spherical Head with specular highlight
            const headY = -24.5 * ps, headR = 6.4 * ps;
            const hg = c.createRadialGradient(-headR * 0.34, headY - headR * 0.36, headR * 0.1, 0, headY, headR);
            hg.addColorStop(0, '#ffffff'); hg.addColorStop(0.36, pCol.main); hg.addColorStop(1, pCol.dark);
            c.fillStyle = hg;
            c.beginPath(); c.arc(0, headY, headR, 0, Math.PI * 2); c.fill(); c.stroke();
            c.restore();
          }

          // Turn banner, die and hint live in the control group (see layout())
          const L = this.layout(), K = L.ctrl, ks = K.s, kcx = K.x + K.w / 2;
          const btnTop = K.btnY;
          const bannerY = K.bannerY;
          const bw = Math.min(276 * ks, K.w), bh = 36 * ks;
          gnThPill(c, kcx - bw / 2, bannerY - bh / 2, bw, bh, 12 * ks);

          const pCols = ['MERAH', 'BIRU', 'HIJAU', 'KUNING'];
          const curPNm = (st.pNames && st.pNames[st.turn]) ? st.pNames[st.turn].toUpperCase() : `P${st.turn + 1}`;
          const turnLabel = st.mode === 'pvp'
            ? (settings.lang === 'en' ? `${curPNm}'S TURN (${pCols[st.turn % 4]})` : `GILIRAN ${curPNm} (${pCols[st.turn % 4]})`)
            : (st.turn === 0 ? 'GILIRANMU KOCOK!' : 'BOT LAGI KOCOK...');
          // Active player color dot
          c.fillStyle = pawnPal[st.turn % 4].main;
          c.beginPath(); c.arc(kcx - bw / 2 + 22 * ks, bannerY, 6 * ks, 0, Math.PI * 2); c.fill();
          c.strokeStyle = gnTh().line; c.lineWidth = 1.5; c.stroke();

          c.fillStyle = gnTh().ink; c.textAlign = 'center'; c.textBaseline = 'middle';
          let tfs = 12.5 * ks; c.font = `900 ${tfs.toFixed(1)}px GNWMarks,"Zen Maru Gothic", sans-serif`;
          while (tfs > 8.5 && c.measureText(turnLabel).width > bw - 50 * ks) { tfs -= 0.5; c.font = `900 ${tfs.toFixed(1)}px GNWMarks,"Zen Maru Gothic", sans-serif`; }
          c.fillText(turnLabel, kcx + 8 * ks, bannerY);

          // BIG RESPONSIVE 3D PIP DIE CENTERED IN THE OPEN ZONE ABOVE "KOCOK DADU!" BUTTON!
          const dieCenterY = K.dieY;
          const dieSz = K.dieSz;
          const da = st.diceAnim;
          const dieVal = (da && da.rolling) ? da.face : st.dice;
          const dieX = kcx + (da && da.rolling ? Math.max(-K.w * 0.3, Math.min(K.w * 0.3, da.x)) : 0);

          // Soft circular spotlight dish on the table where the die lands!
          c.fillStyle = 'rgba(0, 0, 0, 0.24)';
          c.beginPath(); c.ellipse(kcx, dieCenterY + dieSz * 0.34, dieSz * 0.92, dieSz * 0.28, 0, 0, Math.PI * 2); c.fill();
          const rawZ = da && da.rolling ? da.z : 0;
          const maxLift = Math.max(0, (dieCenterY - (bannerY + bh * 0.5 + 6 * ks)) - dieSz * 0.58);
          const safeZ = Math.min(rawZ, maxLift / 0.42);
          this.drawPipDie(c, dieX, dieCenterY, dieSz, dieVal, da && da.rolling ? da.rot : 0, safeZ);

          const hintTxt = da && da.rolling ? 'Lagi ngocok dadu...' : (st.diceRolled ? `Hasil dadu: ${st.dice}` : 'Tap dadu buat kocok');
          c.font = `800 ${(11.5 * ks).toFixed(1)}px GNWMarks,"Zen Maru Gothic", sans-serif`;
          c.textAlign = 'center';
          const tw = Math.max(118 * ks, c.measureText(hintTxt).width + 22 * ks);
          const th = 22 * ks;
          c.save();
          c.fillStyle = 'rgba(252, 245, 232, 0.94)';
          c.strokeStyle = '#3b2210';
          c.lineWidth = 1.6;
          const pillY = K.hintY - th * 0.50;
          c.beginPath(); c.roundRect(kcx - tw * 0.5, pillY, tw, th, th * 0.5); c.fill(); c.stroke();
          c.fillStyle = '#2b180a';
          c.textBaseline = 'middle';
          c.fillText(hintTxt, kcx, pillY + th * 0.44);
          c.restore();
          v14DrawFx(c, st);
          if (st.editing) utEditDraw(this, c);
        }
      });

      

            if (window._gnMarkGameReady) window._gnMarkGameReady('ulartangga');
})();

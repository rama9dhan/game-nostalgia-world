(() => {
  'use strict';
// v37 SOS handwriting helpers: letters as pen paths (unit cell coords, centre 0,0)
      function sosRand(seed) { let x = Math.floor(seed * 9301 + 49297) % 233280; return () => { x = (x * 9301 + 49297) % 233280; return x / 233280; }; }
      const SOS_PT_CACHE = new Map();
      const SOS_PT_CACHE_MAX = 256;
      function sosLetterPts(ch, seed) {
        const key = ch + '|' + Math.round(seed * 100);
        if (SOS_PT_CACHE.has(key)) {
          const hit = SOS_PT_CACHE.get(key);
          SOS_PT_CACHE.delete(key);
          SOS_PT_CACHE.set(key, hit);
          return hit;
        }
        const rnd = sosRand(seed), rot = (rnd() - 0.5) * 0.22, sc = 0.9 + rnd() * 0.16, ox = (rnd() - 0.5) * 0.06, oy = (rnd() - 0.5) * 0.06;
        const raw = [];
        const bez = (p0, p1, p2, p3, steps) => {
          for (let i = raw.length ? 1 : 0; i <= steps; i++) {
            const t = i / steps, a = (1 - t) ** 3, b = 3 * (1 - t) ** 2 * t, cc = 3 * (1 - t) * t * t, d = t ** 3;
            raw.push([a * p0[0] + b * p1[0] + cc * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + cc * p2[1] + d * p3[1]]);
          }
        };
        if (ch === 'S') {
          const w = 0.9 + rnd() * 0.2;
          bez([0.22 * w, -0.2], [0.14 * w, -0.33], [-0.3 * w, -0.33], [-0.22 * w, -0.1], 12);
          bez([-0.22 * w, -0.1], [-0.15 * w, 0.02], [0.27 * w, -0.02], [0.23 * w, 0.17], 12);
          bez([0.23 * w, 0.17], [0.18 * w, 0.36], [-0.2 * w, 0.34], [-0.26 * w, 0.18], 12);
        } else {
          const rx = 0.24 + rnd() * 0.04, ry = 0.28 + rnd() * 0.03, a0 = -Math.PI / 2 - 0.25, turn = Math.PI * 2 * (1.06 + rnd() * 0.06);
          for (let i = 0; i <= 40; i++) {
            const t = i / 40, a = a0 - turn * t, shrink = 1 - t * 0.07;
            raw.push([Math.cos(a) * rx * shrink + 0.02 * t, Math.sin(a) * ry * shrink]);
          }
        }
        const cs = Math.cos(rot), sn = Math.sin(rot);
        const pts = raw.map(([x, y]) => [ (x * cs - y * sn) * sc + ox + (rnd() - 0.5) * 0.008, (x * sn + y * cs) * sc + oy + (rnd() - 0.5) * 0.008 ]);
        // cumulative length for even pen speed
        let L = 0; const acc = [0];
        for (let i = 1; i < pts.length; i++) { L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); acc.push(L); }
        const out = { pts, acc, L };
        if (SOS_PT_CACHE.size >= SOS_PT_CACHE_MAX) {
          SOS_PT_CACHE.delete(SOS_PT_CACHE.keys().next().value);
        }
        SOS_PT_CACHE.set(key, out);
        return out;
      }
      function sosDrawStroke(c, d, p, cx, cy, cw, col, lw) {
        if (p <= 0) return;
        const target = d.L * p, P = d.pts;
        c.save();
        c.strokeStyle = col; c.lineWidth = lw; c.globalAlpha = 0.93;
        c.beginPath(); c.moveTo(cx + P[0][0] * cw, cy + P[0][1] * cw);
        let tipX = cx + P[0][0] * cw, tipY = cy + P[0][1] * cw;
        for (let i = 1; i < P.length; i++) {
          if (d.acc[i] <= target) { tipX = cx + P[i][0] * cw; tipY = cy + P[i][1] * cw; c.lineTo(tipX, tipY); continue; }
          const seg = d.acc[i] - d.acc[i - 1] || 1, f = (target - d.acc[i - 1]) / seg;
          tipX = cx + (P[i - 1][0] + (P[i][0] - P[i - 1][0]) * f) * cw; tipY = cy + (P[i - 1][1] + (P[i][1] - P[i - 1][1]) * f) * cw;
          c.lineTo(tipX, tipY); break;
        }
        c.stroke();
        // ink pooling at the start of the stroke
        c.globalAlpha = 0.5; c.fillStyle = col;
        c.beginPath(); c.arc(cx + P[0][0] * cw, cy + P[0][1] * cw, lw * 0.62, 0, Math.PI * 2); c.fill();
        if (p < 1) {
          // pen tip while writing
          c.globalAlpha = 1; c.fillStyle = '#111827';
          c.beginPath(); c.arc(tipX, tipY, lw * 0.55, 0, Math.PI * 2); c.fill();
          c.strokeStyle = 'rgba(17,24,39,0.35)'; c.lineWidth = lw * 0.9;
          c.beginPath(); c.moveTo(tipX, tipY); c.lineTo(tipX + cw * 0.32, tipY - cw * 0.5); c.stroke();
        }
        c.restore();
      }

      // v37: Ular Tangga "Atur Tampilan" (scale + move the board and the dice/button group)
      const UT_EDIT_TEXT = {
        id: { title: 'Atur Tampilan', board: 'Papan', ctrl: 'Dadu & Tombol', size: 'Ukuran', reset: 'Reset', done: 'Selesai', hint: 'Pilih bagian, lalu geser dengan jari untuk memindahkan.' },
        en: { title: 'Adjust Layout', board: 'Board', ctrl: 'Dice & Button', size: 'Size', reset: 'Reset', done: 'Done', hint: 'Pick a part, then drag it with your finger to move it.' }
      };
      const utET = (k) => (UT_EDIT_TEXT[settings.lang === 'en' ? 'en' : 'id'] || UT_EDIT_TEXT.id)[k];
      function utEditCfg(eng) {
        const L = eng.layout();
        settings.utLayout = settings.utLayout || {};
        const o = settings.utLayout[L.ori] = settings.utLayout[L.ori] || {};
        o.board = o.board || { s: 1, dx: 0, dy: 0 }; o.ctrl = o.ctrl || { s: 1, dx: 0, dy: 0 };
        return o;
      }
      function utEditSync(eng) {
        const st = eng.st, o = utEditCfg(eng), g = st.editGroup || 'board';
        document.querySelectorAll('#ut-edit .ut-edit-seg button').forEach(b => b.classList.toggle('on', b.dataset.g === g));
        const sl = document.getElementById('ut-edit-scale');
        sl.min = g === 'board' ? 60 : 70; sl.max = g === 'board' ? 130 : 135;
        sl.value = Math.round((o[g].s || 1) * 100);
        document.getElementById('ut-edit-title').textContent = utET('title');
        document.querySelector('#ut-edit [data-g="board"]').textContent = utET('board');
        document.querySelector('#ut-edit [data-g="ctrl"]').textContent = utET('ctrl');
        document.getElementById('ut-edit-size-lbl').textContent = utET('size');
        document.getElementById('ut-edit-reset').textContent = utET('reset');
        document.getElementById('ut-edit-done').textContent = utET('done');
        document.getElementById('ut-edit-hint').textContent = utET('hint');
      }
      function utEditOpen() {
        const eng = V14_ENGINES.ulartangga; if (!eng) return;
        document.getElementById('overlay-pause').classList.add('hidden');
        eng.st.editing = true; eng.st.editGroup = eng.st.editGroup || 'board';
        document.getElementById('view-ulartangga').classList.add('ut-editing');
        document.getElementById('ut-edit').classList.remove('hidden');
        utEditSync(eng);
      }
      function utEditClose() {
        const eng = V14_ENGINES.ulartangga; if (!eng) return;
        eng.st.editing = false; eng.st.editDrag = null;
        document.getElementById('view-ulartangga').classList.remove('ut-editing');
        document.getElementById('ut-edit').classList.add('hidden');
        saveSettings();
        eng.st.phase = eng.st.phaseBeforePause || 'playing';
        if (eng.onResume) eng.onResume();
      }
      function utEditDown(eng, e) {
        const r = eng.canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
        const L = eng.layout(), b = L.board, k = L.ctrl;
        let g = null;
        if (x >= k.x - 10 && x <= k.x + k.w + 10 && y >= k.y - 10 && y <= k.y + k.h + 10) g = 'ctrl';
        else if (x >= b.x - 10 && x <= b.x + b.sz + 10 && y >= b.y - 10 && y <= b.y + b.sz + 10) g = 'board';
        if (!g) return;
        eng.st.editGroup = g; utEditSync(eng);
        const o = utEditCfg(eng);
        eng.st.editDrag = { id: e.pointerId, x, y, dx0: o[g].dx || 0, dy0: o[g].dy || 0, g };
        try { eng.canvas.setPointerCapture(e.pointerId); } catch (_) {}
      }
      function utEditMove(eng, e) {
        const d = eng.st.editDrag; if (!d || d.id !== e.pointerId) return;
        const r = eng.canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
        const o = utEditCfg(eng);
        o[d.g].dx = Math.round(d.dx0 + x - d.x); o[d.g].dy = Math.round(d.dy0 + y - d.y);
      }
      function utEditUp(eng, e) {
        const d = eng.st.editDrag; if (!d || d.id !== e.pointerId) return;
        eng.st.editDrag = null;
      }
      function utEditDraw(eng, c) {
        const L = eng.layout(), g = eng.st.editGroup || 'board';
        const rects = { board: { x: L.board.x - 10, y: L.board.y - 10, w: L.board.sz + 20, h: L.board.sz + 20 }, ctrl: { x: L.ctrl.x - 6, y: L.ctrl.y - 6, w: L.ctrl.w + 12, h: L.ctrl.h + 12 } };
        c.save();
        for (const k of ['board', 'ctrl']) {
          const rr = rects[k], on = k === g;
          c.setLineDash(on ? [10, 6] : [5, 7]); c.lineWidth = on ? 3 : 1.5;
          c.strokeStyle = on ? '#fde047' : 'rgba(255, 232, 184, 0.5)';
          c.beginPath(); c.roundRect(rr.x, rr.y, rr.w, rr.h, 14); c.stroke();
          if (on) { c.fillStyle = 'rgba(253, 224, 71, 0.08)'; c.fill(); }
        }
        c.restore();
      }
      (function wireUtEdit() {
        document.querySelectorAll('#ut-edit .ut-edit-seg button').forEach(b => b.addEventListener('click', () => {
          sound.unlock(); sound.playUiTap();
          const eng = V14_ENGINES.ulartangga; if (!eng) return;
          eng.st.editGroup = b.dataset.g; utEditSync(eng);
        }));
        document.getElementById('ut-edit-scale').addEventListener('input', (e) => {
          const eng = V14_ENGINES.ulartangga; if (!eng) return;
          const o = utEditCfg(eng), g = eng.st.editGroup || 'board';
          o[g].s = Number(e.target.value) / 100;
        });
        document.getElementById('ut-edit-reset').addEventListener('click', () => {
          sound.unlock(); sound.playUiTap();
          const eng = V14_ENGINES.ulartangga; if (!eng) return;
          const L = eng.layout(); if (settings.utLayout) delete settings.utLayout[L.ori];
          utEditSync(eng);
        });
        document.getElementById('ut-edit-done').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); utEditClose(); });
        document.getElementById('btn-pause-layout').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); utEditOpen(); });
      })();

      // ---- 41. SOS BUKU TULIS (Notebook S-O-S Grid Strategy!) ----
      v14Register({
        id: 'sos', p: 'so', title: 'SOS Buku Tulis', salt: 13,
        skins: v14MakeSkins([['Pulpen Biru','Blue Pen'],['Spidol Merah','Red Marker'],['Pulpen Hijau','Green Ink'],['Pulpen Ungu','Violet Ink'],['Tinta Emas','Gold Ink']],
          [['#2563eb','#1e3a8a'],['#dc2626','#7f1d1d'],['#16a34a','#14532d'],['#7c3aed','#4c1d95'],['#d97706','#78350f']]),
        chapters: v14MakeChaps([
          ['Kotak 4×4–5×5', '4×4–5×5 Grid'],
          ['Kotak 6×6', '6×6 Grid'],
          ['Kotak 7×7', '7×7 Grid'],
          ['Kotak 8×8', '8×8 Grid'],
          ['Master SOS 9×9', '9×9 Master Grid']
        ]),
        buildSpec: (lvl) => {
          const n = lvl <= 5 ? 4 : (lvl <= 10 ? 5 : (lvl <= 20 ? 6 : (lvl <= 30 ? 7 : (lvl <= 40 ? 8 : 9))));
          const timeSec = Math.max(55, Math.round(28 + (n * n) * 2.15 - (lvl - 1) * 0.30));
          return { level: lvl, n, aiSkill: Math.min(0.95, 0.28 + (lvl - 1) * 0.014), timeSec };
        },
        buildEndlessSpec: () => ({ level: 1, n: 4, aiSkill: 0.45 }),
        gridRect() {
          const v = this.v, sb = gnSafeBounds('view-sos', { minTop: 96, minBot: 92 });
          const availH = Math.max(200, v.h - sb.top - sb.bot - 22);
          const sz = Math.min(v.w - 32, availH, 380);
          return { x: (v.w - sz) * 0.5, y: sb.top + 12 + Math.max(0, (availH - sz) * 0.42), sz };
        },
        initMatch() {
          const st = this.st, n = st.spec.n;
          if (st.botTimerId) { clearTimeout(st.botTimerId); st.botTimerId = null; }
          st.grid = Array.from({ length: n }, () => Array(n).fill(''));
          st.ink = Array.from({ length: n }, () => Array(n).fill(null));
          st.lines = []; st.pScore = 0; st.bScore = 0; st.letter = 'S'; st.turn = 0; st._coachDemo = false; st._coachDemoT0 = 0; if (!st._keepStreak) st.streak = 0; st._keepStreak = false;
          st.timeSec = (st.mode === 'level' || st.mode === 'daily') ? (st.spec.timeSec || 100) : 0;
          st.timeLeft = st.timeSec;
          st.lastWholeSec = Math.ceil(st.timeLeft);
          if (st.timeSec > 0) gnTimerShow(st.timeLeft, 15); else gnTimerHide();
          this.syncLetterBtns();
          v14Hud('sos', '0', '0');
          const _soNames = (Array.isArray(window._soPartyNames) && window._soPartyNames.length >= 2) ? window._soPartyNames : ['Pemain 1', 'Pemain 2'];
          const l1 = document.getElementById('so-lbl-s1'), l2 = document.getElementById('so-lbl-s2');
          if (st.mode === 'pvp') {
            if (l1) l1.textContent = (_soNames[0] || 'P1').slice(0, 10);
            if (l2) l2.textContent = (_soNames[1] || 'P2').slice(0, 10);
          } else {
            if (l1) l1.textContent = settings.lang === 'en' ? 'You' : 'Kamu';
            if (l2) l2.textContent = 'Bot';
          }
          const hudTag = document.getElementById('so-hud-tag');
          if (hudTag) {
            if (st.mode === 'pvp') hudTag.textContent = `${(_soNames[0] || 'P1').slice(0, 9).toUpperCase()} • ${n}×${n}`;
            else if (st.mode === 'endless') hudTag.textContent = `STREAK ${st.streak || 0} • ${n}×${n}`;
            else if (st.mode === 'daily') hudTag.textContent = `${settings.lang === 'en' ? 'DAILY' : 'HARIAN'} • ${n}×${n}`;
            else hudTag.textContent = `LVL ${st.level} • ${n}×${n}`;
          }
        },
        syncLetterBtns() {
          document.getElementById('btn-so-left').classList.toggle('so-active', this.st.letter === 'S');
          document.getElementById('btn-so-right').classList.toggle('so-active', this.st.letter === 'O');
        },
        syncEndLabels(l1, l2) {
          const e1 = document.getElementById('so-end-lbl-1');
          const e2 = document.getElementById('so-end-lbl-2');
          if (e1) e1.textContent = l1;
          if (e2) e2.textContent = l2;
        },
        countNewSOS(r, c, ch, grid) {
          const n = grid.length, dirs = [[0,1],[1,0],[1,1],[1,-1]], found = [];
          const at = (rr, cc) => (rr>=0 && rr<n && cc>=0 && cc<n) ? grid[rr][cc] : '';
          for (const [dr, dc] of dirs) {
            if (ch === 'O') {
              if (at(r-dr, c-dc) === 'S' && at(r+dr, c+dc) === 'S') found.push([r-dr, c-dc, r+dr, c+dc]);
            } else {
              if (at(r+dr, c+dc) === 'O' && at(r+2*dr, c+2*dc) === 'S') found.push([r, c, r+2*dr, c+2*dc]);
              if (at(r-dr, c-dc) === 'O' && at(r-2*dr, c-2*dc) === 'S') found.push([r, c, r-2*dr, c-2*dc]);
            }
          }
          return found;
        },
        place(r, c, ch, isBot) {
          const st = this.st, n = st.spec.n;
          if (st.grid[r][c]) return false;
          st.grid[r][c] = ch;
          const news = this.countNewSOS(r, c, ch, st.grid);
          const col = isBot ? '#c81e1e' : v14GetSkin('sos').col;
          const now = performance.now() / 1000;
          if (!st.ink) st.ink = Array.from({ length: n }, () => Array(n).fill(null));
          st.ink[r][c] = { t0: now, col, seed: Math.random() * 1000 };
          news.forEach((ln, i) => st.lines.push({ r1: ln[0], c1: ln[1], r2: ln[2], c2: ln[3], col, t0: now + 0.3 + i * 0.22, seed: Math.random() * 1000 }));
          sound.playPenScratch(ch === 'S' ? 0.26 : 0.22, ch === 'S' ? 1 : 0.85);
          if (!isBot) doVibrate(4);
          if (news.length > 0) {
            if (isBot) st.bScore += news.length; else st.pScore += news.length;
            setTimeout(() => { sound.playPenScratch(0.3, 1.25); sound.playCollect(news.length); }, 300);
            doVibrate([12, 20, 16]);
          }
          v14Hud('sos', st.pScore, st.bScore, false, !isBot && news.length > 0);
          const full = st.grid.every(row => row.every(v => v !== ''));
          if (full) {
            if (st.mode === 'pvp') {
              const _soN = (Array.isArray(window._soPartyNames) && window._soPartyNames.length >= 2) ? window._soPartyNames : ['Pemain 1', 'Pemain 2'];
              const p1N = _soN[0] || 'Pemain 1', p2N = _soN[1] || 'Pemain 2';
              const _enSo = settings.lang === 'en'; const ttl = st.pScore > st.bScore ? `${p1N.toUpperCase()} ${_enSo ? 'WINS!' : 'MENANG!'}` : (st.bScore > st.pScore ? `${p2N.toUpperCase()} ${_enSo ? 'WINS!' : 'MENANG!'}` : (_enSo ? 'DRAW!' : 'SERI!'));
              this.syncEndLabels(p1N.slice(0, 10), p2N.slice(0, 10));
              v14FinishMatch('sos', true, 3, st.pScore, st.bScore, 0, ttl, '', _enSo ? `Final SOS Score: ${p1N} (${st.pScore}) vs ${p2N} (${st.bScore})` : `Skor SOS Akhir: ${p1N} (${st.pScore}) vs ${p2N} (${st.bScore})`);
              return true;
            }
            const isDraw = st.pScore === st.bScore;
            const win = st.pScore > st.bScore;
            const closePass = !win && (isDraw || (st.mode === 'level' && st.pScore >= st.bScore - 1));
            if (st.mode === 'endless' && (win || isDraw)) {
              const finalP = st.pScore, finalB = st.bScore;
              if (win) st.streak += 1;
              st._keepStreak = true;
              const nextN = Math.min(9, 4 + st.streak);
              st.spec = { level: st.streak + 1, n: nextN, aiSkill: Math.min(0.92, 0.45 + st.streak * 0.08) };
              this.initMatch();
              showToast(isDraw ? `Seri (${finalP}:${finalB})! Lanjut papan ${nextN}×${nextN}!` : `Menang #${st.streak}! Kotak naik jadi ${nextN}×${nextN}!`, 1700);
              return true;
            }
            const stars = win ? (st.pScore - st.bScore >= 4 ? 3 : 2) : (closePass ? 1 : 0);
            const winTtl = isDraw ? 'SERI! LULUS' : (closePass ? 'TIPIS! LULUS' : 'MENANG SOS!');
            const subMsg = isDraw
              ? (settings.lang === 'en' ? `Tied score (${st.pScore} vs ${st.bScore})! Level cleared 1!` : `Skor seri (${st.pScore} vs ${st.bScore})! Level tetap lulus 1!`)
              : (closePass ? (settings.lang === 'en' ? 'Lost by just 1 point! Level cleared, retry for more stars!' : 'Cuma kalah 1 poin! Level tetap lulus, coba lagi buat bintang lebih!')
              : (win ? (settings.lang === 'en' ? 'Notebook champ! You scored more SOS lines!' : 'Jagoan buku tulis! Coretan SOS kamu lebih banyak!') : (settings.lang === 'en' ? 'Bot leads this round! Careful not to set up O traps!' : 'Bot unggul kali ini! Hati-hati jangan memancing huruf O!')));
            if (st.mode === 'endless') this.syncEndLabels('Streak', 'Best');
            else this.syncEndLabels(settings.lang === 'en' ? 'You' : 'Kamu', 'Bot');
            v14FinishMatch('sos', win || closePass, stars, st.pScore, st.bScore, st.streak, winTtl, 'BOT UNGGUL!', subMsg);
            return true;
          }
          if (news.length === 0) st.turn = isBot ? 0 : 1;
          if (st.mode === 'pvp') {
            const _soN = (Array.isArray(window._soPartyNames) && window._soPartyNames.length >= 2) ? window._soPartyNames : ['Pemain 1', 'Pemain 2'];
            const curN = ((st.turn === 0 ? _soN[0] : _soN[1]) || (st.turn === 0 ? 'P1' : 'P2')).slice(0, 9).toUpperCase();
            document.getElementById('so-hud-tag').textContent = `${curN} • ${n}×${n}`;
          } else {
            if (st.botTimerId) { clearTimeout(st.botTimerId); st.botTimerId = null; }
            const gId = st.matchGen;
            if (st.turn === 1) {
              st.botTimerId = setTimeout(() => {
                st.botTimerId = null;
                if (st.matchGen === gId && activeView === 'sos' && st.phase === 'playing') this.botTurn();
              }, 340);
            }
          }
          return true;
        },
        onResume() {
          const st = this.st;
          if (st.botTimerId) { clearTimeout(st.botTimerId); st.botTimerId = null; }
          if (st.mode !== 'pvp' && st.turn === 1 && st.phase === 'playing') {
            const gId = st.matchGen;
            st.botTimerId = setTimeout(() => {
              st.botTimerId = null;
              if (st.matchGen === gId && activeView === 'sos' && st.phase === 'playing') this.botTurn();
            }, 220);
          }
        },
        botTurn() {
          const st = this.st, n = st.spec.n;
          if (st.phase !== 'playing' || st.turn !== 1) return;
          const empties = [];
          for (let r=0; r<n; r++) for (let c=0; c<n; c++) if (!st.grid[r][c]) empties.push([r,c]);
          if (!empties.length) return;
          // Look for immediate scoring move!
          for (const [r, c] of empties) {
            for (const ch of ['S','O']) {
              st.grid[r][c] = ch; const sc = this.countNewSOS(r, c, ch, st.grid).length; st.grid[r][c] = '';
              if (sc > 0 && Math.random() < st.spec.aiSkill + 0.25) { this.place(r, c, ch, true); return; }
            }
          }
          const [rr, cc] = empties[Math.floor(Math.random() * empties.length)];
          this.place(rr, cc, Math.random() < 0.52 ? 'S' : 'O', true);
        },
        bindInputs() {
          document.getElementById('btn-so-left').addEventListener('pointerdown', (e) => { e.preventDefault(); sound.unlock(); this.st.letter = 'S'; this.syncLetterBtns(); });
          document.getElementById('btn-so-right').addEventListener('pointerdown', (e) => { e.preventDefault(); sound.unlock(); this.st.letter = 'O'; this.syncLetterBtns(); });
          this.canvas.addEventListener('pointerdown', (e) => {
            if (activeView !== 'sos' || this.st.phase !== 'playing') return;
            if (this.st.mode !== 'pvp' && this.st.turn !== 0) return;
            e.preventDefault(); sound.unlock();
            const rect = this.canvas.getBoundingClientRect(), x = e.clientX - rect.left, y = e.clientY - rect.top;
            const g = this.gridRect(), cw = g.sz / this.st.spec.n;
            const col = Math.floor((x - g.x) / cw), row = Math.floor((y - g.y) / cw);
            if (row >= 0 && row < this.st.spec.n && col >= 0 && col < this.st.spec.n) this.place(row, col, this.st.letter, this.st.mode === 'pvp' && this.st.turn === 1);
          });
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
              st.timeLeft = 0; st.matchGen = (st.matchGen || 0) + 1;
              gnTimerHide();
              const diff = st.pScore - st.bScore;
              const win = st.pScore > st.bScore;
              const closePass = !win && st.mode === 'level' && st.pScore >= 1 && st.pScore >= st.bScore - 1;
              const stars = win ? (diff >= 4 ? 3 : (diff >= 2 ? 2 : 1)) : (closePass ? 1 : 0);
              this.syncEndLabels(settings.lang === 'en' ? 'You' : 'Kamu', 'Bot');
              v14FinishMatch('sos', win || closePass, stars, st.pScore, st.bScore, st.streak,
                closePass ? 'WAKTU HABIS • TIPIS!' : 'WAKTU HABIS! MENANG!',
                'WAKTU HABIS!',
                win ? `Skor SOS kamu (${st.pScore}) unggul atas Bot (${st.bScore})!`
                    : (closePass ? `Skor ketat (${st.pScore} vs ${st.bScore})! Level tetap lulus 1!` : `Skor akhir ${st.pScore} vs Bot ${st.bScore}. Susun SOS lebih cepat!`));
              return;
            }
          }
        },
        render() {
          const c = this.ctx, v = this.v, st = this.st, g = this.gridRect(), n = st.spec.n, cw = g.sz / n;
          c.setTransform(v.dpr, 0, 0, v.dpr, 0, 0);
          const soBgId = typeof gnGetActiveBgId === 'function' ? gnGetActiveBgId('sos') : 'tikar';
          if (window.GN_NB && window.GN_NB.drawCover(c, 'sos_bg', v.w, v.h, 1)) {
            // Nano Banana 90s buku tulis notebook
          } else if (typeof gnDrawIndonesianBg === 'function') {
            gnDrawIndonesianBg(c, v.w, v.h, soBgId, st.time);
          } else {
            c.fillStyle = '#4a3d31'; c.fillRect(0, 0, v.w, v.h);
          }

          // Authentic Indonesian "Buku Tulis Kotak" Notebook Sheet on Table
          const padL = 22, padR = 12, padY = 14;
          const sheetX = g.x - padL, sheetY = g.y - padY, sheetW = g.sz + padL + padR, sheetH = g.sz + padY * 2;
          c.save();
          c.fillStyle = 'rgba(18, 10, 4, 0.42)';
          c.beginPath(); c.roundRect(sheetX + 4, sheetY + 7, sheetW, sheetH, 10); c.fill();
          c.fillStyle = '#e6dcc5';
          c.beginPath(); c.roundRect(sheetX + 2, sheetY + 3, sheetW, sheetH, 10); c.fill();
          c.fillStyle = '#fcf7ea';
          c.beginPath(); c.roundRect(sheetX, sheetY, sheetW, sheetH, 10); c.fill();
          c.strokeStyle = 'rgba(120, 94, 62, 0.35)'; c.lineWidth = 1.4; c.stroke();

          // Red vertical margin line & punched binder holes on the left edge
          c.strokeStyle = 'rgba(220, 38, 38, 0.42)'; c.lineWidth = 1.6;
          c.beginPath(); c.moveTo(g.x - 7, sheetY + 4); c.lineTo(g.x - 7, sheetY + sheetH - 4); c.stroke();
          [0.2, 0.5, 0.8].forEach(frac => {
            const hy = sheetY + sheetH * frac;
            c.fillStyle = 'rgba(42, 26, 12, 0.55)';
            c.beginPath(); c.arc(sheetX + 8.5, hy, 3.6, 0, Math.PI * 2); c.fill();
            c.strokeStyle = 'rgba(255, 255, 255, 0.55)'; c.lineWidth = 1; c.stroke();
          });
          c.restore();

          c.strokeStyle = 'rgba(59, 130, 246, 0.45)'; c.lineWidth = 1.6;
          for (let i = 0; i <= n; i++) {
            c.beginPath(); c.moveTo(g.x + i*cw, g.y); c.lineTo(g.x + i*cw, g.y + g.sz); c.stroke();
            c.beginPath(); c.moveTo(g.x, g.y + i*cw); c.lineTo(g.x + g.sz, g.y + i*cw); c.stroke();
          }
          // v37: letters are written with a pen stroke and strikes are drawn by hand, both animated.
          const now = performance.now() / 1000;
          const ease = (t) => t < 0 ? 0 : t > 1 ? 1 : 1 - Math.pow(1 - t, 2.2);
          c.lineCap = 'round'; c.lineJoin = 'round';
          for (let r = 0; r < n; r++) for (let col = 0; col < n; col++) {
            const ch = st.grid[r][col]; if (!ch) continue;
            const ink = (st.ink && st.ink[r][col]) || { t0: 0, col: '#1e293b', seed: r * 7 + col };
            const pts = sosLetterPts(ch, ink.seed);
            const p = ease((now - ink.t0) / (ch === 'S' ? 0.3 : 0.26));
            sosDrawStroke(c, pts, p, g.x + (col + 0.5) * cw, g.y + (r + 0.5) * cw, cw, ink.col, Math.max(2.2, cw * 0.075));
          }
          for (const ln of st.lines) {
            const t0 = ln.t0 || 0, p = ease((now - t0) / 0.34);
            if (p <= 0) continue;
            const x1 = g.x + (ln.c1 + 0.5) * cw, y1 = g.y + (ln.r1 + 0.5) * cw, x2 = g.x + (ln.c2 + 0.5) * cw, y2 = g.y + (ln.r2 + 0.5) * cw;
            const L = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / L, uy = (y2 - y1) / L;
            const ext = cw * 0.34, sx = x1 - ux * ext, sy = y1 - uy * ext, ex = x2 + ux * ext, ey = y2 + uy * ext;
            const rnd = sosRand(ln.seed || 1), bow = (rnd() - 0.5) * cw * 0.22, tilt = (rnd() - 0.5) * cw * 0.08;
            const mx = (sx + ex) / 2 - uy * bow, my = (sy + ey) / 2 + ux * bow;
            const pts = [];
            for (let i = 0; i <= 24; i++) {
              const t = i / 24, a = (1 - t) * (1 - t), b = 2 * (1 - t) * t, d = t * t;
              pts.push([a * sx + b * mx + d * ex - uy * tilt * t, a * sy + b * my + d * ey + ux * tilt * t]);
            }
            const k = Math.max(1, Math.floor(p * 24));
            c.save();
            c.globalAlpha = 0.9; c.strokeStyle = ln.col; c.lineWidth = Math.max(3, cw * 0.085);
            c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
            for (let i = 1; i <= k; i++) c.lineTo(pts[i][0], pts[i][1]);
            c.stroke();
            c.globalAlpha = 0.25; c.lineWidth = Math.max(5, cw * 0.17); c.stroke();
            c.restore();
          }

          // V162: Interactive SOS Coach Showcase ('cell' highlights exact empty square; 'sos' animates crossed-out S-O-S!)
          if (st._coachDemo === 'cell') {
            const cellPt = soPickEmptyCell(this);
            if (cellPt) {
              const pulse = 0.5 + 0.5 * Math.sin(performance.now() * 0.006);
              const px = g.x + cellPt.c * cw, py = g.y + cellPt.r * cw;
              c.save();
              c.fillStyle = `rgba(37, 99, 235, ${0.08 + pulse * 0.08})`;
              c.fillRect(px + 2, py + 2, cw - 4, cw - 4);
              c.strokeStyle = `rgba(37, 99, 235, ${0.48 + pulse * 0.35})`;
              c.lineWidth = 2.4;
              c.setLineDash([5, 4]);
              c.strokeRect(px + 4, py + 4, cw - 8, cw - 8);
              c.restore();
            }
          } else if (st._coachDemo === 'sos') {
            const demo = soDemoLayout(this);
            if (demo) {
              const elapsed = ((performance.now() - (st._coachDemoT0 || 0)) / 1000) % 3.0;
              const inkCol = (v14GetSkin('sos') && v14GetSkin('sos').col) || '#2563eb';
              const lw = Math.max(2.6, cw * 0.082);
              const r = demo.r, c0 = demo.c0;
              const rx = g.x + c0 * cw, ry = g.y + r * cw;

              // Subtle highlight box behind the 3 S-O-S squares
              c.save();
              c.fillStyle = 'rgba(254, 240, 138, 0.42)';
              c.fillRect(rx + 2, ry + 2, cw * 3 - 4, cw - 4);
              c.restore();

              // Draw S (already written), O (already written), and final S (animated pen stroke)
              const pS1 = 1;
              const pO  = 1;
              const pS2 = ease(Math.min(1, elapsed / 0.52));
              const letters = [['S', c0, 11, pS1], ['O', c0 + 1, 23, pO], ['S', c0 + 2, 37, pS2]];
              c.lineCap = 'round'; c.lineJoin = 'round';
              for (const [ch, colIdx, seed, prog] of letters) {
                if (prog <= 0) continue;
                const pts = sosLetterPts(ch, seed);
                sosDrawStroke(c, pts, prog, g.x + (colIdx + 0.5) * cw, g.y + (r + 0.5) * cw, cw, inkCol, lw);
              }

              // Animated hand-drawn strike-through line slashing across S-O-S!
              if (elapsed >= 0.54) {
                const pLine = ease((elapsed - 0.54) / 0.44);
                const x1 = g.x + (c0 + 0.5) * cw, y1 = g.y + (r + 0.5) * cw;
                const x2 = g.x + (c0 + 2.5) * cw, y2 = y1;
                const ext = cw * 0.36;
                const sx = x1 - ext, sy = y1, ex = x2 + ext, ey = y2;
                const mx = (sx + ex) * 0.5, my = sy - cw * 0.06;
                const lpts = [];
                for (let i = 0; i <= 24; i++) {
                  const t = i / 24, a = (1 - t) * (1 - t), b = 2 * (1 - t) * t, d = t * t;
                  lpts.push([a * sx + b * mx + d * ex, a * sy + b * my + d * ey]);
                }
                const k = Math.max(1, Math.floor(pLine * 24));
                c.save();
                c.lineCap = 'round'; c.lineJoin = 'round';
                c.globalAlpha = 0.94;
                c.strokeStyle = '#dc2626';
                c.lineWidth = Math.max(3.6, cw * 0.095);
                c.beginPath();
                c.moveTo(lpts[0][0], lpts[0][1]);
                for (let i = 1; i <= k; i++) c.lineTo(lpts[i][0], lpts[i][1]);
                c.stroke();
                c.globalAlpha = 0.24;
                c.lineWidth = Math.max(6.5, cw * 0.19);
                c.stroke();
                c.restore();

                // "+1 SOS!" badge right above the crossed-out word
                if (elapsed >= 0.92 && elapsed < 2.75) {
                  const popP = Math.min(1, (elapsed - 0.92) / 0.18);
                  const sc = 0.8 + 0.2 * popP;
                  const bx = g.x + (c0 + 1.5) * cw;
                  const by = ry - Math.max(13, cw * 0.22);
                  const tagTxt = (typeof settings !== 'undefined' && settings.lang === 'en') ? '+1 SOS! GO AGAIN' : '+1 SOS! JALAN LAGI';
                  const fz = Math.max(10, Math.min(13, Math.floor(cw * 0.22)));
                  c.save();
                  c.translate(bx, by);
                  c.scale(sc, sc);
                  c.font = `900 ${fz}px GNWMarks,"Zen Maru Gothic", sans-serif`;
                  c.textAlign = 'center';
                  c.textBaseline = 'middle';
                  const tw = c.measureText(tagTxt).width + 18;
                  const th = fz + 10;
                  c.fillStyle = '#dc2626';
                  c.strokeStyle = '#fffaf0';
                  c.lineWidth = 2;
                  c.beginPath();
                  c.roundRect(-tw * 0.5, -th * 0.5, tw, th, 999);
                  c.fill();
                  c.stroke();
                  c.fillStyle = '#fffaf0';
                  c.fillText(tagTxt, 0, 0.5);
                  c.restore();
                }
              }
            }
          }
        }
      });

      function soPickEmptyCell(eng) {
        if (!eng || !eng.st || !eng.st.spec) return null;
        const n = eng.st.spec.n || 4;
        const prefR = Math.min(n - 1, Math.max(1, Math.floor(n * 0.55)));
        const prefC = Math.max(0, Math.floor(n / 2) - 1);
        const grid = eng.st.grid;
        if (!grid || !grid[prefR] || !grid[prefR][prefC]) return { r: prefR, c: prefC };
        let best = null, bestD = 999;
        for (let r = 0; r < n; r++) {
          for (let c = 0; c < n; c++) {
            if (!grid[r][c]) {
              const d = Math.hypot(r - prefR, c - prefC);
              if (d < bestD) { bestD = d; best = { r, c }; }
            }
          }
        }
        return best || { r: prefR, c: prefC };
      }

      function soDemoLayout(eng) {
        if (!eng || !eng.st || !eng.st.spec) return null;
        const n = eng.st.spec.n || 4;
        const r = Math.min(n - 1, Math.max(1, Math.floor(n * 0.55)));
        const c0 = Math.max(0, Math.floor((n - 3) / 2));
        return { r, c0, n };
      }

      window.soPrepareCoachShowcase = function(mode) {
        const eng = V14_ENGINES && V14_ENGINES.sos;
        if (!eng || !eng.st) return;
        eng.st._coachDemo = mode || false;
        if (mode) eng.st._coachDemoT0 = performance.now();
        try { eng.render(); } catch (_) {}
      };

      window.soGetCoachBox = function(zone) {
        const eng = V14_ENGINES && V14_ENGINES.sos;
        if (!eng || !eng.st || !eng.st.spec) return null;
        const g = eng.gridRect();
        const n = eng.st.spec.n || 4;
        const cw = g.sz / n;
        if (zone === 'emptyCell') {
          const pt = soPickEmptyCell(eng);
          if (!pt) return null;
          const cx = g.x + (pt.c + 0.5) * cw;
          const cy = g.y + (pt.r + 0.5) * cw;
          const boxSz = Math.max(cw * 1.18, 68);
          return { left: cx - boxSz * 0.5, top: cy - boxSz * 0.5, width: boxSz, height: boxSz, cx, cy, radius: 14 };
        }
        if (zone === 'sosLine') {
          const d = soDemoLayout(eng);
          if (!d) return null;
          const padX = Math.max(12, cw * 0.16);
          const padTop = Math.max(30, cw * 0.44);
          const padBot = Math.max(12, cw * 0.16);
          const left = g.x + d.c0 * cw - padX;
          const top = g.y + d.r * cw - padTop;
          const width = cw * 3 + padX * 2;
          const height = cw + padTop + padBot;
          return { left, top, width, height, cx: left + width * 0.5, cy: g.y + (d.r + 0.5) * cw, radius: 16 };
        }
        return null;
      };

            Object.assign(window, { utEditDown, utEditMove, utEditUp, utEditDraw });
      if (window._gnMarkGameReady) window._gnMarkGameReady('sos');
})();

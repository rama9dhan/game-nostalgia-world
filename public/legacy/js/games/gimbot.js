(() => {
  'use strict';
// ---- 7. GIMBOT 9999 (AUTHENTIC BRICK GAME TETRIS LCD) ----
      v14Register({
        id: 'gimbot', p: 'gm', title: 'Gimbot', salt: 7,
        skins: [
          { id: 's0', nameId: 'Biru Klasik 90-an', nameEn: 'Classic Polaroid Blue', cost: 0, bonus: 1.0,
            hi: '#6888b6', col: '#466ea5', acc: '#2e4b74', bezel: '#232e3b', lbl: 'rgba(246, 250, 255, 0.94)',
            dotBg: 'radial-gradient(circle at 32% 30%, #a5c4eb, #466ea5 56%, #243b5e 100%)' },
          { id: 's1', nameId: 'Abu-Abu Retro', nameEn: 'Retro Grey', cost: 0, bonus: 1.04,
            hi: '#748396', col: '#526072', acc: '#333e4d', bezel: '#1b222c', lbl: 'rgba(246, 249, 252, 0.94)',
            dotBg: 'radial-gradient(circle at 32% 30%, #cbd5e1, #526072 56%, #1e293b 100%)' },
          { id: 's2', nameId: 'Kuning Cerah', nameEn: 'Sunny Yellow', cost: 3, bonus: 1.08,
            hi: '#f2c230', col: '#d69c0a', acc: '#946605', bezel: '#2b2214', lbl: 'rgba(255, 252, 238, 0.96)',
            dotBg: 'radial-gradient(circle at 32% 30%, #fef08a, #d69c0a 56%, #854d0e 100%)' },
          { id: 's5', nameId: 'Hijau Mint 90-an', nameEn: '90s Mint Green', cost: 4, bonus: 1.10,
            hi: '#3eb08b', col: '#228465', acc: '#145440', bezel: '#132821', lbl: 'rgba(240, 255, 248, 0.95)',
            dotBg: 'radial-gradient(circle at 32% 30%, #a7f3d0, #228465 56%, #114534 100%)' },
          { id: 's3', nameId: 'Merah Famicom', nameEn: 'Famicom Red', cost: 5, bonus: 1.13,
            hi: '#df3f4f', col: '#b81d2c', acc: '#7a111c', bezel: '#261216', lbl: 'rgba(255, 244, 244, 0.95)',
            dotBg: 'radial-gradient(circle at 32% 30%, #fca5a5, #b81d2c 56%, #6b0f18 100%)' },
          { id: 's6', nameId: 'Ungu Atomic', nameEn: 'Atomic Purple', cost: 6, bonus: 1.16,
            hi: '#8e63f6', col: '#6b32d9', acc: '#441b92', bezel: '#1e1333', lbl: 'rgba(248, 244, 255, 0.95)',
            dotBg: 'radial-gradient(circle at 32% 30%, #ddd6fe, #6b32d9 56%, #3b1380 100%)' },
          { id: 's7', nameId: 'Hitam Karbon', nameEn: 'Carbon Black', cost: 7, bonus: 1.18,
            hi: '#454f5e', col: '#282f3a', acc: '#13171e', bezel: '#0a0d12', lbl: 'rgba(241, 245, 249, 0.94)',
            dotBg: 'radial-gradient(circle at 32% 30%, #94a3b8, #282f3a 56%, #090c10 100%)' },
          { id: 's4', nameId: 'Edisi Emas 9999', nameEn: 'Gold 9999', cost: 8, bonus: 1.20,
            hi: '#efc036', col: '#c4860a', acc: '#7c4e05', bezel: '#251a08', lbl: 'rgba(255, 250, 232, 0.96)',
            dotBg: 'radial-gradient(circle at 32% 30%, #fef3c7, #c4860a 56%, #78350f 100%)' }
        ],
        chapters: v14MakeChaps([['Speed 1–2 (Santai)','Speed 1–2'],['Speed 3–4 (Cepat)','Speed 3–4'],['Tumpukan Awal','Pre-Stack'],['Turbo LCD 9999','Turbo LCD'],['Master Tetris','Tetris Legend']]),
        buildSpec: (lvl) => ({
          level: lvl,
          goalLines: Math.min(24, 3 + Math.floor((lvl - 1) * 0.42)),
          brickSpd: 1.35 + (lvl - 1) * 0.115,
          garbageRows: lvl < 16 ? 0 : Math.min(6, 1 + Math.floor((lvl - 16) / 6))
        }),
        buildEndlessSpec: () => ({ level: 1, goalLines: 9999, brickSpd: 1.65, garbageRows: 0 }),
        SHAPES: [
          [[0,1],[1,1],[2,1],[3,1]], // I
          [[1,0],[2,0],[1,1],[2,1]], // O
          [[1,0],[0,1],[1,1],[2,1]], // T
          [[1,0],[2,0],[0,1],[1,1]], // S
          [[0,0],[1,0],[1,1],[2,1]], // Z
          [[0,0],[0,1],[1,1],[2,1]], // J
          [[2,0],[0,1],[1,1],[2,1]]  // L
        ],
        COLS: 10,
        ROWS: 20,
        applyShellSkin() {
          const sk = v14GetSkin('gimbot');
          const el = document.getElementById('view-gimbot');
          if (!el || !sk) return;
          el.style.setProperty('--rduo-body', sk.col);
          el.style.setProperty('--rduo-body-hi', sk.hi || sk.col);
          el.style.setProperty('--rduo-body-lo', sk.acc);
          el.style.setProperty('--rduo-bezel', sk.bezel || '#232e3b');
          if (sk.lbl) el.style.setProperty('--rduo-lbl', sk.lbl);
        },
        refillBag(st) {
          const bag = [0, 1, 2, 3, 4, 5, 6];
          for (let i = bag.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [bag[i], bag[j]] = [bag[j], bag[i]];
          }
          st.bag.push(...bag);
        },
        makePiece(type) {
          return {
            type,
            cells: this.SHAPES[type].map(([x, y]) => [x, y]),
            x: 3,
            y: 0
          };
        },
        collides(st, cells, ox, oy) {
          for (const [cx, cy] of cells) {
            const nx = ox + cx, ny = oy + cy;
            if (nx < 0 || nx >= this.COLS || ny >= this.ROWS) return true;
            if (ny >= 0 && st.board[ny][nx]) return true;
          }
          return false;
        },
        syncEndLabels(st) {
          const l1 = document.getElementById('gm-end-lbl-1');
          const l2 = document.getElementById('gm-end-lbl-2');
          const en = settings.lang === 'en';
          if (st.mode === 'endless') {
            if (l1) l1.textContent = en ? 'Score' : 'Skor';
            if (l2) l2.textContent = en ? 'Best' : 'Rekor';
          } else {
            if (l1) l1.textContent = en ? 'Lines' : 'Baris';
            if (l2) l2.textContent = en ? 'Score' : 'Skor';
          }
        },
        triggerGameOver(st) {
          sound.playTamiyaCrash(); gnShake(6, 0.18); doVibrate([24, 24, 24]);
          this.syncEndLabels(st);
          v14FinishMatch(
            'gimbot',
            st.mode === 'endless',
            0,
            `${st.lines} Baris`,
            st.score,
            st.score,
            'GAME OVER!',
            'BALOK PENUH!',
            settings.lang === 'en' ? `Your Brick Game Tetris score: ${st.score} pts (${st.lines} lines cleared)!` : `Skor Gimbot Tetris kamu: ${st.score} poin (${st.lines} baris hancur)!`,
            st.spec.goalLines > 0 ? (st.lines / st.spec.goalLines) : 0
          );
        },
        spawnNext(st) {
          if (st.bag.length < 3) this.refillBag(st);
          const type = st.nextType != null ? st.nextType : st.bag.shift();
          st.nextType = st.bag.shift();
          st.cur = this.makePiece(type);
          st.cur.y = -1;
          if (this.collides(st, st.cur.cells, st.cur.x, 0)) {
            st.cur.y = -1;
            if (this.collides(st, st.cur.cells, st.cur.x, -1)) {
              this.triggerGameOver(st);
              return false;
            }
          } else {
            st.cur.y = 0;
          }
          st.lockTimer = 0;
          st.lockResets = 0;
          return true;
        },
        initMatch() {
          const st = this.st;
          this.applyShellSkin();
          st.board = Array.from({ length: this.ROWS }, () => Array(this.COLS).fill(0));
          // Classic Brick Game pre-stack challenge on higher chapters
          const gRows = st.spec.garbageRows || 0;
          for (let r = this.ROWS - gRows; r < this.ROWS; r++) {
            const holes = 2 + Math.floor(Math.random() * 2);
            const holeSet = new Set();
            while (holeSet.size < holes) holeSet.add(Math.floor(Math.random() * this.COLS));
            for (let c = 0; c < this.COLS; c++) st.board[r][c] = holeSet.has(c) ? 0 : 1;
          }
          st.bag = [];
          st.nextType = null;
          st.lines = 0;
          st.score = 0;
          st.dropAcc = 0;
          st.softDrop = false;
          st.holdDir = 0;
          st.holdTimer = 0;
          st.lockTimer = 0;
          st.lockResets = 0;
          st.baseSpd = st.spec.brickSpd || 1.65;
          st.clearRows = [];
          st.clearTimer = 0;
          st.lastFlash = 0;
          st._coachDemo = false;
          st._coachDemoT0 = 0;
          this.spawnNext(st);
          this.syncHud();
        },
        syncHud(bump = false) {
          const st = this.st;
          const s1 = st.mode === 'endless' ? String(st.lines) : `${st.lines}/${st.spec.goalLines}`;
          const topFilled = st.board && st.board[3] && st.board[3].some(v => v);
          v14Hud('gimbot', s1, String(st.score), !!topFilled, bump);
        },
        movePiece(dx) {
          const st = this.st;
          if (activeView !== 'gimbot' || st.phase !== 'playing' || !st.cur || st.clearRows.length) return false;
          if (!this.collides(st, st.cur.cells, st.cur.x + dx, st.cur.y)) {
            st.cur.x += dx;
            if (st.lockTimer > 0 && (st.lockResets || 0) < 14) {
              st.lockTimer = Math.max(0, st.lockTimer - 0.12);
              st.lockResets = (st.lockResets || 0) + 1;
            }
            sound.playUiTap();
            return true;
          }
          return false;
        },
        rotatePiece() {
          const st = this.st;
          if (activeView !== 'gimbot' || st.phase !== 'playing' || !st.cur || st.clearRows.length) return;
          if (st.cur.type === 1) { sound.playUiTap(); return; } // O piece
          const size = st.cur.type === 0 ? 4 : 3;
          const rot = st.cur.cells.map(([cx, cy]) => [size - 1 - cy, cx]);
          const kicks = [[0, 0], [-1, 0], [1, 0], [-2, 0], [2, 0], [0, -1], [-1, -1], [1, -1], [0, -2]];
          for (const [kx, ky] of kicks) {
            if (!this.collides(st, rot, st.cur.x + kx, st.cur.y + ky)) {
              st.cur.cells = rot;
              st.cur.x += kx;
              st.cur.y += ky;
              if (st.lockTimer > 0 && (st.lockResets || 0) < 14) {
                st.lockTimer = Math.max(0, st.lockTimer - 0.12);
                st.lockResets = (st.lockResets || 0) + 1;
              }
              sound.playBeep(true);
              doVibrate(6);
              return;
            }
          }
        },
        hardDrop() {
          const st = this.st;
          if (activeView !== 'gimbot' || st.phase !== 'playing' || !st.cur || st.clearRows.length) return;
          let dist = 0;
          while (!this.collides(st, st.cur.cells, st.cur.x, st.cur.y + 1)) {
            st.cur.y += 1;
            dist += 1;
          }
          st.score += dist * 2;
          sound.playWoodClack(0.8);
          doVibrate(10);
          this.lockPiece();
        },
        lockPiece() {
          const st = this.st;
          if (!st.cur) return;
          let toppedOut = false;
          for (const [cx, cy] of st.cur.cells) {
            const nx = st.cur.x + cx, ny = st.cur.y + cy;
            if (ny < 0) {
              toppedOut = true;
            } else if (ny < this.ROWS && nx >= 0 && nx < this.COLS) {
              st.board[ny][nx] = 1;
            }
          }
          st.cur = null;
          if (toppedOut) {
            this.syncHud(false);
            this.triggerGameOver(st);
            return;
          }
          st.score += 10;
          const full = [];
          for (let r = 0; r < this.ROWS; r++) {
            if (st.board[r].every(v => v === 1)) full.push(r);
          }
          if (full.length > 0) {
            st.clearRows = full;
            st.clearTimer = 0.28;
            sound.playEnd(true);
            gnShake(full.length >= 4 ? 6 : 3, 0.12);
            doVibrate(full.length >= 4 ? [18, 20, 24] : 14);
            {
              const txt = full.length >= 4 ? 'TETRIS!!' : (full.length === 3 ? 'TRIPLE!!' : (full.length === 2 ? 'DOUBLE!' : 'BERSIH!'));
              gnClimax({ x: window.innerWidth * 0.5, y: window.innerHeight * 0.42, text: txt, color: full.length >= 4 ? '#fde047' : '#a7f3d0', hitStop: full.length >= 2 ? 0.062 : 0.044, shake: full.length >= 4 ? 7.5 : 4.2, ringR: full.length >= 4 ? 95 : 64, sparks: full.length >= 2 ? 16 : 10, size: full.length >= 4 ? 30 : 24 });
            }
          } else {
            sound.playWoodClack(0.5);
            this.syncHud(false);
            this.spawnNext(st);
          }
        },
        commitClearRows() {
          const st = this.st;
          const count = st.clearRows.length;
          const remaining = st.board.filter((_, idx) => !st.clearRows.includes(idx));
          while (remaining.length < this.ROWS) remaining.unshift(Array(this.COLS).fill(0));
          st.board = remaining;
          st.clearRows = [];
          st.lines += count;
          const ptsTable = [0, 100, 300, 500, 800];
          const skinMult = (v14GetSkin('gimbot')?.bonus) || 1;
          st.score += Math.round((ptsTable[count] || count * 200) * skinMult);
          this.syncHud(true);

          if (st.mode === 'endless') {
            // Gradually speed up every 8 lines cleared while preserving difficulty-scaled base speed
            const baseSpd = st.baseSpd || 1.65;
            st.spec.brickSpd = baseSpd + Math.floor(st.lines / 8) * (0.42 * (baseSpd / 1.65));
            this.spawnNext(st);
          } else if (st.lines >= st.spec.goalLines) {
            const topRowsUsed = st.board.findIndex(row => row.some(v => v === 1));
            const heightUsed = topRowsUsed === -1 ? 0 : (this.ROWS - topRowsUsed);
            const stars = heightUsed <= 7 ? 3 : (heightUsed <= 12 ? 2 : 1);
            this.syncEndLabels(st);
            v14FinishMatch(
              'gimbot',
              true,
              stars,
              `${st.lines}/${st.spec.goalLines}`,
              st.score,
              st.score,
              'STAGE CLEAR!',
              'GAME OVER',
              settings.lang === 'en' ? `Pure nostalgia! You cleared ${st.lines} Tetris LCD lines!` : `Nostalgia banget! ${st.lines} baris Tetris LCD sukses kamu beresin!`
            );
          } else {
            this.spawnNext(st);
          }
        },
        bindInputs() {
          const holdBtns = [];
          this._clearHolds = () => {
            this.st.holdDir = 0;
            this.st.holdTimer = 0;
            this.st.softDrop = false;
            holdBtns.forEach(b => b.classList.remove('pressed'));
          };
          const bindHold = (id, onDown, onUp) => {
            const el = document.getElementById(id); if (!el) return;
            holdBtns.push(el);
            el.addEventListener('pointerdown', (e) => {
              if (activeView !== 'gimbot' || this.st.phase !== 'playing') return;
              e.preventDefault(); sound.unlock(); el.classList.add('pressed'); onDown();
            });
            const off = () => { el.classList.remove('pressed'); if (onUp) onUp(); };
            el.addEventListener('pointerup', off);
            el.addEventListener('pointercancel', off);
            el.addEventListener('pointerleave', off);
          };
          bindHold('btn-gm-left', () => { this.st.holdDir = -1; this.st.holdTimer = 0.20; this.movePiece(-1); }, () => { if (this.st.holdDir === -1) this.st.holdDir = 0; });
          bindHold('btn-gm-right', () => { this.st.holdDir = 1; this.st.holdTimer = 0.20; this.movePiece(1); }, () => { if (this.st.holdDir === 1) this.st.holdDir = 0; });
          bindHold('btn-gm-down', () => { this.st.softDrop = true; sound.playUiTap(); }, () => { this.st.softDrop = false; });
          bindHold('btn-gm-up', () => { this.hardDrop(); }, null);
          bindHold('btn-gm-rotate', () => { this.rotatePiece(); }, null);
          window.addEventListener('blur', () => this._clearHolds());
          document.addEventListener('visibilitychange', () => { if (document.hidden) this._clearHolds(); });

          // Touch gesture directly on LCD screen: tap = rotate, horizontal swipe = move, swipe down = hard drop
          let tStart = null;
          this.canvas.addEventListener('pointerdown', (e) => {
            if (activeView !== 'gimbot' || this.st.phase !== 'playing') return;
            e.preventDefault(); sound.unlock();
            tStart = { x: e.clientX, y: e.clientY, moved: false };
          });
          this.canvas.addEventListener('pointermove', (e) => {
            if (!tStart || activeView !== 'gimbot' || this.st.phase !== 'playing') return;
            const dx = e.clientX - tStart.x, dy = e.clientY - tStart.y;
            if (Math.abs(dx) >= 26) {
              this.movePiece(dx > 0 ? 1 : -1);
              tStart.x = e.clientX;
              tStart.moved = true;
            } else if (dy >= 48 && Math.abs(dy) > Math.abs(dx) * 1.4) {
              this.hardDrop();
              tStart = null;
            }
          });
          this.canvas.addEventListener('pointerup', () => {
            if (tStart && !tStart.moved) this.rotatePiece();
            tStart = null;
          });
          this.canvas.addEventListener('pointercancel', () => { tStart = null; });

          window.addEventListener('keydown', (e) => {
            if (activeView !== 'gimbot' || this.st.phase !== 'playing') return;
            if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') { e.preventDefault(); this.movePiece(-1); }
            else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') { e.preventDefault(); this.movePiece(1); }
            else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') { e.preventDefault(); this.st.softDrop = true; }
            else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W' || e.key === 'x' || e.key === 'X') { e.preventDefault(); this.rotatePiece(); }
            else if (e.key === ' ') { e.preventDefault(); this.hardDrop(); }
          });
          window.addEventListener('keyup', (e) => {
            if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') this.st.softDrop = false;
          });
        },
        update(dt) {
          const st = this.st;
          if (st.phase !== 'playing') { if (this._clearHolds && (st.holdDir || st.softDrop)) this._clearHolds(); return; }
          st.time += dt;

          if (st.clearRows.length > 0) {
            st.clearTimer -= dt;
            if (st.clearTimer <= 0) this.commitClearRows();
            return;
          }

          if (st.holdDir !== 0) {
            st.holdTimer -= dt;
            if (st.holdTimer <= 0) {
              this.movePiece(st.holdDir);
              st.holdTimer = 0.068;
            }
          }

          if (!st.cur) return;
          const fallRate = st.softDrop ? Math.max(13, st.spec.brickSpd * 6) : st.spec.brickSpd;
          st.dropAcc += dt * fallRate;
          while (st.dropAcc >= 1) {
            st.dropAcc -= 1;
            if (!this.collides(st, st.cur.cells, st.cur.x, st.cur.y + 1)) {
              st.cur.y += 1;
              if (st.softDrop) st.score += 1;
              st.lockTimer = 0;
            } else {
              st.dropAcc = 0;
              break;
            }
          }

          if (this.collides(st, st.cur.cells, st.cur.x, st.cur.y + 1)) {
            st.lockTimer += dt;
            if (st.lockTimer >= 0.36) this.lockPiece();
          } else {
            st.lockTimer = 0;
          }
        },
        render() {
          const c = this.ctx, v = this.v, st = this.st;
          c.setTransform(v.dpr, 0, 0, v.dpr, 0, 0);

          const gmBgId = typeof gnGetActiveBgId === 'function' ? gnGetActiveBgId('gimbot') : 'arcade';
          const gmPal = gmBgId === 'pasarmalam'
            ? ['#b8a878', '#9e8d5e']
            : (gmBgId === 'warnet' ? ['#8cb2a4', '#74998b']
            : (gmBgId === 'joglo' ? ['#b3a686', '#968968']
            : (gmBgId === 'pantai' ? ['#96b8ad', '#7c9e93'] : ['#9db282', '#8ca271'])));
          const bgG = c.createLinearGradient(0, 0, 0, v.h);
          bgG.addColorStop(0, gmPal[0]);
          bgG.addColorStop(1, gmPal[1]);
          c.fillStyle = bgG;
          c.fillRect(0, 0, v.w, v.h);

          // Layout: 10x20 main Tetris matrix + right sidebar (4.6 cells wide)
          const sideCols = 4.8;
          const totalCols = this.COLS + sideCols;
          const cell = Math.max(8, Math.floor(Math.min((v.w - 22) / totalCols, (v.h - 16) / this.ROWS)));
          const boardW = this.COLS * cell;
          const boardH = this.ROWS * cell;
          const sideW = Math.floor(sideCols * cell);
          const totalW = boardW + 8 + sideW;
          const ox = Math.floor((v.w - totalW) * 0.5);
          const oy = Math.floor((v.h - boardH) * 0.5);
          this._boardBox = { ox, oy, boardW, boardH, cell, rows: this.ROWS, cols: this.COLS };

          // Main Matrix Border
          c.fillStyle = '#a4b989';
          c.fillRect(ox - 3, oy - 3, boardW + 6, boardH + 6);
          c.strokeStyle = '#202d16';
          c.lineWidth = 2.2;
          c.strokeRect(ox - 3, oy - 3, boardW + 6, boardH + 6);

          const drawBrick = (px, py, size, mode) => {
            // mode: 0=off, 1=solid on, 2=ghost
            const pad = Math.max(1.2, size * 0.11);
            const inner = Math.max(2.6, size * 0.27);
            if (mode === 0) {
              c.strokeStyle = 'rgba(26, 38, 18, 0.11)';
              c.lineWidth = 1.1;
              c.strokeRect(px + pad, py + pad, size - pad * 2, size - pad * 2);
              c.fillStyle = 'rgba(26, 38, 18, 0.065)';
              c.fillRect(px + inner, py + inner, size - inner * 2, size - inner * 2);
            } else if (mode === 2) {
              c.strokeStyle = 'rgba(26, 38, 18, 0.42)';
              c.lineWidth = 1.4;
              c.setLineDash([2.5, 2]);
              c.strokeRect(px + pad, py + pad, size - pad * 2, size - pad * 2);
              c.setLineDash([]);
            } else {
              c.strokeStyle = '#182410';
              c.lineWidth = Math.max(1.4, size * 0.11);
              c.strokeRect(px + pad, py + pad, size - pad * 2, size - pad * 2);
              c.fillStyle = '#182410';
              c.fillRect(px + inner, py + inner, size - inner * 2, size - inner * 2);
            }
          };

          if (st._coachDemo) {
            // Live animated LCD tutorial showcase: 4-brick bar drops into bottom gap, fills full row, blinks & clears!
            const elapsed = ((performance.now() - (st._coachDemoT0 || 0)) / 1000) % 2.85;
            const demoRows = Array.from({ length: this.ROWS }, () => Array(this.COLS).fill(0));
            const r19Base = [1, 1, 1, 0, 0, 0, 0, 1, 1, 1];
            const r18Base = [1, 1, 0, 0, 0, 0, 0, 0, 1, 1];
            const r17Base = [1, 0, 0, 0, 0, 0, 0, 0, 0, 1];
            let showFlashRow = false;
            let showDropPiece = false;
            let dropRow = 15;
            let clearLabel = false;

            if (elapsed < 1.15) {
              // Phase 1: Horizontal 4-cell I-piece drops cleanly toward the 4-cell bottom gap
              demoRows[19] = r19Base.slice();
              demoRows[18] = r18Base.slice();
              demoRows[17] = r17Base.slice();
              showDropPiece = true;
              dropRow = Math.min(18, 15 + Math.floor((elapsed / 1.15) * 4));
            } else if (elapsed < 2.15) {
              // Phase 2: Bottom row 10/10 FULL! Classic Brick Game rapid LCD blink
              demoRows[19] = Array(this.COLS).fill(1);
              demoRows[18] = r18Base.slice();
              demoRows[17] = r17Base.slice();
              showFlashRow = true;
              clearLabel = true;
            } else {
              // Phase 3: Full row cleared! Upper bricks drop down 1 row
              demoRows[19] = r18Base.slice();
              demoRows[18] = r17Base.slice();
            }

            const demoBlinkHide = showFlashRow && (Math.floor((elapsed - 1.15) * 14) % 2 === 1);
            for (let r = 0; r < this.ROWS; r++) {
              for (let col = 0; col < this.COLS; col++) {
                const on = demoRows[r][col] === 1 && !(r === 19 && demoBlinkHide);
                drawBrick(ox + col * cell, oy + r * cell, cell, on ? 1 : 0);
              }
            }
            if (showDropPiece) {
              // Dotted ghost preview inside the bottom gap (row 19, cols 3..6)
              for (let col = 3; col <= 6; col++) {
                drawBrick(ox + col * cell, oy + 19 * cell, cell, 2);
              }
              // Falling solid 4-brick I-bar
              for (let col = 3; col <= 6; col++) {
                drawBrick(ox + col * cell, oy + dropRow * cell, cell, 1);
              }
            }
            if (clearLabel) {
              const tagTxt = (typeof settings !== 'undefined' && settings.lang === 'en') ? 'LINE CLEAR!' : 'BARIS PENUH!';
              const fz = Math.max(9, Math.min(13, Math.floor(cell * 0.68)));
              c.save();
              c.font = `900 ${fz}px GNWMarks,monospace`;
              c.textAlign = 'center';
              c.textBaseline = 'middle';
              const bx = ox + boardW * 0.5;
              const by = oy + 16.0 * cell;
              const tw = c.measureText(tagTxt).width + 14;
              const th = fz + 8;
              c.fillStyle = '#182410';
              c.beginPath();
              c.roundRect(bx - tw * 0.5, by - th * 0.5, tw, th, 4);
              c.fill();
              c.fillStyle = '#c5d8a4';
              c.fillText(tagTxt, bx, by + 0.5);
              c.restore();
            }
          } else {
          const blinkHide = st.clearRows.length > 0 && Math.floor(st.clearTimer * 22) % 2 === 0;
          for (let r = 0; r < this.ROWS; r++) {
            const clearing = st.clearRows.includes(r);
            for (let col = 0; col < this.COLS; col++) {
              const on = st.board[r][col] === 1 && !(clearing && blinkHide);
              drawBrick(ox + col * cell, oy + r * cell, cell, on ? 1 : 0);
            }
          }

          // Ghost Landing Preview + Active Tetromino
          if (st.cur && st.clearRows.length === 0) {
            let gy = st.cur.y;
            while (!this.collides(st, st.cur.cells, st.cur.x, gy + 1)) gy += 1;
            if (gy > st.cur.y) {
              for (const [cx, cy] of st.cur.cells) {
                const gx = st.cur.x + cx, ry = gy + cy;
                if (ry >= 0 && ry < this.ROWS && gx >= 0 && gx < this.COLS) {
                  drawBrick(ox + gx * cell, oy + ry * cell, cell, 2);
                }
              }
            }
            for (const [cx, cy] of st.cur.cells) {
              const gx = st.cur.x + cx, ry = st.cur.y + cy;
              if (ry >= 0 && ry < this.ROWS && gx >= 0 && gx < this.COLS) {
                drawBrick(ox + gx * cell, oy + ry * cell, cell, 1);
              }
            }
          }
          }

          // Right LCD Info Panel (NEXT piece + GOAL + SPEED + SCORE)
          const sx = ox + boardW + 9;
          const sy = oy;
          c.fillStyle = '#182410';
          const lblSize = Math.max(8, Math.min(11, Math.floor(cell * 0.62)));
          const valSize = Math.max(10, Math.min(14, Math.floor(cell * 0.85)));
          c.textAlign = 'left';

          c.font = `900 ${lblSize}px GNWMarks,monospace`;
          c.fillText('NEXT', sx + 2, sy + lblSize + 1);

          const pCell = Math.max(6, Math.floor(cell * 0.78));
          const pBoxY = sy + lblSize + 7;
          c.strokeStyle = 'rgba(24, 36, 16, 0.38)';
          c.lineWidth = 1.4;
          c.strokeRect(sx, pBoxY, pCell * 4 + 6, pCell * 3 + 6);
          for (let r = 0; r < 3; r++) {
            for (let k = 0; k < 4; k++) {
              drawBrick(sx + 3 + k * pCell, pBoxY + 3 + r * pCell, pCell, 0);
            }
          }
          if (st.nextType != null) {
            const nc = this.SHAPES[st.nextType];
            const minY = Math.min(...nc.map(p => p[1]));
            for (const [cx, cy] of nc) {
              drawBrick(sx + 3 + cx * pCell, pBoxY + 3 + (cy - minY) * pCell, pCell, 1);
            }
          }

          let infoY = pBoxY + pCell * 3 + 22;
          const drawStat = (lbl, val) => {
            c.font = `800 ${lblSize}px GNWMarks,monospace`;
            c.fillStyle = 'rgba(24, 36, 16, 0.72)';
            c.fillText(lbl, sx + 2, infoY);
            infoY += valSize + 3;
            c.font = `900 ${valSize}px GNWMarks,monospace`;
            c.fillStyle = '#182410';
            c.fillText(String(val), sx + 2, infoY);
            infoY += Math.max(14, Math.floor(cell * 1.15));
          };
          drawStat(st.mode === 'endless' ? 'LINES' : 'GOAL', st.mode === 'endless' ? st.lines : `${st.lines}/${st.spec.goalLines}`);
          drawStat('SCORE', st.score);
          drawStat('SPEED', Math.min(15, Math.max(1, Math.round(st.spec.brickSpd * 1.5))));
        }
      });

      

      


      window.gmPrepareCoachShowcase = function(active) {
        const eng = V14_ENGINES && V14_ENGINES.gimbot;
        if (!eng || !eng.st) return;
        eng.st._coachDemo = Boolean(active);
        if (active) eng.st._coachDemoT0 = performance.now();
        try { eng.render(); } catch (_) {}
      };
      window.gmGetCoachBoardBottom = function() {
        const eng = V14_ENGINES && V14_ENGINES.gimbot;
        if (!eng) return null;
        if (!eng._boardBox) {
          try { eng.render(); } catch (_) {}
        }
        const b = eng._boardBox;
        if (!b) return null;
        const rowsShow = 5.4;
        const topY = b.oy + (b.rows - rowsShow) * b.cell;
        return {
          left: b.ox - 6,
          top: topY,
          width: b.boardW + 12,
          height: rowsShow * b.cell + 8
        };
      };
      if (window._gnMarkGameReady) window._gnMarkGameReady('gimbot');
})();

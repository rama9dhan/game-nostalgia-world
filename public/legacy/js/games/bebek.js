(() => {
  'use strict';
/* =====================================================================
         9W. TEMBAK BEBEK ENGINE (Pasar Malam Shooting Gallery: 3 Moving Rows!)
         ===================================================================== */

      const BB_CHAPTERS = [
        { id: 0, nameId: 'Stan Pemula (1–10)', nameEn: 'Warmup Booth (1–10)', start: 1, end: 10 },
        { id: 1, nameId: 'Bebek Ngebut (11–20)', nameEn: 'Speed Ducks (11–20)', start: 11, end: 20 },
        { id: 2, nameId: 'Papan Jebakan (21–30)', nameEn: 'Decoy Boards (21–30)', start: 21, end: 30 },
        { id: 3, nameId: '3 Rel Sibuk (31–40)', nameEn: '3-Track Rush (31–40)', start: 31, end: 40 },
        { id: 4, nameId: 'Jagoan Bidik (41–50)', nameEn: 'Sharpshooter (41–50)', start: 41, end: 50 }
      ];

      window.bbActiveChapter = window.bbActiveChapter || 0;

      function buildBebekLevelSpec(lvl) { return applyDifficultyToSpec(_raw_buildBebekLevelSpec(lvl)); }
      function _raw_buildBebekLevelSpec(lvl) {
        const chap = Math.floor((lvl - 1) / 10);
        const timeSec = Math.max(30, Math.round(38 - chap * 1.5));
        const target = Math.round(90 + (lvl - 1) * 6.5);
        const duckSpeed = 75 + (lvl - 1) * 3;
        const decoyChance = lvl < 8 ? 0.08 : Math.min(0.32, 0.14 + chap * 0.045);
        return { level: lvl, timeSec, target, star2: Math.ceil(target * 1.25), star3: Math.ceil(target * 1.5), duckSpeed, decoyChance };
      }

      const bbCanvas = document.getElementById('bebek-canvas');
      const bbCtx = bbCanvas.getContext('2d', { alpha: false });
      const bbView = { w: 360, h: 640, dpr: 1, scale: 1 };

      const bb = {
        mode: 'level', level: 1, spec: null,
        phase: 'playing', phaseBeforePause: 'playing',
        score: 0, timeLeft: 35, lastWholeSec: 35, combo: 0,
        aimX: 180, aimY: 300, flashT: 0, isAiming: false, pointerId: null,
        _coachHideReticle: false, _coachSaved: null,
        ducks: [], particles: [], popTexts: [], time: 0
      };

      function bbResize() {
        const w = Math.max(1, window.innerWidth), h = Math.max(1, window.innerHeight);
        const dpr = getTargetDpr();
        bbView.w = w; bbView.h = h; bbView.dpr = dpr;
        bbCanvas.width = Math.round(w * dpr); bbCanvas.height = Math.round(h * dpr);
        bbView.scale = Math.min(w / 380, h / 680);
        bbView._sb = null;
      }

      function renderBebekMenu() {
        document.getElementById('bb-bank-stars').textContent = String(getAvailableStars());
        document.getElementById('bbm-progress-title').textContent = `Level ${meta.bbLevels.highestUnlocked} / ${BB_TOTAL_LEVELS}`;
        document.getElementById('bbm-progress-stars').textContent = t('starsProgress')(getBebekLevelStars(), BB_TOTAL_LEVELS * 3);
        document.getElementById('btn-bbm-continue').textContent = t('continueLvl')(meta.bbLevels.highestUnlocked);
        const done = isDailyDone('bebek');
        const db = document.getElementById('bb-daily-badge');
        db.textContent = done ? t('dailyDone') : '+3 ';
        db.classList.toggle('done', done);
        document.getElementById('bb-daily-sub').textContent = getTodayKey();
        document.getElementById('bb-endless-badge').textContent = `Best ${meta.bbEndless.bestScore}`;
        renderShopDots('bbm-gun-dots', BB_GUNS, 'gun', settings.bbGunId, 'bbGunId', 'bbm-gun-name', renderBebekMenu);

        const tabsEl = document.getElementById('bb-chapter-tabs');
        tabsEl.innerHTML = '';
        BB_CHAPTERS.forEach(ch => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `chapter-tab${bbActiveChapter === ch.id ? ' active' : ''}`;
          btn.textContent = settings.lang === 'en' ? ch.nameEn : ch.nameId;
          btn.addEventListener('click', () => { sound.unlock(); sound.playUiTap(); bbActiveChapter = ch.id; renderBebekMenu(); });
          tabsEl.appendChild(btn);
        });
        const ch = BB_CHAPTERS[bbActiveChapter] || BB_CHAPTERS[0];
        const grid = document.getElementById('bb-level-grid');
        grid.innerHTML = '';
        for (let lvl = ch.start; lvl <= ch.end; lvl++) {
          const unlocked = !!settings.unlockAll || (lvl <= meta.bbLevels.highestUnlocked);
          const earned = Number(meta.bbLevels.stars[String(lvl)]) || 0;
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `lvl-btn${unlocked ? '' : ' locked'}${lvl === meta.bbLevels.highestUnlocked ? ' current' : ''}`;
          if (unlocked) {
            const starsHtml = [1, 2, 3].map(n => `<span class="${n <= earned ? 'on' : ''}"></span>`).join('');
            btn.innerHTML = `<span class="lvl-num">${lvl}</span><span class="lvl-stars">${starsHtml}</span>`;
            btn.addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startBebekMatch('level', lvl); });
          } else {
            btn.innerHTML = `<span class="lvl-num">${lvl}</span><span class="lvl-lock"><svg class="ui-ico" style="width:12px;height:12px;" viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"></rect><path d="M8 11V7a4 4 0 0 1 8 0v4"></path></svg></span>`;
            btn.addEventListener('click', () => showToast(settings.lang === 'en' ? `Clear Level ${lvl - 1} to unlock!` : `Kelarin Level ${lvl - 1} dulu ya!`, 1500));
          }
          grid.appendChild(btn);
        }
      }

      function bbGetSafeBounds() {
        const vEl = document.getElementById('view-bebek');
        const visible = !!(vEl && !vEl.classList.contains('hidden'));
        if (bbView._sb && bbView._sbW === bbView.w && bbView._sbH === bbView.h && (!visible || bbView._sbVis)) {
          return bbView._sb;
        }
        const sb = gnSafeBounds('view-bebek', { minTop: 94, minBot: 56 });
        bbView._sb = sb; bbView._sbW = bbView.w; bbView._sbH = bbView.h; bbView._sbVis = visible;
        return sb;
      }

      function bbRowY(row) {
        const sb = bbGetSafeBounds();
        const maxBot = Math.max(sb.top + 48, bbView.h - sb.bot - 90);
        const minSpan = Math.min(110, Math.max(40, (maxBot - sb.top) * 0.65));
        const topRow = Math.min(Math.max(sb.top + 66, bbView.h * 0.31), Math.max(sb.top + 16, maxBot - minSpan));
        const botRow = Math.max(topRow + 24, Math.min(maxBot, Math.max(topRow + 110, bbView.h * 0.66)));
        return topRow + (row / 2) * (botRow - topRow);
      }

      function bbOffMargin() {
        return Math.max(76, 62 * bbView.scale);
      }

      function bbSpawnRowDucks() {
        bb.ducks = [];
        const off = bbOffMargin();
        for (let row = 0; row < 3; row++) {
          const dir = row % 2 === 0 ? 1 : -1;
          const count = 4;
          const spacing = Math.max(96 * bbView.scale, (bbView.w + off * 2) / count);
          const rowSpd = bb.spec.duckSpeed * (0.85 + row * 0.18);
          for (let i = 0; i < count; i++) {
            const roll = Math.random();
            const kind = roll < bb.spec.decoyChance ? 'decoy' : (roll > 0.82 ? 'gold' : 'duck');
            // Always start offscreen so every duck glides in smoothly from the side (never pops in mid-screen!)
            const offset = off * 0.72 + i * spacing;
            bb.ducks.push({
              row, dir,
              x: dir > 0 ? -offset : (bbView.w + offset),
              spd: rowSpd,
              kind,
              hit: false,
              hitT: 0,
              bobPh: Math.random() * 6.283
            });
          }
        }
      }

      function bbUpdateHud(bump = false) {
        const tEl = document.getElementById('bb-time-val');
        const sEl = document.getElementById('bb-score-val');
        tEl.textContent = String(Math.max(0, Math.ceil(bb.timeLeft)));
        tEl.classList.toggle('low', bb.timeLeft <= 6);
        sEl.textContent = bb.mode === 'endless' ? String(bb.score) : `${bb.score}/${bb.spec.target}`;
        if (bump) { sEl.classList.remove('bump'); void sEl.offsetWidth; sEl.classList.add('bump'); }
      }

      function startBebekMatch(mode = 'level', lvl = 1) {
        closeOverlays();
        bb.mode = mode; bb.score = 0; bb.combo = 0; bb.flashT = 0; bb._coachHideReticle = false; bb._coachSaved = null;
        bb.particles = []; bb.popTexts = [];

        if (mode === 'daily') {
          const dLvl = 12 + (getDailySeed(421) % 30);
          bb.level = dLvl; bb.spec = buildBebekLevelSpec(dLvl);
          document.getElementById('bb-hud-tag').textContent = 'DAILY';
        } else if (mode === 'endless') {
          bb.level = 1; bb.spec = applyDifficultyToSpec({ level: 1, timeSec: 32, target: 99999, duckSpeed: 108, decoyChance: 0.22 });
          document.getElementById('bb-hud-tag').textContent = 'ENDLESS';
        } else {
          bb.level = Math.max(1, Math.min(BB_TOTAL_LEVELS, lvl));
          bb.spec = buildBebekLevelSpec(bb.level);
          document.getElementById('bb-hud-tag').textContent = `LVL ${bb.level}`;
        }

        bb.timeLeft = bb.spec.timeSec;
        bb.lastWholeSec = Math.ceil(bb.timeLeft);
        const gDef = BB_GUNS.find(x => x.id === settings.bbGunId) || BB_GUNS[0];
        document.getElementById('bb-hud-dot').style.background = gDef.dotBg;

        bb.phase = 'playing';
        showView('bebek');
        bbResize();
        bb.aimX = bbView.w * 0.5; bb.aimY = bbView.h * 0.48;
        bbSpawnRowDucks();
        bbUpdateHud(false);

        if (typeof gnCoachMaybeStart === 'function') gnCoachMaybeStart('bebek');
      }

      function bbShootAt(x, y) {
        if (activeView !== 'bebek' || bb.phase !== 'playing') return;
        bb.aimX = x; bb.aimY = y; bb.flashT = 0.14;
        const gDef = BB_GUNS.find(g => g.id === settings.bbGunId) || BB_GUNS[0];
        const hitR = 32 * bbView.scale * gDef.radius;

        const s = bbView.scale;
        let target = null, bestD = 999;
        for (const dk of bb.ducks) {
          if (dk.hit) continue;
          const bob = Math.sin(bb.time * 4.2 + (dk.bobPh || 0)) * 3;
          const ry = bbRowY(dk.row);
          let d;
          if (dk.kind === 'decoy') {
            d = Math.hypot(x - dk.x, y - (ry - 16 * s + bob));
          } else {
            const dBody = Math.hypot(x - dk.x, y - (ry - 8 * s + bob));
            const dHead = Math.hypot(x - (dk.x + dk.dir * 14 * s), y - (ry - 31 * s + bob));
            d = Math.min(dBody, dHead);
          }
          if (d < hitR && d < bestD) { bestD = d; target = dk; }
        }

        if (target) {
          target.hit = true;
          target.hitT = 0;
          target.respawnT = 1.65;
          if (target.kind === 'decoy') {
            bb.combo = 0;
            bb.timeLeft = Math.max(0, bb.timeLeft - 3);
            sound.playStoneThud(240); gnShake(6, 0.14); doVibrate([20, 20, 20]);
            bb.popTexts.push({ x, y: y - 16, vy: -38, text: 'JEBAKAN! -3s ', color: '#ff8c7a', life: 0, maxLife: 0.9 });
          } else {
            bb.combo += 1;
            const pts = (target.kind === 'gold' ? 30 : 12) + Math.min(18, (bb.combo - 1) * 3);
            bb.score += pts;
            if (bb.mode === 'endless' && target.kind === 'gold') bb.timeLeft = Math.min(45, bb.timeLeft + 4);
            sound.playCorkPop(true); doVibrate(10);
            bb.popTexts.push({ x, y: y - 18, vy: -44, text: target.kind === 'gold' ? `${settings.lang === 'en' ? 'GOLD!' : 'EMAS!'} +${pts} ` : `+${pts}${bb.combo >= 3 ? ` x${bb.combo}` : ''}`, color: target.kind === 'gold' ? '#ffe066' : '#7cf7ff', life: 0, maxLife: 0.85 });
            for (let i = 0; i < 10; i++) {
              const a = Math.random() * Math.PI * 2, sp = 55 + Math.random() * 120;
              bb.particles.push({ x: target.x, y: bbRowY(target.row) - 10, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: 3 + Math.random() * 3, col: target.kind === 'gold' ? '#fde047' : '#facc15', life: 0, maxLife: 0.45 });
            }
          }
          bbUpdateHud(true);
        } else {
          bb.combo = 0;
          sound.playCorkPop(false);
          doVibrate(5);
          for (let i = 0; i < 5; i++) {
            bb.particles.push({ x, y, vx: (Math.random() - 0.5) * 60, vy: (Math.random() - 0.5) * 60, r: 2.5, col: '#e2e8f0', life: 0, maxLife: 0.28 });
          }
        }
      }

      function bbFinishMatch(isWin) {
        bb.phase = 'ended';
        bb.isAiming = false; bb.pointerId = null;
        const nextBtn = document.getElementById('btn-bb-end-next');
        nextBtn.style.display = 'none';
        if (bb.mode === 'endless') {
          if (bb.score > meta.bbEndless.bestScore) meta.bbEndless.bestScore = bb.score;
          if (bb.score >= 150) { meta.bonusStars += Math.floor(bb.score / 150); }
          saveMeta();
          document.getElementById('bb-end-badge').textContent = 'Galeri Endless';
          document.getElementById('bb-end-title').textContent = settings.lang === 'en' ? "TIME'S UP!" : 'WAKTU HABIS!';
          document.getElementById('bb-end-stars').innerHTML = `<span class="on"></span>`;
          document.getElementById('bb-end-sub').textContent = t('bbEndlessSub')(bb.score);
          document.getElementById('bb-end-score').textContent = String(bb.score);
          document.getElementById('bb-end-target').textContent = String(meta.bbEndless.bestScore);
        } else {
          const bbProg = (bb.spec && bb.spec.target > 0) ? (bb.score / bb.spec.target) : 0;
          const bbPartial = !isWin && bb.mode === 'level' && bbProg >= 0.45;
          if (bbPartial) isWin = true;
          let earned = 0;
          if (isWin) {
            if (bb.mode === 'daily') { earned = 3; claimDailyBonus('bebek'); }
            else {
              earned = bbPartial ? 1 : (bb.score >= bb.spec.star3 ? 3 : (bb.score >= bb.spec.star2 ? 2 : 1));
              const prev = Number(meta.bbLevels.stars[String(bb.level)]) || 0;
              if (earned > prev) meta.bbLevels.stars[String(bb.level)] = earned;
              if (bb.level >= meta.bbLevels.highestUnlocked && bb.level < BB_TOTAL_LEVELS) meta.bbLevels.highestUnlocked = bb.level + 1;
              saveMeta();
              if (bb.level < BB_TOTAL_LEVELS) { nextBtn.style.display = ''; nextBtn.textContent = `${t('nextLevel')} (${bb.level + 1})`; }
            }
          }
          document.getElementById('bb-end-badge').textContent = bb.mode === 'daily' ? `${t('dailyTitle')} • ${getTodayKey()}` : `Level ${bb.level}`;
          document.getElementById('bb-end-title').textContent = isWin ? (settings.lang === 'en' ? 'SHARPSHOOTER!' : 'JITU BANGET!') : (settings.lang === 'en' ? "TIME'S UP!" : 'WAKTU HABIS!');
          document.getElementById('bb-end-stars').innerHTML = [1, 2, 3].map(n => `<span class="${n <= earned ? 'on' : ''}"></span>`).join('');
          document.getElementById('bb-end-sub').textContent = isWin ? t('bbWinSub') : t('bbLoseSub');
          document.getElementById('bb-end-score').textContent = String(bb.score);
          document.getElementById('bb-end-target').textContent = String(bb.spec.target);
        }
        window.gnReportWin?.('bebek',!!(isWin)); sound.playEnd(isWin);
        document.getElementById('overlay-bb-end').classList.remove('hidden');
      }

      function bbUpdate(dt) {
        if (bb.phase !== 'playing') {
          if (bb.isAiming) { bb.isAiming = false; bb.pointerId = null; }
          return;
        }
        bb.time += dt;
        if (bb.flashT > 0) bb.flashT = Math.max(0, bb.flashT - dt);
        bb.timeLeft -= dt;
        const whole = Math.max(0, Math.ceil(bb.timeLeft));
        if (whole !== bb.lastWholeSec) {
          bb.lastWholeSec = whole; bbUpdateHud(false);
          if (whole > 0 && whole <= 5) sound.playBeep(whole <= 2);
        }
        if (bb.timeLeft <= 0) {
          bb.timeLeft = 0; bbUpdateHud(false);
          bbFinishMatch(bb.mode === 'endless' || bb.score >= bb.spec.target);
          return;
        }

        const off = bbOffMargin();
        const minGap = Math.max(88, 76 * bbView.scale);
        for (const dk of bb.ducks) {
          const mult = dk.kind === 'gold' ? 1.24 : 1.0;
          dk.x += dk.dir * dk.spd * mult * dt;
          if (dk.hit) {
            dk.hitT = (dk.hitT || 0) + dt;
          }
          // Only reset/respawn a duck once it has completely exited offscreen, re-entering from the opposite offscreen edge!
          if (dk.dir > 0 && dk.x > bbView.w + off) {
            let entryX = -off;
            for (const other of bb.ducks) {
              if (other !== dk && other.row === dk.row && other.x - entryX < minGap) {
                entryX = other.x - minGap;
              }
            }
            dk.x = entryX;
            dk.hit = false;
            dk.hitT = 0;
            const roll = Math.random();
            dk.kind = roll < bb.spec.decoyChance ? 'decoy' : (roll > 0.82 ? 'gold' : 'duck');
          } else if (dk.dir < 0 && dk.x < -off) {
            let entryX = bbView.w + off;
            for (const other of bb.ducks) {
              if (other !== dk && other.row === dk.row && entryX - other.x < minGap) {
                entryX = other.x + minGap;
              }
            }
            dk.x = entryX;
            dk.hit = false;
            dk.hitT = 0;
            const roll = Math.random();
            dk.kind = roll < bb.spec.decoyChance ? 'decoy' : (roll > 0.82 ? 'gold' : 'duck');
          }
        }
        for (let i = bb.particles.length - 1; i >= 0; i--) {
          const p = bb.particles[i]; p.life += dt;
          if (p.life >= p.maxLife) bb.particles.splice(i, 1);
          else { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; }
        }
        for (let i = bb.popTexts.length - 1; i >= 0; i--) {
          const ft = bb.popTexts[i]; ft.life += dt;
          if (ft.life >= ft.maxLife) bb.popTexts.splice(i, 1);
          else ft.y += ft.vy * dt;
        }
      }

      function bbRender() {
        const c = bbCtx, w = bbView.w, h = bbView.h, s = bbView.scale;
        c.setTransform(bbView.dpr, 0, 0, bbView.dpr, 0, 0);

        // v37: booth like the polaroid: striped canopy, string lights, prize shelf, rolling blue waves
        const awH = Math.max(78, h * 0.13);
        const wall = c.createLinearGradient(0, 0, 0, h);
        wall.addColorStop(0, '#3a1a12'); wall.addColorStop(0.5, '#2a130d'); wall.addColorStop(1, '#170b07');
        if (!(window.GN_NB && window.GN_NB.drawCover(c, 'bb_bg', w, h, 1))) { c.fillStyle = wall; c.fillRect(0, 0, w, h); }
        // striped backdrop fabric behind the shelf
        const stripeW = Math.max(26, w / 12);
        for (let x = 0, k = 0; x < w; x += stripeW, k++) {
          c.fillStyle = k % 2 ? 'rgba(250, 240, 215, 0.10)' : 'rgba(185, 28, 28, 0.16)';
          c.fillRect(x, awH, stripeW, h * 0.25);
        }
        // prize shelf with plush toys
        const shelfY = awH + Math.max(56, h * 0.085);
        c.fillStyle = '#6b3a1c'; c.fillRect(0, shelfY, w, 9 * s + 4);
        c.fillStyle = 'rgba(255, 210, 150, 0.35)'; c.fillRect(0, shelfY, w, 2);
        const prizeCols = ['#f472b6', '#60a5fa', '#facc15', '#a78bfa', '#34d399', '#fb923c'];
        const nP = Math.max(5, Math.round(w / 64));
        for (let i = 0; i < nP; i++) {
          const px = (i + 0.5) * (w / nP), col = prizeCols[i % prizeCols.length], ps = Math.min(1.25, s) * 13;
          c.save(); c.translate(px, shelfY);
          const pg = c.createRadialGradient(-ps * 0.4, -ps * 1.6, 1, 0, -ps * 1.1, ps * 1.6);
          pg.addColorStop(0, '#ffffff'); pg.addColorStop(0.25, col); pg.addColorStop(1, 'rgba(0,0,0,0.45)');
          if (i % 3 === 0) { // teddy
            c.fillStyle = pg; c.beginPath(); c.ellipse(0, -ps * 0.7, ps * 0.8, ps * 0.75, 0, 0, Math.PI * 2); c.fill();
            c.beginPath(); c.arc(0, -ps * 1.75, ps * 0.6, 0, Math.PI * 2); c.fill();
            c.beginPath(); c.arc(-ps * 0.5, -ps * 2.2, ps * 0.24, 0, Math.PI * 2); c.arc(ps * 0.5, -ps * 2.2, ps * 0.24, 0, Math.PI * 2); c.fill();
            c.fillStyle = '#1f130b'; c.beginPath(); c.arc(-ps * 0.2, -ps * 1.8, ps * 0.07, 0, Math.PI * 2); c.arc(ps * 0.2, -ps * 1.8, ps * 0.07, 0, Math.PI * 2); c.fill();
          } else if (i % 3 === 1) { // ball
            c.fillStyle = pg; c.beginPath(); c.arc(0, -ps * 0.9, ps * 0.9, 0, Math.PI * 2); c.fill();
            c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 1.5; c.beginPath(); c.arc(0, -ps * 0.9, ps * 0.9, -0.4, 1.2); c.stroke();
          } else { // bottle of syrup
            c.fillStyle = pg; c.beginPath(); c.roundRect(-ps * 0.42, -ps * 1.9, ps * 0.84, ps * 1.9, ps * 0.2); c.fill();
            c.fillRect(-ps * 0.18, -ps * 2.5, ps * 0.36, ps * 0.7);
            c.fillStyle = 'rgba(255,255,255,0.75)'; c.fillRect(-ps * 0.36, -ps * 1.3, ps * 0.72, ps * 0.5);
          }
          c.restore();
        }
        // canopy with scalloped edge and folds
        const cols = Math.max(8, Math.round(w / 48)), sw = w / cols;
        for (let i = 0; i < cols; i++) {
          const x0 = i * sw, red = i % 2 === 0;
          const fg = c.createLinearGradient(x0, 0, x0 + sw, 0);
          fg.addColorStop(0, red ? '#9f1a1a' : '#e9dcbc'); fg.addColorStop(0.5, red ? '#d42a24' : '#fff8e6'); fg.addColorStop(1, red ? '#8e1616' : '#ddcfae');
          c.fillStyle = fg;
          c.beginPath(); c.moveTo(x0, 0); c.lineTo(x0 + sw, 0); c.lineTo(x0 + sw, awH - sw * 0.3);
          c.quadraticCurveTo(x0 + sw * 0.5, awH + sw * 0.32, x0, awH - sw * 0.3); c.closePath(); c.fill();
        }
        const shade = c.createLinearGradient(0, 0, 0, awH);
        shade.addColorStop(0, 'rgba(0,0,0,0.28)'); shade.addColorStop(0.35, 'rgba(0,0,0,0)'); shade.addColorStop(1, 'rgba(0,0,0,0.18)');
        c.fillStyle = shade; c.fillRect(0, 0, w, awH);
        // string of lights hanging in a curve
        const nb = Math.max(7, Math.round(w / 46));
        c.strokeStyle = '#2b1a10'; c.lineWidth = 1.5; c.beginPath();
        for (let i = 0; i <= 40; i++) { const t = i / 40, x = t * w, y = awH + 16 + Math.sin(t * Math.PI * (nb / 3.5)) * 6; i ? c.lineTo(x, y) : c.moveTo(x, y); }
        c.stroke();
        for (let i = 0; i < nb; i++) {
          const t = (i + 0.5) / nb, bx = t * w, by = awH + 16 + Math.sin(t * Math.PI * (nb / 3.5)) * 6 + 6;
          const pulse = 0.75 + 0.25 * Math.sin(bb.time * 4 + i * 1.7);
          const gl = c.createRadialGradient(bx, by, 1, bx, by, 26);
          gl.addColorStop(0, `rgba(255, 225, 140, ${0.55 * pulse})`); gl.addColorStop(1, 'rgba(255, 200, 100, 0)');
          c.fillStyle = gl; c.beginPath(); c.arc(bx, by, 26, 0, Math.PI * 2); c.fill();
          c.fillStyle = `rgba(255, 240, 190, ${0.85 + 0.15 * pulse})`; c.beginPath(); c.ellipse(bx, by, 4.5, 6, 0, 0, Math.PI * 2); c.fill();
        }

        const drawDuck = (dk, ry) => {
          if (dk.bobPh === undefined) dk.bobPh = Math.random() * 6.283;
          const bob = Math.sin(bb.time * 4.2 + dk.bobPh) * 3;
          const knock = dk.hit ? Math.min(1, (dk.hitT || 0) / 0.28) : 0;
          if (dk.hit && knock >= 1) return;
          c.save();
          c.translate(dk.x, ry + 6 * s + bob);
          c.rotate(-knock * 1.45 * (dk.dir < 0 ? -1 : 1));
          c.translate(0, -18 * s);
          if (dk.dir < 0) c.scale(-1, 1);
          if (dk.kind === 'decoy') {
            c.fillStyle = '#7c4a24'; c.fillRect(-3 * s, 6 * s, 6 * s, 22 * s);
            const dg = c.createRadialGradient(-6 * s, -8 * s, 2, 0, 0, 24 * s);
            dg.addColorStop(0, '#ffffff'); dg.addColorStop(1, '#e5d9c4');
            c.fillStyle = dg; c.strokeStyle = '#3b2412'; c.lineWidth = 2;
            c.beginPath(); c.arc(0, -4 * s, 20 * s, 0, Math.PI * 2); c.fill(); c.stroke();
            c.strokeStyle = '#dc2626'; c.lineWidth = 5 * s; c.lineCap = 'round';
            c.beginPath(); c.moveTo(-9 * s, -13 * s); c.lineTo(9 * s, 5 * s); c.moveTo(9 * s, -13 * s); c.lineTo(-9 * s, 5 * s); c.stroke();
          } else {
            const isG = dk.kind === 'gold';
            const dSkin = (typeof BB_DUCKS !== 'undefined' && BB_DUCKS.find(x => x.id === settings.bbDuckId)) || {
              mid: '#fbcf2b', hi: '#fff6b8', dark: '#c98a06', beak: '#fb7a1e', beakDark: '#e8590c', band: null
            };
            const mid = isG ? '#f5c518' : dSkin.mid;
            const hi = isG ? '#fffbe0' : dSkin.hi;
            const dark = isG ? '#a16207' : dSkin.dark;
            const ink = '#422006';
            // body
            const bgd = c.createRadialGradient(-8 * s, -4 * s, 2, 0, 6 * s, 28 * s);
            bgd.addColorStop(0, hi); bgd.addColorStop(0.45, mid); bgd.addColorStop(1, dark);
            c.fillStyle = bgd; c.strokeStyle = ink; c.lineWidth = 2;
            c.beginPath();
            c.moveTo(-24 * s, 2 * s); c.quadraticCurveTo(-30 * s, -12 * s, -18 * s, -8 * s);
            c.quadraticCurveTo(-6 * s, -6 * s, 4 * s, -4 * s);
            c.quadraticCurveTo(24 * s, -6 * s, 22 * s, 8 * s);
            c.quadraticCurveTo(18 * s, 20 * s, -2 * s, 20 * s);
            c.quadraticCurveTo(-22 * s, 20 * s, -24 * s, 2 * s); c.closePath(); c.fill(); c.stroke();
            // wing
            c.strokeStyle = dark; c.lineWidth = 2.2;
            c.beginPath(); c.moveTo(-14 * s, 2 * s); c.quadraticCurveTo(-2 * s, 14 * s, 10 * s, 4 * s); c.stroke();
            c.beginPath(); c.moveTo(-10 * s, 6 * s); c.quadraticCurveTo(-1 * s, 13 * s, 6 * s, 8 * s); c.stroke();
            // head
            const hg = c.createRadialGradient(10 * s, -26 * s, 1, 14 * s, -20 * s, 14 * s);
            hg.addColorStop(0, hi); hg.addColorStop(0.5, mid); hg.addColorStop(1, dark);
            c.fillStyle = hg; c.strokeStyle = ink; c.lineWidth = 2;
            c.beginPath(); c.arc(14 * s, -19 * s, 12 * s, 0, Math.PI * 2); c.fill(); c.stroke();
            if (!isG && dSkin.band) {
              c.strokeStyle = dSkin.band; c.lineWidth = 3.2 * s;
              c.beginPath(); c.moveTo(4 * s, -6 * s); c.quadraticCurveTo(13 * s, -3 * s, 20 * s, -7 * s); c.stroke();
            }
            // beak (upper + lower)
            c.fillStyle = isG ? '#fb7a1e' : (dSkin.beak || '#fb7a1e');
            c.beginPath(); c.moveTo(23 * s, -21 * s); c.quadraticCurveTo(36 * s, -22 * s, 37 * s, -16 * s); c.quadraticCurveTo(30 * s, -14 * s, 23 * s, -15 * s); c.closePath(); c.fill(); c.stroke();
            c.fillStyle = isG ? '#e8590c' : (dSkin.beakDark || '#e8590c');
            c.beginPath(); c.moveTo(24 * s, -15 * s); c.quadraticCurveTo(32 * s, -13 * s, 34 * s, -12 * s); c.quadraticCurveTo(28 * s, -10 * s, 23 * s, -12 * s); c.closePath(); c.fill();
            // eye
            c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(17 * s, -23 * s, 4.2 * s, 4.8 * s, 0, 0, Math.PI * 2); c.fill();
            c.fillStyle = '#111827'; c.beginPath(); c.arc(18 * s, -22.5 * s, 2.6 * s, 0, Math.PI * 2); c.fill();
            c.fillStyle = '#ffffff'; c.beginPath(); c.arc(17 * s, -24 * s, 1 * s, 0, Math.PI * 2); c.fill();
            // glossy highlight
            c.fillStyle = 'rgba(255,255,255,0.55)';
            c.beginPath(); c.ellipse(8 * s, -26 * s, 4 * s, 2.2 * s, -0.5, 0, Math.PI * 2); c.fill();
            c.beginPath(); c.ellipse(-12 * s, -4 * s, 6 * s, 2.4 * s, -0.25, 0, Math.PI * 2); c.fill();
            if (isG) {
              // Subtle golden aura & mini crown so Golden Ducks stand out immediately!
              const tw = (Math.sin(bb.time * 8 + dk.x * 0.05) + 1) / 2;
              c.fillStyle = '#fde047';
              c.strokeStyle = '#92400e';
              c.lineWidth = 1.6;
              c.beginPath();
              c.moveTo(6 * s, -30 * s);
              c.lineTo(8 * s, -38 * s);
              c.lineTo(12 * s, -33 * s);
              c.lineTo(15 * s, -40 * s);
              c.lineTo(18 * s, -33 * s);
              c.lineTo(22 * s, -37 * s);
              c.lineTo(22 * s, -30 * s);
              c.closePath();
              c.fill();
              c.stroke();
              c.fillStyle = `rgba(255,252,220,${0.5 + tw * 0.5})`;
              const spR = 4.2 * s * (0.7 + tw * 0.45);
              c.beginPath();
              c.moveTo(-16 * s, -14 * s - spR); c.lineTo(-16 * s + spR * 0.32, -14 * s - spR * 0.32);
              c.lineTo(-16 * s + spR, -14 * s); c.lineTo(-16 * s + spR * 0.32, -14 * s + spR * 0.32);
              c.lineTo(-16 * s, -14 * s + spR); c.lineTo(-16 * s - spR * 0.32, -14 * s + spR * 0.32);
              c.lineTo(-16 * s - spR, -14 * s); c.lineTo(-16 * s - spR * 0.32, -14 * s - spR * 0.32);
              c.closePath();
              c.fill();
            }
          }
          c.restore();
        };

        const drawWave = (ry, row) => {
          const amp = 11 * s, len = Math.max(52, 72 * s), ph = bb.time * (row % 2 ? -1.6 : 1.6) * 30 + row * 21;
          const top = ry + 4 * s, bot = ry + 52 * s;
          const tones = [['#1e3a8a', '#1d4ed8'], ['#1e40af', '#2563eb'], ['#1d4ed8', '#3b82f6']][row];
          const wg = c.createLinearGradient(0, top - amp, 0, bot);
          wg.addColorStop(0, tones[1]); wg.addColorStop(1, tones[0]);
          c.fillStyle = wg;
          const waveY = (t) => top + (t < 0.5 ? -Math.sin(t * Math.PI * 2) * amp : Math.sin((t - 0.5) * Math.PI * 2) * amp * 0.25);
          const phm = ((ph % len) + len) % len;
          c.beginPath(); c.moveTo(-len * 2, bot);
          for (let x = -len * 2; x <= w + len * 2; x += 3) {
            const t = ((x + phm) % len + len) % len / len;
            c.lineTo(x, waveY(t));
          }
          c.lineTo(w + len * 2, bot); c.closePath(); c.fill();
          // white crests: one clean stroke per wave period (no skipped samples -> no stray lines)
          c.strokeStyle = 'rgba(235, 245, 255, 0.9)'; c.lineWidth = 3; c.lineCap = 'round'; c.lineJoin = 'round';
          for (let xs = -phm - len; xs <= w + len; xs += len) {
            c.beginPath();
            for (let k = 0; k <= 14; k++) {
              const t = 0.02 + (0.48 * k) / 14;
              const px = xs + t * len, py = waveY(t);
              k ? c.lineTo(px, py) : c.moveTo(px, py);
            }
            c.stroke();
          }
          // curl under each crest + second foam line
          for (let xs = -phm - len; xs <= w + len; xs += len) {
            c.lineWidth = 2; c.strokeStyle = 'rgba(235, 245, 255, 0.9)';
            c.beginPath(); c.arc(xs + len * 0.32, top - amp * 0.35, amp * 0.42, Math.PI * 1.1, Math.PI * 2.05); c.stroke();
            c.strokeStyle = 'rgba(200, 225, 255, 0.35)';
            c.beginPath(); c.moveTo(xs + len * 0.1, top + amp * 1.3); c.quadraticCurveTo(xs + len * 0.35, top + amp * 0.7, xs + len * 0.6, top + amp * 1.3); c.stroke();
          }
          c.fillStyle = 'rgba(0, 0, 20, 0.25)'; c.fillRect(0, bot - 4 * s, w, 4 * s);
        };

        // deep-sea backboard behind the three wave tracks
        const galTop = shelfY + 9 * s + 4, galBot = h * 0.78;
        const sea = c.createLinearGradient(0, galTop, 0, galBot);
        sea.addColorStop(0, '#0f1d4a'); sea.addColorStop(1, '#0a1433');
        c.fillStyle = sea; c.fillRect(0, galTop, w, galBot - galTop);
        c.fillStyle = 'rgba(0,0,0,0.35)'; c.fillRect(0, galTop, w, 6);
        for (let row = 0; row < 3; row++) {
          const ry = bbRowY(row);
          // back rail the ducks ride on
          c.fillStyle = 'rgba(10, 16, 40, 0.55)'; c.fillRect(0, ry - 4 * s, w, 10 * s);
          for (const dk of bb.ducks) if (dk.row === row) drawDuck(dk, ry);
          drawWave(ry, row);
        }

        // front wooden counter
        const cy = h * 0.78;
        const wood = c.createLinearGradient(0, cy, 0, h);
        wood.addColorStop(0, '#8a4a1c'); wood.addColorStop(0.12, '#6e3812'); wood.addColorStop(1, '#3c1d08');
        c.fillStyle = wood; c.fillRect(0, cy, w, h - cy);
        c.strokeStyle = 'rgba(30, 14, 4, 0.4)'; c.lineWidth = 1.2;
        for (let y = cy + 22; y < h; y += 22) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
        c.fillStyle = '#e09b4a'; c.fillRect(0, cy, w, 5);
        c.fillStyle = 'rgba(0,0,0,0.35)'; c.fillRect(0, cy + 5, w, 4);

        // Reticle Crosshair & Muzzle Puff!
        const gDef = BB_GUNS.find(g => g.id === settings.bbGunId) || BB_GUNS[0];
        if (!bb._coachHideReticle) {
        c.save();
        c.strokeStyle = gDef.cross; c.lineWidth = 2.6;
        c.beginPath(); c.arc(bb.aimX, bb.aimY, 18 * s, 0, Math.PI * 2); c.stroke();
        c.beginPath();
        c.moveTo(bb.aimX - 25 * s, bb.aimY); c.lineTo(bb.aimX - 8 * s, bb.aimY);
        c.moveTo(bb.aimX + 8 * s, bb.aimY); c.lineTo(bb.aimX + 25 * s, bb.aimY);
        c.moveTo(bb.aimX, bb.aimY - 25 * s); c.lineTo(bb.aimX, bb.aimY - 8 * s);
        c.moveTo(bb.aimX, bb.aimY + 8 * s); c.lineTo(bb.aimX, bb.aimY + 25 * s);
        c.stroke();
        if (bb.flashT > 0) {
          c.fillStyle = `rgba(255, 240, 150, ${bb.flashT / 0.14})`;
          c.beginPath(); c.arc(bb.aimX, bb.aimY, 26 * s, 0, Math.PI * 2); c.fill();
        }
        c.restore();
        }

        for (const p of bb.particles) {
          c.save(); c.globalAlpha = Math.max(0, 1 - p.life / p.maxLife);
          c.fillStyle = p.col; c.beginPath(); c.arc(p.x, p.y, p.r, 0, Math.PI * 2); c.fill(); c.restore();
        }
        for (const ft of bb.popTexts) {
          gnDrawComicPop(c, ft.x, ft.y, ft.text, ft.color || '#ffe066', ft.life / Math.max(0.01, ft.maxLife), { size: 22 });
        }
      }

      bbCanvas.addEventListener('pointerdown', (e) => {
        e.preventDefault(); sound.unlock();
        if (activeView !== 'bebek' || bb.phase !== 'playing') return;
        bb.isAiming = true; bb.pointerId = e.pointerId;
        const rect = bbCanvas.getBoundingClientRect();
        bbShootAt(e.clientX - rect.left, e.clientY - rect.top);
      });
      bbCanvas.addEventListener('pointermove', (e) => {
        if (activeView !== 'bebek' || bb.phase !== 'playing') return;
        const rect = bbCanvas.getBoundingClientRect();
        bb.aimX = e.clientX - rect.left; bb.aimY = e.clientY - rect.top;
      });
      const bbCancelAim = (e) => {
        if (bb.pointerId === null || e.pointerId === bb.pointerId) {
          bb.isAiming = false; bb.pointerId = null;
        }
      };
      bbCanvas.addEventListener('pointerup', bbCancelAim);
      bbCanvas.addEventListener('pointercancel', bbCancelAim);

      document.getElementById('btn-bbm-back').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); showView('hub'); });
      document.getElementById('btn-bbm-settings').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); openSettings('bebekMenu'); });
      document.getElementById('btn-bbm-continue').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startBebekMatch('level', meta.bbLevels.highestUnlocked); });
      document.getElementById('btn-bb-daily').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startBebekMatch('daily', 1); });
      document.getElementById('btn-bb-endless').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startBebekMatch('endless', 1); });
      document.getElementById('btn-bb-pause').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); openPauseMenu(); });
      document.getElementById('btn-bb-menu').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); openPauseMenu(); });
      document.getElementById('btn-bb-restart').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startBebekMatch(bb.mode, bb.level); });
      document.getElementById('btn-bb-intro-ok').addEventListener('click', () => {
        sound.unlock(); sound.playUiTap(); settings.seenBbTutorial = true; saveSettings();
        document.getElementById('overlay-bb-intro').classList.add('hidden'); bb.phase = 'playing';
      });
      document.getElementById('btn-bb-end-next').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startBebekMatch('level', bb.level + 1); });
      document.getElementById('btn-bb-end-replay').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startBebekMatch(bb.mode, bb.level); });
      document.getElementById('btn-bb-end-levels').addEventListener('click', () => {
        sound.unlock(); sound.playUiTap(); closeOverlays();
        bbActiveChapter = Math.floor((bb.level - 1) / 10); showView('bebekMenu');
      });
      document.getElementById('btn-bb-end-quit').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); closeOverlays(); showView('hub'); });
      window.addEventListener('resize', bbResize);
      window.addEventListener('orientationchange', () => setTimeout(bbResize, 120));
      window.addEventListener('resize', gnResizeFx);


      
      
      function bbPrepareCoachShowcase(active) {
        if (!active) {
          bb._coachHideReticle = false;
          if (bb._coachSaved) {
            const sv = bb._coachSaved;
            bb._coachSaved = null;
            if (!sv.wasFresh) {
              bb.ducks = sv.ducks;
              bb.aimX = sv.aimX;
              bb.aimY = sv.aimY;
            } else {
              // Fresh match: keep the showcased ducks/gold/red-X right on the rails for seamless play!
              bb.ducks.forEach((d) => { delete d.coachRole; });
            }
          }
          return;
        }
        if (!bb._coachSaved) {
          bb._coachSaved = {
            wasFresh: bb.time < 0.35,
            ducks: bb.ducks.map((d) => ({ ...d })),
            aimX: bb.aimX,
            aimY: bb.aimY
          };
        }
        const w = bbView.w || window.innerWidth || 360;
        const off = bbOffMargin();
        const baseSpd = (bb.spec && bb.spec.duckSpeed) || 75;
        const makeRow = (row, dir, specs) => {
          const rowSpd = baseSpd * (0.85 + row * 0.18);
          return specs.map(([frac, kind, role], idx) => ({
            row, dir,
            x: frac === 'off' ? (dir > 0 ? -off * 0.85 : w + off * 0.85) : w * frac,
            spd: rowSpd,
            kind,
            coachRole: role || '',
            hit: false,
            hitT: 0,
            bobPh: row * 1.4 + idx * 0.9
          }));
        };
        // Stage all 3 target types clearly on screen from the very start of the tutorial:
        // Row 0 (top): Golden Duck at center, Row 1 (mid): Yellow Duck at center, Row 2 (bot): Red X Decoy at center
        bb.ducks = [
          ...makeRow(0, 1,  [[0.16, 'duck'], [0.50, 'gold', 'gold'], [0.84, 'duck'], ['off', 'duck']]),
          ...makeRow(1, -1, [[0.17, 'duck'], [0.50, 'duck', 'duck'], [0.83, 'duck'], ['off', 'duck']]),
          ...makeRow(2, 1,  [[0.16, 'duck'], [0.50, 'decoy', 'decoy'], [0.84, 'duck'], ['off', 'duck']])
        ];
        bb._coachHideReticle = false;
      }

      function bbGetCoachTarget(role) {
        const w = bbView.w || window.innerWidth || 360;
        const s = bbView.scale || 1;
        let pick = bb.ducks.find((d) => !d.hit && d.coachRole === role);
        if (!pick) {
          const cands = bb.ducks.filter((d) => !d.hit && d.kind === role && d.x > w * 0.12 && d.x < w * 0.88);
          cands.sort((a, b) => Math.abs(a.x - w * 0.5) - Math.abs(b.x - w * 0.5));
          pick = cands[0] || bb.ducks.find((d) => !d.hit && d.x > w * 0.12 && d.x < w * 0.88);
        }
        if (!pick) return null;
        const ry = bbRowY(pick.row);
        const bob = Math.sin(bb.time * 4.2 + (pick.bobPh || 0)) * 3;
        if (pick.kind === 'decoy') {
          return { x: pick.x, y: ry - 16 * s + bob, r: 26 * s, duck: pick };
        }
        return { x: pick.x + pick.dir * 6 * s, y: ry - 20 * s + bob, r: 30 * s, duck: pick };
      }

      Object.assign(window, { bb, bbView, bbRowY, bbPrepareCoachShowcase, bbGetCoachTarget, bbRender, bbResize, bbUpdate, renderBebekMenu, startBebekMatch });
      if (window._gnMarkGameReady) window._gnMarkGameReady('bebek');
})();

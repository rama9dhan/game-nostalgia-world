(() => {
  'use strict';
/* =====================================================================
         9I. LEMPAR KALENG ENGINE (Pasar Malam Smash the Can: Stacking Physics)
         ===================================================================== */

      const KN_CHAPTERS = [
        { id: 0, nameId: 'Lapak Pemula (1–10)', nameEn: 'Starter Booth (1–10)', start: 1, end: 10 },
        { id: 1, nameId: 'Kaleng Pasir (11–20)', nameEn: 'Sand Cans (11–20)', start: 11, end: 20 },
        { id: 2, nameId: 'Menara Kembar (21–30)', nameEn: 'Twin Towers (21–30)', start: 21, end: 30 },
        { id: 3, nameId: 'Kaleng Petasan (31–40)', nameEn: 'Boom Cans (31–40)', start: 31, end: 40 },
        { id: 4, nameId: 'Raja Pasar Malam (41–50)', nameEn: 'Fair Master (41–50)', start: 41, end: 50 }
      ];

      window.knActiveChapter = window.knActiveChapter || 0;

      function buildKalengLevelSpec(lvl) {
        const sp = applyDifficultyToSpec(_raw_buildKalengLevelSpec(lvl));
        // stars = balls you still hold when the last can drops (relative to this level's ball count)
        sp.star3Left = Math.max(2, Math.round(sp.maxBalls * 0.34));
        sp.star2Left = Math.max(1, Math.round(sp.maxBalls * 0.14));
        return sp;
      }
      // v46: hand-built stack layouts. Every upper can rests either on one can (same col)
      // or straddles two cans (col ±0.5), so stacks are physically supported.
      const KN_SHAPES = {
        pyr: (n, x0 = 0, r0 = 0) => { const o = []; for (let r = 0; r < n; r++) for (let i = 0; i < n - r; i++) o.push({ col: x0 + i - (n - r - 1) / 2, row: r0 + r }); return o; },
        wall: (w, hgt, x0 = 0) => { const o = []; for (let r = 0; r < hgt; r++) for (let i = 0; i < w; i++) o.push({ col: x0 + i - (w - 1) / 2, row: r }); return o; },
        tower: (x, hgt, r0 = 0) => { const o = []; for (let r = 0; r < hgt; r++) o.push({ col: x, row: r0 + r }); return o; },
      };
      const KN_LAYOUTS = {
        pyr3: () => KN_SHAPES.pyr(3),
        wall42: () => KN_SHAPES.wall(4, 2),
        duo: () => [...KN_SHAPES.pyr(2, -1.6), ...KN_SHAPES.pyr(2, 1.6), ...KN_SHAPES.tower(0, 2)],
        pyr4: () => KN_SHAPES.pyr(4),
        wall33: () => KN_SHAPES.wall(3, 3),
        stairs: () => [...KN_SHAPES.tower(-1.5, 1), ...KN_SHAPES.tower(-0.5, 2), ...KN_SHAPES.tower(0.5, 3), ...KN_SHAPES.tower(1.5, 4)],
        twin3: () => [...KN_SHAPES.pyr(3, -1.6), ...KN_SHAPES.pyr(3, 1.6)],
        pyr4top: () => [...KN_SHAPES.pyr(4), { col: 0, row: 4 }],
        pyr5: () => KN_SHAPES.pyr(5),
        wall43: () => KN_SHAPES.wall(4, 3),
        towers3: () => [...KN_SHAPES.tower(-1.6, 3), ...KN_SHAPES.tower(0, 3), ...KN_SHAPES.tower(1.6, 3)],
        castle: () => [...KN_SHAPES.wall(5, 2), ...KN_SHAPES.tower(-2, 2, 2), ...KN_SHAPES.tower(2, 2, 2), { col: 0, row: 2 }],
        wall53: () => KN_SHAPES.wall(5, 3),
        valley: () => [...KN_SHAPES.tower(-2, 4), ...KN_SHAPES.tower(-1, 3), ...KN_SHAPES.tower(0, 2), ...KN_SHAPES.tower(1, 3), ...KN_SHAPES.tower(2, 4)],
        pyr4wings: () => [...KN_SHAPES.pyr(4), ...KN_SHAPES.tower(-2.6, 2), ...KN_SHAPES.tower(2.6, 2)],
        pyr5top: () => [...KN_SHAPES.pyr(5), { col: 0, row: 5 }],
        fort: () => [...KN_SHAPES.wall(6, 1), ...KN_SHAPES.pyr(5, 0, 1)],
        twinTall: () => [...KN_SHAPES.wall(2, 4, -1.8), ...KN_SHAPES.wall(2, 4, 1.8)],
      };
      // [layout, heavy chance, boom chance, gold?, moving?]
      const KN_LEVELS = [
        // Ch1 Lapak Pemula: learn aiming, stacks grow 6 -> 15
        ['pyr3',0,0,1,0], ['wall42',0,0,0,0], ['duo',0,0,1,0], ['pyr4',0,0,0,0], ['wall33',0,0,1,0],
        ['stairs',0,0,0,0], ['twin3',0,0,1,0], ['pyr4top',0,0,1,0], ['wall43',0,0,0,0], ['pyr5',0,0,1,0],
        // Ch2 Kaleng Pasir: heavy sand cans at the base
        ['pyr4',.35,0,1,0], ['towers3',.3,0,0,0], ['twin3',.35,0,1,0], ['castle',.3,0,1,0], ['wall43',.4,0,0,0],
        ['stairs',.35,0,1,0], ['pyr5',.35,0,0,0], ['valley',.3,0,1,0], ['pyr4wings',.4,0,1,0], ['pyr5top',.45,0,1,0],
        // Ch3 Menara Kembar: the shelf starts sliding
        ['pyr4',.2,0,1,1], ['twinTall',.25,0,0,1], ['towers3',.3,0,1,1], ['twin3',.3,0,0,1], ['castle',.3,0,1,1],
        ['wall53',.3,0,0,1], ['stairs',.35,0,1,1], ['valley',.35,0,0,1], ['pyr4wings',.4,0,1,1], ['fort',.4,0,1,1],
        // Ch4 Kaleng Petasan: red boom cans blast their neighbours (use them!)
        ['pyr5',.3,.18,1,0], ['wall53',.35,.15,0,0], ['fort',.3,.14,1,0], ['twinTall',.35,.2,0,1], ['castle',.4,.18,1,1],
        ['valley',.4,.16,0,0], ['pyr5top',.4,.15,1,1], ['castle',.45,.2,1,1], ['pyr4wings',.45,.16,0,1], ['fort',.45,.15,1,1],
        // Ch5 Raja Pasar Malam: everything combined, biggest builds
        ['wall53',.45,.12,1,1], ['pyr5top',.5,.12,1,1], ['valley',.5,.12,1,1], ['fort',.5,.12,0,1], ['castle',.5,.14,1,1],
        ['twinTall',.5,.15,1,1], ['pyr4wings',.55,.12,1,1], ['wall53',.55,.12,0,1], ['fort',.55,.12,1,1], ['pyr5top',.6,.12,1,1],
      ];
      // Balls per level (Normal difficulty), tuned from simulated throws: a casual player with
      // typical aiming error clears 3 of 4 tries with balls to spare; Easy/Hard/Extra Hard scale this.
      const KN_BALLS_TABLE = [6, 7, 7, 7, 7, 7, 8, 7, 7, 8, 9, 8, 11, 10, 10, 10, 13, 12, 10, 10, 7, 7, 7, 10, 7, 7, 8, 8, 9, 7, 8, 7, 6, 7, 10, 9, 10, 10, 10, 8, 8, 7, 9, 10, 8, 9, 10, 8, 8, 10];
      function _raw_buildKalengLevelSpec(lvl) {
        const rand = mulberry32(lvl * 3917 + 202604);
        const L = Math.max(1, Math.min(KN_LEVELS.length, lvl));
        const row = KN_LEVELS[L - 1];
        const extra = Math.max(0, lvl - KN_LEVELS.length); // endless waves past 50
        const chap = Math.floor((L - 1) / 10);
        const slots = KN_LAYOUTS[row[0]]();
        const maxRow = Math.max(...slots.map(s => s.row));
        const cansSpec = slots.map((s, idx) => {
          let kind = 'normal';
          const isTop = s.row === maxRow;
          if (row[1] > 0 && s.row === 0 && rand() < row[1]) kind = 'heavy';
          else if (row[2] > 0 && s.row >= 1 && !isTop && rand() < row[2]) kind = 'boom';
          return { col: s.col, row: s.row, kind };
        });
        if (row[3]) {
          const tops = cansSpec.filter(c => c.row === maxRow);
          const g = tops[Math.floor(rand() * tops.length)];
          if (g) g.kind = 'gold';
        }
        // Balls: about one ball per 2.3-3 cans (one good hit usually drops several), generous
        // early, tighter later; heavy cans cost a bit more. Difficulty mode scales this again.
        const n = cansSpec.length;
        const heavyN = cansSpec.filter(c => c.kind === 'heavy').length;
        const perBall = [2.3, 2.6, 2.7, 2.9, 3.0][chap];
        const slack = [2, 2, 1, 1, 1][chap];
        const maxBalls = extra > 0
          ? Math.max(5, Math.ceil(n / perBall) + Math.ceil(heavyN * 0.35) + slack - Math.min(2, Math.floor(extra / 8)))
          : KN_BALLS_TABLE[L - 1];
        const moving = !!row[4] || extra > 0;
        const moveAmp = moving ? Math.min(44, 14 + (L - 21 + extra) * 0.9) : 0;
        const moveSpeed = moving ? Math.min(1.5, 0.6 + (L - 21 + extra) * 0.028) : 0;
        return { level: lvl, layout: row[0], cansSpec, maxBalls, moveAmp: Math.max(0, moveAmp), moveSpeed: Math.max(0, moveSpeed), star2Left: 1, star3Left: 2 };
      }

      const knCanvas = document.getElementById('kaleng-canvas');
      const knCtx = knCanvas.getContext('2d', { alpha: false });
      const knView = { w: 360, h: 640, dpr: 1, cx: 180, scale: 1, shelfY: 340, shelfW: 260, ballY: 530 };

      const kn = {
        mode: 'level', // 'level' | 'daily' | 'endless'
        level: 1,
        wave: 1,
        endlessCans: 0,
        spec: null,
        phase: 'playing', // 'playing' | 'settling' | 'paused' | 'ended'
        phaseBeforePause: 'playing',
        ballsLeft: 4,
        totalCans: 6,
        fallenCans: 0,
        shelfPhase: 0,
        shelfOffX: 0,
        cans: [],
        flyingBalls: [],
        readyBall: true,
        reloadTimer: 0,
        settleTimer: 0,
        particles: [],
        popTexts: [],
        time: 0,
        shakeTime: 0,
        shakeAmp: 0,

        pointerId: null,
        swiping: false,
        swipeStart: { x: 0, y: 0 },
        swipeCur: { x: 0, y: 0 }
      };

      function knResize() {
        const prevCx = knView.cx;
        const prevShelfY = knView.shelfY;
        const prevScale = knView.scale || 1;
        const w = Math.max(1, window.innerWidth);
        const h = Math.max(1, window.innerHeight);
        const dpr = getTargetDpr();
        knView.w = w;
        knView.h = h;
        knView.dpr = dpr;
        knCanvas.width = Math.round(w * dpr);
        knCanvas.height = Math.round(h * dpr);

        knView.cx = w * 0.5;
        knView.scale = Math.min(w / 390, h / 690);
        const sb = gnSafeBounds('view-kaleng', { minTop: 94, minBot: 60 });
        knView.ballY = Math.min(h - sb.bot - 36, h * 0.82);
        knView.shelfY = Math.max(sb.top + 175, Math.min(knView.ballY - 122, h * 0.53));
        knView.shelfW = Math.min(w - 58, 286 * knView.scale);

        if (kn.cans && kn.cans.length && prevScale > 0) {
          const ratio = knView.scale / prevScale;
          for (const c of kn.cans) {
            c.x = knView.cx + (c.x - prevCx) * ratio;
            c.y = knView.shelfY + (c.y - prevShelfY) * ratio;
            c.w *= ratio;
            c.h *= ratio;
          }
        }
      }

      // v46: level tile preview = stack silhouette + balls + moving-shelf marker
      function knLevelPreviewHtml(lvl) {
        let sp; try { sp = buildKalengLevelSpec(lvl); } catch (_) { return ''; }
        const cs = sp.cansSpec || [];
        if (!cs.length) return '';
        const minC = Math.min(...cs.map(c => c.col)), maxC = Math.max(...cs.map(c => c.col));
        const rows = Math.max(...cs.map(c => c.row)) + 1;
        const U = 10, cw = 8.6, ch = 10.4, W = (maxC - minC + 1) * U, Hh = rows * (ch + 0.8);
        const col = k => k === 'heavy' ? '#7b8794' : k === 'boom' ? '#e0483b' : k === 'gold' ? '#f2b630' : 'currentColor';
        const rects = cs.map(c => `<rect x="${((c.col - minC) * U + (U - cw) / 2).toFixed(1)}" y="${(Hh - (c.row + 1) * (ch + 0.8)).toFixed(1)}" width="${cw}" height="${ch}" rx="1.6" fill="${col(c.kind)}" opacity="${c.kind === 'normal' ? 0.62 : 1}"/>`).join('');
        const svg = `<svg class="kn-lvl-shape" viewBox="-1 -1 ${W + 2} ${Hh + 2}" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${rects}</svg>`;
        const move = sp.moveAmp > 0 ? `<span class="kn-lvl-move" title="${settings.lang === 'en' ? 'Sliding shelf' : 'Rak bergeser'}"></span>` : '';
        return `${svg}<span class="kn-lvl-meta"><span class="kn-lvl-balls"><i></i>${sp.maxBalls}</span>${move}</span>`;
      }

      function renderKalengMenu() {
        document.getElementById('kn-bank-stars').textContent = String(getAvailableStars());
        document.getElementById('knm-progress-title').textContent = `Level ${meta.knLevels.highestUnlocked} / ${KN_TOTAL_LEVELS}`;
        document.getElementById('knm-progress-stars').textContent = t('starsProgress')(getKalengLevelStars(), KN_TOTAL_LEVELS * 3);
        document.getElementById('btn-knm-continue').textContent = t('continueLvl')(meta.knLevels.highestUnlocked);

        const done = isDailyDone('kaleng');
        const db = document.getElementById('kn-daily-badge');
        db.textContent = done ? t('dailyDone') : '+3 ';
        db.classList.toggle('done', done);
        document.getElementById('kn-daily-sub').textContent = getTodayKey();

        document.getElementById('kn-endless-badge').textContent = `Best W${meta.knEndless.bestWave}`;
        document.getElementById('kn-endless-sub').textContent =
          settings.lang === 'en' ? `Best ${meta.knEndless.bestCans} cans` : `Rekor ${meta.knEndless.bestCans} kaleng`;

        renderShopDots('knm-ball-dots', KN_BALLS, 'canball', settings.knBallId, 'knBallId', 'knm-ball-name', renderKalengMenu);

        const tabsEl = document.getElementById('kn-chapter-tabs');
        tabsEl.innerHTML = '';
        KN_CHAPTERS.forEach(ch => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `chapter-tab${knActiveChapter === ch.id ? ' active' : ''}`;
          btn.textContent = settings.lang === 'en' ? ch.nameEn : ch.nameId;
          btn.addEventListener('click', () => { sound.unlock(); sound.playUiTap(); knActiveChapter = ch.id; renderKalengMenu(); });
          tabsEl.appendChild(btn);
        });

        const ch = KN_CHAPTERS[knActiveChapter] || KN_CHAPTERS[0];
        const grid = document.getElementById('kn-level-grid');
        grid.innerHTML = '';
        for (let lvl = ch.start; lvl <= ch.end; lvl++) {
          const unlocked = !!settings.unlockAll || (lvl <= meta.knLevels.highestUnlocked);
          const earned = Number(meta.knLevels.stars[String(lvl)]) || 0;
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `lvl-btn kn-lvl${unlocked ? '' : ' locked'}${lvl === meta.knLevels.highestUnlocked ? ' current' : ''}`;
          if (unlocked) {
            const starsHtml = [1, 2, 3].map(n => `<span class="${n <= earned ? 'on' : ''}"></span>`).join('');
            btn.innerHTML = `${knLevelPreviewHtml(lvl)}<span class="lvl-num">${lvl}</span><span class="lvl-stars">${starsHtml}</span>`;
            btn.addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startKalengMatch('level', lvl); });
          } else {
            btn.innerHTML = `${knLevelPreviewHtml(lvl)}<span class="lvl-num">${lvl}</span><span class="lvl-lock"><svg class="ui-ico" style="width:12px;height:12px;" viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"></rect><path d="M8 11V7a4 4 0 0 1 8 0v4"></path></svg></span>`;
            btn.addEventListener('click', () => showToast(settings.lang === 'en' ? `Clear Level ${lvl - 1} to unlock!` : `Kelarin Level ${lvl - 1} dulu ya!`, 1500));
          }
          grid.appendChild(btn);
        }
        let lg = document.getElementById('kn-level-legend');
        if (!lg) { lg = document.createElement('p'); lg.id = 'kn-level-legend'; lg.className = 'kn-level-legend'; grid.after(lg); }
        lg.innerHTML = settings.lang === 'en'
          ? '<span><i class="b"></i>balls</span><span><i class="h"></i>heavy</span><span><i class="x"></i>firecracker</span><span><i class="g"></i>gold +1 ball</span><span> sliding shelf</span>'
          : (settings.lang === 'en' ? '<span><i class="b"></i>balls</span><span><i class="h"></i>heavy</span><span><i class="x"></i>firecracker</span><span><i class="g"></i>gold +1 ball</span><span> sliding shelf</span>' : '<span><i class="b"></i>bola</span><span><i class="h"></i>berat</span><span><i class="x"></i>petasan</span><span><i class="g"></i>emas +1 bola</span><span> rak bergeser</span>');
      }

      function knUpdateHud(bumpCan = false) {
        const bEl = document.getElementById('kn-balls-val');
        const cEl = document.getElementById('kn-cans-val');
        bEl.textContent = String(kn.ballsLeft);
        bEl.classList.toggle('low', kn.ballsLeft <= 1);
        cEl.textContent = `${kn.fallenCans}/${kn.totalCans}`;
        if (bumpCan) { cEl.classList.remove('bump'); void cEl.offsetWidth; cEl.classList.add('bump'); }
      }

      function knSpawnWave(spec, keepBalls = false) {
        kn.spec = spec;
        if (!keepBalls) kn.ballsLeft = spec.maxBalls;
        kn.shelfPhase = 0;
        kn.shelfOffX = 0;
        kn.flyingBalls = [];
        kn.readyBall = true;
        kn.reloadTimer = 0;
        kn.settleTimer = 0;
        kn.fallenCans = 0;
        kn.particles = [];
        kn.popTexts = [];
        kn.phase = 'playing';

        // v46: shrink cans if a tall/wide build would not fit between the HUD and the shelf
        const knRows = Math.max(...spec.cansSpec.map(c => c.row)) + 1;
        const knCols = Math.max(...spec.cansSpec.map(c => c.col)) - Math.min(...spec.cansSpec.map(c => c.col)) + 1;
        const knSb = gnSafeBounds('view-kaleng', { minTop: 94, minBot: 60 });
        const knAvailH = Math.max(120, knView.shelfY - (knSb.top + 34));
        const knAvailW = Math.max(160, knView.shelfW - 10);
        const knFit = Math.min(1, knAvailH / (knRows * 47 * knView.scale), knAvailW / (knCols * 40 * knView.scale));
        const cw = 36 * knView.scale * knFit;
        const ch = 46 * knView.scale * knFit;
        const gap = 4 * knView.scale * knFit;
        const palette = ['#d9483b', '#2b82d9', '#2ea85a', '#f29f05', '#964ec2'];

        kn.cans = spec.cansSpec.map((cs, idx) => ({
          id: idx,
          x: knView.cx + cs.col * (cw + gap),
          y: knView.shelfY - ch * 0.5 - cs.row * (ch + 1),
          vx: 0,
          vy: 0,
          ang: 0,
          vAng: 0,
          w: cw,
          h: ch,
          kind: cs.kind,
          mass: cs.kind === 'heavy' ? 1.85 : 1.0,
          color: cs.kind === 'gold' ? '#f5b822' : (cs.kind === 'heavy' ? '#475569' : (cs.kind === 'boom' ? '#dc2626' : palette[idx % palette.length])),
          colorIdx: (idx * 5 + cs.row * 2 + Math.abs(Math.round(cs.col || 0))) % 6,
          hit: false,
          fallen: false,
          exploded: false,
          alpha: 1
        }));
        kn.totalCans = kn.cans.length;
        knUpdateHud(false);
      }

      function startKalengMatch(mode = 'level', lvl = 1) {
        closeOverlays();
        kn.mode = mode;
        kn.wave = 1;
        kn.endlessCans = 0;
        kn.swiping = false;
        kn.pointerId = null;

        let spec;
        if (mode === 'daily') {
          const dLvl = 12 + (getDailySeed(101) % 34);
          kn.level = dLvl;
          spec = buildKalengLevelSpec(dLvl);
          document.getElementById('kn-hud-tag').textContent = 'DAILY';
        } else if (mode === 'endless') {
          kn.level = 1;
          spec = buildKalengLevelSpec(2);
          spec.maxBalls = 6;
          document.getElementById('kn-hud-tag').textContent = 'WAVE 1';
        } else {
          kn.level = Math.max(1, Math.min(KN_TOTAL_LEVELS, lvl));
          spec = buildKalengLevelSpec(kn.level);
          document.getElementById('kn-hud-tag').textContent = `LVL ${kn.level}`;
        }

        const bDef = KN_BALLS.find(b => b.id === settings.knBallId) || KN_BALLS[0];
        document.getElementById('kn-hud-dot').style.background = bDef.dotBg;
        document.getElementById('kn-hint-pill').classList.remove('fade');

        showView('kaleng');
        knResize();
        knSpawnWave(spec, false);

        if (typeof gnCoachMaybeStart === 'function') gnCoachMaybeStart('kaleng');
      }

      function knSpawnPop(x, y, text, color = '#ffe082') {
        kn.popTexts.push({ x, y, vy: -46, text, color, life: 0, maxLife: 0.9 });
      }

      function knSpawnSparks(x, y, col, count = 12) {
        for (let i = 0; i < count; i++) {
          const a = Math.random() * Math.PI * 2;
          const spd = 45 + Math.random() * 145;
          kn.particles.push({ x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 45, r: 2.2 + Math.random() * 3.4, color: col, life: 0, maxLife: 0.42 + Math.random() * 0.25 });
        }
      }

      function knComputeThrow(dx, dy) {
        const upDist = Math.max(40, -dy);
        const normUp = Math.min(1.4, Math.max(0.42, upDist / (knView.h * 0.34)));
        const flightTime = 0.44 - Math.min(0.14, (normUp - 0.5) * 0.16);
        const targetX = knView.cx + dx * 1.48;
        const targetY = knView.shelfY - (normUp - 0.35) * 245 * knView.scale;
        const g = 620 * knView.scale;
        const vx = (targetX - knView.cx) / flightTime;
        const vy = (targetY - knView.ballY - 0.5 * g * flightTime * flightTime) / flightTime;
        const vz = 1.0 / flightTime;
        return { vx, vy, vz, g, flightTime, power: Math.min(1, normUp / 1.15), targetX, targetY };
      }

      function knLaunchBall(dx, dy) {
        if (!kn.readyBall || kn.ballsLeft <= 0 || kn.phase !== 'playing') return;
        const v = knComputeThrow(dx, dy);
        kn.ballsLeft -= 1;
        kn.readyBall = false;
        kn.reloadTimer = 0.55;
        kn.flyingBalls.push({
          x: knView.cx, y: knView.ballY, z: 0,
          vx: v.vx, vy: v.vy, vz: v.vz, g: v.g,
          rot: 0, vrot: (dx >= 0 ? 1 : -1) * 10,
          power: v.power, hitDone: false, alpha: 1
        });
        document.getElementById('kn-hint-pill').classList.add('fade');
        sound.playWhoosh();
        knUpdateHud(false);
      }

      function knExplodeCan(can) {
        if (can.exploded) return;
        can.exploded = true;
        sound.playCanBoom();
        kn.shakeTime = 0.2;
        if (window.MangaFX) {
          window.MangaFX.impact('kaleng', can.x, can.y, { dur: 0.085, speed: 0.9 });
          window.MangaFX.word('kaleng', 'BOOM!!', can.x, can.y - 16, { color: '#ff2e3b', size: 38, shards: 16 });
        }
        kn.shakeAmp = 7;
        doVibrate([20, 24, 24]);
        knSpawnSparks(can.x, can.y, '#ff9d2e', 22);
        knSpawnPop(can.x, can.y - 20, 'DUAR! ', '#ff9d2e');
        for (const other of kn.cans) {
          if (other.fallen) continue;
          const dx = other.x - can.x;
          const dy = other.y - can.y;
          const dist = Math.hypot(dx, dy) || 1;
          if (dist < 130 * knView.scale) {
            const f = (1 - dist / (130 * knView.scale)) * 420 / other.mass;
            other.vx += (dx / dist) * f + (Math.random() - 0.5) * 90;
            other.vy -= 140 + f * 0.45;
            other.vAng += (dx >= 0 ? 1 : -1) * (5 + Math.random() * 5);
            other.hit = true;
          }
        }
      }

      function knAdvanceEndlessWave() {
        kn.wave += 1;
        kn.ballsLeft = Math.min(10, kn.ballsLeft + 3);
        if (kn.wave - 1 > meta.knEndless.bestWave) meta.knEndless.bestWave = kn.wave - 1;
        if (kn.endlessCans > meta.knEndless.bestCans) meta.knEndless.bestCans = kn.endlessCans;
        if ((kn.wave - 1) % 2 === 0) {
          meta.bonusStars += 1;
          showToast(`Wave ${kn.wave}! +3 Bola & +1  Bonus!`, 2300);
        } else {
          showToast(`Wave ${kn.wave}! +3 Bola Bonus!`, 2000);
        }
        saveMeta();
        sound.playEnd(true);
        const nextSpec = buildKalengLevelSpec(Math.min(KN_TOTAL_LEVELS, kn.wave * 3 + 1));
        kn.level = nextSpec.level;
        document.getElementById('kn-hud-tag').textContent = `WAVE ${kn.wave}`;
        knSpawnWave(nextSpec, true);
      }

      function knFinishMatch(isWin) {
        kn.phase = 'ended';
        kn.swiping = false;
        kn.pointerId = null;
        const nextBtn = document.getElementById('btn-kn-end-next');
        nextBtn.style.display = 'none';

        if (kn.mode === 'endless') {
          window.gnReportWin?.('kaleng',!!(isWin)); sound.playEnd(isWin);
          if (kn.wave > meta.knEndless.bestWave) meta.knEndless.bestWave = kn.wave;
          if (kn.endlessCans > meta.knEndless.bestCans) meta.knEndless.bestCans = kn.endlessCans;
          saveMeta();
          document.getElementById('kn-end-badge').textContent = `Endless • Wave ${kn.wave}`;
          document.getElementById('kn-end-title').textContent = settings.lang === 'en' ? 'OUT OF BALLS!' : 'HABIS BOLA!';
          document.getElementById('kn-end-stars').innerHTML = `<span class="on"></span>`;
          document.getElementById('kn-end-sub').textContent = t('knEndlessSub')(kn.wave, kn.endlessCans);
          document.getElementById('kn-end-cans').textContent = String(kn.endlessCans);
          document.getElementById('kn-end-balls').textContent = `W${kn.wave}`;
        } else {
          const prog = kn.totalCans > 0 ? (kn.fallenCans / kn.totalCans) : 0;
          const partial = !isWin && kn.mode === 'level' && prog >= 0.45;
          if (partial) isWin = true;
          window.gnReportWin?.('kaleng',!!(isWin)); sound.playEnd(isWin);
          let earned = 0;
          if (isWin) {
            if (kn.mode === 'daily') {
              earned = 3;
              claimDailyBonus('kaleng');
            } else {
              if (partial) earned = 1;
              else {
                earned = 1;
                if (kn.ballsLeft >= kn.spec.star2Left) earned = 2;
                if (kn.ballsLeft >= kn.spec.star3Left) earned = 3;
              }
              const prev = Number(meta.knLevels.stars[String(kn.level)]) || 0;
              if (earned > prev) meta.knLevels.stars[String(kn.level)] = earned;
              if (kn.level >= meta.knLevels.highestUnlocked && kn.level < KN_TOTAL_LEVELS) {
                meta.knLevels.highestUnlocked = kn.level + 1;
              }
              saveMeta();
              if (kn.level < KN_TOTAL_LEVELS) {
                nextBtn.style.display = '';
                nextBtn.textContent = `${t('nextLevel')} (${kn.level + 1})`;
              }
            }
          }
          const pct = Math.min(99, Math.round(prog * 100));
          document.getElementById('kn-end-badge').textContent = kn.mode === 'daily' ? `${t('dailyTitle')} • ${getTodayKey()}` : `Level ${kn.level}`;
          document.getElementById('kn-end-title').textContent = partial
            ? (settings.lang === 'en' ? 'NICE RUN!' : 'LUMAYAN! LULUS')
            : (isWin ? (settings.lang === 'en' ? 'ALL DOWN!' : 'RUNTUH SEMUA!') : (settings.lang === 'en' ? 'OUT OF BALLS' : 'HABIS BOLA'));
          document.getElementById('kn-end-stars').innerHTML = [1, 2, 3].map(n => `<span class="${n <= earned ? 'on' : ''}"></span>`).join('');
          document.getElementById('kn-end-sub').textContent = partial
            ? (settings.lang === 'en' ? `Level cleared! You knocked down ${pct}% of the cans. Try again for more stars!` : `Level lulus! ${pct}% kaleng sukses dijatuhin. Coba lagi buat dapet bintang lebih banyak!`)
            : (isWin ? t('knWinSub') : t('knLoseSub'));
          document.getElementById('kn-end-cans').textContent = `${kn.fallenCans}/${kn.totalCans}`;
          document.getElementById('kn-end-balls').textContent = String(kn.ballsLeft);
        }
        document.getElementById('overlay-kn-end').classList.remove('hidden');
      }

      function knUpdate(dt) {
        if (kn.phase === 'paused' || kn.phase === 'ended') { kn.swiping = false; kn.pointerId = null; return; }
        kn.time += dt;
        if (kn.shakeTime > 0) kn.shakeTime = Math.max(0, kn.shakeTime - dt);

        // Moving shelf on Chapter 3+ (Levels 21+)
        const prevOff = kn.shelfOffX;
        if (kn.spec.moveAmp > 0) {
          kn.shelfPhase += dt * kn.spec.moveSpeed;
          kn.shelfOffX = Math.sin(kn.shelfPhase) * kn.spec.moveAmp * knView.scale;
        }
        const shelfDx = kn.shelfOffX - prevOff;

        if (!kn.readyBall && kn.ballsLeft > 0) {
          kn.reloadTimer -= dt;
          if (kn.reloadTimer <= 0) kn.readyBall = true;
        }

        const shelfL = knView.cx + kn.shelfOffX - knView.shelfW * 0.5;
        const shelfR = knView.cx + kn.shelfOffX + knView.shelfW * 0.5;
        const bDef = KN_BALLS.find(x => x.id === settings.knBallId) || KN_BALLS[0];

        // Update flying balls
        for (let i = kn.flyingBalls.length - 1; i >= 0; i--) {
          const b = kn.flyingBalls[i];
          const prevZ = b.z;
          b.x += b.vx * dt;
          b.y += b.vy * dt;
          b.z += b.vz * dt;
          b.vy += b.g * dt;
          b.rot += b.vrot * dt;

          // Impact plane at z >= 1.0!
          if (!b.hitDone && prevZ < 1.0 && b.z >= 1.0) {
            b.hitDone = true;
            const blastR = 30 * knView.scale * bDef.blastR;
            let hitAny = false;

            for (const c of kn.cans) {
              if (c.fallen) continue;
              const dx = c.x - b.x;
              const dy = c.y - b.y;
              const dist = Math.hypot(dx, dy);
              if (dist < blastR + c.w * 0.46) {
                hitAny = true;
                const falloff = Math.max(0.22, 1 - dist / (blastR + c.w * 0.65));
                const effMass = c.kind === 'heavy' ? c.mass * 1.45 : c.mass;
                const imp = (250 + b.power * 265) * bDef.power * falloff / effMass;
                const pushX = dx === 0 ? (Math.random() - 0.5) * 35 : (dx / (dist || 1)) * imp * 0.92;
                c.vx += pushX + b.vx * 0.30;
                c.vy -= (65 + imp * 0.36);
                // Real off-center impact torque! (Hitting high tips strongly, hitting center shoves!)
                const lever = Math.max(-1, Math.min(1, -dy / (c.h * 0.5)));
                c.vAng += (dx >= 0 ? 1 : -1) * (3.2 + Math.abs(lever) * 5.2) * falloff / effMass;
                c.hit = true;
                if (c.kind === 'boom') knExplodeCan(c);
              }
            }

            if (hitAny) {
              b.vx = -b.vx * 0.28 + (Math.random() - 0.5) * 80;
              b.vy = -140;
              b.vz = -0.35;
              sound.playCanClatter(0.95, false);
              kn.shakeTime = 0.14;
              kn.shakeAmp = 4.5;
              doVibrate(14);
              knSpawnSparks(b.x, b.y, '#ffe8b8', 12);
            } else {
              sound.playStoneThud(220);
            }
          }

          if (b.y > knView.h + 70 || b.z > 1.8) kn.flyingBalls.splice(i, 1);
        }

        // Update cans (gravity, shelf support, stacking support, can-to-can knocks & knockdowns!)
        let anyCanMoving = false;
        // Sort bottom-to-top so lower cans support upper cans cleanly
        const order = kn.cans.slice().sort((a, b) => b.y - a.y);

        for (const c of order) {
          if (c.fallen) {
            c.vy += 900 * dt;
            c.x += c.vx * dt;
            c.y += c.vy * dt;
            c.ang += c.vAng * dt;
            // Realistic bounce on foreground wooden counter before tumbling off!
            const floorY = knView.ballY + 14;
            if (!c.bounced && c.y + c.h * 0.45 >= floorY && c.vy > 80) {
              c.bounced = true;
              c.y = floorY - c.h * 0.45;
              c.vy = -c.vy * 0.38;
              c.vx *= 0.78;
              c.vAng *= 1.15;
              sound.playCanClatter(0.45, c.kind === 'gold');
            }
            c.alpha = Math.max(0, c.alpha - dt * 1.15);
            continue;
          }

          // Carry resting cans with moving shelf
          const onShelfX = c.x > shelfL - c.w * 0.3 && c.x < shelfR + c.w * 0.3;
          if (!c.hit && Math.abs(c.vx) < 8 && Math.abs(c.vy) < 8) {
            c.x += shelfDx;
          }

          c.vy += 820 * knView.scale * dt;
          c.x += c.vx * dt;
          c.y += c.vy * dt;
          c.ang += c.vAng * dt;

          // Shelf collision
          if (onShelfX && c.y + c.h * 0.5 >= knView.shelfY && c.vy >= 0 && c.y < knView.shelfY + 12) {
            c.y = knView.shelfY - c.h * 0.5;
            if (Math.abs(c.vy) > 95) sound.playCanClatter(Math.min(0.8, Math.abs(c.vy) / 380), c.kind === 'gold');
            c.vy = -c.vy * 0.18;
            if (Math.abs(c.vy) < 16) c.vy = 0;
            c.vx *= Math.pow(0.84, dt * 60);
            c.vAng *= Math.pow(0.86, dt * 60);
            // If tilted past tipping point, gravity tips it over!
            if (Math.abs(c.ang) > 0.38) {
              c.vAng += Math.sign(c.ang) * 9 * dt;
              c.vx += Math.sign(c.ang) * 110 * dt;
            }
          }

        }

        // Can-to-can stacking & side collision (unique pairs j = i + 1; order is bottom-to-top)
        const stackFric = 1 - Math.pow(0.65, dt * 60);
        for (let i = 0; i < order.length; i++) {
          const c = order[i];
          if (c.fallen) continue;
          for (let j = i + 1; j < order.length; j++) {
            const o = order[j];
            if (o.fallen) continue;
            const dx = o.x - c.x;
            const dy = o.y - c.y;
            const ox = (c.w + o.w) * 0.48 - Math.abs(dx);
            const oy = (c.h + o.h) * 0.49 - Math.abs(dy);
            if (ox > 0 && oy > 0) {
              if (oy < ox) {
                const top = dy < 0 ? o : c;
                const bot = dy < 0 ? c : o;
                if (top.vy >= 0) {
                  top.y = bot.y - (top.h + bot.h) * 0.49;
                  top.vy = Math.min(top.vy, bot.vy);
                  top.vx += (bot.vx - top.vx) * stackFric;
                  if (Math.abs(bot.ang) > 0.25) {
                    top.vAng += bot.ang * 5 * dt;
                    top.vx += bot.ang * 85 * dt;
                  }
                }
              } else {
                const push = ox * 0.5;
                const sgn = dx >= 0 ? 1 : -1;
                o.x += sgn * push;
                c.x -= sgn * push;
                const rvx = o.vx - c.vx;
                if (rvx * sgn < 0) {
                  const imp = Math.abs(rvx) * 0.65;
                  o.vx += sgn * imp / o.mass;
                  c.vx -= sgn * imp / c.mass;
                  c.vAng -= sgn * imp * 0.015;
                  c.hit = true;
                  o.hit = true;
                  if (imp > 50) sound.playCanClatter(imp / 300, o.kind === 'gold' || c.kind === 'gold');
                }
              }
            }
          }
        }

        // Check Knocked Down! (fell below shelf OR tipped past 68 deg while moving)
        for (const c of order) {
          if (c.fallen) continue;
          const knockedOff = c.y > knView.shelfY + 20 || Math.abs(c.ang) > 1.15;
          if (knockedOff) {
            c.fallen = true;
            c.vy = Math.max(c.vy, 90);
            kn.fallenCans += 1;
            if (kn.mode === 'endless') kn.endlessCans += 1;
            if (kn.fallenCans >= kn.totalCans) { doVibrate([40, 30, 70]); kn.shakeTime = 0.22; kn.shakeAmp = 6; } // last can down
            sound.playCanClatter(0.9, c.kind === 'gold');
            if (c.kind === 'gold') {
              kn.ballsLeft += 1;
              knSpawnPop(c.x, Math.min(c.y, knView.shelfY - 24), '+1 BOLA EMAS! ', '#ffe066');
              if (window.MangaFX) window.MangaFX.word('kaleng', 'STRIKE!!', c.x, Math.min(c.y, knView.shelfY - 24), { color: '#f59e0b', size: 34, shards: 14 });
              knSpawnSparks(c.x, Math.min(c.y, knView.shelfY), '#ffe066', 16);
              sound.playCollect(3);
            } else {
              knSpawnPop(c.x, Math.min(c.y, knView.shelfY - 20), 'JATUH! ', '#a8ff9e');
            }
            knUpdateHud(true);
          } else if (Math.hypot(c.vx, c.vy) > 14 || Math.abs(c.vAng) > 0.35) {
            anyCanMoving = true;
          }
        }

        // Check Victory or Out of Balls!
        if (kn.fallenCans >= kn.totalCans) {
          kn.settleTimer += dt;
          if (kn.settleTimer >= 0.72) {
            if (kn.mode === 'endless') knAdvanceEndlessWave();
            else knFinishMatch(true);
            return;
          }
        } else if (kn.ballsLeft <= 0 && kn.flyingBalls.length === 0 && !anyCanMoving) {
          kn.settleTimer += dt;
          if (kn.settleTimer >= 0.75) {
            knFinishMatch(false);
            return;
          }
        } else {
          kn.settleTimer = 0;
        }

        for (let i = kn.particles.length - 1; i >= 0; i--) {
          const p = kn.particles[i];
          p.life += dt;
          if (p.life >= p.maxLife) { kn.particles.splice(i, 1); continue; }
          p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 280 * dt;
        }
        for (let i = kn.popTexts.length - 1; i >= 0; i--) {
          const ft = kn.popTexts[i];
          ft.life += dt;
          if (ft.life >= ft.maxLife) { kn.popTexts.splice(i, 1); continue; }
          ft.y += ft.vy * dt; ft.vy *= Math.pow(0.95, dt * 60);
        }
      }

      function drawPasarMalamBackdrop(c, w, h, time, accent1 = '#d9362e', accent2 = '#fff5e0') {
        const curBg = (typeof gnGetActiveBgId === 'function' && typeof activeView === 'string') ? gnGetActiveBgId(activeView) : 'arcade';
        const pal = curBg === 'pasarmalam'
          ? ['#3b0d14', '#5c1922', '#2e0b10', '#d97706']
          : (curBg === 'warnet' ? ['#0b192c', '#162b47', '#0a1526', '#0ea5e9']
          : (curBg === 'joglo' ? ['#3d2312', '#5c361d', '#2b160a', '#b45309']
          : (curBg === 'pantai' ? ['#163a5f', '#245885', '#3b2b18', '#0284c7']
          : ['#18101c', '#301d1a', '#21130e', accent1])));
        if (curBg !== 'arcade') accent1 = pal[3];
        // Warm Indonesian night market stall backdrop
        const bg = c.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, pal[0]);
        bg.addColorStop(0.55, pal[1]);
        bg.addColorStop(1, pal[2]);
        c.fillStyle = bg;
        c.fillRect(0, 0, w, h);

        // Red-and-white striped Pasar Malam tarpaulin awning at top!
        const stripeW = Math.max(24, w / 11);
        const awningH = 92;
        for (let i = 0; i * stripeW < w + stripeW; i++) {
          c.fillStyle = i % 2 === 0 ? accent1 : accent2;
          c.globalAlpha = 0.85;
          c.fillRect(i * stripeW, 0, stripeW, awningH);
          // Scalloped awning bottom
          c.beginPath();
          c.arc(i * stripeW + stripeW * 0.5, awningH, stripeW * 0.5, 0, Math.PI);
          c.fill();
        }
        c.globalAlpha = 1;

        // Festoon string of warm glowing yellow Pasar Malam lightbulbs!
        c.strokeStyle = 'rgba(30, 18, 12, 0.85)';
        c.lineWidth = 2.2;
        c.beginPath();
        c.moveTo(0, awningH + 8);
        c.quadraticCurveTo(w * 0.5, awningH + 34, w, awningH + 8);
        c.stroke();

        const bulbs = 7;
        for (let i = 1; i <= bulbs; i++) {
          const f = i / (bulbs + 1);
          const bx = f * w;
          const by = awningH + 8 + Math.sin(f * Math.PI) * 26;
          const glow = 0.72 + 0.28 * Math.sin(time * 4 + i * 1.1);
          const bgd = c.createRadialGradient(bx, by + 6, 2, bx, by + 6, 28);
          bgd.addColorStop(0, `rgba(255, 232, 130, ${0.75 * glow})`);
          bgd.addColorStop(1, 'rgba(255, 190, 60, 0)');
          c.fillStyle = bgd;
          c.beginPath(); c.arc(bx, by + 6, 28, 0, Math.PI * 2); c.fill();
          c.fillStyle = '#fff5b8';
          c.beginPath(); c.arc(bx, by + 5, 5.5, 0, Math.PI * 2); c.fill();
        }
      }

      function knDrawCan(c, can) {
        if (can.alpha <= 0.01) return;
        const spr = window.KL_CANS_SPRITE;
        if (spr && spr.complete && spr.naturalWidth > 0) {
          c.save();
          c.globalAlpha = can.alpha;
          c.translate(can.x, can.y);
          const cw = spr.naturalWidth / 12;
          const ch = spr.naturalHeight;
          // Always keep each can's EXACT color cell (0..7), with smooth 3D cylindrical foreshortening when tumbling!
          let cellIdx = 0;
          if (can.kind === 'gold') cellIdx = 7;
          else if (can.kind === 'heavy') cellIdx = 6;
          else if (can.kind === 'boom') cellIdx = 0;
          else cellIdx = (typeof can.colorIdx === 'number' ? can.colorIdx : (can.id || 0)) % 6;
          const isTumbling = can.hit && (Math.abs(can.ang) > 0.25 || can.fallen || Math.abs(can.vAng) > 1.6);
          c.rotate(can.ang);
          const dw = can.w * 1.24;
          const dh = can.h * 1.22;
          if (isTumbling) {
            const pitch = (can.ang || 0) * 1.35;
            const sy3d = 0.72 + 0.28 * Math.abs(Math.cos(pitch));
            c.scale(1, sy3d);
            // 3D metallic top/bottom rim depth cue while tumbling
            c.fillStyle = 'rgba(203, 213, 225, 0.88)';
            c.strokeStyle = 'rgba(51, 65, 85, 0.7)';
            c.lineWidth = 1.2;
            const rimY = Math.sin(pitch) >= 0 ? -dh * 0.41 : dh * 0.41;
            c.beginPath();
            c.ellipse(0, rimY, dw * 0.36, Math.max(3.2, dw * 0.14 * Math.abs(Math.sin(pitch))), 0, 0, Math.PI * 2);
            c.fill(); c.stroke();
          }
          c.drawImage(spr, cellIdx * cw, 0, cw, ch, -dw * 0.5, -dh * 0.5, dw, dh);
          if (can.kind === 'boom' && !can.exploded) {
            c.fillStyle = '#fde047'; c.strokeStyle = '#991b1b'; c.lineWidth = 1.4;
            c.beginPath(); c.arc(dw * 0.28, -dh * 0.30, 5.5, 0, Math.PI * 2); c.fill(); c.stroke();
          }
          c.restore();
          return;
        }
        c.save();
        c.globalAlpha = can.alpha;
        c.translate(can.x, can.y);
        c.rotate(can.ang);
        const hw = can.w * 0.5;
        const hh = can.h * 0.5;

        // Cylindrical tin can shading
        const g = c.createLinearGradient(-hw, 0, hw, 0);
        g.addColorStop(0, 'rgba(0,0,0,0.28)');
        g.addColorStop(0.28, 'rgba(255,255,255,0.28)');
        g.addColorStop(0.65, 'rgba(0,0,0,0)');
        g.addColorStop(1, 'rgba(0,0,0,0.34)');

        c.fillStyle = can.color;
        c.fillRect(-hw, -hh, can.w, can.h);
        // Retro cream paper label band
        c.fillStyle = can.kind === 'gold' ? '#fff3b0' : (can.kind === 'heavy' ? '#94a3b8' : '#f8efd9');
        c.fillRect(-hw, -hh * 0.45, can.w, can.h * 0.48);
        c.fillStyle = g;
        c.fillRect(-hw, -hh, can.w, can.h);

        // Metallic silver top & bottom rims
        c.fillStyle = '#cbd5e1';
        c.fillRect(-hw - 1, -hh - 2, can.w + 2, 4);
        c.fillRect(-hw - 1, hh - 2, can.w + 2, 4);

        c.strokeStyle = 'rgba(26, 14, 8, 0.58)';
        c.lineWidth = 1.4;
        c.strokeRect(-hw, -hh, can.w, can.h);

        // Clean "BRAND" wordmark centered inside the label band
        const lblFont = Math.max(5.5, Math.round(can.w * 0.22));
        c.font = `900 ${lblFont}px GNWMarks,sans-serif`;
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        const bandCenterY = -hh * 0.45 + (can.h * 0.48) * 0.5;
        if (can.kind === 'gold') {
          c.fillStyle = '#92400e';
          c.fillText('EMAS', 0, bandCenterY);
        } else if (can.kind === 'boom') {
          c.fillStyle = '#dc2626';
          c.fillText('BOOM', 0, bandCenterY);
        } else if (can.kind === 'heavy') {
          c.fillStyle = '#0f172a';
          c.fillText('PASIR', 0, bandCenterY);
        } else {
          c.fillStyle = can.color;
          c.fillText('KALENG', 0, bandCenterY);
        }
        c.restore();
      }

      function knDrawBall(c, x, y, r, rot, def, keyId = 'kn-ready') {
        const bSpr = window.KL_BALLS_SPRITE;
        const bIdx = def ? ['perca', 'kasti', 'tenis', 'karet', 'besi', 'petasan'].indexOf(def.id) : 0;
        if (bSpr && bSpr.complete && bSpr.naturalWidth > 0 && bIdx >= 0) {
          const cw = bSpr.naturalWidth / 6, ch = bSpr.naturalHeight;
          c.save();
          c.translate(x, y);
          c.rotate(rot * 1.35);
          const d = r * 2.15;
          c.drawImage(bSpr, bIdx * cw, 0, cw, ch, -d * 0.5, -d * 0.5, d, d);
          c.restore();
          return;
        }
        // V35: unique per-ball keyId so ready & flying balls never collide on Safari GPU
        GNBall.drawSpin(c, x, y, r, 'cloth', def, rot * 1.6, keyId);
      }

      function knRender() {
        const c = knCtx;
        const w = knView.w;
        const h = knView.h;
        c.setTransform(knView.dpr, 0, 0, knView.dpr, 0, 0);

        let sx = 0, sy = 0;
        if (kn.shakeTime > 0) {
          const m = kn.shakeAmp * (kn.shakeTime / 0.2);
          sx = (Math.random() - 0.5) * 2 * m;
          sy = (Math.random() - 0.5) * 2 * m;
        }
        c.save();
        c.translate(sx, sy);

        const klBg = window.KL_BG_SPRITE;
        if (klBg && klBg.complete && klBg.naturalWidth > 0) {
          c.drawImage(klBg, 0, 0, w, h);
        } else {
          drawPasarMalamBackdrop(c, w, h, kn.time, '#c9382b', '#f8efd9');
          c.fillStyle = '#4a2812';
          c.fillRect(0, 90, 14, h);
          c.fillRect(w - 14, 90, 14, h);
        }

        // Wooden Counter Table + Raised Shelf for the Cans
        const shelfX = knView.cx + kn.shelfOffX - knView.shelfW * 0.5;
        const shelfY = knView.shelfY;

        // Shelf legs
        c.fillStyle = '#5c3418';
        c.fillRect(shelfX + 18, shelfY + 14, 14, h - shelfY);
        c.fillRect(shelfX + knView.shelfW - 32, shelfY + 14, 14, h - shelfY);

        // Main Wooden Shelf Plank
        const plankGrad = c.createLinearGradient(0, shelfY, 0, shelfY + 20);
        plankGrad.addColorStop(0, '#c98e52');
        plankGrad.addColorStop(0.45, '#9e6230');
        plankGrad.addColorStop(1, '#5c3214');
        c.fillStyle = plankGrad;
        c.fillRect(shelfX, shelfY, knView.shelfW, 20);
        c.strokeStyle = '#3b1e0a';
        c.lineWidth = 2;
        c.strokeRect(shelfX, shelfY, knView.shelfW, 20);

        // Foreground throwing counter ledge (only draw vector counter if Nano Banana booth BG not loaded)
        if (!(klBg && klBg.complete && klBg.naturalWidth > 0)) {
          const cntY = knView.ballY + 22;
          const cntGrad = c.createLinearGradient(0, cntY, 0, h);
          cntGrad.addColorStop(0, '#854e24');
          cntGrad.addColorStop(1, '#47250e');
          c.fillStyle = cntGrad;
          c.fillRect(0, cntY, w, h - cntY);
          c.fillStyle = '#c98e52';
          c.fillRect(0, cntY, w, 6);
        }

        // Draw Cans
        for (const can of kn.cans) knDrawCan(c, can);

        // Aim Guide Preview
        if (kn.swiping && kn.readyBall && kn.ballsLeft > 0 && settings.aimGuide) {
          const dx = kn.swipeCur.x - kn.swipeStart.x;
          const dy = kn.swipeCur.y - kn.swipeStart.y;
          if (dy < -24) {
            const v = knComputeThrow(dx, dy);
            for (let k = 1; k <= 7; k++) {
              const tt = (k / 8) * v.flightTime;
              const px = knView.cx + v.vx * tt;
              const py = knView.ballY + v.vy * tt + 0.5 * v.g * tt * tt;
              c.fillStyle = `rgba(255, 240, 175, ${0.78 - k * 0.08})`;
              c.beginPath(); c.arc(px, py, Math.max(2.4, 5.2 - k * 0.35), 0, Math.PI * 2); c.fill();
            }
            // Target impact crosshair ring
            c.strokeStyle = 'rgba(255, 224, 102, 0.72)';
            c.lineWidth = 2.2;
            c.beginPath(); c.arc(v.targetX, v.targetY, 16 * knView.scale, 0, Math.PI * 2); c.stroke();
          }
        }

        // Ready Ball on foreground counter
        const bDef = KN_BALLS.find(x => x.id === settings.knBallId) || KN_BALLS[0];
        if (kn.readyBall && kn.ballsLeft > 0) {
          const r = 28 * knView.scale;
          c.fillStyle = 'rgba(15, 8, 4, 0.42)';
          c.beginPath(); c.ellipse(knView.cx, knView.ballY + r * 0.85, r * 0.9, r * 0.28, 0, 0, Math.PI * 2); c.fill();
          knDrawBall(c, knView.cx, knView.ballY + Math.sin(kn.time * 4) * 2.5, r, kn.time * 0.5, bDef);
        }

        // Flying Balls
        for (let bi = 0; bi < kn.flyingBalls.length; bi++) {
          const b = kn.flyingBalls[bi];
          const r = Math.max(12, (28 - b.z * 13) * knView.scale);
          knDrawBall(c, b.x, b.y, r, b.rot, bDef, 'kn-fly-' + bi);
        }

        // Particles & Popups
        for (const p of kn.particles) {
          const t0 = p.life / p.maxLife;
          c.save(); c.globalAlpha = Math.max(0, 1 - t0); c.fillStyle = p.color;
          c.beginPath(); c.arc(p.x, p.y, p.r, 0, Math.PI * 2); c.fill(); c.restore();
        }
        for (const ft of kn.popTexts) {
          gnDrawComicPop(c, ft.x, ft.y, ft.text, ft.color || '#ffe082', ft.life / Math.max(0.01, ft.maxLife), { size: 23 });
        }
        c.restore();
      }

      // Swipe Controls on Lempar Kaleng Canvas
      knCanvas.addEventListener('pointerdown', (e) => {
        sound.unlock();
        if (activeView !== 'kaleng' || kn.phase !== 'playing' || !kn.readyBall || kn.ballsLeft <= 0 || kn.pointerId !== null) return;
        const rect = knCanvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        if (y < knView.h * 0.40) return;
        e.preventDefault();
        kn.pointerId = e.pointerId;
        kn.swiping = true;
        kn.swipeStart = { x, y };
        kn.swipeCur = { x, y };
        if (knCanvas.setPointerCapture) { try { knCanvas.setPointerCapture(e.pointerId); } catch (_) {} }
      }, { passive: false });

      knCanvas.addEventListener('pointermove', (e) => {
        if (!kn.swiping || e.pointerId !== kn.pointerId) return;
        e.preventDefault();
        const rect = knCanvas.getBoundingClientRect();
        kn.swipeCur = { x: e.clientX - rect.left, y: e.clientY - rect.top };
      }, { passive: false });

      function knEndSwipe(e, cancelled = false) {
        if (!kn.swiping || e.pointerId !== kn.pointerId) return;
        e.preventDefault();
        const dx = kn.swipeCur.x - kn.swipeStart.x;
        const dy = kn.swipeCur.y - kn.swipeStart.y;
        kn.swiping = false;
        kn.pointerId = null;
        if (!cancelled && dy < -26) knLaunchBall(dx, dy);
      }
      knCanvas.addEventListener('pointerup', (e) => knEndSwipe(e, false), { passive: false });
      knCanvas.addEventListener('pointercancel', (e) => knEndSwipe(e, true), { passive: false });

      // Lempar Kaleng Menu & Overlay Bindings
      document.getElementById('btn-knm-back').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); showView('hub'); });
      document.getElementById('btn-knm-settings').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); openSettings('kalengMenu'); });
      document.getElementById('btn-knm-continue').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startKalengMatch('level', meta.knLevels.highestUnlocked); });
      document.getElementById('btn-kn-daily').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startKalengMatch('daily', 1); });
      document.getElementById('btn-kn-endless').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startKalengMatch('endless', 1); });

      document.getElementById('btn-kn-pause').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); kn.swiping = false; kn.pointerId = null; openPauseMenu(); });
      document.getElementById('btn-kn-menu').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); kn.swiping = false; kn.pointerId = null; openPauseMenu(); });
      document.getElementById('btn-kn-restart').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startKalengMatch(kn.mode, kn.level); });
      document.getElementById('btn-kn-intro-ok').addEventListener('click', () => {
        sound.unlock(); sound.playUiTap();
        settings.seenKnTutorial = true; saveSettings();
        document.getElementById('overlay-kn-intro').classList.add('hidden');
        kn.phase = 'playing';
      });
      document.getElementById('btn-kn-end-next').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startKalengMatch('level', kn.level + 1); });
      document.getElementById('btn-kn-end-replay').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startKalengMatch(kn.mode, kn.level); });
      document.getElementById('btn-kn-end-levels').addEventListener('click', () => {
        sound.unlock(); sound.playUiTap(); closeOverlays();
        knActiveChapter = Math.floor((kn.level - 1) / 10);
        showView('kalengMenu');
      });
      document.getElementById('btn-kn-end-quit').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); closeOverlays(); showView('hub'); });
      window.addEventListener('resize', knResize);
      window.addEventListener('orientationchange', () => setTimeout(knResize, 120));


      
      Object.assign(window, { kn, knView, knComputeThrow, knLaunchBall, knRender, knResize, knUpdate, renderKalengMenu, startKalengMatch, drawPasarMalamBackdrop });
      if (window._gnMarkGameReady) window._gnMarkGameReady('kaleng');
})();

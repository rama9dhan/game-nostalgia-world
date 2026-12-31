(() => {
  'use strict';
/* =====================================================================
         9Q. BALAP KARUNG ENGINE (v189 Storybook Visuals, 8 Selectable Characters & 2P Main Bareng!)
         ===================================================================== */

      const KR_CHAPTERS = [
        { id: 0, nameId: 'Gang Kampung (1–10)', nameEn: 'Alley Track (1–10)', start: 1, end: 10 },
        { id: 1, nameId: 'Lapangan RW (11–20)', nameEn: 'Village Field (11–20)', start: 11, end: 20 },
        { id: 2, nameId: 'Lumpur Basah (21–30)', nameEn: 'Muddy Lane (21–30)', start: 21, end: 30 },
        { id: 3, nameId: 'Trek Panjang (31–40)', nameEn: 'Long Sprint (31–40)', start: 31, end: 40 },
        { id: 4, nameId: 'Final 17-an (41–50)', nameEn: 'Grand Final (41–50)', start: 41, end: 50 }
      ];

      // 10 distinct, expressive Indonesian 17-an characters named by color!
      const KR_CHARS = [
        { id: 'merah',  nameId: 'Merah',  nameEn: 'Red',    cost: 0, shirt: '#dc3528', sleeve: '#a32117', band: '#dc3528', skin: ['#f5c89e', '#e1a375', '#c07c50'], build: 'chubby', sackCol: '#b8864b', stripe: '#b93829' },
        { id: 'biru',   nameId: 'Biru',   nameEn: 'Blue',   cost: 2, shirt: '#2b74d8', sleeve: '#1d4ed8', band: '#2b74d8', skin: ['#e4ae82', '#ca8d5f', '#a66b3f'], build: 'slim',   sackCol: '#a87c4f', stripe: '#2563eb' },
        { id: 'hijau',  nameId: 'Hijau',  nameEn: 'Green',  cost: 2, shirt: '#239b56', sleeve: '#17723d', band: '#f6c93b', skin: ['#e3a77b', '#c9885b', '#a3643b'], build: 'girl',   sackCol: '#ab7e4e', stripe: '#16a34a' },
        { id: 'kuning', nameId: 'Kuning', nameEn: 'Yellow', cost: 3, shirt: '#f4c430', sleeve: '#ca9310', band: '#dc2626', skin: ['#f7d0a8', '#e6b689', '#c48f62'], build: 'glass',  sackCol: '#b38352', stripe: '#eab308' },
        { id: 'ungu',   nameId: 'Ungu',   nameEn: 'Purple', cost: 3, shirt: '#8b4db8', sleeve: '#67308f', band: '#f28bb2', skin: ['#f2c59f', '#dca478', '#b87f55'], build: 'hijab',  sackCol: '#b6854d', stripe: '#9333ea' },
        { id: 'oranye', nameId: 'Oranye', nameEn: 'Orange', cost: 4, shirt: '#eb7526', sleeve: '#bd5210', band: '#fde047', skin: ['#dfa578', '#c48557', '#9e6238'], build: 'spike',  sackCol: '#ad7d48', stripe: '#ea580c' },
        { id: 'tosca',  nameId: 'Tosca',  nameEn: 'Teal',   cost: 4, shirt: '#19999c', sleeve: '#117073', band: '#e03e3e', skin: ['#f8d4b4', '#e8ba92', '#c7936a'], build: 'bob',    sackCol: '#b5844e', stripe: '#0d9488' },
        { id: 'putih',  nameId: 'Putih',  nameEn: 'White',  cost: 5, shirt: '#f5efe0', sleeve: '#d43628', band: '#1f1916', skin: ['#d6976a', '#ba7a4e', '#945a33'], build: 'peci',   sackCol: '#a67644', stripe: '#dc2626' },
        { id: 'pink',   nameId: 'Pink',   nameEn: 'Pink',   cost: 0, shirt: '#ec6298', sleeve: '#be3b70', band: '#fde047', skin: ['#f6cfb0', '#e3b38c', '#bf8a63'], build: 'bun',    sackCol: '#b7874e', stripe: '#ec4899' },
        { id: 'hitam',  nameId: 'Hitam',  nameEn: 'Black',  cost: 6, shirt: '#2e2a28', sleeve: '#171412', band: '#f59e0b', skin: ['#dfa376', '#c48458', '#9c5f36'], build: 'shades', sackCol: '#a47545', stripe: '#1e1b18' },
        { id: 'pocong', nameId: 'Pocong', nameEn: 'Pocong', cost: 7, shirt: '#f0ece1', sleeve: '#d6cfc0', band: '#9e9585', skin: ['#eef0ee', '#d8dcd8', '#b0b5b0'], build: 'pocong', sackCol: '#f0ece1', stripe: '#b8b0a0' },
        { id: 'tuyul',  nameId: 'Tuyul',  nameEn: 'Tuyul',  cost: 7, shirt: '#e5e7eb', sleeve: '#d1d5db', band: '#9ca3af', skin: ['#eef0ee', '#d4d4d0', '#9ca3af'], build: 'tuyul',  sackCol: '#a67644', stripe: '#6b7280' },
        { id: 'kuntilanak', nameId: 'Kuntilanak', nameEn: 'Kuntilanak', cost: 8, shirt: '#f5f5f0', sleeve: '#d6d3cb', band: '#1f2937', skin: ['#f0f2f0', '#d5dad6', '#9ca3af'], build: 'kunti', sackCol: '#b38352', stripe: '#374151' },
        { id: 'genderuwo', nameId: 'Genderuwo', nameEn: 'Genderuwo', cost: 8, shirt: '#3b2416', sleeve: '#28170d', band: '#b91c1c', skin: ['#4a3529', '#36241b', '#1f140e'], build: 'genderuwo', sackCol: '#9a6b3e', stripe: '#991b1b' },
        { id: 'susterngesot', nameId: 'Suster Ngesot', nameEn: 'Suster Ngesot', cost: 9, shirt: '#f1f5f9', sleeve: '#cbd5e1', band: '#dc2626', skin: ['#eef1ef', '#d1d8d4', '#9aa39e'], build: 'suster', sackCol: '#b38352', stripe: '#dc2626' }
      ];

      function krCharLabel(ch) {
        return settings.lang === 'en' ? ch.nameEn : ch.nameId;
      }

      function krGetCharDef(id) {
        const map = {
          boy_chubby: 'merah', budi: 'merah',
          boy_slim: 'biru', raka: 'biru',
          girl_pigtails: 'hijau', sari: 'hijau',
          boy_glasses: 'kuning', doni: 'kuning',
          aisyah: 'ungu', bagas: 'oranye', lina: 'tosca', ujang: 'putih'
        };
        const key = map[id] || id;
        return KR_CHARS.find(ch => ch.id === key) || KR_CHARS[0];
      }

      function krGetPlayerName(num) {
        const en = settings.lang === 'en';
        const fallback = num === 1 ? (en ? 'Player 1' : 'Pemain 1') : (en ? 'Player 2' : 'Pemain 2');
        const raw = num === 1 ? settings.krP1Name : settings.krP2Name;
        const clean = (typeof raw === 'string' ? raw.trim() : '');
        return clean ? clean.slice(0, 12) : fallback;
      }

      window.krActiveChapter = window.krActiveChapter || 0;

      function buildKarungLevelSpec(lvl) { return applyDifficultyToSpec(_raw_buildKarungLevelSpec(lvl)); }
      function _raw_buildKarungLevelSpec(lvl) {
        const distM = 45 + Math.floor((lvl - 1) * 1.8);
        const rivalSpeed = 3.15 + (lvl - 1) * 0.084;
        const mudCount = Math.min(8, 2 + Math.floor((lvl - 1) / 7));
        const windDrag = lvl < 31 ? 0 : Math.min(28, (lvl - 30) * 1.4);
        return { level: lvl, distM, rivalSpeed, mudCount, windDrag };
      }

      const krCanvas = document.getElementById('karung-canvas');
      const krCtx = krCanvas.getContext('2d', { alpha: false });
      const krView = { w: 360, h: 640, dpr: 1, scale: 1 };

      const kr = {
        mode: 'level', level: 1, spec: null,
        phase: 'playing', phaseBeforePause: 'playing',
        elapsed: 0, timeLeft: 32,
        player: null, player2: null, rivals: [], muds: [],
        camX: 0,
        holding: false, pointerId: null, inputSource: null,
        holding2: false, pointerId2: null, inputSource2: null,
        particles: [], popTexts: [], mudSplashes: [], time: 0,
        countdown: 0, goBannerT: 0, lastCdStep: 0
      };

      function krResize() {
        const w = Math.max(1, window.innerWidth);
        const h = Math.max(1, window.innerHeight);
        const dpr = getTargetDpr();
        krView.w = w; krView.h = h; krView.dpr = dpr;
        krCanvas.width = Math.round(w * dpr);
        krCanvas.height = Math.round(h * dpr);
        krView.scale = Math.min(w / 390, h / 680);
      }

      // Draw a crisp 5-pointed golden-yellow spinning star halo above a fallen character's head!
      function krDrawSpinningStars(c, cx, cy, s, t) {
        c.save();
        c.translate(cx, cy);
        // Subtle orbit ring
        c.strokeStyle = 'rgba(253, 224, 71, 0.55)';
        c.lineWidth = Math.max(1, 1.3 * s);
        c.beginPath();
        c.ellipse(0, 0, 17 * s, 5.2 * s, 0, 0, Math.PI * 2);
        c.stroke();
        for (let k = 0; k < 3; k++) {
          const ang = t * 5.2 + k * (Math.PI * 2 / 3);
          const sx0 = Math.cos(ang) * 17 * s;
          const sy0 = Math.sin(ang) * 5.2 * s;
          const spin = t * 6 + k * 2.1;
          const outerR = 5.4 * s, innerR = 2.3 * s;
          c.save();
          c.translate(sx0, sy0);
          c.rotate(spin);
          c.fillStyle = '#fde047';
          c.strokeStyle = '#3b2412';
          c.lineWidth = Math.max(1, 1.25 * s);
          c.lineJoin = 'round';
          c.beginPath();
          for (let p = 0; p < 10; p++) {
            const rad = (p % 2 === 0) ? outerR : innerR;
            const a = -Math.PI / 2 + p * (Math.PI / 5);
            if (p === 0) c.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
            else c.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
          }
          c.closePath();
          c.fill();
          c.stroke();
          c.restore();
        }
        c.restore();
      }

      // Draw a charming miniature character portrait onto a picker button canvas!
      function krRenderCharAvatar(canvas, charDef) {
        const ctx = canvas.getContext('2d');
        const W = canvas.width, H = canvas.height;
        ctx.clearRect(0, 0, W, H);
        ctx.fillStyle = '#f8eed6';
        ctx.fillRect(0, 0, W, H);
        const sprSet = window.KR_CHAR_SPRITES && window.KR_CHAR_SPRITES[charDef.id];
        const spr = sprSet ? sprSet.jump : null;
        if (spr && spr.complete && spr.naturalWidth > 0) {
          // Frame 0 of 8-frame jump strip: frame upper body so head, matching accessory, AND colored shirt all show clearly!
          const cellW = spr.naturalWidth / 12;
          const cellH = spr.naturalHeight;
          const isSuster = charDef && charDef.id === 'susterngesot';
          const cropY = isSuster ? 0 : (cellH * 0.14);
          const cropH = cellH * (isSuster ? 0.74 : 0.60);
          const cropW = cellW * (isSuster ? 0.74 : 0.78);
          const cropX = (cellW - cropW) * 0.5;
          const scale = Math.max(W / cropW, H / cropH);
          const dw = cropW * scale, dh = cropH * scale;
          ctx.drawImage(spr, cropX, cropY, cropW, cropH, (W - dw) * 0.5, (H - dh) * 0.5, dw, dh);
          return;
        }
        if (spr) {
          spr.addEventListener('load', () => {
            try { krRenderCharAvatar(canvas, charDef); } catch (_) {}
          }, { once: true });
        }
        ctx.save();
        ctx.translate(W * 0.5, H * 0.92);
        const s = W / 42;
        const fakeHp = {
          charId: charDef.id, charType: charDef.id,
          shirt: charDef.shirt, sleeve: charDef.sleeve, band: charDef.band,
          sackCol: charDef.sackCol, stripeCol: charDef.stripe,
          costume: null, y: 0, charge: 0, fallenT: 0, tilt: 0
        };
        krDrawCharacterHeadAndTorso(ctx, fakeHp, charDef, s * 1.08, 0, 0, '#3b2412', 0, true);
        ctx.restore();
      }

      function krRenderCharPicker(containerId, activeId, nameElId, isP2, onSelect) {
        const wrap = document.getElementById(containerId);
        if (!wrap) return;
        const ownedCheck = (ch) => (typeof window.gnIsShopOwned === 'function' ? window.gnIsShopOwned('krchar', ch) : ((ch.cost || 0) <= 0));
        let activeDef = krGetCharDef(activeId);
        if (!ownedCheck(activeDef)) {
          activeDef = krGetCharDef(isP2 ? 'pink' : 'merah');
        }
        const nameEl = document.getElementById(nameElId);
        if (nameEl) nameEl.textContent = settings.lang === 'en' ? activeDef.nameEn : activeDef.nameId;
        wrap.innerHTML = '';
        const settingKey = isP2 ? 'krChar2Id' : 'krCharId';
        const shopTitle = settings.lang === 'en' ? 'Balap Karung Character' : 'Karakter Balap Karung';
        KR_CHARS.forEach(ch => {
          const isOwned = ownedCheck(ch);
          const item = document.createElement('div');
          item.className = 'shop-dot-wrap';
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'kr-char-dot' + (ch.id === activeDef.id ? (isP2 ? ' active-p2' : ' active') : '') + (isOwned ? '' : ' locked');
          btn.title = settings.lang === 'en' ? ch.nameEn : ch.nameId;
          const av = document.createElement('canvas');
          av.width = 80; av.height = 80;
          krRenderCharAvatar(av, ch);
          btn.appendChild(av);
          // Locked state shown cleanly via dimmed avatar + star cost below label (no clipped lock badge)
          btn.addEventListener('click', () => {
            sound.unlock();
            if (!isOwned && typeof tryUnlockOrEquip === 'function') {
              tryUnlockOrEquip('krchar', ch, settingKey, () => {
                renderKarungMenu();
                if (isP2) renderKarungPvpPicker();
              }, shopTitle);
              return;
            }
            sound.playUiTap();
            onSelect(ch.id);
          });
          const lbl = document.createElement('span');
          lbl.className = 'kr-char-lbl';
          lbl.textContent = krCharLabel(ch);
          item.appendChild(btn);
          item.appendChild(lbl);
          if (!isOwned) {
            const costLbl = document.createElement('span');
            costLbl.className = 'dot-cost';
            costLbl.textContent = `${ch.cost}`;
            item.appendChild(costLbl);
          }
          wrap.appendChild(item);
        });
      }

      function renderKarungPvpPicker() {
        const en = settings.lang === 'en';
        const p1Id = settings.krCharId || 'merah';
        const p2Id = settings.krChar2Id || 'pink';
        const mt = document.getElementById('kr-pvp-modal-title');
        const ms = document.getElementById('kr-pvp-modal-sub');
        const l1 = document.getElementById('kr-pvp-p1-lbl');
        const l2 = document.getElementById('kr-pvp-p2-lbl');
        const in1 = document.getElementById('kr-pvp-p1-input');
        const in2 = document.getElementById('kr-pvp-p2-input');
        const stBtn = document.getElementById('btn-kr-pvp-start');
        const cnBtn = document.getElementById('btn-kr-pvp-cancel');
        if (mt) mt.textContent = en ? 'Play Together (2P)' : 'Main Bareng 2P';
        if (ms) ms.textContent = en ? 'Enter player names & pick your characters!' : 'Isi nama masing-masing pemain & pilih karakter!';
        if (l1) l1.textContent = en ? 'PLAYER 1 (LEFT)' : 'PEMAIN 1 (KIRI)';
        if (l2) l2.textContent = en ? 'PLAYER 2 (RIGHT)' : 'PEMAIN 2 (KANAN)';
        if (stBtn) stBtn.textContent = en ? 'START 2P RACE!' : 'MULAI LOMBA 2P!';
        if (cnBtn) cnBtn.textContent = en ? 'Cancel' : 'Batal';
        if (in1) {
          in1.placeholder = en ? 'Player 1 Name' : 'Nama Pemain 1';
          in1.value = krGetPlayerName(1);
        }
        if (in2) {
          in2.placeholder = en ? 'Player 2 Name' : 'Nama Pemain 2';
          in2.value = krGetPlayerName(2);
        }
        krRenderCharPicker('kr-pvp-p1-dots', p1Id, 'kr-pvp-p1-name', false, (id) => {
          settings.krCharId = id; saveSettings();
          renderKarungPvpPicker(); renderKarungMenu();
        });
        krRenderCharPicker('kr-pvp-p2-dots', p2Id, 'kr-pvp-p2-name', true, (id) => {
          settings.krChar2Id = id; saveSettings();
          renderKarungPvpPicker();
        });
      }

      function renderKarungMenu() {
        document.getElementById('kr-bank-stars').textContent = String(getAvailableStars());
        document.getElementById('krm-progress-title').textContent = `Level ${meta.krLevels.highestUnlocked} / ${KR_TOTAL_LEVELS}`;
        document.getElementById('krm-progress-stars').textContent = t('starsProgress')(getKarungLevelStars(), KR_TOTAL_LEVELS * 3);
        document.getElementById('btn-krm-continue').textContent = t('continueLvl')(meta.krLevels.highestUnlocked);
        const done = isDailyDone('karung');
        const db = document.getElementById('kr-daily-badge');
        db.textContent = done ? t('dailyDone') : '+3 ';
        db.classList.toggle('done', done);
        document.getElementById('kr-daily-sub').textContent = getTodayKey();
        document.getElementById('kr-endless-badge').textContent = `Best ${meta.krEndless.bestDist}m`;

        const en = settings.lang === 'en';
        const pvpT = document.getElementById('kr-pvp-title');
        const pvpS = document.getElementById('kr-pvp-sub');
        const lblChar = document.getElementById('krm-lbl-char');
        if (pvpT) pvpT.textContent = en ? 'Play Together (2P)' : 'Main Bareng 2 Pemain';
        if (pvpS) pvpS.textContent = en ? 'Pick P1 & P2 characters and race on 1 screen!' : 'Pilih karakter P1 & P2, balapan seru di 1 layar!';
        if (lblChar) lblChar.textContent = en ? 'P1 Character' : 'Karakter P1';

        krRenderCharPicker('krm-char-dots', settings.krCharId || 'merah', 'krm-char-name', false, (id) => {
          settings.krCharId = id; saveSettings();
          renderKarungMenu();
        });
        renderShopDots('krm-sack-dots', KR_SACKS, 'sack', settings.krSackId, 'krSackId', 'krm-sack-name', renderKarungMenu);

        const tabsEl = document.getElementById('kr-chapter-tabs');
        tabsEl.innerHTML = '';
        KR_CHAPTERS.forEach(ch => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `chapter-tab${krActiveChapter === ch.id ? ' active' : ''}`;
          btn.textContent = en ? ch.nameEn : ch.nameId;
          btn.addEventListener('click', () => { sound.unlock(); sound.playUiTap(); krActiveChapter = ch.id; renderKarungMenu(); });
          tabsEl.appendChild(btn);
        });
        const ch = KR_CHAPTERS[krActiveChapter] || KR_CHAPTERS[0];
        const grid = document.getElementById('kr-level-grid');
        grid.innerHTML = '';
        for (let lvl = ch.start; lvl <= ch.end; lvl++) {
          const unlocked = !!settings.unlockAll || (lvl <= meta.krLevels.highestUnlocked);
          const earned = Number(meta.krLevels.stars[String(lvl)]) || 0;
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `lvl-btn${unlocked ? '' : ' locked'}${lvl === meta.krLevels.highestUnlocked ? ' current' : ''}`;
          if (unlocked) {
            const starsHtml = [1, 2, 3].map(n => `<span class="${n <= earned ? 'on' : ''}"></span>`).join('');
            btn.innerHTML = `<span class="lvl-num">${lvl}</span><span class="lvl-stars">${starsHtml}</span>`;
            btn.addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startKarungMatch('level', lvl); });
          } else {
            btn.innerHTML = `<span class="lvl-num">${lvl}</span><span class="lvl-lock"><svg class="ui-ico" style="width:12px;height:12px;" viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"></rect><path d="M8 11V7a4 4 0 0 1 8 0v4"></path></svg></span>`;
            btn.addEventListener('click', () => showToast(en ? `Clear Level ${lvl - 1} to unlock!` : `Kelarin Level ${lvl - 1} dulu ya!`, 1500));
          }
          grid.appendChild(btn);
        }
      }

      function krUpdateHud() {
        const dEl = document.getElementById('kr-dist-val');
        const pEl = document.getElementById('kr-pos-val');
        const distM = Math.floor(kr.player.x / 22);
        if (kr.mode === 'endless') {
          dEl.textContent = `${distM}m`;
          pEl.textContent = `${Math.max(0, Math.ceil(kr.timeLeft))}s`;
          pEl.classList.toggle('low', kr.timeLeft <= 6);
        } else if (kr.mode === 'pvp' && kr.player2) {
          const d2 = Math.floor(kr.player2.x / 22);
          dEl.textContent = `${Math.min(kr.spec.distM, Math.max(distM, d2))}/${kr.spec.distM}m`;
          const n1 = kr.player.playerName || 'P1';
          const n2 = kr.player2.playerName || 'P2';
          pEl.textContent = distM === d2 ? (settings.lang === 'en' ? 'TIE' : 'SERI') : (distM > d2 ? `${n1} ` : `${n2} `);
          pEl.classList.toggle('low', d2 > distM);
        } else {
          dEl.textContent = `${Math.min(kr.spec.distM, distM)}/${kr.spec.distM}m`;
          let rank = 1;
          for (const rv of kr.rivals) if (rv.x > kr.player.x) rank++;
          pEl.textContent = `#${rank}`;
          pEl.classList.toggle('low', rank > 1);
        }
      }

      function krBuildRacerFromChar(chDef, lane, sackDef, isHuman, tag) {
        return {
          x: 0, y: 0, vx: 0, vy: 0, lane,
          charge: 0, tilt: 0, fallenT: 0, falls: 0, streak: 0,
          charId: chDef.id, charType: chDef.id,
          sackId: sackDef && sackDef.id ? sackDef.id : 'goni',
          sackCol: sackDef ? sackDef.col : chDef.sackCol,
          stripeCol: sackDef ? sackDef.stripe : chDef.stripe,
          shirt: chDef.shirt, sleeve: chDef.sleeve, band: chDef.band,
          costume: sackDef ? (sackDef.costume || null) : null,
          jumpPow: sackDef ? sackDef.jumpPow : 1.0,
          bal: sackDef ? sackDef.bal : 1.0,
          finished: false, isHuman: !!isHuman, tag: tag || ''
        };
      }

      function startKarungMatch(mode = 'level', lvl = 1) {
        kr._finishToken = (kr._finishToken || 0) + 1;
        closeOverlays();
        kr.mode = mode; kr.elapsed = 0; kr.timeLeft = 28;
        kr.particles = []; kr.popTexts = []; kr.mudSplashes = [];
        kr.countdown = 3.0; kr.goBannerT = 0; kr.lastCdStep = 4;
        kr.holding = false; kr.pointerId = null; kr.inputSource = null;
        kr.holding2 = false; kr.pointerId2 = null; kr.inputSource2 = null;
        kr.camX = 0; kr.player2 = null;

        if (mode === 'daily') {
          const dLvl = 14 + (getDailySeed(301) % 32);
          kr.level = dLvl; kr.spec = buildKarungLevelSpec(dLvl);
          document.getElementById('kr-hud-tag').textContent = 'DAILY';
        } else if (mode === 'endless') {
          kr.level = 1; kr.spec = { level: 1, distM: 9999, rivalSpeed: 0, mudCount: 0, windDrag: 8 };
          document.getElementById('kr-hud-tag').textContent = 'MARATON';
        } else if (mode === 'pvp') {
          kr.level = 1; kr.spec = { level: 1, distM: 60, rivalSpeed: 3.55, mudCount: 3, windDrag: 6 };
          document.getElementById('kr-hud-tag').textContent = '2P DUEL';
        } else {
          kr.level = Math.max(1, Math.min(KR_TOTAL_LEVELS, lvl));
          kr.spec = buildKarungLevelSpec(kr.level);
          document.getElementById('kr-hud-tag').textContent = `LVL ${kr.level}`;
        }

        const sDef = KR_SACKS.find(s => s.id === settings.krSackId) || KR_SACKS[0];
        document.getElementById('kr-hud-dot').style.background = sDef.dotBg;

        const p1Char = krGetCharDef(settings.krCharId || 'merah');
        const p1Name = krGetPlayerName(1);
        const p2Name = krGetPlayerName(2);
        kr.player = krBuildRacerFromChar(p1Char, 3, sDef, true, mode === 'pvp' ? p1Name : '');
        kr.player.playerName = p1Name;
        kr.player.isP1 = true;

        // Configure bottom hop bar for Solo vs 2P!
        const barEl = document.getElementById('kr-btn-bar');
        const hop1 = document.getElementById('btn-kr-hop');
        const hop2 = document.getElementById('btn-kr-hop2');
        const en = settings.lang === 'en';
        if (mode === 'pvp') {
          const p2Char = krGetCharDef(settings.krChar2Id || 'pink');
          const fairSack = { col: p2Char.sackCol, stripe: p2Char.stripe, costume: null, jumpPow: 1.06, bal: 1.05 };
          kr.player.jumpPow = 1.06; kr.player.bal = 1.05;
          kr.player2 = krBuildRacerFromChar(p2Char, 2, fairSack, true, p2Name);
          kr.player2.playerName = p2Name;
          kr.player2.isP2 = true;
          if (barEl) barEl.classList.add('kr-2p-bar');
          if (hop1) hop1.textContent = `${p1Name.toUpperCase()}!`;
          if (hop2) {
            hop2.classList.remove('hidden');
            hop2.style.display = '';
            hop2.textContent = `${p2Name.toUpperCase()}!`;
          }
        } else {
          if (barEl) barEl.classList.remove('kr-2p-bar');
          if (hop1) hop1.textContent = en ? 'HOLD & RELEASE TO HOP!' : 'TAHAN & LEPAS UNTUK LOMPAT!';
          if (hop2) {
            hop2.classList.add('hidden');
            hop2.style.display = 'none';
          }
        }

        // Pick distinct AI rivals (never duplicating P1 or P2's chosen character!)
        kr.rivals = [];
        if (mode !== 'endless') {
          const used = new Set([p1Char.id]);
          if (kr.player2) used.add(kr.player2.charId);
          // In Kuburan Malam arena, randomize rival bots from Indonesian ghost skins!
          const isKuburanArena = settings.krArenaId === 'kuburan';
          let prefOrder;
          if (isKuburanArena) {
            prefOrder = ['pocong', 'tuyul', 'kuntilanak', 'genderuwo', 'susterngesot'];
            for (let k = prefOrder.length - 1; k > 0; k--) {
              const j = Math.floor(Math.random() * (k + 1));
              const tmp = prefOrder[k]; prefOrder[k] = prefOrder[j]; prefOrder[j] = tmp;
            }
          } else {
            // Prefer iconic quartet order first (kuning, hijau, biru, merah), then the rest!
            prefOrder = ['kuning', 'hijau', 'biru', 'merah', 'ungu', 'oranye', 'tosca', 'putih', 'pink', 'hitam'];
          }
          const avail = prefOrder.filter(id => !used.has(id)).map(krGetCharDef);
          const rivalLanes = mode === 'pvp' ? [0, 1] : [0, 1, 2];
          const mults = [1.02, 0.95, 0.88];
          rivalLanes.forEach((laneIdx, idx) => {
            const cd = avail[idx % avail.length];
            const rv = krBuildRacerFromChar(cd, laneIdx, null, false, '');
            rv.waitT = 0.20 + idx * 0.14;
            rv.spd = kr.spec.rivalSpeed * (mults[idx] || 0.92);
            kr.rivals.push(rv);
          });
        }

        // Mud puddles along track: every active racer lane gets its own staggered positions
        kr.muds = [];
        const mudCnt = mode === 'endless' ? 18 : Math.max(2, kr.spec.mudCount || 2);
        if (mode === 'endless') {
          for (let i = 0; i < mudCnt; i++) {
            const mx = 240 + i * 260 + Math.random() * 90;
            kr.muds.push({ x: mx, w: 62 + Math.random() * 22, lane: 3 });
          }
        } else {
          const activeLanes = [0, 1, 2, 3];
          const minX = 165;
          const maxX = Math.max(minX + 260, kr.spec.distM * 22 - 110);
          const segW = (maxX - minX) / mudCnt;
          const lanePerm = activeLanes.slice();
          for (let k = lanePerm.length - 1; k > 0; k--) {
            const j = Math.floor(Math.random() * (k + 1));
            const tmp = lanePerm[k]; lanePerm[k] = lanePerm[j]; lanePerm[j] = tmp;
          }
          const lastXByLane = { 0: -999, 1: -999, 2: -999, 3: -999 };
          for (let i = 0; i < mudCnt; i++) {
            const segStart = minX + i * segW;
            // Distinct slot per lane within each segment so no two lanes share the same X position
            const slotOrder = lanePerm.map((_, idx) => lanePerm[(idx + i) % lanePerm.length]);
            slotOrder.forEach((ml, slotIdx) => {
              const slotFrac = (slotIdx + 0.5) / activeLanes.length;
              const jitter = (Math.random() - 0.5) * segW * 0.14;
              let mx = segStart + segW * slotFrac + jitter;
              const minSameLaneGap = 145;
              if (mx - lastXByLane[ml] < minSameLaneGap) {
                mx = lastXByLane[ml] + minSameLaneGap;
              }
              mx = Math.min(maxX, Math.max(minX, mx));
              lastXByLane[ml] = mx;
              kr.muds.push({ x: mx, w: 62 + Math.random() * 22, lane: ml });
            });
          }
        }

        kr.phase = 'playing';
        showView('karung');
        krResize();
        krUpdateHud();

        if (typeof gnCoachMaybeStart === 'function' && mode !== 'pvp') gnCoachMaybeStart('karung');
      }

      function krReleaseHopFor(p) {
        if (!p || kr.phase !== 'playing') return;
        if (kr.countdown > 0) {
          if (kr.countdown <= 0.16 && p.charge >= 0.22) {
            p.queuedStartHop = true;
            p.queuedCharge = p.charge;
          } else {
            if (p.charge >= 0.25) {
              kr.popTexts.push({
                x: p.x, y: 74, lane: p.lane, vy: 24,
                text: settings.lang === 'en' ? 'WAIT FOR GO!' : 'TUNGGU ABA-ABA!',
                color: '#fef08a', life: 0, maxLife: 0.65
              });
            }
            p.charge = 0;
          }
          return;
        }
        if (p.fallenT > 0 || p.y > 1 || p.charge < 0.08) { p.charge = 0; return; }

        const ch = p.charge;
        p.charge = 0;
        const sweetMin = Math.max(0.50, 0.56 - Math.max(0, (p.bal || 1) - 1) * 0.14);
        const sweetMax = 0.895;
        const overMin = 0.90;

        if (ch >= overMin) {
          p.vx = 115 * p.jumpPow;
          p.vy = 165;
          p.tilt = 1.35;
          p.overcharged = true;
          p.streak = 0;
          sound.playSackHop(1.0);
          doVibrate([18, 25, 18]);
          kr.popTexts.push({
            x: p.x, y: 80, lane: p.lane, vy: 34,
            text: settings.lang === 'en' ? 'OVERCHARGED!' : 'KEKENCENGAN!',
            color: '#ff8c7a', life: 0, maxLife: 0.85
          });
        } else {
          const isSweet = ch >= sweetMin && ch <= sweetMax;
          const mult = isSweet ? 1.22 : (0.55 + ch * 0.65);
          p.vx = (118 + 132 * mult) * p.jumpPow;
          p.vy = (210 + 185 * mult) * p.jumpPow;
          p.tilt = isSweet ? 0.16 : 0.08;
          p.overcharged = false;
          p.streak = isSweet ? p.streak + 1 : 0;
          sound.playSackHop(ch);
          doVibrate(isSweet ? 14 : 8);
          if (isSweet) {
            kr.popTexts.push({
              x: p.x, y: 82, lane: p.lane, vy: 36,
              text: settings.lang === 'en' ? (p.streak >= 3 ? `AWESOME x${p.streak}! ` : 'PERFECT HOP! ') : (p.streak >= 3 ? `MANTAP x${p.streak}! ` : 'LOMPAT PAS! '),
              color: '#ffe066', life: 0, maxLife: 0.8
            });
          }
          krSpawnDust(p.x - 10, p.lane, isSweet ? 6 : 4, false);
        }
      }
      function krReleaseHop() { krReleaseHopFor(kr.player); }

      function krFinishMatch(isWin, rank, pvpWinner) {
        kr.phase = 'ended';
        if (window.MangaFX) window.MangaFX.banner('karung', 'FINISH!!', rank === 1 ? (settings.lang === 'en' ? '1ST PLACE!' : 'JUARA 1!') : (settings.lang === 'en' ? 'RACE DONE!' : 'GARIS FINIS!'), { icon: 'star', color: rank === 1 ? '#ff2e3b' : '#f59e0b', dur: 0.88 });
        krClearInputState();
        window.gnReportWin?.('karung',!!(isWin)); sound.playEnd(isWin || kr.mode === 'pvp' || (kr.mode !== 'endless' && rank >= 1 && rank <= 3));
        const nextBtn = document.getElementById('btn-kr-end-next');
        nextBtn.style.display = 'none';
        const distM = Math.floor(kr.player.x / 22);
        const enP = settings.lang === 'en';

        if (kr.mode === 'pvp') {
          const p1Name = kr.player.playerName || krGetPlayerName(1);
          const p2Name = (kr.player2 && kr.player2.playerName) || krGetPlayerName(2);
          document.getElementById('kr-end-badge').textContent = enP ? '2P Sack Race Duel' : 'Main Bareng 2P';
          document.getElementById('kr-end-title').textContent =
            pvpWinner === 1 ? (enP ? `${p1Name.toUpperCase()} WINS!` : `${p1Name.toUpperCase()} MENANG!`) :
            pvpWinner === 2 ? (enP ? `${p2Name.toUpperCase()} WINS!` : `${p2Name.toUpperCase()} MENANG!`) :
            (enP ? 'PHOTO FINISH!' : 'SERI!');
          document.getElementById('kr-end-stars').innerHTML = `<span class="on"></span><span class="on"></span><span class="on"></span>`;
          document.getElementById('kr-end-sub').textContent = enP ? 'What a race! Ready for a rematch?' : 'Balapan yang seru! Mau tanding ulang?';
          document.getElementById('kr-end-pos').textContent = pvpWinner === 1 ? p1Name : (pvpWinner === 2 ? p2Name : (enP ? 'TIE' : 'SERI'));
          document.getElementById('kr-end-time').textContent = `${kr.elapsed.toFixed(1)}s`;
        } else if (kr.mode === 'endless') {
          if (distM > meta.krEndless.bestDist) meta.krEndless.bestDist = distM;
          if (distM >= 80) { meta.bonusStars += Math.floor(distM / 80); }
          saveMeta();
          document.getElementById('kr-end-badge').textContent = enP ? 'Sack Marathon' : 'Maraton Karung';
          document.getElementById('kr-end-title').textContent = enP ? "TIME'S UP!" : 'WAKTU HABIS!';
          document.getElementById('kr-end-stars').innerHTML = `<span class="on"></span>`;
          document.getElementById('kr-end-sub').textContent = t('krEndlessSub')(distM);
          document.getElementById('kr-end-pos').textContent = `${distM}m`;
          document.getElementById('kr-end-time').textContent = `${meta.krEndless.bestDist}m`;
        } else {
          const earned = rank === 1 ? 3 : (rank === 2 ? 2 : ((rank === 3 || isWin) ? 1 : 0));
          const cleared = rank >= 1 && rank <= 3;
          if (cleared) {
            if (kr.mode === 'daily') { claimDailyBonus('karung'); }
            else {
              const prev = Number(meta.krLevels.stars[String(kr.level)]) || 0;
              if (earned > prev) meta.krLevels.stars[String(kr.level)] = earned;
              if (kr.level >= meta.krLevels.highestUnlocked && kr.level < KR_TOTAL_LEVELS) meta.krLevels.highestUnlocked = kr.level + 1;
              saveMeta();
              if (kr.level < KR_TOTAL_LEVELS) {
                nextBtn.style.display = '';
                nextBtn.textContent = `${t('nextLevel')} (${kr.level + 1})`;
              }
            }
          }
          document.getElementById('kr-end-badge').textContent = kr.mode === 'daily' ? `${t('dailyTitle')} • ${getTodayKey()}` : `Level ${kr.level}`;
          document.getElementById('kr-end-title').textContent = cleared ? (enP ? `${rank === 1 ? '1ST' : rank === 2 ? '2ND' : '3RD'} PLACE!` : `JUARA ${rank}!`) : (enP ? `FINISHED #${rank}` : `FINIS KE-${rank}`);
          document.getElementById('kr-end-stars').innerHTML = [1, 2, 3].map(n => `<span class="${n <= earned ? 'on' : ''}"></span>`).join('');
          document.getElementById('kr-end-sub').textContent = rank === 1 ? t('krWinSub') : (cleared ? (enP ? 'Top 3 finish! Level cleared.' : 'Masuk 3 besar! Level kebuka.') : t('krLoseSub'));
          document.getElementById('kr-end-pos').textContent = `#${rank}`;
          document.getElementById('kr-end-time').textContent = `${kr.elapsed.toFixed(1)}s`;
        }
        const _finTok = (kr._finishToken = (kr._finishToken || 0) + 1);
        const _holdMs = (window.MangaFX && window.MangaFX.isEnabled('karung')) ? 980 : 420;
        setTimeout(() => {
          if (kr._finishToken !== _finTok || activeView !== 'karung' || kr.phase !== 'ended') return;
          kr._endOpenedAt = performance.now();
          document.getElementById('overlay-kr-end').classList.remove('hidden');
        }, _holdMs);
      }

      function krStepHuman(p, isHolding, dt, grav) {
        if (p.landT > 0) p.landT = Math.max(0, p.landT - dt);
        if (p.fallenT > 0) {
          p.fallenT = Math.max(0, p.fallenT - dt);
          p.vx *= Math.pow(0.84, dt * 60);
          p.x += p.vx * dt;
          if (p.fallenT <= 0) { p.tilt = 0; p.fallMax = 0; }
        } else if (p.y > 0 || p.vy > 0) {
          p.landT = 0;
          p.vy -= grav * dt;
          p.vx = Math.max(0, p.vx - kr.spec.windDrag * dt);
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          if (p.y <= 0) {
            p.y = 0; p.vy = 0;
            const inMud = kr.muds.some(m => m.lane === p.lane && p.x >= m.x - m.w * 0.45 && p.x <= m.x + m.w * 0.45);
            if (p.tilt > 0.85 || p.overcharged) {
              p.overcharged = false;
              p.fallenT = 1.15; p.fallMax = 1.15; p.landT = 0; p.falls += 1; p.vx *= 0.40;
              krSpawnDust(p.x + 8, p.lane, 7, false);
              sound.playStoneThud(260); doVibrate([30, 40, 30]);
              if (window.MangaFX) window.MangaFX.word('karung', 'BRUK!!', window.innerWidth * 0.5, window.innerHeight * 0.46, { color: '#ff2e3b', size: 34, shards: 12 });
              kr.popTexts.push({
                x: p.x, y: 66, lane: p.lane, vy: 28,
                text: settings.lang === 'en' ? 'OUCH! FELL!' : 'ADUH! JATUH!',
                color: '#ff8c7a', life: 0, maxLife: 0.9
              });
            } else if (inMud) {
              p.fallenT = 0.92; p.fallMax = 0.92; p.landT = 0; p.falls += 1; p.vx *= 0.25;
              krSpawnDust(p.x + 6, p.lane, 12, true);
              if (kr.mudSplashes) kr.mudSplashes.push({ x: p.x, lane: p.lane, life: 0, maxLife: 0.48 });
              sound.playPlunk(false); doVibrate([25, 35, 25]);
              kr.popTexts.push({
                x: p.x, y: 66, lane: p.lane, vy: 28,
                text: settings.lang === 'en' ? 'MUD SLIP!' : 'KEPELESET!',
                color: '#fbbf24', life: 0, maxLife: 0.85
              });
            } else {
              p.vx *= 0.32;
              krSpawnDust(p.x - 4, p.lane, 3, false);
              sound.playStoneThud(110);
            }
            if (p.fallenT <= 0) { p.tilt = 0; p.landT = 0.38; }
          }
        } else {
          p.vx *= Math.pow(0.75, dt * 60);
          p.x += p.vx * dt;
          if (isHolding) {
            p.landT = 0;
            p.charge = Math.min(1.0, p.charge + dt * 1.42);
            if (p.charge >= 1.0) krReleaseHopFor(p);
          }
        }
      }

      function krUpdate(dt) {
        if (kr.phase !== 'playing') {
          if (kr.phase === 'paused' && (kr.holding || kr.holding2 || (kr.player && kr.player.charge > 0) || (kr.player2 && kr.player2.charge > 0))) {
            krClearInputState();
          }
          return;
        }
        kr.time += dt;
        const p = kr.player;

        if (kr.countdown > 0) {
          kr.countdown = Math.max(0, kr.countdown - dt);
          const step = Math.ceil(kr.countdown);
          if (step > 0 && step < kr.lastCdStep) {
            kr.lastCdStep = step;
            try { sound.playBeep(step === 1); } catch (_) {}
            doVibrate(step === 1 ? 18 : 10);
          }
          // Let human player(s) pre-charge (ancang-ancang) smoothly into the green sweet spot!
          if (p && kr.holding) {
            p.landT = 0;
            p.charge = Math.min(0.85, p.charge + dt * 1.15);
          }
          if (kr.mode === 'pvp' && kr.player2 && kr.holding2) {
            kr.player2.landT = 0;
            kr.player2.charge = Math.min(0.85, kr.player2.charge + dt * 1.15);
          }
          // Keep AI rivals crouched & ready at the start line
          for (let ri = 0; ri < kr.rivals.length; ri++) {
            const rv = kr.rivals[ri];
            rv.charge = 0.18 + Math.sin(kr.time * 7.5 + ri * 1.6) * 0.07;
          }
          // Tick popTexts cleanly during countdown
          for (let i = kr.popTexts.length - 1; i >= 0; i--) {
            const ft = kr.popTexts[i];
            ft.life += dt; ft.y += ft.vy * dt;
            if (ft.life >= ft.maxLife) kr.popTexts.splice(i, 1);
          }
          kr.camX += (p.x - krView.w * 0.28 - kr.camX) * Math.min(1, dt * 8);
          krUpdateHud();

          if (kr.countdown <= 0) {
            kr.countdown = 0;
            kr.lastCdStep = 0;
            kr.goBannerT = 0.72;
            try { sound.playWhistle(); } catch (_) {}
            doVibrate([16, 20, 24]);
            for (let ri = 0; ri < kr.rivals.length; ri++) {
              kr.rivals[ri].charge = 0;
              kr.rivals[ri].waitT = 0.26 + ri * 0.14;
            }
            if (p && p.queuedStartHop) {
              p.queuedStartHop = false;
              p.charge = p.queuedCharge || 0.72;
              p.queuedCharge = 0;
              krReleaseHopFor(p);
            }
            if (kr.mode === 'pvp' && kr.player2 && kr.player2.queuedStartHop) {
              kr.player2.queuedStartHop = false;
              kr.player2.charge = kr.player2.queuedCharge || 0.72;
              kr.player2.queuedCharge = 0;
              krReleaseHopFor(kr.player2);
            }
          }
          return;
        }

        if (kr.goBannerT > 0) kr.goBannerT = Math.max(0, kr.goBannerT - dt);
        kr.elapsed += dt;

        if (kr.mode === 'endless') {
          kr.timeLeft -= dt;
          if (kr.timeLeft <= 0) { kr.timeLeft = 0; krUpdateHud(); krFinishMatch(true, 1); return; }
        }
        const grav = 980;
        const finishX = kr.spec.distM * 22;

        krStepHuman(p, kr.holding, dt, grav);
        if (kr.mode === 'pvp' && kr.player2) {
          krStepHuman(kr.player2, kr.holding2, dt, grav);
        }

        // Update Rival Sack-Hoppers
        let rivalsFinished = 0;
        for (const rv of kr.rivals) {
          if (rv.finished) { rivalsFinished++; continue; }
          if (rv.landT > 0) rv.landT = Math.max(0, rv.landT - dt);
          if (rv.fallenT > 0) {
            rv.fallenT = Math.max(0, rv.fallenT - dt);
            rv.vx *= Math.pow(0.84, dt * 60);
            rv.x += rv.vx * dt;
            continue;
          }
          if (rv.y > 0 || rv.vy > 0) {
            rv.charge = 0; rv.landT = 0;
            rv.vy -= grav * dt;
            rv.x += rv.vx * dt;
            rv.y += rv.vy * dt;
            if (rv.y <= 0) {
              rv.y = 0; rv.vy = 0; rv.tilt = 0;
              const rvMud = kr.muds.some(m => m.lane === rv.lane && rv.x >= m.x - m.w * 0.45 && rv.x <= m.x + m.w * 0.45);
              if (rvMud) {
                rv.fallenT = 0.92; rv.fallMax = 0.92; rv.landT = 0; rv.vx *= 0.25;
                rv.waitT = 0.16;
                krSpawnDust(rv.x + 6, rv.lane, 9, true);
                if (kr.mudSplashes) kr.mudSplashes.push({ x: rv.x, lane: rv.lane, life: 0, maxLife: 0.46 });
              } else {
                rv.vx = 0;
                rv.landT = 0.36;
                rv.waitT = 0.26 + Math.random() * 0.24;
                krSpawnDust(rv.x - 4, rv.lane, 2, false);
              }
            }
          } else {
            rv.waitT -= dt;
            rv.charge = (rv.landT <= 0 && rv.waitT < 0.20) ? Math.min(0.85, (0.20 - rv.waitT) / 0.20) : 0;
            if (rv.waitT <= 0) {
              rv.charge = 0; rv.landT = 0;
              if (Math.random() < 0.065) {
                rv.fallenT = 0.95; rv.fallMax = 0.95; rv.vx = 68;
                krSpawnDust(rv.x + 6, rv.lane, 5, false);
              } else {
                rv.vx = rv.spd * (42 + Math.random() * 14);
                rv.vy = 285 + Math.random() * 65;
                rv.tilt = 0.16;
                krSpawnDust(rv.x - 8, rv.lane, 3, false);
              }
            }
          }
          if (rv.x >= finishX) { rv.x = finishX; rv.finished = true; rivalsFinished++; }
        }

        const focusX = (kr.mode === 'pvp' && kr.player2)
          ? (Math.max(p.x, kr.player2.x) * 0.65 + Math.min(p.x, kr.player2.x) * 0.35)
          : p.x;
        kr.camX += (focusX - krView.w * 0.28 - kr.camX) * Math.min(1, dt * 8);
        krUpdateHud();

        if (kr.mode === 'pvp' && kr.player2) {
          const p1Fin = p.x >= finishX, p2Fin = kr.player2.x >= finishX;
          if (p1Fin || p2Fin) {
            const winner = (p1Fin && p2Fin) ? (p.x >= kr.player2.x ? 1 : 2) : (p1Fin ? 1 : 2);
            krFinishMatch(true, 1, winner);
            return;
          }
        } else if (kr.mode !== 'endless' && p.x >= finishX) {
          const rank = 1 + rivalsFinished;
          krFinishMatch(rank === 1, rank);
          return;
        }

        for (let i = kr.particles.length - 1; i >= 0; i--) {
          const pt = kr.particles[i]; pt.life += dt;
          if (pt.life >= pt.maxLife) { kr.particles.splice(i, 1); continue; }
          pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy -= 180 * dt;
        }
        for (let i = kr.popTexts.length - 1; i >= 0; i--) {
          const ft = kr.popTexts[i]; ft.life += dt;
          if (ft.life >= ft.maxLife) { kr.popTexts.splice(i, 1); continue; }
          ft.y += ft.vy * dt;
        }
      }

      // v189: Storybook 17-an Balap Karung Visual Engine
      function krSpawnDust(wx, lane, count, isMud) {
        for (let i = 0; i < count; i++) {
          kr.particles.push({
            x: wx + (Math.random() - 0.5) * 18,
            y: 2 + Math.random() * 6,
            lane: lane === undefined ? 3 : lane,
            vx: -28 - Math.random() * 62,
            vy: 14 + Math.random() * 44,
            r: (isMud ? 4 : 6.5) + Math.random() * 6.5,
            col: isMud ? '#5c3b1e' : '#ead9bd',
            isMud: !!isMud,
            life: 0,
            maxLife: 0.42 + Math.random() * 0.24
          });
        }
      }

      function krDazedFace(c, eyes, eyeY, mouthY, s, col, starY, t) {
        c.save();
        c.strokeStyle = col; c.lineCap = 'round'; c.lineWidth = 1.65 * s;
        const r = 2.2 * s;
        for (const ex of eyes) {
          c.beginPath(); c.moveTo(ex - r, eyeY - r); c.lineTo(ex + r, eyeY + r); c.moveTo(ex + r, eyeY - r); c.lineTo(ex - r, eyeY + r); c.stroke();
        }
        c.fillStyle = '#8b2620'; c.strokeStyle = col; c.lineWidth = 1.4 * s;
        c.beginPath(); c.ellipse(0, mouthY + 0.8 * s, 3.6 * s, 2.3 * s, 0, 0, Math.PI * 2); c.fill(); c.stroke();
        c.fillStyle = '#8bd3ff'; c.strokeStyle = '#2d4b6e'; c.lineWidth = 0.8 * s;
        c.beginPath(); c.moveTo(eyes[1] + 5.2 * s, eyeY - 3.6 * s); c.quadraticCurveTo(eyes[1] + 7.8 * s, eyeY + 0.6 * s, eyes[1] + 5.2 * s, eyeY + 2.0 * s); c.quadraticCurveTo(eyes[1] + 2.8 * s, eyeY + 0.6 * s, eyes[1] + 5.2 * s, eyeY - 3.6 * s); c.fill(); c.stroke();
        if (starY != null) {
          c.strokeStyle = 'rgba(255, 250, 232, 0.85)'; c.lineWidth = 1.3 * s;
          c.beginPath(); c.ellipse(0, starY, 11 * s, 3.4 * s, 0, 0.4, Math.PI * 1.85); c.stroke();
          c.fillStyle = '#ffd84a'; c.strokeStyle = '#6e3d0a'; c.lineWidth = 1.0;
          for (let k = 0; k < 3; k++) {
            const a = t * 5.2 + k * 2.094, px = Math.cos(a) * 12 * s, py = starY + Math.sin(a) * 3.8 * s;
            c.beginPath();
            for (let i = 0; i < 10; i++) { const rr = (i % 2 ? 1.5 : 3.4) * s, aa = -Math.PI / 2 + i * Math.PI / 5; c.lineTo(px + Math.cos(aa) * rr, py + Math.sin(aa) * rr); }
            c.closePath(); c.fill(); c.stroke();
          }
        }
        c.restore();
      }

      function krDrawSackBody(c, sw, sh, flare, hp, s, ink) {
        const sackPath = () => {
          c.beginPath();
          c.moveTo(-sw * 0.86, -sh);
          c.lineTo(sw * 0.86, -sh);
          c.bezierCurveTo(sw * 1.14 * flare, -sh * 0.60, sw * 1.15 * flare, -sh * 0.16, sw * 0.94 * flare, 0);
          c.quadraticCurveTo(sw * 0.42, 6.5 * s, 0, 3.5 * s);
          c.quadraticCurveTo(-sw * 0.42, 6.5 * s, -sw * 0.94 * flare, 0);
          c.bezierCurveTo(-sw * 1.15 * flare, -sh * 0.16, -sw * 1.14 * flare, -sh * 0.60, -sw * 0.86, -sh);
          c.closePath();
        };
        const sg = c.createLinearGradient(-sw, 0, sw, 0);
        sg.addColorStop(0, 'rgba(42, 22, 8, 0.34)');
        sg.addColorStop(0.32, 'rgba(255, 244, 214, 0.28)');
        sg.addColorStop(0.72, 'rgba(44, 24, 8, 0.12)');
        sg.addColorStop(1, 'rgba(36, 18, 6, 0.38)');
        c.fillStyle = hp.sackCol;
        sackPath();
        c.fill();
        c.save(); c.clip();
        c.fillStyle = sg; c.fillRect(-sw * 1.3, -sh, sw * 2.6, sh + 9 * s);
        // Detailed cross-hatched jute burlap weave
        c.strokeStyle = 'rgba(66, 38, 16, 0.24)'; c.lineWidth = 0.95;
        for (let k = -sw * 1.25; k < sw * 1.25; k += 3.2 * s) {
          c.beginPath(); c.moveTo(k, -sh); c.lineTo(k + 2.4 * s, 6.5 * s); c.stroke();
        }
        for (let k = -sh + 2 * s; k < 5.5 * s; k += 3.3 * s) {
          c.beginPath(); c.moveTo(-sw * 1.25, k); c.lineTo(sw * 1.25, k + 1.1 * s); c.stroke();
        }
        // Subtle sewn side seam stitches
        c.strokeStyle = 'rgba(54, 30, 12, 0.35)'; c.lineWidth = 1.1; c.setLineDash([2.5 * s, 2.5 * s]);
        c.beginPath(); c.moveTo(-sw * 0.78, -sh + 4 * s); c.lineTo(-sw * 0.84, -2 * s); c.stroke();
        c.setLineDash([]);
        // Colored sack stripe for special shop sacks (beras, merahputih, batik, emas)
        const isPlainBurlap = ['#b8864b', '#b38352', '#ab7e4e', '#a87c4f', '#b6854d', '#ad7d48', '#b5844e', '#a67644', '#b7874e', '#a47545'].includes(hp.sackCol);
        if (hp.stripeCol && !isPlainBurlap) {
          c.fillStyle = hp.stripeCol; c.globalAlpha = 0.82;
          c.fillRect(-sw * 1.2, -sh * 0.54, sw * 2.4, 5.4 * s);
          c.globalAlpha = 1;
        }
        // Expressive cloth crease folds
        c.strokeStyle = 'rgba(52, 28, 12, 0.38)'; c.lineWidth = 1.4;
        c.beginPath();
        c.moveTo(-sw * 0.36, -sh * 0.88); c.quadraticCurveTo(-sw * 0.54, -sh * 0.42, -sw * 0.24, -2 * s);
        c.moveTo(sw * 0.34, -sh * 0.84); c.quadraticCurveTo(sw * 0.54, -sh * 0.38, sw * 0.28, -2 * s);
        c.moveTo(-sw * 0.18, -sh * 0.25); c.quadraticCurveTo(0, -sh * 0.10, sw * 0.18, -sh * 0.26);
        c.stroke();
        c.restore();
        sackPath();
        c.strokeStyle = ink; c.lineWidth = Math.max(2.1, 2.35 * s); c.lineJoin = 'round'; c.stroke();
      }

      // Reusable storybook character torso + head renderer (used for BOTH live racers AND menu avatars!)
      function krDrawCharacterHeadAndTorso(c, hp, chDef, s, air, t, ink, sx, avatarMode) {
        const b = chDef.build || 'chubby';
        const isChubby = b === 'chubby';
        const isGirl = b === 'girl';
        const isGlass = b === 'glass';
        const isSlim = b === 'slim';
        const isHijab = b === 'hijab';
        const isSpike = b === 'spike';
        const isBob = b === 'bob';
        const isPeci = b === 'peci';
        const isBun = b === 'bun';
        const isShades = b === 'shades';

        const [skinHi, skinMid, skinLo] = chDef.skin;
        const torsoW = (isChubby ? 15.0 : (isGlass ? 11.8 : 13.0)) * s;
        const torsoTop = avatarMode ? -14 * s : (-hp._sh - 23 * s);

        if (!avatarMode) {
          // T-shirt torso with shading + short sleeves + collar
          const tg = c.createLinearGradient(-torsoW, torsoTop, torsoW, torsoTop + 24 * s);
          tg.addColorStop(0, hp.shirt); tg.addColorStop(1, hp.sleeve || hp.shirt);
          c.fillStyle = tg; c.strokeStyle = ink; c.lineWidth = 1.85;
          c.beginPath(); c.roundRect(-torsoW, torsoTop, torsoW * 2, 26 * s, 7 * s); c.fill(); c.stroke();
          // Short sleeves
          c.fillStyle = hp.sleeve || hp.shirt; c.strokeStyle = ink; c.lineWidth = 1.5;
          c.beginPath(); c.roundRect(-torsoW - 2 * s, torsoTop + 1 * s, 7.2 * s, 9.5 * s, 3.5 * s); c.fill(); c.stroke();
          c.beginPath(); c.roundRect(torsoW - 5.2 * s, torsoTop + 1 * s, 7.2 * s, 9.5 * s, 3.5 * s); c.fill(); c.stroke();
          // Collar neckline
          c.strokeStyle = isPeci ? '#d43628' : 'rgba(255, 250, 236, 0.78)'; c.lineWidth = 1.8 * s;
          c.beginPath(); c.arc(0, torsoTop + 1.5 * s, 5.2 * s, 0.2, Math.PI - 0.2); c.stroke();
          // Arms & Fists gripping sack rim
          const sw = hp._sw, sh = hp._sh;
          const elbowOut = (torsoW + (5 + air * 3.5) * s);
          for (const sx2 of [-1, 1]) {
            c.strokeStyle = ink; c.lineWidth = 7.4 * s;
            c.beginPath(); c.moveTo(sx2 * (torsoW - 2 * s), torsoTop + 7 * s); c.quadraticCurveTo(sx2 * elbowOut, torsoTop + 16 * s, sx2 * (sw * 0.72), -sh + 1.5 * s); c.stroke();
            c.strokeStyle = skinMid; c.lineWidth = 4.6 * s;
            c.beginPath(); c.moveTo(sx2 * (torsoW - 2 * s), torsoTop + 7 * s); c.quadraticCurveTo(sx2 * elbowOut, torsoTop + 16 * s, sx2 * (sw * 0.72), -sh + 1.5 * s); c.stroke();
          }
          // Rolled burlap sack lip
          c.fillStyle = hp.sackCol; c.strokeStyle = ink; c.lineWidth = 1.85;
          c.beginPath(); c.roundRect(-sw * 0.96, -sh - 3.2 * s, sw * 1.92, 6.4 * s, 3.2 * s); c.fill(); c.stroke();
          // Knuckled fists gripping rim
          c.fillStyle = skinHi; c.strokeStyle = ink; c.lineWidth = 1.4;
          for (const sx2 of [-1, 1]) {
            c.beginPath(); c.ellipse(sx2 * (sw * 0.68), -sh + 0.5 * s, 4.2 * s, 3.4 * s, sx2 * 0.2, 0, Math.PI * 2); c.fill(); c.stroke();
          }
        } else {
          // Avatar mini-shoulders
          c.fillStyle = hp.shirt; c.strokeStyle = ink; c.lineWidth = 1.7;
          c.beginPath(); c.roundRect(-torsoW * 0.95, torsoTop + 3 * s, torsoW * 1.9, 15 * s, 6 * s); c.fill(); c.stroke();
        }

        // Head base
        const hy = torsoTop - (avatarMode ? 9.5 : 12) * s;
        const headRx = (isChubby ? 13.6 : (isGirl || isBob || isHijab ? 12.1 : 11.5)) * s;
        const headRy = (isChubby ? 12.6 : 12.0) * s;

        // Back hair / Hijab drape behind head
        if (isGirl) {
          const pBounce = (air * 4.5 + Math.sin(t * 11 + sx * 0.04) * 2.2) * s;
          for (const dir of [-1, 1]) {
            c.save();
            c.translate(dir * (headRx * 0.88), hy - 5.2 * s);
            c.rotate(dir * (0.28 - air * 0.25) + Math.sin(t * 10 + dir) * 0.08);
            c.fillStyle = '#241710'; c.strokeStyle = ink; c.lineWidth = 1.6;
            c.beginPath();
            c.moveTo(0, 0);
            c.quadraticCurveTo(dir * 9 * s, -6 * s - pBounce * 0.3, dir * 13.5 * s, -2 * s - pBounce * 0.4);
            c.quadraticCurveTo(dir * 10 * s, 5 * s - pBounce * 0.2, dir * 2 * s, 3.5 * s);
            c.closePath(); c.fill(); c.stroke();
            c.fillStyle = hp.band || '#f6c93b';
            c.beginPath(); c.ellipse(dir * 1.5 * s, 0.5 * s, 2.5 * s, 3.2 * s, 0, 0, Math.PI * 2); c.fill(); c.stroke();
            c.restore();
          }
        } else if (isBob) {
          // Cute bob cut back silhouette
          c.fillStyle = '#261810'; c.strokeStyle = ink; c.lineWidth = 1.6;
          c.beginPath();
          c.ellipse(0, hy + 1 * s, headRx * 1.18, headRy * 1.08, 0, 0, Math.PI * 2);
          c.fill(); c.stroke();
        } else if (isBun) {
          // Pink: lush long wavy feminine hair draping past both cheeks & shoulders!
          const hSway = Math.sin(t * 7 + sx * 0.04) * 1.3 * s + air * 2.2 * s;
          c.fillStyle = '#381e16'; c.strokeStyle = ink; c.lineWidth = 1.65;
          c.beginPath();
          c.moveTo(-headRx * 1.06, hy - headRy * 0.45);
          c.quadraticCurveTo(-headRx * 1.44, hy + headRy * 0.35, -headRx * 1.26 - hSway * 0.4, hy + headRy * 1.48);
          c.quadraticCurveTo(-headRx * 0.82, hy + headRy * 1.72, -headRx * 0.42, hy + headRy * 1.35);
          c.lineTo(headRx * 0.42, hy + headRy * 1.35);
          c.quadraticCurveTo(headRx * 0.82, hy + headRy * 1.72, headRx * 1.26 + hSway * 0.4, hy + headRy * 1.48);
          c.quadraticCurveTo(headRx * 1.44, hy + headRy * 0.35, headRx * 1.06, hy - headRy * 0.45);
          c.arc(0, hy - headRy * 0.25, headRx * 1.12, 0, Math.PI, true);
          c.closePath(); c.fill(); c.stroke();
        } else if (isHijab) {
          // Pastel pink-purple hijab outer drape!
          const hjG = c.createRadialGradient(-3 * s, hy - 5 * s, 2, 0, hy + 2 * s, headRx * 1.45);
          hjG.addColorStop(0, '#fbc5dc'); hjG.addColorStop(0.65, '#e88eb6'); hjG.addColorStop(1, '#b85c88');
          c.fillStyle = hjG; c.strokeStyle = ink; c.lineWidth = 1.8;
          c.beginPath();
          c.ellipse(0, hy + 1.5 * s, headRx * 1.24, headRy * 1.22, 0, 0, Math.PI * 2);
          c.fill(); c.stroke();
          // Hijab shawl fold over chest
          c.beginPath();
          c.moveTo(-headRx * 1.02, hy + headRy * 0.62);
          c.quadraticCurveTo(0, hy + headRy * 1.45, headRx * 1.02, hy + headRy * 0.62);
          c.quadraticCurveTo(0, hy + headRy * 0.98, -headRx * 1.02, hy + headRy * 0.62);
          c.fill(); c.stroke();
        }

        // Ears (hidden for hijab)
        if (!isHijab) {
          c.fillStyle = skinMid; c.strokeStyle = ink; c.lineWidth = 1.55;
          for (const ex of [-1, 1]) { c.beginPath(); c.arc(ex * (headRx - 0.5 * s), hy + 1 * s, 2.9 * s, 0, Math.PI * 2); c.fill(); c.stroke(); }
        }

        // Head shape with warm storybook radial shading
        const hg = c.createRadialGradient(-4 * s, hy - 5 * s, 1, 0, hy, headRx * 1.15);
        hg.addColorStop(0, skinHi); hg.addColorStop(1, skinLo);
        c.fillStyle = hg; c.strokeStyle = ink; c.lineWidth = 1.85;
        c.beginPath(); c.ellipse(0, hy, isHijab ? headRx * 0.88 : headRx, isHijab ? headRy * 0.90 : headRy, 0, 0, Math.PI * 2); c.fill(); c.stroke();

        // Distinct Hairstyles & Headgear for ALL 8 characters!
        c.fillStyle = '#23160f'; c.strokeStyle = ink; c.lineWidth = 1.45;
        if (isChubby) {
          // Budi: messy black bangs + iconic red-and-white 17-an headband with fluttering tails!
          c.beginPath();
          c.ellipse(0, hy - 2.4 * s, headRx * 1.03, headRy * 0.95, 0, Math.PI * 1.04, Math.PI * 1.96);
          c.lineTo(headRx * 0.72, hy - 5 * s); c.lineTo(headRx * 0.35, hy - 2.5 * s);
          c.lineTo(0, hy - 5.2 * s); c.lineTo(-headRx * 0.38, hy - 2.5 * s); c.lineTo(-headRx * 0.75, hy - 5 * s);
          c.closePath(); c.fill(); c.stroke();
          // Red & white 17-an headband
          c.fillStyle = '#dc3528'; c.strokeStyle = ink; c.lineWidth = 1.35;
          c.beginPath(); c.roundRect(-headRx * 0.98, hy - 7.8 * s, headRx * 1.96, 4.6 * s, 2 * s); c.fill(); c.stroke();
          c.fillStyle = '#fffaf0'; c.fillRect(-headRx * 0.92, hy - 5.4 * s, headRx * 1.84, 2.0 * s);
          const fl = Math.sin(t * 15 + sx * 0.05) * 2.8 * s;
          c.fillStyle = '#dc3528'; c.beginPath();
          c.moveTo(-headRx * 0.95, hy - 6.0 * s);
          c.quadraticCurveTo(-headRx * 1.55, hy - 9.0 * s + fl, -headRx * 1.92, hy - 5.0 * s - fl);
          c.lineTo(-headRx * 1.72, hy - 2.0 * s - fl);
          c.quadraticCurveTo(-headRx * 1.32, hy - 4.0 * s + fl, -headRx * 0.95, hy - 4.0 * s);
          c.closePath(); c.fill(); c.stroke();
        } else if (isSlim) {
          // Raka (Biru): fluffy curly hair tufts + COOL BACKWARDS BLUE CAP (matching preview!)
          for (const [cx0, cy0, rr] of [[-0.86, -0.25, 3.2], [-0.72, -0.58, 3.6], [0.84, -0.24, 3.2], [0.70, -0.56, 3.6], [0, -0.78, 3.8]]) {
            c.beginPath(); c.arc(cx0 * headRx, hy + cy0 * headRy, rr * s, 0, Math.PI * 2); c.fill(); c.stroke();
          }
          // Backwards baseball cap brim sticking out to the left
          c.fillStyle = '#1d4ed8'; c.strokeStyle = ink; c.lineWidth = 1.5;
          c.beginPath();
          c.moveTo(-headRx * 0.72, hy - 5.2 * s);
          c.quadraticCurveTo(-headRx * 1.55, hy - 5.6 * s, -headRx * 1.52, hy - 2.2 * s);
          c.quadraticCurveTo(-headRx * 1.05, hy - 1.8 * s, -headRx * 0.65, hy - 3.2 * s);
          c.closePath(); c.fill(); c.stroke();
          // Cap dome
          const capG = c.createRadialGradient(-2 * s, hy - 11 * s, 1, 0, hy - 6 * s, headRx * 1.1);
          capG.addColorStop(0, '#60a5fa'); capG.addColorStop(0.55, '#2b74d8'); capG.addColorStop(1, '#1e40af');
          c.fillStyle = capG;
          c.beginPath(); c.ellipse(0.5 * s, hy - 5.0 * s, headRx * 0.98, headRy * 0.78, 0, Math.PI, Math.PI * 2); c.closePath(); c.fill(); c.stroke();
          // Little white cap strap cutout on forehead
          c.fillStyle = '#f8fafc'; c.beginPath(); c.roundRect(-3.6 * s, hy - 7.5 * s, 7.2 * s, 2.5 * s, 1.2 * s); c.fill();
        } else if (isGirl) {
          // Sari (Hijau): full dark hair cap with wispy bangs
          c.beginPath();
          c.ellipse(0, hy - 2.4 * s, headRx * 1.04, headRy * 0.92, 0, Math.PI * 1.04, Math.PI * 1.96);
          c.quadraticCurveTo(headRx * 0.45, hy - 4 * s, 2 * s, hy - 6.5 * s);
          c.quadraticCurveTo(-2 * s, hy - 3.5 * s, -headRx * 0.55, hy - 5.5 * s);
          c.closePath(); c.fill();
        } else if (isGlass) {
          // Doni (Kuning): neat side-parted tousled hair (like preview!)
          c.beginPath();
          c.ellipse(0, hy - 2.8 * s, headRx * 1.05, headRy * 0.94, 0, Math.PI * 1.02, Math.PI * 1.98);
          c.quadraticCurveTo(headRx * 0.65, hy - 5.2 * s, headRx * 0.25, hy - 3.2 * s);
          c.quadraticCurveTo(-headRx * 0.20, hy - 7.2 * s, -headRx * 0.98, hy - 3.5 * s);
          c.closePath(); c.fill(); c.stroke();
        } else if (isHijab) {
          // Inner white hijab ciput band + cute yellow flower pin
          c.strokeStyle = '#fff5f8'; c.lineWidth = 2.0 * s;
          c.beginPath(); c.arc(0, hy - 0.5 * s, headRx * 0.88, Math.PI * 1.15, Math.PI * 1.85); c.stroke();
          c.fillStyle = '#facc15'; c.strokeStyle = ink; c.lineWidth = 1.0;
          c.beginPath(); c.arc(headRx * 0.78, hy - 4.5 * s, 2.3 * s, 0, Math.PI * 2); c.fill(); c.stroke();
        } else if (isSpike) {
          // Bagas (Oranye): cool spiky anime-ish hair tuft!
          c.beginPath();
          c.moveTo(-headRx * 0.96, hy - 3 * s);
          c.lineTo(-headRx * 1.08, hy - 9.5 * s);
          c.lineTo(-headRx * 0.55, hy - 7.5 * s);
          c.lineTo(-headRx * 0.38, hy - 14.2 * s);
          c.lineTo(headRx * 0.08, hy - 9.2 * s);
          c.lineTo(headRx * 0.52, hy - 13.8 * s);
          c.lineTo(headRx * 0.68, hy - 8.0 * s);
          c.lineTo(headRx * 1.08, hy - 9.0 * s);
          c.lineTo(headRx * 0.96, hy - 2.8 * s);
          c.quadraticCurveTo(0, hy - 6.2 * s, -headRx * 0.96, hy - 3 * s);
          c.closePath(); c.fill(); c.stroke();
        } else if (isBob) {
          // Lina (Tosca): neat bangs + cute red ribbon headband!
          c.beginPath();
          c.ellipse(0, hy - 2.5 * s, headRx * 1.05, headRy * 0.92, 0, Math.PI * 1.02, Math.PI * 1.98);
          c.lineTo(headRx * 0.85, hy - 3.6 * s);
          c.quadraticCurveTo(0, hy - 5.4 * s, -headRx * 0.85, hy - 3.6 * s);
          c.closePath(); c.fill();
          // Red headband + bow on top right
          c.strokeStyle = '#e03e3e'; c.lineWidth = 2.6 * s;
          c.beginPath(); c.arc(0, hy - 1.5 * s, headRx * 0.96, Math.PI * 1.12, Math.PI * 1.88); c.stroke();
          c.fillStyle = '#e03e3e'; c.strokeStyle = ink; c.lineWidth = 1.2;
          c.beginPath(); c.ellipse(headRx * 0.52, hy - headRy * 0.88, 3.6 * s, 2.2 * s, -0.35, 0, Math.PI * 2); c.fill(); c.stroke();
          c.beginPath(); c.ellipse(headRx * 0.82, hy - headRy * 0.68, 3.2 * s, 2.0 * s, 0.35, 0, Math.PI * 2); c.fill(); c.stroke();
        } else if (isPeci) {
          // Ujang: classic black Indonesian velvet peci (songkok)!
          c.fillStyle = '#241e1a'; c.strokeStyle = ink; c.lineWidth = 1.6;
          c.beginPath();
          c.moveTo(-headRx * 0.92, hy - 4.2 * s);
          c.lineTo(-headRx * 0.84, hy - 14.5 * s);
          c.quadraticCurveTo(0, hy - 16.2 * s, headRx * 0.84, hy - 14.5 * s);
          c.lineTo(headRx * 0.92, hy - 4.2 * s);
          c.quadraticCurveTo(0, hy - 6.0 * s, -headRx * 0.92, hy - 4.2 * s);
          c.closePath(); c.fill(); c.stroke();
          c.strokeStyle = 'rgba(255,240,200,0.35)'; c.lineWidth = 1.2;
          c.beginPath(); c.moveTo(-headRx * 0.72, hy - 12.2 * s); c.quadraticCurveTo(0, hy - 13.6 * s, headRx * 0.72, hy - 12.2 * s); c.stroke();
        } else if (isBun) {
          // Pink: soft girly side-swept bangs + cute pink ribbon bow!
          c.fillStyle = '#381e16'; c.strokeStyle = ink; c.lineWidth = 1.45;
          c.beginPath();
          c.ellipse(0, hy - 2.2 * s, headRx * 1.06, headRy * 0.92, 0, Math.PI * 1.02, Math.PI * 1.98);
          c.quadraticCurveTo(headRx * 0.55, hy - 3.0 * s, headRx * 0.18, hy - 5.8 * s);
          c.quadraticCurveTo(-headRx * 0.22, hy - 2.2 * s, -headRx * 0.98, hy - 2.0 * s);
          c.closePath(); c.fill(); c.stroke();
          // Cute pink twin-loop ribbon bow on upper left (clearly visible in avatar!)
          const bx0 = -headRx * 0.62, by0 = hy - headRy * 0.68;
          c.fillStyle = '#f472b6'; c.strokeStyle = ink; c.lineWidth = 1.15;
          c.beginPath(); c.ellipse(bx0 - 2.8 * s, by0 - 0.6 * s, 3.2 * s, 2.1 * s, -0.35, 0, Math.PI * 2); c.fill(); c.stroke();
          c.beginPath(); c.ellipse(bx0 + 2.6 * s, by0 + 0.5 * s, 3.0 * s, 2.0 * s, 0.35, 0, Math.PI * 2); c.fill(); c.stroke();
          c.fillStyle = '#fde047';
          c.beginPath(); c.arc(bx0, by0, 1.6 * s, 0, Math.PI * 2); c.fill(); c.stroke();
        } else if (isShades) {
          // Hitam: cool wavy pompadour / side-sweep hairstyle!
          c.fillStyle = '#1f1814'; c.strokeStyle = ink; c.lineWidth = 1.5;
          c.beginPath();
          c.moveTo(-headRx * 0.96, hy - 3.0 * s);
          c.quadraticCurveTo(-headRx * 1.05, hy - 13.5 * s, -headRx * 0.15, hy - 14.5 * s);
          c.quadraticCurveTo(headRx * 0.85, hy - 15.2 * s, headRx * 1.15, hy - 8.5 * s);
          c.quadraticCurveTo(headRx * 0.96, hy - 4.0 * s, headRx * 0.88, hy - 3.0 * s);
          c.quadraticCurveTo(0, hy - 6.8 * s, -headRx * 0.96, hy - 3.0 * s);
          c.closePath(); c.fill(); c.stroke();
          c.strokeStyle = 'rgba(255,245,220,0.28)'; c.lineWidth = 1.3;
          c.beginPath(); c.moveTo(-headRx * 0.45, hy - 10.5 * s); c.quadraticCurveTo(headRx * 0.2, hy - 12.2 * s, headRx * 0.72, hy - 9.2 * s); c.stroke();
        }

        // Rosy cheeks (+ cute band-aid on Bagas's cheek!)
        c.fillStyle = 'rgba(232, 102, 92, 0.34)';
        for (const ex of [-1, 1]) { c.beginPath(); c.ellipse(ex * (headRx * 0.56), hy + 3.2 * s, 2.6 * s, 1.5 * s, 0, 0, Math.PI * 2); c.fill(); }
        if (isSpike) {
          c.fillStyle = '#f8e3c4'; c.strokeStyle = '#9e7550'; c.lineWidth = 0.9;
          c.save(); c.translate(headRx * 0.55, hy + 2.8 * s); c.rotate(-0.2);
          c.beginPath(); c.roundRect(-3.0 * s, -1.3 * s, 6.0 * s, 2.6 * s, 1 * s); c.fill(); c.stroke();
          c.restore();
        }

        // Distinct Live Facial Expressions for EVERY character across 4 states:
        // 1) fallen (dazed/stars), 2) antic/charge (straining or panicked in red), 3) jump (joyful cheer), 4) idle (signature look)
        const isAntic = !avatarMode && hp.y <= 0 && hp.charge > 0.12;
        const overWarn = !avatarMode && hp.y <= 0 && hp.charge > 0.82;
        const isJumping = !avatarMode && air > 0.08 && hp.fallenT <= 0;

        // Helper to draw glasses/shades overlays on top of dynamic expressions
        const drawGlassFrames = (panicked) => {
          c.fillStyle = panicked ? 'rgba(255, 245, 240, 0.88)' : 'rgba(255, 255, 255, 0.72)';
          c.strokeStyle = ink; c.lineWidth = 1.45 * s;
          c.beginPath(); c.arc(-3.9 * s, hy + 0.4 * s, 3.6 * s, 0, Math.PI * 2); c.fill(); c.stroke();
          c.beginPath(); c.arc(4.1 * s, hy + 0.4 * s, 3.6 * s, 0, Math.PI * 2); c.fill(); c.stroke();
          c.beginPath(); c.moveTo(-0.3 * s, hy + 0.3 * s); c.lineTo(0.5 * s, hy + 0.3 * s); c.stroke();
        };
        const drawShadesFrames = (tiltAng) => {
          c.save();
          if (tiltAng) c.rotate(tiltAng);
          c.fillStyle = '#18181b'; c.strokeStyle = '#f59e0b'; c.lineWidth = 1.45 * s;
          c.beginPath(); c.roundRect(-8.2 * s, hy - 2.6 * s, 7.2 * s, 5.2 * s, 2.0 * s); c.fill(); c.stroke();
          c.beginPath(); c.roundRect(1.2 * s, hy - 2.6 * s, 7.2 * s, 5.2 * s, 2.0 * s); c.fill(); c.stroke();
          c.beginPath(); c.moveTo(-1.0 * s, hy - 0.8 * s); c.lineTo(1.2 * s, hy - 0.8 * s); c.stroke();
          c.strokeStyle = 'rgba(255,255,255,0.65)'; c.lineWidth = 1.2 * s;
          c.beginPath();
          c.moveTo(-6.8 * s, hy + 1.2 * s); c.lineTo(-4.2 * s, hy - 1.4 * s);
          c.moveTo(2.6 * s, hy + 1.2 * s); c.lineTo(5.2 * s, hy - 1.4 * s);
          c.stroke();
          c.restore();
        };

        if (hp.fallenT > 0) {
          // STATE 4: FALLEN: dizzy spiral/X eyes + wobbly mouth + spinning gold stars!
          krDazedFace(c, [-4 * s, 4 * s], hy + 0.5 * s, hy + 5.2 * s, s, '#20140c', hy - 19 * s, t);
          if (isShades) drawShadesFrames(0.24);
        } else if (overWarn) {
          // STATE 2B: ANTIC DANGER (RED ZONE): wide panicked eyes + trembling O-mouth!
          c.strokeStyle = '#23160f'; c.lineWidth = 1.55 * s;
          c.beginPath();
          c.moveTo(-6.8 * s, hy - 4.2 * s); c.lineTo(-2.2 * s, hy - 3.0 * s);
          c.moveTo(6.8 * s, hy - 4.2 * s); c.lineTo(2.2 * s, hy - 3.0 * s);
          c.stroke();
          if (isGlass) {
            drawGlassFrames(true);
            c.fillStyle = '#1b1109';
            c.beginPath(); c.arc(-3.9 * s, hy + 0.4 * s, 1.1 * s, 0, Math.PI * 2); c.arc(4.1 * s, hy + 0.4 * s, 1.1 * s, 0, Math.PI * 2); c.fill();
          } else {
            c.fillStyle = '#ffffff'; c.strokeStyle = ink; c.lineWidth = 1.3 * s;
            c.beginPath(); c.arc(-4.0 * s, hy + 0.3 * s, 3.0 * s, 0, Math.PI * 2); c.fill(); c.stroke();
            c.beginPath(); c.arc(4.2 * s, hy + 0.3 * s, 3.0 * s, 0, Math.PI * 2); c.fill(); c.stroke();
            c.fillStyle = '#1b1109';
            c.beginPath(); c.arc(-4.0 * s, hy + 0.4 * s, 1.1 * s, 0, Math.PI * 2); c.arc(4.2 * s, hy + 0.4 * s, 1.1 * s, 0, Math.PI * 2); c.fill();
            if (isShades) { c.save(); c.translate(0, -3.2 * s); drawShadesFrames(0); c.restore(); }
          }
          // Panicked open O-mouth
          c.fillStyle = '#8b231b'; c.strokeStyle = ink; c.lineWidth = 1.45 * s;
          c.beginPath(); c.ellipse(0.2 * s, hy + 6.0 * s, 3.1 * s, 3.7 * s, 0, 0, Math.PI * 2); c.fill(); c.stroke();
        } else if (isAntic) {
          // STATE 2A: ANTIC / CHARGING: determined furrowed brows, focused squinted eyes, gritted teeth!
          c.strokeStyle = '#23160f'; c.lineWidth = 1.8 * s;
          c.beginPath();
          c.moveTo(-7.0 * s, hy - 3.6 * s); c.lineTo(-1.8 * s, hy - 1.6 * s);
          c.moveTo(7.0 * s, hy - 3.6 * s); c.lineTo(1.8 * s, hy - 1.6 * s);
          c.stroke();
          if (isGlass) {
            drawGlassFrames(false);
            c.strokeStyle = '#1f130c'; c.lineWidth = 1.65 * s;
            c.beginPath();
            c.moveTo(-5.8 * s, hy + 0.6 * s); c.lineTo(-2.1 * s, hy + 0.6 * s);
            c.moveTo(2.2 * s, hy + 0.6 * s); c.lineTo(5.9 * s, hy + 0.6 * s);
            c.stroke();
          } else if (isShades) {
            drawShadesFrames(0);
          } else {
            // Straining (> <) eyes
            c.strokeStyle = '#23160f'; c.lineWidth = 1.7 * s;
            c.beginPath();
            c.moveTo(-6.2 * s, hy - 0.8 * s); c.lineTo(-2.6 * s, hy + 0.5 * s); c.lineTo(-6.2 * s, hy + 1.8 * s);
            c.moveTo(6.4 * s, hy - 0.8 * s); c.lineTo(2.8 * s, hy + 0.5 * s); c.lineTo(6.4 * s, hy + 1.8 * s);
            c.stroke();
          }
          // Gritted-teeth effort mouth
          c.fillStyle = '#ffffff'; c.strokeStyle = ink; c.lineWidth = 1.35 * s;
          c.beginPath(); c.roundRect(-4.0 * s, hy + 4.3 * s, 8.2 * s, 3.3 * s, 1.5 * s); c.fill(); c.stroke();
          c.beginPath();
          c.moveTo(-4.0 * s, hy + 5.95 * s); c.lineTo(4.2 * s, hy + 5.95 * s);
          c.moveTo(-1.2 * s, hy + 4.3 * s); c.lineTo(-1.2 * s, hy + 7.6 * s);
          c.moveTo(1.6 * s, hy + 4.3 * s); c.lineTo(1.6 * s, hy + 7.6 * s);
          c.stroke();
        } else if (isJumping) {
          // STATE 3: JUMPING / AIRBORNE: joyful excited cheer (^ ^ eyes + wide laughing grin)!
          c.strokeStyle = '#23160f'; c.lineWidth = 1.45 * s;
          c.beginPath();
          c.arc(-4.0 * s, hy - 3.2 * s, 2.3 * s, Math.PI * 1.15, Math.PI * 1.85); c.stroke();
          c.beginPath();
          c.arc(4.2 * s, hy - 3.2 * s, 2.3 * s, Math.PI * 1.15, Math.PI * 1.85); c.stroke();
          if (isGlass) {
            drawGlassFrames(false);
            c.strokeStyle = '#1b1109'; c.lineWidth = 1.65 * s;
            c.beginPath(); c.arc(-3.9 * s, hy + 1.0 * s, 2.1 * s, Math.PI * 1.12, Math.PI * 1.88); c.stroke();
            c.beginPath(); c.arc(4.1 * s, hy + 1.0 * s, 2.1 * s, Math.PI * 1.12, Math.PI * 1.88); c.stroke();
          } else if (isShades) {
            drawShadesFrames(-0.04);
          } else {
            // Happy curved (^ ^) cheering eyes!
            c.strokeStyle = '#1f130c'; c.lineWidth = 1.85 * s;
            c.beginPath(); c.arc(-4.0 * s, hy + 1.2 * s, 2.7 * s, Math.PI * 1.12, Math.PI * 1.88); c.stroke();
            c.beginPath(); c.arc(4.2 * s, hy + 1.2 * s, 2.7 * s, Math.PI * 1.12, Math.PI * 1.88); c.stroke();
          }
          // Big joyful open cheering smile!
          c.fillStyle = '#8b231b'; c.strokeStyle = ink; c.lineWidth = 1.35 * s;
          c.beginPath(); c.arc(0.2 * s, hy + 3.6 * s, 4.5 * s, 0.06, Math.PI - 0.06); c.closePath(); c.fill(); c.stroke();
          c.fillStyle = '#f27885';
          c.beginPath(); c.ellipse(0.2 * s, hy + 6.8 * s, 2.3 * s, 1.3 * s, 0, 0, Math.PI * 2); c.fill();
          c.fillStyle = '#ffffff';
          c.fillRect(-3.0 * s, hy + 3.8 * s, 6.4 * s, 1.25 * s);
        } else if (isGirl) {
          // IDLE: Hijau: competitive squinted eyes (> <) + cheeky pink tongue out!
          c.strokeStyle = '#23160f'; c.lineWidth = 1.65 * s;
          c.beginPath(); c.moveTo(-6.8 * s, hy - 3.2 * s); c.lineTo(-2.2 * s, hy - 1.6 * s);
          c.moveTo(6.8 * s, hy - 3.2 * s); c.lineTo(2.2 * s, hy - 1.6 * s); c.stroke();
          c.beginPath();
          c.moveTo(-6.0 * s, hy - 0.5 * s); c.lineTo(-3.0 * s, hy + 0.8 * s); c.lineTo(-6.0 * s, hy + 2.0 * s);
          c.moveTo(6.0 * s, hy - 0.5 * s); c.lineTo(3.0 * s, hy + 0.8 * s); c.lineTo(6.0 * s, hy + 2.0 * s); c.stroke();
          c.strokeStyle = ink; c.lineWidth = 1.45 * s;
          c.beginPath(); c.moveTo(-3.4 * s, hy + 4.8 * s); c.quadraticCurveTo(0.4 * s, hy + 4.2 * s, 4.0 * s, hy + 5.2 * s); c.stroke();
          c.fillStyle = '#f27285'; c.strokeStyle = ink; c.lineWidth = 1.15 * s;
          c.beginPath(); c.ellipse(2.0 * s, hy + 6.8 * s, 2.4 * s, 2.1 * s, 0.25, 0, Math.PI * 2); c.fill(); c.stroke();
        } else if (isGlass) {
          // IDLE: Kuning: round spectacles + wide curious eyes + little O mouth!
          drawGlassFrames(false);
          c.fillStyle = '#1c120a';
          c.beginPath(); c.arc(-3.4 * s, hy + 0.4 * s, 1.3 * s, 0, Math.PI * 2); c.arc(4.6 * s, hy + 0.4 * s, 1.3 * s, 0, Math.PI * 2); c.fill();
          c.strokeStyle = '#23160f'; c.lineWidth = 1.3 * s;
          c.beginPath(); c.moveTo(-6.6 * s, hy - 3.6 * s); c.lineTo(-2.4 * s, hy - 4.3 * s);
          c.moveTo(6.6 * s, hy - 3.6 * s); c.lineTo(2.4 * s, hy - 4.3 * s); c.stroke();
          c.fillStyle = '#82241a'; c.strokeStyle = ink; c.lineWidth = 1.25 * s;
          c.beginPath(); c.ellipse(0.4 * s, hy + 5.8 * s, 1.9 * s, 1.5 * s, 0, 0, Math.PI * 2); c.fill(); c.stroke();
        } else if (isSlim) {
          // IDLE: Biru: bright excited sparkling eyes + joyful grin!
          c.strokeStyle = '#23160f'; c.lineWidth = 1.45 * s;
          c.beginPath(); c.arc(-3.8 * s, hy - 2.6 * s, 2.3 * s, Math.PI * 1.15, Math.PI * 1.85); c.stroke();
          c.beginPath(); c.arc(4.2 * s, hy - 2.6 * s, 2.3 * s, Math.PI * 1.15, Math.PI * 1.85); c.stroke();
          c.fillStyle = '#ffffff'; c.strokeStyle = ink; c.lineWidth = 1.2 * s;
          c.beginPath(); c.ellipse(-3.6 * s, hy + 0.3 * s, 2.4 * s, 2.8 * s, 0, 0, Math.PI * 2); c.fill(); c.stroke();
          c.beginPath(); c.ellipse(4.2 * s, hy + 0.3 * s, 2.4 * s, 2.8 * s, 0, 0, Math.PI * 2); c.fill(); c.stroke();
          c.fillStyle = '#1b1109';
          c.beginPath(); c.arc(-3.0 * s, hy + 0.4 * s, 1.35 * s, 0, Math.PI * 2); c.arc(4.8 * s, hy + 0.4 * s, 1.35 * s, 0, Math.PI * 2); c.fill();
          c.fillStyle = '#ffffff';
          c.beginPath(); c.arc(-3.6 * s, hy - 0.5 * s, 0.55 * s, 0, Math.PI * 2); c.arc(4.2 * s, hy - 0.5 * s, 0.55 * s, 0, Math.PI * 2); c.fill();
          c.fillStyle = '#8b231b'; c.strokeStyle = ink; c.lineWidth = 1.35 * s;
          c.beginPath(); c.arc(0.4 * s, hy + 4.0 * s, 4.1 * s, 0.05, Math.PI - 0.05); c.closePath(); c.fill(); c.stroke();
          c.fillStyle = '#f27885'; c.beginPath(); c.ellipse(0.4 * s, hy + 6.6 * s, 2.0 * s, 1.1 * s, 0, 0, Math.PI * 2); c.fill();
        } else if (isHijab || isBob) {
          // IDLE: Ungu & Tosca: bright sparkling eyes + warm sweet smile!
          c.fillStyle = '#1f130c';
          for (const ex of [-3.6, 3.8]) {
            c.beginPath(); c.arc(ex * s, hy + 0.3 * s, 2.1 * s, 0, Math.PI * 2); c.fill();
            c.fillStyle = '#ffffff';
            c.beginPath(); c.arc((ex - 0.6) * s, hy - 0.4 * s, 0.75 * s, 0, Math.PI * 2); c.fill();
            c.fillStyle = '#1f130c';
          }
          c.strokeStyle = '#23160f'; c.lineWidth = 1.3 * s;
          c.beginPath(); c.arc(-3.6 * s, hy - 2.3 * s, 2.2 * s, Math.PI * 1.15, Math.PI * 1.85); c.stroke();
          c.beginPath(); c.arc(3.8 * s, hy - 2.3 * s, 2.2 * s, Math.PI * 1.15, Math.PI * 1.85); c.stroke();
          c.strokeStyle = ink; c.lineWidth = 1.5 * s;
          c.beginPath(); c.arc(0.2 * s, hy + 3.4 * s, 3.4 * s, 0.18 * Math.PI, 0.82 * Math.PI); c.stroke();
        } else if (isSpike) {
          // IDLE: Oranye: confident slanted brows + smirk!
          c.strokeStyle = '#23160f'; c.lineWidth = 1.75 * s;
          c.beginPath(); c.moveTo(-6.6 * s, hy - 2.8 * s); c.lineTo(-1.8 * s, hy - 1.6 * s);
          c.moveTo(6.6 * s, hy - 3.2 * s); c.lineTo(1.8 * s, hy - 1.8 * s); c.stroke();
          c.fillStyle = '#1f130c';
          c.beginPath(); c.arc(-3.6 * s, hy + 0.4 * s, 1.8 * s, 0, Math.PI * 2); c.arc(4.0 * s, hy + 0.4 * s, 1.8 * s, 0, Math.PI * 2); c.fill();
          c.fillStyle = '#ffffff';
          c.beginPath(); c.arc(-4.1 * s, hy - 0.2 * s, 0.6 * s, 0, Math.PI * 2); c.arc(3.5 * s, hy - 0.2 * s, 0.6 * s, 0, Math.PI * 2); c.fill();
          c.strokeStyle = ink; c.lineWidth = 1.55 * s;
          c.beginPath(); c.moveTo(-3.2 * s, hy + 5.2 * s); c.quadraticCurveTo(1.4 * s, hy + 6.4 * s, 4.6 * s, hy + 3.8 * s); c.stroke();
        } else if (isPeci) {
          // IDLE: Putih: friendly thick eyebrows + warm toothy grin!
          c.strokeStyle = '#23160f'; c.lineWidth = 2.0 * s;
          c.beginPath(); c.moveTo(-6.5 * s, hy - 2.4 * s); c.lineTo(-1.8 * s, hy - 2.6 * s);
          c.moveTo(1.8 * s, hy - 2.6 * s); c.lineTo(6.5 * s, hy - 2.4 * s); c.stroke();
          c.fillStyle = '#1b1109';
          c.beginPath(); c.arc(-3.6 * s, hy + 0.4 * s, 1.75 * s, 0, Math.PI * 2); c.arc(3.8 * s, hy + 0.4 * s, 1.75 * s, 0, Math.PI * 2); c.fill();
          c.fillStyle = '#ffffff'; c.strokeStyle = ink; c.lineWidth = 1.3 * s;
          c.beginPath(); c.arc(0.2 * s, hy + 4.0 * s, 4.1 * s, 0.08, Math.PI - 0.08); c.closePath(); c.fill(); c.stroke();
        } else if (isBun) {
          // IDLE: Pink: playful girly wink + cute eyelashes + freckles + sweet smile!
          c.strokeStyle = '#23160f'; c.lineWidth = 1.65 * s;
          c.beginPath(); c.arc(-3.8 * s, hy + 0.6 * s, 2.5 * s, Math.PI * 1.12, Math.PI * 1.88); c.stroke();
          c.fillStyle = '#1f130c';
          c.beginPath(); c.arc(4.0 * s, hy + 0.2 * s, 2.2 * s, 0, Math.PI * 2); c.fill();
          c.fillStyle = '#ffffff';
          c.beginPath(); c.arc(3.3 * s, hy - 0.5 * s, 0.8 * s, 0, Math.PI * 2); c.fill();
          // Cute feminine eyelashes on right eye
          c.strokeStyle = '#23160f'; c.lineWidth = 1.15 * s;
          c.beginPath();
          c.moveTo(5.9 * s, hy - 0.8 * s); c.lineTo(7.1 * s, hy - 1.8 * s);
          c.moveTo(6.2 * s, hy + 0.4 * s); c.lineTo(7.4 * s, hy + 0.1 * s);
          c.stroke();
          c.fillStyle = 'rgba(165, 86, 62, 0.45)';
          for (const [fx, fy] of [[-5.8, 3.0], [-4.5, 3.8], [5.8, 3.0], [4.5, 3.8]]) {
            c.beginPath(); c.arc(fx * s, hy + fy * s, 0.55 * s, 0, Math.PI * 2); c.fill();
          }
          c.fillStyle = '#9c2838'; c.strokeStyle = ink; c.lineWidth = 1.3 * s;
          c.beginPath(); c.arc(0.2 * s, hy + 4.0 * s, 3.7 * s, 0.1, Math.PI - 0.1); c.closePath(); c.fill(); c.stroke();
          c.fillStyle = '#f88ea4'; c.beginPath(); c.ellipse(0.2 * s, hy + 6.4 * s, 1.8 * s, 1.0 * s, 0, 0, Math.PI * 2); c.fill();
        } else if (isShades) {
          // IDLE: Hitam: cool retro sunglasses + chill smug grin!
          drawShadesFrames(0);
          c.strokeStyle = ink; c.lineWidth = 1.6 * s;
          c.beginPath(); c.moveTo(-2.8 * s, hy + 5.2 * s); c.quadraticCurveTo(1.6 * s, hy + 6.2 * s, 5.2 * s, hy + 3.6 * s); c.stroke();
        } else {
          // IDLE: Merah: determined brows + bright eyes + confident toothy smile!
          c.strokeStyle = '#23160f'; c.lineWidth = 1.8 * s;
          c.beginPath(); c.arc(-4.4 * s, hy - 2.6 * s, 2.4 * s, Math.PI * 1.15, Math.PI * 1.85); c.stroke();
          c.beginPath(); c.arc(4.8 * s, hy - 2.6 * s, 2.4 * s, Math.PI * 1.15, Math.PI * 1.85); c.stroke();
          c.fillStyle = '#ffffff'; c.strokeStyle = ink; c.lineWidth = 1.2 * s;
          c.beginPath(); c.ellipse(-4.2 * s, hy + 0.2 * s, 2.5 * s, 2.7 * s, 0, 0, Math.PI * 2); c.fill(); c.stroke();
          c.beginPath(); c.ellipse(4.8 * s, hy + 0.2 * s, 2.5 * s, 2.7 * s, 0, 0, Math.PI * 2); c.fill(); c.stroke();
          c.fillStyle = '#1b1109';
          c.beginPath(); c.arc(-3.5 * s, hy + 0.3 * s, 1.45 * s, 0, Math.PI * 2); c.arc(5.5 * s, hy + 0.3 * s, 1.45 * s, 0, Math.PI * 2); c.fill();
          c.fillStyle = '#82221a'; c.strokeStyle = ink; c.lineWidth = 1.45 * s;
          c.beginPath(); c.arc(0.5 * s, hy + 4.2 * s, 4.2 * s, 0.08, Math.PI - 0.08); c.closePath(); c.fill(); c.stroke();
          c.fillStyle = '#ffffff'; c.fillRect(-2.6 * s, hy + 4.3 * s, 6.2 * s, 1.3 * s);
        }

        // Comic sweat drops when overcharging or jumping hard!
        if (!avatarMode && (overWarn || air > 0.45) && hp.fallenT <= 0) {
          c.fillStyle = '#8ad4ff'; c.strokeStyle = '#2d4b6e'; c.lineWidth = 0.85;
          const dy = Math.sin(t * 18) * 2 * s;
          c.beginPath(); c.ellipse(-headRx - 4 * s, hy - 5 * s + dy, 2.2 * s, 1.3 * s, -0.5, 0, Math.PI * 2); c.fill(); c.stroke();
          c.beginPath(); c.ellipse(headRx + 4 * s, hy - 6 * s - dy, 2.2 * s, 1.3 * s, 0.5, 0, Math.PI * 2); c.fill(); c.stroke();
        }
      }

      // Comedic belly-flop / face-plant pose when a racer tumbles onto the dirt!
      function krDrawFallenCharacter(c, hp, sx, groundY, s, t, ink) {
        const chDef = krGetCharDef(hp.charId || hp.charType);
        const [skinHi, skinMid, skinLo] = chDef.skin;

        c.save();
        c.translate(sx, groundY);
        c.lineJoin = 'round'; c.lineCap = 'round';

        // Ground shadow under sprawled racer
        c.fillStyle = 'rgba(58, 34, 14, 0.30)';
        c.beginPath(); c.ellipse(2 * s, 5 * s, 35 * s, 9.5 * s, 0, 0, Math.PI * 2); c.fill();

        // Sprawled burlap sack lying horizontally behind
        const sackG = c.createLinearGradient(-34 * s, -12 * s, -34 * s, 8 * s);
        sackG.addColorStop(0, hp.sackCol || '#b8864b');
        sackG.addColorStop(1, '#7a5429');
        c.fillStyle = sackG; c.strokeStyle = ink; c.lineWidth = Math.max(2, 2.1 * s);
        c.beginPath();
        c.moveTo(-4 * s, -11 * s);
        c.quadraticCurveTo(-22 * s, -13 * s, -36 * s, -6 * s);
        c.quadraticCurveTo(-40 * s, 0, -35 * s, 7 * s);
        c.quadraticCurveTo(-20 * s, 10 * s, -4 * s, 8 * s);
        c.closePath(); c.fill(); c.stroke();

        // Horizontal torso
        c.fillStyle = hp.shirt || '#dc2626'; c.strokeStyle = ink; c.lineWidth = 1.9 * s;
        c.beginPath(); c.roundRect(-8 * s, -11 * s, 21 * s, 18 * s, 6 * s); c.fill(); c.stroke();
        // Rolled sack cuff around waist
        c.fillStyle = hp.sackCol || '#b8864b';
        c.beginPath(); c.roundRect(-9.5 * s, -12 * s, 5.5 * s, 20 * s, 2.5 * s); c.fill(); c.stroke();

        // Flailing outstretched arms
        const flail = Math.sin(t * 22 + sx * 0.1) * 2.5 * s;
        for (const ay of [-10, 6]) {
          c.strokeStyle = ink; c.lineWidth = 6.2 * s;
          c.beginPath(); c.moveTo(6 * s, ay * s); c.lineTo(24 * s, (ay + (ay < 0 ? -5 : 4)) * s + flail); c.stroke();
          c.strokeStyle = skinMid; c.lineWidth = 3.8 * s;
          c.beginPath(); c.moveTo(6 * s, ay * s); c.lineTo(24 * s, (ay + (ay < 0 ? -5 : 4)) * s + flail); c.stroke();
        }

        // Head propped up slightly with dazed X-eyes & spinning stars!
        const hx = 19 * s, hy = -5.5 * s;
        const hr = 11.4 * s;
        const hg = c.createRadialGradient(hx - 3 * s, hy - 4 * s, 1, hx, hy, hr * 1.15);
        hg.addColorStop(0, skinHi); hg.addColorStop(1, skinLo);
        c.fillStyle = hg; c.strokeStyle = ink; c.lineWidth = 1.9;
        c.beginPath(); c.arc(hx, hy, hr, 0, Math.PI * 2); c.fill(); c.stroke();
        c.fillStyle = chDef.build === 'hijab' ? '#e88eb6' : '#23160f';
        c.beginPath(); c.arc(hx - 1.5 * s, hy - 1.5 * s, hr * 1.02, Math.PI * 0.9, Math.PI * 1.9); c.closePath(); c.fill();
        c.save(); c.translate(hx, hy);
        krDazedFace(c, [-3.4 * s, 3.8 * s], -0.5 * s, 4.2 * s, s, '#20140c', -16 * s, t);
        c.restore();
        c.restore();
      }

      const _krSackSpriteCache = Object.create(null);
      function krGetSackSprite(stripImg, charId, sackId, isFallen) {
        if (!stripImg || !sackId || sackId === 'goni') return stripImg;
        if (charId === 'pocong') return stripImg; // Pocong uses kain kafan
        const cacheKey = `${charId}_${sackId}_${isFallen ? 'f' : 'j'}`;
        if (_krSackSpriteCache[cacheKey]) return _krSackSpriteCache[cacheKey];
        try {
          const w = stripImg.naturalWidth, h = stripImg.naturalHeight;
          if (!w || !h) return stripImg;
          const off = document.createElement('canvas');
          off.width = w; off.height = h;
          const octx = off.getContext('2d', { willReadFrequently: true });
          octx.drawImage(stripImg, 0, 0);
          const imgData = octx.getImageData(0, 0, w, h);
          const d = imgData.data;
          const totalFrames = isFallen ? 4 : 12;
          const cw = Math.floor(w / totalFrames);

          for (let fi = 0; fi < totalFrames; fi++) {
            const fx0 = fi * cw;
            const fx1 = Math.min(w, fx0 + cw);
            let minX = fx1, maxX = fx0, minY = h, maxY = 0;
            for (let y = 0; y < h; y++) {
              const rowOff = y * w;
              for (let x = fx0; x < fx1; x++) {
                if (d[(rowOff + x) * 4 + 3] > 30) {
                  if (x < minX) minX = x;
                  if (x > maxX) maxX = x;
                  if (y < minY) minY = y;
                  if (y > maxY) maxY = y;
                }
              }
            }
            if (maxY <= minY || maxX <= minX) continue;
            const bh = maxY - minY;
            const bw = maxX - minX;
            const isFlatFall = isFallen && fi >= 2;

            for (let y = minY; y <= maxY; y++) {
              const relY = (y - minY) / bh;
              if (!isFallen && relY < 0.56) continue;
              if (isFallen && !isFlatFall && relY < 0.50) continue;
              if (isFlatFall && relY < 0.26) continue;
              const rowOff = y * w;
              for (let x = minX; x <= maxX; x++) {
                const idx = (rowOff + x) * 4;
                const a = d[idx + 3];
                if (a <= 40) continue;
                const relX = (x - minX) / bw;
                if (isFlatFall && relX > 0.46) continue;

                const r = d[idx], g = d[idx + 1], b = d[idx + 2];
                const maxc = r > g ? (r > b ? r : b) : (g > b ? g : b);
                const minc = r < g ? (r < b ? r : b) : (g < b ? g : b);
                const sat = maxc > 0 ? (maxc - minc) / maxc : 0;
                const lum = 0.299 * r + 0.587 * g + 0.114 * b;

                // Match burlap tan/brown weave & folds while preserving dark ink outlines (lum <= 46) and shirts/skin
                if (lum <= 46 || r < g - 4 || g < b + 3 || sat >= (isFlatFall ? 0.58 : 0.72) || (r - g) >= 58) continue;

                const shade = Math.max(0.35, Math.min(1.26, lum / 165));
                const v = isFlatFall
                  ? Math.max(0, Math.min(1, (0.46 - relX) / 0.44))
                  : Math.max(0, Math.min(1, (relY - 0.56) / 0.42));
                const u = isFlatFall
                  ? Math.max(0, Math.min(1, (relY - 0.28) / 0.64))
                  : Math.max(0, Math.min(1, (relX - 0.15) / 0.70));

                let nr = r, ng = g, nb = b;
                if (sackId === 'beras') {
                  const stripe = (v > 0.26 && v < 0.33) || (v > 0.40 && v < 0.52) || (v > 0.58 && v < 0.64);
                  nr = (stripe ? 72 : 244) * shade;
                  ng = (stripe ? 148 : 238) * shade;
                  nb = (stripe ? 92 : 224) * shade;
                } else if (sackId === 'merahputih') {
                  const topRed = v < 0.50;
                  nr = (topRed ? 222 : 248) * shade;
                  ng = (topRed ? 44 : 244) * shade;
                  nb = (topRed ? 40 : 236) * shade;
                } else if (sackId === 'batik') {
                  const diag = Math.sin((u * 14 + v * 10) * Math.PI);
                  const band = Math.abs(v - 0.26) < 0.05 || Math.abs(v - 0.74) < 0.05;
                  const goldPat = diag > 0.35 || band;
                  nr = (goldPat ? 232 : 108) * shade;
                  ng = (goldPat ? 174 : 62) * shade;
                  nb = (goldPat ? 64 : 32) * shade;
                } else if (sackId === 'emas') {
                  const ribbon = v > 0.42 && v < 0.55;
                  const hi = Math.max(0.4, Math.min(1.32, shade * 1.12));
                  nr = ribbon ? 214 * shade : 248 * hi;
                  ng = ribbon ? 42 * shade : 198 * hi;
                  nb = ribbon ? 36 * shade : 54 * hi;
                }
                d[idx]     = nr < 0 ? 0 : (nr > 255 ? 255 : nr);
                d[idx + 1] = ng < 0 ? 0 : (ng > 255 ? 255 : ng);
                d[idx + 2] = nb < 0 ? 0 : (nb > 255 ? 255 : nb);
              }
            }
          }
          octx.putImageData(imgData, 0, 0);
          _krSackSpriteCache[cacheKey] = off;
          return off;
        } catch (_) {
          return stripImg;
        }
      }

      function krDrawHopper(c, hp, sx, groundY, s, isPlayer) {
        const ink = '#3b2412', t = kr.time || 0;
        const cos = (hp.costume === 'tuyul') ? 'tuyul' : null;
        const chDef0 = krGetCharDef(hp.charId || hp.charType);
        const activeSprSet = cos
          ? (window.KR_COSTUME_SPRITES && window.KR_COSTUME_SPRITES[cos])
          : (window.KR_CHAR_SPRITES && window.KR_CHAR_SPRITES[chDef0.id]);
        const isFallen = hp.fallenT > 0;
        const stripImg = activeSprSet ? (isFallen ? activeSprSet.fall : activeSprSet.jump) : null;

        if (stripImg && stripImg.complete && stripImg.naturalWidth > 0) {
          const totalFrames = isFallen ? 4 : 12;
          const cellW = stripImg.naturalWidth / totalFrames;
          const cellH = stripImg.naturalHeight;
          let frameIdx = 0;

          if (isFallen) {
            const fMax = hp.fallMax || 1.15;
            const elapsed = Math.max(0, fMax - hp.fallenT);
            frameIdx = elapsed < 0.11 ? 0 : (elapsed < 0.22 ? 1 : (elapsed < 0.38 ? 2 : 3));
          } else if (hp.y > 2) {
            // 12-frame airborne arc: 4=launch stretch, 5=rise tuck, 6=apex hang-time, 7=descend reach
            frameIdx = hp.vy > 190 ? 4 : (hp.vy > 55 ? 5 : (hp.vy >= -75 ? 6 : 7));
          } else if (hp.charge > 0.03) {
            // 3-stage anticipation crouch: 1=start bend, 2=mid crouch, 3=deep coil
            frameIdx = hp.charge < 0.34 ? 1 : (hp.charge < 0.67 ? 2 : 3);
          } else if (hp.landT > 0) {
            // 4-stage follow-through & settle: 8=contact, 9=deep squash, 10=elastic rebound, 11=settle
            frameIdx = hp.landT > 0.29 ? 8 : (hp.landT > 0.19 ? 9 : (hp.landT > 0.09 ? 10 : 11));
          } else {
            frameIdx = 0;
          }

          const shScale = Math.max(0.45, 1 - hp.y / 145);
          const isFlatOnGround = isFallen && frameIdx >= 2;
          c.save();
          c.fillStyle = 'rgba(58, 34, 14, 0.30)';
          c.beginPath();
          c.ellipse(sx, groundY + 4 * s, (isFlatOnGround ? 36 : 24) * s * shScale, (isFlatOnGround ? 9.5 : 7.6) * s * shScale, 0, 0, Math.PI * 2);
          c.fill();
          c.restore();

          const jitterX = (hp.isHuman && !isFallen && hp.charge > 0.82 && hp.y <= 0) ? Math.sin(t * 60) * 2.2 * s : 0;
          const idleBob = (!isFallen && hp.y <= 0 && hp.charge <= 0.04 && !(hp.landT > 0)) ? Math.sin(t * 4.5 + (hp.lane || 0)) * 1.1 * s : 0;

          // Unified scale: both 8-frame jump cells (288x320) & 4-frame fall cells (352x320) share identical pixel scale!
          const dh = 114 * s;
          const dw = dh * (cellW / cellH);

          c.save();
          c.translate(sx + jitterX, groundY - hp.y * s + idleBob);
          const drawStrip = (!cos && hp.sackId && hp.sackId !== 'goni') ? krGetSackSprite(stripImg, chDef0.id, hp.sackId, isFallen) : stripImg;
          c.drawImage(drawStrip, frameIdx * cellW, 0, cellW, cellH, -dw * 0.5, -dh + 8 * s, dw, dh);

          // Live orbiting 5-pointed yellow cartoon stars above fallen character's head (on the RIGHT side!)
          if (isFallen && frameIdx >= 2) {
            krDrawSpinningStars(c, dw * 0.22, -dh * 0.48, s, t);
          } else if (hp.isHuman && !isFallen && hp.y <= 0 && hp.charge > 0.82) {
            // Panicked red-zone sweat drop
            c.fillStyle = '#7dd3fc'; c.strokeStyle = ink; c.lineWidth = 1.15;
            c.beginPath(); c.ellipse(dw * 0.28, -dh * 0.72, 2.6 * s, 4.0 * s, 0.3, 0, Math.PI * 2); c.fill(); c.stroke();
          }

          // Floating player name pill tag in 2P Main Bareng mode!
          if (hp.tag) {
            const tagY = isFlatOnGround ? (-dh * 0.68) : (-dh * 0.94);
            const label = hp.tag.length > 10 ? hp.tag.slice(0, 9) + '…' : hp.tag;
            c.font = `900 ${Math.round(9.2 * s)}px GNWMarks,sans-serif`;
            const tw = Math.max(26 * s, c.measureText(label).width + 12 * s);
            c.fillStyle = hp.isP2 ? '#2563eb' : '#dc3528';
            c.strokeStyle = '#fffaf0'; c.lineWidth = 1.6;
            c.beginPath(); c.roundRect(-tw * 0.5, tagY - 7 * s, tw, 14 * s, 7 * s); c.fill(); c.stroke();
            c.fillStyle = '#ffffff'; c.textAlign = 'center';
            c.fillText(label, 0, tagY + 3.2 * s);
          }
          c.restore();
          return;
        }

        if (hp.fallenT > 0 && !cos) {
          krDrawFallenCharacter(c, hp, sx, groundY, s, t, ink);
          return;
        }
        const shScale = Math.max(0.45, 1 - hp.y / 145);
        c.save();
        c.fillStyle = 'rgba(58, 34, 14, 0.30)';
        c.beginPath(); c.ellipse(sx, groundY + 4 * s, 24 * s * shScale, 7.6 * s * shScale, 0, 0, Math.PI * 2); c.fill();
        c.restore();

        const crouch = (hp.y <= 0 && hp.charge > 0) ? hp.charge * 15 * s : 0;
        const jitterX = (hp.isHuman && hp.charge > 0.85 && hp.y <= 0) ? Math.sin(t * 58) * 1.8 * s : 0;
        c.save();
        c.translate(sx + jitterX, groundY - hp.y * s);
        if (hp.fallenT > 0) c.rotate(Math.PI * 0.44); else c.rotate(hp.tilt * 0.52);

        const air = hp.y > 2 ? Math.min(1, hp.y / 40) : 0;
        const chDef = krGetCharDef(hp.charId || hp.charType);
        const bwMult = (!cos && chDef.build === 'chubby') ? 1.12 : ((!cos && chDef.build === 'glass') ? 0.91 : 0.97);
        const sw = 21 * s * bwMult * (1 + (crouch / (15 * s)) * 0.12);
        const sh = (40 - crouch * 0.52 + air * 3.5) * s;
        hp._sw = sw; hp._sh = sh;
        c.lineJoin = 'round'; c.lineCap = 'round';

        // Comic speed lines behind sack when airborne
        if (air > 0.25 && hp.fallenT <= 0) {
          c.save();
          c.strokeStyle = 'rgba(59, 36, 18, 0.45)'; c.lineWidth = 1.6 * s;
          c.beginPath();
          c.moveTo(-sw * 1.35, -sh * 0.85); c.lineTo(-sw * 1.85, -sh * 0.80);
          c.moveTo(-sw * 1.25, -sh * 0.45); c.lineTo(-sw * 1.72, -sh * 0.40);
          c.stroke();
          c.restore();
        }

        // Nano Banana Special Costume Sprites (pocong, tuyul, ondel, astro)
        if (cos && window.KR_COSTUME_SPRITES && window.KR_COSTUME_SPRITES[cos]) {
          const spr = window.KR_COSTUME_SPRITES[cos];
          if (spr.complete && spr.naturalWidth > 0) {
            const baseH = (cos === 'ondel' ? 104 : (cos === 'pocong' ? 92 : 94)) * s;
            const crouchNorm = Math.min(1, crouch / Math.max(1, 15 * s));
            const sxScale = 1 + crouchNorm * 0.16 - air * 0.06;
            const syScale = 1 - crouchNorm * 0.18 + air * 0.07;
            const dh = baseH * syScale;
            const dw = (spr.naturalWidth / spr.naturalHeight) * baseH * sxScale;
            c.drawImage(spr, -dw * 0.5, -dh + 4 * s, dw, dh);
            // Spinning dizzy stars above head when fallen!
            if (hp.fallenT > 0) {
              for (let k = 0; k < 3; k++) {
                const ang = t * 5.2 + k * (Math.PI * 2 / 3);
                const stx = Math.cos(ang) * 14 * s;
                const sty = -dh - 2 * s + Math.sin(ang) * 4.5 * s;
                c.fillStyle = '#fde047'; c.strokeStyle = ink; c.lineWidth = 1.1;
                c.beginPath(); c.arc(stx, sty, 3.0 * s, 0, Math.PI * 2); c.fill(); c.stroke();
              }
            } else if (hp.isHuman && hp.y <= 0 && hp.charge > 0.72) {
              // Effort/danger sweat drop
              c.fillStyle = '#7dd3fc'; c.strokeStyle = ink; c.lineWidth = 1.1;
              c.beginPath(); c.ellipse(dw * 0.34, -dh * 0.76, 2.4 * s, 3.6 * s, 0.3, 0, Math.PI * 2); c.fill(); c.stroke();
            }
            // Floating player name pill tag in 2P Main Bareng mode!
            if (hp.tag) {
              const tagY = -dh - 10 * s;
              const label = hp.tag.length > 10 ? hp.tag.slice(0, 9) + '…' : hp.tag;
              c.font = `900 ${Math.round(9.2 * s)}px GNWMarks,sans-serif`;
              const tw = Math.max(26 * s, c.measureText(label).width + 12 * s);
              c.fillStyle = hp.isP2 ? '#2563eb' : '#dc3528';
              c.strokeStyle = '#fffaf0'; c.lineWidth = 1.6;
              c.beginPath(); c.roundRect(-tw * 0.5, tagY - 7 * s, tw, 14 * s, 7 * s); c.fill(); c.stroke();
              c.fillStyle = '#ffffff'; c.textAlign = 'center';
              c.fillText(label, 0, tagY + 3.2 * s);
            }
            c.restore();
            return;
          }
        }

        // Special Costume: Pocong
        if (cos === 'pocong') {
          const H = sh + 40 * s;
          const g = c.createLinearGradient(-sw, 0, sw, 0);
          g.addColorStop(0, '#d9d4c8'); g.addColorStop(0.35, '#ffffff'); g.addColorStop(1, '#c9c2b2');
          c.fillStyle = g; c.strokeStyle = ink; c.lineWidth = 2;
          c.beginPath(); c.moveTo(-sw * 0.95, 0); c.quadraticCurveTo(-sw * 1.05, -H * 0.55, -sw * 0.62, -H * 0.86);
          c.quadraticCurveTo(0, -H * 1.08, sw * 0.62, -H * 0.86); c.quadraticCurveTo(sw * 1.05, -H * 0.55, sw * 0.95, 0); c.closePath(); c.fill(); c.stroke();
          c.strokeStyle = '#a8a091'; c.lineWidth = 2.4;
          for (const ty of [0.3, 0.62]) { c.beginPath(); c.moveTo(-sw * 0.9, -H * ty); c.quadraticCurveTo(0, -H * ty + 4 * s, sw * 0.9, -H * ty); c.stroke(); }
          c.fillStyle = '#ffffff'; c.strokeStyle = ink; c.lineWidth = 1.6;
          c.beginPath(); c.moveTo(0, -H * 0.96); c.quadraticCurveTo(-9 * s, -H * 1.08 - 6 * s, -4 * s, -H * 1.12 - 8 * s); c.quadraticCurveTo(0, -H * 1.02, 4 * s, -H * 1.12 - 8 * s); c.quadraticCurveTo(9 * s, -H * 1.08 - 6 * s, 0, -H * 0.96); c.fill(); c.stroke();
          const fy = -H * 0.76;
          c.fillStyle = '#e9ecd9'; c.beginPath(); c.ellipse(0, fy, 9.5 * s, 11 * s, 0, 0, Math.PI * 2); c.fill(); c.stroke();
          c.fillStyle = 'rgba(70, 60, 90, 0.45)'; for (const ex of [-3.6, 3.6]) { c.beginPath(); c.ellipse(ex * s, fy - 1.5 * s, 3.2 * s, 3.6 * s, 0, 0, Math.PI * 2); c.fill(); }
          if (hp.fallenT > 0) krDazedFace(c, [-3.6 * s, 3.6 * s], fy - 1.2 * s, fy + 4.5 * s, s, '#1b1410', fy - 15 * s, t);
          else {
            c.fillStyle = '#1b1410'; for (const ex of [-3.6, 3.6]) { c.beginPath(); c.arc(ex * s, fy - 1.2 * s, 1.5 * s, 0, Math.PI * 2); c.fill(); }
            c.strokeStyle = ink; c.lineWidth = 1.3; c.beginPath(); c.arc(0, fy + 4 * s, 2.6 * s, 0.15, Math.PI - 0.15); c.stroke();
          }
          c.restore(); return;
        }

        // 1) Textured Hand-Drawn Burlap Sack
        const flare = 1 + air * 0.08;
        krDrawSackBody(c, sw, sh, flare, hp, s, ink);

        // Special costumes (astro, ondel, tuyul) or 8 storybook characters!
        if (cos === 'astro' || cos === 'ondel' || cos === 'tuyul') {
          const torsoTop = -sh - 23 * s;
          const skinMid = cos === 'tuyul' ? '#a8c08e' : '#df9f72';
          const armCol = cos === 'astro' ? '#eef2f7' : (cos === 'ondel' ? '#1f7a4a' : skinMid);
          c.fillStyle = armCol; c.strokeStyle = ink; c.lineWidth = 1.85;
          c.beginPath(); c.roundRect(-14 * s, torsoTop, 28 * s, 26 * s, 8 * s); c.fill(); c.stroke();
          if (cos === 'astro') { c.fillStyle = '#2563eb'; c.fillRect(-6 * s, torsoTop + 8 * s, 12 * s, 6 * s); }
          if (cos === 'ondel') { c.fillStyle = '#f5b822'; for (let k = 0; k < 4; k++) { c.beginPath(); c.arc((-9 + k * 6) * s, torsoTop + 12 * s, 2 * s, 0, Math.PI * 2); c.fill(); } }
          for (const sx2 of [-1, 1]) {
            c.strokeStyle = ink; c.lineWidth = 7.2 * s;
            c.beginPath(); c.moveTo(sx2 * 12 * s, torsoTop + 7 * s); c.quadraticCurveTo(sx2 * 19 * s, torsoTop + 16 * s, sx2 * (sw * 0.72), -sh + 1.5 * s); c.stroke();
            c.strokeStyle = armCol; c.lineWidth = 4.4 * s;
            c.beginPath(); c.moveTo(sx2 * 12 * s, torsoTop + 7 * s); c.quadraticCurveTo(sx2 * 19 * s, torsoTop + 16 * s, sx2 * (sw * 0.72), -sh + 1.5 * s); c.stroke();
          }
          c.fillStyle = hp.sackCol; c.strokeStyle = ink; c.lineWidth = 1.85;
          c.beginPath(); c.roundRect(-sw * 0.96, -sh - 3.2 * s, sw * 1.92, 6.4 * s, 3.2 * s); c.fill(); c.stroke();
          const hy = torsoTop - 12 * s;
          if (cos === 'astro') {
            const hg = c.createRadialGradient(-4 * s, hy - 5 * s, 1, 0, hy, 15 * s);
            hg.addColorStop(0, '#ffffff'); hg.addColorStop(1, '#b8c2cf');
            c.fillStyle = hg; c.beginPath(); c.arc(0, hy, 14 * s, 0, Math.PI * 2); c.fill(); c.stroke();
            const vg = c.createLinearGradient(-8 * s, hy - 7 * s, 8 * s, hy + 7 * s);
            vg.addColorStop(0, '#fcd34d'); vg.addColorStop(0.5, '#1e3a5f'); vg.addColorStop(1, '#0b1a2e');
            c.fillStyle = vg; c.beginPath(); c.ellipse(1 * s, hy + 1 * s, 10 * s, 8 * s, 0, 0, Math.PI * 2); c.fill(); c.stroke();
          } else if (cos === 'ondel') {
            for (let k = -4; k <= 4; k++) {
              const a = -Math.PI / 2 + k * 0.26 + Math.sin(t * 6 + k) * 0.04;
              c.strokeStyle = ['#f5b822', '#dc2626', '#16a34a', '#2563eb', '#f472b6'][(k + 5) % 5]; c.lineWidth = 2.4 * s;
              c.beginPath(); c.moveTo(Math.cos(a) * 10 * s, hy - 6 * s + Math.sin(a) * 10 * s); c.lineTo(Math.cos(a) * 25 * s, hy - 6 * s + Math.sin(a) * 25 * s); c.stroke();
            }
            const mg = c.createRadialGradient(-4 * s, hy - 5 * s, 1, 0, hy, 16 * s);
            mg.addColorStop(0, '#ff8a78'); mg.addColorStop(1, '#b3241a');
            c.fillStyle = mg; c.strokeStyle = ink; c.beginPath(); c.ellipse(0, hy, 13 * s, 15 * s, 0, 0, Math.PI * 2); c.fill(); c.stroke();
            c.fillStyle = '#ffffff'; for (const ex of [-5, 5]) { c.beginPath(); c.ellipse(ex * s, hy - 3 * s, 3.6 * s, 3 * s, 0, 0, Math.PI * 2); c.fill(); c.stroke(); }
            c.fillStyle = '#111'; for (const ex of [-5, 5]) { c.beginPath(); c.arc(ex * s, hy - 3 * s, 1.6 * s, 0, Math.PI * 2); c.fill(); }
          } else {
            for (const ex of [-1, 1]) { c.fillStyle = skinMid; c.beginPath(); c.ellipse(ex * 13 * s, hy, 5.5 * s, 7 * s, ex * 0.3, 0, Math.PI * 2); c.fill(); c.stroke(); }
            c.fillStyle = '#c4dca9'; c.beginPath(); c.ellipse(0, hy, 12 * s, 12 * s, 0, 0, Math.PI * 2); c.fill(); c.stroke();
            c.fillStyle = '#1b1109'; for (const ex of [-4, 4]) { c.beginPath(); c.arc(ex * s, hy, 1.8 * s, 0, Math.PI * 2); c.fill(); }
          }
        } else {
          krDrawCharacterHeadAndTorso(c, hp, chDef, s, air, t, ink, sx, false);
        }

        // Floating player name pill tag in 2P Main Bareng mode!
        if (hp.tag) {
          const tagY = -sh - 56 * s;
          const label = hp.tag.length > 10 ? hp.tag.slice(0, 9) + '…' : hp.tag;
          c.font = `900 ${Math.round(9.2 * s)}px GNWMarks,sans-serif`;
          const tw = Math.max(26 * s, c.measureText(label).width + 12 * s);
          c.fillStyle = hp.isP2 ? '#2563eb' : '#dc3528';
          c.strokeStyle = '#fffaf0'; c.lineWidth = 1.6;
          c.beginPath(); c.roundRect(-tw * 0.5, tagY - 7 * s, tw, 14 * s, 7 * s); c.fill(); c.stroke();
          c.fillStyle = '#ffffff'; c.textAlign = 'center';
          c.fillText(label, 0, tagY + 3.2 * s);
        }

        c.restore();
      }

      // Detailed cheering villager behind the bamboo fence
      function krDrawVillager(c, px, baseY, seed, t, s) {
        const ink = '#3b2412';
        const vType = Math.abs(seed) % 6;
        const skins = ['#e5ae84', '#d29468', '#b97a4e', '#edc29c'];
        const skin = skins[Math.abs(seed >> 2) % skins.length];
        const shirts = ['#d9534f', '#3b82b8', '#e6a838', '#48a165', '#c8648c', '#f4efe2', '#e07a47', '#6c7bc4'];
        const shirt = shirts[Math.abs(seed >> 3) % shirts.length];
        const hijabs = ['#e88a78', '#5298b3', '#e089a4', '#9e7ab8', '#d9a44b'];
        const isKid = vType >= 4;
        const sc = (isKid ? 0.78 : 0.96) * Math.min(1.12, Math.max(0.84, s));
        const jump = Math.max(0, Math.sin(t * (5.2 + (Math.abs(seed) % 3) * 0.7) + seed)) * 3.2 * sc;
        const y0 = baseY - jump;

        c.save();
        c.translate(px, y0);
        c.lineJoin = 'round'; c.lineCap = 'round';

        const wave = Math.sin(t * 7 + seed) * 3 * sc;
        const hasFlag = (Math.abs(seed) % 5 === 1);
        const hasMega = (vType === 2);
        if (hasFlag || isKid || vType === 1) {
          c.strokeStyle = ink; c.lineWidth = 4.6 * sc;
          c.beginPath(); c.moveTo(6 * sc, -13 * sc); c.lineTo(10 * sc + wave * 0.5, -26 * sc); c.stroke();
          c.strokeStyle = skin; c.lineWidth = 2.6 * sc;
          c.beginPath(); c.moveTo(6 * sc, -13 * sc); c.lineTo(10 * sc + wave * 0.5, -26 * sc); c.stroke();
          if (hasFlag) {
            const fx = 10 * sc + wave * 0.5, fy = -26 * sc;
            c.strokeStyle = '#6b4220'; c.lineWidth = 1.6 * sc;
            c.beginPath(); c.moveTo(fx, fy + 2 * sc); c.lineTo(fx, fy - 14 * sc); c.stroke();
            c.fillStyle = '#dc2626'; c.strokeStyle = ink; c.lineWidth = 1;
            c.fillRect(fx, fy - 14 * sc, 10 * sc, 4 * sc);
            c.fillStyle = '#ffffff'; c.fillRect(fx, fy - 10 * sc, 10 * sc, 4 * sc);
            c.strokeRect(fx, fy - 14 * sc, 10 * sc, 8 * sc);
          }
        }
        if (isKid) {
          c.strokeStyle = ink; c.lineWidth = 4.2 * sc;
          c.beginPath(); c.moveTo(-6 * sc, -13 * sc); c.lineTo(-10 * sc - wave * 0.4, -25 * sc); c.stroke();
          c.strokeStyle = skin; c.lineWidth = 2.4 * sc;
          c.beginPath(); c.moveTo(-6 * sc, -13 * sc); c.lineTo(-10 * sc - wave * 0.4, -25 * sc); c.stroke();
        }

        c.fillStyle = vType === 2 ? '#faf6ee' : shirt;
        c.strokeStyle = ink; c.lineWidth = 1.5;
        c.beginPath(); c.roundRect(-8.5 * sc, -17 * sc, 17 * sc, 21 * sc, 6 * sc); c.fill(); c.stroke();

        const hy = -24 * sc;
        if (vType === 0) {
          const hj = hijabs[Math.abs(seed >> 1) % hijabs.length];
          c.fillStyle = hj; c.strokeStyle = ink; c.lineWidth = 1.4;
          c.beginPath(); c.ellipse(0, hy + 2 * sc, 8.8 * sc, 10.2 * sc, 0, 0, Math.PI * 2); c.fill(); c.stroke();
          c.fillStyle = skin;
          c.beginPath(); c.ellipse(0, hy + 0.5 * sc, 5.8 * sc, 6.4 * sc, 0, 0, Math.PI * 2); c.fill(); c.stroke();
        } else {
          if (vType === 3) {
            c.fillStyle = '#d4d0c8'; c.strokeStyle = ink; c.lineWidth = 1.3;
            c.beginPath(); c.arc(0, hy - 8 * sc, 3.6 * sc, 0, Math.PI * 2); c.fill(); c.stroke();
          } else if (vType === 5) {
            c.fillStyle = '#241710';
            c.beginPath(); c.arc(-7 * sc, hy - 5 * sc, 3.0 * sc, 0, Math.PI * 2); c.arc(7 * sc, hy - 5 * sc, 3.0 * sc, 0, Math.PI * 2); c.fill();
          }
          c.fillStyle = skin; c.strokeStyle = ink; c.lineWidth = 1.4;
          c.beginPath(); c.arc(0, hy, 7.2 * sc, 0, Math.PI * 2); c.fill(); c.stroke();
          if (vType === 1) {
            c.fillStyle = '#1e1916'; c.strokeStyle = ink; c.lineWidth = 1.3;
            c.beginPath(); c.roundRect(-6.5 * sc, hy - 10.5 * sc, 13 * sc, 6.2 * sc, 2 * sc); c.fill(); c.stroke();
          } else if (vType === 2) {
            c.fillStyle = '#f8f5ec'; c.strokeStyle = ink; c.lineWidth = 1.3;
            c.beginPath(); c.roundRect(-6.5 * sc, hy - 10.5 * sc, 13 * sc, 6.2 * sc, 2.5 * sc); c.fill(); c.stroke();
          } else if (vType === 3) {
            c.fillStyle = '#d4d0c8';
            c.beginPath(); c.arc(0, hy - 1.5 * sc, 7.4 * sc, Math.PI * 1.05, Math.PI * 1.95); c.fill();
            c.strokeStyle = '#5a4636'; c.lineWidth = 1.0;
            c.beginPath(); c.arc(-2.4 * sc, hy, 2.0 * sc, 0, Math.PI * 2); c.arc(2.4 * sc, hy, 2.0 * sc, 0, Math.PI * 2); c.stroke();
          } else {
            c.fillStyle = '#241710';
            c.beginPath(); c.arc(0, hy - 1.5 * sc, 7.5 * sc, Math.PI * 1.04, Math.PI * 1.96); c.fill();
          }
        }
        c.fillStyle = '#23160f';
        c.beginPath(); c.arc(-2.3 * sc, hy + 0.2 * sc, 0.95 * sc, 0, Math.PI * 2); c.arc(2.3 * sc, hy + 0.2 * sc, 0.95 * sc, 0, Math.PI * 2); c.fill();
        c.strokeStyle = ink; c.lineWidth = 1.1;
        c.beginPath(); c.arc(0, hy + 2.4 * sc, 2.3 * sc, 0.15, Math.PI - 0.15); c.stroke();

        if (hasMega) {
          c.fillStyle = '#f8f5ec'; c.strokeStyle = ink; c.lineWidth = 1.3;
          c.beginPath(); c.moveTo(4 * sc, hy + 3 * sc); c.lineTo(14 * sc, hy - 1 * sc); c.lineTo(14 * sc, hy + 7 * sc); c.closePath(); c.fill(); c.stroke();
        }
        c.restore();
      }

      // Lush Storybook Coconut Palm Tree with ringed trunk, hanging coconuts & layered pinnate fronds!
      function krDrawCoconutPalm(c, baseX, baseY, height, lean, t, seed) {
        const ink = '#3b2412';
        const sway = Math.sin(t * 1.6 + seed) * 2.5;
        const topX = baseX + lean + sway;
        const topY = baseY - height;
        const midX = baseX + lean * 0.65;
        const midY = baseY - height * 0.52;

        c.save();
        // Tapered curved trunk silhouette
        c.fillStyle = '#99744d'; c.strokeStyle = ink; c.lineWidth = 1.6;
        c.beginPath();
        c.moveTo(baseX - 6, baseY);
        c.quadraticCurveTo(midX - 4.5, midY, topX - 3, topY);
        c.lineTo(topX + 3, topY);
        c.quadraticCurveTo(midX + 4.5, midY, baseX + 6, baseY);
        c.closePath(); c.fill(); c.stroke();

        // Warm sun-side highlight & bark rings along trunk
        c.strokeStyle = 'rgba(59, 36, 18, 0.35)'; c.lineWidth = 1.1;
        for (let r = 1; r <= 9; r++) {
          const u = r / 10;
          const rx = (1 - u) * (1 - u) * baseX + 2 * (1 - u) * u * midX + u * u * topX;
          const ry = (1 - u) * (1 - u) * baseY + 2 * (1 - u) * u * midY + u * u * topY;
          const rw = 5.2 * (1 - u * 0.45);
          c.beginPath(); c.moveTo(rx - rw, ry); c.quadraticCurveTo(rx, ry + 1.8, rx + rw, ry); c.stroke();
        }

        // Back darker palm fronds + front sunlit fronds with leaflet notches!
        const frondSpecs = [
          { ang: -2.65, len: 48, bend: 20, col: '#4a7c38' },
          { ang: -2.15, len: 52, bend: 14, col: '#5c9442' },
          { ang: -1.55, len: 42, bend: 8,  col: '#6aa648' },
          { ang: -0.95, len: 52, bend: 14, col: '#5c9442' },
          { ang: -0.45, len: 48, bend: 20, col: '#4a7c38' },
          { ang: -2.92, len: 38, bend: 22, col: '#699f47' },
          { ang: -0.18, len: 38, bend: 22, col: '#699f47' }
        ];
        frondSpecs.forEach((fs, idx) => {
          const a = fs.ang + Math.sin(t * 2.1 + seed + idx) * 0.035;
          const tipX = topX + Math.cos(a) * fs.len;
          const tipY = topY + Math.sin(a) * fs.len * 0.65 + fs.bend;
          const ctrlX = topX + Math.cos(a) * fs.len * 0.55;
          const ctrlY = topY + Math.sin(a) * fs.len * 0.48 - 6;

          c.fillStyle = fs.col; c.strokeStyle = '#2d4d20'; c.lineWidth = 1.25;
          c.beginPath();
          c.moveTo(topX, topY);
          c.quadraticCurveTo(ctrlX, ctrlY - 7, tipX, tipY);
          // Feathered leaflet scallops along underside!
          for (let j = 4; j >= 1; j--) {
            const u = j / 5;
            const lx = (1 - u) * (1 - u) * topX + 2 * (1 - u) * u * ctrlX + u * u * tipX;
            const ly = (1 - u) * (1 - u) * topY + 2 * (1 - u) * u * ctrlY + u * u * tipY;
            c.lineTo(lx + (Math.cos(a) > 0 ? -2 : 2), ly + 9.5);
            c.lineTo(lx, ly + 3.2);
          }
          c.closePath(); c.fill(); c.stroke();
          // Central sunlit rib
          c.strokeStyle = '#97c763'; c.lineWidth = 1.1;
          c.beginPath(); c.moveTo(topX, topY); c.quadraticCurveTo(ctrlX, ctrlY - 1, tipX, tipY); c.stroke();
        });

        // Cluster of 3 hanging green coconuts right under the crown!
        for (const [dx, dy] of [[-4.5, 4], [4.5, 4], [0, 7.5]]) {
          c.fillStyle = '#73993b'; c.strokeStyle = ink; c.lineWidth = 1.2;
          c.beginPath(); c.arc(topX + dx, topY + dy, 4.0, 0, Math.PI * 2); c.fill(); c.stroke();
          c.fillStyle = 'rgba(255,255,220,0.35)';
          c.beginPath(); c.arc(topX + dx - 1.2, topY + dy - 1.2, 1.3, 0, Math.PI * 2); c.fill();
        }
        c.restore();
      }

      // Broad-leaved Banana Tree with hanging banana bunch!
      function krDrawBananaTree(c, bx, by, sc, seed) {
        const ink = '#3b2412';
        c.save();
        c.translate(bx, by);
        c.scale(sc, sc);
        // Trunk
        c.fillStyle = '#7c994a'; c.strokeStyle = ink; c.lineWidth = 1.5;
        c.beginPath(); c.roundRect(-4.5, -34, 9, 36, 3); c.fill(); c.stroke();
        // Broad arched banana leaves
        for (const [ang, len, col] of [[-2.5, 36, '#589341'], [-1.85, 38, '#6ca94b'], [-1.15, 36, '#6ca94b'], [-0.55, 34, '#528a3d']]) {
          c.save(); c.translate(0, -30); c.rotate(ang);
          c.fillStyle = col; c.strokeStyle = '#2b4a1e'; c.lineWidth = 1.25;
          c.beginPath();
          c.moveTo(0, 0);
          c.quadraticCurveTo(len * 0.45, -10, len, -2);
          c.quadraticCurveTo(len * 0.55, 10, 0, 2);
          c.closePath(); c.fill(); c.stroke();
          c.strokeStyle = '#9fd16c'; c.lineWidth = 1;
          c.beginPath(); c.moveTo(0, 0); c.lineTo(len * 0.9, -1); c.stroke();
          c.restore();
        }
        // Hanging green-yellow banana bunch
        c.fillStyle = '#a9c748'; c.strokeStyle = ink; c.lineWidth = 1.1;
        c.beginPath(); c.ellipse(7, -21, 4.5, 7, 0.2, 0, Math.PI * 2); c.fill(); c.stroke();
        c.restore();
      }

      function krDrawChargeBar(c, bx, by, bw, ch, label, accent) {
        c.fillStyle = '#5a361a'; c.strokeStyle = '#241307'; c.lineWidth = 2.4;
        c.beginPath(); c.roundRect(bx - 5, by - 5, bw + 10, 24, 12); c.fill(); c.stroke();
        c.fillStyle = '#6c492c';
        c.beginPath(); c.roundRect(bx, by, bw, 14, 7); c.fill();
        c.save();
        c.beginPath(); c.roundRect(bx, by, bw, 14, 7); c.clip();
        c.fillStyle = '#4eba5f'; c.fillRect(bx + bw * 0.56, by, bw * 0.34, 14);
        c.fillStyle = '#d43c2c'; c.fillRect(bx + bw * 0.90, by, bw * 0.10, 14);
        if (ch > 0.005) {
          c.fillStyle = ch > 0.90 ? '#ef4444' : (ch >= 0.56 ? '#86efac' : '#facc15');
          c.fillRect(bx, by, bw * ch, 14);
        }
        c.fillStyle = 'rgba(255, 255, 255, 0.24)';
        c.fillRect(bx, by, bw, 5);
        c.restore();
        c.strokeStyle = '#241307'; c.lineWidth = 1.5;
        c.beginPath(); c.roundRect(bx, by, bw, 14, 7); c.stroke();
        if (ch > 0.01) {
          const cxBar = bx + bw * ch;
          c.fillStyle = '#fffaf0'; c.strokeStyle = '#241307'; c.lineWidth = 1.5;
          c.beginPath(); c.roundRect(cxBar - 2.4, by - 2.5, 4.8, 19, 2.4); c.fill(); c.stroke();
        }
        if (label) {
          c.fillStyle = accent || '#fffaf0'; c.strokeStyle = '#241307'; c.lineWidth = 2.6;
          c.font = '900 10px GNWMarks,sans-serif'; c.textAlign = 'left';
          c.strokeText(label, bx + 4, by - 8); c.fillText(label, bx + 4, by - 8);
        }
      }

      function krRender() {
        const c = krCtx, w = krView.w, h = krView.h, s = krView.scale;
        c.setTransform(krView.dpr, 0, 0, krView.dpr, 0, 0);

        const ink = '#3b2412';
        const t = kr.time || 0;
        const sb = gnSafeBounds('view-karung', { minTop: 94, minBot: 96 });
        const barY = Math.round(h - sb.bot - 22);
        const bunY = Math.max(sb.top + 10, h * 0.175);
        const trackTop = Math.max(bunY + 76, h * 0.415);
        const trackBot = Math.min(h * 0.805, barY - 20);
        const hz = trackTop - 38;
        const crowdY = trackTop - 6;

        const isKuburan = settings.krArenaId === 'kuburan';
        const krBgId = typeof gnGetActiveBgId === 'function' ? gnGetActiveBgId('karung') : 'tanah';
        const krSky = isKuburan
          ? ['#0e1529', '#1e2c4d', '#2b3e5c']
          : (krBgId === 'pantai' ? ['#0ea5e9', '#7dd3fc', '#fef08a']
          : (krBgId === 'lapangan' ? ['#3b82f6', '#93c5fd', '#fed7aa']
          : (krBgId === 'paving' ? ['#64748b', '#cbd5e1', '#e2e8f0']
          : (krBgId === 'tegel' ? ['#6366f1', '#c7d2fe', '#fde68a']
          : ['#7ec0e6', '#cde6f0', '#f7e5be']))));

        // 1) Nano Banana Storybook Panorama Background (Kampung 17-an or Kuburan Malam)!
        const kgSpr = isKuburan ? window.KR_BG_KUBURAN : window.KR_BG_KAMPUNG;
        const _useNanoBg = !!(kgSpr && kgSpr.complete && kgSpr.naturalWidth > 0);
        if (_useNanoBg) {
          const bgH = trackTop + 8;
          const bgW = bgH * (kgSpr.naturalWidth / kgSpr.naturalHeight);
          const scrollBg = ((kr.camX * 0.22) % bgW + bgW) % bgW;
          for (let bx = -scrollBg; bx < w + bgW; bx += bgW) {
            c.drawImage(kgSpr, bx, 0, bgW + 1, bgH);
          }
          if (!isKuburan && krBgId !== 'tanah') {
            c.fillStyle = krBgId === 'pantai' ? 'rgba(14,165,233,0.14)' : (krBgId === 'paving' ? 'rgba(100,116,139,0.18)' : 'rgba(99,102,241,0.12)');
            c.fillRect(0, 0, w, trackTop);
          }
        }
        if (!_useNanoBg) {
        // Warm Golden-Hour Tropical Sky + Sun Glow + Fluffy Painted Clouds
        const sky = c.createLinearGradient(0, 0, 0, trackTop);
        sky.addColorStop(0, krSky[0]);
        sky.addColorStop(0.54, krSky[1]);
        sky.addColorStop(1, krSky[2]);
        c.fillStyle = sky; c.fillRect(0, 0, w, trackTop + 4);

        const sun = c.createRadialGradient(w * 0.78, h * 0.15, 6, w * 0.78, h * 0.15, h * 0.28);
        sun.addColorStop(0, 'rgba(255, 250, 222, 0.90)');
        sun.addColorStop(0.45, 'rgba(255, 236, 185, 0.35)');
        sun.addColorStop(1, 'rgba(255, 240, 200, 0)');
        c.fillStyle = sun; c.fillRect(0, 0, w, h * 0.48);

        for (let k = -1; k < Math.ceil(w / 185) + 2; k++) {
          const cx0 = k * 185 - ((kr.camX * 0.05) % 185), cy0 = Math.max(48, sb.top - 8) + (k % 2) * 24;
          c.fillStyle = 'rgba(255, 252, 244, 0.82)';
          c.beginPath();
          c.arc(cx0, cy0, 20, 0, Math.PI * 2);
          c.arc(cx0 + 22, cy0 - 8, 25, 0, Math.PI * 2);
          c.arc(cx0 + 48, cy0 - 2, 19, 0, Math.PI * 2);
          c.arc(cx0 + 24, cy0 + 5, 22, 0, Math.PI * 2);
          c.fill();
        }

        // Distant Kampung Utility Poles & Wires for authentic Indonesian nostalgia!
        c.strokeStyle = 'rgba(110, 86, 62, 0.38)'; c.lineWidth = 1.6;
        for (let k = -1; k < Math.ceil(w / 240) + 2; k++) {
          const ux = k * 240 + 130 - ((kr.camX * 0.11) % 240);
          c.beginPath(); c.moveTo(ux, hz); c.lineTo(ux, hz - 66); c.moveTo(ux - 9, hz - 58); c.lineTo(ux + 9, hz - 58); c.stroke();
          c.beginPath(); c.moveTo(ux, hz - 58); c.quadraticCurveTo(ux + 120, hz - 44, ux + 240, hz - 58); c.stroke();
        }

        // Distant Lush Coconut Palms with hanging coconuts & layered pinnate fronds!
        for (let k = -1; k < Math.ceil(w / 140) + 2; k++) {
          const tx = k * 140 + 36 - ((kr.camX * 0.16) % 140);
          const th = h * 0.195 + (Math.abs(k) % 3) * 16;
          const lean = (k % 2 === 0 ? 12 : -10);
          krDrawCoconutPalm(c, tx, hz + 2, th, lean, t, k * 3.1);
        }

        // Distant Panjat Pinang pole with prize wheel, hanging gifts & red-white flag!
        const ppX = ((280 - kr.camX * 0.15) % (w + 280) + (w + 280)) % (w + 280) - 80;
        const ppTop = hz - 82;
        c.strokeStyle = '#7e5530'; c.lineWidth = 4.2;
        c.beginPath(); c.moveTo(ppX, hz); c.lineTo(ppX, ppTop); c.stroke();
        c.strokeStyle = '#5c3c1e'; c.lineWidth = 2.2;
        c.beginPath(); c.ellipse(ppX, ppTop + 9, 18, 5.5, 0, 0, Math.PI * 2); c.stroke();
        // Little colorful hanging prizes under wheel
        for (const [dx, col] of [[-13, '#e04838'], [-4, '#f5c542'], [5, '#3b82c4'], [13, '#48a862']]) {
          c.fillStyle = col; c.fillRect(ppX + dx - 2.5, ppTop + 13, 5, 6);
        }
        c.fillStyle = '#dc2626'; c.fillRect(ppX, ppTop - 11, 13, 4.5);
        c.fillStyle = '#ffffff'; c.fillRect(ppX, ppTop - 6.5, 13, 4.5);
        c.strokeStyle = ink; c.lineWidth = 0.9; c.strokeRect(ppX, ppTop - 11, 13, 9);

        // Soft layered distant kampung tree canopy
        for (let k = -1; k < Math.ceil(w / 76) + 2; k++) {
          const bx = k * 76 - ((kr.camX * 0.21) % 76);
          const bg = c.createRadialGradient(bx - 10, hz - 26, 4, bx, hz - 6, 46);
          bg.addColorStop(0, '#8ec268'); bg.addColorStop(0.6, '#5c9145'); bg.addColorStop(1, '#3d6b34');
          c.fillStyle = bg; c.beginPath(); c.arc(bx, hz + 2, 34 + (Math.abs(k) % 3) * 7, Math.PI, 0); c.fill();
        }

        // 2) Detailed Kampung Houses with Scalloped Terracotta Tile Roofs + Banana Trees between them!
        for (let k = -1; k < Math.ceil(w / 172) + 2; k++) {
          const hx = k * 172 + 16 - ((kr.camX * 0.28) % 172);
          const hw2 = 90 + (Math.abs(k) % 2) * 14, hh = 40;
          const wallY = hz - hh + 6;
          // Banana tree tucked beside each kampung house!
          krDrawBananaTree(c, hx + hw2 + 24, hz + 4, 0.92 + (Math.abs(k) % 2) * 0.14, k);

          // Cream plaster / woven bamboo gedek wall
          c.fillStyle = k % 2 === 0 ? '#f4e6cc' : '#e8d0a8';
          c.strokeStyle = '#5a3d24'; c.lineWidth = 1.6;
          c.fillRect(hx, wallY, hw2, hh); c.strokeRect(hx, wallY, hw2, hh);
          // Subtle woven gedek texture on alternate houses
          if (k % 2 !== 0) {
            c.strokeStyle = 'rgba(120, 82, 42, 0.22)'; c.lineWidth = 1;
            for (let gx = hx + 6; gx < hx + hw2; gx += 7) { c.beginPath(); c.moveTo(gx, wallY); c.lineTo(gx, wallY + hh); c.stroke(); }
          }
          // Wooden porch trim, door & shuttered window
          c.fillStyle = '#7c4825'; c.strokeStyle = '#472814'; c.lineWidth = 1.4;
          c.fillRect(hx + 12, wallY + 14, 16, 26); c.strokeRect(hx + 12, wallY + 14, 16, 26);
          c.fillStyle = '#89bcd1'; c.fillRect(hx + 44, wallY + 12, 24, 15); c.strokeRect(hx + 44, wallY + 12, 24, 15);
          c.beginPath(); c.moveTo(hx + 56, wallY + 12); c.lineTo(hx + 56, wallY + 27); c.moveTo(hx + 44, wallY + 19.5); c.lineTo(hx + 68, wallY + 19.5); c.stroke();
          // Pitched terracotta tile roof with individual scalloped tile rows!
          const rTop = wallY - 32;
          const rg = c.createLinearGradient(0, rTop, 0, wallY);
          rg.addColorStop(0, '#de6b3f'); rg.addColorStop(0.55, '#c4522c'); rg.addColorStop(1, '#99381c');
          c.fillStyle = rg; c.strokeStyle = ink; c.lineWidth = 1.8;
          c.beginPath();
          c.moveTo(hx - 10, wallY + 3);
          c.lineTo(hx + hw2 * 0.18, rTop);
          c.lineTo(hx + hw2 * 0.82, rTop);
          c.lineTo(hx + hw2 + 10, wallY + 3);
          c.closePath(); c.fill();
          c.save(); c.clip();
          c.strokeStyle = 'rgba(72, 26, 10, 0.34)'; c.lineWidth = 1.1;
          for (let ry = rTop + 6; ry < wallY + 2; ry += 6) {
            c.beginPath(); c.moveTo(hx - 10, ry); c.lineTo(hx + hw2 + 10, ry); c.stroke();
          }
          for (let rx = hx - 6; rx < hx + hw2 + 8; rx += 9) {
            c.beginPath(); c.moveTo(rx, rTop); c.lineTo(rx - 4, wallY + 3); c.stroke();
          }
          c.restore();
          c.strokeStyle = ink; c.lineWidth = 1.8; c.stroke();
          // Terracotta roof ridge cap
          c.fillStyle = '#e88354'; c.fillRect(hx + hw2 * 0.18, rTop - 2, hw2 * 0.64, 4); c.strokeRect(hx + hw2 * 0.18, rTop - 2, hw2 * 0.64, 4);
        }

        // Lush bushes framing behind the crowd
        for (let k = -1; k < Math.ceil(w / 128) + 2; k++) {
          const lx = k * 128 + 90 - ((kr.camX * 0.36) % 128);
          c.fillStyle = '#5a9445'; c.strokeStyle = '#2d4f24'; c.lineWidth = 1.4;
          c.beginPath(); c.arc(lx, hz + 3, 25, Math.PI, 0); c.fill(); c.stroke();
        }

        // Grass verge strip behind the bamboo fence
        c.fillStyle = '#89a857'; c.fillRect(0, hz, w, Math.max(0, trackTop - hz));
        } // end !_useNanoBg

        // 3) Diverse Cheering Kampung Crowd behind Bamboo Fence (Nano Banana 2-frame storybook crowd)!
        const crowdSpr = window.KR_CROWD_SPRITE;
        if (crowdSpr && crowdSpr.complete && crowdSpr.naturalWidth > 0) {
          const rowH = crowdSpr.naturalHeight / 2;
          const drawH = Math.max(46, Math.round(52 * s));
          // Exact pixel-verified X boundaries for all 10 spectators in Row 0 (cheering) & Row 1 (clapping)
          // so no head, peci, or hijab is ever sliced, while every spectator cheers with independent timing!
          const r0Cuts = [180, 285, 368, 456, 545, 637, 728, 818, 902, 992, 1100];
          const r1Cuts = [75,  207, 301, 412, 535, 634, 738, 845, 952, 1068, 1205];
          const N_PEOPLE = 10;
          const slotStep = drawH * 0.48;
          const camOff = kr.camX * 0.56;
          const firstSlot = Math.floor(camOff / slotStep) - 2;
          const count = Math.ceil(w / slotStep) + 5;
          const groundAnchorY = crowdY + 14 * s;
          for (let i = 0; i < count; i++) {
            const slotIdx = firstSlot + i;
            const pIdx = ((slotIdx % N_PEOPLE) + N_PEOPLE) % N_PEOPLE;
            const hash = Math.abs((slotIdx * 2654435761) | 0);
            const freq = 2.0 + (hash % 19) * 0.13;
            const phase = ((hash >> 5) % 63) * 0.21;
            const bobAmp = (1.6 + ((hash >> 11) % 6) * 0.42) * s;
            const frame = Math.floor(t * freq + phase) % 2;
            const bob = Math.abs(Math.sin(t * (freq * 1.55) + phase * 1.3)) * bobAmp;
            const cuts = frame === 0 ? r0Cuts : r1Cuts;
            const srcX = cuts[pIdx];
            const srcW = cuts[pIdx + 1] - srcX;
            // Slightly boost Row 0 height (1.10x) so heads/bodies stay identical height when arms are raised
            const personH = frame === 0 ? drawH * 1.10 : drawH;
            const personW = personH * (srcW / rowH);
            const cx = (slotIdx + 0.5) * slotStep - camOff;
            c.drawImage(crowdSpr, srcX, frame * rowH, srcW, rowH, cx - personW * 0.5, groundAnchorY - personH - bob, personW, personH);
          }
        } else {
          const stepP = 28;
          const baseCrowdIdx = Math.floor((kr.camX * 0.56) / stepP);
          for (let k = -1; k < Math.ceil(w / stepP) + 2; k++) {
            const px = k * stepP - ((kr.camX * 0.56) % stepP);
            const seed = (baseCrowdIdx + k) * 7919 + 137;
            krDrawVillager(c, px, crowdY - 2, seed, t, s);
          }
        }

        // Subtle moonlit atmosphere wash over crowd in Kuburan Malam
        if (isKuburan) {
          c.fillStyle = 'rgba(14, 22, 46, 0.34)';
          c.fillRect(0, trackTop - 58 * s, w, 58 * s);
        }

        // 4) Fence (Weathered Graveyard Bamboo & Warm Lanterns in Kuburan Malam vs Batik 17-an in Kampung!)
        const fenceTop = trackTop - 25, fenceBot = trackTop - 3;
        const postStep = 44;
        const basePostIdx = Math.floor((kr.camX * 0.56) / postStep);
        if (isKuburan) {
          // Dark weathered bamboo slats + low mossy stones
          for (let k = -1; k < Math.ceil(w / postStep) + 2; k++) {
            const x0 = k * postStep - ((kr.camX * 0.56) % postStep);
            const cw = postStep - 10, cx0 = x0 + 5;
            c.fillStyle = '#2d323e'; c.strokeStyle = '#121620'; c.lineWidth = 1.25;
            c.beginPath(); c.roundRect(cx0, fenceTop + 4, cw, fenceBot - fenceTop - 4, 2); c.fill(); c.stroke();
            c.strokeStyle = 'rgba(148, 163, 184, 0.24)'; c.lineWidth = 1;
            for (let wx = cx0 + 5; wx < cx0 + cw - 2; wx += 7) {
              c.beginPath(); c.moveTo(wx, fenceTop + 5); c.lineTo(wx + 4, fenceBot - 2); c.moveTo(wx + 4, fenceTop + 5); c.lineTo(wx, fenceBot - 2); c.stroke();
            }
          }
          for (const ry of [fenceTop + 4, fenceBot - 3]) {
            c.fillStyle = '#3b3c46'; c.strokeStyle = '#11141c'; c.lineWidth = 1.3;
            c.fillRect(0, ry - 2, w, 4); c.strokeRect(-2, ry - 2, w + 4, 4);
          }
          for (let k = -1; k < Math.ceil(w / postStep) + 2; k++) {
            const x0 = k * postStep - ((kr.camX * 0.56) % postStep);
            const pid = Math.abs(basePostIdx + k);
            c.fillStyle = '#47434d'; c.strokeStyle = '#11141c'; c.lineWidth = 1.3;
            c.beginPath(); c.roundRect(x0 - 3, fenceTop - 3, 6, fenceBot - fenceTop + 6, 2); c.fill(); c.stroke();
            // Warm glowing oil lantern (lampu teplok) on every 3rd graveyard post!
            if (pid % 3 === 1) {
              const ly = fenceTop - 8;
              const flicker = 0.86 + Math.sin(t * 7.5 + pid * 1.7) * 0.14;
              const lg = c.createRadialGradient(x0, ly, 2, x0, ly, 36 * flicker);
              lg.addColorStop(0, 'rgba(255, 224, 130, 0.65)');
              lg.addColorStop(0.45, 'rgba(245, 158, 11, 0.22)');
              lg.addColorStop(1, 'rgba(245, 158, 11, 0)');
              c.fillStyle = lg;
              c.beginPath(); c.arc(x0, ly, 36 * flicker, 0, Math.PI * 2); c.fill();
              c.fillStyle = '#27232c'; c.strokeStyle = '#11141c'; c.lineWidth = 1;
              c.beginPath(); c.roundRect(x0 - 4.2, ly - 5.5, 8.4, 10, 2); c.fill(); c.stroke();
              c.fillStyle = '#fde047';
              c.beginPath(); c.arc(x0, ly, 2.8, 0, Math.PI * 2); c.fill();
            }
          }
          // Drifting glowing fireflies (kunang-kunang) in the moonlit night sky
          for (let f = 0; f < 14; f++) {
            const fx = ((f * 97.3 - kr.camX * 0.32 + Math.sin(t * 0.9 + f * 2.1) * 26) % (w + 40) + w + 40) % (w + 40) - 20;
            const fy = trackTop * (0.28 + ((f * 37) % 62) / 100) + Math.cos(t * 1.3 + f * 1.9) * 10;
            const fa = 0.35 + 0.65 * Math.max(0, Math.sin(t * 3.1 + f * 2.4));
            c.fillStyle = `rgba(254, 240, 138, ${fa * 0.32})`;
            c.beginPath(); c.arc(fx, fy, 6.5, 0, Math.PI * 2); c.fill();
            c.fillStyle = `rgba(255, 250, 205, ${fa})`;
            c.beginPath(); c.arc(fx, fy, 1.9, 0, Math.PI * 2); c.fill();
          }
        } else {
        const batikPals = [
          { bg: '#c94336', pat: '#f8d88a' },
          { bg: '#d4b472', pat: '#9e7a3c', woven: true },
          { bg: '#2f659c', pat: '#b8dcf0' },
          { bg: '#d4b472', pat: '#9e7a3c', woven: true },
          { bg: '#2d7d52', pat: '#c4f0a8' },
          { bg: '#d16b34', pat: '#fde2b4' }
        ];
        for (let k = -1; k < Math.ceil(w / postStep) + 2; k++) {
          const x0 = k * postStep - ((kr.camX * 0.56) % postStep);
          const pid = Math.abs(basePostIdx + k);
          const bp = batikPals[pid % batikPals.length];
          const cw = postStep - 10, cx0 = x0 + 5;
          c.fillStyle = bp.bg; c.strokeStyle = ink; c.lineWidth = 1.3;
          c.beginPath(); c.roundRect(cx0, fenceTop + 2, cw, fenceBot - fenceTop - 2, 2); c.fill(); c.stroke();
          if (bp.woven) {
            c.strokeStyle = bp.pat; c.lineWidth = 1;
            for (let wx = cx0 + 4; wx < cx0 + cw - 2; wx += 6) {
              c.beginPath(); c.moveTo(wx, fenceTop + 3); c.lineTo(wx + 5, fenceBot - 2); c.moveTo(wx + 5, fenceTop + 3); c.lineTo(wx, fenceBot - 2); c.stroke();
            }
          } else {
            c.strokeStyle = bp.pat; c.lineWidth = 1.1;
            c.beginPath();
            c.moveTo(cx0 + cw * 0.5, fenceTop + 5); c.lineTo(cx0 + cw - 4, (fenceTop + fenceBot) * 0.5 + 1);
            c.lineTo(cx0 + cw * 0.5, fenceBot - 3); c.lineTo(cx0 + 4, (fenceTop + fenceBot) * 0.5 + 1); c.closePath();
            c.stroke();
            c.fillStyle = bp.pat; c.beginPath(); c.arc(cx0 + cw * 0.5, (fenceTop + fenceBot) * 0.5 + 1, 1.8, 0, Math.PI * 2); c.fill();
          }
          // Mini red-white fence bunting triangle
          c.fillStyle = (pid % 2 === 0) ? '#dc3528' : '#fffaf0'; c.strokeStyle = ink; c.lineWidth = 0.85;
          c.beginPath(); c.moveTo(cx0 + 4, fenceTop + 3); c.lineTo(cx0 + 13, fenceTop + 3); c.lineTo(cx0 + 8.5, fenceTop + 10); c.closePath(); c.fill(); c.stroke();
          c.fillStyle = (pid % 2 === 0) ? '#fffaf0' : '#dc3528';
          c.beginPath(); c.moveTo(cx0 + cw - 13, fenceTop + 3); c.lineTo(cx0 + cw - 4, fenceTop + 3); c.lineTo(cx0 + cw - 8.5, fenceTop + 10); c.closePath(); c.fill(); c.stroke();
        }
        for (const ry of [fenceTop + 2, fenceBot - 3]) {
          c.fillStyle = '#d4b472'; c.strokeStyle = ink; c.lineWidth = 1.4;
          c.fillRect(0, ry - 2.2, w, 4.4); c.strokeRect(-2, ry - 2.2, w + 4, 4.4);
        }
        for (let k = -1; k < Math.ceil(w / postStep) + 2; k++) {
          const x0 = k * postStep - ((kr.camX * 0.56) % postStep);
          c.fillStyle = '#c8a35d'; c.strokeStyle = ink; c.lineWidth = 1.4;
          c.beginPath(); c.roundRect(x0 - 3, fenceTop - 3, 6, fenceBot - fenceTop + 6, 2); c.fill(); c.stroke();
          c.strokeStyle = '#6b421f'; c.lineWidth = 1.2;
          c.beginPath(); c.moveTo(x0 - 3, fenceTop); c.lineTo(x0 + 3, fenceTop + 5); c.moveTo(x0 + 3, fenceTop); c.lineTo(x0 - 3, fenceTop + 5); c.stroke();
        }

        // 5) Overhead Sagging Red-White 17-an Bunting Flags!
        const bunStep = 34;
        const bunShift = (kr.camX * 0.52) % (bunStep * 2);
        const sagY = (x) => bunY + Math.sin((x / Math.max(1, w)) * Math.PI) * 16;
        c.strokeStyle = ink; c.lineWidth = 2.0;
        c.beginPath();
        for (let x = 0; x <= w; x += 16) { x === 0 ? c.moveTo(x, sagY(x)) : c.lineTo(x, sagY(x)); }
        c.stroke();
        const fCount = Math.ceil(w / bunStep) + 3;
        for (let k = -2; k < fCount; k++) {
          const fx = k * bunStep - bunShift;
          const yL = sagY(fx), yR = sagY(fx + bunStep - 4), yM = (yL + yR) * 0.5;
          c.fillStyle = (k & 1) === 0 ? '#d8382c' : '#fcf8ee';
          c.strokeStyle = ink; c.lineWidth = 1.5;
          c.beginPath(); c.moveTo(fx, yL); c.lineTo(fx + bunStep - 4, yR); c.lineTo(fx + (bunStep - 4) * 0.5, yM + 26); c.closePath();
          c.fill(); c.stroke();
        }
        }

        // 6) Textured Dirt Track (Moonlit Night Soil in Kuburan Malam vs Sunlit Dirt in Kampung)!
        const dg = c.createLinearGradient(0, trackTop, 0, h);
        if (isKuburan) {
          dg.addColorStop(0, '#5a5f73');
          dg.addColorStop(0.45, '#464a5e');
          dg.addColorStop(1, '#313547');
        } else {
          dg.addColorStop(0, '#d2ad7b');
          dg.addColorStop(0.45, '#be935e');
          dg.addColorStop(1, '#986c3d');
        }
        c.fillStyle = dg; c.fillRect(0, trackTop, w, h - trackTop);

        // Subtle mist strip along top edge of track in Kuburan Malam
        if (isKuburan) {
          const mistG = c.createLinearGradient(0, trackTop - 8, 0, trackTop + 36);
          mistG.addColorStop(0, 'rgba(186, 212, 238, 0.22)');
          mistG.addColorStop(1, 'rgba(186, 212, 238, 0)');
          c.fillStyle = mistG;
          c.fillRect(0, trackTop - 8, w, 44);
        }

        // Grass edge border right under fence
        c.fillStyle = isKuburan ? '#2b4735' : '#759c48';
        c.fillRect(0, trackTop - 3, w, 7);
        for (let k = -1; k < Math.ceil(w / 22) + 2; k++) {
          const gx = k * 22 - ((kr.camX * 0.56) % 22);
          c.strokeStyle = isKuburan ? '#192e21' : '#4a6b28'; c.lineWidth = 1.45;
          c.beginPath();
          c.moveTo(gx, trackTop + 4); c.lineTo(gx - 3, trackTop - 4);
          c.moveTo(gx + 4, trackTop + 4); c.lineTo(gx + 6, trackTop - 3);
          c.moveTo(gx + 9, trackTop + 4); c.lineTo(gx + 11, trackTop - 2);
          c.stroke();
        }

        // Painterly scrolling dirt streaks, pebbles & foreground grass tufts!
        for (let k = 0; k < 56; k++) {
          const px = ((k * 137.5 - kr.camX) % (w + 60) + w + 60) % (w + 60) - 30;
          const py = trackTop + 12 + ((k * 53) % 90) / 100 * (h - trackTop - 18);
          if (k % 5 === 0) {
            c.fillStyle = 'rgba(248, 228, 190, 0.25)';
            c.fillRect(px, py, 24 + (k % 18), 2.2);
          } else {
            c.fillStyle = k % 3 ? '#8d653c' : '#d8b786';
            c.strokeStyle = 'rgba(59, 36, 18, 0.35)'; c.lineWidth = 1;
            c.beginPath(); c.ellipse(px, py, 2.8 + (k % 3), 1.6, 0, 0, Math.PI * 2); c.fill(); c.stroke();
          }
        }

        // Foreground grassy patches & stones near bottom corners (matching preview!)
        for (let k = -1; k < Math.ceil(w / 140) + 2; k++) {
          const gx = k * 140 + 24 - ((kr.camX * 1.0) % 140);
          const gy = h - 18;
          c.strokeStyle = '#4e732c'; c.lineWidth = 2;
          c.beginPath();
          c.moveTo(gx, gy + 4); c.lineTo(gx - 6, gy - 10);
          c.moveTo(gx + 3, gy + 4); c.lineTo(gx + 2, gy - 12);
          c.moveTo(gx + 6, gy + 4); c.lineTo(gx + 11, gy - 8);
          c.stroke();
          if (k % 2 === 0) {
            c.fillStyle = '#9c8b74'; c.strokeStyle = '#4a3622'; c.lineWidth = 1.4;
            c.beginPath(); c.ellipse(gx + 26, gy, 10, 5.5, 0.1, 0, Math.PI * 2); c.fill(); c.stroke();
          }
        }

        // Chalky dashed lane dividers for 4 racers (lanes 0, 1, 2, 3)
        const laneYs = [0.18, 0.40, 0.62, 0.85].map(f => trackTop + (trackBot - trackTop) * f);
        c.strokeStyle = 'rgba(255, 250, 236, 0.72)'; c.lineWidth = 2.6; c.setLineDash([12, 10]);
        for (let i = 0; i < 3; i++) {
          const ly = (laneYs[i] + laneYs[i + 1]) * 0.5;
          c.beginPath(); c.moveTo(0, ly); c.lineTo(w, ly); c.stroke();
        }
        c.setLineDash([]);

        // Crisp White Chalk START Line right in front of the racers at race start!
        const startX = 48 - kr.camX;
        if (startX > -60 && startX < w + 60) {
          c.save();
          // Double chalk start strip + checkered accent
          c.fillStyle = 'rgba(255, 252, 240, 0.88)';
          c.fillRect(startX - 4, trackTop + 2, 8, trackBot - trackTop + 6);
          c.strokeStyle = 'rgba(59, 36, 18, 0.55)'; c.lineWidth = 1.4;
          c.strokeRect(startX - 4, trackTop + 2, 8, trackBot - trackTop + 6);
          // Wooden START sign above fence
          c.fillStyle = '#2e7d32'; c.strokeStyle = ink; c.lineWidth = 1.6;
          c.beginPath(); c.roundRect(startX - 24, trackTop - 22, 48, 17, 3); c.fill(); c.stroke();
          c.fillStyle = '#fffaf0'; c.font = '900 10.5px GNWMarks,sans-serif'; c.textAlign = 'center';
          c.fillText('START', startX, trackTop - 10);
          c.restore();
        }

        // Distance chalk lines every 10m
        for (let m = 10; m <= (kr.mode === 'endless' ? 600 : kr.spec.distM); m += 10) {
          const mx = m * 22 - kr.camX;
          if (mx < -40 || mx > w + 40) continue;
          c.strokeStyle = 'rgba(255, 250, 236, 0.45)'; c.lineWidth = 2.4;
          c.beginPath(); c.moveTo(mx, trackTop + 4); c.lineTo(mx, trackBot + 6); c.stroke();
          c.fillStyle = '#fff8e6'; c.strokeStyle = 'rgba(59, 36, 18, 0.75)'; c.lineWidth = 2.5;
          c.font = '900 10.5px GNWMarks,monospace'; c.textAlign = 'center';
          c.strokeText(`${m}m`, mx, trackTop + 15); c.fillText(`${m}m`, mx, trackTop + 15);
        }

        // Nano Banana Storybook Mud Puddles + Dynamic Mud Splashes!
        const mudSpr = window.KR_MUD_PUDDLE;
        for (const md of kr.muds) {
          const mx = md.x - kr.camX;
          if (mx < -100 || mx > w + 100) continue;
          const ml = (typeof md.lane === 'number' && laneYs[md.lane] !== undefined) ? md.lane : 3;
          if (mudSpr && mudSpr.complete && mudSpr.naturalWidth > 0) {
            const mw = md.w * 1.28;
            const mh = mw * (mudSpr.naturalHeight / mudSpr.naturalWidth);
            c.drawImage(mudSpr, mx - mw * 0.5, laneYs[ml] + 4 - mh * 0.52, mw, mh);
          } else {
            const mg = c.createRadialGradient(mx - 6, laneYs[ml] + 2, 4, mx, laneYs[ml] + 4, md.w * 0.52);
            mg.addColorStop(0, '#5e3c1f'); mg.addColorStop(1, '#3b2410');
            c.fillStyle = mg; c.strokeStyle = '#2b180a'; c.lineWidth = 1.8;
            c.beginPath(); c.ellipse(mx, laneYs[ml] + 4, md.w * 0.5, 10.5 * s, 0, 0, Math.PI * 2); c.fill(); c.stroke();
          }
        }
        // Render active mud splash bursts!
        const splSpr = window.KR_MUD_SPLASH;
        if (kr.mudSplashes && kr.mudSplashes.length) {
          for (let si = kr.mudSplashes.length - 1; si >= 0; si--) {
            const sp0 = kr.mudSplashes[si];
            sp0.life += 1 / 60;
            if (sp0.life >= sp0.maxLife) { kr.mudSplashes.splice(si, 1); continue; }
            const p0 = sp0.life / sp0.maxLife;
            const sx0 = sp0.x - kr.camX;
            const sy0 = laneYs[sp0.lane] || laneYs[3];
            if (splSpr && splSpr.complete && splSpr.naturalWidth > 0) {
              c.save();
              c.globalAlpha = Math.max(0, 1 - Math.pow(p0, 1.8));
              const sc0 = (0.55 + Math.sin(Math.min(1, p0 * 1.8) * Math.PI * 0.5) * 0.65) * s;
              const sw0 = 76 * sc0, sh0 = sw0 * (splSpr.naturalHeight / splSpr.naturalWidth);
              c.drawImage(splSpr, sx0 - sw0 * 0.45, sy0 - sh0 * 0.85 - p0 * 10 * s, sw0, sh0);
              c.restore();
            }
          }
        }

        // 3D Red-and-White Striped Finish Pole + Wooden FINISH Sign + Fluttering Ribbon!
        if (kr.mode !== 'endless') {
          const fx = kr.spec.distM * 22 - kr.camX;
          if (fx > -40 && fx < w + 60) {
            // Cast shadow on ground
            c.fillStyle = 'rgba(58, 34, 14, 0.28)';
            c.beginPath(); c.moveTo(fx + 2, trackBot + 6); c.lineTo(fx - 34, trackBot + 22); c.lineTo(fx - 20, trackBot + 26); c.lineTo(fx + 14, trackBot + 6); c.closePath(); c.fill();
            // Wooden FINISH board above fence
            c.fillStyle = '#e5c083'; c.strokeStyle = ink; c.lineWidth = 1.6;
            c.beginPath(); c.roundRect(fx - 22, trackTop - 22, 56, 17, 3); c.fill(); c.stroke();
            c.fillStyle = '#4a250d'; c.font = '900 10.5px GNWMarks,sans-serif'; c.textAlign = 'center';
            c.fillText('FINISH', fx + 6, trackTop - 10);
            // Striped pole
            const poleH = trackBot - trackTop + 12;
            for (let r = 0; r < 14; r++) {
              c.fillStyle = r % 2 === 0 ? '#faf6ee' : '#d8382c';
              c.fillRect(fx, trackTop - 2 + r * (poleH / 14), 13, (poleH / 14) + 1);
            }
            c.strokeStyle = ink; c.lineWidth = 1.7; c.strokeRect(fx, trackTop - 2, 13, poleH);
            // Fluttering red-white ribbon tied near top of pole
            const rFl = Math.sin(t * 9) * 3;
            c.fillStyle = '#d8382c'; c.strokeStyle = ink; c.lineWidth = 1.2;
            c.beginPath(); c.moveTo(fx, trackTop + 14); c.quadraticCurveTo(fx - 16, trackTop + 16 + rFl, fx - 24, trackTop + 28 + rFl); c.lineTo(fx - 18, trackTop + 30 + rFl); c.quadraticCurveTo(fx - 10, trackTop + 20 + rFl, fx, trackTop + 18); c.closePath(); c.fill(); c.stroke();
            c.fillStyle = '#fffaf0';
            c.beginPath(); c.moveTo(fx, trackTop + 16); c.quadraticCurveTo(fx - 12, trackTop + 22 - rFl, fx - 16, trackTop + 34 - rFl); c.lineTo(fx - 11, trackTop + 35 - rFl); c.quadraticCurveTo(fx - 7, trackTop + 24 - rFl, fx, trackTop + 20); c.closePath(); c.fill(); c.stroke();
          }
        }

        // 7) Comic Billowing Dust Clouds + 4 Racers sorted cleanly by lane (back-to-front)!
        const drawLaneDust = (laneIdx) => {
          const ly = laneYs[laneIdx] || laneYs[3];
          for (const pt of kr.particles) {
            if ((pt.lane === undefined ? 3 : pt.lane) !== laneIdx) continue;
            const prog = pt.life / pt.maxLife;
            const alpha = Math.max(0, 1 - prog);
            const rr = pt.r * (0.75 + prog * 0.75);
            const px = pt.x - kr.camX, py = ly - pt.y;
            c.save(); c.globalAlpha = alpha * 0.9;
            c.fillStyle = pt.col;
            c.strokeStyle = pt.isMud ? '#2b180a' : 'rgba(105, 74, 42, 0.55)';
            c.lineWidth = 1.3;
            c.beginPath();
            c.arc(px, py, rr, 0, Math.PI * 2);
            c.arc(px - rr * 0.65, py + rr * 0.25, rr * 0.65, 0, Math.PI * 2);
            c.arc(px + rr * 0.65, py + rr * 0.22, rr * 0.60, 0, Math.PI * 2);
            c.fill(); c.stroke();
            c.restore();
          }
        };

        const laneScales = [0.85, 0.90, 0.96, 1.04];
        const allRacers = [...kr.rivals];
        if (kr.player2) allRacers.push(kr.player2);
        if (kr.player) allRacers.push(kr.player);
        allRacers.sort((a, b) => a.lane - b.lane);

        for (let l = 0; l < 4; l++) {
          drawLaneDust(l);
          for (const r of allRacers) {
            if (r.lane === l) {
              krDrawHopper(c, r, r.x - kr.camX, laneYs[l], s * (laneScales[l] || 0.94), r.isHuman);
            }
          }
        }

        // 8) Wooden-Framed Spring-Charge Bar(s): Single in Solo, Dual side-by-side in 2P!
        if (kr.mode === 'pvp' && kr.player2) {
          const gap = 18;
          const bw = Math.min(200, (w - 48 - gap) * 0.5);
          const totalW = bw * 2 + gap;
          const x1 = (w - totalW) * 0.5;
          const x2 = x1 + bw + gap;
          krDrawChargeBar(c, x1, barY, bw, Math.min(1, kr.player.charge), kr.player.playerName || krGetPlayerName(1), '#ffd4d0');
          krDrawChargeBar(c, x2, barY, bw, Math.min(1, kr.player2.charge), kr.player2.playerName || krGetPlayerName(2), '#d0e6ff');
        } else {
          const bw = Math.min(266, w - 56);
          const bx = (w - bw) * 0.5;
          krDrawChargeBar(c, bx, barY, bw, kr.player ? Math.min(1, kr.player.charge) : 0, '', '');
        }

        // Floating Popups
        for (const ft of kr.popTexts) {
          const fy = laneYs[ft.lane !== undefined ? ft.lane : 3] || laneYs[3];
          gnDrawComicPop(c, ft.x - kr.camX, fy - ft.y, ft.text, ft.color || '#ffe066', ft.life / Math.max(0.01, ft.maxLife), { size: 22 });
        }

        // 9) Energetic 3-2-1-MULAI! Start Countdown Banner with Comic Burst & Ancang-Ancang Hint
        if (kr.countdown > 0 || kr.goBannerT > 0) {
          const isGo = kr.countdown <= 0;
          const enCd = settings.lang === 'en';
          const step = isGo ? 0 : Math.max(1, Math.min(3, Math.ceil(kr.countdown)));
          const prog = isGo
            ? (1 - kr.goBannerT / 0.72)
            : (1 - (kr.countdown - Math.floor(kr.countdown)));
          const popSc = prog < 0.20
            ? (0.40 + (prog / 0.20) * 0.88)
            : (prog < 0.36 ? (1.28 - ((prog - 0.20) / 0.16) * 0.28) : (1.0 - (prog - 0.36) * 0.08));
          const alpha = isGo ? Math.max(0, Math.min(1, (kr.goBannerT / 0.25))) : Math.min(1, 1.15 - prog * 0.22);
          const cxCd = w * 0.5;
          const cyCd = Math.max(132, trackTop * 0.62);
          const label = isGo ? (enCd ? 'GO!' : 'MULAI!') : String(step);
          const pals = {
            3: { top: '#fffbeb', bot: '#f59e0b', ray: 'rgba(253, 224, 71, 0.42)', ring: '#fde047', tilt: -0.07 },
            2: { top: '#fff7ed', bot: '#ea580c', ray: 'rgba(251, 146, 60, 0.45)', ring: '#fb923c', tilt: 0.06 },
            1: { top: '#fef2f2', bot: '#dc2626', ray: 'rgba(248, 113, 113, 0.48)', ring: '#f87171', tilt: -0.05 },
            0: { top: '#fef9c3', bot: '#16a34a', ray: 'rgba(74, 222, 128, 0.50)', ring: '#4ade80', tilt: -0.03 }
          };
          const pal = pals[step] || pals[3];

          c.save();
          c.globalAlpha = alpha;
          c.translate(cxCd, cyCd);

          // Expanding shockwave ring
          const ringR = (38 + prog * 74) * s;
          c.strokeStyle = pal.ring;
          c.lineWidth = Math.max(2, (6 * (1 - prog)) * s);
          c.beginPath(); c.arc(0, 0, ringR, 0, Math.PI * 2); c.stroke();

          // Comic starburst rays spinning gently behind the number
          const rayCount = isGo ? 14 : 10;
          c.save();
          c.rotate(t * (isGo ? 1.8 : 0.9));
          c.fillStyle = pal.ray;
          for (let ri = 0; ri < rayCount; ri++) {
            const a0 = (ri / rayCount) * Math.PI * 2;
            const a1 = a0 + (Math.PI / rayCount) * 0.55;
            const rIn = 18 * s * popSc;
            const rOut = (isGo ? 92 : 76) * s * popSc;
            c.beginPath();
            c.moveTo(Math.cos(a0) * rIn, Math.sin(a0) * rIn);
            c.lineTo(Math.cos((a0 + a1) * 0.5) * rOut, Math.sin((a0 + a1) * 0.5) * rOut);
            c.lineTo(Math.cos(a1) * rIn, Math.sin(a1) * rIn);
            c.closePath();
            c.fill();
          }
          c.restore();

          // Main comic display number / GO! text
          c.save();
          c.rotate(pal.tilt * (1 - prog * 0.45));
          c.scale(popSc, popSc);
          const fSize = Math.round((isGo ? 76 : 108) * s);
          c.font = `900 ${fSize}px GNWMarks,"Bangers", "Zen Maru Gothic", system-ui, sans-serif`;
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          c.lineJoin = 'round';
          // Hard 3D comic drop shadow
          c.fillStyle = '#2b180a';
          c.strokeStyle = '#2b180a';
          c.lineWidth = Math.max(8, 12 * s);
          c.strokeText(label, 3 * s, 6 * s);
          c.fillText(label, 3 * s, 6 * s);
          // Crisp cream sticker halo
          c.strokeStyle = '#fffaf0';
          c.lineWidth = Math.max(10, 15 * s);
          c.strokeText(label, 0, 0);
          // Dark ink outline
          c.strokeStyle = '#2b180a';
          c.lineWidth = Math.max(6, 8.5 * s);
          c.strokeText(label, 0, 0);
          // Vibrant vertical gradient fill
          const tg = c.createLinearGradient(0, -fSize * 0.48, 0, fSize * 0.48);
          tg.addColorStop(0, pal.top);
          tg.addColorStop(1, pal.bot);
          c.fillStyle = tg;
          c.fillText(label, 0, 0);
          c.restore();

          // Helpful ancang-ancang pill caption right below countdown
          if (!isGo) {
            const chargingNow = !!(kr.holding || kr.holding2 || (kr.player && kr.player.charge > 0.05));
            const hintTxt = chargingNow
              ? (enCd ? 'READY! RELEASE ON GO!' : 'SIAP! LEPAS PAS MULAI!')
              : (enCd ? 'Hold button to charge your start!' : 'Tahan tombol buat ancang-ancang!');
            c.font = `800 ${Math.round(13.5 * s)}px GNWMarks,system-ui, -apple-system, sans-serif`;
            const tw = c.measureText(hintTxt).width;
            const pw = tw + 26 * s, ph = 28 * s, py = 62 * s;
            c.fillStyle = chargingNow ? 'rgba(22, 163, 74, 0.92)' : 'rgba(28, 18, 12, 0.84)';
            c.strokeStyle = chargingNow ? '#bbf7d0' : '#fde68a';
            c.lineWidth = 2;
            c.beginPath(); c.roundRect(-pw * 0.5, py - ph * 0.5, pw, ph, ph * 0.5); c.fill(); c.stroke();
            c.fillStyle = '#fffdf7';
            c.textAlign = 'center'; c.textBaseline = 'middle';
            c.fillText(hintTxt, 0, py + 0.5);
          }
          c.restore();
        }
      }

      // Multi-touch + Keyboard controls supporting BOTH Solo and 2P Main Bareng!
      const krHopBtn = document.getElementById('btn-kr-hop');
      const krHopBtn2 = document.getElementById('btn-kr-hop2');

      function krClearInputState() {
        kr.holding = false; kr.pointerId = null; kr.inputSource = null;
        kr.holding2 = false; kr.pointerId2 = null; kr.inputSource2 = null;
        if (krHopBtn) krHopBtn.classList.remove('pressed');
        if (krHopBtn2) krHopBtn2.classList.remove('pressed');
        if (kr.player) { kr.player.charge = 0; kr.player.queuedStartHop = false; kr.player.queuedCharge = 0; }
        if (kr.player2) { kr.player2.charge = 0; kr.player2.queuedStartHop = false; kr.player2.queuedCharge = 0; }
      }
      kr.onPause = krClearInputState;

      function krStartHoldP1(e) {
        sound.unlock();
        if (activeView !== 'karung' || kr.phase !== 'playing') return;
        e.preventDefault();
        kr.holding = true; kr.pointerId = e.pointerId; kr.inputSource = 'pointer';
        if (krHopBtn) krHopBtn.classList.add('pressed');
      }
      function krStartHoldP2(e) {
        sound.unlock();
        if (activeView !== 'karung' || kr.phase !== 'playing' || kr.mode !== 'pvp') return;
        e.preventDefault();
        kr.holding2 = true; kr.pointerId2 = e.pointerId; kr.inputSource2 = 'pointer';
        if (krHopBtn2) krHopBtn2.classList.add('pressed');
      }
      function krCanvasPointerDown(e) {
        if (activeView !== 'karung' || kr.phase !== 'playing') return;
        if (kr.mode === 'pvp') {
          const rect = krCanvas.getBoundingClientRect();
          if ((e.clientX - rect.left) >= rect.width * 0.5) { krStartHoldP2(e); return; }
        }
        krStartHoldP1(e);
      }
      function krEndHold(e) {
        if (kr.holding && kr.inputSource === 'pointer' && e.pointerId === kr.pointerId) {
          kr.holding = false; kr.pointerId = null; kr.inputSource = null;
          if (krHopBtn) krHopBtn.classList.remove('pressed');
          krReleaseHopFor(kr.player);
        }
        if (kr.holding2 && kr.inputSource2 === 'pointer' && e.pointerId === kr.pointerId2) {
          kr.holding2 = false; kr.pointerId2 = null; kr.inputSource2 = null;
          if (krHopBtn2) krHopBtn2.classList.remove('pressed');
          krReleaseHopFor(kr.player2);
        }
      }
      function krCancelHold(e) {
        if (kr.holding && kr.inputSource === 'pointer' && (e.pointerId === undefined || e.pointerId === kr.pointerId)) {
          kr.holding = false; kr.pointerId = null; kr.inputSource = null;
          if (krHopBtn) krHopBtn.classList.remove('pressed');
          if (kr.player) { kr.player.charge = 0; kr.player.queuedStartHop = false; kr.player.queuedCharge = 0; }
        }
        if (kr.holding2 && kr.inputSource2 === 'pointer' && (e.pointerId === undefined || e.pointerId === kr.pointerId2)) {
          kr.holding2 = false; kr.pointerId2 = null; kr.inputSource2 = null;
          if (krHopBtn2) krHopBtn2.classList.remove('pressed');
          if (kr.player2) { kr.player2.charge = 0; kr.player2.queuedStartHop = false; kr.player2.queuedCharge = 0; }
        }
      }
      krHopBtn.addEventListener('pointerdown', krStartHoldP1);
      if (krHopBtn2) krHopBtn2.addEventListener('pointerdown', krStartHoldP2);
      krCanvas.addEventListener('pointerdown', krCanvasPointerDown);
      window.addEventListener('pointerup', krEndHold);
      window.addEventListener('pointercancel', krCancelHold);
      window.addEventListener('blur', () => { if (activeView === 'karung') krClearInputState(); });

      // Keyboard controls: Space/W for P1, Enter/ArrowUp for P2!
      window.addEventListener('keydown', (e) => {
        if (activeView !== 'karung' || kr.phase !== 'playing' || e.repeat) return;
        if (e.code === 'Space' || e.code === 'KeyW') { e.preventDefault(); kr.holding = true; kr.pointerId = null; kr.inputSource = 'key'; if (krHopBtn) krHopBtn.classList.add('pressed'); }
        if (kr.mode === 'pvp' && (e.code === 'ArrowUp' || e.code === 'Enter')) { e.preventDefault(); kr.holding2 = true; kr.pointerId2 = null; kr.inputSource2 = 'key'; if (krHopBtn2) krHopBtn2.classList.add('pressed'); }
      });
      window.addEventListener('keyup', (e) => {
        if (activeView !== 'karung' || kr.phase !== 'playing') return;
        if ((e.code === 'Space' || e.code === 'KeyW') && kr.holding && kr.inputSource === 'key') { kr.holding = false; kr.inputSource = null; if (krHopBtn) krHopBtn.classList.remove('pressed'); krReleaseHopFor(kr.player); }
        if ((e.code === 'ArrowUp' || e.code === 'Enter') && kr.holding2 && kr.inputSource2 === 'key') { kr.holding2 = false; kr.inputSource2 = null; if (krHopBtn2) krHopBtn2.classList.remove('pressed'); krReleaseHopFor(kr.player2); }
      });

      document.getElementById('btn-krm-back').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); showView('hub'); });
      document.getElementById('btn-krm-settings').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); openSettings('karungMenu'); });
      document.getElementById('btn-krm-continue').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startKarungMatch('level', meta.krLevels.highestUnlocked); });
      document.getElementById('btn-kr-daily').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startKarungMatch('daily', 1); });
      document.getElementById('btn-kr-endless').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startKarungMatch('endless', 1); });
      const btnKrPvp = document.getElementById('btn-kr-pvp');
      if (btnKrPvp) btnKrPvp.addEventListener('click', () => {
        sound.unlock(); sound.playUiTap();
        renderKarungPvpPicker();
        const ov = document.getElementById('overlay-kr-pvp');
        if (ov) ov.classList.remove('hidden');
      });
      const btnPvpStart = document.getElementById('btn-kr-pvp-start');
      if (btnPvpStart) btnPvpStart.addEventListener('click', () => {
        sound.unlock(); sound.playUiTap();
        const in1 = document.getElementById('kr-pvp-p1-input');
        const in2 = document.getElementById('kr-pvp-p2-input');
        if (in1) settings.krP1Name = (in1.value || '').trim().slice(0, 12) || (settings.lang === 'en' ? 'Player 1' : 'Pemain 1');
        if (in2) settings.krP2Name = (in2.value || '').trim().slice(0, 12) || (settings.lang === 'en' ? 'Player 2' : 'Pemain 2');
        saveSettings();
        startKarungMatch('pvp', 1);
      });
      const btnPvpCancel = document.getElementById('btn-kr-pvp-cancel');
      if (btnPvpCancel) btnPvpCancel.addEventListener('click', () => {
        sound.unlock(); sound.playUiTap();
        const ov = document.getElementById('overlay-kr-pvp');
        if (ov) ov.classList.add('hidden');
      });

      document.getElementById('btn-kr-pause').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); krClearInputState(); openPauseMenu(); });
      document.getElementById('btn-kr-menu').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); krClearInputState(); openPauseMenu(); });
      document.getElementById('btn-kr-restart').addEventListener('click', () => { sound.unlock(); sound.playUiTap(); startKarungMatch(kr.mode, kr.level); });
      document.getElementById('btn-kr-intro-ok').addEventListener('click', () => {
        sound.unlock(); sound.playUiTap(); settings.seenKrTutorial = true; saveSettings();
        document.getElementById('overlay-kr-intro').classList.add('hidden'); kr.phase = 'playing';
      });
      const krEndReady = () => !kr._endOpenedAt || (performance.now() - kr._endOpenedAt) > 420;
      document.getElementById('btn-kr-end-next').addEventListener('click', () => { if (!krEndReady()) return; sound.unlock(); sound.playUiTap(); startKarungMatch('level', kr.level + 1); });
      document.getElementById('btn-kr-end-replay').addEventListener('click', () => { if (!krEndReady()) return; sound.unlock(); sound.playUiTap(); startKarungMatch(kr.mode, kr.level); });
      document.getElementById('btn-kr-end-levels').addEventListener('click', () => {
        if (!krEndReady()) return;
        sound.unlock(); sound.playUiTap(); closeOverlays();
        krActiveChapter = Math.floor((kr.level - 1) / 10); showView('karungMenu');
      });
      document.getElementById('btn-kr-end-quit').addEventListener('click', () => { if (!krEndReady()) return; sound.unlock(); sound.playUiTap(); closeOverlays(); showView('hub'); });
      window.addEventListener('resize', krResize);
      window.addEventListener('orientationchange', () => setTimeout(krResize, 120));

      Object.assign(window, { KR_CHARS, kr, krView, krFinishMatch, krHopBtn, krRender, krResize, krUpdate, renderKarungMenu, startKarungMatch });
      if (window._gnMarkGameReady) window._gnMarkGameReady('karung');
})();

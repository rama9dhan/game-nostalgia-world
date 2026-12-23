(() => {
  'use strict';
  if (typeof V14_ENGINES !== 'undefined' && V14_ENGINES.gearclash) {
    if (window._gnMarkGameReady) window._gnMarkGameReady('gearclash');
    return;
  }

  /* =========================================================================
     GEAR CRASH (V179: 10 DISTINCT 3D GEAR DESIGNS • DUAL TURBO • ARENA SPIN)
     - Zero white-texture flash bug: keeps full 3D metallic armor intact on hit
       and surrounds impacted cars with electric lightning arcs & shock sparks!
     - 10 distinct 3D skins with animated front mechanical weapons
     - Dual rear turbo thrusters & skin-colored twin jet flames when launched
     - Arena-synced SPIN! button & ring palette from Toko Arena
     ========================================================================= */

  const GC_SPIN_DURATION = 0.85;
  const GC_SPIN_COOLDOWN = 3.0;
  const GC_AI_SPIN_CD = 4.2;

  function gcDiffScale() {
    const id = (typeof settings !== 'undefined' && settings.difficulty) || 'medium';
    if (id === 'easy') return { hpMult: 0.88, aggroDelta: -0.10 };
    if (id === 'hard') return { hpMult: 1.10, aggroDelta: 0.08 };
    if (id === 'extrahard') return { hpMult: 1.18, aggroDelta: 0.14 };
    return { hpMult: 1.0, aggroDelta: 0 };
  }

  const GC_SKIN_META = {
    s0: { style: 'lance',   col: '#1d63e0', colHi: '#60a5fa', acc: '#0d2b70', trim: '#facc15', glow: '#38bdf8' },
    s1: { style: 'jaw',     col: '#dc2626', colHi: '#f87171', acc: '#7f1d1d', trim: '#facc15', glow: '#fb923c' },
    s2: { style: 'saw',     col: '#15803d', colHi: '#4ade80', acc: '#0a3d1f', trim: '#f97316', glow: '#4ade80' },
    s3: { style: 'drill',   col: '#7e22ce', colHi: '#e879f9', acc: '#3b0764', trim: '#facc15', glow: '#e879f9' },
    s4: { style: 'scythe',  col: '#1e2430', colHi: '#475569', acc: '#090d16', trim: '#ef4444', glow: '#fb7185' },
    s5: { style: 'solar',   col: '#eab308', colHi: '#fef08a', acc: '#854d0e', trim: '#1e293b', glow: '#facc15' },
    s6: { style: 'trident', col: '#f97316', colHi: '#fdba74', acc: '#9a3412', trim: '#2563eb', glow: '#fb923c' },
    s7: { style: 'frost',   col: '#f1f5f9', colHi: '#ffffff', acc: '#64748b', trim: '#9333ea', glow: '#c084fc' },
    s8: { style: 'beetle',  col: '#57534e', colHi: '#a8a29e', acc: '#292524', trim: '#eab308', glow: '#fbbf24' },
    s9: { style: 'sonic',   col: '#0284c7', colHi: '#38bdf8', acc: '#0c4a6e', trim: '#facc15', glow: '#22d3ee' }
  };

  function gcStyleMetaFor(itemOrStyle) {
    if (itemOrStyle && typeof itemOrStyle === 'object') {
      if (itemOrStyle.id && GC_SKIN_META[itemOrStyle.id]) return GC_SKIN_META[itemOrStyle.id];
      if (itemOrStyle.style) {
        const byS = Object.values(GC_SKIN_META).find(m => m.style === itemOrStyle.style);
        if (byS) return byS;
      }
    }
    if (typeof itemOrStyle === 'string') {
      if (GC_SKIN_META[itemOrStyle]) return GC_SKIN_META[itemOrStyle];
      const byS = Object.values(GC_SKIN_META).find(m => m.style === itemOrStyle);
      if (byS) return byS;
    }
    return GC_SKIN_META.s0;
  }

  /* -------------------- Procedural Mechanical Audio -------------------- */
  const gcAudio = {
    lastHitAt: 0,
    isMuted() {
      return typeof settings === 'undefined' || !settings.sfx || !(Number(settings.volume) > 0);
    },
    playImpact(intensity, isWall = false) {
      if (this.isMuted() || typeof sound === 'undefined' || !sound) return;
      sound.unlock(false);
      const ctx = sound.ctx;
      if (!ctx || ctx.state !== 'running') return;
      const nowMs = performance.now();
      if (nowMs - this.lastHitAt < (intensity > 0.65 ? 36 : 64)) return;
      this.lastHitAt = nowMs;

      const t = ctx.currentTime;
      const dest = sound.sfxGain || sound.masterGain || ctx.destination;
      const k = Math.max(0.15, Math.min(1.2, intensity));

      const o1 = ctx.createOscillator();
      const o2 = ctx.createOscillator();
      const g = ctx.createGain();
      o1.type = isWall ? 'triangle' : 'square';
      o2.type = 'sawtooth';
      const fBase = isWall ? (170 + k * 80) : (k > 0.7 ? 210 : 320);
      o1.frequency.setValueAtTime(fBase * 1.42, t);
      o1.frequency.exponentialRampToValueAtTime(Math.max(52, fBase * 0.45), t + 0.09 + k * 0.06);
      o2.frequency.setValueAtTime(fBase * 2.34, t);
      o2.frequency.exponentialRampToValueAtTime(Math.max(75, fBase * 0.82), t + 0.065 + k * 0.05);

      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime((isWall ? 0.12 : 0.22) * k, t + 0.003);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.11 + k * 0.07);
      o1.connect(g);
      o2.connect(g);
      g.connect(dest);
      o1.start(t);
      o2.start(t);
      o1.stop(t + 0.21);
      o2.stop(t + 0.21);

      if (k > 0.46) {
        const sub = ctx.createOscillator();
        const sg = ctx.createGain();
        sub.type = 'sine';
        sub.frequency.setValueAtTime(145 + k * 45, t);
        sub.frequency.exponentialRampToValueAtTime(42, t + 0.13);
        sg.gain.setValueAtTime(0.0001, t);
        sg.gain.linearRampToValueAtTime(0.24 * k, t + 0.004);
        sg.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
        sub.connect(sg);
        sg.connect(dest);
        sub.start(t);
        sub.stop(t + 0.15);
      }
    },
    playSpin(isP1 = true) {
      if (this.isMuted() || typeof sound === 'undefined' || !sound) return;
      sound.unlock(false);
      const ctx = sound.ctx;
      if (!ctx || ctx.state !== 'running') return;
      const t = ctx.currentTime;
      const dest = sound.sfxGain || sound.masterGain || ctx.destination;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sawtooth';
      const f0 = isP1 ? 235 : 200;
      o.frequency.setValueAtTime(f0, t);
      o.frequency.exponentialRampToValueAtTime(f0 * 3.0, t + 0.14);
      o.frequency.exponentialRampToValueAtTime(f0 * 1.4, t + 0.36);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.20, t + 0.018);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.38);
      o.connect(g);
      g.connect(dest);
      o.start(t);
      o.stop(t + 0.40);
    },
    playReady() {
      if (this.isMuted() || typeof sound === 'undefined' || !sound) return;
      sound.unlock(false);
      const ctx = sound.ctx;
      if (!ctx || ctx.state !== 'running') return;
      const t = ctx.currentTime;
      const dest = sound.sfxGain || sound.masterGain || ctx.destination;
      [[620, 0], [920, 0.05]].forEach(([freq, d]) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'triangle';
        o.frequency.setValueAtTime(freq, t + d);
        g.gain.setValueAtTime(0.0001, t + d);
        g.gain.linearRampToValueAtTime(0.12, t + d + 0.007);
        g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.09);
        o.connect(g);
        g.connect(dest);
        o.start(t + d);
        o.stop(t + d + 0.11);
      });
    }
  };

  function wrapAngle(a) {
    while (a > Math.PI) a -= Math.PI * 2;
    while (a < -Math.PI) a += Math.PI * 2;
    return a;
  }

  function traceCapsule(c, cx, cy, halfS, rad, vertical, scaleY = 1) {
    c.beginPath();
    const steps = 36;
    if (vertical) {
      for (let i = 0; i <= steps; i++) {
        const a = Math.PI + (i / steps) * Math.PI;
        const px = cx + Math.cos(a) * rad;
        const py = cy + (-halfS + Math.sin(a) * rad) * scaleY;
        if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      for (let i = 0; i <= steps; i++) {
        const a = (i / steps) * Math.PI;
        const px = cx + Math.cos(a) * rad;
        const py = cy + (halfS + Math.sin(a) * rad) * scaleY;
        c.lineTo(px, py);
      }
    } else {
      for (let i = 0; i <= steps; i++) {
        const a = -Math.PI * 0.5 + (i / steps) * Math.PI;
        const px = cx + (halfS + Math.cos(a) * rad);
        const py = cy + Math.sin(a) * rad * scaleY;
        if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      for (let i = 0; i <= steps; i++) {
        const a = Math.PI * 0.5 + (i / steps) * Math.PI;
        const px = cx + (-halfS + Math.cos(a) * rad);
        const py = cy + Math.sin(a) * rad * scaleY;
        c.lineTo(px, py);
      }
    }
    c.closePath();
  }

  /* =========================================================================
     UNIFIED 3D GEAR CAR RENDERER (SHARED BY IN-GAME ARENA & TOKO SKIN PREVIEW)
     ========================================================================= */
  function drawGearWheel3D(c, wx, wy, wLen, wWid, phase, wheelKind, sideDir) {
    c.save();
    c.translate(wx, wy);

    // Contact shadow
    c.fillStyle = 'rgba(0, 0, 0, 0.42)';
    c.beginPath();
    c.roundRect(-wLen * 0.5 + 1.1, -wWid * 0.5 + 1.3, wLen, wWid, 2.4);
    c.fill();

    // 3D cylindrical rubber tire
    const tg = c.createLinearGradient(0, -wWid * 0.5, 0, wWid * 0.5);
    tg.addColorStop(0, '#090d16');
    tg.addColorStop(0.28, '#3f4859');
    tg.addColorStop(0.56, '#1e2430');
    tg.addColorStop(1, '#06080d');
    c.fillStyle = tg;
    c.strokeStyle = '#020617';
    c.lineWidth = 1.2;
    c.beginPath();
    c.roundRect(-wLen * 0.5, -wWid * 0.5, wLen, wWid, 2.3);
    c.fill();
    c.stroke();

    // Rolling tread bars
    c.save();
    c.beginPath(); c.roundRect(-wLen * 0.5 + 1, -wWid * 0.5 + 1, wLen - 2, wWid - 2, 1.5); c.clip();
    const sp = 4.2;
    const off = ((phase * 4.2) % sp + sp) % sp;
    for (let tx = -wLen * 0.5 - sp + off; tx <= wLen * 0.5 + sp; tx += sp) {
      c.strokeStyle = 'rgba(226, 232, 240, 0.46)';
      c.lineWidth = 1.35;
      c.beginPath(); c.moveTo(tx, -wWid * 0.5); c.lineTo(tx, wWid * 0.5); c.stroke();
      c.strokeStyle = 'rgba(0, 0, 0, 0.55)';
      c.lineWidth = 1.0;
      c.beginPath(); c.moveTo(tx + 1.3, -wWid * 0.5); c.lineTo(tx + 1.3, wWid * 0.5); c.stroke();
    }
    c.restore();

    const oy = sideDir * wWid * 0.5;
    const bob = Math.sin(phase * 2.2) * 1.4;
    const bob2 = Math.cos(phase * 2.2) * 1.1;

    // Distinct hub weapons per Gear type (matching reference photo!)
    c.strokeStyle = '#0f172a';
    c.lineWidth = 0.95;

    if (wheelKind === 'lance') {
      // Silver alloy cap + triple golden claw spikes (like Blue Knight Gear in photo!)
      c.fillStyle = '#e2e8f0';
      c.beginPath(); c.roundRect(-4.2, oy - sideDir * 0.4, 8.4, sideDir * 2.6, 1.2); c.fill(); c.stroke();
      c.fillStyle = '#facc15';
      for (const ox of [-2.8, 0, 2.8]) {
        const len = ox === 0 ? 7.2 : 5.6;
        c.beginPath();
        c.moveTo(ox - 1.2 + bob * 0.25, oy + sideDir * 1.8);
        c.lineTo(ox + bob * 0.35, oy + sideDir * (1.8 + len));
        c.lineTo(ox + 1.2 + bob * 0.25, oy + sideDir * 1.8);
        c.closePath(); c.fill(); c.stroke();
      }
    } else if (wheelKind === 'jaw') {
      // Matte black drum + twin silver metallic spike cones (like Red Gear in photo!)
      c.fillStyle = '#1e293b';
      c.beginPath(); c.roundRect(-3.8, oy - sideDir * 0.4, 7.6, sideDir * 2.6, 1.2); c.fill(); c.stroke();
      c.fillStyle = '#e2e8f0';
      for (const ox of [-1.8, 1.8]) {
        c.beginPath();
        c.moveTo(ox - 1.5 + bob * 0.25, oy + sideDir * 1.8);
        c.lineTo(ox + bob * 0.4, oy + sideDir * 7.2);
        c.lineTo(ox + 1.5 + bob * 0.25, oy + sideDir * 1.8);
        c.closePath(); c.fill(); c.stroke();
      }
    } else if (wheelKind === 'saw') {
      // Silver cylinder + dual mechanical gripping fork-claws (like Green Dino Gear in photo!)
      c.fillStyle = '#cbd5e1';
      c.beginPath(); c.roundRect(-4.0, oy - sideDir * 0.4, 8.0, sideDir * 2.8, 1.3); c.fill(); c.stroke();
      c.fillStyle = '#334155';
      c.beginPath();
      c.moveTo(-3.2, oy + sideDir * 2.0);
      c.lineTo(-3.6 + bob2 * 0.3, oy + sideDir * 7.4);
      c.lineTo(-1.2, oy + sideDir * 7.4);
      c.lineTo(-1.2, oy + sideDir * 4.2);
      c.lineTo(1.2, oy + sideDir * 4.2);
      c.lineTo(1.2, oy + sideDir * 7.4);
      c.lineTo(3.6 - bob2 * 0.3, oy + sideDir * 7.4);
      c.lineTo(3.2, oy + sideDir * 2.0);
      c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#f59e0b';
      c.fillRect(-2.8, oy + sideDir * 4.4, 1.4, sideDir * 2.0);
      c.fillRect(1.4, oy + sideDir * 4.4, 1.4, sideDir * 2.0);
    } else if (wheelKind === 'drill') {
      // Black drum + silver triple-needle drill hub (like Purple Gear in photo!)
      c.fillStyle = '#18181b';
      c.beginPath(); c.roundRect(-3.8, oy - sideDir * 0.4, 7.6, sideDir * 2.6, 1.2); c.fill(); c.stroke();
      c.fillStyle = '#f1f5f9';
      c.beginPath();
      c.moveTo(-3.0 + bob * 0.2, oy + sideDir * 2.0);
      c.lineTo(bob * 0.35, oy + sideDir * 8.2);
      c.lineTo(3.0 + bob * 0.2, oy + sideDir * 2.0);
      c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#e879f9';
      c.fillRect(-2.2, oy + sideDir * 1.4, 4.4, sideDir * 1.4);
    } else if (wheelKind === 'solar') {
      // Cream-gold armored drum + dual jagged golden dragon-fang spikes
      c.fillStyle = '#fef3c7';
      c.beginPath(); c.roundRect(-4.2, oy - sideDir * 0.4, 8.4, sideDir * 2.7, 1.3); c.fill(); c.stroke();
      c.fillStyle = '#facc15';
      for (const ox of [-2.4, 2.4]) {
        c.beginPath();
        c.moveTo(ox - 1.5 + bob * 0.25, oy + sideDir * 2.0);
        c.lineTo(ox + bob * 0.4, oy + sideDir * 7.8);
        c.lineTo(ox + 1.5 + bob * 0.25, oy + sideDir * 2.0);
        c.closePath(); c.fill(); c.stroke();
      }
      c.fillStyle = '#b45309';
      c.fillRect(-1.1, oy + sideDir * 1.6, 2.2, sideDir * 3.8);
    } else if (wheelKind === 'trident') {
      // Cobalt-blue mechanical hub + twin steel dart spikes
      c.fillStyle = '#2563eb';
      c.beginPath(); c.roundRect(-4.0, oy - sideDir * 0.4, 8.0, sideDir * 2.8, 1.3); c.fill(); c.stroke();
      c.fillStyle = '#93c5fd';
      for (const ox of [-2.0, 2.0]) {
        c.beginPath();
        c.moveTo(ox - 1.4 + bob2 * 0.25, oy + sideDir * 2.0);
        c.lineTo(ox + bob2 * 0.4, oy + sideDir * 7.5);
        c.lineTo(ox + 1.4 + bob2 * 0.25, oy + sideDir * 2.0);
        c.closePath(); c.fill(); c.stroke();
      }
    } else if (wheelKind === 'frost') {
      // Royal-purple mecha hub + twin violet prism crystal blades
      c.fillStyle = '#9333ea';
      c.beginPath(); c.roundRect(-4.1, oy - sideDir * 0.4, 8.2, sideDir * 2.7, 1.3); c.fill(); c.stroke();
      c.fillStyle = '#e9d5ff';
      for (const ox of [-2.5, 0, 2.5]) {
        const len = ox === 0 ? 7.4 : 5.2;
        c.beginPath();
        c.moveTo(ox - 1.1 + bob * 0.2, oy + sideDir * 1.9);
        c.lineTo(ox + bob * 0.3, oy + sideDir * (1.9 + len));
        c.lineTo(ox + 1.1 + bob * 0.2, oy + sideDir * 1.9);
        c.closePath(); c.fill(); c.stroke();
      }
    } else if (wheelKind === 'beetle') {
      // Gunmetal heavy armored drum + bronze battering rams
      c.fillStyle = '#292524';
      c.beginPath(); c.roundRect(-4.3, oy - sideDir * 0.4, 8.6, sideDir * 2.9, 1.4); c.fill(); c.stroke();
      c.fillStyle = '#d97706';
      c.beginPath(); c.roundRect(-3.2 + bob2 * 0.2, oy + sideDir * 2.2, 6.4, sideDir * 4.4, 1.4); c.fill(); c.stroke();
      c.fillStyle = '#fde68a';
      c.fillRect(-1.5, oy + sideDir * 2.8, 3.0, sideDir * 2.6);
    } else if (wheelKind === 'sonic') {
      // Stealth obsidian racing hub + triple-claw cyan-tipped spikes
      c.fillStyle = '#0f172a';
      c.beginPath(); c.roundRect(-4.0, oy - sideDir * 0.4, 8.0, sideDir * 2.6, 1.2); c.fill(); c.stroke();
      c.fillStyle = '#1e293b';
      for (const ox of [-2.6, 0, 2.6]) {
        const len = ox === 0 ? 7.6 : 6.0;
        c.beginPath();
        c.moveTo(ox - 1.15 + bob * 0.25, oy + sideDir * 1.8);
        c.lineTo(ox + bob * 0.35, oy + sideDir * (1.8 + len));
        c.lineTo(ox + 1.15 + bob * 0.25, oy + sideDir * 1.8);
        c.closePath(); c.fill(); c.stroke();
      }
      c.fillStyle = '#22d3ee';
      c.beginPath(); c.arc(0, oy + sideDir * 1.8, 1.5, 0, Math.PI * 2); c.fill();
    } else {
      // Shadow Eclipse X: obsidian hub + glowing crimson-gold energy spikes
      c.fillStyle = '#090d16';
      c.beginPath(); c.roundRect(-4.0, oy - sideDir * 0.4, 8.0, sideDir * 2.5, 1.2); c.fill(); c.stroke();
      c.fillStyle = '#ef4444';
      for (const ox of [-2.2, 2.2]) {
        c.beginPath();
        c.moveTo(ox - 1.3 + bob * 0.3, oy + sideDir * 1.8);
        c.lineTo(ox + bob * 0.45, oy + sideDir * 7.6);
        c.lineTo(ox + 1.3 + bob * 0.3, oy + sideDir * 1.8);
        c.closePath(); c.fill(); c.stroke();
      }
      c.fillStyle = '#facc15';
      c.beginPath(); c.arc(0, oy + sideDir * 1.8, 1.5, 0, Math.PI * 2); c.fill();
    }
    c.restore();
  }

  function traceGearChassisByStyle(c, style) {
    c.beginPath();
    if (style === 'lance') {
      // Blue Knight sleek swept-wing bird/arrow armor
      c.moveTo(22, 0);
      c.lineTo(13, -12.5);
      c.lineTo(-4, -14.8);
      c.lineTo(-26, -17.0);
      c.lineTo(-20, -8.5);
      c.lineTo(-25, -4.5);
      c.lineTo(-21, 0);
      c.lineTo(-25, 4.5);
      c.lineTo(-20, 8.5);
      c.lineTo(-26, 17.0);
      c.lineTo(-4, 14.8);
      c.lineTo(13, 12.5);
    } else if (style === 'jaw') {
      // Red Dragon wide aggressive brawler carapace
      c.moveTo(19, -5.2);
      c.lineTo(14.5, -14.8);
      c.lineTo(-9, -15.8);
      c.lineTo(-25, -15.0);
      c.lineTo(-22, -7);
      c.lineTo(-24, 0);
      c.lineTo(-22, 7);
      c.lineTo(-25, 15.0);
      c.lineTo(-9, 15.8);
      c.lineTo(14.5, 14.8);
      c.lineTo(19, 5.2);
      c.lineTo(14, 0);
    } else if (style === 'saw') {
      // Green Dino spiked armored shell with twin rear tail horns
      c.moveTo(18, -7.5);
      c.lineTo(11, -14.5);
      c.lineTo(-6, -16.2);
      c.lineTo(-25, -15.8);
      c.lineTo(-19, -8.5);
      c.lineTo(-24, 0);
      c.lineTo(-19, 8.5);
      c.lineTo(-25, 15.8);
      c.lineTo(-6, 16.2);
      c.lineTo(11, 14.5);
      c.lineTo(18, 7.5);
      c.lineTo(20, 0);
    } else if (style === 'drill') {
      // Purple/Magenta sharp angular stealth jet fighter wedge
      c.moveTo(23, 0);
      c.lineTo(12, -11.5);
      c.lineTo(4, -14.8);
      c.lineTo(-14, -15.8);
      c.lineTo(-26, -13.0);
      c.lineTo(-22, -5.5);
      c.lineTo(-24, 0);
      c.lineTo(-22, 5.5);
      c.lineTo(-26, 13.0);
      c.lineTo(-14, 15.8);
      c.lineTo(4, 14.8);
      c.lineTo(12, 11.5);
    } else if (style === 'solar') {
      c.moveTo(24, 0);
      c.lineTo(15, -10.5);
      c.lineTo(5, -15.6);
      c.lineTo(-10, -16.8);
      c.lineTo(-25, -15.2);
      c.lineTo(-21, -7.2);
      c.lineTo(-25, 0);
      c.lineTo(-21, 7.2);
      c.lineTo(-25, 15.2);
      c.lineTo(-10, 16.8);
      c.lineTo(5, 15.6);
      c.lineTo(15, 10.5);
    } else if (style === 'trident') {
      c.moveTo(21, -4.0);
      c.lineTo(14, -14.8);
      c.lineTo(-2, -16.6);
      c.lineTo(-24, -16.8);
      c.lineTo(-19, -8.5);
      c.lineTo(-23, 0);
      c.lineTo(-19, 8.5);
      c.lineTo(-24, 16.8);
      c.lineTo(-2, 16.6);
      c.lineTo(14, 14.8);
      c.lineTo(21, 4.0);
      c.lineTo(17, 0);
    } else if (style === 'frost') {
      c.moveTo(23, 0);
      c.lineTo(13, -11.2);
      c.lineTo(0, -14.2);
      c.lineTo(-16, -16.8);
      c.lineTo(-26, -14.6);
      c.lineTo(-20, -6.5);
      c.lineTo(-24, 0);
      c.lineTo(-20, 6.5);
      c.lineTo(-26, 14.6);
      c.lineTo(-16, 16.8);
      c.lineTo(0, 14.2);
      c.lineTo(13, 11.2);
    } else if (style === 'beetle') {
      c.moveTo(20, -5.8);
      c.lineTo(12, -15.4);
      c.lineTo(-8, -16.8);
      c.lineTo(-24, -14.2);
      c.lineTo(-26, -6.2);
      c.lineTo(-23, 0);
      c.lineTo(-26, 6.2);
      c.lineTo(-24, 14.2);
      c.lineTo(-8, 16.8);
      c.lineTo(12, 15.4);
      c.lineTo(20, 5.8);
      c.lineTo(22, 0);
    } else if (style === 'sonic') {
      c.moveTo(22, -2.5);
      c.lineTo(14, -11.8);
      c.lineTo(2, -14.6);
      c.lineTo(-22, -15.2);
      c.lineTo(-25, -8.0);
      c.lineTo(-23, 0);
      c.lineTo(-25, 8.0);
      c.lineTo(-22, 15.2);
      c.lineTo(2, 14.6);
      c.lineTo(14, 11.8);
      c.lineTo(22, 2.5);
      c.lineTo(24, 0);
    } else {
      // Shadow Eclipse X sharp stealth bat-wing cyber chassis
      c.moveTo(21, -3.5);
      c.lineTo(14, -13.5);
      c.lineTo(-2, -16.4);
      c.lineTo(-26, -17.6);
      c.lineTo(-19, -7.2);
      c.lineTo(-25, 0);
      c.lineTo(-19, 7.2);
      c.lineTo(-26, 17.6);
      c.lineTo(-2, 16.4);
      c.lineTo(14, 13.5);
      c.lineTo(21, 3.5);
      c.lineTo(15, 0);
    }
    c.closePath();
  }

  function drawGearElectricHalo(c, x, y, sc, intensity, time, colorA, colorB) {
    c.save();
    c.translate(x, y);
    const bolts = intensity > 0.7 ? 6 : 4;
    for (let i = 0; i < bolts; i++) {
      const a0 = (i / bolts) * Math.PI * 2 + time * 14 + i * 1.1;
      const a1 = a0 + 0.78 + Math.sin(time * 22 + i) * 0.25;
      const r = (27 + Math.sin(time * 31 + i * 2.3) * 5) * sc;
      const pts = [];
      const segs = 4;
      for (let s = 0; s <= segs; s++) {
        const f = s / segs;
        const ang = a0 + (a1 - a0) * f;
        const jit = (s > 0 && s < segs) ? ((Math.sin(time * 55 + i * 7 + s * 13) * 7.5) * sc) : 0;
        pts.push([Math.cos(ang) * (r + jit), Math.sin(ang) * (r + jit)]);
      }
      c.lineCap = 'round';
      c.lineJoin = 'round';
      c.globalAlpha = Math.min(0.95, 0.35 + intensity * 0.65);
      c.strokeStyle = colorA;
      c.lineWidth = (2.8 + intensity * 1.4) * sc;
      c.beginPath();
      pts.forEach((pt, idx) => idx === 0 ? c.moveTo(pt[0], pt[1]) : c.lineTo(pt[0], pt[1]));
      c.stroke();

      c.strokeStyle = colorB;
      c.lineWidth = 1.3 * sc;
      c.stroke();
    }
    c.restore();
  }

  function gnDrawGearCar3D(c, opts) {
    const x = opts.x || 0;
    const y = opts.y || 0;
    const sc = opts.sc || 1;
    const angle = opts.angle || 0;
    const metaS = gcStyleMetaFor(opts.skinId || opts.style || 's0');
    const style = opts.style || metaS.style;
    const col = opts.col || metaS.col;
    const colHi = opts.colHi || metaS.colHi;
    const acc = opts.acc || metaS.acc;
    const trim = opts.trim || metaS.trim;
    const glow = opts.glow || metaS.glow;
    const wheelPhase = opts.wheelPhase || 0;
    const weaponPhase = opts.weaponPhase || 0;
    const chassisRecoil = opts.chassisRecoil || 0;
    const weaponRecoil = opts.weaponRecoil || 0;
    const hitFlash = opts.hitFlash || 0;
    const spinTimer = opts.spinTimer || 0;
    const spinDir = opts.spinDir || 1;
    const dashTimer = opts.dashTimer || 0;
    const dashPower = typeof opts.dashPower === 'number' ? opts.dashPower : 0.78;
    const time = opts.time || 0;
    const drawShadow = opts.shadow !== false;

    // 1) Ground Ambient Occlusion Shadow (offset +5.5px downward for realistic 3D height)
    if (drawShadow) {
      c.save();
      c.translate(x + 2.5 * sc, y + 6.2 * sc);
      c.rotate(angle);
      const aoG = c.createRadialGradient(0, 0, 6 * sc, 0, 0, 35 * sc);
      aoG.addColorStop(0, 'rgba(0, 0, 0, 0.56)');
      aoG.addColorStop(0.65, 'rgba(0, 0, 0, 0.25)');
      aoG.addColorStop(1, 'rgba(0, 0, 0, 0)');
      c.fillStyle = aoG;
      c.beginPath();
      c.ellipse(2 * sc, 0, 35 * sc, 23 * sc, 0, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }

    // 2) DUAL REAR TURBO JET EFFECTS (2 glowing thruster plumes matching the car's skin color!)
    if (dashTimer > 0) {
      c.save();
      c.translate(x, y - 1.2 * sc);
      c.rotate(angle);
      const pwrBoost = Math.max(0.45, Math.min(1.15, dashPower));
      const fade = Math.max(0, Math.min(1, dashTimer / 0.52));
      const nozzleX = -22.5 * sc;
      const nozzlesY = [-8.6, 8.6];

      for (let ti = 0; ti < nozzlesY.length; ti++) {
        const fy = nozzlesY[ti] * sc;
        const flicker = Math.sin(time * 62 + ti * 2.4) * 5.5 * sc;
        const outerLen = (24 + pwrBoost * 28) * sc * (0.55 + fade * 0.45) + flicker;
        const innerLen = outerLen * 0.62;
        const spread = (4.6 + pwrBoost * 2.2) * sc;

        // Soft glowing thruster halo around each rear nozzle in skin color
        c.save();
        c.globalAlpha = 0.58 * fade;
        const haloG = c.createRadialGradient(nozzleX - 3 * sc, fy, 1 * sc, nozzleX - 5 * sc, fy, 15 * sc);
        haloG.addColorStop(0, glow);
        haloG.addColorStop(0.5, colHi);
        haloG.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = haloG;
        c.beginPath();
        c.arc(nozzleX - 4 * sc, fy, 15 * sc, 0, Math.PI * 2);
        c.fill();
        c.restore();

        // Outer wide skin-colored turbo plume
        c.save();
        c.globalAlpha = 0.92 * fade;
        const og = c.createLinearGradient(nozzleX, fy, nozzleX - outerLen, fy);
        og.addColorStop(0, colHi);
        og.addColorStop(0.32, glow);
        og.addColorStop(0.74, col);
        og.addColorStop(1, 'rgba(0, 0, 0, 0)');
        c.fillStyle = og;
        c.beginPath();
        c.moveTo(nozzleX, fy - spread);
        c.quadraticCurveTo(nozzleX - outerLen * 0.45, fy - spread * 0.72, nozzleX - outerLen, fy);
        c.quadraticCurveTo(nozzleX - outerLen * 0.45, fy + spread * 0.72, nozzleX, fy + spread);
        c.closePath();
        c.fill();

        // Inner incandescent white-hot plasma jet core
        const ig = c.createLinearGradient(nozzleX, fy, nozzleX - innerLen, fy);
        ig.addColorStop(0, '#ffffff');
        ig.addColorStop(0.55, colHi);
        ig.addColorStop(1, 'rgba(255, 255, 255, 0)');
        c.fillStyle = ig;
        c.beginPath();
        c.moveTo(nozzleX, fy - spread * 0.48);
        c.quadraticCurveTo(nozzleX - innerLen * 0.5, fy - spread * 0.25, nozzleX - innerLen, fy);
        c.quadraticCurveTo(nozzleX - innerLen * 0.5, fy + spread * 0.25, nozzleX, fy + spread * 0.48);
        c.closePath();
        c.fill();

        // Twin Mach shock-diamond rings along each turbo stream
        c.strokeStyle = '#ffffff';
        c.globalAlpha = 0.55 * fade;
        c.lineWidth = 1.2 * sc;
        for (const frac of [0.26, 0.52]) {
          const rx = nozzleX - outerLen * frac;
          const ry = spread * (0.68 - frac * 0.65);
          c.beginPath();
          c.ellipse(rx, fy, 1.6 * sc, Math.max(1.2, ry), 0, 0, Math.PI * 2);
          c.stroke();
        }
        c.restore();
      }
      c.restore();
    }

    // 3) Active SPIN! 360° Swirling Energy Ring + Crackling Lightning!
    if (spinTimer > 0) {
      c.save();
      c.translate(x, y);
      c.rotate(time * spinDir * 24);
      c.strokeStyle = glow;
      c.lineWidth = 4.2 * sc;
      c.beginPath(); c.arc(0, 0, 36 * sc, 0.12, Math.PI * 1.48); c.stroke();
      c.strokeStyle = '#fef08a';
      c.lineWidth = 2.4 * sc;
      c.beginPath(); c.arc(0, 0, 30 * sc, Math.PI * 1.05, Math.PI * 2.25); c.stroke();
      c.restore();
      drawGearElectricHalo(c, x, y, sc * 1.1, 0.92, time, glow, '#ffffff');
    }

    // 4) LAYER 0: Grounded 3D Steel Axles & 4 Distinct Rotating Mechanical Wheels
    c.save();
    c.translate(x, y + 1.4 * sc);
    c.scale(sc, sc);
    c.rotate(angle);
    c.translate(-chassisRecoil, 0);

    c.strokeStyle = '#475569';
    c.lineWidth = 3.2;
    c.beginPath();
    c.moveTo(10, -16); c.lineTo(10, 16);
    c.moveTo(-12, -16.8); c.lineTo(-12, 16.8);
    c.stroke();

    drawGearWheel3D(c, 10, -16.2, 13.4, 6.4, wheelPhase, style, -1);
    drawGearWheel3D(c, 10,  16.2, 13.4, 6.4, wheelPhase, style,  1);
    drawGearWheel3D(c, -12, -16.8, 14.2, 6.8, wheelPhase, style, -1);
    drawGearWheel3D(c, -12,  16.8, 14.2, 6.8, wheelPhase, style,  1);
    c.restore();

    // 5) LAYER 1: 3D Molded Lower Chassis Side-Wall Extrusion (+3.2px vertical thickness!)
    c.save();
    c.translate(x, y + 3.2 * sc);
    c.scale(sc, sc);
    c.rotate(angle);
    c.translate(-chassisRecoil, 0);
    traceGearChassisByStyle(c, style);
    c.fillStyle = '#090d16';
    c.fill();
    c.strokeStyle = '#02040a';
    c.lineWidth = 2.0;
    c.stroke();
    c.restore();

    // 6) LAYER 2: Main 3D Beveled Chassis Armor + ANIMATED Mechanical Front Weapon!
    c.save();
    c.translate(x, y - 1.8 * sc);
    c.scale(sc, sc);
    c.rotate(angle);
    c.translate(-chassisRecoil, 0);

    const wepAct = Math.sin(weaponPhase);
    const wepAct2 = (wepAct + 1) * 0.5; // 0..1 smooth mechanical cycle

    /* ---------- ANIMATED FRONT MECHANICAL WEAPON PER GEAR STYLE ---------- */
    c.save();
    c.translate(-weaponRecoil, 0);

    if (style === 'lance') {
      // BLUE VOLT LANCE: Piston-thrusting chrome/gold ramming lance + flaring armored cheek shields!
      const thrust = (dashTimer > 0 || spinTimer > 0) ? (3.5 + wepAct2 * 6.5) : (wepAct2 * 5.2);
      const shieldFlare = wepAct2 * 1.4;

      // Piston rod connecting chassis to lance
      c.fillStyle = '#64748b';
      c.fillRect(12, -2.0, 6 + thrust, 4.0);

      // Moving chrome-and-gold lance blade
      c.save();
      c.translate(thrust, 0);
      c.fillStyle = 'rgba(0,0,0,0.38)';
      c.beginPath(); c.moveTo(15, -2.5); c.lineTo(42, 2.2); c.lineTo(15, 5.2); c.closePath(); c.fill();

      const lTop = c.createLinearGradient(15, -4, 42, 0);
      lTop.addColorStop(0, '#cbd5e1'); lTop.addColorStop(0.5, '#ffffff'); lTop.addColorStop(1, '#e2e8f0');
      c.fillStyle = lTop;
      c.beginPath(); c.moveTo(15, -3.6); c.lineTo(31, -2.5); c.lineTo(42, 0); c.lineTo(15, 0); c.closePath(); c.fill();

      const lBot = c.createLinearGradient(15, 0, 42, 4);
      lBot.addColorStop(0, '#64748b'); lBot.addColorStop(0.55, '#94a3b8'); lBot.addColorStop(1, '#475569');
      c.fillStyle = lBot;
      c.beginPath(); c.moveTo(15, 0); c.lineTo(42, 0); c.lineTo(31, 2.5); c.lineTo(15, 3.6); c.closePath(); c.fill();

      c.strokeStyle = '#0f172a'; c.lineWidth = 1.4;
      c.beginPath(); c.moveTo(15, -3.6); c.lineTo(31, -2.5); c.lineTo(42, 0); c.lineTo(31, 2.5); c.lineTo(15, 3.6); c.closePath(); c.stroke();

      c.fillStyle = '#facc15';
      c.beginPath(); c.moveTo(15, -1.4); c.lineTo(30, -0.8); c.lineTo(35, 0); c.lineTo(30, 0.8); c.lineTo(15, 1.4); c.closePath(); c.fill();
      c.restore();

      // White/red/gold armored cheek shields with subtle mechanical flare
      for (const sy of [-1, 1]) {
        c.save();
        c.translate(0, sy * shieldFlare * 0.6);
        const shG = c.createLinearGradient(10, sy * 5, 25, sy * 15);
        shG.addColorStop(0, '#ffffff'); shG.addColorStop(0.55, '#cbd5e1'); shG.addColorStop(1, '#64748b');
        c.fillStyle = shG; c.strokeStyle = '#0f172a'; c.lineWidth = 1.4;
        c.beginPath();
        c.moveTo(13, sy * 4.8); c.lineTo(25.5, sy * 7.8); c.lineTo(20.5, sy * 14.6); c.lineTo(10, sy * 12.2);
        c.closePath(); c.fill(); c.stroke();
        c.fillStyle = '#dc2626';
        c.beginPath(); c.moveTo(14.5, sy * 7.2); c.lineTo(21.5, sy * 9.0); c.lineTo(18.5, sy * 12.4); c.lineTo(13.5, sy * 10.6); c.closePath(); c.fill();
        c.fillStyle = '#10b981';
        c.beginPath(); c.arc(17.5, sy * 9.6, 1.5, 0, Math.PI * 2); c.fill();
        c.restore();
      }
    } else if (style === 'jaw') {
      // RED CRIMSON JAW: Actively CHOMPING serrated steel jaws + gold lower plow blades!
      const chompAng = (0.04 + wepAct2 * 0.24) * ((dashTimer > 0 || spinTimer > 0) ? 1.25 : 1.0);
      for (const sy of [-1, 1]) {
        // Beveled gold lower plow blade
        const plG = c.createLinearGradient(9, sy * 11, 24, sy * 18);
        plG.addColorStop(0, '#fef08a'); plG.addColorStop(0.5, '#eab308'); plG.addColorStop(1, '#854d0e');
        c.fillStyle = plG; c.strokeStyle = '#0f172a'; c.lineWidth = 1.3;
        c.beginPath();
        c.moveTo(11, sy * 10.6); c.lineTo(24.5, sy * 13.4); c.lineTo(18.5, sy * 17.6); c.lineTo(8, sy * 14.6);
        c.closePath(); c.fill(); c.stroke();

        // Articulated chomping serrated jaw pivoting from (14, sy*5.5)
        c.save();
        c.translate(14, sy * 5.2);
        c.rotate(sy * chompAng);
        const jg = c.createLinearGradient(0, -sy * 3, 21, sy * 5);
        jg.addColorStop(0, '#f8fafc'); jg.addColorStop(0.5, '#94a3b8'); jg.addColorStop(1, '#334155');
        c.fillStyle = jg; c.strokeStyle = '#0f172a'; c.lineWidth = 1.4;
        c.beginPath();
        c.moveTo(0, -sy * 2.5);
        c.lineTo(21, -sy * 0.5);
        c.lineTo(18, sy * 3.8);
        c.lineTo(14.5, sy * 1.4);
        c.lineTo(12, sy * 4.6);
        c.lineTo(8.5, sy * 2.0);
        c.lineTo(5.5, sy * 5.0);
        c.lineTo(0, sy * 4.2);
        c.closePath(); c.fill(); c.stroke();
        // Golden brow fang accent on jaw hinge
        c.fillStyle = '#facc15';
        c.beginPath(); c.moveTo(0, -sy * 1.8); c.lineTo(7.5, sy * 0.6); c.lineTo(2, sy * 2.4); c.closePath(); c.fill();
        c.restore();
      }
    } else if (style === 'saw') {
      // GREEN VIPER SAW: Twin spinning circular buzzsaw discs + central snapping mechanical pincer!
      const sawSpin = weaponPhase * 2.2;
      const pinchAng = 0.06 + wepAct2 * 0.28;

      // Central black snapping mechanical pincer claw
      for (const sy of [-1, 1]) {
        c.save();
        c.translate(17, sy * 2.4);
        c.rotate(sy * pinchAng);
        c.fillStyle = '#1e293b'; c.strokeStyle = '#020617'; c.lineWidth = 1.3;
        c.beginPath();
        c.moveTo(0, -sy * 1.8);
        c.lineTo(18, -sy * 0.6);
        c.lineTo(15, sy * 3.0);
        c.lineTo(0, sy * 2.8);
        c.closePath(); c.fill(); c.stroke();
        c.restore();
      }

      // Twin spinning metallic buzzsaw discs mounted at front left & right corners!
      for (const sy of [-1, 1]) {
        c.save();
        c.translate(16.5, sy * 12.6);
        c.rotate(sy * sawSpin);
        c.fillStyle = '#e2e8f0'; c.strokeStyle = '#0f172a'; c.lineWidth = 1.25;
        c.beginPath();
        const teeth = 8;
        for (let t = 0; t < teeth; t++) {
          const a0 = (t / teeth) * Math.PI * 2;
          const a1 = a0 + (Math.PI / teeth) * 0.9;
          const a2 = a0 + (Math.PI * 2 / teeth) * 0.85;
          if (t === 0) c.moveTo(Math.cos(a0) * 9.8, Math.sin(a0) * 9.8);
          else c.lineTo(Math.cos(a0) * 9.8, Math.sin(a0) * 9.8);
          c.lineTo(Math.cos(a1) * 6.4, Math.sin(a1) * 6.4);
          c.lineTo(Math.cos(a2) * 7.2, Math.sin(a2) * 7.2);
        }
        c.closePath(); c.fill(); c.stroke();
        // Golden saw crown hub
        c.fillStyle = '#facc15';
        c.beginPath(); c.arc(0, 0, 3.8, 0, Math.PI * 2); c.fill(); c.stroke();
        c.restore();
      }
    } else if (style === 'drill') {
      // PURPLE NOVA DRILL: Rotating spiral drill horn with animated scrolling corkscrew flutes!
      const drillThrust = (dashTimer > 0 || spinTimer > 0) ? (2.5 + wepAct2 * 3.8) : (wepAct2 * 2.0);
      c.save();
      c.translate(drillThrust, 0);

      // Drill cone shadow
      c.fillStyle = 'rgba(0,0,0,0.40)';
      c.beginPath(); c.moveTo(15, -5.5); c.lineTo(44, 2.2); c.lineTo(15, 7.2); c.closePath(); c.fill();

      // Metallic spiral drill cone
      const traceCone = () => {
        c.beginPath();
        c.moveTo(15, -6.2);
        c.lineTo(44, 0);
        c.lineTo(15, 6.2);
        c.closePath();
      };
      traceCone();
      const dg = c.createLinearGradient(15, -6.2, 15, 6.2);
      dg.addColorStop(0, '#94a3b8');
      dg.addColorStop(0.32, '#ffffff');
      dg.addColorStop(0.62, '#cbd5e1');
      dg.addColorStop(1, '#475569');
      c.fillStyle = dg;
      c.fill();

      // Animated scrolling helical spiral grooves!
      c.save();
      traceCone();
      c.clip();
      const fluteStep = 6.2;
      const fluteOff = ((weaponPhase * 5.2) % fluteStep + fluteStep) % fluteStep;
      for (let fx = 10 + fluteOff; fx < 46; fx += fluteStep) {
        c.strokeStyle = '#334155';
        c.lineWidth = 2.0;
        c.beginPath();
        c.moveTo(fx - 3, -7);
        c.lineTo(fx + 3.5, 7);
        c.stroke();
        c.strokeStyle = 'rgba(255,255,255,0.75)';
        c.lineWidth = 1.1;
        c.beginPath();
        c.moveTo(fx - 1.5, -7);
        c.lineTo(fx + 5.0, 7);
        c.stroke();
      }
      c.restore();

      traceCone();
      c.strokeStyle = '#0f172a'; c.lineWidth = 1.4; c.stroke();

      // Drill mounting collar
      c.fillStyle = '#18181b';
      c.beginPath(); c.roundRect(13, -7.2, 4.2, 14.4, 1.5); c.fill(); c.stroke();
      c.restore();
    } else if (style === 'solar') {
      const fangPush = (dashTimer > 0 || spinTimer > 0) ? (3.2 + wepAct2 * 5.8) : (wepAct2 * 4.4);
      const flare = wepAct2 * 1.5;
      c.save();
      c.translate(fangPush, 0);
      const sg = c.createLinearGradient(14, -3.5, 41, 3.5);
      sg.addColorStop(0, '#cbd5e1'); sg.addColorStop(0.5, '#ffffff'); sg.addColorStop(1, '#94a3b8');
      c.fillStyle = sg; c.strokeStyle = '#0f172a'; c.lineWidth = 1.35;
      c.beginPath(); c.moveTo(15, -3.2); c.lineTo(41, 0); c.lineTo(15, 3.2); c.closePath(); c.fill(); c.stroke();
      c.restore();
      for (const sy of [-1, 1]) {
        c.save();
        c.translate(fangPush * 0.45, sy * flare * 0.55);
        const fg = c.createLinearGradient(12, sy * 4, 31, sy * 12);
        fg.addColorStop(0, '#fef08a'); fg.addColorStop(0.5, '#eab308'); fg.addColorStop(1, '#854d0e');
        c.fillStyle = fg; c.strokeStyle = '#0f172a'; c.lineWidth = 1.35;
        c.beginPath();
        c.moveTo(13, sy * 4.2); c.lineTo(31, sy * 6.8); c.lineTo(22, sy * 13.6); c.lineTo(11, sy * 11.4);
        c.closePath(); c.fill(); c.stroke();
        c.restore();
      }
    } else if (style === 'trident') {
      const triPush = (dashTimer > 0 || spinTimer > 0) ? (3.5 + wepAct2 * 6.2) : (wepAct2 * 4.8);
      c.save();
      c.translate(triPush, 0);
      c.fillStyle = '#e2e8f0'; c.strokeStyle = '#0f172a'; c.lineWidth = 1.35;
      c.beginPath(); c.moveTo(14, -2.8); c.lineTo(42, 0); c.lineTo(14, 2.8); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#f97316';
      c.beginPath(); c.moveTo(16, -1.2); c.lineTo(32, 0); c.lineTo(16, 1.2); c.closePath(); c.fill();
      c.restore();
      for (const sy of [-1, 1]) {
        c.save();
        c.translate(15, sy * 6.2);
        c.rotate(sy * (0.06 + wepAct2 * 0.16));
        const tg = c.createLinearGradient(0, 0, 22, sy * 5);
        tg.addColorStop(0, '#fdba74'); tg.addColorStop(0.55, '#f97316'); tg.addColorStop(1, '#9a3412');
        c.fillStyle = tg; c.strokeStyle = '#0f172a'; c.lineWidth = 1.3;
        c.beginPath();
        c.moveTo(0, -sy * 2.2); c.lineTo(21, -sy * 1.4); c.lineTo(15, sy * 3.8); c.lineTo(0, sy * 3.0);
        c.closePath(); c.fill(); c.stroke();
        c.restore();
      }
    } else if (style === 'frost') {
      const frPush = (dashTimer > 0 || spinTimer > 0) ? (3.0 + wepAct2 * 5.6) : (wepAct2 * 4.2);
      c.save();
      c.translate(frPush, 0);
      const cg = c.createLinearGradient(15, -3, 41, 3);
      cg.addColorStop(0, '#e9d5ff'); cg.addColorStop(0.5, '#c084fc'); cg.addColorStop(1, '#7e22ce');
      c.fillStyle = cg; c.strokeStyle = '#1e1b4b'; c.lineWidth = 1.35;
      c.beginPath(); c.moveTo(15, -3.0); c.lineTo(41, 0); c.lineTo(15, 3.0); c.closePath(); c.fill(); c.stroke();
      c.restore();
      for (const sy of [-1, 1]) {
        c.save();
        c.translate(0, sy * wepAct2 * 1.6);
        c.fillStyle = '#e2e8f0'; c.strokeStyle = '#0f172a'; c.lineWidth = 1.35;
        c.beginPath();
        c.moveTo(12, sy * 4.0); c.lineTo(28, sy * 9.5); c.lineTo(19, sy * 15.2); c.lineTo(9, sy * 11.2);
        c.closePath(); c.fill(); c.stroke();
        c.fillStyle = '#9333ea';
        c.beginPath(); c.moveTo(14, sy * 6.4); c.lineTo(23, sy * 9.8); c.lineTo(18, sy * 12.6); c.closePath(); c.fill();
        c.restore();
      }
    } else if (style === 'beetle') {
      const clampAng = (0.04 + wepAct2 * 0.28) * ((dashTimer > 0 || spinTimer > 0) ? 1.2 : 1.0);
      c.fillStyle = '#eab308'; c.strokeStyle = '#0f172a'; c.lineWidth = 1.3;
      c.beginPath(); c.moveTo(16, -2.4); c.lineTo(34, 0); c.lineTo(16, 2.4); c.closePath(); c.fill(); c.stroke();
      for (const sy of [-1, 1]) {
        c.save();
        c.translate(14, sy * 7.4);
        c.rotate(-sy * clampAng);
        const bg = c.createLinearGradient(0, -sy * 3, 24, sy * 4);
        bg.addColorStop(0, '#d6d3d1'); bg.addColorStop(0.5, '#78716c'); bg.addColorStop(1, '#292524');
        c.fillStyle = bg; c.strokeStyle = '#0c0a09'; c.lineWidth = 1.45;
        c.beginPath();
        c.moveTo(0, -sy * 2.4);
        c.quadraticCurveTo(15, sy * 5.2, 24, -sy * 1.4);
        c.quadraticCurveTo(13, sy * 1.0, 0, sy * 3.0);
        c.closePath(); c.fill(); c.stroke();
        c.restore();
      }
    } else if (style === 'sonic') {
      const sonPush = (dashTimer > 0 || spinTimer > 0) ? (3.2 + wepAct2 * 5.4) : (wepAct2 * 3.6);
      c.fillStyle = '#0f172a'; c.strokeStyle = '#22d3ee'; c.lineWidth = 1.1;
      c.beginPath(); c.roundRect(14, -12.5, 6.5, 25, 2); c.fill(); c.stroke();
      c.save();
      c.translate(sonPush, 0);
      const sg = c.createLinearGradient(16, -4.5, 42, 4.5);
      sg.addColorStop(0, '#cbd5e1'); sg.addColorStop(0.45, '#ffffff'); sg.addColorStop(1, '#475569');
      c.fillStyle = sg; c.strokeStyle = '#0f172a'; c.lineWidth = 1.4;
      c.beginPath(); c.moveTo(16, -4.6); c.lineTo(42, 0); c.lineTo(16, 4.6); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#22d3ee';
      c.beginPath(); c.moveTo(18, -1.6); c.lineTo(35, 0); c.lineTo(18, 1.6); c.closePath(); c.fill();
      c.restore();
    } else {
      // BLACK ECLIPSE FANG: Twin slashing curved obsidian-and-crimson scissor blades!
      const slashAng = (0.04 + wepAct2 * 0.30) * ((dashTimer > 0 || spinTimer > 0) ? 1.2 : 1.0);
      for (const sy of [-1, 1]) {
        c.save();
        c.translate(15, sy * 6.5);
        c.rotate(sy * slashAng);
        const bg = c.createLinearGradient(0, 0, 25, sy * 6);
        bg.addColorStop(0, '#334155'); bg.addColorStop(0.5, '#0f172a'); bg.addColorStop(1, '#ef4444');
        c.fillStyle = bg; c.strokeStyle = '#020617'; c.lineWidth = 1.4;
        c.beginPath();
        c.moveTo(0, -sy * 2.2);
        c.quadraticCurveTo(15, -sy * 4.5, 25, -sy * 0.4);
        c.quadraticCurveTo(14, sy * 2.8, 0, sy * 3.8);
        c.closePath(); c.fill(); c.stroke();
        // Glowing crimson inner cutting edge
        c.strokeStyle = '#fb7185'; c.lineWidth = 1.5;
        c.beginPath(); c.moveTo(2, -sy * 1.4); c.quadraticCurveTo(14, -sy * 3.4, 23, -sy * 0.6); c.stroke();
        c.restore();
      }
    }
    c.restore(); // end animated front weapon

    /* ---------- DUAL METALLIC REAR TURBO EXHAUST NOZZLES ---------- */
    for (const ny of [-8.6, 8.6]) {
      c.fillStyle = '#1e293b';
      c.strokeStyle = '#020617';
      c.lineWidth = 1.25;
      c.beginPath();
      c.roundRect(-24.8, ny - 3.3, 6.4, 6.6, 1.6);
      c.fill();
      c.stroke();
      c.fillStyle = dashTimer > 0 ? glow : '#475569';
      c.fillRect(-25.4, ny - 2.0, 2.2, 4.0);
    }

    /* ---------- 3D SCULPTED CHASSIS ARMOR (NEVER TURNS WHITE ON HIT!) ---------- */
    traceGearChassisByStyle(c, style);
    const bodyG = c.createLinearGradient(-22, -16, 18, 16);
    bodyG.addColorStop(0, acc);
    bodyG.addColorStop(0.28, col);
    bodyG.addColorStop(0.49, colHi);
    bodyG.addColorStop(0.64, col);
    bodyG.addColorStop(1, acc);
    c.fillStyle = bodyG;
    c.fill();
    c.strokeStyle = '#090d16';
    c.lineWidth = 1.85;
    c.stroke();

    // Angled 3D top/bottom armor facets & style-specific livery details!
    for (const sy of [-1, 1]) {
      c.fillStyle = sy < 0 ? 'rgba(255,255,255,0.18)' : 'rgba(0,0,0,0.24)';
      c.beginPath();
      c.moveTo(15, sy * 4); c.lineTo(11, sy * 12.6); c.lineTo(-22, sy * 14.6); c.lineTo(-14, sy * 5.8);
      c.closePath(); c.fill();
    }

    if (style === 'lance') {
      // Gold lightning wing streaks + white swept rear wing tips
      for (const sy of [-1, 1]) {
        c.fillStyle = '#facc15';
        c.beginPath();
        c.moveTo(9, sy * 7.4); c.lineTo(-14, sy * 12.2); c.lineTo(-20, sy * 10.0); c.lineTo(4, sy * 5.4);
        c.closePath(); c.fill();
        c.fillStyle = '#f8fafc';
        c.beginPath();
        c.moveTo(-6, sy * 12.6); c.lineTo(-24, sy * 16.0); c.lineTo(-18, sy * 12.2);
        c.closePath(); c.fill();
      }
    } else if (style === 'jaw') {
      // Crisp white racing shark-gill fangs
      for (const sy of [-1, 1]) {
        c.fillStyle = '#f8fafc';
        c.beginPath();
        c.moveTo(13, sy * 4.2); c.lineTo(-3, sy * 11.4); c.lineTo(-8, sy * 9.8); c.lineTo(8, sy * 2.4);
        c.closePath(); c.fill();
      }
    } else if (style === 'saw') {
      // Orange & yellow serrated reptile dorsal ridge spikes along carapace flanks!
      for (const sy of [-1, 1]) {
        c.fillStyle = '#f97316';
        c.strokeStyle = '#7c2d12';
        c.lineWidth = 0.8;
        for (let k = 0; k < 4; k++) {
          const sx = 6 - k * 6.8;
          c.beginPath();
          c.moveTo(sx + 2.5, sy * 7.0);
          c.lineTo(sx - 1.5, sy * 13.8);
          c.lineTo(sx - 3.2, sy * 8.0);
          c.closePath(); c.fill(); c.stroke();
        }
        // Yellow rear tail horn
        c.fillStyle = '#facc15';
        c.beginPath(); c.moveTo(-16, sy * 11); c.lineTo(-26, sy * 16.2); c.lineTo(-19, sy * 14.5); c.closePath(); c.fill();
      }
    } else if (style === 'drill') {
      // Bold magenta angular side wings + golden V nose crest!
      for (const sy of [-1, 1]) {
        c.fillStyle = '#db2777';
        c.beginPath();
        c.moveTo(11, sy * 6.5); c.lineTo(-4, sy * 14.2); c.lineTo(-16, sy * 14.6); c.lineTo(-2, sy * 7.0);
        c.closePath(); c.fill();
      }
      c.fillStyle = '#facc15';
      c.beginPath(); c.moveTo(20, 0); c.lineTo(7, -8.0); c.lineTo(11, 0); c.lineTo(7, 8.0); c.closePath(); c.fill();
    } else if (style === 'solar') {
      for (const sy of [-1, 1]) {
        c.fillStyle = '#1e293b';
        c.beginPath();
        c.moveTo(12, sy * 5.2); c.lineTo(-14, sy * 13.8); c.lineTo(-19, sy * 11.4); c.lineTo(6, sy * 3.8);
        c.closePath(); c.fill();
        c.fillStyle = '#fffbeb';
        c.beginPath(); c.moveTo(-12, sy * 12.6); c.lineTo(-24, sy * 14.8); c.lineTo(-18, sy * 10.6); c.closePath(); c.fill();
      }
    } else if (style === 'trident') {
      c.fillStyle = '#111827';
      c.beginPath();
      c.moveTo(15, -6.5); c.lineTo(5, -10.5); c.lineTo(8, -2.5); c.lineTo(13, 0);
      c.lineTo(8, 2.5); c.lineTo(5, 10.5); c.lineTo(15, 6.5); c.lineTo(11, 0);
      c.closePath(); c.fill();
      for (const sy of [-1, 1]) {
        c.fillStyle = '#2563eb';
        c.fillRect(-16, sy * 11.2 - 1.5, 14, 3.0);
      }
    } else if (style === 'frost') {
      for (const sy of [-1, 1]) {
        c.fillStyle = '#9333ea';
        c.beginPath();
        c.moveTo(10, sy * 6.5); c.lineTo(-18, sy * 14.2); c.lineTo(-23, sy * 11.6); c.lineTo(4, sy * 4.8);
        c.closePath(); c.fill();
      }
      c.fillStyle = '#eab308';
      c.beginPath(); c.moveTo(19, 0); c.lineTo(11, -5.0); c.lineTo(8, 0); c.lineTo(11, 5.0); c.closePath(); c.fill();
    } else if (style === 'beetle') {
      c.strokeStyle = '#eab308'; c.lineWidth = 1.6;
      for (const sy of [-1, 1]) {
        c.beginPath(); c.moveTo(11, sy * 5.0); c.lineTo(-15, sy * 12.6); c.lineTo(-22, sy * 9.5); c.stroke();
      }
      c.fillStyle = '#d97706';
      c.fillRect(-20, -2.2, 6, 4.4);
    } else if (style === 'sonic') {
      for (const sy of [-1, 1]) {
        c.fillStyle = '#f8fafc';
        c.fillRect(-18, sy * 9.0 - 1.4, 26, 2.8);
        c.fillStyle = '#facc15';
        c.fillRect(-18, sy * 12.0 - 1.1, 20, 2.2);
      }
    } else {
      // Shadow Eclipse X glowing crimson cyber circuit lines + gold rear accents
      for (const sy of [-1, 1]) {
        c.fillStyle = '#ef4444';
        c.beginPath();
        c.moveTo(11, sy * 6.0); c.lineTo(-15, sy * 13.4); c.lineTo(-21, sy * 11.4); c.lineTo(6, sy * 4.4);
        c.closePath(); c.fill();
        c.fillStyle = '#facc15';
        c.fillRect(-16, sy * 7.2 - 1.2, 8, 2.4);
      }
    }
    c.restore(); // end Layer 2

    // 7) LAYER 3: Raised 3D Upper Canopy, Spinning Turbine Core & Elevated Tail Wings (-4.2px!)
    c.save();
    c.translate(x, y - 4.2 * sc);
    c.scale(sc, sc);
    c.rotate(angle);
    c.translate(-chassisRecoil, 0);

    // Recessed dark mechanical engine bay
    c.fillStyle = '#090d16';
    c.strokeStyle = 'rgba(255,255,255,0.28)';
    c.lineWidth = 1.2;
    c.beginPath();
    c.roundRect(-13.5, -6.2, 16.5, 12.4, 3.0);
    c.fill();
    c.stroke();

    // Spinning turbine core
    c.save();
    c.translate(-5.2, 0);
    c.rotate(wheelPhase * 1.7);
    c.strokeStyle = glow;
    c.lineWidth = 2.0;
    c.beginPath();
    c.moveTo(-4.0, 0); c.lineTo(4.0, 0);
    c.moveTo(0, -4.0); c.lineTo(0, 4.0);
    c.stroke();
    c.fillStyle = '#fef08a';
    c.beginPath(); c.arc(0, 0, 2.0, 0, Math.PI * 2); c.fill();
    c.restore();

    // Style-specific 3D upper canopy / knight visor / triple spoiler
    if (style === 'lance') {
      // White knight-visor helmet crest with slatted grille & crimson optics!
      const crG = c.createLinearGradient(1, -7, 20, 7);
      crG.addColorStop(0, '#ffffff'); crG.addColorStop(0.55, '#e2e8f0'); crG.addColorStop(1, '#94a3b8');
      c.fillStyle = crG; c.strokeStyle = '#0f172a'; c.lineWidth = 1.15;
      c.beginPath(); c.moveTo(20, 0); c.lineTo(5, -7.0); c.lineTo(1.5, 0); c.lineTo(5, 7.0); c.closePath();
      c.fill(); c.stroke();
      // Visor grille slits
      c.strokeStyle = '#1e293b'; c.lineWidth = 1.1;
      for (const gx of [11, 14]) {
        c.beginPath(); c.moveTo(gx, -2.2); c.lineTo(gx, 2.2); c.stroke();
      }
      // Red visor eyes
      c.fillStyle = '#ef4444';
      c.beginPath(); c.moveTo(10.5, -1.5); c.lineTo(6, -4.5); c.lineTo(5.2, -1.4); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(10.5,  1.5); c.lineTo(6,  4.5); c.lineTo(5.2,  1.4); c.closePath(); c.fill();
    } else if (style === 'jaw') {
      // Cyan optical visor + elevated 3D triple-fin rear tail wing with yellow/red stripes!
      c.fillStyle = '#38bdf8'; c.strokeStyle = '#0f172a'; c.lineWidth = 1.0;
      c.beginPath(); c.moveTo(15, 0); c.lineTo(7.5, -5.6); c.lineTo(9.5, 0); c.lineTo(7.5, 5.6); c.closePath();
      c.fill(); c.stroke();

      c.fillStyle = 'rgba(0,0,0,0.45)';
      c.beginPath(); c.roundRect(-25, -16, 7, 34, 2); c.fill();
      const spG = c.createLinearGradient(-27, -17, -20, 17);
      spG.addColorStop(0, '#fca5a5'); spG.addColorStop(0.35, col); spG.addColorStop(1, acc);
      c.fillStyle = spG; c.strokeStyle = '#180606'; c.lineWidth = 1.3;
      c.beginPath(); c.roundRect(-27, -17.4, 6.8, 34.8, 2.2); c.fill(); c.stroke();
      c.fillStyle = '#facc15';
      c.fillRect(-25.4, -13.6, 3.6, 5.5);
      c.fillRect(-25.4, 8.1, 3.6, 5.5);
    } else if (style === 'saw') {
      // Armored emerald dino ridge hood
      const dnG = c.createLinearGradient(0, -6, 17, 6);
      dnG.addColorStop(0, '#4ade80'); dnG.addColorStop(0.55, '#15803d'); dnG.addColorStop(1, '#064e3b');
      c.fillStyle = dnG; c.strokeStyle = '#052e16'; c.lineWidth = 1.1;
      c.beginPath(); c.moveTo(18, 0); c.lineTo(5, -6.5); c.lineTo(3, 0); c.lineTo(5, 6.5); c.closePath();
      c.fill(); c.stroke();
      c.fillStyle = '#facc15';
      c.beginPath(); c.arc(9.5, -2.5, 1.3, 0, Math.PI * 2); c.arc(9.5, 2.5, 1.3, 0, Math.PI * 2); c.fill();
    } else if (style === 'drill') {
      // Metallic silver rear cockpit + cyan stealth canopy slit
      c.fillStyle = '#e2e8f0'; c.strokeStyle = '#1e293b'; c.lineWidth = 1.1;
      c.beginPath(); c.roundRect(-22, -7.5, 7.5, 15, 2.2); c.fill(); c.stroke();
      c.fillStyle = '#38bdf8';
      c.beginPath(); c.moveTo(15, 0); c.lineTo(6.5, -4.6); c.lineTo(8.5, 0); c.lineTo(6.5, 4.6); c.closePath(); c.fill();
    } else if (style === 'solar') {
      const slG = c.createLinearGradient(2, -6, 20, 6);
      slG.addColorStop(0, '#fef08a'); slG.addColorStop(0.55, '#eab308'); slG.addColorStop(1, '#a16207');
      c.fillStyle = slG; c.strokeStyle = '#1c1917'; c.lineWidth = 1.15;
      c.beginPath(); c.moveTo(20, 0); c.lineTo(5, -6.4); c.lineTo(2, 0); c.lineTo(5, 6.4); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#ef4444';
      c.beginPath(); c.arc(10.5, -2.2, 1.3, 0, Math.PI * 2); c.arc(10.5, 2.2, 1.3, 0, Math.PI * 2); c.fill();
    } else if (style === 'trident') {
      const trG = c.createLinearGradient(0, -6, 18, 6);
      trG.addColorStop(0, '#fdba74'); trG.addColorStop(0.55, '#ea580c'); trG.addColorStop(1, '#7c2d12');
      c.fillStyle = trG; c.strokeStyle = '#1c1917'; c.lineWidth = 1.1;
      c.beginPath(); c.moveTo(18, 0); c.lineTo(6, -6.5); c.lineTo(3, 0); c.lineTo(6, 6.5); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#38bdf8';
      c.beginPath(); c.moveTo(14, 0); c.lineTo(7, -3.8); c.lineTo(8.5, 0); c.lineTo(7, 3.8); c.closePath(); c.fill();
    } else if (style === 'frost') {
      const frG = c.createLinearGradient(0, -7, 19, 7);
      frG.addColorStop(0, '#ffffff'); frG.addColorStop(0.6, '#e2e8f0'); frG.addColorStop(1, '#94a3b8');
      c.fillStyle = frG; c.strokeStyle = '#3b0764'; c.lineWidth = 1.1;
      c.beginPath(); c.moveTo(19, 0); c.lineTo(5, -6.2); c.lineTo(2, 0); c.lineTo(5, 6.2); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#a855f7';
      c.beginPath(); c.moveTo(14, 0); c.lineTo(7.5, -3.5); c.lineTo(9, 0); c.lineTo(7.5, 3.5); c.closePath(); c.fill();
      c.fillStyle = '#9333ea'; c.strokeStyle = '#1e1b4b'; c.lineWidth = 1.0;
      c.beginPath(); c.roundRect(-25.5, -14.8, 5.2, 29.6, 2); c.fill(); c.stroke();
    } else if (style === 'beetle') {
      const btG = c.createLinearGradient(0, -7, 17, 7);
      btG.addColorStop(0, '#d6d3d1'); btG.addColorStop(0.55, '#57534e'); btG.addColorStop(1, '#1c1917');
      c.fillStyle = btG; c.strokeStyle = '#0c0a09'; c.lineWidth = 1.2;
      c.beginPath(); c.ellipse(8.5, 0, 8.2, 6.2, 0, 0, Math.PI * 2); c.fill(); c.stroke();
      c.fillStyle = '#facc15';
      c.beginPath(); c.moveTo(14.5, 0); c.lineTo(9, -3.6); c.lineTo(10.4, 0); c.lineTo(9, 3.6); c.closePath(); c.fill();
    } else if (style === 'sonic') {
      const snG = c.createLinearGradient(2, -5, 17, 5);
      snG.addColorStop(0, '#f472b6'); snG.addColorStop(0.55, '#be185d'); snG.addColorStop(1, '#500724');
      c.fillStyle = snG; c.strokeStyle = '#0f172a'; c.lineWidth = 1.1;
      c.beginPath(); c.ellipse(9.5, 0, 7.6, 4.6, 0, 0, Math.PI * 2); c.fill(); c.stroke();
      c.fillStyle = 'rgba(0,0,0,0.42)';
      c.beginPath(); c.roundRect(-25.5, -16.8, 7.5, 35.2, 2); c.fill();
      const spS = c.createLinearGradient(-27.5, -17.5, -19.5, 17.5);
      spS.addColorStop(0, '#7dd3fc'); spS.addColorStop(0.4, '#0284c7'); spS.addColorStop(1, '#0c4a6e');
      c.fillStyle = spS; c.strokeStyle = '#082f49'; c.lineWidth = 1.3;
      c.beginPath(); c.roundRect(-27.5, -17.8, 7.4, 35.6, 2.2); c.fill(); c.stroke();
      c.fillStyle = '#facc15';
      c.fillRect(-25.8, -14.2, 3.8, 10.5);
      c.fillRect(-25.8, 3.7, 3.8, 10.5);
    } else {
      // Shadow Eclipse X glowing crimson visor + twin angled carbon rear fins
      c.fillStyle = '#fb7185'; c.strokeStyle = '#4c0519'; c.lineWidth = 1.0;
      c.beginPath(); c.moveTo(16, 0); c.lineTo(6, -5.5); c.lineTo(8.5, 0); c.lineTo(6, 5.5); c.closePath();
      c.fill(); c.stroke();
      c.fillStyle = '#0f172a'; c.strokeStyle = '#ef4444'; c.lineWidth = 1.2;
      c.beginPath(); c.roundRect(-26, -16.5, 5.8, 33, 2); c.fill(); c.stroke();
    }

    // Glossy top specular glint
    c.strokeStyle = 'rgba(255, 255, 255, 0.56)';
    c.lineWidth = 1.5;
    c.lineCap = 'round';
    c.beginPath(); c.moveTo(-10, -4.4); c.lineTo(1.5, -4.4); c.stroke();
    c.restore(); // end Layer 3

    // 8) ELECTRIC HIT EFFECT AROUND THE CAR (replaces ugly white texture flash!)
    if (hitFlash > 0.04) {
      // Electric lightning arcs crackling right around the impacted Gear!
      drawGearElectricHalo(c, x, y, sc, hitFlash, time, '#fde047', '#ffffff');

      // Subtle glowing rim ring (never blanks out the car's texture!)
      c.save();
      c.translate(x, y);
      c.strokeStyle = '#fef08a';
      c.globalAlpha = Math.min(0.85, hitFlash * 0.85);
      c.lineWidth = 2.6 * sc;
      c.beginPath();
      c.arc(0, 0, (24 + (1 - hitFlash) * 14) * sc, 0, Math.PI * 2);
      c.stroke();
      c.restore();
    }
  }

  window.gnDrawGearCar3D = gnDrawGearCar3D;
  window.GC_SKIN_META = GC_SKIN_META;

  v14Register({
    id: 'gearclash',
    p: 'gc',
    title: 'Gear Crash',
    salt: 29,
    skins: v14MakeSkins(
      [
        ['Volt Lance Biru', 'Blue Volt Lance'],
        ['Crimson Jaw Merah', 'Crimson Jaw'],
        ['Viper Saw Hijau', 'Emerald Viper Saw'],
        ['Nova Drill Ungu', 'Violet Nova Drill'],
        ['Eclipse Fang Hitam', 'Shadow Eclipse X'],
        ['Solar Fang Emas', 'Golden Solar Fang'],
        ['Blaze Trident Oranye', 'Blaze Trident'],
        ['Frost Wing Putih', 'White Frost Wing'],
        ['Titan Beetle Perunggu', 'Bronze Titan Beetle'],
        ['Sonic Spoiler Sian', 'Cyan Sonic Spoiler']
      ],
      [
        ['#1d63e0', '#0d2b70'],
        ['#dc2626', '#7f1d1d'],
        ['#15803d', '#0a3d1f'],
        ['#7e22ce', '#3b0764'],
        ['#1e2430', '#ef4444'],
        ['#eab308', '#854d0e'],
        ['#f97316', '#9a3412'],
        ['#f1f5f9', '#9333ea'],
        ['#57534e', '#eab308'],
        ['#0284c7', '#facc15']
      ]
    ),
    chapters: v14MakeChaps([
      ['Stadion Pemula', 'Rookie Stadium'],
      ['Tabrakan Baja', 'Steel Collision'],
      ['Seruduk Turbo', 'Turbo Ram'],
      ['Arena Turnamen', 'Pro Tournament'],
      ['Master Gear X', 'Gear Master X']
    ]),
    buildSpec: (lvl) => {
      const twoFoes = lvl >= 31;
      const aiHp = twoFoes
        ? Math.round(78 + (lvl - 31) * 1.9)
        : Math.round(72 + (lvl - 1) * 1.75);
      const aiAggro = Math.min(0.95, 0.24 + (lvl - 1) * 0.0145);
      const timeSec = twoFoes
        ? Math.max(48, Math.round(62 - (lvl - 31) * 0.45))
        : Math.max(38, Math.round(56 - (lvl - 1) * 0.42));
      return {
        level: lvl,
        enemies: twoFoes ? 2 : 1,
        aiHp,
        aiAggro,
        aiCanSpin: lvl >= 6,
        timeSec
      };
    },
    buildEndlessSpec: () => ({ level: 1, enemies: 1, aiHp: 82, aiAggro: 0.48, aiCanSpin: true }),

    stadium() {
      const v = this.v;
      const isPvp = this.st && this.st.mode === 'pvp';
      const cacheKey = `${v.w}x${v.h}:${isPvp ? 1 : 0}`;
      if (this._stadiumCache && this._stadiumCacheKey === cacheKey) return this._stadiumCache;
      const sb = gnSafeBounds('view-gearclash', {
        minTop: isPvp ? 106 : 90,
        minBot: 124,
        ignoreBot: ['.gs-hint-pill:not(.fade)', '#gc-bottom-dock', '#gc-top-p2-dock', '#gc-hint-pill']
      });
      const topReserve = Math.max(sb.top, isPvp ? 114 : 92);
      const botReserve = Math.max(126, sb.bot + 10);
      const availW = Math.max(240, v.w - 28);
      const availH = Math.max(250, v.h - topReserve - botReserve);

      const vertical = (v.h >= v.w * 0.78);
      const rim = Math.max(14, Math.min(22, Math.min(availW, availH) * 0.05));
      const skirt = Math.max(16, Math.min(26, rim * 1.22));
      let rad, halfS;
      if (vertical) {
        const maxTotalH = Math.max(200, availH - skirt - rim * 2 - 4);
        rad = Math.min(availW * 0.44 - rim, maxTotalH * 0.34, 158);
        halfS = Math.max(36, Math.min(rad * 0.84, maxTotalH * 0.5 - rad));
      } else {
        const maxTotalW = Math.max(260, availW - rim * 2 - 4);
        rad = Math.min((availH - skirt) * 0.44 - rim, maxTotalW * 0.31, 152);
        halfS = Math.max(44, Math.min(rad * 0.90, maxTotalW * 0.5 - rad));
      }
      rad = Math.max(76, rad);
      const cy = topReserve + (availH - skirt * 0.52) * 0.5;
      const res = {
        cx: v.cx,
        cy,
        rad,
        halfS,
        vertical,
        rim,
        skirt,
        sc: Math.max(0.76, Math.min(1.16, rad / 130))
      };
      this._stadiumCache = res;
      this._stadiumCacheKey = cacheKey;
      return res;
    },

    onResize() {
      this._arenaCache = null;
      this._stadiumCache = null;
      this._stadiumCacheKey = '';
    },

    clearDrags() {
      const st = this.st;
      if (!st) return;
      if (st.p1Drag) { st.p1Drag.active = false; st.p1Drag.ptr = null; }
      if (st.p2Drag) { st.p2Drag.active = false; st.p2Drag.ptr = null; }
    },

    onPause() {
      this.clearDrags();
    },

    stadiumSDF(sd, x, y) {
      const lx = x - sd.cx, ly = y - sd.cy;
      let sx = 0, sy = 0;
      if (sd.vertical) sy = Math.max(-sd.halfS, Math.min(sd.halfS, ly));
      else sx = Math.max(-sd.halfS, Math.min(sd.halfS, lx));
      const dx = lx - sx, dy = ly - sy;
      const d = Math.hypot(dx, dy);
      const nx = d > 1e-4 ? dx / d : (sd.vertical ? 1 : 0);
      const ny = d > 1e-4 ? dy / d : (sd.vertical ? 0 : 1);
      return { sdf: d - sd.rad, nx, ny, dist: d };
    },

    initMatch() {
      this._stadiumCache = null;
      this._stadiumCacheKey = '';
      const st = this.st, sd = this.stadium(), sk = v14GetSkin('gearclash');
      this._arenaCache = null;
      st.ko = 0;
      const keepWave = Boolean(st._keepWave);
      const carryHpFrac = (keepWave && typeof st._carryHpFrac === 'number') ? st._carryHpFrac : 1.0;
      if (!keepWave) st.wave = 1;
      st._keepWave = false;
      st._carryHpFrac = 1.0;

      st.clashFlash = 0;
      st.hitStop = 0;
      st.finishType = 'ko';
      st.skids = [];
      st.bolts = [];
      st.rings = [];
      st.wreckParts = [];
      st.particles = [];
      st.popTexts = [];
      st._skinSparkAcc = 0;
      st.p1Drag = { active: false, ptr: null, sx: 0, sy: 0, cx: 0, cy: 0 };
      st.p2Drag = { active: false, ptr: null, sx: 0, sy: 0, cx: 0, cy: 0 };

      const makeGear = (x, y, angle, skinMeta, maxHp, isPlayer, team, mass) => ({
        x, y,
        vx: (Math.random() - 0.5) * 28,
        vy: (Math.random() - 0.5) * 28,
        angle, omega: 0,
        mass: mass || 1.0,
        hp: maxHp, maxHp,
        col: skinMeta.col,
        colHi: skinMeta.colHi,
        acc: skinMeta.acc,
        trim: skinMeta.trim,
        glow: skinMeta.glow,
        style: skinMeta.style,
        isPlayer, team,
        state: 'active',
        downTimer: 0,
        wheelPhase: 0,
        weaponPhase: Math.random() * 6.28,
        chassisRecoil: 0,
        weaponRecoil: 0,
        hitFlash: 0,
        dashTimer: 0,
        dashPower: 0.78,
        dashSparkAcc: 0,
        dragCd: 0,
        spinTimer: 0,
        spinCd: 0,
        spinWasCooling: false,
        spinDir: 1,
        aiDashCd: 1.05 + Math.random() * 0.55,
        orbitSign: Math.random() < 0.5 ? 1 : -1,
        weavePh: Math.random() * 6.28,
        lastHitAt: -9
      });

      const p1Meta = gcStyleMetaFor(sk.id);
      const spawnDist = sd.halfS * 0.52 + sd.rad * 0.42;
      const p1X = sd.vertical ? sd.cx : (sd.cx - spawnDist);
      const p1Y = sd.vertical ? (sd.cy + spawnDist) : sd.cy;
      const p1A = sd.vertical ? -Math.PI * 0.5 : 0;
      const p1MaxHp = st.mode === 'pvp' ? 100 : Math.round(100 * (sk.bonus || 1));
      const p1Gear = makeGear(p1X, p1Y, p1A, p1Meta, p1MaxHp, true, 1, 1.0);
      if (keepWave && st.mode === 'endless') {
        p1Gear.hp = Math.min(p1MaxHp, Math.max(p1MaxHp * 0.38, p1MaxHp * Math.min(1, carryHpFrac + 0.30)));
      }
      st.gears = [p1Gear];

      const p2Dock = document.getElementById('gc-top-p2-dock');
      const hintEl = document.getElementById('gc-hint-pill');

      // Pick enemy skin styles distinct from player's equipped skin so battles always have high contrast!
      const enemySkinPool = ['s1', 's2', 's3', 's4', 's5', 's6', 's7', 's8', 's9', 's0'].filter(id => id !== sk.id);

      if (st.mode === 'pvp') {
        const _gcN = (Array.isArray(window._gcPartyNames) && window._gcPartyNames.length >= 2) ? window._gcPartyNames : ['Pemain 1', 'Pemain 2'];
        const p1N = _gcN[0] || 'Pemain 1', p2N = _gcN[1] || 'Pemain 2';
        const p2X = sd.vertical ? sd.cx : (sd.cx + spawnDist);
        const p2Y = sd.vertical ? (sd.cy - spawnDist) : sd.cy;
        const p2A = sd.vertical ? Math.PI * 0.5 : Math.PI;
        const p2Meta = gcStyleMetaFor(enemySkinPool[0]);
        st.gears.push(makeGear(p2X, p2Y, p2A, p2Meta, 100, true, 2, 1.0));
        const _gcl1 = document.getElementById('gc-lbl-s1'); if (_gcl1) _gcl1.textContent = p1N.slice(0, 10);
        const _gcl2 = document.getElementById('gc-lbl-s2'); if (_gcl2) _gcl2.textContent = p2N.slice(0, 10);
        if (hintEl) {
          hintEl.classList.remove('fade');
          hintEl.textContent = settings.lang === 'en'
            ? `1 vs 1: ${p1N} (Bottom) & ${p2N} (Top) pull to ram + press SPIN!`
            : `1 vs 1: ${p1N} (Bawah) & ${p2N} (Atas) tarik buat seruduk + tekan SPIN!`;
        }
        if (p2Dock) p2Dock.classList.remove('hidden');
      } else {
        const _gcl1 = document.getElementById('gc-lbl-s1'); if (_gcl1) _gcl1.textContent = settings.lang === 'en' ? 'ENERGY' : 'ENERGIMU';
        const _gcl2 = document.getElementById('gc-lbl-s2'); if (_gcl2) _gcl2.textContent = settings.lang === 'en' ? 'RIVAL' : 'LAWAN';
        if (hintEl) {
          hintEl.classList.remove('fade');
          hintEl.textContent = settings.lang === 'en'
            ? 'Pull & release to ram! Tap SPIN! (3s) to smash rival energy to 0%!'
            : 'Tarik & lepas buat seruduk! Tekan SPIN! (3 detik) buat habisin energi lawan!';
        }
        if (p2Dock) p2Dock.classList.add('hidden');

        const diffS = gcDiffScale();
        st._aiAggro = Math.max(0.12, Math.min(0.96, ((st.spec && st.spec.aiAggro) || 0.35) + diffS.aggroDelta));
        const nEn = st.mode === 'endless' ? (st.wave >= 4 ? 2 : 1) : st.spec.enemies;
        for (let i = 0; i < nEn; i++) {
          const spread = nEn === 1 ? 0 : (i === 0 ? -sd.rad * 0.36 : sd.rad * 0.36);
          const ex = sd.vertical ? (sd.cx + spread) : (sd.cx + spawnDist);
          const ey = sd.vertical ? (sd.cy - spawnDist) : (sd.cy + spread);
          const ea = sd.vertical ? Math.PI * 0.5 : Math.PI;
          const idxPick = ((st.mode === 'endless' ? (st.wave - 1) : (st.level - 1)) + i) % enemySkinPool.length;
          const enMeta = gcStyleMetaFor(enemySkinPool[idxPick]);
          const baseEHp = st.mode === 'endless' ? Math.round(78 + (st.wave - 1) * 7) : st.spec.aiHp;
          const eHp = Math.max(45, Math.round(baseEHp * diffS.hpMult));
          const eMass = nEn === 1 ? 1.04 : 0.96;
          const enGear = makeGear(ex, ey, ea, enMeta, eHp, false, 2, eMass);
          enGear.spinCd = 2.0 + i * 1.1;
          st.gears.push(enGear);
        }
      }

      st.timeSec = (st.mode === 'level' || st.mode === 'daily') ? (st.spec.timeSec || 54) : 0;
      st.timeLeft = st.timeSec;
      st.lastWholeSec = Math.ceil(st.timeLeft);
      if (st.timeSec > 0) gnTimerShow(st.timeLeft, 10); else gnTimerHide();
      this.syncHud();
      this.syncSpinButtons();
    },

    spawnLightning(st, x, y, count) {
      for (let k = 0; k < count; k++) {
        const ang = Math.random() * Math.PI * 2;
        const len = 26 + Math.random() * 34;
        const pts = [{ x, y }];
        const segs = 4;
        for (let s = 1; s <= segs; s++) {
          const t = s / segs;
          const j = s < segs ? (Math.random() - 0.5) * 16 : 0;
          pts.push({
            x: x + Math.cos(ang) * len * t - Math.sin(ang) * j,
            y: y + Math.sin(ang) * len * t + Math.cos(ang) * j
          });
        }
        st.bolts.push({ pts, life: 0.18 + Math.random() * 0.09, maxLife: 0.27, col: Math.random() > 0.4 ? '#fef08a' : '#ffffff' });
      }
    },

    syncHud() {
      const st = this.st;
      if (!st.gears || !st.gears.length) return;
      const p1 = st.gears[0], p2 = st.gears[1];
      const pct1 = p1 ? Math.max(0, Math.round((p1.hp / Math.max(1, p1.maxHp)) * 100)) : 0;
      if (st.mode === 'pvp') {
        const pct2 = p2 ? Math.max(0, Math.round((p2.hp / Math.max(1, p2.maxHp)) * 100)) : 0;
        v14Hud('gearclash', `${pct1}%`, `${pct2}%`, pct1 < 25);
      } else {
        const ens = st.gears.filter(g => g.team === 2);
        const alive = ens.filter(g => g.state === 'active').length;
        v14Hud('gearclash', `${pct1}%`, st.mode === 'endless' ? `W${st.wave}` : `${ens.length - alive}/${ens.length}`, pct1 < 25);
      }
    },

    syncArenaThemeUi() {
      const stTheme = (typeof GC_STADIUMS !== 'undefined' && GC_STADIUMS.find(x => x.id === settings.gcStadiumId)) || {
        id: 'biru',
        line: '#38bdf8',
        spinHi: '#38bdf8',
        spinMid: '#2563eb',
        spinDark: '#1e3a8a',
        spinBorder: '#e0f2fe',
        spinGlow: 'rgba(37, 99, 235, 0.52)',
        spinPulse: 'rgba(56, 189, 248, 0.44)',
        spinRing: '#38bdf8'
      };
      const sec = document.getElementById('view-gearclash');
      if (sec) {
        const cache = this._spinCssCache || (this._spinCssCache = {});
        const vars = [
          ['--gc-spin-hi', stTheme.spinHi || stTheme.line || '#38bdf8'],
          ['--gc-spin-mid', stTheme.spinMid || '#2563eb'],
          ['--gc-spin-dark', stTheme.spinDark || '#1e3a8a'],
          ['--gc-spin-border', stTheme.spinBorder || '#e0f2fe'],
          ['--gc-spin-glow', stTheme.spinGlow || 'rgba(37, 99, 235, 0.52)'],
          ['--gc-spin-pulse', stTheme.spinPulse || 'rgba(56, 189, 248, 0.44)'],
          ['--gc-spin-ring', stTheme.spinRing || stTheme.line || '#38bdf8']
        ];
        for (let i = 0; i < vars.length; i++) {
          const prop = vars[i][0], val = vars[i][1];
          if (cache[prop] !== val) {
            cache[prop] = val;
            sec.style.setProperty(prop, val);
          }
        }
      }
    },

    syncSpinButtons() {
      this.syncArenaThemeUi();
      const st = this.st;
      if (!st || !st.gears) return;
      const en = typeof settings !== 'undefined' && settings.lang === 'en';
      const circum = 326.73;

      const updateOne = (gear, btnId, ringId, subId) => {
        const btn = document.getElementById(btnId);
        const ring = document.getElementById(ringId);
        const sub = document.getElementById(subId);
        if (!btn || !ring || !gear) return;
        if (gear.spinTimer > 0) {
          const frac = gear.spinTimer / GC_SPIN_DURATION;
          ring.style.strokeDashoffset = String((1 - frac) * circum);
          ring.classList.add('is-spinning');
          ring.classList.remove('is-cooling');
          btn.classList.add('is-spinning');
          btn.classList.remove('is-cooling', 'is-ready');
          btn.disabled = false;
          btn.setAttribute('aria-disabled', 'true');
          if (sub) sub.textContent = en ? 'ACTIVE!' : 'AKTIF!';
        } else if (gear.spinCd > 0 || gear.state !== 'active') {
          const prog = gear.state !== 'active' ? 0 : Math.max(0, Math.min(1, 1 - gear.spinCd / GC_SPIN_COOLDOWN));
          ring.style.strokeDashoffset = String((1 - prog) * circum);
          ring.classList.add('is-cooling');
          ring.classList.remove('is-spinning');
          btn.classList.add('is-cooling');
          btn.classList.remove('is-spinning', 'is-ready');
          btn.disabled = false;
          btn.setAttribute('aria-disabled', 'true');
          if (sub) sub.textContent = gear.state !== 'active' ? 'KO' : `${gear.spinCd.toFixed(1)}s`;
        } else {
          ring.style.strokeDashoffset = '0';
          ring.classList.remove('is-cooling', 'is-spinning');
          btn.classList.add('is-ready');
          btn.classList.remove('is-cooling', 'is-spinning');
          btn.disabled = false;
          btn.setAttribute('aria-disabled', 'false');
          if (sub) sub.textContent = en ? 'READY' : 'SIAP!';
        }
      };

      updateOne(st.gears[0], 'btn-gc-spin', 'gc-spin-ring-fill', 'gc-spin-sub');
      if (st.mode === 'pvp' && st.gears[1]) {
        updateOne(st.gears[1], 'btn-gc-spin-p2', 'gc-spin-ring-fill-p2', 'gc-spin-sub-p2');
      }
    },

    triggerSpin(gear, btnId) {
      const st = this.st;
      if (!gear || gear.state !== 'active' || st.phase !== 'playing') return false;
      if (gear.spinTimer > 0 || gear.spinCd > 0) {
        if (btnId) {
          const btn = document.getElementById(btnId);
          if (btn) { btn.classList.remove('is-locked-tap'); void btn.offsetWidth; btn.classList.add('is-locked-tap'); }
          if (typeof sound !== 'undefined' && sound && sound.playUiTap) sound.playUiTap();
        }
        return false;
      }
      gear.spinTimer = GC_SPIN_DURATION;
      gear.spinCd = gear.isPlayer ? GC_SPIN_COOLDOWN : (GC_AI_SPIN_CD + GC_SPIN_DURATION);
      gear.spinWasCooling = true;

      const sc = this.stadium().sc;
      const foes = st.gears.filter(g => g.team !== gear.team && g.state === 'active');
      let foe = null, bestD = 1e9;
      for (const f of foes) {
        const d = Math.hypot(f.x - gear.x, f.y - gear.y);
        if (d < bestD) { bestD = d; foe = f; }
      }
      if (foe) {
        const toFoe = Math.atan2(foe.y - gear.y, foe.x - gear.x);
        gear.spinDir = wrapAngle(toFoe - gear.angle) >= 0 ? 1 : -1;
        const d = Math.max(1, bestD);
        gear.vx += ((foe.x - gear.x) / d) * 190 * sc;
        gear.vy += ((foe.y - gear.y) / d) * 190 * sc;
      } else {
        gear.spinDir = Math.random() < 0.5 ? 1 : -1;
        gear.vx += Math.cos(gear.angle) * 145 * sc;
        gear.vy += Math.sin(gear.angle) * 145 * sc;
      }
      gear.omega = gear.spinDir * 15.0;

      gcAudio.playSpin(gear.team === 1);
      if (gear.isPlayer && typeof doVibrate === 'function') doVibrate(15);
      st.rings.push({ x: gear.x, y: gear.y, r0: 16, r1: 68, life: 0, maxLife: 0.28, col: gear.glow || '#38bdf8' });
      this.spawnLightning(st, gear.x, gear.y, 4);
      v14Pop(st, gear.x, gear.y - 24, 'SPIN!', gear.glow || '#7dd3fc');

      if (btnId) {
        const btn = document.getElementById(btnId);
        if (btn) { btn.classList.remove('is-fired'); void btn.offsetWidth; btn.classList.add('is-fired'); }
      }
      this.syncSpinButtons();
      return true;
    },

    spawnWreckParts(st, g) {
      const cols = [g.col, g.acc, '#e2e8f0', g.trim || '#eab308', '#1e293b'];
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 + Math.random() * 0.5;
        const sp = 110 + Math.random() * 140;
        st.wreckParts.push({
          x: g.x, y: g.y, z: 8 + i * 5,
          vx: Math.cos(a) * sp + g.vx * 0.25,
          vy: Math.sin(a) * sp + g.vy * 0.25,
          vz: 165 + Math.random() * 95,
          ang: g.angle + i, vang: (Math.random() < 0.5 ? -1 : 1) * (9 + Math.random() * 6),
          col: cols[i % cols.length],
          w: i % 2 === 0 ? 15 : 10,
          h: i % 2 === 0 ? 9 : 7,
          life: 2.0
        });
      }
    },

    bindInputs() {
      const c = this.canvas;
      c.addEventListener('pointerdown', (e) => {
        if (activeView !== 'gearclash' || this.st.phase !== 'playing') return;
        e.preventDefault();
        sound.unlock(true);
        const r = c.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
        const st = this.st, sd = this.stadium();
        if (st.mode === 'pvp' && (sd.vertical ? y < sd.cy : x > sd.cx)) {
          if (!st.p2Drag.active) st.p2Drag = { active: true, ptr: e.pointerId, sx: x, sy: y, cx: x, cy: y };
        } else {
          if (!st.p1Drag.active) st.p1Drag = { active: true, ptr: e.pointerId, sx: x, sy: y, cx: x, cy: y };
        }
        if (c.setPointerCapture) { try { c.setPointerCapture(e.pointerId); } catch (_) {} }
      });

      c.addEventListener('pointermove', (e) => {
        const r = c.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
        if (this.st.p1Drag.active && this.st.p1Drag.ptr === e.pointerId) { this.st.p1Drag.cx = x; this.st.p1Drag.cy = y; }
        if (this.st.p2Drag.active && this.st.p2Drag.ptr === e.pointerId) { this.st.p2Drag.cx = x; this.st.p2Drag.cy = y; }
      });

      const endDrag = (e) => {
        const st = this.st;
        const launch = (drag, gear) => {
          drag.active = false;
          drag.ptr = null;
          if (!gear || gear.state !== 'active' || st.phase !== 'playing') return;
          const dx = drag.sx - drag.cx, dy = drag.sy - drag.cy;
          const dist = Math.min(130, Math.hypot(dx, dy));
          if (dist < 14) return;
          if ((gear.dragCd || 0) > st.time) return;
          gear.dragCd = st.time + 0.36;
          const pwr = dist / 130;
          const dirX = dx / dist, dirY = dy / dist;
          gear.angle = Math.atan2(dirY, dirX);
          const sd = this.stadium();
          const boost = (290 + pwr * 390) * sd.sc;
          gear.vx = gear.vx * 0.28 + dirX * boost;
          gear.vy = gear.vy * 0.28 + dirY * boost;
          gear.dashTimer = 0.72;
          gear.dashPower = Math.max(0.45, Math.min(1.0, pwr));
          if (typeof gnSpawnTrailSpark === 'function') {
            const cA = Math.cos(gear.angle), sA = Math.sin(gear.angle);
            for (const ny of [-8.6, 8.6]) {
              const bx = gear.x - cA * 22 - sA * ny;
              const by = gear.y - sA * 22 + cA * ny;
              for (let k = 0; k < 4; k++) {
                gnSpawnTrailSpark(
                  bx, by,
                  k % 2 === 0 ? (gear.glow || '#38bdf8') : (gear.colHi || '#ffffff'),
                  2.6 + pwr * 1.8,
                  -cA * (95 + Math.random() * 115) + (Math.random() - 0.5) * 44,
                  -sA * (95 + Math.random() * 115) + (Math.random() - 0.5) * 44,
                  0.24 + Math.random() * 0.14,
                  k === 0 ? 'star' : 'dot'
                );
              }
            }
          }
          sound.playLaunch(pwr);
          if (typeof doVibrate === 'function') doVibrate(10);
          const _hp = document.getElementById('gc-hint-pill');
          if (_hp) _hp.classList.add('fade');
        };
        if (st.p1Drag && st.p1Drag.active && st.p1Drag.ptr === e.pointerId) launch(st.p1Drag, st.gears[0]);
        if (st.p2Drag && st.p2Drag.active && st.p2Drag.ptr === e.pointerId) launch(st.p2Drag, st.gears[1]);
      };
      const cancelDrag = (e) => {
        const st = this.st;
        if (st.p1Drag && st.p1Drag.active && (!e || st.p1Drag.ptr === e.pointerId)) {
          st.p1Drag.active = false;
          st.p1Drag.ptr = null;
        }
        if (st.p2Drag && st.p2Drag.active && (!e || st.p2Drag.ptr === e.pointerId)) {
          st.p2Drag.active = false;
          st.p2Drag.ptr = null;
        }
      };
      c.addEventListener('pointerup', endDrag);
      c.addEventListener('pointercancel', cancelDrag);

      const bindSpinBtn = (btnId, idx) => {
        const btn = document.getElementById(btnId);
        if (!btn) return;
        let lastTapAt = 0;
        const fire = (ev) => {
          ev.preventDefault();
          ev.stopPropagation();
          const now = performance.now();
          if (now - lastTapAt < 180) return;
          lastTapAt = now;
          sound.unlock(true);
          if (activeView !== 'gearclash' || this.st.phase !== 'playing') return;
          const g = this.st.gears && this.st.gears[idx];
          if (g) this.triggerSpin(g, btnId);
        };
        btn.addEventListener('pointerdown', fire);
        btn.addEventListener('click', fire);
      };
      bindSpinBtn('btn-gc-spin', 0);
      bindSpinBtn('btn-gc-spin-p2', 1);

      window.addEventListener('keydown', (e) => {
        if (activeView === 'gearclash' && this.st.phase === 'playing' && (e.code === 'Space' || e.key === ' ')) {
          e.preventDefault();
          if (this.st.gears && this.st.gears[0]) this.triggerSpin(this.st.gears[0], 'btn-gc-spin');
        }
      });
    },

    hullSpheres(g, sc) {
      const ca = Math.cos(g.angle), sa = Math.sin(g.angle);
      return [
        { role: 'weapon',  x: g.x + ca * 20 * sc, y: g.y + sa * 20 * sc, r: 12.2 * sc },
        { role: 'chassis', x: g.x + ca * 1 * sc,  y: g.y + sa * 1 * sc,  r: 15.6 * sc },
        { role: 'rear',    x: g.x - ca * 15 * sc, y: g.y - sa * 15 * sc, r: 13.4 * sc }
      ];
    },

    update(dt) {
      const st = this.st;
      if (st.phase !== 'playing') {
        if ((st.p1Drag && st.p1Drag.active) || (st.p2Drag && st.p2Drag.active)) this.clearDrags();
        return;
      }
      if (!st.gears) return;
      dt = Math.min(0.05, Math.max(0.001, dt || 0.016));

      if (st.hitStop > 0) {
        st.hitStop = Math.max(0, st.hitStop - dt);
        v14TickFx(st, dt * 0.45);
        return;
      }

      st.time += dt;
      if (st.clashFlash > 0) st.clashFlash = Math.max(0, st.clashFlash - dt);

      if (st.timeSec > 0) {
        st.timeLeft -= dt;
        const nw = gnTickBeep(st.lastWholeSec, st.timeLeft);
        if (nw !== st.lastWholeSec) { st.lastWholeSec = nw; gnTimerShow(st.timeLeft, 10); }
        if (st.timeLeft <= 0) {
          st.timeLeft = 0;
          gnTimerHide();
          const p1 = st.gears[0];
          const ens = st.gears.filter(g => g.team === 2);
          const aliveEns = ens.filter(g => g.state === 'active');
          const koCnt = ens.length - aliveEns.length;
          const p1Pct = p1 ? Math.round((p1.hp / Math.max(1, p1.maxHp)) * 100) : 0;
          const bestEnPct = aliveEns.length ? Math.max(...aliveEns.map(e => Math.round((e.hp / Math.max(1, e.maxHp)) * 100))) : 0;
          const winByHp = p1Pct > bestEnPct;
          const lead = p1Pct - bestEnPct;
          const stars = winByHp ? (lead >= 28 || koCnt >= 1 ? 3 : (lead >= 12 ? 2 : 1)) : 0;
          const prog = (bestEnPct > 0 && p1Pct >= bestEnPct * 0.8) ? 0.65 : (ens.length > 0 ? (koCnt + Math.min(0.9, p1Pct / Math.max(1, p1Pct + bestEnPct))) / ens.length : 0);
          const en = settings.lang === 'en';
          v14FinishMatch(
            'gearclash',
            winByHp,
            stars,
            `${p1Pct}%`,
            `KO ${koCnt}/${ens.length}`,
            st.wave - 1,
            en ? "TIME'S UP! ENERGY WIN!" : 'WAKTU HABIS! UNGGUL ENERGI!',
            en ? "TIME'S UP!" : 'WAKTU HABIS!',
            winByHp
              ? (en ? `Your Gear (${p1Pct}%) outlasted the rival (${bestEnPct}%)!` : `Energi Gear-mu (${p1Pct}%) unggul atas lawan (${bestEnPct}%)!`)
              : (en ? `Your Gear ${p1Pct}% vs rival ${bestEnPct}%. Ram harder!` : `Energi Gear-mu ${p1Pct}% vs lawan ${bestEnPct}%. Seruduk lebih kencang!`),
            prog
          );
          return;
        }
      }

      const sd = this.stadium();
      const sc = sd.sc;

      for (const g of st.gears) {
        g.hitFlash = Math.max(0, g.hitFlash - dt * 3.6);
        g.chassisRecoil *= Math.exp(-14 * dt);
        g.weaponRecoil *= Math.exp(-16 * dt);
        if (g.dashTimer > 0) g.dashTimer = Math.max(0, g.dashTimer - dt);

        if (g.state === 'bursting') {
          g.downTimer += dt;
          if (g.downTimer >= 0.72) g.state = 'down';
          continue;
        }

        if (g.spinTimer > 0) {
          g.spinTimer = Math.max(0, g.spinTimer - dt);
        }
        if (g.spinCd > 0) {
          g.spinCd = Math.max(0, g.spinCd - dt);
          if (g.isPlayer && g.spinCd === 0 && g.spinWasCooling) {
            g.spinWasCooling = false;
            gcAudio.playReady();
            const btnId = g.team === 1 ? 'btn-gc-spin' : 'btn-gc-spin-p2';
            const btn = document.getElementById(btnId);
            if (btn) { btn.classList.remove('is-recharged'); void btn.offsetWidth; btn.classList.add('is-recharged'); }
          }
        }

        if (g.state !== 'active') continue;
        g.weavePh += dt * 3.1;

        // Drive front mechanical weapon continuously (faster when dashing/spinning!)
        const spdNow = Math.hypot(g.vx, g.vy);
        const wepRate = 9.0 + Math.min(18, spdNow * 0.045) + (g.dashTimer > 0 ? 12 : 0) + (g.spinTimer > 0 ? 18 : 0);
        g.weaponPhase += wepRate * dt;

        const dxC = sd.cx - g.x, dyC = sd.cy - g.y;
        const distC = Math.hypot(dxC, dyC) || 1;
        const bowlSlope = Math.min(1, distC / (sd.rad + sd.halfS * 0.5));
        g.vx += (dxC / distC) * bowlSlope * 115 * sc * dt;
        g.vy += (dyC / distC) * bowlSlope * 115 * sc * dt;

        const foes = st.gears.filter(o => o.team !== g.team && o.state === 'active');
        let foe = null, foeDist = 1e9;
        for (const f of foes) {
          const d = Math.hypot(f.x - g.x, f.y - g.y);
          if (d < foeDist) { foeDist = d; foe = f; }
        }

        if (g.spinTimer > 0) {
          g.omega = g.spinDir * 14.5;
          if (foe) {
            const d = Math.max(1, foeDist);
            g.vx += ((foe.x - g.x) / d) * 230 * sc * dt;
            g.vy += ((foe.y - g.y) / d) * 230 * sc * dt;
          }
        } else if (!g.isPlayer) {
          const aggro = typeof st._aiAggro === 'number' ? st._aiAggro : ((st.spec && st.spec.aiAggro) || 0.35);
          const canSpin = st.mode === 'endless' || (st.spec && st.spec.aiCanSpin);
          if (foe) {
            const wall = this.stadiumSDF(sd, g.x, g.y);
            let targetA;
            if (wall.sdf > -30 * sc) {
              targetA = Math.atan2(sd.cy - g.y, sd.cx - g.x) + g.orbitSign * 0.28;
            } else {
              const baseA = Math.atan2(foe.y - g.y, foe.x - g.x);
              targetA = baseA + Math.sin(g.weavePh) * 0.24 + g.orbitSign * Math.min(0.50, foeDist / 340);
            }
            const diff = wrapAngle(targetA - g.angle);
            g.omega += (Math.max(-6.2, Math.min(6.2, diff * 4.2)) - g.omega) * Math.min(1, 8.0 * dt);
            g.vx += Math.cos(g.angle) * (175 + aggro * 135) * sc * dt;
            g.vy += Math.sin(g.angle) * (175 + aggro * 135) * sc * dt;

            g.aiDashCd -= dt;
            if (g.aiDashCd <= 0) {
              g.aiDashCd = Math.max(0.88, 2.05 - aggro * 1.05) + Math.random() * 0.45;
              const aimA = Math.atan2(foe.y - g.y, foe.x - g.x) + (Math.random() - 0.5) * (0.34 - aggro * 0.16);
              g.angle = aimA;
              const burst = (235 + aggro * 210) * sc;
              g.vx += Math.cos(aimA) * burst;
              g.vy += Math.sin(aimA) * burst;
              g.dashTimer = 0.62;
              g.dashPower = 0.72;
            }

            if (canSpin && g.spinCd <= 0 && foeDist < 76 * sc && Math.random() < dt * (0.65 + aggro * 1.4)) {
              this.triggerSpin(g, null);
            }
          }
        } else {
          if (g.dashTimer <= 0) {
            const wall = this.stadiumSDF(sd, g.x, g.y);
            let targetA = g.angle;
            if (wall.sdf > -30 * sc) {
              targetA = Math.atan2(sd.cy - g.y, sd.cx - g.x);
            } else if (foe) {
              targetA = Math.atan2(foe.y - g.y, foe.x - g.x) + g.orbitSign * 0.34;
            }
            const diff = wrapAngle(targetA - g.angle);
            g.omega += (Math.max(-4.8, Math.min(4.8, diff * 3.4)) - g.omega) * Math.min(1, 6.8 * dt);
            g.vx += Math.cos(g.angle) * 160 * sc * dt;
            g.vy += Math.sin(g.angle) * 160 * sc * dt;
          } else {
            const sp = Math.hypot(g.vx, g.vy);
            if (sp > 45) {
              const velA = Math.atan2(g.vy, g.vx);
              g.angle = wrapAngle(g.angle + wrapAngle(velA - g.angle) * Math.min(1, 14 * dt));
            }
            g.omega *= Math.exp(-8 * dt);
          }
        }
      }

      // 4x Sub-stepped Rigid-Body Physics (Strictly Enclosed Inside Stadium Walls!)
      const SUBS = 4;
      const subDt = dt / SUBS;
      for (let s = 0; s < SUBS; s++) {
        for (const g of st.gears) {
          if (g.state !== 'active') continue;

          const ca = Math.cos(g.angle), sa = Math.sin(g.angle);
          const fwd = g.vx * ca + g.vy * sa;
          const lat = -g.vx * sa + g.vy * ca;
          const grip = (g.spinTimer > 0 || Math.abs(lat) > 105) ? 3.2 : 6.8;
          const nFwd = fwd * Math.exp(-1.55 * subDt);
          const nLat = lat * Math.exp(-grip * subDt);
          g.vx = ca * nFwd - sa * nLat;
          g.vy = sa * nFwd + ca * nLat;

          const maxV = 590 * sc;
          const curV = Math.hypot(g.vx, g.vy);
          if (curV > maxV) {
            g.vx = (g.vx / curV) * maxV;
            g.vy = (g.vy / curV) * maxV;
          }

          g.x += g.vx * subDt;
          g.y += g.vy * subDt;
          g.angle = wrapAngle(g.angle + g.omega * subDt);
          if (g.spinTimer <= 0) g.omega *= Math.exp(-5.6 * subDt);

          g.wheelPhase += (nFwd * subDt) / (8.5 * sc);

          if ((g.spinTimer > 0 || Math.abs(nLat) > 95) && Math.random() < subDt * 22) {
            st.skids.push({ x: g.x, y: g.y, ang: g.angle, life: 0, maxLife: 1.7 });
            if (st.skids.length > 75) st.skids.shift();
          }

          const wall = this.stadiumSDF(sd, g.x, g.y);
          const hullR = 23 * sc;
          if (wall.sdf > -hullR) {
            const pen = wall.sdf + hullR;
            g.x -= wall.nx * pen;
            g.y -= wall.ny * pen;
            const outSpd = g.vx * wall.nx + g.vy * wall.ny;
            if (outSpd > 0) {
              g.vx -= 1.68 * outSpd * wall.nx;
              g.vy -= 1.68 * outSpd * wall.ny;
              const tx = -wall.ny, ty = wall.nx;
              const tang = g.vx * tx + g.vy * ty;
              const sgn = tang >= 0 ? 1 : -1;
              g.vx += tx * sgn * Math.min(72, outSpd * 0.28);
              g.vy += ty * sgn * Math.min(72, outSpd * 0.28);
              g.omega += sgn * Math.min(4.2, outSpd * 0.015);
              if (outSpd > 90) {
                v14Burst(st, g.x + wall.nx * 16 * sc, g.y + wall.ny * 16 * sc, '#fde047', 5);
                gcAudio.playImpact(Math.min(0.68, outSpd / 310), true);
              }
            }
          }
        }

        for (let i = 0; i < st.gears.length; i++) {
          for (let j = i + 1; j < st.gears.length; j++) {
            const a = st.gears[i], b = st.gears[j];
            if (a.state !== 'active' || b.state !== 'active') continue;

            const sA = this.hullSpheres(a, sc);
            const sB = this.hullSpheres(b, sc);
            let bestPen = 0, pair = null;
            for (const sa of sA) {
              for (const sb of sB) {
                const dx = sb.x - sa.x, dy = sb.y - sa.y;
                const d = Math.hypot(dx, dy), minD = sa.r + sb.r;
                if (d < minD && (minD - d) > bestPen) {
                  bestPen = minD - d;
                  const nx = d > 1e-4 ? dx / d : Math.cos(a.angle);
                  const ny = d > 1e-4 ? dy / d : Math.sin(a.angle);
                  pair = { sa, sb, nx, ny, cx: (sa.x + sb.x) * 0.5, cy: (sa.y + sb.y) * 0.5 };
                }
              }
            }
            if (!pair) continue;

            const { sa, sb, nx, ny, cx, cy } = pair;
            const invMa = 1 / (a.mass || 1), invMb = 1 / (b.mass || 1);
            const invSum = invMa + invMb;

            const sep = bestPen + 0.4;
            a.x -= nx * sep * (invMa / invSum);
            a.y -= ny * sep * (invMa / invSum);
            b.x += nx * sep * (invMb / invSum);
            b.y += ny * sep * (invMb / invSum);

            for (const g of [a, b]) {
              const w2 = this.stadiumSDF(sd, g.x, g.y);
              if (w2.sdf > -23 * sc) {
                const p2 = w2.sdf + 23 * sc;
                g.x -= w2.nx * p2;
                g.y -= w2.ny * p2;
              }
            }

            const rvx = b.vx - a.vx, rvy = b.vy - a.vy;
            const vn = rvx * nx + rvy * ny;
            if (vn >= 12) continue;

            const imp = Math.max(45, -vn);
            const vAInto = Math.max(0, a.vx * nx + a.vy * ny);
            const vBInto = Math.max(0, -(b.vx * nx + b.vy * ny));

            const aWep = sa.role === 'weapon';
            const bWep = sb.role === 'weapon';
            const aSpin = a.spinTimer > 0;
            const bSpin = b.spinTimer > 0;
            const aStriking = aSpin || (a.dashTimer > 0 && vAInto > 60) || (vAInto > vBInto + 80);
            const bStriking = bSpin || (b.dashTimer > 0 && vBInto > 60) || (vBInto > vAInto + 80);

            const jBase = ((1.72 * imp) / invSum) + 52 * sc;
            const pushOnB = jBase * (aSpin ? 1.38 : (a.dashTimer > 0 ? 1.18 : 1.0));
            const pushOnA = jBase * (bSpin ? 1.38 : (b.dashTimer > 0 ? 1.18 : 1.0));

            a.vx -= nx * pushOnA * invMa;
            a.vy -= ny * pushOnA * invMa;
            b.vx += nx * pushOnB * invMb;
            b.vy += ny * pushOnB * invMb;

            if (aSpin) { b.vx += -ny * a.spinDir * 135 * sc * invMb; b.vy += nx * a.spinDir * 135 * sc * invMb; }
            if (bSpin) { a.vx += -ny * b.spinDir * 135 * sc * invMa; a.vy += nx * b.spinDir * 135 * sc * invMa; }

            const rax = cx - a.x, ray = cy - a.y;
            const rbx = cx - b.x, rby = cy - b.y;
            const torqueA = (rax * (-ny) - ray * (-nx)) * pushOnA / 420;
            const torqueB = (rbx * ny - rby * nx) * pushOnB / 420;
            a.omega = Math.max(-11, Math.min(11, a.omega + torqueA));
            b.omega = Math.max(-11, Math.min(11, b.omega + torqueB));

            const impRef = imp / sc;
            const impNorm = Math.min(1.25, impRef / 340);
            a.chassisRecoil = Math.min(6, 1.8 + impNorm * 3.8);
            b.chassisRecoil = Math.min(6, 1.8 + impNorm * 3.8);
            if (aWep) a.weaponRecoil = 5.2;
            if (bWep) b.weaponRecoil = 5.2;

            const canDmg = a.team !== b.team && (st.time - a.lastHitAt > 0.14 || st.time - b.lastHitAt > 0.14);
            if (canDmg && impRef > 55) {
              a.lastHitAt = st.time;
              b.lastHitAt = st.time;
              const baseDmg = Math.min(16.5, 4.8 + impRef * 0.025);
              const en = settings.lang === 'en';

              if (aStriking && bStriking) {
                const dA = baseDmg * 0.72 * (bSpin ? 1.38 : 1.0) * (aWep ? 0.85 : 1.05);
                const dB = baseDmg * 0.72 * (aSpin ? 1.38 : 1.0) * (bWep ? 0.85 : 1.05);
                a.hp = Math.max(0, a.hp - dA);
                b.hp = Math.max(0, b.hp - dB);
                a.hitFlash = 1; b.hitFlash = 1;
                a.dashTimer = 0; b.dashTimer = 0;
                if (imp > 165) v14Pop(st, cx, cy - 20, en ? 'CLASH!!' : 'ADU KUAT!!', '#fde047');
              } else if (aStriking && !bStriking) {
                const mult = (aSpin ? 1.48 : 1.15) * (aWep && !bWep ? 1.18 : 1.0);
                b.hp = Math.max(0, b.hp - baseDmg * mult);
                b.hitFlash = 1;
                a.dashTimer = Math.min(a.dashTimer, 0.14);
                if (imp > 155 || aSpin) {
                  const tag = aSpin ? 'SPIN SMASH!' : (a.isPlayer ? (en ? 'SMASH!' : 'SERUDUK!') : (en ? 'HIT!' : 'KENA HIT!'));
                  v14Pop(st, b.x, b.y - 20, tag, a.isPlayer ? '#86efac' : '#fca5a5');
                }
              } else if (bStriking && !aStriking) {
                const mult = (bSpin ? 1.48 : 1.15) * (bWep && !aWep ? 1.18 : 1.0);
                a.hp = Math.max(0, a.hp - baseDmg * mult);
                a.hitFlash = 1;
                b.dashTimer = Math.min(b.dashTimer, 0.14);
                if (imp > 155 || bSpin) {
                  const tag = bSpin ? 'SPIN SMASH!' : (b.isPlayer ? (en ? 'SMASH!' : 'SERUDUK!') : (en ? 'HIT!' : 'KENA HIT!'));
                  v14Pop(st, a.x, a.y - 20, tag, b.isPlayer ? '#86efac' : '#fca5a5');
                }
              } else if (imp > 115) {
                if (vAInto >= vBInto) { b.hp = Math.max(0, b.hp - baseDmg * 0.36); b.hitFlash = 0.72; }
                else { a.hp = Math.max(0, a.hp - baseDmg * 0.36); a.hitFlash = 0.72; }
              }

              if (window.MangaFX && impRef > 125) window.MangaFX.speedlines('gearclash', Math.min(0.95, 0.52 + impRef / 520), cx / Math.max(1, window.innerWidth), cy / Math.max(1, window.innerHeight), 0.30);
              const triggerKO = (victim, hitterSpin) => {
                if (victim.hp > 0 || victim.state !== 'active') return;
                victim.state = 'bursting';
                victim.downTimer = 0;
                st.finishType = hitterSpin ? 'spin' : 'ko';
                st.hitStop = 0.085;
                st.clashFlash = 0.26;
                this.spawnWreckParts(st, victim);
                this.spawnLightning(st, victim.x, victim.y, 8);
                v14Burst(st, victim.x, victim.y, '#fef08a', 22);
                v14Burst(st, victim.x, victim.y, victim.glow || '#38bdf8', 14);
                if (sound.playTamiyaCrash) sound.playTamiyaCrash();
                if (typeof gnShake === 'function') gnShake(9.5, 0.22);
                if (typeof doVibrate === 'function') doVibrate([20, 22, 30]);
                v14Pop(st, victim.x, victim.y - 22, hitterSpin ? 'SPIN KO!!' : 'SMASH KO!!', '#fef08a');
                if (typeof gnClimax === 'function') {
                  gnClimax({ x: victim.x, y: victim.y, text: hitterSpin ? 'SPIN KO!!' : 'SMASH KO!!', color: '#fde047', hitStop: 0.06, shake: 8.5, ringR: 92, sparks: 20, size: 28 });
                }
              };
              triggerKO(b, aSpin);
              triggerKO(a, bSpin);
            }

            st.clashFlash = Math.min(0.20, 0.06 + impNorm * 0.10);
            v14Burst(st, cx, cy, (aSpin || bSpin) ? '#38bdf8' : '#fef08a', Math.round(7 + impNorm * 10));
            this.spawnLightning(st, cx, cy, (imp > 180 || aSpin || bSpin) ? 5 : 3);
            if (imp > 145 || aSpin || bSpin) {
              st.rings.push({ x: cx, y: cy, r0: 8, r1: 28 + impNorm * 24, life: 0, maxLife: 0.22, col: (aSpin || bSpin) ? '#38bdf8' : '#fde047' });
              if (imp > 220) st.hitStop = 0.038;
              if (typeof gnShake === 'function') gnShake(Math.min(7.5, imp * 0.02), 0.14);
              if (typeof doVibrate === 'function') doVibrate(14);
            }
            gcAudio.playImpact(impNorm, false);
          }
        }
      }

      for (let i = st.bolts.length - 1; i >= 0; i--) {
        st.bolts[i].life -= dt;
        if (st.bolts[i].life <= 0) st.bolts.splice(i, 1);
      }
      for (let i = st.wreckParts.length - 1; i >= 0; i--) {
        const wp = st.wreckParts[i];
        wp.life -= dt;
        if (wp.life <= 0) { st.wreckParts.splice(i, 1); continue; }
        wp.vz -= 540 * dt;
        wp.z += wp.vz * dt;
        if (wp.z < 0) {
          wp.z = 0;
          wp.vz = Math.abs(wp.vz) > 42 ? -wp.vz * 0.44 : 0;
          wp.vx *= 0.8; wp.vy *= 0.8;
        }
        wp.x += wp.vx * dt; wp.y += wp.vy * dt; wp.ang += wp.vang * dt;
        const wwp = this.stadiumSDF(sd, wp.x, wp.y);
        if (wwp.sdf > -10) {
          wp.x -= wwp.nx * (wwp.sdf + 10);
          wp.y -= wwp.ny * (wwp.sdf + 10);
          const vn = wp.vx * wwp.nx + wp.vy * wwp.ny;
          if (vn > 0) { wp.vx -= 1.5 * vn * wwp.nx; wp.vy -= 1.5 * vn * wwp.ny; }
        }
      }
      for (let i = st.rings.length - 1; i >= 0; i--) {
        st.rings[i].life += dt;
        if (st.rings[i].life >= st.rings[i].maxLife) st.rings.splice(i, 1);
      }
      for (let i = st.skids.length - 1; i >= 0; i--) {
        st.skids[i].life += dt;
        if (st.skids[i].life >= st.skids[i].maxLife) st.skids.splice(i, 1);
      }
      if (typeof gnSpawnTrailSpark === 'function' && st.gears) {
        const gcSk = v14GetSkin('gearclash');
        const p1G = st.gears[0];
        for (const g of st.gears) {
          if (g.state === 'active' && g.dashTimer > 0) {
            g.dashSparkAcc = Math.min(0.07, (g.dashSparkAcc || 0) + dt);
            while (g.dashSparkAcc >= 0.023) {
              g.dashSparkAcc -= 0.023;
              const cA = Math.cos(g.angle), sA = Math.sin(g.angle);
              const pBoost = Math.max(0.45, g.dashPower || 0.75);
              for (const ny of [-8.6 * sc, 8.6 * sc]) {
                gnSpawnTrailSpark(
                  g.x - cA * 23 * sc - sA * ny,
                  g.y - sA * 23 * sc + cA * ny,
                  Math.random() < 0.65 ? (g.glow || '#38bdf8') : (g.colHi || '#ffffff'),
                  (2.2 + pBoost * 1.4) * sc,
                  (-cA * (85 + Math.random() * 80) + (Math.random() - 0.5) * 32) * sc,
                  (-sA * (85 + Math.random() * 80) + (Math.random() - 0.5) * 32) * sc,
                  0.22,
                  Math.random() < 0.25 ? 'star' : 'dot'
                );
              }
            }
          } else {
            g.dashSparkAcc = 0;
          }
        }
        if (p1G && p1G.state === 'active' && gcSk && gcSk.id !== 's0') {
          st._skinSparkAcc = Math.min(0.11, (st._skinSparkAcc || 0) + dt);
          while (st._skinSparkAcc >= 0.055) {
            st._skinSparkAcc -= 0.055;
            const metaSk = gcStyleMetaFor(gcSk.id);
            gnSpawnTrailSpark(
              p1G.x - Math.cos(p1G.angle) * 18 * sc,
              p1G.y - Math.sin(p1G.angle) * 18 * sc,
              (metaSk && metaSk.glow) || '#fef08a',
              3.1 * sc,
              (Math.random() - 0.5) * 45 * sc,
              (Math.random() - 0.5) * 45 * sc,
              0.25,
              (gcSk.id === 's3' || gcSk.id === 's4' || gcSk.id === 's5' || gcSk.id === 's7' || gcSk.id === 's9') ? 'star' : 'dot'
            );
          }
        } else {
          st._skinSparkAcc = 0;
        }
      }

      v14TickFx(st, dt);

      this.syncHud();
      this.syncSpinButtons();

      const p1 = st.gears[0];
      const p2AliveOrBurst = st.gears.some(g => g.team === 2 && g.state !== 'down');
      if (p1.state === 'bursting') return;

      const en = settings.lang === 'en';
      if (p1.state === 'down') {
        if (!p2AliveOrBurst && st.mode !== 'endless') {
          if (st.mode === 'pvp') v14FinishMatch('gearclash', true, 3, 'P1: KO', 'P2: KO', 0, en ? 'DOUBLE KO! DRAW!' : 'SERI! DUA-DUANYA KO!', '', en ? 'Both Gear cars burst at once! Rematch!' : 'Kedua mobil Gear hancur barengan. Tanding ulang!');
          else v14FinishMatch('gearclash', false, 0, '0%', en ? 'DRAW' : 'SERI', 0, '', en ? 'DRAW!' : 'SERI!', en ? 'Both Gear cars went down together! Dash faster next time!' : 'Kedua mobil hancur barengan! Seruduk lebih cepat!');
        } else if (st.mode === 'pvp') {
          const _gcN = (Array.isArray(window._gcPartyNames) && window._gcPartyNames.length >= 2) ? window._gcPartyNames : ['Pemain 1', 'Pemain 2'];
          const p1N = _gcN[0] || 'Pemain 1', p2N = _gcN[1] || 'Pemain 2';
          v14FinishMatch('gearclash', true, 3, `${p1N.slice(0, 8)}: KO`, `${p2N.slice(0, 8)} WIN`, 0, `${p2N.toUpperCase()} ${en ? 'WINS!' : 'MENANG!'}`, '', en ? `${p2N}'s Gear crushed the rival!` : `Mobil Gear ${p2N} mendominasi stadion!`);
        } else {
          v14FinishMatch('gearclash', st.mode === 'endless', 0, '0%', `Wave ${st.wave}`, st.wave - 1, en ? 'RUN COMPLETE!' : 'SELESAI!', en ? 'GEAR DESTROYED!' : 'MOBIL GEAR HANCUR!', en ? 'Time your pull dashes and 3s SPIN! to crush rivals first!' : 'Atur timing serudukan & tombol SPIN! 3 detik biar menang duluan!');
        }
      } else if (!p2AliveOrBurst) {
        if (st.mode === 'pvp') {
          const _gcN = (Array.isArray(window._gcPartyNames) && window._gcPartyNames.length >= 2) ? window._gcPartyNames : ['Pemain 1', 'Pemain 2'];
          const p1N = _gcN[0] || 'Pemain 1', p2N = _gcN[1] || 'Pemain 2';
          v14FinishMatch('gearclash', true, 3, `${p1N.slice(0, 8)} WIN`, `${p2N.slice(0, 8)}: KO`, 0, `${p1N.toUpperCase()} ${en ? 'WINS!' : 'MENANG!'}`, '', en ? `${p1N}'s Gear smashed the rival!` : `Mobil Gear ${p1N} sukses menghancurkan lawan!`);
        } else if (st.mode === 'endless') {
          st._carryHpFrac = Math.max(0.1, p1.hp / Math.max(1, p1.maxHp));
          st.wave += 1;
          st._keepWave = true;
          this.initMatch();
          showToast(en ? `Wave ${st.wave}! +30% Energy Repaired!` : `Wave ${st.wave}! Energi +30% & Lawan baru masuk!`, 1700);
        } else {
          gnTimerHide();
          const pct1 = Math.round((p1.hp / Math.max(1, p1.maxHp)) * 100);
          const tf = st.timeSec > 0 ? st.timeLeft / st.timeSec : 0;
          const stars = (st.finishType === 'spin' || pct1 >= 52 || tf >= 0.38) ? 3 : ((pct1 >= 24 || tf >= 0.18) ? 2 : 1);
          const winT = st.finishType === 'spin'
            ? (en ? 'SPIN SMASH! VICTORY!' : 'SPIN SMASH! MENANG!')
            : (en ? 'SMASH KO! VICTORY!' : 'SMASH KO! MENANG!');
          const winSub = st.finishType === 'spin'
            ? (en ? 'Incredible 360° SPIN smash! The rival Gear shattered!' : 'Gokil! Putaran SPIN 360° bikin mobil Gear lawan hancur berkeping!')
            : (en ? 'Crushing hit! You drained the rival Gear to 0%!' : 'Serudukan telak! Energi mobil Gear lawan habis total!');
          v14FinishMatch('gearclash', true, stars, `${pct1}%`, st.finishType === 'spin' ? 'SPIN KO!' : 'SMASH KO!', st.wave, winT, 'KALAH', winSub);
        }
      }
    },

    buildArenaBitmap(sd) {
      const v = this.v;
      const stTheme = (typeof GC_STADIUMS !== 'undefined' && GC_STADIUMS.find(x => x.id === settings.gcStadiumId)) || {
        id: 'biru', floorA: '#3b4252', floorB: '#1b1f29', line: '#38bdf8', fanA: 'rgba(29, 140, 248, 0.48)', chevron: '#fb923c', hazard: '#eab308'
      };
      this.syncArenaThemeUi();
      const key = `${v.w}x${v.h}@${v.dpr.toFixed(2)}:${sd.rad.toFixed(1)}:${sd.halfS.toFixed(1)}:${sd.vertical ? 'V' : 'H'}:${stTheme.id}`;
      if (this._arenaCache && this._arenaKey === key) return this._arenaCache;

      const cv = document.createElement('canvas');
      cv.width = Math.max(1, Math.round(v.w * v.dpr));
      cv.height = Math.max(1, Math.round(v.h * v.dpr));
      const c = cv.getContext('2d');
      c.setTransform(v.dpr, 0, 0, v.dpr, 0, 0);

      const bg = c.createRadialGradient(sd.cx, sd.cy * 0.92, 24, sd.cx, sd.cy, Math.max(v.w, v.h) * 0.82);
      bg.addColorStop(0, '#2e2520');
      bg.addColorStop(0.55, '#191412');
      bg.addColorStop(1, '#0c0a09');
      if (!(window.GN_NB && window.GN_NB.drawCover(c, 'bx_bg', v.w, v.h, 0.92))) {
        c.fillStyle = bg;
        c.fillRect(0, 0, v.w, v.h);
      }

      c.fillStyle = 'rgba(255, 245, 225, 0.025)';
      for (let i = 0; i < 150; i++) {
        c.fillRect((i * 173) % v.w, (i * 293) % v.h, 2, 2);
      }

      const outerR = sd.rad + sd.rim;

      for (let sh = 0; sh < 3; sh++) {
        c.save();
        c.fillStyle = sh === 0 ? 'rgba(0,0,0,0.42)' : (sh === 1 ? 'rgba(0,0,0,0.34)' : 'rgba(0,0,0,0.24)');
        traceCapsule(c, sd.cx + 2 + sh * 3, sd.cy + sd.skirt + 4 + sh * 6, sd.halfS, outerR + 3 + sh * 5, sd.vertical);
        c.fill();
        c.restore();
      }

      const clampOffsets = sd.vertical
        ? [[-outerR * 0.86, -sd.halfS * 0.95], [outerR * 0.86, -sd.halfS * 0.95], [-outerR * 0.86, sd.halfS * 0.95], [outerR * 0.86, sd.halfS * 0.95]]
        : [[-sd.halfS * 0.95, -outerR * 0.86], [sd.halfS * 0.95, -outerR * 0.86], [-sd.halfS * 0.95, outerR * 0.86], [sd.halfS * 0.95, outerR * 0.86]];
      for (const [cxo, cyo] of clampOffsets) {
        c.save();
        c.translate(sd.cx + cxo, sd.cy + cyo + sd.skirt * 0.45);
        c.fillStyle = '#181b22';
        c.strokeStyle = '#090a0d';
        c.lineWidth = 2;
        c.beginPath(); c.roundRect(-14 * sd.sc, -10 * sd.sc, 28 * sd.sc, 20 * sd.sc, 5 * sd.sc); c.fill(); c.stroke();
        c.fillStyle = stTheme.hazard || '#eab308';
        c.fillRect(-8 * sd.sc, -3 * sd.sc, 16 * sd.sc, 6 * sd.sc);
        c.restore();
      }

      c.save();
      traceCapsule(c, sd.cx, sd.cy + sd.skirt, sd.halfS, outerR, sd.vertical);
      c.clip();
      c.fillStyle = stTheme.hazard || '#eab308';
      c.fillRect(0, 0, v.w, v.h);
      c.fillStyle = '#131418';
      const step = Math.max(18, Math.round(24 * sd.sc));
      for (let x = -v.h; x < v.w + v.h; x += step) {
        c.beginPath();
        c.moveTo(x, 0);
        c.lineTo(x + step * 0.52, 0);
        c.lineTo(x + step * 0.52 - v.h * 0.65, v.h);
        c.lineTo(x - v.h * 0.65, v.h);
        c.closePath();
        c.fill();
      }
      const shH = c.createLinearGradient(sd.cx - outerR, 0, sd.cx + outerR, 0);
      shH.addColorStop(0, 'rgba(0,0,0,0.58)');
      shH.addColorStop(0.24, 'rgba(0,0,0,0.12)');
      shH.addColorStop(0.48, 'rgba(255,255,255,0.16)');
      shH.addColorStop(0.76, 'rgba(0,0,0,0.16)');
      shH.addColorStop(1, 'rgba(0,0,0,0.62)');
      c.fillStyle = shH;
      c.fillRect(0, 0, v.w, v.h);

      const shV = c.createLinearGradient(0, sd.cy, 0, sd.cy + sd.halfS + outerR + sd.skirt);
      shV.addColorStop(0, 'rgba(0,0,0,0)');
      shV.addColorStop(0.82, 'rgba(0,0,0,0.18)');
      shV.addColorStop(1, 'rgba(0,0,0,0.55)');
      c.fillStyle = shV;
      c.fillRect(0, 0, v.w, v.h);
      c.restore();

      traceCapsule(c, sd.cx, sd.cy + sd.skirt, sd.halfS, outerR, sd.vertical);
      c.strokeStyle = '#07080a';
      c.lineWidth = 2.4;
      c.stroke();

      c.save();
      traceCapsule(c, sd.cx, sd.cy, sd.halfS, outerR, sd.vertical);
      const rimG = c.createLinearGradient(sd.cx - outerR * 0.6, sd.cy - sd.halfS - outerR, sd.cx + outerR * 0.6, sd.cy + sd.halfS + outerR);
      rimG.addColorStop(0, '#444956');
      rimG.addColorStop(0.25, '#252933');
      rimG.addColorStop(0.68, '#171920');
      rimG.addColorStop(1, '#0d0e13');
      c.fillStyle = rimG;
      c.fill();
      c.strokeStyle = '#060709';
      c.lineWidth = 2.6;
      c.stroke();

      traceCapsule(c, sd.cx, sd.cy, sd.halfS, outerR - 2.2, sd.vertical);
      c.strokeStyle = 'rgba(255, 255, 255, 0.14)';
      c.lineWidth = 1.6;
      c.stroke();

      traceCapsule(c, sd.cx, sd.cy - 1, sd.halfS, outerR - sd.rim * 0.44, sd.vertical);
      c.strokeStyle = 'rgba(255, 255, 255, 0.22)';
      c.lineWidth = Math.max(2.6, 4.2 * sd.sc);
      c.stroke();
      c.restore();

      c.save();
      traceCapsule(c, sd.cx, sd.cy, sd.halfS, sd.rad, sd.vertical);
      c.clip();

      c.fillStyle = '#0c0e14';
      c.fillRect(0, 0, v.w, v.h);

      const dropY = Math.round(5.5 * sd.sc);
      c.save();
      traceCapsule(c, sd.cx, sd.cy + dropY, sd.halfS, sd.rad - 2, sd.vertical);
      c.clip();

      const flG = c.createRadialGradient(sd.cx - 18 * sd.sc, sd.cy - 22 * sd.sc, 10, sd.cx, sd.cy + dropY, sd.halfS + sd.rad * 1.12);
      flG.addColorStop(0, stTheme.floorA || '#3b4252');
      flG.addColorStop(0.58, stTheme.floorB || '#1f2430');
      flG.addColorStop(1, '#10131a');
      c.fillStyle = flG;
      c.fillRect(0, 0, v.w, v.h);

      c.save();
      c.translate(sd.cx, sd.cy + dropY);
      if (!sd.vertical) c.rotate(Math.PI * 0.5);
      const HS = sd.halfS, RA = sd.rad;

      for (const endS of [-1, 1]) {
        c.save();
        c.scale(1, endS);
        const bY = HS * 0.45;
        const fG = c.createLinearGradient(0, bY, 0, HS + RA);
        fG.addColorStop(0, 'rgba(255,255,255,0.01)');
        fG.addColorStop(0.45, stTheme.fanA || 'rgba(29, 140, 248, 0.36)');
        fG.addColorStop(1, stTheme.fanA || 'rgba(29, 140, 248, 0.54)');
        c.fillStyle = fG;
        c.beginPath();
        c.moveTo(-RA * 0.42, bY + 22);
        c.lineTo(0, bY + 4);
        c.lineTo(RA * 0.42, bY + 22);
        c.lineTo(RA * 0.94, HS + RA);
        c.lineTo(-RA * 0.94, HS + RA);
        c.closePath();
        c.fill();

        c.strokeStyle = stTheme.line || '#38bdf8';
        c.globalAlpha = 0.62;
        c.lineWidth = 2.0;
        for (let k = 0; k < 4; k++) {
          const yO = bY + 12 + k * (RA * 0.18);
          const sp = RA * (0.26 + k * 0.18);
          c.beginPath();
          c.moveTo(-sp - 24, yO + 22);
          c.lineTo(-sp, yO + 6);
          c.lineTo(0, yO - 5);
          c.lineTo(sp, yO + 6);
          c.lineTo(sp + 24, yO + 22);
          c.stroke();
        }
        c.restore();
      }

      for (const sideS of [-1, 1]) {
        const px0 = sideS > 0 ? RA * 0.56 : -RA;
        const pw = RA * 0.44;
        const py0 = -HS * 0.74, ph = Math.max(48, HS * 1.48);

        c.fillStyle = 'rgba(0,0,0,0.45)';
        c.beginPath(); c.roundRect(px0 + (sideS > 0 ? -2 : 2), py0 + 3, pw, ph, 5); c.fill();

        const pg = c.createLinearGradient(px0, py0, px0 + pw, py0 + ph);
        pg.addColorStop(0, '#737b8c');
        pg.addColorStop(0.5, '#545b6b');
        pg.addColorStop(1, '#3b404d');
        c.fillStyle = pg;
        c.strokeStyle = '#1e222b';
        c.lineWidth = 1.8;
        c.beginPath(); c.roundRect(px0, py0, pw, ph, 5); c.fill(); c.stroke();

        c.strokeStyle = 'rgba(255,255,255,0.28)';
        c.lineWidth = 1.2;
        c.beginPath(); c.moveTo(px0 + 4, py0 + 1.5); c.lineTo(px0 + pw - 4, py0 + 1.5); c.stroke();

        c.save();
        c.beginPath(); c.roundRect(px0 + 2, py0 + 2, pw - 4, ph - 4, 4); c.clip();
        for (let ty = py0 + 9; ty < py0 + ph - 5; ty += 13) {
          for (let tx = px0 + 9; tx < px0 + pw - 5; tx += 13) {
            const odd = ((Math.round((ty - py0) / 13) + Math.round((tx - px0) / 13)) % 2) === 0;
            c.strokeStyle = 'rgba(0,0,0,0.34)';
            c.lineWidth = 1.6;
            c.beginPath();
            if (odd) { c.moveTo(tx - 2.6, ty - 1.6); c.lineTo(tx + 2.6, ty + 3.6); }
            else { c.moveTo(tx + 2.6, ty - 1.6); c.lineTo(tx - 2.6, ty + 3.6); }
            c.stroke();

            c.strokeStyle = 'rgba(255,255,255,0.32)';
            c.lineWidth = 1.3;
            c.beginPath();
            if (odd) { c.moveTo(tx - 2.6, ty - 2.6); c.lineTo(tx + 2.6, ty + 2.6); }
            else { c.moveTo(tx + 2.6, ty - 2.6); c.lineTo(tx - 2.6, ty + 2.6); }
            c.stroke();
          }
        }
        c.restore();

        for (const ry of [py0 + 9, py0 + ph - 9]) {
          const rx = sideS > 0 ? px0 + 8 : px0 + pw - 8;
          c.fillStyle = '#0f172a'; c.beginPath(); c.arc(rx + 0.8, ry + 1.2, 2.8, 0, Math.PI * 2); c.fill();
          c.fillStyle = '#e2e8f0'; c.beginPath(); c.arc(rx, ry, 2.4, 0, Math.PI * 2); c.fill();
        }
      }

      c.strokeStyle = 'rgba(241, 245, 249, 0.88)';
      c.lineWidth = 3.8 * sd.sc;
      c.beginPath();
      c.roundRect(-RA * 0.55, -HS * 0.82 - RA * 0.22, RA * 1.10, HS * 1.64 + RA * 0.44, RA * 0.52);
      c.stroke();

      c.strokeStyle = stTheme.line || '#38bdf8';
      c.globalAlpha = 0.42;
      c.lineWidth = 1.8;
      c.beginPath();
      c.roundRect(-RA * 0.25, -HS * 0.58 - RA * 0.12, RA * 0.50, HS * 1.16 + RA * 0.24, RA * 0.24);
      c.stroke();
      c.beginPath();
      c.arc(0, 0, 26 * sd.sc, 0, Math.PI * 2);
      c.stroke();
      c.globalAlpha = 1;

      for (const laneS of [-1, 1]) {
        const lx = laneS * RA * 0.40;
        for (let k = -2; k <= 2; k++) {
          const ly = k * (24 * sd.sc);
          const dY = laneS > 0 ? -1 : 1;
          c.fillStyle = Math.abs(k) === 2 ? (stTheme.chevron || '#fb923c') : '#facc15';
          c.beginPath();
          c.moveTo(lx - 8 * sd.sc, ly - dY * 4 * sd.sc);
          c.lineTo(lx, ly + dY * 5 * sd.sc);
          c.lineTo(lx + 8 * sd.sc, ly - dY * 4 * sd.sc);
          c.lineTo(lx + 4.5 * sd.sc, ly - dY * 7 * sd.sc);
          c.lineTo(lx, ly + dY * 1 * sd.sc);
          c.lineTo(lx - 4.5 * sd.sc, ly - dY * 7 * sd.sc);
          c.closePath();
          c.fill();
        }
      }
      c.restore();

      traceCapsule(c, sd.cx, sd.cy + dropY, sd.halfS, sd.rad, sd.vertical);
      c.strokeStyle = 'rgba(0, 0, 0, 0.58)';
      c.lineWidth = Math.max(8, 14 * sd.sc);
      c.stroke();

      const sheen = c.createLinearGradient(sd.cx - sd.rad, sd.cy - sd.halfS - sd.rad, sd.cx + sd.rad * 0.6, sd.cy + sd.halfS * 0.5);
      sheen.addColorStop(0, 'rgba(255, 255, 255, 0.08)');
      sheen.addColorStop(0.45, 'rgba(255, 255, 255, 0.015)');
      sheen.addColorStop(1, 'rgba(255, 255, 255, 0)');
      c.fillStyle = sheen;
      c.fillRect(0, 0, v.w, v.h);

      c.restore();

      traceCapsule(c, sd.cx, sd.cy, sd.halfS, sd.rad + 1, sd.vertical);
      c.strokeStyle = 'rgba(0,0,0,0.72)';
      c.lineWidth = 4;
      c.stroke();
      c.restore();

      traceCapsule(c, sd.cx, sd.cy, sd.halfS, sd.rad, sd.vertical);
      c.strokeStyle = 'rgba(255, 255, 255, 0.16)';
      c.lineWidth = 1.4;
      c.stroke();

      this._arenaCache = cv;
      this._arenaKey = key;
      return cv;
    },

    drawGearCar(c, g, sc) {
      if (g.state === 'down' || g.state === 'bursting') return;
      gnDrawGearCar3D(c, {
        x: g.x,
        y: g.y,
        sc,
        angle: g.angle,
        style: g.style,
        col: g.col,
        colHi: g.colHi,
        acc: g.acc,
        trim: g.trim,
        glow: g.glow,
        wheelPhase: g.wheelPhase,
        weaponPhase: g.weaponPhase,
        chassisRecoil: g.chassisRecoil,
        weaponRecoil: g.weaponRecoil,
        hitFlash: g.hitFlash,
        spinTimer: g.spinTimer,
        spinDir: g.spinDir,
        dashTimer: g.dashTimer,
        dashPower: g.dashPower,
        time: this.st.time,
        shadow: true
      });

      const hpFrac = Math.max(0, Math.min(1, g.hp / Math.max(1, g.maxHp)));
      const bw = 36 * sc, bh = 5.2 * sc;
      const bx = g.x - bw * 0.5, by = g.y + 26 * sc;
      c.fillStyle = 'rgba(7, 10, 18, 0.88)';
      c.strokeStyle = 'rgba(255, 255, 255, 0.22)';
      c.lineWidth = 1;
      c.beginPath(); c.roundRect(bx - 1, by - 1, bw + 2, bh + 2, 3.5); c.fill(); c.stroke();
      c.fillStyle = hpFrac > 0.45 ? (g.team === 1 ? '#38bdf8' : '#4ade80') : (hpFrac > 0.22 ? '#facc15' : '#ef4444');
      c.beginPath(); c.roundRect(bx, by, bw * hpFrac, bh, 2.5); c.fill();
    },

    render() {
      const c = this.ctx, v = this.v, st = this.st, sd = this.stadium();
      c.setTransform(v.dpr, 0, 0, v.dpr, 0, 0);
      if (st.phase !== 'playing' && ((st.p1Drag && st.p1Drag.active) || (st.p2Drag && st.p2Drag.active))) {
        this.clearDrags();
      }

      const arenaCv = this.buildArenaBitmap(sd);
      c.drawImage(arenaCv, 0, 0, v.w, v.h);

      if (st.mode === 'pvp') {
        c.save();
        c.strokeStyle = 'rgba(255,255,255,0.28)';
        c.setLineDash([6, 6]);
        c.lineWidth = 2;
        c.beginPath();
        if (sd.vertical) { c.moveTo(sd.cx - sd.rad + 14, sd.cy); c.lineTo(sd.cx + sd.rad - 14, sd.cy); }
        else { c.moveTo(sd.cx, sd.cy - sd.rad + 14); c.lineTo(sd.cx, sd.cy + sd.rad - 14); }
        c.stroke();
        c.restore();
      }

      if (st.skids) {
        for (const sk of st.skids) {
          const a = (1 - sk.life / sk.maxLife) * 0.22;
          c.save();
          c.translate(sk.x, sk.y);
          c.rotate(sk.ang);
          c.fillStyle = `rgba(8, 10, 14, ${a.toFixed(3)})`;
          c.fillRect(-4 * sd.sc, -12 * sd.sc, 8 * sd.sc, 3 * sd.sc);
          c.fillRect(-4 * sd.sc, 9 * sd.sc, 8 * sd.sc, 3 * sd.sc);
          c.restore();
        }
      }

      if (st.rings) {
        for (const rg of st.rings) {
          const t = rg.life / rg.maxLife;
          const r = (rg.r0 + (rg.r1 - rg.r0) * (1 - Math.pow(1 - t, 2))) * sd.sc;
          c.save();
          c.strokeStyle = rg.col;
          c.globalAlpha = Math.max(0, (1 - t) * 0.82);
          c.lineWidth = Math.max(1.5, (1 - t) * 3.8 * sd.sc);
          c.beginPath(); c.arc(rg.x, rg.y, r, 0, Math.PI * 2); c.stroke();
          c.restore();
        }
      }

      const drawDrag = (drag, gear, col) => {
        if (!drag || !drag.active || !gear || gear.state !== 'active') return;
        const dx = drag.sx - drag.cx, dy = drag.sy - drag.cy;
        const dist = Math.min(130, Math.hypot(dx, dy));
        if (dist < 14) return;
        const ux = dx / dist, uy = dy / dist;
        const aimLen = 44 + dist * 0.95;
        c.save();
        c.strokeStyle = col;
        c.lineWidth = 3.6;
        c.setLineDash([7, 6]);
        c.beginPath();
        c.moveTo(gear.x, gear.y);
        c.lineTo(gear.x + ux * aimLen, gear.y + uy * aimLen);
        c.stroke();
        c.setLineDash([]);
        const tx = gear.x + ux * aimLen, ty = gear.y + uy * aimLen;
        const ang = Math.atan2(uy, ux);
        c.fillStyle = col;
        c.beginPath();
        c.moveTo(tx, ty);
        c.lineTo(tx - Math.cos(ang - 0.45) * 11, ty - Math.sin(ang - 0.45) * 11);
        c.lineTo(tx - Math.cos(ang + 0.45) * 11, ty - Math.sin(ang + 0.45) * 11);
        c.closePath();
        c.fill();
        c.restore();
      };
      if (st.gears) {
        drawDrag(st.p1Drag, st.gears[0], '#fde047');
        if (st.mode === 'pvp') drawDrag(st.p2Drag, st.gears[1], '#fca5a5');
      }

      if (st.wreckParts) {
        for (const wp of st.wreckParts) {
          c.save();
          const lift = wp.z * 0.55;
          c.fillStyle = 'rgba(0,0,0,0.4)';
          c.beginPath(); c.ellipse(wp.x + 2, wp.y + 4, wp.w * 0.55, wp.h * 0.45, 0, 0, Math.PI * 2); c.fill();
          c.translate(wp.x, wp.y - lift);
          c.rotate(wp.ang);
          c.fillStyle = wp.col;
          c.strokeStyle = '#0f172a';
          c.lineWidth = 1.5;
          c.beginPath(); c.roundRect(-wp.w * 0.5, -wp.h * 0.5, wp.w, wp.h, 2); c.fill(); c.stroke();
          c.restore();
        }
      }

      if (st.gears) {
        const sorted = st.gears.slice().sort((a, b) => a.y - b.y);
        for (const g of sorted) this.drawGearCar(c, g, sd.sc);
      }

      if (st.bolts) {
        for (const bolt of st.bolts) {
          c.save();
          c.globalAlpha = Math.min(1, bolt.life / bolt.maxLife);
          c.strokeStyle = '#facc15'; c.lineWidth = 3.8; c.lineJoin = 'round';
          c.beginPath();
          bolt.pts.forEach((pt, idx) => idx === 0 ? c.moveTo(pt.x, pt.y) : c.lineTo(pt.x, pt.y));
          c.stroke();
          c.strokeStyle = bolt.col; c.lineWidth = 1.6;
          c.stroke();
          c.restore();
        }
      }

      if (st.clashFlash > 0) {
        c.save();
        c.fillStyle = `rgba(254, 240, 138, ${Math.min(0.22, st.clashFlash * 1.05)})`;
        c.fillRect(0, 0, v.w, v.h);
        c.restore();
      }

      v14DrawFx(c, st);
    }
  });

  window.gnSyncGearArenaTheme = () => { if (V14_ENGINES.gearclash && V14_ENGINES.gearclash.syncArenaThemeUi) V14_ENGINES.gearclash.syncArenaThemeUi(); };
  if (window._gnMarkGameReady) window._gnMarkGameReady('gearclash');
})();

// sound.js, Tactile Capsule Club Spring Plunger Launcher Web Audio Foley Engine
// Supports live gesture-gated playback, stereo velocity-coupled loop-the-loop rolling bed,
// and OfflineAudioContext export for exact frame-synced X showcase video soundtracks!

const KIT = {
  tension1:   ['tension-1'],
  tension2:   ['tension-2'],
  tension3:   ['tension-3'],
  tension4:   ['tension-4'],
  tension5:   ['tension-5'],
  tension6:   ['tension-6'],
  overcharge: ['overcharge'],
  twang1:     ['twang-1'],
  twang2:     ['twang-2'],
  twang3:     ['twang-3'],
  cupLand:    ['cup-land'],
  rollback:   ['rollback'],
  reload:     ['reload'],
  rattle:     ['rattle-1', 'rattle-2'],
  pop1:       ['pop-1'],
  pop2:       ['pop-2'],
  pop3:       ['pop-3'],
  pop4:       ['pop-4'],
  pop5:       ['pop-5'],
};
const LOOP_BED = 'loop-roll';

const TRIM = {
  tension1: 0.62, tension2: 0.66, tension3: 0.70, tension4: 0.74, tension5: 0.78, tension6: 0.84,
  overcharge: 0.86,
  twang1: 0.86, twang2: 0.96, twang3: 1.06,
  cupLand: 0.96,
  rollback: 0.84,
  reload: 0.76,
  rattle: 0.74,
  pop1: 0.96, pop2: 0.98, pop3: 1.02, pop4: 1.05, pop5: 1.14,
};

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

function buildRoomIR(ctx){
  const n = Math.floor(ctx.sampleRate * 0.22);
  const ir = ctx.createBuffer(2, n, ctx.sampleRate);
  let s = 20261205;
  const rnd = () => (
    (s = Math.imul(s ^ (s >>> 15), 2246822507) ^ Math.imul(s ^ (s >>> 13), 3266489909), (s ^= s >>> 16) >>> 0) / 4294967296
  ) * 2 - 1;
  for (let c = 0; c < 2; c++){
    const d = ir.getChannelData(c);
    let lp = 0;
    const pre = Math.floor(ctx.sampleRate * (0.004 + 0.0022 * c));
    for (let i = pre; i < n; i++){
      const t = (i - pre) / ctx.sampleRate;
      lp += (rnd() - lp) * 0.28;
      d[i] = lp * Math.exp(-t / 0.042) * (1 - Math.exp(-t / 0.0018));
    }
  }
  return ir;
}

function buildGraph(ctx){
  const bus = ctx.createGain();
  const wet = ctx.createGain();
  const conv = ctx.createConvolver();
  const comp = ctx.createDynamicsCompressor();
  const out = ctx.createGain();
  conv.buffer = buildRoomIR(ctx);
  wet.gain.value = 0.24;
  comp.threshold.value = -16;
  comp.knee.value = 8;
  comp.ratio.value = 3.0;
  comp.attack.value = 0.004;
  comp.release.value = 0.14;
  out.gain.value = 1.30;
  bus.connect(comp);
  bus.connect(conv).connect(wet).connect(comp);
  comp.connect(out).connect(ctx.destination);
  return bus;
}

function playVoice(ctx, bus, buf, gain, rate, pan, when){
  const src = ctx.createBufferSource();
  const g = ctx.createGain();
  const p = ctx.createStereoPanner();
  src.buffer = buf;
  src.playbackRate.value = rate;
  g.gain.value = gain;
  p.pan.value = clamp(pan, -0.85, 0.85);
  src.connect(g).connect(p).connect(bus);
  src.start(when);
}

function createLoopBed(ctx, bus, buf){
  const src = ctx.createBufferSource();
  const filt = ctx.createBiquadFilter();
  const g = ctx.createGain();
  const p = ctx.createStereoPanner();
  src.buffer = buf;
  src.loop = true;
  filt.type = 'bandpass';
  filt.frequency.value = 950;
  filt.Q.value = 0.72;
  g.gain.value = 0;
  src.connect(filt).connect(g).connect(p).connect(bus);
  src.start(0);
  return { src, filt, g, p };
}

function driveLoopBed(bed, v, pan, t){
  const lv = clamp(v, 0, 1);
  bed.g.gain.setTargetAtTime(lv * 0.85, t, lv > 0.02 ? 0.02 : 0.035);
  bed.filt.frequency.setTargetAtTime(680 + 3400 * lv, t, 0.035);
  bed.src.playbackRate.setTargetAtTime(0.82 + 0.56 * lv, t, 0.04);
  bed.p.pan.setTargetAtTime(clamp(pan, -0.78, 0.78), t, 0.035);
}

const baseUrl = new URL('./sounds/', import.meta.url);
const allFiles = [...new Set([...Object.values(KIT).flat(), LOOP_BED])];

export const PlungerSound = {
  enabled: new URLSearchParams(location.search).get('mute') !== '1',
  unlocked: false,
  ctx: null,
  bus: null,
  raw: {},
  buf: {},
  loopBed: null,
  lastPick: {},
  lastLoopV: 0,
  log: null,
  _fetchPromise: null,
  _decodePromise: null,

  prefetch(){
    if (this._fetchPromise) return this._fetchPromise;
    this._fetchPromise = Promise.all(allFiles.map(async name => {
      try {
        const res = await fetch(new URL(`${name}.mp3`, baseUrl));
        if (res.ok) this.raw[name] = await res.arrayBuffer();
      } catch {}
    }));
    return this._fetchPromise;
  },

  unlock(){
    this.unlocked = true;
    if (!this.ctx && typeof AudioContext !== 'undefined'){
      try {
        this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        this.bus = buildGraph(this.ctx);
      } catch {}
    }
    if (this.ctx?.state === 'suspended'){
      this.ctx.resume().catch(() => {});
    }
    if (this.ctx && !this._decodePromise){
      this._decodePromise = this.prefetch().then(() =>
        Promise.all(Object.entries(this.raw).map(async ([name, ab]) => {
          try { this.buf[name] = await this.ctx.decodeAudioData(ab.slice(0)); } catch {}
        }))
      );
    }
    return this._decodePromise;
  },

  setEnabled(on){
    this.enabled = !!on;
    if (!this.enabled) this.setLoopRoll(0, 0);
  },

  _pick(cat){
    const arr = KIT[cat];
    if (!arr || !arr.length) return null;
    if (arr.length === 1) return arr[0];
    let k = Math.floor(Math.random() * arr.length);
    if (k === this.lastPick[cat]) k = (k + 1) % arr.length;
    this.lastPick[cat] = k;
    return arr[k];
  },

  _synthFallback(cat, g, rate){
    if (!this.ctx || !this.bus) return;
    const ctx = this.ctx, t = ctx.currentTime;
    const tone = (f0, f1, dur, amp, type = 'triangle', del = 0) => {
      const o = ctx.createOscillator(), gn = ctx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(Math.max(40, f0 * rate), t + del);
      if (f1) o.frequency.exponentialRampToValueAtTime(Math.max(40, f1 * rate), t + del + dur);
      gn.gain.setValueAtTime(0.0001, t + del);
      gn.gain.exponentialRampToValueAtTime(Math.max(0.001, amp * g), t + del + 0.007);
      gn.gain.exponentialRampToValueAtTime(0.0001, t + del + dur);
      o.connect(gn).connect(this.bus);
      o.start(t + del);
      o.stop(t + del + dur + 0.015);
    };
    if (cat.startsWith('tension')){
      const idx = Number(cat.replace('tension', '')) || 1;
      const base = 360 + idx * 115;
      tone(base, base * 0.62, 0.048, 0.24, 'triangle', 0);
      tone(base * 1.8, base * 1.1, 0.032, 0.11, 'square', 0.008);
    } else if (cat === 'overcharge'){
      tone(680, 1280, 0.14, 0.22, 'sawtooth', 0);
      tone(980, 1560, 0.16, 0.16, 'sine', 0.03);
    } else if (cat.startsWith('twang')){
      const idx = Number(cat.replace('twang', '')) || 1;
      const f = 165 + idx * 55;
      tone(f, f * 2.7, 0.32, 0.34, 'triangle', 0);
      tone(f * 1.5, f * 3.4, 0.26, 0.20, 'sine', 0.02);
    } else if (cat === 'cupLand'){
      tone(220, 72, 0.16, 0.34, 'sine', 0);
      tone(520, 260, 0.07, 0.16, 'triangle', 0);
    } else if (cat === 'rollback' || cat === 'reload'){
      tone(440, 210, 0.11, 0.22, 'triangle', 0);
    } else if (cat === 'rattle'){
      tone(620, 420, 0.045, 0.18, 'square', 0);
      tone(740, 480, 0.045, 0.16, 'square', 0.055);
    } else if (cat.startsWith('pop')){
      const tier = Number(cat.replace('pop', '')) || 3;
      const base = 250 + tier * 65;
      tone(base * 0.72, base * 1.95, 0.13, 0.30, 'sine', 0);
    }
  },

  _fire(cat, { gain = 1.0, rate = 1.0, pan = 0 } = {}){
    if (!this.enabled) return;
    if (typeof window !== 'undefined' && typeof window.gnEmitSfx === 'function') {
      window.gnEmitSfx('plunger:' + cat, gain, rate);
    }
    const name = this._pick(cat);
    if (!name) return;
    const g = (TRIM[cat] ?? 0.9) * gain;
    if (this.log) this.log.push({ type: 'hit', t: performance.now() / 1000, name, gain: g, rate, pan });
    if (!this.ctx){
      this.unlock();
    }
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    if (this.buf[name]){
      playVoice(this.ctx, this.bus, this.buf[name], g, rate, pan, this.ctx.currentTime);
    } else {
      this._synthFallback(cat, g, rate);
    }
  },

  tension(pull01){
    const idx = Math.max(1, Math.min(6, Math.ceil(clamp(pull01, 0.01, 1) * 6)));
    const rate = 0.97 + pull01 * 0.09 + (Math.random() - 0.5) * 0.03;
    this._fire(`tension${idx}`, { gain: 0.72 + pull01 * 0.32, rate, pan: 0.25 + pull01 * 0.25 });
  },

  overcharge(){
    this._fire('overcharge', { gain: 0.95, rate: 1.0, pan: 0.15 });
  },

  twang(power01){
    const k = power01 < 0.36 ? 1 : (power01 < 0.75 ? 2 : 3);
    const rate = 0.94 + power01 * 0.14;
    this._fire(`twang${k}`, { gain: 0.76 + power01 * 0.30, rate, pan: 0.10 });
  },

  setLoopRoll(v, pan = 0){
    const lv = this.enabled ? clamp(v, 0, 1) : 0;
    if (typeof window !== 'undefined' && typeof window.gnEmitSfx === 'function') {
      if (lv > 0.08 && (!this._lastRollEmit || performance.now() - this._lastRollEmit > 75)) {
        this._lastRollEmit = performance.now();
        window.gnEmitSfx('roll', lv, pan);
      }
    }
    if (this.log && (Math.abs(lv - this.lastLoopV) > 0.035 || (lv === 0 && this.lastLoopV > 0))){
      this.log.push({ type: 'roll', t: performance.now() / 1000, v: lv, pan });
    }
    this.lastLoopV = lv;
    if (!this.ctx) return;
    if (!this.buf[LOOP_BED]){
      // Synthesize a clean 1.2s rolling loop buffer on the fly if MP3 isn't decoded yet
      if (!this._synthLoopBuf){
        const sr = this.ctx.sampleRate, len = Math.floor(sr * 1.2);
        const sb = this.ctx.createBuffer(1, len, sr), d = sb.getChannelData(0);
        let lp = 0;
        for (let i = 0; i < len; i++){
          const w = Math.random() * 2 - 1;
          lp = (lp + 0.12 * w) / 1.12;
          const mod = 0.65 + 0.35 * Math.sin((i / sr) * Math.PI * 2 * 14);
          d[i] = lp * mod * 0.45;
        }
        this._synthLoopBuf = sb;
      }
      if (!this.loopBed && lv > 0.01){
        this.loopBed = createLoopBed(this.ctx, this.bus, this._synthLoopBuf);
      }
      if (this.loopBed) driveLoopBed(this.loopBed, lv, pan, this.ctx.currentTime);
      return;
    }
    if (!this.loopBed && lv > 0.01){
      this.loopBed = createLoopBed(this.ctx, this.bus, this.buf[LOOP_BED]);
    }
    if (this.loopBed){
      driveLoopBed(this.loopBed, lv, pan, this.ctx.currentTime);
    }
  },

  cupLand(power01 = 0.8){
    this._fire('cupLand', { gain: 0.82 + power01 * 0.24, rate: 0.96 + power01 * 0.08, pan: -0.45 });
  },

  rollback(){
    this._fire('rollback', { gain: 0.92, rate: 1.0, pan: -0.22 });
  },

  reload(){
    this._fire('reload', { gain: 0.85, rate: 0.98 + (Math.random() - 0.5) * 0.06, pan: -0.20 });
  },

  rattle(){
    this._fire('rattle', { gain: 0.92, rate: 0.98 + (Math.random() - 0.5) * 0.06, pan: -0.45 });
  },

  pop(tier){
    const t = Math.max(1, Math.min(5, tier | 0));
    this._fire(`pop${t}`, { gain: 1.0, rate: 0.99 + (Math.random() - 0.5) * 0.02, pan: -0.42 });
  },

  async renderOfflineBase64(durationSec, t0){
    await this.prefetch();
    const sr = 48000;
    const len = Math.max(1, Math.ceil((durationSec + 0.5) * sr));
    const off = new OfflineAudioContext(2, len, sr);
    const bus = buildGraph(off);
    const dec = {};
    for (const [name, ab] of Object.entries(this.raw)){
      dec[name] = await off.decodeAudioData(ab.slice(0));
    }
    let bed = null;
    if (dec[LOOP_BED]) bed = createLoopBed(off, bus, dec[LOOP_BED]);
    const events = (this.log || []).slice().sort((a, b) => a.t - b.t);
    for (const ev of events){
      const when = Math.max(0.002, ev.t - t0);
      if (when > durationSec + 0.25) continue;
      if (ev.type === 'hit' && dec[ev.name]){
        playVoice(off, bus, dec[ev.name], ev.gain, ev.rate, ev.pan, when);
      } else if (ev.type === 'roll' && bed){
        driveLoopBed(bed, ev.v, ev.pan, when);
      }
    }
    if (bed) driveLoopBed(bed, 0, 0, Math.max(0.01, durationSec - 0.04));
    const rendered = await off.startRendering();
    const nFrames = Math.min(rendered.length, Math.ceil(durationSec * sr));
    const chL = rendered.getChannelData(0), chR = rendered.getChannelData(1);
    const ab = new ArrayBuffer(44 + nFrames * 4);
    const dv = new DataView(ab);
    const ws = (o, s) => { for (let i = 0; i < s.length; i++) dv.setUint8(o + i, s.charCodeAt(i)); };
    ws(0, 'RIFF'); dv.setUint32(4, 36 + nFrames * 4, true); ws(8, 'WAVE');
    ws(12, 'fmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 2, true);
    dv.setUint32(24, sr, true); dv.setUint32(28, sr * 4, true); dv.setUint16(32, 4, true); dv.setUint16(34, 16, true);
    ws(36, 'data'); dv.setUint32(40, nFrames * 4, true);
    let pos = 44;
    for (let i = 0; i < nFrames; i++){
      const l = Math.max(-1, Math.min(1, chL[i]));
      const r = Math.max(-1, Math.min(1, chR[i]));
      dv.setInt16(pos, l < 0 ? l * 0x8000 : l * 0x7fff, true); pos += 2;
      dv.setInt16(pos, r < 0 ? r * 0x8000 : r * 0x7fff, true); pos += 2;
    }
    const bytes = new Uint8Array(ab);
    let bin = '';
    for (let i = 0; i < bytes.length; i += 0x8000){
      bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
    }
    return btoa(bin);
  },
};

PlungerSound.prefetch();
if (typeof window !== 'undefined') window.PlungerSound = PlungerSound;

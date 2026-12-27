export function audio(opt) {
  let ctx,
    bus,
    wind,
    beat = 0,
    clock,
    zone = 'home',
    period = 'morning',
    lastMeow = 0

  function note(freq, end, len, gain, type = 'sine', delay = 0) {
    if (!ctx || !clock || !gain || !freq) return
    const o = ctx.createOscillator(),
      a = ctx.createGain(),
      now = ctx.currentTime + delay
    o.type = type
    o.connect(a).connect(bus)
    o.frequency.setValueAtTime(Math.max(40, freq), now)
    o.frequency.exponentialRampToValueAtTime(Math.max(40, end), now + len)
    a.gain.setValueAtTime(0.0001, now)
    a.gain.linearRampToValueAtTime(gain, now + Math.min(0.025, len * 0.25))
    a.gain.exponentialRampToValueAtTime(0.0001, now + len)
    o.start(now)
    o.stop(now + len + 0.04)
  }

  // Time-of-day musical melodies (MIDI notes)
  const daySeq = [
    60, 64, 67, 69, 0, 67, 64, 0, 57, 60, 64, 67, 0, 64, 0, 0,
    53, 57, 60, 62, 64, 0, 60, 0, 55, 59, 62, 67, 0, 62, 0, 0,
  ]
  const eveSeq = [
    64, 0, 62, 60, 0, 57, 0, 60, 62, 0, 64, 0, 60, 0, 55, 0,
    57, 0, 60, 64, 0, 62, 0, 60, 57, 0, 55, 0, 57, 0, 0, 0,
  ]
  const nightSeq = [
    60, 0, 0, 64, 0, 0, 67, 0, 0, 64, 0, 0, 57, 0, 0, 60,
    0, 0, 62, 0, 0, 55, 0, 0, 57, 0, 0, 60, 0, 0, 0, 0,
  ]

  function tick() {
    bus.gain.value = opt.master
    const windBase = period === 'evening' ? 0.044 : period === 'night' ? 0.024 : 0.032
    wind.gain.value = windBase * opt.ambient

    // 1. Time-of-day adaptive nostalgic music
    const seq = period === 'night' ? nightSeq : period === 'evening' ? eveSeq : daySeq
    const midi = seq[beat % seq.length]
    if (midi) {
      const f = 440 * 2 ** ((midi - 69) / 12)
      const isNight = period === 'night'
      const isEve = period === 'evening'
      note(
        f,
        f,
        isNight ? 1.35 : isEve ? 0.95 : 0.68,
        opt.music * (isNight ? 0.085 : isEve ? 0.095 : 0.105),
        isNight ? 'sine' : 'triangle',
      )
      if (isEve && beat % 4 === 0) note(f * 0.5, f * 0.5, 1.5, opt.music * 0.06, 'sine')
      if (isNight && beat % 6 === 0) note(f * 0.5, f * 0.5, 2.1, opt.music * 0.055, 'sine')
    }
    if (period !== 'night' && beat % 8 === 0) {
      const bMidi = seq[beat % seq.length] || 60
      const bf = 440 * 2 ** ((bMidi - 81) / 12)
      note(bf, bf, 1.6, opt.music * 0.09, 'sine')
    }

    // 2. Dynamic Ambient Soundscape by Time of Day & Zone
    const amb = opt.ambient
    if (amb > 0.01) {
      // Morning: bright birdsong trills + distant rooster crow
      if (period === 'morning') {
        if (beat % 11 === 2) {
          for (let i = 0; i < 3; i++)
            note(1780 + i * 190, 2680 - i * 140, 0.12, amb * 0.042, 'sine', i * 0.14)
        }
        if (beat % 23 === 7) {
          note(2100, 2950, 0.11, amb * 0.034, 'sine', 0)
          note(2950, 2320, 0.14, amb * 0.032, 'sine', 0.13)
        }
        // Soft distant kampung rooster crow (kukuruyuk)
        if (beat % 97 === 14) {
          note(620, 740, 0.14, amb * 0.032, 'triangle', 0)
          note(760, 880, 0.15, amb * 0.034, 'triangle', 0.16)
          note(860, 990, 0.18, amb * 0.036, 'triangle', 0.34)
          note(980, 640, 0.56, amb * 0.038, 'triangle', 0.54)
        }
      } else if (period === 'noon') {
        // Noon: occasional gentle birdsong
        if (beat % 19 === 4) {
          note(1920, 2480, 0.13, amb * 0.03, 'sine', 0)
          note(2480, 2120, 0.15, amb * 0.026, 'sine', 0.15)
        }
      } else if (period === 'evening') {
        // Sunset: warm evening cicadas (tonggeret) shimmer
        if (beat % 9 === 1) {
          for (let i = 0; i < 4; i++)
            note(3420 + (i % 2) * 180, 3540, 0.09, amb * 0.017, 'sine', i * 0.09)
        }
      } else if (period === 'night') {
        // Night: rhythmic cozy crickets (jangkrik)
        if (beat % 6 === 0 || beat % 6 === 1) {
          for (let i = 0; i < 3; i++)
            note(4180, 4290, 0.055, amb * 0.022, 'sine', i * 0.075)
        }
        // Frogs (katak sawah) near rice fields, garden, or river
        if (['rice', 'garden', 'bridge', 'field'].includes(zone) && beat % 15 === 5) {
          note(220, 165, 0.16, amb * 0.035, 'triangle', 0)
          note(245, 175, 0.19, amb * 0.032, 'triangle', 0.22)
        }
      }

      // River & Bridge: gentle flowing water babble (gemericik kali)
      if (zone === 'bridge' || zone === 'rice') {
        if (beat % 2 === 0) {
          const baseHz = 420 + Math.random() * 480
          note(baseHz, baseHz * 1.45, 0.085, amb * (zone === 'bridge' ? 0.032 : 0.016), 'sine', Math.random() * 0.12)
        }
      }

      // Pasar Malam warm festive chime + nostalgic bakso bowl 'ting-ting' in evening/night
      if (zone === 'fair' && beat % 6 === 2) {
        note(780, 820, 0.72, amb * 0.024, 'sine')
      }
      if ((zone === 'fair' || zone === 'shop') && (period === 'evening' || period === 'night') && beat % 29 === 9) {
        note(2480, 2460, 0.09, amb * 0.032, 'sine', 0)
        note(2520, 2490, 0.11, amb * 0.030, 'sine', 0.16)
        note(2480, 2440, 0.13, amb * 0.026, 'sine', 0.34)
      }
      // Subtle distant school bell chime near SD Tunas Jaya in the morning
      if (zone === 'school' && period === 'morning' && beat % 47 === 12) {
        note(1318, 1310, 0.42, amb * 0.028, 'triangle', 0)
        note(1318, 1310, 0.52, amb * 0.024, 'triangle', 0.36)
      }
    }
    beat++
  }

  function sync() {
    if (!ctx || !bus || !wind) return
    bus.gain.value = opt.master
    const windBase = period === 'evening' ? 0.044 : period === 'night' ? 0.024 : 0.032
    wind.gain.value = windBase * opt.ambient
  }

  return {
    sync,
    setZone(v) {
      if (v) zone = v
    },
    setTime(p) {
      if (p) period = p
    },
    start() {
      if (!window.AudioContext && !window.webkitAudioContext) return
      if (!ctx) {
        ctx = new (window.AudioContext || window.webkitAudioContext)()
        bus = ctx.createGain()
        bus.connect(ctx.destination)
        const b = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate)
        const a = b.getChannelData(0)
        for (let i = 1; i < a.length; i++) a[i] = 0.987 * a[i - 1] + 0.035 * (Math.random() * 2 - 1)
        const src = ctx.createBufferSource()
        src.buffer = b
        src.loop = true
        wind = ctx.createGain()
        src.connect(wind).connect(bus)
        src.start()
      }
      if (!clock) {
        ctx.resume().catch(() => {})
        clock = setInterval(tick, 358)
        tick()
      }
    },
    stop() {
      clearInterval(clock)
      clock = null
      ctx?.suspend().catch(() => {})
    },
    effect(type) {
      if(type==='cycleBell'){
        for(const t of [0,.129]){
          note(1620,1618,.57,opt.effects*.16,'sine',t)
          note(2467,2460,.32,opt.effects*.062,'sine',t)
          note(3960,3920,.12,opt.effects*.036,'sine',t)
        }
        return
      }
      const f = { horn: 391, bell: 1270, kick: 109, switch: 590, shutter: 880 }[type] || 520
      note(
        f,
        f * (type === 'kick' ? 0.43 : type === 'shutter' ? 0.35 : 1),
        type === 'bell' ? 1.35 : type === 'shutter' ? 0.08 : 0.17,
        opt.effects * 0.18,
        type === 'horn' ? 'sawtooth' : 'sine',
      )
      if (type === 'horn' || type === 'bell')
        note(f * 1.49, f * 1.48, 0.28, opt.effects * 0.084, 'triangle', 0.09)
    },
    meow() {
      if (!ctx || !clock || opt.effects <= 0.01) return
      const now = performance.now()
      if (now - lastMeow < 1600) return
      lastMeow = now
      const g = opt.effects * 0.11
      // Cute gentle rising-then-falling meow
      note(560, 790, 0.14, g, 'sine', 0)
      note(790, 490, 0.24, g * 0.85, 'sine', 0.13)
      note(1120, 980, 0.22, g * 0.28, 'triangle', 0.08)
    },
    step(surface = 'road') {
      if (surface === 'wood') {
        note(235, 118, 0.09, opt.effects * 0.16, 'triangle')
      } else if (surface === 'grass') {
        note(112, 54, 0.11, opt.effects * 0.11, 'sine')
      } else {
        note(152, 66, 0.10, opt.effects * 0.145, 'triangle')
      }
    },
  }
}

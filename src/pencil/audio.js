import { gap } from './track.js'

export function audio(opt, p) {
  let ctx, master, voices, noise, noiseBuf
  function unlock() {
    if (!window.AudioContext || p.mute) return
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume().catch(() => {})
      return
    }
    ctx = new AudioContext()
    master = ctx.createGain()
    master.gain.value = 0
    const limiter = ctx.createDynamicsCompressor()
    master.connect(limiter).connect(ctx.destination)
    voices = Array.from({ length: 9 }, (_, i) => {
      const wave = ctx.createOscillator(),
        gain = ctx.createGain(),
        pan = ctx.createStereoPanner()
      wave.type = i === 8 ? 'sine' : p.tour ? 'sawtooth' : 'triangle'
      gain.gain.value = 0
      wave.connect(gain).connect(pan).connect(master)
      wave.start()
      return { wave, gain, pan }
    })
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
    const data = noiseBuf.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    const source = ctx.createBufferSource()
    source.buffer = noiseBuf
    source.loop = true
    noise = ctx.createGain()
    const low = ctx.createBiquadFilter()
    low.frequency.value = 1450
    source.connect(low).connect(noise).connect(master)
    source.start()
  }
  function beep(go) {
    if (!ctx || p.mute) return
    const now = ctx.currentTime
    const wave = ctx.createOscillator(),
      gain = ctx.createGain()
    wave.frequency.value = go ? 1040 : 620
    wave.connect(gain).connect(master)
    gain.gain.setValueAtTime(0.45, now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + (go ? 0.63 : 0.25))
    wave.start(now)
    wave.stop(now + 0.7)
  }
  function playBoost() {
    if (!ctx || p.mute) return
    const now = ctx.currentTime
    // 1. Rising turbine / nitro whine
    const osc = ctx.createOscillator(),
      g = ctx.createGain()
    osc.type = 'sawtooth'
    osc.frequency.setValueAtTime(210, now)
    osc.frequency.exponentialRampToValueAtTime(920, now + 0.24)
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.72)
    g.gain.setValueAtTime(0.001, now)
    g.gain.linearRampToValueAtTime(0.32, now + 0.05)
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.78)
    osc.connect(g).connect(master)
    osc.start(now)
    osc.stop(now + 0.82)
    // 2. Fiery bandpass air-whoosh
    if (noiseBuf) {
      const src = ctx.createBufferSource(),
        flt = ctx.createBiquadFilter(),
        ng = ctx.createGain()
      src.buffer = noiseBuf
      flt.type = 'bandpass'
      flt.Q.value = 1.6
      flt.frequency.setValueAtTime(480, now)
      flt.frequency.exponentialRampToValueAtTime(2800, now + 0.22)
      flt.frequency.exponentialRampToValueAtTime(700, now + 0.75)
      ng.gain.setValueAtTime(0.001, now)
      ng.gain.linearRampToValueAtTime(0.42, now + 0.04)
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.78)
      src.connect(flt).connect(ng).connect(master)
      src.start(now)
      src.stop(now + 0.82)
    }
  }
  function playCrash(power = 1) {
    if (!ctx || p.mute) return
    const now = ctx.currentTime
    const amp = Math.min(1.3, Math.max(0.6, power))
    // 1. Heavy impact bass thud
    const sub = ctx.createOscillator(),
      sg = ctx.createGain()
    sub.type = 'triangle'
    sub.frequency.setValueAtTime(170 * amp, now)
    sub.frequency.exponentialRampToValueAtTime(34, now + 0.22)
    sg.gain.setValueAtTime(0.55 * amp, now)
    sg.gain.exponentialRampToValueAtTime(0.001, now + 0.26)
    sub.connect(sg).connect(master)
    sub.start(now)
    sub.stop(now + 0.28)
    // 2. Metallic crunch burst
    if (noiseBuf) {
      const src = ctx.createBufferSource(),
        flt = ctx.createBiquadFilter(),
        ng = ctx.createGain()
      src.buffer = noiseBuf
      flt.type = 'bandpass'
      flt.frequency.setValueAtTime(1350, now)
      flt.Q.value = 0.9
      ng.gain.setValueAtTime(0.48 * amp, now)
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.24)
      src.connect(flt).connect(ng).connect(master)
      src.start(now)
      src.stop(now + 0.26)
    }
  }
  function playWall() {
    if (!ctx || p.mute) return
    const now = ctx.currentTime
    const sub = ctx.createOscillator(),
      sg = ctx.createGain()
    sub.type = 'sine'
    sub.frequency.setValueAtTime(115, now)
    sub.frequency.exponentialRampToValueAtTime(42, now + 0.14)
    sg.gain.setValueAtTime(0.32, now)
    sg.gain.exponentialRampToValueAtTime(0.001, now + 0.16)
    sub.connect(sg).connect(master)
    sub.start(now)
    sub.stop(now + 0.18)
  }
  function playWin(stars = 3) {
    if (!ctx || p.mute) return
    const now = ctx.currentTime
    const notes = stars >= 3 ? [523, 659, 784, 1046] : stars === 2 ? [440, 554, 659] : [392, 523]
    notes.forEach((freq, idx) => {
      const o = ctx.createOscillator(),
        g = ctx.createGain()
      o.type = 'triangle'
      o.frequency.value = freq
      const t0 = now + idx * 0.11
      g.gain.setValueAtTime(0.001, t0)
      g.gain.linearRampToValueAtTime(0.28, t0 + 0.02)
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.34)
      o.connect(g).connect(master)
      o.start(t0)
      o.stop(t0 + 0.36)
    })
  }
  function update(r, active) {
    if (!ctx) return
    const set = (prop, v) => prop.setTargetAtTime(v, ctx.currentTime, 0.035)
    set(master.gain, active && !p.mute ? opt.master * opt.effects * 0.53 : 0)
    if (!active) return
    const c = r.cars[0]
    const screech = voices[voices.length - 1]
    r.cars.forEach((o, i) => {
      if (i >= voices.length - 1) return
      const { gain, wave, pan } = voices[i],
        v = Math.abs(o.v)
      set(pan.pan, Math.tanh((o.d - c.d) / 7))
      set(gain.gain, (i ? 0.042 / (1 + Math.abs(gap(o.s, c.s)) / 10) : 0.123) * Math.min(1, v * 0.18))
      set(
        wave.frequency,
        p.tour
          ? 44 + v * 1.45 + 5 * Math.sin(r.time * 47) + (o.boost ? 36 : 0)
          : 122 + v * 6 + (v % 13) * 3 + (o.boost ? 110 : 0),
      )
    })
    set(screech.gain.gain, c.acc < -17 || Math.abs(c.side) > 10 ? 0.08 : 0)
    set(screech.wave.frequency, 810 + c.v)
    set(noise.gain, 0.028 + Math.abs(c.v) * 0.0019 + c.hit * 2 + (Math.abs(c.d) > 9 ? 0.18 : 0))
  }
  return {
    unlock,
    update,
    beep,
    playBoost,
    playCrash,
    playWall,
    playWin,
    dispose() {
      ctx?.close().catch(() => {})
    },
    state: () => ctx?.state,
  }
}

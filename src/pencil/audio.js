import { gap } from './track.js'
export function audio(opt, p) {
  let ctx, master, voices, noise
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
    voices = Array.from({ length: 4 }, (_, i) => {
      const wave = ctx.createOscillator(),
        gain = ctx.createGain(),
        pan = ctx.createStereoPanner()
      wave.type = i === 3 ? 'sine' : p.tour ? 'sawtooth' : 'triangle'
      gain.gain.value = 0
      wave.connect(gain).connect(pan).connect(master)
      wave.start()
      return { wave, gain, pan }
    })
    const source = ctx.createBufferSource(),
      buf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
    const data = buf.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    source.buffer = buf
    source.loop = true
    noise = ctx.createGain()
    const low = ctx.createBiquadFilter()
    low.frequency.value = 1450
    source.connect(low).connect(noise).connect(master)
    source.start()
  }
  function beep(go) {
    if (!ctx) return
    const wave = ctx.createOscillator(),
      gain = ctx.createGain()
    wave.frequency.value = go ? 1040 : 620
    wave.connect(gain).connect(master)
    gain.gain.setValueAtTime(0.45, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + (go ? 0.63 : 0.25))
    wave.start()
    wave.stop(ctx.currentTime + 0.7)
  }
  function update(r, active) {
    if (!ctx) return
    const set = (prop, v) => prop.setTargetAtTime(v, ctx.currentTime, 0.035)
    set(master.gain, active && !p.mute ? opt.master * opt.effects * 0.53 : 0)
    if (!active) return
    const c = r.cars[0]
    r.cars.forEach((o, i) => {
      const { gain, wave, pan } = voices[i],
        v = Math.abs(o.v)
      set(pan.pan, Math.tanh((o.d - c.d) / 7))
      set(gain.gain, (i ? 0.068 / (1 + Math.abs(gap(o.s, c.s)) / 10) : 0.123) * Math.min(1, v * 0.18))
      set(
        wave.frequency,
        p.tour
          ? 44 + v * 1.45 + 5 * Math.sin(r.time * 47) + (o.boost ? 36 : 0)
          : 122 + v * 6 + (v % 13) * 3 + (o.boost ? 110 : 0),
      )
    })
    set(voices[3].gain.gain, c.acc < -17 || Math.abs(c.side) > 10 ? 0.08 : 0)
    set(voices[3].wave.frequency, 810 + c.v)
    set(noise.gain, 0.028 + Math.abs(c.v) * 0.0019 + c.hit * 2 + (Math.abs(c.d) > 9 ? 0.18 : 0))
  }
  return {
    unlock,
    update,
    beep,
    dispose() {
      ctx?.close().catch(() => {})
    },
    state: () => ctx?.state,
  }
}

export function audio(opt) {
  let ctx,
    bus,
    wind,
    beat = 0,
    clock,
    zone
  function note(freq, end, len, gain, type = 'sine', delay = 0) {
    if (!ctx || !clock || !gain) return
    const o = ctx.createOscillator(),
      a = ctx.createGain(),
      now = ctx.currentTime + delay
    o.type = type
    o.connect(a).connect(bus)
    o.frequency.setValueAtTime(freq, now)
    o.frequency.exponentialRampToValueAtTime(end, now + len)
    a.gain.setValueAtTime(0.0001, now)
    a.gain.linearRampToValueAtTime(gain, now + 0.014)
    a.gain.exponentialRampToValueAtTime(0.0001, now + len)
    o.start(now)
    o.stop(now + len + 0.03)
  }
  function tick() {
    bus.gain.value = opt.master
    wind.gain.value = 0.035 * opt.ambient
    const seq = [
      60, 64, 67, 69, 0, 67, 64, 0, 57, 60, 64, 67, 0, 64, 0, 0, 53, 57, 60, 62, 64, 0, 60, 0, 55, 59, 62, 67,
      0, 62, 0, 0,
    ]
    let f = 440 * 2 ** ((seq[beat % 32] - 69) / 12)
    if (seq[beat % 32]) note(f, f, 0.68, opt.music * 0.11, 'triangle')
    if (beat % 8 === 0) note(f / 2, f / 2, 1.75, opt.music * 0.11)
    if (beat % 13 === 2)
      for (let i = 0; i < 3; i++)
        note(1600 + i * 70, 2690 - i * 170, 0.14, opt.ambient * 0.038, 'sine', i * 0.18)
    if (beat % 47 === 9)
      for (let i = 0; i < 2; i++) note(1800, 1770, 0.84, opt.ambient * 0.049, 'sine', i * 0.2)
    if (beat % 33 === 1 && zone === 'home')
      for (let i = 0; i < 4; i++)
        note(i === 2 ? 690 : 507, 670, i === 3 ? 0.63 : 0.18, opt.ambient * 0.047, 'triangle', i * 0.17)
    if (zone === 'bridge' && beat % 3 === 1) note(347 + Math.random() * 260, 982, 0.074, opt.ambient * 0.023)
    if (['rice', 'garden', 'fair'].includes(zone) && beat % 7 === 0)
      for (let i = 0; i < 4; i++) note(3920, 4050, 0.074, opt.ambient * 0.016, 'sine', i * 0.108)
    if (zone === 'shop' && beat % 48 === 21)
      for (const [i, hz] of [983, 830].entries())
        note(hz, hz * 0.93, 0.52, opt.ambient * 0.033, 'sine', i * 0.17)
    if (zone === 'fair' && beat % 4 === 2) note(780, 820, 0.82, opt.ambient * 0.027)
    beat++
  }
  return {
    setZone(v) {
      zone = v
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
      const f = { horn: 391, bell: 1270, kick: 109, switch: 590 }[type]
      note(
        f,
        f * (type === 'kick' ? 0.43 : 1),
        type === 'bell' ? 1.35 : 0.17,
        opt.effects * 0.18,
        type === 'horn' ? 'sawtooth' : 'sine',
      )
      if (type === 'horn' || type === 'bell')
        note(f * 1.49, f * 1.48, 0.28, opt.effects * 0.084, 'triangle', 0.09)
    },
    step() {
      note(146, 62, 0.12, opt.effects * 0.155, 'triangle')
    },
  }
}

// Runs in the original frame, reads state but only plays via DOM events.
export async function act(id) {
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
  const canvas = [...document.querySelectorAll('canvas')].find(
    (c) => c.offsetWidth && c.id && c.id !== 'gn-fx-canvas' && !c.id.includes('coach'),
  )
  const { width: w, height: h, left, top } = canvas.getBoundingClientRect()
  const s = V14_ENGINES[id]?.st
  let x = w * 0.46,
    y = h * 0.64
  function event(type, a = x, b = y, el = canvas) {
    el.dispatchEvent(
      new PointerEvent(type, {
        bubbles: true,
        cancelable: true,
        pointerId: 7,
        pointerType: 'mouse',
        clientX: left + a,
        clientY: top + b,
        buttons: type === 'pointerup' ? 0 : 1,
      }),
    )
  }
  const tap = (a = x, b = y) => {
    event('pointerdown', a, b)
    event('pointerup', a, b)
  }
  const key = (code, type = 'keydown') =>
    dispatchEvent(new KeyboardEvent(type, { key: code, code, bubbles: true }))
  const center = (r) => tap(r.x + r.w / 2, r.y + r.h / 2)
  const check = (ok, label) => {
    if (!ok)
      throw Error(
        id +
          ' rejected ' +
          label +
          ' ' +
          JSON.stringify([s?.phase, canvas.id, document.querySelector('.overlay:not(.hidden)')?.id]),
      )
    return label
  }
  switch (id) {
    case 'karung':
      for (let i=0;i<250;i++){
          const skip=document.getElementById('btn-gn-coach-skip')
          if(skip?.offsetWidth)skip.click()
          if(kr.phase==='playing'&&kr.countdown<=0)break
          await sleep(80)
        }
      key('Space')
      await sleep(340)
      const charge = kr.player.charge
      key('Space', 'keyup')
      return check(charge > 0, 'charge and release hop')
    case 'domino': {
      for (let i = 0; i < 90; i++) {
        if (dm.phase === 'turn' && dm.players[dm.turnSeat]?.isHuman) {
          const r = dm.handRects.find((h) => {
            center(h)
            return dm.selectedIdx === h.idx
          })
          if (r) {
            const selected = dm.selectedIdx
            center(r)
            return check(selected === r.idx, 'select legal tile and tap again')
          }
          const pass = document.getElementById('btn-dm-pass')
          if (pass?.offsetWidth) {
            pass.click()
            return check(dm.phase !== 'turn' || dm.turnSeat !== 0, 'pass')
          }
        }
        await sleep(100)
      }
      throw Error('no legal tile: ' + dm.phase + ' ' + dm.turnSeat)
    }
    case 'remi':
      for (
        let i = 0;
        i < 100 && !(rm.phase === 'draw' && rm.players[rm.turnSeat]?.isHuman && rm.stockRect);
        i++
      )
        await sleep(100)
      center(rm.stockRect)
      return check(rm.phase !== 'draw', 'draw card')
    case 'catur':
      for (let ticks = 0; ticks < 5; ticks++) await new Promise((r) => requestAnimationFrame(r))
      for (const r of [
        0.62, 0.635, 0.65, 0.66, 0.6, 0.68, 0.57, 0.59, 0.69, 0.64, 0.7, 0.73, 0.75, 0.77, 0.79,
      ]) {
        tap(w * 0.529, h * r)
        if (s.selected && s.legalForSel.length) return 'select white piece with legal moves'
      }
      throw Error(
        'chess selection ' +
          JSON.stringify([
            s.phase,
            s.turn,
            s.aiThinking,
            s.anim,
            s.selected,
            s.allLegal?.length,
            w,
            h,
            canvas.id,
          ]),
      )
    case 'air':
      tap(0.39 * w, 0.89 * h)
      return check(ar.jetL > 0, 'left water jet')
    case 'gimbot': {
      const initial = s.cur.x
      key('ArrowLeft')
      return check(s.cur.x < initial, 'move block left')
    }
    case 'congklak': {
      const p = cgView.pits.find((p, i) => !p.isStore && i < cg.N && cg.board[i] > 0)
      tap(p.x, p.y)
      return check(cg.phase === 'sowing', 'sow seeds')
    }
    case 'sos': {
      const g = V14_ENGINES.sos.gridRect(),
        r = g.sz / s.spec.n / 2
      tap(g.x + r, g.y + r)
      return check(s.grid[0][0], 'write first cell')
    }
    case 'ulartangga':
      event('pointerdown', 0, 0, document.getElementById('btn-ut-act'))
      return check(s.busy, 'roll die')
    case 'buaya': {
      const p =
        byView.slots[
          Math.max(
            0,
            by.gators.findIndex((g) => g.state === 'up'),
          )
        ]
      tap(p.x, p.y)
      return check(by.swings.length, 'swing mallet')
    }
    case 'kelereng':
      x = klView.cx + state.shooter.x * klView.scale
      y = klView.cy + state.shooter.y * klView.scale
      break
  }
  const swipe = ['kaleng', 'wadah', 'gelang', 'botol', 'hockey'].includes(id)
  if (swipe) y = 0.818 * h
  event('pointerdown')
  const moved = swipe ? y - h * 0.36 : y + 100
  event('pointermove', x + 12, moved)
  const held = {
    kelereng: () => state.isDragging,
    beyblade: () => s.p1Drag.active,
    gearclash: () => s.p1Drag.active,
    billiard: () => s.drag.active,
    gasing: () => gs.isDragging,
    botol: () => bt.dragging,
    karambol: () => km.dragging,
    layangan: () => ly.holding,
    kaleng: () => kn.pointerId === 7,
    gelang: () => gl.pointerId === 7,
    wadah: () => wd.pointerId === 7,
    tutup: () => tt.dragging,
    hockey: () => hk.p1.pointerId === 7,
    bebek: () => bb.isAiming,
  }[id]()
  await sleep(56)
  event('pointerup', x + 12, moved)
  return check(
    held,
    {
      bebek: 'shoot and aim',
      hockey: 'move striker',
      layangan: 'steer kite',
      botol: 'move fishing line',
      tutup: 'aim disc',
      kaleng: 'swipe ball',
      gelang: 'swipe ring',
      wadah: 'swipe ping pong ball',
      billiard: 'aim and shoot cue',
      kelereng: 'pull and release marble',
      gasing: 'drag and release top',
      karambol: 'aim and release striker',
      beyblade: 'drag top',
      gearclash: 'steer vehicle',
    }[id],
  )
}

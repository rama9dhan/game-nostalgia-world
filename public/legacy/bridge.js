;(() => {
  const { sid, id, menu } = frameElement.dataset
  const send = (type, detail) => parent.postMessage({ type, id, sid, detail }, location.origin)
  window.gnReportWin = (game,won) => { if (game===id && won===true) send('win') }
  try {
    if (typeof worldOptions === 'undefined' || typeof HUB_GAMES === 'undefined') return send('error', 'missing-globals')
    if (!HUB_GAMES.some((g) => g.id === id) || gnViewToGameId(menu) !== id) return send('error', 'invalid-game')
    // Ensure capsule never locks any game inside Pulau Nostalgia World
    try {
      if (typeof gnCap !== 'undefined' && gnCap) gnCap.mode = 'all'
      if (typeof settings !== 'undefined' && settings) settings.unlockAll = true
    } catch (_) {}
    splashDone = true
    gnEnsureGame(id, () => {
      try {
        let card = document.querySelector('#hub-game-grid [data-game-id="' + id + '"]')
        if (!card && typeof renderHub === 'function') {
          renderHub()
          card = document.querySelector('#hub-game-grid [data-game-id="' + id + '"]')
        }
        if (card) card.click()
        if (activeView !== menu && typeof showView === 'function') {
          try { if (typeof currentGameId !== 'undefined') currentGameId = id } catch (_) {}
          showView(menu)
        }
        if (activeView !== menu || !_gnIsGameReady(id)) return send('error', 'view-mismatch:' + activeView + ':' + _gnIsGameReady(id))
        send('ready')
        new MutationObserver(() => {
          if (activeView === 'hub') send('exit')
        }).observe(views.hub, { attributes: true, attributeFilter: ['class'] })
      } catch (err) {
        console.error('[bridge launch]', err)
        send('error', String(err && err.message || err))
      }
    })
  } catch (err) {
    console.error('[bridge init]', err)
    send('error', String(err && err.message || err))
  }
  addEventListener(
    'keydown',
    (e) => {
      if (e.key !== 'Escape' || e.repeat) return
      const visible = (sel) => document.querySelector(sel)?.offsetWidth
      if (visible('#btn-gn-coach-skip')) document.querySelector('#btn-gn-coach-skip').click()
      else if (visible('#btn-pause-resume')) document.querySelector('#btn-pause-resume').click()
      else if (activeView === 'settings') document.querySelector('#btn-set-back').click()
      else if (!visible('.overlay:not(.hidden)')) {
        if (activeView === menu) send('exit')
        else if (gnViewToGameId(activeView) === id) openPauseMenu()
      }
    },
    true,
  )
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) return
    sound.ctx?.suspend().catch(() => {})
    if (
      activeView !== menu &&
      gnViewToGameId(activeView) === id &&
      !document.querySelector('.overlay:not(.hidden)')
    )
      openPauseMenu()
  })
  addEventListener('pagehide', () => {
    sound.ctx?.close().catch(() => {})
  })
})()

;(() => {
  const { sid, id, menu } = frameElement.dataset
  const send = (type) => parent.postMessage({ type, id, sid }, location.origin)
  if (typeof worldOptions === 'undefined' || typeof HUB_GAMES === 'undefined') return send('error')
  if (!HUB_GAMES.some((g) => g.id === id) || gnViewToGameId(menu) !== id) return send('error')
  // Boot builds the cards once. Do not start the hidden hub's intro, audio and timers.
  splashDone = true
  gnEnsureGame(id, () => {
    document.querySelector('#hub-game-grid [data-game-id="' + id + '"]').click()
    if (activeView !== menu || !_gnIsGameReady(id)) return send('error')
    send('ready')
    new MutationObserver(() => {
      if (activeView === 'hub') send('exit')
    }).observe(views.hub, { attributes: true, attributeFilter: ['class'] })
  })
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

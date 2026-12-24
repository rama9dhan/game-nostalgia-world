'use strict'
var worldEntry = window.frameElement?.dataset.id
if (worldEntry && /^[a-z]+$/.test(worldEntry)) {
  const pre = document.createElement('link')
  pre.rel = 'preload'
  pre.as = 'script'
  pre.href = 'js/games/' + worldEntry + '.js?v=253w3w3'
  document.head.append(pre)
}
function scopedStorage(name) {
  const prefix = 'gnw:242:',
    memory = new Map()
  try {
    const storage = window[name]
    for (let i = 0; i < storage.length; i++) {
      const k = storage.key(i)
      if (k.startsWith(prefix)) memory.set(k.slice(prefix.length), storage.getItem(k))
    }
  } catch {}
  return {
    get length() {
      return memory.size
    },
    key(i) {
      return [...memory.keys()][i] ?? null
    },
    getItem(k) {
      return memory.get(k) ?? null
    },
    setItem(k, v) {
      memory.set(k, String(v))
      try {
        window[name].setItem(prefix + k, String(v))
      } catch {}
    },
    removeItem(k) {
      memory.delete(k)
      try {
        window[name].removeItem(prefix + k)
      } catch {}
    },
  }
}
var worldLocal = scopedStorage('localStorage'),
  worldSession = scopedStorage('sessionStorage')
var worldOptions = JSON.parse(
  frameElement?.dataset.options || '{"lang":"id","master":1,"effects":1,"music":1}',
)
var previous
try {
  previous = JSON.parse(worldLocal.getItem('gn_settings_v1'))
} catch {}
worldLocal.setItem(
  'gn_settings_v1',
  JSON.stringify({ ...previous, lang: worldOptions.lang, langChosen: true, skippedNamePrompt: true, kuraSkin: (previous && previous.kuraSkin) || 'nostalgia', kuraComp: (previous && previous.kuraComp) || 'sakuga', mangaFx: (previous && previous.mangaFx !== undefined) ? previous.mangaFx : true }),
)
worldLocal.setItem('gn_capsule_v1', '{"mode":"all"}')
window.open = () => null
addEventListener(
  'click',
  (e) => {
    if (e.target.closest('a[href]')) e.preventDefault()
  },
  true,
)

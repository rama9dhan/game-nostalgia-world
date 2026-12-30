export function viewport(){
 const vv=window.visualViewport
 // Ignore transient zero and pinched viewports. On resume Android may expose a
 // half-height visual viewport for a few frames while the layout is already full.
 const editing=/^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName)
 const height=vv?.height&&vv.scale===1?(editing?vv.height:Math.max(innerHeight,vv.height)):innerHeight
 return {width:Math.max(1,Math.round(innerWidth)),height:Math.max(1,Math.round(height))}
}
let timers=[],frame=0
function layout(){
 if(document.hidden)return
 const {height}=viewport()
 document.documentElement.style.setProperty('--app-height',height+'px')
 window.dispatchEvent(new Event('nostalgia-layout'))
}
function restore(){
 timers.forEach(clearTimeout)
 cancelAnimationFrame(frame)
 layout()
 frame=requestAnimationFrame(layout)
 timers=[110,400,960].map(t=>setTimeout(layout,t))
}
for(const e of ['resize','pageshow','focus','orientationchange'])window.addEventListener(e,restore)
document.addEventListener('visibilitychange',restore)
window.visualViewport?.addEventListener('resize',restore)
restore()

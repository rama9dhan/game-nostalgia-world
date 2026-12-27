// Render both revisions from source with identical angles, lights and animation time.
import { page, browser, errors } from './browser.mjs'
import { build } from 'esbuild'
import { execFileSync } from 'node:child_process'
import { relative } from 'node:path'
import assert from 'node:assert/strict'
const baseline = '3b6aafc'
try {
  await page.setViewportSize({ width: 1960, height: 780 })
  for (const before of [true, false]) {
    const bundle = await build({
      stdin: {
        resolveDir: process.cwd(),
        contents: `
        import * as T from 'three'
        import {playerActor as actor} from './src/player.js'
        import {companions} from './src/companions.js'
        const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
        renderer.setSize(1960,390)
        const canvas=renderer.domElement
        if(${before}) document.body.replaceChildren()
        canvas.style.display='block'
        document.body.appendChild(canvas)
        const scene=new T.Scene()
        scene.background=new T.Color(0xffefd1)
        const sun=new T.DirectionalLight(0xffe4c4,2.5)
        sun.position.set(-1,3,2)
        scene.add(sun,new T.HemisphereLight(0xfffdf2,0xf7dcc0,1.76))
        const cam=new T.PerspectiveCamera(38,280/390,.03,20)
        renderer.setScissorTest(true)
        for(const [i,yaw] of [0,Math.PI,1.57,1.02,.32,-.43,-1.29].entries()){
          const g=new T.Group()
          scene.add(g)
          const hero=actor(g),gear=companions(g,{free:()=>true})
          gear.restore()
          gear.cat.active=i>=5
          gear.bike.active=i===6
          hero.root.rotation.y=yaw
          if(i===4)hero.greet()
          for(let tick=0;tick<45;tick++){
            gear.update(tick/60,hero.root,i===6?.067:0,false)
            hero.animate(tick/60,1/60,i===3?2.73:i===6?4:0,yaw,gear.state())
          }
          cam.position.set(0,1.18,i===6?3.5:2.78)
          cam.lookAt(0,.87,0)
          renderer.setViewport(i*280,0,279,389)
          renderer.setScissor(i*280,0,279,389)
          renderer.render(scene,cam)
          scene.remove(g)
        }
      `,
      },
      plugins: before
        ? [
            {
              name: 'previous',
              setup(ctx) {
                ctx.onLoad({ filter: /\/src\/.*\.js$/ }, ({ path }) => ({
                  contents: execFileSync('git', ['show', baseline + ':' + relative(process.cwd(), path)], {
                    encoding: 'utf8',
                  }),
                }))
              },
            },
          ]
        : [],
      bundle: true,
      write: false,
    })
    await page.addScriptTag({ content: bundle.outputFiles[0].text })
  }
  await page.screenshot({ path: 'evidence/comparison.jpg', quality: 96, timeout: 90000 })
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}

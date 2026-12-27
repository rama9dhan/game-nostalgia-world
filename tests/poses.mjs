// Render an unedited contact sheet of the in-game models with fixed sampling times.
import { page, browser, errors } from './browser.mjs'
import { build } from 'esbuild'
import assert from 'node:assert/strict'
try {
  const bundle = await build({
    stdin: {
      contents: `
    import * as T from 'three'
    import {playerActor as actor} from './src/player.js'
    import {companions} from './src/companions.js'
    window.inspectMotion=()=>{
      const canvas=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
      canvas.setSize(1680,1140)
      document.body.replaceChildren(canvas.domElement)
      const scene=new T.Scene()
      scene.background=new T.Color(0xe6dbc5)
      const sun=new T.DirectionalLight(0xffe2c9,2.4)
      sun.position.set(-1,3,2)
      scene.add(sun,new T.HemisphereLight(0xfffaf2,0xf4d4ae,1.75))
      const cam=new T.PerspectiveCamera(38,280/380,.03,20)
      cam.position.set(0,1.15,2.98)
      cam.lookAt(0,.865,0)
      canvas.setScissorTest(true)
      for(let row=0;row<3;row++){
        const g=new T.Group()
        scene.add(g)
        const rig=actor(g)
        if(row===2)cam.position.z=3.59
        let tick=0
        const turn=row===0?1.19:row===1?.2:-1.09
        rig.root.rotation.y=turn
        const gear=companions(g,{free:()=>true})
        gear.restore()
        gear.bike.active=row===2
        gear.cat.active=row===2
        if(row===1)rig.greet()
        for(let i=0;i<6;i++){
          const frame=row===0?28+5*i:row===1?3+16*i:16+3*i
          while(tick<frame){
            gear.update(tick/60,rig.root,.096,false)
            rig.animate(tick/60,1/60,row===0?2.73:row===1?0:6,turn,gear.state())
            rig.root.traverse(o=>{if(!Number.isFinite(o.rotation.x+o.rotation.y+o.rotation.z+o.position.y))throw Error('Invalid pose')})
            tick++
          }
          const x=i*280,y=(2-row)*380
          canvas.setViewport(x,y,279,379)
          canvas.setScissor(x,y,279,379)
          canvas.render(scene,cam)
        }
        scene.remove(g)
      }
      window.turnaround=()=>{
        const g=new T.Group()
        scene.add(g)
        const rim=new T.DirectionalLight(0xffd484,2.47)
        rim.position.set(2,3,-4)
        scene.add(rim)
        scene.background=new T.Color(0xf9eed9)
        const rig=actor(g)
        const record=(x,y,w,h,angle,d,height)=>{
          cam.aspect=w/h
          cam.fov=30
          cam.position.set(0,height+.18,d)
          cam.lookAt(0,height,0)
          cam.updateProjectionMatrix()
          rig.root.rotation.y=angle
          rig.animate(1,1/60,0,angle)
          canvas.setViewport(x,y,w,h)
          canvas.setScissor(x,y,w,h)
          canvas.render(scene,cam)
        }
        record(0,0,815,1140,-.39,2.11,1.235)
        record(815,0,865,1140,2.78,3.81,.855)
      }
    }`,
      resolveDir: process.cwd(),
    },
    bundle: true,
    write: false,
  })
  await page.setViewportSize({ width: 1680, height: 1140 })
  await page.addScriptTag({ content: bundle.outputFiles[0].text })
  await page.evaluate(() => window.inspectMotion())
  await page.screenshot({ path: 'evidence/poses.jpg', quality: 96 })
  await page.evaluate(() => window.turnaround())
  await page.screenshot({ path: 'evidence/surya.jpg', quality: 97 })
  assert.deepEqual(errors, [])
  console.log('18 poses with finite transforms, walking, wave and cycling')
} finally {
  await browser.close()
}

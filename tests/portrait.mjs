import {page,browser,errors} from './browser.mjs'
import {build} from 'esbuild'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
try{
 const result=await build({stdin:{resolveDir:process.cwd(),contents:`
   import * as T from 'three'
   import {playerActor,preloadPlayer} from './src/player.js'
   window.portrait=async()=>{
    await preloadPlayer()
    const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
    r.setSize(1360,680)
    r.setScissorTest(true)
    const s=new T.Scene(),cam=new T.OrthographicCamera(-.269,.269,.269,-.269,.01,10)
    s.background=new T.Color(0xb9dedc)
    const light=new T.DirectionalLight(0xffeedc,2.45)
    light.position.set(2,3,4)
    s.add(light,new T.HemisphereLight(0xffffff,0xffdccb,1.63))
    const hero=playerActor(s,{})
    for(let j=0;j<2;j++){
     for(let n=0;n<36;n++)hero.animate(n/60,1/60,j*4.5,0)
     s.updateMatrixWorld(true)
     const look=hero.joints.Head.bone.getWorldPosition(new T.Vector3())
     look.y+=.136
     for(const [i,ang] of [0,.76,-1.57,Math.PI].entries()){
      cam.position.set(look.x+2*Math.sin(ang),look.y+.07,look.z+2*Math.cos(ang))
      cam.lookAt(look)
      r.setScissor(i*340,(1-j)*340,340,340)
      r.setViewport(i*340,(1-j)*340,340,340)
      r.render(s,cam)
      if(i===0)r.render(s,cam)
     }
    }
    return r.domElement.toDataURL('image/jpeg',.97)
   }`},bundle:true,write:false})
 await page.addScriptTag({content:result.outputFiles[0].text})
 const data=await page.evaluate(()=>window.portrait())
 assert.deepEqual(errors,[])
 if(process.env.CAPTURES){
  await fs.mkdir(process.env.CAPTURES,{recursive:true})
  await fs.writeFile(process.env.CAPTURES+'/portrait.jpg',Buffer.from(data.split(',')[1],'base64'))
 }
 console.log('Idle and running, four views each')
}finally{await browser.close()}

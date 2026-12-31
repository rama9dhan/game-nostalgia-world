import * as T from 'three'
import {album} from '../src/personal.js'
import assert from 'node:assert/strict'
const writes=[]
const db={close(){},transaction(){
 const tx={objectStore:()=>({
  put(){writes.push(tx);return {}},
  get(){queueMicrotask(()=>tx.oncomplete());return {}}
 })}
 return tx
}}
globalThis.indexedDB={open(){
 const req={result:db};queueMicrotask(()=>req.onsuccess());return req
}}
const tick=()=>new Promise(done=>setImmediate(done))
function element(){
 const children=new Map()
 return {
  classList:{add(){}},append(){},setAttribute(){},toBlob(cb){cb({})},
  getContext(){return {fillRect(){},drawImage(src){assert.ok(src?.width)}}},
  querySelector(key){if(!children.has(key))children.set(key,element());return children.get(key)}
 }
}
globalThis.document={createElement:element}
globalThis.createImageBitmap=async()=>({width:300,height:400,close(){}})
const original=new T.Texture()
const frame=new T.Mesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({map:original}))
const book=album([frame],new EventTarget(),null,()=>{})
const panel=element()
book.edit(panel,0)
const field=panel.querySelector('input')
field.files=[{}]
const change=async()=>{field.onchange();await tick();return writes.shift()}
let before=new T.Texture().id
let req=await change()
assert.equal(frame.material.map,original)
req.error=Error('quota');req.onabort();await tick()
assert.equal(new T.Texture().id,before+1,'no allocation after failed write')
const stale=await change(),fresh=await change()
fresh.oncomplete();await tick()
const actual=frame.material.map
assert.ok(actual.isCanvasTexture)
let disposed=0
actual.addEventListener('dispose',()=>disposed++)
stale.oncomplete();await tick()
assert.equal(frame.material.map,actual)
assert.equal(new T.Texture().id,actual.id+1)
const pending=await change()
book.close();pending.oncomplete();await tick()
assert.equal(frame.material.map,actual)
assert.equal(new T.Texture().id,actual.id+2)
assert.equal(disposed,0)
actual.dispose()
console.log('Pending poster image, quota failure, stale request and close while saving passed')


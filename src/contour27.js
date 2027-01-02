import {Matrix4,Vector3} from 'three'
import {relief27} from './island.js'
// Scatter batches are in world coordinates. Lift instance origins, never their
// vertices. Small ordinary meshes move rigidly. Only wide baked batches need draping.
export function contour(root,skip){
 const v=new Vector3(),inv=new Matrix4(),m=new Matrix4(),size=new Vector3()
 root.updateMatrixWorld(true)
 function walk(o){
   if(o===skip||o.isSkinnedMesh||o.name==='VillageGround')return
   if(o.isMesh&&o.geometry?.attributes.position&&!o.material?.isShaderMaterial){
    const g=o.geometry
    if(!g.boundingBox)g.computeBoundingBox()
    inv.copy(o.matrixWorld).invert()
    if(o.isInstancedMesh){
     for(let i=0;i<o.count;i++){
       o.getMatrixAt(i,m);v.setFromMatrixPosition(m).applyMatrix4(o.matrixWorld)
       const h=relief27(v.x,v.z)
       if(h){v.y+=h;v.applyMatrix4(inv);m.setPosition(v);o.setMatrixAt(i,m)}
     }
     o.instanceMatrix.needsUpdate=true;o.boundingSphere=null
    }else{
     g.boundingBox.getSize(size)
     g.boundingBox.getCenter(v).applyMatrix4(o.matrixWorld)
     if(size.length()<95&&Math.abs(v.x)<53&&Math.abs(v.z)<55){
       if(Math.max(size.x,size.z)<2.75){
         const h=relief27(v.x,v.z)
         if(h){o.getWorldPosition(v);v.y+=h;o.position.copy(o.parent.worldToLocal(v));o.updateMatrixWorld(true)}
       }else{
         const geo=o.geometry=g.clone(),p=geo.attributes.position
         for(let i=0;i<p.count;i++){
           v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld)
           v.y+=relief27(v.x,v.z);v.applyMatrix4(inv)
           p.setXYZ(i,v.x,v.y,v.z)
         }
         geo.computeBoundingBox();geo.computeBoundingSphere()
       }
     }
    }
   }
   for(const child of o.children)walk(child)
 }
 walk(root)
}

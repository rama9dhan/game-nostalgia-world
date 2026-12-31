import * as T from 'three'

// The original rig ends at the wrist. For a hard contact, tuck the baked
// fingers into the palm and draw individual digits on that same wrist bone.
// Local X follows the handle, Y extends from wrist to knuckles, +Z curls.
export const barY=.066,pad=.016
export const gripRadius={wheel:.0225,bike:.017,vespa:.022,torch:.014,boat:.026,bajaj:.025}
export function centre(out,r){return out.set(0,barY,pad+r)}
const {cos,sin,PI}=Math
export function handGeometry(side,r,flat=false){
 const p=[],index=[],colors=[]
 const sides=14
 function loop(rows,point,flip=false){
  const base=p.length/3
  for(let i=0;i<rows;i++)for(let j=0;j<sides;j++){
   const a=2*PI*j/sides,[x,y,z,tone,nail=0]=point(i,a)
   p.push(x,y,z)
   colors.push(tone+nail*.05,tone*(.97+.29*nail),tone*(.96+.47*nail))
   if(i===0)continue
   const u=base+(i-1)*sides+j,v=base+(i-1)*sides+(j+1)%sides
   if(flip)index.push(u,v,u+sides,v,v+sides,u+sides)
   else index.push(u,u+sides,v,v,u+sides,v+sides)
  }
  // Cap the heel of each swept digit, including the exposed thumb root.
  for(let j=1;j<sides-1;j++){
   if(flip)index.push(base,base+j+1,base+j)
   else index.push(base,base+j,base+j+1)
  }
 }
 // Cross-sections in mm, including the fleshy heel of the thumb.
 const palm=[
  [-4,15,13,3],[4,22,19,3],[15,26,21,3],[28,31,20,2],
  [42,36,18,1],[53,37,16,0],[63,36,15,0],[69,34,14,0],[75,31,10,-2],[77,0,0,-1]
 ]
 loop(palm.length,(i,a)=>{
  const [y,w,h,z]=palm[i]
  const under=z+h*sin(a)
  const inset=side*cos(a)<0?Math.sin(PI*i/(palm.length-1)):0
  return [cos(a)*(w+2*inset)*.001,y*.001,Math.min(under,y>=53?15.83:under)*.001,.99-.075*sin(a)]
 })
 const centreZ=pad+r
 // The thumb passes behind the bar in opposition to the four finger pads.
 // Each row follows a circular arc. Tapering the last rings closes the tip.
 for(let k=0;k<5;k++){
  const thumb=k===4
  const base=[-.0268,-.0081,.0104,.0278,-.031][k]*side
  const width=[.0094,.0095,.009,.0081,.01145][k]
  const end=flat?(thumb?1.67:1.58):Math.min(thumb?2.44:3.34,[.089,.094,.089,.078,.066][k]/(r+.009))
  const start=thumb?.36:-.20
  const count=24,sign=thumb?-1:1
  loop(count+1,(i,a)=>{
   const u=i/count,phi=start+(end-start)*u
   const tip=T.MathUtils.smoothstep(u,.864,1)
   const f=Math.sqrt(Math.max(0,1-tip*tip))
   const bend=1+.068*cos(5*PI*u)-.078*u
   const radial=(thumb?.011:.00965)*bend
   const off=side*(thumb?-.013*sin(PI*u)+.011*u*u:-.0023*u*u)
   const lateral=base+off+cos(a)*width*f*(1-.065*u)
   const out=sin(a),nail=u>.7&&u<.963&&out>.62?1:0
   const depth=radial*(1+out*f)+.00016
   let y=barY+sign*sin(phi)*(r+depth),z=centreZ-cos(phi)*(r+depth)
   if(flat){
    // Wrap over the rounded phone edge and lay the fingertips along the glass.
    const t=Math.min(PI/2,start+(PI/2-start)*u/.50)
    y=barY+sign*sin(t)*(r+depth)
    z=centreZ-Math.max(0,cos(t))*(r+depth)+(.022+(k===1?.003:k===3?-.004:0))*Math.max(0,(u-.50)*2)
   }
   const shade=.89+.116*out-.06*(1-u)-.092*Math.pow(cos(u*PI*2.9),12)-.048*Math.pow(cos(a),6)
   if(r>.3){
    const length=[.068,.076,.069,.059,.057][k],lift=r===.4
    const baseY=thumb?.031:.061
    const xx=base+side*(thumb?-.035*u:(k-1.5)*u*(lift?.003:.009))
    const curl=lift?.026*u*u:.004*u*u
    return [xx+cos(a)*width*f*(1-.16*u),baseY+u*length*(thumb?.72:1),
     (thumb?.009+.02*u:curl-.002)+radial*out*f,shade,nail]
   }
   return [lateral,y,z,shade,nail]
  },!thumb)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.setIndex(index);g.computeVertexNormals()
 return g
}

export function fittedHands(mesh,skin){
 const parts=new Map()
 const mat=new T.MeshStandardMaterial({color:skin,vertexColors:true,roughness:.74,side:T.DoubleSide})
 mat.emissive.copy(mat.color)
 const grips=[1,-1].map(s=>{
  const bone=mesh.skeleton.bones.find(b=>b.name.endsWith(s>0?'LeftHand':'RightHand'))
  const obj=new T.Mesh(new T.BufferGeometry(),mat)
  obj.name=s>0?'LeftFingers':'RightFingers'
  obj.visible=false;obj.frustumCulled=false;obj.castShadow=true;bone.add(obj)
  return obj
 })
 return {
  update(state,uniform,tone=skin){
   if(tone!==skin){skin=tone;mat.color.set(tone);mat.emissive.copy(mat.color)}
   mat.emissiveIntensity=.024+.125*(state.night||0)
   const locked=state.fitted
   for(let j=0;j<2;j++){
    const r=locked?.[j]||0,model=grips[j]
    model.visible=!!r
    uniform.setComponent(j,+model.visible)
    if(!r)continue
    const key=Math.round(r*10000)*(j?-1:1)
    if(!parts.has(key))parts.set(key,handGeometry(j?-1:1,Math.abs(r),r<0))
    model.geometry=parts.get(key)
    model.layers.mask=mesh.layers.mask
   }
  },
  dispose(){
    for(const obj of grips)obj.removeFromParent()
    for(const g of parts.values())g.dispose()
    mat.dispose()
  }
 }
}

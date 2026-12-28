import * as T from 'three'

// A single instanced stem carries curved, ridged sepals, folded leaves and a two-tier flower.
export function blossoms(scene,spots,sway){
 const verts=[],colors=[],triangles=[]
 function ribbon(n,fn){
  const start=verts.length/3
  for(let j=0;j<=n;j++)for(let k=-1;k<=1;k++){
   const [x,y,z,c]=fn(j/n,k)
   verts.push(x,y,z);colors.push(c.r,c.g,c.b)
   if(j&&k>-1){
    const v=start+3*j+k+1
    triangles.push(v-4,v-3,v,v-4,v,v-1)
   }
  }
 }
 const {cos,sin,PI}=Math
 const colorset=[0xf14875,0xff8c43,0xffdd67,0xfff4c6,0xcf67cf]
 for(let v=0;v<colorset.length;v++){
  verts.length=colors.length=triangles.length=0
  const stem=new T.Color(0x4f8434),pollen=new T.Color(0xf6a017),petal=new T.Color(colorset[v])
  for(const a of [0,1.571])ribbon(4,(t,k)=>[.04*t*t+.007*k*cos(a),.348*t,.007*k*sin(a),stem])
  for(let i=0;i<5;i++){
   const a=i*2.39
   ribbon(4,(t,k)=>{
    const w=.049*k*sin(PI*t),r=(.162-.012*i)*t
    return [.004*i+cos(a)*r+sin(a)*w,.052+.046*i+.074*sin(2.2*t)-.25*Math.abs(w),sin(a)*r-cos(a)*w,stem.clone().multiplyScalar(.42+.83*t+.14*k)]
   })
  }
  for(let i=0;i<11;i++){
   const a=i*2.4,l=i<6?.096:.061
   ribbon(4,(t,k)=>{
    const w=l*k*.41*sin(2.96*t**1.43),r=t*l+.004
    return [.04+cos(a)*r+sin(a)*w,.342+l*(.35*t+.22*sin(t*4.3))+.32*Math.abs(w)+.016*(i>5?1:0)+.017*t*cos(a),sin(a)*r-cos(a)*w,pollen.clone().lerp(petal,Math.min(1,t*2.5)).multiplyScalar(.81+.42*t)]
   })
  }
  for(let i=0;i<6;i++){
   const a=i*2.39
   ribbon(2,(t,k)=>[.04+.016*t*cos(a),.351+.047*t,.016*t*sin(a)+.005*k,pollen])
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(verts,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setIndex(triangles);g.computeVertexNormals()
  const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  sway(m,.034,1.84)
  const rows=spots.filter((_,i)=>Math.floor(i/4)%colorset.length===v)
  const flowers=new T.InstancedMesh(g,m,rows.length),obj=new T.Object3D()
  rows.forEach(([x,z,s,yaw],i)=>{
   obj.position.set(x,0,z);obj.rotation.set(.09*cos(i),yaw,.17*sin(i*3));obj.scale.setScalar(s*1.12)
   obj.updateMatrix();flowers.setMatrixAt(i,obj.matrix)
  })
  flowers.receiveShadow=true;flowers.userData.snow=4;scene.add(flowers)
 }
}

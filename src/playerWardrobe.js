import { fittedHands } from './grasp.js'
// Two virtual hinge zones on the original skin. Compute the displacement
// in bind space once. The existing skeleton then carries it with each wrist.
function bendFingers(mesh){
 const g=mesh.geometry
 if(g.getAttribute('grasp'))return
 const {position,skinIndex,skinWeight}=g.attributes
 const delta=new T.BufferAttribute(new Float32Array(3*position.count),3)
 const tucked=new T.BufferAttribute(new Float32Array(3*position.count),3)
 const v=new T.Vector3(),u=new T.Vector3(),compact=new T.Vector3()
 for(const sign of [1,-1]){
  const i=mesh.skeleton.bones.findIndex(b=>b.name.endsWith(sign===1?'LeftHand':'RightHand'))
  if(i<0)continue
  const wrist=mesh.skeleton.boneInverses[i].clone().multiply(mesh.bindMatrix),back=wrist.clone().invert()
  for(let j=0;j<position.count;j++)for(let k=0;k<4;k++){
   if(skinIndex.getComponent(j,k)!==i||skinWeight.getComponent(j,k)<.36)continue
   v.fromBufferAttribute(position,j).applyMatrix4(wrist)
   // Keep the original skinned wrist and stow only the distal surface.
   const blend=T.MathUtils.smoothstep(v.y,-.002,.020)
   compact.set(v.x*.19,.013+.19*Math.max(0,v.y-.012),.002+v.z*.135)
   compact.lerpVectors(v,compact,blend).applyMatrix4(back).sub(u.fromBufferAttribute(position,j))
   tucked.setXYZ(j,compact.x,compact.y,compact.z)
   const thumb=T.MathUtils.smoothstep(-sign*v.x,.034,.058)
   const length=Math.max(0,v.y-.066+.033*thumb),r=.035
   const angle=Math.min(2.56,length/r)
   const depth=v.z-.025
   v.y+=Math.sin(angle)*(r-depth)-length
   v.z+=(1-Math.cos(angle))*(r-depth)
   v.x+=sign*thumb*.023*Math.sin(angle)
   v.applyMatrix4(back).sub(u.fromBufferAttribute(position,j))
   delta.setXYZ(j,v.x,v.y,v.z)
  }
 }
 g.setAttribute('grasp',delta)
 g.setAttribute('tucked',tucked)
}

import {layers} from './surfaces.js'
import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { appearance, outfits, complexions, hairColors } from './wardrobe.js'

// The supplied rig has one hand-painted atlas. Dye it in the fragment shader
// using the original unsmoothed rest coordinates, even during a moving pose.
// A negative dye means "keep the original texel".
function tint(material, style) {
  const dye = (value, base) => value === base ? new T.Color(-1, -1, -1) : new T.Color(value)
  const [shirt, trim, denim] = style.tint.map((value, i) => dye(value, outfits[0][i]))
  const skin = dye(complexions[style.skin], complexions[0])
  const hair = dye(hairColors[style.hairColor], hairColors[0])
  const hard=material.userData.hard={value:new T.Vector2()}
  const close=material.userData.close={value:new T.Vector2()}
  const glance=material.userData.glance={value:0}
  const eyes=material.userData.eyes={value:0}
  const face=material.userData.face={value:new T.Vector3()}
  material.customProgramCacheKey=()=>style.gender?'hero26-f':'hero26-m'
  material.onBeforeCompile = shader => {
    shader.uniforms.eyes=eyes;shader.uniforms.cottonTex={value:layers.cotton}
    shader.uniforms.threadTex={value:layers.weave}
    shader.uniforms.hardGrip=hard;shader.uniforms.closeHand=close;shader.uniforms.glance=glance;shader.uniforms.emotion=face
    for (const [key, value] of Object.entries({ shirt, trim, denim, skin, hair }))
      shader.uniforms[key] = { value }
    shader.vertexShader = 'attribute vec3 grasp,tucked;uniform vec2 closeHand,hardGrip; varying vec3 restPoint;\n' + shader.vertexShader
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nrestPoint=position;transformed+=mix(grasp*(position.x>0.?closeHand.x:closeHand.y),tucked,position.x>0.?hardGrip.x:hardGrip.y);')
    shader.fragmentShader = `
      varying vec3 restPoint;
      uniform sampler2D cottonTex,threadTex;
      uniform float eyes,glance; uniform vec3 emotion; uniform vec3 shirt, trim, denim, skin, hair;
      vec3 dyeCloth(vec3 base, vec3 dye, float intensity) {
        if (dye.r < 0.0) return base;
        return dye * clamp(intensity, 0.1, 1.9) + vec3(max(0.0, intensity - 1.0) * 0.06);
      }
    ` + shader.fragmentShader
      .replace('#include <map_fragment>', `
        #include <map_fragment>
        if(eyes>.5&&restPoint.y>1.006)discard;
        vec3 c = diffuseColor.rgb;

        // Recover the edge texel before mip filtering borrows a neighbour's dye.
        vec3 texel=textureLod(map,vMapUv,0.).rgb;
        float contrast=max(max(abs(c.r-texel.r),abs(c.g-texel.g)),abs(c.b-texel.b));
        float edgeAA=1.-smoothstep(.0023,.009,length(fwidth(vMapUv)));
        c=mix(c,texel,.78*edgeAA*smoothstep(.036,.21,contrast));
        float skinArea=smoothstep(.21,.41,c.r)*smoothstep(.06,.19,c.r-c.g)*(1.-smoothstep(.59,.79,c.b/max(.001,c.r)));
        float h = restPoint.y;
        float w = abs(restPoint.x);
        // Classify the high-resolution UV sample before the shaded mip blends with adjacent fabric.
        float locks=(1.-smoothstep(.055,.103,texel.g))*smoothstep(.004,.017,texel.r);
        bool isHair=locks>.48 && h>1.017 && (h>1.208 || restPoint.z<.054 || w>.109 && h>1.149);
        bool cotton=h>.531 && h<1.031 && w<.293 && texel.b>texel.r*1.36 && texel.g>texel.r*1.38 && texel.g>texel.b*.81;
        if(h>1.025 && h<1.212 && restPoint.z>.065 && c.b>c.r*1.22 && c.g>c.r*1.28)c=vec3(.78,.367,.17);
        if (h > 1.255 && (c.g > c.r || c.b > 0.2)) c = vec3(0.024,0.012,0.006);
        if (isHair && skinArea<.11 && c.r < 0.16 && c.g < 0.085)
   {
     float strand=sin(445.*restPoint.x+98.*h+8.*sin(28.*restPoint.z+24.*h));
     float sheen=smoothstep(1.19,1.35,h)*(.65+.35*strand);
     c=dyeCloth(c,hair,c.r/.024)*(.98+.09*strand)+vec3(.014,.008,.004)*sheen;
   }
        else if (c.r > 0.46 && c.g > c.b * 3.0 && c.g > 0.52 && h < 1.02 && w<.285)
          c = dyeCloth(c, trim, c.r);
        else if (c.r > 0.24 && c.r > c.g * 1.35 && c.b < c.r * 0.78)
          c = dyeCloth(c, skin, c.r / 0.91);
        else if (h > 0.32 && h < 0.586 && w < 0.18 && c.b > c.r * 1.22 && c.b > c.g * 1.17)
          c = dyeCloth(c, denim, c.b / 0.175);
        else if (cotton && c.g > c.r * 1.28 && c.b > c.r * 1.31)
          c = dyeCloth(c, shirt, c.g / 0.35);
        vec3 flesh=skin.r<0.?vec3(.79,.371,.17):skin;
        if (restPoint.z>.077 && h>1.02){
          // Symmetric brow in bind space. Keep the fringe (in front of the
          // forehead) and the eyelids outside the correction patch.
          if(w>.019 && w<.104 && h>1.182 && h<1.211 && restPoint.z<.142-3.32*w*w){
            float u=clamp((w-.028)/.064,0.,1.);
            float profile=1.1972+.005*sin(3.14159*u)-.0081*u*u+.0015*emotion.y;
            float width=.0068*(1.-.78*smoothstep(.4,1.,u));
            float edge=length(vec2(max(0.,max(.029-w,w-.091)),h-profile));
            float curve=1.-smoothstep(width-.00053,width+.00064,edge);
            float zone=smoothstep(.019,.024,w)*(1.-smoothstep(.094,.103,w))
              *smoothstep(1.182,1.186,h)*(1.-smoothstep(1.207,1.211,h));
            vec3 skinBase=mix(flesh*.98,c,smoothstep(.28,.64,c.r));
            vec3 browColor=hair.r<0.?vec3(.030,.012,.005):hair*.78;
            c=mix(c,mix(skinBase,browColor,curve),zone);
      c*=1.-.074*curve*sin(930.*w+525.*h);
    }
    if(h>1.041&&h<1.156&&skinArea>.38){
      float blush=1.-smoothstep(0.,1.,length(vec2((w-.086)/.038,(h-1.099)/.026)));
      c=mix(c,vec3(.94,.288,.184),blush*${style.gender?'.245':'.118'});
          }
          vec2 eye=vec2((w-.060)/.034,(h-1.151)/.026);
          // Upper lid travels farther. The two fronts meet on one curved lash line.
          if(length(eye)<1.13 && emotion.x>.003){
            float f=emotion.x;
            float lid=.012-.18*eye.x*eye.x+.037*emotion.y;
            float span=sqrt(max(0.,1.17-eye.x*eye.x));
            float hi=mix(span,lid,f),lo=mix(-span,lid,f*f);
            float aa=clamp(fwidth(eye.y)*.64,.034,.145);
            float cover=smoothstep(-aa,aa,max(eye.y-hi,lo-eye.y));
            float lash=1.-smoothstep(.033,.062+aa,abs(eye.y-hi));
            vec3 tone=flesh*mix(.84,1.014,smoothstep(-.15,.81,eye.y));
            float mask=(1.-smoothstep(.915,1.116,length(eye)))*smoothstep(.0,.19,f);
            c=mix(c,mix(tone,vec3(.048,.021,.015),lash),mask*max(cover,lash));
            skinArea=mix(skinArea,1.,cover*mask);
          }
          float smile=(h-1.076)-w*w*5.55;
          float lip=(1.-smoothstep(.033,.04,w))*(1.-smoothstep(.001,.003+emotion.z*.003*(1.-smoothstep(.01,.035,w)),abs(smile)));
          float lower=1.-smoothstep(.008,.017,abs(smile));
          c=mix(c,flesh,lower*emotion.y*(1.-smoothstep(.027,.042,w))*.66);
          c=mix(c,vec3(.255,.044,.016),lip*emotion.y*.92);
          float mouth=1.-smoothstep(.69,1.,length(vec2(w/.021,(h-1.075)/.0085)));
          c=mix(c,vec3(.148,.041,.022),mouth*emotion.z*.76);
          c+=vec3(.058,.009,.003)*emotion.y*(1.-smoothstep(.0,.03,length(vec2(w-.083,h-1.111))));
        }
        diffuseColor.rgb = c;
      `)
      .replace('#include <roughnessmap_fragment>', `
        #include <roughnessmap_fragment>
        float fabric=cotton||h>.323&&h<.57&&w<.18&&skinArea<.21?1.:0.;
        vec2 garmentUV=vMapUv*9.;
        vec2 woven=texture2D(threadTex,garmentUV).rg;
        float threads=sin(restPoint.x*1300.)*sin(restPoint.y*1520.);
        roughnessFactor=mix(roughnessFactor,.37+.46*woven.g+.025*threads,fabric*.86);
        roughnessFactor=mix(roughnessFactor,.58,skinArea*.71);
      `)
      .replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        vec2 weave=texture2D(cottonTex,garmentUV).xy*2.-1.;
        normal=normalize(normal+vec3(weave*.39*fabric,0.));`)
      .replace('#include <aomap_fragment>',`
        #include <aomap_fragment>
        reflectedLight.indirectDiffuse*=mix(1.,woven.r,fabric*.71);
        // Real-time skin approximation: wrap the terminator and scatter warm backlight
        // through thinner regions such as the ear rim. Keep eye whites and hair intact.
        #if NUM_DIR_LIGHTS > 0
         vec3 keyDir=directionalLights[0].direction;
         float scatter=clamp((.41-dot(normal,keyDir))*.81,0.,1.);
         float ear=smoothstep(.094,.149,abs(restPoint.x))*smoothstep(1.,1.09,restPoint.y);
         float transmission=pow(max(0.,dot(normalize(vViewPosition),-keyDir)),3.);
         float thickness=.043+(.067+.157*ear)*transmission;
         reflectedLight.indirectDiffuse+=min(vec3(2.),directionalLights[0].color)*diffuseColor.rgb*vec3(1.,.418,.242)*skinArea*scatter*thickness;
        #endif`)
      .replace('#include <opaque_fragment>', `
        float contour=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),3.);
        vec3 outline=vec3(.056,.045,.033);
        #if NUM_DIR_LIGHTS > 0
          float graze=smoothstep(-.17,.72,dot(normal,directionalLights[0].direction));
          outline+=min(vec3(1.9),directionalLights[0].color)*.133*graze;
        #endif
        outgoingLight+=outline*contour*smoothstep(.24,1.19,restPoint.y);
        #include <opaque_fragment>
      `)
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance *= diffuseColor.rgb;')
  }
}

// Rigid accessories follow the animated Head joint. Batch the entire set
// into one indexed mesh so small details add a single draw call.
function accessories(model, style) {
  const { hat, hood, glasses, gender } = style
  if (!(hat || hood || glasses || gender)) return null
  const parts = []
  function shape(geometry, color, x, y, z, width = 1, height = 1, depth = 1, tilt = 0) {
    geometry.scale(width, height, depth).rotateZ(tilt).translate(x, y, z)
    const count = geometry.attributes.position.count
    const rgb = new Float32Array(count * 3)
    const c = new T.Color(color)
    for (let i = 0; i < count; i++) c.toArray(rgb, i * 3)
    geometry.setAttribute('color', new T.BufferAttribute(rgb, 3))
    parts.push(geometry)
    return geometry
  }
  function bead(...args) {
    shape(new T.SphereGeometry(1, 14, 9), ...args)
  }
  function cord(points, color, radius, closed = false) {
    const path = new T.CatmullRomCurve3(points.map(p => new T.Vector3(...p)), closed)
    shape(new T.TubeGeometry(path, closed ? 32 : 12, radius, 6, closed), color, 0, 0, 0)
  }
  const pi = Math.PI
  const hair = hairColors[style.hairColor]
  const yellow = 0xffbd36, rose = 0xd23a4d
  const scarf = hat >= 4 && hat <= 6
  if (gender && !scarf && !hood) {
    for (const s of [-1, 1]) {
      bead(hair, .124 * s, 1.145, -.104, .046, .065, .062)
      // Temple curls and tucked side bangs follow the existing head joint.
      for(let i=0;i<4;i++){
       const u=i*.009
       cord([[s*(.078+u),1.263,.094],[s*(.119+u*.47),1.208,.076],[s*(.133+u*.38),1.153,.04],[s*(.131+u*.28),1.09-.006*i,.061]],hair,.009-i*.001)
      }
      // Fan out the locks and taper each one toward its tip.
      for (let j = -2; j <= 2; j++) {
        const path = new T.CatmullRomCurve3([
          new T.Vector3(.13 * s, 1.134, -.105),
          new T.Vector3((.157 + .008 * j) * s, 1.069, -.117 + .007 * j),
          new T.Vector3((.172 + .012 * j) * s, 1.004, -.093 + .011 * j),
          new T.Vector3((.155 + .014 * j) * s, .944 + .012 * j * j, -.076 + .012 * j),
        ])
        const lock = new T.TubeGeometry(path, 12, .021, 8)
        const v = new T.Vector3()
        const positions = lock.attributes.position
        for (let k = 0; k < positions.count; k++) {
          const u = Math.floor(k / 9) / 12
          v.fromBufferAttribute(positions, k).lerp(path.getPointAt(u), u ** 4)
          positions.setXYZ(k, v.x, v.y, v.z)
        }
        lock.computeVertexNormals()
        shape(lock, new T.Color(hair).multiplyScalar(.98 + j * .09), 0, 0, 0)
      }
      bead(style.tint[1]||rose, .145 * s, 1.111, -.104, .041, .019, .047)
      bead(yellow, .16 * s, 1.111, -.061, .011, .011, .011)
    }
  }
  if (hood || scarf) {
    const fabric = hood ? style.tint[1] : [style.tint[0], 0xf3dec1, 0x23385c][hat - 4]
    const hem = new T.Color(fabric).multiplyScalar(hood ? 1.3 : .86)
    const opening = scarf ? .713 : .879
    // Add room at the crown for the silhouette of the original hair spikes.
    const drape = geometry => {
      const p = geometry.attributes.position
      for (let i = 0; i < p.count; i++) {
        const top = T.MathUtils.smoothstep(p.getY(i), 1.178, 1.281)
        p.setX(i, p.getX(i) * (1 + .028 / .19 * top))
        p.setZ(i, (p.getZ(i) + .012) * (1 + .024 / .216 * top) - .012)
      }
      geometry.computeVertexNormals()
    }
    const shell = new T.SphereGeometry(1, 38, 22, 0, pi * 2, opening, pi - opening)
    drape(shape(shell.rotateX(pi / 2), fabric, 0, 1.178, -.012, .19, .251, .216))
    const ring = new T.TorusGeometry(1, .055, 8, 48)
    drape(shape(ring, hem, 0, 1.178, .216 * Math.cos(opening) - .011,
      .19 * Math.sin(opening), .251 * Math.sin(opening), .169))
    if (scarf) {
      bead(fabric, 0, .994, .029, .157, .069, .121)
      cord([[-.131,1.023,.095],[-.077, .989,.149],[.025,.983,.155],[.113,1.042,.127]], hem,.012)
      cord([[.138,1.056,.098],[.081,1.016,.151],[.014,.977,.157],[-.094,.953,.108]], fabric,.015)
      bead(yellow, .083, 1.022, .164, .014, .014, .008)
    } else {
      cord([[-.098,.998,.067],[-.118,.976,.037],[-.133,.97,-.035],[-.109,.97,-.128]], hem,.014)
      cord([[.098,.998,.067],[.118,.976,.037],[.133,.97,-.035],[.109,.97,-.128]], hem,.014)
    }
  } else if (hat === 1 || hat === 2) {
    const cap = hat === 1 ? 0xc8312c : 0x1d548c
    const top = new T.SphereGeometry(1, 32, 14, 0, pi * 2, 0, pi / 2)
    shape(top, cap, 0, 1.243, 0, .193, .183, .207)
    shape(new T.CylinderGeometry(1, 1, 1, 32), cap, 0, 1.238, 0, .194, .023, .208)
    bead(0xffe4a1, 0, 1.229, .188, .167, .01, .106)
    bead(cap, 0, 1.235, .188, .17, .012, .107)
    bead(cap, 0, 1.427, 0, .019, .011, .019)
    bead(yellow, 0, 1.311, .191, .031, .032, .012)
    bead(0xfff4dc, 0, 1.311, .199, .017, .017, .007)
  } else if (hat === 3) {
    shape(new T.CylinderGeometry(.86, 1, 1, 36), 0x1e202a, 0, 1.329, 0, .192, .196, .215)
    shape(new T.CylinderGeometry(.99, 1, 1, 36), 0x474354, 0, 1.25, 0, .194, .015, .216)
    shape(new T.CylinderGeometry(.99, 1, 1, 36), 0x38333d, 0, 1.265, 0, .191, .005, .213)
  } else if (hat === 7) {
    for (const s of [-1, 1]) bead(rose, .105 + .034 * s, 1.324, .118, .038, .025, .022, .28 * s)
    bead(yellow, .105, 1.324, .137, .016, .016, .015)
  } else if (hat === 8) {
    const points = []
    for (let i = -4; i <= 4; i++) {
      const a = i * .34
      const x = .18 * Math.sin(a), y = 1.24 + .153 * Math.cos(a), z = .086
      points.push([x, y, z])
      for (let j = 0; j < 5; j++) {
        const b = 2 * pi * j / 5
        bead(0xfff6df, x + .018 * Math.sin(b), y + .018 * Math.cos(b), z,
          .011, .016, .009, -b)
      }
      bead(yellow, x, y, z + .011, .011, .011, .008)
    }
    cord(points, 0x488649, .009)
  }
  if (glasses) {
    const color = [0, 0x282031, 0xa97824, 0x802448][glasses]
    for (const s of [-1, 1]) {
      const points = []
      for (let i = 0; i < 20; i++) {
        const a = 2 * pi * i / 20
        const flare = glasses === 3 ? Math.pow(Math.max(0, Math.cos(a - .62)), 9) * .015 : 0
        points.push([s * (.053 + .04 * Math.cos(a) + flare),
          1.149 + .036 * Math.sin(a) + flare, .155 - .007 * Math.cos(a)])
      }
      cord(points, color, .0037, true)
      cord([[.092 * s, 1.151, .148], [.131 * s, 1.151, .109], [.129 * s, 1.145, .003]], color, .0037)
    }
    cord([[-.014, 1.153, .162], [0, 1.16, .166], [.014, 1.153, .162]], color, .0037)
  }
  const head = model.getObjectByName('mixamorigHead')
  head.updateWorldMatrix(true, false)
  const geometry = mergeGeometries(parts)
  geometry.applyMatrix4(head.matrixWorld.clone().invert())
  const material = new T.MeshStandardMaterial({
    vertexColors: true, roughness: .72, side: T.DoubleSide,
  })
  const mesh = new T.Mesh(geometry, material)
  mesh.castShadow = true
  head.add(mesh)
  return mesh
}

export function dress(model, config) {
  const settings = appearance(config)
  const mesh = model.getObjectByName('Mesh_0')
  const material = mesh.material = mesh.material.clone()
  mesh.castShadow = true
  mesh.receiveShadow = true
  material.emissive.setHex(0xffefdf)
  material.emissiveIntensity = .025
  material.map.anisotropy = 12
  bendFingers(mesh)
  tint(material, settings)
  const fitted=fittedHands(mesh,settings.skin?complexions[settings.skin]:0xea9c6a)
  let blinkAge=0,nextBlink=2.12,blinks=0,breathing=0
  const head=model.getObjectByName('mixamorigHead')
  const gear = accessories(model, settings)
  return {
    view(pov){material.userData.eyes.value=pov?1:0;if(gear)gear.visible=!pov},
    react(t,state,pace,dt){
      const grip=state.wheel||state.cycle||state.water==='boat'||state.drive?1:state.wild==='bird'?.27:state.wild==='hen'?.44:state.catCam?.49:state.grip?.54:state.phone?.68:0
      fitted.update(state,material.userData.hard.value,settings.skin?complexions[settings.skin]:0xea9c6a)
      const hand=material.userData.close.value
      hand.x=T.MathUtils.damp(hand.x,grip,18,dt)
      hand.y=T.MathUtils.damp(hand.y,state.torch ? .08*state.torch : grip,18,dt)
      const gaze=state.selfie?0:Math.sin(t*1.27)*.065+Math.tanh(Math.sin(t*.94)*6)*.068
      material.userData.glance.value=T.MathUtils.damp(material.userData.glance.value,gaze,9,dt)
      const u=material.userData.face.value
      blinkAge+=dt
      if(blinkAge>nextBlink+.212){
       blinkAge=0;blinks++
       nextBlink=blinks%7===0?.29:2.35+1.68*(.5+.5*Math.sin(blinks*1.93))
      }
      const blink=T.MathUtils.smoothstep(blinkAge,nextBlink-.098,nextBlink)*(1-T.MathUtils.smoothstep(blinkAge,nextBlink+.029,nextBlink+.209))
      breathing+=dt*(2.19+.42*Math.min(4,pace))
      const breath=state.inhale||0
      const grin=state.flight?.86:state.selfie||state.pet?.98:state.grip?.78:state.water==='surf'||state.vault?.86:state.water==='swim'?.46:state.mood==='curious'?.35:.27
      u.x=Math.max(blink,.086*breath)
      u.y=T.MathUtils.damp(u.y,grin+.069*Math.sin(1.39*t)+.09*Math.sin(.69*t),5.6,dt)
      u.z=T.MathUtils.damp(u.z,Math.max(breath,((pace>3.2||state.selfie)?.38:.054)*(.5+.5*Math.sin(breathing))),8,dt)
    },
    light(night) { material.emissiveIntensity = .042 + .37 * night },
    dispose() {
      fitted.dispose()
      material.dispose()
      gear?.geometry.dispose()
      gear?.material.dispose()
    },
  }
}

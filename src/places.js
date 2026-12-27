import {badge,finishToys} from './craft.js'
import {
  group,
  tile,
  bake,
  box,
  ball,
  cyl,
  pole,
  hoop,
  sign,
  shadow,
  crate,
  bucket,
  stool,
  jar,
  bottle,
  wood,
  dark,
  light,
  white,
  red,
  yellow,
  blue,
  teal,
  ink,
  pi,
  pick,
  rnd,
} from './art.js'
import { plant } from './land.js'
import { games } from './registry.js'
const colors = [red, teal, yellow, blue, 0xf98746]
function stand(g, x, y, z, w, d) {
  for(let j=-2;j<=2;j++) box(g,j%2?wood:0x9e5736,x,y,z+j*d/5,w,.11,d/5-.004,.046).userData.tile=1
  for(const i of [-1,1]){
    for(const j of [-1,1]){
      const u=x+i*(w*.5-.128),v=z+j*(d*.5-.128)
      cyl(g,dark,u,.305,v,.101,.61,1.35,8)
      for(const h of [.074,.492]){
       cyl(g,wood,u,h,v,.148,.084,1.14,8)
       cyl(g,0xe3a557,u,h+.026,v,.159,.017,1,10)
      }
      pole(g,wood,[u,.27,v],[u-i*.22,.56,v],.061)
    }
    pole(g,dark,[x+i*(w*.5-.13),y*.26,z-(d*.5-.13)],[x+i*(w*.5-.13),y*.26,z+(d*.5-.13)],.058)
    box(g,wood,0,.555,i*(d*.5-.082),w-.15,.105,.062,.06)
  }
  pole(g, dark, [x - (w * 0.5 - 0.13), y * 0.26, z], [x + (w * 0.5 - 0.13), y * 0.26, z], 0.046)
}
function spot(scene, { id, x, z, title }, block) {
  const g = group(scene, x, 0, z)
  const field = ['kelereng', 'gasing', 'layangan', 'karung'].includes(id),
    fair = ['botol', 'gelang', 'kaleng', 'wadah'].indexOf(id)
  const w = id === 'congklak' || id === 'billiard' || id === 'hockey' ? 2.11 : 1.64
  if (!field && fair === -1) {
    stand(g, 0, 0.66, 0, w, 1.16)
    shadow(g, 0, 0, w * 1.55, 1.97, 0.079)
    block(x, z, w, 1.16)
  }
  const trim=[0x226963,0x92472b,0x26496c,0x9c3d49,0x795436][games.findIndex(o=>o.id===id)%5]
  if(!field&&fair<0){
    const h=.492
    box(g,trim,0,h,.558,w-.14,.218,.05,.07)
    badge(g,id,title[0],h,.609,w*.675,false)
    for(const s of [-1,1]){
      for(let j=0;j<3;j++){
       const d=.071-j*.012
       box(g,j%2?light:yellow,(w*.43-j*.061)*s,h,.592,d,d,.031,.075).rotation.z=pi/4
      }
      pole(g,light,[s*.22,.475,.568],[s*.43,.329,.567],.019)
    }
  }else if(field){
    // Woven rattan play mats, corner marker pennants and stitched binding.
    const radius=id==='kelereng'?1.16:id==='layangan'?.47:.93
    cyl(g,0xdeaa67,0,.009,0,radius*2,.016,1,36).userData.tile=1
    for(const r of [.88,.94,1])hoop(g,r===.94?trim:light,0,.021,0,radius*r,.014)
    const ax=id==='layangan'?-.48:.71
    pole(g,wood,[ax,0,-.45],[ax,.94,-.45],.041)
    for(let j=0;j<7;j++)box(g,j%3?trim:yellow,ax-.026-.052*j,.792,-.45,.055,.275*(1-j/8),.027,.016)
    ball(g,yellow,ax,.971,-.45,.09)
  }
  if (fair !== -1) {
    // The textured canopy and its counter are part of the Meshy stand.
    g.position.z += .38
    g.position.y = .12
    for(let j=0;j<10;j++){
      const px=(j-4.5)*.227
      box(g,j%2?trim:0xffc354,px,.656,.368,.226,.25,.073,.12)
      ball(g,white,px,.698,.41,.052,.055,.028,7)
    }
    for(let j=0;j<3;j++)ball(g,[red,blue,yellow][j],(j-1)*.205,.88,.256,.159,.165,.159)
    for (let i = 0; i < 3; i++)
      for (let j = 0; j <= (fair === 2 ? i : 0); j++) {
        const a = fair === 2 ? (j - i * 0.5) * 0.37 : (i - 1) * 0.615,
          h = 0.793 + (fair === 2 ? 2 - i : 0) * 0.33
        cyl(g, pick(colors), a, h + 0.16, 0, 0.31, 0.32, fair === 3 ? 1.27 : 1)
        if (fair < 2) cyl(g, teal, a, h + 0.443, 0, 0.143, 0.294)
        hoop(g, white, a, h + 0.323, 0, fair === 3 ? 0.2 : 0.155)
      }
    if (id === 'botol') {
      box(g,teal,0,.667,-.119,2.28,.27,1.036,.085)
      for(let j=-2;j<=2;j++){
        const u=.425*j
        cyl(g,[0x42736c,0x4a8197][Math.abs(j)%2],u,.98,-.367,.232,.368,.92)
        cyl(g,0x365645,u,1.21,-.367,.107,.193)
        cyl(g,0xfef5c3,u,.985,-.367,.237,.13)
        hoop(g,yellow,u,1.31,-.367,.056,.009)
      }
      // Detailed bamboo fishing rod + wire hook ring poised over upright bottles
      pole(g, wood, [-0.88, 0.84, 0.36], [-0.15, 1.88, 0.02], 0.028)
      pole(g, white, [-0.15, 1.88, 0.02], [-0.15, 1.44, 0.02], 0.008)
      hoop(g, yellow, -0.15, 1.38, 0.02, 0.08, 0.018, true)
    }
    if (id === 'gelang') {
      // Stacked colorful tossing rings beside the pegged bottles
      const ringCols = [red, yellow, teal, blue, 0xf27e42]
      for (let r = 0; r < 5; r++) hoop(g, ringCols[r], -0.82, 0.82 + r * 0.055, 0.28, 0.18, 0.026)
      hoop(g, yellow, 0.0, 1.02, 0.0, 0.19, 0.028)
    }
    if (id === 'kaleng') {
      // Soft throwing beanbags/balls lined up on counter edge in front of 6-can pyramid
      for (let b = 0; b < 3; b++) ball(g, [red, yellow, white][b], -0.45 + b * 0.45, 0.88, 0.42, 0.15)
    }
    if (id === 'wadah') {
      // Extra prize cups + white/orange ping-pong balls ready to bounce
      for (let b = 0; b < 4; b++) ball(g, b % 2 ? white : 0xff9b38, -0.52 + b * 0.34, 0.86, 0.4, 0.11)
    }
  } else if (field) {
    if (id === 'karung') {
      // Authentic Balap Karung lane: chalk tracks, checkered finish tape, corner poles & cuffed burlap sacks
      for (let i = -1; i <= 1; i++) box(g, white, i * 0.99, 0.015, -1.4, 0.05, 0.019, 4.32)
      for (let i = 0; i < 8; i++) box(g, i % 2 ? red : white, (i - 3.5) * 0.25, 0.027, 0.7, 0.25, 0.021, 0.24)
      for (const s of [-1, 1]) {
        // Start/finish wooden flags
        pole(g, wood, [s * 1.05, 0, 0.7], [s * 1.05, 1.25, 0.7], 0.036)
        box(g, s === 1 ? red : yellow, s * 1.05 + 0.16, 1.12, 0.7, 0.3, 0.18, 0.02)
        // Detailed burlap sack with rolled cuff, twine tie & woven stripes
        cyl(g, 0xc79a64, s * 0.5, 0.36, 0, 0.62, 0.72, 0.92, 12)
        cyl(g, 0xa87a45, s * 0.5, 0.36, 0, 0.635, 0.06, 0.94, 12)
        hoop(g, 0xb88952, s * 0.5, 0.72, 0, 0.295, 0.058)
        cyl(g, dark, s * 0.5, 0.725, 0, 0.51, 0.025, 1, 12)
      }
    } else if (id === 'layangan') {
      // Detailed Indonesian Layangan (diamond kite with bamboo cross-spars, colorful panels, tail bows & kenur spool!)
      pole(g, white, [0, 0.22, 0], [1, 3.12, -1], 0.016)
      const k = group(g, 1, 3.12, -1)
      k.rotation.z = 0.74
      k.rotation.x = -0.26
      // Four vibrant diamond paper panels
      for (let i = 0; i < 4; i++)
        box(k, colors[i], i % 2 ? 0.235 : -0.235, i > 1 ? 0.235 : -0.235, 0, 0.46, 0.46, 0.045)
      // Bamboo cross spars (rangka bambu)
      box(k, wood, 0, 0, 0.03, 0.94, 0.042, 0.028)
      box(k, wood, 0, 0, 0.03, 0.042, 0.94, 0.028)
      // Flowing ribbon tail with alternating paper bows
      for (let i = 0; i < 8; i++) {
        const tx = -0.46 - i * 0.125, ty = -0.44 - i * 0.125
        box(k, i % 2 ? red : white, tx, ty, 0, 0.16, 0.08, 0.03).rotation.z = (i % 2 ? 0.4 : -0.4)
      }
      // Wooden kenur/gelasan spool with wound string on the ground
      cyl(g, wood, 0, 0.22, 0, 0.32, 0.44, 1, 14)
      cyl(g, white, 0, 0.22, 0, 0.34, 0.26, 1, 14)
      for (const y of [0.04, 0.4]) cyl(g, dark, 0, y, 0, 0.39, 0.055, 1, 14)
    } else if (id === 'kelereng') {
      // Authentic Kelereng arena: crisp white chalk ring + inner target circle + glossy swirled glass marbles + shooter gundu + tin can!
      hoop(g, white, 0, 0.024, 0, 1.22, 0.042)
      hoop(g, 0xfff0c8, 0, 0.022, 0, 0.48, 0.022)
      const marbleColors = [0x1e88e5, 0xe53935, 0x43a047, 0xfbc02d, 0x00acc1, 0x8e24aa, 0xf4511e, 0x26a69a, 0x3949ab]
      const marbleSpots = [
        [0, 0], [0.22, 0.12], [-0.22, 0.1], [0.14, -0.22], [-0.18, -0.2],
        [0.42, -0.04], [-0.4, 0.24], [0.06, 0.36], [-0.08, -0.42],
      ]
      for (let i = 0; i < marbleSpots.length; i++) {
        const [mx, mz] = marbleSpots[i]
        const mc = marbleColors[i % marbleColors.length]
        // Glossy glass marble + inner cat's-eye swirl + crisp top specular dot
        ball(g, mc, mx, 0.095, mz, 0.185, 0.185, 0.185, 12)
        ball(g, 0xffffff, mx + 0.025, 0.11, mz - 0.015, 0.11, 0.055, 0.09, 8)
        ball(g, white, mx - 0.036, 0.165, mz + 0.036, 0.048, 0.048, 0.048, 8)
      }
      // Larger prized shooter marble ("gundu") poised at front edge of chalk circle
      ball(g, 0x00bcd4, 0.0, 0.12, 1.04, 0.24, 0.24, 0.24, 14)
      ball(g, 0xffe082, 0.02, 0.13, 1.03, 0.14, 0.07, 0.12, 8)
      ball(g, white, -0.05, 0.21, 1.09, 0.058, 0.058, 0.058, 8)
      // Vintage tin jar holding spare marbles beside the ring
      cyl(g, red, -1.06, 0.16, 0.72, 0.26, 0.32, 1, 12)
      cyl(g, yellow, -1.06, 0.16, 0.72, 0.27, 0.11, 1, 12)
      hoop(g, white, -1.06, 0.32, 0.72, 0.13, 0.02)
    } else {
      // Authentic Indonesian Gasing (traditional turned wooden spinning tops with metal tips, colored stripes & coiled string!)
      hoop(g, white, 0, 0.024, 0, 1.2, 0.04)
      hoop(g, 0xe8c488, 0, 0.021, 0, 0.56, 0.02)
      const gasingSpots = [
        [-0.46, 0.12, red, yellow, 0.16],
        [0.04, -0.18, blue, white, -0.1],
        [0.5, 0.22, teal, 0xffc857, 0.2],
      ]
      for (const [gx, gz, colA, colB, tilt] of gasingSpots) {
        const top = group(g, gx, 0.02, gz)
        top.rotation.z = tilt
        // Steel spinning pin (paku gasing)
        cyl(top, 0xcfd8dc, 0, 0.055, 0, 0.045, 0.11, 0.2, 10)
        // Lower tapered hardwood body
        cyl(top, wood, 0, 0.18, 0, 0.26, 0.16, 0.42, 14)
        // Wide painted belly with decorative racing stripe
        cyl(top, colA, 0, 0.31, 0, 0.34, 0.12, 1.05, 14)
        cyl(top, colB, 0, 0.31, 0, 0.352, 0.036, 1.02, 14)
        // Upper shoulder taper
        cyl(top, light, 0, 0.41, 0, 0.28, 0.09, 0.55, 14)
        // Top knob/stem (kepala gasing)
        cyl(top, dark, 0, 0.5, 0, 0.09, 0.11, 1.15, 12)
        ball(top, colA, 0, 0.56, 0, 0.095, 0.06, 0.095, 10)
      }
      // Coiled hemp launching string (tali gasing) beside the circle
      hoop(g, 0xd9be8c, 0.92, 0.035, 0.72, 0.21, 0.026)
      hoop(g, 0xc7a872, 0.92, 0.06, 0.72, 0.15, 0.022)
    }
  } else if (['air', 'gimbot'].includes(id)) {
    // Detailed 90s/2000s handheld console: Water Ring Toss (Air) & Brick Game (Gimbot)
    const c = id === 'air' ? 0x2a86c8 : 0xd6453a
    box(g, c, 0, 1.06, 0, 0.86, 0.68, 0.21, 0.19)
    for(const j of [-1,1])ball(g,c,.372*j,.925,0,.216,.373,.24)
    box(g, dark, 0, 1.13, 0.092, 0.68, 0.43, 0.04, 0.03)
    box(g, id === 'air' ? 0x9ceeff : 0x9eb87e, 0, 1.13, 0.112, 0.62, 0.37, 0.02)
    if (id === 'air') {
      // Twin water pegs + colorful floating rings + big yellow push buttons
      for (const s of [-1, 1]) {
        pole(g, white, [s * 0.16, 0.96, 0.125], [s * 0.16, 1.24, 0.125], 0.024)
        cyl(g, yellow, s * 0.26, 0.82, 0.115, 0.15, 0.07, 1, 12).rotation.x = pi / 2
      }
      for (let i = 0; i < 6; i++)
        hoop(g, colors[i % colors.length], (i - 2.5) * 0.095, 1.03 + (i % 3) * 0.085, 0.135, 0.046, 0.016, true)
    } else {
      // Classic Brick Game D-pad, action buttons & falling tetromino blocks on LCD
      box(g, yellow, -0.26, 0.83, 0.115, 0.15, 0.055, 0.05)
      box(g, yellow, -0.26, 0.83, 0.115, 0.055, 0.15, 0.05)
      ball(g, yellow, 0.22, 0.85, 0.115, 0.095, 0.095, 0.06)
      ball(g, 0x3b82f6, 0.32, 0.79, 0.115, 0.095, 0.095, 0.06)
      // Tetromino pixel blocks on screen
      for (const [bx, by] of [[-0.08, 1.02], [0, 1.02], [0.08, 1.02], [0, 1.09], [-0.14, 1.22], [-0.07, 1.22], [-0.07, 1.15]])
        box(g, ink, bx, by, 0.128, 0.062, 0.062, 0.015)
    }
  } else if (id === 'bebek') {
    box(g,teal,0,1.39,-.43,2.03,1.37,.131,.085)
    for(let row=0;row<2;row++){
      const y=1.06+row*.456
      box(g,wood,0,y-.091,-.265,1.98,.067,.32)
      for(let j=-2;j<=2;j++){
        const x=j*.366
        ball(g,yellow,x,y,-.213,.288,.191,.134)
        ball(g,yellow,x+.071,y+.115,-.213,.17)
        ball(g,red,x+.164,y+.096,-.204,.096,.055,.099)
        ball(g,ink,x+.106,y+.138,-.139,.032)
        ball(g,white,x-.034,y,-.152,.136,.069,.044)
      }
    }
    for(const x of [-.5,.5]){
      const gun=group(g,x,.786,.343)
      gun.rotation.x=.27
      box(gun,red,0,.097,.031,.122,.132,.456,.11)
      box(gun,blue,0,.009,.146,.115,.194,.113,.15).rotation.x=-.35
      pole(gun,teal,[0,.119,.067],[0,.119,-.37],.076)
      pole(gun,yellow,[0,.119,-.38],[0,.119,-.312],.093)
    }
  } else if (id === 'buaya') {
    box(g,red,0,.85,0,1.72,.36,1.06,.099)
    box(g,teal,0,1.035,0,1.681,.059,1.025,.11)
    for(let k=0;k<6;k++){
      const x=(k%3-1)*.494,z=k<3?-.245:.214
      cyl(g,0xffc950,x,1.068,z,.371,.012,1,24)
      cyl(g,0x2c1b24,x,1.081,z,.306,.017,1,24)
      if(k===0||k===2||k===4){
        const h=k===4?1.163:1.237
        ball(g,0x975c3a,x,h,z,.279,.309,.251)
        for(const s of [-1,1]){
          ball(g,0x60372c,x+s*.107,h+.094,z,.088)
          ball(g,ink,x+s*.051,h+.026,z+.112,.036)
        }
        ball(g,0xffdeb3,x,h-.032,z+.117,.123,.089,.058)
        ball(g,ink,x,h-.018,z+.153,.045)
      }
    }
    pole(g,wood,[.76,1.094,.531],[.64,1.36,-.102],.083)
    pole(g,red,[.451,1.36,-.102],[.845,1.36,-.102],.232)
    for(const x of [.48,.82])pole(g,yellow,[x,1.36,-.102],[x+.032,1.36,-.102],.245)
  } else if (['beyblade', 'gearclash'].includes(id)) {
    if (id === 'beyblade') {
      // Concave Beyblade stadium with raised colored walls, launch pockets & 2 detailed multi-layer spinning tops
      cyl(g, 0x1e2c42, 0, 0.77, 0, 1.38, 0.12, 1.06, 20)
      cyl(g, 0x2a4568, 0, 0.83, 0, 1.18, 0.04, 1, 20)
      hoop(g, 0x3b82f6, 0, 0.89, 0, 0.66, 0.075)
      hoop(g, yellow, 0, 0.855, 0, 0.34, 0.02)
      for (const [bx, bz, c1, c2] of [[-0.28, 0.08, red, yellow], [0.28, -0.06, 0x0ea5e9, white]]) {
        cyl(g, 0xcfd8dc, bx, 0.88, bz, 0.14, 0.07, 0.35, 10) // spin tip + weight disk
        cyl(g, c1, bx, 0.94, bz, 0.32, 0.06, 1.08, 8) // attack ring
        cyl(g, c2, bx, 0.985, bz, 0.14, 0.04, 1, 8) // bit chip
      }
    } else {
      // Gear Clash / Mini 4WD Tamiya oval track with guardrails & 2 detailed racing cars with rollers & spoilers!
      box(g, 0x2b303a, 0, 0.77, 0, 1.48, 0.08, 0.98, 0.06)
      hoop(g, yellow, 0, 0.83, 0, 0.44, 0.045)
      for (const [cx, cz, col, rot] of [[-0.3, 0.14, red, 0.25], [0.3, -0.14, teal, -2.85]]) {
        const car = group(g, cx, 0.86, cz)
        car.rotation.y = rot
        box(car, col, 0, 0.04, 0, 0.24, 0.1, 0.42, 0.04)
        box(car, white, 0, 0.1, -0.02, 0.14, 0.06, 0.18, 0.03)
        box(car, yellow, 0, 0.11, -0.19, 0.24, 0.04, 0.06) // rear wing spoiler
        for (const sx of [-0.14, 0.14])
          for (const sz of [-0.13, 0.13]) cyl(car, ink, sx, 0.01, sz, 0.08, 0.05, 1, 10).rotation.z = pi / 2
      }
    }
  } else if (id === 'congklak') {
    // Authentic carved Indonesian wooden Papan Congklak: boat-shaped board, 2 big end lumbung, 14 carved holes & cowrie shells!
    box(g, 0xb86624, 0, 0.8, 0, 1.98, 0.16, 0.62, 0.18)
    box(g, 0xd98438, 0, 0.89, 0, 1.9, 0.045, 0.54, 0.12)
    // Two big end storehouses (lumbung)
    for (const s of [-1, 1]) {
      cyl(g, dark, s * 0.78, 0.915, 0, 0.3, 0.03, 1, 14)
      for (let k = 0; k < 3; k++)
        ball(g, k % 2 ? white : 0xf4d8a8, s * 0.78 + (k - 1) * 0.05, 0.94, (k % 2 ? 0.04 : -0.04), 0.068)
    }
    // 7 pairs of carved cups with clustered congklak seeds
    for (let i = -3; i <= 3; i++)
      for (const s of [-1, 1]) {
        const hx = i * 0.19, hz = s * 0.14
        cyl(g, dark, hx, 0.915, hz, 0.15, 0.025, 1, 12)
        ball(g, white, hx - 0.022, 0.938, hz, 0.054)
        ball(g, 0xf2cfa0, hx + 0.024, 0.938, hz + 0.018, 0.052)
      }
  } else if (id === 'sos' || id === 'tutup') {
    box(g, white, 0, 0.76, 0, 1.2, 0.075, 0.88, 0.02)
    if (id === 'tutup') {
      // Jentik Tutup Botol: tabletop flicking ring + colorful serrated metal bottle caps!
      hoop(g, ink, 0, 0.805, 0, 0.36, 0.018)
      const capSpots = [
        [0, 0, red], [-0.22, 0.14, blue], [0.24, -0.1, yellow], [-0.14, -0.22, teal], [0.16, 0.2, 0xf27e42],
      ]
      for (const [cx, cz, cc] of capSpots) {
        cyl(g, cc, cx, 0.822, cz, 0.13, 0.042, 1.08, 12)
        cyl(g, white, cx, 0.845, cz, 0.085, 0.008, 1, 10)
      }
    } else {
      // SOS notebook grid + blue gridlines + inked marks + detailed yellow pencil with pink eraser!
      for (let i = 0; i < 6; i++) box(g, 0x6ba4d9, 0, 0.803, i * 0.13 - 0.32, 1.04, 0.01, 0.014)
      for (let j = 0; j < 7; j++) box(g, 0x6ba4d9, j * 0.15 - 0.45, 0.803, 0, 0.014, 0.01, 0.72)
      hoop(g, red, -0.15, 0.812, -0.06, 0.045, 0.012)
      hoop(g, blue, 0.15, 0.812, 0.07, 0.045, 0.012)
      // Pencil with pink eraser & sharpened tip
      const pen = group(g, 0.64, 0.805, 0)
      pen.rotation.y = -0.18
      box(pen, yellow, 0, 0, 0, 0.05, 0.045, 0.72, 0.01)
      box(pen, 0xf28ba8, 0, 0, -0.39, 0.05, 0.045, 0.08, 0.01)
      cyl(pen, light, 0, 0, 0.4, 0.05, 0.09, 0.25, 8).rotation.x = pi / 2
    }
  } else if (id === 'domino' || id === 'remi') {
    if (id === 'domino') {
      // Authentic Indonesian Gaple domino chain with center divider & red/black pips
      const chain = [
        [-0.48, 0.05, 0.08], [-0.16, 0.02, 0.02], [0.16, -0.02, -0.04], [0.46, 0.1, 1.48], [0.14, 0.28, 1.56],
      ]
      for (const [dx, dz, rot] of chain) {
        const a = group(g, dx, 0.76, dz)
        a.rotation.y = rot
        box(a, white, 0, 0, 0, 0.3, 0.065, 0.16, 0.03)
        box(a, ink, 0, 0.036, 0, 0.016, 0.008, 0.14)
        for (const px of [-0.08, 0.08]) ball(a, px < 0 ? red : ink, px, 0.038, 0, 0.044, 0.012, 0.044)
      }
    } else {
      // Remi: central draw stack + fanned playing cards with red/black suit pips
      box(g, red, -0.38, 0.79, 0, 0.24, 0.11, 0.34, 0.02)
      box(g, white, -0.38, 0.848, 0, 0.22, 0.01, 0.32)
      for (let i = 0; i < 4; i++) {
        const a = group(g, -0.02 + i * 0.22, 0.76 + i * 0.008, Math.sin(i * 1.4) * 0.08)
        a.rotation.y = -0.35 + i * 0.24
        box(a, white, 0, 0, 0, 0.24, 0.03, 0.35, 0.02)
        ball(a, i % 2 ? red : ink, 0, 0.02, 0, 0.08, 0.01, 0.08)
      }
    }
  } else if (id === 'catur' || id === 'ulartangga') {
    // Wooden framed board
    box(g, wood, 0, 0.72, 0, 1.22, 0.06, 1.22, 0.02)
    for (let i = 0; i < 8; i++)
      for (let j = 0; j < 8; j++) {
        const a = (i - 3.5) * 0.137,
          b = (j - 3.5) * 0.137
        box(g, id === 'catur' ? ((i + j) % 2 ? dark : white) : colors[(i + j * 3) % colors.length], a, 0.75, b, 0.137, 0.035, 0.137)
        if (id === 'catur' && (j === 0 || j === 1 || j === 6 || j === 7)) {
          const c = j <= 1 ? ink : white
          const isPawn = j === 1 || j === 6
          const hScale = isPawn ? 0.72 : (i === 3 || i === 4) ? 1.22 : 1.0
          cyl(g, c, a, 0.79, b, 0.1, 0.04, 0.86, 10)
          cyl(g, c, a, 0.845 * (isPawn ? 0.97 : 1), b, 0.072, 0.095 * hScale, 0.52, 10)
          ball(g, c, a, 0.79 + 0.115 * hScale, b, 0.076, 0.076, 0.076, 10)
          if (!isPawn && (i === 3 || i === 4)) cyl(g, yellow, a, 0.99, b, 0.035, 0.055, 1.4, 8)
        }
      }
    if (id === 'ulartangga') {
      // 3D Ladders (tangga) with rungs, sculpted green/red snakes, 4 player pawns & white dice!
      for (const [x1, z1, x2, z2] of [[-0.36, 0.34, -0.08, -0.26], [0.12, 0.28, 0.38, -0.24]]) {
        for (const off of [-0.04, 0.04]) pole(g, wood, [x1 + off, 0.785, z1], [x2 + off, 0.785, z2], 0.015)
        for (let r = 1; r <= 4; r++) {
          const u = r / 5
          const rx = x1 + (x2 - x1) * u, rz = z1 + (z2 - z1) * u
          pole(g, light, [rx - 0.045, 0.785, rz], [rx + 0.045, 0.785, rz], 0.012)
        }
      }
      // Sculpted wavy snake across center
      for (let s = 0; s < 7; s++) {
        const u = s / 6
        ball(g, s % 2 ? 0x2e8b57 : 0x4caf50, -0.26 + u * 0.56, 0.79, -0.32 + u * 0.62 + Math.sin(u * pi * 2) * 0.08, 0.072, 0.045, 0.072, 8)
      }
      // 4 colorful player pawns (pion) + white dotted dice
      for (const [px, pz, pc] of [[-0.42, 0.42, red], [-0.28, 0.42, blue], [0.02, 0.12, yellow], [0.26, -0.14, teal]]) {
        cyl(g, pc, px, 0.83, pz, 0.09, 0.12, 0.48, 10)
        ball(g, pc, px, 0.91, pz, 0.072, 0.072, 0.072, 8)
      }
      box(g, white, 0.44, 0.825, 0.38, 0.13, 0.13, 0.13, 0.025)
      ball(g, ink, 0.44, 0.895, 0.38, 0.032, 0.01, 0.032)
    }
  } else if (id === 'billiard') {
    // Detailed Billiard Table: green baize felt, rich mahogany rails, 6 pockets, racked triangle of balls, white cue ball & 2 cue sticks!
    box(g, 0x1e6b48, 0, 0.77, 0, w - 0.16, 0.085, 1.02)
    for (const s of [-1, 1]) {
      box(g, dark, 0, 0.84, 0.525 * s, w, 0.14, 0.095, 0.02)
      box(g, dark, (w * 0.5 - 0.045) * s, 0.84, 0, 0.095, 0.14, 1.12, 0.02)
    }
    // 6 dark corner & side pockets
    for (const px of [-w * 0.45, 0, w * 0.45])
      for (const pz of [-0.46, 0.46]) cyl(g, ink, px, 0.82, pz, 0.11, 0.04, 1, 10)
    // Racked colorful triangle of billiard balls + white cue ball
    const bCols = [yellow, blue, red, 0x8e24aa, 0xf4511e, 0x2e7d32, ink, 0xd81b60, 0x00acc1, yellow]
    let bi = 0
    for (let row = 0; row < 4; row++)
      for (let col = 0; col <= row; col++) {
        const bx = 0.22 + row * 0.115
        const bz = (col - row * 0.5) * 0.125
        ball(g, bCols[bi++ % bCols.length], bx, 0.865, bz, 0.115, 0.115, 0.115, 10)
      }
    ball(g, white, -0.52, 0.865, 0, 0.115, 0.115, 0.115, 10)
    // Cue stick resting along the front rail
    pole(g, light, [-0.88, 0.925, 0.46], [0.76, 0.925, 0.48], 0.028, 0.65)
    pole(g, dark, [-0.88, 0.925, 0.46], [-0.36, 0.925, 0.466], 0.032)
  } else if (id === 'hockey') {
    // Detailed Air Hockey Table: icy blue rink, red center line & face-off circle, goal slots, 2 mallets & white puck!
    box(g, 0x3b9ae1, 0, 0.77, 0, w - 0.16, 0.085, 1.02)
    box(g, red, 0, 0.818, 0, 0.035, 0.01, 0.96)
    hoop(g, white, 0, 0.82, 0, 0.28, 0.018)
    for (const s of [-1, 1]) {
      box(g, dark, 0, 0.84, 0.525 * s, w, 0.14, 0.09, 0.02)
      box(g, dark, (w * 0.5 - 0.045) * s, 0.84, 0, 0.09, 0.14, 1.1, 0.02)
      box(g, ink, (w * 0.47) * s, 0.83, 0, 0.05, 0.08, 0.36) // goal slot
      // Pusher mallet (handle + disk)
      cyl(g, s === 1 ? red : yellow, s * 0.62, 0.835, 0.05 * s, 0.2, 0.04, 1, 12)
      cyl(g, s === 1 ? red : yellow, s * 0.62, 0.88, 0.05 * s, 0.075, 0.07, 1, 10)
    }
    cyl(g, white, 0.08, 0.83, -0.06, 0.13, 0.032, 1, 12) // puck
  } else {
    // Detailed Karambol Board: smooth cream plywood, dark wood frame, 4 corner pockets, red center circle, coins, red queen & striker!
    box(g, 0xf2d9ab, 0, 0.77, 0, w - 0.16, 0.085, 1.02)
    for (const s of [-1, 1]) {
      box(g, dark, 0, 0.84, 0.525 * s, w, 0.14, 0.09, 0.02)
      box(g, dark, (w * 0.5 - 0.045) * s, 0.84, 0, 0.09, 0.14, 1.1, 0.02)
    }
    for (const px of [-w * 0.43, w * 0.43])
      for (const pz of [-0.43, 0.43]) cyl(g, ink, px, 0.82, pz, 0.12, 0.035, 1, 10)
    hoop(g, red, 0, 0.818, 0, 0.24, 0.015)
    // Center red Queen + ring of alternating white & black karambol coins + yellow striker
    cyl(g, red, 0, 0.83, 0, 0.11, 0.034, 1, 12)
    for (let k = 0; k < 6; k++) {
      const ang = (k * pi * 2) / 6
      cyl(g, k % 2 ? white : ink, Math.cos(ang) * 0.13, 0.83, Math.sin(ang) * 0.13, 0.105, 0.034, 1, 12)
    }
    cyl(g, yellow, -0.45, 0.834, 0.26, 0.145, 0.04, 1, 12) // striker
  }
  if(['bebek','buaya'].includes(id))badge(g,id,title[0],.504,.62,1.63,false)
  if(field)badge(g,id,title[0],1.15,-.456,1.22,true)
  if(fair>=0)badge(g,id,title[0],.617,.46,1.22,false)
  finishToys(g,id)
  bake(g)
}
export function places(scene, block) {
  for (const g of games) spot(scene, g, block)
  const p = group(scene)
  for (const [x, z] of [
    [-4.46, 10.3],
  ]) {
    block(x, z, 0.09, 0.09)
  }
  for (let i = 0; i < 27; i++) {
    const a = (i) => [-6 + i * 0.46, 3.47 - 0.79 * Math.abs(Math.sin((i * pi) / 13)), 26.91]
    pole(p, ink, a(i), a(i + 1), 0.026)
  }
  for (const u of [-1, 1]) cyl(p, wood, u * 6, 1.73, 26.91, 0.074, 3.46)
  // Hanging laundry removed from Lapangan to keep the field open and tidy
  // Old Bakso cart moved into Pasar Malam food row (replacing Sate Ayam); spot (-14.4, 26.1) now hosts Mini 4WD next to Pangkalan Bajaj
  bake(p)
}

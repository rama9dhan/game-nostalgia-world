import * as T from 'three'
import { group, shadow } from './art.js'
import { complexions, appearance, hairColors, exprNames } from './wardrobe.js'

const W = 48
const H = 64
const COLS = 8 // S, SW, W, NW, N, NE, E, SE
const ROWS = 5 // idle0, idle1, walk1, walk2, greet
const OUTLINE = 0x24171a

const npcOutfits = [
  [0x367da1, 0xece0c8, 0x3c4745],
  [0xc4573c, 0xf4b574, 0x673938],
  [0xe5917b, 0x8f383b, 0x4b6d81],
  [0x477468, 0x294338, 0x433a3a],
  [0xf4c365, 0xe88844, 0x303450],
  [0x424a5e, 0x962f31, 0x4a535a],
  [0x478161, 0xeee0af, 0x3f3442],
  [0xfff1d7, 0xc49461, 0x9f3e35],
  [0xb06445, 0x684033, 0x303146],
  [0x8c688c, 0x693c60, 0x2a4143],
]

function shadeHex(hex, k) {
  const r = Math.max(0, Math.min(255, Math.round(((hex >> 16) & 255) * k)))
  const g = Math.max(0, Math.min(255, Math.round(((hex >> 8) & 255) * k)))
  const b = Math.max(0, Math.min(255, Math.round((hex & 255) * k)))
  return (r << 16) | (g << 8) | b
}

function mixHex(a, b, t) {
  const r = Math.round(((a >> 16) & 255) * (1 - t) + ((b >> 16) & 255) * t)
  const g = Math.round(((a >> 8) & 255) * (1 - t) + ((b >> 8) & 255) * t)
  const bl = Math.round((a & 255) * (1 - t) + (b & 255) * t)
  return (r << 16) | (g << 8) | bl
}

function hexStr(hex) {
  return '#' + (hex & 0xffffff).toString(16).padStart(6, '0')
}

// Fast integer pixel buffer for a single 48x64 sprite frame
function makeBuf() {
  const data = new Int32Array(W * H)
  data.fill(-1)
  const px = (x, y, c) => {
    const ix = Math.round(x),
      iy = Math.round(y)
    if (ix >= 0 && ix < W && iy >= 0 && iy < H) data[iy * W + ix] = c
  }
  const rect = (x, y, w, h, c) => {
    const x0 = Math.max(0, Math.round(x)),
      y0 = Math.max(0, Math.round(y))
    const x1 = Math.min(W, Math.round(x + w)),
      y1 = Math.min(H, Math.round(y + h))
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) data[j * W + i] = c
  }
  const ell = (cx, cy, rx, ry, c) => {
    const x0 = Math.max(0, Math.floor(cx - rx)),
      x1 = Math.min(W - 1, Math.ceil(cx + rx))
    const y0 = Math.max(0, Math.floor(cy - ry)),
      y1 = Math.min(H - 1, Math.ceil(cy + ry))
    const rx2 = rx * rx || 1,
      ry2 = ry * ry || 1
    for (let j = y0; j <= y1; j++) {
      const dy = j - cy
      for (let i = x0; i <= x1; i++) {
        const dx = i - cx
        if ((dx * dx) / rx2 + (dy * dy) / ry2 <= 1.0) data[j * W + i] = c
      }
    }
  }
  const line = (x0, y0, x1, y1, c, thick = 1) => {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1)
    for (let s = 0; s <= steps; s++) {
      const x = x0 + ((x1 - x0) * s) / steps
      const y = y0 + ((y1 - y0) * s) / steps
      if (thick > 1) rect(x - 0.5, y - 0.5, thick, thick, c)
      else px(x, y, c)
    }
  }
  const outline = (col = OUTLINE) => {
    const out = new Int32Array(data)
    for (let y = 1; y < H - 1; y++) {
      for (let x = 1; x < W - 1; x++) {
        const idx = y * W + x
        if (data[idx] !== -1) continue
        if (
          data[idx - 1] !== -1 ||
          data[idx + 1] !== -1 ||
          data[idx - W] !== -1 ||
          data[idx + W] !== -1
        ) {
          out[idx] = col
        }
      }
    }
    data.set(out)
  }
  const flush = (ctx, ox, oy) => {
    for (let y = 0; y < H; y++) {
      let x = 0
      while (x < W) {
        const c = data[y * W + x]
        if (c === -1) {
          x++
          continue
        }
        let end = x + 1
        while (end < W && data[y * W + end] === c) end++
        ctx.fillStyle = hexStr(c)
        ctx.fillRect(ox + x, oy + y, end - x, 1)
        x = end
      }
    }
  }
  return { data, px, rect, ell, line, outline, flush }
}

function drawFrame(ctx, ox, oy, dir, row, spec) {
  const b = makeBuf()
  const {
    player,
    adult,
    girl,
    hijab,
    bottomMode,
    skin,
    hairCol,
    shirt,
    trim,
    shorts,
    ward,
    look,
  } = spec

  // Direction mapping: 0:S, 1:SW, 2:W, 3:NW, 4:N, 5:NE, 6:E, 7:SE
  const isFront = dir === 0 || dir === 1 || dir === 7
  const isBack = dir === 4 || dir === 3 || dir === 5
  const isSide = dir === 2 || dir === 6
  const isDiag = dir === 1 || dir === 3 || dir === 5 || dir === 7
  // Facing X sign for profile/3-4 views (-1 = facing left, +1 = facing right, 0 = straight S/N)
  const fx = dir === 1 || dir === 2 || dir === 3 ? -1 : dir === 5 || dir === 6 || dir === 7 ? 1 : 0

  // Animation offsets
  const bob = row === 1 ? 1 : row === 2 || row === 3 ? -1 : 0
  const stride = row === 2 ? 1 : row === 3 ? -1 : 0
  const greeting = row === 4

  // Warm HD-2D palette tones
  const skinHi = mixHex(skin, 0xfff0d4, 0.22)
  const skinSh = shadeHex(skin, 0.78)
  const shirtHi = mixHex(shirt, 0xfff4d8, 0.2)
  const shirtSh = shadeHex(shirt, 0.72)
  const trimHi = mixHex(trim, 0xfff8de, 0.22)
  const trimSh = shadeHex(trim, 0.74)
  const botHi = mixHex(shorts, 0xffe8cc, 0.16)
  const botSh = shadeHex(shorts, 0.7)
  const hairHi = mixHex(hairCol, 0xffd7a8, 0.22)
  const hairSh = shadeHex(hairCol, 0.65)
  const cream = 0xfff0d4
  const leather = 0x8b5233
  const leatherDk = 0x5c331e

  const cx = 24
  const baseY = 58 + bob
  const torsoH = adult ? 14 : 12
  const legH = adult ? 13 : 11
  const headR = adult ? 8.2 : 9.2
  const hipY = baseY - legH
  const shoulderY = hipY - torsoH
  const headY = shoulderY - headR + 1

  const wearsSkirt = player && (bottomMode === 3 || bottomMode === 4)
  const longSkirt = player && bottomMode === 4
  const longPants = (player && bottomMode === 2) || (!player && adult && !girl)
  const heroHoodie = player && ward.suit === 0 && !hijab
  const hijabCol = ward.hat === 4 ? shirt : ward.hat === 5 ? 0xf6ead4 : shorts
  const hijabSh = shadeHex(hijabCol, 0.78)
  const hijabHi = mixHex(hijabCol, 0xfff8e6, 0.22)
  const ciputCol = ward.hat === 5 ? 0x6f5547 : 0xfff4df

  // 1. Back hair (behind body) when facing front/diag/side
  if (!hijab && !isBack) {
    const hStyle = player ? ward.hair : girl ? 5 : 1
    if (hStyle === 5) {
      // Long flowing hair behind shoulders
      b.ell(cx - fx * 2, headY + 9, 9.5, 9, hairSh)
      b.rect(cx - 8 - fx * 2, headY + 8, 16, 12, hairSh)
      b.rect(cx - 6 - fx * 2, headY + 9, 12, 10, hairCol)
    } else if (hStyle === 4) {
      // Shoulder bob behind neck
      b.ell(cx - fx * 1.5, headY + 6, 9.5, 6.5, hairSh)
    } else if (hStyle === 2) {
      // Pigtails
      for (const s of [-1, 1]) {
        b.ell(cx + s * 10 - fx * 1.5, headY + 4, 3.2, 5.2, hairSh)
        b.ell(cx + s * 10 - fx * 1.5, headY + 3, 2.4, 4.2, hairCol)
        b.rect(cx + s * 8.5 - fx, headY - 1, 2, 2, 0xeec057)
      }
    } else if (hStyle === 6) {
      // Ponytail peeking behind
      b.ell(cx - fx * 7, headY + 4, 3.8, 6.2, hairSh)
      b.ell(cx - fx * 7, headY + 3, 2.8, 5, hairCol)
    }
  }

  // 2. Mini backpack (behind torso in side/front views)
  if (player && ward.bag === 2 && !isBack) {
    const bx = cx - fx * 7
    if (isSide || isDiag) {
      b.rect(bx - 3, shoulderY + 2, 6, 9, leatherDk)
      b.rect(bx - 2, shoulderY + 3, 4, 7, leather)
      b.px(bx, shoulderY + 6, trim)
    }
  }

  // 3. Legs & Shoes
  const shoeMain = player ? shirt : 0x4b352c
  const shoeSole = player ? cream : 0x2f2326
  if (isSide) {
    // Side profile legs (back leg + front leg with stride)
    for (const step of [-1, 1]) {
      const lx = cx + step * stride * 3.5
      const ly = baseY - (step === stride ? 1 : 0)
      const legCol = step < 0 ? skinSh : skin
      const pantCol = step < 0 ? botSh : shorts
      if (longPants) {
        b.rect(lx - 2.5, hipY, 5, legH - 2, pantCol)
      } else if (!longSkirt) {
        b.rect(lx - 2, hipY + 3, 4, legH - 5, legCol)
        if (!wearsSkirt) b.rect(lx - 2.5, hipY, 5, 5, pantCol)
      }
      // Sock & Shoe
      if (girl && player) b.rect(lx - 2, ly - 5, 4, 3, 0xfff8ec)
      b.rect(lx - 2.5 + fx * 1, ly - 3, 6, 2, shoeMain)
      b.rect(lx - 2.5 + fx * 1, ly - 1, 6, 2, shoeSole)
      if (player) b.px(lx + fx * 2, ly - 3, trim)
    }
  } else {
    // Front / Back / 3-4 legs
    for (const s of [-1, 1]) {
      const lx = cx + s * 3.2
      const lift = s * stride > 0 ? -2 : 0
      const ly = baseY + lift
      const pantCol = s * fx < 0 ? botSh : shorts
      const legCol = s * fx < 0 ? skinSh : skin
      if (longPants) {
        b.rect(lx - 2.4, hipY, 4.8, legH - 2 + lift, pantCol)
        b.rect(lx - 2.4, hipY, 1.5, legH - 2 + lift, botHi)
      } else if (!longSkirt) {
        b.rect(lx - 2, hipY + 3, 4, legH - 5 + lift, legCol)
        if (!wearsSkirt) b.rect(lx - 2.5, hipY, 5, 5, pantCol)
      }
      // Sock & Shoe
      if (girl && player) b.rect(lx - 2, ly - 5, 4, 3, 0xfff8ec)
      b.rect(lx - 2.6, ly - 3, 5.2, 2, shoeMain)
      b.rect(lx - 2.6, ly - 1, 5.2, 2, shoeSole)
      if (player) {
        b.px(lx, ly - 3, girl ? trim : cream)
        b.px(lx + s * 1, ly - 2, trim)
      }
    }
  }

  // 4. Skirt / Shorts hip band
  if (wearsSkirt) {
    const skH = longSkirt ? legH - 2 : 7
    const topW = isSide ? 7 : 10
    const botW = isSide ? 11 : longSkirt ? 15 : 14
    for (let j = 0; j < skH; j++) {
      const u = j / Math.max(1, skH - 1)
      const w = Math.round(topW + (botW - topW) * u)
      const x0 = Math.round(cx - w / 2)
      b.rect(x0, hipY - 1 + j, w, 1, j % 2 === 0 ? shorts : botHi)
      // Vertical pixel pleats
      for (let p = x0 + 2; p < x0 + w - 1; p += 3) b.px(p, hipY - 1 + j, botSh)
    }
    // Trim hem line
    b.rect(Math.round(cx - botW / 2), hipY - 1 + skH - 1, botW, 1, trim)
  } else if (!longPants) {
    const sw = isSide ? 7 : 11
    b.rect(cx - sw / 2, hipY - 1, sw, 4, shorts)
    b.rect(cx - sw / 2, hipY + 2, sw, 1, botSh)
  }

  // 5. Back Arm (drawn behind torso in side view)
  const armW = adult ? 3.5 : 3
  const armH = adult ? 10 : 8
  if (isSide) {
    const bx = cx - fx * 1.5 - stride * 2.5
    b.rect(bx - 1.5, shoulderY + 2, armW, 4, shirtSh)
    b.rect(bx - 1.5, shoulderY + 6, armW, armH - 4, skinSh)
  }

  // 6. Torso / Outfit
  const tw = isSide ? 8 : player && girl ? 11 : adult ? 13 : 12
  b.rect(cx - tw / 2, shoulderY, tw, torsoH, shirt)
  // Left/right shading for warm 3D volume
  b.rect(cx - tw / 2, shoulderY, 2, torsoH, shirtHi)
  b.rect(cx + tw / 2 - 2, shoulderY, 2, torsoH, shirtSh)
  // Bottom trim hem
  b.rect(cx - tw / 2, shoulderY + torsoH - 2, tw, 1, trim)
  b.rect(cx - tw / 2, shoulderY + torsoH - 1, tw, 1, shirtSh)

  // Outfit-specific pixel details
  if (heroHoodie) {
    // Yellow hoodie collar + front drawstrings + sun patch
    b.rect(cx - tw / 2 + 1, shoulderY, tw - 2, 2, trim)
    if (isFront) {
      b.rect(cx - 2 + fx, shoulderY + 2, 1, 4, cream)
      b.rect(cx + 2 + fx, shoulderY + 2, 1, 4, cream)
      // Iconic stitched sun patch on chest
      b.rect(cx - 4 + fx, shoulderY + 3, 3, 3, 0x105651)
      b.px(cx - 3 + fx, shoulderY + 4, trimHi)
      // Kangaroo pocket seam
      b.rect(cx - 3 + fx, shoulderY + torsoH - 4, 6, 1, shirtSh)
    } else if (isBack) {
      // Yellow gathered hood on back!
      b.ell(cx, shoulderY + 3.5, 5.2, 3.6, trim)
      b.ell(cx, shoulderY + 3, 4.2, 2.4, trimHi)
      b.rect(cx - 3, shoulderY + 6, 6, 1, trimSh)
    } else {
      // Side hood bulge on back
      b.ell(cx - fx * 4.5, shoulderY + 3, 3, 3.2, trim)
      b.px(cx - fx * 5, shoulderY + 3, trimHi)
    }
  } else if (!player && (look === 1 || look === 8)) {
    // Bu Sari / Bang Udin stall-keeper apron
    if (!isBack) {
      b.rect(cx - 4 + fx, shoulderY + 2, 8, torsoH - 1, trim)
      b.rect(cx - 2 + fx, shoulderY + 6, 4, 3, shirt)
    }
  } else if (!player && (look === 0 || look === 2 || look === 7)) {
    // Horizontal stripes for village kids
    b.rect(cx - tw / 2, shoulderY + 4, tw, 2, trim)
    b.rect(cx - tw / 2, shoulderY + 8, tw, 2, trim)
  } else if (player && ward.suit === 1) {
    // Merah Putih collar accent
    b.rect(cx - tw / 2 + 1, shoulderY, tw - 2, 2, trim)
  }

  // Hijab draped shawl over shoulders & chest
  if (hijab) {
    const dw = tw + 2
    b.ell(cx, shoulderY + 4, dw * 0.54, 5.2, hijabCol)
    b.ell(cx - 1, shoulderY + 3, dw * 0.42, 3.8, hijabHi)
    b.rect(cx - Math.floor(dw / 2), shoulderY + 7, dw, 1, hijabSh)
    // Cute golden brooch pin on front
    if (!isBack) {
      b.rect(cx - 3 + fx, shoulderY + 4, 2, 2, trimHi)
      b.px(cx - 3 + fx, shoulderY + 4, 0xfff8e6)
    }
  }

  // 7. Sling bag / Mini backpack straps & bag
  if (player && ward.bag === 0) {
    // Diagonal brown sling strap across torso
    if (!isSide) {
      b.line(cx + 3, shoulderY + 1, cx - 5, shoulderY + torsoH - 1, leather, 2)
      b.line(cx + 3, shoulderY + 1, cx - 5, shoulderY + torsoH - 2, 0xb58153, 1)
    } else {
      b.line(cx, shoulderY + 1, cx - fx * 2, shoulderY + torsoH - 1, leather, 2)
    }
    // Leather satchel pouch on hip
    const pxBag = isBack ? cx + 5 : isFront ? cx - 6 : cx - fx * 3
    b.rect(pxBag - 2, hipY - 3, 5, 6, leatherDk)
    b.rect(pxBag - 2, hipY - 3, 5, 3, leather)
    b.px(pxBag, hipY, 0xe1ae55)
  } else if (player && ward.bag === 2) {
    if (isBack) {
      // Full mini backpack on back
      b.rect(cx - 4.5, shoulderY + 2, 9, 9, leatherDk)
      b.rect(cx - 3.5, shoulderY + 3, 7, 7, leather)
      b.rect(cx - 3.5, shoulderY + 3, 7, 3, 0xa86b44)
      b.rect(cx - 1, shoulderY + 5, 2, 2, trimHi)
    } else if (isFront) {
      // Shoulder straps in front
      b.rect(cx - 4, shoulderY + 1, 1, 7, leatherDk)
      b.rect(cx + 3, shoulderY + 1, 1, 7, leatherDk)
    }
  }

  // 8. Arms (front/back/side)
  if (isSide) {
    const ax = cx + fx * 1 + stride * 2.5
    const ay = greeting ? shoulderY - 3 : shoulderY + 2
    b.rect(ax - 1.5, ay, armW, 4, shirtHi)
    b.rect(ax - 1.5, ay + 4, armW, armH - 4, skin)
    b.rect(ax - 1.5, ay + 3, armW, 1, trim)
  } else {
    for (const s of [-1, 1]) {
      const ax = cx + s * (tw / 2 + 1.2)
      const wave = greeting && s === 1
      const swing = s * stride
      if (wave) {
        // Friendly raised wave arm!
        b.rect(ax - 1.5, shoulderY - 3, armW, 5, shirtHi)
        b.rect(ax - 1, shoulderY - 6, armW, 4, skinHi)
      } else {
        const ay = shoulderY + 1 + swing
        b.rect(ax - 1.5, ay, armW, 4, s < 0 ? shirtHi : shirt)
        b.rect(ax - 1.5, ay + 3, armW, 1, trim)
        b.rect(ax - 1.5, ay + 4, armW, armH - 4, s < 0 ? skinHi : skin)
      }
    }
  }

  // 9. Neck & Head
  b.rect(cx - 2, shoulderY - 2, 4, 3, skinSh)
  const hrX = isSide ? headR * 0.92 : headR
  const hrY = headR * 0.94
  b.ell(cx, headY, hrX, hrY, skin)
  b.ell(cx - 1.5, headY - 1, hrX * 0.78, hrY * 0.78, skinHi)
  // Soft chin shadow
  b.rect(cx - 4, headY + Math.floor(hrY) - 1, 8, 1, skinSh)
  // Ears (when not wearing hijab)
  if (!hijab) {
    if (!isSide) {
      b.ell(cx - hrX, headY + 1, 1.8, 2.2, skinSh)
      b.ell(cx + hrX, headY + 1, 1.8, 2.2, skinSh)
      if (girl) {
        b.px(cx - hrX, headY + 3, 0xe9b04e)
        b.px(cx + hrX, headY + 3, 0xe9b04e)
      }
    } else {
      b.ell(cx - fx * 2, headY + 1, 1.8, 2.2, skinSh)
    }
  }

  // 10. Face & Expressions (front, 3/4 front, and side)
  const expr = player ? exprNames[ward.expr] || 'happy' : 'happy'
  if (isFront) {
    const faceX = cx + fx * 2.2
    const eyeY = headY + 1
    const eyeGap = isDiag ? 3.2 : 3.8
    const eyeCol = 0x2a1818
    const blush = mixHex(skin, 0xe86b68, 0.36)

    // Rosy cheeks
    b.rect(faceX - eyeGap - 1.5, eyeY + 2.5, 2, 1, blush)
    b.rect(faceX + eyeGap - 0.5, eyeY + 2.5, 2, 1, blush)

    // Eyes
    for (const s of [-1, 1]) {
      const ex = Math.round(faceX + s * eyeGap)
      const winkRight = expr === 'wink' && s === 1
      if (winkRight || row === 1) {
        // Cute curved blink/wink
        b.rect(ex - 1, eyeY, 3, 1, eyeCol)
      } else if (expr === 'beam') {
        // Happy ^ ^ eyes
        b.px(ex - 1, eyeY, eyeCol)
        b.px(ex, eyeY - 1, eyeCol)
        b.px(ex + 1, eyeY, eyeCol)
      } else {
        const eh = expr === 'surprised' ? 3 : 2
        b.rect(ex - 1, eyeY - 1, 2, eh, eyeCol)
        // Bright pixel catchlight
        b.px(ex - 1, eyeY - 1, 0xffffff)
        // Girl subtle lashes
        if (girl) b.px(ex + (s > 0 ? 1 : -2), eyeY - 1, eyeCol)
      }
      // Eyebrows
      const browY = expr === 'surprised' ? eyeY - 3 : expr === 'focus' ? eyeY - 2 : eyeY - 3
      b.rect(ex - 1, browY, 2, 1, hairSh)
    }

    // NPC Mustache (Pak Jaya = 3, Bang Udin = 8)
    if (!player && (look === 3 || look === 8)) {
      b.rect(faceX - 3, eyeY + 3, 6, 1, 0x251c1c)
    }

    // Mouth
    const my = eyeY + 4
    if (expr === 'surprised') {
      b.rect(faceX - 1, my, 2, 2, 0x7d3030)
    } else if (expr === 'sad') {
      b.px(faceX - 1, my + 1, 0x7a3d35)
      b.px(faceX, my, 0x7a3d35)
      b.px(faceX + 1, my + 1, 0x7a3d35)
    } else if (expr === 'neutral' || expr === 'focus') {
      b.rect(faceX - 1, my, 3, 1, 0x7a3d35)
    } else if (expr === 'beam') {
      b.rect(faceX - 2, my, 5, 2, 0x8f3434)
      b.rect(faceX - 1, my, 3, 1, 0xfff8ee)
    } else {
      // Warm happy/curious/shy/wink smile
      b.px(faceX - 1, my, 0x7a3d35)
      b.px(faceX, my + 1, 0x7a3d35)
      b.px(faceX + 1, my, 0x7a3d35)
    }

    // Glasses
    if ((player && ward.glasses) || (!player && (look === 4 || look === 5))) {
      const rim =
        !player
          ? 0x613423
          : ward.glasses === 1
            ? 0x322127
            : ward.glasses === 2
              ? 0xbb8845
              : 0x7c2a3a
      for (const s of [-1, 1]) {
        const gx = Math.round(faceX + s * eyeGap)
        b.rect(gx - 2, eyeY - 2, 4, 1, rim)
        b.rect(gx - 2, eyeY + 2, 4, 1, rim)
        b.rect(gx - 2, eyeY - 1, 1, 3, rim)
        b.rect(gx + 2, eyeY - 1, 1, 3, rim)
        if (player && ward.glasses === 3) b.px(gx + s * 3, eyeY - 2, rim)
      }
      b.rect(Math.round(faceX) - 1, eyeY, 2, 1, rim)
    }
  } else if (isSide) {
    // Side profile eye + subtle blush
    const ex = cx + fx * 5
    const ey = headY + 1
    b.rect(ex, ey - 1, 2, 2, 0x2a1818)
    b.px(ex, ey - 1, 0xffffff)
    b.px(ex - fx, ey + 2, mixHex(skin, 0xe86b68, 0.36))
    if (!player && (look === 3 || look === 8)) b.rect(ex, ey + 3, 3, 1, 0x251c1c)
    if ((player && ward.glasses) || (!player && (look === 4 || look === 5))) {
      const rim = !player ? 0x613423 : ward.glasses === 2 ? 0xbb8845 : 0x322127
      b.rect(ex - 1, ey - 2, 4, 1, rim)
      b.rect(ex - 1, ey + 2, 4, 1, rim)
      b.line(ex - fx * 1, ey, cx - fx * 2, ey, rim, 1)
    }
  }

  // 11. Hair OR Hijab
  if (hijab) {
    // Modest pixel-art hijab framing the face cleanly
    b.ell(cx, headY - 1, hrX + 1.8, hrY + 1.6, hijabCol)
    b.ell(cx - 1, headY - 2, hrX + 0.6, hrY, hijabHi)
    if (!isBack) {
      // Face opening + inner ciput
      const faceCx = cx + fx * (isSide ? 4.5 : 2)
      const fw = isSide ? 4.5 : 6.4
      b.ell(faceCx, headY + 0.5, fw + 0.8, 6.2, ciputCol)
      b.ell(faceCx, headY + 1.2, fw, 5.4, skin)
      // Re-draw crisp eyes & smile on top of hijab face opening!
      if (isFront) {
        const faceX = cx + fx * 2.2
        const eyeY = headY + 1
        const eyeGap = isDiag ? 3 : 3.5
        for (const s of [-1, 1]) {
          const ex = Math.round(faceX + s * eyeGap)
          if ((expr === 'wink' && s === 1) || row === 1) b.rect(ex - 1, eyeY, 3, 1, 0x2a1818)
          else {
            b.rect(ex - 1, eyeY - 1, 2, 2, 0x2a1818)
            b.px(ex - 1, eyeY - 1, 0xffffff)
            if (girl) b.px(ex + (s > 0 ? 1 : -2), eyeY - 1, 0x2a1818)
          }
        }
        b.px(faceX - 1, eyeY + 4, 0x7a3d35)
        b.px(faceX, eyeY + 5, 0x7a3d35)
        b.px(faceX + 1, eyeY + 4, 0x7a3d35)
      } else if (isSide) {
        const ex = cx + fx * 5
        b.rect(ex, headY, 2, 2, 0x2a1818)
        b.px(ex, headY, 0xffffff)
      }
      // Under-chin hijab fold & pin
      b.rect(cx - 4, headY + 7, 8, 2, hijabSh)
      b.px(cx + fx * 2, headY + 7, trimHi)
    } else {
      // Back hijab drape folds
      b.rect(cx - 7, headY + 4, 14, 7, hijabCol)
      b.rect(cx - 5, headY + 5, 2, 5, hijabSh)
      b.rect(cx + 3, headY + 5, 2, 5, hijabSh)
    }
  } else {
    const hStyle = player ? ward.hair : girl ? 5 : 1
    // Hair crown
    b.ell(cx, headY - 3.5, hrX + 1.2, 6.2, hairCol)
    b.ell(cx - 1.5, headY - 4.5, hrX * 0.72, 3.8, hairHi)
    if (isBack) {
      // Full back of head covered by hair
      b.ell(cx, headY + 1, hrX + 1, hrY + 0.5, hairCol)
      b.ell(cx - 1.5, headY - 2, hrX * 0.7, hrY * 0.55, hairHi)
      if (hStyle === 5) b.rect(cx - 8, headY + 4, 16, 13, hairCol)
      if (hStyle === 4) b.rect(cx - 8, headY + 4, 16, 6, hairCol)
      if (hStyle === 2) {
        for (const s of [-1, 1]) {
          b.ell(cx + s * 9.5, headY + 4, 3.2, 5.2, hairCol)
          b.rect(cx + s * 8, headY - 1, 2, 2, 0xeec057)
        }
      }
      if (hStyle === 6) {
        b.ell(cx, headY + 5, 3.6, 6.8, hairSh)
        b.ell(cx, headY + 4, 2.8, 5.8, hairCol)
        b.rect(cx - 2, headY - 1, 4, 2, trim)
      }
    } else if (isSide) {
      // Side profile hair covering back half of head + front bangs
      b.ell(cx - fx * 3, headY, 6.8, hrY + 0.5, hairCol)
      b.rect(cx + fx * 2, headY - 6, 5 * fx, 4, hairCol)
      if (hStyle === 0) b.ell(cx + fx * 3, headY - 8.5, 4, 2.5, hairHi) // iconic cowlick
      if (hStyle === 5) b.rect(cx - fx * 7 - 2, headY + 2, 7, 15, hairCol)
      if (hStyle === 4) b.rect(cx - fx * 6 - 2, headY + 2, 6, 8, hairCol)
      if (hStyle === 6) {
        b.ell(cx - fx * 8, headY + 4, 3.2, 6, hairCol)
        b.rect(cx - fx * 7, headY - 1, 2, 2, trim)
      }
    } else {
      // Front bangs by style
      if (hStyle === 0) {
        // Wavy cowlick (classic hero look)
        b.ell(cx - 2, headY - 6, 7.5, 3.6, hairCol)
        b.ell(cx + 3, headY - 8.5, 3.5, 2.2, hairHi)
        b.rect(cx - 7, headY - 5, 3, 5, hairCol)
        b.rect(cx + 5, headY - 5, 3, 5, hairCol)
      } else if (hStyle === 7) {
        // Curly / fluffy afro
        b.ell(cx, headY - 4, hrX + 3, 7.5, hairCol)
        b.ell(cx - 5, headY - 3, 4.5, 4.5, hairHi)
        b.ell(cx + 5, headY - 3, 4.5, 4.5, hairCol)
      } else if (hStyle === 8) {
        // Middle part curtains
        b.rect(cx - 8, headY - 5, 6, 5, hairCol)
        b.rect(cx + 2, headY - 5, 6, 5, hairCol)
      } else {
        // Clean bangs framing forehead
        b.rect(cx - 7, headY - 5, 14, 3, hairCol)
        b.rect(cx - 8, headY - 4, 2, 5, hairCol)
        b.rect(cx + 6, headY - 4, 2, 5, hairCol)
      }
    }
    // High bun top silhouette
    if (hStyle === 3) {
      b.ell(cx, headY - 10, 4.5, 3.8, hairCol)
      b.ell(cx - 1, headY - 11, 2.8, 2.2, hairHi)
      b.rect(cx - 3, headY - 7, 6, 1, trim)
    }
  }

  // 12. Headwear (Caps, Peci, Hair Ribbon, Melati Crown)
  const hat = player ? ward.hat : look === 3 ? 3 : look === 6 ? 1 : 0
  if (!hijab && hat === 3) {
    // Black Indonesian Peci (Pak Jaya & Hero)
    b.rect(cx - 8, headY - 10, 16, 6, 0x26282c)
    b.rect(cx - 7, headY - 11, 14, 2, 0x3a3d42)
    b.rect(cx - 8, headY - 5, 16, 1, 0x18191c)
  } else if (!hijab && (hat === 1 || hat === 2)) {
    // Red or Blue baseball cap
    const capC = hat === 2 ? 0x27507b : 0xa33b2d
    const capHi = mixHex(capC, 0xfff0d4, 0.25)
    b.ell(cx, headY - 6.5, 9, 4.5, capC)
    b.ell(cx - 1, headY - 8, 6.5, 2.5, capHi)
    // Cap brim oriented by facing direction
    if (isFront) {
      b.rect(cx - 7 + fx * 3, headY - 5, 14, 2, shadeHex(capC, 0.8))
      b.rect(cx - 2 + fx * 2, headY - 7, 4, 2, 0xffdda1)
    } else if (isSide) {
      b.rect(cx + (fx > 0 ? 1 : -11), headY - 5, 10, 2, shadeHex(capC, 0.8))
    }
  } else if (!hijab && hat === 7) {
    // Cute Hair Ribbon Headband + Bow
    b.rect(cx - 7, headY - 7, 14, 2, trim)
    b.rect(cx + 2, headY - 9, 4, 3, trimHi)
    b.rect(cx + 6, headY - 9, 3, 3, trim)
    b.px(cx + 5, headY - 8, shirt)
  } else if (!hijab && hat === 8) {
    // Melati (Jasmine) Flower Crown
    b.rect(cx - 8, headY - 6, 16, 2, 0x2f6b47)
    for (let i = -6; i <= 6; i += 3) {
      b.rect(cx + i - 1, headY - 7, 3, 3, 0xfffcf2)
      b.px(cx + i, headY - 6, 0xffc83d)
    }
  }

  // Crisp 1px Octopath-style dark-espresso silhouette outline
  b.outline(OUTLINE)
  b.flush(ctx, ox, oy)
}

function buildSpriteSheet(look, config) {
  const ward = appearance(config)
  const player = look === -1
  const adult = [1, 3, 4, 5, 8, 9].includes(look)
  const girl = player ? ward.gender === 1 : [1, 2, 4, 7, 9].includes(look)
  const hijab = player && ward.hat >= 4 && ward.hat <= 6
  const bottomMode = player ? (ward.bottom === 0 ? (girl ? 3 : 1) : ward.bottom) : 1
  const skin = player ? complexions[ward.skin] : [0xc47d52, 0xdc9765, 0xe1a678, 0xab6542][(look + 2) % 4]
  const [shirt, trim, shorts] = npcOutfits[look] || ward.tint
  const hairCol = player ? hairColors[ward.hairColor] || 0x301e21 : 0x251c1c

  const spec = { player, adult, girl, hijab, bottomMode, skin, hairCol, shirt, trim, shorts, ward, look }
  const cv = document.createElement('canvas')
  cv.width = W * COLS
  cv.height = H * ROWS
  const ctx = cv.getContext('2d')
  if (ctx) {
    ctx.imageSmoothingEnabled = false
    ctx.clearRect(0, 0, cv.width, cv.height)
    for (let row = 0; row < ROWS; row++) {
      for (let col = 0; col < COLS; col++) {
        drawFrame(ctx, col * W, row * H, col, row, spec)
      }
    }
  }

  const tex = new T.CanvasTexture(cv)
  tex.colorSpace = T.SRGBColorSpace
  tex.magFilter = T.NearestFilter
  tex.minFilter = T.NearestFilter
  tex.generateMipmaps = false
  tex.repeat.set(1 / COLS, 1 / ROWS)
  tex.offset.set(0, (ROWS - 1) / ROWS)
  tex.needsUpdate = true
  return { tex, adult }
}

export function hd2dActor(scene, look = -1, config) {
  const player = look === -1
  const { tex, adult } = buildSpriteSheet(look, config)
  const root = group(scene)
  const scaleH = player ? 1.84 : adult ? 2.08 : 1.72
  const scaleW = scaleH * (W / H)

  // Grounded soft pixel contact shadow
  const shade = shadow(root, 0, 0, player ? 0.92 : adult ? 1.02 : 0.84, 0.64, 0.024)

  const geo = new T.PlaneGeometry(scaleW, scaleH)
  const mat = new T.MeshLambertMaterial({
    map: tex,
    alphaTest: 0.5,
    side: T.DoubleSide,
    emissive: new T.Color(0x281c14),
    emissiveIntensity: 0.28,
  })
  const depthMat = new T.MeshDepthMaterial({
    depthPacking: T.RGBADepthPacking,
    map: tex,
    alphaTest: 0.5,
  })
  const sprite = new T.Mesh(geo, mat)
  sprite.position.y = scaleH * 0.5 - 0.05
  sprite.castShadow = true
  sprite.receiveShadow = false
  sprite.customDepthMaterial = depthMat
  root.add(sprite)

  let wave = 0
  let stepClock = 0
  let curCol = 0
  let curRow = 0

  function setCell(col, row) {
    if (col === curCol && row === curRow) return
    curCol = col
    curRow = row
    tex.offset.set(col / COLS, (ROWS - 1 - row) / ROWS)
  }

  function animate(t, dt, speed, yaw, state = {}) {
    if (Number.isFinite(yaw)) {
      const da = Math.atan2(Math.sin(yaw - root.rotation.y), Math.cos(yaw - root.rotation.y))
      root.rotation.y += da * Math.min(1, dt * 14)
    }

    // Billboard Y-rotation toward camera while preserving root.rotation.y for world/companions
    const camAz = Number.isFinite(state.camAz) ? state.camAz : 0
    sprite.rotation.y = camAz - root.rotation.y

    // Map character facing relative to camera into 8 crisp Octopath directions
    const rel = root.rotation.y - camAz
    const norm = ((rel / (Math.PI * 2)) % 1 + 1) % 1
    const col = Math.round(norm * COLS) % COLS

    if (wave > 0) wave = Math.max(0, wave - dt)

    const moving = speed > 0.14
    let row = 0
    let hopY = 0
    let sx = 1
    let sy = 1

    if (wave > 0 || state.talk) {
      row = 4
      hopY = Math.abs(Math.sin(t * 7)) * 0.045
    } else if (moving) {
      stepClock += dt * (state.bike ? 10 : Math.min(11, 5.2 + speed * 1.4))
      const stepIdx = Math.floor(stepClock) % 2
      row = stepIdx === 0 ? 2 : 3
      hopY = Math.abs(Math.sin(stepClock * Math.PI)) * (state.bike ? 0.03 : 0.065)
      sx = 1 + Math.sin(stepClock * Math.PI) * 0.03
      sy = 1 - Math.sin(stepClock * Math.PI) * 0.025
    } else {
      row = Math.sin(t * 2.1 + (look + 2) * 1.3) > 0.72 ? 1 : 0
      hopY = Math.sin(t * 2.1) * 0.012
    }

    const sitOff = state.sit ? -0.18 : state.bike ? 0.24 : 0
    sprite.position.y = scaleH * 0.5 - 0.05 + hopY + sitOff
    sprite.scale.set(sx, sy, 1)
    shade.scale.setScalar(1 - hopY * 1.4)
    setCell(col, row)
  }

  return {
    root,
    joints: {},
    greet() {
      wave = 0.85
    },
    animate,
    dispose() {
      geo.dispose()
      mat.dispose()
      depthMat.dispose()
      tex.dispose()
    },
  }
}

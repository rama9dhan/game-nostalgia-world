import {records} from '../../storage.js'
import { Mesh } from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { openPencil } from '../../pencil/session.js'
import { key, paints, saved, validate, vehicle, raceBajaj } from './model.js'
import { group, box, ball, bake } from '../../art.js'
import './style.css'

import { course } from './course.js'
const words = {
  'Start Race': 'Mulai Balap',
  'Sound on': 'Suara aktif',
  'Sound off': 'Tanpa suara',
  'How to Play': 'Cara main',
  'Back to World': 'Kembali ke Kampung',
  Garage: 'Garasi',
  Medium: 'Sedang',
  Hard: 'Sulit',
  Easy: 'Mudah',
  'Auto throttle': 'Gas otomatis',
  Steering: 'Kemudi',
  Off: 'Mati',
  On: 'Aktif',
  Gentle: 'Santai',
  Quick: 'Cepat',
  Quality: 'Kualitas',
  Low: 'Rendah',
  High: 'Tinggi',
  Motion: 'Gerakan',
  Full: 'Penuh',
  Reduced: 'Ringan',
  Show: 'Tampil',
  Pedals: 'Pedal',
  Done: 'Selesai',
  'Pit stop': 'Istirahat',
  Resume: 'Lanjut',
  Restart: 'Ulang',
  'Restart race?': 'Ulang balapan?',
  Cancel: 'Batal',
  Retry: 'Lagi',
  Pause: 'Jeda',
  Cam: 'Kamera',
  Mute: 'Bisu',
  Unmute: 'Suara',
  Stop: 'Rem',
  Go: 'Gas',
  Bolt: 'Nitro',
  Rotate: 'Putar',
  'Reset setup': 'Setel ulang',
  Zoom: 'Zoom',
  'Best lap': 'Lap terbaik',
  'Local top 5': '5 terbaik',
  'Wrong way': 'Salah arah',
  'Off track': 'Keluar jalur',
  Chase: 'Belakang',
  Onboard: 'Pengemudi',
  Bumper: 'Depan',
  'Finish!': 'Finis!',
  'BOLT!': 'NITRO!',
  'GO!': 'GAS!',
}
const rivals = ['biru-langit', 'merah-merdeka', 'hijau-betawi', 'kuning-retro', 'classic-orange','batik-nusantara','pasar-malam']
// Batch siblings that share material and pivot, keeping the fork, wheels, bar and brake lights live.
function combine(parent) {
  const groups = new Map()
  for (const obj of parent.children) {
    if (!obj.isMesh) {
      combine(obj)
      continue
    }
    if (obj.material.transparent) continue
    if (!groups.has(obj.material)) groups.set(obj.material, [])
    groups.get(obj.material).push(obj)
  }
  for (const [mat, group] of groups) {
    if (group.length < 2) continue
    const parts = group.map((o) => {
      o.updateMatrix()
      const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry
      return g.applyMatrix4(o.matrix)
    })
    const merged = mergeGeometries(parts)
    group.forEach((o) => {
      o.removeFromParent()
      o.geometry.dispose()
    })
    parts.forEach((g) => g.dispose())
    parent.add(new Mesh(merged, mat))
  }
}
export function adventure(world, opt, done) {
  const en = opt.lang === 'en'
  let skin = saved()
  const translateText = (label) => (en ? label : words[label] || label)
  const change = (next) => {
    skin = validate(next)
    world?.parked?.apply?.(skin)
    try {
      records.setItem(key, JSON.stringify(skin))
    } catch {}
  }
  const livery = (i) => {
    if (!i) return skin
    const pool = rivals.filter((k) => k !== skin.id)
    const choice=validate({id:pool[i-1]})
    if(i>pool.length||choice.colors[0].toLowerCase()===skin.colors[0].toLowerCase()){
      choice.colors=['#1da2a9','#fff2ca','#123758']
      if(skin.colors[0]==='#1da2a9')choice.colors[0]='#e474ad'
    }
    if(choice.id==='hijau-betawi')choice.colors[1]='#ffd83b'
    return choice
  }
  const tour = {
    cat: !!world?.gear?.some?.((g) => g.active),
    course,
    en,
    key: 'gnw:bajaj-race:1',
    board: () => {},
    text: translateText,
    translate(pages) {
      if (en) return
      const walker = document.createTreeWalker(pages, NodeFilter.SHOW_TEXT)
      let n
      while ((n = walker.nextNode())) {
        const label = n.nodeValue.trim()
        if (words[label]) n.nodeValue = translateText(label)
      }
    },
    choose: (id) => change({ id }),
    reset: () => change(),
    tint(i, color) {
      skin.colors[i] = color
      change(skin)
    },
    color: (i) => livery(i).colors[0],
    name: (i) => paints[livery(i).id][+en],
    picker(custom) {
      return (
        '<label>' +
        (en ? 'Livery' : 'Pilih skin') +
        '<select data-skin>' +
        Object.entries(paints)
          .map(
            ([id, v]) =>
              '<option value="' + id + '" ' + (skin.id === id ? 'selected' : '') + '>' + v[+en] + '</option>',
          )
          .join('') +
        '</select></label>' +
        (custom
          ? '<div class="swatches">' +
            (en ? ['Body', 'Roof', 'Trim'] : ['Bodi', 'Atap', 'Lis'])
              .map(
                (label, i) =>
                  '<label>' +
                  label +
                  '<input type="color" data-paint="' +
                  i +
                  '" value="' +
                  skin.colors[i] +
                  '"></label>',
              )
              .join('') +
            '</div>'
          : '')
      )
    },
    build(i, setup, model) {
      if (model) {
        const rig = raceBajaj(model, opt.avatar, setup, i)
        const paint = () => rig.apply(livery(i))
        paint()
        return { ...rig, paint }
      }
      const rig = vehicle(opt.avatar)
      rig.apply(livery(i))
      combine(rig.root)
      rig.root.scale.setScalar(1.46)
      // Original competition stripe and twin rear guards.
      for (const side of [-1, 1]) {
        if (setup.decal !== 2) box(rig.root, 0xffefab, side * 0.55, 1.53, 1.105, 0.04, 0.33, 0.027)
        box(rig.root, 0x292531, 0.46 * side, 0.33, 1.18, 0.102, 0.211, 0.07)
        if (setup.roller) box(rig.root, 0xffb031, 0.46 * side, 0.33, 1.23, 0.097, 0.099, 0.046)
      }
      if (setup.decal === 1) box(rig.root, 0xffefab, 0, 1.71, 1.135, 1.19, 0.063, 0.04)
      const decor = bake(rig.root, false)
      decor.material = decor.material.clone()
      return { ...rig, paint: () => rig.apply(livery(i)) }
    },
  }
  let session
  const canvas = world?.renderer?.domElement
  const lost = () => session?.finish()
  canvas?.addEventListener('webglcontextlost', lost)
  session = openPencil(
    opt,
    () => {},
    (won) => {
      canvas?.removeEventListener('webglcontextlost', lost)
            done(won)
    },
    tour,
  )
  return session
}

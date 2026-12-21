export const outfits = [
  [0x138c87, 0xffb72e, 0x314460],
  [0xfff6e4, 0xc64335, 0x932934],
  [0x286457, 0xe7cd90, 0x403e39],
  [0x354767, 0x9fc9e2, 0x47567a],
  [0xf1aa44, 0xffedd6, 0x35706a],
  [0xd28383, 0x742f55, 0x593754],
]
export const complexions = [0xe1a678, 0xc47d52, 0xab6542, 0x915539, 0xebb98f, 0xf2caa6]
export const hairColors = [0x301e21, 0x1c181d, 0x543123, 0x7d4c2d, 0x24314a]
export const exprNames = ['happy', 'neutral', 'curious', 'shy', 'focus', 'surprised', 'sad', 'beam', 'wink']
const options = {
  gender: [
    ['Gender', 'Gender'],
    ['Laki-laki', 'Boy'],
    ['Perempuan', 'Girl'],
  ],
  skin: [
    ['Kulit', 'Skin'],
    ['Sawo terang', 'Warm tan'],
    ['Madu', 'Honey'],
    ['Sawo matang', 'Brown'],
    ['Cokelat', 'Deep brown'],
    ['Kuning langsat', 'Golden ivory'],
    ['Gading hangat', 'Soft porcelain'],
  ],
  expr: [
    ['Ekspresi', 'Expression'],
    ['Ceria', 'Happy'],
    ['Tenang', 'Neutral'],
    ['Penasaran', 'Curious'],
    ['Malu-malu', 'Shy'],
    ['Fokus', 'Focused'],
    ['Terkejut', 'Surprised'],
    ['Sendu', 'Wistful'],
    ['Senyum lebar', 'Beaming'],
    ['Kedip ceria', 'Wink'],
  ],
  hair: [
    ['Rambut', 'Hair'],
    ['Bergelombang', 'Wavy'],
    ['Pendek rapi', 'Short'],
    ['Kuncir dua', 'Pigtails'],
    ['Cepol tinggi', 'High bun'],
    ['Bob sebahu', 'Shoulder bob'],
    ['Panjang terurai', 'Long flowing'],
    ['Kuncir kuda', 'Ponytail'],
    ['Keriting mekar', 'Curly'],
    ['Belah tengah', 'Middle part'],
  ],
  hairColor: [
    ['Warna rambut', 'Hair colour'],
    ['Cokelat tua', 'Dark cocoa'],
    ['Hitam pekat', 'Jet black'],
    ['Kastanye', 'Chestnut'],
    ['Karamel', 'Caramel'],
    ['Biru malam', 'Midnight'],
  ],
  suit: [
    ['Pakaian', 'Outfit'],
    ['Hoodie Surya', 'Sun hoodie'],
    ['Merah putih', 'Red & white'],
    ['Jersey hijau', 'Green jersey'],
    ['Biru laut', 'Navy'],
    ['Kuning mangga', 'Mango'],
    ['Merah muda', 'Rose'],
  ],
  bottom: [
    ['Bawahan', 'Bottom'],
    ['Otomatis (Celana / Rok)', 'Auto (Shorts / Skirt)'],
    ['Celana pendek', 'Shorts'],
    ['Celana panjang', 'Long pants'],
    ['Rok lipit', 'Pleated skirt'],
    ['Rok panjang', 'Long skirt'],
  ],
  hat: [
    ['Kepala', 'Headwear'],
    ['Tanpa topi', 'None'],
    ['Topi merah', 'Red cap'],
    ['Topi biru', 'Blue cap'],
    ['Peci', 'Peci'],
    ['Jilbab senada', 'Matching hijab'],
    ['Jilbab krem', 'Cream hijab'],
    ['Jilbab biru dongker', 'Navy hijab'],
    ['Pita rambut', 'Hair ribbon'],
    ['Bando melati', 'Jasmine crown'],
  ],
  glasses: [
    ['Kacamata', 'Glasses'],
    ['Tanpa kacamata', 'None'],
    ['Bulat', 'Round'],
    ['Kuningan', 'Brass'],
    ['Mata kucing', 'Cat-eye'],
  ],
  hood: [
    ['Hoodie', 'Hood'],
    ['Lepas', 'Hood down'],
    ['Dipakai', 'Hood up'],
  ],
  bag: [
    ['Tas', 'Bag'],
    ['Selempang', 'Sling bag'],
    ['Tanpa tas', 'None'],
    ['Ransel kecil', 'Mini backpack'],
  ],
}
export function appearance(source) {
  const style = Object.fromEntries(
    Object.keys(options).map((k) => {
      const index = source?.[k]
      return [k, Number.isInteger(index) && index >= 0 && index < options[k].length - 1 ? index : 0]
    }),
  )
  style.tint = [0, 1, 2].map((i) => {
    const value = source?.tint?.[i]
    return Number.isInteger(value) && value >= 0 && value <= 0xffffff ? value : outfits[style.suit][i]
  })
  if (!style.suit && style.tint.join(',') === [0xf2dfb9, 0x9a4236, 0x445e72].join(','))
    style.tint = [...outfits[0]]
  return style
}
export function wardrobe(t, a) {
  return (
    '<section class="shade fitting">' +
    '<div class="orbit-hint">' +
    t(['Geser karakter untuk putar bebas 360°', 'Drag character to rotate freely 360°']) +
    '</div>' +
    '<article class="avatar"><header><h2>' +
    t('avatar') +
    '</h2><div class="av-btns"><button data-act="cancel-avatar">' +
    t(['Batal', 'Cancel']) +
    '</button><button data-act="close" class="gold">' +
    t(['Selesai', 'Done']) +
    '</button></div></header>' +
    Object.entries(options)
      .map(
        ([k, [title, ...choices]]) =>
          '<label>' +
          t(title) +
          '<select data-dress="' +
          k +
          '">' +
          choices
            .map(
              (v, i) =>
                '<option value="' + i + '" ' + (a[k] === i ? 'selected' : '') + '>' + t(v) + '</option>',
            )
            .join('') +
          '</select></label>',
      )
      .join('') +
    '<label>' +
    t(['Warna pakaian', 'Colours']) +
    '<span class="dye">' +
    a.tint
      .map(
        (c, i) =>
          '<input type="color" data-tint="' +
          i +
          '" aria-label="' +
          t([['Baju', 'Aksen', 'Bawahan'][i], ['Top', 'Trim', 'Bottom'][i]]) +
          '" value="#' +
          c.toString(16).padStart(6, '0') +
          '">',
      )
      .join('') +
    '</span></label>' +
    '<input id="spin" class="sr-spin" type="range" min="-180" max="180" value="0" aria-label="' +
    t(['Putar', 'Rotate']) +
    '"></article></section>'
  )
}

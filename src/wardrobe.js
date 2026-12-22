export const outfits = [
  [0x138c87, 0xffb72e, 0x314460],
  [0xd94b3d, 0xfff4d8, 0x2f3b52],
  [0x28745c, 0xf2d16b, 0x3e423b],
  [0x355382, 0x9fc9e2, 0x2d384f],
  [0xf1a23a, 0xfff0d4, 0x2e6460],
  [0xd86b86, 0xffe4ec, 0x52344d],
]
export const complexions = [0xe1a678, 0xc47d52, 0xab6542, 0x8d5236, 0xebb98f, 0xf5d2b3]
export const hairColors = [0x3d2318, 0x1a171c, 0x6e371f, 0xa36434, 0x263859]
export const exprNames = ['happy']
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
export function randomAppearance() {
  const pickIdx = (n) => Math.floor(Math.random() * n)
  const gender = pickIdx(2)
  const suit = pickIdx(outfits.length)
  const hood = Math.random() < 0.2 ? 1 : 0
  let hat = 0
  if (!hood) {
    const pool = gender === 1 ? [0, 0, 4, 5, 6, 7, 8, 1, 2] : [0, 0, 1, 2, 3]
    hat = pool[pickIdx(pool.length)]
  }
  return appearance({
    gender,
    skin: pickIdx(complexions.length),
    hairColor: pickIdx(hairColors.length),
    suit,
    hat,
    glasses: Math.random() < 0.32 ? 1 + pickIdx(3) : 0,
    hood,
    tint: [...outfits[suit]],
  })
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
    '<div class="av-tools"><button type="button" data-act="random-avatar">' +
    t(['Acak', 'Randomize']) +
    '</button><button type="button" data-act="reset-avatar">' +
    t(['Reset', 'Reset']) +
    '</button></div>' +
    '<input id="spin" class="sr-spin" type="range" min="-180" max="180" value="0" aria-label="' +
    t(['Putar', 'Rotate']) +
    '"></article></section>'
  )
}

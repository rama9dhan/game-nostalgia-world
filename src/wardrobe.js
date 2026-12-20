export const outfits = [
  [0x138c87, 0xffb72e, 0x314460],
  [0xfff6e4, 0xc64335, 0x932934],
  [0x286457, 0xe7cd90, 0x403e39],
  [0x354767, 0x9fc9e2, 0x47567a],
  [0xf1aa44, 0xffedd6, 0x35706a],
  [0xd28383, 0x742f55, 0x593754],
]
export const complexions = [0xe1a678, 0xc47d52, 0xab6542, 0x915539]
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
  ],
  hair: [
    ['Rambut', 'Hair'],
    ['Bergelombang', 'Wavy'],
    ['Pendek', 'Short'],
    ['Kuncir dua', 'Pigtails'],
    ['Cepol', 'Bun'],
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
  ],
  glasses: [
    ['Kacamata', 'Glasses'],
    ['Tanpa kacamata', 'None'],
    ['Bulat', 'Round'],
    ['Kuningan', 'Brass'],
  ],
  bag: [
    ['Tas', 'Bag'],
    ['Selempang', 'Sling bag'],
    ['Tanpa tas', 'None'],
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
    '<section class="shade fitting"><article class="avatar"><header><h2>' +
    t('avatar') +
    '</h2><button data-act="close" class="gold">' +
    t(['Selesai', 'Done']) +
    '</button></header>' +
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
          t([['Baju', 'Aksen', 'Celana'][i], ['Top', 'Trim', 'Shorts'][i]]) +
          '" value="#' +
          c.toString(16).padStart(6, '0') +
          '">',
      )
      .join('') +
    '</span></label>' +
    '<label>' +
    t(['Putar', 'Rotate']) +
    '<input id="spin" type="range" min="-180" max="180" value="0"></label></article></section>'
  )
}

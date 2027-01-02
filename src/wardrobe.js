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
// Validate legacy save data without exposing an editor.
const options={"gender":2,"skin":6,"hairColor":5,"suit":6,"hat":9,"glasses":4,"hood":2}
export function appearance(source) {
  const style = Object.fromEntries(
    Object.keys(options).map((k) => {
      const index = source?.[k]
      return [k, Number.isInteger(index) && index >= 0 && index < options[k] ? index : 0]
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

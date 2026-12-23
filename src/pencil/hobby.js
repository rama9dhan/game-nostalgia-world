import { group, box, cyl, bake, sign, shadow } from '../art.js'
import { mini } from '../registry.js'
export function hobby(scene, street, obstacle) {
  const { x, z } = mini,
    g = group(scene, x, 0, z)
  const wood = 0x995438,
    red = 0xcc4536,
    dark = 0x353349,
    yellow = 0xffbf35
  street.block(x, z, 2.35, 1)
  obstacle(x, z, 2.35, 2.3, 1)
  shadow(g, 0, 0, 2.85, 1.36)
  box(g, wood, 0, 0.76, 0, 2.4, 0.15, 1)
  box(g, 0x34777a, 0, 0.41, 0, 2.22, 0.65, 0.86)
  for (const i of [-1, 1]) {
    box(g, wood, i * 1.1, 1, -0.38, 0.1, 2, 0.1)
    for (let j = 0; j < 3; j++) cyl(g, dark, -0.91, 0.89 + j * 0.11, i * 0.16, 0.14, 0.1)
    for (let j = 0; j < 2; j++) cyl(g, j ? yellow : red, 0.91, 0.95, i * 0.13, 0.07, 0.25)
    box(g, dark, 0.58, 0.88, i * 0.15, 0.28, 0.055, 0.06)
    box(g, 0xccccbb, 0.38, 0.88, i * 0.15, 0.13, 0.025, 0.023)
    box(g, 0xe6ebec, -0.14, 0.865, i * 0.27, 0.98, 0.07, 0.04)
    for (let j of [-1, 1]) cyl(g, dark, -0.12 + i * 0.24, 0.94, 0.18 * j, 0.09, 0.11).rotation.x = 1.57
  }
  box(g, 0x859fcc, -0.14, 0.85, 0, 0.98, 0.026, 0.54)
  box(g, red, -0.14, 0.985, 0, 0.68, 0.14, 0.31)
  box(g, yellow, -0.09, 1.06, 0, 0.33, 0.06, 0.21)
  box(g, red, 0.16, 1.11, 0, 0.11, 0.06, 0.49)
  for (let i = -4; i <= 4; i++)
    box(g, i % 2 ? 0xffefc3 : red, i * 0.29, 2, 0, 0.29, 0.13, 1.35).rotation.x = 0.13
  sign(g, 'MINI 4WD', 0, 1.76, 0.58, 2.02, 0.44, yellow, dark)
  sign(g, 'BENGKEL BALAP', 0, 0.44, 0.45, 1.86, 0.36, 0x34777a)
  bake(g)
}

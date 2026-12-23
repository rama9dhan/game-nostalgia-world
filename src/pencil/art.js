import * as T from 'three'
export const V = T.Vector3,
  ink = '#232437',
  paper = '#fffce4',
  red = '#e54349'
const cube = new T.BoxGeometry(),
  round = new T.IcosahedronGeometry(1, 0)
const discs = new Map()
export function mesh(parent, g, mat) {
  const m = new T.Mesh(g, mat)
  parent.add(m)
  return m
}
// Bake transformed primitives into one colored triangle soup per independently moving part.
export function batch(parent) {
  const positions = [],
    colors = [],
    tint = new T.Color(),
    p = new V(),
    mat = new T.Matrix4()
  function face(c, ...points) {
    tint.set(c)
    for (const v of points) {
      positions.push(v.x, v.y, v.z)
      colors.push(tint.r, tint.g, tint.b)
    }
  }
  function solid(g, c, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0) {
    mat
      .makeRotationFromEuler(new T.Euler(rx, ry, rz, 'YXZ'))
      .scale(p.set(w, h, d))
      .setPosition(x, y, z)
    tint.set(c)
    for (let i = 0; i < (g.index || g.attributes.position).count; i++) {
      p.fromBufferAttribute(g.attributes.position, g.index ? g.index.getX(i) : i).applyMatrix4(mat)
      positions.push(p.x, p.y, p.z)
      colors.push(tint.r, tint.g, tint.b)
    }
  }
  return {
    face,
    box: (...a) => solid(cube, ...a),
    ball: (...a) => solid(round, ...a),
    cyl(c, x, y, z, r, h, rx = 0, rz = 0, n = 16) {
      if (!discs.has(n)) discs.set(n, new T.CylinderGeometry(1, 1, 1, n))
      solid(discs.get(n), c, x, y, z, r, h, r, rx, 0, rz)
    },
    end() {
      const g = new T.BufferGeometry()
      g.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
      g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
      g.computeVertexNormals()
      return mesh(parent, g, new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }))
    },
  }
}
export function release(root) {
  const list = new Set()
  root.traverse((o) => {
    if (o.geometry) list.add(o.geometry)
    if (o.material) {
      list.add(o.material)
      if (o.material.map) list.add(o.material.map)
    }
  })
  for (const a of list) a.dispose()
  root.removeFromParent()
}

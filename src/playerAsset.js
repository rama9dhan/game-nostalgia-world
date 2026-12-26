// One download for the player, cutscene stand-in and wardrobe preview.
let cached, loading

export function preloadPlayer() {
  if (!loading) {
    loading = Promise.all([
      import('three/addons/loaders/GLTFLoader.js'),
      import('three/addons/libs/meshopt_decoder.module.js'),
    ]).then(([{ GLTFLoader }, { MeshoptDecoder }]) =>
      new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('/models/player.glb')
    ).then(asset => {
      cached = asset
      return asset
    }).catch(error => {
      loading = undefined
      throw error
    })
  }
  return loading
}

export function playerAsset() {
  if (!cached) throw new Error('Call preloadPlayer before creating the world.')
  return cached
}

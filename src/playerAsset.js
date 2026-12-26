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
      // Keep duplicated UV seams on the cheeks and ears attached to the
      // same rigid joint. The neck continues to bend beneath the jaw.
      const body=asset.scene.getObjectByName('Mesh_0')
      const head=body.skeleton.bones.findIndex(b=>b.name.endsWith('Head'))
      if(head>=0){
        const {position,skinIndex,skinWeight}=body.geometry.attributes
        for(let i=0;i<position.count;i++){
          const y=position.getY(i), x=Math.abs(position.getX(i)), z=position.getZ(i)
          if(y>=1.055 || (y>=1.032 && (x>.086 || z>.084))){
            skinIndex.setXYZW(i,head,0,0,0)
            skinWeight.setXYZW(i,1,0,0,0)
          }
        }
        skinIndex.needsUpdate=skinWeight.needsUpdate=true
      }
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

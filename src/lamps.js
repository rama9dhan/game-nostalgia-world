export const extraPosts = [
    // Main northern lane curb edges (z = 3.05 north curb, z = 6.35 south curb)
    [-18.8, 3.05], [-9.2, 3.05], [-5.2, 3.05], [5.2, 3.05], [9.2, 3.05], [19.2, 3.05],
    [-16.5, 6.35], [-6.5, 6.35], [6.5, 6.35], [13.5, 6.35], [21.8, 6.15],
    // Middle lane curb edges (SD Tunas Jaya / Lapangan / Toko Mainan: z = 16.05 & z = 19.35)
    [-18.8, 16.05], [-9.2, 16.05], [9.2, 16.05], [18.8, 16.05],
    [-16.5, 19.35], [-6.8, 19.35], [6.8, 19.35], [16.5, 19.35],
    // Lapangan outer corners (never in field center)
    [-6.6, 11.2], [6.6, 11.2],
    // South perimeter fence (z = 31.85)
    [-17.5, 31.85], [-11.5, 31.85], [21.1, 31.85], [28.8, 31.85], [34.5, 31.85],
    // Sawah & Kebun Cabai bund edges (outside walkable path centers)
    [29.8, 10.2], [31.8, 22.4], [22.2, 19.45], [26.8, 6.15],
  ]

export function lampBounds(street){
 for(const [x,z] of extraPosts)street.block(x,z,.19,.19)
 for(const x of [-5.8,5.8,7.6,20.1]){
  street.block(x,31.65,.24,.24)
  if(x>6)street.block(x,26.85,.16,.16)
 }
}

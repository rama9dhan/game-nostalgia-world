import * as T from 'three'
import { group, box, ball, pole, hoop, bake, pi } from './art.js'

export const chapters = [
  {
    id: 1,
    short: ['Bab 1', 'Ch. 1'],
    title: ['Berkas #014 di Teras Sore', 'File #014 on the Dusk Porch'],
    desc: [
      'Jam kampung berhenti di 16.45. Sebuah kotak surat tua muncul di dekat Rumahku membawa catatan bertuliskan Berkas #014.',
      'The village clock lingers at 16:45. An old mailbox appeared near your porch carrying a slip marked File #014.',
    ],
    need: ['s_mailbox', 's_marbles'],
  },
  {
    id: 2,
    short: ['Bab 2', 'Ch. 2'],
    title: ['Gema dari Kelas 6B', 'Echoes of Class 6B'],
    desc: [
      'Di daftar hadir SD Tunas Jaya ada satu nama yang selalu buram — nomor 14. Radio tua di Pos Ronda menangkap siaran sore tahun 2005.',
      'On SD Tunas Jaya’s attendance sheet, one name always blurs — number 14. An old tube radio at the Watch Post catches a 2005 dusk broadcast.',
    ],
    need: ['s_desk', 's_radio'],
  },
  {
    id: 3,
    short: ['Bab 3', 'Ch. 3'],
    title: ['Jembatan Lentera Kertas', 'Bridge of Paper Lanterns'],
    desc: [
      'Lentera kertas menyala di tepi kali, dan layangan emas tersangkut di pinggir lapangan — keduanya menyimpan janji masa kecil yang belum selesai.',
      'Paper lanterns glow by the riverside, and a golden kite rests by the field — both hold an unfinished childhood promise.',
    ],
    need: ['s_lanterns', 's_kite'],
  },
  {
    id: 4,
    short: ['Bab 4', 'Ch. 4'],
    title: ['Cermin Pasar Malam', 'Night Market Mirror'],
    desc: [
      'Di sudut Pasar Malam berdiri kios cermin tua. Katanya, siapa yang bercermin di sana bisa melihat alasan kenapa matahari tak pernah benar-benar terbenam.',
      'At the edge of the Night Market stands an old mirror booth. They say looking inside reveals why the sun never fully sets here.',
    ],
    need: ['s_mirror'],
  },
  {
    id: 5,
    short: ['Bab 5', 'Ch. 5'],
    title: ['Pohon Harapan 2005', 'The Wishing Tree of 2005'],
    desc: [
      'Semua fragmen mengarah ke Pohon Harapan berpita cahaya di tepi kebun dan sawah. Saatnya membuka isi sebenarnya dari Berkas #014.',
      'Every fragment points toward the ribbon-lit Wishing Tree by the rice fields. Time to open the true meaning of File #014.',
    ],
    need: ['s_tree'],
  },
]

export const fragments = [
  {
    id: 's_mailbox',
    chapter: 1,
    kind: 'story',
    category: ['Dokumen', 'Document'],
    zone: ['Rumahku', 'Home'],
    x: 4.4,
    z: 2.2,
    title: ['Periksa Kotak Surat Mimpi', 'Inspect Dream Mailbox'],
    memoryTitle: ['Amplop Berkas #014', 'File #014 Envelope'],
    summary: [
      'Amplop kertas cokelat berstempel "Arsip Senja 2005". Isinya cuma satu kalimat: "Kalau suatu hari kamu lupa rasanya pulang, ikuti cahaya kuning di Kampung Melati."',
      'A kraft envelope stamped "Dusk Archive 2005". Inside is a single note: "If you ever forget how coming home feels, follow the warm lanterns of Kampung Melati."',
    ],
    beats: [
      {
        speaker: ['Kotak Surat Mimpi', 'Dream Mailbox'],
        text: [
          'Di dalam kotak surat kayu yang hangat ini ada amplop tipis bertuliskan "BERKAS #014 — SORE YANG TERTINGGAL".',
          'Inside this warm wooden mailbox rests a thin envelope labelled "FILE #014 — THE AFTERNOON LEFT BEHIND".',
        ],
      },
      {
        speaker: ['Catatan Kertas', 'Handwritten Slip'],
        text: [
          '"Matahari di Kampung Melati sengaja ditahan di pukul 16.45. Kumpulkan delapan kenangan sebelum magrib benar-benar tiba — mulai dari toples kelereng di dekat Warung Bu Sari."',
          '"The sun in Kampung Melati pauses at 16:45 on purpose. Gather the eight keepsakes before dusk fades — start with the glowing marble jar near Bu Sari’s store."',
        ],
      },
    ],
  },
  {
    id: 's_marbles',
    chapter: 1,
    kind: 'story',
    category: ['Objek', 'Object'],
    zone: ['Warung Bu Sari', 'Corner Store'],
    x: 12.2,
    z: 2.4,
    title: ['Lihat Toples Kelereng Cahaya', 'Inspect Luminous Marble Jar'],
    memoryTitle: ['Gaco Kelereng Susu', 'Milky Glass Shooter Marble'],
    summary: [
      'Satu kelereng kaca biru-emas berkilau di dalam toples warung. Di baliknya tergores inisial kecil dan sisa aroma es lilin kacang hijau.',
      'A teal-and-gold glass marble glows inside the store jar, faintly scratched with initials and smelling of mung-bean ice pops.',
    ],
    beats: [
      {
        speaker: ['Toples Kelereng Cahaya', 'Luminous Marble Jar'],
        text: [
          'Di bangku kecil samping warung, toples kaca ini memantulkan cahaya sore seperti kunang-kunang yang terperangkap.',
          'On a little stool beside the shop, this glass jar catches the late sunlight like trapped fireflies.',
        ],
      },
      {
        speaker: ['Suara Bu Sari (Kenangan)', 'Bu Sari’s Voice (Memory)'],
        text: [
          '"Gaco yang paling bagus nggak pernah dijual, Nak. Dulu pemiliknya titip di sini sambil bilang mau balik habis bel pulang SD Tunas Jaya..."',
          '"The luckiest marble was never for sale, dear. Its owner left it here saying they’d be right back after the SD Tunas Jaya bell..."',
        ],
      },
    ],
  },
  {
    id: 's_desk',
    chapter: 2,
    kind: 'story',
    category: ['Dokumen', 'Document'],
    zone: ['SD Tunas Jaya', 'Primary School'],
    x: -9.2,
    z: 15.6,
    title: ['Buka Meja Absen Kelas 6B', 'Inspect Class 6B Desk'],
    memoryTitle: ['Daftar Hadir No. 14', 'Attendance Sheet No. 14'],
    summary: [
      'Buku absen berdebu kapur. Baris nomor 14 dicentang hadir setiap hari, lengkap dengan coretan gambar layangan dan janji main sampai magrib.',
      'A chalk-dusted register. Row 14 is ticked present every day, doodled with tiny kites and a promise to play until dusk.',
    ],
    beats: [
      {
        speaker: ['Meja Absen Kelas 6B', 'Class 6B Attendance Desk'],
        text: [
          'Buku tulis bersampul cokelat terbuka sendiri ditiup angin sore. Di margin halaman terakhir tertulis: "No. 14 — Hadir. Jangan lupa mampir ke Pos Ronda sebelum gelap."',
          'A brown-paper notebook flutters open in the breeze. In the margin of the last page: "No. 14 — Present. Don’t forget to stop by the Watch Post before dark."',
        ],
      },
      {
        speaker: ['Gema Bel Sekolah', 'Echo of the School Bell'],
        text: [
          'Sekilas terdengar tawa teman-teman berlarian keluar gerbang. Rasanya aneh — kamu seperti hafal setiap guratan tulisan tangan itu.',
          'For a heartbeat you hear classmates laughing out the gate. Strange — you recognize every curve of that handwriting.',
        ],
      },
    ],
  },
  {
    id: 's_radio',
    chapter: 2,
    kind: 'story',
    category: ['Audio', 'Audio'],
    zone: ['Pos Ronda', 'Watch Post'],
    x: -11.6,
    z: 2.8,
    title: ['Dengar Radio Tabung Senja', 'Listen to Dusk Tube Radio'],
    memoryTitle: ['Rekaman Siaran 16.45', '16:45 Broadcast Tape'],
    summary: [
      'Suara gemerisik radio tabung memutar pengumuman sore: "Untuk anak-anak Kampung Melati, lentera kertas di tepi kali sudah dinyalakan."',
      'Warm vacuum-tube static carries a gentle evening announcement: "To the kids of Kampung Melati, the paper lanterns by the river are lit."',
    ],
    beats: [
      {
        speaker: ['Radio Tabung Senja', 'Dusk Tube Radio'],
        text: [
          '*Krrkk—* Lampu dial kuningnya menyala hangat. Di balik desis statis, terdengar suara penyiar kampung dari tahun 2005.',
          '*Krrkk—* The amber tuning dial glows warm. Through the gentle static, a 2005 village announcer speaks.',
        ],
      },
      {
        speaker: ['Siaran Sore 2005', '2005 Dusk Broadcast'],
        text: [
          '"...dan bagi siapa pun yang sedang mencari jalan pulang, tengoklah tiang lentera kertas di dekat jembatan bambu. Cahayanya selalu menunggu."',
          '"...and for anyone still looking for the way home, look toward the paper lanterns by the bamboo bridge. Their light is still waiting."',
        ],
      },
    ],
  },
  {
    id: 's_lanterns',
    chapter: 3,
    kind: 'story',
    category: ['Foto', 'Photo'],
    zone: ['Tepi Kali', 'Riverside'],
    x: 16.8,
    z: 5.2,
    title: ['Sentuh Tiang Lentera Kertas', 'Touch Paper Lantern Stand'],
    memoryTitle: ['Lentera Kertas Tepi Kali', 'Riverside Paper Lantern'],
    summary: [
      'Tiga lentera kertas bergoyang pelan di atas aliran kali. Di pita kertasnya tertulis doa singkat: "Semoga kita nggak pernah lupa jalan pulang ke gang ini."',
      'Three paper lanterns sway above the stream. A ribbon tag reads: "May we never forget the road back to this lane."',
    ],
    beats: [
      {
        speaker: ['Tiang Lentera Kertas', 'Paper Lantern Stand'],
        text: [
          'Cahaya hangat lentera memantul di permukaan kali. Di bawah lentera paling tengah tergantung secarik foto polaroid pudar bergambar lapangan sore.',
          'Warm lantern light shimmers on the water. Beneath the center lantern hangs a faded snapshot of the afternoon playing field.',
        ],
      },
      {
        speaker: ['Tulisan di Balik Foto', 'Note on the Photo'],
        text: [
          '"Kalau angin barat bertiup kencang, layangan emas kita pasti jatuh lagi di pinggir lapangan!"',
          '"Whenever the west wind blows strong, our golden kite always lands right by the edge of the field!"',
        ],
      },
    ],
  },
  {
    id: 's_kite',
    chapter: 3,
    kind: 'story',
    category: ['Objek', 'Object'],
    zone: ['Lapangan', 'Playing Field'],
    x: -4.2,
    z: 11.4,
    title: ['Periksa Layangan Emas 2005', 'Inspect Golden Kite 2005'],
    memoryTitle: ['Gulungan Benang Gelasan Emas', 'Golden Kite Spool'],
    summary: [
      'Layangan wajik berwarna biru-toska dan kuning hangat — persis warna jaketmu! Di gulungan kayunya terselip kupon kusam Pasar Malam.',
      'A diamond kite in signature teal and warm gold — the exact colours of your hoodie! Tucked in its wooden spool is a faded Night Market ticket.',
    ],
    beats: [
      {
        speaker: ['Layangan Emas 2005', 'Golden Kite 2005'],
        text: [
          'Kertas minyak layangan ini warnanya toska dan kuning matahari — persis warna ciri khas yang selalu kamu pakai sejak kecil.',
          'This tissue-paper kite is teal and sun-yellow — the exact signature colours you’ve worn since childhood.',
        ],
      },
      {
        speaker: ['Kupon Pasar Malam', 'Night Market Ticket'],
        text: [
          'Di gulungan benangnya terselip kupon tua: "Berlaku untuk 1 kali melihat Kios Cermin Kenangan di Pasar Malam, pukul 18.25."',
          'Tucked inside the spool is an old stub: "Good for 1 visit to the Nostalgia Mirror Booth at the Night Market, 18:25."',
        ],
      },
    ],
  },
  {
    id: 's_mirror',
    chapter: 4,
    kind: 'story',
    category: ['Foto', 'Photo'],
    zone: ['Pasar Malam', 'Night Market'],
    x: -6.2,
    z: 24.4,
    title: ['Tatap Cermin Pasar Malam', 'Look into Night Market Mirror'],
    memoryTitle: ['Pantulan Dua Waktu', 'Reflection of Two Times'],
    summary: [
      'Di cermin berbingkai lampu bohlam hangat itu, pantulanmu tersenyum tenang — bukan sebagai orang asing, melainkan dirimu sendiri yang akhirnya sempat mampir lagi.',
      'In the bulb-lit carnival mirror, your reflection smiles calmly — not as a stranger, but as your older self finally taking a moment to visit.',
    ],
    beats: [
      {
        speaker: ['Kios Cermin Kenangan', 'Nostalgia Mirror Booth'],
        text: [
          'Lampu-lampu kecil di pinggir bingkai menyala satu per satu. Di dalam kaca, bukan hanya bayanganmu yang terlihat — ada langit senja yang berkilau seperti bintang jatuh.',
          'Warm bulbs around the frame flicker to life one by one. In the glass you see more than your reflection — a twilight sky glittering with fireflies.',
        ],
      },
      {
        speaker: ['Bisikan Cermin', 'Whisper in the Glass'],
        text: [
          '"Sekarang kamu ingat, kan? Kampung ini bukan tempat yang hilang. Ini tempat yang kamu simpan rapi di kepalamu. Satu langkah terakhir: Pohon Harapan di tepi kebun dan sawah."',
          '"You remember now, don’t you? This village was never lost. It’s the afternoon you kept safe in your heart. One last step: the Wishing Tree by the rice fields."',
        ],
      },
    ],
  },
  {
    id: 's_tree',
    chapter: 5,
    kind: 'story',
    category: ['Dokumen', 'Document'],
    zone: ['Tepi Sawah', 'Rice Fields'],
    x: 18.8,
    z: 12.2,
    title: ['Buka Pohon Harapan 2005', 'Visit the 2005 Wishing Tree'],
    memoryTitle: ['Epilog · Senja yang Kita Simpan', 'Epilogue · The Dusk We Kept'],
    summary: [
      'Berkas #014 selesai diarsipkan. Di pita emas paling atas tertulis: "Kapan pun dunia dewasa terasa terlalu cepat, Kampung Melati selalu buka di pukul 16.45."',
      'File #014 is complete. On the highest golden ribbon: "Whenever the grown-up world moves too fast, Kampung Melati is always open at 16:45."',
    ],
    beats: [
      {
        speaker: ['Pohon Harapan 2005', 'The Wishing Tree of 2005'],
        text: [
          'Pita-pita cahaya toska dan emas berkibar pelan di ranting pohon melati. Kunang-kunang naik perlahan ke langit sore yang hangat.',
          'Teal and golden wish ribbons sway gently along the jasmine branches as fireflies rise into the warm dusk sky.',
        ],
      },
      {
        speaker: ['Arsip Senja · Berkas #014', 'Dusk Archive · File #014'],
        text: [
          '"Terima kasih sudah pulang sebentar. Semua permainan, teman-teman gang, dan sore tahun 2005 ini tetap di sini — kapan pun kamu ingin mampir lagi."',
          '"Thank you for coming home for a while. All the games, the neighbourhood friends, and this 2005 afternoon will stay right here — whenever you need them."',
        ],
      },
    ],
  },
]

export function storyProgress(saved) {
  const found = Array.isArray(saved?.found) ? saved.found.filter((id) => fragments.some((f) => f.id === id)) : []
  let chapter = 1
  for (const ch of chapters) {
    if (ch.need.every((id) => found.includes(id))) chapter = Math.min(chapters.length, ch.id + 1)
    else {
      chapter = ch.id
      break
    }
  }
  const done = chapters.every((ch) => ch.need.every((id) => found.includes(id)))
  const nextFrag = fragments.find((f) => !found.includes(f.id)) || fragments.at(-1)
  return { found, chapter, done, nextFrag }
}

// Build 8 bespoke procedural 3D story artifacts with glowing dream orbs & firefly motes
export function buildStoryWorld(scene) {
  const root = new T.Group()
  scene.add(root)
  const anims = []

  const orbMatPending = new T.MeshBasicMaterial({ color: 0xffd766 })
  const orbMatFound = new T.MeshBasicMaterial({ color: 0x4de0c6 })
  const ringMatPending = new T.MeshBasicMaterial({
    color: 0xffc84a,
    transparent: true,
    opacity: 0.65,
    side: T.DoubleSide,
  })
  const ringMatFound = new T.MeshBasicMaterial({
    color: 0x3ecfb6,
    transparent: true,
    opacity: 0.4,
    side: T.DoubleSide,
  })
  const moteMat = new T.MeshBasicMaterial({ color: 0xfff3b8, transparent: true, opacity: 0.85 })
  const orbGeo = new T.OctahedronGeometry(0.11, 1)
  const ringGeo = new T.RingGeometry(0.19, 0.245, 24)
  ringGeo.rotateX(-pi / 2)
  const moteGeo = new T.SphereGeometry(0.024, 6, 6)

  for (const [idx, frag] of fragments.entries()) {
    const g = group(root, frag.x, 0, frag.z)
    const prop = group(g)
    let orbY = 1.48

    if (frag.id === 's_mailbox') {
      // Vintage wooden post + teal curved mailbox + red flag + glowing letter
      box(prop, 0x6f472d, 0, 0.48, 0, 0.14, 0.96, 0.14)
      box(prop, 0x573621, 0, 0.05, 0, 0.34, 0.1, 0.34)
      box(prop, 0x138c87, 0, 1.02, 0.02, 0.34, 0.28, 0.48)
      ball(prop, 0x138c87, 0, 1.15, 0.02, 0.34, 0.16, 0.48, 12)
      box(prop, 0xffb72e, 0, 1.02, 0.27, 0.26, 0.18, 0.03)
      // Envelope peeking out
      box(prop, 0xfff6dd, 0, 1.02, 0.32, 0.19, 0.12, 0.02)
      // Little red mail flag up
      pole(prop, 0xc94234, [0.19, 1.02, 0.08], [0.19, 1.24, 0.08], 0.014)
      box(prop, 0xc94234, 0.19, 1.22, 0.13, 0.02, 0.07, 0.1)
      orbY = 1.58
    } else if (frag.id === 's_marbles') {
      // Wooden stool + glowing marble jar
      box(prop, 0x7c4f31, 0, 0.42, 0, 0.46, 0.07, 0.46)
      for (const sx of [-0.16, 0.16])
        for (const sz of [-0.16, 0.16]) pole(prop, 0x613b23, [sx, 0, sz], [sx * 0.9, 0.4, sz * 0.9], 0.032)
      ball(prop, 0xdff5f0, 0, 0.62, 0, 0.28, 0.32, 0.28, 14)
      box(prop, 0xc2813b, 0, 0.79, 0, 0.22, 0.07, 0.22)
      ball(prop, 0x138c87, -0.05, 0.56, 0.04, 0.09, 0.09, 0.09, 10)
      ball(prop, 0xffb72e, 0.06, 0.58, -0.03, 0.09, 0.09, 0.09, 10)
      ball(prop, 0xe86c52, 0, 0.65, 0.02, 0.085, 0.085, 0.085, 10)
      orbY = 1.25
    } else if (frag.id === 's_desk') {
      // Classic wooden school desk + open attendance register + chalk box
      box(prop, 0x8f5b34, 0, 0.68, 0, 0.82, 0.07, 0.54)
      box(prop, 0x734625, 0, 0.54, 0, 0.74, 0.18, 0.46)
      for (const sx of [-0.34, 0.34])
        for (const sz of [-0.21, 0.21]) box(prop, 0x5c361c, sx, 0.34, sz, 0.06, 0.68, 0.06)
      // Open register book
      box(prop, 0x4b2f21, 0, 0.73, 0, 0.42, 0.02, 0.3)
      box(prop, 0xfff6df, -0.1, 0.75, 0, 0.18, 0.025, 0.26)
      box(prop, 0xfff6df, 0.1, 0.75, 0, 0.18, 0.025, 0.26)
      // Chalk box & tiny brass bell
      box(prop, 0x2f6b5f, 0.28, 0.75, -0.1, 0.12, 0.07, 0.1)
      ball(prop, 0xf2bf49, -0.27, 0.77, -0.1, 0.08, 0.1, 0.08, 10)
      orbY = 1.32
    } else if (frag.id === 's_radio') {
      // Bamboo crate + retro wooden tube radio + glowing dial + antenna
      box(prop, 0x7d5836, 0, 0.26, 0, 0.56, 0.52, 0.44)
      box(prop, 0x5c3322, 0, 0.67, 0, 0.48, 0.3, 0.26)
      box(prop, 0xd8b98a, -0.09, 0.67, 0.135, 0.22, 0.2, 0.02)
      box(prop, 0xffcf5a, 0.13, 0.71, 0.138, 0.14, 0.08, 0.02)
      ball(prop, 0x3a241b, 0.09, 0.6, 0.14, 0.05, 0.05, 0.03, 10)
      ball(prop, 0x3a241b, 0.17, 0.6, 0.14, 0.05, 0.05, 0.03, 10)
      pole(prop, 0xc8cfd6, [0.18, 0.82, -0.05], [0.34, 1.38, -0.08], 0.01)
      orbY = 1.42
    } else if (frag.id === 's_lanterns') {
      // Carved bamboo stand with 3 glowing paper lanterns
      pole(prop, 0x7a6a38, [0, 0, 0], [0, 2.05, 0], 0.048)
      pole(prop, 0x7a6a38, [-0.55, 1.88, 0], [0.55, 1.88, 0], 0.032)
      box(prop, 0x5d4c2a, 0, 0.06, 0, 0.42, 0.12, 0.42)
      const colors = [0xffb72e, 0xe86c52, 0x19a39b]
      for (let i = -1; i <= 1; i++) {
        const lx = i * 0.42
        const ly = 1.56 - Math.abs(i) * 0.12
        pole(prop, 0x3a291e, [lx, 1.88, 0], [lx, ly + 0.16, 0], 0.008)
        ball(prop, colors[i + 1], lx, ly, 0, 0.24, 0.3, 0.24, 14)
        box(prop, 0x3a291e, lx, ly + 0.15, 0, 0.12, 0.03, 0.12)
        box(prop, 0x3a291e, lx, ly - 0.15, 0, 0.1, 0.03, 0.1)
        box(prop, 0xfff3d4, lx, ly - 0.28, 0, 0.04, 0.2, 0.01)
      }
      orbY = 2.32
    } else if (frag.id === 's_kite') {
      // Wooden spool stake + teal & gold diamond kite
      pole(prop, 0x785633, [0, 0, 0], [0, 1.05, 0], 0.036)
      const kiteG = group(prop, 0.04, 1.02, 0.04)
      kiteG.rotation.set(-0.22, 0.35, 0.18)
      const kiteBox = box(kiteG, 0x138c87, 0, 0, 0, 0.62, 0.62, 0.03)
      kiteBox.rotation.z = pi / 4
      const kiteIn = box(kiteG, 0xffb72e, 0, 0, 0.016, 0.34, 0.34, 0.02)
      kiteIn.rotation.z = pi / 4
      pole(kiteG, 0x5c3d22, [-0.44, 0, 0.02], [0.44, 0, 0.02], 0.012)
      pole(kiteG, 0x5c3d22, [0, -0.44, 0.02], [0, 0.44, 0.02], 0.012)
      // Spool on the ground
      ball(prop, 0xc78942, -0.22, 0.14, 0.14, 0.2, 0.24, 0.2, 12)
      orbY = 1.65
    } else if (frag.id === 's_mirror') {
      // Ornate carnival mirror booth with glowing bulbs
      box(prop, 0x5b3022, 0, 0.95, 0, 0.96, 1.88, 0.14)
      box(prop, 0xd8a84e, 0, 0.98, 0.06, 0.8, 1.56, 0.04)
      box(prop, 0x5c8596, 0, 0.98, 0.085, 0.68, 1.42, 0.02)
      box(prop, 0x452218, 0, 0.08, 0.06, 1.12, 0.16, 0.42)
      for (let i = -3; i <= 3; i++) {
        ball(prop, 0xffe48a, i * 0.13, 1.82, 0.1, 0.06, 0.06, 0.06, 8)
      }
      for (let j = 0; j < 4; j++) {
        ball(prop, 0xffe48a, -0.44, 0.42 + j * 0.38, 0.1, 0.06, 0.06, 0.06, 8)
        ball(prop, 0xffe48a, 0.44, 0.42 + j * 0.38, 0.1, 0.06, 0.06, 0.06, 8)
      }
      orbY = 2.18
    } else if (frag.id === 's_tree') {
      // Wishing Tree of 2005 with hanging teal & gold ribbons
      pole(prop, 0x62402b, [0, 0, 0], [0.05, 1.35, 0], 0.16, 0.72)
      pole(prop, 0x62402b, [0.04, 1.15, 0], [-0.48, 1.68, 0.12], 0.075, 0.6)
      pole(prop, 0x62402b, [0.04, 1.2, 0], [0.5, 1.72, -0.1], 0.075, 0.6)
      ball(prop, 0x2d6d49, 0, 1.98, 0, 1.35, 0.92, 1.28, 14)
      ball(prop, 0x3b8057, -0.48, 1.82, 0.22, 0.82, 0.66, 0.78, 12)
      ball(prop, 0x255e3e, 0.52, 1.84, -0.18, 0.84, 0.68, 0.82, 12)
      // Hanging wish ribbons in signature teal & gold
      for (let i = 0; i < 8; i++) {
        const ang = (i * pi * 2) / 8
        const rx = Math.cos(ang) * 0.58
        const rz = Math.sin(ang) * 0.56
        box(prop, i % 2 ? 0xffb72e : 0x138c87, rx, 1.36, rz, 0.055, 0.36, 0.015)
        ball(prop, 0xfff8dc, rx, 1.56, rz, 0.06, 0.06, 0.06, 8)
      }
      orbY = 2.65
    }

    bake(prop, true)

    // Floating luminous memory orb + ground halo ring + 3 orbiting firefly motes
    const orb = new T.Mesh(orbGeo, orbMatPending)
    orb.position.y = orbY
    g.add(orb)
    const ring = new T.Mesh(ringGeo, ringMatPending)
    ring.position.y = 0.035
    g.add(ring)
    const motes = []
    for (let m = 0; m < 3; m++) {
      const mote = new T.Mesh(moteGeo, moteMat)
      g.add(mote)
      motes.push(mote)
    }
    anims.push({ id: frag.id, orb, ring, motes, orbY, phase: idx * 1.13 })
  }

  return {
    items: fragments,
    sync(foundIds) {
      const set = new Set(foundIds || [])
      for (const a of anims) {
        const done = set.has(a.id)
        a.orb.material = done ? orbMatFound : orbMatPending
        a.ring.material = done ? ringMatFound : ringMatPending
        a.orb.scale.setScalar(done ? 0.72 : 1)
      }
    },
    update(t) {
      for (const a of anims) {
        const p = t * 1.9 + a.phase
        a.orb.position.y = a.orbY + Math.sin(p) * 0.085
        a.orb.rotation.y = t * 1.3 + a.phase
        a.orb.rotation.x = Math.sin(p * 0.7) * 0.3
        const s = 0.92 + Math.sin(p * 1.2) * 0.14
        a.ring.scale.set(s, 1, s)
        for (let m = 0; m < a.motes.length; m++) {
          const ang = t * (0.9 + m * 0.25) + a.phase + (m * pi * 2) / 3
          a.motes[m].position.set(
            Math.cos(ang) * (0.34 + 0.08 * Math.sin(p + m)),
            a.orbY - 0.18 + Math.sin(p * 1.3 + m * 2) * 0.22,
            Math.sin(ang) * (0.34 + 0.08 * Math.cos(p + m)),
          )
        }
      }
    },
  }
}

export function journalPanel(t, saved, btn, icon) {
  const { found, chapter, done, nextFrag } = storyProgress(saved)
  const activeCh = chapters[chapter - 1]
  const chList = chapters
    .map((ch) => {
      const complete = ch.need.every((id) => found.includes(id))
      const current = !done && ch.id === chapter
      const locked = !complete && ch.id > chapter
      return (
        '<div class="st-ch ' +
        (complete ? 'done' : current ? 'active' : 'locked') +
        '">' +
        '<div class="st-ch-head"><strong>' +
        t(ch.short) +
        ' · ' +
        t(ch.title) +
        '</strong><span>' +
        (complete ? '✓' : current ? '●' : '○') +
        '</span></div>' +
        '<p>' +
        (locked ? t(['Selesaikan bab sebelumnya untuk membuka.', 'Complete the previous chapter to unlock.']) : t(ch.desc)) +
        '</p></div>'
      )
    })
    .join('')

  const fragList = fragments
    .map((f) => {
      const has = found.includes(f.id)
      return (
        '<div class="st-card ' +
        (has ? 'found' : 'missing') +
        '">' +
        '<div class="st-card-top"><span class="st-tag">' +
        t(f.category) +
        '</span><span class="st-zone">' +
        t(f.zone) +
        '</span></div>' +
        '<h4>' +
        (has ? t(f.memoryTitle) : '??? · ' + t(f.zone)) +
        '</h4>' +
        '<p>' +
        (has ? t(f.summary) : t(['Belum ditemukan. Cari cahaya kenangan di sekitar area ini.', 'Not found yet. Look for the glowing memory around this area.'])) +
        '</p></div>'
      )
    })
    .join('')

  const guideBtn =
    !done && nextFrag
      ? '<div class="st-guide">' +
        '<div><small>' +
        t(activeCh.short) +
        ' · ' +
        t(nextFrag.zone) +
        '</small><strong>' +
        t(nextFrag.title) +
        '</strong></div>' +
        '<button class="gold" data-story-walk="' +
        nextFrag.id +
        '">' +
        icon('go') +
        '<span>' +
        t(['Arahkan', 'Guide me']) +
        '</span></button></div>'
      : '<div class="st-guide done"><div><small>' +
        t(['Arsip Senja Lengkap', 'Dusk Archive Complete']) +
        '</small><strong>' +
        t(['8/8 Kenangan Kampung Melati Tersimpan', 'All 8 Kampung Melati Memories Preserved']) +
        '</strong></div></div>'

  return (
    '<div class="st-wrap">' +
    guideBtn +
    '<div class="st-section-title">' +
    t(['Alur Cerita (5 Bab)', 'Story Chapters (5 Episodes)']) +
    '</div>' +
    '<div class="st-chapters">' +
    chList +
    '</div>' +
    '<div class="st-section-title">' +
    t(['Fragmen Kenangan', 'Memory Fragments']) +
    ' (' +
    found.length +
    '/' +
    fragments.length +
    ')</div>' +
    '<div class="st-grid">' +
    fragList +
    '</div></div>'
  )
}

export function storyDialog(t, frag, beatIdx, isNew, btn) {
  const beat = frag.beats[beatIdx] || frag.beats[0]
  const isLast = beatIdx >= frag.beats.length - 1
  return (
    '<section class="shade conversation"><article class="story-dlg">' +
    '<div class="st-dlg-meta"><span class="st-tag">' +
    t(frag.category) +
    '</span><span class="st-zone">' +
    t(frag.zone) +
    '</span></div>' +
    '<h2>' +
    t(beat.speaker) +
    '</h2>' +
    '<p>' +
    t(beat.text) +
    '</p>' +
    (isLast
      ? '<div class="st-acquired">' +
        (isNew
          ? t(['✦ Kenangan baru tersimpan: ', '✦ New memory archived: '])
          : t(['✦ Tersimpan di Jurnal Mimpi: ', '✦ Archived in Dream Journal: '])) +
        '<strong>' +
        t(frag.memoryTitle) +
        '</strong></div>'
      : '') +
    '<div class="st-dlg-actions">' +
    (isLast
      ? '<button data-act="story-finish" class="gold">' +
        t(['Simpan ke Jurnal', 'Save to Journal']) +
        '</button>'
      : '<button data-act="story-next" class="gold">' + t(['Lanjut', 'Next']) + '</button>') +
    btn('later') +
    '</div></article></section>'
  )
}

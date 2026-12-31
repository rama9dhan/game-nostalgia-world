'use strict';
      /* =====================================================================
         V157: INTERACTIVE IN-GAME COACH TUTORIAL SYSTEM (ALL 24 GAMES, ID/EN)
         - Live spotlight over actual arena objects or DOM controls
         - 6 animated hand gestures + Sakuga / AuraFX bursts + tactile audio
         - Non-blocking first-move Ghost Hint + Replay anytime from Pause Menu
         ===================================================================== */
      const GN_COACH_META = {
        kelereng:   { view: 'game',       canvas: 'game',              oldIntro: 'overlay-intro',    oldSeen: 'seenTutorial',   id: 'Kelereng',           en: 'Marbles' },
        karambol:   { view: 'karambol',   canvas: 'karambol-canvas',   oldIntro: 'overlay-km-intro', oldSeen: 'seenKmTutorial', id: 'Karambol',           en: 'Carrom Board' },
        congklak:   { view: 'congklak',   canvas: 'congklak-canvas',   oldIntro: 'overlay-cg-intro', oldSeen: 'seenCgTutorial', id: 'Congklak',           en: 'Congklak' },
        hockey:     { view: 'hockey',     canvas: 'hockey-canvas',     oldIntro: 'overlay-hk-intro', oldSeen: 'seenHkTutorial', id: 'Air Hockey',         en: 'Air Hockey' },
        air:        { view: 'air',        canvas: 'air-canvas',        oldIntro: 'overlay-ar-intro', oldSeen: 'seenArTutorial', id: 'Gelang Air',         en: 'Water Ring Toss' },
        bebek:      { view: 'bebek',      canvas: 'bebek-canvas',      oldIntro: 'overlay-bb-intro', oldSeen: 'seenBbTutorial', id: 'Tembak Bebek',       en: 'Duck Shoot' },
        gimbot:     { view: 'gimbot',     canvas: 'gimbot-canvas',     oldIntro: 'overlay-gm-intro', oldSeen: 'seenGmTutorial', id: 'Gimbot',             en: 'Brick Game' },
        ulartangga: { view: 'ulartangga', canvas: 'ulartangga-canvas', oldIntro: 'overlay-ut-intro', oldSeen: 'seenUtTutorial', id: 'Ular Tangga',        en: 'Snakes & Ladders' },
        sos:        { view: 'sos',        canvas: 'sos-canvas',        oldIntro: 'overlay-so-intro', oldSeen: 'seenSoTutorial', id: 'SOS Buku Tulis',     en: 'SOS Notebook' },
        layangan:   { view: 'layangan',   canvas: 'layangan-canvas',   oldIntro: 'overlay-ly-intro', oldSeen: 'seenLyTutorial', id: 'Adu Layangan',       en: 'Kite Duel' },
        tutup:      { view: 'tutup',      canvas: 'tutup-canvas',      oldIntro: 'overlay-tt-intro', oldSeen: 'seenTtTutorial', id: 'Tutup Lingkaran',    en: 'Cover the Circle' },
        gelang:     { view: 'gelang',     canvas: 'gelang-canvas',     oldIntro: 'overlay-gl-intro', oldSeen: 'seenGlTutorial', id: 'Lempar Gelang',      en: 'Ring Toss' },
        botol:      { view: 'botol',      canvas: 'botol-canvas',      oldIntro: 'overlay-bt-intro', oldSeen: 'seenBtTutorial', id: 'Mancing Botol',      en: 'Bottle Stand' },
        buaya:      { view: 'buaya',      canvas: 'buaya-canvas',      oldIntro: 'overlay-by-intro', oldSeen: 'seenByTutorial', id: 'Pukul Binatang',     en: 'Whack-a-Critter' },
        kaleng:     { view: 'kaleng',     canvas: 'kaleng-canvas',     oldIntro: 'overlay-kn-intro', oldSeen: 'seenKnTutorial', id: 'Lempar Kaleng',      en: 'Can Knockdown' },
        wadah:      { view: 'wadah',      canvas: 'wadah-canvas',      oldIntro: 'overlay-wd-intro', oldSeen: 'seenWdTutorial', id: 'Lempar Ping Pong',   en: 'Cup Toss' },
        gasing:     { view: 'gasing',     canvas: 'gasing-canvas',     oldIntro: 'overlay-gs-intro', oldSeen: 'seenGsTutorial', id: 'Gasing Tradisional', en: 'Spinning Top' },
        beyblade:   { view: 'beyblade',   canvas: 'beyblade-canvas',   oldIntro: 'overlay-bx-intro', oldSeen: 'seenBxTutorial', id: 'Gasing Modern',      en: 'Battle Top' },
        billiard:   { view: 'billiard',   canvas: 'billiard-canvas',   oldIntro: 'overlay-bp-intro', oldSeen: 'seenBpTutorial', id: 'Billiard',           en: '8-Ball Billiards' },
        karung:     { view: 'karung',     canvas: 'karung-canvas',     oldIntro: 'overlay-kr-intro', oldSeen: 'seenKrTutorial', id: 'Balap Karung',       en: 'Sack Race' },
        remi:       { view: 'remi',       canvas: 'remi-canvas',       oldIntro: 'overlay-rm-intro', oldSeen: 'seenRmTutorial', id: 'Kartu Remi',         en: 'Indonesian Rummy' },
        domino:     { view: 'domino',     canvas: 'domino-canvas',     oldIntro: 'overlay-dm-intro', oldSeen: 'seenDmTutorial', id: 'Kartu Domino',       en: 'Dominoes (Gaple)' },
        catur:      { view: 'catur',      canvas: 'catur-canvas',      oldIntro: 'overlay-ct-intro', oldSeen: 'seenCtTutorial', id: 'Catur',              en: 'Chess' },
        gearclash:  { view: 'gearclash',  canvas: 'gearclash-canvas',  oldIntro: 'overlay-gc-intro', oldSeen: 'seenGcTutorial', id: 'Gear Crash',         en: 'Gear Crash' },
        hub:        { view: 'hub',        canvas: null,                oldIntro: null,               oldSeen: null,             id: 'Menu Utama',       en: 'Home Hub' }
      };

      const GN_COACH_STEPS = {
        kelereng: {
          ghost: { id: 'Tarik mundur gaco & lepas untuk menyentil!', en: 'Pull back & release your shooter!' },
          steps: [
            { zone: 'kl:gaco', demo: 'kl:pull', rect: [0.5, 0.72, 0.56, 0.24], gesture: 'slingshot',
              tId: 'Tarik Mundur & Sentil Gaco', dId: 'Tekan lalu tarik mundur kelereng gacomu buat atur arah bidikan dan tenaga sentilan, terus lepas!',
              tEn: 'Pull Back & Flick Shooter', dEn: 'Touch and drag back from your shooter marble to aim and set power, then release to flick!' },
            { zone: 'kl:ring', demo: 'kl:knock', rect: [0.5, 0.44, 0.72, 0.36], gesture: 'slingshot',
              tId: 'Keluarkan Semua Kelereng Target', dId: 'Tabrak semua kelereng target sampai keluar melewati garis kapur putih! Hati-hati batu penghalang di level tinggi.',
              tEn: 'Knock All Targets Out', dEn: 'Smash target marbles completely outside the white chalk ring! Watch out for river stones on higher levels.' },
            { zone: 'kl:ring', demo: 'kl:streak', rect: [0.5, 0.48, 0.64, 0.30], gesture: 'none',
              tId: 'Gaco di Dalam = Lanjut Nembak!', dId: 'Kalau ada target keluar dan gacomu berhenti di dalam lingkaran, kamu langsung lanjut menembak dari posisi itu!',
              tEn: 'Stay Inside = Bonus Shot!', dEn: 'Knock a target out while your shooter stays inside the ring to keep shooting right from where it landed!' }
          ]
        },
        karambol: {
          ghost: { id: 'Geser striker lalu tarik mundur buat menyentil!', en: 'Slide striker then pull back to flick!' },
          steps: [
            { zone: 'km:striker', demo: 'km:shoot', rect: [0.5, 0.74, 0.64, 0.22], gesture: 'slingshot',
              tId: 'Atur Posisi & Sentil Striker', dId: 'Geser posisi striker di garis bawah, lalu tarik mundur dari striker dan lepas untuk menyentil keping ke lubang sudut!',
              tEn: 'Aim & Flick the Striker', dEn: 'Position your striker along the baseline, then drag back and release to blast coins into the corner pockets!' },
            { zone: 'km:pocket', demo: 'km:foul', rect: [0.74, 0.72, 0.34, 0.24], gesture: 'none',
              tId: 'Sapu Keping & Awas Nyemplung', dId: 'Masukkan semua keping & Raja Merah sebelum waktu habis! Hati-hati jangan sampai striker ikut masuk lubang (-5 detik).',
              tEn: 'Pocket Coins, Avoid Fouls', dEn: 'Clear all coins and the Red Queen before time runs out, and avoid dropping your striker into a pocket (-5s)!' }
          ]
        },
        tutup: {
          ghost: { id: 'Seret keping seng dari bawah ke pola merah!', en: 'Drag a metal disc onto the red shape!' },
          steps: [
            { zone: 'tt:tray', demo: 'tt:drop', rect: [0.5, 0.80, 0.68, 0.20], gesture: 'swipe-up',
              tId: 'Seret & Jatuhkan Keping Seng', dId: 'Seret keping seng dari bawah ke atas pola merah lalu lepas jari. Keping yang udah jatuh nggak bisa digeser lagi!',
              tEn: 'Drag & Drop Metal Discs', dEn: 'Drag a disc up onto the red target area and release. Once dropped, a disc locks in place!' },
            { zone: 'tt:board', demo: 'tt:cover', rect: [0.5, 0.45, 0.66, 0.34], gesture: 'none',
              tId: 'Tutup 100% Tanpa Celah!', dId: 'Atur posisi setiap keping secara merata sampai seluruh pola merah tertutup 100% sebelum kepingmu habis!',
              tEn: 'Cover 100% Without Gaps!', dEn: 'Place each disc evenly so the entire red shape is 100% covered before you run out of discs!' }
          ]
        },
        layangan: {
          ghost: { id: 'Tahan buat tarik tukik, lepas buat ulur!', en: 'Hold to dive-pull, release to rise!' },
          steps: [
            { zone: 'ly:sky', demo: 'ly:pull', rect: [0.5, 0.44, 0.84, 0.38], gesture: 'none',
              tId: 'Tahan & Geser untuk Tarik Tukik', dId: 'Tahan dan geser jarimu biar layangan meluncur tajam ke arah jarimu dan benang gelasan jadi tegang!',
              tEn: 'Hold & Drag to Pull Dive', dEn: 'Press and drag anywhere to make your kite dive sharply toward your finger and tighten the string!' },
            { zone: 'ly:sky', demo: 'ly:ulur', rect: [0.5, 0.44, 0.84, 0.38], gesture: 'none',
              tId: 'Lepas buat Ulur & Dinginin Benang', dId: 'Lepas jari biar layangan naik ketiup angin dan dinginin benang sebelum kepanasan.',
              tEn: 'Release to Rise & Cool Down', dEn: 'Let go so the wind lifts your kite back up and cools down your string tension.' },
            { zone: 'ly:sky', demo: 'ly:cut', rect: [0.5, 0.44, 0.84, 0.38], gesture: 'none',
              tId: 'Silangkan & Adu Gelasan!', dId: 'Saat benang bersilangan (ADU GELASAN!), tarik cepat untuk memotong benang lawan lebih dulu!',
              tEn: 'Cross & Cut the String!', dEn: 'When lines cross (STRING CLASH!), pull fast to slice your rival’s string before yours snaps!' }
          ]
        },
        botol: {
          ghost: { id: 'Geser joran ke leher botol, lalu angkat pelan!', en: 'Move the rod to the bottle neck, then lift slowly!' },
          steps: [
            { zone: 'bt:arena', demo: 'bt:hook', rect: [0.5, 0.50, 0.86, 0.42], gesture: 'none',
              tId: 'Kaitkan Gelang ke Leher Botol', dId: 'Geser jarimu di layar buat menggerakkan joran bambu sampai gelang tali masuk mengait ke leher botol.',
              tEn: 'Hook the Ring on the Bottle Neck', dEn: 'Drag on screen to steer the bamboo rod until the string ring slips onto the bottle neck.' },
            { zone: 'bt:arena', demo: 'bt:lift', rect: [0.5, 0.50, 0.86, 0.42], gesture: 'none',
              tId: 'Angkat Perlahan & Sejajar', dId: 'Setelah terkait, angkat joran pelan ke atas sambil menjaga ujung joran tetap sejajar di atas leher botol.',
              tEn: 'Lift Slowly & Keep Level', dEn: 'Once hooked, lift the rod steadily upward while keeping the rod tip aligned above the bottle neck.' },
            { zone: 'bt:arena', demo: 'bt:stand', rect: [0.5, 0.50, 0.86, 0.42], gesture: 'none',
              tId: 'Tahan Tegak Sampai Berdiri!', dId: 'Jangan tarik terlalu cepat atau miring biar gelang tidak lepas. Tahan tegak sebentar sampai botol BERDIRI!',
              tEn: 'Hold Upright Until It Stands!', dEn: 'Avoid pulling too fast or at an angle so the ring stays hooked. Hold upright briefly until it STANDS!' }
          ]
        },
        remi: {
          ghost: { id: 'Ambil kartu, susun Seri/Set, lalu buang 1!', en: 'Draw a card, meld Seri/Set, then discard 1!' },
          steps: [
            { zone: 'rm:stock', rect: [0.5, 0.44, 0.56, 0.22], gesture: 'tap',
              tId: 'Ambil Kartu di Awal Giliran', dId: 'Tap Tumpukan Kartu ketutup atau Kartu Buangan di tengah meja buat ambil 1 kartu di awal giliranmu.',
              tEn: 'Draw a Card Each Turn', dEn: 'Tap the face-down deck or the center discard pile to draw 1 card at the start of your turn.' },
            { zone: 'rm:hand', demo: 'rm:meld', rect: [0.5, 0.80, 0.88, 0.20], gesture: 'tap',
              tId: 'Susun Kombinasi Seri / Set', dId: 'Pilih 3+ kartu berurutan sejenis (Seri) atau 3–4 kartu angka sama (Set), lalu turunkan ke meja untuk poin!',
              tEn: 'Build Seri or Set Melds', dEn: 'Select 3+ suited cards in sequence (Run) or 3–4 of a kind (Set), then lay them down for points!' },
            { zone: 'rm:hand', rect: [0.5, 0.80, 0.88, 0.20], gesture: 'swipe-up',
              tId: 'Buang 1 Kartu & Tutup Remi!', dId: 'Akhiri giliran dengan membuang 1 kartu. Habiskan semua kartu di tangan (Tutup Remi!) untuk bonus poin terbesar!',
              tEn: 'Discard 1 & Go Out!', dEn: 'End each turn by discarding 1 card. Empty your hand first to score the biggest Remi bonus!' }
          ]
        },
        domino: {
          ghost: { id: 'Tap kartu yang angkanya cocok sama ujung meja!', en: 'Tap a card matching either open end!' },
          steps: [
            { zone: 'dm:hand', demo: 'dm:tile', rect: [0.5, 0.82, 0.88, 0.20], gesture: 'tap',
              tId: 'Tap Kartu yang Cocok', dId: 'Pilih kartu domino di tanganmu yang angkanya cocok dengan ujung kiri atau kanan rantai di meja! Kalau mentok, tekan LEWAT.',
              tEn: 'Tap a Matching Card', dEn: 'Tap any card in your hand whose pips match either open end of the chain! No match? Tap PASS.' },
            { zone: 'dm:table', demo: 'dm:chain', rect: [0.5, 0.48, 0.82, 0.34], gesture: 'none',
              tId: 'Habiskan Kartu untuk Menang Gaple!', dId: 'Pemain pertama yang kartunya habis menang GAPLE! Kalau semua lewat (Meja Buntu), sisa mata terkecil yang menang.',
              tEn: 'Empty Your Cards to Win!', dEn: 'First player to empty all 7 cards wins GAPLE! If all 4 pass (blocked board), lowest pip total wins.' }
          ]
        },
        catur: {
          ghost: { id: 'Tap bidak putihmu lalu tap titik hijau!', en: 'Tap your white piece then tap a green dot!' },
          steps: [
            { zone: 'ct:whitePieces', demo: 'ct:pick', rect: [0.5, 0.66, 0.76, 0.22], gesture: 'tap',
              tId: 'Pilih Bidak Putihmu', dId: 'Tap bidak putih mana aja buat lihat semua petak langkah sahnya di papan kayu.',
              tEn: 'Select Your White Piece', dEn: 'Tap any of your white pieces to highlight all legal destination squares on the board.' },
            { zone: 'ct:legalDots', demo: 'ct:move', rect: [0.5, 0.50, 0.76, 0.26], gesture: 'tap',
              tId: 'Tap Titik Hijau & Bikin Skakmat!', dId: 'Tap titik hijau buat melangkah atau makan bidak lawan. Dukung Rokade, En Passant, Promosi Pion, dan mode 2P!',
              tEn: 'Tap Green Dots & Checkmate!', dEn: 'Tap a green dot to move or capture. Full rules supported: Castling, En Passant, Promotion & 2P mode!' }
          ]
        },
        hub: {
          ghost: { id: 'Tap kartu game mana aja buat mulai main!', en: 'Tap any game card to start playing!' },
          steps: [
            { sel: '#hub-game-grid .polaroid-card', rect: [0.28, 0.48, 0.42, 0.24], gesture: 'tap',
              tId: '1. Cara Buka & Mainin Game', dId: 'Tap kartu foto polaroid game mana aja buat masuk ke lobinya. Di sana kamu bisa pilih Level, Mode 2P, atau ganti skin di Toko lalu tekan MAIN!',
              tEn: '1. Open & Play Any Game', dEn: 'Tap any polaroid game card to open its lobby. From there, pick your Level, 2P Mode, or Shop skins, then hit PLAY!' },
            { sel: '#view-hub .hub-split-row', rect: [0.50, 0.22, 0.94, 0.10], gesture: 'tap',
              tId: '2. Pemain, Mesin Gacha & Tombol Cari', dId: 'Ketuk ikon orang di kiri untuk lihat statistik Pemain Game Nostalgia, ketuk Mesin Gacha di tengah biar dipilihin game acak seru, atau ketuk kaca pembesar di kanan buat cari game cepat!',
              tEn: '2. Players, Gacha Machine & Search', dEn: 'Tap the people icon on the left to see Game Nostalgia Players stats, spin the Gacha Machine in the center for a fun random pick, or tap the search icon on the right to find any game fast!' },
            { sel: '#view-hub .star-pill', rect: [0.84, 0.06, 0.26, 0.08], gesture: 'tap',
              tId: '3. Dompet Bintang  & Toko Skin', dId: 'Tiap level yang kamu kelarin kasih Bintang . Tap ikon Bintang ini buat buka Dompet Bintang, cek misi harian, dan belanja skin!',
              tEn: '3. Star Wallet  & Skin Shops', dEn: 'Earn Stars  from every level. Tap this Star pill to open your Star Wallet, daily missions, and unlockable skins!' },
            { sel: '#btn-hub-settings', rect: [0.10, 0.06, 0.16, 0.08], gesture: 'tap',
              tId: '4. Pengaturan, Bahasa & Save/Load', dId: 'Tap ikon gerigi ini buat atur suara, tema visual, bahasa ID/EN, FAQ, panduan ulang, serta Simpan & Muat progresmu kapan aja!',
              tEn: '4. Settings, Language & Save/Load', dEn: 'Tap the gear icon for sound, visual themes, ID/EN language, FAQ, this guide, and Save & Load progress backups anytime!' },
            { sel: '#btn-brand-theme-toggle', rect: [0.34, 0.06, 0.16, 0.08], gesture: 'tap',
              tId: '5. Ganti Dark Mode & Light Mode', dId: 'Tap logo tiga titik di sebelah tulisan Game Nostalgia ini kapan aja buat langsung ganti antara tampilan Dark Mode dan Light Mode!',
              tEn: '5. Quick Dark & Light Mode', dEn: 'Tap this three-dot emblem next to the Game Nostalgia logo anytime to switch right away between Dark Mode and Light Mode!' }
          ]
        },
        congklak: {
          ghost: { id: 'Tap lubang di sisi kananmu!', en: 'Tap a pit on your right side!' },
          steps: [
            { cgZone: 'p1Pits', demo: 'cg:sow', rect: [0.64, 0.62, 0.26, 0.36], gesture: 'tap',
              tId: 'Pilih Lubang di Sisimu (Kanan)', dId: 'Tap salah satu lubang berisi di sisi kananmu buat ngambil biji lalu nebarin satu per satu muter papan.',
              tEn: 'Pick a Pit on Your Side (Right)', dEn: 'Tap any filled pit on your right-hand side to scoop up the seeds and sow them one by one around the board.' },
            { cgZone: 'p1Store', demo: 'cg:store', rect: [0.5, 0.84, 0.46, 0.16], gesture: 'tap',
              tId: 'Mendarat di Lumbung = Jalan Lagi!', dId: 'Kalau biji terakhirmu jatuh pas di Lumbung bawah milikmu, kamu langsung dapat giliran main lagi!',
              tEn: 'Land in Your Store = Free Turn!', dEn: 'If your final seed drops right into your bottom storehouse, you immediately get another turn!' },
            { cgZone: 'capture', demo: 'cg:capture', rect: [0.5, 0.46, 0.56, 0.24], gesture: 'tap',
              tId: 'Jurus Nembak Lawan', dId: 'Biji terakhir jatuh di lubang kosong di sisi kananmu? Semua biji lawan tepat di seberangnya langsung masuk ke lumbungmu!',
              tEn: 'Capture Across the Board', dEn: 'Finish in an empty pit on your side? You capture all of your rival’s seeds straight across into your store!' }
          ]
        },
        hockey: {
          ghost: { id: 'Geser pemukul di area bawah!', en: 'Slide your mallet!' },
          steps: [
            { zone: 'hk:bottom', demo: 'hk:move', rect: [0.5, 0.72, 0.68, 0.24], gesture: 'slide',
              tId: 'Geser Pemukul (Mallet)', dId: 'Tekan dan geser jarimu di separuh meja bawah buat gerakin pemukul dan hadang puck lawan.',
              tEn: 'Glide Your Mallet', dEn: 'Touch and drag anywhere on the bottom half of the table to steer your mallet and defend your goal.' },
            { zone: 'hk:mid', demo: 'hk:smash', rect: [0.5, 0.50, 0.68, 0.32], gesture: 'swipe-up',
              tId: 'Dorong Cepat Buat Smash!', dId: 'Hantam puck sambil dorong cepat ke depan atau pantulkan ke dinding samping biar lawan mati langkah!',
              tEn: 'Push Fast to Smash!', dEn: 'Strike the puck with a quick forward push or bank it off the side walls to catch your rival off guard!' },
            { zone: 'hk:goal', demo: 'hk:goal', rect: [0.5, 0.24, 0.62, 0.20], gesture: 'none',
              tId: 'Bobol Gawang Lawan', dId: 'Masukkan puck ke gawang atas buat cetak gol! Di mode 2 Pemain, kalian bisa duel langsung atas-bawah di 1 HP.',
              tEn: 'Score in the Top Goal', dEn: 'Blast the puck into the top goal to score! In 2-Player mode, two friends can battle face-to-face on one screen.' }
          ]
        },
        air: {
          ghost: { id: 'Tap tombol pompa kiri/kanan!', en: 'Tap left/right pump buttons!' },
          steps: [
            { sel: '#view-air .aqua-pump-dock', demo: 'ar:pump', rect: [0.5, 0.86, 0.84, 0.16], gesture: 'slide',
              tId: 'Pompa Kiri & Kanan', dId: 'Pencet tombol pompa kiri atau kanan buat nyemburin gelembung air. Tekan pelan buat dorongan halus, cepat buat semburan kenceng!',
              tEn: 'Left & Right Water Pumps', dEn: 'Press the left or right pump buttons to blast water jets. Tap gently for soft lifts, or rapid-tap for strong bursts!' },
            { zone: 'ar:pegs', demo: 'ar:hook', rect: [0.5, 0.48, 0.68, 0.34], gesture: 'none',
              tId: 'Arahin Gelang ke Jarum', dId: 'Biarkan gelang melayang datar di air supaya mulus masuk ke tiang jarum. Kalau terlalu miring, gelang bisa mantul!',
              tEn: 'Land Rings on the Pegs', dEn: 'Let the rings float level so they drop cleanly onto the pegs. Tilted rings can bounce right off!' },
            { zone: 'ar:pegs', demo: 'ar:gentle', rect: [0.5, 0.48, 0.68, 0.34], gesture: 'none',
              tId: 'Jangan Kebanyakan Pompa', dId: 'Hati-hati pas gelang udah banyak yang masuk! Semburan air terlalu kuat bisa bikin gelang yang sudah masuk loncat keluar lagi.',
              tEn: 'Easy on the Pressure', dEn: 'Once rings are on the pegs, pump gently. A huge blast can knock your scored rings right back off!' }
          ]
        },
        bebek: {
          ghost: { id: 'Tap bebeknya buat nembak!', en: 'Tap a duck to shoot!' },
          steps: [
            { bbRole: 'duck', rect: [0.5, 0.48, 0.44, 0.20], gesture: 'tap',
              tId: 'Tap Langsung Bebeknya!', dId: 'Tap tepat di bebek yang lewat di 3 jalur rel buat nembakin peluru gabus pasar malam!',
              tEn: 'Tap Ducks to Shoot!', dEn: 'Tap right on the ducks gliding across the 3 carnival rails to fire cork shots!' },
            { bbRole: 'gold', rect: [0.5, 0.31, 0.44, 0.20], gesture: 'tap',
              tId: 'Incar Bebek Emas & Combo', dId: 'Tembakan beruntun tanpa meleset bikin COMBO naik terus! Kejar Bebek Emas bermahkota buat poin gede.',
              tEn: 'Chase Gold Ducks & Combos', dEn: 'Chain hits without missing to build a COMBO! Snipe crowned Golden Ducks for big bonus points.' },
            { bbRole: 'decoy', rect: [0.5, 0.66, 0.44, 0.20], gesture: 'avoid',
              tId: 'Hindarin Papan Silang Merah', dId: 'Awas jangan sampai nembak papan silang merah  ini, nanti combomu putus dan waktumu kepotong!',
              tEn: 'Avoid Red X Boards', dEn: 'Hold your fire on this red  board. Hitting it breaks your combo and drains your timer!' }
          ]
        },
        gimbot: {
          ghost: { id: 'Geser balok & tombol merah putar!', en: 'Move blocks & red button rotates!' },
          steps: [
            { sel: '#view-gimbot .gm-steer-group', rect: [0.24, 0.85, 0.44, 0.22], gesture: 'dpad',
              tId: 'Tombol Arah Kuning', dId: 'Pakai  dan  buat geser balok ke kiri/kanan,  buat turun cepat, dan  buat langsung jatuhin balok (Hard Drop).',
              tEn: 'Yellow D-Pad Controls', dEn: 'Use  and  to slide blocks,  to drop faster, and  to slam a block straight down (Hard Drop).' },
            { sel: '#btn-gm-rotate', rect: [0.76, 0.85, 0.32, 0.22], gesture: 'tap',
              tId: 'Tombol Merah Putar Balok', dId: 'Tap tombol merah besar (atau tap langsung di layar LCD) buat muter bentuk balok biar pas nutupin celah!',
              tEn: 'Big Red Rotate Button', dEn: 'Hit the big red button (or tap the LCD screen) to spin blocks so they fit snug into gaps!' },
            { gmZone: 'bottomRows', rect: [0.39, 0.66, 0.50, 0.22], gesture: 'none',
              tId: 'Penuhi Baris & Capai Target', dId: 'Isi 1 baris penuh tanpa bolong buat ngancurin barisnya! Kejar target baris sebelum tumpukan balok nyentuh atas.',
              tEn: 'Clear Full Lines', dEn: 'Fill an entire horizontal row to clear it! Hit the level’s line target before your stack reaches the top.' }
          ]
        },
        ulartangga: {
          ghost: { id: 'Tap Kocok Dadu!', en: 'Tap Roll Dice!' },
          steps: [
            { sel: '#btn-ut-act', demo: 'ut:dice', rect: [0.5, 0.86, 0.60, 0.14], gesture: 'tap',
              tId: 'Tekan Kocok Dadu!', dId: 'Tap tombol Kocok Dadu di bawah buat lempar dadu dan jalanin pionmu di papan kotak 1 sampai 100.',
              tEn: 'Tap to Roll the Dice!', dEn: 'Hit the Roll Dice button below to toss the die and march your pawn across squares 1 to 100.' },
            { zone: 'ut:board', demo: 'ut:ladder', rect: [0.5, 0.44, 0.72, 0.36], gesture: 'none',
              tId: 'Naik Tangga, Hindarin Ular', dId: 'Berhenti di kaki Tangga langsung melesat naik! Tapi kalau mendarat di kepala Ular, siap-siap merosot turun.',
              tEn: 'Climb Ladders, Dodge Snakes', dEn: 'Land at the foot of a ladder to zip straight up! Land on a snake’s head and you’ll slide right down.' },
            { sel: '#btn-ut-act', demo: 'ut:six', rect: [0.5, 0.86, 0.60, 0.14], gesture: 'tap',
              tId: 'Angka 6 Dapat Lempar Lagi!', dId: 'Hoki dapat mata dadu 6? Kamu dapat bonus lempar sekali lagi! Jadilah yang pertama nyampe kotak 100.',
              tEn: 'Roll a 6 for a Bonus Turn!', dEn: 'Rolled a 6? You earn an extra roll! Be the first player to reach square 100 to take the win.' }
          ]
        },
        sos: {
          ghost: { id: 'Pilih S/O lalu tap kotak!', en: 'Pick S/O then tap a square!' },
          steps: [
            { sel: '#view-sos .ar-pump-bar', rect: [0.5, 0.88, 0.82, 0.14], gesture: 'slide',
              tId: 'Pilih Huruf S atau O', dId: 'Pilih dulu huruf S atau O lewat dua tombol di bawah sebelum ngisi kotak di buku tulis.',
              tEn: 'Choose Letter S or O', dEn: 'Pick either S or O using the two buttons below before placing your mark on the notebook.' },
            { soZone: 'emptyCell', rect: [0.38, 0.56, 0.24, 0.16], gesture: 'tap',
              tId: 'Tap Kotak Kosong', dId: 'Tap tepat di dalam kotak kosong mana aja buat nulis hurufmu. Bentuk kata S-O-S mendatar, tegak, atau miring biar dapet +1 Poin!',
              tEn: 'Tap an Empty Square', dEn: 'Tap right inside any empty square to write your letter. Spell S-O-S across, down, or diagonally for +1 Point!' },
            { soZone: 'sosLine', rect: [0.5, 0.56, 0.68, 0.24], gesture: 'none',
              tId: 'Bikin SOS = Jalan Lagi!', dId: 'Begitu hurufmu membentuk S-O-S, langsung dicoret seperti ini dan kamu dapat giliran lagi! Coretan terbanyak yang menang.',
              tEn: 'Score an SOS = Go Again!', dEn: 'As soon as your letters spell S-O-S, it gets crossed out like this and you earn another turn! Most SOS lines win!' }
          ]
        },
        gelang: {
          ghost: { id: 'Swipe ke atas buat lempar gelang!', en: 'Swipe up to toss a ring!' },
          steps: [
            { zone: 'gl:start', demo: 'gl:swipe', rect: [0.5, 0.78, 0.56, 0.22], gesture: 'swipe-up',
              tId: 'Swipe ke Atas Buat Lempar', dId: 'Geser jari ke atas (swipe) buat ngelempar gelang rotan! Tarikan pendek buat baris depan, tarikan panjang buat baris belakang.',
              tEn: 'Swipe Up to Toss', dEn: 'Swipe upward to launch a rattan ring! Short swipes land in the front row, longer swipes reach the back row.' },
            { zone: 'gl:bottle', demo: 'gl:hook', rect: [0.42, 0.46, 0.44, 0.24], gesture: 'none',
              tId: 'Pas di Tengah Biar Ngunci!', dId: 'Bikin gelangnya jatuh pas di tengah botol atau kotak hadiah biar langsung ngunci (RING IN!) dan nggak mental.',
              tEn: 'Center Your Aim to Lock In', dEn: 'Drop the ring squarely over a bottle or prize box so it hooks cleanly instead of bouncing off.' },
            { zone: 'gl:back', demo: 'gl:gold', rect: [0.5, 0.34, 0.72, 0.22], gesture: 'none',
              tId: 'Incar Hadiah Emas & Cek Angin', dId: 'Hadiah Emas  kasih skor jumbo! Di level tinggi perhatikan arah angin supaya lemparanmu nggak melenceng.',
              tEn: 'Grab Gold Prizes & Watch Wind', dEn: 'Golden Prizes  score huge points! On higher levels, check the wind breeze so your toss stays on target.' }
          ]
        },
        buaya: {
          ghost: { id: 'Tap cepet binatang yang nongol!', en: 'Tap popping critters fast!' },
          steps: [
            { zone: 'by:normal', demo: 'by:bonk', rect: [0.32, 0.36, 0.34, 0.22], gesture: 'tap',
              tId: 'Tap Cepet yang Nongol!', dId: 'Begitu binatang muncul dari lubang, langsung tap buat mukul (+10) dan kejar yang emas (+25)!',
              tEn: 'Whack Popping Critters!', dEn: 'As soon as critters pop up from the holes, tap fast to bonk them (+10) and grab golden ones (+25)!' },
            { zone: 'by:helmet', demo: 'by:helmet', rect: [0.50, 0.53, 0.36, 0.24], gesture: 'tap',
              tId: 'Berhelm 2x Tap & Bonus Combo', dId: 'Binatang pakai helm butuh 2 kali tap! Pukulan beruntun tanpa meleset bikin poinmu jadi 2x lipat!',
              tEn: 'Helmets Take 2 Hits & 2x Combo', dEn: 'Helmeted critters need 2 taps! Chain hits smoothly to fire up a 2x score combo!' },
            { zone: 'by:bomb', demo: 'by:bomb', rect: [0.68, 0.70, 0.34, 0.22], gesture: 'avoid',
              tId: 'Awas Jangan Tap Bom!', dId: 'Kalau ada Bom ikut nongol kayak gini, tahan jarimu! Ngetap bom bakal bikin waktumu kepotong.',
              tEn: 'Don’t Tap the Bombs!', dEn: 'If a bomb pops out like this, hands off! Hitting a bomb cuts into your remaining time.' }
          ]
        },
        kaleng: {
          ghost: { id: 'Swipe ke atas bidik kaleng bawah!', en: 'Swipe up at the bottom cans!' },
          steps: [
            { zone: 'kn:ball', demo: 'kn:swipe', rect: [0.5, 0.78, 0.52, 0.22], gesture: 'swipe-up',
              tId: 'Swipe ke Atas Buat Lempar Bola', dId: 'Geser ke atas dari bola ke arah tumpukan kaleng. Bidik baris bawah biar semua kaleng ambruk, dan incar Kaleng Emas buat +1 bola!',
              tEn: 'Swipe Up to Throw', dEn: 'Swipe upward from the ball toward the cans. Aim for the bottom row to topple the stack, and hit Gold Cans for +1 bonus ball!' }
          ]
        },
        wadah: {
          ghost: { id: 'Swipe ke atas ke arah gelas!', en: 'Swipe up into the cups!' },
          steps: [
            { zone: 'wd:start', demo: 'wd:swipe', rect: [0.5, 0.78, 0.54, 0.22], gesture: 'swipe-up',
              tId: 'Swipe ke Atas Lempar Ping Pong', dId: 'Geser ke atas buat ngelempar bola ping pong! Tarikan pendek buat gelas depan, tarikan lebih panjang buat gelas belakang.',
              tEn: 'Swipe Up to Toss the Ball', dEn: 'Swipe upward to toss the ping pong ball! Short swipes hit front cups, longer swipes arc to the back.' },
            { zone: 'wd:table', demo: 'wd:bounce', rect: [0.5, 0.48, 0.74, 0.32], gesture: 'swipe-up',
              tId: 'Bisa Masuk Lewat Pantulan!', dId: 'Bola ping pong mantul seru di meja dan bibir gelas, kalau masuk lewat pantulan, kamu dapat bonus +5 PANTUL!',
              tEn: 'Bounce Shots Score Extra!', dEn: 'Ping pong balls bounce off the table and cup rims. Bank a bounce shot into a cup for a +5 BOUNCE bonus!' },
            { zone: 'wd:gold', demo: 'wd:gold', rect: [0.5, 0.34, 0.54, 0.20], gesture: 'none',
              tId: 'Incar Gelas Emas ', dId: 'Bidik Gelas Emas  (+35) buat skor besar dan hindarin gelas yang ketutup di level tinggi!',
              tEn: 'Aim for Golden Cups ', dEn: 'Sink Golden Cups  (+35) for huge points and watch out for lidded cups on higher levels!' }
          ]
        },
        gasing: {
          ghost: { id: 'Tarik mundur & lepas buat tabrak!', en: 'Pull back & release to clash!' },
          steps: [
            { zone: 'gs:player', demo: 'gs:pull', rect: [0.5, 0.64, 0.56, 0.26], gesture: 'slingshot',
              tId: 'Tarik Mundur & Lepas', dId: 'Tekan dan tarik mundur di mana aja lalu lepas buat nyabet gasing kayumu meluncur nabrak gasing lawan!',
              tEn: 'Pull Back & Launch', dEn: 'Drag back anywhere on the arena and release to sling your wooden top straight into your rival!' },
            { zone: 'gs:arena', demo: 'gs:clash', rect: [0.5, 0.46, 0.68, 0.34], gesture: 'slingshot',
              tId: 'Hantam Sampai Goyah atau Ring Out!', dId: 'Benturan keras bikin putaran lawan cepat habis sampai roboh, atau dorong keluar garis arena buat menang Ring Out!',
              tEn: 'Drain Spin or Score a Ring Out!', dEn: 'Hard clashes drain your rival’s spin until they wobble and fall, or slam them outside the ring for a Ring Out!' },
            { zone: 'gs:edge', demo: 'gs:edge', rect: [0.5, 0.66, 0.72, 0.24], gesture: 'none',
              tId: 'Jaga Gasingmu di Dalam Garis', dId: 'Jangan terlalu nafsu nabrak di pinggir arena biar gasingmu nggak ikut kepental keluar duluan!',
              tEn: 'Stay Inside the Ring', dEn: 'Watch your angles near the edge so your own top doesn’t fly out of bounds first!' }
          ]
        },
        gearclash: {
          ghost: { id: 'Tarik & lepas buat seruduk + SPIN!', en: 'Pull & release to ram + SPIN!' },
          steps: [
            { zone: 'gc:player', demo: 'gc:pull', rect: [0.5, 0.64, 0.56, 0.26], gesture: 'slingshot',
              tId: 'Tarik & Lepas Buat Seruduk!', dId: 'Tarik mundur lalu lepas di layar buat meluncurkan serudukan tajam mobil Gear-mu ke arah lawan!',
              tEn: 'Pull & Release to Ram!', dEn: 'Drag back and release anywhere to launch a high-speed ramming dash straight into your rival Gear!' },
            { sel: '#btn-gc-spin', rect: [0.5, 0.86, 0.34, 0.16], gesture: 'tap',
              tId: 'Tombol SPIN! (Cooldown 3 Detik)', dId: 'Tap tombol SPIN! di bawah kapan aja (isi ulang cepet cuma 3 detik!) buat putaran 360° berdaya lontar besar!',
              tEn: 'SPIN! Attack (3s Cooldown)', dEn: 'Tap the SPIN! button below (fast 3-second recharge!) for a 360° whip-pivot smash with massive knockback!' },
            { zone: 'gc:stadium', demo: 'gc:clash', rect: [0.5, 0.46, 0.72, 0.36], gesture: 'none',
              tId: 'Habisin Energi Lawan & Duel 2P!', dId: 'Terus seruduk & pakai SPIN! buat nguras energi lawan sampai 0% (Smash KO!). Bisa juga Main Bareng 2P di satu HP!',
              tEn: 'Drain Rival to KO & 2P Duel!', dEn: 'Keep ramming & using SPIN! to drain rival energy to 0% (Smash KO!). Also supports 1v1 2P on one phone!' }
          ]
        },
        beyblade: {
          ghost: { id: 'Tarik & lepas buat hantam lawan!', en: 'Pull & release to clash!' },
          steps: [
            { zone: 'bx:player', demo: 'bx:pull', rect: [0.5, 0.64, 0.56, 0.26], gesture: 'slingshot',
              tId: 'Tarik & Hantam di Stadion', dId: 'Tarik mundur lalu lepas buat meluncurkan serangan ngebut ke arah Gasing Modern lawan di dalam stadion!',
              tEn: 'Pull & Strike in the Stadium', dEn: 'Drag back and release to launch a high-speed dash straight into your rival’s Battle Top!' },
            { zone: 'bx:stadium', demo: 'bx:burst', rect: [0.5, 0.46, 0.70, 0.34], gesture: 'slingshot',
              tId: 'Pantulkan Dinding & Burst Finish!', dId: 'Manfaatkan lengkungan dinding stadion buat bantingan ekstra keras sampai lawan pecah (Burst) atau habis putaran!',
              tEn: 'Use Stadium Walls for Burst!', dEn: 'Ride the stadium walls for heavy collisions until your opponent bursts or runs out of spin!' },
            { zone: 'bx:stadium', demo: 'bx:pvp', rect: [0.5, 0.46, 0.68, 0.34], gesture: 'none',
              tId: 'Bisa Duel 1 vs 1 Bareng Teman', dId: 'Di mode 1 vs 1, Pemain 1 (bawah) dan Pemain 2 (atas) bisa tarik dan bentrok barengan di satu HP!',
              tEn: '1v1 Battle on One Phone', dEn: 'In 1v1 mode, Player 1 (bottom) and Player 2 (top) can launch and clash simultaneously on one screen!' }
          ]
        },
        billiard: {
          ghost: { id: 'Tarik stik mundur & lepas!', en: 'Pull the cue back & release!' },
          steps: [
            { zone: 'bp:cue', demo: 'bp:pull', rect: [0.5, 0.68, 0.56, 0.26], gesture: 'slingshot',
              tId: 'Bidik & Tarik Stik Cue', dId: 'Tekan lalu tarik stik ke belakang di meja buat atur arah bidikan dan tenaga sodokan bola putih.',
              tEn: 'Aim & Pull the Cue Stick', dEn: 'Touch and drag backward on the table to line up your aim and set the power of your cue shot.' },
            { zone: 'bp:rack', demo: 'bp:pocket', rect: [0.5, 0.42, 0.62, 0.30], gesture: 'slingshot',
              tId: 'Masukkan Semua Bola Target', dId: 'Lepas jari buat nyodok bola putih! Sapu bersih bola targetmu lalu tutup dengan bola 8 hitam sebelum waktu habis.',
              tEn: 'Pocket Your Target Balls', dEn: 'Release to shoot! Sink all your target balls and finish with the black 8-ball before the clock runs out.' },
            { zone: 'bp:pocketCorner', demo: 'bp:scratch', rect: [0.72, 0.74, 0.34, 0.22], gesture: 'none',
              tId: 'Jangan Sampai Bola Putih Masuk!', dId: 'Hati-hati sudut pantulan, kalau bola putih ikut masuk lubang sudut (Scratch), waktumu bakal kena penalti!',
              tEn: 'Avoid Scratching the Cue Ball', dEn: 'Watch your rebound angles. Pocketing the white cue ball triggers a scratch time penalty!' }
          ]
        },
        karung: {
          ghost: { id: 'Tahan & lepas di zona hijau/emas!', en: 'Hold & release in green/gold!' },
          steps: [
            { sel: '#btn-kr-hop', rect: [0.5, 0.85, 0.70, 0.14], gesture: 'hold-release',
              tId: 'Tahan Buat Isi Tenaga', dId: 'Tahan tombol lompat (atau tahan layar) buat nekuk lutut dan ngisi bar tenaga lompatan karungmu!',
              tEn: 'Hold to Charge Your Jump', dEn: 'Press and hold the hop button (or screen) to crouch and charge your sack-jump power bar!' },
            { zone: 'kr:bar', demo: 'kr:bar', rect: [0.5, 0.80, 0.76, 0.09], gesture: 'none',
              tId: 'Lepas di Zona Hijau / Emas!', dId: 'Lepas pas jarumnya di zona hijau atau emas biar lompatanmu jauh banget! Jangan kebablasan ke zona merah, nanti terguling!',
              tEn: 'Release in the Green / Gold Zone!', dEn: 'Let go right inside the green or gold sweet spot for a mega leap! Hold into red and you’ll tumble!' },
            { zone: 'kr:track', demo: 'kr:mud', rect: [0.48, 0.56, 0.76, 0.26], gesture: 'none',
              tId: 'Lompati Lumpur ke Garis Finis', dId: 'Atur ritme lompatan buat ngelewatin kubangan lumpur dan salip pelomba lain menuju garis finis 17-an!',
              tEn: 'Hop Over Mud to the Finish', dEn: 'Keep a steady rhythm to leap over mud puddles and beat the other racers to the finish line!' }
          ]
        },
      };

      const GN_COACH_VIEW_TO_ID = Object.fromEntries(
        Object.entries(GN_COACH_META).map(([gid, cfg]) => [cfg.view, gid])
      );

      let _gnCoach = { open: false, gid: null, step: 0, fromPause: false, suspended: null, suspendedClassic: null, pendingGid: null, closeTimer: 0, enterTimer: 0, ghostTimer: 0, demoRaf: 0, demoT0: 0, lastBox: null };

      function gnCoachHasSeen(gid) {
        return Boolean(settings && settings.gnCoachSeen && settings.gnCoachSeen[gid]);
      }

      function gnCoachMarkSeen(gid) {
        if (!gid) return;
        if (!settings.gnCoachSeen || typeof settings.gnCoachSeen !== 'object') settings.gnCoachSeen = {};
        settings.gnCoachSeen[gid] = true;
        const m = GN_COACH_META[gid];
        if (m && m.oldSeen) settings[m.oldSeen] = true;
        saveSettings();
      }

      function gnCoachPauseGame(viewName) {
        if (viewName === 'hub') return;
        try {
          if (viewName === 'remi' && typeof rm !== 'undefined') {
            if (rm.phase === 'ended') return false;
            rm.phaseBeforePause = rm.phase === 'paused' ? (rm.phaseBeforePause || 'draw') : rm.phase;
            rm.phase = 'paused';
            return true;
          }
          if (viewName === 'domino' && typeof dm !== 'undefined') {
            if (dm.phase === 'ended') return false;
            dm.phaseBeforePause = dm.phase === 'paused' ? (dm.phaseBeforePause || 'turn') : dm.phase;
            dm.phase = 'paused';
            return true;
          }
          if (V14_ENGINES[viewName]) {
            const eng = V14_ENGINES[viewName];
            if (eng.st.phase === 'ended') return false;
            eng.st.phaseBeforePause = eng.st.phase === 'paused' ? (eng.st.phaseBeforePause || 'playing') : eng.st.phase;
            eng.st.phase = 'paused';
            return true;
          }
          const map = {
            karambol: () => (typeof km !== 'undefined' ? [km, 'aiming'] : null),
            bebek: () => (typeof bb !== 'undefined' ? [bb, 'playing'] : null),
            karung: () => (typeof kr !== 'undefined' ? [kr, 'playing'] : null),
            air: () => (typeof ar !== 'undefined' ? [ar, 'playing'] : null),
            layangan: () => (typeof ly !== 'undefined' ? [ly, 'playing'] : null),
            botol: () => (typeof bt !== 'undefined' ? [bt, 'hooking'] : null),
            wadah: () => (typeof wd !== 'undefined' ? [wd, 'playing'] : null),
            tutup: () => (typeof tt !== 'undefined' ? [tt, 'playing'] : null),
            kaleng: () => (typeof kn !== 'undefined' ? [kn, 'playing'] : null),
            gelang: () => (typeof gl !== 'undefined' ? [gl, 'playing'] : null),
            hockey: () => (typeof hk !== 'undefined' ? [hk, 'playing'] : null),
            buaya: () => (typeof by !== 'undefined' ? [by, 'playing'] : null),
            gasing: () => (typeof gs !== 'undefined' ? [gs, 'playing'] : null),
            congklak: () => (typeof cg !== 'undefined' ? [cg, 'idle'] : null),
            game: () => (typeof state !== 'undefined' ? [state, 'aiming'] : null)
          };
          const got = map[viewName] ? map[viewName]() : null;
          if (!got) return false;
          const [obj, defPhase] = got;
          if (obj.phase === 'ended') return false;
          obj.phaseBeforePause = obj.phase === 'paused' ? (obj.phaseBeforePause || defPhase) : obj.phase;
          obj.phase = 'paused';
          return true;
        } catch (_) { return false; }
      }

      function gnCoachResumeGame(viewName) {
        if (viewName === 'hub') return;
        try {
          if (viewName === 'remi' && typeof rm !== 'undefined') {
            rm.phase = rm.phaseBeforePause || 'draw';
          } else if (viewName === 'domino' && typeof dm !== 'undefined') {
            dm.phase = dm.phaseBeforePause || 'turn';
          } else if (V14_ENGINES[viewName]) {
            const eng = V14_ENGINES[viewName];
            eng.st.phase = eng.st.phaseBeforePause || 'playing';
            if (eng.onResume) eng.onResume();
          } else if (viewName === 'karambol' && typeof km !== 'undefined') {
            km.phase = km.phaseBeforePause || 'aiming';
          } else if (viewName === 'bebek' && typeof bb !== 'undefined') {
            bb.phase = bb.phaseBeforePause || 'playing';
          } else if (viewName === 'karung' && typeof kr !== 'undefined') {
            kr.phase = kr.phaseBeforePause || 'playing';
          } else if (viewName === 'air' && typeof ar !== 'undefined') {
            ar.phase = ar.phaseBeforePause || 'playing';
          } else if (viewName === 'layangan' && typeof ly !== 'undefined') {
            ly.phase = ly.phaseBeforePause || 'playing';
          } else if (viewName === 'botol' && typeof bt !== 'undefined') {
            bt.phase = bt.phaseBeforePause || 'hooking';
          } else if (viewName === 'wadah' && typeof wd !== 'undefined') {
            wd.phase = wd.phaseBeforePause || 'playing';
          } else if (viewName === 'tutup' && typeof tt !== 'undefined') {
            tt.phase = tt.phaseBeforePause || 'playing';
          } else if (viewName === 'kaleng' && typeof kn !== 'undefined') {
            kn.phase = kn.phaseBeforePause || 'playing';
          } else if (viewName === 'gelang' && typeof gl !== 'undefined') {
            gl.phase = gl.phaseBeforePause || 'playing';
          } else if (viewName === 'hockey' && typeof hk !== 'undefined') {
            hk.phase = hk.phaseBeforePause || 'playing';
          } else if (viewName === 'buaya' && typeof by !== 'undefined') {
            by.phase = by.phaseBeforePause || 'playing';
          } else if (viewName === 'gasing' && typeof gs !== 'undefined') {
            gs.phase = gs.phaseBeforePause || 'playing';
          } else if (viewName === 'congklak' && typeof cg !== 'undefined') {
            cg.phase = cg.phaseBeforePause || 'idle';
          } else if (viewName === 'game' && typeof state !== 'undefined') {
            state.phase = state.phaseBeforePause || 'aiming';
          }
        } catch (_) {}
      }

      const GN_COACH_HAND_SVG = '<svg viewBox="0 0 48 48" fill="none" aria-hidden="true"><path d="M20.5 7.5a3.2 3.2 0 0 1 6.4 0v13.2l2.1-.6a3 3 0 0 1 3.7 2.2l.4 1.5 1.8-.3a2.9 2.9 0 0 1 3.4 2.4l.9 5.5c.7 4.4-1.5 9.1-5.8 10.6-3.1 1.1-7.8 1.2-11.2-.2-3.5-1.4-6-4.7-7.7-8.4l-3.4-6.9a2.9 2.9 0 0 1 1.4-3.9 3 3 0 0 1 3.8 1.1l3.2 4.3V7.5z" fill="#fffaf0" stroke="#2b2018" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round"/><path d="M23.7 10.8v11.4" stroke="#b5482b" stroke-width="2.1" stroke-linecap="round" opacity="0.45"/></svg>';

      function gnCoachGestureHtml(kind) {
        const hand = `<div class="gn-gest-hand">${GN_COACH_HAND_SVG}</div>`;
        if (kind === 'slingshot') {
          return `<div class="gn-gest-stage gn-gest-slingshot">
            <svg class="gn-gest-path" viewBox="0 0 136 136" fill="none">
              <line class="gn-gest-aim" x1="68" y1="68" x2="68" y2="18" stroke="#ffd166" stroke-width="3.5" stroke-linecap="round"/>
              <path d="M58 28 L68 14 L78 28" stroke="#ffd166" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
              <circle cx="68" cy="68" r="10" fill="rgba(255,209,102,0.28)" stroke="#fffaf0" stroke-width="2"/>
            </svg>
            <div class="gn-gest-ripple"></div>${hand}
          </div>`;
        }
        if (kind === 'slingshot-right') {
          return `<div class="gn-gest-stage gn-gest-slingshot-right">
            <svg class="gn-gest-path" viewBox="0 0 136 136" fill="none">
              <line class="gn-gest-aim" x1="68" y1="68" x2="118" y2="68" stroke="#ffd166" stroke-width="3.5" stroke-linecap="round"/>
              <path d="M108 58 L122 68 L108 78" stroke="#ffd166" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
              <circle cx="68" cy="68" r="10" fill="rgba(255,209,102,0.28)" stroke="#fffaf0" stroke-width="2"/>
            </svg>
            <div class="gn-gest-ripple"></div>${hand}
          </div>`;
        }
        if (kind === 'swipe-up') {
          return `<div class="gn-gest-stage gn-gest-swipe-up">
            <svg class="gn-gest-path" viewBox="0 0 136 136" fill="none">
              <path class="gn-gest-trail" d="M68 102 L68 24" stroke="#ffd166" stroke-width="4" stroke-linecap="round" stroke-dasharray="60"/>
              <path d="M56 36 L68 20 L80 36" stroke="#fffaf0" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            ${hand}
          </div>`;
        }
        if (kind === 'drag-drop') {
          return `<div class="gn-gest-stage gn-gest-drag-drop">
            <svg class="gn-gest-path" viewBox="0 0 136 136" fill="none">
              <path d="M44 92 Q68 68 90 46" stroke="#ffd166" stroke-width="3" stroke-dasharray="6 5" stroke-linecap="round"/>
              <circle cx="90" cy="46" r="8" fill="rgba(255,209,102,0.26)" stroke="#fffaf0" stroke-width="2"/>
            </svg>
            <div class="gn-gest-ripple"></div>${hand}
          </div>`;
        }
        if (kind === 'slide') {
          return `<div class="gn-gest-stage gn-gest-slide">
            <svg class="gn-gest-path" viewBox="0 0 136 136" fill="none">
              <line x1="26" y1="68" x2="110" y2="68" stroke="#ffd166" stroke-width="3.2" stroke-dasharray="6 5" stroke-linecap="round"/>
              <path d="M36 59 L24 68 L36 77 M100 59 L112 68 L100 77" stroke="#fffaf0" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            ${hand}
          </div>`;
        }
        if (kind === 'hold-release') {
          return `<div class="gn-gest-stage gn-gest-hold-release">
            <div class="gn-gest-hold-bar"><div class="gn-gest-hold-zone"></div><div class="gn-gest-hold-fill"></div></div>
            ${hand}
          </div>`;
        }
        if (kind === 'avoid') {
          return `<div class="gn-gest-stage gn-gest-avoid">
            <div class="gn-gest-avoid-ring"></div>
            <div class="gn-gest-avoid-ring is-outer"></div>
          </div>`;
        }
        if (kind === 'dpad') {
          return `<div class="gn-gest-stage gn-gest-dpad">${hand}</div>`;
        }
        if (kind === 'none') {
          return '';
        }
        return `<div class="gn-gest-stage gn-gest-tap"><div class="gn-gest-ripple"></div>${hand}</div>`;
      }

      function gnCoachClampBox(box, minTopSafe, vw, vh) {
        const minT = Math.max(8, minTopSafe || 88);
        const maxB = vh - 8;
        let top = Math.max(minT, box.top);
        let height = Math.min(maxB - top, box.height);
        if (height < 56) {
          top = Math.max(minT, maxB - 68);
          height = Math.min(maxB - top, 68);
        }
        const left = Math.max(8, Math.min(vw - 68, box.left));
        const width = Math.max(60, Math.min(vw - left - 8, box.width));
        const cx = Math.max(left + 16, Math.min(left + width - 16, box.cx != null ? box.cx : (left + width * 0.5)));
        const cy = Math.max(top + 16, Math.min(top + height - 16, box.cy != null ? box.cy : (top + height * 0.5)));
        return { left, top, right: left + width, bottom: top + height, width, height, cx, cy, radius: box.radius || 20 };
      }

      function gnCoachResolveBox(gid, step) {
        const metaCfg = GN_COACH_META[gid];
        const vw = window.innerWidth || 390;
        const vh = window.innerHeight || 844;
        const viewId = metaCfg ? `view-${metaCfg.view}` : '';
        const sb = (viewId && typeof gnSafeBounds === 'function')
          ? gnSafeBounds(viewId, { minTop: 88, minBot: 12 })
          : { top: 88, bot: 12 };
        const safeTop = Math.max(84, sb.top + 4);

        // 1. Congklak exact pit / store / capture resolver
        if (gid === 'congklak' && step.cgZone && window.cgView && Array.isArray(window.cgView.pits) && window.cgView.pits.length) {
          const cv = document.getElementById('congklak-canvas');
          const cr = cv ? cv.getBoundingClientRect() : { left: 0, top: 0 };
          const pits = window.cgView.pits;
          const p1Pits = pits.filter(p => p && !p.isStore && p.owner === 1);
          const p1Store = pits.find(p => p && p.isStore && p.owner === 1);
          if (step.cgZone === 'p1Pits' && p1Pits.length) {
            const pick = p1Pits[Math.min(p1Pits.length - 1, Math.floor(p1Pits.length * 0.65))];
            const xs = p1Pits.map(p => cr.left + p.x);
            const ys = p1Pits.map(p => cr.top + p.y);
            const pad = (pick.r || 28) * 1.38;
            return gnCoachClampBox({
              left: Math.min(...xs) - pad, top: Math.min(...ys) - pad,
              width: Math.max(...xs) - Math.min(...xs) + pad * 2,
              height: Math.max(...ys) - Math.min(...ys) + pad * 2,
              cx: cr.left + pick.x, cy: cr.top + pick.y, radius: 22
            }, safeTop, vw, vh);
          }
          if (step.cgZone === 'p1Store' && p1Store) {
            const rx = (p1Store.rx || 70) + 18, ry = (p1Store.ry || 34) + 16;
            const cx = cr.left + p1Store.x, cy = cr.top + p1Store.y;
            return gnCoachClampBox({ left: cx - rx, top: cy - ry, width: rx * 2, height: ry * 2, cx, cy, radius: 26 }, safeTop, vw, vh);
          }
          if (step.cgZone === 'capture' && p1Pits.length) {
            const p2Pits = pits.filter(p => p && !p.isStore && p.owner === 2);
            const a = p1Pits[Math.min(p1Pits.length - 1, 1)];
            const b = p2Pits.reduce((best, p) => (!best || Math.abs(p.y - a.y) < Math.abs(best.y - a.y)) ? p : best, null);
            if (a && b) {
              const pad = (a.r || 28) * 1.45;
              return gnCoachClampBox({
                left: Math.min(cr.left + a.x, cr.left + b.x) - pad,
                top: Math.min(cr.top + a.y, cr.top + b.y) - pad,
                width: Math.abs(a.x - b.x) + pad * 2,
                height: Math.abs(a.y - b.y) + pad * 2,
                cx: cr.left + a.x, cy: cr.top + a.y, radius: 22
              }, safeTop, vw, vh);
            }
          }
        }

        // 2. Tembak Bebek exact duck / golden duck / red X board resolver
        if (gid === 'bebek' && step.bbRole && typeof window.bbGetCoachTarget === 'function') {
          const cv = document.getElementById('bebek-canvas');
          const cr = cv ? cv.getBoundingClientRect() : { left: 0, top: 0 };
          const tgt = window.bbGetCoachTarget(step.bbRole);
          if (tgt) {
            if (window.bb) {
              if (step.bbRole === 'decoy') {
                window.bb._coachHideReticle = true;
              } else {
                window.bb._coachHideReticle = false;
                window.bb.aimX = tgt.x;
                window.bb.aimY = tgt.y;
              }
              if (typeof window.bbRender === 'function') window.bbRender();
            }
            const cx = cr.left + tgt.x;
            const cy = cr.top + tgt.y;
            const padX = Math.max(58, tgt.r * 2.15);
            const padY = Math.max(46, tgt.r * 1.75);
            return gnCoachClampBox({ left: cx - padX, top: cy - padY, width: padX * 2, height: padY * 2, cx, cy, radius: 22 }, safeTop, vw, vh);
          }
        }

        // 3. Gimbot bottom-rows matrix resolver
        if (gid === 'gimbot' && step.gmZone === 'bottomRows' && typeof window.gmGetCoachBoardBottom === 'function') {
          const cv = document.getElementById('gimbot-canvas');
          const cr = cv ? cv.getBoundingClientRect() : null;
          const b = window.gmGetCoachBoardBottom();
          if (cr && b && cr.width > 40) {
            return gnCoachClampBox({ left: cr.left + b.left, top: cr.top + b.top, width: b.width, height: b.height, radius: 14 }, 54, vw, vh);
          }
        }

        // 4. SOS Buku Tulis empty cell & S-O-S strike-through resolver
        if (gid === 'sos' && step.soZone && typeof window.soGetCoachBox === 'function') {
          const cv = document.getElementById('sos-canvas');
          const cr = cv ? cv.getBoundingClientRect() : null;
          const b = window.soGetCoachBox(step.soZone);
          if (cr && b && cr.width > 40) {
            return gnCoachClampBox({
              left: cr.left + b.left, top: cr.top + b.top, width: b.width, height: b.height,
              cx: cr.left + b.cx, cy: cr.top + b.cy, radius: b.radius || 14
            }, safeTop, vw, vh);
          }
        }

        // 5. Real-element & board-zone resolvers for all remaining 19 games!
        if (step.zone) {
          const z = step.zone;
          if (z === 'kl:gaco') {
            const sh = (window.state && window.state.shooter) ? window.state.shooter : null;
            const kv = window.klView;
            const klCv = document.getElementById('game-canvas');
            const cr = klCv ? klCv.getBoundingClientRect() : { left: 0, top: 0 };
            let sx = vw * 0.5, sy = vh * 0.74, sr = 20;
            if (sh && kv && Number.isFinite(sh.x) && Number.isFinite(sh.y) && kv.scale > 0) {
              sx = cr.left + kv.cx + sh.x * kv.scale;
              sy = cr.top + kv.cy + sh.y * kv.scale;
              sr = Math.max(14, (sh.r || 16) * kv.scale);
            }
            const halfW = Math.max(88, sr * 4.4);
            const topPad = Math.max(62, sr * 3.1);
            const botPad = Math.max(82, sr * 4.2);
            return gnCoachClampBox({
              left: sx - halfW,
              top: sy - topPad,
              width: halfW * 2,
              height: topPad + botPad,
              cx: sx,
              cy: sy,
              radius: 22
            }, safeTop, vw, vh);
          }
          if (z === 'kl:ring') {
            const kv = window.klView;
            const klCv = document.getElementById('game-canvas');
            const cr = klCv ? klCv.getBoundingClientRect() : { left: 0, top: 0 };
            const tgs = (window.state && Array.isArray(window.state.marbles))
              ? window.state.marbles.filter(m => m && !m.isShooter && m.active && Number.isFinite(m.x) && Number.isFinite(m.y))
              : [];
            if (kv && kv.scale > 0 && tgs.length > 0) {
              let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, maxR = 16;
              for (const m of tgs) {
                const mx = cr.left + kv.cx + m.x * kv.scale;
                const my = cr.top + kv.cy + m.y * kv.scale;
                const mr = (m.r || 14) * kv.scale;
                if (mx - mr < minX) minX = mx - mr;
                if (mx + mr > maxX) maxX = mx + mr;
                if (my - mr < minY) minY = my - mr;
                if (my + mr > maxY) maxY = my + mr;
                if (mr > maxR) maxR = mr;
              }
              const padX = Math.max(46, maxR * 2.4);
              const padTop = Math.max(52, maxR * 2.8);
              const padBot = Math.max(42, maxR * 2.2);
              const bw = Math.min(vw - 24, Math.max(220, (maxX - minX) + padX * 2));
              const bh = Math.min(vh * 0.46, Math.max(190, (maxY - minY) + padTop + padBot));
              const cxR = (minX + maxX) * 0.5;
              const topR = minY - padTop;
              return gnCoachClampBox({
                left: cxR - bw * 0.5,
                top: topR,
                width: bw,
                height: bh,
                cx: cxR,
                cy: (minY + maxY) * 0.5,
                radius: 24
              }, safeTop, vw, vh);
            }
            const top = Math.max(safeTop + 20, vh * 0.34);
            const h = Math.min(285, vh * 0.36);
            const w = Math.min(vw - 28, 320);
            return gnCoachClampBox({ left: (vw - w) * 0.5, top, width: w, height: h, radius: 24 }, safeTop, vw, vh);
          }
          if (z === 'km:striker' && window.kmView && window.kmView.size > 40) {
            const kv = window.kmView;
            const innerSz = kv.size - kv.rim * 2;
            const blY = kv.by + kv.size * 0.5 + (innerSz * 0.5 - innerSz * 0.145);
            const sx = (window.km && window.km.striker) ? window.km.striker.x : (kv.bx + kv.size * 0.5);
            return gnCoachClampBox({ left: sx - 96, top: blY - 76, width: 192, height: 124, cx: sx, cy: blY, radius: 20 }, safeTop, vw, vh);
          }
          if (z === 'km:pocket' && window.kmView && window.kmView.size > 40) {
            const kv = window.kmView;
            const pkX = kv.bx + kv.size - kv.rim * 1.15;
            const pkY = kv.by + kv.size - kv.rim * 1.15;
            const bw = Math.min(186, kv.size * 0.52);
            const bh = Math.min(156, kv.size * 0.44);
            return gnCoachClampBox({ left: kv.bx + kv.size - bw - 6, top: kv.by + kv.size - bh - 6, width: bw, height: bh, cx: pkX, cy: pkY, radius: 20 }, safeTop, vw, vh);
          }
          if (z.startsWith('hk:') && window.hkView && window.hkView.tbl) {
            const tb = window.hkView.tbl;
            if (z === 'hk:bottom') {
              return gnCoachClampBox({ left: tb.x + 12, top: tb.y + tb.h * 0.54, width: tb.w - 24, height: tb.h * 0.42, radius: 20 }, safeTop, vw, vh);
            }
            if (z === 'hk:mid') {
              return gnCoachClampBox({ left: tb.x + 10, top: tb.y + tb.h * 0.24, width: tb.w - 20, height: tb.h * 0.48, radius: 20 }, safeTop, vw, vh);
            }
            if (z === 'hk:goal') {
              const railW = Math.max(10, Math.min(16, tb.w * 0.042));
              const topY = tb.y - railW - 6;
              return gnCoachClampBox({ left: tb.x + tb.w * 0.18, top: topY, width: tb.w * 0.64, height: Math.max(122, tb.h * 0.26 + railW), radius: 18 }, safeTop, vw, vh);
            }
          }
          if (z === 'ar:pegs' && window.arView && window.arView.tank) {
            const tk = window.arView.tank;
            return gnCoachClampBox({
              left: tk.x + 12, top: tk.y + tk.h * 0.28,
              width: tk.w - 24, height: tk.h * 0.58,
              cx: tk.x + tk.w * 0.5, cy: tk.y + tk.h * 0.54, radius: 20
            }, safeTop, vw, vh);
          }
          if (z === 'ut:board' && V14_ENGINES && V14_ENGINES.ulartangga) {
            const b = V14_ENGINES.ulartangga.boardRect();
            if (b && b.sz > 40) {
              return gnCoachClampBox({ left: b.x + 6, top: b.y + 6, width: b.sz - 12, height: b.sz - 12, radius: 16 }, safeTop, vw, vh);
            }
          }
          if (z === 'ly:sky') {
            return gnCoachClampBox({ left: 18, top: Math.max(safeTop + 14, vh * 0.22), width: vw - 36, height: Math.min(290, vh * 0.38), radius: 22 }, safeTop, vw, vh);
          }
          if (z.startsWith('bt:') && window.btView) {
            const bv = window.btView;
            const topY = Math.max(safeTop + 18, (bv.tableY || vh * 0.72) - 290 * (bv.scale || 1));
            const botY = Math.min(vh * 0.78, (bv.tableY || vh * 0.72) + 26 * (bv.scale || 1));
            return gnCoachClampBox({ left: 16, top: topY, width: vw - 32, height: Math.max(210, botY - topY), radius: 22 }, safeTop, vw, vh);
          }
          if (z.startsWith('tt:') && window.ttView) {
            const tv = window.ttView;
            const s = tv.scale || 1;
            if (z === 'tt:tray') {
              return gnCoachClampBox({ left: tv.cx - 105 * s, top: tv.trayY - 42 * s, width: 210 * s, height: 84 * s, cx: tv.cx, cy: tv.trayY, radius: 20 }, safeTop, vw, vh);
            }
            const r = Math.min((vw - 24) * 0.5, 152 * s);
            return gnCoachClampBox({ left: tv.cx - r, top: tv.cy - r, width: r * 2, height: r * 2, cx: tv.cx, cy: tv.cy, radius: 26 }, safeTop, vw, vh);
          }
          if (z.startsWith('gl:') && window.glView) {
            const gv = window.glView;
            const s = gv.scale || 1;
            if (z === 'gl:start') {
              return gnCoachClampBox({ left: gv.cx - 88 * s, top: gv.startY - 48 * s, width: 176 * s, height: 92 * s, cx: gv.cx, cy: gv.startY, radius: 22 }, safeTop, vw, vh);
            }
            if (z === 'gl:bottle') {
              const glCv = document.getElementById('gelang-canvas');
              const glCr = glCv ? glCv.getBoundingClientRect() : { left: 0, top: 0 };
              const tgs = (window.gl && Array.isArray(window.gl.targets)) ? window.gl.targets : [];
              const btl = tgs.find(t => t && t.type === 'syrup' && t.row === 1) || tgs.find(t => t && t.type === 'syrup');
              const bx = btl ? (glCr.left + btl.x) : (gv.cx - 37 * s);
              const by = btl ? (glCr.top + btl.y) : ((gv.rowYs && gv.rowYs[1]) || vh * 0.46);
              const bs = s * (btl ? (btl.scale || 0.9) : 0.9);
              return gnCoachClampBox({
                left: bx - 72 * bs, top: by - 96 * bs,
                width: 144 * bs, height: 118 * bs,
                cx: bx, cy: by - 28 * bs, radius: 22
              }, safeTop, vw, vh);
            }
            if (z === 'gl:back') {
              const glCv = document.getElementById('gelang-canvas');
              const glCr = glCv ? glCv.getBoundingClientRect() : { left: 0, top: 0 };
              const tgs = (window.gl && Array.isArray(window.gl.targets)) ? window.gl.targets.filter(t => t && t.row === 0) : [];
              const goldTg = tgs.find(t => t.type === 'gold');
              const yBase = goldTg ? (glCr.top + goldTg.y) : (glCr.top + ((gv.rowYs && gv.rowYs[0]) || (vh * 0.34)));
              const cxRow = goldTg ? (glCr.left + goldTg.x) : (glCr.left + gv.cx);
              const boxTop = yBase - 84 * s;
              const boxBot = yBase + 10 * s;
              const halfW = 118 * s;
              return gnCoachClampBox({
                left: cxRow - halfW,
                top: boxTop,
                width: halfW * 2,
                height: boxBot - boxTop,
                cx: cxRow,
                cy: yBase - 26 * s,
                radius: 20
              }, safeTop, vw, vh);
            }
            const rTop = ((gv.rowYs && gv.rowYs[0]) || vh * 0.34) - 34 * s;
            const rBot = ((gv.rowYs && gv.rowYs[2]) || vh * 0.58) + 34 * s;
            return gnCoachClampBox({ left: gv.cx - 144 * s, top: rTop, width: 288 * s, height: Math.max(120, rBot - rTop), radius: 20 }, safeTop, vw, vh);
          }

          if (z.startsWith('by:')) {
            const slots = (window.by && window.byView && Array.isArray(window.byView.slots)) ? window.byView.slots : null;
            const idxMap = { 'by:normal': 0, 'by:helmet': 2, 'by:bomb': 4 };
            const sl = slots ? slots[idxMap[z] || 0] : null;
            if (sl) {
              const pad = Math.max(54, (sl.r || 42) * 1.48);
              return gnCoachClampBox({ left: sl.x - pad, top: sl.y - pad * 1.15, width: pad * 2, height: pad * 2.15, cx: sl.x, cy: sl.y - pad * 0.12, radius: 22 }, safeTop, vw, vh);
            }
          }
          if (z.startsWith('kn:') && window.knView) {
            const kv = window.knView;
            const s = kv.scale || 1;
            if (z === 'kn:ball') {
              return gnCoachClampBox({ left: kv.cx - 82 * s, top: kv.ballY - 52 * s, width: 164 * s, height: 96 * s, cx: kv.cx, cy: kv.ballY, radius: 22 }, safeTop, vw, vh);
            }
            return gnCoachClampBox({ left: kv.cx - kv.shelfW * 0.52, top: kv.shelfY - 134 * s, width: kv.shelfW * 1.04, height: 154 * s, cx: kv.cx, cy: kv.shelfY - 52 * s, radius: 20 }, safeTop, vw, vh);
          }
          if (z.startsWith('wd:') && window.wdView) {
            const wv = window.wdView;
            const s = wv.scale || 1;
            if (z === 'wd:start') {
              return gnCoachClampBox({ left: wv.cx - 84 * s, top: wv.startY - 48 * s, width: 168 * s, height: 92 * s, cx: wv.cx, cy: wv.startY, radius: 22 }, safeTop, vw, vh);
            }
            if (z === 'wd:gold') {
              const y0 = (wv.rowYs && wv.rowYs[0]) || vh * 0.34;
              return gnCoachClampBox({ left: wv.cx - 72 * s, top: y0 - 44 * s, width: 144 * s, height: 84 * s, cx: wv.cx, cy: y0, radius: 20 }, safeTop, vw, vh);
            }
            const tTop = wv.tblTop || vh * 0.30;
            const tBot = wv.tblBot || vh * 0.68;
            return gnCoachClampBox({ left: wv.cx - (wv.tblBotW || 300) * 0.48, top: tTop, width: (wv.tblBotW || 300) * 0.96, height: Math.max(130, tBot - tTop), radius: 20 }, safeTop, vw, vh);
          }
          if (z.startsWith('gs:') && window.gsView) {
            const gv = window.gsView;
            const s = gv.scale || 1;
            const gsCv = document.getElementById('gasing-canvas');
            const gCr = gsCv ? gsCv.getBoundingClientRect() : { left: 0, top: 0 };
            const acx = gCr.left + gv.cx;
            const acy = gCr.top + gv.cy;
            const arenaPxR = (gv.arenaR || 236) * s;
            if (z === 'gs:player') {
              const gp = window.gs && window.gs.player;
              const gpOk = gp && gp.state !== 'fallen' && Number.isFinite(gp.x) && Number.isFinite(gp.y);
              const wx = gpOk ? gp.x : 0;
              const wy = gpOk ? gp.y : 112;
              const px = acx + wx * s;
              const py = acy + wy * s;
              return gnCoachClampBox({ left: px - 84, top: py - 74, width: 168, height: 148, cx: px, cy: py, radius: 22 }, safeTop, vw, vh);
            }
            if (z === 'gs:edge') {
              const top = acy + arenaPxR * 0.56;
              const h = arenaPxR * 0.78;
              return gnCoachClampBox({ left: acx - arenaPxR * 0.86, top, width: arenaPxR * 1.72, height: h, cx: acx, cy: top + h * 0.5, radius: 20 }, safeTop, vw, vh);
            }
            const r = arenaPxR * 0.78;
            return gnCoachClampBox({ left: acx - r, top: acy - r, width: r * 2, height: r * 2, cx: acx, cy: acy, radius: 24 }, safeTop, vw, vh);
          }
          if (z.startsWith('gc:') && V14_ENGINES && V14_ENGINES.gearclash) {
            const gcEng = V14_ENGINES.gearclash;
            const sd = gcEng.stadium();
            if (sd && sd.rad > 40) {
              if (z === 'gc:player') {
                const p1 = gcEng.st && gcEng.st.gears && gcEng.st.gears[0];
                const p1Ok = p1 && p1.state === 'active' && Number.isFinite(p1.x) && Number.isFinite(p1.y);
                const cx = p1Ok ? p1.x : (sd.vertical ? sd.cx : (sd.cx - sd.halfS * 0.55));
                const cy = p1Ok ? p1.y : (sd.vertical ? (sd.cy + sd.halfS * 0.55) : sd.cy);
                return gnCoachClampBox({ left: cx - 88, top: cy - 68, width: 176, height: 136, cx, cy, radius: 22 }, safeTop, vw, vh);
              }
              const rx = sd.vertical ? sd.rad * 0.92 : (sd.halfS + sd.rad) * 0.78;
              const ry = sd.vertical ? (sd.halfS + sd.rad) * 0.72 : sd.rad * 0.92;
              return gnCoachClampBox({ left: sd.cx - rx, top: sd.cy - ry, width: rx * 2, height: ry * 2, cx: sd.cx, cy: sd.cy, radius: 24 }, safeTop, vw, vh);
            }
          }
          if (z.startsWith('bx:') && V14_ENGINES && V14_ENGINES.beyblade) {
            const sd = V14_ENGINES.beyblade.stadium();
            if (sd && sd.r > 40) {
              if (z === 'bx:player') {
                const cy = sd.cy + sd.r * 0.42;
                return gnCoachClampBox({ left: sd.cx - 88, top: cy - 66, width: 176, height: 132, cx: sd.cx, cy, radius: 22 }, safeTop, vw, vh);
              }
              const r = sd.r * 0.84;
              return gnCoachClampBox({ left: sd.cx - r, top: sd.cy - r, width: r * 2, height: r * 2, cx: sd.cx, cy: sd.cy, radius: 24 }, safeTop, vw, vh);
            }
          }
          if (z.startsWith('bp:') && V14_ENGINES && V14_ENGINES.billiard) {
            const bpEng = V14_ENGINES.billiard;
            const tr = bpEng.tableRect();
            if (tr && tr.w > 40) {
              const ix = tr.x + tr.rail, iy = tr.y + tr.rail, iw = tr.w - tr.rail * 2, ih = tr.h - tr.rail * 2;
              if (z === 'bp:cue') {
                const cue = bpEng.st && bpEng.st.cue;
                const cx = cue ? cue.x : (ix + iw * 0.5);
                const cy = cue ? cue.y : (iy + ih * 0.74);
                return gnCoachClampBox({ left: cx - 84, top: cy - 68, width: 168, height: 136, cx, cy, radius: 22 }, safeTop, vw, vh);
              }
              if (z === 'bp:rack') {
                const cx = ix + iw * 0.5;
                const cy = iy + ih * 0.34;
                return gnCoachClampBox({ left: ix + 10, top: iy + 10, width: iw - 20, height: ih * 0.48, cx, cy, radius: 20 }, safeTop, vw, vh);
              }
              if (z === 'bp:pocketCorner') {
                const pkX = ix + iw - 12;
                const pkY = iy + ih - 12;
                const bw = Math.min(168, iw * 0.68);
                const bh = Math.min(148, ih * 0.34);
                return gnCoachClampBox({ left: ix + iw - bw + 6, top: iy + ih - bh + 6, width: bw, height: bh, cx: pkX, cy: pkY, radius: 20 }, safeTop, vw, vh);
              }
            }
          }
          if (z === 'kr:bar') {
            const sb = gnSafeBounds('view-karung', { minTop: 94, minBot: 96 });
            const barY = Math.round(vh - sb.bot - 22);
            const bw = Math.min(266, vw - 56);
            const padX = 16, padY = 24;
            return gnCoachClampBox({
              left: (vw - bw) * 0.5 - padX,
              top: barY - padY,
              width: bw + padX * 2,
              height: 14 + padY * 2,
              cx: vw * 0.5,
              cy: barY + 7,
              radius: 18
            }, safeTop, vw, vh);
          }
          if (z === 'kr:track') {
            const top = Math.max(safeTop + 68, vh * 0.44);
            const h = Math.min(220, vh * 0.30);
            return gnCoachClampBox({ left: 16, top, width: vw - 32, height: h, radius: 20 }, safeTop, vw, vh);
          }
          if (z === 'rm:stock') {
            if (window.rm && window.rm.stockRect) {
              const sr = window.rm.stockRect;
              const pad = 12;
              return gnCoachClampBox({
                left: sr.x - pad, top: sr.y - pad,
                width: sr.w + pad * 2, height: sr.h + pad * 2 + 22,
                cx: sr.x + sr.w * 0.5, cy: sr.y + sr.h * 0.5, radius: 16
              }, safeTop, vw, vh);
            }
          }
          if (z === 'rm:hand') {
            const trayH = 128;
            const trayY = Math.round(vh - Math.max(12, sb.bot) - trayH);
            return gnCoachClampBox({ left: 14, top: trayY - 12, width: vw - 28, height: trayH + 16, radius: 18 }, safeTop, vw, vh);
          }
          if (z === 'dm:hand') {
            const trayH = 116;
            const trayY = Math.round(vh - Math.max(12, sb.bot) - trayH);
            return gnCoachClampBox({ left: 14, top: trayY - 10, width: vw - 28, height: trayH + 14, radius: 18 }, safeTop, vw, vh);
          }
          if (z === 'dm:table') {
            const top = Math.max(safeTop + 42, vh * 0.26);
            const h = Math.min(220, vh * 0.32);
            return gnCoachClampBox({ left: 28, top, width: vw - 56, height: h, radius: 20 }, safeTop, vw, vh);
          }
          if (z.startsWith('ct:') && V14_ENGINES && V14_ENGINES.catur) {
            const lay = V14_ENGINES.catur.safeLayout();
            const bTop = lay ? lay.boardTop : (safeTop + 44);
            const bBot = lay ? lay.boardBot : (vh - 110);
            const availH = Math.max(200, bBot - bTop);
            const sqSize = Math.min(vw - 24, availH);
            const sqL = (vw - sqSize) * 0.5;
            const sqTop = bTop + (availH - sqSize) * 0.5;
            const sqBot = sqTop + sqSize;
            if (z === 'ct:whitePieces') {
              // White player pieces sit on the bottom 2 ranks (ranks 1-2) of the square chessboard
              const h = Math.max(84, sqSize * 0.28);
              const top = sqBot - h - sqSize * 0.11;
              return gnCoachClampBox({ left: sqL + 6, top, width: sqSize - 12, height: h, cx: vw * 0.5, cy: top + h * 0.5, radius: 18 }, safeTop, vw, vh);
            }
            if (z === 'ct:legalDots') {
              // Legal destination squares directly in front of White pieces (ranks 3-4)
              const h = Math.max(82, sqSize * 0.27);
              const top = sqBot - sqSize * 0.52;
              return gnCoachClampBox({ left: sqL + 10, top, width: sqSize - 20, height: h, cx: vw * 0.5, cy: top + h * 0.5, radius: 18 }, safeTop, vw, vh);
            }
          }
        }

        // 6. DOM element selector resolver
        if (step.sel) {
          const el = document.querySelector(step.sel);
          if (el) {
            let r = el.getBoundingClientRect();
            if (r.width > 12 && r.height > 12) {
              const sc = el.closest('.hub-scroll');
              if (sc && (r.top < 72 || r.bottom > vh - 16)) {
                if (gid === 'hub' && (step.sel.includes('polaroid-card') || step.sel.includes('hub-split-row'))) {
                  sc.scrollTop = 0;
                } else {
                  sc.scrollTop = Math.max(0, sc.scrollTop + r.top - Math.max(92, vh * 0.16));
                }
                r = el.getBoundingClientRect();
              }
            }
            if (r.width > 12 && r.height > 12 && r.bottom > 0 && r.top < vh) {
              const isTopbar = r.top < 96;
              if (isTopbar) {
                const pad = Math.min(7, Math.max(4, Math.floor(Math.min(r.left, vw - r.right) - 3)));
                const left = Math.max(3, r.left - pad);
                const top = Math.max(3, r.top - pad);
                const width = Math.min(vw - left - 3, r.width + pad * 2);
                const height = Math.min(vh - top - 3, r.height + pad * 2);
                return {
                  left, top, width, height,
                  cx: left + width * 0.5,
                  cy: top + height * 0.5,
                  radius: Math.min(20, Math.max(12, Math.min(r.width, r.height) * 0.32))
                };
              }
              const pad = 10;
              const h = Math.max(58, r.height + pad * 2);
              const w = Math.max(60, r.width + pad * 2);
              const cy = r.top + r.height * 0.5;
              const cx = r.left + r.width * 0.5;
              return gnCoachClampBox({
                left: cx - w * 0.5, top: cy - h * 0.5,
                width: w, height: h, cx, cy,
                radius: Math.min(24, Math.max(14, Math.min(r.width, r.height) * 0.35))
              }, 54, vw, vh);
            }
          }
        }

        // 7. Safe fallback
        const cv = metaCfg ? document.getElementById(metaCfg.canvas) : null;
        const cr = (cv && cv.getBoundingClientRect().width > 40)
          ? cv.getBoundingClientRect()
          : { left: 0, top: safeTop, width: vw, height: vh - safeTop };
        const [fx, fy, fw, fh] = step.rect || [0.5, 0.5, 0.5, 0.3];
        const w = Math.max(92, Math.min(vw - 24, cr.width * fw));
        const h = Math.max(72, Math.min(vh * 0.44, cr.height * fh));
        const cx = Math.max(w * 0.5 + 10, Math.min(vw - w * 0.5 - 10, cr.left + cr.width * fx));
        const cy = Math.max(safeTop + h * 0.5 + 4, Math.min(vh - h * 0.5 - 10, cr.top + cr.height * fy));
        return gnCoachClampBox({ left: cx - w * 0.5, top: cy - h * 0.5, width: w, height: h, cx, cy, radius: 22 }, safeTop, vw, vh);
      }

      /* ---------------------------------------------------------------------
         Live Animated Canvas Demo Overlay inside Spotlight Box (All 24 Games)
         --------------------------------------------------------------------- */
      function gnCoachDrawPillTag(c, x, y, text, bg, fg = '#fffaf0') {
        c.save();
        c.font = '900 11px GNWMarks,"Zen Maru Gothic", sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        const tw = c.measureText(text).width + 18;
        const th = 22;
        c.fillStyle = bg;
        c.strokeStyle = '#fffaf0';
        c.lineWidth = 1.8;
        c.beginPath();
        c.roundRect(x - tw * 0.5, y - th * 0.5, tw, th, 999);
        c.fill();
        c.stroke();
        c.fillStyle = fg;
        c.fillText(text, x, y + 0.5);
        c.restore();
      }

      function gnCoachDrawDemoFrame(c, gid, step, box, tSec) {
        const demo = step && step.demo;
        if (!demo || !box) return;
        const en = settings.lang === 'en';
        const cx = box.cx, cy = box.cy;
        const w = box.width, h = box.height;
        const p = (tSec % 1.8) / 1.8;

        c.save();
        c.beginPath();
        c.roundRect(box.left + 2, box.top + 2, Math.max(10, w - 4), Math.max(10, h - 4), Math.max(8, (box.radius || 18) - 2));
        c.clip();

        // Kelereng
        if (demo === 'kl:pull') {
          const pull = Math.sin(Math.min(1, p * 1.4) * Math.PI) * 34;
          c.strokeStyle = '#ffd166'; c.lineWidth = 3; c.setLineDash([5, 5]);
          c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx, cy - 52); c.stroke(); c.setLineDash([]);
          c.strokeStyle = 'rgba(255,250,240,0.85)'; c.lineWidth = 2.5;
          c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx, cy + pull); c.stroke();
        } else if (demo === 'kl:knock') {
          const fly = Math.min(1, p / 0.55);
          const hit = p >= 0.55 ? (p - 0.55) / 0.45 : 0;
          const gx = cx - 44 + fly * 44, gy = cy + 44 - fly * 44;
          const tx = cx + 8 + hit * 62, ty = cy - 8 - hit * 54;
          c.fillStyle = '#38bdf8'; c.strokeStyle = '#fffaf0'; c.lineWidth = 2;
          c.beginPath(); c.arc(gx, gy, 11, 0, Math.PI * 2); c.fill(); c.stroke();
          c.fillStyle = '#facc15';
          c.beginPath(); c.arc(tx, ty, 10, 0, Math.PI * 2); c.fill(); c.stroke();
          if (hit > 0.25) gnCoachDrawPillTag(c, cx, box.top + 22, en ? 'TARGET OUT!' : 'KELUAR LINGKARAN!', '#16a34a');
        } else if (demo === 'kl:streak') {
          c.strokeStyle = '#4ade80'; c.lineWidth = 3; c.setLineDash([6, 4]);
          c.beginPath(); c.arc(cx, cy + 4, 34, 0, Math.PI * 2); c.stroke(); c.setLineDash([]);
          gnCoachDrawPillTag(c, cx, cy - 34, en ? 'BONUS SHOT!' : 'LANJUT NEMBAK!', '#16a34a');
        }

        // Karambol
        else if (demo === 'km:shoot') {
          const fly = Math.min(1, p / 0.65);
          c.strokeStyle = '#ffd166'; c.lineWidth = 3; c.setLineDash([5, 5]);
          c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + 42, cy - 66); c.stroke(); c.setLineDash([]);
          c.fillStyle = '#fffaf0'; c.strokeStyle = '#2b2018'; c.lineWidth = 2.4;
          c.beginPath(); c.arc(cx + fly * 28, cy - fly * 44, 13, 0, Math.PI * 2); c.fill(); c.stroke();
        } else if (demo === 'km:foul') {
          const slide = Math.min(1, p / 0.72);
          const sx = cx - 56 + slide * 52, sy = cy - 46 + slide * 42;
          c.strokeStyle = '#ef4444'; c.lineWidth = 3;
          c.beginPath(); c.arc(cx, cy, 20 + Math.sin(tSec * 8) * 3, 0, Math.PI * 2); c.stroke();
          c.fillStyle = '#fffaf0'; c.beginPath(); c.arc(sx, sy, 11, 0, Math.PI * 2); c.fill(); c.stroke();
          gnCoachDrawPillTag(c, cx - 22, box.top + 22, en ? 'AVOID POCKET (-5s)' : 'AWAS NYEMPLUNG (-5s)', '#dc2626');
        }

        // Congklak
        else if (demo === 'cg:sow') {
          const stepIdx = Math.floor(p * 3);
          for (let i = 0; i < 3; i++) {
            const py = box.top + h * (0.28 + i * 0.22);
            c.strokeStyle = i === stepIdx ? '#ffd166' : 'rgba(255,250,240,0.45)';
            c.lineWidth = i === stepIdx ? 3 : 1.6;
            c.beginPath(); c.arc(cx, py, 16, 0, Math.PI * 2); c.stroke();
          }
        } else if (demo === 'cg:store') {
          gnCoachDrawPillTag(c, cx, box.top + 20, en ? 'FREE TURN!' : 'JALAN LAGI!', '#16a34a');
        } else if (demo === 'cg:capture') {
          const sweep = Math.min(1, p / 0.75);
          const lx = box.left + w * 0.26, rx = box.left + w * 0.74;
          c.strokeStyle = '#ffd166'; c.lineWidth = 3.2;
          c.beginPath(); c.moveTo(lx, cy); c.lineTo(lx + (rx - lx) * sweep, cy); c.stroke();
          gnCoachDrawPillTag(c, cx, box.top + 20, en ? 'CAPTURE!' : 'NEMBAK BIJI!', '#b5482b');
        }

        // Air Hockey
        else if (demo === 'hk:smash') {
          const t1 = Math.min(1, p / 0.5), t2 = p > 0.5 ? (p - 0.5) / 0.5 : 0;
          const x0 = cx - 24, y0 = box.bottom - 24;
          const wx = box.right - 16, wy = cy;
          const gx = cx + 10, gy = box.top + 20;
          c.strokeStyle = '#38bdf8'; c.lineWidth = 3; c.setLineDash([6, 4]);
          c.beginPath(); c.moveTo(x0, y0); c.lineTo(wx, wy); c.lineTo(gx, gy); c.stroke(); c.setLineDash([]);
          const px = p <= 0.5 ? x0 + (wx - x0) * t1 : wx + (gx - wx) * t2;
          const py = p <= 0.5 ? y0 + (wy - y0) * t1 : wy + (gy - wy) * t2;
          c.fillStyle = '#facc15'; c.strokeStyle = '#0f172a'; c.lineWidth = 2;
          c.beginPath(); c.arc(px, py, 10, 0, Math.PI * 2); c.fill(); c.stroke();
        } else if (demo === 'hk:goal') {
          const tb = window.hkView && window.hkView.tbl;
          const goalY = tb ? Math.max(box.top + 10, tb.y - 2) : (box.top + 14);
          const startY = Math.max(goalY + 56, box.top + box.height - 26);
          const shotP = Math.min(1, p / 0.62);
          const easeShot = 1 - Math.pow(1 - shotP, 1.8);
          const py = startY + (goalY - startY) * easeShot;

          // Dashed aim guide straight into the top red goal slot
          c.strokeStyle = 'rgba(255, 209, 102, 0.78)';
          c.lineWidth = 2.8;
          c.setLineDash([5, 4]);
          c.beginPath();
          c.moveTo(cx, startY);
          c.lineTo(cx, goalY + 6);
          c.stroke();
          c.setLineDash([]);

          if (shotP < 1) {
            // Motion trail behind the puck
            const trailLen = Math.min(28, (startY - py) * 0.65);
            if (trailLen > 3) {
              const tg = c.createLinearGradient(cx, py, cx, py + trailLen);
              tg.addColorStop(0, 'rgba(250, 204, 21, 0.55)');
              tg.addColorStop(1, 'rgba(250, 204, 21, 0)');
              c.fillStyle = tg;
              c.beginPath();
              c.roundRect(cx - 8, py, 16, trailLen, 8);
              c.fill();
            }
            // Yellow puck sliding all the way into the top goal slot
            c.fillStyle = '#facc15';
            c.strokeStyle = '#0f172a';
            c.lineWidth = 2.2;
            c.beginPath();
            c.arc(cx, py, 10.5, 0, Math.PI * 2);
            c.fill();
            c.stroke();
          } else {
            // Goal impact flash right at the goal slot + GOL! badge below crease
            const postP = (p - 0.62) / 0.38;
            c.strokeStyle = `rgba(250, 204, 21, ${Math.max(0, 1 - postP)})`;
            c.lineWidth = 3;
            c.beginPath();
            c.arc(cx, goalY + 2, 10 + postP * 24, 0, Math.PI);
            c.stroke();
            gnCoachDrawPillTag(c, cx, startY - 4, en ? 'GOAL!' : 'GOL!', '#16a34a');
          }
        }

        // Gelang Air (aligned directly onto the actual peg/needle in window.ar.pegs!)
        else if (demo === 'ar:hook' || demo === 'ar:gentle') {
          const arCv = document.getElementById('air-canvas');
          const arCr = arCv ? arCv.getBoundingClientRect() : { left: 0, top: 0 };
          const peg = (window.ar && Array.isArray(window.ar.pegs) && window.ar.pegs[0]) ? window.ar.pegs[0] : null;
          const sc = (window.arView && window.arView.scale) ? window.arView.scale : 1;
          const tipX = peg ? (arCr.left + peg.tipX) : (box.left + w * 0.28);
          const tipY = peg ? (arCr.top + peg.tipY) : (box.top + h * 0.30);
          const baseX = peg ? (arCr.left + peg.bx) : tipX;
          const baseY = peg ? (arCr.top + peg.by) : (box.top + h * 0.88);
          const tilt = peg ? (peg.tilt || 0) : 0;
          const ringRx = 18.5 * sc;
          const ringRy = 6.6 * sc;
          const ringLw = Math.max(4.5, 6.2 * sc);

          const drawThreadedRing = (rx, ry, ang, col, threaded) => {
            c.save();
            c.translate(rx, ry);
            c.rotate(ang);
            c.lineCap = 'round';
            // Back half (behind peg)
            c.strokeStyle = '#b45309';
            c.lineWidth = ringLw;
            c.beginPath();
            c.ellipse(0, 0, ringRx, ringRy, 0, Math.PI, Math.PI * 2);
            c.stroke();
            c.restore();

            if (threaded) {
              // Redraw the white peg shaft section passing through the ring center so the ring genuinely wraps around the needle!
              const pAng = Math.atan2(tipY - baseY, tipX - baseX);
              const nx = -Math.sin(pAng), ny = Math.cos(pAng);
              const segTop = Math.max(tipY, ry - ringRy * 1.4);
              const segBot = Math.min(baseY, ry + ringRy * 1.4);
              if (segBot > segTop) {
                const fracT = Math.max(0, Math.min(1, (segTop - tipY) / Math.max(1, baseY - tipY)));
                const fracB = Math.max(0, Math.min(1, (segBot - tipY) / Math.max(1, baseY - tipY)));
                const xT = tipX + (baseX - tipX) * fracT;
                const xB = tipX + (baseX - tipX) * fracB;
                const wT = (2.6 + (5.0 - 2.6) * fracT) * sc;
                const wB = (2.6 + (5.0 - 2.6) * fracB) * sc;
                c.save();
                c.fillStyle = '#f8fafc';
                c.beginPath();
                c.moveTo(xT - nx * wT, segTop - ny * wT);
                c.lineTo(xB - nx * wB, segBot - ny * wB);
                c.lineTo(xB + nx * wB, segBot + ny * wB);
                c.lineTo(xT + nx * wT, segTop + ny * wT);
                c.closePath();
                c.fill();
                c.restore();
              }
            }

            c.save();
            c.translate(rx, ry);
            c.rotate(ang);
            c.lineCap = 'round';
            // Front half (in front of peg)
            c.strokeStyle = col;
            c.lineWidth = ringLw;
            c.beginPath();
            c.ellipse(0, 0, ringRx, ringRy, 0, 0, Math.PI);
            c.stroke();
            // Glossy top highlight
            c.strokeStyle = 'rgba(255, 255, 255, 0.78)';
            c.lineWidth = Math.max(1.3, 1.6 * sc);
            c.beginPath();
            c.ellipse(0, -1 * sc, ringRx * 0.9, ringRy * 0.75, 0, Math.PI * 0.15, Math.PI * 0.65);
            c.stroke();
            c.restore();
          };

          if (demo === 'ar:hook') {
            let rx, ry, ang, threaded;
            if (p < 0.34) {
              // Phase 1: Floating flat above the needle tip and centering over it
              const f = p / 0.34;
              const easeF = 1 - Math.pow(1 - f, 2);
              rx = tipX + Math.sin(tSec * 5) * 8 * (1 - easeF);
              ry = (tipY - 42 * sc) + easeF * (42 * sc);
              ang = (1 - easeF) * 0.16 + easeF * tilt;
              threaded = false;
            } else {
              // Phase 2: Threaded onto the needle, sliding smoothly down to the base of the peg!
              const f = Math.min(1, (p - 0.34) / 0.44);
              const easeSlide = 1 - Math.pow(1 - f, 2.1);
              const pegFrac = 0.04 + easeSlide * 0.84;
              rx = tipX + (baseX - tipX) * pegFrac;
              ry = tipY + (baseY - tipY) * pegFrac;
              ang = tilt;
              threaded = true;
            }
            drawThreadedRing(rx, ry, ang, '#facc15', threaded);
            if (p >= 0.62) {
              gnCoachDrawPillTag(c, tipX, Math.max(box.top + 18, tipY - 26 * sc), en ? 'RING IN!' : 'MASUK!', '#16a34a');
            }
          } else {
            // Step 3: Ring resting at the base of the peg gets pushed upward toward tip on heavy pump!
            const surge = Math.sin(p * Math.PI);
            const pegFrac = Math.max(0.05, 0.86 - surge * 0.76);
            const rx = tipX + (baseX - tipX) * pegFrac;
            const ry = tipY + (baseY - tipY) * pegFrac;
            const ang = tilt + surge * 0.38;
            drawThreadedRing(rx, ry, ang, surge > 0.45 ? '#ef4444' : '#facc15', true);
            gnCoachDrawPillTag(c, tipX, Math.max(box.top + 18, tipY - 26 * sc), en ? 'TAP GENTLY!' : 'POMPA PELAN!', '#dc2626');
          }
        }

        // Ular Tangga
        else if (demo === 'ut:ladder') {
          const climb = Math.min(1, p / 0.72);
          const x0 = cx - 24, y0 = box.bottom - 26, x1 = cx + 24, y1 = box.top + 32;
          c.strokeStyle = '#22c55e'; c.lineWidth = 4; c.setLineDash([6, 4]);
          c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); c.setLineDash([]);
          c.fillStyle = '#ef4444'; c.strokeStyle = '#fffaf0'; c.lineWidth = 2.2;
          c.beginPath(); c.arc(x0 + (x1 - x0) * climb, y0 + (y1 - y0) * climb, 11, 0, Math.PI * 2); c.fill(); c.stroke();
          gnCoachDrawPillTag(c, cx, box.top + 20, en ? 'LADDER UP!' : 'NAIK TANGGA!', '#16a34a');
        } else if (demo === 'ut:six') {
          gnCoachDrawPillTag(c, cx, box.top + 18, en ? 'ROLLED 6 = BONUS!' : 'ANGKA 6 = LEMPAR LAGI!', '#d97706');
        }

        // Adu Layangan (game-accurate dive pull, wind release cooling, & X-string clash cut)
        else if (demo === 'ly:pull') {
          const ease = Math.min(1, p / 0.78);
          const sCurve = ease * ease * (3 - 2 * ease);
          const startX = box.left + box.width * 0.28;
          const startY = box.top + box.height * 0.34;
          const targetX = box.left + box.width * 0.64;
          const targetY = box.top + box.height * 0.56;
          const curX = startX + (targetX - startX) * sCurve;
          const curY = startY + (targetY - startY) * sCurve;

          // Taut glowing kite string from bottom-left reel to diving point
          c.save();
          c.strokeStyle = 'rgba(255, 248, 220, 0.92)';
          c.lineWidth = 2.6;
          c.beginPath(); c.moveTo(box.left + 16, box.bottom - 10); c.lineTo(curX, curY); c.stroke();

          // Dashed dive trajectory arrow
          c.strokeStyle = '#fbbf24';
          c.lineWidth = 3;
          c.setLineDash([7, 5]);
          c.beginPath(); c.moveTo(startX, startY); c.lineTo(targetX, targetY); c.stroke();
          c.setLineDash([]);
          const ang = Math.atan2(targetY - startY, targetX - startX);
          c.fillStyle = '#fbbf24';
          c.beginPath();
          c.moveTo(targetX + Math.cos(ang) * 6, targetY + Math.sin(ang) * 6);
          c.lineTo(targetX - Math.cos(ang - 0.55) * 11, targetY - Math.sin(ang - 0.55) * 11);
          c.lineTo(targetX - Math.cos(ang + 0.55) * 11, targetY - Math.sin(ang + 0.55) * 11);
          c.closePath(); c.fill();

          // Touch-hold glow ring at finger drag position
          c.fillStyle = 'rgba(234, 88, 12, 0.25)';
          c.strokeStyle = '#fb923c';
          c.lineWidth = 2.5;
          c.beginPath(); c.arc(curX, curY, 16 + Math.sin(p * Math.PI * 4) * 2.5, 0, Math.PI * 2); c.fill(); c.stroke();
          c.fillStyle = '#fffaf0';
          c.beginPath(); c.arc(curX, curY, 6, 0, Math.PI * 2); c.fill();

          // In-game TARIK GELASAN tension bar filling up at bottom of spotlight
          const bw = Math.min(180, box.width * 0.62), bh = 10;
          const bx0 = cx - bw * 0.5, by0 = box.bottom - 24;
          c.fillStyle = 'rgba(28, 20, 14, 0.82)';
          c.beginPath(); c.roundRect(bx0 - 3, by0 - 3, bw + 6, bh + 6, 8); c.fill();
          const fillW = Math.max(8, bw * (0.2 + sCurve * 0.72));
          const grad = c.createLinearGradient(bx0, by0, bx0 + bw, by0);
          grad.addColorStop(0, '#f59e0b'); grad.addColorStop(0.65, '#ea580c'); grad.addColorStop(1, '#dc2626');
          c.fillStyle = grad;
          c.beginPath(); c.roundRect(bx0, by0, fillW, bh, 5); c.fill();
          c.restore();
          gnCoachDrawPillTag(c, cx, box.top + 20, en ? 'HOLD & DRAG = DIVE PULL' : 'TAHAN & GESER = TARIK TUKIK', '#b5482b');
        } else if (demo === 'ly:ulur') {
          const rise = Math.min(1, p / 0.82);
          const sRise = rise * (2 - rise);
          const baseX = box.left + box.width * 0.36;
          const baseY = box.top + box.height * 0.62;
          const topX = box.left + box.width * 0.44;
          const topY = box.top + box.height * 0.28;

          c.save();
          // Relaxed curved blue-white kite string bowing in the wind
          c.strokeStyle = 'rgba(186, 230, 253, 0.92)';
          c.lineWidth = 2.6;
          c.beginPath();
          c.moveTo(box.left + 16, box.bottom - 10);
          c.quadraticCurveTo(box.left + box.width * 0.22, box.bottom - 38, topX, baseY - (baseY - topY) * sRise);
          c.stroke();

          // Upward wind-lift arrows carrying kite upward
          for (let i = 0; i < 3; i++) {
            const ax = cx - 42 + i * 42;
            const ay0 = box.bottom - 52 - ((p * 54 + i * 18) % 54);
            const alpha = Math.sin(Math.min(1, ((p + i * 0.33) % 1)) * Math.PI);
            c.globalAlpha = Math.max(0.15, alpha * 0.9);
            c.strokeStyle = '#38bdf8';
            c.lineWidth = 3;
            c.beginPath(); c.moveTo(ax, ay0 + 22); c.lineTo(ax, ay0); c.stroke();
            c.beginPath(); c.moveTo(ax - 7, ay0 + 8); c.lineTo(ax, ay0); c.lineTo(ax + 7, ay0 + 8); c.stroke();
          }
          c.globalAlpha = 1;

          // Release ripple ring (finger lifted off)
          const ripR = 10 + sRise * 24;
          c.strokeStyle = `rgba(56, 189, 248, ${(1 - sRise) * 0.85})`;
          c.lineWidth = 2.5;
          c.setLineDash([4, 4]);
          c.beginPath(); c.arc(cx + 34, cy + 8, ripR, 0, Math.PI * 2); c.stroke();
          c.setLineDash([]);

          // Tension bar cooling down from orange back to green/cyan
          const bw = Math.min(180, box.width * 0.62), bh = 10;
          const bx0 = cx - bw * 0.5, by0 = box.bottom - 24;
          c.fillStyle = 'rgba(28, 20, 14, 0.82)';
          c.beginPath(); c.roundRect(bx0 - 3, by0 - 3, bw + 6, bh + 6, 8); c.fill();
          const coolW = Math.max(16, bw * (0.88 - sRise * 0.62));
          c.fillStyle = sRise > 0.45 ? '#22c55e' : '#f59e0b';
          c.beginPath(); c.roundRect(bx0, by0, coolW, bh, 5); c.fill();
          c.restore();
          gnCoachDrawPillTag(c, cx, box.top + 20, en ? 'RELEASE = RISE & COOL' : 'LEPAS = ULUR & DINGINKAN', '#0284c7');
        } else if (demo === 'ly:cut') {
          const cutAt = 0.62;
          const isCut = p >= cutAt;
          const ix = cx, iy = cy + 4;

          c.save();
          // Player string (bottom-left to top-right) glowing white-gold
          c.strokeStyle = '#fef08a';
          c.lineWidth = 3.4;
          c.beginPath();
          c.moveTo(box.left + 20, box.bottom - 16);
          c.lineTo(box.right - 26, box.top + 38);
          c.stroke();

          // Rival string (bottom-right to top-left): intact before cut, snaps apart after cut!
          c.strokeStyle = '#ef4444';
          c.lineWidth = 3.4;
          if (!isCut) {
            c.beginPath();
            c.moveTo(box.right - 20, box.bottom - 16);
            c.lineTo(box.left + 26, box.top + 38);
            c.stroke();
          } else {
            const sep = (p - cutAt) / (1 - cutAt);
            // Lower half falls down-right
            c.beginPath();
            c.moveTo(box.right - 20, box.bottom - 16);
            c.lineTo(ix + 10 + sep * 18, iy + 8 + sep * 22);
            c.stroke();
            // Upper half whips away top-left
            c.globalAlpha = Math.max(0.25, 1 - sep * 0.7);
            c.beginPath();
            c.moveTo(box.left + 26, box.top + 38);
            c.lineTo(ix - 10 - sep * 22, iy - 8 - sep * 18);
            c.stroke();
            c.globalAlpha = 1;
          }

          // Sparks bursting right at the X intersection!
          const sparkN = isCut ? 10 : 6;
          for (let i = 0; i < sparkN; i++) {
            const a = (i / sparkN) * Math.PI * 2 + p * 7;
            const dist = isCut ? (12 + ((p - cutAt) / (1 - cutAt)) * 34) : (6 + ((p * 28 + i * 5) % 16));
            c.strokeStyle = i % 2 === 0 ? '#fde047' : '#f97316';
            c.lineWidth = 2.4;
            c.beginPath();
            c.moveTo(ix + Math.cos(a) * (dist * 0.45), iy + Math.sin(a) * (dist * 0.45));
            c.lineTo(ix + Math.cos(a) * dist, iy + Math.sin(a) * dist);
            c.stroke();
          }

          // Fast pull arrow indicator
          if (!isCut) {
            const pullP = p / cutAt;
            const px = ix + 18 + pullP * 38;
            const py = iy - 12 - pullP * 24;
            c.strokeStyle = '#ffffff';
            c.lineWidth = 2.5;
            c.beginPath(); c.moveTo(ix + 14, iy - 10); c.lineTo(px, py); c.stroke();
            c.fillStyle = '#fde047';
            c.beginPath(); c.arc(ix, iy, 7 + Math.sin(p * 24) * 2, 0, Math.PI * 2); c.fill();
          } else {
            // Bold PUTUS!! burst at intersection
            c.font = '900 18px GNWMarks,system-ui, sans-serif';
            c.textAlign = 'center';
            c.lineWidth = 4;
            c.strokeStyle = '#7f1d1d';
            c.fillStyle = '#fef08a';
            const lbl = en ? 'SNAPPED!!' : 'PUTUS!!';
            c.strokeText(lbl, ix, iy - 10);
            c.fillText(lbl, ix, iy - 10);
          }
          c.restore();
          gnCoachDrawPillTag(c, cx, box.top + 20, en ? 'CROSS & PULL FAST!' : 'SILANGKAN & TARIK CEPAT!', '#dc2626');
        }

        // Mancing Botol (dynamically tracks live bottle neck, base, & ring across all levels!)
        else if (demo === 'bt:hook' || demo === 'bt:lift' || demo === 'bt:stand') {
          const btv = window.btView || {};
          const bts = window.bt || {};
          const btCv = document.getElementById('botol-canvas');
          const bcr = btCv ? btCv.getBoundingClientRect() : { left: 0, top: 0 };
          const sc = btv.scale || 1;
          const ang = Number.isFinite(bts.ang) ? Math.max(-1.6, Math.min(1.6, bts.ang)) : 1.45;
          const blen = bts.bottleLen || (152 * sc);
          const bw = 24 * sc;
          const baseX = bcr.left + (Number.isFinite(bts.baseX) ? bts.baseX : (btv.cx || cx));
          const tableY = bcr.top + (Number.isFinite(btv.tableY) ? btv.tableY : (box.bottom - 24));
          const origX = baseX + Math.sign(ang || 1) * bw * (1 - Math.cos(ang));
          const origY = tableY - bw * Math.abs(Math.sin(ang));
          const neckX = origX + Math.sin(ang) * blen;
          const neckY = origY - Math.cos(ang) * blen;
          const ringX = bcr.left + (Number.isFinite(bts.ringX) ? bts.ringX : (baseX - Math.sign(ang || 1) * 45 * sc));
          const ringY = bcr.top + (Number.isFinite(bts.ringY) ? bts.ringY : (tableY - 132 * sc));

          if (demo === 'bt:hook') {
            const ease = Math.min(1, p / 0.78);
            const s = ease * ease * (3 - 2 * ease);
            const rx = ringX + (neckX - ringX) * s;
            const ry = ringY + (neckY - ringY) * s;
            c.save();
            // Dashed guide path from real hanging ring to real bottle neck
            c.strokeStyle = '#fde047'; c.lineWidth = 3.2; c.setLineDash([7, 5]);
            c.beginPath(); c.moveTo(ringX, ringY); c.lineTo(neckX, neckY); c.stroke();
            c.setLineDash([]);
            // Pulsing green target ring right on the real bottle neck
            const pulseR = 17 + Math.sin(p * Math.PI * 4) * 2.5;
            c.fillStyle = 'rgba(34, 197, 94, 0.18)';
            c.strokeStyle = '#22c55e'; c.lineWidth = 3.2;
            c.beginPath(); c.arc(neckX, neckY, pulseR, 0, Math.PI * 2); c.fill(); c.stroke();
            // Animated brass ring + string sliding onto the neck
            c.strokeStyle = 'rgba(255, 250, 235, 0.85)'; c.lineWidth = 2;
            c.beginPath(); c.moveTo(rx, Math.max(box.top + 32, ry - 48)); c.lineTo(rx, ry - 11); c.stroke();
            c.strokeStyle = '#fde047'; c.lineWidth = 3.6;
            c.beginPath(); c.ellipse(rx, ry, 7, 13, 0, 0, Math.PI * 2); c.stroke();
            c.restore();
            gnCoachDrawPillTag(c, cx, box.top + 20, en ? 'HOOK THE BOTTLE NECK' : 'KAITKAN KE LEHER BOTOL', '#b5482b');
          } else if (demo === 'bt:lift') {
            const lift = Math.min(1, p / 0.82);
            const ease = lift * lift * (3 - 2 * lift);
            const curAng = ang * (1 - ease);
            const curOrigX = baseX + Math.sign(curAng || ang || 1) * bw * (1 - Math.cos(curAng));
            const curOrigY = tableY - bw * Math.abs(Math.sin(curAng));
            const tipX = curOrigX + Math.sin(curAng) * blen;
            const tipY = curOrigY - Math.cos(curAng) * blen;
            const topY = tableY - blen;
            c.save();
            // Curved lift arc from bottle neck up to upright apex
            c.strokeStyle = '#22c55e'; c.lineWidth = 3.2; c.setLineDash([7, 5]);
            c.beginPath();
            c.moveTo(neckX, neckY);
            c.quadraticCurveTo(neckX, topY, baseX, topY);
            c.stroke();
            c.setLineDash([]);
            // Arrowhead at upright apex
            c.fillStyle = '#22c55e';
            c.beginPath();
            c.moveTo(baseX, topY - 10);
            c.lineTo(baseX - 9, topY + 6);
            c.lineTo(baseX + 9, topY + 6);
            c.closePath();
            c.fill();
            // Animated ghost bottle tilting smoothly upright around its real base
            c.save();
            c.translate(curOrigX, curOrigY);
            c.rotate(curAng);
            c.fillStyle = 'rgba(34, 197, 94, 0.24)';
            c.strokeStyle = '#86efac'; c.lineWidth = 2.4;
            c.beginPath(); c.roundRect(-16 * sc, -blen * 0.72, 32 * sc, blen * 0.72, 8 * sc); c.fill(); c.stroke();
            c.beginPath(); c.roundRect(-7 * sc, -blen, 14 * sc, blen * 0.30, 4 * sc); c.fill(); c.stroke();
            c.restore();
            // Pulling ring at current neck tip
            c.fillStyle = '#fef08a'; c.strokeStyle = '#14532d'; c.lineWidth = 2.2;
            c.beginPath(); c.arc(tipX, tipY, 8, 0, Math.PI * 2); c.fill(); c.stroke();
            c.restore();
            gnCoachDrawPillTag(c, cx, box.top + 20, en ? 'LIFT SLOWLY & STRAIGHT' : 'ANGKAT PELAN & SEJAJAR', '#16a34a');
          } else {
            // bt:stand — upright bottle silhouette right at the real bottle's base!
            const gx = baseX, gy = tableY;
            const bH = Math.min(blen, Math.max(104, blen));
            const pulse = 0.20 + Math.sin(p * Math.PI * 4) * 0.08;
            c.save();
            c.strokeStyle = '#22c55e'; c.lineWidth = 3; c.setLineDash([6, 4]);
            c.fillStyle = `rgba(34, 197, 94, ${pulse.toFixed(2)})`;
            c.beginPath(); c.roundRect(gx - 19 * sc, gy - bH * 0.72, 38 * sc, bH * 0.72, 9 * sc); c.fill(); c.stroke();
            c.beginPath(); c.roundRect(gx - 8 * sc, gy - bH, 16 * sc, bH * 0.30, 5 * sc); c.fill(); c.stroke();
            c.setLineDash([]);
            // Glowing checkmark badge above upright target
            const cyChk = gy - bH - 22;
            c.fillStyle = '#16a34a';
            c.beginPath(); c.arc(gx, cyChk, 13, 0, Math.PI * 2); c.fill();
            c.strokeStyle = '#ffffff'; c.lineWidth = 2.6; c.lineCap = 'round'; c.lineJoin = 'round';
            c.beginPath(); c.moveTo(gx - 5, cyChk); c.lineTo(gx - 1, cyChk + 4); c.lineTo(gx + 6, cyChk - 4); c.stroke();
            c.restore();
            gnCoachDrawPillTag(c, cx, box.top + 20, en ? 'HOLD UPRIGHT TO WIN!' : 'TAHAN TEGAK = BERDIRI!', '#16a34a');
          }
        }

        // Tutup Lingkaran
        else if (demo === 'tt:drop' || demo === 'tt:cover') {
          const isCover = demo === 'tt:cover';
          const discR = isCover ? Math.max(52, Math.min(box.width, box.height) * 0.27) : 32;
          const offsets = isCover
            ? [[-discR * 0.52, -discR * 0.26], [discR * 0.52, -discR * 0.26], [0, discR * 0.44]]
            : [[-22, -14], [22, -14], [0, 18]];
          offsets.forEach(([ox, oy], idx) => {
            const show = isCover || p > idx * 0.28;
            if (!show) return;
            c.fillStyle = isCover ? 'rgba(217, 119, 6, 0.38)' : 'rgba(217, 119, 6, 0.34)';
            c.strokeStyle = '#fde047';
            c.lineWidth = isCover ? 2.8 : 2.4;
            c.beginPath(); c.arc(cx + ox, cy + oy, discR, 0, Math.PI * 2); c.fill(); c.stroke();
          });
          if (isCover) gnCoachDrawPillTag(c, cx, box.top + 18, en ? '100% COVERED!' : '100% TERTUTUP!', '#16a34a');
        }

        // Lempar Gelang (ring flies in and drops cleanly over the syrup bottle with 3D wrap!)
        else if (demo === 'gl:hook') {
          const glCv = document.getElementById('gelang-canvas');
          const glCr = glCv ? glCv.getBoundingClientRect() : { left: 0, top: 0 };
          const gv = window.glView || { cx: cx, scale: 1, rowYs: [0, cy + 28, 0] };
          const tgs = (window.gl && Array.isArray(window.gl.targets)) ? window.gl.targets : [];
          const btl = tgs.find(t => t && t.type === 'syrup' && t.row === 1) || tgs.find(t => t && t.type === 'syrup');
          const bx = btl ? (glCr.left + btl.x) : cx;
          const by = btl ? (glCr.top + btl.y) : (cy + 28);
          const bs = (gv.scale || 1) * (btl ? (btl.scale || 0.9) : 0.9);
          const bCol = (btl && btl.color) ? btl.color : '#dc2626';

          let rx = bx, ry = by - 6 * bs, ringScale = 1.0, onBottle = false;
          if (p < 0.36) {
            // Phase 1: Rattan ring arcs in from below and aligns squarely above the bottle cap
            const f = p / 0.36;
            const easeF = 1 - Math.pow(1 - f, 2.2);
            const startY = Math.min(box.bottom + 14 * bs, by + 34 * bs);
            const hoverY = by - 64 * bs;
            ry = startY + (hoverY - startY) * easeF - Math.sin(f * Math.PI) * 18 * bs;
            ringScale = 1.18 - 0.18 * easeF;
            onBottle = false;
          } else {
            // Phase 2: Ring drops straight down over the bottle neck & locks around the base!
            const f = Math.min(1, (p - 0.36) / 0.36);
            const easeDrop = 1 - Math.pow(1 - f, 2.4);
            const hoverY = by - 64 * bs;
            const seatY = by - 6 * bs;
            ry = hoverY + (seatY - hoverY) * easeDrop;
            ringScale = 1.0;
            onBottle = ry > by - 53 * bs;
          }

          const ringRx = 22 * bs * ringScale;
          const ringRy = 7.6 * bs * ringScale;
          const ringLw = Math.max(4.4, 5.2 * bs * ringScale);

          // 1) Back half of rattan ring (behind bottle - bright yellow matching front half!)
          c.save();
          c.translate(rx, ry);
          c.lineCap = 'round';
          c.strokeStyle = '#facc15';
          c.lineWidth = ringLw;
          c.beginPath();
          c.ellipse(0, 0, ringRx, ringRy, 0, Math.PI, Math.PI * 2);
          c.stroke();
          c.strokeStyle = 'rgba(255, 252, 210, 0.62)';
          c.lineWidth = Math.max(1.1, 1.4 * bs);
          c.beginPath();
          c.ellipse(0, -0.8 * bs, ringRx * 0.92, ringRy * 0.76, 0, Math.PI * 1.15, Math.PI * 1.85);
          c.stroke();
          c.restore();

          // 2) Redraw the syrup bottle in the middle once the ring drops below the cap so the ring genuinely wraps around the bottle!
          if (onBottle) {
            c.save();
            c.translate(bx, by);
            const path = () => {
              c.beginPath();
              c.moveTo(-12 * bs, -2 * bs); c.quadraticCurveTo(-12 * bs, 0, -10 * bs, 0);
              c.lineTo(10 * bs, 0); c.quadraticCurveTo(12 * bs, 0, 12 * bs, -2 * bs);
              c.lineTo(12 * bs, -27 * bs); c.bezierCurveTo(12 * bs, -35 * bs, 5 * bs, -37 * bs, 4.5 * bs, -42 * bs);
              c.lineTo(4.5 * bs, -53 * bs); c.lineTo(-4.5 * bs, -53 * bs); c.lineTo(-4.5 * bs, -42 * bs);
              c.bezierCurveTo(-5 * bs, -37 * bs, -12 * bs, -35 * bs, -12 * bs, -27 * bs);
              c.closePath();
            };
            path();
            const bg = c.createLinearGradient(-12 * bs, 0, 12 * bs, 0);
            bg.addColorStop(0, '#5a1212');
            bg.addColorStop(0.28, bCol);
            bg.addColorStop(0.48, '#ff8a8a');
            bg.addColorStop(0.74, bCol);
            bg.addColorStop(1, '#4a0d0d');
            c.fillStyle = bg;
            c.fill();
            c.strokeStyle = 'rgba(0,0,0,0.35)';
            c.lineWidth = 1;
            c.stroke();

            // Cream label + BRAND text
            c.save();
            path();
            c.clip();
            const lg = c.createLinearGradient(-12 * bs, 0, 12 * bs, 0);
            lg.addColorStop(0, '#c9b896');
            lg.addColorStop(0.45, '#fff8e6');
            lg.addColorStop(1, '#b3a27f');
            c.fillStyle = lg;
            c.fillRect(-13 * bs, -26 * bs, 26 * bs, 13 * bs);
            c.fillStyle = bCol;
            c.font = `900 ${Math.max(5, Math.round(5.4 * bs))}px GNWMarks,sans-serif`;
            c.textAlign = 'center';
            c.textBaseline = 'middle';
            c.fillText('BRAND', 0, -19.5 * bs);
            c.fillStyle = 'rgba(255,255,255,0.5)';
            c.fillRect(-8.5 * bs, -46 * bs, 2.1 * bs, 18 * bs);
            c.restore();

            // Crown cap
            c.fillStyle = '#eab308';
            c.beginPath();
            c.roundRect(-5.2 * bs, -56 * bs, 10.4 * bs, 3.6 * bs, 1.5 * bs);
            c.fill();
            c.restore();
          }

          // 3) Front half of rattan ring (in front of bottle) + glossy highlight
          c.save();
          c.translate(rx, ry);
          c.lineCap = 'round';
          c.strokeStyle = '#fde047';
          c.lineWidth = ringLw;
          c.beginPath();
          c.ellipse(0, 0, ringRx, ringRy, 0, 0, Math.PI);
          c.stroke();
          c.strokeStyle = 'rgba(255, 255, 255, 0.8)';
          c.lineWidth = Math.max(1.2, 1.5 * bs);
          c.beginPath();
          c.ellipse(0, -1 * bs, ringRx * 0.9, ringRy * 0.72, 0, Math.PI * 0.15, Math.PI * 0.65);
          c.stroke();
          c.restore();

          if (p >= 0.56) {
            gnCoachDrawPillTag(c, bx, Math.max(box.top + 18, by - 76 * bs), 'RING IN!', '#16a34a');
          }
        } else if (demo === 'gl:gold') {
          gnCoachDrawPillTag(c, cx, box.top + 15, en ? 'GOLD PRIZE  BONUS!' : 'HADIAH EMAS  SKOR JUMBO!', '#d97706');
        }



        // Pukul Binatang
        else if (demo === 'by:helmet') {
          gnCoachDrawPillTag(c, cx, box.top + 18, en ? 'HELMET = 2x TAP!' : 'BERHELM = 2x TAP!', '#d97706');
        } else if (demo === 'by:bomb') {
          gnCoachDrawPillTag(c, cx, box.top + 18, en ? "DON'T TAP BOMBS!" : 'JANGAN TAP BOM!', '#dc2626');
        }

        // Lempar Kaleng
        else if (demo === 'kn:collapse') {
          const hit = Math.min(1, p / 0.65);
          c.fillStyle = '#ef4444'; c.strokeStyle = '#fffaf0'; c.lineWidth = 2;
          c.beginPath(); c.arc(cx, box.bottom - 14 - hit * (h * 0.44), 11, 0, Math.PI * 2); c.fill(); c.stroke();
          if (hit > 0.65) gnCoachDrawPillTag(c, cx, box.top + 20, en ? 'SMASH BOTTOM ROW!' : 'BIDIK BAWAH = AMBRUK!', '#16a34a');
        } else if (demo === 'kn:heavy') {
          gnCoachDrawPillTag(c, cx, box.top + 20, en ? 'GOLD +1 BALL • FIRECRACKER ' : 'EMAS +1 BOLA • PETASAN ', '#d97706');
        }

        // Lempar Ping Pong
        else if (demo === 'wd:bounce') {
          const t1 = Math.min(1, p / 0.5), t2 = p > 0.5 ? (p - 0.5) / 0.5 : 0;
          const x0 = cx - 18, y0 = box.bottom - 16;
          const bx = cx, by = cy + 28;
          const gx = cx + 16, gy = box.top + 36;
          c.strokeStyle = '#fde047'; c.lineWidth = 3; c.setLineDash([5, 4]);
          c.beginPath(); c.moveTo(x0, y0); c.lineTo(bx, by); c.quadraticCurveTo(cx + 8, box.top + 10, gx, gy); c.stroke(); c.setLineDash([]);
          const px = p <= 0.5 ? x0 + (bx - x0) * t1 : bx + (gx - bx) * t2;
          const py = p <= 0.5 ? y0 + (by - y0) * t1 : by + (gy - by) * t2 - Math.sin(t2 * Math.PI) * 34;
          c.fillStyle = '#ffffff'; c.strokeStyle = '#d97706'; c.lineWidth = 2;
          c.beginPath(); c.arc(px, py, 8, 0, Math.PI * 2); c.fill(); c.stroke();
          if (p > 0.45) gnCoachDrawPillTag(c, cx, box.top + 20, en ? '+5 BOUNCE BONUS!' : '+5 BONUS PANTUL!', '#16a34a');
        } else if (demo === 'wd:gold') {
          gnCoachDrawPillTag(c, cx, box.top + 18, en ? 'GOLDEN CUP  +35!' : 'GELAS EMAS  +35!', '#d97706');
        }

        // Gear Crash (adapts to Portrait vertical vs Landscape horizontal stadium)
        else if (demo === 'gc:pull') {
          const gcSd = V14_ENGINES && V14_ENGINES.gearclash && V14_ENGINES.gearclash.stadium ? V14_ENGINES.gearclash.stadium() : null;
          const gcHoriz = Boolean(gcSd && !gcSd.vertical);
          c.strokeStyle = '#fde047'; c.lineWidth = 3.4; c.setLineDash([6, 5]);
          c.beginPath();
          c.moveTo(cx, cy);
          if (gcHoriz) c.lineTo(box.left + box.width - 14, cy);
          else c.lineTo(cx, box.top + 18);
          c.stroke(); c.setLineDash([]);
        } else if (demo === 'gc:clash') {
          const gcSd = V14_ENGINES && V14_ENGINES.gearclash && V14_ENGINES.gearclash.stadium ? V14_ENGINES.gearclash.stadium() : null;
          const gcHoriz = Boolean(gcSd && !gcSd.vertical);
          const hit = Math.min(1, p / 0.54);
          const bounce = Math.max(0, (p - 0.54) / 0.46);
          c.fillStyle = '#2563eb'; c.strokeStyle = '#fffaf0'; c.lineWidth = 2.2;
          if (gcHoriz) {
            const p1x = cx - 36 + hit * 28 - bounce * 10;
            const p2x = cx + 22 + bounce * 26;
            c.beginPath(); c.roundRect(p1x - 16, cy - 12, 32, 24, 6); c.fill(); c.stroke();
            c.fillStyle = '#dc2626';
            c.beginPath(); c.roundRect(p2x - 16, cy - 12, 32, 24, 6); c.fill(); c.stroke();
          } else {
            const p1y = cy + 34 - hit * 28 + bounce * 10;
            const p2y = cy - 20 - bounce * 26;
            c.beginPath(); c.roundRect(cx - 12, p1y - 16, 24, 32, 6); c.fill(); c.stroke();
            c.fillStyle = '#dc2626';
            c.beginPath(); c.roundRect(cx - 12, p2y - 16, 24, 32, 6); c.fill(); c.stroke();
          }
          if (p > 0.54) gnCoachDrawPillTag(c, cx, box.top + 20, 'SMASH KO!', '#16a34a');
        }

        // Gasing Tradisional & Modern
        else if (demo === 'gs:clash' || demo === 'bx:burst') {
          const hit = Math.min(1, p / 0.62);
          const p1x = cx - 42 + hit * 34, p2x = cx + 16 + Math.max(0, p - 0.62) * 90;
          c.fillStyle = '#38bdf8'; c.strokeStyle = '#fffaf0'; c.lineWidth = 2.2;
          c.beginPath(); c.arc(p1x, cy, 14, 0, Math.PI * 2); c.fill(); c.stroke();
          c.fillStyle = '#ef4444';
          c.beginPath(); c.arc(p2x, cy, 14, 0, Math.PI * 2); c.fill(); c.stroke();
          if (p > 0.62) gnCoachDrawPillTag(c, cx, box.top + 20, demo === 'bx:burst' ? 'BURST FINISH!' : 'RING OUT!', '#dc2626');
        } else if (demo === 'gs:edge') {
          gnCoachDrawPillTag(c, cx, box.top + 20, en ? 'STAY INSIDE THE RING!' : 'JANGAN KELUAR GARIS!', '#d97706');
          gnCoachDrawPillTag(c, cx, box.bottom - 18, en ? ' RING OUT' : ' KELUAR = RING OUT', '#dc2626');
        } else if (demo === 'bx:pvp') {
          gnCoachDrawPillTag(c, cx, box.top + 22, en ? 'P2 TOP  vs  P1 BOTTOM' : 'P2 ATAS  vs  P1 BAWAH', '#b5482b');
        }

        // Billiard
        else if (demo === 'bp:pull') {
          c.strokeStyle = '#ffd166'; c.lineWidth = 3; c.setLineDash([5, 5]);
          c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx, cy - 54); c.stroke(); c.setLineDash([]);
        } else if (demo === 'bp:pocket') {
          const fly = Math.min(1, p / 0.72);
          c.strokeStyle = '#4ade80'; c.lineWidth = 3; c.setLineDash([5, 4]);
          c.beginPath(); c.moveTo(cx, cy); c.lineTo(box.right - 22, box.top + 22); c.stroke(); c.setLineDash([]);
          c.fillStyle = '#ef4444'; c.strokeStyle = '#fffaf0'; c.lineWidth = 2;
          c.beginPath(); c.arc(cx + (box.right - 22 - cx) * fly, cy + (box.top + 22 - cy) * fly, 10, 0, Math.PI * 2); c.fill(); c.stroke();
        } else if (demo === 'bp:scratch') {
          const slide = Math.min(1, p / 0.74);
          const sx = cx - 54 + slide * 50, sy = cy - 44 + slide * 40;
          c.strokeStyle = '#ef4444'; c.lineWidth = 3;
          c.beginPath(); c.arc(cx, cy, 19 + Math.sin(tSec * 8) * 3, 0, Math.PI * 2); c.stroke();
          c.fillStyle = '#ffffff'; c.strokeStyle = '#1e293b'; c.lineWidth = 2;
          c.beginPath(); c.arc(sx, sy, 10, 0, Math.PI * 2); c.fill(); c.stroke();
          gnCoachDrawPillTag(c, cx - 22, box.top + 22, en ? 'SCRATCH (-5s)' : 'BOLA PUTIH MASUK (-5s)', '#dc2626');
        }

        // Balap Karung: Step 2: animated indicator gliding into the green sweet spot!
        else if (demo === 'kr:bar') {
          const padX = 16;
          const barW = Math.max(80, box.width - padX * 2);
          const barX = box.left + padX;
          const barY = box.cy;
          // Smooth charge sweep into sweet spot (0.0 -> 0.74 -> pulse -> reset)
          const ch = p < 0.68 ? (p / 0.68) * 0.74 : 0.74;
          const inSweet = ch >= 0.56;
          const nx = barX + barW * ch;
          // Glowing green sweet-spot bracket highlight
          c.strokeStyle = inSweet ? '#86efac' : '#fde047';
          c.lineWidth = 2.6;
          c.beginPath();
          c.roundRect(barX + barW * 0.56, barY - 10, barW * 0.34, 20, 6);
          c.stroke();
          // Animated sliding needle
          c.fillStyle = '#fffaf0'; c.strokeStyle = '#241307'; c.lineWidth = 2;
          c.beginPath(); c.roundRect(nx - 3.5, barY - 11, 7, 22, 3.5); c.fill(); c.stroke();
          if (inSweet) {
            c.fillStyle = 'rgba(134, 239, 172, 0.35)';
            c.beginPath(); c.arc(nx, barY, 12 + Math.sin(tSec * 14) * 3, 0, Math.PI * 2); c.fill();
          }
        }
        // Balap Karung: Step 3: clear animated sack-racer leaping over a mud puddle!
        else if (demo === 'kr:mud') {
          const hop = Math.min(1, p / 0.80);
          const trackY = box.top + h - 34;
          const startX = cx - Math.min(96, w * 0.28);
          const endX = cx + Math.min(96, w * 0.28);
          // Ground shadow & organic mud puddle right in the middle
          const mg = c.createRadialGradient(cx - 6, trackY - 2, 4, cx, trackY, 44);
          mg.addColorStop(0, '#6a411f'); mg.addColorStop(1, '#3b220d');
          c.fillStyle = mg; c.strokeStyle = '#fde047'; c.lineWidth = 2.2;
          c.beginPath(); c.ellipse(cx, trackY, 44, 13, 0, 0, Math.PI * 2); c.fill(); c.stroke();
          c.fillStyle = 'rgba(255, 238, 196, 0.28)';
          c.beginPath(); c.ellipse(cx - 12, trackY - 3, 14, 3.5, -0.1, 0, Math.PI * 2); c.fill();
          // Dashed green jump arc trajectory with arrow head
          c.strokeStyle = '#4ade80'; c.lineWidth = 3.2; c.setLineDash([6, 5]);
          c.beginPath(); c.moveTo(startX, trackY - 8); c.quadraticCurveTo(cx, trackY - 128, endX, trackY - 8); c.stroke(); c.setLineDash([]);
          // Landing target ring
          c.strokeStyle = 'rgba(74, 222, 128, 0.85)'; c.lineWidth = 2.2;
          c.beginPath(); c.ellipse(endX, trackY, 16, 6, 0, 0, Math.PI * 2); c.stroke();
          // Animated jumping character in burlap sack!
          const rx = startX + hop * (endX - startX);
          const lift = Math.sin(hop * Math.PI) * 66;
          const ry = trackY - 8 - lift;
          // Moving shadow on dirt below jumper
          const shSc = Math.max(0.45, 1 - lift / 110);
          c.fillStyle = 'rgba(40, 22, 8, 0.35)';
          c.beginPath(); c.ellipse(rx, trackY + 2, 16 * shSc, 5 * shSc, 0, 0, Math.PI * 2); c.fill();
          // Dust puff on takeoff & landing
          if (hop < 0.16 || hop > 0.86) {
            c.fillStyle = 'rgba(245, 232, 204, 0.82)';
            c.beginPath(); c.arc(rx - 10, trackY - 4, 7, 0, Math.PI * 2); c.arc(rx + 8, trackY - 3, 5.5, 0, Math.PI * 2); c.fill();
          }
          c.save();
          c.translate(rx, ry);
          c.rotate((0.5 - hop) * -0.28);
          // Burlap sack
          c.fillStyle = '#b8864b'; c.strokeStyle = '#2b160a'; c.lineWidth = 2;
          c.beginPath(); c.roundRect(-12, -22, 24, 24, 7); c.fill(); c.stroke();
          // Red shirt torso
          c.fillStyle = '#dc3528';
          c.beginPath(); c.roundRect(-10, -35, 20, 15, 5); c.fill(); c.stroke();
          // Head + red-white headband
          c.fillStyle = '#f2c197';
          c.beginPath(); c.arc(0, -43, 9.5, 0, Math.PI * 2); c.fill(); c.stroke();
          c.fillStyle = '#23160f';
          c.beginPath(); c.arc(0, -45, 9.5, Math.PI, Math.PI * 2); c.fill();
          c.fillStyle = '#dc3528'; c.fillRect(-9.5, -48, 19, 3.5);
          c.fillStyle = '#fffaf0'; c.fillRect(-9.5, -45.5, 19, 1.8);
          // Happy eyes
          c.fillStyle = '#1f120b';
          c.beginPath(); c.arc(-3, -42, 1.4, 0, Math.PI * 2); c.arc(3.5, -42, 1.4, 0, Math.PI * 2); c.fill();
          c.restore();
          gnCoachDrawPillTag(c, cx, box.top + 20, en ? 'LEAP OVER MUD!' : 'LOMPATI LUMPUR!', '#16a34a');
        }

        // Kartu Remi
        else if (demo === 'rm:meld') {
          const labels = ['7', '8', '9'];
          labels.forEach((lbl, i) => {
            const kx = cx - 44 + i * 44;
            const ky = cy - 10 - (i === 1 ? 6 : 0);
            c.fillStyle = '#fffaf0'; c.strokeStyle = '#16a34a'; c.lineWidth = 2.4;
            c.beginPath(); c.roundRect(kx - 18, ky - 24, 36, 48, 6); c.fill(); c.stroke();
            c.fillStyle = '#1e293b'; c.font = '900 12px GNWMarks,"Zen Maru Gothic", sans-serif';
            c.textAlign = 'center'; c.textBaseline = 'middle';
            c.fillText(lbl, kx, ky);
          });
          gnCoachDrawPillTag(c, cx, box.top + 18, en ? 'SERI / SET MELD!' : 'KOMBINASI SERI / SET!', '#16a34a');
        }

        // Kartu Domino
        else if (demo === 'dm:tile') {
          gnCoachDrawPillTag(c, cx, box.top + 18, en ? 'TAP MATCHING CARD' : 'TAP KARTU COCOK', '#16a34a');
        } else if (demo === 'dm:chain') {
          const drawPips = (px, py, val) => {
            const d = 7.5;
            const pts = {
              1: [[0, 0]],
              2: [[-d, -d], [d, d]],
              3: [[-d, -d], [0, 0], [d, d]],
              4: [[-d, -d], [d, -d], [-d, d], [d, d]],
              5: [[-d, -d], [d, -d], [0, 0], [-d, d], [d, d]],
              6: [[-d, -d], [0, -d], [d, -d], [-d, d], [0, d], [d, d]]
            }[val] || [];
            c.fillStyle = '#1e293b';
            pts.forEach(([ox, oy]) => { c.beginPath(); c.arc(px + ox, py + oy, 2.5, 0, Math.PI * 2); c.fill(); });
          };
          const cards = [[6, 6], [6, 3], [3, 1]];
          const snap = Math.min(1, p / 0.55);
          cards.forEach(([a, b], i) => {
            const tx = cx - 72 + i * 72 + (i === 2 ? (1 - snap) * 26 : 0);
            const ty = cy + 6;
            c.fillStyle = '#fffaf0'; c.strokeStyle = i === 2 ? '#16a34a' : '#2b2018'; c.lineWidth = 2.4;
            c.beginPath(); c.roundRect(tx - 32, ty - 17, 64, 34, 6); c.fill(); c.stroke();
            c.beginPath(); c.moveTo(tx, ty - 14); c.lineTo(tx, ty + 14); c.stroke();
            drawPips(tx - 16, ty, a);
            drawPips(tx + 16, ty, b);
          });
          gnCoachDrawPillTag(c, cx, box.top + 22, en ? 'CLEAR CARDS = GAPLE!' : 'HABIS KARTU = GAPLE!', '#16a34a');
        }

        // Catur
        else if (demo === 'ct:pick') {
          gnCoachDrawPillTag(c, cx, box.top + 18, en ? 'YOUR WHITE PIECES' : 'BIDAK PUTIHMU', '#16a34a');
        } else if (demo === 'ct:move') {
          const pulse = 0.75 + 0.25 * Math.sin(tSec * 6);
          c.strokeStyle = '#22c55e'; c.lineWidth = 3.2;
          c.beginPath(); c.moveTo(cx, box.bottom - 14); c.lineTo(cx, cy - 10); c.stroke();
          c.fillStyle = `rgba(34, 197, 94, ${pulse})`;
          c.beginPath(); c.arc(cx, cy + 12, 9, 0, Math.PI * 2); c.fill();
          c.beginPath(); c.arc(cx, cy - 14, 11, 0, Math.PI * 2); c.fill();
          gnCoachDrawPillTag(c, cx, box.top + 18, en ? 'TAP GREEN LEGAL DOT' : 'TAP TITIK HIJAU SAH', '#16a34a');
        }

        c.restore();
      }

      function gnCoachStartDemoLoop() {
        if (_gnCoach.demoRaf) return;
        _gnCoach.demoT0 = performance.now();
        const tick = (now) => {
          const _mCur = _gnCoach.gid ? GN_COACH_META[_gnCoach.gid] : null;
          if (_gnCoach.open && (!_mCur || activeView !== _mCur.view)) {
            gnCoachForceDismiss({ keepPaused: true });
          }
          if (!_gnCoach.open) {
            _gnCoach.demoRaf = 0;
            const cv = document.getElementById('gn-coach-demo-cv');
            if (cv) {
              const ctx = cv.getContext('2d');
              if (ctx) ctx.clearRect(0, 0, cv.width, cv.height);
            }
            return;
          }
          const cv = document.getElementById('gn-coach-demo-cv');
          if (cv) {
            const dpr = Math.min(2, window.devicePixelRatio || 1);
            const vw = window.innerWidth || 390;
            const vh = window.innerHeight || 844;
            const pw = Math.round(vw * dpr), ph = Math.round(vh * dpr);
            if (cv.width !== pw || cv.height !== ph) { cv.width = pw; cv.height = ph; }
            const ctx = cv.getContext('2d');
            if (ctx) {
              ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
              ctx.clearRect(0, 0, vw, vh);
              const cfg = _gnCoach.gid ? GN_COACH_STEPS[_gnCoach.gid] : null;
              const step = cfg && cfg.steps ? cfg.steps[_gnCoach.step] : null;
              if (step && step.demo && _gnCoach.lastBox) {
                gnCoachDrawDemoFrame(ctx, _gnCoach.gid, step, _gnCoach.lastBox, (now - _gnCoach.demoT0) / 1000);
              }
            }
          }
          _gnCoach.demoRaf = requestAnimationFrame(tick);
        };
        _gnCoach.demoRaf = requestAnimationFrame(tick);
      }
      function gnCoachFxBurst(cx, cy, big) {
        try {
          if ((settings.kuraComp || 'sakuga') === 'calm') return;
          if (typeof kuraEnsureAura === 'function') kuraEnsureAura();
          if (typeof kuraAuraVfx !== 'undefined' && kuraAuraVfx) {
            if (typeof kuraSyncAuraHost === 'function') kuraSyncAuraHost();
            const pt = typeof kuraToHostXY === 'function' ? kuraToHostXY(kuraAuraVfx, cx, cy) : { x: cx, y: cy };
            const p = window.__kuraAuraPal || {
              pri: '#b5482b', sec: '#ffd166', light: '#f0b89e', core: '#ffffff', ink: '#2b2018',
              sparks: ['#b5482b', '#ffd166', '#f0b89e', '#ffffff']
            };
            kuraAuraVfx.ring(pt.x, pt.y, { r0: 10, r1: big ? 68 : 42, dur: big ? 360 : 260, color: p.light, outerColor: p.pri, width: big ? 4 : 2.8 });
            kuraAuraVfx.sparks(pt.x, pt.y, { n: big ? 12 : 6, speed: big ? 210 : 140, size: big ? 3.5 : 2.7, dur: 320, colors: p.sparks, cubeBg: p.ink });
            kuraAuraVfx.glint(pt.x, pt.y - 6, { r: big ? 22 : 14, dur: 240, color: p.sec });
          }
        } catch (_) {}
      }

      function gnCoachHideGhost() {
        if (_gnCoach.ghostTimer) { clearTimeout(_gnCoach.ghostTimer); _gnCoach.ghostTimer = 0; }
        const gh = document.getElementById('gn-coach-ghost');
        if (!gh) return;
        gh.classList.remove('is-show');
        setTimeout(() => { if (!gh.classList.contains('is-show')) gh.classList.add('hidden'); }, 250);
      }

      function gnCoachShowGhost(gid) {
        gnCoachHideGhost();
        const cfg = GN_COACH_STEPS[gid];
        if (!cfg || !cfg.steps || !cfg.steps.length) return;
        const gh = document.getElementById('gn-coach-ghost');
        const anim = document.getElementById('gn-coach-ghost-anim');
        const lbl = document.getElementById('gn-coach-ghost-lbl');
        if (!gh || !anim || !lbl) return;
        const firstStep = cfg.steps[0];
        const box = gnCoachResolveBox(gid, firstStep);
        const en = settings.lang === 'en';
        gh.style.left = Math.round(box.cx) + 'px';
        gh.style.top = Math.round(box.cy) + 'px';
        const _gcH0 = gid === 'gearclash' && firstStep.gesture === 'slingshot' && V14_ENGINES && V14_ENGINES.gearclash && V14_ENGINES.gearclash.stadium && !V14_ENGINES.gearclash.stadium().vertical;
        anim.innerHTML = gnCoachGestureHtml(_gcH0 ? 'slingshot-right' : firstStep.gesture);
        lbl.textContent = cfg.ghost ? (en ? cfg.ghost.en : cfg.ghost.id) : (en ? 'Try it now!' : 'Yuk coba langsung!');
        gh.classList.remove('hidden');
        void gh.offsetWidth;
        gh.classList.add('is-show');
        const dismiss = () => {
          gnCoachHideGhost();
          window.removeEventListener('pointerdown', dismiss, true);
        };
        window.addEventListener('pointerdown', dismiss, true);
        _gnCoach.ghostTimer = setTimeout(() => {
          window.removeEventListener('pointerdown', dismiss, true);
          gnCoachHideGhost();
        }, 4800);
      }

      function gnCoachRenderStep(fireFx = true) {
        if (!_gnCoach.open || !_gnCoach.gid) return;
        const _mStep = GN_COACH_META[_gnCoach.gid];
        if (!_mStep || activeView !== _mStep.view) {
          gnCoachForceDismiss({ keepPaused: true });
          return;
        }
        const pOvGuard = document.getElementById('overlay-pause');
        if (pOvGuard && !pOvGuard.classList.contains('hidden')) {
          gnCoachSuspendForPause();
          return;
        }
        const gid = _gnCoach.gid;
        const metaCfg = GN_COACH_META[gid];
        const cfg = GN_COACH_STEPS[gid];
        if (!metaCfg || !cfg || !cfg.steps.length) return;
        const idx = Math.max(0, Math.min(cfg.steps.length - 1, _gnCoach.step));
        _gnCoach.step = idx;
        const step = cfg.steps[idx];
        const en = settings.lang === 'en';
        const total = cfg.steps.length;

        if (gid === 'sos' && typeof window.soPrepareCoachShowcase === 'function') {
          window.soPrepareCoachShowcase(step.soZone === 'sosLine' ? 'sos' : (step.soZone === 'emptyCell' ? 'cell' : false));
        }
        const box = gnCoachResolveBox(gid, step);
        _gnCoach.lastBox = box;
        _gnCoach.demoT0 = performance.now();
        const spot = document.getElementById('gn-coach-spot');
        const gest = document.getElementById('gn-coach-gesture');
        const card = document.getElementById('gn-coach-card');
        if (spot) {
          spot.style.left = Math.round(box.left) + 'px';
          spot.style.top = Math.round(box.top) + 'px';
          spot.style.width = Math.round(box.width) + 'px';
          spot.style.height = Math.round(box.height) + 'px';
          spot.style.borderRadius = Math.round(box.radius) + 'px';
        }
        if (gest) {
          gest.style.left = Math.round(box.cx) + 'px';
          gest.style.top = Math.round(box.cy) + 'px';
          const _gcHs = gid === 'gearclash' && step.gesture === 'slingshot' && V14_ENGINES && V14_ENGINES.gearclash && V14_ENGINES.gearclash.stadium && !V14_ENGINES.gearclash.stadium().vertical;
          gest.innerHTML = gnCoachGestureHtml(_gcHs ? 'slingshot-right' : step.gesture);
        }
        if (card) {
          const vh = window.innerHeight || 844;
          const placeTop = box.cy >= vh * 0.48;
          card.classList.toggle('pos-top', placeTop);
          card.classList.toggle('pos-bottom', !placeTop);
        }

        const setT = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
        setT('gn-coach-pill', gid === 'hub' ? (en ? `App Guide · ${idx + 1}/${total}` : `Panduan · ${idx + 1}/${total}`) : (en ? `How to Play · ${idx + 1}/${total}` : `Cara Main · ${idx + 1}/${total}`));
        setT('btn-gn-coach-skip', en ? 'Skip' : 'Lewati');
        setT('gn-coach-game', en ? metaCfg.en : metaCfg.id);
        setT('gn-coach-title', en ? step.tEn : step.tId);
        setT('gn-coach-desc', en ? step.dEn : step.dId);

        const extraBtn = document.getElementById('btn-gn-coach-extra');
        if (extraBtn) {
          const hasExtra = Boolean(cfg.extraId && gid === 'remi');
          extraBtn.classList.toggle('hidden', !hasExtra);
          if (hasExtra) extraBtn.textContent = en ? cfg.extraEn : cfg.extraId;
        }

        const dotsEl = document.getElementById('gn-coach-dots');
        if (dotsEl) {
          dotsEl.innerHTML = cfg.steps.map((_, i) => `<span class="gn-coach-dot${i === idx ? ' is-active' : ''}"></span>`).join('');
        }
        const prevBtn = document.getElementById('btn-gn-coach-prev');
        const nextBtn = document.getElementById('btn-gn-coach-next');
        if (prevBtn) {
          prevBtn.classList.toggle('hidden', idx === 0);
          prevBtn.textContent = en ? 'Back' : 'Balik';
        }
        if (nextBtn) {
          const isLast = idx >= total - 1;
          nextBtn.textContent = isLast ? (en ? "Let's Play!" : 'Gas Main!') : (en ? 'Next ' : 'Lanjut ');
        }

        if (fireFx) gnCoachFxBurst(box.cx, box.cy, false);
      }

      const GN_CLASSIC_INTRO_GAMES = new Set();

      function gnCoachOpenClassicIntro(gid) {
        const metaCfg = GN_COACH_META[gid];
        if (!metaCfg || !metaCfg.oldIntro || activeView !== metaCfg.view) return false;
        const ov = document.getElementById(metaCfg.oldIntro);
        if (!ov) return false;
        gnCoachHideGhost();
        if (_gnCoach.open) gnCoachClose({ instant: true, keepPaused: true });
        document.getElementById('overlay-pause')?.classList.add('hidden');
        gnCoachPauseGame(metaCfg.view);
        ov.classList.remove('hidden');
        try { sound.unlock(); kuraPlaySfx('kachi'); } catch (_) {}
        return true;
      }

      function gnCoachCleanupShowcase(gid) {
        if (!gid) return;
        if (gid === 'bebek' && typeof window.bbPrepareCoachShowcase === 'function') window.bbPrepareCoachShowcase(false);
        if (gid === 'gimbot' && typeof window.gmPrepareCoachShowcase === 'function') window.gmPrepareCoachShowcase(false);
        if (gid === 'sos' && typeof window.soPrepareCoachShowcase === 'function') window.soPrepareCoachShowcase(false);
        if (gid === 'buaya' && typeof window.byPrepareCoachShowcase === 'function') window.byPrepareCoachShowcase(false);
      }

      function gnCoachClearSuspended(cleanupShowcase = true) {
        if (_gnCoach.suspended) {
          if (cleanupShowcase) gnCoachCleanupShowcase(_gnCoach.suspended.gid);
          _gnCoach.suspended = null;
        }
        _gnCoach.suspendedClassic = null;
      }

      function gnCoachForceDismiss(opts = {}) {
        if (_gnCoach.enterTimer) { clearTimeout(_gnCoach.enterTimer); _gnCoach.enterTimer = 0; }
        if (_gnCoach.closeTimer) { clearTimeout(_gnCoach.closeTimer); _gnCoach.closeTimer = 0; }
        _gnCoach.pendingGid = null;
        gnCoachHideGhost();
        gnCoachClearSuspended(true);
        const prevGid = _gnCoach.gid;
        const wasOpen = _gnCoach.open;
        _gnCoach.open = false;
        const layer = document.getElementById('gn-coach-layer');
        if (layer) {
          layer.classList.remove('is-open');
          layer.classList.add('hidden');
        }
        const cv = document.getElementById('gn-coach-demo-cv');
        if (cv) {
          const ctx = cv.getContext('2d');
          if (ctx) ctx.clearRect(0, 0, cv.width, cv.height);
        }
        if (wasOpen && prevGid) gnCoachCleanupShowcase(prevGid);
        for (const cfg of Object.values(GN_COACH_META)) {
          if (cfg && cfg.oldIntro) {
            const ov = document.getElementById(cfg.oldIntro);
            if (ov && !ov.classList.contains('hidden')) ov.classList.add('hidden');
          }
        }
        if (!opts.keepPaused && wasOpen && prevGid) {
          const m = GN_COACH_META[prevGid];
          if (m && activeView === m.view) gnCoachResumeGame(m.view);
        }
      }

      function gnCoachSuspendForPause() {
        if (_gnCoach.enterTimer) { clearTimeout(_gnCoach.enterTimer); _gnCoach.enterTimer = 0; }
        gnCoachHideGhost();
        if (_gnCoach.open && _gnCoach.gid) {
          const gid = _gnCoach.gid;
          const m = GN_COACH_META[gid];
          _gnCoach.suspended = {
            gid,
            view: (m && m.view) || activeView,
            step: _gnCoach.step || 0,
            fromPause: Boolean(_gnCoach.fromPause)
          };
          _gnCoach.open = false;
          if (_gnCoach.closeTimer) { clearTimeout(_gnCoach.closeTimer); _gnCoach.closeTimer = 0; }
          const layer = document.getElementById('gn-coach-layer');
          if (layer) {
            layer.classList.remove('is-open');
            layer.classList.add('hidden');
          }
          const cv = document.getElementById('gn-coach-demo-cv');
          if (cv) {
            const ctx = cv.getContext('2d');
            if (ctx) ctx.clearRect(0, 0, cv.width, cv.height);
          }
        } else if (_gnCoach.pendingGid) {
          const gid = _gnCoach.pendingGid;
          const m = GN_COACH_META[gid];
          _gnCoach.suspended = {
            gid,
            view: (m && m.view) || activeView,
            step: 0,
            fromPause: false
          };
          _gnCoach.pendingGid = null;
        } else {
          // Also hide any currently open classic intro overlay so Pause is cleanly primary
          for (const [gid, cfg] of Object.entries(GN_COACH_META)) {
            if (!cfg || !cfg.oldIntro) continue;
            const ov = document.getElementById(cfg.oldIntro);
            if (ov && !ov.classList.contains('hidden')) {
              _gnCoach.suspendedClassic = { gid, view: cfg.view, ovId: cfg.oldIntro };
              ov.classList.add('hidden');
              break;
            }
          }
        }
      }

      function gnCoachResumeSuspended() {
        if (_gnCoach.suspendedClassic) {
          const sc = _gnCoach.suspendedClassic;
          _gnCoach.suspendedClassic = null;
          if (activeView === sc.view) {
            document.getElementById('overlay-pause')?.classList.add('hidden');
            return gnCoachOpenClassicIntro(sc.gid);
          }
          return false;
        }
        if (_gnCoach.suspended) {
          const susp = _gnCoach.suspended;
          _gnCoach.suspended = null;
          const m = GN_COACH_META[susp.gid];
          if (m && activeView === m.view) {
            document.getElementById('overlay-pause')?.classList.add('hidden');
            gnCoachOpen(susp.gid, { fromPause: susp.fromPause, resumeStep: susp.step });
            return true;
          }
          gnCoachCleanupShowcase(susp.gid);
        }
        return false;
      }

      function gnCoachOpen(gid, opts = {}) {
        _gnCoach.suspended = null;
        _gnCoach.suspendedClassic = null;
        if (GN_CLASSIC_INTRO_GAMES.has(gid)) {
          gnCoachOpenClassicIntro(gid);
          return;
        }
        const metaCfg = GN_COACH_META[gid];
        const cfg = GN_COACH_STEPS[gid];
        const layer = document.getElementById('gn-coach-layer');
        if (!metaCfg || !cfg || !layer || activeView !== metaCfg.view) return;

        gnCoachHideGhost();
        // Always close Pause & any blocking overlays so the live game arena is 100% unobstructed behind the spotlight
        document.getElementById('overlay-pause')?.classList.add('hidden');
        document.querySelectorAll('.overlay:not(.hidden)').forEach((ov) => ov.classList.add('hidden'));
        // Suppress legacy static intro overlay if it popped up
        if (metaCfg.oldIntro) {
          const oldOv = document.getElementById(metaCfg.oldIntro);
          if (oldOv) oldOv.classList.add('hidden');
        }
        gnCoachPauseGame(metaCfg.view);
        if (typeof _gnTriggerActiveResize === 'function') {
          try { _gnTriggerActiveResize(metaCfg.view); } catch (_) {}
        }

        if (_gnCoach.closeTimer) { clearTimeout(_gnCoach.closeTimer); _gnCoach.closeTimer = 0; }
        _gnCoach.open = true;
        _gnCoach.gid = gid;
        const startStep = Number.isFinite(Number(opts.resumeStep)) ? Number(opts.resumeStep) : 0;
        _gnCoach.step = Math.max(0, Math.min(cfg.steps.length - 1, startStep));
        _gnCoach.fromPause = Boolean(opts.fromPause);

        if (gid === 'bebek' && typeof window.bbPrepareCoachShowcase === 'function') {
          window.bbPrepareCoachShowcase(true);
        }
        if (gid === 'gimbot' && typeof window.gmPrepareCoachShowcase === 'function') {
          window.gmPrepareCoachShowcase(true);
        }
        if (gid === 'buaya' && typeof window.byPrepareCoachShowcase === 'function') {
          window.byPrepareCoachShowcase(true);
        }
        if (gid === 'hub') {
          const hs = document.querySelector('#view-hub .hub-scroll');
          if (hs) hs.scrollTop = 0;
          try { window.scrollTo(0, 0); } catch (_) {}
        }
        layer.classList.remove('hidden');
        gnCoachRenderStep(false);
        void layer.offsetWidth;
        layer.classList.add('is-open');
        gnCoachStartDemoLoop();
        try { sound.unlock(); kuraPlaySfx('kachi'); } catch (_) {}
        const syncPos = () => { if (_gnCoach.open && _gnCoach.gid === gid) gnCoachRenderStep(false); };
        requestAnimationFrame(syncPos);
        setTimeout(() => {
          if (_gnCoach.open && _gnCoach.gid === gid) {
            gnCoachRenderStep(false);
            const curStep = cfg.steps[_gnCoach.step] || cfg.steps[0];
            const b = gnCoachResolveBox(gid, curStep);
            gnCoachFxBurst(b.cx, b.cy, false);
          }
        }, 160);
      }

      function gnCoachClose(opts = {}) {
        const layer = document.getElementById('gn-coach-layer');
        if (!layer) return;
        const gid = _gnCoach.gid;
        const metaCfg = gid ? GN_COACH_META[gid] : null;
        const wasOpen = _gnCoach.open;
        _gnCoach.open = false;

        if (_gnCoach.closeTimer) { clearTimeout(_gnCoach.closeTimer); _gnCoach.closeTimer = 0; }
        layer.classList.remove('is-open');

        const finishHide = () => {
          _gnCoach.closeTimer = 0;
          if (!layer.classList.contains('is-open')) layer.classList.add('hidden');
        };
        if (opts.instant) finishHide();
        else _gnCoach.closeTimer = setTimeout(finishHide, 250);

        if (wasOpen && gid) {
          if (gid === 'bebek' && typeof window.bbPrepareCoachShowcase === 'function') {
            window.bbPrepareCoachShowcase(false);
          }
          if (gid === 'gimbot' && typeof window.gmPrepareCoachShowcase === 'function') {
            window.gmPrepareCoachShowcase(false);
          }
          if (gid === 'sos' && typeof window.soPrepareCoachShowcase === 'function') {
            window.soPrepareCoachShowcase(false);
          }
          if (gid === 'buaya' && typeof window.byPrepareCoachShowcase === 'function') {
            window.byPrepareCoachShowcase(false);
          }
          gnCoachMarkSeen(gid);
          if (!opts.keepPaused && metaCfg && activeView === metaCfg.view && gid !== 'hub') {
            gnCoachResumeGame(metaCfg.view);
            if (opts.celebrate) {
              const b = gnCoachResolveBox(gid, GN_COACH_STEPS[gid].steps[0]);
              gnCoachFxBurst(b.cx, b.cy, true);
              try { kuraPlaySfx('don'); } catch (_) {}
              if (!opts.skipGhost) setTimeout(() => { if (activeView === metaCfg.view) gnCoachShowGhost(gid); }, 260);
            }
          }
        }
      }

      function gnCoachMaybeStart(gid) {
        if (!gid || gnCoachHasSeen(gid)) return false;
        const metaCfg = GN_COACH_META[gid];
        if (!metaCfg) return false;
        if (_gnCoach.enterTimer) { clearTimeout(_gnCoach.enterTimer); _gnCoach.enterTimer = 0; }
        if (GN_CLASSIC_INTRO_GAMES.has(gid)) {
          return gnCoachOpenClassicIntro(gid);
        }
        if (metaCfg.oldIntro) {
          const oldOv = document.getElementById(metaCfg.oldIntro);
          if (oldOv) oldOv.classList.add('hidden');
        }
        // Freeze gameplay & timer immediately on frame 0 (before a single tick elapses)
        gnCoachPauseGame(metaCfg.view);
        _gnCoach.pendingGid = gid;
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            if (_gnCoach.pendingGid === gid) _gnCoach.pendingGid = null;
            if (activeView !== metaCfg.view || gnCoachHasSeen(gid) || _gnCoach.open) return;
            const pOv = document.getElementById('overlay-pause');
            if (pOv && !pOv.classList.contains('hidden')) return;
            gnCoachOpen(gid, { fromFirstPlay: true });
          });
        });
        return true;
      }
      function gnCoachOnViewEnter(viewName) {
        const gid = GN_COACH_VIEW_TO_ID[viewName];
        // Tutorial is strictly IN-GAME ONLY: entering Hub, Menu, Levels, or Settings immediately dismisses everything
        if (!gid) {
          gnCoachForceDismiss({ keepPaused: true });
          return;
        }
        if (_gnCoach.enterTimer) { clearTimeout(_gnCoach.enterTimer); _gnCoach.enterTimer = 0; }
        _gnCoach.pendingGid = null;
        gnCoachHideGhost();
        if (_gnCoach.suspended && _gnCoach.suspended.view !== viewName) gnCoachClearSuspended(true);
        if (_gnCoach.suspendedClassic && _gnCoach.suspendedClassic.view !== viewName) gnCoachClearSuspended(true);
        if (_gnCoach.open && _gnCoach.gid !== gid) gnCoachForceDismiss({ keepPaused: true });
        if (gid === 'hub' || gnCoachHasSeen(gid)) return;

        // Safety net in case any game enters view without calling gnCoachMaybeStart()
        _gnCoach.enterTimer = setTimeout(() => {
          _gnCoach.enterTimer = 0;
          if (activeView !== viewName || gnCoachHasSeen(gid) || _gnCoach.open || _gnCoach.pendingGid === gid) return;
          const pOv = document.getElementById('overlay-pause');
          if (pOv && !pOv.classList.contains('hidden')) return;
          gnCoachOpen(gid, { fromFirstPlay: true });
        }, 120);
      }

      window._gnCoach = _gnCoach;
      window.gnCoachMaybeStart = gnCoachMaybeStart;
      window.gnCoachOpen = gnCoachOpen;
      window.gnCoachClose = gnCoachClose;
      window.gnCoachRenderStep = gnCoachRenderStep;
      window.gnCoachOnViewEnter = gnCoachOnViewEnter;
      window.gnCoachSuspendForPause = gnCoachSuspendForPause;
      window.gnCoachResumeSuspended = gnCoachResumeSuspended;
      window.gnCoachClearSuspended = gnCoachClearSuspended;
      window.gnCoachForceDismiss = gnCoachForceDismiss;

      (function bindGnCoachControls() {
        document.getElementById('btn-gn-coach-skip')?.addEventListener('click', () => {
          sound.unlock(); kuraPlaySfx('tick');
          gnCoachClose({ celebrate: false, skipGhost: true });
        });
        document.getElementById('btn-gn-coach-prev')?.addEventListener('click', () => {
          sound.unlock(); kuraPlaySfx('tick');
          if (_gnCoach.step > 0) { _gnCoach.step -= 1; gnCoachRenderStep(true); }
        });
        document.getElementById('btn-gn-coach-next')?.addEventListener('click', () => {
          sound.unlock();
          const cfg = _gnCoach.gid ? GN_COACH_STEPS[_gnCoach.gid] : null;
          if (!cfg) return;
          if (_gnCoach.step < cfg.steps.length - 1) {
            kuraPlaySfx('kachi');
            _gnCoach.step += 1;
            gnCoachRenderStep(true);
          } else {
            gnCoachClose({ celebrate: true });
          }
        });
        document.getElementById('btn-gn-coach-extra')?.addEventListener('click', () => {
          sound.unlock(); kuraPlaySfx('kachi');
          if (_gnCoach.gid === 'remi') {
            gnCoachClose({ instant: true, keepPaused: true });
            if (typeof rmRenderTutorialStep === 'function') rmRenderTutorialStep(0);
            const ov = document.getElementById('overlay-rm-intro');
            if (ov) ov.classList.remove('hidden');
          }
        });
        document.getElementById('btn-pause-howto')?.addEventListener('click', () => {
          sound.unlock(); kuraPlaySfx('kachi');
          const gid = GN_COACH_VIEW_TO_ID[activeView];
          gnCoachClearSuspended(false);
          document.getElementById('overlay-pause')?.classList.add('hidden');
          if (gid) gnCoachOpen(gid, { fromPause: true, resumeStep: 0 });
        });
        [
          ['btn-km-intro-ok', 'karambol'],
          ['btn-ct-intro-ok', 'catur'],
          ['btn-dm-intro-ok', 'domino'],
          ['btn-rm-intro-ok', 'remi'],
          ['btn-bt-intro-ok', 'botol'],
          ['btn-tt-intro-ok', 'tutup'],
          ['btn-ly-intro-ok', 'layangan'],
          ['btn-intro-ok', 'kelereng']
        ].forEach(([btnId, gid]) => {
          const b = document.getElementById(btnId);
          if (!b) return;
          b.addEventListener('click', () => {
            sound.unlock();
            sound.playUiTap();
            gnCoachMarkSeen(gid);
            const m = GN_COACH_META[gid];
            if (m && m.oldIntro) {
              const ov = document.getElementById(m.oldIntro);
              if (ov) ov.classList.add('hidden');
            }
            if (m && activeView === m.view) gnCoachResumeGame(m.view);
          });
        });
        const resyncCoach = () => { if (_gnCoach.open) gnCoachRenderStep(false); };
        window.addEventListener('resize', resyncCoach, { passive: true });
        window.addEventListener('orientationchange', () => setTimeout(resyncCoach, 120), { passive: true });
        if (window.visualViewport) window.visualViewport.addEventListener('resize', resyncCoach, { passive: true });
      })();


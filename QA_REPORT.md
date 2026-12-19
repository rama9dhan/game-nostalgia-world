# Prototype v0.1 test report

**48/48 scripted launch → solo action → return checks passed in one production-preview run.** This is integration coverage for 24 games through two entry paths. Level completion, every feature and real-device performance are outside that count.

Environment used Debian Linux, Node 24.22.3, Chromium 156.0.8078.79 headless via playwright-core, WebGL 2 on ANGLE SwiftShader and two virtual CPU cores. No iOS hardware, real Android phone, physical tablet, Safari, Firefox or discrete GPU was tested. Source baseline in a temporary extraction passed npm ci, build, 23 unit/integrity tests and 11 browser tests. Its browser harness mocks the statistics service. See [log](evidence/baseline.txt).

## Per-game evidence

[Session records](evidence/flows.json) include lobby, playing view, lazy module list, action, tutorial visibility and return. All Quick Play checks returned to the existing catalog. All world checks restored X/Z, facing and area with a live joystick after removing the only frame. World tests used the in-product map's instant travel option then E at a validated physical point. The game UI still had to start the real round. No direct start API, forced scores, or fabricated engine state. See [integration audit](LEGACY_INTEGRATION.md) for the full mapping.

| Game | Quick Play | Physical point | Input accepted by engine | Restored X, Z | Other checks |
|---|---|---|---|---|---|
<!-- rows -->
| Balap Karung | Pass | Lapangan · Pass | charge and release hop | 3.75, 16.75 | guide skipped, shop, 2P picker |
| Kelereng | Pass | Lapangan · Pass | pull and release marble | -2.75, 14.5 | guide skipped, shop, 2P picker |
| Gimbot | Pass | Rumahku · Pass | move block left | 1.75, 0.5 | guide skipped, shop |
| Kartu Domino | Pass | Pos Ronda · Pass | select legal tile and tap again | -15.25, 1.25 | guide skipped, shop |
| Ular Tangga | Pass | SD Tunas Jaya · Pass | roll die | -10.75, 14.25 | guide skipped |
| Pukul Binatang | Pass | Pusat Hiburan · Pass | swing mallet | 12.25, 27.25 | guide skipped |
| Mancing Botol | Pass | Pasar Malam · Pass | move fishing line | -4.25, 27.25 | guide skipped |
| Adu Layangan | Pass | Lapangan · Pass | steer kite | 2.75, 12.5 | guide skipped |
| SOS Buku Tulis | Pass | SD Tunas Jaya · Pass | write first cell | -16.75, 14.25 | guide skipped, shop |
| Billiard | Pass | Pusat Hiburan · Pass | aim and shoot cue | 17.75, 27.25 | guide skipped |
| Tembak Bebek | Pass | Pusat Hiburan · Pass | shoot and aim | 10.25, 27.25 | guide skipped, shop |
| Gear Crash | Pass | Toko Mainan · Pass | steer vehicle | 15.75, 14.5 | guide skipped, shop |
| Lempar Ping Pong | Pass | Pasar Malam · Pass | swipe ping pong ball | 4.75, 27.25 | guide skipped |
| Gasing Modern | Pass | Toko Mainan · Pass | drag top | 11.75, 14.5 | guide skipped |
| Gelang Air | Pass | Rumahku · Pass | left water jet | -1.75, 0.5 | guide skipped, shop |
| Catur | Pass | Pos Ronda · Pass | select white piece with legal moves | -17.75, 1.25 | guide skipped |
| Karambol | Pass | Pos Ronda · Pass | aim and release striker | -10.25, 1.25 | guide skipped, shop |
| Gasing Tradisional | Pass | Lapangan · Pass | drag and release top | 0.25, 15.25 | guide skipped |
| Lempar Kaleng | Pass | Pasar Malam · Pass | swipe ball | 1.75, 27.25 | guide skipped |
| Tutup Lingkaran | Pass | SD Tunas Jaya · Pass | aim disc | -13.75, 14.5 | guide skipped |
| Lempar Gelang | Pass | Pasar Malam · Pass | swipe ring | -1.75, 27.25 | guide skipped |
| Kartu Remi | Pass | Pos Ronda · Pass | draw card | -12.5, 1.5 | guide skipped |
| Congklak | Pass | Warung Bu Sari · Pass | sow seeds | 11.5, 1.5 | guide skipped, shop |
| Air Hockey | Pass | Pusat Hiburan · Pass | move striker | 14.75, 27.25 | guide skipped |
<!-- end -->

The 48 checks invoke DOM clicks for menus, skip the original coach overlay when shown, then dispatch game-specific pointer or keyboard events and read back engine state. For drag mechanics the harness verifies accepted grab, aim or control state, moves and releases the pointer. It does not infer a hit, legal landing, scoring shot or win. Chess piece selection was checked at 1080×720. The world viewport began at 640×420 and was enlarged for chess. The final sweep used STILL=1 to avoid GPU queues on this software host. World frames were drawn at arrival and resume, with continuous world RAF suppressed between actions. Original game frames ran normally. Separate navigation, performance and touch tests ran with real continuous animation. The final catalog layout change was followed by seven-size hit tests and an original Balap Karung launch, 2P picker and native lobby-back check. The full 48 run predates that CSS adjustment.

Other checks column means that lobby shop contents were opened, the multiplayer picker was reached or the guide was detected and skipped. For every row, full tutorial completion, unlocking or persisting every skin, daily and endless rounds, all difficulty settings, full multiplayer play, audio fidelity and every end-of-round replay path remain unverified in World. Omitted features in that column were not separately exercised. Original tests count only as source baseline.

## Interaction, layout and lifecycle

- [Checks](evidence/checks.json) covered malformed storage, English UI and legacy synchronization, 18-second timeout and retry with a deliberately empty frame, history.back, double launch, phone round, Escape pause and resume, touch movement, simultaneous touch and touchCancel, landscape resize, Shift plus up, blur, Continue after reload, map walk to the home toy, Quick Play from the world, reset cancellation and confirmation, and preservation of a sentinel legacy key. This was a programmatic history traversal. A separate Playwright goBack wait for a load event timed out on same-document navigation.
- [Walking](evidence/walk.json) covered Dika's invitation and cancel, keyboard follow and fallback from a save inside the house. [CPU route checks](evidence/routes.txt) tested all 24 points from home, all 576 ordered activity pairs on the collision grid, a door wall, a table, a drain and bounds. This is not 576 real-time walks. All-direction analog precision, extreme edge slides and every occlusion case need further manual review.
- [Catalog measurements](evidence/catalog.json) checked title/menu layouts separately from card bounds. For each viewport, 24 loaded thumbnails were scrolled into view. The center of each card hit its own control and its title fit. Sizes were 390×844, 360×800, 844×390, 768×1024, 1024×768, 1280×800 and 1920×1080. Only a subset of actual legacy rounds were exercised in phone layouts.
- [Ten consecutive lobby/shop cycles](evidence/resources.json) returned to one document, one frame and 38 listeners each time after explicit GC. Heap went from 2,545,048 to 2,637,708 bytes. DOM nodes grew from 342 to 351. Small retained-node growth deserves longer profiling. No persistent child frame observed. Timer, audio-node and GPU leak counts were not captured. The main 48-run log contained no logged external or API requests, HTTP errors or page exceptions. This is not a network security audit.
- Early harness failures included three closure-private identifiers and incorrect chess hit coordinates. Fixed the harness to use public state and the visible board. An in-place rebuild briefly caused a 404 for isolate.js during an early Gasing run. Added a bootstrap check, reran the game and kept the preview stable for the final sweep. A failing reset check exposed a pagehide save after deletion. Fixed and retested. Visual inspection caught overlapping catalog rows undetected by DOM counts. Fixed intrinsic sizing and added hit tests.

## Performance

Production build succeeds. Vite warns about the lazy world chunk exceeding its 500 kB threshold. The shell JS is about 12 kB gzipped and the world chunk about 135 kB gzipped. See [build](evidence/build.txt). The illustration is approximately 3.2 MiB. Static distribution is about 25 MiB including the entire game library.

- [Low preset](evidence/low.json), 960×630 software WebGL, 30 warmed stationary frames. Average 102 ms per frame, **9.8 FPS**. About 4.1 s to visible controls including first render setup. 28 live draw calls, 21,888 live triangles, 262,106 triangles in the last static pass, 101 tracked geometries, 7 textures and ~40.8 MB reported JS heap. The software cache trades initial draw and memory for lower cost between scenery changes.
- [Before](evidence/before.json) and [after](evidence/performance.json) are short, contended medium-quality diagnostics on the same virtual machine. Visible triangles dropped from 230,450 to 21,888 per cached frame. Do not treat these as a controlled speed comparison. Cache rebuilds, context restoration, larger screens, turns through overlapping structures and startup can cost much more. 30/60 FPS targets were not demonstrated. Physical-device GPU performance, thermal behavior, total process and VRAM budgets remain unmeasured.

## Reproduction

Use a fresh origin at http://127.0.0.1:4173/ with npm run build followed by npm run preview -- --host 127.0.0.1. Keep it running without rebuilding. Set CHROMIUM_PATH to the Chromium executable if needed. Run from the source directory in another terminal.

```sh
node tests/routes.mjs
npm test
node tests/checks.mjs
node tests/walk.mjs
node tests/features.mjs
node tests/catalog.mjs
node tests/see.mjs
node tests/views.mjs
node tests/perf.mjs
node tools/report.mjs
```

For the software-host sweep use `STILL=1 npm test`. The default leaves animation running. Tests update evidence. The report helper regenerates tables from a complete run. For targeted diagnosis, for example, use `OUT=subset MODE=world node tests/flows.mjs catur`. Run test scripts only against a local isolated preview.

## Device checklist

1. On actual Android Chrome and iPhone Safari, check initial title crop, OS safe areas, browser bars, pinch/scroll prevention only on game surfaces, keyboard search and rotated catalogs. Try a tablet split view.
2. Test two thumbs, dragging outside the stick, quick repeated taps, browser Back, lock/unlock, audio interruptions and orientation during instructions, match, pause and return.
3. Walk every route, slide along fences and corners and inspect residents, activity labels and roof cutaways. Test all skin previews, all local player counts, daily and endless modes, wins and retries.
4. Log sustained frame time, heap, battery and thermal behavior for at least 20 minutes. Compare presets, simulate slow/offline asset failures and lost contexts. Repeat reset with denied storage. Check no cross-origin traffic and no sound left after exiting.

[Title](evidence/title.jpg) · [Phone](evidence/phone.jpg) · [Street](evidence/street.jpg) · [Warung](evidence/warung.jpg) · [Field](evidence/field.jpg) · [School](evidence/school.jpg) · [Watch post](evidence/post.jpg) · [Toy store](evidence/toys.jpg) · [Fair](evidence/fair.jpg) · [Arcade](evidence/club.jpg) · [Dialogue](evidence/dika.jpg) · [Catalog](evidence/quick1280.jpg) · [Phone round](evidence/round-phone.jpg) · [Return](evidence/return.jpg)

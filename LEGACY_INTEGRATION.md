## Remaster update

The parent may prefetch shared same-origin files and the likely next module on catalogue focus or approach, respecting Save-Data. The isolation prelude preloads the selected script. When a world entry ID exists, core.js narrows hidden hub artwork and card construction to that entry. bridge.js skips the splash-to-hub transition before invoking the original selected card. The parent still lists every game. All files under legacy/js/games keep their existing logic. The historical notes below describe the original integration.

# Game Nostalgia v242 integration audit

The supplied archive has 374 entries, 24 game modules, a roughly 993 KiB core and a 285 KiB HTML entry point. v241's reported entry count does not apply. The package includes npm build, test, test:integrity and test:browser. Baseline results are in evidence/baseline.txt. Original build and Redis/API deployment files remain outside this project.

The original HTML contains the canvases, overlays, controls, level screens and menu markup. core.js holds HUB_GAMES, EN_TITLES, GN_DEPS, showView, settings, localization, mode routing, meta, Web Audio, shared frame updates and delayed resize logic. gnEnsureGame resolves dependencies before injection and checks _gnIsGameReady. The seven V14 engines require a populated V14_ENGINES entry. Classic engines export globals and signal readiness. Kelereng maps to levels then game. The embedded Gear Crash block in the original core matched the separate module byte for byte. Only the separate module remains here. The 24 files in public/legacy/js/games match the input modules byte for byte.

The original PVP_GAME_IDS filter lists 13 games. There are actually 14 lobbies with local multiplayer controls, including the separate Balap Karung picker. The new filter includes it. Billiard and Catur use their v242 hub titles. Game names in English come from EN_TITLES.

## Matrix

- LDE means level, daily and endless controls in the source. Every game has solo. Player counts indicate extra local options.
- Card runs the original solo polaroid handler, including current game and active chapter setup. Pressing MAIN delegates to the underlying continue button. The controller, guide, difficulty, visual themes, skins, shop and original playing rules remain under legacy ownership.
- H means return by original hub navigation or the parent exit button, then destroy the frame. S means scoped v242 storage, original sound with world gains and frame teardown. F means one same-origin iframe per session for either entry path.
- Status covers a solo action and return, not a certification of every listed mode. See QA_REPORT.md for feature coverage.

| ID | Menu → view | Dependencies | Modes and examples | Init | Exit | Storage/audio | Adapter | Paths |
|---|---|---|---|---|---|---|---|---|
<!-- rows -->
| karung | karungMenu → karung | — | LDE, 2P, sacks and costumes | card → classic | H | S | F | 2/2 |
| kelereng | levels → game | — | LDE, 2P, shooter | card → classic | H | S | F | 2/2 |
| gimbot | gimbotMenu → gimbot | — | LDE, solo, skins | card → V14 | H | S | F | 2/2 |
| domino | dominoMenu → domino | remi | LDE, 2–4P, skins | card → classic | H | S | F | 2/2 |
| ulartangga | ulartanggaMenu → ulartangga | sos | LDE, 2–4P, skins | card → V14 | H | S | F | 2/2 |
| buaya | buayaMenu → buaya | — | LDE, solo, mallet | card → classic | H | S | F | 2/2 |
| botol | botolMenu → botol | kaleng, air | LDE, solo, rod | card → classic | H | S | F | 2/2 |
| layangan | layanganMenu → layangan | — | LDE, solo, kite | card → classic | H | S | F | 2/2 |
| sos | sosMenu → sos | — | LDE, 2P, skins | card → V14 | H | S | F | 2/2 |
| billiard | billiardMenu → billiard | karambol | LDE, 2P, skins | card → V14 | H | S | F | 2/2 |
| bebek | bebekMenu → bebek | — | LDE, solo, gun | card → classic | H | S | F | 2/2 |
| gearclash | gearclashMenu → gearclash | — | LDE, 2P, skins | card → V14 | H | S | F | 2/2 |
| wadah | wadahMenu → wadah | kaleng | LDE, solo, ball | card → classic | H | S | F | 2/2 |
| beyblade | beybladeMenu → beyblade | — | LDE, 2P, skins | card → V14 | H | S | F | 2/2 |
| air | airMenu → air | — | LDE, solo, case | card → classic | H | S | F | 2/2 |
| catur | caturMenu → catur | — | LDE, 2P, skins | card → V14 | H | S | F | 2/2 |
| karambol | karambolMenu → karambol | — | LDE, 2–4P, striker | card → classic | H | S | F | 2/2 |
| gasing | gasingMenu → gasing | kelereng | LDE, 2P, top | card → classic | H | S | F | 2/2 |
| kaleng | kalengMenu → kaleng | — | LDE, solo, ball | card → classic | H | S | F | 2/2 |
| tutup | tutupMenu → tutup | — | LDE, solo, disc | card → classic | H | S | F | 2/2 |
| gelang | gelangMenu → gelang | kaleng, air | LDE, solo, ring | card → classic | H | S | F | 2/2 |
| remi | remiMenu → remi | — | LDE, 2–4P, skins | card → classic | H | S | F | 2/2 |
| congklak | congklakMenu → congklak | — | LDE, 2P, seeds | card → classic | H | S | F | 2/2 |
| hockey | hockeyMenu → hockey | — | LDE, 2P, theme | card → classic | H | S | F | 2/2 |
<!-- end -->

## Adaptations

Vendored index.html, css, js, vendor, aura-clash-ui, required icons and assets. Absolute asset paths resolve below /legacy. The parent uses only the cover paths before launch. Original code can still eagerly decode other artwork within the frame. Scripts are demand-loaded. The parent does not attach legacy key, focus, audio or resize handlers. The adapter validates control messages and monitors the original hub class. Frame removal is the cleanup mechanism for the original timers, document handlers, RAF loop, vibration calls, audio and canvas contexts.

The isolation prelude seeds the selected language, suppresses the unrelated hub name prompt and enforces all games available. Browser storage reads and writes in the snapshot were redirected to scoped adapters. The original settings, coach history, stars, levels, skins and game-specific preferences persist independently. No shared progression or server results. A legacy language change applies inside the frame. The shell supplies its language again on next launch. The frame retains its own mute and volume controls.

No API routes, stats sync, analytics bootstrap, social/support UI, donations, production feedback credentials, install prompt, offline warm-up, worker registration, hosted manifest or cache recovery script. The CSP restricts active content and connections. Hub-only services such as capsule collecting, global progress import/export, external share, rankings and the production wallet are outside this integration. Original copy and unreachable link constants can remain in core. Never host the build alongside the production PWA. Future offline support should use a dedicated origin, versioned cache and opt-in manifest.

For a future snapshot compare the 24 module checksums and loader table, regenerate catalog metadata, reapply isolation and test the generated site before replacing this directory. Prefer a versioned shared package with a maintained launch API and provider interfaces for storage, optional services and audio.

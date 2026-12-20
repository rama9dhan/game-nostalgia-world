# Runtime and ownership

The shell uses JavaScript ES modules, Vite and Three.js. A padded axis-aligned footprint and deterministic grid routing keep collision tests small. One continuous neighborhood avoids door loads. The perspective camera has four distance, pitch, target-height and FOV presets, with a ray against static blockers that shortens the camera arm. Drag and pinch change viewing angles and distance. Third Person and Close Follow track direction on automatic routes. Manual input is camera-relative so strafing never rotates the player in circles. Movement rotates screen vectors through the same azimuth, normalizes diagonals and integrates with an 85 ms time cap and substeps of at most 16 ms. Motion and turn smoothing are exponential. On slow hardware that cap deliberately loses wall time.

```
index.html
  src/main.js     screen stack, history, lifecycle, versioned save
    menu.js       title, settings, search & filters
    labels.js     UI dictionary and cast
    audio.js      one gesture-activated context, gain bus, note scheduler
    registry.js   catalog.js + zone coordinates, lobbies, playable views
    world.js      lazy WebGL scene, camera, prompt, visibility, RAF
      motion.js   keyboard, pointer capture, collision cells, route search
      map.js      projected SVG lanes, pins, player marker and route traces
      wardrobe.js sanitized outfit choices and custom colours
      pose.js     distance-driven foot paths, two-link leg solver, arm and gesture curves
      companions.js bicycle, pedals, basket, cat, carry and release transforms
      actor.js    contour meshes and articulated torso, elbow, knee, ankle, eye and head movement
      sculpt.js   curved locks, facial contours, skin tones and expression details
      camera.js   orbit, zoom, cutscene, NPC portrait and HUD controls
      sawah.js    bunds, irrigation, instanced crops, three map landmarks
      evening.js  sun, sky, fog and transition to market lighting
      art.js      shape cache, sign textures, static geometry batching
      land.js     seeded painted ground, trees, fences and cables
      places.js   facades, furniture and all activity objects
      details.js  secondary props and butterflies
      renderer.js hardware pass or software color and depth cache
    launcher.js   one pending or active frame
      public/legacy/isolate.js + index.html + bridge.js + v242
```

## Session contract

A direct module port would put shared names, DOM IDs, document listeners, CSS, audio, RAF, and loader side effects on the shell. A full page navigation unloads the scene and loses catalog scroll. A disposable, trusted same-origin frame keeps the original classic scripts intact and keeps the shell in memory. This separates lifecycle and storage. It is not a security boundary for untrusted code.

The initiating screen and overlay DOM stay mounted. Save the exact position, stop the world frame request and audio scheduler, suspend the world context and clear keyboard and joystick state. Idle is a null session. Launching allocates one frame, a random session token and an 18-second deadline. Dataset fields are sid, id, menu and serialized options. The bridge skips the splash and duplicate hub transition, resolves modules and invokes the original hub card. Ready means the requested menu and engine are available. The player still starts the round. Frame messages carry {type, id, sid}. Only ready and error during launch and exit during active play are recognized. Check Window identity, document origin, ID, token and phase. Runtime fetch or interpreter failures can also reach the timeout. Retry creates a new session. The parent back bar works during loading and errors. On exit, destroy the iframe and clear the timer. Restore window focus and synchronize the suspended screen. Menu navigation to the original hub triggers an exit. There is no award protocol.

World keys only act with an enabled input manager. The bridge handles its own Esc and pause. Visibility changes interrupt sound and motion. On context restoration a redraw is requested. Refresh while playing returns to the title with the last safe world state. Local save key gnw:world:1 holds schema version, position, zone, yaw, optional cameraYaw and gear state, options including avatar, visited IDs and recently opened lobbies. Zone labels recalculate from coordinates. Unknown versions and invalid saves fall back safely. A storage exception permits transient play. A reset guard prevents pagehide from restoring deleted data. The isolated storage adapter only enumerates gnw:242: keys and uses a session-memory fallback on write failure. Separate values for future inventory or verified achievements should be migrated explicitly. No currency or victory is inferred from a launch.

## Art and cost

Units are approximately metres. Y points up, +Z is the facade's outward direction. Feet sit at local origin. Bake rigid geometry with vertex colors per movable part or static group. Reuse shape templates and instance repeated foliage, batch large strips into cells and vary rice detail by distance. Contact shadows are transparent decals. Medium and High use a static directional shadow atlas. Low skips it. The ground is a seeded 2048² canvas with mipmaps. Districts and characters are built once on first explore. All geometry is resident until document unload. Hiding a world does not construct a second world. The renderer caps device ratio and framebuffer area. On recognized software rasterizers the perspective pass reuses a color and depth buffer only while the camera remains still. The live characters depth-test against that buffer. Moving, zooming or restoring the world rebuilds the layer. This costs video memory and can stutter. Butterflies and water glints update at refresh boundaries on this path. Hardware WebGL draws the live scene. Use ?stats to inspect window.worldStats, including the last 90 frame intervals, location, renderer counters and queue length.

## Story and materials

The wardrobe and the meshes in actor.js are original procedural models. Parent joints are baked from distal to proximal so a parent merge never captures a moving child. The active avatar and a staged actor in the optional three-shot memory have separate transforms. NPC portraits use the live NPC with the input manager disabled. The story never writes the player transform.

A single sRGB atlas adds variation to Lambert surfaces via a per-triangle tile attribute and UVs. The terrain layers a seeded ground plan and a repeated fine texture. Medium and high quality use a cached directional shadow pass, reduced to 1024 on touch devices. Shadow decals remain on low. The wet-road shader approximates the lamps, with no mirrored scene render. The market fade uses world Z, with a temporary lighting override during the story.

## World interactions

Bicycle and pet positions are in the same versioned save as the player. Their rigs are dynamic actors and do not add immovable obstacles. Mounting and carrying use the same contextual target selection as a conversation. A dismount tests nearby free cells. Combined mode places the pet in the basket. The physics footprint remains the player footprint. There is no bicycle physics engine.

The SVG uses 10 units per world metre, with an origin offset of 23,8. Position, camera heading, gear, district icons and route geometry use the gameplay state. Roads, bridge widths and fields are drawn schematically. Keep them aligned with sawah.js and land.js when editing the layout. Routes and actual movement share the same collision grid.

## Extending

1. Integrate a new snapshot under legacy and verify the new card, loader, route alias, tutorial and dependencies. Add one record to catalog.js and the relative activity position in registry.js. Add its physical prop in places.js. Adjust the 24-count guards, check IDs with tools/check.mjs and add a state assertion in tests/actions.mjs. Both entry paths use the same game object.
2. Zones store ID, two names, world origin and local spots. Add the corresponding building, backdrop, collisions and sign, then add the zone to the map order in main.js. Verify the intended approaches with tests/routes.mjs. For an NPC add a bilingual record with an existing game ID and costume index in labels.js. NPCs currently invite players into one game. To add doors, extend the target dispatch with a destination, return transform and collision-safe approach.
3. For GLB replacements keep the actor(scene, look) contract exposing root, greet() and animate(time, dt, speed, yaw). Use metre scale and foot pivot. Use sRGB for painted color, linear for data. For a skinned character use a Three AnimationMixer with Idle, Walk, Run and Greet clips blended by locomotion speed. Keep collision proxies independent from mesh outlines. Put external models, licensing and texture budgets into an asset manifest when the first external model is introduced.

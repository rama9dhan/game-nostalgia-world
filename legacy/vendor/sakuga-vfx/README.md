# Sakuga VFX (vendored)

Source: https://github.com/finktheartist/sakuga-vfx (MIT, (c) Justin Finkelman / finktheartist). See LICENSE.

- `core.js`: the shared v2 core. This is what the game loads (lazily, see `kuraEnsureV2()` in `js/kura.js`).
  Local patch: honours `window.__kuraCalm` (set when the chosen component theme is not Sakuga) and keeps the game's `--sk-dim`.
- `<name>/<name>.js`: the 30 drop-in custom elements (`<sakuga-dialog>`, `<sakuga-segmented>`, ...), unmodified upstream files, each with its own copy of the core. They are NOT loaded by the game; they are here to use or to read the effect recipes.

/* Game Nostalgia embed shim for Capsule Club components (Capsule Club UI (c) 2026 Justin Fink, MIT).
 * Loaded in <head> of each forked component. Query params:
 *   lang=id|en  translate status text (default id)
 *   bg=clear    transparent page so the game's theme shows through
 * Hides demo-only controls, and tells the parent window when the scene is ready.
 */
(function () {
  'use strict';
  var qs = new URLSearchParams(location.search);
  var lang = qs.get('lang') === 'en' ? 'en' : 'id';

  // Theme palette from the game: pal=ff9bc8:aabbcc,3d2470:112233,...
  var PAL = {};
  (qs.get('pal') || '').split(',').forEach(function (pair) {
    var kv = pair.split(':');
    if (kv.length === 2 && /^[0-9a-f]{6}$/i.test(kv[0]) && /^#?[0-9a-f]{6}$/i.test(kv[1])) PAL[kv[0].toLowerCase()] = '#' + kv[1].replace('#', '').toLowerCase();
  });
  // Master volume from the game's settings (vol=0..1): every AudioContext routes through one gain node.
  (function () {
    var vol = parseFloat(qs.get('vol'));
    if (!(vol >= 0 && vol < 1)) return;
    var Orig = window.AudioContext || window.webkitAudioContext;
    if (!Orig) return;
    function GnAC(o) {
      var ctx = new Orig(o);
      try {
        var real = ctx.destination, m = ctx.createGain();
        m.gain.value = vol; m.connect(real);
        Object.defineProperty(ctx, 'destination', { get: function () { return m; } });
      } catch (_) {}
      return ctx;
    }
    GnAC.prototype = Orig.prototype;
    window.AudioContext = GnAC; window.webkitAudioContext = GnAC;
  })();

  window.GNC = function (hex) { return PAL[String(hex).replace('#', '').toLowerCase()] || hex; };

  var css = [
    '.controls,#hintText,.dock .hint,.coll-dock,#again,.closed-hint,#shuffleBtn,#soundBtn{display:none!important}',
    '.dock{gap:0!important}',
    qs.get('bg') === 'clear' ? 'html,body,.app{background:transparent!important}' : '',
    qs.get('pill') === '0' ? '.dock,#statusPill{display:none!important}' : '',
    ':root{--ink:' + GNC('#3d2470') + '!important;--pink:' + GNC('#ff9bc8') + '!important;--butter:' + GNC('#ffe27a') + '!important;--cream:' + GNC('#fff8ee') + '!important}',
    // Status pill stays on one line and inside the frame on narrow phones.
    '#statusPill{max-width:calc(100vw - 20px)!important;box-sizing:border-box;display:inline-flex!important;align-items:center;gap:7px;font-size:clamp(10px,3.1vw,13px)!important;padding-left:11px!important;padding-right:11px!important}',
    '#statusText{white-space:nowrap!important;overflow:hidden;text-overflow:ellipsis;min-width:0}',
    '.dock{left:0!important;right:0!important;padding:0 10px!important;box-sizing:border-box;align-items:center}'
  ].join('\n');
  var st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);

  var GACHA = qs.get('gacha') === '1';
  var ID_RULES = (GACHA ? [
    [/^(LOADING|PAUSED) · 0% · 0 \/ (\d+) CAPSULES/, 'TAP MESIN BUAT MULAI ★'],
    [/^PAUSED · (\d+)% · (\d+) \/ (\d+) CAPSULES/, 'BERHENTI · $1% · $2 / $3 KAPSUL'],
    [/^LOADING · (\d+)% · (\d+) \/ (\d+) CAPSULES/, 'MEMUTAR · $1% · $2 / $3 KAPSUL'],
    [/^100% COMPLETE · ALL (\d+) CAPSULES OPENED! ★$/, 'SELESAI · INI GAME PILIHANMU ★']
  ] : []).concat([
    [/^OFF · Tap or drag capsule$/, 'GESER SAKLAR BUAT BUKA KAPSUL ★'],
    [/^ON · (.+)$/, 'DAPAT · $1'],
    [/^LOADING · (\d+)% · (\d+) \/ (\d+) CAPSULES/, 'NYIAPIN · $1% · $2 / $3 KAPSUL'],
    [/^100% COMPLETE · ALL (\d+) CAPSULES OPENED! ★$/, '100% · SEMUA KAPSUL KEBUKA! ★'],
    [/^100% · POPPING ALL (\d+) CAPSULES…$/, '100% · BUKA $1 KAPSUL…'],
    [/^PULL BACK TO CHARGE · RELEASE TO LAUNCH ★$/, 'TARIK KENOP · LEPAS ★'],
    [/^LAUNCHING · (.+) THROUGH THE LOOP!$/, 'MELUNCUR · $1!'],
    [/^ALMOST! PULL PAST 20% TO CLEAR THE LOOP$/, 'HAMPIR! TARIK LEBIH JAUH LAGI'],
    [/^POPPING (.+)…$/, 'BUKA $1…'],
    [/^HOVER TO AIM CLAW · CLICK CAPSULE TO PICK ★$/, 'TAP KAPSUL YANG MAU DICAPIT ★'],
    [/^AIMING · (.+), CLICK TO GRAB!$/, 'BIDIK · $1, TAP LAGI BUAT CAPIT!'],
    [/^DROPPING CLAW · (.+)$/, 'CAPIT TURUN · $1'],
    [/^GRIPPING · (.+)$/, 'MENCENGKERAM · $1'],
    [/^HOISTING · (.+)$/, 'MENGANGKAT · $1'],
    [/^AIMING · (.+)$/, 'MEMBIDIK · $1'],
    [/^SELECTED · (.+)$/, 'DAPAT · $1'],
    [/^Choose Mascot$/, 'Pilih Game'],
    [/^NEW!$/, 'BARU!'],
    [/^Loading toys…$/, 'Lagi nyiapin kapsul…'],
    [/^Tap a star to pull from its rarity pool \((\d+) toys\)$/, 'Tap bintang buat narik kapsul ($1 game)'],
    [/^drag to spin$/, 'geser buat muter']
  ]);
  var EN_RULES = (GACHA ? [
    [/^(LOADING|PAUSED) · 0% · 0 \/ (\d+) CAPSULES/, 'TAP THE MACHINE TO START ★'],
    [/^LOADING · (\d+)% · (\d+) \/ (\d+) CAPSULES/, 'SPINNING · $1% · $2 / $3 CAPSULES'],
    [/^100% COMPLETE · ALL (\d+) CAPSULES OPENED! ★$/, 'DONE · HERE IS YOUR GAME ★']
  ] : []).concat([
    [/^OFF · Tap or drag capsule$/, 'SLIDE THE SWITCH TO OPEN A CAPSULE ★'],
    [/^ON · (.+)$/, 'GOT · $1'],
    [/^PULL BACK TO CHARGE · RELEASE TO LAUNCH ★$/, 'PULL BACK · RELEASE ★'],
    [/^HOVER TO AIM CLAW · CLICK CAPSULE TO PICK ★$/, 'TAP A CAPSULE TO GRAB ★'],
    [/^Choose Mascot$/, 'Choose a Game'],
    [/\((\d+) toys\)$/, '($1 games)']
  ]);
  var rules = lang === 'en' ? EN_RULES : ID_RULES;
  var WATCH = ['statusText', 'trigTitle', 'rTag', 'rNew', 'sub', 'hint'];

  function tr(el) {
    if (!el) return;
    var t = el.textContent;
    var out = t;
    for (var i = 0; i < rules.length; i++) out = out.replace(rules[i][0], rules[i][1]);
    if (out !== t) el.textContent = out;
  }

  function hook() {
    WATCH.forEach(function (id) {
      var el = document.getElementById(id);
      if (!el || el.__gnHooked) return;
      el.__gnHooked = true;
      tr(el);
      new MutationObserver(function () { tr(el); }).observe(el, { childList: true, characterData: true, subtree: true });
    });
  }

  function tell(type, extra) {
    try {
      if (window.parent && window.parent !== window) {
        var msg = { type: type };
        for (var k in (extra || {})) msg[k] = extra[k];
        window.parent.postMessage(msg, '*');
      }
    } catch (_) {}
  }

  document.addEventListener('DOMContentLoaded', function () {
    hook();
    var tries = 0;
    (function waitReady() {
      if (window.__ready) { tell('gn:ready'); return; }
      if (++tries < 400) setTimeout(waitReady, 100);
    })();
  });
  // Forward gacha foley events to parent window's unlocked Web Audio engine (bypasses iPadOS iframe audio mute!)
  window.gnEmitSfx = function (kind, a, b) {
    tell('gn:sfx', { kind: kind, a: a, b: b });
  };

  // A touch inside the frame starts a paid interaction; the parent locks further pulls.
  window.addEventListener('pointerdown', function () { tell('gn:touch'); }, true);
})();

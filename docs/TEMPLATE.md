# Making a companion for another SNES game

The app is two parts:

- **The shell** works the same for every game. It covers:
  - the bsnes emulator and the two-screen (or one-screen) layout
  - save states, fast-forward, screen filters, button mapping and RetroAchievements
  - the settings and debug pages, the start screen, and the tab bar
- **A game pack** (`packs/NAME/`) adds everything about one game or series:
  - which ROMs the app accepts
  - the app's name, id, icon and version
  - the companion pages: what they show and how they read the game's memory

Mega Man X, X2 and X3 are the `mmx` pack. `packs/example` is a small pack to copy.

## Files

```
assets/            the shell's page: index.html, shell.js, fonts.css (shared by every pack)
res/               the shell's plain icon (used when a pack has none)
src/, native/      the Android app and the emulator (shared; nothing in them names a game)
packs/NAME/
  pack.json        app name, id, version, signing key, and the games it plays
  game.js          the pages (sets window.PACK)
  data.js ...      any other scripts, listed in pack.json "scripts" in load order
  style.css        optional extra CSS, loaded after the shell's
  res/mipmap-*/ic_launcher.png   optional icon
  *.md             notes; not put in the app
```

## pack.json

(The comments are only for this page; the real file is plain JSON.)

```jsonc
{
  "name": "Example Companion",            // app name, start screen, title bar before a game loads
  "appId": "com.example.snescompanion",   // Android application id: one per app, never change it after release
  "version": "0.1",                       // MAJOR.MINOR; the version code is MAJOR*1000+MINOR and must go up every release
  "keystore": "example",                  // signs with tools/example.keystore (+ .pass), key alias "example"
  "agent": "ExampleCompanion",            // RetroAchievements user agent
  "filePrefix": "g",                      // the ROM is kept as g1.sfc, g2.sfc ...; states in states/g1 ...
  "scripts": ["game.js"],
  "games": [
    { "id": 1, "header": "YOUR GAME TITLE", "region": 1, "name": "Your Game (USA)" }
  ]
}
```

The `games` entries control which ROMs the app accepts:

- A ROM is accepted when its internal header title matches `header` (with spaces trimmed) and its region byte matches `region`.
  - The header is read at 0x7FC0 for LoROM and at 0xFFC0 for HiROM.
  - Region 1 = USA, 0 = Japan, 2 = Europe; leave `region` out to accept any.
- The ROM's `id` is the number the page gets from `Native.game()`.
- To find a ROM's header title, use any SNES ROM info tool.
  - You can also read 21 bytes at 0x7FC0 of the .sfc file (without a 512-byte copier header).

## game.js: window.PACK

```js
window.PACK = {
  name: 'Example Companion',
  pages: [{ id: 'items', label: 'ITEMS', short: 'IT' }, { id: 'live', label: 'LIVE' }],  // tabs, left of the gear button
  cover: { norom: 'Choose your … ROM to begin.', badrom: 'That file is not …' },       // start screen messages
  disclaimer: 'Fan-made and not affiliated with …',                                    // shown on the settings page
  setGame: function (id) { ... return { title: 'Full name', short: 'Short' } },        // or null if the id is unknown
  update: function () { ... return 'Stage 3' },                                        // every 150 ms: read memory here
  html: function (pageId) { return '<h3>…</h3>…' },                                    // the page's HTML (redrawn ~1/s)
  click: function (pageId, event) { return true }                                      // a tap on that page; true = redraw now
};
```

- Page ids become element ids, so don't use `gear`, `ra`, `debug`, `states`, `toast`, `cover` or `map-label`.
- `short` is the label used on very narrow panes.

`window.SHELL` gives the pack these helpers:

| | |
|---|---|
| `mem(off, len)` | Work RAM bytes as a Uint8Array (offset from 7E0000; empty when no game runs) |
| `tickBtn(key, label)`, `ticked(key)`, `count(prefix, n)` | Hand-ticked checklists, saved per game; a tap toggles and redraws |
| `esc(s)` | HTML-escape text |
| `store(k[, v])` | localStorage get/set |
| `render(force)` | Redraw the current page |
| `hex(v, n)`, `N` | Hex formatting; the raw Android bridge |

The shell's CSS has a small set of building blocks: `card` (with `.top`), `pill` (`.on`), `meter` (`<i class="meter"><b style="width:40%">`), `wrow`, `ticks`, `list`, `row`, `dim`, `warn`, and `h3` headings. The mmx pack shows each in use.

## Finding the game's memory

1. Open ⚙ → DEBUG while the game runs.
2. Tap SNAPSHOT 128K, then do one thing in the game (pick up an item, lose a life), then tap SHOW CHANGES.
3. Repeat until one address is left that always follows what you did.

SAVE DUMP TO DOWNLOADS writes the whole work RAM to a file for a closer look. `docs/RAM_X1.md` shows how the Mega Man X addresses were found and written down.

On a computer, `tools/build_native.sh host` builds `out/host/probe`. It runs the same core from a script: press buttons, peek and poke RAM, and take screenshots.

## Building

```
tools/setup_toolchain.sh                 # once
PACK=example NEW_KEY=1 tools/build_apk.sh   # first build of a new pack: makes tools/example.keystore
PACK=example tools/build_apk.sh             # every build after that
```

- The APK is written to `out/<name> <version>.apk`.
- `tools/stage_pack.sh` puts the shell and the pack together in `out/stage/NAME/`. Open `out/stage/NAME/assets/index.html` in a desktop browser with a fake `window.Native` to work on the pages without a phone (see the mmx pack's mock tests).

Keep the keystore safe and out of git. Every later version of that app must be signed with the same key, or Android will refuse to install it over the old one.

## Limits

- **SNES only.** The emulator is bsnes. Another system needs its own core and a different `native/` folder.
- **The Java package stays `com.plasmomage.mmxcompanion` in every pack.** The native code's JNI names depend on it. Only the installed application id changes, so every pack installs as its own app.

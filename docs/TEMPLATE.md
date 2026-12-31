# Making a companion for another game (SNES, NES or GBA)

The app is two parts:

- **The shell** works the same for every game. It covers:
  - the emulators (bsnes for SNES, FCEUmm for NES, mGBA for GBA) and the two-screen (or one-screen) layout
  - save states, fast-forward, screen filters, button mapping and RetroAchievements
  - the settings and debug pages, the start screen, and the tab bar
- **A game pack** (`packs/NAME/`) adds everything about one game or series:
  - which ROMs the app accepts
  - the app's name, id, icon and version
  - the companion pages: what they show and how they read the game's memory

Mega Man X, X2 and X3 are the `mmx` pack (SNES). The `ff` pack mixes all three systems. `packs/example` is a small pack to copy.

## Files

```
assets/            the shell's page: index.html, shell.js, fonts.css (shared by every pack)
res/               the shell's plain icon (used when a pack has none)
src/, native/      the Android app and the emulators (shared; nothing in them names a game)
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
  "filePrefix": "g",                      // the ROM is kept as g1.sfc, g2.nes, g3.gba ...; states in states/g1 ...
  "scripts": ["game.js"],
  "games": [
    { "id": 1, "header": "YOUR GAME TITLE", "region": 1, "name": "Your Game (USA)" },               // SNES (the default)
    { "id": 2, "system": "nes", "crc32": "CEBD2A31", "name": "An NES Game (USA)" },               // NES
    { "id": 3, "system": "gba", "code": "BZ4E", "header": "FF4ADVANCE", "name": "A GBA Game (USA)" }  // GBA
  ]
}
```

The `games` entries control which ROMs the app accepts. `system` is `snes` (the default when it is left out), `nes` or `gba`;
the app packs only the emulators its games need, so an SNES-only pack stays as small as before.

- **SNES:** the internal header title must match `header` (with spaces trimmed) and its region byte `region`.
  - The header is read at 0x7FC0 for LoROM and at 0xFFC0 for HiROM.
  - Region 1 = USA, 0 = Japan, 2 = Europe; leave `region` out to accept any.
  - To find a ROM's header title, use any SNES ROM info tool, or read 21 bytes at 0x7FC0 (or 0xFFC0) of the .sfc file
    (without a 512-byte copier header, which the app drops).
- **NES:** `crc32` is the CRC32 of the .nes file without its first 16 bytes (the iNES header), in hex. It is the same
  value No-Intro lists for the ROM, so headers that differ between dumps don't matter.
- **GBA:** `code` is the 4-letter game code at 0xAC of the .gba file, and `header` the title at 0xA0 (up to 12
  characters); leave `header` out to go by the code alone.
- **NDS:** `code` is the 4-letter game code at 0x0C of the .nds file, and `header` the title at 0x00 (up to 12 characters).
  The app carries melonDS when a pack has a DS game; both screens and touch are handled by the shell.
- **PS1** (one app only): `serial` is the disc's serial, as in SYSTEM.CNF and on the case (e.g. `SCUS-94228`);
  punctuation is ignored. Each disc of a multi-disc game has its own serial: give each disc its own `games`
  entry, since the app starts a multi-disc game on the disc that was in last and matches the pack by that disc. Memory is the 2 MB of main RAM, so
  an address 0x80012345 in a RAM map is offset 0x012345 here (the low 21 bits).
- **PSP** (one app and franchise apps; PPSSPP, drawn with Vulkan): `serial` is the DISC_ID in the disc's PARAM.SFO,
  as on the case (e.g. `ULUS-10068`), read from an `.iso` or `.cso`. Memory is the 32 MB of user memory from 08000000,
  so 08A32CB4 is offset 0xA32CB4; `mem.u16`/`mem.u32` read little-endian.
- **GameCube** (one app and franchise apps; Dolphin, drawn with Vulkan): `"system": "gc"`, `code` is the six-letter game
  ID at the start of the disc header (e.g. `GM8E01`: game, region, maker), and an optional `revision` is the disc's
  revision byte (header 0x07; `0` for 1.00), for games whose revisions lay out memory differently. Read from an `.iso`,
  `.gcm`, `.rvz`, `.gcz` or `.ciso`. Memory is the 24 MB of main RAM, so 80451234 is offset 0x451234; `mem.u16`/`mem.u32`
  read big-endian, as the GameCube does.
- **Wii** (one app and franchise apps; the same Dolphin): `"system": "wii"`, `code` the six-letter game ID as for the
  GameCube (e.g. `RM3E01`), read from a `.wbfs`, `.iso`, `.rvz` or `.wia` (a Wii disc is told from a GameCube one by the
  magic word in its header). An optional `"wiimote"` says how the game wants the Wii Remote: `"nunchuk"` (the default;
  the Wii Remote with a Nunchuk), `"sideways"` (held sideways, no Nunchuk) or `"upright"` (pointed, no Nunchuk). Memory
  is MEM1 (24 MB, 80000000-817FFFFF at offset 0) then MEM2 (64 MB, 90000000-93FFFFFF at offset 0x1800000); both read
  big-endian. Read sparingly: the page copies only the 4 KB pages a pack reads.
- **Game Boy and Game Boy Color** (one app only; one core, SameBoy): `header` is the title in the cartridge header
  (0x134, up to its first zero byte; up to 16 characters, 15 on a Color cartridge, whose 0x143 is the Color flag).
  Color-era cartridges end the title area with a four-letter game code (0x13F, e.g. `AZ8E`, the last letter the
  region): the app reads it as `code` and the title as the part before it (`"header": "ZELDA NAYRU", "code": "AZ8E"`).
  Optional: `code`; `checksum`, the global checksum at 0x14E as 4 hex digits (it tells revisions apart); and `cgb`, the
  Color flag (128 plays on both, 192 Color only, 0 neither). The GAME page shows them all when there is no pack. Use
  `"system": "gb"` for both kinds.
- The ROM's `id` is the number the page gets from `Native.game()`. `Native.system()` says which system it is.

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

- `setGame` may also return, for that game:
  - `tabs: { pageId: 'LABEL' }` to rename a tab (`{ label, short }` works too), or `''` to hide it;
  - `rail: true` to show the tabs as a menu down the left of the page where the screen is wide enough (560 px and up),
    with the bottom bar kept on narrow screens;
  - `mood: 'word'` for a variant of the player's theme. Two themes have moods: Crystal Menu, `journal` (parchment, gold
    and royal blue) and `workbench` (teal and gold), which the FF pack (packs/ff) uses for its three layouts; and Visor
    HUD, `command` (seafoam lines, amber picks) and `atlas` (rounded windows, amber picks), which the metroid and mtcl
    packs use. Any other theme ignores the word.
- Page ids become element ids, so don't use `gear`, `ra`, `debug`, `states`, `toast`, `cover` or `map-label`.
- `short` is the label used on very narrow panes, and on panes up to 480 px wide when there are five tabs or more.
- `menu: true` on a page keeps it off the bottom bar: it opens from a wide button at the top of the ⚙ menu instead
  (`line` is an optional second line on that button), and the gear tab stays lit while it is shown. Use it for a
  page players open rarely, such as help, when the bar is full.
- `icon` (optional) puts a small icon before the tab's label: `status` (a star), `items` (a chest), `guide` (a book),
  `help` (a question mark), `map` or `list` (a checklist). The icons are the app's own, drawn in the player's theme; any
  other name is ignored, and a page with no `icon` looks as before. The Castlevania pack uses them.

`window.SHELL` gives the pack these helpers:

| | |
|---|---|
| `mem(off, len)` | Memory bytes as a Uint8Array, at the offsets in the table below (empty when no game runs) |
| `tickBtn(key, label)`, `ticked(key)`, `count(prefix, n)` | Hand-ticked checklists, saved per game; a tap toggles and redraws |
| `esc(s)` | HTML-escape text |
| `store(k[, v])` | localStorage get/set |
| `render(force)` | Redraw the current page |
| `hex(v, n)`, `N` | Hex formatting; the raw Android bridge |

The shell's CSS has a small set of building blocks: `card` (with `.top`), `pill` (`.on`), `meter` (`<i class="meter"><b style="width:40%">`), `wrow`, `ticks`, `list`, `row`, `dim`, `warn`, `bad`, and `h3` headings. The mmx pack shows each in use.

### Themes

The player picks how the page looks (⚙ → THEME, and the library's settings): Gothic Classic, Retro Pixel, Arcade Neon,
Arcane Grimoire (dark text on light parchment), Modern Slate, Sticker Album (dark text on cream paper), Hunter Console,
Crystal Menu, Visor HUD or Adventurer's Slate (Zelda Companion's: slate-green cards, a misty title bar, teal glow). The building blocks above follow the theme by
themselves. A pack's own `style.css` should take its colours from the theme's variables (`assets/themes.css`) rather than
write them out, or its text may vanish in one of the themes:

| Variable | For |
|---|---|
| `--fg`, `--dim`, `--mute` | Text: normal, secondary, off (a thing not yet got) |
| `--accent`, `--head` | Names and titles; headings |
| `--panel`, `--line`, `--bg`, `--track` | A card's background and border; the page; a meter's empty part |
| `--on`, `--on-fg` | A button or pill that is on, and its text |
| `--warn`, `--bad`, `--good` | Warnings, errors, a meter's fill |
| `--red`, `--orange`, `--yellow`, `--green`, `--blue`, `--purple`, `--pink` | Coloured text that reads on `--bg` and `--panel` in every theme |
| `--on-hue` | Text on a background of one of those hues |

For example `.mine { color: var(--green); border-color: var(--line); }`. Colours that are a picture rather than text (a gem
dot, a heart) can stay as they are. Every theme's text colours pass WCAG AA (`python3 tests/theme_contrast.py` lists the
ratios). A pack can't choose or change the theme. `PREVIEW_THEME=grimoire node tests/pack_preview.js ...` shows a pack in
one theme, and `tests/theme_matrix.sh OUTDIR` runs every built-in pack in every theme.

## The same pack in the one app (Retro Companions)

The one app runs the same pack folder, with a few fields added to `pack.json` (the per-series
build ignores them, and the one app ignores `appId`, `keystore` and the rest):

```jsonc
  "id": "mm",              // a-z 0-9 -, at most 32 characters: the pack's name for its folder, settings and write permission
  "about": "...",          // one line for the PACKS screen
  "tickHz": 7,             // how often update() runs, 1-30 (default 6)
  "writesMemory": false,   // true only if the pack writes to the game (the player is asked once)
  "rom": "all",            // optional: the pack reads the whole ROM (up to 32 MB), not just its first 4 MB
  "checklist": true        // optional: some of its games need no ROM (below)
```

Games are matched the same way (`games`: SNES by `header` and `region`, GBA and DS by `code` and `header`, NES by
`crc32`, Genesis by `serial`, Game Boy by `header`, `code`, `checksum` and `cgb`; `crc32` also works on any system). Built-in packs are listed in `app/pack.json` `"packs"`.

### Checklist games (no ROM)

For a game the app doesn't emulate (one played on a console or a PC), a pack can list it with no ROM. The pack sets
`"checklist": true`, and the game's `games` entry has `"system": "checklist"`, its name, a system label and a year:

```jsonc
  "checklist": true,
  "games": [
    { "id": 1, "header": "YOUR GAME TITLE", "region": 1, "name": "Your Game (USA)" },
    { "id": 2, "system": "checklist", "name": "Your Newer Game", "label": "Switch", "year": 2023 }
  ]
```

- The library lists checklist games in their own section ("Checklists, no ROM needed"), whatever is in the ROM folder.
- Opening one shows the pack's pages with no game running: no emulator, no memory (`mem` is empty and `update()` is
  not called), no ROM, and no STATES, fast-forward, achievements, cheats or screen settings. `setGame(id)` and
  `html()` run as usual, so hand-ticked pages work as they are. B or Back returns to the library.
- Ticks (`tickBtn`) are kept per game, as always, under the game's own `id`: give checklist games ids of their own.
- A pack can mix both kinds (`packs/example` has one game of each) or hold checklist games only. The per-series
  build ignores checklist games, and the catalog lists them (`tools/catalog.sh`); app versions before them skip them.

A pack there is treated as untrusted, so it runs differently:

- **Its scripts run in a Web Worker** (`app/packworker.js`), not in the page. `window.PACK` and `window.SHELL` look the
  same, so a pack written as above runs unchanged, but there is no `document`, no `SHELL.N`, `$`, `each` or `setHtml`,
  and no `fetch`, `XMLHttpRequest`, `WebSocket`, `importScripts` or storage.
- **Memory:** `update(mem, rom)` gets read-only views of one copy of memory taken for that tick: `mem.u8(a)`, `mem.u16(a)`,
  `mem.u32(a)` (little-endian; big-endian on the Genesis and the N64), `mem.bytes(a, n)`; `SHELL.mem(off, len)` reads the same copy. `rom` and `SHELL.rom` read
  the ROM (first 4 MB, or all of it with `"rom": "all"`). On the DS (4 MB of RAM) only the 4 KB pages the pack read in
  the last tick are copied again, so memory read for the first time (a pointer just followed) is filled in a tick later.
- **Pages:** `html()` returns HTML as before, but the app cleans it before showing it: plain elements only (no `script`,
  `style`, `iframe`, `a`, `form`, `svg`, `input`), no event attributes and no links. Element ids get a `pi-` prefix.
  `<img src>` must be a file in the pack (`res/icon.png`) or a `data:image/...` URL. Use `style.css` in the pack for styles.
- **Clicks:** `click(page, e)` gets a stand-in for the tapped element: `e.target.id`, `.dataset`, `.getAttribute()`,
  `.classList.contains()` and `.closest()` with simple selectors (`tag`, `#id`, `.class`, `[data-x]`, `[data-x="1"]`).
- **Settings:** `SHELL.store` saves to the pack's own storage. Ticks (`tickBtn`) are kept the same way, per game.
- **Switching page:** `update()` may return `{ stage: 'Wood Man', page: 'map' }` to show a page, and `open: true` to
  slide the page in on one screen (at most once in 10 seconds).
- **Writing:** `SHELL.write(off, [bytes])`, at most 256 bytes and only inside the system's RAM; done only if
  `writesMemory` is set and the player allowed it. A write counts as a cheat for achievements.
- A pack that doesn't answer for 5 seconds is stopped.

`node tests/pack_preview.js packs/NAME GAMEID RAMDUMP OUTDIR` runs a pack this way in a desktop browser, served exactly as
the app serves it, and screenshots each page (`tests/hostile_pack` is a test pack that tries to break out).
`--rom=FILE` gives the pack a ROM to read, and `--tap=PAGE:SELECTOR` taps something on a page and screenshots it again
(pages are `pk-ID` there, and ids in the pack's HTML get a `pi-` prefix). `tests/sf_fixture.py` shows how to make test
memory and a stand-in ROM for a pack when no game is at hand.

### Putting a pack in the catalog

The one app installs and updates packs from [`catalog.json`](../catalog.json):

1. Give the pack an `id` (a-z, 0-9 and `-`, matching its folder), a `version` that goes up with each change, and an
   `about` line for the PACKS screen. File names may use letters, digits, `- _ .` and `/` only.
2. `tools/catalog.sh packs ID` builds `out/packs/pack-ID-VERSION.zip` and writes the pack's entry in `catalog.json`
   (URL under the release `packs`, size, sha256, and the games with what they are matched by). A pack that hasn't
   changed keeps its entry; one that changed without a new `version` is refused.
3. Attach the zip, with that exact name, to the standing GitHub release `packs`. Add it; never replace or delete a zip
   there, since apps may still be downloading it.
4. Commit `catalog.json` to `main`, after the zip is on the release. Apps see it the next time they read the catalog.

Pack updates need no app release. The zips released with the app up to 0.7 were moved to `packs` unchanged (same
bytes and sha256); Spyro 0.1 stays on the 0.8 release until its next version.

A zip that doesn't match the catalog's size and sha256 is not installed. A pack in the catalog with the same `id` as a
built-in one replaces it once installed, unless the app's built-in copy is newer. `version` is also the per-series APK's
version for packs that have one, so bump it for either.

## Finding the game's memory

Offsets are the same ones RetroAchievements uses for that system, so an address found for a pack also works in an
achievement and the other way round:

| System | Offsets | Size |
|---|---|---|
| SNES | 0x00000-0x1FFFF work RAM (7E0000-7FFFFF), 0x20000-0x5FFFF cartridge RAM (battery RAM; on an SA-1 cartridge its BW-RAM) | 384 KB |
| NES | the CPU's address space: 0x0000-0x07FF RAM, 0x6000-0x7FFF cartridge RAM; the rest reads 0 | 64 KB |
| GBA | 0x00000-0x07FFF IWRAM, 0x08000-0x47FFF EWRAM, 0x48000-0x5FFFF video RAM, 0x60000-0x603FF sprite table (OAM), 0x60400-0x607FF I/O registers | 386 KB |
| NDS | 0x000000-0x3FFFFF main RAM (02000000-023FFFFF) | 4 MB |
| Genesis | 0x0000-0xFFFF the 68000's work RAM (FF0000-FFFFFF), in the 68000's own byte order | 64 KB |
| N64 | 0x000000-0x7FFFFF RDRAM (80000000-807FFFFF), in the N64's own byte order | 8 MB |
| PSP | 0x0000000-0x1FFFFFF user memory (08000000-09FFFFFF) | 32 MB |
| GameCube | 0x0000000-0x17FFFFF main RAM (80000000-817FFFFF), in the GameCube's own byte order | 24 MB |
| Wii | 0x0000000-0x17FFFFF MEM1 (80000000-817FFFFF), 0x1800000-0x57FFFFF MEM2 (90000000-93FFFFFF), big-endian | 88 MB |
| Game Boy / Color | the CPU's address space: 0x8000 video RAM, 0xA000 cartridge RAM (bank 0), 0xC000 work RAM bank 0, 0xD000 bank 1, 0xFE00 sprites, 0xFF00 I/O, 0xFF80 high RAM; 0x10000-0x15FFF the Color's work RAM banks 2-7 (bank n at 0x10000 + (n-2) * 0x1000); ROM reads 0 | 88 KB |

**N64 byte order.** Offset `a` is the N64's byte `80000000 + a`, and `mem.u16`/`mem.u32` read big-endian, as the N64
does (a built-in pack reading `SHELL.mem` puts the bytes together itself, as `packs/mml/game.js` does). RetroAchievements
lays RDRAM out as the emulator keeps it, in 32-bit words with their bytes reversed, so an address from an achievement set
is `a ^ 3` here. An N64 game is matched by the game code in its header (0x3B, e.g. `"code": "NM6E"`) and, if given, the
header title (0x20, spaces trimmed: `"header": "Mega Man 64"`), whatever the file's byte order (`.z64`, `.v64`, `.n64`).
Only the one app and franchise apps run N64 games, drawn with Vulkan.

**Genesis byte order.** Offset `a` is the 68000's byte `FF0000 + a`, and `mem.u16`/`mem.u32` read big-endian, as the
68000 does. RetroAchievements lays Genesis RAM out the way the emulators keep it, in 16-bit words with their bytes
swapped, so an address from an achievement set or RA's memory inspector is `a ^ 1` here (RA's `0xC01` is `0xC00` here),
and its 16-bit values read the other way round. A Genesis game is matched by the serial in its header (0x180, e.g.
`"serial": "GM 00001009-00"`, shown on the GAME page when there is no pack) or by the CRC32 of the whole file.

1. Open ⚙ → DEBUG while the game runs.
2. Tap SNAPSHOT (it takes the whole table above), then do one thing in the game (pick up an item, lose a life), then tap SHOW CHANGES.
3. Repeat until one address is left that always follows what you did.

SAVE DUMP TO DOWNLOADS writes all of it to a file for a closer look. `docs/RAM_X1.md` shows how the Mega Man X addresses were found and written down.

On a computer, `tools/build_native.sh host` builds `out/host/probe`. It runs the same cores from a script (the system follows the ROM's extension: .sfc/.smc, .nes, .gba, .nds, .md/.gen/.bin, .gb/.gbc; `touch` and `drag` work the DS lower screen): press buttons, peek and poke memory, read cartridge save RAM (`speek`), and take screenshots.
`out/host/poke_scan` (`tests/poke_scan.c`, built with it) finds what a screen is drawn from: from a save state it writes
each byte of a range in turn, runs a few frames (to open the pause screen, say) and lists the bytes that changed the
picture. `packs/mm/RAM.md` shows it used on the Game Boy Mega Man games.

## Building

```
tools/setup_toolchain.sh                 # once
PACK=example NEW_KEY=1 tools/build_apk.sh   # first build of a new pack: makes tools/example.keystore
PACK=example tools/build_apk.sh             # every build after that
```

- The APK is written to `out/<name> <version>.apk`.
- The one app is built the same way from `app/` with `tools/build_app.sh`: its `app/pack.json` has
  `"library": true` and `"systems"` instead of games, and `"manifest"` names its own `AndroidManifest.xml`.
- A franchise app (Mega Man Companion and the like) is the one app with fewer packs and systems:
  `tools/build_app.sh franchises/megaman.json`. See [franchises/README.md](../franchises/README.md).
- `tools/stage_pack.sh` puts the shell and the pack together in `out/stage/NAME/`. Open `out/stage/NAME/assets/index.html` in a desktop browser with a fake `window.Native` to work on the pages without a phone: `node tests/page_preview.js PACK GAME RAMDUMP out.png [page]` does this with a memory dump from `probe` (`ram FILE`).

Keep the keystore safe and out of git. Every later version of that app must be signed with the same key, or Android will refuse to install it over the old one.

## Limits

- **SNES, NES and GBA.** Each emulator is its own library (`libcore_<system>.so`). Another system needs its core built in
  `tools/build_native.sh`, a row in `SYSTEMS` (`native/l2core.c`) and in `Sys.java`, a way to recognise its ROMs in
  `Rom.java`, and its RetroAchievements console in `native/ra.c`.
- **Some features are SNES only:** music at normal speed during fast-forward, cheat codes that write work RAM every frame
  (7E/7F Action Replay codes; NES and GBA codes go to the emulator as they are), and the video memory read for drawn maps.
- **ROMs up to 32 MB** (8 MB SNES, 4 MB NES).
- **Android 7.0 or later.**
- **The Java package stays `com.plasmomage.mmxcompanion` in every pack.** The native code's JNI names depend on it. Only the installed application id changes, so every pack installs as its own app.

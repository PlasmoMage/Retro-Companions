# GS Companion (Golden Sun)

Part of [Retro Companions](../../README.md). Game pack: this folder.

A companion for **Golden Sun** and **Golden Sun: The Lost Age** (GBA, USA/Europe) and **Golden Sun: Dark Dawn** (DS,
USA/Australia).

> [!NOTE]
> **GS Companion is retired: use [Retro Companions](../../app/README.md).** This pack is built into it (from 0.7) with
> the same three games and the same pages. GS Companion gets no new versions; its last one stays here:
> [GS-Companion-0.1.apk](https://github.com/PlasmoMage/Retro-Companions/raw/main/downloads/golden-sun/GS-Companion-0.1.apk)
> (also in `downloads/golden-sun/` and on the release `gs-v0.1`). Moving your saves over: [below](#moving-from-gs-companion-to-retro-companions).

**Version 0.1** (the pack, and the last GS Companion app). Android 7.0 or newer. Test build: the pages are checked on a
computer; neither app has yet been run with the games on a handheld.

## What works now
- **Three games, one app:** recognised from the ROM's game code; each game keeps its own saves and save states. Dark
  Dawn runs on the DS emulator, with both DS screens (on the Retroid Pocket Duo the touch screen is on the lower display)
  and the page sliding in from the left edge. No BIOS or firmware files needed.
- Bottom bar, laid out like Mega Man X's: **DJINN** (every Djinni by element, where to find each hidden until you ask,
  which summons your Djinn pay for, summon tablets, party, field Psynergy items), **MAP** (the story path place by place,
  with what to get and the boss; the next place shows in the top bar), **HELP** (boss tips hidden until you ask, things
  not to miss, tips).
- Ticked by hand for now, per game: nothing is read from the game's memory yet (leads in [packs/gs/RAM.md](RAM.md)).
  Djinn and summon data follows the Golden Sun Universe wiki; the story paths are not yet checked in play.
- Build: `PACK=gs tools/build_apk.sh` (signed with `tools/gscompanion.keystore`, kept out of git).

## In Retro Companions

The pack plays the same three games there, matched the same way (Golden Sun `AGSE`, The Lost Age `AGFE`, Dark Dawn
`BO5E`, each with its header title), with the same DJINN, MAP and HELP pages; only the pack's `pack.json` gained the
one app's fields (`id`, `about`, `tickHz`, `writesMemory`). Checked on a computer with `tests/pack_preview.js` for all
three games (every page, a tap on each, no errors, ticks kept per game) and side by side with GS Companion's own page
(`tests/page_preview.js`): the pages are the same. Not yet checked with the games themselves (no ROMs were at hand).

## Moving from GS Companion to Retro Companions

The two apps install side by side (`com.plasmomage.gscompanion` and `com.plasmomage.retrocompanions`), so keep GS
Companion until your saves are across.

**Where GS Companion keeps things.** Everything is in the app's private storage,
`/data/data/com.plasmomage.gscompanion/files/`:

| What | GS Companion 0.1 | Retro Companions (save folder chosen in SETTINGS) |
|---|---|---|
| Battery save (the game's own save) | `saves/g1.srm` (Golden Sun), `saves/g2.srm` (The Lost Age), `saves/g3.srm` (Dark Dawn) | `NAME.srm`, where NAME is the ROM's file name without its extension, e.g. `Golden Sun (USA, Europe).srm` |
| Save states | `states/g1/slot1.state` ... `slot8.state`, each with `slotN.png` | `states/NAME/slot1.state` ... with `slotN.png` |
| Ticks | the page's own storage in the app's WebView | kept by the pack, per game |
| ROM copy | `g1.gba`, `g2.gba`, `g3.nds` | picked from your ROM folder |

GS Companion 0.1 does not allow Android backups (`allowBackup` is off) and is not a debug build, so Android itself
offers no way to copy these files out: not `adb backup`, not `adb shell run-as`, not a file manager without root.

**With root** (a root file manager, or `adb root` on a device that allows it):

1. In Retro Companions, choose a save folder (SETTINGS → Save folder) and make sure your Golden Sun ROMs are listed.
2. Copy `saves/gN.srm` into the save folder, renamed after the ROM it belongs to: for `Golden Sun (USA, Europe).gba`
   in your ROM folder, `Golden Sun (USA, Europe).srm`. Do this before you start that game in Retro Companions, or make
   sure the copied file is newer than the one it made: when a game starts, the newer of the two copies is used.
3. For save states, copy `states/gN/` to `states/NAME/` in the save folder (the `slotN.state` and `slotN.png` files).
   Both apps use the same mGBA and melonDS builds, so the states should load; if one doesn't, the battery save does.
4. Start the game from the library. Ticks don't carry over: tick again on the pack's pages.

**Without root** the files can't be moved. Your progress is in the game's own save, so the only way across is to play
on from your last save in GS Companion, or start again in Retro Companions. A finished Golden Sun save can also give a password
that The Lost Age reads when a new game starts (party levels, Djinn and items); being text, it carries across from GS
Companion to Retro Companions like any other.

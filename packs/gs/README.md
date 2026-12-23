# GS Companion (Golden Sun)

Part of [Retro Companions](../../README.md). Game pack: this folder.

A companion for **Golden Sun** and **Golden Sun: The Lost Age** (GBA, USA/Europe) and **Golden Sun: Dark Dawn** (DS,
USA/Australia). While a game runs the pages read it: Djinn (set or on standby), the party, field Psynergy items, summon
tablets and enemy HP in battle, and the story path ticks itself as you go. The pack never writes to the game.

## Screenshots
<p align="center">
  <img src="docs/screenshots/golden-sun.png" width="32%" alt="Golden Sun: a battle on top, Orc Captain takes 43 damage; below, the DJINN page with the Orc Captain at 188 of 231 HP and 13 of 28 Djinn">
  <img src="docs/screenshots/golden-sun-the-lost-age.png" width="32%" alt="The Lost Age: a room in Alhafra on top; below, the DJINN page with 6 of 72 Djinn, Fog on standby">
  <img src="docs/screenshots/golden-sun-dark-dawn.png" width="32%" alt="Dark Dawn: both DS screens, with the DJINN page open over the top one: 72 of 72 Djinn">
</p>

Each game on a two-screen handheld (top 1920x1080, bottom 1240x1080, as on a Retroid Pocket Duo); on two screens Dark
Dawn keeps both for the game and the page opens as a drawer over the top one. Each picture is a real frame from the
probe's core (mGBA, melonDS) and the page read from that same moment's memory, on the owner's own saves; nothing was set
through memory. Composed on a computer by `tests/dual_screenshot.py` (pages by `tests/pack_preview.js` with
`PREVIEW_SCALE=2`, at 620x540, and 403x540 for the DS drawer), not photographed on a device.

> [!NOTE]
> **GS Companion is retired: use [Retro Companions](../../app/README.md).** This pack is built into it (from 0.7) with
> the same three games and the same pages. GS Companion gets no new versions; its last one stays here:
> [GS-Companion-0.1.apk](https://github.com/PlasmoMage/Retro-Companions/raw/main/downloads/golden-sun/GS-Companion-0.1.apk)
> (also in `downloads/golden-sun/` and on the release `gs-v0.1`). Moving your saves over: [below](#moving-from-gs-companion-to-retro-companions).

**Version 0.2** of the pack, in Retro Companions (0.1 was also the last GS Companion app). Test build: the pages are
checked against the three games running on a computer (mGBA and melonDS, the cores the app uses), not yet on a handheld.

## What works now
- **Three games, one app:** recognised from the ROM's game code; each game keeps its own saves and save states. Dark
  Dawn runs on the DS emulator, with both DS screens (on the Retroid Pocket Duo the touch screen is on the lower display)
  and the page sliding in from the left edge. No BIOS or firmware files needed.
- Bottom bar, laid out like Mega Man X's: **DJINN** (enemy HP in battle, every Djinni by element and whether it is set
  or on standby, where to find each hidden until you ask, which summons your standby Djinn can call, summon tablets,
  the party with level, HP and PP, field Psynergy items), **MAP** (the story path place by place, with what to get and
  the boss; the next place shows in the top bar), **HELP** (boss tips hidden until you ask, things not to miss, tips).
- **Read from the game** (addresses and how they were checked: [RAM.md](RAM.md)):
  - all three games: every Djinni and whether it is set, the party (names as you gave them, level, HP, PP), field
    Psynergy items;
  - Golden Sun and The Lost Age: the enemies' HP in battle; The Lost Age: summon tablets. The Lost Age lists all 72
    Djinn, Golden Sun's 28 included (they come with Isaac's party).
  - **The story path ticks itself:** a place is done when a Djinni, Psynergy item, tablet or party member from it is
    read from the game. Joining the party or getting a Psynergy item also marks every earlier place on the main path.
    The final place, and anything not read yet, is ticked by hand.
- **Still ticked by hand:** places with nothing to read (and the last one), Dark Dawn's summon tablets and its Slap
  item. With no game running every list is a checklist, kept per game. Ticks made before 0.2 for The Lost Age's "Golden
  Sun Djinn" are gone: those 28 Djinn are now listed one by one.
- Not read yet: Dark Dawn's enemy HP, Djinn recovering after a summon (they count as standby), and the story's own
  progress flags. Djinn and summon data follows the Golden Sun Universe wiki; the story text is not checked in play.
- Build: `PACK=gs tools/build_apk.sh` (signed with `tools/gscompanion.keystore`, kept out of git).

## In Retro Companions

The pack plays the same three games there, matched the same way (Golden Sun `AGSE`, The Lost Age `AGFE`, Dark Dawn
`BO5E`, each with its header title), with the same DJINN, MAP and HELP pages; only the pack's `pack.json` gained the
one app's fields (`id`, `about`, `tickHz`, `writesMemory`). Checked on a computer with `tests/pack_preview.js` for all
three games (every page, a tap on each, no errors, ticks kept per game) and side by side with GS Companion's own page
(`tests/page_preview.js`): the pages are the same. Since 0.2 the pages are checked with the games themselves, on the
owner's saves (see [RAM.md](RAM.md)).

## Moving from GS Companion to Retro Companions

The two apps install side by side (`com.plasmomage.gscompanion` and `com.plasmomage.retrocompanions`), so keep GS
Companion until your saves are across.

**Where GS Companion keeps things.** Everything is in the app's private storage,
`/data/data/com.plasmomage.gscompanion/files/`:

| What | GS Companion 0.1 | Retro Companions (save folder chosen in SETTINGS) |
|---|---|---|
| Battery save (the game's own save) | `saves/g1.srm` (Golden Sun), `saves/g2.srm` (The Lost Age), `saves/g3.srm` (Dark Dawn) | `NAME.srm`, where NAME is the ROM's file name without its extension, e.g. `Golden Sun (USA, Europe).srm`. Dark Dawn: on a computer melonDS kept its save itself as `NAME.sav` in the same folder and did not read `NAME.srm`; check which file appears on the handheld |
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

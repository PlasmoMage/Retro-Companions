# GS Companion (Golden Sun)

Part of [Retro Companions](../../README.md). Game pack: this folder.

A companion for **Golden Sun** and **Golden Sun: The Lost Age** (GBA, USA/Europe) and **Golden Sun: Dark Dawn** (DS,
USA/Australia). While a game runs the pages read it: the party with their stats, items and Psynergy, every Djinni,
the enemies in battle, the area you are in, and the story path ticks itself as you go. The pack never writes to the game.
It is built into Retro Companions and into **Golden Sun Companion** (fan-made and unofficial; `franchises/goldensun.json`),
which starts in the pack's own **Weyard Atlas** theme (parchment, navy and gold; Modern Slate is the other choice).

## Screenshots
<p align="center">
  <img src="docs/screenshots/golden-sun.png" width="24%" alt="Golden Sun: Isaac in a cross-shaped room of Venus Lighthouse on top; below, the FIELD MAP page, headed Venus Lighthouse, drawing that floor's rooms with a dot in the cross-shaped one">
  <img src="docs/screenshots/golden-sun-battle.png" width="24%" alt="Golden Sun: a battle with three Willowisps and a Recluse on top; below, the BATTLE page with their level, HP, Attack, Defense and Agility and the likely turn order">
  <img src="docs/screenshots/golden-sun-the-lost-age.png" width="24%" alt="The Lost Age: a village on top; below, the PARTY page with Felix's card open: Lv 77 Slayer, his items with equipped ones marked, and his Psynergy">
  <img src="docs/screenshots/golden-sun-dark-dawn.png" width="24%" alt="Dark Dawn: both DS screens, with the PARTY page open over the top one: Matthew Lv 66, Karis, Tyrell and Rief with HP, PP and stats">
</p>

Each game on a two-screen handheld (top 1920x1080, bottom 1240x1080, as on a Retroid Pocket Duo); on two screens Dark
Dawn keeps both for the game and the page opens as a drawer over the top one. Each picture is a real frame from the
probe's core (mGBA, melonDS) and the page read from that same moment's memory, on the owner's own saves, in the Weyard
Atlas theme; nothing was set through memory. Composed on a computer by `tests/dual_screenshot.py` (pages by
`tests/pack_preview.js` with `PREVIEW_SCALE=2`, at 620x540, and 403x540 for the DS drawer), not photographed on a device.

> [!NOTE]
> **GS Companion (0.1) is retired.** Its pack lives on here, in Retro Companions and in Golden Sun Companion (a new app,
> `com.plasmomage.goldensuncompanion`, with its own key). GS Companion's last version stays
> [here](https://github.com/PlasmoMage/Retro-Companions/raw/main/downloads/golden-sun/GS-Companion-0.1.apk) (also on the
> release `gs-v0.1`). Moving saves from GS Companion: [below](#moving-from-gs-companion-to-retro-companions); the same
> steps work for Golden Sun Companion.

**Version 0.6** of the pack (0.6: area names). Test build: the pages are checked against the three games running on a computer (mGBA and
melonDS, the cores the app uses), not yet on a handheld.

## What works now
- **Three games, one pack:** recognised from the ROM's game code; each game keeps its own saves and save states. Dark
  Dawn runs on the DS emulator, with both DS screens (on the Retroid Pocket Duo the touch screen is on the lower display)
  and the page sliding in from the left edge. No BIOS or firmware files needed.
- Menu down the side (bottom bar on narrow screens): **FIELD MAP**, **PARTY**, **DJINN**, **BATTLE** (Golden Sun and
  The Lost Age); **Bestiary** and **Help** are in the ⚙ menu.
  - **FIELD MAP:** a plain drawing of the area you are in, under its name, with a blinking dot where you are (GBA games),
    drawn from the game's own map tables while it runs (no game art: one paper colour, one for floor, one for edges). Under it the story
    path place by place (what to get, the boss), the next story stop, and places you pin to revisit. Dark Dawn has the
    story path only.
  - **PARTY:** a card per member: level, class, HP and PP bars, Attack, Defense, Agility, Luck, EXP and how much is left
    to the next level, and a Cursed badge. Tap a card for that member's items (equipped ones marked E, with counts) and
    Psynergy. Class, item and Psynergy names are read from your own ROM, not stored in the pack (GBA games; Dark Dawn
    shows the stats).
  - **DJINN:** one tab per element with each Djinni set or on standby, where to find it (hidden until you ask), and the
    summons your standby Djinn can call.
  - **BATTLE:** opens by itself when a battle starts and offers "Return to battle" on the other pages while it lasts:
    each enemy's level, HP, Attack, Defense and Agility, the likely turn order by Agility (the game adds a random
    spread), the party's HP and PP, and the summons ready.
  - **Bestiary:** every enemy met in battle with its level and stats, kept per game on the device. **Help:** boss tips
    hidden until you ask, things not to miss, tips.
- **Read from the game** (addresses and how they were checked: [RAM.md](RAM.md)): coins (shown under every page), the
  party, stats, EXP, class, curse, items, Psynergy, every Djinni and whether it is set, enemies in battle, the area and its name (from your ROM, also shown under every page);
  The Lost Age's summon tablets. **The story path ticks itself:** a place is done when a Djinni, Psynergy item, tablet or
  party member from it is read from the game; the last place, and anything with nothing to read, is ticked by hand.
- Not read yet: Dark Dawn's enemies, its names (its text isn't decoded yet), its area drawing and its summon tablets;
  Djinn recovering after a summon (they count as standby); the story's own progress flags.
- Outdoor areas draw as large blocks: there almost every block is ground. Inside buildings, caves and lighthouses
  the rooms keep their shapes.
- Djinn and summon facts follow the Golden Sun Universe wiki; the story text is written by hand and not checked in play.

## Credits

The area drawing (`area-map.js`) uses the map tables and camera addresses documented by the GoldenSun3DS contributors
in [GoldenSun-DualScreenCompanion](https://github.com/Exhilo62/GoldenSun-DualScreenCompanion) (`docs/MAP_DATA.md`,
`docs/RAM_MAP.md`; MIT, [`licenses/GoldenSun3DS-MIT.txt`](../../licenses/GoldenSun3DS-MIT.txt)). No art, logo or code
from that app is used; its battle and party layout ideas were redrawn here. Everything else was mapped in this
repository with `tests/probe.c` (see [RAM.md](RAM.md)).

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

# GS Companion (Golden Sun)

Part of [Retro Companions](../../README.md). Game pack: this folder.

A companion for **Golden Sun** and **Golden Sun: The Lost Age** (GBA, USA/Europe) and **Golden Sun: Dark Dawn** (DS,
USA/Australia).

**Version 0.1**: [download GS-Companion-0.1.apk](https://github.com/PlasmoMage/Retro-Companions/raw/main/downloads/golden-sun/GS-Companion-0.1.apk) (also in `downloads/golden-sun/`). Android 7.0 or newer.
Test build: the pages are checked on a computer; the app has not yet been run with the games on a handheld.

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

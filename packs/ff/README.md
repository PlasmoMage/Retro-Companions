# FF Companion (Final Fantasy)

Part of [Retro Companions](../../README.md). Game pack: this folder. In the one app, the NES game uses this pack too.

A companion for nine Final Fantasy games (USA).

**Version 0.3**: [download FF-Companion-0.3.apk](https://github.com/PlasmoMage/Retro-Companions/raw/main/downloads/final-fantasy/FF-Companion-0.3.apk) (also in `downloads/final-fantasy/`). Android 7.0 or newer.
Tested on a handheld: every game boots, saves and loads, save states work, and switching games works.

## What works now
- **Nine games, one app:** on NES Final Fantasy; on SNES Final Fantasy II, Final Fantasy III and Mystic Quest; on GBA Dawn of Souls (I & II), IV Advance, V Advance, VI Advance and Tactics Advance. The app recognises which one you picked: SNES by the cartridge header, NES by a checksum of the file, GBA by the game code. Each game keeps its own saves and save states.
- Bottom bar, laid out like Mega Man X's: PARTY (who has joined, plus each game's collections: summons, espers, jobs, key items, crystals), MAP (the story path place by place, with what to get and the boss; the next place shows in the top bar), HELP (boss tips hidden until you ask, things not to miss, tips).
- Everything is ticked by hand for now, per game; nothing is read from the game's memory yet. The lists are written from general knowledge of the games and not yet checked against play. Memory leads: [packs/ff/RAM.md](RAM.md).
- From the base app: 8 save-state slots, fast-forward, screen filters, RetroAchievements (softcore), button mapping.
- Build: `PACK=ff tools/build_apk.sh` (signed with `tools/ffcompanion.keystore`, kept out of git).

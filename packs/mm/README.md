# Mega Man Companion (NES)

Part of [Retro Companions](../../README.md). Game pack: this folder. In the one app this pack is built in.

A companion for **Mega Man 1, 2, 3, 4, 5 and 6** (NES, USA).

**Version 0.3**: [download MM-Companion-0.3.apk](https://github.com/PlasmoMage/Retro-Companions/raw/main/downloads/mega-man-nes/MM-Companion-0.3.apk) (also in `downloads/mega-man-nes/`). Android 7.0 or newer.
Test build: checked in the emulator on a computer, not yet on a handheld.

## What works now
- **Six games, one app.** The app recognises which one you picked by a checksum of the file (USA releases; Mega Man 4
  is the Rev 1 dump). Each game keeps its own save states.
- Bottom bar, laid out like Mega Man X's: **INVENTORY**, **MAP** (stage select), **HELP** (boss weaknesses, hidden until
  you ask, plus tips).
- **Every game reads the game live:** life, lives, E-tanks (and Mega Man 5's M-tanks), each weapon with its energy, and
  the helpers (Mega Man 2's Items 1-3, Rush Coil, Marine and Jet, Mega Man 4's Wire and Balloon, Mega Man 5's Super
  Arrow and Beat, Mega Man 6's Power and Jet adaptors, Beat and Energy Balancer). The current stage shows in the top bar and on MAP.
- MAP ticks off each Robot Master as you beat them (read from the weapons you own, as the games themselves do) and says
  what else each boss gives (Mega Man 2's items, the Rush adaptors).
- Mega Man 3: the Doc Robot stages and how many are done. Mega Man 5: the eight M-E-G-A-M-A-N-V plates. Mega Man 6: the four B-E-A-T plates.
- Boss life during boss fights in Mega Man 1, 2, 3 and 4.
- Memory map, with how each address was found: [packs/mm/RAM.md](RAM.md).
- From the base app: 8 save-state slots, fast-forward, screen filters, RetroAchievements (softcore), button mapping.
- Build: `PACK=mm tools/build_apk.sh` (signed with `tools/mmnescompanion.keystore`, kept out of git).

## Planned
- Boss life in Mega Man 5 and 6; where Mega Man 4's Wire and Balloon, Mega Man 5's plates and Mega Man 6's Energy Balancer are found.

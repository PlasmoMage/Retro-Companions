<h1 align="center">Retro Companions</h1>

<p align="center">
  Second-screen companion apps for retro games on Android handhelds, with the game in a built-in emulator.
</p>

<p align="center">
  <img alt="release" src="https://img.shields.io/badge/release-Retro%20Companions%200.4%20%7C%20MMX%201.4%20%7C%20Zelda%200.2%20%7C%20MMBN%200.2%20%7C%20FF%200.3%20%7C%20MM%200.3%20%7C%20CV%200.3-brightgreen">
  <img alt="license" src="https://img.shields.io/badge/license-GPL--3.0--or--later-blue">
  <img alt="platform" src="https://img.shields.io/badge/platform-Android%207.0%2B%20%28arm64%29-green">
</p>

> [!NOTE]
> Fan-made and in development; not affiliated with Capcom, Konami, Nintendo or Square Enix. No game files are included: you pick
> your own ROM. The latest version of each companion is in the table below and in [`downloads/`](downloads/README.md).

## Contents

[What it is](#what-it-is) | [How it was made](#how-it-was-made) | [One app: Retro Companions](#one-app-retro-companions-in-development) | [Companions](#companions) | [Build](#build) | [Credits and licence](#credits-and-licence)

## What it is

Companion apps for Android handhelds with one screen (Retroid Pocket 5) or two (Retroid Pocket Duo). Each app runs the
game in a built-in emulator; the companion page (inventory, maps, help, live tracking read from the game's memory) sits
on the second screen, or slides in over the game on a single screen. Each companion installs as its own app.

## How it was made

The companions are written with AI assistance: the code, the game data and the documentation are produced by
**Claude** (Anthropic's AI model, through Claude Code), working from the project owner's direction. PlasmoMage
chooses what is built, tests the apps on real handhelds, reviews the results and decides what is released. Commits
made this way name Claude as a co-author. The app icons are AI-generated images, made with **ChatGPT** (OpenAI) and supplied by the project owner.

Game facts and memory addresses are checked against the games where the notes say so (for example `docs/RAM_X1.md` and
each pack's `RAM.md`); anything not yet checked is marked as such, and each release says whether it has been tested on
a handheld. If you find something wrong, please open an issue.

## One app: Retro Companions (in development)

One app for every system instead of one APK per series: **NES**, and from version 0.5 **Sega Genesis / Mega Drive**. The plan: [docs/PLAN_ONE_APP.md](docs/PLAN_ONE_APP.md). The app folder is [`app/`](app) (`app/pack.json`, its own
`AndroidManifest.xml`, the library page); it shares the emulators, the game screen and the companion page with the apps
below. It installs as `com.plasmomage.retrocompanions`, next to the per-series apps, which stay as they are.

**Version 0.6 (step 6 of the plan): the first Genesis pack.** A Shining Force pack is
built in, for **Shining Force** and **Shining Force II** (Genesis, USA), read live from the game: FORCE lists who has
joined, with class, level, HP and MP, and (tap someone) stats, items and magic, plus status effects; ITEMS shows gold,
what everyone holds, Shining Force II's caravan, and the rare items waiting in shops' Deals. A "battle party" filter
shows only the members going into battle. Item, class and spell names are read from your own ROM. Not yet checked
against the real games: [packs/sf/RAM.md](packs/sf/RAM.md) says where each address comes from and how to check it.

**Version 0.5 (step 5 of the plan, not released on its own): Genesis.** Genesis / Mega Drive games (`.md`, `.gen`
and `.bin` files; a `.bin` next to a `.cue` is a CD image and is left out) play with the clownmdemu emulator
(AGPL-3.0), with saves, save states, RetroAchievements and cheats (Game Genie `ABCD-EFGH` and Pro Action Replay
`FF0010:09`). The left, lower and right face buttons are A, B and C. Packs match a Genesis game by the serial in its
header. Why clownmdemu and not BlastEm: [docs/PLAN_ONE_APP.md](docs/PLAN_ONE_APP.md).

**Version 0.6 is the first release (a test build)**, with everything from steps 1-6:
[download Retro-Companions-0.6.apk](https://github.com/PlasmoMage/Retro-Companions/raw/main/downloads/retro-companions/Retro-Companions-0.6.apk)
(also in `downloads/retro-companions/`, and on the release `retro-companions-v0.6`). Android 7.0 or newer, arm64.
Checked on a computer, not yet on a handheld. What it does:
- **Library:** choose your ROM folder once (Android's folder picker); your NES and Genesis games (`.nes`, `.md`, `.gen` and `.bin` files, up to four folders
  down) are listed with recently played first. Box art comes from libretro-thumbnails (thumbnails.libretro.com) by the
  ROM's file name, and can be switched off. Touch, or the D-pad and A; START for settings.
- **Playing:** the same game screen as the companions: the companion page slides in from the left edge or with R3 on one
  screen (Retroid Pocket 5), and has the second screen on the Retroid Pocket Duo. Fast-forward, screen filters, button mapping.
- **Saves in a folder you choose:** battery saves (`NAME.srm`, the file RetroArch uses too) and save states
  (`states/NAME/`) are copied there as they are made, and the newer copy is used when a game starts, so Syncthing or
  similar can sync them between devices. Without a save folder they stay inside the app.
- **Save states** (8 slots), **RetroAchievements** (softcore), and **typed cheat codes** per game (⚙ → CHEATS: Game Genie
  and raw `AAAA:VV` codes, each with an on/off switch). Achievements stay off once a cheat is used, until the game is
  started again.
- **Cheat files:** RetroArch `.cht` files. Put one in your ROM folder as `cheats/<ROM name>.cht` and it is found when
  the game starts, or load one from anywhere (⚙ → CHEATS). Each cheat gets its own on/off switch, remembered per game.
  Cheats the core can't read are listed as not supported (cheat files are NES-only for now).
- **Companion packs:** when a game starts, its pack opens by itself. Three are built in: Mega Man 1-6 (live, as in the
  Mega Man Companion), Final Fantasy (NES) and Shining Force I and II (Genesis, live). Packs are treated as untrusted: their code runs walled off from the app
  with no network, reads a copy of the game's memory, and may only write to the game if it says so and you agree.
  How a pack works there: [docs/TEMPLATE.md](docs/TEMPLATE.md#the-same-pack-in-the-one-app-retro-companions).
- **Pack catalog:** SETTINGS → PACKS lists the packs in [`catalog.json`](catalog.json) and installs, updates and removes
  them. Pack zips come from this repo's releases and are checked against the catalog's sha256 before they are installed.
  The catalog is read once a day (can be switched off); nothing about you or your games is sent. A game whose pack is
  in the catalog but not installed offers it on its GAME page.
- No game files or cheat files come with the app.

Build: `tools/build_app.sh` (see [Build](#build)). Like the companions, it is written with AI assistance (Claude); its
icon is an AI-generated image supplied by the project owner (0.6 on; earlier test builds used the shell's plain icon). The library borrows ideas (a ROM-folder library, a syncable save folder) from
[GBADuo](https://github.com/khumam/gba-duo); no code is taken from it.

## Companions

| # | Companion | System | Status |
|---|---|---|---|
| 1 | [Mega Man X](#1-mega-man-x-snes) | SNES | **Version 1.4: [download the APK](https://github.com/PlasmoMage/Retro-Companions/raw/main/downloads/mega-man-x/MMX-Companion-1.4.apk)** |
| 2 | [The Legend of Zelda](#2-the-legend-of-zelda-gbc) | GBC | **Version 0.2: [download the APK](https://github.com/PlasmoMage/Retro-Companions/raw/main/downloads/zelda/Zelda-GBC-Companion-0.2.apk)** |
| 3 | [Golden Sun](#3-golden-sun-gbands) | GBA / NDS | **Version 0.1: [download the APK](https://github.com/PlasmoMage/Retro-Companions/raw/main/downloads/golden-sun/GS-Companion-0.1.apk)** |
| 4 | [Mega Man Battle Network](#4-mega-man-battle-network-gba) | GBA | **Version 0.2: [download the APK](https://github.com/PlasmoMage/Retro-Companions/raw/main/downloads/battle-network/MMBN-Companion-0.2.apk)** |
| 5 | [Kirby](#5-kirby-nesgbgbcgba) | NES / GB / GBC / GBA | Planned |
| 6 | [Final Fantasy](#6-final-fantasy-nessnesgba) | NES / SNES / GBA | **Version 0.3: [download the APK](https://github.com/PlasmoMage/Retro-Companions/raw/main/downloads/final-fantasy/FF-Companion-0.3.apk)** |
| 7 | [Castlevania](#7-castlevania-gbands) | GBA / NDS | **Version 0.3: [download the APK](https://github.com/PlasmoMage/Retro-Companions/raw/main/downloads/castlevania/CV-Companion-0.3.apk)** |
| 8 | [Spyro the Dragon](#8-spyro-the-dragon-ps1) | PS1 | Planned |
| 9 | [Resident Evil](#9-resident-evil-ps1) | PS1 | Planned |
| 10 | [Crash Bandicoot](#10-crash-bandicoot-ps1) | PS1 | Planned |
| 11 | [Mega Man](#11-mega-man-nes) | NES | **Version 0.3: [download the APK](https://github.com/PlasmoMage/Retro-Companions/raw/main/downloads/mega-man-nes/MM-Companion-0.3.apk)** |

Finished apps are in `downloads/`, one folder per companion. To install: download the `.apk` on the device and open it (allow installs from that
app if Android asks). A new version installs over the old one and keeps your ROM, saves and save states.

The shared base here runs SNES (bsnes), NES (FCEUmm), GBA (mGBA), DS (melonDS) and Genesis (clownmdemu, the one app only) games; each app carries only the emulators its games need.
The Legend of Zelda (GBC) is its own app built on SameBoy, in [`apps/zelda-gbc`](apps/zelda-gbc). The GB and PS1 companions
each need their system's emulator added first; the PS1 plan (and how the DS one was done) is in [docs/PLAN_PS1_DS.md](docs/PLAN_PS1_DS.md).

---

### 1. Mega Man X (SNES)

A companion for **Mega Man X, X2 and X3** (SNES, USA). Game pack: `packs/mmx`.

**Version 1.4**: [download MMX-Companion-1.4.apk](https://github.com/PlasmoMage/Retro-Companions/raw/main/downloads/mega-man-x/MMX-Companion-1.4.apk) (also in `downloads/mega-man-x/`). Android 7.0 or newer;
installs over 1.2 and 1.3 and keeps your ROM, saves and save states. 1.4 has the new app icon. Since 1.3 it runs on the new shared
base (the one that also plays NES and GBA); for Android 6.0, [1.2](https://github.com/PlasmoMage/Retro-Companions/raw/main/downloads/mega-man-x/MMX-Companion-1.2.apk) stays available.

#### What works now
- One app for all three games. The game is recognised from the cartridge header (USA releases; X1 revision 0 or 1).
  Each game keeps its own save states.
- X2 and X3's Cx4 chip runs on bsnes's built-in substitute (HLE), so no firmware file is needed.
- Bottom bar: **INVENTORY** (Heart Tanks, Sub Tanks, armor, weapons, extras), **MAP** (stage select with what each stage holds),
  **HELP** (boss weaknesses, hidden until you ask, plus tips), and settings.
- **Mega Man X reads the game live**: life and max life, lives, Heart Tanks, Sub Tanks, armor, each weapon with its energy,
  the Hadouken, and the boss's life during boss fights. MAP ticks off each Heart Tank, Sub Tank and capsule in its stage
  as you collect it (locations read from the game's own stage data).
  The current stage shows in the top bar and on MAP. Stages count as beaten once you have their weapon (the game itself
  keeps no other record). Memory map: `docs/RAM_X1.md`.
- **Mega Man X2 reads the game live** the same way, plus Giga Crush, the Shoryuken, and the X-Hunters: how many are
  beaten (Zero's parts) and which stage each one is waiting in (also marked on MAP). Memory map: `docs/RAM_X2.md`.
- **Mega Man X3 reads the game live** too, plus Hyper Charge, the four ride armor modules, the enhancement chips and
  the gold armor. MAP lists each stage's Heart Tank, Sub Tank, capsule and ride armor module. Memory map: `docs/RAM_X3.md`.
- X3's story is read too: Bit and Byte (met, got away or destroyed, and in which stage), Vile, whether Zero can still
  be called in, and the beam saber.
- On one screen (Retroid Pocket 5) the game fills the screen and the companion page slides in over it: swipe right from
  the left edge (a faint tab marks the spot) or press R3. Swipe it back, tap the game or press R3 again to hide it.
  The start screen opens it by itself. Settings also offer GAME BIGGER, EVEN or PAGE BIGGER to keep the page always in
  view beside the game instead; the page switches to a compact style when its pane is small.
- From the base app: 8 save-state slots, fast-forward with music at normal speed, screen filters, RetroAchievements (softcore),
  button mapping, a memory viewer and RAM snapshot/diff under DEBUG.

#### Shared base and template
The app is a shared shell (emulator, screens, states, settings, achievements) plus a game pack. Mega Man X is `packs/mmx`;
`packs/example` is a small pack to copy. `docs/TEMPLATE.md` explains how to make a companion for another SNES, NES or GBA game and
build it as its own app (`PACK=name tools/build_apk.sh`).

#### Planned
- Drawn stage maps with your position and item locations.
- Password tool, missable tracker (X-Hunters, Zero's parts, Vile, Bit and Byte), tap-to-switch weapons, practice/speedrun mode.

### 2. The Legend of Zelda (GBC)

A companion for **Link's Awakening DX, Oracle of Ages and Oracle of Seasons** (Game Boy Color, USA). Source:
[`apps/zelda-gbc`](apps/zelda-gbc) (build it with `apps/zelda-gbc/tools/build_apk.sh`). The game runs in a built-in SameBoy emulator.

**Version 0.2**: [download Zelda-GBC-Companion-0.2.apk](https://github.com/PlasmoMage/Retro-Companions/raw/main/downloads/zelda/Zelda-GBC-Companion-0.2.apk) (also in `downloads/zelda/`). Test build (0.2 adds a new app icon): checked in
the emulator on a computer, not yet on a handheld.

#### What works now
- One app for all three games, recognised from the cartridge header; each keeps its own battery save and save states.
- STATUS: hearts, rupees, B and A, items with levels and ammo, key items, ocarina songs or harp tunes or the rod's seasons,
  seeds, and the eight instruments or essences, all read live from the game's memory.
- DUNGEONS: map, compass, boss key (or nightmare key and stone beak) and small keys for every dungeon, and where you are.
- QUESTS: pieces of heart, the trading sequence, seashells, golden leaves and photos (Link's Awakening DX); all 64 rings,
  gasha seeds, ore chunks and golden beasts (Oracles); tips.
- From the base: 8 save-state slots per game, fast-forward, colour correction, filters, RetroAchievements (softcore),
  Game Genie and GameShark codes, button mapping.

### 3. Golden Sun (GBA/NDS)
A companion for **Golden Sun** and **Golden Sun: The Lost Age** (GBA, USA/Europe) and **Golden Sun: Dark Dawn** (DS,
USA/Australia). Game pack: [packs/gs](packs/gs).

**Version 0.1**: [download GS-Companion-0.1.apk](https://github.com/PlasmoMage/Retro-Companions/raw/main/downloads/golden-sun/GS-Companion-0.1.apk) (also in `downloads/golden-sun/`). Android 7.0 or newer.
Test build: the pages are checked on a computer; the app has not yet been run with the games on a handheld.

#### What works now
- **Three games, one app:** recognised from the ROM's game code; each game keeps its own saves and save states. Dark
  Dawn runs on the DS emulator, with both DS screens (on the Retroid Pocket Duo the touch screen is on the lower display)
  and the page sliding in from the left edge. No BIOS or firmware files needed.
- Bottom bar, laid out like Mega Man X's: **DJINN** (every Djinni by element, where to find each hidden until you ask,
  which summons your Djinn pay for, summon tablets, party, field Psynergy items), **MAP** (the story path place by place,
  with what to get and the boss; the next place shows in the top bar), **HELP** (boss tips hidden until you ask, things
  not to miss, tips).
- Ticked by hand for now, per game: nothing is read from the game's memory yet (leads in [packs/gs/RAM.md](packs/gs/RAM.md)).
  Djinn and summon data follows the Golden Sun Universe wiki; the story paths are not yet checked in play.
- Build: `PACK=gs tools/build_apk.sh` (signed with `tools/gscompanion.keystore`, kept out of git).

### 4. Mega Man Battle Network (GBA)
A companion for **every Mega Man Battle Network game on the GBA** (USA): BN1, BN2, BN3 White and Blue, BN4 Red Sun and
Blue Moon, BN5 Team ProtoMan and Team Colonel, BN6 Cybeast Gregar and Falzar. Game pack: [packs/mmbn](packs/mmbn).

**Version 0.2**: [download MMBN-Companion-0.2.apk](https://github.com/PlasmoMage/Retro-Companions/raw/main/downloads/battle-network/MMBN-Companion-0.2.apk) (also in `downloads/battle-network/`). Android 7.0 or newer.
It installs over 0.1 and keeps your saves. Test build: the pages were checked on a computer against each ROM and a new
game's memory, not yet on a handheld.

#### What works now
- One app for all ten games, recognised from the game code; each keeps its own saves and save states.
- **Chip data comes from your ROM**: names, codes, damage, element, MB and library numbers are read from the cartridge you
  load, so the lists match the game exactly and nothing of the game is copied into the app.
- **FOLDER** (live): HP, Zenny (and BugFrags from BN3 on), library totals, every folder you have with each chip's code, damage,
  element and MB, and which Program Advances that folder can make (BN1, BN2).
- **LIBRARY** (live): every library chip in the game's order, ticked from the game's own library, with the codes you own
  in bold and how many copies you have. BN3 to BN6 split Standard, Mega and Giga. MISSING ONLY shows what is left.
- **NAVIS**: every Navi with its chips (V2, V3 ...; SP and DS in BN4/BN5, EX and SP in BN6), lit once in your library;
  element and weakness hidden until you ask.
- **GUIDE**: every Program Advance recipe read from the ROM (BN1, BN2); BN3's mystery data (blue and purple), jobs and
  other one-time rewards, ticked live from your save; tips.
- From the base app: 8 save-state slots, fast-forward, screen filters, RetroAchievements (softcore), button mapping.
- Where it all is in the ROM and in memory: [packs/mmbn/RAM.md](packs/mmbn/RAM.md).
- Build: `PACK=mmbn tools/build_apk.sh` (signed with `tools/mmbncompanion.keystore`, kept out of git).

#### Planned
- Program Advance recipes for BN3 to BN6, Navi Customizer programs, styles and souls, the current area in the top bar,
  and chip locations.

### 5. Kirby (NES/GB/GBC/GBA)
Planned.

### 6. Final Fantasy (NES/SNES/GBA)
A companion for nine Final Fantasy games (USA). Game pack: [packs/ff](packs/ff).

**Version 0.3**: [download FF-Companion-0.3.apk](https://github.com/PlasmoMage/Retro-Companions/raw/main/downloads/final-fantasy/FF-Companion-0.3.apk) (also in `downloads/final-fantasy/`). Android 7.0 or newer.
Tested on a handheld: every game boots, saves and loads, save states work, and switching games works.

#### What works now
- **Nine games, one app:** on NES Final Fantasy; on SNES Final Fantasy II, Final Fantasy III and Mystic Quest; on GBA Dawn of Souls (I & II), IV Advance, V Advance, VI Advance and Tactics Advance. The app recognises which one you picked: SNES by the cartridge header, NES by a checksum of the file, GBA by the game code. Each game keeps its own saves and save states.
- Bottom bar, laid out like Mega Man X's: PARTY (who has joined, plus each game's collections: summons, espers, jobs, key items, crystals), MAP (the story path place by place, with what to get and the boss; the next place shows in the top bar), HELP (boss tips hidden until you ask, things not to miss, tips).
- Everything is ticked by hand for now, per game; nothing is read from the game's memory yet. The lists are written from general knowledge of the games and not yet checked against play. Memory leads: [packs/ff/RAM.md](packs/ff/RAM.md).
- From the base app: 8 save-state slots, fast-forward, screen filters, RetroAchievements (softcore), button mapping.
- Build: `PACK=ff tools/build_apk.sh` (signed with `tools/ffcompanion.keystore`, kept out of git).

### 7. Castlevania (GBA/NDS)
A companion for six Castlevania games (USA): **Harmony of Dissonance, Circle of the Moon and Aria of Sorrow** (GBA) and
**Dawn of Sorrow, Portrait of Ruin and Order of Ecclesia** (DS). Game pack: [packs/castlevania](packs/castlevania).
It is the first companion that plays DS games.

**Version 0.3**: [download CV-Companion-0.3.apk](https://github.com/PlasmoMage/Retro-Companions/raw/main/downloads/castlevania/CV-Companion-0.3.apk) (also in `downloads/castlevania/`). Android 7.0 or newer.
Test build: checked in the emulator on a computer, not yet on a handheld.

#### What works now
- **Six games, one app.** GBA games are recognised by the game code, DS games by the game code at 0x0C of the cartridge header.
  Each game keeps its own saves and save states.
- **DS screens:** on a phone with two displays (Retroid Pocket Duo), the top screen is on the main display and the lower screen,
  with touch, on the second display. The companion page then slides in from the left edge. On one display, the two screens sit
  one above the other or side by side (⚙ → DS screens; AUTO picks the bigger fit). Touch the lower screen to tap or drag (Magic
  Seals, menus).
- **STATUS** (live): level, HP, MP, hearts (each with its maximum), EXP, gold, play time, the area (Portrait of Ruin, Order of Ecclesia) and the souls you wear
  (Dawn of Sorrow); every boss, ticked as it falls.
- **COLLECT** (live): souls by colour (Aria of Sorrow, Dawn of Sorrow) with counts, Portrait of Ruin's sub-weapons, skills, spells, Dual
  Crushes and relics, Order of Ecclesia's glyphs and relics, Harmony of Dissonance's relics, spell books and whip upgrades, Circle of
  the Moon's DSS cards.
- **EXTRAS** (live): quests (Portrait of Ruin, Order of Ecclesia), the villagers of Wygol, Harmony of Dissonance's furniture,
  Circle of the Moon's magic items and max ups, the souls still to find (Aria and Dawn of Sorrow). **HELP**: tips, including each
  game's better ending.
- Names come from each game's own text; the memory map, with what was checked in play: [packs/castlevania/RAM.md](packs/castlevania/RAM.md).
- From the base app: 8 save-state slots, fast-forward, screen filters, RetroAchievements (softcore, DS included), button mapping.
- Build: `PACK=castlevania tools/build_apk.sh` (signed with `tools/cvcompanion.keystore`, kept out of git).

#### Planned
- Map completion; the NES games (Castlevania, Simon's Quest, Dracula's Curse); boss HP during fights.

### 8. Spyro the Dragon (PS1)
Planned. Spyro the Dragon, Ripto's Rage! and Year of the Dragon. Needs the PS1 emulator ([plan](docs/PLAN_PS1_DS.md)).
Ideas: gems, dragons, orbs and eggs per level and per world, read live.

### 9. Resident Evil (PS1)
Planned. Resident Evil, Resident Evil 2, Resident Evil 3: Nemesis and Resident Evil Survivor. Needs the PS1 emulator.
Ideas: item box, inventory, files, keys and maps; things you can miss.

### 10. Crash Bandicoot (PS1)
Planned. Crash Bandicoot, Cortex Strikes Back and Warped. Needs the PS1 emulator.
Ideas: crystals, gems and relics per level, secret paths.

### 11. Mega Man (NES)
A companion for **Mega Man 1, 2, 3, 4, 5 and 6** (NES, USA). Game pack: [packs/mm](packs/mm).

**Version 0.3**: [download MM-Companion-0.3.apk](https://github.com/PlasmoMage/Retro-Companions/raw/main/downloads/mega-man-nes/MM-Companion-0.3.apk) (also in `downloads/mega-man-nes/`). Android 7.0 or newer.
Test build: checked in the emulator on a computer, not yet on a handheld.

#### What works now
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
- Memory map, with how each address was found: [packs/mm/RAM.md](packs/mm/RAM.md).
- From the base app: 8 save-state slots, fast-forward, screen filters, RetroAchievements (softcore), button mapping.
- Build: `PACK=mm tools/build_apk.sh` (signed with `tools/mmnescompanion.keystore`, kept out of git).

#### Planned
- Boss life in Mega Man 5 and 6; where Mega Man 4's Wire and Balloon, Mega Man 5's plates and Mega Man 6's Energy Balancer are found.

---

## Build
```
tools/setup_toolchain.sh                     # once: sysroot, C++ runtime, patched bsnes, FCEUmm, mGBA, patched melonDS, clownmdemu (no NDK needed)
tools/build_apk.sh                           # builds packs/mmx; PACK=name for another pack (NEW_KEY=1 for a new pack's first build)
tools/build_app.sh                           # builds the one app, Retro Companions (app/); signed with tools/retrocompanions.keystore
tools/catalog.sh TAG ID...                    # the one app's pack zips (out/packs/) and their catalog.json entries
```
Needs clang, lld, llvm, cmake, ninja, python3, a JDK, and `aapt zipalign apksigner dalvik-exchange` (Debian/Ubuntu packages).
The signing key `tools/mmxcompanion.keystore` (+ `.pass`) is git-ignored. Keep it safe: later versions only install over
earlier ones when signed with the same key. Bump `version` in `packs/mmx/pack.json` for each release.

**Never commit ROMs, saves or save states.** `.gitignore` blocks the usual file types.

## Credits and licence
Copyright © 2026 PlasmoMage and contributors. Retro Companions is free software: you can redistribute it and/or modify
it under the terms of the GNU General Public License, version 3 or (at your option) any later version. It comes with
**no warranty**; see `LICENSE`.

**Trademarks and game content.** Mega Man, Mega Man X and Mega Man Battle Network are trademarks of Capcom; Golden Sun of Nintendo; Castlevania
of Konami; The Legend of Zelda of Nintendo; Final Fantasy of Square Enix. They are used only to say which games each
companion works with. No game code, graphics, music or text is included: every app needs the player's own ROM, and the
companion pages are written by hand. The app icons are AI-generated fan art, made with ChatGPT and supplied by the project owner.

**Box art** in the one app is downloaded at run time from libretro-thumbnails (thumbnails.libretro.com) when the
player leaves it switched on; none is included in the app or this repository.

**Source for each download.** Every APK is built from this repository with `tools/build_apk.sh` at the commit that adds
it (its release tag, once releases are used). The emulators are fetched at the commits `tools/setup_toolchain.sh` pins,
with the patches in `native/`. The Zelda GBC Companion is built from
[`apps/zelda-gbc`](apps/zelda-gbc), which has its own build scripts and licences (SameBoy, MIT, in `apps/zelda-gbc/docs/licenses/`).

The companions are adapted from **Lufia II Dual** by Zu Reviews ([Lufia2Screens](https://github.com/ZuReviews/Lufia2Screens), GPL-3.0),
whose credits follow. Fan-made, not affiliated with Capcom, Konami, Nintendo or Square Enix.

Licensed **GPL-3.0-or-later** (see `LICENSE`), because bsnes is GPLv3. Every licence text, and what it covers, is listed in
[`licenses/`](licenses/README.md).
The app shell (ROM picker, WebView page, emulator thread, audio, second-screen window, build scripts) is adapted from
[SMBA-Dual-Screen-Mods](https://github.com/Nihilspire/SMBA-Dual-Screen-Mods) by Jack (Nihilspire), GPL-2.0-or-later, used with his
permission. **Playtester: Jack.**
Emulation is **bsnes** (GPLv3, github.com/libretro/bsnes), **FCEUmm** (GPL-2.0-or-later, github.com/libretro/libretro-fceumm;
licence in `licenses/FCEUmm-GPL-2.0.txt`) and **mGBA** (Copyright © 2013 – 2026 Jeffrey Pfau, MPL-2.0, github.com/libretro/mgba;
licence in `licenses/mGBA-MPL-2.0.txt`) and **melonDS** (GPL-3.0, github.com/libretro/melonDS, with Gilead Kutnick's FreeBIOS,
BSD-2-Clause, `licenses/FreeBIOS-BSD-2-Clause.txt`) and, in the one app, **clownmdemu** (Clownacy, AGPL-3.0,
github.com/Clownacy/clownmdemu-libretro; `licenses/clownmdemu-AGPL-3.0.txt`, and the libraries built into it in
`licenses/clownmdemu-libraries.txt`), each at the commit `tools/setup_toolchain.sh` pins; FCEUmm, mGBA and clownmdemu unmodified, bsnes with the small additions in
`native/bsnes_patch.py`, melonDS with those in `native/melonds_patch.py`. Also LLVM libc++, libc++abi, libunwind and compiler-rt builtins
(Apache-2.0 with LLVM exception; `licenses/LLVM-Apache-2.0-with-LLVM-exception.txt`). **rcheevos** (MIT, RetroAchievements; licence in `native/rcheevos/LICENSE`).
Fonts: Pixelify Sans, Lora and Belleza (SIL OFL 1.1; `licenses/Fonts-OFL-1.1.txt`), and a digits-only subset of Roboto
(Apache-2.0; `licenses/Roboto-Apache-2.0.txt`).
Mega Man X Companion's launcher icon (1.4 on), Zelda GBC Companion's (0.2 on), MMBN Companion's, Castlevania Companion's (0.3 on), Mega Man Companion's (0.3 on), FF Companion's (0.3 on) and GS Companion's were generated with ChatGPT (OpenAI) and supplied by the project owner.
Retro Companions' launcher icon (0.6 on) is AI-generated and was supplied by the project owner.
The BN3 mystery data and job flags in `packs/mmbn/bn3quests.js` come from the Archipelago MMBN3 world (MIT; `licenses/Archipelago-MIT.txt`).
The Golden Sun Djinn and summon facts follow the Golden Sun Universe wiki (goldensunwiki.net); the pages are written by hand.
The Shining Force addresses come from the Shining Force Central disassemblies (**SF1DISASM** and **SF2DISASM**), used as
facts only: no code or text is copied from them, and the names the pack shows are read from the player's ROM.
The Castlevania addresses come from LagoLunatic's **DSVEdit** RAM maps (MIT; `licenses/DSVEdit-MIT.txt`), Jack's
**Castlevania-PoR-Dual** RAM map, the Archipelago Circle of the Moon client (MIT) and the Harmony of Dissonance save editor,
each checked against the game where `packs/castlevania/RAM.md` says so.

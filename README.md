<h1 align="center">Retro Companions</h1>

<p align="center">
  Second-screen companion apps for retro games on Android handhelds, with the game in a built-in emulator.
</p>

<p align="center">
  <img alt="release" src="https://img.shields.io/badge/release-Retro%20Companions%200.9%20%7C%20Mega%20Man%20Companion%200.6%20%7C%20MMX%201.4%20%7C%20Zelda%20Companion%200.4%20%7C%20MMBN%200.3%20%7C%20FF%200.3%20%7C%20MM%200.3%20%7C%20CV%200.3-brightgreen">
  <img alt="license" src="https://img.shields.io/badge/license-GPL--3.0--or--later-blue">
  <img alt="platform" src="https://img.shields.io/badge/platform-Android%207.0%2B%20%28arm64%29-green">
</p>

> [!NOTE]
> Fan-made and in development; not affiliated with Capcom, Konami, Nintendo, Sega or Square Enix. No game files are included: you pick
> your own ROM. The latest version of each companion is in the table below and in [`downloads/`](downloads/README.md).

## Contents

[What it is](#what-it-is) | [How it was made](#how-it-was-made) | [Apps](#apps) | [Build](#build) | [Credits and licence](#credits-and-licence)

## What it is

Companion apps for Android handhelds with one screen (Retroid Pocket 5) or two (Retroid Pocket Duo). Each app runs the
game in a built-in emulator; the companion page (inventory, maps, help, live tracking read from the game's memory) sits
on the second screen, or slides in over the game on a single screen. There are two kinds: **Retro Companions**, one app
for many systems with a companion pack per game, and the older **per-series apps**, one per game series.

## How it was made

The companions are written with AI assistance: the code, the game data and the documentation are produced by
**Claude** (Anthropic's AI model, through Claude Code), working from the project owner's direction. PlasmoMage
chooses what is built, tests the apps on real handhelds, reviews the results and decides what is released. Commits
made this way name Claude as a co-author. The app icons are AI-generated images, made with **ChatGPT** (OpenAI) and supplied by the project owner.

Game facts and memory addresses are checked against the games where the notes say so (for example `docs/RAM_X1.md` and
each pack's `RAM.md`); anything not yet checked is marked as such, and each release says whether it has been tested on
a handheld. If you find something wrong, please open an issue.

## Apps

### Retro Companions, the one app (new)

NES, SNES, Game Boy, Game Boy Color, GBA, DS, Genesis and PS1 games from your ROM folder, each with its companion pack:
Mega Man 1-6, Mega Man X, Battle Network, Final Fantasy, Castlevania, Golden Sun, Shining Force, Spyro, Crash, Digimon
World, Resident Evil and Zelda GBC are built in, and more install from the pack catalog. Saves sync through a folder you
choose. Five themes: Gothic Classic, Retro Pixel, Arcade Neon, Arcane Grimoire and Modern Slate (a sixth, Sticker
Album, came with Kirby Companion 0.4, and a seventh, Hunter Console, with Mega Man Companion 0.12; both are in the
app's next build).
**Version 0.9: [download the APK](https://github.com/PlasmoMage/Retro-Companions/raw/main/downloads/retro-companions/Retro-Companions-0.9.apk)** · [details](app/README.md)

### Franchise apps (new)

One app per series, made from the one app with only that series' packs and emulators ([franchises/](franchises/README.md)).
Fan-made and unofficial.

| Companion | Systems | What it does | Latest |
|---|---|---|---|
| Mega Man Companion | NES, SNES, GB, GBC, GBA, DS, PS1, N64, PSP | Mega Man 1-8, I-V (Game Boy), Mega Man & Bass, Mega Man Powered Up, Mega Man X1-X6, Maverick Hunter X, Mega Man Zero 1-4, Mega Man ZX and ZX Advent, Mega Man Star Force 1-3 (every version), Mega Man Legends 1 and 2, Mega Man 64 (The Misadventures of Tron Bonne recognised, not read yet) and all ten Battle Network games (with a map of where you are and, in BN2-BN6, the paths between rooms), with a MAP page and the current area in Zero 2-4, ZX and ZX Advent too, read live, as in the [mm](packs/mm/README.md), [mmx](packs/mmx/README.md), [mmz](packs/mmz/README.md), [mmzx](packs/mmzx/README.md), [mmsf](packs/mmsf/README.md), [mml](packs/mml/README.md) and [mmbn](packs/mmbn/README.md) packs; checklists (no ROM) for Mega Man 9-11, X7, X8, X: Command Mission and Network Transmission ([mmcl](packs/mmcl/README.md)). Replaces MM, MMX and MMBN Companion | [0.16](https://github.com/PlasmoMage/Retro-Companions/raw/main/downloads/mega-man/Mega-Man-Companion-0.16.apk) |
| Castlevania Companion | NES, SNES, Genesis, GB, GBA, DS, PS1 | Castlevania, Simon's Quest and Dracula's Curse (NES), Super Castlevania IV and Dracula X (SNES), Bloodlines (Genesis), The Castlevania Adventure, Belmont's Revenge and Legends (Game Boy), Symphony of the Night and Chronicles (PS1), and the six GBA and DS games, read live, as in the [castlevania](packs/castlevania/README.md) pack; checklists (no ROM) for Lament of Innocence, Curse of Darkness, Lords of Shadow 1 and 2, Harmony of Despair, Judgment, The Adventure ReBirth and Mirror of Fate ([cvcl](packs/cvcl/README.md)). Three Gothic Classic layouts: Armoury Cabinet, Hunter's Fieldbook, Castle Cross-section; a live MAP for Symphony of the Night, Order of Ecclesia, Portrait of Ruin, Harmony of Dissonance, Circle of the Moon and Aria of Sorrow. Replaces CV Companion | [0.6](https://github.com/PlasmoMage/Retro-Companions/raw/main/downloads/castlevania-companion/Castlevania-Companion-0.6.apk) |
| Zelda Companion | NES, SNES, GB, GBC, GBA, DS | The Legend of Zelda and Zelda II (NES), A Link to the Past (SNES and GBA), The Minish Cap (GBA), Link's Awakening (GB), Link's Awakening DX, Oracle of Ages and Oracle of Seasons (GBC), Phantom Hourglass and Spirit Tracks (DS), read live: hearts, items, dungeons with their maps, compasses and keys, quests, treasures, ship and train parts, Kinstones and figurines, as in the [zelda](packs/zelda/README.md) pack; checklists (no ROM) for The Wind Waker, Four Swords Adventures, Twilight Princess, Skyward Sword, Ocarina of Time 3D, A Link Between Worlds, Majora's Mask 3D, Tri Force Heroes, Breath of the Wild, Link's Awakening (2019), Tears of the Kingdom and Echoes of Wisdom ([zcl](packs/zcl/README.md)). GEAR, ATLAS and QUESTS pages in its own Adventurer's Slate theme. Replaces Zelda GBC Companion | [0.4](https://github.com/PlasmoMage/Retro-Companions/raw/main/downloads/zelda-companion/Zelda-Companion-0.4.apk) |
| Final Fantasy Companion | NES, SNES, GBA, PS1, DS | Final Fantasy (NES); Final Fantasy II, Final Fantasy III and Mystic Quest (SNES); Dawn of Souls, IV, V and VI Advance and Tactics Advance (GBA); Final Fantasy VII, VIII, IX, Tactics, Origins, V and VI (Anthology) and IV (Chronicles) (PS1); Final Fantasy III and IV, The 4 Heroes of Light, Tactics A2, XII: Revenant Wings, Crystal Chronicles: Echoes of Time and Ring of Fates, and Fables: Chocobo Tales (DS). All twenty-five read live: party, levels, HP and MP, gil; story items, espers (and in VI who wears each, the spells being learned and the bag with names and counts), job levels and abilities in V, key items, coins, materia, Enemy Skills, Limit Breaks, chocobos, GFs, magic, cards, Tactics units and clans where the game keeps them; the rest ticked by hand, as in the [ff](packs/ff/README.md) pack, in three layouts (Party Menu, Explorer's Journal, Job Workbench) and the Crystal Menu theme; checklists (no ROM) for Crystal Chronicles, The Crystal Bearers, X, X-2, XII, XIII, XIII-2, Lightning Returns, Type-0 HD, XV, VII Remake, XVI and VII Rebirth ([ffcl](packs/ffcl/README.md)). Replaces FF Companion | [0.13](https://github.com/PlasmoMage/Retro-Companions/raw/main/downloads/final-fantasy-companion/Final-Fantasy-Companion-0.13.apk) |
| Metroid Companion | NES, SNES, GB, GBA, DS, GameCube, Wii | Metroid (NES), Metroid II: Return of Samus (Game Boy), Super Metroid (SNES), Metroid Fusion and Zero Mission (GBA), Metroid Prime Hunters and Metroid Prime Pinball (DS), Metroid Prime and Prime 2: Echoes (GameCube), Metroid Prime 3: Corruption (Wii), read live: energy and tanks, missiles, Super Missiles and Power Bombs, items and beams (Prime Hunters: also weapons, Universal Ammo and artifacts; Pinball: score and balls; Prime, Prime 2 and Prime 3: also visors and suits or ship upgrades; Prime 2: beam ammo, Temple Keys and the Items percentage); bosses, Octoliths and the rest ticked by hand, as in the [metroid](packs/metroid/README.md) pack, in two layouts (Suit Diagnostics; Sector Command for Fusion) and the Visor HUD theme, with pickups counted from the game; checklists (no ROM) for Metroid Prime, Prime 2: Echoes, Prime 3: Corruption, Other M, Federation Force, Samus Returns, Dread, Prime Remastered and Prime 4: Beyond, as an Exploration Atlas ([mtcl](packs/mtcl/README.md)); GameCube and Wii discs play (Dolphin); Other M not yet read live; Modern Slate and Visor HUD themes | [0.10](https://github.com/PlasmoMage/Retro-Companions/raw/main/downloads/metroid-companion/Metroid-Companion-0.10.apk) |
| Kirby Companion | NES, SNES, GB, GBA, N64, DS | Kirby's Dream Land 3 (SNES), read live: the file's percentage, the 30 Heart Stars stage by stage, the levels open and the bosses beaten; Kirby: Nightmare in Dream Land (GBA), read live: both percentages and the stages cleared in the Normal and Extra games; Kirby 64: The Crystal Shards (N64), read live: the percentage and the Crystal Shards stage by stage; Kirby Super Star (SNES), Kirby's Adventure (NES), Kirby's Dream Land and Kirby's Dream Land 2 (Game Boy), Kirby & The Amazing Mirror (GBA), Canvas Curse, Squeak Squad, Super Star Ultra and Mass Attack (DS): levels, bosses, Rainbow Drops, mirror shards and the rest ticked by hand, as in the [kirby](packs/kirby/README.md) pack; every page a sticker album (ALBUM, WORLDS, MISSING, PROGRESS) in the Sticker Album theme; albums ticked by hand (no ROM) for Kirby Air Ride, Epic Yarn, Return to Dream Land, Triple Deluxe, Rainbow Curse, Planet Robobot, Star Allies, Forgotten Land and Return to Dream Land Deluxe ([kcl](packs/kcl/README.md)) | [0.4](https://github.com/PlasmoMage/Retro-Companions/raw/main/downloads/kirby-companion/Kirby-Companion-0.4.apk) |
| Golden Sun Companion | GBA, DS | Golden Sun and The Lost Age (GBA) and Dark Dawn (DS), read live: the party (level, class, HP, PP, Attack, Defense, Agility, Luck, EXP to the next level, curses, items with what is equipped, Psynergy), every Djinni set or on standby, summons, coins, the enemies in battle with their stats and the likely turn order, a bestiary, and the area you are in, by name, drawn as a plain map with where you stand (GBA), as in the [gs](packs/gs/README.md) pack; FIELD MAP, PARTY, DJINN and BATTLE pages in its own Weyard Atlas theme. Replaces GS Companion | [0.6](https://github.com/PlasmoMage/Retro-Companions/raw/main/downloads/golden-sun-companion/Golden-Sun-Companion-0.6.apk) |

### Per-series companions

Since 0.7 every pack below also plays in the one app (Zelda from 0.9, as [packs/zelda](packs/zelda/README.md)), so
these APKs get no new versions; they stay here and keep working.

| # | Companion | System | What it does | Latest |
|---|---|---|---|---|
| 1 | [Mega Man X](packs/mmx/README.md) | SNES | X1-X3, read live: tanks, armor, weapons, boss life; stage items on MAP | Retired, use Mega Man Companion ([moving saves](downloads/README.md#moving-from-mm-mmx-or-mmbn-companion-to-mega-man-companion)); last: [1.4](https://github.com/PlasmoMage/Retro-Companions/raw/main/downloads/mega-man-x/MMX-Companion-1.4.apk) |
| 2 | [The Legend of Zelda](apps/zelda-gbc/README.md) | GBC | Link's Awakening DX and the Oracles, read live: items, dungeons, quests (pack: [packs/zelda](packs/zelda/README.md)) | Retired, use Zelda Companion ([moving saves](downloads/README.md#moving-from-zelda-gbc-companion-to-zelda-companion)); last: [0.2](https://github.com/PlasmoMage/Retro-Companions/raw/main/downloads/zelda/Zelda-GBC-Companion-0.2.apk) |
| 3 | [Golden Sun](packs/gs/README.md) | GBA / NDS | All three games: Djinn, summons, story path (ticked by hand) | Retired, use Golden Sun Companion ([moving saves](packs/gs/README.md#moving-from-gs-companion-to-retro-companions)); last: [0.1](https://github.com/PlasmoMage/Retro-Companions/raw/main/downloads/golden-sun/GS-Companion-0.1.apk) |
| 4 | [Mega Man Battle Network](packs/mmbn/README.md) | GBA | All ten games: folders, library, Navis, read live from save and ROM | Retired, use Mega Man Companion ([moving saves](downloads/README.md#moving-from-mm-mmx-or-mmbn-companion-to-mega-man-companion)); last: [0.3](https://github.com/PlasmoMage/Retro-Companions/raw/main/downloads/battle-network/MMBN-Companion-0.3.apk) |
| 5 | [Kirby](packs/kirby/README.md) | NES / SNES / GB / GBA / N64 / DS | Not made as a per-series app | Use Kirby Companion ([0.4](https://github.com/PlasmoMage/Retro-Companions/raw/main/downloads/kirby-companion/Kirby-Companion-0.4.apk)) |
| 6 | [Final Fantasy](packs/ff/README.md) | NES / SNES / GBA | Nine games: party, collections, story path (ticked by hand) | Retired, use Final Fantasy Companion ([moving saves](downloads/README.md#moving-from-ff-companion-to-final-fantasy-companion)); last: [0.3](https://github.com/PlasmoMage/Retro-Companions/raw/main/downloads/final-fantasy/FF-Companion-0.3.apk) |
| 7 | [Castlevania](packs/castlevania/README.md) | GBA / NDS | Six games, read live: status, souls, glyphs, relics, quests | Retired, use Castlevania Companion ([moving saves](downloads/README.md#moving-from-cv-companion-to-castlevania-companion)); last: [0.3](https://github.com/PlasmoMage/Retro-Companions/raw/main/downloads/castlevania/CV-Companion-0.3.apk) |
| 8 | [Spyro](packs/spyro/README.md) | PS1 | All three games, read live: gems, dragons, orbs, talismans, eggs, level by level | In Retro Companions 0.8 and newer |
| 9 | [Resident Evil](packs/re/README.md) | PS1 | Resident Evil 2 (Leon's disc), read live: condition and health, area and room, the items you carry. Next: the item box, files, Claire's disc, RE1 and RE3 | Built into Retro Companions 0.9 (pack catalog for 0.8) |
| 10 | [Crash Bandicoot](packs/crash/README.md) | PS1 | Crash 1, 2 and 3, read live: gems, keys, crystals, relics, boxes, level by level | Built into Retro Companions 0.9 (pack catalog for 0.8) |
| 11 | [Mega Man](packs/mm/README.md) | NES | Mega Man 1-6, read live: weapons, tanks, boss life, stage select | Retired, use Mega Man Companion ([moving saves](downloads/README.md#moving-from-mm-mmx-or-mmbn-companion-to-mega-man-companion)); last: [0.3](https://github.com/PlasmoMage/Retro-Companions/raw/main/downloads/mega-man-nes/MM-Companion-0.3.apk) |
| 17 | [Digimon World](packs/digimon/README.md) | PS1 | Digimon World, read live: partner stats, bag, recruits, chests, cards, prosperity. Digimon World 2: the Digi-Beetle, the team's stats, items and parts, the floor you are on. Digimon World 3: the party's stats, Bits, place and story, items, cards. Digital Card Battle: ranks, completion, wins and losses, partners, cards | Built into Retro Companions 0.9 (pack catalog for 0.8) |

Planned next: more series on PS1, PSP and Nintendo 64, and one app per franchise (Mega Man, Castlevania, Zelda, Final
Fantasy, Metroid, Kirby), which will replace the per-series apps one at a time. Each is the one app built with only its
series' packs ([franchises/](franchises/README.md)). Mega Man Companion is out (0.15) and has replaced MM, MMX and MMBN
Companion ([moving saves](downloads/README.md#moving-from-mm-mmx-or-mmbn-companion-to-mega-man-companion)), and Castlevania Companion (0.6) has replaced CV
Companion ([moving saves](downloads/README.md#moving-from-cv-companion-to-castlevania-companion)).

Each name links to its page, with everything it does and what is planned. Release notes and checksums:
[`downloads/`](downloads/README.md). PS1 games run in the one app, Retro Companions, from 0.8, and in Mega Man Companion from 0.3; N64 games in Mega Man
Companion from 0.9 and PSP games from 0.10 (Retro Companions, the all-in-one app, is on hold until the franchise apps are done).

**To install:** download the `.apk` on the device and open it (allow installs from that app if Android asks). A new
version installs over the old one and keeps your ROMs, saves and save states. Android 7.0 or newer, arm64 (Retroid
Pocket 5, Retroid Pocket Duo and similar).

**How they are built:** a shared base (emulator, screens, save states, settings, achievements) plus a game pack in
`packs/`. It runs SNES (bsnes), NES (FCEUmm), GBA (mGBA), DS (melonDS), and in the one app only Genesis (clownmdemu), PS1 (PCSX ReARMed)
Game Boy / Game Boy Color (SameBoy, patched by `native/sameboy_patch.py`) and N64 (Mupen64Plus-Next with paraLLEl-RDP,
drawn with Vulkan; `native/mupen64plus_patch.py` leaves out its GPL-2.0-only renderer) and PSP (PPSSPP, drawn with
Vulkan, patched by `native/ppsspp_patch.py`, with the app's own dialog font in `native/ppge_atlas`) and GameCube and Wii
(Dolphin's libretro port, drawn with Vulkan, patched by `native/dolphin_patch.py`); each app carries only the emulators its games need. Making a pack: [docs/TEMPLATE.md](docs/TEMPLATE.md). The Zelda GBC
Companion is its own app on SameBoy, in [`apps/zelda-gbc`](apps/zelda-gbc); its pages are also the one app's
[Zelda pack](packs/zelda/README.md).

## Build
```
tools/setup_toolchain.sh                     # once: sysroot, C++ runtime, patched bsnes, FCEUmm, mGBA, patched melonDS, clownmdemu, PCSX ReARMed, patched SameBoy and its boot ROMs (no NDK needed)
tools/build_apk.sh                           # builds packs/mmx; PACK=name for another pack (NEW_KEY=1 for a new pack's first build)
tools/build_app.sh                           # builds the one app, Retro Companions (app/); signed with tools/retrocompanions.keystore
tools/catalog.sh packs ID...                  # the one app's pack zips (out/packs/, for the release "packs") and catalog.json entries
```
Needs clang, lld, llvm, cmake, ninja, python3, a JDK, and `aapt zipalign apksigner dalvik-exchange` (Debian/Ubuntu packages).
The signing key `tools/mmxcompanion.keystore` (+ `.pass`) is git-ignored. Keep it safe: later versions only install over
earlier ones when signed with the same key. Bump `version` in `packs/mmx/pack.json` for each release.

**Never commit ROMs, saves or save states.** `.gitignore` blocks the usual file types.

## Credits and licence
Copyright © 2026 PlasmoMage and contributors. Retro Companions is free software: you can redistribute it and/or modify
it under the terms of the GNU General Public License, version 3 or (at your option) any later version. It comes with
**no warranty**; see `LICENSE`.

**Trademarks and game content.** Mega Man, Mega Man X, Mega Man Battle Network and Resident Evil are trademarks of Capcom; Golden Sun of Nintendo; Shining Force of Sega; Castlevania
of Konami; Spyro the Dragon and Crash Bandicoot of Activision; Digimon of Bandai; The Legend of Zelda of Nintendo; Final Fantasy of Square Enix. They are used only to say which games each
companion works with. No game code, graphics, music or text is included: every app needs the player's own ROM, and the
companion pages are written by hand. The app icons are AI-generated fan art, made with ChatGPT and supplied by the project owner.

**Box art** in the one app is downloaded at run time from libretro-thumbnails (thumbnails.libretro.com) when the
player leaves it switched on; none is included in the app or this repository.

**Source for each download.** Every APK is built from this repository with `tools/build_apk.sh` at the commit that adds
it (its release tag, once releases are used). The emulators are fetched at the commits `tools/setup_toolchain.sh` pins,
with the patches in `native/`. The Zelda GBC Companion is built from
[`apps/zelda-gbc`](apps/zelda-gbc), which has its own build scripts and licences (SameBoy, MIT, in `apps/zelda-gbc/docs/licenses/`).

The companions are adapted from **Lufia II Dual** by Zu Reviews ([Lufia2Screens](https://github.com/ZuReviews/Lufia2Screens), GPL-3.0),
whose credits follow. Fan-made, not affiliated with Activision, Bandai Namco Entertainment, Capcom, Insomniac Games, Konami, Nintendo, Sega, Sony Interactive Entertainment or Square Enix.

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
`licenses/clownmdemu-libraries.txt`) and **PCSX ReARMed** (GPL-2.0-or-later, github.com/libretro/pcsx_rearmed, with its
HLE BIOS; `licenses/PCSX-ReARMed-GPL-2.0.txt`, and the libraries built into it in `licenses/PCSX-ReARMed-libraries.txt`), each at the commit `tools/setup_toolchain.sh` pins; FCEUmm, mGBA, clownmdemu and PCSX ReARMed unmodified, bsnes with the small additions in
`native/bsnes_patch.py`, melonDS with those in `native/melonds_patch.py`. Also LLVM libc++, libc++abi, libunwind and compiler-rt builtins
(Apache-2.0 with LLVM exception; `licenses/LLVM-Apache-2.0-with-LLVM-exception.txt`). **rcheevos** (MIT, RetroAchievements; licence in `native/rcheevos/LICENSE`).
Fonts: Pixelify Sans, Lora and Belleza (SIL OFL 1.1; `licenses/Fonts-OFL-1.1.txt`), and a digits-only subset of Roboto
(Apache-2.0; `licenses/Roboto-Apache-2.0.txt`).
Mega Man X Companion's launcher icon (1.4 on), Zelda GBC Companion's (0.2 on), MMBN Companion's, Castlevania Companion's (0.3 on), Mega Man Companion's (0.3 on), FF Companion's (0.3 on) and GS Companion's were generated with ChatGPT (OpenAI) and supplied by the project owner.
The Final Fantasy Companion franchise app uses FF Companion's icon (`franchises/finalfantasy-icon/`).
The Mega Man Companion franchise app's launcher icon (0.2 on) is drawn from plain shapes by `tools/megaman_icon.py` (no character art).
The Metroid Companion franchise app's launcher icon is drawn from plain shapes by `tools/metroid_icon.py` (no character art).
The Kirby Companion franchise app's launcher icon is drawn from plain shapes by `tools/kirby_icon.py` (no character art).
Retro Companions' launcher icon (0.6 on; the current one from 0.8 on) was generated with ChatGPT (OpenAI) and supplied by the project owner.
The BN3 mystery data and job flags in `packs/mmbn/bn3quests.js` come from the Archipelago MMBN3 world (MIT; `licenses/Archipelago-MIT.txt`).
The Spyro addresses and level, orb, egg and skill point lists in `packs/spyro/data.js` come from the Archipelago worlds for the three
games by Hecster4, ArsonAssassin and Uroogla (MIT; `licenses/Spyro-Archipelago-MIT.txt`).
The Crash addresses and level lists in `packs/crash/data.js` come from caioaletroca's Archipelago worlds C1AP and C3AP
(MIT; `licenses/Crash-Archipelago-MIT.txt`); Crash 2's were mapped on its disc, starting from the notes of the GPL-3.0
crash2-decomp by Gabriel-TwoBits.
The Digimon World addresses and recruit, chest and item lists in `packs/digimon/data.js` come from ArsonAssassin's
DWAP, the Archipelago client for Digimon World (MIT; `licenses/DWAP-MIT.txt`). The Digimon World 2 addresses and names in
`packs/digimon/data2.js` were found here, on the game itself. The Digimon World 3 and Digital Card Battle layouts in
`packs/digimon/data3.js` and `data4.js` come from ReGame Labs' decompilations dw3_decomp and dcb_decomp (MIT;
`licenses/ReGame-Labs-decomps-MIT.txt`); their names were read from the games on the disc.
The Resident Evil 2 addresses and item names in `packs/re/data.js` were found here, on the game itself; no outside map was used.
The Golden Sun Djinn and summon facts follow the Golden Sun Universe wiki (goldensunwiki.net); the pages are written by hand.
The Golden Sun area drawing (`packs/gs/area-map.js`) uses the map tables and camera addresses documented by the
GoldenSun3DS contributors in **GoldenSun-DualScreenCompanion** (MIT; `licenses/GoldenSun3DS-MIT.txt`); it draws its own
plain outline from them, not the game's art. Every other Golden Sun address, and the text decoder that reads item,
Psynergy and class names from the player's ROM, was worked out here with `tests/probe.c` (`packs/gs/RAM.md`).
The Shining Force addresses come from the Shining Force Central disassemblies (**SF1DISASM** and **SF2DISASM**), used as
facts only: no code or text is copied from them, and the names the pack shows are read from the player's ROM.
The Castlevania addresses come from LagoLunatic's **DSVEdit** RAM maps (MIT; `licenses/DSVEdit-MIT.txt`), Jack's
**Castlevania-PoR-Dual** RAM map, the Archipelago Circle of the Moon client (MIT) and the Harmony of Dissonance save editor,
each checked against the game where `packs/castlevania/RAM.md` says so. The NES, SNES, Genesis, Game Boy and PS1 Castlevania games
were mapped in this repository with `tests/probe.c`.

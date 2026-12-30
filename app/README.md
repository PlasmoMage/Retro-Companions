# Retro Companions, the one app

Part of [Retro Companions](../README.md). One app for every system instead of one APK per series: **NES**, **SNES**,
**Game Boy** and **Game Boy Color**, **Game Boy Advance**, **Nintendo DS**, **Sega Genesis / Mega Drive** and
**PlayStation**, with a companion pack for each game that has one. It installs as
`com.plasmomage.retrocompanions`, next to the per-series apps, which stay as they are.

This folder holds the app's own files (`pack.json`, `AndroidManifest.xml`, the library page, the pack host); it shares
the emulators, the game screen and the companion page with the per-series apps. Build: `tools/build_app.sh`.

## Download

**[Download Retro-Companions-0.9.apk](https://github.com/PlasmoMage/Retro-Companions/raw/main/downloads/retro-companions/Retro-Companions-0.9.apk)**
(also in `downloads/retro-companions/` and on the release `retro-companions-v0.9`; 0.8 stays on `retro-companions-v0.8`). Android 7.0 or newer, arm64.
Test build: checked on a computer, not yet on a handheld.

## Features

- **Library:** choose your ROM folder once (Android's folder picker); your games are listed by system with recently
  played first: NES `.nes`, SNES `.sfc` and `.smc`, Game Boy `.gb` and Game Boy Color `.gbc`, GBA `.gba`, DS `.nds`, Genesis `.md`, `.gen` and `.bin`, PS1 `.chd`, `.cue`, `.pbp` and `.m3u`, up to four
  folders down. A `.bin` next to a `.cue` is a CD image and is left out. A PS1 game on several discs (files named
  `Game (Disc 1).chd`, `Game (Disc 2).chd` in one folder, or listed one per line in `Game.m3u`) shows as one game. A SNES copier header is dropped when the game
  starts. A big ROM (a DS game) is copied into the app once and kept until you play another game, so it starts at once
  the next time. Box art comes from libretro-thumbnails (thumbnails.libretro.com) by the ROM's file name, and
  can be switched off. Touch, or the D-pad and A; START for settings.
- **Checklist games:** a pack can also list games that need no ROM (newer games, played on a console or a PC). The
  library shows them in their own section; opening one shows the pack's pages with no game running, with your ticks
  kept per game. How: [docs/TEMPLATE.md](../docs/TEMPLATE.md#checklist-games-no-rom).
- **Playing:** the same game screen as the companions: the companion page slides in from the left edge or with R3 on one
  screen (Retroid Pocket 5), and has the second screen on the Retroid Pocket Duo. Fast-forward, screen filters, button
  mapping. Game Boy and Game Boy Color games run on SameBoy (MIT), which picks the model from the cartridge, with its own
  boot ROMs; a cartridge's clock (Pokémon Gold, Silver and Crystal, for example) is kept with its battery save
  (`NAME.rtc` next to `NAME.srm`) and follows the device's clock. On the Genesis the left, lower and right face buttons are A, B and C. DS games show both screens (on the
  Retroid Pocket Duo the touch screen is on the second display; on one display, one above the other or side by side) and
  need no BIOS or firmware files. PS1 games need none either; a BIOS dumped from your own PlayStation can be added in
  the library's settings for the few games that need it (the app ships and downloads none).
- **Themes:** five looks for the library and the companion page, picked in either one's settings (⚙ → THEME) and kept
  for both: Gothic Classic, Retro Pixel, Arcade Neon, Arcane Grimoire and Modern Slate (the default), and from the next
  build Sticker Album (cream paper, pink and yellow tape, Fredoka headings; first in Kirby Companion 0.4) and Hunter
  Console (navy and cyan, gold open tab, slanted panels, Chakra Petch headings; first in Mega Man Companion 0.12). Text and numbers
  stay in a plain face in every theme; the theme's own face is for headings and tab labels only, and every text colour
  passes WCAG AA contrast. Packs follow the theme by themselves and can't change it; a pack may give its tabs small icons
  drawn in the theme's style. Headings use Cinzel, Oxanium, Fredoka and Chakra Petch (SIL Open Font License),
  alongside the fonts already in the app.
- **Saves in a folder you choose:** battery saves (`NAME.srm`, the file RetroArch uses too) and save states
  (`states/NAME/`) are copied there as they are made, and the newer copy is used when a game starts, so Syncthing or
  similar can sync them between devices. Without a save folder they stay inside the app.
  Saves a retired per-series app exported there (⚙ → EXPORT SAVES TO A FOLDER: `PACK-N.srm` and `states/PACK-N/`,
  e.g. `mmx-1` for the mmx pack's game 1) are taken by that game the first time it starts with none of its own
  ([moving saves](../downloads/README.md#moving-from-mm-mmx-or-mmbn-companion-to-mega-man-companion)).
- **Save states** (8 slots), **RetroAchievements** (softcore), and **typed cheat codes** per game (⚙ → CHEATS), each
  with an on/off switch: Game Genie and raw `AAAA:VV` on the NES; Game Genie `DD32-6DAD` and Pro Action Replay
  `7E0DCF:0F` on the SNES; GameShark, Action Replay and CodeBreaker on the GBA; Action Replay on the DS (the code's
  lines one after another); Game Genie `ABCD-EFGH` and Pro Action Replay `FF0010:09` on the Genesis; GameShark
  `01FF16D0` and Game Genie `ABC-DEF` or `ABC-DEF-GHI` on the Game Boy and Game Boy Color. Achievements stay
  off once a cheat is used, until the game is started again.
- **Cheat files:** RetroArch `.cht` files. Put one in your ROM folder as `cheats/<ROM name>.cht` and it is found
  when the game starts, or load one from anywhere (⚙ → CHEATS). Cheats the core can't read are listed as not supported.
- **Companion packs:** when a game starts, its pack opens by itself. Packs are treated as untrusted: their code runs
  walled off from the app with no network, reads a copy of the game's memory, and may only write to the game if it says
  so and you agree. How a pack works there:
  [docs/TEMPLATE.md](../docs/TEMPLATE.md#the-same-pack-in-the-one-app-retro-companions).
- **Pack catalog:** SETTINGS → PACKS lists the packs in [`catalog.json`](../catalog.json) and installs, updates and
  removes them. Pack zips come from this repo's releases and are checked against the catalog's sha256 before they are
  installed. The catalog is read once a day (can be switched off); nothing about you or your games is sent. A game
  whose pack is in the catalog but not installed offers it on its GAME page.
- No game files or cheat files come with the app.

## Built-in packs

| Pack | Games | |
|---|---|---|
| Mega Man | Mega Man 1-6 (NES, USA) | Live, as in the [Mega Man Companion](../packs/mm/README.md) |
| Mega Man X | Mega Man X, X2 and X3 (SNES, USA) | Live, as in the [MMX Companion](../packs/mmx/README.md) |
| Mega Man Battle Network | All ten games (GBA, USA) | Live, as in the [MMBN Companion](../packs/mmbn/README.md); chip data from your ROM |
| Final Fantasy | Twenty-five games on NES, SNES, GBA, PS1 and DS (USA) | Read live in all twenty-five: party, levels, HP and MP, gil; story items, espers, key items, coins, the clan, materia, Enemy Skills, Limit Breaks, chocobos, GFs, magic, cards, Pop-Up Duel cards, clan talents and Tactics units where the game keeps them ([ff pack](../packs/ff/README.md)) |
| Castlevania | Three on GBA, three on DS (USA); pack 0.5 adds three NES, two SNES, one Genesis, three Game Boy and two PS1 games (in the next build); pack 0.6 adds three layouts for Gothic Classic (moods `cabinet`, `fieldbook`, `section`) and Symphony of the Night's item counts; pack 0.7 reads Symphony of the Night's map percentage and area and Order of Ecclesia's Enemies guide, and fixes its quest states; pack 0.8 draws the explored map live for Symphony of the Night (both castles, with where Alucard is) and Order of Ecclesia (18 areas), and puts HELP in the ⚙ menu; pack 0.9 draws it for Harmony of Dissonance (both castles), Circle of the Moon and Aria of Sorrow; pack 0.10 for Portrait of Ruin (10 areas) | Live: [packs/castlevania](../packs/castlevania/README.md), as in Castlevania Companion |
| Golden Sun | Golden Sun and The Lost Age (GBA), Dark Dawn (DS) | Read live: Djinn (set or on standby), party, Psynergy items, summon tablets, enemy HP (GBA); the story path ticks itself ([GS pack](../packs/gs/README.md)) |
| Shining Force | Shining Force I and II (Genesis, USA) | Live: [packs/sf](../packs/sf/README.md) |
| Spyro | Spyro the Dragon, Spyro 2, Year of the Dragon (PS1, USA) | Live: [packs/spyro](../packs/spyro/README.md) |
| Crash Bandicoot | Crash Bandicoot, Crash Bandicoot 2: Cortex Strikes Back, Crash Bandicoot 3: Warped (PS1, USA) | Live: [packs/crash](../packs/crash/README.md) |
| Digimon World | Digimon World 1, 2 and 3, Digimon Digital Card Battle (PS1, USA) | Live: [packs/digimon](../packs/digimon/README.md) |
| Resident Evil | Resident Evil 2, Leon's disc (PS1, USA) | Live: [packs/re](../packs/re/README.md) |
| Zelda | The Legend of Zelda, Zelda II (NES), A Link to the Past (SNES), Link's Awakening DX, Oracle of Ages, Oracle of Seasons (GBC); USA | Live: [packs/zelda](../packs/zelda/README.md) |
| Metroid | Metroid (NES), Metroid II (GB), Super Metroid (SNES), Metroid Fusion and Zero Mission (GBA), Metroid Prime Hunters (DS); USA | Live: [packs/metroid](../packs/metroid/README.md), built into Metroid Companion; the one app gets it once the pack is in the catalog |

## Versions

- **NES cartridge RAM without a battery** (in Metroid Companion 0.1; the next builds of the other apps get it): the
  app reads 6000-7FFF from the NES core's memory map too, so games like Metroid that keep their state there are read.
  Battery games read the same bytes as before.
- **Fixes** (in Castlevania Companion 0.1; the next Retro Companions and Mega Man Companion builds get them): PS1 games
  had no memory card, because PCSX ReARMed's `pcsx_rearmed_memcard1` option was never set, so they could not save in the
  game; slot 1 now holds a card kept as the game's save (`.srm`), slot 2 none. Genesis: clownmdemu runs as an American
  console (`clownmdemu_overseas_region`, `clownmdemu_tv_standard`), so region-locked USA games such as Bloodlines start,
  and a loaded save state redraws its palette (`native/clownmdemu_patch.py`) instead of showing black.
- **0.9** (themes, step T1): five themes for the library and the companion page (see Features), one
  choice for both, kept by the app; the edge tab and shade of the sliding page follow it. A franchise app names the theme
  it starts in. Tab icons for packs (`"icon"`; the Castlevania pack 0.4 uses them). The packs' own styles now take their
  colours from the theme. From Metroid Companion 0.10 a franchise app offers only Modern Slate and its own
  theme (the one app keeps all of them); a saved theme the app no longer offers falls back to its own (`Themes.offered`,
  `themes()` on the page bridge).
- **0.9** (franchise step F2): Game Boy
  and Game Boy Color games with SameBoy (MIT): `.gb` and `.gbc` files, battery saves and the cartridge clock, save
  states, RetroAchievements (GB or GBC by the cartridge's Color flag), Game Genie and GameShark codes. Packs match a Game
  Boy game by its header title and, on Color-era cartridges, its game code (`"system": "gb", "header": "ZELDA NAYRU",
  "code": "AZ8E"`); memory is the RetroAchievements layout ([docs/TEMPLATE.md](../docs/TEMPLATE.md)). The Zelda GBC
  pack (Link's Awakening DX and the two Oracles, moved from the Zelda GBC Companion) is built in.
- **Next version** (steps 9 to 11, not built yet): **Nintendo 64** games (`.z64`,
  `.n64`, `.v64`) on Mupen64Plus-Next with paraLLEl-RDP and paraLLEl-RSP, drawn with Vulkan (the frontend now runs
  cores that draw with Vulkan, `native/l2vk.c`, and copies each frame back to the screen as before); a phone without
  Vulkan 1.1 is told why the game won't start. The left stick is the control stick and the right stick the C buttons.
  Packs match N64 games by game code and header title; memory is RDRAM in the N64's own (big-endian) byte order.
  Then (step 11, first in Mega Man Companion 0.10) **PSP** games (`.iso`, `.cso`) on PPSSPP, also drawn with Vulkan,
  matched by the disc's serial in its PARAM.SFO; memory is the 32 MB of user memory. PPSSPP's compat.ini and the app's
  own dialog font (`native/ppge_atlas`) are copied to its folder at start; no PSP firmware is used.
- **Next version** (GameCube step, first in Metroid Companion 0.7): **GameCube** games on Dolphin (its libretro port, GPL-2.0-or-later),
  drawn with Vulkan like the N64 and PSP: `.iso` / `.gcm` discs (a GameCube `.iso` is told from a PSP one by its disc
  header) and Dolphin's compressed `.rvz`, `.gcz` and `.ciso`. Packs match a GameCube game by the game ID in its disc
  header and, if they ask, its revision (`"system": "gc", "code": "GM8E01", "revision": 0`); memory is the 24 MB of main
  RAM in the GameCube's own (big-endian) byte order. The left stick is the control stick, the right stick the C stick,
  L2 / R2 the L and R triggers and R the Z button. Part of Dolphin's Sys folder (its per-game settings and its own
  GameCube fonts) is unpacked to the core's folder once per app version; no GameCube BIOS is used. Memory cards are kept
  by Dolphin in the app's saves folder (`User/GC`), not yet copied to the save folder you chose. Wii discs come later.
  From Metroid Companion 0.8: Dolphin's pad is bound once the game is loaded (`retro_set_controller_port_device`, as
  RetroArch does; without it no button reached the game), and save states of up to 384 MB are loaded (a GameCube
  state is about 160 MB).
- **Wii step** (first in Metroid Companion 0.9): **Wii** discs on the same Dolphin core: `.wbfs`, `.iso`, `.rvz` and
  `.wia` (a Wii disc is told from a GameCube one by its header's magic word). Packs match by game ID
  (`"system": "wii", "code": "RM3E01"`) and say how the game holds the Wii Remote (`"wiimote"`: `"nunchuk"`, the
  default, `"sideways"` or `"upright"`; a game no pack reads gets the Nunchuk, except Metroid: Other M, held sideways:
  `Rom.wiimoteOf`); memory is MEM1 then MEM2 (88 MB), read in 4 KB pages as on the DS. On a pad,
  with the Nunchuk: the left stick is the Nunchuk's stick, the right stick the Wii Remote's pointer, A and B the
  remote's A and B, Start and Select its 1 and 2, L and R its minus and plus, X and Y the Nunchuk's C and Z; L2 shakes
  the Nunchuk and R2 the remote. Holding L3 makes the right stick swing the remote (`dolphin_swing_modifier`; forward and
  back are bound by `native/dolphin_patch.py`), so on Wii games L3 is no longer fast-forward. Held sideways: the d-pad
  is the remote's, A and B its 2 and 1. Dolphin is kept off the network: its host lookups fail and its HTTP requests
  (WiiConnect24's downloads) are not sent (`native/dolphin_patch.py`). No Wii system menu or NAND from a console is
  used: Dolphin makes its own empty one (`User/Wii`, beside the GameCube memory cards), where Wii games keep their saves.
- **0.9** (franchise step F1): checklist games (no ROM) in the library, opening their pack's pages with no game
  running. The same app can now be built as a franchise app with only one series' packs and systems
  ([franchises/](../franchises/README.md)); the all-in-one app is unchanged by that.
- **0.9** (step 8): PS1 games on several discs: listed as one game (from an `.m3u`, or from files named
  `(Disc 1)`, `(Disc 2)`), with a DISC choice in settings, one memory card for all discs, and the game starting on the
  disc that was in last. Save states bring back their disc. An optional PS1 BIOS file of your own (library settings,
  PS1 BIOS): checked (512 KB, a PlayStation BIOS), kept by region, and used for games of that region.
  RetroAchievements now find PS1 games in .chd files too (and multi-disc sets by their first disc); .pbp files are
  still not recognised by RetroAchievements. The Crash pack (Crash Bandicoot and Crash 3), the Digimon World pack and the Resident Evil pack (Resident Evil 2, Leon's disc) are built in.
- **0.8** (step 7, PS1): PS1 games with PCSX ReARMed (GPL-2.0-or-later) and its built-in BIOS, so no BIOS file is
  needed. Discs as .chd, .cue with its .bin tracks, or .pbp; packs match a PS1 game by the serial on its disc
  (`"serial": "SCUS-94228"`). L2 and R2 work on PS1; GameShark cheats. The Spyro pack, the first for PS1. The new character-free app icon.
- **0.7** (step 7): SNES (bsnes), GBA (mGBA) and DS (melonDS) come back, with the Mega Man X, Battle Network,
  Castlevania and Golden Sun packs and all nine Final Fantasy games. Packs match a SNES game by its header title and
  region, a GBA or DS game by its game code. On the DS only the parts of memory a pack reads are copied each tick, and
  a pack can ask for the whole ROM (`"rom": "all"`, up to 32 MB). Cheats for the three systems.
- **0.6** (plan step 6; the first release): the Shining Force pack, and the new app icon.
- **0.5** (step 5): Genesis games with the clownmdemu emulator (AGPL-3.0); packs match a Genesis game by the serial in
  its header. clownmdemu was chosen over BlastEm because it builds for arm64
  in seconds, is small and exposes work RAM (see [licenses/README.md](../licenses/README.md)).
- **0.4** (step 4): the pack catalog. **0.3**: cheat files. **0.2**: companion packs, untrusted. **0.1**: the app shell,
  NES only. None of these was released on its own.

## Credits

Written with AI assistance (Claude), like the companions. Its icon (0.6 on; the current one from 0.8 on) is an AI-generated image, made with ChatGPT (OpenAI) and supplied by the
project owner; earlier test builds used the shell's plain icon. The library borrows ideas (a ROM-folder library, a
syncable save folder) from [GBADuo](https://github.com/khumam/gba-duo); no code is taken from it. Licences:
[licenses/](../licenses/README.md).

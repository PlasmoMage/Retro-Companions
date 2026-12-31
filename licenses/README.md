# Licences

Retro Companions is licensed **GPL-3.0-or-later**; the full text is [`../LICENSE`](../LICENSE). The apps also contain
the parts below, each under its own licence.

| Part | Where it is used | Licence | Text |
|---|---|---|---|
| bsnes | SNES emulator | GPL-3.0 | [`../LICENSE`](../LICENSE) |
| SameBoy (Lior Halphon), with its open-source GBC boot ROM | Game Boy Color emulator of the Zelda GBC Companion (`apps/zelda-gbc`) | MIT | [`../apps/zelda-gbc/docs/licenses/SameBoy.txt`](../apps/zelda-gbc/docs/licenses/SameBoy.txt) |
| FCEUmm | NES emulator | GPL-2.0-or-later | [`FCEUmm-GPL-2.0.txt`](FCEUmm-GPL-2.0.txt) |
| mGBA | GBA emulator | MPL-2.0 | [`mGBA-MPL-2.0.txt`](mGBA-MPL-2.0.txt) |
| melonDS (libretro) | DS emulator | GPL-3.0 | [`../LICENSE`](../LICENSE) |
| PCSX ReARMed (libretro), with Exophase's NEON GPU and its HLE BIOS | PS1 emulator of the one app; no BIOS file is needed | GPL-2.0-or-later | [`PCSX-ReARMed-GPL-2.0.txt`](PCSX-ReARMed-GPL-2.0.txt) |
| libchdr, Zstandard, LZMA SDK, miniz, libretro-common, built into PCSX ReARMed | Reading .chd disc images, and libretro glue | BSD-3-Clause, BSD, public domain, MIT | [`PCSX-ReARMed-libraries.txt`](PCSX-ReARMed-libraries.txt) |
| clownmdemu (Clownacy), libretro port | Genesis / Mega Drive emulator of the one app (Retro Companions) | AGPL-3.0 (combined with this GPL-3.0 app under GPL-3.0 section 13 and AGPL-3.0 section 13) | [`clownmdemu-AGPL-3.0.txt`](clownmdemu-AGPL-3.0.txt) |
| clowncd, clowncommon, clownresampler, libchdr, Zstandard, LZMA SDK, miniz, dr_libs, stb_vorbis, libretro-common, built into clownmdemu | Its disc-image and audio-file support (compiled in, not used by the app) and libretro glue | ISC, BSD-3-Clause, BSD, public domain, MIT | [`clownmdemu-libraries.txt`](clownmdemu-libraries.txt) |
| SameBoy (Lior Halphon), its libretro port and its own boot ROMs | Game Boy and Game Boy Color emulator of the one app | MIT (Expat) | [`SameBoy-MIT.txt`](SameBoy-MIT.txt) |
| Mupen64Plus-Next (libretro), with Mupen64Plus-Core and rsp-hle | N64 emulator of the one app | GPL-2.0-or-later | [`Mupen64Plus-Next-GPL-2.0.txt`](Mupen64Plus-Next-GPL-2.0.txt) |
| paraLLEl-RDP and paraLLEl-RSP (Hans-Kristian Arntzen), volk (Arseny Kapoulkine) | N64 graphics (drawn with Vulkan) and the N64 signal processor | MIT (paraLLEl-RSP is MIT or LGPL-3.0; used under MIT) | [`paraLLEl-MIT.txt`](paraLLEl-MIT.txt) |
| GNU lightning, zlib, minizip, libpng, MD5, the CIC-NUS-6105 code, xxHash, Vulkan headers, libco, libretro-common, built into Mupen64Plus-Next | The N64 signal processor's code generator, compressed files, hashing and libretro glue | LGPL-3.0-or-later, zlib, Info-ZIP, libpng, BSD, BSD-2-Clause, Apache-2.0, public domain, MIT | [`Mupen64Plus-libraries.txt`](Mupen64Plus-libraries.txt) |
| PPSSPP (Henrik Rydgård and contributors), with its libretro port | PSP emulator of the one app | GPL-2.0-or-later (with the PSPSDK's BSD notice) | [`PPSSPP-LICENSE.txt`](PPSSPP-LICENSE.txt) |
| SPIRV-Cross, glslang, armips, libkirk, xBRZ, FFmpeg (LGPL parts), the ATRAC3 decoders, Vulkan Memory Allocator, zlib, zstd, libzip, libpng, libchdr, Lua, rcheevos and others built into PPSSPP | Shader translation, PSP decryption, upscaling, video and audio decoding, compressed discs | Apache-2.0, BSD, MIT, zlib, libpng, LGPL-2.1-or-later, GPL-3.0 (xBRZ, libkirk, aemu_postoffice), public domain | [`PPSSPP-libraries.txt`](PPSSPP-libraries.txt) |
| Dolphin (the Dolphin Emulator Project), with its libretro port | GameCube emulator of the one app and the Metroid app | GPL-2.0-or-later | [`Dolphin-GPL-2.0-or-later.txt`](Dolphin-GPL-2.0-or-later.txt) |
| glslang, SPIRV-Cross, Vulkan Memory Allocator, fmt, zlib-ng, zstd, LZ4, liblzma, bzip2, LZO, minizip-ng, libspng, mbed TLS, curl, ENet, SFML, libiconv, libusb, pugixml, xxHash, imgui, FatFs and others built into Dolphin; Dolphin's GameCube fonts | Shader translation, compressed discs, the console's fonts | BSD, MIT, zlib, Apache-2.0, LGPL-2.1-or-later, GPL-2.0-or-later, curl, CC0 | [`Dolphin-libraries.txt`](Dolphin-libraries.txt) |
| Roboto Condensed (The Roboto Project Authors) | The PSP's system dialogs (`native/ppge_atlas`) | OFL-1.1 | [`Roboto-Condensed-OFL-1.1.txt`](Roboto-Condensed-OFL-1.1.txt) |
| FreeBIOS (Gilead Kutnick), built into melonDS | DS BIOS replacement, so no BIOS files are needed | BSD-2-Clause | [`FreeBIOS-BSD-2-Clause.txt`](FreeBIOS-BSD-2-Clause.txt) |
| rcheevos | RetroAchievements | MIT | [`../native/rcheevos/LICENSE`](../native/rcheevos/LICENSE) |
| LLVM libc++, libc++abi, libunwind, compiler-rt builtins | C++ runtime in the native libraries | Apache-2.0 with LLVM exception | [`LLVM-Apache-2.0-with-LLVM-exception.txt`](LLVM-Apache-2.0-with-LLVM-exception.txt) |
| Pixelify Sans, Lora, Belleza | Fonts on the companion page | SIL OFL 1.1 | [`Fonts-OFL-1.1.txt`](Fonts-OFL-1.1.txt) |
| Cinzel (The Cinzel Project Authors), cut to Latin | Headings in the Gothic Classic theme | SIL OFL 1.1 | [`Cinzel-OFL-1.1.txt`](Cinzel-OFL-1.1.txt) |
| Oxanium (The Oxanium Project Authors), cut to Latin | Headings in the Arcade Neon theme | SIL OFL 1.1 | [`Oxanium-OFL-1.1.txt`](Oxanium-OFL-1.1.txt) |
| Fredoka (The Fredoka Project Authors), Google Fonts' Latin cut at weight 600 | Headings in the Sticker Album theme | SIL OFL 1.1 | [`Fredoka-OFL-1.1.txt`](Fredoka-OFL-1.1.txt) |
| Chakra Petch Bold Italic (The Chakra Petch Project Authors), cut to Latin | Headings in the Hunter Console theme | SIL OFL 1.1 | [`ChakraPetch-OFL-1.1.txt`](ChakraPetch-OFL-1.1.txt) |
| Orbitron (The Orbitron Project Authors), unmodified | Headings and tabs in the Visor HUD theme | SIL OFL 1.1 | [`Orbitron-OFL-1.1.txt`](Orbitron-OFL-1.1.txt) |
| Roboto (digits only) | Numbers on the companion page | Apache-2.0 | [`Roboto-Apache-2.0.txt`](Roboto-Apache-2.0.txt) |
| GoldenSun3DS (Exhilo62/GoldenSun-DualScreenCompanion) docs MAP_DATA.md and RAM_MAP.md (map research, read as documentation) | The Golden Sun area drawing's ROM table offsets and camera addresses in `packs/gs/area-map.js` | MIT | [`GoldenSun3DS-MIT.txt`](GoldenSun3DS-MIT.txt) |
| DSVEdit (RAM maps, read as documentation) | The Castlevania addresses in `packs/castlevania/data.js` | MIT | [`DSVEdit-MIT.txt`](DSVEdit-MIT.txt) |
| Castlevania-PoR-Dual by Jack (Nihilspire); the Harmony of Dissonance save editor | More Castlevania addresses and names in `packs/castlevania/data.js`, credited in the main README | Addresses and item names, used as facts; no code copied | — |
| Shining Force Central SF1DISASM and SF2DISASM (addresses only) | The RAM addresses, sizes and ROM table offsets in `packs/sf/data.js` | SF2DISASM is CC BY-NC 4.0 and SF1DISASM states no licence; only facts are used (addresses, sizes, bit layouts), no code or text copied, and names are read from the player's ROM | — |
| Archipelago Spyro worlds: Spyro-Archipelago (Hecster4), S2AP and S3AP (ArsonAssassin, Uroogla) (addresses and lists only) | The addresses and the level, orb, egg and skill point lists in `packs/spyro/data.js` | MIT | [`Spyro-Archipelago-MIT.txt`](Spyro-Archipelago-MIT.txt) |
| Archipelago Crash worlds: C1AP and C3AP (caioaletroca) (addresses and lists only) | The addresses and level lists in `packs/crash/data.js` | MIT | [`Crash-Archipelago-MIT.txt`](Crash-Archipelago-MIT.txt) |
| DWAP, the Archipelago client for Digimon World (ArsonAssassin) (addresses and lists only) | The addresses, recruit, chest and item lists in `packs/digimon/data.js` | MIT | [`DWAP-MIT.txt`](DWAP-MIT.txt) |
| ReGame Labs' decompilations of Digimon World 3 (dw3_decomp) and Digimon Digital Card Battle (dcb_decomp) (memory layout only) | The addresses in `packs/digimon/data3.js` and `data4.js`; no code is copied, and the names are read from the player's disc | MIT | [`ReGame-Labs-decomps-MIT.txt`](ReGame-Labs-decomps-MIT.txt) |
| Archipelago MMBN3 and CotM worlds (addresses only) | The BN3 mystery data and job list in `packs/mmbn/bn3quests.js`; Circle of the Moon's cards, magic items and boss flags in `packs/castlevania/data.js` | MIT | [`Archipelago-MIT.txt`](Archipelago-MIT.txt) |

Genesis core choice (plan step 5): clownmdemu was picked over BlastEm (GPL-3.0). BlastEm has no arm64 code
generator; its interpreted build takes 11 minutes and makes a 34 MB library that ran a test ROM at about 60% of
clownmdemu's speed. clownmdemu builds in seconds, is 820 KB and also exposes work RAM. Genesis Plus GX and PicoDrive are not used: their licences
forbid commercial use and are not GPL-compatible.

N64 core choice (plan step 10): Mupen64Plus-Next (github.com/libretro/mupen64plus-libretro-nx at 8623e49) is built
with paraLLEl-RDP and paraLLEl-RSP only. Its two other graphics plugins are left out: GLideN64 is GPL-2.0 *only*
(its LICENSE names version 2 with no "or later"), which cannot be combined with this GPL-3.0 app, and angrylion's
RDP is under the MAME licence, which forbids commercial use. `native/mupen64plus_patch.py` takes GLideN64's sources
out of the build and `native/n64_nogl.c` (GPL-3.0-or-later, written for this app) stands in for the few functions
the libretro glue calls in it. Mupen64Plus-Core's LICENSES file says "version 2", but its source files say "version 2
of the License, or (at your option) any later version", and that is the licence used here. A few files carry no
notice of their own (`mupen64plus-video-paraLLEl/rdp.cpp` and `parallel.cpp`, the dynamic recompiler's `assem_*.h`):
they come under the project's top-level GPL-2.0 text, which names no version for them, and GPL-2.0 section 9 then
lets any version be chosen. The graphics are drawn with Vulkan, so the N64 needs a phone with Vulkan 1.1.

PSP core choice (plan step 11): PPSSPP (github.com/hrydgard/ppsspp at 3a2a3fb, with its submodules), GPL-2.0-or-later,
built as its libretro core with FFmpeg compiled from its own sources with only the LGPL-2.1-or-later parts (its
`ext/ffmpeg-build/config.h`: no GPL, no non-free parts). Two things PPSSPP normally ships are left out:
`assets/ppge_atlas.zim` (the font of the PSP's system dialogs) is made from Kozuka Gothic Pro and Arial Unicode, fonts
whose licences do not allow sharing them, and the `assets/flash0` fonts stand in for Sony's own, with no licence given.
Instead the app ships its own atlas, `native/ppge_atlas`, drawn with PPSSPP's atlastool from Roboto Condensed (OFL-1.1)
and button shapes drawn for this app (GPL-3.0-or-later); its README says how. Without the flash0 fonts, a game that draws
text with the PSP's font library may show none there; neither Mega Man game showed missing text in testing. PPSSPP's `assets/compat.ini` (its own, GPL-2.0-or-later) is
shipped. `native/ppsspp_patch.py` makes a few small build and boot changes (no shader cache; the Android build seen
as Linux; a memfd for the PSP's memory). Some parts are GPL-3.0 (xBRZ, libkirk's engine, aemu_postoffice), which is
why the core can only be shared as part of a GPL-3.0 work, as this app is. No PSP firmware is used.

GameCube core choice: Dolphin's libretro port (github.com/libretro/dolphin at d53ba41, with its submodules),
GPL-2.0-or-later, built with CMake with Vulkan only and none of its desktop parts. `native/dolphin_patch.py` lets it draw
with no window surface (the app draws every core offscreen and copies the frame back) and builds it for Android as a Linux
target (no thread affinity; a memfd for the console's memory; the Triforce network link left out). The app ships part of
Dolphin's `Data/Sys` folder (its per-game settings, its own GameCube fonts made from Droid Sans under Apache-2.0, and the
Wii's shared files) as `assets/gc/sys.zip`; not its stand-in DSP ROM, as the DSP runs in high-level emulation. No
GameCube BIOS (IPL) is used: Dolphin boots the disc itself.

Source of the emulators: each is fetched by `tools/setup_toolchain.sh` at the commit it pins. FCEUmm, mGBA,
PCSX ReARMed (github.com/libretro/pcsx_rearmed at 7392607) and clownmdemu are used unmodified (clownmdemu: github.com/Clownacy/clownmdemu-libretro at a4e557c, with its submodules); bsnes gets the small additions in `native/bsnes_patch.py`, and melonDS those in `native/melonds_patch.py`
(a build fix for Android, and a fuller made-up firmware taken from melonDS 0.9.5), which `tools/setup_toolchain.sh` applies after fetching them.
SameBoy (github.com/LIJI32/SameBoy at ea667ad, the commit the Zelda GBC Companion uses) gets `native/sameboy_patch.py`:
its own cheat engine wired to the libretro cheat calls, and the cartridge RAM's memory map entry sized to the RAM. Its boot
ROMs are its own (assembled from its source with RGBDS, MIT), not Nintendo's.

The Zelda GBC Companion APK in `downloads/zelda/` is built from [`apps/zelda-gbc`](../apps/zelda-gbc); its licences (SameBoy, MIT, and the rest) are in [`apps/zelda-gbc/docs/licenses/`](../apps/zelda-gbc/docs/licenses/).

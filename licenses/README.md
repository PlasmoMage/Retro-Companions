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
| FreeBIOS (Gilead Kutnick), built into melonDS | DS BIOS replacement, so no BIOS files are needed | BSD-2-Clause | [`FreeBIOS-BSD-2-Clause.txt`](FreeBIOS-BSD-2-Clause.txt) |
| rcheevos | RetroAchievements | MIT | [`../native/rcheevos/LICENSE`](../native/rcheevos/LICENSE) |
| LLVM libc++, libc++abi, libunwind, compiler-rt builtins | C++ runtime in the native libraries | Apache-2.0 with LLVM exception | [`LLVM-Apache-2.0-with-LLVM-exception.txt`](LLVM-Apache-2.0-with-LLVM-exception.txt) |
| Pixelify Sans, Lora, Belleza | Fonts on the companion page | SIL OFL 1.1 | [`Fonts-OFL-1.1.txt`](Fonts-OFL-1.1.txt) |
| Roboto (digits only) | Numbers on the companion page | Apache-2.0 | [`Roboto-Apache-2.0.txt`](Roboto-Apache-2.0.txt) |
| DSVEdit (RAM maps, read as documentation) | The Castlevania addresses in `packs/castlevania/data.js` | MIT | [`DSVEdit-MIT.txt`](DSVEdit-MIT.txt) |
| Castlevania-PoR-Dual by Jack (Nihilspire); the Harmony of Dissonance save editor | More Castlevania addresses and names in `packs/castlevania/data.js`, credited in the main README | Addresses and item names, used as facts; no code copied | — |
| Archipelago MMBN3 and CotM worlds (addresses only) | The BN3 mystery data and job list in `packs/mmbn/bn3quests.js`; Circle of the Moon's cards, magic items and boss flags in `packs/castlevania/data.js` | MIT | [`Archipelago-MIT.txt`](Archipelago-MIT.txt) |

Source of the emulators: each is fetched by `tools/setup_toolchain.sh` at the commit it pins. FCEUmm and mGBA are
used unmodified; bsnes gets the small additions in `native/bsnes_patch.py`, and melonDS those in `native/melonds_patch.py`
(a build fix for Android, and a fuller made-up firmware taken from melonDS 0.9.5), which `tools/setup_toolchain.sh` applies after fetching them.

The Zelda GBC Companion APK in `downloads/zelda/` is built from [`apps/zelda-gbc`](../apps/zelda-gbc); its licences (SameBoy, MIT, and the rest) are in [`apps/zelda-gbc/docs/licenses/`](../apps/zelda-gbc/docs/licenses/).

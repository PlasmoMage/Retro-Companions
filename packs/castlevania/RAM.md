# Castlevania pack: RAM notes

Offsets are the app's (and RetroAchievements'): DS main RAM = address − 0x02000000; GBA EWRAM = 0x08000 + (address − 0x02000000).

Sources: DSVEdit's RAM maps (MIT, LagoLunatic), Nihilspire's Castlevania-PoR-Dual RAM map, the Archipelago
Circle of the Moon client, and the Harmony of Dissonance save editor. Every status address was read in the game with
`out/host/probe` (`tools/build_native.sh host`) on the USA ROMs. The values in the last column were seen there.

| Game | What | Address | Seen |
|---|---|---|---|
| DoS | level, HP/max, MP/max | 020F740C, 020F7410/12, 020F7414/16 | 2, 132 max, 48/88 |
| DoS | worn red / blue soul (index within its type) | 020F7418 / 1A | Skeleton (4), Armor Knight (3) |
| DoS | souls owned: 4-bit counts by soul index, low nibble first | 020F70D0 | Skeleton, Armor Knight, Golem |
| DoS | game state (2 in play) | 020C07E8 | 2 |
| PoR | level, HP/max, MP/max, gold | 02112168, 0211216C/6E, 02112170/72, 021121C4 | 1, 128/128, 80/80, 1500 |
| PoR | game state (2 play, 7 pause), area | 020F6284, 02111785 | 7, 0 |
| OoE | level, HP, MP, hearts (each current/max) | 021002B0, B4/B6, B8/BA, BC/BE | 1, 128/128, 80/80, 50/50 |
| OoE | gold, area, game state (2 in play) | 02100310, 020FFCB9, 021516D0 | 1500, 2 (Ecclesia), 2 |
| OoE | owned items: byte at 021003E8 + id + 1, low nibble count, 0x10 ever owned | 021003E8 | Lizard Tail, Glyph Union, 2 Potions |
| AoS | level, HP, MP, max HP, max MP | 02013279, 0201327A, 7C, 7E, 80 | 1, 320, 80, 320, 80 |
| AoS | red souls: 4-bit counts | 0201331C | Winged Skeleton 1 |
| AoS | game state (4 in play) | 02000010 | 4 |
| HoD | level, HP, MP, max HP, max MP, max hearts, hearts | 0201877C, 0201854E, 50, 02018786, 88, 8A, 94 | 1, 50, 100, 50, 100, 30, 10 |
| HoD | game state (3 in play) | 0200000C | 3 |
| CotM | HP, MP, hearts | 0202562E, 36, 3C | 100, 100, 25 |
| CotM | max HP, max MP, max hearts | 02025632, 3A, 3E | 160, 160, 62 after level was set to 7 (the pause screen recomputes them) |
| CotM | level, EXP | 02025664, 02025668 | poked 7 and 33: the pause screen showed LV 7, EXP 33 |
| CotM | game state (6 in play) | 020045D8 | 6 |

From the sources and not yet seen changing in a game: the boss flags, quest and villager states, PoR skills, OoE
glyphs past the first ones, AoS blue/yellow/ability souls, HoD relics, spell books, whip and furniture bits, CotM cards
and magic items. Name lists come from each game's own text table (names.js, written by a script from RAM and ROM).

## Order of Ecclesia and melonDS's made-up firmware

With no firmware.bin, libretro's melonDS made up a firmware whose Wi-Fi calibration block was blank (all 0xFF, bad
CRC). OoE stopped after its intro: a Wi-Fi icon on the top screen, a black lower screen, no input taken. melonDS
0.9.5 fills that block, the user settings and the access-point slots. `native/melonds_patch.py` puts its code in.
Afterwards OoE reached the name screen and played.

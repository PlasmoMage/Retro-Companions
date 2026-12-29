# Final Fantasy pack: memory notes

All twenty-five games are read live (`live.js`); what is not read stays a checklist ticked by hand.

The addresses below were mapped for this pack with `tests/probe.c` on the USA ROMs (Rev 1 for the SNES games): write a value with
`poke`, open the game's own menu, and read what it shows. Nothing was copied from other notes or the ROM; some fan notes
listed similar addresses as leads, and the probe confirmed them. Offsets are into work RAM (SNES 7E0000 = 0), the NES
CPU's address space, GBA IWRAM 0-7FFF and EWRAM from 8000, or PS1 and DS main RAM from 0, like everywhere else in this repo. GBA games were checked
with save files of the user's own (IV, V, VI Advance and Tactics Advance) or a new game (Dawn of Souls).

## Final Fantasy II (SNES, USA Rev 1): header `FINAL FANTASY 2`, LoROM

Checked in Baron Castle with the field menu (main menu and Item screen).

| Offset | What | How it was checked |
|---|---|---|
| `1000`-`113F` | Party: 5 slots of 0x40 bytes, slot 0 first. Empty slot: byte +00 is 0 | Kain written into slot 2 showed in the menu |
| +00 | Character, low 6 bits (the top two bits changed nothing on screen): 1 Cecil, 2 Kain, 3 Rydia, 4 Tellah, 5 Edward, 6 Rosa, 7 Yang, 8 Palom, 9 Porom, 10 Tellah, 11 Cecil (Paladin), 12 Tellah, 13 Yang, 14 Cid, 15 Kain, 16 Rosa, 17 Rydia (adult), 18 Edge, 19 FuSoYa, 20 Kain, 21 Golbez, 22 Anna | each value written, the name read in the menu |
| +01 | Job, low 4 bits: 0 Dark Knight, 1 Dragoon, 2 Caller, 3 Sage, 4 Bard, 5 White Wizard, 6 Karate, 7 Black Wizard, 8 White Wizard (Porom), 9 Paladin, 10 Chief, 11 Caller (adult), 12 Ninja, 13 Lunar | each value written, the job and portrait read |
| +02 | Level | 42 written, 42 shown |
| +07, +09 | HP, most HP (u16) | 100 written, 100 shown |
| +0B, +0D | MP, most MP (u16) | as HP |
| `1440`-`149F` | Bag: 48 pairs of [item, count] | items written, names read on the Item screen |
| `16A0` | Gil, 3 bytes little-endian | 12345 written, 12345 GP shown |

Story items read by the pack (item number: name on the Item screen): F0 SandRuby, EF Baron (key), F4 TwinHarp,
F1 Earth (crystal), F2 Magma (key), F3 Luca (key), F5 Darkness (crystal), F6 Rat (tail), F7 Adamant, F9 Pink (tail),
F8 Pan, FA Tower (key), C8 Crystal, EB Carrot, EC Pass, ED Whistle, EE Package. All 17 were put in the bag at once and
read back in order. Spoon and Legend Sword are equipment and stay ticked by hand, like the summons and ships.

## Final Fantasy III (SNES, USA Rev 1): header `FINAL FANTASY 3`, HiROM

Checked in Narshe at the start (Terra, Wedge, Vicks) with the main menu, the Item screen and the Espers screen.

| Offset | What | How it was checked |
|---|---|---|
| `1600`-`184F` | Characters: 16 records of 37 bytes, Terra first; 14 and 15 are the guests (Wedge, Vicks at the start) | levels and HP found by value, then written |
| +00 | Actor; `FF` when the character has not been met | records 1-13 are `FF` at the start |
| +02 | Name, 6 letters in the game's text (A-Z from 0x80, a-z from 0x9A, 0-9 from 0xB4, `FF` ends it) | letters written, shown in the menu |
| +08 | Level | 42 written, 42 shown |
| +09, +0B | HP, most HP (u16) | the three start values (63, 68, 70) found here |
| +0D, +0F | MP, most MP (u16) | Terra's 24 |
| `1850`-`185F` | Party position of each character (changing it moves or hides them in the menu); not read by the pack | |
| `1860` | Gil, 3 bytes little-endian | 12345 written, 12345 GP shown |
| `1869`-`1968` | Bag: 256 item numbers (`FF` empty) | items written, names read on the Item screen |
| `1969`-`1A68` | Their counts, same order | 5 and 7 written, shown; with the bag set to Dirk 5, Bard's Hat 2, Exp. Egg 1, X-Potion 9 (items 00, 71, E4, EA), the Item screen showed those four in that order |

Item names are read from your ROM, not kept in the pack: 256 records of 13 bytes (an icon, then 12 letters: A-Z from
`80`, a-z from `9A`, 0-9 from `B4`, `C3` ', `C4` -, `C5` ., `FE` a space, `FF` padding), at file offset `12B300` in this
ROM (bank `D2`, `B300`). The pack finds the table by its first two names (Dirk, then MithrilKnife 13 bytes on), so a copier
header does not move it. Checked: the four names above as the Item screen shows them; item `FF` is "Empty".
| `1A69`-`1A6C` | Espers, one bit each from bit 0 of `1A69`: Ramuh, Ifrit, Shiva, Siren, Terrato, Shoat, Maduin, Bismark, Stray, Palidor, Tritoch, Odin, Raiden, Bahamut, Alexandr, Crusader, Ragnarok, Kirin, ZoneSeek, Carbunkl, Phantom, Sraphim, Golem, Unicorn, Fenrir, Starlet, Phoenix | each of the 27 bits set on its own (and all with one cleared), the esper read on the Espers screen |
| +1E (character) | The esper worn, in the order of the bits above; `FF` none | Terra's set to 1 with Ramuh and Ifrit owned: the Espers screen showed Ifrit worn |
| `1A6E`-`1CF5` | Spells: 12 rows of 54 bytes, one per character (Terra first, by character number), one byte per spell: 0 not started, 1-99 percent learned, `FF` learned. Spell order: Fire, Ice, Bolt, Poison, Drain, Fire 2, Ice 2, Bolt 2, Bio, Fire 3, Ice 3, Bolt 3, Break, Doom, Pearl, Flare, Demi, Quartr, X-Zone, Meteor, Ultima, Quake, W Wind, Merton, Scan, Slow, Rasp, Mute, Safe, Sleep, Muddle, Haste, Stop, Bserk, Float, Imp, Rflect, Shell, Vanish, Haste2, Slow2, Osmose, Warp, Quick, Dispel, Cure, Cure 2, Cure 3, Life, Life 2, Antdot, Remedy, Regen, Life 3 | Terra's Fire set to 50, Ice to `FF` and Cure (her `FF`) to 0: the Magic screen showed "Fire ...50%", Ice learned and no Cure |

## Final Fantasy V (Final Fantasy Anthology, PS1, USA): serial `SLUS-00879`

Checked with the user's memory card save (Interdimensional Rift, 40:05). The PS1 game keeps the SNES game's memory at
`2E000`, so the offsets below are `2E000` + the SNES address. Text: A-Z `02`-`1B`, a-z `1C`-`35`, `FF` ends.

| Offset | What | How it was checked |
|---|---|---|
| `2E500` | The four party members, 0x50 bytes each: +00 who (low 3 bits: 0 Bartz, 1 Reina, 2 Galuf, 3 Faris, 4 Krile), +01 job, +02 level, +06 HP, +08 most HP, +0A MP, +0C most MP | levels 51, 50, 51, 51, HP 3878, 3631, 3741, 3832 and MP as on the load screen and in the menu |
| `2E947` | GP (3 bytes) | 1499512 |
| `2E990` | The five names, 6 letters each | Bartz, Reina, Galuf, Faris, Krile |

Jobs and abilities, checked on the same save (every job mastered) by writing values and reading the Job and Ability
screens:

| Offset | What | How it was checked |
|---|---|---|
| `2E843` | Jobs: 0x2C bytes per party member (party order), 22 u16 in the job order below, as on the GBA (level in the top 4 bits, ABP in the low 12) | Bartz's Knight written as `2005` and Monk as `3107`: "L2- 5/ 50" and "L3-263/ 60"; Reina's Monk (`2E871`) as `2005`: "L2- 5/ 45"; the save's levels match the screen for all 22 jobs ("MASTER!") |
| `2E8F3` | Abilities learned, one byte per member | Bartz 100; 42 written for Reina, shown as "Learned: 42" |
| `2E8F7` | Abilities learned: 20 bytes per member, highest bit first | each of the 160 bits set on its own, the ability read in the list. The commands are in the GBA's numbering less one (bit 5 Guard, 6 Kick, 7 Store, 8 Chkra ... 42 Mimic); the support abilities are the GBA's number less 0x18 (`68` EqShield ... `88` Dash); the magic levels sit eight apart: Sword `30`-`35`, White `38`-`3D`, Black `40`-`45`, Time `48`-`4D`, Summn `50`-`54`, Red `58`-`5A`, Redx2 `60`, Blue `61` |
| +17, +18 (member) | The abilities in command slots 2 and 3, by the GBA's numbers | the save's `91`, `43` showed 2-handed, Time; `8B`, `2C` and `4D` written showed HP+10%, Sword and Blue |

Names in this translation, by GBA number: 06 Guard, 07 Kick, 08 Store, 09 Chkra, 0A Flee, 0B Steal, 0C Mug, 0D Jump,
0E Lance, 0F Dustb, 10 Twin, 11 Throw, 12 Sslap, 13 $toss, 14 Fdraw, 15 Critt, 16 Aim, 17 Sshot, 18 Call, 19 Check, 1A View,
1B Tame, 1C Cntrl, 1D Catch, 1E Free, 1F Mix, 20 Drink, 21 Recvr, 22 Rvive, 23 Earth, 25 Hide, 26 Ready, 28 Sing, 29 Flirt,
2A Dance, 2B Mimic, then Sword, White, Black, Time, Summn, Red, Redx2, Blue, and 80 EqShield, 81 EqArmor, 82 EqRibbon,
83 EqSword, 84 EqLance, 85 EqKatana, 86 EqAxe, 87 EqBow, 88 EqWhip, 89 EqHarp, 8A Footwork, 8B HP+10%, 8C HP+20%, 8D HP+30%,
8E MP+10%, 8F MP+30%, 90 Barefist, 91 2-handed, 92 2-swords, 93 Medicine, 94 Cover, 95 Counter, 96 Swrdgrab, 97 Learning,
98 Magiwall, 99 Berserk, 9A Caution, 9B Firstatk, 9C Secret, 9D Antitrap, 9E Findhole, 9F EqRod, A0 Dash. Highest job
levels as on the GBA for the 20 shared jobs; Mime 1.

Jobs, read in the menu after writing 0-21 into the four +01 bytes: 0 Knight, 1 Monk, 2 Thief, 3 Lancer, 4 Ninja, 5 Samurai,
6 Berserker, 7 Hunter, 8 Sorcerer, 9 White Mage, 10 Black Mage, 11 Time Mage, 12 Summoner, 13 Blue Mage, 14 Red Mage,
15 Trainer, 16 Chemist, 17 Geomancer, 18 Bard, 19 Dancer, 20 Mime, 21 Bare (the menu shortens some names).

## Final Fantasy Origins (PS1, USA): serial `SLUS-01541`

Checked with the user's memory card saves: Final Fantasy files 3 (Pravoka) and 7 (Temple), Final Fantasy II file 1
(Mysidia, 35:55), the second one loaded twice from a fresh start. Each game runs its own program, so the two blocks are
never valid together.

| Offset | What | How it was checked |
|---|---|---|
| `BDE54` | Final Fantasy: four characters of 0x50 bytes: +00 name (8; A-Z `A1`-`BA`, a-z `BB`-`D4`, `FF` ends), +08 class, +0A level, +0C experience (u32), +10 HP, +12 most HP, +14 spell charges now for levels 1-8, +1C most charges | levels, HP and charges as in the menu for both saves; letters written into two names; classes 0-11 written and read in the menu (Warrior, Thief, Monk, Red Mage, White Mage, Black Mage, Knight, Ninja, Master, Red Wizard, White Wizard, Black Wizard) |
| `BE070` | Final Fantasy: gil (u32); `BE078` steps | 509749 and 17172 |
| `AF5EA` | Final Fantasy II: four characters of 0x76 bytes: +00 name (8; A-Z `0A`-`23`, a-z `24`-`3D`, `FF` ends), +08 HP, +0A most HP, +0C MP, +0E most MP | Firion 3337, Maria 2936, Gus 4326, Leon 1391 and their MP as in the menu |
| `AF7C4` | Final Fantasy II: gil (u32) | 709411 |

## Final Fantasy Tactics (PS1, USA): serial `SCUS-94221`

Mapped first on a new game played to the battle at Gariland (Chapter 1), then checked with the user's second memory
card (File 01, Bed Desert, Ramza Lv 99, 99:04).

| Offset | What | How it was checked |
|---|---|---|
| `57F74` | The roster, 20 units of 0x100 bytes (16-19 guests): +01 the slot's number (`FF` empty), +02 job, +16 level, +17 Brave, +18 Faith, +BE name (A-Z `0A`-`23`, a-z `24`-`3D`, `FE` ends) | Ramza Lv 1, Brave 70, Faith 70 on the battle preparation screen; the six recruits and Delita (slot 16) by name; in the save, all 16 units with level, Brave and Faith as on the Formation screen |
| `577CC` | War Funds (u32) | 35975 on the world map; writing `01` into the low byte showed 35841 |

Jobs (+02), each written into a unit on the world map and read on the Formation screen: `4A` Squire, `4B` Chemist,
`4C` Knight, `4D` Archer, `4E` Monk, `4F` Priest, `50` Wizard, `51` Time Mage, `52` Summoner, `53` Thief, `54` Mediator,
`55` Oracle, `56` Geomancer, `57` Lancer, `58` Samurai, `59` Ninja, `5A` Calculator, `5B` Bard, `5C` Dancer, `5D` Mime;
and the special ones in the save: `16` Engineer, `1A` Hell Knight, `1E` Holy Knight, `1F` Temple Knight, `29` Heaven
Knight, `48` Holy Dragon, `60` Red Chocobo, `91` Steel Giant. Other special jobs (Ramza's own early on, for one) show no
job on the page.

Not read: HP and MP (worked out from job and gear), the chapter.

## Final Fantasy VI (Final Fantasy Anthology, PS1, USA): serial `SLUS-00900`

The user's save (Lv 99 throughout, 19:03) is listed on the load screen but the game calls it broken, so this is a new
game played into Narshe, with the save's character records, GP, items and espers written into its memory. The PS1
game keeps the SNES game's memory at `2E000`, laid out as on the SNES (see Final Fantasy III above); the save keeps the
same block from `1400` on.

| Offset | What | How it was checked |
|---|---|---|
| `2F600` | The 16 characters, 37 bytes each, as on the SNES (+00 actor, `FF` not met; +02 name, 6 letters; +08 level, +09 HP, +0B most HP, +0D MP, +0F most MP; the top two bits of most HP and MP are flags) | Terra Lv 3, HP 55/63, Wedge and Biggs (slots 14, 15) Lv 2, HP 68 and 61, as in the first battle; with the save's records written in, Terra HP 9999, MP 999/999 in battle |
| `2F860` | GP (3 bytes) | 3000 at the start, 3096 after a battle that found 96 GP; 9999999 in the save |
| `2F869` | Items, as on the SNES (256 numbers, counts 0x100 later) | the save's bag written in: Tonic, Potion, X-Potion, Tincture, 99 each, in the battle Item list; Dirk 5, Bard's Hat 2, Exp. Egg 1, X-Potion 9 written, the same on the menu's Item screen |
| `1A26D4` | The names of all 256 items, each ended by `FF`, in this translation's spelling (Dirk, MythrilKnife ... Empty): letters as below, `7F` a space, `63` ', `64` -, `65` . | in every dump taken on the field and in the Item menu; at the title screen it is not there. A second copy with an icon byte before each name (and `9F` for a space) was at `1C96B1` in another dump; the pack looks for "Dirk" when `1A26D4` does not hold the list, and keeps the names once found |
| `2FA69` | Espers, one bit each, as on the SNES | Ramuh and Ifrit set: both listed on the Espers screen (the menu opens once an esper is owned) |
| +1E (character) | The esper worn, as on the SNES | Terra's set to 1: the Espers screen showed Ifrit worn |
| `2FA6E` | Spells, as on the SNES (12 rows of 54 bytes, 0 / 1-99 percent / `FF` learned) | Terra's Fire set to 50 and Ice to `FF`: "Fire ...50%" and Ice on the Magic screen |

Letters: A-Z `20`-`39`, a-z `3A`-`53`, 0-9 `54`-`5D`, `5E` !, `5F` ?, `FF` ends (a name written as "Te019!" showed in
battle).

## Final Fantasy IV (Final Fantasy Chronicles, PS1, USA): serial `SLUS-01360`

Checked with the user's memory card save (22:20). The PS1 game keeps the SNES game's memory at `D0000`, laid out as on
the SNES (Final Fantasy II above), with the same character, job and item numbers.

| Offset | What | How it was checked |
|---|---|---|
| `D1000` | Five party slots of 0x40 bytes, as on the SNES | Cecil Paladin Lv 69 HP 5325, Kain Dragoon 69 5053, Edge Ninja 69 4231, Rosa White Mage 67 3915, Rydia Summoner 65 2726, and MP, as in the menu |
| `D1440` | The bag, [item, count] pairs | in the order of the Item screen (HiPotion 99, Ether1 37 ...) |
| `D16A0` | Gil (3 bytes) | 7602275 |

Jobs, written into the slots and read in the menu (it shortens them): 0 Knight (Dark Knight), 1 Dragoon, 2 Summoner,
3 Sage, 4 Bard, 5 White Mage, 6 Monk, 7 Black Mage, 8 White Mage, 9 Paladin, 10 Engineer, 11 Summoner, 12 Ninja,
13 Lunar. Story items written into the bag and read on the Item screen (8 letters at most): Sand Ruby, Baron Key, Twin
Harp, Earth (Crystal), Magma (named Magma Key on the page, as on the SNES), Necklace, Dark (Crystal), Rat Tail, Adamant,
Pink Tail, Pan, Tower Key, Crystal, Gysahl, Pass, Whistle, Bomb Ring.

## Final Fantasy III (DS, USA): game code `AFFE`, header `FF3`

Checked with the user's save (Lv 7 Freelancers, 1:20:49). Offsets are into DS main RAM (bus address 0x02000000 = 0).
The addresses stayed the same after walking on the map and after a second boot that loaded the save at another moment.

| Offset | What | How it was checked |
|---|---|---|
| `993D9` | The four heroes, 0x2EC bytes each: +00 name (ASCII, 0 ends), +0D who (0-3), +0E level, +17 HP (u32), +1B most HP (u32) | Luneth, Arc, Refia, Ingus, Lv 7, HP 91/91, 99/99, 98/98, 96/96, as in the menu |
| `994D4` (+FB) | Job | Luneth changed to Warrior in the Job menu: 0 became 2; Monk 3, White Mage 4. Then 0-22 written into the four and read in the menu (list below) |
| `9AC90` | Gil (u32) | 5138; 12345 written showed 12345 in the menu. `2CCB90` holds a copy for the screen |

Jobs: 0 Freelancer, 1 Onion Knight, 2 Warrior, 3 Monk, 4 White Mage, 5 Black Mage, 6 Red Mage, 7 Ranger, 8 Knight,
9 Thief, 10 Scholar, 11 Geomancer, 12 Dragoon, 13 Viking, 14 Dark Knight, 15 Evoker, 16 Bard, 17 Black Belt, 18 Devout,
19 Magus, 20 Summoner, 21 Sage, 22 Ninja. Magic is charges per spell level (shown in the menu as now/most), not MP, so
it is not read.

## Final Fantasy Crystal Chronicles: Echoes of Time (DS, USA): game code `CFIE`, header `FFCC EOT`

Checked with the user's save. The `.duc` file holds a no$gba save, packed: after the 500-byte Action Replay header,
"NocashGbaBackupMediaSavDataFile", then "SRAM", a flag (1 packed), the packed size, the full size (512 KB) and the
data (00 ends; 01-7F copy that many bytes; 80 then a byte and a 16-bit count: that byte repeated; 81-FF repeat the next
byte N-80 times). Unpacked, the game loaded it. Offsets are into DS main RAM; they stayed the same after a second boot.

| Offset | What | How it was checked |
|---|---|---|
| `123060` | The party, 0x23C bytes each: +00 HP (u32), +16 MP, +18 most MP, +5B level, +5C name (UTF-16, 0 ends) | Yuri Lv 72 HP 400 MP 477/477 on the Status screen; Luciano, Matías, Del Sin Lv 99 with HP 401, 739, 217 as on the party bars |
| `123788` | Gil (u32) | 8083754 on the menu; 12345 written showed 12345 (`11CE50` holds a copy for the screen: writing it changed nothing) |

+04 holds a smaller HP (508 for Matías, whose bar shows 739): most HP is worked out with the gear, so it is not shown.

## Final Fantasy Fables: Chocobo Tales (DS, USA): game code `AEHE`, header `CHOCOBOTALES`

Checked with the user's save ("Mitch", 22:13:22). The cartridge save starts with "!CHOCOBO" four times; main RAM holds
the same data from save offset 0x38 on, at `A33F8` (so the save's offset 0 is `A33C0`; `A33C0`-`A33F7` stay 0). The
game's own screens read it there. The same address after a second boot.

| Offset | What | How it was checked |
|---|---|---|
| `A33F8` | Play time in seconds (u32), as last saved | 80002 = 22:13:22, as on the file screen; it does not count up while playing |
| `A33FC` | The player's name (UTF-16, 0 ends) | Mitch; on the title screen it holds CHOCO with no play time |
| `A349C` | Pop-Up Duel cards held, one bit each, 16 bytes | 122 bits set, and the Cards screen says 122/122; clearing `A349E` made it 114/122 |

## Final Fantasy IV (DS, USA): game code `YF4E`, header `FF4`

Checked with the user's save (slot 1: Tower of Babil, Cecil and Rosa Lv 33, Kain and Rydia Lv 32, Yang Lv 22, 111148 gil).

| Offset | What | How it was checked |
|---|---|---|
| `D6140` | One record per character, 0x1C0 bytes, by number (0 Cecil as Dark Knight, 1 Cecil as Paladin, 2 Kain, 3 Rosa, 4 and 5 Rydia, 6 Tellah, 7 Porom, 8 Palom, 9 Edward, 10 Yang, 11 Cid, 12 Edge, 13 FuSoYa, 14 Golbez): +04 level, +0E most HP, +10 HP, +18 MP, +1C most MP | Cecil: 42 written to +04 showed Lv 42; 1001 to +0E showed 1001/1001; 512 to +10 showed 512/1918; 10 to +18 showed MP 10. +1C equals most MP on the X menu for all five, but writing it changed nothing (the game works it out again) |
| `D60D0` | Who is in the party, 0x14 bytes a place: +00 number, +01 level, then HP and MP as saved | Rydia, Yang, Cecil, Kain, Rosa, as on the X menu. Writing it changed nothing on the menu; a quicksave wrote it again from the live party, so it follows the last save |
| `D8288` | Gil (u32) | 111148 on the X menu; writing its low byte showed 111153 (`D6134` and `139050` hold copies: writing them changed nothing) |

The party list the X menu reads was not found (no list of the five numbers in memory, and no party flag in the records),
so the companion shows the party as last saved, with each one's level, HP and MP as they are now. At the title screen
the list is all zeros; the companion then reads nothing.

## Final Fantasy: The 4 Heroes of Light (DS, USA): game code `BFXE`, header `4HEROSLIGHT`

Checked with the user's save (an early one: Brandt alone, level 1, 0 gold). `DC6B0` holds the cartridge save as it is
laid out on the card (8151 of its first 8192 bytes equal to the save file). States saved after the save is loaded
would not load again in the probe, so every check starts from the title screen and loads the save.

| Offset | What | How it was checked |
|---|---|---|
| `DC782` | The heroes, 0x128 bytes each (Yunita, Brandt, Jusqua, Aire): +00 HP, +02 most HP, +0A name (UTF-16, 0 ends) | Brandt HP 30/30 on the field; 17 written to +00 showed HP 17, 80 written to +02 showed 80 after the slash |
| `DE18C` | Gold (u32) | 1420 zero words near the save each written with a different number; the gold box on the X menu showed 2182, the one written here |

The level was not found (no byte in Brandt's record changed the Lv. 1 on the field), so it is not shown.

## Final Fantasy Tactics A2: Grimoire of the Rift (DS, USA): game code `A6FE`, header `FFTA2-NA`

Checked with the user's save (slot 1: Luso Lv 23, clan Gully, 13 members). Letters: A-Z from 0x02, a-z from 0x1C, 0 ends.

| Offset | What | How it was checked |
|---|---|---|
| `12B0B8` | The clan's name | Gully, as on the clan screen |
| `12B0CC` | The units in roster order, 0x11C bytes each (level 0: no unit): +00 a typed name (Luso's), +59 who (1 Luso, 2 Cid, 3 Adelle, 4 Hurdy, 5 Vaan, 6 Penelo, 9 Illua, 18 Ewen, 19 Lennart; recruits have other numbers), +5D roster number, +6E level, +88 HP, +8A most HP, +8C MP, +8E most MP | The 13 levels, HPs and Luso's MP 0/128 as on the units' pages (paged with R); 356 written to Luso's HP showed 356/262 |
| `12D6FC` | Gil (u32), then clan points (u32), then the four talents (Negotiation, Aptitude, Teamwork, Adaptability, a byte each) | 7552 gil, 1861 CP, talents 73, 99, 81, 99, as on the clan screen |

The other units keep stray bytes where Luso's name is, so a name counts only when it reads as letters. Recruits the
companion has no name for show as Clan member. Jobs were not mapped: writing the bytes that looked like a job
changed the page in ways that did not fit, so no job is shown.

## Final Fantasy XII: Revenant Wings (DS, USA): game code `AXFE`, header `FFXIIREWINGS`

Checked with the user's save (Clan Galbana, chapter 10, 1,174,255 gil, every leader at level 99).

| Offset | What | How it was checked |
|---|---|---|
| `73618` | Gil (u32) | 1174255, as on the load screen; the only place in memory with that number. No in-game screen after loading shows gil, so it was not written and read back |
| `73624` | The clan's name (ASCII, 0 ends) | Galbana, as on the load screen |
| `73644` | The leaders who have joined (u16 each, 0 ends): 1 Vaan, 2 Penelo, 3 Balthier, 4 Fran, 5 Kytes, 6 Filo, 7 Llyud, 8 Basch, 9 Ashe | 1, 2, 5, 6, 7, 3, 4, 8, 9: the order the Equip pages show when paged with the arrow. Writing it on the airship did not change the menu already built, so the match is by order only |

Levels and HP are worked out from experience and gear (the experience is stored, at `6CECC` on, 0x30 bytes apart,
but capped differently for each leader), so they are not shown.

## Final Fantasy Crystal Chronicles: Ring of Fates (DS, USA): game code `AFXE`, header `FFCC ROF`

Checked with the user's save (file 1: Lv 27/26/27/29). The game code is the same as Tactics Advance's on the GBA; the
system tells them apart.

| Offset | What | How it was checked |
|---|---|---|
| `12F19C` | The party, 0x9A4 bytes each (no name: no one): +00 HP, +0A SP, +0C most SP, +0E level, +984 name (ASCII, 0 ends) | Yuri, Alhanalem, Gnash, Meeth with levels 27, 26, 27, 29 as on the load screen; HP 256, 224, 251, 274 as on the field; Yuri's SP 228/228 and level 27 on the START menu |
| `131820` | Gil (u32) | 4410 on the START menu; writing its low byte showed 4403 (`12648C` and `12BA58` hold the same number: writing them changed nothing) |

+04 holds a most HP smaller than the HP for Gnash (229 against 251): it is worked out with the gear, so it is not shown.

## Final Fantasy VIII (PS1, USA): serials `SLUS-00892`, `SLUS-00908`, `SLUS-00909`, `SLUS-00910`

Checked with disc 1 and the user's memory card (save 05, Deling City, 6:57). The game keeps its save data in RAM as on
the card: card block + 0x17C is RAM `77374`. Text: `45`-`5E` are A-Z, `5F`-`78` a-z, `3B` a dot, `20` a space, `00`
ends.

| Offset | What | How it was checked |
|---|---|---|
| `7737A` | Always `FF 08` in every save on the card: used to tell the game is running | |
| `77390`, `7739C` | Squall's and Rinoa's names (12 letters) | the names the user chose, as in the menu |
| `773C8` | 16 GFs of 0x44 bytes (Quezacotl ... Eden): +00 name, +11 owned (1) | the save has 1 for Quezacotl, Shiva and Ifrit, as on the GF screen; 1 written for Siren and Brothers made them appear |
| `77808` | 8 characters of 0x98 bytes: +00 HP now, +04 experience (a level every 1000), +08 who it is (0 Squall, 1 Zell, 2 Irvine, 3 Quistis, 4 Rinoa, 5 Selphie, 6 Seifer, 7 Edea; 8 Laguna, 9 Kiros, 10 Ward in records 0, 1 and 5 during the dreams, seen in a Laguna save), +10 32 magic slots of [id, count] | HP 297, 405, 292, 241, 170, 653 and levels 8, 8, 8, 8, 13, 11 as in the menu; Zell's Blizzaga 80, Blizzard 100 |
| `77E6C` | The party: three record numbers, `FF` empty | 01 03 05: Zell, Quistis, Selphie |
| `77E84` | Gil (u32) | 5000 |
| `78658` | 77 cards of levels 1-7, one byte each: the count in bits 0-6 | 42 counted = 41 monster + 1 boss on the Card screen |
| `786A5` | 33 rare cards of levels 8-10: who holds each, `F0` the player | four `F0`: Angelo, MiniMog, Ifrit, Zell, as on the Card screen |
| `786C6` | 33 bits: rare cards seen (only shown on the Card screen) | |

Magic ids (read on the Magic screen after writing 1-64 into Zell's slots): 1 Fire, 2 Fira, 3 Firaga, 4 Blizzard, 5
Blizzara, 6 Blizzaga, 7 Thunder, 8 Thundara, 9 Thundaga, 10 Water, 11 Aero, 12 Bio, 13 Demi, 14 Holy, 15 Flare, 16
Meteor, 17 Quake, 18 Tornado, 19 Ultima, 20 Apocalypse, 21 Cure, 22 Cura, 23 Curaga, 24 Life, 25 Full-life, 26 Regen,
27 Esuna, 28 Dispel, 29 Protect, 30 Shell, 31 Reflect, 32 Aura, 33 Double, 34 Triple, 35 Haste, 36 Slow, 37 Stop, 38
Blind, 39 Confuse, 40 Sleep, 41 Silence, 42 Break, 43 Death, 44 Drain, 45 Pain, 46 Berserk, 47 Float, 48 Zombie, 49
Meltdown, 50 Scan, 51 Full-cure, 52 Wall, 53 Rapture, 54 Percent, 55 Catastrophe, 56 The End. The card order is the
Card screen's (all 110 shown after writing every count and the seen bits).

Not read: the disc (the save's own copy is only refreshed when saving), max HP (worked out from junctions, not kept),
the SeeD rank. Discs 2-4 are matched by serial but were not run.

## Final Fantasy IX (PS1, USA): serials `SLUS-01251`, `SLUS-01295`, `SLUS-01296`, `SLUS-01297`

The user's save (disc 1, Dali, 99:55) would not load in the emulator: the memory card read stops at 0% whatever the core
options (its built-in BIOS, as no BIOS file is used). The card does not hold the save as RAM does (it is packed), but
the nine character records are the same, so they were written from the card into a new game (Prima Vista, 4 minutes in)
and read in its menu. Text: byte + 0x31 is the letter (A-Z `10`-`29`, a-z `30`-`49`), `FF` ends.

| Offset | What | How it was checked |
|---|---|---|
| `8B28C` | 9 characters of 0x90 bytes (Zidane, Vivi, Garnet, Steiner, Freya, three that change hands, Beatrix): +00 name, +0B level, +10 HP, +12 MP, +17 magic stones free, +18 most HP, +1A most MP, +1F magic stones | the card's records gave Zidane Lv 50, HP 3412, MP 215, stones 22/45 in the menu; 77 written at Vivi's +0B showed Lv 77 |
| `8B79C` | The party: four pointers to those records (0 empty) | the new game has only Zidane's; Garnet's, Vivi's and Steiner's written in made all four appear (the card keeps the party as four numbers instead) |
| `8B7B0` | Gil (u32) | 500 in the new game; 6028798 written showed in the menu |

Not read: abilities (each record keeps AP per ability slot, but not how much each needs), Chocobo Hot and Cold and the
Chocographs (not reachable in a new game), the disc and the place. Discs 2-4 are matched by serial but were not run.

## Final Fantasy VII (PS1, USA): serials `SCUS-94163`, `SCUS-94164`, `SCUS-94165`

Checked with disc 1 only. A new game was played to the first menu; the user's memory card save (disc 3, 70:18) cannot
be loaded without disc 3, so its save data was written into memory over the new game's, byte for byte, and read in the
game's menus. That works because the game keeps its save data in RAM exactly as on the card: card block + 0x200 is
RAM `9C6E4`, 0x10F4 bytes (the save's checksum at +0 is CRC-16/CCITT, start FFFF, result inverted, over card block
0x204-0x12F3; found by trying the usual CRC-16 forms, used only to test the disc byte). Offsets are into the 2 MB of
main RAM (0x80000000 is 0). Text is one byte a letter: byte + 0x20 is the ASCII letter, `FF` ends.

| Offset | What | How it was checked |
|---|---|---|
| `9C738` | Nine character records of 0x84 bytes: +00 the record's character (0 Cloud, 1 Barret, 2 Tifa, 3 Aeris, 4 Red XIII, 5 Yuffie, 6 Cait Sith, 7 Vincent, 8 Cid; records 6 and 7 hold 9 Young Cloud and 10 Sephiroth early on), +01 level, +0E limit level, +10 name (12 letters) | the new game's records read "Ex-SOLDIER", Barret, Tifa ...; the save's read Anthony, Cid, Barret in the menu with their levels |
| +22 | Limit Breaks learned (u16): bits 0-1 level 1, 3-4 level 2, 6-7 level 3, 9 level 4 (Cait Sith: 0 Dice, 3 Slots; Vincent: 0, 3, 6, 9) | the save's 0xCB showed Braver, Cross-slash, Blade Beam, Meteorain, Finishing Touch on the Limit screen; 0x2FF written added Climhazzard and Omnislash |
| +2C, +30 | HP, MP | the menu's 5255 and 690 for Anthony |
| +38, +3A | Most HP, most MP | 5289 and 793 |
| +3C | Experience (u32) | |
| +40 | 16 materia slots: [id, AP 3 bytes], `FF` empty; AP `FFFFFF` is mastered | ids 00-5F written into Cloud's weapon and read on the Materia screen (table below) |
| `9CBDC` | The party: three record numbers, `FF` empty | the new game's 00 FF FF (Cloud alone), the save's 00 08 01 (Anthony, Cid, Barret) |
| `9CE60` | 200 materia in stock, as above | the save's three Enemy Skill materia found here |
| `9D260` | Gil (u32) | 240 in the new game, 1104644 in the save: both shown in the menu |
| `9D264` | Play time in seconds | |
| `9D4A8` | Chocobo stalls 1-4, 16 bytes each; +0F the colour (3 black, 4 gold) | the save's stalls named BLACK and GOLD hold 3 and 4; other colours not seen |
| `9D588` | Disc (1-3) | 3 in the save; written 2 into a copy of the card (checksum fixed), the game asked for disc 2 |
| `9D5A8` | The six stall names, 6 letters each | BLACK, GOLD |
| `9D5F0` | The place shown at the bottom of the menu | "Platform" in the new game, "Bottom of Nothern Cave" (the game's spelling) in the save |

Materia ids (read on the Materia screen): 00 MP Plus, 01 HP Plus, 02 Speed Plus, 03 Magic Plus, 04 Luck Plus, 05 EXP
Plus, 06 Gil Plus, 07 Enemy Away, 08 Enemy Lure, 09 Chocobo Lure, 0A Pre-Emptive, 0B Long Range, 0C Mega All, 0D
Counter Attack, 0E Slash-All, 0F Double Cut, 10 Cover, 11 Underwater, 12 HP<->MP, 13 W-Magic, 14 W-Summon, 15 W-Item,
17 All, 18 Counter, 19 Magic Counter, 1A MP Turbo, 1B MP Absorb, 1C HP Absorb, 1D Elemental, 1E Added Effect, 1F Sneak
Attack, 20 Final Attack, 21 Added Cut, 22 Steal as well, 23 Quadra Magic, 24 Steal, 25 Sense, 27 Throw, 28 Morph, 29
Deathblow, 2A Manipulate, 2B Mime, 2C Enemy Skill, 30 Master Command, 31 Fire, 32 Ice, 33 Earth, 34 Lightning, 35
Restore, 36 Heal, 37 Revive, 38 Seal, 39 Mystify, 3A Transform, 3B Exit, 3C Poison, 3D Gravity, 3E Barrier, 40 Comet,
41 Time, 44 Destruct, 45 Contain, 46 Full Cure, 47 Shield, 48 Ultima, 49 Master Magic, 4A Choco/Mog, 4B Shiva, 4C
Ifrit, 4D Ramuh, 4E Titan, 4F Odin, 50 Leviathan, 51 Bahamut, 52 Kjata, 53 Alexander, 54 Phoenix, 55 Neo Bahamut, 56
Hades, 57 Typoon, 58 Bahamut ZERO, 59 Knights of Round, 5A Master Summon. The others show no name.

Enemy Skill materia keeps its learned skills as the 24 AP bits, bit 0 first: on the Materia screen the stars light in
bit order, and bit 8 alone showed Flame Thrower, the ninth skill. Mastered (`FFFFFF`) has all 24.

Not read: Gold Saucer points (no menu shows them, and the Gold Saucer is not reachable from the save without its disc),
stalls 5-6's colours, blue and green chocobos (no such colour in the save to check), the ultimate weapons and the
missables (the page shows the disc; the HELP list says which disc each belongs to). Discs 2 and 3 are matched by their
serials but were not run.

## Final Fantasy Mystic Quest (SNES, USA Rev 1): header `FF MYSTIC QUEST`, LoROM

Checked in Level Forest after the Behemoth, with the HUD, the Status screen and the Item screen.

| Offset | What | How it was checked |
|---|---|---|
| `1000` | Benjamin: +00 name, 16 letters (A-Z from 0x9A, a-z from 0xB4, 0-9 from 0x90, `FF` space, 03 or 0 ends), +10 level, +11 experience (3 bytes), +14 life, +16 most life | letters and level written, shown in the HUD |
| `1080` | The partner, same layout; level byte `FF` when there is none | a partner named "C", level 7, written: the HUD showed them |
| `0E84` | GP, 3 bytes | 12345 written, shown on the Status screen |
| `0EA6`-`0EA7` | Key items, one bit each, most significant first: Elixir, Tree Wither, Wakewater, Venus Key, Multi-Key, Mask, Magic Mirror, Thunder Rock, Captain's Cap, Libra Crest, Gemini Crest, Mobius Crest, then the coins Sand, River, Sun, Sky | each bit set on its own, the name read under the cursor on the Item screen |

Not read: the crystals and weapons (ticked by hand).

## Final Fantasy (NES, USA)

Checked on the world map near Coneria with the menu, the Status screen and the Item screen.

| Offset | What | How it was checked |
|---|---|---|
| `6100`-`61FF` | Four characters of 0x40 bytes | |
| +00 | Class: 0 Fighter, 1 Thief, 2 Black Belt, 3 Red Mage, 4 White Mage, 5 Black Mage, 6 Knight, 7 Ninja, 8 Master, 9 Red Wizard, 10 White Wizard, 11 Black Wizard | each written, read on the Status screen |
| +01 | Status: bit 0 dead, bit 1 stone | written, shown in the menu |
| +02 | Name, 4 letters (0-9 from 0x80, A-Z from 0x8A, a-z from 0xA4, `FF` space) | written, shown |
| +0A, +0C | HP, most HP (u16) | written, shown |
| +26 | Level minus 1 | 12 written, Lv 13 shown |
| `601C` | Gil, 3 bytes | 12345 written, shown |
| `6021`-`6031` | Story items, one byte each, in the pack's order (Lute ... Canoe) | each set, read on the Item screen |
| `6032`-`6035` | The four orbs (non-zero: lit) | each lights one orb on the menu; the menu draws them alike, so the page shows only how many |

## Final Fantasy I & II: Dawn of Souls (GBA, USA)

Names in both games are full-width letters, two bytes each: 0x82, then A-Z from 0x60 and a-z from 0x81; 0 ends.
Checked with a new game of each, the party named by the game.

| Offset | What | How it was checked |
|---|---|---|
| `A6C8` | Final Fantasy: four characters of 0x48 bytes; from the name at +04: +0D class, +0F level, +14 HP, +16 most HP, +18 MP, +1A most MP | classes 0-11 written (Warrior, Thief, Monk, Red Mage, White Mage, Black Mage, Knight, Ninja, Master, Red Wizard, White Wizard, Black Wizard), level 42 written: all shown in the menu |
| `AAB4` | Final Fantasy: gil (u32) | 12345 written, shown |
| `9F30` | Final Fantasy II: four characters of 0x80 bytes; from the name at +02: +10 HP, +12 most HP, +14 MP, +16 most MP; no name: empty slot | most HP 99 and most MP 7 written, shown |
| `A134` | Final Fantasy II: gil (u32) | 12345 written, shown |

The reader tries Final Fantasy first, then Final Fantasy II, and says which one is running; the page shows the party
under that game's tab.

## Final Fantasy IV Advance (GBA, USA)

Checked with a save in the Lunar Subterrane (five characters at level 99) and with a new game.

| Offset | What | How it was checked |
|---|---|---|
| `E9E6` | Party: 5 slots, each a character number (`FF` empty) | 7 written into slot 0: Nick, Monk shown |
| `E9F8` | Characters: 0x48 bytes each: +00 HP, +02 most HP, +04 MP, +06 most MP, +0A class, +0B level, +40 experience | class 0-13 written (Dark Knight, Dragoon, White Mage, Summoner, Engineer, Sage, Prince, Monk, Black Mage, White Mage, Ninja, Lunarian, Paladin, Summoner); level 42 written, shown |
| `ED58` | Names, 8 letters each (A-Z from 0xA3, a-z from 0xBD, `FF` ends) | the save's names read back |
| `EEE4` | Bag: [item, count] pairs (u16 each); story items use the SNES numbers | all 17 story items written, read on the Item screen in order |
| `F2BC` | Gil (u32; the menu shows at most 9,999,999) | 12345 written, shown |

## Final Fantasy V Advance (GBA, USA)

Checked with a save at the Lethe Court (four characters at level 99).

| Offset | What | How it was checked |
|---|---|---|
| `15ABC` | Four party members of 0x64 bytes: +00 who (low 3 bits: Bartz, Lenna, Galuf, Faris, Krile), +01 job, +02 level, +08 HP, +0A most HP, +0C MP, +0E most MP | who 1-4 and job 0-25 written (Knight, Monk, Thief, Dragoon, Ninja, Samurai, Berserker, Ranger, Mystic Knight, White Mage, Black Mage, Time Mage, Summoner, Blue Mage, Red Mage, Beastmaster, Chemist, Geomancer, Bard, Dancer, Necromancer, Oracle, Cannoneer, Gladiator, Mime, Freelancer): all shown |
| `160D4` | Gil (u32) | the save's 24390 found and read |
| `15F80` | Jobs: 0x34 bytes per party member (party order), 26 u16 in the job order above: the top 4 bits are the job level, the low 12 the ABP | Bartz's Knight written as `2005` and `3107`: the Job screen showed "LV 2 - 5/ 50" and "LV 3 - 263/ 100"; Lenna's Monk (`15FB6`) as `2005`: "LV 2 - 5/ 45"; the save's values match the screen for all 26 jobs (every one "Mastered!") |
| `16050` | Abilities learned, one byte per party member | 113 (`71`) for Bartz and 42 written for Lenna, shown as "Abilities learned" |
| `16054` | Abilities learned: 0x20 bytes per party member, one bit per ability number, bit 0 of the first byte first | each bit set on its own with the rest cleared, the ability read in the Ability list (below) |
| +21, +22 (member) | The abilities in command slots 2 and 3 (a Freelancer's two), by the same numbers | the save's `5D`, `61` showed Condemn, Bladeblitz; `8B`, `37`, `A6`, `4D` written showed HP +10%, White, Long Reach, Blue |

Ability numbers (hex), as the Ability list shows them: 06 Guard, 08 Focus, 09 Chakra, 0A Flee, 0B Steal, 0C Mug, 0D Jump,
0E Lance, 0F Smoke, 10 Image, 11 Throw, 12 Mineuchi, 13 Zeninage, 14 Iainuki, 15 Animals, 16 Aim, 17 Rapid Fire, 18 Call,
19 Check, 1A Scan, 1B Calm, 1C Control, 1D Catch, 1F Mix, 20 Drink, 21 Recover, 22 Revive, 23 Gaia, 25 Hide, 28 Sing,
29 Flirt, 2A Dance, 2B Mimic, 2C-31 Spellblade, 32-37 White, 38-3D Black, 3E-43 Time, 44-48 Summon, 49-4B Red, 4C Dualcast,
4D Blue, 57-5B Dark Arts, 5C Oath, 5D Condemn, 5E Predict, 5F Open Fire, 60 Combine, 61 Bladeblitz, 62 Finisher,
80 Equip Shields, 81 Equip Armor, 82 Equip Ribbons, 83 Equip Swords, 84 Equip Lances, 85 Equip Katanas, 86 Equip Axes,
87 Equip Bows, 88 Equip Whips, 89 Equip Harps, 8A Artful Dodger, 8B HP +10%, 8C HP +20%, 8D HP +30%, 8E MP +10%, 8F MP +30%,
90 Barehanded, 91 Two-Handed, 92 Dual-Wield, 93 Pharmacology, 94 Cover, 95 Counter, 96 Shirahadori, 97 Learning,
98 Magic Shell, 99 Berserk, 9A Vigilance, 9B First Strike, 9C Find Passages, 9D Light Step, 9E Find Pits, 9F Equip Rods,
A0 Sprint, A1 Undead, A2 ABP Up, A3 Read Ahead, A4 EXP Up, A5 Lure, A6 Long Reach. A magic range is one number per level:
alone, only the first shows ("! White"); with the next ones set, the help line names a higher job level ("White Mage /
Level 1, 2, 3 ... 6"). Spellblade, Black, Time, Summon, Red and Dark Arts with their whole ranges set showed Mystic Knight
Level 7, Black Mage 6, Time Mage 6, Summoner 5, Red Mage 3 and Necromancer 6.

The highest job levels, read on the Job screen with every job mastered: Knight 6, Monk 7, Thief 7, Dragoon 3, Ninja 5,
Samurai 5, Berserker 2, Ranger 4, Mystic Knight 7, White Mage 7, Black Mage 7, Time Mage 7, Summoner 6, Blue Mage 4,
Red Mage 4, Beastmaster 4, Chemist 5, Geomancer 3, Bard 3, Dancer 3, Necromancer 7, Oracle 4, Cannoneer 3, Gladiator 4,
Mime 1.

## Final Fantasy VI Advance (GBA, USA)

The SNES block, 0x8000 higher once a game is loaded. Checked with a save on the world map (Edgar, Locke, Celes, Banon).

| Offset | What | How it was checked |
|---|---|---|
| `9600` | Characters, 16 records of 37 bytes as on the SNES; names in the GBA's letters (A-Z from 0x20, a-z from 0x3A) | the menu's names, levels, HP and MP read back |
| `9850` | One byte per character: low 3 bits the party it is in (0 none), bits 3-4 its slot | the four in the menu read party 1, slots 0-3 in the menu's order |
| `9860` | Gil, 3 bytes | 9,999,999 read |
| +1E (character) | The esper worn, in the bit order below; `FF` none | Celes's set to `1E`: "Gilgamesh" over her Abilities screen; Edgar's set to 2: Shiva |
| `9869` | Spells: 12 rows of 64 bytes (57 used), one per character by character number, one byte per spell: 0 not started, 1-99 percent, `FF` learned. Order: Fire, Blizzard, Thunder, Poison, Drain, Fira, Blizzara, Thundara, Bio, Firaga, Blizzaga, Thundaga, Break, Death, Holy, Flare, Gravity, Graviga, Banish, Meteor, Ultima, Quake, Tornado, Meltdown, Libra, Slow, Rasp, Silence, Protect, Sleep, Confuse, Haste, Stop, Berserk, Float, Imp, Reflect, Shell, Vanish, Hastega, Slowga, Osmose, Teleport, Quick, Dispel, Cure, Cura, Curaga, Raise, Arise, Poisona, Esuna, Regen, Reraise, Flood, Gravija, Valor | Celes's row (`99E9`): Fire set to 50 showed "Fire 50%"; +54-56 set to 20, 30, 40 showed Flood 20%, Gravija 30%, Valor 40%; bytes 32-63 cleared hid her healing spells. Edgar's row (`9969`): Fire 25%, Valor 45% shown |
| `41000` | Espers, one bit each (4 bytes, bit 0 first): the SNES game's 27 in its order (GBA names: Ramuh, Ifrit, Shiva, Siren, Midgardsormr, Catoblepas, Maduin, Bismarck, Cait Sith, Palidor, Valigarmanda, Odin, Raiden, Bahamut, Alexander, Crusader, Ragnarok, Kirin, Zona Seeker, Carbuncle, Phantom, Seraph, Golem, Unicorn, Fenrir, Lakshmi, Phoenix), then Leviathan, Cactuar, Diabolos, Gilgamesh | bits and whole bytes cleared, the Espers screen read; the save has all 31 |

| `41010` | The bag: 288 item numbers, one byte each, `FF` empty (shown as "Unarmed"); the numbers are the SNES game's | items 00, 05, 2D, E8, FE written with counts 7, 1, 2, 12, 3: the Item screen showed Dagger 7, Assassin's Dagger 1, Kiku-ichimonji 2, Potion 12, Dried Meat 3 |
| `41130` | Their counts, same order | as above |

The names are written by hand in the pack (`FF6A_ITEM`), as the Item screen shows them: items 00 to FE were written into
the bag in order and read off the screen page by page. The GBA's names are not plain text in the ROM (only a table cut to
8 letters, at `79A00E`), so nothing is read from it. The SNES places do nothing here: writing the esper bits at `9A69` or
clearing `9A6E`-`9B68` changed nothing on screen.

## Final Fantasy Tactics Advance (GBA, USA)

Checked with a save (Marche at level 50, 21 units, 293 missions).

| Offset | What | How it was checked |
|---|---|---|
| `8087` | Units, 0x108 bytes each, in the Party screen's order; from here: +00 job, +02 level (0: no more units), +11 HP, +13 most HP, +15 MP, +17 most MP | job 0-95 written and read (Soldier ... Titania, Runeseeker 83, Hermetic 84); level 42 and HP 100 written, shown; units No. 2, 10 and 14 read on the Party screen |
| `9F1C` | The leader's name, 2 bytes a letter (0x80, then A-Z from 0xB0, a-z from 0xCA); the other units' names come from the game's own list, so the page shows them by number | |
| `9F64` | Clan funds (u32) | 12345 written, shown on the map |
| `A1A0` | Clan name (letters as above); +14 clan level, +15 clan points | a letter, level 16 and points 12 written, shown on the Clan screen |

## Checking a lead

1. `tools/build_native.sh host`, then run `out/host/probe <rom> <workdir>` with a script that plays to a save point.
2. `peek` the offset, do one thing in the game (buy an item, take a hit), `peek` again.
3. When it always follows, read it in `live.js` (`FF.LIVE[game id]`) and write it up here.

## How each NES and GBA game is recognised

The base plays them since pack 0.2 (FCEUmm for NES, mGBA for GBA). `pack.json` says how each ROM is recognised: the NES
file's CRC32 without its 16-byte header, the GBA game code at 0xAC and title at 0xA0.

| id | Game | System | Identified by |
|---|---|---|---|
| 4 | Final Fantasy | NES | CRC32 `CEBD2A31` (iNES mapper 1, 256K PRG) |
| 5 | Final Fantasy I & II: Dawn of Souls | GBA | `BFFE`, `FF1&2DAWNOFS` |
| 6 | Final Fantasy IV Advance | GBA | `BZ4E`, `FF4ADVANCE` |
| 7 | Final Fantasy V Advance | GBA | `BZ5E`, `FF5ADVANCE` |
| 8 | Final Fantasy VI Advance | GBA | `BZ6E`, `FF6ADVANCE` |
| 9 | Final Fantasy Tactics Advance | GBA | `AFXE`, `FFTA_USVER.` |

Offsets for these games follow RetroAchievements' layout (`native/l2core.h`), so an address found here also works in an
achievement and the other way round:

- PS1: the 2 MB of main RAM (a RAM address 0x80012345 is offset 0x012345).
- NES: the CPU's address space. RAM is 0000-07FF and cartridge RAM 6000-7FFF; Final Fantasy keeps its party in
  cartridge RAM, from about 6100.
- GBA: IWRAM 00000-07FFF, EWRAM 08000-47FFF.

`tests/probe.c` takes `.nes` and `.gba` ROMs the same way as SNES ones: `peek 6100 64` on Final Fantasy, `speek` for the
cartridge save RAM.

## Previewing the pages on a computer

`tools/stage_pack.sh` with `PACK=ff` builds `out/stage/ff/assets/`. Add a stub `window.Native` before `shell.js`
(returning `''` from `problem()`, a game id from `game()`, and empty strings elsewhere) to see any of the games.

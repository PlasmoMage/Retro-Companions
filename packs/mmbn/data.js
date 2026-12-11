// MMBN Companion pack: where each Battle Network game keeps its chips, in the ROM and in work RAM. GPL-3.0-or-later.
// Nothing from the ROM is copied here. The pages read chip names, codes, damage and Program Advance recipes from the ROM
// you load (Native.rom), using the table addresses below. RAM offsets are into the shell's GBA address space
// (IWRAM 0x03000000 = 0x0000, EWRAM 0x02000000 = 0x8000), found with tests/probe.c on the USA ROMs: see RAM.md.
var MMBN = (function () {
  'use strict';

  // Text: each game's own character set. d0 = the byte for '0' (digits run on from it), A/a = 'A' and 'a' (letters run on),
  // glyph: other bytes the chip names use. Every string ends with 0xE7.
  var TEXT1 = { d0: 0x01, A: 0x5F, a: 0x79, glyph: { 0x5E: '-' } };
  var TEXT2 = { d0: 0x01, A: 0x25, a: 0x0B, glyph: { 0x41: '-', 0x46: '+', 0x3F: ' V2', 0x40: ' V3' } };
  var TEXT3 = { d0: 0x01, A: 0x0B, a: 0x25, glyph: { 0x3F: '-', 0x43: '+', 0x58: ' V2', 0x59: ' V3', 0x5A: ' V4', 0x5B: ' V5', 0x6B: 'Σ', 0x6C: 'Ω' } };

  // rom.chips: the chip data table (one record per chip id). BN1 records are 0x1C bytes: codes 0-4, element 5, navi flag 6,
  // library number 9, damage 12. BN2/BN3 records are 0x20 bytes: codes 0-5, element 6, MB 10, kind 11, damage 12,
  // library number 14, class 19 (BN3: 0x81 mega, 0x82 giga, 0x80 program advance).
  // rom.names: the chip-name text table (u16 offsets, then the strings); a second table for ids 256 and up follows it.
  // rom.pa: Program Advance tables. BN1: [address, chips per recipe]; byte pairs (id, code) then the result id, ended by 0xFF.
  // BN2: [address]; each recipe is u8 0x10/0x18, u8 count, u16 result, then count x (u16 id, u16 code); ended by 0xFF.
  // ram: folder (30 entries; bb = byte id + byte code, u16 = u16 id + u16 code), folders (how many, 0x78 apart), lib (one bit
  // per chip id, high bit first: the chip library), pack (one record per chip id: how many you own of each of its codes),
  // hp/maxHp (u16), zenny (u32), frags (u16).
  var GAMES = {
    1: {
      title: 'Mega Man Battle Network', short: 'BN1', gen: 1, text: TEXT1,
      rom: { chips: 0x007D70, rec: 0x1C, count: 256, names: 0x69D57C, maxLib: 176, pa: [[0x7C828, 3], [0x7C974, 4], [0x7C9BC, 5]] },
      ram: { folder: 0x81C0, folders: 1, fmt: 'bb', lib: 0x8020, pack: 0x84A0, packRec: 0x10, hp: 0x822C, maxHp: 0x822E, zenny: 0x8284 },
      tips: [
        'One folder of 30 chips. Up to five chips can be picked each turn if they share a code, are the same chip, or are * code.',
        'Program Advances: pick the listed chips in the order shown in one Custom screen (see GUIDE).',
        'A high Busting Level (win fast, take few hits) gives better rewards after a battle.'
      ]
    },
    2: {
      title: 'Mega Man Battle Network 2', short: 'BN2', gen: 2, text: TEXT2,
      rom: { chips: 0x00E450, rec: 0x20, count: 320, names: 0x728570, maxLib: 266, pa: [[0xBD50], [0xC0A8]] },
      ram: { folder: 0x8AB0, folders: 3, fmt: 'u16', lib: 0x8060, pack: 0x91B0, packRec: 0x12, hp: 0x8DE0, maxHp: 0x8DE2, zenny: 0x8E34 },
      tips: [
        'Fighting a lot in one way changes MegaMan\'s Style (Guts, Custom, Team, Shield), each with an element.',
        'Program Advances: pick the listed chips in the order shown in one Custom screen (see GUIDE). A * in a recipe means the chips must share one code.',
        'A high Busting Level (win fast, take few hits) gives better rewards after a battle.'
      ]
    },
    3: {
      title: 'Mega Man Battle Network 3 White', short: 'BN3 W', gen: 3, text: TEXT3,
      rom: { chips: 0x011510, rec: 0x20, count: 384, names: 0x704A00, maxLib: 307 },
      ram: { folder: 0x9410, folders: 3, fmt: 'u16', lib: 0x8330, pack: 0x9F60, packRec: 0x12, hp: 0x98A0, maxHp: 0x98A2, zenny: 0x98F4, frags: 0x98F8 },
      quests: true
    },
    4: {
      title: 'Mega Man Battle Network 3 Blue', short: 'BN3 B', gen: 3, text: TEXT3,
      rom: { chips: 0x011510, rec: 0x20, count: 384, names: 0x7043EC, maxLib: 307 },
      ram: { folder: 0x9410, folders: 3, fmt: 'u16', lib: 0x8330, pack: 0x9F60, packRec: 0x12, hp: 0x98A0, maxHp: 0x98A2, zenny: 0x98F4, frags: 0x98F8 },
      quests: true
    }
  };
  var BN3_TIPS = [
    'A folder holds 30 chips: at most 5 Mega chips and 1 Giga chip, and at most 4 of any one standard chip.',
    'Navi Customizer: every program needs a block on the command line, plus-shaped blocks must stay off it, and programs of the same colour may not touch.',
    'Some Giga chips come in pairs that share a library number: one is in White, the other in Blue. The library shows both until you get one.',
    'A high Busting Level (win fast, take few hits) gives better rewards after a battle.'
  ];
  GAMES[3].tips = GAMES[4].tips = BN3_TIPS;

  var ELEMENTS = ['None', 'Elec', 'Fire', 'Aqua', 'Wood'];
  var WEAK = { 1: 4, 2: 3, 3: 1, 4: 2 };            // element -> the element that does double damage to it
  var CODES = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ*';
  return { GAMES: GAMES, ELEMENTS: ELEMENTS, WEAK: WEAK, CODES: CODES };
})();

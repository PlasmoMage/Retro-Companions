// MMBN Companion pack: where each Battle Network game keeps its chips, in the ROM and in work RAM. GPL-3.0-or-later.
// Nothing from the ROM is copied here. The pages read chip names, codes, damage and Program Advance recipes from the ROM
// you load (Native.rom), using the table addresses below. RAM offsets are into the shell's GBA address space
// (IWRAM 0x03000000 = 0x0000, EWRAM 0x02000000 = 0x8000), found with tests/probe.c on the USA ROMs: see RAM.md.
var MMBN = (function () {
  'use strict';

  // Text: each game's own character set. d0 = the byte for '0' (digits run on from it), A/a = 'A' and 'a' (letters run on),
  // glyph: other bytes the chip names use. term: the byte that ends a string (0xE7 unless given).
  var TEXT1 = { d0: 0x01, A: 0x5F, a: 0x79, glyph: { 0x5E: '-' } };
  var TEXT2 = { d0: 0x01, A: 0x25, a: 0x0B, glyph: { 0x41: '-', 0x46: '+', 0x3F: ' V2', 0x40: ' V3' } };
  var TEXT3 = { d0: 0x01, A: 0x0B, a: 0x25, glyph: { 0x3F: '-', 0x43: '+', 0x58: ' V2', 0x59: ' V3', 0x5A: ' V4', 0x5B: ' V5', 0x6B: 'Σ', 0x6C: 'Ω' } };
  var TEXT4 = { d0: 0x01, A: 0x0B, a: 0x26, term: 0xE5, glyph: { 0x40: '-', 0x46: '+', 0x4E: '.' } };
  var TEXT5 = { d0: 0x01, A: 0x0B, a: 0x26, term: 0xE6, glyph: { 0x93: '-', 0x99: '+', 0x9E: 'SP', 0x9F: 'DS' } };
  var TEXT6 = { d0: 0x01, A: 0x0B, a: 0x26, term: 0xE6, glyph: { 0x98: '-', 0x9E: '+', 0x42: 'EX', 0x43: 'SP' } };

  // rom.chips: the chip data table (one record per chip id). BN1 records are 0x1C bytes: codes 0-4, element 5, navi flag 6,
  // library number 9, damage 12. BN2/BN3 records are 0x20 bytes: codes 0-5, element 6, MB 10, kind 11, damage 12,
  // library number 14, class 19 (BN3: 0x81 mega, 0x82 giga, 0x80 program advance).
  // BN4-BN6 records are 0x2C bytes: codes 0-3, element 4 (1 Fire, 2 Aqua, 3 Elec, 4 Wood), MB 6 (BN4) or 8 (BN5/6),
  // class 8 (BN4) or 7 (BN5/6: 0 standard, 1 mega, 2 giga, 3 secret, 4 program advance), kind 9 (bit 4: a Navi),
  // damage 0x1A, library number 0x1C.
  // rom.pic: where each chip record points at its picture and palette, and the picture's size in 8x8 tiles. The picture is
  // 4 bits a pixel, tiles left to right then top to bottom, uncompressed; the palette is 16 colours (BGR555). BN1:
  // picture at +0x14, palette at +0x18; BN2/BN3: +0x18, +0x1C (64x56); BN4-BN6: +0x24, +0x28 (56x48). Variants of a
  // chip (Cannon, HiCannon ...) may share one picture. Found by decoding the pointers in each record and looking at the
  // result; the page decodes them from your ROM the same way, and no picture is kept in this pack.
  // rom.names: the chip-name text table (u16 offsets, then the strings); a second table for ids 256 and up follows it.
  // rom.pa: Program Advance tables. BN1: [address, chips per recipe]; byte pairs (id, code) then the result id, ended by 0xFF.
  // BN2: [address]; each recipe is u8 0x10/0x18, u8 count, u16 result, then count x (u16 id, u16 code); ended by 0xFF.
  // ram: folder (30 entries; bb = byte id + byte code, u16 = u16 id + u16 code, p9 = u16 with the id in the low 9 bits and
  // the code above them), folders (how many, one after the other), lib (one bit
  // per chip id, high bit first: the chip library), pack (one record per chip id: how many you own of each of its codes),
  // hp/maxHp (u16), zenny (u32), frags (u16). BN4-BN6 keep a checked copy of Zenny and BugFrags: only read them.
  // block (BN4-BN6): the game finds its save block through a pointer table in work RAM, and BN4 moves that block about
  // while you play. The addresses above are where the block sits when the table's entry points at rec; the page reads the
  // entry and shifts them by the difference (all but the ones in fixed, which are outside the block).
  // exits (BN2-BN6): the game's two tables of per-area setup functions (real world, then the Net, one Thumb function
  // pointer per area). Each function's first PC-relative load is the area's exit table: a pointer per room to 16-byte
  // records (destination area, room, two small bytes, then where you arrive as x, y, z in 16.16). Found with
  // tests/probe.c: walking from one Net room into the next, the arrival point matched a record, and in every game the
  // RAM holds the pointer to the current room's list while you stand in it. The page reads these from your ROM.
  // map: the game's own place names (one per area and room) and how it picks one, found from the code that writes the
  // place on the PET (BN2: the pause menu). An area is a byte (0x00-0x7F the real world, 0x80 up the Net) and a room a
  // byte; both sit at +4 and +5 of the player record (ram.place). grid: name index = byte at real/net + 16 * area + room
  // (0 = none). base: name index = byte at real/net + area, plus the room. ptr: a pointer per area (real-world areas
  // first, then the Net), then a byte per room (0xFF = none). names: a text table like the chip names (u16 offsets).
  // glyph/skip: bytes the place names use besides letters and digits, and padding bytes to leave out.
  // BN1 shows no place names, so its map is written by hand (net): the Net areas as the maps by Mega Boy on Dr. Cossack's
  // Lab (interordi.com) name and number them, matched to the game's area and room bytes with tests/probe.c (each room
  // warped to and compared with those maps; every area has as many rooms as the maps). links: which Internet areas join
  // (that site's overall Internet map). The real world is left unnamed.
  var PL2 = { glyph: { 0x50: '.', 0x53: "'" }, skip: [] }, PL3 = { glyph: { 0x50: "'", 0x3F: '-', 0x4D: '.', 0x48: '?' }, skip: [0x60, 0x61] };
  var PL4 = { glyph: { 0x51: "'" }, skip: [0x5D, 0x63] }, PL5 = { glyph: { 0xA6: "'" }, skip: [0xB2] }, PL6 = { glyph: { 0xA9: "'", 0x98: '-' }, skip: [0xB2] };
  var PIC1 = { gfx: 0x14, pal: 0x18, w: 8, h: 7 }, PIC23 = { gfx: 0x18, pal: 0x1C, w: 8, h: 7 }, PIC46 = { gfx: 0x24, pal: 0x28, w: 7, h: 6 };
  var GAMES = {
    1: {
      title: 'Mega Man Battle Network', short: 'BN1', gen: 1, text: TEXT1,
      rom: { chips: 0x007D70, rec: 0x1C, count: 256, names: 0x69D57C, maxLib: 176, pic: PIC1, pa: [[0x7C828, 3], [0x7C974, 4], [0x7C9BC, 5]] },
      net: [
        { id: 0x90, name: 'Internet', rooms: 16, links: [[1, 2], [2, 3], [2, 4], [4, 5], [5, 6], [6, 7], [7, 8], [3, 9], [9, 10],
          [10, 11], [11, 12], [10, 13], [13, 14], [14, 15], [15, 16]], town: { 1: 'ACDC Town', 3: 'Government Center' } },
        { id: 0x81, name: 'Oven', rooms: 2 }, { id: 0x80, name: 'School', rooms: 5 }, { id: 0x82, name: 'WaterWorks', rooms: 6 },
        { id: 0x83, name: 'Traffic Light', rooms: 5 }, { id: 0x84, name: 'Power Plant', rooms: 4 }, { id: 0x85, name: 'WWW Server', rooms: 5 }
      ],
      ram: { place: 0x8214, folder: 0x81C0, folders: 1, fmt: 'bb', lib: 0x8020, pack: 0x84A0, packRec: 0x10, hp: 0x822C, maxHp: 0x822E, zenny: 0x8284 },
      tips: [
        'One folder of 30 chips. Up to five chips can be picked each turn if they share a code, are the same chip, or are * code.',
        'Program Advances: pick the listed chips in the order shown in one Custom screen (see GUIDE).',
        'A high Busting Level (win fast, take few hits) gives better rewards after a battle.'
      ]
    },
    2: {
      title: 'Mega Man Battle Network 2', short: 'BN2', gen: 2, text: TEXT2,
      rom: { chips: 0x00E450, rec: 0x20, count: 320, names: 0x728570, maxLib: 266, pic: PIC23, pa: [[0xBD50], [0xC0A8]],
        map: { kind: 'grid', real: 0x24B9C, net: 0x24C2C, nreal: 9, nnet: 21, names: 0x7D0058, text: PL2, exits: [0x1D420, 0x1D48C] } },
      ram: { place: 0x8DC4, folder: 0x8AB0, folders: 3, fmt: 'u16', lib: 0x8060, pack: 0x91B0, packRec: 0x12, hp: 0x8DE0, maxHp: 0x8DE2, zenny: 0x8E34 },
      tips: [
        'Fighting a lot in one way changes MegaMan\'s Style (Guts, Custom, Team, Shield), each with an element.',
        'Program Advances: pick the listed chips in the order shown in one Custom screen (see GUIDE). A * in a recipe means the chips must share one code.',
        'A high Busting Level (win fast, take few hits) gives better rewards after a battle.'
      ]
    },
    3: {
      title: 'Mega Man Battle Network 3 White', short: 'BN3 W', gen: 3, text: TEXT3,
      rom: { chips: 0x011510, rec: 0x20, count: 384, names: 0x704A00, maxLib: 307, pic: PIC23,
        map: { kind: 'grid', real: 0x2B4BC, net: 0x2B53C, nreal: 8, nnet: 22, names: 0x7CB804, text: PL3, exits: [0x2316C, 0x231CC] } },
      ram: { place: 0x9884, folder: 0x9410, folders: 3, fmt: 'u16', lib: 0x8330, pack: 0x9F60, packRec: 0x12, hp: 0x98A0, maxHp: 0x98A2, zenny: 0x98F4, frags: 0x98F8 },
      quests: true
    },
    4: {
      title: 'Mega Man Battle Network 3 Blue', short: 'BN3 B', gen: 3, text: TEXT3,
      rom: { chips: 0x011510, rec: 0x20, count: 384, names: 0x7043EC, maxLib: 307, pic: PIC23,
        map: { kind: 'grid', real: 0x2B4A4, net: 0x2B524, nreal: 8, nnet: 22, names: 0x7CB3F0, text: PL3, exits: [0x23154, 0x231B4] } },
      ram: { place: 0x9884, folder: 0x9410, folders: 3, fmt: 'u16', lib: 0x8330, pack: 0x9F60, packRec: 0x12, hp: 0x98A0, maxHp: 0x98A2, zenny: 0x98F4, frags: 0x98F8 },
      quests: true
    },
    5: bn4('Mega Man Battle Network 4 Red Sun', 'BN4 RS', 0x7481D8, [0x2DEF4, 0x2DF00, 0x6E8770], [0x26604, 0x26634]),
    6: bn4('Mega Man Battle Network 4 Blue Moon', 'BN4 BM', 0x747CCC, [0x2DEF8, 0x2DF04, 0x6E8264], [0x26608, 0x26638]),
    7: bn5('Mega Man Battle Network 5 Team ProtoMan', 'BN5 TP', 0x1E214, 0x734DC8, [0x128B70, 0x6E2B6C], [0x313E0, 0x31410]),
    8: bn5('Mega Man Battle Network 5 Team Colonel', 'BN5 TC', 0x1E210, 0x736084, [0x128C58, 0x6E3E34], [0x313E4, 0x31414]),
    9: bn6('Mega Man Battle Network 6 Cybeast Gregar', 'BN6 G', 0x6E88D0, [0x12108C, 0x6C92AC], [0x30904, 0x3093C]),
    10: bn6('Mega Man Battle Network 6 Cybeast Falzar', 'BN6 F', 0x6EA94C, [0x11F2B0, 0x6CB360], [0x30904, 0x3093C])
  };
  function bn4(title, short, names, m, x) {
    return {
      title: title, short: short, gen: 4, text: TEXT4,
      rom: { chips: 0x0197EC, rec: 0x2C, count: 390, names: names, maxLib: 330, pic: PIC46,
        map: { kind: 'base', real: m[0], net: m[1], nreal: 6, nnet: 21, names: m[2], text: PL4, exits: x } },
      ram: { place: 0xA328, folder: 0xA820, folders: 3, fmt: 'p9', lib: 0xA714, pack: 0xA8D8, packRec: 0x0C, hp: 0xA344, maxHp: 0xA346, zenny: 0xA398, frags: 0xA39C,
        block: { table: 0x11E70, entry: 16, rec: 0xA324 } }
    };
  }
  function bn5(title, short, chips, names, m, x) {
    return {
      title: title, short: short, gen: 5, text: TEXT5,
      rom: { chips: chips, rec: 0x2C, count: 350, names: names, maxLib: 330, pic: PIC46,
        map: { kind: 'ptr', ptr: m[0], nreal: 6, nnet: 21, names: m[1], text: PL5, exits: x } },
      ram: { place: 0xA944, folder: 0xADF4, folders: 3, fmt: 'p9', lib: 0xACC8, pack: 0xAEAC, packRec: 0x0C, hp: 0xD2E8, maxHp: 0xD2EA, zenny: 0xA99C, frags: 0xA9A0,
        block: { table: 0x12440, entry: 15, rec: 0xA940, fixed: ['hp', 'maxHp'] } }
    };
  }
  function bn6(title, short, names, m, x) {
    return {
      title: title, short: short, gen: 6, text: TEXT6,
      rom: { chips: 0x021DA8, rec: 0x2C, count: 410, names: names, maxLib: 330, pic: PIC46,
        map: { kind: 'ptr', ptr: m[0], nreal: 7, nnet: 23, names: m[1], text: PL6, exits: x } },
      ram: { place: 0x9B84, folder: 0xA178, folders: 3, fmt: 'p9', lib: 0xA04C, pack: 0xA230, packRec: 0x0C, hp: 0xC80C, maxHp: 0xC80E, zenny: 0x9BDC, frags: 0x9BE0,
        block: { table: 0x113B0, entry: 15, rec: 0x9B80, fixed: ['hp', 'maxHp'] } }
    };
  }
  var BN3_TIPS = [
    'A folder holds 30 chips: at most 5 Mega chips and 1 Giga chip, and at most 4 of any one standard chip.',
    'Navi Customizer: every program needs a block on the command line, plus-shaped blocks must stay off it, and programs of the same colour may not touch.',
    'Some Giga chips come in pairs that share a library number: one is in White, the other in Blue. The library shows both until you get one.',
    'A high Busting Level (win fast, take few hits) gives better rewards after a battle.'
  ];
  GAMES[3].tips = GAMES[4].tips = BN3_TIPS;
  var BN4_TIPS = [
    'A folder holds 30 chips: at most 5 Mega chips, 1 Giga chip and 4 of any one standard chip. Navi chips come as V1, SP and DS.',
    'Chip codes count for Program Advances: pick the chips of one PA in order in a single Custom screen.',
    'The tournaments change on each play-through: some Navi chips only show up on a second or third run.',
    'Soul Unison: in battle, give up a chip of the right kind to take on a Navi\'s soul for a few turns.'
  ];
  var BN5_TIPS = [
    'A folder holds 30 chips: at most 5 Mega chips, 1 Giga chip and 4 of any one standard chip.',
    'Navi chips come as V1, SP and DS: the library lists every version, so you can see which ones you still need.',
    'Team ProtoMan and Team Colonel have different Navis, Soul Unisons and Giga chips.'
  ];
  var BN6_TIPS = [
    'A folder holds 30 chips: at most 5 Mega chips, 1 Giga chip and 4 of any one standard chip.',
    'Navi chips come as V1, EX and SP: the library lists every version, so you can see which ones you still need.',
    'Cybeast Gregar and Falzar have different Navis, Cross forms and Giga chips.'
  ];
  GAMES[5].tips = GAMES[6].tips = BN4_TIPS;
  GAMES[7].tips = GAMES[8].tips = BN5_TIPS;
  GAMES[9].tips = GAMES[10].tips = BN6_TIPS;

  var ELEMENTS = ['None', 'Elec', 'Fire', 'Aqua', 'Wood'];
  var WEAK = { 1: 4, 2: 3, 3: 1, 4: 2 };            // element -> the element that does double damage to it
  var CODES = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ*';
  return { GAMES: GAMES, ELEMENTS: ELEMENTS, WEAK: WEAK, CODES: CODES };
})();

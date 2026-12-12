// Shining Force Companion pack: where Shining Force and Shining Force II (Genesis, USA) keep things. GPL-3.0-or-later.
//
// Only addresses and sizes are here, used as facts. They were read from the Shining Force Central disassemblies
// (github.com/ShiningForceCentral/SF1DISASM and SF2DISASM), which rebuild the USA ROMs bit for bit; no code or text
// was copied from them. Names of items, classes and spells are not stored here at all: the pack reads them from the
// player's own ROM, from the tables at the ROM offsets below. Notes on each address: packs/sf/RAM.md.
//
// Offsets are into Genesis work RAM in the 68000's byte order (offset a = the byte at 0xFF0000 + a); words and longs
// are big-endian, as the game stores them.
var SF = (function () {
  'use strict';

  var SF1 = {
    title: 'Shining Force', short: 'SF1',
    chapter: 0x9C00,                 // 1-8
    joined: 0x9C8A,                  // a long: bit i set = member i has joined
    gold: 0x9C8E,                    // a long
    members: 0x9C92, size: 40, count: 31,
    party: 0xA18A, partySlots: 12,   // battle party: member indexes, 0xFF = empty slot
    deals: 0xA196, dealsBytes: 32,   // stock of rare items in shops, 4 bits per item (even item in the upper half)
    // within a member's entry
    e: {
      name: 0, nameLen: 10, cls: 10, level: 11,
      att: 12, def: 13, agi: 14, mov: 15, crit: 16, exp: 17,
      hpMax: 18, hp: 20, mpMax: 22, mp: 23, status: 24,
      items: 26, itemBytes: 1, spells: 30
    },
    item: { mask: 0x3F, none: 63, equipped: 0x80, broken: 0x40 },
    spellNone: 63,
    statsAre: 'base',                // SF1 keeps base ATT/DEF/AGI/MOV for members; equipment is added in battle
    // status bits (a word)
    status: [[0x0001, 'Poisoned'], [0x0002, 'Asleep'], [0x0004, 'Cursed'], [0x0010, 'Muddled'], [0x0040, 'Dispelled'],
      [0x0100, 'Quick'], [0x0400, 'Slowed']],
    rom: {
      items: 0x25640, itemCount: 63, itemFirst: 'Medical',
      classes: 0x25D6C, classCount: 120,
      spells: 0x26404, spellCount: 16
    }
  };

  var SF2 = {
    title: 'Shining Force II', short: 'SF2',
    flags: 0xF686,                   // 128 bytes of game flags; flag n is byte n>>3, mask 0x80>>(n&7)
    joinedFlag: 0, partyFlag: 32,    // flag joinedFlag+i: member i joined; partyFlag+i: in the battle party
    gold: 0xF600,                    // a long
    members: 0xE800, size: 56, count: 30,
    deals: 0xF604, dealsBytes: 64,
    caravanCount: 0xF644, caravan: 0xF646, caravanMax: 64,   // caravan items, one byte each, 0x7F = none
    seconds: 0xDF1E,                 // play time in seconds (a long), counted while playing
    e: {
      name: 0, nameLen: 10, cls: 10, level: 11,
      hpMax: 12, hp: 14, mpMax: 16, mp: 17,
      attBase: 18, att: 19, defBase: 20, def: 21, agiBase: 22, agi: 23, movBase: 24, mov: 25,
      items: 32, itemBytes: 2, spells: 40, status: 44, exp: 48
    },
    item: { mask: 0x7F, none: 0x7F, equipped: 0x80, broken: 0x8000 },
    spellNone: 0x3F,
    statsAre: 'current',
    status: [[0x0001, 'Stunned'], [0x0002, 'Poisoned'], [0x0004, 'Cursed'], [0x0030, 'Muddled'], [0x00C0, 'Asleep'],
      [0x0300, 'Silenced'], [0x0C00, 'Slowed'], [0x3000, 'Boosted'], [0xC000, 'Attack up']],
    rom: {
      items: 0x1796E, itemCount: 127, itemFirst: 'Medical',
      classes: 0x17F3E, classCount: 64,
      spells: 0xF9C4, spellCount: 44
    }
  };

  return { GAMES: { 1: SF1, 2: SF2 } };
})();

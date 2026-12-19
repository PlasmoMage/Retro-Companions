// Mega Man Star Force 1-3 (DS, USA): what the pack reads, version by version. GPL-3.0-or-later.
// Every address was found in our own probing (tests/probe.c, tests/poke_scan.c and a bit-flip search, with the Transer's
// or menu's screens open); RAM.md says how. Offsets are the pack's: DS main RAM at 0, so bus address 0x0213112C is
// 0x13112C here. Star Force 1's three versions share their addresses, and so do Star Force 2's two; Star Force 3's
// Red Joker keeps play time 0x20 bytes after Black Ace's.
(function () {
'use strict';
var SF1 = {
  hp: 0x13112C, maxHp: 0x13112E,                              // 16 bits each
  level: 0x131149,                                            // the LV the PERSONAL screen shows
  time: 0x1362F4                                              // 32 bits, frames (60 a second), as the SAVE screen shows
};
var SF2 = { hp: 0x11D61E, time: 0x1137C8 };                   // HP as the menu's HP box shows it; max HP is not stored plainly
var SF3B = { time: 0x100288 }, SF3R = { time: 0x1002A8 };
var NOT1 = 'Zenny, Battle Cards and the folder, Brothers and the Library.';
var NOT2 = 'Max HP, zenny, Battle Cards and the folder, Brothers, the Library, Omega-Xis\u2019s weapon levels.';
var NOT3 = 'HP and max HP, zenny, Battle Cards and the folder, Brothers, Link Power, the Library.';
window.MMSF = {
  GAMES: {
    1: { title: 'Mega Man Star Force: Pegasus', short: 'Pegasus', ram: SF1, notYet: NOT1 },
    2: { title: 'Mega Man Star Force: Leo', short: 'Leo', ram: SF1, notYet: NOT1 },
    3: { title: 'Mega Man Star Force: Dragon', short: 'Dragon', ram: SF1, notYet: NOT1 },
    4: { title: 'Mega Man Star Force 2: Zerker x Ninja', short: 'Zerker x Ninja', ram: SF2, notYet: NOT2 },
    5: { title: 'Mega Man Star Force 2: Zerker x Saurian', short: 'Zerker x Saurian', ram: SF2, notYet: NOT2 },
    6: { title: 'Mega Man Star Force 3: Black Ace', short: 'Black Ace', ram: SF3B, notYet: NOT3 },
    7: { title: 'Mega Man Star Force 3: Red Joker', short: 'Red Joker', ram: SF3R, notYet: NOT3 }
  }
};
})();

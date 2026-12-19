// Mega Man Star Force (DS, USA): what the pack reads. GPL-3.0-or-later.
// Every address was found in our own probing (tests/probe.c and tests/poke_scan.c, with the Transer's PERSONAL and SAVE
// screens open); RAM.md says how. Offsets are the pack's: DS main RAM at 0, so bus address 0x0213112C is 0x13112C here.
// The three versions keep these values at the same addresses.
(function () {
'use strict';
var RAM = {
  hp: 0x13112C, maxHp: 0x13112E,                              // 16 bits each
  level: 0x131149,                                            // the LV the PERSONAL screen shows
  time: 0x1362F4                                              // 32 bits, frames (60 a second), as the SAVE screen shows
};
var NOT_YET = 'Zenny, Battle Cards and the folder, Brothers and the Library.';
window.MMSF = {
  GAMES: {
    1: { title: 'Mega Man Star Force: Pegasus', short: 'Pegasus', ram: RAM, notYet: NOT_YET },
    2: { title: 'Mega Man Star Force: Leo', short: 'Leo', ram: RAM, notYet: NOT_YET },
    3: { title: 'Mega Man Star Force: Dragon', short: 'Dragon', ram: RAM, notYet: NOT_YET }
  }
};
})();

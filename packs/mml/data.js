// Mega Man Legends, Mega Man Legends 2 and The Misadventures of Tron Bonne (PS1, USA) and Mega Man 64 (N64, USA): what the
// pack reads, game by game.
// GPL-3.0-or-later. Every address was found in our own probing (tests/probe.c, tests/poke_scan.c and RAM dumps taken as
// the game ran); RAM.md says how each was checked. Offsets are the pack's: PS1 main RAM at 0, so bus address 0x800C1B1C
// is 0x0C1B1C here; N64 RDRAM at 0, in the N64's own byte order (big-endian: be below), so 0x801BC3F4 is 0x1BC3F4.
(function () {
'use strict';
var ML1 = {
  life: 0x0B521E, maxLife: 0x0B5260,                          // 16 bits each; the life gauge, 80/80 at the start
  zenny: 0x0C1B2C, zennyScale: 10,                            // 32 bits, in tens: the START menu shows 10 times the value
  time: 0x0C1B1C, fps: 30                                     // 32 bits, counts 30 a second; the START menu shows hh:mm
};
var ML2 = {
  life: 0x08C120, maxLife: 0x08C122,                          // 16 bits each, as the STATUS screen's gauge shows them
  zenny: 0x09C820, zennyScale: 1,                             // 32 bits, as the STATUS screen shows it
  time: 0x09C818, fps: 60                                     // 32 bits, counts 60 a second; STATUS shows h:mm:ss
};
var M64 = {                                                   // Mega Man 64, the N64 port of Legends: the same values, moved
  life: 0x204A1E, maxLife: 0x204A60,                          // 16 bits each; 80/80 at the start, as in Legends
  zenny: 0x1BC404, zennyScale: 10,                            // 32 bits, in tens, as in Legends
  time: 0x1BC3F4, fps: 30,                                    // 32 bits, counts 30 a second; the START menu shows hh:mm
  be: true                                                    // big-endian numbers
};
window.MML = {
  GAMES: {
    1: { title: 'Mega Man Legends', short: 'Legends', ram: ML1,
      notYet: 'Buster parts, special weapons, items, the Digger\u2019s License.' },
    2: { title: 'Mega Man Legends 2', short: 'Legends 2', ram: ML2,
      notYet: 'Buster parts, special weapons, items, the Digger\u2019s License.' },
    3: { title: 'The Misadventures of Tron Bonne', short: 'Tron Bonne', ram: null,
      notYet: 'Gustaff\u2019s life, the Servbots and their levels, zenny, play time.' },
    4: { title: 'Mega Man 64', short: 'MM64', ram: M64,
      notYet: 'Buster parts, special weapons, items, the Digger\u2019s License.' }
  }
};
})();

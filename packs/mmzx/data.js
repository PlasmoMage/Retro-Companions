// Mega Man ZX and ZX Advent (DS, USA): what the pack reads, game by game. GPL-3.0-or-later.
// Every address was found in our own probing (tests/probe.c and tests/poke_scan.c, with the pause screen open); RAM.md says
// how. Offsets are the pack's: DS main RAM at 0, so bus address 0x0214FBB2 is 0x14FBB2 here. Names were written by hand
// from playing the games.
(function () {
'use strict';
window.MMZX = {
  GAMES: {
    1: {
      title: 'Mega Man ZX', short: 'ZX',
      ram: {
        life: 0x14FBB2, maxLife: 0x14FC76,                    // 16 full at the start
        lives: 0x14FC6C, crystals: 0x14FC70, time: 0x1602A8,  // crystals and time: 32 bits; time in frames
        tankBits: 0x14FC78, tanks: 0x14FC79,                  // a bit per Sub Tank found, then a fill byte each (32 full)
        model: 0x14FC75                                       // the form the pause screen draws: value >> 1 indexes MODELS
      },
      models: ['Model X', 'Model ZX', 'Model HX', 'Model FX', 'Model LX', 'Model PX', 'Model OX'],
      // what each form fights with and can do, written by hand (BIOMETAL page)
      kit: [['Buster'], ['Buster', 'Saber'], ['Twin sabers', 'Air dash', 'Hover'], ['Twin knuckle busters', 'Ground fire'],
        ['Halberd', 'Swimming'], ['Shuriken', 'Hiding', 'Scanning'], ['Saber', 'Buster']],
      human: 0x10,                                            // no biometal: Vent or Aile
      notYet: 'Which biometals you own, their levels, the chosen hero (Vent or Aile), missions and secret disks.'
    },
    2: {
      title: 'Mega Man ZX Advent', short: 'ZXA',
      ram: {
        life: 0x169D1A, maxLife: 0x169DEE,
        lives: 0x169DE4, crystals: 0x169DE8, time: 0x178F00
      },
      models: ['Model A'],
      kit: [['Homing shot', 'A-trans into bosses you beat']],
      notYet: 'Sub Tanks, the form in use and the forms you own (A-trans), the chosen hero (Grey or Ashe), missions and medals.'
    }
  }
};
})();

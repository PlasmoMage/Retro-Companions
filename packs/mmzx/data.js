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
        model: 0x14FC75,                                      // the form the pause screen draws: value >> 1 indexes MODELS
        areaSub: 0x14FC69, areaLetter: 0x14FC6B               // where you are: Area <letter>-<sub>: the letter in ASCII
      },                                                      // (0x61 'a' = A), the sub-area in the top 4 bits of areaSub
      // the Transerver's destinations, read from your ROM ("Area A-2 Forest" ...): 13 strings from here, each a byte - 0x20
      // per letter, 0xFE between them; the page names the area when you are in one of them
      places: { at: 0xE02B2E, count: 13, kind: 'trans' },
      models: ['Model X', 'Model ZX', 'Model HX', 'Model FX', 'Model LX', 'Model PX', 'Model OX'],
      // the biometals you own: 4 bytes from 0x1045CF, one bit per boss beaten; [byte, mask] pairs per model, any one set
      // means owned. Model X's own bit clears once it joins Model Z, so ZX counts for X too.
      owned: { at: 0x1045CF, len: 4, bits: [[[0, 0x80], [1, 0x01]], [[1, 0x01]], [[1, 0x02], [2, 0x02]], [[1, 0x20], [2, 0x20]],
        [[1, 0x08], [2, 0x08]], [[1, 0x80], [2, 0x80]], [[3, 0x02]]] },
      // what each form fights with and can do, written by hand (BIOMETAL page)
      kit: [['Buster'], ['Buster', 'Saber'], ['Twin sabers', 'Air dash', 'Hover'], ['Twin knuckle busters', 'Ground fire'],
        ['Halberd', 'Swimming'], ['Shuriken', 'Hiding', 'Scanning'], ['Saber', 'Buster']],
      human: 0x10,                                            // no biometal: Vent or Aile
      notYet: 'Biometal levels, the chosen hero (Vent or Aile), missions and secret disks.'
    },
    2: {
      title: 'Mega Man ZX Advent', short: 'ZXA',
      ram: {
        life: 0x169D1A, maxLife: 0x169DEE,
        lives: 0x169DE4, crystals: 0x169DE8, time: 0x178F00,
        place: 0x169DDC                                       // where you are: 1 + the index in places (0 = not set)
      },
      // the Rough Map's place names, read from your ROM ("Mysterious Lab1" ... "Ouroboros4"), coded as in ZX
      places: { at: 0xB897CD, count: 65, kind: 'list' },
      // the forms on the A-trans wheel, named as the Profile page names them; owned: 3 bytes from 0x12127E, a bit each
      models: ['Model A', 'Atlas', 'Thetis', 'Siarnaq', 'Aeolus', 'Buckfire', 'Chronoforce', 'Rospark', 'Queenbee', 'Hedgeshock',
        'Bifrost', 'Argoyle', 'Vulturon', 'Vent', 'Model a'],
      owned: { at: 0x12127E, len: 3, bits: [[[1, 0x10]], [[1, 0x01]], [[1, 0x02]], [[1, 0x04]], [[0, 0x80]], [[1, 0x20]], [[1, 0x80]],
        [[1, 0x40]], [[2, 0x01]], [[2, 0x08]], [[2, 0x10]], [[2, 0x04]], [[2, 0x02]], [[0, 0x40]], [[2, 0x20]]] },
      kit: [['Homing shot', 'A-trans into bosses you beat']],
      notYet: 'Sub Tanks, the form in use, the chosen hero (Grey or Ashe), missions and medals.'
    }
  }
};
})();

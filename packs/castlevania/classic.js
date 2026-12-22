// Castlevania pack: the classic games (NES, SNES, ...) read live. GPL-3.0-or-later.
// Every address here was mapped with tests/probe.c on the USA release and checked against the game's own screen
// (HUD, status screen or STAGE card); see RAM.md. Offsets are the app's: NES CPU RAM 0x000-0x7FF, SNES WRAM from 7E0000,
// Genesis work RAM from FF0000 in the 68000's byte order, Game Boy the CPU's addresses (C000 work RAM), PS1 main RAM
// (80000000).
// Names are written by hand from the games' screens.
(function () {
var C = CV.GAMES;
// fields: hp [addr, max, bytes], hearts [addr, 'bcd'|'dec', bytes], lives [addr, shown = value + add], time [addr, bcd bytes],
// sub [addr, {value: name}], whip [addr, [names]], stage {at, names: [...] or label fn (value, the bytes at also)}, blocks [labels]
// reached by stage, who [addr, {value: hero}] (a game with two heroes)
C[7] = {
  kind: 'classic', sys: 'nes', title: 'Castlevania', short: 'Castlevania', hero: 'Simon Belmont',
  hp: [0x45, 64], hearts: [0x71, 'dec'], lives: [0x2A, -1], time: [0x42, 2],
  sub: [0x15B, { 8: 'Dagger', 9: 'Cross', 11: 'Holy Water', 13: 'Axe', 15: 'Stopwatch' }],
  whip: [0x70, ['Leather whip', 'Short chain whip', 'Long chain whip']],
  stage: { at: 0x28, label: function (v) { var s = Math.max(1, v); return 'Stage ' + s + ' · Block ' + Math.ceil(s / 3); } },
  blocks: { of: function (v) { return Math.ceil(Math.max(1, v) / 3); },
    names: ['Block 1 (Phantom Bat)', 'Block 2 (Medusa)', 'Block 3 (the two Mummies)', 'Block 4 (Frankenstein and Igor)', 'Block 5 (Death)',
      'Block 6 (Dracula)'] },
  tips: ['Each block is three stages; the boss waits at the end of the third.',
    'Whip the candles: they hold hearts for the sub-weapon and the whip upgrades.',
    'Holy water stops most bosses in their tracks; the cross returns like a boomerang.',
    'The double and triple shot items let a sub-weapon fly two or three at a time.']
};
C[8] = {
  kind: 'classic', sys: 'nes', title: "Castlevania II: Simon's Quest", short: "Simon's Quest", hero: 'Simon Belmont', quest: true,
  hearts: [0x48, 'bcd', 2], exp: [0x46, 2], level: 0x8B, clock: { day: 0x83, hour: 0x86, min: 0x85, night: 0x82 },
  whip: [0x434, ['Leather whip', 'Thorn whip', 'Chain whip', 'Morning star', 'Flame whip']],
  owned: [
    { label: "Dracula's remains", at: 0x91, names: ["Dracula's Rib", "Dracula's Heart", "Dracula's Eyeball", "Dracula's Nail", "Dracula's Ring"] },
    { label: 'Weapons', at: 0x4A, names: ['Dagger', 'Silver Knife', 'Golden Knife', 'Holy Water', 'Diamond', 'Sacred Flame', 'Oak Stake'] },
    { label: 'Items', at: 0x92, names: ['Silk Bag', 'Magic Cross', 'Laurels', 'Garlic'], counts: { 2: 0x4C, 3: 0x4D } }
  ],
  crystal: [0x91, ['none', 'White Crystal', 'Blue Crystal', 'Red Crystal']],
  tips: ['Night falls at six in the evening: monsters are tougher, but they give more hearts, and the towns empty.',
    "Dracula's five remains wait in the five mansions; bring them all to Castlevania.",
    'Hearts are also experience and money: spend them in town on whips, holy water and laurels.',
    'Kneel with a crystal in hand where the townsfolk tell you to, and something happens.',
    'Days matter: the ending you see depends on how many days the quest took.']
};
C[9] = {
  kind: 'classic', sys: 'nes', title: "Castlevania III: Dracula's Curse", short: "Dracula's Curse", hero: 'Trevor Belmont',
  hp: [0x3C, 64], hearts: [0x84, 'bcd'], lives: [0x35, 0], time: [0x7E, 2],
  slots: 0x39, active: 0x3B, chars: { 0: 'Trevor Belmont', 1: 'Sypha Belnades', 2: 'Grant Danasty', 3: 'Alucard' },
  sub: [0x85, { 1: 'Axe', 2: 'Cross', 3: 'Dagger', 4: 'Holy Water', 5: 'Fire spell', 6: 'Ice spell', 7: 'Lightning spell',
    8: 'Dagger', 9: 'Axe', 10: 'Holy Water', 11: 'Stopwatch' }, 'slot'],
  whip: [0x8E, ['Leather whip', 'Chain whip', 'Morning star']],
  stage: { at: 0x32, label: function (v) { return 'Block ' + (v + 1); } },
  tips: ['Grant, Sypha and Alucard can join you, one at a time: SELECT swaps between Trevor and the partner.',
    'A crossroad at the end of the first blocks lets you pick a path; the paths meet again before the castle.',
    'Sypha’s spells are her sub-weapons; Grant climbs walls; Alucard turns into a bat.',
    'The ending depends on who walks with you at the end.']
};
C[10] = {
  kind: 'classic', sys: 'snes', title: 'Super Castlevania IV', short: 'Super Castlevania IV', hero: 'Simon Belmont',
  hp: [0x13F4, 16], hearts: [0x13F2, 'bcd'], lives: [0x7C, -1], time: [0x13F0, 2],
  sub: [0x8E, { 1: 'Dagger', 2: 'Axe', 3: 'Holy Water', 4: 'Cross', 5: 'Stopwatch' }],
  whip: [0x92, ['Leather whip', 'Chain whip', 'Morning star']],
  // stage index -> the BLOCK number on the HUD, read for every index in the game
  stage: { at: 0x86, names: ['1-1', '1-1', '1-2', '1-2', '1-2', '1-3', '1-3', '1-3', '2-1', '2-2', '2-3', '2-3', '3-1', '3-2', '3-3', '3-3', '3-3', '3-3',
    '4-1', '4-1', '4-1', '4-2', '4-3', '4-4', '5-1', '5-2', '6-1', '6-1', '6-2', '6-2', '6-2', '6-3', '6-3', '6-3', '6-3', '7-1', '7-1', '7-1', '7-2', '7-2',
    '7-2', '7-2', '8-1', '8-1', '8-2', '8-2', '9-1', '9-1', '9-1', '9-2', '9-2', '9-2', '9-2', '9-2', '9-2', 'A-1', 'A-1', 'A-1', 'A-1', 'A-2', 'B-1', 'B-1',
    'B-2', 'B-3', 'B-3', 'B-3', 'B-4', 'B-4'], prefix: 'Block ' },
  blocks: { of: function (v, G) { var n = G.stage.names[v]; return n ? parseInt(n.charAt(0), 16) : 0; },
    names: ['Block 1', 'Block 2', 'Block 3', 'Block 4', 'Block 5', 'Block 6', 'Block 7', 'Block 8', 'Block 9', 'Block A', 'Block B'] },
  tips: ['The whip swings in eight directions and can hang from rings: hold the button to dangle it.',
    'Two whip upgrades come from candles: the second makes the whip longer.',
    'The double and triple shot items let a sub-weapon fly more than once.',
    'Hidden rooms with food and money hide behind walls that crumble to the whip.']
};
C[11] = {
  kind: 'classic', sys: 'snes', title: 'Castlevania: Dracula X', short: 'Dracula X', hero: 'Richter Belmont',
  hp: [0xA8, 0xAA, 2], hearts: [0xA2, 'bcd'], lives: [0x9E, 0],
  sub: [0xA4, { 1: 'Axe', 2: 'Cross', 3: 'Holy Water', 4: 'Dagger', 5: 'Bible', 6: 'Key' }],
  // stage index -> the STAGE card the game shows
  stage: { at: 0x78, names: ['1', '2', '3', '4', '5', '6', '7', "4'", "5'", "5'"], prefix: 'Stage ' },
  tips: ['Some stages have a second exit: the key opens it, and leads to the other path (the stages marked with a dash).',
    'Rescue Maria and Annette for the best ending; Annette waits behind one of the other paths.',
    'An item crash turns the sub-weapon into a big attack that costs more hearts.',
    'The key is also a sub-weapon slot: picking it up drops the one you hold.']
};
C[12] = {
  kind: 'classic', sys: 'md', title: 'Castlevania: Bloodlines', short: 'Bloodlines', hero: 'John Morris',
  who: [0xFB09, { 0: 'John Morris', 1: 'Eric Lecarde' }],
  hp: [0x9C11, 80], hearts: [0xFB0E, 'bcd'], lives: [0xFB2F, 0],
  sub: [0x9C1F, { 1: 'Holy Water', 2: 'Axe', 3: 'Boomerang' }],
  // 0x90ED is the stage less one; the area number after the dash is read from the HUD's own tiles (tile 1 is the digit 0,
  // tile 0 a blank): the game keeps no other copy of it
  stage: { at: 0x90ED, also: [0xFA53, 0xFA55], label: function (v, t) {
    var a = t && t[1] ? (t[0] ? (t[0] - 1) * 10 : 0) + t[1] - 1 : 0;
    return 'Stage ' + (v + 1) + (a > 0 && a < 20 ? '-' + a : ''); } },
  blocks: { word: 'A stage', of: function (v) { return v + 1; },
    names: ['Stage 1 (Romania)', 'Stage 2 (Greece)', 'Stage 3 (Italy)', 'Stage 4 (Germany)', 'Stage 5 (France)', 'Stage 6 (England)'] },
  tips: ['Pick John or Eric on the start screen: John’s whip can swing from ceilings, Eric’s spear reaches farther and he can jump higher.',
    'The blue gems are the hearts of this game: sub-weapons spend them.',
    'Press UP with the attack button to throw the sub-weapon.',
    'The orbs some candles drop make the weapon stronger.']
};
C[13] = {
  kind: 'classic', sys: 'gb', title: 'The Castlevania Adventure', short: 'The Adventure', hero: 'Christopher Belmont',
  hp: [0xC519, 10], lives: [0xC040, 0], time: [0xC436, 2, 'mmss'],
  whip: [0xC51C, ['Leather whip', 'Chain whip']],
  stage: { at: 0xC041, label: function (v) { return 'Stage ' + v; } },
  tips: ['There are no sub-weapons: crystals from the candles make the whip longer, and a hit takes the upgrade away.',
    'The clock runs down in every stage; ropes take you up and down.']
};
C[14] = {
  kind: 'classic', sys: 'gb', title: "Castlevania II: Belmont's Revenge", short: "Belmont's Revenge", hero: 'Christopher Belmont',
  // the HUD's digit tiles (tile 4 is the digit 0): the game draws hearts from them
  hearts: [0xCC87, 'tiles', 0xCC88, 4], time: [0xCC80, 2],
  tips: ['Pick the four castles in any order on the stage select; Dracula’s castle opens after all four.',
    'Ropes hang everywhere: climb them with up and down.',
    'Hearts pay for the sub-weapon; the axe and holy water come from candles.']
};
C[15] = {
  kind: 'classic', sys: 'gb', title: 'Castlevania Legends', short: 'Legends', hero: 'Sonia Belmont',
  hearts: [0xC753, 'bcd'], time: [0xC750, 2],
  tips: ['Sonia earns soul weapons by beating the bosses.',
    'The game starts on a choice of Standard or Light mode; Light is the easier one.']
};
C[16] = {
  kind: 'classic', sys: 'psx', title: 'Castlevania Chronicles', short: 'Chronicles', hero: 'Simon Belmont',
  hp: [0x592E8, 16], hearts: [0x5A838, 'dec'], lives: [0x59292, 0], time: [0x59290, 2, 'bin'],
  stage: { at: 0x5926C, label: function (v) { return 'Stage ' + v; } },
  tips: ['Original Mode is the 1993 game as it was; Arrange Mode has new music and looks.',
    'Whip the candles for hearts; hearts pay for the sub-weapon.',
    'The clock runs down in every stage.']
};
})();

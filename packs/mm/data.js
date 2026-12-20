// Mega Man Companion pack: game data for Mega Man 1-6 (NES, USA) and Mega Man I-V (Game Boy, USA). GPL-3.0-or-later.
// Boss names, weapons and weaknesses are general game knowledge written by hand. Every RAM address below was checked
// against the USA ROMs in the desktop harness (tests/probe.c): by writing it and watching the pause screen change, and
// by reading the game's own code that sets it. How each was found: packs/mm/RAM.md.
//
// NES offsets are the CPU's address space (0x0000-0x07FF RAM), the same ones RetroAchievements uses.
// bosses[] are in the game's own stage-number order, so bosses[k] is stage k.
// A weapon entry is [energy address, owned address, owned bit]; energy is the low 5 bits (28 = full).
var MM = (function () {
  'use strict';

  var MM1 = {
    title: 'Mega Man', short: 'MM1', moreLabel: 'Items',
    // [boss, their weapon, the weapon they are weak to]
    bosses: [
      ['Cut Man', 'Rolling Cutter', 'Super Arm'],
      ['Ice Man', 'Ice Slasher', 'Thunder Beam'],
      ['Bomb Man', 'Hyper Bomb', 'Fire Storm'],
      ['Fire Man', 'Fire Storm', 'Ice Slasher'],
      ['Elec Man', 'Thunder Beam', 'Rolling Cutter'],
      ['Guts Man', 'Super Arm', 'Hyper Bomb']
    ],
    found: { 4: ['Magnet Beam (needed to reach Wily\'s fortress)'] },   // picked up in a stage, by boss index
    tips: [
      'An order where each boss after the first meets its weakness: Elec Man, Ice Man, Fire Man, Bomb Man, Guts Man, Cut Man.',
      'The Magnet Beam is in Elec Man\'s stage. You need it in Wily\'s fortress, so get it before the last boss is down.',
      'Mega Man has no password or battery save: use a save state (the SAVE button) to keep your progress.',
      'Pause with START to switch weapons. The Super Arm only works where there are blocks to pick up.'
    ],
    ram: {
      hp: 0x6A, lives: 0x00A6, livesShown: 0, stage: 0x31,
      tanks: [],
      // energy 6B-71 in the order Cut, Ice, Bomb, Fire, Elec, Guts, Magnet; owned bits in 5D (from the game's boss-kill table)
      weapons: [[0x6B, 0x5D, 0x20], [0x6C, 0x5D, 0x10], [0x6D, 0x5D, 0x02], [0x6E, 0x5D, 0x40], [0x6F, 0x5D, 0x04], [0x70, 0x5D, 0x08]],
      more: [['Magnet Beam', 0x71, 0x5D, 0x80]],
      boss: { hp: 0x06C1, flag: 0x3E },                 // the HUD draws the boss bar from 06C1 while 3E is nonzero
      fortress: [6, 'Wily\'s fortress']                 // stages 6-9
    }
  };

  var MM2 = {
    title: 'Mega Man 2', short: 'MM2', moreLabel: 'Items',
    bosses: [
      ['Heat Man', 'Atomic Fire', 'Bubble Lead'],
      ['Air Man', 'Air Shooter', 'Leaf Shield'],
      ['Wood Man', 'Leaf Shield', 'Atomic Fire'],
      ['Bubble Man', 'Bubble Lead', 'Metal Blade'],
      ['Quick Man', 'Quick Boomerang', 'Crash Bomber (Time Stopper also works)'],
      ['Flash Man', 'Time Stopper', 'Metal Blade'],
      ['Metal Man', 'Metal Blade', 'Metal Blade (Quick Boomerang also works)'],
      ['Crash Man', 'Crash Bomber', 'Air Shooter']
    ],
    gives: { 0: ['Item-1'], 1: ['Item-2'], 5: ['Item-3'] },   // extra item for beating the boss (from the game's own table)
    tips: [
      'An order where each boss after the first meets its weakness: Metal Man, Bubble Man, Heat Man, Wood Man, Air Man, Crash Man, Quick Man, Flash Man.',
      'The Metal Blade is strong against most of the castle. Using the Time Stopper drains all of its energy at once.',
      'Item-1 (from Heat Man) makes platforms that rise; Item-2 (Air Man) is a jet sled; Item-3 (Flash Man) climbs walls.',
      'Wily\'s castle has a boss that only Crash Bombers can hurt: keep their energy up.',
      'The game gives a password after each boss: it keeps the bosses beaten and E-tanks.'
    ],
    ram: {
      hp: 0x06C0, lives: 0xA8, livesShown: -1, stage: 0x2A,
      tanks: [['E-Tanks', 0xA7]],
      weapons: [[0x9C, 0x9A, 0x01], [0x9D, 0x9A, 0x02], [0x9E, 0x9A, 0x04], [0x9F, 0x9A, 0x08], [0xA0, 0x9A, 0x10], [0xA1, 0x9A, 0x20], [0xA2, 0x9A, 0x40], [0xA3, 0x9A, 0x80]],
      more: [['Item-1', 0xA4, 0x9B, 0x01], ['Item-2', 0xA5, 0x9B, 0x02], ['Item-3', 0xA6, 0x9B, 0x04]],
      boss: { hp: 0x06C1, flag: 0xB1 },
      fortress: [8, 'Wily\'s castle']                   // stages 8-13
    }
  };

  var MM3 = {
    title: 'Mega Man 3', short: 'MM3',
    bosses: [
      ['Needle Man', 'Needle Cannon', 'Gemini Laser'],
      ['Magnet Man', 'Magnet Missile', 'Spark Shock'],
      ['Gemini Man', 'Gemini Laser', 'Search Snake'],
      ['Hard Man', 'Hard Knuckle', 'Magnet Missile'],
      ['Top Man', 'Top Spin', 'Hard Knuckle'],
      ['Snake Man', 'Search Snake', 'Needle Cannon'],
      ['Spark Man', 'Spark Shock', 'Shadow Blade'],
      ['Shadow Man', 'Shadow Blade', 'Top Spin']
    ],
    gives: { 0: ['Rush Jet'], 7: ['Rush Marine'] },
    // after the eight: Doc Robot comes back in these four stages (stage numbers 8-11, in this order)
    docRobot: [0, 2, 6, 7],
    tips: [
      'An order where each boss meets its weakness (Magnet Man and Snake Man take the Mega Buster): Magnet Man, Hard Man, Top Man, Shadow Man, Spark Man, Snake Man, Gemini Man, Needle Man.',
      'Once all eight are beaten, Doc Robot waits in the Needle, Gemini, Spark and Shadow stages. Then Wily\'s castle opens.',
      'Rush Coil is yours from the start. Rush Jet comes from Needle Man, Rush Marine from Shadow Man.',
      'Slide with DOWN + A. Break Man (Proto Man) appears in some stages before you fight him.',
      'The game gives a password after each stage.'
    ],
    ram: {
      hp: 0xA2, lives: 0xAE, livesShown: 0, stage: 0x22,
      tanks: [['E-Tanks', 0xAF]],
      // bit 7 of each energy byte is "owned"
      weapons: [[0xA4, 0xA4, 0x80], [0xA6, 0xA6, 0x80], [0xA3, 0xA3, 0x80], [0xA5, 0xA5, 0x80], [0xA7, 0xA7, 0x80], [0xA8, 0xA8, 0x80], [0xAA, 0xAA, 0x80], [0xAC, 0xAC, 0x80]],
      more: [['Rush Coil', 0xA9, 0xA9, 0x80], ['Rush Marine', 0xAB, 0xAB, 0x80], ['Rush Jet', 0xAD, 0xAD, 0x80]],
      boss: { hp: 0xB0 },                               // filled to 0x9C when the fight starts; 0 when no bar shows
      phase: 0x60, done: 0x61,                          // 60: 0 the eight, 9 Doc Robot, 0x12 castle; 61: stages done this phase
      doneBits: [0x01, 0x02, 0x04, 0x08, 0x10, 0x20, 0x40, 0x80],   // by stage 0-7 (and 8-11 reuse 01 04 40 80)
      stageNames: { 8: 'Needle Man\'s stage (Doc Robot)', 9: 'Gemini Man\'s stage (Doc Robot)', 10: 'Spark Man\'s stage (Doc Robot)', 11: 'Shadow Man\'s stage (Doc Robot)' },
      fortress: [12, 'Wily\'s castle']
    }
  };

  var MM4 = {
    title: 'Mega Man 4', short: 'MM4',
    bosses: [
      ['Bright Man', 'Flash Stopper', 'Rain Flush'],
      ['Toad Man', 'Rain Flush', 'Drill Bomb'],
      ['Drill Man', 'Drill Bomb', 'Dive Missile'],
      ['Pharaoh Man', 'Pharaoh Shot', 'Flash Stopper'],
      ['Ring Man', 'Ring Boomerang', 'Pharaoh Shot'],
      ['Dust Man', 'Dust Crusher', 'Ring Boomerang'],
      ['Dive Man', 'Dive Missile', 'Skull Barrier'],
      ['Skull Man', 'Skull Barrier', 'Dust Crusher']
    ],
    gives: { 1: ['Rush Marine'], 2: ['Rush Jet'] },
    tips: [
      'An order where each boss after the first meets its weakness: Toad Man, Bright Man, Pharaoh Man, Ring Man, Dust Man, Skull Man, Dive Man, Drill Man.',
      'Hold B to charge the Mega Buster.',
      'The Wire and the Balloon are hidden in two of the eight stages. Both help in the fortresses.',
      'After the eight come Dr. Cossack\'s citadel, then Wily\'s.',
      'The game gives a password after each stage.'
    ],
    ram: {
      hp: 0xB0, lives: 0xA1, livesShown: 0, stage: 0x22,
      tanks: [['E-Tanks', 0xA2]],
      weapons: [[0xBC, 0xBC, 0x80], [0xB4, 0xB4, 0x80], [0xB9, 0xB9, 0x80], [0xBB, 0xBB, 0x80], [0xB8, 0xB8, 0x80], [0xBA, 0xBA, 0x80], [0xB7, 0xB7, 0x80], [0xBD, 0xBD, 0x80]],
      more: [['Rush Coil', 0xB1, 0xB1, 0x80], ['Rush Marine', 0xB3, 0xB3, 0x80], ['Rush Jet', 0xB2, 0xB2, 0x80], ['Wire', 0xB5, 0xB5, 0x80], ['Balloon', 0xB6, 0xB6, 0x80]],
      boss: { hp: 0xBF },                               // every boss fills BF to 28 at the start of its fight
      fortress: [8, 'Cossack and Wily\'s fortresses']
    }
  };

  var MM5 = {
    title: 'Mega Man 5', short: 'MM5',
    bosses: [
      ['Gravity Man', 'Gravity Hold', 'Star Crash'],
      ['Wave Man', 'Water Wave', 'Charge Kick'],
      ['Stone Man', 'Power Stone', 'Napalm Bomb'],
      ['Gyro Man', 'Gyro Attack', 'Gravity Hold'],
      ['Star Man', 'Star Crash', 'Water Wave'],
      ['Charge Man', 'Charge Kick', 'Power Stone'],
      ['Napalm Man', 'Napalm Bomb', 'Crystal Eye'],
      ['Crystal Man', 'Crystal Eye', 'Gyro Attack']
    ],
    gives: { 3: ['Rush Jet'], 4: ['Super Arrow'] },
    found: { 0: ['a Beat plate'], 1: ['a Beat plate'], 2: ['a Beat plate'], 3: ['a Beat plate'], 4: ['a Beat plate'], 5: ['a Beat plate'], 6: ['a Beat plate'], 7: ['a Beat plate'] },
    tips: [
      'An order where each boss after the first meets its weakness: Stone Man, Charge Man, Wave Man, Star Man, Gravity Man, Gyro Man, Crystal Man, Napalm Man.',
      'Each of the eight stages hides one of the plates M-E-G-A-M-A-N-V. All eight bring Beat, the bird helper.',
      'The charged Mega Buster is strong, but a hit while charging loses the charge.',
      'M-Tanks refill your life and every weapon at once.',
      'After the eight come Proto Man\'s castle (as the story calls it), then Wily\'s.'
    ],
    ram: {
      hp: 0xB0, lives: 0xBF, livesShown: 0, stage: 0x26,
      tanks: [['E-Tanks', 0xBD], ['M-Tanks', 0xBE]],
      weapons: [[0xB7, 0xB7, 0x80], [0xB1, 0xB1, 0x80], [0xB6, 0xB6, 0x80], [0xB2, 0xB2, 0x80], [0xB9, 0xB9, 0x80], [0xB8, 0xB8, 0x80], [0xB4, 0xB4, 0x80], [0xB3, 0xB3, 0x80]],
      more: [['Rush Coil', 0xBA, 0xBA, 0x80], ['Rush Jet', 0xBB, 0xBB, 0x80], ['Super Arrow', 0xB5, 0xB5, 0x80], ['Beat', 0xBC, 0xBC, 0x80]],
      plates: [0x6D, 'MEGAMANV'],                       // one bit per letter, left to right; all eight (FF) gives Beat
      fortress: [8, 'Proto Man and Wily\'s castles']
    }
  };

  var MM6 = {
    title: 'Mega Man 6', short: 'MM6',
    bosses: [
      ['Blizzard Man', 'Blizzard Attack', 'Flame Blast'],
      ['Wind Man', 'Wind Storm', 'Centaur Flash'],
      ['Plant Man', 'Plant Barrier', 'Blizzard Attack'],
      ['Flame Man', 'Flame Blast', 'Wind Storm'],
      ['Yamato Man', 'Yamato Spear', 'Silver Tomahawk'],
      ['Tomahawk Man', 'Silver Tomahawk', 'Plant Barrier'],
      ['Knight Man', 'Knight Crusher', 'Yamato Spear'],
      ['Centaur Man', 'Centaur Flash', 'Knight Crusher']
    ],
    gives: { 2: ['the Jet adaptor'], 3: ['the Power adaptor'] },
    found: { 4: ['Beat plate E'], 5: ['Beat plate B'], 6: ['Beat plate A'], 7: ['Beat plate T'] },
    tips: [
      'An order where each boss after the first meets its weakness: Blizzard Man, Plant Man, Tomahawk Man, Yamato Man, Knight Man, Centaur Man, Wind Man, Flame Man.',
      'Some stages have two ways to the end. The Beat plates sit on the other paths, so the Power or Jet adaptor is often needed to reach them.',
      'Power Mega Man (after Flame Man) breaks blocks with a charged punch; Jet Mega Man (after Plant Man) can hover for a short time.',
      'With the Energy Balancer, weapon capsules refill the emptiest weapon when the buster is in use.',
      'After the eight come Mr. X\'s fortress, then Wily\'s.'
    ],
    ram: {
      full: 27,                                          // a full bar is 27 (0x1B) in this game
      hp: 0x3E5, lives: 0xA9, livesShown: 0, stage: 0x51,
      tanks: [['E-Tanks', 0x6A1]],
      // weapon slots 0x0689-0x0690 hold the energy, or 0x80 when the weapon is not owned (bit 0 = "owned unless 0x80")
      weapons: [[0x68B, 0x68B, 0], [0x68A, 0x68A, 0], [0x68D, 0x68D, 0], [0x68C, 0x68C, 0], [0x689, 0x689, 0], [0x68F, 0x68F, 0], [0x68E, 0x68E, 0], [0x690, 0x690, 0]],
      more: [['Power adaptor', null, 0x694, 0x01], ['Jet adaptor', null, 0x695, 0x01], ['Beat', 0x691, 0x691, 0], ['Energy Balancer', null, 0x696, 0xFF]],
      plates: [[[0x692, 4], [0x693, 4], [0x695, 4], [0x694, 4]], 'BEAT'],
      fortress: [8, 'Mr. X\'s fortress, then Wily\'s']
    }
  };

  // ---------------------------------------------------------------- the Game Boy games (Mega Man I-V, USA)
  // Game Boy offsets are the CPU's address space (0xC000-0xDFFF work RAM); ranges are the pieces read each update. All
  // found in the desktop harness (tests/probe.c, SameBoy) on the USA ROMs: see packs/mm/RAM.md. The pause screen lists
  // weapons as two-letter labels; each has an owned bit and an energy byte (0x98 = full, and 0x98 is a full life bar too).
  // Bosses are beaten when their weapon is owned. Weaknesses are not listed (null) for these games.
  // Each game has two sets of four bosses: the first from the stage select, the second after the first fortress.
  var GB = { full: 0x98, mask: 0xFF, percent: true };
  function gb(o) { for (var k in GB) if (o[k] === undefined) o[k] = GB[k]; return o; }
  var HALVES = [['The first four', [0, 1, 2, 3]], ['The second four', [4, 5, 6, 7]]];

  var GB1 = {
    title: 'Mega Man: Dr. Wily\'s Revenge', short: 'MM I', moreLabel: 'Items and extra weapons', groups: HALVES,
    bosses: [
      ['Cut Man', 'Rolling Cutter', null], ['Ice Man', 'Ice Slasher', null], ['Elec Man', 'Thunder Beam', null], ['Fire Man', 'Fire Storm', null],
      ['Heat Man', 'Atomic Fire', null], ['Flash Man', 'Time Stopper', null], ['Quick Man', 'Quick Boomerang', null], ['Bubble Man', 'Bubble Lead', null]
    ],
    tips: [
      'The stage select has Cut Man, Ice Man, Elec Man and Fire Man. The other four come later.',
      'Enker, a Mega Man Killer, gives the Mirror Buster.',
      'The cartridge has no save: the game gives a password, and save states (the SAVE button) keep your place too.',
      'Pause with START to switch weapons.'
    ],
    ram: gb({
      ranges: [[0xC108, 1], [0xDFA1, 0x0D]],
      hp: 0xDFA3, lives: 0xC108, livesShown: -1,          // the HUD shows C108 - 1
      tanks: [],
      // energy DFA3-DFAD in pause-screen order P, CU, EL, IC, FI, CA, HE, FL, QU, BU, EN; owned bits DFA1 (P..FL) and DFA2 (QU, BU, EN)
      weapons: [[0xDFA4, 0xDFA1, 0x02], [0xDFA6, 0xDFA1, 0x08], [0xDFA5, 0xDFA1, 0x04], [0xDFA7, 0xDFA1, 0x10],
                [0xDFA9, 0xDFA1, 0x40], [0xDFAA, 0xDFA1, 0x80], [0xDFAB, 0xDFA2, 0x01], [0xDFAC, 0xDFA2, 0x02]],
      more: [['Carry', 0xDFA8, 0xDFA1, 0x20], ['Mirror Buster (Enker)', 0xDFAD, 0xDFA2, 0x04]]
    })
  };

  var GB2 = {
    title: 'Mega Man II', short: 'MM II', moreLabel: 'Rush and extra weapons', groups: HALVES,
    bosses: [
      ['Crash Man', 'Crash Bomber', null], ['Metal Man', 'Metal Blade', null], ['Air Man', 'Air Shooter', null], ['Wood Man', 'Leaf Shield', null],
      ['Needle Man', 'Needle Cannon', null], ['Magnet Man', 'Magnet Missile', null], ['Hard Man', 'Hard Knuckle', null], ['Top Man', 'Top Spin', null]
    ],
    tips: [
      'The stage select has Crash Man, Metal Man, Air Man and Wood Man. Needle, Magnet, Hard and Top Man come later.',
      'Quint, a Mega Man Killer, gives the Sakugarne.',
      'The cartridge has no save: the game gives a password, and save states keep your place too.'
    ],
    ram: gb({
      ranges: [[0xCFD0, 0x1A]],
      hp: 0xCFD0, lives: 0xCFE8, livesShown: 0,
      tanks: [['E-Tanks', 0xCFE9]],
      // energy CFD0-CFDC: P, RC, RM, RJ, TP, AR, WD, ME, CL, NE, HA, MG, SG; owned bits CFDE (TP AR WD ME CL NE HA MG) and CFDD (RC RM RJ SG)
      weapons: [[0xCFD8, 0xCFDE, 0x10], [0xCFD7, 0xCFDE, 0x08], [0xCFD5, 0xCFDE, 0x02], [0xCFD6, 0xCFDE, 0x04],
                [0xCFD9, 0xCFDE, 0x20], [0xCFDB, 0xCFDE, 0x80], [0xCFDA, 0xCFDE, 0x40], [0xCFD4, 0xCFDE, 0x01]],
      more: [['Rush Coil', 0xCFD1, 0xCFDD, 0x01], ['Rush Marine', 0xCFD2, 0xCFDD, 0x02], ['Rush Jet', 0xCFD3, 0xCFDD, 0x04], ['Sakugarne (Quint)', 0xCFDC, 0xCFDD, 0x08]]
    })
  };

  var GB3 = {
    title: 'Mega Man III', short: 'MM III', moreLabel: 'Rush and extra weapons', groups: HALVES,
    bosses: [
      ['Spark Man', 'Spark Shock', null], ['Snake Man', 'Search Snake', null], ['Gemini Man', 'Gemini Laser', null], ['Shadow Man', 'Shadow Blade', null],
      ['Dive Man', 'Dive Missile', null], ['Skull Man', 'Skull Barrier', null], ['Drill Man', 'Drill Bomb', null], ['Dust Man', 'Dust Crusher', null]
    ],
    tips: [
      'The stage select has Spark Man, Snake Man, Gemini Man and Shadow Man. Dive, Skull, Drill and Dust Man come later.',
      'Punk, a Mega Man Killer, gives the Screw Crusher.',
      'The cartridge has no save: the game gives a password, and save states keep your place too.'
    ],
    ram: gb({
      ranges: [[0xDD08, 1], [0xDE9A, 0x0E]],
      hp: 0xDE9C, lives: 0xDD08, livesShown: -1,
      tanks: [],
      // energy DE9C-DEA7: P, RC, SP, GE, SN, SH, PU, RJ, DI, SK, DR, DU; owned bits DE9A (P..RJ) and DE9B (DI SK DR DU)
      weapons: [[0xDE9E, 0xDE9A, 0x04], [0xDEA0, 0xDE9A, 0x10], [0xDE9F, 0xDE9A, 0x08], [0xDEA1, 0xDE9A, 0x20],
                [0xDEA4, 0xDE9B, 0x01], [0xDEA5, 0xDE9B, 0x02], [0xDEA6, 0xDE9B, 0x04], [0xDEA7, 0xDE9B, 0x08]],
      more: [['Rush Coil', 0xDE9D, 0xDE9A, 0x02], ['Rush Jet', 0xDEA3, 0xDE9A, 0x80], ['Screw Crusher (Punk)', 0xDEA2, 0xDE9A, 0x40]]
    })
  };

  // Mega Man IV and V: a second pause page (NEXT) with the tanks, two items and the P-chips, the same in both games
  var GB45 = { lives: 0xDF34, livesShown: -1, tanks: [['E-Tanks', 0xDF38], ['W-Tanks', 0xDF3A]], flags: [['SP', 0xDF3B, 0xFF], ['EB', 0xDF3C, 0xFF]], counts: [['P-chips', 0xDF3D, 0xDF3E]] };
  function gb45(o) { for (var k in GB45) o[k] = GB45[k]; return gb(o); }

  var GB4 = {
    title: 'Mega Man IV', short: 'MM IV', moreLabel: 'Helpers and extra weapons', groups: HALVES, platesLabel: 'BEAT letters',
    bosses: [
      ['Toad Man', 'Rain Flush', null], ['Bright Man', 'Flash Stopper', null], ['Pharaoh Man', 'Pharaoh Shot', null], ['Ring Man', 'Ring Boomerang', null],
      ['Crystal Man', 'Crystal Eye', null], ['Napalm Man', 'Napalm Bomb', null], ['Stone Man', 'Power Stone', null], ['Charge Man', 'Charge Kick', null]
    ],
    tips: [
      'The stage select has Toad Man, Bright Man, Pharaoh Man and Ring Man. Crystal, Napalm, Stone and Charge Man come later.',
      'P-chips picked up in the stages buy items in Dr. Light\'s lab.',
      'Ballade, a Mega Man Killer, gives the Ballade Cracker. The letters B, E, A and T you have found show on the second pause page.',
      'The tanks, items and P-chips are on the second page of the pause screen (NEXT).',
      'The cartridge has no save: the game gives a password, and save states keep your place too.'
    ],
    ram: gb45({
      ranges: [[0xDEAC, 0x93]],
      hp: 0xDEAE,
      // energy DEAE-DEBA: P, RC, TO, BR, PH, RI, BE, BA, RJ, CR, NA, ST, CH; owned bits DEAC (P..BA) and DEAD (RJ CR NA ST CH)
      weapons: [[0xDEB0, 0xDEAC, 0x04], [0xDEB1, 0xDEAC, 0x08], [0xDEB2, 0xDEAC, 0x10], [0xDEB3, 0xDEAC, 0x20],
                [0xDEB7, 0xDEAD, 0x02], [0xDEB8, 0xDEAD, 0x04], [0xDEB9, 0xDEAD, 0x08], [0xDEBA, 0xDEAD, 0x10]],
      more: [['Rush Coil', 0xDEAF, 0xDEAC, 0x02], ['Rush Jet', 0xDEB6, 0xDEAD, 0x01], ['Beat', 0xDEB4, 0xDEAC, 0x40], ['Ballade Cracker (Ballade)', 0xDEB5, 0xDEAC, 0x80]],
      plates: [0xDF37, 'BEAT']                            // one bit per letter: 01 B, 02 E, 04 A, 08 T
    })
  };

  var GB5 = {
    title: 'Mega Man V', short: 'MM V', moreLabel: 'Helpers and extra weapons', groups: HALVES, platesLabel: 'Gems', plateNames: ['1', '2', '3', '4'],
    bosses: [
      ['Mercury', 'Grab Buster', null], ['Venus', 'Bubble Bomb', null], ['Mars', 'Photon Missile', null], ['Neptune', 'Salt Water', null],
      ['Jupiter', 'Electric Shock', null], ['Saturn', 'Black Hole', null], ['Uranus', 'Deep Digger', null], ['Pluto', 'Break Dash', null]
    ],
    tips: [
      'The bosses are the Stardroids. Mercury, Venus, Mars and Neptune come first; Jupiter, Saturn, Uranus and Pluto later.',
      'Mega Man fights with the Mega Arm, a rocket fist (hold B to charge it).',
      'P-chips picked up in the stages buy items in Dr. Light\'s lab.',
      'The tanks, items, gems and P-chips are on the second page of the pause screen (NEXT).',
      'The cartridge has no save: the game gives a password, and save states keep your place too.'
    ],
    ram: gb45({
      ranges: [[0xDE9C, 0xA3]],
      hp: 0xDE9E,
      // energy DE9E-DEAA: P, RC, ME, VE, MA, NE, TA, EA, RJ, JU, SA, PL, UR; owned bits DE9C (P..EA) and DE9D (RJ JU SA PL UR)
      weapons: [[0xDEA0, 0xDE9C, 0x04], [0xDEA1, 0xDE9C, 0x08], [0xDEA2, 0xDE9C, 0x10], [0xDEA3, 0xDE9C, 0x20],
                [0xDEA7, 0xDE9D, 0x02], [0xDEA8, 0xDE9D, 0x04], [0xDEA9, 0xDE9D, 0x08], [0xDEAA, 0xDE9D, 0x10]],
      more: [['Rush Coil', 0xDE9F, 0xDE9C, 0x02], ['Rush Jet', 0xDEA6, 0xDE9D, 0x01], ['Tango', 0xDEA4, 0xDE9C, 0x40], ['Spark Chaser (EA)', 0xDEA5, 0xDE9C, 0x80]],
      plates: [0xDF37, '1234']                            // the four gem icons on the second pause page, one bit each
    })
  };

  // ---------------------------------------------------------------- Mega Man 7 (SNES, USA)
  // SNES offsets count from 7E0000 (work RAM). Weapon bytes as in Mega Man 3-5: bit 7 owned, the low 5 bits energy (0x1C
  // full), every other byte from 0B83. Found with tests/poke_scan.c on the pause screen (page 2: the R button).
  var MM7 = {
    title: 'Mega Man 7', short: 'MM7', moreLabel: 'Rush, Beat and more', groups: HALVES, platesLabel: 'RUSH letters',
    bosses: [
      ['Freeze Man', 'Freeze Cracker', null], ['Junk Man', 'Junk Shield', null], ['Burst Man', 'Danger Wrap', null], ['Cloud Man', 'Thunder Bolt', null],
      ['Spring Man', 'Wild Coil', null], ['Slash Man', 'Slash Claw', null], ['Shade Man', 'Noise Crush', null], ['Turbo Man', 'Scorch Wheel', null]
    ],
    tips: [
      'Freeze Man, Junk Man, Burst Man and Cloud Man come first. Spring, Slash, Shade and Turbo Man open after the Robot Museum.',
      'Bolts picked up in the stages buy items from Auto in Dr. Light\'s lab.',
      'The tanks, items, bolts and lives are on the second page of the pause screen (the R button).',
      'The game gives a password; save states keep your place too.'
    ],
    ram: {
      ranges: [[0x0B81, 0x27], [0x0C2E, 1]],
      hp: 0x0C2E, lives: 0x0B81, livesShown: 0,
      tanks: [['E-Tanks', 0x0BA0], ['W-Tanks', 0x0BA1], ['S-Tanks', 0x0BA2]],
      flags: [['EX', 0x0BA4, 0x20], ['PU', 0x0BA4, 0x40], ['EB', 0x0BA4, 0x80]],
      counts: [['Bolts', 0x0BA6, 0x0BA7]],
      weapons: [[0x0B85, 0x0B85, 0x80], [0x0B89, 0x0B89, 0x80], [0x0B91, 0x0B91, 0x80], [0x0B87, 0x0B87, 0x80],
                [0x0B93, 0x0B93, 0x80], [0x0B8D, 0x0B8D, 0x80], [0x0B8F, 0x0B8F, 0x80], [0x0B8B, 0x0B8B, 0x80]],
      more: [['Rush Coil', 0x0B9B, 0x0B9B, 0x80], ['Rush Jet', 0x0B99, 0x0B99, 0x80], ['Rush Search', 0x0B97, 0x0B97, 0x80],
             ['Super Adaptor', 0x0B9F, 0x0B9F, 0x80], ['Proto Shield', 0x0B95, 0x0B95, 0x80], ['Beat', 0x0B9D, 0x0B9D, 0x80]],
      plates: [0x0BA4, 'RUSH']                            // 01 R, 02 U, 04 S, 08 H
    }
  };

  // Mega Man & Bass (GBA, USA). Progress is one block of EWRAM at 02016300 (1E300 here: EWRAM starts at 0x8000 in the
  // pack's address space): the character, lives, eleven weapon slots and the bolts. Life is in IWRAM. See RAM.md.
  var MMB = {
    title: 'Mega Man & Bass', short: 'MM&B', moreLabel: 'Helpers',
    bosses: [
      ['Cold Man', 'Ice Wall', null], ['Astro Man', 'Copy Vision', null], ['Ground Man', 'Spread Drill', null], ['Pirate Man', 'Remote Mine', null],
      ['Burner Man', 'Wave Burner', null], ['Magic Man', 'Magic Card', null], ['Tengu Man', 'Tengu Blade', null], ['Dynamo Man', 'Lightning Bolt', null]
    ],
    tips: [
      'You pick Mega Man or Bass when you start; the page follows whichever you are playing.',
      'A Robot Master\'s weapon is yours once you beat them, so the weapons list is also the bosses beaten.',
      'Bolts buy parts from Auto in the lab. The pause screen\'s second page (R) shows lives, bolts and CDs.',
      'Mega Man has Rush Search, Beat and Eddie; Bass has Treble Boost instead.'
    ],
    ram: {
      ranges: [[0x4F8C, 1], [0x1E300, 0x30]],
      mask: 0x7F, hp: 0x4F8C, lives: 0x1E30C, livesShown: 0,
      who: [0x1E304, ['Mega Man', 'Bass']],
      tanks: [],
      counts: [['Bolts', 0x1E32E, 0x1E32F]],
      // each slot: bit 0x80 owned, the low 7 bits the energy (28 full)
      weapons: [[0x1E31A, 0x1E31A, 0x80], [0x1E31E, 0x1E31E, 0x80], [0x1E310, 0x1E310, 0x80], [0x1E314, 0x1E314, 0x80],
                [0x1E316, 0x1E316, 0x80], [0x1E318, 0x1E318, 0x80], [0x1E31C, 0x1E31C, 0x80], [0x1E312, 0x1E312, 0x80]],
      more: [[['Rush Search', 'Treble Boost'], 0x1E320, 0x1E320, 0x80], [['Beat', null], 0x1E322, 0x1E322, 0x80],
             [['Eddie', null], 0x1E324, 0x1E324, 0x80]]
    }
  };

  // Mega Man 8 (PS1, USA, SLUS-00453). Offsets into the PS1's main RAM (0x80000000 = 0). See RAM.md.
  var MM8 = {
    title: 'Mega Man 8', short: 'MM8', moreLabel: 'From Dr. Light', groups: HALVES,
    bosses: [
      ['Tengu Man', 'Tornado Hold', null], ['Frost Man', 'Ice Wave', null], ['Clown Man', 'Thunder Claw', null], ['Grenade Man', 'Flash Bomb', null],
      ['Sword Man', 'Flame Sword', null], ['Search Man', 'Homing Sniper', null], ['Astro Man', 'Astro Crush', null], ['Aqua Man', 'Water Balloon', null]
    ],
    tips: [
      'Bolts are hidden in the stages; spend them on parts in Dr. Light\'s lab between stages.',
      'The pause screen\'s ITEM page shows the Rush adaptors and the parts you have.',
      'The game saves to a memory card; save states keep your place too.'
    ],
    ram: {
      ranges: [[0x15E283, 1], [0x16D2F0, 2], [0x1B1EAC, 0x28], [0x1C3370, 1]],
      mask: 0x7F, full: 40, hp: 0x15E283, lives: 0x1C3370, livesShown: 0,
      tanks: [],
      counts: [['Bolts', 0x16D2F0, 0x16D2F1]],
      // one 4-byte entry per weapon from 1B1EAC: Mega Buster, Mega Ball, Flash Bomb, Thunder Claw, Ice Wave, Tornado Hold, Water
      // Balloon, Flame Sword, Homing Sniper, Astro Crush: byte 0 nonzero when owned, byte 3 the energy (40 full)
      weapons: [[0x1B1EC3, 0x1B1EC0, 0xFF], [0x1B1EBF, 0x1B1EBC, 0xFF], [0x1B1EBB, 0x1B1EB8, 0xFF], [0x1B1EB7, 0x1B1EB4, 0xFF],
                [0x1B1ECB, 0x1B1EC8, 0xFF], [0x1B1ECF, 0x1B1ECC, 0xFF], [0x1B1ED3, 0x1B1ED0, 0xFF], [0x1B1EC7, 0x1B1EC4, 0xFF]],
      more: [['Mega Ball', 0x1B1EB3, 0x1B1EB0, 0xFF]]
    }
  };

  // Mega Man Powered Up (PSP, USA, ULUS-10091): the remake of the first game, with Oil Man and Time Man added. Offsets into
  // the PSP's RAM (0x08000000 = 0), checked with tests/probe.c in the opening stage (New Style): see RAM.md. Life and lives
  // only; the bosses are ticked by hand. Weaknesses are not written up yet (null) rather than guessed.
  var MMPU = {
    title: 'Mega Man Powered Up', short: 'MMPU',
    bosses: [
      ['Cut Man', 'Rolling Cutter', null], ['Guts Man', 'Super Arm', null], ['Ice Man', 'Ice Slasher', null], ['Bomb Man', 'Hyper Bomb', null],
      ['Fire Man', 'Fire Storm', null], ['Elec Man', 'Thunder Beam', null], ['Oil Man', 'Oil Slider', null], ['Time Man', 'Time Slow', null]
    ],
    tips: [
      'New Style has the remade stages and story; Old Style plays the original stages with the new look.',
      'Beating a Robot Master with the Mega Buster alone lets you play as that Robot Master.',
      'Construction mode lets you build your own stages; Challenge mode is a set of short trials.',
      'The game saves to the Memory Stick on its own (autosave); save states keep your place too.'
    ],
    ram: {
      ranges: [[0xAE88D9, 1], [0xAF6AF8, 1]],
      mask: 0xFF, full: 28, hp: 0xAF6AF8, lives: 0xAE88D9, livesShown: 0,
      tanks: [], weapons: [], more: []
    }
  };

  return { GAMES: { 1: MM1, 2: MM2, 3: MM3, 4: MM4, 5: MM5, 6: MM6, 7: GB1, 8: GB2, 9: GB3, 10: GB4, 11: GB5, 12: MM7, 13: MMB, 14: MM8, 15: MMPU } };
})();

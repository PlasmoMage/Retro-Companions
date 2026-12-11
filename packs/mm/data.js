// Mega Man Companion pack: game data for Mega Man 1-6 (NES, USA). GPL-3.0-or-later.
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

  return { GAMES: { 1: MM1, 2: MM2, 3: MM3, 4: MM4, 5: MM5, 6: MM6 } };
})();

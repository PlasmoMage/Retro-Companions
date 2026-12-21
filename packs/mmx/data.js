// MMX Companion pack: game data for Mega Man X, X2 and X3 (SNES, USA), X4-X6 (PS1, USA) and Maverick Hunter X (PSP, USA). GPL-3.0-or-later.
// Facts here are general game knowledge written by hand; nothing is copied from the ROM. Entries marked verify: true still
// need checking against the game before they are trusted. Work-RAM addresses (ram) stay empty until checked against a ROM.
var MMX = (function () {
  'use strict';

  // [boss, their weapon, the weapon they are weak to, stage]
  var X1 = {
    title: 'Mega Man X', short: 'X1',
    bosses: [
      ['Chill Penguin', 'Shotgun Ice', 'Fire Wave', 'Snow Mountain'],
      ['Spark Mandrill', 'Electric Spark', 'Shotgun Ice', 'Power Plant'],
      ['Armored Armadillo', 'Rolling Shield', 'Electric Spark', 'Mine'],
      ['Launch Octopus', 'Homing Torpedo', 'Rolling Shield', 'Ocean'],
      ['Boomer Kuwanger', 'Boomerang Cutter', 'Homing Torpedo', 'Fortress Tower'],
      ['Sting Chameleon', 'Chameleon Sting', 'Boomerang Cutter', 'Forest'],
      ['Storm Eagle', 'Storm Tornado', 'Chameleon Sting', 'Airport'],
      ['Flame Mammoth', 'Fire Wave', 'Storm Tornado', 'Factory']
    ],
    hearts: 8, subtanks: 4,
    armor: ['Legs (dash)', 'Helmet', 'Body', 'Arms (charged weapons)'],
    extras: ['Hadouken'],
    // where things are, by boss stage: read from each stage's item list in the ROM (see docs/RAM_X1.md)
    where: {
      'Chill Penguin': ['Heart Tank', 'Legs (dash)'],
      'Spark Mandrill': ['Heart Tank', 'Sub Tank'],
      'Armored Armadillo': ['Heart Tank', 'Sub Tank', 'Hadouken'],
      'Launch Octopus': ['Heart Tank'],
      'Boomer Kuwanger': ['Heart Tank'],
      'Sting Chameleon': ['Heart Tank', 'Body'],
      'Storm Eagle': ['Heart Tank', 'Sub Tank', 'Helmet'],
      'Flame Mammoth': ['Heart Tank', 'Sub Tank', 'Arms (charged weapons)']
    },
    whereVerify: false,
    tips: [
      'A suggested order that always has the weakness ready: Chill Penguin, Spark Mandrill, Armored Armadillo, Launch Octopus, Boomer Kuwanger, Sting Chameleon, Storm Eagle, Flame Mammoth.',
      'Mega Man X has no battery save: write down the password the game gives you, or use a save state.'
    ],
    // Work-RAM offsets (7E0000 = 0), checked with tests/probe.c on the USA Rev 1 ROM: see docs/RAM_X1.md.
    ram: {
      hp: 0x0BCF, maxHp: 0x1F9A, lives: 0x1F80,
      armor: 0x1F99, armorBits: [0x08, 0x01, 0x04, 0x02],   // same order as armor[]: legs, helmet, body, arms
      hearts: 0x1F9C,                                       // one bit per Heart Tank, set per stage (found[] below)
      subtanks: 0x1F83,                                     // 4 bytes: bit 7 owned, low bits the fill
      weapons: 0x1F88,                                      // 2 bytes apart: bit 6 owned, low 6 bits energy (28 = full)
      weaponFull: 28,
      // boss index (bosses[] order) for each weapon slot in memory, which follows the pause menu
      weaponSlots: [3, 5, 2, 7, 6, 1, 4, 0],
      // boss index for each stage number (index = the stage value at 1F7A; -1 = no Maverick)
      stageBoss: [-1, 3, 5, 2, 7, 6, 1, 4, 0],
      fortress: [9, 12, "Sigma's fortress"],
      // current stage: 0 the opening highway, 1-8 the Maverick stages in weapon-slot order, 9 and up Sigma's fortress
      stage: 0x1F7A, introCleared: 0x1F9B,
      // boss fights: life in the first enemy record (32 = full); 1F10 is nonzero only while a boss fight is on
      bossHp: 0x0E8F, bossFight: 0x1F10, bossFull: 32,
      // extras[] read live: Hadouken = 1F7E bit 7 (set by the capsule code in Armored Armadillo's stage)
      extrasLive: [[0x1F7E, 0x80]],
      // the flag each where[] item sets when collected, [address, bit]: from the stage item lists and capsule code
      found: {
        'Chill Penguin': [[0x1F9C, 0x01], [0x1F99, 0x08]],
        'Spark Mandrill': [[0x1F9C, 0x40], [0x1F99, 0x40]],
        'Armored Armadillo': [[0x1F9C, 0x02], [0x1F99, 0x20], [0x1F7E, 0x80]],
        'Launch Octopus': [[0x1F9C, 0x80]],
        'Boomer Kuwanger': [[0x1F9C, 0x20]],
        'Sting Chameleon': [[0x1F9C, 0x08], [0x1F99, 0x04]],
        'Storm Eagle': [[0x1F9C, 0x04], [0x1F99, 0x10], [0x1F99, 0x01]],
        'Flame Mammoth': [[0x1F9C, 0x10], [0x1F99, 0x80], [0x1F99, 0x02]]
      }
    }
  };

  var X2 = {
    title: 'Mega Man X2', short: 'X2',
    bosses: [
      ['Wire Sponge', 'Strike Chain', 'Sonic Slicer', 'Weather Control'],
      ['Wheel Gator', 'Spin Wheel', 'Strike Chain', 'Dinosaur Tank'],
      ['Bubble Crab', 'Bubble Splash', 'Spin Wheel', 'Deep-Sea Base'],
      ['Flame Stag', 'Speed Burner', 'Bubble Splash', 'Volcanic Zone'],
      ['Morph Moth', 'Silk Shot', 'Speed Burner', 'Robot Junkyard'],
      ['Magna Centipede', 'Magnet Mine', 'Silk Shot', 'Central Computer'],
      ['Crystal Snail', 'Crystal Hunter', 'Magnet Mine', 'Crystal Mine'],
      ['Overdrive Ostrich', 'Sonic Slicer', 'Crystal Hunter', 'Desert Base']
    ],
    hearts: 8, subtanks: 4,
    armor: ['Legs (air dash)', 'Helmet (radar)', 'Body (Giga Crush)', 'Arms (double charge)'],
    extras: ['Shoryuken'],
    // where things are, by boss stage: read from each stage's item list in the ROM (see docs/RAM_X2.md)
    where: {
      'Wire Sponge': ['Heart Tank', 'Sub Tank'],
      'Wheel Gator': ['Heart Tank', 'Arms (double charge)'],
      'Bubble Crab': ['Heart Tank', 'Sub Tank'],
      'Flame Stag': ['Heart Tank', 'Sub Tank'],
      'Morph Moth': ['Heart Tank', 'Body (Giga Crush)'],
      'Magna Centipede': ['Heart Tank', 'Sub Tank'],
      'Crystal Snail': ['Heart Tank', 'Helmet (radar)'],
      'Overdrive Ostrich': ['Heart Tank', 'Legs (air dash)']
    },
    whereVerify: false,
    tips: [
      'X-Hunters (Serges, Agile, Violen) show up in stages whose boss you have beaten. Beating them earns Zero\'s parts, which change a later part of the story. INVENTORY shows where they are waiting.',
      'The Shoryuken is in a capsule in the X-Hunter base: you need every Heart Tank, Sub Tank and armor part, and full life.',
      'Mega Man X2 has no battery save: use the password or a save state.'
    ],
    // Work-RAM offsets (7E0000 = 0), checked with tests/probe.c on the USA ROM: see docs/RAM_X2.md.
    ram: {
      block: [0x1FA0, 0x40],                                // saved progress lives in 1FA0-1FDF
      hp: 0x09FF, maxHp: 0x1FD1, lives: 0x1FB3,
      armor: 0x1FD0, armorBits: [0x08, 0x01, 0x04, 0x02],   // legs, helmet, body, arms; bits 4-7 Sub Tanks found
      hearts: 0x1FD3,
      subtanks: 0x1FB6,                                     // 4 bytes: bit 7 owned, low bits the fill
      weapons: 0x1FBB, weaponFull: 28,                      // 2 bytes apart: bit 6 owned, low 6 bits energy
      weaponSlots: [6, 2, 4, 1, 7, 0, 5, 3],                // pause-menu order: Crystal Hunter first, Speed Burner last
      moreWeapons: [['Giga Crush', 0x1FCB]],
      stageBoss: [-1, 4, 0, 2, 3, 5, 6, 7, 1],
      fortress: [9, 12, 'The final stages'],
      stage: 0x1FAD, introCleared: 0x1FD2,
      bossHp: 0x0D3F, bossFight: 0x1F38, bossFull: 32,
      extrasLive: [[0x1FB1, 0x80]],                         // Shoryuken
      hunters: 0x1FD6,
      found: {
        'Wire Sponge': [[0x1FD3, 0x80], [0x1FD0, 0x40]],
        'Wheel Gator': [[0x1FD3, 0x20], [0x1FD0, 0x02]],
        'Bubble Crab': [[0x1FD3, 0x40], [0x1FD0, 0x80]],
        'Flame Stag': [[0x1FD3, 0x02], [0x1FD0, 0x20]],
        'Morph Moth': [[0x1FD3, 0x01], [0x1FD0, 0x04]],
        'Magna Centipede': [[0x1FD3, 0x08], [0x1FD0, 0x10]],
        'Crystal Snail': [[0x1FD3, 0x10], [0x1FD0, 0x01]],
        'Overdrive Ostrich': [[0x1FD3, 0x04], [0x1FD0, 0x08]]
      }
    }
  };

  var X3 = {
    title: 'Mega Man X3', short: 'X3',
    bosses: [
      ['Blizzard Buffalo', 'Frost Shield', 'Parasitic Bomb', 'Snow Base'],
      ['Toxic Seahorse', 'Acid Burst', 'Frost Shield', 'Dam'],
      ['Tunnel Rhino', 'Tornado Fang', 'Acid Burst', 'Quarry'],
      ['Volt Catfish', 'Triad Thunder', 'Tornado Fang', 'Energy Plant'],
      ['Crush Crawfish', 'Spinning Blade', 'Triad Thunder', 'Shipyard'],
      ['Neon Tiger', 'Ray Splasher', 'Spinning Blade', 'Jungle'],
      ['Gravity Beetle', 'Gravity Well', 'Ray Splasher', 'Airport'],
      ['Blast Hornet', 'Parasitic Bomb', 'Gravity Well', 'Factory']
    ],
    hearts: 8, subtanks: 4,
    armor: ['Legs', 'Helmet', 'Body', 'Arms'],
    extras: ['Ride Armor N (Chimera)', 'Ride Armor K (Kangaroo)', 'Ride Armor H (Hawk)', 'Ride Armor F (Frog)',
      'Helmet chip', 'Arm chip (Hyper Charge)', 'Body chip', 'Leg chip', 'Gold armor (all four chips)', 'Beam saber'],
    // where things are, by boss stage: read from each stage's item list in the ROM (see docs/RAM_X3.md)
    where: {
      'Blizzard Buffalo': ['Heart Tank', 'Sub Tank', 'Legs'],
      'Toxic Seahorse': ['Heart Tank', 'Leg chip', 'Ride Armor K (Kangaroo)'],
      'Tunnel Rhino': ['Heart Tank', 'Sub Tank', 'Helmet'],
      'Volt Catfish': ['Heart Tank', 'Sub Tank', 'Body'],
      'Crush Crawfish': ['Heart Tank', 'Body chip', 'Ride Armor H (Hawk)'],
      'Neon Tiger': ['Heart Tank', 'Sub Tank', 'Arms'],
      'Gravity Beetle': ['Heart Tank', 'Arm chip (Hyper Charge)', 'Ride Armor F (Frog)'],
      'Blast Hornet': ['Heart Tank', 'Helmet chip']
    },
    whereVerify: false,
    tips: [
      'Vile, and Bit and Byte, can appear in stages. When and how you beat them changes the ending and Zero\'s fate.',
      'An enhancement chip capsule only appears once you have the matching armor part, and you can normally take only one chip. Skip them all and the gold armor (all four chips) waits in the first fortress stage.',
      'Mega Man X3 has no battery save: use the password or a save state.'
    ],
    // Work-RAM offsets (7E0000 = 0), checked with tests/probe.c on the USA ROM: see docs/RAM_X3.md.
    ram: {
      block: [0x1FA0, 0x40],
      hp: 0x09FF, maxHp: 0x1FD2, lives: 0x1FB4,
      armor: 0x1FD1, armorBits: [0x08, 0x01, 0x04, 0x02],   // legs, helmet, body, arms; bits 4-7 Sub Tanks found
      hearts: 0x1FD4,
      subtanks: 0x1FB7,                                     // 4 bytes: bit 7 owned, low bits the fill
      weapons: 0x1FBC, weaponFull: 28,                      // 2 bytes apart: bit 6 owned, low 6 bits energy
      weaponSlots: [1, 7, 3, 4, 5, 6, 0, 2],                // pause-menu order: Acid Burst first, Tornado Fang last
      moreWeapons: [['Hyper Charge', 0x1FCC]],
      stageBoss: [-1, 7, 0, 6, 1, 3, 4, 2, 5],
      fortress: [10, 14, "Doppler's fortress"],
      stageNames: { 9: "Vile's stage" },
      stage: 0x1FAE, introCleared: 0x1FD3,
      bossHp: 0x0D3F, bossFight: 0x1F1F, bossFull: 32,
      // 1FD7: low 4 bits ride armor modules N K H F, high 4 bits enhancement chips helmet, arms, body, legs
      extrasLive: [[0x1FD7, 0x01], [0x1FD7, 0x02], [0x1FD7, 0x04], [0x1FD7, 0x08],
        [0x1FD7, 0x10], [0x1FD7, 0x20], [0x1FD7, 0x40], [0x1FD7, 0x80], [0x1FD7, 0xF0, true],
        [0x1FB2, 0x80]],                                    // beam saber: X's charge code checks it (04:AB72)
      // 1FD8: Bit 01 met / 02 destroyed, Byte 04 / 08, Vile 10 beaten in his own stage / 20 beaten later;
      // 1FD9: the stage Bit (low 4 bits) and Byte (high 4 bits) turned up in; 1FB2 bit 6: Zero out of action
      story: [
        { name: 'Bit', states: [[0x1FD8, 0x02, 'Destroyed'], [0x1FD8, 0x01, 'Got away']], at: [0x1FD9, 0],
          otherwise: 'Not met yet (shows up after 2 to 4 bosses)' },
        { name: 'Byte', states: [[0x1FD8, 0x08, 'Destroyed'], [0x1FD8, 0x04, 'Got away']], at: [0x1FD9, 4],
          otherwise: 'Not met yet (shows up after 5 to 7 bosses)' },
        { name: 'Vile', states: [[0x1FD8, 0x10, 'Beaten in his own stage'], [0x1FD8, 0x20, 'Beaten']], otherwise: 'Not beaten yet' },
        { name: 'Zero', states: [[0x1FB2, 0x40, 'Out of action']], otherwise: 'Can still be called in' }
      ],
      found: {
        'Blizzard Buffalo': [[0x1FD4, 0x02], [0x1FD1, 0x10], [0x1FD1, 0x08]],
        'Toxic Seahorse': [[0x1FD4, 0x08], [0x1FD7, 0x80], [0x1FD7, 0x02]],
        'Tunnel Rhino': [[0x1FD4, 0x40], [0x1FD1, 0x40], [0x1FD1, 0x01]],
        'Volt Catfish': [[0x1FD4, 0x10], [0x1FD1, 0x20], [0x1FD1, 0x04]],
        'Crush Crawfish': [[0x1FD4, 0x20], [0x1FD7, 0x40], [0x1FD7, 0x04]],
        'Neon Tiger': [[0x1FD4, 0x80], [0x1FD1, 0x80], [0x1FD1, 0x02]],
        'Gravity Beetle': [[0x1FD4, 0x04], [0x1FD7, 0x20], [0x1FD7, 0x08]],
        'Blast Hornet': [[0x1FD4, 0x01], [0x1FD7, 0x10]]
      }
    }
  };


  // Mega Man X4 (PS1, USA). Bosses in the order of their bit in the game's "beaten" byte; the fifth entry is the technique
  // Zero learns from them (the names as the game's own pause screen shows them).
  var X4 = {
    title: 'Mega Man X4', short: 'X4', psx: true,
    bosses: [
      ['Web Spider', 'Lightning Web', 'Twin Slasher', 'Jungle', 'Raijingeki'],
      ['Frost Walrus', 'Frost Tower', 'Rising Fire', 'Snow Base', 'Hyouretsuzan'],
      ['Split Mushroom', 'Soul Body', 'Ground Hunter', 'Biolaboratory', 'Kuuenbu'],
      ['Magma Dragoon', 'Rising Fire', 'Double Cyclone', 'Volcano', 'Ryuenjin'],
      ['Jet Stingray', 'Ground Hunter', 'Lightning Web', 'Marine Base', 'Hienkyaku'],
      ['Cyber Peacock', 'Aiming Laser', 'Soul Body', 'Cyber Space', 'Rakuhouha'],
      ['Storm Owl', 'Double Cyclone', 'Aiming Laser', 'Air Force', 'Tenkuuha'],
      ['Slash Beast', 'Twin Slasher', 'Frost Tower', 'Military Train', 'Shippuuga']
    ],
    hearts: 8, subtanks: 2,
    armor: ['Helmet', 'Body (Nova Strike)', 'Arms', 'Legs'],
    extras: ['Weapon Tank', 'EX Tank'],
    tips: [
      'You choose X or Zero when you start a game and keep them to the end. Zero learns a technique from each boss instead of a weapon, and has no armor.',
      'Dr. Light\'s capsules hold X\'s four armor parts; Zero can find the same Heart and Sub Tanks.',
      'The Weapon Tank refills a weapon; the EX Tank raises the lives you start a stage with.',
      'Save to a memory card at Hunter Base between stages.'
    ],
    // PS1 main RAM (80000000 = 0), checked with tests/probe.c on the USA disc (SLUS-00561): see RAM_X4.md.
    ram: {
      layout: 'psx',
      block: [0x1721C0, 0x80],                              // the progress the game saves to the memory card
      obj: [0x1418C8, 0xD0],                                // the player
      hp: 0x141924, maxHp: 0x172206, lives: 0x172204,
      who: [0x172203, ['X', 'Zero']],
      hearts: [0x17221A, 0xFF],                             // one bit per Heart Tank; each adds 2 to max life
      armor: 0x172207, armorBits: [0x01, 0x02, 0x04, 0x08], // helmet, body, arms, legs
      beaten: 0x172219, beatenBits: [0x01, 0x02, 0x04, 0x08, 0x10, 0x20, 0x40, 0x80],
      energy: 0x141971, weaponFull: 48,                     // in the player: one byte per weapon, by bit number
      zeroEnergy: [5],                                      // the Zero techniques with an energy bar (Rakuhouha)
      subtanks: [[0x17221B, 0x10, 0x17221C], [0x17221B, 0x20, 0x17221D]], subFull: 32,   // fill = byte - 0x80
      extrasLive: [[0x17221B, 0x40], [0x17221B, 0x80]]
    }
  };

  // Mega Man X5 (PS1, USA): bosses in the order of their bit; weapon and Zero technique names as the pause screen shows
  // them. Weaknesses and stage names are not written up yet (null): they are left out rather than guessed.
  var X5 = {
    title: 'Mega Man X5', short: 'X5', psx: true,
    bosses: [
      ['Grizzly Slash', 'C-Shot', null, null, 'C-Sword'],
      ['Dark Dizzy', 'Dark Hold', null, null, 'Dark Hold'],
      ['Duff McWhalen', 'Goo Shaver', null, null, 'F-Splasher'],
      ['Mattrex', 'Ground Fire', null, null, 'Quake Blazer'],
      ['Squid Adler', 'Tri-Thunder', null, null, 'E-Blade'],
      ['Izzy Glow', 'F-Laser', null, null, 'C-Flasher'],
      ['Axle the Red', 'Spike Ball', null, null, 'Twin Dream'],
      ['The Skiver', 'Wing Spiral', null, null, 'W-Shredder']
    ],
    hearts: 8, subtanks: 2,
    armor: [], extras: ['Weapon Tank', 'EX Tank'],
    tips: [
      'You choose X or Zero at the start and can switch between stages. Zero learns a technique from each boss instead of a weapon.',
      'Rescued Reploids can give you parts; ones left behind can be lost to the Sigma virus.',
      'Save to a memory card at Hunter Base between stages.'
    ],
    // PS1 main RAM (80000000 = 0), checked with tests/probe.c on the USA disc (SLUS-01334): see docs/RAM_X5.md.
    ram: {
      layout: 'psx',
      block: [0x0D1C00, 0xC0],                              // the progress the game saves
      obj: [0x09A0A0, 0x100],                               // the player
      hp: 0x09A0FC, maxHp: [0x0D1C47, 0x0D1C48], lives: 0x0D1C45,   // max life: X's, Zero's
      who: [0x0D1C44, ['X', 'Zero']],
      hearts: [0x0D1C80, 0xFF],
      suit: [0x0D1C49, { 0: 'No armor', 1: 'Fourth Armor' }], // X: the armor worn (other values not identified yet)
      beaten: 0x0D1C4C, beatenBits: [0x01, 0x02, 0x04, 0x08, 0x10, 0x20, 0x40, 0x80],
      energy: 0x09A14A, energyStep: 2, weaponFull: 288,     // halfwords in the player, by bit number
      zeroEnergy: [1, 5, 6],                                // Zero: Dark Hold, C-Flasher, Twin Dream
      subtanks: [[0x0D1C7F, 0x10, 0x0D1C76], [0x0D1C7F, 0x20, 0x0D1C77]], subFull: 32,
      extrasLive: [[0x0D1C7F, 0x40], [0x0D1C7F, 0x80]]
    }
  };

  // Mega Man X6 (PS1, USA, Rev 1): bosses in the order of their bit; weapon names as the pause screen shows them. Zero has
  // to be unlocked in play and his technique names were not checked in the game, so the page names them by boss.
  var X6 = {
    title: 'Mega Man X6', short: 'X6', psx: true,
    bosses: [
      ['Commander Yammark', 'Yammar Option', null, null],
      ['Blizzard Wolfang', 'Ice Burst', null, null],
      ['Blaze Heatnix', 'Magma Blade', null, null],
      ['Metal Shark Player', 'Metal Anchor', null, null],
      ['Ground Scaravich', 'Ground Dash', null, null],
      ['Rainy Turtloid', 'Meteor Rain', null, null],
      ['Shield Sheldon', 'Guard Shell', null, null],
      ['Infinity Mijinion', 'Ray Arrow', null, null]
    ],
    hearts: 8, subtanks: 2,
    armor: [], extras: ['Weapon Tank', 'EX Tank'],
    tips: [
      'Reploids to rescue are spread through every stage; the Nightmare can infect them before you reach them.',
      'Nightmare Souls, dropped by Nightmare enemies, raise your rank, and rescued Reploids can give you parts.',
      'Save to a memory card at Hunter Base between stages.'
    ],
    // PS1 main RAM (80000000 = 0), checked with tests/probe.c on the USA Rev 1 disc (SLUS-01395): see docs/RAM_X6.md.
    ram: {
      layout: 'psx',
      block: [0x0CCED0, 0xE0],                              // the progress the game saves
      obj: [0x0970A0, 0x100],                               // the player
      hp: 0x0970FC, maxHp: [0x0CCF2B, 0x0CCF2C], lives: 0x0CCF09,
      who: [0x0CCF08, ['X', 'Zero']],
      hearts: [0x0CCF3C, 0xFF],
      beaten: 0x097169,               // in the player (the block's copy was not found)
      beatenBits: [0x01, 0x02, 0x04, 0x08, 0x10, 0x20, 0x40, 0x80],
      energy: 0x09714A, energyStep: 2, weaponFull: 288,
      subtanks: [[0x0CCF3B, 0x10], [0x0CCF3B, 0x20]],       // fills not found
      extrasLive: [[0x0CCF3B, 0x40], [0x0CCF3B, 0x80]],
      counts: [['Nightmare Souls', 0x0CCFA2, 0x0CCFA3]]
    }
  };

  // Mega Man Maverick Hunter X (PSP, USA, ULUS-10068): the remake of Mega Man X, with the same eight Mavericks, weapons and
  // weaknesses. The Heart Tanks and Sub Tanks are where they were on the SNES, but the four armor capsules are in other
  // stages. PSP RAM, 0x08000000 = 0; checked with tests/probe.c on real saves and in the stages: see docs/RAM_MHX.md.
  // Bosses beaten, Heart Tanks (as a count), Sub Tanks, armor, the Hadouken and weapon energy are read.
  var MHX = {
    title: 'Mega Man Maverick Hunter X', short: 'MHX',
    // X1's bosses with the remake's own stage names, as its stage select shows them
    bosses: X1.bosses.map(function (b) {
      var st = { 'Chill Penguin': 'Abandoned Missile Base', 'Spark Mandrill': 'Electromagnetic Power Plant', 'Armored Armadillo': 'Energy Mine Ruins',
        'Launch Octopus': 'Subterranean Base', 'Boomer Kuwanger': 'Fortress Tower', 'Sting Chameleon': 'Recon Base Ruins',
        'Storm Eagle': 'New-Type Airport', 'Flame Mammoth': 'Prototype Weapons Plant' }[b[0]];
      return [b[0], b[1], b[2], st];
    }),
    hearts: 8, subtanks: 4,
    armor: X1.armor,
    extras: ['Hadouken'],
    where: {
      'Chill Penguin': ['Heart Tank', 'Helmet'],
      'Spark Mandrill': ['Heart Tank', 'Sub Tank'],
      'Armored Armadillo': ['Heart Tank', 'Sub Tank', 'Hadouken'],
      'Launch Octopus': ['Heart Tank'],
      'Boomer Kuwanger': ['Heart Tank'],
      'Sting Chameleon': ['Heart Tank', 'Arms (charged weapons)'],
      'Storm Eagle': ['Heart Tank', 'Sub Tank', 'Body'],
      'Flame Mammoth': ['Heart Tank', 'Sub Tank', 'Legs (dash)']
    },
    whereVerify: false,
    tips: [
      'A suggested order that always has the weakness ready: Flame Mammoth, Chill Penguin, Spark Mandrill, Armored Armadillo, Launch Octopus, Boomer Kuwanger, Sting Chameleon, Storm Eagle. Flame Mammoth\'s stage has the Legs, so you can dash from early on.',
      'The armor capsules are not where they were on the SNES: Legs in Flame Mammoth\'s stage, Helmet in Chill Penguin\'s, Body in Storm Eagle\'s, Arms in Sting Chameleon\'s.',
      'The Escape Unit (SELECT, then the first option) leaves a stage at any time and keeps what you picked up, so you can go back for an item without beating the boss.',
      'Beating Chill Penguin first cools the lava in Flame Mammoth\'s stage; beating Launch Octopus first floods the pits in Sting Chameleon\'s stage (its Heart Tank needs that); beating Storm Eagle first darkens Spark Mandrill\'s stage but turns off its floor hazards.',
      'The Hadouken: with every Heart Tank, Sub Tank and armor part and all eight Mavericks beaten, clear Armored Armadillo\'s stage without taking a hit (or, as on the SNES, take the capsule above the boss door and leave by the Escape Unit a few times, the last time at full life with full Sub Tanks). A capsule appears; do down, down-forward, forward and shoot at full life to throw it.',
      'Skip Dr. Light\'s Arms capsule and Zero gives you his own Buster later in Sigma\'s fortress: a stronger charge shot, but no charging until then.',
      'The game saves to the Memory Stick on its own (autosave) after a stage; save states keep your place too.'
    ],
    ram: {
      layout: 'mhx',
      hp: 0xA32CB4, lives: 0xA2782B,
      inStage: 0xA32400,                                    // the HUD's max life: 0 between stages (stage select, menus)
      beaten: 0xA27830,                                     // one bit per Maverick, as the pause menu lists their weapons
      weaponSlots: [3, 5, 2, 7, 6, 1, 4, 0],                // boss index (bosses[] order) for bits 0-7
      hearts: 0xA27834,                                     // one bit per Heart Tank; max life = 16 + 2 per tank
      armor: 0xA27836, armorBits: [0x02, 0x08, 0x04, 0x01], // same order as armor[]: legs, helmet, body, arms; 10 Hadouken
      subtanks: 0xA2782C,                                   // 4 bytes: FF = not found, else the fill (32 = full)
      subFull: 32,
      energy: 0xA32CD0,                                     // 8 floats in weapon-slot order (28 = full, -1 = not owned); in a stage only
      weaponFull: 28,
      extrasLive: [[0xA27836, 0x10]]                        // Hadouken: armor byte bit 4, read by the game when a stage starts
    }
  };

  var GAMES = { 1: X1, 2: X2, 3: X3, 4: X4, 5: X5, 6: X6, 7: MHX };

  return { GAMES: GAMES };
})();

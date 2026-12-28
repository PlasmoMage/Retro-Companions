// Mega Man Zero 1-4 (GBA, USA): what the pack reads, game by game. GPL-3.0-or-later.
// Every address was found in our own probing (tests/probe.c and tests/poke_scan.c, with the pause screen open); RAM.md says
// how. Offsets are the pack's: IWRAM at 0, EWRAM at 0x8000, so EWRAM 0x0202B62C is 0x3362C here. Names were written by
// hand from playing the games.
(function () {
'use strict';
var RANKS = ['F', 'E', 'D', 'C', 'B', 'A', 'S'];

window.MMZ = {
  RANKS: RANKS,
  GAMES: {
    1: {
      title: 'Mega Man Zero', short: 'Zero',
      ram: {
        life: 0x3362C, maxLife: 0x33723,
        lives: 0x325D0, rank: 0x33718, crystals: 0x3379E, time: 0x325D8,
        tankCount: 0x3371B, tanks: 0x3371C,                   // how many Sub Tanks (0-4), then a fill byte each (32 full)
        weapons: { own: 0x33728, lv: 0x33734 },               // own: one bit each; lv: one byte each, level - 1
        elfBits: [0x33744, 20],                               // a bit per Cyber-elf from bit 1 of the first byte, in the order below:
                                                              // 10 bytes "found", then 10 bytes "not yet used" (clear: resting in peace)
        mission: 0x32574,                                     // the mission Zero is on, numbered as below (0: at the base)
        offered: { list: 0x326AC, count: 0x326C0 }            // the missions Ciel offers now: their numbers, and how many
      },
      missions: ['Resistance Base', 'Rescue Ciel', 'Retrieve Data', 'Rescue Reploid', 'Stop Mechaniloid', 'Destroy Train',
        'Rescue Colbor', 'Occupy Factory', 'Protect Factory', 'Find Shuttle', 'Duel in Desert', 'Find Hidden Base',
        'Stop the Hacking', 'Protect the Base', 'Enemy Base', 'Neo Arcadia', 'Neo Arcadia Core'],   // as Ciel's mission list writes them
      elves: [                                                // as the Elf List names them, in bit order
        ['Nurse', ['Winkie', 'Nuppie', 'Mippie', 'Reppie', 'Lippie', 'Hapitan', 'Nutan', 'Lubtan', 'Nebitan', 'Areff', 'Bireff',
          'Sireff', 'Dereff', 'Ereff', 'Fureff', 'Greff', 'Hareff', 'Ireff', 'Gireff', 'Morick', 'Keick', 'Coswick', 'Somack',
          'Motolar', 'Tielar', 'Muelar', 'Rohealar']],
        ['Animal', ['Shelter', 'Turbo', 'Gibber', 'Ribbid', 'Buffer', 'Birsky', 'Birtack', 'Birdian', 'Birtross', 'Birfly',
          'Birrair', 'Beesus', 'Beedle', 'Beenet', 'Beehoney', 'Beefive', 'Beevoize', 'Sticker', 'Stickon', 'Stickle', 'Sticken',
          'Bomga', 'Bomgu', 'Bompa', 'Bompu']],
        ['Hacker', ['Totten', 'Eenite', 'Kenite', 'Hafmargo', 'Hafmarda', 'Stoccue', 'Stocchu', 'Stoctto', 'Stocpie', 'Stocpoh',
          'Clocka', 'Clocta', 'Cloctch', 'Clocpah', 'Clocpooh', 'Itecle', 'Itemon', 'Itettle', 'Itepon', 'Iteron', 'M-orell',
          'M-oria', 'M-orque', 'M-orekka', 'M-orolli']]
      ],
      weapons: [['Z Buster', 4], ['Z Saber', 7], ['Triple Rod', 5], ['Shield Boomerang', 3]],   // name as the pause screen writes it, top level in stars
      notYet: 'Mission ranks and the code name.'
    },
    2: {
      title: 'Mega Man Zero 2', short: 'Zero 2',
      ram: {
        life: 0x3FD94, maxLife: 0x3FEED,
        lives: 0x3EBB4, rank: 0x3EBB5, crystals: 0x3FEEE, time: 0x3EBC0,
        weapons: { own: 0x3FF00, lv: 0x3FF12 },
        mission: 0x3EB34                                      // the area Zero is in: see areas (0x11 at the base)
      },
      // The areas by the game's own names, read from your ROM: a list of names in the game's text code, in mission order.
      // Mission 1 is the opening desert, which the list leaves out, so the list starts at mission 2.
      areas: { names: 0x34CBBA, count: 14, first: 2, opening: 'Opening desert', base: 0x11, baseName: 'Resistance Base' },
      weapons: [['Buster Shot', 3], ['Z Saber', 5], ['Chain Rod', 3], ['Shield Boomerang', 3]],
      notYet: 'Sub Tanks, EX skills, Cyber-elves, which missions are cleared, mission ranks and the code name.'
    },
    3: {
      title: 'Mega Man Zero 3', short: 'Zero 3',
      ram: {
        life: 0x40044,
        lives: 0x3F2B0, rank: 0x3F2B1, crystals: 0x4005A, time: 0x3F2BC,
        tanks: 0x4005C,                                      // four bytes: 0xFF not found, else the fill (32 full)
        ex: [0x40068, 2],                                     // a bit per EX skill, in the order below
        elfList: [0x3F218, 74],                               // a byte per Cyber-elf, in the order below: bit 0 have it, bit 1 used
        mission: 0x3F100                                      // the area Zero is in: see areas (0x11 at the base)
      },
      // The 15 area names in mission order (Derelict Spacecraft is mission 1), then the cards the trans server shows
      // (AREA, BOSS, MISSION) for 12 of them, matched to the names by the area.
      areas: { names: 0x36F609, count: 15, first: 1, cards: 0x36F6F3, ncards: 12, base: 0x11, baseName: 'Resistance Base' },
      elves: [                                                // as the Elf List names them, in memory order
        ['Nurse', ['Martina', 'Milvy', 'Elphy', 'Sylphy', 'Rilphy', 'Artan', 'Zictan', 'Mott', 'Dott', 'Curiph', 'Luriph',
          'Suriph', 'Tiriph', 'Yuriph', 'Beriph', 'Wiliph', 'Cyliph', 'Snoq', 'Mathiq', 'Miyaq', 'Ajiq', 'Dobuq', 'Mulaq',
          'Mailla', 'Miulla', 'Cloppe', 'Sloppe']],
        ['Animal', ['Putite', 'Balette', 'Maya', 'Kwappa', 'Gambul', 'Biraid', 'Birleaf', 'Pitapah', 'Pitapuh', 'Beetack',
          'Beenipe', 'Archim', 'Archil']],
        ['Hacker', ['Byse', 'Dylphina', 'Lizetus', 'Cottus', 'Shuthas', 'Malthas', 'Ilethas', 'Enethas', 'Busras', 'Sabras',
          'Roderas', 'Boomeras', 'Clokkle', 'Metoras', 'Metorika', 'Metorph', 'Metella', 'Meterom', 'Kynite', 'Surnite',
          'Tenite', 'Stopalla', 'Stopina', 'Stopule', 'Stopeta', 'Stoposa', 'Hanmarga', 'Hanmarji', 'Hanmarbo', 'Aina',
          'Acooi', 'Achoon', 'Anater', 'Awarne']]
      ],
      ex: ['Reflect Laser', 'V-Shot', 'Burst Shot', 'Blizzard Arrow', 'Gale Attack', 'Saber Smash', 'Split Heavens',
        'Throw Blade', '1000 Slash', 'Soul Launcher', 'Shield Sweep', 'Orbit Shield'],
      notYet: 'Chips, which missions are cleared, mission ranks and the code name; max life (the bar turns blue past 16).'
    },
    4: {
      title: 'Mega Man Zero 4', short: 'Zero 4',
      ram: {
        life: 0x3E6A4,
        lives: 0x3D910, rank: 0x3D911, crystals: 0x3E6BA, time: 0x3D918,
        tanks: 0x3E6BC,
        ex: [0x3E6CA, 1],
        elf: { carried: 0x3E6F5, lv: 0x3E6F1, max: 0x3E6F4 }, // the one elf: carried (0xFF none), Nurse/Animal/Hacker levels
        mission: 0x3D870                                      // the area Zero is in: its place on the map + 1 (0x11 in the caravan)
      },
      // The map's 16 cards (A: area, B: boss, M: mission) in map order, so card n is mission n + 1.
      areas: { cards: 0x86A487, ncards: 16, first: 1, base: 0x11, baseName: 'Caravan' },
      ex: ['Time Stopper', 'Tractor Shot', 'Burning Shot', 'Ice Javelin', 'Sky Chaser', 'Thunder Stab', 'Flame Fang', 'Ice Blade'],
      notYet: 'Chips and parts, which missions are cleared, mission ranks and the code name; max life (the bar turns blue past 16).'
    }
  }
};
})();

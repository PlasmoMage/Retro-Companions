// The Resident Evil pack's data: where each game keeps things in the PS1's main RAM (offsets from 0x80000000), and
// the games' own item names. GPL-3.0-or-later. Mapped on the USA discs in an emulator; see RAM.md. USA discs only.
var RE = {
  // Resident Evil 2, Leon's disc (SLUS-00421). Checked on a new game, scenario A.
  2: {
    title: 'Resident Evil 2 (Leon)', short: 'RE2 Leon',
    health: 0xc7e7a,                  // signed 16-bit: 200 full
    stage: 0xcc948,                   // byte: 0 = the disc's ROOM1xxx files, 1 = ROOM2xxx ... 6 = ROOM7xxx
    room: 0xcc94a,                    // byte: the room within the stage (ROOM1010 = stage 0, room 1)
    camera: 0xcc94c,                  // byte: the camera angle in use
    items: 0xccb68,                   // 4 bytes a slot: [item id, count, 0, 0]
    slots: 8,                         // shown on the status screen (2 by 4)
    special: 10,                      // the slot above the grid (the Lighter)
    // [lowest health, word, colour] from the top: the status screen's CONDITION
    condition: [[101, 'Fine', 'fine'], [41, 'Caution', 'caution'], [21, 'Caution', 'caution2'], [-999, 'Danger', 'danger']],
    // the map's title for each stage's first room (later rooms of a stage can be on other floors)
    areas: ['City Area', 'Police Station', 'Police Station', 'Sewer', 'Vacant Factory', 'Laboratory', 'Transport'],
    rooms: [30, 28, 14, 17, 10, 24, 5]   // rooms per stage on the disc (the highest number + 1)
  }
};
// The item names, as the game writes them (ids 1-99 and 130-139; 100-129 are files, which the game keeps elsewhere).
RE.names = {
    1: 'Knife', 2: 'Hand Gun', 3: 'Hand Gun', 4: 'C. Hand Gun', 5: 'Magnum', 6: 'C. Magnum', 7: 'Shotgun',
    8: 'C. Shotgun', 9: 'G. Launcher', 10: 'G. Launcher', 11: 'G. Launcher', 12: 'Bow Gun', 13: 'Colt S.A.A.',
    14: 'Spark Shot', 15: 'S. Machine Gun', 16: 'Flamethrower', 17: 'R. Launcher', 18: 'Gatling Gun',
    19: 'Machine Gun', 20: 'H. Gun Bullets', 21: 'Shotgun Shells', 22: 'M. Bullets', 23: 'Fuel', 24: 'G. Rounds',
    25: 'Flame Rounds', 26: 'Acid Rounds', 27: 'M.G. Bullets', 28: 'S. Shot Bullets', 29: 'Bow Gun Bolts',
    30: 'Ink Ribbon', 31: 'Small Key', 32: 'H. Gun Parts', 33: 'Mugnum Parts', 34: 'Shotgun Parts',
    35: 'F. Aid Spray', 36: 'Chemical FR_W09', 37: 'Chemical AC_W24', 38: 'Green Herb', 39: 'Red Herb',
    40: 'Blue Herb', 41: 'Mixed Herb', 42: 'Mixed Herb', 43: 'Mixed Herb', 44: 'Mixed Herb', 45: 'Mixed Herb',
    46: 'Mixed Herb', 47: 'Lighter', 48: 'Lockpick', 49: 'Picture', 50: 'Valve Handle', 51: 'Red Jewel',
    52: 'Red Card Key', 53: 'Blue Card Key', 54: 'Serpent Stone', 55: 'Jaguar Stone', 56: 'Blue Stone',
    57: 'Blue Stone', 58: 'Eagle Stone', 59: 'Bishop Plug', 60: 'Rook Plug', 61: 'Knight Plug', 62: 'King Plug',
    63: 'W. Box Key', 64: 'Detonator', 65: 'Plastic Bomb', 66: 'Bomb & Det.', 67: 'Crank', 68: 'Film', 69: 'Film',
    70: 'Film', 71: 'Unicorn Medal', 72: 'Eagle Medal', 73: 'Wolf Medal', 74: 'G. Cogwheel', 75: 'Manhole Opener',
    76: 'Main Fuse', 77: 'Fuse Case', 78: 'Vaccine', 79: 'Vaccine Cart.', 80: 'Film', 81: 'Base Vaccine',
    82: 'G_virus', 83: 'Special Key', 84: 'Joint S Plug', 85: 'Joint N Plug', 86: 'Cord', 87: 'Film',
    88: 'Cabin Key', 89: 'Precinct Key', 90: 'Precinct Key', 91: 'Precinct Key', 92: 'Precinct Key',
    93: 'C. Panel Key', 94: 'C. Panel Key', 95: 'P. Room Key', 96: 'MO disk', 97: 'Lab Card Key', 98: 'Master Key',
    99: 'Platform Key', 130: 'Spade Key', 131: 'Diamond Key', 132: 'Desk Key', 133: 'Heart Key', 134: 'Club Key',
    135: 'Virgin Heart', 136: 'Square Crank', 137: 'Down Key', 138: 'Up Key', 139: 'Locker Key'
};
// How the status screen shows a count: '%' for these, an infinity sign for the Gatling Gun; ids 2-30 show a count.
RE.percent = { 14: 1, 16: 1, 23: 1, 27: 1, 28: 1 };
RE.endless = { 18: 1 };

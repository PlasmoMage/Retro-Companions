// Castlevania: Symphony of the Night (PS1, USA) for the Castlevania pack: addresses and names. GPL-3.0-or-later.
// Offsets are into PS1 main RAM (80000000). Every address was mapped with tests/probe.c (packs/castlevania/RAM.md);
// the names are written by hand as the game's menus show them, each ID poked into an equipment slot and read off the screen.
(function () {
// hand items (both hands), by ID
var HAND = ['Empty hand', 'Monster vial 1', 'Monster vial 2', 'Monster vial 3', 'Shield rod', 'Leather shield', 'Knight shield',
  'Iron shield', 'AxeLord shield', 'Herald shield', 'Dark shield', 'Goddess shield', 'Shaman shield', 'Medusa shield', 'Skull shield',
  'Fire shield', 'Alucard shield', 'Sword of Dawn', 'Basilard', 'Short sword', 'Combat knife', 'Nunchaku', 'Were Bane', 'Rapier',
  'Karma Coin', 'Magic Missile', 'Red Rust', 'Takemitsu', 'Shotel', 'Orange', 'Apple', 'Banana', 'Grapes', 'Strawberry', 'Pineapple',
  'Peanuts', 'Toadstool', 'Shiitake', 'Cheesecake', 'Shortcake', 'Tart', 'Parfait', 'Pudding', 'Ice cream', 'Frankfurter', 'Hamburger',
  'Pizza', 'Cheese', 'Ham and eggs', 'Omelette', 'Morning set', 'Lunch A', 'Lunch B', 'Curry rice', 'Gyros plate', 'Spaghetti',
  'Grape juice', 'Barley tea', 'Green tea', 'Natou', 'Ramen', 'Miso soup', 'Sushi', 'Pork bun', 'Red bean bun', 'Chinese bun',
  'Dim Sum set', 'Pot roast', 'Sirloin', 'Turkey', 'Meal ticket', 'Neutron bomb', 'Power of Sire', 'Pentagram', 'Bat Pentagram',
  'Shuriken', 'Cross shuriken', 'Buffalo star', 'Flame star', 'TNT', 'Bwaka knife', 'Boomerang', 'Javelin', 'Tyrfing', 'Namakura',
  'Knuckle duster', 'Gladius', 'Scimitar', 'Cutlass', 'Saber', 'Falchion', 'Broadsword', 'Bekatowa', 'Damascus sword', 'Hunter sword',
  'Estoc', 'Bastard sword', 'Jewel knuckles', 'Claymore', 'Talwar', 'Katana', 'Flamberge', 'Iron Fist', 'Zwei hander', 'Sword of Hador',
  'Luminus', 'Harper', 'Obsidian sword', 'Gram', 'Jewel sword', 'Mormegil', 'Firebrand', 'Thunderbrand', 'Icebrand', 'Stone sword',
  'Holy sword', 'Terminus Est', 'Marsil', 'Dark Blade', 'Heaven sword', 'Fist of Tulkas', 'Gurthang', 'Mourneblade', 'Alucard sword',
  'Mablung Sword', 'Badelaire', 'Sword Familiar', 'Great Sword', 'Mace', 'Morningstar', 'Holy rod', 'Star flail', 'Moon rod', 'Chakram',
  'Fire boomerang', 'Iron ball', 'Holbein dagger', 'Blue knuckles', 'Dynamite', 'Osafune katana', 'Masamune', 'Muramasa',
  'Heart Refresh', 'Runesword', 'Antivenom', 'Uncurse', 'Life apple', 'Hammer', 'Str. potion', 'Luck potion', 'Smart potion',
  'Attack potion', 'Shield potion', 'Resist fire', 'Resist thunder', 'Resist ice', 'Resist stone', 'Resist holy', 'Resist dark',
  'Potion', 'High potion', 'Elixir', 'Manna prism', 'Vorpal blade', 'Crissaegrim', 'Yasutsuna', 'Library card', 'Alucart shield',
  'Alucart sword'];
// body, head, cloak and accessories share one list; the empty slots ('') are 0 (body), 26 (head), 48 (cloak), 57 (accessory)
var WEAR = ['', 'Cloth tunic', 'Hide cuirass', 'Bronze cuirass', 'Iron cuirass', 'Steel cuirass', 'Silver plate', 'Gold plate',
  'Platinum mail', 'Diamond plate', 'Fire mail', 'Lightning mail', 'Ice mail', 'Mirror cuirass', 'Spike Breaker', 'Alucard mail',
  'Dark armor', 'Healing mail', 'Holy mail', 'Walk armor', 'Brilliant mail', 'Mojo mail', 'Fury plate', 'Dracula tunic', 'God’s Garb',
  'Axe Lord armor', '', 'Sunglasses', 'Ballroom mask', 'Bandanna', 'Felt hat', 'Velvet hat', 'Goggles', 'Leather hat', 'Holy glasses',
  'Steel helm', 'Stone mask', 'Circlet', 'Gold circlet', 'Ruby circlet', 'Opal circlet', 'Topaz circlet', 'Beryl circlet',
  'Cat-eye circlet', 'Coral circlet', 'Dragon helm', 'Silver crown', 'Wizard hat', '', 'Cloth cape', 'Reverse cloak', 'Elven cloak',
  'Crystal cloak', 'Royal cloak', 'Blood cloak', 'Joseph’s cloak', 'Twilight cloak', '', 'Moonstone', 'Sunstone', 'Bloodstone',
  'Staurolite', 'Ring of Pales', 'Zircon', 'Aquamarine', 'Turquoise', 'Onyx', 'Garnet', 'Opal', 'Diamond', 'Lapis lazuli',
  'Ring of Ares', 'Gold Ring', 'Silver Ring', 'Ring of Varda', 'Ring of Arcana', 'Mystic pendant', 'Heart broach', 'Necklace of J',
  'Gauntlet', 'Ankh of Life', 'Ring of Feanor', 'Medal', 'Talisman', 'Duplicator', 'King’s stone', 'Covenant stone', 'Nauglamir',
  'Secret boots', 'Alucart mail'];
// relics: one byte each from 97964, in the order of the game's Relics screen (23 and 24 are never shown in this release)
var RELICS = [[0, 'Soul of Bat'], [1, 'Fire of Bat'], [2, 'Echo of Bat'], [3, 'Force of Echo'], [4, 'Soul of Wolf'], [5, 'Power of Wolf'],
  [6, 'Skill of Wolf'], [7, 'Form of Mist'], [8, 'Power of Mist'], [9, 'Gas Cloud'], [10, 'Cube of Zoe'], [11, 'Spirit Orb'],
  [12, 'Gravity Boots'], [13, 'Leap Stone'], [14, 'Holy Symbol'], [15, 'Faerie Scroll'], [16, 'Jewel of Open'], [17, 'Merman Statue'],
  [18, 'Bat Card'], [19, 'Ghost Card'], [20, 'Faerie Card'], [21, 'Demon Card'], [22, 'Sword Card'],
  [25, 'Heart of Vlad'], [26, 'Tooth of Vlad'], [27, 'Rib of Vlad'], [28, 'Ring of Vlad'], [29, 'Eye of Vlad']];
// a line for each relic, in our own words
var RELIC_DESC = {
  0: 'Turn into a bat and fly.', 1: 'The bat spits fire.', 2: 'The bat finds its way by sound in the dark.',
  3: 'The bat\u2019s sound waves hurt enemies.', 4: 'Turn into a wolf and run along the floor.', 5: 'The wolf charges at speed.',
  6: 'The wolf fights better.', 7: 'Turn into mist and drift through grates.', 8: 'The mist lasts as long as you like.',
  9: 'The mist becomes a poison cloud.', 10: 'Candles give up items.', 11: 'Shows the damage each hit does.',
  12: 'A high jump straight up.', 13: 'A second jump in mid-air.', 14: 'Wade through the deep water without harm.',
  15: 'Shows the names of enemies.', 16: 'Opens the blue doors.', 17: 'Calls the ferryman on the underground water.',
  18: 'Calls the bat familiar.', 19: 'Calls the ghost familiar.', 20: 'Calls the faerie familiar: she heals and revives.',
  21: 'Calls the demon familiar: it presses switches.', 22: 'Calls the sword familiar.',
  25: 'One of Dracula\u2019s remains.', 26: 'One of Dracula\u2019s remains.', 27: 'One of Dracula\u2019s remains.',
  28: 'One of Dracula\u2019s remains.', 29: 'One of Dracula\u2019s remains.'
};
// places that open with a relic (or the glasses): [name, needs (any one of these relic numbers, or 'glasses'), note]
var WAYPOINTS = [
  ['Blue doors', [16], 'Jewel of Open unlocks every blue door in the castle.'],
  ['Grates and vents', [7], 'Form of Mist drifts through bars and narrow gaps.'],
  ['High ledges', [13, 0, 12], 'Leap Stone, Soul of Bat or Gravity Boots reach the ledges above.'],
  ['Wide gaps and shafts', [0], 'Soul of Bat flies over them.'],
  ['Deep water', [14], 'Holy Symbol lets Alucard walk the drowned passages below the castle.'],
  ['The ferryman', [17], 'Merman Statue brings the boat on the underground water.'],
  ['Switches out of reach', [21], 'The demon familiar presses switches Alucard cannot.'],
  ['The inverted castle', ['glasses'], 'Wear the Holy glasses when you meet Richter in the keep to see the truth.'],
  ['Dracula', [25, 26, 27, 28, 29], 'All five of Dracula\u2019s remains open the way to the last fight.']
];
// the area byte at 974A0: the game's stage number, named as the file screen names it (0-12; the inverted castle adds 32).
// 31 is Richter's prologue and 65 the castle entrance on Alucard's first visit.
var PLACES = {0: 'Marble Gallery', 1: 'Outer Wall', 2: 'Long Library', 3: 'Catacombs', 4: 'Olrox\u2019s Quarters', 5: 'Abandoned Mine',
  6: 'Royal Chapel', 7: 'Entrance', 9: 'Underground Caverns', 10: 'Colosseum', 11: 'Castle Keep', 12: 'Alchemy Laboratory',
  31: 'Prologue', 32: 'Black Marble Gallery', 33: 'Reverse Outer Wall', 34: 'Forbidden Library', 35: 'Floating Catacombs',
  36: 'Death Wing\u2019s Lair', 37: 'Cave', 38: 'Anti-Chapel', 39: 'Reverse Entrance', 41: 'Reverse Caverns', 42: 'Reverse Colosseum',
  43: 'Reverse Keep', 44: 'Necromancy Laboratory', 65: 'Entrance'};
CV.GAMES[17] = {
  kind: 'sotn', title: 'Castlevania: Symphony of the Night', short: 'Symphony of the Night', hero: 'Alucard',
  // 32-bit values: HP, max HP, hearts, max hearts, MP, max MP, STR, CON, INT, LCK, then the four bonuses from equipment
  stats: 0x97BA0, lv: 0x97BE8, exp: 0x97BEC, gold: 0x97BF0, rooms: 0x3C760,
  // the file screen's percentage is rooms seen / 942 (1890 rooms read 200.6%); area: see PLACES
  area: 0x974A0, places: PLACES, roomsFull: 942,
  // the explored map: 2 bits a cell (bit 0: visited), 16 bytes (64 cells, leftmost in the high bits) a row from 06BA04;
  // each castle's rows start at `row` there and are numbered from `y0` in the room position at 09791C (column) and
  // 097920 (row); both castles span columns 2-61 and 47 rows, the inverted one stored upside down, as the game draws it
  map: { at: 0x6BA04, x: 0x9791C, y: 0x97920, cols: [2, 61], rows: 47, castles: [['Castle', 28, 5], ['Inverted castle', 99, 12]] },
  equip: 0x97C00, slots: ['Right hand', 'Left hand', 'Head', 'Body', 'Cloak', 'Accessory', 'Accessory'], hand: HAND, wear: WEAR,
  relics: { at: 0x97964, list: RELICS, desc: RELIC_DESC },
  // what Alucard carries: one count byte per item, hand items (169) from 9798A, worn items (90) from 97A33; equipped
  // pieces are not counted. The menu's own order follows at 97A8D (hand) and 97B36 (worn).
  bag: { hand: 0x9798A, wear: 0x97A33 },
  waypoints: WAYPOINTS,
  familiars: [[18, 'Bat'], [19, 'Ghost'], [20, 'Faerie'], [21, 'Demon'], [22, 'Sword']],
  tips: ['Death takes the starting gear in the castle entrance; Alucard finds it all again as he goes.',
    'Relics give the bat, wolf and mist forms and new moves: the Relics screen in the menu turns each one on or off.',
    'A card relic calls a familiar that fights beside Alucard and grows with use.',
    'ROOMS in the menu counts the rooms you have seen; the file screen shows them as a percentage of the castle, past 100% once the inverted castle opens.',
    'Potions, food and thrown weapons are counted on SUPPLIES as you carry them; what Alucard wears is not counted there.']
};
})();

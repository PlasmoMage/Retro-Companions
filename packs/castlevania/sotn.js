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
CV.GAMES[17] = {
  kind: 'sotn', title: 'Castlevania: Symphony of the Night', short: 'Symphony of the Night', hero: 'Alucard',
  // 32-bit values: HP, max HP, hearts, max hearts, MP, max MP, STR, CON, INT, LCK, then the four bonuses from equipment
  stats: 0x97BA0, lv: 0x97BE8, exp: 0x97BEC, gold: 0x97BF0, rooms: 0x3C760,
  equip: 0x97C00, slots: ['Right hand', 'Left hand', 'Head', 'Body', 'Cloak', 'Accessory', 'Accessory'], hand: HAND, wear: WEAR,
  relics: { at: 0x97964, list: RELICS },
  familiars: [[18, 'Bat'], [19, 'Ghost'], [20, 'Faerie'], [21, 'Demon'], [22, 'Sword']],
  tips: ['Death takes the starting gear in the castle entrance; Alucard finds it all again as he goes.',
    'Relics give the bat, wolf and mist forms and new moves: the Relics screen in the menu turns each one on or off.',
    'A card relic calls a familiar that fights beside Alucard and grows with use.',
    'ROOMS in the menu counts the rooms you have seen.']
};
})();

// Castlevania pack: each game's RAM addresses, bosses and the short lists that are not in names.js. GPL-3.0-or-later.
// Offsets are the app's (RetroAchievements'): DS = address - 0x02000000; GBA EWRAM = 0x08000 + (address - 0x02000000).
// Sources: DSVEdit's RAM maps (MIT, by LagoLunatic), the PoR-Dual RAM map, the Archipelago CotM client, the HoD save
// editor; every status address below was checked in the game (docs in packs/castlevania/RAM.md).
var CV = { GAMES: {} };
(function () {
var N = CVDATA;
// bosses: [bit, name] in a bitfield of `size` bytes at `at`
CV.GAMES[1] = {
  kind: 'hod', title: 'Castlevania: Harmony of Dissonance', short: 'Harmony of Dissonance', hero: 'Juste',
  state: [0x800C, 3], lv: 0x2077C, hp: [0x2054E, 0x20786], mp: [0x20550, 0x20788], hearts: [0x20794, 0x2078A], exp: 0x20798, gold: 0x2079C,
  bosses: { at: 0x8358, size: 4, list: [[1, 'Giant Bat'], [2, 'Skull Knight'], [3, 'Living Armor'], [4, 'Golem'], [5, 'Minotaur'], [6, 'Devil'],
    [7, 'Giant Merman'], [8, 'Max Slimer'], [9, 'Peeping Big'], [10, 'Legion (saint)'], [11, 'Shadow'], [12, 'Minotaur Lv2'],
    [13, 'Legion (corpse)'], [14, 'Talos'], [15, 'Death'], [16, 'Cyclops'], [18, 'Pazuzu']] },
  bits: [
    { label: 'Relics', at: 0x2083F, size: 2, names: ['Lizard Tail', 'Sylph Feather', "Griffin's Wing", 'Soul Orb', 'Fairy Journal', 'Monster Tome',
      'Eye of Vlad', 'Heart of Vlad', 'Rib of Vlad', 'Nail of Vlad', 'Fang of Vlad', "Vlad's Ring"] },
    { label: 'Spell books', at: 0x2083E, size: 1, names: ['Fire Book', 'Ice Book', 'Bolt Book', 'Wind Book', 'Summoning Tome'] },
    { label: 'Whip upgrades', at: 0x207BC, size: 2, names: ['Crushing Stone', 'Steel Tip', 'Platinum Tip', 'Energy Circle', 'Bullet Tip',
      'Red Stone', 'Blue Stone', 'Yellow Stone', 'Green Stone'] }
  ],
  extras: [{ label: 'Furniture', at: 0x20843, size: 4, names: ['Chandelier', 'Tall Clock', 'Bookshelf', 'Old Radio',
    'Silver Dishes', 'Antique Table', 'Chair', 'Rocking Chair', 'Silk Curtain', 'Ancient Urn', "Wizard's Urn", 'Pretty Vase', 'Side Table',
    'Teacup', 'Teapot', 'Wine Glass', 'Hero Statue', 'Smiling Statue', 'Sage Statue', 'Raccoon Figure', 'Lucky Cat', 'Phonograph',
    'Stuffed Stag', 'Candleholder', 'Candlestick', 'Silver Trinket', 'Gold Trinket', 'Strange Mirror', 'Castle Drawing', 'King-size Bed', 'Closet'] }],
  tips: ['There are two castles, A and B: the map shows the same rooms with different contents, so check both.',
    "Vlad's relics (Eye, Heart, Rib, Nail, Fang and Ring) lead to the better endings: they are on COLLECT.",
    'Spell books combine with the sub-weapon in hand: try each book with each sub-weapon.',
    'Each piece of furniture you find is placed in the furniture room.']
};
CV.GAMES[2] = {
  kind: 'cotm', title: 'Castlevania: Circle of the Moon', short: 'Circle of the Moon', hero: 'Nathan',
  state: [0xC5D8, 6], lv: 0x2D664, hp: [0x2D62E, 0x2D632], mp: [0x2D636, 0x2D63A], hearts: [0x2D63C, 0x2D63E], exp: 0x2D668,
  bosses: { at: 0x2D374, size: 32, list: [[0xB3, 'Cerberus'], [0xB4, 'Necromancer'], [0xB5, 'Iron Golem'], [0xB6, 'Adramelech'],
    [0xB7, 'Dragon Zombies'], [0xB8, 'Death'], [0xB9, 'Camilla'], [0xBA, 'Hugh'], [0xBB, 'Dracula'], [0xBC, 'Dracula (true form)']] },
  cards: { at: 0x2D674, action: ['Mercury', 'Venus', 'Jupiter', 'Mars', 'Diana', 'Apollo', 'Neptune', 'Saturn', 'Uranus', 'Pluto'],
    attribute: ['Salamander', 'Serpent', 'Mandragora', 'Golem', 'Cockatrice', 'Manticore', 'Griffin', 'Thunderbird', 'Unicorn', 'Black Dog'] },
  magic: { at: 0x2D72F, names: ['Dash Boots', 'Double', 'Tackle', 'Kick Boots', 'Heavy Ring', 'Cleansing', 'Roc Wing', 'Last Key'] },
  maxups: { at: 0x2D72C, names: ['HP Max Up', 'MP Max Up', 'Heart Max Up'] },
  tips: ['A DSS combo is one action card (a god) with one attribute card (a beast): turn it on with R.',
    'Cards drop from particular enemies, often rarely: a card you are missing is worth farming.',
    'The Last Keys open the way to the end: the game counts them on the magic items list.']
};
CV.GAMES[3] = {
  kind: 'aos', title: 'Castlevania: Aria of Sorrow', short: 'Aria of Sorrow', hero: 'Soma',
  state: [0x8010, 4], lv: 0x1B279, hp: [0x1B27A, 0x1B27E], mp: [0x1B27C, 0x1B280], exp: 0x1B28C, gold: 0x1B290,
  bosses: { at: 0x837E, size: 2, list: [[12, 'Big Golem'], [11, 'Creaking Skull'], [15, 'Great Armor'], [10, 'Manticore'], [4, 'Headhunter'],
    [1, 'Death'], [5, 'Legion'], [6, 'Balore'], [2, 'Julius'], [0, 'Graham'], [7, 'Chaos']] },
  souls: N.aos.souls,
  tips: ['For the best ending, wear the Flame Demon (red), Giant Bat (blue) and Succubus (yellow) souls when you face Graham.',
    'Most souls drop at random when an enemy dies: higher LCK makes souls drop more often.',
    'Hold every soul in the game and the Chaos Ring is yours.']
};
CV.GAMES[4] = {
  kind: 'dos', ds: true, title: 'Castlevania: Dawn of Sorrow', short: 'Dawn of Sorrow', hero: 'Soma',
  state: [0xC07E8, 2], lv: 0xF740C, hp: [0xF7410, 0xF7412], mp: [0xF7414, 0xF7416], exp: 0xF7448, gold: 0xF744C, time: 0xF703C,
  equip: [0xF7418, 0xF741A, 0xF741C],
  bosses: { at: 0xF7038, size: 2, list: [[1, 'Flying Armor'], [2, 'Balore'], [3, 'Dmitrii'], [4, 'Malphas'], [5, 'Dario'], [6, 'Puppet Master'],
    [7, 'Gergoth'], [8, 'Rahab'], [9, 'Zephyr'], [10, 'Bat Company'], [11, 'Aguni'], [12, 'Paranoia'], [13, 'Death'], [15, 'Abaddon']] },
  souls: { at: 0xF70D0, groups: N.dos.souls },
  tips: ["For the good ending, wear Mina's Talisman when you reach Celia at the top of The Pinnacle.",
    'A big boss falls only when you draw its Magic Seal on the lower screen in time: miss it and the boss recovers.',
    'Yoko can fuse a soul into a weapon at the shop: the soul is used up, so keep a spare.']
};
CV.GAMES[5] = {
  kind: 'por', ds: true, title: 'Castlevania: Portrait of Ruin', short: 'Portrait of Ruin', hero: 'Jonathan',
  state: [0xF6284, 2], lv: 0x112168, hp: [0x11216C, 0x11216E], mp: [0x112170, 0x112172], exp: 0x1121C0, gold: 0x1121C4, time: 0x1119E0,
  area: [0x111785, ["Dracula's Castle", 'City of Haze', '13th Street', 'Sandy Grave', 'Forgotten City', 'Nation of Fools', 'Burnt Paradise',
    'Forest of Doom', 'Dark Academy', 'Nest of Evil']],
  mapBits: 0x111794, mapTable: 'POR_MAP',   // the explored map, 2 bits a cell, numbered area by area (pormap.js)
  bosses: { at: 0x1119DC, size: 4, list: [[1, 'Dullahan'], [2, 'Behemoth'], [3, 'Dragon Zombie'], [4, 'Keremet'], [5, 'Legion'], [6, 'Dagon'],
    [7, 'Astarte'], [8, 'Werewolf'], [9, 'The Creature'], [10, 'Mummy Man'], [11, 'Medusa'], [12, "Whip's Memory"], [13, 'Stella'],
    [14, 'Stella & Loretta'], [15, 'Brauner'], [16, 'Death']] },
  skills: { at: 0x111A6C, groups: N.por.skills },
  quests: { at: 0x111EAC, names: N.por.quests },
  tips: ["Wind gives the quests: their rewards include skills and relics you can't get any other way.",
    'For the real ending, learn Sanctuary before you fight Stella and Loretta.',
    'Sub-weapons gain SP with use; a mastered one gets stronger, and some quests need mastery.']
};
CV.GAMES[6] = {
  kind: 'ooe', ds: true, title: 'Castlevania: Order of Ecclesia', short: 'Order of Ecclesia', hero: 'Shanoa',
  state: [0x1516D0, 1], lv: 0x1002B0, hp: [0x1002B4, 0x1002B6], mp: [0x1002B8, 0x1002BA], hearts: [0x1002BC, 0x1002BE],
  exp: 0x10030C, gold: 0x100310, time: 0x100374, area: [0xFFCB9, N.ooe.areas],
  bosses: { at: 0x1003E4, size: 4, list: [[1, 'Arthroverta'], [2, 'Giant Skeleton'], [3, 'Brachyura'], [4, 'Maneater'], [5, 'Rusalka'],
    [6, 'Goliath'], [7, 'Gravedorcus'], [8, 'Albus'], [9, 'Barlowe'], [10, 'Wallman'], [11, 'Blackmore'], [12, 'Eligor'], [13, 'Death'], [15, 'Dracula']] },
  glyphs: { at: 0x1003E9, groups: N.ooe.glyphs },
  // the Enemies guide (pause menu, Guides): bit n of 02100344 is entry n + 1, 121 entries in the guide's order
  mapBits: 0x100144, mapTable: 'OOE_MAP',   // the explored map, 2 bits a cell, numbered area by area (ooemap.js)
  enemies: { at: 0x100344, list: [
    'Bat', 'Zombie', 'Skeleton', 'Ghost', 'Banshee', 'Bone Scimitar', 'Sea Stinger', 'Nominon', 'Axe Knight', 'Une',
    'Merman', 'Necromancer', 'Bone Archer', 'Spear Guard', 'Invisible Man', 'Gelso', 'Needles', 'Demon', 'Fishhead',
    'Dark Octopus', 'Killer Fish', 'Forneus', 'The Creature', 'Black Crow', 'Skull Spider', 'Scarecrow', 'Sea Demon',
    'Winged Guard', 'Nightmare', 'Rock Knight', 'Fire Demon', 'Bitterfly', 'Specter', 'Grave Digger', 'Werebat',
    'Black Fomor', 'Enkidu', 'Bone Pillar', 'Skeleton Frisky', 'Skeleton Hero', 'Dullahan', 'Skeleton Rex',
    'White Dragon', 'Saint Elmo', 'Lorelai', 'Edimmu', 'Decarabia', 'Merman', 'Ladycat', 'Ectoplasm', 'Curse Diva',
    'Miss Murder', 'Automaton ZX26', 'Skeleton Beast', 'Balloon', 'Arachne', 'Lizardman', 'Armored Beast', 'Yeti',
    'Thunder Demon', 'Owl', 'Werewolf', 'Altair', 'Mandragora', 'Jersey Devil', 'Owl Knight', 'Chosen Une',
    'Stone Rose', 'Mad Butcher', 'White Fomor', 'Evil Force', 'Flea Man', 'Ghoul', 'Peeping Eye', 'Gargoyle',
    'Blood Skeleton', 'Black Panther', 'Mimic', 'Draculina', 'Tin Man', 'Polkir', 'Nova Skeleton', 'Gashida',
    'Devil', 'Gurkha Master', 'Red Smasher', 'Cave Troll', 'Blade Master', 'Lilith', 'Lizardman Blade',
    'Hammer Shaker', 'Rebuild', 'Imp', 'Bugbear', 'Spectral Sword', 'Automaton ZX27', 'Medusa Head', 'Gorgon Head',
    'Mad Snatcher', 'Great Knight', 'King Skeleton', 'Winged Skeleton', 'Final Knight', 'Jiang Shi', 'Demon Lord',
    'Double Hammer', 'Weapon Master', 'Giant Skeleton', 'Arthroverta', 'Brachyura', 'Maneater', 'Rusalka', 'Goliath',
    'Gravedorcus', 'Albus', 'Barlowe', 'Wallman', 'Blackmore', 'Eligor', 'Death', 'Dracula'] },
  quests: { at: 0x1005F0, names: N.ooe.quests },
  // villagers: [event flag bit from 0x02100388, name]
  villagers: { at: 0x100388, list: [[0x07, 'Nikolai'], [0x2A, 'Jacob'], [0x2D, 'Abram'], [0x32, 'Laura'], [0x38, 'Eugen'], [0x3C, 'Aeon'],
    [0x40, 'Marcel'], [0x47, 'Serge'], [0x4B, 'Anna'], [0x4F, 'Monica'], [0x53, 'Irina'], [0x57, 'Daniela'], [0x0D, 'George']] },
  tips: ['Rescue every villager of Wygol before you beat Barlowe: with all of them safe, the real ending opens.',
    'Absorb a glyph by holding up while it shines; enemies with glyphs drop them again if you miss.',
    'The villagers give the quests: finishing them adds items to the shop.']
};
})();

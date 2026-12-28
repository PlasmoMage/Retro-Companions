// Kirby Checklists: the Kirby games the app doesn't play, as sticker albums ticked by hand. GPL-3.0-or-later.
// Written by hand (names as the English releases give them); nothing is copied from the games, guides or wikis. Kept
// short: only what I am sure of. Air Ride's courses, Return to Dream Land's first level and Energy Sphere count and
// Epic Yarn's opening were checked on the games' own screens (Dolphin), from the user's discs. Each list is [title, key, names, sticker shape, hints]; the tick keys are key + number,
// saved per game, and a list with key 'l' is also the WORLDS page (album.js).
(function () {
'use strict';
var RTDL_LEVELS = ['Cookie Country', 'Raisin Ruins', 'Onion Ocean', 'White Wafers', 'Nutty Noon', 'Egg Engines', 'Dangerous Dinner'];
var SUPER = ['Ultra Sword', 'Monster Flame', 'Flare Beam', 'Snow Bowl', 'Grand Hammer'];
var RTDL_TIPS = [
  'Energy Spheres are hidden through the stages: they rebuild Magolor\'s ship, the Lor Starcutter, and open its extras.',
  'Super Abilities come from glowing enemies: they break through walls and open the way to another dimension.',
  'Up to four players can play at once, as Kirby, Meta Knight, King Dedede or Bandana Waddle Dee.',
  'After the story: Extra Mode (harder, Kirby with less health) and the arenas.'
];
window.KCL = {
  GAMES: {
    1: { title: 'Kirby Air Ride', short: 'Air Ride',
      lists: [
        ['Air Ride courses', 'l', ['Fantasy Meadows', 'Celestial Valley', 'Sky Sands', 'Frozen Hillside', 'Magma Flows', 'Beanstalk Park',
          'Machine Passage', 'Checker Knights', 'Nebula Belt'], 'flag'],
        ['Top Ride courses', 't', ['Grass', 'Sand', 'Sky', 'Fire', 'Light', 'Water', 'Metal'], 'flag'],
        ['Modes played', 'm', ['Air Ride', 'Top Ride', 'City Trial'], 'pad'],
        ['Legendary machines', 'x', ['Dragoon', 'Hydra'], 'wing', ['Build it in City Trial from its three parts.', 'Build it in City Trial from its three parts.']]
      ],
      tips: [
        'Machines move by themselves: hold the button to brake and charge a boost, let go to dash.',
        'Each mode has its own Checklist of 120 squares (Records, then Checklist), filled in by doing hidden tasks.',
        'On a new save one Air Ride course is still locked.',
        'City Trial: gather power-ups around the city before the timer runs out, then race or fight in the Stadium.'
      ] },
    2: { title: "Kirby's Epic Yarn", short: 'Epic Yarn',
      lists: [
        ['Final battle', 'f', ['Yin-Yarn'], 'crown']
      ],
      tips: [
        'The story starts in Patch Land, at Patch Castle.',
        'Kirby is made of yarn here and can\'t be hurt for good: getting hit spills beads, which you can pick up again.',
        'Hidden treasures in each stage furnish Kirby\'s apartment.',
        'Prince Fluff can join as a second player.'
      ], note: 'More lists come once the game\'s own names have been checked.' },
    3: { title: "Kirby's Return to Dream Land", short: 'Return to Dream Land',
      lists: [
        ['Levels cleared', 'l', RTDL_LEVELS, 'flag'],
        ['Super Abilities used', 'u', SUPER, 'star'],
        ['Final battle', 'f', ['Magolor'], 'crown'],
        ['After the story', 'x', ['Extra Mode', 'The Arena', 'The True Arena'], 'medal']
      ], tips: ['There are 120 Energy Spheres in all: the counter in each level\'s hub shows how many you have.'].concat(RTDL_TIPS) },
    4: { title: 'Kirby: Triple Deluxe', short: 'Triple Deluxe',
      lists: [
        ['Levels cleared', 'l', ['Fine Fields', 'Lollipop Land', 'Old Odyssey', 'Wild World', 'Endless Explosions', 'Royal Road'], 'flag'],
        ['Final battle', 'f', ['Queen Sectonia'], 'crown'],
        ['Other modes', 'x', ['Dededetour!', 'Kirby Fighters', "Dedede's Drum Dash", 'The Arena', 'The True Arena'], 'pad']
      ],
      tips: [
        'Sun Stones hidden in the stages open each level\'s boss and its extra stage.',
        'The Hypernova ability inhales almost anything, even huge objects.',
        'Kirby moves between the near and far planes of a stage on Warp Stars.',
        'Keychains, picked up in the stages, show sprites from older games.'
      ] },
    5: { title: 'Kirby and the Rainbow Curse', short: 'Rainbow Curse',
      lists: [
        ['Transformations', 't', ['Kirby Tank', 'Kirby Submarine', 'Kirby Rocket'], 'wing'],
        ['Modes', 'm', ['Story', 'Challenge Mode'], 'pad']
      ],
      tips: [
        'Drawn on the Wii U GamePad: Kirby rolls along the rainbow ropes you draw with the stylus.',
        'Touch Kirby to make him dash, which breaks blocks and stuns enemies.',
        'Treasure chests hide in each stage.'
      ], note: 'More lists come once the game\'s own names have been checked.' },
    6: { title: 'Kirby: Planet Robobot', short: 'Planet Robobot',
      lists: [
        ['Levels cleared', 'l', ['Patched Plains', 'Resolution Road', 'Overload Ocean', 'Gigabyte Grounds', 'Rhythm Route', 'Access Ark'], 'flag'],
        ['Final battle', 'f', ['Star Dream'], 'crown'],
        ['Other modes', 'x', ['Meta Knightmare Returns', 'Team Kirby Clash', 'Kirby 3D Rumble', 'The Arena', 'The True Arena'], 'pad']
      ],
      tips: [
        'Code Cubes hidden in the stages open each level\'s boss and more.',
        'The Robobot Armor scans enemies to change its mode, like Kirby\'s copy abilities.',
        'Stickers found in the stages decorate the Robobot Armor.'
      ] },
    7: { title: 'Kirby Star Allies', short: 'Star Allies',
      lists: [
        ['Story', 's', ['Story cleared'], 'medal'],
        ['Final battle', 'f', ['Void Termina'], 'crown'],
        ['Other modes', 'x', ['Guest Star ???? Star Allies Go!', 'The Ultimate Choice', 'Heroes in Another Dimension', 'Chop Champs', 'Star Slam Heroes'], 'pad']
      ],
      tips: [
        'Throw a heart at an enemy to make it a friend: up to three friends join Kirby.',
        'Friends can mix their powers with Kirby\'s, such as a fire or ice blade.',
        'Puzzle pieces hidden in the stages complete pictures.'
      ] },
    8: { title: 'Kirby and the Forgotten Land', short: 'Forgotten Land',
      lists: [
        ['Worlds cleared', 'l', ['Natural Plains', 'Everbay Coast', 'Wondaria Remains', 'Winter Horns', 'Originull Wasteland',
          'Redgar Forbidden Lands', 'Lab Discovera'], 'flag'],
        ['Final battle', 'f', ['Fecto Elfilis'], 'crown'],
        ['After the story', 'x', ['Forgo Dreams'], 'medal']
      ],
      tips: [
        'Each stage hides Waddle Dees to rescue; they rebuild Waddle Dee Town, which opens shops and games.',
        'Mouthful Mode: Kirby inhales big objects, such as a car or a vending machine, and takes their shape.',
        'Blueprints found in the stages evolve copy abilities at the Weapons Shop.',
        'Capsule machines in town give figures to collect.'
      ] },
    9: { title: "Kirby's Return to Dream Land Deluxe", short: 'Return to Dream Land Deluxe',
      lists: [
        ['Levels cleared', 'l', RTDL_LEVELS, 'flag'],
        ['Super Abilities used', 'u', SUPER, 'star'],
        ['Final battle', 'f', ['Magolor'], 'crown'],
        ['After the story', 'x', ['Magolor Epilogue', 'Extra Mode', 'The Arena', 'The True Arena'], 'medal']
      ], tips: RTDL_TIPS.concat(['Merry Magoland is a park of sub-games, which also gives masks to collect.']) }
  }
};
})();
